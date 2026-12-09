// petit-deepsea-hunting.js — AQUARIA v51 STEP 1 『심해 3층 수심 익스트랙션(탈출) 베팅 · 위험 생물 회피 · 거대 심연 현상수배 보스 토벌』 & 서쪽 온실 서브 어항 모듈
// 1) 서쪽 반구형 서브 어항 온실 농장 (중심 x=-85, z=0, 반경 26.5m) & 자동 개폐 슬라이딩 유리문
// 2) 심해 3층 수심 존: 1층 햇살 산호초(0~30m) -> 2층 황혼 암초 해구(30~80m) -> 3층 심연의 고대 유적(80~150m)
// 3) 산소 20% 심장박동 경고 · 상승 탈출 기류 포털 100% 생환 보너스 vs 산소 0% 블랙아웃(최고가 1개만 보존!) 도파민 베팅
// 4) 수중 부스터 대시 회피 · 전기 해파리/기뢰 복어/그림자 상어 · 뇌전 체인 작살 & 블랙홀 어망 · 거대 보스 토벌전!

import * as THREE from 'three';
import { instantiateGLB, disposeObject3DTree } from './petit-glb-loader.js';
import { render3DUIIcon, getBaked3DIconUrl, trigger3DButtonJellyPop, bakeAllGLBUIIcons } from './petit-glb-icon-studio.js';
import { playAquariaSynthTone } from './petit-aquaria-social-world.js';
import {
  DEEP_SEA_DEPTH_TIERS,
  DEEP_SEA_TIER_LOOT_SPECS,
  DEEP_SEA_HAZARD_SPECS,
  DEEP_SEA_BOSS_BOUNTIES,
  STAR_FORGE_TIER_TABLE
} from './petit-hyper-addiction-data.js';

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
  { id: 'fish_abyss_lantern', name: '초롱 심해 대왕어', iconKey: 'whale', glbKey: 'fish_manta_vivid', scale: 1.32, speed: 3.3, hp: 1, rarity: 'legendary', preferWeapon: 'harpoon', exp: 72, luka: 14, tintHex: '#FFD166' },
  { id: 'fish_abyssal_coelacanth', name: '황금 심연 실러캔스', iconKey: 'fish', glbKey: 'fish', scale: 1.65, speed: 3.3, hp: 1, rarity: 'legendary', preferWeapon: 'harpoon', exp: 110, luka: 22, tintHex: '#FFD166' },
  { id: 'fish_neon_oarfish', name: '네온 크리스탈 산갈치', iconKey: 'whale', glbKey: 'fish_manta_vivid', scale: 1.38, speed: 3.6, hp: 1, rarity: 'legendary', preferWeapon: 'harpoon', exp: 145, luka: 30, tintHex: '#00F5D4' }
];

export function isInsideAnyBreathableDome(x, z, mainRadius = 58.0) {
  const dMain = Math.hypot(x, z);
  if (dMain <= mainRadius - 1.05) return true;
  if (x >= -64.5 && x <= -51.5 && Math.abs(z) <= 4.6) return true;
  const dSub = Math.hypot(x - SUBDOME_CENTER.x, z - SUBDOME_CENTER.z);
  if (dSub <= SUBDOME_RADIUS - 1.10) return true;

  const extra = (typeof window !== 'undefined' && window.__aquariaSagaSubDomes) || null;
  if (extra?.eastSpa) {
    if (x >= 51.5 && x <= 64.5 && Math.abs(z) <= 4.6) return true;
    if (Math.hypot(x - 84.0, z) <= 24.0 - 1.10) return true;
  }
  if (extra?.southVip) {
    if (z >= 51.5 && z <= 64.5 && Math.abs(x) <= 4.6) return true;
    if (Math.hypot(x, z - 82.0) <= 24.0 - 1.10) return true;
  }
  return false;
}

export function clampToConnectedDomes(rx, rz, mainRadius = 58.0) {
  if (isInsideAnyBreathableDome(rx, rz, mainRadius)) {
    return { x: rx, z: rz, clamped: false };
  }
  if (rx >= -64.5 && rx <= -51.5 && Math.abs(rz) <= 6.4) {
    return { x: rx, z: THREE.MathUtils.clamp(rz, -4.5, 4.5), clamped: true };
  }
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
  const extra = (typeof window !== 'undefined' && window.__aquariaSagaSubDomes) || null;
  if (extra?.eastSpa && rx > 59.5) {
    const dx = rx - 84.0;
    const dz = rz;
    const d = Math.hypot(dx, dz) || 1;
    const maxR = 24.0 - 1.15;
    return { x: 84.0 + (dx / d) * maxR, z: (dz / d) * maxR, clamped: true };
  }
  if (extra?.southVip && rz > 59.5) {
    const dx = rx;
    const dz = rz - 82.0;
    const d = Math.hypot(dx, dz) || 1;
    const maxR = 24.0 - 1.15;
    return { x: (dx / d) * maxR, z: 82.0 + (dz / d) * maxR, clamped: true };
  }
  const d = Math.hypot(rx, rz) || 1;
  const maxR = mainRadius - 1.15;
  return {
    x: (rx / d) * maxR,
    z: (rz / d) * maxR,
    clamped: true
  };
}

export function buildSubDomeGreenhouseRig(getTerrainHeightWorld) {
  const root = new THREE.Group();
  root.name = 'SubDomeGreenhouseRig';
  const baseY = 0.0;

  const grassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#27AE8A'),
    roughness: 0.72,
    metalness: 0.04
  });
  const floorDisk = new THREE.Mesh(new THREE.CylinderGeometry(SUBDOME_RADIUS - 0.3, SUBDOME_RADIUS + 0.6, 0.6, 48), grassMat);
  floorDisk.position.set(SUBDOME_CENTER.x, baseY - 0.3, SUBDOME_CENTER.z);
  floorDisk.receiveShadow = true;
  root.add(floorDisk);

  const stoneMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#F6E4C2'), roughness: 0.58, metalness: 0.06 });
  const corridorFloor = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.14, 7.6), stoneMat);
  corridorFloor.position.set(-57.5, baseY - 0.03, 0);
  corridorFloor.receiveShadow = true;
  root.add(corridorFloor);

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

  const archFrame = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.18, 12, 36, Math.PI), goldRibMat);
  archFrame.position.y = 2.18;
  doorGroup.add(archFrame);
  for (const px of [-2.65, 2.65]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 2.20, 14), goldRibMat);
    col.position.set(px, 1.10, 0);
    doorGroup.add(col);
  }

  for (const side of [-1, 1]) {
    const pilaster = instantiateGLB('bldg_subdome_connector_door', 0.82);
    if (pilaster) {
      pilaster.wrapper.position.set(side * 3.35, 0, 0);
      pilaster.wrapper.scale.x *= 0.55;
      doorGroup.add(pilaster.wrapper);
    }
  }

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
    doorHingePivot: null,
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
  if (glb) g.add(glb.wrapper);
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

function yToDepthMeters(y) {
  // y: +3.0 -> 5m, y: -4.5 -> 30m, y: -17.5 -> 80m, y: -33.0 -> 150m
  const norm = THREE.MathUtils.clamp((3.0 - y) / 36.0, 0, 1);
  return Math.round(5 + norm * 145);
}

function getDepthTierSpecByMeters(depthM) {
  if (depthM >= 80) return DEEP_SEA_DEPTH_TIERS[2];
  if (depthM >= 30) return DEEP_SEA_DEPTH_TIERS[1];
  return DEEP_SEA_DEPTH_TIERS[0];
}

