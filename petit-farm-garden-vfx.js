// 아쿠아리아 (AQUARIA) — STEP 1 ~ STEP 5 통합 모듈:
// 1) 스마트 자동 이동(Auto-Walk Navigation) + 장애물 우회 스티어링 + 발밑 아쿠아 점선 리본
// 2) 일체형 다크 초콜릿 테라스 대농장(3×4 = 12칸, 통나무 틀 100% 폐기) + 3.2m 황금 산호 모래 산책로 + 4종 고퀄 해저 작물 + 4각 황금 별빛 스파클(✦)
// 3) 우측 아쿠아 산호꽃 교차 교배 화원(4×6 오픈 화원) + 무지개 수분 광선(Pollination Helix Beam) + 5종 돌연변이 희귀 산호 꽃잎 + 점선 감성 라벨 + 교배 레시피 도감
// 4) 행동별 고유 4대 3D 입체 수확 VFX (밭 작물 / 산호 꽃잎 회오리 / 나무 낙엽+3단 바운스 열매 / 광석 파편+물주기 무지개 아크)
import * as THREE from 'three';
import {
  CROPS_CATALOG,
  AQUA_MOTHER_FLOWERS,
  MUTANT_CORAL_PETALS
} from './petit-catalog.js';

const _box = new THREE.BoxGeometry(1, 1, 1);
const _sphere = new THREE.SphereGeometry(0.5, 14, 12);
const _cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
const _cone = new THREE.ConeGeometry(0.5, 1, 12);
const _oct = new THREE.OctahedronGeometry(0.42, 0);
const _petalGeo = new THREE.PlaneGeometry(0.24, 0.36);
const SHARED_GEOS = new Set([_box, _sphere, _cyl, _cone, _oct, _petalGeo]);

let sharedChimeAudioCtx = null;

function disposeEphemeralObject3D(obj) {
  if (!obj) return;
  obj.traverse((n) => {
    if (!n.isMesh) return;
    if (n.geometry && !SHARED_GEOS.has(n.geometry)) {
      n.geometry.dispose();
    }
    if (n.material) {
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      mats.forEach((m) => m?.dispose?.());
    }
  });
}

function mStd(hex, rough = 0.55, metal = 0.06, emiHex = null, emiInt = 0, op = 1) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: rough,
    metalness: metal,
    emissive: emiHex ? new THREE.Color(emiHex) : new THREE.Color(0x000000),
    emissiveIntensity: emiInt,
    transparent: op < 1,
    opacity: op,
    side: op < 1 ? THREE.DoubleSide : THREE.FrontSide
  });
}

function addP(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  m.castShadow = Math.max(sx, sy, sz) >= 0.35;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// 4각 황금 별빛 스파클(✦) 3D 메쉬 빌더
function buildGoldenStarSparkleMesh(scale = 0.16, hex = '#FFE66D') {
  const g = new THREE.Group();
  const sMat = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.94, depthWrite: false });
  const v = new THREE.Mesh(_oct, sMat);
  v.scale.set(0.24 * scale, 1.45 * scale, 0.24 * scale);
  const h = new THREE.Mesh(_oct, sMat);
  h.scale.set(1.45 * scale, 0.24 * scale, 0.24 * scale);
  const d = new THREE.Mesh(_oct, sMat);
  d.scale.set(0.24 * scale, 0.24 * scale, 1.45 * scale);
  g.add(v, h, d);
  return g;
}

// ==================== STEP 2: 일체형 다크 초콜릿 테라스 밭 (통나무 틀 100% 폐기!) & 4종 알록달록 해저 작물 ====================
export function createTerraceFarmPlots() {
  // 3열 × 4행 = 12칸 일체형 롱 테라스 농장 (좌측: x = -22.2 ~ -17.0, z = 6.8 ~ 15.8)
  const xs = [-22.2, -19.6, -17.0];
  const zs = [6.8, 9.8, 12.8, 15.8];
  const presetCrops = ['golden_rice', 'honey_carrot', 'star_berry', 'honey_pumpkin'];
  const plots = [];
  let idx = 0;
  for (let r = 0; r < zs.length; r++) {
    for (let c = 0; c < xs.length; c++) {
      // 앞쪽 2줄은 경작·성장 쇼케이스로 풍성하게, 나머지는 바로 경작 가능하게 구성!
      const isStarterShowcase = r < 2;
      const cid = isStarterShowcase ? presetCrops[(c + r) % presetCrops.length] : null;
      plots.push({
        id: `p${idx++}`,
        x: xs[c],
        z: zs[r],
        tilled: isStarterShowcase || r === 2,
        cropId: cid,
        watered: isStarterShowcase,
        stage: isStarterShowcase ? (r === 0 ? 2 : 1) : 0,
        growTimer: isStarterShowcase && r === 1 ? 6.5 : 0
      });
    }
  }
  return plots;
}

// 4종 고퀄리티 해저 작물 군락 메쉬 (높이 0.80m 이하 엄격 제한 · 물리 충돌체 0%)
function buildVibrantCropClusterMesh(cropId, stage, watered) {
  const g = new THREE.Group();
  const cfg = CROPS_CATALOG.find((c) => c.id === cropId) || CROPS_CATALOG[0];
  const kind = cfg.cropKind || 'strawberry';
  const isMature = stage >= 2;
  const leafMat = mStd(cfg.stalkHex || '#2D936C', 0.58);
  const fruitMat = mStd(cfg.color || '#EF476F', 0.28, 0.12, cfg.color, isMature ? 0.32 : 0.12);
  const blossomMat = mStd('#FFE66D', 0.35, 0.05, '#FFE66D', 0.38);

  const offsets = [[-0.58, -0.58], [0.58, -0.58], [-0.58, 0.58], [0.58, 0.58]];
  for (const [ox, oz] of offsets) {
    const sub = new THREE.Group();
    sub.position.set(ox, 0.10, oz);
    if (stage <= 0 && !watered) {
      // 1단계: 작은 씨앗 싹
      addP(sub, _sphere, leafMat, 0, 0.08, 0, 0, 0, 0, 0.22, 0.16, 0.22);
    } else if (!isMature) {
      // 2~3단계: 떡잎 & 꽃봉오리
      addP(sub, _cyl, leafMat, 0, 0.16, 0, 0, 0, 0, 0.08, 0.32, 0.08);
      addP(sub, _sphere, leafMat, -0.14, 0.26, 0, 0, 0, 0.4, 0.26, 0.12, 0.18);
      addP(sub, _sphere, leafMat, 0.14, 0.28, 0, 0, 0, -0.4, 0.26, 0.12, 0.18);
      if (watered) {
        addP(sub, _sphere, blossomMat, 0, 0.36, 0, 0, 0, 0, 0.15, 0.15, 0.15);
      }
    } else if (kind === 'strawberry') {
      // ① 🍓 루비 산호 딸기덩굴 (초록 잎 + 빨간 루비 열매 주렁주렁)
      addP(sub, _sphere, leafMat, 0, 0.22, 0, 0, 0, 0, 0.62, 0.34, 0.58);
      addP(sub, _cone, fruitMat, -0.22, 0.32, 0.22, Math.PI, 0, 0.2, 0.18, 0.24, 0.18);
      addP(sub, _cone, fruitMat, 0.22, 0.34, 0.18, Math.PI, 0, -0.2, 0.18, 0.24, 0.18);
      addP(sub, _cone, fruitMat, 0.02, 0.36, -0.22, Math.PI, 0, 0.1, 0.17, 0.22, 0.17);
      addP(sub, _sphere, mStd('#FFFFFF', 0.4), -0.08, 0.40, 0.04, 0, 0, 0, 0.11, 0.08, 0.11);
    } else if (kind === 'corn') {
      // ② 🌽 황금 진주 옥수수초 (청록 잎 + 황금 옥수수 기둥)
      addP(sub, _cyl, leafMat, 0, 0.32, 0, 0, 0, 0, 0.12, 0.64, 0.12);
      addP(sub, _cone, leafMat, -0.18, 0.34, 0, 0, 0, 0.55, 0.16, 0.48, 0.12);
      addP(sub, _cone, leafMat, 0.18, 0.34, 0, 0, 0, -0.55, 0.16, 0.48, 0.12);
      addP(sub, _cyl, fruitMat, 0.12, 0.42, 0.10, 0.22, 0, -0.25, 0.18, 0.38, 0.18);
      addP(sub, _cyl, fruitMat, -0.12, 0.40, -0.08, -0.2, 0, 0.25, 0.16, 0.34, 0.16);
    } else if (kind === 'tomato') {
      // ③ 🍅 태양 불꽃 해저토마토 (노란 꽃 + 주홍 발광 토마토)
      addP(sub, _cyl, leafMat, 0, 0.30, 0, 0, 0, 0, 0.10, 0.60, 0.10);
      addP(sub, _sphere, leafMat, 0, 0.42, 0, 0, 0, 0, 0.54, 0.36, 0.54);
      addP(sub, _sphere, fruitMat, -0.22, 0.42, 0.18, 0, 0, 0, 0.22, 0.20, 0.22);
      addP(sub, _sphere, fruitMat, 0.22, 0.46, 0.12, 0, 0, 0, 0.22, 0.20, 0.22);
      addP(sub, _sphere, fruitMat, 0.0, 0.52, -0.20, 0, 0, 0, 0.20, 0.18, 0.20);
      addP(sub, _sphere, blossomMat, 0.12, 0.60, 0.05, 0, 0, 0, 0.12, 0.10, 0.12);
    } else {
      // ④ 🍇 오로라 버블 포도송이 (반투명 보라·시안 유리방울 군락)
      const bubbleMat = mStd('#B388EB', 0.18, 0.25, '#72EFDD', 0.36, 0.88);
      addP(sub, _sphere, leafMat, 0, 0.34, 0, 0, 0, 0, 0.56, 0.28, 0.54);
      for (const [bx, by, bz] of [[-0.14, 0.44, 0.14], [0.14, 0.46, 0.12], [0, 0.52, 0], [-0.1, 0.40, -0.14], [0.12, 0.42, -0.12]]) {
        addP(sub, _sphere, bubbleMat, bx, by, bz, 0, 0, 0, 0.19, 0.19, 0.19);
      }
    }
    g.add(sub);
  }

  // 수확 가능(stage >= 2) 시 4각 황금 별빛 스파클(✦) 2개!
  if (isMature) {
    const sp1 = buildGoldenStarSparkleMesh(0.22, '#FFE66D');
    sp1.position.set(-0.42, 0.82, 0.24);
    const sp2 = buildGoldenStarSparkleMesh(0.18, '#72EFDD');
    sp2.position.set(0.46, 0.74, -0.28);
    g.add(sp1, sp2);
    g.userData.matureSparkles = [sp1, sp2];
  }
  return g;
}

