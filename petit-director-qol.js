// petit-director-qol.js — AQUARIA v35 Core Engine Directors
// STEP 1: ResourceNodeManager (1-Yield Depletion + LocalStorage Anti-F5 Cooldown Persistence)
// STEP 2: OverlaySlideDismissManager (Click-Outside & Swipe Slide-Away + Single Active Overlay Stack)
// STEP 4: NormalizedActorRig & SmartCameraDirector (9-Vantage Obstacle Avoidance + Sightline Transparency + Safe-Zone Framing)
// STEP 6: LoadingDirector (3D Live Rotating Miniature Diorama Loading Screen + 20 Context-Aware Interactive Tips)

import * as THREE from 'three';
import { isGLBReady, instantiateGLB, disposeObject3DTree } from './petit-glb-loader.js';
import { render3DUIIcon } from './petit-glb-icon-studio.js';
import { createNonRepeatingLoadingDeck } from './petit-loading-gallery.js';

// ==================== 1. CANONICAL +Z FORWARD AXIS & NORMALIZED ACTOR RIG ====================
// Geometry audit results:
// - bus_submarine_chibi.glb: length 1.90m along X, front windshield at -X, rear propeller at +X -> +Math.PI * 0.5 aligns nose strictly to +Z!
// - npc_chief_otter_mungchi / npc_helper_bunny_haeri / npc_craft_redpanda_dori / fish_whale_chibi: face/snout already aligned to +Z (0 offset).
export const GLB_FORWARD_YAW_OFFSETS = {
  bus_submarine_chibi: Math.PI * 0.5,
  vehicle_yellow_aqua_van: Math.PI * 0.5,
  vehicle_star_boat: Math.PI * 0.5,
  npc_chief_otter_mungchi: 0,
  npc_mungchi_chief: 0,
  npc_helper_bunny_haeri: 0,
  npc_haeri_bunny: 0,
  npc_craft_redpanda_dori: 0,
  npc_dori_squirrel: 0,
  fish_whale_chibi: 0,
  fish_manta_vivid: 0,
  fish_clown_tropical: 0,
  npc_shark_tycoon_kang: 0,
  npc_shark_apron_kang: 0,
  npc_beluga_queen_bella: 0,
  npc_octopus_don_octo: 0,
  npc_lobster_count_leblanc: 0,
  prop_shark_repo_sub: 0,
  prop_chained_legacy_vault: 0,
  prop_atlantis_seal_monolith: 0
};

export function createNormalizedRig(glbKey, opts = {}) {
  const rigRoot = new THREE.Group();
  rigRoot.name = `NormalizedRig_${glbKey}`;

  const scaleMult = typeof opts === 'number' ? opts : (typeof opts.scaleMult === 'number' ? opts.scaleMult : 1.0);
  const inst = instantiateGLB(glbKey, scaleMult);

  let measuredHeight = opts.fallbackHeight || 1.5;
  let measuredSize = new THREE.Vector3(1, measuredHeight, 1);

  const modelPivot = new THREE.Group();
  modelPivot.name = `ModelForwardPivot_${glbKey}`;
  const yawOffset = opts.forwardYawOffset !== undefined
    ? opts.forwardYawOffset
    : (GLB_FORWARD_YAW_OFFSETS[glbKey] || 0);
  modelPivot.rotation.y = yawOffset;

  if (inst && inst.wrapper) {
    modelPivot.add(inst.wrapper);
    rigRoot.add(modelPivot);
    rigRoot.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(rigRoot);
    if (!box.isEmpty()) {
      box.getSize(measuredSize);
      measuredHeight = Math.max(0.25, measuredSize.y);
      if (opts.anchorBottom !== false && Math.abs(box.min.y) > 0.002) {
        modelPivot.position.y -= box.min.y;
      }
    } else if (inst.height) {
      measuredHeight = inst.height;
    }
  } else {
    rigRoot.add(modelPivot);
  }

  const eyeRatio = opts.eyeRatio ?? 0.76;
  const eyeAnchor = new THREE.Object3D();
  eyeAnchor.name = 'eyeAnchor';
  eyeAnchor.position.set(0, measuredHeight * eyeRatio, measuredSize.z * 0.14);
  rigRoot.add(eyeAnchor);

  const headTopAnchor = new THREE.Object3D();
  headTopAnchor.name = 'headTopAnchor';
  headTopAnchor.position.set(0, measuredHeight * 1.06, 0);
  rigRoot.add(headTopAnchor);

  rigRoot.userData.normalizedRig = {
    glbKey,
    height: measuredHeight,
    size: measuredSize,
    yawOffset,
    eyeAnchor,
    headTopAnchor,
    modelPivot
  };

  return {
    root: rigRoot,
    modelPivot,
    wrapper: inst?.wrapper || null,
    height: measuredHeight,
    size: measuredSize,
    eyeAnchor,
    headTopAnchor
  };
}

export function ensureObjectAnchors(obj3d, defaultHeight = 1.65) {
  if (!obj3d) return { height: defaultHeight, eyeAnchor: null, headTopAnchor: null };
  if (obj3d.userData?.normalizedAnchors) {
    return obj3d.userData.normalizedAnchors;
  }
  let h = defaultHeight;
  const savedRotY = obj3d.rotation.y;
  const box = new THREE.Box3().setFromObject(obj3d);
  if (!box.isEmpty()) {
    const sz = box.getSize(new THREE.Vector3());
    if (sz.y > 0.25 && sz.y < 12.0) h = sz.y;
  }
  obj3d.rotation.y = savedRotY;

  const eyeAnchor = new THREE.Object3D();
  eyeAnchor.name = 'eyeAnchor';
  eyeAnchor.position.set(0, h * 0.76, 0.12);
  obj3d.add(eyeAnchor);

  const headTopAnchor = new THREE.Object3D();
  headTopAnchor.name = 'headTopAnchor';
  headTopAnchor.position.set(0, h * 1.06, 0);
  obj3d.add(headTopAnchor);

  const meta = { height: h, eyeAnchor, headTopAnchor };
  obj3d.userData = obj3d.userData || {};
  obj3d.userData.normalizedAnchors = meta;
  return meta;
}

