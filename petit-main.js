// 쁘띠 플래닛: 우동 포레스트 하우스 — 메인 1인칭 엔진, 자유 배치, 프리셋 & UI 컨트롤러
import * as THREE from 'three';
import {
  SPACE_STAGES,
  ITEM_CATEGORIES,
  FURNITURE_CATALOG,
  SYNERGY_SETS,
  CURATED_BLUEPRINTS,
  AVATAR_SPECIES,
  AVATAR_OUTFITS,
  AVATAR_HATS,
  AVATAR_COLORS
} from './petit-catalog.js';
import {
  buildFurnitureMesh,
  buildCottageEnvironment,
  buildAvatarMesh,
  buildFirstPersonHands
} from './petit-mesh-factory.js';

const SAVE_KEY = 'petit_planet_udon_save_v1';

const state = {
  coins: 4200,
  stageId: 1,
  unlockedStages: [1],
  decorateMode: false,
  selectedCategory: 'all',
  selectedCatalogId: null,
  previewRotY: 0,
  lightingMode: 'day', // 'day' | 'sunset' | 'night'
  thirdPersonPeek: false,
  placedItems: [], // { uid, catalogId, pos:[x,y,z], rotY, lightOn }
  customBlueprints: [null, null, null],
  avatar: {
    species: 'otter',
    outfit: 'apron',
    hat: 'sprout',
    color: 'sage'
  }
};

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (typeof parsed.coins === 'number') state.coins = parsed.coins;
    if (parsed.stageId) state.stageId = parsed.stageId;
    if (Array.isArray(parsed.unlockedStages)) state.unlockedStages = parsed.unlockedStages;
    if (Array.isArray(parsed.placedItems)) state.placedItems = parsed.placedItems;
    if (Array.isArray(parsed.customBlueprints)) state.customBlueprints = parsed.customBlueprints;
    if (parsed.avatar) Object.assign(state.avatar, parsed.avatar);
    if (parsed.lightingMode) state.lightingMode = parsed.lightingMode;
    return true;
  } catch (_) {
    return false;
  }
}

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      coins: Math.floor(state.coins),
      stageId: state.stageId,
      unlockedStages: state.unlockedStages,
      placedItems: state.placedItems,
      customBlueprints: state.customBlueprints,
      avatar: state.avatar,
      lightingMode: state.lightingMode
    }));
  } catch (_) {}
}

// ==================== Three.js 씬 & 조명 & 파티클 초기화 ====================
let scene, camera, renderer;
let hemiLight, sunLight, fillLight;
let envData = null;
let fpHandsGroup = null;
let worldAvatarMesh = null;
let dustParticles = null;
let fxParticles = [];

const placedMeshes = new Map(); // uid -> Group
let ghostGroup = null;
let ghostRing = null;
let ghostCatalogId = null;
let currentSnapPose = null;
let hoveredPlacedUid = null;
let movingOriginBackup = null;

// 1인칭 플레이어 상태
const player = {
  pos: new THREE.Vector3(0, 0, 3.1),
  velY: 0,
  eyeHeight: 1.56,
  yaw: 0,
  pitch: -0.06,
  bobPhase: 0,
  onGround: true,
  keys: { w: false, a: false, s: false, d: false },
  draggingLook: false,
  dragMovedPx: 0,
  lastPointerX: 0,
  lastPointerY: 0
};

const raycaster = new THREE.Raycaster();
const centerNdc = new THREE.Vector2(0, 0);
const pointerNdc = new THREE.Vector2(0, 0);
let usePointerRayInDecorate = false;

// 아바타 모달 전용 미니 3D 프리뷰 렌더러
let avatarPreview = null;

function getCatalogItem(id) {
  return FURNITURE_CATALOG.find((it) => it.id === id) || null;
}

function getStageConfig(id = state.stageId) {
  return SPACE_STAGES.find((s) => s.id === id) || SPACE_STAGES[0];
}

function showToast(msg) {
  const wrap = document.getElementById('pp-toast-wrap');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = 'pp-toast';
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}

