// 아쿠아리아 (AQUARIA) — STEP 3 · STEP 4 · STEP 6 · STEP 7 · STEP 8 마스터 리빌드 스토리 · 살아 숨 쉬는 NPC · 장편 시네마틱 컷신 엔진 (v28)
// 1) 기본 도형 폴백 0%! 노란 치비 잠수 버스(bus_submarine_chibi.glb), 해달 대장 뭉치(npc_chief_otter_mungchi.glb), 바다 토끼 해리(npc_helper_bunny_haeri.glb), 레서판다 목수 도리(npc_craft_redpanda_dori.glb), 하트 보석 씨앗(seed_jewel_heart.glb), 에어락 게이트(bldg_kawaii_airlock_gate.glb) 리얼 3D 바인딩
// 2) 새 게임 시작 시 100% 텅 빈 황금 시나몬·테라코타 수족관 테라리움 돔 (오직 중앙 화단 1개 + 노란 잠수 버스 1대 + 해달 대장 뭉치 일행만 존재)
// 3) 3~4배 확장 멀티 컷 시네마틱 3D 애니메이션 (오프닝 잠수 버스 해저 여정 26초 5컷 · 합동 보석 씨앗 심기 18초 4컷 · 나무 흔들기 시범 13초 · 3D 밭고랑 시범 15초 · 신규 건물 완공 15초 + 우상단 [건너뛰기 ⏭])
// 4) 제1장 ➔ 제5장+ 해달 대장 '뭉치' 주도 빈 돔 개척 스토리라인 + 완공/개화 순간 기념 촬영(Photo Studio) 자동 연동
import * as THREE from 'three';
import { instantiateGLB, disposeObject3DTree } from './petit-glb-loader.js';
import { CRYSTAL_DOME_RADIUS } from './petit-mesh-factory.js';
import { createNormalizedRig, createSmartCameraDirector } from './petit-director-qol.js';
import { render3DUIIcon } from './petit-glb-icon-studio.js';

// ==================== STEP 1 ~ STEP 3: 리얼 Meshy .glb 100% 바인딩 스토리 프롭 & NPC 빌더 ====================
export function buildYellowAquaVanMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'story_yellow_van', solidBuilding: true };

  // NormalizedActorRig: bus_submarine_chibi.glb 전방 유리창(-X -> +Z)을 +Z 정면 축으로 완벽 정규화! (옆걸음 원천 차단!)
  const busRig = createNormalizedRig('bus_submarine_chibi', { anchorBottom: true });
  if (busRig && busRig.root) {
    g.add(busRig.root);
    g.userData.busRig = busRig;
  } else {
    const glb = instantiateGLB('vehicle_yellow_aqua_van', 1.0);
    if (glb) g.add(glb.wrapper);
  }

  // 후면(-Z) 물방울 추진 파티클 앵커 2개
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#38BDF8'),
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const jets = [];
  for (const bx of [-0.46, 0.46]) {
    const jetRing = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.30, 20), ringMat);
    jetRing.position.set(bx, 0.92, -2.25);
    g.add(jetRing);
    jets.push(jetRing);
  }
  g.userData.jets = jets;
  return g;
}

export function buildGlowingAquaSeedMesh() {
  const g = new THREE.Group();
  const glb = instantiateGLB('seed_jewel_heart', 1.0) || instantiateGLB('prop_glowing_aqua_seed', 1.0);
  if (glb) {
    g.add(glb.wrapper);
  }
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.40, 0.52, 32),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#FFD166'),
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  halo.rotation.x = -Math.PI * 0.35;
  halo.position.y = 0.42;
  g.add(halo);
  g.userData.halo = halo;
  return g;
}

export function buildCenterOchreAltarMesh(hasSeedPlanted = false) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'wish_seed' };

  const terracottaRim = new THREE.MeshStandardMaterial({ color: new THREE.Color('#D9822B'), roughness: 0.56, metalness: 0.08 });
  const goldTrim = new THREE.MeshStandardMaterial({ color: new THREE.Color('#FFD166'), roughness: 0.28, metalness: 0.44, emissive: new THREE.Color('#FFB703'), emissiveIntensity: 0.14 });
  const richSoil = new THREE.MeshStandardMaterial({ color: new THREE.Color('#5A341E'), roughness: 0.88, metalness: 0.0 });

  if (hasSeedPlanted) {
    // 씨앗 식재 후(Lv.1~Lv.5): 세계수 3D 본체를 절대 가리지 않는 납작하고 우아한 진주·황금 성소 테두리 링(높이 0.10m)!
    const sanctuaryBase = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.32, 0.10, 40), terracottaRim);
    sanctuaryBase.position.y = 0.05;
    sanctuaryBase.receiveShadow = true;
    g.add(sanctuaryBase);

    const pearlGoldRing = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.09, 14, 44), goldTrim);
    pearlGoldRing.rotation.x = Math.PI / 2;
    pearlGoldRing.position.y = 0.10;
    g.add(pearlGoldRing);

    const softSoil = new THREE.Mesh(new THREE.CylinderGeometry(1.98, 1.98, 0.08, 36), richSoil);
    softSoil.position.y = 0.045;
    softSoil.receiveShadow = true;
    g.add(softSoil);
    return g;
  }

  // 씨앗 심기 전(Stage 0): 텅 빈 황금 테라코타 & 진주석 테두리 원형 화단 (높이 0.24m)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.45, 0.24, 36), terracottaRim);
  base.position.y = 0.12;
  base.receiveShadow = true;
  base.castShadow = true;
  g.add(base);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.12, 14, 42), goldTrim);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.24;
  ring.castShadow = true;
  g.add(ring);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(1.96, 1.96, 0.18, 32), richSoil);
  soil.position.y = 0.16;
  soil.receiveShadow = true;
  g.add(soil);

  return g;
}

export function buildSouthAirlockGateMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'airlock_dive_gate', solidBuilding: false };
  const glb = instantiateGLB('bldg_kawaii_airlock_gate', 1.0);
  if (glb) {
    g.add(glb.wrapper);
  }
  const portalGlow = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.65, 36),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#00F5D4'),
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  portalGlow.rotation.x = -Math.PI / 2;
  portalGlow.position.y = 0.10;
  g.add(portalGlow);
  g.userData.portalGlow = portalGlow;
  return g;
}

export function buildLivingNPCMesh(spec) {
  const root = new THREE.Group();
  root.userData = { interactKind: `living_npc_${spec.id}`, npcId: spec.id, npcName: spec.name };

  const rig = new THREE.Group();
  root.add(rig);

  const glb = instantiateGLB(spec.glbKey, 1.0);
  if (glb) {
    rig.add(glb.wrapper);
  }

  // 뭉치 대장 전용: 두 손 앞으로 소중히 들어 올리는 하트 보석 씨앗(seed_jewel_heart.glb) 홀더!
  let seedHeldMesh = null;
  if (spec.id === 'mungchi') {
    seedHeldMesh = buildGlowingAquaSeedMesh();
    seedHeldMesh.position.set(0, 0.92, 0.62);
    seedHeldMesh.scale.setScalar(0.76);
    seedHeldMesh.visible = false;
    rig.add(seedHeldMesh);
  }

  root.userData.bodyRig = rig;
  root.userData.seedHeldMesh = seedHeldMesh;
  return root;
}

// ==================== STEP 8: 나무/건물 뒤 도트 디더링 X-Ray 실루엣 투시 ====================
export function attachDitheredXRaySilhouette(avatarGroup) {
  // v43 Visual Polish: 카메라 가림 오브젝트(나무·건물)는 petit-main.js의 updateCameraOcclusionFade가 부드럽게 반투명(opacity 0.12) 처리하므로,
  // 캐릭터 본인의 머리카락·얼굴 위에 격자무늬 원이 겹쳐 보이던 내부 GreaterDepth 실루엣 구체는 부착하지 않음!
  if (!avatarGroup) return;
  avatarGroup.userData.hasDitherSilhouette = true;
}

