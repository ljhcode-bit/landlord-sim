// 쁘띠 플래닛(Petit Planet): 3인칭 곡면 행성 · 원형 도구 링 · 채집·건축·인테리어 메인 엔진
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  CRAFT_MATERIALS,
  PLANET_ORIGINS,
  LUCA_ARBOR_LEVELS,
  SEASONS,
  WEATHERS,
  PLANET_BUILDINGS,
  SPACE_STAGES,
  ITEM_CATEGORIES,
  FURNITURE_CATALOG,
  INSPO_CARDS,
  CROPS_CATALOG,
  NEIGHBORS_DATA,
  SYNERGY_SETS,
  CURATED_BLUEPRINTS,
  AVATAR_SPECIES,
  AVATAR_HAIRS,
  AVATAR_EYES,
  AVATAR_OUTFITS,
  AVATAR_HATS,
  AVATAR_COLORS,
  RARE_MINERAL_EDITIONS,
  DRESSUP_CATEGORIES,
  DRESSUP_PARTS,
  DRESSUP_PALETTE,
  RADIAL_TOOLS,
  PLANET_MISSIONS
} from './petit-catalog.js';
import {
  GRID_N,
  TILE_SIZE,
  ELEV_STEP,
  gridToWorld,
  worldToGrid,
  getCurvedDomeOffset,
  buildPlanetTerrainMesh,
  buildHarvestTreeMesh,
  buildHouseConstructionMesh,
  buildEmptyHousePlotMesh,
  buildTwigNodeMesh,
  buildMineralVeinMesh,
  buildBeachShellMesh,
  buildLucaArborMesh,
  buildPlanetBuildingMesh,
  buildCropPlotMesh,
  buildStarOreMesh,
  buildForageNodeMesh,
  buildFishShadowMesh,
  buildBugMesh,
  buildFurnitureMesh,
  buildIndoorRoomEnvironment,
  buildAvatarMesh,
  buildFirstPersonHands
} from './petit-mesh-factory.js';
import {
  build3DToolMesh,
  buildPetitPlanetStylizedAvatar,
  normalizeAvatarState,
  applyAvatarJointAnimation,
  ensure3DThumbnailsGenerated,
  getTool3DThumb,
  getPart3DThumb
} from './petit-tools-avatar.js';
import { createSystemsController } from './petit-systems.js';
import { getSkyGradientTexture, getImageTexture, getStardustGlowTexture } from './petit-textures.js';
import { preloadPetitGLBModels, getLoadedGLBStatus, PLAYER_UNIT_HEIGHT, instantiateGLB } from './petit-glb-loader.js';

const SAVE_KEY = 'petit_planet_diorama_v11';
let introActive = true;

// ==================== 정방향(0°) 16:9 고정 비율 컨테이너 뷰포트 & 좌표 동기화 ====================
function getGameContainerEl() {
  return document.getElementById('game-container') || document.getElementById('petit-planet-app') || document.body;
}

function getLogicalViewport() {
  const el = getGameContainerEl();
  const rect = el ? el.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth || 1280, height: window.innerHeight || 720 };
  const width = Math.max(1, Math.round(rect.width || window.innerWidth || 1280));
  const height = Math.max(1, Math.round(rect.height || window.innerHeight || 720));
  return {
    left: rect.left || 0,
    top: rect.top || 0,
    width,
    height,
    rawW: width,
    rawH: height,
    isPortrait: false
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

function syncLandscapeLock() {
  return getLogicalViewport();
}

function createDefaultTerrain() {
  const grid = [];
  for (let gz = 0; gz < GRID_N; gz++) {
    const row = [];
    for (let gx = 0; gx < GRID_N; gx++) {
      let h = 0;
      let water = false;
      let waterfall = false;
      let decal = null;

      // 북쪽 루카 나무 언덕(h=2) & 북서·북동 전망 테라스(h=1)
      if (gz <= 2 && gx >= 5 && gx <= 8) h = 2;
      else if (gz === 3 && gx >= 5 && gx <= 9) h = 1;
      else if (gz <= 2 && gx <= 3) h = 1;
      else if (gz <= 3 && gx >= 12) h = 1;

      // 동쪽 절벽 폭포 -> 맑은 시냇물 & 연못 (gx=9 수로)
      if (gz === 2 && gx === 8) waterfall = true;
      if ((gx === 9 && gz >= 3 && gz <= 10) || (gx === 10 && gz >= 7 && gz <= 8)) {
        h = 0;
        water = true;
      }

      // 중앙 광장 중심 산책로(서쪽 빌라·카페 / 남서쪽 텃밭 / 동쪽 다리 직결)
      if (gz >= 5 && gz <= 9 && gx === 6) decal = 'stone_path';
      else if (gz === 6 && gx >= 4 && gx <= 10 && !water) decal = 'stone_path';
      else if (gz === 8 && gx >= 4 && gx <= 6) decal = 'wood_path';
      else if ((gx === 5 && gz === 5) || (gx === 7 && gz === 5)) decal = 'sakura_decal';

      row.push({ h, water, waterfall, decal });
    }
    grid.push(row);
  }
  return grid;
}

function createDefaultCropPlots() {
  return [
    { id: 'p0', x: -8.9, z: 6.45, tilled: false, cropId: null, stage: 0, growTimer: 0, watered: false, fertilized: false, quality: 1 },
    { id: 'p1', x: -7.7, z: 6.45, tilled: false, cropId: null, stage: 0, growTimer: 0, watered: false, fertilized: false, quality: 1 },
    { id: 'p2', x: -6.5, z: 6.45, tilled: false, cropId: null, stage: 0, growTimer: 0, watered: false, fertilized: false, quality: 1 },
    { id: 'p3', x: -5.3, z: 6.45, tilled: true, cropId: 'honey_carrot', stage: 1, growTimer: 3, watered: false, fertilized: false, quality: 1 },
    { id: 'p4', x: -4.1, z: 6.45, tilled: true, cropId: 'star_berry', stage: 1, growTimer: 3, watered: false, fertilized: false, quality: 1 },
    { id: 'p5', x: -8.9, z: 7.75, tilled: false, cropId: null, stage: 0, growTimer: 0, watered: false, fertilized: false, quality: 1 },
    { id: 'p6', x: -7.7, z: 7.75, tilled: false, cropId: null, stage: 0, growTimer: 0, watered: false, fertilized: false, quality: 1 },
    { id: 'p7', x: -6.5, z: 7.75, tilled: false, cropId: null, stage: 0, growTimer: 0, watered: false, fertilized: false, quality: 1 },
    { id: 'p8', x: -5.3, z: 7.75, tilled: false, cropId: null, stage: 0, growTimer: 0, watered: false, fertilized: false, quality: 1 },
    { id: 'p9', x: -4.1, z: 7.75, tilled: false, cropId: null, stage: 0, growTimer: 0, watered: false, fertilized: false, quality: 1 },
    { id: 'p10', x: -8.9, z: 9.05, tilled: false, cropId: null, stage: 0, growTimer: 0, watered: false, fertilized: false, quality: 1 },
    { id: 'p11', x: -7.7, z: 9.05, tilled: false, cropId: null, stage: 0, growTimer: 0, watered: false, fertilized: false, quality: 1 },
    { id: 'p12', x: -6.5, z: 9.05, tilled: false, cropId: null, stage: 0, growTimer: 0, watered: false, fertilized: false, quality: 1 },
    { id: 'p13', x: -5.3, z: 9.05, tilled: false, cropId: null, stage: 0, growTimer: 0, watered: false, fertilized: false, quality: 1 },
    { id: 'p14', x: -4.1, z: 9.05, tilled: false, cropId: null, stage: 0, growTimer: 0, watered: false, fertilized: false, quality: 1 }
  ];
}

function createInitialGameState() {
  return {
    hasPickedOrigin: false,
    planetOrigin: 'meadow',
    customEnv: { groundHex: '#74A892', waterHex: '#5AA8C7', skyHex: '#BDD2EC', cliffHex: '#9C826B' },
    season: 'spring',
    weather: 'clear',
    lightingMode: 'day',
    currentZone: 'planet',
    coins: 0,
    lucaEnergy: 0,
    lucaLevel: 1,
    starDashBonusPop: 0,
    stageId: 1,
    unlockedStages: [1],
    decorateMode: false,
    planetMakerMode: false,
    makerTool: 'raise',
    movingBuildingId: null,
    activeTool: 'hand',
    unlockedTools: ['hand'],
    unlockedQuestIds: [],
    selectedSeedId: 'honey_carrot',
    selectedCategory: 'all',
    selectedCatalogId: null,
    selectedInfuseMineral: null,
    previewRotY: 0,
    birdEyeOverride: false,

    terrain: createDefaultTerrain(),
    buildings: [
      { id: 'plaza_hq', gx: 6, gz: 4, rotY: 0 },
      { id: 'player_house', gx: 3, gz: 4, rotY: 0.16 },
      { id: 'general_shop', gx: 3, gz: 7, rotY: 0.12 },
      { id: 'omni_gallery', gx: 11, gz: 4, rotY: -0.24 },
      { id: 'neighbor_house_1', gx: 11, gz: 9, rotY: -0.26 },
      { id: 'neighbor_house_2', gx: 2, gz: 2, rotY: 0.28 }
    ],
    invitedNeighbors: ['turtle_npc', 'poodle_npc', 'bunny_npc'],
    neighborAffinity: { turtle_npc: 1, poodle_npc: 1, bunny_npc: 1 },
    buildingLevels: { player_house: 1, general_shop: 1, omni_gallery: 1, neighbor_house_1: 1, plaza_hq: 1, neighbor_house_2: 1 },

    cropPlots: createDefaultCropPlots(),

    gatherStats: { twigs: 0, trees: 0, crops: 0, fish: 0, minerals: 0, stack: 0 },
    pinnedMissionId: 'quest_1_settle',
    claimedMissionIds: [],
    builtNewCottage: false,
    cottageBuild: {
      stage: 1,
      progress: 0,
      infusedMineral: null
    },

    inventory: {
      twig: 0,
      clover: 0,
      wood: 0,
      herb_berry: 0,
      lavender: 0,
      pink_rose: 0,
      cream_sand: 0,
      terracotta: 0,
      mint_quartz: 0,
      star_ore: 0,
      gold_flake: 0,
      star_crystal: 0,
      moonstone: 0,
      sun_amber: 0,
      dew_drop: 0,
      star_shell: 0,
      silk_ribbon: 0,
      drift_star: 0,
      fertilizer: 0,
      honey_carrot: 0,
      star_berry: 0,
      cloud_wheat: 0,
      honey_pumpkin: 0
    },
    p2pMarket: {
      myListings: [],
      peerListings: [],
      history: []
    },
    unlockedInspoIds: [],
    craftedFurnitureIds: [],
    donatedIds: [],

    planetPlaced: [],
    indoorPlaced: CURATED_BLUEPRINTS[0].items.slice(0, 3).map((it, i) => ({ uid: `in_${i}`, ...it, lightOn: true, blindOpen: true, edition: null })),
    customBlueprints: [null, null, null],

    avatar: normalizeAvatarState({})
  };
}

const state = createInitialGameState();

function hasSavedGameData() {
  try {
    return Boolean(localStorage.getItem(SAVE_KEY));
  } catch (_) {
    return false;
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const p = JSON.parse(raw);
    Object.assign(state, createInitialGameState(), p);
    state.avatar = normalizeAvatarState(state.avatar);
    if (!Array.isArray(state.unlockedTools) || state.unlockedTools.length === 0) state.unlockedTools = ['hand'];
    if (!Array.isArray(state.unlockedQuestIds)) state.unlockedQuestIds = [];
    if (!state.cottageBuild) state.cottageBuild = { stage: state.builtNewCottage ? 4 : 1, progress: state.builtNewCottage ? 100 : 0, infusedMineral: null };
    if (!Array.isArray(state.terrain) || state.terrain.length !== GRID_N) state.terrain = createDefaultTerrain();
    if (!state.gatherStats) state.gatherStats = { twigs: 0, trees: 0, crops: 0, fish: 0, minerals: 0, stack: 0 };
    if (!state.claimedMissionIds) state.claimedMissionIds = [];
    return true;
  } catch (_) {
    return false;
  }
}

function resetToNewGame() {
  try {
    localStorage.clear();
  } catch (_) {}
  const fresh = createInitialGameState();
  Object.keys(state).forEach((k) => { delete state[k]; });
  Object.assign(state, fresh);
  player.pos.set(-0.2, 0.2, 3.2);
  player.savedPlanetPos.set(-0.2, 0.2, 3.2);
  player.walkTarget = null;
  player.velY = 0;
  player.facingYaw = Math.PI;
  camRig.mode = 'follow';
  camRig.closeupTarget = null;
  camRig.yaw = 0.08;
  camRig.targetYaw = 0.08;
  camRig.pitchDeg = 23.5;
  camRig.targetPitchDeg = 23.5;
  camRig.dist = 7.4;
  camRig.targetDist = 7.4;
  camRig.focus.set(-0.2, 0.95, 3.2);
  passiveAcc = 0;

  if (walkTargetRing) walkTargetRing.visible = false;
  setGhostCatalogItem(null);
  rebuildWorld();
  refreshAvatarVisuals();
  applyAtmosphere();
  syncRadialWheelUI('hand');
  renderCategoryTabs();
  renderCatalogCards();
  updateHUD();
  saveState();
}

function saveState() {
  try {
    const copy = { ...state };
    delete copy.decorateMode;
    delete copy.planetMakerMode;
    delete copy.movingBuildingId;
    localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
  } catch (_) {}
}

// ==================== Three.js 전역 런타임 ====================
let scene, camera, renderer, ambientLight, hemiLight, sunLight, fillLight;
let composer = null;
let ssaoPass = null;
let bloomPass = null;
let pmremGen = null;
let envRenderTarget = null;
let worldGroup = null;
let planetRefs = null;
let indoorRefs = null;
let fpHandsGroup = null;
let worldAvatarMesh = null;
let weatherParticles = null;
let fxParticles = [];
let poppingDrops = []; // 나무 흔들기/수확 시 포물선으로 톡톡 튀어나오는 목재/열매

const placedMeshes = new Map();
const cropMeshes = new Map();
const resourceNodes = []; // { id, kind, mesh, x, z }
const treeEntities = [];  // { id, mesh, x, z, shakeTimer, shakeDir, fruitCount, respawnTimer }
const fishEntities = [];
const bugEntities = [];
const neighborEntities = [];
let buildPlotMesh = null;

let ghostGroup = null;
let ghostRing = null;
let currentSnapPose = null;
let movingOriginBackup = null;
let avatarPreview = null;
let toolUnlockStage = null;
let dressupStudio = null;
let houseBounceScale = 1.0;
let systems = null;
let radialWheelOpen = false;
let currentTargetInfo = null; // 노란색 타겟 마커(⦿)가 가리키는 현재 상호작용 대상

const player = {
  pos: new THREE.Vector3(-0.2, 0.2, 3.2),
  savedPlanetPos: new THREE.Vector3(-0.2, 0.2, 3.2),
  walkTarget: null,
  velY: 0,
  knockX: 0,
  knockZ: 0,
  facingYaw: 0,
  bobPhase: 0,
  swingTimer: 0,
  actionType: null,
  actionElapsed: 0,
  actionDuration: 0.75,
  emoteTimer: 0,
  emoteType: null,
  onGround: true,
  keys: { w: false, a: false, s: false, d: false },
  draggingLook: false,
  dragPointerId: null,
  dragMovedPx: 0,
  lastPointerX: 0,
  lastPointerY: 0
};

// 모바일 좌측 하단 플로팅 조이스틱 런타임
const joystick = {
  active: false,
  pointerId: null,
  originX: 0,
  originY: 0,
  vecX: 0,
  vecY: 0,
  maxRadius: 42
};

// 쁘띠 플래닛 3인칭 로우 백뷰 카메라 (FOV 48, 거리 7.5m, 높이 3.8m, 내려다보는 각도 24°, 우측 드래그 360° 회전!)
const camRig = {
  mode: 'follow', // 'follow' | 'closeup' | 'bird'
  closeupTarget: null,
  yaw: 0.08,
  targetYaw: 0.08,
  pitchDeg: 23.5,
  targetPitchDeg: 23.5,
  dist: 7.4,
  targetDist: 7.4,
  zoom: 1.0,
  targetZoom: 1.0,
  focus: new THREE.Vector3(-0.2, 0.95, 3.2)
};

let toastTimer = null;
function showToast(msg) {
  const wrap = document.getElementById('pp-toast-wrap');
  if (!wrap) return;
  wrap.innerHTML = '';
  if (toastTimer) clearTimeout(toastTimer);
  const el = document.createElement('div');
  el.className = 'pp-toast';
  el.textContent = msg;
  wrap.appendChild(el);
  toastTimer = setTimeout(() => { el.remove(); toastTimer = null; }, 2400);
}

let walkTargetRing = null;
const raycaster = new THREE.Raycaster();
const centerNdc = new THREE.Vector2(0, 0);
const pointerNdc = new THREE.Vector2(0, 0);
let usePointerRay = true;

function getActivePlacedArray() {
  return state.currentZone === 'indoor' ? state.indoorPlaced : state.planetPlaced;
}

function getCatalogItem(id) {
  return FURNITURE_CATALOG.find((it) => it.id === id) || null;
}

function getSeasonCfg() {
  return SEASONS.find((s) => s.id === state.season) || SEASONS[0];
}

function getLucaCapCfg() {
  return LUCA_ARBOR_LEVELS.find((l) => l.level === state.lucaLevel) || LUCA_ARBOR_LEVELS[0];
}

// ==================== UI 마운트 (쁘띠 플래닛 미니멀 모바일 가로 HUD & 원형 도구 링) ====================
function mountUI(hasExistingSave = false) {
  document.body.classList.add('petit-planet-mode');
  document.title = '쁘띠 플래닛(Petit Planet): 별바다 & 우동 포레스트';
  syncLandscapeLock();

  const root = document.createElement('div');
  root.id = 'petit-planet-app';
  root.innerHTML = `
    <div id="petit-planet-canvas-wrap"></div>

    <!-- 2단계 공식 인트로 & 새 게임/이어하기 스플래시 -->
    <section id="pp-intro-overlay" aria-label="게임 인트로 및 시작 화면">
      <!-- 1단계: 순백색(#FFFFFF) 바탕 스튜디오 심볼 로고 (1.8초 페이드 인/아웃) -->
      <div id="pp-intro-white-splash">
        <div class="pp-logo-emblem-wrap">
          <svg width="118" height="118" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <radialGradient id="ppPlanetGrad" cx="38%" cy="30%" r="70%">
                <stop offset="0%" stop-color="#CBEFD9" />
                <stop offset="52%" stop-color="#8FB9A8" />
                <stop offset="100%" stop-color="#3E635B" />
              </radialGradient>
              <linearGradient id="ppRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#FFE6A3" />
                <stop offset="55%" stop-color="#F2B866" />
                <stop offset="100%" stop-color="#A8D8FF" />
              </linearGradient>
              <filter id="ppSoftDrop" x="-15%" y="-15%" width="130%" height="135%">
                <feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#2B3A4A" flood-opacity="0.18" />
              </filter>
            </defs>
            <g filter="url(#ppSoftDrop)">
              <ellipse cx="60" cy="66" rx="49" ry="15" transform="rotate(-16 60 66)" stroke="url(#ppRingGrad)" stroke-width="5.5" stroke-opacity="0.55" />
              <circle cx="60" cy="64" r="31" fill="url(#ppPlanetGrad)" />
              <path d="M35 72 C46 82, 74 82, 87 68 C82 84, 66 95, 50 93 C39 91, 33 82, 35 72 Z" fill="#2B4B45" opacity="0.45" />
              <!-- 행성 위 아담한 코티지 & 새싹 -->
              <rect x="51" y="25" width="18" height="14" rx="3" fill="#FFF7E8" stroke="#6E523E" stroke-width="2" />
              <path d="M48 26 L60 15 L72 26 Z" fill="#E68A73" stroke="#6E523E" stroke-width="2" stroke-linejoin="round" />
              <rect x="57.5" y="31" width="5" height="8" rx="2" fill="#8FB9A8" />
              <path d="M77 35 C77 27, 86 24, 88 30 C84 35, 79 36, 77 35 Z" fill="#9EDAC2" stroke="#3E635B" stroke-width="1.8" />
              <path d="M16 69 C28 79, 92 62, 104 49" stroke="url(#ppRingGrad)" stroke-width="5.5" stroke-linecap="round" />
              <circle cx="95" cy="26" r="3.5" fill="#FFD970" />
              <circle cx="26" cy="34" r="2.5" fill="#A8D8FF" />
            </g>
          </svg>
          <div class="pp-studio-wordmark">PETIT PLANET</div>
          <div class="pp-studio-sub">STARSEA &amp; UDON FOREST STUDIO</div>
        </div>
      </div>

      <!-- 2단계: 메인 배경 아트워크 + 로딩 진행률 + 새 게임/이어하기 분리 버튼 -->
      <div id="pp-intro-title-stage">
        <div class="pp-title-hero-box">
          <span class="pp-title-pill">🪐 16:9 REAL 3D DIORAMA LIFE SIM</span>
          <h1 class="pp-title-main-heading">쁘띠 플래닛 : 별바다 포레스트</h1>
          <div class="pp-title-tagline">햇살과 깊은 숲 그늘이 살아 숨 쉬는 나만의 작은 행성</div>
        </div>

        <div class="pp-title-bottom-dock">
          <div id="pp-intro-loader-card" class="pp-loader-card">
            <div class="pp-loader-row">
              <span id="pp-intro-load-txt">월드 에셋 구성 중... 15%</span>
              <span id="pp-intro-load-pct">15%</span>
            </div>
            <div class="pp-loader-track">
              <div id="pp-intro-load-fill" class="pp-loader-fill" style="width: 15%;"></div>
            </div>
          </div>

          <div id="pp-intro-btn-row" class="pp-start-btn-row hidden">
            <button id="pp-btn-new-game" type="button" class="pp-intro-cta new-game">
              <span>🌱</span><span>처음부터 시작 (새 게임)</span>
            </button>
            <button id="pp-btn-continue-game" type="button" class="pp-intro-cta continue-game ${hasExistingSave ? '' : 'hidden'}">
              <span>▶️</span><span>이어서 하기</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <div id="pp-crosshair"></div>

    <!-- 노란색 동심원 타겟 마커 (⦿) -->
    <div id="pp-target-marker" class="hidden" role="button" aria-label="대상 상호작용">
      <div class="pp-target-ring-outer"><div class="pp-target-ring-inner"></div></div>
      <span id="pp-target-tag" class="pp-target-tag">채집하기</span>
    </div>

    <div id="pp-interact-prompt" class="hidden">
      <span class="pp-key-cap">E</span>
      <span id="pp-interact-text">상호작용</span>
    </div>
    <div id="pp-toast-wrap"></div>

    <!-- 퀘스트 해금형 3D 원형 도구 링 (Radial Tool Wheel) -->
    <div id="pp-radial-wheel-overlay" aria-label="원형 3D 도구 선택기">
      <div class="pp-radial-ring" id="pp-radial-ring">
        ${RADIAL_TOOLS.map((t, idx) => {
          const angle = (idx / RADIAL_TOOLS.length) * Math.PI * 2 - Math.PI / 2;
          const r = 110;
          const tx = Math.cos(angle) * r;
          const ty = Math.sin(angle) * r;
          return `
            <button type="button" class="pp-radial-slot ${idx === 0 ? 'active' : 'locked'}" data-rtool="${t.id}"
              style="transform: translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px);" title="${t.name} (${t.sub})">
              <span class="pp-rs-key">${t.key}</span>
              <img class="pp-rs-thumb" data-rthumb="${t.id}" alt="${t.name}" style="display:none;" />
              <span class="pp-rs-ico">${t.icon}</span>
              <span class="pp-rs-lock ${idx === 0 ? 'hidden' : ''}">🔒</span>
            </button>
          `;
        }).join('')}
        <div id="pp-radial-center-pill" class="pp-radial-center-pill">✋ 맨손 · 나뭇가지 줍기·수확</div>
      </div>
    </div>

    <!-- [🎉 새 도구 획득!] 3D 회전 축하 모달 -->
    <div id="pp-tool-unlock-modal" class="hidden" role="dialog" aria-label="새 3D 도구 획득">
      <div class="pp-unlock-card">
        <span class="pp-unlock-badge">🎉 퀘스트 달성 · 새 3D 도구 획득!</span>
        <div class="pp-unlock-stage-box">
          <canvas id="pp-tool-unlock-canvas" width="220" height="176"></canvas>
        </div>
        <div id="pp-unlock-title" class="pp-unlock-title">🪓 3D 도끼 &amp; 🔨 3D 건축 망치 해금!</div>
        <div id="pp-unlock-desc" class="pp-unlock-desc">원형 도구 링(Tab)의 자물쇠가 풀렸어요! 지금 바로 오른손에 장착해 사용해 보세요.</div>
        <button id="pp-btn-unlock-confirm" type="button" class="pp-intro-cta new-game" style="padding:10px 24px; font-size:14px;">
          <span>✨</span><span>장착하고 계속하기</span>
        </button>
      </div>
    </div>

    <!-- 4단계 리얼 3D 집 건축 공정 & 희귀 광물 유니크 변이 플로팅 바 -->
    <div id="pp-build-infuse-bar" class="hidden">
      <div class="pp-bi-top">
        <span id="pp-bi-stage-txt">🏗️ 내 집 건축 · Stage 1 (착공 0%)</span>
        <span id="pp-bi-edition-txt" style="color:#FFE07D;">일반 코티지</span>
      </div>
      <div class="pp-bi-track"><div id="pp-bi-fill" class="pp-bi-fill" style="width:0%;"></div></div>
      <div class="pp-bi-actions">
        <button id="pp-bi-hammer-btn" type="button" class="pp-btn pp-btn-butter" style="padding:4px 10px; font-size:11px;">🔨 망치질 공정 진행 (+25%)</button>
        <button type="button" class="pp-mineral-pill" data-quick-infuse="star_crystal">🔮 수정 프리즘 (<span data-min-cnt="star_crystal">0</span>)</button>
        <button type="button" class="pp-mineral-pill" data-quick-infuse="moonstone">🌙 문스톤 별바다 (<span data-min-cnt="moonstone">0</span>)</button>
        <button type="button" class="pp-mineral-pill" data-quick-infuse="sun_amber">☀️ 호박석 골든 (<span data-min-cnt="sun_amber">0</span>)</button>
      </div>
    </div>

    <!-- STEP 6: 『쁘띠 플래닛』 풀 3D 정면 클로즈업 코디 & 투톤 염색 스튜디오 -->
    <section id="pp-dressup-studio" class="hidden" aria-label="쁘띠 플래닛 3D 드레스룸 스튜디오">
      <canvas id="pp-dressup-canvas"></canvas>

      <div class="pp-du-top-wrap">
        <div id="pp-du-cat-bar" class="pp-du-top-capsule"></div>
      </div>

      <aside class="pp-du-left-panel" aria-label="파츠 선택 그리드">
        <div class="pp-du-panel-title">
          <span id="pp-du-cat-title">💇 헤어스타일</span>
          <span style="font-size:10.5px; color:#7A8C85;">드래그로 360° 회전</span>
        </div>
        <div id="pp-du-thumb-grid" class="pp-du-thumb-grid"></div>
      </aside>

      <aside class="pp-du-right-panel" aria-label="투톤 옴브레 염색 팔레트">
        <div style="font-size:12px; font-weight:900; color:#EAEFF5;">🎨 실시간 3D 투톤 옴브레 염색</div>
        <div class="pp-du-dye-tabs">
          <button type="button" id="pp-du-tab-c1" class="pp-du-dye-tab active">
            <span id="pp-du-dot-c1" class="pp-du-dye-dot"></span><span>🎨 1 메인</span>
          </button>
          <button type="button" id="pp-du-tab-c2" class="pp-du-dye-tab">
            <span id="pp-du-dot-c2" class="pp-du-dye-dot"></span><span>🎨 2 투톤</span>
          </button>
        </div>
        <div id="pp-du-swatch-grid" class="pp-du-swatch-grid"></div>
        <div class="pp-du-ombre-preview">
          <span>현재 부위 투톤 그라데이션</span>
          <div id="pp-du-ombre-bar" class="pp-du-ombre-bar"></div>
        </div>
      </aside>

      <div class="pp-du-bottom-bar">
        <button id="pp-du-btn-wave" type="button" class="pp-du-ctrl-pill">👋 인사 포즈</button>
        <button id="pp-du-btn-front" type="button" class="pp-du-ctrl-pill">🔄 정면 리셋</button>
        <button id="pp-du-btn-done" type="button" class="pp-du-save-btn">✨ 코디 완료 &amp; 행성 복귀</button>
      </div>
    </section>

    <!-- 클로즈업 대화 / 감정표현 포즈 바 -->
    <div id="pp-closeup-bar" class="hidden">
      <div id="pp-closeup-text" style="font-size:13px; font-weight:800; color:#5A3820;">안녕하세요! 오늘도 상쾌한 별숲이네요 ✨</div>
      <button id="pp-btn-closeup-gift" type="button" class="pp-btn pp-btn-butter" style="padding:5px 10px; font-size:11.5px;">🎁 선물</button>
      <button id="pp-btn-closeup-exit" type="button" class="pp-btn pp-btn-peach" style="padding:5px 10px; font-size:11.5px;">돌아가기</button>
    </div>

    <div id="pp-hud-root">
      <!-- 상단 미니멀 HUD -->
      <div class="pp-minimal-top">
        <!-- 좌측 상단: 작은 상태 배지 2개 + 알약 임무 탭 + 반투명 추적 임무 텍스트 -->
        <div class="pp-tl-cluster">
          <div class="pp-tl-badges-row">
            <button id="pp-btn-open-avatar-chip" type="button" class="pp-mini-stat-badge" title="아바타 코디 & 보유 코인">
              <img id="pp-hud-avatar-img" src="./assets/ui/cut_char_landlord.png" alt="" style="border-radius:50%;" />
              <img src="./assets/ui/cut_coin_badge.png" alt="" />
              <span id="pp-coin-val">0</span>
            </button>
            <button id="pp-btn-mat-pill" type="button" class="pp-mini-stat-badge" title="루카 나무 & 보유 재료">
              <img src="./assets/ui/cut_luca_badge.png" alt="" />
              <span>Lv.<span id="pp-luca-lv">1</span></span>
              <span style="opacity:0.4;">|</span>
              <span>🎒 <span id="pp-mat-val">18</span></span>
            </button>
            <div class="pp-mission-pill-tabs">
              <button id="pp-btn-mission-list" type="button" class="pp-mission-tab-btn active" title="임무 목록">📋</button>
              <button id="pp-btn-mission-pin" type="button" class="pp-mission-tab-btn" title="다음 추적 임무 전환">📌</button>
            </div>
          </div>
          <button id="pp-mission-tracker" type="button" class="pp-mission-tracker-line" title="클릭하여 임무 안내 보기">
            <span class="pp-mission-dot">⦿</span>
            <span id="pp-mission-tracker-txt">새 집 마련하기 · 숲과 밭에서 재료 모으기</span>
          </button>
          <div id="pp-synergy-strip" class="pp-synergy-row" style="margin-top:0;"></div>
        </div>

        <!-- 우측 상단: 따뜻한 골드/오렌지 톤 원형 아이콘 5개 가로 배열 -->
        <div class="pp-tr-icons-row">
          <button id="pp-top-event" type="button" class="pp-gold-orb-btn" title="이벤트 센터">
            <span class="pp-gold-orb-face"><img src="./assets/ui_icons_3d/icon_3d_star_sparkle.png" alt="" /></span>
            <span class="pp-gold-orb-lbl">이벤트</span>
          </button>
          <button id="pp-top-voyage" type="button" class="pp-gold-orb-btn" title="별바다 배 · 섬 이동">
            <span class="pp-gold-orb-face"><img src="./assets/ui/cut_voyage_btn.png" alt="" /></span>
            <span class="pp-gold-orb-lbl">별바다 배</span>
          </button>
          <button id="pp-top-starcove" type="button" class="pp-gold-orb-btn" title="스타 코브 (건설 · 상점 · 거래)">
            <span class="pp-gold-orb-face"><img src="./assets/ui/cut_shop_btn.png" alt="" /></span>
            <span class="pp-gold-orb-lbl">스타 코브</span>
          </button>
          <button id="pp-top-gallery" type="button" class="pp-gold-orb-btn" title="도감 · 발자취">
            <span class="pp-gold-orb-face"><img src="./assets/ui/cut_hud_stamp_seal.png" alt="" /></span>
            <span class="pp-gold-orb-lbl">도감</span>
          </button>
          <button id="pp-top-bag" type="button" class="pp-gold-orb-btn" title="가방 · 부자재함">
            <span class="pp-gold-orb-face"><img src="./assets/ui_icons_3d/icon_3d_coin_bag.png" alt="" /></span>
            <span class="pp-gold-orb-lbl">가방</span>
          </button>
        </div>
      </div>

      <!-- 숨김 호환 스탯 노드 -->
      <div class="hidden" aria-hidden="true">
        <span id="pp-zone-label"></span>
        <span id="pp-season-weather-label"></span>
        <span id="pp-gem-val"></span>
        <span id="pp-pop-val"></span>
        <span id="pp-inc-val"></span>
        <span id="pp-load-text"></span>
        <div id="pp-load-fill"></div>
        <button id="pp-btn-lighting"></button>
        <button id="pp-btn-view-toggle"><span id="pp-view-btn-txt"></span></button>
      </div>

      <!-- 우측 중단: 초록 나뭇가지 채집 스택 배지 -->
      <button id="pp-gather-stack-badge" type="button" title="오늘 모은 채집 재료">
        <span class="pp-branch-ico">🌿</span>
        <span id="pp-gather-stack-num" class="pp-gather-stack-num">0</span>
      </button>

      <!-- 좌측 하단: 플로팅 이동 조이스틱 -->
      <div id="pp-joystick-zone" aria-label="이동 조이스틱">
        <div id="pp-joy-base" class="pp-joy-base">
          <div id="pp-joy-knob" class="pp-joy-knob"></div>
        </div>
      </div>

      <!-- 좌측 하단 미니 아이콘 (감정표현 / 카메라 / 코디 / 실내 진입) -->
      <div class="pp-bl-mini-bar">
        <button id="pp-btn-emote" type="button" class="pp-mini-circle-btn" title="감정표현 & 클로즈업 포즈">😊</button>
        <button id="pp-btn-snap" type="button" class="pp-mini-circle-btn" title="카메라 스냅 / 뷰 전환">📷</button>
        <button id="pp-btn-mini-wardrobe" type="button" class="pp-mini-circle-btn" title="아바타 코디">👗</button>
        <button id="pp-btn-chat" type="button" class="pp-mini-circle-btn" title="스타폰 메뉴">📱</button>
        <button id="pp-btn-zone-switch" type="button" class="pp-mini-circle-btn" title="내 집 들어가기 / 외출" style="width:auto; padding:0 11px; border-radius:999px; font-size:11.5px; font-weight:900; gap:4px;">
          <span>🏡</span><span id="pp-zone-btn-txt">실내</span>
        </button>
      </div>

      <!-- 우측 하단: 크림색 원형 메인 채집/도구 버튼 + 점프/도구/꾸미기/코디 보조 버튼 -->
      <div class="pp-br-action-cluster" id="pp-play-bottom-bar">
        <div class="pp-br-aux-col">
          <button id="pp-btn-avatar" type="button" class="pp-aux-round-btn" title="자유 코디 & 투톤 염색">🎀<span>코디</span></button>
          <button id="pp-btn-decorate" type="button" class="pp-aux-round-btn" title="인테리어 & 야외 꾸미기">🪑<span>꾸미기</span></button>
        </div>
        <div class="pp-br-aux-col">
          <button id="pp-btn-radial-toggle" type="button" class="pp-aux-round-btn" title="8방향 원형 도구 링 열기 (Tab)">🧰<span>도구</span></button>
          <button id="pp-btn-jump-pose" type="button" class="pp-aux-round-btn" title="점프 / 포즈 (Space)">⬆️<span>점프</span></button>
        </div>
        <button id="pp-main-action-btn" type="button" title="짧게 탭: 채집·수확 / 길게 누르기: 원형 3D 도구 링">
          <span class="pp-tab-key-badge">Tab</span>
          <img id="pp-main-action-thumb" alt="" style="display:none;" />
          <span id="pp-main-action-icon">✋</span>
          <span id="pp-main-action-label">맨손</span>
        </button>
      </div>

      <!-- 통합 꾸미기 & Planet Maker 하단 스튜디오 툴바 (꾸미기/지형 편집 모드 시 표시) -->
      <div class="pp-bottom-stack">
        <div id="pp-maker-toolbar" class="pp-maker-bar hidden" style="flex-direction:column;">
          <div class="pp-studio-tabs">
            <button class="pp-studio-tab" id="pp-stab-furn">🪑 가구</button>
            <button class="pp-studio-tab" id="pp-stab-terrain">⛰️ 지형</button>
            <button class="pp-studio-tab" id="pp-stab-bldg">🏠 건물</button>
            <button class="pp-studio-tab" id="pp-btn-presets">📐 프리셋</button>
            <button class="pp-studio-tab" id="pp-btn-expand">🏡 확장</button>
            <button class="pp-btn pp-btn-peach" id="pp-btn-close-maker" style="font-size:12px;">완료 ✕</button>
          </div>
          <div id="pp-terrain-subtools" style="display:flex; gap:5px; flex-wrap:wrap; justify-content:center;">
            <button class="pp-tool-chip active" data-mtool="raise"><img src="./assets/ui/cut_terr_cliff.png" alt="" /> 언덕+</button>
            <button class="pp-tool-chip" data-mtool="lower"><img src="./assets/ui/cut_terr_shore.png" alt="" /> 낮추기</button>
            <button class="pp-tool-chip" data-mtool="water">💧 물길</button>
            <button class="pp-tool-chip" data-mtool="waterfall">🌊 폭포</button>
            <button class="pp-tool-chip" data-mtool="wood_path"><img src="./assets/ui/cut_terr_farm_plot.png" alt="" /> 나무길</button>
            <button class="pp-tool-chip" data-mtool="stone_path"><img src="./assets/ui/cut_terr_cobble_path.png" alt="" /> 돌길</button>
            <button class="pp-tool-chip" data-mtool="clover_decal">🍀 클로버</button>
            <button class="pp-tool-chip" data-mtool="sakura_decal">🌸 꽃길</button>
            <button class="pp-tool-chip" data-mtool="erase_decal">🧹 지움</button>
            <button class="pp-tool-chip" data-mtool="move_building"><img src="./assets/ui/cut_bldg_provence_villa.png" alt="" /> 건물이동</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 우동호텔 스타일 우측 꾸미기 카탈로그 드로어 -->
    <aside id="pp-udon-drawer">
      <div class="pp-udon-wave-edge" aria-hidden="true">
        <svg viewBox="0 0 32 800" preserveAspectRatio="none">
          <path d="M32,0 L18,0 C4,65 28,130 14,195 C2,260 28,325 14,390 C2,455 28,520 14,585 C2,650 28,725 16,800 L32,800 Z" fill="#F5CBB5" opacity="0.65"/>
          <path d="M32,0 L22,0 C8,65 31,130 19,195 C7,260 31,325 19,390 C7,455 31,520 19,585 C7,650 31,725 21,800 L32,800 Z" fill="#FFFDF9"/>
        </svg>
      </div>
      <div class="pp-drawer-header">
        <div class="pp-drawer-title-row">
          <div class="pp-drawer-title">
            <img src="./assets/ui/cut_decor_btn.png" alt="" style="width:30px;height:30px;object-fit:contain;" />
            <span>초자유 공간 꾸미기</span>
          </div>
          <button id="pp-btn-close-drawer" class="pp-btn" style="padding:4px 10px;font-size:11.5px;">닫기 ✕</button>
        </div>
        <div id="pp-cat-tabs" class="pp-cat-tabs"></div>
      </div>
      <div id="pp-card-list" class="pp-card-list"></div>
      <div class="pp-drawer-footer">
        <div style="display:flex; gap:5px;">
          <button id="pp-btn-rotate-left" class="pp-btn" style="padding:4px 9px;font-size:11.5px;flex:1;">↺ 90° 회전 (R)</button>
          <button id="pp-btn-clear-hand" class="pp-btn" style="padding:4px 9px;font-size:11.5px;flex:1;">✋ 비우기</button>
          <button id="pp-btn-remove-aimed" class="pp-btn pp-btn-peach" style="padding:4px 9px;font-size:11.5px;flex:1;">📦 회수 (X)</button>
        </div>
      </div>
    </aside>

    <!-- StarPhone 모달 -->
    <div id="pp-modal-phone" class="pp-modal-backdrop hidden">
      <div class="pp-phone-shell">
        <div class="pp-phone-notch"></div>
        <div class="pp-modal-head" style="margin-bottom:8px;">
          <div class="pp-modal-title" style="font-size:17px;">
            <img src="./assets/ui/cut_phone_icon.png" alt="" style="width:28px;height:28px;object-fit:contain;" />
            <span>별바다 StarPhone</span>
          </div>
          <button class="pp-btn" data-close-modal="pp-modal-phone" style="padding:4px 10px;">닫기</button>
        </div>
        <div id="pp-phone-body"></div>
      </div>
    </div>

    <!-- StarPhone 서브 앱 공용 모달 -->
    <div id="pp-modal-universal" class="pp-modal-backdrop hidden">
      <div class="pp-modal-card">
        <div class="pp-modal-head">
          <div id="pp-univ-title" class="pp-modal-title">앱</div>
          <div style="display:flex; gap:6px;">
            <button class="pp-btn pp-btn-butter" id="pp-btn-back-phone">📱 폰 홈</button>
            <button class="pp-btn" data-close-modal="pp-modal-universal">닫기</button>
          </div>
        </div>
        <div id="pp-univ-body"></div>
      </div>
    </div>

    <!-- 프리셋 설계도 모달 -->
    <div id="pp-modal-presets" class="pp-modal-backdrop hidden">
      <div class="pp-modal-card">
        <div class="pp-modal-head">
          <div class="pp-modal-title">📐 꾸미기 설계도 (프리셋 저장 · 불러오기)</div>
          <button class="pp-btn" data-close-modal="pp-modal-presets">닫기</button>
        </div>
        <h4 style="margin:6px 0; font-size:14.5px;">🌿 추천 테마 설계도</h4>
        <div id="pp-curated-presets-list"></div>
        <h4 style="margin:14px 0 6px; font-size:14.5px;">💾 내 커스텀 설계도 슬롯</h4>
        <div id="pp-custom-presets-list"></div>
      </div>
    </div>

    <!-- 실내 하우징 확장 모달 -->
    <div id="pp-modal-expand" class="pp-modal-backdrop hidden">
      <div class="pp-modal-card">
        <div class="pp-modal-head">
          <div class="pp-modal-title">🏠 내 우동 코티지 실내 확장</div>
          <button class="pp-btn" data-close-modal="pp-modal-expand">닫기</button>
        </div>
        <div id="pp-space-stages-list"></div>
      </div>
    </div>

    <!-- 자유 코디 & 투톤 염색 아바타 스타일링 모달 -->
    <div id="pp-modal-avatar" class="pp-modal-backdrop hidden">
      <div class="pp-modal-card" style="max-width:680px;">
        <div class="pp-modal-head" style="margin-bottom:8px;">
          <div class="pp-modal-title">🎀 자유 코디 & 투톤 염색 스튜디오</div>
          <button class="pp-btn pp-btn-sage" data-close-modal="pp-modal-avatar">코디 완료 ✨</button>
        </div>
        <div style="display:grid; grid-template-columns: 185px 1fr; gap:12px; align-items:start;">
          <div style="background:radial-gradient(circle,#FFFDF8 35%,#E8F4FF 100%); border:2.5px solid #DFC29B; border-radius:22px; padding:8px; text-align:center;">
            <canvas id="pp-avatar-preview-canvas" width="168" height="206" style="width:168px;height:206px;display:block;margin:0 auto;"></canvas>
            <div style="font-size:11px; color:#7E583A; font-weight:800;">실시간 3D 투톤 프리뷰</div>
          </div>
          <div style="display:flex; flex-direction:column; gap:7px; max-height:66vh; overflow-y:auto; padding-right:4px;">
            <div><b style="font-size:12px;">🐾 캐릭터</b><div id="pp-avatar-species-grid" class="pp-choice-grid" style="margin-top:3px;"></div></div>
            <div><b style="font-size:12px;">💇 헤어 스타일</b><div id="pp-avatar-hair-grid" class="pp-choice-grid" style="margin-top:3px;"></div></div>
            <div><b style="font-size:12px;">🎨 헤어 메인 컬러</b><div id="pp-avatar-hair-main-row" class="pp-swatch-row" style="margin-top:3px;"></div></div>
            <div><b style="font-size:12px;">✨ 헤어 투톤 끝단 염색</b><div id="pp-avatar-hair-tip-row" class="pp-swatch-row" style="margin-top:3px;"></div></div>
            <div><b style="font-size:12px;">👁️ 눈동자</b><div id="pp-avatar-eye-grid" class="pp-choice-grid" style="margin-top:3px;"></div></div>
            <div><b style="font-size:12px;">👗 의상</b><div id="pp-avatar-outfit-grid" class="pp-choice-grid" style="margin-top:3px;"></div></div>
            <div><b style="font-size:12px;">🧥 의상 메인 컬러</b><div id="pp-avatar-color-row" class="pp-swatch-row" style="margin-top:3px;"></div></div>
            <div><b style="font-size:12px;">🎀 의상 투톤 포인트</b><div id="pp-avatar-outfit-accent-row" class="pp-swatch-row" style="margin-top:3px;"></div></div>
            <div><b style="font-size:12px;">👒 모자</b><div id="pp-avatar-hat-grid" class="pp-choice-grid" style="margin-top:3px;"></div></div>
          </div>
        </div>
      </div>
    </div>
  `;
  const hostEl = document.getElementById('game-container') || document.body;
  hostEl.appendChild(root);
}

function buildStudioEnvironmentMap( targetRenderer ) {
  if (pmremGen) pmremGen.dispose();
  if (envRenderTarget) envRenderTarget.dispose();
  pmremGen = new THREE.PMREMGenerator(targetRenderer);
  pmremGen.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#BDD2EC');
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(40, 24, 16),
    new THREE.MeshBasicMaterial({ map: getSkyGradientTexture('day', '#9EC0E6'), side: THREE.BackSide })
  );
  envScene.add(skyDome);

  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xFFF6E5 })
  );
  sunDisc.position.set(18, 25, 14);
  envScene.add(sunDisc);

  const bounceFloor = new THREE.Mesh(
    new THREE.CircleGeometry(36, 24),
    new THREE.MeshBasicMaterial({ color: 0x3E635B, side: THREE.DoubleSide })
  );
  bounceFloor.rotation.x = -Math.PI / 2;
  bounceFloor.position.y = -6;
  envScene.add(bounceFloor);

  envRenderTarget = pmremGen.fromScene(envScene, 0.035);
  return envRenderTarget.texture;
}

