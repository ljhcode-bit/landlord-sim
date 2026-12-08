// 아쿠아리아 (AQUARIA) — STEP 1: 『살아 움직이는 3D 수중 어항 라이브 디오라마 & 산호·진주 해변 스탠딩 무대 & 커스텀 다층 벡터 일러스트 로고 타이틀 엔진』 (v29)
// 1) 정지된 파란 CSS 벽지 & 흰색 네모 캐릭터 카드 100% 폐기!
// 2) 메인 Three.js 3D 캔버스 위에 황금 갓레이(God-Rays), 물결 빛무늬(Caustics), 대왕고래·열대어 유영, 진주 비눗방울 & 루카 별가루 파티클, 산호 세계수가 어우러진 하이라이트 어항 디오라마를 실시간 렌더링 + 카메라 Slow Cinematic Dolly & Sway!
// 3) 우측 전경 3D 산호·진주 해변 원형 단상 위에 '카이(바다 탐험가)'와 '마린(진주 공예가)' 두 실제 3D 캐릭터가 카드 없이 직접 서서 Cozy Breathing Idle로 숨 쉬며 대기!
// 4) 터치/클릭 선택 시 황금 스포트라이트 빛기둥 + 물방울 하트 파티클 + 1.12배 전진 부각 + 반갑게 손 흔들며 웃는(^ ▽ ^) 리액션 모션 & 발밑 반투명 유리 플로팅 네임택!
// 5) 좌측 다층 벡터 일러스트 공식 게임 로고(진주 왕관·산호 나뭇가지·별빛 리본 크레스트 + 3D 다크 네이비·골드 이중 외곽선 + 분홍 산호 뿔 & 조개 장식 '아쿠아리아')!

import * as THREE from 'three';
import { instantiateGLB, isGLBReady, PLAYER_UNIT_HEIGHT } from './petit-glb-loader.js';
import { buildPetitPlanetStylizedAvatar, applyAvatarJointAnimation, normalizeAvatarState } from './petit-tools-avatar.js';
import { buildEvolvingWorldTreeStageMesh } from './petit-petit-features.js';
import { getStardustGlowTexture, getSoftShadowTexture } from './petit-textures.js';

