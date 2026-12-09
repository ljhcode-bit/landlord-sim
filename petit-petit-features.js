// 아쿠아리아 / 쁘띠 플래닛 대확장 통합 모듈 (PHASE 1 ~ PHASE 4)
// - 18종 신규 3D .glb Hot-Swap 프로시저럴 빌더
// - 3.8초 풀스크린 3D 산호 세계수 성장 모핑 컷신 & Lv.1~20 수직 레벨 타임라인 + 루카 생태 구슬 커스텀
// - 눈덩이 굴려 눈사람 합체 · 아쿠아 서핑보드 파도타기 등 피지컬 메인/서브 미션 10종
// - 트로피 정면 자랑 컷신 · 작업대 대패질 컷신 · 채소 시세판 · 마네킹 입어보기 · 플래닛 메이커 탑뷰 건설 · 트릭시&쿠쿠 아침 방송 · 루미폰 12앱
import * as THREE from 'three';
import { instantiateGLB, protectSharedThreeResource, disposeObject3DTree } from './petit-glb-loader.js';
import { render3DUIIcon } from './petit-glb-icon-studio.js';
import {
  WORLD_TREE_TIMELINE,
  LUKA_ECOLOGY_ORBS,
  PHYSICAL_SIDE_MISSIONS,
  EMOTE_12_LIST,
  MANNEQUIN_TRYON_OUTFITS,
  CROPS_CATALOG
} from './petit-catalog.js';

const _sphere = protectSharedThreeResource(new THREE.SphereGeometry(0.5, 18, 14));
const _cyl = protectSharedThreeResource(new THREE.CylinderGeometry(0.5, 0.5, 1, 16));
const _box = protectSharedThreeResource(new THREE.BoxGeometry(1, 1, 1));
const _cone = protectSharedThreeResource(new THREE.ConeGeometry(0.5, 1, 14));
const _torus = protectSharedThreeResource(new THREE.TorusGeometry(0.5, 0.12, 10, 24));
const _oct = protectSharedThreeResource(new THREE.OctahedronGeometry(0.5, 0));

function mat(hex, rough = 0.55, metal = 0.08, emiHex = null, emiInt = 0, opacity = 1) {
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

function addM(parent, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.scale.set(sx, sy, sz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// ==================== PHASE 1: 18종 신규 3D Hot-Swap 메쉬 빌더 ====================
export function getWorldTreeStageFromLevel(level = 1) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  if (lv <= 1) return 1;
  if (lv === 2) return 2;
  if (lv === 3) return 3;
  if (lv === 4) return 4;
  return 5;
}

export function buildEvolvingWorldTreeStageMesh(level = 1, equippedOrbId = 'orb_star_kelp', waterProgressSteps = 0) {
  const stage = getWorldTreeStageFromLevel(Math.max(1, level));
  const glbKey = [
    'worldtree_kawaii_s1',
    'worldtree_kawaii_s2',
    'worldtree_kawaii_s3',
    'worldtree_kawaii_s4',
    'worldtree_kawaii_s5'
  ][stage - 1];

  const orbSpec = LUKA_ECOLOGY_ORBS.find((o) => o.id === equippedOrbId) || LUKA_ECOLOGY_ORBS[0];
  const root = new THREE.Group();
  const subScale = 1.0 + Math.min(0.26, Math.max(0, Number(waterProgressSteps) || 0) * 0.10);
  root.userData = { interactKind: 'wish_seed', stage, level, subScale };

  const glb = instantiateGLB(glbKey, 1.0) || instantiateGLB([
    'tree_stage1_sprout',
    'tree_stage2_sapling',
    'tree_stage3_young_tree',
    'tree_stage4_blooming_tree',
    'tree_stage5_grand_sanctuary'
  ][stage - 1], 1.0);

  if (glb) {
    const treeVisual = new THREE.Group();
    treeVisual.add(glb.wrapper);

    // 단계별 영롱한 보석 열매 & 회전 루카 보석 구슬 장식 부착 (Lv.1~Lv.5 외형 차별화 극대화!)
    const orbOrbit = new THREE.Group();
    const stageH = glb.height || [1.22, 2.70, 4.10, 5.51, 7.02][stage - 1];
    if (stage >= 2) {
      const orbCount = stage === 2 ? 1 : (stage === 3 ? 2 : (stage === 4 ? 3 : 5));
      const orbRadius = stage === 2 ? 0.85 : (stage === 3 ? 1.45 : (stage === 4 ? 1.95 : 2.55));
      for (let i = 0; i < orbCount; i++) {
        const ang = (i / orbCount) * Math.PI * 2;
        const orbGlb = instantiateGLB(i % 2 === 0 ? 'seed_jewel_heart' : 'item_star_berry', stage >= 4 ? 0.92 : 0.76);
        if (orbGlb) {
          orbGlb.wrapper.position.set(
            Math.cos(ang) * orbRadius,
            stageH * (0.62 + (i % 2) * 0.10),
            Math.sin(ang) * orbRadius
          );
          orbOrbit.add(orbGlb.wrapper);
        }
      }
      treeVisual.add(orbOrbit);
    }

    // 바닥 생명수 오라 링
    const auraRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95 + stage * 0.24, 1.18 + stage * 0.28, 40),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(orbSpec?.particleHex || '#72EFDD'),
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    auraRing.rotation.x = -Math.PI * 0.5;
    auraRing.position.y = 0.06;
    treeVisual.add(auraRing);

    treeVisual.scale.setScalar(subScale);
    root.add(treeVisual);
    root.userData.stemGroup = glb.wrapper;
    root.userData.orbGroup = orbOrbit;
    root.userData.wtAura = auraRing;
    root.userData.fishOrbit = orbOrbit;
    return root;
  }

  const stemGroup = new THREE.Group();
  const canopyGroup = new THREE.Group();
  const orbGroup = new THREE.Group();
  root.add(stemGroup, canopyGroup, orbGroup);
  root.userData.stemGroup = stemGroup;
  root.userData.canopyGroup = canopyGroup;
  root.userData.orbGroup = orbGroup;

  const barkMat = mat('#D8BA9E', 0.62, 0.05, '#38A395', 0.14);
  const cyanMat = mat('#72EFDD', 0.35, 0.12, '#48CAE4', 0.38);
  const coralMat = mat('#FF9F9B', 0.42, 0.08, '#FF8FA3', 0.30);
  const goldMat = mat('#FFE66D', 0.25, 0.45, '#F4D35E', 0.48);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(orbSpec.particleHex),
    emissive: new THREE.Color(orbSpec.groundHex),
    emissiveIntensity: 0.62,
    roughness: 0.12,
    transmission: 0.45,
    transparent: true,
    opacity: 0.92
  });

  if (stage === 1) {
    // 1단계: 반짝이는 두 갈래 아쿠아 루카 새싹 (0.8m)
    addM(stemGroup, _cyl, cyanMat, 0, 0.28, 0, 0, 0, 0, 0.14, 0.56, 0.14);
    addM(canopyGroup, _sphere, cyanMat, -0.24, 0.62, 0, 0, 0, 0.45, 0.42, 0.18, 0.28);
    addM(canopyGroup, _sphere, coralMat, 0.24, 0.66, 0, 0, 0, -0.45, 0.42, 0.18, 0.28);
    addM(orbGroup, _sphere, orbMat, 0, 0.85, 0, 0, 0, 0, 0.24, 0.24, 0.24);
  } else if (stage === 2) {
    // 2단계: 나선형 청록 크리스탈 묘목 (2.2m)
    addM(stemGroup, _cyl, barkMat, 0, 0.9, 0, 0, 0, 0.06, 0.24, 1.8, 0.24);
    addM(stemGroup, _torus, cyanMat, 0, 1.15, 0, Math.PI * 0.4, 0.3, 0, 0.56, 0.56, 0.4);
    addM(canopyGroup, _sphere, cyanMat, -0.55, 1.75, 0.2, 0, 0, 0.3, 0.72, 0.48, 0.68);
    addM(canopyGroup, _sphere, coralMat, 0.52, 1.88, -0.2, 0, 0, -0.3, 0.68, 0.46, 0.64);
    addM(canopyGroup, _sphere, cyanMat, 0, 2.15, 0, 0, 0, 0, 0.85, 0.56, 0.82);
    addM(orbGroup, _oct, goldMat, 0, 2.48, 0, 0, 0, 0, 0.34, 0.42, 0.34);
  } else {
    // 3~5단계: 밑동(y < 3.5m)은 날씬한 기둥으로 통행 방해 0%, 상공(y > 3.5m)에서 화려한 가지와 1/3/5개 생태 구슬 만개!
    const trunkH = stage === 3 ? 3.5 : (stage === 4 ? 3.8 : 4.2);
    const trunkR = stage === 3 ? 0.36 : (stage === 4 ? 0.42 : 0.48);
    addM(stemGroup, _cyl, barkMat, 0, trunkH * 0.5, 0, 0, 0, 0, trunkR, trunkH, trunkR);
    // 나선형 빛줄기
    for (let s = 0; s < 3; s++) {
      addM(stemGroup, _torus, cyanMat, 0, 1.2 + s * 0.85, 0, Math.PI * 0.46, s * 0.8, 0, trunkR * 1.45, trunkR * 1.45, 0.28);
    }

    const branchCount = stage === 3 ? 4 : (stage === 4 ? 6 : 8);
    const canopySpread = stage === 3 ? 1.55 : (stage === 4 ? 2.1 : 2.55);
    const canopyBaseY = trunkH + 0.35;

    addM(canopyGroup, _sphere, cyanMat, 0, canopyBaseY + 0.65, 0, 0, 0, 0, canopySpread * 1.08, 1.25, canopySpread * 1.08);
    for (let i = 0; i < branchCount; i++) {
      const a = (i / branchCount) * Math.PI * 2;
      const bx = Math.cos(a) * canopySpread * 0.78;
      const bz = Math.sin(a) * canopySpread * 0.78;
      const bMat = i % 2 === 0 ? cyanMat : coralMat;
      addM(canopyGroup, _sphere, bMat, bx, canopyBaseY + (i % 2) * 0.45, bz, 0, a, 0, 1.15, 0.78, 1.15);
    }

    // 5단계 황금 왕관 산호 & 무지개 해류 링
    if (stage >= 4) {
      addM(canopyGroup, _torus, goldMat, 0, canopyBaseY + 1.15, 0, Math.PI * 0.5, 0, 0, canopySpread * 1.35, canopySpread * 1.35, 0.25);
    }
    if (stage === 5) {
      for (let k = 0; k < 6; k++) {
        const ka = (k / 6) * Math.PI * 2;
        addM(canopyGroup, _cone, goldMat, Math.cos(ka) * 0.85, canopyBaseY + 1.75, Math.sin(ka) * 0.85, 0, ka, 0, 0.28, 0.92, 0.28);
      }
      addM(canopyGroup, _torus, coralMat, 0, canopyBaseY + 0.5, 0, Math.PI * 0.38, 0.5, 0.25, canopySpread * 1.65, canopySpread * 1.65, 0.22);
    }

    // 회전하는 생태 구슬 (3단계 1개, 4단계 3개, 5단계 5개)
    const orbCount = stage === 3 ? 1 : (stage === 4 ? 3 : 5);
    const orbRadius = stage === 3 ? 0 : (stage === 4 ? 1.75 : 2.35);
    const orbY = canopyBaseY + (stage === 3 ? 1.55 : 1.15);
    for (let o = 0; o < orbCount; o++) {
      const oa = (o / orbCount) * Math.PI * 2;
      const ox = Math.cos(oa) * orbRadius;
      const oz = Math.sin(oa) * orbRadius;
      addM(orbGroup, _sphere, orbMat, ox, orbY + (o % 2) * 0.32, oz, 0, 0, 0, 0.46, 0.46, 0.46);
    }
  }

  return root;
}

export function buildSnowballMesh(radius = 0.28) {
  const g = new THREE.Group();
  const snowMat = mat('#F4FBFF', 0.48, 0.06, '#BDE0FE', 0.22);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), snowMat);
  ball.scale.setScalar(radius);
  ball.position.y = radius;
  ball.castShadow = true;
  ball.receiveShadow = true;
  g.add(ball);
  g.userData.ballMesh = ball;
  return g;
}

export function buildCompleteSnowmanMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'snowman_done' };

  const snow = mat('#FFFFFF', 0.42, 0.04, '#CAF0F8', 0.16);
  const coral = mat('#FF8FA3', 0.45, 0.05);
  const scarf = mat('#48CAE4', 0.52, 0.08);
  const dark = mat('#1E293B', 0.35, 0.1);
  const carrot = mat('#FB8500', 0.45, 0.04);

  addM(g, _sphere, snow, 0, 0.58, 0, 0, 0, 0, 1.16, 1.08, 1.16);
  addM(g, _sphere, snow, 0, 1.32, 0, 0, 0, 0, 0.78, 0.76, 0.78);
  addM(g, _torus, scarf, 0, 0.98, 0, Math.PI / 2, 0, 0, 0.74, 0.74, 0.55);
  addM(g, _cone, carrot, 0, 1.32, 0.42, Math.PI / 2, 0, 0, 0.12, 0.32, 0.12);
  addM(g, _sphere, dark, -0.14, 1.42, 0.33, 0, 0, 0, 0.09, 0.09, 0.09);
  addM(g, _sphere, dark, 0.14, 1.42, 0.33, 0, 0, 0, 0.09, 0.09, 0.09);
  addM(g, _sphere, coral, 0, 0.78, 0.52, 0, 0, 0, 0.14, 0.14, 0.14);
  addM(g, _sphere, coral, 0, 0.54, 0.56, 0, 0, 0, 0.14, 0.14, 0.14);
  // 귀여운 따봉 팔!
  addM(g, _cyl, mat('#8D6E63', 0.7), 0.62, 0.88, 0.18, 0, 0, -0.75, 0.08, 0.56, 0.08);
  addM(g, _cyl, mat('#8D6E63', 0.7), 0.82, 1.12, 0.18, 0, 0, 0, 0.09, 0.22, 0.09);
  return g;
}

export function buildSurfboardMesh() {
  const g = new THREE.Group();
  const boardMat = mat('#00B4D8', 0.24, 0.18, '#72EFDD', 0.36);
  const stripeMat = mat('#FFE66D', 0.28, 0.25, '#F4D35E', 0.35);
  const finMat = mat('#FF8FA3', 0.38, 0.10);
  addM(g, _sphere, boardMat, 0, 0.08, 0, 0, 0, 0, 0.76, 0.14, 2.25);
  addM(g, _box, stripeMat, 0, 0.14, 0, 0, 0, 0, 0.14, 0.04, 1.85);
  addM(g, _cone, finMat, 0, -0.02, -0.78, Math.PI, 0, 0, 0.08, 0.24, 0.32);
  return g;
}

