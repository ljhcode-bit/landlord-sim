// 쁘띠 플래닛(Petit Planet) — 100% Meshy 리얼 3D GLB · InstancedMesh 풀잎 · 코코 스토리 · 출하 상자 · 스마트 오토 스왑 메인 엔진
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import {
  CRAFT_MATERIALS,
  REFINING_RECIPES,
  FRONTIER_REGIONS,
  SATELLITE_TREE_STYLES,
  RARE_MINERAL_EDITIONS,
  PLANET_ORIGINS,
  SEASONS,
  CROPS_CATALOG,
  RADIAL_TOOLS,
  PLANET_MISSIONS,
  BUILDER_TABS,
  LANDSCAPE_CATALOG,
  TERRAFORM_TOOLS,
  TRAIL_TILES,
  SPACE_STAGES,
  ITEM_CATEGORIES,
  FURNITURE_CATALOG,
  NEIGHBOR_VILLAGES,
  DRESSUP_CATEGORIES,
  DRESSUP_PARTS,
  DRESSUP_PALETTE,
  computeWorldTreeProfile
} from './petit-catalog.js';

import {
  GRID_N,
  TILE_SIZE,
  ELEV_STEP,
  WORLD_HALF_EXTENT,
  gridToWorld,
  worldToGrid,
  getCurvedDomeOffset,
  getFrontierBaseHeight,
  getFrontierRegionAt,
  buildVolumetricSkyDome,
  buildPlanetTerrainMesh,
  buildLushGiantTreeMesh,
  buildCocoGuideMesh,
  buildShippingBoxMesh,
  buildCustomWorldTreeMesh,
  buildCropPlotMesh,
  buildMintTargetGridFrame,
  buildHumbleStarterCabinMesh,
  buildHouseConstructionMesh,
  buildTwigNodeMesh,
  buildWildflowerNodeMesh,
  buildMineralVeinMesh,
  buildDevilFruitMesh,
  buildDroppedDevilFruitMesh,
  buildProximityFocusRingMesh,
  buildFrontierClearableMesh,
  buildWaterPurifierMesh,
  buildSeawaterSpotMesh,
  buildSatelliteResonanceTreeMesh,
  buildUnderfootGuideRingMesh,
  buildSkyBeaconMesh,
  buildFishShadowMesh,
  buildIndoorRoomMesh,
  buildFurnitureMesh,
  buildAvatarMesh
} from './petit-mesh-factory.js';

import {
  build3DToolMesh,
  buildPetitPlanetStylizedAvatar,
  applyAvatarJointAnimation,
  normalizeAvatarState,
  ensure3DThumbnailsGenerated,
  getTool3DThumb,
  getPart3DThumb
} from './petit-tools-avatar.js';

import { getSkyGradientTexture, getStardustGlowTexture, getMaterialCardArtUrl } from './petit-textures.js';
import { preloadPetitGLBModels, instantiateGLB, getLoadedGLBStatus, PLAYER_UNIT_HEIGHT } from './petit-glb-loader.js';
import { createSystemsController } from './petit-systems.js';

const SAVE_KEY = 'lumina_terra_world_v15';
// STEP 3.2: 마당 설비(정수기·출하 상자)는 중앙 화단 뒤가 아닌 내 오두막(house.glb) 옆 작업 마당에 정갈하게 배치!
const STARTER_CABIN_POS = { x: -12.8, z: -6.2 };
const PURIFIER_POS = { x: -17.4, z: -2.8 };
const SHIPPING_BOX_POS = { x: -9.8, z: -1.8 };
const COCO_GUIDE_POS = { x: 3.4, z: 2.6 };

function createDefaultOpenFieldTerrain() {
  const grid = [];
  for (let gz = 0; gz < GRID_N; gz++) {
    const row = [];
    for (let gx = 0; gx < GRID_N; gx++) {
      let h = 0;
      let water = false;
      let waterfall = false;
      let decal = null;

      if (gz <= 1) h = 3;
      else if (gz === 2) h = 2;
      else if (gz === 3 && (gx <= 8 || gx >= 14)) h = 1;

      if (gx <= 1 && gz < 18) h = Math.max(h, 2);
      else if (gx === 2 && gz < 16) h = Math.max(h, 1);

      if (gx >= 22 && gz < 18) h = Math.max(h, 2);
      else if (gx === 21 && gz < 17) h = Math.max(h, 1);

      if (gx === 17 && gz === 2) {
        h = 2;
        waterfall = true;
      }
      if (gx === 17 && gz >= 3 && gz <= 19) {
        h = 0;
        water = true;
        if (gz === 10 || gz === 11) decal = 'wood_bridge';
      }

      if (gz >= 21) {
        h = 0;
        water = true;
      }

      if (!water && h === 0 && gz === 11 && gx >= 7 && gx <= 11) {
        decal = 'dirt_path';
      }

      row.push({ h, water, waterfall, decal });
    }
    grid.push(row);
  }
  return grid;
}

function createStarterCropPlots() {
  return [
    { id: 'p0', x: -10.0, z: 4.5, tilled: false, cropId: null, watered: false, stage: 0, growTimer: 0 },
    { id: 'p1', x: -7.2, z: 4.5, tilled: false, cropId: null, watered: false, stage: 0, growTimer: 0 },
    { id: 'p2', x: -10.0, z: 7.3, tilled: false, cropId: null, watered: false, stage: 0, growTimer: 0 },
    { id: 'p3', x: -7.2, z: 7.3, tilled: false, cropId: null, watered: false, stage: 0, growTimer: 0 }
  ];
}

function createStarterTrees() {
  return [
    { id: 'tr_0', x: -18.5, z: -13.5, variant: 'oak' },
    { id: 'tr_1', x: -6.8, z: -15.0, variant: 'oak' },
    { id: 'tr_2', x: 6.4, z: -14.8, variant: 'fruit' },
    { id: 'tr_3', x: 15.8, z: -13.8, variant: 'oak' },
    { id: 'tr_4', x: -19.5, z: -1.8, variant: 'oak' },
    { id: 'tr_5', x: -18.2, z: 9.5, variant: 'fruit' },
    { id: 'tr_6', x: 9.8, z: -4.8, variant: 'oak' },
    { id: 'tr_7', x: 20.2, z: -2.2, variant: 'oak' },
    { id: 'tr_8', x: 10.5, z: 7.2, variant: 'fruit' },
    { id: 'tr_9', x: 20.5, z: 9.0, variant: 'oak' },
    { id: 'tr_10', x: -15.5, z: 16.5, variant: 'oak' },
    { id: 'tr_11', x: 3.2, z: 16.2, variant: 'oak' },
    { id: 'tr_12', x: 16.5, z: 16.5, variant: 'fruit' }
  ];
}

function createDefaultState() {
  return {
    coins: 0,
    playerLevel: 1,
    natureExp: 0,
    currentZone: 'planet',
    planetOrigin: 'meadow',
    season: 'spring',
    weather: 'clear',
    stageId: 1,
    activeTool: 'hand',
    unlockedTools: ['hand'],
    unlockedQuestIds: [],
    claimedMissionIds: [],
    pinnedMissionId: 'quest_1_wish_seed',
    prologueSeen: false,
    neighborVisitUnlocked: false,
    visitingVillageId: null,
    cheeredVillages: [],
    precisionFarmMode: false,
    selectedSeedId: 'golden_rice',
    decorateMode: false,
    builderTab: 'landscape',
    selectedLandscapeId: 'plot_1x1',
    makerTool: 'raise',
    selectedTrailId: 'stone_path',
    selectedCategory: 'all',
    selectedCatalogId: null,
    selectedInfuseMineral: null,
    previewRotY: 0,
    birdEyeOverride: false,
    cottageBuild: {
      stage: 0,
      progress: 0,
      upgraded: false,
      infusedMineral: null
    },
    builtNewCottage: false,
    worldTree: {
      level: 0,
      exp: 0,
      waterCount: 0,
      dna: { forest: 0, sea: 0, mineral: 0, blossom: 0 }
    },
    gatherStats: {
      twigs: 0,
      wildflowers: 0,
      trees: 0,
      crops: 0,
      shipped: 0,
      fish: 0,
      minerals: 0,
      landscaped: 0,
      seawater: 0,
      refined: 0,
      clearedFrontier: 0
    },
    devMode: false,
    clearedFrontierIds: [],
    inventory: {},
    discoveredIds: [],
    terrain: createDefaultOpenFieldTerrain(),
    cropPlots: createStarterCropPlots(),
    plantedTrees: createStarterTrees(),
    planetPlaced: [],
    indoorPlaced: [],
    avatar: normalizeAvatarState({})
  };
}

const state = createDefaultState();
let backupHomeSnapshot = null;
let systems = null;
let introActive = true;
let radialWheelOpen = false;
let cocoCloseupActive = false;
let manualToolHoldUntil = 0;

let scene = null;
let camera = null;
let renderer = null;
let composer = null;
let sunLight = null;
let hemiLight = null;
let rimLight = null;
let skyDomeMesh = null;
let worldGroup = null;
let planetRefs = null;
let indoorRefs = null;
let worldAvatarMesh = null;
let worldTreeMesh = null;
let cocoGuideMesh = null;
let shippingBoxMesh = null;
let purifierMesh = null;
let shippingBoxBounce = 0;
let cabinHouseMesh = null;
let mintTargetFrame = null;
let proximityFocusRing = null;
let underfootGuideRing = null;
let skyBeaconMesh = null;
let ghostGroup = null;
let stardustPoints = null;

const cropMeshes = new Map();
const placedMeshes = new Map();
const treeEntities = [];
const satelliteTrees = [];
const resourceNodes = [];
const droppedFruits = [];
const fishEntities = [];
const fxParticles = [];
const poppingDrops = [];
const resonanceWaves = [];
// STEP 1: RigidBodyPhysicsEngine 강체 충돌체 풀 (원기둥 기둥/바위 + 강체 AABB 건물/설비)
const PLAYER_COLLISION_RADIUS = 0.42;
const PHYSICS_SUB_STEPS = 4;
const cylinderColliders = [];
const aabbColliders = [];
const buildingColliders = aabbColliders;
const buildingFadeTargets = [];
const fadedMaterialsMap = new Map();

const raycaster = new THREE.Raycaster();
const camAntiClipRay = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2(0, 0);
let currentSnapPose = null;
let currentTargetInfo = null;
let movingOriginBackup = null;

let toolUnlockStage = null;
let dressupStudio = null;

// STEP 1.2 & STEP 7: 평소 수평뷰 ↔ 꾸미기/정밀농사 조감도 ↔ [📷 포토] 자유 줌 (3.0m ~ 48.0m)
const camRig = {
  yaw: 0.0,
  targetYaw: 0.0,
  pitchDeg: 12.0,
  targetPitchDeg: 12.0,
  dist: 6.0,
  targetDist: 6.0,
  photoDist: 12.0,
  photoPitchDeg: 20.0,
  focus: new THREE.Vector3(0, 1.0, 5.2)
};

// STEP 2: 2단계 가속 이동 (걷기 0~1.1s 3.8m/s ➔ 전력 질주 >=1.1s 7.4m/s + 턴 뱅킹 + 발먼지/바람 링)
const player = {
  pos: new THREE.Vector3(0, 0, 5.2),
  velY: 0,
  onGround: true,
  facingYaw: Math.PI,
  prevFacingYaw: Math.PI,
  turnBank: 0,
  walkSpeed: 3.8,
  sprintSpeed: 7.4,
  speed: 3.8,
  moveHoldTime: 0,
  sprintFactor: 0,
  boostRingTriggered: false,
  stepDustCooldown: 0,
  windTrailCooldown: 0,
  bobPhase: 0,
  keys: { w: false, a: false, s: false, d: false },
  draggingLook: false,
  dragPointerId: null,
  dragMovedPx: 0,
  lastPointerX: 0,
  lastPointerY: 0,
  actionType: null,
  actionDuration: 0,
  actionElapsed: 0
};

const joystick = {
  active: false,
  pointerId: null,
  originX: 0,
  originY: 0,
  vecX: 0,
  vecY: 0,
  maxRadius: 42
};

function getLogicalViewport() {
  const gc = document.getElementById('game-container');
  if (!gc) return { width: window.innerWidth, height: window.innerHeight, left: 0, top: 0 };
  const r = gc.getBoundingClientRect();
  return {
    width: Math.max(320, Math.round(r.width)),
    height: Math.max(180, Math.round(r.height)),
    left: r.left,
    top: r.top
  };
}

