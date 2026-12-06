// 쁘띠 플래닛(Petit Planet) — 리얼 대자연 오픈필드 · 수평 눈높이 카메라 · 소원의 세계수 · 4탭 조경/지형변형 · 정밀 농사 메인 엔진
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
  SYNERGY_SETS,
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

const SAVE_KEY = 'petit_planet_lush_nature_v12';
const STARTER_CABIN_POS = { x: -11.5, z: -5.5 };

// ==================== 5배 확장 오픈필드 기본 자연 지형 생성기 (중앙 대초원 + 외곽 계단식 흙 절벽 + 남쪽 해변) ====================
function createDefaultOpenFieldTerrain() {
  const grid = [];
  for (let gz = 0; gz < GRID_N; gz++) {
    const row = [];
    for (let gx = 0; gx < GRID_N; gx++) {
      let h = 0;
      let water = false;
      let waterfall = false;
      let decal = null;

      // 북쪽·동쪽·서쪽 외곽 계단식 갈색 흙 절벽 언덕 (자연스럽게 걸어 올라갈 수 있는 1단/2단/3단 단차)
      if (gz <= 1) h = 3;
      else if (gz === 2) h = 2;
      else if (gz === 3 && (gx <= 8 || gx >= 14)) h = 1;

      if (gx <= 1 && gz < 18) h = Math.max(h, 2);
      else if (gx === 2 && gz < 16) h = Math.max(h, 1);

      if (gx >= 22 && gz < 18) h = Math.max(h, 2);
      else if (gx === 21 && gz < 17) h = Math.max(h, 1);

      // 북동쪽 절벽에서 초원 시냇물로 쏟아지는 천연 폭포 & 맑은 시냇물 + 나무 다리
      if (gx === 17 && gz === 2) {
        h = 2;
        waterfall = true;
      }
      if (gx === 17 && gz >= 3 && gz <= 19) {
        h = 0;
        water = true;
        if (gz === 10 || gz === 11) decal = 'wood_bridge';
      }

      // 남쪽 탁 트인 코발트 바다 수변 (gz >= 21)
      if (gz >= 21) {
        h = 0;
        water = true;
      }

      // 초라한 오두막 앞 ~ 중앙 소원 화단을 잇는 자연스러운 시골 오솔길 조금
      if (!water && h === 0 && gz === 11 && gx >= 8 && gx <= 11) {
        decal = 'dirt_path';
      }

      row.push({ h, water, waterfall, decal });
    }
    grid.push(row);
  }
  return grid;
}

function createStarterCropPlots() {
  // 오두막 남쪽 초원에 자리한 초기 2×2 농사 구획 (미경작 상태 포함하여 삽질 ➔ 파종 ➔ 물주기 즉시 체험 가능)
  return [
    { id: 'p0', x: -9.2, z: 4.2, tilled: false, cropId: null, watered: false, stage: 0, growTimer: 0 },
    { id: 'p1', x: -6.8, z: 4.2, tilled: false, cropId: null, watered: false, stage: 0, growTimer: 0 },
    { id: 'p2', x: -9.2, z: 6.6, tilled: false, cropId: null, watered: false, stage: 0, growTimer: 0 },
    { id: 'p3', x: -6.8, z: 6.6, tilled: false, cropId: null, watered: false, stage: 0, growTimer: 0 }
  ];
}