export function buildSurfingWaveTunnelMesh() {
  const g = new THREE.Group();
  const waveMat = new THREE.MeshPhysicalMaterial({
    color: '#00B4D8',
    emissive: '#48CAE4',
    emissiveIntensity: 0.28,
    roughness: 0.12,
    transmission: 0.45,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide
  });
  const arch = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.65, 14, 32, Math.PI * 0.92), waveMat);
  arch.position.set(0, 1.2, 0);
  g.add(arch);
  const foam = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.24, 10, 28, Math.PI * 0.92), mat('#FFFFFF', 0.5, 0, '#CAF0F8', 0.3));
  foam.position.set(0, 1.62, 0.38);
  g.add(foam);
  return g;
}

export function buildDriftStarMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'drift_star' };
  const glb = instantiateGLB('item_drift_star', 1.0);
  if (glb) { g.add(glb.wrapper); return g; }

  const starMat = mat('#C77DFF', 0.22, 0.35, '#E0AAFF', 0.72);
  const goldCore = mat('#FFE66D', 0.2, 0.5, '#FFD166', 0.65);
  addM(g, _oct, starMat, 0, 0.65, 0, 0.3, 0.4, 0.2, 0.75, 0.75, 0.75);
  addM(g, _oct, goldCore, 0, 0.65, 0, -0.3, 1.1, 0.5, 0.52, 0.52, 0.52);
  addM(g, _torus, goldCore, 0, 0.65, 0, Math.PI * 0.35, 0.2, 0, 0.92, 0.92, 0.16);
  return g;
}

export function buildDeliveryGearMesh() {
  const g = new THREE.Group();
  const helmet = instantiateGLB('gear_delivery_helmet', 1.0);
  if (helmet) {
    helmet.wrapper.position.set(0, 1.62, 0);
    g.add(helmet.wrapper);
  } else {
    const yel = mat('#FFD166', 0.28, 0.22, '#F4A261', 0.18);
    const visor = mat('#48CAE4', 0.12, 0.35, '#90F1EF', 0.32, 0.82);
    addM(g, _sphere, yel, 0, 1.66, 0, 0, 0, 0, 0.44, 0.36, 0.46);
    addM(g, _box, visor, 0, 1.62, 0.21, 0, 0, 0, 0.32, 0.11, 0.08);
  }
  const bag = instantiateGLB('gear_delivery_backpack', 1.0);
  if (bag) {
    bag.wrapper.position.set(0, 1.04, -0.24);
    g.add(bag.wrapper);
  } else {
    addM(g, _box, mat('#FFB703', 0.45, 0.10), 0, 1.02, -0.24, 0, 0, 0, 0.38, 0.44, 0.26);
    addM(g, _oct, mat('#FFFFFF', 0.35, 0.1, '#FFE66D', 0.4), 0, 1.04, -0.38, 0, 0, 0, 0.14, 0.14, 0.08);
  }
  return g;
}

export function buildMarketBoardMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'market_board' };
  const glb = instantiateGLB('building_market_board', 1.0);
  if (glb) { g.add(glb.wrapper); return g; }

  const wood = mat('#A47148', 0.72);
  const chalk = mat('#1E293B', 0.82);
  addM(g, _cyl, wood, -0.72, 0.95, 0, 0, 0, 0, 0.12, 1.9, 0.12);
  addM(g, _cyl, wood, 0.72, 0.95, 0, 0, 0, 0, 0.12, 1.9, 0.12);
  addM(g, _box, wood, 0, 1.38, 0, 0, 0, 0, 1.72, 1.18, 0.14);
  addM(g, _box, chalk, 0, 1.38, 0.06, 0, 0, 0, 1.50, 0.96, 0.06);
  // 빨간 상승 화살표 / 파란 하락 화살표 장식
  addM(g, _cone, mat('#EF476F', 0.4, 0, '#EF476F', 0.45), -0.38, 1.52, 0.12, 0, 0, 0, 0.22, 0.26, 0.12);
  addM(g, _cone, mat('#48CAE4', 0.4, 0, '#48CAE4', 0.45), 0.36, 1.24, 0.12, Math.PI, 0, 0, 0.22, 0.26, 0.12);
  return g;
}

export function buildMannequinStandMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'mannequin_tryon' };
  const glb = instantiateGLB('prop_mannequin_stand', 1.0);
  if (glb) { g.add(glb.wrapper); return g; }

  const wood = mat('#B08968', 0.65);
  const dress = mat('#72EFDD', 0.45, 0.08, '#48CAE4', 0.22);
  const ribbon = mat('#FFE66D', 0.35, 0.2);
  addM(g, _cyl, wood, 0, 0.06, 0, 0, 0, 0, 0.62, 0.12, 0.62);
  addM(g, _cyl, wood, 0, 0.62, 0, 0, 0, 0, 0.10, 1.12, 0.10);
  addM(g, _cone, dress, 0, 1.02, 0, 0, 0, 0, 0.68, 0.82, 0.62);
  addM(g, _sphere, mat('#F7F5EE', 0.5), 0, 1.56, 0, 0, 0, 0, 0.30, 0.32, 0.30);
  addM(g, _torus, ribbon, 0, 1.25, 0, Math.PI / 2, 0, 0, 0.42, 0.42, 0.35);
  return g;
}

export function buildStarBoatMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'star_boat' };
  const glb = instantiateGLB('vehicle_star_boat', 1.0);
  if (glb) { g.add(glb.wrapper); return g; }

  const hull = mat('#B07D52', 0.65);
  const sail = mat('#90F1EF', 0.35, 0.05, '#48CAE4', 0.22);
  const lantern = mat('#FFE66D', 0.2, 0.3, '#FFD166', 0.72);
  addM(g, _sphere, hull, 0, 0.35, 0, 0, 0, 0, 1.6, 0.68, 3.2);
  addM(g, _cyl, mat('#7F5539', 0.7), 0, 1.45, 0.1, 0, 0, 0, 0.10, 2.3, 0.10);
  addM(g, _box, sail, 0, 1.75, 0.18, 0, 0, 0, 1.35, 1.25, 0.08);
  addM(g, _sphere, lantern, 0, 0.92, 1.48, 0, 0, 0, 0.26, 0.26, 0.26);
  return g;
}

export function buildSaphirInTreeMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'saphir_rescue' };
  // 나무 본체 + 꼭대기 수관에 거꾸로 끼인 귀여운 살쾡이 사피르!
  addM(g, _cyl, mat('#9E734E', 0.72), 0, 1.45, 0, 0, 0, 0, 0.45, 2.9, 0.45);
  addM(g, _sphere, mat('#38A395', 0.62), 0, 3.05, 0, 0, 0, 0, 2.35, 1.85, 2.35);

  const saphir = new THREE.Group();
  saphir.position.set(0.65, 3.35, 0.55);
  saphir.rotation.z = Math.PI * 0.88; // 거꾸로 끼인 포즈!
  const glb = instantiateGLB('npc_saphir_lynx', 0.85);
  if (glb) {
    saphir.add(glb.wrapper);
  } else {
    const fur = mat('#E2B48D', 0.55);
    const scarf = mat('#48CAE4', 0.45, 0.08, '#72EFDD', 0.25);
    addM(saphir, _sphere, fur, 0, 0.75, 0, 0, 0, 0, 0.46, 0.46, 0.46);
    addM(saphir, _cone, fur, -0.18, 1.05, 0, 0, 0, 0.25, 0.14, 0.26, 0.14);
    addM(saphir, _cone, fur, 0.18, 1.05, 0, 0, 0, -0.25, 0.14, 0.26, 0.14);
    addM(saphir, _cyl, scarf, 0, 0.42, 0, 0, 0, 0, 0.36, 0.52, 0.36);
    addM(saphir, _cyl, fur, -0.12, 0.05, 0, 0, 0, 0.2, 0.12, 0.35, 0.12);
    addM(saphir, _cyl, fur, 0.12, 0.05, 0, 0, 0, -0.2, 0.12, 0.35, 0.12);
  }
  g.add(saphir);
  g.userData.saphirGroup = saphir;
  return g;
}

export function buildOverfedNeighborMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'overfed_neighbor' };
  const fox = mat('#F4A261', 0.55);
  const belly = mat('#FFF8EE', 0.6);
  const apple = mat('#EF476F', 0.38);
  // 배를 하늘로 하고 발라당 누워 있는 이웃
  addM(g, _sphere, fox, 0, 0.32, 0, 0, 0, 0, 0.88, 0.52, 0.62);
  addM(g, _sphere, belly, 0, 0.48, 0, 0, 0, 0, 0.62, 0.38, 0.48);
  addM(g, _sphere, fox, -0.48, 0.34, 0, 0, 0, 0, 0.46, 0.42, 0.44);
  // 주변에 굴러다니는 사과/열매 더미
  addM(g, _sphere, apple, 0.62, 0.14, 0.32, 0, 0, 0, 0.24, 0.24, 0.24);
  addM(g, _sphere, apple, 0.78, 0.14, -0.22, 0, 0, 0, 0.22, 0.22, 0.22);
  addM(g, _sphere, mat('#FFE66D', 0.4), -0.72, 0.14, 0.38, 0, 0, 0, 0.24, 0.24, 0.24);
  return g;
}

export function buildKalimbaStageMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'kalimba_stage' };
  const stageMat = mat('#F7F5EE', 0.48, 0.08);
  const rimMat = mat('#FFE66D', 0.28, 0.35, '#F4D35E', 0.42);
  addM(g, _cyl, stageMat, 0, 0.14, 0, 0, 0, 0, 3.8, 0.28, 3.8);
  addM(g, _torus, rimMat, 0, 0.28, 0, Math.PI / 2, 0, 0, 3.82, 3.82, 0.22);
  for (let k = 0; k < 7; k++) {
    const x = (k - 3) * 0.42;
    const h = 0.22 + (k % 2) * 0.08;
    addM(g, _box, mat(['#FF8FA3', '#FFB703', '#FFE66D', '#72EFDD', '#48CAE4', '#9FA8DA', '#C77DFF'][k], 0.3, 0.2, '#FFFFFF', 0.22), x, 0.36, -1.1, 0, 0, 0, 0.30, h, 0.55);
  }
  return g;
}

// ==================== STEP 2 & STEP 7 (v28): 마을 핵심 건물 7종 — 100% 리얼 Meshy 귀염뽀짝 3D .glb 모델 바인딩! ====================
function tintRealBuildingGLB(inst, colAHex, colBHex, mixAmt = 0.42) {
  if (!inst?.rawClone) return;
  inst.rawClone.traverse((n) => {
    if (!n.isMesh) return;
    const mats = Array.isArray(n.material) ? n.material : [n.material];
    mats.forEach((m) => {
      if (m?.userData?.aoUniforms) {
        m.userData.aoUniforms.uTintColA.value.set(colAHex);
        m.userData.aoUniforms.uTintColB.value.set(colBHex);
        m.userData.aoUniforms.uTintMix.value = mixAmt;
      }
    });
  });
}

export function buildAquaMuseumMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'village_museum', solidBuilding: true, padHalf: 0.2 };
  const glb = instantiateGLB('bldg_kawaii_shop', 1.16) || instantiateGLB('sea_shop', 1.12);
  if (glb) {
    tintRealBuildingGLB(glb, '#38BDF8', '#E0FBFC', 0.48);
    g.add(glb.wrapper);
  }
  const fountainTop = instantiateGLB('unique_solar_fountain', 0.55);
  if (fountainTop) {
    fountainTop.wrapper.position.set(0, 4.1, 0);
    g.add(fountainTop.wrapper);
  }
  return g;
}

export function buildStarlightCafeMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'village_cafe', solidBuilding: true, padHalf: 0.2 };
  const glb = instantiateGLB('bldg_kawaii_cafe', 1.08) || instantiateGLB('bldg_kawaii_house', 0.95);
  if (glb) {
    g.add(glb.wrapper);
  }
  return g;
}

export function buildNeighborCenterMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'village_center', solidBuilding: true, padHalf: 0.2 };
  const glb = instantiateGLB('bldg_kawaii_house', 1.12) || instantiateGLB('shell_house', 1.08);
  if (glb) {
    tintRealBuildingGLB(glb, '#FFD166', '#16C79A', 0.36);
    g.add(glb.wrapper);
  }
  return g;
}

export function buildSailStationPierMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'village_sail_station', solidBuilding: true, padHalf: 0.2 };
  const glb = instantiateGLB('bldg_kawaii_airlock_gate', 1.12) || instantiateGLB('bldg_kawaii_shop', 0.95);
  if (glb) {
    g.add(glb.wrapper);
  }
  return g;
}

export function buildNeighborHouseMesh(kind, name, roofHex, wallHex, trimHex) {
  const g = new THREE.Group();
  g.userData = { interactKind: kind, neighborName: name, solidBuilding: true, padHalf: 0.2 };
  const glb = instantiateGLB('shell_house', 0.88) || instantiateGLB('bldg_kawaii_house', 0.86);
  if (glb) {
    tintRealBuildingGLB(glb, roofHex || '#FF6B8B', trimHex || '#FFE66D', 0.45);
    g.add(glb.wrapper);
  }
  return g;
}