// 통나무 틀 100% 폐기 -> 일체형 다크 초콜릿 해저 퇴적토 타일 메쉬 (buildCropPlotMesh 대체!)
export function buildSeamlessChocolatePlotMesh(plot) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'crop_plot', plotId: plot.id };

  const isWet = Boolean(plot.watered);
  const soilHex = plot.tilled ? (isWet ? '#362418' : '#4A3525') : '#614835';
  const soilMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(soilHex),
    roughness: isWet ? 0.28 : 0.86,
    metalness: isWet ? 0.12 : 0.02
  });

  // 타일 간 틈 없이 일체형으로 매끄럽게 이어지는 다크 초콜릿 퇴적토 바닥 (2.64 x 3.04)
  const base = new THREE.Mesh(_box, soilMat);
  base.scale.set(2.64, 0.12, 3.04);
  base.position.y = 0.04;
  base.receiveShadow = true;
  g.add(base);

  if (plot.tilled) {
    // 부드러운 밭고랑 3줄
    for (const rz of [-0.90, 0.0, 0.90]) {
      const furrow = new THREE.Mesh(_cyl, soilMat);
      furrow.rotation.z = Math.PI / 2;
      furrow.scale.set(0.22, 2.46, 0.42);
      furrow.position.set(0, 0.10, rz);
      furrow.receiveShadow = true;
      g.add(furrow);
    }
  }

  if (plot.cropId) {
    const cluster = buildVibrantCropClusterMesh(plot.cropId, plot.stage || 0, isWet);
    g.add(cluster);
    g.userData.cropCluster = cluster;
  }
  return g;
}

// 좌측 테라스 농장 진주 거품 테두리 + 중앙 3.2m 황금 산호 모래 산책로 + 우측 오픈 화원 베이스
export function buildFarmTerraceAndGoldenPathDecor(getTerrainHeightWorld) {
  const g = new THREE.Group();

  // 1) 좌측 대농장(3×4 일체형) 외곽 진주 모래 거품 테두리 (White Foam Border)
  const foamMat = mStd('#F2FDFF', 0.42, 0.05, '#90F1EF', 0.18, 0.86);
  const farmCx = -19.6;
  const farmCz = 11.3;
  const farmY = getTerrainHeightWorld(farmCx, farmCz) + 0.03;
  const foamFrameW = 8.45;
  const foamFrameD = 12.65;
  addP(g, _box, foamMat, farmCx, farmY, farmCz - foamFrameD * 0.5, 0, 0, 0, foamFrameW + 0.35, 0.09, 0.34);
  addP(g, _box, foamMat, farmCx, farmY, farmCz + foamFrameD * 0.5, 0, 0, 0, foamFrameW + 0.35, 0.09, 0.34);
  addP(g, _box, foamMat, farmCx - foamFrameW * 0.5, farmY, farmCz, 0, 0, 0, 0.34, 0.09, foamFrameD);
  addP(g, _box, foamMat, farmCx + foamFrameW * 0.5, farmY, farmCz, 0, 0, 0, 0.34, 0.09, foamFrameD);

  // 2) 중앙 3.2m 폭 황금 산호 모래 산책로 (#D9B26F)
  const pathX = -13.6;
  const pathMat = mStd('#D9B26F', 0.78, 0.02, '#F4D35E', 0.08);
  for (let i = 0; i < 9; i++) {
    const pz = 4.6 + i * 1.75;
    const py = getTerrainHeightWorld(pathX, pz) + 0.035;
    addP(g, _box, pathMat, pathX, py, pz, 0, 0, 0, 3.2, 0.06, 1.82);
  }

  // 3) 우측 4×6 아쿠아 산호꽃 화원 부드러운 연초록·모래빛 오픈 화단 패드
  const gardenCx = -8.4;
  const gardenCz = 11.4;
  const gardenY = getTerrainHeightWorld(gardenCx, gardenCz) + 0.025;
  addP(g, _box, mStd('#2F8F83', 0.82, 0.02, '#48CAE4', 0.06), gardenCx, gardenY, gardenCz, 0, 0, 0, 6.8, 0.05, 11.4);
  return g;
}