// ==================== UI 마크업 주입 ====================
function mountUI() {
  document.body.classList.add('petit-planet-mode');
  document.title = '쁘띠 플래닛: 우동 포레스트 하우스';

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
      <!-- 상단 HUD -->
      <div>
        <div class="pp-top-bar">
          <div class="pp-pill-group">
            <div class="pp-wood-capsule">
              <button id="pp-btn-open-avatar-chip" class="pp-avatar-chip" title="아바타 스타일링 열기">
                <img id="pp-hud-avatar-img" src="./assets/characters/char_01_boba_otter.png" alt="내 아바타" />
              </button>
              <div>
                <div style="font-size:11px; color:#9B6E46;" id="pp-space-badge-label">소형 · 아늑한 통나무 스튜디오</div>
                <div style="display:flex; gap:6px; align-items:center; margin-top:2px;">
                  <span class="pp-stat-chip pp-stat-coin">🌰 <span id="pp-coin-val">4,200</span></span>
                  <span class="pp-stat-chip pp-stat-pop">인기 <span id="pp-pop-val">+0%</span></span>
                  <span class="pp-stat-chip pp-stat-inc">수입 <span id="pp-inc-val">+0%</span></span>
                </div>
              </div>
            </div>
            <button id="pp-btn-bonus-collect" class="pp-btn pp-btn-butter" title="현재 공간 인기·수입 보너스 즉시 수령">
              ✨ 방문객 환영 보상 받기
            </button>
          </div>

          <div class="pp-pill-group">
            <button id="pp-btn-lighting" class="pp-btn" title="시간대 및 조명 분위기 전환">☀️ 따스한 낮</button>
            <button id="pp-btn-view-toggle" class="pp-btn" title="1인칭 / 내 아바타 보기 전환 (V)">👀 1인칭 시점</button>
            <button id="pp-btn-avatar" class="pp-btn">🎀 스타일링</button>
            <button id="pp-btn-presets" class="pp-btn">📐 프리셋</button>
            <button id="pp-btn-expand" class="pp-btn">🏡 공간 확장</button>
            <button id="pp-btn-decorate" class="pp-btn pp-btn-sage">🪑 꾸미기 모드 (Tab)</button>
          </div>
        </div>
        <div id="pp-synergy-strip" class="pp-synergy-row"></div>
      </div>

      <!-- 하단 심플 조작 가이드 & 모바일 패드 -->
      <div class="pp-bottom-bar">
        <div class="pp-guide-pill" id="pp-bottom-guide">
          <span><span class="pp-key-cap">WASD</span> 이동</span>
          <span><span class="pp-key-cap">드래그</span> 시야 회전</span>
          <span><span class="pp-key-cap">Space</span> 점프</span>
          <span><span class="pp-key-cap">E</span> 가구 상호작용</span>
          <span><span class="pp-key-cap">Tab</span> 꾸미기 전환</span>
        </div>

        <div class="pp-touch-dpad" aria-label="이동 보조 패드">
          <span></span>
          <button class="pp-dpad-btn" data-move="w">▲</button>
          <span></span>
          <button class="pp-dpad-btn" data-move="a">◀</button>
          <button class="pp-dpad-btn" data-move="s">▼</button>
          <button class="pp-dpad-btn" data-move="d">▶</button>
        </div>
      </div>
    </div>

    <!-- 우동호텔 스타일 우측 물결 카탈로그 드로어 -->
    <aside id="pp-udon-drawer" aria-label="가구 및 소품 카탈로그">
      <div class="pp-udon-wave-edge" aria-hidden="true">
        <svg viewBox="0 0 32 800" preserveAspectRatio="none">
          <path d="M32,0 L18,0 C4,65 28,130 14,195 C2,260 28,325 14,390 C2,455 28,520 14,585 C2,650 28,725 16,800 L32,800 Z" fill="#F5CBB5" opacity="0.65"/>
          <path d="M32,0 L22,0 C8,65 31,130 19,195 C7,260 31,325 19,390 C7,455 31,520 19,585 C7,650 31,725 21,800 L32,800 Z" fill="#FFFDF9"/>
        </svg>
      </div>

      <div class="pp-drawer-header">
        <div class="pp-drawer-title-row">
          <div class="pp-drawer-title">
            <img src="./assets/petit_planet/badge_petit_emblem.jpg" alt="" style="width:30px;height:30px;border-radius:50%;object-fit:cover;" />
            <span>내 맘대로 공간 꾸미기</span>
          </div>
          <button id="pp-btn-close-drawer" class="pp-btn" style="padding:4px 11px;font-size:12px;">닫기 ✕</button>
        </div>
        <div id="pp-cat-tabs" class="pp-cat-tabs"></div>
      </div>

      <div id="pp-card-list" class="pp-card-list"></div>

      <div class="pp-drawer-footer">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <button id="pp-btn-rotate-left" class="pp-btn" style="padding:5px 10px;font-size:12px;flex:1;">↺ 회전 (R)</button>
          <button id="pp-btn-clear-hand" class="pp-btn" style="padding:5px 10px;font-size:12px;flex:1;">✋ 손 비우기</button>
          <button id="pp-btn-remove-aimed" class="pp-btn pp-btn-peach" style="padding:5px 10px;font-size:12px;flex:1;">📦 회수 (X)</button>
        </div>
        <div>💡 <b>클릭</b>: 배치/집기 · <b>휠/R</b>: 회전 · <b>식탁·선반 위</b>에 작은 소품을 바로 얹을 수 있어요!</div>
      </div>
    </aside>

    <!-- 프리셋(블루프린트) 모달 -->
    <div id="pp-modal-presets" class="pp-modal-backdrop hidden">
      <div class="pp-modal-card">
        <div class="pp-modal-head">
          <div class="pp-modal-title">📐 꾸미기 프리셋 & 내 블루프린트</div>
          <button class="pp-btn" data-close-modal="pp-modal-presets">닫기</button>
        </div>
        <p style="font-size:13px; margin:0 0 12px; color:#7E583A;">
          마음에 드는 추천 스타일을 한 번에 적용하거나, 직접 꾸민 나만의 배치를 블루프린트 슬롯에 저장해 언제든 불러올 수 있어요. (기존 배치 가구는 100% 정산됩니다)
        </p>
        <h4 style="margin:8px 0; font-size:15px;">🌿 우동호텔 추천 테마 프리셋</h4>
        <div id="pp-curated-presets-list"></div>

        <h4 style="margin:16px 0 8px; font-size:15px;">💾 내가 저장한 블루프린트 슬롯</h4>
        <div id="pp-custom-presets-list"></div>
      </div>
    </div>

    <!-- 공간 확장 모달 -->
    <div id="pp-modal-expand" class="pp-modal-backdrop hidden">
      <div class="pp-modal-card">
        <div class="pp-modal-head">
          <div class="pp-modal-title">🏡 공간 크기 & 복층 확장</div>
          <button class="pp-btn" data-close-modal="pp-modal-expand">닫기</button>
        </div>
        <p style="font-size:13px; margin:0 0 12px; color:#7E583A;">
          공간을 넓히면 더 많은 가구와 정원 소품을 배치할 수 있고, <b>대형 복층 빌라</b>에서는 통나무 계단으로 2층 다락방과 발코니까지 올라가 꾸밀 수 있어요!
        </p>
        <div id="pp-space-stages-list"></div>
      </div>
    </div>

    <!-- 아바타 스타일링 모달 -->
    <div id="pp-modal-avatar" class="pp-modal-backdrop hidden">
      <div class="pp-modal-card">
        <div class="pp-modal-head">
          <div class="pp-modal-title">🎀 캐릭터 · 아바타 스타일링</div>
          <button class="pp-btn pp-btn-sage" data-close-modal="pp-modal-avatar">완료 ✨</button>
        </div>

        <div style="display:grid; grid-template-columns: 210px 1fr; gap:16px; align-items:start;">
          <div style="background:radial-gradient(circle,#FFFDF8 35%,#F2E4C8 100%); border:2.5px solid #DFC29B; border-radius:22px; padding:10px; text-align:center;">
            <canvas id="pp-avatar-preview-canvas" width="190" height="220" style="width:190px;height:220px;display:block;margin:0 auto;"></canvas>
            <div style="font-size:12px; color:#7E583A; margin-top:4px;">드래그 없이 자동 회전 프리뷰</div>
          </div>

          <div style="display:flex; flex-direction:column; gap:12px;">
            <div>
              <div style="font-size:13.5px; font-weight:900; margin-bottom:6px;">🐾 동물 프렌즈 외형</div>
              <div id="pp-avatar-species-grid" class="pp-choice-grid"></div>
            </div>
            <div>
              <div style="font-size:13.5px; font-weight:900; margin-bottom:6px;">👗 의상 스타일</div>
              <div id="pp-avatar-outfit-grid" class="pp-choice-grid"></div>
            </div>
            <div>
              <div style="font-size:13.5px; font-weight:900; margin-bottom:6px;">👒 모자 & 머리 장식</div>
              <div id="pp-avatar-hat-grid" class="pp-choice-grid"></div>
            </div>
            <div>
              <div style="font-size:13.5px; font-weight:900; margin-bottom:6px;">🎨 파스텔 시그니처 컬러</div>
              <div id="pp-avatar-color-row" class="pp-swatch-row"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(root);
}

// ==================== 3D 월드 초기화 & 공간 리빌드 ====================
function initThreeWorld() {
  const wrap = document.getElementById('petit-planet-canvas-wrap');
  scene = new THREE.Scene();
  scene.background = new THREE.Color('#D9F1FF');
  scene.fog = new THREE.FogExp2('#E6F5E0', 0.016);

  camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.1, 140);
  camera.rotation.order = 'YXZ';
  scene.add(camera);

  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  wrap.appendChild(renderer.domElement);

  hemiLight = new THREE.HemisphereLight(0xFFFDF6, 0xC8E09E, 1.15);
  scene.add(hemiLight);

  sunLight = new THREE.DirectionalLight(0xFFF3D6, 1.45);
  sunLight.position.set(14, 24, 16);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -22;
  sunLight.shadow.camera.right = 22;
  sunLight.shadow.camera.top = 22;
  sunLight.shadow.camera.bottom = -22;
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 65;
  sunLight.shadow.bias = -0.0006;
  scene.add(sunLight);

  fillLight = new THREE.DirectionalLight(0xFFDCE5, 0.38);
  fillLight.position.set(-14, 12, -10);
  scene.add(fillLight);

  // 바닥 배치 가이드 링
  ghostRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.56, 32),
    new THREE.MeshBasicMaterial({ color: 0x88D65C, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  ghostRing.rotation.x = -Math.PI / 2;
  ghostRing.visible = false;
  scene.add(ghostRing);

  initDustMotes();
  rebuildSpaceStage();
  refreshAvatarVisuals();
  applyLightingPreset(state.lightingMode);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

function initDustMotes() {
  const count = 90;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 24;
    positions[i * 3 + 1] = 0.5 + Math.random() * 6.5;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 24;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xFFF2AE,
    size: 0.12,
    transparent: true,
    opacity: 0.75
  });
  dustParticles = new THREE.Points(geo, mat);
  scene.add(dustParticles);
}