function syncRendererViewportSize() {
  if (!renderer || !camera) return;
  const nextVp = syncLandscapeLock();
  camera.aspect = nextVp.width / Math.max(1, nextVp.height);
  camera.updateProjectionMatrix();
  renderer.setSize(nextVp.width, nextVp.height);
  if (composer) composer.setSize(nextVp.width, nextVp.height);
  if (ssaoPass) ssaoPass.setSize(nextVp.width, nextVp.height);
  if (bloomPass) bloomPass.resolution.set(nextVp.width, nextVp.height);
}

// ==================== 3D 월드 초기화 (3점 조명 · ACESFilmic · PMREM · FogExp2 #BDD2EC · 포스트프로세싱) ====================
function initThree() {
  const wrap = document.getElementById('petit-planet-canvas-wrap');
  const vp = syncLandscapeLock();
  scene = new THREE.Scene();
  scene.background = getSkyGradientTexture('day', '#9EC0E6');
  scene.fog = new THREE.FogExp2(0xBDD2EC, 0.022);

  // 쁘띠 플래닛 3인칭 로우 카메라 (FOV 46°, 피치 23.5° — 전경 풀잎·중경 마을·원경 안개 언덕의 깊이감 극대화!)
  camera = new THREE.PerspectiveCamera(46, vp.width / Math.max(1, vp.height), 0.28, 220);
  scene.add(camera);

  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const gl = renderer.getContext();
  const dbgExt = gl.getExtension('WEBGL_debug_renderer_info');
  const glRendererName = dbgExt ? String(gl.getParameter(dbgExt.UNMASKED_RENDERER_WEBGL) || '') : '';
  const isSwiftShader = /swiftshader|llvmpipe|software/i.test(glRendererName);

  renderer.setPixelRatio(isSwiftShader ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(vp.width, vp.height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  wrap.appendChild(renderer.domElement);

  // PBR 재질 및 수면 반사를 위한 PMREM 환경맵 적용
  scene.environment = buildStudioEnvironmentMap(renderer);

  // 0) 최소 환경광 (AmbientLight <= 0.22 로 낮춰 그늘면 입체 명암 대비 확보!)
  ambientLight = new THREE.AmbientLight(0xDCE8F8, 0.16);
  scene.add(ambientLight);

  // ① 메인 태양광 (DirectionalLight — 따뜻한 햇살 #FFF6E5, 강도 2.2, 2048x2048 PCFSoftShadowMap)
  sunLight = new THREE.DirectionalLight(0xFFF6E5, 2.2);
  sunLight.position.set(25, 35, 20);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -22;
  sunLight.shadow.camera.right = 22;
  sunLight.shadow.camera.top = 22;
  sunLight.shadow.camera.bottom = -22;
  sunLight.shadow.camera.near = 6;
  sunLight.shadow.camera.far = 90;
  sunLight.shadow.bias = -0.00022;
  sunLight.shadow.normalBias = 0.016;
  scene.add(sunLight);

  // ② 그늘 반사광 (HemisphereLight — 하늘 #B8D4F5 / 지면 깊고 서늘한 청록·남색 그늘 #263545, 강도 0.55)
  hemiLight = new THREE.HemisphereLight(0xB8D4F5, 0x263545, 0.55);
  scene.add(hemiLight);

  // ③ 역광 / 림 라이트 (Rim Light — 실루엣 하늘색 빛 테두리 #A8D8FF, 강도 0.9)
  fillLight = new THREE.DirectionalLight(0xA8D8FF, 0.9);
  fillLight.position.set(-20, 15, -25);
  scene.add(fillLight);

  // EffectComposer 포스트프로세싱 (RenderPass + SSAOPass + 은은한 UnrealBloomPass + OutputPass)
  try {
    if (!isSwiftShader) {
      composer = new EffectComposer(renderer);
      const renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);

      ssaoPass = new SSAOPass(scene, camera, vp.width, vp.height);
      ssaoPass.kernelRadius = 0.48;
      ssaoPass.minDistance = 0.0025;
      ssaoPass.maxDistance = 0.068;
      composer.addPass(ssaoPass);

      bloomPass = new UnrealBloomPass(new THREE.Vector2(vp.width, vp.height), 0.14, 0.42, 0.91);
      composer.addPass(bloomPass);

      const outputPass = new OutputPass();
      composer.addPass(outputPass);
    }
  } catch (_) {
    composer = null;
  }

  ghostRing = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.65, 32),
    new THREE.MeshBasicMaterial({ color: 0x88D65C, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
  );
  ghostRing.rotation.x = -Math.PI / 2;
  ghostRing.visible = false;
  scene.add(ghostRing);

  walkTargetRing = new THREE.Mesh(
    new THREE.RingGeometry(0.26, 0.38, 24),
    new THREE.MeshBasicMaterial({ color: 0xFFE066, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  walkTargetRing.rotation.x = -Math.PI / 2;
  walkTargetRing.visible = false;
  scene.add(walkTargetRing);

  initWeatherParticles();
  rebuildWorld();
  refreshAvatarVisuals();
  applyAtmosphere();

  window.addEventListener('resize', syncRendererViewportSize);
  const containerEl = getGameContainerEl();
  if (typeof ResizeObserver !== 'undefined' && containerEl) {
    const ro = new ResizeObserver(() => syncRendererViewportSize());
    ro.observe(containerEl);
  }
}

function initWeatherParticles() {
  const count = 150;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 38;
    pos[i * 3 + 1] = 0.45 + Math.random() * 8.5;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 38;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  weatherParticles = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      color: 0xFFF3B8,
      map: getStardustGlowTexture(),
      size: 0.34,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  scene.add(weatherParticles);
}

function clearDynamicEntities() {
  placedMeshes.clear();
  cropMeshes.clear();
  resourceNodes.length = 0;
  treeEntities.length = 0;
  fishEntities.length = 0;
  bugEntities.length = 0;
  neighborEntities.length = 0;
  buildPlotMesh = null;
}

function getTerrainHeightWorld(wx, wz) {
  const domeY = getCurvedDomeOffset(wx, wz);
  const g = worldToGrid(wx, wz);
  if (!g) return -0.35 + domeY;
  const cell = state.terrain[g.gz][g.gx];
  if (cell.water) return Math.max(-0.1, cell.h * ELEV_STEP - 0.12) + domeY;
  return cell.h * ELEV_STEP + 0.13 + domeY;
}

function rebuildWorld() {
  if (worldGroup) scene.remove(worldGroup);
  worldGroup = new THREE.Group();
  clearDynamicEntities();
  planetRefs = null;
  indoorRefs = null;

  const zoneBtnTxt = document.getElementById('pp-zone-btn-txt');
  const makerBtn = document.getElementById('pp-btn-maker');
  if (state.currentZone === 'indoor') {
    const stageCfg = SPACE_STAGES.find((s) => s.id === state.stageId) || SPACE_STAGES[0];
    indoorRefs = buildIndoorRoomEnvironment(stageCfg);
    if (indoorRefs.floorGrid) indoorRefs.floorGrid.visible = Boolean(state.decorateMode);
    worldGroup.add(indoorRefs.envGroup);
    for (const entry of state.indoorPlaced) mountPlacedEntry(entry);
    if (zoneBtnTxt) zoneBtnTxt.textContent = '외출';
    if (makerBtn) makerBtn.style.display = 'none';
  } else {
    if (makerBtn) makerBtn.style.display = 'flex';
    const seasonCfg = getSeasonCfg();
    planetRefs = buildPlanetTerrainMesh(state.terrain, state.customEnv, seasonCfg);
    worldGroup.add(planetRefs.root);

    // 1) 북쪽 중앙 언덕 위 신비로운 루카 나무(Luca Arbor) 배치
    const arborPos = gridToWorld(6.5, 2.2);
    const arborY = getTerrainHeightWorld(arborPos.x, arborPos.z);
    const arborMesh = buildLucaArborMesh(state.lucaLevel, seasonCfg);
    arborMesh.position.set(arborPos.x, arborY, arborPos.z);
    worldGroup.add(arborMesh);
    planetRefs.lucaArbor = arborMesh;

    // 2) 주요 행성 건물 배치 (초대된 이웃 집 + 희귀 광물 에디션 변이 반영)
    planetRefs.buildingMeshes = [];
    for (const bState of state.buildings) {
      const bMeta = PLANET_BUILDINGS.find((x) => x.id === bState.id);
      if (!bMeta) continue;
      if (bMeta.unlockedByNeighbor && !state.invitedNeighbors.includes(bMeta.unlockedByNeighbor)) continue;
      const wp = gridToWorld(bState.gx, bState.gz);
      const by = getTerrainHeightWorld(wp.x, wp.z);
      const bEd = bState.id === 'player_house' ? (state.cottageBuild?.infusedMineral || null) : null;
      const bm = buildPlanetBuildingMesh(bState.id, bEd);
      bm.position.set(wp.x, by, wp.z);
      bm.rotation.y = bState.rotY || 0;
      worldGroup.add(bm);
      planetRefs.buildingMeshes.push(bm);
    }

    // 2-B) STEP 4: 4단계 리얼 3D 건축 공정 부지 또는 완공 코티지 (동남쪽 전망 부지)
    const cottageSpot = { x: 5.2, z: 7.4 };
    const cottageY = getTerrainHeightWorld(cottageSpot.x, cottageSpot.z);
    if (!state.cottageBuild) {
      state.cottageBuild = { stage: state.builtNewCottage ? 4 : 1, progress: state.builtNewCottage ? 100 : 0, infusedMineral: null };
    }
    if (state.builtNewCottage || (state.cottageBuild.progress || 0) >= 100) {
      state.builtNewCottage = true;
      state.cottageBuild.stage = 4;
      state.cottageBuild.progress = 100;
      const cm = buildHouseConstructionMesh(state.cottageBuild, 'new_cottage_plot');
      cm.position.set(cottageSpot.x, cottageY, cottageSpot.z);
      cm.rotation.y = -0.35;
      cm.scale.setScalar(houseBounceScale);
      worldGroup.add(cm);
      planetRefs.buildingMeshes.push(cm);
      planetRefs.cottageMesh = cm;
    } else {
      buildPlotMesh = buildHouseConstructionMesh(state.cottageBuild, 'new_cottage_plot');
      buildPlotMesh.position.set(cottageSpot.x, cottageY, cottageSpot.z);
      buildPlotMesh.rotation.y = -0.22;
      worldGroup.add(buildPlotMesh);
    }

    // 2-C) 채집 가능한 활엽수·과일나무 9그루 (상단 소프트 세이지 민트 하이라이트 & 하단 딥 틸 그늘 대비!)
    const harvestTreeSpots = [
      { id: 'tree_0', x: -5.4, z: -2.2, scale: 1.05, cMain: '#74B09B', cHi: '#C6EFE0', cShadow: '#2E554E', fruitHex: '#FF6358' },
      { id: 'tree_1', x: 5.6, z: -2.0, scale: 1.02, cMain: '#7AB6A0', cHi: '#CCF2E2', cShadow: '#315A52', fruitHex: '#FFA73B' },
      { id: 'tree_2', x: -10.8, z: -6.8, scale: 1.08, cMain: '#E89AB2', cHi: '#FFD9E6', cShadow: '#8A495E', fruitHex: '#FF4E70' },
      { id: 'tree_3', x: 10.6, z: -6.4, scale: 1.04, cMain: '#6FA995', cHi: '#C2ECDC', cShadow: '#2B504A', fruitHex: '#FF5644' },
      { id: 'tree_4', x: -11.0, z: 1.4, scale: 0.98, cMain: '#7FBBA4', cHi: '#D0F4E5', cShadow: '#345E56', fruitHex: '#FFD448' },
      { id: 'tree_5', x: 10.8, z: 1.8, scale: 1.06, cMain: '#74B29D', cHi: '#C4EEDF', cShadow: '#2F5750', fruitHex: '#FF7D54' },
      { id: 'tree_6', x: -4.2, z: 4.4, scale: 1.0, cMain: '#78B49F', cHi: '#C8F0E1', cShadow: '#305851', fruitHex: '#FF625A' },
      { id: 'tree_7', x: -8.6, z: -9.8, scale: 0.96, cMain: '#68A493', cHi: '#BCEAD9', cShadow: '#284C46', fruitHex: '#FFE254' },
      { id: 'tree_8', x: 8.6, z: -9.6, scale: 1.0, cMain: '#E89EB6', cHi: '#FFDBE8', cShadow: '#8C4C61', fruitHex: '#FF5A78' }
    ];
    for (const tc of harvestTreeSpots) {
      const tm = buildHarvestTreeMesh(tc.id, tc);
      const ty = getTerrainHeightWorld(tc.x, tc.z);
      tm.position.set(tc.x, ty, tc.z);
      worldGroup.add(tm);
      treeEntities.push({
        id: tc.id,
        mesh: tm,
        x: tc.x,
        z: tc.z,
        baseY: ty,
        shakeTimer: 0,
        shakeDir: 1,
        fruitCount: 3,
        respawnTimer: 0
      });
    }

    // 3) 텃밭 작물 타일 마운트
    for (const plot of state.cropPlots) {
      mountCropPlot(plot);
    }

    // 4-A) Quest 1 전용: 광장·나무 주변 바닥에 떨어진 3D 나뭇가지(twig_spot — 맨손 줍기 대상!)
    const twigCoords = [
      [-1.5, 4.3],
      [1.4, 4.6],
      [-2.8, 2.2],
      [2.6, 3.8],
      [-0.4, 6.0],
      [-4.1, 2.8]
    ];
    twigCoords.forEach(([tx, tz], idx) => {
      const id = `twig_${idx}`;
      const tm = buildTwigNodeMesh(id);
      tm.position.set(tx, getTerrainHeightWorld(tx, tz), tz);
      tm.rotation.y = idx * 1.1;
      worldGroup.add(tm);
      resourceNodes.push({ id, kind: 'twig_spot', mesh: tm, x: tx, z: tz });
    });

    // 4-B) Quest 4 이후 보석 곡괭이 전용: 3대 희귀 광물 광맥 바위(🔮 별빛 수정 · 🌙 문스톤 · ☀️ 태양 호박석)
    const veinCoords = [
      [-7.6, -4.6, 'star_crystal'],
      [7.8, -4.4, 'moonstone'],
      [-6.8, -8.4, 'sun_amber'],
      [8.6, 5.2, 'star_crystal'],
      [-10.4, -2.4, 'moonstone'],
      [6.4, -8.8, 'sun_amber']
    ];
    veinCoords.forEach(([vx, vz, mineralType], idx) => {
      const id = `vein_${idx}`;
      const vm = buildMineralVeinMesh(id, mineralType);
      vm.position.set(vx, getTerrainHeightWorld(vx, vz), vz);
      worldGroup.add(vm);
      resourceNodes.push({ id, kind: 'mineral_vein', mineralType, mesh: vm, x: vx, z: vz });
    });

    // 4-C) 일반 표류별·풀덤불·해변 조개 스폰
    const oreCoords = [[-9.2, 10.2, true], [7.8, 11.4, true]];
    oreCoords.forEach(([ox, oz, isDrift], idx) => {
      const id = `node_${idx}`;
      const m = buildStarOreMesh(id, isDrift);
      m.position.set(ox, getTerrainHeightWorld(ox, oz), oz);
      worldGroup.add(m);
      resourceNodes.push({ id, kind: isDrift ? 'drift_star' : 'star_ore', mesh: m, x: ox, z: oz });
    });

    const forageCoords = [
      [-4.6, -0.4, 'herb'],
      [4.5, 1.4, 'herb'],
      [-3.1, 7.6, 'herb']
    ];
    forageCoords.forEach(([fx, fz, variant], idx) => {
      const id = `forage_${idx}`;
      const m = buildForageNodeMesh(id, variant);
      m.position.set(fx, getTerrainHeightWorld(fx, fz), fz);
      worldGroup.add(m);
      resourceNodes.push({ id, kind: 'forage_spot', variant, mesh: m, x: fx, z: fz });
    });

    // 해변가 진주 별빛조개 (해변 어류·해산물 채집)
    const shellCoords = [[-4.8, 12.6], [2.4, 12.8], [9.8, 10.4], [-11.8, 7.4]];
    shellCoords.forEach(([sx, sz], idx) => {
      const id = `shell_${idx}`;
      const sm = buildBeachShellMesh(id);
      sm.position.set(sx, getTerrainHeightWorld(sx, sz), sz);
      worldGroup.add(sm);
      resourceNodes.push({ id, kind: 'beach_shell', mesh: sm, x: sx, z: sz });
    });

    // 5) 시냇물 + 남쪽 해변 얕은 물가 물고기 그림자 & 곤충 스폰
    for (let gz = 0; gz < GRID_N; gz++) {
      for (let gx = 0; gx < GRID_N; gx++) {
        if (state.terrain[gz][gx].water && fishEntities.length < 4) {
          const wp = gridToWorld(gx, gz);
          const fid = `fish_${gx}_${gz}`;
          const fm = buildFishShadowMesh(fid);
          const fy = getTerrainHeightWorld(wp.x, wp.z) - 0.04;
          fm.position.set(wp.x, fy, wp.z);
          worldGroup.add(fm);
          fishEntities.push({ id: fid, mesh: fm, baseX: wp.x, baseY: fy, baseZ: wp.z, phase: Math.random() * 6 });
        }
      }
    }
    // 남쪽·동서 해변 얕은 물가 어류 스폰 (해변에서 바로 낚시/수집 가능!)
    const coastalFishCoords = [[-2.6, 13.8], [3.6, 13.6], [11.8, 9.8], [-11.6, 8.8]];
    coastalFishCoords.forEach(([fx, fz], idx) => {
      const fid = `beach_fish_${idx}`;
      const fm = buildFishShadowMesh(fid);
      const fy = getCurvedDomeOffset(fx, fz) - 0.14;
      fm.position.set(fx, fy, fz);
      worldGroup.add(fm);
      fishEntities.push({ id: fid, mesh: fm, baseX: fx, baseY: fy, baseZ: fz, phase: idx * 1.6 });
    });

    const bugTypes = ['bug_sakura_moth', 'bug_luca_firefly', 'bug_honey_beetle'];
    [[-4, -2], [6, 3], [-9, 2], [9, -2]].forEach(([bx, bz], idx) => {
      const spId = bugTypes[idx % bugTypes.length];
      const bm = buildBugMesh(`bug_${idx}`, spId);
      bm.position.set(bx, getTerrainHeightWorld(bx, bz) + 0.9, bz);
      worldGroup.add(bm);
      bugEntities.push({ id: `bug_${idx}`, speciesId: spId, mesh: bm, baseX: bx, baseZ: bz, phase: idx * 1.7 });
    });

    // 6) 산책하는 동물 이웃·라이벌 NPC 스폰
    const npcSpawns = [[-1.6, 1.8], [1.8, 2.4], [-2.2, 4.4]];
    NEIGHBORS_DATA.forEach((nb, idx) => {
      if (idx > 0 && !state.invitedNeighbors.includes(nb.id) && idx < 2) return;
      const nm = buildAvatarMesh(
        { species: nb.species, outfit: 'cardigan', hat: 'flower_crown', color: nb.color, hair: 'bob', eye: 'starry' },
        { species: AVATAR_SPECIES, colors: AVATAR_COLORS, eyes: AVATAR_EYES },
        0.78
      );
      const [nx, nz] = npcSpawns[idx % npcSpawns.length];
      nm.position.set(nx, getTerrainHeightWorld(nx, nz), nz);
      nm.userData = { interactKind: 'neighbor', neighborId: nb.id };
      worldGroup.add(nm);
      neighborEntities.push({
        id: nb.id,
        data: nb,
        mesh: nm,
        pos: new THREE.Vector3(nx, getTerrainHeightWorld(nx, nz), nz),
        dirYaw: idx * 2.1,
        wanderTimer: 1.5 + idx,
        knockX: 0,
        knockZ: 0
      });
    });

    // 7) 야외 배치된 가구 마운트 (곡면 높이 자동 보정)
    for (const entry of state.planetPlaced) mountPlacedEntry(entry);

    if (zoneBtnTxt) zoneBtnTxt.textContent = '실내';
  }

  scene.add(worldGroup);
  updateHUD();
}

function mountCropPlot(plot) {
  const old = cropMeshes.get(plot.id);
  if (old && worldGroup) worldGroup.remove(old);
  const cropCfg = CROPS_CATALOG.find((c) => c.id === plot.cropId) || null;
  const mesh = buildCropPlotMesh(plot, cropCfg);
  mesh.position.set(plot.x, getTerrainHeightWorld(plot.x, plot.z), plot.z);
  if (worldGroup) worldGroup.add(mesh);
  cropMeshes.set(plot.id, mesh);
}

function mountPlacedEntry(entry) {
  const cat = getCatalogItem(entry.catalogId);
  if (!cat || !worldGroup) return null;
  const mesh = buildFurnitureMesh(cat, entry.edition || null);
  const py = state.currentZone === 'planet' && cat.mountType !== 'clutter' && cat.mountType !== 'wall' && cat.mountType !== 'ceiling'
    ? getTerrainHeightWorld(entry.pos[0], entry.pos[2]) + (cat.mountType === 'rug' ? 0.01 : 0)
    : entry.pos[1];
  mesh.position.set(entry.pos[0], py, entry.pos[2]);
  mesh.rotation.y = entry.rotY || 0;
  mesh.userData.placedUid = entry.uid;
  mesh.userData.catalogId = entry.catalogId;
  mesh.userData.edition = entry.edition || null;
  mesh.userData.topSurfaceY = cat.topSurfaceY || null;

  if (entry.lightOn === false && mesh.userData.lights) {
    mesh.userData.lights.forEach((l) => { l.visible = false; });
  }
  if (entry.blindOpen === false && mesh.userData.blindSlats) {
    mesh.userData.blindSlats.forEach((s) => { s.rotation.x = 1.38; });
    if (mesh.userData.sunPane) mesh.userData.sunPane.visible = false;
    mesh.userData.lights?.forEach((l) => { l.visible = false; });
  }
  worldGroup.add(mesh);
  placedMeshes.set(entry.uid, mesh);
  return mesh;
}

// ==================== 3점 조명 · 대기 원근법(FogExp2) · 계절 · 날씨 연출 ====================
function applyAtmosphere() {
  const btn = document.getElementById('pp-btn-lighting');
  const seasonCfg = getSeasonCfg();
  const wCfg = WEATHERS.find((w) => w.id === state.weather) || WEATHERS[0];

  if (state.lightingMode === 'day') {
    scene.background = getSkyGradientTexture('day', state.customEnv?.skyHex || '#9EC0E6');
    scene.fog.color.set('#BDD2EC');
    scene.fog.density = state.currentZone === 'indoor' ? 0.006 : 0.022;
    if (ambientLight) {
      ambientLight.color.set('#DCE8F8');
      ambientLight.intensity = state.currentZone === 'indoor' ? 0.21 : 0.16;
    }
    hemiLight.color.set('#B8D4F5');
    hemiLight.groundColor.set('#263545');
    hemiLight.intensity = state.weather === 'rain' ? 0.48 : 0.55;
    sunLight.color.set('#FFF6E5');
    sunLight.intensity = state.weather === 'rain' ? 1.25 : 2.2;
    sunLight.position.set(25, 35, 20);
    fillLight.color.set('#A8D8FF');
    fillLight.intensity = 0.9;
    fillLight.position.set(-20, 15, -25);
    if (btn) btn.textContent = '☀️ 낮';
  } else if (state.lightingMode === 'sunset') {
    scene.background = getSkyGradientTexture('sunset');
    scene.fog.color.set('#E5BEBE');
    scene.fog.density = state.currentZone === 'indoor' ? 0.006 : 0.021;
    if (ambientLight) {
      ambientLight.color.set('#F5D2CC');
      ambientLight.intensity = 0.2;
    }
    hemiLight.color.set('#F2C2D4');
    hemiLight.groundColor.set('#2F283E');
    hemiLight.intensity = 0.52;
    sunLight.color.set('#FFB076');
    sunLight.intensity = 2.15;
    sunLight.position.set(-24, 18, 20);
    fillLight.color.set('#9CC4FF');
    fillLight.intensity = 0.85;
    fillLight.position.set(20, 14, -22);
    if (btn) btn.textContent = '🌅 노을';
  } else {
    scene.background = getSkyGradientTexture('night');
    scene.fog.color.set('#1C2942');
    scene.fog.density = state.currentZone === 'indoor' ? 0.005 : 0.024;
    if (ambientLight) {
      ambientLight.color.set('#6E88B8');
      ambientLight.intensity = 0.15;
    }
    hemiLight.color.set('#7CA2D6');
    hemiLight.groundColor.set('#141E2B');
    hemiLight.intensity = 0.44;
    sunLight.color.set('#B4D0FF');
    sunLight.intensity = 1.05;
    sunLight.position.set(18, 28, -16);
    fillLight.color.set('#7CE2D4');
    fillLight.intensity = 0.65;
    fillLight.position.set(-18, 12, 20);
    if (btn) btn.textContent = '🌙 밤';
  }

  if (weatherParticles) {
    if (state.weather === 'rain') weatherParticles.material.color.set('#A8E0FF');
    else if (state.weather === 'meteor' || state.lightingMode === 'night') weatherParticles.material.color.set('#FFE98A');
    else weatherParticles.material.color.set('#FFF5BE');
  }

  const swEl = document.getElementById('pp-season-weather-label');
  if (swEl) swEl.textContent = `${seasonCfg.label} · ${wCfg.label}`;
}

function refreshAvatarVisuals() {
  state.avatar = normalizeAvatarState(state.avatar);
  const catalogs = { species: AVATAR_SPECIES, colors: AVATAR_COLORS, eyes: AVATAR_EYES };
  const sp = AVATAR_SPECIES.find((s) => s.id === state.avatar.species) || AVATAR_SPECIES[0];
  const imgEl = document.getElementById('pp-hud-avatar-img');
  if (imgEl && sp?.img) imgEl.src = sp.img;

  if (fpHandsGroup) {
    camera.remove(fpHandsGroup);
    fpHandsGroup = null;
  }
  if (worldAvatarMesh) scene.remove(worldAvatarMesh);
  worldAvatarMesh = buildAvatarMesh(state.avatar, catalogs, 1.0);

  const handTool = state.decorateMode || state.planetMakerMode ? 'hammer' : state.activeTool;
  if (handTool && handTool !== 'hand') {
    const toolMesh = build3DToolMesh(handTool);
    toolMesh.scale.setScalar(0.92);
    if (worldAvatarMesh.userData?.rig?.toolSocket) {
      worldAvatarMesh.userData.rig.toolSocket.add(toolMesh);
      worldAvatarMesh.userData.equippedToolMesh = toolMesh;
    } else if (worldAvatarMesh.userData?.rig?.armR) {
      toolMesh.position.set(0.04, -0.26, 0.08);
      worldAvatarMesh.userData.rig.armR.add(toolMesh);
      worldAvatarMesh.userData.equippedToolMesh = toolMesh;
    } else {
      toolMesh.position.set(0.30, 0.54, 0.24);
      worldAvatarMesh.add(toolMesh);
    }
  }
  worldAvatarMesh.visible = true;
  scene.add(worldAvatarMesh);

  if (dressupStudio?.scene) {
    if (dressupStudio.mesh) dressupStudio.scene.remove(dressupStudio.mesh);
    dressupStudio.mesh = buildPetitPlanetStylizedAvatar(state.avatar, 1.0, false);
    dressupStudio.mesh.rotation.y = dressupStudio.yaw || 0;
    dressupStudio.scene.add(dressupStudio.mesh);
  }
}

function spawnBurst(pos, hex = '#FFE066') {
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 8),
      new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.95 })
    );
    m.position.set(pos.x, pos.y + 0.5, pos.z);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 2.1, 1.2 + Math.random() * 1.5, (Math.random() - 0.5) * 2.1),
      life: 0.9
    });
  }
}