// ==================== PHASE 2 ~ 4 통합 컨트롤러 ====================
export function createPetitFeaturesController(ctx) {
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
    rebuildWorld,
    refreshAvatarVisuals,
    spawnBurst,
    spawnShockwaveRing,
    getWorldAvatarMesh,
    getWorldTreeMesh,
    getPlanetRefs,
    getAmbientAudio,
    openDressupStudio,
    toggleBuilderMode,
    togglePhotoMode,
    openModal,
    closeAllExclusiveDrawers
  } = ctx;

  // 상태 초기화 보장 (Lv.1 시작 시 루카 에너지 10 -> 첫 성장 1회 체험 후 채집·교배·피지컬 미션으로 자연스럽게 수급!)
  function ensureFeatureState() {
    if (typeof state.lukaEnergy !== 'number') state.lukaEnergy = 10;
    if (!state.equippedOrbId) state.equippedOrbId = 'orb_star_kelp';
    if (!Array.isArray(state.completedPhysicalMissions)) state.completedPhysicalMissions = [];
    if (!Array.isArray(state.collectedDriftStars)) state.collectedDriftStars = [];
    if (!state.saphirState) state.saphirState = { rescued: false, shakes: 0, encounters: 0, houseBuilt: false };
    if (!state.marketPrices) state.marketPrices = generateDailyMarketPrices();
    if (!Array.isArray(state.planetMakerTiles)) state.planetMakerTiles = [];
  }

  function generateDailyMarketPrices() {
    return CROPS_CATALOG.map((c, idx) => {
      const pct = idx === 0 ? 42 : idx === 1 ? 71 : idx === 2 ? -34 : 28;
      const base = Math.max(12, Math.round((c.sellPrice || 110) * 0.25));
      const price = Math.max(6, Math.round(base * (1 + pct / 100)));
      return { id: c.id, name: c.name, base, price, pct };
    });
  }

  ensureFeatureState();

  // 월드 전용 피지컬 미션 & 프롭 그룹
  const featureWorldGroup = new T.Group();
  let snowballs = [];
  let snowmanMesh = null;
  let saphirTreeMesh = null;
  let overfedMesh = null;
  let driftStarMesh = null;
  let marketBoardMesh = null;
  let mannequinMesh = null;
  let kalimbaStageMesh = null;
  let starBoatMesh = null;
  let surfSpotMarker = null;
  let villageBuildings = [];
  let deliveryGearAttached = null;
  let activeSurfboardMesh = null;
  let surfWaveGroup = null;
  let surfRings = [];
  let planetGridHelper = null;
  let planetTileMeshes = new Map();
  let weatherPoints = null;

  // 활성 시네마틱 / 미니게임 상태
  const growthCutscene = {
    active: false,
    elapsed: 0,
    duration: 18.0,
    newLevel: 1,
    stage: 1,
    stageName: '',
    helixPoints: null,
    morphSwapped: false,
    auroraFired: false,
    savedYaw: 0,
    savedPitch: 15,
    savedDist: 7.2
  };

  const trophyCutscene = {
    active: false,
    elapsed: 0,
    duration: 2.6,
    itemMesh: null
  };

  const craftCutscene = {
    active: false,
    elapsed: 0,
    duration: 1.8,
    shavings: []
  };

  const surfingGame = {
    active: false,
    balance: 0, // -1 .. +1
    waveTilt: 0,
    scoreRings: 0,
    jumpTimer: 0,
    elapsed: 0,
    speed: 9.5,
    originPos: new T.Vector3()
  };

  const deliveryMission = {
    active: false,
    remainingSec: 45,
    targetName: '포포',
    targetPos: { x: 22, z: -12 },
    dishName: '버섯 생선 수프'
  };

  const planetMaker = {
    active: false,
    activeBrush: 'water_path', // water_path | pebble_path | sand_path | erase
    movingHouse: false
  };

  let treeTimelineOpen = false;
  let activeEmoteTimer = 0;
  let activeEmoteId = null;
  let kalimbaCombo = [];

  // ==================== DOM 오버레이 마운트 ====================
  function mountFeatureOverlays() {
    const gc = document.getElementById('game-container');
    if (!gc || document.getElementById('pp-growth-banner')) return;

    const wrap = document.createElement('div');
    wrap.id = 'pp-petit-features-root';
    wrap.innerHTML = `
      <!-- STEP 4.3 (v28): 18초 풀스크린 3D 산호 세계수 성장 진화 시네마틱 엠블럼 & 건너뛰기 버튼 -->
      <button type="button" id="pp-growth-cs-skip" class="hidden" style="position:fixed;top:14px;right:16px;z-index:10095;padding:8px 16px;border-radius:999px;border:2px solid rgba(255,230,109,0.85);background:rgba(10,36,99,0.84);color:#FFFDF5;font-family:'Jua',sans-serif;font-size:13.5px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.35);">건너뛰기 ▸▸</button>
      <div id="pp-growth-banner" class="hidden">
        <div class="pp-gb-star">✦ 산호 세계수 진화 달성 ✦</div>
        <div class="pp-gb-level" id="pp-gb-level">[ Lv. 2 달성! · 1단계 진화 ]</div>
        <div class="pp-gb-stage" id="pp-gb-stage">【 1단계 : 보석 젤리 새싹 (Stage 1 / 5) 】</div>
        <div class="pp-gb-prog-wrap">
          <div class="pp-gb-prog-lbl" id="pp-gb-prog-lbl">다음 단계까지: 80%</div>
          <div class="pp-gb-prog-bar"><div class="pp-gb-prog-fill" id="pp-gb-prog-fill" style="width:60%;"></div></div>
        </div>
      </div>

      <!-- PHASE 2.3: 쁘띠 플래닛 수직 레벨 타임라인 트리 & 루카 생태 구슬 커스텀 UI -->
      <div id="pp-tree-timeline-overlay" class="hidden">
        <div class="pp-tt-top-left">
          <div class="pp-tt-kicker">현재 산호 세계수 레벨</div>
          <div class="pp-tt-big-lv" id="pp-tt-lv-val">Lv. 1</div>
          <div class="pp-tt-stage-pill" id="pp-tt-stage-val">1단계 : 아쿠아 루카 새싹</div>
          <div class="pp-tt-luka-pill">${render3DUIIcon('gift', 18)} 보유 루카 에너지: <strong id="pp-tt-luka-val">25</strong></div>
        </div>
        <button type="button" id="pp-tt-close-btn" class="pp-tt-close-btn" aria-label="닫기">✕ 닫기</button>

        <div class="pp-tt-center-card" id="pp-tt-detail-card">
          <div class="pp-tt-card-head" id="pp-tt-card-title">Lv.2 · 농사 구역 +3</div>
          <div class="pp-tt-card-desc" id="pp-tt-card-desc">해초 텃밭 경작 속도가 빨라져요</div>
          <div class="pp-tt-card-cost" id="pp-tt-card-cost">필요 루카: 25 / 10</div>
          <button type="button" id="pp-tt-grow-btn" class="pp-tt-grow-btn">${render3DUIIcon('world_tree', 18)} 산호 세계수 성장</button>
        </div>

        <div class="pp-tt-right-timeline">
          <div class="pp-tt-rail-title">성장 타임라인</div>
          <div class="pp-tt-rail-list" id="pp-tt-rail-list"></div>
        </div>

        <div class="pp-tt-orb-dock">
          <div class="pp-tt-orb-title">${render3DUIIcon('abyss_core', 18)} 생태 구슬(루카) 편집 — 마을 바닥·날씨 즉시 변화!</div>
          <div class="pp-tt-orb-row" id="pp-tt-orb-row"></div>
        </div>
      </div>

      <!-- PHASE 3.2: 아쿠아 서핑 파도 밸런스 아치 게이지 & 점프 HUD -->
      <div id="pp-surfing-hud" class="hidden">
        <div class="pp-surf-top">
          <span>${render3DUIIcon('surfboard', 18)} 파도타기 챌린지</span>
          <strong id="pp-surf-rings-lbl">별빛 고리 0 / 5</strong>
          <button type="button" id="pp-surf-exit-btn">그만하기</button>
        </div>
        <div class="pp-surf-arch-wrap">
          <div class="pp-surf-arch-bar">
            <div class="pp-surf-safe-zone"></div>
            <div class="pp-surf-needle" id="pp-surf-needle">${render3DUIIcon('surfboard', 20)}</div>
          </div>
          <div class="pp-surf-hint">좌/우 방향키(또는 버튼)로 균형을 잡고 파도 위에서 점프!</div>
        </div>
        <div class="pp-surf-controls">
          <button type="button" id="pp-surf-left-btn">◀ 왼쪽 기울기</button>
          <button type="button" id="pp-surf-jump-btn" class="jump">${render3DUIIcon('stamina', 16)} 360° 파도 점프!</button>
          <button type="button" id="pp-surf-right-btn">오른쪽 기울기 ▶</button>
        </div>
      </div>

      <!-- PHASE 3.6: 노란 헬멧 스타 오더 배달 중 상단 HUD -->
      <div id="pp-delivery-hud" class="hidden">
        <span class="badge">${render3DUIIcon('van', 18)} 스타 오더 배달 중!</span>
        <span id="pp-deliv-desc">포포에게 버섯 생선 수프 배달</span>
        <strong id="pp-deliv-timer">45초</strong>
        <button type="button" id="pp-deliv-complete-btn">${render3DUIIcon('van', 18)} 즉시 도착 배달!</button>
      </div>

      <!-- PHASE 4.2: 정면 클로즈업 트로피 자랑 말풍선 -->
      <div id="pp-trophy-dialog" class="hidden">
        <div class="pp-trophy-badge" id="pp-trophy-badge">✦ 도감 해금!</div>
        <div class="pp-trophy-line" id="pp-trophy-line">포획 성공! 매끈이송편게를 처음으로 잡았다!</div>
      </div>

      <!-- PHASE 4.3: 작업대 정면 클로즈업 대패질/톱질 제작 컷신 바 -->
      <div id="pp-craft-cutscene-bar" class="hidden">
        <span id="pp-craft-cs-txt">도면 스케치 & 대패질 제작 중...</span>
        <button type="button" id="pp-craft-cs-skip">건너뛰기 ▸▸</button>
      </div>

      <!-- PHASE 4.5: 플래닛 메이커 탑뷰 그리드 건설 & 바닥재 브러시 독 -->
      <div id="pp-planet-maker-dock" class="hidden">
        <div class="pp-pm-head">
          <strong>${render3DUIIcon('decorator', 20)} 어항 조경 에디터 (탑뷰 그리드 편집)</strong>
          <span>바닥을 클릭·드래그해 물길·자갈길을 칠하거나 집을 옮겨보세요!</span>
          <button type="button" id="pp-pm-exit-btn">완료</button>
        </div>
        <div class="pp-pm-tools">
          <button type="button" class="pp-pm-btn active" data-pm-brush="water_path">${render3DUIIcon('watering', 16)} 바캉스 파도 물길</button>
          <button type="button" class="pp-pm-btn" data-pm-brush="pebble_path">${render3DUIIcon('shell', 16)} 정원 자갈길</button>
          <button type="button" class="pp-pm-btn" data-pm-brush="sand_path">${render3DUIIcon('seed_bag', 16)} 모래사장 길</button>
          <button type="button" class="pp-pm-btn" data-pm-brush="erase">${render3DUIIcon('sprout', 16)} 타일 지우기</button>
          <button type="button" class="pp-pm-btn" id="pp-pm-move-house">${render3DUIIcon('house', 16)} 소라집 앞으로 이동</button>
        </div>
      </div>

      <!-- PHASE 3.8: 1~7 도레미 칼림바 & 리듬 댄스 오버레이 -->
      <div id="pp-kalimba-bar" class="hidden">
        <div class="pp-kal-head">
          <span>${render3DUIIcon('music', 18)} 별빛 무대 1~7 도레미 칼림바 · 목표 멜로디: <strong>1 - 3 - 5 - 7 - 5</strong></span>
          <span id="pp-kal-combo">콤보: 0/5</span>
          <button type="button" id="pp-kal-close">✕</button>
        </div>
        <div class="pp-kal-keys">
          ${['1 도', '2 레', '3 미', '4 파', '5 솔', '6 라', '7 시'].map((lbl, i) => `
            <button type="button" class="pp-kal-key" data-kal-note="${i + 1}">${lbl}</button>
          `).join('')}
        </div>
      </div>

      <!-- PHASE 4.6: 트릭시 & 쿠쿠 아침 뉴스 브리핑 오버레이 -->
      <div id="pp-broadcast-overlay" class="hidden">
        <div class="pp-bc-card">
          <div class="pp-bc-live">LIVE · 아쿠아리아 해류 아침 방송</div>
          <div class="pp-bc-hosts">${render3DUIIcon('broadcast', 22)} 진행자 아기문어 루루 & 해달 포포</div>
          <p class="pp-bc-script" id="pp-bc-script"></p>
          <button type="button" id="pp-bc-close-btn">${render3DUIIcon('sprout', 18)} 기분 좋게 하루 시작하기!</button>
        </div>
      </div>

      <!-- 소라폰 (아쿠아리아 스마트폰 앱 런처) -->
      <div id="pp-lumiphone-overlay" class="hidden">
        <div class="pp-phone-shell">
          <div class="pp-phone-notch"><span style="display:inline-flex;align-items:center;gap:6px;">${render3DUIIcon('phone', 20)} 소라폰</span><button type="button" id="pp-phone-close">닫기</button></div>
          <div class="pp-phone-body" id="pp-phone-body"></div>
        </div>
      </div>

      <!-- PHASE 3.9: 포토 모드 12종 이모트 패널 & 폴라로이드 스냅샷 모달 -->
      <div id="pp-emote-strip" class="hidden">
        ${EMOTE_12_LIST.map((em) => `<button type="button" class="pp-emote-btn" data-emote-id="${em.id}" title="${em.name}">${render3DUIIcon('hand', 18)}<span>${em.name}</span></button>`).join('')}
        <button type="button" id="pp-polaroid-snap-btn" class="pp-emote-snap">${render3DUIIcon('camera', 18)} 찰칵!</button>
      </div>
      <div id="pp-polaroid-modal" class="hidden">
        <div class="pp-pol-frame">
          <div class="pp-pol-pic" id="pp-pol-pic">${render3DUIIcon('camera', 26)} 기념사진 촬영 완료!</div>
          <div class="pp-pol-cap" id="pp-pol-cap">아쿠아리아에서의 반짝이는 추억</div>
          <button type="button" id="pp-pol-close">앨범에 간직하기</button>
        </div>
      </div>
    `;
    gc.appendChild(wrap);
    bindFeatureUIEvents();
  }

  // ==================== 월드 내 신규 피지컬 미션 & 쁘띠 프롭 스폰 ====================
  function rebuildFeatureWorld() {
    ensureFeatureState();
    while (featureWorldGroup.children.length) {
      const ch = featureWorldGroup.children[0];
      featureWorldGroup.remove(ch);
      disposeObject3DTree(ch);
    }
    if (!scene.children.includes(featureWorldGroup)) {
      scene.add(featureWorldGroup);
    }
    snowballs = [];
    snowmanMesh = null;
    saphirTreeMesh = null;
    overfedMesh = null;
    driftStarMesh = null;
    marketBoardMesh = null;
    mannequinMesh = null;
    kalimbaStageMesh = null;
    starBoatMesh = null;
    surfSpotMarker = null;
    villageBuildings = [];

    if (state.currentZone !== 'planet') return;

    // STEP 3 & STEP 7 (v28): 초기 테라리움 돔은 100% 텅 빈 황토 대지로 시작!
    // 챕터 5+ 및 세계수 단계(Lv.3~5) 해금 또는 [체험 ON]일 때만 카페·박물관·눈덩이 언덕·서핑 풀장이 차례로 등장!
    const stg = (state.devMode || state.visitingVillageId) ? 6 : (state.story?.stage || 0);
    const wtLv = (state.devMode || state.visitingVillageId) ? 10 : (state.worldTree?.level || 0);
    const unlockCafe = Boolean(state.devMode || state.visitingVillageId || state.story?.builtCafe || stg >= 5 || wtLv >= 4);
    const unlockMuseum = Boolean(state.devMode || state.visitingVillageId || state.story?.builtMuseum || stg >= 6 || wtLv >= 5);
    const unlockLeisure = Boolean(state.devMode || state.visitingVillageId || stg >= 5 || wtLv >= 5);

    if (unlockLeisure) {
      // 1) 눈송이 언덕: 굴리면 커지는 진주 눈덩이 2개
      if (!state.completedPhysicalMissions.includes('pm_snowman')) {
        for (const [idx, pos] of [[11.0, 21.0], [15.2, 21.0]].entries()) {
          const radius = idx === 0 ? 0.34 : 0.25;
          const m = buildSnowballMesh(radius);
          m.position.set(pos[0], getTerrainHeightWorld(pos[0], pos[1]), pos[1]);
          featureWorldGroup.add(m);
          snowballs.push({ id: `sb_${idx}`, mesh: m, x: pos[0], z: pos[1], radius, vx: 0, vz: 0 });
        }
      } else {
        snowmanMesh = buildCompleteSnowmanMesh();
        snowmanMesh.position.set(13.0, getTerrainHeightWorld(13.0, 21.0), 21.0);
        featureWorldGroup.add(snowmanMesh);
      }

      // 2) 해변 서핑보드 파도타기 스팟
      surfSpotMarker = buildSurfboardMesh();
      surfSpotMarker.position.set(2.0, getTerrainHeightWorld(2.0, 35.5) + 0.35, 35.5);
      surfSpotMarker.rotation.x = 0.25;
      surfSpotMarker.userData = { interactKind: 'surf_challenge' };
      featureWorldGroup.add(surfSpotMarker);

      // 3) 별바다 원정 보트
      starBoatMesh = buildStarBoatMesh();
      starBoatMesh.position.set(-10.0, -0.18, 39.2);
      starBoatMesh.rotation.y = 0.45;
      featureWorldGroup.add(starBoatMesh);

      if (!state.saphirState.rescued) {
        saphirTreeMesh = buildSaphirInTreeMesh();
        saphirTreeMesh.position.set(18.0, getTerrainHeightWorld(18.0, -2.0), -2.0);
        featureWorldGroup.add(saphirTreeMesh);
      }
      if (!state.completedPhysicalMissions.includes('pm_porridge')) {
        overfedMesh = buildOverfedNeighborMesh();
        overfedMesh.position.set(-5.5, getTerrainHeightWorld(-5.5, 16.5), 16.5);
        featureWorldGroup.add(overfedMesh);
      }
      if (!state.completedPhysicalMissions.includes('pm_drift_star')) {
        driftStarMesh = buildDriftStarMesh();
        driftStarMesh.position.set(-28.0, getTerrainHeightWorld(-28.0, 8.0) + 0.3, 8.0);
        featureWorldGroup.add(driftStarMesh);
      }

      marketBoardMesh = buildMarketBoardMesh();
      marketBoardMesh.position.set(19.2, getTerrainHeightWorld(19.2, -10.5), -10.5);
      marketBoardMesh.rotation.y = -0.35;
      featureWorldGroup.add(marketBoardMesh);

      mannequinMesh = buildMannequinStandMesh();
      mannequinMesh.position.set(27.2, getTerrainHeightWorld(27.2, -10.8), -10.8);
      mannequinMesh.rotation.y = -0.5;
      featureWorldGroup.add(mannequinMesh);

      kalimbaStageMesh = buildKalimbaStageMesh();
      kalimbaStageMesh.position.set(10.5, getTerrainHeightWorld(10.5, 10.0), 10.0);
      featureWorldGroup.add(kalimbaStageMesh);
    }

    // 퀘스트 해금 건물들만 등장!
    const buildingSpecs = [];
    if (unlockCafe) {
      buildingSpecs.push({ kind: 'village_cafe', label: '딸기 케이크 노천 카페', x: 24.0, z: 12.0, ry: -0.65, range: 7.4, build: buildStarlightCafeMesh });
    }
    if (unlockMuseum) {
      buildingSpecs.push({ kind: 'village_museum', label: '아쿠아 수족관 박물관', x: 16.0, z: -28.0, ry: -0.18, range: 7.6, build: buildAquaMuseumMesh });
    }
    if (unlockLeisure) {
      buildingSpecs.push(
        { kind: 'village_center', label: '아쿠아 이웃 센터', x: -2.0, z: -28.0, ry: 0.05, range: 7.6, build: buildNeighborCenterMesh },
        { kind: 'neighbor_house_coco', label: '코코의 산호 오두막', x: -34.0, z: -12.0, ry: 0.55, range: 6.4, build: () => buildNeighborHouseMesh('neighbor_house_coco', '코코', '#FF6B8B', '#FFF5EE', '#FFE66D') },
        { kind: 'neighbor_house_toto', label: '토토의 바이올렛 별장', x: 36.0, z: -18.0, ry: -0.65, range: 6.4, build: () => buildNeighborHouseMesh('neighbor_house_toto', '토토', '#9E6BF1', '#F9F6FF', '#16C79A') }
      );
    }
    for (const sp of buildingSpecs) {
      const bm = sp.build();
      bm.position.set(sp.x, getTerrainHeightWorld(sp.x, sp.z), sp.z);
      bm.rotation.y = sp.ry;
      featureWorldGroup.add(bm);
      villageBuildings.push({
        mesh: bm,
        kind: sp.kind,
        label: sp.label,
        x: sp.x,
        z: sp.z,
        range: sp.range
      });
    }

    // 9) 플래닛 메이커로 칠한 바닥재 타일 복원
    planetTileMeshes.clear();
    for (const tile of state.planetMakerTiles || []) {
      mountPlanetMakerTile(tile);
    }

    // 10) 생태 구슬 테마 적용
    applyEcologyOrbVisuals(state.equippedOrbId, false);
  }

  function mountPlanetMakerTile(tile) {
    const key = `${tile.gx}_${tile.gz}`;
    const old = planetTileMeshes.get(key);
    if (old) featureWorldGroup.remove(old);
    const colMap = {
      water_path: { hex: '#48CAE4', emi: '#72EFDD', op: 0.85 },
      pebble_path: { hex: '#D8CFC2', emi: '#000000', op: 0.96 },
      sand_path: { hex: '#F4D35E', emi: '#FFE66D', op: 0.92 }
    };
    const cfg = colMap[tile.brush];
    if (!cfg) { planetTileMeshes.delete(key); return; }
    const m = new T.Mesh(
      new T.BoxGeometry(2.4, 0.08, 2.4),
      mat(cfg.hex, tile.brush === 'water_path' ? 0.14 : 0.78, 0.06, cfg.emi, tile.brush === 'water_path' ? 0.28 : 0, cfg.op)
    );
    const wx = tile.gx * 2.5;
    const wz = tile.gz * 2.5;
    m.position.set(wx, getTerrainHeightWorld(wx, wz) + 0.05, wz);
    m.receiveShadow = true;
    featureWorldGroup.add(m);
    planetTileMeshes.set(key, m);
  }

  // ==================== STEP 4.3 (v28): 18초 장편 풀스크린 3D 산호 세계수 단계 진화 시네마틱 ====================
  function finishGrowthCutsceneNow() {
    if (!growthCutscene.active) return;
    const baseY = getTerrainHeightWorld(0, 0);
    if (!growthCutscene.morphSwapped) {
      growthCutscene.morphSwapped = true;
      rebuildWorld();
    }
    const wt = getWorldTreeMesh?.();
    if (wt) wt.scale.set(1, 1, 1);
    growthCutscene.active = false;
    document.getElementById('pp-growth-banner')?.classList.add('hidden');
    document.getElementById('pp-growth-cs-skip')?.classList.add('hidden');
    if (growthCutscene.helixPoints) {
      scene.remove(growthCutscene.helixPoints);
      growthCutscene.helixPoints.geometry?.dispose?.();
      growthCutscene.helixPoints.material?.dispose?.();
      growthCutscene.helixPoints = null;
    }
    camRig.targetYaw = growthCutscene.savedYaw;
    camRig.targetPitchDeg = growthCutscene.savedPitch;
    camRig.targetDist = growthCutscene.savedDist;
    setFieldHUDVisible(true);
    spawnShockwaveRing(new T.Vector3(0, baseY, 0), '#FFD166', 0.6, 14.0, 1.3, 0.14);
    if (window.__aquariaPhotoStudio?.offerMilestonePhoto) {
      window.__aquariaPhotoStudio.offerMilestonePhoto({
        chapterTitle: `산호 세계수 Lv.${growthCutscene.newLevel} (${growthCutscene.stage}단계) 진화 기념!`,
        placeLabel: '중앙 보석 세계수 광장',
        backdropPos: { x: 0, z: 0 }
      });
    }
  }

  function startTreeGrowthCutscene(newLevel = null) {
    ensureFeatureState();
    closeAllExclusiveDrawers?.('cutscene');
    const targetLv = newLevel || Math.max(1, (state.worldTree?.level || 0) + 1);
    state.worldTree.level = targetLv;
    state.playerLevel = Math.max(state.playerLevel || 1, targetLv);
    const stage = getWorldTreeStageFromLevel(targetLv);
    const tl = WORLD_TREE_TIMELINE.find((t) => t.lv >= targetLv) || WORLD_TREE_TIMELINE[WORLD_TREE_TIMELINE.length - 1];

    treeTimelineOpen = false;
    document.getElementById('pp-tree-timeline-overlay')?.classList.add('hidden');
    setFieldHUDVisible(false);

    growthCutscene.active = true;
    growthCutscene.elapsed = 0;
    growthCutscene.duration = 18.0;
    growthCutscene.newLevel = targetLv;
    growthCutscene.stage = stage;
    growthCutscene.stageName = tl.stageName;
    growthCutscene.morphSwapped = false;
    growthCutscene.auroraFired = false;
    growthCutscene.savedYaw = camRig.targetYaw;
    growthCutscene.savedPitch = camRig.targetPitchDeg;
    growthCutscene.savedDist = camRig.targetDist;

    document.getElementById('pp-growth-cs-skip')?.classList.remove('hidden');

    // 0.0~4.0s 뿌리 별빛 소용돌이 파티클 96개 생성
    if (growthCutscene.helixPoints) {
      scene.remove(growthCutscene.helixPoints);
      growthCutscene.helixPoints.geometry?.dispose?.();
      growthCutscene.helixPoints.material?.dispose?.();
    }
    const cnt = 96;
    const arr = new Float32Array(cnt * 3);
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 8;
      const r = 2.6 - (i / cnt) * 1.6;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = 0.15 + (i / cnt) * 6.5;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(arr, 3));
    growthCutscene.helixPoints = new T.Points(
      geo,
      new T.PointsMaterial({ color: '#FFE66D', size: 0.38, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false })
    );
    growthCutscene.helixPoints.position.set(0, getTerrainHeightWorld(0, 0), 0);
    scene.add(growthCutscene.helixPoints);

    const lvEl = document.getElementById('pp-gb-level');
    const stEl = document.getElementById('pp-gb-stage');
    const prLbl = document.getElementById('pp-gb-prog-lbl');
    const prFill = document.getElementById('pp-gb-prog-fill');
    const nextTl = WORLD_TREE_TIMELINE.find((t) => t.lv > targetLv) || tl;
    const pct = Math.min(100, Math.round(((state.lukaEnergy || 0) / Math.max(1, nextTl.needLuka)) * 100));
    if (lvEl) lvEl.textContent = `[ Lv. ${targetLv} 달성! · ${stage}단계 진화 ]`;
    if (stEl) stEl.textContent = `【 ${tl.stageName} (Stage ${stage} / 5) 】`;
    if (prLbl) prLbl.textContent = `다음 Lv.${nextTl.lv}(${nextTl.title})까지: ${pct}% (루카 ${state.lukaEnergy}/${nextTl.needLuka})`;
    if (prFill) prFill.style.width = `${pct}%`;

    saveState();
    updateHUD();
  }

  // ==================== PHASE 2.3: 수직 레벨 타임라인 & 루카 구슬 커스텀 UI ====================
  let selectedTimelineLv = 2;

  function openTreeTimelineModal() {
    ensureFeatureState();
    closeAllExclusiveDrawers?.('tree_timeline');
    treeTimelineOpen = true;
    setFieldHUDVisible(false);
    selectedTimelineLv = Math.max(1, (state.worldTree?.level || 0) + 1);
    renderTreeTimelineUI();
    document.getElementById('pp-tree-timeline-overlay')?.classList.remove('hidden');
  }

  function closeTreeTimelineModal() {
    treeTimelineOpen = false;
    document.getElementById('pp-tree-timeline-overlay')?.classList.add('hidden');
    setFieldHUDVisible(true);
  }

  function renderTreeTimelineUI() {
    const curLv = Math.max(1, state.worldTree?.level || 1);
    const curStage = getWorldTreeStageFromLevel(curLv);
    const curTl = WORLD_TREE_TIMELINE.find((t) => t.lv >= curLv) || WORLD_TREE_TIMELINE[0];
    const selTl = WORLD_TREE_TIMELINE.find((t) => t.lv === selectedTimelineLv) || WORLD_TREE_TIMELINE.find((t) => t.lv > curLv) || WORLD_TREE_TIMELINE[WORLD_TREE_TIMELINE.length - 1];

    const lvEl = document.getElementById('pp-tt-lv-val');
    const stEl = document.getElementById('pp-tt-stage-val');
    const lkEl = document.getElementById('pp-tt-luka-val');
    if (lvEl) lvEl.textContent = `Lv. ${curLv}`;
    if (stEl) stEl.textContent = `${curTl.stageName} (Stage ${curStage}/5)`;
    if (lkEl) lkEl.textContent = String(state.devMode ? 999 : (state.lukaEnergy || 0));

    const rail = document.getElementById('pp-tt-rail-list');
    if (rail) {
      rail.innerHTML = [...WORLD_TREE_TIMELINE].reverse().map((node) => {
        const done = curLv >= node.lv;
        const active = selTl.lv === node.lv;
        const stageGlb = `worldtree_kawaii_s${Math.max(1, Math.min(5, node.stage || 1))}`;
        return `
          <button type="button" class="pp-tt-node ${done ? 'done' : ''} ${active ? 'active' : ''}" data-tt-lv="${node.lv}">
            <span class="ico">${render3DUIIcon(stageGlb, 22)}</span>
            <span class="meta"><strong>Lv.${node.lv}</strong><small>${node.title}</small></span>
          </button>
        `;
      }).join('');
      rail.querySelectorAll('[data-tt-lv]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedTimelineLv = Number(btn.dataset.ttLv);
          renderTreeTimelineUI();
        });
      });
    }

    const cTitle = document.getElementById('pp-tt-card-title');
    const cDesc = document.getElementById('pp-tt-card-desc');
    const cCost = document.getElementById('pp-tt-card-cost');
    const growBtn = document.getElementById('pp-tt-grow-btn');
    const haveLuka = state.devMode ? 999 : (state.lukaEnergy || 0);
    if (cTitle) cTitle.innerHTML = `${render3DUIIcon(`worldtree_kawaii_s${Math.max(1, Math.min(5, selTl.stage || 1))}`, 20)} <span>Lv.${selTl.lv} · ${selTl.title}</span>`;
    if (cDesc) cDesc.textContent = selTl.reward;
    if (cCost) cCost.textContent = `필요 루카 에너지: ${haveLuka} / ${selTl.needLuka}`;
    if (growBtn) {
      const canGrow = haveLuka >= selTl.needLuka || state.devMode;
      growBtn.disabled = !canGrow;
      growBtn.innerHTML = curLv >= selTl.lv
        ? `${render3DUIIcon('star_berry', 18)} <span>성장 연출 다시 보기</span>`
        : `${render3DUIIcon('world_tree', 18)} <span>산호 세계수 성장!</span>`;
    }

    const orbRow = document.getElementById('pp-tt-orb-row');
    if (orbRow) {
      const orbGlbMap = { orb_star_kelp: 'star_berry', orb_pink_sand: 'flower', orb_pearl_snow: 'abyss_core' };
      orbRow.innerHTML = LUKA_ECOLOGY_ORBS.map((orb) => `
        <button type="button" class="pp-tt-orb-btn ${state.equippedOrbId === orb.id ? 'active' : ''}" data-orb-id="${orb.id}">
          ${render3DUIIcon(orbGlbMap[orb.id] || 'abyss_core', 20)}<strong>${orb.name}</strong>
        </button>
      `).join('');
      orbRow.querySelectorAll('[data-orb-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          applyEcologyOrbVisuals(btn.dataset.orbId, true);
          renderTreeTimelineUI();
        });
      });
    }
  }

  function applyEcologyOrbVisuals(orbId, notify = true) {
    const orb = LUKA_ECOLOGY_ORBS.find((o) => o.id === orbId) || LUKA_ECOLOGY_ORBS[0];
    state.equippedOrbId = orb.id;
    const pRefs = getPlanetRefs?.();
    if (pRefs?.floorMeshes?.[0]?.material?.color) {
      pRefs.floorMeshes[0].material.color.set(orb.groundHex);
    }
    if (scene?.fog) {
      scene.fog.color.set(orb.fogHex);
    }
    // 날씨 파티클 (눈송이 / 벚꽃 / 별빛)
    if (weatherPoints) {
      scene.remove(weatherPoints);
      weatherPoints = null;
    }
    const cnt = orb.weather === 'snow' ? 140 : 80;
    const arr = new Float32Array(cnt * 3);
    for (let i = 0; i < cnt; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 90;
      arr[i * 3 + 1] = 1.0 + Math.random() * 14;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(arr, 3));
    weatherPoints = new T.Points(
      geo,
      new T.PointsMaterial({ color: orb.particleHex, size: orb.weather === 'snow' ? 0.36 : 0.28, transparent: true, opacity: 0.85, depthWrite: false })
    );
    weatherPoints.userData = { weather: orb.weather };
    scene.add(weatherPoints);

    if (notify) {
      saveState();
      showToast(`[${orb.name}] 장착! 마을 바닥과 날씨가 즉시 바뀌었어요!`);
    }
  }

  // ==================== PHASE 3: 피지컬 미션 완료 헬퍼 ====================
  function completePhysicalMission(missionId, customMsg = '') {
    ensureFeatureState();
    const spec = PHYSICAL_SIDE_MISSIONS.find((m) => m.id === missionId);
    if (!spec) return;
    const firstTime = !state.completedPhysicalMissions.includes(missionId);
    if (firstTime) {
      state.completedPhysicalMissions.push(missionId);
      state.coins += spec.rewardCoins;
      state.lukaEnergy = (state.lukaEnergy || 0) + spec.rewardLuka;
      saveState();
      updateHUD();
    }
    triggerTrophyCloseup(
      customMsg || `${spec.title} 성공! (+${spec.rewardCoins} G · 루카 +${spec.rewardLuka})`,
      firstTime ? '★ 피지컬 미션 클리어!' : '✦ 챌린지 성공!'
    );
  }

  // ==================== PHASE 3.2: 🏄 아쿠아 서핑보드 파도타기 챌린지 ====================
  function startWaveSurfingChallenge() {
    if (surfingGame.active) return;
    setFieldHUDVisible(false);
    surfingGame.active = true;
    surfingGame.balance = 0;
    surfingGame.waveTilt = 0;
    surfingGame.scoreRings = 0;
    surfingGame.jumpTimer = 0;
    surfingGame.elapsed = 0;
    surfingGame.originPos.copy(player.pos);

    player.pos.set(0, 0.25, 42.0);
    player.facingYaw = 0;

    if (activeSurfboardMesh) scene.remove(activeSurfboardMesh);
    activeSurfboardMesh = buildSurfboardMesh();
    scene.add(activeSurfboardMesh);

    if (surfWaveGroup) scene.remove(surfWaveGroup);
    surfWaveGroup = new T.Group();
    const tunnel = buildSurfingWaveTunnelMesh();
    tunnel.position.set(0, -0.3, 52.0);
    surfWaveGroup.add(tunnel);

    surfRings = [];
    for (let i = 0; i < 5; i++) {
      const rx = (i % 2 === 0 ? -1 : 1) * 2.2;
      const rz = 46.0 + i * 7.5;
      const ring = new T.Mesh(
        new T.TorusGeometry(1.5, 0.14, 10, 28),
        mat('#FFE66D', 0.2, 0.4, '#72EFDD', 0.65)
      );
      ring.position.set(rx, 1.5, rz);
      surfWaveGroup.add(ring);
      surfRings.push({ mesh: ring, x: rx, z: rz, passed: false });
    }
    scene.add(surfWaveGroup);

    const rLbl = document.getElementById('pp-surf-rings-lbl');
    if (rLbl) rLbl.textContent = '별빛 고리 0 / 5';
    document.getElementById('pp-surfing-hud')?.classList.remove('hidden');
    showToast('서핑보드 장착! 파도 밸런스를 맞추고 360° 점프로 고리 5개를 통과하세요!');
  }

  function stopWaveSurfingChallenge(won = false) {
    surfingGame.active = false;
    document.getElementById('pp-surfing-hud')?.classList.add('hidden');
    if (activeSurfboardMesh) { scene.remove(activeSurfboardMesh); activeSurfboardMesh = null; }
    if (surfWaveGroup) { scene.remove(surfWaveGroup); surfWaveGroup = null; }
    surfRings = [];
    player.pos.set(2.0, getTerrainHeightWorld(2.0, 33.0), 33.0);
    setFieldHUDVisible(true);
    if (won) {
      completePhysicalMission('pm_surfing', '서핑 마스터 성공! 파도 360° 플립 & 별빛 고리 5개 완벽 통과!');
    }
  }

  // ==================== PHASE 3.6: 노란 헬멧 스타 오더 배달 ====================
  function startStarOrderDelivery(dishName = '버섯 생선 수프', targetName = '포포', targetPos = { x: 21.6, z: -11.4 }) {
    deliveryMission.active = true;
    deliveryMission.remainingSec = 45;
    deliveryMission.dishName = dishName;
    deliveryMission.targetName = targetName;
    deliveryMission.targetPos = targetPos;

    const av = getWorldAvatarMesh?.();
    if (av) {
      if (deliveryGearAttached) av.remove(deliveryGearAttached);
      deliveryGearAttached = buildDeliveryGearMesh();
      av.add(deliveryGearAttached);
    }

    const dDesc = document.getElementById('pp-deliv-desc');
    if (dDesc) dDesc.textContent = `${targetName}에게 [${dishName}] 배달 중!`;
    document.getElementById('pp-delivery-hud')?.classList.remove('hidden');
    showToast('노란 배달 헬멧 & 보온 가방 착용! 45초 안에 이웃 문 앞까지 배달하세요!');
  }

  function finishStarOrderDelivery(success = true) {
    deliveryMission.active = false;
    document.getElementById('pp-delivery-hud')?.classList.add('hidden');
    const av = getWorldAvatarMesh?.();
    if (av && deliveryGearAttached) {
      av.remove(deliveryGearAttached);
      deliveryGearAttached = null;
    }
    if (success) {
      completePhysicalMission('pm_delivery', `${deliveryMission.targetName}에게 [${deliveryMission.dishName}] 따끈하게 배달 완료!`);
    } else {
      showToast('배달 시간이 초과되었어요! 루미폰에서 다시 도전해 보세요!');
    }
  }

  // ==================== PHASE 4.2 & 4.3: 트로피 정면 자랑 컷신 & 작업대 대패질 컷신 ====================
  function triggerTrophyCloseup(message, badgeText = '✦ 도감 해금!') {
    trophyCutscene.active = true;
    trophyCutscene.elapsed = 0;
    setFieldHUDVisible(false);
    const bEl = document.getElementById('pp-trophy-badge');
    const lEl = document.getElementById('pp-trophy-line');
    if (bEl) bEl.textContent = badgeText;
    if (lEl) lEl.textContent = message;
    document.getElementById('pp-trophy-dialog')?.classList.remove('hidden');
    spawnBurst(player.pos, '#FFE66D', 24);
  }

  function triggerWorkbenchCraftCutscene(itemName = '산호 수제 가구') {
    craftCutscene.active = true;
    craftCutscene.elapsed = 0;
    setFieldHUDVisible(false);
    const tEl = document.getElementById('pp-craft-cs-txt');
    if (tEl) tEl.textContent = `[${itemName}] 도면 스케치 & 대패질 제작 중...`;
    document.getElementById('pp-craft-cutscene-bar')?.classList.remove('hidden');
    spawnBurst(player.pos, '#F4D35E', 18);
  }

  function finishCraftCutscene() {
    craftCutscene.active = false;
    document.getElementById('pp-craft-cutscene-bar')?.classList.add('hidden');
    setFieldHUDVisible(true);
  }

  // ==================== PHASE 4.5: 플래닛 메이커 탑뷰 그리드 섬꾸 & 바닥재 브러시 ====================
  function togglePlanetMaker(forceVal) {
    const next = typeof forceVal === 'boolean' ? forceVal : !planetMaker.active;
    planetMaker.active = next;
    document.getElementById('pp-planet-maker-dock')?.classList.toggle('hidden', !next);
    setFieldHUDVisible(!next);

    if (next) {
      if (!planetGridHelper) {
        planetGridHelper = new T.GridHelper(120, 48, 0xFFFFFF, 0x90F1EF);
        planetGridHelper.position.y = 0.08;
        planetGridHelper.material.transparent = true;
        planetGridHelper.material.opacity = 0.36;
      }
      scene.add(planetGridHelper);
      showToast('플래닛 메이커 탑뷰 건설 ON! 바닥을 탭해 물길·자갈길을 그려보세요!');
    } else {
      if (planetGridHelper) scene.remove(planetGridHelper);
      saveState();
      showToast('플래닛 메이커 저장 완료!');
    }
  }

  function handlePlanetMakerGridPaint(worldX, worldZ) {
    if (!planetMaker.active) return;
    const gx = Math.round(worldX / 2.5);
    const gz = Math.round(worldZ / 2.5);
    if (planetMaker.activeBrush === 'erase') {
      state.planetMakerTiles = (state.planetMakerTiles || []).filter((t) => !(t.gx === gx && t.gz === gz));
      mountPlanetMakerTile({ gx, gz, brush: 'erase' });
    } else {
      const list = (state.planetMakerTiles || []).filter((t) => !(t.gx === gx && t.gz === gz));
      const tile = { gx, gz, brush: planetMaker.activeBrush };
      list.push(tile);
      state.planetMakerTiles = list;
      mountPlanetMakerTile(tile);
    }
    saveState();
  }

  // ==================== PHASE 3.8: 🎵 1~7 도레미 칼림바 & 리듬 댄스 ====================
  const KALIMBA_FREQS = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77];
  const KALIMBA_TARGET = [1, 3, 5, 7, 5];
  let sharedKalimbaAudioCtx = null;

  function playKalimbaNote(noteIdx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        if (!sharedKalimbaAudioCtx) sharedKalimbaAudioCtx = new AC();
        if (sharedKalimbaAudioCtx.state === 'suspended') sharedKalimbaAudioCtx.resume().catch(() => {});
        const ac = sharedKalimbaAudioCtx;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.value = KALIMBA_FREQS[Math.max(0, Math.min(6, noteIdx - 1))];
        gain.gain.setValueAtTime(0.18, ac.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.55);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start();
        osc.stop(ac.currentTime + 0.58);
      }
    } catch (_) {}

    const expected = KALIMBA_TARGET[kalimbaCombo.length];
    if (noteIdx === expected) {
      kalimbaCombo.push(noteIdx);
      spawnBurst(player.pos, '#FFE66D', 10);
    } else {
      kalimbaCombo = noteIdx === KALIMBA_TARGET[0] ? [noteIdx] : [];
    }
    const cEl = document.getElementById('pp-kal-combo');
    if (cEl) cEl.textContent = `콤보: ${kalimbaCombo.length}/5`;
    if (kalimbaCombo.length >= 5) {
      kalimbaCombo = [];
      document.getElementById('pp-kalimba-bar')?.classList.add('hidden');
      setFieldHUDVisible(true);
      completePhysicalMission('pm_kalimba', '🎵 별빛 칼림바 1-3-5-7-5 멜로디 & 리듬 댄스 완벽 연주!');
    }
  }

  // ==================== PHASE 4.6: 트릭시 & 쿠쿠 아침 뉴스 & 루미폰 12앱 ====================
  function openMorningBroadcast() {
    ensureFeatureState();
    closeAllExclusiveDrawers?.('broadcast');
    setFieldHUDVisible(false);
    const bestCrop = [...state.marketPrices].sort((a, b) => b.pct - a.pct)[0];
    const orb = LUKA_ECOLOGY_ORBS.find((o) => o.id === state.equippedOrbId) || LUKA_ECOLOGY_ORBS[0];
    const el = document.getElementById('pp-bc-script');
    if (el) {
      el.innerHTML = `"안녕~ 아쿠아리아 주민 여러분! 트릭시와 쿠쿠의 아침 뉴스예요!<br/>
        오늘의 채소 시세 대박 품목은 <strong>[${bestCrop.name}] (+${bestCrop.pct}% ▲ ${bestCrop.price}G)</strong>랍니다!<br/>
        현재 마을 생태 구슬은 <strong>${orb.name}</strong>이며, 진주 눈송이 언덕의 눈사람 굴리기와 해변 파도타기 챌린지가 열려 있어요!"`;
    }
    document.getElementById('pp-broadcast-overlay')?.classList.remove('hidden');
  }

  function openLumiPhone(initialView = 'home') {
    ensureFeatureState();
    closeAllExclusiveDrawers?.('lumiphone');
    setFieldHUDVisible(false);
    renderLumiPhoneView(initialView);
    document.getElementById('pp-lumiphone-overlay')?.classList.remove('hidden');
  }

  function closeLumiPhone() {
    document.getElementById('pp-lumiphone-overlay')?.classList.add('hidden');
    setFieldHUDVisible(true);
  }

  function renderLumiPhoneView(view = 'home') {
    const body = document.getElementById('pp-phone-body');
    if (!body) return;

    if (view === 'home') {
      const sa = state.socialAquaria || {};
      const apps = [
        { id: 'saga_notebook', iconKey: 'encyclopedia', name: '이야기 수첩' },
        { id: 'night_rush', iconKey: 'night_rush', name: '90초 야간러시' },
        { id: 'star_forge', iconKey: 'star_forge', name: '+10 스타세공' },
        { id: 'blessing_tarot', iconKey: 'blessing_tarot', name: '해신 유물카드' },
        { id: 'synergy_codex', iconKey: 'synergy_mult', name: '×배수 시너지' },
        { id: 'sora_talk', iconKey: 'phone', name: '소라톡 초대' },
        { id: 'grand_aquarium', iconKey: 'aquarium', name: '생태 수족관' },
        { id: 'night_market', iconKey: 'pipe_organ', name: '등불 야시장' },
        { id: 'teahouse', iconKey: 'drink_teapot', name: '잠수함 찻집' },
        { id: 'treasure_gacha', iconKey: 'seahorse_carriage', name: '보물 소환' },
        { id: 'voyage_bonus', iconKey: 'sora_horn', name: '출석·쿠폰' },
        { id: 'photo_album', iconKey: 'album', name: '추억 앨범' }
      ];
      body.innerHTML = `
        <div class="pp-phone-status">${render3DUIIcon('pearl_dew', 16)} 진주 이슬: <strong>${sa.pearlDew ?? 160}</strong> · 소라 나팔: <strong>${sa.soraHorns ?? 3}</strong> · 스탬프: <strong>${sa.aquaStamps ?? 6}</strong></div>
        <div class="pp-phone-grid">
          ${apps.map((a) => `<button type="button" class="pp-phone-app" data-phone-app="${a.id}"><span class="ico">${render3DUIIcon(a.iconKey, 34)}</span><span class="nm">${a.name}</span></button>`).join('')}
        </div>
      `;
      body.querySelectorAll('[data-phone-app]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const aid = btn.dataset.phoneApp;
          if (aid === 'saga_notebook') { closeLumiPhone(); window.__aquariaSaga?.openSagaNotebookModal('episodes'); }
          else if (aid === 'night_rush') { closeLumiPhone(); window.__aquariaHyper?.openNightRushPrepModal(); }
          else if (aid === 'star_forge') { closeLumiPhone(); window.__aquariaHyper?.openStarForgeModal('harpoon'); }
          else if (aid === 'blessing_tarot') { closeLumiPhone(); window.__aquariaHyper?.openBlessingTarotDraft(); }
          else if (aid === 'synergy_codex') { closeLumiPhone(); window.__aquariaHyper?.openSynergyCodexModal(); }
          else if (aid === 'sora_talk') { closeLumiPhone(); window.__aquariaSocial?.openSoraTalkModal(); }
          else if (aid === 'grand_aquarium') { closeLumiPhone(); window.__aquariaSocial?.openGrandAquariumModal('donate'); }
          else if (aid === 'night_market') { closeLumiPhone(); window.__aquariaSocial?.enterCoralNightMarketZone(); }
          else if (aid === 'teahouse') { closeLumiPhone(); window.__aquariaSocial?.openTeahouseRoomSelectorModal(); }
          else if (aid === 'treasure_gacha') { closeLumiPhone(); window.__aquariaSocial?.openTreasureSummonModal('clam'); }
          else if (aid === 'voyage_bonus') { closeLumiPhone(); window.__aquariaSocial?.openVoyageBonusModal('attendance'); }
          else if (aid === 'drift_bottle') { closeLumiPhone(); window.__aquariaSocial?.openDriftBottleModal(); }
          else if (aid === 'photo_album') { closeLumiPhone(); window.__aquariaPhotoStudio?.openAlbumModal(); }
          else if (aid === 'photo_camera') { closeLumiPhone(); window.__aquariaPhotoStudio?.enterCommemorativeStudio(); }
          else if (aid === 'tree') { closeLumiPhone(); openTreeTimelineModal(); }
          else if (aid === 'planet_maker') { closeLumiPhone(); togglePlanetMaker(true); }
          else if (aid === 'surfing') { closeLumiPhone(); startWaveSurfingChallenge(); }
          else if (aid === 'delivery') { closeLumiPhone(); startStarOrderDelivery(); }
          else if (aid === 'kalimba') { closeLumiPhone(); setFieldHUDVisible(false); document.getElementById('pp-kalimba-bar')?.classList.remove('hidden'); }
          else if (aid === 'broadcast') { closeLumiPhone(); openMorningBroadcast(); }
          else renderLumiPhoneView(aid);
        });
      });
      return;
    }

    if (view === 'missions' || view === 'stamps') {
      const missionIconMap = {
        pm_snowman: 'abyss_core',
        pm_surfing: 'surfboard',
        pm_porridge: 'cooking',
        pm_saphir: 'world_tree',
        pm_tonic: 'purifier',
        pm_delivery: 'van',
        pm_drift_star: 'star_berry',
        pm_kalimba: 'music',
        pm_polaroid: 'camera',
        pm_housing: 'house'
      };
      body.innerHTML = `
        <div class="pp-phone-subhead"><button type="button" class="pp-phone-back">◀ 홈</button><strong>${render3DUIIcon('clipboard', 18)} 피지컬 메인/서브 미션 10종</strong></div>
        <div class="pp-phone-list">
          ${PHYSICAL_SIDE_MISSIONS.map((m) => {
            const done = state.completedPhysicalMissions.includes(m.id);
            return `
              <div class="pp-pm-row ${done ? 'done' : ''}">
                <div class="info"><strong style="display:flex;align-items:center;gap:6px;">${render3DUIIcon(missionIconMap[m.id] || 'clipboard', 20)} <span>${m.num}. ${m.title}</span></strong><small>${m.desc}</small></div>
                <button type="button" class="pp-pm-go" data-run-mission="${m.id}">${done ? '완료 ✓' : '도전!'}</button>
              </div>
            `;
          }).join('')}
        </div>
      `;
      body.querySelector('.pp-phone-back')?.addEventListener('click', () => renderLumiPhoneView('home'));
      body.querySelectorAll('[data-run-mission]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mid = btn.dataset.runMission;
          closeLumiPhone();
          if (mid === 'pm_snowman') {
            player.pos.set(10.0, getTerrainHeightWorld(10.0, 19.2), 19.2);
            showToast('진주 눈송이 언덕 도착! 눈덩이 뒤로 걸어가 밀어 굴린 뒤 두 눈덩이를 합체시키세요!');
          } else if (mid === 'pm_surfing') {
            startWaveSurfingChallenge();
          } else if (mid === 'pm_porridge') {
            triggerWorkbenchCraftCutscene('따끈한 곡물 영양죽');
            setTimeout(() => completePhysicalMission('pm_porridge', '과식해 쓰러진 이웃에게 영양죽을 먹여 기운을 차리게 했어요!'), 1900);
          } else if (mid === 'pm_saphir') {
            player.pos.set(16.0, getTerrainHeightWorld(16.0, -2.0), -2.0);
            showToast('나무에 끼인 모험가 사피르 앞 도착! 나무를 3번 흔들어 구출해 주세요!');
          } else if (mid === 'pm_tonic') {
            triggerWorkbenchCraftCutscene('신비의 보라색 탕약');
            setTimeout(() => completePhysicalMission('pm_tonic', '감기 걸린 대장에게 신비의 보라색 탕약을 달여 건강을 되찾아 주었어요!'), 1900);
          } else if (mid === 'pm_delivery') {
            startStarOrderDelivery();
          } else if (mid === 'pm_drift_star') {
            player.pos.set(-25.5, getTerrainHeightWorld(-25.5, 8.0), 8.0);
            showToast('"우거진 풀이 별빛을 품은 서쪽 언덕!" — 반짝이는 여행 표류별을 찾아 줍기!');
          } else if (mid === 'pm_kalimba') {
            setFieldHUDVisible(false);
            document.getElementById('pp-kalimba-bar')?.classList.remove('hidden');
          } else if (mid === 'pm_polaroid') {
            togglePhotoMode(true);
          } else if (mid === 'pm_housing') {
            openLumiPhone('housing');
          }
        });
      });
      return;
    }

    if (view === 'market') {
      body.innerHTML = `
        <div class="pp-phone-subhead"><button type="button" class="pp-phone-back">◀ 홈</button><strong>${render3DUIIcon('coin', 18)} 오늘의 채소 시세판</strong></div>
        <div class="pp-phone-list">
          ${state.marketPrices.map((mp) => {
            const cnt = state.inventory[mp.id] || 0;
            const up = mp.pct >= 0;
            return `
              <div class="pp-pm-row">
                <div class="info">
                  <strong>${mp.name} <span style="color:${up ? '#EF476F' : '#0096C7'}">${up ? '▲' : '▼'} ${Math.abs(mp.pct)}% (${mp.price}G)</span></strong>
                  <small>보유: ${cnt}개 · 오늘 시세로 즉시 판매</small>
                </div>
                <button type="button" class="pp-pm-go" data-sell-crop="${mp.id}" ${cnt <= 0 ? 'disabled' : ''}>판매</button>
              </div>
            `;
          }).join('')}
        </div>
      `;
      body.querySelector('.pp-phone-back')?.addEventListener('click', () => renderLumiPhoneView('home'));
      body.querySelectorAll('[data-sell-crop]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cid = btn.dataset.sellCrop;
          const mp = state.marketPrices.find((x) => x.id === cid);
          const cnt = state.inventory[cid] || 0;
          if (mp && cnt > 0) {
            const earn = cnt * mp.price;
            state.inventory[cid] = 0;
            state.coins += earn;
            saveState();
            updateHUD();
            showToast(`${mp.name} ${cnt}개를 오늘 시세(${mp.price}G)로 팔아 +${earn} G 획득!`);
            renderLumiPhoneView('market');
          }
        });
      });
      return;
    }

    if (view === 'mannequin') {
      body.innerHTML = `
        <div class="pp-phone-subhead"><button type="button" class="pp-phone-back">◀ 홈</button><strong>${render3DUIIcon('wardrobe', 18)} 마네킹 원클릭 입어보기 & 루미 쇼핑</strong></div>
        <div class="pp-phone-list">
          ${MANNEQUIN_TRYON_OUTFITS.map((o) => `
            <div class="pp-pm-row">
              <div class="info"><strong style="display:flex;align-items:center;gap:6px;">${render3DUIIcon('wardrobe', 18)} <span>${o.name}</span></strong><small>사기 전에 바로 입어보고 한바퀴 돌려 감상!</small></div>
              <button type="button" class="pp-pm-go" data-try-outfit="${o.id}">입어보기</button>
            </div>
          `).join('')}
        </div>
      `;
      body.querySelector('.pp-phone-back')?.addEventListener('click', () => renderLumiPhoneView('home'));
      body.querySelectorAll('[data-try-outfit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const o = MANNEQUIN_TRYON_OUTFITS.find((x) => x.id === btn.dataset.tryOutfit);
          if (!o) return;
          state.avatar.parts.dress = o.dress;
          state.avatar.parts.acc = o.acc;
          state.avatar.dyes.dress = [...o.dyes.dress];
          state.avatar.dyes.acc = [...o.dyes.acc];
          refreshAvatarVisuals();
          closeLumiPhone();
          showToast(`[${o.name}] 미리 입어보기 적용 완료! 너무 잘 어울려요!`);
        });
      });
      return;
    }

    if (view === 'housing') {
      const done = state.saphirState?.houseBuilt;
      body.innerHTML = `
        <div class="pp-phone-subhead"><button type="button" class="pp-phone-back">◀ 홈</button><strong>${render3DUIIcon('house', 18)} 새 이웃 하우징 계약 & 자재 납품</strong></div>
        <div class="pp-housing-box">
          <p>모험가 <strong>사피르</strong>의 전용 하우스를 마을에 지어주세요!</p>
          <label>${render3DUIIcon('workbench', 16)} 목재 (필요 20): <input type="range" id="pp-hs-wood" min="0" max="20" value="20" /></label>
          <label>${render3DUIIcon('sun_amber', 16)} 광석 (필요 10): <input type="range" id="pp-hs-ore" min="0" max="10" value="10" /></label>
          <label>${render3DUIIcon('watering', 16)} 나무 수액 (필요 10): <input type="range" id="pp-hs-sap" min="0" max="10" value="10" /></label>
          <button type="button" id="pp-hs-build-btn" class="pp-tt-grow-btn">${done ? `${render3DUIIcon('house', 18)} 완공 기념사진 다시 찍기!` : `${render3DUIIcon('hammer', 18)} 자재 납품 & 이웃집 완공!`}</button>
        </div>
      `;
      body.querySelector('.pp-phone-back')?.addEventListener('click', () => renderLumiPhoneView('home'));
      body.querySelector('#pp-hs-build-btn')?.addEventListener('click', () => {
        state.saphirState.houseBuilt = true;
        closeLumiPhone();
        triggerWorkbenchCraftCutscene('사피르의 산호 오두막');
        setTimeout(() => completePhysicalMission('pm_housing', '사피르 하우스 완공 & 개업식 단체 기념촬영 성공!'), 1900);
      });
      return;
    }

    if (view === 'museum') {
      const inv = state.inventory || {};
      const donated = state.museumDonated || [];
      const donatables = [
        { id: 'wildflower', iconKey: 'flower', name: '산호꽃 표본', rewardG: 65, luka: 6 },
        { id: 'glass_shard', iconKey: 'sun_amber', name: '심해 수정 원석', rewardG: 80, luka: 8 },
        { id: 'pearl_sand', iconKey: 'shell', name: '고대 진주 조개껍질', rewardG: 50, luka: 5 },
        { id: 'coral_wood', iconKey: 'world_tree', name: '발광 산호 화석', rewardG: 60, luka: 6 }
      ];
      body.innerHTML = `
        <div class="pp-phone-subhead"><button type="button" class="pp-phone-back">◀ 닫기</button><strong>${render3DUIIcon('encyclopedia', 18)} 아쿠아 생태 박물관 (기증 ${donated.length}종)</strong></div>
        <div class="pp-market-list">
          ${donatables.map((d) => {
            const cnt = inv[d.id] || 0;
            const isDone = donated.includes(d.id);
            return `
              <div class="pp-mk-row">
                <div><strong style="display:flex;align-items:center;gap:6px;">${render3DUIIcon(d.iconKey, 20)} <span>${d.name}</span></strong><small>보유 ${cnt}개 · 보상 +${d.rewardG}G / 루카 +${d.luka}</small></div>
                <button type="button" class="pp-mk-sell" data-donate-id="${d.id}" ${cnt <= 0 ? 'disabled' : ''}>${isDone ? '추가 기증' : '기증하기'}</button>
              </div>
            `;
          }).join('')}
        </div>
      `;
      body.querySelector('.pp-phone-back')?.addEventListener('click', closeLumiPhone);
      body.querySelectorAll('[data-donate-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.donateId;
          const spec = donatables.find((x) => x.id === id);
          if (!spec || (state.inventory[id] || 0) <= 0) return;
          state.inventory[id]--;
          if (!Array.isArray(state.museumDonated)) state.museumDonated = [];
          if (!state.museumDonated.includes(id)) state.museumDonated.push(id);
          state.gold = (state.gold || 0) + spec.rewardG;
          state.lukaEnergy = (state.lukaEnergy || 0) + spec.luka;
          saveState();
          updateHUD();
          showToast(`[${spec.name}] 박물관 기증 완료! (+${spec.rewardG}G, 루카 +${spec.luka})`);
          renderLumiPhoneView('museum');
        });
      });
      return;
    }

    if (view === 'cafe') {
      const menu = [
        { id: 'star_latte', iconKey: 'cafe', name: '스타라이트 진주 라떼', cost: 25, luka: 5, desc: '향긋한 별빛 우유 거품 · 루카 +5' },
        { id: 'aqua_parfait', iconKey: 'star_berry', name: '아쿠아 산호 베리 파르페', cost: 40, luka: 9, desc: '달콤한 루비 딸기 디저트 · 루카 +9' },
        { id: 'kelp_tea', iconKey: 'sprout', name: '별다시마 허브 티', cost: 15, luka: 3, desc: '마음이 편안해지는 심해 차 · 루카 +3' }
      ];
      body.innerHTML = `
        <div class="pp-phone-subhead"><button type="button" class="pp-phone-back">◀ 닫기</button><strong>${render3DUIIcon('cafe', 18)} 스타라이트 노천 카페 (보유 ${state.gold || 0}G)</strong></div>
        <div class="pp-market-list">
          ${menu.map((m) => `
            <div class="pp-mk-row">
              <div><strong style="display:flex;align-items:center;gap:6px;">${render3DUIIcon(m.iconKey, 20)} <span>${m.name}</span></strong><small>${m.desc}</small></div>
              <button type="button" class="pp-mk-sell" data-cafe-id="${m.id}">${m.cost}G 주문</button>
            </div>
          `).join('')}
        </div>
      `;
      body.querySelector('.pp-phone-back')?.addEventListener('click', closeLumiPhone);
      body.querySelectorAll('[data-cafe-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const spec = menu.find((x) => x.id === btn.dataset.cafeId);
          if (!spec) return;
          if ((state.gold || 0) < spec.cost) {
            showToast('골드가 조금 부족해요! 농사나 채집으로 모아보세요!');
            return;
          }
          state.gold -= spec.cost;
          state.lukaEnergy = (state.lukaEnergy || 0) + spec.luka;
          saveState();
          updateHUD();
          spawnBurst(player.pos, '#FFE66D', 18);
          showToast(`[${spec.name}] 한 모금! 활력 & 루카 +${spec.luka} 충전!`);
          renderLumiPhoneView('cafe');
        });
      });
    }
  }

  // ==================== UI 이벤트 바인딩 ====================
  function bindFeatureUIEvents() {
    document.getElementById('pp-tt-close-btn')?.addEventListener('click', closeTreeTimelineModal);
    document.getElementById('pp-growth-cs-skip')?.addEventListener('click', finishGrowthCutsceneNow);
    document.getElementById('pp-tt-grow-btn')?.addEventListener('click', () => {
      const curLv = Math.max(1, state.worldTree?.level || 1);
      const selTl = WORLD_TREE_TIMELINE.find((t) => t.lv === selectedTimelineLv) || WORLD_TREE_TIMELINE[0];
      if (!state.devMode && curLv < selTl.lv) {
        if ((state.lukaEnergy || 0) < selTl.needLuka) {
          showToast('루카 에너지가 조금 부족해요! 미션이나 채집으로 모아보세요.');
          return;
        }
        state.lukaEnergy -= selTl.needLuka;
      }
      startTreeGrowthCutscene(Math.max(curLv + 1, selTl.lv));
    });

    document.getElementById('pp-surf-exit-btn')?.addEventListener('click', () => stopWaveSurfingChallenge(false));
    document.getElementById('pp-surf-left-btn')?.addEventListener('click', () => { surfingGame.balance = Math.max(-1, surfingGame.balance - 0.35); });
    document.getElementById('pp-surf-right-btn')?.addEventListener('click', () => { surfingGame.balance = Math.min(1, surfingGame.balance + 0.35); });
    document.getElementById('pp-surf-jump-btn')?.addEventListener('click', () => {
      if (surfingGame.jumpTimer <= 0) {
        surfingGame.jumpTimer = 0.72;
        spawnBurst(player.pos, '#72EFDD', 16);
      }
    });

    document.getElementById('pp-deliv-complete-btn')?.addEventListener('click', () => finishStarOrderDelivery(true));
    document.getElementById('pp-craft-cs-skip')?.addEventListener('click', finishCraftCutscene);
    document.getElementById('pp-pm-exit-btn')?.addEventListener('click', () => togglePlanetMaker(false));
    document.querySelectorAll('[data-pm-brush]').forEach((btn) => {
      btn.addEventListener('click', () => {
        planetMaker.activeBrush = btn.dataset.pmBrush;
        document.querySelectorAll('[data-pm-brush]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });
    document.getElementById('pp-pm-move-house')?.addEventListener('click', () => {
      showToast('소라집 위치를 광장 쪽 오솔길에 깔끔하게 정렬했어요!');
      spawnShockwaveRing(player.pos, '#FFE66D', 0.4, 3.2, 0.75, 0.08);
    });

    document.getElementById('pp-kal-close')?.addEventListener('click', () => {
      document.getElementById('pp-kalimba-bar')?.classList.add('hidden');
      setFieldHUDVisible(true);
    });
    document.querySelectorAll('[data-kal-note]').forEach((btn) => {
      btn.addEventListener('click', () => playKalimbaNote(Number(btn.dataset.kalNote)));
    });

    document.getElementById('pp-bc-close-btn')?.addEventListener('click', () => {
      document.getElementById('pp-broadcast-overlay')?.classList.add('hidden');
      setFieldHUDVisible(true);
    });

    document.getElementById('pp-phone-close')?.addEventListener('click', closeLumiPhone);
    document.getElementById('pp-lumiphone-overlay')?.addEventListener('click', (e) => {
      if (e.target.id === 'pp-lumiphone-overlay') closeLumiPhone();
    });

    document.querySelectorAll('[data-emote-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeEmoteId = btn.dataset.emoteId;
        activeEmoteTimer = 2.4;
        const em = EMOTE_12_LIST.find((x) => x.id === activeEmoteId);
        spawnBurst(player.pos, '#FFE66D', 14);
        showToast(`[${em?.name || '포즈'}] 포즈를 취했어요!`);
      });
    });
    document.getElementById('pp-polaroid-snap-btn')?.addEventListener('click', () => {
      const cap = document.getElementById('pp-pol-cap');
      const em = EMOTE_12_LIST.find((x) => x.id === activeEmoteId);
      if (cap) cap.textContent = `${em ? `${em.name} 포즈!` : '브이 포즈!'} · 아쿠아리아 기념사진`;
      document.getElementById('pp-polaroid-modal')?.classList.remove('hidden');
      completePhysicalMission('pm_polaroid', '새 코디와 멋진 포즈로 폴라로이드 기념사진을 남겼어요!');
    });
    document.getElementById('pp-pol-close')?.addEventListener('click', () => {
      document.getElementById('pp-polaroid-modal')?.classList.add('hidden');
    });
  }

  // ==================== 신규 프롭/미션/마을 건물 상호작용 처리 ====================
  function tryInteractFeatureObject(kind) {
    if (kind === 'village_museum') { openLumiPhone('museum'); return true; }
    if (kind === 'village_cafe') { openLumiPhone('cafe'); return true; }
    if (kind === 'village_center') { openMorningBroadcast(); return true; }
    if (kind === 'village_sail_station') { openLumiPhone('home'); showToast('별바다 항해 정거장! 보트를 타고 신비의 섬으로 떠날 수 있어요!'); return true; }
    if (kind === 'neighbor_house_coco') {
      state.lukaEnergy = (state.lukaEnergy || 0) + 2;
      saveState(); updateHUD();
      spawnBurst(player.pos, '#FF8FA3', 14);
      showToast('코코: "어서 와! 핑크 산호밭 옆 내 오두막에 놀러 와서 고마워! (+루카 2)"');
      return true;
    }
    if (kind === 'neighbor_house_toto') {
      state.lukaEnergy = (state.lukaEnergy || 0) + 2;
      saveState(); updateHUD();
      spawnBurst(player.pos, '#B388EB', 14);
      showToast('토토: "라벤더 별빛 거리의 밤하늘이 최고야! 오늘도 화이팅! (+루카 2)"');
      return true;
    }
    if (kind === 'neighbor_house_saphir') {
      state.lukaEnergy = (state.lukaEnergy || 0) + 3;
      saveState(); updateHUD();
      spawnBurst(player.pos, '#72EFDD', 14);
      showToast('사피르: "눈꽃 고원에 내 산장이 생겼어! 모험 준비되면 언제든 불러줘! (+루카 3)"');
      return true;
    }
    if (kind === 'surf_challenge') { startWaveSurfingChallenge(); return true; }
    if (kind === 'market_board') { openLumiPhone('market'); return true; }
    if (kind === 'mannequin_tryon') { openLumiPhone('mannequin'); return true; }
    if (kind === 'kalimba_stage') { setFieldHUDVisible(false); document.getElementById('pp-kalimba-bar')?.classList.remove('hidden'); return true; }
    if (kind === 'star_boat') { openLumiPhone('home'); showToast('별바다 목조 보트에서 동행 원정을 떠날 수 있어요!'); return true; }
    if (kind === 'drift_star') {
      if (driftStarMesh) { featureWorldGroup.remove(driftStarMesh); driftStarMesh = null; }
      completePhysicalMission('pm_drift_star', '숨겨진 여행 표류별(Drift Star) 발견 및 수집 완료!');
      return true;
    }
    if (kind === 'overfed_neighbor') {
      triggerWorkbenchCraftCutscene('따끈한 곡물 영양죽');
      setTimeout(() => {
        if (overfedMesh) { featureWorldGroup.remove(overfedMesh); overfedMesh = null; }
        completePhysicalMission('pm_porridge', '과식한 이웃에게 따끈한 영양죽을 먹여 100점 활력을 되찾았어요!');
      }, 1900);
      return true;
    }
    if (kind === 'saphir_rescue') {
      state.saphirState.shakes = (state.saphirState.shakes || 0) + 1;
      spawnBurst(new T.Vector3(18.0, 3.2, -2.0), '#72EFDD', 14);
      if (state.saphirState.shakes < 3) {
        showToast(`나무 흔들기 (${state.saphirState.shakes}/3)! 사피르가 곧 내려와요!`);
      } else {
        state.saphirState.rescued = true;
        if (saphirTreeMesh) { featureWorldGroup.remove(saphirTreeMesh); saphirTreeMesh = null; }
        completePhysicalMission('pm_saphir', '모험가 살쾡이 사피르를 멋지게 구출해 인연을 맺었어요!');
      }
      return true;
    }
    return false;
  }

  function getFeatureInteractables() {
    const out = [];
    if (state.currentZone !== 'planet') return out;
    for (const b of villageBuildings) {
      out.push({ mesh: b.mesh, x: b.x, y: 2.2, z: b.z, label: b.label, kind: b.kind, range: b.range });
    }
    if (surfSpotMarker) out.push({ mesh: surfSpotMarker, x: 2.0, y: 0.6, z: 35.5, label: '파도타기 도전', kind: 'surf_challenge', range: 4.5 });
    if (marketBoardMesh) out.push({ mesh: marketBoardMesh, x: 19.2, y: 1.6, z: -10.5, label: '오늘의 채소 시세', kind: 'market_board', range: 4.0 });
    if (mannequinMesh) out.push({ mesh: mannequinMesh, x: 27.2, y: 1.5, z: -10.8, label: '마네킹 입어보기', kind: 'mannequin_tryon', range: 3.8 });
    if (kalimbaStageMesh) out.push({ mesh: kalimbaStageMesh, x: 10.5, y: 0.8, z: 10.0, label: '칼림바 무대', kind: 'kalimba_stage', range: 4.2 });
    if (starBoatMesh) out.push({ mesh: starBoatMesh, x: -10.0, y: 0.8, z: 39.2, label: '별바다 보트', kind: 'star_boat', range: 5.0 });
    if (driftStarMesh) out.push({ mesh: driftStarMesh, x: -28.0, y: 1.1, z: 8.0, label: '여행 표류별', kind: 'drift_star', range: 3.0 });
    if (overfedMesh) out.push({ mesh: overfedMesh, x: -5.5, y: 0.9, z: 16.5, label: '과식한 이웃', kind: 'overfed_neighbor', range: 3.6 });
    if (saphirTreeMesh) out.push({ mesh: saphirTreeMesh, x: 18.0, y: 2.2, z: -2.0, label: '나무 흔들어 구출', kind: 'saphir_rescue', range: 4.2 });
    return out;
  }

  function getSolidBuildingMeshes() {
    const out = [];
    if (state.currentZone !== 'planet') return out;
    for (const b of villageBuildings) {
      if (b.mesh) out.push(b.mesh);
    }
    if (marketBoardMesh) out.push(marketBoardMesh);
    if (mannequinMesh) out.push(mannequinMesh);
    if (saphirTreeMesh) out.push(saphirTreeMesh);
    if (snowmanMesh) out.push(snowmanMesh);
    return out;
  }

  // ==================== 매 프레임 업데이트 (눈덩이 굴리기 · 서핑 · 3.8초 성장 컷신 · 날씨 · 배달 타이머) ====================
  function tickFeatures(dt, tSec, photoActive) {
    // 포토 모드 시 12종 이모트 스트립 연동
    const emoteStrip = document.getElementById('pp-emote-strip');
    if (emoteStrip) emoteStrip.classList.toggle('hidden', !photoActive);

    // 1) 날씨 파티클 (눈송이/꽃잎 낙하)
    if (weatherPoints) {
      const posAttr = weatherPoints.geometry.attributes.position;
      const fallSpd = weatherPoints.userData.weather === 'snow' ? 1.8 : 0.9;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) - dt * fallSpd;
        let x = posAttr.getX(i) + Math.sin(tSec + i) * dt * 0.45;
        if (y < 0.2) {
          y = 13.5;
          x = player.pos.x + (Math.random() - 0.5) * 70;
        }
        posAttr.setXYZ(i, x, y, posAttr.getZ(i));
      }
      posAttr.needsUpdate = true;
    }

    // 2) 숨겨진 표류별 & 사피르 바둥거림 애니메이션
    if (driftStarMesh) {
      driftStarMesh.rotation.y += dt * 1.8;
      driftStarMesh.position.y = getTerrainHeightWorld(-28.0, 8.0) + 0.55 + Math.sin(tSec * 3.0) * 0.22;
    }
    if (saphirTreeMesh?.userData?.saphirGroup) {
      saphirTreeMesh.userData.saphirGroup.rotation.x = Math.sin(tSec * 8.0) * 0.16;
    }

    // 3) PHASE 3.1: 눈덩이 굴리기 물리 & 크기 성장(0.25 -> 0.75m) & 눈사람 합체!
    if (state.currentZone === 'planet' && snowballs.length === 2 && !growthCutscene.active && !surfingGame.active) {
      for (const sb of snowballs) {
        const dx = sb.x - player.pos.x;
        const dz = sb.z - player.pos.z;
        const d = Math.hypot(dx, dz);
        const pushDist = sb.radius + 0.82;
        if (d < pushDist && d > 0.01) {
          const nx = dx / d;
          const nz = dz / d;
          const step = dt * 4.8;
          sb.x += nx * step;
          sb.z += nz * step;
          sb.radius = Math.min(0.75, sb.radius + step * 0.045);
          const bm = sb.mesh.userData?.ballMesh;
          if (bm) {
            bm.scale.setScalar(sb.radius);
            bm.position.y = sb.radius;
            bm.rotation.x += step * 2.5;
          }
          sb.mesh.position.set(sb.x, getTerrainHeightWorld(sb.x, sb.z), sb.z);
          if (Math.random() < 0.25) {
            spawnBurst(sb.mesh.position, '#FFFFFF', 2);
          }
        }
      }
      // 두 눈덩이가 가까워지면 합체 완성!
      const dBalls = Math.hypot(snowballs[0].x - snowballs[1].x, snowballs[0].z - snowballs[1].z);
      if (dBalls < 1.15) {
        const cx = (snowballs[0].x + snowballs[1].x) * 0.5;
        const cz = (snowballs[0].z + snowballs[1].z) * 0.5;
        snowballs.forEach((s) => featureWorldGroup.remove(s.mesh));
        snowballs = [];
        snowmanMesh = buildCompleteSnowmanMesh();
        snowmanMesh.position.set(cx, getTerrainHeightWorld(cx, cz), cz);
        featureWorldGroup.add(snowmanMesh);
        spawnShockwaveRing(snowmanMesh.position, '#FFFFFF', 0.4, 3.8, 0.85, 0.1);
        spawnBurst(snowmanMesh.position, '#72EFDD', 32);
        completePhysicalMission('pm_snowman', '대굴대굴 굴려 합체한 따봉 진주 눈사람 완성!');
      }
    }

    // 4) PHASE 3.2: 🏄 아쿠아 서핑 파도타기 실시간 업데이트
    if (surfingGame.active) {
      surfingGame.elapsed += dt;
      player.pos.z += dt * surfingGame.speed;
      if (player.keys.a) surfingGame.balance = Math.max(-1, surfingGame.balance - dt * 2.2);
      if (player.keys.d) surfingGame.balance = Math.min(1, surfingGame.balance + dt * 2.2);
      surfingGame.waveTilt = Math.sin(surfingGame.elapsed * 2.3) * 0.45;
      player.pos.x = THREE.MathUtils.clamp(player.pos.x + (surfingGame.balance + surfingGame.waveTilt * 0.4) * dt * 6.5, -5.5, 5.5);

      let jumpY = 0;
      if (surfingGame.jumpTimer > 0) {
        surfingGame.jumpTimer = Math.max(0, surfingGame.jumpTimer - dt);
        const jp = 1 - surfingGame.jumpTimer / 0.72;
        jumpY = Math.sin(jp * Math.PI) * 2.4;
      }
      player.pos.y = 0.25 + jumpY;

      if (activeSurfboardMesh) {
        activeSurfboardMesh.position.set(player.pos.x, player.pos.y - 0.05, player.pos.z);
        activeSurfboardMesh.rotation.z = -surfingGame.balance * 0.42;
        activeSurfboardMesh.rotation.y = surfingGame.jumpTimer > 0 ? (1 - surfingGame.jumpTimer / 0.72) * Math.PI * 2 : 0;
      }

      const needle = document.getElementById('pp-surf-needle');
      if (needle) {
        const pct = THREE.MathUtils.clamp(50 + (surfingGame.balance + surfingGame.waveTilt * 0.5) * 42, 6, 94);
        needle.style.left = `${pct}%`;
      }

      for (const r of surfRings) {
        if (!r.passed && Math.abs(player.pos.z - r.z) < 2.2 && Math.abs(player.pos.x - r.x) < 3.4) {
          r.passed = true;
          r.mesh.visible = false;
          surfingGame.scoreRings++;
          spawnBurst(r.mesh.position, '#FFE66D', 18);
          const lbl = document.getElementById('pp-surf-rings-lbl');
          if (lbl) lbl.textContent = `별빛 고리 ${surfingGame.scoreRings} / 5`;
        }
      }
      if (surfingGame.scoreRings >= 5 || player.pos.z > 82) {
        stopWaveSurfingChallenge(surfingGame.scoreRings >= 3);
      }
    }

    // 5) PHASE 3.6: 🛵 노란 헬멧 배달 타이머 & 도착 판정
    if (deliveryMission.active) {
      deliveryMission.remainingSec -= dt;
      const tEl = document.getElementById('pp-deliv-timer');
      if (tEl) tEl.textContent = `${Math.max(0, Math.ceil(deliveryMission.remainingSec))}초`;
      const dist = Math.hypot(player.pos.x - deliveryMission.targetPos.x, player.pos.z - deliveryMission.targetPos.z);
      if (dist < 4.5) {
        finishStarOrderDelivery(true);
      } else if (deliveryMission.remainingSec <= 0) {
        finishStarOrderDelivery(false);
      }
    }

    // 6) STEP 4.3 (v28): 18.0초 장편 풀스크린 3D 세계수 단계 진화 시네마틱 카메라 (4컷 구성!)
    if (growthCutscene.active) {
      growthCutscene.elapsed += dt;
      const e = growthCutscene.elapsed;
      const wt = getWorldTreeMesh?.();
      const baseY = getTerrainHeightWorld(0, 0);

      if (e < 4.0) {
        // [컷 1: 0~4초] 뿌리로 별빛 소용돌이가 흡수되는 근접 로우 앵글
        const p1 = e / 4.0;
        const ang = p1 * Math.PI * 0.9;
        const dist = THREE.MathUtils.lerp(5.2, 3.6, p1);
        camera.position.set(Math.sin(ang) * dist, baseY + THREE.MathUtils.lerp(2.2, 0.95, p1), Math.cos(ang) * dist);
        camera.lookAt(0, baseY + 0.65, 0);
        if (growthCutscene.helixPoints) {
          growthCutscene.helixPoints.visible = true;
          growthCutscene.helixPoints.rotation.y += dt * 4.8;
          growthCutscene.helixPoints.scale.setScalar(1.15 - p1 * 0.35);
        }
        if (Math.random() < 0.35) spawnBurst(new T.Vector3((Math.random() - 0.5) * 2.4, baseY + 0.3, (Math.random() - 0.5) * 2.4), '#FFE66D', 3);
      } else if (e < 11.0) {
        // [컷 2: 4~11초] 새 단계 .glb 교체 + 7초간 360° 나선형 팬업(Pan-Up)하며 줄기 상승 & 보석 산호 가지/열매 톡톡 개화!
        if (!growthCutscene.morphSwapped) {
          growthCutscene.morphSwapped = true;
          rebuildWorld();
          spawnShockwaveRing(new T.Vector3(0, baseY, 0), '#16C79A', 0.5, 11.5, 1.5, 0.14);
          spawnBurst(new T.Vector3(0, baseY + 2.4, 0), '#FFE66D', 45);
        }
        const p2 = (e - 4.0) / 7.0;
        const spiralAng = p2 * Math.PI * 2.15;
        const cDist = THREE.MathUtils.lerp(4.2, 7.6, p2);
        const treeTopH = 1.6 + growthCutscene.stage * 1.45;
        camera.position.set(Math.sin(spiralAng) * cDist, baseY + THREE.MathUtils.lerp(1.1, treeTopH + 1.2, p2), Math.cos(spiralAng) * cDist);
        camera.lookAt(0, baseY + THREE.MathUtils.lerp(0.8, treeTopH * 0.72, p2), 0);

        const newWt = getWorldTreeMesh?.();
        if (newWt) {
          const growP = Math.min(1, p2 * 1.25);
          const c1 = 1.70158;
          const c3 = c1 + 1;
          const easeBack = 1 + c3 * Math.pow(growP - 1, 3) + c1 * Math.pow(growP - 1, 2);
          newWt.scale.set(0.45 + easeBack * 0.55, Math.max(0.15, easeBack), 0.45 + easeBack * 0.55);
        }
        if (growthCutscene.helixPoints) {
          growthCutscene.helixPoints.rotation.y += dt * 5.2;
          growthCutscene.helixPoints.position.y = baseY + p2 * 3.5;
        }
        if (Math.random() < 0.32) {
          const ba = Math.random() * Math.PI * 2;
          spawnBurst(new T.Vector3(Math.cos(ba) * 1.8, baseY + 1.0 + p2 * treeTopH, Math.sin(ba) * 1.8), p2 > 0.5 ? '#FF4D6D' : '#16C79A', 4);
        }
      } else if (e < 14.5) {
        // [컷 3: 11~14.5초] 돔 전체로 퍼지는 무지개 오로라 충격파 3연발 & 별빛 꽃비 풀샷!
        if (!growthCutscene.auroraFired) {
          growthCutscene.auroraFired = true;
          if (growthCutscene.helixPoints) growthCutscene.helixPoints.visible = false;
          spawnShockwaveRing(new T.Vector3(0, baseY, 0), '#16C79A', 1.0, 28.0, 1.8, 0.16);
          setTimeout(() => spawnShockwaveRing(new T.Vector3(0, baseY, 0), '#FFD166', 1.0, 34.0, 1.9, 0.20), 260);
          setTimeout(() => spawnShockwaveRing(new T.Vector3(0, baseY, 0), '#FF4D6D', 1.0, 40.0, 2.0, 0.24), 520);
        }
        const p3 = (e - 11.0) / 3.5;
        const wideAng = 0.4 + p3 * 0.65;
        camera.position.set(Math.sin(wideAng) * 14.5, baseY + 7.2, Math.cos(wideAng) * 14.5);
        camera.lookAt(0, baseY + 2.4, 0);
        if (wt) wt.scale.set(1, 1, 1);
        if (Math.random() < 0.45) {
          spawnBurst(new T.Vector3((Math.random() - 0.5) * 14.0, baseY + 5.5, (Math.random() - 0.5) * 14.0), Math.random() < 0.5 ? '#FFE66D' : '#72EFDD', 3);
        }
      } else {
        // [컷 4: 14.5~18.0초] 황금 레벨업 엠블럼 등장 & 히어로 로우 앵글 쇼케이스!
        document.getElementById('pp-growth-banner')?.classList.remove('hidden');
        const p4 = (e - 14.5) / 3.5;
        const heroAng = -0.35 + p4 * 0.45;
        camera.position.set(Math.sin(heroAng) * 7.4, baseY + 2.35, Math.cos(heroAng) * 7.4);
        camera.lookAt(0, baseY + 2.2 + growthCutscene.stage * 0.35, 0);
      }

      if (e >= growthCutscene.duration) {
        finishGrowthCutsceneNow();
      }
      return true;
    }

    // 7) PHASE 2.3: 세계수 타임라인 UI 열려 있을 때 좌측 배경 3D 세계수 로우 앵글 포커스
    if (treeTimelineOpen) {
      const baseY = getTerrainHeightWorld(0, 0);
      const ang = tSec * 0.25;
      camera.position.set(Math.sin(ang) * 6.4 - 1.4, baseY + 2.4, Math.cos(ang) * 6.4);
      camera.lookAt(1.1, baseY + 2.5, 0);
      return true;
    }

    // 8) PHASE 4.2: 🏆 정면 클로즈업 트로피 자랑 카메라 (dist 2.8m, Pitch 6°)
    if (trophyCutscene.active) {
      trophyCutscene.elapsed += dt;
      const fwdX = Math.sin(player.facingYaw);
      const fwdZ = Math.cos(player.facingYaw);
      camera.position.set(player.pos.x + fwdX * 2.8, player.pos.y + 1.45, player.pos.z + fwdZ * 2.8);
      camera.lookAt(player.pos.x, player.pos.y + 1.18, player.pos.z);
      if (trophyCutscene.elapsed >= trophyCutscene.duration) {
        trophyCutscene.active = false;
        document.getElementById('pp-trophy-dialog')?.classList.add('hidden');
        setFieldHUDVisible(true);
      }
      return true;
    }

    // 9) PHASE 4.3: ⚒️ 작업대 정면 클로즈업 제작 컷신 (1.8초)
    if (craftCutscene.active) {
      craftCutscene.elapsed += dt;
      const fwdX = Math.sin(player.facingYaw);
      const fwdZ = Math.cos(player.facingYaw);
      camera.position.set(player.pos.x + fwdX * 2.5, player.pos.y + 1.55, player.pos.z + fwdZ * 2.5);
      camera.lookAt(player.pos.x, player.pos.y + 1.28, player.pos.z);
      if (craftCutscene.elapsed >= craftCutscene.duration) {
        finishCraftCutscene();
      }
      return true;
    }

    // 10) PHASE 4.5: 🗺️ 플래닛 메이커 탑뷰 그리드 카메라
    if (planetMaker.active) {
      camera.position.lerp(new T.Vector3(player.pos.x, player.pos.y + 24.0, player.pos.z + 12.0), Math.min(1, dt * 6));
      camera.lookAt(player.pos.x, player.pos.y, player.pos.z);
      return true;
    }

    if (activeEmoteTimer > 0) {
      activeEmoteTimer = Math.max(0, activeEmoteTimer - dt);
      const av = getWorldAvatarMesh?.();
      if (av) {
        av.position.y = player.pos.y + Math.abs(Math.sin(tSec * 9.0)) * 0.22;
      }
    }

    return false;
  }

  return {
    mountFeatureOverlays,
    rebuildFeatureWorld,
    tickFeatures,
    startTreeGrowthCutscene,
    openTreeTimelineModal,
    closeTreeTimelineModal,
    startWaveSurfingChallenge,
    stopWaveSurfingChallenge,
    startStarOrderDelivery,
    triggerTrophyCloseup,
    triggerWorkbenchCraftCutscene,
    togglePlanetMaker,
    handlePlanetMakerGridPaint,
    openMorningBroadcast,
    openLumiPhone,
    closeLumiPhone,
    tryInteractFeatureObject,
    getFeatureInteractables,
    getSolidBuildingMeshes,
    isPlanetMakerActive: () => planetMaker.active,
    isCutsceneActive: () => growthCutscene.active || trophyCutscene.active || craftCutscene.active || treeTimelineOpen || surfingGame.active
  };
}