// ==================== 2. SMART CAMERA DIRECTOR (STEP 4) ====================
export function createSmartCameraDirector() {
  const raycaster = new THREE.Raycaster();
  const fadedMaterials = new Map(); // Material -> { transparent, opacity, depthWrite }
  let activeVantageAngleOffset = 0.34; // flattering 3/4 default angle (~19.5 deg)
  let lockedSpeakerRef = null;
  const tmpEye = new THREE.Vector3();
  const tmpCamTarget = new THREE.Vector3();
  const tmpLookTarget = new THREE.Vector3();
  const currentLookAt = new THREE.Vector3();
  let hasInitializedShot = false;

  const CANDIDATE_OFFSETS = [0.32, -0.32, 0.0, 0.62, -0.62, 0.94, -0.94, 1.28, -1.28];

  function fadeObjectMeshes(rootObj, targetOpacity = 0.08, touchedSet = null) {
    if (!rootObj) return;
    rootObj.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of mats) {
        if (!mat) continue;
        if (!fadedMaterials.has(mat)) {
          fadedMaterials.set(mat, {
            transparent: mat.transparent,
            opacity: mat.opacity,
            depthWrite: mat.depthWrite
          });
        }
        mat.transparent = true;
        mat.depthWrite = false;
        mat.opacity = THREE.MathUtils.lerp(mat.opacity ?? 1, targetOpacity, 0.35);
        if (touchedSet) touchedSet.add(mat);
      }
    });
  }

  function restoreUntouchedMaterials(touchedSet = null) {
    for (const [mat, orig] of fadedMaterials.entries()) {
      if (touchedSet && touchedSet.has(mat)) continue;
      mat.opacity = orig.opacity;
      mat.transparent = orig.transparent;
      mat.depthWrite = orig.depthWrite;
      mat.needsUpdate = true;
      fadedMaterials.delete(mat);
    }
  }

  function lockNpcForDialogue(npc, playerPos) {
    if (!npc) return;
    lockedSpeakerRef = npc;
    npc.mode = 'chatting';
    npc.vx = 0;
    npc.vz = 0;
    if (npc.mesh) {
      ensureObjectAnchors(npc.mesh, 1.72);
      if (playerPos) {
        const dx = playerPos.x - npc.x;
        const dz = playerPos.z - npc.z;
        if (Math.hypot(dx, dz) > 0.05) {
          npc.facingYaw = Math.atan2(dx, dz);
          npc.mesh.rotation.y = npc.facingYaw;
        }
      }
    }
    hasInitializedShot = false;
  }

  function releaseDialogueCamera() {
    restoreUntouchedMaterials(null);
    lockedSpeakerRef = null;
    hasInitializedShot = false;
  }

  function isPointOccludedByObstacles(candPos, eyePos, obstacleMeshes, npcRoot, playerRoot) {
    if (!obstacleMeshes || obstacleMeshes.length === 0) return false;
    const dir = new THREE.Vector3().subVectors(eyePos, candPos);
    const dist = dir.length();
    if (dist < 0.25) return false;
    dir.normalize();
    raycaster.set(candPos, dir);
    raycaster.near = 0.15;
    raycaster.far = Math.max(0.25, dist - 0.38);

    const hits = raycaster.intersectObjects(obstacleMeshes, true);
    for (const hit of hits) {
      let cur = hit.object;
      let ignore = false;
      while (cur) {
        if (cur === npcRoot || cur === playerRoot) {
          ignore = true;
          break;
        }
        if (cur.name && /dome|water|ground|floor|shadow|ring|particle/i.test(cur.name)) {
          ignore = true;
          break;
        }
        cur = cur.parent;
      }
      if (!ignore) return true;
    }
    return false;
  }

  function updateDialogueCamera({
    camera,
    npc,
    playerPos,
    playerAvatarRoot,
    obstacleMeshes = [],
    terrainHeightFn,
    dt = 0.016
  }) {
    if (!camera || !npc) return false;

    // 1. Atomic Gaze Lock: freeze NPC patrol & orient face smoothly toward camera/player
    npc.mode = 'chatting';
    const ny = terrainHeightFn ? terrainHeightFn(npc.x, npc.z) : (npc.mesh?.position?.y || 0);
    const anchors = npc.mesh ? ensureObjectAnchors(npc.mesh, 1.72) : { height: 1.72, eyeAnchor: null };

    if (npc.mesh && anchors.eyeAnchor) {
      npc.mesh.updateMatrixWorld(true);
      anchors.eyeAnchor.getWorldPosition(tmpEye);
    } else {
      tmpEye.set(npc.x, ny + anchors.height * 0.76, npc.z);
    }

    // Base direction from NPC toward player (or +Z default if too close)
    const pdx = (playerPos?.x ?? (npc.x + 1.2)) - npc.x;
    const pdz = (playerPos?.z ?? (npc.z + 2.2)) - npc.z;
    const baseAngle = Math.hypot(pdx, pdz) > 0.15 ? Math.atan2(pdx, pdz) : (npc.facingYaw || 0);

    // Distance & height tuned so chibi head + torso sit cleanly above bottom dialogue box
    const camDist = Math.max(2.65, Math.min(3.45, anchors.height * 1.78));
    const camHeightOffset = Math.max(0.42, anchors.height * 0.28);

    // 2. 9-Candidate Collision-Free Vantage Solver
    let bestOffset = activeVantageAngleOffset;
    let bestScore = -1e9;

    for (let i = 0; i < CANDIDATE_OFFSETS.length; i++) {
      const off = CANDIDATE_OFFSETS[i];
      const ang = baseAngle + off;
      const cx = npc.x + Math.sin(ang) * camDist;
      const cz = npc.z + Math.cos(ang) * camDist;
      const groundAtCam = terrainHeightFn ? terrainHeightFn(cx, cz) : ny;
      const cy = Math.max(groundAtCam + 0.95, tmpEye.y + camHeightOffset);
      const cand = new THREE.Vector3(cx, cy, cz);

      // Score: strongly prefer unobstructed view, clear of player body, and close to current offset (hysteresis)
      let score = 100 - Math.abs(off - activeVantageAngleOffset) * 14 - Math.abs(off) * 12;

      // Penalize placing camera directly behind player's head
      if (playerPos) {
        const toPlayerX = playerPos.x - cx;
        const toPlayerZ = playerPos.z - cz;
        const toNpcX = npc.x - cx;
        const toNpcZ = npc.z - cz;
        const lenNpc = Math.hypot(toNpcX, toNpcZ) || 1;
        const proj = (toPlayerX * toNpcX + toPlayerZ * toNpcZ) / lenNpc;
        if (proj > 0.2 && proj < lenNpc + 0.35) {
          const perp = Math.abs(toPlayerX * (-toNpcZ / lenNpc) + toPlayerZ * (toNpcX / lenNpc));
          if (perp < 0.72) score -= (0.72 - perp) * 65;
        }
      }

      if (isPointOccludedByObstacles(cand, tmpEye, obstacleMeshes, npc.mesh, playerAvatarRoot)) {
        score -= 140;
      }

      if (score > bestScore) {
        bestScore = score;
        bestOffset = off;
      }
    }

    activeVantageAngleOffset = bestOffset;
    const finalAngle = baseAngle + activeVantageAngleOffset;
    const targetCamX = npc.x + Math.sin(finalAngle) * camDist;
    const targetCamZ = npc.z + Math.cos(finalAngle) * camDist;
    const camGroundY = terrainHeightFn ? terrainHeightFn(targetCamX, targetCamZ) : ny;
    const targetCamY = Math.max(camGroundY + 0.95, tmpEye.y + camHeightOffset);
    tmpCamTarget.set(targetCamX, targetCamY, targetCamZ);

    // Turn NPC face smoothly toward camera (slightly blended toward player so eye contact feels warm & natural)
    const angleNpcToCam = Math.atan2(camera.position.x - npc.x, camera.position.z - npc.z);
    let yawDiff = angleNpcToCam - (npc.mesh ? npc.mesh.rotation.y : 0);
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
    if (npc.mesh) {
      npc.mesh.rotation.y += yawDiff * Math.min(1, dt * 8.5);
      npc.facingYaw = npc.mesh.rotation.y;
    }

    // 3. UI Safe-Zone Framing: pitch lookAt slightly below eyeAnchor so the bottom 32% dialogue box
    // never covers the speaker's face, positioning the face in the upper-middle golden safe zone!
    const uiSafeDrop = Math.max(0.24, anchors.height * 0.16);
    tmpLookTarget.set(tmpEye.x, tmpEye.y - uiSafeDrop, tmpEye.z);

    if (!hasInitializedShot) {
      currentLookAt.copy(tmpLookTarget);
      hasInitializedShot = true;
    }

    const lerpRate = Math.min(1, dt * 6.8);
    camera.position.lerp(tmpCamTarget, lerpRate);
    currentLookAt.lerp(tmpLookTarget, Math.min(1, dt * 8.5));
    camera.lookAt(currentLookAt);

    // 4. Sightline Transparency: fade player avatar or intervening foliage/props to opacity 0.08
    const touched = new Set();
    if (playerAvatarRoot && playerPos) {
      const seg = new THREE.Vector3().subVectors(tmpEye, camera.position);
      const segLen = seg.length() || 1;
      seg.divideScalar(segLen);
      const camToPlayer = new THREE.Vector3(
        playerPos.x - camera.position.x,
        (playerPos.y + 0.9) - camera.position.y,
        playerPos.z - camera.position.z
      );
      const proj = camToPlayer.dot(seg);
      if (proj > -0.25 && proj < segLen - 0.15) {
        const closest = camera.position.clone().addScaledVector(seg, Math.max(0, proj));
        const perpDist = Math.hypot(playerPos.x - closest.x, playerPos.z - closest.z);
        if (perpDist < 0.95 || camera.position.distanceTo(new THREE.Vector3(playerPos.x, camera.position.y, playerPos.z)) < 1.35) {
          fadeObjectMeshes(playerAvatarRoot, 0.08, touched);
        }
      }
    }

    if (obstacleMeshes && obstacleMeshes.length > 0) {
      const dir = new THREE.Vector3().subVectors(tmpEye, camera.position);
      const dist = dir.length();
      if (dist > 0.3) {
        dir.normalize();
        raycaster.set(camera.position, dir);
        raycaster.near = 0.1;
        raycaster.far = Math.max(0.2, dist - 0.42);
        const hits = raycaster.intersectObjects(obstacleMeshes, true);
        for (const hit of hits) {
          let cur = hit.object;
          let skip = false;
          while (cur) {
            if (cur === npc.mesh) { skip = true; break; }
            if (cur.name && /dome|water|ground|floor|terrain/i.test(cur.name)) { skip = true; break; }
            cur = cur.parent;
          }
          if (!skip && hit.object.isMesh) {
            fadeObjectMeshes(hit.object, 0.08, touched);
          }
        }
      }
    }

    restoreUntouchedMaterials(touched);
    return true;
  }

  return {
    lockNpcForDialogue,
    updateDialogueCamera,
    releaseDialogueCamera
  };
}