// ==================== 실내 · 행성 필드 전환 ====================
function enterOrExitHouse(targetZone) {
  const next = targetZone || (state.currentZone === 'planet' ? 'indoor' : 'planet');
  if (next === state.currentZone) return;

  if (next === 'indoor') {
    player.savedPlanetPos.copy(player.pos);
    state.currentZone = 'indoor';
    if (state.planetMakerMode) togglePlanetMaker(false);
    player.pos.set(0, 0.1, 2.4);
    player.yaw = 0;
    showToast('🏡 따뜻한 내 우동 코티지 실내로 들어왔어요!');
  } else {
    state.currentZone = 'planet';
    player.pos.copy(player.savedPlanetPos);
    showToast('🪐 시원한 별바다 행성 필드로 나왔어요!');
  }
  setGhostCatalogItem(null);
  rebuildWorld();
  applyAtmosphere();
}

// ==================== 주변 다중 칸 일괄 채집 · 일괄 물주기 (F키) ====================
function performMultiTileBatchAction() {
  if (state.currentZone !== 'planet') {
    showToast('행성 야외 필드에서 주변 텃밭·광석·곤충을 한 번에 채집·물주기할 수 있어요!');
    return;
  }
  const radius = 6.2;
  let watered = 0;
  let harvested = 0;
  let ores = 0;
  let bugs = 0;

  for (const plot of state.cropPlots) {
    if (Math.hypot(plot.x - player.pos.x, plot.z - player.pos.z) <= radius) {
      if (!plot.cropId) {
        // 빈 밭엔 선택 씨앗 자동 파종!
        const seedCfg = CROPS_CATALOG.find((c) => c.id === state.selectedSeedId) || CROPS_CATALOG[0];
        if (state.coins >= seedCfg.seedCost) {
          state.coins -= seedCfg.seedCost;
          plot.cropId = seedCfg.id;
          plot.stage = 0;
          plot.watered = true;
          plot.fertilized = (state.inventory.fertilizer || 0) > 0;
          if (plot.fertilized) state.inventory.fertilizer--;
          plot.quality = plot.fertilized ? 3 : 1;
          systems.addInv('dew_drop', 1);
          watered++;
          mountCropPlot(plot);
        }
      } else if (plot.stage >= 2) {
        harvestSinglePlot(plot, true);
        harvested++;
      } else if (!plot.watered) {
        plot.watered = true;
        systems.addInv('dew_drop', 1);
        watered++;
        mountCropPlot(plot);
      }
    }
  }

  for (let i = resourceNodes.length - 1; i >= 0; i--) {
    const n = resourceNodes[i];
    if (Math.hypot(n.x - player.pos.x, n.z - player.pos.z) <= radius) {
      collectResourceNode(n, i, true);
      ores++;
    }
  }

  for (let i = bugEntities.length - 1; i >= 0; i--) {
    const b = bugEntities[i];
    if (b.mesh.position.distanceTo(player.pos) <= radius) {
      systems.addInv(b.speciesId, 1);
      systems.addInv('silk_ribbon', 1);
      systems.addInv('lavender', 1);
      worldGroup.remove(b.mesh);
      bugEntities.splice(i, 1);
      bugs++;
    }
  }

  spawnBurst(player.pos, '#9AE66E');
  const total = watered + harvested + ores + bugs;
  if (total === 0) {
    showToast('주변 6m 내 채집·수확 대상 없음');
  } else {
    renderCatalogCards();
    systems.grantLucaEnergy(total * 8, `✨ 일괄 완료! (텃밭 ${watered + harvested} · 채집/광물 ${ores} · 곤충 ${bugs})`);
  }
}

function triggerPlayerAction(type, durationSec = 0.8) {
  player.actionType = type;
  player.actionElapsed = 0;
  player.actionDuration = durationSec;
  player.swingTimer = durationSec;
}

function isToolUnlocked(toolId) {
  if (!toolId || toolId === 'hand') return true;
  return Array.isArray(state.unlockedTools) && state.unlockedTools.includes(toolId);
}

// ==================== STEP 3.1: [🎉 새 도구 획득!] 3D 회전 축하 팝업 & 퀘스트 해금 엔진 ====================
function ensureToolUnlockStage() {
  if (toolUnlockStage) return toolUnlockStage;
  const canvas = document.getElementById('pp-tool-unlock-canvas');
  if (!canvas) return null;
  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, 220 / 176, 0.1, 20);
  cam.position.set(0, 0.15, 2.35);
  cam.lookAt(0, 0.02, 0);

  const ren = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  ren.setSize(220, 176);
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.08;

  sc.add(new THREE.AmbientLight(0xffffff, 0.45));
  const kl = new THREE.DirectionalLight(0xFFF6E5, 2.3);
  kl.position.set(3, 5, 4);
  sc.add(kl);
  const fl = new THREE.HemisphereLight(0xB8D4F5, 0x385A52, 0.85);
  sc.add(fl);
  const rl = new THREE.DirectionalLight(0xA8D8FF, 1.1);
  rl.position.set(-3, 2, -3);
  sc.add(rl);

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
    const spacing = tools.length === 1 ? 0 : tools.length === 2 ? 0.58 : 0.52;
    tools.forEach((tid, idx) => {
      const m = build3DToolMesh(tid);
      const box = new THREE.Box3().setFromObject(m);
      const center = box.getCenter(new THREE.Vector3());
      m.position.sub(center);
      const wrap = new THREE.Group();
      wrap.add(m);
      wrap.position.x = (idx - (tools.length - 1) * 0.5) * spacing;
      wrap.rotation.z = -0.25;
      wrap.scale.setScalar(tools.length >= 3 ? 0.85 : 1.05);
      stg.holder.add(wrap);
    });
    stg.equipToolId = tools[0];
  }

  if (titleEl) titleEl.textContent = questCfg.unlockBannerTitle || '🎉 새 3D 도구 해금!';
  if (descEl) descEl.textContent = questCfg.unlockBannerDesc || '원형 도구 링에서 새 3D 도구를 사용할 수 있어요!';
  modal.classList.remove('hidden');
  spawnBurst(player.pos, '#FFE066');
}

function checkAndTriggerQuestUnlocks() {
  if (!Array.isArray(state.unlockedQuestIds)) state.unlockedQuestIds = [];
  if (!Array.isArray(state.unlockedTools)) state.unlockedTools = ['hand'];

  let anyUnlocked = false;
  for (const m of PLANET_MISSIONS) {
    if (state.unlockedQuestIds.includes(m.id)) continue;
    if (m.check(state)) {
      state.unlockedQuestIds.push(m.id);
      if (!state.claimedMissionIds.includes(m.id)) {
        state.claimedMissionIds.push(m.id);
        state.coins += (m.rewardCoins || 100);
      }
      if (Array.isArray(m.unlocksTools) && m.unlocksTools.length > 0) {
        for (const tid of m.unlocksTools) {
          if (!state.unlockedTools.includes(tid)) state.unlockedTools.push(tid);
        }
        state.activeTool = m.unlocksTools[0];
        anyUnlocked = true;
        showToolUnlockCelebration(m);
      }
      // 다음 미완료 퀘스트로 자동 핀 이동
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

// ==================== STEP 3.3: 도구별 전용 3D 입체 파티클 이펙트 ====================
function spawnSoilParticles(pos) {
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.075, 0),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#7A4E2D' : '#A67B56', roughness: 0.9, transparent: true, opacity: 0.95 })
    );
    m.position.set(pos.x + (Math.random() - 0.5) * 0.5, pos.y + 0.25, pos.z + (Math.random() - 0.5) * 0.5);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 2.2, 1.6 + Math.random() * 1.4, (Math.random() - 0.5) * 2.2),
      gravity: 7.5,
      life: 0.85
    });
  }
}