function mapClientToLogical(clientX, clientY) {
  const vp = getLogicalViewport();
  return {
    x: clientX - vp.left,
    y: clientY - vp.top,
    width: vp.width,
    height: vp.height
  };
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('pp-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

function saveState() {
  if (state.visitingVillageId) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    const merged = {
      ...def,
      ...parsed,
      cottageBuild: { ...def.cottageBuild, ...(parsed.cottageBuild || {}) },
      worldTree: {
        ...def.worldTree,
        ...(parsed.worldTree || {}),
        dna: { ...def.worldTree.dna, ...(parsed.worldTree?.dna || {}) }
      },
      gatherStats: { ...def.gatherStats, ...(parsed.gatherStats || {}) },
      avatar: normalizeAvatarState(parsed.avatar || {}),
      visitingVillageId: null
    };
    Object.keys(state).forEach((k) => { delete state[k]; });
    Object.assign(state, merged);
    if (!Array.isArray(state.terrain) || state.terrain.length !== GRID_N) {
      state.terrain = createDefaultOpenFieldTerrain();
    }
    return true;
  } catch (_) {
    return false;
  }
}

function openCocoPrologueDialog() {
  cocoCloseupActive = true;
  document.getElementById('pp-coco-dialog')?.classList.remove('hidden');
}

function closeCocoPrologueDialog() {
  cocoCloseupActive = false;
  state.prologueSeen = true;
  document.getElementById('pp-coco-dialog')?.classList.add('hidden');
  saveState();
}

function resetToNewGame(triggerPrologue = true) {
  try {
    localStorage.clear();
  } catch (_) {}
  backupHomeSnapshot = null;
  const fresh = createDefaultState();
  Object.keys(state).forEach((k) => { delete state[k]; });
  Object.assign(state, fresh);
  closeModal('pp-modal-subapp');

  player.pos.set(0.4, getTerrainHeightWorld(0.4, 5.2), 5.2);
  player.facingYaw = Math.PI * 0.92;
  camRig.yaw = 0.0;
  camRig.targetYaw = 0.0;
  camRig.pitchDeg = 12.0;
  camRig.targetPitchDeg = 12.0;
  camRig.dist = 6.0;
  camRig.targetDist = 6.0;
  manualToolHoldUntil = 0;

  syncRadialWheelUI('hand');
  rebuildWorld();
  refreshAvatarVisuals();
  applyAtmosphere();
  updateHUD();
  saveState();

  if (triggerPrologue) {
    openCocoPrologueDialog();
  }
}

function isToolUnlocked(toolId) {
  if (toolId === 'hand') return true;
  return Array.isArray(state.unlockedTools) && state.unlockedTools.includes(toolId);
}

function getTerrainHeightWorld(wx, wz) {
  if (state.currentZone === 'indoor') return 0;
  const g = worldToGrid(wx, wz);
  const dome = getCurvedDomeOffset(wx, wz);
  if (!g) {
    return getFrontierBaseHeight(wx, wz) + dome;
  }
  const cell = state.terrain[g.gz]?.[g.gx];
  if (!cell) return getFrontierBaseHeight(wx, wz) + dome;
  if (cell.water) {
    return cell.decal === 'wood_bridge' ? dome + 0.14 : dome - 0.28;
  }
  return cell.h * ELEV_STEP + dome;
}

// ==================== STEP 5: 콘솔급 레이어드 판타지 HUD (점프 버튼 100% 제거 · 좌상단 DEV 스위치 · 포토 줌 슬라이더 · God-Ray 3D 해금 쇼케이스) ====================
function mountUI(hadSave) {
  const container = document.getElementById('game-container');
  if (!container) return;

  const radialSlotsHtml = RADIAL_TOOLS.map((t, idx) => {
    const ang = (idx / RADIAL_TOOLS.length) * Math.PI * 2 - Math.PI / 2;
    const rx = Math.round(Math.cos(ang) * 106);
    const ry = Math.round(Math.sin(ang) * 106);
    return `
      <button type="button" class="pp-radial-slot" data-rtool="${t.id}" style="transform:translate(${rx}px, ${ry}px);">
        <span class="pp-rs-key">${t.key}</span>
        <img class="pp-rs-thumb" alt="${t.name}" />
        <span class="pp-rs-lock">🔒</span>
      </button>
    `;
  }).join('');

  const buildLuminaEmblemHtml = (compact = false) => `
    <div class="lt-emblem-wrap ${compact ? 'compact' : ''}" aria-label="LUMINA TERRA Celestial Astrolabe Emblem">
      <svg class="lt-astro-ring-outer" viewBox="0 0 200 200" fill="none">
        <defs>
          <linearGradient id="ltGoldOuter" x1="0" y1="0" x2="200" y2="200">
            <stop offset="0%" stop-color="#FFFDF0"/>
            <stop offset="35%" stop-color="#F2D078"/>
            <stop offset="70%" stop-color="#C89333"/>
            <stop offset="100%" stop-color="#FFF5C4"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="92" stroke="url(#ltGoldOuter)" stroke-width="3.2" stroke-dasharray="14 6 4 6"/>
        <circle cx="100" cy="100" r="84" stroke="url(#ltGoldOuter)" stroke-width="1.6" opacity="0.8"/>
        <polygon points="100,2 105,14 95,14" fill="#FFF8D6"/>
        <polygon points="100,198 105,186 95,186" fill="#FFF8D6"/>
        <polygon points="2,100 14,95 14,105" fill="#FFF8D6"/>
        <polygon points="198,100 186,95 186,105" fill="#FFF8D6"/>
      </svg>
      <svg class="lt-astro-ring-inner" viewBox="0 0 180 180" fill="none">
        <circle cx="90" cy="90" r="76" stroke="#E8C67A" stroke-width="2.4" opacity="0.9"/>
        <ellipse cx="90" cy="90" rx="74" ry="30" stroke="#7DD3FC" stroke-width="1.8" opacity="0.72" transform="rotate(-24 90 90)"/>
        <ellipse cx="90" cy="90" rx="74" ry="30" stroke="#FDE047" stroke-width="1.6" opacity="0.68" transform="rotate(28 90 90)"/>
        <circle cx="164" cy="90" r="4.5" fill="#FEF08A"/>
        <circle cx="16" cy="90" r="3.5" fill="#7DD3FC"/>
      </svg>
      <svg class="lt-emblem-core" viewBox="0 0 120 120" fill="none">
        <defs>
          <radialGradient id="ltPlanetGrad" cx="42%" cy="34%" r="64%">
            <stop offset="0%" stop-color="#6EE7B7"/>
            <stop offset="52%" stop-color="#059669"/>
            <stop offset="100%" stop-color="#064E3B"/>
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="46" fill="url(#ltPlanetGrad)" stroke="#F4D58D" stroke-width="3.5"/>
        <path d="M22 75 C42 63, 78 63, 98 75 C88 99, 32 99, 22 75 Z" fill="#065F46" opacity="0.85"/>
        <path d="M56 78 L56 46 Q60 40 64 46 L64 78 Z" fill="#FDE68A"/>
        <circle cx="60" cy="39" r="18" fill="#34D399" stroke="#FEF9C3" stroke-width="2"/>
        <circle cx="46" cy="46" r="11" fill="#10B981"/>
        <circle cx="74" cy="46" r="11" fill="#6EE7B7"/>
        <circle cx="60" cy="34" r="5" fill="#FEF08A"/>
      </svg>
    </div>
  `;

  container.innerHTML = `
    <div id="petit-planet-canvas-wrap"></div>

    <!-- STEP 6: 『루미나 테라 : 소원의 세계수 (LUMINA TERRA)』 2단계 럭셔리 천구 엠블럼 인트로 -->
    <div id="pp-intro-overlay">
      <div id="pp-intro-white-splash">
        ${buildLuminaEmblemHtml(false)}
        <div class="lt-splash-brand">LUMINA TERRA</div>
        <div class="lt-splash-sub">WISH OF THE WORLD TREE</div>
      </div>

      <div class="pp-intro-hero-box">
        ${buildLuminaEmblemHtml(true)}
        <div class="pp-intro-badge">✨ LUMINA TERRA · OPEN-WORLD 3D NATURE SIM</div>
        <h1 class="pp-intro-title">루미나 테라 : 소원의 세계수</h1>
        <p class="pp-intro-sub">LUMINA TERRA : Wish of the World Tree · 340m 미개척 대자연 &amp; 12그루 세계수 공명</p>

        <div id="pp-intro-loader-card">
          <div class="pp-intro-load-row">
            <span id="pp-intro-load-txt">루미나 테라 3D 월드 &amp; GLB 에셋 로드 중...</span>
            <span id="pp-intro-load-pct">20%</span>
          </div>
          <div class="pp-intro-bar-bg"><div id="pp-intro-load-fill"></div></div>
        </div>

        <div id="pp-intro-btn-row" class="hidden">
          <button type="button" id="pp-btn-new-game" class="pp-intro-cta new-game">🌱 처음부터 시작 (0 골드 새 게임)</button>
          ${hadSave ? `<button type="button" id="pp-btn-continue-game" class="pp-intro-cta continue-game">▶️ 이어서 하기</button>` : ''}
        </div>
      </div>
    </div>

    <!-- STEP 5: 클린 레이어드 판타지 HUD (좌상단 1줄 상단바 + 슬림 임무 1줄 · 불필요한 원격 정제기 버튼 제거!) -->
    <div id="pp-hud-root">
      <!-- 좌상단: 1줄 상단바(💰 골드 | 🌿 Lv | 🛠️ DEV: OFF/ON) + 슬림 임무 가이드 1줄 -->
      <div id="pp-hud-top-left" class="pp-hud-top-left">
        <div class="pp-stat-row" style="flex-wrap:nowrap;">
          <div class="pp-stat-pill"><span class="emblem-pop">💰</span> <span id="pp-coin-val" class="gold-txt">0</span> G</div>
          <div class="pp-stat-pill"><span class="emblem-pop">🌿</span> Lv.<span id="pp-lv-val">1</span></div>
          <button type="button" id="pp-btn-dev-toggle" title="개발자 마스터 모드 (999,999G · 전 재료×99 · 전 도구 즉시 해금)">🛠️ DEV: OFF</button>
        </div>
        <div id="pp-mission-tracker" class="pp-mission-guide pp-interactive" title="메인 퀘스트 로드맵 보기">
          <span class="pp-mission-dot">⦿</span>
          <span id="pp-mission-txt">메인 임무 1 · [소원의 씨앗 심기]</span>
        </div>
      </div>

      <!-- 우상단: 이웃 마을 · 도감 · 가방 · 설정 (원격 정제기 버튼 제거, 마당 3D 정제기와 직접 상호작용!) -->
      <div id="pp-hud-top-right" class="pp-hud-top-right">
        <button type="button" id="pp-top-neighbors" class="pp-top-icon-btn" title="이웃 마을 구경가기">
          <span class="ico">🌐</span><span class="lbl">이웃 마을</span>
        </button>
        <button type="button" id="pp-top-gallery" class="pp-top-icon-btn" title="대자연 도감">
          <span class="ico">📖</span><span class="lbl">도감</span>
        </button>
        <button type="button" id="pp-top-bag" class="pp-top-icon-btn" title="채집·수확 가방">
          <span class="ico">🎒</span><span class="lbl" id="pp-bag-count-lbl">가방</span>
        </button>
        <button type="button" id="pp-top-settings" class="pp-top-icon-btn" title="설정 및 0원 리셋">
          <span class="ico">⚙️</span><span class="lbl">설정/리셋</span>
        </button>
      </div>

      <!-- 이웃 마을 방문 배너 -->
      <div id="pp-neighbor-visit-banner" class="hidden">
        <span id="pp-nv-label">🌊 카이의 다단 폭포 다랑논 마을 방문 중</span>
        <button type="button" id="pp-btn-cheer-village" class="pp-btn pp-btn-butter" style="padding:4px 11px;font-size:11.5px;">❤️ 응원 하트 & DNA 레시피</button>
        <button type="button" id="pp-btn-return-home" class="pp-btn pp-btn-sage" style="padding:4px 11px;font-size:11.5px;">🏡 내 마을 복귀</button>
      </div>

      <!-- 별지기 가이드 NPC '코코'(coco.glb) 프롤로그 내러티브 대화창 -->
      <div id="pp-coco-dialog" class="hidden">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
          <span style="background:linear-gradient(135deg,#F59E0B,#EAB308);color:#0F172A;font-size:11.5px;font-weight:900;padding:3px 11px;border-radius:999px;">✨ 별지기 가이드 · 코코 (Coco)</span>
          <span style="font-size:11px;color:#BAE6FD;">발밑 황금 화살표가 다음 목표를 안내해요</span>
        </div>
        <p style="margin:0 0 10px;font-size:13px;line-height:1.58;font-weight:700;color:#F8FAFC;">
          "여행자님, 340m 대자연 프론티어에 오신 걸 환영해요! 빛나는 <strong style="color:#2DD4BF;">별빛 고목가지</strong>와 <strong style="color:#F472B6;">천공 백합</strong>을 모아 중앙에 <strong style="color:#86EFAC;">소원의 씨앗</strong>을 심고, 남서쪽 해변 바닷물을 정제해 <strong style="color:#7DD3FC;">맑은 생명수</strong>로 12그루 위성 나무를 깨워보세요!"
        </p>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" id="pp-coco-start-btn" class="pp-btn pp-btn-sage" style="padding:7px 18px;font-size:12.5px;">🌱 대자연 개척 시작하기</button>
        </div>
      </div>

      <!-- 월드 타겟 마커 & 정밀 농사 플로팅 카드 -->
      <div id="pp-target-marker" class="hidden">
        <div class="pp-tm-ring"><div class="pp-tm-dot"></div></div>
        <div id="pp-interact-prompt">상호작용</div>
      </div>

      <div id="pp-crop-float-card" class="hidden">
        <div id="pp-crop-float-main">⏱ 1일 | <span class="mint-hl">벼 모종 / 작물</span> | 수확: 0/1</div>
        <div id="pp-crop-float-sub" class="seed-row">스마트 오토 스왑 · [T 정밀 농사 조감도]</div>
      </div>

      <!-- 중앙 소원의 씨앗 근접 플로팅 바 -->
      <div id="pp-wish-quick-bar" class="hidden">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <strong id="pp-wq-title" style="font-size:13px;color:#86EFAC;">🌱 빈 소원 화단</strong>
          <span id="pp-wq-exp" style="font-size:11.5px;color:#BAE6FD;">별빛가지·백합으로 씨앗 심기</span>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          <button type="button" id="pp-wq-water-btn" class="pp-btn pp-btn-sage" style="padding:5px 12px;font-size:12px;">🌱 씨앗 심기 / 💧 생명수 공급</button>
          <button type="button" id="pp-wq-dna-btn" class="pp-btn pp-btn-butter" style="padding:5px 12px;font-size:12px;">🧪 재료 아트카드 투입 (DNA 변이)</button>
        </div>
      </div>

      <!-- 4단계 건축 & 광물 유니크 변이 바 -->
      <div id="pp-build-infuse-bar" class="hidden">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong id="pp-bi-title" style="font-size:12.5px;color:#FDE047;">🏡 내 코티지 4단계 건축 공정</strong>
          <span id="pp-bi-edition" style="font-size:11px;color:#93C5FD;">일반 동화 코티지</span>
        </div>
        <div style="height:8px;background:rgba(255,255,255,0.18);border-radius:999px;overflow:hidden;">
          <div id="pp-bi-fill" style="width:0%;height:100%;background:linear-gradient(90deg,#FACC15,#22C55E);"></div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" id="pp-bi-hammer-btn" class="pp-btn pp-btn-butter" style="padding:4px 10px;font-size:11.5px;">🔨 망치질 증축 (+25%)</button>
          <button type="button" id="pp-bi-enter-btn" class="pp-btn pp-btn-sage" style="padding:4px 10px;font-size:11.5px;">🚪 실내 입장</button>
          <button type="button" class="pp-btn" data-quick-infuse="star_crystal" style="padding:4px 8px;font-size:11px;background:#E0F2FE;color:#0F172A;">🔮 크리스탈 온실</button>
          <button type="button" class="pp-btn" data-quick-infuse="moonstone" style="padding:4px 8px;font-size:11px;background:#EEF2FF;color:#0F172A;">🌙 오로라 달빛</button>
          <button type="button" class="pp-btn" data-quick-infuse="sun_amber" style="padding:4px 8px;font-size:11px;background:#FEF3C7;color:#0F172A;">☀️ 골든 로열</button>
        </div>
      </div>

      <!-- STEP 7: [📷 포토] 모드 전용 줌 슬라이더 컨트롤 바 ([🔍 - ───●─── +]) -->
      <div id="pp-photo-zoom-bar" class="hidden">
        <span style="font-size:12.5px;font-weight:900;color:#FEF08A;">📷 포토 줌</span>
        <button type="button" id="pp-photo-zoom-in" title="가깝게 줌인 (클로즈업)">−</button>
        <input type="range" id="pp-photo-zoom-slider" min="3" max="48" step="0.5" value="12" />
        <button type="button" id="pp-photo-zoom-out" title="멀리 줌아웃 (프론티어 전경)">+</button>
        <span id="pp-photo-zoom-val">12.0m</span>
        <button type="button" id="pp-photo-exit-btn" style="width:auto;padding:0 12px;border-radius:999px;font-size:11.5px;">✕ 종료</button>
      </div>

      <!-- 좌하단: 이동 조이스틱 + [📷 포토] · [🧭 나침반/정밀농사] -->
      <div id="pp-joystick-zone">
        <div id="pp-joy-base"><div id="pp-joy-knob"></div></div>
      </div>

      <div id="pp-play-bottom-bar" class="pp-hud-bottom-left">
        <button type="button" id="pp-btn-snap" class="pp-mini-pill-btn" title="포토 자유 줌 카메라 전환 (3m~48m)">📷 포토</button>
        <button type="button" id="pp-btn-compass" class="pp-mini-pill-btn" title="중앙 세계수 정렬 & 정밀 농사(T)">🧭 나침반 · 정밀농사(T)</button>
        <button type="button" id="pp-btn-zone-toggle" class="pp-mini-pill-btn hidden">🌿 초원으로 나가기</button>
      </div>

      <!-- 우하단: [👗 코디] · [🔨 꾸미기] + 스마트 액션/도구 링 (STEP 5: [⬆️ 점프] 버튼 100% 영구 삭제!) -->
      <div id="pp-right-cluster" class="pp-hud-bottom-right">
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end;margin-right:2px;">
          <div style="display:flex;gap:6px;">
            <button type="button" id="pp-btn-mini-wardrobe" class="pp-mini-pill-btn">👗 코디</button>
            <button type="button" id="pp-btn-decorate-open" class="pp-mini-pill-btn">🔨 꾸미기</button>
          </div>
        </div>
        <button type="button" id="pp-btn-radial-toggle" class="pp-tool-ring-btn" title="8방향 도구 링 (Tab)">
          <span class="tab-badge">Tab</span>
          <img id="pp-slot-tool-thumb" alt="도구" />
          <span class="lbl">도구링</span>
        </button>
        <button type="button" id="pp-main-action-btn" title="스마트 원클릭 액션 (E)">
          <img id="pp-main-action-thumb" alt="액션" />
          <span id="pp-main-action-label">맨손</span>
        </button>
      </div>

      <!-- 하단 슬림 글래스 독(Dock) -->
      <div id="pp-builder-dock" class="hidden">
        <div class="pp-bd-header">
          <div class="pp-bd-tabs" id="pp-bd-tabs"></div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" id="pp-bd-rot-btn" class="pp-btn" style="padding:4px 9px;font-size:11px;background:#E2E8F0;color:#0F172A;">🔄 90° 회전(R)</button>
            <button type="button" id="pp-bd-expand-btn" class="pp-btn" style="padding:4px 9px;font-size:11px;background:#DBEAFE;color:#0F172A;">📐 실내 확장</button>
            <button type="button" id="pp-bd-close-btn" class="pp-btn pp-btn-sage" style="padding:4px 12px;font-size:11.5px;">✔ 완료</button>
          </div>
        </div>
        <div id="pp-bd-subbar" style="margin-bottom:4px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;"></div>
        <div class="pp-bd-cards" id="pp-bd-cards"></div>
      </div>
    </div>

    <!-- 원형 3D 도구 링 오버레이 -->
    <div id="pp-radial-wheel-overlay">
      <div class="pp-radial-ring">${radialSlotsHtml}</div>
      <div id="pp-radial-center-pill">✋ 맨손 · 스마트 오토 스왑 지원</div>
    </div>

    <!-- STEP 5: 풀스크린 다크 블러 God-Ray 3D 도구 해금 쇼케이스 (흰색 박스 완전 제거!) -->
    <div id="pp-tool-unlock-modal" class="hidden">
      <div class="pp-godray-burst"></div>
      <div class="pp-unlock-showcase">
        <div class="pp-unlock-ribbon">✨ NEW 3D TOOL UNLOCKED · 새 3D 도구 해금 ✨</div>
        <canvas id="pp-tool-unlock-canvas" width="520" height="250"></canvas>
        <div id="pp-unlock-title">💧 3D 물뿌리개 & 🪓 3D 도끼 해금!</div>
        <div id="pp-unlock-desc">근처 대상에 다가가면 스마트 오토 스왑으로 자동 장착됩니다!</div>
        <button type="button" id="pp-btn-unlock-confirm" class="pp-btn pp-btn-butter" style="padding:12px 30px;font-size:15px;border-radius:999px;">✨ 장착하고 모험 계속하기</button>
      </div>
    </div>

    <!-- 서브앱 모달 -->
    <div id="pp-modal-subapp" class="pp-modal-backdrop hidden">
      <div class="pp-modal-panel">
        <div class="pp-modal-head">
          <span id="pp-subapp-title">정보</span>
          <button type="button" class="pp-btn" data-close-modal="pp-modal-subapp">✕ 닫기</button>
        </div>
        <div id="pp-subapp-body" class="pp-modal-body"></div>
      </div>
    </div>

    <div id="pp-modal-expand" class="pp-modal-backdrop hidden">
      <div class="pp-modal-panel">
        <div class="pp-modal-head">
          <span>📐 하우스 실내 공간 확장</span>
          <button type="button" class="pp-btn" data-close-modal="pp-modal-expand">✕ 닫기</button>
        </div>
        <div id="pp-expand-body" class="pp-modal-body"></div>
      </div>
    </div>

    <!-- STEP 6.1: 정면 3D 클로즈업 코디 스튜디오 (player.glb / player_tpose.glb 기반) -->
    <div id="pp-dressup-studio" class="hidden">
      <canvas id="pp-dressup-canvas"></canvas>
      <div class="pp-du-top-wrap">
        <div id="pp-du-cat-bar"></div>
      </div>
      <div class="pp-du-left-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong id="pp-du-cat-title" style="font-size:13px;color:#0F172A;">💇 헤어</strong>
          <span style="font-size:10.5px;color:#64748B;">드래그 360° 회전</span>
        </div>
        <div id="pp-du-thumb-grid" class="pp-du-thumb-grid"></div>
      </div>
      <div class="pp-du-right-panel">
        <div style="font-size:12.5px;font-weight:900;">🎨 실시간 3D 투톤 염색</div>
        <div class="pp-du-dye-tabs">
          <button type="button" id="pp-du-tab-c1" class="pp-du-dye-tab active"><span id="pp-du-dot-c1" class="pp-du-dye-dot"></span>🎨 1 메인</button>
          <button type="button" id="pp-du-tab-c2" class="pp-du-dye-tab"><span id="pp-du-dot-c2" class="pp-du-dye-dot"></span>🎨 2 투톤</button>
        </div>
        <div id="pp-du-swatch-grid" class="pp-du-swatch-grid"></div>
        <div class="pp-du-ombre-preview">
          <span>현재 부위 투톤 그라데이션</span>
          <div id="pp-du-ombre-bar" class="pp-du-ombre-bar"></div>
        </div>
      </div>
      <div class="pp-du-bottom-bar">
        <button type="button" id="pp-du-btn-wave" class="pp-du-ctrl-pill">👋 인사 포즈</button>
        <button type="button" id="pp-du-btn-front" class="pp-du-ctrl-pill">🔄 정면 리셋</button>
        <button type="button" id="pp-du-btn-done" class="pp-du-save-btn">✨ 코디 완료 & 초원 복귀</button>
      </div>
    </div>

    <div id="pp-toast"></div>
  `;
}

// ==================== Three.js 초기화 & PBR 대자연 라이팅 ====================
function initThree() {
  const wrap = document.getElementById('petit-planet-canvas-wrap');
  const vp = getLogicalViewport();

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x98D2F5, 0.0022);

  camera = new THREE.PerspectiveCamera(50, vp.width / Math.max(1, vp.height), 0.15, 950);
  camera.position.set(0, 2.1, 11.2);

  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const glCtx = renderer.getContext();
  const dbgExt = glCtx.getExtension('WEBGL_debug_renderer_info');
  const renStr = dbgExt ? String(glCtx.getParameter(dbgExt.UNMASKED_RENDERER_WEBGL) || '') : '';
  const isSwiftShader = /swiftshader|llvmpipe|software/i.test(renStr);

  renderer.setPixelRatio(isSwiftShader ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(vp.width, vp.height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  wrap.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.HemisphereLight(0x2575FC, 0x1E5631, 2.1));
  scene.environment = pmrem.fromScene(envScene).texture;
  pmrem.dispose();

  // STEP 1: 리얼 3D 볼류메트릭 스카이 돔(450m) + 40개 다층 입체 구름 군집 + 태양 God-Ray + 활공 새 18마리!
  skyDomeMesh = buildVolumetricSkyDome();
  scene.add(skyDomeMesh);

  scene.add(new THREE.AmbientLight(0xFFFFFF, 0.22));

  hemiLight = new THREE.HemisphereLight(0x74B9FF, 0x183A22, 0.68);
  hemiLight.position.set(0, 48, 0);
  scene.add(hemiLight);

  sunLight = new THREE.DirectionalLight(0xFFF8EA, 2.35);
  sunLight.position.set(34, 52, 28);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 175;
  const d = 52;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  rimLight = new THREE.DirectionalLight(0x94D2FF, 0.85);
  rimLight.position.set(-26, 20, -28);
  scene.add(rimLight);

  const pCnt = 160;
  const pArr = new Float32Array(pCnt * 3);
  for (let i = 0; i < pCnt; i++) {
    pArr[i * 3] = (Math.random() - 0.5) * 140;
    pArr[i * 3 + 1] = 0.8 + Math.random() * 14.0;
    pArr[i * 3 + 2] = (Math.random() - 0.5) * 140;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
  stardustPoints = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.34,
      map: getStardustGlowTexture(),
      color: 0xFFFBEB,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  scene.add(stardustPoints);

  mintTargetFrame = buildMintTargetGridFrame(2.62);
  mintTargetFrame.visible = false;
  scene.add(mintTargetFrame);

  // STEP 4: 반경 2.2m 이내 가장 가까운 단 1개의 채집 대상에만 띄우는 얇은 황금 포커스 링!
  proximityFocusRing = buildProximityFocusRingMesh();
  scene.add(proximityFocusRing);

  // STEP 6: 발밑 3D 황금 퀘스트 내비게이션 링 + 은은한 목표 마커
  underfootGuideRing = buildUnderfootGuideRingMesh();
  scene.add(underfootGuideRing);

  skyBeaconMesh = buildSkyBeaconMesh();
  scene.add(skyBeaconMesh);

  if (!isSwiftShader) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(vp.width, vp.height), 0.15, 0.35, 0.90);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  window.addEventListener('resize', onResize);

  rebuildWorld();
  refreshAvatarVisuals();
  applyAtmosphere();
}

function onResize() {
  if (!renderer || !camera) return;
  const vp = getLogicalViewport();
  camera.aspect = vp.width / Math.max(1, vp.height);
  camera.updateProjectionMatrix();
  renderer.setSize(vp.width, vp.height);
  if (composer) composer.setSize(vp.width, vp.height);
  if (dressupStudio?.open) {
    dressupStudio.camera.aspect = vp.width / Math.max(1, vp.height);
    dressupStudio.camera.updateProjectionMatrix();
    dressupStudio.renderer.setSize(vp.width, vp.height);
  }
}

function applyAtmosphere() {
  if (!scene || !skyDomeMesh) return;
  const originCfg = PLANET_ORIGINS.find((o) => o.id === state.planetOrigin) || PLANET_ORIGINS[0];
  if (skyDomeMesh.userData?.skyUniforms) {
    skyDomeMesh.userData.skyUniforms.uZenithCol.value.set(originCfg.skyDay || '#1E68D8');
    skyDomeMesh.userData.skyUniforms.uMidSkyCol.value.set('#5FA8D3');
    skyDomeMesh.userData.skyUniforms.uHorizonCol.value.set('#E3F6FF');
  }
  scene.fog = new THREE.FogExp2(new THREE.Color(originCfg.fogDay || '#98D2F5'), 0.0022);
}

// ==================== STEP 1: RigidBodyPhysicsEngine (전수 강체 충돌체 등록 + 4단계 서브스테핑 + MTV 슬라이딩) ====================
function rebuildAllSceneColliders() {
  cylinderColliders.length = 0;
  aabbColliders.length = 0;
  buildingFadeTargets.length = 0;

  if (state.currentZone !== 'planet') return;

  const registerAABB = (mesh, padXZ = 0.16, isFadeBuilding = false, kind = 'building') => {
    if (!mesh) return;
    mesh.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(mesh);
    if (box.isEmpty()) return;
    // 집 지붕 처마보다 실제 벽면/기초에 맞게 XZ를 살짝 정교화하고 최소 반경 보장
    const cx = (box.min.x + box.max.x) * 0.5;
    const cz = (box.min.z + box.max.z) * 0.5;
    const halfX = Math.max(0.55, (box.max.x - box.min.x) * (isFadeBuilding ? 0.42 : 0.48) + padXZ);
    const halfZ = Math.max(0.55, (box.max.z - box.min.z) * (isFadeBuilding ? 0.42 : 0.48) + padXZ);
    aabbColliders.push({
      minX: cx - halfX,
      maxX: cx + halfX,
      minZ: cz - halfZ,
      maxZ: cz + halfZ,
      kind
    });
    if (isFadeBuilding) buildingFadeTargets.push(mesh);
  };

  // 1) 🏡 건물(house.glb) & 마당 설비(모래·숯 정제기 / 출하 상자) 강체 AABB
  registerAABB(cabinHouseMesh, 0.25, true, 'house');
  registerAABB(purifierMesh, 0.12, false, 'purifier');
  registerAABB(shippingBoxMesh, 0.12, false, 'shipping_box');

  // 2) 🌳 중앙 세계수 화단 (원기둥 반경 r = 2.6m)
  if (worldTreeMesh) {
    cylinderColliders.push({ x: 0, z: 0, r: 2.6, kind: 'world_tree' });
  }

  // 3) ✨ 별지기 가이드 코코 (원기둥 r = 0.55m)
  if (cocoGuideMesh) {
    cylinderColliders.push({ x: COCO_GUIDE_POS.x, z: COCO_GUIDE_POS.z, r: 0.55, kind: 'npc' });
  }

  // 4) 🌲 모든 거목(tree.glb · 과실수 · 유저가 심은 나무): 잎 그늘 진입 가능, 기둥 원기둥(r = 0.72m) 통과 절대 불가!
  for (const tr of treeEntities) {
    if (tr.variant === 'flower_bush') continue;
    tr.mesh?.updateMatrixWorld(true);
    const wp = new THREE.Vector3();
    tr.mesh?.getWorldPosition(wp);
    cylinderColliders.push({ x: wp.x || tr.x, z: wp.z || tr.z, r: 0.72, kind: 'tree_trunk' });
  }

  // 5) 🌈 중앙 세계수 주변 12그루 위성 공명 나무 기둥 (원기둥 r = 0.78m)
  for (const st of satelliteTrees) {
    st.mesh?.updateMatrixWorld(true);
    const wp = new THREE.Vector3();
    st.mesh?.getWorldPosition(wp);
    cylinderColliders.push({ x: wp.x || st.x, z: wp.z || st.z, r: 0.78, kind: 'satellite_trunk' });
  }

  // 6) 🪨 광맥 바위 · 미개척 고대 이끼바위 · 고목 그루터기 (원기둥 r = 0.85m ~ 1.15m)
  for (const n of resourceNodes) {
    if (n.kind === 'mineral_vein') {
      cylinderColliders.push({ x: n.x, z: n.z, r: 0.95, kind: 'mineral_rock' });
    } else if (n.kind === 'frontier_clearable') {
      if (n.clearKind === 'moss_boulder') {
        cylinderColliders.push({ x: n.x, z: n.z, r: 1.15, kind: 'moss_boulder' });
      } else if (n.clearKind === 'ancient_stump') {
        cylinderColliders.push({ x: n.x, z: n.z, r: 0.82, kind: 'ancient_stump' });
      }
    }
  }

  // 7) 🪑 유저가 배치한 야외 건물·조형물·가구 강체 충돌체
  for (const [, pm] of placedMeshes.entries()) {
    const cat = FURNITURE_CATALOG.find((c) => c.id === pm.userData?.catalogId);
    if (!cat) continue;
    const isHouse = Boolean(cat.isHouseScale || cat.requires4StageBuild);
    registerAABB(pm, isHouse ? 0.25 : 0.08, isHouse, 'placed_structure');
  }
}

const rebuildBuildingColliders = rebuildAllSceneColliders;

// STEP 1.2: 4단계 물리 서브스테핑(4x Sub-stepping) + 원-원 접선 슬라이딩 + 원-박스 벽면 슬라이딩 + 수면 장벽!
function isWaterBlockedAt(wx, wz) {
  if (state.currentZone !== 'planet') return false;
  // 남서쪽 깊은 바다 수면 진입 차단 (해변 얕은 물가까지만 허용)
  if (wz > 66 && wx < 60) return true;
  const g = worldToGrid(wx, wz);
  if (!g) return false;
  const cell = state.terrain[g.gz]?.[g.gx];
  if (cell?.water && cell.decal !== 'wood_bridge') {
    return true;
  }
  return false;
}

function resolveRigidBodyMTV(px, pz) {
  let x = px;
  let z = pz;
  const pr = PLAYER_COLLISION_RADIUS;

  // 1) 원-원 충돌 (캐릭터 vs 모든 나무 기둥 · 바위 · 세계수 화단) ➔ 부드러운 접선 슬라이딩(Tangential Sliding)
  for (let i = 0; i < cylinderColliders.length; i++) {
    const c = cylinderColliders[i];
    const dx = x - c.x;
    const dz = z - c.z;
    const minD = pr + c.r;
    const distSq = dx * dx + dz * dz;
    if (distSq < minD * minD) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const overlap = minD - dist;
        x += (dx / dist) * overlap;
        z += (dz / dist) * overlap;
      } else {
        z += minD;
      }
    }
  }

  // 2) 원-박스(AABB) 충돌 (캐릭터 vs 건물 · 정제기 · 출하 상자 · 구조물) ➔ 정밀 벽면 슬라이딩(Wall-Sliding)
  for (let i = 0; i < aabbColliders.length; i++) {
    const b = aabbColliders[i];
    const clampedX = Math.max(b.minX, Math.min(x, b.maxX));
    const clampedZ = Math.max(b.minZ, Math.min(z, b.maxZ));
    const dx = x - clampedX;
    const dz = z - clampedZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < pr * pr) {
      if (distSq > 0.00001) {
        const dist = Math.sqrt(distSq);
        const overlap = pr - dist;
        x += (dx / dist) * overlap;
        z += (dz / dist) * overlap;
      } else {
        // 중심이 박스 내부에 겹쳤다면 가장 가까운 외벽 방향으로 즉시 탈출!
        const dl = Math.abs(x - b.minX);
        const dr = Math.abs(b.maxX - x);
        const dt = Math.abs(z - b.minZ);
        const db = Math.abs(b.maxZ - z);
        const m = Math.min(dl, dr, dt, db);
        if (m === db) z = b.maxZ + pr;
        else if (m === dt) z = b.minZ - pr;
        else if (m === dr) x = b.maxX + pr;
        else x = b.minX - pr;
      }
    }
  }

  return { x, z };
}

function resolvePlayerMovementWithSubstepping(moveX, moveZ, speed, dt) {
  const boundLimit = state.currentZone === 'indoor' ? 4.6 : WORLD_HALF_EXTENT;
  const stepX = (moveX * speed * dt) / PHYSICS_SUB_STEPS;
  const stepZ = (moveZ * speed * dt) / PHYSICS_SUB_STEPS;

  let curX = player.pos.x;
  let curZ = player.pos.z;

  for (let s = 0; s < PHYSICS_SUB_STEPS; s++) {
    const candX = THREE.MathUtils.clamp(curX + stepX, -boundLimit, boundLimit);
    const candZ = THREE.MathUtils.clamp(curZ + stepZ, -boundLimit, boundLimit);

    let nextX = candX;
    let nextZ = candZ;

    if (state.currentZone === 'planet') {
      // 수면/절벽 단차 장벽 검사 (X/Z 분리 허용으로 물가에서 자연스럽게 미끄러짐!)
      const curG = worldToGrid(curX, curZ);
      const curCell = curG ? state.terrain[curG.gz]?.[curG.gx] : null;
      const canEnterTerrain = (tx, tz) => {
        if (isWaterBlockedAt(tx, tz)) return false;
        const ng = worldToGrid(tx, tz);
        if (ng && curCell) {
          const nc = state.terrain[ng.gz]?.[ng.gx];
          if (nc && !nc.water && (nc.h - (curCell.h || 0)) >= 2) return false;
        }
        return true;
      };
      if (!canEnterTerrain(nextX, curZ)) nextX = curX;
      if (!canEnterTerrain(nextX, nextZ)) nextZ = curZ;

      // 2회 반복 MTV 보정으로 모서리/이중 나무 끼임 0% 차단!
      let res = resolveRigidBodyMTV(nextX, nextZ);
      res = resolveRigidBodyMTV(res.x, res.z);
      if (!isWaterBlockedAt(res.x, res.z)) {
        curX = THREE.MathUtils.clamp(res.x, -boundLimit, boundLimit);
        curZ = THREE.MathUtils.clamp(res.z, -boundLimit, boundLimit);
      }
    } else {
      curX = nextX;
      curZ = nextZ;
    }
  }

  player.pos.x = curX;
  player.pos.z = curZ;
}

function ensurePlayerSafeFromBuildings() {
  if (state.currentZone !== 'planet') return;
  // 스폰 시 건물/나무와 겹치면 앞마당(+Z +5m)으로 안전 이동!
  for (const b of aabbColliders) {
    if (player.pos.x >= b.minX - 0.5 && player.pos.x <= b.maxX + 0.5 && player.pos.z >= b.minZ - 0.5 && player.pos.z <= b.maxZ + 0.5) {
      player.pos.z = b.maxZ + 4.8;
    }
  }
  const res = resolveRigidBodyMTV(player.pos.x, player.pos.z);
  player.pos.x = res.x;
  player.pos.z = res.z;
  player.pos.y = getTerrainHeightWorld(player.pos.x, player.pos.z);
}