// ==================== 3. RESOURCE NODE MANAGER (STEP 1) ====================
// Strict 1-yield depletion + real-time respawn cooldowns persisted in localStorage!
export const HARVEST_RESPAWN_SECONDS = {
  seawater_scoop: 45,
  sand_spot: 45,
  seaweed_spot: 60,
  shell_spot: 60,
  twig_spot: 60,
  wildflower_spot: 60,
  tree_fruit: 75,
  tree_stump: 85,
  mineral_vein: 110,
  outside_rare: 110
};

export function formatCooldownKorean(seconds) {
  const s = Math.max(1, Math.ceil(seconds));
  if (s >= 60) {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return rem > 0 ? `${m}분 ${rem}초` : `${m}분`;
  }
  return `${s}초`;
}

export function createResourceNodeManager({ getState, onPersist }) {
  function getCooldownMap() {
    const st = getState?.();
    if (!st) return {};
    if (!st.harvestCooldowns || typeof st.harvestCooldowns !== 'object') {
      st.harvestCooldowns = {};
    }
    return st.harvestCooldowns;
  }

  function getRemainingSeconds(nodeKey, nowMs = Date.now()) {
    if (!nodeKey) return 0;
    const map = getCooldownMap();
    const rec = map[nodeKey];
    const readyAt = typeof rec === 'object' && rec !== null
      ? Number(rec.readyAt || (Number(rec.harvestedAt || 0) + Number(rec.respawnSec || 60) * 1000))
      : Number(rec || 0);
    if (!readyAt || readyAt <= nowMs) {
      if (rec !== undefined) delete map[nodeKey];
      return 0;
    }
    return (readyAt - nowMs) / 1000;
  }

  function isDepleted(nodeKey, nowMs = Date.now()) {
    return getRemainingSeconds(nodeKey, nowMs) > 0;
  }

  function markHarvested(nodeKey, categoryOrSeconds = 'shell_spot', nowMs = Date.now()) {
    if (!nodeKey) return 0;
    const sec = typeof categoryOrSeconds === 'number'
      ? categoryOrSeconds
      : (HARVEST_RESPAWN_SECONDS[categoryOrSeconds] || 60);
    const map = getCooldownMap();
    map[nodeKey] = {
      harvestedAt: nowMs,
      respawnSec: sec,
      readyAt: nowMs + Math.round(sec * 1000)
    };
    onPersist?.();
    return sec;
  }

  function clearCooldown(nodeKey) {
    const map = getCooldownMap();
    if (nodeKey in map) {
      delete map[nodeKey];
      onPersist?.();
    }
  }

  function pruneExpired(nowMs = Date.now()) {
    const map = getCooldownMap();
    let changed = false;
    for (const k of Object.keys(map)) {
      const rec = map[k];
      const readyAt = typeof rec === 'object' && rec !== null ? Number(rec.readyAt || 0) : Number(rec || 0);
      if (!readyAt || readyAt <= nowMs) {
        delete map[k];
        changed = true;
      }
    }
    return changed;
  }

  return {
    HARVEST_RESPAWN_SECONDS,
    getRemainingSeconds,
    isDepleted,
    markHarvested,
    clearCooldown,
    pruneExpired,
    formatCooldownKorean
  };
}