function spawnSeedArcParticles(fromPos, toPos) {
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshStandardMaterial({ color: '#FFE05C', emissive: '#FFB300', emissiveIntensity: 0.4, transparent: true, opacity: 1 })
    );
    m.position.set(fromPos.x + (Math.random() - 0.5) * 0.25, fromPos.y + 0.72, fromPos.z + (Math.random() - 0.5) * 0.25);
    scene.add(m);
    const dx = (toPos.x - fromPos.x) + (Math.random() - 0.5) * 0.65;
    const dz = (toPos.z - fromPos.z) + (Math.random() - 0.5) * 0.65;
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(dx * 1.4, 2.2 + Math.random() * 0.8, dz * 1.4),
      gravity: 6.8,
      life: 0.78
    });
  }
}

function spawnWaterStreamParticles(fromPos, toPos) {
  const dir = new THREE.Vector3(toPos.x - fromPos.x, 0, toPos.z - fromPos.z);
  if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
  dir.normalize();
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 8, 8),
      new THREE.MeshPhysicalMaterial({ color: '#78DCFF', emissive: '#29B6F6', emissiveIntensity: 0.45, roughness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.92 })
    );
    const spread = (i / 18) * 0.55;
    m.position.set(
      fromPos.x + dir.x * (0.45 + spread) + (Math.random() - 0.5) * 0.35,
      fromPos.y + 0.82 - spread * 0.35,
      fromPos.z + dir.z * (0.45 + spread) + (Math.random() - 0.5) * 0.35
    );
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(dir.x * 1.5 + (Math.random() - 0.5) * 0.9, -1.6 - Math.random() * 1.2, dir.z * 1.5 + (Math.random() - 0.5) * 0.9),
      gravity: 4.5,
      life: 0.75
    });
  }
}

function spawnSparkParticles(pos, gemHex = '#7CE8FF') {
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.068, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#FFF176' : gemHex, transparent: true, opacity: 1 })
    );
    m.position.set(pos.x, pos.y + 0.55, pos.z);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 3.4, 1.8 + Math.random() * 2.2, (Math.random() - 0.5) * 3.4),
      gravity: 6.5,
      life: 0.82
    });
  }
}

function bumpGatherStack(delta = 1) {
  state.gatherStats = state.gatherStats || { twigs: 0, trees: 0, crops: 0, fish: 0, minerals: 0, stack: 0 };
  state.gatherStats.stack = (state.gatherStats.stack || 0) + delta;
  const numEl = document.getElementById('pp-gather-stack-num');
  const badge = document.getElementById('pp-gather-stack-badge');
  if (numEl) numEl.textContent = String(state.gatherStats.stack);
  if (badge) {
    badge.classList.remove('pop');
    void badge.offsetWidth;
    badge.classList.add('pop');
    setTimeout(() => badge.classList.remove('pop'), 220);
  }
}

function spawnPoppingDrop(originPos, colorHex = '#B87B48', isLog = true) {
  const geo = isLog ? new THREE.CylinderGeometry(0.11, 0.11, 0.42, 10) : new THREE.SphereGeometry(0.17, 10, 10);
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.position.set(originPos.x, originPos.y + 1.4, originPos.z);
  scene.add(m);
  const ang = Math.random() * Math.PI * 2;
  const spd = 1.6 + Math.random() * 1.4;
  poppingDrops.push({
    mesh: m,
    vx: Math.cos(ang) * spd,
    vy: 3.4 + Math.random() * 1.3,
    vz: Math.sin(ang) * spd,
    age: 0,
    maxAge: 1.15
  });
}

function harvestTreeEntity(tree) {
  if (!tree) return;
  if (!isToolUnlocked('axe')) {
    showToast('🔒 큰 나무를 베려면 [퀘스트 1: 정착의 첫걸음]을 완료해 🪓 3D 도끼를 해금하세요! (바닥 나뭇가지 3개 줍기)');
    return;
  }
  if (state.activeTool !== 'axe') {
    state.activeTool = 'axe';
    syncRadialWheelUI('axe');
    refreshAvatarVisuals();
  }
  player.facingYaw = Math.atan2(tree.x - player.pos.x, tree.z - player.pos.z);
  triggerPlayerAction('axe_chop', 0.72);
  tree.shakeTimer = 0.68;
  tree.shakeDir = (Math.random() < 0.5 ? 1 : -1);

  const origin = new THREE.Vector3(tree.x, tree.baseY, tree.z);
  spawnBurst(new THREE.Vector3(tree.x, tree.baseY + 2.2, tree.z), '#8ECBA8');
  spawnPoppingDrop(origin, '#9E6538', true);
  spawnPoppingDrop(origin, '#B87A46', true);
  if (tree.fruitCount > 0) {
    tree.fruitCount--;
    spawnPoppingDrop(origin, '#FF685C', false);
    const fmList = tree.mesh?.userData?.fruitMeshes || [];
    const visFruit = fmList.find((f) => f.visible);
    if (visFruit) visFruit.visible = false;
    systems.addInv('herb_berry', 1);
  }

  systems.addInv('wood', 2);
  systems.addInv('clover', 1);
  state.gatherStats = state.gatherStats || { twigs: 0, trees: 0, crops: 0, fish: 0, minerals: 0, stack: 0 };
  state.gatherStats.trees = (state.gatherStats.trees || 0) + 1;
  bumpGatherStack(3);
  renderCatalogCards();
  systems.grantLucaEnergy(14, '🪓 도끼 벌목! 🪵 통나무+2 · 🍒 열매+1');
  checkAndTriggerQuestUnlocks();
}

// ==================== STEP 4 & 5: 4단계 리얼 3D 집 건축 공정 & 희귀 광물 변이 주입 ====================
function advanceCottageConstruction() {
  if (state.builtNewCottage) {
    enterOrExitHouse('indoor');
    return;
  }
  if (!isToolUnlocked('hammer')) {
    showToast('🔒 집 공사를 시작하려면 먼저 바닥 나뭇가지 3개를 주워 🔨 3D 건축 망치를 해금해 주세요!');
    return;
  }
  if (!state.cottageBuild) {
    state.cottageBuild = { stage: 1, progress: 0, infusedMineral: null };
  }
  if (state.cottageBuild.progress === 0 && (state.inventory.wood || 0) < 1 && (state.inventory.twig || 0) < 2) {
    showToast('🪵 골조 착공을 위해 🪓 도끼로 나무를 베어 통나무 1개 이상을 모아 주세요!');
    return;
  }
  if (state.activeTool !== 'hammer') {
    state.activeTool = 'hammer';
    syncRadialWheelUI('hammer');
    refreshAvatarVisuals();
  }

  const sitePos = new THREE.Vector3(5.2, getTerrainHeightWorld(5.2, 7.4), 7.4);
  player.facingYaw = Math.atan2(sitePos.x - player.pos.x, sitePos.z - player.pos.z);
  triggerPlayerAction('hammer_build', 0.82);
  spawnSoilParticles(sitePos);

  if ((state.inventory.wood || 0) > 0 && (state.cottageBuild.progress === 0 || state.cottageBuild.progress === 50)) {
    state.inventory.wood--;
  }

  const prevStage = state.cottageBuild.stage || 1;
  state.cottageBuild.progress = Math.min(100, (state.cottageBuild.progress || 0) + 25);
  const nextProg = state.cottageBuild.progress;
  const nextStage = nextProg >= 100 ? 4 : nextProg >= 60 ? 3 : nextProg >= 25 ? 2 : 1;
  state.cottageBuild.stage = nextStage;

  if (nextProg >= 100) {
    state.builtNewCottage = true;
    houseBounceScale = 0.62;
    spawnBurst(sitePos, '#FFE466');
    spawnBurst(sitePos, '#FF9EBB');
    spawnSparkParticles(sitePos, '#8CF0FF');
    rebuildWorld();
    systems.grantLucaEnergy(55, '🏡 Stage 4 완공! 비계가 걷히고 새 집이 탄성 있게 완성되었어요 🎉');
  } else {
    rebuildWorld();
    const stageNames = {
      1: 'Stage 1 · 부지 말뚝 & 기초 자재',
      2: 'Stage 2 · 3D 목조 기둥 골조 & 비계 설치!',
      3: 'Stage 3 · 외벽 회반죽 & 지붕 조립 중!'
    };
    if (nextStage !== prevStage) {
      spawnBurst(sitePos, '#A8E6CF');
      showToast(`🏗️ ${stageNames[nextStage]} (공정률 ${nextProg}%)`);
    } else {
      showToast(`🔨 뚝딱뚝딱! 건축 공정률 ${nextProg}% 상승!`);
    }
  }

  checkAndTriggerQuestUnlocks();
  saveState();
}

function constructNewCottageOnPlot() {
  advanceCottageConstruction();
}

function infuseHouseWithMineral(mineralId) {
  const ed = RARE_MINERAL_EDITIONS.find((e) => e.mineralId === mineralId);
  if (!ed) return false;
  if ((state.inventory[mineralId] || 0) < 1) {
    showToast(`🚫 ${ed.icon} [${ed.mineralName}]이 부족해요! ⛏️ 보석 곡괭이로 광맥 바위를 채광해 보세요.`);
    return false;
  }
  state.inventory[mineralId]--;
  if (!state.cottageBuild) state.cottageBuild = { stage: state.builtNewCottage ? 4 : 1, progress: state.builtNewCottage ? 100 : 0, infusedMineral: null };
  state.cottageBuild.infusedMineral = ed.editionId;
  houseBounceScale = 0.78;
  spawnSparkParticles(player.pos, ed.badgeColor);
  rebuildWorld();
  systems.grantLucaEnergy(45, `${ed.icon} 내 집이 【${ed.editionName}】으로 영롱하게 진화했어요!`);
  checkAndTriggerQuestUnlocks();
  saveState();
  return true;
}

function harvestSinglePlot(plot, silent = false) {
  const cfg = CROPS_CATALOG.find((c) => c.id === plot.cropId);
  if (!cfg) return;
  player.facingYaw = Math.atan2(plot.x - player.pos.x, plot.z - player.pos.z);
  triggerPlayerAction('pickup_celebrate', 0.95);

  const starMult = plot.quality >= 3 ? 1.6 : plot.quality === 2 ? 1.25 : 1.0;
  const sellVal = Math.round(cfg.baseSell * starMult);
  systems.addInv(cfg.id, 1);
  systems.addInv('clover', 1);
  systems.addInv('herb_berry', 1);
  const bonusTags = ['🍀+1', '🍒+1'];
  if ((plot.quality || 1) >= 2) { systems.addInv('pink_rose', 1); bonusTags.push('🌹+1'); }
  if ((plot.quality || 1) >= 3 || cfg.isHybrid) { systems.addInv('gold_flake', 1); bonusTags.push('✨+1'); }

  state.coins += Math.round(sellVal * 0.55);
  state.gatherStats = state.gatherStats || { twigs: 0, trees: 0, crops: 0, fish: 0, minerals: 0, stack: 0 };
  state.gatherStats.crops = (state.gatherStats.crops || 0) + 1;
  bumpGatherStack(2);
  const plotPos = new THREE.Vector3(plot.x, getTerrainHeightWorld(plot.x, plot.z), plot.z);
  spawnBurst(plotPos, cfg.color);
  spawnPoppingDrop(plotPos, cfg.color, false);

  plot.cropId = null;
  plot.stage = 0;
  plot.watered = false;
  plot.fertilized = false;
  plot.quality = 1;
  mountCropPlot(plot);
  renderCatalogCards();

  if (!silent) {
    systems.grantLucaEnergy(14, `🙌 영차! ${cfg.name} 수확 완료! (+🌰${Math.round(sellVal * 0.55)} · ${bonusTags.join(' ')})`);
  }
  checkAndTriggerQuestUnlocks();
}

function scheduleNodeRespawn(savedNode) {
  setTimeout(() => {
    if (state.currentZone !== 'planet' || !worldGroup) return;
    if (resourceNodes.some((r) => r.id === savedNode.id)) return;
    let m;
    if (savedNode.kind === 'twig_spot') {
      m = buildTwigNodeMesh(savedNode.id);
    } else if (savedNode.kind === 'mineral_vein') {
      m = buildMineralVeinMesh(savedNode.id, savedNode.mineralType || 'star_crystal');
    } else if (savedNode.kind === 'beach_shell') {
      m = buildBeachShellMesh(savedNode.id);
    } else if (savedNode.kind === 'forage_spot' || savedNode.kind === 'mineral_spot') {
      m = buildForageNodeMesh(savedNode.id, savedNode.variant || (savedNode.kind === 'mineral_spot' ? 'mineral' : 'herb'));
    } else {
      m = buildStarOreMesh(savedNode.id, savedNode.kind === 'drift_star');
    }
    m.position.set(savedNode.x, getTerrainHeightWorld(savedNode.x, savedNode.z), savedNode.z);
    worldGroup.add(m);
    resourceNodes.push({ ...savedNode, mesh: m });
  }, 14000);
}

function collectResourceNode(node, idx, silent = false) {
  const dropBadges = [];
  const grant = (id, qty, icon) => {
    systems.addInv(id, qty);
    dropBadges.push(`${icon}+${qty}`);
  };

  player.facingYaw = Math.atan2(node.x - player.pos.x, node.z - player.pos.z);

  if (node.kind === 'mineral_vein') {
    if (!isToolUnlocked('pickaxe')) {
      if (!silent) showToast('🔒 희귀 광맥 바위는 [퀘스트 4: 바다와 숲의 수집가] 클리어 시 해금되는 ⛏️ 3D 보석 곡괭이로 캘 수 있어요!');
      return;
    }
    if (state.activeTool !== 'pickaxe') {
      state.activeTool = 'pickaxe';
      syncRadialWheelUI('pickaxe');
      refreshAvatarVisuals();
    }
    triggerPlayerAction('pickaxe_mine', 0.78);
    const mType = node.mineralType || 'star_crystal';
    const edMeta = RARE_MINERAL_EDITIONS.find((e) => e.mineralId === mType) || RARE_MINERAL_EDITIONS[0];
    grant('cream_sand', 2, '🏜️');
    grant(edMeta.mineralId, 1, edMeta.icon);
    if (Math.random() < 0.45) grant('star_ore', 1, '💎');
    state.gatherStats = state.gatherStats || { twigs: 0, trees: 0, crops: 0, fish: 0, minerals: 0, stack: 0 };
    state.gatherStats.minerals = (state.gatherStats.minerals || 0) + 1;
    bumpGatherStack(3);
    spawnSparkParticles(node.mesh.position, edMeta.badgeColor);
  } else if (node.kind === 'twig_spot') {
    triggerPlayerAction('pickup_celebrate', 0.88);
    grant('twig', 1, '🌿');
    grant('wood', 1, '🪵');
    grant('clover', 1, '🍀');
    state.gatherStats = state.gatherStats || { twigs: 0, trees: 0, crops: 0, fish: 0, minerals: 0, stack: 0 };
    state.gatherStats.twigs = (state.gatherStats.twigs || 0) + 1;
    bumpGatherStack(2);
    spawnBurst(node.mesh.position, '#A8E6B8');
  } else if (node.kind === 'beach_shell') {
    triggerPlayerAction('pickup_celebrate', 0.85);
    grant('shell_pearl_clam', 1, '🐚');
    grant('star_shell', 2, '✨');
    bumpGatherStack(2);
    spawnBurst(node.mesh.position, '#FFB8D6');
  } else if (node.kind === 'forage_spot') {
    triggerPlayerAction('pickup_celebrate', 0.85);
    grant('clover', 2, '🍀');
    grant('twig', 1, '🌿');
    const floraPick = Math.random();
    if (floraPick < 0.36) grant('lavender', 1, '🪻');
    else if (floraPick < 0.72) grant('pink_rose', 1, '🌹');
    else grant('herb_berry', 2, '🍒');
    state.gatherStats = state.gatherStats || { twigs: 0, trees: 0, crops: 0, fish: 0, minerals: 0, stack: 0 };
    state.gatherStats.twigs = (state.gatherStats.twigs || 0) + 1;
    bumpGatherStack(2);
    spawnBurst(node.mesh.position, '#95E27A');
  } else if (node.kind === 'drift_star') {
    triggerPlayerAction('pickup_celebrate', 0.85);
    grant('drift_star', 1, '🍾');
    grant('star_shell', 2, '🐚');
    grant('silk_ribbon', 1, '🎀');
    systems.unlockInspo('card_star_fountain');
    bumpGatherStack(2);
    spawnBurst(node.mesh.position, '#8CE2FF');
  } else {
    triggerPlayerAction('pickup_celebrate', 0.85);
    grant('star_ore', 1, '💎');
    grant('mint_quartz', 1, '🧪');
    systems.unlockInspo('card_meteor_lamp');
    bumpGatherStack(2);
    spawnBurst(node.mesh.position, '#D8B4FF');
  }

  worldGroup.remove(node.mesh);
  const snapshot = { id: node.id, kind: node.kind, variant: node.variant, mineralType: node.mineralType, x: node.x, z: node.z };
  resourceNodes.splice(idx, 1);
  scheduleNodeRespawn(snapshot);
  renderCatalogCards();

  if (!silent) {
    systems.grantLucaEnergy(12, `${dropBadges.join(' · ')} 획득!`);
  }
  checkAndTriggerQuestUnlocks();
}

// ==================== Planet Maker 지형·수계·건물 에디터 ====================
function syncStudioBar() {
  const anyStudio = state.decorateMode || state.planetMakerMode;
  document.getElementById('pp-maker-toolbar')?.classList.toggle('hidden', !anyStudio);
  document.getElementById('pp-play-bottom-bar')?.classList.toggle('hidden', anyStudio);
  const sub = document.getElementById('pp-terrain-subtools');
  if (sub) sub.style.display = state.planetMakerMode ? 'flex' : 'none';
  document.getElementById('pp-stab-furn')?.classList.toggle('active', state.decorateMode);
  document.getElementById('pp-stab-terrain')?.classList.toggle('active', state.planetMakerMode && state.makerTool !== 'move_building');
  document.getElementById('pp-stab-bldg')?.classList.toggle('active', state.planetMakerMode && state.makerTool === 'move_building');
}

function togglePlanetMaker(force) {
  if (state.currentZone !== 'planet') {
    enterOrExitHouse('planet');
  }
  state.planetMakerMode = typeof force === 'boolean' ? force : !state.planetMakerMode;
  if (state.planetMakerMode && state.decorateMode) {
    state.decorateMode = false;
    document.body.classList.remove('pp-decorate-open');
    setGhostCatalogItem(null);
  }
  state.movingBuildingId = null;
  document.body.classList.toggle('pp-maker-open', state.planetMakerMode);
  syncStudioBar();
  syncViewToggleBtn();
  refreshAvatarVisuals();
}

function applyMakerClick() {
  if (!planetRefs) return;
  const ndc = usePointerRay ? pointerNdc : centerNdc;
  raycaster.setFromCamera(ndc, camera);

  // 건물 옮기기 툴
  if (state.makerTool === 'move_building') {
    if (!state.movingBuildingId) {
      const bHits = raycaster.intersectObjects(planetRefs.buildingMeshes, true);
      if (bHits.length > 0) {
        let obj = bHits[0].object;
        while (obj.parent && !obj.userData.buildingId) obj = obj.parent;
        const bId = obj.userData.buildingId;
        const meta = PLANET_BUILDINGS.find((b) => b.id === bId);
        if (meta?.fixed) {
          showToast('🏛️ 스타 플라자 본관은 행성의 중심 기준점이라 옮길 수 없어요!');
          return;
        }
        state.movingBuildingId = bId;
        showToast(`🏠 [${meta?.name}] 건물을 선택했어요! 옮길 지형 타일을 클릭하세요.`);
        return;
      }
      showToast('옮길 건물(내 집·박물관·상점·이웃 집)을 클릭해 주세요!');
      return;
    } else {
      const tHits = raycaster.intersectObjects(planetRefs.floorMeshes, false);
      if (tHits.length > 0) {
        const { gx, gz } = tHits[0].object.userData;
        if (isBuildingCellBlocked(state.movingBuildingId, gx, gz)) {
          showToast('🚫 물길·절벽·텃밭 또는 다른 시설과 겹치는 위치예요!');
          return;
        }
        const bEntry = state.buildings.find((b) => b.id === state.movingBuildingId);
        if (bEntry) {
          bEntry.gx = gx;
          bEntry.gz = gz;
        }
        state.movingBuildingId = null;
        rebuildWorld();
        saveState();
        showToast('🏡 건물 이전 완료!');
      }
      return;
    }
  }

  // 지형 / 물 / 폭포 / 데칼 브러시
  const hits = raycaster.intersectObjects(planetRefs.floorMeshes, false);
  if (hits.length === 0) return;
  const { gx, gz } = hits[0].object.userData;
  if (gx === undefined || gz === undefined) return;

  // 광장 본관 타일 보호
  const hq = state.buildings.find((b) => b.id === 'plaza_hq');
  if (hq && Math.abs(gx - hq.gx) <= 1 && Math.abs(gz - hq.gz) <= 1 && ['raise', 'lower', 'water'].includes(state.makerTool)) {
    showToast('🏛️ 광장 본관 바로 아래 지형은 평평하게 유지해야 해요!');
    return;
  }

  const cell = state.terrain[gz][gx];
  const maxCliff = getLucaCapCfg().cliffMax || 3;

  if (state.makerTool === 'raise') {
    cell.water = false;
    cell.h = Math.min(maxCliff, cell.h + 1);
  } else if (state.makerTool === 'lower') {
    cell.h = Math.max(0, cell.h - 1);
    if (cell.h === 0) cell.waterfall = false;
  } else if (state.makerTool === 'water') {
    cell.water = !cell.water;
    if (cell.water) cell.decal = null;
  } else if (state.makerTool === 'waterfall') {
    if (cell.h < 1) cell.h = 1;
    cell.water = false;
    cell.waterfall = !cell.waterfall;
  } else if (state.makerTool === 'erase_decal') {
    cell.decal = null;
  } else {
    cell.water = false;
    cell.decal = state.makerTool;
  }

  rebuildWorld();
  saveState();
}

// ==================== 자유 가구·소품 배치 및 Area Load ====================
function getSectorInfo(wx, wz) {
  if (state.currentZone === 'indoor') return { key: 'indoor', name: '실내 하우스' };
  if (Math.abs(wx) < 7 && Math.abs(wz) < 7) return { key: 'center', name: '중앙 광장 구역' };
  if (wz < 0) return { key: 'north', name: '북쪽 루카 언덕' };
  if (wx < 0) return { key: 'west', name: '서쪽 텃밭 구역' };
  return { key: 'south', name: '남동 별해변 구역' };
}

function computeCurrentSectorLoad() {
  const curSec = getSectorInfo(player.pos.x, player.pos.z);
  const cap = getLucaCapCfg().areaLoadCap || 600;
  let used = 0;
  for (const it of getActivePlacedArray()) {
    if (getSectorInfo(it.pos[0], it.pos[2]).key === curSec.key) {
      const cat = getCatalogItem(it.catalogId);
      used += cat?.load || 20;
    }
  }
  if (state.currentZone === 'planet') {
    for (const b of state.buildings) {
      const wp = gridToWorld(b.gx, b.gz);
      if (getSectorInfo(wp.x, wp.z).key === curSec.key) {
        const bm = PLANET_BUILDINGS.find((x) => x.id === b.id);
        used += bm?.load || 70;
      }
    }
  }
  return { name: curSec.name, used, cap };
}

function setGhostCatalogItem(catalogId) {
  state.selectedCatalogId = catalogId;
  if (ghostGroup) {
    scene.remove(ghostGroup);
    ghostGroup = null;
  }
  if (!catalogId) {
    if (ghostRing) ghostRing.visible = false;
    renderCatalogCards();
    return;
  }
  const cat = getCatalogItem(catalogId);
  if (!cat) return;
  if (cat.requiresInspo && !state.craftedFurnitureIds.includes(cat.id)) {
    showToast('💡 먼저 [📱 스타폰 → Inspo 제작]에서 이 레시피 카드를 제작해 해금해 주세요!');
    state.selectedCatalogId = null;
    return;
  }
  ghostGroup = buildFurnitureMesh(cat);
  ghostGroup.traverse((ch) => {
    if (ch.isMesh) {
      ch.material = ch.material.clone();
      ch.material.transparent = true;
      ch.material.opacity = 0.64;
      ch.castShadow = false;
    }
  });
  scene.add(ghostGroup);
  renderCatalogCards();
}

function computePlacementSnap() {
  if (!state.decorateMode || !state.selectedCatalogId || !ghostGroup) {
    if (ghostGroup) ghostGroup.visible = false;
    if (ghostRing) ghostRing.visible = false;
    currentSnapPose = null;
    return;
  }
  const cat = getCatalogItem(state.selectedCatalogId);
  if (!cat) return;

  const ndc = usePointerRay ? pointerNdc : centerNdc;
  raycaster.setFromCamera(ndc, camera);

  const floors = state.currentZone === 'indoor' ? (indoorRefs?.placementTargets.floors || []) : (planetRefs?.floorMeshes || []);
  const walls = state.currentZone === 'indoor' ? (indoorRefs?.placementTargets.walls || []) : [];
  const ceilings = state.currentZone === 'indoor' ? (indoorRefs?.placementTargets.ceilings || []) : [];

  if (cat.mountType === 'wall') {
    if (walls.length > 0) {
      const hits = raycaster.intersectObjects(walls, false);
      if (hits.length > 0 && hits[0].distance < 120) {
        const hit = hits[0];
        const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize();
        if (Math.abs(normal.y) < 0.4) {
          const pos = hit.point.clone().addScaledVector(normal, 0.04);
          const rotY = Math.atan2(normal.x, normal.z);
          ghostGroup.visible = true;
          ghostGroup.position.copy(pos);
          ghostGroup.rotation.set(0, rotY, 0);
          ghostRing.visible = false;
          currentSnapPose = { pos: [pos.x, pos.y, pos.z], rotY };
          return;
        }
      }
    }
    ghostGroup.visible = false;
    currentSnapPose = null;
    return;
  }

  if (cat.mountType === 'ceiling' && ceilings.length > 0) {
    const cHits = raycaster.intersectObjects(ceilings, false);
    if (cHits.length > 0) {
      const p = cHits[0].point.clone();
      p.y -= 0.05;
      ghostGroup.visible = true;
      ghostGroup.position.copy(p);
      ghostGroup.rotation.set(0, state.previewRotY, 0);
      currentSnapPose = { pos: [p.x, p.y, p.z], rotY: state.previewRotY };
      return;
    }
  }

  if (cat.mountType === 'clutter') {
    const surfParents = Array.from(placedMeshes.values()).filter((g) => g.userData.topSurfaceY);
    if (surfParents.length > 0) {
      const sHits = raycaster.intersectObjects(surfParents, true);
      if (sHits.length > 0 && sHits[0].distance < 120) {
        let topGrp = sHits[0].object;
        while (topGrp.parent && !topGrp.userData.placedUid) topGrp = topGrp.parent;
        if (topGrp.userData.topSurfaceY) {
          const p = sHits[0].point.clone();
          p.y = topGrp.position.y + topGrp.userData.topSurfaceY;
          ghostGroup.visible = true;
          ghostGroup.position.copy(p);
          ghostGroup.rotation.set(0, state.previewRotY, 0);
          ghostRing.visible = true;
          ghostRing.position.set(p.x, p.y + 0.02, p.z);
          currentSnapPose = { pos: [p.x, p.y, p.z], rotY: state.previewRotY };
          return;
        }
      }
    }
  }

  const fHits = raycaster.intersectObjects(floors, false);
  if (fHits.length > 0 && fHits[0].distance < 120) {
    const p = fHits[0].point.clone();
    if (cat.mountType === 'rug') p.y += 0.01;
    const blocked = isPlacementBlocked(p.x, p.y, p.z, cat, movingOriginBackup?.uid);
    ghostGroup.visible = true;
    ghostGroup.position.copy(p);
    ghostGroup.rotation.set(0, state.previewRotY, 0);
    ghostRing.visible = true;
    ghostRing.material.color.setHex(blocked ? 0xFF5964 : 0x6EE07A);
    ghostRing.position.set(p.x, p.y + 0.03, p.z);
    currentSnapPose = { pos: [p.x, p.y, p.z], rotY: state.previewRotY, blocked };
  } else {
    ghostGroup.visible = false;
    ghostRing.visible = false;
    currentSnapPose = null;
  }
}

