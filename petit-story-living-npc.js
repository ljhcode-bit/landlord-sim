// 아쿠아리아 (AQUARIA) — STEP 1 ~ STEP 5 통합 스토리 · 살아 숨 쉬는 NPC AI · 쁘띠 플래닛 시그니처 UI/UX 엔진 (v26)
// 1) 스토리 오프닝 · 초기 황토 공터 · 개성 만점 NPC 3D 빌더 (Hot-Swap .glb + 고디테일 프로시저럴)
// 2) NPC 4대 성격·속도·행동 아키타입 AI (에너자이저 달리기 / 종종걸음 일꾼 / 느긋한 촌장 / 호기심 탐험가 + 접근 시 눈맞춤)
// 3) 쁘띠 플래닛 시그니처 UI 7종 (무박스 플로팅 트래커 · 3단 임무 수첩 · 노란 과녁 포인터 · 검은 NPC 대화 캡슐 · 우측 대화 선택지 · 구름 챕터 배너 · 도트 디더링 투시 실루엣)
// 4) 풀 3D 애니메이션 스토리텔링 (노란 잠수 밴 드라이브 착륙 · 빛나는 씨앗 전달 · 합동 씨앗 심기 · 물길 첫 생명 발견 카메라 팬 · 시범 선행 튜토리얼)
// 5) 황토 사암 빈 공터 시작 -> 단계별 생태계 개화 & 직접 나무 심기/밭 넓히기 권한 해금
import * as THREE from 'three';
import { instantiateGLB } from './petit-glb-loader.js';

const _box = new THREE.BoxGeometry(1, 1, 1);
const _sphere = new THREE.SphereGeometry(0.5, 16, 14);
const _cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 14);
const _cone = new THREE.ConeGeometry(0.5, 1, 14);
const _torus = new THREE.TorusGeometry(0.5, 0.12, 10, 22);
const _oct = new THREE.OctahedronGeometry(0.5, 0);

function mkMat(hex, rough = 0.52, metal = 0.06, emiHex = null, emiInt = 0, opacity = 1) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: rough,
    metalness: metal,
    emissive: emiHex ? new THREE.Color(emiHex) : new THREE.Color(0x000000),
    emissiveIntensity: emiInt,
    transparent: opacity < 1,
    opacity
  });
}

function addPart(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// ==================== STEP 1: 스토리 & 황토 공터 핵심 3D 프롭 빌더 ====================
export function buildYellowAquaVanMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'story_yellow_van', solidBuilding: true };
  const glb = instantiateGLB('vehicle_yellow_aqua_van', 1.0);
  if (glb) { g.add(glb.wrapper); return g; }

  const yellow = mkMat('#FFD95A', 0.34, 0.14, '#FFE66D', 0.08);
  const cream = mkMat('#FFF8E7', 0.45, 0.06);
  const glass = mkMat('#8BE9FD', 0.12, 0.25, '#72EFDD', 0.38, 0.86);
  const wood = mkMat('#A47148', 0.68);
  const dark = mkMat('#2C3338', 0.55, 0.18);
  const booster = mkMat('#48CAE4', 0.16, 0.32, '#72EFDD', 0.72);
  const blanket = mkMat('#FF8FA3', 0.62);

  // 둥글둥글 귀여운 노란 수중 캠핑카 몸체 + 상단 크림 투톤
  addPart(g, _box, yellow, 0, 1.12, 0, 0, 0, 0, 2.35, 1.32, 4.35);
  addPart(g, _box, cream, 0, 1.98, -0.1, 0, 0, 0, 2.15, 0.62, 3.85);
  // 전면 곡면 윈드실드 & 둥근 헤드라이트 2개
  addPart(g, _box, glass, 0, 1.82, 1.88, -0.16, 0, 0, 1.86, 0.68, 0.14);
  addPart(g, _sphere, mkMat('#FFFBEB', 0.15, 0.2, '#FFE66D', 0.78), -0.78, 1.04, 2.18, 0, 0, 0, 0.36, 0.36, 0.18);
  addPart(g, _sphere, mkMat('#FFFBEB', 0.15, 0.2, '#FFE66D', 0.78), 0.78, 1.04, 2.18, 0, 0, 0, 0.36, 0.36, 0.18);
  // 측면 둥근 잠수함 창문들
  for (const side of [-1, 1]) {
    for (const wz of [-1.05, 0.15, 1.15]) {
      addPart(g, _cyl, glass, side * 1.18, 1.65, wz, 0, 0, Math.PI / 2, 0.56, 0.10, 0.56);
    }
    // 바퀴 2개씩
    for (const tz of [-1.3, 1.35]) {
      addPart(g, _cyl, dark, side * 1.18, 0.48, tz, 0, 0, Math.PI / 2, 0.92, 0.34, 0.92);
      addPart(g, _cyl, cream, side * 1.30, 0.48, tz, 0, 0, Math.PI / 2, 0.46, 0.16, 0.46);
    }
  }
  // 지붕 나무 짐칸 + 돌돌 만 핑크 캠핑 담요 & 여행 가방
  addPart(g, _box, wood, 0, 2.38, -0.2, 0, 0, 0, 1.88, 0.12, 2.85);
  addPart(g, _cyl, blanket, -0.45, 2.66, -0.75, 0, 0, Math.PI / 2, 0.42, 0.85, 0.42);
  addPart(g, _box, mkMat('#52B788', 0.55), 0.42, 2.68, 0.28, 0, 0.15, 0, 0.78, 0.48, 0.62);
  // 후면 파란 별빛 물방울 부스터 2기!
  for (const bx of [-0.62, 0.62]) {
    addPart(g, _cyl, mkMat('#4A5568', 0.35, 0.45), bx, 1.24, -2.28, Math.PI / 2, 0, 0, 0.46, 0.45, 0.46);
    const jet = addPart(g, _cone, booster, bx, 1.24, -2.72, -Math.PI / 2, 0, 0, 0.42, 0.65, 0.42);
    if (!g.userData.jets) g.userData.jets = [];
    g.userData.jets.push(jet);
  }
  return g;
}

export function buildMovingBoxesAndCampSetMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'story_camp_set', solidBuilding: true };
  const glb = instantiateGLB('prop_moving_boxes_set', 1.0);
  if (glb) { g.add(glb.wrapper); return g; }

  const boxYel = mkMat('#F3C969', 0.72);
  const boxTape = mkMat('#FFF6D9', 0.65);
  const leafLogo = mkMat('#52B788', 0.45, 0.05, '#72EFDD', 0.12);
  const wood = mkMat('#B07D52', 0.68);
  const canvasChair = mkMat('#FFF8EE', 0.70);
  const teacup = mkMat('#72EFDD', 0.25, 0.15);

  // 1) 나뭇잎 로고가 찍힌 노란 이삿짐 상자 3개 더미
  addPart(g, _box, boxYel, -1.65, 0.46, -0.5, 0, 0.12, 0, 0.96, 0.92, 0.92);
  addPart(g, _box, leafLogo, -1.65, 0.46, -0.02, 0, 0.12, 0, 0.34, 0.34, 0.04);
  addPart(g, _box, boxYel, -0.68, 0.38, -0.65, 0, -0.18, 0, 0.82, 0.76, 0.78);
  addPart(g, _box, boxYel, -1.35, 1.22, -0.58, 0, 0.35, 0, 0.74, 0.64, 0.72);
  addPart(g, _box, boxTape, -1.35, 1.55, -0.58, 0, 0.35, 0, 0.76, 0.04, 0.18);

  // 2) 작은 캠핑 작업 책상 (우측)
  addPart(g, _box, wood, 1.65, 0.82, -0.4, 0, -0.1, 0, 1.45, 0.10, 0.82);
  for (const [lx, lz] of [[1.05, -0.72], [2.25, -0.72], [1.05, -0.08], [2.25, -0.08]]) {
    addPart(g, _cyl, wood, lx, 0.41, lz, 0, 0, 0, 0.09, 0.82, 0.09);
  }
  // 책상 위 공책과 파란 별 램프
  addPart(g, _box, mkMat('#FFFDF8', 0.6), 1.38, 0.90, -0.35, 0, 0.2, 0, 0.42, 0.06, 0.32);
  addPart(g, _sphere, mkMat('#FFE66D', 0.2, 0.2, '#FFE66D', 0.62), 2.02, 1.02, -0.45, 0, 0, 0, 0.28, 0.32, 0.28);

  // 3) 접이식 캠핑 테이블 & 캠핑 의자 2개 + 따뜻한 찻잔 2개!
  addPart(g, _cyl, wood, 0.1, 0.68, 1.15, 0, 0, 0, 1.28, 0.09, 1.28);
  addPart(g, _cyl, wood, 0.1, 0.34, 1.15, 0, 0, 0, 0.14, 0.68, 0.14);
  addPart(g, _cyl, teacup, -0.18, 0.82, 1.05, 0, 0, 0, 0.18, 0.18, 0.18);
  addPart(g, _cyl, teacup, 0.34, 0.82, 1.22, 0, 0, 0, 0.18, 0.18, 0.18);

  for (const [cx, cz, ry] of [[-0.95, 1.25, 1.4], [1.15, 1.25, -1.4]]) {
    const ch = new THREE.Group();
    ch.position.set(cx, 0, cz);
    ch.rotation.y = ry;
    addPart(ch, _box, canvasChair, 0, 0.45, 0, 0, 0, 0, 0.64, 0.08, 0.58);
    addPart(ch, _box, canvasChair, 0, 0.82, -0.26, -0.15, 0, 0, 0.64, 0.66, 0.08);
    addPart(ch, _cyl, wood, -0.26, 0.23, 0.22, 0, 0, 0, 0.06, 0.46, 0.06);
    addPart(ch, _cyl, wood, 0.26, 0.23, 0.22, 0, 0, 0, 0.06, 0.46, 0.06);
    addPart(ch, _cyl, wood, -0.26, 0.42, -0.24, 0, 0, 0, 0.06, 0.84, 0.06);
    addPart(ch, _cyl, wood, 0.26, 0.42, -0.24, 0, 0, 0, 0.06, 0.84, 0.06);
    g.add(ch);
  }
  return g;
}

export function buildWelcomeKioskMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'story_welcome_kiosk', solidBuilding: true };
  const glb = instantiateGLB('building_welcome_kiosk', 1.0);
  if (glb) { g.add(glb.wrapper); return g; }

  const wood = mkMat('#B07D52', 0.66);
  const cream = mkMat('#FFF8EB', 0.54);
  const yellow = mkMat('#FFD166', 0.42, 0.08, '#FFE66D', 0.14);
  const monitor = mkMat('#72EFDD', 0.18, 0.2, '#48CAE4', 0.58);
  const stamp = mkMat('#EF476F', 0.45);

  addPart(g, _box, cream, 0, 0.62, 0, 0, 0, 0, 3.2, 1.24, 1.85);
  addPart(g, _box, wood, 0, 1.26, 0.08, 0, 0, 0, 3.45, 0.12, 2.08);
  // 기둥 4개
  for (const [px, pz] of [[-1.48, -0.82], [1.48, -0.82], [-1.48, 0.82], [1.48, 0.82]]) {
    addPart(g, _cyl, wood, px, 2.05, pz, 0, 0, 0, 0.14, 1.65, 0.14);
  }
  // 노란/크림 줄무늬 차양 지붕
  for (let i = 0; i < 6; i++) {
    const sx = -1.35 + i * 0.54;
    addPart(g, _box, i % 2 === 0 ? yellow : cream, sx, 2.98, 0.12, 0.20, 0, 0, 0.54, 0.18, 2.45);
  }
  // 별 간판 + 카운터 모니터 & 빨간 도장
  addPart(g, _oct, mkMat('#FFE66D', 0.22, 0.42, '#FFD166', 0.55), 0, 3.65, 0.45, 0, 0, 0, 0.65, 0.65, 0.28);
  addPart(g, _box, monitor, -0.65, 1.62, 0.12, -0.1, 0.2, 0, 0.72, 0.52, 0.10);
  addPart(g, _cyl, stamp, 0.65, 1.44, 0.35, 0, 0, 0, 0.22, 0.24, 0.22);
  addPart(g, _sphere, wood, 0.65, 1.62, 0.35, 0, 0, 0, 0.20, 0.20, 0.20);
  return g;
}