function spawnInteractionBurst(worldPos, colorHex = '#FFE066') {
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 })
    );
    m.position.copy(worldPos);
    m.position.y += 0.5;
    scene.add(m);
    fxParticles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 1.8, 1.1 + Math.random() * 1.4, (Math.random() - 0.5) * 1.8),
      life: 0.95
    });
  }
}

function rebuildSpaceStage() {
  if (envData?.envGroup) {
    scene.remove(envData.envGroup);
  }
  const stageCfg = getStageConfig(state.stageId);
  envData = buildCottageEnvironment(stageCfg);
  scene.add(envData.envGroup);

  const badgeEl = document.getElementById('pp-space-badge-label');
  if (badgeEl) badgeEl.textContent = stageCfg.name;

  // 배치된 가구 전체 다시 마운트
  for (const [, grp] of placedMeshes) scene.remove(grp);
  placedMeshes.clear();
  for (const entry of state.placedItems) {
    mountPlacedEntry(entry);
  }
  updateStatsHUD();
}

function refreshAvatarVisuals() {
  const sp = AVATAR_SPECIES.find((s) => s.id === state.avatar.species) || AVATAR_SPECIES[0];
  const imgEl = document.getElementById('pp-hud-avatar-img');
  if (imgEl) imgEl.src = sp.img;

  if (fpHandsGroup) camera.remove(fpHandsGroup);
  fpHandsGroup = buildFirstPersonHands(state.avatar, AVATAR_SPECIES, AVATAR_COLORS);
  fpHandsGroup.visible = !state.thirdPersonPeek;
  if (fpHandsGroup.userData.wand) {
    fpHandsGroup.userData.wand.visible = state.decorateMode;
  }
  camera.add(fpHandsGroup);

  if (worldAvatarMesh) scene.remove(worldAvatarMesh);
  worldAvatarMesh = buildAvatarMesh(state.avatar, AVATAR_SPECIES, AVATAR_COLORS);
  worldAvatarMesh.visible = state.thirdPersonPeek;
  scene.add(worldAvatarMesh);

  if (avatarPreview?.scene) {
    if (avatarPreview.mesh) avatarPreview.scene.remove(avatarPreview.mesh);
    avatarPreview.mesh = buildAvatarMesh(state.avatar, AVATAR_SPECIES, AVATAR_COLORS);
    avatarPreview.scene.add(avatarPreview.mesh);
  }
}

function applyLightingPreset(mode) {
  state.lightingMode = mode;
  const btn = document.getElementById('pp-btn-lighting');
  if (mode === 'day') {
    scene.background.set('#D9F1FF');
    scene.fog.color.set('#E6F5E0');
    hemiLight.color.set('#FFFDF6');
    hemiLight.groundColor.set('#C8E09E');
    hemiLight.intensity = 1.18;
    sunLight.color.set('#FFF3D6');
    sunLight.intensity = 1.45;
    sunLight.position.set(14, 24, 16);
    if (dustParticles) dustParticles.material.color.set('#FFF3B8');
    if (btn) btn.textContent = '☀️ 따스한 낮';
  } else if (mode === 'sunset') {
    scene.background.set('#FFD6BA');
    scene.fog.color.set('#F9D6BE');
    hemiLight.color.set('#FFE4C4');
    hemiLight.groundColor.set('#C99A72');
    hemiLight.intensity = 1.02;
    sunLight.color.set('#FFA96E');
    sunLight.intensity = 1.38;
    sunLight.position.set(-18, 11, 16);
    if (dustParticles) dustParticles.material.color.set('#FFD089');
    if (btn) btn.textContent = '🌅 노을빛 오후';
  } else {
    scene.background.set('#2A3550');
    scene.fog.color.set('#2F3C58');
    hemiLight.color.set('#9DB4E8');
    hemiLight.groundColor.set('#4D5C48');
    hemiLight.intensity = 0.58;
    sunLight.color.set('#B8CEFF');
    sunLight.intensity = 0.42;
    sunLight.position.set(10, 20, -12);
    if (dustParticles) dustParticles.material.color.set('#DAFF8A');
    if (btn) btn.textContent = '✨ 반딧불 밤';
  }
  saveState();
}

// ==================== 가구 배치 · 스냅 · 프리뷰 시스템 ====================
function mountPlacedEntry(entry) {
  const cat = getCatalogItem(entry.catalogId);
  if (!cat) return null;
  const mesh = buildFurnitureMesh(cat);
  mesh.position.set(entry.pos[0], entry.pos[1], entry.pos[2]);
  mesh.rotation.y = entry.rotY || 0;
  mesh.userData.placedUid = entry.uid;
  mesh.userData.catalogId = entry.catalogId;
  mesh.userData.topSurfaceY = cat.topSurfaceY || null;

  if (entry.lightOn === false && mesh.userData.lights) {
    mesh.userData.lights.forEach((l) => { l.visible = false; });
  }
  scene.add(mesh);
  placedMeshes.set(entry.uid, mesh);
  return mesh;
}

function setGhostCatalogItem(catalogId) {
  state.selectedCatalogId = catalogId;
  if (ghostGroup) {
    scene.remove(ghostGroup);
    ghostGroup = null;
  }
  ghostCatalogId = catalogId;
  if (!catalogId) {
    ghostRing.visible = false;
    renderCatalogCards();
    return;
  }
  const cat = getCatalogItem(catalogId);
  if (!cat) return;
  ghostGroup = buildFurnitureMesh(cat);
  ghostGroup.traverse((child) => {
    if (child.isMesh) {
      child.material = child.material.clone();
      child.material.transparent = true;
      child.material.opacity = 0.64;
      child.castShadow = false;
    }
  });
  scene.add(ghostGroup);
  renderCatalogCards();
}