// ==================== 4. 3D LIVE DIORAMA LOADING DIRECTOR (STEP 6) ====================
export const AQUARIA_GAME_TIPS = [
  { tag: '기운과 간식', text: '나무를 흔들거나 밭일·사냥을 하면 기운이 줄어들어요! 수확한 망고·사과·복숭아나 요리를 냠냠 먹으면 기운이 금세 돌아와요.' },
  { tag: '포근한 침대 휴식', text: '맵 꾸미기로 놓은 침대에 누워 눈을 붙이거나 스윙체어·썬베드에 앉아 쉬면 기운이 무료로 쑥쑥 회복돼요!' },
  { tag: '무료 맵 꾸미기', text: '상단 [맵 꾸미기] 모드에서는 기운 소모 없이 나무·꽃밭·텃밭·침대를 마음껏 옮기고 여러 개를 한꺼번에 묶어 배치할 수 있어요!' },
  { tag: '온실 서브 어항', text: '서쪽 유리 연결 통로 문을 지나 작은 온실 어항으로 들어가면 폭신한 흙고랑에서 싱싱한 작물을 키울 수 있어요.' },
  { tag: '심해 수영 사냥', text: '동북쪽 잠수 에어록으로 나가면 오리발을 끼고 바닷속을 헤엄치며 황금 버블 어망과 작살총으로 물고기를 사냥할 수 있어요!' },
  { tag: '특제 보양 요리', text: '과일과 온실 작물, 심해 물고기로 해물 영양죽을 끓여 먹으면 기운 100 완충은 물론 3분 동안 이동·수영 속도까지 빨라져요!' },
  { tag: '채집 생태계', text: '과일나무는 한 번 흔들면 달콤한 열매 1개를 떨어뜨리고, 새 열매가 맺힐 때까지 75초 동안 잠시 숨을 골라요!' },
  { tag: '과수원 가꾸기', text: '열매가 더 많이 필요하다면 상점에서 산호 과일 묘목을 구해 나만의 바닷속 과수원을 넓혀 보세요.' },
  { tag: '물가 산책', text: '물가를 따라 반짝이는 물방울 자리마다 맑은 바닷물을 한 번씩 길어 올릴 수 있어요.' },
  { tag: '산호 세계수', text: '광장 한가운데 산호 세계수에 생명수를 정성껏 주면 조금씩 키가 자라며 화려한 산호 가지가 피어나요!' },
  { tag: '간편한 창 닫기', text: '가방이나 상점, 레벨 타임라인이 열려 있을 때 빈 화면을 톡 누르거나 옆으로 밀면 부드럽게 닫혀요.' },
  { tag: '폭신한 텃밭', text: '조개 모종삽으로 흙을 일구고 씨앗을 뿌린 뒤 생명수를 주면 탐스러운 바다 작물이 자라납니다.' },
  { tag: '심해 낚시', text: '버블 산소 헬멧을 쓰면 유리 어항 밖 깊은 바닷속 산호초로 나가 알록달록 열대어를 낚을 수 있어요!' },
  { tag: '추억 사진관', text: '상단 카메라 버튼을 누르면 시점을 자유롭게 돌려 폴라로이드 기념사진을 찍고 추억 앨범에 간직할 수 있어요.' },
  { tag: '꽃 교배 비법', text: '화원에 서로 다른 빛깔의 산호꽃을 나란히 심고 물을 주면 신비한 희귀 꽃잎이 피어난답니다.' },
  { tag: '이웃과 대화', text: '해달 대장 뭉치, 토끼 해리, 목수 도리에게 말을 걸면 마을을 넓히는 알찬 이야기를 들려줘요.' },
  { tag: '생명수 여과', text: '길어 온 바닷물을 정수기에 넣으면 산호 세계수와 텃밭이 가장 좋아하는 맑은 생명수가 완성돼요.' },
  { tag: '조개와 해초', text: '해변의 무지개 조개와 푸른 해초는 한 번 주우면 바닷물이 새 보물을 실어 올 때까지 잠시 기다려야 해요.' },
  { tag: '통나무와 그루터기', text: '도끼로 나무를 베면 튼튼한 목재를 얻고, 남은 그루터기에서는 시간이 지나 새 나무가 다시 솟아나요.' },
  { tag: '도구 빠른 전환', text: '화면 오른쪽 도구 버튼을 길게 누르면 둥근 도구 바퀴가 펼쳐져 원하는 도구를 한 번에 고를 수 있어요.' },
  { tag: '심해 보석 광맥', text: '반짝이는 크리스탈 광석은 귀한 건축 재료예요! 곡괭이로 캐낸 자리에는 천천히 새 결정이 맺힙니다.' },
  { tag: '자유로운 마을 배치', text: '뭉치 대장님과 첫 농사를 마치면 수족관 안 원하는 빈 땅 어디든 나무와 텃밭을 꾸밀 수 있어요.' },
  { tag: '영양 퇴비 만들기', text: '해초와 나뭇가지를 퇴비통에 넣어 발효시키면 작물과 세계수를 무럭무럭 키우는 영양 퇴비가 돼요.' },
  { tag: '해저 버스의 여정', text: '노란 잠수 버스는 사파이어 해류를 타고 깊은 바닷속 크리스탈 어항 성소와 하늘섬을 이어 줍니다.' },
  { tag: '낚시 손맛', text: '물고기가 찌를 물었을 때 초록빛 구간에 맞춰 릴을 당기면 대어와 귀한 진주 보물을 낚을 확률이 올라가요!' },
  { tag: '마을의 성장', text: '소라 캔디 하우스와 진주 잡화점, 버블 티 카페가 하나씩 세워질수록 수족관 마을이 더욱 활기차게 빛나요.' }
];

