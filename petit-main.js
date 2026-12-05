// 쁘띠 플래닛(Petit Planet): 별바다 행성 필드 & 1인칭 자유 꾸미기 메인 엔진
import * as THREE from 'three';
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
  AVATAR_COLORS
} from './petit-catalog.js';
import {
  GRID_N,
  TILE_SIZE,
  ELEV_STEP,
  gridToWorld,
  worldToGrid,
  buildPlanetTerrainMesh,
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
import { createSystemsController } from './petit-systems.js';
import { getSkyGradientTexture, getImageTexture } from './petit-textures.js';

const SAVE_KEY = 'petit_planet_diorama_v7';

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

const state = {
  hasPickedOrigin: false,
  planetOrigin: 'meadow',
  customEnv: { groundHex: '#9ED370', waterHex: '#7AD7F0', skyHex: '#D6F0FF', cliffHex: '#B68352' },
  season: 'spring',
  weather: 'clear',
  lightingMode: 'day', // 'day' | 'sunset' | 'night'
  currentZone: 'planet', // 'planet' | 'indoor'
  coins: 4800,
  lucaEnergy: 95,
  lucaLevel: 1,
  starDashBonusPop: 0,
  stageId: 1,
  unlockedStages: [1],
  decorateMode: false,
  planetMakerMode: false,
  makerTool: 'raise', // 'raise'|'lower'|'water'|'waterfall'|'wood_path'|'stone_path'|'sakura_decal'|'star_decal'|'erase_decal'|'move_building'
  movingBuildingId: null,
  activeTool: 'hand', // 'hand'|'watering'|'rod'|'net'|'hammer'
  selectedSeedId: 'star_berry',
  selectedCategory: 'all',
  selectedCatalogId: null,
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
  neighborAffinity: { turtle_npc: 3, poodle_npc: 2, bunny_npc: 2 },
  buildingLevels: { player_house: 1, general_shop: 1, omni_gallery: 1, neighbor_house_1: 1, plaza_hq: 1, neighbor_house_2: 1 },

  // 남서쪽 피켓 울타리 전용 정원·텃밭 구역 (건물·길·광장과 겹치지 않도록 2×3 정렬 배치)
  cropPlots: [
    { id: 'p0', x: -7.9, z: 7.0, cropId: 'star_berry', stage: 2, growTimer: 0, watered: true, fertilized: true, quality: 3 },
    { id: 'p1', x: -6.5, z: 7.0, cropId: 'cloud_wheat', stage: 2, growTimer: 0, watered: true, fertilized: false, quality: 2 },
    { id: 'p2', x: -5.1, z: 7.0, cropId: 'honey_pumpkin', stage: 1, growTimer: 4, watered: true, fertilized: false, quality: 2 },
    { id: 'p3', x: -7.9, z: 8.5, cropId: 'star_berry', stage: 2, growTimer: 0, watered: true, fertilized: true, quality: 2 },
    { id: 'p4', x: -6.5, z: 8.5, cropId: 'cloud_wheat', stage: 1, growTimer: 3, watered: false, fertilized: false, quality: 1 },
    { id: 'p5', x: -5.1, z: 8.5, cropId: 'star_berry', stage: 0, growTimer: 1, watered: false, fertilized: false, quality: 1 }
  ],

  inventory: {
    clover: 2,
    wood: 3,
    herb_berry: 1,
    lavender: 1,
    pink_rose: 1,
    cream_sand: 2,
    terracotta: 2,
    mint_quartz: 1,
    star_ore: 1,
    gold_flake: 0,
    dew_drop: 2,
    star_shell: 1,
    silk_ribbon: 1,
    drift_star: 1,
    fertilizer: 3,
    star_berry: 2,
    cloud_wheat: 2,
    honey_pumpkin: 1
  },
  p2pMarket: {
    myListings: [],
    peerListings: [],
    history: []
  },
  unlockedInspoIds: ['card_meteor_lamp'],
  craftedFurnitureIds: [],
  donatedIds: ['star_berry'],

  planetPlaced: [...CURATED_BLUEPRINTS[1].items.map((it, i) => ({ uid: `out_${i}`, ...it, lightOn: true, blindOpen: true }))],
  indoorPlaced: [...CURATED_BLUEPRINTS[0].items.map((it, i) => ({ uid: `in_${i}`, ...it, lightOn: true, blindOpen: true }))],
  customBlueprints: [null, null, null],

  avatar: {
    species: 'landlord',
    hair: 'fluffy_wave',
    hairColor: 'sage',
    eye: 'starry',
    outfit: 'cardigan',
    hat: 'sprout',
    color: 'sage'
  }
};

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    Object.assign(state, p);
    if (!Array.isArray(state.terrain) || state.terrain.length !== GRID_N) state.terrain = createDefaultTerrain();
  } catch (_) {}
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
let scene, camera, renderer, hemiLight, sunLight, fillLight;
let worldGroup = null;
let planetRefs = null;
let indoorRefs = null;
let fpHandsGroup = null;
let worldAvatarMesh = null;
let weatherParticles = null;
let fxParticles = [];

const placedMeshes = new Map();
const cropMeshes = new Map();
const resourceNodes = []; // { id, kind, mesh, x, z }
const fishEntities = [];
const bugEntities = [];
const neighborEntities = [];

let ghostGroup = null;
let ghostRing = null;
let currentSnapPose = null;
let movingOriginBackup = null;
let avatarPreview = null;
let systems = null;

const player = {
  pos: new THREE.Vector3(-0.4, 0.2, 2.2),
  savedPlanetPos: new THREE.Vector3(-0.4, 0.2, 2.2),
  walkTarget: null,
  velY: 0,
  knockX: 0,
  knockZ: 0,
  facingYaw: 0,
  bobPhase: 0,
  onGround: true,
  keys: { w: false, a: false, s: false, d: false },
  draggingLook: false,
  dragMovedPx: 0,
  lastPointerX: 0,
  lastPointerY: 0
};