function computePlacementSnap() {
  if (!state.decorateMode || !state.selectedCatalogId || !ghostGroup || !envData) {
    if (ghostGroup) ghostGroup.visible = false;
    if (ghostRing) ghostRing.visible = false;
    currentSnapPose = null;
    return;
  }
  const cat = getCatalogItem(state.selectedCatalogId);
  if (!cat) return;

  const ndc = usePointerRayInDecorate ? pointerNdc : centerNdc;
  raycaster.setFromCamera(ndc, camera);

  if (cat.mountType === 'wall') {
    const hits = raycaster.intersectObjects(envData.placementTargets.walls, false);
    if (hits.length > 0 && hits[0].distance < 16) {
      const hit = hits[0];
      const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize();
      if (Math.abs(normal.y) < 0.4) {
        const pos = hit.point.clone().addScaledVector(normal, 0.03);
        pos.y = THREE.MathUtils.clamp(pos.y, 0.85, getStageConfig().wallH - 0.65);
        const rotY = Math.atan2(normal.x, normal.z);
        ghostGroup.visible = true;
        ghostGroup.position.copy(pos);
        ghostGroup.rotation.set(0, rotY, 0);
        ghostRing.visible = false;
        currentSnapPose = { pos: [pos.x, pos.y, pos.z], rotY };
        return;
      }
    }
    ghostGroup.visible = false;
    currentSnapPose = null;
    return;
  }

  if (cat.mountType === 'ceiling') {
    const ceilHits = raycaster.intersectObjects(envData.placementTargets.ceilings, false);
    if (ceilHits.length > 0 && ceilHits[0].distance < 18) {
      const p = ceilHits[0].point.clone();
      p.y -= 0.05;
      ghostGroup.visible = true;
      ghostGroup.position.copy(p);
      ghostGroup.rotation.set(0, state.previewRotY, 0);
      ghostRing.visible = false;
      currentSnapPose = { pos: [p.x, p.y, p.z], rotY: state.previewRotY };
      return;
    }
    // 바닥 조준 시 현재 층 천장 높이로 스마트 투영
    const floorHits = raycaster.intersectObjects(envData.placementTargets.floors, false);
    if (floorHits.length > 0 && floorHits[0].distance < 16) {
      const fp = floorHits[0].point;
      const stage = getStageConfig();
      const ceilY = (stage.hasLoft && fp.y < 1.0 && fp.z < 0.2) ? (stage.loftY - 0.1) : (stage.wallH - 0.05);
      ghostGroup.visible = true;
      ghostGroup.position.set(fp.x, ceilY, fp.z);
      ghostGroup.rotation.set(0, state.previewRotY, 0);
      ghostRing.visible = true;
      ghostRing.position.set(fp.x, fp.y + 0.04, fp.z);
      currentSnapPose = { pos: [fp.x, ceilY, fp.z], rotY: state.previewRotY };
      return;
    }
    ghostGroup.visible = false;
    ghostRing.visible = false;
    currentSnapPose = null;
    return;
  }

  // 소품(clutter): 이미 놓인 가구 윗면(식탁/선반/침대/홈바)에 먼저 스냅 시도!
  if (cat.mountType === 'clutter') {
    const surfaceParents = [];
    for (const [, grp] of placedMeshes) {
      if (grp.userData.topSurfaceY) surfaceParents.push(grp);
    }
    if (surfaceParents.length > 0) {
      const surfHits = raycaster.intersectObjects(surfaceParents, true);
      if (surfHits.length > 0 && surfHits[0].distance < 12) {
        let topGrp = surfHits[0].object;
        while (topGrp.parent && !topGrp.userData.placedUid) topGrp = topGrp.parent;
        if (topGrp.userData.topSurfaceY) {
          const p = surfHits[0].point.clone();
          p.y = topGrp.position.y + topGrp.userData.topSurfaceY;
          ghostGroup.visible = true;
          ghostGroup.position.copy(p);
          ghostGroup.rotation.set(0, state.previewRotY, 0);
          ghostRing.visible = true;
          ghostRing.scale.setScalar(0.55);
          ghostRing.position.set(p.x, p.y + 0.015, p.z);
          currentSnapPose = { pos: [p.x, p.y, p.z], rotY: state.previewRotY };
          return;
        }
      }
    }
  }

  // 일반 바닥 / 러그 / 야외 정원 배치
  const floorHits = raycaster.intersectObjects(envData.placementTargets.floors, false);
  if (floorHits.length > 0 && floorHits[0].distance < 20) {
    const p = floorHits[0].point.clone();
    if (cat.mountType === 'rug') p.y += 0.008;
    ghostGroup.visible = true;
    ghostGroup.position.copy(p);
    ghostGroup.rotation.set(0, state.previewRotY, 0);
    ghostRing.visible = true;
    ghostRing.scale.setScalar(Math.max(0.75, (cat.size?.[0] || 1) * 0.55));
    ghostRing.position.set(p.x, p.y + 0.025, p.z);
    currentSnapPose = { pos: [p.x, p.y, p.z], rotY: state.previewRotY };
  } else {
    ghostGroup.visible = false;
    ghostRing.visible = false;
    currentSnapPose = null;
  }
}

