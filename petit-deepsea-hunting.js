// petit-deepsea-hunting.js — AQUARIA v43 STEP 4 & STEP 5 Master Spatial Expansion
// 1) STEP 4: 서쪽 연결 『반구형 서브 어항 온실 농장 (Sub-Dome Greenhouse, 반경 32m, 중심 x=-84, z=0)』 & 자동 개폐 유리문 통로(bldg_subdome_connector_door.glb)!
// 2) STEP 5: 동북쪽 잠수 에어록(x=39.2, z=-39.2) -> 마을과 완전히 분리된 『독립 3D 심해 산호초 수영 사냥터 (deep_sea_reef)』!
//    - 기존 6% 낚싯대 게이지 폐기! 산소 헬멧 + 오리발 착용 3D 입체 수영 + 황금 버블 어망(weapon_bubble_net_gun.glb) & 아쿠아 로프 작살총(weapon_aqua_harpoon.glb) 조준 발사 사냥!

import * as THREE from 'three';
import { instantiateGLB, disposeObject3DTree } from './petit-glb-loader.js';
import { render3DUIIcon, getBaked3DIconUrl, trigger3DButtonJellyPop } from './petit-glb-icon-studio.js';

export const SUBDOME_CENTER = { x: -85.0, z: 0.0 };
export const SUBDOME_RADIUS = 26.5;
export const SUBDOME_DOOR_POS = { x: -58.2, z: 0.0 };

export const NORTHEAST_DIVE_AIRLOCK_POS = { x: 39.2, z: -39.2 };

export const DEEPSEA_FISH_CATALOG = [
  { id: 'fish_coral_clown', name: '산호 흰동가리', iconKey: 'fish', glbKey: 'fish_clown_tropical', scale: 1.05, speed: 2.3, hp: 1, rarity: 'common', preferWeapon: 'bubble_net', exp: 22, luka: 2, tintHex: null },
  { id: 'fish_blue_tang', name: '사파이어 블루탱', iconKey: 'fish', glbKey: 'fish', scale: 1.18, speed: 2.6, hp: 1, rarity: 'uncommon', preferWeapon: 'bubble_net', exp: 28, luka: 3, tintHex: '#00B4D8' },
  { id: 'fish_golden_tang', name: '황금 나비돔', iconKey: 'fish', glbKey: 'fish_clown_tropical', scale: 1.22, speed: 2.8, hp: 1, rarity: 'rare', preferWeapon: 'bubble_net', exp: 34, luka: 4, tintHex: '#FFD166' },
  { id: 'fish_cloud_carp', name: '푸른 구름잉어', iconKey: 'fish', glbKey: 'fish', scale: 1.25, speed: 2.2, hp: 1, rarity: 'common', preferWeapon: 'bubble_net', exp: 20, luka: 2, tintHex: '#72EFDD' },
  { id: 'fish_udon_puffer', name: '통통 황금복어', iconKey: 'puffer_bomb', glbKey: 'prop_golden_puffer_bomb', scale: 0.92, speed: 1.9, hp: 1, rarity: 'rare', preferWeapon: 'bubble_net', exp: 32, luka: 4, tintHex: null },
  { id: 'fish_ruby_seahorse', name: '루비 해마', iconKey: 'seahorse_carriage', glbKey: 'fish_clown_tropical', scale: 1.28, speed: 2.9, hp: 1, rarity: 'epic', preferWeapon: 'harpoon', exp: 48, luka: 7, tintHex: '#FF5C77' },
  { id: 'fish_star_koi', name: '별빛 비단잉어', iconKey: 'fish', glbKey: 'fish', scale: 1.48, speed: 3.1, hp: 1, rarity: 'rare', preferWeapon: 'harpoon', exp: 38, luka: 5, tintHex: '#FF758F' },
  { id: 'fish_crystal_jelly', name: '은하수 만타가오리', iconKey: 'speed_buff', glbKey: 'fish_manta_vivid', scale: 1.05, speed: 2.7, hp: 1, rarity: 'epic', preferWeapon: 'harpoon', exp: 55, luka: 9, tintHex: null },
  { id: 'fish_abyss_lantern', name: '초롱 심해 대왕어', iconKey: 'whale', glbKey: 'fish_manta_vivid', scale: 1.32, speed: 3.3, hp: 1, rarity: 'legendary', preferWeapon: 'harpoon', exp: 72, luka: 14, tintHex: '#FFD166' }
];

// 플레이어가 메인 어항(R=58), 연결 유리 통로, 또는 서쪽 서브 어항 온실(R=32) 내부에 있는지 판정
export function isInsideAnyBreathableDome(x, z, mainRadius = 58.0) {
  const dMain = Math.hypot(x, z);
  if (dMain <= mainRadius - 1.05) return true;

  // 메인 어항 <-> 서쪽 서브 어항 연결 유리 아치 터널 (x: -64.5 ~ -51.5, |z| <= 4.6)
  if (x >= -64.5 && x <= -51.5 && Math.abs(z) <= 4.6) return true;

  const dSub = Math.hypot(x - SUBDOME_CENTER.x, z - SUBDOME_CENTER.z);
  if (dSub <= SUBDOME_RADIUS - 1.10) return true;

  return false;
}