// ==================== STEP 3: 아쿠아 산호꽃 교차 교배 화원 (4×6 = 24칸) ====================
export function createStarterCoralGardenSlots() {
  // 4열 × 6행 (x: -10.8 .. -6.0, z: 6.4 .. 16.4, 1.6m 간격)
  const cols = [-10.8, -9.2, -7.6, -6.0];
  const rows = [6.4, 8.4, 10.4, 12.4, 14.4, 16.4];
  const slots = [];
  // 레퍼런스(1000022009.jpg)처럼 체스판 대각선 교차 배치로 풍성한 화원 스타트!
  const starterMap = {
    '0_0': { flowerId: 'sun_anemone_yellow', stage: 2, watered: true },
    '1_1': { flowerId: 'pearl_lily_white', stage: 2, watered: true },
    '0_2': { flowerId: 'sun_anemone_orange', stage: 2, watered: true },
    '1_3': { flowerId: 'pearl_lily_cream', stage: 1, watered: true }, // 꽃봉오리!
    '2_0': { flowerId: 'aurora_jelly_pink', stage: 2, watered: true },
    '3_1': { flowerId: 'aurora_jelly_sky', stage: 2, watered: true },
    '2_2': { flowerId: 'aurora_jelly_purple', stage: 2, watered: true },
    '3_3': { flowerId: 'sun_anemone_yellow', stage: 2, watered: true },
    '0_4': { flowerId: 'pearl_lily_white', stage: 2, watered: true },
    '1_5': { flowerId: 'aurora_jelly_pink', stage: 2, watered: true },
    '2_4': { flowerId: 'aurora_jelly_sky', stage: 2, watered: true },
    // 이미 교차 결실이 맺힌 첫 돌연변이 희귀 산호 꽃잎 1송이 쇼케이스!
    '0_1': { mutantId: 'petal_golden_starlight', stage: 2, watered: true }
  };

  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols.length; c++) {
      const k = `${c}_${r}`;
      const init = starterMap[k] || {};
      slots.push({
        id: `fg_${c}_${r}`,
        col: c,
        row: r,
        x: cols[c],
        z: rows[r],
        flowerId: init.flowerId || null,
        mutantId: init.mutantId || null,
        stage: init.stage || 0, // 0: 빈칸, 1: 꽃봉오리, 2: 만개
        watered: Boolean(init.watered)
      });
    }
  }
  return slots;
}

export function buildAquaCoralFlowerSlotMesh(slot) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'flower_garden_slot', slotId: slot.id };

  // 부드러운 원형 모래 점 디스크 (빈칸도 자연스럽게 보임)
  const soilDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.54, 18),
    new THREE.MeshBasicMaterial({
      color: slot.watered ? '#3B2C22' : '#584435',
      transparent: true,
      opacity: slot.flowerId || slot.mutantId ? 0.58 : 0.28
    })
  );
  soilDisc.rotation.x = -Math.PI / 2;
  soilDisc.position.y = 0.04;
  g.add(soilDisc);

  if (!slot.flowerId && !slot.mutantId) return g;

  const isBud = slot.stage === 1;
  if (slot.mutantId) {
    // 💎 돌연변이 희귀 산호 꽃잎 (영롱한 크리스탈 꽃송이 + 4각 별빛 스파클)
    const mut = MUTANT_CORAL_PETALS.find((m) => m.id === slot.mutantId) || MUTANT_CORAL_PETALS[0];
    const stemM = mStd('#38A395', 0.5);
    const petalM = mStd(mut.hex, 0.16, 0.35, mut.emiHex, 0.65, 0.92);
    addP(g, _cyl, stemM, 0, 0.34, 0, 0, 0, 0, 0.07, 0.68, 0.07);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addP(g, _oct, petalM, Math.cos(a) * 0.24, 0.72, Math.sin(a) * 0.24, 0.4, a, 0.3, 0.34, 0.42, 0.22);
    }
    addP(g, _sphere, mStd('#FFFFFF', 0.12, 0.2, mut.hex, 0.8), 0, 0.76, 0, 0, 0, 0, 0.24, 0.24, 0.24);
    const sp = buildGoldenStarSparkleMesh(0.24, '#FFE66D');
    sp.position.set(0, 1.08, 0);
    g.add(sp);
    g.userData.swayTop = g;
    return g;
  }

  const fl = AQUA_MOTHER_FLOWERS.find((f) => f.id === slot.flowerId) || AQUA_MOTHER_FLOWERS[0];
  const stemMat = mStd(fl.stemHex, 0.62);
  const pMat = mStd(fl.petalHex, 0.32, 0.08, fl.petalHex, 0.24, fl.species === 'pearl_lily' ? 0.86 : 1.0);
  const cMat = mStd(fl.coreHex, 0.38, 0.12, fl.coreHex, 0.36);

  const swayGrp = new THREE.Group();
  g.add(swayGrp);
  g.userData.swayTop = swayGrp;

  if (fl.species === 'sun_anemone') {
    // ① 🌻 태양 해바라기 말미잘 (키 크고 화려한 노란/주황 촉수 꽃잎)
    const h = isBud ? 0.56 : 0.92;
    addP(swayGrp, _cyl, stemMat, 0, h * 0.5, 0, 0, 0, 0, 0.08, h, 0.08);
    addP(swayGrp, _sphere, stemMat, -0.16, h * 0.42, 0, 0, 0, 0.5, 0.26, 0.10, 0.16);
    addP(swayGrp, _sphere, stemMat, 0.16, h * 0.55, 0, 0, 0, -0.5, 0.26, 0.10, 0.16);
    if (isBud) {
      addP(swayGrp, _sphere, pMat, 0, h + 0.08, 0, 0, 0, 0, 0.24, 0.30, 0.24);
    } else {
      addP(swayGrp, _sphere, cMat, 0, h + 0.05, 0.04, 0.25, 0, 0, 0.30, 0.30, 0.14);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addP(swayGrp, _sphere, pMat, Math.cos(a) * 0.25, h + 0.05 + Math.sin(a) * 0.22, 0.04, 0.2, 0, a, 0.22, 0.11, 0.09);
      }
    }
  } else if (fl.species === 'pearl_lily') {
    // ② 🌷 진주 유리 백합산호 (나팔형 반투명 유리 꽃봉오리)
    const h = isBud ? 0.48 : 0.72;
    addP(swayGrp, _cyl, stemMat, 0, h * 0.5, 0, 0, 0, 0, 0.06, h, 0.06);
    if (isBud) {
      addP(swayGrp, _cone, pMat, 0, h + 0.12, 0, 0, 0, 0, 0.22, 0.34, 0.22);
    } else {
      addP(swayGrp, _cone, pMat, 0, h + 0.10, 0, Math.PI, 0, 0, 0.46, 0.38, 0.46);
      addP(swayGrp, _sphere, cMat, 0, h + 0.16, 0, 0, 0, 0, 0.16, 0.16, 0.16);
    }
  } else {
    // ③ 🌸 네온 오로라 해파리꽃 (파스텔 구름 꽃송이 군락)
    const h = isBud ? 0.42 : 0.66;
    addP(swayGrp, _cyl, stemMat, 0, h * 0.5, 0, 0, 0, 0, 0.06, h, 0.06);
    if (isBud) {
      addP(swayGrp, _sphere, pMat, 0, h + 0.08, 0, 0, 0, 0, 0.22, 0.22, 0.22);
    } else {
      for (const [px, py, pz] of [[0, h + 0.14, 0], [-0.18, h + 0.08, 0.12], [0.18, h + 0.09, -0.10], [0.06, h + 0.08, 0.18]]) {
        addP(swayGrp, _sphere, pMat, px, py, pz, 0, 0, 0, 0.26, 0.20, 0.26);
      }
      addP(swayGrp, _sphere, cMat, 0, h + 0.18, 0, 0, 0, 0, 0.14, 0.14, 0.14);
    }
  }

  return g;
}

// 교배 레시피 판정
function resolveCrossBreedMutant(fA, fB) {
  if (!fA || !fB) return null;
  if (fA.mutantId && fB.mutantId && fA.mutantId !== fB.mutantId) {
    return 'petal_queens_rainbow';
  }
  const idA = fA.flowerId;
  const idB = fB.flowerId;
  if (!idA || !idB || idA === idB) return null;
  for (const mut of MUTANT_CORAL_PETALS) {
    const [p1, p2] = mut.parents;
    if ((idA === p1 && idB === p2) || (idA === p2 && idB === p1)) {
      return mut.id;
    }
  }
  // 서로 다른 품종/색상이면 황금 별빛 프리즘 또는 오로라 그라데이션 탄생!
  return idA.startsWith('aurora') || idB.startsWith('aurora') ? 'petal_aurora_gradient' : 'petal_golden_starlight';
}

