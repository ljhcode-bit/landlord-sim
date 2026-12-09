// petit-map-decorator.js — AQUARIA v43 STEP 2 Full 3D World & Interior Map Decorator (Petit Planet Style)
// 1) 진입 즉시 주인공 & 모든 NPC 숨김(visible = false) + 50° 상공 쿼터뷰 맵 전용 카메라(드래그 패닝 & 휠/핀치 줌) + 반투명 흰색 1m × 1m 정사각형 스냅 그리드!
// 2) 기운(체력) 소모 0으로 모든 나무·꽃밭·텃밭·침대·인테리어 가구 자유 이동·회전·배치·회수!
// 3) [다중 선택 모드] (롱프레스 또는 토글 -> 드래그 박스 영역 다중 선택 + 도트 하이라이트 패드 + 우하단 [ 선택한 가구: N개 ⏯ ] 통째 이동·회전·모두 접기)!
// 4) 레퍼런스(1000022069.jpg, 1000022072.jpg) 100% 고증 UI: 좌상단 [지형 수정 >], 우상단 [구역 부하 🟢] 도넛 + [1층 ⬍] + [✖], 우측 세로 바(나가기/회전/커스텀 저장/모두 접기), 하단 9개 카테고리 탭 & 보유 수량 슬롯 도크!

import * as THREE from 'three';
import { FURNITURE_CATALOG } from './petit-catalog.js';
import { instantiateGLB, disposeObject3DTree } from './petit-glb-loader.js';
import { render3DUIIcon } from './petit-glb-icon-studio.js';
import { clampToConnectedDomes } from './petit-deepsea-hunting.js';
import { CRYSTAL_DOME_RADIUS } from './petit-mesh-factory.js';
import {
  DECOR_GRID_STEP,
  snapToHalfMeterGrid,
  validateFurniturePlacement,
  evaluateHousingThemeResonance,
  computeHousingEconomics
} from './petit-decor-dressroom-core.js';
import { evaluateAdjacencySynergies } from './petit-decor-synergy-lots.js';

export const DECORATOR_CATEGORIES = [
  { id: 'all', label: '전체' },
  { id: 'basic', label: '기본 가구' },
  { id: 'func', label: '기능' },
  { id: 'fixed', label: '고정 인테리어' },
  { id: 'deco', label: '장식' },
  { id: 'plant', label: '식물' },
  { id: 'outdoor', label: '야외' },
  { id: 'facility', label: '시설' },
  { id: 'etc', label: '기타' }
];

export const DECORATOR_EXTRA_CATALOG = [
  // 다품종 나무 7종+ (과일나무 3종 + 꽃나무 + 단풍나무 + 침엽수 + 산호나무)
  { id: 'dec_tree_mango', kind: 'orchard_tree', treeVariant: 'mango', fruitKind: 'mango', name: '황금 망고 과일나무', iconKey: 'fruit_golden_mango', decCat: 'plant', glbKey: 'tree_layered_canopy_base', starterQty: 4 },
  { id: 'dec_tree_apple', kind: 'orchard_tree', treeVariant: 'apple', fruitKind: 'apple', name: '루비 사과 과일나무', iconKey: 'fruit_ruby_apple', decCat: 'plant', glbKey: 'tree_layered_canopy_base', starterQty: 4 },
  { id: 'dec_tree_peach', kind: 'orchard_tree', treeVariant: 'peach', fruitKind: 'peach', name: '코랄 복숭아 과일나무', iconKey: 'fruit_coral_peach', decCat: 'plant', glbKey: 'tree_layered_canopy_base', starterQty: 4 },
  { id: 'dec_tree_blossom', kind: 'ornamental_tree', treeVariant: 'yellow_blossom', name: '노란 꽃이 핀 둥근 꽃나무', iconKey: 'tree_yellow_blossom', decCat: 'plant', glbKey: 'tree_yellow_blossom', starterQty: 5 },
  { id: 'dec_tree_autumn', kind: 'ornamental_tree', treeVariant: 'golden_autumn', name: '황금 단풍나무', iconKey: 'tree_golden_autumn', decCat: 'plant', glbKey: 'tree_golden_autumn', starterQty: 5 },
  { id: 'dec_tree_pine', kind: 'ornamental_tree', treeVariant: 'pine_cone', name: '짙은 청록 원뿔 침엽수', iconKey: 'tree_pine_cone_evergreen', decCat: 'plant', glbKey: 'tree_pine_cone_evergreen', starterQty: 5 },

  // 시설 / 온실 흙고랑 / 작업대
  { id: 'dec_soil_furrow', kind: 'farm_plot', name: '빈 흙고랑 텃밭', iconKey: 'shovel', decCat: 'facility', glbKey: 'farm_soil_furrow_bed_v2', starterQty: 6 }
];

export const TERRAIN_PATH_SWATCHES = [
  { id: 'grass_clear', name: '기본 잔디 (지우기)', hex: '#2EC4B6', isEraser: true },
  { id: 'pearl_sand', name: '고운 진주 모래길', hex: '#F6E4C2' },
  { id: 'coral_brick', name: '따스한 산호 벽돌길', hex: '#E9967A' },
  { id: 'star_gold', name: '별빛 황금 타일', hex: '#FFD166' },
  { id: 'aqua_mosaic', name: '에메랄드 유리 타일', hex: '#72EFDD' }
];

function mapFurnitureCategory(item) {
  if (item.decCat) return item.decCat;
  if (/bed|sofa|table|chair/i.test(item.id)) return 'basic';
  if (/mirror|throne|fountain/i.test(item.id)) return 'func';
  if (/cabin|gazebo/i.test(item.id)) return 'fixed';
  if (/planter|flower|tree/i.test(item.id)) return 'plant';
  if (/fence|bench|stool|outdoor/i.test(item.id) || item.category === 'outdoor') return 'outdoor';
  if (item.category === 'clutter') return 'deco';
  return 'etc';
}