export function createLoadingDirector({ containerEl }) {
  let overlayEl = null;
  let canvasEl = null;
  let pctBarFillEl = null;
  let pctSubIconEl = null;
  let pctNumEl = null;
  let statusTextEl = null;
  let badgeEl = null;
  let tipTagEl = null;
  let tipBodyEl = null;
  let tipCardEl = null;

  let renderer = null;
  let scene = null;
  let camera = null;
  let turntable = null;
  let bubbleRingGroup = null;
  let currentTheme = 'aquarium_bus';
  let mountedThemeKey = '';
  let mountedGlbCount = 0;
  let rafId = 0;
  let hideTimerId = 0;
  let visible = false;
  let tipIndex = Math.floor(Math.random() * AQUARIA_GAME_TIPS.length);
  let autoTipTimer = 0;
  let lastFrameTime = 0;

  const loadingDeck = createNonRepeatingLoadingDeck();
  let postcardBgEl = null;
  let postcardSubEl = null;

  function applyNextPostcardScene(withFade = false) {
    ensureDOM();
    const card = loadingDeck.nextScene();
    currentTheme = card.theme || currentTheme;
    if (overlayEl) overlayEl.style.background = card.bgGradient;
    if (postcardBgEl) {
      if (withFade) {
        postcardBgEl.style.opacity = '0.25';
        setTimeout(() => {
          postcardBgEl.innerHTML = card.svgArt;
          postcardBgEl.style.opacity = '0.72';
        }, 180);
      } else {
        postcardBgEl.innerHTML = card.svgArt;
        postcardBgEl.style.opacity = '0.72';
      }
    }
    if (badgeEl) badgeEl.textContent = card.title;
    if (postcardSubEl) postcardSubEl.textContent = card.subtitle;
    if (tipTagEl) tipTagEl.textContent = '아쿠아리아 엽서 팁';
    if (tipBodyEl) tipBodyEl.textContent = card.tip;
    syncDioramaModels(true);
    autoTipTimer = 0;
  }

  function ensureDOM() {
    if (overlayEl) return;
    const host = containerEl || document.getElementById('game-container') || document.body;
    overlayEl = document.createElement('div');
    overlayEl.id = 'pp-live-loading-overlay';
    overlayEl.className = 'pp-live-loading-overlay hidden';
    overlayEl.innerHTML = `
      <div class="pp-ll-postcard-art" id="pp-ll-postcard-art" aria-hidden="true"></div>
      <div class="pp-ll-godrays" aria-hidden="true"></div>
      <div class="pp-ll-caustics" aria-hidden="true"></div>
      <div class="pp-ll-bubbles" aria-hidden="true">
        <span></span><span></span><span></span><span></span><span></span><span></span>
      </div>

      <div class="pp-ll-shell">
        <div class="pp-ll-header">
          <span class="pp-ll-badge" id="pp-ll-badge">심해 항해 준비</span>
          <strong class="pp-ll-title" id="pp-ll-status">크리스탈 수족관으로 향하는 중...</strong>
          <small class="pp-ll-postcard-sub" id="pp-ll-postcard-sub"></small>
        </div>

        <div class="pp-ll-stage-wrap">
          <div class="pp-ll-pedestal-glow" aria-hidden="true"></div>
          <canvas id="pp-ll-diorama-canvas" width="420" height="270"></canvas>
        </div>

        <button type="button" class="pp-ll-tip-card" id="pp-ll-tip-card" aria-label="게임 팁 넘기기">
          <span class="pp-ll-tip-tag" id="pp-ll-tip-tag">아쿠아리아 꿀팁</span>
          <p class="pp-ll-tip-text" id="pp-ll-tip-text"></p>
          <span class="pp-ll-tip-next">탭하여 다음 팁 보기 ▸</span>
        </button>

        <div class="pp-ll-progress-wrap">
          <div class="pp-ll-track">
            <div class="pp-ll-fill" id="pp-ll-fill" style="width: 6%;"></div>
            <div class="pp-ll-sub-marker" id="pp-ll-sub-marker" style="left: 6%;" aria-hidden="true">
              ${render3DUIIcon('van', 28)}
            </div>
          </div>
          <div class="pp-ll-pct-row">
            <span class="pp-ll-sub-caption">잠수 버스 순항 중</span>
            <strong class="pp-ll-pct-num" id="pp-ll-pct-num">0%</strong>
          </div>
        </div>
      </div>
    `;
    host.appendChild(overlayEl);

    canvasEl = overlayEl.querySelector('#pp-ll-diorama-canvas');
    pctBarFillEl = overlayEl.querySelector('#pp-ll-fill');
    pctSubIconEl = overlayEl.querySelector('#pp-ll-sub-marker');
    pctNumEl = overlayEl.querySelector('#pp-ll-pct-num');
    statusTextEl = overlayEl.querySelector('#pp-ll-status');
    badgeEl = overlayEl.querySelector('#pp-ll-badge');
    tipTagEl = overlayEl.querySelector('#pp-ll-tip-tag');
    tipBodyEl = overlayEl.querySelector('#pp-ll-tip-text');
    tipCardEl = overlayEl.querySelector('#pp-ll-tip-card');
    postcardBgEl = overlayEl.querySelector('#pp-ll-postcard-art');
    postcardSubEl = overlayEl.querySelector('#pp-ll-postcard-sub');

    tipCardEl?.addEventListener('click', (e) => {
      e.stopPropagation();
      applyNextPostcardScene(true);
    });
    overlayEl.addEventListener('click', () => {
      applyNextPostcardScene(true);
    });

    applyTip(tipIndex, false);
  }

  function applyTip(idx, animateBounce = false) {
    ensureDOM();
    const item = AQUARIA_GAME_TIPS[((idx % AQUARIA_GAME_TIPS.length) + AQUARIA_GAME_TIPS.length) % AQUARIA_GAME_TIPS.length];
    if (tipTagEl) tipTagEl.textContent = item.tag;
    if (tipBodyEl) tipBodyEl.textContent = item.text;
    if (animateBounce && tipCardEl) {
      tipCardEl.classList.remove('pp-tip-pop');
      void tipCardEl.offsetWidth;
      tipCardEl.classList.add('pp-tip-pop');
    }
  }

  function cycleTip(animateBounce = true) {
    tipIndex = (tipIndex + 1) % AQUARIA_GAME_TIPS.length;
    autoTipTimer = 0;
    applyTip(tipIndex, animateBounce);
  }

  function ensureThreeStage() {
    if (renderer) return;
    ensureDOM();
    if (!canvasEl) return;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(420, 270, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
    } catch (_) {
      renderer = null;
      return;
    }

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, 420 / 270, 0.1, 40);
    camera.position.set(0, 1.55, 5.15);
    camera.lookAt(0, 0.52, 0);

    const hemi = new THREE.HemisphereLight('#A8F9FF', '#124559', 1.45);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF6D6', 2.05);
    keyLight.position.set(3.5, 6.0, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#48CAE4', 1.35);
    rimLight.position.set(-4.0, 2.5, -3.5);
    scene.add(rimLight);

    turntable = new THREE.Group();
    scene.add(turntable);

    // Subtle pearl-gold diorama ring pedestal (pure glowing aura ring under real .glb models)
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#FFD166',
      emissive: '#00B4D8',
      emissiveIntensity: 0.32,
      roughness: 0.28,
      metalness: 0.45
    });
    const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.045, 14, 48), ringMat);
    ringMesh.rotation.x = Math.PI * 0.5;
    ringMesh.position.y = -0.18;
    scene.add(ringMesh);

    bubbleRingGroup = new THREE.Group();
    scene.add(bubbleRingGroup);
  }

  function clearGroup(grp) {
    if (!grp) return;
    while (grp.children.length > 0) {
      const ch = grp.children[0];
      grp.remove(ch);
      disposeObject3DTree(ch);
    }
  }

  function getThemeSpecs(theme) {
    if (theme === 'prologue_ticket') {
      return [
        { key: 'bus_submarine_chibi', scale: 0.60, pos: [0.0, 0.14, 0.0], rotY: 0.35 },
        { key: 'ui_pearl_coin_emblem', scale: 1.45, pos: [-1.05, 0.72, 0.40], rotY: -0.35 },
        { key: 'fish_clown_tropical', scale: 1.15, pos: [1.05, 0.80, 0.30], rotY: -0.75 }
      ];
    }
    if (theme === 'season1_vault') {
      return [
        { key: 'prop_chained_legacy_vault', scale: 0.56, pos: [-0.35, -0.08, 0.0], rotY: 0.32 },
        { key: 'npc_shark_tycoon_kang', scale: 0.72, pos: [0.82, -0.08, 0.32], rotY: -0.45 },
        { key: 'ui_pearl_coin_emblem', scale: 1.15, pos: [-0.95, 0.82, 0.35], rotY: 0.2 }
      ];
    }
    if (theme === 'season2_spa_ma') {
      return [
        { key: 'npc_beluga_queen_bella', scale: 0.72, pos: [-0.68, -0.08, 0.20], rotY: 0.35 },
        { key: 'npc_octopus_don_octo', scale: 0.72, pos: [0.0, -0.08, -0.20], rotY: 0.0 },
        { key: 'npc_lobster_count_leblanc', scale: 0.72, pos: [0.68, -0.08, 0.20], rotY: -0.35 }
      ];
    }
    if (theme === 'season3_atlantis') {
      return [
        { key: 'prop_atlantis_seal_monolith', scale: 0.44, pos: [0.0, -0.14, -0.10], rotY: 0.20 },
        { key: 'worldtree_kawaii_s5', scale: 0.36, pos: [-0.92, -0.12, 0.30], rotY: 0.3 },
        { key: 'fish_whale_chibi', scale: 0.24, pos: [0.85, 0.92, 0.25], rotY: -0.55 }
      ];
    }
    if (theme === 'deep_dive') {
      return [
        { key: 'gear_chibi_oxygen_helmet', scale: 2.35, pos: [-0.45, 0.55, 0.15], rotY: 0.35 },
        { key: 'weapon_aqua_harpoon', scale: 1.55, pos: [0.0, 0.15, 0.52], rotY: -0.42 },
        { key: 'fish_manta_vivid', scale: 0.58, pos: [0.65, 0.92, -0.25], rotY: -0.55 },
        { key: 'fish_clown_tropical', scale: 1.15, pos: [0.55, 0.22, 0.55], rotY: -0.8 }
      ];
    }
    if (theme === 'world_tree') {
      return [
        { key: 'worldtree_kawaii_s3', scale: 0.56, pos: [0, -0.14, 0], rotY: 0 },
        { key: 'seed_jewel_heart', scale: 1.15, pos: [-0.95, 0.55, 0.45], rotY: 0.4 },
        { key: 'item_star_berry', scale: 1.35, pos: [0.95, 0.42, 0.45], rotY: -0.35 }
      ];
    }
    if (theme === 'island_leisure') {
      return [
        { key: 'bldg_kawaii_cafe', scale: 0.34, pos: [-0.48, -0.10, -0.10], rotY: 0.35 },
        { key: 'npc_helper_bunny_haeri', scale: 0.72, pos: [0.64, -0.10, 0.28], rotY: -0.45 },
        { key: 'item_rainbow_shell', scale: 1.45, pos: [-0.75, -0.05, 0.65], rotY: 0.3 },
        { key: 'item_star_berry', scale: 1.35, pos: [0.15, 0.85, 0.35], rotY: 0.2 }
      ];
    }
    // Default: 'aquarium_bus'
    return [
      { key: 'bus_submarine_chibi', scale: 0.58, pos: [0.0, 0.12, 0.0], rotY: 0.35 },
      { key: 'seed_jewel_heart', scale: 1.05, pos: [-1.02, 0.78, 0.35], rotY: -0.3 },
      { key: 'fish_clown_tropical', scale: 1.08, pos: [1.02, 0.85, 0.28], rotY: -0.75 }
    ];
  }

  function syncDioramaModels(forceRebuild = false) {
    ensureThreeStage();
    if (!turntable) return;

    const specs = getThemeSpecs(currentTheme);
    const availableCount = specs.filter((s) => isGLBReady(s.key)).length;

    // Fallback check: if primary theme assets aren't downloaded yet during early boot, grab any loaded kawaii asset
    const fallbackKeys = ['seed_jewel_heart', 'bus_submarine_chibi', 'item_star_berry', 'fish_clown_tropical', 'item_rainbow_shell'];
    const fallbackReady = availableCount === 0 ? fallbackKeys.filter((k) => isGLBReady(k)) : [];
    const signature = `${currentTheme}:${availableCount}:${fallbackReady.join(',')}`;

    if (!forceRebuild && signature === mountedThemeKey) return;
    mountedThemeKey = signature;
    clearGroup(turntable);
    mountedGlbCount = 0;

    const activeSpecs = availableCount > 0
      ? specs.filter((s) => isGLBReady(s.key))
      : fallbackReady.slice(0, 2).map((k, idx) => ({
          key: k,
          scale: k === 'bus_submarine_chibi' ? 0.56 : 1.55,
          pos: [idx === 0 ? 0 : 0.85, 0.25, 0],
          rotY: 0.25
        }));

    for (const sp of activeSpecs) {
      const rig = createNormalizedRig(sp.key, { anchorBottom: true });
      if (rig && rig.root) {
        rig.root.scale.setScalar(sp.scale);
        rig.root.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
        rig.root.rotation.y = sp.rotY || 0;
        rig.root.userData.baseY = sp.pos[1];
        rig.root.userData.floatPhase = mountedGlbCount * 1.65;
        turntable.add(rig.root);
        mountedGlbCount++;
      }
    }

    // 유리 어항 테마일 때 투명 크리스탈 어항 구체 캡슐 추가 연출
    if (currentTheme === 'aquarium_bus' && mountedGlbCount > 0) {
      const glassSphere = new THREE.Mesh(
        new THREE.SphereGeometry(1.52, 32, 24),
        new THREE.MeshPhysicalMaterial({
          color: '#CAF0F8',
          roughness: 0.08,
          metalness: 0.05,
          transparent: true,
          opacity: 0.20,
          depthWrite: false
        })
      );
      glassSphere.position.y = 0.56;
      glassSphere.userData = { baseY: 0.56, floatPhase: 0.5 };
      turntable.add(glassSphere);
    }
  }

  function tick(now) {
    if (!visible) {
      rafId = 0;
      return;
    }
    const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 0.016;
    lastFrameTime = now;

    autoTipTimer += dt;
    if (autoTipTimer >= 3.5) {
      applyNextPostcardScene(true);
    }

    syncDioramaModels(false);

    if (renderer && scene && camera && turntable) {
      const t = now * 0.001;
      turntable.rotation.y = t * 0.72;
      for (const child of turntable.children) {
        const baseY = child.userData?.baseY ?? 0;
        const ph = child.userData?.floatPhase ?? 0;
        child.position.y = baseY + Math.sin(t * 2.3 + ph) * 0.09;
      }
      renderer.render(scene, camera);
    }

    rafId = requestAnimationFrame(tick);
  }

  function show({ theme = 'aquarium_bus', badge = '심해 항해 준비', status = '크리스탈 수족관으로 향하는 중...', pct = 4 } = {}) {
    ensureDOM();
    if (hideTimerId) {
      clearTimeout(hideTimerId);
      hideTimerId = 0;
    }
    applyNextPostcardScene(false);
    setProgress(pct, status);
    window.__aquariaUIMode?.setLoading?.(true);
    if (typeof document !== 'undefined' && document.body) document.body.dataset.uiMode = 'loading';
    overlayEl.classList.remove('hidden', 'pp-ll-fade-out');
    visible = true;
    if (!rafId) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function setProgress(pct, statusText) {
    ensureDOM();
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (pctBarFillEl) pctBarFillEl.style.width = `${Math.max(4, clamped)}%`;
    if (pctSubIconEl) pctSubIconEl.style.left = `${Math.max(4, Math.min(96, clamped))}%`;
    if (pctNumEl) pctNumEl.textContent = `${clamped}%`;
    if (statusText && statusTextEl) statusTextEl.textContent = statusText;
  }

  function hide(immediate = false) {
    if (hideTimerId) {
      clearTimeout(hideTimerId);
      hideTimerId = 0;
    }
    window.__aquariaUIMode?.setLoading?.(false);
    if (!overlayEl || !visible) {
      if (overlayEl) overlayEl.classList.add('hidden');
      return;
    }
    if (immediate) {
      visible = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      overlayEl.classList.add('hidden');
      overlayEl.classList.remove('pp-ll-fade-out');
      return;
    }
    overlayEl.classList.add('pp-ll-fade-out');
    hideTimerId = setTimeout(() => {
      hideTimerId = 0;
      visible = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      overlayEl.classList.add('hidden');
      overlayEl.classList.remove('pp-ll-fade-out');
    }, 300);
  }

  function playZoneTransition({
    theme = 'deep_dive',
    badge = '바닷속 구역 이동',
    title = '새로운 해역으로 이동하고 있어요...',
    durationMs = 1050,
    onMidpoint = null,
    onDone = null
  } = {}) {
    cycleTip(false);
    show({ theme, badge, status: title, pct: 12 });
    const startWall = Date.now();
    const safeDur = Math.max(350, Math.min(2000, Number(durationMs) || 1050));
    let midCalled = false;
    let doneCalled = false;
    let stepRaf = 0;

    const completeNow = (immediateHide = false) => {
      if (doneCalled) return;
      doneCalled = true;
      clearTimeout(watchdogId);
      if (stepRaf) { cancelAnimationFrame(stepRaf); stepRaf = 0; }
      if (!midCalled) {
        midCalled = true;
        try { onMidpoint?.(); } catch (err) { console.error('[ZoneTransition onMidpoint]', err); }
      }
      setProgress(100);
      hide(immediateHide);
      try { onDone?.(); } catch (err) { console.error('[ZoneTransition onDone]', err); }
    };

    // STEP 2.2: rAF 스로틀링/지연 시에도 최대 2.5초 내 100% 전환 보장 워치독!
    const watchdogId = setTimeout(() => {
      completeNow(true);
    }, Math.min(2400, safeDur + 550));

    function step() {
      if (doneCalled) return;
      const elapsed = Date.now() - startWall;
      const ratio = Math.min(1, elapsed / safeDur);
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      setProgress(12 + eased * 88);

      if (!midCalled && ratio >= 0.45) {
        midCalled = true;
        try { onMidpoint?.(); } catch (err) { console.error('[ZoneTransition onMidpoint]', err); }
      }

      if (ratio < 1) {
        stepRaf = requestAnimationFrame(step);
      } else {
        setProgress(100);
        setTimeout(() => completeNow(false), 80);
      }
    }
    stepRaf = requestAnimationFrame(step);
  }

  return {
    show,
    setProgress,
    hide,
    cycleTip,
    playZoneTransition,
    isVisible: () => visible
  };
}

