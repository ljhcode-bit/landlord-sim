// 아쿠아리아 (AQUARIA : 산호 세계수의 숨결) — 하드코어 성취감 밸런싱 · 마일스톤 체크리스트 내비게이션 · 산소 간헐천 & 20% 저산소 맥동 경고 · 어종 등급별 반항 텐션 낚시 · 45~90초 탄성 리스폰 · 코너 끼임 방지 4x2 강체 물리 · 배타적 드로어 매니저 메인 엔진
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import {
  PLAYER_GENDERS,
  OXYGEN_MASK_TIERS,
  ABYSSAL_NPCS,
  CRAFT_MATERIALS,
  UNIQUE_ALCHEMY_RECIPES,
  REFINERY_STATIONS,
  RARE_MINERAL_EDITIONS,
  PLANET_ORIGINS,
  CROPS_CATALOG,
  RADIAL_TOOLS,
  EXTRA_TOOL_DEFS,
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
  WISH_SEED_STAGES,
  computeWorldTreeProfile
} from './petit-catalog.js';

import {
  GRID_N,
  TILE_SIZE,
  ELEV_STEP,
  OXYGEN_BARRIER_RADIUS,
  CRYSTAL_DOME_RADIUS,
  gridToWorld,
  worldToGrid,
  getCurvedDomeOffset,
  getOrganicShorelineZ,
  getSmoothBeachSlopeOffset,
  buildOxygenBarrierAndPortals,
  buildUnderwaterSkyCreaturesRig,
  buildPlanetTerrainMesh,
  buildSkySurfaceIslandZoneMesh,
  buildAbyssalTrenchZoneMesh,
  buildRefineryStationMesh,
  buildSeaShopMesh,
  buildAbyssalNPCMesh,
  buildLushGiantTreeMesh,
  buildQuestNavigationRig,
  buildShippingBoxMesh,
  buildCustomWorldTreeMesh,
  buildCropPlotMesh,
  buildMintTargetGridFrame,
  buildHumbleStarterCabinMesh,
  buildHouseConstructionMesh,
  buildTwigNodeMesh,
  buildSandMoundMesh,
  buildShellNodeMesh,
  buildSeaweedNodeMesh,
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
import {
  preloadPetitGLBModels,
  instantiateGLB,
  isGLBReady,
  getLoadedGLBStatus,
  PLAYER_UNIT_HEIGHT,
  attachSharedRendererFor3DCards,
  tickVisible3DCardCanvases,
  tickTitleCharacterStage,
  disposeObject3DTree
} from './petit-glb-loader.js';
import { createSystemsController, render3DPreviewSlotHtml } from './petit-systems.js';
import { createPetitFeaturesController, buildEvolvingWorldTreeStageMesh } from './petit-petit-features.js';
import { createTerraceFarmPlots, buildSeamlessChocolatePlotMesh, createFarmGardenAndNavController } from './petit-farm-garden-vfx.js';
import { createStoryAndLivingNPCController, attachDitheredXRaySilhouette } from './petit-story-living-npc.js';
import { createPhotoStudioAndAlbumController } from './petit-photo-album.js';
import { createLiveTitleDioramaController, renderAquariaOfficialLogoSVG } from './petit-title-diorama.js';
import { uiArtIcon, getToolArtName } from './petit-ui-art.js';
import {
  bakeAllGLBUIIcons,
  installGLBIconDOMObserver,
  render3DUIIcon,
  trigger3DButtonJellyPop
} from './petit-glb-icon-studio.js';
import {
  createResourceNodeManager,
  createLoadingDirector,
  createOverlaySlideDismissManager,
  formatCooldownKorean,
  HARVEST_RESPAWN_SECONDS
} from './petit-director-qol.js';
import {
  createStaminaAndHungerController,
  ENERGY_COSTS,
  isBedFurnitureId,
  isRestFurnitureId
} from './petit-stamina-hunger.js';
import { createAquaMapDecoratorController } from './petit-map-decorator.js';
import {
  createDeepSeaSwimmingHuntingController,
  buildSubDomeGreenhouseRig,
  buildNortheastDiveAirlockMesh,
  isInsideAnyBreathableDome,
  clampToConnectedDomes,
  SUBDOME_CENTER,
  SUBDOME_RADIUS,
  SUBDOME_DOOR_POS,
  NORTHEAST_DIVE_AIRLOCK_POS
} from './petit-deepsea-hunting.js';
import {
  createAquariaOriginalSocialEngine,
  ensureSocialAquariaState
} from './petit-aquaria-social-world.js';
import {
  createHyperAddictionCoreEngine,
  ensureHyperAddictionState
} from './petit-hyper-addiction-engine.js';
import { createSagaStoryEngine } from './petit-saga-story-engine.js';
import {
  ensureSagaStoryState,
  resolveStoryLoadingContext,
  LEGACY_VAULT_POS,
  ATLANTIS_MONOLITH_POS
} from './petit-saga-story-data.js';
import {
  createJuiceLocomotionState,
  stepJuiceLocomotion,
  projectWallSlideMove,
  createActionInputBuffer,
  createMagneticFocusRing,
  animateRollingNumber
} from './petit-juice-controls.js';
import { computeCosmeticCollectionBonus } from './petit-decor-dressroom-core.js';
import {
  getSafeDevicePixelRatio,
  createAdaptiveQualityGovernor,
  installLifecycleAndAudioShield,
  computeOfflineRentSummary,
  encodeSaveBackupCode,
  decodeSaveBackupCode,
  createIdleBreadcrumbTracker
} from './petit-production-readiness.js';
import { createVisualTutorialDirector } from './petit-visual-tutorials.js';
import { triggerNpcFurnitureToll, clearBlockedReefLot, BLOCKED_REEF_LOTS } from './petit-decor-synergy-lots.js';

const juiceLocoState = createJuiceLocomotionState();
const actionInputBuffer = createActionInputBuffer(150);
const qualityGovernor = createAdaptiveQualityGovernor();
const idleBreadcrumbTracker = createIdleBreadcrumbTracker(12.0);
let lifecycleShield = null;
let visualTutCtrl = null;
let npcPlaygroundTollAccum = 0;
let magneticFocusRing = null;

let petitFeatures = null;
let farmGardenNav = null;
let storyNpcCtrl = null;
let photoStudioCtrl = null;
let titleDioramaCtrl = null;
let resourceNodeMgr = null;
let loadingDirector = null;
let overlaySlideMgr = null;
let staminaCtrl = null;
let mapDecoratorCtrl = null;
let deepSeaCtrl = null;
let aquariaSocialEngine = null;
let hyperAddictionEngine = null;
let sagaStoryCtrl = null;
let subDomeRig = null;
let neAirlockMesh = null;
let wasOutsideCrystalDome = false;
let headBubbleCooldown = 0;
const _fishDummy = new THREE.Object3D();

// STEP 1.4: 가비지 컬렉션(GC) 제로화를 위한 전역 재사용 수학 객체 풀 & 연결 서브 어항 온실(x=-84) 포함 가시 거리 상수
const _tempVec1 = new THREE.Vector3();
const _tempVec2 = new THREE.Vector3();
const _tempVec3 = new THREE.Vector3();
const _tempAimVec = new THREE.Vector3();
const _tempBestPos = new THREE.Vector3();
const _tempBox1 = new THREE.Box3();
const DIST_CULL_SQ = 142 * 142;
let isWorldPaused = true;

const SAVE_KEY = 'aquaria_coral_sanctuary_v28';
// STEP 3.2: 4배 대확장 크리스탈 수족관 돔 평원에 주요 건물/설비를 오솔길 따라 여유 간격으로 배치!
const STARTER_CABIN_POS = { x: -20.0, z: -12.0 };
const SHIPPING_BOX_POS = { x: -17.5, z: 1.5 };
const SEA_SHOP_POS = { x: 20.0, z: -12.0 };
const COCO_GUIDE_POS = { x: 4.5, z: 4.2 };
const GEYSER_PORTAL_POS = { x: 0.0, z: -44.0 };
const ABYSS_PORTAL_POS = { x: 34.0, z: 28.0 };

// ==================== 수중 하프 · 칼림바 · 로즈 피아노 리버브 BGM & 저산소 경고 사운드 엔진 ====================
function createAquariaReverbAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let delayNode = null;
  let delayFeedback = null;
  let ambientFilter = null;
  let ambientGain = null;
  let windSource = null;
  let lfoOsc = null;
  let schedulerTimer = null;
  let enabled = true;
  let running = false;
  let stepIndex = 0;
  let activeBiome = 'aquaria';

  const STEP_MS = Math.round((60 / 70 / 2) * 1000);
  const CHORD_PROGRESSION = [
    { notes: [174.61, 220.00, 261.63, 329.63, 392.00], melody: [523.25, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25] },
    { notes: [196.00, 261.63, 329.63, 392.00, 493.88], melody: [659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 523.25, 659.25] },
    { notes: [146.83, 220.00, 261.63, 329.63, 440.00], melody: [587.33, 659.25, 880.00, 659.25, 587.33, 523.25, 440.00, 523.25] },
    { notes: [116.54, 174.61, 220.00, 293.66, 349.23], melody: [587.33, 523.25, 440.00, 523.25, 587.33, 698.46, 659.25, 587.33] }
  ];

  function ensureContext() {
    if (ctx) return ctx;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      masterGain = ctx.createGain();
      masterGain.gain.value = enabled ? 0.36 : 0.0;
      masterGain.connect(ctx.destination);

      delayNode = ctx.createDelay(1.2);
      delayNode.delayTime.value = 0.44;
      delayFeedback = ctx.createGain();
      delayFeedback.gain.value = 0.34;
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1280;

      delayNode.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delayNode);
      delayFilter.connect(masterGain);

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

      ambientFilter = ctx.createBiquadFilter();
      ambientFilter.type = 'lowpass';
      ambientFilter.frequency.value = 340;
      ambientFilter.Q.value = 1.1;

      lfoOsc = ctx.createOscillator();
      lfoOsc.frequency.value = 0.14;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 130;
      lfoOsc.connect(lfoGain);
      lfoGain.connect(ambientFilter.frequency);

      ambientGain = ctx.createGain();
      ambientGain.gain.value = 0.052;

      windSource.connect(ambientFilter);
      ambientFilter.connect(ambientGain);
      ambientGain.connect(masterGain);

      windSource.start();
      lfoOsc.start();
      return ctx;
    } catch (_) {
      ctx = null;
      return null;
    }
  }

  function setZoneBiome(zone) {
    activeBiome = zone === 'sky_island' ? 'sky_island' : (zone === 'abyss_trench' ? 'abyss_trench' : 'aquaria');
    if (!ctx || !ambientFilter) return;
    const now = ctx.currentTime;
    if (activeBiome === 'sky_island') {
      ambientFilter.type = 'bandpass';
      ambientFilter.frequency.setTargetAtTime(680, now, 0.35);
      delayFeedback.gain.setTargetAtTime(0.22, now, 0.35);
    } else if (activeBiome === 'abyss_trench') {
      ambientFilter.type = 'lowpass';
      ambientFilter.frequency.setTargetAtTime(220, now, 0.35);
      delayFeedback.gain.setTargetAtTime(0.42, now, 0.35);
    } else {
      ambientFilter.type = 'lowpass';
      ambientFilter.frequency.setTargetAtTime(340, now, 0.35);
      delayFeedback.gain.setTargetAtTime(0.34, now, 0.35);
    }
  }

  function playRhodesPadChord(freqs, now) {
    if (!ctx || !enabled) return;
    freqs.forEach((f, idx) => {
      const t0 = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      osc.type = 'sine';
      sub.type = 'triangle';
      osc.frequency.setValueAtTime(f, t0);
      sub.frequency.setValueAtTime(f * 0.5, t0);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(activeBiome === 'sky_island' ? 1150 : 780, t0);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(0.048, t0 + 0.08);
      env.gain.exponentialRampToValueAtTime(0.0008, t0 + 3.1);

      osc.connect(lp);
      sub.connect(lp);
      lp.connect(env);
      env.connect(masterGain);
      env.connect(delayNode);

      osc.start(t0);
      sub.start(t0);
      osc.stop(t0 + 3.2);
      sub.stop(t0 + 3.2);
    });
  }

  function playHarpKalimbaNote(freq, now) {
    if (!ctx || !enabled) return;
    const osc = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    osc.type = 'sine';
    shimmer.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    shimmer.frequency.setValueAtTime(freq * 2.0, now);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.16, now);
    overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.068, now + 0.016);
    env.gain.exponentialRampToValueAtTime(0.0008, now + 1.55);

    osc.connect(env);
    shimmer.connect(overGain);
    overGain.connect(env);
    env.connect(masterGain);
    env.connect(delayNode);

    osc.start(now);
    shimmer.start(now);
    osc.stop(now + 1.62);
    shimmer.stop(now + 0.32);
  }

  function playWaterBubblePop(now) {
    if (!ctx || !enabled) return;
    const startF = 420 + Math.random() * 260;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(startF * 2.15, now + 0.085);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.026, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0005, now + 0.11);

    osc.connect(env);
    env.connect(delayNode);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  function playDistantWhaleCall(now) {
    if (!ctx || !enabled) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(195, now + 1.4);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.028, now + 0.35);
    env.gain.exponentialRampToValueAtTime(0.0005, now + 1.85);
    osc.connect(env);
    env.connect(delayNode);
    osc.start(now);
    osc.stop(now + 1.9);
  }

  function playSeagullChirp(now) {
    if (!ctx || !enabled) return;
    const base = 1480 + Math.random() * 280;
    [0, 0.18].forEach((off, idx) => {
      const t0 = now + off;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * (idx === 0 ? 1.12 : 1.0), t0);
      osc.frequency.exponentialRampToValueAtTime(base * 0.82, t0 + 0.14);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(0.020, t0 + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.16);
      osc.connect(env);
      env.connect(delayNode);
      osc.start(t0);
      osc.stop(t0 + 0.18);
    });
  }

  function playLowOxygenAlertBeep() {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime + 0.01;
    [880, 659.25].forEach((f, idx) => {
      const t0 = now + idx * 0.14;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t0);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(0.045, t0 + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.12);
      osc.connect(env);
      env.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.13);
    });
  }

  function tickStep() {
    if (!ctx || !enabled || ctx.state !== 'running') return;
    const now = ctx.currentTime + 0.03;
    const barIdx = Math.floor(stepIndex / 8) % CHORD_PROGRESSION.length;
    const beatInBar = stepIndex % 8;
    const chord = CHORD_PROGRESSION[barIdx];

    if (beatInBar === 0) {
      playRhodesPadChord(chord.notes, now);
    }
    if (beatInBar % 2 === 0 || Math.random() < 0.48) {
      const pitchMult = activeBiome === 'abyss_trench' ? 0.5 : 1.0;
      playHarpKalimbaNote(chord.melody[beatInBar % chord.melody.length] * pitchMult, now);
    }

    if (activeBiome === 'sky_island') {
      if (stepIndex % 20 === 10) playSeagullChirp(now + 0.1);
    } else {
      if (stepIndex % 10 === 4 && Math.random() < 0.68) playWaterBubblePop(now + 0.08);
      if (stepIndex % 32 === 18) playDistantWhaleCall(now + 0.15);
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
    playHarpKalimbaNote(freq, ctx.currentTime + 0.01);
  }

  function playWhaleHorn() {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    playDistantWhaleCall(ctx.currentTime + 0.02);
  }

  return {
    startIfAllowed,
    toggle,
    setZoneBiome,
    playSoftChime,
    playWhaleHorn,
    playLowOxygenAlertBeep,
    isEnabled: () => enabled
  };
}

const ambientAudio = createAquariaReverbAudioEngine();

function createDefaultOpenFieldTerrain() {
  const grid = [];
  for (let gz = 0; gz < GRID_N; gz++) {
    const row = [];
    for (let gx = 0; gx < GRID_N; gx++) {
      let h = 0;
      let water = false;
      let waterfall = false;
      let decal = null;

      const inNorthGeyserCorridor = gx >= 10 && gx <= 13 && gz <= 5;
      const inAbyssRampCorridor = gx >= 16 && gz >= 14;
      // STEP 4 (v43): 서쪽 반구형 서브 어항 온실 연결 통로(x <= -42, |z| <= 16 -> gx <= 5, gz 10..17)는 단차 없는 평지(h=0) 보장!
      const inWestGreenhouseCorridor = gx <= 5 && gz >= 10 && gz <= 17;

      if (!inNorthGeyserCorridor && !inAbyssRampCorridor && !inWestGreenhouseCorridor) {
        if (gz <= 1) h = 2;
        else if (gz === 2 || gz === 3) h = 1;

        if (gx <= 1 && gz < 16) h = Math.max(h, 2);
        else if (gx === 2 && gz < 14) h = Math.max(h, 1);

        if (gx >= 22 && gz < 14) h = Math.max(h, 2);
        else if (gx === 21 && gz < 13) h = Math.max(h, 1);
      }

      if (gx === 19 && gz === 3) {
        h = 1;
        waterfall = true;
      }
      if (gx === 19 && gz >= 4 && gz <= 13) {
        h = 0;
        water = true;
        if (gz === 9 || gz === 10) decal = 'wood_bridge';
      }

      row.push({ h, water, waterfall, decal });
    }
    grid.push(row);
  }
  return grid;
}

// STEP 2: 통나무 틀 100% 폐기 -> 일체형 다크 초콜릿 3×4 테라스 대농장(12칸)!
function createStarterCropPlots() {
  return createTerraceFarmPlots();
}

// STEP 3 (v43): 수관 바깥 아랫단에 황금 망고·루비 사과·코랄 복숭아가 달린 다층 잎사귀 과일나무 3그루 기본 배치!
function createStarterTrees() {
  return [
    { id: 'tr_0', x: -8.5, z: -4.5, variant: 'mango', fruitKind: 'mango' },
    { id: 'tr_1', x: 8.8, z: -5.2, variant: 'apple', fruitKind: 'apple' },
    { id: 'tr_2', x: -5.6, z: 8.2, variant: 'peach', fruitKind: 'peach' }
  ];
}

// ==================== STEP 1.1: 엄격한 초기 시작 조건 (0 G · Lv.1 · 기운 100/100 · 인벤토리 0개 · 오직 '✋ 맨손'만 보유!) ====================
function createDefaultState(gender = 'male') {
  return {
    devMode: false,
    coins: 0,
    energy: 100,
    maxEnergy: 100,
    speedBuffRemainingSec: 0,
    decoratorStock: {},
    decoratorSeededV43: false,
    paintedFloorTiles: [],
    wateringCanCharges: 0,
    playerLevel: 1,
    natureExp: 0,
    oxygenMaskTier: 0,
    oxygenPct: 100,
    unlockedRoyalWings: false,
    ownedCosmetics: ['jellyfish_hood'],
    craftedUniques: [],
    completedStarOrders: [],
    currentZone: 'planet',
    planetOrigin: 'aquaria',
    season: 'spring',
    stageId: 1,
    activeTool: 'hand',
    unlockedTools: ['hand'],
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
      composite: { water: 0, crop: 0, plank_gem: 0, fish: 0 },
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
      landscaped: 0,
      skyIslandGathered: 0,
      abyssGathered: 0
    },
    harvestCooldowns: {},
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
    planetPlaced: [
      { uid: 'starter_rest_bed_v43', catalogId: 'furn_pearl_shell_bed', pos: [-14.2, 0, -5.4], rotY: 0.32, lightOn: true, edition: null, buildProgress: 100 },
      { uid: 'starter_rest_lounger_v43', catalogId: 'furn_beach_sun_lounger', pos: [-11.5, 0, -5.8], rotY: 0.22, lightOn: true, edition: null, buildProgress: 100 },
      { uid: 'starter_rest_swing_v43', catalogId: 'furn_rattan_egg_swing', pos: [-9.2, 0, -6.2], rotY: -0.18, lightOn: true, edition: null, buildProgress: 100 }
    ],
    indoorPlaced: [],
    story: {
      stage: 0,
      openingSeen: false,
      talkedMungchi: false,
      talkedHaeri: false,
      talkedDori: false,
      seedPlanted: false,
      wateredSprout: false,
      treeDemoSeen: false,
      harvestedFruitCount: 0,
      builtHouse: false,
      farmDemoSeen: false,
      harvestedCropCount: 0,
      builtAirlock: false,
      outsideFishCaught: 0,
      builtShop: false,
      builtCafe: false,
      builtMuseum: false,
      pinned: true,
      activeJournalTab: 'story',
      unlockedPhotoAlbum: true
    },
    avatar: normalizeAvatarState({ gender, oxygenMaskTier: 0, wearOxygenMask: false })
  };
}

const state = createDefaultState('male');
let devBackupSnapshot = null;
let backupHomeSnapshot = null;
let systems = null;
let introActive = true;
let radialWheelOpen = false;
let cocoCloseupActive = false;
let alchemyCloseupTimer = 0;
let alchemyCloseupTarget = new THREE.Vector3();
let goldenWhaleSummonTimer = 0;
let barrierWarnCooldown = 0;
let lowO2BeepCooldown = 0;
let airGeyserToastCooldown = 0;
let footBubbleCooldown = 0;
let manualToolHoldUntil = 0;
let lastManualLookAt = 0;

let isCameraLocked = false;
let inActionCutscene = false;
let actionSafetyTimer = null;

// STEP 2.3: 어종 등급별 반항 패턴(Pull-back Tension) 심해 해류 낚시 상태
const fishingMiniGame = {
  active: false,
  holding: false,
  tension: 24,
  fishGrade: 'common', // 'common' | 'rare' | 'legendary'
  fishId: 'fish_cloud_carp',
  surgePhase: 0,
  isSurging: false,
  targetFishMesh: null
};

const photoMode = {
  active: false,
  zoomPct: 58,
  targetDist: 4.3,
  targetFov: 37,
  targetPitchDeg: 22.0,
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
let skyIslandRefs = null;
let abyssTrenchRefs = null;
let indoorRefs = null;
let oxygenPortalRig = null;
let skyCreaturesRig = null;
let seaShopMesh = null;
let worldAvatarMesh = null;
let worldTreeMesh = null;
let questNavRig = null;
let shippingBoxMesh = null;
let shippingBoxBounce = 0;
let cabinHouseMesh = null;
let mintTargetFrame = null;
let ghostGroup = null;
let stardustPoints = null;

const npcEntities = [];
const stationMeshes = new Map();
const cropMeshes = new Map();
const placedMeshes = new Map();
const jellyBouncePopList = [];
const elasticRespawnList = [];
const pendingRespawns = [];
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
let nearbyShakeTree = null;

let toolUnlockStage = null;
let dressupStudio = null;

// ==================== STEP 1 ~ STEP 3: 오픈월드 광각 줌아웃 & 전방 시선 리드(Look-Ahead) 카메라 상수 & 프리셋 ====================
const DEFAULT_CAM_FOV = 50.0;
const DEFAULT_CAM_DIST = 7.2;
const DEFAULT_CAM_PITCH = 15.0;
const MIN_CAM_DIST = 3.5;
const MAX_CAM_DIST = 16.0;
const MIN_CAM_PITCH_DEG = 5.0;
const MAX_CAM_PITCH_DEG = 48.0;

const CAMERA_VIEW_PRESETS = [
  { id: 'default', label: '기본', fullName: '기본 시야', fov: 50.0, dist: 7.2, pitchDeg: 15.0, cssClass: '' },
  { id: 'wide', label: '넓게', fullName: '넓게 보기 (축소)', fov: 55.0, dist: 11.5, pitchDeg: 24.0, cssClass: 'preset-wide' },
  { id: 'horizon', label: '정면', fullName: '정면/하늘 보기', fov: 48.0, dist: 6.0, pitchDeg: 7.0, cssClass: 'preset-horizon' }
];

const camRig = {
  yaw: 0.0,
  targetYaw: 0.0,
  pitchDeg: DEFAULT_CAM_PITCH,
  targetPitchDeg: DEFAULT_CAM_PITCH,
  dist: DEFAULT_CAM_DIST,
  targetDist: DEFAULT_CAM_DIST,
  fov: DEFAULT_CAM_FOV,
  targetFov: DEFAULT_CAM_FOV,
  presetIdx: 0,
  focus: new THREE.Vector3(0, 1.0, 5.2)
};

function applyCameraViewPreset(nextIdx, withToast = true) {
  const idx = ((nextIdx % CAMERA_VIEW_PRESETS.length) + CAMERA_VIEW_PRESETS.length) % CAMERA_VIEW_PRESETS.length;
  const preset = CAMERA_VIEW_PRESETS[idx];
  camRig.presetIdx = idx;
  camRig.targetFov = preset.fov;
  camRig.targetDist = preset.dist;
  camRig.targetPitchDeg = preset.pitchDeg;
  lastManualLookAt = performance.now();

  const btn = document.getElementById('pp-btn-cam-preset');
  if (btn) {
    btn.classList.remove('preset-wide', 'preset-horizon');
    if (preset.cssClass) btn.classList.add(preset.cssClass);
    const lbl = document.getElementById('pp-cam-preset-lbl');
    if (lbl) lbl.textContent = `시점: ${preset.label}`;
  }
  if (withToast) {
    showToast(`🔭 시점 전환: ${preset.fullName}`);
  }
}

const player = {
  pos: new THREE.Vector3(0, 0, 5.2),
  facingYaw: Math.PI,
  speed: 6.9,
  bobPhase: 0,
  sprinting: false,
  keys: { w: false, a: false, s: false, d: false, shift: false },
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
  touchId: null,
  originX: 0,
  originY: 0,
  vecX: 0,
  vecY: 0,
  maxRadius: 30
};

// ==================== 전역 상태 기반 화이트리스트 UI 격리 엔진 (body[data-ui-mode]) ====================
// 우선순위: loading > cutscene > dialogue > playing
const aquariaUIModeState = {
  loading: false,
  cutscene: false,
  dialogue: false,
  hudHiddenBySubScreen: false
};

function computeGlobalUIMode() {
  if (aquariaUIModeState.loading) return 'loading';
  if (aquariaUIModeState.cutscene) return 'cutscene';
  if (aquariaUIModeState.dialogue) return 'dialogue';
  if (aquariaUIModeState.hudHiddenBySubScreen) return 'cutscene';
  return 'playing';
}

function syncGlobalUIMode() {
  const mode = computeGlobalUIMode();
  if (typeof document !== 'undefined' && document.body) {
    document.body.dataset.uiMode = mode;
  }
  return mode;
}

if (typeof window !== 'undefined') {
  window.__aquariaUIMode = {
    state: aquariaUIModeState,
    setLoading(flag) {
      aquariaUIModeState.loading = Boolean(flag);
      return syncGlobalUIMode();
    },
    setDialogue(flag) {
      aquariaUIModeState.dialogue = Boolean(flag);
      return syncGlobalUIMode();
    },
    setCutscene(flag) {
      aquariaUIModeState.cutscene = Boolean(flag);
      return syncGlobalUIMode();
    },
    setSubScreenHidden(flag) {
      aquariaUIModeState.hudHiddenBySubScreen = Boolean(flag);
      return syncGlobalUIMode();
    },
    getMode() {
      return computeGlobalUIMode();
    },
    resetToPlaying() {
      aquariaUIModeState.loading = false;
      aquariaUIModeState.cutscene = false;
      aquariaUIModeState.dialogue = false;
      aquariaUIModeState.hudHiddenBySubScreen = false;
      return syncGlobalUIMode();
    }
  };
}

// STEP 4.1: 모든 서브 화면(가방/옷장/꾸미기/상점/공방/도감/포토모드/정밀농사) 진입 시 필드 HUD 100% 숨김 토글
function setFieldHUDVisible(isVisible) {
  const gc = document.getElementById('game-container');
  const shouldHide = !isVisible || Boolean(introActive);
  window.__aquariaUIMode?.setSubScreenHidden?.(shouldHide);
  if (!gc) return;
  gc.classList.toggle('pp-field-hud-hidden', shouldHide);
  gc.classList.toggle('pp-ui-modal-open', shouldHide);
  gc.classList.toggle('pp-intro-active', Boolean(introActive));
  if (shouldHide) {
    document.getElementById('pp-more-menu-drawer')?.classList.add('hidden');
  }
}

function syncJoystickOverlayVisibility() {
  const gc = document.getElementById('game-container');
  if (!gc) return;
  const isVisOpen = (id) => {
    const el = document.getElementById(id);
    return Boolean(el && !el.classList.contains('hidden'));
  };
  const subOpen = isVisOpen('pp-modal-subapp');
  const expOpen = isVisOpen('pp-modal-expand');
  const duOpen = Boolean(dressupStudio?.open) || isVisOpen('pp-dressup-studio');
  const unlockOpen = isVisOpen('pp-tool-unlock-modal');
  const timelineOpen = isVisOpen('pp-tree-timeline-overlay');
  const journalOpen = isVisOpen('pp-petit-journal-modal');
  const albumOpen = isVisOpen('pp-memory-album-modal');
  const phoneOpen = isVisOpen('pp-lumiphone-overlay');
  const cookOpen = isVisOpen('pp-cafe-cooking-modal');
  const anySubScreen = Boolean(
    introActive ||
    subOpen ||
    expOpen ||
    duOpen ||
    unlockOpen ||
    timelineOpen ||
    journalOpen ||
    albumOpen ||
    phoneOpen ||
    cookOpen ||
    radialWheelOpen ||
    state.decorateMode ||
    mapDecoratorCtrl?.isActive?.() ||
    photoMode.active ||
    photoStudioCtrl?.isStudioActive?.() ||
    state.precisionFarmMode
  );
  setFieldHUDVisible(!anySubScreen);
}

function unlockMovementOnPlayerInput() {
  ambientAudio.startIfAllowed();
  farmGardenNav?.cancelAutoWalk(true);
  if (cocoCloseupActive) {
    closeCocoPrologueDialog();
  }
  if (isCameraLocked || inActionCutscene || alchemyCloseupTimer > 0) {
    resetCameraActionState();
  }
  if (!introActive) {
    isWorldPaused = false;
  }
  if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
    document.activeElement.blur();
  }
}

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
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}

// ==================== STEP 3.4 & STEP 5 (v44): 모든 팝업·드로어·트레이 중첩 완벽 차단 배타적 매니저 ====================
function closeAllExclusiveDrawers(exceptKey = '') {
  if (exceptKey !== 'more') document.getElementById('pp-more-menu-drawer')?.classList.add('hidden');
  if (exceptKey !== 'subapp') document.getElementById('pp-modal-subapp')?.classList.add('hidden');
  if (exceptKey !== 'expand') document.getElementById('pp-modal-expand')?.classList.add('hidden');
  if (exceptKey !== 'tree_timeline') document.getElementById('pp-tree-timeline-overlay')?.classList.add('hidden');
  if (exceptKey !== 'journal') document.getElementById('pp-petit-journal-modal')?.classList.add('hidden');
  if (exceptKey !== 'lumiphone') document.getElementById('pp-lumiphone-overlay')?.classList.add('hidden');
  if (exceptKey !== 'broadcast') document.getElementById('pp-broadcast-overlay')?.classList.add('hidden');
  if (exceptKey !== 'memory_album') document.getElementById('pp-memory-album-modal')?.classList.add('hidden');
  if (exceptKey !== 'saga_notebook') sagaStoryCtrl?.closeSagaNotebookModal?.();
  if (exceptKey !== 'snack_tray') staminaCtrl?.hideQuickSnackTray?.();
  if (exceptKey !== 'cafe_cooking') staminaCtrl?.closeCafeCookingModal?.();
  if (exceptKey !== 'radial' && radialWheelOpen) closeRadialWheel();
  if (exceptKey !== 'coco' && cocoCloseupActive) {
    cocoCloseupActive = false;
    document.getElementById('pp-coco-dialog')?.classList.add('hidden');
  }
  if (exceptKey !== 'dressup' && dressupStudio?.open) {
    document.getElementById('pp-dressup-studio')?.classList.add('hidden');
    dressupStudio.open = false;
  }
  if (exceptKey !== 'map_decorator' && mapDecoratorCtrl?.isActive?.()) {
    mapDecoratorCtrl.exitMapDecorator();
  }
  if (exceptKey !== 'builder' && state.decorateMode && !mapDecoratorCtrl?.isActive?.()) {
    state.decorateMode = false;
    document.getElementById('pp-builder-dock')?.classList.add('hidden');
    document.getElementById('pp-play-bottom-bar')?.classList.remove('hidden');
    document.getElementById('pp-right-cluster')?.classList.remove('hidden');
    if (indoorRefs?.floorGrid) indoorRefs.floorGrid.visible = false;
    clearBuilderGhost();
  }
  if (exceptKey !== 'photo' && photoMode.active) {
    photoMode.active = false;
    document.getElementById('pp-btn-snap')?.classList.remove('active');
    document.getElementById('pp-photo-mode-bar')?.classList.add('hidden');
    camRig.targetDist = DEFAULT_CAM_DIST;
    camRig.targetPitchDeg = DEFAULT_CAM_PITCH;
    camRig.fov = DEFAULT_CAM_FOV;
  }
  syncJoystickOverlayVisibility();
}

function resetCameraActionState() {
  isCameraLocked = false;
  inActionCutscene = false;
  alchemyCloseupTimer = 0;
  if (actionSafetyTimer) {
    clearTimeout(actionSafetyTimer);
    actionSafetyTimer = null;
  }
  if (!photoMode.active && camera) {
    const presetFov = camRig.targetFov || DEFAULT_CAM_FOV;
    camRig.targetDist = THREE.MathUtils.clamp(camRig.targetDist, MIN_CAM_DIST, MAX_CAM_DIST);
    camRig.fov = presetFov;
    camera.fov = presetFov;
    camera.updateProjectionMatrix();
  }
}

function cancelActionCameraTween() {
  cocoCloseupActive = false;
  alchemyCloseupTimer = 0;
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
  photoMode.targetDist = THREE.MathUtils.lerp(16.0, 1.8, t);
  photoMode.targetFov = THREE.MathUtils.lerp(62.0, 24.0, t);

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
  if (next) closeAllExclusiveDrawers('photo');
  photoMode.active = next;
  document.getElementById('pp-btn-snap')?.classList.toggle('active', next);
  document.getElementById('pp-photo-mode-bar')?.classList.toggle('hidden', !next);

  if (next) {
    photoMode.targetPitchDeg = THREE.MathUtils.clamp(camRig.pitchDeg, 8.0, 36.0);
    applyPhotoZoomPercent(photoMode.zoomPct);
    showToast('📷 포토 모드 ON! 1.8m 초근접부터 16m 심해 광각까지 촬영하세요!');
  } else {
    const curPreset = CAMERA_VIEW_PRESETS[camRig.presetIdx] || CAMERA_VIEW_PRESETS[0];
    camRig.targetDist = curPreset.dist;
    camRig.targetPitchDeg = curPreset.pitchDeg;
    camRig.targetFov = curPreset.fov;
    camRig.fov = curPreset.fov;
    if (camera) {
      camera.fov = curPreset.fov;
      camera.updateProjectionMatrix();
    }
    showToast('📷 포토 모드 종료 · 자유 시점 복귀');
  }
  syncJoystickOverlayVisibility();
  updateHUD();
}

// ==================== [🛠️ DEV: OFF / ON] 개발자 모드 토글 ====================
function toggleDevMode(forceVal) {
  const next = typeof forceVal === 'boolean' ? forceVal : !state.devMode;
  if (next === state.devMode) return;

  if (next) {
    devBackupSnapshot = JSON.parse(JSON.stringify({
      coins: state.coins,
      playerLevel: state.playerLevel,
      oxygenMaskTier: state.oxygenMaskTier,
      oxygenPct: state.oxygenPct,
      unlockedRoyalWings: state.unlockedRoyalWings,
      ownedCosmetics: state.ownedCosmetics,
      wateringCanCharges: state.wateringCanCharges,
      unlockedTools: state.unlockedTools,
      unlockedQuestIds: state.unlockedQuestIds,
      claimedMissionIds: state.claimedMissionIds,
      neighborVisitUnlocked: state.neighborVisitUnlocked,
      inventory: state.inventory,
      discoveredIds: state.discoveredIds,
      craftStats: state.craftStats,
      worldTree: state.worldTree,
      story: state.story,
      avatar: state.avatar
    }));

    state.devMode = true;
    state.coins = 999999;
    state.energy = 100;
    state.maxEnergy = 100;
    state.playerLevel = Math.max(state.playerLevel || 1, 10);
    state.oxygenMaskTier = 2;
    state.oxygenPct = 100;
    state.avatar.oxygenMaskTier = 2;
    state.avatar.wearOxygenMask = true;
    state.unlockedRoyalWings = true;
    state.ownedCosmetics = ['jellyfish_hood', 'coral_sprout_hat', 'manta_starlight_cape', 'atlantis_royal_cape'];
    state.wateringCanCharges = 5;
    state.neighborVisitUnlocked = true;
    state.unlockedTools = RADIAL_TOOLS.map((t) => t.id);
    if (state.worldTree) state.worldTree.level = Math.max(5, state.worldTree.level || 0);
    if (state.story) {
      state.story = {
        ...state.story,
        stage: 5,
        seedPlanted: true,
        wateredSprout: true,
        treeDemoSeen: true,
        builtHouse: true,
        farmDemoSeen: true,
        builtAirlock: true,
        builtShop: true,
        builtCafe: true,
        builtMuseum: true
      };
    }

    // STEP 7.1: 체험 모드 최초 1회 적정 수량(10개)만 깔끔하게 지급 (가방 3000+ 무한 폭증 차단!)
    const devStarterMats = [
      'brine_water', 'fine_sand', 'twig', 'wildflower', 'pure_water', 'crafted_plank', 'deep_pearl', 'solar_amber_crystal', 'oxygen_refill_potion',
      'fruit_golden_mango', 'fruit_ruby_apple', 'fruit_coral_peach', 'food_seaweed_onigiri', 'food_fruit_cream_tart', 'food_golden_seafood_porridge', 'seaweed'
    ];
    for (const mid of devStarterMats) {
      state.inventory[mid] = Math.max(state.inventory[mid] || 0, 10);
      if (!state.discoveredIds.includes(mid)) state.discoveredIds.push(mid);
    }
    for (const crop of CROPS_CATALOG) {
      state.inventory[crop.id] = Math.max(state.inventory[crop.id] || 0, 5);
      if (!state.discoveredIds.includes(crop.id)) state.discoveredIds.push(crop.id);
    }
    for (const g of OXYGEN_MASK_TIERS) {
      if (!state.discoveredIds.includes(g.id)) state.discoveredIds.push(g.id);
    }

    rebuildWorld();
    refreshAvatarVisuals();
    syncRadialWheelUI(state.activeTool);
    updateHUD();
    showToast('체험 ON · 모든 도구 & 산소마스크 활성화!');
  } else {
    state.devMode = false;
    if (devBackupSnapshot) {
      state.coins = devBackupSnapshot.coins;
      state.playerLevel = devBackupSnapshot.playerLevel;
      state.oxygenMaskTier = devBackupSnapshot.oxygenMaskTier;
      state.oxygenPct = devBackupSnapshot.oxygenPct;
      state.unlockedRoyalWings = devBackupSnapshot.unlockedRoyalWings;
      state.ownedCosmetics = devBackupSnapshot.ownedCosmetics;
      state.wateringCanCharges = devBackupSnapshot.wateringCanCharges;
      state.unlockedTools = devBackupSnapshot.unlockedTools;
      state.unlockedQuestIds = devBackupSnapshot.unlockedQuestIds;
      state.claimedMissionIds = devBackupSnapshot.claimedMissionIds;
      state.neighborVisitUnlocked = devBackupSnapshot.neighborVisitUnlocked;
      state.inventory = devBackupSnapshot.inventory;
      state.discoveredIds = devBackupSnapshot.discoveredIds;
      state.craftStats = devBackupSnapshot.craftStats;
      if (devBackupSnapshot.worldTree) state.worldTree = devBackupSnapshot.worldTree;
      if (devBackupSnapshot.story) state.story = devBackupSnapshot.story;
      state.avatar = normalizeAvatarState(devBackupSnapshot.avatar);
      devBackupSnapshot = null;
    }
    if (state.oxygenMaskTier < 1 && (state.currentZone === 'sky_island' || state.currentZone === 'abyss_trench')) {
      state.currentZone = 'planet';
      player.pos.set(0, getTerrainHeightWorld(0, 5.2), 5.2);
    }
    if (!isToolUnlocked(state.activeTool)) {
      state.activeTool = 'hand';
    }
    if (state.decorateMode && !isToolUnlocked('hammer')) {
      toggleBuilderMode(false);
    }
    rebuildWorld();
    refreshAvatarVisuals();
    applyAtmosphere();
    syncRadialWheelUI(state.activeTool);
    updateHUD();
    saveState();
    showToast('🛠️ [DEV: OFF] 일반 성장 밸런싱 모드로 복구되었어요!');
  }
}

// ==================== STEP 3.5: 세이브/로드(localStorage) & [🌱 새 해저 성소 개척하기] 완전 초기화 ====================
function saveState() {
  if (state.visitingVillageId || state.devMode) return;
  try {
    const payload = {
      ...state,
      savedPlayerPos: [player.pos.x, player.pos.y, player.pos.z]
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch (_) {}
}

function finiteNum(val, fallback, minVal = -Infinity, maxVal = Infinity) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(minVal, Math.min(maxVal, n));
}

function sanitizeNumericDict(rawObj) {
  const out = {};
  if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) return out;
  for (const [k, v] of Object.entries(rawObj)) {
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0) {
      out[k] = Math.floor(n);
    }
  }
  return out;
}

function sanitizeAndMigrateSaveState(parsed) {
  const safeParsed = (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
  const gender = safeParsed?.avatar?.gender === 'female' ? 'female' : 'male';
  const def = createDefaultState(gender);

  const maxEnergy = finiteNum(safeParsed.maxEnergy, 100, 10, 500);
  const energy = finiteNum(safeParsed.energy, maxEnergy, 0, maxEnergy);
  const rawZone = String(safeParsed.currentZone || 'planet');
  const validZones = new Set(['planet', 'indoor', 'sky_island', 'abyss_trench']);
  const wasInDeepSea = rawZone === 'deep_sea_reef';
  const currentZone = validZones.has(rawZone) ? rawZone : 'planet';

  const rawWt = (safeParsed.worldTree && typeof safeParsed.worldTree === 'object') ? safeParsed.worldTree : {};
  const rawStory = (safeParsed.story && typeof safeParsed.story === 'object') ? safeParsed.story : {};
  const rawCottage = (safeParsed.cottageBuild && typeof safeParsed.cottageBuild === 'object') ? safeParsed.cottageBuild : {};

  const merged = {
    ...def,
    ...safeParsed,
    devMode: false,
    decorateMode: false,
    precisionFarmMode: false,
    visitingVillageId: null,
    coins: Math.floor(finiteNum(safeParsed.coins, 0, 0, 999999999)),
    energy,
    maxEnergy,
    speedBuffRemainingSec: finiteNum(safeParsed.speedBuffRemainingSec, 0, 0, 3600),
    wateringCanCharges: Math.floor(finiteNum(safeParsed.wateringCanCharges, 0, 0, 5)),
    playerLevel: Math.floor(finiteNum(safeParsed.playerLevel, 1, 1, 99)),
    natureExp: finiteNum(safeParsed.natureExp, 0, 0, 99999999),
    lukaEnergy: Math.floor(finiteNum(safeParsed.lukaEnergy, 10, 0, 999999)),
    oxygenMaskTier: Math.floor(finiteNum(safeParsed.oxygenMaskTier, 0, 0, 2)),
    oxygenPct: finiteNum(safeParsed.oxygenPct, 100, 0, 100),
    currentZone,
    cottageBuild: {
      ...def.cottageBuild,
      ...rawCottage,
      stage: Math.floor(finiteNum(rawCottage.stage, 0, 0, 4)),
      progress: finiteNum(rawCottage.progress, 0, 0, 100),
      upgraded: Boolean(rawCottage.upgraded)
    },
    worldTree: {
      ...def.worldTree,
      ...rawWt,
      level: Math.floor(finiteNum(rawWt.level, 0, 0, 20)),
      exp: finiteNum(rawWt.exp, 0, 0, 9999999),
      waterCount: Math.floor(finiteNum(rawWt.waterCount, 0, 0, 99999)),
      composite: { ...def.worldTree.composite, ...sanitizeNumericDict(rawWt.composite) },
      dna: { ...def.worldTree.dna, ...sanitizeNumericDict(rawWt.dna) }
    },
    story: {
      ...def.story,
      ...rawStory,
      stage: Math.floor(finiteNum(rawStory.stage, 0, 0, 10)),
      harvestedFruitCount: Math.floor(finiteNum(rawStory.harvestedFruitCount, 0, 0, 99999)),
      harvestedCropCount: Math.floor(finiteNum(rawStory.harvestedCropCount, 0, 0, 99999)),
      outsideFishCaught: Math.floor(finiteNum(rawStory.outsideFishCaught, 0, 0, 99999))
    },
    gatherStats: { ...def.gatherStats, ...sanitizeNumericDict(safeParsed.gatherStats) },
    craftStats: { ...def.craftStats, ...sanitizeNumericDict(safeParsed.craftStats) },
    inventory: sanitizeNumericDict(safeParsed.inventory),
    harvestCooldowns: {},
    decoratorStock: sanitizeNumericDict(safeParsed.decoratorStock),
    paintedFloorTiles: Array.isArray(safeParsed.paintedFloorTiles)
      ? safeParsed.paintedFloorTiles.filter((t) => t && Number.isFinite(Number(t.x)) && Number.isFinite(Number(t.z)) && typeof t.swatchId === 'string')
          .map((t) => ({ x: Number(t.x), z: Number(t.z), swatchId: t.swatchId }))
      : [],
    discoveredIds: Array.isArray(safeParsed.discoveredIds) ? safeParsed.discoveredIds.filter((x) => typeof x === 'string') : [],
    ownedCosmetics: Array.isArray(safeParsed.ownedCosmetics) && safeParsed.ownedCosmetics.length > 0
      ? safeParsed.ownedCosmetics.filter((x) => typeof x === 'string')
      : ['jellyfish_hood'],
    craftedUniques: Array.isArray(safeParsed.craftedUniques) ? safeParsed.craftedUniques.filter((x) => typeof x === 'string') : [],
    completedStarOrders: Array.isArray(safeParsed.completedStarOrders) ? safeParsed.completedStarOrders.filter((x) => typeof x === 'string') : [],
    unlockedQuestIds: Array.isArray(safeParsed.unlockedQuestIds) ? safeParsed.unlockedQuestIds.filter((x) => typeof x === 'string') : [],
    claimedMissionIds: Array.isArray(safeParsed.claimedMissionIds) ? safeParsed.claimedMissionIds.filter((x) => typeof x === 'string') : [],
    cheeredVillages: Array.isArray(safeParsed.cheeredVillages) ? safeParsed.cheeredVillages.filter((x) => typeof x === 'string') : [],
    avatar: normalizeAvatarState({
      ...(safeParsed.avatar && typeof safeParsed.avatar === 'object' ? safeParsed.avatar : {}),
      oxygenMaskTier: Math.floor(finiteNum(safeParsed.oxygenMaskTier ?? safeParsed.avatar?.oxygenMaskTier, 0, 0, 2)),
      wearOxygenMask: currentZone === 'sky_island' || currentZone === 'abyss_trench'
    })
  };

  if (safeParsed.harvestCooldowns && typeof safeParsed.harvestCooldowns === 'object' && !Array.isArray(safeParsed.harvestCooldowns)) {
    for (const [k, v] of Object.entries(safeParsed.harvestCooldowns)) {
      const ts = Number(v);
      if (Number.isFinite(ts) && ts > 0) merged.harvestCooldowns[k] = ts;
    }
  }

  if (!Array.isArray(merged.unlockedTools) || merged.unlockedTools.length === 0) {
    merged.unlockedTools = ['hand'];
  } else {
    merged.unlockedTools = merged.unlockedTools.filter((t) => typeof t === 'string');
    if (!merged.unlockedTools.includes('hand')) merged.unlockedTools.unshift('hand');
  }

  if (safeParsed.saga && typeof safeParsed.saga === 'object') {
    merged.saga = safeParsed.saga;
  }
  ensureSagaStoryState(merged);

  return { merged, wasInDeepSea };
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    const { merged, wasInDeepSea } = sanitizeAndMigrateSaveState(parsed);
    const def = createDefaultState(merged.avatar?.gender || 'male');

    Object.keys(state).forEach((k) => { delete state[k]; });
    Object.assign(state, merged);

    const terrainValid = Array.isArray(state.terrain)
      && state.terrain.length === GRID_N
      && state.terrain.every((row) => Array.isArray(row) && row.length === GRID_N);

    if (!terrainValid) {
      state.terrain = createDefaultOpenFieldTerrain();
      state.cropPlots = createStarterCropPlots();
      state.plantedTrees = createStarterTrees();
    } else {
      // 기존 저장 데이터의 서쪽 온실 출입 통로(gx <= 5, gz 10..17) 절벽 단차를 평지(h=0)로 자동 평탄화!
      for (let gz = 10; gz <= 17 && gz < state.terrain.length; gz++) {
        for (let gx = 0; gx <= 5 && gx < (state.terrain[gz]?.length || 0); gx++) {
          if (state.terrain[gz][gx]) {
            state.terrain[gz][gx].h = 0;
            state.terrain[gz][gx].water = false;
          }
        }
      }
      const plotsNeedMigration = !Array.isArray(state.cropPlots)
        || state.cropPlots.length === 0
        || state.cropPlots.some((cp) => !cp || !Number.isFinite(Number(cp.x)) || !Number.isFinite(Number(cp.z)) || (cp.x > -48 && String(cp.id || '').startsWith('plot_')));
      if (plotsNeedMigration) {
        state.cropPlots = createStarterCropPlots();
      } else {
        state.cropPlots = state.cropPlots.map((cp, idx) => ({
          id: String(cp.id || `plot_mig_${idx}`),
          x: finiteNum(cp.x, -84, -110, 56),
          z: finiteNum(cp.z, 0, -56, 56),
          tilled: cp.tilled !== false,
          cropId: typeof cp.cropId === 'string' ? cp.cropId : null,
          watered: Boolean(cp.watered),
          stage: Math.floor(finiteNum(cp.stage, 0, 0, 2)),
          growTimer: finiteNum(cp.growTimer, 0, 0, 9999)
        }));
      }
    }

    if (!Array.isArray(state.plantedTrees) || state.plantedTrees.length === 0) {
      state.plantedTrees = createStarterTrees();
    } else {
      const cleanedTrees = state.plantedTrees
        .filter((tr) => tr && Number.isFinite(Number(tr.x)) && Number.isFinite(Number(tr.z)))
        .map((tr, idx) => ({
          ...tr,
          id: String(tr.id || `tr_mig_${idx}`),
          x: Number(tr.x),
          z: Number(tr.z)
        }));
      state.plantedTrees = cleanedTrees.length > 0 ? cleanedTrees : createStarterTrees();
    }

    const sanitizePlacedList = (arr) => {
      if (!Array.isArray(arr)) return [];
      return arr
        .filter((it) => it && typeof it.catalogId === 'string' && Array.isArray(it.pos) && it.pos.length >= 3 && Number.isFinite(Number(it.pos[0])) && Number.isFinite(Number(it.pos[2])))
        .map((it, idx) => ({
          ...it,
          uid: String(it.uid || `placed_mig_${idx}`),
          pos: [Number(it.pos[0]), finiteNum(it.pos[1], 0), Number(it.pos[2])],
          rotY: finiteNum(it.rotY, 0),
          buildProgress: finiteNum(it.buildProgress, 100, 0, 100)
        }));
    };

    state.planetPlaced = sanitizePlacedList(state.planetPlaced);
    state.indoorPlaced = sanitizePlacedList(state.indoorPlaced);

    if (state.planetPlaced.length === 0) {
      state.planetPlaced = def.planetPlaced;
    } else if (!state.planetPlaced.some((p) => isRestFurnitureId(p.catalogId)) && !state.decoratorSeededRestBedV44) {
      // 구버전(v1~v42) 세이브에서 휴식용 침대/의자가 하나도 없을 때 소프트락 방지용 진주 조개 침대 1개 무상 배치!
      state.planetPlaced.push({
        uid: 'starter_rest_bed_v44_mig',
        catalogId: 'furn_pearl_shell_bed',
        pos: [-14.2, 0, -5.4],
        rotY: 0.32,
        lightOn: true,
        edition: null,
        buildProgress: 100
      });
      state.decoratorSeededRestBedV44 = true;
    }

    if (wasInDeepSea) {
      const lx = NORTHEAST_DIVE_AIRLOCK_POS.x - 3.6;
      const lz = NORTHEAST_DIVE_AIRLOCK_POS.z + 3.6;
      player.pos.set(lx, getTerrainHeightWorld(lx, lz), lz);
    } else if (Array.isArray(parsed?.savedPlayerPos) && parsed.savedPlayerPos.length === 3) {
      let sx = finiteNum(parsed.savedPlayerPos[0], 0.4, -112, 60);
      let sz = finiteNum(parsed.savedPlayerPos[2], 5.2, -60, 60);
      if (state.currentZone === 'planet') {
        const cl = clampToConnectedDomes(sx, sz, CRYSTAL_DOME_RADIUS);
        sx = cl.x;
        sz = cl.z;
      }
      const sy = getTerrainHeightWorld(sx, sz);
      player.pos.set(sx, sy, sz);
    }
    return true;
  } catch (_) {
    return false;
  }
}

function openCocoPrologueDialog(customTitle = '', customLine = '') {
  closeAllExclusiveDrawers('coco');
  cocoCloseupActive = true;
  const badgeEl = document.getElementById('pp-npc-dialog-badge');
  const lineEl = document.getElementById('pp-npc-dialog-line');
  if (badgeEl) {
    badgeEl.textContent = customTitle || '🌺 초롱아귀 정령 가이드 · 코코 (Coco)';
  }
  if (lineEl) {
    lineEl.innerHTML = customLine || `"발광 심해 산호 왕국 <strong style="color:#0077B6;">아쿠아리아</strong>에 오신 걸 환영해요! 지금은 <strong style="color:#0096C7;">0 G · Lv.1 · 맨손</strong>으로 시작하며 중앙 세계수의 <strong>산소 방울 결계</strong> 안에서만 숨 쉴 수 있어요. 먼저 맨손으로 <strong>심해 원수×2·진주 모래·산호 가지</strong>를 모아 <strong style="color:#28857A;">진주 해수 정제기</strong>로 생명수를 여과하면 <strong>소라 물뿌리개</strong>가 해금된답니다!"`;
  }
  document.getElementById('pp-coco-dialog')?.classList.remove('hidden');
  window.__aquariaUIMode?.setDialogue?.(true);
}

function closeCocoPrologueDialog() {
  cocoCloseupActive = false;
  state.prologueSeen = true;
  document.getElementById('pp-coco-dialog')?.classList.add('hidden');
  window.__aquariaUIMode?.setDialogue?.(false);
  resetCameraActionState();
  saveState();
}

function resetToNewGame(triggerPrologue = true) {
  const chosenGender = state.avatar?.gender === 'female' ? 'female' : 'male';
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem('aquaria_coral_sanctuary_v18');
  } catch (_) {}
  devBackupSnapshot = null;
  backupHomeSnapshot = null;
  pendingRespawns.length = 0;
  elasticRespawnList.length = 0;
  fishingMiniGame.active = false;
  document.getElementById('pp-fish-tension-hud')?.classList.add('hidden');
  document.getElementById('pp-low-o2-vignette')?.classList.add('hidden');
  closeAllExclusiveDrawers();

  const fresh = createDefaultState(chosenGender);
  Object.keys(state).forEach((k) => { delete state[k]; });
  Object.assign(state, fresh);

  player.pos.set(0.4, getTerrainHeightWorld(0.4, 5.2), 5.2);
  player.facingYaw = Math.PI * 0.96;
  camRig.yaw = 0.0;
  camRig.targetYaw = 0.0;
  camRig.pitchDeg = DEFAULT_CAM_PITCH;
  camRig.targetPitchDeg = DEFAULT_CAM_PITCH;
  camRig.dist = DEFAULT_CAM_DIST;
  camRig.targetDist = DEFAULT_CAM_DIST;
  camRig.fov = DEFAULT_CAM_FOV;
  manualToolHoldUntil = 0;
  resetCameraActionState();

  syncRadialWheelUI('hand');
  rebuildWorld();
  refreshAvatarVisuals();
  applyAtmosphere();
  ambientAudio.setZoneBiome('aquaria');
  updateHUD();
  saveState();

  if (triggerPrologue && !storyNpcCtrl) {
    openCocoPrologueDialog();
  }
}

function isToolUnlocked(toolId) {
  if (state.devMode) return true;
  if (['hand', 'bug_net', 'beach_tongs', 'surfboard'].includes(toolId)) return true;
  return Array.isArray(state.unlockedTools) && state.unlockedTools.includes(toolId);
}

function getTerrainHeightWorld(wx, wz) {
  if (
    state.currentZone === 'indoor' ||
    state.currentZone === 'deep_sea_reef' ||
    state.currentZone === 'grand_aquarium' ||
    state.currentZone === 'coral_night_market' ||
    state.currentZone === 'submarine_teahouse'
  ) {
    return 0;
  }
  if (state.currentZone === 'sky_island') {
    const r = Math.hypot(wx, wz);
    return r <= 18.2 ? 0.05 : -0.18;
  }
  if (state.currentZone === 'abyss_trench') {
    return 0;
  }
  // STEP 4 (v43): 서쪽 연결 유리 통로(x <= -51.5) 및 반구형 서브 어항 온실 농장(중심 -84, 0, 반경 32m)은 턱 없이 매끄럽고 평평한 비옥 잔디(y=0.0)!
  if (wx <= -54.5) {
    return 0;
  }
  const dome = getCurvedDomeOffset(wx, wz);
  const beachSlope = getSmoothBeachSlopeOffset(wx, wz);
  let baseGround = dome + beachSlope;

  if (wx < -50.5 && Math.abs(wz) <= 5.2) {
    const tBlend = THREE.MathUtils.clamp((-50.5 - wx) / 4.0, 0, 1);
    baseGround = THREE.MathUtils.lerp(baseGround, 0.0, tBlend);
    return baseGround;
  }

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

// ==================== STEP 1.3 & STEP 3.2: 산소 결계 차단 + 코너 끼임(Corner Stuck) 방지 2회 이완 & 법선 탈출 강체 물리 ====================
function showOxygenBarrierWarning() {
  const now = performance.now();
  if (now - barrierWarnCooldown < 2200) return;
  barrierWarnCooldown = now;
  showToast('🔮 크리스탈 수족관 유리벽이에요! 제4장에서 뭉치 대장님과 남쪽 [에어락 해치 게이트]를 열면 심해로 나갈 수 있어요!');
}

function deductActionOxygen() {
  if (state.devMode) return;
  if (state.currentZone !== 'sky_island' && state.currentZone !== 'abyss_trench') return;
  const tierSpec = OXYGEN_MASK_TIERS.find((t) => t.tier === (state.oxygenMaskTier || 1)) || OXYGEN_MASK_TIERS[0];
  state.oxygenPct = Math.max(0, (state.oxygenPct ?? 100) - (tierSpec.actionOxygenCost ?? 3.0));
  updateHUD();
}

let worldBoxColliders = [];
let lastPickupMs = 0;

function rebuildWorldBoxColliders() {
  worldBoxColliders = [];
  if (state.currentZone !== 'planet') return;
  const targets = [];
  if (seaShopMesh) targets.push({ mesh: seaShopMesh, inset: 0.22, label: 'sea_shop' });
  if (cabinHouseMesh) targets.push({ mesh: cabinHouseMesh, inset: 0.25, label: 'cabin_house' });
  if (shippingBoxMesh && !state.visitingVillageId) targets.push({ mesh: shippingBoxMesh, inset: 0.05, label: 'shipping_box' });
  if (!state.visitingVillageId) {
    for (const [id, stm] of stationMeshes.entries()) {
      if (stm) targets.push({ mesh: stm, inset: 0.10, label: `station_${id}` });
    }
  }
  const featureSolid = petitFeatures?.getSolidBuildingMeshes?.() || [];
  for (const fm of featureSolid) {
    if (fm) targets.push({ mesh: fm, inset: 0.18, label: fm.userData?.interactKind || 'village_building' });
  }
  const storySolid = storyNpcCtrl?.getStorySolidMeshes?.() || [];
  for (const sm of storySolid) {
    if (sm) targets.push({ mesh: sm, inset: 0.14, label: sm.userData?.interactKind || 'story_prop' });
  }

  const tmpBox = new THREE.Box3();
  for (const t of targets) {
    t.mesh.updateMatrixWorld(true);
    tmpBox.setFromObject(t.mesh);
    if (!isFinite(tmpBox.min.x) || !isFinite(tmpBox.max.x)) continue;
    const w = tmpBox.max.x - tmpBox.min.x;
    const d = tmpBox.max.z - tmpBox.min.z;
    if (w < 0.25 || d < 0.25) continue;
    const insX = w > 2.6 ? Math.min(t.inset, w * 0.12) : 0;
    const insZ = d > 2.6 ? Math.min(t.inset, d * 0.12) : 0;
    worldBoxColliders.push({
      minX: tmpBox.min.x + insX,
      maxX: tmpBox.max.x - insX,
      minZ: tmpBox.min.z + insZ,
      maxZ: tmpBox.max.z - insZ,
      label: t.label
    });
  }
}

function resolveRigidCollisions(candidateX, candidateZ) {
  const playerR = 0.45;
  let rx = candidateX;
  let rz = candidateZ;

  if (state.currentZone === 'indoor') {
    const stg = SPACE_STAGES.find((s) => s.id === state.stageId) || SPACE_STAGES[0];
    const hw = (stg.width || 9.5) * 0.5 - 0.55;
    const hd = (stg.depth || 8.5) * 0.5 - 0.55;
    return {
      x: THREE.MathUtils.clamp(rx, -hw, hw),
      z: THREE.MathUtils.clamp(rz, -hd, hd),
      blocked: false
    };
  }

  if (state.currentZone === 'deep_sea_reef') {
    const d = Math.hypot(rx, rz);
    if (d > 42.0) {
      rx = (rx / d) * 42.0;
      rz = (rz / d) * 42.0;
    }
    return { x: rx, z: rz, blocked: false };
  }

  if (state.currentZone === 'grand_aquarium') {
    // 중앙 원통 크리스탈 메인 수조(중심 0, -3.8, 반경 6.0m) 외벽 슬라이딩 + 수족관 홀 반경 20.6m 클램프
    const tdx = rx - 0;
    const tdz = rz - (-3.8);
    const td = Math.hypot(tdx, tdz);
    if (td < 6.05 && td > 0.001) {
      rx = (tdx / td) * 6.05;
      rz = -3.8 + (tdz / td) * 6.05;
    }
    const hd = Math.hypot(rx, rz);
    if (hd > 20.6) {
      rx = (rx / hd) * 20.6;
      rz = (rz / hd) * 20.6;
    }
    return { x: rx, z: rz, blocked: false };
  }

  if (state.currentZone === 'coral_night_market') {
    const d = Math.hypot(rx, rz);
    if (d > 26.8) {
      rx = (rx / d) * 26.8;
      rz = (rz / d) * 26.8;
    }
    return { x: rx, z: rz, blocked: false };
  }

  if (state.currentZone === 'submarine_teahouse') {
    rz = Math.max(-4.5, rz);
    const d = Math.hypot(rx, rz);
    if (d > 12.1) {
      rx = (rx / d) * 12.1;
      rz = (rz / d) * 12.1;
    }
    return { x: rx, z: rz, blocked: false };
  }

  const obstacles = [];
  if (state.currentZone === 'sky_island') {
    const distFromCenter = Math.hypot(rx, rz);
    if (distFromCenter > 22.8) {
      const s = 22.8 / distFromCenter;
      rx *= s;
      rz *= s;
    }
    if (skyIslandRefs?.staticColliders) {
      for (const sc of skyIslandRefs.staticColliders) {
        obstacles.push({ x: sc.x, z: sc.z, r: sc.r || 0.72 });
      }
    }
  } else if (state.currentZone === 'abyss_trench') {
    const distFromCenter = Math.hypot(rx, rz);
    if (distFromCenter > 24.5) {
      const s = 24.5 / distFromCenter;
      rx *= s;
      rz *= s;
    }
    if (abyssTrenchRefs?.staticColliders) {
      for (const sc of abyssTrenchRefs.staticColliders) {
        obstacles.push({ x: sc.x, z: sc.z, r: sc.r || 1.0 });
      }
    }
  } else {
    // STEP 4 & STEP 5 (v43): 메인 크리스탈 수족관 돔(R=58m) + 서쪽 개폐식 유리문 통로(x=-56.4, z=0) + 서쪽 반구형 서브 어항 온실(중심 -84, 0, R=32m) 통합 자유 보행!
    rx = THREE.MathUtils.clamp(rx, -118.0, 92.0);
    rz = THREE.MathUtils.clamp(rz, -92.0, 88.5);

    const clampedDome = clampToConnectedDomes(rx, rz, CRYSTAL_DOME_RADIUS);
    if (clampedDome.clamped) {
      rx = clampedDome.x;
      rz = clampedDome.z;
      if (rx > -50.0) {
        showOxygenBarrierWarning();
      }
    }

    const curG = worldToGrid(player.pos.x, player.pos.z);
    const nxtG = worldToGrid(rx, rz);
    const inWestTunnelZone = rx <= -48.0 && Math.abs(rz) <= 6.2;
    if (!inWestTunnelZone && nxtG && rz < getOrganicShorelineZ(rx) - 0.5 && !(nxtG.gx >= 10 && nxtG.gx <= 13 && nxtG.gz <= 5)) {
      const nxtCell = state.terrain[nxtG.gz]?.[nxtG.gx];
      const curCell = curG ? state.terrain[curG.gz]?.[curG.gx] : null;
      const isBlockedStep = (nxtCell?.water && nxtCell.decal !== 'wood_bridge') ||
        (curCell && nxtCell && !nxtCell.water && (nxtCell.h - (curCell.h || 0)) >= 2);
      if (isBlockedStep) {
        const gOnlyX = worldToGrid(rx, player.pos.z);
        const cellX = gOnlyX ? state.terrain[gOnlyX.gz]?.[gOnlyX.gx] : null;
        const okX = cellX && !cellX.water && ((cellX.h - (curCell?.h || 0)) < 2);

        const gOnlyZ = worldToGrid(player.pos.x, rz);
        const cellZ = gOnlyZ ? state.terrain[gOnlyZ.gz]?.[gOnlyZ.gx] : null;
        const okZ = cellZ && !cellZ.water && ((cellZ.h - (curCell?.h || 0)) < 2);

        if (okX && !okZ) {
          rz = player.pos.z;
        } else if (!okX && okZ) {
          rx = player.pos.x;
        } else {
          rx = player.pos.x;
          rz = player.pos.z;
        }
      }
    }

    const wtLv = state.visitingVillageId ? 5 : (state.worldTree?.level || 0);
    if (wtLv >= 1 || state.story?.seedPlanted || state.devMode) {
      obstacles.push({ x: 0, z: 0, r: wtLv >= 3 ? 2.45 : 1.75 });
    } else {
      obstacles.push({ x: 0, z: 0, r: 2.15 });
    }

    for (const npc of npcEntities) {
      obstacles.push({ x: npc.mesh.position.x, z: npc.mesh.position.z, r: 0.58 });
    }
    for (const tr of treeEntities) {
      obstacles.push({ x: tr.x, z: tr.z, r: 0.82 });
    }
    if (planetRefs?.staticColliders) {
      for (const sc of planetRefs.staticColliders) {
        if (sc.kind === 'prop') obstacles.push({ x: sc.x, z: sc.z, r: sc.r || 0.45 });
      }
    }
    for (const placed of state.planetPlaced) {
      const cat = FURNITURE_CATALOG.find((x) => x.id === placed.catalogId);
      if (!cat) continue;
      const sz = cat.size || [1.0, 1.0, 1.0];
      const rad = cat.isHouseScale ? 2.25 : Math.min(1.35, Math.max(0.45, Math.min(sz[0], sz[2]) * 0.46));
      obstacles.push({ x: placed.pos[0], z: placed.pos[2], r: rad });
    }
  }

  // STEP 2: 4단계 이완 패스 — 실제 THREE.Box3 건물 AABB 벽면 슬라이딩 & 관통 밀어내기(Push-Out) + 원형 장애물 강체 충돌!
  let anyBlocked = false;
  for (let pass = 0; pass < 4; pass++) {
    let hitCount = 0;
    let escNx = 0;
    let escNz = 0;

    // 1) 모든 건물/설비/마을 건물 실제 THREE.Box3 AABB 충돌 + 벽면 슬라이딩
    if (state.currentZone === 'planet') {
      for (const box of worldBoxColliders) {
        const closestX = THREE.MathUtils.clamp(rx, box.minX, box.maxX);
        const closestZ = THREE.MathUtils.clamp(rz, box.minZ, box.maxZ);
        const dx = rx - closestX;
        const dz = rz - closestZ;
        const dSq = dx * dx + dz * dz;

        if (dSq === 0) {
          // 중심이 이미 AABB 내부에 들어온 경우 -> 가장 가까운 외벽 법선 방향으로 즉시 밀어내기(Penetration Push-Out)
          hitCount++;
          anyBlocked = true;
          const penLeft = Math.abs(rx - box.minX);
          const penRight = Math.abs(box.maxX - rx);
          const penTop = Math.abs(rz - box.minZ);
          const penBot = Math.abs(box.maxZ - rz);
          const minPen = Math.min(penLeft, penRight, penTop, penBot);
          if (minPen === penLeft) { rx = box.minX - playerR - 0.02; escNx -= 1; }
          else if (minPen === penRight) { rx = box.maxX + playerR + 0.02; escNx += 1; }
          else if (minPen === penTop) { rz = box.minZ - playerR - 0.02; escNz -= 1; }
          else { rz = box.maxZ + playerR + 0.02; escNz += 1; }
        } else if (dSq < playerR * playerR) {
          hitCount++;
          anyBlocked = true;
          const d = Math.sqrt(dSq);
          const nx = dx / d;
          const nz = dz / d;
          const pen = playerR - d + 0.005;
          rx += nx * pen;
          rz += nz * pen;
          escNx += nx;
          escNz += nz;
        }
      }
    }

    // 2) 원형 장애물(세계수·나무·NPC·장식물) 강체 충돌
    for (const obs of obstacles) {
      const minDist = playerR + obs.r;
      const dx = rx - obs.x;
      const dz = rz - obs.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDist * minDist) {
        hitCount++;
        anyBlocked = true;
        const d = Math.sqrt(dSq);
        if (d < 0.0001) {
          rz = obs.z + minDist;
          escNz += 1;
        } else {
          const nx = dx / d;
          const nz = dz / d;
          const pen = minDist - d;
          rx += nx * pen;
          rz += nz * pen;
          escNx += nx;
          escNz += nz;
        }
      }
    }
    if (hitCount >= 2) {
      const nLen = Math.hypot(escNx, escNz);
      if (nLen > 0.001) {
        rx += (escNx / nLen) * 0.03;
        rz += (escNz / nLen) * 0.03;
      }
    }
    if (hitCount === 0) break;
  }

  return { x: rx, z: rz, blocked: anyBlocked };
}

// ==================== STEP 1.2 & STEP 3.2: 원정 포털 왕복 안전 착지 (정확한 지면 Y좌표 & 조명/스카이돔/BGM 즉시 동기화) ====================
function warpToExpeditionZone(targetZone, isEmergencyRescue = false) {
  if (state.visitingVillageId) return;
  closeAllExclusiveDrawers();

  const performZoneSwitch = () => {
    if (targetZone === 'planet') {
      const fromZone = state.currentZone;
      state.currentZone = 'planet';
      state.oxygenPct = 100;
      document.getElementById('pp-low-o2-vignette')?.classList.add('hidden');

      let landX = 0.0;
      let landZ = 5.2;
      let faceYaw = Math.PI;
      if (!isEmergencyRescue && fromZone === 'sky_island') {
        landX = 0.0;
        landZ = -38.0;
        faceYaw = 0;
      } else if (!isEmergencyRescue && fromZone === 'abyss_trench') {
        landX = 30.0;
        landZ = 24.0;
        faceYaw = -Math.PI * 0.75;
      }

      const safePos = resolveRigidCollisions(landX, landZ);
      const landY = getTerrainHeightWorld(safePos.x, safePos.z);
      player.pos.set(safePos.x, landY, safePos.z);
      player.facingYaw = faceYaw;
      camRig.focus.set(safePos.x, landY + 0.92, safePos.z);

      rebuildWorld();
      refreshAvatarVisuals();
      applyAtmosphere();
      ambientAudio.setZoneBiome('aquaria');
      spawnWaterTornadoVFX(player.pos);
      updateHUD();
      saveState();
      if (!isEmergencyRescue) {
        showToast('🌺 중앙 산호 세계수 「아쿠아리아」 안전 결계로 복귀했습니다! (산소 100% 충전)');
      }
      return;
    }

    state.currentZone = targetZone;
    const startX = 0.0;
    const startZ = targetZone === 'sky_island' ? 8.5 : -8.5;
    const safeStart = resolveRigidCollisions(startX, startZ);
    const startY = getTerrainHeightWorld(safeStart.x, safeStart.z);
    player.pos.set(safeStart.x, startY, safeStart.z);
    player.facingYaw = targetZone === 'sky_island' ? Math.PI : 0;
    camRig.focus.set(safeStart.x, startY + 0.92, safeStart.z);

    rebuildWorld();
    refreshAvatarVisuals();
    applyAtmosphere();
    ambientAudio.setZoneBiome(targetZone);
    spawnWaterTornadoVFX(player.pos);
    updateHUD();
    saveState();
  };

  if (targetZone !== 'planet') {
    const hasMask = state.devMode || ((state.oxygenMaskTier || 0) >= 1 && state.avatar?.wearOxygenMask !== false);
    if (!hasMask) {
      showOxygenBarrierWarning();
      return;
    }
  }

  if (loadingDirector && !isEmergencyRescue) {
    const theme = targetZone === 'sky_island' ? 'island_leisure' : (targetZone === 'abyss_trench' ? 'deep_dive' : 'aquarium_bus');
    const badge = targetZone === 'sky_island' ? '햇살 부유섬 항해' : (targetZone === 'abyss_trench' ? '초심해 해구 잠항' : '수족관 성소 복귀');
    const title = targetZone === 'sky_island'
      ? '상승 물기둥을 타고 햇살 부유섬으로 올라가는 중...'
      : targetZone === 'abyss_trench'
        ? '잠수 헬멧 조명을 켜고 깊은 심연 해구로 내려가는 중...'
        : '따스한 크리스탈 수족관 성소로 돌아가는 중...';
    loadingDirector.playZoneTransition({
      theme,
      badge,
      title,
      durationMs: 920,
      onMidpoint: performZoneSwitch
    });
    return;
  }

  performZoneSwitch();
  return;

  if (targetZone === 'sky_island') {
    showToast('🏝️ 수면 상승 물기둥을 타고 「햇살 부유섬」에 상륙! 산소가 줄어드니 곳곳의 [산소 간헐천]을 활용하세요!');
  } else if (targetZone === 'abyss_trench') {
    const tierNote = (state.oxygenMaskTier >= 2 || state.devMode)
      ? '2단계 프리즘 헬멧 수압 보호 가동!'
      : '주의: 초심해에서는 산소가 빠르게 소모됩니다! [산소 간헐천]을 확인하세요!';
    showToast(`🌋 「심연의 열수 해구」 잠수 성공! (${tierNote})`);
  }
}

function alignCompassToMissingGoal() {
  const m = getActiveTrackedMission();
  const nav = m?.getNavTarget?.(state);
  if (nav) {
    camRig.targetYaw = Math.atan2(player.pos.x - nav.x, player.pos.z - nav.z);
    lastManualLookAt = performance.now();
    showToast(`「${nav.label}」 쪽으로 발밑 화살표가 길을 비춰 주어요!`);
  } else {
    camRig.targetYaw = Math.atan2(player.pos.x, player.pos.z);
    showToast('가운데 산호 세계수 쪽으로 방향을 맞추었어요!');
  }
  updateHUD();
}

// ==================== UI 마운트 ====================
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
        <span class="pp-rs-lock"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="3" fill="#D4A373" stroke="#5C4030" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#5C4030" stroke-width="2.2" stroke-linecap="round"/></svg></span>
      </button>
    `;
  }).join('');

  const curGender = state.avatar?.gender === 'female' ? 'female' : 'male';
  const stageNametagsHtml = PLAYER_GENDERS.map((g) => `
    <button type="button" id="pp-stage-tag-${g.id}" class="pp-stage-nametag ${curGender === g.id ? 'selected' : ''}" data-select-gender="${g.id}" title="${g.name} (${g.badge}) 캐릭터 선택">
      <span class="pp-snt-star">✦</span>
      <span class="pp-snt-name">${g.name}</span>
      <span class="pp-snt-dot">·</span>
      <span class="pp-snt-role">${g.badge}</span>
    </button>
  `).join('');

  container.innerHTML = `
    <div id="petit-planet-canvas-wrap"></div>

    <!-- STEP 2.1: 스마트폰 세로 모드 안내 오버레이 & 원탭 가로 풀스크린 전환 -->
    <div id="pp-portrait-rotate-overlay">
      <div class="pp-rotate-card">
        <div class="pp-rotate-icon-wrap">${uiArtIcon('aqua_compass', 44)}</div>
        <strong>휴대폰을 가로로 돌려주세요!</strong>
        <span>아쿠아리아는 가로 풀스크린 화면에 가장 예쁘게 맞춰져 있어요</span>
        <div class="pp-rotate-actions">
          <button type="button" id="pp-btn-portrait-fs" class="pp-btn pp-btn-sage">${uiArtIcon('pearl_clam', 17)}<span>전체화면 가로 전환</span></button>
          <button type="button" id="pp-btn-portrait-dismiss" class="pp-btn">이 화면으로 계속 보기</button>
        </div>
      </div>
    </div>

    <!-- 산소 20% 이하 아쿠아·코랄 경고 맥동 비네트 -->
    <div id="pp-low-o2-vignette" class="hidden"></div>

    <!-- STEP 1 (v29): 『살아 움직이는 3D 수중 어항 라이브 디오라마 & 산호·진주 해변 스탠딩 쇼케이스 & 다층 일러스트 로고 타이틀』 -->
    <div id="pp-intro-overlay">
      <div id="pp-intro-white-splash">
        <div class="pp-emblem-wrap">
          <div class="pp-compass-ring"></div>
          <div class="pp-clam-emblem">${uiArtIcon('coral_tree', 44)}</div>
        </div>
        <div style="font-size:18px;font-weight:700;color:#4A3B32;letter-spacing:0.08em;">AQUARIA STUDIO</div>
      </div>

      <!-- STEP 1.4: 우측 상단 34×34 투명 원형 유리 유틸리티 아이콘 3종 (모바일 QR · BGM · 전체화면) -->
      <div class="pp-title-top-utils">
        <button type="button" id="pp-btn-title-qr" class="pp-title-glass-icon" title="스마트폰 QR 코드 접속" aria-label="스마트폰 QR 코드 접속">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h7"/></svg>
        </button>
        <button type="button" id="pp-btn-title-bgm" class="pp-title-glass-icon" title="바닷속 멜로디 켜기/끄기" aria-label="바닷속 멜로디 켜기/끄기">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
        </button>
        <button type="button" id="pp-btn-title-fs" class="pp-title-glass-icon" title="전체화면 전환" aria-label="전체화면 전환">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
        </button>
      </div>

      <!-- 좌측 가독성용 은은한 시네마틱 비네팅 + 공식 다층 벡터 일러스트 로고 + 프리미엄 시작 CTA -->
      <div class="pp-title-left-showcase">
        <div class="pp-title-logo-art">
          ${renderAquariaOfficialLogoSVG()}
        </div>
        <p class="pp-title-tagline">나만의 작은 어항 속 바다 마을 라이프</p>

        <div id="pp-intro-loader-card" class="pp-title-glass-loader">
          <div class="pp-intro-load-row">
            <span id="pp-intro-load-txt">바닷속 어항 성소를 깨우는 중...</span>
            <span id="pp-intro-load-pct">20%</span>
          </div>
          <div class="pp-intro-bar-bg"><div id="pp-intro-load-fill"></div></div>
        </div>

        <div id="pp-intro-btn-row" class="pp-title-cta-stack hidden">
          <button type="button" id="pp-btn-new-game" class="pp-title-jewel-cta">
            <span class="pp-cta-shimmer"></span>
            <span class="pp-cta-shell-ico">${uiArtIcon('pearl_clam', 20)}</span>
            <span class="pp-cta-main-txt">새 바다 마을 시작하기</span>
          </button>
          ${hadSave ? `
          <button type="button" id="pp-btn-continue-game" class="pp-title-glass-continue">
            <span class="pp-cont-dot">✦</span>
            <span>이어서 하기</span>
          </button>` : ''}
        </div>
      </div>

      <!-- STEP 1.2: 우측 3D 산호·진주 해변 원형 단상 발밑에만 가볍게 떠오르는 반투명 유리 플로팅 네임택 -->
      <div class="pp-title-stage-hint">✦ 무대 위 캐릭터를 터치해 주인공을 골라보세요</div>
      <div id="pp-title-nametags-layer">
        ${stageNametagsHtml}
      </div>
    </div>

    <!-- 초경량 반투명 아쿠아 플로팅 HUD (STEP 3 · 5 · 6 · 7) -->
    <div id="pp-hud-root" class="ingame-hud-element" data-hud-root="game-hud-root">
      <div class="pp-hud-top-left ingame-hud-element">
        <!-- STEP 5.3: 24px 슬림 반투명 2종 캡슐 (🦪 0 G · 🌿 Lv. 1 — 클릭 시 세계수 성장 타임라인 열기!) -->
        <div class="pp-stat-row">
          <div class="pp-stat-pill">${uiArtIcon('pearl_coin', 14)}<span id="pp-coin-val" class="gold-txt">0</span> G</div>
          <button type="button" id="pp-lv-pill-btn" class="pp-stat-pill pp-interactive" style="cursor:pointer;" title="산호 세계수 성장 타임라인 & 루카 구슬 열기">${uiArtIcon('coral_tree', 14)}<span>Lv.</span><span id="pp-lv-val">1</span></button>
          <div class="pp-stat-pill hidden" id="pp-o2-ring-pill" title="바닷속 숨결 잔량">${uiArtIcon('oxygen_mask', 14)}<span id="pp-o2-val">100%</span></div>
          <button type="button" id="pp-o2-potion-btn" class="hidden" title="숨결 방울 물약 마시기">${uiArtIcon('life_water', 13)}<span>×</span><span id="pp-o2-potion-cnt">0</span></button>
        </div>

        <!-- STEP 6: 반투명 아쿠아 글래스 접이식 다이어리 (max-width 195px + 원터치 접기) -->
        <div id="pp-mission-tracker" class="pp-mission-guide pp-interactive" title="해저 여행 수첩 열기">
          <div class="pp-hud-diary-card">
            <div class="pp-diary-collapsed-pill">
              ${render3DUIIcon('shell', 16)}
              <span class="txt" id="pp-diary-collapsed-txt">잠든 산호 새싹 깨우기</span>
              <button type="button" class="pp-diary-collapse-btn" data-toggle-diary="1" aria-label="수첩 펼치기"><svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="#FFF8EE" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3,6 8,11 13,6"/></svg></button>
            </div>
            <div class="pp-hud-diary-head">
              <span class="pp-hud-diary-badge">${uiArtIcon('pearl_clam', 14)}<span id="pp-zone-chip-lbl">해저 여행 수첩</span></span>
              <div class="pp-diary-head-actions">
                <button type="button" id="pp-hud-findway-btn" class="pp-hud-findway-btn">${uiArtIcon('aqua_compass', 13)}<span>안내</span></button>
                <button type="button" class="pp-diary-collapse-btn" data-toggle-diary="1" aria-label="수첩 접기"><svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="#FFF8EE" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3,10 8,5 13,10"/></svg></button>
              </div>
            </div>
            <div class="pp-hud-diary-title" id="pp-mission-txt">잠든 산호 새싹 깨우기</div>
            <div class="pp-mission-prog-wrap">
              <div class="pp-mission-prog-fill" id="pp-mission-prog-fill" style="width:0%;"></div>
            </div>
            <div class="pp-hud-mini-stamps" id="pp-mission-sub-list"></div>
          </div>
        </div>
      </div>

      <!-- STEP 5.1 (v46): 우상단 3D 토이 메달리온 아이콘 바 (가방 · 조개상점 · 그림도감 · 메뉴) -->
      <div class="pp-hud-top-right ingame-hud-element">
        <button type="button" id="pp-top-bag" class="pp-top-icon-btn" title="통합 가방 (소지품 · 옷장 · 꾸미기)">
          <div class="pp-top-medallion"><span class="ico">${render3DUIIcon('bag', 30, 'pp-top-3d-pop')}</span></div>
          <span class="lbl" id="pp-bag-count-lbl">가방</span>
        </button>
        <button type="button" id="pp-top-shop" class="pp-top-icon-btn" title="포포의 조개상점">
          <div class="pp-top-medallion"><span class="ico">${render3DUIIcon('shop', 30, 'pp-top-3d-pop')}</span></div>
          <span class="lbl">조개상점</span>
        </button>
        <button type="button" id="pp-top-gallery" class="pp-top-icon-btn" title="바다 그림도감">
          <div class="pp-top-medallion"><span class="ico">${render3DUIIcon('encyclopedia', 30, 'pp-top-3d-pop')}</span></div>
          <span class="lbl">그림도감</span>
        </button>
        <button type="button" id="pp-top-more" class="pp-top-icon-btn" title="더보기 메뉴">
          <div class="pp-top-medallion"><span class="ico">${render3DUIIcon('menu', 30, 'pp-top-3d-pop')}</span></div>
          <span class="lbl">메뉴</span>
        </button>
      </div>

      <!-- STEP 5.2 & PHASE 4 (v46): [메뉴] 진주빛 3D 미니어처 팝업 드로어 -->
      <div id="pp-more-menu-drawer" class="ingame-hud-element hidden" role="menu" aria-label="부가 기능 메뉴">
        <button type="button" id="pp-top-subdome-warp" class="pp-more-item-btn">${render3DUIIcon('subdome', 24)}<span>온실 농장</span></button>
        <button type="button" id="pp-top-deepsea-dive" class="pp-more-item-btn">${render3DUIIcon('deepsea', 24)}<span>심해 사냥</span></button>
        <button type="button" id="pp-top-lumiphone" class="pp-more-item-btn">${render3DUIIcon('phone', 24)}<span>루미폰</span></button>
        <button type="button" id="pp-top-tree-tree" class="pp-more-item-btn">${render3DUIIcon('world_tree', 24)}<span>세계수 트리</span></button>
        <button type="button" id="pp-top-planet-maker" class="pp-more-item-btn">${render3DUIIcon('decorator', 24)}<span>섬꾸 건설</span></button>
        <button type="button" id="pp-top-broadcast" class="pp-more-item-btn">${render3DUIIcon('broadcast', 24)}<span>아침방송</span></button>
        <button type="button" id="pp-top-alchemy" class="pp-more-item-btn">${render3DUIIcon('purifier', 24)}<span>보석공방</span></button>
        <button type="button" id="pp-top-neighbors" class="pp-more-item-btn">${render3DUIIcon('house', 24)}<span>이웃섬</span></button>
        <button type="button" id="pp-top-bgm" class="pp-more-item-btn"><span id="pp-bgm-ico">${render3DUIIcon('music', 24)}</span><span id="pp-bgm-lbl">멜로디</span></button>
        <button type="button" id="pp-top-mobile-qr" class="pp-more-item-btn">${render3DUIIcon('compass', 24)}<span>모바일QR</span></button>
        <button type="button" id="pp-top-settings" class="pp-more-item-btn">${render3DUIIcon('menu', 24)}<span>설정</span></button>
        <button type="button" id="pp-btn-dev-toggle" class="pp-more-item-btn">${render3DUIIcon('sprout', 24)}<span>체험 OFF</span></button>
      </div>

      <div id="pp-head-o2-badge" class="hidden">숨결 100%</div>

      <!-- 좌측 세로 1-2-3 농사 스텝 바 -->
      <div id="pp-farm-step-bar" class="hidden">
        <button type="button" class="pp-farm-step-node" data-farm-step="shovel" title="조개 모종삽">
          <span class="step-num">1</span>
          <img id="pp-fstep-img-shovel" alt="조개삽" />
        </button>
        <button type="button" class="pp-farm-step-node" data-farm-step="seed_bag" title="씨앗 주머니">
          <span class="step-num">2</span>
          <img id="pp-fstep-img-seed" alt="씨앗" />
        </button>
        <button type="button" class="pp-farm-step-node" data-farm-step="watering" title="소라 물뿌리개">
          <span class="step-num">3</span>
          <img id="pp-fstep-img-water" alt="물뿌리개" />
        </button>
      </div>

      <button type="button" id="pp-tree-shake-pill" class="hidden">${uiArtIcon('coral_tree', 18)}<span>산호 나무 흔들기</span></button>

      <!-- 해류 낚시 HUD -->
      <div id="pp-fish-tension-hud" class="hidden">
        <div class="pp-fish-gold-banner" id="pp-fish-grade-banner">꾹 길게 눌러 물고기를 낚아 올려 보세요!</div>
        <div class="pp-fish-surge-badge calm" id="pp-fish-surge-badge">잔잔한 물결! 지금 부드럽게 당기세요!</div>
        <button type="button" class="pp-fish-tension-ring" id="pp-fish-reel-btn">
          <div class="pp-fish-tension-fill" id="pp-fish-tension-fill"></div>
          <span class="pp-fish-tension-txt" id="pp-fish-tension-pct">24%</span>
        </button>
      </div>

      <div id="pp-neighbor-visit-banner" class="hidden">
        <span id="pp-nv-label">이웃 산호섬 나들이 중</span>
        <button type="button" id="pp-btn-cheer-village" class="pp-btn pp-btn-butter" style="padding:4px 11px;font-size:11.5px;">${uiArtIcon('love_letter', 15)}<span>인사 남기기</span></button>
        <button type="button" id="pp-btn-return-home" class="pp-btn pp-btn-sage" style="padding:4px 11px;font-size:11.5px;">${uiArtIcon('pearl_clam', 15)}<span>우리 마을로</span></button>
      </div>

      <div id="pp-quest-beacon-tag" class="hidden">▼ 15m</div>

      <div id="pp-target-marker" class="hidden">
        <div id="pp-interact-prompt">발광 산호</div>
      </div>

      <div id="pp-crop-float-card" class="hidden">
        <div id="pp-crop-float-main">하루 | <span class="mint-hl">진주 해초 모종</span></div>
      </div>

      <div id="pp-photo-mode-bar" class="hidden">
        <span style="font-size:12.5px;font-weight:700;color:#4A3B32;display:inline-flex;align-items:center;gap:4px;">${uiArtIcon('camera_snap', 18)}<span>사진기</span></span>
        <button type="button" id="pp-photo-zoom-out" class="pp-photo-preset-btn" title="멀리">-</button>
        <input type="range" id="pp-photo-zoom-slider" min="0" max="100" value="58" aria-label="사진 줌 슬라이더" />
        <button type="button" id="pp-photo-zoom-in" class="pp-photo-preset-btn" title="가까이">+</button>
        <span id="pp-photo-zoom-lbl" style="font-size:12px;font-weight:700;color:#7A5C43;min-width:34px;">2.2x</span>
        <button type="button" class="pp-photo-preset-btn" data-photo-preset="10">넓게</button>
        <button type="button" class="pp-photo-preset-btn active" data-photo-preset="58">기본</button>
        <button type="button" class="pp-photo-preset-btn" data-photo-preset="96">가까이</button>
        <button type="button" id="pp-photo-exit-btn" class="pp-wood-close-btn" title="사진기 접기">${uiArtIcon('wood_close_btn', 32)}</button>
      </div>

      <div id="pp-wish-quick-bar" class="hidden">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <strong id="pp-wq-title" style="font-size:13.5px;color:#4A3B32;">잠든 산호터</strong>
          <span id="pp-wq-exp" style="font-size:11.5px;font-weight:700;color:#7A5C43;">생명수 0/5</span>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          <button type="button" id="pp-wq-water-btn" class="pp-btn pp-btn-sage" style="padding:5px 12px;font-size:12px;">${uiArtIcon('shell_can', 16)}<span>씨앗 심기 · 물주기</span></button>
          <button type="button" id="pp-wq-dna-btn" class="pp-btn pp-btn-butter" style="padding:5px 12px;font-size:12px;">${uiArtIcon('pearl_clam', 16)}<span>세계수 선물 주기</span></button>
        </div>
      </div>

      <div id="pp-build-infuse-bar" class="hidden">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong id="pp-bi-title" style="font-size:12.5px;color:#4A3B32;">아담한 소라집</strong>
          <span id="pp-bi-edition" style="font-size:11px;font-weight:700;color:#7A5C43;">포근한 첫 집</span>
        </div>
        <div style="height:8px;background:#E6DCCB;border-radius:999px;overflow:hidden;">
          <div id="pp-bi-fill" style="width:0%;height:100%;background:linear-gradient(90deg,#F4A261,#E9C46A,#52B788);"></div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" id="pp-bi-hammer-btn" class="pp-btn pp-btn-butter" style="padding:4px 10px;font-size:11.5px;">${uiArtIcon('deco_hammer', 15)}<span>집 다듬기 (+25%)</span></button>
          <button type="button" id="pp-bi-enter-btn" class="pp-btn pp-btn-sage" style="padding:4px 10px;font-size:11.5px;">${uiArtIcon('pearl_clam', 15)}<span>집 안으로</span></button>
          <button type="button" class="pp-btn" data-quick-infuse="star_crystal" style="padding:4px 8px;font-size:11px;">별빛 별채</button>
          <button type="button" class="pp-btn" data-quick-infuse="sun_amber" style="padding:4px 8px;font-size:11px;">햇살 별채</button>
          <button type="button" class="pp-btn" data-quick-infuse="crystal_palace_core" style="padding:4px 8px;font-size:11px;">2층 유리 궁전</button>
        </div>
      </div>

      <div id="pp-play-bottom-bar" class="pp-hud-bottom-left ingame-hud-element">
        <button type="button" id="pp-btn-snap" class="pp-mini-pill-btn" title="사진기">${render3DUIIcon('camera', 19)}<span>사진기</span></button>
        <button type="button" id="pp-btn-cam-preset" class="pp-mini-pill-btn" title="시점 배율 전환 (기본 / 넓게 / 정면)">${render3DUIIcon('compass', 19)}<span id="pp-cam-preset-lbl">시점: 기본</span></button>
        <button type="button" id="pp-btn-zone-toggle" class="pp-mini-pill-btn hidden">${render3DUIIcon('house', 18)}<span>마을로</span></button>
      </div>

      <!-- STEP 1.1 & v46 STEP 2.2: 우하단 3D 진주 소프트 글래스 쿠션 [도구변경] + [현재 도구] 버튼 분리 배치 -->
      <div id="pp-right-cluster" class="pp-hud-bottom-right ingame-hud-element">
        <button type="button" id="pp-btn-radial-toggle" class="pp-toolbox-indep-btn" title="도구함 열기 / 도구 바꾸기" aria-label="도구함 열기">
          <span class="tb-ico">${render3DUIIcon('toolbox', 38, 'pp-br-3d-ico')}</span>
          <span class="tb-lbl">도구변경</span>
        </button>
        <div class="pp-action-hub-wrap">
          <button type="button" id="pp-main-action-btn" title="행동하기">
            <img id="pp-main-action-thumb" class="pp-br-3d-ico" alt="액션" />
            <span id="pp-main-action-label">맨손</span>
          </button>
        </div>
      </div>

      <div id="pp-builder-dock" class="hidden">
        <div class="pp-bd-header">
          <div class="pp-bd-tabs" id="pp-bd-tabs"></div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" id="pp-bd-rot-btn" class="pp-btn" style="padding:4px 10px;font-size:11.5px;">돌리기(R)</button>
            <button type="button" id="pp-bd-expand-btn" class="pp-btn pp-btn-butter" style="padding:4px 10px;font-size:11.5px;">${uiArtIcon('pearl_clam', 15)}<span>집 넓히기</span></button>
            <button type="button" id="pp-bd-close-btn" class="pp-wood-close-btn" title="꾸미기 마침">${uiArtIcon('wood_close_btn', 32)}</button>
          </div>
        </div>
        <div id="pp-bd-subbar" style="margin-bottom:4px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;"></div>
        <div class="pp-bd-cards" id="pp-bd-cards"></div>
      </div>
    </div>

    <!-- 대화 화이트리스트: #pp-hud-root 바깥에 배치하여 dialogue 모드에서도 정상 표시 -->
    <div id="pp-coco-dialog" class="hidden">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;gap:8px;">
        <span id="pp-npc-dialog-badge" class="pp-coco-name-pill">${uiArtIcon('coco_angler', 18)}<span>초롱아귀 길잡이 코코</span></span>
        <span style="font-size:11.5px;font-weight:700;color:#7A5C43;">발밑 화살표가 다정히 길을 알려주어요</span>
      </div>
      <p id="pp-npc-dialog-line" style="margin:0 0 10px;font-size:13.5px;line-height:1.62;font-weight:700;color:#4A3B32;"></p>
      <div style="display:flex;justify-content:flex-end;">
        <button type="button" id="pp-coco-start-btn" class="pp-btn pp-btn-sage" style="padding:7px 18px;font-size:13px;">${uiArtIcon('sprout_leaf', 17)}<span>산책 시작하기</span></button>
      </div>
    </div>

    <!-- STEP 1: 최상위 레이어(z-index: 9999, position: fixed) 가상 조이스틱 + 십자 D-Pad 보조 패드 -->
    <div id="pp-joystick-zone" class="ingame-hud-element" aria-label="캐릭터 이동 조이스틱">
      <div id="pp-joy-base">
        <span class="pp-joy-dpad-arrow up">▲</span>
        <span class="pp-joy-dpad-arrow down">▼</span>
        <span class="pp-joy-dpad-arrow left">◀</span>
        <span class="pp-joy-dpad-arrow right">▶</span>
        <div id="pp-joy-knob"></div>
      </div>
    </div>

    <div id="pp-radial-wheel-overlay" class="ingame-hud-element">
      <div class="pp-radial-ring">${radialSlotsHtml}</div>
      <div id="pp-radial-center-pill">맨손</div>
    </div>

    <div id="pp-tool-unlock-modal" class="hidden">
      <div class="pp-godray-wheel"></div>
      <div class="pp-unlock-badge-top" id="pp-unlock-top-badge">반가운 새 선물!</div>
      <canvas id="pp-tool-unlock-canvas" width="440" height="300"></canvas>
      <div id="pp-unlock-title">방울 산소마스크 완성!</div>
      <button type="button" id="pp-btn-unlock-confirm">기쁘게 받아들기</button>
    </div>

    <div id="pp-modal-subapp" class="pp-modal-backdrop hidden">
      <div class="pp-modal-panel pp-stitched-diary">
        <div class="pp-modal-head">
          <span id="pp-subapp-title">해저 여행 수첩</span>
          <button type="button" class="pp-wood-close-btn" data-close-modal="pp-modal-subapp" aria-label="수첩 닫기">${uiArtIcon('wood_close_btn', 36)}</button>
        </div>
        <div id="pp-subapp-body" class="pp-modal-body"></div>
      </div>
    </div>

    <div id="pp-modal-expand" class="pp-modal-backdrop hidden">
      <div class="pp-modal-panel pp-stitched-diary">
        <div class="pp-modal-head">
          <span class="pp-modal-head-title-wrap">${uiArtIcon('pearl_clam', 24)}<span>소라집 넓히기</span></span>
          <button type="button" class="pp-wood-close-btn" data-close-modal="pp-modal-expand" aria-label="창 닫기">${uiArtIcon('wood_close_btn', 36)}</button>
        </div>
        <div id="pp-expand-body" class="pp-modal-body"></div>
      </div>
    </div>

    <div id="pp-dressup-studio" class="hidden">
      <canvas id="pp-dressup-canvas"></canvas>
      <div class="pp-du-top-wrap">
        <div id="pp-du-cat-bar"></div>
      </div>
      <div class="pp-du-left-panel pp-stitched-mini">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong id="pp-du-cat-title" style="font-size:13.5px;color:#4A3B32;display:inline-flex;align-items:center;gap:5px;">한벌옷</strong>
          <span style="font-size:10.5px;color:#7A5C43;">돌려보기</span>
        </div>
        <div id="pp-du-thumb-grid" class="pp-du-thumb-grid"></div>
      </div>
      <div class="pp-du-right-panel pp-stitched-mini">
        <div style="font-size:13px;font-weight:700;color:#4A3B32;">고운 물빛 물들이기</div>
        <div class="pp-du-dye-tabs">
          <button type="button" id="pp-du-tab-c1" class="pp-du-dye-tab active"><span id="pp-du-dot-c1" class="pp-du-dye-dot"></span>바탕빛</button>
          <button type="button" id="pp-du-tab-c2" class="pp-du-dye-tab"><span id="pp-du-dot-c2" class="pp-du-dye-dot"></span>끝물빛</button>
        </div>
        <div id="pp-du-swatch-grid" class="pp-du-swatch-grid"></div>
        <div class="pp-du-ombre-preview">
          <span>어우러진 물빛</span>
          <div id="pp-du-ombre-bar" class="pp-du-ombre-bar"></div>
        </div>
      </div>
      <div class="pp-du-bottom-bar">
        <button type="button" id="pp-du-btn-gender" class="pp-du-ctrl-pill">카이 / 마린 바꾸기</button>
        <button type="button" id="pp-du-btn-mask" class="pp-du-ctrl-pill active">산소마스크 써보기</button>
        <button type="button" id="pp-du-btn-sprint" class="pp-du-ctrl-pill">헤엄 걸음 보기</button>
        <button type="button" id="pp-du-btn-current" class="pp-du-ctrl-pill active">살랑 물결 켜짐</button>
        <button type="button" id="pp-du-btn-done" class="pp-du-save-btn">이대로 갈아입기</button>
      </div>
    </div>

    <div id="pp-toast"></div>
  `;
}

// ==================== Three.js 초기화 ====================
function initThree() {
  const wrap = document.getElementById('petit-planet-canvas-wrap');
  const vp = getLogicalViewport();

  scene = new THREE.Scene();
  // STEP 1.2 (v28): 뿌연 민트 안개 폐기 ➔ 디즈니·픽사급 쨍하고 투명한 딥 사파이어 코발트 블루 원경 포그!
  scene.fog = new THREE.FogExp2(0x0A2463, 0.0015);

  camera = new THREE.PerspectiveCamera(DEFAULT_CAM_FOV, vp.width / Math.max(1, vp.height), 0.15, 420);
  camera.position.set(0, 2.2, 9.5);

  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  const glCtx = renderer.getContext();
  const dbgExt = glCtx.getExtension('WEBGL_debug_renderer_info');
  const renStr = dbgExt ? String(glCtx.getParameter(dbgExt.UNMASKED_RENDERER_WEBGL) || '') : '';
  const isSwiftShader = /swiftshader|llvmpipe|software/i.test(renStr);
  const initPR = isSwiftShader ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

  renderer.userData = { isSwiftShader };
  renderer.setPixelRatio(initPR);
  renderer.setSize(vp.width, vp.height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  wrap.appendChild(renderer.domElement);

  attachSharedRendererFor3DCards(renderer);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.HemisphereLight(0xFFF8E7, 0x0A2463, 2.15));
  scene.environment = pmrem.fromScene(envScene).texture;
  pmrem.dispose();

  skyDomeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(235, 32, 24),
    new THREE.MeshBasicMaterial({ map: getSkyGradientTexture('aquaria'), side: THREE.BackSide, fog: false })
  );
  scene.add(skyDomeMesh);

  scene.add(new THREE.AmbientLight(0xFFF9EC, 0.44));

  hemiLight = new THREE.HemisphereLight(0xFFF6D6, 0x0E2F7A, 0.92);
  hemiLight.position.set(0, 56, 0);
  scene.add(hemiLight);

  sunLight = new THREE.DirectionalLight(0xFFF8E7, 2.42);
  sunLight.position.set(28, 52, 24);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 165;
  const d = 52;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  rimLight = new THREE.DirectionalLight(0x38BDF8, 0.88);
  rimLight.position.set(-28, 22, -30);
  scene.add(rimLight);

  const pCnt = 56;
  const pArr = new Float32Array(pCnt * 3);
  for (let i = 0; i < pCnt; i++) {
    pArr[i * 3] = (Math.random() - 0.5) * 56;
    pArr[i * 3 + 1] = 0.6 + Math.random() * 6.5;
    pArr[i * 3 + 2] = (Math.random() - 0.5) * 46;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
  stardustPoints = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.24,
      map: getStardustGlowTexture(),
      color: 0xE0FBFC,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    })
  );
  scene.add(stardustPoints);

  mintTargetFrame = buildMintTargetGridFrame(2.52);
  mintTargetFrame.visible = false;
  scene.add(mintTargetFrame);

  questNavRig = buildQuestNavigationRig();
  scene.add(questNavRig);

  if (!isSwiftShader) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(initPR);
    composer.setSize(vp.width, vp.height);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(vp.width, vp.height), 0.16, 0.40, 0.88);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  window.addEventListener('resize', onResize);
  const gcEl = document.getElementById('game-container');
  if (gcEl && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => onResize()).observe(gcEl);
  }

  rebuildWorld();
  refreshAvatarVisuals();
  applyAtmosphere();
}

function onResize() {
  if (!renderer || !camera) return;
  const vp = getLogicalViewport();
  const pr = renderer.userData?.isSwiftShader ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
  camera.aspect = vp.width / Math.max(1, vp.height);
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(pr);
  renderer.setSize(vp.width, vp.height);
  if (composer) {
    composer.setPixelRatio(pr);
    composer.setSize(vp.width, vp.height);
  }
  if (dressupStudio?.renderer) {
    dressupStudio.camera.aspect = vp.width / Math.max(1, vp.height);
    dressupStudio.camera.updateProjectionMatrix();
    dressupStudio.renderer.setPixelRatio(pr);
    dressupStudio.renderer.setSize(vp.width, vp.height);
  }
}

function applyAtmosphere() {
  if (!scene || !skyDomeMesh) return;
  if (state.currentZone === 'sky_island') {
    skyDomeMesh.material.map = getSkyGradientTexture('sky_island');
    scene.fog.color.set('#CBEBFF');
    scene.fog.density = 0.0028;
    if (sunLight) sunLight.color.set('#FFF8DC');
    if (hemiLight) { hemiLight.color.set('#BEE3F8'); hemiLight.groundColor.set('#68B842'); }
  } else if (state.currentZone === 'abyss_trench') {
    skyDomeMesh.material.map = getSkyGradientTexture('abyss_trench');
    scene.fog.color.set('#0F1E3D');
    scene.fog.density = 0.011;
    if (sunLight) sunLight.color.set('#90E0EF');
    if (hemiLight) { hemiLight.color.set('#48CAE4'); hemiLight.groundColor.set('#2A1B4E'); }
  } else if (state.currentZone === 'deep_sea_reef') {
    skyDomeMesh.material.map = getSkyGradientTexture('aquaria');
    scene.fog.color.set('#05204A');
    scene.fog.density = 0.0068;
    if (sunLight) sunLight.color.set('#A8F9FF');
    if (hemiLight) { hemiLight.color.set('#48CAE4'); hemiLight.groundColor.set('#0A2E5C'); }
  } else {
    skyDomeMesh.material.map = getSkyGradientTexture('aquaria');
    scene.fog.color.set('#0A2463');
    scene.fog.density = 0.0015;
    if (sunLight) sunLight.color.set('#FFF8E7');
    if (hemiLight) { hemiLight.color.set('#FFF6D6'); hemiLight.groundColor.set('#0E2F7A'); }
  }
  skyDomeMesh.material.needsUpdate = true;
}

// ==================== 월드 빌더 ====================
function rebuildWorld() {
  if (!scene) return;
  if (worldGroup) {
    scene.remove(worldGroup);
    disposeObject3DTree(worldGroup);
  }

  worldGroup = new THREE.Group();
  scene.add(worldGroup);

  npcEntities.length = 0;
  stationMeshes.clear();
  cropMeshes.clear();
  placedMeshes.clear();
  treeEntities.length = 0;
  resourceNodes.length = 0;
  fishEntities.length = 0;
  planetRefs = null;
  skyIslandRefs = null;
  abyssTrenchRefs = null;
  indoorRefs = null;
  oxygenPortalRig = null;
  skyCreaturesRig = null;
  seaShopMesh = null;
  worldTreeMesh = null;
  shippingBoxMesh = null;
  cabinHouseMesh = null;
  subDomeRig = null;
  neAirlockMesh = null;

  const zoneToggleBtn = document.getElementById('pp-btn-zone-toggle');
  document.getElementById('pp-fish-tension-hud')?.classList.add('hidden');
  fishingMiniGame.active = false;

  // STEP 5 (v43): 마을과 완전히 분리된 『독립 3D 심해 산호초 수영 사냥터 (deep_sea_reef)』!
  if (state.currentZone === 'deep_sea_reef') {
    zoneToggleBtn?.classList.add('hidden');
    deepSeaCtrl?.buildDeepSeaReefZoneWorld();
    return;
  }

  // v48 STEP 1 · STEP 3 · STEP 6: 아쿠아 생태 수족관 / 심해 산호초 등불 야시장 / 심해 잠수함 전망 티하우스 독립 3D 존
  if (state.currentZone === 'grand_aquarium') {
    zoneToggleBtn?.classList.add('hidden');
    skyDomeMesh.visible = false;
    aquariaSocialEngine?.buildGrandAquariumInteriorWorld();
    return;
  }
  if (state.currentZone === 'coral_night_market') {
    zoneToggleBtn?.classList.add('hidden');
    skyDomeMesh.visible = false;
    aquariaSocialEngine?.buildCoralNightMarketWorld();
    return;
  }
  if (state.currentZone === 'submarine_teahouse') {
    zoneToggleBtn?.classList.add('hidden');
    skyDomeMesh.visible = false;
    aquariaSocialEngine?.buildSubmarineTeahouseWorld();
    return;
  }
  if (skyDomeMesh) skyDomeMesh.visible = true;

  if (state.currentZone === 'indoor') {
    const stg = SPACE_STAGES.find((s) => s.id === state.stageId) || SPACE_STAGES[0];
    indoorRefs = buildIndoorRoomMesh(stg);
    worldGroup.add(indoorRefs.root);
    for (const it of state.indoorPlaced) mountPlacedEntry(it);
    player.pos.set(0, 0, stg.depth * 0.3);
    if (zoneToggleBtn) {
      zoneToggleBtn.textContent = '🌺 심해 왕국으로 나가기';
      zoneToggleBtn.classList.remove('hidden');
    }
    return;
  }

  // 🏝️ 원정지 1: 햇살 부유섬
  if (state.currentZone === 'sky_island') {
    skyIslandRefs = buildSkySurfaceIslandZoneMesh();
    worldGroup.add(skyIslandRefs.root);

    const skyNodes = [
      { id: 'sky_amber_0', kind: 'mineral_vein', mineralType: 'solar_amber_crystal', x: -7.5, z: -3.2 },
      { id: 'sky_amber_1', kind: 'mineral_vein', mineralType: 'solar_amber_crystal', x: 8.2, z: -2.8 },
      { id: 'sky_feather_0', kind: 'mineral_vein', mineralType: 'windbird_golden_feather', x: -6.2, z: 6.4 },
      { id: 'sky_feather_1', kind: 'mineral_vein', mineralType: 'windbird_golden_feather', x: 6.8, z: 6.0 },
      { id: 'sky_fruit_0', kind: 'mineral_vein', mineralType: 'solar_devil_fruit', x: 0.0, z: -7.6 },
      { id: 'sky_fruit_1', kind: 'mineral_vein', mineralType: 'solar_devil_fruit', x: -10.4, z: 0.6 }
    ];
    for (const sn of skyNodes) {
      const cdKey = `sky_island:${sn.id}`;
      const remSec = resourceNodeMgr?.getRemainingSeconds(cdKey) || 0;
      if (remSec > 0) {
        if (!pendingRespawns.some((r) => r.zone === 'sky_island' && r.id === sn.id)) {
          pendingRespawns.push({ zone: 'sky_island', id: sn.id, snap: { ...sn, mesh: null, isCollected: false }, remainingSec: remSec });
        }
        continue;
      }
      if (pendingRespawns.some((r) => r.zone === 'sky_island' && r.id === sn.id)) continue;
      const m = buildMineralVeinMesh(sn.id, sn.mineralType);
      m.position.set(sn.x, getTerrainHeightWorld(sn.x, sn.z), sn.z);
      worldGroup.add(m);
      resourceNodes.push({ ...sn, mesh: m });
    }

    if (zoneToggleBtn) {
      zoneToggleBtn.textContent = '🌪️ 물기둥 타고 아쿠아리아 복귀';
      zoneToggleBtn.classList.remove('hidden');
    }
    return;
  }

  // 🌋 원정지 2: 초심해 열수 해구
  if (state.currentZone === 'abyss_trench') {
    abyssTrenchRefs = buildAbyssalTrenchZoneMesh();
    worldGroup.add(abyssTrenchRefs.root);

    const abyssNodes = [
      { id: 'abyss_pearl_0', kind: 'mineral_vein', mineralType: 'kraken_black_pearl', x: -5.8, z: -2.4 },
      { id: 'abyss_pearl_1', kind: 'mineral_vein', mineralType: 'kraken_black_pearl', x: 6.2, z: -1.8 },
      { id: 'abyss_scale_0', kind: 'mineral_vein', mineralType: 'leviathan_glow_scale', x: -6.4, z: 5.2 },
      { id: 'abyss_scale_1', kind: 'mineral_vein', mineralType: 'leviathan_glow_scale', x: 6.8, z: 4.8 },
      { id: 'abyss_magma_0', kind: 'mineral_vein', mineralType: 'abyss_magma_crystal', x: 0.0, z: 5.6 },
      { id: 'abyss_magma_1', kind: 'mineral_vein', mineralType: 'abyss_magma_crystal', x: 0.0, z: -7.4 }
    ];
    for (const an of abyssNodes) {
      const cdKey = `abyss_trench:${an.id}`;
      const remSec = resourceNodeMgr?.getRemainingSeconds(cdKey) || 0;
      if (remSec > 0) {
        if (!pendingRespawns.some((r) => r.zone === 'abyss_trench' && r.id === an.id)) {
          pendingRespawns.push({ zone: 'abyss_trench', id: an.id, snap: { ...an, mesh: null, isCollected: false }, remainingSec: remSec });
        }
        continue;
      }
      if (pendingRespawns.some((r) => r.zone === 'abyss_trench' && r.id === an.id)) continue;
      const m = buildMineralVeinMesh(an.id, an.mineralType);
      m.position.set(an.x, 0, an.z);
      worldGroup.add(m);
      resourceNodes.push({ ...an, mesh: m });
    }

    for (const [idx, fx] of [-7.5, 0.0, 7.5].entries()) {
      const id = `abyss_fish_${idx}`;
      const fz = 11.2 + (idx % 2) * 1.4;
      const m = buildFishShadowMesh(id);
      m.position.set(fx, 0.15, fz);
      worldGroup.add(m);
      fishEntities.push({ id, mesh: m, baseX: fx, baseZ: fz, baseY: 0.15, phase: idx * 1.6, isAbyss: true });
    }

    if (zoneToggleBtn) {
      zoneToggleBtn.textContent = '💧 상승 해류 타고 아쿠아리아 복귀';
      zoneToggleBtn.classList.remove('hidden');
    }
    return;
  }

  // 🌺 메인 심해 산호 왕국 아쿠아리아
  zoneToggleBtn?.classList.add('hidden');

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

  const isDevOrVisit = Boolean(state.devMode || state.visitingVillageId);
  const stg = isDevOrVisit ? 5 : (state.story?.stage ?? 0);
  const hasSeedPlanted = Boolean(isDevOrVisit || state.story?.seedPlanted || (activeWt?.level || 0) >= 1);
  const hasTrees = Boolean(isDevOrVisit || state.story?.wateredSprout || stg >= 2);
  const hasHouse = Boolean(isDevOrVisit || state.story?.builtHouse || stg >= 3);
  const hasFarm = Boolean(isDevOrVisit || state.story?.farmDemoSeen || stg >= 4);
  const hasAirlockOrMask = Boolean(isDevOrVisit || state.story?.builtAirlock || (state.oxygenMaskTier || 0) >= 1);
  const hasShop = Boolean(isDevOrVisit || state.story?.builtShop || stg >= 5);

  // STEP 3.1: 초기 빈 수족관 돔에서는 절벽 수풀·그루터기·화분 장식도 0개! (첫 씨앗 물주기 이후 개화)
  planetRefs = buildPlanetTerrainMesh(state.terrain, hasTrees);
  worldGroup.add(planetRefs.root);

  const showExpeditionPortals = Boolean(isDevOrVisit || (state.oxygenMaskTier || 0) >= 1 && stg >= 5);
  oxygenPortalRig = buildOxygenBarrierAndPortals(hasAirlockOrMask, showExpeditionPortals);
  worldGroup.add(oxygenPortalRig);

  skyCreaturesRig = buildUnderwaterSkyCreaturesRig();
  if (goldenWhaleSummonTimer > 0 && skyCreaturesRig.userData?.goldenWhale) {
    skyCreaturesRig.userData.goldenWhale.visible = true;
  }
  worldGroup.add(skyCreaturesRig);

  // STEP 3.1 & STEP 5 (v35): 보석 씨앗을 심기 전(stage 0)에는 중앙에 흙 화단만 있고, 식재 후에는 Lv.1~Lv.5 단계별 리얼 3D 산호 세계수 + 물주기 실시간 +10% 성장 반영!
  if (hasSeedPlanted) {
    if (!state.visitingVillageId && activeWt) {
      // 스토리 진행 단계와 세계수 최소 레벨 동기화 (세이브 로드 시에도 Lv.2/Lv.3가 1단계 새싹이나 흙덩이로 보이는 현상 원천 차단!)
      const minStoryTreeLv = stg >= 4 ? 3 : (stg >= 2 ? 2 : 1);
      if ((activeWt.level || 0) < minStoryTreeLv) {
        activeWt.level = minStoryTreeLv;
      }
    }
    const wtLv = Math.max(1, activeWt?.level || 1);
    const curStageSpec = WISH_SEED_STAGES.find((s) => s.level === wtLv);
    const baseReqWater = curStageSpec?.reqComposite?.water || 0;
    const subWaterSteps = Math.max(0, (activeWt?.waterCount || 0) - baseReqWater);
    worldTreeMesh = buildEvolvingWorldTreeStageMesh(wtLv, state.equippedOrbId, subWaterSteps);
    worldTreeMesh.position.set(0, getTerrainHeightWorld(0, 0), 0);
    worldGroup.add(worldTreeMesh);
  }

  petitFeatures?.rebuildFeatureWorld();
  farmGardenNav?.rebuildGardenAndTerrace();
  storyNpcCtrl?.rebuildStoryWorld();
  sagaStoryCtrl?.rebuildSagaWorldProps();

  // STEP 4 (v43): 서쪽 반구형 크리스탈 서브 어항 온실 농장(중심 -84, 0, 반경 32m) & 개폐식 유리 연결 출입문(x=-56.4, z=0) 상시 연결!
  subDomeRig = buildSubDomeGreenhouseRig(getTerrainHeightWorld);
  worldGroup.add(subDomeRig);

  // STEP 5 (v43): 동북쪽 심해 산호초 수영 사냥터 출항용 잠수 에어록(x=39.2, z=-39.2) 상시 배치!
  neAirlockMesh = buildNortheastDiveAirlockMesh();
  neAirlockMesh.position.set(NORTHEAST_DIVE_AIRLOCK_POS.x, getTerrainHeightWorld(NORTHEAST_DIVE_AIRLOCK_POS.x, NORTHEAST_DIVE_AIRLOCK_POS.z), NORTHEAST_DIVE_AIRLOCK_POS.z);
  neAirlockMesh.rotation.y = -Math.PI * 0.75;
  worldGroup.add(neAirlockMesh);

  mapDecoratorCtrl?.rebuildPaintedFloorTiles();

  if (!state.visitingVillageId && hasShop) {
    for (const stCfg of REFINERY_STATIONS) {
      const stm = buildRefineryStationMesh(stCfg);
      const sy = getTerrainHeightWorld(stCfg.pos.x, stCfg.pos.z);
      stm.position.set(stCfg.pos.x, sy, stCfg.pos.z);
      stm.rotation.y = stCfg.rotY || 0;
      worldGroup.add(stm);
      stationMeshes.set(stCfg.id, stm);
    }
  }

  if (hasShop) {
    seaShopMesh = buildSeaShopMesh();
    seaShopMesh.position.set(SEA_SHOP_POS.x, getTerrainHeightWorld(SEA_SHOP_POS.x, SEA_SHOP_POS.z), SEA_SHOP_POS.z);
    seaShopMesh.rotation.y = -0.36;
    worldGroup.add(seaShopMesh);

    for (const npcCfg of ABYSSAL_NPCS) {
      const nm = buildAbyssalNPCMesh(npcCfg);
      const ny = getTerrainHeightWorld(npcCfg.pos.x, npcCfg.pos.z);
      nm.position.set(npcCfg.pos.x, ny, npcCfg.pos.z);
      nm.rotation.y = npcCfg.rotY || 0;
      worldGroup.add(nm);
      npcEntities.push({ cfg: npcCfg, mesh: nm, baseX: npcCfg.pos.x, baseZ: npcCfg.pos.z, phase: Math.random() * 5 });
    }

    shippingBoxMesh = buildShippingBoxMesh();
    shippingBoxMesh.position.set(SHIPPING_BOX_POS.x, getTerrainHeightWorld(SHIPPING_BOX_POS.x, SHIPPING_BOX_POS.z), SHIPPING_BOX_POS.z);
    shippingBoxMesh.rotation.y = 0.55;
    worldGroup.add(shippingBoxMesh);
  }

  if (hasHouse) {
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
  }

  // STEP 4 (v43): 서쪽 서브 어항 온실 내부 순수 흙고랑 텃밭(farm_soil_furrow_bed_v2.glb)은 온실에 들어가면 언제든 구경·경작할 수 있도록 상시 마운트!
  for (const plot of state.cropPlots) {
    mountCropPlot(plot);
  }

  // 다층 잎사귀 과일나무 및 조경 나무 배치
  state.plantedTrees.forEach((tr) => {
    mountTreeEntity(tr);
  });

  const buildNodeMeshForSpec = (spec) => {
    if (spec.kind === 'seawater_scoop') return buildSeawaterScoopMarkerMesh(spec.id);
    if (spec.kind === 'mineral_vein' || spec.kind === 'outside_rare') return buildMineralVeinMesh(spec.id, spec.mineralType);
    if (spec.kind === 'sand_spot') return buildSandMoundMesh(spec.id);
    if (spec.kind === 'shell_spot') return buildShellNodeMesh(spec.id);
    if (spec.kind === 'seaweed_spot') return buildSeaweedNodeMesh(spec.id);
    if (spec.kind === 'wildflower_spot') return buildWildflowerNodeMesh(spec.id);
    return buildTwigNodeMesh(spec.id);
  };

  const spawnOrSkipIfRespawning = (spec) => {
    const cdKey = `planet:${spec.id}`;
    const remSec = !state.visitingVillageId ? (resourceNodeMgr?.getRemainingSeconds(cdKey) || 0) : 0;
    if (remSec > 0) {
      if (!pendingRespawns.some((r) => r.zone === 'planet' && r.id === spec.id)) {
        pendingRespawns.push({
          zone: 'planet',
          id: spec.id,
          snap: { ...spec, mesh: null, isCollected: false },
          remainingSec: remSec
        });
      }
      return;
    }
    if (pendingRespawns.some((r) => r.zone === 'planet' && r.id === spec.id)) return;
    const m = buildNodeMeshForSpec(spec);
    const sy = spec.kind === 'seawater_scoop' ? -0.22 : getTerrainHeightWorld(spec.x, spec.z);
    m.position.set(spec.x, sy, spec.z);
    if (spec.rotY) m.rotation.y = spec.rotY;
    worldGroup.add(m);
    resourceNodes.push({ ...spec, mesh: m, isCollected: false });
  };

  if (hasTrees) {
    // 1) 고운 모래 더미 (45초 리스폰 · 1회 1개)
    [-12.0, -5.8, 0.4, 6.2, 12.2].forEach((sx, i) => {
      spawnOrSkipIfRespawning({ id: `sand_${i}`, kind: 'sand_spot', x: sx, z: 33.5 + (i % 2) * 2.0 });
    });

    // 2) 무지개 조개 (60초 리스폰 · 1회 1개)
    [-9.4, -2.6, 3.4, 9.6].forEach((sx, i) => {
      spawnOrSkipIfRespawning({ id: `shell_${i}`, kind: 'shell_spot', x: sx, z: 36.2 + (i % 2) * 1.6, rotY: i * 0.8 });
    });

    // 3) 푸른 해조 (60초 리스폰 · 1회 1개)
    [-14.2, -7.2, 2.2, 8.4, 14.4].forEach((sx, i) => {
      spawnOrSkipIfRespawning({ id: `seaweed_${i}`, kind: 'seaweed_spot', x: sx, z: 38.4 + (i % 2) * 1.4, rotY: i * 1.2 });
    });

    // 4) 산호 가지 (60초 리스폰 · 1회 1개)
    [[-5.2, 5.4], [5.4, 4.8], [-4.2, -5.0], [6.2, -4.4]].forEach(([tx, tz], i) => {
      spawnOrSkipIfRespawning({ id: `twig_${i}`, kind: 'twig_spot', x: tx, z: tz, rotY: i * 1.1 });
    });

    // 5) 유리 방울꽃 (60초 리스폰 · 1회 1개)
    [[-4.8, -8.8], [5.4, -8.4], [9.2, -6.8], [4.2, 7.2], [-6.6, 6.6]].forEach(([fx, fz], i) => {
      spawnOrSkipIfRespawning({ id: `wflower_${i}`, kind: 'wildflower_spot', x: fx, z: fz });
    });

    // 6) 물가 바닷물 채수 물방울 포인트 7곳 분산 배치 (걸어 다니며 1개씩 채수 · 45초 리스폰)
    [-16.5, -11.0, -5.5, 0.0, 5.5, 11.0, 16.5].forEach((sx, i) => {
      const sz = Math.min(44.5, getOrganicShorelineZ(sx) + 1.4);
      spawnOrSkipIfRespawning({ id: `scoop_${i}`, kind: 'seawater_scoop', x: sx, z: sz });
    });
  }

  if (hasFarm) {
    // 7) 심해 크리스탈 광석 (110초 리스폰 · 1회 1개)
    [
      { x: -30.5, z: -24.0, type: 'raw_star_ore' },
      { x: -8.0, z: -28.0, type: 'raw_moonstone_ore' },
      { x: 28.5, z: -24.5, type: 'raw_amber_ore' }
    ].forEach((v, i) => {
      spawnOrSkipIfRespawning({ id: `vein_${i}`, kind: 'mineral_vein', mineralType: v.type, x: v.x, z: v.z });
    });
  }

  if (hasAirlockOrMask) {
    // 8) 어항 돔 바깥 희귀 심해 채집물 (110초 리스폰 · 1회 1개)
    [
      { x: -11.5, z: 68.0, type: 'raw_moonstone_ore' },
      { x: 0.0, z: 71.5, type: 'raw_star_ore' },
      { x: 11.5, z: 68.5, type: 'raw_amber_ore' }
    ].forEach((rv, i) => {
      spawnOrSkipIfRespawning({ id: `outside_rare_${i}`, kind: 'outside_rare', mineralType: rv.type, x: rv.x, z: rv.z });
    });
  }

  for (const it of state.planetPlaced) {
    mountPlacedEntry(it);
  }

  // v48 STEP 1 & STEP 3: 북쪽 아쿠아 생태 수족관 & 남동쪽 노란 잠수 버스 정류장 외관 랜드마크 마운트!
  aquariaSocialEngine?.clearVillageSocialInteractables();
  aquariaSocialEngine?.buildVillageExteriorLandmarks(worldGroup, getTerrainHeightWorld);

  // STEP 2: 모든 건물/설비/마을 건물 실제 THREE.Box3 물리 충돌 박스 즉시 구축!
  rebuildWorldBoxColliders();
}

function mountCropPlot(plot) {
  if (!worldGroup || state.currentZone !== 'planet') return;
  const old = cropMeshes.get(plot.id);
  if (old) {
    worldGroup.remove(old);
    disposeObject3DTree(old);
  }
  const m = buildSeamlessChocolatePlotMesh(plot);
  m.position.set(plot.x, getTerrainHeightWorld(plot.x, plot.z), plot.z);
  worldGroup.add(m);
  cropMeshes.set(plot.id, m);
}

function mountTreeEntity(trData) {
  if (!worldGroup || state.currentZone !== 'planet') return;
  const validVariants = [
    'sunlit_gold', 'deep_green', 'mango', 'apple', 'peach',
    'yellow_blossom', 'golden_autumn', 'pine_cone',
    'round_bush', 'monstera_pot'
  ];
  const normVariant = validVariants.includes(trData.variant) ? trData.variant : 'deep_green';
  const by = getTerrainHeightWorld(trData.x, trData.z);
  const m = buildLushGiantTreeMesh(trData.id, normVariant, trData.fruitKind || null);
  m.position.set(trData.x, by, trData.z);
  worldGroup.add(m);

  if (normVariant !== 'round_bush' && normVariant !== 'monstera_pot') {
    const isOrnamental = ['yellow_blossom', 'golden_autumn', 'pine_cone'].includes(normVariant);
    const stumpRem = !state.visitingVillageId ? (resourceNodeMgr?.getRemainingSeconds(`stump:${trData.id}`) || 0) : 0;
    const fruitRem = !state.visitingVillageId ? (resourceNodeMgr?.getRemainingSeconds(`fruit:${trData.id}`) || 0) : 0;
    const isStump = stumpRem > 0;
    const hasFruit = !isOrnamental && !isStump && fruitRem <= 0;

    if (m.userData?.treeBodyGroup) m.userData.treeBodyGroup.visible = !isStump;
    if (m.userData?.stumpGroup) m.userData.stumpGroup.visible = isStump;
    (m.userData?.fruitMeshes || []).forEach((f) => { f.visible = hasFruit; });

    treeEntities.push({
      id: trData.id,
      variant: normVariant,
      isOrnamental,
      fruitKind: m.userData?.fruitKind || trData.fruitKind || null,
      mesh: m,
      x: trData.x,
      z: trData.z,
      baseY: by,
      hasFruit,
      fruitCount: hasFruit ? 1 : 0,
      RESPAWN_TIME: HARVEST_RESPAWN_SECONDS.tree_fruit,
      respawnRemaining: isOrnamental ? 0 : fruitRem,
      isStump,
      stumpRemaining: stumpRem,
      shakeTimer: 0,
      shakeDir: 1,
      fruitPopTimer: 0
    });
  } else if (planetRefs?.staticColliders && normVariant === 'monstera_pot') {
    planetRefs.staticColliders.push({ x: trData.x, z: trData.z, r: 0.45, kind: 'prop' });
  }
}

function triggerJellyPlacementBounce(mesh, worldPos) {
  if (!mesh) return;
  jellyBouncePopList.push({ mesh, age: 0, duration: 0.42 });
  if (worldPos) {
    spawnShockwaveRing(worldPos, '#90F1EF', 0.35, 2.8, 0.72, 0.10);
  }
}

function mountPlacedEntry(entry, withJellyBounce = false) {
  if (!worldGroup) return null;
  const old = placedMeshes.get(entry.uid);
  if (old) {
    worldGroup.remove(old);
    disposeObject3DTree(old);
  }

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

  if (withJellyBounce) {
    triggerJellyPlacementBounce(mesh, new THREE.Vector3(entry.pos[0], py, entry.pos[2]));
  }
  return mesh;
}

function refreshAvatarVisuals() {
  if (!scene) return;
  if (worldAvatarMesh) {
    scene.remove(worldAvatarMesh);
    disposeObject3DTree(worldAvatarMesh);
  }
  // STEP 4 & STEP 5 (v43): 메인 크리스탈 어항 & 서쪽 서브 어항 온실 안에서는 산소 헬멧 없이 자유 호흡, 심해 산호초 수영 사냥터(deep_sea_reef) 및 원정지에서는 산소 헬멧 + 아쿠아 오리발 자동 장착!
  const isOutsideCrystalDome = state.currentZone === 'planet' && !isInsideAnyBreathableDome(player.pos.x, player.pos.z, CRYSTAL_DOME_RADIUS);
  const inExpeditionOrOutside = state.currentZone === 'deep_sea_reef'
    || state.currentZone === 'sky_island'
    || state.currentZone === 'abyss_trench'
    || isOutsideCrystalDome;
  const effOxyTier = inExpeditionOrOutside
    ? Math.max(1, state.devMode ? 2 : (state.oxygenMaskTier || 1))
    : 0;
  state.avatar = normalizeAvatarState({
    ...state.avatar,
    wearOxygenMask: inExpeditionOrOutside,
    oxygenMaskTier: effOxyTier
  });
  worldAvatarMesh = buildAvatarMesh(state.avatar, false);
  attachDitheredXRaySilhouette(worldAvatarMesh);
  worldAvatarMesh.position.copy(player.pos);
  worldAvatarMesh.rotation.y = player.facingYaw;
  scene.add(worldAvatarMesh);

  if (dressupStudio?.scene) {
    if (dressupStudio.mesh) {
      dressupStudio.scene.remove(dressupStudio.mesh);
      disposeObject3DTree(dressupStudio.mesh);
    }
    dressupStudio.mesh = buildPetitPlanetStylizedAvatar(state.avatar, 1.0, false);
    dressupStudio.mesh.rotation.y = dressupStudio.yaw || 0;
    dressupStudio.scene.add(dressupStudio.mesh);
  }
}

// ==================== 3D VFX ====================
function triggerPlayerAction(type, duration = 0.82, overrideHoldProp = null) {
  player.actionType = type;
  player.actionDuration = duration;
  player.actionElapsed = 0;
  player.overrideHoldProp = overrideHoldProp;
  if (actionSafetyTimer) clearTimeout(actionSafetyTimer);
  actionSafetyTimer = setTimeout(() => {
    player.overrideHoldProp = null;
    resetCameraActionState();
  }, Math.ceil(duration * 1000) + 120);
}

function spawnShockwaveRing(pos, hex = '#48CAE4', startR = 0.35, endR = 2.8, duration = 0.78, yOffset = 0.10) {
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

function spawnFootstepBubbleTrail(pos, isRoyalSet = false) {
  const geo = isRoyalSet ? new THREE.OctahedronGeometry(0.055, 0) : new THREE.SphereGeometry(0.048, 8, 8);
  const col = isRoyalSet ? (Math.random() < 0.5 ? '#FFD166' : '#90F1EF') : '#CCFBF1';
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.82 })
  );
  m.position.set(pos.x + (Math.random() - 0.5) * 0.28, pos.y + 0.12, pos.z + (Math.random() - 0.5) * 0.28);
  scene.add(m);
  fxParticles.push({
    mesh: m,
    vel: new THREE.Vector3((Math.random() - 0.5) * 0.4, 0.95 + Math.random() * 0.65, (Math.random() - 0.5) * 0.4),
    gravity: -0.35,
    spin: isRoyalSet ? 5.0 : 0,
    life: 0.72
  });
}

function spawnWorldTreeGrowthWave(wtLevel, profile) {
  const origin = new THREE.Vector3(0, getTerrainHeightWorld(0, 0) + 0.22, 0);
  const waveCols = ['#80FFDB', '#48CAE4', '#FF9F9B'];
  const maxR = 8 + wtLevel * 3.5;
  waveCols.forEach((hex, idx) => {
    setTimeout(() => {
      if (!scene) return;
      spawnShockwaveRing(origin, hex, 1.0, maxR, 1.35, 0.14 + idx * 0.04);
    }, idx * 130);
  });
  spawnWorldTreeNutrientParticles(profile?.primarySpec?.auraHex || '#80FFDB');
  ambientAudio.playSoftChime(783.99);
}

function spawnBurst(pos, hex = '#48CAE4', count = 14) {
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
      vel: new THREE.Vector3((Math.random() - 0.5) * 3.0, 1.5 + Math.random() * 1.8, (Math.random() - 0.5) * 3.0),
      gravity: 3.4,
      life: 0.85
    });
  }
}

function spawnVolumetricWaterPourVFX(fromPos, toPos) {
  const dir = new THREE.Vector3(toPos.x - fromPos.x, 0, toPos.z - fromPos.z);
  if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
  dir.normalize();

  const dropGeo = new THREE.SphereGeometry(0.05, 6, 6);
  const aquaCols = ['#90F1EF', '#48CAE4', '#E0FBFC', '#FFFFFF'];

  for (let i = 0; i < 84; i++) {
    const frac = i / 84;
    const spreadAng = (Math.random() - 0.5) * 0.82;
    const cosA = Math.cos(spreadAng);
    const sinA = Math.sin(spreadAng);
    const sx = dir.x * cosA - dir.z * sinA;
    const sz = dir.x * sinA + dir.z * cosA;
    const speed = 1.8 + Math.random() * 2.1;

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
      vel: new THREE.Vector3(sx * speed, 1.25 + Math.random() * 1.1, sz * speed),
      gravity: 5.2,
      life: 0.72 + Math.random() * 0.22
    });
  }

  spawnShockwaveRing(toPos, '#48CAE4', 0.25, 2.3, 0.75, 0.12);
  ambientAudio.playSoftChime(659.25);
}

function spawnSeawaterScoopVFX(pos) {
  spawnShockwaveRing(pos, '#48CAE4', 0.3, 3.0, 0.85, 0.12);
  spawnShockwaveRing(pos, '#FFFFFF', 0.2, 2.1, 0.65, 0.15);
  const foamGeo = new THREE.SphereGeometry(0.07, 8, 8);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const m = new THREE.Mesh(
      foamGeo,
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#90F1EF' : '#FFFFFF', transparent: true, opacity: 0.92 })
    );
    m.position.set(pos.x + Math.cos(a) * 0.38, pos.y + 0.20, pos.z + Math.sin(a) * 0.38);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(Math.cos(a) * (1.4 + Math.random()), 1.9 + Math.random() * 1.3, Math.sin(a) * (1.4 + Math.random())),
      gravity: 4.8,
      life: 0.80
    });
  }
  ambientAudio.playSoftChime(587.33);
}

function spawnStationRefineryVFX(stationId, accentHex = '#48CAE4') {
  const stm = stationMeshes.get(stationId);
  const basePos = stm ? stm.position.clone() : player.pos.clone();
  if (isToolUnlocked('hammer')) selectQuickTool('hammer', true);
  player.facingYaw = Math.atan2(basePos.x - player.pos.x, basePos.z - player.pos.z);
  triggerPlayerAction('alchemy_forge', 1.10);
  alchemyCloseupTimer = 1.15;
  alchemyCloseupTarget.copy(player.pos).lerp(basePos, 0.38);

  spawnShockwaveRing(basePos, accentHex, 0.4, 3.4, 0.92, 0.20);
  const orbGeo = new THREE.OctahedronGeometry(0.085, 0);
  for (let i = 0; i < 36; i++) {
    const frac = i / 36;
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
      gravity: 1.2,
      spin: 7.0,
      life: 0.95
    });
  }
  ambientAudio.playSoftChime(783.99);
}

function triggerUniqueAlchemyCutscene(recipe) {
  const stm = stationMeshes.get('workbench');
  const basePos = stm ? stm.position.clone() : player.pos.clone();
  if (isToolUnlocked('hammer')) selectQuickTool('hammer', true);
  player.facingYaw = camRig.yaw;
  triggerPlayerAction('alchemy_forge', 1.75);
  alchemyCloseupTimer = 1.85;
  alchemyCloseupTarget.copy(player.pos);

  spawnShockwaveRing(basePos, '#FFD166', 0.4, 5.2, 1.25, 0.18);
  spawnShockwaveRing(player.pos, recipe?.accentHex || '#48CAE4', 0.3, 4.4, 1.10, 0.14);
  spawnGoldCoinParticles(basePos);
  spawnBurst(player.pos, recipe?.accentHex || '#00F5D4', 32);

  if (recipe?.uniqueId === 'unique_abyss_throne') {
    summonGoldenAbyssWhale();
  }
  ambientAudio.playSoftChime(987.77);
}

function summonGoldenAbyssWhale() {
  goldenWhaleSummonTimer = 24.0;
  if (skyCreaturesRig?.userData?.goldenWhale) {
    skyCreaturesRig.userData.goldenWhale.visible = true;
  }
  ambientAudio.playWhaleHorn();
  showToast('👑 황금 고래 오르골이 울려 퍼지며 상공에 거대한 「황금 발광 대왕고래」가 소환되었습니다!');
}

function spawnGoldCoinParticles(pos) {
  const coinGeo = new THREE.CylinderGeometry(0.10, 0.10, 0.032, 14);
  const coinMat = new THREE.MeshStandardMaterial({ color: '#F4D35E', roughness: 0.25, metalness: 0.75 });
  spawnShockwaveRing(pos, '#F4D35E', 0.3, 2.5, 0.70, 0.16);
  for (let i = 0; i < 20; i++) {
    const m = new THREE.Mesh(coinGeo, coinMat);
    m.position.set(pos.x, pos.y + 1.0, pos.z);
    m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 3.4, 3.0 + Math.random() * 2.0, (Math.random() - 0.5) * 3.4),
      gravity: 6.2,
      spin: 9.0,
      life: 1.0
    });
  }
  ambientAudio.playSoftChime(880.0);
}

function spawnSoilParticles(pos) {
  spawnShockwaveRing(pos, '#48CAE4', 0.3, 2.2, 0.62, 0.10);
  const cubeGeo = new THREE.SphereGeometry(0.09, 8, 8);
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(
      cubeGeo,
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#5C4D45' : '#90F1EF', roughness: 0.8, transparent: true, opacity: 0.9 })
    );
    m.position.set(pos.x + (Math.random() - 0.5) * 0.65, pos.y + 0.22, pos.z + (Math.random() - 0.5) * 0.65);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 2.4, 1.8 + Math.random() * 1.4, (Math.random() - 0.5) * 2.4),
      gravity: 5.4,
      life: 0.78
    });
  }
}

function spawnSeedArcParticles(fromPos, toPos) {
  spawnShockwaveRing(toPos, '#72EFDD', 0.25, 2.4, 0.78, 0.12);
  const seedGeo = new THREE.SphereGeometry(0.07, 8, 8);
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(
      seedGeo,
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#F4D35E' : '#80FFDB',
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
      vel: new THREE.Vector3(dx * 1.4, 2.3 + Math.random() * 0.9, dz * 1.4),
      gravity: 5.4,
      life: 0.82
    });
  }
  ambientAudio.playSoftChime(523.25);
}

function spawnCoralLeafAndBubbleStormVFX(treePos, isGoldTree = false) {
  spawnShockwaveRing(treePos, isGoldTree ? '#F4D35E' : '#80FFDB', 0.4, 2.8, 0.72, 0.16);
  const bubbleGeo = new THREE.SphereGeometry(0.08, 8, 8);
  const cols = isGoldTree
    ? ['#F4D35E', '#FFF3B0', '#FFB703', '#FFFFFF']
    : ['#38A395', '#80FFDB', '#FF9F9B', '#CAF0F8'];

  for (let i = 0; i < 36; i++) {
    const bm = new THREE.Mesh(
      bubbleGeo,
      new THREE.MeshBasicMaterial({
        color: cols[i % cols.length],
        transparent: true,
        opacity: 0.90
      })
    );
    bm.position.set(
      treePos.x + (Math.random() - 0.5) * 2.4,
      treePos.y + 2.2 + Math.random() * 1.8,
      treePos.z + (Math.random() - 0.5) * 2.4
    );
    scene.add(bm);
    fxParticles.push({
      mesh: bm,
      vel: new THREE.Vector3((Math.random() - 0.5) * 2.8, 0.8 + Math.random() * 1.4, (Math.random() - 0.5) * 2.8),
      gravity: 1.4,
      life: 1.15
    });
  }
}

function spawnCrystalMineShatterVFX(pos, hex = '#48CAE4') {
  spawnShockwaveRing(pos, hex, 0.35, 3.0, 0.75, 0.18);
  const shardGeo = new THREE.OctahedronGeometry(0.11, 0);
  for (let i = 0; i < 28; i++) {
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
      vel: new THREE.Vector3((Math.random() - 0.5) * 4.0, 2.2 + Math.random() * 2.4, (Math.random() - 0.5) * 4.0),
      gravity: 5.5,
      spin: 10.0,
      life: 0.88
    });
  }
}

function spawnWaterTornadoVFX(pos) {
  spawnShockwaveRing(pos, '#48CAE4', 0.4, 3.6, 0.92, 0.15);
  const dropGeo = new THREE.SphereGeometry(0.08, 8, 8);
  for (let i = 0; i < 42; i++) {
    const frac = i / 42;
    const ang = frac * Math.PI * 7;
    const rad = 0.22 + frac * 1.05;
    const m = new THREE.Mesh(
      dropGeo,
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#90F1EF' : '#FFFFFF',
        transparent: true,
        opacity: 0.92
      })
    );
    m.position.set(pos.x + Math.cos(ang) * rad, pos.y + frac * 2.8, pos.z + Math.sin(ang) * rad);
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3(-Math.sin(ang) * 2.0, 2.4 + Math.random() * 1.1, Math.cos(ang) * 2.0),
      gravity: 4.5,
      life: 0.85
    });
  }
  ambientAudio.playSoftChime(659.25);
}

function spawnWorldTreeNutrientParticles(hex = '#80FFDB') {
  const treeY = getTerrainHeightWorld(0, 0);
  spawnShockwaveRing(new THREE.Vector3(0, treeY, 0), hex, 0.6, 4.8, 0.95, 0.20);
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
      vel: new THREE.Vector3(-Math.cos(a) * 1.8, 2.6 + Math.random() * 1.4, -Math.sin(a) * 1.8),
      gravity: 0.2,
      life: 0.98
    });
  }
}

function spawnBuoyantPoppingDrop(originPos, colorHex = '#7209B7', isLog = true) {
  let dropMesh;
  if (!isLog) {
    const glbF = instantiateGLB('fruit_abyss_swirl', 1.75);
    if (glbF) dropMesh = glbF.wrapper;
  }
  if (!dropMesh) {
    const geo = isLog ? new THREE.CylinderGeometry(0.16, 0.16, 0.65, 10) : new THREE.SphereGeometry(0.28, 12, 10);
    dropMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.42 }));
  }
  dropMesh.position.set(originPos.x, originPos.y + 2.4, originPos.z);
  scene.add(dropMesh);
  const ang = Math.random() * Math.PI * 2;
  const spd = 1.2 + Math.random() * 0.9;
  poppingDrops.push({
    mesh: dropMesh,
    vx: Math.cos(ang) * spd,
    vy: isLog ? 2.6 : 1.6,
    vz: Math.sin(ang) * spd,
    gravity: isLog ? 4.8 : 2.5,
    age: 0,
    maxAge: 1.45
  });
}

// ==================== God-Ray 360° 산소마스크 / 도구 해금 쇼케이스 ====================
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
  ren.toneMappingExposure = 1.14;

  sc.add(new THREE.AmbientLight(0xffffff, 0.78));
  const kl = new THREE.DirectionalLight(0xFFFDF2, 2.4);
  kl.position.set(3, 5, 4);
  sc.add(kl);
  const rl = new THREE.DirectionalLight(0x48CAE4, 1.4);
  rl.position.set(-3, 2, -3);
  sc.add(rl);

  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.04, 48),
    new THREE.MeshBasicMaterial({
      color: 0x90F1EF,
      transparent: true,
      opacity: 0.82,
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

function showOxygenGearUnlockCelebration(gearCfg) {
  closeAllExclusiveDrawers();
  const modal = document.getElementById('pp-tool-unlock-modal');
  const badgeEl = document.getElementById('pp-unlock-top-badge');
  const titleEl = document.getElementById('pp-unlock-title');
  const btnEl = document.getElementById('pp-btn-unlock-confirm');
  if (!modal || !gearCfg) return;

  const stg = ensureToolUnlockStage();
  if (stg) {
    while (stg.holder.children.length) {
      const ch = stg.holder.children[0];
      stg.holder.remove(ch);
      disposeObject3DTree(ch);
    }
    const inst = instantiateGLB(gearCfg.glbKey, 1.0);
    const meshObj = inst ? inst.wrapper : new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 18), new THREE.MeshStandardMaterial({ color: '#48CAE4', roughness: 0.2 }));
    const box = new THREE.Box3().setFromObject(meshObj);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.35);
    meshObj.position.sub(center);
    const wrap = new THREE.Group();
    wrap.add(meshObj);
    wrap.scale.setScalar(1.32 / maxDim);
    stg.holder.add(wrap);
    stg.equipToolId = null;
  }

  if (badgeEl) badgeEl.textContent = '✨ NEW GEAR UNLOCKED';
  if (titleEl) titleEl.textContent = gearCfg.unlockTitle || '✨ NEW GEAR UNLOCKED : 아쿠아 브리더 산소마스크';
  if (btnEl) btnEl.textContent = '🤿 얼굴 장착 & 산소 게이지 가동!';
  modal.classList.remove('hidden');
  spawnBurst(player.pos, '#48CAE4', 28);
  ambientAudio.playSoftChime(987.77);
  resetCameraActionState();
}

function showToolUnlockCelebration(questCfg) {
  closeAllExclusiveDrawers();
  const modal = document.getElementById('pp-tool-unlock-modal');
  const badgeEl = document.getElementById('pp-unlock-top-badge');
  const titleEl = document.getElementById('pp-unlock-title');
  const btnEl = document.getElementById('pp-btn-unlock-confirm');
  if (!modal || !questCfg?.unlocksTools?.length) return;

  const stg = ensureToolUnlockStage();
  if (stg) {
    while (stg.holder.children.length) {
      const ch = stg.holder.children[0];
      stg.holder.remove(ch);
      disposeObject3DTree(ch);
    }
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

  if (badgeEl) badgeEl.textContent = '✨ NEW TOOL UNLOCKED';
  if (titleEl) titleEl.textContent = questCfg.unlockBannerTitle || '✨ 새 심해 도구 해금!';
  if (btnEl) btnEl.textContent = '✨ 장착하기';
  modal.classList.remove('hidden');
  spawnBurst(player.pos, '#F4D35E', 24);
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
        state.coins += (m.rewardCoins || 200);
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
      } else if (m.unlockBannerTitle) {
        showToast(`${m.unlockBannerTitle} (+${(m.rewardCoins || 0).toLocaleString()} G)`);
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

// ==================== 소라 하우스 증축 & 궁전 진화 ====================
function advanceCottageConstruction() {
  if (state.visitingVillageId) return;
  if (!isToolUnlocked('hammer')) {
    showToast('소라집 다듬기는 첫 해초 텃밭 이야기를 마치고 받는 꾸미기 망치로 할 수 있어요!');
    return;
  }
  if (state.cottageBuild.upgraded) {
    enterOrExitHouse('indoor');
    return;
  }
  if (!state.devMode && (state.inventory.crafted_plank || 0) < 2) {
    showToast('집을 다듬으려면 산호 나무판 두 개가 필요해요! (조개 목공 작업대)');
    return;
  }
  selectQuickTool('hammer', true);
  const sitePos = new THREE.Vector3(STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z), STARTER_CABIN_POS.z);
  player.facingYaw = Math.atan2(sitePos.x - player.pos.x, sitePos.z - player.pos.z);
  triggerPlayerAction('hammer_build', 0.80);
  spawnSoilParticles(sitePos);

  if (!state.devMode) {
    state.inventory.crafted_plank = Math.max(0, (state.inventory.crafted_plank || 0) - 2);
  }

  state.cottageBuild.progress = Math.min(100, (state.cottageBuild.progress || 0) + 25);
  if (state.cottageBuild.progress >= 100) {
    state.cottageBuild.stage = 4;
    state.cottageBuild.upgraded = true;
    state.builtNewCottage = true;
    spawnGoldCoinParticles(sitePos);
    systems.grantNatureExp(65, '🐚 완공 축포! 소라 산호 아틀리에가 완성되었어요!');
  }

  rebuildWorld();
  if (cabinHouseMesh) triggerJellyPlacementBounce(cabinHouseMesh, sitePos);
  checkAndTriggerQuestUnlocks();
  updateHUD();
  saveState();
}

function infuseHouseWithMineral(mineralId) {
  if (state.visitingVillageId) return;
  const ed = RARE_MINERAL_EDITIONS.find((e) => e.mineralId === mineralId);
  if (!ed) return;
  if (!state.devMode && (state.inventory[mineralId] || 0) < 1) {
    showToast(`🔮 먼저 [연금술 세공 작업대]에서 ${ed.icon}[${ed.mineralName}]을(를) 세공해 주세요!`);
    return;
  }
  if (!state.devMode) state.inventory[mineralId]--;
  state.cottageBuild.infusedMineral = ed.editionId;
  state.cottageBuild.upgraded = true;
  state.cottageBuild.progress = 100;
  if (ed.editionId === 'crystal_palace_2f') {
    state.stageId = 3;
  }
  const sitePos = new THREE.Vector3(STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z), STARTER_CABIN_POS.z);
  spawnCrystalMineShatterVFX(sitePos, ed.badgeColor);
  rebuildWorld();
  if (cabinHouseMesh) triggerJellyPlacementBounce(cabinHouseMesh, sitePos);
  systems.grantNatureExp(65, `${ed.icon} 내 소라 하우스가 【${ed.editionName}】으로 진화했어요!`);
  checkAndTriggerQuestUnlocks();
  updateHUD();
  saveState();
}

function enterOrExitHouse(targetZone) {
  if (state.visitingVillageId && targetZone === 'indoor') {
    showToast('이웃 왕국에서는 야외 산호 정원과 세계수를 감상해 보세요!');
    return;
  }
  if (targetZone === 'planet' && (state.currentZone === 'sky_island' || state.currentZone === 'abyss_trench')) {
    warpToExpeditionZone('planet');
    return;
  }
  closeAllExclusiveDrawers();
  state.currentZone = targetZone;
  if (targetZone === 'planet') {
    const sx = STARTER_CABIN_POS.x;
    const sz = STARTER_CABIN_POS.z + 4.2;
    player.pos.set(sx, getTerrainHeightWorld(sx, sz), sz);
  }
  rebuildWorld();
  refreshAvatarVisuals();
  applyAtmosphere();
  ambientAudio.setZoneBiome('aquaria');
  updateHUD();
  saveState();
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

  closeAllExclusiveDrawers();
  state.visitingVillageId = vil.id;
  state.currentZone = 'planet';
  state.terrain = createDefaultOpenFieldTerrain();
  state.plantedTrees = createStarterTrees();

  player.pos.set(0, getTerrainHeightWorld(0, 7.2), 7.2);
  player.facingYaw = Math.PI;
  rebuildWorld();
  refreshAvatarVisuals();
  applyAtmosphere();
  updateHUD();
  showToast(`🌐 ${vil.ownerName}님의 「${vil.villageName}」 도착!`);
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
  refreshAvatarVisuals();
  applyAtmosphere();
  updateHUD();
  showToast('🌺 내 심해 산호 왕국 「아쿠아리아」로 돌아왔어요!');
}

// ==================== STEP 1, STEP 2.1, 2.3 & STEP 5: 산호 나무 흔들기 · 어종 등급별 반항 텐션 낚시 · 중복 득템 차단 + 35~85초 탄성 리스폰 ====================
function harvestTreeEntity(tree, forceShakeOnly = false) {
  if (!tree || state.visitingVillageId) return;
  const now = performance.now();
  if (now - lastPickupMs < 480) return;
  lastPickupMs = now;
  const origin = new THREE.Vector3(tree.x, tree.baseY, tree.z);
  const fKind = tree.mesh?.userData?.fruitKind || tree.fruitKind || (tree.variant === 'sunlit_gold' ? 'mango' : 'apple');
  const isGold = fKind === 'mango' || tree.variant === 'sunlit_gold';

  // 그루터기 재성장 대기 중인 나무는 수확·벌목 불가
  if (tree.isStump) {
    showToast(`🌱 그루터기에서 새 나무가 자라나는 중이에요... (${formatCooldownKorean(tree.stumpRemaining || 85)})`);
    return;
  }

  // 1) 다층 과일나무 흔들기: 기운 -8 소모 -> 나무 1그루당 엄격하게 딱 1개만 열매 획득 -> 즉시 3D 열매 비가시화 & 75초 쿨타임 진입!
  const wantsAxeChop = !forceShakeOnly && state.activeTool === 'axe' && isToolUnlocked('axe');
  if (!wantsAxeChop) {
    player.facingYaw = Math.atan2(tree.x - player.pos.x, tree.z - player.pos.z);

    if (tree.isOrnamental) {
      tree.shakeTimer = 0.36;
      tree.shakeDir = Math.random() < 0.5 ? 1 : -1;
      triggerPlayerAction('hand_wave', 0.48);
      spawnCoralLeafAndBubbleStormVFX(origin, tree.variant === 'golden_autumn' || tree.variant === 'yellow_blossom');
      showToast('🍃 살랑살랑 나뭇잎이 춤추어요! (과일은 망고·사과·복숭아 나무에서 수확할 수 있어요)');
      return;
    }

    if (!tree.hasFruit) {
      tree.shakeTimer = 0.34;
      tree.shakeDir = Math.random() < 0.5 ? 1 : -1;
      triggerPlayerAction('hand_wave', 0.45);
      showToast(`🌱 새 열매가 맺히는 중이에요... (${formatCooldownKorean(tree.respawnRemaining || HARVEST_RESPAWN_SECONDS.tree_fruit)})`);
      return;
    }

    // STEP 1.2 & 1.3 (v43): 기운 -8 체크! 부족 시 꼬르륵 탈진 모션 & 원터치 간식 퀵 트레이 팝업!
    if (staminaCtrl && !staminaCtrl.tryConsumeEnergy(ENERGY_COSTS.TREE_SHAKE, '과일나무 흔들기')) {
      return;
    }

    // 열매 1개 수확 & 즉시 빈 나무(Depleted) 상태 전환!
    tree.hasFruit = false;
    tree.fruitCount = 0;
    tree.respawnRemaining = HARVEST_RESPAWN_SECONDS.tree_fruit;
    resourceNodeMgr?.markHarvested(`fruit:${tree.id}`, 'tree_fruit');
    (tree.mesh?.userData?.fruitMeshes || []).forEach((f) => {
      f.visible = false;
    });

    const fruitSpec = fKind === 'mango'
      ? { itemId: 'fruit_golden_mango', glbKey: 'fruit_golden_mango', icon: '🥭', name: '황금 망고', hex: '#FFB703' }
      : fKind === 'peach'
        ? { itemId: 'fruit_coral_peach', glbKey: 'fruit_coral_peach', icon: '🍑', name: '코랄 복숭아', hex: '#FF758F' }
        : { itemId: 'fruit_ruby_apple', glbKey: 'fruit_ruby_apple', icon: '🍎', name: '루비 사과', hex: '#E63946' };

    triggerPlayerAction('pickup_celebrate', 0.72);
    tree.shakeTimer = 0.72;
    tree.shakeDir = Math.random() < 0.5 ? 1 : -1;
    spawnCoralLeafAndBubbleStormVFX(origin, isGold);

    const dropGlb = instantiateGLB(fruitSpec.glbKey, 1.22) || instantiateGLB('item_star_berry', 1.15);
    if (dropGlb) {
      const fDrop = dropGlb.wrapper;
      fDrop.position.set(origin.x, origin.y + 1.85, origin.z + 0.35);
      scene.add(fDrop);
      poppingDrops.push({
        mesh: fDrop,
        vx: (player.pos.x - origin.x) * 0.65,
        vy: 3.1,
        vz: (player.pos.z - origin.z) * 0.65,
        gravity: 5.6,
        age: 0,
        maxAge: 0.92
      });
    } else {
      spawnBuoyantPoppingDrop(origin, fruitSpec.hex, false);
    }

    const fruitRoll = hyperAddictionEngine?.evaluateHarvestDopamineRoll?.(fruitSpec.name, origin) || { extraQty: 0 };
    systems.addInv(fruitSpec.itemId, 1 + (fruitRoll.extraQty || 0));
    systems.grantNatureExp(16, '');
    farmGardenNav?.triggerLootShowcase(origin, fruitSpec.icon, fruitSpec.name, 1 + (fruitRoll.extraQty || 0), fruitSpec.hex, fruitRoll.isGolden);
    storyNpcCtrl?.onTreeFruitHarvested();
    checkAndTriggerQuestUnlocks();
    tickPrompt();
    return;
  }

  // 2) 도끼 벌목: 기운 -10 소모 -> 1회 통나무 딱 1개 획득 -> 그루터기 상태로 전환 후 85초 뒤 새 나무 재생성!
  if (staminaCtrl && !staminaCtrl.tryConsumeEnergy(ENERGY_COSTS.HEAVY_CHOP_MINE, '나무 벌목')) {
    return;
  }
  selectQuickTool('axe', true);
  deductActionOxygen();
  player.facingYaw = Math.atan2(tree.x - player.pos.x, tree.z - player.pos.z);
  triggerPlayerAction('axe_chop', 0.80);

  tree.isStump = true;
  tree.stumpRemaining = HARVEST_RESPAWN_SECONDS.tree_stump;
  tree.hasFruit = false;
  tree.fruitCount = 0;
  tree.respawnRemaining = 0;
  resourceNodeMgr?.markHarvested(`stump:${tree.id}`, 'tree_stump');
  if (tree.mesh?.userData?.treeBodyGroup) tree.mesh.userData.treeBodyGroup.visible = false;
  if (tree.mesh?.userData?.stumpGroup) tree.mesh.userData.stumpGroup.visible = true;
  (tree.mesh?.userData?.fruitMeshes || []).forEach((f) => { f.visible = false; });

  spawnCoralLeafAndBubbleStormVFX(origin, isGold);
  spawnBuoyantPoppingDrop(origin, '#2E8B7E', true);

  systems.addInv('wood', 1);
  state.gatherStats.trees = (state.gatherStats.trees || 0) + 1;
  systems.grantNatureExp(18, '');
  farmGardenNav?.triggerLootShowcase(origin, '🪵', '해초 통나무', 1, '#52B788', false);
  checkAndTriggerQuestUnlocks();
  tickPrompt();
}

function startHoldTensionFishing(fishTargetMesh) {
  if (!isToolUnlocked('rod')) {
    showToast('바다 낚시는 초롱 산호 묘목이 자라면 선물로 받는 바다 낚싯대가 필요해요!');
    return;
  }
  closeAllExclusiveDrawers();
  selectQuickTool('rod', true);
  player.facingYaw = Math.atan2(fishTargetMesh.position.x - player.pos.x, fishTargetMesh.position.z - player.pos.z);

  // 어종 등급(일반 어종 / 희귀 발광어 / 전설 심해어) 롤링!
  const isAbyss = state.currentZone === 'abyss_trench';
  const r = Math.random();
  let grade = 'common';
  let fishId = 'fish_cloud_carp';
  if (isAbyss) {
    if (r < 0.52) { grade = 'legendary'; fishId = 'fish_abyss_lantern'; }
    else if (r < 0.85) { grade = 'rare'; fishId = 'fish_star_koi'; }
    else { grade = 'common'; fishId = 'fish_udon_puffer'; }
  } else {
    if (r < 0.14) { grade = 'legendary'; fishId = 'fish_abyss_lantern'; }
    else if (r < 0.48) { grade = 'rare'; fishId = r < 0.31 ? 'fish_coral_clown' : 'fish_star_koi'; }
    else { grade = 'common'; fishId = r < 0.74 ? 'fish_cloud_carp' : 'fish_udon_puffer'; }
  }

  fishingMiniGame.active = true;
  fishingMiniGame.holding = false;
  fishingMiniGame.tension = 24;
  fishingMiniGame.fishGrade = grade;
  fishingMiniGame.fishId = fishId;
  fishingMiniGame.surgePhase = 0;
  fishingMiniGame.isSurging = false;
  fishingMiniGame.targetFishMesh = fishTargetMesh;

  const gradeBanner = document.getElementById('pp-fish-grade-banner');
  if (gradeBanner) {
    const gradeLabel = grade === 'legendary'
      ? '👑 [전설 심해어 입질!] 역류 파동을 견디며 타이밍 맞춰 꾹 당기세요!'
      : grade === 'rare'
        ? '✨ [희귀 발광어 입질!] 반항 파동에 맞춰 꾹 길게 당겨 올리세요!'
        : '🐟 [일반 어종 입질!] 잘하셨어요! 꾹 길게 눌러서 심해어를 낚아 올려 보세요!';
    gradeBanner.textContent = gradeLabel;
  }

  spawnShockwaveRing(fishTargetMesh.position, '#90F1EF', 0.25, 1.8, 0.65, 0.08);
  document.getElementById('pp-fish-tension-hud')?.classList.remove('hidden');
}

function completeHoldTensionFishingCatch() {
  const target = fishingMiniGame.targetFishMesh;
  const pick = fishingMiniGame.fishId || 'fish_cloud_carp';
  const grade = fishingMiniGame.fishGrade || 'common';
  fishingMiniGame.active = false;
  fishingMiniGame.holding = false;
  document.getElementById('pp-fish-tension-hud')?.classList.add('hidden');
  triggerPlayerAction('rod_fish', 0.95);

  const meta = systems.getMatMeta(pick);
  systems.addInv(pick, 1);
  state.gatherStats.fish = (state.gatherStats.fish || 0) + 1;

  const fxPos = target ? target.position.clone() : player.pos.clone();
  const caughtOutsideDome = state.currentZone === 'planet' && Math.hypot(fxPos.x, fxPos.z) > CRYSTAL_DOME_RADIUS - 1.0;
  spawnWaterTornadoVFX(fxPos);
  const dropKey = grade === 'legendary' ? 'fish_manta_vivid' : 'fish_clown_tropical';
  const glbF = instantiateGLB(dropKey, grade === 'legendary' ? 1.35 : 1.15) || instantiateGLB('fish', 1.2);
  if (glbF) {
    const fDrop = glbF.wrapper;
    fDrop.position.set(fxPos.x, fxPos.y + 0.4, fxPos.z);
    scene.add(fDrop);
    poppingDrops.push({
      mesh: fDrop,
      vx: (player.pos.x - fxPos.x) * 0.78,
      vy: 3.8,
      vz: (player.pos.z - fxPos.z) * 0.78,
      gravity: 5.2,
      age: 0,
      maxAge: 1.05
    });
  }
  const gradeTag = grade === 'legendary' ? '👑 전설 월척!' : grade === 'rare' ? '✨ 희귀 열대어!' : '🎣 심해 포획 성공!';
  const fishLuka = grade === 'legendary' ? 12 : grade === 'rare' ? 5 : 2;
  state.lukaEnergy = (state.lukaEnergy || 0) + fishLuka;
  systems.grantNatureExp(grade === 'legendary' ? 52 : grade === 'rare' ? 36 : 24, '');
  farmGardenNav?.triggerLootShowcase(player.pos, meta.icon || '🐠', meta.name, 1, grade === 'legendary' ? '#FFE66D' : '#FF9F1C', grade !== 'common');
  petitFeatures?.triggerTrophyCloseup(`${gradeTag} [${meta.name}]을(를) 낚아 올렸어요!`, caughtOutsideDome ? '🤿 돔 밖 심해 산호초 월척!' : '✨ 바다 도감 해금!');
  if (caughtOutsideDome) {
    storyNpcCtrl?.onOutsideDomeFishCaught?.(meta.name);
  }
  checkAndTriggerQuestUnlocks();
}

function harvestSinglePlot(plot) {
  if (staminaCtrl && !staminaCtrl.tryConsumeEnergy(ENERGY_COSTS.FARM_WORK, '온실 작물 수확')) {
    return;
  }
  const cfg = CROPS_CATALOG.find((c) => c.id === plot.cropId) || CROPS_CATALOG[0];
  player.facingYaw = Math.atan2(plot.x - player.pos.x, plot.z - player.pos.z);
  triggerPlayerAction('pickup_celebrate', 0.90);

  const plotPos = new THREE.Vector3(plot.x, getTerrainHeightWorld(plot.x, plot.z) + 0.3, plot.z);
  const cropRoll = hyperAddictionEngine?.evaluateHarvestDopamineRoll?.(cfg.matureName || cfg.name, plotPos) || { extraQty: 0 };
  systems.addInv(cfg.id, 1 + (cropRoll.extraQty || 0));
  state.gatherStats.crops = (state.gatherStats.crops || 0) + 1;

  spawnBurst(plotPos, '#48CAE4', 18);
  spawnShockwaveRing(plotPos, '#90F1EF', 0.3, 2.2, 0.68, 0.08);
  farmGardenNav?.trigger3DHarvestVFX('crop', plotPos, { colorHex: cfg.color || '#EF476F' });
  farmGardenNav?.triggerLootShowcase(plotPos, cfg.icon || '🍓', cfg.matureName || cfg.name, 1 + (cropRoll.extraQty || 0), cfg.color || '#EF476F', cropRoll.isGolden);

  plot.cropId = null;
  plot.watered = false;
  plot.stage = 0;
  plot.growTimer = 0;
  mountCropPlot(plot);

  state.lukaEnergy = (state.lukaEnergy || 0) + 3;
  systems.grantNatureExp(26, '');
  storyNpcCtrl?.onFarmCropHarvested();
  checkAndTriggerQuestUnlocks();
}

// 맨손 시작 상태에서도 해류 물가에서 원수를 뜰 수 있음! (STEP 1: 플로팅 + 3D 중앙 쇼케이스!)
function scoopSeawaterAtBeach(targetPos) {
  if (state.visitingVillageId) return;
  if (isToolUnlocked('watering')) selectQuickTool('watering', true);
  else selectQuickTool('hand', true);

  player.facingYaw = Math.atan2(targetPos.x - player.pos.x, targetPos.z - player.pos.z);
  triggerPlayerAction('seawater_scoop', 0.88);
  spawnSeawaterScoopVFX(targetPos);

  systems.addInv('brine_water', 1);
  state.gatherStats.brine = (state.gatherStats.brine || 0) + 1;
  systems.grantNatureExp(12, '');
  farmGardenNav?.triggerLootShowcase(targetPos, '💧', '맑은 바닷물', 1, '#48CAE4', false);
  checkAndTriggerQuestUnlocks();
}

function collectResourceNode(node, idx) {
  if (state.visitingVillageId) return;
  // STEP 1.3: 한 자리 중복 득템 100% 차단 (500ms 디바운스 + isCollected 즉시 잠금!)
  if (!node || node.isCollected || !node.mesh || !node.mesh.visible) return;
  const now = performance.now();
  if (now - lastPickupMs < 480) return;
  lastPickupMs = now;

  const skyRares = ['solar_amber_crystal', 'windbird_golden_feather', 'solar_devil_fruit'];
  const abyssRares = ['kraken_black_pearl', 'leviathan_glow_scale', 'abyss_magma_crystal'];

  // 곡괭이 미해금 광맥이면 노드를 잠그지 않고 안내 후 반환
  if (node.kind === 'mineral_vein') {
    const oreIdCheck = node.mineralType || 'raw_star_ore';
    const isExpRare = skyRares.includes(oreIdCheck) || abyssRares.includes(oreIdCheck);
    if (!isExpRare && !isToolUnlocked('pickaxe')) {
      showToast('보석 바위는 첫 온실 텃밭 이야기를 마치고 받는 진주 곡괭이로 캘 수 있어요!');
      return;
    }
  }

  // STEP 1.2 (v43): 광석 채광은 기운 -10 소모! (부족 시 노드를 고갈시키지 않고 꼬르륵 탈진 모션 & 간식 트레이 팝업!)
  if ((node.kind === 'mineral_vein' || node.kind === 'outside_rare') && staminaCtrl) {
    if (!staminaCtrl.tryConsumeEnergy(ENERGY_COSTS.HEAVY_CHOP_MINE, '광석 채광')) {
      return;
    }
  }

  // 0.001초 동기 잠금 & 메쉬 즉시 비가시화 (연타 중복 채집 물리적 불가능!)
  node.isCollected = true;
  node.mesh.visible = false;
  const nodePos = node.mesh.position.clone();
  player.facingYaw = Math.atan2(node.x - player.pos.x, node.z - player.pos.z);

  if (node.kind === 'seawater_scoop') {
    scoopSeawaterAtBeach(nodePos);
  } else if (node.kind === 'mineral_vein' || node.kind === 'outside_rare') {
    const oreId = node.mineralType || 'raw_star_ore';
    const isExpeditionRare = skyRares.includes(oreId) || abyssRares.includes(oreId) || node.kind === 'outside_rare';

    deductActionOxygen();
    if (isToolUnlocked('pickaxe')) {
      selectQuickTool('pickaxe', true);
      triggerPlayerAction('pickaxe_mine', 0.82);
    } else {
      selectQuickTool('hand', true);
      triggerPlayerAction('pickup_celebrate', 0.82);
    }

    const meta = systems.getMatMeta(oreId);
    const luckMult = aquariaSocialEngine?.getActiveGatherLuckMultiplier?.() || 1.0;
    const bonusQty = (luckMult > 1.0 && Math.random() < (luckMult - 1.0)) ? 1 : 0;
    systems.addInv(oreId, 1 + bonusQty);
    state.gatherStats.minerals = (state.gatherStats.minerals || 0) + 1;
    // 암석 채굴 시 심해 암모나이트 화석 / 고대 진주 유물 발굴 찬스!
    if (Math.random() < (luckMult > 1.0 ? 0.35 : 0.20)) {
      const relicId = Math.random() < 0.62 ? 'fossil_ammonite' : 'relic_ancient_pearl';
      systems.addInv(relicId, 1);
      showToast(`암석 속에서 [${relicId === 'fossil_ammonite' ? '심해 암모나이트 화석' : '고대 진주 성배 유물'}]을 발굴했어요! 아쿠아 수족관에 기증해 보세요!`);
    }

    if (skyRares.includes(oreId)) {
      state.gatherStats.skyIslandGathered = (state.gatherStats.skyIslandGathered || 0) + 1;
      systems.grantNatureExp(42, '');
    } else if (abyssRares.includes(oreId)) {
      state.gatherStats.abyssGathered = (state.gatherStats.abyssGathered || 0) + 1;
      systems.grantNatureExp(52, '');
    } else {
      systems.grantNatureExp(24, '');
    }
    spawnCrystalMineShatterVFX(nodePos, meta.hex);
    farmGardenNav?.trigger3DHarvestVFX('mine', nodePos, { colorHex: meta.hex });
    farmGardenNav?.triggerLootShowcase(nodePos, meta.icon || '💎', meta.name, 1, meta.hex || '#FFE66D', isExpeditionRare);
  } else if (node.kind === 'sand_spot') {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.78);
    systems.addInv('fine_sand', 1);
    state.gatherStats.sand = (state.gatherStats.sand || 0) + 1;
    spawnBurst(nodePos, '#F4D35E', 14);
    systems.grantNatureExp(10, '');
    farmGardenNav?.triggerLootShowcase(nodePos, '🏖️', '고운 모래', 1, '#F4D35E', false);
  } else if (node.kind === 'shell_spot') {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.78);
    systems.addInv('star_shell', 1);
    state.gatherStats.sand = (state.gatherStats.sand || 0) + 1;
    spawnBurst(nodePos, '#FF9F9B', 14);
    systems.grantNatureExp(12, '');
    farmGardenNav?.triggerLootShowcase(nodePos, '🐚', '무지개 조개', 1, '#FF9F9B', false);
  } else if (node.kind === 'seaweed_spot') {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.78);
    systems.addInv('seaweed', 1);
    spawnBurst(nodePos, '#38A395', 14);
    systems.grantNatureExp(11, '');
    farmGardenNav?.triggerLootShowcase(nodePos, '🌿', '푸른 해조', 1, '#38A395', false);
  } else if (node.kind === 'wildflower_spot') {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.78);
    systems.addInv('wildflower', 1);
    state.gatherStats.wildflowers = (state.gatherStats.wildflowers || 0) + 1;
    spawnBurst(nodePos, '#90F1EF', 14);
    farmGardenNav?.trigger3DHarvestVFX('petal', nodePos, { colorHex: '#90F1EF', emiHex: '#FF8FA3' });
    systems.grantNatureExp(10, '');
    farmGardenNav?.triggerLootShowcase(nodePos, '🌸', '말미잘 꽃', 1, '#90F1EF', false);
  } else {
    selectQuickTool('hand', true);
    triggerPlayerAction('pickup_celebrate', 0.78);
    systems.addInv('twig', 1);
    state.gatherStats.twigs = (state.gatherStats.twigs || 0) + 1;
    spawnBurst(nodePos, '#FF8FA3', 14);
    systems.grantNatureExp(10, '');
    farmGardenNav?.triggerLootShowcase(nodePos, '🌺', '산호 가지', 1, '#FF8FA3', false);
  }

  // ==================== STEP 1.2 (v35): 1회 1수확 즉시 고갈 + 정확한 리스폰 쿨타임(45초 / 60초 / 110초) + LocalStorage 영구 기록 ====================
  const respawnZone = state.currentZone;
  const delaySec = HARVEST_RESPAWN_SECONDS[node.kind] || 60;
  resourceNodeMgr?.markHarvested(`${respawnZone}:${node.id}`, delaySec);

  let depletedRockMesh = null;
  if ((node.kind === 'mineral_vein' || node.kind === 'outside_rare') && worldGroup) {
    const rockGrp = new THREE.Group();
    const rockMat = new THREE.MeshStandardMaterial({ color: '#64748B', roughness: 0.88, metalness: 0.08 });
    const r1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), rockMat);
    r1.scale.set(1.2, 0.55, 1.1);
    r1.position.y = 0.18;
    const r2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), rockMat);
    r2.position.set(0.32, 0.12, 0.18);
    rockGrp.add(r1, r2);
    rockGrp.position.copy(nodePos);
    worldGroup.add(rockGrp);
    depletedRockMesh = rockGrp;
  }

  worldGroup.remove(node.mesh);
  disposeObject3DTree(node.mesh);
  const snap = { ...node, mesh: null, isCollected: false };
  const liveIdx = resourceNodes.indexOf(node);
  if (liveIdx >= 0) resourceNodes.splice(liveIdx, 1);
  else if (typeof idx === 'number' && idx >= 0 && idx < resourceNodes.length) resourceNodes.splice(idx, 1);
  pendingRespawns.push({
    zone: respawnZone,
    id: snap.id,
    snap,
    depletedRockMesh,
    remainingSec: delaySec
  });

  checkAndTriggerQuestUnlocks();
}

function getAimedObject(maxDist = 11.5) {
  if (!worldGroup) return null;
  raycaster.setFromCamera(pointerNdc, camera);
  const hits = raycaster.intersectObjects(worldGroup.children, true);
  for (const h of hits) {
    if (h.distance > maxDist) break;
    let cur = h.object;
    while (cur && cur !== worldGroup) {
      if (cur.userData?.placedUid || cur.userData?.interactKind || cur.userData?.socialInteract) return cur;
      cur = cur.parent;
    }
  }
  return null;
}

function handleContextInteraction(explicitTarget = null) {
  ambientAudio.startIfAllowed();
  if (aquariaSocialEngine?.isSocialMinigameOrCutsceneActive?.()) {
    return;
  }
  if (state.currentZone === 'deep_sea_reef') {
    deepSeaCtrl?.fireDeepSeaWeapon();
    return;
  }
  if (staminaCtrl?.isResting?.()) {
    staminaCtrl.stopFurnitureRest(false);
    return;
  }
  if (cocoCloseupActive) {
    closeCocoPrologueDialog();
    return;
  }
  if (!explicitTarget) tickPrompt();
  const nearSocial = aquariaSocialEngine?.findNearestSocialInteractable?.(player.pos);
  const target = explicitTarget || currentTargetInfo?.mesh || nearSocial || getAimedObject(10.0);
  if (target?.userData?.socialInteract && aquariaSocialEngine?.handleSocialInteractable?.(target)) {
    return;
  }
  if (!target) {
    if (state.activeTool === 'hammer' && state.currentZone === 'planet') {
      mapDecoratorCtrl?.enterMapDecorator();
    } else if (state.activeTool === 'hammer' && isToolUnlocked('hammer')) {
      toggleBuilderMode(true);
    } else {
      // STEP 3 (v35): 빈 공간에서 [맨손] 클릭 시 머리 위 보라색 원 생성 0%! 가볍고 귀여운 손인사(hand_wave) 제스처만 재생!
      triggerPlayerAction('hand_wave', 0.52);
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
      mountPlacedEntry(entry, true);
      showToast(entry.buildProgress >= 100 ? `🐚 '${cat.name}' 완공!` : `🔨 '${cat.name}' 공사 (${entry.buildProgress}%)`);
      saveState();
      return;
    }
    if (cat.interactType === 'enter_house') { enterOrExitHouse('indoor'); return; }
    if (cat.interactType === 'wardrobe') { openDressupStudio(); return; }
    if (cat.interactType === 'bed_rest' || isBedFurnitureId(cat.id)) {
      staminaCtrl?.startFurnitureRest({ mode: 'bed', furnitureName: cat.name, furniturePos: target.position });
      return;
    }
    if (cat.interactType === 'chair_rest' || cat.interactType === 'sit' || isRestFurnitureId(cat.id)) {
      staminaCtrl?.startFurnitureRest({ mode: 'chair', furnitureName: cat.name, furniturePos: target.position });
      return;
    }
    if (cat.interactType === 'abyss_throne') {
      summonGoldenAbyssWhale();
      spawnBurst(target.position, '#FFD166', 24);
      return;
    }
    if (cat.interactType === 'solar_fountain') {
      spawnWaterTornadoVFX(target.position);
      showToast('☀️ 태양광 오로라 분수대가 무지개 햇살을 비추며 주변 온실 작물 성장을 2배 가속합니다!');
      return;
    }
    spawnBurst(target.position, '#90F1EF', 14);
    showToast(`✨ ${cat.interactLabel}`);
    return;
  }

  const kind = currentTargetInfo?.mesh === target && currentTargetInfo?.kind
    ? currentTargetInfo.kind
    : target.userData.interactKind;
  if (kind === 'subdome_greenhouse_door') {
    if (player.pos.x > SUBDOME_DOOR_POS.x) {
      farmGardenNav?.startAutoWalkTo(-79.5, -2.0, '서쪽 온실 농장 흙고랑', 1.6);
      showToast('🌱 자동 유리문을 통과해 온실 농장 흙고랑으로 걸어 들어가요!');
    } else {
      farmGardenNav?.startAutoWalkTo(-53.0, 0.0, '수족관 마을 광장', 1.6);
      showToast('🔮 유리문을 지나 수족관 마을 광장으로 나가요!');
    }
    return;
  }
  if (kind === 'northeast_deepsea_airlock' || kind === 'airlock_dive_gate' || kind === 'fish_spot') {
    deepSeaCtrl?.enterDeepSeaHuntingZone();
    return;
  }
  if (kind === 'village_cafe' || kind === 'cafe_hearth_cook') {
    staminaCtrl?.openCafeCookingModal();
    return;
  }
  if (kind === 'flower_garden_slot') {
    if (state.activeTool === 'watering' && staminaCtrl && !staminaCtrl.tryConsumeEnergy(ENERGY_COSTS.WATERING, '화원 물주기')) {
      return;
    }
    farmGardenNav?.interactGardenSlot(target.userData.slotId);
    return;
  }
  if (sagaStoryCtrl?.tryInteractSagaEntity?.(kind, target)) {
    return;
  }
  if (petitFeatures?.tryInteractFeatureObject(kind)) {
    return;
  }
  if (kind === 'air_geyser') {
    state.oxygenPct = Math.min(100, (state.oxygenPct ?? 100) + 65);
    spawnWaterTornadoVFX(target.position);
    updateHUD();
    showToast(`💧 [산소 간헐천]에서 신선한 공기방울을 호흡했습니다! (산소 ${Math.round(state.oxygenPct)}%)`);
  } else if (kind === 'geyser_portal') {
    warpToExpeditionZone('sky_island');
  } else if (kind === 'abyss_portal') {
    warpToExpeditionZone('abyss_trench');
  } else if (kind === 'return_aquaria') {
    warpToExpeditionZone('planet');
  } else if (kind === 'sea_shop') {
    systems.openSubAppModal('sea_shop');
  } else if (kind && kind.startsWith('npc_')) {
    const npcCfg = ABYSSAL_NPCS.find((n) => n.id === target.userData.npcId) || ABYSSAL_NPCS[0];
    if (npcCfg.isMerchant) {
      systems.openSubAppModal('sea_shop');
    } else {
      openCocoPrologueDialog(`💧 ${npcCfg.title} · ${npcCfg.name}`, `"${npcCfg.line}"`);
    }
  } else if (kind === 'coco_guide') {
    openCocoPrologueDialog();
  } else if (kind === 'station_purifier' || kind === 'station_compost' || kind === 'station_workbench') {
    systems.openSubAppModal(kind);
  } else if (kind === 'seawater_scoop') {
    const sIdx = resourceNodes.findIndex((n) => n.kind === 'seawater_scoop' && !n.isCollected && n.mesh?.visible && (n.mesh === target || Math.hypot(n.x - player.pos.x, n.z - player.pos.z) < 4.5));
    if (sIdx >= 0) {
      collectResourceNode(resourceNodes[sIdx], sIdx);
    }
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
        petitFeatures?.startTreeGrowthCutscene(1);
      } else {
        petitFeatures?.openTreeTimelineModal();
      }
    } else if (isToolUnlocked('watering') && state.activeTool === 'watering' && ((state.wateringCanCharges || 0) > 0 || (state.inventory.pure_water || 0) > 0 || state.devMode) && !state.visitingVillageId) {
      if (staminaCtrl && !staminaCtrl.tryConsumeEnergy(ENERGY_COSTS.WATERING, '세계수 물주기')) {
        return;
      }
      if (systems.waterWishTree()) {
        triggerPlayerAction('water_pour', 0.92);
        spawnVolumetricWaterPourVFX(player.pos, wtPos);
        storyNpcCtrl?.onWorldTreeWateredOrGrown();
        petitFeatures?.startTreeGrowthCutscene(Math.max(1, (state.worldTree?.level || 1) + 1));
      }
    } else {
      petitFeatures?.openTreeTimelineModal();
    }
  } else if (kind === 'tree_spot') {
    const tr = treeEntities.find((t) => t.id === target.userData.treeId);
    if (tr) {
      farmGardenNav?.trigger3DHarvestVFX('tree', target.position);
      harvestTreeEntity(tr);
    }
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
        showToast('텃밭 일구기는 초롱 산호 묘목이 자라면 선물로 받는 조개 모종삽이 필요해요!');
        return;
      }
      if (staminaCtrl && !staminaCtrl.tryConsumeEnergy(ENERGY_COSTS.FARM_WORK, '흙고랑 일구기')) {
        return;
      }
      selectQuickTool('shovel', true);
      triggerPlayerAction('shovel_dig', 0.82);
      spawnSoilParticles(plotPos);
      plot.tilled = true;
      systems.addInv('terracotta', 1);
      mountCropPlot(plot);
      showToast('🚜 1단계 비옥한 흙고랑 일구기 완료! 이제 2단계 씨앗을 심어 보세요.');
    } else if (!plot.cropId) {
      if (!isToolUnlocked('seed_bag')) {
        showToast('🔒 씨앗 심기는 🌱 씨앗 주머니 해금 후 가능해요!');
        return;
      }
      const chosenCfg = CROPS_CATALOG.find((c) => c.id === state.selectedSeedId) || CROPS_CATALOG[0];

      // STEP 2.1 소프트락 방지: 0 G 이고 심어둔 다른 작물도 없을 때 해달 포포가 종잣돈 모종 1회 무상 지원!
      const anyPlanted = state.cropPlots.some((cp) => Boolean(cp.cropId));
      const hasHarvestInBag = CROPS_CATALOG.some((c) => (state.inventory[c.id] || 0) > 0);
      let freeStarterSeed = false;
      if (!state.devMode && chosenCfg.seedCost > 0) {
        if (state.coins < chosenCfg.seedCost) {
          if (!anyPlanted && !hasHarvestInBag) {
            freeStarterSeed = true;
          } else {
            showToast(`💰 씨앗 비용 ${chosenCfg.seedCost} G가 필요해요! 해변 조개나 과일을 채집해 판매해 보세요!`);
            return;
          }
        }
      }
      if (staminaCtrl && !staminaCtrl.tryConsumeEnergy(ENERGY_COSTS.FARM_WORK, '온실 씨앗 심기')) {
        return;
      }
      if (!state.devMode && chosenCfg.seedCost > 0 && !freeStarterSeed) {
        state.coins -= chosenCfg.seedCost;
      } else if (freeStarterSeed) {
        showToast('🐚 골드가 부족해 해달 포포가 종잣돈 마련용 [루비 산호 딸기 씨앗]을 무상 지원해 주었어요!');
      }

      selectQuickTool('seed_bag', true);
      triggerPlayerAction('seed_scatter', 0.82);
      spawnSeedArcParticles(player.pos, plotPos);
      plot.cropId = chosenCfg.id;
      plot.stage = 0;
      plot.watered = false;
      plot.growTimer = 0;
      mountCropPlot(plot);
      showToast(`🌱 2단계 [${chosenCfg.name}] 파종 완료! 3단계 소라 물뿌리개로 물을 주면 아기 새싹이 돋아나요!`);
    } else if (plot.stage >= 2) {
      selectQuickTool('hand', true);
      harvestSinglePlot(plot);
    } else {
      if (!isToolUnlocked('watering')) {
        showToast('💧 먼저 진주 해수 정제기에서 첫 생명수를 여과해 물뿌리개를 해금해 주세요!');
        return;
      }
      if (staminaCtrl && !staminaCtrl.tryConsumeEnergy(ENERGY_COSTS.WATERING, '온실 작물 물주기')) {
        return;
      }
      selectQuickTool('watering', true);
      if (!systems.consumePureWaterCharge()) {
        return;
      }
      triggerPlayerAction('water_pour', 0.92);
      spawnVolumetricWaterPourVFX(player.pos, plotPos);
      farmGardenNav?.trigger3DHarvestVFX('water', plotPos);
      plot.watered = true;
      const hasSolarFountain = state.planetPlaced.some((x) => x.catalogId === 'unique_solar_fountain');
      const rainCloudProc = hyperAddictionEngine?.hasRelic?.('relic_golden_harvest_cloud') && Math.random() < 0.50;
      if (hasSolarFountain || rainCloudProc) {
        plot.stage = 2;
        if (rainCloudProc) {
          systems.addInv('petal_golden_starlight', 1);
        }
      } else {
        plot.stage = 1;
        plot.growTimer = 0;
      }
      systems.addInv('dew_drop', 1);
      mountCropPlot(plot);
      showToast(hasSolarFountain
        ? `☀️ 태양광 오로라 분수대 축복(성장 2배!)으로 온실 열매가 즉시 탐스럽게 여물었어요!`
        : `💧 3단계 온실 물주기 완료! 아기 새싹이 무럭무럭 자라나 곧 열매를 맺어요! (물뿌리개 ${state.wateringCanCharges}/5)`);
    }
    updateHUD();
    saveState();
  } else if (kind === 'twig_spot' || kind === 'sand_spot' || kind === 'shell_spot' || kind === 'seaweed_spot' || kind === 'wildflower_spot' || kind === 'mineral_vein' || kind === 'outside_rare') {
    const idx = resourceNodes.findIndex((n) => n.id === target.userData.nodeId || n.mesh === target);
    if (idx !== -1) collectResourceNode(resourceNodes[idx], idx);
  } else if (kind === 'fish_spot' || kind === 'airlock_dive_gate' || kind === 'northeast_deepsea_airlock') {
    deepSeaCtrl?.enterDeepSeaHuntingZone();
  } else if (kind && kind.startsWith('living_npc_')) {
    const npcObj = (storyNpcCtrl?.getLivingNPCs?.() || []).find((n) => n.id === target.userData.npcId);
    if (npcObj) storyNpcCtrl.startLivingNpcConversation(npcObj);
  }
}

// ==================== 꾸미기 독 ====================
function toggleBuilderMode(forceVal) {
  if (state.visitingVillageId) {
    showToast('이웃 왕국 구경 중에는 편집할 수 없어요!');
    return;
  }
  if (state.currentZone === 'planet' && mapDecoratorCtrl) {
    const wantOpen = typeof forceVal === 'boolean' ? forceVal : !mapDecoratorCtrl.isActive();
    if (wantOpen) {
      closeAllExclusiveDrawers('map_decorator');
      mapDecoratorCtrl.enterMapDecorator();
    } else {
      mapDecoratorCtrl.exitMapDecorator();
    }
    syncJoystickOverlayVisibility();
    return;
  }
  if (state.currentZone === 'sky_island' || state.currentZone === 'abyss_trench') {
    showToast('원정 구역에서는 채집과 생존에 집중하고, 꾸미기는 내 아쿠아리아에서 진행해 보세요!');
    return;
  }
  const next = typeof forceVal === 'boolean' ? forceVal : !state.decorateMode;
  if (next && !isToolUnlocked('hammer')) {
    showToast('마을 꾸미기는 첫 해초 텃밭 이야기를 마치면 열려요! (상단 체험 버튼으로도 구경할 수 있어요)');
    return;
  }
  if (next) closeAllExclusiveDrawers('builder');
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
  syncJoystickOverlayVisibility();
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
      g.add(buildLushGiantTreeMesh('ghost', item.variant || 'deep_green'));
    }
    tintGhostGroup(g, '#48CAE4');
    ghostGroup = g;
    scene.add(ghostGroup);
  } else if (state.builderTab === 'structures') {
    const cat = FURNITURE_CATALOG.find((x) => x.id === state.selectedCatalogId) || FURNITURE_CATALOG[0];
    if (!cat) return;
    state.selectedCatalogId = cat.id;
    const g = buildFurnitureMesh(cat, null, 100);
    tintGhostGroup(g, '#48CAE4');
    ghostGroup = g;
    scene.add(ghostGroup);
  }
}

function renderBuilderDock() {
  const tabsEl = document.getElementById('pp-bd-tabs');
  const subEl = document.getElementById('pp-bd-subbar');
  const cardsEl = document.getElementById('pp-bd-cards');
  if (!tabsEl || !cardsEl || !subEl) return;

  const btabIconMap = { landscape: 'world_tree', terraform: 'shovel', trails: 'shell', structures: 'house' };
  tabsEl.innerHTML = BUILDER_TABS.map((t) => `
    <button type="button" class="pp-bd-tab ${state.builderTab === t.id ? 'active' : ''}" data-btab="${t.id}">
      ${render3DUIIcon(btabIconMap[t.id] || 'decorator', 18)} ${t.label}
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
    const landGlbMap = {
      plot_1x1: 'sprout',
      plot_3x3: 'shovel',
      tree_giant_oak: 'world_tree',
      tree_golden_ginkgo: 'tree_pine',
      bush_round_clump: 'subdome',
      pot_monstera: 'flower'
    };
    cardsEl.innerHTML = LANDSCAPE_CATALOG.map((it) => `
      <div class="pp-bd-card ${state.selectedLandscapeId === it.id ? 'selected' : ''}" data-land-id="${it.id}">
        <div style="font-size:13px;font-weight:900;display:flex;align-items:center;gap:5px;">${render3DUIIcon(landGlbMap[it.id] || 'world_tree', 20)} <span>${it.name}</span></div>
        <div style="font-size:11px;font-weight:900;color:#0077B6;display:flex;align-items:center;gap:4px;">${render3DUIIcon('coin', 14)} <span>${it.price} G</span></div>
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
    const ttoolGlbMap = { raise: 'shovel', lower: 'pickaxe', water: 'watering', waterfall: 'purifier' };
    cardsEl.innerHTML = TERRAFORM_TOOLS.map((t) => `
      <div class="pp-bd-card ${state.makerTool === t.id ? 'selected' : ''}" data-ttool="${t.id}">
        <div style="font-size:13px;font-weight:900;display:flex;align-items:center;gap:5px;">${render3DUIIcon(ttoolGlbMap[t.id] || 'shovel', 20)} <span>${t.name}</span></div>
        <div style="font-size:10.5px;color:#0077B6;font-weight:800;">무료</div>
      </div>
    `).join('');
    cardsEl.querySelectorAll('[data-ttool]').forEach((c) => {
      c.addEventListener('click', () => {
        state.makerTool = c.dataset.ttool;
        renderBuilderDock();
      });
    });
  } else if (state.builderTab === 'trails') {
    const trailGlbMap = { dirt_path: 'seed_bag', stone_path: 'shell', wood_deck: 'workbench', wood_bridge: 'house', erase_decal: 'sprout' };
    cardsEl.innerHTML = TRAIL_TILES.map((t) => `
      <div class="pp-bd-card ${state.selectedTrailId === t.id ? 'selected' : ''}" data-trail="${t.id}">
        <div style="font-size:13px;font-weight:900;display:flex;align-items:center;gap:5px;">${render3DUIIcon(trailGlbMap[t.id] || 'shell', 20)} <span>${t.name}</span></div>
        <div style="font-size:11px;font-weight:900;color:#9C6828;display:flex;align-items:center;gap:4px;">${t.cost > 0 ? `${render3DUIIcon('coin', 14)} <span>${t.cost} G</span>` : '복원'}</div>
      </div>
    `).join('');
    cardsEl.querySelectorAll('[data-trail]').forEach((c) => {
      c.addEventListener('click', () => {
        state.selectedTrailId = c.dataset.trail;
        renderBuilderDock();
      });
    });
  } else {
    const catGlbMap = { all: 'star_berry', unique: 'sun_amber', outdoor: 'shell', signature: 'bed', clutter: 'flower', wall_ceiling: 'house' };
    subEl.innerHTML = ITEM_CATEGORIES.map((cat) => `
      <button type="button" class="pp-btn ${state.selectedCategory === cat.id ? 'pp-btn-butter' : ''}" data-fcat="${cat.id}" style="padding:2px 8px;font-size:10.5px;">
        ${render3DUIIcon(catGlbMap[cat.id] || 'decorator', 15)} <span>${cat.label}</span>
      </button>
    `).join('') + `<span style="font-size:10.5px;color:#0077B6;margin-left:6px;">우클릭(X): 철거 · R: 회전</span>`;

    subEl.querySelectorAll('[data-fcat]').forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedCategory = b.dataset.fcat;
        renderBuilderDock();
      });
    });

    const list = FURNITURE_CATALOG.filter((f) => state.selectedCategory === 'all' || f.category === state.selectedCategory);
    cardsEl.innerHTML = list.map((it) => {
      const uniqueLocked = it.requiresUniqueUnlock && !state.devMode && !(state.craftedUniques || []).includes(it.id);
      return `
        <div class="pp-bd-card ${state.selectedCatalogId === it.id ? 'selected' : ''}" data-furn-id="${it.id}">
          <div style="font-size:12.5px;font-weight:900;display:flex;align-items:center;gap:5px;">${render3DUIIcon(it.glbKey || 'house', 20)} <span>${it.name}</span></div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:900;color:${uniqueLocked ? '#B91C1C' : '#0077B6'};">
            <span style="display:inline-flex;align-items:center;gap:3px;">${uniqueLocked ? '연금술 필요' : `${render3DUIIcon('coin', 13)} ${it.price} G`}</span>
            <span>${it.requires4StageBuild ? '4단계 건축' : '젤리배치'}</span>
          </div>
        </div>
      `;
    }).join('');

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
    Math.hypot(px, pz) < 3.6 ||
    Math.hypot(px - STARTER_CABIN_POS.x, pz - STARTER_CABIN_POS.z) < 4.2 ||
    Math.hypot(px - SEA_SHOP_POS.x, pz - SEA_SHOP_POS.z) < 4.0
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
      showToast('🌊 남쪽 해류 해안선은 자연 그대로 보존됩니다!');
      return;
    }
    if (Math.hypot(wp.x, wp.z) < 3.6 || Math.hypot(wp.x - STARTER_CABIN_POS.x, wp.z - STARTER_CABIN_POS.z) < 4.4 || Math.hypot(wp.x - SEA_SHOP_POS.x, wp.z - SEA_SHOP_POS.z) < 4.2) {
      showToast('🌺 중앙 산호 제단 · 소라 하우스 · 포포 마켓 지형은 보호됩니다!');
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
          showToast('💧 해류 물길 위에는 [🌉 해류 아치 다리]를 놓을 수 있어요!');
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
      showToast(`💰 골드가 부족해요 (${item.price} G 필요)`);
      return;
    }
    if (!state.devMode) state.coins -= item.price;
    const [px, py, pz] = currentSnapPose.pos;

    if (item.kind === 'farm_1x1') {
      const np = { id: `plot_${Date.now()}`, x: px, z: pz, tilled: true, cropId: null, watered: false, stage: 0 };
      state.cropPlots.push(np);
      mountCropPlot(np);
      triggerJellyPlacementBounce(cropMeshes.get(np.id), new THREE.Vector3(px, py, pz));
    } else if (item.kind === 'farm_3x3') {
      let idx = 0;
      for (const ox of [-2.6, 0, 2.6]) {
        for (const oz of [-2.6, 0, 2.6]) {
          const np = { id: `plot_${Date.now()}_${idx++}`, x: px + ox, z: pz + oz, tilled: true, cropId: null, watered: false, stage: 0 };
          state.cropPlots.push(np);
          mountCropPlot(np);
        }
      }
      spawnShockwaveRing(new THREE.Vector3(px, py, pz), '#90F1EF', 0.4, 3.6, 0.78, 0.12);
    } else {
      const nt = { id: `utree_${Date.now()}`, x: px, z: pz, variant: item.variant || 'deep_green' };
      state.plantedTrees.push(nt);
      rebuildWorld();
    }

    state.gatherStats.landscaped = (state.gatherStats.landscaped || 0) + 1;
    spawnBurst(new THREE.Vector3(px, py, pz), '#80FFDB', 16);
    showToast(`🌺 '${item.name}' 젤리 배치 완료!`);
    checkAndTriggerQuestUnlocks();
    updateHUD();
    saveState();
    return;
  }

  if (state.builderTab === 'structures') {
    if (!currentSnapPose || currentSnapPose.blocked) return;
    const cat = FURNITURE_CATALOG.find((x) => x.id === state.selectedCatalogId);
    if (!cat) return;
    if (cat.requiresUniqueUnlock && !state.devMode && !(state.craftedUniques || []).includes(cat.id)) {
      showToast('🔒 먼저 [연금술 세공 작업대]에서 부유섬·초심해 재료로 해당 전설 유니크를 융합해 주세요!');
      return;
    }
    if (!state.devMode && state.coins < cat.price) {
      showToast(`💰 골드 부족 (${cat.price} G 필요)`);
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
    mountPlacedEntry(entry, true);
    state.gatherStats.landscaped = (state.gatherStats.landscaped || 0) + 1;
    spawnBurst(new THREE.Vector3(...entry.pos), '#F4D35E', 16);
    showToast(cat.requires4StageBuild ? `🏗️ '${cat.name}' 착공!` : `✨ '${cat.name}' 젤리 팝 배치 완료!`);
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

// ==================== 도구 오토 스왑 & 원형 링 ====================
function selectQuickTool(toolId, silent = false, isManual = false) {
  if (!isToolUnlocked(toolId)) {
    const t = RADIAL_TOOLS.find((x) => x.id === toolId) || EXTRA_TOOL_DEFS[toolId];
    if (!silent) showToast(t?.unlockHint || '임무 완료 시 해금됩니다!');
    return false;
  }
  if (isManual) {
    manualToolHoldUntil = performance.now() + 6000;
  }
  const changed = state.activeTool !== toolId;
  if (changed) {
    state.activeTool = toolId;
    syncRadialWheelUI(toolId);
  }
  if (changed || isManual) {
    trigger3DButtonJellyPop(document.getElementById('pp-main-action-btn'));
  }
  if (toolId === 'surfboard' && isManual) {
    closeRadialWheel();
    petitFeatures?.startWaveSurfingChallenge();
    return true;
  }
  if (!silent) {
    const t = RADIAL_TOOLS.find((x) => x.id === toolId) || EXTRA_TOOL_DEFS[toolId];
    if (t) showToast(`[${t.name}] 장착!`);
  }
  return true;
}

function autoSwapToolForTarget(bestTarget) {
  if (!bestTarget || state.decorateMode || performance.now() < manualToolHoldUntil) return;
  let desired = null;
  const k = bestTarget.kind;

  if (k === 'seawater_scoop') {
    desired = isToolUnlocked('watering') ? 'watering' : 'hand';
  } else if (k === 'wish_seed' && (state.worldTree?.level || 0) >= 1 && isToolUnlocked('watering') && ((state.wateringCanCharges || 0) > 0 || state.devMode)) {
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
  } else if (k === 'mineral_vein') {
    desired = isToolUnlocked('pickaxe') ? 'pickaxe' : 'hand';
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
  closeAllExclusiveDrawers('radial');
  radialWheelOpen = true;
  document.getElementById('pp-radial-wheel-overlay')?.classList.add('open');
  syncRadialWheelUI(state.activeTool);
  syncJoystickOverlayVisibility();
}

function closeRadialWheel() {
  radialWheelOpen = false;
  document.getElementById('pp-radial-wheel-overlay')?.classList.remove('open');
  syncJoystickOverlayVisibility();
}

function syncRadialWheelUI(toolId) {
  ensure3DThumbnailsGenerated();
  const tool = RADIAL_TOOLS.find((t) => t.id === toolId) || EXTRA_TOOL_DEFS[toolId] || RADIAL_TOOLS[0];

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

  const f1 = document.getElementById('pp-fstep-img-shovel');
  const f2 = document.getElementById('pp-fstep-img-seed');
  const f3 = document.getElementById('pp-fstep-img-water');
  if (f1) f1.src = getTool3DThumb('shovel');
  if (f2) f2.src = getTool3DThumb('seed_bag');
  if (f3) f3.src = getTool3DThumb('watering');

  const pill = document.getElementById('pp-radial-center-pill');
  if (pill) pill.innerHTML = `${uiArtIcon(getToolArtName(tool.id), 18)}<span>${tool.name} · ${tool.sub}</span>`;

  const activeUrl = getTool3DThumb(tool.id);
  const mainThumb = document.getElementById('pp-main-action-thumb');
  const slotThumb = document.getElementById('pp-slot-tool-thumb');
  const mainLbl = document.getElementById('pp-main-action-label');
  if (mainThumb && activeUrl) mainThumb.src = activeUrl;
  if (slotThumb && activeUrl) slotThumb.src = activeUrl;
  if (mainLbl) {
    mainLbl.textContent = tool.id === 'watering'
      ? `물뿌리개(${state.devMode ? 5 : (state.wateringCanCharges || 0)}/5)`
      : tool.name;
  }
}

function getActiveTrackedMission() {
  const pinned = PLANET_MISSIONS.find((m) => m.id === state.pinnedMissionId);
  if (pinned && !pinned.check(state)) return pinned;
  return PLANET_MISSIONS.find((m) => !m.check(state)) || PLANET_MISSIONS[PLANET_MISSIONS.length - 1];
}

function updateHUD() {
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  const coinEl = document.getElementById('pp-coin-val');
  if (coinEl) animateRollingNumber(coinEl, Math.floor(state.coins || 0));
  setTxt('pp-lv-val', Math.max(state.playerLevel || 1, state.worldTree?.level || 1));
  storyNpcCtrl?.syncOchreGroundUniform?.();
  storyNpcCtrl?.refreshFloatingQuestTracker?.();
  sagaStoryCtrl?.refreshSagaMiniBar?.();

  const o2Pill = document.getElementById('pp-o2-ring-pill');
  const o2PotionBtn = document.getElementById('pp-o2-potion-btn');
  const hasMask = state.devMode || (state.oxygenMaskTier || 0) >= 1;
  if (o2Pill) {
    o2Pill.classList.toggle('hidden', !hasMask);
    const o2Int = Math.max(0, Math.min(100, Math.round(state.oxygenPct ?? 100)));
    setTxt('pp-o2-val', `${o2Int}%`);
    o2Pill.classList.toggle('low-o2', o2Int <= 20);
  }
  if (o2PotionBtn) {
    const pCnt = state.devMode ? 99 : (state.inventory.oxygen_refill_potion || 0);
    setTxt('pp-o2-potion-cnt', pCnt);
    o2PotionBtn.classList.toggle('hidden', !hasMask || (pCnt <= 0 && state.currentZone === 'planet'));
  }

  const zoneMap = {
    planet: '해저 여행 수첩',
    deep_sea_reef: '심해 산호초 사냥터',
    sky_island: '햇살섬 나들이',
    abyss_trench: '깊은 바다 탐험',
    indoor: '포근한 소라집'
  };
  setTxt('pp-zone-chip-lbl', zoneMap[state.currentZone] || zoneMap.planet);
  document.getElementById('game-container')?.classList.toggle('pp-in-deepsea-zone', state.currentZone === 'deep_sea_reef');
  staminaCtrl?.syncEnergyHUD?.();

  const charges = state.devMode ? 5 : (state.wateringCanCharges || 0);
  setTxt('pp-water-val', `${charges}/5`);
  const waterPill = document.getElementById('pp-water-gauge-pill');
  if (waterPill) {
    waterPill.classList.toggle('hidden', !isToolUnlocked('watering'));
    waterPill.classList.toggle('empty', charges <= 0);
  }

  const devBtn = document.getElementById('pp-btn-dev-toggle');
  if (devBtn) {
    devBtn.innerHTML = `${render3DUIIcon('sprout', 24)}<span>${state.devMode ? '체험 ON' : '체험 OFF'}</span>`;
    devBtn.classList.toggle('dev-on', Boolean(state.devMode));
  }

  const bgmBtn = document.getElementById('pp-top-bgm');
  if (bgmBtn) {
    const on = ambientAudio.isEnabled();
    bgmBtn.classList.toggle('bgm-off', !on);
    const icoEl = document.getElementById('pp-bgm-ico');
    if (icoEl) icoEl.innerHTML = render3DUIIcon(on ? 'music' : 'music_mute', 24);
    setTxt('pp-bgm-lbl', on ? '멜로디' : '조용히');
  }

  const prof = computeWorldTreeProfile(state.worldTree);
  const cleanTitle = String(prof.customTitle || '').replace(/^Lv\.\d+\s*/i, '');
  setTxt('pp-wt-short', prof.level === 0 ? '잠든 산호터' : cleanTitle);

  const m = getActiveTrackedMission();
  if (m) {
    const done = m.check(state);
    const steps = typeof m.getSubSteps === 'function' ? m.getSubSteps(state) : [];
    const doneSteps = steps.filter((s) => s.done).length;
    const pct = done ? 100 : Math.round((steps.reduce((a, s) => a + Math.min(1, s.ratio || 0), 0) / Math.max(1, steps.length)) * 100);
    const fillEl = document.getElementById('pp-mission-prog-fill');
    if (fillEl) fillEl.style.width = `${pct}%`;
    const mTitle = done ? '바다 이야기 완성!' : m.title;
    setTxt('pp-mission-txt', mTitle);
    setTxt('pp-diary-collapsed-txt', `${mTitle} (${doneSteps}/${Math.max(1, steps.length)})`);

    const subListEl = document.getElementById('pp-mission-sub-list');
    if (subListEl) {
      subListEl.innerHTML = steps.map((s) => `
        <div class="pp-hud-mini-stamp ${s.done ? 'done' : ''}" data-step-autowalk="${s.label}" title="클릭 시 목표까지 자동 이동!">
          ${uiArtIcon(s.artIcon || 'pearl_clam', 12)}
          <span class="nm">${s.label}</span>
          <strong class="ct">${s.countText}</strong>
        </div>
      `).join('');
      subListEl.querySelectorAll('[data-step-autowalk]').forEach((row) => {
        row.addEventListener('click', (e) => {
          e.stopPropagation();
          const tgt = farmGardenNav?.findActiveQuestTarget(row.dataset.stepAutowalk);
          if (tgt) farmGardenNav.startAutoWalkTo(tgt.x, tgt.z, tgt.label, tgt.stopDist);
        });
      });
    }
  }

  const totalBag = systems ? systems.getTotalMaterialCount() : 0;
  setTxt('pp-bag-count-lbl', totalBag > 0 ? `가방(${totalBag})` : '가방');

  const nvBanner = document.getElementById('pp-neighbor-visit-banner');
  if (nvBanner) {
    if (state.visitingVillageId) {
      const nv = NEIGHBOR_VILLAGES.find((v) => v.id === state.visitingVillageId);
      setTxt('pp-nv-label', `${nv?.ownerName}네 「${nv?.villageName}」 나들이 중`);
      nvBanner.classList.remove('hidden');
    } else {
      nvBanner.classList.add('hidden');
    }
  }

  document.getElementById('pp-btn-compass')?.classList.toggle('active', Boolean(state.precisionFarmMode));
  syncRadialWheelUI(state.activeTool);
}

// ==================== 퀘스트 3D 내비게이션 ====================
function updateQuest3DNavigation(tSec) {
  const tagEl = document.getElementById('pp-quest-beacon-tag');
  if (!questNavRig) return;

  if (introActive || state.currentZone === 'indoor' || state.decorateMode || photoMode.active || dressupStudio?.open || state.visitingVillageId) {
    questNavRig.visible = false;
    tagEl?.classList.add('hidden');
    return;
  }

  let nav = null;
  if (state.currentZone === 'sky_island') {
    if ((state.oxygenPct ?? 100) <= 30 && skyIslandRefs?.airGeysers?.[0]) {
      const ag = skyIslandRefs.airGeysers[0];
      nav = { kind: 'air_geyser', x: ag.x, z: ag.z, label: '💧 긴급! 산소 간헐천 호흡' };
    } else {
      const firstNode = resourceNodes[0];
      nav = firstNode
        ? { kind: 'mineral_vein', x: firstNode.x, z: firstNode.z, label: '☀️ 부유섬 희귀 결정 채집' }
        : { kind: 'return_aquaria', x: 0, z: 13.8, label: '🌪️ 아쿠아리아 복귀 게이저' };
    }
  } else if (state.currentZone === 'abyss_trench') {
    if ((state.oxygenPct ?? 100) <= 30 && abyssTrenchRefs?.airGeysers?.[0]) {
      const ag = abyssTrenchRefs.airGeysers[0];
      nav = { kind: 'air_geyser', x: ag.x, z: ag.z, label: '💧 긴급! 산소 간헐천 호흡' };
    } else {
      const firstNode = resourceNodes[0];
      nav = firstNode
        ? { kind: 'mineral_vein', x: firstNode.x, z: firstNode.z, label: '🔮 초심해 전설 재료 채집' }
        : { kind: 'return_aquaria', x: 0, z: -14.2, label: '💧 아쿠아리아 복귀 해류' };
    }
  } else {
    const m = getActiveTrackedMission();
    if (m && !m.check(state) && typeof m.getNavTarget === 'function') {
      nav = m.getNavTarget(state);
    }
  }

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
    const p2d = _tempVec1.set(nav.x, ty + 2.8, navZ).project(camera);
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

function setGroupRimHighlight(grp, active, rimHex = '#F4D35E') {
  if (!grp) return;
  grp.traverse((n) => {
    if (!n.isMesh) return;
    const mats = Array.isArray(n.material) ? n.material : [n.material];
    mats.forEach((m) => {
      if (m?.userData?.aoUniforms) {
        m.userData.aoUniforms.uRimCol.value.set(rimHex);
        m.userData.aoUniforms.uRimStrength.value = active ? 0.48 : 0.0;
      }
    });
  });
}

// ==================== 근접 프롬프트 ====================
function tickPrompt() {
  const marker = document.getElementById('pp-target-marker');
  const promptEl = document.getElementById('pp-interact-prompt');
  const cropCard = document.getElementById('pp-crop-float-card');
  const farmStepBar = document.getElementById('pp-farm-step-bar');
  const shakePill = document.getElementById('pp-tree-shake-pill');
  const wishBar = document.getElementById('pp-wish-quick-bar');
  const buildBar = document.getElementById('pp-build-infuse-bar');

  if (state.currentZone === 'deep_sea_reef' || mapDecoratorCtrl?.isActive?.() || staminaCtrl?.isResting?.() || state.decorateMode || introActive || dressupStudio?.open || cocoCloseupActive || photoMode.active || fishingMiniGame.active) {
    marker?.classList.add('hidden');
    cropCard?.classList.add('hidden');
    farmStepBar?.classList.add('hidden');
    shakePill?.classList.add('hidden');
    wishBar?.classList.add('hidden');
    buildBar?.classList.add('hidden');
    if (mintTargetFrame) mintTargetFrame.visible = false;
    currentTargetInfo = null;
    return;
  }

  let best = null;
  let bestDist = 5.0;

  const consider = (mesh, wx, wy, wz, label, kind, extra = null, maxR = 5.0) => {
    const d = Math.hypot(player.pos.x - wx, player.pos.z - wz);
    if (d < maxR && d < bestDist) {
      bestDist = d;
      best = { mesh, pos: _tempBestPos.set(wx, wy, wz), label, kind, extra };
    }
  };

  if (state.currentZone === 'sky_island' && skyIslandRefs?.retPortal) {
    consider(skyIslandRefs.retPortal, 0, 1.4, 13.8, '아쿠아리아 복귀', 'return_aquaria', null, 5.2);
    for (const ag of (skyIslandRefs.airGeysers || [])) {
      consider(ag.mesh, ag.x, 1.2, ag.z, '산소 간헐천', 'air_geyser', null, 4.2);
    }
    for (const n of resourceNodes) {
      if (n.isCollected || !n.mesh?.visible) continue;
      const meta = systems.getMatMeta(n.mineralType);
      consider(n.mesh, n.x, getTerrainHeightWorld(n.x, n.z) + 0.8, n.z, `${meta.name}`, 'mineral_vein', null, 2.2);
    }
  } else if (state.currentZone === 'abyss_trench' && abyssTrenchRefs?.retPortal) {
    consider(abyssTrenchRefs.retPortal, 0, 1.4, -14.2, '아쿠아리아 복귀', 'return_aquaria', null, 5.2);
    for (const ag of (abyssTrenchRefs.airGeysers || [])) {
      consider(ag.mesh, ag.x, 1.2, ag.z, '산소 간헐천', 'air_geyser', null, 4.2);
    }
    for (const n of resourceNodes) {
      if (n.isCollected || !n.mesh?.visible) continue;
      const meta = systems.getMatMeta(n.mineralType);
      consider(n.mesh, n.x, 0.8, n.z, `${meta.name}`, 'mineral_vein', null, 2.2);
    }
    for (const f of fishEntities) {
      consider(f.mesh, f.mesh.position.x, 0.6, f.mesh.position.z, '심해어', 'fish_spot', null, 6.8);
    }
  } else if (state.currentZone === 'planet') {
    if (oxygenPortalRig?.userData) {
      consider(oxygenPortalRig.userData.geyserGrp, GEYSER_PORTAL_POS.x, 1.8, GEYSER_PORTAL_POS.z, '햇살 부유섬', 'geyser_portal', null, 5.2);
      consider(oxygenPortalRig.userData.abyssGrp, ABYSS_PORTAL_POS.x, 1.2, ABYSS_PORTAL_POS.z, '심연 해구', 'abyss_portal', null, 5.2);
    }
    if (worldTreeMesh) {
      const wtLv = state.visitingVillageId ? 5 : (state.worldTree?.level || 0);
      const lbl = wtLv === 0 ? '산호 제단' : '산호 세계수';
      consider(worldTreeMesh, 0, getTerrainHeightWorld(0, 0) + 1.4, 0, lbl, 'wish_seed', null, 4.6);
    }
    if (!state.visitingVillageId) {
      for (const stCfg of REFINERY_STATIONS) {
        const stm = stationMeshes.get(stCfg.id);
        if (stm) {
          consider(stm, stCfg.pos.x, getTerrainHeightWorld(stCfg.pos.x, stCfg.pos.z) + 1.7, stCfg.pos.z, `${stCfg.shortTitle}`, `station_${stCfg.id}`, null, 4.2);
        }
      }
    }
    if (seaShopMesh) {
      consider(seaShopMesh, SEA_SHOP_POS.x, getTerrainHeightWorld(SEA_SHOP_POS.x, SEA_SHOP_POS.z) + 2.0, SEA_SHOP_POS.z + 1.8, '포포 상점', 'sea_shop', null, 4.8);
    }
    for (const npc of npcEntities) {
      const lbl = npc.cfg.isMerchant ? '포포 상점' : `${npc.cfg.name}`;
      consider(npc.mesh, npc.mesh.position.x, npc.mesh.position.y + 1.5, npc.mesh.position.z, lbl, npc.cfg.isMerchant ? 'sea_shop' : `npc_${npc.cfg.id}`, null, 3.8);
    }
    if (shippingBoxMesh && !state.visitingVillageId) {
      consider(shippingBoxMesh, SHIPPING_BOX_POS.x, getTerrainHeightWorld(SHIPPING_BOX_POS.x, SHIPPING_BOX_POS.z) + 1.4, SHIPPING_BOX_POS.z, '출하 상자', 'shipping_box', null, 3.8);
    }
    if (cabinHouseMesh) {
      const lbl = (!state.cottageBuild.upgraded && state.activeTool === 'hammer' && isToolUnlocked('hammer'))
        ? `소라집 (${state.cottageBuild.progress}%)`
        : '소라집';
      consider(cabinHouseMesh, STARTER_CABIN_POS.x, getTerrainHeightWorld(STARTER_CABIN_POS.x, STARTER_CABIN_POS.z) + 1.8, STARTER_CABIN_POS.z + 2.2, lbl, 'building', null, 4.4);
    }
    for (const [uid, pm] of placedMeshes.entries()) {
      const entry = state.planetPlaced.find((x) => x.uid === uid);
      const cat = FURNITURE_CATALOG.find((x) => x.id === entry?.catalogId);
      if (entry && cat) {
        const restTag = isBedFurnitureId(cat.id)
          ? `🛏️ ${cat.name} (누워서 쉬기)`
          : isRestFurnitureId(cat.id)
            ? `🪑 ${cat.name} (앉아서 쉬기)`
            : `${cat.name}`;
        consider(pm, entry.pos[0], pm.position.y + 1.4, entry.pos[2], restTag, 'placed_item', entry, 3.4);
      }
    }
    if (subDomeRig) {
      consider(subDomeRig, SUBDOME_DOOR_POS.x, 1.8, SUBDOME_DOOR_POS.z, '🌱 온실 농장 유리문', 'subdome_greenhouse_door', null, 4.0);
    }
    if (neAirlockMesh) {
      consider(neAirlockMesh, NORTHEAST_DIVE_AIRLOCK_POS.x, 1.8, NORTHEAST_DIVE_AIRLOCK_POS.z, '🤿 심해 산호초 사냥 출항', 'northeast_deepsea_airlock', null, 5.6);
    }
    const sagaVault = sagaStoryCtrl?.getLegacyVaultMesh?.();
    if (sagaVault && sagaVault.visible) {
      consider(sagaVault, LEGACY_VAULT_POS.x, getTerrainHeightWorld(LEGACY_VAULT_POS.x, LEGACY_VAULT_POS.z) + 1.8, LEGACY_VAULT_POS.z, '🔒 5중 유산 금고', 'saga_legacy_vault', sagaVault, 4.5);
    }
    const sagaMonolith = sagaStoryCtrl?.getAtlantisMonolithMesh?.();
    if (sagaMonolith && sagaMonolith.visible) {
      consider(sagaMonolith, ATLANTIS_MONOLITH_POS.x, getTerrainHeightWorld(ATLANTIS_MONOLITH_POS.x, ATLANTIS_MONOLITH_POS.z) + 2.4, ATLANTIS_MONOLITH_POS.z, '🏛️ 아틀란티스 석문', 'saga_atlantis_monolith', sagaMonolith, 5.2);
    }
    for (const sn of (sagaStoryCtrl?.getSagaNpcs?.() || [])) {
      if (sn?.mesh?.visible) {
        consider(sn.mesh, sn.mesh.position.x, sn.mesh.position.y + 1.5, sn.mesh.position.z, `${sn.profile?.name || '바다 이웃'}`, `saga_npc_${sn.id}`, sn.mesh, 4.2);
      }
    }
    for (const p of state.cropPlots) {
      const m = cropMeshes.get(p.id);
      if (!m) continue;
      const py = getTerrainHeightWorld(p.x, p.z);
      const cMeta = CROPS_CATALOG.find((c) => c.id === p.cropId);
      const lbl = !p.tilled
        ? '비옥한 흙고랑'
        : !p.cropId
          ? '빈 흙고랑'
          : p.stage >= 2
            ? `${cMeta?.matureName || '익은 온실 열매'}`
            : (p.watered ? '자라는 새싹' : '목마른 새싹');
      consider(m, p.x, py + 0.55, p.z, lbl, 'crop_plot', p, 3.0);
    }
    for (const tr of treeEntities) {
      if (tr.isStump) continue;
      if ((tr.isOrnamental || !tr.hasFruit) && state.activeTool !== 'axe') continue;
      const fLabel = tr.fruitKind === 'mango' ? '황금 망고 나무' : (tr.fruitKind === 'peach' ? '코랄 복숭아 나무' : '루비 사과 나무');
      consider(tr.mesh, tr.x, tr.baseY + 1.8, tr.z, tr.hasFruit ? fLabel : `${tr.variant === 'golden_autumn' ? '황금 단풍나무' : tr.variant === 'pine_cone' ? '청록 침엽수' : tr.variant === 'yellow_blossom' ? '노란 꽃나무' : fLabel}`, 'tree_spot', tr, 4.6);
    }
    for (const n of resourceNodes) {
      if (n.isCollected || !n.mesh?.visible) continue;
      const ny = n.kind === 'seawater_scoop' ? -0.15 : getTerrainHeightWorld(n.x, n.z);
      const lbl = n.kind === 'seawater_scoop'
        ? '맑은 바닷물'
        : n.kind === 'sand_spot'
          ? '고운 모래'
          : n.kind === 'shell_spot'
            ? '무지개 조개'
            : n.kind === 'seaweed_spot'
              ? '푸른 해조'
              : (n.kind === 'mineral_vein' || n.kind === 'outside_rare')
                ? (systems.getMatMeta(n.mineralType)?.name || '별빛 원석')
                : n.kind === 'wildflower_spot'
                  ? '말미잘 꽃'
                  : '산호 가지';
      const maxRange = n.kind === 'seawater_scoop' ? 3.0 : 2.2;
      consider(n.mesh, n.x, ny + 0.55, n.z, lbl, n.kind, null, maxRange);
    }
    for (const f of fishEntities) {
      const d = Math.hypot(player.pos.x - f.mesh.position.x, player.pos.z - f.mesh.position.z);
      if (d < 7.5 && d < bestDist + 2.0 && (!best || best.kind === 'seawater_scoop')) {
        if (isToolUnlocked('rod') || !best) {
          bestDist = Math.min(bestDist, d);
          best = { mesh: f.mesh, pos: _tempBestPos.set(f.mesh.position.x, f.mesh.position.y + 0.5, f.mesh.position.z), label: '심해어', kind: 'fish_spot' };
        }
      }
    }
    if (petitFeatures) {
      for (const fi of petitFeatures.getFeatureInteractables()) {
        consider(fi.mesh, fi.x, getTerrainHeightWorld(fi.x, fi.z) + fi.y, fi.z, fi.label, fi.kind, null, fi.range);
      }
    }
    if (state.devMode || state.story?.builtAirlock || (state.oxygenMaskTier || 0) >= 1) {
      const gx = 0.0;
      const gz = CRYSTAL_DOME_RADIUS - 0.85;
      const gateObj = storyNpcCtrl?.getAirlockGateMesh?.() || oxygenPortalRig;
      const isOut = Math.hypot(player.pos.x, player.pos.z) > CRYSTAL_DOME_RADIUS;
      consider(gateObj, gx, getTerrainHeightWorld(gx, gz) + 1.8, gz, isOut ? '🔮 수족관 돔 안으로 들어가기' : '🤿 심해 산호초로 출항하기', 'airlock_dive_gate', null, 6.2);
    }
    if (farmGardenNav) {
      for (const gi of farmGardenNav.getGardenInteractables()) {
        consider(gi.mesh, gi.x, getTerrainHeightWorld(gi.x, gi.z) + gi.y, gi.z, gi.label, gi.kind, gi.extra, gi.range);
      }
    }
  } else if (indoorRefs?.exitMat) {
    const ep = indoorRefs.exitMat.position;
    consider(indoorRefs.exitMat, ep.x, 0.8, ep.z, '마을 출구', 'exit_house', null, 3.6);
  }

  // v48: 아쿠아 생태 수족관 · 잠수 버스 정류장 · 등불 야시장 · 잠수함 티하우스 근접 프롬프트 통합
  const nearSocObj = aquariaSocialEngine?.findNearestSocialInteractable?.(player.pos, 0.4);
  if (nearSocObj?.userData?.socialInteract) {
    consider(
      nearSocObj,
      nearSocObj.position.x,
      nearSocObj.position.y + 1.85,
      nearSocObj.position.z,
      nearSocObj.userData.promptTitle || '상호작용',
      'social_interact',
      null,
      (nearSocObj.userData.interactRadius || 3.6) + 0.4
    );
  }

  currentTargetInfo = best;
  autoSwapToolForTarget(best);

  setGroupRimHighlight(cabinHouseMesh, best?.mesh === cabinHouseMesh, '#F4D35E');
  setGroupRimHighlight(seaShopMesh, best?.mesh === seaShopMesh, '#48CAE4');
  for (const [, stm] of stationMeshes.entries()) {
    setGroupRimHighlight(stm, best?.mesh === stm, '#90F1EF');
  }

  nearbyShakeTree = null;
  for (const tr of treeEntities) {
    if (tr.isOrnamental) continue;
    const dTree = Math.hypot(player.pos.x - tr.x, player.pos.z - tr.z);
    const nearThis = state.currentZone === 'planet' && dTree < 4.6;
    if (tr.mesh?.userData?.dottedRippleRing) {
      tr.mesh.userData.dottedRippleRing.visible = nearThis && tr.hasFruit && !tr.isStump;
    }
    if (nearThis && (!nearbyShakeTree || dTree < Math.hypot(player.pos.x - nearbyShakeTree.x, player.pos.z - nearbyShakeTree.z))) {
      nearbyShakeTree = tr;
    }
  }
  if (shakePill) {
    shakePill.classList.toggle('hidden', !nearbyShakeTree);
    if (nearbyShakeTree) {
      const spanEl = shakePill.querySelector('span:last-child');
      if (nearbyShakeTree.isStump) {
        shakePill.classList.add('pp-pill-cooldown');
        shakePill.disabled = true;
        if (spanEl) spanEl.textContent = `🌱 새 나무 자라는 중 (${formatCooldownKorean(nearbyShakeTree.stumpRemaining || 85)})`;
      } else if (!nearbyShakeTree.hasFruit) {
        shakePill.classList.add('pp-pill-cooldown');
        shakePill.disabled = true;
        if (spanEl) spanEl.textContent = `🌱 새 열매 맺히는 중... (${formatCooldownKorean(nearbyShakeTree.respawnRemaining || 75)})`;
      } else {
        shakePill.classList.remove('pp-pill-cooldown');
        shakePill.disabled = false;
        const fShort = nearbyShakeTree.fruitKind === 'mango' ? '황금 망고' : (nearbyShakeTree.fruitKind === 'peach' ? '코랄 복숭아' : '루비 사과');
        if (spanEl) spanEl.textContent = `${fShort} 나무 흔들기 (⚡-8)`;
      }
    }
  }

  const vp = getLogicalViewport();

  // STEP 2.2 (v35): 세계수 및 소라집 하단 액션 바는 3.2m 밖으로 멀어지면 즉시 스르륵 슬라이드 퇴장!
  const distToWish = state.currentZone === 'planet' ? Math.hypot(player.pos.x, player.pos.z) : 999;
  if (distToWish <= 3.2 && !state.visitingVillageId) {
    const prof = computeWorldTreeProfile(state.worldTree);
    const wTitle = document.getElementById('pp-wq-title');
    const wExp = document.getElementById('pp-wq-exp');
    if (wTitle) wTitle.textContent = prof.level === 0 ? '🌺 중앙 산호 화단' : `🌺 Lv.${prof.level} ${prof.customTitle}`;
    if (wExp) wExp.textContent = `💧 생명수 ${state.devMode ? 5 : (state.wateringCanCharges || 0)}/5 · EXP ${prof.exp}`;
    wishBar?.classList.remove('hidden');
  } else {
    wishBar?.classList.add('hidden');
  }

  const distToCabin = state.currentZone === 'planet' ? Math.hypot(player.pos.x - STARTER_CABIN_POS.x, player.pos.z - STARTER_CABIN_POS.z) : 999;
  if (distToCabin <= 3.2 && distToWish > 3.2 && !state.visitingVillageId && isToolUnlocked('hammer')) {
    const fill = document.getElementById('pp-bi-fill');
    const title = document.getElementById('pp-bi-title');
    const edLbl = document.getElementById('pp-bi-edition');
    const prog = state.cottageBuild.upgraded ? 100 : (state.cottageBuild.progress || 0);
    if (fill) fill.style.width = `${prog}%`;
    if (title) title.textContent = state.cottageBuild.upgraded ? '🐚 소라 산호 아틀리에 (100% 완공)' : `🏗️ 소라 하우스 증축 (${prog}%)`;
    const edObj = RARE_MINERAL_EDITIONS.find((e) => e.editionId === state.cottageBuild.infusedMineral);
    if (edLbl) edLbl.textContent = edObj ? `${edObj.icon} ${edObj.editionName}` : '기본 소라 하우스';
    buildBar?.classList.remove('hidden');
  } else {
    buildBar?.classList.add('hidden');
  }

  const isFarmTool = ['shovel', 'seed_bag', 'watering'].includes(state.activeTool);
  // STEP 1.2: 밭 타일 바로 안쪽(반경 2.2m 이내)에 들어섰을 때만 하단 정중앙 가로 1-2-3 미니 바 노출!
  let focusPlot = null;
  let focusPlotDist = 999;
  if (state.currentZone === 'planet') {
    for (const p of state.cropPlots) {
      const pd = Math.hypot(player.pos.x - p.x, player.pos.z - p.z);
      if (pd < 2.2 && pd < focusPlotDist) {
        focusPlotDist = pd;
        focusPlot = p;
      }
    }
  }

  if (focusPlot && mintTargetFrame) {
    const py = getTerrainHeightWorld(focusPlot.x, focusPlot.z);
    mintTargetFrame.visible = true;
    mintTargetFrame.position.set(focusPlot.x, py, focusPlot.z);

    farmStepBar?.classList.remove('hidden');
    const activeStepTool = !focusPlot.tilled ? 'shovel' : (!focusPlot.cropId ? 'seed_bag' : 'watering');
    farmStepBar?.querySelectorAll('.pp-farm-step-node').forEach((node) => {
      node.classList.toggle('active-step', node.dataset.farmStep === activeStepTool);
    });

    const proj = _tempVec2.set(focusPlot.x, py + 0.85, focusPlot.z).project(camera);
    if (proj.z < 1 && cropCard) {
      const sx = (proj.x * 0.5 + 0.5) * vp.width;
      const sy = (-proj.y * 0.5 + 0.5) * vp.height;
      cropCard.style.left = `${Math.min(vp.width - 270, Math.max(84, sx))}px`;
      cropCard.style.top = `${Math.max(58, sy)}px`;

      const mainLine = document.getElementById('pp-crop-float-main');
      const cMeta = CROPS_CATALOG.find((c) => c.id === (focusPlot.cropId || state.selectedSeedId)) || CROPS_CATALOG[0];
      if (mainLine) {
        if (!focusPlot.tilled) {
          mainLine.innerHTML = `${render3DUIIcon('shovel', 16)} <span class="mint-hl">1/4 단계 · 조개삽 경작</span>`;
        } else if (!focusPlot.cropId) {
          mainLine.innerHTML = `${render3DUIIcon('seed_bag', 16)} <span class="mint-hl">1/4 단계 · ${cMeta.name} 씨앗 심기</span>`;
        } else if (focusPlot.stage >= 2) {
          const cleanMature = String(cMeta.matureName || cMeta.name).replace(/^[^\p{L}\p{N}]+/u, '');
          mainLine.innerHTML = `${render3DUIIcon('star_berry', 16)} <span class="mint-hl">4/4 단계 · ${cleanMature} 수확 가능! (100%)</span>`;
        } else if (focusPlot.watered) {
          const growPct = Math.min(99, Math.round(((focusPlot.growTimer || 0) / (cMeta.growSec || 10)) * 100));
          const stNum = growPct < 50 ? 2 : 3;
          const stTxt = stNum === 2 ? '떡잎 자라는 중' : '꽃봉오리 개화 중';
          mainLine.innerHTML = `${render3DUIIcon('sprout', 16)} <span class="mint-hl">${stNum}/4 단계 (${stTxt} · ${growPct}%)</span>`;
        } else {
          mainLine.innerHTML = `${render3DUIIcon('watering', 16)} <span class="mint-hl">2/4 단계 · ${cMeta.name} 물주기 필요</span>`;
        }
      }
      cropCard.classList.remove('hidden');
    }
  } else {
    if (mintTargetFrame) mintTargetFrame.visible = false;
    cropCard?.classList.add('hidden');
    farmStepBar?.classList.add('hidden');
  }

  if (!best || !marker || !promptEl) {
    marker?.classList.add('hidden');
    return;
  }

  const p2d = _tempVec1.copy(best.pos).project(camera);
  if (p2d.z >= 1) {
    marker.classList.add('hidden');
    return;
  }
  // STEP 1.3: 3D 아이템을 100% 가리지 않도록 우상단 바깥(+35px, -28px)으로 초미니 필 라벨 오프셋 배치!
  const rawX = (p2d.x * 0.5 + 0.5) * vp.width + 35;
  const rawY = (-p2d.y * 0.5 + 0.5) * vp.height - 28;
  marker.style.left = `${Math.min(vp.width - 90, Math.max(12, rawX))}px`;
  marker.style.top = `${Math.min(vp.height - 32, Math.max(44, rawY))}px`;
  promptEl.textContent = best.label;
  marker.classList.remove('hidden');
}

// ==================== 수중 해류 의상·산소마스크 피팅룸 ====================
const STUDIO_CAM_PRESETS = {
  face: { camY: 1.48, lookY: 1.42, dist: 2.25 },
  upper: { camY: 1.18, lookY: 1.10, dist: 2.75 },
  body: { camY: 0.96, lookY: 0.88, dist: 3.75 },
  lower: { camY: 0.72, lookY: 0.62, dist: 2.85 },
  feet: { camY: 0.48, lookY: 0.30, dist: 2.25 },
  full: { camY: 0.98, lookY: 0.90, dist: 3.85 }
};

function ensureDressupStudio() {
  if (dressupStudio) return dressupStudio;
  const canvas = document.getElementById('pp-dressup-canvas');
  if (!canvas) return null;

  const vp = getLogicalViewport();
  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, vp.width / Math.max(1, vp.height), 0.1, 30);
  cam.position.set(0, 0.98, 3.85);
  cam.lookAt(0, 0.90, 0);

  const ren = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  ren.setSize(vp.width, vp.height);
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.06;

  sc.add(new THREE.AmbientLight(0xFFFFFF, 0.58));
  const key = new THREE.DirectionalLight(0xFFFDF2, 2.15);
  key.position.set(2.4, 3.8, 4.0);
  sc.add(key);
  sc.add(new THREE.HemisphereLight(0xE0FBFC, 0x246A73, 0.85));
  const rim = new THREE.DirectionalLight(0x90F1EF, 0.95);
  rim.position.set(-2.5, 2.4, -2.8);
  sc.add(rim);

  const podTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.80, 0.86, 0.08, 40),
    new THREE.MeshStandardMaterial({ color: '#F7F5EE', roughness: 0.40 })
  );
  podTop.position.y = -0.04;
  const podRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.82, 0.024, 12, 48),
    new THREE.MeshStandardMaterial({ color: '#48CAE4', roughness: 0.28, metalness: 0.35 })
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
    sprintPreview: false,
    waterCurrentOn: true,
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

  document.getElementById('pp-du-btn-gender')?.addEventListener('click', () => {
    state.avatar.gender = state.avatar.gender === 'female' ? 'male' : 'female';
    refreshAvatarVisuals();
    renderDressupStudioUI();
    saveState();
    showToast(state.avatar.gender === 'female' ? '🌺 여자 주인공 【마린】 선택!' : '🌊 남자 주인공 【카이】 선택!');
  });

  document.getElementById('pp-du-btn-mask')?.addEventListener('click', (e) => {
    state.avatar.wearOxygenMask = !state.avatar.wearOxygenMask;
    if ((state.oxygenMaskTier || 0) === 0 && state.avatar.wearOxygenMask) {
      state.avatar.oxygenMaskTier = 1;
    } else if (!state.devMode) {
      state.avatar.oxygenMaskTier = state.oxygenMaskTier || 0;
    }
    e.currentTarget.classList.toggle('active', state.avatar.wearOxygenMask);
    e.currentTarget.textContent = state.avatar.wearOxygenMask ? '🤿 산소마스크 착용 ON' : '🤿 산소마스크 착용 OFF';
    dressupStudio.targetYaw = 0.25;
    refreshAvatarVisuals();
    saveState();
  });

  document.getElementById('pp-du-btn-sprint')?.addEventListener('click', (e) => {
    dressupStudio.sprintPreview = !dressupStudio.sprintPreview;
    e.currentTarget.classList.toggle('active', dressupStudio.sprintPreview);
    dressupStudio.targetYaw = dressupStudio.sprintPreview ? Math.PI * 0.68 : 0;
  });

  document.getElementById('pp-du-btn-current')?.addEventListener('click', (e) => {
    dressupStudio.waterCurrentOn = !dressupStudio.waterCurrentOn;
    e.currentTarget.classList.toggle('active', dressupStudio.waterCurrentOn);
    e.currentTarget.textContent = dressupStudio.waterCurrentOn ? '살랑 물결 켜짐' : '살랑 물결 꺼짐';
  });

  document.getElementById('pp-du-btn-done')?.addEventListener('click', () => {
    if (!state.devMode) {
      state.avatar.oxygenMaskTier = state.oxygenMaskTier || 0;
    }
    closeDressupStudio();
    showToast('새로 고른 옷차림으로 갈아입었어요!');
  });

  return dressupStudio;
}

function renderDressupStudioUI() {
  const st = ensureDressupStudio();
  if (!st) return;
  state.avatar = normalizeAvatarState(state.avatar);

  const maskBtn = document.getElementById('pp-du-btn-mask');
  if (maskBtn) {
    maskBtn.classList.toggle('active', Boolean(state.avatar.wearOxygenMask));
    maskBtn.textContent = state.avatar.wearOxygenMask ? '산소마스크 써보기 ON' : '산소마스크 써보기 OFF';
  }

  const catObj = DRESSUP_CATEGORIES.find((c) => c.id === st.activeCat) || DRESSUP_CATEGORIES[0];
  st.camGoal = { ...(STUDIO_CAM_PRESETS[catObj.camPreset] || STUDIO_CAM_PRESETS.full) };

  const catBar = document.getElementById('pp-du-cat-bar');
  if (catBar) {
    catBar.innerHTML = DRESSUP_CATEGORIES.map((c) => `
      <button type="button" class="pp-du-cat-btn ${c.id === st.activeCat ? 'active' : ''}" data-du-cat="${c.id}">
        ${uiArtIcon(c.artIcon || 'wardrobe_dress', 18)}<span class="pp-du-cat-lbl">${c.label}</span>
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
  if (titleEl) titleEl.innerHTML = `${uiArtIcon(catObj.artIcon || 'wardrobe_dress', 18)}<span>${catObj.label}</span>`;

  const gridEl = document.getElementById('pp-du-thumb-grid');
  const partList = DRESSUP_PARTS[st.activeCat] || [];
  const curPartId = state.avatar.parts[st.activeCat];
  if (gridEl) {
    gridEl.innerHTML = partList.map((p) => {
      const isSel = curPartId === p.id;
      const thumbUrl = getPart3DThumb(st.activeCat, p.id);
      return `
        <button type="button" class="pp-du-part-card ${isSel ? 'selected' : ''}" data-du-part="${p.id}">
          ${isSel ? `<span class="pp-du-check">${uiArtIcon('golden_starfish', 14)}</span>` : ''}
          ${thumbUrl ? `<img src="${thumbUrl}" alt="${p.name}" />` : `<span style="margin:auto;">${uiArtIcon(catObj.artIcon || 'wardrobe_dress', 26)}</span>`}
          <span class="pp-du-part-lbl">${p.name}</span>
        </button>
      `;
    }).join('');
    gridEl.querySelectorAll('[data-du-part]').forEach((card) => {
      card.addEventListener('click', () => {
        const picked = card.dataset.duPart;
        const pDef = partList.find((x) => x.id === picked);
        if (pDef?.isLegendaryUnique && !state.devMode && !state.unlockedRoyalWings) {
          showToast('은하수 날개 예복은 진주 보석 공방에서 바람새 금깃털과 은하수 비늘로 빚을 수 있어요!');
          return;
        }
        state.avatar.parts[st.activeCat] = picked;
        if (pDef && !state.avatar.customDyedCats.includes(st.activeCat)) {
          state.avatar.dyes[st.activeCat] = [pDef.baseC1, pDef.baseC2];
        }
        if (st.activeCat === 'dress' && picked === 'sprout_healer') {
          state.avatar.parts.acc = 'sprout_hood';
        } else if (st.activeCat === 'dress' && picked === 'atlantis_royal_wings') {
          state.avatar.parts.acc = 'atlantis_royal_cape';
        }
        if ((st.activeCat === 'top' || st.activeCat === 'bottom') && state.avatar.parts.dress !== 'none') {
          state.avatar.parts.dress = 'none';
        }
        if (st.activeCat === 'acc' && (picked === 'star_backpack' || picked === 'manta_starlight_cape' || picked === 'atlantis_royal_cape')) {
          st.targetYaw = Math.PI * 0.72;
        } else {
          st.targetYaw = 0;
        }
        st.waveTimer = 0.85;
        ambientAudio.playSoftChime(659.25);
        refreshAvatarVisuals();
        renderDressupStudioUI();
        saveState();
      });
    });
  }

  const [c1, c2] = state.avatar.dyes[st.activeCat] || ['#48CAE4', '#F4D35E'];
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
        if (!state.avatar.dyes[st.activeCat]) state.avatar.dyes[st.activeCat] = ['#48CAE4', '#F4D35E'];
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
  closeAllExclusiveDrawers('dressup');
  const st = ensureDressupStudio();
  if (!st) return;
  st.open = true;
  st.sprintPreview = false;
  st.yaw = 0;
  st.targetYaw = 0;
  st.waveTimer = 1.1;
  document.getElementById('pp-du-btn-sprint')?.classList.remove('active');
  const vp = getLogicalViewport();
  st.camera.aspect = vp.width / Math.max(1, vp.height);
  st.camera.updateProjectionMatrix();
  st.renderer.setSize(vp.width, vp.height);
  el.classList.remove('hidden');
  syncJoystickOverlayVisibility();
  refreshAvatarVisuals();
  renderDressupStudioUI();
}

function closeDressupStudio() {
  document.getElementById('pp-dressup-studio')?.classList.add('hidden');
  if (dressupStudio) dressupStudio.open = false;
  syncJoystickOverlayVisibility();
  resetCameraActionState();
  refreshAvatarVisuals();
  saveState();
}

function openModal(id) {
  if (id === 'pp-modal-avatar') { openDressupStudio(); return; }
  if (id === 'pp-modal-expand') {
    closeAllExclusiveDrawers('expand');
    systems.renderExpandModal();
  } else if (id === 'pp-modal-subapp') {
    closeAllExclusiveDrawers('subapp');
  }
  document.getElementById(id)?.classList.remove('hidden');
  syncJoystickOverlayVisibility();
}

function closeModal(id) {
  document.getElementById(id)?.classList.add('hidden');
  syncJoystickOverlayVisibility();
}

// ==================== 이벤트 바인딩 ====================
function bindEvents() {
  const wrap = document.getElementById('petit-planet-canvas-wrap');

  document.querySelectorAll('[data-select-gender]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const g = btn.dataset.selectGender === 'female' ? 'female' : 'male';
      state.avatar.gender = g;
      document.querySelectorAll('[data-select-gender]').forEach((b) => {
        b.classList.toggle('selected', b.dataset.selectGender === g);
      });
      titleDioramaCtrl?.syncSelectedGenderVisuals(g, true);
      refreshAvatarVisuals();
      ambientAudio.playSoftChime(783.99);
    });
  });

  document.querySelectorAll('[data-farm-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.dataset.farmStep;
      if (selectQuickTool(tid, false, true) && currentTargetInfo?.kind === 'crop_plot') {
        handleContextInteraction(currentTargetInfo.mesh);
      }
    });
  });

  document.getElementById('pp-tree-shake-pill')?.addEventListener('click', () => {
    if (nearbyShakeTree) {
      harvestTreeEntity(nearbyShakeTree, true);
    }
  });

  document.getElementById('pp-o2-potion-btn')?.addEventListener('click', () => {
    systems.useOxygenRefillPotion();
  });

  const fishBtn = document.getElementById('pp-fish-reel-btn');
  if (fishBtn) {
    fishBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      fishingMiniGame.holding = true;
      fishingMiniGame.tension = Math.min(100, fishingMiniGame.tension + (fishingMiniGame.isSurging ? 5 : 14));
    });
    const releaseFish = () => { fishingMiniGame.holding = false; };
    window.addEventListener('pointerup', releaseFish);
    window.addEventListener('pointercancel', releaseFish);
  }

  // ==================== STEP 2: PC 키보드 화살표 방향키(↑↓←→) & WASD & 한글 두벌식(ㅈㄴㅁㅇ) 전역 이중 매핑 ====================
  const matchUpKey = (e) => e.code === 'ArrowUp' || e.code === 'KeyW' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === 'ㅈ' || e.key === 'ㅉ';
  const matchDownKey = (e) => e.code === 'ArrowDown' || e.code === 'KeyS' || e.key === 'ArrowDown' || e.key === 's' || e.key === 'S' || e.key === 'ㄴ';
  const matchLeftKey = (e) => e.code === 'ArrowLeft' || e.code === 'KeyA' || e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'ㅁ';
  const matchRightKey = (e) => e.code === 'ArrowRight' || e.code === 'KeyD' || e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'ㅇ';

  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.key === 'Escape' || e.code === 'Escape') {
      closeAllExclusiveDrawers();
      return;
    }

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) || ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
    }

    const k = (e.key || '').toLowerCase();
    if (e.key === 'Shift' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') player.keys.shift = true;

    let movedKey = false;
    if (matchUpKey(e)) { player.keys.w = true; movedKey = true; }
    if (matchDownKey(e)) { player.keys.s = true; movedKey = true; }
    if (matchLeftKey(e)) { player.keys.a = true; movedKey = true; }
    if (matchRightKey(e)) { player.keys.d = true; movedKey = true; }
    if (movedKey) {
      unlockMovementOnPlayerInput();
    }

    if ((e.code === 'Space' || e.code === 'KeyE' || k === 'e' || e.key === 'ㄷ') && fishingMiniGame.active) {
      e.preventDefault();
      fishingMiniGame.holding = true;
      return;
    }

    if (e.code === 'Tab') {
      e.preventDefault();
      if (radialWheelOpen) closeRadialWheel();
      else openRadialWheel();
      syncJoystickOverlayVisibility();
    }
    if (e.code === 'KeyP' || k === 'p' || e.key === 'ㅔ') systems.openSubAppModal('sea_shop');
    if (e.code === 'KeyK' || k === 'k' || e.key === 'ㅏ') systems.openSubAppModal('unique_alchemy');
    if (e.code === 'KeyM' || k === 'm' || e.key === 'ㅡ') {
      const on = ambientAudio.toggle();
      updateHUD();
      showToast(on ? '바닷속 멜로디를 켰어요' : '멜로디를 잠시 멈추었어요');
    }
    if (e.code === 'KeyJ' || k === 'j' || e.key === 'ㅓ') systems.openSubAppModal('missions');
    if (e.code === 'KeyB' || k === 'b' || e.key === 'ㅠ') systems.openSubAppModal('mat_bag');
    if (e.code === 'KeyL' || k === 'l' || e.key === 'ㅣ') systems.openSubAppModal('gallery');
    if (e.code === 'KeyC' || k === 'c' || e.key === 'ㅊ') togglePhotoMode();
    if (e.code === 'KeyT' || k === 't' || e.key === 'ㅅ') {
      if (photoMode.active) togglePhotoMode(false);
      state.precisionFarmMode = !state.precisionFarmMode;
      syncJoystickOverlayVisibility();
      updateHUD();
      showToast(state.precisionFarmMode ? '넓은 하늘 시선으로 전환했어요!' : '따스한 가까이 시선으로 돌아왔어요');
    }
    if ((e.code === 'KeyE' || k === 'e' || e.key === 'ㄷ') && !state.decorateMode) handleContextInteraction();
    if ((e.code === 'KeyR' || k === 'r' || e.key === 'ㄱ') && state.decorateMode) {
      state.previewRotY = ((state.previewRotY || 0) + Math.PI / 2) % (Math.PI * 2);
    }
    if ((e.code === 'KeyX' || k === 'x' || e.key === 'ㅌ') && state.decorateMode) removeAimedPlacedItem();
    if (e.code === 'Escape' || k === 'escape') {
      if (fishingMiniGame.active) {
        fishingMiniGame.active = false;
        document.getElementById('pp-fish-tension-hud')?.classList.add('hidden');
      }
      closeAllExclusiveDrawers();
    }

    const numMap = { '1': 'hand', '2': 'watering', '3': 'axe', '4': 'shovel', '5': 'seed_bag', '6': 'rod', '7': 'hammer', '8': 'pickaxe' };
    if (numMap[k]) selectQuickTool(numMap[k], false, true);
  }, { capture: true });

  window.addEventListener('keyup', (e) => {
    const k = (e.key || '').toLowerCase();
    if (e.key === 'Shift' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') player.keys.shift = false;
    if (e.code === 'Space' || e.code === 'KeyE' || k === 'e' || e.key === 'ㄷ') fishingMiniGame.holding = false;
    if (matchUpKey(e)) player.keys.w = false;
    if (matchDownKey(e)) player.keys.s = false;
    if (matchLeftKey(e)) player.keys.a = false;
    if (matchRightKey(e)) player.keys.d = false;
  }, { capture: true });

  window.addEventListener('blur', () => {
    player.keys.w = false;
    player.keys.a = false;
    player.keys.s = false;
    player.keys.d = false;
    player.keys.shift = false;
  });

  // ==================== STEP 1: 모바일 가상 조이스틱 & D-Pad 통합 바인딩 (Touch + Pointer + Window 끝까지 추적) ====================
  const joyZone = document.getElementById('pp-joystick-zone');
  const joyBase = document.getElementById('pp-joy-base');
  const joyKnob = document.getElementById('pp-joy-knob');

  const resetJoy = () => {
    joystick.active = false;
    joystick.pointerId = null;
    joystick.touchId = null;
    joystick.vecX = 0;
    joystick.vecY = 0;
    if (joyKnob) joyKnob.style.transform = 'translate(0px, 0px)';
    joyBase?.classList.remove('is-active');
    joyZone?.classList.remove('active');
  };

  // 조이스틱 원 중심 기준 (dx, dy) 계산: 스틱 드래그와 상·하·좌·우(▲▼◀▶) D-Pad 가장자리 탭 모두 즉시 반응!
  const updateJoyFromClient = (clientX, clientY) => {
    const refEl = joyBase || joyZone;
    if (!refEl) return;
    const rect = refEl.getBoundingClientRect();
    const centerX = rect.left + rect.width * 0.5;
    const centerY = rect.top + rect.height * 0.5;
    let dx = clientX - centerX;
    let dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);
    const maxR = joystick.maxRadius || 46;

    if (dist < 5) {
      joystick.vecX = 0;
      joystick.vecY = 0;
      if (joyKnob) joyKnob.style.transform = 'translate(0px, 0px)';
      return;
    }

    // D-Pad 가장자리 가벼운 탭도 즉시 충분한 이동 속도가 나오도록 보정
    const clampedDist = Math.min(dist, maxR);
    const ux = dx / dist;
    const uy = dy / dist;
    const visualX = ux * clampedDist;
    const visualY = uy * clampedDist;
    if (joyKnob) {
      joyKnob.style.transform = `translate(${visualX.toFixed(1)}px, ${visualY.toFixed(1)}px)`;
    }

    const normMag = Math.min(1.0, Math.max(0.45, dist / maxR));
    joystick.vecX = ux * normMag;
    joystick.vecY = uy * normMag;
  };

  const isClientInsideJoyZone = (clientX, clientY) => {
    if (!joyZone) return false;
    const r = joyZone.getBoundingClientRect();
    return r.width > 0 && clientX >= r.left - 8 && clientX <= r.right + 8 && clientY >= r.top - 8 && clientY <= r.bottom + 8;
  };

  if (joyZone && joyKnob) {
    // 1) TouchEvent (모바일 PWA / iOS / Android 최우선 처리 + 배경 카메라 가로채기 100% 차단)
    joyZone.addEventListener('touchstart', (e) => {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      unlockMovementOnPlayerInput();
      const t = e.changedTouches[0];
      if (!t) return;
      joystick.active = true;
      joystick.touchId = t.identifier;
      joystick.pointerId = null;
      joyBase?.classList.add('is-active');
      joyZone?.classList.add('active');
      updateJoyFromClient(t.clientX, t.clientY);
    }, { passive: false });

    // 손가락이 조이스틱 원 밖으로 벗어나도 window 레벨에서 joystick.touchId를 끝까지 추적!
    window.addEventListener('touchmove', (e) => {
      if (!joystick.active || joystick.touchId === null || joystick.touchId === undefined) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === joystick.touchId) {
          if (e.cancelable) e.preventDefault();
          updateJoyFromClient(t.clientX, t.clientY);
          break;
        }
      }
    }, { passive: false });

    const endJoyTouchGlobal = (e) => {
      if (joystick.touchId === null || joystick.touchId === undefined) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === joystick.touchId) {
          resetJoy();
          break;
        }
      }
    };
    window.addEventListener('touchend', endJoyTouchGlobal, { passive: true });
    window.addEventListener('touchcancel', endJoyTouchGlobal, { passive: true });

    // 2) PointerEvent 통합 지원 (PC 마우스 드래그 및 TouchEvent 미발생 하이브리드 웹뷰 완벽 호환)
    joyZone.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (joystick.touchId !== null && joystick.touchId !== undefined) return;
      if (e.cancelable) e.preventDefault();
      unlockMovementOnPlayerInput();
      joystick.active = true;
      joystick.pointerId = e.pointerId;
      joyBase?.classList.add('is-active');
      joyZone?.classList.add('active');
      joyZone.setPointerCapture?.(e.pointerId);
      updateJoyFromClient(e.clientX, e.clientY);
    });

    window.addEventListener('pointermove', (e) => {
      if (!joystick.active || joystick.pointerId === null || e.pointerId !== joystick.pointerId) return;
      updateJoyFromClient(e.clientX, e.clientY);
    });

    const endJoyPointerGlobal = (e) => {
      if (joystick.pointerId !== null && e.pointerId === joystick.pointerId) {
        resetJoy();
      }
    };
    window.addEventListener('pointerup', endJoyPointerGlobal);
    window.addEventListener('pointercancel', endJoyPointerGlobal);
  }

  let isPointerDownOnCanvas = false;
  let camTouchId = null;
  wrap.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (state.decorateMode) removeAimedPlacedItem();
  });

  // 오른손 엄지 카메라 드래그(360° 좌우 + 5°~48° 상하) & 두 손가락 핀치 줌(3.5m~16.0m)
  const activeCamTouches = new Map();
  let touchPinchStartDist = 0;
  let touchPinchStartCamDist = DEFAULT_CAM_DIST;
  let touchPinchStartPhotoPct = 58;

  wrap.addEventListener('touchstart', (e) => {
    ambientAudio.startIfAllowed();
    if (fishingMiniGame.active) {
      fishingMiniGame.holding = true;
      return;
    }
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === joystick.touchId || isClientInsideJoyZone(t.clientX, t.clientY)) continue;
      activeCamTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
      if (activeCamTouches.size === 2) {
        const pts = Array.from(activeCamTouches.values());
        touchPinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        touchPinchStartCamDist = camRig.targetDist;
        touchPinchStartPhotoPct = photoMode.zoomPct;
        player.draggingLook = false;
        isPointerDownOnCanvas = false;
        camTouchId = null;
      } else if (camTouchId === null && activeCamTouches.size === 1) {
        camTouchId = t.identifier;
        isPointerDownOnCanvas = true;
        const lp = mapClientToLogical(t.clientX, t.clientY);
        pointerNdc.x = (lp.x / Math.max(1, lp.width)) * 2 - 1;
        pointerNdc.y = -(lp.y / Math.max(1, lp.height)) * 2 + 1;
        player.draggingLook = true;
        player.dragMovedPx = 0;
        player.lastPointerX = lp.x;
        player.lastPointerY = lp.y;
        if (state.decorateMode && (state.builderTab === 'terraform' || state.builderTab === 'trails')) {
          executeBuilderClick();
        }
      }
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (activeCamTouches.has(t.identifier)) {
        activeCamTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
      }
    }
    if (activeCamTouches.size >= 2 && touchPinchStartDist > 0) {
      const pts = Array.from(activeCamTouches.values());
      const curD = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const diff = curD - touchPinchStartDist;
      lastManualLookAt = performance.now();
      if (photoMode.active) {
        applyPhotoZoomPercent(touchPinchStartPhotoPct + diff * 0.25);
      } else {
        camRig.targetDist = THREE.MathUtils.clamp(touchPinchStartCamDist - diff * 0.028, MIN_CAM_DIST, MAX_CAM_DIST);
      }
      return;
    }
    if (camTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier !== camTouchId || t.identifier === joystick.touchId) continue;
      const lp = mapClientToLogical(t.clientX, t.clientY);
      pointerNdc.x = (lp.x / Math.max(1, lp.width)) * 2 - 1;
      pointerNdc.y = -(lp.y / Math.max(1, lp.height)) * 2 + 1;
      const dx = lp.x - player.lastPointerX;
      const dy = lp.y - player.lastPointerY;
      player.lastPointerX = lp.x;
      player.lastPointerY = lp.y;
      player.dragMovedPx += Math.hypot(dx, dy);
      if (player.dragMovedPx > 3) lastManualLookAt = performance.now();
      if (!state.decorateMode || (state.builderTab !== 'terraform' && state.builderTab !== 'trails')) {
        camRig.targetYaw -= dx * 0.007;
        if (photoMode.active) {
          photoMode.targetPitchDeg = THREE.MathUtils.clamp(photoMode.targetPitchDeg + dy * 0.28, 4.0, 52.0);
        } else {
          camRig.targetPitchDeg = THREE.MathUtils.clamp(camRig.targetPitchDeg + dy * 0.34, MIN_CAM_PITCH_DEG, MAX_CAM_PITCH_DEG);
        }
      }
      break;
    }
  }, { passive: true });

  const endCamTouch = (e) => {
    fishingMiniGame.holding = false;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      activeCamTouches.delete(t.identifier);
      if (activeCamTouches.size < 2) {
        touchPinchStartDist = 0;
      }
      if (t.identifier === camTouchId) {
        const moved = player.dragMovedPx;
        camTouchId = null;
        player.draggingLook = false;
        if (isPointerDownOnCanvas && moved < 12 && !photoMode.active && !fishingMiniGame.active) {
          if (state.decorateMode) {
            if (state.builderTab === 'landscape' || state.builderTab === 'structures') executeBuilderClick();
          } else {
            const aimed = getAimedObject(14);
            if (aimed) handleContextInteraction(aimed);
          }
        }
        isPointerDownOnCanvas = false;
      }
    }
  };
  window.addEventListener('touchend', endCamTouch, { passive: true });
  window.addEventListener('touchcancel', endCamTouch, { passive: true });

  wrap.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || e.button === 2) return;
    if (e.pointerId === joystick.pointerId || isClientInsideJoyZone(e.clientX, e.clientY)) return;
    ambientAudio.startIfAllowed();
    if (fishingMiniGame.active) {
      fishingMiniGame.holding = true;
      return;
    }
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
    if (e.pointerType === 'touch') return;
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
        camRig.targetDist = THREE.MathUtils.clamp(camRig.targetDist - diff * 0.03, MIN_CAM_DIST, MAX_CAM_DIST);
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
        camRig.targetYaw -= dx * 0.007;
        if (photoMode.active) {
          photoMode.targetPitchDeg = THREE.MathUtils.clamp(photoMode.targetPitchDeg + dy * 0.28, 4.0, 52.0);
        } else {
          camRig.targetPitchDeg = THREE.MathUtils.clamp(camRig.targetPitchDeg + dy * 0.34, MIN_CAM_PITCH_DEG, MAX_CAM_PITCH_DEG);
        }
      }
    }
  });

  const endTouchOrPointer = (e) => {
    if (e.pointerType === 'touch') return;
    fishingMiniGame.holding = false;
    activeTouchPoints.delete(e.pointerId);
    if (activeTouchPoints.size < 2) {
      photoMode.pinchActive = false;
    }
    if (e.pointerId === player.dragPointerId) {
      const moved = player.dragMovedPx;
      player.draggingLook = false;
      player.dragPointerId = null;
      if (isPointerDownOnCanvas && moved < 9 && !photoMode.active && !fishingMiniGame.active) {
        if (petitFeatures?.isPlanetMakerActive() && planetRefs?.floorMeshes?.length) {
          raycaster.setFromCamera(pointerNdc, camera);
          const fHits = raycaster.intersectObjects(planetRefs.floorMeshes, true);
          if (fHits.length > 0) {
            petitFeatures.handlePlanetMakerGridPaint(fHits[0].point.x, fHits[0].point.z);
          }
        } else if (state.decorateMode) {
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
      lastManualLookAt = performance.now();
      const delta = THREE.MathUtils.clamp(e.deltaY * 0.0055, -1.6, 1.6);
      camRig.targetDist = THREE.MathUtils.clamp(camRig.targetDist + delta, MIN_CAM_DIST, MAX_CAM_DIST);
    }
  }, { passive: true });

  document.getElementById('pp-btn-cam-preset')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (photoMode.active) togglePhotoMode(false);
    applyCameraViewPreset((camRig.presetIdx || 0) + 1, true);
  });

  const closeMoreDrawer = () => {
    document.getElementById('pp-more-menu-drawer')?.classList.add('hidden');
  };

  document.getElementById('pp-top-more')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const drawer = document.getElementById('pp-more-menu-drawer');
    if (drawer) drawer.classList.toggle('hidden');
  });

  document.addEventListener('click', (e) => {
    const drawer = document.getElementById('pp-more-menu-drawer');
    if (!drawer || drawer.classList.contains('hidden')) return;
    if (!drawer.contains(e.target) && !e.target.closest?.('#pp-top-more')) {
      drawer.classList.add('hidden');
    }
  });

  document.getElementById('pp-btn-dev-toggle')?.addEventListener('click', () => {
    closeMoreDrawer();
    toggleDevMode();
  });

  document.getElementById('pp-lv-pill-btn')?.addEventListener('click', () => {
    closeMoreDrawer();
    petitFeatures?.openTreeTimelineModal();
  });
  document.getElementById('pp-top-subdome-warp')?.addEventListener('click', () => {
    closeMoreDrawer();
    if (state.currentZone !== 'planet') {
      showToast('수족관 마을에서 서쪽 온실 농장으로 이동할 수 있어요!');
      return;
    }
    // 서쪽 유리문 바로 앞(x=-55.5)으로 안내하여 자동 개폐 유리문을 걸어서 통과해 온실 텃밭(x=-79.5..-88.5)까지 한눈에 보이게 배치!
    player.pos.set(-55.5, getTerrainHeightWorld(-55.5, 0), 0.0);
    player.facingYaw = -Math.PI * 0.5;
    camRig.targetYaw = Math.PI * 0.5;
    camRig.yaw = Math.PI * 0.5;
    camRig.focus.set(-55.5, 0.92, 0.0);
    showToast('🌱 서쪽 온실 농장 자동 유리문 앞이에요! 앞으로 걸어 들어가 비옥한 온실 흙고랑을 가꾸어 보세요!');
  });
  document.getElementById('pp-top-deepsea-dive')?.addEventListener('click', () => {
    closeMoreDrawer();
    deepSeaCtrl?.enterDeepSeaHuntingZone();
  });
  document.getElementById('pp-top-lumiphone')?.addEventListener('click', () => {
    closeMoreDrawer();
    petitFeatures?.openLumiPhone('home');
  });
  document.getElementById('pp-top-tree-tree')?.addEventListener('click', () => {
    closeMoreDrawer();
    petitFeatures?.openTreeTimelineModal();
  });
  document.getElementById('pp-top-planet-maker')?.addEventListener('click', () => {
    closeMoreDrawer();
    petitFeatures?.togglePlanetMaker(true);
  });
  document.getElementById('pp-top-broadcast')?.addEventListener('click', () => {
    closeMoreDrawer();
    petitFeatures?.openMorningBroadcast();
  });

  document.getElementById('pp-top-shop')?.addEventListener('click', () => { closeMoreDrawer(); systems.openSubAppModal('sea_shop'); });
  document.getElementById('pp-top-alchemy')?.addEventListener('click', () => { closeMoreDrawer(); systems.openSubAppModal('unique_alchemy'); });
  document.getElementById('pp-top-bgm')?.addEventListener('click', () => {
    const on = ambientAudio.toggle();
    updateHUD();
    showToast(on ? '🎵 수중 하프·칼림바 리버브 BGM ON!' : '🔇 BGM 일시정지');
  });

  document.getElementById('pp-btn-snap')?.addEventListener('click', () => {
    if (photoStudioCtrl) {
      closeAllExclusiveDrawers('photo');
      photoStudioCtrl.enterCommemorativeStudio({});
    } else {
      togglePhotoMode();
    }
  });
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

  document.querySelectorAll('[data-toggle-diary]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('pp-mission-tracker')?.classList.toggle('collapsed');
    });
  });

  document.getElementById('pp-hud-findway-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    alignCompassToMissingGoal();
    const tgt = farmGardenNav?.findActiveQuestTarget('');
    if (tgt) farmGardenNav.startAutoWalkTo(tgt.x, tgt.z, tgt.label, tgt.stopDist);
  });
  document.getElementById('pp-mission-tracker')?.addEventListener('click', () => {
    systems.openSubAppModal('missions');
  });
  document.getElementById('pp-tree-title-pill')?.addEventListener('click', () => systems.openSubAppModal('wish_tree'));

  document.getElementById('pp-top-neighbors')?.addEventListener('click', () => { closeMoreDrawer(); systems.openSubAppModal('neighbor_visit'); });
  document.getElementById('pp-top-gallery')?.addEventListener('click', () => { closeMoreDrawer(); systems.openSubAppModal('gallery'); });
  document.getElementById('pp-top-bag')?.addEventListener('click', () => { closeMoreDrawer(); systems.openSubAppModal('mat_bag'); });
  document.getElementById('pp-top-mobile-qr')?.addEventListener('click', () => { closeMoreDrawer(); systems.openSubAppModal('mobile_qr'); });
  document.getElementById('pp-top-settings')?.addEventListener('click', () => { closeMoreDrawer(); systems.openSubAppModal('settings'); });

  const requestLandscapeFullscreen = () => {
    const el = document.documentElement;
    if (!document.fullscreenElement) {
      (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el)?.catch?.(() => {});
      screen.orientation?.lock?.('landscape').catch?.(() => {});
    } else {
      document.exitFullscreen?.().catch?.(() => {});
    }
  };
  document.getElementById('pp-btn-title-fs')?.addEventListener('click', requestLandscapeFullscreen);
  document.getElementById('pp-btn-portrait-fs')?.addEventListener('click', () => {
    requestLandscapeFullscreen();
    document.getElementById('pp-portrait-rotate-overlay')?.classList.add('dismissed');
  });
  document.getElementById('pp-btn-portrait-dismiss')?.addEventListener('click', () => {
    document.getElementById('pp-portrait-rotate-overlay')?.classList.add('dismissed');
  });
  document.getElementById('pp-btn-title-qr')?.addEventListener('click', () => systems.openSubAppModal('mobile_qr'));
  document.getElementById('pp-btn-title-bgm')?.addEventListener('click', (e) => {
    const on = ambientAudio.toggle();
    e.currentTarget.classList.toggle('muted', !on);
    updateHUD();
    showToast(on ? '🎵 바닷속 하프·칼림바 멜로디 ON!' : '🔇 멜로디 일시정지');
  });

  document.getElementById('pp-btn-compass')?.addEventListener('click', () => {
    if (photoMode.active) togglePhotoMode(false);
    state.precisionFarmMode = !state.precisionFarmMode;
    alignCompassToMissingGoal();
    updateHUD();
  });
  document.getElementById('pp-btn-zone-toggle')?.addEventListener('click', () => enterOrExitHouse('planet'));

  document.getElementById('pp-btn-mini-wardrobe')?.addEventListener('click', () => openDressupStudio());
  document.getElementById('pp-btn-decorate-open')?.addEventListener('click', () => toggleBuilderMode(true));

  document.getElementById('pp-bd-rot-btn')?.addEventListener('click', () => {
    state.previewRotY = ((state.previewRotY || 0) + Math.PI / 2) % (Math.PI * 2);
  });
  document.getElementById('pp-bd-expand-btn')?.addEventListener('click', () => openModal('pp-modal-expand'));
  document.getElementById('pp-bd-close-btn')?.addEventListener('click', () => toggleBuilderMode(false));

  document.getElementById('pp-mini-toolbox-badge')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (radialWheelOpen) closeRadialWheel();
    else openRadialWheel();
  });
  document.getElementById('pp-btn-radial-toggle')?.addEventListener('click', (e) => {
    trigger3DButtonJellyPop(e.currentTarget);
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
        pill.innerHTML = isToolUnlocked(t.id)
          ? `${uiArtIcon(getToolArtName(t.id), 18)}<span>${t.name} · ${t.sub}</span>`
          : `<span>${t.unlockHint || ''}</span>`;
      }
    });
    slot.addEventListener('click', (e) => {
      e.stopPropagation();
      if (selectQuickTool(slot.dataset.rtool, false, true)) closeRadialWheel();
    });
  });

  document.getElementById('pp-main-action-btn')?.addEventListener('click', (e) => {
    trigger3DButtonJellyPop(e.currentTarget);
    handleContextInteraction();
  });
  document.getElementById('pp-target-marker')?.addEventListener('click', () => handleContextInteraction());

  document.getElementById('pp-wq-water-btn')?.addEventListener('click', () => {
    const wtPos = new THREE.Vector3(0, getTerrainHeightWorld(0, 0), 0);
    if ((state.worldTree?.level || 0) === 0) {
      if (systems.plantWishSeedInBed()) {
        triggerPlayerAction('seed_scatter', 0.85);
        spawnSeedArcParticles(player.pos, wtPos);
        petitFeatures?.startTreeGrowthCutscene(1);
      }
    } else {
      if (!isToolUnlocked('watering')) {
        showToast('💧 진주 해수 정제기에서 첫 생명수를 여과하면 물뿌리개가 해금됩니다!');
        return;
      }
      selectQuickTool('watering', true);
      if (systems.waterWishTree()) {
        triggerPlayerAction('water_pour', 0.92);
        spawnVolumetricWaterPourVFX(player.pos, wtPos);
        storyNpcCtrl?.onWorldTreeWateredOrGrown();
        petitFeatures?.startTreeGrowthCutscene(Math.max(1, (state.worldTree?.level || 1) + 1));
      }
    }
  });
  document.getElementById('pp-wq-dna-btn')?.addEventListener('click', () => petitFeatures?.openTreeTimelineModal());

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
    spawnBurst(player.pos, '#F4D35E', 20);
    showToast('💛 응원 진주 하트 전송! (+100 G)');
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

// ==================== 메인 루프 ====================
// ==================== STEP 2.1: 실시간 카메라 시야 가림 객체 반투명 페이드 (60FPS GC-Zero 실린더 시선 판정) ====================
const _occActiveGroups = new Set();

function pointToSegmentDistXZ(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 0.0001) return { dist: Math.hypot(px - ax, pz - az), t: 0 };
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / lenSq));
  const cx = ax + vx * t;
  const cz = az + vz * t;
  return { dist: Math.hypot(px - cx, pz - cz), t };
}

// STEP 2.3: 주인공이 절대 가려지지 않는 강제 X-Ray 투시 & 카메라 반경 4.5m 근접 메쉬 페이드 (transparent=true, depthWrite=false, opacity=0.12)
function setGroupFadeOpacity(grp, targetOpacity, dt) {
  if (!grp) return;
  const cur = grp.userData._occOpacity !== undefined ? grp.userData._occOpacity : 1.0;
  const next = THREE.MathUtils.lerp(cur, targetOpacity, Math.min(1, dt * 12.0));
  if (Math.abs(next - cur) < 0.004 && Math.abs(next - targetOpacity) < 0.01) {
    grp.userData._occOpacity = targetOpacity;
  } else {
    grp.userData._occOpacity = next;
  }
  const op = grp.userData._occOpacity;
  const isFaded = op < 0.985;
  grp.traverse((n) => {
    if (!n.isMesh) return;
    const mats = Array.isArray(n.material) ? n.material : [n.material];
    for (const m of mats) {
      if (!m) continue;
      if (m.userData._baseOpacity === undefined) {
        m.userData._baseOpacity = m.opacity !== undefined ? m.opacity : 1.0;
        m.userData._baseTransparent = Boolean(m.transparent);
        m.userData._baseDepthWrite = m.depthWrite !== undefined ? Boolean(m.depthWrite) : true;
      }
      if (isFaded) {
        if (!m.transparent || m.depthWrite) {
          m.transparent = true;
          m.depthWrite = false;
          m.needsUpdate = true;
        }
        m.opacity = m.userData._baseOpacity * op;
      } else {
        m.opacity = m.userData._baseOpacity;
        if (m.transparent !== m.userData._baseTransparent || m.depthWrite !== m.userData._baseDepthWrite) {
          m.transparent = m.userData._baseTransparent;
          m.depthWrite = m.userData._baseDepthWrite;
          m.needsUpdate = true;
        }
      }
    }
  });
}

function updateCameraOcclusionFade(dt) {
  if (!camera || state.currentZone !== 'planet') return;
  const camX = camera.position.x;
  const camZ = camera.position.z;
  const pX = player.pos.x;
  const pZ = player.pos.z;
  const fwdX = pX + Math.sin(player.facingYaw) * 3.0;
  const fwdZ = pZ + Math.cos(player.facingYaw) * 3.0;

  const candidates = [];
  for (const tr of treeEntities) {
    if (tr.mesh) candidates.push({ mesh: tr.mesh, x: tr.x, z: tr.z, r: 2.6 });
  }
  if (cabinHouseMesh) candidates.push({ mesh: cabinHouseMesh, x: STARTER_CABIN_POS.x, z: STARTER_CABIN_POS.z, r: 3.4 });
  if (seaShopMesh) candidates.push({ mesh: seaShopMesh, x: SEA_SHOP_POS.x, z: SEA_SHOP_POS.z, r: 3.2 });
  if (worldTreeMesh) candidates.push({ mesh: worldTreeMesh, x: 0, z: 0, r: 3.1 });
  for (const stCfg of REFINERY_STATIONS) {
    const stm = stationMeshes.get(stCfg.id);
    if (stm) candidates.push({ mesh: stm, x: stCfg.pos.x, z: stCfg.pos.z, r: 1.9 });
  }

  for (const c of candidates) {
    const seg1 = pointToSegmentDistXZ(c.x, c.z, camX, camZ, pX, pZ);
    const seg2 = pointToSegmentDistXZ(c.x, c.z, camX, camZ, fwdX, fwdZ);
    const camProx = Math.hypot(c.x - camX, c.z - camZ) < 4.5;
    const hit1 = seg1.t > 0.04 && seg1.t < 0.96 && seg1.dist < c.r;
    const hit2 = seg2.t > 0.04 && seg2.t < 0.88 && seg2.dist < (c.r * 0.88);
    if (hit1 || hit2 || camProx) {
      _occActiveGroups.add(c.mesh);
      setGroupFadeOpacity(c.mesh, 0.12, dt);
    } else if (_occActiveGroups.has(c.mesh)) {
      setGroupFadeOpacity(c.mesh, 1.0, dt);
      if ((c.mesh.userData._occOpacity ?? 1.0) >= 0.99) {
        _occActiveGroups.delete(c.mesh);
      }
    }
  }
}

let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
  lastTime = now;
  const tSec = now * 0.001;

  // STEP 1~2 (v64): 백그라운드 탭 일시정지 방어 & Adaptive Quality Governor(60f FPS < 42 자동 경량화)
  if (lifecycleShield?.isPaused?.()) return;
  qualityGovernor.recordFrameDt(dt);
  if (renderer?.shadowMap) {
    renderer.shadowMap.autoUpdate = qualityGovernor.shouldUpdateShadowsThisFrame();
  }

  // STEP 1 (v29): 타이틀 화면(introActive) 동안 정지된 파란 벽지 대신 메인 3D 캔버스에서 『실시간 3D 라이브 수중 어항 디오라마 & 산호·진주 해변 스탠딩 무대』를 60FPS로 렌더링!
  isWorldPaused = Boolean(introActive);
  if (isWorldPaused) {
    if (!document.getElementById('pp-modal-subapp')?.classList.contains('hidden')) {
      tickVisible3DCardCanvases();
    }
    if (worldAvatarMesh) worldAvatarMesh.visible = false;
    if (worldTreeMesh) worldTreeMesh.visible = false;
    if (questNavRig) questNavRig.visible = false;
    for (const lvNpc of (storyNpcCtrl?.getLivingNPCs?.() || [])) {
      if (lvNpc.mesh) lvNpc.mesh.visible = false;
    }
    if (planetRefs?.waterUniforms) {
      planetRefs.waterUniforms.uWaterTime.value = tSec;
      if (planetRefs.waterUniforms.uOchreRatio) {
        planetRefs.waterUniforms.uOchreRatio.value = 0.0; // 타이틀 디오라마에서는 에메랄드·골드 어항 성소 색감 시연!
      }
    }
    if (oxygenPortalRig?.userData?.domeUniforms?.uTime) {
      oxygenPortalRig.userData.domeUniforms.uTime.value = tSec;
    }
    if (skyCreaturesRig?.userData) {
      const sc = skyCreaturesRig.userData;
      if (sc.cyanWhale) {
        const wAng = tSec * 0.075;
        sc.cyanWhale.position.set(Math.cos(wAng) * 72, 26 + Math.sin(tSec * 0.5) * 2.2, Math.sin(wAng) * 68);
        sc.cyanWhale.rotation.y = -wAng;
      }
      if (sc.skyOverWhale) {
        const oAng = -tSec * 0.062 + 1.8;
        sc.skyOverWhale.position.set(Math.cos(oAng) * 54, 48 + Math.sin(tSec * 0.45 + 1.2) * 2.0, Math.sin(oAng) * 52);
        sc.skyOverWhale.rotation.y = -oAng + Math.PI;
      }
      (sc.mantas || []).forEach((m) => {
        const ma = tSec * (m.speed || 0.12) + m.phase;
        m.mesh.position.set(Math.cos(ma) * m.radius, m.height + Math.sin(tSec * 1.2 + m.phase) * 1.1, Math.sin(ma) * m.radius);
        m.mesh.rotation.y = -ma;
      });
      if (sc.tropicalSchoolInstanced && Array.isArray(sc.tropicalFishMeta)) {
        const inst = sc.tropicalSchoolInstanced;
        const meta = sc.tropicalFishMeta;
        for (let i = 0; i < meta.length; i++) {
          const fm = meta[i];
          const ang = fm.baseAng + tSec * fm.speed;
          const wy = fm.baseY + Math.sin(tSec * 2.1 + fm.wobblePhase) * 0.65;
          _fishDummy.position.set(Math.cos(ang) * fm.rad, wy, Math.sin(ang) * fm.rad);
          _fishDummy.rotation.set(0, -ang, 0);
          _fishDummy.scale.setScalar(fm.scale);
          _fishDummy.updateMatrix();
          inst.setMatrixAt(i, _fishDummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
      }
    }
    if (stardustPoints) stardustPoints.rotation.y += dt * 0.025;
    titleDioramaCtrl?.tickTitleDiorama(dt, now);
    if (composer) composer.render();
    else if (renderer && scene && camera) renderer.render(scene, camera);
    return;
  }
  const decActiveNow = Boolean(mapDecoratorCtrl?.isActive?.());
  if (!decActiveNow) {
    if (worldAvatarMesh && !worldAvatarMesh.visible && !storyNpcCtrl?.isStoryCameraActive?.()) {
      worldAvatarMesh.visible = true;
    }
    if (worldTreeMesh && !worldTreeMesh.visible) {
      worldTreeMesh.visible = true;
    }
    for (const lvNpc of (storyNpcCtrl?.getLivingNPCs?.() || [])) {
      if (lvNpc.mesh && !lvNpc.mesh.visible) lvNpc.mesh.visible = true;
    }
  }

  // 비동기 GLB 로드 완료 시 프로시저럴 폴백 아바타 -> 리얼 3D GLB 아바타 즉시 핫스왑
  if (worldAvatarMesh?.userData?.glbRig && !worldAvatarMesh.userData.glbRig.isGLB) {
    const gKey = state.avatar?.gender === 'female' ? 'player_female' : 'player_male';
    if (isGLBReady(gKey) || isGLBReady('player')) {
      refreshAvatarVisuals();
    }
  }

  // 열린 모달 내 미베이킹 <img> 3D 스냅샷이 있을 때만 1회 하이드레이션 (평상시 GPU 부하 0%)
  if (!document.getElementById('pp-modal-subapp')?.classList.contains('hidden') || !document.getElementById('pp-modal-expand')?.classList.contains('hidden')) {
    tickVisible3DCardCanvases();
  }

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
      applyAvatarJointAnimation(dressupStudio.mesh, {
        studioIdle: true,
        moving: dressupStudio.sprintPreview,
        sprinting: dressupStudio.sprintPreview,
        horizontalSpeed: dressupStudio.sprintPreview ? 7.2 : 0.0,
        waterCurrentOn: dressupStudio.waterCurrentOn,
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

  // STEP 2 (v43): 쁘띠 플래닛식 [🏡 맵 꾸미기] 50° 쿼터뷰 에디터 가동 중에는 주인공/NPC 100% 숨김 & 에디터 전용 패닝/줌 카메라 제어!
  if (mapDecoratorCtrl?.tickMapDecorator(dt)) {
    if (planetRefs?.waterUniforms) {
      planetRefs.waterUniforms.uWaterTime.value = tSec;
    }
    if (composer) composer.render();
    else if (renderer && scene && camera) renderer.render(scene, camera);
    return;
  }

  // ==================== STEP 2.3: 어종 등급별 반항 파동(Pull-back Tension) 심해 해류 낚시 ====================
  if (fishingMiniGame.active) {
    triggerPlayerAction('rod_fish_tension', 0.25);
    const grade = fishingMiniGame.fishGrade;
    const freq = grade === 'legendary' ? 3.2 : grade === 'rare' ? 2.4 : 1.7;
    fishingMiniGame.surgePhase += dt * freq;
    const wave = Math.sin(fishingMiniGame.surgePhase);
    const surgeThreshold = grade === 'legendary' ? 0.28 : grade === 'rare' ? 0.52 : 0.75;
    fishingMiniGame.isSurging = wave > surgeThreshold;

    const surgeBadge = document.getElementById('pp-fish-surge-badge');
    if (surgeBadge) {
      if (fishingMiniGame.isSurging) {
        surgeBadge.className = 'pp-fish-surge-badge surge';
        surgeBadge.textContent = '🌊 물고기가 거세게 반항 중! 잠시 버티거나 리듬에 맞춰 당기세요!';
      } else {
        surgeBadge.className = 'pp-fish-surge-badge calm';
        surgeBadge.textContent = '✨ 잔잔한 해류 타이밍! 지금 꾹 길게 눌러 감아 올리세요!';
      }
    }

    if (fishingMiniGame.holding) {
      const pullGain = fishingMiniGame.isSurging
        ? (grade === 'legendary' ? 14 : grade === 'rare' ? 24 : 36)
        : (grade === 'legendary' ? 46 : grade === 'rare' ? 54 : 64);
      fishingMiniGame.tension = Math.min(100, fishingMiniGame.tension + dt * pullGain);
    } else {
      const pullBack = fishingMiniGame.isSurging
        ? (grade === 'legendary' ? 32 : grade === 'rare' ? 22 : 14)
        : 10;
      fishingMiniGame.tension = Math.max(6, fishingMiniGame.tension - dt * pullBack);
    }

    const fillEl = document.getElementById('pp-fish-tension-fill');
    const txtEl = document.getElementById('pp-fish-tension-pct');
    if (fillEl) {
      fillEl.style.borderColor = fishingMiniGame.isSurging ? '#EF476F' : '#48CAE4';
      fillEl.style.transform = `scale(${(0.55 + (fishingMiniGame.tension / 100) * 0.45).toFixed(3)})`;
    }
    if (txtEl) txtEl.textContent = `💧 ${Math.round(fishingMiniGame.tension)}%`;
    if (fishingMiniGame.tension >= 100) {
      completeHoldTensionFishingCatch();
    }
  }

  // ==================== STEP 1.3: 원정 구역 실시간 산소(O₂) 소모 · 산소 간헐천 회복 · 20% 저산소 경고 비네트 & 호흡음 ====================
  const maskTierNum = state.devMode ? 2 : (state.oxygenMaskTier || 0);
  const lowO2Vignette = document.getElementById('pp-low-o2-vignette');
  if (maskTierNum >= 1 && !introActive) {
    const tierSpec = OXYGEN_MASK_TIERS.find((t) => t.tier === maskTierNum) || OXYGEN_MASK_TIERS[0];

    // 원정지 내 산소 간헐천(Air Geyser) 근처에 서 있으면 보글보글 산소 급속 회복!
    const activeGeysers = state.currentZone === 'sky_island'
      ? (skyIslandRefs?.airGeysers || [])
      : state.currentZone === 'abyss_trench'
        ? (abyssTrenchRefs?.airGeysers || [])
        : [];
    let nearAirGeyser = false;
    for (const ag of activeGeysers) {
      if (ag.mesh?.userData?.plume) ag.mesh.userData.plume.rotation.y += dt * 2.2;
      if (Math.hypot(player.pos.x - ag.x, player.pos.z - ag.z) < 2.3) {
        nearAirGeyser = true;
      }
    }

    if (nearAirGeyser) {
      state.oxygenPct = Math.min(100, (state.oxygenPct ?? 100) + dt * 38.0);
      if (now - airGeyserToastCooldown > 4000 && state.oxygenPct < 98) {
        airGeyserToastCooldown = now;
        showToast('💧 산소 간헐천 공기방울로 산소를 빠르게 보충하는 중입니다!');
      }
    } else if (state.currentZone === 'sky_island') {
      state.oxygenPct = Math.max(0, (state.oxygenPct ?? 100) - (state.devMode ? 0.05 : tierSpec.drainSkyIslandPerSec) * dt);
    } else if (state.currentZone === 'abyss_trench') {
      state.oxygenPct = Math.max(0, (state.oxygenPct ?? 100) - (state.devMode ? 0.05 : tierSpec.drainAbyssPerSec) * dt);
    } else {
      state.oxygenPct = Math.min(100, (state.oxygenPct ?? 100) + dt * 22.0);
    }

    const o2Int = Math.round(state.oxygenPct);
    const isLowO2 = (state.currentZone === 'sky_island' || state.currentZone === 'abyss_trench') && o2Int <= 20 && o2Int > 0;
    lowO2Vignette?.classList.toggle('hidden', !isLowO2);
    if (isLowO2 && now - lowO2BeepCooldown > 1400) {
      lowO2BeepCooldown = now;
      ambientAudio.playLowOxygenAlertBeep();
    }

    // 산소 고갈(0%) 시 아이템 손실 0% + 중앙 세계수 광장으로 자동 구조 복귀!
    if (state.oxygenPct <= 0 && (state.currentZone === 'sky_island' || state.currentZone === 'abyss_trench')) {
      state.oxygenPct = 100;
      warpToExpeditionZone('planet', true);
      showToast('💧 산소가 고갈되어 안전 구조 버블이 발동했습니다! (채집 아이템 100% 보존 · 중앙 세계수 광장 복귀)');
    }

    const o2ValEl = document.getElementById('pp-o2-val');
    const o2PillEl = document.getElementById('pp-o2-ring-pill');
    const headBadgeEl = document.getElementById('pp-head-o2-badge');
    if (o2ValEl) o2ValEl.textContent = `${o2Int}%`;
    if (o2PillEl) o2PillEl.classList.toggle('low-o2', o2Int <= 20);

    if (headBadgeEl) {
      const showHeadO2 = state.currentZone === 'sky_island' || state.currentZone === 'abyss_trench' || o2Int < 99;
      if (showHeadO2 && camera) {
        const vp = getLogicalViewport();
        const hp = _tempVec1.set(player.pos.x, player.pos.y + 1.92, player.pos.z).project(camera);
        if (hp.z < 1) {
          headBadgeEl.style.left = `${(hp.x * 0.5 + 0.5) * vp.width}px`;
          headBadgeEl.style.top = `${(-hp.y * 0.5 + 0.5) * vp.height}px`;
          headBadgeEl.textContent = `💧 O₂ ${o2Int}%`;
          headBadgeEl.classList.remove('hidden');
        } else {
          headBadgeEl.classList.add('hidden');
        }
      } else {
        headBadgeEl.classList.add('hidden');
      }
    }
  } else {
    lowO2Vignette?.classList.add('hidden');
    document.getElementById('pp-head-o2-badge')?.classList.add('hidden');
  }

  // ==================== STEP 2.1: 45~90초 스마트 자원 리스폰 & scale 0.0 ➔ 1.0 물방울 파문 탄성 애니메이션 ====================
  for (let i = pendingRespawns.length - 1; i >= 0; i--) {
    const item = pendingRespawns[i];
    item.remainingSec -= dt;
    if (item.remainingSec <= 0) {
      pendingRespawns.splice(i, 1);
      if (item.depletedRockMesh && worldGroup) {
        worldGroup.remove(item.depletedRockMesh);
        disposeObject3DTree(item.depletedRockMesh);
      }
      resourceNodeMgr?.clearCooldown(`${item.zone}:${item.id}`);
      if (state.currentZone === item.zone && worldGroup && !state.visitingVillageId) {
        const snap = item.snap;
        const m = snap.kind === 'seawater_scoop'
          ? buildSeawaterScoopMarkerMesh(snap.id)
          : (snap.kind === 'mineral_vein' || snap.kind === 'outside_rare')
            ? buildMineralVeinMesh(snap.id, snap.mineralType)
            : snap.kind === 'sand_spot'
              ? buildSandMoundMesh(snap.id)
              : snap.kind === 'shell_spot'
                ? buildShellNodeMesh(snap.id)
                : snap.kind === 'seaweed_spot'
                  ? buildSeaweedNodeMesh(snap.id)
                  : snap.kind === 'wildflower_spot'
                    ? buildWildflowerNodeMesh(snap.id)
                    : buildTwigNodeMesh(snap.id);
        const ry = snap.kind === 'seawater_scoop' ? -0.22 : getTerrainHeightWorld(snap.x, snap.z);
        m.position.set(snap.x, ry, snap.z);
        m.scale.setScalar(0.001);
        worldGroup.add(m);
        resourceNodes.push({ ...snap, mesh: m, isCollected: false });
        spawnShockwaveRing(new THREE.Vector3(snap.x, ry, snap.z), '#80FFDB', 0.2, 1.9, 0.70, 0.08);
        elasticRespawnList.push({ mesh: m, age: 0, duration: 0.58 });
      }
    }
  }

  for (let i = elasticRespawnList.length - 1; i >= 0; i--) {
    const er = elasticRespawnList[i];
    er.age += dt;
    const p = Math.min(1, er.age / er.duration);
    // 스프링 탄성 이징 (0.0 ➔ 1.14 ➔ 1.0)
    const c4 = (2 * Math.PI) / 3;
    const elasticScale = p === 0 ? 0.001 : p >= 1 ? 1.0 : Math.pow(2, -9 * p) * Math.sin((p * 9 - 0.75) * c4) + 1;
    er.mesh.scale.setScalar(Math.max(0.001, elasticScale));
    if (p >= 1) {
      er.mesh.scale.setScalar(1.0);
      elasticRespawnList.splice(i, 1);
    }
  }

  // ==================== 캐릭터 이동 + 실제 이동 속도(horizontalSpeed) 기반 정지/이동 판정 + 4단계 서브스테핑 강체 충돌 ====================
  const prevPosX = player.pos.x;
  const prevPosZ = player.pos.z;
  let ix = (player.keys.d ? 1 : 0) - (player.keys.a ? 1 : 0) + joystick.vecX;
  let iz = (player.keys.s ? 1 : 0) - (player.keys.w ? 1 : 0) + joystick.vecY;
  const mag = Math.hypot(ix, iz);
  let moving = false;

  const isRoyalSet = state.avatar?.parts?.dress === 'atlantis_royal_wings' || state.avatar?.parts?.acc === 'atlantis_royal_cape';
  const royalSpeedMult = isRoyalSet ? 1.30 : 1.0;
  const mealSpeedMult = staminaCtrl?.getSpeedMultiplier?.() || 1.0;
  // STEP 1 (v43): 포만감/기운 버프 타이머 · 꼬르륵 말풍선 투영 · 침대/썬베드/의자 무료 휴식(+8/초) 처리
  staminaCtrl?.tickStaminaAndHunger(dt, mag > 0.08);
  // STEP 4 & STEP 5 (v43): 서쪽 서브 어항 온실 자동 개폐 유리문 & 독립 3D 심해 산호초 입체 수영 + 물고기 타겟 락온 + 작살/버블어망 탄도 업데이트
  const inDeepSeaSwim = Boolean(deepSeaCtrl?.tickDeepSeaAndSubDome(dt, tSec, subDomeRig, neAirlockMesh));

  // STEP 2.1 (v29): 실제 이동 입력이 있을 때만 sprinting 판정 (가만히 서 있을 때 복장 때문에 sprinting이 true가 되어 달리던 버그 완전 차단!)
  const wantsSprint = Boolean(player.keys.shift || mag > 0.82 || isRoyalSet);
  player.sprinting = false;

  const canMoveNow = !introActive && !fishingMiniGame.active && !staminaCtrl?.isResting?.() && !aquariaSocialEngine?.isSocialMinigameOrCutsceneActive?.();
  const sinY = Math.sin(camRig.yaw);
  const cosY = Math.cos(camRig.yaw);
  const normIx = mag > 0.06 ? ix / Math.max(1, mag) : 0;
  const normIz = mag > 0.06 ? iz / Math.max(1, mag) : 0;
  const worldDirX = canMoveNow && mag > 0.06 ? (normIx * cosY + normIz * sinY) : 0;
  const worldDirZ = canMoveNow && mag > 0.06 ? (-normIx * sinY + normIz * cosY) : 0;

  const jetFinsMult = hyperAddictionEngine?.getMovementSpeedBonusMultiplier?.() || 1.0;
  const cosmeticBonus = computeCosmeticCollectionBonus(state.ownedCosmetics || []);
  const effSpeed = player.speed * (wantsSprint ? 1.18 : 1.0) * royalSpeedMult * mealSpeedMult * jetFinsMult * cosmeticBonus.moveSpeedMult;

  const locoStep = stepJuiceLocomotion(juiceLocoState, worldDirX, worldDirZ, effSpeed, dt, {
    isDeepSeaBoost: inDeepSeaSwim && wantsSprint
  });

  if (canMoveNow && locoStep.speed > 0.04) {
    moving = true;
    const SUBSTEPS = 4;
    const stepDx = locoStep.dx / SUBSTEPS;
    const stepDz = locoStep.dz / SUBSTEPS;
    for (let s = 0; s < SUBSTEPS; s++) {
      const resolved = projectWallSlideMove(player.pos.x, player.pos.z, player.pos.x + stepDx, player.pos.z + stepDz, resolveRigidCollisions);
      player.pos.x = resolved.x;
      player.pos.z = resolved.z;
    }

    player.facingYaw = juiceLocoState.yaw;
    player.bobPhase = juiceLocoState.walkPhase;

    if (locoStep.shouldEmitStepPuff && state.currentZone !== 'indoor') {
      spawnFootstepBubbleTrail(player.pos, isRoyalSet || inDeepSeaSwim);
    }

    if (state.currentZone === 'planet' && !state.visitingVillageId) {
      // STEP 5 (v43): 동북쪽 심해 산호초 잠수 에어록(x=39.2, z=-39.2)에 걸어서 들어가면 즉시 독립 3D 심해 산호초 수영 사냥터로 출항!
      if (Math.hypot(player.pos.x - NORTHEAST_DIVE_AIRLOCK_POS.x, player.pos.z - NORTHEAST_DIVE_AIRLOCK_POS.z) < 2.25) {
        deepSeaCtrl?.enterDeepSeaHuntingZone();
      } else if (Math.hypot(player.pos.x - GEYSER_PORTAL_POS.x, player.pos.z - GEYSER_PORTAL_POS.z) < 1.85 && (state.devMode || (state.story?.stage || 0) >= 5)) {
        warpToExpeditionZone('sky_island');
      } else if (Math.hypot(player.pos.x - ABYSS_PORTAL_POS.x, player.pos.z - ABYSS_PORTAL_POS.z) < 1.95 && (state.devMode || (state.story?.stage || 0) >= 5)) {
        warpToExpeditionZone('abyss_trench');
      }
    } else if (state.currentZone === 'sky_island' && Math.hypot(player.pos.x, player.pos.z - 13.8) < 1.75) {
      warpToExpeditionZone('planet');
    } else if (state.currentZone === 'abyss_trench' && Math.hypot(player.pos.x, player.pos.z + 14.2) < 1.75) {
      warpToExpeditionZone('planet');
    }

    if (!player.draggingLook && !photoMode.active && !state.decorateMode && !cocoCloseupActive && alchemyCloseupTimer <= 0 && (now - lastManualLookAt > 2500) && normIz <= 0.35) {
      // STEP 3.1: 유저 수동 드래그 후 2.5초 유예 뒤, 걸어갈 때만 진행 방향 등 뒤를 부드럽게 추종
      const behindPlayerYaw = player.facingYaw + Math.PI;
      const yawErr = shortestAngleDiff(camRig.targetYaw, behindPlayerYaw);
      camRig.targetYaw += yawErr * Math.min(1, dt * 2.6 * Math.min(1, Math.abs(normIx) * 0.7 + 0.65));
    }
  }

  // STEP 1 & STEP 3 & STEP 4: 스마트 자동 보행(수동 입력 시 0.01초 내 즉시 해제) + 화원 점선 라벨 + 4대 3D 수확 VFX
  const autoMoved = farmGardenNav?.tickFarmGardenAndNav(dt, tSec, mag > 0.06);
  if (autoMoved) moving = true;

  // STEP 2.1 (v29): 프레임 간 실제 수평 좌표 이동량 기반 horizontalSpeed 실측!
  // 벽에 막혀 서 있거나 아무 입력도 안 할 때(actualHorizontalSpeed < 0.05) 즉시 IDLE(정지 대기 숨쉬기 모션)로 전환!
  const distMovedXZ = Math.hypot(player.pos.x - prevPosX, player.pos.z - prevPosZ);
  // 순간 포탈/에어락 텔레포트(> 2.5m/frame)는 달리기 속도로 오인하지 않도록 필터링
  const actualHorizontalSpeed = distMovedXZ > 2.5 ? 0.0 : (distMovedXZ / Math.max(0.001, dt));
  moving = actualHorizontalSpeed >= 0.05;
  player.sprinting = moving && Boolean(wantsSprint || autoMoved || actualHorizontalSpeed >= 5.6);
  player.actualSpeed = actualHorizontalSpeed;

  // 다 자란 밭 작물 위 4각 황금 별빛 스파클(✦) 회전 반짝임!
  for (const cm of cropMeshes.values()) {
    const sps = cm?.userData?.cropCluster?.userData?.matureSparkles;
    if (sps) {
      sps.forEach((sp, idx) => {
        sp.rotation.y = tSec * 2.4 + idx;
        const sc = 0.85 + Math.sin(tSec * 4.5 + idx * 2) * 0.25;
        sp.scale.setScalar(sc);
      });
    }
  }

  const groundY = getTerrainHeightWorld(player.pos.x, player.pos.z);
  if (!inDeepSeaSwim && !staminaCtrl?.isResting?.()) {
    player.pos.y = THREE.MathUtils.lerp(player.pos.y, groundY, Math.min(1, dt * 18));
  } else if (inDeepSeaSwim) {
    headBubbleCooldown -= dt;
    if (headBubbleCooldown <= 0) {
      headBubbleCooldown = 0.24;
      spawnFootstepBubbleTrail(_tempVec1.set(player.pos.x, player.pos.y + 1.15, player.pos.z), true);
    }
  }

  if (worldAvatarMesh && !inDeepSeaSwim && !staminaCtrl?.isResting?.()) {
    worldAvatarMesh.position.y = player.pos.y + juiceLocoState.hopY;
    worldAvatarMesh.rotation.z = juiceLocoState.bankRoll;
    worldAvatarMesh.rotation.x = juiceLocoState.sprintPitch;
    worldAvatarMesh.scale.set(juiceLocoState.scaleX, juiceLocoState.scaleY, juiceLocoState.scaleZ);
  }
  if (inDeepSeaSwim && camera && Math.abs(juiceLocoState.deepSeaFovBoost) > 0.05) {
    const tgtFov = 55 + juiceLocoState.deepSeaFovBoost;
    if (Math.abs(camera.fov - tgtFov) > 0.1) {
      camera.fov = tgtFov;
      camera.updateProjectionMatrix();
    }
  }
  if (magneticFocusRing) {
    const focusPos = (currentTargetInfo?.pos && currentTargetInfo.dist <= 2.4 && state.currentZone === 'planet') ? currentTargetInfo.pos : null;
    magneticFocusRing.update(focusPos, tSec);
  }
  if (!introActive && state.currentZone === 'planet') {
    const shouldGuide = idleBreadcrumbTracker.tick(dt, {
      isMoving: moving,
      hasOpenModal: Boolean(sagaStoryCtrl?.isAnySagaCinematicActive?.()),
      isSeason1: (state.saga?.season || 1) === 1
    });
    if (shouldGuide) {
      document.getElementById('pp-saga-mini-bar')?.click();
    }
  }

  let actionProg = 0;
  if (player.actionType) {
    player.actionElapsed += dt;
    actionProg = player.actionElapsed / Math.max(0.1, player.actionDuration);
    if (player.actionElapsed >= player.actionDuration) {
      player.actionType = null;
      player.overrideHoldProp = null;
      actionProg = 0;
      resetCameraActionState();
    }
  }

  if (alchemyCloseupTimer > 0) {
    alchemyCloseupTimer = Math.max(0, alchemyCloseupTimer - dt);
  }

  if (worldAvatarMesh) {
    worldAvatarMesh.position.set(player.pos.x, player.pos.y, player.pos.z);
    const diff = shortestAngleDiff(worldAvatarMesh.rotation.y, player.facingYaw);
    worldAvatarMesh.rotation.y += diff * Math.min(1, dt * 12);
    if (!staminaCtrl?.isResting?.()) {
      worldAvatarMesh.rotation.x = 0;
    }

    applyAvatarJointAnimation(worldAvatarMesh, {
      moving,
      sprinting: moving && player.sprinting,
      horizontalSpeed: actualHorizontalSpeed,
      isDeepSeaSwimming: state.currentZone === 'deep_sea_reef',
      waterCurrentOn: state.currentZone !== 'sky_island',
      bobPhase: player.bobPhase,
      actionType: player.actionType,
      actionProg,
      overrideHoldProp: player.overrideHoldProp || null,
      studioIdle: false,
      activeTool: state.decorateMode ? 'hammer' : state.activeTool
    }, now);
  }

  // STEP 1 & STEP 2: 오픈월드 광각 줌아웃(FOV 50° · 7.2m · Pitch 15°) & 전방 2.5m / 높이 +1.6m Look-Ahead 시선 타겟!
  const isTacticalOverview = !photoMode.active && (state.decorateMode || state.precisionFarmMode);
  let desiredPitch = camRig.targetPitchDeg;
  let desiredDist = camRig.targetDist;
  let desiredFov = camRig.targetFov || DEFAULT_CAM_FOV;
  const targetFocus = _tempVec3.set(player.pos.x, player.pos.y + 0.90, player.pos.z);

  // STEP 4 (v43): 서쪽 서브 어항 온실(-84, 0) 또는 심해 산호초 수영 사냥터 진입 시 시야를 시원하게 확보(8.6m~9.2m)
  if (!photoMode.active && !isTacticalOverview && !cocoCloseupActive && alchemyCloseupTimer <= 0) {
    if (state.currentZone === 'deep_sea_reef') {
      desiredDist = Math.max(desiredDist, 8.8);
      desiredPitch = Math.max(desiredPitch, 16.5);
    } else if (state.currentZone === 'planet' && player.pos.x < -55.0) {
      desiredDist = Math.max(desiredDist, 8.8);
    }
  }

  if (photoMode.active) {
    desiredPitch = photoMode.targetPitchDeg;
    desiredDist = photoMode.targetDist;
    desiredFov = photoMode.targetFov;
    const closeupHeadLift = THREE.MathUtils.clamp((5.5 - desiredDist) / 3.7, 0, 1) * 0.48;
    targetFocus.set(player.pos.x, player.pos.y + 0.92 + closeupHeadLift, player.pos.z);
  } else if (alchemyCloseupTimer > 0) {
    desiredPitch = 14.0;
    desiredDist = 4.2;
    desiredFov = 42.0;
    targetFocus.set(alchemyCloseupTarget.x, player.pos.y + 1.15, alchemyCloseupTarget.z);
  } else if (cocoCloseupActive && state.currentZone === 'planet') {
    const cy = getTerrainHeightWorld(COCO_GUIDE_POS.x, COCO_GUIDE_POS.z);
    desiredPitch = 13.5;
    desiredDist = 5.4;
    desiredFov = 46.0;
    targetFocus.set(COCO_GUIDE_POS.x * 0.6 + player.pos.x * 0.4, cy + 1.25, COCO_GUIDE_POS.z * 0.6 + player.pos.z * 0.4);
  } else if (isTacticalOverview) {
    desiredPitch = 36.0;
    desiredDist = 12.2;
    desiredFov = 52.0;
    targetFocus.set(player.pos.x, player.pos.y + 0.90, player.pos.z);
  }

  const smCam = 1 - Math.exp(-8.5 * dt);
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
  const sinYaw = Math.sin(camRig.yaw);
  const cosYaw = Math.cos(camRig.yaw);

  // v51 Hyper-Addiction Core Engine 매 프레임 틱 (외곽 거대 보스 티징 · 30초 쾌속 잭팟 온보딩 · 90초 야간 식당 러시 · 3D 자석 코인 흡수 · 상단 해금 티저)
  hyperAddictionEngine?.tickHyperAddictionEngine(dt, tSec, introActive);

  // PHASE 2 ~ 4 & STEP 2~5 (v28) & v48 Social & v58 3-Season Saga: 기념 촬영 스튜디오 + 산호 오르간/복어 테이블/3D 수중 런웨이 + 사가 1인칭 단독 대화/버스 도착/퀘스트 클리어 + 스토리 컷신
  const camOverriddenByPhotoStudio = photoStudioCtrl?.tickPhotoStudio(dt, tSec);
  const camOverriddenBySocial = !camOverriddenByPhotoStudio && aquariaSocialEngine?.tickAquariaSocialWorld(dt, tSec);
  const camOverriddenBySaga = !camOverriddenByPhotoStudio && !camOverriddenBySocial && sagaStoryCtrl?.tickSagaStoryEngine?.(dt, tSec);
  const camOverriddenByVisualTut = !camOverriddenByPhotoStudio && !camOverriddenBySocial && !camOverriddenBySaga && visualTutCtrl?.tickVisualTutorial?.(dt);
  const camOverriddenByFeature = !camOverriddenByPhotoStudio && !camOverriddenBySocial && !camOverriddenBySaga && !camOverriddenByVisualTut && petitFeatures?.tickFeatures(dt, tSec, photoMode.active);
  const camOverriddenByStory = !camOverriddenByPhotoStudio && !camOverriddenBySocial && !camOverriddenBySaga && !camOverriddenByVisualTut && storyNpcCtrl?.tickStoryAndLivingNPCs(dt, tSec, moving);

  // STEP 2A (v67): 입주 NPC 반응형 가구 이용 & 이용료(+20~30G) 짤랑! 루프
  if (!introActive && state.currentZone === 'planet' && (state.planetPlaced?.length || 0) > 0) {
    npcPlaygroundTollAccum += dt;
    if (npcPlaygroundTollAccum >= 18.0) {
      npcPlaygroundTollAccum = 0;
      const item = state.planetPlaced[Math.floor(Math.random() * state.planetPlaced.length)];
      const toll = triggerNpcFurnitureToll(state, '해달 대장 뭉치', item);
      if (toll.paid) {
        updateHUD();
        saveState();
        showToast(toll.message);
      }
    }
  }

  if (!camOverriddenByPhotoStudio && !camOverriddenBySocial && !camOverriddenBySaga && !camOverriddenByVisualTut && !camOverriddenByFeature && !camOverriddenByStory) {
    camera.position.set(
      camRig.focus.x + sinYaw * hDist,
      Math.max(player.pos.y + 0.85, camRig.focus.y + vDist),
      camRig.focus.z + cosYaw * hDist
    );

    // STEP 1.1: 전방 시선 리드(Forward Look-Ahead Target) — 캐릭터는 하단 30%, 앞 풍경·건물 지붕·세계수 꼭대기가 상단 70%에 시원하게 전개!
    const aimPoint = _tempAimVec.copy(camRig.focus);
    if (!isTacticalOverview && !cocoCloseupActive && !photoMode.active && alchemyCloseupTimer <= 0) {
      const camFwdX = -sinYaw;
      const camFwdZ = -cosYaw;
      aimPoint.set(
        camRig.focus.x + camFwdX * 2.5,
        player.pos.y + 1.6,
        camRig.focus.z + camFwdZ * 2.5
      );
    }
    camera.lookAt(aimPoint);
  }

  if (planetRefs?.waterUniforms) {
    planetRefs.waterUniforms.uWaterTime.value = tSec;
  }

  if (oxygenPortalRig?.userData) {
    const od = oxygenPortalRig.userData;
    if (od.domeUniforms?.uTime) {
      od.domeUniforms.uTime.value = tSec;
    }
    if (Array.isArray(od.ventBubbles)) {
      for (const vb of od.ventBubbles) {
        const cyc = ((tSec * 0.35 + vb.phase) % 1.0);
        vb.mesh.position.set(
          Math.cos(vb.ang + tSec * 0.4) * (vb.rad + cyc * 1.4),
          CRYSTAL_DOME_RADIUS - 3.5 + cyc * 11.5,
          Math.sin(vb.ang + tSec * 0.4) * (vb.rad + cyc * 1.4)
        );
      }
    }
    if (od.waterColumn) {
      od.waterColumn.rotation.y += dt * 1.4;
    }
    if (od.ventGlow) {
      od.ventGlow.scale.setScalar(1.0 + Math.sin(tSec * 3.2) * 0.10);
    }
  }

  if (skyCreaturesRig?.userData) {
    const sc = skyCreaturesRig.userData;
    if (sc.cyanWhale) {
      const wAng = tSec * 0.075;
      sc.cyanWhale.position.set(Math.cos(wAng) * 72, 26 + Math.sin(tSec * 0.5) * 2.2, Math.sin(wAng) * 68);
      sc.cyanWhale.rotation.y = -wAng;
    }
    if (sc.skyOverWhale) {
      const oAng = -tSec * 0.062 + 1.8;
      sc.skyOverWhale.position.set(Math.cos(oAng) * 54, 48 + Math.sin(tSec * 0.45 + 1.2) * 2.0, Math.sin(oAng) * 52);
      sc.skyOverWhale.rotation.y = -oAng + Math.PI;
    }
    if (sc.goldenWhale) {
      if (goldenWhaleSummonTimer > 0) {
        goldenWhaleSummonTimer = Math.max(0, goldenWhaleSummonTimer - dt);
        sc.goldenWhale.visible = true;
        const gAng = tSec * 0.16;
        sc.goldenWhale.position.set(Math.cos(gAng) * 62, 24.5 + Math.sin(tSec * 0.9) * 1.8, Math.sin(gAng) * 62);
        sc.goldenWhale.rotation.y = -gAng;
      } else {
        sc.goldenWhale.visible = false;
      }
    }
    (sc.mantas || []).forEach((m) => {
      const ma = tSec * (m.speed || 0.12) + m.phase;
      m.mesh.position.set(Math.cos(ma) * m.radius, m.height + Math.sin(tSec * 1.2 + m.phase) * 1.1, Math.sin(ma) * m.radius);
      m.mesh.rotation.y = -ma;
      m.mesh.rotation.z = Math.sin(tSec * 2.4 + m.phase) * 0.14;
    });
    (sc.jellies || []).forEach((j) => {
      const pulse = Math.sin(tSec * 2.4 + j.phase);
      j.mesh.position.y = j.baseY + pulse * 0.75;
      j.mesh.scale.set(1 - pulse * 0.07, 1 + pulse * 0.11, 1 - pulse * 0.07);
    });
    if (sc.tropicalSchoolInstanced && Array.isArray(sc.tropicalFishMeta)) {
      const inst = sc.tropicalSchoolInstanced;
      const meta = sc.tropicalFishMeta;
      for (let i = 0; i < meta.length; i++) {
        const fm = meta[i];
        const ang = fm.baseAng + tSec * fm.speed;
        const wy = fm.baseY + Math.sin(tSec * 2.1 + fm.wobblePhase) * 0.65;
        _fishDummy.position.set(Math.cos(ang) * fm.rad, wy, Math.sin(ang) * fm.rad);
        _fishDummy.rotation.set(0, -ang, Math.sin(tSec * 5.0 + fm.wobblePhase) * 0.08);
        _fishDummy.scale.setScalar(fm.scale);
        _fishDummy.updateMatrix();
        inst.setMatrixAt(i, _fishDummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }
  }

  // STEP 1.4: 주인공으로부터 38m 이상 떨어진 오브젝트·NPC·자원 노드 거리 컬링 (visible = false & 연산 스킵)
  const px = player.pos.x;
  const pz = player.pos.z;

  // STEP 4: 채집 가능 오브젝트 상시 발광 펄스(sin(t * 3.0)) · 반짝이 빛 입자 부유 & 78m 거리 컬링
  const glowPulse = 0.5 + 0.5 * Math.sin(tSec * 3.0);
  for (const n of resourceNodes) {
    if (!n.mesh) continue;
    const dx = n.x - px;
    const dz = n.z - pz;
    const isVis = (dx * dx + dz * dz) <= DIST_CULL_SQ;
    n.mesh.visible = isVis;
    if (!isVis) continue;

    const ring = n.mesh.userData?.groundRipple;
    if (ring) {
      const rScale = 0.94 + glowPulse * 0.14;
      ring.scale.set(rScale, rScale, 1);
      if (ring.material) ring.material.opacity = 0.34 + glowPulse * 0.34;
    }
    const orbs = n.mesh.userData?.sparkleOrbs;
    if (orbs) {
      for (const o of orbs) {
        const cyc = (tSec * 0.55 + o.phase * 0.25) % 1.0;
        const ang = o.ang + tSec * 0.85;
        o.mesh.position.set(
          Math.cos(ang) * o.rad,
          0.18 + cyc * 0.95,
          Math.sin(ang) * o.rad
        );
        const s = Math.sin(cyc * Math.PI) * (0.75 + glowPulse * 0.45);
        o.mesh.scale.setScalar(Math.max(0.01, s));
      }
    }
  }

  for (const [uid, pm] of placedMeshes.entries()) {
    const entry = state.planetPlaced.find((x) => x.uid === uid);
    if (entry && pm) {
      const dx = entry.pos[0] - px;
      const dz = entry.pos[2] - pz;
      pm.visible = (dx * dx + dz * dz) <= DIST_CULL_SQ;
    }
  }

  for (const npc of npcEntities) {
    const dxN = npc.baseX - px;
    const dzN = npc.baseZ - pz;
    if (dxN * dxN + dzN * dzN > DIST_CULL_SQ) {
      npc.mesh.visible = false;
      continue;
    }
    npc.mesh.visible = true;
    if (npc.cfg.patrolRadius) {
      const ang = tSec * 0.32 + npc.phase;
      const nx = npc.baseX + Math.cos(ang) * (npc.cfg.patrolRadius * 0.45);
      const nz = npc.baseZ + Math.sin(ang) * (npc.cfg.patrolRadius * 0.45);
      npc.mesh.position.x = nx;
      npc.mesh.position.z = nz;
      npc.mesh.rotation.y = -ang;
    }
    const baseNy = getTerrainHeightWorld(npc.mesh.position.x, npc.mesh.position.z);
    npc.mesh.position.y = baseNy + (npc.cfg.floatBob ? 0.22 + Math.sin(tSec * 2.4 + npc.phase) * 0.12 : 0);
    if (npc.mesh.userData.npcBody && !npc.cfg.floatBob) {
      npc.mesh.userData.npcBody.position.y = Math.sin(tSec * 2.1 + npc.phase) * 0.05;
    }
    if (npc.mesh.userData.auraPoints) {
      npc.mesh.userData.auraPoints.rotation.y += dt * 0.65;
    }
  }

  updateQuest3DNavigation(tSec);

  if (stardustPoints) {
    stardustPoints.rotation.y += dt * 0.025;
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

  for (let i = jellyBouncePopList.length - 1; i >= 0; i--) {
    const jb = jellyBouncePopList[i];
    jb.age += dt;
    const p = Math.min(1, jb.age / jb.duration);
    const s = 1.0 + Math.sin(p * Math.PI) * 0.12;
    jb.mesh.scale.set(s, 1.0 + Math.sin(p * Math.PI) * 0.14, s);
    if (p >= 1) {
      jb.mesh.scale.set(1, 1, 1);
      jellyBouncePopList.splice(i, 1);
    }
  }

  // STEP 1.1 (v35): 산호 과일나무 75초 열매 리스폰 & 85초 그루터기 재성장 + 탄성 팝업(0 ➔ 1.2 ➔ 1.0)
  for (const tr of treeEntities) {
    if (tr.isStump) {
      tr.stumpRemaining = Math.max(0, (tr.stumpRemaining || 0) - dt);
      if (tr.stumpRemaining <= 0) {
        tr.isStump = false;
        tr.hasFruit = true;
        tr.fruitCount = 1;
        tr.fruitPopTimer = 0.52;
        resourceNodeMgr?.clearCooldown(`stump:${tr.id}`);
        if (tr.mesh?.userData?.stumpGroup) tr.mesh.userData.stumpGroup.visible = false;
        if (tr.mesh?.userData?.treeBodyGroup) {
          tr.mesh.userData.treeBodyGroup.visible = true;
          elasticRespawnList.push({ mesh: tr.mesh.userData.treeBodyGroup, age: 0, duration: 0.62 });
        }
        (tr.mesh?.userData?.fruitMeshes || []).forEach((f) => { f.visible = true; f.scale.setScalar(1.0); });
        spawnShockwaveRing(_tempVec1.set(tr.x, tr.baseY, tr.z), '#80FFDB', 0.3, 2.5, 0.72, 0.09);
      }
    } else if (!tr.hasFruit) {
      tr.respawnRemaining = Math.max(0, (tr.respawnRemaining || 0) - dt);
      if (tr.respawnRemaining <= 0) {
        tr.hasFruit = true;
        tr.fruitCount = 1;
        tr.fruitPopTimer = 0.48;
        resourceNodeMgr?.clearCooldown(`fruit:${tr.id}`);
        (tr.mesh?.userData?.fruitMeshes || []).forEach((f) => {
          f.visible = true;
          f.scale.setScalar(0.01);
        });
        spawnBurst(_tempVec1.set(tr.x, tr.baseY + 2.3, tr.z), '#72EFDD', 12);
        spawnShockwaveRing(_tempVec2.set(tr.x, tr.baseY, tr.z), '#80FFDB', 0.3, 2.2, 0.65, 0.08);
      }
    }

    if (tr.fruitPopTimer > 0) {
      tr.fruitPopTimer = Math.max(0, tr.fruitPopTimer - dt);
      const prog = 1 - (tr.fruitPopTimer / 0.48);
      const elastic = prog >= 1 ? 1.0 : (prog < 0.65 ? THREE.MathUtils.lerp(0.05, 1.22, prog / 0.65) : THREE.MathUtils.lerp(1.22, 1.0, (prog - 0.65) / 0.35));
      (tr.mesh?.userData?.fruitMeshes || []).forEach((f) => { f.scale.setScalar(elastic); });
    }
    const dxT = tr.x - px;
    const dzT = tr.z - pz;
    if (dxT * dxT + dzT * dzT > DIST_CULL_SQ) {
      if (tr.mesh) tr.mesh.visible = false;
      continue;
    }
    if (tr.mesh) tr.mesh.visible = true;
    if (tr.mesh?.userData?.dottedRippleRing?.visible) {
      tr.mesh.userData.dottedRippleRing.rotation.y += dt * 0.45;
    }
    if (tr.shakeTimer > 0) {
      tr.shakeTimer = Math.max(0, tr.shakeTimer - dt);
      const decay = tr.shakeTimer / 0.75;
      tr.mesh.rotation.z = Math.sin(tr.shakeTimer * 34) * 0.11 * decay * tr.shakeDir;
    } else {
      tr.mesh.rotation.z = THREE.MathUtils.lerp(tr.mesh.rotation.z, Math.sin(tSec * 0.9 + tr.x) * 0.012, dt * 4);
    }
  }

  if (worldTreeMesh?.userData) {
    if (worldTreeMesh.userData.fishOrbit) worldTreeMesh.userData.fishOrbit.rotation.y += dt * 0.62;
    if (worldTreeMesh.userData.spiralGroup) worldTreeMesh.userData.spiralGroup.rotation.y -= dt * 0.35;
    if (worldTreeMesh.userData.wtAura) worldTreeMesh.userData.wtAura.rotation.y += dt * 0.18;
  }

  for (const f of fishEntities) {
    const dxF = f.baseX - px;
    const dzF = f.baseZ - pz;
    if (dxF * dxF + dzF * dzF > DIST_CULL_SQ) {
      f.mesh.visible = false;
      continue;
    }
    f.mesh.visible = true;
    const swimR = f.isOutsideDome ? 2.1 : 1.3;
    const nx = f.baseX + Math.sin(tSec * 1.05 + f.phase) * swimR;
    const nz = f.isOutsideDome
      ? Math.max(CRYSTAL_DOME_RADIUS + 3.2, f.baseZ + Math.cos(tSec * 0.9 + f.phase) * 1.45)
      : f.isAbyss
        ? f.baseZ + Math.cos(tSec * 0.85 + f.phase) * 0.85
        : Math.max(getOrganicShorelineZ(nx) + 3.0, f.baseZ + Math.cos(tSec * 0.85 + f.phase) * 0.85);
    f.mesh.position.x = nx;
    f.mesh.position.z = nz;
    f.mesh.position.y = (f.baseY ?? 0.25) + Math.sin(tSec * 2.4 + f.phase) * 0.12;
    f.mesh.rotation.y = Math.atan2(Math.cos(tSec * 1.05 + f.phase), -Math.sin(tSec * 0.9 + f.phase));
  }

  const cropSpeedMult = state.planetPlaced.some((x) => x.catalogId === 'unique_solar_fountain') ? 2.0 : 1.0;
  for (const p of state.cropPlots) {
    if (p.cropId && p.watered && p.stage < 2) {
      const cfg = CROPS_CATALOG.find((c) => c.id === p.cropId) || CROPS_CATALOG[0];
      p.growTimer = (p.growTimer || 0) + dt * cropSpeedMult;
      if (p.growTimer >= (cfg.growSec || 10)) {
        p.stage = 2;
        mountCropPlot(p);
        spawnShockwaveRing(new THREE.Vector3(p.x, getTerrainHeightWorld(p.x, p.z), p.z), '#F4D35E', 0.25, 2.0, 0.65, 0.08);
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
    d.vy -= (d.gravity ?? 4.5) * dt;
    d.mesh.position.x += d.vx * dt;
    d.mesh.position.y += d.vy * dt;
    d.mesh.position.z += d.vz * dt;
    d.mesh.rotation.y += dt * 4.2;
    const gy = getTerrainHeightWorld(d.mesh.position.x, d.mesh.position.z) + 0.16;
    if (d.mesh.position.y < gy) {
      d.mesh.position.y = gy;
      d.vy = Math.abs(d.vy) * 0.44;
    }
    if (d.age >= d.maxAge) {
      scene.remove(d.mesh);
      disposeObject3DTree(d.mesh);
      poppingDrops.splice(i, 1);
    }
  }

  for (let i = fxParticles.length - 1; i >= 0; i--) {
    const p = fxParticles[i];
    p.life -= dt;
    p.vel.y -= (p.gravity ?? 4.0) * dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    if (p.spin) {
      p.mesh.rotation.x += dt * p.spin;
      p.mesh.rotation.y += dt * p.spin * 0.7;
    }
    p.mesh.material.opacity = Math.max(0, Math.min(1, p.life * 1.3));
    if (p.life <= 0) {
      scene.remove(p.mesh);
      disposeObject3DTree(p.mesh);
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

// ==================== 인트로 & GLB 프리로드 ====================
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

  syncJoystickOverlayVisibility();
  titleDioramaCtrl?.mountDioramaStage();
  titleDioramaCtrl?.bindOverlayStageClicks(overlay);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      setTimeout(() => whiteSplash?.classList.add('hide'), 750);
    });
  });

  loadingDirector?.show({
    theme: 'aquarium_bus',
    badge: '심해 항해 준비',
    status: '크리스탈 수족관 세상으로 잠수하는 중...',
    pct: 20
  });

  let pct = 20;
  const setPct = (v, txt) => {
    pct = Math.max(pct, Math.min(100, Math.round(v)));
    if (loadFill) loadFill.style.width = `${pct}%`;
    if (loadPct) loadPct.textContent = `${pct}%`;
    if (txt && loadTxt) loadTxt.textContent = txt;
    loadingDirector?.setProgress(pct, txt);
  };

  let introReadyDone = false;
  const finishIntroBootReady = () => {
    if (introReadyDone) return;
    introReadyDone = true;
    clearInterval(progTimer);
    clearTimeout(bootTimeoutId);
    setPct(100, '바닷속 산호 마을 준비 완료!');
    loaderCard?.classList.add('hidden');
    btnRow?.classList.remove('hidden');
    loadingDirector?.hide(true);
  };

  // STEP 2.2: 비동기 무한 대기(Infinite Hang) 원천 차단 — 최대 2.5초 하드 타임아웃 가드!
  const bootTimeoutId = setTimeout(() => {
    finishIntroBootReady();
  }, 2400);

  const progTimer = setInterval(() => {
    if (isGLBReady('player_male') && isGLBReady('player_female')) {
      finishIntroBootReady();
    } else if (pct < 90) {
      setPct(pct + 15, '카이 & 마린 해변 무대 준비 중...');
    }
  }, 160);

  preloadPetitGLBModels(() => {
    const stillOnIntro = Boolean(introActive);
    finishIntroBootReady();
    const anyCutsceneRunning = Boolean(
      sagaStoryCtrl?.isAnySagaCinematicActive?.() ||
      storyNpcCtrl?.isStoryCameraActive?.() ||
      visualTutCtrl?.isActive?.()
    );
    if (!anyCutsceneRunning) {
      rebuildWorld();
      refreshAvatarVisuals();
    }
    if (stillOnIntro && introActive) {
      titleDioramaCtrl?.mountDioramaStage();
    }
    setTimeout(() => {
      try { bakeAllGLBUIIcons(true); } catch (_) {}
      try { ensure3DThumbnailsGenerated(true); } catch (_) {}
      syncRadialWheelUI(state.activeTool);
      staminaCtrl?.syncEnergyHUD?.();
    }, 120);
  });

  const dismiss = (msg, immediateHide = false) => {
    try { ambientAudio.startIfAllowed(); } catch (_) {}
    introActive = false;
    isWorldPaused = false;
    titleDioramaCtrl?.unmountDioramaStage();
    storyNpcCtrl?.syncOchreGroundUniform?.();
    if (worldAvatarMesh) worldAvatarMesh.visible = true;
    resetCameraActionState();
    overlay.classList.add('fade-out');
    overlay.style.pointerEvents = 'none';
    if (immediateHide) {
      overlay.classList.add('hidden');
    }
    syncJoystickOverlayVisibility();
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
      try { document.activeElement.blur(); } catch (_) {}
    }
    try { window.focus?.(); } catch (_) {}
    setTimeout(() => {
      overlay.classList.add('hidden');
      syncJoystickOverlayVisibility();
    }, immediateHide ? 0 : 380);
    if (msg) showToast(msg);
  };

  document.getElementById('pp-btn-new-game')?.addEventListener('click', () => {
    clearTimeout(bootTimeoutId);
    clearInterval(progTimer);
    if (loadingDirector) {
      const lc = resolveStoryLoadingContext(state, 'prologue_ticket');
      loadingDirector.playZoneTransition({
        theme: lc.theme,
        badge: lc.badge,
        title: lc.title,
        durationMs: 950,
        onMidpoint: () => {
          resetToNewGame(true);
          dismiss('', true);
        },
        onDone: () => {
          setTimeout(() => storyNpcCtrl?.playOpeningIfNeeded(), 60);
        }
      });
      return;
    }
    resetToNewGame(true);
    dismiss('', true);
    setTimeout(() => storyNpcCtrl?.playOpeningIfNeeded(), 80);
  });

  document.getElementById('pp-btn-continue-game')?.addEventListener('click', () => {
    clearTimeout(bootTimeoutId);
    clearInterval(progTimer);
    const enterContinue = () => {
      loadState();
      cocoCloseupActive = false;
      document.getElementById('pp-coco-dialog')?.classList.add('hidden');
      resetCameraActionState();
      rebuildWorld();
      refreshAvatarVisuals();
      applyAtmosphere();
      ambientAudio.setZoneBiome(state.currentZone);
      updateHUD();
      dismiss('🌺 따스한 바다 마을 「아쿠아리아」로 다시 돌아왔어요!', true);
    };
    if (loadingDirector) {
      const lc = resolveStoryLoadingContext(state, null);
      loadingDirector.playZoneTransition({
        theme: lc.theme,
        badge: lc.badge,
        title: lc.title,
        durationMs: 900,
        onMidpoint: enterContinue
      });
      return;
    }
    enterContinue();
  });
}

function bootstrap() {
  resourceNodeMgr = createResourceNodeManager({
    getState: () => state,
    onPersist: () => saveState()
  });
  const hadSave = loadState();
  resourceNodeMgr.pruneExpired();
  mountUI(hadSave);

  loadingDirector = createLoadingDirector({
    containerEl: document.getElementById('game-container')
  });
  overlaySlideMgr = createOverlaySlideDismissManager({
    onOverlayClosed: () => {
      if (!introActive) setFieldHUDVisible(true);
    }
  });
  overlaySlideMgr.init();

  systems = createSystemsController({
    state,
    showToast,
    saveState,
    rebuildWorld,
    refreshAvatarVisuals,
    updateHUD,
    openModal,
    closeModal,
    checkAndTriggerQuestUnlocks,
    warpToExpeditionZone,
    warpToNeighborVillage,
    returnToMyVillage,
    spawnWorldTreeNutrientParticles,
    onWorldTreeLevelUp: (lv, prof) => spawnWorldTreeGrowthWave(lv, prof),
    onStationCraftVFX: (stId, hex) => spawnStationRefineryVFX(stId, hex),
    onOxygenGearUnlockShowcase: (gearCfg) => showOxygenGearUnlockCelebration(gearCfg),
    onUniqueAlchemyCutscene: (rc) => triggerUniqueAlchemyCutscene(rc),
    syncRadialWheelUI,
    alignCompassToMissingGoal,
    infuseHouseWithMineral,
    openDressupStudio,
    toggleBuilderMode,
    resetToNewGame,
    onEatFoodItem: (itemId) => staminaCtrl?.eatFoodItem(itemId),
    onOpenCooking: () => staminaCtrl?.openCafeCookingModal(),
    onOpenMapDecorator: () => {
      closeAllExclusiveDrawers('map_decorator');
      mapDecoratorCtrl?.enterMapDecorator();
    }
  });

  initThree();
  installGLBIconDOMObserver();
  bakeAllGLBUIIcons(false);

  // STEP 1 (v43): 포만감/기운(Stamina & Hunger) 생활 루프 + 3D 과일/요리 시식 + 카페 화덕 요리 + 침대/의자 휴식 컨트롤러!
  staminaCtrl = createStaminaAndHungerController({
    state,
    player,
    camera,
    getLogicalViewport,
    getWorldAvatarMesh: () => worldAvatarMesh,
    getTerrainHeightWorld,
    showToast,
    saveState,
    updateHUD,
    triggerPlayerAction,
    spawnBurst,
    spawnShockwaveRing,
    closeAllExclusiveDrawers
  });

  // STEP 2 (v43): 쁘띠 플래닛식 [🏡 맵 꾸미기] 3D 월드 & 인테리어 에디터 (기운 소모 0 · 다중 선택 · 지형 브러시 · 9탭 도크)!
  mapDecoratorCtrl = createAquaMapDecoratorController({
    THREE,
    scene,
    camera,
    renderer,
    state,
    getTerrainHeightWorld,
    getWorldGroup: () => worldGroup,
    getWorldAvatarMesh: () => worldAvatarMesh,
    getLivingNPCs: () => storyNpcCtrl?.getLivingNPCs?.() || [],
    getNpcEntities: () => npcEntities,
    getTreeEntities: () => treeEntities,
    getPlacedMeshesMap: () => placedMeshes,
    getCropMeshesMap: () => cropMeshes,
    mountPlacedEntry,
    mountTreeEntity,
    mountCropPlot,
    rebuildWorld,
    onBeforeEnterDecorator: () => {
      staminaCtrl?.stopFurnitureRest?.(false);
      closeAllExclusiveDrawers('map_decorator');
    },
    onSyncWorldColliders: () => rebuildWorldBoxColliders(),
    setFieldHUDVisible,
    showToast,
    saveState
  });
  mapDecoratorCtrl.mountDecoratorDOM();
  mapDecoratorCtrl.rebuildPaintedFloorTiles();

  // STEP 4 & STEP 5 (v43): 독립 3D 심해 산호초 수영 사냥터 (버블 어망 & 아쿠아 로프 작살총 사냥)!
  deepSeaCtrl = createDeepSeaSwimmingHuntingController({
    THREE,
    scene,
    camera,
    state,
    player,
    getWorldGroup: () => worldGroup,
    getWorldAvatarMesh: () => worldAvatarMesh,
    getTerrainHeightWorld,
    getLogicalViewport,
    getStaminaCtrl: () => staminaCtrl,
    getLoadingDirector: () => loadingDirector,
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
    addInventoryItem: (id, qty) => systems?.addInv(id, qty),
    grantNatureExp: (exp, msg) => systems?.grantNatureExp(exp, msg),
    onFishHuntedCallback: (sp, catchPos) => {
      farmGardenNav?.triggerLootShowcase(catchPos || player.pos, sp.icon || '🐠', sp.name, 1, sp.rarity === 'legendary' ? '#FFE66D' : '#00F5D4', sp.rarity !== 'common');
      storyNpcCtrl?.onOutsideDomeFishCaught?.(sp.name);
      checkAndTriggerQuestUnlocks();
    },
    spawnBurst,
    spawnShockwaveRing
  });
  deepSeaCtrl.mountDeepSeaHUD();

  petitFeatures = createPetitFeaturesController({
    THREE,
    scene,
    camera,
    camRig,
    state,
    player,
    getTerrainHeightWorld,
    showToast,
    saveState,
    updateHUD,
    setFieldHUDVisible,
    rebuildWorld,
    refreshAvatarVisuals,
    spawnBurst,
    spawnShockwaveRing,
    getWorldAvatarMesh: () => worldAvatarMesh,
    getWorldTreeMesh: () => worldTreeMesh,
    getPlanetRefs: () => planetRefs,
    getAmbientAudio: () => ambientAudio,
    openDressupStudio,
    toggleBuilderMode,
    togglePhotoMode,
    openModal,
    closeAllExclusiveDrawers
  });
  petitFeatures.mountFeatureOverlays();

  farmGardenNav = createFarmGardenAndNavController({
    THREE,
    scene,
    camera,
    camRig,
    state,
    player,
    getTerrainHeightWorld,
    resolveRigidCollisions,
    showToast,
    saveState,
    updateHUD,
    setFieldHUDVisible,
    getLogicalViewport,
    getWorldGroup: () => worldGroup,
    getTrackedMission: getActiveTrackedMission,
    getStationPositions: () => REFINERY_STATIONS,
    getShopPosition: () => SEA_SHOP_POS,
    getTreeEntities: () => treeEntities,
    getResourceNodes: () => resourceNodes,
    addInventoryItem: (id, qty) => systems.addInv(id, qty),
    getOrganicShorelineZ
  });
  farmGardenNav.mountNavAndGardenDOM();

  // STEP 1~7 (v28): 살아 숨 쉬는 NPC AI + 장편 멀티컷 스토리 + 빈 수족관 돔 개척 컨트롤러!
  storyNpcCtrl = createStoryAndLivingNPCController({
    THREE,
    scene,
    camera,
    camRig,
    state,
    player,
    getTerrainHeightWorld,
    resolveRigidCollisions,
    showToast,
    saveState,
    updateHUD,
    setFieldHUDVisible,
    getLogicalViewport,
    getWorldGroup: () => worldGroup,
    getWorldAvatarMesh: () => worldAvatarMesh,
    getPlanetRefs: () => planetRefs,
    getNpcEntities: () => npcEntities,
    getTreeEntities: () => treeEntities,
    farmGardenNav,
    petitFeatures,
    getPhotoStudio: () => photoStudioCtrl,
    rebuildWorld,
    refreshAvatarVisuals,
    addInventoryItem: (id, qty) => systems.addInv(id, qty),
    unlockStoryTools: (toolIds) => {
      if (!Array.isArray(state.unlockedTools)) state.unlockedTools = ['hand'];
      for (const tid of (toolIds || [])) {
        if (!state.unlockedTools.includes(tid)) state.unlockedTools.push(tid);
      }
      syncRadialWheelUI(state.activeTool);
      updateHUD();
    },
    spawnBurst,
    spawnShockwaveRing,
    getOrganicShorelineZ,
    onCheckHungryEmergencyFood: (npcName) => staminaCtrl?.checkNpcEmergencyFoodGift(npcName),
    closeAllExclusiveDrawers,
    onPlantCustomTree: (wx, wz) => {
      if (state.currentZone !== 'planet') return false;
      const saplingCost = (!state.devMode && state.plantedTrees.length >= 4) ? 120 : 0;
      if (saplingCost > 0 && (state.coins || 0) < saplingCost) {
        showToast(`🌱 과수원 묘목을 더 심으려면 ${saplingCost} G가 필요해요! (현재 ${Math.floor(state.coins || 0)} G)`);
        return false;
      }
      if (saplingCost > 0) {
        state.coins = Math.max(0, (state.coins || 0) - saplingCost);
      }
      const trId = `custom_tree_${Date.now()}`;
      const trData = { id: trId, x: wx, z: wz, variant: Math.random() < 0.45 ? 'sunlit_gold' : 'deep_green', fruitCount: 1 };
      state.plantedTrees.push(trData);
      mountTreeEntity(trData);
      spawnShockwaveRing(new THREE.Vector3(wx, getTerrainHeightWorld(wx, wz), wz), '#16C79A', 0.3, 2.8, 0.75, 0.08);
      spawnBurst(new THREE.Vector3(wx, getTerrainHeightWorld(wx, wz) + 1.2, wz), '#FFD166', 18);
      updateHUD();
      saveState();
      showToast(saplingCost > 0 ? `🌳 산호 과일 묘목을 심어 과수원을 넓혔어요! (-${saplingCost} G)` : '🌳 내가 고른 자리에 새 산호 과일나무를 심었어요!');
      return true;
    },
    onExpandCustomFarmPlot: (wx, wz) => {
      if (state.currentZone !== 'planet') return false;
      const pid = `custom_plot_${Date.now()}`;
      const plot = { id: pid, x: wx, z: wz, tilled: true, cropId: null, watered: false, stage: 0, growTimer: 0 };
      state.cropPlots.push(plot);
      mountCropPlot(plot);
      spawnShockwaveRing(new THREE.Vector3(wx, getTerrainHeightWorld(wx, wz), wz), '#FF9F1C', 0.3, 2.6, 0.72, 0.08);
      saveState();
      showToast('🌾 내가 고른 자리에 폭신한 새 밭고랑을 넓혔어요!');
      return true;
    }
  });
  storyNpcCtrl.mountStoryAndPetitUIDOM();
  staminaCtrl.mountStaminaDOM();

  // STEP 5 (v28): 특별한 순간 기념 촬영 스튜디오(^ ▽ ^ 웃는 표정 & 5종 합동 포즈) & IndexedDB 인게임 『📖 추억 앨범』!
  photoStudioCtrl = createPhotoStudioAndAlbumController({
    THREE,
    scene,
    camera,
    renderer,
    composer,
    camRig,
    state,
    player,
    getTerrainHeightWorld,
    getWorldAvatarMesh: () => worldAvatarMesh,
    getLivingNPCs: () => storyNpcCtrl?.getLivingNPCs?.() || [],
    getTreeEntities: () => treeEntities,
    setFieldHUDVisible,
    showToast,
    spawnBurst,
    closeAllExclusiveDrawers
  });
  photoStudioCtrl.mountPhotoStudioAndAlbumDOM();

  // v48 STEP 1~7: 아쿠아 생태 수족관 · 발광 해파리 우산 & 해양 보물 소환 · 산호초 등불 야시장 · 오르간/복어 미니게임 · 잠수함 전망 티하우스 통합 엔진!
  ensureSocialAquariaState(state);
  aquariaSocialEngine = createAquariaOriginalSocialEngine({
    scene,
    camera,
    worldGroup,
    state,
    player,
    getCurrentZone: () => state.currentZone,
    setCurrentZone: (z) => { state.currentZone = z; },
    rebuildWorld,
    saveState,
    updateHUD,
    showToast,
    spawnBurst,
    spawnShockwaveRing,
    refreshAvatarVisuals,
    getPlayerAvatarMesh: () => worldAvatarMesh,
    triggerPlayerAction,
    refillStaminaFull: () => {
      state.energy = 100;
      staminaCtrl?.syncEnergyHUD?.();
    },
    openCommemorativeCamera: () => photoStudioCtrl?.enterCommemorativeStudio?.(),
    openWardrobeModal: () => openDressupStudio()
  });
  aquariaSocialEngine.ensureSocialDOMOverlays();
  if (state.currentZone === 'planet' && worldGroup) {
    aquariaSocialEngine.clearVillageSocialInteractables();
    aquariaSocialEngine.buildVillageExteriorLandmarks(worldGroup, getTerrainHeightWorld);
  } else if (['grand_aquarium', 'coral_night_market', 'submarine_teahouse'].includes(state.currentZone)) {
    rebuildWorld();
  }
  window.__aquariaSocial = aquariaSocialEngine;

  // v51 STEP 1~6: 극한 중독 5대 하드코어 도파민 루프 (Hyper-Addiction Core Engine) 초기화!
  ensureHyperAddictionState(state);
  hyperAddictionEngine = createHyperAddictionCoreEngine({
    scene,
    camera,
    getWorldGroup: () => worldGroup,
    state,
    player,
    getCurrentZone: () => state.currentZone,
    getTerrainHeightWorld,
    rebuildWorld,
    refreshAvatarVisuals,
    saveState,
    updateHUD,
    showToast,
    spawnBurst,
    spawnShockwaveRing,
    enterDeepSeaDive: () => deepSeaCtrl?.enterDeepSeaHuntingZone?.(),
    openGrandAquariumModal: (tab) => aquariaSocialEngine?.openGrandAquariumModal?.(tab || 'donate'),
    openMapDecorator: () => mapDecoratorCtrl?.enterMapDecorator?.()
  });
  hyperAddictionEngine.ensureHyperDOM();
  window.__aquariaHyper = hyperAddictionEngine;

  // v58 STEP 1~8: 3시즌 메인 스토리 캠페인 · 1인칭 단독 아이컨택 대화 · 잠수 버스 입주 연출 · 2·3호 서브돔 증축 엔진 초기화!
  ensureSagaStoryState(state);
  sagaStoryCtrl = createSagaStoryEngine({
    THREE,
    scene,
    camera,
    camRig,
    state,
    player,
    getWorldGroup: () => worldGroup,
    getWorldAvatarMesh: () => worldAvatarMesh,
    getLivingNPCs: () => storyNpcCtrl?.getLivingNPCs?.() || [],
    getNpcEntities: () => npcEntities,
    getTerrainHeightWorld,
    setFieldHUDVisible,
    closeAllExclusiveDrawers,
    rebuildWorld,
    updateHUD,
    saveState,
    showToast,
    triggerPlayerAction,
    spawnBurst,
    spawnShockwaveRing,
    addCoins: (amt) => { state.coins = (state.coins || 0) + amt; }
  });
  window.__aquariaSaga = sagaStoryCtrl;
  sagaStoryCtrl.mountSagaDOM();
  sagaStoryCtrl.rebuildSagaWorldProps();

  magneticFocusRing = createMagneticFocusRing(THREE);
  scene.add(magneticFocusRing.group);

  // STEP 2 & STEP 4 (v64): 백그라운드 자동 일시정지 · 오디오 자동 복구 · 오프라인 임대 정산 · 세이브 백업 코드
  if (!document.getElementById('pp-auto-pause-overlay')) {
    const pauseOv = document.createElement('div');
    pauseOv.id = 'pp-auto-pause-overlay';
    pauseOv.className = 'hidden';
    pauseOv.innerHTML = `<div class="pp-auto-pause-card aq-card"><h3>잠시 자리를 비우셨어요!</h3><p>심해 산소와 야간 식당 타이머를 안전하게 멈춰 두었습니다.</p><button type="button" id="pp-auto-pause-resume" class="aq-btn-3d primary">이어서 하기</button></div>`;
    document.body.appendChild(pauseOv);
    pauseOv.querySelector('#pp-auto-pause-resume')?.addEventListener('click', () => lifecycleShield?.resumeNow?.());
  }
  lifecycleShield = installLifecycleAndAudioShield({
    resumeAudioFn: () => ambientAudio?.startIfAllowed?.()
  });

  // STEP 3 (v67): 6대 핵심 재미 규칙 3~5초 3D 시범 애니메이션 디렉터 & 외곽 성게 바위 영토 개간
  visualTutCtrl = createVisualTutorialDirector({
    state,
    camera,
    getWorldAvatarMesh: () => worldAvatarMesh,
    setFieldHUDVisible,
    saveState,
    onCameraFocus: (ft, ang) => {
      if (!camera) return;
      camera.position.lerp(_tempVec1.set(ft.x + Math.sin(ang) * 5.2, ft.y + 2.8, ft.z + Math.cos(ang) * 5.2), 0.12);
      camera.lookAt(ft.x, ft.y, ft.z);
    }
  });
  window.__aquariaVisualTut = visualTutCtrl;
  window.__aquariaReefLots = {
    lots: BLOCKED_REEF_LOTS,
    clearLot: (lotId) => {
      const res = clearBlockedReefLot(state, lotId);
      if (res.ok) {
        saveState();
        updateHUD();
        showToast(res.message);
      } else {
        showToast(res.reason);
      }
      return res;
    }
  };

  window.__aquariaBackup = {
    exportCode: () => encodeSaveBackupCode(state),
    importCode: (codeStr) => {
      const res = decodeSaveBackupCode(codeStr);
      if (!res.ok) { showToast(res.error); return res; }
      Object.assign(state, res.data);
      saveState();
      rebuildWorld();
      updateHUD();
      showToast('📥 백업 코드로 세이브 데이터를 완벽히 복원했습니다!');
      return res;
    },
    checkOfflineRent: () => {
      const summary = computeOfflineRentSummary(state);
      if (summary.eligible && summary.coins > 0) {
        state.coins = (state.coins || 0) + summary.coins;
        state.socialAquaria = state.socialAquaria || {};
        state.socialAquaria.pearlDew = (state.socialAquaria.pearlDew || 0) + summary.dew;
        state.lastSavedAt = Date.now();
        saveState();
        updateHUD();
        showToast(`💰 ${summary.headline} (+진주 이슬 ${summary.dew}개)`);
      }
      return summary;
    }
  };
  if (hadSave) {
    setTimeout(() => window.__aquariaBackup?.checkOfflineRent?.(), 1800);
  }

  // STEP 1 (v29): 실시간 3D 라이브 수중 어항 디오라마 & 산호·진주 해변 스탠딩 캐릭터 선택 무대!
  titleDioramaCtrl = createLiveTitleDioramaController({
    THREE,
    scene,
    camera,
    state,
    getTerrainHeightWorld,
    getLogicalViewport,
    onSelectGender: (pickedGender) => {
      const g = pickedGender === 'female' ? 'female' : 'male';
      state.avatar.gender = g;
      document.querySelectorAll('[data-select-gender]').forEach((b) => {
        b.classList.toggle('selected', b.dataset.selectGender === g);
      });
      refreshAvatarVisuals();
      if (introActive && worldAvatarMesh) worldAvatarMesh.visible = false;
      ambientAudio.playSoftChime(783.99);
    }
  });

  bindEvents();
  if (!hadSave) {
    player.pos.set(0.4, getTerrainHeightWorld(0.4, 5.2), 5.2);
  } else {
    player.pos.y = getTerrainHeightWorld(player.pos.x, player.pos.z);
  }
  syncRadialWheelUI(state.activeTool || 'hand');
  updateHUD();
  setupTwoStageIntro();

  window.__ppDebug = {
    player,
    state,
    photoMode,
    fishingMiniGame,
    pendingRespawns,
    ambientAudio,
    camera,
    camRig,
    CAMERA_VIEW_PRESETS,
    applyCameraViewPreset,
    scene,
    renderer,
    systems,
    GRID_N,
    TILE_SIZE,
    ELEV_STEP,
    OXYGEN_BARRIER_RADIUS,
    STARTER_CABIN_POS,
    SHIPPING_BOX_POS,
    SEA_SHOP_POS,
    COCO_GUIDE_POS,
    GEYSER_PORTAL_POS,
    ABYSS_PORTAL_POS,
    PLAYER_UNIT_HEIGHT,
    closeAllExclusiveDrawers,
    alignCompassToMissingGoal,
    toggleDevMode,
    togglePhotoMode,
    warpToExpeditionZone,
    summonGoldenAbyssWhale,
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
    npcEntities,
    stationMeshes,
    fishEntities,
    cropMeshes,
    getResourceNodes: () => resourceNodes,
    getWorldBoxColliders: () => worldBoxColliders,
    farmGardenNav,
    petitFeatures,
    storyNpcCtrl,
    sagaStoryCtrl,
    photoStudioCtrl,
    titleDioramaCtrl,
    staminaCtrl,
    mapDecoratorCtrl,
    deepSeaCtrl,
    SUBDOME_CENTER,
    SUBDOME_DOOR_POS,
    NORTHEAST_DIVE_AIRLOCK_POS,
    CRYSTAL_DOME_RADIUS,
    getWorldTreeMesh: () => worldTreeMesh,
    getQuestNavRig: () => questNavRig,
    getSeaShopMesh: () => seaShopMesh,
    getShippingBoxMesh: () => shippingBoxMesh,
    getCabinHouseMesh: () => cabinHouseMesh,
    getWorldAvatarMesh: () => worldAvatarMesh,
    getPlanetRefs: () => planetRefs,
    getSkyIslandRefs: () => skyIslandRefs,
    getAbyssTrenchRefs: () => abyssTrenchRefs,
    getLoadedGLBStatus,
    checkAndTriggerQuestUnlocks,
    showToolUnlockCelebration,
    showOxygenGearUnlockCelebration,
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

  window.__ppDebug.sanitizeAndMigrateSaveState = sanitizeAndMigrateSaveState;
  if (!window.__aquariaMainAnimLoopStarted) {
    window.__aquariaMainAnimLoopStarted = true;
    requestAnimationFrame(animate);
  }
}

bootstrap();