export function buildGlowingAquaSeedMesh() {
  const g = new THREE.Group();
  const glb = instantiateGLB('prop_glowing_aqua_seed', 1.0);
  if (glb) { g.add(glb.wrapper); return g; }

  const orbMat = mkMat('#72EFDD', 0.12, 0.18, '#52E5B7', 0.85, 0.94);
  const coreMat = mkMat('#E0FFFA', 0.08, 0.1, '#FFFFFF', 0.95);
  const leafMat = mkMat('#52E5A8', 0.22, 0.1, '#72EFDD', 0.52);
  const ringMat = mkMat('#FFE66D', 0.2, 0.3, '#FFE66D', 0.72, 0.75);

  addPart(g, _sphere, orbMat, 0, 0.26, 0, 0, 0, 0, 0.44, 0.48, 0.44);
  addPart(g, _sphere, coreMat, 0, 0.26, 0, 0, 0, 0, 0.22, 0.24, 0.22);
  addPart(g, _sphere, leafMat, -0.14, 0.58, 0, 0, 0, 0.48, 0.24, 0.11, 0.14);
  addPart(g, _sphere, leafMat, 0.14, 0.60, 0, 0, 0, -0.48, 0.24, 0.11, 0.14);
  const halo = addPart(g, _torus, ringMat, 0, 0.28, 0, Math.PI * 0.35, 0, 0, 0.68, 0.68, 0.10);
  g.userData.halo = halo;
  return g;
}

export function buildCenterOchreAltarMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'wish_seed' };
  const glb = instantiateGLB('prop_center_seed_altar', 1.0);
  if (glb) { g.add(glb.wrapper); return g; }

  const ochreRim = mkMat('#D9AD6B', 0.76, 0.04);
  const creamStone = mkMat('#F3DFBA', 0.68, 0.04);
  const richSoil = mkMat('#4E3624', 0.92, 0.0);

  addPart(g, _cyl, ochreRim, 0, 0.14, 0, 0, 0, 0, 4.35, 0.28, 4.35);
  addPart(g, _torus, creamStone, 0, 0.30, 0, Math.PI / 2, 0, 0, 4.05, 4.05, 0.26);
  addPart(g, _cyl, richSoil, 0, 0.22, 0, 0, 0, 0, 3.65, 0.18, 3.65);
  return g;
}

// ==================== STEP 1 & STEP 2: 개성 만점 관절 애니메이션 NPC 빌더 (해리 · 뭉치 아저씨 · 도리) ====================
export function buildLivingNPCMesh(spec) {
  const root = new THREE.Group();
  root.userData = { interactKind: `living_npc_${spec.id}`, npcId: spec.id, npcName: spec.name };

  const glb = instantiateGLB(spec.glbKey, 1.0);
  if (glb) {
    root.add(glb.wrapper);
    root.userData.bodyRig = glb.wrapper;
    return root;
  }

  const rig = new THREE.Group();
  root.add(rig);

  const furMat = mkMat(spec.furHex, 0.56, 0.04);
  const bellyMat = mkMat(spec.bellyHex || '#FFFDF8', 0.58, 0.02);
  const shirtMat = mkMat(spec.shirtHex, 0.54, 0.06);
  const pantsMat = mkMat(spec.pantsHex || '#4A7C9B', 0.62, 0.04);
  const eyeMat = mkMat('#1E242B', 0.18, 0.2);
  const blushMat = mkMat('#FF8FA3', 0.5, 0, '#FF8FA3', 0.15);

  // 다리 (보행/달리기 시 앞뒤 스윙!)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.15, 0.36, 0);
  addPart(leftLeg, _cyl, pantsMat, 0, -0.14, 0, 0, 0, 0, 0.18, 0.28, 0.18);
  addPart(leftLeg, _sphere, furMat, 0, -0.30, 0.04, 0, 0, 0, 0.20, 0.14, 0.24);
  rig.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.15, 0.36, 0);
  addPart(rightLeg, _cyl, pantsMat, 0, -0.14, 0, 0, 0, 0, 0.18, 0.28, 0.18);
  addPart(rightLeg, _sphere, furMat, 0, -0.30, 0.04, 0, 0, 0, 0.20, 0.14, 0.24);
  rig.add(rightLeg);

  // 통통하고 귀여운 몸통
  addPart(rig, _sphere, shirtMat, 0, 0.66, 0, 0, 0, 0, 0.56, 0.62, 0.48);
  addPart(rig, _sphere, bellyMat, 0, 0.66, 0.18, 0, 0, 0, 0.32, 0.38, 0.18);

  // 팔 (달리기 스윙 · 인사 · 찻잔 들기 · 씨앗 들기!)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.34, 0.80, 0);
  addPart(leftArm, _cyl, shirtMat, 0, -0.14, 0, 0, 0, 0.15, 0.15, 0.30, 0.15);
  addPart(leftArm, _sphere, furMat, -0.04, -0.30, 0, 0, 0, 0, 0.16, 0.16, 0.16);
  rig.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.34, 0.80, 0);
  addPart(rightArm, _cyl, shirtMat, 0, -0.14, 0, 0, 0, -0.15, 0.15, 0.30, 0.15);
  addPart(rightArm, _sphere, furMat, 0.04, -0.30, 0, 0, 0, 0, 0.16, 0.16, 0.16);
  rig.add(rightArm);

  // 머리 & 표정
  const head = new THREE.Group();
  head.position.set(0, 1.18, 0);
  addPart(head, _sphere, furMat, 0, 0, 0, 0, 0, 0, 0.64, 0.58, 0.60);
  addPart(head, _sphere, bellyMat, 0, -0.06, 0.26, 0, 0, 0, 0.28, 0.20, 0.18);
  addPart(head, _sphere, eyeMat, -0.14, 0.05, 0.27, 0, 0, 0, 0.09, 0.11, 0.06);
  addPart(head, _sphere, eyeMat, 0.14, 0.05, 0.27, 0, 0, 0, 0.09, 0.11, 0.06);
  addPart(head, _sphere, blushMat, -0.23, -0.04, 0.22, 0, 0, 0, 0.11, 0.07, 0.05);
  addPart(head, _sphere, blushMat, 0.23, -0.04, 0.22, 0, 0, 0, 0.11, 0.07, 0.05);
  addPart(head, _sphere, mkMat('#3D2B24', 0.4), 0, -0.01, 0.34, 0, 0, 0, 0.08, 0.06, 0.06);
  rig.add(head);

  let earL = null;
  let earR = null;
  let tail = null;
  let teacupMesh = null;
  let seedHeldMesh = null;
  let bulbMesh = null;

  if (spec.id === 'haeri') {
    // 🐰 해리: 긴 분홍 토끼 귀 2개 + 몽실 꼬리
    earL = new THREE.Group();
    earL.position.set(-0.16, 0.26, -0.02);
    addPart(earL, _sphere, furMat, 0, 0.26, 0, 0, 0, 0.12, 0.16, 0.54, 0.12);
    addPart(earL, _sphere, mkMat('#FFB3C6', 0.5), 0, 0.24, 0.05, 0, 0, 0.12, 0.09, 0.38, 0.05);
    head.add(earL);

    earR = new THREE.Group();
    earR.position.set(0.16, 0.26, -0.02);
    addPart(earR, _sphere, furMat, 0, 0.26, 0, 0, 0, -0.12, 0.16, 0.54, 0.12);
    addPart(earR, _sphere, mkMat('#FFB3C6', 0.5), 0, 0.24, 0.05, 0, 0, -0.12, 0.09, 0.38, 0.05);
    head.add(earR);

    tail = addPart(rig, _sphere, mkMat('#FFFDF8', 0.6), 0, 0.46, -0.28, 0, 0, 0, 0.22, 0.22, 0.22);
  } else if (spec.id === 'mungchi') {
    // 🐶 뭉치 아저씨: 벙거지 모자 + 쳐진 강아지 귀 + 찻잔 + 빛나는 씨앗 + 머리 위 전구 💡
    const hatMat = mkMat('#E6CCA3', 0.65);
    const bandMat = mkMat('#38A395', 0.5);
    addPart(head, _cyl, hatMat, 0, 0.24, 0, 0, 0, 0, 0.78, 0.08, 0.78);
    addPart(head, _cyl, hatMat, 0, 0.38, 0, 0, 0, 0, 0.52, 0.26, 0.52);
    addPart(head, _cyl, bandMat, 0, 0.29, 0, 0, 0, 0, 0.54, 0.07, 0.54);
    earL = addPart(head, _sphere, mkMat('#EFECE6', 0.58), -0.32, -0.02, 0, 0, 0, 0.25, 0.16, 0.34, 0.18);
    earR = addPart(head, _sphere, mkMat('#EFECE6', 0.58), 0.32, -0.02, 0, 0, 0, -0.25, 0.16, 0.34, 0.18);
    tail = addPart(rig, _sphere, furMat, 0, 0.50, -0.28, 0, 0, 0, 0.24, 0.22, 0.26);

    teacupMesh = addPart(rightArm, _cyl, mkMat('#72EFDD', 0.22, 0.18), 0.05, -0.32, 0.12, 0, 0, 0, 0.14, 0.16, 0.14);
    seedHeldMesh = buildGlowingAquaSeedMesh();
    seedHeldMesh.position.set(0, 0.92, 0.44);
    seedHeldMesh.scale.setScalar(0.75);
    seedHeldMesh.visible = false;
    rig.add(seedHeldMesh);

    bulbMesh = addPart(head, _sphere, mkMat('#FFE66D', 0.14, 0.2, '#FFE66D', 0.95), 0, 0.78, 0, 0, 0, 0, 0.22, 0.26, 0.22);
    bulbMesh.visible = false;
  } else {
    // 🐿️ 도리: 둥근 다람쥐 귀 + 이마 고글 + 황금 별무늬가 박힌 풍성한 갈색 꼬리!
    earL = addPart(head, _sphere, furMat, -0.22, 0.24, 0, 0, 0, 0.2, 0.16, 0.18, 0.14);
    earR = addPart(head, _sphere, furMat, 0.22, 0.24, 0, 0, 0, -0.2, 0.16, 0.18, 0.14);
    addPart(head, _torus, mkMat('#48CAE4', 0.2, 0.35, '#72EFDD', 0.3), -0.12, 0.22, 0.24, 0, 0, 0, 0.16, 0.16, 0.06);
    addPart(head, _torus, mkMat('#48CAE4', 0.2, 0.35, '#72EFDD', 0.3), 0.12, 0.22, 0.24, 0, 0, 0, 0.16, 0.16, 0.06);

    tail = new THREE.Group();
    tail.position.set(0, 0.48, -0.26);
    addPart(tail, _sphere, mkMat('#A4643E', 0.62), 0, 0.28, -0.26, 0.35, 0, 0, 0.46, 0.72, 0.42);
    addPart(tail, _oct, mkMat('#FFE66D', 0.2, 0.3, '#FFD166', 0.65), 0, 0.36, -0.46, 0, 0, 0, 0.18, 0.18, 0.10);
    addPart(tail, _oct, mkMat('#FFE66D', 0.2, 0.3, '#FFD166', 0.65), -0.14, 0.18, -0.40, 0, 0, 0, 0.12, 0.12, 0.08);
    rig.add(tail);
  }

  root.userData.bodyRig = rig;
  root.userData.parts = { leftLeg, rightLeg, leftArm, rightArm, head, earL, earR, tail, teacupMesh, seedHeldMesh, bulbMesh };
  return root;
}