// ==================== STEP 1.3: 상용 콘솔/모바일 힐링 게임급 다층 커스텀 SVG 타이틀 로고 엠블럼 아트워크 ====================
export function renderAquariaOfficialLogoSVG() {
  return `
    <svg class="pp-official-logo-svg" viewBox="0 0 540 232" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="아쿠아리아 : 산호 세계수의 숨결 공식 타이틀 로고">
      <defs>
        <linearGradient id="aqTextFill" x1="0" y1="74" x2="0" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="36%" stop-color="#E6FAFF" />
          <stop offset="72%" stop-color="#6FE7F7" />
          <stop offset="100%" stop-color="#1597D5" />
        </linearGradient>
        <linearGradient id="aqGoldStroke" x1="0" y1="60" x2="520" y2="185" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFF6C4" />
          <stop offset="45%" stop-color="#FFD166" />
          <stop offset="80%" stop-color="#F49D1A" />
          <stop offset="100%" stop-color="#FFE89E" />
        </linearGradient>
        <linearGradient id="aqCrownPearl" x1="0" y1="8" x2="0" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFDF8" />
          <stop offset="55%" stop-color="#FFE0EC" />
          <stop offset="100%" stop-color="#8BE9FD" />
        </linearGradient>
        <linearGradient id="aqCoralPink" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FF9EBB" />
          <stop offset="55%" stop-color="#FF5D8F" />
          <stop offset="100%" stop-color="#E63956" />
        </linearGradient>
        <linearGradient id="aqRibbonGrad" x1="120" y1="44" x2="420" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0E3A75" stop-opacity="0.72" />
          <stop offset="50%" stop-color="#1668B2" stop-opacity="0.94" />
          <stop offset="100%" stop-color="#0E3A75" stop-opacity="0.72" />
        </linearGradient>
        <filter id="aqDropShadow" x="-12%" y="-16%" width="124%" height="138%">
          <feDropShadow dx="0" dy="6" stdDeviation="4" flood-color="#041230" flood-opacity="0.72" />
        </filter>
        <filter id="aqSoftGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <!-- 1) 상단 산호 나뭇가지 & 진주 왕관 & 별빛 리본 엠블럼 크레스트 -->
      <g filter="url(#aqDropShadow)">
        <!-- 좌우 산호 나뭇가지 장식 -->
        <path d="M196 52 C175 44, 160 28, 154 16 C164 17, 174 26, 180 34 C178 22, 182 12, 190 10 C192 20, 191 31, 204 44 Z" fill="url(#aqCoralPink)" stroke="#FFFDF5" stroke-width="2" stroke-linejoin="round" />
        <path d="M344 52 C365 44, 380 28, 386 16 C376 17, 366 26, 360 34 C362 22, 358 12, 350 10 C348 20, 349 31, 336 44 Z" fill="url(#aqCoralPink)" stroke="#FFFDF5" stroke-width="2" stroke-linejoin="round" />

        <!-- 중앙 진주 조개 왕관 크레스트 -->
        <path d="M236 48 C236 25, 253 12, 270 12 C287 12, 304 25, 304 48 Z" fill="url(#aqCrownPearl)" stroke="url(#aqGoldStroke)" stroke-width="3" />
        <path d="M270 13 L270 47 M253 18 L261 47 M287 18 L279 47 M241 29 L254 47 M299 29 L286 47" stroke="#62B6CB" stroke-width="1.6" stroke-linecap="round" opacity="0.65" />
        <circle cx="270" cy="34" r="7.5" fill="#FFFDF8" stroke="#FFD166" stroke-width="2.2" filter="url(#aqSoftGlow)" />
        <circle cx="268" cy="31.5" r="2.3" fill="#FFFFFF" />

        <!-- 별빛 리본 배너 (AQUARIA) -->
        <path d="M168 44 Q270 35 372 44 L362 63 Q270 54 178 63 Z" fill="url(#aqRibbonGrad)" stroke="url(#aqGoldStroke)" stroke-width="2.2" />
        <text x="270" y="56.5" text-anchor="middle" font-family="'Fredoka', 'Cafe24Ssurround', sans-serif" font-size="12.5" font-weight="700" letter-spacing="5.5" fill="#FFF7D6">✦ AQUARIA ✦</text>
      </g>

      <!-- 2) 메인 한글 타이틀 『아쿠아리아』 3D 다중 익스트루전 외곽선 (다크 사파이어 네이비 + 골드 + 사파이어~펄 그라데이션) -->
      <g filter="url(#aqDropShadow)" font-family="'Cafe24Ssurround', 'Jua', sans-serif" font-size="82" font-weight="900" text-anchor="middle" letter-spacing="-1">
        <!-- 최하단 3D 입체 다크 네이비 두께 레이어 -->
        <text x="270" y="154" stroke="#06183F" stroke-width="21" stroke-linejoin="round" stroke-linecap="round" fill="#06183F">아쿠아리아</text>
        <!-- 중간 샴페인 골드 테두리 레이어 -->
        <text x="270" y="148" stroke="url(#aqGoldStroke)" stroke-width="15.5" stroke-linejoin="round" stroke-linecap="round" fill="none">아쿠아리아</text>
        <!-- 안쪽 딥 코발트 라인 -->
        <text x="270" y="148" stroke="#0B3B78" stroke-width="8.5" stroke-linejoin="round" stroke-linecap="round" fill="none">아쿠아리아</text>
        <!-- 최상단 아쿠아 사파이어 ~ 펄 화이트 본체 그라데이션 -->
        <text x="270" y="148" fill="url(#aqTextFill)">아쿠아리아</text>
      </g>

      <!-- 3) 글자 위 귀여운 분홍 산호 뿔('아' 위), 황금 불가사리('쿠' 위), 진주 물방울 하이라이트 광택 디테일 -->
      <g filter="url(#aqDropShadow)">
        <!-- '아' 글자 왼쪽 위 분홍 산호 뿔 장식 -->
        <path d="M88 86 C80 73, 84 59, 92 58 C97 58, 97 68, 96 74 C101 66, 110 62, 114 67 C117 71, 108 82, 99 88 Z" fill="url(#aqCoralPink)" stroke="#FFFDF8" stroke-width="2.2" stroke-linejoin="round" />
        <!-- '쿠' 글자 위 귀여운 미니 진주 조개 & 물방울 -->
        <circle cx="192" cy="74" r="6" fill="#90F1EF" stroke="#FFFFFF" stroke-width="2" />
        <circle cx="190" cy="72" r="1.8" fill="#FFFFFF" />
        <circle cx="205" cy="66" r="3.6" fill="#FFE66D" />
        <!-- '아'(끝 글자) 옆 황금 불가사리 장식 -->
        <path d="M454 80 L459 90 L470 91 L462 99 L464 110 L454 104 L444 110 L446 99 L438 91 L449 90 Z" fill="#FFD166" stroke="#FFFDF8" stroke-width="2.2" stroke-linejoin="round" />
        <circle cx="454" cy="95" r="2.5" fill="#FF8FA3" />
      </g>

      <!-- 글자 주변 영롱한 반짝이 스파클 -->
      <g fill="#FFF9DB" filter="url(#aqSoftGlow)">
        <path d="M52 114 L56 122 L64 126 L56 130 L52 138 L48 130 L40 126 L48 122 Z" />
        <path d="M488 122 L491 128 L497 131 L491 134 L488 140 L485 134 L479 131 L485 128 Z" />
        <circle cx="136" cy="102" r="3" fill="#FFFFFF" opacity="0.9" />
        <circle cx="316" cy="100" r="3.2" fill="#FFFFFF" opacity="0.9" />
        <circle cx="394" cy="103" r="2.8" fill="#FFFFFF" opacity="0.9" />
      </g>

      <!-- 4) 하단 우아한 황금 구분선 & 『— 산호 세계수의 숨결 —』 서브 타이틀 -->
      <g filter="url(#aqDropShadow)">
        <line x1="92" y1="192" x2="172" y2="192" stroke="url(#aqGoldStroke)" stroke-width="2.2" stroke-linecap="round" />
        <circle cx="179" cy="192" r="3.2" fill="#FFD166" />
        <text x="270" y="198" text-anchor="middle" font-family="'Cafe24Ssurround', 'Jua', sans-serif" font-size="19.5" font-weight="700" letter-spacing="2.2" fill="#FFF8E7">산호 세계수의 숨결</text>
        <circle cx="361" cy="192" r="3.2" fill="#FFD166" />
        <line x1="368" y1="192" x2="448" y2="192" stroke="url(#aqGoldStroke)" stroke-width="2.2" stroke-linecap="round" />
      </g>
    </svg>
  `;
}