// ==================== 월드 빌드 (자연 서식지 채집물 · 나무 위 열매 · 마당 설비 · 전수 강체 물리 등록) ====================
function clearWorldEntities() {
  if (worldGroup) {
    scene.remove(worldGroup);
    worldGroup = null;
  }
  cropMeshes.clear();
  placedMeshes.clear();
  treeEntities.length = 0;
  satelliteTrees.length = 0;
  resourceNodes.length = 0;
  droppedFruits.length = 0;
  fishEntities.length = 0;
  cylinderColliders.length = 0;
  aabbColliders.length = 0;
  buildingFadeTargets.length = 0;
  planetRefs = null;
  indoorRefs = null;
  worldTreeMesh = null;
  cocoGuideMesh = null;
  shippingBoxMesh = null;
  purifierMesh = null;
  cabinHouseMesh = null;
}

function rebuildWorld() {
  if (!scene) return;
  clearWorldEntities();
  worldGroup = new THREE.Group();
  scene.add(worldGroup);

  if (state.currentZone === 'indoor') {
    const stg = SPACE_STAGES.find((s) => s.id === state.stageId) || SPACE_STAGES[0];
    indoorRefs = buildIndoorRoomMesh(stg);
    worldGroup.add(indoorRefs.root);
    for (const it of state.indoorPlaced) mountPlacedEntry(it);
    player.pos.set(0, 0, stg.depth * 0.3);
    document.getElementById('pp-btn-zone-toggle')?.classList.remove('hidden');
    return;
  }

  document.getElementById('pp-btn-zone-toggle')?.classList.add('hidden');

  const seasonCfg = SEASONS.find((s) => s.id === state.season) || SEASONS[0];
  let envColors = PLANET_ORIGINS.find((o) => o.id === state.planetOrigin) || PLANET_ORIGINS[0];
  let activeWt = state.worldTree;
  let activeHouseEdition = state.cottageBuild?.infusedMineral || null;
  let activeHouseUpgraded = Boolean(state.cottageBuild?.upgraded || state.builtNewCottage);

  if (state.visitingVillageId) {
    const nv = NEIGHBOR_VILLAGES.find((v) => v.id === state.visitingVillageId);
    if (nv) {
      envColors = { groundHex: nv.groundHex, cliffHex: nv.cliffHex, waterHex: nv.waterHex };
      activeWt = nv.worldTree;
      activeHouseEdition = nv.houseEdition;
      activeHouseUpgraded = true;
    }
  }

  // 1) 340m × 340m Multi-Layer PBR 대자연 오픈필드 + 4대 미개척 프론티어 + 물리 젖힘 풀잎
  planetRefs = buildPlanetTerrainMesh(state.terrain, envColors, seasonCfg);
  worldGroup.add(planetRefs.root);

  // 2) 중앙 소원의 세계수(world_tree.glb) — 레이저 제거, 햇살 먼지 입자 적용!
  worldTreeMesh = buildCustomWorldTreeMesh(activeWt);
  worldTreeMesh.position.set(0, getTerrainHeightWorld(0, 0), 0);
  worldGroup.add(worldTreeMesh);

  // 2.5) 중앙 세계수 주변 12그루 위성 나무 생태계 공명 (5대 수형 + 5대 색상!)
  const wtLv = activeWt?.level || 0;
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + 0.18;
    const rad = i % 2 === 0 ? 19.5 : 24.5;
    const sx = Math.cos(ang) * rad;
    const sz = Math.sin(ang) * rad;
    if (Math.hypot(sx - STARTER_CABIN_POS.x, sz - STARTER_CABIN_POS.z) < 7.5) continue;
    const styleSpec = SATELLITE_TREE_STYLES[i % SATELLITE_TREE_STYLES.length];
    const satMesh = buildSatelliteResonanceTreeMesh(i, styleSpec.key, styleSpec.hex, styleSpec.accentHex, wtLv);
    const sy = getTerrainHeightWorld(sx, sz);
    satMesh.position.set(sx, sy, sz);
    satMesh.rotation.y = ang + 1.2;
    worldGroup.add(satMesh);
    satelliteTrees.push({ index: i, mesh: satMesh, x: sx, z: sz, styleSpec, baseScale: satMesh.scale.x });
  }

  // 3) 중앙 화단 옆 별지기 가이드 NPC 코코(coco.glb)
  cocoGuideMesh = buildCocoGuideMesh();
  cocoGuideMesh.position.set(COCO_GUIDE_POS.x, getTerrainHeightWorld(COCO_GUIDE_POS.x, COCO_GUIDE_POS.z), COCO_GUIDE_POS.z);
  cocoGuideMesh.rotation.y = -0.45;
  worldGroup.add(cocoGuideMesh);

  // 4) STEP 3.2: 내 오두막(house.glb) 옆 작업 마당에 정갈하게 배치된 출하 상자 & 모래·숯 정제기!
  shippingBoxMesh = buildShippingBoxMesh();
  shippingBoxMesh.position.set(SHIPPING_BOX_POS.x, getTerrainHeightWorld(SHIPPING_BOX_POS.x, SHIPPING_BOX_POS.z), SHIPPING_BOX_POS.z);
  shippingBoxMesh.rotation.y = 0.42;
  worldGroup.add(shippingBoxMesh);

  purifierMesh = buildWaterPurifierMesh();
  purifierMesh.position.set(PURIFIER_POS.x, getTerrainHeightWorld(PURIFIER_POS.x, PURIFIER_POS.z), PURIFIER_POS.z);
  purifierMesh.rotation.y = 0.55;
  worldGroup.add(purifierMesh);

  // 5) 초기 오두막 / 4단계 증축 공사 / 완공 코티지(house.glb)
  const hx = STARTER_CABIN_POS.x;
  const hz = STARTER_CABIN_POS.z;
  const hy = getTerrainHeightWorld(hx, hz);
  if (activeHouseUpgraded) {
    cabinHouseMesh = buildHouseConstructionMesh({ progress: 100, completed: true, infusedMineral: activeHouseEdition });
  } else if ((state.cottageBuild?.progress || 0) > 0 && !state.visitingVillageId) {
    cabinHouseMesh = buildHouseConstructionMesh(state.cottageBuild);
  } else {
    cabinHouseMesh = buildHumbleStarterCabinMesh(activeHouseEdition);
  }
  cabinHouseMesh.position.set(hx, hy, hz);
  cabinHouseMesh.rotation.y = 0.22;
  worldGroup.add(cabinHouseMesh);
  planetRefs.buildingMeshes.push(cabinHouseMesh);

  // 6) 물 고인 3D 밭고랑 + crop.glb
  for (const plot of state.cropPlots) {
    mountCropPlot(plot);
  }

  // 7) 풍성한 대자연 거목(tree.glb) — STEP 3: 악마의 열매 4종은 반드시 이 거목들의 수관 위에만 매달림!
  for (const tr of state.plantedTrees) {
    mountTreeEntity(tr, seasonCfg);
  }

  // 8) STEP 3.2: 상식적인 자연 서식지 배치 (바닥 열매 스폰 100% 금지 · 중앙 화단 원형 몰아넣기 금지!)
  // ① 나뭇가지(별빛 고목가지): 오직 큰 나무 밑동 그늘 주변에만 자연스럽게 떨어져 있음!
  const treeShadeSeeds = treeEntities.slice(0, 7);
  treeShadeSeeds.forEach((tr, i) => {
    const ang = (i * 1.9) + 0.6;
    const tx = tr.x + Math.cos(ang) * 2.35;
    const tz = tr.z + Math.sin(ang) * 2.35;
    const id = `twig_${i}`;
    const m = buildTwigNodeMesh(id);
    m.position.set(tx, getTerrainHeightWorld(tx, tz), tz);
    m.rotation.y = i * 1.1;
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'twig_spot', mesh: m, x: tx, z: tz });
  });

  // ② 들꽃(천공의 오로라 백합): 양지바른 초원 풀밭 & 시냇가 강변에만 자생!
  const flowerCoords = [[12.4, -1.8], [13.2, 4.4], [11.8, 12.6], [-4.5, 13.5], [4.6, 14.2], [48.0, -12.0], [-42.0, 12.0]];
  flowerCoords.forEach(([fx, fz], i) => {
    const id = `wflower_${i}`;
    const m = buildWildflowerNodeMesh(id);
    m.position.set(fx, getTerrainHeightWorld(fx, fz), fz);
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'wildflower_spot', mesh: m, x: fx, z: fz });
  });

  // ③ 남서쪽 해변 바닷물 채집 스팟
  const seawaterCoords = [[-6.5, 22.8], [2.4, 23.0], [-22.0, 46.0], [-48.0, 56.0], [12.0, 48.0]];
  seawaterCoords.forEach(([sx, sz], i) => {
    const id = `seawater_${i}`;
    const m = buildSeawaterSpotMesh(id);
    m.position.set(sx, getTerrainHeightWorld(sx, sz), sz);
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'seawater_spot', mesh: m, x: sx, z: sz });
  });

  // ④ 희귀 광맥: 오직 북쪽·동서쪽 언덕 절벽 밑에만 분포!
  const veinSpecs = [
    { x: -15.5, z: -20.5, type: 'star_crystal' },
    { x: 0.0, z: -21.8, type: 'moonstone' },
    { x: 15.2, z: -20.5, type: 'sun_amber' },
    { x: -23.0, z: -8.5, type: 'star_crystal' },
    { x: 23.5, z: -7.5, type: 'moonstone' },
    { x: 23.2, z: 4.5, type: 'sun_amber' },
    { x: -18.0, z: -64.0, type: 'star_crystal' },
    { x: 28.0, z: -72.0, type: 'sun_amber' },
    { x: -68.0, z: -8.0, type: 'moonstone' }
  ];
  veinSpecs.forEach((v, i) => {
    const id = `vein_${i}`;
    const m = buildMineralVeinMesh(id, v.type);
    m.position.set(v.x, getTerrainHeightWorld(v.x, v.z), v.z);
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'mineral_vein', mineralType: v.type, mesh: m, x: v.x, z: v.z });
  });

  // ⑤ 4대 미개척 프론티어 개척 가능 장애물
  const clearedSet = new Set(state.clearedFrontierIds || []);
  const frontierSeeds = [
    { id: 'fr_e1', x: 46, z: -10, kind: 'silvergrass_clump' },
    { id: 'fr_e2', x: 56, z: 4, kind: 'silvergrass_clump' },
    { id: 'fr_e3', x: 64, z: -18, kind: 'wild_bush' },
    { id: 'fr_e4', x: 74, z: 16, kind: 'silvergrass_clump' },
    { id: 'fr_e5', x: 86, z: -6, kind: 'ancient_stump' },
    { id: 'fr_e6', x: 98, z: 22, kind: 'silvergrass_clump' },
    { id: 'fr_e7', x: 112, z: -24, kind: 'wild_bush' },
    { id: 'fr_e8', x: 50, z: 26, kind: 'silvergrass_clump' },
    { id: 'fr_n1', x: -24, z: -48, kind: 'moss_boulder' },
    { id: 'fr_n2', x: 8, z: -52, kind: 'wild_bush' },
    { id: 'fr_n3', x: 34, z: -60, kind: 'moss_boulder' },
    { id: 'fr_n4', x: -46, z: -68, kind: 'ancient_stump' },
    { id: 'fr_n5', x: 0, z: -84, kind: 'moss_boulder' },
    { id: 'fr_n6', x: 52, z: -88, kind: 'wild_bush' },
    { id: 'fr_s1', x: -34, z: 48, kind: 'moss_boulder' },
    { id: 'fr_s2', x: -64, z: 62, kind: 'moss_boulder' },
    { id: 'fr_s3', x: -12, z: 54, kind: 'wild_bush' },
    { id: 'fr_s4', x: 26, z: 52, kind: 'silvergrass_clump' },
    { id: 'fr_w1', x: -46, z: -12, kind: 'ancient_stump' },
    { id: 'fr_w2', x: -56, z: 14, kind: 'moss_boulder' },
    { id: 'fr_w3', x: -68, z: -28, kind: 'ancient_stump' },
    { id: 'fr_w4', x: -82, z: 6, kind: 'wild_bush' },
    { id: 'fr_w5', x: -94, z: -18, kind: 'moss_boulder' },
    { id: 'fr_w6', x: -72, z: 28, kind: 'ancient_stump' }
  ];
  for (const fr of frontierSeeds) {
    if (clearedSet.has(fr.id)) continue;
    const m = buildFrontierClearableMesh(fr.id, fr.kind);
    m.position.set(fr.x, getTerrainHeightWorld(fr.x, fr.z), fr.z);
    worldGroup.add(m);
    resourceNodes.push({ id: fr.id, kind: 'frontier_clearable', clearKind: fr.kind, mesh: m, x: fr.x, z: fr.z });
  }

  const fishCoords = [[-11.5, 25.0], [-4.8, 25.6], [1.8, 25.2], [8.5, 25.8], [15.5, 25.0], [-32.0, 68.0], [-14.0, 74.0]];
  fishCoords.forEach(([fx, fz], i) => {
    const id = `fish_${i}`;
    const m = buildFishShadowMesh(id);
    const wy = getCurvedDomeOffset(fx, fz) - 0.18;
    m.position.set(fx, wy, fz);
    worldGroup.add(m);
    fishEntities.push({ id, mesh: m, baseX: fx, baseZ: fz, baseY: wy, phase: i * 1.3 });
  });

  for (const it of state.planetPlaced) {
    mountPlacedEntry(it);
  }

  // STEP 1: 월드 내 모든 나무·바위·설비·건물 강체 충돌체 100% 전수 등록 & 스폰 안전 체크!
  rebuildAllSceneColliders();
  ensurePlayerSafeFromBuildings();
}

function mountCropPlot(plot) {
  if (!worldGroup || state.currentZone !== 'planet') return;
  const old = cropMeshes.get(plot.id);
  if (old) worldGroup.remove(old);
  const m = buildCropPlotMesh(plot);
  m.position.set(plot.x, getTerrainHeightWorld(plot.x, plot.z), plot.z);
  worldGroup.add(m);
  cropMeshes.set(plot.id, m);
}

function mountTreeEntity(trData, seasonCfg = SEASONS[0]) {
  if (!worldGroup || state.currentZone !== 'planet') return;
  const by = getTerrainHeightWorld(trData.x, trData.z);
  const m = buildLushGiantTreeMesh(trData.id, trData.variant || 'oak', seasonCfg);
  m.position.set(trData.x, by, trData.z);
  worldGroup.add(m);
  treeEntities.push({
    id: trData.id,
    variant: trData.variant || 'oak',
    mesh: m,
    x: trData.x,
    z: trData.z,
    baseY: by,
    fruitCount: 3,
    shakeTimer: 0,
    shakeDir: 1,
    respawnTimer: 0
  });
}

function mountPlacedEntry(entry) {
  if (!worldGroup) return null;
  const old = placedMeshes.get(entry.uid);
  if (old) worldGroup.remove(old);

  const cat = FURNITURE_CATALOG.find((x) => x.id === entry.catalogId);
  if (!cat) return null;

  const prog = entry.buildProgress ?? 100;
  const mesh = buildFurnitureMesh(cat, entry.edition || null, prog);
  const py = state.currentZone === 'planet'
    ? getTerrainHeightWorld(entry.pos[0], entry.pos[2])
    : (entry.pos[1] || 0);
  mesh.position.set(entry.pos[0], py, entry.pos[2]);
  mesh.rotation.y = entry.rotY || 0;
  mesh.userData.placedUid = entry.uid;
  mesh.userData.catalogId = entry.catalogId;
  worldGroup.add(mesh);
  placedMeshes.set(entry.uid, mesh);
  return mesh;
}

function refreshAvatarVisuals() {
  if (!scene) return;
  if (worldAvatarMesh) scene.remove(worldAvatarMesh);
  state.avatar = normalizeAvatarState(state.avatar);
  worldAvatarMesh = buildAvatarMesh(state.avatar, false);
  worldAvatarMesh.position.copy(player.pos);
  worldAvatarMesh.rotation.y = player.facingYaw;
  scene.add(worldAvatarMesh);

  if (dressupStudio?.scene) {
    if (dressupStudio.mesh) dressupStudio.scene.remove(dressupStudio.mesh);
    dressupStudio.mesh = buildPetitPlanetStylizedAvatar(state.avatar, 1.0, false, true);
    dressupStudio.mesh.rotation.y = dressupStudio.yaw || 0;
    dressupStudio.scene.add(dressupStudio.mesh);
  }
}

// ==================== 3D 파티클 (흙먼지 · 노란 씨앗 · 물줄기 · 금화 분수 · 스파크) ====================
function triggerPlayerAction(type, duration = 0.78) {
  player.actionType = type;
  player.actionDuration = duration;
  player.actionElapsed = 0;
}

function spawnBurst(pos, hex = '#4ADE80') {
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 8, 8),
      new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 1 })
    );
    m.position.set(pos.x, pos.y + 0.6, pos.z);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 3.0, 1.6 + Math.random() * 1.8, (Math.random() - 0.5) * 3.0),
      gravity: 5.5,
      life: 0.78
    });
  }
}

function spawnGoldCoinParticles(pos) {
  const coinGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.035, 14);
  const coinMat = new THREE.MeshStandardMaterial({ color: '#FACC15', emissive: '#CA8A04', emissiveIntensity: 0.45, roughness: 0.22, metalness: 0.85 });
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(coinGeo, coinMat);
    m.position.set(pos.x, pos.y + 1.1, pos.z);
    m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 3.6, 3.2 + Math.random() * 2.2, (Math.random() - 0.5) * 3.6),
      gravity: 7.5,
      spin: 9.0,
      life: 1.05
    });
  }
}

function spawnSoilParticles(pos) {
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.085, 0),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#5C3A21' : '#8C6239', roughness: 0.9, transparent: true, opacity: 0.95 })
    );
    m.position.set(pos.x + (Math.random() - 0.5) * 0.6, pos.y + 0.25, pos.z + (Math.random() - 0.5) * 0.6);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 2.5, 1.9 + Math.random() * 1.5, (Math.random() - 0.5) * 2.5),
      gravity: 7.2,
      life: 0.85
    });
  }
}

function spawnSeedArcParticles(fromPos, toPos) {
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      new THREE.MeshStandardMaterial({ color: '#FACC15', emissive: '#CA8A04', emissiveIntensity: 0.4, transparent: true, opacity: 1 })
    );
    m.position.set(fromPos.x, fromPos.y + 0.9, fromPos.z);
    scene.add(m);
    const dx = (toPos.x - fromPos.x) + (Math.random() - 0.5) * 0.6;
    const dz = (toPos.z - fromPos.z) + (Math.random() - 0.5) * 0.6;
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(dx * 1.4, 2.4 + Math.random() * 0.8, dz * 1.4),
      gravity: 6.8,
      life: 0.80
    });
  }
}

// STEP 7: 화려한 물주기 VFX (180개 아치형 물방울 + 동심원 바닥 물결 링 + 반투명 3D 무지개 아치 + 나선 성장 오라!)
const sharedWaterDropGeo = new THREE.SphereGeometry(0.052, 6, 6);
const sharedWaterDropMat = new THREE.MeshPhysicalMaterial({
  color: '#7DD3FC',
  emissive: '#0284C7',
  emissiveIntensity: 0.45,
  roughness: 0.06,
  clearcoat: 1.0,
  transparent: true,
  opacity: 0.90
});

function spawnWaterStreamParticles(fromPos, toPos) {
  const dir = new THREE.Vector3(toPos.x - fromPos.x, 0, toPos.z - fromPos.z);
  const dist = Math.max(1.2, dir.length());
  if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
  dir.normalize();
  const right = new THREE.Vector3(-dir.z, 0, dir.x);

  // 1) 180개 아치형 3D 물방울 (InstancedMesh 경량 배치 — 60fps 유지!)
  const dropCount = 180;
  const dropInst = new THREE.InstancedMesh(sharedWaterDropGeo, sharedWaterDropMat.clone(), dropCount);
  dropInst.frustumCulled = false;
  const dropData = [];
  for (let i = 0; i < dropCount; i++) {
    const spread = (Math.random() - 0.5) * 1.1;
    const speedMult = 0.72 + Math.random() * 0.55;
    dropData.push({
      x: fromPos.x + dir.x * 0.45 + right.x * (spread * 0.18),
      y: fromPos.y + 1.05 + (Math.random() - 0.5) * 0.18,
      z: fromPos.z + dir.z * 0.45 + right.z * (spread * 0.18),
      vx: dir.x * (dist * 1.15 * speedMult) + right.x * spread * 1.35,
      vy: 1.85 + Math.random() * 1.65,
      vz: dir.z * (dist * 1.15 * speedMult) + right.z * spread * 1.35,
      delay: Math.random() * 0.24,
      scale: 0.65 + Math.random() * 0.75
    });
  }
  scene.add(dropInst);
  fxParticles.push({
    mesh: dropInst,
    isWaterBatch: true,
    dropData,
    age: 0,
    life: 1.15
  });

  // 2) 착지 지점 동심원 3D 물결 링 3겹
  for (let r = 0; r < 3; r++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.30, 28),
      new THREE.MeshBasicMaterial({ color: '#BAE6FD', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(toPos.x, toPos.y + 0.10 + r * 0.02, toPos.z);
    scene.add(ring);
    fxParticles.push({
      mesh: ring,
      expandRate: 3.4 + r * 1.1,
      vel: new THREE.Vector3(0, 0.05, 0),
      gravity: 0,
      life: 0.85 + r * 0.15
    });
  }

  // 3) 반투명 3D 무지개 아치 (Rainbow Arch)
  const rainbowGrp = new THREE.Group();
  const rbCols = ['#FB7185', '#FBBF24', '#4ADE80', '#38BDF8', '#A78BFA'];
  rbCols.forEach((cHex, idx) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(1.15 + idx * 0.085, 0.036, 8, 28, Math.PI),
      new THREE.MeshBasicMaterial({ color: cHex, transparent: true, opacity: 0.56, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    rainbowGrp.add(arc);
  });
  rainbowGrp.position.set(toPos.x, toPos.y + 0.18, toPos.z);
  rainbowGrp.rotation.y = Math.atan2(dir.x, dir.z) + Math.PI / 2;
  scene.add(rainbowGrp);
  fxParticles.push({
    mesh: rainbowGrp,
    isGroupFade: true,
    vel: new THREE.Vector3(0, 0.25, 0),
    gravity: 0,
    life: 1.35
  });

  // 4) 나선형 작물 성장 빛 오라
  for (let s = 0; s < 14; s++) {
    const a = (s / 14) * Math.PI * 2;
    const m = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.065, 0),
      new THREE.MeshBasicMaterial({ color: s % 2 === 0 ? '#FEF08A' : '#4ADE80', transparent: true, opacity: 1 })
    );
    m.position.set(toPos.x + Math.cos(a) * 0.72, toPos.y + 0.2 + (s % 4) * 0.18, toPos.z + Math.sin(a) * 0.72);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(-Math.sin(a) * 1.4, 2.2 + Math.random() * 0.8, Math.cos(a) * 1.4),
      gravity: 0.4,
      spin: 6.0,
      life: 0.95
    });
  }
}

// STEP 7: 벌목 3D 초승달 바람 베기 슬래시 & 나뭇잎 폭풍 VFX
function spawnChopSlashVFX(pos, yaw) {
  const slashMat = new THREE.MeshBasicMaterial({
    color: '#A7F3D0',
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const slash = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.45, 22, 1, -Math.PI * 0.45, Math.PI * 0.9), slashMat);
  slash.position.set(pos.x, pos.y + 1.35, pos.z);
  slash.rotation.set(Math.PI * 0.42, yaw, 0.35);
  scene.add(slash);
  fxParticles.push({
    mesh: slash,
    expandRate: 4.5,
    spinY: 8.5,
    vel: new THREE.Vector3(0, 0.35, 0),
    gravity: 0,
    life: 0.45
  });

  // 소용돌이치는 초록 나뭇잎 폭풍 18장
  const leafGeo = new THREE.PlaneGeometry(0.24, 0.14);
  for (let i = 0; i < 18; i++) {
    const leaf = new THREE.Mesh(
      leafGeo,
      new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? '#86EFAC' : '#22C55E', side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    leaf.position.set(pos.x + (Math.random() - 0.5) * 1.5, pos.y + 2.2 + Math.random() * 1.5, pos.z + (Math.random() - 0.5) * 1.5);
    scene.add(leaf);
    fxParticles.push({
      mesh: leaf,
      vel: new THREE.Vector3((Math.random() - 0.5) * 3.8, 1.4 + Math.random() * 1.8, (Math.random() - 0.5) * 3.8),
      gravity: 2.2,
      spin: 9.0,
      life: 1.05
    });
  }
}

// STEP 7: 낚시 3D 나선 물기둥 VFX
function spawnFishingSpiralVFX(pos) {
  const colMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.72, 2.8, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: '#7DD3FC', transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  colMesh.position.set(pos.x, pos.y + 1.2, pos.z);
  scene.add(colMesh);
  fxParticles.push({
    mesh: colMesh,
    expandRate: 2.4,
    spinY: 11.0,
    vel: new THREE.Vector3(0, 1.2, 0),
    gravity: 0,
    life: 0.75
  });
}

// STEP 2: 질주 전환 3D 바람 부스트 링 · 발걸음 흙먼지/풀잎 칩 · 질주 바람 잔상
function spawnWindBoostRing(pos) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.85, 32),
    new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(pos.x, pos.y + 0.14, pos.z);
  scene.add(ring);
  fxParticles.push({
    mesh: ring,
    expandRate: 7.2,
    vel: new THREE.Vector3(0, 0.15, 0),
    gravity: 0,
    life: 0.50
  });
}

