// 쁘띠 플래닛(Petit Planet) — 🌱 새싹 후드 & 스타 스카프 힐링 코스튬 · 리얼 .glb 모자/도구 · 정밀 오른손 물뿌리개 파지 & 이동 수납 모듈
import * as THREE from 'three';
import { RADIAL_TOOLS, DRESSUP_PARTS } from './petit-catalog.js';
import { getSoftShadowTexture } from './petit-textures.js';
import { instantiateGLB, isGLBReady, PLAYER_UNIT_HEIGHT } from './petit-glb-loader.js';

const TOOL_GLB_KEY_MAP = {
  watering: 'tool_watering_can',
  axe: 'tool_axe',
  shovel: 'tool_shovel',
  rod: 'tool_rod',
  pickaxe: 'tool_pickaxe',
  hammer: 'tool_hammer',
  seed_bag: 'tool_seed_bag'
};

const COSMETIC_GLB_KEY_MAP = {
  straw_bonnet: 'hat_straw',
  sprout_beret: 'hat_beret',
  flower_crown: 'hat_flower',
  star_backpack: 'bag_backpack'
};

export function isTwoHandedTool(toolId) {
  return ['axe', 'shovel', 'pickaxe', 'hammer', 'rod'].includes(toolId);
}

// ==================== STEP 5.2: 정밀 그립 피벗 정렬 .glb 3D 도구 빌더 ====================
export function build3DToolMesh(toolId) {
  const g = new THREE.Group();
  g.userData.toolId = toolId;

  if (!toolId || toolId === 'hand') {
    return g;
  }

  const glbKey = TOOL_GLB_KEY_MAP[toolId];
  if (glbKey) {
    const mult = toolId === 'watering' ? 0.78 : 1.0;
    const inst = instantiateGLB(glbKey, mult);
    if (inst) {
      const h = inst.height || 0.8;
      if (toolId === 'watering') {
        // 상단 손잡이가 정확히 손 위치(0,0,0)에 오고 주둥이가 앞(+Z)을 향하도록 보정!
        inst.wrapper.position.set(0, -h * 0.34, 0.08);
        inst.wrapper.rotation.set(0.08, Math.PI * 0.5, 0);
      } else if (toolId === 'seed_bag') {
        inst.wrapper.position.set(0, -h * 0.20, 0.04);
      } else if (toolId === 'rod') {
        inst.wrapper.position.set(0, h * 0.36, 0.04);
      } else {
        inst.wrapper.position.set(0, h * 0.28, 0);
      }
      g.add(inst.wrapper);
      g.userData.isRealGLB = true;
    }
  }
  return g;
}

export function normalizeAvatarState(raw = {}) {
  const parts = {
    dress: raw?.parts?.dress || 'sprout_healer',
    acc: raw?.parts?.acc || 'sprout_hood',
    hair: raw?.parts?.hair || 'leaf_pixie',
    face: raw?.parts?.face || 'emerald_forest',
    top: raw?.parts?.top || 'vest_shirt',
    bottom: raw?.parts?.bottom || 'wide_cargo',
    socks: raw?.parts?.socks || 'knee_stripe',
    shoes: raw?.parts?.shoes || 'chunky_sneakers'
  };

  const defaultDyes = {};
  for (const cat of Object.keys(DRESSUP_PARTS)) {
    const found = DRESSUP_PARTS[cat].find((p) => p.id === parts[cat]) || DRESSUP_PARTS[cat][0];
    defaultDyes[cat] = [found?.baseC1 || '#78C248', found?.baseC2 || '#F6E58D'];
  }

  const dyes = {};
  for (const cat of Object.keys(defaultDyes)) {
    const saved = raw?.dyes?.[cat];
    dyes[cat] = Array.isArray(saved) && saved.length >= 2
      ? [saved[0] || defaultDyes[cat][0], saved[1] || defaultDyes[cat][1]]
      : [...defaultDyes[cat]];
  }

  return {
    skinHex: raw?.skinHex || '#FFE4CE',
    parts,
    dyes,
    customDyedCats: Array.isArray(raw?.customDyedCats) ? [...raw.customDyedCats] : []
  };
}

