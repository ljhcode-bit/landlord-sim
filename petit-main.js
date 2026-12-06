// 쁘띠 플래닛(Petit Planet) — 보송보송 벨벳 초원 · 2톤 망고거목 & 골드 단풍 · 파스텔 아쿠아 해변 · 소프트 플로팅 UI · 72 BPM 힐링 BGM · 오토 체이스 카메라 & 강체 콜라이더 메인 엔진
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import {
  CRAFT_MATERIALS,
  REFINERY_STATIONS,
  RARE_MINERAL_EDITIONS,
  PLANET_ORIGINS,
  SEASONS,
  WISH_SEED_STAGES,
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
  getOrganicShorelineZ,
  getSmoothBeachSlopeOffset,
  buildPlanetTerrainMesh,
  buildRefineryStationMesh,
  buildLushGiantTreeMesh,
  buildQuestNavigationRig,
  buildCocoGuideMesh,
  buildShippingBoxMesh,
  buildCustomWorldTreeMesh,
  buildCropPlotMesh,
  buildMintTargetGridFrame,
  buildHumbleStarterCabinMesh,
  buildHouseConstructionMesh,
  buildTwigNodeMesh,
  buildSandMoundMesh,
  buildSeawaterScoopMarkerMesh,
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

const SAVE_KEY = 'petit_planet_peaceful_meadow_v15';
const STARTER_CABIN_POS = { x: -13.2, z: -6.4 };
const SHIPPING_BOX_POS = { x: -10.2, z: 0.4 };
const COCO_GUIDE_POS = { x: 2.6, z: 2.2 };

// ==================== STEP 5.1: 『Peaceful Ambient Audio Engine』 (72 BPM 펠트 피아노 + 칼림바 오르골 + 산들바람 + 새소리) ====================
function createPeacefulAmbientAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let delayNode = null;
  let delayFeedback = null;
  let windSource = null;
  let windGain = null;
  let lfoOsc = null;
  let schedulerTimer = null;
  let enabled = true;
  let running = false;
  let stepIndex = 0;

  // 72 BPM (1박 = 0.8333초, 8분음표 1스텝 = 0.4167초) — Cmaj7 -> Fmaj7 -> Am7 -> G6 평화로운 진행
  const STEP_MS = Math.round((60 / 72 / 2) * 1000);
  const CHORD_PROGRESSION = [
    { root: 261.63, notes: [261.63, 329.63, 392.00, 493.88], melody: [523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 659.25, 523.25] },
    { root: 174.61, notes: [174.61, 261.63, 349.23, 440.00], melody: [523.25, 587.33, 698.46, 587.33, 523.25, 440.00, 523.25, 587.33] },
    { root: 220.00, notes: [220.00, 261.63, 329.63, 392.00], melody: [659.25, 587.33, 523.25, 440.00, 523.25, 659.25, 587.33, 523.25] },
    { root: 196.00, notes: [196.00, 246.94, 293.66, 329.63], melody: [587.33, 523.25, 493.88, 392.00, 440.00, 493.88, 523.25, 587.33] }
  ];

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = enabled ? 0.36 : 0.0;
    masterGain.connect(ctx.destination);

    // 포근한 공간 잔향용 에코 딜레이
    delayNode = ctx.createDelay(1.0);
    delayNode.delayTime.value = 0.38;
    delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.24;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1350;

    delayNode.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayFilter.connect(masterGain);

    // 초원 산들바람 핑크 노이즈 레이어
    const bufLen = ctx.sampleRate * 3;
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.25;
    }

    windSource = ctx.createBufferSource();
    windSource.buffer = noiseBuf;
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 420;
    windFilter.Q.value = 0.85;

    lfoOsc = ctx.createOscillator();
    lfoOsc.frequency.value = 0.11;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;
    lfoOsc.connect(lfoGain);
    lfoGain.connect(windFilter.frequency);

    windGain = ctx.createGain();
    windGain.gain.value = 0.045;

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);

    windSource.start();
    lfoOsc.start();
    return ctx;
  }

  function playFeltPianoChord(freqs, now) {
    if (!ctx || !enabled) return;
    freqs.forEach((f, idx) => {
      const t0 = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      osc.type = 'triangle';
      sub.type = 'sine';
      osc.frequency.setValueAtTime(f, t0);
      sub.frequency.setValueAtTime(f * 0.5, t0);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(860, t0);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(0.055, t0 + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0008, t0 + 2.9);

      osc.connect(lp);
      sub.connect(lp);
      lp.connect(env);
      env.connect(masterGain);
      env.connect(delayNode);

      osc.start(t0);
      sub.start(t0);
      osc.stop(t0 + 3.0);
      sub.stop(t0 + 3.0);
    });
  }

  function playKalimbaNote(freq, now) {
    if (!ctx || !enabled) return;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    osc.type = 'sine';
    overtone.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.frequency.setValueAtTime(freq * 2.0, now);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.14, now);
    overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.072, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0008, now + 1.35);

    osc.connect(env);
    overtone.connect(overGain);
    overGain.connect(env);
    env.connect(masterGain);
    env.connect(delayNode);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 1.42);
    overtone.stop(now + 0.26);
  }

  function playGentleBirdChirp(now) {
    if (!ctx || !enabled) return;
    const base = 1560 + Math.random() * 320;
    [0, 0.16].forEach((offset, i) => {
      const t0 = now + offset;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * (i === 0 ? 1.0 : 1.18), t0);
      osc.frequency.exponentialRampToValueAtTime(base * (i === 0 ? 1.24 : 1.36), t0 + 0.09);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(0.018, t0 + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.12);

      osc.connect(env);
      env.connect(delayNode);
      osc.start(t0);
      osc.stop(t0 + 0.14);
    });
  }

  function tickStep() {
    if (!ctx || !enabled || ctx.state !== 'running') return;
    const now = ctx.currentTime + 0.03;
    const barIdx = Math.floor(stepIndex / 8) % CHORD_PROGRESSION.length;
    const beatInBar = stepIndex % 8;
    const chord = CHORD_PROGRESSION[barIdx];

    if (beatInBar === 0) {
      playFeltPianoChord(chord.notes, now);
    }
    if (beatInBar % 2 === 0 || Math.random() < 0.45) {
      const note = chord.melody[beatInBar % chord.melody.length];
      playKalimbaNote(note, now);
    }
    if (stepIndex % 24 === 14 && Math.random() < 0.72) {
      playGentleBirdChirp(now + 0.12);
    }
    stepIndex++;
  }

  function startIfAllowed() {
    if (!enabled) return;
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    if (!running) {
      running = true;
      tickStep();
      schedulerTimer = setInterval(tickStep, STEP_MS);
    }
  }

  function toggle() {
    enabled = !enabled;
    const c = ensureContext();
    if (c && masterGain) {
      if (enabled) {
        if (c.state === 'suspended') c.resume().catch(() => {});
        masterGain.gain.setTargetAtTime(0.36, c.currentTime, 0.15);
        startIfAllowed();
      } else {
        masterGain.gain.setTargetAtTime(0.0001, c.currentTime, 0.12);
      }
    }
    return enabled;
  }

  function playSoftChime(freq = 659.25) {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    playKalimbaNote(freq, ctx.currentTime + 0.01);
  }

  return {
    startIfAllowed,
    toggle,
    playSoftChime,
    isEnabled: () => enabled
  };
}

const ambientAudio = createPeacefulAmbientAudioEngine();

// ==================== STEP 1, 2.3 & 3: 평화로운 파스텔 석축 테라스 & 심리스 초원 지형 ====================
function createDefaultOpenFieldTerrain() {
  const grid = [];
  for (let gz = 0; gz < GRID_N; gz++) {
    const row = [];
    for (let gx = 0; gx < GRID_N; gx++) {
      let h = 0;
      let water = false;
      let waterfall = false;
      let decal = null;

      // 북쪽 배경에 레퍼런스(image_235868.png)와 동일한 파스텔 자연석 축대 테라스 + 초록 생울타리 형성
      if (gz <= 1) h = 2;
      else if (gz === 2 || gz === 3) h = 1;

      // 좌우 가장자리 부드러운 언덕 감싸기
      if (gx <= 1 && gz < 16) h = Math.max(h, 2);
      else if (gx === 2 && gz < 14) h = Math.max(h, 1);

      if (gx >= 22 && gz < 16) h = Math.max(h, 2);
      else if (gx === 21 && gz < 14) h = Math.max(h, 1);

      // 우측 동쪽의 잔잔한 시냇물 & 원목 다리
      if (gx === 19 && gz === 3) {
        h = 1;
        waterfall = true;
      }
      if (gx === 19 && gz >= 4 && gz <= 16) {
        h = 0;
        water = true;
        if (gz === 10 || gz === 11) decal = 'wood_bridge';
      }

      row.push({ h, water, waterfall, decal });
    }
    grid.push(row);
  }
  return grid;
}

function createStarterCropPlots() {
  return [
    { id: 'p0', x: -10.4, z: 4.6, tilled: false, cropId: null, watered: false, stage: 0, growTimer: 0 },
    { id: 'p1', x: -7.6, z: 4.6, tilled: false, cropId: null, watered: false, stage: 0, growTimer: 0 },
    { id: 'p2', x: -10.4, z: 7.4, tilled: false, cropId: null, watered: false, stage: 0, growTimer: 0 },
    { id: 'p3', x: -7.6, z: 7.4, tilled: false, cropId: null, watered: false, stage: 0, growTimer: 0 }
  ];
}

// STEP 2.2: 일반 거목(tree.glb)은 오직 평화로운 2가지 자연 톤(① 딥 그린 망고거목 80% / ② 햇살 골드 단풍 20%)만 배치!
function createStarterTrees() {
  return [
    // 정면 북쪽 테라스 앞 초원 (레퍼런스 구도 재현: 좌·중 딥그린 망고거목 2그루 + 우측 햇살 골드 은행/단풍 1그루!)
    { id: 'tr_0', x: -4.8, z: -9.4, variant: 'deep_green' },
    { id: 'tr_1', x: 3.4, z: -9.2, variant: 'deep_green' },
    { id: 'tr_2', x: 10.2, z: -8.2, variant: 'sunlit_gold' },

    // 외곽 숲 프레임 (70% 이상 탁 트인 잔디 여백 보장!)
    { id: 'tr_3', x: -17.6, z: -12.6, variant: 'deep_green' },
    { id: 'tr_4', x: -11.4, z: -15.2, variant: 'deep_green' },
    { id: 'tr_5', x: 16.4, z: -13.4, variant: 'deep_green' },
    { id: 'tr_6', x: -19.2, z: -1.8, variant: 'sunlit_gold' },
    { id: 'tr_7', x: -17.8, z: 8.8, variant: 'deep_green' },
    { id: 'tr_8', x: 15.2, z: -2.4, variant: 'deep_green' },
    { id: 'tr_9', x: 20.4, z: 3.8, variant: 'deep_green' },
    { id: 'tr_10', x: 14.8, z: 11.2, variant: 'sunlit_gold' },
    { id: 'tr_11', x: -14.8, z: 13.8, variant: 'deep_green' },
    { id: 'tr_12', x: -8.6, z: 13.8, variant: 'deep_green' },
    { id: 'tr_13', x: 16.2, z: 14.2, variant: 'deep_green' },
    { id: 'tr_14', x: -20.2, z: -8.8, variant: 'deep_green' }
  ];
}