function createStarterTrees() {
  // 66m×66m 드넓은 오픈필드 곳곳에 여유 있고 웅장하게 배치된 다층 거목 14그루
  return [
    { id: 'tr_0', x: -16.5, z: -12.0, variant: 'oak' },
    { id: 'tr_1', x: -6.2, z: -13.5, variant: 'oak' },
    { id: 'tr_2', x: 5.8, z: -13.2, variant: 'fruit' },
    { id: 'tr_3', x: 14.2, z: -12.5, variant: 'oak' },
    { id: 'tr_4', x: -18.0, z: -1.5, variant: 'oak' },
    { id: 'tr_5', x: -16.8, z: 8.5, variant: 'fruit' },
    { id: 'tr_6', x: 8.8, z: -4.2, variant: 'oak' },
    { id: 'tr_7', x: 18.5, z: -2.0, variant: 'oak' },
    { id: 'tr_8', x: 9.5, z: 6.5, variant: 'fruit' },
    { id: 'tr_9', x: 18.8, z: 8.2, variant: 'oak' },
    { id: 'tr_10', x: -14.0, z: 15.2, variant: 'oak' },
    { id: 'tr_11', x: 2.5, z: 14.8, variant: 'oak' },
    { id: 'tr_12', x: 15.0, z: 15.0, variant: 'fruit' },
    { id: 'tr_13', x: -4.8, z: -6.8, variant: 'flower_bush' }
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
      stage: 0,       // 0: 초라한 시작 통나무 오두막, 1~3: 4단계 증축 공사 중, 4: 증축 완공!
      progress: 0,
      upgraded: false,
      infusedMineral: null
    },
    builtNewCottage: false,
    worldTree: {
      level: 0,       // 0: 중앙 빈 소원 화단 ➔ Lv.1~5 절차적 DNA 진화 세계수!
      exp: 0,
      waterCount: 0,
      dna: { forest: 0, sea: 0, mineral: 0, blossom: 0 }
    },
    gatherStats: {
      twigs: 0,
      wildflowers: 0,
      trees: 0,
      crops: 0,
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

// ==================== Three.js 씬 · 카메라 · 조명 · 렌더러 변수 ====================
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
let usePointerRay = false;
let currentSnapPose = null;
let currentTargetInfo = null;
let movingOriginBackup = null;

let toolUnlockStage = null;
let dressupStudio = null;

// STEP 1.3: 낮은 수평 3인칭 백뷰 카메라 리그 (높이 2.15m · 거리 5.8m · 부각 12°)
const camRig = {
  yaw: 0.0,
  targetYaw: 0.0,
  pitchDeg: 12.0,
  targetPitchDeg: 12.0,
  dist: 5.8,
  targetDist: 5.8,
  focus: new THREE.Vector3(0, 1.05, 4.2)
};

const player = {
  pos: new THREE.Vector3(0, 0, 4.6),
  velY: 0,
  onGround: true,
  facingYaw: Math.PI,
  speed: 6.2,
  bobPhase: 0,
  keys: { w: false, a: false, s: false, d: false },
  walkTarget: null,
  draggingLook: false,
  dragPointerId: null,
  dragMovedPx: 0,
  lastPointerX: 0,
  lastPointerY: 0,
  actionType: null,
  actionDuration: 0,
  actionElapsed: 0,
  emoteTimer: 0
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

// ==================== 유틸리티 & 뷰포트 좌표 보정 ====================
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

function resetToNewGame() {
  try {
    localStorage.clear();
  } catch (_) {}
  backupHomeSnapshot = null;
  const fresh = createDefaultState();
  Object.keys(state).forEach((k) => { delete state[k]; });
  Object.assign(state, fresh);
  closeModal('pp-modal-subapp');
  player.pos.set(0, getTerrainHeightWorld(0, 4.6), 4.6);
  player.facingYaw = Math.PI;
  player.walkTarget = null;
  camRig.yaw = 0;
  camRig.targetYaw = 0;
  camRig.pitchDeg = 12.0;
  camRig.targetPitchDeg = 12.0;
  camRig.dist = 5.8;
  camRig.targetDist = 5.8;
  syncRadialWheelUI('hand');
  rebuildWorld();
  refreshAvatarVisuals();
  applyAtmosphere();
  updateHUD();
  saveState();
}

function isToolUnlocked(toolId) {
  if (toolId === 'hand') return true;
  return Array.isArray(state.unlockedTools) && state.unlockedTools.includes(toolId);
}

function getActiveTerrainGrid() {
  return state.terrain;
}

function getTerrainHeightWorld(wx, wz) {
  if (state.currentZone === 'indoor') return 0;
  const g = worldToGrid(wx, wz);
  const dome = getCurvedDomeOffset(wx, wz);
  if (!g) return dome;
  const cell = getActiveTerrainGrid()[g.gz]?.[g.gx];
  if (!cell) return dome;
  if (cell.water) {
    return cell.decal === 'wood_bridge' ? dome + 0.14 : dome - 0.25;
  }
  return cell.h * ELEV_STEP + dome;
}

// ==================== UI 마운트 (2단계 인트로 + 레퍼런스 미니멀 HUD + 4탭 꾸미기 + 드레스업 스튜디오) ====================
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

    <!-- STEP 0.3: 2단계 인트로 (1단계 1.8초 순백 로고 -> 2단계 메인 배경 & 0원 새 게임) -->
    <div id="pp-intro-overlay">
      <div id="pp-intro-white-splash">
        <svg width="116" height="116" viewBox="0 0 120 120" fill="none" aria-label="Petit Planet Lush Studio Emblem">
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
        <div class="pp-intro-badge">🌿 LUSH NATURE OPEN-FIELD 3D LIFE SIM</div>
        <h1 class="pp-intro-title">쁘띠 플래닛 : 소원의 세계수</h1>
        <p class="pp-intro-sub">선명한 대초원과 계단식 절벽, 물이 고인 3D 다랑논, 나만의 재료로 자라나는 커스텀 세계수</p>

        <div id="pp-intro-loader-card">
          <div class="pp-intro-load-row">
            <span id="pp-intro-load-txt">리얼 3D 대자연 월드 준비 중...</span>
            <span id="pp-intro-load-pct">25%</span>
          </div>
          <div class="pp-intro-bar-bg"><div id="pp-intro-load-fill"></div></div>
        </div>

        <div id="pp-intro-btn-row" class="hidden">
          <button type="button" id="pp-btn-new-game" class="pp-intro-cta new-game">🌱 처음부터 시작 (0원 새 게임)</button>
          ${hadSave ? `<button type="button" id="pp-btn-continue-game" class="pp-intro-cta continue-game">▶️ 이어서 하기</button>` : ''}
        </div>
      </div>
    </div>

    <!-- STEP 7.3: 레퍼런스 스타일 미니멀 가로 HUD -->
    <div id="pp-hud-root">
      <!-- 좌상단: 골드/레벨 + 반투명 임무 가이드 -->
      <div class="pp-hud-top-left">
        <div class="pp-stat-row">
          <div class="pp-stat-pill">💰 <span id="pp-coin-val" class="gold-txt">0</span> G</div>
          <div class="pp-stat-pill">🌿 Lv.<span id="pp-lv-val">1</span></div>
          <div class="pp-stat-pill" id="pp-tree-title-pill" style="cursor:pointer;" title="소원의 씨앗 정보 보기">🌱 <span id="pp-wt-short">빈 소원 화단</span></div>
        </div>
        <div id="pp-mission-tracker" class="pp-mission-guide pp-interactive" title="클릭하여 전체 임무 로드맵 보기">
          <span class="pp-mission-dot">⦿</span>
          <span id="pp-mission-txt">메인 임무 1 · [소원의 씨앗 심기]</span>
        </div>
      </div>

      <!-- 우상단: 이웃 마을 · 도감 · 가방 3종 아이콘 -->
      <div class="pp-hud-top-right">
        <button type="button" id="pp-top-neighbors" class="pp-top-icon-btn" title="다른 사람 마을 구경가기">
          <span class="ico">🌐</span><span class="lbl">이웃 마을</span>
        </button>
        <button type="button" id="pp-top-gallery" class="pp-top-icon-btn" title="대자연 도감">
          <span class="ico">📖</span><span class="lbl">도감</span>
        </button>
        <button type="button" id="pp-top-bag" class="pp-top-icon-btn" title="채집·수확 가방">
          <span class="ico">🎒</span><span class="lbl" id="pp-bag-count-lbl">가방</span>
        </button>
      </div>

      <!-- 이웃 마을 방문 중 상단 배너 -->
      <div id="pp-neighbor-visit-banner" class="hidden">
        <span id="pp-nv-label">🌊 카이의 다단 폭포 다랑논 마을 방문 중</span>
        <button type="button" id="pp-btn-cheer-village" class="pp-btn pp-btn-butter" style="padding:4px 11px;font-size:11.5px;">❤️ 응원 하트 & DNA 레시피 힌트</button>
        <button type="button" id="pp-btn-return-home" class="pp-btn pp-btn-sage" style="padding:4px 11px;font-size:11.5px;">🏡 내 마을 복귀</button>
      </div>

      <!-- 월드 오브젝트 타겟 마커 & 정밀 농사 플로팅 작물 정보 UI -->
      <div id="pp-target-marker" class="hidden">
        <div class="pp-tm-ring"><div class="pp-tm-dot"></div></div>
        <div id="pp-interact-prompt">상호작용</div>
      </div>

      <div id="pp-crop-float-card" class="hidden">
        <div id="pp-crop-float-main">⏱ 1일 | <span class="mint-hl">벼 모종 / 작물</span> | 수확: 0/1</div>
        <div id="pp-crop-float-sub" class="seed-row">현재 파종 씨앗: 🌾 벼 모종 (T 정밀 농사 모드)</div>
      </div>

      <!-- 중앙 소원의 씨앗 근접 퀵 바 -->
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

      <!-- 오두막 4단계 증축 & 희귀 광물 변이 퀵 바 -->
      <div id="pp-build-infuse-bar" class="hidden">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong id="pp-bi-title" style="font-size:12.5px;color:#FDE047;">🏡 내 오두막 4단계 증축 공정</strong>
          <span id="pp-bi-edition" style="font-size:11px;color:#93C5FD;">일반 통나무집</span>
        </div>
        <div style="height:8px;background:rgba(255,255,255,0.18);border-radius:999px;overflow:hidden;">
          <div id="pp-bi-fill" style="width:0%;height:100%;background:linear-gradient(90deg,#FACC15,#22C55E);"></div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" id="pp-bi-hammer-btn" class="pp-btn pp-btn-butter" style="padding:4px 10px;font-size:11.5px;">🔨 망치질 증축 (+25%)</button>
          <button type="button" id="pp-bi-enter-btn" class="pp-btn pp-btn-sage" style="padding:4px 10px;font-size:11.5px;">🚪 실내 입장</button>
          <button type="button" class="pp-btn" data-quick-infuse="star_crystal" style="padding:4px 8px;font-size:11px;background:#E0F2FE;">🔮 크리스탈 온실</button>
          <button type="button" class="pp-btn" data-quick-infuse="moonstone" style="padding:4px 8px;font-size:11px;background:#EEF2FF;">🌙 오로라 달빛</button>
          <button type="button" class="pp-btn" data-quick-infuse="sun_amber" style="padding:4px 8px;font-size:11px;background:#FEF3C7;">☀️ 골든 아틀리에</button>
        </div>
      </div>

      <!-- 좌하단 플로팅 조이스틱 + 미니 아이콘 (코디 · 카메라 · 꾸미기 · [T 정밀 농사 모드]) -->
      <div id="pp-joystick-zone">
        <div id="pp-joy-base"><div id="pp-joy-knob"></div></div>
      </div>

      <div id="pp-play-bottom-bar" class="pp-hud-bottom-left">
        <button type="button" id="pp-btn-mini-wardrobe" class="pp-mini-pill-btn">👗 코디</button>
        <button type="button" id="pp-btn-snap" class="pp-mini-pill-btn">📷 카메라</button>
        <button type="button" id="pp-btn-decorate-open" class="pp-mini-pill-btn">🔨 꾸미기</button>
        <button type="button" id="pp-btn-precision-farm" class="pp-mini-pill-btn">[T 정밀 농사 모드]</button>
        <button type="button" id="pp-btn-zone-toggle" class="pp-mini-pill-btn hidden">🌿 초원으로 나가기</button>
      </div>

      <!-- 우하단: 원형 도구 슬롯(Tab) + 메인 액션 버튼 -->
      <div class="pp-hud-bottom-right">
        <button type="button" id="pp-btn-radial-toggle" class="pp-tool-ring-btn" title="원형 3D 도구 링 열기 (Tab)">
          <span class="tab-badge">Tab</span>
          <img id="pp-slot-tool-thumb" alt="도구" />
          <span class="lbl">도구링</span>
        </button>
        <button type="button" id="pp-main-action-btn" title="채집 / 농사 / 상호작용 (E)">
          <img id="pp-main-action-thumb" alt="액션" />
          <span id="pp-main-action-label">맨손</span>
        </button>
      </div>

      <!-- STEP 5: 4탭 [🔨 꾸미기] 독(Dock) -->
      <div id="pp-builder-dock" class="hidden">
        <div class="pp-bd-header">
          <div class="pp-bd-tabs" id="pp-bd-tabs"></div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" id="pp-bd-rot-btn" class="pp-btn" style="padding:5px 10px;font-size:11.5px;background:#E2E8F0;">🔄 90° 회전(R)</button>
            <button type="button" id="pp-bd-expand-btn" class="pp-btn" style="padding:5px 10px;font-size:11.5px;background:#DBEAFE;">📐 실내 확장</button>
            <button type="button" id="pp-bd-close-btn" class="pp-btn pp-btn-sage" style="padding:5px 13px;font-size:12px;">✔ 꾸미기 완료</button>
          </div>
        </div>
        <div id="pp-bd-subbar" style="margin-bottom:6px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;"></div>
        <div class="pp-bd-cards" id="pp-bd-cards"></div>
      </div>
    </div>

    <!-- 원형 3D 도구 링 오버레이 -->
    <div id="pp-radial-wheel-overlay">
      <div class="pp-radial-ring">${radialSlotsHtml}</div>
      <div id="pp-radial-center-pill">✋ 맨손 · 나뭇가지·들꽃 채집 & 작물 수확</div>
    </div>

    <!-- [🎉 새 3D 도구 획득!] 회전 축하 모달 -->
    <div id="pp-tool-unlock-modal" class="hidden">
      <div class="pp-unlock-card">
        <div style="display:inline-block;background:linear-gradient(135deg,#F97316,#EAB308);color:#fff;font-size:11.5px;font-weight:900;padding:4px 12px;border-radius:999px;">
          🎉 메인 퀘스트 달성 · 새 3D 도구 해금!
        </div>
        <canvas id="pp-tool-unlock-canvas" width="220" height="170"></canvas>
        <div id="pp-unlock-title" style="font-size:18px;font-weight:900;color:#0F172A;margin-bottom:5px;">💧 3D 물뿌리개 & 🪓 3D 도끼 해금!</div>
        <div id="pp-unlock-desc" style="font-size:12.5px;color:#475569;margin-bottom:14px;">이제 캐릭터가 양손으로 큼직한 3D 도구를 쥐고 대자연을 가꿀 수 있어요!</div>
        <button type="button" id="pp-btn-unlock-confirm" class="pp-btn pp-btn-sage" style="padding:10px 24px;font-size:14px;">✨ 양손에 장착하고 계속하기</button>
      </div>
    </div>

    <!-- 공통 서브앱 모달 (세계수 DNA / 이웃 마을 / 도감 / 가방 / 임무) -->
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
          <span>📐 통나무 하우스 실내 공간 확장</span>
          <button type="button" class="pp-btn" data-close-modal="pp-modal-expand">✕ 닫기</button>
        </div>
        <div id="pp-expand-body" class="pp-modal-body"></div>
      </div>
    </div>

    <!-- STEP 7.1: 풀스크린 정면 3D 클로즈업 코디 & 투톤 염색 스튜디오 -->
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

// ==================== STEP 1.1: Three.js 초기화 & 선명한 대자연 태양광·그림자·코발트 하늘 ====================
function initThree() {
  const wrap = document.getElementById('petit-planet-canvas-wrap');
  const vp = getLogicalViewport();

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x88C8F2, 0.0065);

  camera = new THREE.PerspectiveCamera(50, vp.width / Math.max(1, vp.height), 0.15, 360);
  camera.position.set(0, 2.35, 10.4);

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

  // PMREM 환경광 반사 맵 (수면·논밭 물기·보석 결정의 코발트 하늘 반사 극대화!)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.HemisphereLight(0x2575FC, 0x1E5631, 2.2));
  scene.environment = pmrem.fromScene(envScene).texture;
  pmrem.dispose();

  // 코발트 스카이 돔 (별빛 & 적운 구름)
  skyDomeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(210, 32, 24),
    new THREE.MeshBasicMaterial({ map: getSkyGradientTexture('day', '#2575FC'), side: THREE.BackSide, fog: false })
  );
  scene.add(skyDomeMesh);

  // 3점 대자연 조명: 낮은 Ambient + 강한 태양광(2.35) + 서늘한 하늘/초원 반사광 + 청량한 Rim Light
  scene.add(new THREE.AmbientLight(0xFFFFFF, 0.18));

  hemiLight = new THREE.HemisphereLight(0x6FB3F2, 0x163820, 0.62);
  hemiLight.position.set(0, 45, 0);
  scene.add(hemiLight);

  sunLight = new THREE.DirectionalLight(0xFFF8E8, 2.35);
  sunLight.position.set(28, 42, 24);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 140;
  const d = 40;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  rimLight = new THREE.DirectionalLight(0x94D2FF, 0.85);
  rimLight.position.set(-24, 18, -26);
  scene.add(rimLight);

  // 은은하게 부유하는 대초원 빛망울 입자
  const pCnt = 110;
  const pArr = new Float32Array(pCnt * 3);
  for (let i = 0; i < pCnt; i++) {
    pArr[i * 3] = (Math.random() - 0.5) * 62;
    pArr[i * 3 + 1] = 0.8 + Math.random() * 8.5;
    pArr[i * 3 + 2] = (Math.random() - 0.5) * 62;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
  stardustPoints = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.28,
      map: getStardustGlowTexture(),
      color: 0xFFFBEB,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  scene.add(stardustPoints);

  // 정밀 농사 민트색 둥근 사각 타겟팅 그리드 프레임
  mintTargetFrame = buildMintTargetGridFrame(2.28);
  mintTargetFrame.visible = false;
  scene.add(mintTargetFrame);

  if (!isSwiftShader) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(vp.width, vp.height), 0.16, 0.35, 0.90);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  window.addEventListener('resize', onResize);

  // 리얼 3D GLB 에셋 프리로드 후 월드 자동 갱신
  preloadPetitGLBModels(() => {
    if (!state.visitingVillageId) rebuildWorld();
  });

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
  scene.fog = new THREE.FogExp2(new THREE.Color(originCfg.fogDay || '#88C4EE'), 0.0065);
}

// ==================== 월드 빌드 (내 대초원 오픈필드 / 실내 / 이웃 마을 프리셋 완벽 지원) ====================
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

  // 1) 24×24 오픈필드 지형 · 계단식 갈색 흙 절벽 · 시냇물 · 폭포 · 나무다리 생성
  planetRefs = buildPlanetTerrainMesh(state.terrain, envColors, seasonCfg);
  worldGroup.add(planetRefs.root);

  // 2) 중앙 (0, 0) 『나만의 커스텀 소원의 씨앗 (세계수)』 또는 『빈 소원 화단』 배치
  worldTreeMesh = buildCustomWorldTreeMesh(activeWt);
  worldTreeMesh.position.set(0, getTerrainHeightWorld(0, 0), 0);
  worldGroup.add(worldTreeMesh);

  // 3) 서쪽 초원 『초라한 시작 오두막 1채』 (또는 4단계 증축 공사장 / 증축 완공 코티지!)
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
  cabinHouseMesh.rotation.y = 0.25;
  worldGroup.add(cabinHouseMesh);
  planetRefs.buildingMeshes.push(cabinHouseMesh);

  // 4) 물이 고인 리얼 3D 밭고랑 마운트
  for (const plot of state.cropPlots) {
    mountCropPlot(plot);
  }

  // 5) 겹겹이 층진 풍성한 리얼 거목 마운트
  for (const tr of state.plantedTrees) {
    mountTreeEntity(tr, seasonCfg);
  }

  // 6) 바닥 나뭇가지(twig_spot) · 야생 들꽃(wildflower_spot) · 절벽 희귀 광맥(mineral_vein) 스폰
  const twigCoords = [
    [-3.6, 2.8], [3.8, 2.4], [-2.5, -3.5], [4.6, -2.8], [-7.2, -0.8], [6.8, 3.2]
  ];
  twigCoords.forEach(([tx, tz], i) => {
    const id = `twig_${i}`;
    const m = buildTwigNodeMesh(id);
    m.position.set(tx, getTerrainHeightWorld(tx, tz), tz);
    m.rotation.y = i * 1.1;
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'twig_spot', mesh: m, x: tx, z: tz });
  });

  const flowerCoords = [
    [-1.8, 5.8], [2.4, 5.4], [-5.2, 2.0], [5.4, -5.2], [1.8, -4.6]
  ];
  flowerCoords.forEach(([fx, fz], i) => {
    const id = `wflower_${i}`;
    const m = buildWildflowerNodeMesh(id);
    m.position.set(fx, getTerrainHeightWorld(fx, fz), fz);
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'wildflower_spot', mesh: m, x: fx, z: fz });
  });

  // 외곽 계단식 언덕 절벽 위·기슭의 3대 희귀 광맥 바위 (🔮별빛 수정 · 🌙문스톤 · ☀️태양 호박석)
  const veinSpecs = [
    { x: -13.5, z: -16.5, type: 'star_crystal' },
    { x: 0.0, z: -18.5, type: 'moonstone' },
    { x: 13.5, z: -16.8, type: 'sun_amber' },
    { x: -19.5, z: -6.0, type: 'star_crystal' },
    { x: 20.5, z: -6.5, type: 'moonstone' },
    { x: 19.5, z: 3.5, type: 'sun_amber' }
  ];
  veinSpecs.forEach((v, i) => {
    const id = `vein_${i}`;
    const m = buildMineralVeinMesh(id, v.type);
    m.position.set(v.x, getTerrainHeightWorld(v.x, v.z), v.z);
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'mineral_vein', mineralType: v.type, mesh: m, x: v.x, z: v.z });
  });

  // 7) 남쪽 코발트 해변 수면의 3D 물고기 그림자 & 파문 스폰
  const fishCoords = [
    [-10.5, 22.8], [-4.2, 23.4], [1.5, 22.9], [7.8, 23.5], [14.2, 22.8]
  ];
  fishCoords.forEach(([fx, fz], i) => {
    const id = `fish_${i}`;
    const m = buildFishShadowMesh(id);
    const wy = getCurvedDomeOffset(fx, fz) - 0.16;
    m.position.set(fx, wy, fz);
    worldGroup.add(m);
    fishEntities.push({ id, mesh: m, baseX: fx, baseZ: fz, baseY: wy, phase: i * 1.3 });
  });

  // 8) 유저가 배치한 야외 건물·조형물·가구 마운트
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
    dressupStudio.mesh = buildPetitPlanetStylizedAvatar(state.avatar, 1.0, false);
    dressupStudio.mesh.rotation.y = dressupStudio.yaw || 0;
    dressupStudio.scene.add(dressupStudio.mesh);
  }
}