function placeCurrentGhost() {
  if (!state.selectedCatalogId || !currentSnapPose) return;
  if (currentSnapPose.blocked) {
    showToast('🚫 기존 건물·조형물·텃밭·물길과 겹쳐 배치할 수 없어요!');
    return;
  }
  const cat = getCatalogItem(state.selectedCatalogId);
  if (!cat) return;

  const { used, cap } = computeCurrentSectorLoad();
  if (used + (cat.load || 20) > cap) {
    showToast('⚠️ 이 구역의 Area Load 한도가 가득 찼어요! 루카 나무를 성장시키면 한도가 늘어나요.');
    return;
  }
  let chosenEdition = movingOriginBackup?.edition || null;
  if (!movingOriginBackup) {
    if (state.coins < cat.price) {
      showToast(`🌰 코인 부족 (${cat.price})`);
      return;
    }
    if (cat.materials && !systems.hasMaterials(cat.materials)) {
      showToast(systems.formatMissingToast(cat.materials));
      return;
    }
    if (state.selectedInfuseMineral) {
      const edMeta = RARE_MINERAL_EDITIONS.find((e) => e.mineralId === state.selectedInfuseMineral);
      if (edMeta && (state.inventory[edMeta.mineralId] || 0) >= 1) {
        state.inventory[edMeta.mineralId]--;
        chosenEdition = edMeta.editionId;
      }
    }
    state.coins -= cat.price;
    if (cat.materials) systems.consumeMaterials(cat.materials);
  }

  const entry = {
    uid: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    catalogId: cat.id,
    pos: [...currentSnapPose.pos],
    rotY: currentSnapPose.rotY,
    lightOn: true,
    blindOpen: true,
    edition: chosenEdition
  };
  getActivePlacedArray().push(entry);
  const mesh = mountPlacedEntry(entry);
  if (mesh) spawnBurst(mesh.position, '#A8E66E');

  if (movingOriginBackup) {
    movingOriginBackup = null;
    setGhostCatalogItem(null);
    showToast(`✨ '${cat.name}' 자리 이동 완료!`);
  } else {
    systems.grantLucaEnergy(6, `'${cat.name}' 배치 완료! (인기 +${cat.popularityPct}%)`);
    renderCatalogCards();
  }
  updateHUD();
  saveState();
}

function getAimedObject(maxDist = 90) {
  raycaster.setFromCamera(pointerNdc, camera);
  if (!worldGroup) return null;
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

// ==================== 근접 대화/포즈 12° 클로즈업 카메라 & 8방향 원형 도구 링 ====================
function enterCloseupCamera(npcEntity, message) {
  camRig.mode = 'closeup';
  camRig.closeupTarget = npcEntity || null;
  let desiredYaw = player.facingYaw + 0.28;
  if (npcEntity) {
    const dx = npcEntity.pos.x - player.pos.x;
    const dz = npcEntity.pos.z - player.pos.z;
    player.facingYaw = Math.atan2(dx, dz);
    npcEntity.dirYaw = Math.atan2(-dx, -dz);
    desiredYaw = player.facingYaw + 0.55;
  } else {
    player.emoteTimer = 2.8;
    player.emoteType = 'cheer';
  }
  // 건물 벽에 가려지지 않는 개방된 하늘 시야각 자동 선택
  const bObs = getWorldObstacleColliders(null, false, false).filter((o) => o.kind === 'building');
  for (const offset of [0, 0.7, -0.7, 1.5, -1.5, Math.PI]) {
    const testYaw = desiredYaw + offset;
    const cx = player.pos.x + Math.sin(testYaw) * 3.8;
    const cz = player.pos.z + Math.cos(testYaw) * 3.8;
    const blocked = bObs.some((o) => Math.abs(cx - o.x) < (o.rx || 1.9) + 0.6 && Math.abs(cz - o.z) < (o.rz || 1.6) + 0.6);
    if (!blocked) {
      desiredYaw = testYaw;
      break;
    }
  }
  camRig.targetYaw = desiredYaw;
  camRig.targetPitchDeg = 12.5;
  camRig.targetDist = 4.2;

  const bar = document.getElementById('pp-closeup-bar');
  const txt = document.getElementById('pp-closeup-text');
  const giftBtn = document.getElementById('pp-btn-closeup-gift');
  if (txt) txt.textContent = message || '오늘도 햇살 가득한 쁘띠 플래닛이에요! ✨';
  if (giftBtn) giftBtn.style.display = npcEntity ? 'inline-flex' : 'none';
  bar?.classList.remove('hidden');
}

function exitCloseupCamera() {
  if (camRig.mode !== 'closeup') return;
  camRig.mode = 'follow';
  camRig.closeupTarget = null;
  camRig.targetPitchDeg = 24.0;
  camRig.targetDist = 7.5;
  document.getElementById('pp-closeup-bar')?.classList.add('hidden');
}

function openRadialWheel() {
  if (state.decorateMode || state.planetMakerMode) return;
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
    btn.title = unlocked ? `${tMeta?.name} (${tMeta?.sub})` : (tMeta?.unlockHint || '🔒 퀘스트 클리어 시 해금');

    const lockEl = btn.querySelector('.pp-rs-lock');
    if (lockEl) lockEl.classList.toggle('hidden', unlocked);

    const thumbEl = btn.querySelector('.pp-rs-thumb');
    const icoEl = btn.querySelector('.pp-rs-ico');
    const url = getTool3DThumb(tid);
    if (thumbEl && url) {
      thumbEl.src = url;
      thumbEl.style.display = 'block';
      if (icoEl) icoEl.style.display = 'none';
    }
  });

  const pill = document.getElementById('pp-radial-center-pill');
  if (pill) pill.textContent = `${tool.icon} ${tool.name} · ${tool.sub}`;

  const mainThumb = document.getElementById('pp-main-action-thumb');
  const mainIco = document.getElementById('pp-main-action-icon');
  const mainLbl = document.getElementById('pp-main-action-label');
  const activeUrl = getTool3DThumb(tool.id);
  if (mainThumb && activeUrl) {
    mainThumb.src = activeUrl;
    mainThumb.style.display = 'block';
    if (mainIco) mainIco.style.display = 'none';
  } else if (mainIco) {
    mainIco.style.display = 'block';
    mainIco.textContent = tool.icon;
  }
  if (mainLbl) mainLbl.textContent = tool.name.replace(/^3D\s+/, '');
}

// ==================== 눈앞 / 타겟 마커(⦿) 단일 상호작용 (퀘스트별 3D 도구 모션 완벽 연동) ====================
function handleContextInteraction(explicitTarget = null) {
  if (!explicitTarget) tickPrompt();
  const target = explicitTarget || currentTargetInfo?.mesh || getAimedObject(7.2);
  if (!target) {
    if (state.activeTool === 'hammer' && isToolUnlocked('hammer')) {
      toggleDecorateMode(true);
    } else {
      triggerPlayerAction('pickup_celebrate', 0.55);
      showToast('근처 나뭇가지·나무·밭·해변 물고기 가까이 다가가면 ⦿ 타겟이 떠요!');
    }
    return;
  }

  // 1) 배치된 가구 상호작용 (+ 희귀 광물 변이 주입 지원!)
  if (target.userData.placedUid) {
    const arr = getActivePlacedArray();
    const entry = arr.find((x) => x.uid === target.userData.placedUid);
    const cat = getCatalogItem(target.userData.catalogId);
    if (!entry || !cat) return;

    if (state.selectedInfuseMineral && (state.inventory[state.selectedInfuseMineral] || 0) >= 1) {
      const edMeta = RARE_MINERAL_EDITIONS.find((e) => e.mineralId === state.selectedInfuseMineral);
      if (edMeta && entry.edition !== edMeta.editionId) {
        state.inventory[edMeta.mineralId]--;
        entry.edition = edMeta.editionId;
        spawnSparkParticles(target.position, edMeta.badgeColor);
        mountPlacedEntry(entry);
        systems.grantLucaEnergy(25, `${edMeta.icon} '${cat.name}'이(가) 【${edMeta.editionName}】으로 변이되었어요!`);
        checkAndTriggerQuestUnlocks();
        saveState();
        return;
      }
    }

    if (cat.interactType === 'toggle_blind' && target.userData.blindSlats) {
      entry.blindOpen = entry.blindOpen === false ? true : false;
      target.userData.blindSlats.forEach((s) => { s.rotation.x = entry.blindOpen ? 0.15 : 1.38; });
      if (target.userData.sunPane) target.userData.sunPane.visible = entry.blindOpen;
      target.userData.lights?.forEach((l) => { l.visible = entry.blindOpen; });
      showToast(entry.blindOpen ? '🪟 원목 블라인드를 열어 따사로운 햇살을 들였어요!' : '🪟 원목 블라인드를 차분하게 내렸어요.');
      saveState();
      return;
    }
    if (cat.interactType === 'toggle_light' && target.userData.lights?.length) {
      entry.lightOn = entry.lightOn === false ? true : false;
      target.userData.lights.forEach((l) => { l.visible = entry.lightOn; });
      showToast(entry.lightOn ? `💡 '${cat.name}' 조명을 켰어요!` : `🌙 '${cat.name}' 조명을 껐어요.`);
      saveState();
      return;
    }
    if (cat.interactType === 'cook') {
      systems.openSubAppModal('stardash');
      return;
    }
    if (cat.interactType === 'wardrobe') {
      openDressupStudio();
      return;
    }
    if (cat.interactType === 'sit') {
      const dir = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), entry.rotY || 0);
      player.pos.set(target.position.x + dir.x * 0.4, target.position.y, target.position.z + dir.z * 0.4);
      player.facingYaw = entry.rotY || 0;
      spawnBurst(target.position, '#FFB6C8');
      state.coins += 20;
      updateHUD();
      showToast(`☁️ '${cat.name}'에 앉아 아늑한 휴식을 즐겼어요! (+🌰20)`);
      return;
    }
    spawnBurst(target.position, '#FFE37A');
    state.coins += 15;
    updateHUD();
    showToast(`✨ ${cat.interactLabel}! (+🌰15)`);
    return;
  }

  // 2) 월드 상호작용 (나뭇가지 / 나무 벌목 / 4단계 집 짓기 / 농사 3단계 루프 / 해변 낚시 / 보석 곡괭이 광맥)
  const kind = target.userData.interactKind;
  if (kind === 'tree_spot') {
    const tr = treeEntities.find((t) => t.id === target.userData.treeId);
    if (tr) harvestTreeEntity(tr);
  } else if (kind === 'build_plot') {
    advanceCottageConstruction();
  } else if (kind === 'exit_house') {
    enterOrExitHouse('planet');
  } else if (kind === 'luca_arbor') {
    systems.openSubAppModal('luca');
  } else if (kind === 'starsea_voyage') {
    systems.openSubAppModal('voyage');
  } else if (kind === 'building') {
    const bId = target.userData.buildingId;
    if (bId === 'player_house' || bId === 'new_cottage_home') enterOrExitHouse('indoor');
    else if (bId === 'omni_gallery') systems.openSubAppModal('gallery');
    else if (bId === 'general_shop') systems.openSubAppModal('stardash');
    else if (bId === 'plaza_hq') systems.openSubAppModal('origin');
    else systems.openSubAppModal('neighbors');
  } else if (kind === 'crop_plot') {
    const plot = state.cropPlots.find((p) => p.id === target.userData.plotId);
    if (!plot) return;
    const plotPos = new THREE.Vector3(plot.x, getTerrainHeightWorld(plot.x, plot.z), plot.z);
    player.facingYaw = Math.atan2(plot.x - player.pos.x, plot.z - player.pos.z);

    if (plot.tilled === false) {
      // Step A: 🚜 3D 삽으로 평평한 땅을 파서 볼록한 3D 밭고랑 생성!
      if (!isToolUnlocked('shovel')) {
        showToast('🔒 [퀘스트 2: 첫 내 집 착공]을 완료해 🚜 3D 삽을 먼저 해금하세요!');
        return;
      }
      if (state.activeTool !== 'shovel') {
        state.activeTool = 'shovel';
        syncRadialWheelUI('shovel');
        refreshAvatarVisuals();
      }
      triggerPlayerAction('shovel_dig', 0.78);
      spawnSoilParticles(plotPos);
      plot.tilled = true;
      systems.addInv('terracotta', 1);
      mountCropPlot(plot);
      showToast('🚜 삽으로 흙을 일궈 볼록한 3D 밭고랑을 만들었어요! 이제 🌱 씨앗을 심어보세요.');
    } else if (!plot.cropId) {
      // Step B: 🌱 3D 씨앗 주머니로 포물선 씨앗 파종 -> 초록 3D 새싹 돋아남!
      if (!isToolUnlocked('seed_bag')) {
        showToast('🔒 [퀘스트 2: 첫 내 집 착공]을 완료해 🌱 3D 씨앗 주머니를 해금하세요!');
        return;
      }
      if (state.activeTool !== 'seed_bag') {
        state.activeTool = 'seed_bag';
        syncRadialWheelUI('seed_bag');
        refreshAvatarVisuals();
      }
      const seedCfg = CROPS_CATALOG.find((c) => c.id === state.selectedSeedId) || CROPS_CATALOG[0];
      triggerPlayerAction('seed_scatter', 0.82);
      spawnSeedArcParticles(player.pos, plotPos);
      plot.cropId = seedCfg.id;
      plot.stage = 0;
      plot.watered = false;
      plot.quality = 2;
      mountCropPlot(plot);
      showToast(`🌱 포물선으로 ${seedCfg.name} 씨앗 파종! 이제 💧 물뿌리개로 물을 주세요.`);
    } else if (plot.stage >= 2) {
      // Step D: ✋ 맨손으로 무릎·허리 숙여 "영차!" 뽑아 머리 위로 높이 들어 자랑하기!
      if (state.activeTool !== 'hand') {
        state.activeTool = 'hand';
        syncRadialWheelUI('hand');
        refreshAvatarVisuals();
      }
      harvestSinglePlot(plot, false);
    } else {
      // Step C: 💧 3D 물뿌리개로 45도 기울여 물방울 줄기 분사 -> 촉촉한 젖은 흙 반사 & 3D 작물 성장!
      if (!isToolUnlocked('watering')) {
        showToast('🔒 [퀘스트 2: 첫 내 집 착공]을 완료해 💧 3D 물뿌리개를 해금하세요!');
        return;
      }
      if (state.activeTool !== 'watering') {
        state.activeTool = 'watering';
        syncRadialWheelUI('watering');
        refreshAvatarVisuals();
      }
      triggerPlayerAction('water_pour', 0.90);
      spawnWaterStreamParticles(player.pos, plotPos);
      plot.watered = true;
      plot.stage = 2;
      systems.addInv('dew_drop', 1);
      mountCropPlot(plot);
      showToast('💧 반짝이는 물줄기로 밭이 촉촉해지며 3D 작물이 탐스럽게 다 자랐어요! ✨');
    }
    renderCatalogCards();
    updateHUD();
    saveState();
  } else if (kind === 'twig_spot' || kind === 'mineral_vein' || kind === 'star_ore' || kind === 'drift_star' || kind === 'forage_spot' || kind === 'mineral_spot' || kind === 'beach_shell') {
    const idx = resourceNodes.findIndex((n) => n.id === target.userData.nodeId);
    if (idx !== -1) collectResourceNode(resourceNodes[idx], idx, false);
  } else if (kind === 'fish_spot') {
    if (!isToolUnlocked('rod')) {
      showToast('🔒 해변 물고기를 낚으려면 [퀘스트 3: 풍요로운 첫 수확]을 완료해 🎣 3D 낚싯대를 해금하세요!');
      return;
    }
    if (state.activeTool !== 'rod') {
      state.activeTool = 'rod';
      syncRadialWheelUI('rod');
      refreshAvatarVisuals();
    }
    player.facingYaw = Math.atan2(target.position.x - player.pos.x, target.position.z - player.pos.z);
    triggerPlayerAction('rod_fish', 1.05);
    const pool = ['fish_cloud_carp', 'fish_star_koi', 'fish_udon_puffer', 'fish_coral_clown'];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const fishNames = { fish_cloud_carp: '구름붕어', fish_star_koi: '별빛비단잉어', fish_udon_puffer: '우동복어', fish_coral_clown: '산호 흰동가리' };
    systems.addInv(pick, 1);
    systems.addInv('star_shell', 2);
    systems.addInv('dew_drop', 1);
    state.coins += 65;
    state.gatherStats = state.gatherStats || { twigs: 0, trees: 0, crops: 0, fish: 0, minerals: 0, stack: 0 };
    state.gatherStats.fish = (state.gatherStats.fish || 0) + 1;
    bumpGatherStack(2);

    // 3D 물고기(fish.glb)가 수면 위로 챔질되어 튀어 오르는 연출!
    spawnWaterStreamParticles(target.position, player.pos);
    const glbF = instantiateGLB('fish', 0.9);
    if (glbF) {
      const fDrop = glbF.wrapper;
      fDrop.position.set(target.position.x, target.position.y + 0.5, target.position.z);
      scene.add(fDrop);
      poppingDrops.push({
        mesh: fDrop,
        vx: (player.pos.x - target.position.x) * 0.9,
        vy: 4.2,
        vz: (player.pos.z - target.position.z) * 0.9,
        age: 0,
        maxAge: 1.05
      });
    } else {
      spawnPoppingDrop(target.position, '#56C8F2', false);
    }

    renderCatalogCards();
    systems.grantLucaEnergy(18, `🎣 챔질 성공! [${fishNames[pick]}] 포획! (+🌰65 · 🐚+2)`);
    checkAndTriggerQuestUnlocks();
  } else if (kind === 'bug_spot') {
    if (!isToolUnlocked('net')) {
      showToast('🔒 곤충을 채집하려면 [퀘스트 3: 풍요로운 첫 수확]을 완료해 🦋 3D 잠자리채를 해금하세요!');
      return;
    }
    if (state.activeTool !== 'net') {
      state.activeTool = 'net';
      syncRadialWheelUI('net');
      refreshAvatarVisuals();
    }
    triggerPlayerAction('net_swing', 0.68);
    const idx = bugEntities.findIndex((b) => b.id === target.userData.bugId);
    if (idx !== -1) {
      const b = bugEntities[idx];
      systems.addInv(b.speciesId, 1);
      systems.addInv('silk_ribbon', 1);
      systems.addInv('lavender', 1);
      bumpGatherStack(2);
      spawnBurst(b.mesh.position, '#E5FF8A');
      worldGroup.remove(b.mesh);
      bugEntities.splice(idx, 1);
      renderCatalogCards();
      systems.grantLucaEnergy(15, '🦋 잠자리채 스윙 성공! 🎀+1 · 🪻+1');
    }
  } else if (kind === 'neighbor') {
    const nb = neighborEntities.find((n) => n.id === target.userData.neighborId);
    if (nb) {
      enterCloseupCamera(nb, `${nb.data.name}: "${nb.data.greet}"`);
    } else {
      systems.openSubAppModal('neighbors');
    }
  }
}

// ==================== 스탯 & HUD & 카탈로그 ====================
function computeDecorStats() {
  let pop = state.starDashBonusPop || 0;
  let inc = 0;
  const counts = { forest: 0, tea: 0, cloud: 0 };
  const allPlaced = [...state.planetPlaced, ...state.indoorPlaced];

  const houseEd = RARE_MINERAL_EDITIONS.find((e) => e.editionId === state.cottageBuild?.infusedMineral);
  const houseMult = houseEd ? houseEd.bonusMult : 1.0;

  for (const b of state.buildings) {
    const bm = PLANET_BUILDINGS.find((x) => x.id === b.id);
    if (!bm) continue;
    if (bm.unlockedByNeighbor && !state.invitedNeighbors.includes(bm.unlockedByNeighbor)) continue;
    const lv = (state.buildingLevels && state.buildingLevels[b.id]) || 1;
    const edMult = b.id === 'player_house' ? houseMult : 1.0;
    pop += Math.round((bm.basePop || 60) * 0.45 * (1 + (lv - 1) * 0.35) * edMult);
    inc += Math.round((bm.baseInc || 50) * 0.45 * (1 + (lv - 1) * 0.35) * edMult);
  }
  if (state.builtNewCottage) {
    pop += Math.round(80 * houseMult);
    inc += Math.round(75 * houseMult);
  }

  for (const it of allPlaced) {
    const cat = getCatalogItem(it.catalogId);
    if (!cat) continue;
    const itemEd = RARE_MINERAL_EDITIONS.find((e) => e.editionId === it.edition);
    const mult = itemEd ? itemEd.bonusMult : 1.0;
    pop += Math.round(cat.popularityPct * mult);
    inc += Math.round(cat.incomePct * mult);
    if (cat.theme && counts[cat.theme] !== undefined) counts[cat.theme]++;
  }

  const activeSynergies = [];
  for (const syn of SYNERGY_SETS) {
    if ((counts[syn.requiredTheme] || 0) >= syn.minCount) {
      pop += syn.bonusPop;
      inc += syn.bonusInc;
      activeSynergies.push(syn);
    }
  }
  if (state.planetOrigin === 'sakura') pop = Math.round(pop * 1.2);
  if (state.lucaLevel >= 5) pop += 50;
  return { pop, inc, activeSynergies };
}

function getActiveTrackedMission() {
  const pinned = PLANET_MISSIONS.find((m) => m.id === state.pinnedMissionId);
  if (pinned && !pinned.check(state)) return pinned;
  const firstOpen = PLANET_MISSIONS.find((m) => !m.check(state));
  return firstOpen || PLANET_MISSIONS[PLANET_MISSIONS.length - 1];
}

function updateHUD() {
  const { pop, inc, activeSynergies } = computeDecorStats();
  const originCfg = PLANET_ORIGINS.find((o) => o.id === state.planetOrigin) || PLANET_ORIGINS[0];

  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt('pp-zone-label', state.currentZone === 'indoor' ? `🏡 ${SPACE_STAGES.find((s) => s.id === state.stageId)?.name}` : originCfg.name);
  setTxt('pp-coin-val', Math.floor(state.coins).toLocaleString('ko-KR'));
  setTxt('pp-luca-lv', state.lucaLevel);
  setTxt('pp-luca-val', state.lucaEnergy);
  setTxt('pp-gem-val', (state.inventory.star_ore || 0) + (state.inventory.drift_star || 0));
  setTxt('pp-mat-val', systems ? systems.getTotalMaterialCount() : 0);
  setTxt('pp-gather-stack-num', String(state.gatherStats?.stack || 0));
  setTxt('pp-pop-val', `+${pop}%`);
  setTxt('pp-inc-val', `+${inc}%`);

  const mission = getActiveTrackedMission();
  if (mission) {
    const status = mission.check(state) ? '완료! (클릭해 수령)' : mission.progressText(state);
    setTxt('pp-mission-tracker-txt', `${mission.title} · ${status}`);
  }

  const loadInfo = computeCurrentSectorLoad();
  setTxt('pp-sector-name', loadInfo.name);
  setTxt('pp-load-text', `${loadInfo.used}/${loadInfo.cap}`);
  const fillEl = document.getElementById('pp-load-fill');
  if (fillEl) fillEl.style.width = `${Math.min(100, Math.round((loadInfo.used / loadInfo.cap) * 100))}%`;

  const synStrip = document.getElementById('pp-synergy-strip');
  if (synStrip) {
    synStrip.innerHTML = activeSynergies
      .map((s) => `<span class="pp-synergy-badge">${s.name} (인기+${s.bonusPop}% · 수입+${s.bonusInc}%)</span>`)
      .join('');
  }
}

const MOUNT_LABELS = { floor: '바닥 가구', rug: '러그', clutter: '요리·소품', wall: '벽·블라인드', ceiling: '천장 조명', outdoor: '행성·정원' };

function renderCategoryTabs() {
  const wrap = document.getElementById('pp-cat-tabs');
  if (!wrap) return;
  wrap.innerHTML = ITEM_CATEGORIES.map((c) => `
    <button class="pp-cat-tab ${state.selectedCategory === c.id ? 'active' : ''}" data-cat="${c.id}">
      ${c.icon} ${c.label}
    </button>
  `).join('');
  wrap.querySelectorAll('.pp-cat-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedCategory = btn.dataset.cat;
      renderCategoryTabs();
      renderCatalogCards();
    });
  });
}