// ==================== 통합 컨트롤러: 텅 빈 테라리움 돔 ➔ 해달 대장 '뭉치' 주도 5장 개척 스토리 + 장편 멀티컷 애니메이션 ====================
export function createStoryAndLivingNPCController(ctx) {
  const {
    THREE: T,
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
    getLogicalViewport,
    getWorldGroup,
    getWorldAvatarMesh,
    getPlanetRefs,
    getNpcEntities,
    getTreeEntities,
    farmGardenNav,
    petitFeatures,
    getPhotoStudio,
    rebuildWorld,
    refreshAvatarVisuals,
    addInventoryItem,
    unlockStoryTools,
    spawnBurst,
    spawnShockwaveRing,
    onPlantCustomTree,
    onExpandCustomFarmPlot,
    onCheckHungryEmergencyFood,
    closeAllExclusiveDrawers
  } = ctx;

  const AIRLOCK_GATE_POS = { x: 39.2, z: -39.2 };

  function ensureStoryState() {
    if (!state.story) {
      state.story = {
        stage: 0, // 0: 텅 빈 돔 도착 & 보석 씨앗 받기, 1: 첫 새싹 물주기, 2: 나무 흔들기 & 소라 캔디 하우스 건축, 3: 3D 밭고랑 농사 & 자유 배치 해금, 4: 버블 산소 헬멧 & 돔 밖 심해 낚시, 5: 번영하는 수족관 마을 완성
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
      };
    }
    if (typeof state.story.stage !== 'number') state.story.stage = 0;
  }
  ensureStoryState();

  const storyWorldGroup = new T.Group();
  const smartCam = createSmartCameraDirector();
  let yellowVanMesh = null;
  let centerAltarMesh = null;
  let airlockGateMesh = null;
  let cutsceneSeedMesh = null;
  let cutsceneConstructMesh = null;
  let cutsceneWhaleMesh = null;
  let cutsceneLandingFlashMesh = null;
  let cutsceneFishSwarmMesh = null;
  const _swarmDummy = new T.Object3D();

  // STEP 7: 오프닝 노란 잠수 버스 3차원 곡선 비행 궤적 (CatmullRomCurve3 — 급격한 꺾임·옆걸음 0%!)
  const OPENING_SUBMARINE_CURVE = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-88.0, 22.5, -84.0),
    new THREE.Vector3(-64.0, 24.5, -66.0),
    new THREE.Vector3(-38.0, 25.5, -48.0),
    new THREE.Vector3(-18.0, 20.0, -28.0),
    new THREE.Vector3(12.0, 14.5, -16.0),
    new THREE.Vector3(18.5, 9.2, -1.5),
    new THREE.Vector3(13.2, 4.2, 4.2),
    new THREE.Vector3(9.2, 0.45, 3.4)
  ], false, 'catmullrom', 0.5);

  // STEP 2 & STEP 3: 리얼 Meshy .glb 3D 캐릭터 3인방 (해달 대장 '뭉치' · 바다 토끼 '해리' · 레서판다 목수 '도리')
  const livingNPCs = [];
  const LIVING_NPC_SPECS = [
    {
      id: 'mungchi',
      name: '뭉치 대장',
      role: '수족관 개척단 해달 대장',
      glbKey: 'npc_chief_otter_mungchi',
      archetype: 'leisurely_stroller',
      moveSpeed: 1.12,
      homeX: 2.6,
      homeZ: 2.4,
      waypoints: [[2.6, 2.4], [-3.2, 2.8], [-3.4, -3.2], [3.2, -3.0], [4.5, 1.8]]
    },
    {
      id: 'haeri',
      name: '해리',
      role: '에너자이저 바다 토끼',
      glbKey: 'npc_helper_bunny_haeri',
      archetype: 'energizer_runner',
      moveSpeed: 3.45,
      homeX: -5.4,
      homeZ: 4.8,
      waypoints: [[-5.4, 4.8], [5.8, 6.2], [7.6, -2.4], [-4.8, -5.0], [-8.4, 1.4], [1.2, 8.8]]
    },
    {
      id: 'dori',
      name: '도리',
      role: '뚝딱뚝딱 레서판다 목수',
      glbKey: 'npc_craft_redpanda_dori',
      archetype: 'busy_short_stepper',
      moveSpeed: 1.62,
      homeX: 6.6,
      homeZ: 3.8,
      waypoints: [[6.6, 3.8], [8.6, 2.2], [7.2, 6.4], [4.8, 5.6], [8.0, 1.2]]
    }
  ];

  const ambientNpcAiMap = new Map();

  const dialogueState = {
    active: false,
    npc: null,
    speaker: '',
    lines: [],
    lineIdx: 0,
    choices: null,
    onDone: null
  };

  const storyCutscene = {
    active: false,
    kind: null, // 'opening_van' | 'seed_plant_group' | 'haeri_tree_demo' | 'mungchi_farm_demo' | 'building_construct'
    elapsed: 0,
    duration: 18.0,
    lastCutIdx: -1,
    savedYaw: 0,
    savedPitch: 15,
    savedDist: 7.2,
    onComplete: null,
    extra: null
  };

  let nearestTalkNpc = null;
  let journalOpen = false;
  let fingerGuideActive = false;

  function triggerPhotoOffer(chapterTitle, placeLabel, backdropPos = null) {
    const ps = typeof getPhotoStudio === 'function' ? getPhotoStudio() : window.__aquariaPhotoStudio;
    if (ps?.offerMilestonePhoto) {
      setTimeout(() => {
        ps.offerMilestonePhoto({
          chapterTitle,
          placeLabel,
          backdropPos
        });
      }, 420);
    }
  }

  // ==================== STEP 7: 제1장 ➔ 제5장+ 해달 대장 '뭉치' 주도 개척 스토리 퀘스트 ====================
  function getCurrentStoryQuests() {
    ensureStoryState();
    const st = state.story;
    const isDev = Boolean(state.devMode);
    const stage = isDev ? Math.max(st.stage, 5) : st.stage;

    const storyQuests = [
      {
        id: 'sq_0',
        chapter: '제1장 · 텅 빈 수족관 돔의 첫 씨앗',
        title: '뭉치 대장님과 첫 보석 씨앗 심기',
        location: '수족관 돔 중앙 화단',
        summary: '노란 잠수 버스를 타고 거대한 바닷속 크리스탈 수족관 돔에 도착했어요! 아직은 아무것도 없는 황금빛 테라코타 공터지만, 해달 대장 뭉치에게 「하트 보석 씨앗」을 받아 중앙 화단에 함께 심어 보아요!',
        done: stage >= 1,
        targetFn: () => getNpcTarget('mungchi', '뭉치 대장님과 이야기하기'),
        steps: [
          { text: '해달 대장 뭉치와 인사 나누기', done: st.talkedMungchi || stage >= 1 },
          { text: '중앙 화단에 하트 보석 씨앗 함께 심기', done: st.seedPlanted || stage >= 1 }
        ]
      },
      {
        id: 'sq_1',
        chapter: '제1장 · 텅 빈 수족관 돔의 첫 씨앗',
        title: '새싹 세계수에 시원한 생명수 주기',
        location: '중앙 둥근 화단',
        summary: '방금 싹을 틔운 보석 새싹에게 소라 물뿌리개로 첫 물을 주면, 에메랄드빛 초록 잔디와 말랑 젤리 과일나무 3그루가 마법처럼 피어날 거예요!',
        done: stage >= 2,
        targetFn: () => ({ x: 0, z: 0, label: '중앙 화단 새싹 물주기' }),
        steps: [
          { text: '중앙 화단 새싹에 생명수 주기 (1/1)', done: st.wateredSprout || stage >= 2 }
        ]
      },
      {
        id: 'sq_2',
        chapter: '제2장 · 첫 열매 수확과 소라 캔디 하우스',
        title: '나무 흔들어 열매 따고 첫 집 짓기',
        location: '에메랄드 광장 과일나무',
        summary: '바다 토끼 해리가 과일나무 흔드는 시범을 보여줄 거예요! 달콤한 별 열매 2개를 모으면 목수 도리와 친구들이 폭신폭신 「소라 캔디 하우스」를 뚝딱 지어 준답니다!',
        done: stage >= 3,
        targetFn: () => {
          if (!st.treeDemoSeen) return getNpcTarget('haeri', '해리의 나무 흔들기 시범 보기');
          const trees = getTreeEntities?.() || [];
          if (trees.length > 0 && (st.harvestedFruitCount || 0) < 2) {
            return { x: trees[0].x, z: trees[0].z, label: '젤리 과일나무 흔들기' };
          }
          return getNpcTarget('mungchi', '뭉치 대장님께 집 짓기 부탁하기');
        },
        steps: [
          { text: '해리의 나무 흔들기 시범 구경하기', done: st.treeDemoSeen || stage >= 3 },
          { text: `과일나무 흔들어 별 열매 따기 (${Math.min(2, st.harvestedFruitCount || 0)}/2)`, done: (st.harvestedFruitCount || 0) >= 2 || stage >= 3 },
          { text: '소라 캔디 하우스 완공하기', done: st.builtHouse || stage >= 3 }
        ]
      },
      {
        id: 'sq_3',
        chapter: '제3장 · 서쪽 온실 어항과 첫 바다 농사',
        title: '뭉치 대장님과 온실 텃밭 가꾸기',
        location: '서쪽 연결 온실 서브 어항',
        summary: '서쪽 유리 연결문을 지나 작은 온실 어항에서 조개 모종삽으로 흙고랑을 일구고 씨앗을 심어 생명수를 주세요! 작물을 2번 수확하면 자유 꾸미기와 심해 잠수가 가까워져요!',
        done: stage >= 4,
        targetFn: () => {
          if (!st.farmDemoSeen) return getNpcTarget('mungchi', '뭉치 대장님의 첫 농사 시범 보기');
          return { x: -84.0, z: 0.0, label: '서쪽 온실 어항 텃밭 가꾸기' };
        },
        steps: [
          { text: '뭉치 대장님의 폭신한 밭고랑 만들기 구경하기', done: st.farmDemoSeen || stage >= 4 },
          { text: `온실 텃밭 작물 정성껏 수확하기 (${Math.min(2, st.harvestedCropCount || 0)}/2)`, done: (st.harvestedCropCount || 0) >= 2 || stage >= 4 }
        ]
      },
      {
        id: 'sq_4',
        chapter: '제4장 · 심해 수영과 버블 어망·작살 사냥',
        title: '동북쪽 잠수 에어록 너머 심해 사냥 출항!',
        location: '동북쪽 잠수 에어록 ➔ 심해 산호초 사냥터',
        summary: '산소 헬멧과 오리발을 끼고 동북쪽 잠수 에어록 밖 깊은 바닷속으로 헤엄쳐 나가, 황금 버블 어망과 아쿠아 작살총으로 알록달록 심해 물고기를 잡아 보세요!',
        done: stage >= 5,
        targetFn: () => {
          if (!st.builtAirlock) return getNpcTarget('mungchi', '뭉치 대장님께 산소 헬멧 & 에어락 열기');
          return { x: 39.2, z: -39.2, label: '동북쪽 잠수 에어록으로 심해 사냥 출항' };
        },
        steps: [
          { text: '뭉치 대장님께 버블 산소 헬멧 & 잠수 에어록 열기', done: st.builtAirlock || stage >= 5 },
          { text: `심해 산호초에서 수영하며 물고기 사냥하기 (${Math.min(1, st.outsideFishCaught || 0)}/1)`, done: (st.outsideFishCaught || 0) >= 1 || stage >= 5 }
        ]
      },
      {
        id: 'sq_5',
        chapter: '제5장 · 번영하는 크리스탈 수족관 왕국',
        title: '보물 상점 · 딸기 카페 · 세계수 만개!',
        location: '아쿠아리아 수족관 돔 전역',
        summary: '축하해요! 이제 내 손으로 나무를 심고 밭을 넓히거나 산호 세계수를 키우면 해달 보물 상점, 딸기 노천카페, 수족관 박물관까지 활짝 열리며 언제든 친구들과 기념사진을 남길 수 있어요!',
        done: Boolean(st.builtShop && st.builtCafe && (state.worldTree?.level || 0) >= 3),
        targetFn: () => ({ x: 0, z: 0, label: '산호 세계수 & 수족관 마을 꾸미기' }),
        steps: [
          { text: '공터에 새 과일나무 심거나 밭 넓혀 보물 상점 열기', done: Boolean(st.builtShop) },
          { text: '딸기 노천카페 오픈 & 추억 앨범 기념 촬영하기', done: Boolean(st.builtCafe) }
        ]
      }
    ];

    const dailyQuests = [
      {
        id: 'dq_1',
        chapter: '매일 생활 임무',
        title: '뭉치 · 해리 · 도리와 반갑게 인사하기',
        location: '크리스탈 수족관 광장',
        summary: '해달 대장 뭉치, 에너자이저 토끼 해리, 목수 레서판다 도리에게 오늘도 다정하게 인사를 건네 보세요!',
        done: Boolean(st.talkedMungchi && st.talkedHaeri && st.talkedDori),
        targetFn: () => getNpcTarget('haeri', '해리에게 인사하기'),
        steps: [
          { text: '개척단 친구 3명과 모두 인사 나누기', done: Boolean(st.talkedMungchi && st.talkedHaeri && st.talkedDori) }
        ]
      },
      {
        id: 'dq_2',
        chapter: '매일 생활 임무',
        title: '동북쪽 잠수 에어록 심해 사냥 & 기념 촬영',
        location: '동북쪽 잠수 에어록 & 심해 산호초 사냥터',
        summary: '버블 산소 헬멧과 오리발을 끼고 동북쪽 잠수 에어록 너머 심해 산호초에서 물고기를 사냥하거나 [📷 사진기]로 추억 앨범 사진을 남겨 보세요!',
        done: (st.outsideFishCaught || 0) >= 2,
        targetFn: () => ({ x: 39.2, z: -39.2, label: '동북쪽 잠수 에어록으로 심해 사냥 출항' }),
        steps: [
          { text: '심해 산호초에서 물고기 사냥하거나 기념사진 찍기', done: (st.outsideFishCaught || 0) >= 2 }
        ]
      }
    ];

    const activeQuest = storyQuests.find((q) => !q.done) || storyQuests[storyQuests.length - 1];
    return { storyQuests, dailyQuests, activeQuest };
  }

  function getNpcTarget(npcId, fallbackLabel) {
    const npc = livingNPCs.find((n) => n.id === npcId);
    if (npc) return { x: npc.x, z: npc.z, label: npc.name, npc };
    return { x: 0, z: 0, label: fallbackLabel || '중앙 화단' };
  }

  // ==================== STEP 8: 쁘띠 플래닛 시그니처 UI DOM 마운트 ====================
  function mountStoryAndPetitUIDOM() {
    const gc = document.getElementById('game-container');
    if (!gc || document.getElementById('pp-petit-ux-root')) return;

    const root = document.createElement('div');
    root.id = 'pp-petit-ux-root';
    root.innerHTML = `
      <div id="pp-petit-tl-cluster" class="ingame-hud-element">
        <div class="pp-petit-tl-row">
          <button type="button" id="pp-petit-phone-btn" class="pp-petit-phone-btn" title="휴대폰 & 추억 앨범 열기">
            <span class="ph-ico">${render3DUIIcon('phone', 30, 'pp-tl-3d-pop')}</span>
            <span class="ph-gift-dot" id="pp-phone-gift-dot">${render3DUIIcon('gift', 13)}</span>
          </button>
          <div class="pp-petit-pill-switch">
            <button type="button" id="pp-petit-journal-btn" class="pp-sw-book" title="임무 수첩 열기">${render3DUIIcon('clipboard', 26, 'pp-tl-3d-pop')}</button>
            <button type="button" id="pp-petit-pin-btn" class="pp-sw-pin active" title="임무 고정 및 길 안내">${render3DUIIcon('pin', 22, 'pp-tl-3d-pop')}</button>
          </div>
          <div class="pp-petit-mini-wallet">
            <span class="pp-wallet-chip">${render3DUIIcon('coin', 18)}<b id="pp-pt-gold">0</b></span>
            <button type="button" id="pp-pt-lv-btn" class="pp-wallet-chip" title="산호 세계수 성장 타임라인 보기">${render3DUIIcon('world_tree', 18)}<span>Lv.</span><b id="pp-pt-lv">1</b></button>
          </div>
        </div>
        <div id="pp-floating-quest-tracker" title="클릭하면 목표 지점으로 자동 안내해요">
          <div class="pp-fqt-title" id="pp-fqt-title">
            <span class="pp-fqt-target-dot"></span>
            <span id="pp-fqt-title-txt">뭉치 대장님과 첫 보석 씨앗 심기</span>
          </div>
          <div class="pp-fqt-steps" id="pp-fqt-steps"></div>
        </div>
        <div id="pp-self-expand-bar" class="hidden">
          <button type="button" id="pp-btn-plant-tree-here">${render3DUIIcon('world_tree', 18)}<span>여기 나무 심기</span></button>
          <button type="button" id="pp-btn-expand-farm-here">${render3DUIIcon('shovel', 18)}<span>여기 밭 넓히기</span></button>
          <button type="button" id="pp-btn-open-cafe-here" class="hidden">${render3DUIIcon('cafe', 18)}<span>딸기 카페 열기</span></button>
        </div>
      </div>

      <div id="pp-phone-feature-toast" class="ingame-hud-element hidden">
        <span class="ico">${render3DUIIcon('phone', 20)}</span>
        <span id="pp-phone-feature-txt">새로운 기능! 휴대폰에 [추억 앨범]이 열렸어요!</span>
      </div>

      <div id="pp-chapter-cloud-banner" class="ingame-hud-element hidden">
        <span class="cloud-ico" id="pp-cloud-ico">${render3DUIIcon('star_berry', 22)}</span>
        <span class="cloud-txt" id="pp-cloud-txt">제1장 · 텅 빈 수족관 돔의 첫 씨앗</span>
      </div>

      <button type="button" id="pp-yellow-target-pointer" class="ingame-hud-element hidden" title="누르면 목표 지점까지 자동으로 걸어가요">
        <span class="ytp-arrow" id="pp-ytp-arrow">▲</span>
        <span class="ytp-ring"><span class="ytp-core"></span></span>
        <span class="ytp-dist" id="pp-ytp-dist">8m</span>
      </button>

      <button type="button" id="pp-npc-talk-capsule" class="ingame-hud-element hidden">
        <span class="ntc-bubble">${render3DUIIcon('gift', 15)}</span>
        <span class="ntc-pill" id="pp-ntc-name">뭉치 대장</span>
      </button>

      <div id="pp-finger-walk-guide" class="ingame-hud-element hidden">
        <div class="pp-fg-hand">${render3DUIIcon('hand', 30)}</div>
        <div class="pp-fg-tip">조이스틱이나 방향키로 뭉치 대장님께 다가가거나 노란 과녁을 눌러 보세요!</div>
      </div>

      <!-- STEP 4.1: 오프닝 잠수 버스 해저 여정 시작 카드 -->
      <div id="pp-opening-prologue" class="hidden">
        <div class="pp-op-card">
          <div class="pp-op-stars">✦ ✧ ★ ✧ ✦</div>
          <div class="pp-op-emblem">${render3DUIIcon('van', 44)}${render3DUIIcon('whale', 38)}</div>
          <h2 class="pp-op-title">심해 크리스탈 수족관 돔으로 출발!</h2>
          <p class="pp-op-desc">귀여운 노란 잠수 버스를 타고 혹등고래가 헤엄치는 깊은 바다를 지나, 해달 대장 뭉치·해리·도리와 함께 텅 빈 수족관 돔을 보석처럼 빛나는 마을로 가꾸어 보아요!</p>
          <div class="pp-op-actions">
            <button type="button" id="pp-op-start-drive" class="pp-op-btn-main">${render3DUIIcon('van', 22)}<span>노란 잠수 버스 타고 출발! (26초 시네마틱)</span></button>
            <button type="button" id="pp-op-skip-all" class="pp-op-btn-sub">바로 돔 광장 도착하기 ▸▸</button>
          </div>
        </div>
      </div>

      <button type="button" id="pp-story-cs-skip" class="hidden">건너뛰기 ▸▸</button>

      <!-- 풀 3D 스토리 대화창 + 주인공 우측 다크 캡슐 대화 선택지 -->
      <div id="pp-story-dialog-root" class="hidden">
        <div id="pp-story-choices-col" class="hidden"></div>
        <div class="pp-sd-box" id="pp-sd-box">
          <div class="pp-sd-speaker" id="pp-sd-speaker">뭉치 대장</div>
          <div class="pp-sd-text" id="pp-sd-text">어서 와요! 여기가 우리가 함께 가꿀 바닷속 크리스탈 수족관 돔이랍니다!</div>
          <div class="pp-sd-next-hint" id="pp-sd-next-hint">터치해서 계속 ▼</div>
        </div>
      </div>

      <!-- 3단 분할 전체화면 임무 수첩 모달 -->
      <div id="pp-petit-journal-modal" class="hidden">
        <div class="pp-pj-shell">
          <div class="pp-pj-left-tabs">
            <button type="button" class="pp-pj-tab active" data-jtab="story">
              <span class="ico">${render3DUIIcon('encyclopedia', 24)}</span>
              <span>개척<br/>이야기</span>
            </button>
            <button type="button" class="pp-pj-tab" data-jtab="daily">
              <span class="ico">${render3DUIIcon('clipboard', 24)}</span>
              <span>매일<br/>임무</span>
            </button>
          </div>
          <div class="pp-pj-mid-list">
            <div class="pp-pj-chapter-pill" id="pp-pj-chapter-pill">${render3DUIIcon('npc_mungchi', 17)}<span>수족관 돔 개척 일지 ▼</span></div>
            <div class="pp-pj-cards" id="pp-pj-cards"></div>
          </div>
          <div class="pp-pj-right-detail">
            <button type="button" id="pp-pj-close" class="pp-pj-close" aria-label="임무 수첩 닫기">✕</button>
            <div class="pp-pj-detail-head">
              <h3 id="pp-pj-d-title">뭉치 대장님과 첫 보석 씨앗 심기</h3>
              <div class="pp-pj-loc" id="pp-pj-d-loc">◆ 수족관 돔 중앙 화단</div>
            </div>
            <div class="pp-pj-checklist" id="pp-pj-d-steps"></div>
            <p class="pp-pj-summary" id="pp-pj-d-summary"></p>
            <div class="pp-pj-detail-foot">
              <button type="button" id="pp-pj-track-btn" class="pp-pj-track-btn">${render3DUIIcon('compass', 18)}<span>목표 지점 자동 이동</span></button>
            </div>
          </div>
        </div>
      </div>
    `;
    gc.appendChild(root);

    document.getElementById('pp-petit-phone-btn')?.addEventListener('click', () => {
      document.getElementById('pp-phone-gift-dot')?.classList.add('hidden');
      petitFeatures?.openLumiPhone('home');
    });
    document.getElementById('pp-petit-journal-btn')?.addEventListener('click', () => openPetitJournal());
    document.getElementById('pp-petit-pin-btn')?.addEventListener('click', () => {
      state.story.pinned = !state.story.pinned;
      document.getElementById('pp-petit-pin-btn')?.classList.toggle('active', state.story.pinned);
      document.getElementById('pp-floating-quest-tracker')?.classList.toggle('hidden', !state.story.pinned);
      saveState();
    });
    document.getElementById('pp-pt-lv-btn')?.addEventListener('click', () => {
      petitFeatures?.openTreeTimelineModal();
    });

    const walkToCurrentQuestTarget = () => {
      const { activeQuest } = getCurrentStoryQuests();
      const tgt = activeQuest?.targetFn?.();
      if (tgt) {
        farmGardenNav?.startAutoWalkTo(tgt.x, tgt.z, tgt.label || activeQuest.title, 2.2);
      }
    };
    document.getElementById('pp-yellow-target-pointer')?.addEventListener('click', walkToCurrentQuestTarget);
    document.getElementById('pp-floating-quest-tracker')?.addEventListener('click', walkToCurrentQuestTarget);

    document.getElementById('pp-npc-talk-capsule')?.addEventListener('click', () => {
      if (nearestTalkNpc) startLivingNpcConversation(nearestTalkNpc);
    });

    document.getElementById('pp-sd-box')?.addEventListener('click', () => {
      const choicesVisibleNow = Boolean(dialogueState.choices && dialogueState.lineIdx >= dialogueState.lines.length - 1);
      if (dialogueState.active && !choicesVisibleNow) {
        advanceDialogueLine();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (!dialogueState.active) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        const choicesVisibleNow = Boolean(dialogueState.choices && dialogueState.lineIdx >= dialogueState.lines.length - 1);
        if (!choicesVisibleNow) {
          e.preventDefault();
          advanceDialogueLine();
        }
      }
    });

    document.getElementById('pp-pj-close')?.addEventListener('click', closePetitJournal);
    document.getElementById('pp-petit-journal-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'pp-petit-journal-modal') closePetitJournal();
    });
    document.querySelectorAll('.pp-pj-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.story.activeJournalTab = btn.dataset.jtab || 'story';
        renderPetitJournal();
      });
    });

    document.getElementById('pp-op-start-drive')?.addEventListener('click', () => {
      document.getElementById('pp-opening-prologue')?.classList.add('hidden');
      startOpeningVanDriveCutscene();
    });
    document.getElementById('pp-op-skip-all')?.addEventListener('click', () => {
      document.getElementById('pp-opening-prologue')?.classList.add('hidden');
      state.story.openingSeen = true;
      saveState();
      window.__aquariaUIMode?.setCutscene?.(false);
      setFieldHUDVisible(true);
      player.pos.set(5.4, getTerrainHeightWorld(5.4, 3.8), 3.8);
      player.facingYaw = -Math.PI * 0.45;
      showCloudChapterBanner('🔓', '시즌 1-1화 · 폐업 어항과 깨알 계약서!');
      refreshFloatingQuestTracker();
      if (window.__aquariaSaga && !state.saga?.prologueContractSigned) {
        setTimeout(() => window.__aquariaSaga.triggerPrologueMungchiContractSequence(), 120);
      } else {
        greetPlayerWithMungchiRightAfterLanding();
      }
    });

    document.getElementById('pp-story-cs-skip')?.addEventListener('click', finishActiveStoryCutscene);

    // 제3장 완료 후 자유 나무 심기 / 밭 넓히기 & 제5장 보물상점·딸기카페 연속 오픈!
    document.getElementById('pp-btn-plant-tree-here')?.addEventListener('click', () => {
      if (typeof onPlantCustomTree === 'function') {
        const tx = player.pos.x + Math.sin(player.facingYaw) * 2.4;
        const tz = player.pos.z + Math.cos(player.facingYaw) * 2.4;
        const ok = onPlantCustomTree(tx, tz);
        if (ok && state.story.stage >= 4 && !state.story.builtShop) {
          setTimeout(() => startShopConstructionSequence(), 550);
        }
      }
    });

    document.getElementById('pp-btn-expand-farm-here')?.addEventListener('click', () => {
      if (typeof onExpandCustomFarmPlot === 'function') {
        const fx = player.pos.x + Math.sin(player.facingYaw) * 2.5;
        const fz = player.pos.z + Math.cos(player.facingYaw) * 2.5;
        const ok = onExpandCustomFarmPlot(fx, fz);
        if (ok && state.story.stage >= 4 && !state.story.builtShop) {
          setTimeout(() => startShopConstructionSequence(), 550);
        }
      }
    });

    document.getElementById('pp-btn-open-cafe-here')?.addEventListener('click', () => {
      if (!state.story.builtCafe) {
        startCafeConstructionSequence();
      }
    });

    refreshFloatingQuestTracker();
  }

  let cloudTimer = null;
  function showCloudChapterBanner(ico, text) {
    const el = document.getElementById('pp-chapter-cloud-banner');
    const iEl = document.getElementById('pp-cloud-ico');
    const tEl = document.getElementById('pp-cloud-txt');
    if (!el || !iEl || !tEl) return;
    const iconKey = ico === '✔' ? 'gift' : 'star_berry';
    iEl.innerHTML = render3DUIIcon(iconKey, 22);
    tEl.textContent = text;
    el.classList.remove('hidden');
    clearTimeout(cloudTimer);
    cloudTimer = setTimeout(() => el.classList.add('hidden'), 3800);
  }

  let featToastTimer = null;
  function showPhoneFeatureUnlockToast(text) {
    const el = document.getElementById('pp-phone-feature-toast');
    const tEl = document.getElementById('pp-phone-feature-txt');
    if (!el || !tEl) return;
    tEl.textContent = text;
    el.classList.remove('hidden');
    document.getElementById('pp-phone-gift-dot')?.classList.remove('hidden');
    clearTimeout(featToastTimer);
    featToastTimer = setTimeout(() => el.classList.add('hidden'), 4400);
  }

  function showFingerWalkGuide() {
    fingerGuideActive = true;
    document.getElementById('pp-finger-walk-guide')?.classList.remove('hidden');
  }
  function hideFingerWalkGuide() {
    if (!fingerGuideActive) return;
    fingerGuideActive = false;
    document.getElementById('pp-finger-walk-guide')?.classList.add('hidden');
  }

  function refreshFloatingQuestTracker() {
    const { activeQuest } = getCurrentStoryQuests();
    const titleEl = document.getElementById('pp-fqt-title-txt');
    const stepsEl = document.getElementById('pp-fqt-steps');
    const goldEl = document.getElementById('pp-pt-gold');
    const lvEl = document.getElementById('pp-pt-lv');
    if (goldEl) goldEl.textContent = Math.floor(state.coins ?? 0).toLocaleString('ko-KR');
    if (lvEl) lvEl.textContent = String(Math.max(1, state.worldTree?.level || 1));

    if (titleEl && activeQuest) titleEl.textContent = activeQuest.title;
    if (stepsEl && activeQuest) {
      stepsEl.innerHTML = activeQuest.steps.map((s) => (
        s.done
          ? `<div class="pp-fqt-step done"><span class="mk">✔</span><span>${s.text}</span></div>`
          : `<div class="pp-fqt-step todo"><span class="mk">◆</span><span>${s.text}</span></div>`
      )).join('');
    }
    const expandBar = document.getElementById('pp-self-expand-bar');
    if (expandBar) {
      const canExpand = state.devMode || (state.story?.stage || 0) >= 4;
      expandBar.classList.toggle('hidden', !canExpand || state.currentZone !== 'planet');
      const cafeBtn = document.getElementById('pp-btn-open-cafe-here');
      if (cafeBtn) {
        cafeBtn.classList.toggle('hidden', Boolean(state.story?.builtCafe || state.devMode) || !state.story?.builtShop);
      }
    }
  }

  let selectedJournalQuestId = null;
  function openPetitJournal() {
    closeAllExclusiveDrawers?.('journal');
    journalOpen = true;
    setFieldHUDVisible(false);
    const { activeQuest } = getCurrentStoryQuests();
    selectedJournalQuestId = activeQuest?.id || 'sq_0';
    renderPetitJournal();
    document.getElementById('pp-petit-journal-modal')?.classList.remove('hidden');
  }

  function closePetitJournal() {
    journalOpen = false;
    document.getElementById('pp-petit-journal-modal')?.classList.add('hidden');
    setFieldHUDVisible(true);
  }

  function renderPetitJournal() {
    const { storyQuests, dailyQuests } = getCurrentStoryQuests();
    const tab = state.story.activeJournalTab || 'story';
    document.querySelectorAll('.pp-pj-tab').forEach((b) => b.classList.toggle('active', b.dataset.jtab === tab));

    const list = tab === 'daily' ? dailyQuests : storyQuests;
    const chapPill = document.getElementById('pp-pj-chapter-pill');
    if (chapPill) {
      chapPill.innerHTML = tab === 'daily'
        ? `${render3DUIIcon('sun_amber', 17)}<span>매일 생활 임무 ▼</span>`
        : `${render3DUIIcon('npc_mungchi', 17)}<span>수족관 돔 개척 일지 ▼</span>`;
    }

    const sel = list.find((q) => q.id === selectedJournalQuestId) || list.find((q) => !q.done) || list[0];
    selectedJournalQuestId = sel?.id;

    const cardsEl = document.getElementById('pp-pj-cards');
    if (cardsEl && sel) {
      cardsEl.innerHTML = list.map((q) => `
        <button type="button" class="pp-pj-card ${q.id === sel.id ? 'active' : ''} ${q.done ? 'done' : ''}" data-qid="${q.id}">
          <div class="c-top">
            <span class="c-title">${q.title}</span>
            <span class="c-dot">${q.done ? '✔' : render3DUIIcon('compass', 15)}</span>
          </div>
          <div class="c-loc">◆ ${q.location}</div>
        </button>
      `).join('');
      cardsEl.querySelectorAll('.pp-pj-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedJournalQuestId = btn.dataset.qid;
          renderPetitJournal();
        });
      });
    }

    if (sel) {
      const tEl = document.getElementById('pp-pj-d-title');
      const lEl = document.getElementById('pp-pj-d-loc');
      const sEl = document.getElementById('pp-pj-d-steps');
      const sumEl = document.getElementById('pp-pj-d-summary');
      const trkBtn = document.getElementById('pp-pj-track-btn');
      if (tEl) tEl.textContent = sel.title;
      if (lEl) lEl.textContent = `◆ ${sel.location}`;
      if (sEl) {
        sEl.innerHTML = sel.steps.map((st) => `
          <div class="pp-pj-check-row ${st.done ? 'done' : ''}">
            <span class="chk">${st.done ? '✔' : '◆'}</span>
            <span>${st.text}</span>
          </div>
        `).join('');
      }
      if (sumEl) sumEl.textContent = sel.summary;
      if (trkBtn) {
        const walking = farmGardenNav?.isAutoWalking?.();
        trkBtn.innerHTML = walking
          ? `${render3DUIIcon('compass', 18)}<span>자동 이동 멈추기</span>`
          : `${render3DUIIcon('compass', 18)}<span>목표 지점 자동 이동</span>`;
        trkBtn.onclick = () => {
          if (farmGardenNav?.isAutoWalking?.()) {
            farmGardenNav.cancelAutoWalk(false);
          } else {
            const tgt = sel.targetFn?.();
            if (tgt) {
              closePetitJournal();
              farmGardenNav?.startAutoWalkTo(tgt.x, tgt.z, tgt.label || sel.title, 2.2);
            }
          }
        };
      }
    }
  }

  // ==================== STEP 1 & STEP 3: 테라코타 ➔ 비비드 에메랄드 초원 동심원 확장 동기화 ====================
  function syncOchreGroundUniform() {
    const prefs = getPlanetRefs?.();
    if (!prefs?.waterUniforms?.uOchreRatio) return;
    if (state.devMode) {
      prefs.waterUniforms.uOchreRatio.value = 0.0;
      return;
    }
    const stg = state.story?.stage || 0;
    // stage 0 (씨앗 심기 전): 1.0 (100% 황금 시나몬·테라코타 빈 돔!) ➔ 단계마다 중앙(0,0)부터 에메랄드 초원이 동심원 확산!
    const targetOchre = !state.story?.seedPlanted
      ? 1.0
      : stg <= 1
        ? 0.80
        : stg === 2
          ? 0.56
          : stg === 3
            ? 0.30
            : stg === 4
              ? 0.12
              : 0.0;
    prefs.waterUniforms.uOchreRatio.value = targetOchre;
  }

  // ==================== STEP 3.1: 텅 빈 수족관 테라리움 돔 초기 스폰 규칙 ====================
  function rebuildStoryWorld() {
    ensureStoryState();
    const wg = getWorldGroup?.();
    if (!wg) return;

    while (storyWorldGroup.children.length) {
      const ch = storyWorldGroup.children[0];
      storyWorldGroup.remove(ch);
      disposeObject3DTree(ch);
    }
    livingNPCs.length = 0;
    yellowVanMesh = null;
    centerAltarMesh = null;
    airlockGateMesh = null;
    cutsceneSeedMesh = null;
    cutsceneConstructMesh = null;
    cutsceneWhaleMesh = null;

    if (state.currentZone !== 'planet') {
      refreshFloatingQuestTracker();
      return;
    }
    if (!wg.children.includes(storyWorldGroup)) {
      wg.add(storyWorldGroup);
    }

    syncOchreGroundUniform();

    // ① 중앙 둥근 화단 / 성소 테두리 링 1개 (0, 0) — 세계수 식재 후에는 낮은 성소 링으로 변신해 세계수를 가리지 않음!
    const hasSeedNow = Boolean(state.devMode || state.story?.seedPlanted || (state.worldTree?.level || 0) >= 1);
    centerAltarMesh = buildCenterOchreAltarMesh(hasSeedNow);
    centerAltarMesh.position.set(0, getTerrainHeightWorld(0, 0), 0);
    storyWorldGroup.add(centerAltarMesh);

    // ② 주인공을 태우고 온 노란 치비 잠수 버스 1대 (bus_submarine_chibi.glb)
    yellowVanMesh = buildYellowAquaVanMesh();
    yellowVanMesh.position.set(9.2, getTerrainHeightWorld(9.2, 3.4), 3.4);
    yellowVanMesh.rotation.y = -0.72;
    storyWorldGroup.add(yellowVanMesh);

    // ③ 해달 대장 '뭉치'와 개척 도우미 친구들('해리', '도리') 스폰 (불필요한 가건물·캠핑 텐트·키오스크 0개!)
    for (const sp of LIVING_NPC_SPECS) {
      const m = buildLivingNPCMesh(sp);
      const y = getTerrainHeightWorld(sp.homeX, sp.homeZ);
      m.position.set(sp.homeX, y, sp.homeZ);
      storyWorldGroup.add(m);
      livingNPCs.push({
        ...sp,
        mesh: m,
        x: sp.homeX,
        z: sp.homeZ,
        yaw: Math.atan2(player.pos.x - sp.homeX, player.pos.z - sp.homeZ),
        wpIndex: 1 % sp.waypoints.length,
        mode: 'move',
        modeTimer: 1.6 + Math.random() * 1.8,
        animPhase: Math.random() * 6.28
      });
    }

    // ④ 제4장(또는 체험 ON) 해금 시 남쪽 크리스탈 돔 테두리(0, 57.15)에 『에어락 해치 게이트(bldg_kawaii_airlock_gate.glb)』 배치!
    if (state.devMode || state.story.builtAirlock || (state.oxygenMaskTier || 0) >= 1) {
      airlockGateMesh = buildSouthAirlockGateMesh();
      airlockGateMesh.position.set(
        AIRLOCK_GATE_POS.x,
        getTerrainHeightWorld(AIRLOCK_GATE_POS.x, AIRLOCK_GATE_POS.z),
        AIRLOCK_GATE_POS.z
      );
      airlockGateMesh.rotation.y = 0;
      storyWorldGroup.add(airlockGateMesh);
    }

    const av = getWorldAvatarMesh?.();
    if (av) attachDitheredXRaySilhouette(av);

    refreshFloatingQuestTracker();
  }

  function getStorySolidMeshes() {
    const out = [];
    if (state.currentZone !== 'planet') return out;
    if (yellowVanMesh) out.push(yellowVanMesh);
    return out;
  }

  // ==================== 대화창 · 우측 다크 캡슐 선택지 ====================
  function openStoryDialogue(npcObj, speaker, lines, choices = null, onDone = null) {
    dialogueState.active = true;
    dialogueState.npc = npcObj;
    dialogueState.speaker = speaker;
    dialogueState.lines = Array.isArray(lines) ? lines : [String(lines)];
    dialogueState.lineIdx = 0;
    dialogueState.choices = choices;
    dialogueState.onDone = onDone;

    if (npcObj) {
      npcObj.mode = 'chatting';
      smartCam.lockNpcForDialogue(npcObj, player.pos);
      // 1인칭 단독 아이컨택 규칙: 대화 중 주인공 아바타 및 비화자 NPC 전원 숨김!
      const av = getWorldAvatarMesh?.();
      if (av) av.visible = false;
      for (const other of livingNPCs) {
        if (other?.mesh && other !== npcObj) other.mesh.visible = false;
      }
      for (const other of (getNpcEntities?.() || [])) {
        if (other?.mesh) other.mesh.visible = false;
      }
    }
    window.__aquariaUIMode?.setDialogue?.(true);
    setFieldHUDVisible(false);
    document.getElementById('pp-npc-talk-capsule')?.classList.add('hidden');
    document.getElementById('pp-story-dialog-root')?.classList.remove('hidden');
    renderDialogueStep();
  }

  function renderDialogueStep() {
    const spEl = document.getElementById('pp-sd-speaker');
    const txEl = document.getElementById('pp-sd-text');
    const hintEl = document.getElementById('pp-sd-next-hint');
    const chCol = document.getElementById('pp-story-choices-col');
    if (spEl) spEl.textContent = dialogueState.speaker;
    if (txEl) txEl.textContent = dialogueState.lines[dialogueState.lineIdx] || '';

    const isLast = dialogueState.lineIdx >= dialogueState.lines.length - 1;
    if (isLast && dialogueState.choices && dialogueState.choices.length > 0 && chCol) {
      hintEl?.classList.add('hidden');
      chCol.classList.remove('hidden');
      chCol.innerHTML = dialogueState.choices.map((c, idx) => `
        <button type="button" class="pp-sd-choice-btn" data-cidx="${idx}">${c.label}</button>
      `).join('');
      chCol.querySelectorAll('.pp-sd-choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = dialogueState.choices[Number(btn.dataset.cidx)];
          dialogueState.choices = null;
          chCol.classList.add('hidden');
          if (picked?.reply) {
            dialogueState.lines = [picked.reply];
            dialogueState.lineIdx = 0;
            const prevOnDone = dialogueState.onDone;
            dialogueState.onDone = () => {
              picked.onSelect?.();
              prevOnDone?.();
            };
            renderDialogueStep();
          } else {
            closeStoryDialogue(true);
            picked?.onSelect?.();
          }
        });
      });
    } else {
      chCol?.classList.add('hidden');
      hintEl?.classList.remove('hidden');
    }
  }

  function advanceDialogueLine() {
    if (!dialogueState.active) return;
    if (dialogueState.lineIdx < dialogueState.lines.length - 1) {
      dialogueState.lineIdx++;
      renderDialogueStep();
    } else {
      closeStoryDialogue(true);
    }
  }

  function closeStoryDialogue(runCallback = true) {
    const npc = dialogueState.npc;
    const cb = dialogueState.onDone;
    dialogueState.active = false;
    dialogueState.npc = null;
    dialogueState.choices = null;
    dialogueState.onDone = null;
    smartCam.releaseDialogueCamera();
    if (npc) {
      npc.mode = 'move';
      npc.modeTimer = 2.0;
    }
    const av = getWorldAvatarMesh?.();
    if (av && !storyCutscene.active) av.visible = true;
    window.__aquariaSaga?.applyPopulationGatekeeperVisibility?.();
    document.getElementById('pp-story-dialog-root')?.classList.add('hidden');
    document.getElementById('pp-story-choices-col')?.classList.add('hidden');
    window.__aquariaUIMode?.setDialogue?.(false);
    if (!storyCutscene.active) setFieldHUDVisible(true);
    if (runCallback && typeof cb === 'function') cb();
  }

  // 오프닝 착륙 직후 해달 대장 '뭉치'가 주인공 앞으로 다가와 반갑게 첫인사!
  function greetPlayerWithMungchiRightAfterLanding() {
    const mungchi = livingNPCs.find((n) => n.id === 'mungchi');
    if (!mungchi) {
      showFingerWalkGuide();
      return;
    }
    mungchi.x = player.pos.x + 1.35;
    mungchi.z = player.pos.z - 1.45;
    mungchi.yaw = Math.atan2(player.pos.x - mungchi.x, player.pos.z - mungchi.z);
    mungchi.mesh.position.set(mungchi.x, getTerrainHeightWorld(mungchi.x, mungchi.z), mungchi.z);
    mungchi.mesh.rotation.y = mungchi.yaw;
    player.facingYaw = Math.atan2(mungchi.x - player.pos.x, mungchi.z - player.pos.z);

    if (!state.story.seedPlanted) {
      startLivingNpcConversation(mungchi);
    } else {
      showFingerWalkGuide();
    }
  }

  // ==================== STEP 3.2 & STEP 7: 해달 대장 '뭉치' · 토끼 '해리' · 레서판다 '도리' 대화 분기 ====================
  function startLivingNpcConversation(npc) {
    hideFingerWalkGuide();
    onCheckHungryEmergencyFood?.(npc?.name || '뭉치 대장');
    const st = state.story;

    if (npc.id === 'dori') {
      st.talkedDori = true;
      saveState();
      refreshFloatingQuestTracker();

      if (st.stage === 2 && (st.harvestedFruitCount || 0) >= 2 && !st.builtHouse) {
        openStoryDialogue(
          npc,
          '🦊 목수 도리',
          [
            '와아! 달콤한 별 열매를 벌써 두 개나 따 왔구나!',
            '기다리고 있었어! 지금 바로 뭉치 대장님, 해리랑 힘을 합쳐 폭신폭신 「소라 캔디 하우스」를 지어 줄게!'
          ],
          null,
          () => startHouseConstructionSequence()
        );
        return;
      }

      openStoryDialogue(
        npc,
        '🦊 목수 도리',
        [
          '총총총! 반가워! 나는 안전모 쓰고 귀여운 건물을 뚝딱뚝딱 짓는 레서판다 목수 도리야!',
          '과일도 따고 농사도 지으면서 재료가 모이면, 소라 캔디 하우스부터 보물 상점, 딸기 노천카페까지 멋지게 지어 줄게!'
        ],
        [
          { label: '도리의 망치 가방이 정말 멋지다!', reply: '헤헤, 고마워! 새 건물이 완공될 때마다 다 같이 활짝 웃으며 기념사진도 꼭 찍자!' },
          { label: '수족관 유리벽이 반짝반짝 너무 예뻐!', reply: '맞아! 저 유리벽 너머에 혹등고래랑 만타가오리가 헤엄치는 거 봤지? 나중에 에어락 문도 만들어 줄게!' }
        ]
      );
      return;
    }

    if (npc.id === 'haeri') {
      st.talkedHaeri = true;
      saveState();
      refreshFloatingQuestTracker();

      if (st.stage === 2 && !st.treeDemoSeen) {
        openStoryDialogue(
          npc,
          '🐰 바다 토끼 해리',
          [
            '폴짝폴짝! 우와, 텅 비어 있던 수족관 바닥에 에메랄드 잔디랑 젤리 과일나무가 자라났어!',
            '내가 먼저 과일나무로 달려가서 두 손으로 톡톡 흔들어 열매 따는 시범을 보여줄게! 잘 봐봐!'
          ],
          null,
          () => startHaeriTreeShakeDemoCutscene()
        );
        return;
      }

      openStoryDialogue(
        npc,
        '🐰 바다 토끼 해리',
        [
          '안녕안녕! 나는 달리기랑 사진 찍기를 세상에서 제일 좋아하는 바다 토끼 해리야!',
          '언제든 화면 아래 [📷 사진기]나 오른쪽 위 [🖼️ 앨범]을 누르면 우리가 달려가서 반달 눈웃음(^ ▽ ^)으로 포즈를 잡아 줄게!'
        ],
        [
          { label: '해리랑 얼른 브이 포즈로 사진 찍고 싶어!', reply: '야호! 약속이야! 멋진 순간마다 폴라로이드 사진으로 남겨서 추억 앨범을 가득 채우자!' },
          { label: '다음엔 무엇을 하면 좋을까?', reply: '우리 개척단 대장님인 해달 뭉치에게 말을 걸어 봐! 재미있는 다음 이야기를 알려줄 거야!' }
        ]
      );
      return;
    }

    // 🦦 해달 대장 '뭉치' (전 챕터 메인 스토리 리드 + 배고픔 소프트락 방지 비상 주먹밥 선물!)
    ctx.onCheckHungryEmergencyFood?.('해달 대장 뭉치');
    st.talkedMungchi = true;
    saveState();
    refreshFloatingQuestTracker();

    // [제1장] 텅 빈 수족관 돔 도착 ➔ 하트 보석 씨앗 합동 심기 (18초 4컷 애니메이션!)
    if (st.stage === 0 && !st.seedPlanted) {
      openStoryDialogue(
        npc,
        '🦦 해달 대장 뭉치',
        [
          '푸하하, 먼 바닷길 오느라 고생 많았어요! 나는 수족관 개척단의 해달 대장 「뭉치」랍니다!',
          '주변을 둘러봐요! 거대한 크리스탈 유리 돔 밖에는 고래들이 헤엄치고, 안쪽은 아직 아무것도 없는 황금빛 빈 땅이죠.',
          '자, 내 조개 가방 속에 아껴 둔 전설의 「하트 보석 씨앗」을 줄게요. 어떤 수족관 마을을 만들어 보고 싶나요?'
        ],
        [
          {
            label: '보석처럼 반짝이고 꽃과 나무가 가득한 마을!',
            reply: '오호, 상상만 해도 가슴이 벅차오르네요! 그럼 해리, 도리도 모두 모여서 중앙 화단에 첫 보석 씨앗을 함께 심어 볼까요?'
          },
          {
            label: '친구들과 매일 웃으며 사진 찍는 따뜻한 마을!',
            reply: '정말 다정한 꿈이에요! 첫 씨앗이 싹을 틔우면 다 같이 첫 기념사진부터 찰칵 찍기로 해요!'
          }
        ],
        () => startGroupSeedPlantingCutscene()
      );
      return;
    }

    // [제1장-2] 씨앗은 심었지만 아직 첫 물을 주지 않은 경우
    if (st.stage === 1 && !st.wateredSprout) {
      openStoryDialogue(
        npc,
        '🦦 해달 대장 뭉치',
        [
          '중앙 화단에서 귀여운 보석 새싹이 반짝이고 있어요!',
          '내가 선물한 「소라 물뿌리개」를 들고 화단 앞에서 시원한 생명수를 듬뿍 부어 주세요!'
        ]
      );
      return;
    }

    // [제2장] 나무 흔들기 시범 안내 또는 열매 2개 수확 후 소라 캔디 하우스 완공!
    if (st.stage === 2) {
      if (!st.treeDemoSeen) {
        openStoryDialogue(
          npc,
          '🦦 해달 대장 뭉치',
          [
            '우와! 에메랄드빛 초원과 말랑말랑 젤리 과일나무 3그루가 솟아났어요!',
            '토끼 해리가 나무 흔드는 법을 보여주고 싶어 하니, 먼저 해리에게 말을 걸어 볼까요?'
          ]
        );
        return;
      }
      if ((st.harvestedFruitCount || 0) >= 2 && !st.builtHouse) {
        openStoryDialogue(
          npc,
          '🦦 해달 대장 뭉치',
          [
            '오호! 달콤한 별 열매를 두 개나 모아 왔군요!',
            '그럼 우리 개척단이 준비한 첫 선물로, 푹 쉴 수 있는 「소라 캔디 하우스」를 지금 바로 지어 볼까요?'
          ],
          [
            { label: '응! 다 같이 소라 캔디 하우스를 지어 보자!', reply: '좋아요! 도리야, 해리야! 망치 들고 모여라——!' }
          ],
          () => startHouseConstructionSequence()
        );
        return;
      }
    }

    // [제3장] 폭신한 밭고랑 농사 시범 (15초 애니메이션!)
    if (st.stage === 3 && !st.farmDemoSeen) {
      openStoryDialogue(
        npc,
        '🦦 해달 대장 뭉치',
        [
          '소라 캔디 하우스가 생기니 벌써 아늑한 마을 같지 않나요?',
          '이번에는 서쪽 온실 어항의 유리문을 지나 폭신하고 비옥한 「온실 흙고랑」을 일구어 볼 차례예요!',
          '내가 조개 모종삽과 씨앗 주머니도 선물로 줄 테니, 먼저 밭 가꾸는 시범을 천천히 구경해 보세요!'
        ],
        null,
        () => startMungchiFarmDemoCutscene()
      );
      return;
    }

    // [제4장] 버블 산소 헬멧 & 남쪽 에어락 해치 게이트 완공 (돔 밖 진짜 심해 산호초 낚시 해금!)
    if (st.stage === 4 && !st.builtAirlock) {
      openStoryDialogue(
        npc,
        '🦦 해달 대장 뭉치',
        [
          '농사까지 척척 해내다니, 이제 어엿한 수족관 마을의 주인공이에요!',
          '드디어 저 투명한 크리스탈 유리벽 바깥, 진짜 깊은 바닷속으로 나들이를 떠날 준비가 되었답니다!',
          '고양이 귀 모양 「버블 산소 헬멧」과 바다 낚싯대를 선물하고, 남쪽 유리벽에 「에어락 해치 게이트」를 열어 줄까요?'
        ],
        [
          {
            label: '신난다! 산소 헬멧 쓰고 돔 밖 바닷속으로 나가자!',
            reply: '푸하하! 남쪽 에어락 문을 통과하면 자동으로 귀여운 산소 헬멧이 씌워진답니다. 자, 에어락 게이트 공사 시작!'
          }
        ],
        () => startAirlockConstructionSequence()
      );
      return;
    }

    // [제5장] 보물 상점 / 딸기 노천카페 오픈 제안
    if (st.stage >= 4 && st.builtAirlock && !st.builtShop) {
      openStoryDialogue(
        npc,
        '🦦 해달 대장 뭉치',
        [
          '돔 밖 심해 산호초에서 헤엄치는 열대어들은 잘 만나 보았나요?',
          '마을이 점점 활기를 띠어서 이제 반짝이는 「해달 보물 상점」도 열 수 있어요! 지금 바로 지어 볼까요?'
        ],
        [
          { label: '좋아! 해달 보물 상점을 오픈하자!', reply: '야호! 도리랑 해리와 함께 보석 지붕 상점을 뚝딱 세워 볼게요!' },
          { label: '조금 더 돔 밖 바다에서 낚시하고 올게!', reply: '그러세요! 남쪽 에어락 밖 심해 산호초에서 멋진 대물을 낚으면 언제든 자랑해 주세요!' }
        ],
        null
      );
      return;
    }

    openStoryDialogue(
      npc,
      '🦦 해달 대장 뭉치',
      [
        '처음엔 아무것도 없던 황금빛 빈 수족관 돔이었는데, 우리 손으로 이렇게 영롱한 바다 마을을 일구어 냈어요!',
        '언제든 [📷 사진기]나 [🖼️ 앨범]을 눌러 해리·도리·나와 함께 활짝 웃는 추억 사진을 남겨 보세요!'
      ],
      [
        {
          label: '뭉치 대장님, 지금 다 같이 기념사진 찍자!',
          reply: '푸하하, 좋지요! 하나, 둘, 셋 하면 반달 눈웃음(^ ▽ ^)으로 찍는 거예요!',
          onSelect: () => triggerPhotoOffer('뭉치 대장님·해리·도리와 행복한 일상 한 컷!', '크리스탈 수족관 광장')
        },
        {
          label: '오늘도 평화로운 바다 마을이네!',
          reply: '맞아요! 산호 세계수도 무럭무럭 키우고, 돔 밖 심해 산호초로 산소 헬멧 나들이도 자주 다녀오세요!'
        }
      ]
    );
  }

  // ==================== STEP 4: 3~4배 확장 장편 멀티 컷 3D 시네마틱 컷신 엔진 (13초 ~ 26초 + 우상단 [건너뛰기 ⏭]) ====================
  function beginStoryCutscene(kind, duration, onComplete, extra = null) {
    closeAllExclusiveDrawers?.('cutscene');
    storyCutscene.active = true;
    storyCutscene.kind = kind;
    storyCutscene.elapsed = 0;
    storyCutscene.duration = duration;
    storyCutscene.lastCutIdx = -1;
    storyCutscene.savedYaw = camRig.targetYaw;
    storyCutscene.savedPitch = camRig.targetPitchDeg;
    storyCutscene.savedDist = camRig.targetDist;
    storyCutscene.onComplete = onComplete;
    storyCutscene.extra = extra;
    window.__aquariaUIMode?.setCutscene?.(true);
    setFieldHUDVisible(false);
    document.getElementById('pp-story-cs-skip')?.classList.remove('hidden');
    let gSkip = document.getElementById('global-cutscene-skip-btn');
    if (gSkip) {
      gSkip.classList.remove('hidden');
      gSkip.onclick = () => finishActiveStoryCutscene();
    }
  }

  function finishActiveStoryCutscene() {
    if (!storyCutscene.active) return;
    const kind = storyCutscene.kind;
    const cb = storyCutscene.onComplete;
    storyCutscene.active = false;
    storyCutscene.kind = null;
    storyCutscene.onComplete = null;
    storyCutscene.lastCutIdx = -1;
    try {
      document.getElementById('pp-story-cs-skip')?.classList.add('hidden');
      document.getElementById('global-cutscene-skip-btn')?.classList.add('hidden');
      document.getElementById('pp-story-dialog-root')?.classList.add('hidden');

      if (cutsceneSeedMesh) {
        storyWorldGroup.remove(cutsceneSeedMesh);
        cutsceneSeedMesh = null;
      }
      if (cutsceneConstructMesh) {
        storyWorldGroup.remove(cutsceneConstructMesh);
        cutsceneConstructMesh = null;
      }
      if (cutsceneWhaleMesh) {
        storyWorldGroup.remove(cutsceneWhaleMesh);
        cutsceneWhaleMesh = null;
      }
      if (cutsceneLandingFlashMesh) {
        storyWorldGroup.remove(cutsceneLandingFlashMesh);
        cutsceneLandingFlashMesh = null;
      }
      if (cutsceneFishSwarmMesh) {
        storyWorldGroup.remove(cutsceneFishSwarmMesh);
        disposeObject3DTree(cutsceneFishSwarmMesh);
        cutsceneFishSwarmMesh = null;
      }

      const mungchi = livingNPCs.find((n) => n.id === 'mungchi');
      if (mungchi?.mesh?.userData?.seedHeldMesh) {
        mungchi.mesh.userData.seedHeldMesh.visible = false;
      }

      if (yellowVanMesh && kind === 'opening_van') {
        yellowVanMesh.position.set(9.2, getTerrainHeightWorld(9.2, 3.4), 3.4);
        yellowVanMesh.rotation.set(0, -0.72, 0);
      }

      const av = getWorldAvatarMesh?.();
      if (av) {
        av.visible = true;
        av.rotation.z = 0;
      }

      for (const n of livingNPCs) {
        if (n.mode === 'cutscene') {
          n.mode = 'move';
          n.mesh.rotation.z = 0;
        }
      }

      camRig.targetYaw = storyCutscene.savedYaw;
      camRig.targetPitchDeg = storyCutscene.savedPitch;
      camRig.targetDist = storyCutscene.savedDist;
    } finally {
      window.__aquariaUIMode?.setCutscene?.(false);
      setFieldHUDVisible(true);
    }
    if (typeof cb === 'function') cb();
  }

  function showInlineCutsceneSubtitle(speaker, text) {
    const root = document.getElementById('pp-story-dialog-root');
    const spEl = document.getElementById('pp-sd-speaker');
    const txEl = document.getElementById('pp-sd-text');
    const chCol = document.getElementById('pp-story-choices-col');
    const hintEl = document.getElementById('pp-sd-next-hint');
    if (spEl) spEl.textContent = speaker;
    if (txEl) txEl.textContent = text;
    chCol?.classList.add('hidden');
    hintEl?.classList.add('hidden');
    root?.classList.remove('hidden');
  }

  // ① [26초 5컷 장편 오프닝] 노란 잠수 버스 심해 여정 & 거대 크리스탈 수족관 돔 진입 컷신!
  function playOpeningIfNeeded() {
    ensureStoryState();
    if (state.story.openingSeen || state.devMode || state.currentZone !== 'planet') return;
    window.__aquariaUIMode?.setCutscene?.(true);
    setFieldHUDVisible(false);
    document.getElementById('pp-opening-prologue')?.classList.remove('hidden');
  }

  function startOpeningVanDriveCutscene() {
    state.story.openingSeen = true;
    saveState();

    // STEP 1.2 (v58): 300마리 알록달록한 3D 열대어 떼(THREE.InstancedMesh) 거대 이중 원형 볼텍스 링 & 나선형 리본 에스코트!
    const SWARM_COUNT = 300;
    const fishGeo = new T.ConeGeometry(0.16, 0.56, 6);
    fishGeo.rotateX(Math.PI * 0.5);
    const fishMat = new T.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.25, metalness: 0.15, emissive: '#38BDF8', emissiveIntensity: 0.22 });
    cutsceneFishSwarmMesh = new T.InstancedMesh(fishGeo, fishMat, SWARM_COUNT);
    const palette = ['#FFD166', '#00F5D4', '#FF758F', '#48CAE4', '#A8F9FF', '#FFB703'];
    const cTmp = new T.Color();
    for (let i = 0; i < SWARM_COUNT; i++) {
      cTmp.set(palette[i % palette.length]);
      cutsceneFishSwarmMesh.setColorAt(i, cTmp);
    }
    if (cutsceneFishSwarmMesh.instanceColor) cutsceneFishSwarmMesh.instanceColor.needsUpdate = true;
    storyWorldGroup.add(cutsceneFishSwarmMesh);

    const glbW = instantiateGLB('fish_whale_chibi', 0.85);
    if (glbW) {
      cutsceneWhaleMesh = glbW.wrapper;
      storyWorldGroup.add(cutsceneWhaleMesh);
    }

    const av = getWorldAvatarMesh?.();
    if (av) av.visible = false;

    beginStoryCutscene('opening_van', 26.0, () => {
      player.pos.set(5.4, getTerrainHeightWorld(5.4, 3.8), 3.8);
      player.facingYaw = -Math.PI * 0.45;
      showCloudChapterBanner('🔓', '시즌 1-1화 · 폐업 어항과 깨알 계약서!');
      refreshFloatingQuestTracker();
      if (window.__aquariaSaga && !state.saga?.prologueContractSigned) {
        setTimeout(() => window.__aquariaSaga.triggerPrologueMungchiContractSequence(), 320);
      } else {
        setTimeout(() => greetPlayerWithMungchiRightAfterLanding(), 350);
      }
    });
  }

  // ② [18초 4컷 장편 합동 연출] 뭉치 보석 씨앗 클로즈업 ➔ 무릎 꿇고 흙 파기 ➔ 무지개 물줄기 & 3중 마법진 ➔ 1단계 새싹 탄생 & 단체 환호 + 기념 촬영 제안!
  function startGroupSeedPlantingCutscene() {
    // STEP 7.1 (v43): CutsceneStageBlocker — 주인공과 뭉치 대장 간격을 1.84m 옆으로 벌려 나란히 배치 (서로 가림 0%!)
    const ringPos = [
      { id: 'mungchi', x: -0.92, z: 1.45 },
      { id: 'haeri', x: 2.35, z: 0.85 },
      { id: 'dori', x: -2.25, z: 0.65 }
    ];
    for (const rp of ringPos) {
      const npc = livingNPCs.find((n) => n.id === rp.id);
      if (npc) {
        npc.mode = 'cutscene';
        npc.x = rp.x;
        npc.z = rp.z;
        npc.yaw = Math.atan2(0.35 - rp.x, 3.2 - rp.z);
        npc.mesh.position.set(rp.x, getTerrainHeightWorld(rp.x, rp.z), rp.z);
        npc.mesh.rotation.y = npc.yaw;
      }
    }

    const mungchi = livingNPCs.find((n) => n.id === 'mungchi');
    if (mungchi?.mesh?.userData?.seedHeldMesh) {
      mungchi.mesh.userData.seedHeldMesh.visible = true;
    }

    player.pos.set(0.92, getTerrainHeightWorld(0.92, 1.45), 1.45);
    player.facingYaw = -0.35;

    cutsceneSeedMesh = buildGlowingAquaSeedMesh();
    cutsceneSeedMesh.position.set(0, getTerrainHeightWorld(0, 0) + 1.45, 0);
    cutsceneSeedMesh.visible = false;
    storyWorldGroup.add(cutsceneSeedMesh);

    beginStoryCutscene('seed_plant_group', 18.0, () => {
      state.story.seedPlanted = true;
      state.worldTree = state.worldTree || {
        level: 1,
        exp: 0,
        waterCount: 0,
        composite: { water: 0, crop: 0, plank_gem: 0, fish: 0 },
        dna: { forest: 0, sea: 0, mineral: 0, blossom: 0 }
      };
      state.worldTree.level = Math.max(1, state.worldTree.level || 1);

      // 첫 생명 씨앗 식재 보상으로 소라 물뿌리개 & 정제된 생명수 즉시 지급!
      if (typeof unlockStoryTools === 'function') unlockStoryTools(['watering']);
      addInventoryItem('pure_water', 3);
      state.wateringCanCharges = 5;

      advanceStoryStage(1, '🌱 하트 보석 씨앗에서 첫 새싹이 돋아났어요! 화단 앞에서 시원한 물을 주세요!');
      spawnShockwaveRing(new T.Vector3(0, getTerrainHeightWorld(0, 0), 0), '#16C79A', 0.4, 7.5, 1.2, 0.12);
      spawnBurst(new T.Vector3(0, getTerrainHeightWorld(0, 0) + 0.8, 0), '#FFD166', 32);
      rebuildWorld();

      // STEP 5 & STEP 7: 제1장 첫 씨앗 식재 직후 첫 기념사진 제안!
      triggerPhotoOffer('제1장: 뭉치 대장님과 첫 보석 씨앗을 심은 날!', '중앙 보석 새싹 화단', { x: 0, z: 0 });
    });
  }

  // ③ [13초 3컷 튜토리얼 시범] 해리가 과일나무로 달려가 흔들어 별 열매를 떨어뜨리는 시범!
  function startHaeriTreeShakeDemoCutscene() {
    const trees = getTreeEntities?.() || [];
    const targetTree = trees[0] || { x: -8.5, z: -4.5, baseY: getTerrainHeightWorld(-8.5, -4.5) };
    const haeri = livingNPCs.find((n) => n.id === 'haeri');
    if (haeri) haeri.mode = 'cutscene';

    beginStoryCutscene('haeri_tree_demo', 13.0, () => {
      state.story.treeDemoSeen = true;
      saveState();
      refreshFloatingQuestTracker();
      showToast('🌳 이제 젤리 과일나무 앞에서 열매를 2개 수확해 보세요!');
    }, { tree: targetTree });
  }

  // ④ [15초 3컷 건축 완공 시네마틱] 도리·해리·뭉치가 달려와 흙먼지 & 망치질 ➔ 건물이 바닥에서 지붕까지 젤리 바운스로 솟아오름 ➔ 꽃가루 축포!
  function startBuildingConstructCutscene({ glbKey, targetX, targetZ, rotY = 0, buildingTitle, speakerLine, onBuilt }) {
    for (const n of livingNPCs) n.mode = 'cutscene';
    const glb = instantiateGLB(glbKey, 1.0);
    if (glb) {
      cutsceneConstructMesh = glb.wrapper;
      cutsceneConstructMesh.position.set(targetX, getTerrainHeightWorld(targetX, targetZ), targetZ);
      cutsceneConstructMesh.rotation.y = rotY;
      cutsceneConstructMesh.scale.set(0.01, 0.01, 0.01);
      storyWorldGroup.add(cutsceneConstructMesh);
    }

    beginStoryCutscene('building_construct', 15.0, () => {
      if (typeof onBuilt === 'function') onBuilt();
    }, { targetX, targetZ, buildingTitle, speakerLine });
  }

  function startHouseConstructionSequence() {
    if (state.story.builtHouse) return;
    const hx = -20.0;
    const hz = -12.0;
    startBuildingConstructCutscene({
      glbKey: 'bldg_kawaii_house',
      targetX: hx,
      targetZ: hz,
      rotY: 0.22,
      buildingTitle: '소라 캔디 하우스',
      speakerLine: '뚝딱뚝딱! 도리와 친구들이 진주 창문이 달린 폭신폭신 「소라 캔디 하우스」를 짓고 있어요!',
      onBuilt: () => {
        state.story.builtHouse = true;
        state.cottageBuild = { ...(state.cottageBuild || {}), stage: 4, progress: 100, upgraded: true };
        state.builtNewCottage = true;
        advanceStoryStage(3, '🐚 소라 캔디 하우스 완공! 이제 뭉치 대장님께 폭신한 텃밭 농사를 배워 보세요!');
        rebuildWorld();
        triggerPhotoOffer('제2장: 폭신폭신 소라 캔디 하우스 집들이 기념!', '소라 캔디 하우스 앞', { x: hx, z: hz });
      }
    });
  }

  // ⑤ [15초 3컷 3D 밭고랑 농사 시범] 뭉치 대장이 3D 밭고랑을 파고 씨앗 뿌리고 물주는 시범!
  function startMungchiFarmDemoCutscene() {
    // 3D 농장 패드(farm_ridge_kawaii_plot.glb)와 농사 도구들을 먼저 활성화해 화면에 실제로 보이도록 함!
    state.story.farmDemoSeen = true;
    if (typeof unlockStoryTools === 'function') {
      unlockStoryTools(['shovel', 'seed_bag', 'watering', 'axe', 'pickaxe', 'hammer']);
    }
    rebuildWorld();

    const mungchi = livingNPCs.find((n) => n.id === 'mungchi');
    if (mungchi) mungchi.mode = 'cutscene';

    beginStoryCutscene('mungchi_farm_demo', 15.0, () => {
      saveState();
      refreshFloatingQuestTracker();
      showToast('🌾 조개 모종삽과 씨앗 주머니 해금! 서쪽 유리문을 지나 온실 어항에서 작물을 2번 수확해 보세요!');
    }, { x: -84.0, z: -6.0 });
  }

  // ⑥ [15초 에어락 해치 게이트 완공 & 고양이 귀 버블 산소 헬멧 해금]
  function startAirlockConstructionSequence() {
    if (state.story.builtAirlock) return;
    startBuildingConstructCutscene({
      glbKey: 'bldg_kawaii_airlock_gate',
      targetX: AIRLOCK_GATE_POS.x,
      targetZ: AIRLOCK_GATE_POS.z,
      rotY: 0,
      buildingTitle: '동북쪽 심해 잠수 에어록',
      speakerLine: '크리스탈 수족관 동북쪽에 심해 산호초 사냥터로 출항하는 황금 「잠수 에어록 게이트」를 설치하고 있어요!',
      onBuilt: () => {
        state.story.builtAirlock = true;
        state.oxygenMaskTier = Math.max(1, state.oxygenMaskTier || 0);
        state.oxygenPct = 100;
        if (state.avatar) {
          state.avatar.oxygenMaskTier = Math.max(1, state.avatar.oxygenMaskTier || 0);
          state.avatar.wearOxygenMask = true;
        }
        if (typeof unlockStoryTools === 'function') {
          unlockStoryTools(['rod']);
        }
        saveState();
        rebuildWorld();
        refreshAvatarVisuals?.();
        refreshFloatingQuestTracker();
        showCloudChapterBanner('🤿', '버블 산소 헬멧 & 동북쪽 심해 잠수 에어록 개방!');
        showToast('🤿 버블 산소 헬멧 & 어망/작살 사냥 해금! 동북쪽 잠수 에어록으로 심해 산호초에 잠수해 물고기를 사냥해 보세요!');
      }
    });
  }

  function startShopConstructionSequence() {
    if (state.story.builtShop) return;
    const sx = 20.0;
    const sz = -12.0;
    startBuildingConstructCutscene({
      glbKey: 'bldg_kawaii_shop',
      targetX: sx,
      targetZ: sz,
      rotY: -0.36,
      buildingTitle: '해달 보물 상점',
      speakerLine: '반짝이는 불가사리 간판과 산호 보석이 가득한 「해달 보물 상점」이 솟아오르고 있어요!',
      onBuilt: () => {
        state.story.builtShop = true;
        advanceStoryStage(5, '🏪 해달 보물 상점 오픈! 이제 왼쪽 위 [🍰 딸기 카페 열기]로 노천카페도 세워 보세요!');
        rebuildWorld();
        triggerPhotoOffer('제5장: 반짝반짝 해달 보물 상점 오픈 기념!', '해달 보물 상점 앞', { x: sx, z: sz });
      }
    });
  }

  function startCafeConstructionSequence() {
    if (state.story.builtCafe) return;
    const cx = -21.0;
    const cz = 3.5;
    startBuildingConstructCutscene({
      glbKey: 'bldg_kawaii_cafe',
      targetX: cx,
      targetZ: cz,
      rotY: 0.52,
      buildingTitle: '딸기 노천카페 & 수족관 박물관',
      speakerLine: '달콤한 딸기 생크림 파라솔이 펼쳐진 「딸기 노천카페」와 수족관 문화 구역이 완성되고 있어요!',
      onBuilt: () => {
        state.story.builtCafe = true;
        state.story.builtMuseum = true;
        saveState();
        rebuildWorld();
        refreshFloatingQuestTracker();
        showCloudChapterBanner('🎉', '크리스탈 수족관 왕국 전 구역 번영 달성!');
        triggerPhotoOffer('제5장 완결: 달콤한 딸기 노천카페 오픈 & 마을 번영 기념!', '딸기 노천카페 테라스', { x: cx, z: cz });
      }
    });
  }

  function advanceStoryStage(nextStage, toastMsg = '') {
    ensureStoryState();
    if (nextStage > state.story.stage) {
      state.story.stage = nextStage;
      syncOchreGroundUniform();
      saveState();
      refreshFloatingQuestTracker();
      showCloudChapterBanner('✔', `수족관 개척 일지 · 제${nextStage}장 달성!`);
      if (toastMsg) showToast(toastMsg);
    }
  }

  // ==================== 외부 게임플레이 이벤트 Hook ====================
  function onWorldTreeWateredOrGrown() {
    ensureStoryState();
    if (state.story.stage <= 1 && !state.story.wateredSprout) {
      state.story.wateredSprout = true;
      advanceStoryStage(2, '🌿 에메랄드 초록 잔디와 젤리 과일나무 3그루가 피어났어요! 토끼 해리에게 가 보세요!');
      rebuildWorld();
    }
  }

  function onTreeFruitHarvested() {
    ensureStoryState();
    state.story.harvestedFruitCount = (state.story.harvestedFruitCount || 0) + 1;
    saveState();
    refreshFloatingQuestTracker();
    if (state.story.stage === 2 && state.story.harvestedFruitCount === 2 && !state.story.builtHouse) {
      setTimeout(() => startHouseConstructionSequence(), 680);
    }
  }

  function onFarmCropHarvested() {
    ensureStoryState();
    state.story.harvestedCropCount = (state.story.harvestedCropCount || 0) + 1;
    saveState();
    refreshFloatingQuestTracker();
    if (state.story.stage === 3 && state.story.harvestedCropCount >= 2) {
      advanceStoryStage(4, '🎉 첫 농사 대성공! 이제 공터에 직접 나무·밭을 놓을 수 있고, 뭉치 대장님께 산소 헬멧을 받을 수 있어요!');
      showPhoneFeatureUnlockToast('새 권한 해금! [🌳 여기 나무 심기 · 🌾 여기 밭 넓히기]를 자유롭게 써 보세요!');
    }
  }

  function onOutsideDomeFishCaught(fishName = '심해 열대어') {
    ensureStoryState();
    state.story.outsideFishCaught = (state.story.outsideFishCaught || 0) + 1;
    saveState();
    refreshFloatingQuestTracker();

    if (state.story.stage === 4 && state.story.outsideFishCaught >= 1) {
      advanceStoryStage(5, `🎣 돔 밖 심해에서 첫 [${fishName}] 월척 성공! 이제 마을에 보물 상점과 딸기 카페를 열어 보세요!`);
      if (!state.story.builtShop) {
        setTimeout(() => startShopConstructionSequence(), 4200);
      }
    }
    triggerPhotoOffer(`제4장: 수족관 돔 밖 심해에서 [${fishName}] 월척 성공!`, '수족관 돔 밖 심해 산호초', { x: player.pos.x, z: player.pos.z });
  }

  // ==================== 매 프레임 틱: 살아 숨 쉬는 3D .glb NPC AI + 노란 과녁 + 장편 멀티컷 시네마틱 카메라 ====================
  function tickStoryAndLivingNPCs(dt, tSec, manualMoved) {
    if (manualMoved) hideFingerWalkGuide();
    syncOchreGroundUniform();

    if (state.decorateMode) {
      document.getElementById('pp-npc-talk-capsule')?.classList.add('hidden');
      document.getElementById('pp-yellow-target-pointer')?.classList.add('hidden');
      return;
    }

    const goldEl = document.getElementById('pp-pt-gold');
    const lvEl = document.getElementById('pp-pt-lv');
    if (goldEl) goldEl.textContent = Math.floor(state.coins ?? 0).toLocaleString('ko-KR');
    if (lvEl) lvEl.textContent = String(Math.max(1, state.worldTree?.level || 1));

    if (yellowVanMesh?.userData?.jets) {
      for (const jet of yellowVanMesh.userData.jets) {
        const s = 0.85 + Math.sin(tSec * 8.5) * 0.24;
        jet.scale.setScalar(s);
      }
    }
    if (airlockGateMesh?.userData?.portalGlow) {
      const ps = 0.96 + Math.sin(tSec * 3.4) * 0.08;
      airlockGateMesh.userData.portalGlow.scale.setScalar(ps);
    }

    // 1) 살아 숨 쉬는 3인방 NPC 성격별 보행 바운스 & 눈맞춤 (해리: 폴짝 달리기, 도리: 종종걸음, 뭉치: 여유 산책)
    let closestNpc = null;
    let closestDist = 3.6;

    if (state.currentZone === 'planet') {
      for (const npc of livingNPCs) {
        // STEP 2 (v58): Population Gatekeeper — 아직 잠수 버스로 도착하지 않은 NPC는 숨김 & 상호작용 차단!
        const unlocked = window.__aquariaSaga ? window.__aquariaSaga.isNpcUnlockedBySaga(npc.id) : true;
        if (!unlocked) {
          if (npc.mesh) npc.mesh.visible = false;
          continue;
        }
        const distPlayer = Math.hypot(player.pos.x - npc.x, player.pos.z - npc.z);
        if (distPlayer < closestDist) {
          closestDist = distPlayer;
          closestNpc = npc;
        }

        if (npc.mode === 'cutscene' || npc.mode === 'photo_pose') {
          npc.animPhase += dt * 6.5;
          continue;
        }

        const playerNear = distPlayer < 2.35 || npc.mode === 'chatting';
        if (playerNear) {
          const targetYaw = Math.atan2(player.pos.x - npc.x, player.pos.z - npc.z);
          const err = Math.atan2(Math.sin(targetYaw - npc.yaw), Math.cos(targetYaw - npc.yaw));
          npc.yaw += err * Math.min(1, dt * 7.5);
          npc.mesh.rotation.y = npc.yaw;
          // 정지 대화/응시 중 제자리 바운스 0%! 부드러운 Cozy Breathing Idle 호흡만 작동
          const breath = Math.sin(tSec * 2.1 + npc.homeX) * 0.015;
          npc.mesh.position.y = getTerrainHeightWorld(npc.x, npc.z) + Math.max(0, breath);
          npc.mesh.scale.set(1.0 - breath * 0.3, 1.0 + breath * 0.6, 1.0 - breath * 0.3);
          npc.mesh.rotation.z = THREE.MathUtils.lerp(npc.mesh.rotation.z, Math.sin(tSec * 1.15) * 0.025, Math.min(1, dt * 10));
          continue;
        }

        npc.modeTimer -= dt;
        if (npc.mode === 'move') {
          const wp = npc.waypoints[npc.wpIndex % npc.waypoints.length];
          const dx = wp[0] - npc.x;
          const dz = wp[1] - npc.z;
          const d = Math.hypot(dx, dz);
          if (d < 0.55 || npc.modeTimer <= 0) {
            npc.mode = 'idle_emote';
            npc.modeTimer = npc.archetype === 'energizer_runner' ? 2.2 : npc.archetype === 'busy_short_stepper' ? 2.6 : 3.4;
            npc.wpIndex = (npc.wpIndex + 1) % npc.waypoints.length;
          } else {
            const nx = dx / d;
            const nz = dz / d;
            const step = npc.moveSpeed * dt;
            const candX = npc.x + nx * step;
            const candZ = npc.z + nz * step;
            const prevX = npc.x;
            const prevZ = npc.z;
            if (Math.hypot(candX, candZ) > 2.8) {
              npc.x = candX;
              npc.z = candZ;
            } else {
              npc.wpIndex = (npc.wpIndex + 1) % npc.waypoints.length;
            }
            const actualNpcSpeed = Math.hypot(npc.x - prevX, npc.z - prevZ) / Math.max(0.001, dt);
            const targetYaw = Math.atan2(nx, nz);
            const err = Math.atan2(Math.sin(targetYaw - npc.yaw), Math.cos(targetYaw - npc.yaw));
            npc.yaw += err * Math.min(1, dt * 8.0);

            if (actualNpcSpeed >= 0.05) {
              const isRun = npc.archetype === 'energizer_runner';
              const isShort = npc.archetype === 'busy_short_stepper';
              const cycleSpd = isRun ? 13.0 : isShort ? 10.8 : 5.4;
              npc.animPhase += dt * cycleSpd;
              const bounce = Math.abs(Math.sin(npc.animPhase)) * (isRun ? 0.16 : isShort ? 0.08 : 0.045);
              const tiltZ = Math.sin(npc.animPhase) * (isRun ? 0.07 : isShort ? 0.06 : 0.03);
              npc.mesh.scale.set(1, 1, 1);
              npc.mesh.position.set(npc.x, getTerrainHeightWorld(npc.x, npc.z) + bounce, npc.z);
              npc.mesh.rotation.y = npc.yaw;
              npc.mesh.rotation.z = tiltZ;
            } else {
              npc.mesh.position.set(npc.x, getTerrainHeightWorld(npc.x, npc.z), npc.z);
              npc.mesh.rotation.z = THREE.MathUtils.lerp(npc.mesh.rotation.z, 0, Math.min(1, dt * 14));
            }
          }
        } else {
          // 휴식(idle_emote) 상태: 제자리 달리기/폴짝임 금지 ➔ 부드러운 숨쉬기 & 갸우뚱 호흡 모션!
          const breath = Math.sin(tSec * 2.15 + npc.homeZ) * 0.014;
          npc.mesh.position.y = getTerrainHeightWorld(npc.x, npc.z) + Math.max(0, breath);
          npc.mesh.scale.set(1.0 - breath * 0.3, 1.0 + breath * 0.6, 1.0 - breath * 0.3);
          npc.mesh.rotation.z = THREE.MathUtils.lerp(npc.mesh.rotation.z, Math.sin(tSec * 0.95 + npc.homeX) * 0.032, Math.min(1, dt * 10));
          if (npc.modeTimer <= 0) {
            npc.mode = 'move';
            npc.modeTimer = npc.archetype === 'energizer_runner' ? 5.2 : 4.0;
          }
        }
      }

      const baseNpcs = getNpcEntities?.() || [];
      for (const ent of baseNpcs) {
        if (!ent?.mesh || !ent.cfg) continue;
        let ai = ambientNpcAiMap.get(ent.cfg.id);
        if (!ai) {
          ai = {
            x: ent.baseX,
            z: ent.baseZ,
            ang: Math.random() * Math.PI * 2,
            radius: 2.8,
            speed: 1.15
          };
          ambientNpcAiMap.set(ent.cfg.id, ai);
        }
        const dp = Math.hypot(player.pos.x - ai.x, player.pos.z - ai.z);
        if (dp < 2.4) {
          const ty = Math.atan2(player.pos.x - ai.x, player.pos.z - ai.z);
          ent.mesh.rotation.y += Math.atan2(Math.sin(ty - ent.mesh.rotation.y), Math.cos(ty - ent.mesh.rotation.y)) * Math.min(1, dt * 7);
        } else {
          ai.ang += dt * (ai.speed / ai.radius);
          const tx = ent.baseX + Math.cos(ai.ang) * ai.radius;
          const tz = ent.baseZ + Math.sin(ai.ang) * ai.radius;
          const vx = tx - ai.x;
          const vz = tz - ai.z;
          ai.x += vx * Math.min(1, dt * 2.5);
          ai.z += vz * Math.min(1, dt * 2.5);
          const bob = Math.abs(Math.sin(tSec * 5.2 + ent.phase)) * 0.07;
          ent.mesh.position.set(ai.x, getTerrainHeightWorld(ai.x, ai.z) + bob, ai.z);
          if (Math.hypot(vx, vz) > 0.002) {
            const ty = Math.atan2(vx, vz);
            ent.mesh.rotation.y += Math.atan2(Math.sin(ty - ent.mesh.rotation.y), Math.cos(ty - ent.mesh.rotation.y)) * Math.min(1, dt * 6);
          }
        }
      }
    }

    nearestTalkNpc = closestNpc;

    // 2) NPC 검은 대화 캡슐 & 노란 과녁 방향 포인터 실시간 투영
    const npcCap = document.getElementById('pp-npc-talk-capsule');
    const ytp = document.getElementById('pp-yellow-target-pointer');
    const studioOpen = Boolean((typeof getPhotoStudio === 'function' ? getPhotoStudio() : window.__aquariaPhotoStudio)?.isStudioActive?.());
    const uiBlocked = dialogueState.active || storyCutscene.active || journalOpen || studioOpen || state.currentZone !== 'planet';

    if (!uiBlocked && closestNpc && npcCap && camera) {
      const vp = getLogicalViewport();
      const p2d = new T.Vector3(closestNpc.x, getTerrainHeightWorld(closestNpc.x, closestNpc.z) + 1.58, closestNpc.z).project(camera);
      if (p2d.z < 1) {
        const sx = THREE.MathUtils.clamp((p2d.x * 0.5 + 0.5) * vp.width + 46, 62, vp.width - 62);
        const sy = THREE.MathUtils.clamp((-p2d.y * 0.5 + 0.5) * vp.height, 44, vp.height - 64);
        npcCap.style.left = `${sx}px`;
        npcCap.style.top = `${sy}px`;
        const nm = document.getElementById('pp-ntc-name');
        if (nm) nm.textContent = closestNpc.name;
        npcCap.classList.remove('hidden');
      } else {
        npcCap.classList.add('hidden');
      }
    } else {
      npcCap?.classList.add('hidden');
    }

    if (!uiBlocked && state.story.pinned && ytp && camera) {
      const { activeQuest } = getCurrentStoryQuests();
      const tgt = activeQuest?.targetFn?.();
      if (tgt) {
        const vp = getLogicalViewport();
        const dist = Math.hypot(tgt.x - player.pos.x, tgt.z - player.pos.z);
        const ty = getTerrainHeightWorld(tgt.x, tgt.z) + 1.85;
        const proj = new T.Vector3(tgt.x, ty, tgt.z).project(camera);
        let sx = (proj.x * 0.5 + 0.5) * vp.width;
        let sy = (-proj.y * 0.5 + 0.5) * vp.height;
        if (proj.z > 1) {
          sx = vp.width - sx;
          sy = vp.height - 72;
        }
        const clampedX = THREE.MathUtils.clamp(sx, 58, vp.width - 58);
        const clampedY = THREE.MathUtils.clamp(sy, 60, vp.height - 78);
        const angRad = Math.atan2(sy - vp.height * 0.5, sx - vp.width * 0.5);
        const arrowEl = document.getElementById('pp-ytp-arrow');
        const distEl = document.getElementById('pp-ytp-dist');
        if (arrowEl) arrowEl.style.transform = `rotate(${(angRad * 180 / Math.PI) + 90}deg)`;
        if (distEl) distEl.textContent = `${Math.max(1, Math.round(dist))}m`;
        ytp.style.left = `${clampedX}px`;
        ytp.style.top = `${clampedY}px`;
        ytp.classList.remove('hidden');
      } else {
        ytp.classList.add('hidden');
      }
    } else {
      ytp?.classList.add('hidden');
    }

    // 3) STEP 4: SmartCameraDirector — 9방향 장애물 회피 & 시야 가림 투명화(0.08) & UI Safe-Zone 얼굴 프레이밍!
    if (dialogueState.active && dialogueState.npc && camera) {
      const obstacleList = [];
      const trees = getTreeEntities?.() || [];
      for (const tr of trees) {
        if (tr?.mesh) obstacleList.push(tr.mesh);
      }
      if (yellowVanMesh) obstacleList.push(yellowVanMesh);
      if (airlockGateMesh) obstacleList.push(airlockGateMesh);
      const wg = getWorldGroup?.();
      if (wg) {
        for (const ch of wg.children) {
          if (ch !== storyWorldGroup && ch !== getWorldAvatarMesh?.() && ch.userData?.solidBuilding) {
            obstacleList.push(ch);
          }
        }
      }
      smartCam.updateDialogueCamera({
        camera,
        npc: dialogueState.npc,
        playerPos: player.pos,
        playerAvatarRoot: getWorldAvatarMesh?.(),
        obstacleMeshes: obstacleList,
        terrainHeightFn: getTerrainHeightWorld,
        dt
      });
      return true;
    }

    // 4) STEP 4 & STEP 7: 장편 멀티 앵글 시네마틱 카메라 & 착륙 플래시 등장 연출!
    if (storyCutscene.active && camera) {
      storyCutscene.elapsed += dt;
      const el = storyCutscene.elapsed;
      const dur = storyCutscene.duration;

      // ──────── [CUTSCENE 1] 26초 멀티 앵글 오프닝 잠수 버스 CatmullRom 곡선 항해 & 황금·아쿠아 플래시 착륙 ────────
      if (storyCutscene.kind === 'opening_van') {
        const flightDuration = 21.8;
        if (el < flightDuration) {
          const rawT = Math.max(0, Math.min(0.999, el / flightDuration));
          // 부드러운 S-커브 감속으로 착륙 직전 자연스럽게 속도 줄이기
          const curveT = rawT < 0.82
            ? rawT * 1.02
            : 0.8364 + (1 - Math.pow(1 - (rawT - 0.82) / 0.18, 2.1)) * (0.998 - 0.8364);
          const clampedT = Math.max(0, Math.min(0.998, curveT));
          const aheadT = Math.min(1.0, clampedT + 0.012);

          const busPos = OPENING_SUBMARINE_CURVE.getPointAt(clampedT);
          const aheadPos = OPENING_SUBMARINE_CURVE.getPointAt(aheadT);
          busPos.y += Math.sin(el * 2.3) * 0.35 * (1 - rawT * 0.8);

          if (yellowVanMesh) {
            yellowVanMesh.position.copy(busPos);
            // NormalizedRig 덕분에 +Z 전방 유리창이 궤적 접선(aheadPos) 정면을 100% 정확히 바라봄!
            yellowVanMesh.lookAt(aheadPos.x, aheadPos.y + Math.sin(el * 2.3) * 0.12, aheadPos.z);
            yellowVanMesh.rotateZ(Math.sin(el * 1.8) * 0.05 * (1 - rawT));
          }

          // 후미(-Z) 프로펠러 청록 물방울 추진 기포
          if (yellowVanMesh && Math.random() < 0.48) {
            const tangent = new THREE.Vector3().subVectors(aheadPos, busPos).normalize();
            const wakePos = busPos.clone().addScaledVector(tangent, -2.2);
            wakePos.y += 0.7;
            spawnBurst(wakePos, Math.random() < 0.5 ? '#72EFDD' : '#BAE6FD', 2);
          }

          const tangent = new THREE.Vector3().subVectors(aheadPos, busPos).normalize();
          const rightVec = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

          // STEP 1.2 (v58): 300마리 열대어 떼 이중 원형 볼텍스 링 & 나선 리본 호위 군무 실시간 업데이트!
          if (cutsceneFishSwarmMesh) {
            const upVec = new THREE.Vector3(0, 1, 0);
            for (let i = 0; i < 300; i++) {
              const isOuter = i >= 150;
              const ringR = isOuter ? 6.2 : 3.9;
              const ang = (i / 150) * Math.PI * 2 + el * (isOuter ? -1.8 : 2.5);
              const along = ((i % 30) - 15) * 0.45 + Math.sin(el * 2.0 + i) * 0.4;
              const fx = busPos.x + tangent.x * along + rightVec.x * Math.cos(ang) * ringR;
              const fy = busPos.y + 0.8 + upVec.y * Math.sin(ang) * (ringR * 0.72);
              const fz = busPos.z + tangent.z * along + rightVec.z * Math.cos(ang) * ringR;
              _swarmDummy.position.set(fx, fy, fz);
              _swarmDummy.lookAt(fx + tangent.x * 2, fy, fz + tangent.z * 2);
              _swarmDummy.scale.setScalar(0.85 + (i % 5) * 0.14);
              _swarmDummy.updateMatrix();
              cutsceneFishSwarmMesh.setMatrixAt(i, _swarmDummy.matrix);
            }
            cutsceneFishSwarmMesh.instanceMatrix.needsUpdate = true;
          }

          if (el < 5.2) {
            // [앵글 1] 후방 다이내믹 팔로우 샷 (300마리 열대어 원형 군무 & 출발 전경)
            if (storyCutscene.lastCutIdx !== 1) {
              storyCutscene.lastCutIdx = 1;
              showInlineCutsceneSubtitle('🚌 노란 잠수 버스 출발', '드디어 꿈에 그리던 초호화 해저 휴양지 도착...! 300마리 알록달록한 열대어 떼가 이중 원형 고리를 그리며 버스를 호위합니다!');
            }
            const camTarget = busPos.clone()
              .addScaledVector(tangent, -7.2)
              .addScaledVector(rightVec, 3.4);
            camTarget.y += 2.6;
            camera.position.lerp(camTarget, Math.min(1, dt * 5.5));
            camera.lookAt(busPos.x + tangent.x * 2.4, busPos.y + 1.0, busPos.z + tangent.z * 2.4);
          } else if (el < 12.0) {
            // [앵글 2] 정면 3/4 패닝 뷰티 샷 + 아기 혹등고래 나란히 호위 유영!
            if (storyCutscene.lastCutIdx !== 2) {
              storyCutscene.lastCutIdx = 2;
              showInlineCutsceneSubtitle('🐋 바닷속 고래 길동무', '우와, 창밖을 봐요! 다정한 혹등고래가 우리 잠수 버스와 나란히 헤엄치며 바닷길을 안내해 주고 있어요!');
            }
            if (cutsceneWhaleMesh) {
              cutsceneWhaleMesh.visible = true;
              const whalePos = busPos.clone()
                .addScaledVector(rightVec, -6.8)
                .addScaledVector(tangent, -1.2);
              whalePos.y += 2.2 + Math.sin(el * 1.7) * 0.9;
              cutsceneWhaleMesh.position.copy(whalePos);
              cutsceneWhaleMesh.lookAt(whalePos.x + tangent.x * 5, whalePos.y, whalePos.z + tangent.z * 5);
            }
            const camTarget = busPos.clone()
              .addScaledVector(tangent, 8.2)
              .addScaledVector(rightVec, 5.2);
            camTarget.y += 2.4;
            camera.position.lerp(camTarget, Math.min(1, dt * 4.5));
            camera.lookAt(busPos.x - rightVec.x * 1.6, busPos.y + 1.15, busPos.z - rightVec.z * 1.6);
          } else if (el < 17.2) {
            // [앵글 3] 황금 아치 크리스탈 수족관 돔 외경 발견 와이드 플라이바이
            if (storyCutscene.lastCutIdx !== 3) {
              storyCutscene.lastCutIdx = 3;
              if (cutsceneWhaleMesh) cutsceneWhaleMesh.visible = false;
              showInlineCutsceneSubtitle('🔮 크리스탈 수족관 성소', '저기 앞을 보세요! 깊은 바닷속 한가운데 황금빛 아치로 둘러싸인 거대한 크리스탈 수족관 돔이 반짝이고 있어요!');
            }
            const camTarget = busPos.clone()
              .addScaledVector(tangent, -9.5)
              .addScaledVector(rightVec, -6.5);
            camTarget.y += 6.2;
            camera.position.lerp(camTarget, Math.min(1, dt * 4.0));
            camera.lookAt(0, 6.5, 0);
          } else {
            // [앵글 4] 수족관 유리 돔 상공 진입 & 낡은 폐업 어항 반전 공개!
            if (storyCutscene.lastCutIdx !== 4) {
              storyCutscene.lastCutIdx = 4;
              showInlineCutsceneSubtitle('🏚️ 어라... 임시 휴업?!', '가까이서 보니 유리 천장엔 이끼가 끼고 [아쿠아리아 (임시 휴업)] 간판이 삐딱하게 매달린 썰렁한 어항이잖아요?! 텅 빈 광장에서 해달 1마리만 빗자루를 들고 기다리고 있어요!');
            }
            const camTarget = new THREE.Vector3(busPos.x + 7.5, busPos.y + 5.8, busPos.z + 9.2);
            camera.position.lerp(camTarget, Math.min(1, dt * 4.2));
            camera.lookAt(busPos.x * 0.5 + 3.0, busPos.y * 0.5 + 1.2, busPos.z * 0.5 + 1.5);
          }
        } else {
          // [앵글 5] (21.8~26.0초): 광장 착륙 완료 ➔ 영롱한 황금·아쿠아 3D 플래시 구체 발광 & 주인공·뭉치 환한 등장!
          const landP = Math.min(1, (el - flightDuration) / Math.max(0.5, dur - flightDuration));
          const groundBusY = getTerrainHeightWorld(9.2, 3.4);

          if (storyCutscene.lastCutIdx !== 5) {
            storyCutscene.lastCutIdx = 5;
            if (yellowVanMesh) {
              yellowVanMesh.position.set(9.2, groundBusY, 3.4);
              yellowVanMesh.rotation.set(0, -0.72, 0);
            }
            if (cutsceneFishSwarmMesh) cutsceneFishSwarmMesh.visible = false;
            // 연료 바닥 연기 방울('푸스스스... 텅!') 반전 연출!
            spawnBurst(new THREE.Vector3(10.6, groundBusY + 1.1, 4.4), '#94A3B8', 22);
            showInlineCutsceneSubtitle('💨 푸스스스... 텅! (연료 고갈)', '착륙과 동시에 잠수 버스 연료가 바닥나 시동이 꺼져 버렸어요! 찬란한 불빛과 함께 문이 열리며 뭉치 대장이 쪼르르 달려옵니다!');

            // 해치 개방 3D 발광 플래시 구체 + 오로라 링 생성!
            const flashGrp = new THREE.Group();
            const coreMat = new THREE.MeshBasicMaterial({
              color: new THREE.Color('#FFFDF0'),
              transparent: true,
              opacity: 0.95,
              depthWrite: false
            });
            const auraMat = new THREE.MeshBasicMaterial({
              color: new THREE.Color('#72EFDD'),
              transparent: true,
              opacity: 0.72,
              side: THREE.DoubleSide,
              depthWrite: false
            });
            const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 20), coreMat);
            const auraSphere = new THREE.Mesh(new THREE.SphereGeometry(1.32, 24, 20), auraMat);
            flashGrp.add(coreSphere, auraSphere);
            flashGrp.position.set(6.8, getTerrainHeightWorld(6.8, 3.6) + 1.05, 3.6);
            flashGrp.userData = { coreMat, auraMat };
            storyWorldGroup.add(flashGrp);
            cutsceneLandingFlashMesh = flashGrp;

            spawnShockwaveRing(new T.Vector3(6.8, getTerrainHeightWorld(6.8, 3.6) + 0.1, 3.6), '#FFD166', 0.35, 6.4, 1.1, 0.14);
            spawnShockwaveRing(new T.Vector3(6.8, getTerrainHeightWorld(6.8, 3.6) + 0.15, 3.6), '#00F5D4', 0.45, 7.8, 1.35, 0.12);
            spawnBurst(new T.Vector3(6.8, getTerrainHeightWorld(6.8, 3.6) + 1.2, 3.6), '#FFD166', 28);
            spawnBurst(new T.Vector3(6.8, getTerrainHeightWorld(6.8, 3.6) + 1.2, 3.6), '#72EFDD', 24);

            // 빛 속에서 주인공과 해달 대장 뭉치가 마주 보며 환하게 등장!
            player.pos.set(6.0, getTerrainHeightWorld(6.0, 3.8), 3.8);
            player.facingYaw = -Math.PI * 0.55;
            const av = getWorldAvatarMesh?.();
            if (av) {
              av.visible = true;
              av.position.copy(player.pos);
              av.rotation.y = player.facingYaw;
            }
            const mungchi = livingNPCs.find((n) => n.id === 'mungchi');
            if (mungchi) {
              mungchi.mode = 'cutscene';
              mungchi.x = 3.9;
              mungchi.z = 3.4;
              mungchi.yaw = Math.atan2(6.0 - 3.9, 3.8 - 3.4);
              mungchi.mesh.position.set(mungchi.x, getTerrainHeightWorld(mungchi.x, mungchi.z), mungchi.z);
              mungchi.mesh.rotation.y = mungchi.yaw;
            }

            showInlineCutsceneSubtitle('🦦 수족관 개척단 환영 인사', '눈부신 별빛 해치가 열리며 수족관 광장에 첫발을 내디뎠어요! 해달 대장 뭉치와 친구들이 두 팔 벌려 환영해 줍니다!');
          }

          // 플래시 구체가 영롱하게 부풀어 오르며 부드럽게 사라짐
          if (cutsceneLandingFlashMesh) {
            const flashScale = landP < 0.32
              ? THREE.MathUtils.lerp(0.25, 2.55, landP / 0.32)
              : THREE.MathUtils.lerp(2.55, 3.85, (landP - 0.32) / 0.68);
            cutsceneLandingFlashMesh.scale.setScalar(flashScale);
            const fade = landP < 0.22 ? 1.0 : Math.max(0, 1 - (landP - 0.22) / 0.62);
            cutsceneLandingFlashMesh.userData.coreMat.opacity = 0.95 * fade * fade;
            cutsceneLandingFlashMesh.userData.auraMat.opacity = 0.72 * fade;
            if (fade <= 0.01) cutsceneLandingFlashMesh.visible = false;
          }

          // 주인공과 뭉치가 반갑게 통통 인사
          const mungchi = livingNPCs.find((n) => n.id === 'mungchi');
          if (mungchi && mungchi.mesh) {
            mungchi.mesh.position.y = getTerrainHeightWorld(mungchi.x, mungchi.z) + Math.abs(Math.sin(el * 7.2)) * 0.22;
          }
          const av = getWorldAvatarMesh?.();
          if (av && landP > 0.25) {
            av.position.y = getTerrainHeightWorld(player.pos.x, player.pos.z) + Math.abs(Math.sin(el * 6.8 + 0.8)) * 0.14;
          }

          camera.position.lerp(new T.Vector3(5.0, getTerrainHeightWorld(5.0, 8.8) + 2.35, 8.8), Math.min(1, dt * 5.2));
          camera.lookAt(5.2, getTerrainHeightWorld(5.2, 3.6) + 0.95, 3.6);
        }
      }

      // ──────── [CUTSCENE 2] 18초 합동 하트 보석 씨앗 심기 시네마틱 ────────
      else if (storyCutscene.kind === 'seed_plant_group') {
        const by = getTerrainHeightWorld(0, 0);
        const mungchi = livingNPCs.find((n) => n.id === 'mungchi');
        const av = getWorldAvatarMesh?.();

        if (el < 4.5) {
          if (storyCutscene.lastCutIdx !== 1) {
            storyCutscene.lastCutIdx = 1;
            showInlineCutsceneSubtitle('🦦 해달 대장 뭉치', '조개 가방 속에서 아껴 둔 영롱한 「하트 보석 씨앗」이에요! 우리 함께 중앙 화단에 소중히 심어 볼까요?');
          }
          if (mungchi) {
            const my = getTerrainHeightWorld(mungchi.x, mungchi.z);
            if (mungchi.mesh?.userData?.seedHeldMesh) {
              mungchi.mesh.userData.seedHeldMesh.visible = true;
              mungchi.mesh.userData.seedHeldMesh.rotation.y += dt * 2.8;
            }
            // STEP 7.1: 45°(38°~55°) 측면 대각선 오픈 투샷 카메라 — 주인공(x=+0.92)이 뭉치(x=-0.92)와 보석 씨앗을 절대 가리지 않음!
            const twoShotAngle = THREE.MathUtils.degToRad(44);
            camera.position.lerp(
              new T.Vector3(Math.sin(twoShotAngle) * 3.85, my + 1.62, 1.45 + Math.cos(twoShotAngle) * 3.85),
              Math.min(1, dt * 5.5)
            );
            camera.lookAt(-0.15, my + 0.92, 1.15);
          }
        } else if (el < 9.0) {
          if (storyCutscene.lastCutIdx !== 2) {
            storyCutscene.lastCutIdx = 2;
            if (mungchi?.mesh?.userData?.seedHeldMesh) mungchi.mesh.userData.seedHeldMesh.visible = false;
            if (cutsceneSeedMesh) cutsceneSeedMesh.visible = true;
            showInlineCutsceneSubtitle('🦦 해달 대장 뭉치', '해리랑 도리도 함께 응원하는 가운데 보석 씨앗을 폭신한 흙 속에 심고 다정하게 토닥였어요!');
          }
          const c = (el - 4.5) / 4.5;
          if (cutsceneSeedMesh) {
            cutsceneSeedMesh.position.y = by + THREE.MathUtils.lerp(1.45, 0.28, c);
            cutsceneSeedMesh.rotation.y += dt * 3.8;
          }
          if (av) {
            av.position.y = getTerrainHeightWorld(player.pos.x, player.pos.z) + Math.abs(Math.sin(el * 5.0)) * 0.08;
          }
          const ang = THREE.MathUtils.degToRad(38) + c * 0.42;
          camera.position.set(Math.sin(ang) * 5.6, by + 2.65, Math.cos(ang) * 5.6);
          camera.lookAt(0, by + 0.65, 0);
        } else if (el < 14.0) {
          if (storyCutscene.lastCutIdx !== 3) {
            storyCutscene.lastCutIdx = 3;
            spawnShockwaveRing(new T.Vector3(0, by, 0), '#FFD166', 0.3, 6.2, 1.3, 0.10);
            spawnShockwaveRing(new T.Vector3(0, by, 0), '#16C79A', 0.5, 8.4, 1.6, 0.14);
            showInlineCutsceneSubtitle('🐰 바다 토끼 해리', '우와아! 씨앗이 대지의 온기를 머금자 황금빛과 에메랄드빛 생명력 물결이 수족관 가득 퍼져 나가고 있어!');
          }
          if (Math.random() < 0.38) {
            spawnBurst(new T.Vector3((Math.random() - 0.5) * 1.6, by + 0.3, (Math.random() - 0.5) * 1.6), Math.random() < 0.5 ? '#16C79A' : '#FFD166', 3);
          }
          const c = (el - 9.0) / 5.0;
          const ang = 0.85 + c * 1.1;
          camera.position.set(Math.sin(ang) * 7.2, by + 3.8, Math.cos(ang) * 7.2);
          camera.lookAt(0, by + 0.8, 0);
        } else {
          if (storyCutscene.lastCutIdx !== 4) {
            storyCutscene.lastCutIdx = 4;
            spawnBurst(new T.Vector3(0, by + 1.0, 0), '#FF9F1C', 28);
            showInlineCutsceneSubtitle('🦊 목수 도리', '야호! 귀여운 아기 산호 세계수 새싹이 얼굴을 내밀었어! 모두 함께 폴짝폴짝 뛰며 축하하자!');
          }
          for (const n of livingNPCs) {
            n.mesh.position.y = getTerrainHeightWorld(n.x, n.z) + Math.abs(Math.sin(el * 7.5 + n.x)) * 0.36;
          }
          if (av) {
            av.position.y = getTerrainHeightWorld(player.pos.x, player.pos.z) + Math.abs(Math.sin(el * 7.5)) * 0.36;
          }
          camera.position.lerp(new T.Vector3(0, by + 2.35, 6.8), Math.min(1, dt * 4));
          camera.lookAt(0, by + 0.95, 0);
        }
      }

      // ──────── [CUTSCENE 3] 13초 해리의 과일나무 흔들기 시범 ────────
      else if (storyCutscene.kind === 'haeri_tree_demo') {
        const tr = storyCutscene.extra?.tree || { x: -8.5, z: -4.5 };
        const ty = getTerrainHeightWorld(tr.x, tr.z);
        const haeri = livingNPCs.find((n) => n.id === 'haeri');

        if (el < 4.5) {
          if (storyCutscene.lastCutIdx !== 1) {
            storyCutscene.lastCutIdx = 1;
            showInlineCutsceneSubtitle('🐰 바다 토끼 해리 출동!', '에너자이저 토끼 해리가 새로 피어난 젤리 산호 과일나무를 향해 귀를 쫑긋 세우고 신나게 달려갑니다!');
          }
          const c = el / 4.5;
          if (haeri) {
            const hx = THREE.MathUtils.lerp(tr.x + 6.5, tr.x + 1.35, c);
            const hz = THREE.MathUtils.lerp(tr.z + 5.2, tr.z + 1.15, c);
            haeri.x = hx;
            haeri.z = hz;
            haeri.mesh.position.set(hx, getTerrainHeightWorld(hx, hz) + Math.abs(Math.sin(el * 12)) * 0.22, hz);
            haeri.mesh.rotation.y = Math.atan2(tr.x - hx, tr.z - hz);
          }
          camera.position.set(tr.x + 7.2, ty + 3.4, tr.z + 7.6);
          camera.lookAt(tr.x + 1.5, ty + 1.2, tr.z + 1.2);
        } else if (el < 9.5) {
          if (storyCutscene.lastCutIdx !== 2) {
            storyCutscene.lastCutIdx = 2;
            showInlineCutsceneSubtitle('🍓 두 손으로 나무 흔들기!', '나무 앞에서 두 손으로 톡톡 흔들면 나뭇잎이 살랑거리며 나무마다 탐스러운 별빛 산호열매가 1개씩 톡 떨어져요!');
          }
          if (haeri) {
            haeri.mesh.position.set(tr.x + 1.35, getTerrainHeightWorld(tr.x + 1.35, tr.z + 1.15) + Math.abs(Math.sin(el * 10)) * 0.16, tr.z + 1.15);
          }
          if (tr.mesh) {
            tr.mesh.rotation.z = Math.sin(el * 26) * 0.09;
          }
          if (Math.random() < 0.3) {
            spawnBurst(new T.Vector3(tr.x, ty + 2.4, tr.z), '#FF9F1C', 3);
          }
          camera.position.lerp(new T.Vector3(tr.x + 4.4, ty + 2.4, tr.z + 4.8), Math.min(1, dt * 4));
          camera.lookAt(tr.x, ty + 1.6, tr.z);
        } else {
          if (storyCutscene.lastCutIdx !== 3) {
            storyCutscene.lastCutIdx = 3;
            if (tr.mesh) tr.mesh.rotation.z = 0;
            showInlineCutsceneSubtitle('✨ 이제 우리가 해 볼 차례!', '한 그루당 열매가 1개씩 열리니 서로 다른 과일나무 두 그루를 찾아 열매 2개를 모아 보세요!');
          }
          if (haeri) {
            haeri.mesh.rotation.y = Math.atan2(camera.position.x - haeri.x, camera.position.z - haeri.z);
            haeri.mesh.position.y = getTerrainHeightWorld(haeri.x, haeri.z) + Math.abs(Math.sin(el * 8)) * 0.25;
          }
          camera.position.lerp(new T.Vector3(tr.x + 3.6, ty + 1.8, tr.z + 4.2), Math.min(1, dt * 4));
          camera.lookAt(tr.x + 0.8, ty + 1.1, tr.z + 0.8);
        }
      }

      // ──────── [CUTSCENE 4] 15초 뭉치 대장의 폭신한 밭고랑 농사 시범 ────────
      else if (storyCutscene.kind === 'mungchi_farm_demo') {
        const fx = storyCutscene.extra?.x ?? -16.0;
        const fz = storyCutscene.extra?.z ?? 11.2;
        const fy = getTerrainHeightWorld(fx, fz);
        const mungchi = livingNPCs.find((n) => n.id === 'mungchi');

        if (mungchi) {
          mungchi.x = fx + 1.75;
          mungchi.z = fz + 0.65;
          mungchi.mesh.position.set(mungchi.x, getTerrainHeightWorld(mungchi.x, mungchi.z) + Math.abs(Math.sin(el * 6)) * 0.12, mungchi.z);
          mungchi.mesh.rotation.y = -Math.PI * 0.55;
        }

        if (el < 5.0) {
          if (storyCutscene.lastCutIdx !== 1) {
            storyCutscene.lastCutIdx = 1;
            showInlineCutsceneSubtitle('🚜 조개 모종삽으로 흙 일구기', '먼저 조개 모종삽으로 땅을 폭신하게 파 주면 통나무 테두리가 둘러진 진한 초콜릿빛 밭고랑이 생겨요!');
          }
          if (Math.random() < 0.25) spawnBurst(new T.Vector3(fx, fy + 0.35, fz), '#D9822B', 3);
          camera.position.set(fx + 5.8, fy + 3.6, fz + 5.8);
          camera.lookAt(fx, fy + 0.4, fz);
        } else if (el < 10.0) {
          if (storyCutscene.lastCutIdx !== 2) {
            storyCutscene.lastCutIdx = 2;
            showInlineCutsceneSubtitle('🌱 씨앗 뿌리고 생명수 주기', '그다음 씨앗 주머니로 씨앗을 톡톡 뿌리고, 소라 물뿌리개로 시원한 생명수를 부어 주면 촉촉하게 반짝여요!');
          }
          if (Math.random() < 0.32) spawnBurst(new T.Vector3(fx, fy + 0.45, fz), '#38BDF8', 4);
          camera.position.lerp(new T.Vector3(fx + 4.2, fy + 2.5, fz + 4.4), Math.min(1, dt * 4));
          camera.lookAt(fx, fy + 0.5, fz);
        } else {
          if (storyCutscene.lastCutIdx !== 3) {
            storyCutscene.lastCutIdx = 3;
            spawnShockwaveRing(new T.Vector3(fx, fy, fz), '#16C79A', 0.3, 4.2, 1.0, 0.10);
            showInlineCutsceneSubtitle('🌾 탐스러운 작물 수확 준비!', '잠시 기다려 작물 위에 반짝이는 별빛이 뜨면 수확할 수 있어요! 자, 이제 직접 작물 2개를 길러 수확해 보세요!');
          }
          camera.position.lerp(new T.Vector3(fx + 6.4, fy + 4.0, fz + 6.2), Math.min(1, dt * 4));
          camera.lookAt(fx, fy + 0.6, fz);
        }
      }

      // ──────── [CUTSCENE 5] 15초 신규 건물 건축 완공 시네마틱 ────────
      else if (storyCutscene.kind === 'building_construct') {
        const bx = storyCutscene.extra?.targetX ?? 0;
        const bz = storyCutscene.extra?.targetZ ?? 0;
        const by = getTerrainHeightWorld(bx, bz);
        const bTitle = storyCutscene.extra?.buildingTitle || '새 건물';

        const crewOffsets = [[-2.8, 3.2], [0.0, 3.8], [2.8, 3.2]];
        livingNPCs.forEach((n, idx) => {
          const off = crewOffsets[idx % crewOffsets.length];
          const nx = bx + off[0];
          const nz = bz + off[1];
          n.x = nx;
          n.z = nz;
          n.mesh.position.set(nx, getTerrainHeightWorld(nx, nz) + Math.abs(Math.sin(el * 9 + idx)) * 0.24, nz);
          n.mesh.rotation.y = Math.atan2(bx - nx, bz - nz);
        });

        if (el < 5.0) {
          if (storyCutscene.lastCutIdx !== 1) {
            storyCutscene.lastCutIdx = 1;
            showInlineCutsceneSubtitle(`🔨 ${bTitle} 공사 시작!`, storyCutscene.extra?.speakerLine || `도리·해리·뭉치 대장님이 달려와 망치질과 별빛 불꽃으로 공사를 시작했어요!`);
          }
          if (cutsceneConstructMesh) {
            const s = THREE.MathUtils.lerp(0.05, 0.35, el / 5.0);
            cutsceneConstructMesh.scale.set(s, s * 0.7, s);
          }
          if (Math.random() < 0.45) {
            spawnBurst(new T.Vector3(bx + (Math.random() - 0.5) * 2.5, by + 0.5, bz + (Math.random() - 0.5) * 2.5), '#FFD166', 3);
          }
          camera.position.set(bx + 6.5, by + 3.8, bz + 7.5);
          camera.lookAt(bx, by + 1.2, bz);
        } else if (el < 11.0) {
          if (storyCutscene.lastCutIdx !== 2) {
            storyCutscene.lastCutIdx = 2;
            spawnShockwaveRing(new T.Vector3(bx, by, bz), '#FF9F1C', 0.4, 6.5, 1.1, 0.12);
            showInlineCutsceneSubtitle(`✨ 쑥쑥 솟아오르는 ${bTitle}!`, `기둥부터 알록달록 지붕까지 말랑말랑 젤리 탄성으로 멋지게 완성되고 있어요!`);
          }
          const c = (el - 5.0) / 6.0;
          if (cutsceneConstructMesh) {
            const c4 = (2 * Math.PI) / 3;
            const elastic = c >= 1 ? 1.0 : Math.pow(2, -8 * c) * Math.sin((c * 8 - 0.75) * c4) + 1;
            const s = Math.max(0.25, elastic);
            cutsceneConstructMesh.scale.set(s, s, s);
          }
          if (Math.random() < 0.3) {
            spawnBurst(new T.Vector3(bx + (Math.random() - 0.5) * 3.0, by + 2.2, bz + (Math.random() - 0.5) * 3.0), '#16C79A', 3);
          }
          const ang = (c - 0.5) * 0.9;
          camera.position.set(bx + Math.sin(ang) * 8.4, by + 3.6, bz + Math.cos(ang) * 8.4);
          camera.lookAt(bx, by + 1.8, bz);
        } else {
          if (storyCutscene.lastCutIdx !== 3) {
            storyCutscene.lastCutIdx = 3;
            if (cutsceneConstructMesh) cutsceneConstructMesh.scale.set(1, 1, 1);
            spawnShockwaveRing(new T.Vector3(bx, by, bz), '#16C79A', 0.5, 8.2, 1.3, 0.14);
            spawnBurst(new T.Vector3(bx, by + 3.0, bz), '#FFD166', 32);
            showInlineCutsceneSubtitle(`🎊 ${bTitle} 완공 축하해요!`, `짜잔! 보석처럼 영롱한 「${bTitle}」 완공을 축하하며 다 같이 만세 점프!`);
          }
          livingNPCs.forEach((n) => {
            n.mesh.rotation.y = Math.atan2(camera.position.x - n.x, camera.position.z - n.z);
          });
          camera.position.lerp(new T.Vector3(bx, by + 2.8, bz + 8.6), Math.min(1, dt * 4));
          camera.lookAt(bx, by + 1.7, bz);
        }
      }

      if (storyCutscene.elapsed >= dur) {
        finishActiveStoryCutscene();
      }
      return true;
    }

    return false;
  }

  return {
    mountStoryAndPetitUIDOM,
    rebuildStoryWorld,
    tickStoryAndLivingNPCs,
    getStorySolidMeshes,
    playOpeningIfNeeded,
    openPetitJournal,
    closePetitJournal,
    startLivingNpcConversation,
    refreshFloatingQuestTracker,
    onWorldTreeWateredOrGrown,
    onTreeFruitHarvested,
    onFarmCropHarvested,
    onOutsideDomeFishCaught,
    startAirlockConstructionSequence,
    startShopConstructionSequence,
    startCafeConstructionSequence,
    showCloudChapterBanner,
    showPhoneFeatureUnlockToast,
    syncOchreGroundUniform,
    getAirlockGateMesh: () => airlockGateMesh,
    getLivingNPCs: () => livingNPCs,
    finishActiveStoryCutscene,
    isStoryCameraActive: () => dialogueState.active || storyCutscene.active
  };
}