// ==================== 5. OVERLAY SLIDE-AWAY & SINGLE STACK MANAGER (STEP 2) ====================
export function createOverlaySlideDismissManager({ onOverlayClosed } = {}) {
  const OVERLAY_CONFIGS = [
    { id: 'pp-tree-timeline-overlay', cardSelector: '.pp-tt-top-left, .pp-tt-close-btn, .pp-tt-center-card, .pp-tt-right-timeline, .pp-tt-orb-dock', closeBtnSelector: '#pp-tt-close-btn', dir: 'right', group: 'primary', triggers: ['#pp-top-tree-tree', '#pp-pt-lv-pill'] },
    { id: 'pp-more-menu-drawer', cardSelector: '.pp-more-item-btn', dir: 'right', group: 'primary', triggers: ['#pp-btn-more-menu', '#pp-top-more-toggle'] },
    { id: 'pp-coco-dialog', cardSelector: '#pp-coco-start-btn, #pp-npc-dialog-line', closeBtnSelector: '#pp-coco-start-btn', dir: 'down', group: 'primary', triggers: ['#pp-btn-guide-open'] },
    { id: 'pp-broadcast-overlay', cardSelector: '.pp-bc-card, .pp-broadcast-card, .pp-bcast-shell', dir: 'down', group: 'primary', triggers: ['#pp-top-broadcast'] },
    { id: 'pp-lumiphone-overlay', cardSelector: '.pp-phone-shell', closeBtnSelector: '#pp-phone-close', dir: 'right', group: 'primary', triggers: ['#pp-top-lumiphone', '#pp-btn-lumiphone'] },
    { id: 'pp-radial-wheel-overlay', cardSelector: '.pp-radial-ring, #pp-radial-center-pill', useOpenClass: true, dir: 'down', group: 'primary', triggers: ['#pp-tool-quick-swap', '#pp-active-tool-btn'] },
    { id: 'pp-modal-subapp', cardSelector: '.pp-modal-panel', closeBtnSelector: '[data-close-modal="pp-modal-subapp"]', dir: 'down', group: 'primary', triggers: ['#pp-btn-bag-open', '#pp-btn-shop-open', '#pp-top-alchemy', '#pp-top-neighbors'] },
    { id: 'pp-modal-expand', cardSelector: '.pp-modal-panel', closeBtnSelector: '[data-close-modal="pp-modal-expand"]', dir: 'down', group: 'primary', triggers: [] },
    { id: 'pp-petit-journal-modal', cardSelector: '.pp-pj-shell', closeBtnSelector: '#pp-pj-close', dir: 'left', group: 'primary', triggers: ['#pp-petit-journal-btn', '#pp-quest-tracker-card', '#pp-floating-quest-tracker'] },
    { id: 'pp-memory-album-modal', cardSelector: '.pp-malb-shell, .pp-malb-viewer-inner', closeBtnSelector: '#pp-malb-close-btn', dir: 'down', group: 'primary', triggers: ['#pp-top-album-btn', '#pp-cs-open-album', '#pp-pdev-open-album'] },
    { id: 'pp-polaroid-develop-modal', cardSelector: '.pp-pdev-card, .pp-pdev-shell', closeBtnSelector: '#pp-pdev-save-stay', dir: 'down', group: 'secondary', triggers: ['#pp-cs-shutter-btn'] },
    { id: 'pp-polaroid-modal', cardSelector: '.pp-pol-card, .pp-polaroid-card', dir: 'down', group: 'secondary', triggers: [] },
    { id: 'pp-trophy-dialog', cardSelector: '.pp-tr-card, .pp-trophy-card, .pp-trophy-shell', dir: 'down', group: 'primary', triggers: [] },
    { id: 'pp-garden-guide-bar', cardSelector: '.pp-gg-head, .pp-flower-card-tray', closeBtnSelector: '#pp-garden-guide-close', dir: 'down', group: 'primary', triggers: ['#pp-garden-tip-pill'] },
    { id: 'pp-breed-codex-modal', cardSelector: '.pp-bc-shell', closeBtnSelector: '#pp-breed-codex-close', dir: 'down', group: 'secondary', triggers: ['#pp-btn-breed-codex'] },
    { id: 'pp-quick-snack-tray', cardSelector: '.pp-qst-head, .pp-qst-list', closeBtnSelector: '#pp-qst-close', dir: 'down', group: 'primary', triggers: ['#pp-stamina-capsule'] },
    { id: 'pp-cafe-cooking-modal', cardSelector: '.pp-ccm-card', closeBtnSelector: '#pp-ccm-close', dir: 'down', group: 'secondary', triggers: ['#pp-qst-open-cook', '#pp-bag-open-cooking'] },
    { id: 'pp-tool-unlock-modal', cardSelector: '#pp-tool-unlock-canvas, #pp-btn-unlock-confirm, .pp-unlock-badge-top', closeBtnSelector: '#pp-btn-unlock-confirm', dir: 'down', group: 'secondary', triggers: [] }
  ];

  const closingIds = new Set();
  const openedAtMap = new Map();
  let initialized = false;

  function isElOpen(el, cfg = null) {
    if (!el || closingIds.has(el.id)) return false;
    if (cfg?.useOpenClass || el.id === 'pp-radial-wheel-overlay') {
      return el.classList.contains('open');
    }
    return !el.classList.contains('hidden');
  }

  function finalizeClose(cfg, el) {
    if (cfg.useOpenClass || el.id === 'pp-radial-wheel-overlay') {
      el.classList.remove('open');
    } else {
      if (cfg.closeBtnSelector) {
        const closeBtn = el.querySelector(cfg.closeBtnSelector) || document.querySelector(cfg.closeBtnSelector);
        if (closeBtn && !el.classList.contains('hidden')) {
          closeBtn.click();
        }
      }
      el.classList.add('hidden');
    }
    el.classList.remove('pp-slide-away-right', 'pp-slide-away-left', 'pp-slide-away-down');
    closingIds.delete(cfg.id);
    onOverlayClosed?.(cfg.id);
  }

  function slideDismissElement(cfg, customDir = null) {
    const el = document.getElementById(cfg.id);
    if (!isElOpen(el, cfg)) return;

    closingIds.add(cfg.id);
    const dir = customDir || cfg.dir || 'down';
    const animClass = dir === 'right'
      ? 'pp-slide-away-right'
      : dir === 'left'
        ? 'pp-slide-away-left'
        : 'pp-slide-away-down';

    el.classList.add(animClass);
    setTimeout(() => {
      finalizeClose(cfg, el);
    }, 210);
  }

  function closeOtherPrimaryOverlays(exceptId) {
    for (const cfg of OVERLAY_CONFIGS) {
      if (cfg.id === exceptId || cfg.group !== 'primary') continue;
      const el = document.getElementById(cfg.id);
      if (isElOpen(el)) {
        finalizeClose(cfg, el);
      }
    }
  }

  function isTargetInsideCard(cfg, el, target) {
    if (!target || !el) return false;
    // Check if element itself IS the floating card (no full-screen backdrop wrapper)
    const rect = el.getBoundingClientRect();
    const isFullscreenBackdrop = rect.width >= window.innerWidth * 0.86 && rect.height >= window.innerHeight * 0.82;

    if (!isFullscreenBackdrop) {
      return el.contains(target);
    }

    // For fullscreen backdrop wrappers, check if click landed inside inner content card(s)
    const cards = el.querySelectorAll(cfg.cardSelector);
    if (cards.length > 0) {
      for (const c of cards) {
        if (c.contains(target)) return true;
      }
      return false;
    }

    // Fallback: direct child that isn't the backdrop itself
    for (const child of el.children) {
      if (child.contains(target)) return true;
    }
    return false;
  }

  function isTargetOnTrigger(cfg, target) {
    if (!target || !cfg.triggers) return false;
    for (const sel of cfg.triggers) {
      const trig = document.querySelector(sel);
      if (trig && trig.contains(target)) return true;
    }
    return false;
  }

  function init() {
    if (initialized) return;
    initialized = true;

    // 1. Observe class mutations so opening any primary overlay enforces Single Active Overlay Stack
    const attachObservers = () => {
      for (const cfg of OVERLAY_CONFIGS) {
        const el = document.getElementById(cfg.id);
        if (!el || el.dataset.ppSlideObserved === '1') continue;
        el.dataset.ppSlideObserved = '1';

        let wasOpen = isElOpen(el, cfg);
        const obs = new MutationObserver(() => {
          const nowOpen = isElOpen(el, cfg);
          if (nowOpen && !wasOpen) {
            wasOpen = true;
            openedAtMap.set(cfg.id, performance.now());
            if (
              el.classList.contains('pp-slide-away-right') ||
              el.classList.contains('pp-slide-away-left') ||
              el.classList.contains('pp-slide-away-down')
            ) {
              el.classList.remove('pp-slide-away-right', 'pp-slide-away-left', 'pp-slide-away-down');
            }
            if (cfg.group === 'primary') {
              closeOtherPrimaryOverlays(cfg.id);
            }
          } else if (!nowOpen) {
            wasOpen = false;
          }
        });
        obs.observe(el, { attributes: true, attributeFilter: ['class'] });

        // 2. Touch/Pointer swipe-to-dismiss on open overlays
        let swipeStartX = 0;
        let swipeStartY = 0;
        let swiping = false;

        el.addEventListener('pointerdown', (ev) => {
          if (!isElOpen(el)) return;
          swipeStartX = ev.clientX;
          swipeStartY = ev.clientY;
          swiping = true;
        }, { passive: true });

        el.addEventListener('pointerup', (ev) => {
          if (!swiping || !isElOpen(el)) return;
          swiping = false;
          // Do not swipe-close if user was dragging an interactive range slider
          if (ev.target && ev.target.closest && ev.target.closest('input[type="range"]')) return;

          const dx = ev.clientX - swipeStartX;
          const dy = ev.clientY - swipeStartY;
          const absX = Math.abs(dx);
          const absY = Math.abs(dy);

          if (absX > 56 && absX > absY * 1.25) {
            slideDismissElement(cfg, dx > 0 ? 'right' : 'left');
          } else if (dy > 62 && absY > absX * 1.25) {
            // Only swipe-down dismiss if not mid-scroll inside a scrolled list
            const scroller = ev.target?.closest?.('.pp-scroll-body, .pp-tl-list, .pp-ma-grid, .pp-bc-list, .pp-subapp-body');
            if (!scroller || scroller.scrollTop <= 2) {
              slideDismissElement(cfg, 'down');
            }
          }
        }, { passive: true });
      }
    };

    attachObservers();
    // Re-attach once DOM overlays finish dynamic injection
    setTimeout(attachObservers, 400);
    setTimeout(attachObservers, 1500);

    // 3. Global Click-Outside Capture Listener
    document.addEventListener('pointerdown', (ev) => {
      attachObservers();
      const now = performance.now();
      const target = ev.target;

      // Evaluate secondary modals first (top of stack), then primary overlays
      const ordered = [
        ...OVERLAY_CONFIGS.filter((c) => c.group === 'secondary'),
        ...OVERLAY_CONFIGS.filter((c) => c.group === 'primary')
      ];

      for (const cfg of ordered) {
        const el = document.getElementById(cfg.id);
        if (!isElOpen(el)) continue;

        // Grace window (140ms) after opening so the opening tap itself never triggers instant close
        const openedAt = openedAtMap.get(cfg.id) || 0;
        if (now - openedAt < 140) continue;

        if (isTargetOnTrigger(cfg, target)) continue;
        if (isTargetInsideCard(cfg, el, target)) {
          // Clicked inside the active modal card -> stop checking lower overlays
          return;
        }

        // Clicked outside the active overlay card -> smoothly slide it away!
        slideDismissElement(cfg);
        return;
      }
    }, true);
  }

  function closeAllOverlays() {
    for (const cfg of OVERLAY_CONFIGS) {
      const el = document.getElementById(cfg.id);
      if (isElOpen(el)) {
        slideDismissElement(cfg);
      }
    }
  }

  return {
    init,
    slideDismissById: (id, dir) => {
      const cfg = OVERLAY_CONFIGS.find((c) => c.id === id);
      if (cfg) slideDismissElement(cfg, dir);
    },
    closeAllOverlays
  };
}