// ==================== STEP 3.4: 나무/수풀 뒤 도트 디더링 실루엣 투시(Dithered X-Ray Silhouette, _11.jpg) ====================
export function attachDitheredXRaySilhouette(avatarGroup) {
  if (!avatarGroup || avatarGroup.userData?.hasDitherSilhouette) return;
  const ditherMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color('#C4FFF4') },
      uRimColor: { value: new THREE.Color('#72EFDD') }
    },
    vertexShader: `
      varying vec3 vNormView;
      void main() {
        vNormView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform vec3 uRimColor;
      varying vec3 vNormView;
      void main() {
        // 4x4 스크린 스페이스 도트 디더링 망점 패턴 (_11.jpg 감성 그대로!)
        vec2 cell = mod(floor(gl_FragCoord.xy * 0.5), 4.0);
        int idx = int(cell.x) + int(cell.y) * 4;
        bool dotOn = (idx == 0 || idx == 2 || idx == 5 || idx == 7 || idx == 8 || idx == 10 || idx == 13 || idx == 15);
        if (!dotOn) discard;
        float rim = 1.0 - abs(vNormView.z);
        vec3 col = mix(uColor, uRimColor, rim * 0.6);
        gl_FragColor = vec4(col, 0.72);
      }
    `,
    transparent: true,
    depthTest: true,
    depthFunc: THREE.GreaterDepth,
    depthWrite: false
  });

  // 가벼운 캡슐형 주인공 실루엣 메쉬 (자기 머리카락과 겹치지 않게 살짝 안쪽에 배치 -> 나무/벽 뒤에 가려질 때만 도트 망점 투시!)
  const silGrp = new THREE.Group();
  silGrp.name = 'pp_dither_xray_silhouette';
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.20, 0.78, 12), ditherMat);
  body.position.y = 0.60;
  body.renderOrder = 25;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), ditherMat);
  head.position.y = 1.22;
  head.renderOrder = 25;
  silGrp.add(body, head);
  avatarGroup.add(silGrp);
  avatarGroup.userData.hasDitherSilhouette = true;
}