function createDefaultState() {
  return {
    devMode: false,
    coins: 0,
    wateringCanCharges: 0,
    playerLevel: 1,
    natureExp: 0,
    currentZone: 'planet',
    planetOrigin: 'meadow',
    season: 'spring',
    stageId: 1,
    activeTool: 'hand',
    unlockedTools: ['hand', 'watering'],
    unlockedQuestIds: [],
    claimedMissionIds: [],
    pinnedMissionId: 'quest_1_pure_water',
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
    previewRotY: 0,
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
      sand: 0,
      brine: 0,
      wildflowers: 0,
      trees: 0,
      crops: 0,
      shipped: 0,
      fish: 0,
      minerals: 0,
      landscaped: 0
    },
    craftStats: {
      purifiedWater: 0,
      craftedPlank: 0,
      craftedFertilizer: 0,
      craftedSeaEssence: 0,
      forgedPrismCore: 0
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
let devBackupSnapshot = null;
let backupHomeSnapshot = null;
let systems = null;
let introActive = true;
let radialWheelOpen = false;
let cocoCloseupActive = false;
let manualToolHoldUntil = 0;
let lastManualLookAt = 0;

let isCameraLocked = false;
let inActionCutscene = false;
let actionSafetyTimer = null;

const photoMode = {
  active: false,
  zoomPct: 58,
  targetDist: 5.5,
  targetFov: 44,
  targetPitchDeg: 14.0,
  pinchActive: false,
  pinchStartDist: 0,
  pinchStartZoomPct: 58
};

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
let questNavRig = null;
let cocoGuideMesh = null;
let shippingBoxMesh = null;
let shippingBoxBounce = 0;
let cabinHouseMesh = null;
let mintTargetFrame = null;
let ghostGroup = null;
let stardustPoints = null;

const stationMeshes = new Map();
const cropMeshes = new Map();
const placedMeshes = new Map();
const treeEntities = [];
const resourceNodes = [];
const fishEntities = [];
const fxParticles = [];
const shockwaveRings = [];
const poppingDrops = [];

const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2(0, 0);
let currentSnapPose = null;
let currentTargetInfo = null;

let toolUnlockStage = null;
let dressupStudio = null;

const camRig = {
  yaw: 0.0,
  targetYaw: 0.0,
  pitchDeg: 11.5,
  targetPitchDeg: 11.5,
  dist: 5.8,
  targetDist: 5.8,
  fov: 48.0,
  focus: new THREE.Vector3(0, 1.0, 5.2)
};

const player = {
  pos: new THREE.Vector3(0, 0, 5.2),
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

const activeTouchPoints = new Map();

const joystick = {
  active: false,
  pointerId: null,
  originX: 0,
  originY: 0,
  vecX: 0,
  vecY: 0,
  maxRadius: 42
};

function shortestAngleDiff(fromAngle, toAngle) {
  return Math.atan2(Math.sin(toAngle - fromAngle), Math.cos(toAngle - fromAngle));
}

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
  toastTimer = setTimeout(() => el.classList.remove('show'), 2900);
}

// ==================== 카메라 액션 Lock 강제 해제 & 포토 모드 독립 줌 컨트롤러 ====================
function resetCameraActionState() {
  isCameraLocked = false;
  inActionCutscene = false;
  if (actionSafetyTimer) {
    clearTimeout(actionSafetyTimer);
    actionSafetyTimer = null;
  }
  if (!photoMode.active && camera) {
    camRig.targetDist = THREE.MathUtils.clamp(camRig.targetDist, 3.2, 14.0);
    camRig.fov = 48.0;
    camera.fov = 48.0;
    camera.updateProjectionMatrix();
  }
}

function cancelActionCameraTween() {
  cocoCloseupActive = false;
  document.getElementById('pp-coco-dialog')?.classList.add('hidden');
  state.precisionFarmMode = false;
  player.actionType = null;
  player.actionElapsed = 0;
  resetCameraActionState();
}

function applyPhotoZoomPercent(pct) {
  const clamped = THREE.MathUtils.clamp(Number(pct), 0, 100);
  photoMode.zoomPct = clamped;
  const t = clamped / 100;
  photoMode.targetDist = THREE.MathUtils.lerp(18.0, 1.8, t);
  photoMode.targetFov = THREE.MathUtils.lerp(70.0, 25.0, t);

  const slider = document.getElementById('pp-photo-zoom-slider');
  if (slider && Number(slider.value) !== Math.round(clamped)) {
    slider.value = String(Math.round(clamped));
  }
  const zoomLbl = document.getElementById('pp-photo-zoom-lbl');
  if (zoomLbl) {
    const mult = (1.0 + t * 2.0).toFixed(1);
    zoomLbl.textContent = `${mult}x`;
  }
  document.querySelectorAll('.pp-photo-preset-btn').forEach((btn) => {
    const pVal = Number(btn.dataset.photoPreset);
    btn.classList.toggle('active', Math.abs(pVal - clamped) < 12);
  });
}

function togglePhotoMode(forceVal) {
  const next = typeof forceVal === 'boolean' ? forceVal : !photoMode.active;
  cancelActionCameraTween();
  if (next && state.decorateMode) {
    toggleBuilderMode(false);
  }
  photoMode.active = next;
  document.getElementById('pp-btn-snap')?.classList.toggle('active', next);
  document.getElementById('pp-photo-mode-bar')?.classList.toggle('hidden', !next);

  if (next) {
    photoMode.targetPitchDeg = THREE.MathUtils.clamp(camRig.pitchDeg, 8.0, 36.0);
    applyPhotoZoomPercent(photoMode.zoomPct);
    showToast('📷 포토 모드 ON! 슬라이더·마우스 휠·핀치 줌으로 1.8m 초근접부터 18m 광각까지 촬영하세요!');
  } else {
    camRig.targetDist = 5.8;
    camRig.targetPitchDeg = 11.5;
    camRig.fov = 48.0;
    if (camera) {
      camera.fov = 48.0;
      camera.updateProjectionMatrix();
    }
    showToast('📷 포토 모드 종료 · 눈높이 3인칭 카메라 복귀');
  }
  updateHUD();
}

// ==================== 원클릭 개발자 모드 [🛠️ DEV: OFF / ON] 토글 ====================
function toggleDevMode(forceVal) {
  const next = typeof forceVal === 'boolean' ? forceVal : !state.devMode;
  if (next === state.devMode) return;

  if (next) {
    devBackupSnapshot = JSON.parse(JSON.stringify({
      coins: state.coins,
      wateringCanCharges: state.wateringCanCharges,
      unlockedTools: state.unlockedTools,
      unlockedQuestIds: state.unlockedQuestIds,
      claimedMissionIds: state.claimedMissionIds,
      neighborVisitUnlocked: state.neighborVisitUnlocked,
      inventory: state.inventory,
      discoveredIds: state.discoveredIds,
      craftStats: state.craftStats
    }));

    state.devMode = true;
    state.coins = 999999;
    state.wateringCanCharges = 5;
    state.neighborVisitUnlocked = true;
    state.unlockedTools = RADIAL_TOOLS.map((t) => t.id);

    for (const mat of CRAFT_MATERIALS) {
      state.inventory[mat.id] = 99;
      if (!state.discoveredIds.includes(mat.id)) state.discoveredIds.push(mat.id);
    }
    for (const crop of CROPS_CATALOG) {
      state.inventory[crop.id] = 99;
      if (!state.discoveredIds.includes(crop.id)) state.discoveredIds.push(crop.id);
    }
    for (const fk of ['fish_cloud_carp', 'fish_star_koi', 'fish_udon_puffer', 'fish_coral_clown']) {
      state.inventory[fk] = 99;
      if (!state.discoveredIds.includes(fk)) state.discoveredIds.push(fk);
    }

    syncRadialWheelUI(state.activeTool);
    updateHUD();
    showToast('🛠️ [DEV: ON] 모든 3D 도구 · 꾸미기 · 이웃마을 해금 + 999,999 G & 전 재료 99개 지급 완료!');
  } else {
    state.devMode = false;
    if (devBackupSnapshot) {
      state.coins = devBackupSnapshot.coins;
      state.wateringCanCharges = devBackupSnapshot.wateringCanCharges;
      state.unlockedTools = devBackupSnapshot.unlockedTools;
      state.unlockedQuestIds = devBackupSnapshot.unlockedQuestIds;
      state.claimedMissionIds = devBackupSnapshot.claimedMissionIds;
      state.neighborVisitUnlocked = devBackupSnapshot.neighborVisitUnlocked;
      state.inventory = devBackupSnapshot.inventory;
      state.discoveredIds = devBackupSnapshot.discoveredIds;
      state.craftStats = devBackupSnapshot.craftStats;
      devBackupSnapshot = null;
    }
    if (!isToolUnlocked(state.activeTool)) {
      state.activeTool = 'hand';
    }
    if (state.decorateMode && !isToolUnlocked('hammer')) {
      toggleBuilderMode(false);
    }
    syncRadialWheelUI(state.activeTool);
    updateHUD();
    saveState();
    showToast('🛠️ [DEV: OFF] 원래의 퀘스트 진행 상태로 복구되었어요!');
  }
}

function saveState() {
  if (state.visitingVillageId || state.devMode) return;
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
      devMode: false,
      cottageBuild: { ...def.cottageBuild, ...(parsed.cottageBuild || {}) },
      worldTree: {
        ...def.worldTree,
        ...(parsed.worldTree || {}),
        dna: { ...def.worldTree.dna, ...(parsed.worldTree?.dna || {}) }
      },
      gatherStats: { ...def.gatherStats, ...(parsed.gatherStats || {}) },
      craftStats: { ...def.craftStats, ...(parsed.craftStats || {}) },
      avatar: normalizeAvatarState(parsed.avatar || {}),
      visitingVillageId: null
    };
    if (!Array.isArray(merged.unlockedTools) || !merged.unlockedTools.includes('watering')) {
      merged.unlockedTools = Array.from(new Set([...(merged.unlockedTools || ['hand']), 'hand', 'watering']));
    }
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
  if (photoMode.active) togglePhotoMode(false);
  cocoCloseupActive = true;
  document.getElementById('pp-coco-dialog')?.classList.remove('hidden');
}

function closeCocoPrologueDialog() {
  cocoCloseupActive = false;
  state.prologueSeen = true;
  document.getElementById('pp-coco-dialog')?.classList.add('hidden');
  resetCameraActionState();
  saveState();
}

function resetToNewGame(triggerPrologue = true) {
  try {
    localStorage.clear();
  } catch (_) {}
  devBackupSnapshot = null;
  backupHomeSnapshot = null;
  photoMode.active = false;
  document.getElementById('pp-photo-mode-bar')?.classList.add('hidden');
  document.getElementById('pp-btn-snap')?.classList.remove('active');

  const fresh = createDefaultState();
  Object.keys(state).forEach((k) => { delete state[k]; });
  Object.assign(state, fresh);
  closeModal('pp-modal-subapp');

  player.pos.set(0.4, getTerrainHeightWorld(0.4, 5.2), 5.2);
  player.facingYaw = Math.PI * 0.96;
  camRig.yaw = 0.0;
  camRig.targetYaw = 0.0;
  camRig.pitchDeg = 11.5;
  camRig.targetPitchDeg = 11.5;
  camRig.dist = 5.8;
  camRig.targetDist = 5.8;
  camRig.fov = 48.0;
  manualToolHoldUntil = 0;
  resetCameraActionState();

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
  if (state.devMode) return true;
  if (toolId === 'hand' || toolId === 'watering') return true;
  return Array.isArray(state.unlockedTools) && state.unlockedTools.includes(toolId);
}

function getTerrainHeightWorld(wx, wz) {
  if (state.currentZone === 'indoor') return 0;
  const dome = getCurvedDomeOffset(wx, wz);
  const beachSlope = getSmoothBeachSlopeOffset(wx, wz);
  const baseGround = dome + beachSlope;

  const shoreZ = getOrganicShorelineZ(wx);
  if (wz > shoreZ - 0.3) {
    return baseGround;
  }

  const g = worldToGrid(wx, wz);
  if (!g) return baseGround;
  const cell = state.terrain[g.gz]?.[g.gx];
  if (!cell) return baseGround;
  if (cell.water) {
    return cell.decal === 'wood_bridge' ? baseGround + 0.14 : baseGround - 0.22;
  }
  return cell.h * ELEV_STEP + baseGround;
}

// ==================== STEP 5.3: 원기둥 강체 충돌체(Cylinder Rigid-Body Colliders) 물리 엔진 ====================
function resolveRigidCollisions(candidateX, candidateZ) {
  const playerR = 0.42;
  let rx = THREE.MathUtils.clamp(candidateX, -33.0, 33.0);
  let rz = THREE.MathUtils.clamp(candidateZ, -32.5, 30.0);

  if (state.currentZone !== 'planet') {
    const stg = SPACE_STAGES.find((s) => s.id === state.stageId) || SPACE_STAGES[0];
    const hw = (stg.width || 9.5) * 0.5 - 0.55;
    const hd = (stg.depth || 8.5) * 0.5 - 0.55;
    return {
      x: THREE.MathUtils.clamp(rx, -hw, hw),
      z: THREE.MathUtils.clamp(rz, -hd, hd),
      blocked: false
    };
  }

  // 1) 남쪽 아쿠아 바다: 발목 깊이의 얕은 해안선(shoreZ + 1.6m)까지만 첨벙거리며 들어가 바닷물 채수·낚시 가능, 깊은 바다 진입 차단!
  const maxWadeZ = getOrganicShorelineZ(rx) + 1.65;
  if (rz > maxWadeZ) {
    rz = maxWadeZ;
  }

  // 2) 2단 이상 수직 석축 단차 및 다리 없는 내륙 시냇물 방어
  const curG = worldToGrid(player.pos.x, player.pos.z);
  const nxtG = worldToGrid(rx, rz);
  if (nxtG && rz < getOrganicShorelineZ(rx) - 0.5) {
    const nxtCell = state.terrain[nxtG.gz]?.[nxtG.gx];
    const curCell = curG ? state.terrain[curG.gz]?.[curG.gx] : null;
    if (nxtCell?.water && nxtCell.decal !== 'wood_bridge') {
      rx = player.pos.x;
      rz = player.pos.z;
    } else if (curCell && nxtCell && !nxtCell.water && (nxtCell.h - (curCell.h || 0)) >= 2) {
      rx = player.pos.x;
      rz = player.pos.z;
    }
  }

  // 3) 원기둥 강체 장애물(세계수 화단 · 코티지 · 출하 상자 · 정제 설비 · 모든 나무 밑동 · 화분 · 그루터기) 미끄러짐 밀어내기!
  const pushOutCircle = (ox, oz, obsR) => {
    const minDist = playerR + obsR;
    const dx = rx - ox;
    const dz = rz - oz;
    const dSq = dx * dx + dz * dz;
    if (dSq < minDist * minDist) {
      const d = Math.sqrt(dSq);
      if (d < 0.0001) {
        rz = oz + minDist;
      } else {
        const push = (minDist - d) / d;
        rx += dx * push;
        rz += dz * push;
      }
    }
  };

  const wtLv = state.visitingVillageId ? 5 : (state.worldTree?.level || 0);
  pushOutCircle(0, 0, wtLv >= 3 ? 2.25 : 1.65);
  pushOutCircle(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z, 2.55);
  pushOutCircle(COCO_GUIDE_POS.x, COCO_GUIDE_POS.z, 0.58);

  if (!state.visitingVillageId) {
    pushOutCircle(SHIPPING_BOX_POS.x, SHIPPING_BOX_POS.z, 0.90);
    for (const stCfg of REFINERY_STATIONS) {
      pushOutCircle(stCfg.pos.x, stCfg.pos.z, 1.08);
    }
  }

  for (const tr of treeEntities) {
    pushOutCircle(tr.x, tr.z, 0.76);
  }

  if (planetRefs?.staticColliders) {
    for (const sc of planetRefs.staticColliders) {
      if (sc.kind === 'prop') {
        pushOutCircle(sc.x, sc.z, sc.r || 0.42);
      }
    }
  }

  for (const placed of state.planetPlaced) {
    const cat = FURNITURE_CATALOG.find((x) => x.id === placed.catalogId);
    if (!cat) continue;
    const sz = cat.size || [1.0, 1.0, 1.0];
    const rad = cat.isHouseScale ? 2.2 : Math.min(1.15, Math.max(0.38, Math.min(sz[0], sz[2]) * 0.42));
    pushOutCircle(placed.pos[0], placed.pos[2], rad);
  }

  return { x: rx, z: rz, blocked: false };
}

// ==================== STEP 4.1: 레퍼런스급 소프트 플로팅 파스텔 UI 마운트 ====================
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

    <!-- 파스텔 2단계 인트로 -->
    <div id="pp-intro-overlay">
      <div id="pp-intro-white-splash">
        <svg width="116" height="116" viewBox="0 0 120 120" fill="none" aria-label="Petit Planet Studio Logo">
          <circle cx="60" cy="64" r="42" fill="#F2FAE9" stroke="#56A33A" stroke-width="4"/>
          <path d="M24 76 C42 66, 78 66, 96 76 C88 96, 32 96, 24 76 Z" fill="#68B842"/>
          <rect x="55" y="46" width="10" height="26" rx="4" fill="#7A5C43"/>
          <circle cx="60" cy="38" r="20" fill="#78C248"/>
          <circle cx="46" cy="44" r="13" fill="#56A33A"/>
          <circle cx="74" cy="44" r="13" fill="#92D65E"/>
          <circle cx="88" cy="24" r="6" fill="#F2C94C"/>
        </svg>
        <div style="font-size:18px;font-weight:900;color:#3E6B2C;letter-spacing:0.06em;">PETIT PLANET STUDIO</div>
      </div>

      <div class="pp-intro-hero-box">
        <div class="pp-intro-badge">🌱 COZY VELVET MEADOW & REAL 3D LIFE SIM</div>
        <h1 class="pp-intro-title">쁘띠 플래닛 : 평화의 초원</h1>
        <p class="pp-intro-sub">보송보송 벨벳 잔디밭 · 새싹 후드 코디 · 아쿠아 해변 여과 & 소원의 세계수</p>

        <div id="pp-intro-loader-card">
          <div class="pp-intro-load-row">
            <span id="pp-intro-load-txt">리얼 3D GLB 에셋 준비 중...</span>
            <span id="pp-intro-load-pct">20%</span>
          </div>
          <div class="pp-intro-bar-bg"><div id="pp-intro-load-fill"></div></div>
        </div>

        <div id="pp-intro-btn-row" class="hidden">
          <button type="button" id="pp-btn-new-game" class="pp-intro-cta new-game">🌱 처음부터 시작 (새 게임)</button>
          ${hadSave ? `<button type="button" id="pp-btn-continue-game" class="pp-intro-cta continue-game">▶️ 이어서 하기</button>` : ''}
        </div>
      </div>
    </div>

    <!-- 레퍼런스급 소프트 플로팅 가로 HUD -->
    <div id="pp-hud-root">
      <!-- 좌상단: 크림 스탯 배지 + 핀(📌) 플로팅 임무 트래커 -->
      <div class="pp-hud-top-left">
        <div class="pp-stat-row">
          <div class="pp-stat-pill">🪙 <span id="pp-coin-val" class="gold-txt">0</span> G</div>
          <div class="pp-stat-pill">🌱 Lv.<span id="pp-lv-val">1</span></div>
          <div class="pp-stat-pill empty" id="pp-water-gauge-pill" title="물뿌리개 정제수 잔량">💧 <span id="pp-water-val">0/5</span></div>
          <div class="pp-stat-pill pp-interactive" id="pp-tree-title-pill" style="cursor:pointer;">🌳 <span id="pp-wt-short">빈 소원 화단</span></div>
          <button type="button" id="pp-btn-dev-toggle" title="개발자 즉시 해금 & 재료 99개 테스트 토글">🛠️ DEV: OFF</button>
        </div>

        <div id="pp-mission-tracker" class="pp-mission-guide pp-interactive" title="임무 노트 열기 (J)">
          <div class="pp-mission-pin-bar">
            <span class="pp-mission-note-chip">📋</span>
            <span class="pp-mission-pin-ico">📌</span>
          </div>
          <div class="pp-mission-float-lines">
            <span id="pp-mission-txt">해수 여과 & 소원의 새싹 깨우기</span>
            <span class="pp-mission-sub-hint"><span class="pp-mission-j-key">J</span> 임무 노트 보기</span>
          </div>
        </div>
      </div>

      <!-- 우상단: 검정 동그라미 제로! 크림·골드·파스텔 일러스트 메달리온 + 흰색 그림자 글씨 -->
      <div class="pp-hud-top-right">
        <button type="button" id="pp-top-bgm" class="pp-top-icon-btn pastel-mint" title="평화로운 힐링 BGM 켜기/끄기 (M)">
          <div class="pp-top-medallion"><span class="kcap">M</span><span class="ico" id="pp-bgm-ico">🎵</span></div>
          <span class="lbl" id="pp-bgm-lbl">힐링 BGM</span>
        </button>
        <button type="button" id="pp-top-neighbors" class="pp-top-icon-btn pastel-sky" title="이웃 마을 방문 (F2)">
          <div class="pp-top-medallion"><span class="kcap">F2</span><span class="ico">🏝️</span></div>
          <span class="lbl">이웃 마을</span>
        </button>
        <button type="button" id="pp-top-gallery" class="pp-top-icon-btn" title="생태·정제 도감 (L)">
          <div class="pp-top-medallion"><span class="kcap">L</span><span class="ico">📒</span></div>
          <span class="lbl">도감</span>
        </button>
        <button type="button" id="pp-top-bag" class="pp-top-icon-btn pastel-peach" title="가방 (B)">
          <div class="pp-top-medallion"><span class="kcap">B</span><span class="ico">🎒</span></div>
          <span class="lbl" id="pp-bag-count-lbl">가방</span>
        </button>
        <button type="button" id="pp-top-settings" class="pp-top-icon-btn" title="설정 및 리셋">
          <div class="pp-top-medallion"><span class="ico">⚙️</span></div>
          <span class="lbl">설정</span>
        </button>
      </div>

      <!-- 이웃 마을 방문 배너 -->
      <div id="pp-neighbor-visit-banner" class="hidden">
        <span id="pp-nv-label">🏝️ 이웃 초원 마을 방문 중</span>
        <button type="button" id="pp-btn-cheer-village" class="pp-btn pp-btn-butter" style="padding:4px 11px;font-size:11.5px;">💛 응원하기</button>
        <button type="button" id="pp-btn-return-home" class="pp-btn pp-btn-sage" style="padding:4px 11px;font-size:11.5px;">🏡 내 마을 복귀</button>
      </div>

      <!-- 코코 프롤로그 대화창 -->
      <div id="pp-coco-dialog" class="hidden">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
          <span style="background:linear-gradient(135deg,#FCE89C,#F2C94C);color:#4A381C;font-size:11.5px;font-weight:900;padding:3px 12px;border-radius:999px;">🌱 초원 가이드 · 코코 (Coco)</span>
          <span style="font-size:11px;font-weight:800;color:#5E8A38;">발밑 황금 화살표가 길을 안내해요</span>
        </div>
        <p style="margin:0 0 10px;font-size:13px;line-height:1.58;font-weight:700;color:#463A2A;">
          "평화로운 벨벳 초원에 오신 걸 환영해요! 중앙 화단의 소원의 씨앗을 깨우려면 먼저 남쪽 <strong style="color:#2084A8;">아쿠아 모래해변</strong>에서 바닷물과 고운 모래를 모으고, 나뭇가지와 함께 <strong style="color:#4E9A36;">해수 여과 정수기</strong>에서 맑은 생명수를 정제해 주세요!"
        </p>
        <div style="display:flex;justify-content:flex-end;">
          <button type="button" id="pp-coco-start-btn" class="pp-btn pp-btn-sage" style="padding:7px 18px;font-size:12.5px;">🌿 초원 산책 시작하기</button>
        </div>
      </div>

      <!-- 목표 지점 바운스 거리 배지 -->
      <div id="pp-quest-beacon-tag" class="hidden">▼ 15m · 목표</div>

      <!-- 월드 타겟 마커 & 농사 카드 -->
      <div id="pp-target-marker" class="hidden">
        <div class="pp-tm-ring"><div class="pp-tm-dot"></div></div>
        <div id="pp-interact-prompt">상호작용</div>
      </div>

      <div id="pp-crop-float-card" class="hidden">
        <div id="pp-crop-float-main">⏱ 1일 | <span class="mint-hl">벼 모종</span> | 수확: 0/1</div>
        <div id="pp-crop-float-sub" class="seed-row">💧 맑은 생명수 관수 전용 · [T 조감도]</div>
      </div>

      <!-- 포토 모드 실시간 확대/축소 슬라이더 -->
      <div id="pp-photo-mode-bar" class="hidden">
        <span style="font-size:12.5px;font-weight:900;color:#3E6B2C;">📷 포토 줌</span>
        <button type="button" id="pp-photo-zoom-out" class="pp-photo-preset-btn" title="축소">🔍 -</button>
        <input type="range" id="pp-photo-zoom-slider" min="0" max="100" value="58" aria-label="포토 줌 슬라이더" />
        <button type="button" id="pp-photo-zoom-in" class="pp-photo-preset-btn" title="확대">+</button>
        <span id="pp-photo-zoom-lbl" style="font-size:12px;font-weight:900;color:#B47618;min-width:34px;">2.2x</span>
        <button type="button" class="pp-photo-preset-btn" data-photo-preset="10">1x 광각</button>
        <button type="button" class="pp-photo-preset-btn active" data-photo-preset="58">2x 표준</button>
        <button type="button" class="pp-photo-preset-btn" data-photo-preset="96">3x 클로즈업</button>
        <button type="button" id="pp-photo-exit-btn" class="pp-btn pp-btn-sage" style="border-radius:999px;padding:5px 13px;font-size:11.5px;">✕ 닫기</button>
      </div>

      <!-- 중앙 소원의 씨앗 플로팅 바 -->
      <div id="pp-wish-quick-bar" class="hidden">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <strong id="pp-wq-title" style="font-size:13px;color:#3E7A2E;">🌱 빈 소원 화단</strong>
          <span id="pp-wq-exp" style="font-size:11.5px;font-weight:800;color:#2A7A96;">💧 맑은 물 0/5</span>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          <button type="button" id="pp-wq-water-btn" class="pp-btn pp-btn-sage" style="padding:5px 12px;font-size:12px;">🌱 씨앗 심기 / 💧 맑은 물주기</button>
          <button type="button" id="pp-wq-dna-btn" class="pp-btn pp-btn-butter" style="padding:5px 12px;font-size:12px;">🧪 정제 영양분 투입</button>
        </div>
      </div>

      <!-- 4단계 건축 & 프리즘 코어 바 -->
      <div id="pp-build-infuse-bar" class="hidden">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong id="pp-bi-title" style="font-size:12.5px;color:#463826;">🏡 동화풍 아늑한 코티지</strong>
          <span id="pp-bi-edition" style="font-size:11px;font-weight:800;color:#4E8A38;">일반 코티지</span>
        </div>
        <div style="height:8px;background:#EAE2D2;border-radius:999px;overflow:hidden;">
          <div id="pp-bi-fill" style="width:0%;height:100%;background:linear-gradient(90deg,#F2C94C,#78C248);"></div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" id="pp-bi-hammer-btn" class="pp-btn pp-btn-butter" style="padding:4px 10px;font-size:11.5px;">🔨 증축 (+25%)</button>
          <button type="button" id="pp-bi-enter-btn" class="pp-btn pp-btn-sage" style="padding:4px 10px;font-size:11.5px;">🚪 실내 입장</button>
          <button type="button" class="pp-btn" data-quick-infuse="star_crystal" style="padding:4px 8px;font-size:11px;background:#EBF5FE;">🔮 유리온실</button>
          <button type="button" class="pp-btn" data-quick-infuse="moonstone" style="padding:4px 8px;font-size:11px;background:#EEF0FA;">🌙 달빛정원</button>
          <button type="button" class="pp-btn" data-quick-infuse="sun_amber" style="padding:4px 8px;font-size:11px;background:#FCF8E6;">☀️ 햇살아틀리에</button>
        </div>
      </div>

      <!-- 좌하단: 조이스틱 + [📷 포토] · [🧭 나침반/조감도] -->
      <div id="pp-joystick-zone">
        <div id="pp-joy-base"><div id="pp-joy-knob"></div></div>
      </div>

      <div id="pp-play-bottom-bar" class="pp-hud-bottom-left">
        <button type="button" id="pp-btn-snap" class="pp-mini-pill-btn" title="포토 줌 카메라 (C)">📷 포토</button>
        <button type="button" id="pp-btn-compass" class="pp-mini-pill-btn" title="퀘스트 방향 정렬 & 조감도(T)">🧭 나침반 · 조감도(T)</button>
        <button type="button" id="pp-btn-zone-toggle" class="pp-mini-pill-btn hidden">🌿 초원으로 나가기</button>
      </div>

      <!-- 우하단: [🌱 코디] · [🔨 꾸미기] + 도구링 + 메인 액션 -->
      <div id="pp-right-cluster" class="pp-hud-bottom-right">
        <div style="display:flex;gap:6px;align-items:center;margin-right:2px;">
          <button type="button" id="pp-btn-mini-wardrobe" class="pp-mini-pill-btn">🌱 코디</button>
          <button type="button" id="pp-btn-decorate-open" class="pp-mini-pill-btn">🔨 꾸미기</button>
        </div>
        <button type="button" id="pp-btn-radial-toggle" class="pp-tool-ring-btn" title="8방향 도구 링 (Tab)">
          <span class="tab-badge">Tab</span>
          <img id="pp-slot-tool-thumb" alt="도구" />
          <span class="lbl">도구링</span>
        </button>
        <button type="button" id="pp-main-action-btn" title="스마트 액션 (E)">
          <img id="pp-main-action-thumb" alt="액션" />
          <span id="pp-main-action-label">맨손</span>
        </button>
      </div>

      <!-- 코지 크림 [🔨 꾸미기] 독 -->
      <div id="pp-builder-dock" class="hidden">
        <div class="pp-bd-header">
          <div class="pp-bd-tabs" id="pp-bd-tabs"></div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" id="pp-bd-rot-btn" class="pp-btn" style="padding:4px 9px;font-size:11px;">🔄 90° 회전(R)</button>
            <button type="button" id="pp-bd-expand-btn" class="pp-btn" style="padding:4px 9px;font-size:11px;">📐 실내 확장</button>
            <button type="button" id="pp-bd-close-btn" class="pp-btn pp-btn-sage" style="padding:4px 12px;font-size:11.5px;">✔ 완료</button>
          </div>
        </div>
        <div id="pp-bd-subbar" style="margin-bottom:4px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;"></div>
        <div class="pp-bd-cards" id="pp-bd-cards"></div>
      </div>
    </div>

    <!-- 8방향 도구 링 -->
    <div id="pp-radial-wheel-overlay">
      <div class="pp-radial-ring">${radialSlotsHtml}</div>
      <div id="pp-radial-center-pill">✋ 맨손</div>
    </div>

    <!-- 풀스크린 3D God-Ray 도구 해금 쇼케이스 -->
    <div id="pp-tool-unlock-modal" class="hidden">
      <div class="pp-godray-wheel"></div>
      <div class="pp-unlock-badge-top">✨ NEW TOOL UNLOCKED</div>
      <canvas id="pp-tool-unlock-canvas" width="440" height="300"></canvas>
      <div id="pp-unlock-title">🪓 3D 벌목 도끼 해금!</div>
      <button type="button" id="pp-btn-unlock-confirm">✨ 장착하기</button>
    </div>

    <!-- 초대형 재료 그림 카드 모달 -->
    <div id="pp-modal-subapp" class="pp-modal-backdrop hidden">
      <div class="pp-modal-panel">
        <div class="pp-modal-head">
          <span id="pp-subapp-title">정제소</span>
          <button type="button" class="pp-btn" data-close-modal="pp-modal-subapp">✕ 닫기</button>
        </div>
        <div id="pp-subapp-body" class="pp-modal-body"></div>
      </div>
    </div>

    <div id="pp-modal-expand" class="pp-modal-backdrop hidden">
      <div class="pp-modal-panel">
        <div class="pp-modal-head">
          <span>📐 실내 공간 확장</span>
          <button type="button" class="pp-btn" data-close-modal="pp-modal-expand">✕ 닫기</button>
        </div>
        <div id="pp-expand-body" class="pp-modal-body"></div>
      </div>
    </div>

    <!-- 정면 3D 코디 스튜디오 (새싹 후드 & 스타 스카프 탑재) -->
    <div id="pp-dressup-studio" class="hidden">
      <canvas id="pp-dressup-canvas"></canvas>
      <div class="pp-du-top-wrap">
        <div id="pp-du-cat-bar"></div>
      </div>
      <div class="pp-du-left-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong id="pp-du-cat-title" style="font-size:13px;color:#3E3326;">🌱 힐링 한벌옷</strong>
          <span style="font-size:10.5px;color:#7A6E5C;">360° 회전</span>
        </div>
        <div id="pp-du-thumb-grid" class="pp-du-thumb-grid"></div>
      </div>
      <div class="pp-du-right-panel">
        <div style="font-size:12.5px;font-weight:900;">🎨 부위별 파스텔 투톤 염색</div>
        <div class="pp-du-dye-tabs">
          <button type="button" id="pp-du-tab-c1" class="pp-du-dye-tab active"><span id="pp-du-dot-c1" class="pp-du-dye-dot"></span>🎨 1 메인</button>
          <button type="button" id="pp-du-tab-c2" class="pp-du-dye-tab"><span id="pp-du-dot-c2" class="pp-du-dye-dot"></span>🎨 2 포인트</button>
        </div>
        <div id="pp-du-swatch-grid" class="pp-du-swatch-grid"></div>
        <div class="pp-du-ombre-preview">
          <span>투톤 컬러 조화</span>
          <div id="pp-du-ombre-bar" class="pp-du-ombre-bar"></div>
        </div>
      </div>
      <div class="pp-du-bottom-bar">
        <button type="button" id="pp-du-btn-wave" class="pp-du-ctrl-pill">👋 인사 포즈</button>
        <button type="button" id="pp-du-btn-front" class="pp-du-ctrl-pill">🔄 정면 리셋</button>
        <button type="button" id="pp-du-btn-done" class="pp-du-save-btn">✨ 코디 적용 & 복귀</button>
      </div>
    </div>

    <div id="pp-toast"></div>
  `;
}

// ==================== Three.js 초기화 (포근하고 선명한 대자연 일광 라이팅) ====================
function initThree() {
  const wrap = document.getElementById('petit-planet-canvas-wrap');
  const vp = getLogicalViewport();

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xCBE7FA, 0.0042);

  camera = new THREE.PerspectiveCamera(48, vp.width / Math.max(1, vp.height), 0.15, 380);
  camera.position.set(0, 2.0, 11.0);

  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const glCtx = renderer.getContext();
  const dbgExt = glCtx.getExtension('WEBGL_debug_renderer_info');
  const renStr = dbgExt ? String(glCtx.getParameter(dbgExt.UNMASKED_RENDERER_WEBGL) || '') : '';
  const isSwiftShader = /swiftshader|llvmpipe|software/i.test(renStr);

  renderer.setPixelRatio(isSwiftShader ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(vp.width, vp.height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  wrap.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.HemisphereLight(0x9ED4FC, 0x4E8A3E, 1.85));
  scene.environment = pmrem.fromScene(envScene).texture;
  pmrem.dispose();

  skyDomeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(225, 32, 24),
    new THREE.MeshBasicMaterial({ map: getSkyGradientTexture('day', '#93CCFA'), side: THREE.BackSide, fog: false })
  );
  scene.add(skyDomeMesh);

  scene.add(new THREE.AmbientLight(0xFFFDF8, 0.34));

  hemiLight = new THREE.HemisphereLight(0xB6E0FE, 0x3D6E38, 0.72);
  hemiLight.position.set(0, 48, 0);
  scene.add(hemiLight);

  sunLight = new THREE.DirectionalLight(0xFFF9EC, 2.15);
  sunLight.position.set(28, 44, 24);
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

  rimLight = new THREE.DirectionalLight(0xDCEFFA, 0.58);
  rimLight.position.set(-24, 18, -26);
  scene.add(rimLight);

  // 초원 공중에 은은하게 떠다니는 작은 민들레 홀씨/햇살 먼지 45개 (과한 네온 입자 배제!)
  const pCnt = 45;
  const pArr = new Float32Array(pCnt * 3);
  for (let i = 0; i < pCnt; i++) {
    pArr[i * 3] = (Math.random() - 0.5) * 56;
    pArr[i * 3 + 1] = 0.7 + Math.random() * 5.2;
    pArr[i * 3 + 2] = (Math.random() - 0.5) * 44;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
  stardustPoints = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.22,
      map: getStardustGlowTexture(),
      color: 0xFFFDF0,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    })
  );
  scene.add(stardustPoints);

  mintTargetFrame = buildMintTargetGridFrame(2.62);
  mintTargetFrame.visible = false;
  scene.add(mintTargetFrame);

  questNavRig = buildQuestNavigationRig();
  scene.add(questNavRig);

  if (!isSwiftShader) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(vp.width, vp.height), 0.14, 0.38, 0.90);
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
  composer?.setSize(vp.width, vp.height);
  if (dressupStudio?.renderer) {
    dressupStudio.camera.aspect = vp.width / Math.max(1, vp.height);
    dressupStudio.camera.updateProjectionMatrix();
    dressupStudio.renderer.setSize(vp.width, vp.height);
  }
}

function applyAtmosphere() {
  if (!scene || !skyDomeMesh) return;
  const originCfg = PLANET_ORIGINS.find((o) => o.id === state.planetOrigin) || PLANET_ORIGINS[0];
  skyDomeMesh.material.map = getSkyGradientTexture('day', originCfg.skyDay);
  skyDomeMesh.material.needsUpdate = true;
  scene.fog.color.set(originCfg.fogDay || '#D4EEFC');
}

// ==================== 평화로운 벨벳 초원 · 2톤 자연 거목 · 아쿠아 모래해변 월드 구축 ====================
function rebuildWorld() {
  if (!scene) return;
  if (worldGroup) scene.remove(worldGroup);

  worldGroup = new THREE.Group();
  scene.add(worldGroup);

  stationMeshes.clear();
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

  let activeWt = state.worldTree;
  let activeHouseEdition = state.cottageBuild?.infusedMineral || null;
  let activeHouseUpgraded = Boolean(state.cottageBuild?.upgraded || state.builtNewCottage);

  if (state.visitingVillageId) {
    const nv = NEIGHBOR_VILLAGES.find((v) => v.id === state.visitingVillageId);
    if (nv) {
      activeWt = nv.worldTree;
      activeHouseEdition = nv.houseEdition;
      activeHouseUpgraded = true;
    }
  }

  // 1) 가시 풀·바둑판 줄무늬·구슬 0%! 보송보송 심리스 벨벳 잔디 & 파스텔 석축 생울타리 & 아쿠아 해변
  planetRefs = buildPlanetTerrainMesh(state.terrain);
  worldGroup.add(planetRefs.root);

  // 2) 오직 맵 정중앙 단 1그루 주인공 『소원의 세계수(world_tree.glb)』 (최대 2.5배 스케일 & 은은한 별빛 오라)
  worldTreeMesh = buildCustomWorldTreeMesh(activeWt);
  worldTreeMesh.position.set(0, getTerrainHeightWorld(0, 0), 0);
  worldGroup.add(worldTreeMesh);

  // 3) 3종의 리얼 .glb 정제·가공 설비
  if (!state.visitingVillageId) {
    for (const stCfg of REFINERY_STATIONS) {
      const stm = buildRefineryStationMesh(stCfg);
      const sy = getTerrainHeightWorld(stCfg.pos.x, stCfg.pos.z);
      stm.position.set(stCfg.pos.x, sy, stCfg.pos.z);
      stm.rotation.y = stCfg.rotY || 0;
      worldGroup.add(stm);
      stationMeshes.set(stCfg.id, stm);
    }
  }

  // 4) 초원 가이드 코코(coco.glb) & 출하 상자(shipping_box.glb)
  cocoGuideMesh = buildCocoGuideMesh();
  cocoGuideMesh.position.set(COCO_GUIDE_POS.x, getTerrainHeightWorld(COCO_GUIDE_POS.x, COCO_GUIDE_POS.z), COCO_GUIDE_POS.z);
  cocoGuideMesh.rotation.y = -0.45;
  worldGroup.add(cocoGuideMesh);

  shippingBoxMesh = buildShippingBoxMesh();
  shippingBoxMesh.position.set(SHIPPING_BOX_POS.x, getTerrainHeightWorld(SHIPPING_BOX_POS.x, SHIPPING_BOX_POS.z), SHIPPING_BOX_POS.z);
  shippingBoxMesh.rotation.y = 0.55;
  worldGroup.add(shippingBoxMesh);

  // 5) 코티지 하우스(house.glb)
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

  // 6) 물 고인 3D 텃밭
  for (const plot of state.cropPlots) {
    mountCropPlot(plot);
  }

  // 7) 평화로운 2톤 자연 거목(딥그린 망고거목 80% · 햇살 골드 단풍 20%) — 형광색 변이 없음!
  state.plantedTrees.forEach((tr) => {
    mountTreeEntity(tr);
  });

  // 8) STEP 3.2: 아쿠아 해변 물속 채수 포인트 · 모래사장 소라/모래 · 나무 밑동 은방울 백합 · 나뭇가지 · 언덕 자연석 광맥 · 바다 물고기
  const scoopXs = [-8.0, 0.0, 8.0];
  scoopXs.forEach((sx, i) => {
    const id = `scoop_${i}`;
    const sz = getOrganicShorelineZ(sx) + 1.35;
    const m = buildSeawaterScoopMarkerMesh(id);
    m.position.set(sx, -0.22, sz);
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'seawater_scoop', mesh: m, x: sx, z: sz, infinite: true });
  });

  const sandXs = [-11.0, -5.8, -1.2, 5.4, 11.2];
  sandXs.forEach((sx, i) => {
    const id = `sand_${i}`;
    const sz = getOrganicShorelineZ(sx) - 1.25;
    const m = buildSandMoundMesh(id);
    m.position.set(sx, getTerrainHeightWorld(sx, sz), sz);
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'sand_spot', mesh: m, x: sx, z: sz });
  });

  const twigCoords = [[-4.2, 4.0], [4.4, 3.8], [-2.8, -3.6], [5.2, -3.4], [-7.8, 0.9]];
  twigCoords.forEach(([tx, tz], i) => {
    const id = `twig_${i}`;
    const m = buildTwigNodeMesh(id);
    m.position.set(tx, getTerrainHeightWorld(tx, tz), tz);
    m.rotation.y = i * 1.1;
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'twig_spot', mesh: m, x: tx, z: tz });
  });

  // 나무 밑동 근처에만 조용히 피어난 하얀 은방울 백합 2~3송이 군락!
  const flowerCoords = [[-3.8, -7.8], [4.4, -7.8], [8.8, -6.8], [3.4, 5.8], [-5.6, 5.6]];
  flowerCoords.forEach(([fx, fz], i) => {
    const id = `wflower_${i}`;
    const m = buildWildflowerNodeMesh(id);
    m.position.set(fx, getTerrainHeightWorld(fx, fz), fz);
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'wildflower_spot', mesh: m, x: fx, z: fz });
  });

  const veinSpecs = [
    { x: -16.5, z: -17.2, type: 'raw_star_ore' },
    { x: 0.0, z: -18.6, type: 'raw_moonstone_ore' },
    { x: 15.8, z: -17.4, type: 'raw_amber_ore' },
    { x: -21.2, z: -6.5, type: 'raw_star_ore' },
    { x: 21.8, z: -6.8, type: 'raw_moonstone_ore' }
  ];
  veinSpecs.forEach((v, i) => {
    const id = `vein_${i}`;
    const m = buildMineralVeinMesh(id, v.type);
    m.position.set(v.x, getTerrainHeightWorld(v.x, v.z), v.z);
    worldGroup.add(m);
    resourceNodes.push({ id, kind: 'mineral_vein', mineralType: v.type, mesh: m, x: v.x, z: v.z });
  });

  // 모든 물고기와 [바다 물고기 낚시] 타겟은 반드시 100% 투명 파스텔 아쿠아 바다 수면 안쪽에만 스폰!
  const fishXs = [-11.5, -4.8, 2.2, 8.6, 15.2];
  fishXs.forEach((fx, i) => {
    const id = `fish_${i}`;
    const fz = getOrganicShorelineZ(fx) + 5.2 + (i % 2) * 1.4;
    const wy = -0.32;
    const m = buildFishShadowMesh(id);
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

function mountTreeEntity(trData) {
  if (!worldGroup || state.currentZone !== 'planet') return;
  const normVariant = trData.variant === 'sunlit_gold'
    ? 'sunlit_gold'
    : (trData.variant === 'round_bush' || trData.variant === 'monstera_pot')
      ? trData.variant
      : 'deep_green';
  const by = getTerrainHeightWorld(trData.x, trData.z);
  const m = buildLushGiantTreeMesh(trData.id, normVariant);
  m.position.set(trData.x, by, trData.z);
  worldGroup.add(m);
  if (normVariant === 'deep_green' || normVariant === 'sunlit_gold') {
    treeEntities.push({
      id: trData.id,
      variant: normVariant,
      mesh: m,
      x: trData.x,
      z: trData.z,
      baseY: by,
      fruitCount: normVariant === 'deep_green' ? 3 : 0,
      shakeTimer: 0,
      shakeDir: 1,
      respawnTimer: 0
    });
  } else if (planetRefs?.staticColliders && normVariant === 'monstera_pot') {
    planetRefs.staticColliders.push({ x: trData.x, z: trData.z, r: 0.42, kind: 'prop' });
  }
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

// ==================== 부드럽고 포근한 자연 친화 3D VFX 엔진 ====================
function triggerPlayerAction(type, duration = 0.82) {
  player.actionType = type;
  player.actionDuration = duration;
  player.actionElapsed = 0;
  if (actionSafetyTimer) clearTimeout(actionSafetyTimer);
  actionSafetyTimer = setTimeout(() => {
    resetCameraActionState();
  }, Math.ceil(duration * 1000) + 120);
}

function spawnShockwaveRing(pos, hex = '#64C5D3', startR = 0.35, endR = 2.8, duration = 0.78, yOffset = 0.10) {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(0.78, 1.0, 40),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(hex),
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(pos.x, pos.y + yOffset, pos.z);
  m.scale.setScalar(startR);
  scene.add(m);
  shockwaveRings.push({ mesh: m, startR, endR, age: 0, duration });
}

function spawnWorldTreeGrowthWave(wtLevel, profile) {
  const origin = new THREE.Vector3(0, getTerrainHeightWorld(0, 0) + 0.22, 0);
  const waveCols = ['#C8F29B', '#FFF2B8', '#BAEBF2'];
  const maxR = 8 + wtLevel * 3.5;
  waveCols.forEach((hex, idx) => {
    setTimeout(() => {
      if (!scene) return;
      spawnShockwaveRing(origin, hex, 1.0, maxR, 1.35, 0.14 + idx * 0.04);
    }, idx * 130);
  });
  spawnWorldTreeNutrientParticles(profile?.primarySpec?.auraHex || '#C8F29B');
  ambientAudio.playSoftChime(783.99);
}

function spawnBurst(pos, hex = '#78C248', count = 14) {
  const geo = new THREE.SphereGeometry(0.065, 8, 8);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.92 })
    );
    m.position.set(pos.x, pos.y + 0.65, pos.z);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 3.2, 1.7 + Math.random() * 2.0, (Math.random() - 0.5) * 3.2),
      gravity: 5.2,
      life: 0.82
    });
  }
}

function spawnVolumetricWaterPourVFX(fromPos, toPos) {
  const dir = new THREE.Vector3(toPos.x - fromPos.x, 0, toPos.z - fromPos.z);
  if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
  dir.normalize();

  const dropGeo = new THREE.SphereGeometry(0.05, 6, 6);
  const aquaCols = ['#7AD8E0', '#64C5D3', '#E0F7FA', '#FFFFFF'];

  for (let i = 0; i < 120; i++) {
    const frac = i / 120;
    const spreadAng = (Math.random() - 0.5) * 0.85;
    const cosA = Math.cos(spreadAng);
    const sinA = Math.sin(spreadAng);
    const sx = dir.x * cosA - dir.z * sinA;
    const sz = dir.x * sinA + dir.z * cosA;
    const speed = 1.9 + Math.random() * 2.3;

    const m = new THREE.Mesh(
      dropGeo,
      new THREE.MeshBasicMaterial({
        color: aquaCols[i % aquaCols.length],
        transparent: true,
        opacity: 0.90
      })
    );
    m.position.set(
      fromPos.x + dir.x * 0.52 + (Math.random() - 0.5) * 0.22,
      fromPos.y + 1.02 + Math.sin(frac * Math.PI) * 0.20,
      fromPos.z + dir.z * 0.52 + (Math.random() - 0.5) * 0.22
    );
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(sx * speed, 1.35 + Math.random() * 1.2, sz * speed),
      gravity: 6.8,
      life: 0.70 + Math.random() * 0.24
    });
  }

  spawnShockwaveRing(toPos, '#64C5D3', 0.25, 2.3, 0.75, 0.12);
  setTimeout(() => scene && spawnShockwaveRing(toPos, '#BAEBF2', 0.25, 2.7, 0.80, 0.14), 140);
  ambientAudio.playSoftChime(659.25);
}

function spawnSeawaterScoopVFX(pos) {
  spawnShockwaveRing(pos, '#7AD8E0', 0.3, 3.0, 0.85, 0.12);
  spawnShockwaveRing(pos, '#FFFFFF', 0.2, 2.1, 0.65, 0.15);
  const foamGeo = new THREE.SphereGeometry(0.07, 8, 8);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const m = new THREE.Mesh(
      foamGeo,
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#9CE3EC' : '#FFFFFF', transparent: true, opacity: 0.92 })
    );
    m.position.set(pos.x + Math.cos(a) * 0.38, pos.y + 0.20, pos.z + Math.sin(a) * 0.38);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(Math.cos(a) * (1.6 + Math.random()), 2.1 + Math.random() * 1.5, Math.sin(a) * (1.6 + Math.random())),
      gravity: 6.5,
      life: 0.78
    });
  }
  ambientAudio.playSoftChime(587.33);
}

function spawnStationRefineryVFX(stationId, accentHex = '#64C5D3') {
  const stm = stationMeshes.get(stationId);
  const basePos = stm ? stm.position.clone() : player.pos.clone();
  triggerPlayerAction('station_craft', 0.85);

  spawnShockwaveRing(basePos, accentHex, 0.4, 3.2, 0.90, 0.20);
  const orbGeo = new THREE.OctahedronGeometry(0.08, 0);
  for (let i = 0; i < 42; i++) {
    const frac = i / 42;
    const ang = frac * Math.PI * 5;
    const rad = 0.88 * (1 - frac * 0.45);
    const m = new THREE.Mesh(
      orbGeo,
      new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? '#FFF2A6' : accentHex,
        transparent: true,
        opacity: 0.95
      })
    );
    m.position.set(basePos.x + Math.cos(ang) * rad, basePos.y + 0.4 + frac * 2.0, basePos.z + Math.sin(ang) * rad);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(-Math.sin(ang) * 1.4, 2.0 + Math.random() * 1.4, Math.cos(ang) * 1.4),
      gravity: 1.5,
      spin: 7.0,
      life: 0.90
    });
  }
  ambientAudio.playSoftChime(783.99);
}

function spawnGoldCoinParticles(pos) {
  const coinGeo = new THREE.CylinderGeometry(0.10, 0.10, 0.032, 14);
  const coinMat = new THREE.MeshStandardMaterial({ color: '#F2C94C', roughness: 0.25, metalness: 0.75 });
  spawnShockwaveRing(pos, '#F2C94C', 0.3, 2.5, 0.70, 0.16);
  for (let i = 0; i < 20; i++) {
    const m = new THREE.Mesh(coinGeo, coinMat);
    m.position.set(pos.x, pos.y + 1.0, pos.z);
    m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 3.6, 3.2 + Math.random() * 2.2, (Math.random() - 0.5) * 3.6),
      gravity: 7.5,
      spin: 9.0,
      life: 1.0
    });
  }
  ambientAudio.playSoftChime(880.0);
}

function spawnSoilParticles(pos) {
  spawnShockwaveRing(pos, '#B8885C', 0.3, 2.2, 0.62, 0.10);
  const cubeGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
  const puffGeo = new THREE.SphereGeometry(0.16, 8, 8);

  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(
      cubeGeo,
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#6E4E36' : '#8C6239', roughness: 0.9, transparent: true, opacity: 0.95 })
    );
    m.position.set(pos.x + (Math.random() - 0.5) * 0.65, pos.y + 0.22, pos.z + (Math.random() - 0.5) * 0.65);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 2.8, 2.0 + Math.random() * 1.6, (Math.random() - 0.5) * 2.8),
      gravity: 7.4,
      spin: 6.5,
      life: 0.80
    });
  }
  for (let d = 0; d < 10; d++) {
    const a = (d / 10) * Math.PI * 2;
    const dm = new THREE.Mesh(
      puffGeo,
      new THREE.MeshBasicMaterial({ color: '#F5EFE6', transparent: true, opacity: 0.68 })
    );
    dm.position.set(pos.x + Math.cos(a) * 0.60, pos.y + 0.20, pos.z + Math.sin(a) * 0.60);
    scene.add(dm);
    fxParticles.push({
      mesh: dm,
      vel: new THREE.Vector3(Math.cos(a) * 1.4, 0.58, Math.sin(a) * 1.4),
      gravity: 0.4,
      life: 0.68
    });
  }
}

function spawnSeedArcParticles(fromPos, toPos) {
  spawnShockwaveRing(toPos, '#78C248', 0.25, 2.4, 0.78, 0.12);
  const seedGeo = new THREE.SphereGeometry(0.07, 8, 8);
  for (let i = 0; i < 20; i++) {
    const m = new THREE.Mesh(
      seedGeo,
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#F6E58D' : '#96D668',
        transparent: true,
        opacity: 0.95
      })
    );
    m.position.set(fromPos.x, fromPos.y + 0.95, fromPos.z);
    scene.add(m);
    const dx = (toPos.x - fromPos.x) + (Math.random() - 0.5) * 0.60;
    const dz = (toPos.z - fromPos.z) + (Math.random() - 0.5) * 0.60;
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(dx * 1.4, 2.5 + Math.random() * 1.0, dz * 1.4),
      gravity: 6.6,
      life: 0.82
    });
  }
  ambientAudio.playSoftChime(523.25);
}

function spawnAxeSlashAndLeafStormVFX(treePos, isGoldTree = false) {
  spawnShockwaveRing(treePos, isGoldTree ? '#E8C854' : '#68B842', 0.4, 2.8, 0.68, 0.16);
  const leafGeo = new THREE.PlaneGeometry(0.17, 0.10);
  const leafCols = isGoldTree
    ? ['#E8C854', '#D4B244', '#F5DF86', '#C5A83E']
    : ['#5E9E47', '#427E46', '#78C248', '#2E5E3E'];

  for (let i = 0; i < 55; i++) {
    const lm = new THREE.Mesh(
      leafGeo,
      new THREE.MeshBasicMaterial({
        color: leafCols[i % leafCols.length],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.94
      })
    );
    lm.position.set(
      treePos.x + (Math.random() - 0.5) * 2.5,
      treePos.y + 2.4 + Math.random() * 2.0,
      treePos.z + (Math.random() - 0.5) * 2.5
    );
    lm.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    scene.add(lm);
    fxParticles.push({
      mesh: lm,
      vel: new THREE.Vector3((Math.random() - 0.5) * 3.8, 0.6 + Math.random() * 1.5, (Math.random() - 0.5) * 3.8),
      gravity: 2.4,
      spin: 8.0,
      life: 1.1
    });
  }
}

function spawnCrystalMineShatterVFX(pos, hex = '#8AC8F2') {
  spawnShockwaveRing(pos, hex, 0.35, 3.0, 0.75, 0.18);
  const shardGeo = new THREE.OctahedronGeometry(0.11, 0);
  for (let i = 0; i < 32; i++) {
    const m = new THREE.Mesh(
      shardGeo,
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#FFF6C4' : hex,
        transparent: true,
        opacity: 0.95
      })
    );
    m.position.set(pos.x, pos.y + 0.72, pos.z);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 4.4, 2.4 + Math.random() * 2.6, (Math.random() - 0.5) * 4.4),
      gravity: 7.0,
      spin: 10.0,
      life: 0.88
    });
  }
}

function spawnWaterTornadoVFX(pos) {
  spawnShockwaveRing(pos, '#7AD8E0', 0.4, 3.6, 0.92, 0.15);
  const dropGeo = new THREE.SphereGeometry(0.08, 8, 8);
  for (let i = 0; i < 54; i++) {
    const frac = i / 54;
    const ang = frac * Math.PI * 7;
    const rad = 0.22 + frac * 1.05;
    const m = new THREE.Mesh(
      dropGeo,
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#7AD8E0' : '#FFFFFF',
        transparent: true,
        opacity: 0.92
      })
    );
    m.position.set(pos.x + Math.cos(ang) * rad, pos.y + frac * 2.8, pos.z + Math.sin(ang) * rad);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(-Math.sin(ang) * 2.1, 2.5 + Math.random() * 1.2, Math.cos(ang) * 2.1),
      gravity: 5.5,
      life: 0.85
    });
  }
  ambientAudio.playSoftChime(659.25);
}

function spawnWorldTreeNutrientParticles(hex = '#96D668') {
  const treeY = getTerrainHeightWorld(0, 0);
  spawnShockwaveRing(new THREE.Vector3(0, treeY, 0), hex, 0.6, 4.6, 0.95, 0.20);
  const orbGeo = new THREE.SphereGeometry(0.085, 8, 8);
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const m = new THREE.Mesh(
      orbGeo,
      new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.94 })
    );
    m.position.set(Math.cos(a) * 2.2, treeY + 0.5, Math.sin(a) * 2.2);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(-Math.cos(a) * 1.8, 2.8 + Math.random() * 1.6, -Math.sin(a) * 1.8),
      gravity: 0.4,
      life: 0.95
    });
  }
}

function spawnPoppingDrop(originPos, colorHex = '#8A6242', isLog = true) {
  const geo = isLog ? new THREE.CylinderGeometry(0.11, 0.11, 0.45, 10) : new THREE.SphereGeometry(0.16, 12, 10);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.52 }));
  if (!isLog) m.scale.set(0.85, 1.15, 0.82); // 탐스러운 망고 열매 비율!
  m.castShadow = true;
  m.position.set(originPos.x, originPos.y + 1.8, originPos.z);
  scene.add(m);
  const ang = Math.random() * Math.PI * 2;
  const spd = 1.7 + Math.random() * 1.3;
  poppingDrops.push({
    mesh: m,
    vx: Math.cos(ang) * spd,
    vy: 3.6 + Math.random() * 1.0,
    vz: Math.sin(ang) * spd,
    age: 0,
    maxAge: 1.05
  });
}

// ==================== 풀스크린 3D God-Ray 도구 해금 쇼케이스 ====================
function ensureToolUnlockStage() {
  if (toolUnlockStage) return toolUnlockStage;
  const canvas = document.getElementById('pp-tool-unlock-canvas');
  if (!canvas) return null;

  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(35, 440 / 300, 0.1, 30);
  cam.position.set(0, 0.12, 3.15);
  cam.lookAt(0, 0, 0);

  const ren = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  ren.setSize(440, 300);
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.12;

  sc.add(new THREE.AmbientLight(0xffffff, 0.70));
  const kl = new THREE.DirectionalLight(0xFFF8EA, 2.4);
  kl.position.set(3, 5, 4);
  sc.add(kl);
  const rl = new THREE.DirectionalLight(0x96D668, 1.2);
  rl.position.set(-3, 2, -3);
  sc.add(rl);

  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.02, 48),
    new THREE.MeshBasicMaterial({
      color: 0xF6E58D,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide
    })
  );
  auraRing.rotation.x = -Math.PI / 2.4;
  auraRing.position.y = -0.68;
  sc.add(auraRing);

  const holder = new THREE.Group();
  sc.add(holder);
  toolUnlockStage = { scene: sc, camera: cam, renderer: ren, holder, auraRing, equipToolId: null };
  return toolUnlockStage;
}

function showToolUnlockCelebration(questCfg) {
  const modal = document.getElementById('pp-tool-unlock-modal');
  const titleEl = document.getElementById('pp-unlock-title');
  if (!modal || !questCfg?.unlocksTools?.length) return;

  const stg = ensureToolUnlockStage();
  if (stg) {
    while (stg.holder.children.length) stg.holder.remove(stg.holder.children[0]);
    const tools = questCfg.unlocksTools;
    const spacing = tools.length === 1 ? 0 : (tools.length === 2 ? 0.95 : 0.82);
    tools.forEach((tid, idx) => {
      const m = build3DToolMesh(tid);
      const box = new THREE.Box3().setFromObject(m);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z, 0.5);
      m.position.sub(center);
      const wrap = new THREE.Group();
      wrap.add(m);
      wrap.position.x = (idx - (tools.length - 1) * 0.5) * spacing;
      wrap.rotation.z = -0.22;
      wrap.scale.setScalar(1.25 / maxDim);
      stg.holder.add(wrap);
    });
    stg.equipToolId = tools[0];
  }

  if (titleEl) titleEl.textContent = questCfg.unlockBannerTitle || '✨ 새 3D 도구 해금!';
  modal.classList.remove('hidden');
  spawnBurst(player.pos, '#F2C94C', 24);
  ambientAudio.playSoftChime(880.0);
  resetCameraActionState();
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
        state.coins += (m.rewardCoins || 150);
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

// ==================== 4단계 건축 & 코티지 에디션 진화 ====================
function advanceCottageConstruction() {
  if (state.visitingVillageId) return;
  if (!isToolUnlocked('hammer')) {
    showToast('🔒 집 증축은 [임무 3] 완료 시 해금되는 🔨 3D 건축 망치로 진행할 수 있어요!');
    return;
  }
  if (state.cottageBuild.upgraded) {
    enterOrExitHouse('indoor');
    return;
  }
  if (!state.devMode && state.cottageBuild.progress === 0 && (state.inventory.crafted_plank || 0) < 1 && (state.inventory.wood || 0) < 1) {
    showToast('🪵 착공을 위해 원목 또는 각목 1개 이상을 준비해 주세요!');
    return;
  }
  selectQuickTool('hammer', true);
  const sitePos = new THREE.Vector3(STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z), STARTER_CABIN_POS.z);
  player.facingYaw = Math.atan2(sitePos.x - player.pos.x, sitePos.z - player.pos.z);
  triggerPlayerAction('hammer_build', 0.80);
  spawnSoilParticles(sitePos);

  if (!state.devMode && (state.cottageBuild.progress === 0 || state.cottageBuild.progress === 50)) {
    if ((state.inventory.crafted_plank || 0) > 0) state.inventory.crafted_plank--;
    else if ((state.inventory.wood || 0) > 0) state.inventory.wood--;
  }

  state.cottageBuild.progress = Math.min(100, (state.cottageBuild.progress || 0) + 25);
  if (state.cottageBuild.progress >= 100) {
    state.cottageBuild.stage = 4;
    state.cottageBuild.upgraded = true;
    state.builtNewCottage = true;
    spawnGoldCoinParticles(sitePos);
    systems.grantNatureExp(50, '🏡 완공 축포! 동화풍 아늑한 코티지가 완성되었어요!');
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
  if (!state.devMode && (state.inventory[mineralId] || 0) < 1) {
    showToast(`🔮 먼저 [목재·세공 작업대]에서 원석을 세공해 ${ed.icon}${ed.mineralName}을(를) 만들어 주세요!`);
    return;
  }
  if (!state.devMode) state.inventory[mineralId]--;
  state.cottageBuild.infusedMineral = ed.editionId;
  const sitePos = new THREE.Vector3(STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z), STARTER_CABIN_POS.z);
  spawnCrystalMineShatterVFX(sitePos, ed.badgeColor);
  rebuildWorld();
  systems.grantNatureExp(45, `${ed.icon} 내 코티지가 【${ed.editionName}】으로 단장되었어요!`);
  checkAndTriggerQuestUnlocks();
  updateHUD();
  saveState();
}

function enterOrExitHouse(targetZone) {
  if (state.visitingVillageId && targetZone === 'indoor') {
    showToast('이웃 마을에서는 평화로운 야외 초원과 세계수를 감상해 보세요!');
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
    for (let gx = 7; gx <= 14; gx++) {
      grid[2][gx].h = 2;
      if (gx === 10) {
        grid[3][gx].waterfall = true;
        for (let gz = 4; gz <= 9; gz++) {
          grid[gz][gx].water = true;
          grid[gz][gx].h = 0;
          if (gz === 7) grid[gz][gx].decal = 'wood_bridge';
        }
      }
    }
  } else if (vil.id === 'sakura_forest') {
    for (let gx = 6; gx <= 16; gx++) {
      grid[9][gx].decal = 'stone_path';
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
  cancelActionCameraTween();
  document.getElementById('pp-builder-dock')?.classList.add('hidden');

  state.terrain = buildNeighborVillageLayout(vil);
  state.plantedTrees = createStarterTrees();

  player.pos.set(0, getTerrainHeightWorld(0, 7.2), 7.2);
  player.facingYaw = Math.PI;
  rebuildWorld();
  updateHUD();
  showToast(`✈️ ${vil.ownerName}님의 『${vil.villageName}』 도착!`);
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
  showToast('🏡 내 평화로운 벨벳 초원으로 돌아왔어요!');
}

// ==================== 채집 · 나무 흔들어 망고 수확 · 해수 채수 · 농사 ====================
function harvestTreeEntity(tree) {
  if (!tree || state.visitingVillageId) return;
  const origin = new THREE.Vector3(tree.x, tree.baseY, tree.z);
  const isGold = tree.variant === 'sunlit_gold';

  // 도끼 해금 전이거나 맨손일 때도 나무를 흔들어 수관에 매달린 탐스러운 망고 열매를 떨어뜨려 수확 가능!
  if (!isToolUnlocked('axe') || (state.activeTool === 'hand' && tree.fruitCount > 0)) {
    player.facingYaw = Math.atan2(tree.x - player.pos.x, tree.z - player.pos.z);
    triggerPlayerAction('pickup_celebrate', 0.72);
    tree.shakeTimer = 0.68;
    tree.shakeDir = Math.random() < 0.5 ? 1 : -1;
    spawnAxeSlashAndLeafStormVFX(origin, isGold);

    if (tree.fruitCount > 0) {
      tree.fruitCount--;
      const fm = (tree.mesh?.userData?.fruitMeshes || []).find((f) => f.visible);
      if (fm) fm.visible = false;
      spawnPoppingDrop(origin, '#F29A38', false);
      systems.addInv('herb_berry', 1);
      systems.grantNatureExp(12, '🥭 나무를 흔들어 수관의 [달콤 망고열매] +1 을 수확했어요!');
    } else {
      systems.addInv('twig', 1);
      systems.grantNatureExp(8, '🌿 나무를 흔들어 [나뭇가지] +1 획득! (원목 벌목은 [임무 1] 완료 후 🪓 도끼로 가능해요)');
    }
    checkAndTriggerQuestUnlocks();
    return;
  }

  selectQuickTool('axe', true);
  player.facingYaw = Math.atan2(tree.x - player.pos.x, tree.z - player.pos.z);
  triggerPlayerAction('axe_chop', 0.80);
  tree.shakeTimer = 0.72;
  tree.shakeDir = Math.random() < 0.5 ? 1 : -1;

  spawnAxeSlashAndLeafStormVFX(origin, isGold);
  spawnPoppingDrop(origin, '#8A6242', true);
  spawnPoppingDrop(origin, '#6E4B2E', true);

  if (tree.fruitCount > 0) {
    tree.fruitCount--;
    const fm = (tree.mesh?.userData?.fruitMeshes || []).find((f) => f.visible);
    if (fm) fm.visible = false;
    spawnPoppingDrop(origin, '#F29A38', false);
    systems.addInv('herb_berry', 1);
  } else {
    systems.addInv('acorn', 1);
  }

  systems.addInv('wood', 2);
  state.gatherStats.trees = (state.gatherStats.trees || 0) + 1;
  systems.grantNatureExp(16, '🪓 원목 채집 성공! 🪵 통나무 원목 +2 (작업대에서 튼튼한 각목으로 제재해 보세요!)');
  checkAndTriggerQuestUnlocks();
}

function harvestSinglePlot(plot) {
  const cfg = CROPS_CATALOG.find((c) => c.id === plot.cropId) || CROPS_CATALOG[0];
  player.facingYaw = Math.atan2(plot.x - player.pos.x, plot.z - player.pos.z);
  triggerPlayerAction('pickup_celebrate', 0.90);

  systems.addInv(cfg.id, 1);
  systems.addInv('clover', 1);
  state.gatherStats.crops = (state.gatherStats.crops || 0) + 1;

  const plotPos = new THREE.Vector3(plot.x, getTerrainHeightWorld(plot.x, plot.z) + 0.3, plot.z);
  spawnBurst(plotPos, '#F2C94C', 18);
  spawnShockwaveRing(plotPos, '#F6E58D', 0.3, 2.2, 0.68, 0.08);

  plot.cropId = null;
  plot.watered = false;
  plot.stage = 0;
  plot.growTimer = 0;
  mountCropPlot(plot);

  systems.grantNatureExp(20, `🌾 '${cfg.matureName}' 수확 완료! 📦 출하 상자에 판매하거나 조합대 재료로 쓰세요!`);
  checkAndTriggerQuestUnlocks();
}

function scoopSeawaterAtBeach(targetPos) {
  if (state.visitingVillageId) return;
  selectQuickTool('watering', true);
  player.facingYaw = Math.atan2(targetPos.x - player.pos.x, targetPos.z - player.pos.z);
  triggerPlayerAction('seawater_scoop', 0.88);
  spawnSeawaterScoopVFX(targetPos);

  systems.addInv('brine_water', 1);
  systems.addInv('seaweed', 1);
  state.gatherStats.brine = (state.gatherStats.brine || 0) + 1;
  systems.grantNatureExp(14, '🌊 투명한 아쿠아 물가에서 [짠 바닷물] 채수 완료! 모래·나뭇가지와 함께 정수기에서 여과하세요!');
  checkAndTriggerQuestUnlocks();
}

function collectResourceNode(node, idx) {
  if (state.visitingVillageId) return;
  if (node.kind === 'seawater_scoop') {
    scoopSeawaterAtBeach(node.mesh.position);
    return;
  }

  player.facingYaw = Math.atan2(node.x - player.pos.x, node.z - player.pos.z);

  if (node.kind === 'mineral_vein') {
    if (!isToolUnlocked('pickaxe')) {
      showToast('🔒 언덕 원석 채광은 [임무 3] 완료 시 해금되는 ⛏️ 3D 보석 곡괭이가 필요해요!');
      return;
    }
    selectQuickTool('pickaxe', true);
    triggerPlayerAction('pickaxe_mine', 0.82);
    const oreId = node.mineralType || 'raw_star_ore';
    const meta = systems.getMatMeta(oreId);
    systems.addInv('cream_sand', 1);
    systems.addInv(oreId, 1);
    state.gatherStats.minerals = (state.gatherStats.minerals || 0) + 1;
    spawnCrystalMineShatterVFX(node.mesh.position, meta.hex);
    systems.grantNatureExp(24, `⛏️ 채광 성공! ${meta.icon}[${meta.name}] 획득 ➔ 작업대에서 프리즘 코어로 세공하세요!`);
  } else if (node.kind === 'sand_spot') {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.78);
    systems.addInv('fine_sand', 1);
    state.gatherStats.sand = (state.gatherStats.sand || 0) + 1;
    spawnBurst(node.mesh.position, '#F2D8A8', 14);
    systems.grantNatureExp(12, '🏖️ 모래사장에서 여과용 [고운 모래] +1 채집!');
  } else if (node.kind === 'wildflower_spot') {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.78);
    systems.addInv('wildflower', 1);
    systems.addInv('clover', 1);
    state.gatherStats.wildflowers = (state.gatherStats.wildflowers || 0) + 1;
    spawnBurst(node.mesh.position, '#FFFDF5', 14);
    systems.grantNatureExp(12, '🤍 향기로운 [은방울 백합] +1 채집! 조합대에서 숲의 영양제로 숙성해 보세요.');
  } else {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.78);
    systems.addInv('twig', 1);
    state.gatherStats.twigs = (state.gatherStats.twigs || 0) + 1;
    spawnBurst(node.mesh.position, '#78C248', 14);
    systems.grantNatureExp(12, '🌿 여과·세공용 [나뭇가지] +1 채집!');
  }

  worldGroup.remove(node.mesh);
  const snap = { ...node, mesh: null };
  resourceNodes.splice(idx, 1);
  setTimeout(() => {
    if (state.currentZone !== 'planet' || !worldGroup || state.visitingVillageId) return;
    const m = snap.kind === 'mineral_vein'
      ? buildMineralVeinMesh(snap.id, snap.mineralType)
      : snap.kind === 'sand_spot'
        ? buildSandMoundMesh(snap.id)
        : snap.kind === 'wildflower_spot'
          ? buildWildflowerNodeMesh(snap.id)
          : buildTwigNodeMesh(snap.id);
    m.position.set(snap.x, getTerrainHeightWorld(snap.x, snap.z), snap.z);
    worldGroup.add(m);
    resourceNodes.push({ ...snap, mesh: m });
  }, 12000);

  checkAndTriggerQuestUnlocks();
}

function getAimedObject(maxDist = 11.0) {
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
  ambientAudio.startIfAllowed();
  if (cocoCloseupActive) {
    closeCocoPrologueDialog();
    return;
  }
  if (!explicitTarget) tickPrompt();
  const target = explicitTarget || currentTargetInfo?.mesh || getAimedObject(9.5);
  if (!target) {
    if (state.activeTool === 'hammer' && isToolUnlocked('hammer')) {
      toggleBuilderMode(true);
    } else {
      triggerPlayerAction('pickup_celebrate', 0.55);
      showToast('🧭 발밑 황금 화살표를 따라 목표 지점으로 산책해 보세요!');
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
      showToast(entry.buildProgress >= 100 ? `🏡 '${cat.name}' 완공!` : `🔨 '${cat.name}' 공사 (${entry.buildProgress}%)`);
      saveState();
      return;
    }
    if (cat.interactType === 'enter_house') { enterOrExitHouse('indoor'); return; }
    if (cat.interactType === 'wardrobe') { openDressupStudio(); return; }
    spawnBurst(target.position, '#F6E58D', 14);
    showToast(`✨ ${cat.interactLabel}`);
    return;
  }

  const kind = target.userData.interactKind;
  if (kind === 'coco_guide') {
    openCocoPrologueDialog();
  } else if (kind === 'station_purifier' || kind === 'station_compost' || kind === 'station_workbench') {
    systems.openSubAppModal(kind);
  } else if (kind === 'seawater_scoop') {
    const sz = getOrganicShorelineZ(player.pos.x) + 1.2;
    const p = target.position?.lengthSq() > 0.1 && target.position.z < 50
      ? target.position
      : new THREE.Vector3(player.pos.x, -0.22, sz);
    scoopSeawaterAtBeach(p);
  } else if (kind === 'shipping_box') {
    player.facingYaw = Math.atan2(SHIPPING_BOX_POS.x - player.pos.x, SHIPPING_BOX_POS.z - player.pos.z);
    triggerPlayerAction('pickup_celebrate', 0.72);
    const res = systems.shipHarvestItems();
    if (res.soldCount > 0) {
      shippingBoxBounce = 0.65;
      const boxPos = new THREE.Vector3(SHIPPING_BOX_POS.x, getTerrainHeightWorld(SHIPPING_BOX_POS.x, SHIPPING_BOX_POS.z), SHIPPING_BOX_POS.z);
      spawnGoldCoinParticles(boxPos);
    }
  } else if (kind === 'wish_seed') {
    const wtPos = new THREE.Vector3(0, getTerrainHeightWorld(0, 0), 0);
    if ((state.worldTree?.level || 0) === 0 && !state.visitingVillageId) {
      triggerPlayerAction('seed_scatter', 0.85);
      if (systems.plantWishSeedInBed()) {
        spawnSeedArcParticles(player.pos, wtPos);
      } else {
        systems.openSubAppModal('wish_tree');
      }
    } else if (state.activeTool === 'watering' && ((state.wateringCanCharges || 0) > 0 || (state.inventory.pure_water || 0) > 0 || state.devMode) && !state.visitingVillageId) {
      if (systems.waterWishTree()) {
        triggerPlayerAction('water_pour', 0.92);
        spawnVolumetricWaterPourVFX(player.pos, wtPos);
      }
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
        showToast('🔒 밭 경작은 [임무 2] 완료 시 해금되는 🚜 3D 삽이 필요해요!');
        return;
      }
      selectQuickTool('shovel', true);
      triggerPlayerAction('shovel_dig', 0.82);
      spawnSoilParticles(plotPos);
      plot.tilled = true;
      systems.addInv('terracotta', 1);
      mountCropPlot(plot);
      showToast('🚜 3D 밭고랑 경작 완료! 이제 씨앗을 심어보세요.');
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
      showToast('🌱 파종 완료! 💧 정제된 [맑은 생명수]로 물을 주세요!');
    } else if (plot.stage >= 2) {
      selectQuickTool('hand', true);
      harvestSinglePlot(plot);
    } else {
      selectQuickTool('watering', true);
      if (!systems.consumePureWaterCharge()) {
        return;
      }
      triggerPlayerAction('water_pour', 0.92);
      spawnVolumetricWaterPourVFX(player.pos, plotPos);
      plot.watered = true;
      plot.stage = 2;
      systems.addInv('dew_drop', 1);
      mountCropPlot(plot);
      showToast(`💧 맑은 생명수 관수로 작물이 여물었어요! (남은 물: ${state.wateringCanCharges}/5)`);
    }
    updateHUD();
    saveState();
  } else if (kind === 'twig_spot' || kind === 'sand_spot' || kind === 'wildflower_spot' || kind === 'mineral_vein') {
    const idx = resourceNodes.findIndex((n) => n.id === target.userData.nodeId);
    if (idx !== -1) collectResourceNode(resourceNodes[idx], idx);
  } else if (kind === 'fish_spot') {
    if (!isToolUnlocked('rod')) {
      showToast('🔒 아쿠아 바다 낚시는 [임무 2] 완료 시 해금되는 🎣 3D 낚싯대가 필요해요!');
      return;
    }
    selectQuickTool('rod', true);
    player.facingYaw = Math.atan2(target.position.x - player.pos.x, target.position.z - player.pos.z);
    triggerPlayerAction('rod_fish', 1.0);

    const pool = ['fish_cloud_carp', 'fish_star_koi', 'fish_udon_puffer', 'fish_coral_clown'];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const names = { fish_cloud_carp: '은빛 강붕어', fish_star_koi: '비단 잉어', fish_udon_puffer: '통통 복어', fish_coral_clown: '산호 흰동가리' };
    systems.addInv(pick, 1);
    systems.addInv('seaweed', 1);
    state.gatherStats.fish = (state.gatherStats.fish || 0) + 1;

    spawnWaterTornadoVFX(target.position);
    const glbF = instantiateGLB('fish', 1.15);
    if (glbF) {
      const fDrop = glbF.wrapper;
      fDrop.position.set(target.position.x, target.position.y + 0.4, target.position.z);
      scene.add(fDrop);
      poppingDrops.push({
        mesh: fDrop,
        vx: (player.pos.x - target.position.x) * 0.80,
        vy: 4.5,
        vz: (player.pos.z - target.position.z) * 0.80,
        age: 0,
        maxAge: 1.08
      });
    }
    systems.grantNatureExp(22, `🎣 월척! [${names[pick]}] 획득! 조합대에서 바다 활력 에센스를 만들거나 출하 상자에 판매하세요!`);
    checkAndTriggerQuestUnlocks();
  }
}

// ==================== 코지 크림 독 [🔨 꾸미기] ====================
function toggleBuilderMode(forceVal) {
  if (state.visitingVillageId) {
    showToast('이웃 마을 구경 중에는 편집할 수 없어요!');
    return;
  }
  const next = typeof forceVal === 'boolean' ? forceVal : !state.decorateMode;
  if (next && !isToolUnlocked('hammer')) {
    showToast('🔒 [🔨 꾸미기]는 [임무 3] 클리어 시 해금됩니다! (상단 🛠️ DEV: ON 으로 즉시 체험 가능)');
    return;
  }
  if (next && photoMode.active) {
    togglePhotoMode(false);
  }
  state.decorateMode = next;
  document.getElementById('pp-builder-dock')?.classList.toggle('hidden', !next);
  document.getElementById('pp-play-bottom-bar')?.classList.toggle('hidden', next);
  document.getElementById('pp-right-cluster')?.classList.toggle('hidden', next);
  if (indoorRefs?.floorGrid) indoorRefs.floorGrid.visible = next;

  if (!next) {
    clearBuilderGhost();
    resetCameraActionState();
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
      ch.material.emissiveIntensity = 0.18;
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
      g.add(buildLushGiantTreeMesh('ghost', item.variant || 'deep_green'));
    }
    tintGhostGroup(g, '#78C248');
    ghostGroup = g;
    scene.add(ghostGroup);
  } else if (state.builderTab === 'structures') {
    const cat = FURNITURE_CATALOG.find((x) => x.id === state.selectedCatalogId) || FURNITURE_CATALOG[0];
    if (!cat) return;
    state.selectedCatalogId = cat.id;
    const g = buildFurnitureMesh(cat, null, 100);
    tintGhostGroup(g, '#78C248');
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
    cardsEl.innerHTML = LANDSCAPE_CATALOG.map((it) => `
      <div class="pp-bd-card ${state.selectedLandscapeId === it.id ? 'selected' : ''}" data-land-id="${it.id}">
        <div style="font-size:13px;font-weight:900;">${it.icon} ${it.name}</div>
        <div style="font-size:11px;font-weight:900;color:#4E9A36;">🪙 ${it.price} G</div>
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
    cardsEl.innerHTML = TERRAFORM_TOOLS.map((t) => `
      <div class="pp-bd-card ${state.makerTool === t.id ? 'selected' : ''}" data-ttool="${t.id}">
        <div style="font-size:13px;font-weight:900;">${t.icon} ${t.name}</div>
        <div style="font-size:10.5px;color:#2E86AB;font-weight:800;">무료</div>
      </div>
    `).join('');
    cardsEl.querySelectorAll('[data-ttool]').forEach((c) => {
      c.addEventListener('click', () => {
        state.makerTool = c.dataset.ttool;
        renderBuilderDock();
      });
    });
  } else if (state.builderTab === 'trails') {
    cardsEl.innerHTML = TRAIL_TILES.map((t) => `
      <div class="pp-bd-card ${state.selectedTrailId === t.id ? 'selected' : ''}" data-trail="${t.id}">
        <div style="font-size:13px;font-weight:900;">${t.icon} ${t.name}</div>
        <div style="font-size:11px;font-weight:900;color:#9C6828;">${t.cost > 0 ? `🪙 ${t.cost} G` : '복원'}</div>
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
    `).join('') + `<span style="font-size:10.5px;color:#7A6E5C;margin-left:6px;">우클릭(X): 철거 · R: 회전</span>`;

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
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:900;color:#4E9A36;">
          <span>🪙 ${it.price} G</span>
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
  if (state.currentZone === 'planet' && pz > getOrganicShorelineZ(px) - 0.6) {
    ghostGroup.visible = false;
    currentSnapPose = null;
    return;
  }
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
    const gCoord = worldToGrid(hits[0].point.x, hits[0].point.z);
    if (!gCoord) return;
    const { gx, gz } = gCoord;
    const wp = gridToWorld(gx, gz);
    if (wp.z > getOrganicShorelineZ(wp.x) - 0.8) {
      showToast('🌊 남쪽 모래해변과 아쿠아 해안선은 자연 그대로 보존됩니다!');
      return;
    }
    if (Math.hypot(wp.x, wp.z) < 3.6 || Math.hypot(wp.x - STARTER_CABIN_POS.x, wp.z - STARTER_CABIN_POS.z) < 4.4) {
      showToast('🌱 중앙 소원 화단과 내 코티지 아래 지형은 보호됩니다!');
      return;
    }

    const cell = state.terrain[gz][gx];
    if (state.builderTab === 'terraform') {
      if (state.makerTool === 'raise') {
        cell.water = false;
        cell.h = Math.min(3, cell.h + 1);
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
      if (!state.devMode && trMeta.cost > 0 && state.coins < trMeta.cost) {
        showToast(`골드 부족 (${trMeta.cost} G 필요)`);
        return;
      }
      if (trMeta.id === 'erase_decal') {
        cell.decal = null;
      } else {
        if (cell.water && trMeta.id !== 'wood_bridge') {
          showToast('💧 물길 위에는 [🌉 물길 원목 다리]를 놓을 수 있어요!');
          return;
        }
        if (!state.devMode) state.coins -= trMeta.cost;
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
    if (!state.devMode && state.coins < item.price) {
      showToast(`🪙 골드가 부족해요 (${item.price} G 필요)`);
      return;
    }
    if (!state.devMode) state.coins -= item.price;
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
      const nt = { id: `utree_${Date.now()}`, x: px, z: pz, variant: item.variant || 'deep_green' };
      state.plantedTrees.push(nt);
      rebuildWorld();
    }

    state.gatherStats.landscaped = (state.gatherStats.landscaped || 0) + 1;
    spawnBurst(new THREE.Vector3(px, py, pz), '#78C248', 16);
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
    if (!state.devMode && state.coins < cat.price) {
      showToast(`🪙 골드 부족 (${cat.price} G 필요)`);
      return;
    }
    if (cat.materials && !systems.hasMaterials(cat.materials)) {
      showToast(systems.formatMissingToast(cat.materials));
      return;
    }
    if (!state.devMode) state.coins -= cat.price;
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
    spawnBurst(new THREE.Vector3(...entry.pos), '#F2C94C', 16);
    showToast(cat.requires4StageBuild ? `🏗️ '${cat.name}' 착공!` : `✨ '${cat.name}' 배치 완료!`);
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
    if (cat && !state.devMode) state.coins += Math.round(cat.price * 0.5);
    updateHUD();
    saveState();
    showToast('🧹 철거 완료');
  }
}

// ==================== 스마트 오토 스왑 & 원형 도구 링 ====================
function selectQuickTool(toolId, silent = false, isManual = false) {
  if (!isToolUnlocked(toolId)) {
    const t = RADIAL_TOOLS.find((x) => x.id === toolId);
    if (!silent) showToast(t?.unlockHint || '🔒 퀘스트 완료 시 해금됩니다!');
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

  if (k === 'seawater_scoop') {
    desired = 'watering';
  } else if (k === 'wish_seed' && (state.worldTree?.level || 0) >= 1 && ((state.wateringCanCharges || 0) > 0 || state.devMode)) {
    desired = 'watering';
  } else if (k === 'tree_spot') {
    desired = isToolUnlocked('axe') ? 'axe' : 'hand';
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
  } else if (['twig_spot', 'sand_spot', 'wildflower_spot', 'shipping_box'].includes(k)) {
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
    btn.title = unlocked ? `${tMeta?.name}` : (tMeta?.unlockHint || '');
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
  if (mainLbl) {
    mainLbl.textContent = tool.id === 'watering'
      ? `물뿌리개(${state.devMode ? 5 : (state.wateringCanCharges || 0)}/5)`
      : tool.name.replace(/^3D\s+/, '');
  }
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

  const charges = state.devMode ? 5 : (state.wateringCanCharges || 0);
  setTxt('pp-water-val', `${charges}/5`);
  document.getElementById('pp-water-gauge-pill')?.classList.toggle('empty', charges <= 0);

  const devBtn = document.getElementById('pp-btn-dev-toggle');
  if (devBtn) {
    devBtn.textContent = state.devMode ? '🛠️ DEV: ON' : '🛠️ DEV: OFF';
    devBtn.classList.toggle('dev-on', Boolean(state.devMode));
  }

  const bgmBtn = document.getElementById('pp-top-bgm');
  if (bgmBtn) {
    const on = ambientAudio.isEnabled();
    bgmBtn.classList.toggle('bgm-off', !on);
    setTxt('pp-bgm-ico', on ? '🎵' : '🔇');
    setTxt('pp-bgm-lbl', on ? '힐링 BGM' : 'BGM 꺼짐');
  }

  const prof = computeWorldTreeProfile(state.worldTree);
  const cleanTitle = String(prof.customTitle || '').replace(/^Lv\.\d+\s*/i, '');
  setTxt('pp-wt-short', prof.level === 0 ? '빈 소원 화단' : `Lv.${prof.level} ${cleanTitle}`);

  const m = getActiveTrackedMission();
  if (m) {
    const done = m.check(state);
    setTxt('pp-mission-txt', done ? `✨ 모든 평화의 초원 임무 달성!` : `· ${m.progressText(state)}`);
  }

  const totalBag = systems ? systems.getTotalMaterialCount() : 0;
  setTxt('pp-bag-count-lbl', totalBag > 0 ? `가방(${totalBag})` : '가방');

  const nvBanner = document.getElementById('pp-neighbor-visit-banner');
  if (nvBanner) {
    if (state.visitingVillageId) {
      const nv = NEIGHBOR_VILLAGES.find((v) => v.id === state.visitingVillageId);
      setTxt('pp-nv-label', `🏝️ ${nv?.ownerName}님의 『${nv?.villageName}』 방문 중`);
      nvBanner.classList.remove('hidden');
    } else {
      nvBanner.classList.add('hidden');
    }
  }

  document.getElementById('pp-btn-compass')?.classList.toggle('active', Boolean(state.precisionFarmMode));
  syncRadialWheelUI(state.activeTool);
}

// ==================== 퀘스트 3D 황금 내비게이션 실시간 갱신 ====================
function updateQuest3DNavigation(tSec) {
  const tagEl = document.getElementById('pp-quest-beacon-tag');
  if (!questNavRig) return;

  if (introActive || state.currentZone !== 'planet' || state.decorateMode || photoMode.active || dressupStudio?.open || state.visitingVillageId) {
    questNavRig.visible = false;
    tagEl?.classList.add('hidden');
    return;
  }

  const m = getActiveTrackedMission();
  if (!m || m.check(state) || typeof m.getNavTarget !== 'function') {
    questNavRig.visible = false;
    tagEl?.classList.add('hidden');
    return;
  }

  const nav = m.getNavTarget(state);
  if (!nav) {
    questNavRig.visible = false;
    tagEl?.classList.add('hidden');
    return;
  }

  questNavRig.visible = true;
  const ud = questNavRig.userData;
  const navZ = nav.kind === 'seawater_scoop'
    ? getOrganicShorelineZ(nav.x) + 1.35
    : nav.kind === 'sand_spot'
      ? getOrganicShorelineZ(nav.x) - 1.25
      : nav.z;
  const ty = nav.kind === 'seawater_scoop' ? -0.22 : getTerrainHeightWorld(nav.x, navZ);
  const dx = nav.x - player.pos.x;
  const dz = navZ - player.pos.z;
  const distMeters = Math.hypot(dx, dz);
  const yawToTarget = Math.atan2(dx, dz);

  ud.footCompass.position.set(player.pos.x, player.pos.y, player.pos.z);
  ud.footCompass.rotation.y = yawToTarget;
  ud.arrowMesh.position.z = 1.05 + Math.sin(tSec * 4.2) * 0.10;

  ud.targetBeacon.position.set(nav.x, ty, navZ);
  ud.groundHalo.scale.setScalar(1.0 + Math.sin(tSec * 3.5) * 0.12);
  ud.bounceDiamond.position.y = 2.2 + Math.sin(tSec * 4.0) * 0.22;
  ud.bounceDiamond.rotation.y = tSec * 2.0;

  if (tagEl) {
    const p2d = new THREE.Vector3(nav.x, ty + 2.8, navZ).project(camera);
    const vp = getLogicalViewport();
    if (p2d.z < 1 && p2d.x >= -0.95 && p2d.x <= 0.95 && p2d.y >= -0.92 && p2d.y <= 0.92) {
      tagEl.style.left = `${(p2d.x * 0.5 + 0.5) * vp.width}px`;
      tagEl.style.top = `${(-p2d.y * 0.5 + 0.5) * vp.height}px`;
      tagEl.textContent = `▼ ${Math.max(1, Math.round(distMeters))}m · ${nav.label}`;
      tagEl.classList.remove('hidden');
    } else {
      tagEl.classList.add('hidden');
    }
  }
}

// ==================== 근접 타겟 감지 + 스마트 오토 스왑 ====================
function tickPrompt() {
  const marker = document.getElementById('pp-target-marker');
  const promptEl = document.getElementById('pp-interact-prompt');
  const cropCard = document.getElementById('pp-crop-float-card');
  const wishBar = document.getElementById('pp-wish-quick-bar');
  const buildBar = document.getElementById('pp-build-infuse-bar');

  if (state.decorateMode || introActive || dressupStudio?.open || cocoCloseupActive || photoMode.active) {
    marker?.classList.add('hidden');
    cropCard?.classList.add('hidden');
    wishBar?.classList.add('hidden');
    buildBar?.classList.add('hidden');
    if (mintTargetFrame) mintTargetFrame.visible = false;
    currentTargetInfo = null;
    return;
  }

  let best = null;
  let bestDist = 4.8;

  const consider = (mesh, wx, wy, wz, label, kind, extra = null, maxR = 4.8) => {
    const d = Math.hypot(player.pos.x - wx, player.pos.z - wz);
    if (d < maxR && d < bestDist) {
      bestDist = d;
      best = { mesh, pos: new THREE.Vector3(wx, wy, wz), label, kind, extra };
    }
  };

  if (state.currentZone === 'planet') {
    if (worldTreeMesh) {
      const wtLv = state.visitingVillageId ? 5 : (state.worldTree?.level || 0);
      const lbl = wtLv === 0 ? '🌱 소원의 씨앗 심기' : '🌳 소원의 세계수 · 영양분 투입';
      consider(worldTreeMesh, 0, getTerrainHeightWorld(0, 0) + 1.4, 0, lbl, 'wish_seed', null, 5.2);
    }
    if (!state.visitingVillageId) {
      for (const stCfg of REFINERY_STATIONS) {
        const stm = stationMeshes.get(stCfg.id);
        if (stm) {
          consider(stm, stCfg.pos.x, getTerrainHeightWorld(stCfg.pos.x, stCfg.pos.z) + 1.7, stCfg.pos.z, `${stCfg.shortTitle} 열기`, `station_${stCfg.id}`);
        }
      }
    }
    if (cocoGuideMesh) {
      consider(cocoGuideMesh, COCO_GUIDE_POS.x, getTerrainHeightWorld(COCO_GUIDE_POS.x, COCO_GUIDE_POS.z) + 1.6, COCO_GUIDE_POS.z, '🌱 초원 가이드 코코와 대화', 'coco_guide');
    }
    if (shippingBoxMesh && !state.visitingVillageId) {
      consider(shippingBoxMesh, SHIPPING_BOX_POS.x, getTerrainHeightWorld(SHIPPING_BOX_POS.x, SHIPPING_BOX_POS.z) + 1.4, SHIPPING_BOX_POS.z, '📦 출하 상자 판매', 'shipping_box');
    }
    if (cabinHouseMesh) {
      const lbl = (!state.cottageBuild.upgraded && state.activeTool === 'hammer' && isToolUnlocked('hammer'))
        ? `🔨 코티지 증축 (${state.cottageBuild.progress}%)`
        : '🚪 코티지 실내 입장';
      consider(cabinHouseMesh, STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z) + 1.8, STARTER_CABIN_POS.z + 2.2, lbl, 'building');
    }
    for (const p of state.cropPlots) {
      const m = cropMeshes.get(p.id);
      if (!m) continue;
      const py = getTerrainHeightWorld(p.x, p.z);
      const lbl = !p.tilled
        ? '🚜 삽으로 밭고랑 일구기'
        : !p.cropId
          ? '🌱 모종 파종하기'
          : p.stage >= 2
            ? '✋ 작물 수확하기!'
            : `💧 맑은 생명수 주기 (${state.devMode ? 5 : (state.wateringCanCharges || 0)}/5)`;
      consider(m, p.x, py + 0.55, p.z, lbl, 'crop_plot', p);
    }
    for (const tr of treeEntities) {
      const treeLbl = isToolUnlocked('axe')
        ? '🪓 거목 원목 · 망고 채집'
        : (tr.fruitCount > 0 ? '🥭 나무 흔들어 망고열매 수확' : '🌿 나무 흔들기');
      consider(tr.mesh, tr.x, tr.baseY + 1.8, tr.z, treeLbl, 'tree_spot');
    }
    for (const n of resourceNodes) {
      const ny = n.kind === 'seawater_scoop' ? -0.15 : getTerrainHeightWorld(n.x, n.z);
      const lbl = n.kind === 'seawater_scoop'
        ? '🌊 아쿠아 해변 바닷물 채수'
        : n.kind === 'sand_spot'
          ? '🏖️ 모래사장 고운 모래 채집'
          : n.kind === 'mineral_vein'
            ? '⛏️ 언덕 원석 채광하기'
            : n.kind === 'wildflower_spot'
              ? '🤍 은방울 백합 채집하기'
              : '🌿 나뭇가지 줍기';
      const maxRange = n.kind === 'seawater_scoop' ? 5.6 : 4.6;
      consider(n.mesh, n.x, ny + 0.55, n.z, lbl, n.kind, null, maxRange);
    }
    // 바다 낚시는 오직 아쿠아 바다 수면 안쪽의 물고기(fishEntities) 근처에서만 감지!
    for (const f of fishEntities) {
      const d = Math.hypot(player.pos.x - f.mesh.position.x, player.pos.z - f.mesh.position.z);
      if (d < 8.5 && d < bestDist + 2.5 && (!best || best.kind === 'seawater_scoop')) {
        if (isToolUnlocked('rod') || !best) {
          bestDist = Math.min(bestDist, d);
          best = { mesh: f.mesh, pos: f.mesh.position.clone().add(new THREE.Vector3(0, 0.5, 0)), label: '🎣 바다 물고기 낚시', kind: 'fish_spot' };
        }
      }
    }
  } else if (indoorRefs?.exitMat) {
    const ep = indoorRefs.exitMat.position;
    consider(indoorRefs.exitMat, ep.x, 0.8, ep.z, '🌿 초원으로 나가기', 'exit_house');
  }

  currentTargetInfo = best;
  autoSwapToolForTarget(best);

  const vp = getLogicalViewport();

  const distToWish = state.currentZone === 'planet' ? Math.hypot(player.pos.x, player.pos.z) : 999;
  if (distToWish < 4.8 && !state.visitingVillageId) {
    const prof = computeWorldTreeProfile(state.worldTree);
    const wTitle = document.getElementById('pp-wq-title');
    const wExp = document.getElementById('pp-wq-exp');
    if (wTitle) wTitle.textContent = prof.level === 0 ? '🌱 중앙 소원 화단' : `🌳 Lv.${prof.level} ${prof.customTitle}`;
    if (wExp) wExp.textContent = `💧 맑은 물 ${state.devMode ? 5 : (state.wateringCanCharges || 0)}/5 · EXP ${prof.exp}`;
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
          mainLine.innerHTML = `⏱ ${cMeta.daysLabel} | <span class="mint-hl">${cMeta.name} 파종</span> | 수확: 0/1`;
        } else if (focusPlot.stage >= 2) {
          mainLine.innerHTML = `⏱ 완료 | <span class="mint-hl">${cMeta.matureName}</span> | 수확: 1/1`;
        } else {
          mainLine.innerHTML = `⏱ ${cMeta.daysLabel} | <span class="mint-hl">${cMeta.name}</span> | 💧물주기 필요`;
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

// ==================== 정면 3D 코디 스튜디오 (🌱 새싹 후드 & 스타 스카프 세트 지원) ====================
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

  sc.add(new THREE.AmbientLight(0xFFFFFF, 0.52));
  const key = new THREE.DirectionalLight(0xFFF8EA, 2.1);
  key.position.set(2.4, 3.8, 4.0);
  sc.add(key);
  sc.add(new THREE.HemisphereLight(0xE8F6FC, 0x3B6E38, 0.75));
  const rim = new THREE.DirectionalLight(0xBCE8C8, 0.85);
  rim.position.set(-2.5, 2.4, -2.8);
  sc.add(rim);

  const podTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.84, 0.08, 40),
    new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.45 })
  );
  podTop.position.y = -0.04;
  const podRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.80, 0.024, 12, 48),
    new THREE.MeshStandardMaterial({ color: '#78C248', roughness: 0.30, metalness: 0.25 })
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
    activeCat: 'dress',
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
    showToast('🌱 새싹 후드 & 부위별 파스텔 코디가 캐릭터에 적용되었어요!');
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
        const pDef = partList.find((x) => x.id === picked);
        if (pDef && !state.avatar.customDyedCats.includes(st.activeCat)) {
          state.avatar.dyes[st.activeCat] = [pDef.baseC1, pDef.baseC2];
        }
        if (st.activeCat === 'dress' && picked === 'sprout_healer') {
          state.avatar.parts.acc = 'sprout_hood';
        }
        if ((st.activeCat === 'top' || st.activeCat === 'bottom') && state.avatar.parts.dress !== 'none') {
          state.avatar.parts.dress = 'none';
        }
        if (st.activeCat === 'acc' && picked === 'star_backpack') st.targetYaw = Math.PI * 0.75;
        else st.targetYaw = 0;
        st.waveTimer = 0.85;
        ambientAudio.playSoftChime(659.25);
        refreshAvatarVisuals();
        renderDressupStudioUI();
        saveState();
      });
    });
  }

  const [c1, c2] = state.avatar.dyes[st.activeCat] || ['#78C248', '#F6E58D'];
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
        if (!state.avatar.dyes[st.activeCat]) state.avatar.dyes[st.activeCat] = ['#78C248', '#F6E58D'];
        state.avatar.dyes[st.activeCat][st.dyeSlot] = swBtn.dataset.duHex;
        if (!state.avatar.customDyedCats.includes(st.activeCat)) {
          state.avatar.customDyedCats.push(st.activeCat);
        }
        ambientAudio.playSoftChime(783.99);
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
  if (photoMode.active) togglePhotoMode(false);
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
  resetCameraActionState();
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