// ==================== STEP 4.2: 레퍼런스 시그니처 『🌱 새싹 방울 후드 & 노란 별 스카프』 3D 메쉬 빌더 ====================
function buildSproutHoodAndStarScarfMesh(hoodHex = '#78C248', scarfHex = '#F5C842', maxHeadY = 1.8) {
  const g = new THREE.Group();

  const greenMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(hoodHex), roughness: 0.72, metalness: 0.02 });
  const leafMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#8CE052'), roughness: 0.62, metalness: 0.02 });
  const stemMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#5A8F32'), roughness: 0.75 });
  const creamTrimMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#FAF6DC'), roughness: 0.74 });
  const starYellowMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(scarfHex), roughness: 0.64, metalness: 0.04 });

  // 1) 정수리와 뒷머리를 포근하게 감싸되 앞얼굴(+Z)은 시원하게 열어둔 1:1 밀착 새싹 방울 후드
  const headCenterY = maxHeadY * 0.872;
  const hoodShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.215, 24, 20, Math.PI * 0.22, Math.PI * 1.56, 0, Math.PI * 0.80),
    greenMat
  );
  hoodShell.position.set(0, headCenterY, -0.015);
  hoodShell.rotation.y = Math.PI * 0.5;
  hoodShell.scale.set(1.04, 1.02, 1.06);
  hoodShell.castShadow = true;
  g.add(hoodShell);

  // 후드 상단 덮개 캡 (정수리 빈틈 제거)
  const topCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.205, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.46),
    greenMat
  );
  topCrown.position.set(0, headCenterY + 0.018, -0.008);
  topCrown.scale.set(1.04, 0.94, 1.04);
  topCrown.castShadow = true;
  g.add(topCrown);

  // 얼굴 둘레 크림 아이보리 소프트 테두리 림 (얼굴을 가리지 않고 복스럽게 감싸기)
  const faceRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.158, 0.025, 12, 32),
    creamTrimMat
  );
  faceRim.position.set(0, headCenterY - 0.005, 0.112);
  g.add(faceRim);

  // 2) 정수리 갈색 꽃받침 & 두 잎 새싹 (레퍼런스 시그니처 디테일!)
  const calyxMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#8C6239'), roughness: 0.76 });
  const calyxCap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), calyxMat);
  calyxCap.scale.set(1.25, 0.42, 1.15);
  calyxCap.position.set(0, headCenterY + 0.195, 0.0);
  g.add(calyxCap);

  const sproutPivot = new THREE.Group();
  sproutPivot.position.set(0, headCenterY + 0.205, 0.0);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.09, 10), stemMat);
  stem.position.y = 0.04;
  sproutPivot.add(stem);

  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), leafMat);
    leaf.scale.set(1.32, 0.36, 0.78);
    leaf.position.set(side * 0.082, 0.092, 0.008);
    leaf.rotation.z = side * -0.32;
    leaf.rotation.y = side * 0.14;
    leaf.castShadow = true;
    sproutPivot.add(leaf);
  }
  g.add(sproutPivot);
  g.userData.sproutPivot = sproutPivot;

  // 3) 목 둘레에 딱 맞게 감기는 포근한 노란 별 스카프 & 별 브로치
  const neckY = maxHeadY * 0.758;
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.034, 12, 24), starYellowMat);
  scarfRing.rotation.x = Math.PI * 0.5 + 0.12;
  scarfRing.position.set(0, neckY, 0.015);
  scarfRing.castShadow = true;
  g.add(scarfRing);

  // 앞가슴 통통한 5각 별 스카프 매듭
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.072 : 0.035;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();
  const starBadge = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006 }),
    starYellowMat
  );
  starBadge.position.set(0, neckY - 0.038, 0.122);
  g.add(starBadge);

  // 스카프 크림 리본 자락 2갈래
  for (const sx of [-0.034, 0.034]) {
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.020, 0.058, 6, 10), creamTrimMat);
    tail.position.set(sx, neckY - 0.095, 0.118);
    tail.rotation.z = sx * -3.5;
    tail.rotation.x = -0.14;
    g.add(tail);
  }

  return g;
}