function spawnFootstepDust(pos, isSprinting = false) {
  const cnt = isSprinting ? 4 : 2;
  for (let i = 0; i < cnt; i++) {
    const isChip = isSprinting && i === 0;
    const m = new THREE.Mesh(
      isChip ? new THREE.PlaneGeometry(0.16, 0.08) : new THREE.SphereGeometry(isSprinting ? 0.11 : 0.075, 6, 6),
      new THREE.MeshBasicMaterial({
        color: isChip ? '#7CB518' : '#E7DEC8',
        transparent: true,
        opacity: isSprinting ? 0.78 : 0.55,
        side: THREE.DoubleSide
      })
    );
    m.position.set(pos.x + (Math.random() - 0.5) * 0.35, pos.y + 0.10, pos.z + (Math.random() - 0.5) * 0.35);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * (isSprinting ? 1.8 : 0.9), isSprinting ? 1.15 : 0.65, (Math.random() - 0.5) * (isSprinting ? 1.8 : 0.9)),
      gravity: isChip ? 4.8 : 1.2,
      spin: isChip ? 10 : 0,
      life: isSprinting ? 0.46 : 0.34
    });
  }
}

function spawnSprintWindTrail(pos, yaw) {
  const streak = new THREE.Mesh(
    new THREE.PlaneGeometry(0.10, 0.95),
    new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.58, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  const bx = pos.x - Math.sin(yaw) * 0.65 + (Math.random() - 0.5) * 0.55;
  const bz = pos.z - Math.cos(yaw) * 0.65 + (Math.random() - 0.5) * 0.55;
  streak.position.set(bx, pos.y + 0.55 + Math.random() * 0.75, bz);
  streak.rotation.set(Math.PI / 2, yaw, 0);
  scene.add(streak);
  fxParticles.push({
    mesh: streak,
    vel: new THREE.Vector3(-Math.sin(yaw) * 2.2, 0.1, -Math.cos(yaw) * 2.2),
    gravity: 0,
    life: 0.32
  });
}

// STEP 6: 세계수 성장 시 12그루 위성 나무로 퍼져나가는 황금·오로라 생태계 공명 파동!
function triggerBiomeResonanceWave() {
  if (!scene) return;
  const baseY = getTerrainHeightWorld(0, 0) + 0.35;
  const waveRing = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 3.2, 64),
    new THREE.MeshBasicMaterial({
      color: '#FDE047',
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  waveRing.rotation.x = -Math.PI / 2;
  waveRing.position.set(0, baseY, 0);
  scene.add(waveRing);
  resonanceWaves.push({ mesh: waveRing, radius: 1.5, maxRadius: 34.0, life: 1.8 });
}

function spawnSparkParticles(pos, hex = '#38BDF8') {
  for (let i = 0; i < 20; i++) {
    const m = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.095, 0),
      new THREE.MeshPhysicalMaterial({ color: i % 2 === 0 ? '#FEF08A' : hex, emissive: hex, emissiveIntensity: 0.65, roughness: 0.08, clearcoat: 1.0, transparent: true, opacity: 1 })
    );
    m.position.set(pos.x, pos.y + 0.65, pos.z);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 4.4, 2.5 + Math.random() * 2.6, (Math.random() - 0.5) * 4.4),
      gravity: 6.5,
      spin: 12.0,
      life: 0.95
    });
  }
}

function spawnWorldTreeNutrientParticles(hex = '#4ADE80') {
  const treeY = getTerrainHeightWorld(0, 0);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 8, 8),
      new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 1 })
    );
    m.position.set(Math.cos(a) * 2.1, treeY + 0.5, Math.sin(a) * 2.1);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(-Math.cos(a) * 1.9, 2.8 + Math.random() * 1.5, -Math.sin(a) * 1.9),
      gravity: 0.5,
      life: 0.95
    });
  }
}

function spawnPoppingDrop(originPos, colorHex = '#8C5832', isLog = true) {
  const geo = isLog ? new THREE.CylinderGeometry(0.12, 0.12, 0.48, 10) : new THREE.SphereGeometry(0.17, 10, 10);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 }));
  m.castShadow = true;
  m.position.set(originPos.x, originPos.y + 1.5, originPos.z);
  scene.add(m);
  const ang = Math.random() * Math.PI * 2;
  const spd = 1.8 + Math.random() * 1.4;
  poppingDrops.push({
    mesh: m,
    vx: Math.cos(ang) * spd,
    vy: 3.6 + Math.random() * 1.2,
    vz: Math.sin(ang) * spd,
    age: 0,
    maxAge: 1.15
  });
}

// ==================== STEP 5: 풀스크린 다크 블러 God-Ray 3D 도구 해금 쇼케이스 ====================
function ensureToolUnlockStage() {
  if (toolUnlockStage) return toolUnlockStage;
  const canvas = document.getElementById('pp-tool-unlock-canvas');
  if (!canvas) return null;

  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 520 / 250, 0.1, 25);
  cam.position.set(0, 0.18, 2.75);
  cam.lookAt(0, 0, 0);

  const ren = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  ren.setSize(520, 250);
  ren.setClearColor(0x000000, 0);
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.18;

  sc.add(new THREE.AmbientLight(0xffffff, 0.62));
  const kl = new THREE.DirectionalLight(0xFFF3C4, 2.8);
  kl.position.set(3, 5, 4);
  sc.add(kl);
  const rim = new THREE.DirectionalLight(0x7DD3FC, 1.5);
  rim.position.set(-4, 2, -3);
  sc.add(rim);
  sc.add(new THREE.HemisphereLight(0xBAE6FD, 0x1E293B, 0.95));

  const holder = new THREE.Group();
  sc.add(holder);
  toolUnlockStage = { scene: sc, camera: cam, renderer: ren, holder, equipToolId: null };
  return toolUnlockStage;
}

function showToolUnlockCelebration(questCfg) {
  const modal = document.getElementById('pp-tool-unlock-modal');
  const titleEl = document.getElementById('pp-unlock-title');
  const descEl = document.getElementById('pp-unlock-desc');
  if (!modal || !questCfg?.unlocksTools?.length) return;

  const stg = ensureToolUnlockStage();
  if (stg) {
    while (stg.holder.children.length) stg.holder.remove(stg.holder.children[0]);
    const tools = questCfg.unlocksTools;
    const spacing = tools.length === 1 ? 0 : 1.05;
    tools.forEach((tid, idx) => {
      const m = build3DToolMesh(tid);
      const box = new THREE.Box3().setFromObject(m);
      const center = box.getCenter(new THREE.Vector3());
      m.position.sub(center);
      const wrap = new THREE.Group();
      wrap.add(m);
      wrap.position.x = (idx - (tools.length - 1) * 0.5) * spacing;
      wrap.rotation.z = -0.22;
      wrap.scale.setScalar(1.08);
      stg.holder.add(wrap);
    });
    stg.equipToolId = tools[0];
  }

  if (titleEl) titleEl.textContent = questCfg.unlockBannerTitle || '🎉 새 3D 도구 해금!';
  if (descEl) descEl.textContent = questCfg.unlockBannerDesc || '';
  modal.classList.remove('hidden');
  spawnBurst(player.pos, '#FACC15');
}

function checkAndTriggerQuestUnlocks() {
  if (state.visitingVillageId) return;
  let anyUnlocked = false;
  for (const m of PLANET_MISSIONS) {
    if (state.unlockedQuestIds.includes(m.id)) continue;
    if (m.check(state)) {
      state.unlockedQuestIds.push(m.id);
      if (!state.claimedMissionIds.includes(m.id)) {
        state.claimedMissionIds.push(m.id);
        state.coins += (m.rewardCoins || 100);
      }
      if (m.unlocksNeighborVisit) {
        state.neighborVisitUnlocked = true;
      }
      if (Array.isArray(m.unlocksTools) && m.unlocksTools.length > 0) {
        for (const tid of m.unlocksTools) {
          if (!state.unlockedTools.includes(tid)) state.unlockedTools.push(tid);
        }
        state.activeTool = m.unlocksTools[0];
        anyUnlocked = true;
        showToolUnlockCelebration(m);
      }
      const nextOpen = PLANET_MISSIONS.find((q) => !q.check(state));
      if (nextOpen) state.pinnedMissionId = nextOpen.id;
      break;
    }
  }
  if (anyUnlocked) {
    syncRadialWheelUI(state.activeTool);
  }
  updateHUD();
  saveState();
}

// ==================== STEP 4.2: 4단계 건축 & 광물 변이 ====================
function advanceCottageConstruction() {
  if (state.visitingVillageId) return;
  if (!isToolUnlocked('hammer')) {
    showToast('🔒 집 증축은 [메인 임무 3] 클리어 시 해금되는 🔨 3D 건축 망치로 진행할 수 있어요!');
    return;
  }
  if (state.cottageBuild.upgraded) {
    enterOrExitHouse('indoor');
    return;
  }
  if (state.cottageBuild.progress === 0 && (state.inventory.wood || 0) < 1) {
    showToast('🪵 4단계 착공을 위해 🪓 도끼로 거목을 베어 통나무 1개 이상을 준비해 주세요!');
    return;
  }
  selectQuickTool('hammer', true);
  const sitePos = new THREE.Vector3(STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z), STARTER_CABIN_POS.z);
  player.facingYaw = Math.atan2(sitePos.x - player.pos.x, sitePos.z - player.pos.z);
  triggerPlayerAction('hammer_build', 0.80);
  spawnSoilParticles(sitePos);

  if ((state.inventory.wood || 0) > 0 && (state.cottageBuild.progress === 0 || state.cottageBuild.progress === 50)) {
    state.inventory.wood--;
  }

  state.cottageBuild.progress = Math.min(100, (state.cottageBuild.progress || 0) + 25);
  if (state.cottageBuild.progress < 25) state.cottageBuild.stage = 1;
  else if (state.cottageBuild.progress < 60) state.cottageBuild.stage = 2;
  else if (state.cottageBuild.progress < 100) state.cottageBuild.stage = 3;
  else {
    state.cottageBuild.stage = 4;
    state.cottageBuild.upgraded = true;
    state.builtNewCottage = true;
    spawnGoldCoinParticles(sitePos);
    systems.grantNatureExp(50, '🏡 비계 철거 & 완공 축포! 멋진 동화풍 코티지가 완성되었어요!');
  }

  rebuildWorld();
  checkAndTriggerQuestUnlocks();
  updateHUD();
  saveState();
}

function infuseHouseWithMineral(mineralId) {
  if (state.visitingVillageId) return;
  const ed = RARE_MINERAL_EDITIONS.find((e) => e.mineralId === mineralId);
  if (!ed) return;
  if ((state.inventory[mineralId] || 0) < 1) {
    showToast(`🔒 가방에 ${ed.icon}${ed.mineralName}이(가) 없어요! ⛏️ 보석 곡괭이로 절벽 광맥을 채광해 보세요.`);
    return;
  }
  state.inventory[mineralId]--;
  state.cottageBuild.infusedMineral = ed.editionId;
  const sitePos = new THREE.Vector3(STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z), STARTER_CABIN_POS.z);
  spawnSparkParticles(sitePos, ed.badgeColor);
  rebuildWorld();
  systems.grantNatureExp(45, `${ed.icon} 내 집이 【${ed.editionName}】으로 진화했어요!`);
  checkAndTriggerQuestUnlocks();
  updateHUD();
  saveState();
}

function enterOrExitHouse(targetZone) {
  if (state.visitingVillageId && targetZone === 'indoor') {
    showToast('이웃 마을에서는 야외 대자연과 세계수를 구경해 보세요!');
    return;
  }
  state.currentZone = targetZone;
  if (targetZone === 'planet') {
    player.pos.set(STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z + 4.2), STARTER_CABIN_POS.z + 4.2);
  }
  rebuildWorld();
  updateHUD();
}

// ==================== 이웃 마을 워프 ====================
function buildNeighborVillageLayout(vil) {
  const grid = createDefaultOpenFieldTerrain();
  if (vil.id === 'waterfall_farm') {
    for (let gx = 6; gx <= 15; gx++) {
      grid[2][gx].h = 3;
      grid[3][gx].h = 2;
      if (gx === 9 || gx === 13) {
        grid[3][gx].waterfall = true;
        for (let gz = 4; gz <= 9; gz++) {
          grid[gz][gx].water = true;
          grid[gz][gx].h = 0;
          if (gz === 7) grid[gz][gx].decal = 'wood_bridge';
        }
      }
    }
  } else if (vil.id === 'crystal_beach') {
    for (let gz = 16; gz <= 20; gz++) {
      for (let gx = 5; gx <= 18; gx++) {
        grid[gz][gx].water = gz >= 18;
        if (!grid[gz][gx].water) grid[gz][gx].decal = 'stone_path';
      }
    }
  } else if (vil.id === 'sakura_forest') {
    for (let gx = 5; gx <= 18; gx++) {
      grid[10][gx].decal = 'flower_path';
    }
  }
  return grid;
}

function warpToNeighborVillage(villageId) {
  const vil = NEIGHBOR_VILLAGES.find((v) => v.id === villageId);
  if (!vil) return;

  if (!state.visitingVillageId) {
    backupHomeSnapshot = JSON.parse(JSON.stringify({
      terrain: state.terrain,
      cropPlots: state.cropPlots,
      plantedTrees: state.plantedTrees,
      planetPlaced: state.planetPlaced
    }));
  }

  state.visitingVillageId = vil.id;
  state.currentZone = 'planet';
  state.decorateMode = false;
  cocoCloseupActive = false;
  document.getElementById('pp-coco-dialog')?.classList.add('hidden');
  document.getElementById('pp-builder-dock')?.classList.add('hidden');

  state.terrain = buildNeighborVillageLayout(vil);
  if (vil.id === 'waterfall_farm') {
    state.cropPlots = [
      { id: 'nv_p0', x: -7.2, z: 5.5, tilled: true, cropId: 'golden_rice', watered: true, stage: 2 },
      { id: 'nv_p1', x: -4.4, z: 5.5, tilled: true, cropId: 'golden_rice', watered: true, stage: 2 },
      { id: 'nv_p2', x: 4.4, z: 5.5, tilled: true, cropId: 'golden_rice', watered: true, stage: 2 },
      { id: 'nv_p3', x: 7.2, z: 5.5, tilled: true, cropId: 'golden_rice', watered: true, stage: 2 }
    ];
    state.plantedTrees = createStarterTrees();
  } else if (vil.id === 'sakura_forest') {
    state.plantedTrees = createStarterTrees().map((t) => ({ ...t, variant: 'sakura' }));
  } else {
    state.plantedTrees = createStarterTrees();
  }

  player.pos.set(0, getTerrainHeightWorld(0, 7.5), 7.5);
  player.facingYaw = Math.PI;
  rebuildWorld();
  updateHUD();
  showToast(`✈️ ${vil.ownerName}님의 『${vil.villageName}』에 도착했어요!`);
}

function returnToMyVillage() {
  if (!state.visitingVillageId) return;
  state.visitingVillageId = null;
  if (backupHomeSnapshot) {
    state.terrain = backupHomeSnapshot.terrain;
    state.cropPlots = backupHomeSnapshot.cropPlots;
    state.plantedTrees = backupHomeSnapshot.plantedTrees;
    state.planetPlaced = backupHomeSnapshot.planetPlaced;
    backupHomeSnapshot = null;
  }
  player.pos.set(0, getTerrainHeightWorld(0, 5.4), 5.4);
  player.facingYaw = Math.PI;
  rebuildWorld();
  updateHUD();
  showToast('🏡 내 대초원으로 돌아왔어요!');
}