function renderCatalogCards() {
  const listEl = document.getElementById('pp-card-list');
  if (!listEl) return;
  const filtered = FURNITURE_CATALOG.filter((it) => state.selectedCategory === 'all' || it.category === state.selectedCategory);

  const mineralBannerHtml = `
    <div style="background:linear-gradient(135deg,#F0F7FF,#FFF7EA); border:2px solid #C9DBEE; border-radius:14px; padding:7px 9px; margin-bottom:6px;">
      <div style="font-size:11px; font-weight:900; color:#364F66; margin-bottom:4px;">💎 가구 제작·터치 시 희귀 광물 변이 선택</div>
      <div style="display:flex; gap:4px; flex-wrap:wrap;">
        <button type="button" class="pp-btn ${!state.selectedInfuseMineral ? 'pp-btn-sage' : ''}" data-sel-min="" style="padding:2px 7px; font-size:10px;">일반</button>
        ${RARE_MINERAL_EDITIONS.map((ed) => `
          <button type="button" class="pp-btn ${state.selectedInfuseMineral === ed.mineralId ? 'pp-btn-butter' : ''}" data-sel-min="${ed.mineralId}" style="padding:2px 7px; font-size:10px;">
            ${ed.icon} ${ed.mineralName.split(' ')[0]}(${state.inventory[ed.mineralId] || 0})
          </button>
        `).join('')}
      </div>
    </div>
  `;

  listEl.innerHTML = mineralBannerHtml + filtered.map((it) => {
    const selected = state.selectedCatalogId === it.id;
    const locked = it.requiresInspo && !state.craftedFurnitureIds.includes(it.id);
    const fb = it.fallbackIcon ? `onerror="this.onerror=null;this.src='${it.fallbackIcon}';"` : '';
    return `
      <div class="pp-udon-item-card ${selected ? 'selected' : ''} ${locked ? 'locked' : ''}" data-item-id="${it.id}">
        <div class="pp-card-thumb-box">
          <img src="${it.icon}" alt="${it.name}" ${fb} />
          <span class="pp-mount-tag">${MOUNT_LABELS[it.mountType] || '자유배치'}</span>
        </div>
        <div class="pp-card-info">
          <div class="pp-udon-item-title">${it.name}</div>
          <div class="pp-udon-stat-line pop">♥ <strong>+${it.popularityPct}%</strong> · 💰 <strong>+${it.incomePct}%</strong></div>
          ${!locked && systems ? systems.renderMatChipsHtml(it.materials) : ''}
          <div class="pp-card-price-row">
            <span class="pp-price-pill">${locked ? '💡 제작 필요' : `<img src="./assets/ui/cut_coin_badge.png" alt="" style="width:14px;height:14px;vertical-align:-2px;" /> ${it.price}`}</span>
            <span style="font-size:10.5px; color:#8A6B4F;">${selected ? '배치 중 ✨' : locked ? '잠김' : (systems && !systems.hasMaterials(it.materials || {}) ? '재료부족' : '선택')}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  listEl.querySelectorAll('[data-sel-min]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.selectedInfuseMineral = btn.dataset.selMin || null;
      if (state.selectedCatalogId) setGhostCatalogItem(state.selectedCatalogId);
      else renderCatalogCards();
    });
  });

  listEl.querySelectorAll('.pp-udon-item-card').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.dataset.itemId;
      movingOriginBackup = null;
      setGhostCatalogItem(state.selectedCatalogId === id ? null : id);
    });
  });
}

function toggleDecorateMode(force) {
  state.decorateMode = typeof force === 'boolean' ? force : !state.decorateMode;
  if (state.decorateMode && state.planetMakerMode) {
    state.planetMakerMode = false;
    document.body.classList.remove('pp-maker-open');
  }
  document.body.classList.toggle('pp-decorate-open', state.decorateMode);
  if (indoorRefs?.floorGrid) {
    indoorRefs.floorGrid.visible = Boolean(state.decorateMode);
  }
  syncStudioBar();
  syncViewToggleBtn();
  refreshAvatarVisuals();
  if (!state.decorateMode) setGhostCatalogItem(null);
  else if (!state.selectedCatalogId) setGhostCatalogItem(state.currentZone === 'indoor' ? 'forest_sofa' : 'pastel_flower_planter');
}

function openModal(id) {
  if (document.pointerLockElement) document.exitPointerLock();
  if (id === 'pp-modal-avatar') {
    openDressupStudio();
    return;
  }
  if (id === 'pp-modal-phone') systems.renderPhoneHome();
  if (id === 'pp-modal-presets') systems.renderPresetsModal();
  if (id === 'pp-modal-expand') systems.renderExpandModal();
  document.getElementById(id)?.classList.remove('hidden');
}

function closeModal(id) {
  if (id === 'pp-modal-avatar') {
    closeDressupStudio();
    return;
  }
  document.getElementById(id)?.classList.add('hidden');
}

// ==================== STEP 6: 『쁘띠 플래닛』 풀 3D 정면 클로즈업 코디 & 투톤 염색 스튜디오 ====================
const STUDIO_CAM_PRESETS = {
  face: { camY: 1.24, lookY: 1.18, dist: 2.35 },
  upper: { camY: 1.02, lookY: 0.94, dist: 2.75 },
  body: { camY: 0.92, lookY: 0.84, dist: 3.78 },
  lower: { camY: 0.68, lookY: 0.58, dist: 2.85 },
  feet: { camY: 0.48, lookY: 0.30, dist: 2.35 },
  full: { camY: 0.92, lookY: 0.84, dist: 3.82 }
};

function ensureDressupStudio() {
  if (dressupStudio) return dressupStudio;
  const canvas = document.getElementById('pp-dressup-canvas');
  if (!canvas) return null;

  const vp = getLogicalViewport();
  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, vp.width / Math.max(1, vp.height), 0.1, 30);
  cam.position.set(0, 1.24, 2.35);
  cam.lookAt(0, 1.18, 0);

  const ren = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  ren.setSize(vp.width, vp.height);
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.04;
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = THREE.PCFSoftShadowMap;

  // 스튜디오 3점 소프트 뷰티 조명 (정면 얼굴·눈동자 반짝임 + 은은한 파스텔 림라이트)
  sc.add(new THREE.AmbientLight(0xFFF9F2, 0.42));
  const key = new THREE.DirectionalLight(0xFFF6E8, 2.05);
  key.position.set(2.2, 3.6, 3.8);
  key.castShadow = true;
  sc.add(key);
  const fill = new THREE.HemisphereLight(0xE8F3FF, 0x5C7870, 0.72);
  sc.add(fill);
  const rim = new THREE.DirectionalLight(0xB8E2FF, 1.05);
  rim.position.set(-2.5, 2.2, -2.8);
  sc.add(rim);

  // 귀여운 원형 파스텔 스튜디오 포디움 단상
  const podiumGrp = new THREE.Group();
  const podTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.74, 0.08, 40),
    new THREE.MeshStandardMaterial({ color: '#FFFBF4', roughness: 0.45, metalness: 0.05 })
  );
  podTop.position.y = -0.04;
  podTop.receiveShadow = true;
  const podRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.70, 0.022, 12, 48),
    new THREE.MeshStandardMaterial({ color: '#F0CA78', roughness: 0.25, metalness: 0.55 })
  );
  podRim.rotation.x = Math.PI / 2;
  podRim.position.y = -0.005;
  podiumGrp.add(podTop, podRim);
  sc.add(podiumGrp);

  state.avatar = normalizeAvatarState(state.avatar);
  const mesh = buildPetitPlanetStylizedAvatar(state.avatar, 1.0, false);
  mesh.rotation.y = 0; // 정면(+Z)을 정확히 응시!
  sc.add(mesh);

  dressupStudio = {
    open: false,
    scene: sc,
    camera: cam,
    renderer: ren,
    mesh,
    activeCat: 'hair',
    dyeSlot: 0, // 0: 🎨 1 메인 컬러, 1: 🎨 2 투톤 그라데이션
    yaw: 0,
    targetYaw: 0,
    dragging: false,
    lastX: 0,
    waveTimer: 0.9,
    camCur: { camY: 1.24, lookY: 1.18, dist: 2.35 },
    camGoal: { ...STUDIO_CAM_PRESETS.face }
  };

  // 마우스/터치 드래그 360도 캐릭터 회전 바인딩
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
  const endDrag = () => { dressupStudio.dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  document.getElementById('pp-du-tab-c1')?.addEventListener('click', () => {
    dressupStudio.dyeSlot = 0;
    renderDressupStudioUI();
  });
  document.getElementById('pp-du-tab-c2')?.addEventListener('click', () => {
    dressupStudio.dyeSlot = 1;
    renderDressupStudioUI();
  });
  document.getElementById('pp-du-btn-wave')?.addEventListener('click', () => {
    dressupStudio.waveTimer = 1.6;
  });
  document.getElementById('pp-du-btn-front')?.addEventListener('click', () => {
    dressupStudio.targetYaw = 0;
    dressupStudio.waveTimer = 1.0;
  });
  document.getElementById('pp-du-btn-done')?.addEventListener('click', () => {
    closeDressupStudio();
    showToast('✨ 새 투톤 코디가 캐릭터에 적용되었어요!');
  });

  return dressupStudio;
}

function renderDressupStudioUI() {
  const st = ensureDressupStudio();
  if (!st) return;
  ensure3DThumbnailsGenerated();
  state.avatar = normalizeAvatarState(state.avatar);

  const catObj = DRESSUP_CATEGORIES.find((c) => c.id === st.activeCat) || DRESSUP_CATEGORIES[0];
  st.camGoal = { ...(STUDIO_CAM_PRESETS[catObj.camPreset] || STUDIO_CAM_PRESETS.full) };

  // 1) 상단 8대 부위 다크 캡슐 탭
  const catBar = document.getElementById('pp-du-cat-bar');
  if (catBar) {
    catBar.innerHTML = DRESSUP_CATEGORIES.map((c) => `
      <button type="button" class="pp-du-cat-btn ${c.id === st.activeCat ? 'active' : ''}" data-du-cat="${c.id}" title="${c.label}">
        <span>${c.icon}</span><span class="pp-du-cat-lbl">${c.label}</span>
      </button>
    `).join('');
    catBar.querySelectorAll('[data-du-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.activeCat = btn.dataset.duCat;
        const nextCat = DRESSUP_CATEGORIES.find((x) => x.id === st.activeCat);
        if (st.activeCat === 'acc') st.targetYaw = 0.25;
        else st.targetYaw = 0;
        if (nextCat) st.camGoal = { ...(STUDIO_CAM_PRESETS[nextCat.camPreset] || STUDIO_CAM_PRESETS.full) };
        renderDressupStudioUI();
      });
    });
  }

  // 2) 좌측 3열 3D 비주얼 파츠 썸네일 그리드 (선택 시 노란 체크 ✔ 배지!)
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
        <button type="button" class="pp-du-part-card ${isSel ? 'selected' : ''}" data-du-part="${p.id}" title="${p.name}">
          ${isSel ? '<span class="pp-du-check">✔</span>' : ''}
          ${thumbUrl ? `<img src="${thumbUrl}" alt="${p.name}" />` : `<span style="font-size:26px;margin:auto;">${catObj.icon}</span>`}
          <span class="pp-du-part-lbl">${p.name}</span>
        </button>
      `;
    }).join('');

    gridEl.querySelectorAll('[data-du-part]').forEach((card) => {
      card.addEventListener('click', () => {
        const pickedId = card.dataset.duPart;
        state.avatar.parts[st.activeCat] = pickedId;
        // 상의나 하의를 고르면 원피스 자동 해제하여 상·하의가 즉시 보이게 처리!
        if ((st.activeCat === 'top' || st.activeCat === 'bottom') && state.avatar.parts.dress !== 'none') {
          state.avatar.parts.dress = 'none';
        }
        if (st.activeCat === 'acc' && (pickedId === 'star_backpack' || pickedId === 'fairy_wings')) {
          st.targetYaw = Math.PI * 0.72;
        } else if (st.activeCat === 'acc') {
          st.targetYaw = 0;
        }
        st.waveTimer = 0.85;
        refreshAvatarVisuals();
        renderDressupStudioUI();
        saveState();
      });
    });
  }

  // 3) 우측 투톤 옴브레 염색 팔레트 (🎨 1 메인 / 🎨 2 투톤 그라데이션)
  const [c1, c2] = state.avatar.dyes[st.activeCat] || ['#74A892', '#FFF6E6'];
  const tab1 = document.getElementById('pp-du-tab-c1');
  const tab2 = document.getElementById('pp-du-tab-c2');
  const dot1 = document.getElementById('pp-du-dot-c1');
  const dot2 = document.getElementById('pp-du-dot-c2');
  const ombreBar = document.getElementById('pp-du-ombre-bar');
  tab1?.classList.toggle('active', st.dyeSlot === 0);
  tab2?.classList.toggle('active', st.dyeSlot === 1);
  if (dot1) dot1.style.background = c1;
  if (dot2) dot2.style.background = c2;
  if (ombreBar) ombreBar.style.background = `linear-gradient(90deg, ${c1} 0%, ${c2} 100%)`;

  const activeHex = (st.dyeSlot === 0 ? c1 : c2).toUpperCase();
  const swGrid = document.getElementById('pp-du-swatch-grid');
  if (swGrid) {
    swGrid.innerHTML = DRESSUP_PALETTE.map((sw) => `
      <button type="button" class="pp-du-swatch ${sw.hex.toUpperCase() === activeHex ? 'active' : ''}"
        style="background:${sw.hex};" data-du-hex="${sw.hex}" title="${sw.name}"></button>
    `).join('');
    swGrid.querySelectorAll('[data-du-hex]').forEach((swBtn) => {
      swBtn.addEventListener('click', () => {
        const hex = swBtn.dataset.duHex;
        if (!state.avatar.dyes[st.activeCat]) state.avatar.dyes[st.activeCat] = ['#74A892', '#FFF6E6'];
        state.avatar.dyes[st.activeCat][st.dyeSlot] = hex;
        refreshAvatarVisuals();
        renderDressupStudioUI();
        saveState();
      });
    });
  }
}

function openDressupStudio() {
  const studioEl = document.getElementById('pp-dressup-studio');
  if (!studioEl) return;
  const st = ensureDressupStudio();
  if (!st) return;
  st.open = true;
  st.targetYaw = 0;
  st.yaw = 0;
  st.waveTimer = 1.1;
  const vp = getLogicalViewport();
  st.camera.aspect = vp.width / Math.max(1, vp.height);
  st.camera.updateProjectionMatrix();
  st.renderer.setSize(vp.width, vp.height);
  studioEl.classList.remove('hidden');
  refreshAvatarVisuals();
  renderDressupStudioUI();
}

function closeDressupStudio() {
  const studioEl = document.getElementById('pp-dressup-studio');
  if (studioEl) studioEl.classList.add('hidden');
  if (dressupStudio) dressupStudio.open = false;
  refreshAvatarVisuals();
  saveState();
}

// ==================== 이벤트 바인딩 (플로팅 조이스틱 · 우측 드래그 카메라 · 원형 도구 링) ====================
function bindEvents() {
  const wrap = document.getElementById('petit-planet-canvas-wrap');

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') { player.keys.w = true; exitCloseupCamera(); }
    if (k === 's' || e.key === 'ArrowDown') { player.keys.s = true; exitCloseupCamera(); }
    if (k === 'a' || e.key === 'ArrowLeft') { player.keys.a = true; exitCloseupCamera(); }
    if (k === 'd' || e.key === 'ArrowRight') { player.keys.d = true; exitCloseupCamera(); }
    if (e.code === 'Space' && player.onGround) { player.velY = 5.6; player.onGround = false; }
    if (e.code === 'Tab') {
      e.preventDefault();
      if (radialWheelOpen) closeRadialWheel();
      else openRadialWheel();
    }
    if (k === 'escape') {
      closeRadialWheel();
      exitCloseupCamera();
      if (dressupStudio?.open) closeDressupStudio();
    }
    if (k === 'm') togglePlanetMaker();
    if (k === 'p') openModal('pp-modal-phone');
    if (k === 'f') performMultiTileBatchAction();
    if (k === 'e' && !state.decorateMode && !state.planetMakerMode) handleContextInteraction();
    if (k === 'r' && state.decorateMode) state.previewRotY += Math.PI / 2;
    if (k === 'x' && state.decorateMode) removeAimedPlacedItem();
    if (k === 'q') camRig.targetYaw -= 0.35;
    if (k === 'v') {
      state.birdEyeOverride = !state.birdEyeOverride;
      syncViewToggleBtn();
    }
    const toolMap = {
      '1': 'hand',
      '2': 'axe',
      '3': 'hammer',
      '4': 'shovel',
      '5': 'seed_bag',
      '6': 'watering',
      '7': 'rod',
      '8': 'net',
      '9': 'pickaxe'
    };
    if (toolMap[k]) selectQuickTool(toolMap[k], false);
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') player.keys.w = false;
    if (k === 's' || e.key === 'ArrowDown') player.keys.s = false;
    if (k === 'a' || e.key === 'ArrowLeft') player.keys.a = false;
    if (k === 'd' || e.key === 'ArrowRight') player.keys.d = false;
  });

  // 1) 좌측 하단 플로팅 이동 조이스틱 (360° 부드러운 주행 + 세로 강제 회전 좌표 100% 보정!)
  const joyZone = document.getElementById('pp-joystick-zone');
  const joyBase = document.getElementById('pp-joy-base');
  const joyKnob = document.getElementById('pp-joy-knob');
  const resetJoystick = () => {
    joystick.active = false;
    joystick.pointerId = null;
    joystick.vecX = 0;
    joystick.vecY = 0;
    if (joyBase) {
      joyBase.classList.remove('active');
      joyBase.style.left = '22px';
      joyBase.style.top = '';
      joyBase.style.bottom = '14px';
    }
    if (joyKnob) joyKnob.style.transform = 'translate(0px, 0px)';
  };
  if (joyZone && joyBase && joyKnob) {
    joyZone.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      exitCloseupCamera();
      const lp = mapClientToLogical(e.clientX, e.clientY);
      const rect = joyZone.getBoundingClientRect();
      const zOrigin = mapClientToLogical(rect.left, rect.top);
      const localX = THREE.MathUtils.clamp(lp.x - zOrigin.x, 54, Math.max(108, joyZone.offsetWidth) - 54);
      const localY = THREE.MathUtils.clamp(lp.y - zOrigin.y, 54, Math.max(108, joyZone.offsetHeight) - 54);
      joystick.active = true;
      joystick.pointerId = e.pointerId;
      joystick.originX = localX;
      joystick.originY = localY;
      joystick.vecX = 0;
      joystick.vecY = 0;
      joyZone.setPointerCapture?.(e.pointerId);
      joyBase.style.left = `${localX - 54}px`;
      joyBase.style.top = `${localY - 54}px`;
      joyBase.style.bottom = '';
      joyBase.classList.add('active');
      joyKnob.style.transform = 'translate(0px, 0px)';
    });
    joyZone.addEventListener('pointermove', (e) => {
      if (!joystick.active || e.pointerId !== joystick.pointerId) return;
      e.stopPropagation();
      const lp = mapClientToLogical(e.clientX, e.clientY);
      const rect = joyZone.getBoundingClientRect();
      const zOrigin = mapClientToLogical(rect.left, rect.top);
      let dx = (lp.x - zOrigin.x) - joystick.originX;
      let dy = (lp.y - zOrigin.y) - joystick.originY;
      const dist = Math.hypot(dx, dy);
      if (dist > joystick.maxRadius && dist > 0) {
        dx = (dx / dist) * joystick.maxRadius;
        dy = (dy / dist) * joystick.maxRadius;
      }
      joyKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      joystick.vecX = dx / joystick.maxRadius;
      joystick.vecY = dy / joystick.maxRadius;
    });
    joyZone.addEventListener('pointerup', (e) => { if (e.pointerId === joystick.pointerId) resetJoystick(); });
    joyZone.addEventListener('pointercancel', (e) => { if (e.pointerId === joystick.pointerId) resetJoystick(); });
  }

  // 2) 화면 우측/빈 공간 드래그로 캐릭터 중심 부드러운 3인칭 시점 회전 + 짧은 탭 상호작용/이동!
  wrap.addEventListener('pointerdown', (e) => {
    if (e.button === 2 && state.decorateMode) { removeAimedPlacedItem(); return; }
    const lp = mapClientToLogical(e.clientX, e.clientY);
    player.draggingLook = true;
    player.dragPointerId = e.pointerId;
    player.dragMovedPx = 0;
    player.lastPointerX = lp.x;
    player.lastPointerY = lp.y;
  });

  window.addEventListener('pointermove', (e) => {
    const lp = mapClientToLogical(e.clientX, e.clientY);
    pointerNdc.x = (lp.x / Math.max(1, lp.width)) * 2 - 1;
    pointerNdc.y = -(lp.y / Math.max(1, lp.height)) * 2 + 1;
    usePointerRay = true;

    if (player.draggingLook && e.pointerId === player.dragPointerId) {
      const dx = lp.x - player.lastPointerX;
      const dy = lp.y - player.lastPointerY;
      player.dragMovedPx += Math.hypot(dx, dy);
      player.lastPointerX = lp.x;
      player.lastPointerY = lp.y;
      if (player.dragMovedPx > 4) {
        camRig.targetYaw -= dx * 0.0062;
        if (camRig.mode !== 'closeup') {
          camRig.targetPitchDeg = THREE.MathUtils.clamp(camRig.targetPitchDeg + dy * 0.14, 15, 42);
        }
      }
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!player.draggingLook || e.pointerId !== player.dragPointerId) return;
    player.draggingLook = false;
    player.dragPointerId = null;
    if (e.target !== renderer.domElement || player.dragMovedPx >= 7 || e.button !== 0) return;

    if (state.planetMakerMode) {
      applyMakerClick();
    } else if (state.decorateMode) {
      if (state.selectedCatalogId) placeCurrentGhost();
      else {
        const aimed = getAimedObject(90);
        if (aimed?.userData?.placedUid) pickUpPlacedForMove(aimed.userData.placedUid);
      }
    } else {
      const aimed = getAimedObject(90);
      if (aimed) {
        handleContextInteraction(aimed);
      } else {
        exitCloseupCamera();
        const floors = state.currentZone === 'indoor' ? (indoorRefs?.placementTargets.floors || []) : (planetRefs?.floorMeshes || []);
        raycaster.setFromCamera(pointerNdc, camera);
        const fHits = raycaster.intersectObjects(floors, false);
        if (fHits.length > 0) {
          player.walkTarget = fHits[0].point.clone();
          if (walkTargetRing) {
            walkTargetRing.visible = true;
            walkTargetRing.position.set(player.walkTarget.x, player.walkTarget.y + 0.06, player.walkTarget.z);
          }
        }
      }
    }
  });

  wrap.addEventListener('contextmenu', (e) => e.preventDefault());
  wrap.addEventListener('wheel', (e) => {
    if (state.decorateMode && state.selectedCatalogId && e.shiftKey) {
      state.previewRotY += (e.deltaY > 0 ? 1 : -1) * (Math.PI / 2);
    } else {
      const delta = THREE.MathUtils.clamp(e.deltaY * 0.0035, -0.75, 0.75);
      camRig.targetDist = THREE.MathUtils.clamp(camRig.targetDist + delta, 5.6, 12.2);
    }
  }, { passive: true });

  // 3) 우측 하단 크림색 원형 메인 액션 버튼 (짧게 탭: 채집/수확 · 길게 누르기: 8방향 원형 도구 링!)
  const mainBtn = document.getElementById('pp-main-action-btn');
  let mainHoldTimer = null;
  let mainHeldOpened = false;
  if (mainBtn) {
    mainBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      mainHeldOpened = false;
      mainHoldTimer = setTimeout(() => {
        mainHeldOpened = true;
        openRadialWheel();
      }, 260);
    });
    const finishMainBtn = (e, runAction) => {
      e.stopPropagation();
      if (mainHoldTimer) { clearTimeout(mainHoldTimer); mainHoldTimer = null; }
      if (runAction && !mainHeldOpened) {
        handleContextInteraction();
      }
    };
    mainBtn.addEventListener('pointerup', (e) => finishMainBtn(e, true));
    mainBtn.addEventListener('pointercancel', (e) => finishMainBtn(e, false));
  }

  // 4) 8방향 원형 도구 링 슬롯 & 배경 닫기 바인딩
  document.getElementById('pp-btn-radial-toggle')?.addEventListener('click', (e) => {
    e.stopPropagation();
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
      if (t && pill) {
        pill.textContent = isToolUnlocked(t.id) ? `${t.icon} ${t.name} · ${t.sub}` : (t.unlockHint || '🔒 퀘스트 클리어 시 해금');
      }
    });
    slot.addEventListener('click', (e) => {
      e.stopPropagation();
      const tid = slot.dataset.rtool;
      if (!isToolUnlocked(tid)) {
        const t = RADIAL_TOOLS.find((x) => x.id === tid);
        showToast(t?.unlockHint || '🔒 퀘스트를 클리어하면 해금됩니다!');
        return;
      }
      selectQuickTool(tid, false);
      closeRadialWheel();
    });
  });

  // 새 도구 획득 축하 모달 확인 버튼 & 4단계 건축/변이 플로팅 바 바인딩
  document.getElementById('pp-btn-unlock-confirm')?.addEventListener('click', () => {
    document.getElementById('pp-tool-unlock-modal')?.classList.add('hidden');
    if (toolUnlockStage?.equipToolId) {
      selectQuickTool(toolUnlockStage.equipToolId, false);
    }
  });
  document.getElementById('pp-bi-hammer-btn')?.addEventListener('click', () => {
    advanceCottageConstruction();
  });
  document.querySelectorAll('[data-quick-infuse]').forEach((btn) => {
    btn.addEventListener('click', () => {
      infuseHouseWithMineral(btn.dataset.quickInfuse);
    });
  });

  // 5) 노란색 동심원 타겟 마커(⦿) 직접 탭 상호작용
  document.getElementById('pp-target-marker')?.addEventListener('click', (e) => {
    e.stopPropagation();
    handleContextInteraction();
  });

  // 6) 상단 좌측 임무 탭 · 압정 핀 · 추적 라인
  document.getElementById('pp-btn-mission-list')?.addEventListener('click', () => systems.openSubAppModal('missions'));
  document.getElementById('pp-btn-mission-pin')?.addEventListener('click', () => {
    const idx = PLANET_MISSIONS.findIndex((m) => m.id === state.pinnedMissionId);
    const next = PLANET_MISSIONS[(idx + 1) % PLANET_MISSIONS.length];
    state.pinnedMissionId = next.id;
    updateHUD();
    saveState();
    showToast(`📌 추적 임무 변경: ${next.title}`);
  });
  document.getElementById('pp-mission-tracker')?.addEventListener('click', () => {
    const m = getActiveTrackedMission();
    if (m?.check(state)) {
      systems.openSubAppModal('missions');
    } else if (m?.targetHint === 'build_plot' && !state.builtNewCottage) {
      player.walkTarget = new THREE.Vector3(4.2, getTerrainHeightWorld(4.2, 7.4), 7.4);
      showToast('🏡 동남쪽 새 집 부지로 안내해 드릴게요!');
    } else if (m?.targetHint === 'house') {
      enterOrExitHouse('indoor');
    } else if (m?.targetHint === 'fish') {
      player.walkTarget = new THREE.Vector3(-2.0, getTerrainHeightWorld(-2.0, 12.2), 12.2);
      showToast('🐟 남쪽 해변 물고기 스팟으로 안내해 드릴게요!');
    } else {
      systems.openSubAppModal('missions');
    }
  });

  // 7) 상단 우측 골드/오렌지 원형 아이콘 5종 (이벤트 / 별바다 배 / 스타 코브 / 도감 / 가방)
  document.getElementById('pp-top-event')?.addEventListener('click', () => systems.openSubAppModal('events'));
  document.getElementById('pp-top-voyage')?.addEventListener('click', () => systems.openSubAppModal('voyage'));
  document.getElementById('pp-top-starcove')?.addEventListener('click', () => systems.openSubAppModal('bldg_shop'));
  document.getElementById('pp-top-gallery')?.addEventListener('click', () => systems.openSubAppModal('gallery'));
  document.getElementById('pp-top-bag')?.addEventListener('click', () => systems.openSubAppModal('mat_bag'));
  document.getElementById('pp-gather-stack-badge')?.addEventListener('click', () => systems.openSubAppModal('mat_bag'));

  // 8) 하단 좌측 미니 아이콘 3종 (감정표현 클로즈업 / 카메라 스냅 / 채팅) & 점프/포즈
  document.getElementById('pp-btn-mini-wardrobe')?.addEventListener('click', () => openModal('pp-modal-avatar'));
  document.getElementById('pp-btn-emote')?.addEventListener('click', () => {
    if (camRig.mode === 'closeup') {
      exitCloseupCamera();
    } else {
      enterCloseupCamera(null, '✨ 찰칵! 푸른 하늘과 나무 아래에서 포즈를 취했어요!');
      spawnBurst(player.pos, '#FFE466');
    }
  });
  document.getElementById('pp-btn-snap')?.addEventListener('click', () => {
    state.birdEyeOverride = !state.birdEyeOverride;
    syncViewToggleBtn();
    showToast(state.birdEyeOverride ? '📷 행성 전체 조망 뷰로 전환했어요!' : '📷 3인칭 로우 카메라로 돌아왔어요!');
  });
  document.getElementById('pp-btn-chat')?.addEventListener('click', () => openModal('pp-modal-phone'));
  document.getElementById('pp-btn-jump-pose')?.addEventListener('click', () => {
    if (player.onGround) {
      player.velY = 5.6;
      player.onGround = false;
      player.emoteTimer = 0.7;
      player.emoteType = 'cheer';
    }
  });
  document.getElementById('pp-btn-closeup-exit')?.addEventListener('click', () => exitCloseupCamera());
  document.getElementById('pp-btn-closeup-gift')?.addEventListener('click', () => {
    exitCloseupCamera();
    systems.openSubAppModal('neighbors');
  });

  document.querySelectorAll('[data-mtool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.makerTool = btn.dataset.mtool;
      state.movingBuildingId = null;
      document.querySelectorAll('[data-mtool]').forEach((x) => x.classList.toggle('active', x === btn));
    });
  });

  document.getElementById('pp-btn-mat-pill')?.addEventListener('click', () => systems.openSubAppModal('mat_bag'));
  document.getElementById('pp-btn-back-phone')?.addEventListener('click', () => {
    closeModal('pp-modal-universal');
    openModal('pp-modal-phone');
  });
  document.getElementById('pp-btn-zone-switch')?.addEventListener('click', () => enterOrExitHouse());
  document.getElementById('pp-btn-close-maker')?.addEventListener('click', () => {
    togglePlanetMaker(false);
    toggleDecorateMode(false);
  });
  document.getElementById('pp-stab-furn')?.addEventListener('click', () => toggleDecorateMode(true));
  document.getElementById('pp-stab-terrain')?.addEventListener('click', () => {
    state.makerTool = 'raise';
    togglePlanetMaker(true);
  });
  document.getElementById('pp-stab-bldg')?.addEventListener('click', () => {
    state.makerTool = 'move_building';
    togglePlanetMaker(true);
  });
  document.getElementById('pp-btn-decorate')?.addEventListener('click', () => toggleDecorateMode());
  document.getElementById('pp-btn-close-drawer')?.addEventListener('click', () => toggleDecorateMode(false));
  document.getElementById('pp-btn-avatar')?.addEventListener('click', () => openModal('pp-modal-avatar'));
  document.getElementById('pp-btn-open-avatar-chip')?.addEventListener('click', () => openModal('pp-modal-avatar'));
  document.getElementById('pp-btn-presets')?.addEventListener('click', () => openModal('pp-modal-presets'));
  document.getElementById('pp-btn-expand')?.addEventListener('click', () => openModal('pp-modal-expand'));
  document.getElementById('pp-interact-prompt')?.addEventListener('click', () => handleContextInteraction());

  document.getElementById('pp-btn-rotate-left')?.addEventListener('click', () => { state.previewRotY += Math.PI / 2; });
  document.getElementById('pp-btn-clear-hand')?.addEventListener('click', () => setGhostCatalogItem(null));
  document.getElementById('pp-btn-remove-aimed')?.addEventListener('click', () => removeAimedPlacedItem());

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
}