// ==================== 통합 컨트롤러: 살아 숨 쉬는 NPC AI + 시그니처 UI + 3D 스토리 컷신 + 황토 광장 단계 개화 ====================
export function createStoryAndLivingNPCController(ctx) {
  const {
    THREE: T,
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
    getWorldGroup,
    getWorldAvatarMesh,
    getPlanetRefs,
    getNpcEntities,
    getTreeEntities,
    farmGardenNav,
    petitFeatures,
    rebuildWorld,
    addInventoryItem,
    spawnBurst,
    spawnShockwaveRing,
    getOrganicShorelineZ,
    onPlantCustomTree,
    onExpandCustomFarmPlot
  } = ctx;

  // 상태 보장 (새 게임: 황토 공터 0단계부터 차근차근!)
  function ensureStoryState() {
    if (!state.story) {
      state.story = {
        stage: 0, // 0: 황토 공터 도착 & 친구들 인사, 1: 씨앗 심기/물주기, 2: 해리 나무 흔들기 & 첫 물길 생명, 3: 뭉치 첫 농사, 4: 나무·밭 직접 확장 권한, 5: 활짝 핀 아쿠아리아 왕국
        openingSeen: false,
        talkedDori: false,
        talkedHaeri: false,
        talkedMungchi: false,
        seedPlanted: false,
        wateredSprout: false,
        treeDemoSeen: false,
        harvestedFruitCount: 0,
        streamLifeSeen: false,
        farmDemoSeen: false,
        harvestedCropCount: 0,
        pinned: true,
        activeJournalTab: 'story',
        unlockedPhotoAlbum: false
      };
    }
    if (typeof state.story.stage !== 'number') state.story.stage = 0;
  }
  ensureStoryState();

  const storyWorldGroup = new T.Group();
  let yellowVanMesh = null;
  let campSetMesh = null;
  let welcomeKioskMesh = null;
  let centerAltarMesh = null;
  let glowingSeedPropMesh = null;
  let streamFishMesh = null;

  // STEP 2: 살아 숨 쉬는 핵심 지원단 NPC 3인 (해리 · 도리 · 뭉치 아저씨)
  const livingNPCs = [];
  const LIVING_NPC_SPECS = [
    {
      id: 'haeri',
      name: '해리',
      role: '에너자이저 토끼',
      glbKey: 'npc_haeri_bunny',
      archetype: 'energizer_runner',
      moveSpeed: 3.4,
      furHex: '#FFC8DD',
      bellyHex: '#FFF5F8',
      shirtHex: '#FFE066',
      pantsHex: '#5C9CE6',
      homeX: -6.2,
      homeZ: 5.5,
      waypoints: [[-6.5, 5.8], [5.8, 6.2], [7.8, -2.5], [-4.5, -5.2], [-9.2, 1.5], [1.5, 9.8]]
    },
    {
      id: 'dori',
      name: '도리',
      role: '꼼꼼 다람쥐 기술자',
      glbKey: 'npc_dori_squirrel',
      archetype: 'busy_short_stepper',
      moveSpeed: 1.5,
      furHex: '#B87449',
      bellyHex: '#FFF3E0',
      shirtHex: '#52B788',
      pantsHex: '#5C4033',
      homeX: 6.4,
      homeZ: 4.2,
      waypoints: [[5.2, 4.5], [8.8, 3.8], [7.6, 7.2], [4.8, 6.6], [8.2, 1.6]]
    },
    {
      id: 'mungchi',
      name: '뭉치 아저씨',
      role: '여유로운 강아지 촌장',
      glbKey: 'npc_mungchi_chief',
      archetype: 'leisurely_stroller',
      moveSpeed: 1.0,
      furHex: '#FAF7F2',
      bellyHex: '#FFFFFF',
      shirtHex: '#58A482',
      pantsHex: '#8C6D46',
      homeX: 1.8,
      homeZ: -5.4,
      waypoints: [[1.8, -5.4], [-3.8, -4.6], [-3.4, 3.2], [3.6, 3.0], [4.2, -3.5]]
    }
  ];

  // 기존 마을 NPC(포포·토토·코코·루나)도 움직이게 하는 상태 맵
  const ambientNpcAiMap = new Map();

  // 활성 대화 & 선택지 / 3D 컷신 상태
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
    kind: null, // 'opening_van' | 'seed_handoff' | 'seed_plant_group' | 'haeri_tree_demo' | 'stream_life_pan' | 'mungchi_farm_demo'
    elapsed: 0,
    duration: 5.0,
    savedYaw: 0,
    savedPitch: 16,
    savedDist: 7.4,
    onComplete: null,
    extra: null
  };

  let nearestTalkNpc = null;
  let journalOpen = false;
  let fingerGuideActive = false;

  // ==================== STEP 3: 현재 챕터 · 임무 목록 계산 (초등학생 눈높이 쉬운 한국어 100%!) ====================
  function getCurrentStoryQuests() {
    ensureStoryState();
    const st = state.story;
    const isDev = Boolean(state.devMode);
    const stage = isDev ? Math.max(st.stage, 5) : st.stage;

    const storyQuests = [
      {
        id: 'sq_0',
        chapter: '바다 마을 가꾸기',
        title: '바다 마을의 지원 친구들',
        location: '중앙 황토 광장',
        summary: '노란 수중 캠핑카를 타고 바닷속 새 마을에 도착했어요! 반갑게 맞아주는 도리, 해리, 뭉치 아저씨와 이야기를 나누며 첫걸음을 시작해 볼까요?',
        done: stage >= 1,
        targetFn: () => {
          if (!st.talkedDori) return getNpcTarget('dori', '도리와 인사하기');
          if (!st.talkedHaeri) return getNpcTarget('haeri', '해리와 인사하기');
          return getNpcTarget('mungchi', '뭉치 아저씨와 이야기하기');
        },
        steps: [
          { text: '도리와 인사하기', done: st.talkedDori || stage >= 1 },
          { text: '해리와 인사하기', done: st.talkedHaeri || stage >= 1 },
          { text: '뭉치 아저씨와 이야기하고 첫 씨앗 받기', done: st.seedPlanted || stage >= 1 }
        ]
      },
      {
        id: 'sq_1',
        chapter: '바다 마을 가꾸기',
        title: '첫 생명 씨앗에 물 주기',
        location: '중앙 둥근 화단',
        summary: '모두와 함께 정성껏 심은 바다 생명 씨앗이 목이 마르대요! 화단 앞에서 시원한 물을 주면 초록빛 잔디와 첫 과일나무가 쑥쑥 자라날 거예요.',
        done: stage >= 2,
        targetFn: () => ({ x: 0, z: 0, label: '중앙 둥근 화단' }),
        steps: [
          { text: '중앙 화단 새싹에 물 주기 (1/1)', done: st.wateredSprout || stage >= 2 }
        ]
      },
      {
        id: 'sq_2',
        chapter: '바다 마을 가꾸기',
        title: '해리의 나무 흔들기 & 첫 바다 친구',
        location: '황토 광장 과일나무',
        summary: '활발한 토끼 해리가 나무 흔드는 법을 먼저 보여줄 거예요! 달콤한 열매를 따면 맑은 물길에 귀여운 물고기 친구가 찾아온대요.',
        done: stage >= 3,
        targetFn: () => {
          const trees = getTreeEntities?.() || [];
          if (trees.length > 0) return { x: trees[0].x, z: trees[0].z, label: '과일나무 흔들기' };
          return getNpcTarget('haeri', '해리에게 가기');
        },
        steps: [
          { text: '해리의 나무 흔들기 시범 구경하기', done: st.treeDemoSeen || stage >= 3 },
          { text: `나무 흔들어 열매 따기 (${Math.min(2, st.harvestedFruitCount || 0)}/2)`, done: (st.harvestedFruitCount || 0) >= 2 || stage >= 3 },
          { text: '맑은 물길의 첫 물고기 만나기', done: st.streamLifeSeen || stage >= 3 }
        ]
      },
      {
        id: 'sq_3',
        chapter: '바다 마을 가꾸기',
        title: '뭉치 아저씨와 첫 텃밭 가꾸기',
        location: '서쪽 텃밭 공터',
        summary: '뭉치 아저씨가 흙을 파고 씨앗을 심어 물을 주는 시범을 보여줄 거예요! 나만의 첫 농작물을 수확해 마을을 더욱 풍성하게 만들어요.',
        done: stage >= 4,
        targetFn: () => ({ x: -19.6, z: 11.3, label: '서쪽 텃밭' }),
        steps: [
          { text: '뭉치 아저씨의 첫 밭 만들기 시범 보기', done: st.farmDemoSeen || stage >= 4 },
          { text: `텃밭 작물 수확하기 (${Math.min(2, st.harvestedCropCount || 0)}/2)`, done: (st.harvestedCropCount || 0) >= 2 || stage >= 4 }
        ]
      },
      {
        id: 'sq_4',
        chapter: '바다 마을 가꾸기',
        title: '내 손으로 나무 심고 밭 넓히기',
        location: '아쿠아리아 마을 전역',
        summary: '이제 빈 황토 공터 어디에든 새 과일나무를 심고 밭을 넓힐 수 있어요! 마을을 알록달록 꾸며 박물관·카페·서핑 해변까지 활짝 열어 보세요.',
        done: stage >= 5,
        targetFn: () => ({ x: -8.4, z: 11.4, label: '산호꽃 화원 & 농장' }),
        steps: [
          { text: '공터에 새 과일나무나 밭 직접 넓혀 보기', done: stage >= 5 },
          { text: '마을 친구들의 새 건물 구경하기', done: stage >= 5 }
        ]
      }
    ];

    const dailyQuests = [
      {
        id: 'dq_1',
        chapter: '매일 생활 임무',
        title: '마을 친구들과 반갑게 인사하기',
        location: '중앙 광장',
        summary: '뛰어노는 해리, 부지런한 도리, 여유로운 뭉치 아저씨에게 오늘도 반갑게 인사를 건네 보세요!',
        done: Boolean(st.talkedDori && st.talkedHaeri),
        targetFn: () => getNpcTarget('haeri', '해리 찾기'),
        steps: [
          { text: '친구 2명과 인사 나누기', done: Boolean(st.talkedDori && st.talkedHaeri) }
        ]
      },
      {
        id: 'dq_2',
        chapter: '매일 생활 임무',
        title: '알록달록 산호꽃 교배해 보기',
        location: '우측 산호꽃 화원',
        summary: '서로 다른 색깔의 산호꽃을 대각선으로 심고 물을 주면 반짝이는 희귀 유리 꽃잎이 피어난대요!',
        done: false,
        targetFn: () => ({ x: -8.4, z: 11.4, label: '산호꽃 화원' }),
        steps: [
          { text: '산호꽃 화원에서 꽃 심고 물 주기', done: false }
        ]
      }
    ];

    const activeQuest = storyQuests.find((q) => !q.done) || storyQuests[storyQuests.length - 1];
    return { storyQuests, dailyQuests, activeQuest };
  }

  function getNpcTarget(npcId, fallbackLabel) {
    const npc = livingNPCs.find((n) => n.id === npcId);
    if (npc) return { x: npc.x, z: npc.z, label: npc.name, npc };
    return { x: 0, z: 0, label: fallbackLabel || '중앙 광장' };
  }

  // ==================== STEP 3: 시그니처 UI 7종 DOM 마운트 ====================
  function mountStoryAndPetitUIDOM() {
    const gc = document.getElementById('game-container');
    if (!gc || document.getElementById('pp-petit-ux-root')) return;

    const root = document.createElement('div');
    root.id = 'pp-petit-ux-root';
    root.innerHTML = `
      <!-- STEP 3.1: 좌상단 휴대폰 아이콘(주황 선물 배지) + 수첩/핀 반투명 알약 + 무박스 플로팅 임무 트래커 (_10.jpg, _11.jpg, _29.jpg) -->
      <div id="pp-petit-tl-cluster">
        <div class="pp-petit-tl-row">
          <button type="button" id="pp-petit-phone-btn" class="pp-petit-phone-btn" title="휴대폰 열기">
            <span class="ph-ico">📱</span>
            <span class="ph-gift-dot" id="pp-phone-gift-dot">🎁</span>
          </button>
          <div class="pp-petit-pill-switch">
            <button type="button" id="pp-petit-journal-btn" class="pp-sw-book" title="임무 수첩 열기">📋</button>
            <button type="button" id="pp-petit-pin-btn" class="pp-sw-pin active" title="임무 고정 및 길 안내">📌</button>
          </div>
          <div class="pp-petit-mini-wallet">
            <span>🪙 <b id="pp-pt-gold">0</b></span>
            <button type="button" id="pp-pt-lv-btn" title="나무 성장 보기">🌱 Lv.<b id="pp-pt-lv">1</b></button>
          </div>
        </div>
        <div id="pp-floating-quest-tracker">
          <div class="pp-fqt-title" id="pp-fqt-title">
            <span class="pp-fqt-target-dot"></span>
            <span id="pp-fqt-title-txt">바다 마을의 지원 친구들</span>
          </div>
          <div class="pp-fqt-steps" id="pp-fqt-steps"></div>
        </div>
        <!-- STEP 5.4: 4단계 해금 시 공터에 직접 나무 심기 / 밭 넓히기 미니 버튼! -->
        <div id="pp-self-expand-bar" class="hidden">
          <button type="button" id="pp-btn-plant-tree-here">🌳 여기 나무 심기</button>
          <button type="button" id="pp-btn-expand-farm-here">🌾 여기 밭 넓히기</button>
        </div>
      </div>

      <!-- STEP 4.4: 좌상단 휴대폰 새 기능 해금 크림 알림 바 (_29.jpg) -->
      <div id="pp-phone-feature-toast" class="hidden">
        <span class="ico">📱</span>
        <span id="pp-phone-feature-txt">새로운 기능! 휴대폰에 [사진첩]이 생겼어요!</span>
      </div>

      <!-- STEP 4.4: 상단 중앙 몽글몽글 크림 구름 챕터 시작/완료 배너 (_09_2.jpg, _29.jpg) -->
      <div id="pp-chapter-cloud-banner" class="hidden">
        <span class="cloud-ico" id="pp-cloud-ico">🔓</span>
        <span class="cloud-txt" id="pp-cloud-txt">바다 마을 가꾸기 · 이야기 시작</span>
      </div>

      <!-- STEP 3.3: 목표 방향을 실시간 가리키는 노란 동그라미 과녁 포인터 (_10.jpg) -->
      <button type="button" id="pp-yellow-target-pointer" class="hidden" title="누르면 목표 지점까지 걸어가요">
        <span class="ytp-arrow" id="pp-ytp-arrow">▲</span>
        <span class="ytp-ring"><span class="ytp-core"></span></span>
        <span class="ytp-dist" id="pp-ytp-dist">12m</span>
      </button>

      <!-- STEP 3.3: NPC 옆 차콜 블랙 대화 캡슐 버튼 ([ 💬 도리 ], _11.jpg) -->
      <button type="button" id="pp-npc-talk-capsule" class="hidden">
        <span class="ntc-bubble">💬</span>
        <span class="ntc-pill" id="pp-ntc-name">도리</span>
      </button>

      <!-- STEP 4.1: 첫 걸음마 반투명 손가락 가이드 (조이스틱 위 안내) -->
      <div id="pp-finger-walk-guide" class="hidden">
        <div class="pp-fg-hand">👆</div>
        <div class="pp-fg-tip">왼쪽 동그라미를 움직여 앞쪽 친구들에게 걸어가 볼까요?</div>
      </div>

      <!-- STEP 4.1: 수채화 바다 은하 오프닝 프롤로그 & 컷신 스킵 배너 -->
      <div id="pp-opening-prologue" class="hidden">
        <div class="pp-op-card">
          <div class="pp-op-stars">✦ ✧ ★ ✧ ✦</div>
          <div class="pp-op-emblem">🚐🫧🌊</div>
          <h2 class="pp-op-title">반짝이는 바닷속 새 마을로 출발!</h2>
          <p class="pp-op-desc">노란 수중 캠핑카를 타고 뭉치 아저씨, 해리, 도리와 함께 나만의 따뜻한 바다 마을을 가꾸어 보아요.</p>
          <div class="pp-op-actions">
            <button type="button" id="pp-op-start-drive" class="pp-op-btn-main">🚐 노란 캠핑카 타고 출발!</button>
            <button type="button" id="pp-op-skip-all" class="pp-op-btn-sub">바로 광장 둘러보기 ⏭</button>
          </div>
        </div>
      </div>

      <button type="button" id="pp-story-cs-skip" class="hidden">장면 건너뛰기 ⏭</button>

      <!-- STEP 3.5 & STEP 4: 풀 3D 스토리 대화창 + 주인공 어깨 옆 우측 다크 캡슐 대화 선택지 UI (_20.jpg) -->
      <div id="pp-story-dialog-root" class="hidden">
        <div id="pp-story-choices-col" class="hidden"></div>
        <div class="pp-sd-box" id="pp-sd-box">
          <div class="pp-sd-speaker" id="pp-sd-speaker">뭉치 아저씨</div>
          <div class="pp-sd-text" id="pp-sd-text">어서 와요! 여기 황토 광장이 우리가 함께 꾸밀 첫 바다 마을이에요.</div>
          <div class="pp-sd-next-hint" id="pp-sd-next-hint">터치해서 계속 ▼</div>
        </div>
      </div>

      <!-- STEP 3.2: 3단 분할 전체화면 임무 수첩 모달 (_12.jpg 100% 재현!) -->
      <div id="pp-petit-journal-modal" class="hidden">
        <div class="pp-pj-shell">
          <!-- 좌측 다크 차콜 브라운 세로 탭 바 -->
          <div class="pp-pj-left-tabs">
            <button type="button" class="pp-pj-tab active" data-jtab="story">
              <span class="ico">📖</span>
              <span>이야기<br/>임무</span>
            </button>
            <button type="button" class="pp-pj-tab" data-jtab="daily">
              <span class="ico">📝</span>
              <span>매일<br/>임무</span>
            </button>
          </div>
          <!-- 중앙 아코디언 임무 리스트 컬럼 -->
          <div class="pp-pj-mid-list">
            <div class="pp-pj-chapter-pill" id="pp-pj-chapter-pill">🌱 바다 마을 가꾸기 ▼</div>
            <div class="pp-pj-cards" id="pp-pj-cards"></div>
          </div>
          <!-- 우측 임무 상세 패널 -->
          <div class="pp-pj-right-detail">
            <button type="button" id="pp-pj-close" class="pp-pj-close" aria-label="임무 수첩 닫기">✖</button>
            <div class="pp-pj-detail-head">
              <h3 id="pp-pj-d-title">바다 마을의 지원 친구들</h3>
              <div class="pp-pj-loc" id="pp-pj-d-loc">📍 중앙 황토 광장</div>
            </div>
            <div class="pp-pj-checklist" id="pp-pj-d-steps"></div>
            <p class="pp-pj-summary" id="pp-pj-d-summary"></p>
            <div class="pp-pj-detail-foot">
              <button type="button" id="pp-pj-track-btn" class="pp-pj-track-btn">🎯 임무 길 안내</button>
            </div>
          </div>
        </div>
      </div>
    `;
    gc.appendChild(root);

    // 이벤트 연결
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

    document.getElementById('pp-yellow-target-pointer')?.addEventListener('click', () => {
      const { activeQuest } = getCurrentStoryQuests();
      const tgt = activeQuest?.targetFn?.();
      if (tgt) {
        farmGardenNav?.startAutoWalkTo(tgt.x, tgt.z, tgt.label || activeQuest.title, 2.3);
      }
    });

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
      setFieldHUDVisible(true);
      showCloudChapterBanner('🔓', '바다 마을 가꾸기 · 이야기 시작');
      showFingerWalkGuide();
    });

    document.getElementById('pp-story-cs-skip')?.addEventListener('click', finishActiveStoryCutscene);

    // STEP 5.4: 4단계 해금 시 공터에 직접 나무 심기 / 밭 넓히기 버튼
    document.getElementById('pp-btn-plant-tree-here')?.addEventListener('click', () => {
      if (typeof onPlantCustomTree === 'function') {
        const ok = onPlantCustomTree(player.pos.x + Math.sin(player.facingYaw) * 2.2, player.pos.z + Math.cos(player.facingYaw) * 2.2);
        if (ok && state.story.stage === 4) {
          advanceStoryStage(5, '축하해요! 내 손으로 가꾼 풍성한 바다 마을이 활짝 열렸어요!');
        }
      }
    });
    document.getElementById('pp-btn-expand-farm-here')?.addEventListener('click', () => {
      if (typeof onExpandCustomFarmPlot === 'function') {
        const ok = onExpandCustomFarmPlot(player.pos.x + Math.sin(player.facingYaw) * 2.4, player.pos.z + Math.cos(player.facingYaw) * 2.4);
        if (ok && state.story.stage === 4) {
          advanceStoryStage(5, '축하해요! 내 손으로 넓힌 텃밭과 함께 마을 구역이 활짝 열렸어요!');
        }
      }
    });

    refreshFloatingQuestTracker();
  }

  // ==================== 구름 배너 · 새 기능 알림 · 손가락 가이드 ====================
  let cloudTimer = null;
  function showCloudChapterBanner(ico, text) {
    const el = document.getElementById('pp-chapter-cloud-banner');
    const iEl = document.getElementById('pp-cloud-ico');
    const tEl = document.getElementById('pp-cloud-txt');
    if (!el || !iEl || !tEl) return;
    iEl.textContent = ico;
    tEl.textContent = text;
    el.classList.remove('hidden');
    clearTimeout(cloudTimer);
    cloudTimer = setTimeout(() => el.classList.add('hidden'), 3400);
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
    featToastTimer = setTimeout(() => el.classList.add('hidden'), 4200);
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

  // ==================== 좌상단 무박스 플로팅 트래커 & 3단 임무 수첩 모달 렌더링 ====================
  function refreshFloatingQuestTracker() {
    const { activeQuest } = getCurrentStoryQuests();
    const titleEl = document.getElementById('pp-fqt-title-txt');
    const stepsEl = document.getElementById('pp-fqt-steps');
    const goldEl = document.getElementById('pp-pt-gold');
    const lvEl = document.getElementById('pp-pt-lv');
    if (goldEl) goldEl.textContent = Math.floor(state.coins ?? state.gold ?? 0).toLocaleString('ko-KR');
    if (lvEl) lvEl.textContent = String(Math.max(state.playerLevel || 1, state.worldTree?.level || 1));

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
    }
  }

  let selectedJournalQuestId = null;
  function openPetitJournal() {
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
    if (chapPill) chapPill.textContent = tab === 'daily' ? '☀️ 매일 생활 임무 ▼' : '🌱 바다 마을 가꾸기 ▼';

    let sel = list.find((q) => q.id === selectedJournalQuestId) || list.find((q) => !q.done) || list[0];
    selectedJournalQuestId = sel?.id;

    const cardsEl = document.getElementById('pp-pj-cards');
    if (cardsEl) {
      cardsEl.innerHTML = list.map((q) => `
        <button type="button" class="pp-pj-card ${q.id === sel.id ? 'active' : ''} ${q.done ? 'done' : ''}" data-qid="${q.id}">
          <div class="c-top">
            <span class="c-title">${q.title}</span>
            <span class="c-dot">${q.done ? '✔' : '🎯'}</span>
          </div>
          <div class="c-loc">📍 ${q.location}</div>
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
      if (lEl) lEl.textContent = `📍 ${sel.location}`;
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
        trkBtn.textContent = walking ? '🛑 길 안내 취소' : '🎯 임무 길 안내';
        trkBtn.onclick = () => {
          if (farmGardenNav?.isAutoWalking?.()) {
            farmGardenNav.cancelAutoWalk(false);
          } else {
            const tgt = sel.targetFn?.();
            if (tgt) {
              closePetitJournal();
              farmGardenNav?.startAutoWalkTo(tgt.x, tgt.z, tgt.label || sel.title, 2.3);
            }
          }
        };
      }
    }
  }

  // ==================== STEP 1, 2, 5: 황토 공터 프롭 & 살아 숨 쉬는 NPC 3인 스폰 ====================
  function syncOchreGroundUniform() {
    const prefs = getPlanetRefs?.();
    if (!prefs?.waterUniforms?.uOchreRatio) return;
    if (state.devMode) {
      prefs.waterUniforms.uOchreRatio.value = 0.0;
      return;
    }
    const stg = state.story?.stage || 0;
    const targetOchre = stg <= 0 ? 1.0 : stg === 1 ? 0.68 : stg === 2 ? 0.42 : stg === 3 ? 0.20 : 0.0;
    prefs.waterUniforms.uOchreRatio.value = targetOchre;
  }

  function rebuildStoryWorld() {
    ensureStoryState();
    const wg = getWorldGroup?.();
    if (!wg) return;

    while (storyWorldGroup.children.length) {
      storyWorldGroup.remove(storyWorldGroup.children[0]);
    }
    livingNPCs.length = 0;
    yellowVanMesh = null;
    campSetMesh = null;
    welcomeKioskMesh = null;
    centerAltarMesh = null;
    glowingSeedPropMesh = null;
    streamFishMesh = null;

    if (state.currentZone !== 'planet') {
      refreshFloatingQuestTracker();
      return;
    }
    if (!wg.children.includes(storyWorldGroup)) {
      wg.add(storyWorldGroup);
    }

    syncOchreGroundUniform();

    // 1) 중앙 황토 화단 (0, 0) — 씨앗을 심기 전에도 광장 중심 랜드마크로 자리잡음!
    centerAltarMesh = buildCenterOchreAltarMesh();
    centerAltarMesh.position.set(0, getTerrainHeightWorld(0, 0), 0);
    storyWorldGroup.add(centerAltarMesh);

    // 2) 노란 수중 캠핑카 잠수 밴 (광장 우측 주차)
    yellowVanMesh = buildYellowAquaVanMesh();
    yellowVanMesh.position.set(9.8, getTerrainHeightWorld(9.8, 3.2), 3.2);
    yellowVanMesh.rotation.y = -0.68;
    storyWorldGroup.add(yellowVanMesh);

    // 3) 나뭇잎 이삿짐 상자 & 캠핑 테이블/의자 세트
    campSetMesh = buildMovingBoxesAndCampSetMesh();
    campSetMesh.position.set(5.4, getTerrainHeightWorld(5.4, 5.6), 5.6);
    campSetMesh.rotation.y = -0.42;
    storyWorldGroup.add(campSetMesh);

    // 4) 노란 차양막 마을 안내 등록처 부스
    welcomeKioskMesh = buildWelcomeKioskMesh();
    welcomeKioskMesh.position.set(-6.8, getTerrainHeightWorld(-6.8, -6.2), -6.2);
    welcomeKioskMesh.rotation.y = 0.45;
    storyWorldGroup.add(welcomeKioskMesh);

    // 5) 개성 만점 핵심 지원단 NPC 3인 스폰 (해리 · 도리 · 뭉치 아저씨)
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
        yaw: 0,
        wpIndex: 1 % sp.waypoints.length,
        mode: 'move', // 'move' | 'idle_emote' | 'chatting'
        modeTimer: 1.5 + Math.random() * 2.0,
        animPhase: Math.random() * 6.28,
        emoteKind: 'wave'
      });
    }

    // 6) 주인공에게 도트 디더링 X-Ray 투시 실루엣 자동 부착 (_11.jpg)
    const av = getWorldAvatarMesh?.();
    if (av) attachDitheredXRaySilhouette(av);

    refreshFloatingQuestTracker();
  }

  function getStorySolidMeshes() {
    const out = [];
    if (state.currentZone !== 'planet') return out;
    if (yellowVanMesh) out.push(yellowVanMesh);
    if (campSetMesh) out.push(campSetMesh);
    if (welcomeKioskMesh) out.push(welcomeKioskMesh);
    return out;
  }

  // ==================== STEP 3.5 & STEP 4: 대화창 · 우측 다크 캡슐 선택지 · 3D 컷신 시퀀스 ====================
  function openStoryDialogue(npcObj, speaker, lines, choices = null, onDone = null) {
    dialogueState.active = true;
    dialogueState.npc = npcObj;
    dialogueState.speaker = speaker;
    dialogueState.lines = Array.isArray(lines) ? lines : [String(lines)];
    dialogueState.lineIdx = 0;
    dialogueState.choices = choices;
    dialogueState.onDone = onDone;

    if (npcObj) npcObj.mode = 'chatting';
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
    if (npc) {
      npc.mode = 'move';
      npc.modeTimer = 2.0;
    }
    document.getElementById('pp-story-dialog-root')?.classList.add('hidden');
    document.getElementById('pp-story-choices-col')?.classList.add('hidden');
    if (!storyCutscene.active) setFieldHUDVisible(true);
    if (runCallback && typeof cb === 'function') cb();
  }

  // NPC 클릭 시 대화 분기 (초등학생도 술술 읽히는 따뜻한 일상 말투!)
  function startLivingNpcConversation(npc) {
    hideFingerWalkGuide();
    const st = state.story;

    if (npc.id === 'dori') {
      st.talkedDori = true;
      saveState();
      refreshFloatingQuestTracker();
      openStoryDialogue(
        npc,
        '🐿️ 도리',
        [
          '총총총! 어서 와요! 나는 이삿짐과 작업 책상을 챙기는 다람쥐 도리예요.',
          '노란 캠핑카에 싣고 온 짐을 정리하고 있었어요! 궁금한 게 있으면 언제든 불러 주세요.'
        ],
        [
          { label: '열심히 정리하고 있구나! 고마워!', reply: '헤헤, 칭찬받으니까 꼬리가 더 살랑거리네요! 뭉치 아저씨도 중앙 화단 쪽에서 기다리고 있어요!' },
          { label: '이삿짐 상자 안에는 뭐가 들었어?', reply: '따뜻한 찻잔이랑 삽, 물뿌리개처럼 마을을 꾸밀 멋진 도구들이 잔뜩 들어 있답니다!' }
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
          '🐰 해리',
          [
            '야호! 봐봐, 벌써 초록 잔디랑 첫 과일나무가 자랐어!',
            '내가 먼저 달려가서 나무 흔드는 법을 멋지게 보여줄게! 잘 따라와 봐!'
          ],
          null,
          () => startHaeriTreeShakeDemoCutscene()
        );
        return;
      }
      openStoryDialogue(
        npc,
        '🐰 해리',
        [
          '폴짝! 반가워! 나는 달리기랑 나무 흔들기를 제일 좋아하는 토끼 해리야!',
          '아직은 넓은 황토 공터지만, 우리 힘으로 금방 알록달록 멋진 바다 마을을 만들 수 있을 거야!'
        ],
        [
          { label: '해리처럼 신나게 뛰어다니고 싶어!', reply: '좋아! 오른쪽 아래 달리기 버튼이나 방향키로 신나게 달려 봐! 뭉치 아저씨에게도 꼭 인사해 줘!' },
          { label: '여기 바닷속 공기가 참 상쾌하다!', reply: '맞아맞아! 반짝이는 물결을 보면 기분이 절로 좋아지지? 얼른 첫 씨앗을 심어 보자!' }
        ]
      );
      return;
    }

    // 뭉치 아저씨 (촌장)
    st.talkedMungchi = true;
    saveState();
    refreshFloatingQuestTracker();

    if (st.stage === 0 && !st.seedPlanted) {
      openStoryDialogue(
        npc,
        '🐶 뭉치 아저씨',
        [
          '허허, 드디어 우리 새 바다 마을에 잘 도착했군요! 따뜻한 차 한 잔 마시며 잠깐 이야기해 볼까요?',
          '텅 빈 황토 광장을 보니 가슴이 두근거리지 않나요? 어떤 바다 마을로 가꾸어 보고 싶어요?'
        ],
        [
          {
            label: '나도 얼른 멋진 바다 마을로 꾸미고 싶어!',
            reply: '그 반짝이는 눈빛이 정말 마음에 들어요! 자, 마을의 첫 숨결이 될 「바다 생명 씨앗」을 소중히 건네줄게요!'
          },
          {
            label: '이루고 싶은 게 잔뜩 있어!',
            reply: '호호, 멋진 꿈이 가득하군요! 도리랑 해리도 응원하고 있으니, 먼저 이 빛나는 「바다 생명 씨앗」부터 심어 볼까요?'
          },
          {
            label: '음, 아직은 조금 떨려...',
            reply: '괜찮아요, 천천히 한 걸음씩 함께 하면 돼요! 먼저 내 두 손에 담긴 이 빛나는 씨앗을 받아 보아요.'
          }
        ],
        () => startSeedHandoffThenGroupPlantCutscene()
      );
      return;
    }

    if (st.stage === 3 && !st.farmDemoSeen) {
      openStoryDialogue(
        npc,
        '🐶 뭉치 아저씨',
        [
          '물길에 귀여운 물고기 친구가 찾아온 걸 보니 마음이 참 따뜻해지네요!',
          '이번엔 서쪽 공터에 첫 텃밭을 만들어 볼까요? 내가 먼저 삽으로 흙을 파고 씨앗을 심는 시범을 보여줄게요!'
        ],
        null,
        () => startMungchiFarmDemoCutscene()
      );
      return;
    }

    openStoryDialogue(
      npc,
      '🐶 뭉치 아저씨',
      [
        '오늘도 바닷속 햇살이 참 포근하네요. 천천히 나무도 심고, 꽃밭도 가꾸며 즐거운 하루 보내요!',
        st.stage >= 4 ? '이제 왼쪽 아래 버튼으로 공터에 새 나무와 밭을 직접 더 놓을 수 있답니다!' : '왼쪽 위 임무 수첩을 열어 보면 다음에 할 일이 한눈에 보인답니다.'
      ]
    );
  }

  // ==================== STEP 4 & 5: 3D 스토리 애니메이션 컷신 엔진 ====================
  function beginStoryCutscene(kind, duration, onComplete, extra = null) {
    storyCutscene.active = true;
    storyCutscene.kind = kind;
    storyCutscene.elapsed = 0;
    storyCutscene.duration = duration;
    storyCutscene.savedYaw = camRig.targetYaw;
    storyCutscene.savedPitch = camRig.targetPitchDeg;
    storyCutscene.savedDist = camRig.targetDist;
    storyCutscene.onComplete = onComplete;
    storyCutscene.extra = extra;
    setFieldHUDVisible(false);
    document.getElementById('pp-story-cs-skip')?.classList.remove('hidden');
  }

  function finishActiveStoryCutscene() {
    if (!storyCutscene.active) return;
    const kind = storyCutscene.kind;
    const cb = storyCutscene.onComplete;
    storyCutscene.active = false;
    storyCutscene.kind = null;
    storyCutscene.onComplete = null;
    document.getElementById('pp-story-cs-skip')?.classList.add('hidden');
    document.getElementById('pp-story-dialog-root')?.classList.add('hidden');

    // 임시 컷신 소품 정리
    if (glowingSeedPropMesh) {
      storyWorldGroup.remove(glowingSeedPropMesh);
      glowingSeedPropMesh = null;
    }
    if (streamFishMesh) {
      storyWorldGroup.remove(streamFishMesh);
      streamFishMesh = null;
    }
    // 뭉치 씨앗 들기 / 전구 복원
    const mungchi = livingNPCs.find((n) => n.id === 'mungchi');
    if (mungchi?.mesh?.userData?.parts?.seedHeldMesh) {
      mungchi.mesh.userData.parts.seedHeldMesh.visible = false;
    }
    if (yellowVanMesh && kind === 'opening_van') {
      yellowVanMesh.position.set(9.8, getTerrainHeightWorld(9.8, 3.2), 3.2);
      yellowVanMesh.rotation.set(0, -0.68, 0);
    }
    for (const n of livingNPCs) {
      if (n.mode === 'cutscene') n.mode = 'move';
    }

    camRig.targetYaw = storyCutscene.savedYaw;
    camRig.targetPitchDeg = storyCutscene.savedPitch;
    camRig.targetDist = storyCutscene.savedDist;
    setFieldHUDVisible(true);
    if (typeof cb === 'function') cb();
  }

  // ① 오프닝: 노란 수중 캠핑카 잠수 밴 드라이브 & 도시 투어 착륙 컷신!
  function playOpeningIfNeeded() {
    ensureStoryState();
    if (state.story.openingSeen || state.devMode || state.currentZone !== 'planet') return;
    setFieldHUDVisible(false);
    document.getElementById('pp-opening-prologue')?.classList.remove('hidden');
  }

  function startOpeningVanDriveCutscene() {
    state.story.openingSeen = true;
    saveState();
    showInlineCutsceneSubtitle('🚐 노란 수중 캠핑카', '반짝이는 산호초와 물결을 가로질러 우리만의 바닷속 황토 광장에 착륙하고 있어요!');
    beginStoryCutscene('opening_van', 4.6, () => {
      showCloudChapterBanner('🔓', '바다 마을 가꾸기 · 이야기 시작');
      showFingerWalkGuide();
      refreshFloatingQuestTracker();
    });
  }

  // ② 빛나는 생명 씨앗 전달 (_22.jpg) ➔ 모두가 둘러싸고 함께 심는 합동 애니메이션 (_23.jpg)!
  function startSeedHandoffThenGroupPlantCutscene() {
    const mungchi = livingNPCs.find((n) => n.id === 'mungchi');
    if (mungchi) {
      mungchi.mode = 'cutscene';
      if (mungchi.mesh?.userData?.parts?.seedHeldMesh) mungchi.mesh.userData.parts.seedHeldMesh.visible = true;
      if (mungchi.mesh?.userData?.parts?.bulbMesh) mungchi.mesh.userData.parts.bulbMesh.visible = true;
    }
    showInlineCutsceneSubtitle('🐶 뭉치 아저씨', '자, 초록빛으로 반짝이는 「바다 생명 씨앗」이에요! 이제 모두 함께 광장 가운데 화단에 심어 볼까요?');

    beginStoryCutscene('seed_handoff', 3.0, () => {
      if (mungchi?.mesh?.userData?.parts?.bulbMesh) mungchi.mesh.userData.parts.bulbMesh.visible = false;
      startGroupSeedPlantingCutscene();
    });
  }

  function startGroupSeedPlantingCutscene() {
    // 뭉치 · 해리 · 도리가 중앙 둥근 화단 둘레에 빙 둘러서서 지켜보는 가운데 주인공이 씨앗을 심음 (_23.jpg)!
    const ringPos = [
      { id: 'mungchi', x: -2.6, z: -1.8 },
      { id: 'haeri', x: 2.6, z: -1.6 },
      { id: 'dori', x: 2.4, z: 2.1 }
    ];
    for (const rp of ringPos) {
      const npc = livingNPCs.find((n) => n.id === rp.id);
      if (npc) {
        npc.mode = 'cutscene';
        npc.x = rp.x;
        npc.z = rp.z;
        npc.yaw = Math.atan2(-rp.x, -rp.z);
        npc.mesh.position.set(rp.x, getTerrainHeightWorld(rp.x, rp.z), rp.z);
        npc.mesh.rotation.y = npc.yaw;
      }
    }
    player.pos.set(0, getTerrainHeightWorld(0, 2.4), 2.4);
    player.facingYaw = Math.PI;

    glowingSeedPropMesh = buildGlowingAquaSeedMesh();
    glowingSeedPropMesh.position.set(0, getTerrainHeightWorld(0, 0) + 1.15, 0);
    storyWorldGroup.add(glowingSeedPropMesh);

    showInlineCutsceneSubtitle('🌱 모두 함께 씨앗 심기', '뭉치 아저씨, 해리, 도리가 지켜보는 가운데 빛나는 씨앗을 흙 속에 정성껏 심고 토닥였어요!');
    beginStoryCutscene('seed_plant_group', 3.6, () => {
      state.story.seedPlanted = true;
      if ((state.worldTree?.level || 0) < 1) {
        state.worldTree = state.worldTree || { level: 1, exp: 0, waterCount: 0, composite: { water: 0, crop: 0, plank_gem: 0, fish: 0 }, dna: { forest: 0, sea: 0, mineral: 0, blossom: 0 } };
        state.worldTree.level = 1;
      }
      addInventoryItem('pure_water', 2);
      state.wateringCanCharges = Math.max(state.wateringCanCharges || 0, 5);
      advanceStoryStage(1, '🌱 첫 바다 생명 씨앗을 심었어요! 이제 화단 앞에서 시원한 물을 주세요!');
      spawnShockwaveRing(new T.Vector3(0, getTerrainHeightWorld(0, 0), 0), '#72EFDD', 0.4, 5.2, 1.0, 0.10);
      spawnBurst(new T.Vector3(0, getTerrainHeightWorld(0, 0) + 0.6, 0), '#FFE66D', 28);
      rebuildWorld();
    });
  }

  // ③ 시범 선행 2단계: 해리가 먼저 나무로 달려가 흔들어 열매를 떨어뜨리는 3D 시범 애니메이션!
  function startHaeriTreeShakeDemoCutscene() {
    const trees = getTreeEntities?.() || [];
    const targetTree = trees[0] || { x: -7.5, z: -3.5, baseY: getTerrainHeightWorld(-7.5, -3.5) };
    const haeri = livingNPCs.find((n) => n.id === 'haeri');
    if (haeri) haeri.mode = 'cutscene';
    showInlineCutsceneSubtitle('🐰 해리의 시범', '이렇게 나무 앞으로 달려가서 두 손으로 톡톡 흔들면 달콤한 열매가 통통 떨어진대! 자, 이제 네 차례야!');
    beginStoryCutscene('haeri_tree_demo', 3.4, () => {
      state.story.treeDemoSeen = true;
      saveState();
      refreshFloatingQuestTracker();
      showToast('🌳 이제 나무 앞에서 버튼을 눌러 열매를 2번 따 보세요!');
    }, { tree: targetTree });
  }

  // ④ 물길 첫 생명(물고기) 발견 원거리 카메라 팬 애니메이션 (_26.jpg 완벽 재현!)
  function startStreamFirstLifeDiscoveryCutscene() {
    const shoreZ = getOrganicShorelineZ(2.0) + 2.8;
    const fx = 2.0;
    const fishGrp = new T.Group();
    const fBody = addPart(fishGrp, _sphere, mkMat('#FF8FA3', 0.22, 0.25, '#FFE66D', 0.35), 0, 0, 0, 0, 0, 0, 0.45, 0.34, 0.85);
    addPart(fishGrp, _cone, mkMat('#72EFDD', 0.25, 0.15, '#48CAE4', 0.3), 0, 0, -0.52, Math.PI / 2, 0, 0, 0.32, 0.42, 0.14);
    fishGrp.position.set(fx, -0.1, shoreZ);
    fishGrp.userData.body = fBody;
    storyWorldGroup.add(fishGrp);
    streamFishMesh = fishGrp;

    showInlineCutsceneSubtitle(
      '🐶 뭉치 아저씨',
      '와아, 대성공이에요! 우리 마을 물길에 귀여운 새 생명이 찾아왔어요! 마을이 아주 건강하게 자라고 있네요——'
    );
    beginStoryCutscene('stream_life_pan', 4.2, () => {
      state.story.streamLifeSeen = true;
      state.story.unlockedPhotoAlbum = true;
      advanceStoryStage(3, '🐟 맑은 물길에 첫 바다 친구가 찾아왔어요! 이제 뭉치 아저씨와 첫 텃밭을 만들어 볼까요?');
      showPhoneFeatureUnlockToast('새로운 기능! 휴대폰에 [사진첩]이 생겼어요!');
    }, { x: fx, z: shoreZ });
  }

  // ⑤ 시범 선행 3단계: 뭉치 아저씨가 첫 텃밭 갈기 -> 씨앗 심기 -> 물주기 시범 컷신!
  function startMungchiFarmDemoCutscene() {
    const mungchi = livingNPCs.find((n) => n.id === 'mungchi');
    if (mungchi) mungchi.mode = 'cutscene';
    showInlineCutsceneSubtitle('🐶 뭉치 아저씨의 시범', '삽으로 폭신하게 흙을 파고, 씨앗을 톡 넣고, 시원한 물을 뿌려 주면 금방 맛있는 작물이 자란답니다!');
    beginStoryCutscene('mungchi_farm_demo', 3.5, () => {
      state.story.farmDemoSeen = true;
      saveState();
      refreshFloatingQuestTracker();
      showToast('🌾 이제 서쪽 텃밭에서 작물을 2번 수확해 보세요!');
    }, { x: -19.6, z: 9.8 });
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

  function advanceStoryStage(nextStage, toastMsg = '') {
    ensureStoryState();
    if (nextStage > state.story.stage) {
      state.story.stage = nextStage;
      syncOchreGroundUniform();
      saveState();
      refreshFloatingQuestTracker();
      showCloudChapterBanner('✔', `바다 마을 가꾸기 · ${nextStage}단계 완료!`);
      if (toastMsg) showToast(toastMsg);
    }
  }

  // 외부 게임플레이 이벤트 Hook (물주기 / 열매 수확 / 작물 수확 시 스토리 자동 진행!)
  function onWorldTreeWateredOrGrown() {
    ensureStoryState();
    if (state.story.stage <= 1 && !state.story.wateredSprout) {
      state.story.wateredSprout = true;
      advanceStoryStage(2, '🌿 황토 공터에 첫 초록 잔디와 과일나무가 피어났어요! 토끼 해리에게 가 보세요!');
    }
  }

  function onTreeFruitHarvested() {
    ensureStoryState();
    state.story.harvestedFruitCount = (state.story.harvestedFruitCount || 0) + 1;
    saveState();
    refreshFloatingQuestTracker();
    if (state.story.stage === 2 && state.story.harvestedFruitCount >= 2 && !state.story.streamLifeSeen) {
      setTimeout(() => startStreamFirstLifeDiscoveryCutscene(), 650);
    }
  }

  function onFarmCropHarvested() {
    ensureStoryState();
    state.story.harvestedCropCount = (state.story.harvestedCropCount || 0) + 1;
    saveState();
    refreshFloatingQuestTracker();
    if (state.story.stage === 3 && state.story.harvestedCropCount >= 2) {
      advanceStoryStage(4, '🎉 첫 농사 성공! 이제 왼쪽 아래 버튼으로 공터에 새 나무와 밭을 직접 넓힐 수 있어요!');
      showPhoneFeatureUnlockToast('새로운 권한! 빈 황토 공터에 [나무 심기 · 밭 넓히기]가 열렸어요!');
    }
  }

  // ==================== 매 프레임 틱: 살아 숨 쉬는 NPC 4대 성격 AI · 노란 과녁 포인터 · 검은 대화 캡슐 · 3D 컷신 카메라 ====================
  function tickStoryAndLivingNPCs(dt, tSec, manualMoved) {
    if (manualMoved) hideFingerWalkGuide();
    syncOchreGroundUniform();

    const goldEl = document.getElementById('pp-pt-gold');
    const lvEl = document.getElementById('pp-pt-lv');
    if (goldEl) goldEl.textContent = Math.floor(state.coins ?? state.gold ?? 0).toLocaleString('ko-KR');
    if (lvEl) lvEl.textContent = String(Math.max(state.playerLevel || 1, state.worldTree?.level || 1));

    // 노란 잠수 밴 부스터 반짝임
    if (yellowVanMesh?.userData?.jets) {
      for (const jet of yellowVanMesh.userData.jets) {
        const s = 0.85 + Math.sin(tSec * 9.0) * 0.22;
        jet.scale.set(0.42, 0.65 * s, 0.42);
      }
    }

    // 1) STEP 2: 살아 숨 쉬는 핵심 NPC 3인 성격별 이동/행동 AI + 접근 시 부드러운 눈맞춤!
    let closestNpc = null;
    let closestDist = 3.5;

    if (state.currentZone === 'planet') {
      for (const npc of livingNPCs) {
        const parts = npc.mesh?.userData?.parts;
        const distPlayer = Math.hypot(player.pos.x - npc.x, player.pos.z - npc.z);
        if (distPlayer < closestDist) {
          closestDist = distPlayer;
          closestNpc = npc;
        }

        if (npc.mode === 'cutscene') {
          npc.animPhase += dt * 7.0;
          if (parts) {
            parts.leftArm.rotation.x = -0.35 + Math.sin(npc.animPhase) * 0.25;
            parts.rightArm.rotation.x = -0.35 - Math.sin(npc.animPhase) * 0.25;
            if (parts.tail) parts.tail.rotation.y = Math.sin(tSec * 5.0) * 0.28;
          }
          continue;
        }

        // 플레이어가 2.2m 안으로 다가오거나 대화 중이면 멈춰서 부드럽게 주인공을 바라보며 인사!
        const playerNear = distPlayer < 2.25 || npc.mode === 'chatting';
        if (playerNear) {
          const targetYaw = Math.atan2(player.pos.x - npc.x, player.pos.z - npc.z);
          const err = Math.atan2(Math.sin(targetYaw - npc.yaw), Math.cos(targetYaw - npc.yaw));
          npc.yaw += err * Math.min(1, dt * 7.5);
          npc.mesh.rotation.y = npc.yaw;
          npc.mesh.position.y = getTerrainHeightWorld(npc.x, npc.z) + Math.abs(Math.sin(tSec * 4.2)) * 0.05;
          if (parts) {
            parts.leftLeg.rotation.x *= 0.85;
            parts.rightLeg.rotation.x *= 0.85;
            // 반갑게 손 흔들기!
            parts.rightArm.rotation.x = -2.2 + Math.sin(tSec * 9.5) * 0.42;
            parts.leftArm.rotation.x = npc.archetype === 'energizer_runner' ? (-2.1 - Math.sin(tSec * 9.5) * 0.42) : 0.0;
            if (parts.earL && parts.earR) {
              parts.earL.rotation.z = 0.14 + Math.sin(tSec * 6) * 0.12;
              parts.earR.rotation.z = -0.14 - Math.sin(tSec * 6) * 0.12;
            }
            if (parts.tail) parts.tail.rotation.y = Math.sin(tSec * 7.5) * 0.35;
          }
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
            npc.modeTimer = npc.archetype === 'energizer_runner' ? 1.8 : npc.archetype === 'busy_short_stepper' ? 2.6 : 3.4;
            npc.wpIndex = (npc.wpIndex + 1) % npc.waypoints.length;
          } else {
            const nx = dx / d;
            const nz = dz / d;
            const step = npc.moveSpeed * dt;
            const candX = npc.x + nx * step;
            const candZ = npc.z + nz * step;
            // 중앙 화단 및 건물 간단 회피
            const rCenter = Math.hypot(candX, candZ);
            if (rCenter > 2.65) {
              npc.x = candX;
              npc.z = candZ;
            } else {
              npc.wpIndex = (npc.wpIndex + 1) % npc.waypoints.length;
            }
            const targetYaw = Math.atan2(nx, nz);
            const err = Math.atan2(Math.sin(targetYaw - npc.yaw), Math.cos(targetYaw - npc.yaw));
            npc.yaw += err * Math.min(1, dt * 8.0);

            const isRun = npc.archetype === 'energizer_runner';
            const cycleSpd = isRun ? 13.5 : npc.archetype === 'busy_short_stepper' ? 10.5 : 5.5;
            npc.animPhase += dt * cycleSpd;
            const swingAmp = isRun ? 0.78 : npc.archetype === 'busy_short_stepper' ? 0.52 : 0.30;
            const bounce = Math.abs(Math.sin(npc.animPhase)) * (isRun ? 0.16 : 0.06);

            npc.mesh.position.set(npc.x, getTerrainHeightWorld(npc.x, npc.z) + bounce, npc.z);
            npc.mesh.rotation.y = npc.yaw;
            if (parts) {
              parts.leftLeg.rotation.x = Math.sin(npc.animPhase) * swingAmp;
              parts.rightLeg.rotation.x = -Math.sin(npc.animPhase) * swingAmp;
              parts.leftArm.rotation.x = -Math.sin(npc.animPhase) * swingAmp * 0.9;
              parts.rightArm.rotation.x = npc.id === 'mungchi' ? -0.45 : Math.sin(npc.animPhase) * swingAmp * 0.9;
              if (parts.earL && parts.earR && isRun) {
                parts.earL.rotation.x = -0.35 + Math.sin(npc.animPhase) * 0.25;
                parts.earR.rotation.x = -0.35 - Math.sin(npc.animPhase) * 0.25;
              }
              if (parts.tail) parts.tail.rotation.y = Math.sin(npc.animPhase * 0.9) * 0.35;
            }
          }
        } else {
          // 성격별 제자리 휴식/행동 모션 (해리: 폴짝 점프 & 기지개 / 도리: 상자 점검 톡톡 / 뭉치: 찻잔 홀짝 & 흐뭇한 끄덕임)
          npc.mesh.position.y = getTerrainHeightWorld(npc.x, npc.z) + (npc.archetype === 'energizer_runner' ? Math.abs(Math.sin(tSec * 6.5)) * 0.22 : 0);
          if (parts) {
            parts.leftLeg.rotation.x *= 0.82;
            parts.rightLeg.rotation.x *= 0.82;
            if (npc.archetype === 'energizer_runner') {
              parts.leftArm.rotation.x = -2.4 + Math.sin(tSec * 6.5) * 0.25;
              parts.rightArm.rotation.x = -2.4 + Math.sin(tSec * 6.5) * 0.25;
            } else if (npc.archetype === 'busy_short_stepper') {
              parts.rightArm.rotation.x = -0.9 + Math.sin(tSec * 11.0) * 0.45;
              parts.head.rotation.x = 0.18 + Math.sin(tSec * 4.5) * 0.1;
            } else {
              parts.rightArm.rotation.x = -0.95 + Math.sin(tSec * 2.4) * 0.18;
              parts.head.rotation.x = -0.08 + Math.sin(tSec * 1.8) * 0.12;
            }
            if (parts.tail) parts.tail.rotation.y = Math.sin(tSec * 4.5) * 0.25;
          }
          if (npc.modeTimer <= 0) {
            npc.mode = 'move';
            npc.modeTimer = npc.archetype === 'energizer_runner' ? 5.5 : 4.2;
          }
        }
      }

      // 1.5) 기존 마을 NPC들(포포·토토·코코·루나)도 각 성격대로 걸어 다니고 플레이어 접근 시 몸을 돌려 인사!
      const baseNpcs = getNpcEntities?.() || [];
      for (const ent of baseNpcs) {
        if (!ent?.mesh || !ent.cfg) continue;
        let ai = ambientNpcAiMap.get(ent.cfg.id);
        if (!ai) {
          const isExplorer = ent.cfg.id === 'coco' || ent.cfg.id === 'luna';
          const isStroller = ent.cfg.id === 'toto';
          ai = {
            x: ent.baseX,
            z: ent.baseZ,
            ang: Math.random() * Math.PI * 2,
            radius: isExplorer ? 4.2 : isStroller ? 3.2 : 2.2,
            speed: isExplorer ? 1.65 : isStroller ? 0.95 : 1.35,
            pauseTimer: 0
          };
          ambientNpcAiMap.set(ent.cfg.id, ai);
        }
        const dp = Math.hypot(player.pos.x - ai.x, player.pos.z - ai.z);
        if (dp < 2.4) {
          const ty = Math.atan2(player.pos.x - ai.x, player.pos.z - ai.z);
          ent.mesh.rotation.y += Math.atan2(Math.sin(ty - ent.mesh.rotation.y), Math.cos(ty - ent.mesh.rotation.y)) * Math.min(1, dt * 7);
        } else {
          ai.ang += dt * (ai.speed / Math.max(1.5, ai.radius));
          const tx = ent.baseX + Math.cos(ai.ang) * ai.radius;
          const tz = ent.baseZ + Math.sin(ai.ang) * ai.radius;
          const vx = tx - ai.x;
          const vz = tz - ai.z;
          ai.x += vx * Math.min(1, dt * 2.5);
          ai.z += vz * Math.min(1, dt * 2.5);
          const bob = Math.abs(Math.sin(tSec * (ai.speed * 5.2) + ent.phase)) * 0.08;
          ent.mesh.position.set(ai.x, getTerrainHeightWorld(ai.x, ai.z) + bob, ai.z);
          if (Math.hypot(vx, vz) > 0.002) {
            const ty = Math.atan2(vx, vz);
            ent.mesh.rotation.y += Math.atan2(Math.sin(ty - ent.mesh.rotation.y), Math.cos(ty - ent.mesh.rotation.y)) * Math.min(1, dt * 6);
          }
        }
      }
    }

    nearestTalkNpc = closestNpc;

    // 2) STEP 3.3: NPC 검은 캡슐 대화 버튼 (`[ 💬 도리 ]`) & 노란 과녁 방향 포인터 (`🎯`) 실시간 투영!
    const npcCap = document.getElementById('pp-npc-talk-capsule');
    const ytp = document.getElementById('pp-yellow-target-pointer');
    const uiBlocked = dialogueState.active || storyCutscene.active || journalOpen || state.currentZone !== 'planet';

    if (!uiBlocked && closestNpc && npcCap && camera) {
      const vp = getLogicalViewport();
      const p2d = new T.Vector3(closestNpc.x, getTerrainHeightWorld(closestNpc.x, closestNpc.z) + 1.55, closestNpc.z).project(camera);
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
          sy = vp.height - 70;
        }
        const padX = 56;
        const padTop = 58;
        const padBot = 78;
        const clampedX = THREE.MathUtils.clamp(sx, padX, vp.width - padX);
        const clampedY = THREE.MathUtils.clamp(sy, padTop, vp.height - padBot);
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

    // 3) 대화 중 어깨너머 클로즈업 카메라 (_20.jpg!)
    if (dialogueState.active && dialogueState.npc && camera) {
      const n = dialogueState.npc;
      const ny = getTerrainHeightWorld(n.x, n.z);
      const dx = player.pos.x - n.x;
      const dz = player.pos.z - n.z;
      const len = Math.hypot(dx, dz) || 1;
      const rx = -dz / len;
      const rz = dx / len;
      const camX = player.pos.x + (dx / len) * 2.1 + rx * 1.15;
      const camZ = player.pos.z + (dz / len) * 2.1 + rz * 1.15;
      camera.position.lerp(new T.Vector3(camX, ny + 1.68, camZ), Math.min(1, dt * 6.5));
      camera.lookAt(n.x, ny + 1.12, n.z);
      return true;
    }

    // 4) 3D 스토리 애니메이션 컷신 카메라 & 오브젝트 연출!
    if (storyCutscene.active && camera) {
      storyCutscene.elapsed += dt;
      const p = Math.min(1, storyCutscene.elapsed / storyCutscene.duration);

      if (storyCutscene.kind === 'opening_van') {
        // 노란 캠핑카가 하늘에서 부드럽게 하강하며 바닷속 황토 광장에 착륙 + 도시 전경 한 바퀴 투어!
        const vanX = THREE.MathUtils.lerp(-14.0, 9.8, p);
        const vanZ = THREE.MathUtils.lerp(-22.0, 3.2, p);
        const vanY = getTerrainHeightWorld(vanX, vanZ) + Math.pow(1 - p, 2) * 11.5;
        if (yellowVanMesh) {
          yellowVanMesh.position.set(vanX, vanY, vanZ);
          yellowVanMesh.rotation.set(-0.14 * (1 - p), -0.68, Math.sin(p * Math.PI * 2) * 0.08 * (1 - p));
        }
        const orbitAng = p * Math.PI * 1.15;
        camera.position.set(vanX + Math.sin(orbitAng) * 12.5, vanY + 4.8, vanZ + Math.cos(orbitAng) * 12.5);
        camera.lookAt(vanX * 0.6, vanY + 1.2, vanZ * 0.6);
      } else if (storyCutscene.kind === 'seed_handoff') {
        // 뭉치 아저씨가 두 손으로 빛나는 씨앗을 들어 올리는 정면 클로즈업 (_22.jpg)
        const mungchi = livingNPCs.find((n) => n.id === 'mungchi');
        if (mungchi) {
          const my = getTerrainHeightWorld(mungchi.x, mungchi.z);
          const fwdX = Math.sin(mungchi.yaw);
          const fwdZ = Math.cos(mungchi.yaw);
          camera.position.lerp(new T.Vector3(mungchi.x + fwdX * 2.5, my + 1.48, mungchi.z + fwdZ * 2.5), Math.min(1, dt * 6));
          camera.lookAt(mungchi.x, my + 1.05, mungchi.z);
          if (mungchi.mesh?.userData?.parts?.seedHeldMesh) {
            mungchi.mesh.userData.parts.seedHeldMesh.rotation.y += dt * 3.2;
          }
        }
      } else if (storyCutscene.kind === 'seed_plant_group') {
        // 모두가 화단 둘레에 빙 둘러서고 주인공이 무릎 굽혀 씨앗 심기 (_23.jpg)
        const by = getTerrainHeightWorld(0, 0);
        if (glowingSeedPropMesh) {
          glowingSeedPropMesh.position.y = by + THREE.MathUtils.lerp(1.15, 0.25, p);
          glowingSeedPropMesh.rotation.y += dt * 4.0;
        }
        const ang = 0.2 + p * 0.85;
        camera.position.set(Math.sin(ang) * 6.8, by + 3.4, Math.cos(ang) * 6.8);
        camera.lookAt(0, by + 0.6, 0);
      } else if (storyCutscene.kind === 'haeri_tree_demo') {
        // 해리가 나무로 달려가 두 손으로 흔들기 시범!
        const tr = storyCutscene.extra?.tree || { x: -7.5, z: -3.5 };
        const haeri = livingNPCs.find((n) => n.id === 'haeri');
        const ty = getTerrainHeightWorld(tr.x, tr.z);
        if (haeri) {
          const hx = THREE.MathUtils.lerp(tr.x + 4.2, tr.x + 1.35, Math.min(1, p * 2.0));
          const hz = THREE.MathUtils.lerp(tr.z + 3.2, tr.z + 1.15, Math.min(1, p * 2.0));
          haeri.mesh.position.set(hx, getTerrainHeightWorld(hx, hz) + Math.abs(Math.sin(tSec * 12)) * 0.14, hz);
          haeri.mesh.rotation.y = Math.atan2(tr.x - hx, tr.z - hz);
          if (p > 0.5 && Math.random() < 0.2) spawnBurst(new T.Vector3(tr.x, ty + 2.2, tr.z), '#FFE66D', 3);
        }
        camera.position.set(tr.x + 5.8, ty + 3.2, tr.z + 6.4);
        camera.lookAt(tr.x, ty + 1.5, tr.z);
      } else if (storyCutscene.kind === 'stream_life_pan') {
        // 물길로 카메라가 스르륵 날아가 첫 물고기 첨벙! 발견 (_26.jpg)
        const fx = storyCutscene.extra?.x ?? 2.0;
        const fz = storyCutscene.extra?.z ?? 40.0;
        if (streamFishMesh) {
          const leap = Math.sin(p * Math.PI * 3.0);
          streamFishMesh.position.set(fx + Math.sin(p * 4.5) * 1.8, -0.05 + Math.max(0, leap) * 1.15, fz);
          streamFishMesh.rotation.y = Math.cos(p * 4.5) * 0.9;
          if (Math.random() < 0.18) spawnBurst(streamFishMesh.position, '#72EFDD', 3);
        }
        const camX = THREE.MathUtils.lerp(player.pos.x, fx + 5.5, Math.min(1, p * 1.5));
        const camZ = THREE.MathUtils.lerp(player.pos.z + 6, fz + 7.2, Math.min(1, p * 1.5));
        camera.position.set(camX, 3.6, camZ);
        camera.lookAt(fx, 0.2, fz);
      } else if (storyCutscene.kind === 'mungchi_farm_demo') {
        // 뭉치 아저씨의 첫 밭 갈기 -> 씨앗 -> 물주기 시범!
        const fx = storyCutscene.extra?.x ?? -19.6;
        const fz = storyCutscene.extra?.z ?? 9.8;
        const fy = getTerrainHeightWorld(fx, fz);
        const mungchi = livingNPCs.find((n) => n.id === 'mungchi');
        if (mungchi) {
          mungchi.mesh.position.set(fx + 1.6, fy, fz + 0.4);
          mungchi.mesh.rotation.y = -Math.PI * 0.5;
          if (Math.random() < 0.2) spawnBurst(new T.Vector3(fx, fy + 0.3, fz), p > 0.6 ? '#48CAE4' : '#FFE66D', 3);
        }
        camera.position.set(fx + 5.6, fy + 3.4, fz + 5.6);
        camera.lookAt(fx, fy + 0.4, fz);
      }

      if (storyCutscene.elapsed >= storyCutscene.duration) {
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
    showCloudChapterBanner,
    showPhoneFeatureUnlockToast,
    syncOchreGroundUniform,
    getLivingNPCs: () => livingNPCs,
    isStoryCameraActive: () => dialogueState.active || storyCutscene.active
  };
}