// ==================== STEP 3.3 & STEP 4.1: 채집 · 농사 · 출하 상자 상호작용 ====================
// STEP 3: 나무 흔들기 / 도끼로 나무 치기 ➔ 수관에 매달린 악마의 열매가 중력(g=9.8)으로 포물선 낙하 후 통통 두 번 바운스!
function spawnFallingTreeFruit(tree, fruitMesh, fruitId) {
  if (!worldGroup) return;
  const worldPos = new THREE.Vector3();
  fruitMesh.getWorldPosition(worldPos);
  const dropId = `drop_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
  const dropMesh = buildDroppedDevilFruitMesh(dropId, fruitId);
  dropMesh.position.copy(worldPos);
  worldGroup.add(dropMesh);

  // 나무 바깥쪽 방향(플레이어 쪽으로 살짝 치우쳐 줍기 쉽게!)으로 포물선 투척
  const outX = worldPos.x - tree.x;
  const outZ = worldPos.z - tree.z;
  const len = Math.max(0.01, Math.hypot(outX, outZ));
  const dirX = outX / len;
  const dirZ = outZ / len;

  droppedFruits.push({
    id: dropId,
    fruitId,
    mesh: dropMesh,
    vx: dirX * (1.85 + Math.random() * 0.9),
    vy: 2.2 + Math.random() * 0.8,
    vz: dirZ * (1.85 + Math.random() * 0.9),
    bounces: 0,
    settled: false
  });
}

function harvestTreeEntity(tree) {
  if (!tree || state.visitingVillageId) return;
  const hasAxe = isToolUnlocked('axe');
  const useAxe = hasAxe && state.activeTool === 'axe';

  player.facingYaw = Math.atan2(tree.x - player.pos.x, tree.z - player.pos.z);
  tree.shakeTimer = 0.72;
  tree.shakeDir = Math.random() < 0.5 ? 1 : -1;

  const origin = new THREE.Vector3(tree.x, tree.baseY, tree.z);
  let droppedFruitName = '';

  // 수관에 매달린 열매가 있으면 물리 낙하(g = 9.8, 2회 바운스)!
  const visibleFruit = (tree.mesh?.userData?.fruitMeshes || []).find((f) => f.visible);
  if (visibleFruit) {
    visibleFruit.visible = false;
    tree.fruitCount = Math.max(0, (tree.fruitCount || 1) - 1);
    const fId = tree.mesh?.userData?.fruitId || 'fruit_swirl_purple';
    spawnFallingTreeFruit(tree, visibleFruit, fId);
    const fMeta = systems.getMatMeta(fId);
    droppedFruitName = `${fMeta.icon}${fMeta.name}`;
  }

  if (useAxe || hasAxe) {
    selectQuickTool('axe', true);
    triggerPlayerAction('axe_chop', 0.78);
    spawnChopSlashVFX(origin, player.facingYaw);
    spawnPoppingDrop(origin, '#8C5832', true);
    systems.addInv('wood', 2);
    state.gatherStats.trees = (state.gatherStats.trees || 0) + 1;
    systems.grantNatureExp(15, droppedFruitName
      ? `🪓 나무를 쳐서 🪵 통나무+2 획득 & 위에서 ${droppedFruitName}이(가) 바닥으로 떨어졌어요! 다가가서 주워보세요!`
      : '🪓 거목 벌목 성공! 🪵 통나무+2 획득!');
    checkAndTriggerQuestUnlocks();
  } else {
    // 도끼 해금 전이라도 맨손으로 [🌳 나무 흔들기] 가능!
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.62);
    spawnBurst(new THREE.Vector3(tree.x, tree.baseY + 2.6, tree.z), '#6BA353');
    if (droppedFruitName) {
      showToast(`🌳 나무를 흔들자 수관에서 ${droppedFruitName}이(가) 통통 떨어졌어요! 바닥에서 주워보세요!`);
    } else {
      showToast('🌳 나무를 흔들었어요! 잠시 후 수관에 새 별열매가 다시 열립니다.');
    }
  }
}

function harvestSinglePlot(plot) {
  const cfg = CROPS_CATALOG.find((c) => c.id === plot.cropId) || CROPS_CATALOG[0];
  player.facingYaw = Math.atan2(plot.x - player.pos.x, plot.z - player.pos.z);
  triggerPlayerAction('pickup_celebrate', 0.92);

  systems.addInv(cfg.id, 1);
  systems.addInv('clover', 1);
  state.gatherStats.crops = (state.gatherStats.crops || 0) + 1;

  spawnBurst(new THREE.Vector3(plot.x, getTerrainHeightWorld(plot.x, plot.z) + 0.4, plot.z), '#FACC15');
  plot.cropId = null;
  plot.watered = false;
  plot.stage = 0;
  plot.growTimer = 0;
  mountCropPlot(plot);

  systems.grantNatureExp(18, `🙌 '${cfg.matureName}' 수확 완료! 오두막 옆 📦 출하 상자에 넣어 골드로 판매해 보세요!`);
  checkAndTriggerQuestUnlocks();
}

function collectResourceNode(node, idx) {
  if (state.visitingVillageId) return;
  player.facingYaw = Math.atan2(node.x - player.pos.x, node.z - player.pos.z);

  if (node.kind === 'mineral_vein') {
    if (!isToolUnlocked('pickaxe')) {
      showToast('🔒 희귀 광맥은 [메인 임무 4] 클리어 시 해금되는 ⛏️ 3D 보석 곡괭이로 캘 수 있어요!');
      return;
    }
    selectQuickTool('pickaxe', true);
    triggerPlayerAction('pickaxe_mine', 0.80);
    const mType = node.mineralType || 'star_crystal';
    const ed = RARE_MINERAL_EDITIONS.find((e) => e.mineralId === mType) || RARE_MINERAL_EDITIONS[0];
    systems.addInv('cream_sand', 2);
    systems.addInv(ed.mineralId, 1);
    state.gatherStats.minerals = (state.gatherStats.minerals || 0) + 1;
    spawnSparkParticles(node.mesh.position, ed.badgeColor);
    systems.grantNatureExp(24, `⛏️ 프리즘 채광! ${ed.icon} ${ed.mineralName} +1 획득!`);
  } else if (node.kind === 'devil_fruit_spot') {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.85);
    const fId = node.fruitId || 'fruit_swirl_purple';
    const meta = systems.getMatMeta(fId);
    systems.addInv(fId, 1);
    spawnSparkParticles(node.mesh.position, '#C084FC');
    systems.grantNatureExp(22, `${meta.icon} 신비한 소용돌이 별열매 [${meta.name}] +1 획득!`);
  } else if (node.kind === 'seawater_spot') {
    selectQuickTool(isToolUnlocked('watering') ? 'watering' : 'hand', true);
    triggerPlayerAction('pickup_celebrate', 0.78);
    systems.addInv('seawater', 2);
    state.gatherStats.seawater = (state.gatherStats.seawater || 0) + 2;
    spawnSparkParticles(node.mesh.position, '#38BDF8');
    systems.grantNatureExp(14, '🌊 남서 해변 바닷물 +2 채집! 오두막 옆 ⚗️ 모래·숯 정제기에서 맑은 생명수로 정제해 보세요!');
  } else if (node.kind === 'frontier_clearable') {
    const ck = node.clearKind || 'silvergrass_clump';
    const useTool = ck === 'moss_boulder' ? (isToolUnlocked('pickaxe') ? 'pickaxe' : 'hand') : (isToolUnlocked('axe') ? 'axe' : 'hand');
    selectQuickTool(useTool, true);
    triggerPlayerAction(useTool === 'axe' ? 'axe_chop' : 'pickup_celebrate', 0.78);
    spawnChopSlashVFX(node.mesh.position, player.facingYaw);
    spawnBurst(node.mesh.position, '#FDE047');

    if (ck === 'moss_boulder') {
      systems.addInv('cream_sand', 3);
      systems.addInv('star_ore', 1);
    } else if (ck === 'ancient_stump') {
      systems.addInv('wood', 3);
      systems.addInv('branch_starwood', 2);
    } else {
      systems.addInv('twig', 2);
      systems.addInv('flower_celestial', 1);
    }
    state.clearedFrontierIds = state.clearedFrontierIds || [];
    if (!state.clearedFrontierIds.includes(node.id)) state.clearedFrontierIds.push(node.id);
    state.gatherStats.clearedFrontier = (state.gatherStats.clearedFrontier || 0) + 1;

    worldGroup.remove(node.mesh);
    resourceNodes.splice(idx, 1);
    rebuildAllSceneColliders();
    systems.grantNatureExp(22, '🌾 미개척 프론티어 개척 완료! 비옥한 자유 건축 평지가 열렸어요!');
    checkAndTriggerQuestUnlocks();
    saveState();
    return;
  } else if (node.kind === 'wildflower_spot') {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.82);
    systems.addInv('flower_celestial', 1);
    systems.addInv('wildflower', 1);
    state.gatherStats.wildflowers = (state.gatherStats.wildflowers || 0) + 1;
    spawnBurst(node.mesh.position, '#F472B6');
    systems.grantNatureExp(12, '🌺 천공의 오로라 백합 +1 채집!');
  } else {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.82);
    systems.addInv('branch_starwood', 1);
    systems.addInv('twig', 1);
    state.gatherStats.twigs = (state.gatherStats.twigs || 0) + 1;
    spawnBurst(node.mesh.position, '#2DD4BF');
    systems.grantNatureExp(12, '🌿 별빛 고목가지 +1 채집!');
  }

  worldGroup.remove(node.mesh);
  const snap = { ...node, mesh: null };
  resourceNodes.splice(idx, 1);
  setTimeout(() => {
    if (state.currentZone !== 'planet' || !worldGroup || state.visitingVillageId) return;
    const m = snap.kind === 'mineral_vein'
      ? buildMineralVeinMesh(snap.id, snap.mineralType)
      : snap.kind === 'devil_fruit_spot'
        ? buildDevilFruitNodeMesh(snap.id, snap.fruitId)
        : snap.kind === 'seawater_spot'
          ? buildSeawaterSpotMesh(snap.id)
          : snap.kind === 'wildflower_spot'
            ? buildWildflowerNodeMesh(snap.id)
            : buildTwigNodeMesh(snap.id);
    m.position.set(snap.x, getTerrainHeightWorld(snap.x, snap.z), snap.z);
    worldGroup.add(m);
    resourceNodes.push({ ...snap, mesh: m });
  }, 15000);

  checkAndTriggerQuestUnlocks();
}

function getAimedObject(maxDist = 9.5) {
  if (!worldGroup) return null;
  raycaster.setFromCamera(pointerNdc, camera);
  const hits = raycaster.intersectObjects(worldGroup.children, true);
  for (const h of hits) {
    if (h.distance > maxDist) break;
    let cur = h.object;
    while (cur && cur !== worldGroup) {
      if (cur.userData?.placedUid || cur.userData?.interactKind) return cur;
      cur = cur.parent;
    }
  }
  return null;
}

function handleContextInteraction(explicitTarget = null) {
  if (cocoCloseupActive) {
    closeCocoPrologueDialog();
    return;
  }
  if (!explicitTarget) tickPrompt();
  const target = explicitTarget || currentTargetInfo?.mesh || getAimedObject(8.5);
  if (!target) {
    if (state.activeTool === 'hammer' && isToolUnlocked('hammer')) {
      toggleBuilderMode(true);
    } else {
      triggerPlayerAction('pickup_celebrate', 0.55);
      showToast('근처 나무·밭·출하 상자·소원 화단 가까이 다가가면 스마트 액션이 활성화돼요!');
    }
    return;
  }

  if (target.userData.placedUid) {
    const arr = state.currentZone === 'indoor' ? state.indoorPlaced : state.planetPlaced;
    const entry = arr.find((x) => x.uid === target.userData.placedUid);
    const cat = FURNITURE_CATALOG.find((x) => x.id === target.userData.catalogId);
    if (!entry || !cat) return;

    if (cat.requires4StageBuild && (entry.buildProgress ?? 100) < 100) {
      selectQuickTool('hammer', true);
      triggerPlayerAction('hammer_build', 0.78);
      spawnSoilParticles(target.position);
      entry.buildProgress = Math.min(100, (entry.buildProgress || 25) + 25);
      mountPlacedEntry(entry);
      showToast(entry.buildProgress >= 100 ? `🏡 '${cat.name}' 4단계 건축 완공!` : `🔨 '${cat.name}' 공사 진행 (${entry.buildProgress}%)`);
      saveState();
      return;
    }
    if (cat.interactType === 'enter_house') { enterOrExitHouse('indoor'); return; }
    if (cat.interactType === 'wardrobe') { openDressupStudio(); return; }
    spawnBurst(target.position, '#FDE047');
    showToast(`✨ ${cat.interactLabel}`);
    return;
  }

  const kind = target.userData.interactKind;
  if (kind === 'coco_guide') {
    openCocoPrologueDialog();
  } else if (kind === 'shipping_box') {
    // STEP 4.1: 3D 나무 출하 상자(shipping_box.glb) 원클릭 즉시 판매 & 금화 분수 파티클!
    player.facingYaw = Math.atan2(SHIPPING_BOX_POS.x - player.pos.x, SHIPPING_BOX_POS.z - player.pos.z);
    triggerPlayerAction('pickup_celebrate', 0.72);
    const res = systems.shipHarvestItems();
    if (res.soldCount > 0) {
      shippingBoxBounce = 0.65;
      const boxPos = new THREE.Vector3(SHIPPING_BOX_POS.x, getTerrainHeightWorld(SHIPPING_BOX_POS.x, SHIPPING_BOX_POS.z), SHIPPING_BOX_POS.z);
      spawnGoldCoinParticles(boxPos);
    }
  } else if (kind === 'wish_seed') {
    if ((state.worldTree?.level || 0) === 0 && !state.visitingVillageId) {
      triggerPlayerAction('seed_scatter', 0.85);
      if (!systems.plantWishSeedInBed()) {
        systems.openSubAppModal('wish_tree');
      }
    } else if (state.activeTool === 'watering' && isToolUnlocked('watering') && !state.visitingVillageId) {
      triggerPlayerAction('water_pour', 0.88);
      spawnWaterStreamParticles(player.pos, new THREE.Vector3(0, getTerrainHeightWorld(0, 0), 0));
      systems.waterWishTree();
    } else {
      systems.openSubAppModal('wish_tree');
    }
  } else if (kind === 'tree_spot') {
    const tr = treeEntities.find((t) => t.id === target.userData.treeId);
    if (tr) harvestTreeEntity(tr);
  } else if (kind === 'build_plot') {
    advanceCottageConstruction();
  } else if (kind === 'building') {
    if (state.activeTool === 'hammer' && isToolUnlocked('hammer') && !state.cottageBuild.upgraded && !state.visitingVillageId) {
      advanceCottageConstruction();
    } else {
      enterOrExitHouse('indoor');
    }
  } else if (kind === 'exit_house') {
    enterOrExitHouse('planet');
  } else if (kind === 'crop_plot') {
    if (state.visitingVillageId) return;
    const plot = state.cropPlots.find((p) => p.id === target.userData.plotId);
    if (!plot) return;
    const plotPos = new THREE.Vector3(plot.x, getTerrainHeightWorld(plot.x, plot.z), plot.z);
    player.facingYaw = Math.atan2(plot.x - player.pos.x, plot.z - player.pos.z);

    if (plot.tilled === false) {
      if (!isToolUnlocked('shovel')) {
        showToast('🔒 밭을 일구려면 [메인 임무 2]를 완료해 🚜 3D 삽을 해금하세요!');
        return;
      }
      selectQuickTool('shovel', true);
      triggerPlayerAction('shovel_dig', 0.80);
      spawnSoilParticles(plotPos);
      plot.tilled = true;
      systems.addInv('terracotta', 1);
      mountCropPlot(plot);
      showToast('🚜 양손 삽질로 물이 촉촉하게 고인 리얼 3D 밭고랑 생성! 이제 씨앗을 심어보세요.');
    } else if (!plot.cropId) {
      if (!isToolUnlocked('seed_bag')) {
        showToast('🔒 씨앗 파종은 🌱 3D 씨앗 주머니 해금 후 가능해요!');
        return;
      }
      selectQuickTool('seed_bag', true);
      const chosenCfg = CROPS_CATALOG.find((c) => c.id === state.selectedSeedId) || CROPS_CATALOG[0];
      triggerPlayerAction('seed_scatter', 0.82);
      spawnSeedArcParticles(player.pos, plotPos);
      plot.cropId = chosenCfg.id;
      plot.stage = 0;
      plot.watered = false;
      plot.growTimer = 0;
      mountCropPlot(plot);
      showToast(`🌱 포물선 파종 완료! 💧 물뿌리개로 물을 주세요.`);
    } else if (plot.stage >= 2) {
      selectQuickTool('hand', true);
      harvestSinglePlot(plot);
    } else {
      if (!isToolUnlocked('watering')) {
        showToast('🔒 물을 주려면 💧 3D 물뿌리개를 해금하세요!');
        return;
      }
      selectQuickTool('watering', true);
      triggerPlayerAction('water_pour', 0.88);
      spawnWaterStreamParticles(player.pos, plotPos);
      plot.watered = true;
      plot.stage = 2;
      systems.addInv('dew_drop', 1);
      mountCropPlot(plot);
      showToast('💧 시원한 물줄기로 작물이 탐스럽게 익었어요! 원클릭으로 수확하세요!');
    }
    updateHUD();
    saveState();
  } else if (kind === 'dropped_fruit') {
    const idx = droppedFruits.findIndex((df) => df.id === target.userData.dropId);
    if (idx !== -1) {
      const df = droppedFruits[idx];
      selectQuickTool('hand', true);
      player.facingYaw = Math.atan2(df.mesh.position.x - player.pos.x, df.mesh.position.z - player.pos.z);
      triggerPlayerAction('pickup_celebrate', 0.78);
      const meta = systems.getMatMeta(df.fruitId);
      systems.addInv(df.fruitId, 1);
      spawnSparkParticles(df.mesh.position, '#FDE047');
      worldGroup.remove(df.mesh);
      droppedFruits.splice(idx, 1);
      systems.grantNatureExp(22, `${meta.icon} 나무에서 딴 [${meta.name}] +1 수확 완료!`);
      checkAndTriggerQuestUnlocks();
      saveState();
    }
  } else if (kind === 'water_purifier') {
    systems.openSubAppModal('purifier');
  } else if (kind === 'satellite_tree') {
    const styleKey = target.userData.styleKey || 'umbrella_giant';
    const stObj = SATELLITE_TREE_STYLES.find((s) => s.key === styleKey) || SATELLITE_TREE_STYLES[0];
    spawnSparkParticles(target.position, stObj.hex);
    showToast(`🌳 세계수 공명 위성 나무 [${stObj.name}] — 중앙 세계수가 자랄수록 화려하게 변이합니다!`);
  } else if (kind === 'twig_spot' || kind === 'wildflower_spot' || kind === 'mineral_vein' || kind === 'devil_fruit_spot' || kind === 'seawater_spot' || kind === 'frontier_clearable') {
    const idx = resourceNodes.findIndex((n) => n.id === target.userData.nodeId);
    if (idx !== -1) collectResourceNode(resourceNodes[idx], idx);
  } else if (kind === 'fish_spot') {
    if (!isToolUnlocked('rod')) {
      showToast('🔒 물고기를 낚으려면 [메인 임무 3]을 클리어해 🎣 3D 낚싯대를 해금하세요!');
      return;
    }
    selectQuickTool('rod', true);
    player.facingYaw = Math.atan2(target.position.x - player.pos.x, target.position.z - player.pos.z);
    triggerPlayerAction('rod_fish', 1.0);

    const pool = ['fish_cloud_carp', 'fish_star_koi', 'fish_udon_puffer', 'fish_coral_clown'];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const names = { fish_cloud_carp: '은빛 강붕어', fish_star_koi: '비단 잉어', fish_udon_puffer: '통통 복어', fish_coral_clown: '산호 흰동가리' };
    systems.addInv(pick, 1);
    systems.addInv('star_shell', 1);
    state.gatherStats.fish = (state.gatherStats.fish || 0) + 1;

    spawnFishingSpiralVFX(target.position);
    const glbF = instantiateGLB('fish', 1.05);
    if (glbF) {
      const fDrop = glbF.wrapper;
      fDrop.position.set(target.position.x, target.position.y + 0.5, target.position.z);
      scene.add(fDrop);
      poppingDrops.push({
        mesh: fDrop,
        vx: (player.pos.x - target.position.x) * 0.85,
        vy: 4.4,
        vz: (player.pos.z - target.position.z) * 0.85,
        age: 0,
        maxAge: 1.05
      });
    }
    systems.grantNatureExp(20, `🎣 나선 물기둥 챔질 성공! [${names[pick]}] 획득!`);
    checkAndTriggerQuestUnlocks();
  }
}

// ==================== STEP 5: 슬림 글래스 독 [🔨 꾸미기] ====================
function toggleBuilderMode(forceVal) {
  if (state.visitingVillageId) {
    showToast('이웃 마을 구경 중에는 편집할 수 없어요!');
    return;
  }
  const next = typeof forceVal === 'boolean' ? forceVal : !state.decorateMode;
  if (next && !isToolUnlocked('hammer')) {
    showToast('🔒 [🔨 꾸미기 & 지형 변형]은 [메인 임무 3] 클리어 시 해금됩니다!');
    return;
  }
  state.decorateMode = next;
  document.getElementById('pp-builder-dock')?.classList.toggle('hidden', !next);
  document.getElementById('pp-play-bottom-bar')?.classList.toggle('hidden', next);
  document.getElementById('pp-right-cluster')?.classList.toggle('hidden', next);
  if (indoorRefs?.floorGrid) indoorRefs.floorGrid.visible = next;

  if (!next) {
    clearBuilderGhost();
  } else {
    selectQuickTool('hammer', true);
    renderBuilderDock();
    refreshBuilderGhost();
  }
}

function clearBuilderGhost() {
  if (ghostGroup) {
    scene.remove(ghostGroup);
    ghostGroup = null;
  }
  currentSnapPose = null;
}

function tintGhostGroup(grp, hex) {
  grp.traverse((ch) => {
    if (ch.isMesh) {
      ch.material = ch.material.clone();
      ch.material.transparent = true;
      ch.material.opacity = 0.62;
      ch.material.emissive = new THREE.Color(hex);
      ch.material.emissiveIntensity = 0.22;
      ch.castShadow = false;
    }
  });
}

function refreshBuilderGhost() {
  clearBuilderGhost();
  if (!state.decorateMode) return;

  if (state.builderTab === 'landscape' && state.currentZone === 'planet') {
    const item = LANDSCAPE_CATALOG.find((x) => x.id === state.selectedLandscapeId) || LANDSCAPE_CATALOG[0];
    if (!item) return;
    const g = new THREE.Group();
    if (item.kind === 'farm_1x1') {
      g.add(buildCropPlotMesh({ id: 'ghost', tilled: true, watered: true, cropId: null }));
    } else if (item.kind === 'farm_3x3') {
      for (const ox of [-2.6, 0, 2.6]) {
        for (const oz of [-2.6, 0, 2.6]) {
          const p = buildCropPlotMesh({ id: 'ghost', tilled: true, watered: true, cropId: null });
          p.position.set(ox, 0, oz);
          g.add(p);
        }
      }
    } else {
      g.add(buildLushGiantTreeMesh('ghost', item.variant || 'oak', SEASONS[0]));
    }
    tintGhostGroup(g, '#4ADE80');
    ghostGroup = g;
    scene.add(ghostGroup);
  } else if (state.builderTab === 'structures') {
    const cat = FURNITURE_CATALOG.find((x) => x.id === state.selectedCatalogId) || FURNITURE_CATALOG[0];
    if (!cat) return;
    state.selectedCatalogId = cat.id;
    const g = buildFurnitureMesh(cat, null, 100);
    tintGhostGroup(g, '#4ADE80');
    ghostGroup = g;
    scene.add(ghostGroup);
  }
}

function renderBuilderDock() {
  const tabsEl = document.getElementById('pp-bd-tabs');
  const subEl = document.getElementById('pp-bd-subbar');
  const cardsEl = document.getElementById('pp-bd-cards');
  if (!tabsEl || !cardsEl || !subEl) return;

  tabsEl.innerHTML = BUILDER_TABS.map((t) => `
    <button type="button" class="pp-bd-tab ${state.builderTab === t.id ? 'active' : ''}" data-btab="${t.id}">
      ${t.icon} ${t.label}
    </button>
  `).join('');

  tabsEl.querySelectorAll('[data-btab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.builderTab = btn.dataset.btab;
      renderBuilderDock();
      refreshBuilderGhost();
    });
  });

  subEl.innerHTML = '';

  if (state.builderTab === 'landscape') {
    subEl.innerHTML = `<span style="font-size:11px;color:#A7F3D0;font-weight:800;">🌱 조감도에서 원하는 초원·언덕을 클릭해 3D 논밭과 대자연 거목을 배치하세요!</span>`;
    cardsEl.innerHTML = LANDSCAPE_CATALOG.map((it) => `
      <div class="pp-bd-card ${state.selectedLandscapeId === it.id ? 'selected' : ''}" data-land-id="${it.id}">
        <div style="font-size:13px;font-weight:900;">${it.icon} ${it.name}</div>
        <div style="font-size:11px;font-weight:900;color:#15803D;">💰 ${it.price} G</div>
      </div>
    `).join('');
    cardsEl.querySelectorAll('[data-land-id]').forEach((c) => {
      c.addEventListener('click', () => {
        state.selectedLandscapeId = c.dataset.landId;
        renderBuilderDock();
        refreshBuilderGhost();
      });
    });
  } else if (state.builderTab === 'terraform') {
    subEl.innerHTML = `<span style="font-size:11px;color:#BAE6FD;font-weight:800;">⛰️ 클릭/드래그로 계단식 흙 절벽 언덕·시냇물·입체 폭포를 자유롭게 조각하세요!</span>`;
    cardsEl.innerHTML = TERRAFORM_TOOLS.map((t) => `
      <div class="pp-bd-card ${state.makerTool === t.id ? 'selected' : ''}" data-ttool="${t.id}">
        <div style="font-size:13px;font-weight:900;">${t.icon} ${t.name}</div>
        <div style="font-size:10.5px;color:#0284C7;font-weight:800;">무료 지형 변형</div>
      </div>
    `).join('');
    cardsEl.querySelectorAll('[data-ttool]').forEach((c) => {
      c.addEventListener('click', () => {
        state.makerTool = c.dataset.ttool;
        renderBuilderDock();
      });
    });
  } else if (state.builderTab === 'trails') {
    subEl.innerHTML = `<span style="font-size:11px;color:#FDE68A;font-weight:800;">🌸 돌길·데크·들꽃길 및 시냇물 위 나무 다리를 놓으세요!</span>`;
    cardsEl.innerHTML = TRAIL_TILES.map((t) => `
      <div class="pp-bd-card ${state.selectedTrailId === t.id ? 'selected' : ''}" data-trail="${t.id}">
        <div style="font-size:13px;font-weight:900;">${t.icon} ${t.name}</div>
        <div style="font-size:11px;font-weight:900;color:#B45309;">${t.cost > 0 ? `💰 ${t.cost} G` : '무료 복원'}</div>
      </div>
    `).join('');
    cardsEl.querySelectorAll('[data-trail]').forEach((c) => {
      c.addEventListener('click', () => {
        state.selectedTrailId = c.dataset.trail;
        renderBuilderDock();
      });
    });
  } else {
    subEl.innerHTML = ITEM_CATEGORIES.map((cat) => `
      <button type="button" class="pp-btn ${state.selectedCategory === cat.id ? 'pp-btn-butter' : ''}" data-fcat="${cat.id}" style="padding:2px 8px;font-size:10.5px;">
        ${cat.icon} ${cat.label}
      </button>
    `).join('') + `<span style="font-size:10.5px;color:#CBD5E1;margin-left:6px;">우클릭(X): 철거 · R: 90° 회전</span>`;

    subEl.querySelectorAll('[data-fcat]').forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedCategory = b.dataset.fcat;
        renderBuilderDock();
      });
    });

    const list = FURNITURE_CATALOG.filter((f) => state.selectedCategory === 'all' || f.category === state.selectedCategory);
    cardsEl.innerHTML = list.map((it) => `
      <div class="pp-bd-card ${state.selectedCatalogId === it.id ? 'selected' : ''}" data-furn-id="${it.id}">
        <div style="font-size:12.5px;font-weight:900;">${it.icon} ${it.name}</div>
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:900;color:#15803D;">
          <span>💰 ${it.price} G</span>
          <span>${it.requires4StageBuild ? '🏗️4단계' : '즉시'}</span>
        </div>
      </div>
    `).join('');

    cardsEl.querySelectorAll('[data-furn-id]').forEach((c) => {
      c.addEventListener('click', () => {
        state.selectedCatalogId = c.dataset.furnId;
        renderBuilderDock();
        refreshBuilderGhost();
      });
    });
  }
}

function updateBuilderGhostSnap() {
  if (!state.decorateMode || !ghostGroup) return;
  raycaster.setFromCamera(pointerNdc, camera);
  const targets = state.currentZone === 'indoor'
    ? (indoorRefs?.placementTargets.floors || [])
    : (planetRefs?.floorMeshes || []);
  const hits = raycaster.intersectObjects(targets, false);
  if (!hits.length || hits[0].object.userData?.isWater) {
    ghostGroup.visible = false;
    currentSnapPose = null;
    return;
  }
  const px = Math.round(hits[0].point.x * 2) / 2;
  const pz = Math.round(hits[0].point.z * 2) / 2;
  const py = state.currentZone === 'planet' ? getTerrainHeightWorld(px, pz) : 0;

  const blocked = state.currentZone === 'planet' && (
    Math.hypot(px, pz) < 3.4 ||
    Math.hypot(px - STARTER_CABIN_POS.x, pz - STARTER_CABIN_POS.z) < 4.2
  );

  ghostGroup.visible = true;
  ghostGroup.position.set(px, py, pz);
  ghostGroup.rotation.y = state.previewRotY || 0;
  currentSnapPose = { pos: [px, py, pz], rotY: state.previewRotY || 0, blocked };
}

function executeBuilderClick() {
  if (!state.decorateMode) return;
  raycaster.setFromCamera(pointerNdc, camera);

  if (state.currentZone === 'planet' && (state.builderTab === 'terraform' || state.builderTab === 'trails')) {
    const hits = raycaster.intersectObjects(planetRefs?.floorMeshes || [], false);
    if (!hits.length) return;
    const { gx, gz } = hits[0].object.userData;
    if (gx === undefined || gz === undefined) return;
    const wp = gridToWorld(gx, gz);
    if (Math.hypot(wp.x, wp.z) < 3.6 || Math.hypot(wp.x - STARTER_CABIN_POS.x, wp.z - STARTER_CABIN_POS.z) < 4.4) {
      showToast('🌱 중앙 소원 화단과 내 코티지 바로 아래 지형은 보호됩니다!');
      return;
    }

    const cell = state.terrain[gz][gx];
    if (state.builderTab === 'terraform') {
      if (state.makerTool === 'raise') {
        cell.water = false;
        cell.h = Math.min(4, cell.h + 1);
      } else if (state.makerTool === 'lower') {
        cell.h = Math.max(0, cell.h - 1);
        if (cell.h === 0) cell.waterfall = false;
      } else if (state.makerTool === 'water') {
        cell.water = !cell.water;
        if (cell.water) { cell.h = 0; cell.waterfall = false; }
      } else if (state.makerTool === 'waterfall') {
        if (cell.h < 1) cell.h = 1;
        cell.water = false;
        cell.waterfall = !cell.waterfall;
      }
      state.gatherStats.landscaped = (state.gatherStats.landscaped || 0) + 1;
      triggerPlayerAction('hammer_build', 0.55);
      rebuildWorld();
      player.pos.y = getTerrainHeightWorld(player.pos.x, player.pos.z);
      checkAndTriggerQuestUnlocks();
      saveState();
      return;
    }

    if (state.builderTab === 'trails') {
      const trMeta = TRAIL_TILES.find((t) => t.id === state.selectedTrailId) || TRAIL_TILES[0];
      if (trMeta.cost > 0 && state.coins < trMeta.cost) {
        showToast(`골드가 부족해요 (${trMeta.cost} G 필요)`);
        return;
      }
      if (trMeta.id === 'erase_decal') {
        cell.decal = null;
      } else {
        if (cell.water && trMeta.id !== 'wood_bridge') {
          showToast('💧 물길 위에는 [🌉 물길 건너는 나무 다리]를 놓을 수 있어요!');
          return;
        }
        state.coins -= trMeta.cost;
        cell.decal = trMeta.id;
        state.gatherStats.landscaped = (state.gatherStats.landscaped || 0) + 1;
      }
      rebuildWorld();
      checkAndTriggerQuestUnlocks();
      updateHUD();
      saveState();
      return;
    }
  }

  if (state.builderTab === 'landscape' && state.currentZone === 'planet') {
    if (!currentSnapPose || currentSnapPose.blocked) return;
    const item = LANDSCAPE_CATALOG.find((x) => x.id === state.selectedLandscapeId);
    if (!item) return;
    if (state.coins < item.price) {
      showToast(`💰 골드가 부족해요! (${item.price} G 필요 — 📦 출하 상자에 수확물을 팔아보세요)`);
      return;
    }
    state.coins -= item.price;
    const [px, py, pz] = currentSnapPose.pos;

    if (item.kind === 'farm_1x1') {
      const np = { id: `plot_${Date.now()}`, x: px, z: pz, tilled: true, cropId: null, watered: false, stage: 0 };
      state.cropPlots.push(np);
      mountCropPlot(np);
    } else if (item.kind === 'farm_3x3') {
      let idx = 0;
      for (const ox of [-2.6, 0, 2.6]) {
        for (const oz of [-2.6, 0, 2.6]) {
          const np = { id: `plot_${Date.now()}_${idx++}`, x: px + ox, z: pz + oz, tilled: true, cropId: null, watered: false, stage: 0 };
          state.cropPlots.push(np);
          mountCropPlot(np);
        }
      }
    } else {
      const nt = { id: `utree_${Date.now()}`, x: px, z: pz, variant: item.variant || 'oak' };
      state.plantedTrees.push(nt);
      mountTreeEntity(nt, SEASONS[0]);
      rebuildAllSceneColliders();
    }

    state.gatherStats.landscaped = (state.gatherStats.landscaped || 0) + 1;
    spawnBurst(new THREE.Vector3(px, py, pz), '#4ADE80');
    showToast(`🌱 '${item.name}' 조경 완료!`);
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
    return;
  }

  if (state.builderTab === 'structures') {
    if (!currentSnapPose || currentSnapPose.blocked) return;
    const cat = FURNITURE_CATALOG.find((x) => x.id === state.selectedCatalogId);
    if (!cat) return;
    if (state.coins < cat.price) {
      showToast(`💰 골드가 부족해요 (${cat.price} G 필요)`);
      return;
    }
    if (cat.materials && !systems.hasMaterials(cat.materials)) {
      showToast(systems.formatMissingToast(cat.materials));
      return;
    }
    state.coins -= cat.price;
    if (cat.materials) systems.consumeMaterials(cat.materials);

    const entry = {
      uid: `furn_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      catalogId: cat.id,
      pos: [...currentSnapPose.pos],
      rotY: currentSnapPose.rotY,
      lightOn: true,
      edition: null,
      buildProgress: cat.requires4StageBuild ? 25 : 100
    };
    const arr = state.currentZone === 'indoor' ? state.indoorPlaced : state.planetPlaced;
    arr.push(entry);
    mountPlacedEntry(entry);
    rebuildBuildingColliders();
    state.gatherStats.landscaped = (state.gatherStats.landscaped || 0) + 1;
    spawnBurst(new THREE.Vector3(...entry.pos), '#FACC15');
    showToast(cat.requires4StageBuild ? `🏗️ '${cat.name}' Stage 1 착공!` : `✨ '${cat.name}' 배치 완료!`);
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
  }
}

function removeAimedPlacedItem() {
  const aimed = getAimedObject(30);
  if (!aimed?.userData?.placedUid) return;
  const arr = state.currentZone === 'indoor' ? state.indoorPlaced : state.planetPlaced;
  const idx = arr.findIndex((x) => x.uid === aimed.userData.placedUid);
  if (idx !== -1) {
    const removed = arr.splice(idx, 1)[0];
    const m = placedMeshes.get(removed.uid);
    if (m) worldGroup.remove(m);
    placedMeshes.delete(removed.uid);
    const cat = FURNITURE_CATALOG.find((x) => x.id === removed.catalogId);
    if (cat) state.coins += Math.round(cat.price * 0.5);
    updateHUD();
    saveState();
    showToast(`🧹 철거 완료 (50% 환급)`);
  }
}