function selectQuickTool(toolId, autoAct = false) {
  const valid = RADIAL_TOOLS.find((t) => t.id === toolId) || RADIAL_TOOLS[0];
  if (!isToolUnlocked(valid.id)) {
    showToast(valid.unlockHint || '🔒 퀘스트를 클리어하면 이 도구가 해금됩니다!');
    return;
  }
  state.activeTool = valid.id;
  syncRadialWheelUI(valid.id);
  refreshAvatarVisuals();
  showToast(`${valid.icon} [${valid.name}] 장착 (${valid.sub})`);

  if (autoAct && state.currentZone === 'planet' && !state.decorateMode && !state.planetMakerMode) {
    handleContextInteraction();
  }
}

function pickUpPlacedForMove(uid) {
  const arr = getActivePlacedArray();
  const idx = arr.findIndex((x) => x.uid === uid);
  if (idx === -1) return;
  const entry = arr.splice(idx, 1)[0];
  const grp = placedMeshes.get(uid);
  if (grp && worldGroup) worldGroup.remove(grp);
  placedMeshes.delete(uid);
  movingOriginBackup = entry;
  state.previewRotY = entry.rotY || 0;
  setGhostCatalogItem(entry.catalogId);
  updateHUD();
}

function removeAimedPlacedItem() {
  const aimed = getAimedObject(120);
  if (!aimed?.userData?.placedUid) {
    showToast('회수할 가구를 가리켜 주세요!');
    return;
  }
  const arr = getActivePlacedArray();
  const idx = arr.findIndex((x) => x.uid === aimed.userData.placedUid);
  if (idx === -1) return;
  const entry = arr.splice(idx, 1)[0];
  const cat = getCatalogItem(entry.catalogId);
  const grp = placedMeshes.get(entry.uid);
  if (grp && worldGroup) {
    spawnBurst(grp.position, '#FFD875');
    worldGroup.remove(grp);
  }
  placedMeshes.delete(entry.uid);
  if (cat) {
    state.coins += cat.price;
    showToast(`📦 '${cat.name}' 회수 (+🌰${cat.price} 환급)`);
  }
  updateHUD();
  saveState();
}

// ==================== 물리 · 작물 교배 성장 · 실시간 루프 ====================
function resolveGroundY(x, z, curY) {
  if (state.currentZone === 'indoor') {
    const st = indoorRefs?.stairZone;
    if (st && x >= st.minX && x <= st.maxX && z <= st.startZ && z >= st.endZ) {
      return THREE.MathUtils.clamp((st.startZ - z) / (st.startZ - st.endZ), 0, 1) * st.loftY;
    }
    const lb = indoorRefs?.loftBounds;
    if (lb && curY >= lb.loftY - 0.85 && x >= lb.minX && x <= lb.maxX && z >= lb.minZ && z <= lb.maxZ) {
      return lb.loftY + 0.08;
    }
    return 0.06;
  }
  return getTerrainHeightWorld(x, z);
}

// ==================== 충돌 박스(겹침 건설 차단 & 슬라이딩/밀어내기 물리) ====================
function getWorldObstacleColliders(ignorePlacedUid = null, includeFarmPlots = true, forPlacement = false) {
  const obs = [];
  if (state.currentZone === 'indoor') {
    for (const it of state.indoorPlaced) {
      if (it.uid === ignorePlacedUid) continue;
      const cat = getCatalogItem(it.catalogId);
      if (!cat || cat.mountType === 'rug' || cat.mountType === 'wall' || cat.mountType === 'ceiling' || cat.mountType === 'clutter') continue;
      const sx = cat.size?.[0] || 1.2;
      const sz = cat.size?.[2] || 1.2;
      if (forPlacement) {
        obs.push({ x: it.pos[0], z: it.pos[2], rx: sx * 0.45, rz: sz * 0.45, kind: 'furn' });
      } else if (Math.max(sx, sz) <= 1.25) {
        obs.push({ x: it.pos[0], z: it.pos[2], r: Math.max(0.14, Math.min(sx, sz) * 0.2), kind: 'furn_small' });
      } else {
        obs.push({ x: it.pos[0], z: it.pos[2], rx: sx * 0.3, rz: sz * 0.3, kind: 'furn' });
      }
    }
    return obs;
  }

  // 1) 루카 나무 언덕 기단 (미니어처 비율 적용)
  const arborPos = gridToWorld(6.5, 2.2);
  obs.push({ x: arborPos.x, z: arborPos.z, r: forPlacement ? 1.42 : 1.18, kind: 'luca' });

  // 2) 행성 주요 건물 풋프린트 (황금비율 3.5~4.5배 하우스)
  for (const b of state.buildings) {
    const bm = PLANET_BUILDINGS.find((x) => x.id === b.id);
    if (!bm) continue;
    if (bm.unlockedByNeighbor && !state.invitedNeighbors.includes(bm.unlockedByNeighbor)) continue;
    const wp = gridToWorld(b.gx, b.gz);
    obs.push({ x: wp.x, z: wp.z, rx: forPlacement ? 2.15 : 1.9, rz: forPlacement ? 1.8 : 1.58, kind: 'building', buildingId: b.id });
  }
  if (state.builtNewCottage) {
    obs.push({ x: 5.2, z: 7.4, rx: forPlacement ? 2.05 : 1.8, rz: forPlacement ? 1.75 : 1.5, kind: 'building', buildingId: 'new_cottage_home' });
  }

  // 2-B) 채집 가능 활엽수·과일나무 줄기 콜라이더
  for (const tr of treeEntities) {
    obs.push({ x: tr.x, z: tr.z, r: forPlacement ? 1.15 : 0.44, kind: 'tree' });
  }

  // 3) 정적 마을 조형물(분수·가로등·꽃화단·로드스터·텃밭 울타리)
  if (planetRefs?.staticColliders) {
    for (const sc of planetRefs.staticColliders) {
      if (forPlacement) {
        obs.push({
          ...sc,
          r: sc.placeR ?? sc.r,
          rx: sc.placeRx ?? sc.rx,
          rz: sc.placeRz ?? sc.rz
        });
      } else {
        obs.push(sc);
      }
    }
  }

  // 4) 텃밭 개별 구획 (배치 시에만 체크)
  if (includeFarmPlots) {
    for (const p of state.cropPlots) {
      obs.push({ x: p.x, z: p.z, rx: 0.72, rz: 0.72, kind: 'crop' });
    }
  }

  // 5) 배치된 야외 가구/조형물 (보행 시 소형 소품은 중심 기둥/몸통 기준 축소 콜라이더 적용)
  for (const it of state.planetPlaced) {
    if (it.uid === ignorePlacedUid) continue;
    const cat = getCatalogItem(it.catalogId);
    if (!cat || cat.mountType === 'rug' || cat.mountType === 'clutter') continue;
    if (cat.id === 'pastel_rose_arch') {
      const cy = Math.cos(it.rotY || 0), sy = Math.sin(it.rotY || 0);
      const postOff = 0.82 * 0.72;
      const pr = forPlacement ? 0.22 : 0.09;
      obs.push(
        { x: it.pos[0] - cy * postOff, z: it.pos[2] + sy * postOff, r: pr, kind: 'arch_post' },
        { x: it.pos[0] + cy * postOff, z: it.pos[2] - sy * postOff, r: pr, kind: 'arch_post' }
      );
    } else {
      const sx = cat.size?.[0] || 1.2;
      const sz = cat.size?.[2] || 1.2;
      if (forPlacement) {
        obs.push({ x: it.pos[0], z: it.pos[2], rx: sx * 0.44, rz: sz * 0.44, kind: 'furn' });
      } else if (cat.isHouseScale) {
        obs.push({ x: it.pos[0], z: it.pos[2], rx: sx * 0.38, rz: sz * 0.38, kind: 'building_decor' });
      } else {
        obs.push({ x: it.pos[0], z: it.pos[2], r: Math.max(0.10, Math.min(sx, sz) * 0.18), kind: 'furn_small' });
      }
    }
  }
  return obs;
}

function isOnWoodenBridge(wx, wz) {
  const bb = planetRefs?.bridgeBox;
  return Boolean(bb && Math.abs(wx - bb.x) <= bb.rx && Math.abs(wz - bb.z) <= bb.rz);
}

function isPlacementBlocked(wx, wy, wz, cat, ignoreUid = null) {
  if (!cat || cat.mountType === 'wall' || cat.mountType === 'ceiling') return false;
  const rx = (cat.size?.[0] || 1.0) * 0.42;
  const rz = (cat.size?.[2] || 1.0) * 0.42;

  if (state.currentZone === 'planet') {
    const g = worldToGrid(wx, wz);
    if (!g) return true;
    const cell = state.terrain[g.gz][g.gx];
    if (cell.water && !isOnWoodenBridge(wx, wz)) return true;
    // 경사·단차 모서리 검사 (러그/소품 제외)
    if (cat.mountType !== 'clutter' && cat.mountType !== 'rug') {
      for (const [ox, oz] of [[-rx, -rz], [rx, -rz], [-rx, rz], [rx, rz]]) {
        const cg = worldToGrid(wx + ox, wz + oz);
        if (!cg) return true;
        const cc = state.terrain[cg.gz][cg.gx];
        if (cc.water || cc.h !== cell.h) return true;
      }
      // 전용 3×5 텃밭 마당 내부 침범 방지
      if (wx >= -9.8 && wx <= -3.3 && wz >= 5.55 && wz <= 9.95) return true;
    }
  }

  if (cat.mountType === 'rug' || cat.mountType === 'clutter') return false;
  const obs = getWorldObstacleColliders(ignoreUid, true, true);
  for (const o of obs) {
    if (o.r !== undefined) {
      const dx = Math.max(0, Math.abs(wx - o.x) - rx);
      const dz = Math.max(0, Math.abs(wz - o.z) - rz);
      if (Math.hypot(dx, dz) < o.r * 0.92) return true;
    } else if (Math.abs(wx - o.x) < rx + o.rx * 0.92 && Math.abs(wz - o.z) < rz + o.rz * 0.92) {
      return true;
    }
  }
  return false;
}

function isBuildingCellBlocked(movingBId, gx, gz) {
  if (gx < 1 || gx >= GRID_N - 1 || gz < 1 || gz >= GRID_N - 1) return true;
  const baseH = state.terrain[gz][gx].h;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      const c = state.terrain[gz + dz]?.[gx + dx];
      if (!c || c.water || c.h !== baseH || c.decal === 'stone_path') return true;
    }
  }
  const wp = gridToWorld(gx, gz);
  if (wp.x >= -9.4 && wp.x <= -3.6 && wp.z >= 5.3 && wp.z <= 10.1) return true;
  for (const b of state.buildings) {
    if (b.id === movingBId) continue;
    const other = gridToWorld(b.gx, b.gz);
    if (Math.abs(wp.x - other.x) < 3.9 && Math.abs(wp.z - other.z) < 3.5) return true;
  }
  if (planetRefs?.staticColliders) {
    for (const o of planetRefs.staticColliders) {
      const rad = (o.placeR ?? o.r) || Math.max(o.placeRx ?? o.rx ?? 0.8, o.placeRz ?? o.rz ?? 0.8);
      if (Math.hypot(wp.x - o.x, wp.z - o.z) < 2.1 + rad) return true;
    }
  }
  return false;
}

function pushOutCircleFromObstacle(pos, radius, o) {
  if (o.r !== undefined) {
    const dx = pos.x - o.x;
    const dz = pos.z - o.z;
    const dist = Math.hypot(dx, dz);
    const minD = radius + o.r;
    if (dist < minD) {
      const nx = dist > 0.0001 ? dx / dist : 1;
      const nz = dist > 0.0001 ? dz / dist : 0;
      const pen = minD - dist;
      pos.x += nx * pen;
      pos.z += nz * pen;
      return { nx, nz, pen };
    }
    return null;
  }
  // 모서리 걸림 방지를 위한 라운드 박스(Rounded AABB) 밀어내기 보정
  const cornerR = Math.min(0.16, o.rx * 0.42, o.rz * 0.42);
  const irx = Math.max(0.02, o.rx - cornerR);
  const irz = Math.max(0.02, o.rz - cornerR);
  const effR = radius + cornerR;
  const cx = THREE.MathUtils.clamp(pos.x, o.x - irx, o.x + irx);
  const cz = THREE.MathUtils.clamp(pos.z, o.z - irz, o.z + irz);
  let dx = pos.x - cx;
  let dz = pos.z - cz;
  const dist = Math.hypot(dx, dz);
  if (dist < effR) {
    if (dist < 0.0001) {
      const penX = irx - Math.abs(pos.x - o.x);
      const penZ = irz - Math.abs(pos.z - o.z);
      if (penX < penZ) {
        dx = pos.x >= o.x ? 1 : -1;
        dz = 0;
        pos.x = o.x + dx * (irx + effR + 0.005);
      } else {
        dx = 0;
        dz = pos.z >= o.z ? 1 : -1;
        pos.z = o.z + dz * (irz + effR + 0.005);
      }
      return { nx: dx, nz: dz, pen: effR };
    }
    const nx = dx / dist;
    const nz = dz / dist;
    const pen = effR - dist;
    pos.x += nx * pen;
    pos.z += nz * pen;
    return { nx, nz, pen };
  }
  return null;
}

function canMoveTo(nx, nz, curY) {
  if (state.currentZone === 'indoor') {
    for (const b of (indoorRefs?.walkColliders || [])) {
      if (nx + 0.34 > b.minX && nx - 0.34 < b.maxX && nz + 0.34 > b.minZ && nz - 0.34 < b.maxZ) return false;
    }
    return true;
  }
  if (Math.hypot(nx, nz) > 14.9) return false;
  if (!isOnWoodenBridge(nx, nz)) {
    const g = worldToGrid(nx, nz);
    if (!g || state.terrain[g.gz][g.gx].water) return false;
  }
  const bridgeY = planetRefs?.bridgeBox?.y ?? 0.28;
  const targetY = isOnWoodenBridge(nx, nz) ? bridgeY : getTerrainHeightWorld(nx, nz);
  return (targetY - curY) <= 0.95 && (curY - targetY) <= 1.35;
}

function tickCropsAndCrossbreeding(dt) {
  const growMult = state.planetOrigin === 'meadow' ? 1.25 : 1.0;
  for (const plot of state.cropPlots) {
    if (state.weather === 'rain' && plot.cropId && !plot.watered) {
      plot.watered = true;
      mountCropPlot(plot);
    }
    if (!plot.cropId || !plot.watered || plot.stage >= 2) continue;
    const cfg = CROPS_CATALOG.find((c) => c.id === plot.cropId);
    if (!cfg) continue;
    plot.growTimer = (plot.growTimer || 0) + dt * growMult;
    const nextStage = plot.growTimer >= cfg.growSec ? 2 : plot.growTimer >= cfg.growSec * 0.5 ? 1 : 0;
    if (nextStage !== plot.stage) {
      plot.stage = nextStage;
      if (nextStage === 2) {
        if (cfg.hybridWith && cfg.hybridResult) {
          const neighborMatch = state.cropPlots.some(
            (other) => other.id !== plot.id && other.cropId === cfg.hybridWith && Math.hypot(other.x - plot.x, other.z - plot.z) < 2.2
          );
          const chance = (plot.fertilized ? 0.65 : 0.25) + (state.weather === 'rainbow' ? 0.25 : 0);
          if (neighborMatch && Math.random() < chance) {
            plot.cropId = cfg.hybridResult;
            plot.quality = 3;
            showToast(`🌈 놀라워요! 텃밭에서 교배 변종 [${CROPS_CATALOG.find((x) => x.id === cfg.hybridResult)?.name}]가 탄생했어요!`);
          }
        }
      }
      mountCropPlot(plot);
    }
  }
}

const PROMPT_LABELS = {
  twig_spot: '✋ 나뭇가지 줍기',
  mineral_vein: '⛏️ 희귀 광맥 채광',
  tree_spot: '🪓 나무 벌목하기',
  build_plot: '🔨 4단계 집 짓기',
  beach_shell: '🐚 해변 조개 줍기',
  exit_house: '외출하기',
  luca_arbor: '루카 나무',
  starsea_voyage: '별바다 출항',
  star_ore: '💎 별광석 줍기',
  mineral_spot: '🏜️ 석재 채집',
  forage_spot: '✋ 들꽃·나뭇가지 줍기',
  drift_star: '🍾 표류별병 줍기',
  fish_spot: '🎣 해변 물고기 낚시',
  bug_spot: '🦋 곤충 채집',
  neighbor: '💬 이웃 대화',
  crop_plot: '🥕 밭 가꾸기'
};

function syncViewToggleBtn() {
  const isBird = state.decorateMode || state.planetMakerMode || state.birdEyeOverride;
  const txt = document.getElementById('pp-view-btn-txt');
  if (txt) txt.textContent = isBird ? '쿼터 (V)' : '뷰 (V)';
}

function findNearestInteractTarget() {
  if (state.decorateMode || state.planetMakerMode || radialWheelOpen || camRig.mode === 'closeup') return null;

  const candidates = [];
  const pushCand = (mesh, x, y, z, label, maxRange = 4.2, yOffset = 1.1) => {
    if (!mesh) return;
    const d = Math.hypot(x - player.pos.x, z - player.pos.z);
    if (d <= maxRange) {
      const kind = mesh.userData?.interactKind || '';
      const toolMatch = (state.activeTool === 'axe' && kind === 'tree_spot')
        || (state.activeTool === 'slingshot' && kind === 'tree_spot')
        || (state.activeTool === 'shovel' && kind === 'crop_plot')
        || (state.activeTool === 'rod' && kind === 'fish_spot')
        || (state.activeTool === 'net' && kind === 'bug_spot')
        || (state.activeTool === 'hammer' && (kind === 'build_plot' || kind === 'mineral_spot' || kind === 'star_ore'));
      candidates.push({ mesh, x, y: y + yOffset, z, label, dist: d, toolMatch });
    }
  };

  if (state.currentZone === 'indoor') {
    if (indoorRefs?.exitDoor) {
      const p = indoorRefs.exitDoor.position;
      pushCand(indoorRefs.exitDoor, p.x, p.y, p.z, '🚪 밖으로 나가기', 3.4, 1.1);
    }
    for (const [uid, mesh] of placedMeshes.entries()) {
      const cat = getCatalogItem(mesh.userData.catalogId);
      pushCand(mesh, mesh.position.x, mesh.position.y, mesh.position.z, cat?.interactLabel || '가구 상호작용', 2.8, 0.9);
    }
  } else {
    // 1) 채집 나무
    for (const tr of treeEntities) {
      const treeLbl = isToolUnlocked('axe') ? '🪓 나무 벌목 (통나무)' : '🔒 나무 (도끼 해금 필요)';
      pushCand(tr.mesh, tr.x, tr.baseY, tr.z, treeLbl, 4.2, 1.85);
    }
    // 2) 밭고랑 작물 (삽 경작 -> 씨앗 파종 -> 물뿌리개 -> 맨손 수확)
    for (const plot of state.cropPlots) {
      const cm = cropMeshes.get(plot.id);
      const lbl = plot.tilled === false
        ? '🚜 삽으로 밭 일구기'
        : !plot.cropId
          ? '🌱 씨앗 심기'
          : plot.stage >= 2
            ? '✋ 영차! 작물 수확 ✨'
            : '💧 물뿌리개로 물주기';
      pushCand(cm, plot.x, getTerrainHeightWorld(plot.x, plot.z), plot.z, lbl, 3.1, 0.72);
    }
    // 3) 해변 물고기
    for (const f of fishEntities) {
      const fLbl = isToolUnlocked('rod') ? '🎣 낚싯대 캐스팅' : '🔒 물고기 (낚싯대 해금 필요)';
      pushCand(f.mesh, f.mesh.position.x, f.mesh.position.y, f.mesh.position.z, fLbl, 4.8, 0.55);
    }
    // 4) 나뭇가지 · 희귀 광맥 · 풀덤불 · 해변 진주조개
    for (const n of resourceNodes) {
      let nLbl = PROMPT_LABELS[n.kind] || '채집하기';
      if (n.kind === 'mineral_vein' && !isToolUnlocked('pickaxe')) {
        nLbl = '🔒 희귀 광맥 (보석 곡괭이 필요)';
      }
      pushCand(n.mesh, n.x, n.mesh.position.y, n.z, nLbl, 3.6, 0.55);
    }
    // 5) 곤충
    for (const b of bugEntities) {
      pushCand(b.mesh, b.mesh.position.x, b.mesh.position.y, b.mesh.position.z, '🦋 잠자리채 채집', 3.8, 0.35);
    }
    // 6) 4단계 새 집 건축 부지
    if (buildPlotMesh && !state.builtNewCottage) {
      const prog = Math.round(state.cottageBuild?.progress || 0);
      const stg = state.cottageBuild?.stage || 1;
      const bLbl = isToolUnlocked('hammer') ? `🔨 집 짓기 Stage ${stg} (${prog}%)` : '🔒 집 부지 (망치 해금 필요)';
      pushCand(buildPlotMesh, buildPlotMesh.position.x, buildPlotMesh.position.y, buildPlotMesh.position.z, bLbl, 4.8, 1.55);
    }
    // 7) NPC 이웃
    for (const nb of neighborEntities) {
      pushCand(nb.mesh, nb.pos.x, nb.pos.y, nb.pos.z, `💬 ${nb.data.name}`, 3.4, 1.35);
    }
    // 8) 주요 건물 입구
    for (const bm of (planetRefs?.buildingMeshes || [])) {
      const bId = bm.userData.buildingId;
      const lbl = (bId === 'player_house' || bId === 'new_cottage_home') ? '🏡 집 안으로 들어가기' : `${PLANET_BUILDINGS.find((x) => x.id === bId)?.name || '건물'} 열기`;
      pushCand(bm, bm.position.x, bm.position.y, bm.position.z, lbl, 4.4, 1.8);
    }
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => (a.toolMatch === b.toolMatch ? a.dist - b.dist : (a.toolMatch ? -1 : 1)));
  return candidates[0];
}

function tickPrompt() {
  const markerEl = document.getElementById('pp-target-marker');
  const tagEl = document.getElementById('pp-target-tag');
  const mainBtn = document.getElementById('pp-main-action-btn');
  const promptEl = document.getElementById('pp-interact-prompt');
  promptEl?.classList.add('hidden');

  if (state.decorateMode) {
    computePlacementSnap();
    currentTargetInfo = null;
    markerEl?.classList.add('hidden');
    mainBtn?.classList.remove('has-target');
    return;
  }
  if (ghostGroup) ghostGroup.visible = false;
  if (ghostRing) ghostRing.visible = false;

  // 집 건축 부지(5.2, 7.4) 근처 접근 시 4단계 공정 & 희귀 광물 유니크 변이 바 노출
  const biBar = document.getElementById('pp-build-infuse-bar');
  if (biBar) {
    const distSite = state.currentZone === 'planet' ? Math.hypot(player.pos.x - 5.2, player.pos.z - 7.4) : 999;
    const showBi = !introActive && !dressupStudio?.open && !state.decorateMode && !state.planetMakerMode && distSite <= 5.2;
    biBar.classList.toggle('hidden', !showBi);
    if (showBi) {
      const prog = Math.round(state.cottageBuild?.progress || 0);
      const stg = state.builtNewCottage ? 4 : (state.cottageBuild?.stage || 1);
      const edMeta = RARE_MINERAL_EDITIONS.find((e) => e.editionId === state.cottageBuild?.infusedMineral);
      const stgLabels = { 1: '착공·기초', 2: '목조 골조·비계', 3: '외벽·지붕 조립', 4: '완공 완료!' };
      const stgEl = document.getElementById('pp-bi-stage-txt');
      const edEl = document.getElementById('pp-bi-edition-txt');
      const fillEl = document.getElementById('pp-bi-fill');
      const hBtn = document.getElementById('pp-bi-hammer-btn');
      if (stgEl) stgEl.textContent = `🏗️ 내 집 건축 · Stage ${stg} (${stgLabels[stg]} ${prog}%)`;
      if (edEl) edEl.textContent = edMeta ? `${edMeta.icon} ${edMeta.editionName}` : '일반 코티지';
      if (fillEl) fillEl.style.width = `${prog}%`;
      if (hBtn) hBtn.textContent = state.builtNewCottage ? '🚪 실내 입장하기' : '🔨 망치질 공정 진행 (+25%)';
      biBar.querySelectorAll('[data-min-cnt]').forEach((sp) => {
        sp.textContent = String(state.inventory[sp.dataset.minCnt] || 0);
      });
    }
  }

  const nearest = findNearestInteractTarget();
  currentTargetInfo = nearest;

  if (nearest && markerEl && tagEl) {
    const wp = new THREE.Vector3(nearest.x, nearest.y, nearest.z);
    wp.project(camera);
    const vp = getLogicalViewport();
    if (wp.z >= -1 && wp.z <= 1) {
      const sx = THREE.MathUtils.clamp((wp.x * 0.5 + 0.5) * vp.width, 64, vp.width - 64);
      const sy = THREE.MathUtils.clamp((-wp.y * 0.5 + 0.5) * vp.height, 64, vp.height - 64);
      markerEl.style.left = `${sx}px`;
      markerEl.style.top = `${sy}px`;
      tagEl.textContent = nearest.label;
      markerEl.classList.remove('hidden');
      mainBtn?.classList.add('has-target');
      return;
    }
  }
  markerEl?.classList.add('hidden');
  mainBtn?.classList.remove('has-target');
}