// ==================== 3D 파티클 이펙트 & 액션 트리거 ====================
function triggerPlayerAction(type, duration = 0.75) {
  player.actionType = type;
  player.actionDuration = duration;
  player.actionElapsed = 0;
}

function spawnBurst(pos, hex = '#4ADE80') {
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 8, 8),
      new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 1 })
    );
    m.position.set(pos.x, pos.y + 0.5, pos.z);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 2.8, 1.4 + Math.random() * 1.8, (Math.random() - 0.5) * 2.8),
      gravity: 5.5,
      life: 0.75
    });
  }
}

function spawnSoilParticles(pos) {
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.08, 0),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#5C3A21' : '#8C6239', roughness: 0.9, transparent: true, opacity: 0.95 })
    );
    m.position.set(pos.x + (Math.random() - 0.5) * 0.5, pos.y + 0.22, pos.z + (Math.random() - 0.5) * 0.5);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 2.4, 1.8 + Math.random() * 1.5, (Math.random() - 0.5) * 2.4),
      gravity: 7.2,
      life: 0.85
    });
  }
}

function spawnSeedArcParticles(fromPos, toPos) {
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshStandardMaterial({ color: '#FACC15', emissive: '#CA8A04', emissiveIntensity: 0.4, transparent: true, opacity: 1 })
    );
    m.position.set(fromPos.x, fromPos.y + 0.75, fromPos.z);
    scene.add(m);
    const dx = (toPos.x - fromPos.x) + (Math.random() - 0.5) * 0.6;
    const dz = (toPos.z - fromPos.z) + (Math.random() - 0.5) * 0.6;
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(dx * 1.4, 2.3 + Math.random() * 0.8, dz * 1.4),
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
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshPhysicalMaterial({ color: '#60A5FA', emissive: '#2563EB', emissiveIntensity: 0.45, roughness: 0.06, clearcoat: 1.0, transparent: true, opacity: 0.92 })
    );
    const sp = (i / 18) * 0.6;
    m.position.set(fromPos.x + dir.x * (0.45 + sp), fromPos.y + 0.85 - sp * 0.3, fromPos.z + dir.z * (0.45 + sp));
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(dir.x * 1.6 + (Math.random() - 0.5) * 0.8, -1.5 - Math.random(), dir.z * 1.6 + (Math.random() - 0.5) * 0.8),
      gravity: 4.5,
      life: 0.75
    });
  }
}

function spawnSparkParticles(pos, hex = '#38BDF8') {
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.07, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#FEF08A' : hex, transparent: true, opacity: 1 })
    );
    m.position.set(pos.x, pos.y + 0.55, pos.z);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 3.5, 2.0 + Math.random() * 2.2, (Math.random() - 0.5) * 3.5),
      gravity: 6.5,
      life: 0.85
    });
  }
}

function spawnWorldTreeNutrientParticles(hex = '#4ADE80') {
  const treeY = getTerrainHeightWorld(0, 0);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 1 })
    );
    m.position.set(Math.cos(a) * 1.8, treeY + 0.4, Math.sin(a) * 1.8);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(-Math.cos(a) * 1.8, 2.6 + Math.random() * 1.5, -Math.sin(a) * 1.8),
      gravity: 0.5,
      life: 0.95
    });
  }
}

function spawnPoppingDrop(originPos, colorHex = '#8C5832', isLog = true) {
  const geo = isLog ? new THREE.CylinderGeometry(0.11, 0.11, 0.44, 10) : new THREE.SphereGeometry(0.16, 10, 10);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.5 }));
  m.castShadow = true;
  m.position.set(originPos.x, originPos.y + 1.3, originPos.z);
  scene.add(m);
  const ang = Math.random() * Math.PI * 2;
  const spd = 1.6 + Math.random() * 1.4;
  poppingDrops.push({
    mesh: m,
    vx: Math.cos(ang) * spd,
    vy: 3.5 + Math.random() * 1.2,
    vz: Math.sin(ang) * spd,
    age: 0,
    maxAge: 1.15
  });
}