function buildWardrobeAttachments(cfg, charBounds = null) {
  const group = new THREE.Group();
  const maxHeadY = charBounds ? charBounds.max.y : PLAYER_UNIT_HEIGHT;

  // 시그니처 새싹 후드 & 스타 스카프 착용 여부 확인
  const wearSproutHood = cfg.parts.acc === 'sprout_hood' || (cfg.parts.dress === 'sprout_healer' && cfg.parts.acc === 'explorer_cap');
  if (wearSproutHood) {
    const [c1, c2] = cfg.dyes.acc || ['#78C248', '#F5C842'];
    const sproutMesh = buildSproutHoodAndStarScarfMesh(c1, c2, maxHeadY);
    group.add(sproutMesh);
    group.userData.sproutPivot = sproutMesh.userData.sproutPivot;
    return group;
  }

  const accId = cfg.parts.acc;
  if (!accId || accId === 'none' || accId === 'explorer_cap') return group;

  const glbKey = COSMETIC_GLB_KEY_MAP[accId];
  if (!glbKey) return group;

  const inst = instantiateGLB(glbKey, 1.0);
  if (!inst) return group;

  const partDef = (DRESSUP_PARTS.acc || []).find((p) => p.id === accId);
  const [accC1, accC2] = cfg.dyes.acc || [partDef?.baseC1 || '#78C248', partDef?.baseC2 || '#FAF4E6'];
  const dyedAcc = cfg.customDyedCats?.includes('acc') || (partDef && (accC1 !== partDef.baseC1 || accC2 !== partDef.baseC2));
  if (dyedAcc) {
    inst.rawClone.traverse((n) => {
      if (!n.isMesh) return;
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      mats.forEach((m) => {
        if (m?.userData?.aoUniforms) {
          m.userData.aoUniforms.uTintColA.value.set(accC1);
          m.userData.aoUniforms.uTintColB.value.set(accC2);
          m.userData.aoUniforms.uTintMix.value = 0.65;
        }
      });
    });
  }

  // 1:1 사이즈로 캐릭터 정수리/등 바운딩 박스에 밀착 장착!
  if (accId === 'star_backpack') {
    inst.wrapper.position.set(0, maxHeadY * 0.56, -0.17);
    inst.wrapper.rotation.set(0.05, Math.PI, 0);
  } else if (accId === 'flower_crown') {
    inst.wrapper.position.set(0, maxHeadY * 0.875, 0.015);
    inst.wrapper.rotation.set(-0.08, 0, 0);
  } else if (accId === 'sprout_beret') {
    inst.wrapper.position.set(0.015, maxHeadY * 0.895, -0.01);
    inst.wrapper.rotation.set(0.06, 0, -0.10);
  } else {
    inst.wrapper.position.set(0, maxHeadY * 0.885, -0.01);
    inst.wrapper.rotation.set(-0.06, 0, 0);
  }

  group.add(inst.wrapper);
  return group;
}

function isCatDyed(cfg, cat) {
  if (cfg.customDyedCats?.includes(cat)) return true;
  const partId = cfg.parts[cat];
  const def = (DRESSUP_PARTS[cat] || []).find((p) => p.id === partId) || DRESSUP_PARTS[cat]?.[0];
  const cur = cfg.dyes[cat];
  if (!def || !cur) return false;
  return cur[0]?.toUpperCase() !== def.baseC1?.toUpperCase() || cur[1]?.toUpperCase() !== def.baseC2?.toUpperCase();
}