// ==================== 통합 컨트롤러: STEP 1(자동 이동) · STEP 2/3(테라스 농장 & 교배 화원) · STEP 4(4대 3D 수확 VFX) ====================
export function createFarmGardenAndNavController(ctx) {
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
    getTrackedMission,
    getStationPositions,
    getShopPosition,
    getTreeEntities,
    getResourceNodes,
    addInventoryItem,
    getOrganicShorelineZ
  } = ctx;

  // 상태 보장
  function ensureGardenState() {
    if (!Array.isArray(state.coralGardenSlots) || state.coralGardenSlots.length !== 24) {
      state.coralGardenSlots = createStarterCoralGardenSlots();
    }
    if (!state.selectedGardenSeedId) {
      state.selectedGardenSeedId = 'pearl_lily_white';
    }
  }
  ensureGardenState();

  const gardenGroup = new T.Group();
  const gardenSlotMeshes = new Map();
  let terraceDecorMesh = null;
  let pollinationBeams = [];

  // STEP 1: 스마트 자동 이동(Auto-Walk Navigation) 상태 & 바닥 점선 리본 풀
  const autoNav = {
    active: false,
    targetX: 0,
    targetZ: 0,
    label: '',
    stuckTimer: 0,
    steerDir: 1,
    lastDist: 999,
    ribbonDots: [],
    ribbonGroup: new T.Group()
  };

  // STEP 4: 4대 고유 3D 입체 수확 VFX 풀
  const activeVfxItems = [];
  let microShakeTimer = 0;

  function mountNavAndGardenDOM() {
    const gc = document.getElementById('game-container');
    if (!gc || document.getElementById('pp-autowalk-pill')) return;

    const el = document.createElement('div');
    el.id = 'pp-farm-garden-ui-root';
    el.innerHTML = `
      <!-- STEP 1.2: 스마트 자동 이동 상태 캡슐 -->
      <div id="pp-autowalk-pill" class="hidden">
        <span id="pp-autowalk-txt">🏃 자동 이동 중: 진주 샘물 거름대 (12m)</span>
        <button type="button" id="pp-autowalk-stop">정지</button>
      </div>

      <!-- STEP 3.3: 레퍼런스 100% 감성 점선 꽃봉오리 라벨 (불투명 박스 없음!) -->
      <div id="pp-flower-dotted-label" class="hidden">
        <div class="pp-fdl-title" id="pp-fdl-title">💧 노란 유리백합 꽃봉오리</div>
        <div class="pp-fdl-dots">· · · · · · · · · · · ·</div>
      </div>

      <!-- STEP 3.3: 화원 하단 반투명 베이지 수채화 교배 가이드 바 + [🧬 교배 레시피 도감] -->
      <div id="pp-garden-guide-bar" class="hidden">
        <div class="pp-gg-text">서로 다른 빛깔의 산호꽃을 대각선으로 교차해서 심으면, 신비로운 희귀 유리 꽃잎이 피어난대!</div>
        <div class="pp-gg-actions">
          <select id="pp-garden-seed-select" aria-label="심을 산호꽃 선택">
            ${AQUA_MOTHER_FLOWERS.map((f) => `<option value="${f.id}">${f.icon} ${f.name}</option>`).join('')}
          </select>
          <button type="button" id="pp-btn-breed-codex">🧬 교배 레시피 도감</button>
        </div>
      </div>

      <!-- STEP 3.2: 🧬 교배 레시피 도감 모달 -->
      <div id="pp-breed-codex-modal" class="hidden">
        <div class="pp-bc-shell">
          <div class="pp-bc-head">
            <strong>🧬 아쿠아 산호꽃 교차 교배 레시피 도감</strong>
            <button type="button" id="pp-breed-codex-close">✕</button>
          </div>
          <p class="pp-bc-tip">우측 화원에서 서로 다른 산호꽃 2종을 <strong>대각선(X자) 또는 인접 칸</strong>에 교차해 심고 물을 주면 무지개 수분 광선이 연결되며 희귀 산호 꽃잎이 피어나요!</p>
          <div class="pp-bc-list">
            ${MUTANT_CORAL_PETALS.map((m) => `
              <div class="pp-bc-row">
                <span class="ico">${m.icon}</span>
                <div class="meta">
                  <strong>${m.name} <small>(${m.sellPrice} G)</small></strong>
                  <span>${m.recipeLabel}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    gc.appendChild(el);

    document.getElementById('pp-autowalk-stop')?.addEventListener('click', () => cancelAutoWalk(true));
    document.getElementById('pp-garden-seed-select')?.addEventListener('change', (e) => {
      state.selectedGardenSeedId = e.target.value;
      saveState();
    });
    document.getElementById('pp-btn-breed-codex')?.addEventListener('click', () => {
      setFieldHUDVisible(false);
      document.getElementById('pp-breed-codex-modal')?.classList.remove('hidden');
    });
    document.getElementById('pp-breed-codex-close')?.addEventListener('click', () => {
      document.getElementById('pp-breed-codex-modal')?.classList.add('hidden');
      setFieldHUDVisible(true);
    });
    document.getElementById('pp-breed-codex-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'pp-breed-codex-modal') {
        document.getElementById('pp-breed-codex-modal')?.classList.add('hidden');
        setFieldHUDVisible(true);
      }
    });

    // 바닥 아쿠아 물방울 점선 가이드 리본 18개 풀 생성
    const dotGeo = new T.SphereGeometry(0.16, 10, 8);
    const dotMat = new T.MeshBasicMaterial({ color: '#72EFDD', transparent: true, opacity: 0.85, depthWrite: false });
    for (let i = 0; i < 18; i++) {
      const dm = new T.Mesh(dotGeo, dotMat);
      dm.scale.set(1.0, 0.35, 1.0);
      dm.visible = false;
      autoNav.ribbonGroup.add(dm);
      autoNav.ribbonDots.push(dm);
    }
    scene.add(autoNav.ribbonGroup);
  }

  // ==================== STEP 1: 스마트 자동 이동 (findActiveQuestTarget / startAutoWalkTo / cancelAutoWalk) ====================
  function findActiveQuestTarget(stepHintLabel = '') {
    const hint = String(stepHintLabel || '');
    const stations = getStationPositions();
    const shopPos = getShopPosition();
    const trees = getTreeEntities();
    const nodes = getResourceNodes();

    const findNearestNode = (kind) => {
      let best = null;
      let bestD = 9999;
      for (const n of nodes) {
        if (n.kind !== kind) continue;
        const d = Math.hypot(n.x - player.pos.x, n.z - player.pos.z);
        if (d < bestD) { bestD = d; best = n; }
      }
      return best;
    };

    if (/생명수|거름대|정수|여과/.test(hint)) {
      const p = stations.find((s) => s.id === 'purifier') || stations[0];
      return { x: p.pos.x, z: p.pos.z, label: '진주 샘물 거름대', stopDist: 2.6 };
    }
    if (/원수|바닷물/.test(hint)) {
      const n = findNearestNode('seawater_scoop');
      return n ? { x: n.x, z: n.z, label: '해변 심해 원수', stopDist: 2.2 } : { x: 0, z: getOrganicShorelineZ(0) + 1.0, label: '해변 심해 원수', stopDist: 2.2 };
    }
    if (/모래|조개/.test(hint)) {
      const n = findNearestNode('sand_spot');
      return n ? { x: n.x, z: n.z, label: '진주 모래 조개', stopDist: 1.9 } : { x: 0, z: getOrganicShorelineZ(0) - 1.2, label: '진주 모래 해변', stopDist: 2.0 };
    }
    if (/산호\s*가지/.test(hint)) {
      const n = findNearestNode('twig_spot');
      if (n) return { x: n.x, z: n.z, label: '발광 산호 가지', stopDist: 1.9 };
    }
    if (/나무판|목공|작업대|묘목|제작/.test(hint)) {
      const wb = stations.find((s) => s.id === 'workbench') || stations[0];
      return { x: wb.pos.x, z: wb.pos.z, label: '조개 목공 작업대', stopDist: 2.6 };
    }
    if (/원목|나무/.test(hint) && trees.length > 0) {
      let bt = trees[0];
      let bd = 9999;
      for (const t of trees) {
        const d = Math.hypot(t.x - player.pos.x, t.z - player.pos.z);
        if (d < bd) { bd = d; bt = t; }
      }
      return { x: bt.x, z: bt.z, label: '산호 나무', stopDist: 2.4 };
    }
    if (/세계수|심기|새싹/.test(hint)) {
      return { x: 0, z: 0, label: '중앙 산호 세계수', stopDist: 3.1 };
    }
    if (/밭|농사|수확|해초|딸기|옥수수|물주기/.test(hint)) {
      const firstPlot = state.cropPlots?.[0];
      return firstPlot ? { x: firstPlot.x, z: firstPlot.z, label: '테라스 대농장 밭', stopDist: 1.9 } : { x: -19.6, z: 11.3, label: '테라스 대농장 밭', stopDist: 1.9 };
    }
    if (/화원|교배|꽃/.test(hint)) {
      return { x: -8.4, z: 11.4, label: '아쿠아 산호꽃 화원', stopDist: 2.0 };
    }
    if (/상점|포포|구매|마스크/.test(hint)) {
      return { x: shopPos.x, z: shopPos.z + 2.8, label: '포포의 조개상점', stopDist: 2.8 };
    }

    // 힌트가 없으면 현재 활성 메인 퀘스트의 getNavTarget 활용!
    const m = getTrackedMission?.();
    if (m && !m.check(state) && typeof m.getNavTarget === 'function') {
      const nav = m.getNavTarget(state);
      if (nav) {
        const navZ = nav.kind === 'seawater_scoop'
          ? getOrganicShorelineZ(nav.x) + 1.2
          : nav.kind === 'sand_spot'
            ? getOrganicShorelineZ(nav.x) - 1.2
            : nav.z;
        const cleanLbl = String(nav.label || '임무 목표').replace(/^[^\p{L}\p{N}]+/u, '').trim() || '임무 목표';
        const isLarge = ['wish_seed', 'sea_shop', 'building', 'station_purifier', 'station_workbench', 'station_compost'].includes(nav.kind);
        return { x: nav.x, z: navZ, label: cleanLbl, stopDist: isLarge ? 3.0 : 2.0 };
      }
    }
    return { x: -19.6, z: 11.3, label: '테라스 대농장 밭', stopDist: 1.9 };
  }

  function startAutoWalkTo(x, z, label = '목표 지점', stopDist = 2.4) {
    if (state.currentZone !== 'planet') {
      showToast('자동 이동은 아쿠아리아 마을 필드에서 사용할 수 있어요!');
      return;
    }
    autoNav.active = true;
    autoNav.targetX = x;
    autoNav.targetZ = z;
    autoNav.label = label;
    autoNav.stopDist = Math.max(1.85, Number(stopDist || 2.4));
    autoNav.stuckTimer = 0;
    autoNav.lastDist = Math.hypot(x - player.pos.x, z - player.pos.z);
    player.isAutoWalking = true;
    player.autoTargetPos = { x, z };
    document.getElementById('pp-autowalk-pill')?.classList.remove('hidden');
    showToast(`🧭 [${label}]까지 자동 이동을 시작해요!`);
  }

  function cancelAutoWalk(silent = true) {
    if (!autoNav.active) return;
    autoNav.active = false;
    player.isAutoWalking = false;
    player.autoTargetPos = null;
    document.getElementById('pp-autowalk-pill')?.classList.add('hidden');
    autoNav.ribbonDots.forEach((d) => { d.visible = false; });
    if (!silent) showToast('자동 이동이 해제되었어요');
  }

  // ==================== STEP 2 & 3: 화원 빌드 · 교차 교배 · 수분 광선 ====================
  function rebuildGardenAndTerrace() {
    ensureGardenState();
    const wg = getWorldGroup?.();
    if (!wg) return;

    while (gardenGroup.children.length) {
      gardenGroup.remove(gardenGroup.children[0]);
    }
    gardenSlotMeshes.clear();
    pollinationBeams = [];

    if (state.currentZone !== 'planet') return;
    if (!wg.children.includes(gardenGroup)) {
      wg.add(gardenGroup);
    }

    terraceDecorMesh = buildFarmTerraceAndGoldenPathDecor(getTerrainHeightWorld);
    gardenGroup.add(terraceDecorMesh);

    for (const slot of state.coralGardenSlots) {
      mountGardenSlot(slot);
    }
    rebuildPollinationBeams();
  }

  function mountGardenSlot(slot) {
    const old = gardenSlotMeshes.get(slot.id);
    if (old) {
      gardenGroup.remove(old);
      disposeEphemeralObject3D(old);
    }
    const mesh = buildAquaCoralFlowerSlotMesh(slot);
    mesh.position.set(slot.x, getTerrainHeightWorld(slot.x, slot.z), slot.z);
    gardenGroup.add(mesh);
    gardenSlotMeshes.set(slot.id, mesh);
  }

  function rebuildPollinationBeams() {
    for (const b of pollinationBeams) {
      gardenGroup.remove(b);
      disposeEphemeralObject3D(b);
    }
    pollinationBeams = [];

    const slots = state.coralGardenSlots || [];
    const activeFlowers = slots.filter((s) => (s.flowerId || s.mutantId) && s.watered);
    const beamMat = new T.MeshBasicMaterial({ color: '#72EFDD', transparent: true, opacity: 0.48, depthWrite: false });

    for (let i = 0; i < activeFlowers.length; i++) {
      for (let j = i + 1; j < activeFlowers.length; j++) {
        const a = activeFlowers[i];
        const b = activeFlowers[j];
        const dc = Math.abs(a.col - b.col);
        const dr = Math.abs(a.row - b.row);
        if (dc <= 1 && dr <= 1 && (dc + dr > 0)) {
          const mutId = resolveCrossBreedMutant(a, b);
          if (!mutId) continue;
          const pA = new T.Vector3(a.x, getTerrainHeightWorld(a.x, a.z) + 0.65, a.z);
          const pB = new T.Vector3(b.x, getTerrainHeightWorld(b.x, b.z) + 0.65, b.z);
          const mid = pA.clone().lerp(pB, 0.5);
          mid.y += 0.42;
          const curve = new T.QuadraticBezierCurve3(pA, mid, pB);
          const tube = new T.Mesh(new T.TubeGeometry(curve, 12, 0.025, 6, false), beamMat);
          gardenGroup.add(tube);
          pollinationBeams.push(tube);
        }
      }
    }
  }

  function interactGardenSlot(slotId) {
    const slot = (state.coralGardenSlots || []).find((s) => s.id === slotId);
    if (!slot) return false;
    const pos = new T.Vector3(slot.x, getTerrainHeightWorld(slot.x, slot.z) + 0.4, slot.z);

    // 1) 돌연변이 희귀 산호 꽃잎 수확! (루카 에너지 연동 보상!)
    if (slot.mutantId) {
      const mut = MUTANT_CORAL_PETALS.find((m) => m.id === slot.mutantId) || MUTANT_CORAL_PETALS[0];
      const lukaGain = mut.id === 'petal_queens_rainbow' ? 20 : 8;
      addInventoryItem(mut.id, 1);
      state.lukaEnergy = (state.lukaEnergy || 0) + lukaGain;
      trigger3DHarvestVFX('petal', pos, { colorHex: mut.hex, emiHex: mut.emiHex });
      slot.mutantId = null;
      slot.stage = 0;
      slot.watered = false;
      mountGardenSlot(slot);
      rebuildPollinationBeams();
      saveState();
      updateHUD();
      showToast(`${mut.icon} 희귀 [${mut.name}] 수확! (+루카 ${lukaGain})`);
      return true;
    }

    // 2) 빈칸에 선택한 모체 산호꽃 파종!
    if (!slot.flowerId) {
      const seedId = state.selectedGardenSeedId || 'pearl_lily_white';
      const fl = AQUA_MOTHER_FLOWERS.find((f) => f.id === seedId) || AQUA_MOTHER_FLOWERS[0];
      slot.flowerId = fl.id;
      slot.stage = 1;
      slot.watered = false;
      mountGardenSlot(slot);
      trigger3DHarvestVFX('crop', pos, { colorHex: fl.petalHex });
      saveState();
      showToast(`${fl.icon} [${fl.name}] 파종! 물을 주면 옆 꽃과 교차 교배돼요!`);
      return true;
    }

    // 3) 물주기 & 교차 교배 돌연변이 탄생!
    if (!slot.watered || slot.stage < 2) {
      slot.watered = true;
      slot.stage = 2;
      mountGardenSlot(slot);
      trigger3DHarvestVFX('water', pos, { colorHex: '#48CAE4' });

      // 인접/대각선 서로 다른 꽃과 교배 판정 -> 인접 빈칸에 돌연변이 희귀 산호 꽃잎 탄생!
      const slots = state.coralGardenSlots;
      let spawnedMutant = null;
      for (const other of slots) {
        if (other.id === slot.id || (!other.flowerId && !other.mutantId)) continue;
        const dc = Math.abs(other.col - slot.col);
        const dr = Math.abs(other.row - slot.row);
        if (dc <= 1 && dr <= 1) {
          const mutId = resolveCrossBreedMutant(slot, other);
          if (mutId) {
            const emptyNear = slots.find((e) => !e.flowerId && !e.mutantId && Math.abs(e.col - slot.col) <= 1 && Math.abs(e.row - slot.row) <= 1);
            if (emptyNear) {
              emptyNear.mutantId = mutId;
              emptyNear.stage = 2;
              emptyNear.watered = true;
              mountGardenSlot(emptyNear);
              spawnedMutant = MUTANT_CORAL_PETALS.find((m) => m.id === mutId);
              trigger3DHarvestVFX('petal', new T.Vector3(emptyNear.x, getTerrainHeightWorld(emptyNear.x, emptyNear.z) + 0.5, emptyNear.z), { colorHex: spawnedMutant?.hex || '#FFE66D' });
              break;
            }
          }
        }
      }

      rebuildPollinationBeams();
      saveState();
      if (spawnedMutant) {
        showToast(`🧬 교차 교배 대성공! ${spawnedMutant.icon} [${spawnedMutant.name}] 탄생!`);
      } else {
        showToast('💧 산호꽃에 물을 주어 활짝 피어났어요! 다른 꽃 옆에 대각선으로 심어보세요!');
      }
      return true;
    }

    // 4) 만개한 모체 산호꽃 채집 (3D 꽃잎 회오리 VFX!)
    const fl = AQUA_MOTHER_FLOWERS.find((f) => f.id === slot.flowerId) || AQUA_MOTHER_FLOWERS[0];
    addInventoryItem('wildflower', 1);
    trigger3DHarvestVFX('petal', pos, { colorHex: fl.petalHex, emiHex: fl.coreHex });
    slot.stage = 1;
    slot.watered = false;
    mountGardenSlot(slot);
    rebuildPollinationBeams();
    saveState();
    updateHUD();
    showToast(`${fl.icon} [${fl.name}] 꽃잎 채집! (봉오리는 다시 자라나요)`);
    return true;
  }

  // ==================== STEP 4: 행동별 고유 4대 3D 입체 수확 VFX 엔진 ====================
  function playHarpChime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!sharedChimeAudioCtx) sharedChimeAudioCtx = new AC();
      if (sharedChimeAudioCtx.state === 'suspended') sharedChimeAudioCtx.resume().catch(() => {});
      const ac = sharedChimeAudioCtx;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        const t0 = ac.currentTime + i * 0.065;
        g.gain.setValueAtTime(0.09, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.5);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(t0);
        osc.stop(t0 + 0.52);
      });
    } catch (_) {}
  }

  function trigger3DHarvestVFX(type, originPos, opts = {}) {
    const ox = originPos?.x ?? player.pos.x;
    const oy = (originPos?.y ?? player.pos.y) + 0.25;
    const oz = originPos?.z ?? player.pos.z;
    const colHex = opts.colorHex || '#FFE66D';

    if (type === 'crop') {
      // 1) 🌾 밭 작물 수확: 3D 초콜릿 흙 큐브 8개 + 4각 황금 별 6개 + 과즙 물방울 + 주인공 품으로 날아오는 작물 아크!
      const soilM = mStd('#4A3525', 0.85);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
        const m = new T.Mesh(_box, soilM);
        m.scale.setScalar(0.11 + Math.random() * 0.06);
        m.position.set(ox, oy, oz);
        scene.add(m);
        activeVfxItems.push({ kind: 'gravity', mesh: m, vx: Math.cos(a) * (1.2 + Math.random()), vy: 2.8 + Math.random() * 1.4, vz: Math.sin(a) * (1.2 + Math.random()), gravity: 8.5, rotSpd: 6.0, age: 0, maxAge: 0.85 });
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const star = buildGoldenStarSparkleMesh(0.24, '#FFE66D');
        star.position.set(ox, oy + 0.15, oz);
        scene.add(star);
        activeVfxItems.push({ kind: 'gravity', mesh: star, vx: Math.cos(a) * 1.6, vy: 3.4 + Math.random() * 0.9, vz: Math.sin(a) * 1.6, gravity: 5.5, rotSpd: 5.0, age: 0, maxAge: 1.05 });
      }
      const juiceM = mStd(colHex, 0.2, 0.15, colHex, 0.45);
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * Math.PI * 2;
        const drop = new T.Mesh(_sphere, juiceM);
        drop.scale.setScalar(0.14);
        drop.position.set(ox, oy + 0.2, oz);
        scene.add(drop);
        activeVfxItems.push({ kind: 'gravity', mesh: drop, vx: Math.cos(a) * 1.4, vy: 2.6 + Math.random(), vz: Math.sin(a) * 1.4, gravity: 7.0, rotSpd: 3.0, age: 0, maxAge: 0.78 });
      }
      // 주인공 품으로 포물선 흡수되는 수확물 구체
      const prize = new T.Mesh(_sphere, juiceM);
      prize.scale.setScalar(0.28);
      prize.position.set(ox, oy + 0.25, oz);
      scene.add(prize);
      activeVfxItems.push({ kind: 'homing', mesh: prize, start: new T.Vector3(ox, oy + 0.25, oz), age: 0, maxAge: 0.65 });
    } else if (type === 'petal') {
      // 2) 🌸 교배 산호꽃 & 희귀 꽃잎 채집: 3D 꽃잎 조각 20개 나선 회오리 + 2중 무지개 프리즘 파동 + 하프 차임벨!
      playHarpChime();
      const palette = [colHex, opts.emiHex || '#72EFDD', '#FFE66D', '#FF8FA3', '#E0AAFF'];
      for (let i = 0; i < 20; i++) {
        const pMat = new T.MeshBasicMaterial({ color: palette[i % palette.length], side: T.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false });
        const pm = new T.Mesh(_petalGeo, pMat);
        pm.position.set(ox, oy, oz);
        scene.add(pm);
        activeVfxItems.push({
          kind: 'vortex',
          mesh: pm,
          cx: player.pos.x,
          cz: player.pos.z,
          baseY: player.pos.y + 0.2,
          ang: (i / 20) * Math.PI * 2,
          rad: 0.65 + (i % 4) * 0.28,
          upSpd: 1.5 + (i % 3) * 0.45,
          age: 0,
          maxAge: 1.45
        });
      }
      for (let r = 0; r < 2; r++) {
        const ring = new T.Mesh(
          new T.RingGeometry(0.45, 0.65, 36),
          new T.MeshBasicMaterial({ color: r === 0 ? '#72EFDD' : '#FF8FA3', transparent: true, opacity: 0.82, side: T.DoubleSide, depthWrite: false })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(ox, oy - 0.16, oz);
        scene.add(ring);
        activeVfxItems.push({ kind: 'ring', mesh: ring, startS: 0.5, endS: 4.2 + r * 1.4, age: 0, maxAge: 0.9 + r * 0.22 });
      }
    } else if (type === 'tree') {
      // 3) 🪸 산호 나무 흔들기/벌목: 청록 해초 잎사귀 12개 + 은빛 기포 + 3번 통통 바운스하는 열매 3개!
      const leafM = new T.MeshBasicMaterial({ color: '#72EFDD', side: T.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false });
      for (let i = 0; i < 12; i++) {
        const lm = new T.Mesh(_petalGeo, leafM);
        lm.scale.set(1.2, 1.4, 1);
        lm.position.set(ox + (Math.random() - 0.5) * 2.4, oy + 2.2 + Math.random() * 1.2, oz + (Math.random() - 0.5) * 2.4);
        scene.add(lm);
        activeVfxItems.push({ kind: 'leaf_fall', mesh: lm, phase: i * 0.7, vx: (Math.random() - 0.5) * 0.9, vz: (Math.random() - 0.5) * 0.9, age: 0, maxAge: 1.55 });
      }
      const fruitM = mStd('#9D4EDD', 0.25, 0.12, '#72EFDD', 0.42);
      for (let f = 0; f < 3; f++) {
        const a = (f / 3) * Math.PI * 2 + 0.4;
        const fm = new T.Mesh(_sphere, fruitM);
        fm.scale.setScalar(0.32);
        fm.position.set(ox, oy + 2.4, oz);
        scene.add(fm);
        activeVfxItems.push({
          kind: 'bounce3',
          mesh: fm,
          vx: Math.cos(a) * 1.55,
          vy: 1.6,
          vz: Math.sin(a) * 1.55,
          floorY: Math.max(0.18, oy - 0.1),
          bounces: 0,
          age: 0,
          maxAge: 1.75
        });
      }
    } else if (type === 'mine') {
      // 4A) ⛏️ 광석 채굴: 3D 옥타헤드론 크리스탈 파편 10개 + 시안 스파크 링 + 카메라 마이크로 쉐이크!
      microShakeTimer = 0.22;
      const shardM = mStd(colHex, 0.16, 0.42, '#72EFDD', 0.55);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const sh = new T.Mesh(_oct, shardM);
        sh.scale.setScalar(0.18 + Math.random() * 0.12);
        sh.position.set(ox, oy + 0.3, oz);
        scene.add(sh);
        activeVfxItems.push({ kind: 'gravity', mesh: sh, vx: Math.cos(a) * (2.2 + Math.random()), vy: 3.2 + Math.random() * 1.5, vz: Math.sin(a) * (2.2 + Math.random()), gravity: 9.2, rotSpd: 9.0, age: 0, maxAge: 0.9 });
      }
      const spark = new T.Mesh(
        new T.RingGeometry(0.3, 0.52, 28),
        new T.MeshBasicMaterial({ color: '#72EFDD', transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false })
      );
      spark.rotation.x = -Math.PI / 2;
      spark.position.set(ox, oy - 0.15, oz);
      scene.add(spark);
      activeVfxItems.push({ kind: 'ring', mesh: spark, startS: 0.4, endS: 3.6, age: 0, maxAge: 0.65 });
    } else if (type === 'water') {
      // 4B) 💧 물주기: 3D 아쿠아 물줄기 방울 + 영롱한 미니 무지개 아크!
      const dropM = mStd('#48CAE4', 0.1, 0.1, '#72EFDD', 0.5, 0.85);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const dm = new T.Mesh(_sphere, dropM);
        dm.scale.setScalar(0.11);
        dm.position.set(ox, oy + 0.35, oz);
        scene.add(dm);
        activeVfxItems.push({ kind: 'gravity', mesh: dm, vx: Math.cos(a) * 1.1, vy: 2.0 + Math.random() * 0.8, vz: Math.sin(a) * 1.1, gravity: 7.5, rotSpd: 2.0, age: 0, maxAge: 0.65 });
      }
      const rainbow = new T.Group();
      rainbow.position.set(ox, oy - 0.1, oz);
      rainbow.rotation.y = camRig.yaw;
      ['#FF8FA3', '#FFE66D', '#72EFDD'].forEach((c, idx) => {
        const arc = new T.Mesh(
          new T.TorusGeometry(0.75 + idx * 0.11, 0.032, 8, 24, Math.PI),
          new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.72, depthWrite: false })
        );
        rainbow.add(arc);
      });
      scene.add(rainbow);
      activeVfxItems.push({ kind: 'fade', mesh: rainbow, age: 0, maxAge: 1.05 });
    }
  }

  // ==================== 매 프레임 틱: 자동 보행 + 화원 꽃 살랑임/점선 라벨 + 4대 3D VFX 물리 ====================
  function tickFarmGardenAndNav(dt, tSec, manualInputActive) {
    // 1) 수동 조작 감지 시 0.01초 만에 자동 이동 즉시 취소!
    if (autoNav.active && manualInputActive) {
      cancelAutoWalk(true);
    }

    // 2) STEP 1: 장애물 회피 스마트 자동 보행 (Auto-Walk)
    let autoMoved = false;
    if (autoNav.active && state.currentZone === 'planet') {
      const dx = autoNav.targetX - player.pos.x;
      const dz = autoNav.targetZ - player.pos.z;
      const dist = Math.hypot(dx, dz);

      const pillTxt = document.getElementById('pp-autowalk-txt');
      if (pillTxt) pillTxt.textContent = `🏃 자동 이동 중: ${autoNav.label} (${Math.max(1, Math.round(dist))}m)`;

      if (dist <= (autoNav.stopDist || 2.1)) {
        const arrivedLabel = autoNav.label;
        cancelAutoWalk(true);
        showToast(`✨ [${arrivedLabel}] 도착! 액션 버튼을 눌러보세요!`);
      } else {
        autoMoved = true;
        let dirX = dx / dist;
        let dirZ = dz / dist;

        // 진행 정체 감지 시 좌/우 접선 벡터(Steering Obstacle Avoidance)로 자연스럽게 우회!
        if (autoNav.lastDist - dist < dt * 1.2) {
          autoNav.stuckTimer += dt;
          if (autoNav.stuckTimer > 0.35) {
            const tx = -dirZ * autoNav.steerDir;
            const tz = dirX * autoNav.steerDir;
            dirX = dirX * 0.35 + tx * 0.92;
            dirZ = dirZ * 0.35 + tz * 0.92;
            const l = Math.hypot(dirX, dirZ) || 1;
            dirX /= l; dirZ /= l;
            if (autoNav.stuckTimer > 1.6) {
              autoNav.steerDir *= -1;
              autoNav.stuckTimer = 0.4;
            }
          }
        } else {
          autoNav.stuckTimer = Math.max(0, autoNav.stuckTimer - dt * 2);
        }
        autoNav.lastDist = dist;

        const spd = player.speed * 1.15;
        const res = resolveRigidCollisions(player.pos.x + dirX * spd * dt, player.pos.z + dirZ * spd * dt);
        player.pos.x = res.x;
        player.pos.z = res.z;
        player.facingYaw = Math.atan2(dirX, dirZ);
        player.bobPhase += dt * 12.2;

        // 카메라도 이동 방향 등 뒤를 부드럽게 추종
        const behindYaw = player.facingYaw + Math.PI;
        const yawErr = Math.atan2(Math.sin(behindYaw - camRig.targetYaw), Math.cos(behindYaw - camRig.targetYaw));
        camRig.targetYaw += yawErr * Math.min(1, dt * 2.8);

        // 발밑 -> 목표 지점 아쿠아 물방울 점선 리본 갱신
        for (let i = 0; i < autoNav.ribbonDots.length; i++) {
          const dm = autoNav.ribbonDots[i];
          const frac = ((i / autoNav.ribbonDots.length) + (tSec * 0.45) % (1 / autoNav.ribbonDots.length));
          const rx = THREE.MathUtils.lerp(player.pos.x, autoNav.targetX, frac);
          const rz = THREE.MathUtils.lerp(player.pos.z, autoNav.targetZ, frac);
          dm.position.set(rx, getTerrainHeightWorld(rx, rz) + 0.14 + Math.sin(tSec * 5 + i) * 0.04, rz);
          dm.visible = true;
        }
      }
    }

    // 3) 우측 아쿠아 화원: 꽃 살랑임 + 점선 감성 꽃봉오리 라벨 + 하단 베이지 가이드 바
    const dottedLbl = document.getElementById('pp-flower-dotted-label');
    const guideBar = document.getElementById('pp-garden-guide-bar');
    if (state.currentZone === 'planet') {
      let nearestFlowerSlot = null;
      let nearestD = 2.6;
      for (const slot of state.coralGardenSlots || []) {
        const m = gardenSlotMeshes.get(slot.id);
        if (m?.userData?.swayTop && (slot.flowerId || slot.mutantId)) {
          m.userData.swayTop.rotation.z = Math.sin(tSec * 2.1 + slot.col + slot.row) * 0.055;
        }
        const d = Math.hypot(player.pos.x - slot.x, player.pos.z - slot.z);
        if (d < nearestD) {
          nearestD = d;
          nearestFlowerSlot = slot;
        }
      }

      const inGardenArea = Math.hypot(player.pos.x - (-8.4), player.pos.z - 11.4) < 6.8;
      guideBar?.classList.toggle('hidden', !inGardenArea);

      if (nearestFlowerSlot && (nearestFlowerSlot.flowerId || nearestFlowerSlot.mutantId) && dottedLbl && camera) {
        const vp = getLogicalViewport();
        const p2d = new T.Vector3(nearestFlowerSlot.x, getTerrainHeightWorld(nearestFlowerSlot.x, nearestFlowerSlot.z) + 1.15, nearestFlowerSlot.z).project(camera);
        if (p2d.z < 1) {
          let labelTxt = '💧 산호꽃';
          if (nearestFlowerSlot.mutantId) {
            const mut = MUTANT_CORAL_PETALS.find((m) => m.id === nearestFlowerSlot.mutantId);
            labelTxt = `${mut?.icon || '✨'} ${mut?.name || '희귀 산호 꽃잎'}`;
          } else {
            const fl = AQUA_MOTHER_FLOWERS.find((f) => f.id === nearestFlowerSlot.flowerId);
            labelTxt = nearestFlowerSlot.stage === 1 ? `💧 ${fl?.budName || '유리 산호꽃 봉오리'}` : `${fl?.icon || '🌸'} ${fl?.name || '산호꽃'}`;
          }
          const tEl = document.getElementById('pp-fdl-title');
          if (tEl) tEl.textContent = labelTxt;
          dottedLbl.style.left = `${(p2d.x * 0.5 + 0.5) * vp.width}px`;
          dottedLbl.style.top = `${(-p2d.y * 0.5 + 0.5) * vp.height}px`;
          dottedLbl.classList.remove('hidden');
        } else {
          dottedLbl.classList.add('hidden');
        }
      } else {
        dottedLbl?.classList.add('hidden');
      }
    } else {
      dottedLbl?.classList.add('hidden');
      guideBar?.classList.add('hidden');
    }

    // 4) STEP 4: 4대 3D 입체 수확 VFX 물리 업데이트 & 카메라 마이크로 쉐이크
    if (microShakeTimer > 0 && camera) {
      microShakeTimer = Math.max(0, microShakeTimer - dt);
      const amp = microShakeTimer * 0.35;
      camera.position.x += (Math.random() - 0.5) * amp;
      camera.position.y += (Math.random() - 0.5) * amp;
    }

    for (let i = activeVfxItems.length - 1; i >= 0; i--) {
      const it = activeVfxItems[i];
      it.age += dt;
      const p = it.age / it.maxAge;
      if (p >= 1) {
        scene.remove(it.mesh);
        disposeEphemeralObject3D(it.mesh);
        activeVfxItems.splice(i, 1);
        continue;
      }

      if (it.kind === 'gravity') {
        it.vy -= it.gravity * dt;
        it.mesh.position.x += it.vx * dt;
        it.mesh.position.y += it.vy * dt;
        it.mesh.position.z += it.vz * dt;
        it.mesh.rotation.x += it.rotSpd * dt;
        it.mesh.rotation.y += it.rotSpd * 0.8 * dt;
        it.mesh.scale.multiplyScalar(1 - dt * 0.55);
      } else if (it.kind === 'homing') {
        const tx = player.pos.x;
        const ty = player.pos.y + 1.05;
        const tz = player.pos.z;
        it.mesh.position.x = THREE.MathUtils.lerp(it.start.x, tx, p);
        it.mesh.position.z = THREE.MathUtils.lerp(it.start.z, tz, p);
        it.mesh.position.y = THREE.MathUtils.lerp(it.start.y, ty, p) + Math.sin(p * Math.PI) * 1.35;
        it.mesh.rotation.y += dt * 8.0;
        it.mesh.scale.setScalar(0.28 * (1 - p * 0.45));
      } else if (it.kind === 'vortex') {
        it.ang += dt * 5.2;
        const r = it.rad * (1 + p * 0.45);
        it.mesh.position.set(
          it.cx + Math.cos(it.ang) * r,
          it.baseY + it.age * it.upSpd,
          it.cz + Math.sin(it.ang) * r
        );
        it.mesh.rotation.x += dt * 4.5;
        it.mesh.rotation.y += dt * 6.0;
        if (it.mesh.material) it.mesh.material.opacity = (1 - p) * 0.92;
      } else if (it.kind === 'ring') {
        const sc = THREE.MathUtils.lerp(it.startS, it.endS, p);
        it.mesh.scale.set(sc, sc, 1);
        if (it.mesh.material) it.mesh.material.opacity = (1 - p) * 0.82;
      } else if (it.kind === 'leaf_fall') {
        it.mesh.position.y -= dt * 1.45;
        it.mesh.position.x += (it.vx + Math.sin(tSec * 4 + it.phase) * 0.7) * dt;
        it.mesh.position.z += it.vz * dt;
        it.mesh.rotation.x += dt * 3.0;
        it.mesh.rotation.z += dt * 2.4;
        if (it.mesh.material) it.mesh.material.opacity = (1 - p) * 0.85;
      } else if (it.kind === 'bounce3') {
        it.vy -= 7.8 * dt;
        it.mesh.position.x += it.vx * dt;
        it.mesh.position.y += it.vy * dt;
        it.mesh.position.z += it.vz * dt;
        if (it.mesh.position.y <= it.floorY && it.vy < 0) {
          it.mesh.position.y = it.floorY;
          it.vy = Math.abs(it.vy) * 0.56;
          it.vx *= 0.72;
          it.vz *= 0.72;
          it.bounces++;
        }
        if (p > 0.75) it.mesh.scale.setScalar(0.32 * (1 - (p - 0.75) / 0.25));
      } else if (it.kind === 'fade') {
        it.mesh.traverse((c) => {
          if (c.isMesh && c.material) c.material.opacity = (1 - p) * 0.72;
        });
      }
    }

    return autoMoved;
  }

  function getGardenInteractables() {
    const out = [];
    if (state.currentZone !== 'planet') return out;
    for (const slot of state.coralGardenSlots || []) {
      const m = gardenSlotMeshes.get(slot.id);
      if (!m) continue;
      let lbl = '산호꽃 심기';
      if (slot.mutantId) {
        const mut = MUTANT_CORAL_PETALS.find((x) => x.id === slot.mutantId);
        lbl = mut?.name || '희귀 산호 꽃잎';
      } else if (slot.flowerId) {
        const fl = AQUA_MOTHER_FLOWERS.find((x) => x.id === slot.flowerId);
        lbl = slot.stage === 1 ? (fl?.budName || '꽃봉오리') : (fl?.name || '산호꽃');
      }
      out.push({ mesh: m, x: slot.x, y: 0.75, z: slot.z, label: lbl, kind: 'flower_garden_slot', extra: slot, range: 2.3 });
    }
    return out;
  }

  return {
    mountNavAndGardenDOM,
    rebuildGardenAndTerrace,
    findActiveQuestTarget,
    startAutoWalkTo,
    cancelAutoWalk,
    interactGardenSlot,
    trigger3DHarvestVFX,
    tickFarmGardenAndNav,
    getGardenInteractables,
    isAutoWalking: () => autoNav.active
  };
}