// ==================== STEP 4: 메인 퀘스트 단계별 3D 도구 해금 & 축하 모달 ====================
function ensureToolUnlockStage() {
  if (toolUnlockStage) return toolUnlockStage;
  const canvas = document.getElementById('pp-tool-unlock-canvas');
  if (!canvas) return null;

  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(36, 220 / 170, 0.1, 20);
  cam.position.set(0, 0.15, 2.35);
  cam.lookAt(0, 0, 0);

  const ren = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  ren.setSize(220, 170);
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping;

  sc.add(new THREE.AmbientLight(0xffffff, 0.48));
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
    const spacing = tools.length === 1 ? 0 : 0.65;
    tools.forEach((tid, idx) => {
      const m = build3DToolMesh(tid);
      const box = new THREE.Box3().setFromObject(m);
      const center = box.getCenter(new THREE.Vector3());
      m.position.sub(center);
      const wrap = new THREE.Group();
      wrap.add(m);
      wrap.position.x = (idx - (tools.length - 1) * 0.5) * spacing;
      wrap.rotation.z = -0.25;
      wrap.scale.setScalar(0.95);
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
    refreshAvatarVisuals();
  }
  updateHUD();
  saveState();
}

// ==================== STEP 6: 4단계 리얼 3D 건축 공정 & 희귀 광물 유니크 변이 ====================
function advanceCottageConstruction() {
  if (state.visitingVillageId) {
    showToast('이웃 마을 구경 중에는 건물을 공사할 수 없어요!');
    return;
  }
  if (!isToolUnlocked('hammer')) {
    showToast('🔒 집 증축 공사는 [메인 임무 3: 첫 농사와 수확] 클리어 시 해금되는 🔨 3D 건축 망치로 진행할 수 있어요!');
    return;
  }
  if (state.cottageBuild.upgraded) {
    enterOrExitHouse('indoor');
    return;
  }
  if (state.cottageBuild.progress === 0 && (state.inventory.wood || 0) < 1) {
    showToast('🪵 4단계 증축 착공을 위해 🪓 도끼로 거목을 베어 통나무 1개 이상을 준비해 주세요!');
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
    spawnSparkParticles(sitePos, '#FACC15');
    systems.grantNatureExp(50, '🏡 비계 철거 & 4단계 증축 완공! 멋진 3D 숲속 코티지가 완성되었어요!');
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
    showToast(`🔒 가방에 ${ed.icon}${ed.mineralName}이(가) 없어요! ⛏️ 3D 보석 곡괭이로 외곽 절벽 광맥을 채광해 보세요.`);
    return;
  }
  state.inventory[mineralId]--;
  state.cottageBuild.infusedMineral = ed.editionId;
  const sitePos = new THREE.Vector3(STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z), STARTER_CABIN_POS.z);
  spawnSparkParticles(sitePos, ed.badgeColor);
  rebuildWorld();
  systems.grantNatureExp(45, `${ed.icon} 내 집이 【${ed.editionName}】으로 영롱하게 변이되었어요!`);
  checkAndTriggerQuestUnlocks();
  updateHUD();
  saveState();
}

function enterOrExitHouse(targetZone) {
  if (state.visitingVillageId && targetZone === 'indoor') {
    showToast('이웃 마을에서는 야외 대초원과 세계수를 자유롭게 산책해 보세요!');
    return;
  }
  state.currentZone = targetZone;
  if (targetZone === 'planet') {
    player.pos.set(STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z + 3.2), STARTER_CABIN_POS.z + 3.2);
  }
  rebuildWorld();
  updateHUD();
}