export function buildPetitPlanetStylizedAvatar(rawAvatarCfg, worldScale = 1.0, withShadow = true) {
  const cfg = normalizeAvatarState(rawAvatarCfg);
  const root = new THREE.Group();

  if (withShadow) {
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.45, 1.45),
      new THREE.MeshBasicMaterial({ map: getSoftShadowTexture(), transparent: true, opacity: 0.78, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.02;
    root.add(sh);
  }

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const preferredKey = isGLBReady('player') ? 'player' : 'player_tpose';
  const glbInst = instantiateGLB(preferredKey, 1.0) || instantiateGLB('player_tpose', 1.0);

  const toolCarrier = new THREE.Group();
  toolCarrier.position.set(-0.20, PLAYER_UNIT_HEIGHT * 0.43, 0.28);
  bodyPivot.add(toolCarrier);

  const overheadPrizeSocket = new THREE.Group();
  overheadPrizeSocket.position.set(0, PLAYER_UNIT_HEIGHT * 1.12, 0.12);
  overheadPrizeSocket.visible = false;
  const glbCrop = instantiateGLB('crop', 0.75);
  if (glbCrop) {
    overheadPrizeSocket.add(glbCrop.wrapper);
  }
  bodyPivot.add(overheadPrizeSocket);

  if (glbInst) {
    bodyPivot.add(glbInst.wrapper);

    const isSproutSet = cfg.parts.dress === 'sprout_healer';
    const hairDyed = isCatDyed(cfg, 'hair') || isSproutSet || cfg.parts.hair !== 'ponytail_ribbon';
    const topCat = cfg.parts.dress !== 'none' ? 'dress' : 'top';
    const topDyed = isSproutSet || isCatDyed(cfg, topCat) || cfg.parts.dress !== 'none';
    const btmDyed = isSproutSet || isCatDyed(cfg, 'bottom') || cfg.parts.bottom !== 'denim_mini';
    const shoeDyed = isSproutSet || isCatDyed(cfg, 'shoes') || cfg.parts.shoes === 'chunky_sneakers';

    if (hairDyed || topDyed || btmDyed || shoeDyed) {
      glbInst.rawClone.traverse((n) => {
        if (!n.isMesh) return;
        const mats = Array.isArray(n.material) ? n.material : [n.material];
        mats.forEach((m) => {
          const u = m?.userData?.aoUniforms;
          if (!u) return;
          u.uUseRegionalDye.value = 1.0;
          if (hairDyed) {
            u.uHairColA.value.set(cfg.dyes.hair[0]);
            u.uHairColB.value.set(cfg.dyes.hair[1]);
            u.uHairMix.value = 0.70;
          }
          if (topDyed) {
            const cA = isSproutSet && !isCatDyed(cfg, 'dress') ? '#78C248' : cfg.dyes[topCat][0];
            const cB = isSproutSet && !isCatDyed(cfg, 'dress') ? '#D8F2B8' : cfg.dyes[topCat][1];
            u.uTopColA.value.set(cA);
            u.uTopColB.value.set(cB);
            u.uTopMix.value = 0.80;
          }
          if (btmDyed) {
            const bA = isSproutSet && !isCatDyed(cfg, 'bottom') ? '#8FD158' : cfg.dyes.bottom[0];
            const bB = isSproutSet && !isCatDyed(cfg, 'bottom') ? '#DCF5C0' : cfg.dyes.bottom[1];
            u.uBottomColA.value.set(bA);
            u.uBottomColB.value.set(bB);
            u.uBottomMix.value = 0.78;
          }
          if (shoeDyed) {
            const sA = isSproutSet && !isCatDyed(cfg, 'shoes') ? '#78C248' : cfg.dyes.shoes[0];
            const sB = isSproutSet && !isCatDyed(cfg, 'shoes') ? '#8C6239' : cfg.dyes.shoes[1];
            u.uShoeColA.value.set(sA);
            u.uShoeColB.value.set(sB);
            u.uShoeMix.value = 0.74;
          }
        });
      });
    }

    const wardAttach = buildWardrobeAttachments(cfg, glbInst.bounds);
    bodyPivot.add(wardAttach);

    const boneRest = {};
    if (glbInst.rigBones) {
      for (const [bk, bone] of Object.entries(glbInst.rigBones)) {
        if (bone) boneRest[bk] = bone.rotation.clone();
      }
    }

    root.scale.setScalar(worldScale);
    root.userData.glbRig = {
      isGLB: true,
      bodyPivot,
      glbInst,
      boneRest,
      wardAttach,
      toolCarrier,
      overheadPrizeSocket,
      equippedToolId: null,
      equippedWasGLB: false,
      lastAnimMs: 0
    };
    root.userData.toolSocket = toolCarrier;
    return root;
  }

  root.scale.setScalar(worldScale);
  root.userData.glbRig = {
    isGLB: false,
    bodyPivot,
    glbInst: null,
    boneRest: {},
    wardAttach: null,
    toolCarrier,
    overheadPrizeSocket,
    equippedToolId: null,
    equippedWasGLB: false,
    lastAnimMs: 0
  };
  root.userData.toolSocket = toolCarrier;
  return root;
}

// ==================== STEP 5.2: 정밀 오른손 물뿌리개 파지(이동 중 깔끔 수납!) & 모션 엔진 ====================
export function applyAvatarJointAnimation(avatarMesh, animState = {}, nowMs = 0) {
  const rig = avatarMesh?.userData?.glbRig;
  if (!rig) return;

  const t = nowMs * 0.001;
  const dt = rig.lastAnimMs > 0 ? Math.min(0.05, Math.max(0.001, (nowMs - rig.lastAnimMs) * 0.001)) : 0.016;
  rig.lastAnimMs = nowMs;

  const {
    moving = false,
    actionType = null,
    actionProg = 0,
    studioIdle = false,
    waveTimer = 0,
    activeTool = 'hand'
  } = animState;

  // 정수리 두 잎 새싹 살랑임 애니메이션
  const sproutPivot = rig.wardAttach?.userData?.sproutPivot;
  if (sproutPivot) {
    sproutPivot.rotation.z = Math.sin(t * (moving ? 9.0 : 2.6)) * (moving ? 0.14 : 0.05);
  }

  const targetGlbKey = TOOL_GLB_KEY_MAP[activeTool];
  const glbNowReady = targetGlbKey ? isGLBReady(targetGlbKey) : true;

  if (rig.equippedToolId !== activeTool || (!rig.equippedWasGLB && glbNowReady && activeTool !== 'hand')) {
    rig.equippedToolId = activeTool;
    while (rig.toolCarrier.children.length) {
      rig.toolCarrier.remove(rig.toolCarrier.children[0]);
    }
    if (activeTool && activeTool !== 'hand' && !studioIdle) {
      const tm = build3DToolMesh(activeTool);
      rig.equippedWasGLB = Boolean(tm.userData.isRealGLB);
      rig.toolCarrier.add(tm);
    } else {
      rig.equippedWasGLB = false;
    }
  }

  // STEP 5.2: 달리는 도중(미사용 이동 중)에는 도구를 깔끔하게 수납하여 엉덩이 옆 공중 부양 현상 100% 방지!
  const stowWhileRunning = moving && !actionType;
  rig.toolCarrier.visible = Boolean(
    !studioIdle &&
    activeTool &&
    activeTool !== 'hand' &&
    !stowWhileRunning &&
    actionType !== 'pickup_celebrate'
  );
  rig.overheadPrizeSocket.visible = false;

  rig.bodyPivot.position.set(0, 0, 0);
  rig.bodyPivot.rotation.set(0, 0, 0);

  const glbInst = rig.glbInst;
  const bones = glbInst?.rigBones || {};

  if (glbInst?.mixer) {
    if (studioIdle) {
      if (glbInst.walkAction) {
        glbInst.walkAction.setEffectiveWeight(1.0);
        glbInst.walkAction.setEffectiveTimeScale(0.0);
        glbInst.walkAction.time = 0.22;
      }
      if (glbInst.runAction) glbInst.runAction.setEffectiveWeight(0.0);
      glbInst.mixer.update(0.0001);
    } else if (moving && !actionType) {
      if (glbInst.runAction) {
        glbInst.walkAction?.setEffectiveWeight(0.25);
        glbInst.walkAction?.setEffectiveTimeScale(1.15);
        glbInst.runAction.setEffectiveWeight(0.75);
        glbInst.runAction.setEffectiveTimeScale(1.15);
      } else if (glbInst.walkAction) {
        glbInst.walkAction.setEffectiveWeight(1.0);
        glbInst.walkAction.setEffectiveTimeScale(1.35);
      }
      glbInst.mixer.update(dt);
    } else {
      if (glbInst.walkAction) {
        glbInst.walkAction.setEffectiveWeight(1.0);
        glbInst.walkAction.setEffectiveTimeScale(0.0);
        glbInst.walkAction.time = 0.22;
      }
      if (glbInst.runAction) glbInst.runAction.setEffectiveWeight(0.0);
      glbInst.mixer.update(0.0001);
    }
  }

  for (const [bk, restRot] of Object.entries(rig.boneRest)) {
    if (bones[bk] && !moving) {
      bones[bk].rotation.copy(restRot);
    }
  }

  if (studioIdle) {
    rig.bodyPivot.position.y = Math.sin(t * 2.2) * 0.012;
    if (bones.head) {
      bones.head.rotation.y = (rig.boneRest.head?.y || 0) + Math.sin(t * 0.9) * 0.07;
      bones.head.rotation.z = (rig.boneRest.head?.z || 0) + Math.sin(t * 1.4) * 0.035;
    }
    if (waveTimer > 0 && bones.rightArm) {
      bones.rightArm.rotation.z = (rig.boneRest.rightArm?.z || 0) + 0.85 + Math.sin(t * 14) * 0.25;
    }
    return;
  }

  // 기본 도구 파지 자세 (물뿌리개: 오른손이 상단 손잡이를 자연스럽게 쥐고 주둥이가 정면 +Z를 향함!)
  if (activeTool === 'watering') {
    const bob = Math.sin(t * 2.2) * 0.015;
    rig.toolCarrier.position.set(-0.21, PLAYER_UNIT_HEIGHT * 0.42 + bob, 0.28);
    rig.toolCarrier.rotation.set(0.10, 0, 0);
    if (!moving && bones.rightArm) {
      bones.rightArm.rotation.x = (rig.boneRest.rightArm?.x || 0) - 0.55;
      bones.rightArm.rotation.z = (rig.boneRest.rightArm?.z || 0) - 0.08;
    }
  } else if (isTwoHandedTool(activeTool)) {
    const idleBob = Math.sin(t * 2.4) * 0.02;
    rig.toolCarrier.position.set(0.14, PLAYER_UNIT_HEIGHT * 0.43 + idleBob, 0.28);
    rig.toolCarrier.rotation.set(0.28, -0.24, 0.54);
    if (!moving && bones.rightArm && bones.leftArm) {
      bones.rightArm.rotation.x = (rig.boneRest.rightArm?.x || 0) - 0.50;
      bones.leftArm.rotation.x = (rig.boneRest.leftArm?.x || 0) - 0.60;
      bones.leftArm.rotation.y = (rig.boneRest.leftArm?.y || 0) + 0.34;
    }
  } else {
    rig.toolCarrier.position.set(-0.18, PLAYER_UNIT_HEIGHT * 0.44, 0.25);
    rig.toolCarrier.rotation.set(0.22, 0, 0);
  }

  if (!actionType) return;
  const p = THREE.MathUtils.clamp(actionProg, 0, 1);

  if (actionType === 'pickup_celebrate') {
    if (p < 0.42) {
      const k = Math.sin((p / 0.42) * Math.PI);
      rig.bodyPivot.position.y = -0.20 * k;
      rig.bodyPivot.rotation.x = 0.42 * k;
    } else {
      const k = Math.sin(((p - 0.42) / 0.58) * Math.PI);
      rig.bodyPivot.position.y = 0.14 * k;
      rig.bodyPivot.rotation.x = -0.08 * k;
      if (bones.rightArm) bones.rightArm.rotation.x = -2.1 * k;
      if (bones.leftArm) bones.leftArm.rotation.x = -2.1 * k;
      rig.overheadPrizeSocket.visible = k > 0.18;
      rig.overheadPrizeSocket.scale.setScalar(Math.min(1, k * 1.3));
    }
  } else if (actionType === 'water_pour') {
    const tilt = Math.sin(p * Math.PI);
    const sweep = Math.sin(p * Math.PI * 2.5) * 0.32;
    rig.bodyPivot.rotation.x = 0.22 * tilt;
    rig.bodyPivot.rotation.y = sweep;
    rig.toolCarrier.position.set(-0.04 + sweep * 0.24, PLAYER_UNIT_HEIGHT * (0.46 + 0.08 * tilt), 0.44);
    rig.toolCarrier.rotation.set(0.82 * tilt + 0.12, sweep * 0.7, 0);
    if (bones.rightArm) bones.rightArm.rotation.x = -0.95 * tilt - 0.35;
    if (bones.leftArm) bones.leftArm.rotation.x = -0.85 * tilt - 0.25;
  } else if (actionType === 'seawater_scoop') {
    if (p < 0.55) {
      const k = Math.sin((p / 0.55) * (Math.PI * 0.5));
      rig.bodyPivot.position.y = -0.24 * k;
      rig.bodyPivot.rotation.x = 0.54 * k;
      rig.toolCarrier.position.set(-0.08, PLAYER_UNIT_HEIGHT * (0.40 - 0.24 * k), 0.36 + 0.22 * k);
      rig.toolCarrier.rotation.set(0.95 * k + 0.15, 0, 0);
    } else {
      const k = (p - 0.55) / 0.45;
      rig.bodyPivot.position.y = -0.24 * (1 - k);
      rig.bodyPivot.rotation.x = 0.54 * (1 - k);
      rig.toolCarrier.position.set(-0.08, PLAYER_UNIT_HEIGHT * (0.16 + 0.28 * k), 0.48 - 0.16 * k);
      rig.toolCarrier.rotation.set(1.10 * (1 - k) + 0.12, 0, 0);
    }
  } else if (actionType === 'station_craft') {
    const pulse = Math.sin(p * Math.PI * 4);
    rig.bodyPivot.rotation.x = 0.16 * Math.sin(p * Math.PI);
    rig.bodyPivot.rotation.y = pulse * 0.15;
    if (bones.rightArm) bones.rightArm.rotation.x = -0.90 + pulse * 0.30;
    if (bones.leftArm) bones.leftArm.rotation.x = -0.90 - pulse * 0.30;
  } else if (actionType === 'axe_chop') {
    const swing = p < 0.36
      ? -THREE.MathUtils.lerp(0, 1.12, p / 0.36)
      : THREE.MathUtils.lerp(-1.12, 1.30, Math.min(1, (p - 0.36) / 0.32));
    rig.bodyPivot.rotation.y = -swing * 0.52;
    rig.bodyPivot.rotation.x = Math.max(0, swing * 0.28);
    rig.toolCarrier.position.set(0.14 - swing * 0.22, PLAYER_UNIT_HEIGHT * 0.48 - swing * 0.15, 0.38);
    rig.toolCarrier.rotation.set(0.35 + swing * 0.98, -0.20 - swing * 0.45, 0.42);
  } else if (actionType === 'shovel_dig') {
    if (p < 0.46) {
      const k = p / 0.46;
      rig.bodyPivot.position.y = -0.15 * k;
      rig.bodyPivot.rotation.x = 0.38 * k;
      rig.toolCarrier.position.set(0.12, PLAYER_UNIT_HEIGHT * (0.42 - 0.16 * k), 0.36 + 0.18 * k);
      rig.toolCarrier.rotation.set(0.98 * k + 0.35, -0.15, 0.38);
    } else {
      const k = Math.sin(((p - 0.46) / 0.54) * Math.PI);
      rig.bodyPivot.rotation.x = 0.38 - 0.55 * k;
      rig.toolCarrier.position.set(0.12, PLAYER_UNIT_HEIGHT * (0.26 + 0.26 * k), 0.50);
      rig.toolCarrier.rotation.set(1.25 - 1.35 * k, -0.15, 0.38);
    }
  } else if (actionType === 'seed_scatter') {
    const sway = Math.sin(p * Math.PI * 5);
    rig.bodyPivot.rotation.x = 0.24 * Math.sin(p * Math.PI);
    rig.bodyPivot.rotation.y = sway * 0.20;
    rig.toolCarrier.position.set(-0.10 + sway * 0.18, PLAYER_UNIT_HEIGHT * 0.45, 0.36);
  } else if (actionType === 'rod_fish') {
    if (p < 0.34) {
      const k = p / 0.34;
      rig.toolCarrier.rotation.set(-1.0 * k + 0.3, -0.1, 0.25);
    } else if (p < 0.68) {
      rig.toolCarrier.rotation.set(0.65, -0.1, 0.20);
    } else {
      const yank = Math.sin(((p - 0.68) / 0.32) * Math.PI);
      rig.bodyPivot.rotation.x = -0.25 * yank;
      rig.toolCarrier.rotation.set(0.65 - 1.30 * yank, -0.1, 0.20);
    }
  } else if (actionType === 'pickaxe_mine' || actionType === 'hammer_build') {
    const hit = p < 0.40
      ? -THREE.MathUtils.lerp(0, 1.35, p / 0.40)
      : THREE.MathUtils.lerp(-1.35, 0.98, Math.min(1, (p - 0.40) / 0.28));
    rig.bodyPivot.rotation.x = Math.max(-0.16, hit * 0.34);
    rig.toolCarrier.position.set(0.10, PLAYER_UNIT_HEIGHT * (0.50 - hit * 0.14), 0.38);
    rig.toolCarrier.rotation.set(0.45 + hit * 0.98, -0.12, 0.25);
  }
}

// ==================== 오프스크린 리얼 .glb & 새싹 후드 썸네일 생성기 ====================
const toolIconDataUrls = new Map();
const partThumbDataUrls = new Map();
const generatedPartCats = new Set();
let thumbsGeneratedWithGLB = false;

function makeSvgBadgeDataUrl(emoji, bg1 = '#FFFDF5', bg2 = '#F6E58D') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
    <defs>
      <radialGradient id="rg" cx="45%" cy="38%" r="60%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </radialGradient>
    </defs>
    <circle cx="64" cy="64" r="56" fill="url(#rg)" stroke="#FFFFFF" stroke-width="4"/>
    <text x="64" y="82" font-size="56" text-anchor="middle">${emoji}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function withThumbRenderer(fn) {
  if (typeof document === 'undefined') return;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ren = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
    ren.setSize(128, 128);
    ren.outputColorSpace = THREE.SRGBColorSpace;
    ren.toneMapping = THREE.ACESFilmicToneMapping;
    ren.toneMappingExposure = 1.10;

    const sc = new THREE.Scene();
    sc.add(new THREE.AmbientLight(0xffffff, 0.68));
    const key = new THREE.DirectionalLight(0xFFF8EA, 2.2);
    key.position.set(3, 5, 4);
    sc.add(key);
    sc.add(new THREE.HemisphereLight(0xBCE2F7, 0x3B7A3E, 0.85));

    const cam = new THREE.PerspectiveCamera(35, 1, 0.05, 25);
    fn(ren, sc, cam, canvas);

    ren.forceContextLoss();
    ren.dispose();
  } catch (_) {}
}