// 쁘띠 플래닛 캐릭터 추종 카메라 & 자연스러운 줌 배속 리그 (자유 360도 회전 잠금!)
const camRig = {
  baseYaw: 0.32,
  yaw: 0.32,
  targetYaw: 0.32,
  userPolar: 0.98,
  curPolar: 0.98,
  zoom: 0.98,
  targetZoom: 0.98,
  curDist: 26.5,
  focus: new THREE.Vector3(-0.2, 0.9, 1.5)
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

// ==================== UI 마운트 ====================
function mountUI() {
  document.body.classList.add('petit-planet-mode');
  document.title = '쁘띠 플래닛(Petit Planet): 별바다 & 우동 포레스트';

  const root = document.createElement('div');
  root.id = 'petit-planet-app';
  root.innerHTML = `
    <div id="petit-planet-canvas-wrap"></div>
    <div id="pp-crosshair"></div>
    <div id="pp-interact-prompt" class="hidden">
      <span class="pp-key-cap">E</span>
      <span id="pp-interact-text">상호작용</span>
    </div>
    <div id="pp-toast-wrap"></div>

    <div id="pp-hud-root">
      <div>
        <div class="pp-top-bar">
          <div class="pp-pill-group">
            <div class="pp-wood-capsule">
              <button id="pp-btn-open-avatar-chip" class="pp-avatar-chip" title="아바타 커스터마이징">
                <img id="pp-hud-avatar-img" src="./assets/ui/cut_char_landlord.png" alt="아바타" />
              </button>
              <div>
                <div style="display:flex; align-items:center; gap:6px; font-size:11px; color:#8F6039;">
                  <span id="pp-zone-label">🪐 에메랄드 우동 숲 행성</span>
                  <span>·</span>
                  <span id="pp-season-weather-label">🌱 봄 · 🌤️ 맑음</span>
                </div>
                <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap; margin-top:2px;">
                  <span class="pp-stat-chip pp-stat-coin"><img src="./assets/ui/cut_coin_badge.png" alt="" /> <span id="pp-coin-val">4,800</span></span>
                  <span class="pp-stat-chip pp-stat-luca"><img src="./assets/ui/cut_luca_badge.png" alt="" /> Lv.<span id="pp-luca-lv">1</span></span>
                  <span class="pp-stat-chip pp-stat-luca"><img src="./assets/ui/cut_gem_badge.png" alt="" /> <span id="pp-gem-val">4</span></span>
                  <button id="pp-btn-mat-pill" type="button" class="pp-stat-chip pp-stat-luca" style="cursor:pointer;" title="부자재함 & 유저 거래 상점">🎒 <span id="pp-mat-val">18</span></button>
                  <span class="pp-stat-chip pp-stat-pop">♥ <span id="pp-pop-val">+0%</span></span>
                  <span class="pp-stat-chip pp-stat-inc">💰 <span id="pp-inc-val">+0%</span></span>
                </div>
              </div>
            </div>

            <div class="pp-load-pill" title="구역 배치 한도">
              <div class="pp-load-bar"><div id="pp-load-fill" class="pp-load-fill" style="width:22%;"></div></div>
              <span id="pp-load-text">180/600</span>
            </div>
          </div>

          <div class="pp-pill-group">
            <button id="pp-btn-bldg-stamp" class="pp-btn pp-btn-peach" title="건물 도감">
              <img src="./assets/ui/cut_hud_stamp_seal.png" alt="" style="width:18px;height:18px;object-fit:contain;" />
              <span>도감</span>
            </button>
            <button id="pp-btn-cash-bonus" class="pp-btn pp-btn-butter" title="보너스 수령">
              <img src="./assets/ui/cut_cash_burst.png" alt="" style="width:18px;height:18px;object-fit:contain;" />
              <span>보너스</span>
            </button>
            <button id="pp-btn-lighting" class="pp-btn">☀️ 낮</button>
            <button id="pp-btn-zoom-in" class="pp-btn" title="줌 인" style="padding:5px 9px;">＋</button>
            <button id="pp-btn-zoom-out" class="pp-btn" title="줌 아웃" style="padding:5px 9px;">－</button>
            <button id="pp-btn-view-toggle" class="pp-btn">
              <img src="./assets/ui/cut_camera_btn.png" alt="" style="width:18px;height:18px;object-fit:contain;" />
              <span id="pp-view-btn-txt">뷰 (V)</span>
            </button>
          </div>
        </div>
        <div id="pp-synergy-strip" class="pp-synergy-row"></div>
      </div>

      <!-- 우측 쁘띠 플래닛 플로팅 허브 독 -->
      <nav id="pp-right-dock" aria-label="빠른 메뉴 독">
        <button id="pp-btn-phone" class="pp-dock-badge">
          <div class="pp-dock-slot"><img src="./assets/ui/cut_phone_icon.png" alt="" /></div>
          <span>폰</span>
        </button>
        <button id="pp-btn-bldg-shop" class="pp-dock-badge">
          <div class="pp-dock-slot"><img src="./assets/ui/cut_bldg_cutaway_cafe.png" alt="" /></div>
          <span>상점</span>
        </button>
        <button id="pp-btn-decorate" class="pp-dock-badge">
          <div class="pp-dock-slot"><img src="./assets/ui/cut_decor_btn.png" alt="" /></div>
          <span>꾸미기</span>
        </button>
        <button id="pp-btn-maker" class="pp-dock-badge">
          <div class="pp-dock-slot"><img src="./assets/ui/cut_terr_cliff.png" alt="" /></div>
          <span>지형</span>
        </button>
        <button id="pp-btn-zone-switch" class="pp-dock-badge">
          <div class="pp-dock-slot"><img src="./assets/ui/cut_bldg_provence_villa.png" alt="" /></div>
          <span id="pp-zone-btn-txt">실내</span>
        </button>
        <button id="pp-btn-avatar" class="pp-dock-badge">
          <div class="pp-dock-slot"><img src="./assets/ui/cut_char_poodle_guide.png" alt="" /></div>
          <span>의상</span>
        </button>
      </nav>

      <div class="pp-bottom-stack">
        <!-- 통합 꾸미기 & Planet Maker 하단 스튜디오 툴바 (간결한 행동 중심 라벨 + 클레이 아이콘) -->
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
            <button class="pp-tool-chip" data-mtool="sakura_decal">🌸 꽃길</button>
            <button class="pp-tool-chip" data-mtool="erase_decal">🧹 지움</button>
            <button class="pp-tool-chip" data-mtool="move_building"><img src="./assets/ui/cut_bldg_provence_villa.png" alt="" /> 건물이동</button>
          </div>
        </div>

        <!-- 하단 생활 도구 바 (짧은 행동 라벨) -->
        <div class="pp-bottom-bar" id="pp-play-bottom-bar">
          <div class="pp-quick-tools">
            <button class="pp-tool-chip active" data-qtool="hand">1 ✋ 채집</button>
            <button class="pp-tool-chip" data-qtool="watering">2 🚿 물주기</button>
            <button class="pp-tool-chip" data-qtool="rod">3 🎣 낚시</button>
            <button class="pp-tool-chip" data-qtool="net">4 🦋 포충망</button>
            <button class="pp-tool-chip" data-qtool="hammer">5 ⛏️ 채광</button>
            <button id="pp-btn-batch-action" class="pp-btn pp-btn-sage">✨ 일괄 (F)</button>
          </div>

          <div class="pp-touch-dpad" aria-label="이동 보조 패드">
            <span></span><button class="pp-dpad-btn" data-move="w">▲</button><span></span>
            <button class="pp-dpad-btn" data-move="a">◀</button>
            <button class="pp-dpad-btn" data-move="s">▼</button>
            <button class="pp-dpad-btn" data-move="d">▶</button>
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
          <button id="pp-btn-rotate-left" class="pp-btn" style="padding:4px 9px;font-size:11.5px;flex:1;">↺ 회전 (R)</button>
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
            <button class="pp-btn pp-btn-butter" id="pp-btn-back-phone">📱 폰 홈으로</button>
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

      <!-- 아바타 외형 커스터마이징 모달 -->
    <div id="pp-modal-avatar" class="pp-modal-backdrop hidden">
      <div class="pp-modal-card">
        <div class="pp-modal-head" style="margin-bottom:8px;">
          <div class="pp-modal-title">🎀 캐릭터 외형 스타일링</div>
          <button class="pp-btn pp-btn-sage" data-close-modal="pp-modal-avatar">완료 ✨</button>
        </div>
        <div style="display:grid; grid-template-columns: 190px 1fr; gap:12px; align-items:start;">
          <div style="background:radial-gradient(circle,#FFFDF8 35%,#F2E4C8 100%); border:2.5px solid #DFC29B; border-radius:22px; padding:8px; text-align:center;">
            <canvas id="pp-avatar-preview-canvas" width="174" height="206" style="width:174px;height:206px;display:block;margin:0 auto;"></canvas>
            <div style="font-size:11px; color:#7E583A;">3D 프리뷰</div>
          </div>
          <div style="display:flex; flex-direction:column; gap:7px;">
            <div><b style="font-size:12px;">🐾 캐릭터</b><div id="pp-avatar-species-grid" class="pp-choice-grid" style="margin-top:3px;"></div></div>
            <div><b style="font-size:12px;">💇 헤어</b><div id="pp-avatar-hair-grid" class="pp-choice-grid" style="margin-top:3px;"></div></div>
            <div><b style="font-size:12px;">👁️ 눈동자</b><div id="pp-avatar-eye-grid" class="pp-choice-grid" style="margin-top:3px;"></div></div>
            <div><b style="font-size:12px;">👗 의상</b><div id="pp-avatar-outfit-grid" class="pp-choice-grid" style="margin-top:3px;"></div></div>
            <div><b style="font-size:12px;">👒 모자</b><div id="pp-avatar-hat-grid" class="pp-choice-grid" style="margin-top:3px;"></div></div>
            <div><b style="font-size:12px;">🎨 컬러</b><div id="pp-avatar-color-row" class="pp-swatch-row" style="margin-top:3px;"></div></div>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(root);
}

// ==================== 3D 월드 초기화 & 행성/실내 리빌드 ====================
function initThree() {
  const wrap = document.getElementById('petit-planet-canvas-wrap');
  scene = new THREE.Scene();
  scene.background = getImageTexture('./assets/ui/bg_starsea_pastel.png.png');
  scene.fog = new THREE.FogExp2('#FFF4E4', 0.0018);

  // 31도 망원 렌즈로 과장된 3D 원근 왜곡을 없애고 따뜻한 2.5D 미니어처 디오라마 감성 연출
  camera = new THREE.PerspectiveCamera(31, window.innerWidth / window.innerHeight, 0.5, 240);
  scene.add(camera);

  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  wrap.appendChild(renderer.domElement);

  hemiLight = new THREE.HemisphereLight(0xE8F6FF, 0xF0B27A, 1.05);
  scene.add(hemiLight);

  sunLight = new THREE.DirectionalLight(0xFFF0CC, 1.85);
  sunLight.position.set(18, 28, 22);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -32;
  sunLight.shadow.camera.right = 32;
  sunLight.shadow.camera.top = 32;
  sunLight.shadow.camera.bottom = -32;
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 95;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  fillLight = new THREE.DirectionalLight(0xFFDCE5, 0.35);
  fillLight.position.set(-18, 15, -14);
  scene.add(fillLight);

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

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

function initWeatherParticles() {
  const count = 130;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 44;
    pos[i * 3 + 1] = 0.5 + Math.random() * 14;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 44;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  weatherParticles = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: 0xFFF2AE, size: 0.16, transparent: true, opacity: 0.82 })
  );
  scene.add(weatherParticles);
}

function clearDynamicEntities() {
  placedMeshes.clear();
  cropMeshes.clear();
  resourceNodes.length = 0;
  fishEntities.length = 0;
  bugEntities.length = 0;
  neighborEntities.length = 0;
}

function getTerrainHeightWorld(wx, wz) {
  const g = worldToGrid(wx, wz);
  if (!g) return -0.35;
  const cell = state.terrain[g.gz][g.gx];
  if (cell.water) return Math.max(-0.1, cell.h * ELEV_STEP - 0.12);
  return cell.h * ELEV_STEP + 0.13;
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

    // 2) 주요 행성 건물 배치 (초대된 이웃 집만 노출)
    planetRefs.buildingMeshes = [];
    for (const bState of state.buildings) {
      const bMeta = PLANET_BUILDINGS.find((x) => x.id === bState.id);
      if (!bMeta) continue;
      if (bMeta.unlockedByNeighbor && !state.invitedNeighbors.includes(bMeta.unlockedByNeighbor)) continue;
      const wp = gridToWorld(bState.gx, bState.gz);
      const by = getTerrainHeightWorld(wp.x, wp.z);
      const bm = buildPlanetBuildingMesh(bState.id);
      bm.position.set(wp.x, by, wp.z);
      bm.rotation.y = bState.rotY || 0;
      worldGroup.add(bm);
      planetRefs.buildingMeshes.push(bm);
    }

    // 3) 텃밭 작물 타일 마운트
    for (const plot of state.cropPlots) {
      mountCropPlot(plot);
    }

    // 4) 유성 별광석 · 해변 표류별 · 야생 허브 수풀 · 광맥 바위 스폰 (미니어처 비율)
    const oreCoords = [[-8.2, -7.8, false], [9.4, -6.8, false], [-9.2, 10.2, true], [7.8, 11.4, true]];
    if (state.weather === 'meteor' || state.planetOrigin === 'starsea') {
      oreCoords.push([2.8, -8.8, false], [-2.2, 11.2, true]);
    }
    oreCoords.forEach(([ox, oz, isDrift], idx) => {
      const id = `node_${idx}`;
      const m = buildStarOreMesh(id, isDrift);
      m.position.set(ox, getTerrainHeightWorld(ox, oz), oz);
      worldGroup.add(m);
      resourceNodes.push({ id, kind: isDrift ? 'drift_star' : 'star_ore', mesh: m, x: ox, z: oz });
    });

    const forageCoords = [
      [-5.1, -0.6, 'herb'],
      [4.7, 1.3, 'herb'],
      [-3.5, 8.2, 'herb'],
      [-6.6, -5.6, 'mineral'],
      [5.3, -4.9, 'mineral'],
      [4.1, 8.5, 'mineral']
    ];
    forageCoords.forEach(([fx, fz, variant], idx) => {
      const id = `forage_${idx}`;
      const m = buildForageNodeMesh(id, variant);
      m.position.set(fx, getTerrainHeightWorld(fx, fz), fz);
      worldGroup.add(m);
      resourceNodes.push({ id, kind: variant === 'mineral' ? 'mineral_spot' : 'forage_spot', variant, mesh: m, x: fx, z: fz });
    });

    // 5) 물가 물고기 그림자 & 꽃밭 곤충 스폰
    for (let gz = 0; gz < GRID_N; gz++) {
      for (let gx = 0; gx < GRID_N; gx++) {
        if (state.terrain[gz][gx].water && fishEntities.length < 5) {
          const wp = gridToWorld(gx, gz);
          const fid = `fish_${gx}_${gz}`;
          const fm = buildFishShadowMesh(fid);
          fm.position.set(wp.x, 0.02, wp.z);
          worldGroup.add(fm);
          fishEntities.push({ id: fid, mesh: fm, baseX: wp.x, baseZ: wp.z, phase: Math.random() * 6 });
        }
      }
    }

    const bugTypes = ['bug_sakura_moth', 'bug_luca_firefly', 'bug_honey_beetle'];
    [[-4, -2], [6, 3], [-9, 2], [9, -2]].forEach(([bx, bz], idx) => {
      const spId = bugTypes[idx % bugTypes.length];
      const bm = buildBugMesh(`bug_${idx}`, spId);
      bm.position.set(bx, getTerrainHeightWorld(bx, bz) + 0.9, bz);
      worldGroup.add(bm);
      bugEntities.push({ id: `bug_${idx}`, speciesId: spId, mesh: bm, baseX: bx, baseZ: bz, phase: idx * 1.7 });
    });

    // 6) 산책하는 동물 이웃·라이벌 NPC 스폰 (광장 산책로 주변 안전 지점)
    const npcSpawns = [[-1.6, 1.8], [1.6, 2.8], [-2.2, 4.4]];
    NEIGHBORS_DATA.forEach((nb, idx) => {
      if (idx > 0 && !state.invitedNeighbors.includes(nb.id) && idx < 2) return;
      const nm = buildAvatarMesh(
        { species: nb.species, outfit: 'cardigan', hat: 'flower_crown', color: nb.color, hair: 'bob', eye: 'starry' },
        { species: AVATAR_SPECIES, colors: AVATAR_COLORS, eyes: AVATAR_EYES }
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

    // 7) 야외 배치된 가구 마운트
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
  const mesh = buildFurnitureMesh(cat);
  mesh.position.set(entry.pos[0], entry.pos[1], entry.pos[2]);
  mesh.rotation.y = entry.rotY || 0;
  mesh.userData.placedUid = entry.uid;
  mesh.userData.catalogId = entry.catalogId;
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

// ==================== 조명 · 계절 · 날씨 연출 ====================
function applyAtmosphere() {
  const btn = document.getElementById('pp-btn-lighting');
  const seasonCfg = getSeasonCfg();
  const wCfg = WEATHERS.find((w) => w.id === state.weather) || WEATHERS[0];

  if (state.lightingMode === 'day') {
    scene.background = getImageTexture('./assets/ui/sky_pastel_day.png');
    scene.fog.color.set('#EBF6FF');
    hemiLight.color.set('#E8F6FF');
    hemiLight.groundColor.set('#F5BA86');
    hemiLight.intensity = state.weather === 'rain' ? 0.9 : 1.12;
    sunLight.color.set('#FFF2CE');
    sunLight.intensity = state.weather === 'rain' ? 1.0 : 2.02;
    sunLight.position.set(19, 29, 21);
    fillLight.color.set('#FFD8E6');
    fillLight.intensity = 0.42;
    if (btn) btn.textContent = '☀️ 낮';
  } else if (state.lightingMode === 'sunset') {
    scene.background = getImageTexture('./assets/ui/sky_sunset_rose.png');
    scene.fog.color.set('#FAD0CE');
    hemiLight.color.set('#FFD6DE');
    hemiLight.groundColor.set('#D98B6C');
    hemiLight.intensity = 0.98;
    sunLight.color.set('#FF9A72');
    sunLight.intensity = 1.92;
    sunLight.position.set(-22, 15, 20);
    fillLight.color.set('#E0B8FF');
    fillLight.intensity = 0.48;
    if (btn) btn.textContent = '🌅 노을';
  } else {
    scene.background = getSkyGradientTexture('night');
    scene.fog.color.set('#223056');
    hemiLight.intensity = 0.62;
    sunLight.color.set('#A8C5FF');
    sunLight.intensity = 0.68;
    sunLight.position.set(12, 26, -16);
    fillLight.intensity = 0.25;
    if (btn) btn.textContent = '🌙 밤';
  }

  if (weatherParticles) {
    if (state.weather === 'rain') weatherParticles.material.color.set('#99DCFF');
    else if (state.weather === 'meteor' || state.lightingMode === 'night') weatherParticles.material.color.set('#FFE875');
    else weatherParticles.material.color.set(seasonCfg.particleHex);
  }

  const swEl = document.getElementById('pp-season-weather-label');
  if (swEl) swEl.textContent = `${seasonCfg.label} · ${wCfg.label}`;
}

function refreshAvatarVisuals() {
  const catalogs = { species: AVATAR_SPECIES, colors: AVATAR_COLORS, eyes: AVATAR_EYES };
  const sp = AVATAR_SPECIES.find((s) => s.id === state.avatar.species) || AVATAR_SPECIES[0];
  const imgEl = document.getElementById('pp-hud-avatar-img');
  if (imgEl) imgEl.src = sp.img;

  if (fpHandsGroup) {
    camera.remove(fpHandsGroup);
    fpHandsGroup = null;
  }
  if (worldAvatarMesh) scene.remove(worldAvatarMesh);
  worldAvatarMesh = buildAvatarMesh(state.avatar, catalogs);
  const handTool = state.decorateMode || state.planetMakerMode ? 'wand' : state.activeTool;
  if (handTool !== 'hand') {
    const toolProp = buildFirstPersonHands(state.avatar, catalogs, handTool);
    toolProp.scale.setScalar(0.65);
    toolProp.position.set(0.18, 0.68, 0.42);
    worldAvatarMesh.add(toolProp);
  }
  worldAvatarMesh.visible = true;
  scene.add(worldAvatarMesh);

  if (avatarPreview?.scene) {
    if (avatarPreview.mesh) avatarPreview.scene.remove(avatarPreview.mesh);
    avatarPreview.mesh = buildAvatarMesh(state.avatar, catalogs, 1.0);
    avatarPreview.scene.add(avatarPreview.mesh);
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

function harvestSinglePlot(plot, silent = false) {
  const cfg = CROPS_CATALOG.find((c) => c.id === plot.cropId);
  if (!cfg) return;
  const starMult = plot.quality >= 3 ? 1.6 : plot.quality === 2 ? 1.25 : 1.0;
  const sellVal = Math.round(cfg.baseSell * starMult);
  systems.addInv(cfg.id, 1);
  // 밭 수확 연동 부자재 드롭
  systems.addInv('clover', 1);
  systems.addInv('herb_berry', 1);
  const bonusTags = ['🍀+1', '🍒+1'];
  if ((plot.quality || 1) >= 2) { systems.addInv('pink_rose', 1); bonusTags.push('🌹+1'); }
  if ((plot.quality || 1) >= 3 || cfg.isHybrid) { systems.addInv('gold_flake', 1); bonusTags.push('✨+1'); }

  state.coins += Math.round(sellVal * 0.45);
  spawnBurst(new THREE.Vector3(plot.x, 0.4, plot.z), cfg.color);

  plot.cropId = null;
  plot.stage = 0;
  plot.watered = false;
  plot.fertilized = false;
  plot.quality = 1;
  mountCropPlot(plot);
  renderCatalogCards();

  if (!silent) {
    systems.grantLucaEnergy(12, `🌾 ${cfg.name} 수확! (${bonusTags.join(' ')})`);
  }
}

function scheduleNodeRespawn(savedNode) {
  setTimeout(() => {
    if (state.currentZone !== 'planet' || !worldGroup) return;
    if (resourceNodes.some((r) => r.id === savedNode.id)) return;
    let m;
    if (savedNode.kind === 'forage_spot' || savedNode.kind === 'mineral_spot') {
      m = buildForageNodeMesh(savedNode.id, savedNode.variant || (savedNode.kind === 'mineral_spot' ? 'mineral' : 'herb'));
    } else {
      m = buildStarOreMesh(savedNode.id, savedNode.kind === 'drift_star');
    }
    m.position.set(savedNode.x, getTerrainHeightWorld(savedNode.x, savedNode.z), savedNode.z);
    worldGroup.add(m);
    resourceNodes.push({ ...savedNode, mesh: m });
  }, 16000);
}

function collectResourceNode(node, idx, silent = false) {
  const dropBadges = [];
  const grant = (id, qty, icon) => {
    systems.addInv(id, qty);
    dropBadges.push(`${icon}+${qty}`);
  };

  if (node.kind === 'forage_spot') {
    grant('clover', 2, '🍀');
    grant('wood', 1, '🪵');
    const floraPick = Math.random();
    if (floraPick < 0.36) grant('lavender', 1, '🪻');
    else if (floraPick < 0.72) grant('pink_rose', 1, '🌹');
    else grant('herb_berry', 2, '🍒');
    if (state.weather === 'rain') grant('dew_drop', 1, '💧');
  } else if (node.kind === 'mineral_spot') {
    grant('cream_sand', 2, '🏜️');
    grant('terracotta', 1, '🧱');
    grant('mint_quartz', 1, '🧪');
    if (Math.random() < 0.45) grant('gold_flake', 1, '✨');
  } else if (node.kind === 'drift_star') {
    grant('drift_star', 1, '🍾');
    grant('star_shell', 2, '🐚');
    grant('silk_ribbon', 1, '🎀');
    systems.unlockInspo('card_star_fountain');
  } else {
    grant('star_ore', 1, '💎');
    grant('mint_quartz', 1, '🧪');
    grant('wood', 1, '🪵');
    grant('gold_flake', 1, '✨');
    systems.unlockInspo('card_meteor_lamp');
  }

  spawnBurst(node.mesh.position, node.kind === 'forage_spot' ? '#95E27A' : '#D8B4FF');
  worldGroup.remove(node.mesh);
  const snapshot = { id: node.id, kind: node.kind, variant: node.variant, x: node.x, z: node.z };
  resourceNodes.splice(idx, 1);
  scheduleNodeRespawn(snapshot);
  renderCatalogCards();

  if (!silent) {
    systems.grantLucaEnergy(14, `${dropBadges.join(' · ')} 획득!`);
  }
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
  if (!movingOriginBackup) {
    if (state.coins < cat.price) {
      showToast(`🌰 코인 부족 (${cat.price})`);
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
    uid: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    catalogId: cat.id,
    pos: [...currentSnapPose.pos],
    rotY: currentSnapPose.rotY,
    lightOn: true,
    blindOpen: true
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

// ==================== 눈앞 단일 상호작용 (E키 / 클릭) ====================
function handleContextInteraction() {
  const target = getAimedObject(6.5);
  if (!target) return;

  // 1) 배치된 가구 상호작용 (앉기 / 조명 토글 / 원목 블라인드 토글 / 요리 / 옷장)
  if (target.userData.placedUid) {
    const arr = getActivePlacedArray();
    const entry = arr.find((x) => x.uid === target.userData.placedUid);
    const cat = getCatalogItem(target.userData.catalogId);
    if (!entry || !cat) return;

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
      openModal('pp-modal-avatar');
      return;
    }
    if (cat.interactType === 'sit') {
      const dir = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), entry.rotY || 0);
      player.pos.set(target.position.x + dir.x * 0.4, target.position.y, target.position.z + dir.z * 0.4);
      player.yaw = entry.rotY || 0;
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

  // 2) 행성 건물 / 루카 나무 / 작물 / 물고기 / 곤충 / 광석 / 이웃 상호작용
  const kind = target.userData.interactKind;
  if (kind === 'exit_house') {
    enterOrExitHouse('planet');
  } else if (kind === 'luca_arbor') {
    systems.openSubAppModal('luca');
  } else if (kind === 'starsea_voyage') {
    systems.openSubAppModal('voyage');
  } else if (kind === 'building') {
    const bId = target.userData.buildingId;
    if (bId === 'player_house') enterOrExitHouse('indoor');
    else if (bId === 'omni_gallery') systems.openSubAppModal('gallery');
    else if (bId === 'general_shop') systems.openSubAppModal('stardash');
    else if (bId === 'plaza_hq') systems.openSubAppModal('origin');
    else systems.openSubAppModal('neighbors');
  } else if (kind === 'crop_plot') {
    const plot = state.cropPlots.find((p) => p.id === target.userData.plotId);
    if (!plot) return;
    if (!plot.cropId) {
      const seedCfg = CROPS_CATALOG.find((c) => c.id === state.selectedSeedId) || CROPS_CATALOG[0];
      if (state.coins < seedCfg.seedCost) { showToast('🌰 씨앗 비용이 부족해요!'); return; }
      state.coins -= seedCfg.seedCost;
      plot.cropId = seedCfg.id;
      plot.stage = 0;
      plot.watered = true;
      systems.addInv('dew_drop', 1);
      if ((state.inventory.fertilizer || 0) > 0) {
        state.inventory.fertilizer--;
        plot.fertilized = true;
        plot.quality = 3;
      }
      mountCropPlot(plot);
      showToast(`🌱 ${seedCfg.name} 파종 · 💧+1`);
    } else if (plot.stage >= 2) {
      harvestSinglePlot(plot, false);
    } else {
      plot.watered = true;
      systems.addInv('dew_drop', 2);
      if (Math.random() < 0.55) systems.addInv('terracotta', 1);
      if ((state.inventory.fertilizer || 0) > 0 && !plot.fertilized) {
        state.inventory.fertilizer--;
        plot.fertilized = true;
        plot.quality = 3;
      }
      showToast('🚿 물주기 완료 · 💧+2');
      mountCropPlot(plot);
    }
    renderCatalogCards();
    updateHUD();
    saveState();
  } else if (kind === 'star_ore' || kind === 'drift_star' || kind === 'forage_spot' || kind === 'mineral_spot') {
    const idx = resourceNodes.findIndex((n) => n.id === target.userData.nodeId);
    if (idx !== -1) collectResourceNode(resourceNodes[idx], idx, false);
  } else if (kind === 'fish_spot') {
    const pool = ['fish_cloud_carp', 'fish_star_koi', 'fish_udon_puffer'];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    systems.addInv(pick, 1);
    systems.addInv('star_shell', 2);
    systems.addInv('dew_drop', 1);
    const extra = Math.random() < 0.35 ? ' · 🍾+1' : '';
    if (extra) systems.addInv('drift_star', 1);
    spawnBurst(target.position, '#8CE2FF');
    renderCatalogCards();
    systems.grantLucaEnergy(16, `🎣 낚시 성공 · 🐚+2 · 💧+1${extra}`);
  } else if (kind === 'bug_spot') {
    const idx = bugEntities.findIndex((b) => b.id === target.userData.bugId);
    if (idx !== -1) {
      const b = bugEntities[idx];
      systems.addInv(b.speciesId, 1);
      systems.addInv('silk_ribbon', 1);
      systems.addInv('lavender', 1);
      spawnBurst(b.mesh.position, '#E5FF8A');
      worldGroup.remove(b.mesh);
      bugEntities.splice(idx, 1);
      renderCatalogCards();
      systems.grantLucaEnergy(15, '🦋 포충망 채집 · 🎀+1 · 🪻+1');
    }
  } else if (kind === 'neighbor') {
    systems.openSubAppModal('neighbors');
  }
}

// ==================== 스탯 & HUD & 카탈로그 ====================
function computeDecorStats() {
  let pop = state.starDashBonusPop || 0;
  let inc = 0;
  const counts = { forest: 0, tea: 0, cloud: 0 };
  const allPlaced = [...state.planetPlaced, ...state.indoorPlaced];

  for (const b of state.buildings) {
    const bm = PLANET_BUILDINGS.find((x) => x.id === b.id);
    if (!bm) continue;
    if (bm.unlockedByNeighbor && !state.invitedNeighbors.includes(bm.unlockedByNeighbor)) continue;
    const lv = (state.buildingLevels && state.buildingLevels[b.id]) || 1;
    pop += Math.round((bm.basePop || 60) * 0.45 * (1 + (lv - 1) * 0.35));
    inc += Math.round((bm.baseInc || 50) * 0.45 * (1 + (lv - 1) * 0.35));
  }

  for (const it of allPlaced) {
    const cat = getCatalogItem(it.catalogId);
    if (!cat) continue;
    pop += cat.popularityPct;
    inc += cat.incomePct;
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
  setTxt('pp-pop-val', `+${pop}%`);
  setTxt('pp-inc-val', `+${inc}%`);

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

  listEl.innerHTML = filtered.map((it) => {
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
  syncStudioBar();
  syncViewToggleBtn();
  refreshAvatarVisuals();
  if (!state.decorateMode) setGhostCatalogItem(null);
  else if (!state.selectedCatalogId) setGhostCatalogItem(state.currentZone === 'indoor' ? 'forest_sofa' : 'pastel_flower_planter');
}

function openModal(id) {
  if (document.pointerLockElement) document.exitPointerLock();
  if (id === 'pp-modal-phone') systems.renderPhoneHome();
  if (id === 'pp-modal-presets') systems.renderPresetsModal();
  if (id === 'pp-modal-expand') systems.renderExpandModal();
  if (id === 'pp-modal-avatar') {
    systems.renderAvatarModal();
    initAvatarPreviewStage();
  }
  document.getElementById(id)?.classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id)?.classList.add('hidden');
}

function initAvatarPreviewStage() {
  if (avatarPreview) return;
  const canvas = document.getElementById('pp-avatar-preview-canvas');
  if (!canvas) return;
  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, 174 / 206, 0.1, 20);
  cam.position.set(0, 1.04, 3.25);
  cam.lookAt(0, 0.84, 0);
  const ren = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  ren.setSize(174, 206);
  ren.outputColorSpace = THREE.SRGBColorSpace;
  sc.add(new THREE.HemisphereLight(0xFFFDF8, 0xE8C89E, 1.35));
  const dl = new THREE.DirectionalLight(0xFFF4DC, 1.2);
  dl.position.set(3, 5, 4);
  sc.add(dl);
  const mesh = buildAvatarMesh(state.avatar, { species: AVATAR_SPECIES, colors: AVATAR_COLORS, eyes: AVATAR_EYES });
  sc.add(mesh);
  avatarPreview = { scene: sc, camera: cam, renderer: ren, mesh };
}

// ==================== 이벤트 바인딩 ====================
function bindEvents() {
  const wrap = document.getElementById('petit-planet-canvas-wrap');

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') player.keys.w = true;
    if (k === 's' || e.key === 'ArrowDown') player.keys.s = true;
    if (k === 'a' || e.key === 'ArrowLeft') player.keys.a = true;
    if (k === 'd' || e.key === 'ArrowRight') player.keys.d = true;
    if (e.code === 'Space' && player.onGround) { player.velY = 5.6; player.onGround = false; }
    if (e.code === 'Tab') { e.preventDefault(); toggleDecorateMode(); }
    if (k === 'm') togglePlanetMaker();
    if (k === 'p') openModal('pp-modal-phone');
    if (k === 'f') performMultiTileBatchAction();
    if (k === 'e' && !state.decorateMode && !state.planetMakerMode) handleContextInteraction();
    if (k === 'r' && state.decorateMode) state.previewRotY += Math.PI / 6;
    if (k === 'x' && state.decorateMode) removeAimedPlacedItem();
    if (k === 'q') camRig.targetYaw -= 0.32;
    if (k === 'v') {
      state.birdEyeOverride = !state.birdEyeOverride;
      syncViewToggleBtn();
    }
    const toolMap = { '1': 'hand', '2': 'watering', '3': 'rod', '4': 'net', '5': 'hammer' };
    if (toolMap[k]) selectQuickTool(toolMap[k]);
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') player.keys.w = false;
    if (k === 's' || e.key === 'ArrowDown') player.keys.s = false;
    if (k === 'a' || e.key === 'ArrowLeft') player.keys.a = false;
    if (k === 'd' || e.key === 'ArrowRight') player.keys.d = false;
  });

  wrap.addEventListener('pointerdown', (e) => {
    if (e.button === 2 && state.decorateMode) { removeAimedPlacedItem(); return; }
    player.draggingLook = true;
    player.dragMovedPx = 0;
    player.lastPointerX = e.clientX;
    player.lastPointerY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    usePointerRay = true;

    if (player.draggingLook) {
      const dx = e.clientX - player.lastPointerX;
      const dy = e.clientY - player.lastPointerY;
      player.dragMovedPx += Math.hypot(dx, dy);
      player.lastPointerX = e.clientX;
      player.lastPointerY = e.clientY;
      // 자유 360도 카메라 회전 잠금: 캐릭터 추종 카메라 시점 유지
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!player.draggingLook) return;
    player.draggingLook = false;
    if (e.target !== renderer.domElement || player.dragMovedPx >= 6 || e.button !== 0) return;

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
        handleContextInteraction();
      } else {
        // 바닥 타일 클릭 시 캐릭터가 총총 걸어가는 2.5D 탭 이동!
        const floors = state.currentZone === 'indoor' ? (indoorRefs?.placementTargets.floors || []) : (planetRefs?.floorMeshes || []);
        raycaster.setFromCamera(pointerNdc, camera);
        const fHits = raycaster.intersectObjects(floors, false);
        if (fHits.length > 0) {
          player.walkTarget = fHits[0].point.clone();
          if (walkTargetRing) {
            walkTargetRing.visible = true;
            walkTargetRing.position.set(player.walkTarget.x, player.walkTarget.y + 0.05, player.walkTarget.z);
          }
        }
      }
    }
  });

  wrap.addEventListener('contextmenu', (e) => e.preventDefault());
  wrap.addEventListener('wheel', (e) => {
    if (state.decorateMode && state.selectedCatalogId && e.shiftKey) {
      state.previewRotY += (e.deltaY > 0 ? 1 : -1) * (Math.PI / 12);
    } else {
      const delta = THREE.MathUtils.clamp(e.deltaY * 0.00085, -0.14, 0.14);
      camRig.targetZoom = THREE.MathUtils.clamp(camRig.targetZoom + delta, 0.60, 1.28);
    }
  }, { passive: true });

  document.getElementById('pp-btn-zoom-in')?.addEventListener('click', () => {
    camRig.targetZoom = THREE.MathUtils.clamp(camRig.targetZoom - 0.12, 0.60, 1.28);
  });
  document.getElementById('pp-btn-zoom-out')?.addEventListener('click', () => {
    camRig.targetZoom = THREE.MathUtils.clamp(camRig.targetZoom + 0.12, 0.60, 1.28);
  });

  document.querySelectorAll('.pp-dpad-btn').forEach((btn) => {
    const dir = btn.dataset.move;
    btn.addEventListener('pointerdown', () => { player.keys[dir] = true; });
    btn.addEventListener('pointerup', () => { player.keys[dir] = false; });
    btn.addEventListener('pointerleave', () => { player.keys[dir] = false; });
  });

  document.querySelectorAll('[data-qtool]').forEach((btn) => {
    btn.addEventListener('click', () => selectQuickTool(btn.dataset.qtool));
  });

  document.querySelectorAll('[data-mtool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.makerTool = btn.dataset.mtool;
      state.movingBuildingId = null;
      document.querySelectorAll('[data-mtool]').forEach((x) => x.classList.toggle('active', x === btn));
    });
  });

  document.getElementById('pp-btn-phone')?.addEventListener('click', () => openModal('pp-modal-phone'));
  document.getElementById('pp-btn-bldg-shop')?.addEventListener('click', () => systems.openSubAppModal('p2p_market'));
  document.getElementById('pp-btn-mat-pill')?.addEventListener('click', () => systems.openSubAppModal('mat_bag'));
  document.getElementById('pp-btn-bldg-stamp')?.addEventListener('click', () => systems.openSubAppModal('bldg_shop'));
  document.getElementById('pp-btn-back-phone')?.addEventListener('click', () => {
    closeModal('pp-modal-universal');
    openModal('pp-modal-phone');
  });
  document.getElementById('pp-btn-zone-switch')?.addEventListener('click', () => enterOrExitHouse());
  document.getElementById('pp-btn-maker')?.addEventListener('click', () => togglePlanetMaker());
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
  document.getElementById('pp-btn-batch-action')?.addEventListener('click', () => performMultiTileBatchAction());
  document.getElementById('pp-btn-cash-bonus')?.addEventListener('click', () => {
    const { pop, inc } = computeDecorStats();
    const bonus = Math.max(100, Math.round((pop + inc) * 0.25));
    state.coins += bonus;
    spawnBurst(player.pos, '#FFE066');
    updateHUD();
    saveState();
    showToast(`💸 행성 인기 수익 보너스 +${bonus.toLocaleString()} 코인 수령!`);
  });
  document.getElementById('pp-interact-prompt')?.addEventListener('click', () => handleContextInteraction());

  document.getElementById('pp-btn-lighting')?.addEventListener('click', () => {
    const order = ['day', 'sunset', 'night'];
    state.lightingMode = order[(order.indexOf(state.lightingMode) + 1) % order.length];
    applyAtmosphere();
    saveState();
  });

  document.getElementById('pp-btn-view-toggle')?.addEventListener('click', () => {
    state.birdEyeOverride = !state.birdEyeOverride;
    syncViewToggleBtn();
  });

  document.getElementById('pp-btn-rotate-left')?.addEventListener('click', () => { state.previewRotY += Math.PI / 4; });
  document.getElementById('pp-btn-clear-hand')?.addEventListener('click', () => setGhostCatalogItem(null));
  document.getElementById('pp-btn-remove-aimed')?.addEventListener('click', () => removeAimedPlacedItem());

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
}

function selectQuickTool(toolId) {
  state.activeTool = toolId;
  document.querySelectorAll('[data-qtool]').forEach((b) => b.classList.toggle('active', b.dataset.qtool === toolId));
  refreshAvatarVisuals();

  // 도구 버튼(1~5) 선택 시 캐릭터와 가장 가까운 주변 대상 즉시 행동 연계
  if (state.currentZone !== 'planet' || state.decorateMode || state.planetMakerMode) return;
  const nearDist = 5.4;
  const findNearestNodeIdx = (pred) => {
    let bestIdx = -1;
    let bestD = nearDist;
    resourceNodes.forEach((n, idx) => {
      if (!pred(n)) return;
      const d = Math.hypot(n.x - player.pos.x, n.z - player.pos.z);
      if (d <= bestD) { bestD = d; bestIdx = idx; }
    });
    return bestIdx;
  };
  if (toolId === 'hand') {
    const idx = findNearestNodeIdx((n) => n.kind === 'forage_spot' || n.kind === 'drift_star');
    if (idx !== -1) collectResourceNode(resourceNodes[idx], idx, false);
  } else if (toolId === 'watering') {
    const plot = state.cropPlots.find((p) => Math.hypot(p.x - player.pos.x, p.z - player.pos.z) <= nearDist);
    if (plot) {
      plot.watered = true;
      systems.addInv('dew_drop', 2);
      if (Math.random() < 0.5) systems.addInv('terracotta', 1);
      mountCropPlot(plot);
      renderCatalogCards();
      updateHUD();
      saveState();
      showToast('🚿 물주기 · 💧+2');
    }
  } else if (toolId === 'rod') {
    const fish = fishEntities.find((f) => Math.hypot(f.baseX - player.pos.x, f.baseZ - player.pos.z) <= nearDist + 1.2);
    if (fish) {
      systems.addInv('fish_cloud_carp', 1);
      systems.addInv('star_shell', 2);
      systems.addInv('dew_drop', 1);
      spawnBurst(fish.mesh.position, '#8CE2FF');
      renderCatalogCards();
      systems.grantLucaEnergy(16, '🎣 낚시 성공 · 🐚+2 · 💧+1');
    }
  } else if (toolId === 'net') {
    const bIdx = bugEntities.findIndex((b) => b.mesh.position.distanceTo(player.pos) <= nearDist);
    if (bIdx !== -1) {
      const b = bugEntities[bIdx];
      systems.addInv(b.speciesId, 1);
      systems.addInv('silk_ribbon', 1);
      systems.addInv('lavender', 1);
      spawnBurst(b.mesh.position, '#E5FF8A');
      worldGroup.remove(b.mesh);
      bugEntities.splice(bIdx, 1);
      renderCatalogCards();
      systems.grantLucaEnergy(15, '🦋 포충망 · 🎀+1 · 🪻+1');
    }
  } else if (toolId === 'hammer') {
    const idx = findNearestNodeIdx((n) => n.kind === 'mineral_spot' || n.kind === 'star_ore');
    if (idx !== -1) collectResourceNode(resourceNodes[idx], idx, false);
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

  // 2) 행성 주요 건물 풋프린트 (대형 구조물)
  for (const b of state.buildings) {
    const bm = PLANET_BUILDINGS.find((x) => x.id === b.id);
    if (!bm) continue;
    if (bm.unlockedByNeighbor && !state.invitedNeighbors.includes(bm.unlockedByNeighbor)) continue;
    const wp = gridToWorld(b.gx, b.gz);
    obs.push({ x: wp.x, z: wp.z, rx: forPlacement ? 1.88 : 1.66, rz: forPlacement ? 1.56 : 1.38, kind: 'building', buildingId: b.id });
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
      // 전용 텃밭 마당 내부 침범 방지
      if (wx >= -9.0 && wx <= -4.1 && wz >= 5.8 && wz <= 9.65) return true;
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
  if (Math.hypot(nx, nz) > 14.8) return false;
  if (!isOnWoodenBridge(nx, nz)) {
    const g = worldToGrid(nx, nz);
    if (!g || state.terrain[g.gz][g.gx].water) return false;
  }
  const targetY = isOnWoodenBridge(nx, nz) ? 0.28 : getTerrainHeightWorld(nx, nz);
  return (targetY - curY) <= 0.85 && (curY - targetY) <= 1.25;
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
        // 인접 작물 교배 변이 체크!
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
  exit_house: '외출하기',
  luca_arbor: '루카 나무',
  starsea_voyage: '별바다 출항',
  star_ore: '⛏️ 별광석 채광',
  mineral_spot: '⛏️ 사암·쿼츠 채광',
  forage_spot: '✋ 허브·장미 채집',
  drift_star: '✋ 표류별병 줍기',
  fish_spot: '🎣 낚시하기',
  bug_spot: '🦋 포충망 채집',
  neighbor: '이웃 대화',
  crop_plot: '🌱 텃밭 돌보기'
};

function syncViewToggleBtn() {
  const isBird = state.decorateMode || state.planetMakerMode || state.birdEyeOverride;
  const txt = document.getElementById('pp-view-btn-txt');
  if (txt) txt.textContent = isBird ? '쿼터 (V)' : '뷰 (V)';
}

function tickPrompt() {
  const promptEl = document.getElementById('pp-interact-prompt');
  const promptTxt = document.getElementById('pp-interact-text');

  if (state.decorateMode) {
    computePlacementSnap();
    promptEl?.classList.add('hidden');
    return;
  }
  if (ghostGroup) ghostGroup.visible = false;
  if (ghostRing) ghostRing.visible = false;

  const aimed = getAimedObject(90);
  if (aimed && promptEl && promptTxt) {
    let label = '상호작용';
    if (aimed.userData.placedUid) {
      label = getCatalogItem(aimed.userData.catalogId)?.interactLabel || '가구 상호작용';
    } else if (aimed.userData.interactKind === 'building') {
      const bm = PLANET_BUILDINGS.find((b) => b.id === aimed.userData.buildingId);
      label = aimed.userData.buildingId === 'player_house' ? '내 우동 코티지 실내 들어가기' : `${bm?.name || '건물'} 열기`;
    } else {
      label = PROMPT_LABELS[aimed.userData.interactKind] || '살펴보기';
    }
    promptTxt.textContent = label;
    const wp = new THREE.Vector3();
    aimed.getWorldPosition(wp);
    wp.y += 1.35;
    wp.project(camera);
    if (wp.z < 1) {
      const sx = THREE.MathUtils.clamp((wp.x * 0.5 + 0.5) * window.innerWidth, 120, window.innerWidth - 120);
      const sy = THREE.MathUtils.clamp((-wp.y * 0.5 + 0.5) * window.innerHeight - 16, 70, window.innerHeight - 90);
      promptEl.style.left = `${sx}px`;
      promptEl.style.top = `${sy}px`;
      promptEl.classList.remove('hidden');
      return;
    }
  }
  promptEl?.classList.add('hidden');
}

let lastTime = performance.now();
let passiveAcc = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // 카메라 기준 방향 2.5D 이동 + 바닥 탭 이동 지원
  const fwd = new THREE.Vector3(-Math.sin(camRig.yaw), 0, -Math.cos(camRig.yaw));
  const rgt = new THREE.Vector3(Math.cos(camRig.yaw), 0, -Math.sin(camRig.yaw));
  const mv = new THREE.Vector3();
  if (player.keys.w) mv.add(fwd);
  if (player.keys.s) mv.sub(fwd);
  if (player.keys.d) mv.add(rgt);
  if (player.keys.a) mv.sub(rgt);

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
  const charRadius = 0.24;
  const safeX = player.pos.x;
  const safeZ = player.pos.z;
  const mvDir = new THREE.Vector3();

  // 캐릭터 간 소프트 반발 속도 감쇠 적용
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
    mv.normalize();
    mvDir.copy(mv);
    player.facingYaw = Math.atan2(mv.x, mv.z);
    mv.multiplyScalar(4.6 * dt);
    moving = true;
    if (canMoveTo(player.pos.x + mv.x, player.pos.z, player.pos.y)) player.pos.x += mv.x;
    if (canMoveTo(player.pos.x, player.pos.z + mv.z, player.pos.y)) player.pos.z += mv.z;
  }

  // 다중 패스 부드러운 밀어내기(Depenetration) + 접선 방향 슬라이딩 유지 (역방향 튕김 없음)
  const smallKinds = new Set(['lamp', 'planter', 'arch_post', 'statue', 'furn_small']);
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

  // 장애물 밀어내기로 인해 물·절벽 경계로 밀렸을 경우 안전한 지면으로 복원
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

  // 탭 이동 중 대형 벽에 완전히 막혔을 때만 목표 해제 (소형 소품은 슬라이딩 우회 유지)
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

  // 이웃·라이벌 캐릭터 자율 산책 + 장애물 충돌 + 캐릭터 간 부드러운 분리 물리
  for (let i = 0; i < neighborEntities.length; i++) {
    const nb = neighborEntities[i];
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

    // 플레이어 ↔ 이웃 캐릭터 충돌 분리 (끼임 없이 부드럽게 비켜감)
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

    // NPC ↔ NPC 간 관통 방지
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

    nb.pos.y = isOnWoodenBridge(nb.pos.x, nb.pos.z) ? 0.28 : getTerrainHeightWorld(nb.pos.x, nb.pos.z);
    nb.mesh.position.copy(nb.pos);
    const yawDiff = Math.atan2(Math.sin(nb.dirYaw - nb.mesh.rotation.y), Math.cos(nb.dirYaw - nb.mesh.rotation.y));
    nb.mesh.rotation.y += yawDiff * Math.min(1, dt * 8);
  }

  const floorY = isOnWoodenBridge(player.pos.x, player.pos.z) ? 0.28 : resolveGroundY(player.pos.x, player.pos.z, player.pos.y);
  player.velY -= 15 * dt;
  player.pos.y += player.velY * dt;
  if (player.pos.y <= floorY) {
    player.pos.y = THREE.MathUtils.lerp(player.pos.y, floorY, 0.45);
    player.velY = 0;
    player.onGround = true;
  }

  player.bobPhase = moving && player.onGround ? player.bobPhase + dt * 13 : THREE.MathUtils.lerp(player.bobPhase, 0, dt * 8);
  const hopY = moving ? Math.abs(Math.sin(player.bobPhase)) * 0.14 : 0;

  if (worldAvatarMesh) {
    worldAvatarMesh.position.set(player.pos.x, player.pos.y + hopY, player.pos.z);
    const diff = Math.atan2(Math.sin(player.facingYaw - worldAvatarMesh.rotation.y), Math.cos(player.facingYaw - worldAvatarMesh.rotation.y));
    worldAvatarMesh.rotation.y += diff * Math.min(1, dt * 12);
  }

  // 쁘띠 플래닛 캐릭터 추종 카메라 + 부드러운 시선 리드 + 쾌적한 줌 배속
  const isBirdView = state.decorateMode || state.planetMakerMode || state.birdEyeOverride;
  const zoomPolar = THREE.MathUtils.lerp(1.06, 0.88, THREE.MathUtils.clamp((camRig.zoom - 0.6) / 0.68, 0, 1));
  const desiredPolar = isBirdView ? 0.46 : zoomPolar;
  const baseDist = state.currentZone === 'indoor' ? (isBirdView ? 21.0 : 16.5) : (isBirdView ? 36.5 : 26.8);

  // 캐릭터 위치·이동 방향에 맞춰 아주 부드럽게 따라가는 시야각 (360도 자유 회전 잠금)
  camRig.targetYaw = isBirdView
    ? camRig.baseYaw
    : camRig.baseYaw + THREE.MathUtils.clamp(-player.pos.x * 0.012 + (moving ? Math.sin(player.facingYaw) * 0.06 : 0), -0.14, 0.14);

  const smoothCam = 1 - Math.exp(-9.5 * dt);
  camRig.yaw = THREE.MathUtils.lerp(camRig.yaw, camRig.targetYaw, smoothCam);
  camRig.curPolar = THREE.MathUtils.lerp(camRig.curPolar, desiredPolar, 1 - Math.exp(-6.5 * dt));
  camRig.zoom = THREE.MathUtils.lerp(camRig.zoom, camRig.targetZoom, smoothCam);
  camRig.curDist = THREE.MathUtils.lerp(camRig.curDist, baseDist * camRig.zoom, smoothCam);

  const leadScale = !isBirdView && moving ? 0.85 : 0;
  const desiredFocusX = isBirdView ? player.pos.x * 0.35 : player.pos.x * 0.82 + Math.sin(player.facingYaw) * leadScale;
  const desiredFocusZ = isBirdView ? player.pos.z * 0.35 + 0.4 : player.pos.z * 0.82 + Math.cos(player.facingYaw) * leadScale - 0.35;
  const desiredFocusY = isBirdView ? 0.55 : player.pos.y + 0.95;
  camRig.focus.lerp(new THREE.Vector3(desiredFocusX, desiredFocusY, desiredFocusZ), 1 - Math.exp(-7.5 * dt));

  // 우측 꾸미기 드로어가 열려 있을 때 미니어처 디오라마가 좌측 가시 영역 중앙에 예쁘게 놓이도록 시선 보정
  const sideOffset = state.decorateMode ? 2.4 : 0;
  const rightVec = new THREE.Vector3(Math.cos(camRig.yaw), 0, -Math.sin(camRig.yaw)).multiplyScalar(sideOffset);
  const lookPoint = camRig.focus.clone().add(rightVec);

  const horizDist = Math.sin(camRig.curPolar) * camRig.curDist;
  const vertDist = Math.cos(camRig.curPolar) * camRig.curDist;
  camera.position.set(
    lookPoint.x + Math.sin(camRig.yaw) * horizDist,
    lookPoint.y + vertDist,
    lookPoint.z + Math.cos(camRig.yaw) * horizDist
  );
  camera.lookAt(lookPoint);

  // 생물 & 폭포 & 파티클 생동감 업데이트
  const tSec = now * 0.001;
  for (const f of fishEntities) {
    f.mesh.position.x = f.baseX + Math.sin(tSec * 1.3 + f.phase) * 0.65;
    f.mesh.position.z = f.baseZ + Math.cos(tSec * 1.1 + f.phase) * 0.65;
    f.mesh.rotation.y = Math.atan2(Math.cos(tSec * 1.3 + f.phase), -Math.sin(tSec * 1.1 + f.phase));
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
  if (weatherParticles) {
    weatherParticles.rotation.y += dt * 0.03;
    weatherParticles.position.y = state.weather === 'rain' ? -((tSec * 4) % 4) : Math.sin(tSec * 0.8) * 0.25;
  }

  for (let i = fxParticles.length - 1; i >= 0; i--) {
    const p = fxParticles[i];
    p.life -= dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    p.mesh.material.opacity = Math.max(0, p.life);
    if (p.life <= 0) { scene.remove(p.mesh); fxParticles.splice(i, 1); }
  }

  tickCropsAndCrossbreeding(dt);
  tickPrompt();

  passiveAcc += dt;
  if (passiveAcc >= 2.5) {
    passiveAcc = 0;
    const { inc } = computeDecorStats();
    if (inc > 0) state.coins += Math.max(1, Math.round(inc * 0.06));
    updateHUD();
  }

  if (avatarPreview && !document.getElementById('pp-modal-avatar')?.classList.contains('hidden')) {
    if (avatarPreview.mesh) avatarPreview.mesh.rotation.y += dt * 1.1;
    avatarPreview.renderer.render(avatarPreview.scene, avatarPreview.camera);
  }

  renderer.render(scene, camera);
}

// ==================== 부트스트랩 ====================
function bootstrap() {
  loadState();
  mountUI();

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
  updateHUD();
  renderCatalogCards();
  window.__ppDebug = { player, state, systems, CRAFT_MATERIALS, getWorldObstacleColliders, isPlacementBlocked, placeCurrentGhost, setGhostCatalogItem, selectQuickTool };

  requestAnimationFrame(animate);
}

bootstrap();