// ==================== STEP 3.2: 스마트 오토 스왑 UX & 원형 도구 링 ====================
function selectQuickTool(toolId, silent = false, isManual = false) {
  if (!isToolUnlocked(toolId)) {
    const t = RADIAL_TOOLS.find((x) => x.id === toolId);
    if (!silent) showToast(t?.unlockHint || '🔒 퀘스트를 클리어하면 해금됩니다!');
    return false;
  }
  if (isManual) {
    manualToolHoldUntil = performance.now() + 6000;
  }
  if (state.activeTool !== toolId) {
    state.activeTool = toolId;
    syncRadialWheelUI(toolId);
  }
  if (!silent) {
    const t = RADIAL_TOOLS.find((x) => x.id === toolId);
    if (t) showToast(`${t.icon} [${t.name}] 장착!`);
  }
  return true;
}

function autoSwapToolForTarget(bestTarget) {
  if (!bestTarget || state.decorateMode || performance.now() < manualToolHoldUntil) return;
  let desired = null;
  const k = bestTarget.kind;

  if (k === 'tree_spot' && isToolUnlocked('axe')) {
    desired = 'axe';
  } else if (k === 'crop_plot') {
    const p = bestTarget.extra;
    if (p) {
      if (!p.tilled && isToolUnlocked('shovel')) desired = 'shovel';
      else if (p.tilled && !p.cropId && isToolUnlocked('seed_bag')) desired = 'seed_bag';
      else if (p.cropId && p.stage < 2 && isToolUnlocked('watering')) desired = 'watering';
      else if (p.cropId && p.stage >= 2) desired = 'hand';
    }
  } else if (k === 'fish_spot' && isToolUnlocked('rod')) {
    desired = 'rod';
  } else if (k === 'mineral_vein' && isToolUnlocked('pickaxe')) {
    desired = 'pickaxe';
  } else if (k === 'build_plot' && isToolUnlocked('hammer')) {
    desired = 'hammer';
  } else if (k === 'twig_spot' || k === 'wildflower_spot' || k === 'shipping_box') {
    desired = 'hand';
  }

  if (desired && desired !== state.activeTool && isToolUnlocked(desired)) {
    state.activeTool = desired;
    syncRadialWheelUI(desired);
  }
}

function openRadialWheel() {
  if (state.decorateMode) return;
  radialWheelOpen = true;
  document.getElementById('pp-radial-wheel-overlay')?.classList.add('open');
  syncRadialWheelUI(state.activeTool);
}

function closeRadialWheel() {
  radialWheelOpen = false;
  document.getElementById('pp-radial-wheel-overlay')?.classList.remove('open');
}

function syncRadialWheelUI(toolId) {
  ensure3DThumbnailsGenerated();
  const tool = RADIAL_TOOLS.find((t) => t.id === toolId) || RADIAL_TOOLS[0];

  document.querySelectorAll('.pp-radial-slot').forEach((btn) => {
    const tid = btn.dataset.rtool;
    const tMeta = RADIAL_TOOLS.find((x) => x.id === tid);
    const unlocked = isToolUnlocked(tid);
    btn.classList.toggle('active', tid === tool.id && unlocked);
    btn.classList.toggle('locked', !unlocked);
    btn.title = unlocked ? `${tMeta?.name} (${tMeta?.sub})` : (tMeta?.unlockHint || '');
    btn.querySelector('.pp-rs-lock')?.classList.toggle('hidden', unlocked);

    const img = btn.querySelector('.pp-rs-thumb');
    const url = getTool3DThumb(tid);
    if (img && url) img.src = url;
  });

  const pill = document.getElementById('pp-radial-center-pill');
  if (pill) pill.textContent = `${tool.icon} ${tool.name} · ${tool.sub}`;

  const activeUrl = getTool3DThumb(tool.id);
  const mainThumb = document.getElementById('pp-main-action-thumb');
  const slotThumb = document.getElementById('pp-slot-tool-thumb');
  const mainLbl = document.getElementById('pp-main-action-label');
  if (mainThumb && activeUrl) mainThumb.src = activeUrl;
  if (slotThumb && activeUrl) slotThumb.src = activeUrl;
  if (mainLbl) mainLbl.textContent = tool.name.replace(/^3D\s+/, '');
}

function getActiveTrackedMission() {
  const pinned = PLANET_MISSIONS.find((m) => m.id === state.pinnedMissionId);
  if (pinned && !pinned.check(state)) return pinned;
  return PLANET_MISSIONS.find((m) => !m.check(state)) || PLANET_MISSIONS[PLANET_MISSIONS.length - 1];
}

function updateHUD() {
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt('pp-coin-val', Math.floor(state.coins).toLocaleString('ko-KR'));
  setTxt('pp-lv-val', state.playerLevel || 1);

  const prof = computeWorldTreeProfile(state.worldTree);
  setTxt('pp-wt-short', prof.level === 0 ? '빈 소원 화단' : `Lv.${prof.level} ${prof.customTitle}`);

  const m = getActiveTrackedMission();
  if (m) {
    const done = m.check(state);
    setTxt('pp-mission-txt', done ? `✅ ${m.title} 완료!` : `${m.title} (${m.progressText(state)})`);
  }

  const totalBag = systems ? systems.getTotalMaterialCount() : 0;
  setTxt('pp-bag-count-lbl', totalBag > 0 ? `가방(${totalBag})` : '가방');

  const nvBanner = document.getElementById('pp-neighbor-visit-banner');
  if (nvBanner) {
    if (state.visitingVillageId) {
      const nv = NEIGHBOR_VILLAGES.find((v) => v.id === state.visitingVillageId);
      setTxt('pp-nv-label', `✈️ ${nv?.ownerName}님의 『${nv?.villageName}』 구경 중`);
      nvBanner.classList.remove('hidden');
    } else {
      nvBanner.classList.add('hidden');
    }
  }

  document.getElementById('pp-btn-compass')?.classList.toggle('active', Boolean(state.precisionFarmMode));

  // STEP 5: 좌상단 [🛠️ DEV: OFF / ON] 토글 상태 동기화
  const devBtn = document.getElementById('pp-btn-dev-toggle');
  if (devBtn) {
    devBtn.classList.toggle('dev-on', Boolean(state.devMode));
    devBtn.textContent = state.devMode ? '🛠️ DEV: ON' : '🛠️ DEV: OFF';
  }

  // STEP 3: 현재 플레이어가 탐험 중인 4대 미개척 프론티어 지역 배지 갱신
  const regId = getFrontierRegionAt(player.pos.x, player.pos.z);
  const regMeta = FRONTIER_REGIONS.find((r) => r.id === regId) || FRONTIER_REGIONS[0];
  const regEl = document.getElementById('pp-region-pill');
  if (regEl && regMeta) {
    regEl.textContent = regMeta.name;
    regEl.style.borderColor = regMeta.color;
  }
}

// ==================== 근접 타겟 감지 + 스마트 오토 스왑 + 정밀 농사 플로팅 UI ====================
function tickPrompt() {
  const marker = document.getElementById('pp-target-marker');
  const promptEl = document.getElementById('pp-interact-prompt');
  const cropCard = document.getElementById('pp-crop-float-card');
  const wishBar = document.getElementById('pp-wish-quick-bar');
  const buildBar = document.getElementById('pp-build-infuse-bar');

  if (state.decorateMode || state.birdEyeOverride || introActive || dressupStudio?.open || cocoCloseupActive) {
    marker?.classList.add('hidden');
    cropCard?.classList.add('hidden');
    wishBar?.classList.add('hidden');
    buildBar?.classList.add('hidden');
    if (mintTargetFrame) mintTargetFrame.visible = false;
    if (proximityFocusRing) proximityFocusRing.visible = false;
    currentTargetInfo = null;
    return;
  }

  let best = null;
  let bestDist = 4.4;

  const consider = (mesh, wx, wy, wz, label, kind, extra = null, maxR = 4.4) => {
    const d = Math.hypot(player.pos.x - wx, player.pos.z - wz);
    if (d <= maxR && d < bestDist) {
      bestDist = d;
      best = { mesh, pos: new THREE.Vector3(wx, wy, wz), groundPos: new THREE.Vector3(wx, getTerrainHeightWorld(wx, wz), wz), label, kind, extra };
    }
  };

  if (state.currentZone === 'planet') {
    if (worldTreeMesh) {
      const wtLv = state.visitingVillageId ? 5 : (state.worldTree?.level || 0);
      const lbl = wtLv === 0 ? '[E] 🌱 빈 소원 화단에 씨앗 심기' : '[E] 🌳 소원의 세계수 관리 · 영양분 투입';
      consider(worldTreeMesh, 0, getTerrainHeightWorld(0, 0) + 1.4, 0, lbl, 'wish_seed', null, 4.4);
    }
    if (cocoGuideMesh) {
      consider(cocoGuideMesh, COCO_GUIDE_POS.x, getTerrainHeightWorld(COCO_GUIDE_POS.x, COCO_GUIDE_POS.z) + 1.6, COCO_GUIDE_POS.z, '[E] ✨ 별지기 코코와 대화하기', 'coco_guide', null, 3.2);
    }
    if (shippingBoxMesh && !state.visitingVillageId) {
      consider(shippingBoxMesh, SHIPPING_BOX_POS.x, getTerrainHeightWorld(SHIPPING_BOX_POS.x, SHIPPING_BOX_POS.z) + 1.4, SHIPPING_BOX_POS.z, '[E] 📦 출하 상자 즉시 판매', 'shipping_box', null, 3.4);
    }
    if (purifierMesh && !state.visitingVillageId) {
      consider(purifierMesh, PURIFIER_POS.x, getTerrainHeightWorld(PURIFIER_POS.x, PURIFIER_POS.z) + 1.8, PURIFIER_POS.z, '[E] ⚗️ 모래·숯 물 정제기', 'water_purifier', null, 3.4);
    }
    if (cabinHouseMesh) {
      const lbl = (!state.cottageBuild.upgraded && state.activeTool === 'hammer' && isToolUnlocked('hammer'))
        ? `[E] 🔨 코티지 4단계 증축 (${state.cottageBuild.progress}%)`
        : '[E] 🚪 코티지 실내 입장';
      consider(cabinHouseMesh, STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z) + 1.8, STARTER_CABIN_POS.z + 2.4, lbl, 'building', null, 4.2);
    }
    for (const p of state.cropPlots) {
      const m = cropMeshes.get(p.id);
      if (!m) continue;
      const py = getTerrainHeightWorld(p.x, p.z);
      const lbl = !p.tilled
        ? '[E] 🚜 삽으로 밭고랑 일구기'
        : !p.cropId
          ? '[E] 🌱 모종 씨앗 파종'
          : p.stage >= 2
            ? '[E] ✋ 다 자란 작물 수확'
            : '[E] 💧 물뿌리개 물주기';
      consider(m, p.x, py + 0.55, p.z, lbl, 'crop_plot', p, 3.2);
    }
    // STEP 3: 나무 흔들기 / 도끼로 나무 치기 (수관 열매 낙하!)
    for (const tr of treeEntities) {
      const lbl = isToolUnlocked('axe') ? '[E] 🪓 나무 치기 · 열매 따기' : '[E] 🌳 나무 흔들기 · 열매 떨어뜨리기';
      consider(tr.mesh, tr.x, tr.baseY + 1.8, tr.z, lbl, 'tree_spot', tr, 3.2);
    }
    // STEP 3: 나무에서 바닥으로 떨어진 악마의 열매 (반경 2.2m 이내 줍기!)
    for (const df of droppedFruits) {
      if (!df.settled) continue;
      const fm = systems?.getMatMeta(df.fruitId);
      consider(df.mesh, df.mesh.position.x, df.mesh.position.y + 0.65, df.mesh.position.z, `[E] ${fm?.icon || '🍇'} ${fm?.name || '열매'} 채집`, 'dropped_fruit', df, 2.2);
    }
    // STEP 4: 일반 채집물은 반경 2.2m 이내로 다가갔을 때만 가장 가까운 단 1개에 포커스!
    for (const n of resourceNodes) {
      const ny = getTerrainHeightWorld(n.x, n.z);
      let lbl = '[E] 🌿 별빛 고목가지 채집';
      let maxR = 2.2;
      if (n.kind === 'mineral_vein') { lbl = '[E] ⛏️ 희귀 광맥 채광'; maxR = 3.0; }
      else if (n.kind === 'wildflower_spot') lbl = '[E] 🌺 천공 백합 채집';
      else if (n.kind === 'seawater_spot') { lbl = '[E] 🌊 해변 바닷물 채집'; maxR = 2.6; }
      else if (n.kind === 'frontier_clearable') {
        maxR = 2.8;
        lbl = n.clearKind === 'moss_boulder'
          ? '[E] 🪨 고대 이끼바위 개척'
          : n.clearKind === 'ancient_stump'
            ? '[E] 🪵 고목 그루터기 개척'
            : '[E] 🌾 야생 덤불 개척';
      }
      consider(n.mesh, n.x, ny + 0.72, n.z, lbl, n.kind, null, maxR);
    }
    for (const f of fishEntities) {
      const d = Math.hypot(player.pos.x - f.mesh.position.x, player.pos.z - f.mesh.position.z);
      if (d < 6.0 && d < bestDist) {
        bestDist = d;
        best = { mesh: f.mesh, pos: f.mesh.position.clone().add(new THREE.Vector3(0, 0.5, 0)), label: '🎣 캐스팅 물고기 낚시', kind: 'fish_spot' };
      }
    }
  } else if (indoorRefs?.exitMat) {
    const ep = indoorRefs.exitMat.position;
    consider(indoorRefs.exitMat, ep.x, 0.8, ep.z, '🌿 대초원으로 나가기', 'exit_house');
  }

  currentTargetInfo = best;
  // STEP 3.2: 해금된 도구 스마트 오토 스왑!
  autoSwapToolForTarget(best);

  const vp = getLogicalViewport();

  const distToWish = state.currentZone === 'planet' ? Math.hypot(player.pos.x, player.pos.z) : 999;
  if (distToWish < 4.8 && !state.visitingVillageId) {
    const prof = computeWorldTreeProfile(state.worldTree);
    const wTitle = document.getElementById('pp-wq-title');
    const wExp = document.getElementById('pp-wq-exp');
    if (wTitle) wTitle.textContent = prof.level === 0 ? '🌱 중앙 빈 소원 화단' : `🌳 Lv.${prof.level} ${prof.customTitle}`;
    if (wExp) wExp.textContent = prof.level === 0 ? `나뭇가지 ${Math.min(3, state.gatherStats.twigs)}/3 · 들꽃 ${Math.min(2, state.gatherStats.wildflowers)}/2` : `누적 EXP ${prof.exp} · DNA ${prof.totalDna}pt`;
    wishBar?.classList.remove('hidden');
  } else {
    wishBar?.classList.add('hidden');
  }

  const distToCabin = state.currentZone === 'planet' ? Math.hypot(player.pos.x - STARTER_CABIN_POS.x, player.pos.z - STARTER_CABIN_POS.z) : 999;
  if (distToCabin < 6.2 && distToWish >= 4.8 && !state.visitingVillageId && isToolUnlocked('hammer')) {
    const fill = document.getElementById('pp-bi-fill');
    const title = document.getElementById('pp-bi-title');
    const edLbl = document.getElementById('pp-bi-edition');
    const prog = state.cottageBuild.upgraded ? 100 : (state.cottageBuild.progress || 0);
    if (fill) fill.style.width = `${prog}%`;
    if (title) title.textContent = state.cottageBuild.upgraded ? '🏡 동화풍 아늑한 코티지 (100% 완공)' : `🏗️ 내 코티지 4단계 건축 (${prog}%)`;
    const edObj = RARE_MINERAL_EDITIONS.find((e) => e.editionId === state.cottageBuild.infusedMineral);
    if (edLbl) edLbl.textContent = edObj ? `${edObj.icon} ${edObj.editionName}` : '일반 동화 코티지';
    buildBar?.classList.remove('hidden');
  } else {
    buildBar?.classList.add('hidden');
  }

  const isFarmTool = ['shovel', 'seed_bag', 'watering'].includes(state.activeTool);
  let focusPlot = best?.kind === 'crop_plot' ? best.extra : null;
  if (!focusPlot && (state.precisionFarmMode || isFarmTool) && state.currentZone === 'planet') {
    let minPD = 5.6;
    for (const p of state.cropPlots) {
      const pd = Math.hypot(player.pos.x - p.x, player.pos.z - p.z);
      if (pd < minPD) {
        minPD = pd;
        focusPlot = p;
      }
    }
  }

  if (focusPlot && mintTargetFrame) {
    const py = getTerrainHeightWorld(focusPlot.x, focusPlot.z);
    mintTargetFrame.visible = true;
    mintTargetFrame.position.set(focusPlot.x, py, focusPlot.z);

    const proj = new THREE.Vector3(focusPlot.x, py + 0.85, focusPlot.z).project(camera);
    if (proj.z < 1 && cropCard) {
      const sx = (proj.x * 0.5 + 0.5) * vp.width;
      const sy = (-proj.y * 0.5 + 0.5) * vp.height;
      cropCard.style.left = `${Math.min(vp.width - 250, Math.max(16, sx))}px`;
      cropCard.style.top = `${Math.max(58, sy)}px`;

      const mainLine = document.getElementById('pp-crop-float-main');
      const cMeta = CROPS_CATALOG.find((c) => c.id === (focusPlot.cropId || state.selectedSeedId)) || CROPS_CATALOG[0];
      if (mainLine) {
        if (!focusPlot.tilled) {
          mainLine.innerHTML = `⏱ 대기 | <span class="mint-hl">미경작 자연토</span> | 수확: 0/1`;
        } else if (!focusPlot.cropId) {
          mainLine.innerHTML = `⏱ ${cMeta.daysLabel} | <span class="mint-hl">${cMeta.name} 파종 가능</span> | 수확: 0/1`;
        } else if (focusPlot.stage >= 2) {
          mainLine.innerHTML = `⏱ 완료 | <span class="mint-hl">${cMeta.matureName} / 작물</span> | 수확: 1/1`;
        } else {
          mainLine.innerHTML = `⏱ ${cMeta.daysLabel} | <span class="mint-hl">${cMeta.name} / 작물</span> | 수확: 0/1`;
        }
      }
      cropCard.classList.remove('hidden');
    }
  } else {
    if (mintTargetFrame) mintTargetFrame.visible = false;
    cropCard?.classList.add('hidden');
  }

  if (!best || !marker || !promptEl) {
    marker?.classList.add('hidden');
    if (proximityFocusRing) proximityFocusRing.visible = false;
    return;
  }

  // STEP 4: 가장 가까운 단 1개의 채집 대상 발밑에만 얇은 황금 포커스 링 표시!
  if (proximityFocusRing && best.groundPos) {
    proximityFocusRing.visible = true;
    proximityFocusRing.position.set(best.groundPos.x, best.groundPos.y + 0.04, best.groundPos.z);
  }

  const p2d = best.pos.clone().project(camera);
  if (p2d.z >= 1) {
    marker.classList.add('hidden');
    return;
  }
  marker.style.left = `${(p2d.x * 0.5 + 0.5) * vp.width}px`;
  marker.style.top = `${(-p2d.y * 0.5 + 0.5) * vp.height}px`;
  promptEl.textContent = best.label;
  marker.classList.remove('hidden');
}

// ==================== STEP 6.1: 정면 3D 클로즈업 코디 스튜디오 (1.8m player.glb 맞춤 프레이밍!) ====================
const STUDIO_CAM_PRESETS = {
  face: { camY: 1.48, lookY: 1.42, dist: 2.35 },
  upper: { camY: 1.18, lookY: 1.10, dist: 2.85 },
  body: { camY: 0.96, lookY: 0.88, dist: 3.95 },
  lower: { camY: 0.72, lookY: 0.62, dist: 2.95 },
  feet: { camY: 0.48, lookY: 0.30, dist: 2.35 },
  full: { camY: 0.98, lookY: 0.90, dist: 4.05 }
};

function ensureDressupStudio() {
  if (dressupStudio) return dressupStudio;
  const canvas = document.getElementById('pp-dressup-canvas');
  if (!canvas) return null;

  const vp = getLogicalViewport();
  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, vp.width / Math.max(1, vp.height), 0.1, 30);
  cam.position.set(0, 0.98, 4.05);
  cam.lookAt(0, 0.90, 0);

  const ren = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  ren.setSize(vp.width, vp.height);
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.05;

  sc.add(new THREE.AmbientLight(0xFFFFFF, 0.48));
  const key = new THREE.DirectionalLight(0xFFF8EA, 2.15);
  key.position.set(2.4, 3.8, 4.0);
  sc.add(key);
  sc.add(new THREE.HemisphereLight(0xE0F2FE, 0x1E4628, 0.75));
  const rim = new THREE.DirectionalLight(0x93C5FD, 1.0);
  rim.position.set(-2.5, 2.4, -2.8);
  sc.add(rim);

  const podTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.84, 0.08, 40),
    new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.45 })
  );
  podTop.position.y = -0.04;
  const podRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.80, 0.024, 12, 48),
    new THREE.MeshStandardMaterial({ color: '#22C55E', roughness: 0.28, metalness: 0.45 })
  );
  podRim.rotation.x = Math.PI / 2;
  podRim.position.y = -0.005;
  sc.add(podTop, podRim);

  state.avatar = normalizeAvatarState(state.avatar);
  const mesh = buildPetitPlanetStylizedAvatar(state.avatar, 1.0, false, true);
  mesh.rotation.y = 0;
  sc.add(mesh);

  dressupStudio = {
    open: false,
    scene: sc,
    camera: cam,
    renderer: ren,
    mesh,
    activeCat: 'acc',
    dyeSlot: 0,
    yaw: 0,
    targetYaw: 0,
    dragging: false,
    lastX: 0,
    waveTimer: 1.0,
    camCur: { ...STUDIO_CAM_PRESETS.full },
    camGoal: { ...STUDIO_CAM_PRESETS.full }
  };

  canvas.addEventListener('pointerdown', (e) => {
    dressupStudio.dragging = true;
    dressupStudio.lastX = e.clientX;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dressupStudio.dragging) return;
    const dx = e.clientX - dressupStudio.lastX;
    dressupStudio.lastX = e.clientX;
    dressupStudio.targetYaw += dx * 0.011;
  });
  const stopDrag = () => { dressupStudio.dragging = false; };
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);

  document.getElementById('pp-du-tab-c1')?.addEventListener('click', () => {
    dressupStudio.dyeSlot = 0;
    renderDressupStudioUI();
  });
  document.getElementById('pp-du-tab-c2')?.addEventListener('click', () => {
    dressupStudio.dyeSlot = 1;
    renderDressupStudioUI();
  });
  document.getElementById('pp-du-btn-wave')?.addEventListener('click', () => { dressupStudio.waveTimer = 1.6; });
  document.getElementById('pp-du-btn-front')?.addEventListener('click', () => {
    dressupStudio.targetYaw = 0;
    dressupStudio.waveTimer = 1.0;
  });
  document.getElementById('pp-du-btn-done')?.addEventListener('click', () => {
    closeDressupStudio();
    showToast('✨ 새로운 3D 코디가 내 캐릭터에 적용되었어요!');
  });

  return dressupStudio;
}

function renderDressupStudioUI() {
  const st = ensureDressupStudio();
  if (!st) return;
  state.avatar = normalizeAvatarState(state.avatar);

  const catObj = DRESSUP_CATEGORIES.find((c) => c.id === st.activeCat) || DRESSUP_CATEGORIES[0];
  st.camGoal = { ...(STUDIO_CAM_PRESETS[catObj.camPreset] || STUDIO_CAM_PRESETS.full) };

  const catBar = document.getElementById('pp-du-cat-bar');
  if (catBar) {
    catBar.innerHTML = DRESSUP_CATEGORIES.map((c) => `
      <button type="button" class="pp-du-cat-btn ${c.id === st.activeCat ? 'active' : ''}" data-du-cat="${c.id}">
        <span>${c.icon}</span><span class="pp-du-cat-lbl">${c.label}</span>
      </button>
    `).join('');
    catBar.querySelectorAll('[data-du-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.activeCat = btn.dataset.duCat;
        st.targetYaw = 0;
        renderDressupStudioUI();
      });
    });
  }

  const titleEl = document.getElementById('pp-du-cat-title');
  if (titleEl) titleEl.textContent = `${catObj.icon} ${catObj.label}`;

  const gridEl = document.getElementById('pp-du-thumb-grid');
  const partList = DRESSUP_PARTS[st.activeCat] || [];
  const curPartId = state.avatar.parts[st.activeCat];
  if (gridEl) {
    gridEl.innerHTML = partList.map((p) => {
      const isSel = curPartId === p.id;
      const thumbUrl = getPart3DThumb(st.activeCat, p.id);
      return `
        <button type="button" class="pp-du-part-card ${isSel ? 'selected' : ''}" data-du-part="${p.id}">
          ${isSel ? '<span class="pp-du-check">✔</span>' : ''}
          ${thumbUrl ? `<img src="${thumbUrl}" alt="${p.name}" />` : `<span style="font-size:24px;margin:auto;">${catObj.icon}</span>`}
          <span class="pp-du-part-lbl">${p.name}</span>
        </button>
      `;
    }).join('');
    gridEl.querySelectorAll('[data-du-part]').forEach((card) => {
      card.addEventListener('click', () => {
        const picked = card.dataset.duPart;
        const partObj = partList.find((x) => x.id === picked);
        state.avatar.parts[st.activeCat] = picked;
        // STEP 2: 파츠 클릭 시 해당 파츠 고유의 메인/투톤 배색을 즉시 반영해 3D 아바타가 실제로 확실히 변하도록 적용!
        if (partObj && partObj.baseC1 && partObj.baseC2) {
          state.avatar.dyes[st.activeCat] = [partObj.baseC1, partObj.baseC2];
        }
        if ((st.activeCat === 'top' || st.activeCat === 'bottom') && state.avatar.parts.dress !== 'none') {
          state.avatar.parts.dress = 'none';
        }
        if (st.activeCat === 'acc' && picked === 'star_backpack') st.targetYaw = Math.PI * 0.72;
        else st.targetYaw = 0;
        st.waveTimer = 0.85;
        refreshAvatarVisuals();
        renderDressupStudioUI();
        saveState();
      });
    });
  }

  const [c1, c2] = state.avatar.dyes[st.activeCat] || ['#2D7A47', '#FAF4E6'];
  document.getElementById('pp-du-tab-c1')?.classList.toggle('active', st.dyeSlot === 0);
  document.getElementById('pp-du-tab-c2')?.classList.toggle('active', st.dyeSlot === 1);
  const dot1 = document.getElementById('pp-du-dot-c1');
  const dot2 = document.getElementById('pp-du-dot-c2');
  const bar = document.getElementById('pp-du-ombre-bar');
  if (dot1) dot1.style.background = c1;
  if (dot2) dot2.style.background = c2;
  if (bar) bar.style.background = `linear-gradient(90deg, ${c1} 0%, ${c2} 100%)`;

  const activeHex = (st.dyeSlot === 0 ? c1 : c2).toUpperCase();
  const swGrid = document.getElementById('pp-du-swatch-grid');
  if (swGrid) {
    swGrid.innerHTML = DRESSUP_PALETTE.map((sw) => `
      <button type="button" class="pp-du-swatch ${sw.hex.toUpperCase() === activeHex ? 'active' : ''}"
        style="background:${sw.hex};" data-du-hex="${sw.hex}" title="${sw.name}"></button>
    `).join('');
    swGrid.querySelectorAll('[data-du-hex]').forEach((swBtn) => {
      swBtn.addEventListener('click', () => {
        if (!state.avatar.dyes[st.activeCat]) state.avatar.dyes[st.activeCat] = ['#2D7A47', '#FAF4E6'];
        // STEP 2: 현재 선택된 부위(헤어/눈동자/상의/하의/양말/신발/모자)만 독립적으로 정확히 실시간 염색!
        state.avatar.dyes[st.activeCat][st.dyeSlot] = swBtn.dataset.duHex;
        refreshAvatarVisuals();
        renderDressupStudioUI();
        saveState();
      });
    });
  }
}