export function ensure3DThumbnailsGenerated(force = false) {
  const glbToolsLoaded = isGLBReady('tool_axe') && isGLBReady('tool_watering_can');
  if (thumbsGeneratedWithGLB && !force) return { toolIconDataUrls, partThumbDataUrls };
  if (!glbToolsLoaded && toolIconDataUrls.size > 0 && !force) return { toolIconDataUrls, partThumbDataUrls };

  if (glbToolsLoaded) {
    thumbsGeneratedWithGLB = true;
    generatedPartCats.delete('acc');
  }

  toolIconDataUrls.set('hand', makeSvgBadgeDataUrl('✋', '#FFFDF5', '#F6E58D'));

  if (glbToolsLoaded) {
    withThumbRenderer((ren, sc, cam, canvas) => {
      for (const tool of RADIAL_TOOLS) {
        if (tool.id === 'hand') continue;
        const holder = new THREE.Group();
        const mesh = build3DToolMesh(tool.id);
        const box = new THREE.Box3().setFromObject(mesh);
        if (box.isEmpty()) {
          toolIconDataUrls.set(tool.id, makeSvgBadgeDataUrl(tool.icon, '#EBF7FA', '#9CE3DC'));
          continue;
        }
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxD = Math.max(size.x, size.y, size.z, 0.35);
        mesh.position.sub(center);
        holder.add(mesh);
        holder.rotation.set(0.24, -0.48, -0.32);
        sc.add(holder);

        cam.position.set(0, 0.04, maxD * 1.65);
        cam.lookAt(0, 0, 0);
        ren.render(sc, cam);
        toolIconDataUrls.set(tool.id, canvas.toDataURL('image/png'));
        sc.remove(holder);
      }
    });
  } else {
    for (const tool of RADIAL_TOOLS) {
      if (!toolIconDataUrls.has(tool.id)) {
        toolIconDataUrls.set(tool.id, makeSvgBadgeDataUrl(tool.icon, '#EBF7FA', '#BAEBF2'));
      }
    }
  }

  return { toolIconDataUrls, partThumbDataUrls };
}