let lastTime = performance.now();
let passiveAcc = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // 카메라 기준 360도 부드러운 이동 (플로팅 조이스틱 + WASD + 바닥 탭 이동 동시 지원!)
  const fwd = new THREE.Vector3(-Math.sin(camRig.yaw), 0, -Math.cos(camRig.yaw));
  const rgt = new THREE.Vector3(Math.cos(camRig.yaw), 0, -Math.sin(camRig.yaw));
  const mv = new THREE.Vector3();
  if (joystick.active && Math.hypot(joystick.vecX, joystick.vecY) > 0.08) {
    mv.addScaledVector(rgt, joystick.vecX);
    mv.addScaledVector(fwd, -joystick.vecY);
  } else {
    if (player.keys.w) mv.add(fwd);
    if (player.keys.s) mv.sub(fwd);
    if (player.keys.d) mv.add(rgt);
    if (player.keys.a) mv.sub(rgt);
  }

  if (mv.lengthSq() > 0.001) {
    player.walkTarget = null;
    if (walkTargetRing) walkTargetRing.visible = false;
  } else if (player.walkTarget) {
    const dx = player.walkTarget.x - player.pos.x;
    const dz = player.walkTarget.z - player.pos.z;
    if (Math.hypot(dx, dz) > 0.25) {
      mv.set(dx, 0, dz);
    } else {
      player.walkTarget = null;
      if (walkTargetRing) walkTargetRing.visible = false;
    }
  }

  let moving = false;
  const obsList = getWorldObstacleColliders(null, false, false);
  const charRadius = 0.26;
  const safeX = player.pos.x;
  const safeZ = player.pos.z;
  const mvDir = new THREE.Vector3();

  if (Math.hypot(player.knockX, player.knockZ) > 0.02) {
    const kx = player.pos.x + player.knockX * dt;
    const kz = player.pos.z + player.knockZ * dt;
    if (canMoveTo(kx, kz, player.pos.y)) {
      player.pos.x = kx;
      player.pos.z = kz;
    }
    player.knockX *= Math.pow(0.03, dt);
    player.knockZ *= Math.pow(0.03, dt);
  } else {
    player.knockX = 0;
    player.knockZ = 0;
  }

  if (mv.lengthSq() > 0.001) {
    const joySpeedMult = joystick.active ? Math.min(1, Math.hypot(joystick.vecX, joystick.vecY)) : 1.0;
    mv.normalize();
    mvDir.copy(mv);
    player.facingYaw = Math.atan2(mv.x, mv.z);
    mv.multiplyScalar(5.0 * joySpeedMult * dt);
    moving = true;
    if (canMoveTo(player.pos.x + mv.x, player.pos.z, player.pos.y)) player.pos.x += mv.x;
    if (canMoveTo(player.pos.x, player.pos.z + mv.z, player.pos.y)) player.pos.z += mv.z;
  }

  // 다중 패스 부드러운 밀어내기(Depenetration) + 슬라이딩 우회
  const smallKinds = new Set(['lamp', 'planter', 'arch_post', 'statue', 'furn_small', 'tree', 'palm']);
  for (let pass = 0; pass < 3; pass++) {
    for (const o of obsList) {
      const hit = pushOutCircleFromObstacle(player.pos, charRadius, o);
      if (hit && pass === 0 && moving && smallKinds.has(o.kind)) {
        const intoDot = mvDir.x * hit.nx + mvDir.z * hit.nz;
        if (intoDot < -0.72) {
          const tx = -hit.nz;
          const tz = hit.nx;
          const side = (mvDir.x * tx + mvDir.z * tz) >= -0.0001 ? 1 : -1;
          const slipX = player.pos.x + tx * side * 2.6 * dt;
          const slipZ = player.pos.z + tz * side * 2.6 * dt;
          if (canMoveTo(slipX, slipZ, player.pos.y)) {
            player.pos.x = slipX;
            player.pos.z = slipZ;
            pushOutCircleFromObstacle(player.pos, charRadius, o);
          }
        }
      }
    }
  }

  if (!canMoveTo(player.pos.x, player.pos.z, player.pos.y)) {
    if (canMoveTo(player.pos.x, safeZ, player.pos.y)) {
      player.pos.z = safeZ;
    } else if (canMoveTo(safeX, player.pos.z, player.pos.y)) {
      player.pos.x = safeX;
    } else if (canMoveTo(safeX, safeZ, player.pos.y)) {
      player.pos.x = safeX;
      player.pos.z = safeZ;
    } else {
      const toCenter = Math.hypot(player.pos.x, player.pos.z) || 1;
      player.pos.x -= (player.pos.x / toCenter) * 0.16;
      player.pos.z -= (player.pos.z / toCenter) * 0.16;
    }
  }

  if (player.walkTarget) {
    if (Math.hypot(player.pos.x - safeX, player.pos.z - safeZ) < 0.35 * dt) {
      player.stuckTimer = (player.stuckTimer || 0) + dt;
      if (player.stuckTimer > 0.55) {
        player.walkTarget = null;
        player.stuckTimer = 0;
        if (walkTargetRing) walkTargetRing.visible = false;
      }
    } else {
      player.stuckTimer = 0;
    }
  }

  const bridgeY = planetRefs?.bridgeBox?.y ?? 0.28;

  // 이웃 NPC 자율 산책 + 충돌 분리
  for (let i = 0; i < neighborEntities.length; i++) {
    const nb = neighborEntities[i];
    if (camRig.mode === 'closeup' && camRig.closeupTarget === nb) {
      const yawDiff = Math.atan2(Math.sin(nb.dirYaw - nb.mesh.rotation.y), Math.cos(nb.dirYaw - nb.mesh.rotation.y));
      nb.mesh.rotation.y += yawDiff * Math.min(1, dt * 10);
      continue;
    }
    nb.wanderTimer -= dt;
    if (nb.wanderTimer <= 0) {
      nb.wanderTimer = 2.0 + Math.random() * 2.5;
      nb.dirYaw += (Math.random() - 0.5) * 2.2;
    }
    const spd = 1.05;
    const ndx = Math.sin(nb.dirYaw) * spd * dt + nb.knockX * dt;
    const ndz = Math.cos(nb.dirYaw) * spd * dt + nb.knockZ * dt;
    nb.knockX *= Math.pow(0.05, dt);
    nb.knockZ *= Math.pow(0.05, dt);

    if (canMoveTo(nb.pos.x + ndx, nb.pos.z + ndz, nb.pos.y) && Math.hypot(nb.pos.x + ndx, nb.pos.z + ndz) < 6.5) {
      nb.pos.x += ndx;
      nb.pos.z += ndz;
    } else {
      nb.dirYaw += Math.PI * 0.75;
    }

    for (const o of obsList) {
      const hit = pushOutCircleFromObstacle(nb.pos, charRadius, o);
      if (hit) nb.dirYaw = Math.atan2(hit.nx, hit.nz);
    }

    if (state.currentZone === 'planet') {
      const pdx = player.pos.x - nb.pos.x;
      const pdz = player.pos.z - nb.pos.z;
      const pDist = Math.hypot(pdx, pdz);
      const minSep = charRadius * 2.05;
      if (pDist < minSep) {
        const nx = pDist > 0.001 ? pdx / pDist : 1;
        const nz = pDist > 0.001 ? pdz / pDist : 0;
        const overlap = (minSep - pDist) * 0.52;
        if (canMoveTo(player.pos.x + nx * overlap, player.pos.z + nz * overlap, player.pos.y)) {
          player.pos.x += nx * overlap;
          player.pos.z += nz * overlap;
        }
        if (canMoveTo(nb.pos.x - nx * overlap, nb.pos.z - nz * overlap, nb.pos.y)) {
          nb.pos.x -= nx * overlap;
          nb.pos.z -= nz * overlap;
        }
        player.knockX = nx * 0.85;
        player.knockZ = nz * 0.85;
        nb.knockX = -nx * 1.35;
        nb.knockZ = -nz * 1.35;
        nb.dirYaw = Math.atan2(-nx, -nz);
      }
    }

    for (let j = i + 1; j < neighborEntities.length; j++) {
      const nb2 = neighborEntities[j];
      const ddx = nb.pos.x - nb2.pos.x;
      const ddz = nb.pos.z - nb2.pos.z;
      const dd = Math.hypot(ddx, ddz);
      if (dd < charRadius * 2.0) {
        const nx = dd > 0.001 ? ddx / dd : 1;
        const nz = dd > 0.001 ? ddz / dd : 0;
        const ov = (charRadius * 2.0 - dd) * 0.5;
        nb.pos.x += nx * ov; nb.pos.z += nz * ov;
        nb2.pos.x -= nx * ov; nb2.pos.z -= nz * ov;
        nb.dirYaw = Math.atan2(nx, nz);
        nb2.dirYaw = Math.atan2(-nx, -nz);
      }
    }

    nb.pos.y = isOnWoodenBridge(nb.pos.x, nb.pos.z) ? bridgeY : getTerrainHeightWorld(nb.pos.x, nb.pos.z);
    nb.mesh.position.copy(nb.pos);
    const yawDiff = Math.atan2(Math.sin(nb.dirYaw - nb.mesh.rotation.y), Math.cos(nb.dirYaw - nb.mesh.rotation.y));
    nb.mesh.rotation.y += yawDiff * Math.min(1, dt * 8);
  }

  const floorY = isOnWoodenBridge(player.pos.x, player.pos.z) ? bridgeY : resolveGroundY(player.pos.x, player.pos.z, player.pos.y);
  player.velY -= 15 * dt;
  player.pos.y += player.velY * dt;
  if (player.pos.y <= floorY) {
    player.pos.y = THREE.MathUtils.lerp(player.pos.y, floorY, 0.45);
    player.velY = 0;
    player.onGround = true;
  }

  player.bobPhase = moving && player.onGround ? player.bobPhase + dt * 13.5 : THREE.MathUtils.lerp(player.bobPhase, 0, dt * 9);
  if (player.swingTimer > 0) player.swingTimer = Math.max(0, player.swingTimer - dt);
  if (player.emoteTimer > 0) player.emoteTimer = Math.max(0, player.emoteTimer - dt);

  let actionProg = 0;
  if (player.actionType) {
    player.actionElapsed += dt;
    actionProg = player.actionElapsed / Math.max(0.15, player.actionDuration || 0.75);
    if (actionProg >= 1) {
      player.actionType = null;
      actionProg = 0;
    }
  }

  if (houseBounceScale < 1.0) {
    houseBounceScale = Math.min(1.0, houseBounceScale + dt * 1.8);
    if (planetRefs?.cottageMesh) {
      const overshoot = houseBounceScale < 0.96 ? houseBounceScale * 1.06 : 1.0;
      planetRefs.cottageMesh.scale.setScalar(overshoot);
    }
  }

  const hopY = moving
    ? Math.abs(Math.sin(player.bobPhase)) * 0.08
    : (player.emoteTimer > 0 ? Math.abs(Math.sin(now * 0.012)) * 0.14 : 0);

  if (worldAvatarMesh) {
    worldAvatarMesh.position.set(player.pos.x, player.pos.y + hopY, player.pos.z);
    const diff = Math.atan2(Math.sin(player.facingYaw - worldAvatarMesh.rotation.y), Math.cos(player.facingYaw - worldAvatarMesh.rotation.y));
    worldAvatarMesh.rotation.y += diff * Math.min(1, dt * 12);

    applyAvatarJointAnimation(worldAvatarMesh, {
      moving,
      bobPhase: player.bobPhase,
      actionType: player.actionType,
      actionProg,
      studioIdle: false,
      waveTimer: player.emoteTimer,
      activeTool: state.decorateMode || state.planetMakerMode ? 'hammer' : state.activeTool
    }, now);
  }

  // ==================== 쁘띠 플래닛 3인칭 로우 백뷰(FOV 48°, 거리 7.5m, 높이 3.8m, 24°) & 360° 회전 ====================
  const isBirdView = state.decorateMode || state.planetMakerMode || state.birdEyeOverride;
  const isCloseup = camRig.mode === 'closeup' && !isBirdView;

  const desiredPitchDeg = isBirdView ? 52 : (isCloseup ? 12.5 : camRig.targetPitchDeg);
  const desiredDist = isBirdView
    ? (state.currentZone === 'indoor' ? 14.5 : 22.0)
    : (isCloseup ? 4.2 : (state.currentZone === 'indoor' ? Math.min(6.4, camRig.targetDist) : camRig.targetDist));

  const smoothCam = 1 - Math.exp(-8.5 * dt);
  camRig.yaw = THREE.MathUtils.lerp(camRig.yaw, camRig.targetYaw, smoothCam);
  camRig.pitchDeg = THREE.MathUtils.lerp(camRig.pitchDeg, desiredPitchDeg, 1 - Math.exp(-6.5 * dt));
  camRig.dist = THREE.MathUtils.lerp(camRig.dist, desiredDist, smoothCam);

  let desiredFocusX = player.pos.x;
  let desiredFocusZ = player.pos.z;
  // dist=7.5m, pitch=24° 일 때 sin(24°)*7.5 = 3.05m → focusY = player.y + 0.75m 설정 시 정확히 높이 3.8m 달성!
  let desiredFocusY = player.pos.y + (isCloseup ? 0.85 : isBirdView ? 0.6 : 0.75);
  if (isCloseup && camRig.closeupTarget) {
    desiredFocusX = (player.pos.x + camRig.closeupTarget.pos.x) * 0.5;
    desiredFocusZ = (player.pos.z + camRig.closeupTarget.pos.z) * 0.5;
  } else if (isBirdView) {
    desiredFocusX = player.pos.x * 0.45;
    desiredFocusZ = player.pos.z * 0.45;
  }
  camRig.focus.lerp(new THREE.Vector3(desiredFocusX, desiredFocusY, desiredFocusZ), 1 - Math.exp(-8.5 * dt));

  const sideOffset = state.decorateMode ? 2.1 : 0;
  const rightVec = new THREE.Vector3(Math.cos(camRig.yaw), 0, -Math.sin(camRig.yaw)).multiplyScalar(sideOffset);
  const lookPoint = camRig.focus.clone().add(rightVec);

  const pitchRad = THREE.MathUtils.degToRad(camRig.pitchDeg);
  const horizDist = Math.cos(pitchRad) * camRig.dist;
  const vertDist = Math.sin(pitchRad) * camRig.dist;
  camera.position.set(
    lookPoint.x + Math.sin(camRig.yaw) * horizDist,
    lookPoint.y + vertDist,
    lookPoint.z + Math.cos(camRig.yaw) * horizDist
  );
  // 내려다보는 각도 24° 유지 + 캐릭터가 화면 중앙 하단에 오고 하늘/수평선이 시원하게 펼쳐짐
  const aimPoint = lookPoint.clone();
  if (!isBirdView && !isCloseup) aimPoint.y += 0.25;
  camera.lookAt(aimPoint);

  // 나무 채집 흔들림 반동(Spring Recoil) & 열매 재생성
  for (const tr of treeEntities) {
    if (tr.shakeTimer > 0) {
      tr.shakeTimer = Math.max(0, tr.shakeTimer - dt);
      const decay = tr.shakeTimer / 0.65;
      const sway = Math.sin(tr.shakeTimer * 36) * 0.14 * decay * tr.shakeDir;
      tr.mesh.rotation.z = sway;
      tr.mesh.rotation.x = sway * 0.5;
    } else {
      tr.mesh.rotation.z = THREE.MathUtils.lerp(tr.mesh.rotation.z, 0, dt * 8);
      tr.mesh.rotation.x = THREE.MathUtils.lerp(tr.mesh.rotation.x, 0, dt * 8);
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

  // 나무·밭에서 포물선으로 통통 튀어나오는 목재/열매 드롭 물리
  for (let i = poppingDrops.length - 1; i >= 0; i--) {
    const d = poppingDrops[i];
    d.age += dt;
    d.vy -= 12.5 * dt;
    d.mesh.position.x += d.vx * dt;
    d.mesh.position.y += d.vy * dt;
    d.mesh.position.z += d.vz * dt;
    d.mesh.rotation.x += dt * 5;
    d.mesh.rotation.z += dt * 4;
    const gy = getTerrainHeightWorld(d.mesh.position.x, d.mesh.position.z) + 0.14;
    if (d.mesh.position.y < gy) {
      d.mesh.position.y = gy;
      d.vy = Math.abs(d.vy) * 0.42;
      d.vx *= 0.72;
      d.vz *= 0.72;
    }
    if (d.age > 0.55) {
      // 캐릭터 쪽으로 쏙 빨려 들어오는 획득 연출
      d.mesh.position.lerp(new THREE.Vector3(player.pos.x, player.pos.y + 0.7, player.pos.z), Math.min(1, dt * 9));
    }
    if (d.age >= d.maxAge) {
      scene.remove(d.mesh);
      poppingDrops.splice(i, 1);
    }
  }

  // 생물 & 폭포 & 파티클 생동감 업데이트
  const tSec = now * 0.001;
  for (const f of fishEntities) {
    f.mesh.position.x = f.baseX + Math.sin(tSec * 1.3 + f.phase) * 0.65;
    f.mesh.position.z = f.baseZ + Math.cos(tSec * 1.1 + f.phase) * 0.65;
    f.mesh.position.y = (f.baseY ?? 0.02);
    f.mesh.rotation.y = Math.atan2(Math.cos(tSec * 1.3 + f.phase), -Math.sin(tSec * 1.1 + f.phase));
    if (f.mesh.userData?.ripple) {
      const rs = 0.85 + Math.sin(tSec * 3.5 + f.phase) * 0.25;
      f.mesh.userData.ripple.scale.set(rs, rs, 1);
    }
  }
  for (const b of bugEntities) {
    b.mesh.position.x = b.baseX + Math.cos(tSec * 1.8 + b.phase) * 1.1;
    b.mesh.position.z = b.baseZ + Math.sin(tSec * 1.5 + b.phase) * 1.1;
    b.mesh.position.y = getTerrainHeightWorld(b.mesh.position.x, b.mesh.position.z) + 0.85 + Math.sin(tSec * 4 + b.phase) * 0.18;
  }
  if (planetRefs?.waterfallMeshes) {
    planetRefs.waterfallMeshes.forEach((wm, idx) => {
      wm.scale.y = 1 + Math.sin(tSec * 6 + idx) * 0.04;
    });
  }
  if (planetRefs?.waveMeshes) {
    planetRefs.waveMeshes.forEach((wv) => {
      const s = wv.baseScale + Math.sin(tSec * 1.65 + wv.phase) * 0.045;
      wv.mesh.scale.x = s;
      wv.mesh.scale.y = s;
      wv.mesh.position.y = wv.baseY + Math.sin(tSec * 1.65 + wv.phase) * 0.05;
    });
  }
  if (weatherParticles) {
    weatherParticles.rotation.y += dt * 0.03;
    weatherParticles.position.y = state.weather === 'rain' ? -((tSec * 4) % 4) : Math.sin(tSec * 0.8) * 0.25;
  }

  for (let i = fxParticles.length - 1; i >= 0; i--) {
    const p = fxParticles[i];
    p.life -= dt;
    if (p.gravity) p.vel.y -= p.gravity * dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    p.mesh.material.opacity = Math.max(0, Math.min(1, p.life * 1.25));
    if (p.life <= 0) { scene.remove(p.mesh); fxParticles.splice(i, 1); }
  }

  // Stage 3 공사 먼지 퍼프 & 문스톤 별바다 에디션 오라 회전 애니메이션
  if (buildPlotMesh?.userData?.dustGroup) {
    buildPlotMesh.userData.dustGroup.position.y = Math.sin(tSec * 2.6) * 0.12;
    buildPlotMesh.userData.dustGroup.rotation.y += dt * 0.5;
  }
  if (planetRefs?.buildingMeshes) {
    planetRefs.buildingMeshes.forEach((bm) => {
      if (bm.userData?.auraPoints) bm.userData.auraPoints.rotation.y += dt * 0.65;
    });
  }
  placedMeshes.forEach((pm) => {
    if (pm.userData?.auraPoints) pm.userData.auraPoints.rotation.y += dt * 0.75;
  });

  tickCropsAndCrossbreeding(dt);
  tickPrompt();

  if (!introActive && !dressupStudio?.open) {
    passiveAcc += dt;
    if (passiveAcc >= 2.5) {
      passiveAcc = 0;
      const { inc } = computeDecorStats();
      if (inc > 0 && state.builtNewCottage) state.coins += Math.max(1, Math.round(inc * 0.05));
      updateHUD();
    }
  }

  // [🎉 새 도구 획득!] 3D 회전 캔버스 렌더링
  if (toolUnlockStage && !document.getElementById('pp-tool-unlock-modal')?.classList.contains('hidden')) {
    toolUnlockStage.holder.children.forEach((ch, idx) => {
      ch.rotation.y += dt * 1.9;
      ch.position.y = Math.sin(tSec * 3.0 + idx) * 0.06;
    });
    toolUnlockStage.renderer.render(toolUnlockStage.scene, toolUnlockStage.camera);
    return;
  }

  // STEP 6: 『쁘띠 플래닛』 풀 3D 정면 드레스업 스튜디오 렌더링
  if (dressupStudio?.open) {
    dressupStudio.yaw = THREE.MathUtils.lerp(dressupStudio.yaw, dressupStudio.targetYaw, 1 - Math.exp(-10 * dt));
    if (dressupStudio.waveTimer > 0) dressupStudio.waveTimer = Math.max(0, dressupStudio.waveTimer - dt);
    if (dressupStudio.mesh) {
      dressupStudio.mesh.rotation.y = dressupStudio.yaw;
      applyAvatarJointAnimation(dressupStudio.mesh, {
        studioIdle: true,
        waveTimer: dressupStudio.waveTimer
      }, now);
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

  if (composer) {
    composer.render();
  } else {
    renderer.render(scene, camera);
  }
}

// ==================== 2단계 인트로 시퀀스 & 새 게임/이어하기 제어 ====================
function setupTwoStageIntro() {
  const overlay = document.getElementById('pp-intro-overlay');
  const whiteSplash = document.getElementById('pp-intro-white-splash');
  const loadTxt = document.getElementById('pp-intro-load-txt');
  const loadPct = document.getElementById('pp-intro-load-pct');
  const loadFill = document.getElementById('pp-intro-load-fill');
  const loaderCard = document.getElementById('pp-intro-loader-card');
  const btnRow = document.getElementById('pp-intro-btn-row');
  const btnNew = document.getElementById('pp-btn-new-game');
  const btnContinue = document.getElementById('pp-btn-continue-game');

  if (!overlay) {
    introActive = false;
    return;
  }

  let pct = 18;
  let glbDone = false;
  const setProgress = (val, label) => {
    pct = Math.max(pct, Math.min(100, Math.round(val)));
    if (loadFill) loadFill.style.width = `${pct}%`;
    if (loadPct) loadPct.textContent = `${pct}%`;
    if (loadTxt) loadTxt.textContent = `${label} ${pct}%`;
  };

  // 첫 실제 페인트 직후부터 정확히 1.8초 동안 1단계 순백색 스튜디오 심볼 로고 노출 후 페이드 아웃
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      setTimeout(() => {
        whiteSplash?.classList.add('hide');
      }, 1800);
    });
  });

  const progInterval = setInterval(() => {
    if (glbDone) return;
    if (pct < 88) setProgress(pct + 9, '월드 에셋 구성 중...');
  }, 180);

  const revealStartButtons = () => {
    clearInterval(progInterval);
    if (loadFill) loadFill.style.transition = 'none';
    setProgress(100, '월드 에셋 구성 완료!');
    const hasSave = hasSavedGameData();
    btnContinue?.classList.toggle('hidden', !hasSave);
    setTimeout(() => {
      if (loaderCard) loaderCard.style.opacity = '0.94';
      btnRow?.classList.remove('hidden');
    }, 180);
  };

  preloadPetitGLBModels(() => {
    glbDone = true;
    rebuildWorld();
    refreshAvatarVisuals();
    revealStartButtons();
  }).catch(() => {
    glbDone = true;
    revealStartButtons();
  });

  const dismissIntro = (welcomeMsg) => {
    introActive = false;
    overlay.classList.add('fade-out');
    setTimeout(() => {
      overlay.remove();
    }, 580);
    if (welcomeMsg) showToast(welcomeMsg);
  };

  btnNew?.addEventListener('click', () => {
    resetToNewGame();
    dismissIntro('🌱 새 행성에서 새로운 생활을 시작합니다! 주변 나무와 밭을 살펴보세요 ✨');
  });

  btnContinue?.addEventListener('click', () => {
    loadState();
    rebuildWorld();
    refreshAvatarVisuals();
    applyAtmosphere();
    updateHUD();
    dismissIntro('🪐 저장된 별바다 행성으로 돌아왔어요!');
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
    refreshAvatarVisuals,
    updateHUD,
    openModal,
    closeModal,
    togglePlanetMaker,
    applyAtmosphere,
    renderCatalogCards,
    enterOrExitHouse,
    infuseHouseWithMineral,
    waterAllCrops: () => {
      state.cropPlots.forEach((p) => { if (p.cropId) p.watered = true; mountCropPlot(p); });
    },
    spawnExtraMeteors: (cnt) => {
      for (let i = 0; i < cnt; i++) {
        const ox = (Math.random() - 0.5) * 26;
        const oz = (Math.random() - 0.5) * 26;
        const id = `meteor_${Date.now()}_${i}`;
        const m = buildStarOreMesh(id, false);
        m.position.set(ox, getTerrainHeightWorld(ox, oz), oz);
        if (worldGroup) worldGroup.add(m);
        resourceNodes.push({ id, kind: 'star_ore', mesh: m, x: ox, z: oz });
      }
    },
    applyBlueprintToZone: (bp) => {
      const targetZone = bp.scope || state.currentZone;
      if (targetZone !== state.currentZone) enterOrExitHouse(targetZone);
      const arr = targetZone === 'indoor' ? state.indoorPlaced : state.planetPlaced;
      arr.length = 0;
      bp.items.forEach((it, idx) => arr.push({
        uid: `bp_${Date.now()}_${idx}`,
        catalogId: it.catalogId,
        pos: [...it.pos],
        rotY: it.rotY || 0,
        lightOn: it.lightOn !== false,
        blindOpen: it.blindOpen !== false
      }));
      rebuildWorld();
      saveState();
      showToast(`✨ '${bp.name}' 설계도가 적용되었어요!`);
    }
  });

  renderCategoryTabs();
  renderCatalogCards();
  initThree();
  bindEvents();
  syncRadialWheelUI(state.activeTool || 'hand');
  updateHUD();
  renderCatalogCards();

  // 2단계 인트로(로고 스플래시 -> 메인 배경 로딩 -> 새 게임 / 이어하기) 구동
  setupTwoStageIntro();

  window.__ppDebug = {
    player,
    state,
    camera,
    camRig,
    scene,
    renderer,
    composer,
    ssaoPass,
    resetToNewGame,
    getLogicalViewport,
    treeEntities,
    fishEntities,
    cropMeshes,
    getResourceNodes: () => resourceNodes,
    getPlanetRefs: () => planetRefs,
    getIndoorRefs: () => indoorRefs,
    getWorldAvatarMesh: () => worldAvatarMesh,
    getLoadedGLBStatus,
    PLAYER_UNIT_HEIGHT,
    systems,
    CRAFT_MATERIALS,
    RADIAL_TOOLS,
    openRadialWheel,
    closeRadialWheel,
    openDressupStudio,
    closeDressupStudio,
    isToolUnlocked,
    checkAndTriggerQuestUnlocks,
    advanceCottageConstruction,
    infuseHouseWithMineral,
    enterCloseupCamera,
    exitCloseupCamera,
    handleContextInteraction,
    constructNewCottageOnPlot,
    toggleDecorateMode,
    enterOrExitHouse,
    getWorldObstacleColliders,
    isPlacementBlocked,
    placeCurrentGhost,
    setGhostCatalogItem,
    selectQuickTool
  };

  requestAnimationFrame(animate);
}

bootstrap();