function placeCurrentGhost() {
  if (!state.selectedCatalogId || !currentSnapPose) return;
  const cat = getCatalogItem(state.selectedCatalogId);
  if (!cat) return;

  if (!movingOriginBackup && state.coins < cat.price) {
    showToast(`🌰 도토리 코인이 부족해요! (${cat.price} 필요)`);
    return;
  }

  if (!movingOriginBackup) {
    state.coins -= cat.price;
  }
  const entry = {
    uid: `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    catalogId: cat.id,
    pos: [...currentSnapPose.pos],
    rotY: currentSnapPose.rotY,
    lightOn: true
  };
  state.placedItems.push(entry);
  const mesh = mountPlacedEntry(entry);
  if (mesh) spawnInteractionBurst(mesh.position, '#B7E67A');

  if (movingOriginBackup) {
    movingOriginBackup = null;
    setGhostCatalogItem(null);
    showToast(`✨ '${cat.name}' 위치를 옮겼어요!`);
  } else {
    showToast(`🌿 '${cat.name}' 배치 완료! (인기 +${cat.popularityPct}%)`);
  }
  updateStatsHUD();
  saveState();
}

function getAimedPlacedItem(maxDist = 9.5) {
  const groups = Array.from(placedMeshes.values());
  if (groups.length === 0) return null;
  const ndc = (state.decorateMode && usePointerRayInDecorate) ? pointerNdc : centerNdc;
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(groups, true);
  if (hits.length === 0 || hits[0].distance > maxDist) return null;
  let obj = hits[0].object;
  while (obj.parent && !obj.userData.placedUid) obj = obj.parent;
  if (!obj.userData.placedUid) return null;
  return obj;
}

function pickUpPlacedItemForMove(uid) {
  const idx = state.placedItems.findIndex((it) => it.uid === uid);
  if (idx === -1) return;
  const entry = state.placedItems[idx];
  state.placedItems.splice(idx, 1);
  const grp = placedMeshes.get(uid);
  if (grp) {
    scene.remove(grp);
    placedMeshes.delete(uid);
  }
  movingOriginBackup = entry;
  state.previewRotY = entry.rotY || 0;
  setGhostCatalogItem(entry.catalogId);
  showToast('✋ 가구를 집었어요! 원하는 위치에 클릭해 다시 놓아보세요.');
  updateStatsHUD();
}

function retrievePlacedItem(uid) {
  const idx = state.placedItems.findIndex((it) => it.uid === uid);
  if (idx === -1) return;
  const entry = state.placedItems[idx];
  const cat = getCatalogItem(entry.catalogId);
  state.placedItems.splice(idx, 1);
  const grp = placedMeshes.get(uid);
  if (grp) {
    spawnInteractionBurst(grp.position, '#FFD875');
    scene.remove(grp);
    placedMeshes.delete(uid);
  }
  if (cat) {
    state.coins += cat.price;
    showToast(`📦 '${cat.name}' 회수 완료! (+${cat.price} 🌰 환급)`);
  }
  updateStatsHUD();
  saveState();
}

// ==================== 눈앞 가구 근접 상호작용 (1인칭 라이프 경험) ====================
function triggerProximityInteraction() {
  const targetGrp = getAimedPlacedItem(5.2);
  if (!targetGrp) return;
  const entry = state.placedItems.find((it) => it.uid === targetGrp.userData.placedUid);
  const cat = getCatalogItem(targetGrp.userData.catalogId);
  if (!entry || !cat) return;

  if (cat.interactType === 'toggle_light' && targetGrp.userData.lights?.length) {
    entry.lightOn = entry.lightOn === false ? true : false;
    targetGrp.userData.lights.forEach((l) => { l.visible = entry.lightOn; });
    spawnInteractionBurst(targetGrp.position, '#FFE794');
    showToast(entry.lightOn ? `💡 '${cat.name}'의 따뜻한 조명을 켰어요!` : `🌙 '${cat.name}' 조명을 껐어요.`);
    saveState();
    return;
  }

  if (cat.interactType === 'wardrobe') {
    openModal('pp-modal-avatar');
    return;
  }

  if (cat.interactType === 'sit') {
    const dir = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), entry.rotY || 0);
    player.pos.set(targetGrp.position.x + dir.x * 0.45, targetGrp.position.y, targetGrp.position.z + dir.z * 0.45);
    player.yaw = entry.rotY || 0;
    spawnInteractionBurst(targetGrp.position, '#FFB5C5');
    state.coins += 25;
    updateStatsHUD();
    showToast(`☁️ '${cat.name}'에서 포근하게 휴식하며 힐링 보너스 +25🌰!`);
    return;
  }

  const colorMap = { bath: '#A7E4FF', tea: '#FFD39B', pet: '#FFB5C8', sakura: '#FFC2D6' };
  spawnInteractionBurst(targetGrp.position, colorMap[cat.interactType] || '#FFE47A');
  state.coins += 20;
  updateStatsHUD();
  showToast(`✨ ${cat.interactLabel}! (+20 🌰)`);
}

// ==================== 인기·수입 스탯 및 테마 시너지 계산 ====================
function computeDecorStats() {
  let pop = 0;
  let inc = 0;
  const themeCounts = { forest: 0, tea: 0, cloud: 0 };

  for (const it of state.placedItems) {
    const cat = getCatalogItem(it.catalogId);
    if (!cat) continue;
    pop += cat.popularityPct;
    inc += cat.incomePct;
    if (cat.theme && themeCounts[cat.theme] !== undefined) {
      themeCounts[cat.theme]++;
    }
  }

  const activeSynergies = [];
  for (const syn of SYNERGY_SETS) {
    if ((themeCounts[syn.requiredTheme] || 0) >= syn.minCount) {
      pop += syn.bonusPop;
      inc += syn.bonusInc;
      activeSynergies.push(syn);
    }
  }
  const stageBonus = getStageConfig().popularityCapBonus || 0;
  pop += stageBonus;

  return { pop, inc, activeSynergies };
}

function updateStatsHUD() {
  const { pop, inc, activeSynergies } = computeDecorStats();
  const coinEl = document.getElementById('pp-coin-val');
  const popEl = document.getElementById('pp-pop-val');
  const incEl = document.getElementById('pp-inc-val');
  const synStrip = document.getElementById('pp-synergy-strip');

  if (coinEl) coinEl.textContent = Math.floor(state.coins).toLocaleString('ko-KR');
  if (popEl) popEl.textContent = `+${pop}%`;
  if (incEl) incEl.textContent = `+${inc}%`;

  if (synStrip) {
    synStrip.innerHTML = activeSynergies
      .map((s) => `<span class="pp-synergy-badge">${s.name} (인기+${s.bonusPop}% · 수입+${s.bonusInc}%)</span>`)
      .join('');
  }
}

// ==================== 우동호텔 스타일 카탈로그 & 모달 렌더링 ====================
const MOUNT_LABELS = {
  floor: '바닥 가구',
  rug: '바닥 러그',
  clutter: '소품·선반위',
  wall: '벽걸이',
  ceiling: '천장 조명',
  outdoor: '정원·테라스'
};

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
  const filtered = FURNITURE_CATALOG.filter(
    (it) => state.selectedCategory === 'all' || it.category === state.selectedCategory
  );

  listEl.innerHTML = filtered.map((it) => {
    const selected = state.selectedCatalogId === it.id;
    const fallbackAttr = it.fallbackIcon ? `onerror="this.onerror=null;this.src='${it.fallbackIcon}';"` : '';
    return `
      <div class="pp-udon-item-card ${selected ? 'selected' : ''}" data-item-id="${it.id}">
        <div class="pp-card-thumb-box">
          <img src="${it.icon}" alt="${it.name}" ${fallbackAttr} />
          <span class="pp-mount-tag">${MOUNT_LABELS[it.mountType] || '자유배치'}</span>
        </div>
        <div class="pp-card-info">
          <div class="pp-udon-item-title">${it.name}</div>
          <div class="pp-udon-stat-line pop">인기 <strong>+${it.popularityPct}%</strong></div>
          <div class="pp-udon-stat-line">수입 <strong>+${it.incomePct}%</strong></div>
          <div class="pp-card-price-row">
            <span class="pp-price-pill">🌰 ${it.price}</span>
            <span style="font-size:11px; color:#8A6B4F;">${selected ? '배치 중 ✨' : '클릭해 선택'}</span>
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
  document.body.classList.toggle('pp-decorate-open', state.decorateMode);
  const btn = document.getElementById('pp-btn-decorate');
  if (btn) {
    btn.textContent = state.decorateMode ? '✅ 꾸미기 완료 (Tab)' : '🪑 꾸미기 모드 (Tab)';
    btn.classList.toggle('pp-btn-peach', state.decorateMode);
    btn.classList.toggle('pp-btn-sage', !state.decorateMode);
  }
  if (fpHandsGroup?.userData?.wand) {
    fpHandsGroup.userData.wand.visible = state.decorateMode;
  }
  if (!state.decorateMode) {
    if (movingOriginBackup) {
      state.placedItems.push(movingOriginBackup);
      mountPlacedEntry(movingOriginBackup);
      movingOriginBackup = null;
    }
    setGhostCatalogItem(null);
  } else {
    if (document.pointerLockElement) document.exitPointerLock();
    if (!state.selectedCatalogId) setGhostCatalogItem('fantasy_bath');
  }
}

// ==================== 프리셋 / 공간 확장 / 아바타 모달 로직 ====================
function openModal(id) {
  if (document.pointerLockElement) document.exitPointerLock();
  if (id === 'pp-modal-presets') renderPresetsModal();
  if (id === 'pp-modal-expand') renderExpandModal();
  if (id === 'pp-modal-avatar') {
    renderAvatarModal();
    initAvatarPreviewStage();
  }
  document.getElementById(id)?.classList.remove('hidden');
}

function applyBlueprintItems(itemsList, labelName) {
  // 기존 배치 가구 전액 정산 후 프리셋 적용
  let refund = 0;
  for (const old of state.placedItems) {
    const c = getCatalogItem(old.catalogId);
    if (c) refund += c.price;
  }
  let needed = 0;
  for (const next of itemsList) {
    const c = getCatalogItem(next.catalogId);
    if (c) needed += c.price;
  }
  if (state.coins + refund < needed) {
    showToast(`🌰 프리셋 가구 비용이 조금 부족해요! (추가 ${needed - (state.coins + refund)} 필요)`);
    return;
  }
  state.coins = state.coins + refund - needed;
  state.placedItems = itemsList.map((it, i) => ({
    uid: `bp_${Date.now()}_${i}`,
    catalogId: it.catalogId,
    pos: [...it.pos],
    rotY: it.rotY || 0,
    lightOn: it.lightOn !== false
  }));
  rebuildSpaceStage();
  saveState();
  document.getElementById('pp-modal-presets')?.classList.add('hidden');
  showToast(`✨ '${labelName}' 배치가 한 번에 적용되었어요!`);
}

function renderPresetsModal() {
  const curatedEl = document.getElementById('pp-curated-presets-list');
  const customEl = document.getElementById('pp-custom-presets-list');
  if (curatedEl) {
    curatedEl.innerHTML = CURATED_BLUEPRINTS.map((bp) => `
      <div class="pp-preset-card">
        <div>
          <div style="font-size:15px; font-weight:900;">${bp.name} <span class="pp-stat-chip pp-stat-inc" style="font-size:11px;">${bp.badge}</span></div>
          <div style="font-size:12.5px; color:#7E583A; margin-top:3px;">${bp.desc} (${bp.items.length}개 가구·소품 포함)</div>
        </div>
        <button class="pp-btn pp-btn-sage" data-apply-curated="${bp.id}">한 번에 적용</button>
      </div>
    `).join('');
    curatedEl.querySelectorAll('[data-apply-curated]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bp = CURATED_BLUEPRINTS.find((b) => b.id === btn.dataset.applyCurated);
        if (bp) applyBlueprintItems(bp.items, bp.name);
      });
    });
  }

  if (customEl) {
    customEl.innerHTML = [0, 1, 2].map((slotIdx) => {
      const saved = state.customBlueprints[slotIdx];
      return `
        <div class="pp-preset-card">
          <div>
            <div style="font-size:14.5px; font-weight:900;">슬롯 ${slotIdx + 1}: ${saved ? saved.name : '비어 있음'}</div>
            <div style="font-size:12px; color:#8A684C;">
              ${saved ? `${saved.items.length}개 배치 저장됨 · ${saved.savedAt}` : '현재 꾸민 배치를 이 슬롯에 저장해 보세요!'}
            </div>
          </div>
          <div style="display:flex; gap:6px;">
            <button class="pp-btn pp-btn-butter" data-save-slot="${slotIdx}">현재 배치 저장</button>
            ${saved ? `<button class="pp-btn pp-btn-sage" data-load-slot="${slotIdx}">불러오기</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    customEl.querySelectorAll('[data-save-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.saveSlot);
        const now = new Date();
        state.customBlueprints[idx] = {
          name: `나만의 우동하우스 #${idx + 1}`,
          savedAt: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`,
          items: state.placedItems.map((it) => ({
            catalogId: it.catalogId,
            pos: [...it.pos],
            rotY: it.rotY,
            lightOn: it.lightOn
          }))
        };
        saveState();
        renderPresetsModal();
        showToast(`💾 블루프린트 슬롯 ${idx + 1}에 현재 배치를 저장했어요!`);
      });
    });

    customEl.querySelectorAll('[data-load-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.loadSlot);
        const saved = state.customBlueprints[idx];
        if (saved) applyBlueprintItems(saved.items, saved.name);
      });
    });
  }
}

function renderExpandModal() {
  const listEl = document.getElementById('pp-space-stages-list');
  if (!listEl) return;
  listEl.innerHTML = SPACE_STAGES.map((st) => {
    const unlocked = state.unlockedStages.includes(st.id);
    const active = state.stageId === st.id;
    return `
      <div class="pp-preset-card" style="${active ? 'border-color:#7FB650;background:#F5FCEB;' : ''}">
        <div>
          <div style="font-size:16px; font-weight:900;">
            ${st.name}
            <span class="pp-stat-chip pp-stat-pop" style="font-size:11px;">기본 인기 +${st.popularityCapBonus}%</span>
          </div>
          <div style="font-size:12.5px; color:#6E4D32; margin-top:2px;">${st.subtitle}</div>
          <div style="font-size:12px; color:#927053; margin-top:3px;">${st.desc}</div>
        </div>
        <div>
          ${active
            ? `<span class="pp-btn" style="opacity:0.75;cursor:default;">현재 사용 중</span>`
            : unlocked
              ? `<button class="pp-btn pp-btn-sage" data-switch-stage="${st.id}">이 공간으로 전환</button>`
              : `<button class="pp-btn pp-btn-butter" data-unlock-stage="${st.id}">🌰 ${st.cost.toLocaleString()} 확장하기</button>`
          }
        </div>
      </div>
    `;
  }).join('');

  listEl.querySelectorAll('[data-switch-stage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.stageId = Number(btn.dataset.switchStage);
      rebuildSpaceStage();
      saveState();
      renderExpandModal();
      showToast(`🏡 '${getStageConfig().name}' 공간으로 전환했어요!`);
    });
  });

  listEl.querySelectorAll('[data-unlock-stage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = SPACE_STAGES.find((s) => s.id === Number(btn.dataset.unlockStage));
      if (!target) return;
      if (state.coins < target.cost) {
        showToast(`🌰 코인이 부족해요! (${target.cost.toLocaleString()} 필요)`);
        return;
      }
      state.coins -= target.cost;
      state.unlockedStages.push(target.id);
      state.stageId = target.id;
      rebuildSpaceStage();
      saveState();
      renderExpandModal();
      showToast(`🎉 축하합니다! '${target.name}' 확장이 완료되었어요!`);
    });
  });
}

function initAvatarPreviewStage() {
  if (avatarPreview) return;
  const canvas = document.getElementById('pp-avatar-preview-canvas');
  if (!canvas) return;
  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(42, 190 / 220, 0.1, 20);
  cam.position.set(0, 0.95, 2.55);
  cam.lookAt(0, 0.78, 0);

  const ren = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  ren.setSize(190, 220);
  ren.outputColorSpace = THREE.SRGBColorSpace;

  sc.add(new THREE.HemisphereLight(0xFFFDF8, 0xE8C89E, 1.35));
  const dl = new THREE.DirectionalLight(0xFFF4DC, 1.2);
  dl.position.set(3, 5, 4);
  sc.add(dl);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.68, 0.12, 24),
    new THREE.MeshStandardMaterial({ color: '#9AC96E', roughness: 0.75 })
  );
  pedestal.position.y = -0.05;
  sc.add(pedestal);

  const mesh = buildAvatarMesh(state.avatar, AVATAR_SPECIES, AVATAR_COLORS);
  sc.add(mesh);
  avatarPreview = { scene: sc, camera: cam, renderer: ren, mesh };
}

function renderAvatarModal() {
  const spGrid = document.getElementById('pp-avatar-species-grid');
  const outGrid = document.getElementById('pp-avatar-outfit-grid');
  const hatGrid = document.getElementById('pp-avatar-hat-grid');
  const colRow = document.getElementById('pp-avatar-color-row');

  if (spGrid) {
    spGrid.innerHTML = AVATAR_SPECIES.map((sp) => `
      <button class="pp-choice-btn ${state.avatar.species === sp.id ? 'active' : ''}" data-sp="${sp.id}">
        <img src="${sp.img}" alt="${sp.name}" />
        <span>${sp.name}</span>
      </button>
    `).join('');
    spGrid.querySelectorAll('[data-sp]').forEach((b) => b.addEventListener('click', () => {
      state.avatar.species = b.dataset.sp;
      refreshAvatarVisuals();
      renderAvatarModal();
      saveState();
    }));
  }

  if (outGrid) {
    outGrid.innerHTML = AVATAR_OUTFITS.map((o) => `
      <button class="pp-choice-btn ${state.avatar.outfit === o.id ? 'active' : ''}" data-out="${o.id}">
        <span>${o.name}</span>
      </button>
    `).join('');
    outGrid.querySelectorAll('[data-out]').forEach((b) => b.addEventListener('click', () => {
      state.avatar.outfit = b.dataset.out;
      refreshAvatarVisuals();
      renderAvatarModal();
      saveState();
    }));
  }

  if (hatGrid) {
    hatGrid.innerHTML = AVATAR_HATS.map((h) => `
      <button class="pp-choice-btn ${state.avatar.hat === h.id ? 'active' : ''}" data-hat="${h.id}">
        <span>${h.name}</span>
      </button>
    `).join('');
    hatGrid.querySelectorAll('[data-hat]').forEach((b) => b.addEventListener('click', () => {
      state.avatar.hat = b.dataset.hat;
      refreshAvatarVisuals();
      renderAvatarModal();
      saveState();
    }));
  }

  if (colRow) {
    colRow.innerHTML = AVATAR_COLORS.map((c) => `
      <button class="pp-color-swatch ${state.avatar.color === c.id ? 'active' : ''}"
        style="background:${c.hex};" title="${c.name}" data-col="${c.id}"></button>
    `).join('');
    colRow.querySelectorAll('[data-col]').forEach((b) => b.addEventListener('click', () => {
      state.avatar.color = b.dataset.col;
      refreshAvatarVisuals();
      renderAvatarModal();
      saveState();
    }));
  }
}

// ==================== 입력 이벤트 바인딩 ====================
function bindInputs() {
  const wrap = document.getElementById('petit-planet-canvas-wrap');

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') player.keys.w = true;
    if (k === 's' || e.key === 'ArrowDown') player.keys.s = true;
    if (k === 'a' || e.key === 'ArrowLeft') player.keys.a = true;
    if (k === 'd' || e.key === 'ArrowRight') player.keys.d = true;

    if (e.code === 'Space' && player.onGround) {
      player.velY = 5.2;
      player.onGround = false;
    }
    if (e.code === 'Tab') {
      e.preventDefault();
      toggleDecorateMode();
    }
    if (k === 'r' && state.decorateMode) {
      state.previewRotY += Math.PI / 6;
    }
    if (k === 'x' && state.decorateMode) {
      const aimed = getAimedPlacedItem(12);
      if (aimed) retrievePlacedItem(aimed.userData.placedUid);
    }
    if (k === 'g' && state.decorateMode && !state.selectedCatalogId) {
      const aimed = getAimedPlacedItem(12);
      if (aimed) pickUpPlacedItemForMove(aimed.userData.placedUid);
    }
    if (k === 'e' && !state.decorateMode) {
      triggerProximityInteraction();
    }
    if (k === 'v') {
      toggleViewPerspective();
    }
    if (e.code === 'Escape' && state.selectedCatalogId) {
      setGhostCatalogItem(null);
    }
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') player.keys.w = false;
    if (k === 's' || e.key === 'ArrowDown') player.keys.s = false;
    if (k === 'a' || e.key === 'ArrowLeft') player.keys.a = false;
    if (k === 'd' || e.key === 'ArrowRight') player.keys.d = false;
  });

  // 마우스 / 터치 시점 드래그 + 배치 클릭
  wrap.addEventListener('pointerdown', (e) => {
    if (e.button === 2 && state.decorateMode) {
      const aimed = getAimedPlacedItem(14);
      if (aimed) retrievePlacedItem(aimed.userData.placedUid);
      return;
    }
    player.draggingLook = true;
    player.dragMovedPx = 0;
    player.lastPointerX = e.clientX;
    player.lastPointerY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    usePointerRayInDecorate = !document.pointerLockElement;

    if (document.pointerLockElement === wrap) {
      player.yaw -= e.movementX * 0.0024;
      player.pitch = THREE.MathUtils.clamp(player.pitch - e.movementY * 0.0022, -1.18, 1.15);
      return;
    }
    if (player.draggingLook) {
      const dx = e.clientX - player.lastPointerX;
      const dy = e.clientY - player.lastPointerY;
      player.dragMovedPx += Math.hypot(dx, dy);
      player.lastPointerX = e.clientX;
      player.lastPointerY = e.clientY;
      player.yaw -= dx * 0.0042;
      player.pitch = THREE.MathUtils.clamp(player.pitch - dy * 0.0038, -1.18, 1.15);
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!player.draggingLook) return;
    player.draggingLook = false;
    if (e.target !== renderer.domElement) return;

    // 짧은 클릭 시: 꾸미기 모드에서는 배치/집기, 탐색 모드에서는 눈앞 가구 상호작용
    if (player.dragMovedPx < 6 && e.button === 0) {
      if (state.decorateMode) {
        if (state.selectedCatalogId) {
          placeCurrentGhost();
        } else {
          const aimed = getAimedPlacedItem(13);
          if (aimed) pickUpPlacedItemForMove(aimed.userData.placedUid);
        }
      } else {
        triggerProximityInteraction();
      }
    }
  });

  wrap.addEventListener('dblclick', () => {
    if (!state.decorateMode && wrap.requestPointerLock) {
      wrap.requestPointerLock();
    }
  });

  wrap.addEventListener('contextmenu', (e) => e.preventDefault());

  wrap.addEventListener('wheel', (e) => {
    if (state.decorateMode && state.selectedCatalogId) {
      state.previewRotY += (e.deltaY > 0 ? 1 : -1) * (Math.PI / 12);
    }
  }, { passive: true });

  // 모바일/마우스 온스크린 패드
  document.querySelectorAll('.pp-dpad-btn').forEach((btn) => {
    const dir = btn.dataset.move;
    const setKey = (val) => { player.keys[dir] = val; };
    btn.addEventListener('pointerdown', () => setKey(true));
    btn.addEventListener('pointerup', () => setKey(false));
    btn.addEventListener('pointerleave', () => setKey(false));
  });

  // HUD 버튼들
  document.getElementById('pp-btn-decorate')?.addEventListener('click', () => toggleDecorateMode());
  document.getElementById('pp-btn-close-drawer')?.addEventListener('click', () => toggleDecorateMode(false));
  document.getElementById('pp-btn-presets')?.addEventListener('click', () => openModal('pp-modal-presets'));
  document.getElementById('pp-btn-expand')?.addEventListener('click', () => openModal('pp-modal-expand'));
  document.getElementById('pp-btn-avatar')?.addEventListener('click', () => openModal('pp-modal-avatar'));
  document.getElementById('pp-btn-open-avatar-chip')?.addEventListener('click', () => openModal('pp-modal-avatar'));
  document.getElementById('pp-interact-prompt')?.addEventListener('click', () => triggerProximityInteraction());

  document.getElementById('pp-btn-lighting')?.addEventListener('click', () => {
    const order = ['day', 'sunset', 'night'];
    const next = order[(order.indexOf(state.lightingMode) + 1) % order.length];
    applyLightingPreset(next);
  });

  document.getElementById('pp-btn-view-toggle')?.addEventListener('click', () => toggleViewPerspective());

  document.getElementById('pp-btn-bonus-collect')?.addEventListener('click', () => {
    const { pop, inc } = computeDecorStats();
    const reward = Math.max(80, Math.round(60 + (pop + inc) * 0.85));
    state.coins += reward;
    spawnInteractionBurst(player.pos, '#FFE36E');
    updateStatsHUD();
    saveState();
    showToast(`🎉 숲속 손님들이 공간에 감탄하며 +${reward.toLocaleString()} 🌰 선물을 남겼어요!`);
  });

  document.getElementById('pp-btn-rotate-left')?.addEventListener('click', () => {
    state.previewRotY += Math.PI / 4;
  });
  document.getElementById('pp-btn-clear-hand')?.addEventListener('click', () => {
    setGhostCatalogItem(null);
  });
  document.getElementById('pp-btn-remove-aimed')?.addEventListener('click', () => {
    const aimed = getAimedPlacedItem(14);
    if (aimed) retrievePlacedItem(aimed.userData.placedUid);
    else showToast('회수할 가구를 화면 중앙이나 마우스로 가리켜 주세요!');
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.closeModal)?.classList.add('hidden');
    });
  });
}

function toggleViewPerspective() {
  state.thirdPersonPeek = !state.thirdPersonPeek;
  if (fpHandsGroup) fpHandsGroup.visible = !state.thirdPersonPeek;
  if (worldAvatarMesh) worldAvatarMesh.visible = state.thirdPersonPeek;
  const btn = document.getElementById('pp-btn-view-toggle');
  if (btn) btn.textContent = state.thirdPersonPeek ? '🧸 아바타 시점' : '👀 1인칭 시점';
}

// ==================== 1인칭 이동 · 계단/복층 물리 · 메인 루프 ====================
function resolveFloorHeightAt(x, z, currentY) {
  if (!envData) return 0;
  const st = envData.stairZone;
  if (st && x >= st.minX && x <= st.maxX && z <= st.startZ && z >= st.endZ) {
    const t = THREE.MathUtils.clamp((st.startZ - z) / (st.startZ - st.endZ), 0, 1);
    return t * st.loftY;
  }
  const lb = envData.loftBounds;
  if (lb && currentY >= lb.loftY - 0.85) {
    const onIndoorLoft = x >= lb.minX && x <= lb.maxX && z >= lb.minZ && z <= lb.maxZ;
    const onFrontBalcony = x >= -5.85 && x <= 0.65 && z >= getStageConfig().depth / 2 - 0.4 && z <= getStageConfig().depth / 2 + 2.5;
    if (onIndoorLoft || onFrontBalcony) return lb.loftY + 0.08;
  }
  return 0.06;
}

function collidesWithWall(nx, nz, curY) {
  if (!envData) return false;
  // 2층 발코니 출입 시 2층에서는 앞벽 통과 허용
  if (curY > 2.4 && nz > 0) return false;
  const r = 0.34;
  for (const box of envData.walkColliders) {
    if (nx + r > box.minX && nx - r < box.maxX && nz + r > box.minZ && nz - r < box.maxZ) {
      return true;
    }
  }
  return Math.hypot(nx, nz - 2.5) > 21.5;
}

function tickPlayer(dt) {
  const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  const move = new THREE.Vector3();

  if (player.keys.w) move.add(forward);
  if (player.keys.s) move.sub(forward);
  if (player.keys.d) move.add(right);
  if (player.keys.a) move.sub(right);

  const speed = 4.5;
  let moving = false;
  if (move.lengthSq() > 0.001) {
    move.normalize().multiplyScalar(speed * dt);
    moving = true;
    const tryX = player.pos.x + move.x;
    if (!collidesWithWall(tryX, player.pos.z, player.pos.y)) player.pos.x = tryX;
    const tryZ = player.pos.z + move.z;
    if (!collidesWithWall(player.pos.x, tryZ, player.pos.y)) player.pos.z = tryZ;
  }

  const targetFloorY = resolveFloorHeightAt(player.pos.x, player.pos.z, player.pos.y);
  player.velY -= 14.5 * dt;
  player.pos.y += player.velY * dt;
  if (player.pos.y <= targetFloorY) {
    player.pos.y = targetFloorY;
    player.velY = 0;
    player.onGround = true;
  }

  if (moving && player.onGround) {
    player.bobPhase += dt * 10.5;
  } else {
    player.bobPhase = THREE.MathUtils.lerp(player.bobPhase, 0, dt * 6);
  }
  const bobY = moving ? Math.sin(player.bobPhase) * 0.038 : 0;
  const bobX = moving ? Math.cos(player.bobPhase * 0.5) * 0.02 : 0;

  if (worldAvatarMesh) {
    worldAvatarMesh.position.set(player.pos.x, player.pos.y, player.pos.z);
    worldAvatarMesh.rotation.y = player.yaw + Math.PI;
  }

  if (state.thirdPersonPeek) {
    const camBack = new THREE.Vector3(Math.sin(player.yaw), 0.55, Math.cos(player.yaw)).multiplyScalar(2.65);
    camera.position.set(player.pos.x + camBack.x, player.pos.y + 1.45, player.pos.z + camBack.z);
    camera.lookAt(player.pos.x, player.pos.y + 0.95, player.pos.z);
  } else {
    camera.position.set(player.pos.x + bobX, player.pos.y + player.eyeHeight + bobY, player.pos.z);
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;
  }

  if (fpHandsGroup) {
    fpHandsGroup.position.y = Math.sin(player.bobPhase) * 0.014;
  }
}

function tickHoverAndPrompt() {
  const promptEl = document.getElementById('pp-interact-prompt');
  const promptTxt = document.getElementById('pp-interact-text');
  const crossEl = document.getElementById('pp-crosshair');

  if (state.decorateMode) {
    computePlacementSnap();
    const aimed = !state.selectedCatalogId ? getAimedPlacedItem(12) : null;
    if (aimed && promptEl && promptTxt) {
      const cat = getCatalogItem(aimed.userData.catalogId);
      promptTxt.textContent = `${cat?.name || '가구'} · 클릭해 이동 / X 회수`;
      promptEl.classList.remove('hidden');
      crossEl?.classList.add('has-target');
    } else {
      promptEl?.classList.add('hidden');
      crossEl?.classList.toggle('has-target', !!currentSnapPose);
    }
    return;
  }

  const aimed = getAimedPlacedItem(5.0);
  if (aimed && promptEl && promptTxt) {
    const cat = getCatalogItem(aimed.userData.catalogId);
    hoveredPlacedUid = aimed.userData.placedUid;
    promptTxt.textContent = cat?.interactLabel || `${cat?.name || '오브젝트'} 살펴보기`;
    promptEl.classList.remove('hidden');
    crossEl?.classList.add('has-target');
  } else {
    hoveredPlacedUid = null;
    promptEl?.classList.add('hidden');
    crossEl?.classList.remove('has-target');
  }
}

let lastTime = performance.now();
let passiveTimer = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  tickPlayer(dt);
  tickHoverAndPrompt();

  // 부유 먼지/반딧불 애니메이션
  if (dustParticles) {
    dustParticles.rotation.y += dt * 0.03;
    dustParticles.position.y = Math.sin(now * 0.0008) * 0.18;
  }

  // 상호작용 버스트 파티클 업데이트
  for (let i = fxParticles.length - 1; i >= 0; i--) {
    const p = fxParticles[i];
    p.life -= dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    p.mesh.material.opacity = Math.max(0, p.life);
    if (p.life <= 0) {
      scene.remove(p.mesh);
      fxParticles.splice(i, 1);
    }
  }

  // 꾸미기 수입 +% 기반 자동 도토리 코인 적립
  passiveTimer += dt;
  if (passiveTimer >= 2.0) {
    passiveTimer = 0;
    const { inc } = computeDecorStats();
    if (inc > 0) {
      state.coins += Math.max(1, Math.round(inc * 0.08));
      updateStatsHUD();
    }
  }

  // 아바타 스타일링 모달이 열려 있을 때 미니 턴테이블 회전 렌더
  if (avatarPreview && !document.getElementById('pp-modal-avatar')?.classList.contains('hidden')) {
    if (avatarPreview.mesh) avatarPreview.mesh.rotation.y += dt * 1.1;
    avatarPreview.renderer.render(avatarPreview.scene, avatarPreview.camera);
  }

  renderer.render(scene, camera);
}

// ==================== 부트스트랩 ====================
function bootstrap() {
  const hasSaved = loadState();
  if (!hasSaved) {
    // 첫 진입 시 따뜻한 우동호텔 환영 기본 세트를 미리 배치해 두어 바로 구경·상호작용·수정이 가능하도록 구성
    state.placedItems = CURATED_BLUEPRINTS[0].items.map((it, idx) => ({
      uid: `starter_${idx}`,
      catalogId: it.catalogId,
      pos: [...it.pos],
      rotY: it.rotY || 0,
      lightOn: true
    }));
  }

  mountUI();
  renderCategoryTabs();
  renderCatalogCards();
  initThreeWorld();
  bindInputs();
  updateStatsHUD();

  requestAnimationFrame(animate);
}

bootstrap();
