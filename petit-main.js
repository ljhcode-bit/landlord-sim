// 쁘띠 플래닛(Petit Planet) — 100% Meshy 리얼 3D GLB · InstancedMesh 풀잎 · 코코 스토리 · 출하 상자 · 스마트 오토 스왑 메인 엔진
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import {
  CRAFT_MATERIALS,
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
  gridToWorld,
  worldToGrid,
  getCurvedDomeOffset,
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

import { getSkyGradientTexture, getStardustGlowTexture } from './petit-textures.js';
import { preloadPetitGLBModels, instantiateGLB, getLoadedGLBStatus, PLAYER_UNIT_HEIGHT } from './petit-glb-loader.js';
import { createSystemsController } from './petit-systems.js';

const SAVE_KEY = 'petit_planet_meshy_glb_v13';
const STARTER_CABIN_POS = { x: -12.8, z: -6.2 };
const SHIPPING_BOX_POS = { x: -10.2, z: 0.4 };
const COCO_GUIDE_POS = { x: 2.6, z: 2.1 };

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
      landscaped: 0
    },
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
let shippingBoxBounce = 0;
let cabinHouseMesh = null;
let mintTargetFrame = null;
let ghostGroup = null;
let stardustPoints = null;

const cropMeshes = new Map();
const placedMeshes = new Map();
const treeEntities = [];
const resourceNodes = [];
const fishEntities = [];
const fxParticles = [];
const poppingDrops = [];

const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2(0, 0);
let currentSnapPose = null;
let currentTargetInfo = null;
let movingOriginBackup = null;

let toolUnlockStage = null;
let dressupStudio = null;

// STEP 1.2: 평소 y=2.1m · 거리 6.0m · 피치 12° 낮은 수평 카메라 / 꾸미기·정밀농사 시 38° · 높이 7.5m 조감도 자동 전환!
const camRig = {
  yaw: 0.0,
  targetYaw: 0.0,
  pitchDeg: 12.0,
  targetPitchDeg: 12.0,
  dist: 6.0,
  targetDist: 6.0,
  focus: new THREE.Vector3(0, 1.0, 5.2)
};

const player = {
  pos: new THREE.Vector3(0, 0, 5.2),
  velY: 0,
  onGround: true,
  facingYaw: Math.PI,
  speed: 6.8,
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
  if (!g) return dome;
  const cell = state.terrain[g.gz]?.[g.gx];
  if (!cell) return dome;
  if (cell.water) {
    return cell.decal === 'wood_bridge' ? dome + 0.14 : dome - 0.28;
  }
  return cell.h * ELEV_STEP + dome;
}