// 벽 충돌 클램프: 메인 어항 + 연결 통로 + 서쪽 서브 어항 합집합 내부로 자연스럽게 슬라이딩
export function clampToConnectedDomes(rx, rz, mainRadius = 58.0) {
  if (isInsideAnyBreathableDome(rx, rz, mainRadius)) {
    return { x: rx, z: rz, clamped: false };
  }

  // 연결 통로 입구 근처(|z| <= 6.4, x in [-64.5, -51.5])는 z만 통로 폭 안으로 유도
  if (rx >= -64.5 && rx <= -51.5 && Math.abs(rz) <= 6.4) {
    return { x: rx, z: THREE.MathUtils.clamp(rz, -4.5, 4.5), clamped: true };
  }

  // 서브 어항 쪽에 더 가까우면 서브 어항 반경으로 클램프
  if (rx < -59.5) {
    const dx = rx - SUBDOME_CENTER.x;
    const dz = rz - SUBDOME_CENTER.z;
    const d = Math.hypot(dx, dz) || 1;
    const maxR = SUBDOME_RADIUS - 1.15;
    return {
      x: SUBDOME_CENTER.x + (dx / d) * maxR,
      z: SUBDOME_CENTER.z + (dz / d) * maxR,
      clamped: true
    };
  }

  // 기본 메인 어항 반경 클램프
  const d = Math.hypot(rx, rz) || 1;
  const maxR = mainRadius - 1.15;
  return {
    x: (rx / d) * maxR,
    z: (rz / d) * maxR,
    clamped: true
  };
}

// ==================== STEP 4: 서쪽 반구형 서브 어항 온실 농장 & 개폐식 유리문 3D 빌더 ====================
export function buildSubDomeGreenhouseRig(getTerrainHeightWorld) {
  const root = new THREE.Group();
  root.name = 'SubDomeGreenhouseRig';

  const baseY = 0.0;

  // 1) 온실 서브 어항 바닥 원형 비옥한 에메랄드 잔디 & 황금 테두리 데크 (반경 32m)
  const grassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#27AE8A'),
    roughness: 0.72,
    metalness: 0.04
  });
  const floorDisk = new THREE.Mesh(new THREE.CylinderGeometry(SUBDOME_RADIUS - 0.3, SUBDOME_RADIUS + 0.6, 0.6, 48), grassMat);
  floorDisk.position.set(SUBDOME_CENTER.x, baseY - 0.3, SUBDOME_CENTER.z);
  floorDisk.receiveShadow = true;
  root.add(floorDisk);

  // 중앙 온실 산책로 디딤돌 패드 (연결 통로 x=-54 에서 x=-84 온실 중앙까지!)
  const stoneMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#F6E4C2'), roughness: 0.58, metalness: 0.06 });
  const corridorFloor = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.14, 7.6), stoneMat);
  corridorFloor.position.set(-57.5, baseY - 0.03, 0);
  corridorFloor.receiveShadow = true;
  root.add(corridorFloor);

  // 2) 반구형 크리스탈 유리 온실 돔 쉘 + 황금 아치 리브
  const domeGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#B8F3FF'),
    emissive: new THREE.Color('#00B4D8'),
    emissiveIntensity: 0.08,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.19,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const domeShell = new THREE.Mesh(
    new THREE.SphereGeometry(SUBDOME_RADIUS, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
    domeGlassMat
  );
  domeShell.position.set(SUBDOME_CENTER.x, baseY - 0.1, SUBDOME_CENTER.z);
  domeShell.name = 'subdome_glass_shell';
  root.add(domeShell);

  const goldRibMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FFD166'),
    roughness: 0.28,
    metalness: 0.58,
    emissive: new THREE.Color('#FF9F1C'),
    emissiveIntensity: 0.15
  });
  // 동쪽 연결 통로(angle = 0 부근 ±0.20rad)는 바닥 턱이 가로막지 않도록 열림 호(2*PI - 0.40)로 생성 + 리브도 +0.5칸 회전 오프셋!
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(SUBDOME_RADIUS, 0.30, 14, 64, Math.PI * 2 - 0.40), goldRibMat);
  baseRing.rotation.x = Math.PI * 0.5;
  baseRing.rotation.z = 0.20;
  baseRing.position.set(SUBDOME_CENTER.x, baseY + 0.14, SUBDOME_CENTER.z);
  root.add(baseRing);

  for (let r = 0; r < 4; r++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(SUBDOME_RADIUS - 0.05, 0.15, 10, 48, Math.PI), goldRibMat);
    rib.rotation.y = ((r + 0.5) / 4) * Math.PI;
    rib.position.set(SUBDOME_CENTER.x, baseY, SUBDOME_CENTER.z);
    root.add(rib);
  }

  // 3) 아치형 유리 연결 터널 지붕 & 좌우 대칭 자동 슬라이딩 유리 출입문(bldg_subdome_connector_door.glb)
  const tunnelGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.4, 11.5, 24, 1, true, 0, Math.PI),
    domeGlassMat
  );
  tunnelGlass.rotation.z = Math.PI * 0.5;
  tunnelGlass.rotation.x = -Math.PI * 0.5;
  tunnelGlass.position.set(-58.5, baseY + 0.1, 0);
  root.add(tunnelGlass);

  const doorGroup = new THREE.Group();
  doorGroup.position.set(SUBDOME_DOOR_POS.x, baseY, SUBDOME_DOOR_POS.z);
  doorGroup.rotation.y = Math.PI * 0.5;

  // 고정 황금 아치 외곽 문틀 (중앙 통로 100% 대칭 개방!)
  const archFrame = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.18, 12, 36, Math.PI), goldRibMat);
  archFrame.position.y = 2.18;
  doorGroup.add(archFrame);
  for (const px of [-2.65, 2.65]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 2.20, 14), goldRibMat);
    col.position.set(px, 1.10, 0);
    doorGroup.add(col);
  }

  // 좌우 양옆에 대칭 아치 문설주 장식으로 배치된 온실 게이트 조형물 + 중앙 좌우 슬라이딩 크리스탈 유리 도어 패널 2짝!
  for (const side of [-1, 1]) {
    const pilaster = instantiateGLB('bldg_subdome_connector_door', 0.82);
    if (pilaster) {
      pilaster.wrapper.position.set(side * 3.35, 0, 0);
      pilaster.wrapper.scale.x *= 0.55;
      doorGroup.add(pilaster.wrapper);
    }
  }
  const doorHingePivot = null;

  const leafMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#72EFDD'),
    emissive: new THREE.Color('#00F5D4'),
    emissiveIntensity: 0.22,
    roughness: 0.08,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.95, 0.09), leafMat);
  leftLeaf.position.set(-0.78, 1.48, 0);
  const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.95, 0.09), leafMat);
  rightLeaf.position.set(0.78, 1.48, 0);
  doorGroup.add(leftLeaf, rightLeaf);
  root.add(doorGroup);

  // 4) 온실 서브 어항 내부 둘레를 화사하게 꾸며 주는 다품종 꽃밭 & 조경 나무 (반경 26.5m 내부 안착!)
  const greenhouseDecor = [
    { key: 'flower_sunflower_cluster', x: -75.0, z: -10.5, sc: 1.15, ry: 0.4 },
    { key: 'flower_sunflower_cluster', x: -75.0, z: 10.5, sc: 1.15, ry: -0.4 },
    { key: 'flower_white_daisy_patch', x: -94.0, z: -8.0, sc: 1.2, ry: 0.7 },
    { key: 'flower_orange_lily_patch', x: -94.0, z: 8.0, sc: 1.2, ry: -0.6 },
    { key: 'tree_yellow_blossom', x: -96.5, z: -11.5, sc: 0.95, ry: 0.5 },
    { key: 'tree_golden_autumn', x: -96.5, z: 11.5, sc: 0.95, ry: -0.5 },
    { key: 'pearl_purifier', x: -76.5, z: -8.8, sc: 0.92, ry: 0.3 }
  ];
  for (const gd of greenhouseDecor) {
    const inst = instantiateGLB(gd.key, gd.sc);
    if (inst) {
      const gy = getTerrainHeightWorld ? getTerrainHeightWorld(gd.x, gd.z) : 0;
      inst.wrapper.position.set(gd.x, gy, gd.z);
      inst.wrapper.rotation.y = gd.ry;
      root.add(inst.wrapper);
    }
  }

  root.userData = {
    interactKind: 'subdome_greenhouse_door',
    doorHingePivot,
    leftLeaf,
    rightLeaf,
    doorOpenRatio: 0
  };
  return root;
}

export function buildNortheastDiveAirlockMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'northeast_deepsea_airlock' };

  const glb = instantiateGLB('bldg_kawaii_airlock_gate', 1.08);
  if (glb) {
    g.add(glb.wrapper);
  }
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.25, 1.85, 36),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#00F5D4'),
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  ring.rotation.x = -Math.PI * 0.5;
  ring.position.y = 0.08;
  g.add(ring);
  g.userData.portalRing = ring;
  return g;
}

// ==================== STEP 5: 독립 3D 심해 산호초 수영 공간 & 작살·버블어망 사냥 컨트롤러 ====================
export function createDeepSeaSwimmingHuntingController(ctx) {
  const {
    THREE: T,
    scene,
    camera,
    state,
    player,
    getWorldGroup,
    getWorldAvatarMesh,
    getTerrainHeightWorld,
    getLogicalViewport,
    getStaminaCtrl,
    getLoadingDirector,
    closeAllExclusiveDrawers,
    rebuildWorld,
    refreshAvatarVisuals,
    applyAtmosphere,
    setFieldHUDVisible,
    updateHUD,
    saveState,
    showToast,
    triggerPlayerAction,
    selectQuickTool,
    addInventoryItem,
    grantNatureExp,
    onFishHuntedCallback,
    spawnBurst,
    spawnShockwaveRing
  } = ctx;

  let hudEl = null;
  let reticleEl = null;
  let activeWeapon = 'bubble_net'; // 'bubble_net' | 'harpoon'
  let swimTargetY = 2.6;
  let verticalInput = 0; // -1, 0, +1

  let reefRootGroup = null;
  const reefFishList = [];
  const activeProjectiles = [];
  let lockedFish = null;

  function mountDeepSeaHUD() {
    if (document.getElementById('pp-deepsea-hunt-hud')) {
      hudEl = document.getElementById('pp-deepsea-hunt-hud');
      reticleEl = document.getElementById('pp-deepsea-reticle');
      return;
    }

    const gc = document.getElementById('game-container') || document.body;
    const wrap = document.createElement('div');
    wrap.id = 'pp-deepsea-hunt-layer';
    wrap.innerHTML = `
      <!-- 3D 물고기 자동 조준 타겟 링 -->
      <div id="pp-deepsea-reticle" class="pp-deepsea-reticle hidden">
        <div class="pp-dsr-ring"></div>
        <span class="pp-dsr-label">${render3DUIIcon('fish', 16)} <em id="pp-dsr-label" style="font-style:normal;">산호 흰동가리</em></span>
      </div>

      <!-- 독립 심해 수영 사냥 전용 3D 미니어처 HUD (마을 전용 UI 완전 분리!) -->
      <div id="pp-deepsea-hunt-hud" class="pp-deepsea-hunt-hud hidden">
        <div class="pp-dsh-top-bar">
          <div class="pp-dsh-zone-pill">
            ${render3DUIIcon('deepsea', 22)}<span>심해 산호초 사냥터</span>
            <strong id="pp-dsh-depth-lbl">수심 12m</strong>
          </div>
          <button type="button" id="pp-dsh-return-dome" class="pp-dsh-return-btn">${render3DUIIcon('house', 20)}<span>수족관 마을로 복귀</span></button>
        </div>

        <div class="pp-dsh-right-controls">
          <div class="pp-dsh-depth-pad">
            <button type="button" id="pp-dsh-swim-up" class="pp-dsh-depth-btn" aria-label="위로 헤엄">▲ 수면 쪽</button>
            <button type="button" id="pp-dsh-swim-down" class="pp-dsh-depth-btn" aria-label="아래로 잠영">▼ 깊은 곳</button>
          </div>

          <div class="pp-dsh-weapon-switch">
            <button type="button" class="pp-dsh-wpn-btn active" data-ds-wpn="bubble_net">
              <span class="ico">${render3DUIIcon('bubble_net', 32, 'pp-br-3d-ico')}</span>
              <div class="txt"><strong>황금 버블 어망</strong><small>넓은 범위 포획</small></div>
            </button>
            <button type="button" class="pp-dsh-wpn-btn" data-ds-wpn="harpoon">
              <span class="ico">${render3DUIIcon('harpoon', 32, 'pp-br-3d-ico')}</span>
              <div class="txt"><strong>아쿠아 작살총</strong><small>장거리 대어 사냥</small></div>
            </button>
          </div>

          <button type="button" id="pp-dsh-fire-btn" class="pp-dsh-fire-btn">
            <span class="fire-ico" id="pp-dsh-fire-ico">${render3DUIIcon('bubble_net', 36, 'pp-br-3d-ico')}</span>
            <div class="fire-col">
              <strong id="pp-dsh-fire-lbl">버블 어망 발사!</strong>
              <small>${render3DUIIcon('stamina', 14)} 기운 -7</small>
            </div>
          </button>
        </div>
      </div>
    `;
    gc.appendChild(wrap);
    hudEl = document.getElementById('pp-deepsea-hunt-hud');
    reticleEl = document.getElementById('pp-deepsea-reticle');

    document.getElementById('pp-dsh-return-dome')?.addEventListener('click', () => exitDeepSeaToAquarium());
    document.getElementById('pp-dsh-fire-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      trigger3DButtonJellyPop(e.currentTarget);
      fireDeepSeaWeapon();
    });

    hudEl.querySelectorAll('[data-ds-wpn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        trigger3DButtonJellyPop(btn);
        setWeapon(btn.dataset.dsWpn);
      });
    });

    const bindHoldBtn = (id, dirVal) => {
      const b = document.getElementById(id);
      if (!b) return;
      b.addEventListener('pointerdown', (e) => { e.stopPropagation(); verticalInput = dirVal; });
      b.addEventListener('pointerup', () => { if (verticalInput === dirVal) verticalInput = 0; });
      b.addEventListener('pointerleave', () => { if (verticalInput === dirVal) verticalInput = 0; });
    };
    bindHoldBtn('pp-dsh-swim-up', 1);
    bindHoldBtn('pp-dsh-swim-down', -1);

    // 스페이스바로도 즉시 작살/어망 발사 지원
    window.addEventListener('keydown', (ev) => {
      if (state.currentZone !== 'deep_sea_reef') return;
      if (ev.code === 'Space') {
        ev.preventDefault();
        fireDeepSeaWeapon();
      } else if (ev.code === 'KeyE') {
        swimTargetY = Math.min(7.5, swimTargetY + 0.7);
      } else if (ev.code === 'KeyQ') {
        swimTargetY = Math.max(1.2, swimTargetY - 0.7);
      }
    });
  }

  function setWeapon(wpnId) {
    activeWeapon = wpnId === 'harpoon' ? 'harpoon' : 'bubble_net';
    hudEl?.querySelectorAll('[data-ds-wpn]').forEach((b) => {
      b.classList.toggle('active', b.dataset.dsWpn === activeWeapon);
    });
    const ico = document.getElementById('pp-dsh-fire-ico');
    const lbl = document.getElementById('pp-dsh-fire-lbl');
    if (ico) {
      const img = ico.querySelector('img[data-glb-ui-icon]');
      if (img) {
        img.dataset.glbUiIcon = activeWeapon;
        const url = getBaked3DIconUrl(activeWeapon);
        if (url) img.setAttribute('src', url);
      } else {
        ico.innerHTML = render3DUIIcon(activeWeapon, 36, 'pp-br-3d-ico');
      }
    }
    if (lbl) lbl.textContent = activeWeapon === 'harpoon' ? '로프 작살 발사!' : '버블 어망 발사!';

    state.activeTool = activeWeapon;
    selectQuickTool?.(activeWeapon, true);
    refreshAvatarVisuals?.();
  }

  function disposeProjectile(pr) {
    if (!pr) return;
    if (pr.mesh) {
      if (pr.mesh.parent) pr.mesh.parent.remove(pr.mesh);
      disposeObject3DTree(pr.mesh);
    }
    if (pr.ropeLine) {
      if (pr.ropeLine.parent) pr.ropeLine.parent.remove(pr.ropeLine);
      try { pr.ropeLine.geometry?.dispose?.(); } catch (_) {}
      try { pr.ropeLine.material?.dispose?.(); } catch (_) {}
    }
  }

  function clearAllProjectiles() {
    for (let i = activeProjectiles.length - 1; i >= 0; i--) {
      disposeProjectile(activeProjectiles[i]);
    }
    activeProjectiles.length = 0;
  }

  // ==================== 독립 3D 심해 산호초 사냥터 월드 구축 ====================
  function buildDeepSeaReefZoneWorld() {
    mountDeepSeaHUD();
    clearAllProjectiles();
    const wg = getWorldGroup?.();
    if (!wg) return;

    reefRootGroup = new T.Group();
    reefRootGroup.name = 'IndependentDeepSeaReefWorld';
    reefFishList.length = 0;

    // 1) 사파이어·코발트 심해 모래 해저면 (반경 48m)
    const seabedMat = new T.MeshStandardMaterial({
      color: new T.Color('#134E6F'),
      roughness: 0.85,
      metalness: 0.05
    });
    const seabed = new T.Mesh(new T.CylinderGeometry(48, 50, 1.2, 48), seabedMat);
    seabed.position.y = -0.6;
    seabed.receiveShadow = true;
    reefRootGroup.add(seabed);

    // 2) 수면에서 비추는 환상적인 수중 태양 갓레이 빛기둥 6개
    const rayMat = new T.MeshBasicMaterial({
      color: new T.Color('#72EFDD'),
      transparent: true,
      opacity: 0.08,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const beam = new T.Mesh(new T.ConeGeometry(4.2, 24, 16, 1, true), rayMat);
      beam.position.set(Math.cos(ang) * 14, 11.5, Math.sin(ang) * 14);
      beam.rotation.z = 0.14;
      reefRootGroup.add(beam);
    }

    // 3) 입체 산호초 군락 & 해초 숲 (실제 .glb 에셋 조합!)
    const coralProps = [
      { key: 'worldtree_kawaii_s3', x: -12, z: -10, sc: 0.85 },
      { key: 'worldtree_kawaii_s2', x: 14, z: -8, sc: 0.95 },
      { key: 'worldtree_kawaii_s4', x: 0, z: -18, sc: 0.78 },
      { key: 'kelp_tree', x: -16, z: 6, sc: 1.1 },
      { key: 'kelp_tree', x: 17, z: 9, sc: 1.15 },
      { key: 'kelp_tree', x: -8, z: 16, sc: 1.0 },
      { key: 'item_rainbow_shell', x: -6, z: -5, sc: 2.2 },
      { key: 'item_crystal_flower', x: 7, z: -4, sc: 2.0 },
      { key: 'item_rainbow_shell', x: 10, z: 12, sc: 2.4 },
      { key: 'fish_whale_chibi', x: -24, z: -28, sc: 1.15, y: 11.5 }
    ];
    for (const cp of coralProps) {
      const inst = instantiateGLB(cp.key, cp.sc);
      if (inst) {
        inst.wrapper.position.set(cp.x, cp.y ?? 0, cp.z);
        inst.wrapper.rotation.y = (cp.x + cp.z) * 0.4;
        reefRootGroup.add(inst.wrapper);
      }
    }

    // 4) 복귀용 황금 잠수 에어락 게이트 (0, 0, 20)
    const returnGate = buildNortheastDiveAirlockMesh();
    returnGate.position.set(0, 0, 20.5);
    returnGate.rotation.y = Math.PI;
    reefRootGroup.add(returnGate);

    // 5) 6종 이상 다채로운 3D 열대어·만타가오리·대왕어 16마리 입체 수심 유영 스폰!
    for (let i = 0; i < 16; i++) {
      const sp = DEEPSEA_FISH_CATALOG[i % DEEPSEA_FISH_CATALOG.length];
      spawnOneReefFish(sp, i);
    }

    wg.add(reefRootGroup);
  }

  function spawnOneReefFish(spec, seedIdx = 0) {
    if (!reefRootGroup) return;
    const inst = instantiateGLB(spec.glbKey, spec.scale) || instantiateGLB('fish_clown_tropical', spec.scale);
    if (!inst) return;

    if (spec.tintHex) {
      inst.rawClone.traverse((n) => {
        if (n.isMesh && n.material) {
          n.material = n.material.clone();
          n.material.emissive = new T.Color(spec.tintHex);
          n.material.emissiveIntensity = 0.22;
        }
      });
    }

    const angle = (seedIdx / 16) * Math.PI * 2 + Math.random() * 0.4;
    const orbitR = 7.5 + (seedIdx % 4) * 4.2;
    const swimY = 1.6 + (seedIdx % 5) * 1.05;

    const holder = new T.Group();
    holder.add(inst.wrapper);
    holder.position.set(Math.cos(angle) * orbitR, swimY, Math.sin(angle) * orbitR - 2.0);
    reefRootGroup.add(holder);

    reefFishList.push({
      uid: `ds_fish_${Date.now()}_${seedIdx}`,
      spec,
      mesh: holder,
      centerX: Math.cos(angle) * (orbitR * 0.55),
      centerZ: Math.sin(angle) * (orbitR * 0.55) - 2.0,
      radiusX: 4.2 + (seedIdx % 3) * 2.1,
      radiusZ: 3.6 + ((seedIdx + 1) % 3) * 1.9,
      baseY: swimY,
      phase: seedIdx * 1.37,
      speed: spec.speed * (0.42 + (seedIdx % 3) * 0.08),
      captured: false,
      respawnSec: 0
    });
  }

  // ==================== 진입 & 복귀 전환 ====================
  function enterDeepSeaHuntingZone() {
    if (state.currentZone === 'deep_sea_reef') return;
    mountDeepSeaHUD();

    const doEnter = () => {
      closeAllExclusiveDrawers?.('deep_sea');
      const stCtrl = getStaminaCtrl?.();
      stCtrl?.stopFurnitureRest?.(false);
      stCtrl?.hideQuickSnackTray?.();
      stCtrl?.closeCafeCookingModal?.();
      document.getElementById('pp-hungry-speech-bubble')?.classList.add('hidden');

      state.currentZone = 'deep_sea_reef';
      state.oxygenMaskTier = Math.max(1, state.oxygenMaskTier || 1);
      state.oxygenPct = 100;
      if (state.avatar) {
        state.avatar.oxygenMaskTier = Math.max(1, state.avatar.oxygenMaskTier || 1);
        state.avatar.wearOxygenMask = true;
      }

      verticalInput = 0;
      lockedFish = null;
      player.actionType = null;
      player.actionElapsed = 0;
      swimTargetY = 2.6;
      player.pos.set(0, 2.6, 15.5);
      player.facingYaw = Math.PI;

      // 마을 전용 UI 숨김 & 심해 사냥 전용 HUD 표시
      document.getElementById('pp-top-map-decorator-btn')?.classList.add('hidden');
      document.getElementById('pp-self-expand-bar')?.classList.add('hidden');
      document.getElementById('pp-fish-tension-hud')?.classList.add('hidden');
      document.getElementById('pp-quest-beacon-tag')?.classList.add('hidden');
      hudEl?.classList.remove('hidden');

      setWeapon(activeWeapon);
      rebuildWorld?.();
      refreshAvatarVisuals?.();
      applyAtmosphere?.();
      updateHUD?.();
      showToast('심해 산호초 사냥터 도착! 팔다리를 저어 수영하며 버블 어망과 작살총으로 물고기를 잡아 보세요!');
    };

    const ld = getLoadingDirector?.();
    if (ld) {
      ld.playZoneTransition({
        theme: 'deep_dive',
        badge: '심해 산호초 잠수 출항',
        title: '산소 헬멧과 오리발을 착용하고 깊은 산호초 바다로 잠수하는 중...',
        durationMs: 920,
        onMidpoint: doEnter
      });
    } else {
      doEnter();
    }
  }

  function exitDeepSeaToAquarium() {
    if (state.currentZone !== 'deep_sea_reef') return;

    const doReturn = () => {
      clearAllProjectiles();
      closeAllExclusiveDrawers?.('deep_sea_exit');
      const stCtrl = getStaminaCtrl?.();
      stCtrl?.hideQuickSnackTray?.();
      document.getElementById('pp-hungry-speech-bubble')?.classList.add('hidden');

      verticalInput = 0;
      lockedFish = null;
      player.actionType = null;
      player.actionElapsed = 0;

      state.currentZone = 'planet';
      state.oxygenPct = 100;
      if (state.avatar) {
        state.avatar.wearOxygenMask = false;
      }
      hudEl?.classList.add('hidden');
      reticleEl?.classList.add('hidden');
      document.getElementById('pp-top-map-decorator-btn')?.classList.remove('hidden');

      state.activeTool = 'hand';
      selectQuickTool?.('hand', true);

      const landX = NORTHEAST_DIVE_AIRLOCK_POS.x - 3.6;
      const landZ = NORTHEAST_DIVE_AIRLOCK_POS.z + 3.6;
      const landY = getTerrainHeightWorld ? getTerrainHeightWorld(landX, landZ) : 0;
      player.pos.set(landX, landY, landZ);
      player.facingYaw = -Math.PI * 0.75;

      rebuildWorld?.();
      refreshAvatarVisuals?.();

      // 수영 기울기(pitch/roll) 및 오리발·몸통 피벗 회전 축 100% 직립 스탠딩 리셋 (육지 헤엄 버그 원천 차단!)
      const av = getWorldAvatarMesh?.();
      if (av) {
        av.position.copy(player.pos);
        av.rotation.set(0, player.facingYaw, 0);
        const rig = av.userData?.glbRig;
        if (rig) {
          rig.swimTilt = 0;
          if (rig.bodyPivot) {
            rig.bodyPivot.position.set(0, 0, 0);
            rig.bodyPivot.rotation.set(0, 0, 0);
          }
          if (rig.swimFlippers) {
            rig.swimFlippers.group.visible = false;
          }
        }
      }

      applyAtmosphere?.();
      setFieldHUDVisible?.(true);
      updateHUD?.();
      saveState?.();
      showToast('크리스탈 수족관 마을로 안전하게 돌아왔어요! (산소 100% 충전)');
    };

    const ld = getLoadingDirector?.();
    if (ld) {
      ld.playZoneTransition({
        theme: 'aquarium_bus',
        badge: '수족관 성소 귀환',
        title: '잠수 에어록을 통과해 따스한 수족관 마을로 돌아가는 중...',
        durationMs: 880,
        onMidpoint: doReturn
      });
    } else {
      doReturn();
    }
  }

  // ==================== 작살총 & 황금 버블 어망 발사 (-7 기운 소모!) ====================
  function fireDeepSeaWeapon() {
    if (state.currentZone !== 'deep_sea_reef' || !reefRootGroup) return;

    const stamina = getStaminaCtrl?.();
    if (stamina && !stamina.tryConsumeEnergy(7, '심해 사냥')) {
      return;
    }

    const isHarpoon = activeWeapon === 'harpoon';
    const startPos = new T.Vector3(player.pos.x, player.pos.y + 0.75, player.pos.z);

    // 조준된 물고기가 있으면 해당 물고기 방향으로 정확히 유도 발사, 없으면 정면 발사!
    const dir = new T.Vector3(Math.sin(player.facingYaw), 0, Math.cos(player.facingYaw));
    if (lockedFish && !lockedFish.captured && lockedFish.mesh) {
      dir.subVectors(lockedFish.mesh.position, startPos).normalize();
      player.facingYaw = Math.atan2(dir.x, dir.z);
    }

    triggerPlayerAction?.('harpoon_fire', 0.45);

    const projGroup = new T.Group();
    projGroup.position.copy(startPos);

    let ropeLine = null;
    if (isHarpoon) {
      const spearGlb = instantiateGLB('weapon_aqua_harpoon', 0.95);
      if (spearGlb) {
        projGroup.add(spearGlb.wrapper);
      } else {
        const shaft = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.1, 10), new T.MeshBasicMaterial({ color: '#00F5D4' }));
        shaft.rotation.x = Math.PI * 0.5;
        projGroup.add(shaft);
      }
      projGroup.lookAt(startPos.clone().add(dir));

      // 황금빛 연결 로프 라인!
      const ropeGeo = new T.BufferGeometry().setFromPoints([startPos.clone(), startPos.clone()]);
      const ropeMat = new T.LineBasicMaterial({ color: '#FFD166', transparent: true, opacity: 0.88 });
      ropeLine = new T.Line(ropeGeo, ropeMat);
      reefRootGroup.add(ropeLine);
    } else {
      // 황금 버블 어망 구체 발사체
      const bubbleMat = new T.MeshPhysicalMaterial({
        color: new T.Color('#72EFDD'),
        emissive: new T.Color('#FFD166'),
        emissiveIntensity: 0.35,
        roughness: 0.08,
        transparent: true,
        opacity: 0.58,
        wireframe: false
      });
      const netWire = new T.Mesh(
        new T.IcosahedronGeometry(0.72, 1),
        new T.MeshBasicMaterial({ color: '#FFD166', wireframe: true, transparent: true, opacity: 0.85 })
      );
      const bubbleCore = new T.Mesh(new T.SphereGeometry(0.68, 18, 14), bubbleMat);
      projGroup.add(bubbleCore, netWire);
    }

    reefRootGroup.add(projGroup);
    spawnBurst?.(startPos, isHarpoon ? '#00F5D4' : '#FFD166', 10);

    activeProjectiles.push({
      kind: activeWeapon,
      mesh: projGroup,
      ropeLine,
      vel: dir.multiplyScalar(isHarpoon ? 24.0 : 16.5),
      hitRadius: isHarpoon ? 1.55 : 2.45,
      maxLife: isHarpoon ? 1.15 : 1.35,
      age: 0
    });
  }

  function captureReefFish(fishObj) {
    if (!fishObj || fishObj.captured) return;
    fishObj.captured = true;
    fishObj.respawnSec = 45.0; // STEP 1 & 3: 1마리 포획 즉시 숨김 & 쿨타임 후 리스폰!
    const catchPos = fishObj.mesh.position.clone();
    fishObj.mesh.visible = false;

    spawnBurst?.(catchPos, '#FFD166', 22);
    spawnBurst?.(catchPos, '#00F5D4', 18);
    spawnShockwaveRing?.(catchPos, '#72EFDD', 0.3, 2.8, 0.7, 0.09);

    const sp = fishObj.spec;
    addInventoryItem?.(sp.id, 1);
    state.gatherStats = state.gatherStats || {};
    state.gatherStats.fish = (state.gatherStats.fish || 0) + 1;
    state.lukaEnergy = (state.lukaEnergy || 0) + (sp.luka || 3);
    grantNatureExp?.(sp.exp || 28, '');
    onFishHuntedCallback?.(sp, catchPos);

    showToast(`명중! 심해에서 싱싱한 「${sp.name}」 1마리를 포획했어요!`);
    updateHUD?.();
    saveState?.();
  }

  // ==================== 매 프레임 틱 ====================
  function tickDeepSeaAndSubDome(dt, tSec, subDomeRig = null, neAirlockMesh = null) {
    // 1) 메인 월드: 서쪽 서브 어항 온실 연결 유리문 자동 슬라이딩 개폐 & 동북쪽 잠수 에어록 게이트 감지
    if (state.currentZone === 'planet') {
      if (subDomeRig?.userData?.leftLeaf && subDomeRig?.userData?.rightLeaf) {
        const dDoor = Math.hypot(player.pos.x - SUBDOME_DOOR_POS.x, player.pos.z - SUBDOME_DOOR_POS.z);
        const targetOpen = dDoor < 7.8 ? 1.0 : 0.0;
        const cur = THREE.MathUtils.lerp(subDomeRig.userData.doorOpenRatio || 0, targetOpen, Math.min(1, dt * 7.5));
        subDomeRig.userData.doorOpenRatio = cur;
        subDomeRig.userData.leftLeaf.position.x = -0.70 - cur * 1.85;
        subDomeRig.userData.rightLeaf.position.x = 0.70 + cur * 1.85;
        if (subDomeRig.userData.doorHingePivot) {
          subDomeRig.userData.doorHingePivot.rotation.y = -cur * Math.PI * 0.56;
        }
      }

      if (neAirlockMesh?.userData?.portalRing) {
        neAirlockMesh.userData.portalRing.scale.setScalar(0.95 + Math.sin(tSec * 3.5) * 0.08);
      }
      return false;
    }

    if (state.currentZone !== 'deep_sea_reef') return false;

    // 2) 독립 3D 심해 산호초 사냥터: 수심 이동 & 해저 반경 제한
    if (verticalInput !== 0) {
      swimTargetY = THREE.MathUtils.clamp(swimTargetY + verticalInput * 3.6 * dt, 1.15, 7.8);
    }
    const clampedR = Math.hypot(player.pos.x, player.pos.z);
    if (clampedR > 42.0) {
      player.pos.x = (player.pos.x / clampedR) * 42.0;
      player.pos.z = (player.pos.z / clampedR) * 42.0;
    }
    player.pos.y = THREE.MathUtils.lerp(player.pos.y, swimTargetY + Math.sin(tSec * 2.5) * 0.14, Math.min(1, dt * 9.0));

    const depthLbl = document.getElementById('pp-dsh-depth-lbl');
    if (depthLbl) {
      const depthMeters = Math.round(18 - player.pos.y * 1.4);
      depthLbl.textContent = `수심 ${depthMeters}m`;
    }

    // 남쪽 복귀 에어록 게이트(0, 20.5)에 다가가면 자동 복귀 가능
    if (Math.hypot(player.pos.x, player.pos.z - 20.5) < 2.2) {
      exitDeepSeaToAquarium();
      return true;
    }

    // 3) 16마리 입체 물고기 유영 & 가장 가까운 타겟 자동 락온(Reticle)
    let bestFish = null;
    let bestScore = 1e9;

    for (const f of reefFishList) {
      if (f.captured) {
        f.respawnSec -= dt;
        if (f.respawnSec <= 0) {
          f.captured = false;
          f.mesh.visible = true;
        }
        continue;
      }

      const ang = tSec * f.speed * 0.35 + f.phase;
      const nx = f.centerX + Math.cos(ang) * f.radiusX;
      const nz = f.centerZ + Math.sin(ang) * f.radiusZ;
      const ny = f.baseY + Math.sin(tSec * 1.9 + f.phase) * 0.55;

      const dx = nx - f.mesh.position.x;
      const dz = nz - f.mesh.position.z;
      f.mesh.position.set(nx, ny, nz);
      if (Math.hypot(dx, dz) > 0.001) {
        f.mesh.rotation.y = Math.atan2(dx, dz);
      }

      const dist3d = f.mesh.position.distanceTo(player.pos);
      if (dist3d < 15.5) {
        const toFish = new T.Vector3().subVectors(f.mesh.position, player.pos).normalize();
        const fwd = new T.Vector3(Math.sin(player.facingYaw), 0, Math.cos(player.facingYaw));
        const align = fwd.dot(toFish);
        const score = dist3d - align * 4.5;
        if (score < bestScore) {
          bestScore = score;
          bestFish = f;
        }
      }
    }

    lockedFish = bestFish;
    if (reticleEl && camera) {
      if (lockedFish && lockedFish.mesh) {
        const vp = getLogicalViewport ? getLogicalViewport() : { width: window.innerWidth, height: window.innerHeight };
        const wp = lockedFish.mesh.position.clone().project(camera);
        if (wp.z < 1) {
          reticleEl.style.left = `${(wp.x * 0.5 + 0.5) * vp.width}px`;
          reticleEl.style.top = `${(-wp.y * 0.5 + 0.5) * vp.height}px`;
          const lbl = document.getElementById('pp-dsr-label');
          const d = lockedFish.mesh.position.distanceTo(player.pos).toFixed(1);
          if (lbl) lbl.textContent = `${lockedFish.spec.name} (${d}m)`;
          reticleEl.classList.remove('hidden');
        } else {
          reticleEl.classList.add('hidden');
        }
      } else {
        reticleEl.classList.add('hidden');
      }
    }

    // 4) 발사된 버블 어망 & 로프 작살 궤적 및 명중 판정
    for (let i = activeProjectiles.length - 1; i >= 0; i--) {
      const pr = activeProjectiles[i];
      pr.age += dt;
      pr.mesh.position.addScaledVector(pr.vel, dt);

      if (pr.kind === 'bubble_net') {
        const grow = 1.0 + pr.age * 0.85;
        pr.mesh.scale.setScalar(grow);
        pr.mesh.rotation.y += dt * 4.5;
      } else if (pr.ropeLine) {
        const handOrigin = new T.Vector3(player.pos.x, player.pos.y + 0.72, player.pos.z);
        pr.ropeLine.geometry.setFromPoints([handOrigin, pr.mesh.position.clone()]);
      }

      let hit = false;
      for (const f of reefFishList) {
        if (f.captured || !f.mesh.visible) continue;
        if (f.mesh.position.distanceTo(pr.mesh.position) <= pr.hitRadius) {
          captureReefFish(f);
          hit = true;
          if (pr.kind === 'harpoon') break; // 작살은 1마리 정밀 포획, 버블 어망은 범위 내 포획!
        }
      }

      if (hit || pr.age >= pr.maxLife) {
        disposeProjectile(pr);
        activeProjectiles.splice(i, 1);
      }
    }

    return true;
  }

  return {
    mountDeepSeaHUD,
    buildDeepSeaReefZoneWorld,
    enterDeepSeaHuntingZone,
    exitDeepSeaToAquarium,
    fireDeepSeaWeapon,
    tickDeepSeaAndSubDome,
    isSwimmingInDeepSea: () => state.currentZone === 'deep_sea_reef'
  };
}