// ==================== 이벤트 바인딩 (BGM · 핀치/휠 줌 · 오토 체이스 카메라 · 단축키) ====================
function bindEvents() {
  const wrap = document.getElementById('petit-planet-canvas-wrap');

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') { player.keys.w = true; ambientAudio.startIfAllowed(); if (cocoCloseupActive) closeCocoPrologueDialog(); }
    if (k === 's' || e.key === 'ArrowDown') { player.keys.s = true; ambientAudio.startIfAllowed(); if (cocoCloseupActive) closeCocoPrologueDialog(); }
    if (k === 'a' || e.key === 'ArrowLeft') { player.keys.a = true; ambientAudio.startIfAllowed(); if (cocoCloseupActive) closeCocoPrologueDialog(); }
    if (k === 'd' || e.key === 'ArrowRight') { player.keys.d = true; ambientAudio.startIfAllowed(); if (cocoCloseupActive) closeCocoPrologueDialog(); }
    if (e.code === 'Tab') {
      e.preventDefault();
      if (radialWheelOpen) closeRadialWheel();
      else openRadialWheel();
    }
    if (k === 'm') {
      const on = ambientAudio.toggle();
      updateHUD();
      showToast(on ? '🎵 72 BPM 평화의 초원 힐링 BGM ON' : '🔇 힐링 BGM 일시정지');
    }
    if (k === 'j') {
      systems.openSubAppModal('missions');
    }
    if (k === 'b') {
      systems.openSubAppModal('mat_bag');
    }
    if (k === 'l') {
      systems.openSubAppModal('gallery');
    }
    if (k === 'c') {
      togglePhotoMode();
    }
    if (k === 't') {
      if (photoMode.active) togglePhotoMode(false);
      state.precisionFarmMode = !state.precisionFarmMode;
      updateHUD();
      showToast(state.precisionFarmMode ? '🎯 [T 조감도 ON] 38° 상공 뷰 전환!' : '🎯 [조감도 해제] 눈높이 수평 뷰 복귀');
    }
    if (k === 'e' && !state.decorateMode) handleContextInteraction();
    if (k === 'r' && state.decorateMode) {
      state.previewRotY = ((state.previewRotY || 0) + Math.PI / 2) % (Math.PI * 2);
    }
    if (k === 'x' && state.decorateMode) removeAimedPlacedItem();
    if (k === 'escape') {
      closeRadialWheel();
      if (photoMode.active) togglePhotoMode(false);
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
      ambientAudio.startIfAllowed();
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
    ambientAudio.startIfAllowed();
    activeTouchPoints.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activeTouchPoints.size === 2) {
      const pts = Array.from(activeTouchPoints.values());
      photoMode.pinchActive = true;
      photoMode.pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      photoMode.pinchStartZoomPct = photoMode.zoomPct;
      player.draggingLook = false;
      return;
    }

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
    if (activeTouchPoints.has(e.pointerId)) {
      activeTouchPoints.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (photoMode.pinchActive && activeTouchPoints.size >= 2) {
      const pts = Array.from(activeTouchPoints.values());
      const curD = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const diff = (curD - photoMode.pinchStartDist) * 0.25;
      if (photoMode.active) {
        applyPhotoZoomPercent(photoMode.pinchStartZoomPct + diff);
      } else {
        camRig.targetDist = THREE.MathUtils.clamp(camRig.targetDist - diff * 0.03, 3.2, 13.5);
        photoMode.pinchStartDist = curD;
      }
      return;
    }

    const lp = mapClientToLogical(e.clientX, e.clientY);
    pointerNdc.x = (lp.x / Math.max(1, lp.width)) * 2 - 1;
    pointerNdc.y = -(lp.y / Math.max(1, lp.height)) * 2 + 1;

    if (player.draggingLook && e.pointerId === player.dragPointerId) {
      const dx = lp.x - player.lastPointerX;
      const dy = lp.y - player.lastPointerY;
      player.lastPointerX = lp.x;
      player.lastPointerY = lp.y;
      player.dragMovedPx += Math.hypot(dx, dy);

      if (player.dragMovedPx > 3) {
        lastManualLookAt = performance.now();
      }

      if (!state.decorateMode || (state.builderTab !== 'terraform' && state.builderTab !== 'trails')) {
        camRig.targetYaw -= dx * 0.0068;
        if (photoMode.active) {
          photoMode.targetPitchDeg = THREE.MathUtils.clamp(photoMode.targetPitchDeg + dy * 0.09, 4.0, 52.0);
        } else {
          camRig.targetPitchDeg = THREE.MathUtils.clamp(camRig.targetPitchDeg + dy * 0.06, 7.5, 28.0);
        }
      }
    }
  });

  const endTouchOrPointer = (e) => {
    activeTouchPoints.delete(e.pointerId);
    if (activeTouchPoints.size < 2) {
      photoMode.pinchActive = false;
    }
    if (e.pointerId === player.dragPointerId) {
      const moved = player.dragMovedPx;
      player.draggingLook = false;
      player.dragPointerId = null;
      if (isPointerDownOnCanvas && moved < 9 && !photoMode.active) {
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
  };
  window.addEventListener('pointerup', endTouchOrPointer);
  window.addEventListener('pointercancel', endTouchOrPointer);

  wrap.addEventListener('wheel', (e) => {
    if (photoMode.active) {
      const stepPct = -e.deltaY * 0.065;
      applyPhotoZoomPercent(photoMode.zoomPct + stepPct);
    } else {
      resetCameraActionState();
      const delta = THREE.MathUtils.clamp(e.deltaY * 0.004, -1.1, 1.1);
      camRig.targetDist = THREE.MathUtils.clamp(camRig.targetDist + delta, 3.2, 13.5);
    }
  }, { passive: true });

  document.getElementById('pp-btn-dev-toggle')?.addEventListener('click', () => toggleDevMode());

  document.getElementById('pp-top-bgm')?.addEventListener('click', () => {
    const on = ambientAudio.toggle();
    updateHUD();
    showToast(on ? '🎵 72 BPM 평화의 초원 힐링 BGM ON!' : '🔇 힐링 BGM 일시정지');
  });

  document.getElementById('pp-btn-snap')?.addEventListener('click', () => togglePhotoMode());
  document.getElementById('pp-photo-exit-btn')?.addEventListener('click', () => togglePhotoMode(false));
  document.getElementById('pp-photo-zoom-slider')?.addEventListener('input', (e) => {
    applyPhotoZoomPercent(Number(e.target.value));
  });
  document.getElementById('pp-photo-zoom-in')?.addEventListener('click', () => {
    applyPhotoZoomPercent(photoMode.zoomPct + 14);
  });
  document.getElementById('pp-photo-zoom-out')?.addEventListener('click', () => {
    applyPhotoZoomPercent(photoMode.zoomPct - 14);
  });
  document.querySelectorAll('[data-photo-preset]').forEach((btn) => {
    btn.addEventListener('click', () => applyPhotoZoomPercent(Number(btn.dataset.photoPreset)));
  });

  document.getElementById('pp-coco-start-btn')?.addEventListener('click', () => {
    ambientAudio.startIfAllowed();
    closeCocoPrologueDialog();
  });
  document.getElementById('pp-mission-tracker')?.addEventListener('click', () => systems.openSubAppModal('missions'));
  document.getElementById('pp-tree-title-pill')?.addEventListener('click', () => systems.openSubAppModal('wish_tree'));

  document.getElementById('pp-top-neighbors')?.addEventListener('click', () => systems.openSubAppModal('neighbor_visit'));
  document.getElementById('pp-top-gallery')?.addEventListener('click', () => systems.openSubAppModal('gallery'));
  document.getElementById('pp-top-bag')?.addEventListener('click', () => systems.openSubAppModal('mat_bag'));
  document.getElementById('pp-top-settings')?.addEventListener('click', () => systems.openSubAppModal('settings'));

  document.getElementById('pp-btn-compass')?.addEventListener('click', () => {
    if (photoMode.active) togglePhotoMode(false);
    state.precisionFarmMode = !state.precisionFarmMode;
    const m = getActiveTrackedMission();
    const nav = m?.getNavTarget?.(state);
    if (nav) {
      camRig.targetYaw = Math.atan2(player.pos.x - nav.x, player.pos.z - nav.z);
    } else {
      camRig.targetYaw = Math.atan2(player.pos.x, player.pos.z);
    }
    updateHUD();
    showToast(state.precisionFarmMode ? '🧭 목표 정렬 & [38° 조감도 ON]' : '🧭 목표 방향 정렬 (눈높이 뷰)');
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
    const wtPos = new THREE.Vector3(0, getTerrainHeightWorld(0, 0), 0);
    if ((state.worldTree?.level || 0) === 0) {
      if (systems.plantWishSeedInBed()) {
        triggerPlayerAction('seed_scatter', 0.85);
        spawnSeedArcParticles(player.pos, wtPos);
      }
    } else {
      selectQuickTool('watering', true);
      if (systems.waterWishTree()) {
        triggerPlayerAction('water_pour', 0.92);
        spawnVolumetricWaterPourVFX(player.pos, wtPos);
      }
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
    if (!vid) return;
    if (!state.cheeredVillages.includes(vid)) {
      state.cheeredVillages.push(vid);
      state.coins += 100;
      updateHUD();
    }
    spawnBurst(player.pos, '#F6E58D', 20);
    showToast('💛 응원 하트 전송! (+100 G)');
  });
  document.getElementById('pp-btn-return-home')?.addEventListener('click', () => returnToMyVillage());

  document.getElementById('pp-btn-unlock-confirm')?.addEventListener('click', () => {
    document.getElementById('pp-tool-unlock-modal')?.classList.add('hidden');
    resetCameraActionState();
    if (toolUnlockStage?.equipToolId) selectQuickTool(toolUnlockStage.equipToolId, true);
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
}

// ==================== 메인 루프 (오토 체이스 카메라 · 강체 콜라이더 · 아쿠아 잔물결 업데이트) ====================
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
  lastTime = now;
  const tSec = now * 0.001;

  if (toolUnlockStage && !document.getElementById('pp-tool-unlock-modal')?.classList.contains('hidden')) {
    toolUnlockStage.holder.children.forEach((ch, idx) => {
      ch.rotation.y += dt * 1.85;
      ch.position.y = Math.sin(tSec * 2.8 + idx) * 0.06;
    });
    if (toolUnlockStage.auraRing) {
      toolUnlockStage.auraRing.rotation.z += dt * 0.9;
    }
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

  // 1) 캐릭터 이동 + 강체 원기둥 콜라이더 + 3인칭 오토 체이스 카메라(Auto-Chase Camera)!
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

    const rawNextX = player.pos.x + moveX * player.speed * dt;
    const rawNextZ = player.pos.z + moveZ * player.speed * dt;
    const resolved = resolveRigidCollisions(rawNextX, rawNextZ);

    player.pos.x = resolved.x;
    player.pos.z = resolved.z;
    player.facingYaw = Math.atan2(moveX, moveZ);
    player.bobPhase += dt * 11.5;

    // STEP 5.2: 3인칭 오토 체이스 카메라 — 수동 시점 드래그 중이 아닐 때 진행 방향 등 뒤로 부드럽게 따라오며 탁 트인 지평선 확보!
    if (!player.draggingLook && !photoMode.active && !state.decorateMode && !cocoCloseupActive && (now - lastManualLookAt > 1100) && nz <= 0.35) {
      const behindPlayerYaw = player.facingYaw + Math.PI;
      const yawErr = shortestAngleDiff(camRig.targetYaw, behindPlayerYaw);
      camRig.targetYaw += yawErr * Math.min(1, dt * 1.95 * Math.min(1, Math.abs(nx) * 0.8 + 0.55));
    }
  }

  const groundY = getTerrainHeightWorld(player.pos.x, player.pos.z);
  player.pos.y = THREE.MathUtils.lerp(player.pos.y, groundY, Math.min(1, dt * 18));

  let actionProg = 0;
  if (player.actionType) {
    player.actionElapsed += dt;
    actionProg = player.actionElapsed / Math.max(0.1, player.actionDuration);
    if (player.actionElapsed >= player.actionDuration) {
      player.actionType = null;
      actionProg = 0;
      resetCameraActionState();
    }
  }

  if (worldAvatarMesh) {
    worldAvatarMesh.position.set(player.pos.x, player.pos.y, player.pos.z);
    const diff = shortestAngleDiff(worldAvatarMesh.rotation.y, player.facingYaw);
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

  // 2) 카메라 보간 & 포토 모드 줌 컨트롤러
  const isTacticalOverview = !photoMode.active && (state.decorateMode || state.precisionFarmMode);
  let desiredPitch = camRig.targetPitchDeg;
  let desiredDist = camRig.targetDist;
  let desiredFov = 48.0;
  let targetFocus = new THREE.Vector3(player.pos.x, player.pos.y + 0.88, player.pos.z);

  if (photoMode.active) {
    desiredPitch = photoMode.targetPitchDeg;
    desiredDist = photoMode.targetDist;
    desiredFov = photoMode.targetFov;
    const closeupHeadLift = THREE.MathUtils.clamp((5.5 - desiredDist) / 3.7, 0, 1) * 0.48;
    targetFocus.set(player.pos.x, player.pos.y + 0.92 + closeupHeadLift, player.pos.z);
  } else if (cocoCloseupActive && state.currentZone === 'planet') {
    const cy = getTerrainHeightWorld(COCO_GUIDE_POS.x, COCO_GUIDE_POS.z);
    desiredPitch = 11.0;
    desiredDist = 4.6;
    targetFocus.set(COCO_GUIDE_POS.x * 0.60, cy + 1.12, COCO_GUIDE_POS.z * 0.60);
  } else if (isTacticalOverview) {
    desiredPitch = 38.0;
    desiredDist = 10.72;
    targetFocus.set(player.pos.x, player.pos.y + 0.90, player.pos.z);
  }

  const smCam = 1 - Math.exp(-8.0 * dt);
  camRig.yaw += shortestAngleDiff(camRig.yaw, camRig.targetYaw) * smCam;
  camRig.pitchDeg = THREE.MathUtils.lerp(camRig.pitchDeg, desiredPitch, smCam);
  camRig.dist = THREE.MathUtils.lerp(camRig.dist, desiredDist, smCam);
  camRig.fov = THREE.MathUtils.lerp(camRig.fov, desiredFov, smCam);
  camRig.focus.lerp(targetFocus, smCam);

  if (Math.abs(camera.fov - camRig.fov) > 0.04) {
    camera.fov = camRig.fov;
    camera.updateProjectionMatrix();
  }

  const pitchRad = THREE.MathUtils.degToRad(camRig.pitchDeg);
  const hDist = Math.cos(pitchRad) * camRig.dist;
  const vDist = Math.sin(pitchRad) * camRig.dist;

  camera.position.set(
    camRig.focus.x + Math.sin(camRig.yaw) * hDist,
    camRig.focus.y + vDist,
    camRig.focus.z + Math.cos(camRig.yaw) * hDist
  );
  const aimPoint = camRig.focus.clone();
  if (!isTacticalOverview && !cocoCloseupActive && !photoMode.active) {
    aimPoint.y = player.pos.y + 1.30;
  }
  camera.lookAt(aimPoint);

  // 3) 아쿠아 바다 잔물결 셰이더 시간 유니폼 업데이트
  if (planetRefs?.waterUniforms) {
    planetRefs.waterUniforms.uWaterTime.value = tSec;
  }

  updateQuest3DNavigation(tSec);

  if (stardustPoints) {
    stardustPoints.rotation.y += dt * 0.025;
  }

  if (cocoGuideMesh) {
    const baseCy = getTerrainHeightWorld(COCO_GUIDE_POS.x, COCO_GUIDE_POS.z);
    if (cocoGuideMesh.userData.cocoBody) {
      cocoGuideMesh.userData.cocoBody.position.y = Math.sin(tSec * 2.1) * 0.07;
    }
    if (cocoGuideMesh.userData.auraPoints) {
      cocoGuideMesh.userData.auraPoints.rotation.y += dt * 0.65;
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
      tr.mesh.rotation.z = Math.sin(tr.shakeTimer * 36) * 0.11 * decay * tr.shakeDir;
    } else {
      tr.mesh.rotation.z = THREE.MathUtils.lerp(tr.mesh.rotation.z, Math.sin(tSec * 0.9 + tr.x) * 0.008, dt * 4);
    }
    if (tr.variant === 'deep_green' && tr.fruitCount < 3) {
      tr.respawnTimer += dt;
      if (tr.respawnTimer >= 18) {
        tr.respawnTimer = 0;
        tr.fruitCount = 3;
        (tr.mesh?.userData?.fruitMeshes || []).forEach((f) => { f.visible = true; });
      }
    }
  }

  if (worldTreeMesh?.userData) {
    if (worldTreeMesh.userData.fishOrbit) worldTreeMesh.userData.fishOrbit.rotation.y += dt * 0.62;
    if (worldTreeMesh.userData.swingPivot) worldTreeMesh.userData.swingPivot.rotation.x = Math.sin(tSec * 1.6) * 0.14;
    if (worldTreeMesh.userData.wtAura) worldTreeMesh.userData.wtAura.rotation.y += dt * 0.15;
  }

  // 물고기는 항상 곡선 해안선 남쪽 아쿠아 바다 수면 내부에서만 유영!
  for (const f of fishEntities) {
    const nx = f.baseX + Math.sin(tSec * 1.0 + f.phase) * 1.3;
    const minSeaZ = getOrganicShorelineZ(nx) + 3.2;
    const nz = Math.max(minSeaZ, f.baseZ + Math.cos(tSec * 0.85 + f.phase) * 0.85);
    f.mesh.position.x = nx;
    f.mesh.position.z = nz;
    f.mesh.rotation.y = Math.atan2(Math.cos(tSec * 1.0 + f.phase), -Math.sin(tSec * 0.85 + f.phase));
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

  for (let i = shockwaveRings.length - 1; i >= 0; i--) {
    const sw = shockwaveRings[i];
    sw.age += dt;
    const prog = Math.min(1, sw.age / Math.max(0.1, sw.duration));
    const curR = THREE.MathUtils.lerp(sw.startR, sw.endR, 1 - Math.pow(1 - prog, 2.2));
    sw.mesh.scale.setScalar(curR);
    sw.mesh.material.opacity = (1 - prog) * 0.82;
    if (prog >= 1) {
      scene.remove(sw.mesh);
      sw.mesh.geometry.dispose();
      sw.mesh.material.dispose();
      shockwaveRings.splice(i, 1);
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
    p.vel.y -= (p.gravity ?? 5.0) * dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    if (p.spin) {
      p.mesh.rotation.x += dt * p.spin;
      p.mesh.rotation.y += dt * p.spin * 0.7;
    }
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

// ==================== 2단계 인트로 & 23종 GLB 프리로드 ====================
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
      setTimeout(() => whiteSplash?.classList.add('hide'), 1400);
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
    if (pct < 88) setPct(pct + 12, '보송보송 벨벳 초원과 리얼 3D GLB 에셋 준비 중...');
  }, 240);

  preloadPetitGLBModels(() => {
    clearInterval(progTimer);
    setPct(100, '모든 리얼 3D GLB 에셋 100% 준비 완료!');
    rebuildWorld();
    refreshAvatarVisuals();
    loaderCard?.classList.add('hidden');
    btnRow?.classList.remove('hidden');
    setTimeout(() => {
      ensure3DThumbnailsGenerated(true);
      syncRadialWheelUI(state.activeTool);
    }, 120);
  });

  const dismiss = (msg) => {
    ambientAudio.startIfAllowed();
    introActive = false;
    overlay.classList.add('fade-out');
    setTimeout(() => overlay.classList.add('hidden'), 450);
    if (msg) showToast(msg);
  };

  document.getElementById('pp-btn-new-game')?.addEventListener('click', () => {
    resetToNewGame(true);
    dismiss('🌱 평화로운 벨벳 초원에 오신 것을 환영해요!');
  });

  document.getElementById('pp-btn-continue-game')?.addEventListener('click', () => {
    loadState();
    cocoCloseupActive = false;
    document.getElementById('pp-coco-dialog')?.classList.add('hidden');
    resetCameraActionState();
    rebuildWorld();
    refreshAvatarVisuals();
    applyAtmosphere();
    updateHUD();
    dismiss('🌿 저장된 내 평화의 초원으로 돌아왔어요!');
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
    onWorldTreeLevelUp: (lv, prof) => spawnWorldTreeGrowthWave(lv, prof),
    onStationCraftVFX: (stId, hex) => spawnStationRefineryVFX(stId, hex),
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
    photoMode,
    ambientAudio,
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
    toggleDevMode,
    togglePhotoMode,
    applyPhotoZoomPercent,
    resetCameraActionState,
    cancelActionCameraTween,
    resetToNewGame,
    closeCocoPrologueDialog,
    resolveRigidCollisions,
    getOrganicShorelineZ,
    getLogicalViewport,
    getTerrainHeightWorld,
    treeEntities,
    stationMeshes,
    fishEntities,
    cropMeshes,
    getResourceNodes: () => resourceNodes,
    getWorldTreeMesh: () => worldTreeMesh,
    getQuestNavRig: () => questNavRig,
    getCocoGuideMesh: () => cocoGuideMesh,
    getShippingBoxMesh: () => shippingBoxMesh,
    getCabinHouseMesh: () => cabinHouseMesh,
    getWorldAvatarMesh: () => worldAvatarMesh,
    getPlanetRefs: () => planetRefs,
    getLoadedGLBStatus,
    checkAndTriggerQuestUnlocks,
    showToolUnlockCelebration,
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