// ==================== STEP 7.2: 이웃 마을 워프 & 응원 하트 ====================
function buildNeighborVillageLayout(vil) {
  const grid = createDefaultOpenFieldTerrain();
  if (vil.id === 'waterfall_farm') {
    // 다단 3단 폭포 + 넓은 다랑논 마을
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
  document.getElementById('pp-builder-dock')?.classList.add('hidden');

  state.terrain = buildNeighborVillageLayout(vil);
  if (vil.id === 'waterfall_farm') {
    state.cropPlots = [
      { id: 'nv_p0', x: -6.5, z: 5.0, tilled: true, cropId: 'golden_rice', watered: true, stage: 2 },
      { id: 'nv_p1', x: -4.1, z: 5.0, tilled: true, cropId: 'golden_rice', watered: true, stage: 2 },
      { id: 'nv_p2', x: 4.1, z: 5.0, tilled: true, cropId: 'golden_rice', watered: true, stage: 2 },
      { id: 'nv_p3', x: 6.5, z: 5.0, tilled: true, cropId: 'golden_rice', watered: true, stage: 2 }
    ];
    state.plantedTrees = createStarterTrees();
  } else if (vil.id === 'sakura_forest') {
    state.plantedTrees = createStarterTrees().map((t) => ({ ...t, variant: 'sakura' }));
  } else {
    state.plantedTrees = createStarterTrees();
  }

  player.pos.set(0, getTerrainHeightWorld(0, 6.2), 6.2);
  player.facingYaw = Math.PI;
  rebuildWorld();
  updateHUD();
  showToast(`✈️ ${vil.ownerName}님의 『${vil.villageName}』에 도착했어요! 세계수를 구경해 보세요!`);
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
  player.pos.set(0, getTerrainHeightWorld(0, 4.8), 4.8);
  player.facingYaw = Math.PI;
  rebuildWorld();
  updateHUD();
  showToast('🏡 내 대초원 마을로 돌아왔어요!');
}

// ==================== 월드 상호작용 (맨손 · 도끼 · 물뿌리개 · 삽 · 씨앗 · 낚싯대 · 곡괭이 · 건축망치) ====================
function harvestTreeEntity(tree) {
  if (!tree || state.visitingVillageId) return;
  if (!isToolUnlocked('axe')) {
    showToast('🔒 거목을 베려면 먼저 [메인 임무 1: 소원의 씨앗 심기]를 완료해 🪓 3D 도끼를 해금하세요!');
    return;
  }
  selectQuickTool('axe', true);
  player.facingYaw = Math.atan2(tree.x - player.pos.x, tree.z - player.pos.z);
  triggerPlayerAction('axe_chop', 0.76);
  tree.shakeTimer = 0.68;
  tree.shakeDir = Math.random() < 0.5 ? 1 : -1;

  const origin = new THREE.Vector3(tree.x, tree.baseY, tree.z);
  spawnBurst(new THREE.Vector3(tree.x, tree.baseY + 2.4, tree.z), '#4ADE80');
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
  systems.grantNatureExp(15, '🪓 양손 도끼 스윙! 🪵 통나무+2 · 🌰 도토리/열매 획득!');
  checkAndTriggerQuestUnlocks();
}

function harvestSinglePlot(plot) {
  const cfg = CROPS_CATALOG.find((c) => c.id === plot.cropId) || CROPS_CATALOG[0];
  player.facingYaw = Math.atan2(plot.x - player.pos.x, plot.z - player.pos.z);
  triggerPlayerAction('pickup_celebrate', 0.92);

  systems.addInv(cfg.id, 1);
  systems.addInv('clover', 1);
  state.coins += cfg.baseSell;
  state.gatherStats.crops = (state.gatherStats.crops || 0) + 1;

  spawnBurst(new THREE.Vector3(plot.x, getTerrainHeightWorld(plot.x, plot.z) + 0.4, plot.z), '#FACC15');
  plot.cropId = null;
  plot.watered = false;
  plot.stage = 0;
  plot.growTimer = 0;
  mountCropPlot(plot);

  systems.grantNatureExp(18, `🙌 수확 성공! ${cfg.matureName} 획득 & 💰 +${cfg.baseSell} G!`);
  checkAndTriggerQuestUnlocks();
}

function collectResourceNode(node, idx) {
  if (state.visitingVillageId) {
    showToast('이웃 마을의 자연물은 보호되고 있어요!');
    return;
  }
  player.facingYaw = Math.atan2(node.x - player.pos.x, node.z - player.pos.z);

  if (node.kind === 'mineral_vein') {
    if (!isToolUnlocked('pickaxe')) {
      showToast('🔒 희귀 광맥은 [메인 임무 4: 바다의 선물과 마을 확장] 클리어 시 해금되는 ⛏️ 3D 보석 곡괭이로 채광할 수 있어요!');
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
    systems.grantNatureExp(24, `⛏️ 광맥 채광! ${ed.icon} ${ed.mineralName} +1 · 🪨 석재 +2 획득!`);
  } else if (node.kind === 'wildflower_spot') {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.82);
    systems.addInv('wildflower', 1);
    systems.addInv('clover', 1);
    state.gatherStats.wildflowers = (state.gatherStats.wildflowers || 0) + 1;
    spawnBurst(node.mesh.position, '#FACC15');
    systems.grantNatureExp(10, '🌼 향기로운 야생 들꽃 +1 · 🍀 클로버 +1 채집!');
  } else {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.82);
    systems.addInv('twig', 1);
    state.gatherStats.twigs = (state.gatherStats.twigs || 0) + 1;
    spawnBurst(node.mesh.position, '#4ADE80');
    systems.grantNatureExp(10, '🌿 마른 나뭇가지 +1 채집!');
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

function getAimedObject(maxDist = 8.5) {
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
  if (!explicitTarget) tickPrompt();
  const target = explicitTarget || currentTargetInfo?.mesh || getAimedObject(7.5);
  if (!target) {
    if (state.activeTool === 'hammer' && isToolUnlocked('hammer')) {
      toggleBuilderMode(true);
    } else {
      triggerPlayerAction('pickup_celebrate', 0.55);
      showToast('근처 나뭇가지·들꽃·거목·밭고랑·소원 화단 가까이 다가가 보세요!');
    }
    return;
  }

  if (target.userData.placedUid) {
    const arr = state.currentZone === 'indoor' ? state.indoorPlaced : state.planetPlaced;
    const entry = arr.find((x) => x.uid === target.userData.placedUid);
    const cat = FURNITURE_CATALOG.find((x) => x.id === target.userData.catalogId);
    if (!entry || !cat) return;

    // 4단계 공사가 진행 중인 야외 건물이면 망치질로 공사 진행!
    if (cat.requires4StageBuild && (entry.buildProgress ?? 100) < 100) {
      selectQuickTool('hammer', true);
      triggerPlayerAction('hammer_build', 0.78);
      spawnSoilParticles(target.position);
      entry.buildProgress = Math.min(100, (entry.buildProgress || 25) + 25);
      mountPlacedEntry(entry);
      showToast(entry.buildProgress >= 100 ? `🏡 '${cat.name}' 4단계 건축 완공!` : `🔨 '${cat.name}' 공사 진행 중 (${entry.buildProgress}%)`);
      saveState();
      return;
    }

    // 희귀 광물 변이 주입 선택 상태일 때
    if (state.selectedInfuseMineral && (state.inventory[state.selectedInfuseMineral] || 0) >= 1) {
      const ed = RARE_MINERAL_EDITIONS.find((e) => e.mineralId === state.selectedInfuseMineral);
      if (ed && entry.edition !== ed.editionId) {
        state.inventory[ed.mineralId]--;
        entry.edition = ed.editionId;
        spawnSparkParticles(target.position, ed.badgeColor);
        mountPlacedEntry(entry);
        showToast(`${ed.icon} '${cat.name}'이(가) 【${ed.editionName}】으로 변이되었어요!`);
        updateHUD();
        saveState();
        return;
      }
    }

    if (cat.interactType === 'enter_house') {
      enterOrExitHouse('indoor');
      return;
    }
    if (cat.interactType === 'wardrobe') {
      openDressupStudio();
      return;
    }
    if (cat.interactType === 'toggle_light' && target.userData.lights?.length) {
      entry.lightOn = entry.lightOn === false;
      target.userData.lights.forEach((l) => { l.visible = entry.lightOn; });
      showToast(entry.lightOn ? `🏮 '${cat.name}' 불빛을 켰어요!` : `🌙 '${cat.name}' 불빛을 껐어요.`);
      return;
    }
    spawnBurst(target.position, '#FDE047');
    showToast(`✨ ${cat.interactLabel}`);
    return;
  }

  const kind = target.userData.interactKind;
  if (kind === 'wish_seed') {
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
    if (state.visitingVillageId) {
      showToast('이웃 마을의 다랑논 작물이에요! 참 탐스럽게 자랐네요 🌾');
      return;
    }
    const plot = state.cropPlots.find((p) => p.id === target.userData.plotId);
    if (!plot) return;
    const plotPos = new THREE.Vector3(plot.x, getTerrainHeightWorld(plot.x, plot.z), plot.z);
    player.facingYaw = Math.atan2(plot.x - player.pos.x, plot.z - player.pos.z);

    if (plot.tilled === false) {
      if (!isToolUnlocked('shovel')) {
        showToast('🔒 밭을 일구려면 [메인 임무 2: 첫 영양분과 목재 채집]을 클리어해 🚜 3D 삽을 해금하세요!');
        return;
      }
      selectQuickTool('shovel', true);
      triggerPlayerAction('shovel_dig', 0.80);
      spawnSoilParticles(plotPos);
      plot.tilled = true;
      systems.addInv('terracotta', 1);
      mountCropPlot(plot);
      showToast('🚜 양손 삽질로 물이 촉촉하게 고인 리얼 3D 밭고랑을 만들었어요! 이제 🌱 씨앗을 심어보세요.');
    } else if (!plot.cropId) {
      if (!isToolUnlocked('seed_bag')) {
        showToast('🔒 씨앗을 심으려면 [메인 임무 2]를 클리어해 🌱 3D 씨앗 주머니를 해금하세요!');
        return;
      }
      selectQuickTool('seed_bag', true);
      const seedCfg = CROPS_CATALOG.find((c) => c.id === state.selectedSeedId) || CROPS_CATALOG[0];
      if (seedCfg.seedCost > 0 && state.coins < seedCfg.seedCost) {
        state.selectedSeedId = 'golden_rice';
      } else if (seedCfg.seedCost > 0) {
        state.coins -= seedCfg.seedCost;
      }
      const chosenCfg = CROPS_CATALOG.find((c) => c.id === state.selectedSeedId) || CROPS_CATALOG[0];
      triggerPlayerAction('seed_scatter', 0.82);
      spawnSeedArcParticles(player.pos, plotPos);
      plot.cropId = chosenCfg.id;
      plot.stage = 0;
      plot.watered = false;
      plot.growTimer = 0;
      mountCropPlot(plot);
      showToast(`🌱 포물선으로 '${chosenCfg.name}' 파종 완료! 💧 3D 물뿌리개로 물을 주세요.`);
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
      showToast('💧 시원한 물줄기로 밭고랑 수면이 반짝이며 3D 작물이 탐스럽게 익었어요! ✋ 맨손으로 수확하세요!');
    }
    updateHUD();
    saveState();
  } else if (kind === 'twig_spot' || kind === 'wildflower_spot' || kind === 'mineral_vein') {
    const idx = resourceNodes.findIndex((n) => n.id === target.userData.nodeId);
    if (idx !== -1) collectResourceNode(resourceNodes[idx], idx);
  } else if (kind === 'fish_spot') {
    if (!isToolUnlocked('rod')) {
      showToast('🔒 물고기를 낚으려면 [메인 임무 3: 첫 농사와 수확]을 클리어해 🎣 3D 낚싯대를 해금하세요!');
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
    state.coins += 70;
    state.gatherStats.fish = (state.gatherStats.fish || 0) + 1;

    spawnWaterStreamParticles(target.position, player.pos);
    const glbF = instantiateGLB('fish', 0.95);
    if (glbF) {
      const fDrop = glbF.wrapper;
      fDrop.position.set(target.position.x, target.position.y + 0.4, target.position.z);
      scene.add(fDrop);
      poppingDrops.push({
        mesh: fDrop,
        vx: (player.pos.x - target.position.x) * 0.85,
        vy: 4.2,
        vz: (player.pos.z - target.position.z) * 0.85,
        age: 0,
        maxAge: 1.05
      });
    }
    systems.grantNatureExp(20, `🎣 챔질 성공! [${names[pick]}] 낚시 성공! (💰 +70 G · 🐚 +1)`);
    checkAndTriggerQuestUnlocks();
  }
}

// ==================== STEP 5: 4탭 [🔨 꾸미기] 시스템 (조경 · 지형변형 · 산책로 · 건물/가구) ====================
function toggleBuilderMode(forceVal) {
  if (state.visitingVillageId) {
    showToast('이웃 마을 구경 중에는 지형이나 조경을 편집할 수 없어요!');
    return;
  }
  const next = typeof forceVal === 'boolean' ? forceVal : !state.decorateMode;
  if (next && !isToolUnlocked('hammer')) {
    showToast('🔒 [🔨 꾸미기 & 지형 변형] 모드는 [메인 임무 3: 첫 농사와 수확] 클리어 시 해금됩니다!');
    return;
  }
  state.decorateMode = next;
  document.getElementById('pp-builder-dock')?.classList.toggle('hidden', !next);
  document.getElementById('pp-play-bottom-bar')?.classList.toggle('hidden', next);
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
      for (const ox of [-2.35, 0, 2.35]) {
        for (const oz of [-2.35, 0, 2.35]) {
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
    subEl.innerHTML = `<span style="font-size:11.5px;color:#A7F3D0;font-weight:800;">🌱 초원이나 계단식 언덕 위 원하는 땅을 클릭해 새로운 3D 논밭과 풍성한 거목을 자유롭게 심으세요!</span>`;
    cardsEl.innerHTML = LANDSCAPE_CATALOG.map((it) => `
      <div class="pp-bd-card ${state.selectedLandscapeId === it.id ? 'selected' : ''}" data-land-id="${it.id}">
        <div style="font-size:20px;">${it.icon} <strong style="font-size:12.5px;">${it.name}</strong></div>
        <div style="font-size:10.5px;color:#475569;">${it.desc}</div>
        <div style="font-size:11.5px;font-weight:900;color:#15803D;">💰 ${it.price} G</div>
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
    subEl.innerHTML = `<span style="font-size:11.5px;color:#BAE6FD;font-weight:800;">⛰️ 지형 타일을 클릭/드래그하여 갈색 흙 단면 언덕을 높이거나, 시냇물과 입체 폭포를 만드세요!</span>`;
    cardsEl.innerHTML = TERRAFORM_TOOLS.map((t) => `
      <div class="pp-bd-card ${state.makerTool === t.id ? 'selected' : ''}" data-ttool="${t.id}">
        <div style="font-size:20px;">${t.icon} <strong style="font-size:12.5px;">${t.name}</strong></div>
        <div style="font-size:10.5px;color:#475569;">${t.desc}</div>
        <div style="font-size:11px;font-weight:900;color:#0284C7;">무료 지형 조각</div>
      </div>
    `).join('');
    cardsEl.querySelectorAll('[data-ttool]').forEach((c) => {
      c.addEventListener('click', () => {
        state.makerTool = c.dataset.ttool;
        renderBuilderDock();
      });
    });
  } else if (state.builderTab === 'trails') {
    subEl.innerHTML = `<span style="font-size:11.5px;color:#FDE68A;font-weight:800;">🌸 초원 위에 자연 돌길·오솔길·데크를 깔고, 시냇물 위에 걸어서 건너는 나무 다리를 놓으세요!</span>`;
    cardsEl.innerHTML = TRAIL_TILES.map((t) => `
      <div class="pp-bd-card ${state.selectedTrailId === t.id ? 'selected' : ''}" data-trail="${t.id}">
        <div style="font-size:20px;">${t.icon} <strong style="font-size:12.5px;">${t.name}</strong></div>
        <div style="font-size:10.5px;color:#475569;">${t.desc}</div>
        <div style="font-size:11.5px;font-weight:900;color:#B45309;">${t.cost > 0 ? `💰 ${t.cost} G` : '무료 복원'}</div>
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
      <button type="button" class="pp-btn ${state.selectedCategory === cat.id ? 'pp-btn-butter' : ''}" data-fcat="${cat.id}" style="padding:3px 9px;font-size:11px;">
        ${cat.icon} ${cat.label}
      </button>
    `).join('') + `<span style="font-size:11px;color:#CBD5E1;margin-left:6px;">우클릭(또는 X): 철거 · R: 90° 회전</span>`;

    subEl.querySelectorAll('[data-fcat]').forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedCategory = b.dataset.fcat;
        renderBuilderDock();
      });
    });

    const list = FURNITURE_CATALOG.filter((f) => state.selectedCategory === 'all' || f.category === state.selectedCategory);
    cardsEl.innerHTML = list.map((it) => `
      <div class="pp-bd-card ${state.selectedCatalogId === it.id ? 'selected' : ''}" data-furn-id="${it.id}">
        <div style="font-size:18px;">${it.icon} <strong style="font-size:12px;">${it.name}</strong></div>
        ${systems ? systems.renderMatChipsHtml(it.materials) : ''}
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:900;color:#15803D;">
          <span>💰 ${it.price} G</span>
          <span>${it.requires4StageBuild ? '🏗️4단계건축' : '즉시배치'}</span>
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
  if (!hits.length) {
    ghostGroup.visible = false;
    currentSnapPose = null;
    return;
  }
  const hit = hits[0];
  if (hit.object.userData?.isWater) {
    ghostGroup.visible = false;
    currentSnapPose = null;
    return;
  }
  const px = Math.round(hit.point.x * 2) / 2;
  const pz = Math.round(hit.point.z * 2) / 2;
  const py = state.currentZone === 'planet' ? getTerrainHeightWorld(px, pz) : 0;

  // 중앙 세계수 화단(반경 2.8m) 및 시작 오두막 보호 체크
  const blocked = state.currentZone === 'planet' && (
    Math.hypot(px, pz) < 2.9 ||
    Math.hypot(px - STARTER_CABIN_POS.x, pz - STARTER_CABIN_POS.z) < 3.4
  );

  ghostGroup.visible = true;
  ghostGroup.position.set(px, py, pz);
  ghostGroup.rotation.y = state.previewRotY || 0;
  currentSnapPose = { pos: [px, py, pz], rotY: state.previewRotY || 0, blocked };
}

function executeBuilderClick() {
  if (!state.decorateMode) return;

  raycaster.setFromCamera(pointerNdc, camera);

  // 탭 2 (지형 변형) & 탭 3 (산책로 & 나무 다리)
  if (state.currentZone === 'planet' && (state.builderTab === 'terraform' || state.builderTab === 'trails')) {
    const hits = raycaster.intersectObjects(planetRefs?.floorMeshes || [], false);
    if (!hits.length) return;
    const { gx, gz } = hits[0].object.userData;
    if (gx === undefined || gz === undefined) return;
    const wp = gridToWorld(gx, gz);
    if (Math.hypot(wp.x, wp.z) < 3.2 || Math.hypot(wp.x - STARTER_CABIN_POS.x, wp.z - STARTER_CABIN_POS.z) < 3.8) {
      showToast('🌱 중앙 소원 화단과 시작 오두막 바로 아래 지형은 보호됩니다!');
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

  // 탭 1: 조경 (자유 밭 1×1, 3×3 & 거목/과실수/벚꽃나무/들꽃덤불 심기)
  if (state.builderTab === 'landscape' && state.currentZone === 'planet') {
    if (!currentSnapPose || currentSnapPose.blocked) {
      showToast('🚫 해당 위치에는 심거나 배치할 수 없어요!');
      return;
    }
    const item = LANDSCAPE_CATALOG.find((x) => x.id === state.selectedLandscapeId);
    if (!item) return;
    if (state.coins < item.price) {
      showToast(`💰 골드가 부족해요! (${item.price} G 필요 — 작물 수확이나 낚시로 골드를 모아보세요)`);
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
      for (const ox of [-2.35, 0, 2.35]) {
        for (const oz of [-2.35, 0, 2.35]) {
          const np = { id: `plot_${Date.now()}_${idx++}`, x: px + ox, z: pz + oz, tilled: true, cropId: null, watered: false, stage: 0 };
          state.cropPlots.push(np);
          mountCropPlot(np);
        }
      }
    } else {
      const nt = { id: `utree_${Date.now()}`, x: px, z: pz, variant: item.variant || 'oak' };
      state.plantedTrees.push(nt);
      mountTreeEntity(nt, SEASONS.find((s) => s.id === state.season) || SEASONS[0]);
    }

    state.gatherStats.landscaped = (state.gatherStats.landscaped || 0) + 1;
    spawnBurst(new THREE.Vector3(px, py, pz), '#4ADE80');
    showToast(`🌱 '${item.name}' 조경 배치 완료!`);
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
    return;
  }

  // 탭 4: 건물 & 가구 배치 (클릭 시 기존 가구 이동 선택 또는 새 배치)
  if (state.builderTab === 'structures') {
    const aimed = getAimedObject(30);
    if (aimed?.userData?.placedUid && !movingOriginBackup) {
      const arr = state.currentZone === 'indoor' ? state.indoorPlaced : state.planetPlaced;
      const idx = arr.findIndex((x) => x.uid === aimed.userData.placedUid);
      if (idx !== -1) {
        movingOriginBackup = arr.splice(idx, 1)[0];
        const oldM = placedMeshes.get(movingOriginBackup.uid);
        if (oldM) worldGroup.remove(oldM);
        placedMeshes.delete(movingOriginBackup.uid);
        state.selectedCatalogId = movingOriginBackup.catalogId;
        refreshBuilderGhost();
        showToast('📦 이동할 새 위치를 클릭하세요!');
        return;
      }
    }

    if (!currentSnapPose || currentSnapPose.blocked) {
      showToast('🚫 배치할 수 없는 위치예요!');
      return;
    }
    const cat = FURNITURE_CATALOG.find((x) => x.id === state.selectedCatalogId);
    if (!cat) return;

    if (!movingOriginBackup) {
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
    }

    const entry = {
      uid: movingOriginBackup?.uid || `furn_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      catalogId: cat.id,
      pos: [...currentSnapPose.pos],
      rotY: currentSnapPose.rotY,
      lightOn: true,
      edition: movingOriginBackup?.edition || null,
      buildProgress: movingOriginBackup ? (movingOriginBackup.buildProgress ?? 100) : (cat.requires4StageBuild ? 25 : 100)
    };
    movingOriginBackup = null;

    const arr = state.currentZone === 'indoor' ? state.indoorPlaced : state.planetPlaced;
    arr.push(entry);
    mountPlacedEntry(entry);
    state.gatherStats.landscaped = (state.gatherStats.landscaped || 0) + 1;
    spawnBurst(new THREE.Vector3(...entry.pos), '#FACC15');
    showToast(cat.requires4StageBuild && entry.buildProgress < 100
      ? `🏗️ '${cat.name}' Stage 1 착공! 가까이 가서 🔨 망치질로 완공해 보세요!`
      : `✨ '${cat.name}' 배치 완료!`);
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
    showToast(`🧹 '${cat?.name || '오브젝트'}' 철거 완료 (50% 환급)`);
  }
}

// ==================== 원형 도구 링 & 정밀 농사 플로팅 UI & HUD 업데이트 ====================
function selectQuickTool(toolId, silent = false) {
  if (!isToolUnlocked(toolId)) {
    const t = RADIAL_TOOLS.find((x) => x.id === toolId);
    if (!silent) showToast(t?.unlockHint || '🔒 퀘스트를 클리어하면 해금됩니다!');
    return false;
  }
  state.activeTool = toolId;
  syncRadialWheelUI(toolId);
  refreshAvatarVisuals();
  if (!silent) {
    const t = RADIAL_TOOLS.find((x) => x.id === toolId);
    if (t) showToast(`${t.icon} [${t.name}] 장착 완료!`);
  }
  return true;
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

  document.getElementById('pp-btn-precision-farm')?.classList.toggle('active', Boolean(state.precisionFarmMode));
}

// ==================== STEP 2.2: 근접 타겟 감지 & 민트색 정밀 농사 그리드 + 플로팅 작물 정보 UI ====================
function tickPrompt() {
  const marker = document.getElementById('pp-target-marker');
  const promptEl = document.getElementById('pp-interact-prompt');
  const cropCard = document.getElementById('pp-crop-float-card');
  const wishBar = document.getElementById('pp-wish-quick-bar');
  const buildBar = document.getElementById('pp-build-infuse-bar');

  if (state.decorateMode || introActive || dressupStudio?.open) {
    marker?.classList.add('hidden');
    cropCard?.classList.add('hidden');
    wishBar?.classList.add('hidden');
    buildBar?.classList.add('hidden');
    if (mintTargetFrame) mintTargetFrame.visible = false;
    currentTargetInfo = null;
    return;
  }

  let best = null;
  let bestDist = 4.2;

  const consider = (mesh, wx, wy, wz, label, kind, extra = null) => {
    const d = Math.hypot(player.pos.x - wx, player.pos.z - wz);
    if (d < bestDist) {
      bestDist = d;
      best = { mesh, pos: new THREE.Vector3(wx, wy, wz), label, kind, extra };
    }
  };

  if (state.currentZone === 'planet') {
    // 1) 중앙 소원의 씨앗 / 세계수 화단
    if (worldTreeMesh) {
      const wtLv = state.visitingVillageId ? 5 : (state.worldTree?.level || 0);
      const lbl = wtLv === 0 ? '🌱 빈 소원 화단에 씨앗 심기' : '🌳 소원의 세계수 관리 · 영양분 투입';
      consider(worldTreeMesh, 0, getTerrainHeightWorld(0, 0) + 1.1, 0, lbl, 'wish_seed');
    }

    // 2) 시작 오두막 / 4단계 증축 현장
    if (cabinHouseMesh) {
      const lbl = (!state.cottageBuild.upgraded && state.activeTool === 'hammer' && isToolUnlocked('hammer'))
        ? `🔨 오두막 증축 공사 (${state.cottageBuild.progress}%)`
        : '🚪 오두막 실내로 들어가기';
      consider(cabinHouseMesh, STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z) + 1.5, STARTER_CABIN_POS.z + 1.5, lbl, 'building');
    }

    // 3) 논밭 구획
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
      consider(m, p.x, py + 0.45, p.z, lbl, 'crop_plot', p);
    }

    // 4) 거목
    for (const tr of treeEntities) {
      consider(tr.mesh, tr.x, tr.baseY + 1.5, tr.z, '🪓 거목 벌목 · 통나무 채집', 'tree_spot');
    }

    // 5) 바닥 나뭇가지 · 들꽃 · 절벽 광맥
    for (const n of resourceNodes) {
      const ny = getTerrainHeightWorld(n.x, n.z);
      const lbl = n.kind === 'mineral_vein'
        ? '⛏️ 희귀 광맥 채광하기'
        : n.kind === 'wildflower_spot'
          ? '🌼 야생 들꽃 채집하기'
          : '🌿 나뭇가지 줍기';
      consider(n.mesh, n.x, ny + 0.5, n.z, lbl, n.kind);
    }

    // 6) 남쪽 해변 물고기
    for (const f of fishEntities) {
      const d = Math.hypot(player.pos.x - f.mesh.position.x, player.pos.z - f.mesh.position.z);
      if (d < 5.5 && d < bestDist) {
        bestDist = d;
        best = { mesh: f.mesh, pos: f.mesh.position.clone().add(new THREE.Vector3(0, 0.4, 0)), label: '🎣 캐스팅 물고기 낚시', kind: 'fish_spot' };
      }
    }
  } else if (indoorRefs?.exitMat) {
    const ep = indoorRefs.exitMat.position;
    consider(indoorRefs.exitMat, ep.x, 0.8, ep.z, '🌿 대초원으로 나가기', 'exit_house');
  }

  currentTargetInfo = best;
  const vp = getLogicalViewport();

  // 중앙 소원의 씨앗 근접 플로팅 바
  const distToWish = state.currentZone === 'planet' ? Math.hypot(player.pos.x, player.pos.z) : 999;
  if (distToWish < 4.5 && !state.visitingVillageId) {
    const prof = computeWorldTreeProfile(state.worldTree);
    const wTitle = document.getElementById('pp-wq-title');
    const wExp = document.getElementById('pp-wq-exp');
    if (wTitle) wTitle.textContent = prof.level === 0 ? '🌱 중앙 빈 소원 화단' : `🌳 Lv.${prof.level} ${prof.customTitle}`;
    if (wExp) wExp.textContent = prof.level === 0 ? `나뭇가지 ${Math.min(3, state.gatherStats.twigs)}/3 · 들꽃 ${Math.min(2, state.gatherStats.wildflowers)}/2` : `누적 EXP ${prof.exp} · DNA 총합 ${prof.totalDna}pt`;
    wishBar?.classList.remove('hidden');
  } else {
    wishBar?.classList.add('hidden');
  }

  // 오두막 증축/광물 변이 근접 플로팅 바
  const distToCabin = state.currentZone === 'planet' ? Math.hypot(player.pos.x - STARTER_CABIN_POS.x, player.pos.z - STARTER_CABIN_POS.z) : 999;
  if (distToCabin < 5.2 && distToWish >= 4.5 && !state.visitingVillageId && isToolUnlocked('hammer')) {
    const fill = document.getElementById('pp-bi-fill');
    const title = document.getElementById('pp-bi-title');
    const edLbl = document.getElementById('pp-bi-edition');
    const prog = state.cottageBuild.upgraded ? 100 : (state.cottageBuild.progress || 0);
    if (fill) fill.style.width = `${prog}%`;
    if (title) title.textContent = state.cottageBuild.upgraded ? '🏡 4단계 증축 코티지 (100% 완공)' : `🏗️ 내 오두막 4단계 증축 공정 (${prog}%)`;
    const edObj = RARE_MINERAL_EDITIONS.find((e) => e.editionId === state.cottageBuild.infusedMineral);
    if (edLbl) edLbl.textContent = edObj ? `${edObj.icon} ${edObj.editionName}` : '일반 통나무집';
    buildBar?.classList.remove('hidden');
  } else {
    buildBar?.classList.add('hidden');
  }

  // 정밀 농사 민트색 타겟 프레임 & 플로팅 작물 카드 (⏱ 1일 | 벼 모종 / 작물 | 수확: 0/1)
  const isFarmTool = ['shovel', 'seed_bag', 'watering'].includes(state.activeTool);
  let focusPlot = best?.kind === 'crop_plot' ? best.extra : null;
  if (!focusPlot && (state.precisionFarmMode || isFarmTool) && state.currentZone === 'planet') {
    let minPD = 5.2;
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

    const proj = new THREE.Vector3(focusPlot.x, py + 0.75, focusPlot.z).project(camera);
    if (proj.z < 1 && cropCard) {
      const sx = (proj.x * 0.5 + 0.5) * vp.width;
      const sy = (-proj.y * 0.5 + 0.5) * vp.height;
      cropCard.style.left = `${Math.min(vp.width - 250, Math.max(16, sx))}px`;
      cropCard.style.top = `${Math.max(58, sy)}px`;

      const mainLine = document.getElementById('pp-crop-float-main');
      const subLine = document.getElementById('pp-crop-float-sub');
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
      if (subLine) {
        subLine.textContent = `파종 선택: 🌾 ${cMeta.name} ${state.precisionFarmMode ? '· [정밀 농사 ON]' : '· [T키로 정밀 농사 토글]'}`;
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

// ==================== STEP 7.1: 정면 3D 클로즈업 코디 & 투톤 염색 스튜디오 ====================
const STUDIO_CAM_PRESETS = {
  face: { camY: 1.24, lookY: 1.18, dist: 2.15 },
  upper: { camY: 1.00, lookY: 0.92, dist: 2.55 },
  body: { camY: 0.90, lookY: 0.82, dist: 3.55 },
  lower: { camY: 0.65, lookY: 0.55, dist: 2.65 },
  feet: { camY: 0.45, lookY: 0.28, dist: 2.15 },
  full: { camY: 0.90, lookY: 0.82, dist: 3.60 }
};

function ensureDressupStudio() {
  if (dressupStudio) return dressupStudio;
  const canvas = document.getElementById('pp-dressup-canvas');
  if (!canvas) return null;

  const vp = getLogicalViewport();
  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, vp.width / Math.max(1, vp.height), 0.1, 30);
  cam.position.set(0, 1.24, 2.15);
  cam.lookAt(0, 1.18, 0);

  const ren = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  ren.setSize(vp.width, vp.height);
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.05;

  sc.add(new THREE.AmbientLight(0xFFFFFF, 0.46));
  const key = new THREE.DirectionalLight(0xFFF8EA, 2.1);
  key.position.set(2.2, 3.6, 3.8);
  sc.add(key);
  sc.add(new THREE.HemisphereLight(0xE0F2FE, 0x1E4628, 0.72));
  const rim = new THREE.DirectionalLight(0x93C5FD, 1.0);
  rim.position.set(-2.5, 2.2, -2.8);
  sc.add(rim);

  const podTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.74, 0.08, 40),
    new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4 })
  );
  podTop.position.y = -0.04;
  const podRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.70, 0.022, 12, 48),
    new THREE.MeshStandardMaterial({ color: '#22C55E', roughness: 0.28, metalness: 0.45 })
  );
  podRim.rotation.x = Math.PI / 2;
  podRim.position.y = -0.005;
  sc.add(podTop, podRim);

  state.avatar = normalizeAvatarState(state.avatar);
  const mesh = buildPetitPlanetStylizedAvatar(state.avatar, 1.0, false);
  mesh.rotation.y = 0;
  sc.add(mesh);

  dressupStudio = {
    open: false,
    scene: sc,
    camera: cam,
    renderer: ren,
    mesh,
    activeCat: 'hair',
    dyeSlot: 0,
    yaw: 0,
    targetYaw: 0,
    dragging: false,
    lastX: 0,
    waveTimer: 1.0,
    camCur: { ...STUDIO_CAM_PRESETS.face },
    camGoal: { ...STUDIO_CAM_PRESETS.face }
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
    showToast('✨ 새로운 3D 아웃도어·투톤 코디가 적용되었어요!');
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
    if (k === 'w' || e.key === 'ArrowUp') { player.keys.w = true; player.walkTarget = null; }
    if (k === 's' || e.key === 'ArrowDown') { player.keys.s = true; player.walkTarget = null; }
    if (k === 'a' || e.key === 'ArrowLeft') { player.keys.a = true; player.walkTarget = null; }
    if (k === 'd' || e.key === 'ArrowRight') { player.keys.d = true; player.walkTarget = null; }
    if (e.code === 'Space' && player.onGround) { player.velY = 6.2; player.onGround = false; }
    if (e.code === 'Tab') {
      e.preventDefault();
      if (radialWheelOpen) closeRadialWheel();
      else openRadialWheel();
    }
    if (k === 't') {
      // [T 정밀 농사 모드] 토글 & 파종 씨앗 순환 지원
      state.precisionFarmMode = !state.precisionFarmMode;
      updateHUD();
      showToast(state.precisionFarmMode ? '🎯 [T 정밀 농사 모드 ON] 민트색 그리드 타겟팅이 고정됩니다!' : '🎯 [정밀 농사 모드 해제]');
    }
    if (k === 'e' && !state.decorateMode) handleContextInteraction();
    if (k === 'r' && state.decorateMode) {
      state.previewRotY = ((state.previewRotY || 0) + Math.PI / 2) % (Math.PI * 2);
    }
    if (k === 'x' && state.decorateMode) removeAimedPlacedItem();
    if (k === 'escape') {
      closeRadialWheel();
      if (dressupStudio?.open) closeDressupStudio();
      if (state.decorateMode) toggleBuilderMode(false);
    }

    const numMap = { '1': 'hand', '2': 'watering', '3': 'axe', '4': 'shovel', '5': 'seed_bag', '6': 'rod', '7': 'hammer', '8': 'pickaxe' };
    if (numMap[k]) selectQuickTool(numMap[k], false);
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') player.keys.w = false;
    if (k === 's' || e.key === 'ArrowDown') player.keys.s = false;
    if (k === 'a' || e.key === 'ArrowLeft') player.keys.a = false;
    if (k === 'd' || e.key === 'ArrowRight') player.keys.d = false;
  });

  // 플로팅 조이스틱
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

  // 화면 드래그 360° 시점 회전 + 짧은 탭 클릭 상호작용/꾸미기 실행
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
    usePointerRay = true;

    player.draggingLook = true;
    player.dragPointerId = e.pointerId;
    player.dragMovedPx = 0;
    player.lastPointerX = lp.x;
    player.lastPointerY = lp.y;

    // 지형 변형 / 산책로 탭에서는 드래그 페인팅 지원!
    if (state.decorateMode && (state.builderTab === 'terraform' || state.builderTab === 'trails')) {
      executeBuilderClick();
    }
  });

  window.addEventListener('pointermove', (e) => {
    const lp = mapClientToLogical(e.clientX, e.clientY);
    pointerNdc.x = (lp.x / Math.max(1, lp.width)) * 2 - 1;
    pointerNdc.y = -(lp.y / Math.max(1, lp.height)) * 2 + 1;
    usePointerRay = true;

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
          const aimed = getAimedObject(12);
          if (aimed) handleContextInteraction(aimed);
        }
      }
      isPointerDownOnCanvas = false;
    }
  });

  wrap.addEventListener('wheel', (e) => {
    const delta = THREE.MathUtils.clamp(e.deltaY * 0.0035, -0.8, 0.8);
    camRig.targetDist = THREE.MathUtils.clamp(camRig.targetDist + delta, 4.4, 9.5);
  }, { passive: true });

  // HUD 버튼 바인딩
  document.getElementById('pp-mission-tracker')?.addEventListener('click', () => systems.openSubAppModal('missions'));
  document.getElementById('pp-tree-title-pill')?.addEventListener('click', () => systems.openSubAppModal('wish_tree'));
  document.getElementById('pp-top-neighbors')?.addEventListener('click', () => systems.openSubAppModal('neighbor_visit'));
  document.getElementById('pp-top-gallery')?.addEventListener('click', () => systems.openSubAppModal('gallery'));
  document.getElementById('pp-top-bag')?.addEventListener('click', () => systems.openSubAppModal('mat_bag'));

  document.getElementById('pp-btn-mini-wardrobe')?.addEventListener('click', () => openDressupStudio());
  document.getElementById('pp-btn-snap')?.addEventListener('click', () => {
    state.birdEyeOverride = !state.birdEyeOverride;
    document.getElementById('pp-btn-snap')?.classList.toggle('active', state.birdEyeOverride);
    showToast(state.birdEyeOverride ? '📷 대초원 조망 와이드 카메라 전환!' : '📷 낮은 수평 눈높이 3인칭 카메라로 복귀!');
  });
  document.getElementById('pp-btn-decorate-open')?.addEventListener('click', () => toggleBuilderMode(true));
  document.getElementById('pp-btn-precision-farm')?.addEventListener('click', () => {
    state.precisionFarmMode = !state.precisionFarmMode;
    updateHUD();
    showToast(state.precisionFarmMode ? '🎯 [T 정밀 농사 모드 ON] 민트색 밭고랑 타겟 프레임 활성화!' : '🎯 [정밀 농사 모드 해제]');
  });
  document.getElementById('pp-btn-zone-toggle')?.addEventListener('click', () => enterOrExitHouse('planet'));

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
      if (selectQuickTool(slot.dataset.rtool, false)) closeRadialWheel();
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
    showToast(`❤️ 응원 보냄! (+80 G) ${vil.recipeHint}`);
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

// ==================== 메인 루프 (물리 이동 · 단차 등반 · 낮은 수평 눈높이 카메라 · 애니메이션) ====================
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
  lastTime = now;
  const tSec = now * 0.001;

  // 해금 모달 3D 도구 회전 렌더링 (배경 이중 렌더 스킵)
  if (toolUnlockStage && !document.getElementById('pp-tool-unlock-modal')?.classList.contains('hidden')) {
    toolUnlockStage.holder.children.forEach((ch, idx) => {
      ch.rotation.y += dt * 1.9;
      ch.position.y = Math.sin(tSec * 3.0 + idx) * 0.05;
    });
    toolUnlockStage.renderer.render(toolUnlockStage.scene, toolUnlockStage.camera);
    return;
  }

  // 풀스크린 정면 3D 코디 스튜디오 렌더링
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

  // 1) 캐릭터 이동 & 계단식 언덕 높이(y축) 자연 등반 동기화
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

    const nextX = THREE.MathUtils.clamp(player.pos.x + moveX * player.speed * dt, -30.5, 30.5);
    const nextZ = THREE.MathUtils.clamp(player.pos.z + moveZ * player.speed * dt, -30.5, 29.0);

    let canStep = true;
    if (state.currentZone === 'planet') {
      const curG = worldToGrid(player.pos.x, player.pos.z);
      const nxtG = worldToGrid(nextX, nextZ);
      if (nxtG) {
        const nxtCell = state.terrain[nxtG.gz]?.[nxtG.gx];
        const curCell = curG ? state.terrain[curG.gz]?.[curG.gx] : null;
        // 깊은 물길(나무 다리 없음) 및 2단 이상 가파른 절벽 벽면 충돌 방지 (1단 계단식 언덕은 부드럽게 등반 허용!)
        if (nxtCell?.water && nxtCell.decal !== 'wood_bridge' && nxtG.gz < 21) {
          canStep = false;
        }
        if (curCell && nxtCell && !nxtCell.water && (nxtCell.h - (curCell.h || 0)) >= 2) {
          canStep = false;
        }
      }
      // 오두막 본체 충돌 반경
      if (Math.hypot(nextX - STARTER_CABIN_POS.x, nextZ - STARTER_CABIN_POS.z) < 2.15) {
        canStep = false;
      }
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
    player.velY -= 16.0 * dt;
    player.pos.y += player.velY * dt;
    if (player.pos.y <= groundY) {
      player.pos.y = groundY;
      player.velY = 0;
      player.onGround = true;
    }
  } else {
    player.pos.y = THREE.MathUtils.lerp(player.pos.y, groundY, Math.min(1, dt * 16));
  }

  // 액션 모션 타이머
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
    const hopY = moving ? Math.abs(Math.sin(player.bobPhase)) * 0.06 : 0;
    worldAvatarMesh.position.set(player.pos.x, player.pos.y + hopY, player.pos.z);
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

  // ==================== STEP 1.3: 낮은 수평 눈높이 3인칭 카메라 (높이 2.15m · 거리 5.8m · 부각 12°) ====================
  const isBird = state.decorateMode || state.birdEyeOverride;
  const desiredPitch = isBird ? 44.0 : camRig.targetPitchDeg;
  const desiredDist = isBird ? 18.5 : camRig.targetDist;

  const smCam = 1 - Math.exp(-8.5 * dt);
  camRig.yaw = THREE.MathUtils.lerp(camRig.yaw, camRig.targetYaw, smCam);
  camRig.pitchDeg = THREE.MathUtils.lerp(camRig.pitchDeg, desiredPitch, smCam);
  camRig.dist = THREE.MathUtils.lerp(camRig.dist, desiredDist, smCam);

  // dist=5.8m, pitch=12° 일 때 sin(12°)*5.8 = 1.20m ➔ focus.y = player.y + 0.98m 이면 정확히 카메라 높이 y = player.y + 2.18m 달성!
  const targetFocus = new THREE.Vector3(player.pos.x, player.pos.y + (isBird ? 0.6 : 0.98), player.pos.z);
  camRig.focus.lerp(targetFocus, smCam);

  const pitchRad = THREE.MathUtils.degToRad(camRig.pitchDeg);
  const hDist = Math.cos(pitchRad) * camRig.dist;
  const vDist = Math.sin(pitchRad) * camRig.dist;

  camera.position.set(
    camRig.focus.x + Math.sin(camRig.yaw) * hDist,
    camRig.focus.y + vDist,
    camRig.focus.z + Math.cos(camRig.yaw) * hDist
  );
  // 캐릭터 어깨 너머로 드넓은 초원 지평선과 거목·코발트 하늘이 화면 상단에 시원하게 펼쳐지도록 시선 높이(1.18m) 조준!
  const aimPoint = camRig.focus.clone();
  if (!isBird) aimPoint.y = player.pos.y + 1.18;
  camera.lookAt(aimPoint);

  // 2) 자연물 환경 애니메이션 (거목 흔들림 · 풀잎 산들바람 · 세계수 DNA 유영 물고기/그네/보석 · 폭포 · 물고기)
  for (const tr of treeEntities) {
    if (tr.shakeTimer > 0) {
      tr.shakeTimer = Math.max(0, tr.shakeTimer - dt);
      const decay = tr.shakeTimer / 0.68;
      const sway = Math.sin(tr.shakeTimer * 36) * 0.13 * decay * tr.shakeDir;
      tr.mesh.rotation.z = sway;
    } else {
      tr.mesh.rotation.z = THREE.MathUtils.lerp(tr.mesh.rotation.z, Math.sin(tSec * 1.1 + tr.x) * 0.012, dt * 5);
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

  if (planetRefs?.grassBladeGroups) {
    for (const gb of planetRefs.grassBladeGroups) {
      gb.mesh.rotation.z = Math.sin(tSec * 2.2 + gb.phase) * 0.09;
    }
  }
  if (planetRefs?.waterfallMeshes) {
    planetRefs.waterfallMeshes.forEach((wm, idx) => {
      wm.scale.y = 1 + Math.sin(tSec * 7 + idx) * 0.04;
    });
  }
  if (planetRefs?.waveMeshes) {
    planetRefs.waveMeshes.forEach((wv) => {
      const s = wv.baseScale + Math.sin(tSec * 1.6 + wv.phase) * 0.03;
      wv.mesh.scale.set(s, s, 1);
    });
  }

  // 세계수 4대 DNA 실시간 애니메이션 (바다 물고기 유영 · 숲 그네 흔들림 · 광물 코어 회전 · 오라)
  if (worldTreeMesh?.userData) {
    if (worldTreeMesh.userData.fishOrbit) {
      worldTreeMesh.userData.fishOrbit.rotation.y += dt * 0.75;
    }
    if (worldTreeMesh.userData.swingPivot) {
      worldTreeMesh.userData.swingPivot.rotation.x = Math.sin(tSec * 1.8) * 0.16;
    }
    if (worldTreeMesh.userData.floatingCrystal) {
      worldTreeMesh.userData.floatingCrystal.rotation.y += dt * 1.2;
      worldTreeMesh.userData.floatingCrystal.position.y += Math.sin(tSec * 2.5) * 0.003;
    }
    if (worldTreeMesh.userData.auraPoints) {
      worldTreeMesh.userData.auraPoints.rotation.y += dt * 0.45;
    }
  }
  if (cabinHouseMesh?.userData?.dustGroup) {
    cabinHouseMesh.userData.dustGroup.rotation.y += dt * 0.6;
    cabinHouseMesh.userData.dustGroup.position.y = Math.sin(tSec * 2.8) * 0.12;
  }

  for (const f of fishEntities) {
    f.mesh.position.x = f.baseX + Math.sin(tSec * 1.1 + f.phase) * 1.2;
    f.mesh.position.z = f.baseZ + Math.cos(tSec * 0.9 + f.phase) * 0.8;
    f.mesh.rotation.y = Math.atan2(Math.cos(tSec * 1.1 + f.phase), -Math.sin(tSec * 0.9 + f.phase));
  }

  // 물 준 작물 자연 성장 타이머
  for (const p of state.cropPlots) {
    if (p.cropId && p.watered && p.stage < 2) {
      p.growTimer = (p.growTimer || 0) + dt;
      if (p.growTimer >= 8) {
        p.stage = 2;
        mountCropPlot(p);
      }
    }
  }

  // 튀어나오는 채집 드롭 아이템 물리 & 파티클 업데이트
  for (let i = poppingDrops.length - 1; i >= 0; i--) {
    const d = poppingDrops[i];
    d.age += dt;
    d.vy -= 9.5 * dt;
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

// ==================== STEP 0.3: 2단계 인트로 시퀀스 ====================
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

  let pct = 25;
  const timer = setInterval(() => {
    pct = Math.min(100, pct + 25);
    if (loadFill) loadFill.style.width = `${pct}%`;
    if (loadPct) loadPct.textContent = `${pct}%`;
    if (pct >= 100) {
      clearInterval(timer);
      if (loadTxt) loadTxt.textContent = '리얼 3D 대자연 오픈필드 준비 완료!';
      setTimeout(() => {
        loaderCard?.classList.add('hidden');
        btnRow?.classList.remove('hidden');
      }, 180);
    }
  }, 240);

  const dismiss = (msg) => {
    introActive = false;
    overlay.classList.add('fade-out');
    setTimeout(() => overlay.classList.add('hidden'), 460);
    if (msg) showToast(msg);
  };

  document.getElementById('pp-btn-new-game')?.addEventListener('click', () => {
    resetToNewGame();
    dismiss('🌱 0원 새 게임 시작! 초원의 나뭇가지와 들꽃을 모아 중앙 빈 소원 화단에 씨앗을 심어보세요!');
  });

  document.getElementById('pp-btn-continue-game')?.addEventListener('click', () => {
    loadState();
    rebuildWorld();
    refreshAvatarVisuals();
    applyAtmosphere();
    updateHUD();
    dismiss('🌿 저장된 내 대초원 월드로 돌아왔어요!');
  });
}

// ==================== 부트스트랩 ====================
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
    infuseHouseWithMineral
  });

  initThree();
  bindEvents();
  player.pos.set(0, getTerrainHeightWorld(0, 4.6), 4.6);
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
    resetToNewGame,
    getLogicalViewport,
    getTerrainHeightWorld,
    treeEntities,
    fishEntities,
    cropMeshes,
    getResourceNodes: () => resourceNodes,
    getWorldTreeMesh: () => worldTreeMesh,
    getCabinHouseMesh: () => cabinHouseMesh,
    getWorldAvatarMesh: () => worldAvatarMesh,
    getLoadedGLBStatus,
    PLAYER_UNIT_HEIGHT,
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