export function createAquaMapDecoratorController(ctx) {
  const {
    THREE: T,
    scene,
    camera,
    renderer,
    state,
    getTerrainHeightWorld,
    getWorldGroup,
    getWorldAvatarMesh,
    getLivingNPCs,
    getNpcEntities,
    getTreeEntities,
    getPlacedMeshesMap,
    getCropMeshesMap,
    mountPlacedEntry,
    mountTreeEntity,
    mountCropPlot,
    rebuildWorld,
    onBeforeEnterDecorator,
    onSyncWorldColliders,
    setFieldHUDVisible,
    showToast,
    saveState
  } = ctx;

  let active = false;
  let multiSelectMode = false;
  let terrainBrushOpen = false;
  let activeTerrainSwatchId = null;
  let activeCategory = 'all';

  let rootOverlayEl = null;
  let marqueeBoxEl = null;
  let gridHelperGroup = null;
  let selectionPadsGroup = null;
  let paintedTilesGroup = null;

  // 에디터 전용 50° 상공 쿼터뷰 카메라 상태
  const decCam = {
    focusX: 0,
    focusZ: 0,
    dist: 24.0,
    pitchRad: THREE.MathUtils.degToRad(50),
    yawRad: 0.35
  };

  // 선택된 오브젝트 집합: 항목 key = 'placed:<uid>' | 'tree:<id>' | 'plot:<id>'
  const selectedKeys = new Set();

  // 포인터 드래그 상태
  const raycaster = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const pointerState = {
    down: false,
    mode: 'none', // 'pan' | 'drag_items' | 'marquee' | 'paint_tile'
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    dragStartWorld: new THREE.Vector3(),
    itemInitialPositions: new Map(), // key -> { x, z }
    longPressTimer: 0
  };

  function ensureDecoratorState() {
    if (!state.decoratorStock || typeof state.decoratorStock !== 'object') {
      state.decoratorStock = {};
    }
    if (!state.decoratorSeededV43) {
      state.decoratorSeededV43 = true;
      for (const f of FURNITURE_CATALOG) {
        const defQty = f.starterQty ?? 3;
        state.decoratorStock[f.id] = Math.max(state.decoratorStock[f.id] || 0, defQty);
      }
      for (const ex of DECORATOR_EXTRA_CATALOG) {
        state.decoratorStock[ex.id] = Math.max(state.decoratorStock[ex.id] || 0, ex.starterQty || 4);
      }
    }
    if (!Array.isArray(state.paintedFloorTiles)) {
      state.paintedFloorTiles = [];
    }
  }

  function getUnifiedDockCatalog() {
    ensureDecoratorState();
    const list = [];
    for (const ex of DECORATOR_EXTRA_CATALOG) {
      list.push({
        id: ex.id,
        name: ex.name,
        iconKey: ex.iconKey || ex.glbKey || 'decorator',
        decCat: ex.decCat,
        glbKey: ex.glbKey,
        specialKind: ex.kind,
        treeVariant: ex.treeVariant,
        fruitKind: ex.fruitKind,
        stock: state.devMode ? 99 : Math.max(0, state.decoratorStock[ex.id] ?? 0)
      });
    }
    for (const f of FURNITURE_CATALOG) {
      const fallbackIconKey = /bed|hammock/i.test(f.id) ? 'bed'
        : /swing|chair|sofa|stool|bench|lounger/i.test(f.id) ? 'swing'
        : /fountain|purifier/i.test(f.id) ? 'purifier'
        : /cabin|house|gazebo/i.test(f.id) ? 'house'
        : /flower|planter/i.test(f.id) ? 'flower'
        : 'decorator';
      list.push({
        id: f.id,
        name: f.name,
        iconKey: f.glbKey || fallbackIconKey,
        decCat: mapFurnitureCategory(f),
        glbKey: f.glbKey,
        specialKind: 'furniture',
        catalogRef: f,
        stock: state.devMode ? 99 : Math.max(0, state.decoratorStock[f.id] ?? 0)
      });
    }
    return list;
  }

  function mountDecoratorDOM() {
    ensureDecoratorState();
    const gc = document.getElementById('game-container') || document.body;

    // 상단 바에 [맵 꾸미기] 3D 하우스·붓 미니어처 메달리온 버튼 추가
    const topRightCluster = document.querySelector('.pp-hud-top-right')
      || document.getElementById('pp-hud-root')
      || gc;

    if (!document.getElementById('pp-top-map-decorator-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'pp-top-map-decorator-btn';
      btn.className = 'pp-top-icon-btn pp-top-decorator-entry-btn';
      btn.title = '3D 맵 꾸미기 & 가구 배치 에디터';
      btn.innerHTML = `
        <div class="pp-top-medallion"><span class="ico">${render3DUIIcon('decorator', 30, 'pp-top-3d-pop')}</span></div>
        <span class="lbl">맵 꾸미기</span>
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        enterMapDecorator();
      });
      topRightCluster.prepend(btn);
    }

    if (document.getElementById('pp-map-decorator-overlay')) {
      rootOverlayEl = document.getElementById('pp-map-decorator-overlay');
      return;
    }

    rootOverlayEl = document.createElement('div');
    rootOverlayEl.id = 'pp-map-decorator-overlay';
    rootOverlayEl.className = 'pp-map-decorator-overlay hidden';
    rootOverlayEl.innerHTML = `
      <!-- 마퀴(드래그 영역) 다중 선택 박스 -->
      <div id="pp-dec-marquee-box" class="pp-dec-marquee-box hidden"></div>

      <!-- 상단 좌측: 지형 수정 브러시 & 다중 선택 모드 토글 -->
      <div class="pp-dec-top-left">
        <button type="button" id="pp-dec-terrain-toggle" class="pp-dec-pill-btn">
          ${render3DUIIcon('decorator', 18)}<span>지형 수정</span><small>▸</small>
        </button>
        <button type="button" id="pp-dec-multiselect-toggle" class="pp-dec-pill-btn">
          ${render3DUIIcon('toolbox', 18)}<span>다중 선택 모드</span>
        </button>
        <button type="button" id="pp-dec-synergy-btn" class="pp-dec-pill-btn" onclick="window.__aquariaHyper && window.__aquariaHyper.openSynergyCodexModal()">
          ${render3DUIIcon('synergy_mult', 18)}<span>세트 곱연산(×배수) 시너지 목표</span>
        </button>
        <div id="pp-dec-terrain-palette" class="pp-dec-terrain-palette hidden">
          ${TERRAIN_PATH_SWATCHES.map((sw) => `
            <button type="button" class="pp-dec-swatch-btn" data-swatch-id="${sw.id}" title="${sw.name}">
              <span class="sw-dot" style="background:${sw.hex};"></span>
              <span>${sw.name}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- 상단 우측: 구역 부하 도넛 게이지 + 1층 + [✕] -->
      <div class="pp-dec-top-right">
        <div class="pp-dec-load-pill" title="구역 배치 부하 (기운 소모 0 · 자유 이동)">
          <span class="pp-dec-donut" id="pp-dec-load-donut"></span>
          <span>구역 부하</span>
          <strong id="pp-dec-load-txt">쾌적</strong>
        </div>
        <button type="button" class="pp-dec-floor-pill" id="pp-dec-floor-btn">${render3DUIIcon('compass', 15)} <span>시야 전환</span></button>
        <button type="button" class="pp-dec-close-x" id="pp-dec-close-x" aria-label="맵 꾸미기 닫기">✕</button>
      </div>

      <!-- 우측 세로 액션 바: 나가기 / 회전 / 커스텀 저장 / 모두 접기 -->
      <div class="pp-dec-right-rail">
        <button type="button" class="pp-dec-rail-btn" id="pp-dec-act-exit">
          <span class="ico">${render3DUIIcon('house', 24)}</span><span>나가기</span>
        </button>
        <button type="button" class="pp-dec-rail-btn" id="pp-dec-act-rotate">
          <span class="ico">${render3DUIIcon('compass', 24)}</span><span>회전</span>
        </button>
        <button type="button" class="pp-dec-rail-btn" id="pp-dec-act-save">
          <span class="ico">${render3DUIIcon('clipboard', 24)}</span><span>커스텀 저장</span>
        </button>
        <button type="button" class="pp-dec-rail-btn warn" id="pp-dec-act-fold-all">
          <span class="ico">${render3DUIIcon('toolbox', 24)}</span><span>모두 접기</span>
        </button>
      </div>

      <!-- 우하단 선택된 가구 개수 표시 캡슐 -->
      <div id="pp-dec-selected-badge" class="pp-dec-selected-badge hidden">
        <span id="pp-dec-selected-cnt">선택한 가구: 1개</span>
        <button type="button" id="pp-dec-clear-sel" title="선택 해제">✕</button>
      </div>

      <!-- 하단 9개 카테고리 탭 & 보유 수량 가구 슬롯 도크 -->
      <div class="pp-dec-bottom-dock">
        <div class="pp-dec-cat-tabs" id="pp-dec-cat-tabs">
          ${DECORATOR_CATEGORIES.map((c) => `
            <button type="button" class="pp-dec-cat-tab ${c.id === 'all' ? 'active' : ''}" data-dec-cat="${c.id}">${c.label}</button>
          `).join('')}
        </div>
        <div class="pp-dec-slot-strip" id="pp-dec-slot-strip"></div>
      </div>
    `;
    gc.appendChild(rootOverlayEl);
    marqueeBoxEl = document.getElementById('pp-dec-marquee-box');

    // UI 버튼 바인딩
    document.getElementById('pp-dec-close-x')?.addEventListener('click', () => exitMapDecorator());
    document.getElementById('pp-dec-act-exit')?.addEventListener('click', () => exitMapDecorator());
    document.getElementById('pp-dec-act-rotate')?.addEventListener('click', () => rotateSelectedItems());
    document.getElementById('pp-dec-act-save')?.addEventListener('click', () => {
      onSyncWorldColliders?.();
      saveState?.();
      showToast('나만의 수족관 맵 꾸미기 배치를 커스텀 저장했어요! (기운 소모 0)');
    });
    document.getElementById('pp-dec-act-fold-all')?.addEventListener('click', () => foldSelectedOrAllItems());
    document.getElementById('pp-dec-clear-sel')?.addEventListener('click', () => {
      selectedKeys.clear();
      refreshSelectionVisuals();
    });

    document.getElementById('pp-dec-floor-btn')?.addEventListener('click', () => {
      decCam.dist = decCam.dist > 28 ? 18.0 : 34.0;
      showToast(decCam.dist > 28 ? '광역 조감 시점으로 전환했어요!' : '1층 정밀 배치 시점으로 전환했어요!');
    });

    document.getElementById('pp-dec-multiselect-toggle')?.addEventListener('click', (e) => {
      multiSelectMode = !multiSelectMode;
      activeTerrainSwatchId = null;
      e.currentTarget.classList.toggle('active', multiSelectMode);
      showToast(multiSelectMode
        ? '다중 선택 모드 ON! 화면을 드래그해 여러 나무·꽃·가구를 한꺼번에 묶어 옮겨 보세요!'
        : '단일 선택 & 자유 패닝 모드로 전환했어요.');
    });

    document.getElementById('pp-dec-terrain-toggle')?.addEventListener('click', (e) => {
      terrainBrushOpen = !terrainBrushOpen;
      e.currentTarget.classList.toggle('active', terrainBrushOpen);
      document.getElementById('pp-dec-terrain-palette')?.classList.toggle('hidden', !terrainBrushOpen);
      if (!terrainBrushOpen) activeTerrainSwatchId = null;
    });

    rootOverlayEl.querySelectorAll('[data-swatch-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.swatchId;
        activeTerrainSwatchId = activeTerrainSwatchId === sid ? null : sid;
        multiSelectMode = false;
        document.getElementById('pp-dec-multiselect-toggle')?.classList.remove('active');
        rootOverlayEl.querySelectorAll('[data-swatch-id]').forEach((b) => b.classList.toggle('active', b.dataset.swatchId === activeTerrainSwatchId));
        if (activeTerrainSwatchId) {
          showToast('바닥 타일 브러시 선택! 원하는 땅을 터치·드래그해 예쁜 길과 타일을 깔아 보세요!');
        }
      });
    });

    rootOverlayEl.querySelectorAll('[data-dec-cat]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        activeCategory = tabBtn.dataset.decCat || 'all';
        rootOverlayEl.querySelectorAll('[data-dec-cat]').forEach((b) => b.classList.toggle('active', b === tabBtn));
        renderDockSlots();
      });
    });

    bindViewportPointerEvents();
    rebuildPaintedFloorTiles();
  }

  // ==================== 1m × 1m 반투명 흰색 타일 격자선 & 페인팅 타일 ====================
  function ensureGridAndSelectionGroups() {
    const wg = getWorldGroup?.() || scene;
    if (!wg) return;

    if (!gridHelperGroup) {
      gridHelperGroup = new T.Group();
      gridHelperGroup.name = 'pp_decorator_snap_grid';
      const grid = new T.GridHelper(110, 220, 0x00f5d4, 0x72efdd);
      grid.position.y = 0.05;
      const mats = Array.isArray(grid.material) ? grid.material : [grid.material];
      for (const m of mats) {
        m.transparent = true;
        m.opacity = 0.24;
        m.depthWrite = false;
      }
      gridHelperGroup.add(grid);
    }
    if (!wg.children.includes(gridHelperGroup)) {
      wg.add(gridHelperGroup);
    }
    gridHelperGroup.visible = active;

    if (!selectionPadsGroup) {
      selectionPadsGroup = new T.Group();
      selectionPadsGroup.name = 'pp_decorator_selection_pads';
    }
    if (!wg.children.includes(selectionPadsGroup)) {
      wg.add(selectionPadsGroup);
    }
    selectionPadsGroup.visible = active;
  }

  function rebuildPaintedFloorTiles() {
    ensureDecoratorState();
    const wg = getWorldGroup?.();
    if (!wg) return;
    if (paintedTilesGroup) {
      wg.remove(paintedTilesGroup);
      disposeObject3DTree(paintedTilesGroup);
    }
    paintedTilesGroup = new T.Group();
    paintedTilesGroup.name = 'pp_painted_floor_tiles';

    const tileGeo = new T.PlaneGeometry(0.96, 0.96);
    for (const tile of state.paintedFloorTiles) {
      const sw = TERRAIN_PATH_SWATCHES.find((s) => s.id === tile.swatchId);
      if (!sw || sw.isEraser) continue;
      const mat = new T.MeshStandardMaterial({
        color: new T.Color(sw.hex),
        roughness: 0.62,
        metalness: 0.08
      });
      const m = new T.Mesh(tileGeo, mat);
      m.rotation.x = -Math.PI * 0.5;
      const ty = getTerrainHeightWorld ? getTerrainHeightWorld(tile.x, tile.z) : 0;
      m.position.set(tile.x, ty + 0.032, tile.z);
      m.receiveShadow = true;
      paintedTilesGroup.add(m);
    }
    wg.add(paintedTilesGroup);
  }

  // ==================== 편집 가능한 모든 맵 오브젝트 조회 & 조작 ====================
  function getAllEditableEntities() {
    const out = [];
    const placedMap = getPlacedMeshesMap?.();
    if (placedMap && Array.isArray(state.planetPlaced)) {
      for (const entry of state.planetPlaced) {
        const mesh = placedMap.get(entry.uid);
        if (mesh) {
          out.push({
            key: `placed:${entry.uid}`,
            kind: 'placed',
            id: entry.uid,
            catalogId: entry.catalogId,
            mesh,
            getX: () => entry.pos[0],
            getZ: () => entry.pos[2],
            setXZ: (nx, nz) => {
              const cl = clampToConnectedDomes(nx, nz, CRYSTAL_DOME_RADIUS);
              const cx = cl.x;
              const cz = cl.z;
              const ny = getTerrainHeightWorld ? getTerrainHeightWorld(cx, cz) : 0;
              entry.pos = [cx, ny, cz];
              mesh.position.set(cx, ny, cz);
            },
            rotate90: () => {
              entry.rotY = ((entry.rotY || 0) + Math.PI * 0.5) % (Math.PI * 2);
              mesh.rotation.y = entry.rotY;
            },
            foldStore: () => {
              const idx = state.planetPlaced.findIndex((p) => p.uid === entry.uid);
              if (idx >= 0) state.planetPlaced.splice(idx, 1);
              if (mesh.parent) mesh.parent.remove(mesh);
              disposeObject3DTree(mesh);
              placedMap.delete(entry.uid);
              state.decoratorStock[entry.catalogId] = (state.decoratorStock[entry.catalogId] || 0) + 1;
            }
          });
        }
      }
    }

    const trees = getTreeEntities?.() || [];
    for (const tr of trees) {
      if (!tr?.mesh) continue;
      out.push({
        key: `tree:${tr.id}`,
        kind: 'tree',
        id: tr.id,
        mesh: tr.mesh,
        getX: () => tr.x,
        getZ: () => tr.z,
        setXZ: (nx, nz) => {
          const cl = clampToConnectedDomes(nx, nz, CRYSTAL_DOME_RADIUS);
          const cx = cl.x;
          const cz = cl.z;
          const ny = getTerrainHeightWorld ? getTerrainHeightWorld(cx, cz) : 0;
          tr.x = cx;
          tr.z = cz;
          tr.baseY = ny;
          tr.mesh.position.set(cx, ny, cz);
          const rec = (state.plantedTrees || []).find((t) => t.id === tr.id);
          if (rec) { rec.x = cx; rec.z = cz; }
        },
        rotate90: () => {
          tr.mesh.rotation.y = ((tr.mesh.rotation.y || 0) + Math.PI * 0.5) % (Math.PI * 2);
        },
        foldStore: () => {
          // 최소 1그루의 기본 과일나무는 남겨두고 나머지는 자유 회수
          const pIdx = (state.plantedTrees || []).findIndex((t) => t.id === tr.id);
          if (pIdx >= 0) state.plantedTrees.splice(pIdx, 1);
          const tIdx = trees.indexOf(tr);
          if (tIdx >= 0) trees.splice(tIdx, 1);
          if (tr.mesh.parent) tr.mesh.parent.remove(tr.mesh);
          disposeObject3DTree(tr.mesh);
          const stockKey = tr.variant === 'yellow_blossom' ? 'dec_tree_blossom'
            : tr.variant === 'golden_autumn' ? 'dec_tree_autumn'
            : tr.variant === 'pine_cone' ? 'dec_tree_pine'
            : tr.mesh.userData?.fruitKind === 'mango' ? 'dec_tree_mango'
            : tr.mesh.userData?.fruitKind === 'peach' ? 'dec_tree_peach'
            : 'dec_tree_apple';
          state.decoratorStock[stockKey] = (state.decoratorStock[stockKey] || 0) + 1;
        }
      });
    }

    const cropMap = getCropMeshesMap?.();
    if (cropMap && Array.isArray(state.cropPlots)) {
      for (const plot of state.cropPlots) {
        const mesh = cropMap.get(plot.id);
        if (!mesh) continue;
        out.push({
          key: `plot:${plot.id}`,
          kind: 'plot',
          id: plot.id,
          mesh,
          getX: () => plot.x,
          getZ: () => plot.z,
          setXZ: (nx, nz) => {
            const cl = clampToConnectedDomes(nx, nz, CRYSTAL_DOME_RADIUS);
            const cx = cl.x;
            const cz = cl.z;
            const ny = getTerrainHeightWorld ? getTerrainHeightWorld(cx, cz) : 0;
            plot.x = cx;
            plot.z = cz;
            mesh.position.set(cx, ny, cz);
          },
          rotate90: () => {
            mesh.rotation.y = ((mesh.rotation.y || 0) + Math.PI * 0.5) % (Math.PI * 2);
          },
          foldStore: () => {
            const idx = state.cropPlots.findIndex((p) => p.id === plot.id);
            if (idx >= 0) state.cropPlots.splice(idx, 1);
            if (mesh.parent) mesh.parent.remove(mesh);
            disposeObject3DTree(mesh);
            cropMap.delete(plot.id);
            state.decoratorStock.dec_soil_furrow = (state.decoratorStock.dec_soil_furrow || 0) + 1;
          }
        });
      }
    }

    return out;
  }

  function refreshSelectionVisuals() {
    ensureGridAndSelectionGroups();
    if (selectionPadsGroup) {
      while (selectionPadsGroup.children.length > 0) {
        const ch = selectionPadsGroup.children[0];
        selectionPadsGroup.remove(ch);
        disposeObject3DTree(ch);
      }
    }

    const entities = getAllEditableEntities();
    const validKeys = new Set(entities.map((e) => e.key));
    for (const k of [...selectedKeys]) {
      if (!validKeys.has(k)) selectedKeys.delete(k);
    }

    if (selectionPadsGroup && selectedKeys.size > 0) {
      const padMat = new T.MeshBasicMaterial({
        color: new T.Color('#00F5D4'),
        transparent: true,
        opacity: 0.46,
        side: T.DoubleSide,
        depthWrite: false
      });
      const borderMat = new T.MeshBasicMaterial({
        color: new T.Color('#FFD166'),
        transparent: true,
        opacity: 0.92,
        side: T.DoubleSide,
        depthWrite: false
      });

      for (const ent of entities) {
        if (!selectedKeys.has(ent.key)) continue;
        const x = ent.getX();
        const z = ent.getZ();
        const y = (getTerrainHeightWorld ? getTerrainHeightWorld(x, z) : 0) + 0.07;

        const pad = new T.Mesh(new T.PlaneGeometry(1.75, 1.75), padMat);
        pad.rotation.x = -Math.PI * 0.5;
        pad.position.set(x, y, z);

        const ring = new T.Mesh(new T.RingGeometry(0.95, 1.12, 4), borderMat);
        ring.rotation.x = -Math.PI * 0.5;
        ring.rotation.z = Math.PI * 0.25;
        ring.position.set(x, y + 0.01, z);

        selectionPadsGroup.add(pad, ring);
      }
    }

    const badge = document.getElementById('pp-dec-selected-badge');
    const cntLbl = document.getElementById('pp-dec-selected-cnt');
    if (badge && cntLbl) {
      if (selectedKeys.size > 0) {
        cntLbl.textContent = `선택한 가구: ${selectedKeys.size}개`;
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    }

    updateZoneLoadMeter(entities.length);
  }

  function updateZoneLoadMeter(totalCount) {
    const pct = Math.min(98, Math.round((totalCount / 140) * 100));
    const txt = document.getElementById('pp-dec-load-txt');
    const donut = document.getElementById('pp-dec-load-donut');
    if (txt) {
      txt.textContent = pct < 70 ? `쾌적 ${pct}%` : (pct < 90 ? `보통 ${pct}%` : `혼잡 ${pct}%`);
      txt.style.color = pct < 70 ? '#72EFDD' : (pct < 90 ? '#FFD166' : '#FF758F');
    }
    if (donut) {
      const col = pct < 70 ? '#16C79A' : (pct < 90 ? '#FFB703' : '#EF476F');
      donut.style.background = `conic-gradient(${col} 0% ${pct}%, rgba(255,255,255,0.22) ${pct}% 100%)`;
    }
  }

  function renderDockSlots() {
    const strip = document.getElementById('pp-dec-slot-strip');
    if (!strip) return;
    const allItems = getUnifiedDockCatalog();
    const filtered = activeCategory === 'all'
      ? allItems
      : allItems.filter((it) => it.decCat === activeCategory);

    strip.innerHTML = filtered.map((it) => `
      <button type="button" class="pp-dec-slot-card ${it.stock <= 0 ? 'empty' : ''}" data-place-dock-id="${it.id}">
        <span class="qty-badge">×${it.stock}</span>
        <span class="slot-ico">${render3DUIIcon(it.iconKey || it.glbKey || 'decorator', 36)}</span>
        <strong class="slot-name">${it.name}</strong>
      </button>
    `).join('');

    strip.querySelectorAll('[data-place-dock-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        placeItemFromDock(btn.dataset.placeDockId);
      });
    });
  }

  function snapTo1m(val) {
    return Math.round(val);
  }

  function placeItemFromDock(dockId) {
    const catalog = getUnifiedDockCatalog();
    const spec = catalog.find((x) => x.id === dockId);
    if (!spec) return;

    if (!state.devMode && (state.decoratorStock[dockId] || 0) <= 0) {
      showToast('보유 수량을 모두 배치했어요! 맵에 놓인 가구를 [접기] 하면 다시 도크로 돌아와요.');
      return;
    }

    const rawX = snapToHalfMeterGrid(decCam.focusX);
    const rawZ = snapToHalfMeterGrid(decCam.focusZ);
    let check = validateFurniturePlacement({ x: rawX, z: rawZ, radius: 0.75 }, state.planetPlaced || []);
    // 카메라 중심이 세계수 광장 보호구역이나 기존 가구 위일 경우 주변 0.5m~8.5m 나선형 빈 타일을 자동 탐색해 즉시 배치!
    if (!check.valid) {
      outerSearch: for (let r = 1.0; r <= 9.0; r += 0.5) {
        for (let a = 0; a < 16; a++) {
          const ang = (a / 16) * Math.PI * 2;
          const cand = validateFurniturePlacement(
            { x: rawX + Math.cos(ang) * r, z: rawZ + Math.sin(ang) * r, radius: 0.75 },
            state.planetPlaced || []
          );
          if (cand.valid) {
            check = cand;
            break outerSearch;
          }
        }
      }
    }
    if (!check.valid) {
      showToast(`🚫 ${check.reason}`);
      return;
    }
    const px = check.x;
    const pz = check.z;
    const py = getTerrainHeightWorld ? getTerrainHeightWorld(px, pz) : 0;

    let newKey = null;
    if (spec.specialKind === 'orchard_tree' || spec.specialKind === 'ornamental_tree') {
      const trId = `dec_tree_${Date.now()}_${Math.floor(Math.random() * 999)}`;
      const trData = {
        id: trId,
        x: px,
        z: pz,
        variant: spec.treeVariant,
        fruitKind: spec.fruitKind || null,
        fruitCount: spec.specialKind === 'orchard_tree' ? 1 : 0
      };
      state.plantedTrees = state.plantedTrees || [];
      state.plantedTrees.push(trData);
      mountTreeEntity?.(trData);
      newKey = `tree:${trId}`;
    } else if (spec.specialKind === 'farm_plot') {
      const pid = `dec_plot_${Date.now()}_${Math.floor(Math.random() * 999)}`;
      const plot = { id: pid, x: px, z: pz, tilled: true, cropId: null, watered: false, stage: 0, growTimer: 0 };
      state.cropPlots = state.cropPlots || [];
      state.cropPlots.push(plot);
      mountCropPlot?.(plot);
      newKey = `plot:${pid}`;
    } else {
      const uid = `furn_${Date.now()}_${Math.floor(Math.random() * 999)}`;
      const entry = {
        uid,
        catalogId: spec.id,
        pos: [px, py, pz],
        rotY: 0,
        buildProgress: 100
      };
      state.planetPlaced = state.planetPlaced || [];
      state.planetPlaced.push(entry);
      mountPlacedEntry?.(entry, true);
      newKey = `placed:${uid}`;
    }

    if (!state.devMode) {
      state.decoratorStock[dockId] = Math.max(0, (state.decoratorStock[dockId] || 0) - 1);
    }

    selectedKeys.clear();
    if (newKey) selectedKeys.add(newKey);
    renderDockSlots();
    refreshSelectionVisuals();
    onSyncWorldColliders?.();
    saveState?.();
    const eco = computeHousingEconomics(state.planetPlaced || [], 0);
    const adj = evaluateAdjacencySynergies(state.planetPlaced || []);
    const adjBadge = adj.tethers.length > 0 ? ` · ${adj.tethers[adj.tethers.length - 1].badge}` : '';
    const setMsg = eco.activeSets.length > 0 ? ` · ✨ [${eco.activeSets[0].name} ×${eco.rentMult}배]` : '';
    showToast(`「${spec.name}」 배치 완료! ✨ 매력도 +25 ★${adjBadge}${setMsg}`);
  }

  function rotateSelectedItems() {
    if (selectedKeys.size === 0) {
      showToast('먼저 회전할 가구나 나무를 클릭(또는 다중 선택)해 주세요!');
      return;
    }
    const entities = getAllEditableEntities();
    for (const ent of entities) {
      if (selectedKeys.has(ent.key)) {
        ent.rotate90();
      }
    }
    saveState?.();
    refreshSelectionVisuals();
  }

  function foldSelectedOrAllItems() {
    const entities = getAllEditableEntities();
    if (selectedKeys.size > 0) {
      const count = selectedKeys.size;
      for (const ent of entities) {
        if (selectedKeys.has(ent.key)) {
          ent.foldStore();
        }
      }
      selectedKeys.clear();
      renderDockSlots();
      refreshSelectionVisuals();
      onSyncWorldColliders?.();
      saveState?.();
      showToast(`선택한 ${count}개의 가구와 조경을 보관함 도크로 깔끔하게 접었어요!`);
      return;
    }

    // 선택 항목이 없을 때는 배치된 인테리어 가구만 일괄 회수
    const placedOnly = entities.filter((e) => e.kind === 'placed');
    if (placedOnly.length === 0) {
      showToast('접을 가구를 먼저 선택해 주세요!');
      return;
    }
    placedOnly.forEach((e) => e.foldStore());
    selectedKeys.clear();
    renderDockSlots();
    refreshSelectionVisuals();
    onSyncWorldColliders?.();
    saveState?.();
    showToast(`배치된 가구 ${placedOnly.length}개를 모두 보관함으로 접었어요!`);
  }

  // ==================== 레이캐스트 & 드래그 이동 / 마퀴 다중 선택 / 타일 페인팅 ====================
  function screenToGroundWorld(clientX, clientY, outVec = new THREE.Vector3()) {
    if (!camera) return null;
    const ndc = new THREE.Vector2(
      (clientX / Math.max(1, window.innerWidth)) * 2 - 1,
      -(clientY / Math.max(1, window.innerHeight)) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    return raycaster.ray.intersectPlane(groundPlane, outVec);
  }

  function hitTestEditableEntity(clientX, clientY) {
    if (!camera) return null;
    const ndc = new THREE.Vector2(
      (clientX / Math.max(1, window.innerWidth)) * 2 - 1,
      -(clientY / Math.max(1, window.innerHeight)) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const entities = getAllEditableEntities();
    const meshes = entities.map((e) => e.mesh);
    const hits = raycaster.intersectObjects(meshes, true);
    if (hits.length === 0) return null;

    let hitObj = hits[0].object;
    while (hitObj) {
      const match = entities.find((e) => e.mesh === hitObj);
      if (match) return match;
      hitObj = hitObj.parent;
    }
    return null;
  }

  function paintTileAtWorld(wx, wz) {
    if (!activeTerrainSwatchId) return;
    const tx = snapTo1m(wx);
    const tz = snapTo1m(wz);
    const sw = TERRAIN_PATH_SWATCHES.find((s) => s.id === activeTerrainSwatchId);
    if (!sw) return;

    const existingIdx = state.paintedFloorTiles.findIndex((t) => t.x === tx && t.z === tz);
    if (sw.isEraser) {
      if (existingIdx >= 0) {
        state.paintedFloorTiles.splice(existingIdx, 1);
        rebuildPaintedFloorTiles();
      }
      return;
    }
    if (existingIdx >= 0) {
      if (state.paintedFloorTiles[existingIdx].swatchId === sw.id) return;
      state.paintedFloorTiles[existingIdx].swatchId = sw.id;
    } else {
      state.paintedFloorTiles.push({ x: tx, z: tz, swatchId: sw.id });
    }
    rebuildPaintedFloorTiles();
  }

  function bindViewportPointerEvents() {
    const dom = renderer?.domElement || document.getElementById('game-container');
    if (!dom) return;

    dom.addEventListener('pointerdown', (ev) => {
      if (!active) return;
      if (rootOverlayEl && ev.target !== dom && rootOverlayEl.contains(ev.target)) return;

      pointerState.down = true;
      pointerState.startX = ev.clientX;
      pointerState.startY = ev.clientY;
      pointerState.lastX = ev.clientX;
      pointerState.lastY = ev.clientY;
      clearTimeout(pointerState.longPressTimer);

      // 1) 지형 타일 브러시 모드
      if (activeTerrainSwatchId) {
        pointerState.mode = 'paint_tile';
        const pt = screenToGroundWorld(ev.clientX, ev.clientY);
        if (pt) paintTileAtWorld(pt.x, pt.z);
        return;
      }

      // 2) 오브젝트 히트 테스트
      const hitEnt = hitTestEditableEntity(ev.clientX, ev.clientY);
      if (hitEnt) {
        if (multiSelectMode) {
          if (selectedKeys.has(hitEnt.key)) {
            // 이미 다중 선택된 그룹 위에서 드래그 시작 -> 그룹 전체 이동!
          } else {
            selectedKeys.add(hitEnt.key);
          }
        } else if (!selectedKeys.has(hitEnt.key)) {
          selectedKeys.clear();
          selectedKeys.add(hitEnt.key);
        }
        refreshSelectionVisuals();

        const groundHit = screenToGroundWorld(ev.clientX, ev.clientY, pointerState.dragStartWorld);
        if (groundHit) {
          pointerState.mode = 'drag_items';
          pointerState.itemInitialPositions.clear();
          for (const ent of getAllEditableEntities()) {
            if (selectedKeys.has(ent.key)) {
              pointerState.itemInitialPositions.set(ent.key, { x: ent.getX(), z: ent.getZ() });
            }
          }
        }
        return;
      }

      // 3) 다중 선택 박스 드래그 모드
      if (multiSelectMode) {
        pointerState.mode = 'marquee';
        if (marqueeBoxEl) {
          marqueeBoxEl.style.left = `${ev.clientX}px`;
          marqueeBoxEl.style.top = `${ev.clientY}px`;
          marqueeBoxEl.style.width = '0px';
          marqueeBoxEl.style.height = '0px';
          marqueeBoxEl.classList.remove('hidden');
        }
        return;
      }

      // 4) 기본 빈 땅 드래그 -> 카메라 패닝 (+ 450ms 제자리 롱프레스 시 다중 선택 마퀴 자동 진입!)
      pointerState.mode = 'pan';
      pointerState.longPressTimer = setTimeout(() => {
        if (pointerState.down && Math.hypot(pointerState.lastX - pointerState.startX, pointerState.lastY - pointerState.startY) < 10) {
          pointerState.mode = 'marquee';
          if (marqueeBoxEl) {
            marqueeBoxEl.style.left = `${pointerState.startX}px`;
            marqueeBoxEl.style.top = `${pointerState.startY}px`;
            marqueeBoxEl.style.width = '4px';
            marqueeBoxEl.style.height = '4px';
            marqueeBoxEl.classList.remove('hidden');
          }
        }
      }, 450);
    });

    window.addEventListener('pointermove', (ev) => {
      if (!active || !pointerState.down) return;
      const dx = ev.clientX - pointerState.lastX;
      const dy = ev.clientY - pointerState.lastY;
      pointerState.lastX = ev.clientX;
      pointerState.lastY = ev.clientY;

      if (pointerState.mode === 'paint_tile') {
        const pt = screenToGroundWorld(ev.clientX, ev.clientY);
        if (pt) paintTileAtWorld(pt.x, pt.z);
        return;
      }

      if (pointerState.mode === 'drag_items') {
        const curWorld = screenToGroundWorld(ev.clientX, ev.clientY);
        if (!curWorld) return;
        const deltaX = snapTo1m(curWorld.x - pointerState.dragStartWorld.x);
        const deltaZ = snapTo1m(curWorld.z - pointerState.dragStartWorld.z);
        const entities = getAllEditableEntities();
        for (const ent of entities) {
          const init = pointerState.itemInitialPositions.get(ent.key);
          if (init) {
            ent.setXZ(snapTo1m(init.x + deltaX), snapTo1m(init.z + deltaZ));
          }
        }
        refreshSelectionVisuals();
        return;
      }

      if (pointerState.mode === 'marquee' && marqueeBoxEl) {
        const x0 = Math.min(pointerState.startX, ev.clientX);
        const y0 = Math.min(pointerState.startY, ev.clientY);
        const w = Math.abs(ev.clientX - pointerState.startX);
        const h = Math.abs(ev.clientY - pointerState.startY);
        marqueeBoxEl.style.left = `${x0}px`;
        marqueeBoxEl.style.top = `${y0}px`;
        marqueeBoxEl.style.width = `${w}px`;
        marqueeBoxEl.style.height = `${h}px`;
        return;
      }

      if (pointerState.mode === 'pan') {
        const panScale = decCam.dist * 0.0022;
        const cosY = Math.cos(decCam.yawRad);
        const sinY = Math.sin(decCam.yawRad);
        decCam.focusX -= (dx * cosY + dy * sinY) * panScale;
        decCam.focusZ -= (-dx * sinY + dy * cosY) * panScale;
        decCam.focusX = THREE.MathUtils.clamp(decCam.focusX, -112, 62);
        decCam.focusZ = THREE.MathUtils.clamp(decCam.focusZ, -60, 60);
      }
    });

    window.addEventListener('pointerup', (ev) => {
      if (!active || !pointerState.down) return;
      clearTimeout(pointerState.longPressTimer);

      if (pointerState.mode === 'marquee') {
        marqueeBoxEl?.classList.add('hidden');
        const x0 = Math.min(pointerState.startX, ev.clientX);
        const x1 = Math.max(pointerState.startX, ev.clientX);
        const y0 = Math.min(pointerState.startY, ev.clientY);
        const y1 = Math.max(pointerState.startY, ev.clientY);

        if (x1 - x0 > 12 && y1 - y0 > 12 && camera) {
          selectedKeys.clear();
          for (const ent of getAllEditableEntities()) {
            const wp = new THREE.Vector3(ent.getX(), 0.6, ent.getZ()).project(camera);
            if (wp.z < 1) {
              const sx = (wp.x * 0.5 + 0.5) * window.innerWidth;
              const sy = (-wp.y * 0.5 + 0.5) * window.innerHeight;
              if (sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1) {
                selectedKeys.add(ent.key);
              }
            }
          }
          refreshSelectionVisuals();
          if (selectedKeys.size > 0) {
            showToast(`⊞ ${selectedKeys.size}개의 가구와 조경을 한꺼번에 선택했어요! 드래그해 통째로 옮겨 보세요.`);
          }
        }
      } else if (pointerState.mode === 'pan') {
        // 짧은 탭이면 선택 해제
        if (Math.hypot(ev.clientX - pointerState.startX, ev.clientY - pointerState.startY) < 6) {
          selectedKeys.clear();
          refreshSelectionVisuals();
        }
      } else if (pointerState.mode === 'drag_items' || pointerState.mode === 'paint_tile') {
        onSyncWorldColliders?.();
        saveState?.();
      }

      pointerState.down = false;
      pointerState.mode = 'none';
    });

    dom.addEventListener('wheel', (ev) => {
      if (!active) return;
      decCam.dist = THREE.MathUtils.clamp(decCam.dist + ev.deltaY * 0.02, 11.0, 48.0);
    }, { passive: true });
  }

  // ==================== 진입 / 퇴장: 주인공 & 모든 NPC 숨김/복원 ====================
  function setAllActorsVisibility(vis) {
    const av = getWorldAvatarMesh?.();
    if (av) av.visible = vis;

    const living = getLivingNPCs?.() || [];
    for (const n of living) {
      if (n?.mesh) n.mesh.visible = vis;
    }

    const abyssNpcs = getNpcEntities?.() || [];
    for (const n of abyssNpcs) {
      if (n?.mesh) n.mesh.visible = vis;
    }
  }

  function enterMapDecorator() {
    if (active) return;
    if (state.currentZone !== 'planet') {
      showToast('맵 꾸미기는 크리스탈 수족관 마을 및 온실 어항에서 사용할 수 있어요!');
      return;
    }
    ensureDecoratorState();
    mountDecoratorDOM();
    onBeforeEnterDecorator?.();

    active = true;
    state.decorateMode = true;
    selectedKeys.clear();

    const av = getWorldAvatarMesh?.();
    decCam.focusX = av ? av.position.x : 0;
    decCam.focusZ = av ? av.position.z : 0;
    decCam.dist = 23.5;

    // 주인공 및 모든 NPC 즉시 숨김 -> 오직 깨끗한 3D 맵만 노출!
    setAllActorsVisibility(false);
    setFieldHUDVisible?.(false);
    document.getElementById('pp-top-map-decorator-btn')?.classList.add('hidden');
    document.getElementById('pp-stamina-capsule')?.classList.add('hidden');

    ensureGridAndSelectionGroups();
    renderDockSlots();
    refreshSelectionVisuals();
    rootOverlayEl?.classList.remove('hidden');

    showToast('맵 꾸미기 모드! 기운 소모 없이 나무·꽃·텃밭·침대를 자유롭게 옮기고 다중 선택해 보세요!');
  }

  function exitMapDecorator() {
    if (!active) return;
    active = false;
    state.decorateMode = false;
    multiSelectMode = false;
    activeTerrainSwatchId = null;
    selectedKeys.clear();

    if (gridHelperGroup) gridHelperGroup.visible = false;
    if (selectionPadsGroup) selectionPadsGroup.visible = false;
    rootOverlayEl?.classList.add('hidden');
    document.getElementById('pp-top-map-decorator-btn')?.classList.remove('hidden');
    document.getElementById('pp-stamina-capsule')?.classList.remove('hidden');

    setAllActorsVisibility(true);
    setFieldHUDVisible?.(true);
    onSyncWorldColliders?.();
    saveState?.();
  }

  function tickMapDecorator(dt) {
    if (!active || !camera) return false;
    // 혹시 비동기 리빌드로 액터가 나타났더라도 에디터 중에는 항상 숨김 보장
    setAllActorsVisibility(false);

    const fy = getTerrainHeightWorld ? getTerrainHeightWorld(decCam.focusX, decCam.focusZ) : 0;
    const horiz = Math.cos(decCam.pitchRad) * decCam.dist;
    const vert = Math.sin(decCam.pitchRad) * decCam.dist;

    const targetPos = new THREE.Vector3(
      decCam.focusX + Math.sin(decCam.yawRad) * horiz,
      fy + vert,
      decCam.focusZ + Math.cos(decCam.yawRad) * horiz
    );
    camera.position.lerp(targetPos, Math.min(1, dt * 10.0));
    camera.lookAt(decCam.focusX, fy + 0.3, decCam.focusZ);
    return true;
  }

  return {
    mountDecoratorDOM,
    enterMapDecorator,
    exitMapDecorator,
    isActive: () => active,
    tickMapDecorator,
    rebuildPaintedFloorTiles
  };
}