// ==================== 웃는 얼굴(^ ▽ ^) 선택 리액션 미니 스프라이트 ====================
let cachedWaveSmileTex = null;
function getTitleSmileSpriteTexture() {
  if (cachedWaveSmileTex) return cachedWaveSmileTex;
  const cv = document.createElement('canvas');
  cv.width = 192;
  cv.height = 120;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);

  for (const cx of [40, 152]) {
    const g = ctx.createRadialGradient(cx, 72, 2, cx, 72, 22);
    g.addColorStop(0, 'rgba(255, 105, 145, 0.85)');
    g.addColorStop(1, 'rgba(255, 105, 145, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, 72, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#3B2314';
  ctx.lineWidth = 7;
  for (const ex of [60, 132]) {
    ctx.beginPath();
    ctx.arc(ex, 58, 15, Math.PI * 1.15, Math.PI * 1.85, false);
    ctx.stroke();
  }
  ctx.fillStyle = '#FF6B8B';
  ctx.beginPath();
  ctx.arc(96, 74, 12, 0, Math.PI, false);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedWaveSmileTex = tex;
  return tex;
}

// ==================== STEP 1.1 & 1.2: 3D 라이브 수중 어항 디오라마 & 산호·진주 해변 스탠딩 쇼케이스 컨트롤러 ====================
export function createLiveTitleDioramaController(ctx) {
  const {
    THREE: T,
    scene,
    camera,
    state,
    getTerrainHeightWorld,
    getLogicalViewport,
    onSelectGender
  } = ctx;

  // 타이틀 전용 3D 쇼케이스 루트 (게임 시작 시 깔끔히 제거되어 인게임 100% 빈 테라리움 돔에 일절 간섭하지 않음!)
  const dioramaGroup = new T.Group();
  dioramaGroup.name = 'pp_live_title_diorama';

  // 카메라 기준 우측 전경에 해변 무대가 황금비율로 잡히고, 좌측 뒤편에는 영롱한 산호 세계수와 대왕고래·열대어·갓레이가 펼쳐지도록 구도 설계!
  const STAGE_CENTER = new T.Vector3(2.15, 0, 5.25);
  const BASE_CAM_POS = new T.Vector3(0.42, 1.82, 9.55);
  const BASE_CAM_LOOK = new T.Vector3(0.32, 1.34, 3.60);

  const actors = {
    male: null,
    female: null
  };

  let spotlightBeamMesh = null;
  let spotlightFloorRing = null;
  let stageSpotLight = null;
  let dioramaTreeMesh = null;
  let dioramaWhaleMesh = null;
  let dioramaMantaMesh = null;
  const dioramaSchool = [];
  const pearlBubbles = [];
  const heartParticles = [];
  let lukaFireflies = null;
  const godRayMeshes = [];
  let mounted = false;

  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();

  function buildCoralPearlBeachPodium() {
    const podGrp = new T.Group();
    const baseY = getTerrainHeightWorld(STAGE_CENTER.x, STAGE_CENTER.z);
    podGrp.position.set(STAGE_CENTER.x, baseY, STAGE_CENTER.z);

    // 1) 황금 모래 & 진주 테두리 2단 해변 원형 단상
    const sandMat = new T.MeshStandardMaterial({
      color: new T.Color('#F7CE76'),
      roughness: 0.62,
      metalness: 0.06
    });
    const pearlRimMat = new T.MeshStandardMaterial({
      color: new T.Color('#FFF9EC'),
      roughness: 0.28,
      metalness: 0.24,
      emissive: new T.Color('#FFE66D'),
      emissiveIntensity: 0.12
    });
    const goldTrimMat = new T.MeshStandardMaterial({
      color: new T.Color('#FFD166'),
      roughness: 0.26,
      metalness: 0.52,
      emissive: new T.Color('#FF9F1C'),
      emissiveIntensity: 0.18
    });

    const lowerDisk = new T.Mesh(new T.CylinderGeometry(2.38, 2.62, 0.18, 44), pearlRimMat);
    lowerDisk.position.y = 0.09;
    lowerDisk.receiveShadow = true;
    lowerDisk.castShadow = true;
    podGrp.add(lowerDisk);

    const upperSand = new T.Mesh(new T.CylinderGeometry(2.12, 2.28, 0.16, 44), sandMat);
    upperSand.position.y = 0.20;
    upperSand.receiveShadow = true;
    podGrp.add(upperSand);

    const goldTorus = new T.Mesh(new T.TorusGeometry(2.22, 0.065, 14, 52), goldTrimMat);
    goldTorus.rotation.x = Math.PI / 2;
    goldTorus.position.y = 0.25;
    podGrp.add(goldTorus);

    // 2) 단상 둘레 가장자리에 아담하고 귀여운 3D .glb 조개·산호꽃·별 열매 장식 배치 (캐릭터 발밑을 절대 가리지 않는 아담한 스케일!)
    const decoSpecs = [
      { key: 'item_rainbow_shell', x: -1.92, z: 0.72, ry: 0.5, sc: 0.44 },
      { key: 'item_crystal_flower', x: -2.02, z: -0.65, ry: 1.1, sc: 0.48 },
      { key: 'item_rainbow_shell', x: 1.94, z: 0.68, ry: -0.6, sc: 0.44 },
      { key: 'item_crystal_flower', x: 2.02, z: -0.70, ry: -1.2, sc: 0.48 },
      { key: 'item_star_berry', x: 0.04, z: 1.88, ry: 0.2, sc: 0.40 },
      { key: 'seed_jewel_heart', x: -1.35, z: 1.48, ry: 0.4, sc: 0.36 }
    ];
    for (const ds of decoSpecs) {
      const inst = instantiateGLB(ds.key, ds.sc);
      if (inst) {
        inst.wrapper.position.set(ds.x, 0.27, ds.z);
        inst.wrapper.rotation.y = ds.ry;
        podGrp.add(inst.wrapper);
      }
    }

    // 귀여운 3D 오각 불가사리 2개
    const starMat = new T.MeshStandardMaterial({ color: '#FF6B8B', roughness: 0.36, emissive: '#FF5D8F', emissiveIntensity: 0.16 });
    const starMat2 = new T.MeshStandardMaterial({ color: '#FFB703', roughness: 0.34, emissive: '#FFD166', emissiveIntensity: 0.18 });
    for (const [sx, sz, smat, srot] of [[1.15, 1.52, starMat, 0.3], [-1.32, 1.38, starMat2, -0.4]]) {
      const sg = new T.Group();
      for (let arm = 0; arm < 5; arm++) {
        const a = (arm / 5) * Math.PI * 2;
        const cone = new T.Mesh(new T.ConeGeometry(0.085, 0.26, 10), smat);
        cone.rotation.z = Math.PI / 2;
        cone.rotation.y = a;
        cone.position.set(Math.cos(a) * 0.11, 0.04, -Math.sin(a) * 0.11);
        sg.add(cone);
      }
      sg.position.set(sx, 0.27, sz);
      sg.rotation.y = srot;
      podGrp.add(sg);
    }

    // 3) 선택된 캐릭터를 비추는 따뜻한 황금 스포트라이트 빛기둥 & 바닥 오라 링!
    const beamGeo = new T.CylinderGeometry(0.42, 0.92, 4.6, 28, 1, true);
    const beamMat = new T.MeshBasicMaterial({
      color: new T.Color('#FFE89E'),
      transparent: true,
      opacity: 0.19,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    spotlightBeamMesh = new T.Mesh(beamGeo, beamMat);
    spotlightBeamMesh.position.set(-0.74, 2.45, 0.15);
    podGrp.add(spotlightBeamMesh);

    spotlightFloorRing = new T.Mesh(
      new T.RingGeometry(0.54, 0.74, 36),
      new T.MeshBasicMaterial({
        color: new T.Color('#FFD166'),
        transparent: true,
        opacity: 0.88,
        side: T.DoubleSide,
        depthWrite: false
      })
    );
    spotlightFloorRing.rotation.x = -Math.PI / 2;
    spotlightFloorRing.position.set(-0.74, 0.295, 0.15);
    podGrp.add(spotlightFloorRing);

    stageSpotLight = new T.PointLight(0xFFF3C4, 1.85, 8.5);
    stageSpotLight.position.set(-0.74, 2.7, 1.4);
    podGrp.add(stageSpotLight);

    dioramaGroup.add(podGrp);
    return podGrp;
  }

  function buildHeroActorOnStage(gender) {
    const isFemale = gender === 'female';
    const baseSlotX = isFemale ? 0.78 : -0.78;
    const cfg = normalizeAvatarState({
      gender,
      oxygenMaskTier: 0,
      wearOxygenMask: false
    });
    const mesh = buildPetitPlanetStylizedAvatar(cfg, 1.0, false);
    mesh.userData.titleHeroGender = gender;

    // 발밑 부드러운 접지 그림자
    const sh = new T.Mesh(
      new T.PlaneGeometry(1.25, 1.25),
      new T.MeshBasicMaterial({ map: getSoftShadowTexture(), transparent: true, opacity: 0.68, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.015;
    mesh.add(sh);

    // 반갑게 손 흔들 때 켜지는 웃는 얼굴(^ ▽ ^) 스프라이트
    const smileSprite = new T.Sprite(
      new T.SpriteMaterial({
        map: getTitleSmileSpriteTexture(),
        transparent: true,
        opacity: 0.0,
        depthTest: true,
        depthWrite: false
      })
    );
    const hs = mesh.userData?.glbRig?.headSlice;
    smileSprite.position.set(0, hs?.faceCenterY || (PLAYER_UNIT_HEIGHT * 0.74), (hs?.faceFrontZ || 0.15) + 0.075);
    smileSprite.scale.set(0.36, 0.22, 1);
    mesh.add(smileSprite);

    const podY = getTerrainHeightWorld(STAGE_CENTER.x, STAGE_CENTER.z) + 0.28;
    const selectedNow = (state.avatar?.gender || 'male') === gender;
    const initZ = STAGE_CENTER.z + (selectedNow ? 0.26 : -0.18);
    mesh.position.set(STAGE_CENTER.x + baseSlotX, podY, initZ);
    mesh.scale.setScalar(selectedNow ? 1.12 : 0.96);

    const camDirYaw = Math.atan2(BASE_CAM_POS.x - mesh.position.x, BASE_CAM_POS.z - mesh.position.z);
    mesh.rotation.y = camDirYaw + (isFemale ? -0.10 : 0.08);

    dioramaGroup.add(mesh);
    return {
      gender,
      mesh,
      smileSprite,
      isRealGLB: Boolean(mesh.userData?.glbRig?.isGLB),
      baseX: STAGE_CENTER.x + baseSlotX,
      baseY: podY,
      curZ: initZ,
      curScale: selectedNow ? 1.12 : 0.96,
      waveTimer: selectedNow ? 1.6 : 0,
      idlePhaseOffset: isFemale ? 1.9 : 0.0
    };
  }

  function spawnSelectionHeartBubbles(worldPos) {
    const colors = ['#FF758F', '#FFD166', '#90F1EF', '#FFFDF8'];
    for (let i = 0; i < 16; i++) {
      const col = colors[i % colors.length];
      const sp = new T.Mesh(
        new T.SphereGeometry(0.055 + (i % 3) * 0.018, 10, 8),
        new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.92 })
      );
      const ang = (i / 16) * Math.PI * 2;
      sp.position.set(
        worldPos.x + Math.cos(ang) * 0.36,
        worldPos.y + 0.55 + Math.random() * 0.75,
        worldPos.z + Math.sin(ang) * 0.36
      );
      dioramaGroup.add(sp);
      heartParticles.push({
        mesh: sp,
        vx: Math.cos(ang) * (0.45 + Math.random() * 0.35),
        vy: 0.95 + Math.random() * 0.75,
        vz: Math.sin(ang) * (0.45 + Math.random() * 0.35),
        life: 1.15
      });
    }
  }

  function buildDioramaBackdropHighlights() {
    // 1) 좌측 뒤편 어항 성소 하이라이트: 영롱하게 만개한 산호 세계수 & 말랑 젤리 산호 나무 & 소라 하우스 원경 디오라마!
    dioramaTreeMesh = buildEvolvingWorldTreeStageMesh(4, null);
    dioramaTreeMesh.position.set(-4.6, getTerrainHeightWorld(-4.6, -5.8), -5.8);
    dioramaTreeMesh.scale.setScalar(0.88);
    dioramaGroup.add(dioramaTreeMesh);

    const sideProps = [
      { key: 'tree_fruit_jelly_coral', x: -10.8, z: -3.2, ry: 0.4, sc: 0.92 },
      { key: 'tree_fruit_jelly_coral', x: 7.4, z: -5.4, ry: -0.5, sc: 0.88 },
      { key: 'bldg_kawaii_house', x: -13.5, z: -11.5, ry: 0.45, sc: 0.85 },
      { key: 'bus_submarine_chibi', x: 8.8, z: -10.2, ry: -0.65, sc: 0.86 }
    ];
    for (const sp of sideProps) {
      const inst = instantiateGLB(sp.key, sp.sc);
      if (inst) {
        inst.wrapper.position.set(sp.x, getTerrainHeightWorld(sp.x, sp.z), sp.z);
        inst.wrapper.rotation.y = sp.ry;
        dioramaGroup.add(inst.wrapper);
      }
    }

    // 2) 수면 위에서 비스듬히 쏟아져 내리는 황금빛 태양 갓레이(Volumetric God-Rays 빛기둥) 5줄기!
    const rayMat = new T.MeshBasicMaterial({
      color: new T.Color('#FFF2B2'),
      transparent: true,
      opacity: 0.085,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    const rayPositions = [
      [-6.5, 11.0, -4.0, -0.26],
      [-1.8, 12.0, -2.5, -0.22],
      [2.4, 11.5, 1.5, -0.20],
      [6.8, 12.2, -3.5, -0.25],
      [-9.5, 11.8, -9.0, -0.24]
    ];
    rayPositions.forEach(([rx, ry, rz, tilt], idx) => {
      const cone = new T.Mesh(new T.CylinderGeometry(0.65, 3.4, 24.0, 20, 1, true), rayMat.clone());
      cone.position.set(rx, ry, rz);
      cone.rotation.z = tilt;
      cone.rotation.x = 0.10;
      dioramaGroup.add(cone);
      godRayMeshes.push({ mesh: cone, baseOp: 0.075 + (idx % 2) * 0.025, phase: idx * 1.1 });
    });

    // 3) 심해 배경을 가까이 가로질러 유영하는 대왕고래 1마리 + 비비드 만타가오리 + 알록달록 열대어 떼 14마리!
    const whaleInst = instantiateGLB('fish_whale_chibi', 1.15);
    if (whaleInst) {
      dioramaWhaleMesh = whaleInst.wrapper;
      dioramaWhaleMesh.position.set(-12.0, 9.8, -20.0);
      dioramaGroup.add(dioramaWhaleMesh);
    }
    const mantaInst = instantiateGLB('fish_manta_vivid', 1.05);
    if (mantaInst) {
      dioramaMantaMesh = mantaInst.wrapper;
      dioramaMantaMesh.position.set(10.0, 7.2, -14.0);
      dioramaGroup.add(dioramaMantaMesh);
    }

    dioramaSchool.length = 0;
    for (let i = 0; i < 14; i++) {
      const fKey = i % 4 === 0 ? 'fish_manta_vivid' : 'fish_clown_tropical';
      const fi = instantiateGLB(fKey, i % 4 === 0 ? 0.55 : (0.72 + (i % 3) * 0.16));
      if (fi) {
        const cx = -3.0 + (i % 5) * 2.6;
        const cy = 2.2 + (i % 4) * 1.45;
        const cz = -4.0 - (i % 3) * 3.8;
        fi.wrapper.position.set(cx, cy, cz);
        dioramaGroup.add(fi.wrapper);
        dioramaSchool.push({
          mesh: fi.wrapper,
          centerX: -1.5,
          centerZ: -7.5,
          radX: 6.5 + (i % 4) * 2.4,
          radZ: 3.5 + (i % 3) * 2.0,
          baseY: cy,
          speed: 0.24 + (i % 3) * 0.06,
          phase: (i / 14) * Math.PI * 2
        });
      }
    }

    // 4) 바닥에서 몽글몽글 피어오르는 진주 비눗방울 26개 + 황금 루카 별가루 반딧불 파티클 64개!
    pearlBubbles.length = 0;
    const bubMat = new T.MeshPhysicalMaterial({
      color: new T.Color('#E8FCFF'),
      emissive: new T.Color('#72EFDD'),
      emissiveIntensity: 0.28,
      roughness: 0.06,
      metalness: 0.05,
      transparent: true,
      opacity: 0.72
    });
    const bubGeo = new T.SphereGeometry(0.08, 12, 10);
    for (let i = 0; i < 26; i++) {
      const bm = new T.Mesh(bubGeo, bubMat);
      const bx = (Math.random() - 0.5) * 16.0;
      const bz = -6.0 + Math.random() * 14.0;
      const sc = 0.55 + Math.random() * 1.15;
      bm.scale.setScalar(sc);
      bm.position.set(bx, Math.random() * 5.5, bz);
      dioramaGroup.add(bm);
      pearlBubbles.push({
        mesh: bm,
        baseX: bx,
        baseZ: bz,
        y: bm.position.y,
        speed: 0.45 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2
      });
    }

    const fireCnt = 64;
    const firePos = new Float32Array(fireCnt * 3);
    for (let i = 0; i < fireCnt; i++) {
      firePos[i * 3] = (Math.random() - 0.5) * 18.0;
      firePos[i * 3 + 1] = 0.35 + Math.random() * 5.4;
      firePos[i * 3 + 2] = -9.0 + Math.random() * 16.5;
    }
    const fireGeo = new T.BufferGeometry();
    fireGeo.setAttribute('position', new T.BufferAttribute(firePos, 3));
    lukaFireflies = new T.Points(
      fireGeo,
      new T.PointsMaterial({
        size: 0.30,
        map: getStardustGlowTexture(),
        color: 0xFFE66D,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        blending: T.AdditiveBlending
      })
    );
    dioramaGroup.add(lukaFireflies);
  }

  function mountDioramaStage() {
    if (!scene) return;
    unmountDioramaStage();

    buildCoralPearlBeachPodium();
    buildDioramaBackdropHighlights();
    actors.male = buildHeroActorOnStage('male');
    actors.female = buildHeroActorOnStage('female');

    scene.add(dioramaGroup);
    mounted = true;
    syncSelectedGenderVisuals(state.avatar?.gender || 'male', false);
  }

  function refreshStageActorsIfGLBLoaded() {
    if (!mounted) return;
    for (const g of ['male', 'female']) {
      const glbKey = g === 'female' ? 'player_female' : 'player_male';
      if (actors[g] && !actors[g].isRealGLB && isGLBReady(glbKey)) {
        dioramaGroup.remove(actors[g].mesh);
        actors[g] = buildHeroActorOnStage(g);
      }
    }
  }

  function unmountDioramaStage() {
    if (dioramaGroup.parent) {
      dioramaGroup.parent.remove(dioramaGroup);
    }
    while (dioramaGroup.children.length) {
      dioramaGroup.remove(dioramaGroup.children[0]);
    }
    actors.male = null;
    actors.female = null;
    dioramaSchool.length = 0;
    pearlBubbles.length = 0;
    heartParticles.length = 0;
    godRayMeshes.length = 0;
    dioramaTreeMesh = null;
    dioramaWhaleMesh = null;
    dioramaMantaMesh = null;
    lukaFireflies = null;
    mounted = false;
  }

  function syncSelectedGenderVisuals(gender, withCelebration = true) {
    const sel = gender === 'female' ? 'female' : 'male';
    document.querySelectorAll('.pp-stage-nametag[data-select-gender]').forEach((tag) => {
      tag.classList.toggle('selected', tag.dataset.selectGender === sel);
    });

    if (!mounted) return;
    const chosenActor = actors[sel];
    if (chosenActor && withCelebration) {
      chosenActor.waveTimer = 2.2;
      spawnSelectionHeartBubbles(chosenActor.mesh.position);
    }
  }

  // 3D 캔버스 위 캐릭터 직접 클릭/터치 Raycast 판정!
  function tryPickStageCharacter(clientX, clientY) {
    if (!mounted || !camera) return false;
    const vp = getLogicalViewport();
    const lx = clientX - vp.left;
    const ly = clientY - vp.top;
    ndc.x = (lx / Math.max(1, vp.width)) * 2 - 1;
    ndc.y = -(ly / Math.max(1, vp.height)) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);

    const targets = [];
    if (actors.male?.mesh) targets.push(actors.male.mesh);
    if (actors.female?.mesh) targets.push(actors.female.mesh);
    const hits = raycaster.intersectObjects(targets, true);
    if (!hits.length) return false;

    let cur = hits[0].object;
    while (cur) {
      if (cur.userData?.titleHeroGender) {
        const pickedGender = cur.userData.titleHeroGender;
        onSelectGender?.(pickedGender);
        syncSelectedGenderVisuals(pickedGender, true);
        return true;
      }
      cur = cur.parent;
    }
    return false;
  }

  function bindOverlayStageClicks(overlayEl) {
    if (!overlayEl || overlayEl.dataset.stageBound === '1') return;
    overlayEl.dataset.stageBound = '1';
    overlayEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, input')) return;
      tryPickStageCharacter(e.clientX, e.clientY);
    });
  }

  function tickTitleDiorama(dt, nowMs) {
    if (!mounted || !camera) return;
    const tSec = nowMs * 0.001;

    // GLB 비동기 로드 완료 시 즉시 리얼 3D 캐릭터로 핫스왑
    refreshStageActorsIfGLBLoaded();

    // 1) Slow Cinematic Dolly & Sway 카메라 유영 (수중에서 숨 쉬듯 부드럽게 유영!)
    const vp = getLogicalViewport();
    const aspect = vp.width / Math.max(1, vp.height);
    // 화면 비율에 맞춰 우측 단상의 두 캐릭터가 절대 잘리지 않도록 자동 거리 보정
    const aspectPullBack = aspect < 1.55 ? (1.55 - aspect) * 2.6 : 0.0;
    const swayX = Math.sin(tSec * 0.38) * 0.26;
    const swayY = Math.sin(tSec * 0.52) * 0.11;
    const dollyZ = Math.cos(tSec * 0.31) * 0.22 + aspectPullBack;

    camera.fov = 45.0;
    camera.updateProjectionMatrix();
    camera.position.set(
      BASE_CAM_POS.x + swayX,
      BASE_CAM_POS.y + swayY,
      BASE_CAM_POS.z + dollyZ
    );
    camera.lookAt(
      BASE_CAM_LOOK.x + swayX * 0.35,
      BASE_CAM_LOOK.y + swayY * 0.25,
      BASE_CAM_LOOK.z
    );

    // 2) 카이 & 마린 라이브 스탠딩 애니메이션 (정지 숨쉬기 Cozy Breathing Idle + 선택 시 1.12배 전진 & 손 흔들기 리액션!)
    const selGender = state.avatar?.gender === 'female' ? 'female' : 'male';
    for (const g of ['male', 'female']) {
      const ac = actors[g];
      if (!ac?.mesh) continue;
      const isSel = g === selGender;
      const goalZ = STAGE_CENTER.z + (isSel ? 0.30 : -0.22);
      const goalScale = isSel ? 1.12 : 0.95;

      ac.curZ = T.MathUtils.lerp(ac.curZ, goalZ, Math.min(1, dt * 8.5));
      ac.curScale = T.MathUtils.lerp(ac.curScale, goalScale, Math.min(1, dt * 8.5));
      ac.mesh.position.set(ac.baseX, ac.baseY, ac.curZ);
      ac.mesh.scale.setScalar(ac.curScale);

      if (ac.waveTimer > 0) {
        ac.waveTimer = Math.max(0, ac.waveTimer - dt);
      }
      if (ac.smileSprite?.material) {
        const targetSmileOp = ac.waveTimer > 0.15 ? 0.95 : 0.0;
        ac.smileSprite.material.opacity = T.MathUtils.lerp(ac.smileSprite.material.opacity, targetSmileOp, Math.min(1, dt * 10));
      }

      const lookCamYaw = Math.atan2(camera.position.x - ac.mesh.position.x, camera.position.z - ac.mesh.position.z);
      const idleTurn = isSel ? Math.sin(tSec * 1.1) * 0.08 : (g === 'female' ? -0.16 : 0.16);
      ac.mesh.rotation.y = T.MathUtils.lerp(ac.mesh.rotation.y, lookCamYaw + idleTurn, Math.min(1, dt * 7.0));

      // STEP 2: moving=false, horizontalSpeed=0 -> 제자리 달리기 0%, 부드러운 숨쉬기 & 손흔들기만 실행!
      applyAvatarJointAnimation(ac.mesh, {
        studioIdle: true,
        moving: false,
        sprinting: false,
        horizontalSpeed: 0,
        waterCurrentOn: true,
        waveTimer: ac.waveTimer,
        idlePhaseOffset: ac.idlePhaseOffset
      }, nowMs);

      // 발밑 반투명 유리 플로팅 네임택 2D 투영 배치
      const tagEl = document.getElementById(`pp-stage-tag-${g}`);
      if (tagEl) {
        const footWorld = new T.Vector3(ac.mesh.position.x, ac.baseY - 0.06, ac.mesh.position.z + 0.22);
        footWorld.project(camera);
        if (footWorld.z < 1) {
          const sx = (footWorld.x * 0.5 + 0.5) * vp.width;
          const sy = (-footWorld.y * 0.5 + 0.5) * vp.height;
          const clampedX = T.MathUtils.clamp(sx, vp.width * 0.42, vp.width - 78);
          const clampedY = T.MathUtils.clamp(sy, 46, vp.height - 18);
          tagEl.style.left = `${clampedX.toFixed(1)}px`;
          tagEl.style.top = `${clampedY.toFixed(1)}px`;
          tagEl.classList.remove('hidden');
        }
      }
    }

    // 3) 선택된 캐릭터 위로 황금 스포트라이트 빛기둥 & 바닥 링 부드럽게 이동!
    const targetLocalX = selGender === 'female' ? 0.78 : -0.78;
    const targetLocalZ = 0.30;
    if (spotlightBeamMesh) {
      spotlightBeamMesh.position.x = T.MathUtils.lerp(spotlightBeamMesh.position.x, targetLocalX, Math.min(1, dt * 10));
      spotlightBeamMesh.position.z = T.MathUtils.lerp(spotlightBeamMesh.position.z, targetLocalZ, Math.min(1, dt * 10));
      spotlightBeamMesh.material.opacity = 0.16 + Math.sin(tSec * 2.8) * 0.04;
    }
    if (spotlightFloorRing) {
      spotlightFloorRing.position.x = T.MathUtils.lerp(spotlightFloorRing.position.x, targetLocalX, Math.min(1, dt * 10));
      spotlightFloorRing.position.z = T.MathUtils.lerp(spotlightFloorRing.position.z, targetLocalZ, Math.min(1, dt * 10));
      spotlightFloorRing.rotation.z = tSec * 0.8;
      const rs = 1.0 + Math.sin(tSec * 3.4) * 0.06;
      spotlightFloorRing.scale.set(rs, rs, 1);
    }
    if (stageSpotLight) {
      stageSpotLight.position.x = T.MathUtils.lerp(stageSpotLight.position.x, targetLocalX, Math.min(1, dt * 10));
    }

    // 4) 배경 대왕고래, 만타가오리, 알록달록 열대어 떼, 갓레이, 진주 비눗방울, 루카 별가루 유영 애니메이션!
    if (dioramaWhaleMesh) {
      const wProg = ((tSec * 0.048) % 1.0);
      const wx = T.MathUtils.lerp(-24.0, 22.0, wProg);
      const wy = 9.5 + Math.sin(tSec * 0.9) * 0.95;
      const wz = -18.5 + Math.sin(wProg * Math.PI) * 3.5;
      dioramaWhaleMesh.position.set(wx, wy, wz);
      dioramaWhaleMesh.rotation.y = Math.PI * 0.52;
      dioramaWhaleMesh.rotation.z = Math.sin(tSec * 1.4) * 0.06;
    }
    if (dioramaMantaMesh) {
      const mAng = tSec * 0.24;
      dioramaMantaMesh.position.set(
        Math.cos(mAng) * 11.5 - 1.5,
        6.8 + Math.sin(tSec * 1.5) * 0.8,
        Math.sin(mAng) * 6.5 - 11.0
      );
      dioramaMantaMesh.rotation.y = -mAng;
      dioramaMantaMesh.rotation.z = Math.sin(tSec * 2.6) * 0.14;
    }
    for (const f of dioramaSchool) {
      const a = f.phase + tSec * f.speed;
      const nx = f.centerX + Math.cos(a) * f.radX;
      const nz = f.centerZ + Math.sin(a) * f.radZ;
      const ny = f.baseY + Math.sin(tSec * 2.2 + f.phase) * 0.32;
      f.mesh.position.set(nx, ny, nz);
      f.mesh.rotation.y = Math.atan2(-Math.sin(a) * f.radX, Math.cos(a) * f.radZ);
    }
    for (const gr of godRayMeshes) {
      gr.mesh.material.opacity = gr.baseOp + Math.sin(tSec * 1.3 + gr.phase) * 0.025;
    }
    for (const pb of pearlBubbles) {
      pb.y += pb.speed * dt;
      if (pb.y > 6.4) pb.y = 0.15;
      pb.mesh.position.set(
        pb.baseX + Math.sin(tSec * 2.0 + pb.phase) * 0.22,
        pb.y,
        pb.baseZ + Math.cos(tSec * 1.7 + pb.phase) * 0.18
      );
    }
    if (lukaFireflies) {
      lukaFireflies.rotation.y = Math.sin(tSec * 0.18) * 0.22;
      lukaFireflies.position.y = Math.sin(tSec * 0.9) * 0.18;
    }
    for (let i = heartParticles.length - 1; i >= 0; i--) {
      const hp = heartParticles[i];
      hp.life -= dt;
      hp.mesh.position.x += hp.vx * dt;
      hp.mesh.position.y += hp.vy * dt;
      hp.mesh.position.z += hp.vz * dt;
      hp.mesh.material.opacity = Math.max(0, hp.life * 0.85);
      if (hp.life <= 0) {
        dioramaGroup.remove(hp.mesh);
        hp.mesh.geometry.dispose();
        hp.mesh.material.dispose();
        heartParticles.splice(i, 1);
      }
    }
  }

  return {
    mountDioramaStage,
    unmountDioramaStage,
    syncSelectedGenderVisuals,
    bindOverlayStageClicks,
    tickTitleDiorama,
    isMounted: () => mounted
  };
}