// ==================== STEP 6.3: 중복 없는 클린 가로 HUD & 코코 스토리 대화창 & 슬림 글래스 독 마운트 ====================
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

  container.innerHTML = `
    <div id="petit-planet-canvas-wrap"></div>

    <!-- STEP 1.3: 2단계 인트로 (1단계 흰 바탕 로고 -> 2단계 타이틀 & 0 골드 새 게임) -->
    <div id="pp-intro-overlay">
      <div id="pp-intro-white-splash">
        <svg width="116" height="116" viewBox="0 0 120 120" fill="none" aria-label="Petit Planet Studio Logo">
          <circle cx="60" cy="64" r="42" fill="#E8F8EE" stroke="#2D7A47" stroke-width="4"/>
          <path d="M24 76 C42 66, 78 66, 96 76 C88 96, 32 96, 24 76 Z" fill="#2D7A47"/>
          <rect x="55" y="46" width="10" height="26" rx="4" fill="#6E4726"/>
          <circle cx="60" cy="38" r="20" fill="#22C55E"/>
          <circle cx="46" cy="44" r="13" fill="#16A34A"/>
          <circle cx="74" cy="44" r="13" fill="#4ADE80"/>
          <circle cx="88" cy="24" r="5" fill="#FACC15"/>
        </svg>
        <div style="font-size:18px;font-weight:900;color:#14532D;letter-spacing:0.06em;">PETIT PLANET STUDIO</div>
      </div>

      <div class="pp-intro-hero-box">
        <div class="pp-intro-badge">🌿 100% REAL 3D GLB LUSH NATURE LIFE SIM</div>
        <h1 class="pp-intro-title">쁘띠 플래닛 : 소원의 세계수</h1>
        <p class="pp-intro-sub">리얼 3D 대자연 오픈필드 · 별지기 코코의 소원의 씨앗 · 물 고인 3D 밭고랑 & 자유 지형 변형</p>

        <div id="pp-intro-loader-card">
          <div class="pp-intro-load-row">
            <span id="pp-intro-load-txt">Meshy 3D GLB 에셋 로드 중...</span>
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

    <!-- STEP 6.3: 중복 없는 클린 가로 HUD -->
    <div id="pp-hud-root">
      <!-- 좌상단: 골드/레벨 + 메인 퀘스트 가이드 -->
      <div class="pp-hud-top-left">
        <div class="pp-stat-row">
          <div class="pp-stat-pill">💰 <span id="pp-coin-val" class="gold-txt">0</span> G</div>
          <div class="pp-stat-pill">🌿 Lv.<span id="pp-lv-val">1</span></div>
          <div class="pp-stat-pill" id="pp-tree-title-pill" style="cursor:pointer;" title="소원의 씨앗 DNA 연구소 열기">🌱 <span id="pp-wt-short">빈 소원 화단</span></div>
        </div>
        <div id="pp-mission-tracker" class="pp-mission-guide pp-interactive" title="메인 퀘스트 로드맵 보기">
          <span class="pp-mission-dot">⦿</span>
          <span id="pp-mission-txt">메인 임무 1 · [소원의 씨앗 심기]</span>
        </div>
      </div>

      <!-- 우상단: 이웃 마을 · 도감 · 가방 · 설정/리셋 (깔끔한 4종 구성) -->
      <div class="pp-hud-top-right">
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

      <!-- STEP 2.1: 별지기 가이드 NPC '코코'(coco.glb) 프롤로그 내러티브 대화창 -->
      <div id="pp-coco-dialog" class="hidden">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
          <span style="background:linear-gradient(135deg,#F59E0B,#EAB308);color:#0F172A;font-size:11.5px;font-weight:900;padding:3px 11px;border-radius:999px;">✨ 별지기 가이드 · 코코 (Coco)</span>
          <span style="font-size:11px;color:#BAE6FD;">중앙 별빛 기둥이 언제든 길을 안내해요</span>
        </div>
        <p style="margin:0 0 10px;font-size:13px;line-height:1.58;font-weight:700;color:#F8FAFC;">
          "여행자님, 잠든 초원 별에 오신 걸 환영해요! 중앙 화단에 <strong style="color:#86EFAC;">'소원의 씨앗'</strong>을 심고 이 별의 나무, 작물, 바다 물고기, 희귀 광물을 영양분으로 주세요. 어떤 재료를 먹이느냐에 따라 세상에 하나뿐인 여행자님만의 <strong style="color:#FDE047;">세계수</strong>로 자라나 별을 깨울 거예요!"
        </p>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" id="pp-coco-start-btn" class="pp-btn pp-btn-sage" style="padding:7px 18px;font-size:12.5px;">🌱 소원의 씨앗 여정 시작하기</button>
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
          <span id="pp-wq-exp" style="font-size:11.5px;color:#BAE6FD;">나뭇가지·들꽃으로 씨앗 심기</span>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          <button type="button" id="pp-wq-water-btn" class="pp-btn pp-btn-sage" style="padding:5px 12px;font-size:12px;">🌱 씨앗 심기 / 💧 물주기</button>
          <button type="button" id="pp-wq-dna-btn" class="pp-btn pp-btn-butter" style="padding:5px 12px;font-size:12px;">🧪 재료 영양분 투입 (DNA 변이)</button>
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
          <button type="button" class="pp-btn" data-quick-infuse="star_crystal" style="padding:4px 8px;font-size:11px;background:#E0F2FE;">🔮 크리스탈 온실</button>
          <button type="button" class="pp-btn" data-quick-infuse="moonstone" style="padding:4px 8px;font-size:11px;background:#EEF2FF;">🌙 오로라 달빛</button>
          <button type="button" class="pp-btn" data-quick-infuse="sun_amber" style="padding:4px 8px;font-size:11px;background:#FEF3C7;">☀️ 골든 로열</button>
        </div>
      </div>

      <!-- 좌하단: 이동 조이스틱 + [📷 포토] · [🧭 나침반/정밀농사] (중복 제거 클린 구성!) -->
      <div id="pp-joystick-zone">
        <div id="pp-joy-base"><div id="pp-joy-knob"></div></div>
      </div>

      <div id="pp-play-bottom-bar" class="pp-hud-bottom-left">
        <button type="button" id="pp-btn-snap" class="pp-mini-pill-btn" title="포토 조망 카메라 전환">📷 포토</button>
        <button type="button" id="pp-btn-compass" class="pp-mini-pill-btn" title="중앙 별빛 기둥 방향 보기 & 정밀 농사(T)">🧭 나침반 · 정밀농사(T)</button>
        <button type="button" id="pp-btn-zone-toggle" class="pp-mini-pill-btn hidden">🌿 초원으로 나가기</button>
      </div>

      <!-- 우하단: [👗 코디] · [🔨 꾸미기] · [⬆️ 점프] + 스마트 액션/도구 링 (중복 없는 우하단 통합!) -->
      <div id="pp-right-cluster" class="pp-hud-bottom-right">
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end;margin-right:2px;">
          <div style="display:flex;gap:6px;">
            <button type="button" id="pp-btn-mini-wardrobe" class="pp-mini-pill-btn">👗 코디</button>
            <button type="button" id="pp-btn-decorate-open" class="pp-mini-pill-btn">🔨 꾸미기</button>
            <button type="button" id="pp-btn-jump" class="pp-mini-pill-btn">⬆️ 점프</button>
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

      <!-- STEP 5: 화면을 가리지 않는 하단 슬림 글래스 독(Dock) -->
      <div id="pp-builder-dock" class="hidden">
        <div class="pp-bd-header">
          <div class="pp-bd-tabs" id="pp-bd-tabs"></div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" id="pp-bd-rot-btn" class="pp-btn" style="padding:4px 9px;font-size:11px;background:#E2E8F0;">🔄 90° 회전(R)</button>
            <button type="button" id="pp-bd-expand-btn" class="pp-btn" style="padding:4px 9px;font-size:11px;background:#DBEAFE;">📐 실내 확장</button>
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

    <!-- [🎉 새 3D 도구 획득!] 회전 축하 모달 -->
    <div id="pp-tool-unlock-modal" class="hidden">
      <div class="pp-unlock-card">
        <div style="display:inline-block;background:linear-gradient(135deg,#F97316,#EAB308);color:#fff;font-size:11.5px;font-weight:900;padding:4px 12px;border-radius:999px;">
          🎉 메인 퀘스트 달성 · 새 3D 도구 해금!
        </div>
        <canvas id="pp-tool-unlock-canvas" width="220" height="170"></canvas>
        <div id="pp-unlock-title" style="font-size:18px;font-weight:900;color:#0F172A;margin-bottom:5px;">💧 3D 물뿌리개 & 🪓 3D 도끼 해금!</div>
        <div id="pp-unlock-desc" style="font-size:12.5px;color:#475569;margin-bottom:14px;">나무·밭·물가 앞에 다가가면 스마트 오토 스왑으로 자동 장착됩니다!</div>
        <button type="button" id="pp-btn-unlock-confirm" class="pp-btn pp-btn-sage" style="padding:10px 24px;font-size:14px;">✨ 양손에 장착하고 계속하기</button>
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
  scene.fog = new THREE.FogExp2(0x88C8F2, 0.0058);

  camera = new THREE.PerspectiveCamera(50, vp.width / Math.max(1, vp.height), 0.15, 380);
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
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  wrap.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.HemisphereLight(0x2575FC, 0x1E5631, 2.1));
  scene.environment = pmrem.fromScene(envScene).texture;
  pmrem.dispose();

  skyDomeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(225, 32, 24),
    new THREE.MeshBasicMaterial({ map: getSkyGradientTexture('day', '#2575FC'), side: THREE.BackSide, fog: false })
  );
  scene.add(skyDomeMesh);

  scene.add(new THREE.AmbientLight(0xFFFFFF, 0.20));

  hemiLight = new THREE.HemisphereLight(0x74B9FF, 0x183A22, 0.65);
  hemiLight.position.set(0, 48, 0);
  scene.add(hemiLight);

  sunLight = new THREE.DirectionalLight(0xFFF8EA, 2.30);
  sunLight.position.set(30, 46, 26);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 150;
  const d = 44;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  rimLight = new THREE.DirectionalLight(0x94D2FF, 0.85);
  rimLight.position.set(-26, 20, -28);
  scene.add(rimLight);

  const pCnt = 120;
  const pArr = new Float32Array(pCnt * 3);
  for (let i = 0; i < pCnt; i++) {
    pArr[i * 3] = (Math.random() - 0.5) * 68;
    pArr[i * 3 + 1] = 0.8 + Math.random() * 9.5;
    pArr[i * 3 + 2] = (Math.random() - 0.5) * 68;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
  stardustPoints = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.30,
      map: getStardustGlowTexture(),
      color: 0xFFFBEB,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  scene.add(stardustPoints);

  mintTargetFrame = buildMintTargetGridFrame(2.62);
  mintTargetFrame.visible = false;
  scene.add(mintTargetFrame);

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
  skyDomeMesh.material.map = getSkyGradientTexture('day', originCfg.skyDay || '#2575FC');
  skyDomeMesh.material.needsUpdate = true;
  scene.fog = new THREE.FogExp2(new THREE.Color(originCfg.fogDay || '#88C4EE'), 0.0058);
}

// ==================== 월드 빌드 (100% Meshy GLB 오브젝트 배치) ====================
function clearWorldEntities() {
  if (worldGroup) {
    scene.remove(worldGroup);
    worldGroup = null;
  }
  cropMeshes.clear();
  placedMeshes.clear();
  treeEntities.length = 0;
  resourceNodes.length = 0;
  fishEntities.length = 0;
  planetRefs = null;
  indoorRefs = null;
  worldTreeMesh = null;
  cocoGuideMesh = null;
  shippingBoxMesh = null;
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

  // 1) 대자연 지형 + InstancedMesh 수천 개 입체 3D 풀잎 & 들꽃 바람 셰이더
  planetRefs = buildPlanetTerrainMesh(state.terrain, envColors, seasonCfg);
  worldGroup.add(planetRefs.root);

  // 2) 중앙 소원의 세계수(world_tree.glb) + 48m 3D 별빛 기둥(Starlight Beacon)
  worldTreeMesh = buildCustomWorldTreeMesh(activeWt);
  worldTreeMesh.position.set(0, getTerrainHeightWorld(0, 0), 0);
  worldGroup.add(worldTreeMesh);

  // 3) 중앙 화단 옆 별지기 가이드 NPC 코코(coco.glb)
  cocoGuideMesh = buildCocoGuideMesh();
  cocoGuideMesh.position.set(COCO_GUIDE_POS.x, getTerrainHeightWorld(COCO_GUIDE_POS.x, COCO_GUIDE_POS.z), COCO_GUIDE_POS.z);
  cocoGuideMesh.rotation.y = -0.45;
  worldGroup.add(cocoGuideMesh);

  // 4) 오두막 & 밭 바로 옆 3D 나무 출하 상자(shipping_box.glb)
  shippingBoxMesh = buildShippingBoxMesh();
  shippingBoxMesh.position.set(SHIPPING_BOX_POS.x, getTerrainHeightWorld(SHIPPING_BOX_POS.x, SHIPPING_BOX_POS.z), SHIPPING_BOX_POS.z);
  shippingBoxMesh.rotation.y = 0.55;
  worldGroup.add(shippingBoxMesh);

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

  // 7) 풍성한 대자연 거목(tree.glb)
  for (const tr of state.plantedTrees) {
    mountTreeEntity(tr, seasonCfg);
  }

  // 8) 나뭇가지 · 들꽃 · 절벽 희귀 광맥 · 해변 물고기(fish.glb)
  const twigCoords = [[-4.0, 3.2], [4.2, 2.8], [-2.8, -3.8], [5.0, -3.2], [-7.8, -1.0], [7.2, 3.6]];
  twigCoords.forEach(([tx, tz], i) => {
    const id = `twig_${i}`;
    const m = buildTwigNodeMesh(id);
    m.position.set(tx, getTerrainHeightWorld(tx, tz), tz);
    m.rotation.y = i * 1.1;
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'twig_spot', mesh: m, x: tx, z: tz });
  });

  const flowerCoords = [[-2.0, 6.2], [2.8, 5.8], [-5.8, 2.2], [5.8, -5.6], [2.0, -5.0]];
  flowerCoords.forEach(([fx, fz], i) => {
    const id = `wflower_${i}`;
    const m = buildWildflowerNodeMesh(id);
    m.position.set(fx, getTerrainHeightWorld(fx, fz), fz);
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'wildflower_spot', mesh: m, x: fx, z: fz });
  });

  const veinSpecs = [
    { x: -14.8, z: -18.0, type: 'star_crystal' },
    { x: 0.0, z: -20.2, type: 'moonstone' },
    { x: 14.8, z: -18.2, type: 'sun_amber' },
    { x: -21.2, z: -6.5, type: 'star_crystal' },
    { x: 22.0, z: -7.0, type: 'moonstone' },
    { x: 21.0, z: 4.0, type: 'sun_amber' }
  ];
  veinSpecs.forEach((v, i) => {
    const id = `vein_${i}`;
    const m = buildMineralVeinMesh(id, v.type);
    m.position.set(v.x, getTerrainHeightWorld(v.x, v.z), v.z);
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'mineral_vein', mineralType: v.type, mesh: m, x: v.x, z: v.z });
  });

  const fishCoords = [[-11.5, 25.0], [-4.8, 25.6], [1.8, 25.2], [8.5, 25.8], [15.5, 25.0]];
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

function spawnWaterStreamParticles(fromPos, toPos) {
  const dir = new THREE.Vector3(toPos.x - fromPos.x, 0, toPos.z - fromPos.z);
  if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
  dir.normalize();
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      new THREE.MeshPhysicalMaterial({ color: '#60A5FA', emissive: '#2563EB', emissiveIntensity: 0.45, roughness: 0.06, clearcoat: 1.0, transparent: true, opacity: 0.92 })
    );
    const sp = (i / 18) * 0.65;
    m.position.set(fromPos.x + dir.x * (0.5 + sp), fromPos.y + 1.0 - sp * 0.3, fromPos.z + dir.z * (0.5 + sp));
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(dir.x * 1.7 + (Math.random() - 0.5) * 0.8, -1.5 - Math.random(), dir.z * 1.7 + (Math.random() - 0.5) * 0.8),
      gravity: 4.5,
      life: 0.75
    });
  }
}

function spawnSparkParticles(pos, hex = '#38BDF8') {
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.075, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#FEF08A' : hex, transparent: true, opacity: 1 })
    );
    m.position.set(pos.x, pos.y + 0.65, pos.z);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 3.6, 2.1 + Math.random() * 2.2, (Math.random() - 0.5) * 3.6),
      gravity: 6.5,
      life: 0.85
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

// ==================== 퀘스트 도구 해금 모달 ====================
function ensureToolUnlockStage() {
  if (toolUnlockStage) return toolUnlockStage;
  const canvas = document.getElementById('pp-tool-unlock-canvas');
  if (!canvas) return null;

  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(36, 220 / 170, 0.1, 20);
  cam.position.set(0, 0.15, 2.65);
  cam.lookAt(0, 0, 0);

  const ren = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  ren.setSize(220, 170);
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping;

  sc.add(new THREE.AmbientLight(0xffffff, 0.50));
  const kl = new THREE.DirectionalLight(0xFFF8EA, 2.3);
  kl.position.set(3, 5, 4);
  sc.add(kl);
  sc.add(new THREE.HemisphereLight(0x88C8FF, 0x1E4628, 0.85));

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
    const spacing = tools.length === 1 ? 0 : 0.72;
    tools.forEach((tid, idx) => {
      const m = build3DToolMesh(tid);
      const box = new THREE.Box3().setFromObject(m);
      const center = box.getCenter(new THREE.Vector3());
      m.position.sub(center);
      const wrap = new THREE.Group();
      wrap.add(m);
      wrap.position.x = (idx - (tools.length - 1) * 0.5) * spacing;
      wrap.rotation.z = -0.25;
      wrap.scale.setScalar(0.85);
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
function harvestTreeEntity(tree) {
  if (!tree || state.visitingVillageId) return;
  if (!isToolUnlocked('axe')) {
    showToast('🔒 거목을 베려면 [메인 임무 1]을 완료해 🪓 3D 도끼를 해금하세요!');
    return;
  }
  selectQuickTool('axe', true);
  player.facingYaw = Math.atan2(tree.x - player.pos.x, tree.z - player.pos.z);
  triggerPlayerAction('axe_chop', 0.78);
  tree.shakeTimer = 0.68;
  tree.shakeDir = Math.random() < 0.5 ? 1 : -1;

  const origin = new THREE.Vector3(tree.x, tree.baseY, tree.z);
  spawnBurst(new THREE.Vector3(tree.x, tree.baseY + 2.8, tree.z), '#4ADE80');
  spawnPoppingDrop(origin, '#8C5832', true);
  spawnPoppingDrop(origin, '#6E4326', true);

  if (tree.fruitCount > 0) {
    tree.fruitCount--;
    const fm = (tree.mesh?.userData?.fruitMeshes || []).find((f) => f.visible);
    if (fm) fm.visible = false;
    if (tree.variant === 'fruit') {
      spawnPoppingDrop(origin, '#DC2626', false);
      systems.addInv('herb_berry', 1);
    } else {
      spawnPoppingDrop(origin, '#784421', false);
      systems.addInv('acorn', 1);
    }
  }

  systems.addInv('wood', 2);
  state.gatherStats.trees = (state.gatherStats.trees || 0) + 1;
  systems.grantNatureExp(15, '🪓 거목 벌목 성공! 🪵 통나무+2 · 🌰 도토리/열매 획득!');
  checkAndTriggerQuestUnlocks();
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
    systems.grantNatureExp(24, `⛏️ 광맥 채광! ${ed.icon} ${ed.mineralName} +1 획득!`);
  } else if (node.kind === 'wildflower_spot') {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.82);
    systems.addInv('wildflower', 1);
    systems.addInv('clover', 1);
    state.gatherStats.wildflowers = (state.gatherStats.wildflowers || 0) + 1;
    spawnBurst(node.mesh.position, '#FACC15');
    systems.grantNatureExp(10, '🌼 향기로운 들꽃 +1 채집!');
  } else {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.82);
    systems.addInv('twig', 1);
    state.gatherStats.twigs = (state.gatherStats.twigs || 0) + 1;
    spawnBurst(node.mesh.position, '#4ADE80');
    systems.grantNatureExp(10, '🌿 나뭇가지 +1 채집!');
  }

  worldGroup.remove(node.mesh);
  const snap = { ...node, mesh: null };
  resourceNodes.splice(idx, 1);
  setTimeout(() => {
    if (state.currentZone !== 'planet' || !worldGroup || state.visitingVillageId) return;
    const m = snap.kind === 'mineral_vein'
      ? buildMineralVeinMesh(snap.id, snap.mineralType)
      : snap.kind === 'wildflower_spot'
        ? buildWildflowerNodeMesh(snap.id)
        : buildTwigNodeMesh(snap.id);
    m.position.set(snap.x, getTerrainHeightWorld(snap.x, snap.z), snap.z);
    worldGroup.add(m);
    resourceNodes.push({ ...snap, mesh: m });
  }, 14000);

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
  } else if (kind === 'twig_spot' || kind === 'wildflower_spot' || kind === 'mineral_vein') {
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

    spawnWaterStreamParticles(target.position, player.pos);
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
    systems.grantNatureExp(20, `🎣 챔질 성공! [${names[pick]}] 획득! 📦 출하 상자에 판매하거나 세계수에 투입해 보세요!`);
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
}

// ==================== 근접 타겟 감지 + 스마트 오토 스왑 + 정밀 농사 플로팅 UI ====================
function tickPrompt() {
  const marker = document.getElementById('pp-target-marker');
  const promptEl = document.getElementById('pp-interact-prompt');
  const cropCard = document.getElementById('pp-crop-float-card');
  const wishBar = document.getElementById('pp-wish-quick-bar');
  const buildBar = document.getElementById('pp-build-infuse-bar');

  if (state.decorateMode || introActive || dressupStudio?.open || cocoCloseupActive) {
    marker?.classList.add('hidden');
    cropCard?.classList.add('hidden');
    wishBar?.classList.add('hidden');
    buildBar?.classList.add('hidden');
    if (mintTargetFrame) mintTargetFrame.visible = false;
    currentTargetInfo = null;
    return;
  }

  let best = null;
  let bestDist = 4.6;

  const consider = (mesh, wx, wy, wz, label, kind, extra = null) => {
    const d = Math.hypot(player.pos.x - wx, player.pos.z - wz);
    if (d < bestDist) {
      bestDist = d;
      best = { mesh, pos: new THREE.Vector3(wx, wy, wz), label, kind, extra };
    }
  };

  if (state.currentZone === 'planet') {
    if (worldTreeMesh) {
      const wtLv = state.visitingVillageId ? 5 : (state.worldTree?.level || 0);
      const lbl = wtLv === 0 ? '🌱 빈 소원 화단에 씨앗 심기' : '🌳 소원의 세계수 관리 · 영양분 투입';
      consider(worldTreeMesh, 0, getTerrainHeightWorld(0, 0) + 1.4, 0, lbl, 'wish_seed');
    }
    if (cocoGuideMesh) {
      consider(cocoGuideMesh, COCO_GUIDE_POS.x, getTerrainHeightWorld(COCO_GUIDE_POS.x, COCO_GUIDE_POS.z) + 1.6, COCO_GUIDE_POS.z, '✨ 별지기 코코와 대화하기', 'coco_guide');
    }
    if (shippingBoxMesh && !state.visitingVillageId) {
      consider(shippingBoxMesh, SHIPPING_BOX_POS.x, getTerrainHeightWorld(SHIPPING_BOX_POS.x, SHIPPING_BOX_POS.z) + 1.4, SHIPPING_BOX_POS.z, '📦 출하 상자에 수확물 즉시 판매하기', 'shipping_box');
    }
    if (cabinHouseMesh) {
      const lbl = (!state.cottageBuild.upgraded && state.activeTool === 'hammer' && isToolUnlocked('hammer'))
        ? `🔨 코티지 4단계 증축 (${state.cottageBuild.progress}%)`
        : '🚪 코티지 실내로 들어가기';
      consider(cabinHouseMesh, STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z) + 1.8, STARTER_CABIN_POS.z + 2.2, lbl, 'building');
    }
    for (const p of state.cropPlots) {
      const m = cropMeshes.get(p.id);
      if (!m) continue;
      const py = getTerrainHeightWorld(p.x, p.z);
      const lbl = !p.tilled
        ? '🚜 삽으로 밭고랑 일구기'
        : !p.cropId
          ? '🌱 모종 씨앗 파종하기'
          : p.stage >= 2
            ? '✋ 다 자란 작물 수확하기!'
            : '💧 물뿌리개로 물주기';
      consider(m, p.x, py + 0.55, p.z, lbl, 'crop_plot', p);
    }
    for (const tr of treeEntities) {
      consider(tr.mesh, tr.x, tr.baseY + 1.8, tr.z, '🪓 거목 벌목 · 통나무 채집', 'tree_spot');
    }
    for (const n of resourceNodes) {
      const ny = getTerrainHeightWorld(n.x, n.z);
      const lbl = n.kind === 'mineral_vein'
        ? '⛏️ 희귀 광맥 채광하기'
        : n.kind === 'wildflower_spot'
          ? '🌼 야생 들꽃 채집하기'
          : '🌿 나뭇가지 줍기';
      consider(n.mesh, n.x, ny + 0.55, n.z, lbl, n.kind);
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
    return;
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
        state.avatar.parts[st.activeCat] = picked;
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
        state.avatar.dyes[st.activeCat][st.dyeSlot] = swBtn.dataset.duHex;
        // 상의 염색에도 동기화해 GLB 투톤 틴트 즉시 반영!
        state.avatar.dyes.top = [...state.avatar.dyes[st.activeCat]];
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
        camRig.targetPitchDeg = THREE.MathUtils.clamp(camRig.targetPitchDeg + dy * 0.06, 8.0, 26.0);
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

  wrap.addEventListener('wheel', (e) => {
    const delta = THREE.MathUtils.clamp(e.deltaY * 0.0035, -0.85, 0.85);
    camRig.targetDist = THREE.MathUtils.clamp(camRig.targetDist + delta, 4.6, 10.5);
  }, { passive: true });

  document.getElementById('pp-coco-start-btn')?.addEventListener('click', () => closeCocoPrologueDialog());
  document.getElementById('pp-mission-tracker')?.addEventListener('click', () => systems.openSubAppModal('missions'));
  document.getElementById('pp-tree-title-pill')?.addEventListener('click', () => systems.openSubAppModal('wish_tree'));

  document.getElementById('pp-top-neighbors')?.addEventListener('click', () => systems.openSubAppModal('neighbor_visit'));
  document.getElementById('pp-top-gallery')?.addEventListener('click', () => systems.openSubAppModal('gallery'));
  document.getElementById('pp-top-bag')?.addEventListener('click', () => systems.openSubAppModal('mat_bag'));
  document.getElementById('pp-top-settings')?.addEventListener('click', () => systems.openSubAppModal('settings'));

  document.getElementById('pp-btn-snap')?.addEventListener('click', () => {
    state.birdEyeOverride = !state.birdEyeOverride;
    document.getElementById('pp-btn-snap')?.classList.toggle('active', state.birdEyeOverride);
    showToast(state.birdEyeOverride ? '📷 포토 와이드 뷰 전환!' : '📷 낮은 눈높이 수평 뷰 복귀!');
  });
  document.getElementById('pp-btn-compass')?.addEventListener('click', () => {
    state.precisionFarmMode = !state.precisionFarmMode;
    // 나침반: 중앙 별빛 기둥(0, 0) 방향으로 시점 부드럽게 정렬!
    camRig.targetYaw = Math.atan2(player.pos.x, player.pos.z);
    updateHUD();
    showToast(state.precisionFarmMode
      ? '🧭 중앙 별빛 기둥 정렬 & [T 정밀 농사 조감도(38°) ON]!'
      : '🧭 중앙 별빛 기둥 방향 정렬 (눈높이 수평 뷰 복귀)');
  });
  document.getElementById('pp-btn-zone-toggle')?.addEventListener('click', () => enterOrExitHouse('planet'));

  document.getElementById('pp-btn-mini-wardrobe')?.addEventListener('click', () => openDressupStudio());
  document.getElementById('pp-btn-decorate-open')?.addEventListener('click', () => toggleBuilderMode(true));
  document.getElementById('pp-btn-jump')?.addEventListener('click', () => {
    if (player.onGround) {
      player.velY = 6.8;
      player.onGround = false;
    }
  });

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

// ==================== 메인 루프 (STEP 1.2 스마트 다이나믹 뷰 전환 & InstancedMesh 풀잎 바람 & GLB 애니메이션) ====================
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
  lastTime = now;
  const tSec = now * 0.001;

  if (toolUnlockStage && !document.getElementById('pp-tool-unlock-modal')?.classList.contains('hidden')) {
    toolUnlockStage.holder.children.forEach((ch, idx) => {
      ch.rotation.y += dt * 1.9;
      ch.position.y = Math.sin(tSec * 3.0 + idx) * 0.05;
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

  // 1) 캐릭터 이동 & 지형 언덕 등반
  let ix = (player.keys.d ? 1 : 0) - (player.keys.a ? 1 : 0) + joystick.vecX;
  let iz = (player.keys.s ? 1 : 0) - (player.keys.w ? 1 : 0) + joystick.vecY;
  const mag = Math.hypot(ix, iz);
  let moving = false;

  if (!introActive && mag > 0.06) {
    moving = true;
    const nx = ix / Math.max(1, mag);
    const nz = iz / Math.max(1, mag);
    const sinY = Math.sin(camRig.yaw);
    const cosY = Math.cos(camRig.yaw);
    const moveX = nx * cosY + nz * sinY;
    const moveZ = -nx * sinY + nz * cosY;

    const nextX = THREE.MathUtils.clamp(player.pos.x + moveX * player.speed * dt, -33.5, 33.5);
    const nextZ = THREE.MathUtils.clamp(player.pos.z + moveZ * player.speed * dt, -33.5, 31.5);

    let canStep = true;
    if (state.currentZone === 'planet') {
      const curG = worldToGrid(player.pos.x, player.pos.z);
      const nxtG = worldToGrid(nextX, nextZ);
      if (nxtG) {
        const nxtCell = state.terrain[nxtG.gz]?.[nxtG.gx];
        const curCell = curG ? state.terrain[curG.gz]?.[curG.gx] : null;
        if (nxtCell?.water && nxtCell.decal !== 'wood_bridge' && nxtG.gz < 21) canStep = false;
        if (curCell && nxtCell && !nxtCell.water && (nxtCell.h - (curCell.h || 0)) >= 2) canStep = false;
      }
      if (Math.hypot(nextX - STARTER_CABIN_POS.x, nextZ - STARTER_CABIN_POS.z) < 2.6) canStep = false;
    }

    if (canStep) {
      player.pos.x = nextX;
      player.pos.z = nextZ;
    }
    player.facingYaw = Math.atan2(moveX, moveZ);
    player.bobPhase += dt * 11.5;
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
      bobPhase: player.bobPhase,
      actionType: player.actionType,
      actionProg,
      studioIdle: false,
      activeTool: state.decorateMode ? 'hammer' : state.activeTool
    }, now);
  }

  // ==================== STEP 1.2: 스마트 다이나믹 뷰 전환 (평소 12°·2.1m 수평뷰 ↔ 꾸미기·정밀농사 38°·7.5m 조감도 ↔ 코코 줌인) ====================
  const isTacticalOverview = state.decorateMode || state.precisionFarmMode || state.birdEyeOverride;
  let desiredPitch = camRig.targetPitchDeg;
  let desiredDist = camRig.targetDist;
  let targetFocus = new THREE.Vector3(player.pos.x, player.pos.y + 0.85, player.pos.z);

  if (cocoCloseupActive && state.currentZone === 'planet') {
    // 프롤로그 코코 줌인 카메라: 중앙 화단과 가이드 코코(coco.glb)를 따뜻하게 클로즈업!
    const cy = getTerrainHeightWorld(COCO_GUIDE_POS.x, COCO_GUIDE_POS.z);
    desiredPitch = 11.5;
    desiredDist = 4.6;
    targetFocus.set((COCO_GUIDE_POS.x + 0) * 0.65, cy + 1.15, (COCO_GUIDE_POS.z + 0) * 0.65);
  } else if (isTacticalOverview) {
    // STEP 1.2: [🔨 꾸미기]나 [T 정밀 농사 모드] ON 시 각도 38°, 높이 7.5m 조감도로 부드럽게(lerp) 자동 상승!
    // sin(38°) * 10.72 + 0.90 = 7.50m 정확 달성!
    desiredPitch = 38.0;
    desiredDist = 10.72;
    targetFocus.set(player.pos.x, player.pos.y + 0.90, player.pos.z);
  }

  const smCam = 1 - Math.exp(-6.8 * dt);
  camRig.yaw = THREE.MathUtils.lerp(camRig.yaw, camRig.targetYaw, smCam);
  camRig.pitchDeg = THREE.MathUtils.lerp(camRig.pitchDeg, desiredPitch, smCam);
  camRig.dist = THREE.MathUtils.lerp(camRig.dist, desiredDist, smCam);
  camRig.focus.lerp(targetFocus, smCam);

  const pitchRad = THREE.MathUtils.degToRad(camRig.pitchDeg);
  const hDist = Math.cos(pitchRad) * camRig.dist;
  const vDist = Math.sin(pitchRad) * camRig.dist;

  // 평소 dist=6.0m, pitch=12° 일 때 sin(12°)*6.0 + 0.85 = 정확히 y = player.y + 2.10m 달성!
  camera.position.set(
    camRig.focus.x + Math.sin(camRig.yaw) * hDist,
    camRig.focus.y + vDist,
    camRig.focus.z + Math.cos(camRig.yaw) * hDist
  );
  const aimPoint = camRig.focus.clone();
  if (!isTacticalOverview && !cocoCloseupActive) {
    aimPoint.y = player.pos.y + 1.32;
  }
  camera.lookAt(aimPoint);

  // 2) InstancedMesh 수천 개 입체 3D 풀잎 바람 셰이더 업데이트 + 코코 & 출하 상자 애니메이션
  if (planetRefs?.grassWindUniforms) {
    planetRefs.grassWindUniforms.uWindTime.value = tSec;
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
      const decay = tr.shakeTimer / 0.68;
      tr.mesh.rotation.z = Math.sin(tr.shakeTimer * 36) * 0.12 * decay * tr.shakeDir;
    } else {
      tr.mesh.rotation.z = THREE.MathUtils.lerp(tr.mesh.rotation.z, Math.sin(tSec * 1.0 + tr.x) * 0.01, dt * 5);
    }
    if (tr.fruitCount < 3) {
      tr.respawnTimer += dt;
      if (tr.respawnTimer >= 18) {
        tr.respawnTimer = 0;
        tr.fruitCount = 3;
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

  for (let i = fxParticles.length - 1; i >= 0; i--) {
    const p = fxParticles[i];
    p.life -= dt;
    p.vel.y -= (p.gravity || 5.0) * dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    if (p.spin) p.mesh.rotation.x += dt * p.spin;
    p.mesh.material.opacity = Math.max(0, Math.min(1, p.life * 1.3));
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
    infuseHouseWithMineral,
    resetToNewGame
  });

  initThree();
  bindEvents();
  player.pos.set(0.4, getTerrainHeightWorld(0.4, 5.2), 5.2);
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
    STARTER_CABIN_POS,
    SHIPPING_BOX_POS,
    COCO_GUIDE_POS,
    PLAYER_UNIT_HEIGHT,
    resetToNewGame,
    closeCocoPrologueDialog,
    getLogicalViewport,
    getTerrainHeightWorld,
    treeEntities,
    fishEntities,
    cropMeshes,
    getResourceNodes: () => resourceNodes,
    getWorldTreeMesh: () => worldTreeMesh,
    getCocoGuideMesh: () => cocoGuideMesh,
    getShippingBoxMesh: () => shippingBoxMesh,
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
    warpToNeighborVillage,
    returnToMyVillage,
    rebuildWorld,
    updateHUD
  };

  requestAnimationFrame(animate);
}

bootstrap();