function openDressupStudio() {
  const el = document.getElementById('pp-dressup-studio');
  if (!el) return;
  const st = ensureDressupStudio();
  if (!st) return;
  st.open = true;
  st.yaw = 0;
  st.targetYaw = 0;
  st.waveTimer = 1.1;
  const vp = getLogicalViewport();
  st.camera.aspect = vp.width / Math.max(1, vp.height);
  st.camera.updateProjectionMatrix();
  st.renderer.setSize(vp.width, vp.height);
  el.classList.remove('hidden');
  refreshAvatarVisuals();
  renderDressupStudioUI();
}

function closeDressupStudio() {
  document.getElementById('pp-dressup-studio')?.classList.add('hidden');
  if (dressupStudio) dressupStudio.open = false;
  refreshAvatarVisuals();
  saveState();
}

function openModal(id) {
  if (id === 'pp-modal-avatar') { openDressupStudio(); return; }
  if (id === 'pp-modal-expand') systems.renderExpandModal();
  document.getElementById(id)?.classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id)?.classList.add('hidden');
}

// ==================== 입력 이벤트 바인딩 ====================
function bindEvents() {
  const wrap = document.getElementById('petit-planet-canvas-wrap');

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') { player.keys.w = true; if (cocoCloseupActive) closeCocoPrologueDialog(); }
    if (k === 's' || e.key === 'ArrowDown') { player.keys.s = true; if (cocoCloseupActive) closeCocoPrologueDialog(); }
    if (k === 'a' || e.key === 'ArrowLeft') { player.keys.a = true; if (cocoCloseupActive) closeCocoPrologueDialog(); }
    if (k === 'd' || e.key === 'ArrowRight') { player.keys.d = true; if (cocoCloseupActive) closeCocoPrologueDialog(); }
    if (e.code === 'Space' && player.onGround) { player.velY = 6.8; player.onGround = false; }
    if (e.code === 'Tab') {
      e.preventDefault();
      if (radialWheelOpen) closeRadialWheel();
      else openRadialWheel();
    }
    if (k === 't') {
      state.precisionFarmMode = !state.precisionFarmMode;
      updateHUD();
      showToast(state.precisionFarmMode ? '🎯 [T 정밀 농사 조감도 ON] 카메라가 38° 상공으로 상승합니다!' : '🎯 [정밀 농사 해제] 눈높이 수평 뷰 복귀');
    }
    if (k === 'e' && !state.decorateMode) handleContextInteraction();
    if (k === 'r' && state.decorateMode) {
      state.previewRotY = ((state.previewRotY || 0) + Math.PI / 2) % (Math.PI * 2);
    }
    if (k === 'x' && state.decorateMode) removeAimedPlacedItem();
    if (k === 'escape') {
      closeRadialWheel();
      if (cocoCloseupActive) closeCocoPrologueDialog();
      if (dressupStudio?.open) closeDressupStudio();
      if (state.decorateMode) toggleBuilderMode(false);
    }

    const numMap = { '1': 'hand', '2': 'watering', '3': 'axe', '4': 'shovel', '5': 'seed_bag', '6': 'rod', '7': 'hammer', '8': 'pickaxe' };
    if (numMap[k]) selectQuickTool(numMap[k], false, true);
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') player.keys.w = false;
    if (k === 's' || e.key === 'ArrowDown') player.keys.s = false;
    if (k === 'a' || e.key === 'ArrowLeft') player.keys.a = false;
    if (k === 'd' || e.key === 'ArrowRight') player.keys.d = false;
  });

  const joyZone = document.getElementById('pp-joystick-zone');
  const joyKnob = document.getElementById('pp-joy-knob');
  const resetJoy = () => {
    joystick.active = false;
    joystick.vecX = 0;
    joystick.vecY = 0;
    if (joyKnob) joyKnob.style.transform = 'translate(0px, 0px)';
  };
  if (joyZone && joyKnob) {
    joyZone.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (cocoCloseupActive) closeCocoPrologueDialog();
      const lp = mapClientToLogical(e.clientX, e.clientY);
      joystick.active = true;
      joystick.pointerId = e.pointerId;
      joystick.originX = lp.x;
      joystick.originY = lp.y;
      joyZone.setPointerCapture?.(e.pointerId);
    });
    joyZone.addEventListener('pointermove', (e) => {
      if (!joystick.active || e.pointerId !== joystick.pointerId) return;
      const lp = mapClientToLogical(e.clientX, e.clientY);
      let dx = lp.x - joystick.originX;
      let dy = lp.y - joystick.originY;
      const dist = Math.hypot(dx, dy);
      if (dist > joystick.maxRadius) {
        dx = (dx / dist) * joystick.maxRadius;
        dy = (dy / dist) * joystick.maxRadius;
      }
      joyKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      joystick.vecX = dx / joystick.maxRadius;
      joystick.vecY = dy / joystick.maxRadius;
    });
    joyZone.addEventListener('pointerup', resetJoy);
    joyZone.addEventListener('pointercancel', resetJoy);
  }

  let isPointerDownOnCanvas = false;
  wrap.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (state.decorateMode) removeAimedPlacedItem();
  });

  wrap.addEventListener('pointerdown', (e) => {
    if (e.button === 2) return;
    isPointerDownOnCanvas = true;
    const lp = mapClientToLogical(e.clientX, e.clientY);
    pointerNdc.x = (lp.x / Math.max(1, lp.width)) * 2 - 1;
    pointerNdc.y = -(lp.y / Math.max(1, lp.height)) * 2 + 1;

    player.draggingLook = true;
    player.dragPointerId = e.pointerId;
    player.dragMovedPx = 0;
    player.lastPointerX = lp.x;
    player.lastPointerY = lp.y;

    if (state.decorateMode && (state.builderTab === 'terraform' || state.builderTab === 'trails')) {
      executeBuilderClick();
    }
  });

  window.addEventListener('pointermove', (e) => {
    const lp = mapClientToLogical(e.clientX, e.clientY);
    pointerNdc.x = (lp.x / Math.max(1, lp.width)) * 2 - 1;
    pointerNdc.y = -(lp.y / Math.max(1, lp.height)) * 2 + 1;

    if (player.draggingLook && e.pointerId === player.dragPointerId) {
      const dx = lp.x - player.lastPointerX;
      const dy = lp.y - player.lastPointerY;
      player.lastPointerX = lp.x;
      player.lastPointerY = lp.y;
      player.dragMovedPx += Math.hypot(dx, dy);

      if (!state.decorateMode || (state.builderTab !== 'terraform' && state.builderTab !== 'trails')) {
        camRig.targetYaw -= dx * 0.0065;
        if (state.birdEyeOverride) {
          camRig.photoPitchDeg = THREE.MathUtils.clamp(camRig.photoPitchDeg + dy * 0.10, 6.0, 68.0);
        } else {
          camRig.targetPitchDeg = THREE.MathUtils.clamp(camRig.targetPitchDeg + dy * 0.06, 8.0, 32.0);
        }
      }
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (e.pointerId === player.dragPointerId) {
      const moved = player.dragMovedPx;
      player.draggingLook = false;
      player.dragPointerId = null;
      if (isPointerDownOnCanvas && moved < 9) {
        if (state.decorateMode) {
          if (state.builderTab === 'landscape' || state.builderTab === 'structures') {
            executeBuilderClick();
          }
        } else {
          const aimed = getAimedObject(14);
          if (aimed) handleContextInteraction(aimed);
        }
      }
      isPointerDownOnCanvas = false;
    }
  });

  // STEP 7: 마우스 휠 줌 버그 완전 수정! (포토 모드: 3.0m 초근접 ~ 48.0m 프론티어 전경 / 일반 모드: 3.6m ~ 16.0m)
  const syncPhotoZoomUI = () => {
    const sl = document.getElementById('pp-photo-zoom-slider');
    const val = document.getElementById('pp-photo-zoom-val');
    if (sl) sl.value = String(camRig.photoDist.toFixed(1));
    if (val) val.textContent = `${camRig.photoDist.toFixed(1)}m`;
  };

  wrap.addEventListener('wheel', (e) => {
    if (state.birdEyeOverride) {
      const delta = THREE.MathUtils.clamp(e.deltaY * 0.014, -3.5, 3.5);
      camRig.photoDist = THREE.MathUtils.clamp(camRig.photoDist + delta, 3.0, 48.0);
      syncPhotoZoomUI();
    } else {
      const delta = THREE.MathUtils.clamp(e.deltaY * 0.0045, -1.2, 1.2);
      camRig.targetDist = THREE.MathUtils.clamp(camRig.targetDist + delta, 3.6, 16.0);
    }
  }, { passive: true });

  document.getElementById('pp-btn-dev-toggle')?.addEventListener('click', () => {
    systems.toggleDevMode();
  });
  document.getElementById('pp-top-purifier')?.addEventListener('click', () => systems.openSubAppModal('purifier'));

  document.getElementById('pp-coco-start-btn')?.addEventListener('click', () => closeCocoPrologueDialog());
  document.getElementById('pp-mission-tracker')?.addEventListener('click', () => systems.openSubAppModal('missions'));
  document.getElementById('pp-tree-title-pill')?.addEventListener('click', () => systems.openSubAppModal('wish_tree'));

  document.getElementById('pp-top-neighbors')?.addEventListener('click', () => systems.openSubAppModal('neighbor_visit'));
  document.getElementById('pp-top-gallery')?.addEventListener('click', () => systems.openSubAppModal('gallery'));
  document.getElementById('pp-top-bag')?.addEventListener('click', () => systems.openSubAppModal('mat_bag'));
  document.getElementById('pp-top-settings')?.addEventListener('click', () => systems.openSubAppModal('settings'));

  const setPhotoMode = (active) => {
    state.birdEyeOverride = Boolean(active);
    if (state.birdEyeOverride) {
      state.precisionFarmMode = false;
      cocoCloseupActive = false;
      camRig.photoDist = THREE.MathUtils.clamp(camRig.photoDist || 12.0, 3.0, 48.0);
      syncPhotoZoomUI();
    }
    document.getElementById('pp-btn-snap')?.classList.toggle('active', state.birdEyeOverride);
    document.getElementById('pp-photo-zoom-bar')?.classList.toggle('hidden', !state.birdEyeOverride);
    // STEP 5: Clean Photo View — 포토 모드 시 일반 HUD 전체를 부드럽게 숨겨 포토 줌 바가 하단 중앙에 단독 표시!
    document.getElementById('pp-hud-top-left')?.classList.toggle('hidden', state.birdEyeOverride);
    document.getElementById('pp-hud-top-right')?.classList.toggle('hidden', state.birdEyeOverride);
    document.getElementById('pp-right-cluster')?.classList.toggle('hidden', state.birdEyeOverride || state.decorateMode);
    document.getElementById('pp-play-bottom-bar')?.classList.toggle('hidden', state.birdEyeOverride || state.decorateMode);
    document.getElementById('pp-joystick-zone')?.classList.toggle('hidden', state.birdEyeOverride);
    showToast(state.birdEyeOverride
      ? '📷 [클린 포토 모드] 마우스 휠 또는 하단 줌 슬라이더로 3m~48m 자유 촬영!'
      : '📷 포토 모드 종료 (기본 플레이 뷰 복귀)');
  };

  document.getElementById('pp-btn-snap')?.addEventListener('click', () => setPhotoMode(!state.birdEyeOverride));
  document.getElementById('pp-photo-exit-btn')?.addEventListener('click', () => setPhotoMode(false));
  document.getElementById('pp-photo-zoom-slider')?.addEventListener('input', (e) => {
    camRig.photoDist = THREE.MathUtils.clamp(parseFloat(e.target.value) || 12.0, 3.0, 48.0);
    syncPhotoZoomUI();
  });
  document.getElementById('pp-photo-zoom-in')?.addEventListener('click', () => {
    camRig.photoDist = THREE.MathUtils.clamp(camRig.photoDist - 3.5, 3.0, 48.0);
    syncPhotoZoomUI();
  });
  document.getElementById('pp-photo-zoom-out')?.addEventListener('click', () => {
    camRig.photoDist = THREE.MathUtils.clamp(camRig.photoDist + 4.5, 3.0, 48.0);
    syncPhotoZoomUI();
  });

  document.getElementById('pp-btn-compass')?.addEventListener('click', () => {
    state.precisionFarmMode = !state.precisionFarmMode;
    if (state.precisionFarmMode && state.birdEyeOverride) setPhotoMode(false);
    camRig.targetYaw = Math.atan2(player.pos.x, player.pos.z);
    updateHUD();
    showToast(state.precisionFarmMode
      ? '🧭 중앙 별빛 기둥 정렬 & [T 정밀 농사 조감도(38°) ON]!'
      : '🧭 중앙 별빛 기둥 방향 정렬 (눈높이 수평 뷰 복귀)');
  });
  document.getElementById('pp-btn-zone-toggle')?.addEventListener('click', () => enterOrExitHouse('planet'));

  document.getElementById('pp-btn-mini-wardrobe')?.addEventListener('click', () => openDressupStudio());
  document.getElementById('pp-btn-decorate-open')?.addEventListener('click', () => toggleBuilderMode(true));

  document.getElementById('pp-bd-rot-btn')?.addEventListener('click', () => {
    state.previewRotY = ((state.previewRotY || 0) + Math.PI / 2) % (Math.PI * 2);
  });
  document.getElementById('pp-bd-expand-btn')?.addEventListener('click', () => openModal('pp-modal-expand'));
  document.getElementById('pp-bd-close-btn')?.addEventListener('click', () => toggleBuilderMode(false));

  document.getElementById('pp-btn-radial-toggle')?.addEventListener('click', () => {
    if (radialWheelOpen) closeRadialWheel();
    else openRadialWheel();
  });
  document.getElementById('pp-radial-wheel-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'pp-radial-wheel-overlay') closeRadialWheel();
  });
  document.querySelectorAll('.pp-radial-slot').forEach((slot) => {
    slot.addEventListener('pointerenter', () => {
      const t = RADIAL_TOOLS.find((x) => x.id === slot.dataset.rtool);
      const pill = document.getElementById('pp-radial-center-pill');
      if (t && pill) pill.textContent = isToolUnlocked(t.id) ? `${t.icon} ${t.name} · ${t.sub}` : (t.unlockHint || '');
    });
    slot.addEventListener('click', (e) => {
      e.stopPropagation();
      if (selectQuickTool(slot.dataset.rtool, false, true)) closeRadialWheel();
    });
  });

  document.getElementById('pp-main-action-btn')?.addEventListener('click', () => handleContextInteraction());
  document.getElementById('pp-target-marker')?.addEventListener('click', () => handleContextInteraction());

  document.getElementById('pp-wq-water-btn')?.addEventListener('click', () => {
    if ((state.worldTree?.level || 0) === 0) systems.plantWishSeedInBed();
    else if (isToolUnlocked('watering')) {
      selectQuickTool('watering', true);
      triggerPlayerAction('water_pour', 0.85);
      systems.waterWishTree();
    } else {
      systems.openSubAppModal('wish_tree');
    }
  });
  document.getElementById('pp-wq-dna-btn')?.addEventListener('click', () => systems.openSubAppModal('wish_tree'));

  document.getElementById('pp-bi-hammer-btn')?.addEventListener('click', () => advanceCottageConstruction());
  document.getElementById('pp-bi-enter-btn')?.addEventListener('click', () => enterOrExitHouse('indoor'));
  document.querySelectorAll('[data-quick-infuse]').forEach((btn) => {
    btn.addEventListener('click', () => infuseHouseWithMineral(btn.dataset.quickInfuse));
  });

  document.getElementById('pp-btn-cheer-village')?.addEventListener('click', () => {
    const vid = state.visitingVillageId;
    const vil = NEIGHBOR_VILLAGES.find((v) => v.id === vid);
    if (!vil) return;
    if (!state.cheeredVillages.includes(vid)) {
      state.cheeredVillages.push(vid);
      state.coins += 80;
      updateHUD();
    }
    spawnBurst(player.pos, '#FB7185');
    showToast(`❤️ 응원 하트 전송! (+80 G) ${vil.recipeHint}`);
  });
  document.getElementById('pp-btn-return-home')?.addEventListener('click', () => returnToMyVillage());

  document.getElementById('pp-btn-unlock-confirm')?.addEventListener('click', () => {
    document.getElementById('pp-tool-unlock-modal')?.classList.add('hidden');
    if (toolUnlockStage?.equipToolId) selectQuickTool(toolUnlockStage.equipToolId, true);
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
}

// ==================== STEP 6: 현재 메인 퀘스트 목표 3D 월드 좌표 반환 (발밑 황금 화살표 & Sky Beacon 연동) ====================
function getActiveQuestTargetPos() {
  if (state.currentZone !== 'planet') return null;
  const m = getActiveTrackedMission();
  if (!m || m.check(state)) return new THREE.Vector3(0, getTerrainHeightWorld(0, 0), 0);

  if (m.id === 'quest_1_wish_seed') {
    if ((state.gatherStats?.twigs || 0) < 3) {
      const tw = resourceNodes.find((n) => n.kind === 'twig_spot');
      if (tw) return new THREE.Vector3(tw.x, getTerrainHeightWorld(tw.x, tw.z), tw.z);
    }
    if ((state.gatherStats?.wildflowers || 0) < 2) {
      const fl = resourceNodes.find((n) => n.kind === 'wildflower_spot');
      if (fl) return new THREE.Vector3(fl.x, getTerrainHeightWorld(fl.x, fl.z), fl.z);
    }
    return new THREE.Vector3(0, getTerrainHeightWorld(0, 0), 0);
  }
  if (m.id === 'quest_2_sapling') {
    if ((state.inventory.seawater || 0) < 1 && (state.inventory.purified_water || 0) < 1) {
      const sw = resourceNodes.find((n) => n.kind === 'seawater_spot');
      if (sw) return new THREE.Vector3(sw.x, getTerrainHeightWorld(sw.x, sw.z), sw.z);
    }
    if ((state.inventory.purified_water || 0) < 1) {
      return new THREE.Vector3(PURIFIER_POS.x, getTerrainHeightWorld(PURIFIER_POS.x, PURIFIER_POS.z), PURIFIER_POS.z);
    }
    return new THREE.Vector3(0, getTerrainHeightWorld(0, 0), 0);
  }
  if (m.targetHint === 'shipping_box') {
    return new THREE.Vector3(SHIPPING_BOX_POS.x, getTerrainHeightWorld(SHIPPING_BOX_POS.x, SHIPPING_BOX_POS.z), SHIPPING_BOX_POS.z);
  }
  if (m.targetHint === 'fish' && fishEntities.length) {
    return new THREE.Vector3(fishEntities[0].baseX, getTerrainHeightWorld(fishEntities[0].baseX, fishEntities[0].baseZ), fishEntities[0].baseZ);
  }
  if (m.targetHint === 'mineral_vein') {
    const mv = resourceNodes.find((n) => n.kind === 'mineral_vein');
    if (mv) return new THREE.Vector3(mv.x, getTerrainHeightWorld(mv.x, mv.z), mv.z);
  }
  return new THREE.Vector3(0, getTerrainHeightWorld(0, 0), 0);
}

// ==================== STEP 7: 카메라 스프링암 레이캐스터 건물 관통 방지 & 외벽 반투명 페이드 ====================
function restoreFadedBuildingMaterials() {
  for (const [mat, orig] of fadedMaterialsMap.entries()) {
    mat.transparent = orig.transparent;
    mat.opacity = orig.opacity;
  }
  fadedMaterialsMap.clear();
}

function applyCameraSpringArmAndFade(focusPt, desiredCamPos) {
  restoreFadedBuildingMaterials();
  if (state.currentZone !== 'planet' || !buildingFadeTargets.length) {
    camera.position.copy(desiredCamPos);
    return;
  }

  const rayDir = new THREE.Vector3().subVectors(desiredCamPos, focusPt);
  const fullDist = rayDir.length();
  if (fullDist < 0.5) {
    camera.position.copy(desiredCamPos);
    return;
  }
  rayDir.normalize();
  camAntiClipRay.set(focusPt, rayDir);
  camAntiClipRay.near = 0.2;
  camAntiClipRay.far = fullDist;

  const hits = camAntiClipRay.intersectObjects(buildingFadeTargets, true);
  if (hits.length > 0) {
    const hitDist = hits[0].distance;
    // 장애물 앞쪽으로 카메라를 부드럽게 당겨 건물 내부 관통 원천 차단 + 외벽 반투명 페이드(opacity 0.28)!
    const safeDist = Math.max(2.2, hitDist - 0.55);
    camera.position.copy(focusPt).addScaledVector(rayDir, safeDist);

    const hitRoot = buildingFadeTargets.find((b) => {
      let cur = hits[0].object;
      while (cur) {
        if (cur === b) return true;
        cur = cur.parent;
      }
      return false;
    });
    if (hitRoot) {
      hitRoot.traverse((n) => {
        if (!n.isMesh) return;
        const mats = Array.isArray(n.material) ? n.material : [n.material];
        mats.forEach((m) => {
          if (!m) return;
          if (!fadedMaterialsMap.has(m)) {
            fadedMaterialsMap.set(m, { transparent: m.transparent, opacity: m.opacity });
          }
          m.transparent = true;
          m.opacity = 0.28;
        });
      });
    }
  } else {
    camera.position.copy(desiredCamPos);
  }
}

const waterBatchDummy = new THREE.Object3D();
let lastRegionHudId = '';

// ==================== 메인 루프 (볼류메트릭 스카이 · 2단계 걷기➔질주 · 340m 프론티어 · Box3 벽면 슬라이딩 · 카메라 스프링암 · 포토 줌) ====================
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
  lastTime = now;
  const tSec = now * 0.001;

  if (toolUnlockStage && !document.getElementById('pp-tool-unlock-modal')?.classList.contains('hidden')) {
    toolUnlockStage.holder.children.forEach((ch, idx) => {
      ch.rotation.y += dt * 2.0;
      ch.position.y = Math.sin(tSec * 2.8 + idx) * 0.08;
    });
    toolUnlockStage.renderer.render(toolUnlockStage.scene, toolUnlockStage.camera);
    return;
  }

  if (dressupStudio?.open) {
    dressupStudio.yaw = THREE.MathUtils.lerp(dressupStudio.yaw, dressupStudio.targetYaw, 1 - Math.exp(-10 * dt));
    if (dressupStudio.waveTimer > 0) dressupStudio.waveTimer = Math.max(0, dressupStudio.waveTimer - dt);
    if (dressupStudio.mesh) {
      dressupStudio.mesh.rotation.y = dressupStudio.yaw;
      applyAvatarJointAnimation(dressupStudio.mesh, { studioIdle: true, waveTimer: dressupStudio.waveTimer }, now);
    }
    const sm = 1 - Math.exp(-8.5 * dt);
    dressupStudio.camCur.camY = THREE.MathUtils.lerp(dressupStudio.camCur.camY, dressupStudio.camGoal.camY, sm);
    dressupStudio.camCur.lookY = THREE.MathUtils.lerp(dressupStudio.camCur.lookY, dressupStudio.camGoal.lookY, sm);
    dressupStudio.camCur.dist = THREE.MathUtils.lerp(dressupStudio.camCur.dist, dressupStudio.camGoal.dist, sm);
    dressupStudio.camera.position.set(0, dressupStudio.camCur.camY, dressupStudio.camCur.dist);
    dressupStudio.camera.lookAt(0, dressupStudio.camCur.lookY, 0);
    dressupStudio.renderer.render(dressupStudio.scene, dressupStudio.camera);
    return;
  }

  // 1) STEP 2: 2단계 가속 이동 (0~1.1s 걷기 3.8m/s ➔ >=1.1s 전력 질주 7.4m/s + 3D 바람 부스트 링 + 발먼지/풀잎 칩 + Box3 벽면 슬라이딩!)
  let ix = (player.keys.d ? 1 : 0) - (player.keys.a ? 1 : 0) + joystick.vecX;
  let iz = (player.keys.s ? 1 : 0) - (player.keys.w ? 1 : 0) + joystick.vecY;
  const mag = Math.hypot(ix, iz);
  let moving = false;

  if (!introActive && mag > 0.06) {
    moving = true;
    player.moveHoldTime += dt;
    const targetSprint = player.moveHoldTime >= 1.1 ? 1.0 : 0.0;
    if (targetSprint > 0.5 && !player.boostRingTriggered) {
      player.boostRingTriggered = true;
      spawnWindBoostRing(player.pos);
    }
    player.sprintFactor = THREE.MathUtils.lerp(player.sprintFactor, targetSprint, Math.min(1, dt * 6.5));
    player.speed = THREE.MathUtils.lerp(player.walkSpeed, player.sprintSpeed, player.sprintFactor);

    const nx = ix / Math.max(1, mag);
    const nz = iz / Math.max(1, mag);
    const sinY = Math.sin(camRig.yaw);
    const cosY = Math.cos(camRig.yaw);
    const moveX = nx * cosY + nz * sinY;
    const moveZ = -nx * sinY + nz * cosY;

    // STEP 1: 4단계 물리 서브스테핑(4x Sub-stepping) + 원-원 접선 슬라이딩 + 원-박스 벽면 슬라이딩 + 수면 장벽!
    resolvePlayerMovementWithSubstepping(moveX, moveZ, player.speed, dt);

    const nextYaw = Math.atan2(moveX, moveZ);
    const yawDelta = Math.atan2(Math.sin(nextYaw - player.prevFacingYaw), Math.cos(nextYaw - player.prevFacingYaw));
    player.turnBank = THREE.MathUtils.lerp(player.turnBank, THREE.MathUtils.clamp(yawDelta * 8.0, -1, 1), Math.min(1, dt * 10));
    player.prevFacingYaw = nextYaw;
    player.facingYaw = nextYaw;
    player.bobPhase += dt * (9.2 + player.sprintFactor * 6.5);

    // 걸음 주기에 맞춰 3D 발먼지/풀잎 칩 & 질주 바람 잔상 발생!
    player.stepDustCooldown -= dt;
    if (player.stepDustCooldown <= 0 && player.onGround) {
      player.stepDustCooldown = player.sprintFactor > 0.5 ? 0.16 : 0.34;
      spawnFootstepDust(player.pos, player.sprintFactor > 0.5);
    }
    if (player.sprintFactor > 0.55) {
      player.windTrailCooldown -= dt;
      if (player.windTrailCooldown <= 0) {
        player.windTrailCooldown = 0.09;
        spawnSprintWindTrail(player.pos, player.facingYaw);
      }
    }
  } else {
    player.moveHoldTime = 0;
    player.boostRingTriggered = false;
    player.sprintFactor = THREE.MathUtils.lerp(player.sprintFactor, 0, Math.min(1, dt * 8));
    player.turnBank = THREE.MathUtils.lerp(player.turnBank, 0, Math.min(1, dt * 10));
  }

  // 현재 탐험 중인 4대 프론티어 지역명 실시간 HUD 갱신
  const curRegId = getFrontierRegionAt(player.pos.x, player.pos.z);
  if (curRegId !== lastRegionHudId) {
    lastRegionHudId = curRegId;
    const regMeta = FRONTIER_REGIONS.find((r) => r.id === curRegId);
    const regEl = document.getElementById('pp-region-pill');
    if (regEl && regMeta) {
      regEl.textContent = regMeta.name;
      regEl.style.borderColor = regMeta.color;
    }
  }

  const groundY = getTerrainHeightWorld(player.pos.x, player.pos.z);
  if (!player.onGround) {
    player.velY -= 17.5 * dt;
    player.pos.y += player.velY * dt;
    if (player.pos.y <= groundY) {
      player.pos.y = groundY;
      player.velY = 0;
      player.onGround = true;
    }
  } else {
    player.pos.y = THREE.MathUtils.lerp(player.pos.y, groundY, Math.min(1, dt * 16));
  }

  let actionProg = 0;
  if (player.actionType) {
    player.actionElapsed += dt;
    actionProg = player.actionElapsed / Math.max(0.1, player.actionDuration);
    if (player.actionElapsed >= player.actionDuration) {
      player.actionType = null;
      actionProg = 0;
    }
  }

  if (worldAvatarMesh) {
    worldAvatarMesh.position.set(player.pos.x, player.pos.y, player.pos.z);
    const diff = Math.atan2(Math.sin(player.facingYaw - worldAvatarMesh.rotation.y), Math.cos(player.facingYaw - worldAvatarMesh.rotation.y));
    worldAvatarMesh.rotation.y += diff * Math.min(1, dt * 12);

    applyAvatarJointAnimation(worldAvatarMesh, {
      moving,
      sprintFactor: player.sprintFactor,
      turnBank: player.turnBank,
      bobPhase: player.bobPhase,
      actionType: player.actionType,
      actionProg,
      studioIdle: false,
      activeTool: state.decorateMode ? 'hammer' : state.activeTool
    }, now);
  }

  // ==================== STEP 1.2 & STEP 7: 스마트 카메라 + [📷 포토] 줌 버그 완전 수정 + 스프링암 건물 관통 방지 ====================
  const isPhotoMode = Boolean(state.birdEyeOverride);
  const isTacticalOverview = !isPhotoMode && (state.decorateMode || state.precisionFarmMode);
  let desiredPitch = camRig.targetPitchDeg;
  let desiredDist = camRig.targetDist;
  let targetFocus = new THREE.Vector3(player.pos.x, player.pos.y + 0.92, player.pos.z);

  if (cocoCloseupActive && state.currentZone === 'planet') {
    const cy = getTerrainHeightWorld(COCO_GUIDE_POS.x, COCO_GUIDE_POS.z);
    desiredPitch = 11.5;
    desiredDist = 4.6;
    targetFocus.set((COCO_GUIDE_POS.x + 0) * 0.65, cy + 1.15, (COCO_GUIDE_POS.z + 0) * 0.65);
  } else if (isPhotoMode) {
    // STEP 7: [📷 포토] 모드 시 카메라 줌 잠금 100% 해제 (3.0m 초근접 ~ 48.0m 프론티어 전경!)
    desiredPitch = camRig.photoPitchDeg;
    desiredDist = camRig.photoDist;
    targetFocus.set(player.pos.x, player.pos.y + 1.15, player.pos.z);
  } else if (isTacticalOverview) {
    desiredPitch = 38.0;
    desiredDist = 11.5;
    targetFocus.set(player.pos.x, player.pos.y + 0.90, player.pos.z);
  }

  const smCam = 1 - Math.exp(-7.5 * dt);
  camRig.yaw = THREE.MathUtils.lerp(camRig.yaw, camRig.targetYaw, smCam);
  camRig.pitchDeg = THREE.MathUtils.lerp(camRig.pitchDeg, desiredPitch, smCam);
  camRig.dist = THREE.MathUtils.lerp(camRig.dist, desiredDist, smCam);
  camRig.focus.lerp(targetFocus, smCam);

  const pitchRad = THREE.MathUtils.degToRad(camRig.pitchDeg);
  const hDist = Math.cos(pitchRad) * camRig.dist;
  const vDist = Math.sin(pitchRad) * camRig.dist;

  const rawDesiredCamPos = new THREE.Vector3(
    camRig.focus.x + Math.sin(camRig.yaw) * hDist,
    camRig.focus.y + vDist,
    camRig.focus.z + Math.cos(camRig.yaw) * hDist
  );
  // STEP 1: 캐릭터 어깨 높이에서 카메라로 스프링암 레이캐스터 발사 ➔ 건물 외벽 앞쪽으로 즉시 당겨 내부 노출 100% 차단!
  const shoulderOrigin = new THREE.Vector3(player.pos.x, player.pos.y + 1.35, player.pos.z);
  applyCameraSpringArmAndFade(shoulderOrigin, rawDesiredCamPos);

  const aimPoint = camRig.focus.clone();
  if (!isTacticalOverview && !cocoCloseupActive && !isPhotoMode) {
    aimPoint.y = player.pos.y + 1.32;
  }
  camera.lookAt(aimPoint);

  // 2) STEP 1: 볼류메트릭 스카이 구름/새 + 3D 풀잎 바람 & 캐릭터 0.8m 근접 물리 젖힘(uPlayerPos) 업데이트!
  if (skyDomeMesh?.userData?.updateSky) {
    skyDomeMesh.userData.updateSky(dt, tSec);
  }
  if (planetRefs?.grassWindUniforms) {
    planetRefs.grassWindUniforms.uWindTime.value = tSec;
    planetRefs.grassWindUniforms.uPlayerPos?.value.copy(player.pos);
  }
  if (planetRefs?.frontierGrassWindUniforms) {
    planetRefs.frontierGrassWindUniforms.uWindTime.value = tSec;
    planetRefs.frontierGrassWindUniforms.uPlayerPos?.value.copy(player.pos);
  }

  // STEP 6: 발밑 3D 황금 퀘스트 내비게이션 화살표 링 & 은은한 목표 마커
  const qTargetPos = getActiveQuestTargetPos();
  if (underfootGuideRing && skyBeaconMesh) {
    const showGuide = state.currentZone === 'planet' && !state.decorateMode && !state.birdEyeOverride && !introActive && !state.visitingVillageId && qTargetPos;
    underfootGuideRing.visible = Boolean(showGuide);
    skyBeaconMesh.visible = Boolean(showGuide);
    if (showGuide) {
      const distToQ = Math.hypot(qTargetPos.x - player.pos.x, qTargetPos.z - player.pos.z);
      underfootGuideRing.position.set(player.pos.x, player.pos.y + 0.04, player.pos.z);
      underfootGuideRing.rotation.y = Math.atan2(qTargetPos.x - player.pos.x, qTargetPos.z - player.pos.z);
      const pulse = 1.0 + Math.sin(tSec * 4.5) * 0.08;
      underfootGuideRing.userData.arrowMesh.scale.setScalar(pulse);
      underfootGuideRing.userData.trailDots.forEach((dot, idx) => {
        const wave = ((tSec * 2.2 + idx * 0.25) % 1);
        dot.position.z = 1.8 + wave * 3.8;
        dot.visible = distToQ > 5.0;
      });
      skyBeaconMesh.position.set(qTargetPos.x, qTargetPos.y, qTargetPos.z);
      skyBeaconMesh.userData.baseRing.scale.setScalar(1.0 + Math.sin(tSec * 3.2) * 0.12);
      skyBeaconMesh.userData.beam.rotation.y += dt * 0.6;
    }
  }

  // STEP 4: 고깔콘 제거 후 은은한 2px 반딧불 회전 & 근접 포커스 링 호흡 애니메이션
  for (const n of resourceNodes) {
    if (n.mesh?.userData?.lootFireflies) {
      n.mesh.userData.lootFireflies.rotation.y += dt * 1.1;
    }
  }
  if (proximityFocusRing?.visible && proximityFocusRing.userData?.ring) {
    const ps = 1.0 + Math.sin(tSec * 5.0) * 0.08;
    proximityFocusRing.userData.ring.scale.setScalar(ps);
  }
  if (purifierMesh) {
    if (purifierMesh.userData?.lootFireflies) purifierMesh.userData.lootFireflies.rotation.y += dt * 1.0;
    if (purifierMesh.userData.dripDrop) {
      const dropT = (tSec * 1.8) % 1;
      purifierMesh.userData.dripDrop.position.y = 1.12 - dropT * 0.38;
    }
  }
  if (worldTreeMesh?.userData?.sunlitDust) {
    worldTreeMesh.userData.sunlitDust.rotation.y += dt * 0.25;
  }

  // STEP 3: 나무에서 흔들어 떨어진 악마의 열매 중력 낙하(g=9.8) & 통통 2회 바운스 물리 시뮬레이션!
  for (const df of droppedFruits) {
    if (df.mesh?.userData?.lootFireflies) df.mesh.userData.lootFireflies.rotation.y += dt * 1.4;
    if (df.settled) {
      if (df.mesh?.userData?.fruitMesh) df.mesh.userData.fruitMesh.rotation.y += dt * 0.85;
      continue;
    }
    df.vy -= 9.8 * dt;
    df.mesh.position.x += df.vx * dt;
    df.mesh.position.y += df.vy * dt;
    df.mesh.position.z += df.vz * dt;
    df.mesh.rotation.y += dt * 3.8;
    const gy = getTerrainHeightWorld(df.mesh.position.x, df.mesh.position.z) + 0.05;
    if (df.mesh.position.y <= gy) {
      df.mesh.position.y = gy;
      if (df.bounces < 2 && Math.abs(df.vy) > 0.85) {
        df.vy = Math.abs(df.vy) * 0.44;
        df.vx *= 0.62;
        df.vz *= 0.62;
        df.bounces++;
      } else {
        df.vx = 0;
        df.vy = 0;
        df.vz = 0;
        df.settled = true;
      }
    }
  }

  // STEP 6: 생태계 공명 파동(Biome Resonance Wave) & 12그루 위성 나무 미세 흔들림
  for (let i = resonanceWaves.length - 1; i >= 0; i--) {
    const rw = resonanceWaves[i];
    rw.life -= dt;
    rw.radius += dt * 22.0;
    const sc = rw.radius / 2.2;
    rw.mesh.scale.setScalar(sc);
    rw.mesh.material.opacity = Math.max(0, (rw.life / 1.8) * 0.92);
    if (rw.life <= 0) {
      scene.remove(rw.mesh);
      resonanceWaves.splice(i, 1);
    }
  }
  for (const st of satelliteTrees) {
    st.mesh.rotation.z = Math.sin(tSec * 1.1 + st.index) * 0.018;
  }

  if (cocoGuideMesh) {
    const baseCy = getTerrainHeightWorld(COCO_GUIDE_POS.x, COCO_GUIDE_POS.z);
    if (cocoGuideMesh.userData.cocoBody) {
      cocoGuideMesh.userData.cocoBody.position.y = Math.sin(tSec * 2.2) * 0.08;
    }
    if (cocoGuideMesh.userData.auraPoints) {
      cocoGuideMesh.userData.auraPoints.rotation.y += dt * 0.8;
    }
    cocoGuideMesh.position.y = baseCy;
  }
  if (shippingBoxMesh) {
    if (shippingBoxBounce > 0) {
      shippingBoxBounce = Math.max(0, shippingBoxBounce - dt);
      const b = 1 + Math.sin(shippingBoxBounce * 22) * 0.18 * (shippingBoxBounce / 0.65);
      shippingBoxMesh.scale.set(1 / Math.sqrt(b), b, 1 / Math.sqrt(b));
    } else {
      shippingBoxMesh.scale.set(1, 1, 1);
    }
  }

  for (const tr of treeEntities) {
    if (tr.shakeTimer > 0) {
      tr.shakeTimer = Math.max(0, tr.shakeTimer - dt);
      const decay = tr.shakeTimer / 0.72;
      tr.mesh.rotation.z = Math.sin(tr.shakeTimer * 36) * 0.12 * decay * tr.shakeDir;
    } else {
      tr.mesh.rotation.z = THREE.MathUtils.lerp(tr.mesh.rotation.z, Math.sin(tSec * 1.0 + tr.x) * 0.01, dt * 5);
    }
    // STEP 3: 수관 아래 매달린 악마의 열매들이 바람에 자연스럽게 살랑임!
    for (const fm of (tr.mesh?.userData?.fruitMeshes || [])) {
      if (!fm.visible) continue;
      const ph = fm.userData.hangPhase || 0;
      fm.rotation.z = Math.sin(tSec * 2.1 + ph) * 0.14;
      fm.rotation.x = Math.cos(tSec * 1.7 + ph) * 0.09;
    }
    if (tr.fruitCount < (tr.mesh?.userData?.fruitMeshes?.length || 2)) {
      tr.respawnTimer += dt;
      if (tr.respawnTimer >= 18) {
        tr.respawnTimer = 0;
        tr.fruitCount = tr.mesh?.userData?.fruitMeshes?.length || 2;
        (tr.mesh?.userData?.fruitMeshes || []).forEach((f) => { f.visible = true; });
      }
    }
  }

  if (worldTreeMesh?.userData) {
    if (worldTreeMesh.userData.fishOrbit) worldTreeMesh.userData.fishOrbit.rotation.y += dt * 0.72;
    if (worldTreeMesh.userData.swingPivot) worldTreeMesh.userData.swingPivot.rotation.x = Math.sin(tSec * 1.8) * 0.16;
    if (worldTreeMesh.userData.floatingCrystal) worldTreeMesh.userData.floatingCrystal.rotation.y += dt * 1.2;
    if (worldTreeMesh.userData.auraPoints) worldTreeMesh.userData.auraPoints.rotation.y += dt * 0.45;
  }
  if (cabinHouseMesh?.userData?.dustGroup) {
    cabinHouseMesh.userData.dustGroup.rotation.y += dt * 0.6;
  }

  for (const f of fishEntities) {
    f.mesh.position.x = f.baseX + Math.sin(tSec * 1.1 + f.phase) * 1.3;
    f.mesh.position.z = f.baseZ + Math.cos(tSec * 0.9 + f.phase) * 0.9;
    f.mesh.rotation.y = Math.atan2(Math.cos(tSec * 1.1 + f.phase), -Math.sin(tSec * 0.9 + f.phase));
  }

  for (const p of state.cropPlots) {
    if (p.cropId && p.watered && p.stage < 2) {
      p.growTimer = (p.growTimer || 0) + dt;
      if (p.growTimer >= 8) {
        p.stage = 2;
        mountCropPlot(p);
      }
    }
  }

  for (let i = poppingDrops.length - 1; i >= 0; i--) {
    const d = poppingDrops[i];
    d.age += dt;
    d.vy -= 9.8 * dt;
    d.mesh.position.x += d.vx * dt;
    d.mesh.position.y += d.vy * dt;
    d.mesh.position.z += d.vz * dt;
    d.mesh.rotation.y += dt * 5;
    const gy = getTerrainHeightWorld(d.mesh.position.x, d.mesh.position.z) + 0.15;
    if (d.mesh.position.y < gy) {
      d.mesh.position.y = gy;
      d.vy = Math.abs(d.vy) * 0.35;
    }
    if (d.age >= d.maxAge) {
      scene.remove(d.mesh);
      poppingDrops.splice(i, 1);
    }
  }

  // STEP 7: 180개 물방울 InstancedMesh 배치 + 무지개 아치 그룹 + 확장 링 + 스파크 통합 물리 업데이트!
  for (let i = fxParticles.length - 1; i >= 0; i--) {
    const p = fxParticles[i];
    p.life -= dt;
    if (p.isWaterBatch) {
      p.age += dt;
      for (let k = 0; k < p.dropData.length; k++) {
        const dd = p.dropData[k];
        const tLocal = Math.max(0, p.age - dd.delay);
        if (tLocal <= 0) {
          waterBatchDummy.scale.setScalar(0.001);
        } else {
          const px = dd.x + dd.vx * tLocal;
          const py = dd.y + dd.vy * tLocal - 4.9 * tLocal * tLocal;
          const pz = dd.z + dd.vz * tLocal;
          waterBatchDummy.position.set(px, Math.max(getTerrainHeightWorld(px, pz) + 0.05, py), pz);
          waterBatchDummy.scale.setScalar(dd.scale);
        }
        waterBatchDummy.updateMatrix();
        p.mesh.setMatrixAt(k, waterBatchDummy.matrix);
      }
      p.mesh.instanceMatrix.needsUpdate = true;
      p.mesh.material.opacity = Math.max(0, Math.min(0.92, p.life * 1.4));
    } else if (p.isGroupFade) {
      p.mesh.position.addScaledVector(p.vel, dt);
      const op = Math.max(0, Math.min(0.58, p.life * 0.65));
      p.mesh.traverse((ch) => { if (ch.isMesh && ch.material) ch.material.opacity = op; });
    } else {
      if (p.vel) {
        p.vel.y -= (p.gravity || 5.0) * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
      }
      if (p.expandRate) {
        const s = p.mesh.scale.x + p.expandRate * dt;
        p.mesh.scale.setScalar(s);
      }
      if (p.spin) p.mesh.rotation.x += dt * p.spin;
      if (p.spinY) p.mesh.rotation.y += dt * p.spinY;
      if (p.mesh.material) p.mesh.material.opacity = Math.max(0, Math.min(1, p.life * 1.35));
    }
    if (p.life <= 0) {
      scene.remove(p.mesh);
      fxParticles.splice(i, 1);
    }
  }

  if (state.decorateMode) {
    updateBuilderGhostSnap();
  } else {
    tickPrompt();
  }

  if (composer) composer.render();
  else renderer.render(scene, camera);
}