function ensureCategoryPartThumbs(catId) {
  if (!catId || generatedPartCats.has(catId)) return;
  const list = DRESSUP_PARTS[catId] || [];

  if (catId === 'acc' && isGLBReady('hat_straw')) {
    generatedPartCats.add(catId);
    withThumbRenderer((ren, sc, cam, canvas) => {
      for (const part of list) {
        if (part.id === 'sprout_hood') {
          partThumbDataUrls.set(`${catId}:${part.id}`, makeSvgBadgeDataUrl('🌱', '#E8F8DC', '#78C248'));
          continue;
        }
        const gKey = COSMETIC_GLB_KEY_MAP[part.id];
        if (!gKey) {
          partThumbDataUrls.set(`${catId}:${part.id}`, makeSvgBadgeDataUrl(part.isNone ? '✕' : '🧢', part.baseC2, part.baseC1));
          continue;
        }
        const inst = instantiateGLB(gKey, 1.0);
        if (!inst) continue;
        const holder = new THREE.Group();
        const box = new THREE.Box3().setFromObject(inst.wrapper);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxD = Math.max(size.x, size.y, size.z, 0.25);
        inst.wrapper.position.sub(center);
        holder.add(inst.wrapper);
        holder.rotation.set(0.24, part.slot === 'bag' ? Math.PI * 0.8 : -0.45, 0);
        sc.add(holder);

        cam.position.set(0, 0.05, maxD * 1.75);
        cam.lookAt(0, 0, 0);
        ren.render(sc, cam);
        partThumbDataUrls.set(`${catId}:${part.id}`, canvas.toDataURL('image/png'));
        sc.remove(holder);
      }
    });
    return;
  }

  if (catId !== 'acc') {
    generatedPartCats.add(catId);
  }
  const catEmoji = { dress: '🌱', hair: '💇', face: '👁️', top: '🧥', bottom: '🩳', socks: '🧦', shoes: '👟', acc: '🧢' }[catId] || '✨';
  for (const part of list) {
    const emoji = part.isSproutSignature ? '🌱' : (part.isNone ? '✕' : catEmoji);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
      <defs>
        <linearGradient id="lg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${part.baseC1 || '#78C248'}"/>
          <stop offset="100%" stop-color="${part.baseC2 || '#FAF6DC'}"/>
        </linearGradient>
      </defs>
      <rect x="10" y="10" width="108" height="108" rx="28" fill="url(#lg)" stroke="#FFFFFF" stroke-width="4"/>
      <circle cx="64" cy="64" r="34" fill="#FFFFFF" fill-opacity="0.82"/>
      <text x="64" y="79" font-size="44" text-anchor="middle">${emoji}</text>
    </svg>`;
    partThumbDataUrls.set(`${catId}:${part.id}`, `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`);
  }
}

export function getTool3DThumb(toolId) {
  ensure3DThumbnailsGenerated();
  return toolIconDataUrls.get(toolId) || '';
}

export function getPart3DThumb(catId, partId) {
  ensureCategoryPartThumbs(catId);
  return partThumbDataUrls.get(`${catId}:${partId}`) || '';
}