// ==================== STEP 1: 심해 3층 수심 익스트랙션 & 거대 보스 사냥 컨트롤러 ====================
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
  let activeWeapon = 'harpoon';
  let swimTargetY = 1.6;
  let verticalInput = 0;

  let reefRootGroup = null;
  const reefFishList = [];
  const hazardList = [];
  const updraftPortals = [];
  const activeProjectiles = [];
  const transientLightningLines = [];
  let activeBoss = null;
  let lockedFish = null;

  // 익스트랙션 전리품 가방 (무사 탈출 전까지 임시 보관 -> 블랙아웃 시 최고가 1개만 생존!)
  let diveLootBag = []; // [{ id, name, qty, unitValue, isGolden, iconKey }]
  let shieldChargesRemain = 0;
  let invulnTimer = 0;
  let dashCooldown = 0;
  let dashBurstTimer = 0;
  let dashDirVec = new T.Vector3(0, 0, -1);
  let heartbeatCooldown = 0;
  let nearestUpdraft = null;

  function hasRelic(relicId) {
    return Boolean(state.hyperAddiction?.activeRelics?.includes(relicId));
  }

  function getWeaponStarLv(wpnId) {
    return Number(state.hyperAddiction?.starForgeLevels?.[wpnId] || 0);
  }

  function hasWeaponPotential(potId) {
    const pots = state.hyperAddiction?.starForgePotentials || {};
    return Object.values(pots).includes(potId);
  }

  function getTotalSynergyMult() {
    return Number(window.__aquariaHyper?.computeTotalMultiplier?.()?.totalMult || 1.0);
  }

  function playHeartbeatSound() {
    playAquariaSynthTone('puffer_boom', 85, 0, 0.16);
    setTimeout(() => playAquariaSynthTone('puffer_boom', 70, 0, 0.14), 170);
  }

  function flashRedDamageScreen(msg) {
    let fl = document.getElementById('pp-dsh-red-flash');
    if (!fl) {
      fl = document.createElement('div');
      fl.id = 'pp-dsh-red-flash';
      fl.className = 'pp-dsh-red-flash';
      document.body.appendChild(fl);
    }
    fl.classList.remove('active');
    void fl.offsetWidth;
    fl.classList.add('active');
    if (msg) showToast(msg);
  }

  function mountDeepSeaHUD() {
    if (document.getElementById('pp-deepsea-hunt-hud')) {
      hudEl = document.getElementById('pp-deepsea-hunt-hud');
      reticleEl = document.getElementById('pp-deepsea-reticle');
      return;
    }

    const gc = document.getElementById('game-container') || document.body;
    const wrap = document.createElement('div');
    wrap.id = 'pp-deepsea-hunt-layer';
    wrap.className = 'ingame-hud-element';
    wrap.innerHTML = `
      <div id="pp-deepsea-reticle" class="pp-deepsea-reticle hidden">
        <div class="pp-dsr-ring"></div>
        <span class="pp-dsr-label">${render3DUIIcon('fish', 16)} <em id="pp-dsr-label" style="font-style:normal;">타겟 포착</em></span>
      </div>

      <div id="pp-deepsea-hunt-hud" class="pp-deepsea-hunt-hud hidden">
        <!-- 상단 수심 계기판 · 산소 베팅 게이지 · 전리품 가방 · 귀환 버튼 -->
        <div class="pp-dsh-top-bar">
          <div class="pp-dsh-zone-pill" id="pp-dsh-tier-pill">
            ${render3DUIIcon('deepsea', 22)}
            <span id="pp-dsh-tier-name">1층 햇살 산호초</span>
            <strong id="pp-dsh-depth-lbl">현재 수심: 12m · 위험도 ★☆☆</strong>
          </div>

          <div class="pp-dsh-o2-bag-cluster">
            <div class="pp-dsh-o2-meter" id="pp-dsh-o2-meter">
              <span>산소 O₂</span>
              <div class="bar"><div class="fill" id="pp-dsh-o2-fill" style="width:100%"></div></div>
              <strong id="pp-dsh-o2-txt">100%</strong>
            </div>
            <div class="pp-dsh-loot-pill" id="pp-dsh-loot-pill">
              ${render3DUIIcon('shop', 20)}
              <span>전리품 <strong id="pp-dsh-loot-cnt">0개</strong> (<em id="pp-dsh-loot-val">0 G</em>)</span>
            </div>
          </div>

          <button type="button" id="pp-dsh-extract-btn" class="pp-dsh-return-btn">
            ${render3DUIIcon('compass', 20)}<span id="pp-dsh-extract-lbl">상승 기류 탈출 (100% 생환!)</span>
          </button>
        </div>

        <!-- 거대 현상수배 보스 체력바 (보스 조우 시 표시) -->
        <div id="pp-dsh-boss-bar" class="pp-dsh-boss-bar hidden">
          <div class="boss-head">
            ${render3DUIIcon('boss_bounty', 24)}
            <strong id="pp-dsh-boss-name">심연의 제왕: 네온 황금 대왕고래</strong>
            <span id="pp-dsh-boss-hp-txt">7,400 / 7,400</span>
          </div>
          <div class="boss-track"><div id="pp-dsh-boss-fill" class="boss-fill" style="width:100%"></div></div>
          <small id="pp-dsh-boss-warn">약점에 작살을 연타하고 보스 돌진 시 [수중 부스터 회피]를 누르세요!</small>
        </div>

        <!-- 우측 수심 잠영 · 부스터 대시 · 무기 스위치 · 발사 컨트롤 -->
        <div class="pp-dsh-right-controls">
          <div class="pp-dsh-depth-pad">
            <button type="button" id="pp-dsh-swim-up" class="pp-dsh-depth-btn" aria-label="위로 상승">▲ 수면 상승 (E)</button>
            <button type="button" id="pp-dsh-swim-down" class="pp-dsh-depth-btn" aria-label="심연 잠수">▼ 심연 잠수 (Q)</button>
          </div>

          <button type="button" id="pp-dsh-dash-btn" class="pp-dsh-dash-btn">
            ${render3DUIIcon('speed_buff', 24)}
            <div><strong>수중 부스터 회피</strong><small id="pp-dsh-dash-cd">READY (Shift)</small></div>
          </button>

          <div class="pp-dsh-weapon-switch">
            <button type="button" class="pp-dsh-wpn-btn" data-ds-wpn="bubble_net">
              <span class="ico">${render3DUIIcon('bubble_net', 30, 'pp-br-3d-ico')}</span>
              <div class="txt"><strong id="pp-dsh-net-lbl">황금 버블 어망</strong><small>광역 포획</small></div>
            </button>
            <button type="button" class="pp-dsh-wpn-btn active" data-ds-wpn="harpoon">
              <span class="ico">${render3DUIIcon('harpoon', 30, 'pp-br-3d-ico')}</span>
              <div class="txt"><strong id="pp-dsh-har-lbl">아쿠아 작살총</strong><small>대어·보스 타격</small></div>
            </button>
          </div>

          <button type="button" id="pp-dsh-fire-btn" class="pp-dsh-fire-btn">
            <div class="pp-dsh-vortex-ring" id="pp-dsh-vortex-ring" style="--vortex-pct:0%;"></div>
            <div class="pp-dsh-charge-fill" id="pp-dsh-charge-fill" style="width:0%;"></div>
            <span class="fire-ico" id="pp-dsh-fire-ico">${render3DUIIcon('harpoon', 36, 'pp-br-3d-ico')}</span>
            <div class="fire-col">
              <strong id="pp-dsh-fire-lbl">로프 작살 발사!</strong>
              <small id="pp-dsh-fire-sub">탭: 단발 · 1초 홀드: 관통 샷 · 게이지 0%</small>
            </div>
          </button>
        </div>
      </div>
    `;
    gc.appendChild(wrap);
    hudEl = document.getElementById('pp-deepsea-hunt-hud');
    reticleEl = document.getElementById('pp-deepsea-reticle');

    document.getElementById('pp-dsh-extract-btn')?.addEventListener('click', () => {
      const depthM = yToDepthMeters(player.pos.y);
      if (nearestUpdraft || depthM <= 35) {
        completeDiveExtraction(true);
      } else {
        showToast('심해 2~3층에서는 빛나는 [청록 상승 탈출 기류 포털] 안으로 들어가거나 수심 35m 위로 상승해 탈출하세요!');
      }
    });

    document.getElementById('pp-dsh-dash-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerUnderwaterBoosterDash();
    });

    // STEP 5 (v58): UI 버튼 추가 ZERO! 기존 작살 버튼 1개에 [짧은 탭 단발 / 1초 홀드 관통 레이저 차징 샷 / 100% 해류 소용돌이 궁극기 변신] 완전 통합!
    const fireBtn = document.getElementById('pp-dsh-fire-btn');
    if (fireBtn) {
      fireBtn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        beginOneButtonCharge(fireBtn);
      });
      fireBtn.addEventListener('pointerup', (e) => {
        e.stopPropagation();
        releaseOneButtonCharge(fireBtn);
      });
      fireBtn.addEventListener('pointercancel', () => {
        cancelOneButtonCharge();
      });
    }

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

    window.addEventListener('keydown', (ev) => {
      if (state.currentZone !== 'deep_sea_reef') return;
      if (ev.code === 'Space' && !ev.repeat) {
        ev.preventDefault();
        beginOneButtonCharge(document.getElementById('pp-dsh-fire-btn'));
      } else if (ev.code === 'KeyQ' && oneButtonCombat.vortexGauge >= 100) {
        ev.preventDefault();
        triggerTidalVortexUltimate();
      } else if (ev.code === 'ShiftLeft' || ev.code === 'ShiftRight') {
        triggerUnderwaterBoosterDash();
      } else if (ev.code === 'KeyE') {
        swimTargetY = Math.min(2.6, swimTargetY + 1.35);
      } else if (ev.code === 'KeyQ') {
        swimTargetY = Math.max(-32.5, swimTargetY - 1.35);
      }
    });
    window.addEventListener('keyup', (ev) => {
      if (state.currentZone !== 'deep_sea_reef') return;
      if (ev.code === 'Space') {
        ev.preventDefault();
        releaseOneButtonCharge(document.getElementById('pp-dsh-fire-btn'));
      }
    });
  }

  function triggerUnderwaterBoosterDash() {
    if (state.currentZone !== 'deep_sea_reef' || dashCooldown > 0) return;
    const fastFins = hasRelic('relic_supersonic_jet_fins');
    dashCooldown = fastFins ? 1.15 : 2.2;
    dashBurstTimer = 0.36;
    invulnTimer = Math.max(invulnTimer, fastFins ? 1.55 : 0.85);
    dashDirVec.set(Math.sin(player.facingYaw), 0, Math.cos(player.facingYaw)).normalize();
    playAquariaSynthTone('bubble_pop', 780);
    spawnBurst?.(player.pos.clone(), '#00F5D4', 20);
    spawnShockwaveRing?.(player.pos.clone(), '#80FFDB', 0.3, 2.4, 0.55, 0.05);
  }

  function setWeapon(wpnId) {
    activeWeapon = wpnId === 'harpoon' ? 'harpoon' : 'bubble_net';
    hudEl?.querySelectorAll('[data-ds-wpn]').forEach((b) => {
      b.classList.toggle('active', b.dataset.dsWpn === activeWeapon);
    });
    const ico = document.getElementById('pp-dsh-fire-ico');
    const lbl = document.getElementById('pp-dsh-fire-lbl');
    const harStar = getWeaponStarLv('harpoon');
    const netStar = getWeaponStarLv('bubble_net');
    const harLbl = document.getElementById('pp-dsh-har-lbl');
    const netLbl = document.getElementById('pp-dsh-net-lbl');
    if (harLbl) harLbl.textContent = `아쿠아 작살총 ${harStar > 0 ? `+${harStar}강` : ''}`;
    if (netLbl) netLbl.textContent = `황금 버블 어망 ${netStar > 0 ? `+${netStar}강` : ''}`;

    if (ico) {
      const url = getBaked3DIconUrl(activeWeapon);
      const img = ico.querySelector('img[data-glb-ui-icon]');
      if (img && url) {
        img.dataset.glbUiIcon = activeWeapon;
        img.setAttribute('src', url);
      } else {
        ico.innerHTML = render3DUIIcon(activeWeapon, 36, 'pp-br-3d-ico');
      }
    }
    if (lbl) {
      const chainTag = activeWeapon === 'harpoon' && hasRelic('relic_chain_lightning_harpoon') ? '⚡뇌전 작살!' : '로프 작살 발사!';
      const bhTag = activeWeapon === 'bubble_net' && hasRelic('relic_blackhole_golden_net') ? '블랙홀 어망!' : '버블 어망 발사!';
      lbl.textContent = activeWeapon === 'harpoon' ? chainTag : bhTag;
    }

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
    for (let i = transientLightningLines.length - 1; i >= 0; i--) {
      const ln = transientLightningLines[i];
      if (ln.line.parent) ln.line.parent.remove(ln.line);
      ln.line.geometry?.dispose?.();
      ln.line.material?.dispose?.();
    }
    transientLightningLines.length = 0;
  }

  function updateDiveLootHUD() {
    const cntEl = document.getElementById('pp-dsh-loot-cnt');
    const valEl = document.getElementById('pp-dsh-loot-val');
    const totalItems = diveLootBag.reduce((s, it) => s + it.qty, 0);
    const totalValue = diveLootBag.reduce((s, it) => s + it.qty * it.unitValue, 0);
    if (cntEl) cntEl.textContent = `${totalItems}개`;
    if (valEl) valEl.textContent = `${Math.round(totalValue).toLocaleString()} G`;
  }

  // ==================== 심해 3층 수직 월드 구축 (0m ~ -34m = 수심 5m ~ 150m) ====================
  function buildDeepSeaReefZoneWorld() {
    mountDeepSeaHUD();
    clearAllProjectiles();
    const wg = getWorldGroup?.();
    if (!wg) return;

    reefRootGroup = new T.Group();
    reefRootGroup.name = 'DeepSea3TierExtractionWorld';
    reefFishList.length = 0;
    hazardList.length = 0;
    updraftPortals.length = 0;
    activeBoss = null;

    // 1) 1층 햇살 산호초 환상 테라스 링 (y = -4.2)
    const tier1Shelf = new T.Mesh(
      new T.RingGeometry(24, 48, 48),
      new T.MeshStandardMaterial({ color: '#146B78', roughness: 0.78 })
    );
    tier1Shelf.rotation.x = -Math.PI * 0.5;
    tier1Shelf.position.y = -4.2;
    reefRootGroup.add(tier1Shelf);

    // 2) 2층 황혼 암초 해구 테라스 링 (y = -17.2)
    const tier2Shelf = new T.Mesh(
      new T.RingGeometry(18, 46, 48),
      new T.MeshStandardMaterial({ color: '#102552', roughness: 0.82 })
    );
    tier2Shelf.rotation.x = -Math.PI * 0.5;
    tier2Shelf.position.y = -17.2;
    reefRootGroup.add(tier2Shelf);

    // 3) 3층 심연의 고대 유적 해저 바닥 (y = -34.5) & 발광 유적 기둥
    const abyssFloor = new T.Mesh(
      new T.CylinderGeometry(48, 50, 1.4, 48),
      new T.MeshStandardMaterial({ color: '#1A0B36', roughness: 0.75, emissive: '#3C096C', emissiveIntensity: 0.22 })
    );
    abyssFloor.position.y = -34.8;
    reefRootGroup.add(abyssFloor);

    const ruinGoldMat = new T.MeshStandardMaterial({ color: '#FFD166', metalness: 0.65, roughness: 0.22, emissive: '#9D4EDD', emissiveIntensity: 0.35 });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const pillar = new T.Mesh(new T.CylinderGeometry(0.85, 1.1, 9.5, 16), ruinGoldMat);
      pillar.position.set(Math.cos(ang) * 20.5, -29.8, Math.sin(ang) * 20.5);
      reefRootGroup.add(pillar);
    }

    // 4) 층별 산호초 & 발광 심해 식생 배치
    const tierProps = [
      { key: 'worldtree_kawaii_s3', x: -26, y: -4.2, z: -12, sc: 0.9 },
      { key: 'worldtree_kawaii_s2', x: 27, y: -4.2, z: -8, sc: 0.95 },
      { key: 'kelp_tree', x: -28, y: -4.2, z: 10, sc: 1.1 },
      { key: 'item_crystal_flower', x: -22, y: -17.2, z: -10, sc: 2.8 },
      { key: 'item_crystal_flower', x: 23, y: -17.2, z: 8, sc: 2.8 },
      { key: 'worldtree_kawaii_s4', x: 0, y: -34.2, z: -22, sc: 1.25 }
    ];
    for (const cp of tierProps) {
      const inst = instantiateGLB(cp.key, cp.sc);
      if (inst) {
        inst.wrapper.position.set(cp.x, cp.y, cp.z);
        reefRootGroup.add(inst.wrapper);
      }
    }

    // 5) 상단 귀환 해치(y=1.5, z=20.5) + 2층/3층 『상승 탈출 기류 포털 (Updraft Extraction Portals)』 3곳!
    const returnGate = buildNortheastDiveAirlockMesh();
    returnGate.position.set(0, 0.4, 20.5);
    returnGate.rotation.y = Math.PI;
    reefRootGroup.add(returnGate);

    const portalCoords = [
      { x: 0, y: 1.4, z: 20.5, label: '수면 귀환 에어록 해치' },
      { x: -13.5, y: -11.5, z: 6.5, label: '2층 상승 탈출 기류 포털' },
      { x: 14.0, y: -26.5, z: 4.5, label: '3층 심연 비상 탈출 기류 포털' }
    ];
    const updraftMat = new T.MeshBasicMaterial({
      color: '#00F5D4',
      transparent: true,
      opacity: 0.34,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    for (const pc of portalCoords) {
      const pGrp = new T.Group();
      pGrp.position.set(pc.x, pc.y, pc.z);
      const vortex = new T.Mesh(new T.CylinderGeometry(2.3, 1.4, 7.5, 24, 1, true), updraftMat);
      const ring = new T.Mesh(
        new T.TorusGeometry(2.2, 0.14, 12, 32),
        new T.MeshBasicMaterial({ color: '#80FFDB' })
      );
      ring.rotation.x = Math.PI * 0.5;
      pGrp.add(vortex, ring);
      reefRootGroup.add(pGrp);
      updraftPortals.push({ group: pGrp, ring, x: pc.x, y: pc.y, z: pc.z, label: pc.label });
    }

    // 6) 1~3층 수심별 어종 & 고대 황금 보물상자 24개 스폰!
    DEEP_SEA_TIER_LOOT_SPECS.forEach((sp, idx) => {
      const countForSpec = sp.tier === 1 ? 3 : (sp.tier === 2 ? 3 : 2);
      for (let k = 0; k < countForSpec; k++) {
        spawnTierLootEntity(sp, idx * 5 + k);
      }
    });

    // 7) 2~3층 위험 생물 (전기 해파리 · 가시 기뢰 복어 · 심연 그림자 상어) 9마리 순찰 스폰!
    DEEP_SEA_HAZARD_SPECS.forEach((hz, hIdx) => {
      for (let k = 0; k < 3; k++) {
        spawnHazardCreature(hz, hIdx * 3 + k);
      }
    });

    // 8) 3층 심연 중앙: 『거대 현상수배 보스 어종 (네온 황금 대왕고래 / 크리스탈 크라켄 가오리)』 스폰!
    const defeatedCnt = (state.hyperAddiction?.defeatedBossIds || []).length;
    const bossSpec = DEEP_SEA_BOSS_BOUNTIES[defeatedCnt % DEEP_SEA_BOSS_BOUNTIES.length];
    spawnAbyssBossEntity(bossSpec);

    wg.add(reefRootGroup);
  }

  function spawnTierLootEntity(spec, seedIdx) {
    if (!reefRootGroup) return;
    const inst = instantiateGLB(spec.glbKey, spec.scale) || instantiateGLB('fish_clown_tropical', 1.0);
    if (!inst) return;
    if (spec.tintHex) {
      inst.rawClone.traverse((n) => {
        if (n.isMesh && n.material) {
          n.material = n.material.clone();
          if (n.material.emissive) {
            n.material.emissive.set(spec.tintHex);
            n.material.emissiveIntensity = spec.tier === 3 ? 0.55 : 0.28;
          }
        }
      });
    }

    const tierY = spec.tier === 1
      ? (1.8 - (seedIdx % 4) * 1.2)
      : spec.tier === 2
        ? (-6.5 - (seedIdx % 5) * 2.0)
        : (-20.0 - (seedIdx % 5) * 2.4);

    const ang = (seedIdx * 0.83) % (Math.PI * 2);
    const orbitR = spec.isChest ? (8.0 + (seedIdx % 3) * 4.5) : (7.0 + (seedIdx % 4) * 4.2);

    const holder = new T.Group();
    holder.add(inst.wrapper);
    holder.position.set(Math.cos(ang) * orbitR, tierY, Math.sin(ang) * orbitR);
    reefRootGroup.add(holder);

    reefFishList.push({
      uid: `tier_loot_${seedIdx}`,
      spec,
      mesh: holder,
      centerX: Math.cos(ang) * (orbitR * 0.55),
      centerZ: Math.sin(ang) * (orbitR * 0.55),
      radiusX: spec.isChest ? 0.6 : (4.0 + (seedIdx % 3) * 2.2),
      radiusZ: spec.isChest ? 0.6 : (3.6 + ((seedIdx + 1) % 3) * 2.0),
      baseY: tierY,
      phase: seedIdx * 1.29,
      speed: spec.speed * 0.45,
      captured: false,
      respawnSec: 0
    });
  }

  function spawnHazardCreature(hzSpec, seedIdx) {
    if (!reefRootGroup) return;
    const inst = instantiateGLB(hzSpec.glbKey, hzSpec.scale);
    if (!inst) return;
    inst.rawClone.traverse((n) => {
      if (n.isMesh && n.material) {
        n.material = n.material.clone();
        if (n.material.emissive) {
          n.material.emissive.set(hzSpec.tintHex);
          n.material.emissiveIntensity = 0.72;
        }
      }
    });

    const baseY = hzSpec.tier === 2
      ? (-7.5 - (seedIdx % 3) * 3.2)
      : (-21.0 - (seedIdx % 3) * 3.8);
    const ang = seedIdx * 1.45;
    const rad = 9.5 + (seedIdx % 3) * 3.5;

    const grp = new T.Group();
    grp.add(inst.wrapper);
    // 위험 생물 경고 붉은 오라 링
    const warnRing = new T.Mesh(
      new T.RingGeometry(1.15, 1.38, 24),
      new T.MeshBasicMaterial({ color: '#FF4D6D', transparent: true, opacity: 0.62, side: T.DoubleSide })
    );
    warnRing.rotation.x = -Math.PI * 0.5;
    grp.add(warnRing);
    grp.position.set(Math.cos(ang) * rad, baseY, Math.sin(ang) * rad);
    reefRootGroup.add(grp);

    hazardList.push({
      spec: hzSpec,
      mesh: grp,
      baseY,
      orbitAng: ang,
      orbitRad: rad,
      speed: hzSpec.speed,
      stunTimer: 0
    });
  }

  function spawnAbyssBossEntity(bossSpec) {
    if (!reefRootGroup) return;
    const inst = instantiateGLB(bossSpec.glbKey, bossSpec.scale);
    if (!inst) return;
    inst.rawClone.traverse((n) => {
      if (n.isMesh && n.material) {
        n.material = n.material.clone();
        if (n.material.emissive) {
          n.material.emissive.set(bossSpec.tintHex);
          n.material.emissiveIntensity = 0.65;
        }
      }
    });

    const grp = new T.Group();
    grp.add(inst.wrapper);
    const crownHalo = new T.Mesh(
      new T.TorusGeometry(3.4, 0.14, 12, 42),
      new T.MeshBasicMaterial({ color: bossSpec.tintHex })
    );
    crownHalo.rotation.x = Math.PI * 0.5;
    grp.add(crownHalo);
    grp.position.set(0, -27.5, -8.0);
    reefRootGroup.add(grp);

    activeBoss = {
      spec: bossSpec,
      mesh: grp,
      halo: crownHalo,
      hp: bossSpec.maxHp,
      maxHp: bossSpec.maxHp,
      defeated: false,
      orbitAng: 0,
      chargeCooldown: bossSpec.chargeInterval,
      chargingTimer: 0,
      chargeVel: new T.Vector3(),
      stunTimer: 0
    };
  }

  // ==================== 잠수 출항 & 익스트랙션(100% 생환 vs 0% 블랙아웃) 정산 ====================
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

      diveLootBag = [];
      shieldChargesRemain = hasRelic('relic_aegis_bubble_armor') ? 2 : 0;
      invulnTimer = 1.5;
      dashCooldown = 0;
      dashBurstTimer = 0;
      verticalInput = 0;
      lockedFish = null;
      player.actionType = null;
      player.actionElapsed = 0;
      swimTargetY = 1.6;
      player.pos.set(0, 1.6, 15.5);
      player.facingYaw = Math.PI;

      document.getElementById('pp-top-map-decorator-btn')?.classList.add('hidden');
      document.getElementById('pp-self-expand-bar')?.classList.add('hidden');
      document.getElementById('pp-fish-tension-hud')?.classList.add('hidden');
      document.getElementById('pp-quest-beacon-tag')?.classList.add('hidden');
      hudEl?.classList.remove('hidden');

      setWeapon('harpoon');
      rebuildWorld?.();
      refreshAvatarVisuals?.();
      applyAtmosphere?.();
      updateDiveLootHUD();
      updateHUD?.();
      showToast('심해 3층 익스트랙션 출항! [▼ 심연 잠수(Q)]로 80~150m 전설 어종·보스를 노리고 산소 0% 전에 상승 포털로 탈출하세요!');
    };

    const ld = getLoadingDirector?.();
    if (ld) {
      ld.playZoneTransition({
        theme: 'deep_dive',
        badge: '심해 3층 익스트랙션 출항',
        title: '산소 0% 전에 상승 기류 포털로 생환하면 전리품 100% + 보너스! 블랙아웃 시 딱 1개만 보존됩니다!',
        durationMs: 920,
        onMidpoint: doEnter
      });
    } else {
      doEnter();
    }
  }

  function completeDiveExtraction(isSafeSuccess = true) {
    if (state.currentZone !== 'deep_sea_reef') return;

    const lootSnapshot = [...diveLootBag];
    diveLootBag = [];

    let keptItems = [];
    let lostCount = 0;
    let bonusCoins = 0;
    let bonusDew = 0;
    const synMult = getTotalSynergyMult();
    const eddyMult = hasRelic('relic_magnetic_treasure_eddy') ? 2.2 : 1.0;

    if (isSafeSuccess) {
      keptItems = lootSnapshot;
      for (const it of keptItems) {
        addInventoryItem?.(it.id, it.qty);
        bonusCoins += Math.round(it.qty * it.unitValue * 0.38 * synMult * eddyMult);
      }
      if (keptItems.length > 0) {
        bonusDew = Math.round((8 + keptItems.length * 4) * eddyMult);
      }
      state.coins = (state.coins || 0) + bonusCoins;
      if (state.socialAquaria) {
        state.socialAquaria.pearlDew = (state.socialAquaria.pearlDew || 0) + bonusDew;
      }
      playAquariaSynthTone('fanfare');
    } else {
      // 산소 0% 블랙아웃 페널티: 가장 단가가 높은 최고가 전리품 딱 1개만 건지고 나머지는 바다에 유실!
      if (lootSnapshot.length > 0) {
        const sorted = [...lootSnapshot].sort((a, b) => b.unitValue - a.unitValue);
        const bestOne = { ...sorted[0], qty: 1 };
        keptItems = [bestOne];
        addInventoryItem?.(bestOne.id, 1);
        const totalCaught = lootSnapshot.reduce((s, x) => s + x.qty, 0);
        lostCount = Math.max(0, totalCaught - 1);
      }
      playAquariaSynthTone('puffer_boom');
    }

    exitDeepSeaToAquarium(() => {
      if (lootSnapshot.length > 0 || !isSafeSuccess) {
        showExtractionResultModal(isSafeSuccess, keptItems, lostCount, bonusCoins, bonusDew, synMult);
      }
    });
  }

  function showExtractionResultModal(isSafe, keptItems, lostCount, bonusCoins, bonusDew, synMult) {
    let modal = document.getElementById('pp-dsh-extract-result-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'pp-dsh-extract-result-modal';
      modal.className = 'aq-social-modal-backdrop';
      document.body.appendChild(modal);
    }
    modal.classList.remove('hidden');
    modal.innerHTML = `
      <div class="aq-social-modal-card" style="max-width:560px;">
        <div class="aq-modal-header" style="background:${isSafe ? 'linear-gradient(135deg,#0B525B,#14746F)' : 'linear-gradient(135deg,#641220,#A4133C)'}">
          <div class="ttl">
            ${render3DUIIcon(isSafe ? 'compass' : 'deepsea', 30)}
            <div>
              <h3>${isSafe ? '무사 생환 익스트랙션 대성공!!' : '산소 0% 블랙아웃! 구조 해달 긴급 인양'}</h3>
              <small>${isSafe ? `획득 전리품 100% 보존 + 생환 보너스 (시너지 ×${synMult.toFixed(2)}배 적용!)` : `아찔한 욕심! 전리품 중 최고가 단 1개만 건지고 ${lostCount}개를 심해에 놓쳤습니다!`}</small>
            </div>
          </div>
          <button type="button" id="pp-ext-res-close" class="aq-x-btn">확인</button>
        </div>
        <div class="aq-modal-body" style="text-align:center;">
          ${keptItems.length > 0 ? `
            <div class="aq-pull-results" style="justify-content:center;margin-bottom:12px;">
              ${keptItems.map((it) => `
                <div class="aq-pull-card is-new">
                  ${render3DUIIcon(it.iconKey || 'fish', 34)}
                  <strong>${it.isGolden ? '[황금변이] ' : ''}${it.name} ×${it.qty}</strong>
                  <small>가치 ${(it.unitValue * it.qty).toLocaleString()} G</small>
                </div>
              `).join('')}
            </div>
          ` : `<p>이번 잠수에서 건진 전리품이 없습니다.</p>`}
          ${isSafe && bonusCoins > 0 ? `
            <div class="aq-tip-banner" style="justify-content:center;">
              ${render3DUIIcon('coin', 24)}
              <span>무사 생환 현금 보너스 <strong>+${bonusCoins.toLocaleString()} 코인</strong> · 진주 이슬 <strong>+${bonusDew}</strong> 즉시 지급! 이제 <strong>[90초 황금 야간 식당]</strong>에서 수배로 튀겨보세요!</span>
            </div>
          ` : ''}
        </div>
      </div>
    `;
    bakeAllGLBUIIcons(false);
    modal.querySelector('#pp-ext-res-close')?.addEventListener('click', () => modal.classList.add('hidden'));
  }

  function exitDeepSeaToAquarium(afterReturnCb = null) {
    if (state.currentZone !== 'deep_sea_reef') return;

    const doReturn = () => {
      cancelOneButtonCharge();
      if (oneButtonCombat.vortexMesh) {
        if (oneButtonCombat.vortexMesh.parent) oneButtonCombat.vortexMesh.parent.remove(oneButtonCombat.vortexMesh);
        disposeObject3DTree(oneButtonCombat.vortexMesh);
        oneButtonCombat.vortexMesh = null;
      }
      oneButtonCombat.vortexActiveSec = 0;
      oneButtonCombat.hitstopRemain = 0;
      oneButtonCombat.shakeRemain = 0;
      clearAllProjectiles();
      closeAllExclusiveDrawers?.('deep_sea_exit');
      const stCtrl = getStaminaCtrl?.();
      stCtrl?.hideQuickSnackTray?.();
      document.getElementById('pp-hungry-speech-bubble')?.classList.add('hidden');
      document.getElementById('pp-dsh-boss-bar')?.classList.add('hidden');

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
          if (rig.swimFlippers) rig.swimFlippers.group.visible = false;
        }
      }

      applyAtmosphere?.();
      setFieldHUDVisible?.(true);
      updateHUD?.();
      saveState?.();
      afterReturnCb?.();
    };

    const ld = getLoadingDirector?.();
    if (ld) {
      ld.playZoneTransition({
        theme: 'aquarium_bus',
        badge: '수족관 성소 복귀',
        title: '상승 탈출 기류를 타고 크리스탈 수족관 마을로 복귀하는 중...',
        durationMs: 780,
        onMidpoint: doReturn
      });
    } else {
      doReturn();
    }
  }

  // ==================== STEP 5 (v58): 원버튼 1초 차징 관통 샷 & 황금 해류 소용돌이 궁극기 상태 머신 ====================
  const oneButtonCombat = {
    holding: false,
    holdSec: 0,
    maxChargeNotified: false,
    vortexGauge: 0, // 0 ~ 100%
    hitstopRemain: 0,
    shakeRemain: 0,
    chargeOrbMesh: null,
    aimLaserMesh: null,
    activeVortex: null // { group, pos, remain, caughtCount, bossTick }
  };

  function syncOneButtonCombatUI() {
    const btn = document.getElementById('pp-dsh-fire-btn');
    const lbl = document.getElementById('pp-dsh-fire-lbl');
    const sub = document.getElementById('pp-dsh-fire-sub');
    const ring = document.getElementById('pp-dsh-vortex-ring');
    const cFill = document.getElementById('pp-dsh-charge-fill');
    if (!btn) return;

    const pct = Math.min(100, Math.round(oneButtonCombat.vortexGauge));
    const isUltReady = pct >= 100;
    const chRatio = Math.min(1, oneButtonCombat.holdSec / 1.0);

    if (ring) ring.style.setProperty('--vortex-pct', `${pct}%`);
    if (cFill) cFill.style.width = oneButtonCombat.holding ? `${Math.round(chRatio * 100)}%` : '0%';
    btn.classList.toggle('vortex-ready', isUltReady);
    btn.classList.toggle('is-charging', oneButtonCombat.holding && oneButtonCombat.holdSec >= 0.25);
    btn.classList.toggle('charge-max', oneButtonCombat.holding && oneButtonCombat.holdSec >= 0.95);

    if (isUltReady) {
      if (lbl) lbl.textContent = '🌪️ 해류 폭풍 발동!';
      if (sub) sub.textContent = '터치 또는 Q키 · 12m 화면 싹쓸이 궁극기!';
    } else if (oneButtonCombat.holding && oneButtonCombat.holdSec >= 0.95) {
      if (lbl) lbl.textContent = '★ MAX CHARGE! 관통 샷!';
      if (sub) sub.textContent = '손을 떼면 2.5배 하이드로 레이저 발사!';
    } else if (oneButtonCombat.holding && oneButtonCombat.holdSec >= 0.25) {
      if (lbl) lbl.textContent = `⚡ 차징 중... ${Math.round(chRatio * 100)}%`;
      if (sub) sub.textContent = '1.0초 풀차징 시 일직선 관통 & 보스 경직!';
    } else {
      if (lbl) lbl.textContent = activeWeapon === 'harpoon' ? '로프 작살 발사!' : '버블 어망 발사!';
      if (sub) sub.textContent = `탭: 단발 · 1초 홀드: 관통 샷 · 궁극기 ${pct}%`;
    }
  }

  function addVortexGauge(amount) {
    const prev = oneButtonCombat.vortexGauge;
    oneButtonCombat.vortexGauge = Math.min(100, oneButtonCombat.vortexGauge + amount);
    if (prev < 100 && oneButtonCombat.vortexGauge >= 100) {
      playAquariaSynthTone('fanfare', 783.99, 1046.5, 0.35);
      showToast('🌪️ 황금 게이지 100%! 작살 버튼이 [해류 폭풍 궁극기]로 변신했습니다! 터치하거나 Q키로 발동하세요!');
    }
    syncOneButtonCombatUI();
  }

  function clearChargeVisuals() {
    if (oneButtonCombat.chargeOrbMesh) {
      if (oneButtonCombat.chargeOrbMesh.parent) oneButtonCombat.chargeOrbMesh.parent.remove(oneButtonCombat.chargeOrbMesh);
      disposeObject3DTree(oneButtonCombat.chargeOrbMesh);
      oneButtonCombat.chargeOrbMesh = null;
    }
    if (oneButtonCombat.aimLaserMesh) {
      if (oneButtonCombat.aimLaserMesh.parent) oneButtonCombat.aimLaserMesh.parent.remove(oneButtonCombat.aimLaserMesh);
      disposeObject3DTree(oneButtonCombat.aimLaserMesh);
      oneButtonCombat.aimLaserMesh = null;
    }
  }

  function beginOneButtonCharge(btnEl) {
    if (state.currentZone !== 'deep_sea_reef') return;
    if (oneButtonCombat.vortexGauge >= 100) {
      trigger3DButtonJellyPop(btnEl);
      triggerTidalVortexUltimate();
      return;
    }
    oneButtonCombat.holding = true;
    oneButtonCombat.holdSec = 0;
    oneButtonCombat.maxChargeNotified = false;
    syncOneButtonCombatUI();
  }

  function cancelOneButtonCharge() {
    oneButtonCombat.holding = false;
    oneButtonCombat.holdSec = 0;
    oneButtonCombat.maxChargeNotified = false;
    clearChargeVisuals();
    syncOneButtonCombatUI();
  }

  function releaseOneButtonCharge(btnEl) {
    if (!oneButtonCombat.holding) return;
    const held = oneButtonCombat.holdSec;
    cancelOneButtonCharge();
    trigger3DButtonJellyPop(btnEl);
    if (held >= 0.92) {
      fireDeepSeaWeapon({ isChargedPiercing: true });
    } else {
      fireDeepSeaWeapon({ isChargedPiercing: false });
    }
  }

  function triggerTidalVortexUltimate() {
    if (state.currentZone !== 'deep_sea_reef' || !reefRootGroup) return;
    oneButtonCombat.vortexGauge = 0;
    cancelOneButtonCharge();

    if (oneButtonCombat.activeVortex?.group) {
      reefRootGroup.remove(oneButtonCombat.activeVortex.group);
      disposeObject3DTree(oneButtonCombat.activeVortex.group);
      oneButtonCombat.activeVortex = null;
    }

    const fwd = new T.Vector3(Math.sin(player.facingYaw), 0, Math.cos(player.facingYaw));
    const center = new T.Vector3(player.pos.x + fwd.x * 6.8, player.pos.y + 0.5, player.pos.z + fwd.z * 6.8);

    const vGroup = new T.Group();
    vGroup.position.copy(center);
    for (let r = 0; r < 5; r++) {
      const ring = new T.Mesh(
        new T.TorusGeometry(1.4 + r * 1.45, 0.16, 10, 36),
        new T.MeshBasicMaterial({ color: r % 2 === 0 ? '#00F5D4' : '#FFD166', transparent: true, opacity: 0.72 })
      );
      ring.rotation.x = Math.PI * 0.5;
      ring.position.y = (r - 2) * 0.65;
      vGroup.add(ring);
    }
    const core = new T.Mesh(
      new T.CylinderGeometry(3.8, 0.5, 5.2, 24, 1, true),
      new T.MeshBasicMaterial({ color: '#72EFDD', transparent: true, opacity: 0.34, side: T.DoubleSide, depthWrite: false })
    );
    vGroup.add(core);
    reefRootGroup.add(vGroup);

    oneButtonCombat.activeVortex = {
      group: vGroup,
      pos: center,
      remain: 3.5,
      caughtCount: 0,
      bossTick: 0
    };
    oneButtonCombat.shakeRemain = 0.55;
    playAquariaSynthTone('puffer_boom', 110, 0, 0.42);
    playAquariaSynthTone('fanfare', 880, 1174.6, 0.45);
    spawnBurst?.(center, '#00F5D4', 36);
    spawnBurst?.(center, '#FFD166', 28);
    spawnShockwaveRing?.(center, '#FFD166', 0.8, 12.0, 1.2, 0.12);
    showToast('🌪️ 심해 마엘스트롬 해류 소용돌이 발동!! 반경 12m 물고기 떼 & 보물상자 초고속 흡입!!');
    syncOneButtonCombatUI();
  }

  // ==================== 작살총(1초 차징 관통 샷·뇌전 체인·유도·+10강 배수) & 블랙홀 버블 어망 발사 ====================
  function fireDeepSeaWeapon(opts = {}) {
    if (state.currentZone !== 'deep_sea_reef' || !reefRootGroup) return;

    const isChargedPiercing = Boolean(opts.isChargedPiercing);
    const midasCostMult = hasRelic('relic_midas_golden_touch') ? 1.5 : 1.0;
    const staminaCost = Math.round(6 * midasCostMult);
    const stamina = getStaminaCtrl?.();
    if (stamina && !stamina.tryConsumeEnergy(staminaCost, '심해 익스트랙션 사냥')) {
      return;
    }

    const isHarpoon = isChargedPiercing || activeWeapon === 'harpoon';
    const starLv = getWeaponStarLv(activeWeapon);
    const giantHoming = hasWeaponPotential('pot_giant_homing_spear');
    const sizeScale = (giantHoming ? 1.85 : 1.0) * (1 + starLv * 0.06) * (isChargedPiercing ? 2.5 : 1.0);

    const startPos = new T.Vector3(player.pos.x, player.pos.y + 0.75, player.pos.z);
    const dir = new T.Vector3(Math.sin(player.facingYaw), 0, Math.cos(player.facingYaw));

    // 보스나 락온된 어종이 있으면 정밀 3D 유도 발사!
    if (lockedFish && !lockedFish.captured && lockedFish.mesh) {
      dir.subVectors(lockedFish.mesh.position, startPos).normalize();
      player.facingYaw = Math.atan2(dir.x, Math.cos(0) * dir.z);
    } else if (activeBoss && !activeBoss.defeated && activeBoss.mesh.position.distanceTo(startPos) < 22.0) {
      dir.subVectors(activeBoss.mesh.position, startPos).normalize();
      player.facingYaw = Math.atan2(dir.x, dir.z);
    }

    triggerPlayerAction?.('harpoon_fire', isChargedPiercing ? 0.58 : 0.42);

    const projGroup = new T.Group();
    projGroup.position.copy(startPos);
    projGroup.scale.setScalar(sizeScale);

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
      if (isChargedPiercing) {
        // 초고속 관통 하이드로 레이저 오라 코어!
        const laserCore = new T.Mesh(
          new T.CylinderGeometry(0.14, 0.06, 2.2, 12),
          new T.MeshBasicMaterial({ color: '#00F5D4', transparent: true, opacity: 0.85 })
        );
        laserCore.rotation.x = Math.PI * 0.5;
        projGroup.add(laserCore);
        oneButtonCombat.hitstopRemain = 0.06;
        oneButtonCombat.shakeRemain = 0.28;
      }
      projGroup.lookAt(startPos.clone().add(dir));

      const ropeCol = isChargedPiercing ? '#00F5D4' : (starLv >= 7 ? '#FF4D6D' : (hasRelic('relic_chain_lightning_harpoon') ? '#00F5D4' : '#FFD166'));
      const ropeGeo = new T.BufferGeometry().setFromPoints([startPos.clone(), startPos.clone()]);
      const ropeMat = new T.LineBasicMaterial({ color: ropeCol, transparent: true, opacity: 0.92 });
      ropeLine = new T.Line(ropeGeo, ropeMat);
      reefRootGroup.add(ropeLine);
    } else {
      const isBlackhole = hasRelic('relic_blackhole_golden_net');
      const bubbleMat = new T.MeshPhysicalMaterial({
        color: new T.Color(isBlackhole ? '#C77DFF' : '#72EFDD'),
        emissive: new T.Color(isBlackhole ? '#FFD166' : '#48CAE4'),
        emissiveIntensity: 0.48,
        roughness: 0.08,
        transparent: true,
        opacity: 0.62
      });
      const netWire = new T.Mesh(
        new T.IcosahedronGeometry(0.76, 1),
        new T.MeshBasicMaterial({ color: '#FFD166', wireframe: true, transparent: true, opacity: 0.88 })
      );
      const bubbleCore = new T.Mesh(new T.SphereGeometry(0.70, 18, 14), bubbleMat);
      projGroup.add(bubbleCore, netWire);
    }

    reefRootGroup.add(projGroup);
    playAquariaSynthTone(isChargedPiercing ? 'puffer_boom' : 'bubble_pop', isChargedPiercing ? 180 : (isHarpoon ? 720 : 540));
    spawnBurst?.(startPos, isChargedPiercing ? '#FFD166' : (isHarpoon ? '#00F5D4' : '#FFD166'), isChargedPiercing ? 24 : 10);
    if (isChargedPiercing) {
      spawnShockwaveRing?.(startPos, '#00F5D4', 0.4, 3.5, 0.65, 0.1);
      showToast('⚡ 풀차징 관통 하이드로 레이저 작살 발사!!');
    }

    const starPowerMult = STAR_FORGE_TIER_TABLE.find((t) => t.targetLv === starLv)?.powerMult || 1.0;
    const baseDmg = Math.round((22 * starPowerMult + starLv * 8) * (hasRelic('relic_giant_slayer_tip') ? 2.4 : 1.0) * (hasWeaponPotential('pot_boss_executioner') ? 1.75 : 1.0));
    activeProjectiles.push({
      kind: isHarpoon ? 'harpoon' : 'bubble_net',
      mesh: projGroup,
      ropeLine,
      vel: dir.multiplyScalar((isHarpoon ? (isChargedPiercing ? 38.0 : 26.5) : 17.5) * (1 + starLv * 0.04)),
      hitRadius: (isHarpoon ? (isChargedPiercing ? 2.6 : 1.75) : 2.75) * (giantHoming ? 1.55 : 1.0) * (1 + starLv * 0.05),
      maxLife: isChargedPiercing ? 2.4 : ((!isHarpoon && hasRelic('relic_blackhole_golden_net')) ? 2.15 : (isHarpoon ? 1.2 : 1.4)),
      isBlackhole: !isHarpoon && hasRelic('relic_blackhole_golden_net'),
      isHoming: giantHoming && !isChargedPiercing,
      isPiercing: isChargedPiercing,
      bossHitDone: false,
      damage: isChargedPiercing ? Math.round(baseDmg * 3.5) : baseDmg,
      age: 0
    });
  }

  function spawnChainLightningArc(fromPos, toPos) {
    if (!reefRootGroup) return;
    const mid = fromPos.clone().lerp(toPos, 0.5);
    mid.x += (Math.random() - 0.5) * 1.1;
    mid.y += (Math.random() - 0.5) * 1.1;
    const pts = [fromPos.clone(), mid, toPos.clone()];
    const geo = new T.BufferGeometry().setFromPoints(pts);
    const mat = new T.LineBasicMaterial({ color: '#00F5D4' });
    const line = new T.Line(geo, mat);
    reefRootGroup.add(line);
    transientLightningLines.push({ line, remain: 0.35 });
  }

  function recordDiveLootCapture(fishObj, allowChain = true) {
    if (!fishObj || fishObj.captured) return;
    fishObj.captured = true;
    fishObj.respawnSec = 38.0;
    const catchPos = fishObj.mesh.position.clone();
    fishObj.mesh.visible = false;

    const sp = fishObj.spec;
    // 황금 돌연변이(8배!) & 복어 도박사 주사위(×4배 복제!) 판정
    const goldChance = (hasRelic('relic_midas_golden_touch') ? 0.45 : 0.08) + (hasWeaponPotential('pot_golden_mutation') ? 0.25 : 0);
    const isGolden = Math.random() < goldChance;
    const quadProc = hasRelic('relic_puffer_gambler_dice') && Math.random() < 0.30;
    const potTriple = hasWeaponPotential('pot_triple_harvest') && Math.random() < 0.35;
    const qty = (quadProc ? 4 : 1) + (potTriple ? 3 : 0);
    const unitValue = Math.round((sp.baseValue || 220) * (isGolden ? 8 : 1));

    diveLootBag.push({
      id: sp.id,
      name: sp.name,
      qty,
      unitValue,
      isGolden,
      iconKey: sp.iconKey || 'fish'
    });
    updateDiveLootHUD();

    // 무한 산소 방울막 유물: 포획 시마다 산소 +6% 흡혈 회복!
    if (hasRelic('relic_infinite_oxygen_veil')) {
      state.oxygenPct = Math.min(100, (state.oxygenPct || 0) + 6);
    }

    spawnBurst?.(catchPos, isGolden ? '#FFE66D' : '#00F5D4', isGolden ? 32 : 20);
    spawnShockwaveRing?.(catchPos, isGolden ? '#FFB703' : '#72EFDD', 0.3, 2.8, 0.65, 0.08);
    playAquariaSynthTone(isGolden || quadProc ? 'fanfare' : 'marimba', isGolden ? 880 : 659.25, 987.77, 0.3);

    state.gatherStats = state.gatherStats || {};
    state.gatherStats.fish = (state.gatherStats.fish || 0) + qty;
    grantNatureExp?.(30, '');
    window.__aquariaHyper?.notifyPlayerActionTick?.('catch', catchPos);
    window.__aquariaSaga?.onFishCaughtForSaga?.();
    if (!oneButtonCombat.activeVortex) {
      addVortexGauge(12);
    }

    const tags = [];
    if (isGolden) tags.push('★황금 돌연변이 8배!!');
    if (quadProc) tags.push('주사위 ×4배 복제!!');
    showToast(`${tags.join(' ')} [${sp.name}] ×${qty} 전리품 가방 확보! (예상 +${(unitValue * qty).toLocaleString()}G — 탈출 시 확정!)`);

    // STEP 3 유물 1번: ⚡ 뇌전 체인 작살 — 반경 4.8m 내 다른 물고기 최대 3마리 연쇄 번개 포획!
    if (allowChain && activeWeapon === 'harpoon' && hasRelic('relic_chain_lightning_harpoon')) {
      let chained = 0;
      for (const other of reefFishList) {
        if (chained >= 3) break;
        if (other.captured || !other.mesh.visible) continue;
        if (other.mesh.position.distanceTo(catchPos) <= 4.8) {
          spawnChainLightningArc(catchPos, other.mesh.position);
          recordDiveLootCapture(other, false);
          chained++;
        }
      }
      if (chained > 0) {
        showToast(`⚡ 뇌전 체인 작살 발동! 주변 ${chained}마리 연쇄 감전 포획!!`);
      }
    }
  }

  function damageAbyssBoss(dmg, hitPos) {
    if (!activeBoss || activeBoss.defeated) return;
    activeBoss.hp = Math.max(0, activeBoss.hp - dmg);
    if (hasRelic('relic_giant_slayer_tip')) {
      activeBoss.stunTimer = 0.9;
      activeBoss.chargingTimer = 0;
    }
    spawnBurst?.(hitPos, '#FFE66D', 24);
    playAquariaSynthTone('tambourine');

    if (activeBoss.hp <= 0) {
      activeBoss.defeated = true;
      activeBoss.mesh.visible = false;
      document.getElementById('pp-dsh-boss-bar')?.classList.add('hidden');

      const bSpec = activeBoss.spec;
      const synMult = getTotalSynergyMult();
      const totalBounty = Math.round(bSpec.bountyCoins * synMult);
      state.coins = (state.coins || 0) + totalBounty;

      if (!state.hyperAddiction) state.hyperAddiction = {};
      if (!Array.isArray(state.hyperAddiction.defeatedBossIds)) state.hyperAddiction.defeatedBossIds = [];
      if (!state.hyperAddiction.defeatedBossIds.includes(bSpec.id)) {
        state.hyperAddiction.defeatedBossIds.push(bSpec.id);
      }
      // 아쿠아 생태 수족관 중앙 보스 메인 수조 영구 자동 기증/전시!
      if (state.socialAquaria && Array.isArray(state.socialAquaria.donatedExhibits)) {
        if (!state.socialAquaria.donatedExhibits.includes(bSpec.id)) {
          state.socialAquaria.donatedExhibits.push(bSpec.id);
        }
        state.socialAquaria.pearlDew = (state.socialAquaria.pearlDew || 0) + bSpec.bountyDew;
      }

      diveLootBag.push({
        id: bSpec.id,
        name: bSpec.name,
        qty: 1,
        unitValue: bSpec.bountyCoins,
        isGolden: true,
        iconKey: bSpec.iconKey
      });
      updateDiveLootHUD();
      playAquariaSynthTone('fanfare');
      spawnShockwaveRing?.(hitPos, '#FFE66D', 0.6, 12.0, 1.4, 0.2);
      updateHUD?.();
      saveState?.();

      showToast(`👑 현상수배 보스 [${bSpec.name}] 토벌 대성공!! 현상금 +${totalBounty.toLocaleString()} G & 수족관 보스 수조(×3.5배) 영구 전시 개방!!`);
    }
  }

  // ==================== 매 프레임 심해 익스트랙션 틱 ====================
  function tickDeepSeaAndSubDome(dt, tSec, subDomeRig = null, neAirlockMesh = null) {
    if (state.currentZone === 'planet') {
      if (subDomeRig?.userData?.leftLeaf && subDomeRig?.userData?.rightLeaf) {
        const dDoor = Math.hypot(player.pos.x - SUBDOME_DOOR_POS.x, player.pos.z - SUBDOME_DOOR_POS.z);
        const targetOpen = dDoor < 7.8 ? 1.0 : 0.0;
        const cur = THREE.MathUtils.lerp(subDomeRig.userData.doorOpenRatio || 0, targetOpen, Math.min(1, dt * 7.5));
        subDomeRig.userData.doorOpenRatio = cur;
        subDomeRig.userData.leftLeaf.position.x = -0.70 - cur * 1.85;
        subDomeRig.userData.rightLeaf.position.x = 0.70 + cur * 1.85;
      }
      if (neAirlockMesh?.userData?.portalRing) {
        neAirlockMesh.userData.portalRing.scale.setScalar(0.95 + Math.sin(tSec * 3.5) * 0.08);
      }
      return false;
    }

    if (state.currentZone !== 'deep_sea_reef') return false;

    // 1) 수심 이동 (-32.5 ~ +2.6 => 수심 6m ~ 150m) & 부스터 대시 추진
    const fastFins = hasRelic('relic_supersonic_jet_fins');
    const vSpeed = fastFins ? 9.2 : 6.4;
    if (verticalInput !== 0) {
      swimTargetY = THREE.MathUtils.clamp(swimTargetY + verticalInput * vSpeed * dt, -32.8, 2.6);
    }

    if (dashCooldown > 0) dashCooldown = Math.max(0, dashCooldown - dt);
    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
    if (dashBurstTimer > 0) {
      dashBurstTimer = Math.max(0, dashBurstTimer - dt);
      player.pos.x += dashDirVec.x * (fastFins ? 21.0 : 15.5) * dt;
      player.pos.z += dashDirVec.z * (fastFins ? 21.0 : 15.5) * dt;
    }

    const dashCdEl = document.getElementById('pp-dsh-dash-cd');
    if (dashCdEl) {
      dashCdEl.textContent = dashCooldown > 0 ? `${dashCooldown.toFixed(1)}초` : 'READY (Shift)';
    }

    const clampedR = Math.hypot(player.pos.x, player.pos.z);
    if (clampedR > 42.0) {
      player.pos.x = (player.pos.x / clampedR) * 42.0;
      player.pos.z = (player.pos.z / clampedR) * 42.0;
    }
    player.pos.y = THREE.MathUtils.lerp(player.pos.y, swimTargetY + Math.sin(tSec * 2.5) * 0.14, Math.min(1, dt * 9.0));

    // 2) 현재 수심(m)에 따른 1~3층 조명/안개 전환 & 산소 소모 계산!
    const depthM = yToDepthMeters(player.pos.y);
    const tierSpec = getDepthTierSpecByMeters(depthM);
    if (scene.fog) {
      scene.fog.color.lerp(new T.Color(tierSpec.fogHex), Math.min(1, dt * 4.0));
    }

    const tierNameEl = document.getElementById('pp-dsh-tier-name');
    const depthLbl = document.getElementById('pp-dsh-depth-lbl');
    if (tierNameEl) tierNameEl.textContent = tierSpec.name;
    if (depthLbl) depthLbl.textContent = `현재 수심: ${depthM}m · 위험도 ${tierSpec.dangerStars}`;

    // 산소 소모 (무한 산소 방울막 -40%, 산호 재련 -25% 적용)
    let drainMult = 1.0;
    if (hasRelic('relic_infinite_oxygen_veil')) drainMult *= 0.60;
    if (hasWeaponPotential('pot_oxygen_saver')) drainMult *= 0.75;
    state.oxygenPct = Math.max(0, (state.oxygenPct ?? 100) - tierSpec.drainPerSec * drainMult * dt);

    const o2Int = Math.round(state.oxygenPct);
    const o2Fill = document.getElementById('pp-dsh-o2-fill');
    const o2Txt = document.getElementById('pp-dsh-o2-txt');
    const o2Meter = document.getElementById('pp-dsh-o2-meter');
    if (o2Fill) o2Fill.style.width = `${o2Int}%`;
    if (o2Txt) o2Txt.textContent = `${o2Int}%`;
    if (o2Meter) o2Meter.classList.toggle('low-danger', o2Int <= 20);

    // 산소 20% 이하 심장 박동 사운드 & 경고!
    if (o2Int <= 20 && o2Int > 0) {
      heartbeatCooldown -= dt;
      if (heartbeatCooldown <= 0) {
        heartbeatCooldown = 1.15;
        playHeartbeatSound();
      }
    }

    // 산소 0% 블랙아웃 발생!! (최고가 1개만 남기고 긴급 인양!)
    if (state.oxygenPct <= 0) {
      completeDiveExtraction(false);
      return true;
    }

    // 3) 상승 탈출 기류 포털 골인 감지 -> 무사 생환 익스트랙션!
    nearestUpdraft = null;
    for (const up of updraftPortals) {
      up.ring.rotation.z = tSec * 3.2;
      const dUp = Math.hypot(player.pos.x - up.x, player.pos.z - up.z);
      const dyUp = Math.abs(player.pos.y - up.y);
      if (dUp < 3.6 && dyUp < 4.4) {
        nearestUpdraft = up;
        if (dUp < 2.15 && dyUp < 3.0) {
          completeDiveExtraction(true);
          return true;
        }
      }
    }
    const extLbl = document.getElementById('pp-dsh-extract-lbl');
    if (extLbl) {
      extLbl.textContent = nearestUpdraft
        ? `[${nearestUpdraft.label}] 즉시 탈출!`
        : (depthM <= 35 ? '수면 해치 즉시 탈출 (100% 생환)' : '포털 진입 또는 35m 상승 후 탈출');
    }

    // 4) 위험 생물(전기 해파리 / 기뢰 복어 / 그림자 상어) 순찰 & 플레이어 근접 돌진!
    for (const hz of hazardList) {
      if (hz.stunTimer > 0) {
        hz.stunTimer -= dt;
        continue;
      }
      const dToPlayer = hz.mesh.position.distanceTo(player.pos);
      if (dToPlayer < 9.5 && Math.abs(player.pos.y - hz.baseY) < 4.8) {
        const chaseDir = new T.Vector3().subVectors(player.pos, hz.mesh.position).normalize();
        hz.mesh.position.addScaledVector(chaseDir, hz.speed * 0.88 * dt);
        hz.mesh.rotation.y = Math.atan2(chaseDir.x, chaseDir.z);
      } else {
        hz.orbitAng += dt * 0.48;
        hz.mesh.position.set(
          Math.cos(hz.orbitAng) * hz.orbitRad,
          hz.baseY + Math.sin(tSec * 2.2 + hz.orbitAng) * 0.6,
          Math.sin(hz.orbitAng) * hz.orbitRad
        );
      }

      if (hz.mesh.position.distanceTo(player.pos) < 1.85 && invulnTimer <= 0) {
        invulnTimer = fastFins ? 1.8 : 1.25;
        if (shieldChargesRemain > 0) {
          shieldChargesRemain--;
          spawnShockwaveRing?.(player.pos.clone(), '#90F1EF', 0.3, 3.0, 0.6, 0.1);
          showToast(`방탄 거품갑옷 발동! [${hz.spec.name}] 타격 무효화! (남은 방어막 ${shieldChargesRemain}회)`);
        } else {
          state.oxygenPct = Math.max(0, state.oxygenPct - hz.spec.oxygenDamage);
          playAquariaSynthTone('puffer_boom');
          flashRedDamageScreen(`위험!! [${hz.spec.name}] 감전/충돌! 산소 -${hz.spec.oxygenDamage}%!!`);
        }
      }
    }

    // 5) 3층 거대 현상수배 보스 패턴(평소 유영 -> 주기적 고속 돌진 경고!)
    const bossBar = document.getElementById('pp-dsh-boss-bar');
    if (activeBoss && !activeBoss.defeated) {
      activeBoss.halo.rotation.z = tSec * 2.0;
      const dBoss = activeBoss.mesh.position.distanceTo(player.pos);
      const showBossUI = depthM >= 68 || dBoss < 24.0;
      bossBar?.classList.toggle('hidden', !showBossUI);

      if (showBossUI) {
        const bn = document.getElementById('pp-dsh-boss-name');
        const bhp = document.getElementById('pp-dsh-boss-hp-txt');
        const bf = document.getElementById('pp-dsh-boss-fill');
        const bw = document.getElementById('pp-dsh-boss-warn');
        if (bn) bn.textContent = activeBoss.spec.name;
        const safeHp = Math.max(0, Math.ceil(activeBoss.hp));
        const safeMaxHp = Math.max(1, Math.ceil(activeBoss.maxHp));
        const hpPct = Math.max(0, Math.min(100, (safeHp / safeMaxHp) * 100));
        if (bhp) bhp.textContent = `HP ${safeHp.toLocaleString()} / ${safeMaxHp.toLocaleString()}`;
        if (bf) bf.style.width = `${hpPct.toFixed(1)}%`;
        if (bw) {
          bw.textContent = activeBoss.chargingTimer > 0
            ? '보스 초고속 돌진 중!! [수중 부스터 회피(Shift)]로 피하세요!!'
            : '약점 포착! 로프 작살을 연사해 현상수배 보스를 포획하세요!';
        }
      }

      if (activeBoss.stunTimer > 0) {
        activeBoss.stunTimer -= dt;
      } else if (activeBoss.chargingTimer > 0) {
        activeBoss.chargingTimer -= dt;
        activeBoss.mesh.position.addScaledVector(activeBoss.chargeVel, dt);
      } else {
        activeBoss.orbitAng += dt * 0.42;
        const tx = Math.cos(activeBoss.orbitAng) * 11.5;
        const tz = Math.sin(activeBoss.orbitAng) * 11.5 - 4.0;
        activeBoss.mesh.position.x = THREE.MathUtils.lerp(activeBoss.mesh.position.x, tx, dt * 1.8);
        activeBoss.mesh.position.z = THREE.MathUtils.lerp(activeBoss.mesh.position.z, tz, dt * 1.8);
        activeBoss.mesh.position.y = -26.5 + Math.sin(tSec * 1.6) * 1.8;
        activeBoss.mesh.rotation.y = -activeBoss.orbitAng;

        if (dBoss < 22.0) {
          activeBoss.chargeCooldown -= dt;
          if (activeBoss.chargeCooldown <= 0) {
            activeBoss.chargeCooldown = activeBoss.spec.chargeInterval;
            activeBoss.chargingTimer = 1.15;
            activeBoss.chargeVel.subVectors(player.pos, activeBoss.mesh.position).normalize().multiplyScalar(14.5);
            activeBoss.mesh.rotation.y = Math.atan2(activeBoss.chargeVel.x, activeBoss.chargeVel.z);
          }
        }
      }

      if (dBoss < 3.4 && invulnTimer <= 0) {
        invulnTimer = 1.45;
        if (shieldChargesRemain > 0) {
          shieldChargesRemain--;
          showToast(`거품갑옷이 보스의 돌진을 막아냈습니다! (남은 방어막 ${shieldChargesRemain}회)`);
        } else {
          state.oxygenPct = Math.max(0, state.oxygenPct - activeBoss.spec.oxygenHit);
          playAquariaSynthTone('puffer_boom');
          flashRedDamageScreen(`보스 강타!! [${activeBoss.spec.name}] 충돌! 산소 -${activeBoss.spec.oxygenHit}%!!`);
        }
      }
    } else {
      bossBar?.classList.add('hidden');
    }

    // 6) 어종 & 보물상자 유영 + 자동 조준 타겟 락온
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
      const ny = f.baseY + Math.sin(tSec * 1.9 + f.phase) * 0.48;
      const dx = nx - f.mesh.position.x;
      const dz = nz - f.mesh.position.z;
      f.mesh.position.set(nx, ny, nz);
      if (Math.hypot(dx, dz) > 0.001) {
        f.mesh.rotation.y = Math.atan2(dx, dz);
      }

      const dist3d = f.mesh.position.distanceTo(player.pos);
      if (dist3d < 17.5) {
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
      const targetMesh = (activeBoss && !activeBoss.defeated && activeBoss.mesh.position.distanceTo(player.pos) < 18.0 && (!lockedFish || activeBoss.mesh.position.distanceTo(player.pos) < lockedFish.mesh.position.distanceTo(player.pos)))
        ? activeBoss.mesh
        : lockedFish?.mesh;
      const isBossTarget = Boolean(targetMesh && activeBoss && targetMesh === activeBoss.mesh);
      const targetName = isBossTarget
        ? `[BOSS] ${activeBoss.spec.name}`
        : (lockedFish ? `${lockedFish.spec.name} (${lockedFish.spec.baseValue.toLocaleString()}G)` : '');

      if (targetMesh) {
        const vp = getLogicalViewport ? getLogicalViewport() : { width: window.innerWidth, height: window.innerHeight };
        const wp = targetMesh.position.clone().project(camera);
        if (wp.z < 1) {
          reticleEl.style.left = `${(wp.x * 0.5 + 0.5) * vp.width}px`;
          reticleEl.style.top = `${(-wp.y * 0.5 + 0.5) * vp.height}px`;
          const lbl = document.getElementById('pp-dsr-label');
          if (lbl) lbl.textContent = targetName;
          reticleEl.classList.remove('hidden');
        } else {
          reticleEl.classList.add('hidden');
        }
      } else {
        reticleEl.classList.add('hidden');
      }
    }

    // 7) 발사체 궤적 · 유도 · 블랙홀 어망 중력 흡수 · 명중 판정
    for (let i = activeProjectiles.length - 1; i >= 0; i--) {
      const pr = activeProjectiles[i];
      pr.age += dt;

      if (pr.isHoming && lockedFish && !lockedFish.captured) {
        const desired = new T.Vector3().subVectors(lockedFish.mesh.position, pr.mesh.position).normalize().multiplyScalar(pr.vel.length());
        pr.vel.lerp(desired, Math.min(1, dt * 7.5));
      }

      if (pr.isBlackhole && pr.age > 0.35) {
        // 블랙홀 황금 어망: 제자리에서 회전하며 반경 8.5m 내 물고기 & 보물상자를 중심부로 강력 흡입!
        pr.vel.multiplyScalar(Math.max(0, 1 - dt * 5.0));
        pr.mesh.rotation.y += dt * 10.5;
        pr.mesh.scale.setScalar(1.5 + Math.sin(tSec * 14) * 0.2);
        for (const f of reefFishList) {
          if (f.captured || !f.mesh.visible) continue;
          const d = f.mesh.position.distanceTo(pr.mesh.position);
          if (d < 8.8) {
            f.mesh.position.lerp(pr.mesh.position, Math.min(1, dt * 5.5));
            f.centerX = THREE.MathUtils.lerp(f.centerX, pr.mesh.position.x, dt * 3.5);
            f.centerZ = THREE.MathUtils.lerp(f.centerZ, pr.mesh.position.z, dt * 3.5);
            f.baseY = THREE.MathUtils.lerp(f.baseY, pr.mesh.position.y, dt * 3.5);
          }
        }
      } else {
        pr.mesh.position.addScaledVector(pr.vel, dt);
      }

      if (pr.ropeLine) {
        const handOrigin = new T.Vector3(player.pos.x, player.pos.y + 0.72, player.pos.z);
        pr.ropeLine.geometry.setFromPoints([handOrigin, pr.mesh.position.clone()]);
      }

      let hit = false;
      // 보스 피격 판정 (1초 풀차징 관통 작살은 3.5배 크리티컬 + 즉시 경직 + 3.5m 충격파!)
      if (!pr.bossHitDone && activeBoss && !activeBoss.defeated && activeBoss.mesh.position.distanceTo(pr.mesh.position) <= pr.hitRadius + 2.8) {
        damageAbyssBoss(pr.damage, pr.mesh.position.clone());
        addVortexGauge(9);
        pr.bossHitDone = true;
        if (pr.isPiercing) {
          activeBoss.stunTimer = Math.max(activeBoss.stunTimer || 0, 1.8);
          activeBoss.chargingTimer = 0;
          spawnShockwaveRing?.(pr.mesh.position.clone(), '#00F5D4', 0.5, 3.8, 0.72, 0.12);
          showToast(`💥 3.5배 크리티컬 관통 명중!! 보스 돌진 패턴 경직(Stagger)! (-${Math.round(pr.damage).toLocaleString()})`);
        }
        hit = true;
      }

      if (!hit || pr.kind === 'bubble_net' || pr.isPiercing) {
        for (const f of reefFishList) {
          if (f.captured || !f.mesh.visible) continue;
          if (f.mesh.position.distanceTo(pr.mesh.position) <= pr.hitRadius) {
            recordDiveLootCapture(f, true);
            hit = true;
            if (pr.kind === 'harpoon' && !pr.isPiercing) break;
          }
        }
      }

      if ((hit && !pr.isBlackhole && !pr.isPiercing) || pr.age >= pr.maxLife) {
        disposeProjectile(pr);
        activeProjectiles.splice(i, 1);
      }
    }

    // STEP 5 (v58): 1초 홀드 차징 에너지 구체 & 전방 조준 레이저 가이드라인 업데이트
    if (oneButtonCombat.holding) {
      oneButtonCombat.holdSec += dt;
      if (oneButtonCombat.holdSec >= 0.25 && reefRootGroup) {
        const tipPos = new T.Vector3(
          player.pos.x + Math.sin(player.facingYaw) * 0.95,
          player.pos.y + 0.78,
          player.pos.z + Math.cos(player.facingYaw) * 0.95
        );
        if (!oneButtonCombat.chargeOrbMesh) {
          oneButtonCombat.chargeOrbMesh = new T.Mesh(
            new T.SphereGeometry(0.24, 14, 12),
            new T.MeshBasicMaterial({ color: '#00F5D4', transparent: true, opacity: 0.85 })
          );
          reefRootGroup.add(oneButtonCombat.chargeOrbMesh);
        }
        if (!oneButtonCombat.aimLaserMesh) {
          oneButtonCombat.aimLaserMesh = new T.Mesh(
            new T.CylinderGeometry(0.05, 0.05, 18.0, 8),
            new T.MeshBasicMaterial({ color: '#72EFDD', transparent: true, opacity: 0.42 })
          );
          reefRootGroup.add(oneButtonCombat.aimLaserMesh);
        }
        const ch = Math.min(1, oneButtonCombat.holdSec / 1.0);
        oneButtonCombat.chargeOrbMesh.position.copy(tipPos);
        oneButtonCombat.chargeOrbMesh.scale.setScalar(0.6 + ch * 1.45);
        oneButtonCombat.chargeOrbMesh.material.color.set(ch >= 0.95 ? '#FFD166' : '#00F5D4');

        oneButtonCombat.aimLaserMesh.position.set(
          tipPos.x + Math.sin(player.facingYaw) * 9.0,
          tipPos.y,
          tipPos.z + Math.cos(player.facingYaw) * 9.0
        );
        oneButtonCombat.aimLaserMesh.rotation.set(Math.PI * 0.5, 0, -player.facingYaw);

        if (ch >= 0.98 && !oneButtonCombat.maxChargeNotified) {
          oneButtonCombat.maxChargeNotified = true;
          playAquariaSynthTone('bubble_pop', 1046.5, 0, 0.14);
          spawnBurst?.(tipPos, '#FFD166', 14);
        }
      }
      syncOneButtonCombatUI();
    }

    // STEP 5 (v58): 3.5초 심해 마엘스트롬 해류 소용돌이 궁극기 흡입 & MEGA VORTEX CATCH!!
    if (oneButtonCombat.activeVortex) {
      const vx = oneButtonCombat.activeVortex;
      vx.remain -= dt;
      vx.bossTick += dt;
      vx.group.rotation.y += dt * 7.5;
      for (const f of reefFishList) {
        if (f.captured || !f.mesh.visible) continue;
        const d = f.mesh.position.distanceTo(vx.pos);
        if (d <= 12.2) {
          f.mesh.position.lerp(vx.pos, Math.min(1, dt * 6.5));
          f.centerX = THREE.MathUtils.lerp(f.centerX, vx.pos.x, dt * 4.5);
          f.centerZ = THREE.MathUtils.lerp(f.centerZ, vx.pos.z, dt * 4.5);
          if (d <= 2.35) {
            recordDiveLootCapture(f, false);
            vx.caughtCount++;
          }
        }
      }
      if (activeBoss && !activeBoss.defeated && vx.bossTick >= 0.5 && activeBoss.mesh.position.distanceTo(vx.pos) <= 13.0) {
        vx.bossTick = 0;
        const vPowerMult = STAR_FORGE_TIER_TABLE.find((t) => t.targetLv === getWeaponStarLv('harpoon'))?.powerMult || 1.0;
        damageAbyssBoss(Math.round(52 * vPowerMult), vx.pos.clone());
      }
      if (vx.remain <= 0) {
        if (vx.caughtCount > 0) {
          showToast(`🌪️ MEGA VORTEX CATCH!! 해류 소용돌이로 단숨에 +${vx.caughtCount}마리 대량 포획!!`);
        }
        if (vx.group.parent) vx.group.parent.remove(vx.group);
        disposeObject3DTree(vx.group);
        oneButtonCombat.activeVortex = null;
      }
    }

    if (oneButtonCombat.shakeRemain > 0 && camera) {
      oneButtonCombat.shakeRemain = Math.max(0, oneButtonCombat.shakeRemain - dt);
      camera.position.x += (Math.random() - 0.5) * 0.24;
      camera.position.y += (Math.random() - 0.5) * 0.24;
    }

    // 번개 잔상 페이드아웃
    for (let i = transientLightningLines.length - 1; i >= 0; i--) {
      transientLightningLines[i].remain -= dt;
      if (transientLightningLines[i].remain <= 0) {
        const ln = transientLightningLines[i].line;
        if (ln.parent) ln.parent.remove(ln);
        ln.geometry?.dispose?.();
        ln.material?.dispose?.();
        transientLightningLines.splice(i, 1);
      }
    }

    return true;
  }

  return {
    mountDeepSeaHUD,
    buildDeepSeaReefZoneWorld,
    enterDeepSeaHuntingZone,
    exitDeepSeaToAquarium,
    completeDiveExtraction,
    fireDeepSeaWeapon,
    triggerUnderwaterBoosterDash,
    tickDeepSeaAndSubDome,
    isSwimmingInDeepSea: () => state.currentZone === 'deep_sea_reef'
  };
}