// ==================== 2단계 인트로 & GLB 프리로드 연동 ====================
function setupTwoStageIntro() {
  const overlay = document.getElementById('pp-intro-overlay');
  const whiteSplash = document.getElementById('pp-intro-white-splash');
  const loadTxt = document.getElementById('pp-intro-load-txt');
  const loadPct = document.getElementById('pp-intro-load-pct');
  const loadFill = document.getElementById('pp-intro-load-fill');
  const loaderCard = document.getElementById('pp-intro-loader-card');
  const btnRow = document.getElementById('pp-intro-btn-row');

  if (!overlay) {
    introActive = false;
    return;
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      setTimeout(() => whiteSplash?.classList.add('hide'), 1800);
    });
  });

  let pct = 20;
  const setPct = (v, txt) => {
    pct = Math.max(pct, Math.min(100, Math.round(v)));
    if (loadFill) loadFill.style.width = `${pct}%`;
    if (loadPct) loadPct.textContent = `${pct}%`;
    if (txt && loadTxt) loadTxt.textContent = txt;
  };

  const progTimer = setInterval(() => {
    if (pct < 85) setPct(pct + 15, 'Meshy 리얼 3D GLB 월드 구성 중...');
  }, 250);

  // 모든 8종 GLB 에셋이 실제로 로드 완료되면 100% 달성 & 즉시 3D 아바타/월드 갱신!
  preloadPetitGLBModels(() => {
    clearInterval(progTimer);
    setPct(100, '리얼 3D GLB 에셋 100% 로드 완료!');
    rebuildWorld();
    refreshAvatarVisuals();
    setTimeout(() => {
      loaderCard?.classList.add('hidden');
      btnRow?.classList.remove('hidden');
    }, 150);
  });

  const dismiss = (msg) => {
    introActive = false;
    overlay.classList.add('fade-out');
    setTimeout(() => overlay.classList.add('hidden'), 450);
    if (msg) showToast(msg);
  };

  document.getElementById('pp-btn-new-game')?.addEventListener('click', () => {
    resetToNewGame(true);
    dismiss('🌱 별지기 코코가 새로운 여행자님을 맞이합니다!');
  });

  document.getElementById('pp-btn-continue-game')?.addEventListener('click', () => {
    loadState();
    cocoCloseupActive = false;
    document.getElementById('pp-coco-dialog')?.classList.add('hidden');
    rebuildWorld();
    refreshAvatarVisuals();
    applyAtmosphere();
    updateHUD();
    dismiss('🌿 저장된 내 초원 별로 돌아왔어요!');
  });
}

function bootstrap() {
  const hadSave = loadState();
  mountUI(hadSave);

  systems = createSystemsController({
    state,
    showToast,
    saveState,
    rebuildWorld,
    updateHUD,
    openModal,
    closeModal,
    checkAndTriggerQuestUnlocks,
    warpToNeighborVillage,
    returnToMyVillage,
    spawnWorldTreeNutrientParticles,
    triggerBiomeResonanceWave,
    syncRadialWheelUI,
    infuseHouseWithMineral,
    resetToNewGame
  });

  initThree();
  bindEvents();
  player.pos.set(0.4, getTerrainHeightWorld(0.4, 5.2), 5.2);
  ensurePlayerSafeFromBuildings();
  syncRadialWheelUI(state.activeTool || 'hand');
  updateHUD();
  setupTwoStageIntro();

  window.__ppDebug = {
    player,
    state,
    camera,
    camRig,
    scene,
    renderer,
    systems,
    GRID_N,
    TILE_SIZE,
    ELEV_STEP,
    WORLD_HALF_EXTENT,
    STARTER_CABIN_POS,
    PURIFIER_POS,
    SHIPPING_BOX_POS,
    COCO_GUIDE_POS,
    PLAYER_UNIT_HEIGHT,
    resetToNewGame,
    closeCocoPrologueDialog,
    getLogicalViewport,
    getTerrainHeightWorld,
    getFrontierRegionAt,
    treeEntities,
    satelliteTrees,
    cylinderColliders,
    aabbColliders,
    buildingColliders,
    droppedFruits,
    rebuildAllSceneColliders,
    fishEntities,
    cropMeshes,
    getResourceNodes: () => resourceNodes,
    getWorldTreeMesh: () => worldTreeMesh,
    getCocoGuideMesh: () => cocoGuideMesh,
    getShippingBoxMesh: () => shippingBoxMesh,
    getPurifierMesh: () => purifierMesh,
    getCabinHouseMesh: () => cabinHouseMesh,
    getWorldAvatarMesh: () => worldAvatarMesh,
    getPlanetRefs: () => planetRefs,
    getLoadedGLBStatus,
    openRadialWheel,
    closeRadialWheel,
    openDressupStudio,
    closeDressupStudio,
    toggleBuilderMode,
    selectQuickTool,
    handleContextInteraction,
    advanceCottageConstruction,
    infuseHouseWithMineral,
    showToolUnlockCelebration,
    triggerBiomeResonanceWave,
    spawnWaterStreamParticles,
    spawnChopSlashVFX,
    warpToNeighborVillage,
    returnToMyVillage,
    rebuildWorld,
    updateHUD
  };

  requestAnimationFrame(animate);
}

bootstrap();
