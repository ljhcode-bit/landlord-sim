// 쁘띠 플래닛(Petit Planet) — 리얼 대자연 오픈필드 · 계단식 흙 절벽 · 다층 거목 · 물 고인 3D 밭고랑 · 4대 DNA 세계수 메쉬 팩토리
import * as THREE from 'three';
import { instantiateGLB, applyVolumetricGradientAO } from './petit-glb-loader.js';
import { buildPetitPlanetStylizedAvatar } from './petit-tools-avatar.js';
import { computeWorldTreeProfile } from './petit-catalog.js';
import {
  getGrassTexture,
  getCloverGrassTexture,
  getFoliageTexture,
  getWallStuccoTexture,
  getRoofShingleTexture,
  getWoodPlankTexture,
  getCliffStrataTexture,
  getWaterCausticsTexture,
  getPastelCobbleTexture,
  getDirtTrailTexture,
  getSoftShadowTexture,
  getStardustGlowTexture,
  getCheckerTileTexture
} from './petit-textures.js';

// 5배 이상 확장된 드넓은 대초원 오픈필드 그리드 (24 × 24 타일, 약 66m × 66m)
export const GRID_N = 24;
export const TILE_SIZE = 2.75;
export const ELEV_STEP = 1.15;

const shadowPlaneGeo = new THREE.PlaneGeometry(1, 1);
let cachedShadowMat = null;
export function addContactShadow(parent, sx = 2.2, sz = 2.2, y = 0.02) {
  if (!cachedShadowMat) {
    cachedShadowMat = new THREE.MeshBasicMaterial({
      map: getSoftShadowTexture(),
      transparent: true,
      opacity: 0.90,
      depthWrite: false
    });
  }
  const m = new THREE.Mesh(shadowPlaneGeo, cachedShadowMat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  m.scale.set(sx, sz, 1);
  m.renderOrder = 1;
  parent.add(m);
  return m;
}

const matCache = new Map();
export function toonMat(hex, rough = 0.68, metal = 0.04, emissive = 0x000000, emissiveIntensity = 0, opacity = 1) {
  const key = `${hex}_${rough}_${metal}_${emissive}_${emissiveIntensity}_${opacity}`;
  if (!matCache.has(key)) {
    const m = new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      roughness: rough,
      metalness: metal,
      emissive: new THREE.Color(emissive),
      emissiveIntensity,
      transparent: opacity < 1,
      opacity
    });
    if (opacity >= 1 && emissiveIntensity < 0.25) {
      applyVolumetricGradientAO(m, {
        minY: 0.0,
        maxY: 4.2,
        shadowHex: '#13321D',
        topHex: '#FFF8E8',
        aoStrength: 0.42,
        topBoost: 0.14
      });
    }
    matCache.set(key, m);
  }
  return matCache.get(key);
}

const sphereGeo = new THREE.SphereGeometry(0.5, 18, 14);
const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const coneGeo = new THREE.ConeGeometry(0.5, 1, 16);
const octGeo = new THREE.OctahedronGeometry(0.48, 0);
const dodecaGeo = new THREE.DodecahedronGeometry(0.5, 1);
const torusGeo = new THREE.TorusGeometry(0.5, 0.12, 12, 24);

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

export function gridToWorld(gx, gz) {
  const half = (GRID_N - 1) * 0.5;
  return {
    x: (gx - half) * TILE_SIZE,
    z: (gz - half) * TILE_SIZE
  };
}

export function worldToGrid(wx, wz) {
  const half = (GRID_N - 1) * 0.5;
  const gx = Math.round(wx / TILE_SIZE + half);
  const gz = Math.round(wz / TILE_SIZE + half);
  if (gx < 0 || gx >= GRID_N || gz < 0 || gz >= GRID_N) return null;
  return { gx, gz };
}

// 드넓은 66m 오픈필드에 맞춘 완만한 행성 지평선 곡률
export function getCurvedDomeOffset(wx, wz) {
  const r2 = wx * wx + wz * wz;
  return -0.00085 * r2;
}

// ==================== 희귀 광물 유니크 변이 재질 적용기 (STEP 6) ====================
export function applyUniqueEditionMutation(rootGroup, editionId) {
  if (!rootGroup || !editionId) return rootGroup;

  if (editionId === 'crystal_prism') {
    const crystalRoofMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#7DD3FC'),
      emissive: new THREE.Color('#0284C7'),
      emissiveIntensity: 0.18,
      roughness: 0.05,
      metalness: 0.08,
      transmission: 0.90,
      ior: 1.48,
      thickness: 0.65,
      clearcoat: 1.0,
      envMapIntensity: 1.65,
      transparent: true,
      opacity: 0.90
    });
    const prismFrameMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E0F2FE'),
      roughness: 0.24,
      metalness: 0.52
    });
    rootGroup.traverse((n) => {
      if (!n.isMesh) return;
      const box = new THREE.Box3().setFromObject(n);
      if (box.max.y > 1.8 || n.geometry?.type === 'ConeGeometry') {
        n.material = crystalRoofMat;
      } else {
        n.material = prismFrameMat;
      }
    });
  } else if (editionId === 'moon_starsea') {
    const auroraMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#818CF8'),
      emissive: new THREE.Color('#4338CA'),
      emissiveIntensity: 0.24,
      roughness: 0.14,
      metalness: 0.18,
      clearcoat: 1.0,
      iridescence: 1.0,
      iridescenceIOR: 1.35,
      envMapIntensity: 1.55
    });
    rootGroup.traverse((n) => {
      if (!n.isMesh) return;
      const box = new THREE.Box3().setFromObject(n);
      if (box.max.y > 1.5) n.material = auroraMat;
    });

    const cnt = 28;
    const posArr = new Float32Array(cnt * 3);
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2;
      const rad = 1.6 + (i % 3) * 0.45;
      posArr[i * 3] = Math.cos(a) * rad;
      posArr[i * 3 + 1] = 0.6 + (i % 5) * 0.58;
      posArr[i * 3 + 2] = Math.sin(a) * rad;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.34,
      map: getStardustGlowTexture(),
      color: 0xC4B5FD,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const aura = new THREE.Points(pGeo, pMat);
    rootGroup.add(aura);
    rootGroup.userData.auraPoints = aura;
  } else if (editionId === 'golden_atelier') {
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F59E0B'),
      emissive: new THREE.Color('#B45309'),
      emissiveIntensity: 0.16,
      roughness: 0.18,
      metalness: 0.84,
      clearcoat: 0.92,
      envMapIntensity: 1.65
    });
    const warmCream = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFFBEB'),
      roughness: 0.45,
      metalness: 0.08
    });
    rootGroup.traverse((n) => {
      if (!n.isMesh) return;
      const box = new THREE.Box3().setFromObject(n);
      if (box.max.y > 1.75) n.material = goldMat;
      else n.material = warmCream;
    });
  }
  return rootGroup;
}

// ==================== STEP 1: 선명한 리얼 대자연 오픈필드 & 계단식 흙 절벽 · 물길 · 폭포 · 나무다리 지형 ====================
export function buildPlanetTerrainMesh(terrainGrid, envColors = {}, seasonCfg = {}) {
  const root = new THREE.Group();
  const floorMeshes = [];
  const waterfallMeshes = [];
  const waveMeshes = [];
  const grassBladeGroups = [];
  const staticColliders = [];

  const baseGroundHex = envColors.groundHex || '#2D7A47';
  const baseCliffHex = envColors.cliffHex || '#6E492D';
  const baseWaterHex = envColors.waterHex || '#228BE6';

  const meadowTex = getCloverGrassTexture(baseGroundHex, 1);
  const hillGrassTex = getGrassTexture('#256D3E', 1);
  const cliffTex = getCliffStrataTexture(baseCliffHex, baseGroundHex);
  const sandTex = getDirtTrailTexture(1);
  const stonePathTex = getPastelCobbleTexture(1);
  const woodDeckTex = getWoodPlankTexture('#8C5832', '#523018', 1, 1);

  const meadowMat = new THREE.MeshStandardMaterial({
    map: meadowTex,
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.84,
    metalness: 0.02
  });
  const hillTopMat = new THREE.MeshStandardMaterial({
    map: hillGrassTex,
    color: new THREE.Color('#F2FBE8'),
    roughness: 0.82,
    metalness: 0.02
  });
  const cliffSideMat = new THREE.MeshStandardMaterial({
    map: cliffTex,
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.88,
    metalness: 0.02
  });
  const sandBeachMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#DFC496'),
    map: sandTex,
    roughness: 0.88,
    metalness: 0.01
  });

  const waterMat = new THREE.MeshPhysicalMaterial({
    map: getWaterCausticsTexture(baseWaterHex),
    color: new THREE.Color(baseWaterHex),
    roughness: 0.06,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 0.95,
    envMapIntensity: 1.60,
    transparent: true,
    opacity: 0.90
  });

  const waterfallMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#68C5FF'),
    emissive: new THREE.Color('#1D7ED6'),
    emissiveIntensity: 0.22,
    roughness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88
  });

  const stoneDecalMat = new THREE.MeshStandardMaterial({ map: stonePathTex, roughness: 0.82 });
  const dirtDecalMat = new THREE.MeshStandardMaterial({ map: sandTex, color: new THREE.Color('#B88E63'), roughness: 0.88 });
  const deckDecalMat = new THREE.MeshStandardMaterial({ map: woodDeckTex, roughness: 0.72 });
  const flowerDecalMat = new THREE.MeshStandardMaterial({ map: meadowTex, color: new THREE.Color('#6EE787'), roughness: 0.80 });
  const grassTuftMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#3BA352'), roughness: 0.68, side: THREE.DoubleSide });
  const wildFlowerDotYellow = new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.45 });
  const wildFlowerDotWhite = new THREE.MeshStandardMaterial({ color: '#FFFBEB', roughness: 0.45 });

  const tileBaseH = 3.2;

  for (let gz = 0; gz < GRID_N; gz++) {
    for (let gx = 0; gx < GRID_N; gx++) {
      const cell = terrainGrid[gz]?.[gx] || { h: 0, water: false, waterfall: false, decal: null };
      const wp = gridToWorld(gx, gz);
      const domeY = getCurvedDomeOffset(wp.x, wp.z);
      const elev = (cell.water ? -0.26 : cell.h * ELEV_STEP) + domeY;

      if (cell.water) {
        // 바닥 모래 자갈층 + 반투명 코발트 수면
        const bed = new THREE.Mesh(boxGeo, sandBeachMat);
        bed.scale.set(TILE_SIZE * 1.01, 1.8, TILE_SIZE * 1.01);
        bed.position.set(wp.x, domeY - 1.35, wp.z);
        bed.receiveShadow = true;
        root.add(bed);

        const wm = new THREE.Mesh(boxGeo, waterMat);
        wm.scale.set(TILE_SIZE * 1.005, 0.36, TILE_SIZE * 1.005);
        wm.position.set(wp.x, domeY - 0.32, wp.z);
        wm.receiveShadow = true;
        wm.userData = { gx, gz, isWater: true };
        root.add(wm);
        floorMeshes.push(wm);

        // 만약 물길 위에 나무 다리(wood_bridge)가 놓여 있다면 입체 아치형 원목 다리 생성 & 통행 허용!
        if (cell.decal === 'wood_bridge') {
          const bridgeGrp = buildTimberBridgeMesh(TILE_SIZE);
          bridgeGrp.position.set(wp.x, domeY + 0.06, wp.z);
          root.add(bridgeGrp);
        } else if (gz < 20) {
          // 내륙 시냇물/연못(다리 없는 곳)은 깊은 물 빠짐 방지 콜라이더 등록 (해변 얕은 물가 gz>=20 제외)
          staticColliders.push({ x: wp.x, z: wp.z, r: TILE_SIZE * 0.44, kind: 'water' });
        }
        continue;
      }

      const isBeachSand = gz >= 19 && cell.h === 0 && !cell.decal;
      const topMat = isBeachSand ? sandBeachMat : (cell.h >= 1 ? hillTopMat : meadowMat);
      const totalH = tileBaseH + Math.max(0, cell.h * ELEV_STEP);

      // 갈색 흙 단면이 노출된 두툼한 계단식 절벽 본체 + 상단 초록 잔디 덮개!
      const cliffBody = new THREE.Mesh(
        boxGeo,
        [cliffSideMat, cliffSideMat, topMat, cliffSideMat, cliffSideMat, cliffSideMat]
      );
      cliffBody.scale.set(TILE_SIZE * 1.004, totalH, TILE_SIZE * 1.004);
      cliffBody.position.set(wp.x, elev - totalH * 0.5, wp.z);
      cliffBody.castShadow = cell.h > 0;
      cliffBody.receiveShadow = true;
      cliffBody.userData = { gx, gz, elev };
      root.add(cliffBody);
      floorMeshes.push(cliffBody);

      // 절벽 상단 초록 잔디 처마 테두리 (리얼한 잔디 덮개 입체감!)
      if (cell.h >= 1) {
        const grassLip = new THREE.Mesh(boxGeo, topMat);
        grassLip.scale.set(TILE_SIZE * 1.045, 0.16, TILE_SIZE * 1.045);
        grassLip.position.set(wp.x, elev - 0.07, wp.z);
        grassLip.castShadow = true;
        grassLip.receiveShadow = true;
        root.add(grassLip);
      }

      // 산책로 / 바닥 타일 데칼 (돌길 · 흙길 · 나무데크 · 들꽃길 · 다리)
      if (cell.decal) {
        if (cell.decal === 'wood_bridge') {
          const bMesh = buildTimberBridgeMesh(TILE_SIZE);
          bMesh.position.set(wp.x, elev + 0.04, wp.z);
          root.add(bMesh);
        } else {
          const dMat = cell.decal === 'stone_path'
            ? stoneDecalMat
            : cell.decal === 'dirt_path'
              ? dirtDecalMat
              : cell.decal === 'wood_deck'
                ? deckDecalMat
                : flowerDecalMat;
          const plate = new THREE.Mesh(boxGeo, dMat);
          plate.scale.set(TILE_SIZE * 0.92, 0.06, TILE_SIZE * 0.92);
          plate.position.set(wp.x, elev + 0.025, wp.z);
          plate.receiveShadow = true;
          root.add(plate);

          if (cell.decal === 'flower_path') {
            for (let f = 0; f < 4; f++) {
              const fx = wp.x + ((f % 2) - 0.5) * 1.2;
              const fz = wp.z + (Math.floor(f / 2) - 0.5) * 1.2;
              addPart(root, sphereGeo, f % 2 === 0 ? wildFlowerDotYellow : wildFlowerDotWhite, fx, elev + 0.10, fz, 0, 0, 0, 0.14, 0.10, 0.14);
            }
          }
        }
      } else if (!isBeachSand && ((gx * 7 + gz * 13) % 3 === 0)) {
        // 드넓은 초원 위 바람에 흔들리는 입체 3D 풀잎 클러스터!
        const tuft = new THREE.Group();
        const ox = (((gx * 31 + gz * 17) % 10) - 5) * 0.16;
        const oz = (((gx * 19 + gz * 29) % 10) - 5) * 0.16;
        tuft.position.set(wp.x + ox, elev, wp.z + oz);
        for (let b = 0; b < 3; b++) {
          const blade = new THREE.Mesh(coneGeo, grassTuftMat);
          blade.position.set((b - 1) * 0.11, 0.16, (b % 2) * 0.06);
          blade.rotation.set(0.12, b * 0.9, (b - 1) * 0.24);
          blade.scale.set(0.09, 0.34 + (b % 2) * 0.08, 0.04);
          tuft.add(blade);
        }
        root.add(tuft);
        grassBladeGroups.push({ mesh: tuft, phase: gx * 0.7 + gz * 1.1 });
      }

      // 언덕 절벽 경계 입체 폭포(Waterfall) 렌더링 (3D 물줄기 + 하단 하얀 물보라 거품!)
      if (cell.waterfall && cell.h >= 1) {
        const dirs = [
          { dx: 0, dz: 1, rotY: 0 },
          { dx: 0, dz: -1, rotY: Math.PI },
          { dx: 1, dz: 0, rotY: Math.PI / 2 },
          { dx: -1, dz: 0, rotY: -Math.PI / 2 }
        ];
        let chosen = dirs[0];
        for (const d of dirs) {
          const nCell = terrainGrid[gz + d.dz]?.[gx + d.dx];
          if (!nCell || nCell.water || nCell.h < cell.h) {
            chosen = d;
            break;
          }
        }
        const dropH = cell.h * ELEV_STEP + 0.35;
        const wfGrp = new THREE.Group();
        wfGrp.position.set(
          wp.x + chosen.dx * (TILE_SIZE * 0.52),
          elev - dropH * 0.48,
          wp.z + chosen.dz * (TILE_SIZE * 0.52)
        );
        wfGrp.rotation.y = chosen.rotY;

        const stream = new THREE.Mesh(boxGeo, waterfallMat);
        stream.scale.set(TILE_SIZE * 0.74, dropH, 0.24);
        wfGrp.add(stream);
        waterfallMeshes.push(stream);

        // 상·하단 하얀 물보라 거품 클러스터
        const foamMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#BAE6FD', emissiveIntensity: 0.25, roughness: 0.3 });
        for (let k = -2; k <= 2; k++) {
          addPart(wfGrp, sphereGeo, foamMat, k * 0.36, -dropH * 0.48, 0.16, 0, 0, 0, 0.42, 0.28, 0.38);
          addPart(wfGrp, sphereGeo, foamMat, k * 0.32, dropH * 0.48, 0.06, 0, 0, 0, 0.30, 0.20, 0.26);
        }
        root.add(wfGrp);
      }
    }
  }

  // 외곽 수평선까지 시원하게 이어지는 깊은 코발트 대양 링 & 파도 거품
  const oceanGeo = new THREE.RingGeometry(GRID_N * TILE_SIZE * 0.52, 240, 64);
  const oceanMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1971C2'),
    roughness: 0.08,
    metalness: 0.08,
    clearcoat: 1.0,
    envMapIntensity: 1.5,
    transparent: true,
    opacity: 0.94
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.y = -1.65;
  root.add(oceanMesh);

  for (let i = 0; i < 3; i++) {
    const waveRing = new THREE.Mesh(
      new THREE.RingGeometry(33 + i * 5.5, 33.45 + i * 5.5, 56),
      new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.42 - i * 0.1, side: THREE.DoubleSide })
    );
    waveRing.rotation.x = -Math.PI / 2;
    waveRing.position.y = -1.55;
    root.add(waveRing);
    waveMeshes.push({ mesh: waveRing, baseScale: 1, baseY: -1.55, phase: i * 1.4 });
  }

  return {
    root,
    floorMeshes,
    waterfallMeshes,
    waveMeshes,
    grassBladeGroups,
    staticColliders,
    buildingMeshes: []
  };
}

function buildTimberBridgeMesh(span = 2.75) {
  const g = new THREE.Group();
  const woodMain = toonMat('#8C5832', 0.65);
  const woodDark = toonMat('#543219', 0.72);
  for (let i = -3; i <= 3; i++) {
    const archY = Math.cos((i / 3.5) * 1.1) * 0.14;
    addPart(g, boxGeo, woodMain, 0, archY, i * (span / 7.2), 0, 0, 0, span * 0.82, 0.08, span / 8.2);
  }
  for (const side of [-1, 1]) {
    const rx = side * (span * 0.38);
    addPart(g, cylGeo, woodDark, rx, 0.34, -span * 0.36, 0, 0, 0, 0.11, 0.56, 0.11);
    addPart(g, cylGeo, woodDark, rx, 0.42, 0, 0, 0, 0, 0.11, 0.58, 0.11);
    addPart(g, cylGeo, woodDark, rx, 0.34, span * 0.36, 0, 0, 0, 0.11, 0.56, 0.11);
    addPart(g, boxGeo, woodMain, rx, 0.62, 0, 0, 0, 0, 0.07, 0.07, span * 0.86);
  }
  return g;
}

// ==================== STEP 2.1: 겹겹이 층진 풍성한 리얼 대자연 거목 (Lush Layered Foliage Tree) ====================
export function buildLushGiantTreeMesh(treeId, variant = 'oak', seasonCfg = {}) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'tree_spot', treeId, variant };
  addContactShadow(g, 4.2, 4.2, 0.025);

  if (variant === 'flower_bush') {
    const bushMat1 = toonMat('#246B3A', 0.72);
    const bushMat2 = toonMat('#3CA354', 0.68);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const r = i === 0 ? 0 : 0.42;
      addPart(g, dodecaGeo, i % 2 === 0 ? bushMat1 : bushMat2, Math.cos(a) * r, 0.34 + (i === 0 ? 0.14 : 0), Math.sin(a) * r, 0.2 * i, a, 0, 0.72, 0.56, 0.72);
    }
    const flCols = ['#FACC15', '#FFFFFF', '#FB7185'];
    const fruitMeshes = [];
    for (let f = 0; f < 8; f++) {
      const a = (f / 8) * Math.PI * 2 + 0.3;
      const fm = addPart(g, sphereGeo, toonMat(flCols[f % 3], 0.4), Math.cos(a) * 0.55, 0.56 + (f % 2) * 0.1, Math.sin(a) * 0.55, 0, 0, 0, 0.16, 0.12, 0.16);
      fruitMeshes.push(fm);
    }
    g.userData.fruitMeshes = fruitMeshes;
    return g;
  }

  // 1) 아래로 갈수록 굵어지는 진갈색 나무 기둥 + 뻗어 나온 굵은 뿌리 + 상단 주 가지
  const barkHex = variant === 'sakura' ? '#6D4C41' : '#4A2F1B';
  const barkHiHex = variant === 'sakura' ? '#8D6E63' : '#634128';
  const barkMat = toonMat(barkHex, 0.86);
  const barkHiMat = toonMat(barkHiHex, 0.82);

  // 5방향 버트레스 뿌리(Buttress Roots)
  for (let r = 0; r < 5; r++) {
    const a = (r / 5) * Math.PI * 2 + 0.25;
    addPart(g, coneGeo, barkMat, Math.cos(a) * 0.48, 0.28, Math.sin(a) * 0.48, Math.sin(a) * 0.52, 0, -Math.cos(a) * 0.52, 0.42, 0.82, 0.36);
  }
  // 테이퍼드 메인 줄기 (하단 굵음 -> 상단 슬림)
  const lowerTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.56, 1.55, 14), barkMat);
  lowerTrunk.position.y = 0.78;
  lowerTrunk.castShadow = true;
  lowerTrunk.receiveShadow = true;
  g.add(lowerTrunk);

  const upperTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.37, 1.35, 12), barkHiMat);
  upperTrunk.position.set(0.04, 2.05, -0.02);
  upperTrunk.rotation.z = -0.05;
  upperTrunk.castShadow = true;
  upperTrunk.receiveShadow = true;
  g.add(upperTrunk);

  // 굵은 사방 뻗음 가지 4개
  for (let b = 0; b < 4; b++) {
    const a = (b / 4) * Math.PI * 2 + 0.4;
    addPart(g, cylGeo, barkMat, Math.cos(a) * 0.58, 2.38, Math.sin(a) * 0.58, Math.sin(a) * 0.68, 0, -Math.cos(a) * 0.68, 0.20, 1.15, 0.20);
  }

  // 2) 수십 개의 잎사귀 클러스터가 비늘처럼 4층(하단 짙은 그늘 ➔ 상단 햇빛 명부)으로 겹겹이 쌓인 풍성한 거목 수관!
  let cDeep, cMid, cBright, cCrown;
  if (variant === 'sakura') {
    cDeep = '#AD426C';
    cMid = '#E06B96';
    cBright = '#F79AC0';
    cCrown = '#FFD6E7';
  } else if (seasonCfg?.id === 'autumn') {
    cDeep = '#7C2D12';
    cMid = '#C2410C';
    cBright = '#EA580C';
    cCrown = '#FBBF24';
  } else {
    cDeep = '#133B20';   // 깊은 하단 그늘 수관
    cMid = '#1E5B32';    // 중하단 포레스트 그린
    cBright = '#2D7E46'; // 중상단 생생한 초록
    cCrown = '#58BC58';  // 태양광을 직접 받는 최상단 연초록 명부!
  }

  const mDeep = new THREE.MeshStandardMaterial({ map: getFoliageTexture(cDeep, cMid, '#0B2413'), roughness: 0.78 });
  const mMid = new THREE.MeshStandardMaterial({ map: getFoliageTexture(cMid, cBright, cDeep), roughness: 0.74 });
  const mBright = new THREE.MeshStandardMaterial({ map: getFoliageTexture(cBright, cCrown, cMid), roughness: 0.70 });
  const mCrown = new THREE.MeshStandardMaterial({ map: getFoliageTexture(cCrown, '#9EF07A', cBright), roughness: 0.66 });

  const tiers = [
    { y: 2.35, count: 9, radius: 1.48, sx: 1.24, sy: 0.78, mat: mDeep },
    { y: 2.92, count: 8, radius: 1.26, sx: 1.18, sy: 0.80, mat: mMid },
    { y: 3.48, count: 7, radius: 0.94, sx: 1.12, sy: 0.78, mat: mBright },
    { y: 3.98, count: 5, radius: 0.52, sx: 1.02, sy: 0.74, mat: mCrown }
  ];

  tiers.forEach((tier, tIdx) => {
    for (let i = 0; i < tier.count; i++) {
      const a = (i / tier.count) * Math.PI * 2 + tIdx * 0.45;
      const jitter = ((i * 13 + tIdx * 7) % 5) * 0.05;
      const px = Math.cos(a) * (tier.radius + jitter);
      const pz = Math.sin(a) * (tier.radius + jitter);
      const py = tier.y + ((i % 2) * 0.10);
      addPart(
        g,
        dodecaGeo,
        tier.mat,
        px,
        py,
        pz,
        0.18 * Math.sin(a),
        a,
        -0.18 * Math.cos(a),
        tier.sx,
        tier.sy,
        tier.sx * 0.96
      );
    }
  });
  // 최상단 정수리 풍성한 햇살 크라운 캡
  addPart(g, dodecaGeo, mCrown, 0, 4.35, 0, 0.1, 0.4, 0, 1.22, 0.84, 1.22);

  // 3) 도토리 / 산딸기 / 열매 디테일 (벌목 시 튀어나옴!)
  const fruitMeshes = [];
  const isFruitTree = variant === 'fruit';
  const fruitBodyMat = toonMat(isFruitTree ? '#DC2626' : '#854D27', 0.42);
  const acornCapMat = toonMat('#432411', 0.75);

  for (let f = 0; f < 4; f++) {
    const a = (f / 4) * Math.PI * 2 + 0.65;
    const fg = new THREE.Group();
    fg.position.set(Math.cos(a) * 1.45, 2.22 + (f % 2) * 0.28, Math.sin(a) * 1.45);
    addPart(fg, sphereGeo, fruitBodyMat, 0, 0, 0, 0, 0, 0, 0.26, 0.30, 0.26);
    if (!isFruitTree && variant !== 'sakura') {
      addPart(fg, sphereGeo, acornCapMat, 0, 0.11, 0, 0, 0, 0, 0.29, 0.14, 0.29);
    }
    g.add(fg);
    fruitMeshes.push(fg);
  }
  g.userData.fruitMeshes = fruitMeshes;
  return g;
}

// ==================== STEP 3: 투입 재료 DNA 비율에 따라 실시간 변이하는 『나만의 커스텀 소원의 씨앗 (세계수)』 ====================
export function buildCustomWorldTreeMesh(worldTreeState) {
  const profile = computeWorldTreeProfile(worldTreeState);
  const lv = profile.level;
  const g = new THREE.Group();
  g.userData = { interactKind: 'wish_seed', profile };

  // 중앙 원형 자연석 소원 화단 기단 (항상 존재)
  addContactShadow(g, lv >= 3 ? 7.2 : 4.2, lv >= 3 ? 7.2 : 4.2, 0.025);
  const stoneMat = toonMat('#78716C', 0.82);
  const mossStoneMat = toonMat('#3F6248', 0.80);
  const richSoilMat = toonMat('#3E2616', 0.90);

  const ringRadius = lv >= 4 ? 2.35 : 1.75;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    addPart(
      g,
      dodecaGeo,
      i % 3 === 0 ? mossStoneMat : stoneMat,
      Math.cos(a) * ringRadius,
      0.22,
      Math.sin(a) * ringRadius,
      0.1 * i,
      a,
      0,
      0.62,
      0.44,
      0.56
    );
  }
  addPart(g, cylGeo, richSoilMat, 0, 0.14, 0, 0, 0, 0, ringRadius * 1.92, 0.28, ringRadius * 1.92);

  // Lv.0: 아직 씨앗을 심기 전인 『빈 소원 화단』 (초기 시작 상태!)
  if (lv <= 0) {
    // 중앙 작은 씨앗 구덩이 & 소원 표지판
    addPart(g, torusGeo, toonMat('#29180D', 0.92), 0, 0.29, 0, Math.PI / 2, 0, 0, 0.56, 0.56, 0.22);
    const signPost = new THREE.Group();
    signPost.position.set(1.15, 0.25, 0.95);
    signPost.rotation.y = -0.35;
    addPart(signPost, cylGeo, toonMat('#6E4726', 0.75), 0, 0.38, 0, 0, 0, 0, 0.10, 0.76, 0.10);
    addPart(signPost, boxGeo, toonMat('#E7D4B5', 0.65), 0, 0.68, 0.04, -0.1, 0, 0, 0.62, 0.36, 0.07);
    g.add(signPost);
    return g;
  }

  // Lv.1 ~ Lv.5: 투입된 DNA 비율에 따른 하이브리드 줄기·잎·오라·특수 구조물 생성!
  const pSpec = profile.primarySpec;
  const sSpec = profile.secondarySpec;
  const scale = profile.stageMeta.scale; // 0.75 -> 1.35 -> 2.15 -> 3.05 -> 4.10

  const isMineralDom = profile.primaryKey === 'mineral';
  const isSeaDom = profile.primaryKey === 'sea';

  const trunkMat = isMineralDom
    ? new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(pSpec.trunkHex),
        emissive: new THREE.Color('#312E81'),
        emissiveIntensity: 0.22,
        roughness: 0.16,
        metalness: 0.25,
        clearcoat: 1.0,
        iridescence: 0.85
      })
    : isSeaDom
      ? new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(pSpec.trunkHex),
          emissive: new THREE.Color('#0E7490'),
          emissiveIntensity: 0.18,
          roughness: 0.18,
          clearcoat: 0.92
        })
      : toonMat(pSpec.trunkHex, 0.78);

  const makeCanopyMat = (hex, hiHex) => {
    if (profile.hasMineralFeature && hex === pSpec.leafBaseHex) {
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(hex),
        emissive: new THREE.Color(hiHex),
        emissiveIntensity: 0.20,
        roughness: 0.06,
        metalness: 0.10,
        transmission: 0.88,
        ior: 1.46,
        thickness: 0.6,
        iridescence: 1.0,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.90
      });
    }
    if (profile.hasSeaFeature && hex === pSpec.leafBaseHex) {
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(hex),
        emissive: new THREE.Color('#06B6D4'),
        emissiveIntensity: 0.18,
        roughness: 0.12,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.86
      });
    }
    return new THREE.MeshStandardMaterial({
      map: getFoliageTexture(hex, hiHex, '#12351E'),
      roughness: 0.68
    });
  };

  const leafPrimaryMat = makeCanopyMat(pSpec.leafBaseHex, pSpec.leafHiHex);
  const leafSecondaryMat = sSpec ? makeCanopyMat(sSpec.leafBaseHex, sSpec.leafHiHex) : makeCanopyMat(pSpec.leafHiHex, '#FFFFFF');

  const treeCore = new THREE.Group();
  treeCore.position.y = 0.24;
  g.add(treeCore);

  if (lv === 1) {
    // Lv.1 소원의 새싹: 빛나는 황금 씨앗 코어 + 싱그러운 쌍떡잎 줄기
    const seedBulb = addPart(treeCore, sphereGeo, new THREE.MeshStandardMaterial({ color: '#FDE047', emissive: '#EAB308', emissiveIntensity: 0.45, roughness: 0.25 }), 0, 0.18, 0, 0, 0, 0, 0.42, 0.36, 0.42);
    addPart(treeCore, cylGeo, toonMat('#3EA346', 0.55), 0, 0.52, 0, 0, 0, 0.06, 0.10, 0.65, 0.10);
    addPart(treeCore, sphereGeo, leafPrimaryMat, -0.24, 0.84, 0, 0, 0, 0.45, 0.46, 0.16, 0.28);
    addPart(treeCore, sphereGeo, leafSecondaryMat, 0.24, 0.88, 0, 0, 0, -0.45, 0.46, 0.16, 0.28);
    g.userData.seedBulb = seedBulb;
    return g;
  }

  // Lv.2 ~ Lv.5 본격 세계수 기둥 & 다층 수관 생성
  const trunkH = 1.15 * scale;
  const trunkBotR = 0.22 * scale;
  const trunkTopR = 0.13 * scale;

  for (let r = 0; r < 6; r++) {
    const a = (r / 6) * Math.PI * 2;
    addPart(
      treeCore,
      coneGeo,
      trunkMat,
      Math.cos(a) * trunkBotR * 1.15,
      0.22 * scale,
      Math.sin(a) * trunkBotR * 1.15,
      Math.sin(a) * 0.55,
      0,
      -Math.cos(a) * 0.55,
      trunkBotR * 0.95,
      0.62 * scale,
      trunkBotR * 0.85
    );
  }

  const mainTrunk = new THREE.Mesh(new THREE.CylinderGeometry(trunkTopR, trunkBotR, trunkH, 16), trunkMat);
  mainTrunk.position.y = trunkH * 0.5;
  mainTrunk.castShadow = true;
  mainTrunk.receiveShadow = true;
  treeCore.add(mainTrunk);

  // 상단 웅장한 가지 5갈래
  for (let b = 0; b < 5; b++) {
    const a = (b / 5) * Math.PI * 2 + 0.3;
    addPart(
      treeCore,
      cylGeo,
      trunkMat,
      Math.cos(a) * (0.28 * scale),
      trunkH * 0.88,
      Math.sin(a) * (0.28 * scale),
      Math.sin(a) * 0.65,
      0,
      -Math.cos(a) * 0.65,
      0.11 * scale,
      0.56 * scale,
      0.11 * scale
    );
  }

  // 다층 잎사귀/보석/벚꽃 수관 (DNA에 따라 도데카헤드론 vs 팔면체 보석 결정 자동 전환!)
  const leafGeo = isMineralDom ? octGeo : dodecaGeo;
  const tierDefs = [
    { y: trunkH * 0.86, cnt: 9, rad: 0.62 * scale, sz: 0.52 * scale },
    { y: trunkH * 1.06, cnt: 8, rad: 0.50 * scale, sz: 0.48 * scale },
    { y: trunkH * 1.24, cnt: 6, rad: 0.32 * scale, sz: 0.44 * scale }
  ];
  tierDefs.forEach((td, tIdx) => {
    for (let i = 0; i < td.cnt; i++) {
      const a = (i / td.cnt) * Math.PI * 2 + tIdx * 0.5;
      const useSec = sSpec && (i + tIdx) % 3 === 0;
      addPart(
        treeCore,
        leafGeo,
        useSec ? leafSecondaryMat : leafPrimaryMat,
        Math.cos(a) * td.rad,
        td.y,
        Math.sin(a) * td.rad,
        0.2 * i,
        a,
        0.15,
        td.sz * 1.15,
        td.sz * 0.82,
        td.sz * 1.15
      );
    }
  });
  addPart(treeCore, leafGeo, leafSecondaryMat, 0, trunkH * 1.38, 0, 0.1, 0.3, 0, 0.58 * scale, 0.44 * scale, 0.58 * scale);

  // ① [🌲 숲/목재 DNA 발현] 나뭇가지에 매달린 흔들리는 원목 그네 & 귀여운 나무 새집!
  if (profile.hasForestFeature && lv >= 3) {
    const swingBranchX = 0.56 * scale;
    const branchY = trunkH * 0.80;
    addPart(treeCore, cylGeo, trunkMat, swingBranchX * 0.55, branchY, 0, 0, 0, -Math.PI / 2 + 0.12, 0.09 * scale, swingBranchX * 1.1, 0.09 * scale);

    const swingPivot = new THREE.Group();
    swingPivot.position.set(swingBranchX * 0.88, branchY, 0);
    const ropeLen = Math.max(0.9, branchY - 0.55);
    const ropeMat = toonMat('#D6B88A', 0.8);
    addPart(swingPivot, cylGeo, ropeMat, 0, -ropeLen * 0.5, -0.22, 0, 0, 0, 0.028, ropeLen, 0.028);
    addPart(swingPivot, cylGeo, ropeMat, 0, -ropeLen * 0.5, 0.22, 0, 0, 0, 0.028, ropeLen, 0.028);
    addPart(swingPivot, boxGeo, toonMat('#8C5832', 0.6), 0, -ropeLen, 0, 0, 0, 0, 0.32, 0.06, 0.62);
    treeCore.add(swingPivot);
    g.userData.swingPivot = swingPivot;

    // 반대편 가지에 귀여운 빨간 지붕 새집
    const bh = new THREE.Group();
    bh.position.set(-0.46 * scale, trunkH * 0.78, 0.25 * scale);
    addPart(bh, boxGeo, toonMat('#F5EFE6', 0.65), 0, 0, 0, 0, 0, 0, 0.34, 0.36, 0.32);
    addPart(bh, coneGeo, toonMat('#B94A3E', 0.55), 0, 0.28, 0, 0, Math.PI / 4, 0, 0.48, 0.24, 0.48);
    addPart(bh, cylGeo, toonMat('#29180E', 0.8), 0, 0.02, 0.165, Math.PI / 2, 0, 0, 0.11, 0.02, 0.11);
    treeCore.add(bh);
  }

  // ② [🐟 바다/어류 DNA 발현] 수관 주위를 우아하게 유영하는 3D 빛의 물고기 & 물방울 오빗!
  if (profile.hasSeaFeature) {
    const fishOrbit = new THREE.Group();
    fishOrbit.position.y = trunkH * 0.82;
    const fishCount = lv >= 4 ? 4 : 2;
    const glowFishMat = new THREE.MeshPhysicalMaterial({
      color: '#38BDF8',
      emissive: '#0284C7',
      emissiveIntensity: 0.65,
      roughness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.92
    });
    for (let f = 0; f < fishCount; f++) {
      const a = (f / fishCount) * Math.PI * 2;
      const r = 0.85 * scale;
      const fg = new THREE.Group();
      fg.position.set(Math.cos(a) * r, (f % 2) * 0.45, Math.sin(a) * r);
      fg.rotation.y = -a;
      const glbF = instantiateGLB('fish', 0.85);
      if (glbF) {
        fg.add(glbF.wrapper);
      } else {
        addPart(fg, sphereGeo, glowFishMat, 0, 0, 0, 0, 0, 0, 0.22, 0.24, 0.52);
        addPart(fg, coneGeo, glowFishMat, 0, 0, -0.32, Math.PI / 2, 0, 0, 0.24, 0.24, 0.08);
      }
      addPart(fg, sphereGeo, glowFishMat, 0, 0.22, 0.28, 0, 0, 0, 0.12, 0.12, 0.12);
      fishOrbit.add(fg);
    }
    treeCore.add(fishOrbit);
    g.userData.fishOrbit = fishOrbit;
  }

  // ③ [🔮 희귀 광물 DNA 발현] 부양 프리즘 보석 코어 & 수직 오로라 빛 기둥!
  if (profile.hasMineralFeature) {
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: '#C084FC',
      emissive: '#7C3AED',
      emissiveIntensity: 0.68,
      roughness: 0.05,
      clearcoat: 1.0,
      iridescence: 1.0
    });
    const floatingCrystal = addPart(treeCore, octGeo, coreMat, 0, trunkH * 1.62, 0, 0, 0, 0, 0.36 * scale, 0.54 * scale, 0.36 * scale);
    g.userData.floatingCrystal = floatingCrystal;

    if (lv >= 3) {
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18 * scale, 0.42 * scale, trunkH * 2.1, 20, 1, true),
        new THREE.MeshBasicMaterial({ color: '#A78BFA', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      beam.position.y = trunkH * 1.05;
      treeCore.add(beam);
    }
  }

  // ④ [🌸 들꽃/작물 DNA 발현] 매달린 따뜻한 덩굴 꽃등 & 초원에 흩날리는 꽃잎 오라!
  if (profile.hasBlossomFeature) {
    const lanternMat = new THREE.MeshStandardMaterial({ color: '#FEF08A', emissive: '#F59E0B', emissiveIntensity: 0.85, roughness: 0.25 });
    for (let l = 0; l < 4; l++) {
      const a = (l / 4) * Math.PI * 2 + 0.8;
      const lx = Math.cos(a) * (0.62 * scale);
      const lz = Math.sin(a) * (0.62 * scale);
      const ly = trunkH * 0.72;
      addPart(treeCore, cylGeo, toonMat('#3F6212', 0.7), lx, ly + 0.22, lz, 0, 0, 0, 0.025, 0.44, 0.025);
      addPart(treeCore, sphereGeo, lanternMat, lx, ly, lz, 0, 0, 0, 0.24, 0.28, 0.24);
    }
  }

  // 상시 별가루/꽃잎/물방울 세계수 오라 파티클 링 (Lv.3+)
  if (lv >= 3) {
    const cnt = 36;
    const posArr = new Float32Array(cnt * 3);
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2;
      const r = (0.75 + (i % 4) * 0.25) * scale;
      posArr[i * 3] = Math.cos(a) * r;
      posArr[i * 3 + 1] = 0.6 + (i % 6) * (0.36 * scale);
      posArr[i * 3 + 2] = Math.sin(a) * r;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.36,
      map: getStardustGlowTexture(),
      color: new THREE.Color(pSpec.auraHex),
      transparent: true,
      opacity: 0.90,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const aura = new THREE.Points(pGeo, pMat);
    treeCore.add(aura);
    g.userData.auraPoints = aura;
  }

  return g;
}

// ==================== STEP 2.2: 물이 고인 리얼 3D 밭고랑 & 민트색 둥근 사각 타겟팅 그리드 프레임 ====================
export function buildCropPlotMesh(plot) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'crop_plot', plotId: plot.id };

  const borderWood = toonMat('#784B2A', 0.74);
  const pegWood = toonMat('#4E2F18', 0.78);
  const dryEarthMat = toonMat('#6E4E34', 0.92);

  // 자연스러운 통나무 테두리 프레임 (2.15m × 2.15m 큼직한 논밭 1칸)
  const S = 2.12;
  addPart(g, boxGeo, borderWood, 0, 0.08, -S * 0.5, 0, 0, 0, S + 0.12, 0.16, 0.12);
  addPart(g, boxGeo, borderWood, 0, 0.08, S * 0.5, 0, 0, 0, S + 0.12, 0.16, 0.12);
  addPart(g, boxGeo, borderWood, -S * 0.5, 0.08, 0, 0, 0, 0, 0.12, 0.16, S);
  addPart(g, boxGeo, borderWood, S * 0.5, 0.08, 0, 0, 0, 0, 0.12, 0.16, S);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPart(g, cylGeo, pegWood, sx * S * 0.5, 0.13, sz * S * 0.5, 0, 0, 0, 0.15, 0.26, 0.15);
    }
  }

  if (plot.tilled === false) {
    // 삽질 전 평평한 자연 흙바닥 & 작은 돌멩이
    addPart(g, boxGeo, dryEarthMat, 0, 0.04, 0, 0, 0, 0, S - 0.08, 0.08, S - 0.08);
    addPart(g, dodecaGeo, toonMat('#8A8178', 0.85), -0.42, 0.10, 0.30, 0, 0.3, 0, 0.18, 0.11, 0.16);
    addPart(g, dodecaGeo, toonMat('#78716C', 0.85), 0.48, 0.09, -0.35, 0, 0.8, 0, 0.15, 0.09, 0.15);
    return g;
  }

  // 삽질 후: 진한 갈색 입체 흙둑(4줄) + 그 사이사이에 푸른 하늘빛이 반사되는 촉촉한 물기 수면 고임!
  const isWet = Boolean(plot.watered);
  const ridgeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(isWet ? '#3B2314' : '#573620'),
    roughness: isWet ? 0.26 : 0.78,
    clearcoat: isWet ? 0.85 : 0.15,
    clearcoatRoughness: 0.18
  });

  // 고랑 바닥에 고인 하늘 반사 수면(Flooded Paddy Water)
  const paddyWaterMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(isWet ? '#2B8BE6' : '#3B7EA8'),
    roughness: 0.04,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    reflectivity: 1.0,
    envMapIntensity: 1.75,
    transparent: true,
    opacity: isWet ? 0.90 : 0.68
  });
  const waterSheet = new THREE.Mesh(boxGeo, paddyWaterMat);
  waterSheet.scale.set(S - 0.12, isWet ? 0.115 : 0.085, S - 0.12);
  waterSheet.position.set(0, isWet ? 0.068 : 0.048, 0);
  waterSheet.receiveShadow = true;
  g.add(waterSheet);

  // 입체적으로 솟아오른 3줄의 둥근 진갈색 밭고랑 흙둑
  const ridgeZList = [-0.62, 0.0, 0.62];
  for (const rz of ridgeZList) {
    const ridge = new THREE.Mesh(cylGeo, ridgeMat);
    ridge.rotation.z = Math.PI / 2;
    ridge.scale.set(0.36, S - 0.16, 0.26);
    ridge.position.set(0, 0.11, rz);
    ridge.castShadow = true;
    ridge.receiveShadow = true;
    g.add(ridge);
  }

  // 파종된 작물 표현 (파릇파릇한 3D 벼 모종 줄기 ➔ 익은 황금 벼 이삭 / 3D 작물!)
  if (!plot.cropId) return g;

  const sproutGreen = toonMat('#38B043', 0.52);
  const brightShoot = toonMat('#65D458', 0.48);
  const goldenGrain = toonMat('#EAB308', 0.38);

  if (plot.stage < 2) {
    // Stage 0~1: 물 고인 밭고랑 위로 파릇파릇하게 솟아난 9포기의 입체 3D 모종 줄기 다발!
    const hMult = plot.stage === 1 || isWet ? 1.35 : 0.95;
    for (const rz of ridgeZList) {
      for (const rx of [-0.58, 0.0, 0.58]) {
        const clump = new THREE.Group();
        clump.position.set(rx, 0.18, rz);
        for (let b = 0; b < 4; b++) {
          const ang = (b / 4) * Math.PI * 2 + rx;
          addPart(
            clump,
            coneGeo,
            b % 2 === 0 ? sproutGreen : brightShoot,
            Math.cos(ang) * 0.04,
            0.16 * hMult,
            Math.sin(ang) * 0.04,
            Math.sin(ang) * 0.24,
            0,
            -Math.cos(ang) * 0.24,
            0.065,
            0.36 * hMult,
            0.045
          );
        }
        g.add(clump);
      }
    }
  } else {
    // Stage 2 (수확 가능 성숙 작물!): 황금 벼는 풍성한 황금 이삭 줄기 다발, 채소·과일은 crop.glb + 입체 열매!
    if (plot.cropId === 'golden_rice') {
      for (const rz of ridgeZList) {
        for (const rx of [-0.58, 0.0, 0.58]) {
          const sheaf = new THREE.Group();
          sheaf.position.set(rx, 0.18, rz);
          for (let b = 0; b < 5; b++) {
            const ang = (b / 5) * Math.PI * 2;
            addPart(sheaf, cylGeo, sproutGreen, Math.cos(ang) * 0.04, 0.26, Math.sin(ang) * 0.04, Math.sin(ang) * 0.20, 0, -Math.cos(ang) * 0.20, 0.035, 0.52, 0.035);
            // 고개 숙인 탐스러운 황금 벼 이삭 알갱이들
            addPart(sheaf, sphereGeo, goldenGrain, Math.cos(ang) * 0.12, 0.52, Math.sin(ang) * 0.12, 0.4, ang, 0, 0.09, 0.22, 0.09);
          }
          g.add(sheaf);
        }
      }
    } else {
      for (const rx of [-0.52, 0.52]) {
        for (const rz of [-0.48, 0.48]) {
          const glbC = instantiateGLB('crop', 0.85);
          if (glbC) {
            glbC.wrapper.position.set(rx, 0.18, rz);
            g.add(glbC.wrapper);
          } else {
            const col = plot.cropId === 'star_berry' ? '#EF4444' : plot.cropId === 'honey_pumpkin' ? '#F59E0B' : '#F97316';
            addPart(g, sphereGeo, toonMat(col, 0.4), rx, 0.34, rz, 0, 0, 0, 0.36, 0.34, 0.36);
            addPart(g, coneGeo, brightShoot, rx, 0.56, rz, 0, 0, 0, 0.24, 0.22, 0.24);
          }
        }
      }
    }
  }
  return g;
}

// 밭 앞 정밀 농사용 민트색 둥근 사각 타겟팅 그리드 프레임
export function buildMintTargetGridFrame(size = 2.28) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  const hs = size * 0.5;
  const r = 0.28;
  shape.moveTo(-hs + r, -hs);
  shape.lineTo(hs - r, -hs);
  shape.quadraticCurveTo(hs, -hs, hs, -hs + r);
  shape.lineTo(hs, hs - r);
  shape.quadraticCurveTo(hs, hs, hs - r, hs);
  shape.lineTo(-hs + r, hs);
  shape.quadraticCurveTo(-hs, hs, -hs, hs - r);
  shape.lineTo(-hs, -hs + r);
  shape.quadraticCurveTo(-hs, -hs, -hs + r, -hs);

  const hole = new THREE.Path();
  const ihs = hs - 0.11;
  const ir = 0.20;
  hole.moveTo(-ihs + ir, -ihs);
  hole.lineTo(ihs - ir, -ihs);
  hole.quadraticCurveTo(ihs, -ihs, ihs, -ihs + ir);
  hole.lineTo(ihs, ihs - ir);
  hole.quadraticCurveTo(ihs, ihs, ihs - ir, ihs);
  hole.lineTo(-ihs + ir, ihs);
  hole.quadraticCurveTo(-ihs, ihs, -ihs, ihs - ir);
  hole.lineTo(-ihs, -ihs + ir);
  hole.quadraticCurveTo(-ihs, -ihs, -ihs + ir, -ihs);
  shape.holes.push(hole);

  const frameGeo = new THREE.ShapeGeometry(shape, 16);
  const frameMat = new THREE.MeshBasicMaterial({
    color: 0x5EEAD4,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(frameGeo, frameMat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.19;
  g.add(mesh);

  const glowFill = new THREE.Mesh(
    new THREE.PlaneGeometry(size * 0.92, size * 0.92),
    new THREE.MeshBasicMaterial({ color: 0x5EEAD4, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
  );
  glowFill.rotation.x = -Math.PI / 2;
  glowFill.position.y = 0.17;
  g.add(glowFill);
  return g;
}

// ==================== STEP 0.3 & STEP 6: 초라한 시작 통나무 오두막 & 4단계 리얼 3D 건축 공정 ====================
export function buildHumbleStarterCabinMesh(editionId = null) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'building', buildingId: 'player_house' };
  addContactShadow(g, 5.2, 4.8, 0.025);

  const stoneBase = toonMat('#6B655E', 0.85);
  const oldLog = new THREE.MeshStandardMaterial({ map: getWoodPlankTexture('#6E472B', '#3E2412', 2, 2), roughness: 0.82 });
  const roofWood = new THREE.MeshStandardMaterial({ map: getRoofShingleTexture('#5C3A24', '#7C5134', '#3A2112'), roughness: 0.80 });
  const mossPatch = toonMat('#36703E', 0.82);
  const warmWin = new THREE.MeshStandardMaterial({ color: '#FEF08A', emissive: '#F59E0B', emissiveIntensity: 0.55, roughness: 0.25 });

  // 돌 기단 & 작은 나무 현관 계단
  addPart(g, boxGeo, stoneBase, 0, 0.22, 0, 0, 0, 0, 3.8, 0.44, 3.4);
  addPart(g, boxGeo, oldLog, 0, 0.16, 1.95, 0, 0, 0, 1.4, 0.30, 0.65);

  // 아담하고 소박한 통나무 벽체
  addPart(g, boxGeo, oldLog, 0, 1.42, 0, 0, 0, 0, 3.4, 2.0, 3.0);
  // 모서리 교차 통나무 기둥 디테일
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPart(g, cylGeo, toonMat('#4E301B', 0.82), sx * 1.72, 1.42, sz * 1.52, 0, 0, 0, 0.26, 2.08, 0.26);
    }
  }

  // 소박한 박공 나무 지붕 + 초록 이끼 패치 + 돌 굴뚝
  const roofL = addPart(g, boxGeo, roofWood, -1.05, 2.82, 0, 0, 0, 0.58, 2.45, 0.18, 3.55);
  const roofR = addPart(g, boxGeo, roofWood, 1.05, 2.82, 0, 0, 0, -0.58, 2.45, 0.18, 3.55);
  roofL.castShadow = true;
  roofR.castShadow = true;
  addPart(g, coneGeo, oldLog, 0, 2.85, 0, Math.PI / 2, 0, 0, 3.3, 3.02, 1.05);
  addPart(g, sphereGeo, mossPatch, -0.85, 2.98, 0.65, 0, 0, 0.55, 0.75, 0.12, 0.65);
  addPart(g, boxGeo, stoneBase, 1.15, 3.15, -0.75, 0, 0, 0, 0.58, 1.45, 0.58);

  // 아치형 나무 문 & 따뜻한 작은 창문 + 현관 랜턴
  addPart(g, boxGeo, toonMat('#422614', 0.78), 0, 1.12, 1.52, 0, 0, 0, 0.92, 1.42, 0.10);
  addPart(g, sphereGeo, toonMat('#EAB308', 0.3, 0.7), 0.30, 1.08, 1.59, 0, 0, 0, 0.09, 0.09, 0.09);
  addPart(g, boxGeo, warmWin, -1.05, 1.48, 1.52, 0, 0, 0, 0.62, 0.62, 0.08);
  addPart(g, boxGeo, warmWin, 1.05, 1.48, 1.52, 0, 0, 0, 0.62, 0.62, 0.08);
  addPart(g, sphereGeo, warmWin, 0.68, 1.78, 1.65, 0, 0, 0, 0.22, 0.26, 0.22);

  if (editionId) applyUniqueEditionMutation(g, editionId);
  return g;
}

export function buildHouseConstructionMesh(cottageBuild = {}) {
  const progress = Number(cottageBuild?.progress || 0);
  const editionId = cottageBuild?.infusedMineral || null;
  const g = new THREE.Group();
  const isCompleted = progress >= 100 || Boolean(cottageBuild?.completed);
  g.userData = { interactKind: isCompleted ? 'building' : 'build_plot', buildingId: 'player_house' };

  if (isCompleted) {
    addContactShadow(g, 6.0, 5.6, 0.025);
    const glbH = instantiateGLB('house', 1.08);
    if (glbH) {
      g.add(glbH.wrapper);
    } else {
      g.add(buildHumbleStarterCabinMesh(null));
    }
    if (editionId) applyUniqueEditionMutation(g, editionId);
    return g;
  }

  // Stage 1 ~ 3 리얼 3D 공사 현장
  addContactShadow(g, 5.6, 5.2, 0.025);
  const dirtPad = toonMat('#6E4E34', 0.9);
  const stakeWood = toonMat('#7C4D2B', 0.72);
  const ropeMat = toonMat('#D9B382', 0.8);
  const timberMat = toonMat('#9E6637', 0.68);
  const scaffSteel = toonMat('#64748B', 0.4, 0.65);

  addPart(g, boxGeo, dirtPad, 0, 0.06, 0, 0, 0, 0, 4.4, 0.12, 4.0);

  // Stage 1 (0 ~ 24%): 모서리 나무 말뚝 · 로프 울타리 · 설계도 입간판 · 목재/벽돌 자재 더미
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPart(g, cylGeo, stakeWood, sx * 2.05, 0.45, sz * 1.85, 0, 0, 0, 0.14, 0.90, 0.14);
    }
  }
  addPart(g, cylGeo, ropeMat, 0, 0.68, 1.85, 0, 0, Math.PI / 2, 0.04, 4.1, 0.04);
  addPart(g, cylGeo, ropeMat, 0, 0.68, -1.85, 0, 0, Math.PI / 2, 0.04, 4.1, 0.04);
  addPart(g, cylGeo, ropeMat, -2.05, 0.68, 0, Math.PI / 2, 0, 0, 0.04, 3.7, 0.04);
  addPart(g, cylGeo, ropeMat, 2.05, 0.68, 0, Math.PI / 2, 0, 0, 0.04, 3.7, 0.04);

  // 통나무 & 벽돌 자재 더미 + 설계도 보드
  for (let i = 0; i < 3; i++) {
    addPart(g, cylGeo, timberMat, -1.1, 0.22 + (i === 2 ? 0.18 : 0), 1.1 + (i % 2) * 0.24, 0, 0, Math.PI / 2, 0.22, 1.4, 0.22);
  }
  addPart(g, boxGeo, toonMat('#B45309', 0.78), 1.15, 0.26, 1.1, 0, 0.2, 0, 0.85, 0.42, 0.65);
  addPart(g, boxGeo, toonMat('#2563EB', 0.5), 1.55, 0.85, 1.88, -0.15, 0, 0, 0.82, 0.56, 0.06);

  if (progress < 25) return g;

  // Stage 2 (25 ~ 59%): 입체 3D 나무 기둥 골조 + 3D 공사 비계(Scaffolding) + 사다리 + 반투명 가림막
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPart(g, boxGeo, timberMat, sx * 1.65, 1.25, sz * 1.45, 0, 0, 0, 0.22, 2.4, 0.22);
      addPart(g, cylGeo, scaffSteel, sx * 2.12, 1.55, sz * 1.92, 0, 0, 0, 0.07, 3.1, 0.07);
    }
  }
  addPart(g, boxGeo, timberMat, 0, 2.42, 1.45, 0, 0, 0, 3.55, 0.20, 0.20);
  addPart(g, boxGeo, timberMat, 0, 2.42, -1.45, 0, 0, 0, 3.55, 0.20, 0.20);
  addPart(g, boxGeo, timberMat, -0.92, 3.05, 0, 0, 0, 0.62, 2.1, 0.16, 0.20);
  addPart(g, boxGeo, timberMat, 0.92, 3.05, 0, 0, 0, -0.62, 2.1, 0.16, 0.20);
  // 비계 발판 & 사다리
  addPart(g, boxGeo, stakeWood, 0, 1.35, 1.92, 0, 0, 0, 4.1, 0.08, 0.45);
  for (let r = 0; r < 6; r++) {
    addPart(g, cylGeo, stakeWood, 1.65, 0.4 + r * 0.42, 2.02, 0, 0, Math.PI / 2, 0.04, 0.46, 0.04);
  }
  const tarp = new THREE.Mesh(
    boxGeo,
    new THREE.MeshStandardMaterial({ color: '#38BDF8', transparent: true, opacity: 0.22, roughness: 0.5 })
  );
  tarp.scale.set(4.2, 2.6, 3.8);
  tarp.position.y = 1.35;
  g.add(tarp);

  if (progress < 60) return g;

  // Stage 3 (60 ~ 99%): 외벽 조적 + 창틀 + 반쪽 지붕 조립 + 떠오르는 3D 공사 먼지 퍼프!
  const wallStucco = new THREE.MeshStandardMaterial({ map: getWallStuccoTexture('#F7EFE2'), roughness: 0.78 });
  addPart(g, boxGeo, wallStucco, 0, 1.28, 0, 0, 0, 0, 3.25, 2.25, 2.85);
  addPart(g, boxGeo, toonMat('#5C3A24', 0.7), -1.0, 2.95, 0, 0, 0, 0.58, 2.35, 0.18, 3.25);

  const dustGroup = new THREE.Group();
  const dustMat = new THREE.MeshBasicMaterial({ color: '#F5EFE6', transparent: true, opacity: 0.62 });
  for (let d = 0; d < 5; d++) {
    const a = (d / 5) * Math.PI * 2;
    const dm = new THREE.Mesh(sphereGeo, dustMat);
    dm.position.set(Math.cos(a) * 1.4, 1.8 + (d % 2) * 0.7, Math.sin(a) * 1.4);
    dm.scale.setScalar(0.55);
    dustGroup.add(dm);
  }
  g.add(dustGroup);
  g.userData.dustGroup = dustGroup;
  return g;
}

// ==================== 자연 채집물 (나뭇가지 · 들꽃 · 희귀 광맥 · 물고기) ====================
export function buildTwigNodeMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'twig_spot', nodeId: id };
  addContactShadow(g, 1.1, 1.1, 0.015);
  const bark = toonMat('#6E492B', 0.80);
  const leaf = toonMat('#3CA352', 0.62);
  addPart(g, cylGeo, bark, 0, 0.07, 0, Math.PI / 2, 0.3, 0.35, 0.10, 0.82, 0.10);
  addPart(g, cylGeo, bark, 0.08, 0.09, 0.06, Math.PI / 2, -0.5, -0.42, 0.08, 0.66, 0.08);
  addPart(g, sphereGeo, leaf, 0.28, 0.14, 0.12, 0, 0, 0.3, 0.20, 0.08, 0.12);
  return g;
}

export function buildWildflowerNodeMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'wildflower_spot', nodeId: id };
  addContactShadow(g, 1.1, 1.1, 0.015);
  const stemMat = toonMat('#2E8B46', 0.65);
  const cols = ['#FACC15', '#FFFBEB', '#F472B6'];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.3;
    const fx = Math.cos(a) * 0.22;
    const fz = Math.sin(a) * 0.22;
    addPart(g, cylGeo, stemMat, fx, 0.18, fz, 0.12 * Math.sin(a), 0, -0.12 * Math.cos(a), 0.045, 0.36, 0.045);
    const petalMat = toonMat(cols[i % 3], 0.42);
    for (let p = 0; p < 5; p++) {
      const pa = (p / 5) * Math.PI * 2;
      addPart(g, sphereGeo, petalMat, fx + Math.cos(pa) * 0.09, 0.37, fz + Math.sin(pa) * 0.09, 0, 0, 0, 0.10, 0.05, 0.10);
    }
    addPart(g, sphereGeo, toonMat('#F59E0B', 0.4), fx, 0.38, fz, 0, 0, 0, 0.09, 0.07, 0.09);
  }
  return g;
}

export function buildMineralVeinMesh(id, mineralType = 'star_crystal') {
  const g = new THREE.Group();
  g.userData = { interactKind: 'mineral_vein', nodeId: id, mineralType };
  addContactShadow(g, 1.9, 1.9, 0.02);

  const rockMat = toonMat('#57534E', 0.85);
  addPart(g, dodecaGeo, rockMat, 0, 0.36, 0, 0.2, 0.4, 0, 1.25, 0.82, 1.15);
  addPart(g, dodecaGeo, toonMat('#44403C', 0.88), -0.38, 0.24, 0.28, 0.1, 0.8, 0, 0.78, 0.56, 0.75);

  const gemCfg = mineralType === 'sun_amber'
    ? { c: '#F59E0B', e: '#D97706' }
    : mineralType === 'moonstone'
      ? { c: '#818CF8', e: '#4F46E5' }
      : { c: '#38BDF8', e: '#0284C7' };

  const gemMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(gemCfg.c),
    emissive: new THREE.Color(gemCfg.e),
    emissiveIntensity: 0.42,
    roughness: 0.06,
    metalness: 0.10,
    transmission: 0.75,
    clearcoat: 1.0,
    iridescence: 0.9
  });

  addPart(g, octGeo, gemMat, 0.06, 0.78, 0.04, 0.15, 0.3, -0.18, 0.42, 0.78, 0.42);
  addPart(g, octGeo, gemMat, -0.26, 0.62, -0.12, -0.28, 0.5, 0.32, 0.32, 0.58, 0.32);
  addPart(g, octGeo, gemMat, 0.30, 0.58, 0.22, 0.32, -0.2, -0.35, 0.30, 0.54, 0.30);
  return g;
}

export function buildFishShadowMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'fish_spot', fishId: id };

  const glbF = instantiateGLB('fish', 0.95);
  if (glbF) {
    glbF.wrapper.position.y = -0.05;
    g.add(glbF.wrapper);
  } else {
    const fMat = toonMat('#1E3A5F', 0.4, 0.1, 0x000000, 0, 0.75);
    addPart(g, sphereGeo, fMat, 0, -0.05, 0, 0, 0, 0, 0.28, 0.14, 0.62);
    addPart(g, coneGeo, fMat, 0, -0.05, -0.38, Math.PI / 2, 0, 0, 0.26, 0.24, 0.08);
  }

  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.42, 24),
    new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.65, side: THREE.DoubleSide })
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.y = 0.04;
  g.add(ripple);
  g.userData.ripple = ripple;
  return g;
}

// ==================== 실내 통나무 하우스 & 탭 4 건물/조형물/가구 메쉬 ====================
export function buildIndoorRoomMesh(stageCfg) {
  const root = new THREE.Group();
  const w = stageCfg.width || 9.5;
  const d = stageCfg.depth || 8.5;
  const wallH = stageCfg.wallH || 3.6;

  const floorWood = new THREE.MeshStandardMaterial({ map: getWoodPlankTexture('#9A663C', '#5C381C', 4, 4), roughness: 0.68 });
  const wallTimber = new THREE.MeshStandardMaterial({ map: getWallStuccoTexture('#FAF3E6'), roughness: 0.78 });
  const beamMat = toonMat('#5C3A21', 0.74);

  const floor = new THREE.Mesh(boxGeo, floorWood);
  floor.scale.set(w, 0.24, d);
  floor.position.set(0, -0.12, 0);
  floor.receiveShadow = true;
  root.add(floor);

  const backWall = new THREE.Mesh(boxGeo, wallTimber);
  backWall.scale.set(w, wallH, 0.24);
  backWall.position.set(0, wallH * 0.5, -d * 0.5);
  backWall.receiveShadow = true;
  root.add(backWall);

  const leftWall = new THREE.Mesh(boxGeo, wallTimber);
  leftWall.scale.set(0.24, wallH, d);
  leftWall.position.set(-w * 0.5, wallH * 0.5, 0);
  leftWall.receiveShadow = true;
  root.add(leftWall);

  addPart(root, boxGeo, beamMat, 0, wallH, -d * 0.5, 0, 0, 0, w + 0.2, 0.22, 0.30);
  addPart(root, boxGeo, beamMat, -w * 0.5, wallH, 0, 0, 0, 0, 0.30, 0.22, d + 0.2);

  // 출구 매트 (초원으로 나가기)
  const exitMat = new THREE.Group();
  exitMat.position.set(0, 0.02, d * 0.5 - 0.65);
  exitMat.userData = { interactKind: 'exit_house' };
  addPart(exitMat, boxGeo, toonMat('#2D7A47', 0.75), 0, 0.02, 0, 0, 0, 0, 1.8, 0.05, 0.95);
  root.add(exitMat);

  const floorGrid = new THREE.GridHelper(Math.max(w, d), Math.round(Math.max(w, d)), 0x2D7A47, 0x9CA3AF);
  floorGrid.position.y = 0.015;
  floorGrid.visible = false;
  root.add(floorGrid);

  const ceilingPlane = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }));
  ceilingPlane.rotation.x = Math.PI / 2;
  ceilingPlane.position.y = wallH - 0.05;
  root.add(ceilingPlane);

  return {
    root,
    floorGrid,
    exitMat,
    placementTargets: {
      floors: [floor],
      walls: [backWall, leftWall],
      ceilings: [ceilingPlane]
    }
  };
}

export function buildFurnitureMesh(item, editionId = null, buildProgress = 100) {
  if (!item) return new THREE.Group();

  // 4단계 건축 공정이 진행 중인 야외 건물이면 4단계 공사 메쉬 반환!
  if (item.requires4StageBuild && buildProgress < 100) {
    const under = buildHouseConstructionMesh({ progress: buildProgress, completed: false, infusedMineral: editionId });
    under.scale.setScalar(0.76);
    return under;
  }

  const g = new THREE.Group();
  const lights = [];
  const wood = toonMat('#8C5832', 0.66);
  const darkWood = toonMat('#523018', 0.74);
  const linen = toonMat('#FAF4E8', 0.72);
  const forestFabric = toonMat('#2D7A47', 0.68);
  const stone = toonMat('#78716C', 0.82);
  const id = item.id;

  if (id === 'country_wood_cabin') {
    const cab = buildHumbleStarterCabinMesh(null);
    cab.scale.setScalar(0.86);
    g.add(cab);
  } else if (id === 'meadow_wood_gazebo') {
    addContactShadow(g, 3.2, 3.2, 0.02);
    addPart(g, cylGeo, wood, 0, 0.18, 0, 0, 0, 0, 2.8, 0.36, 2.8);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addPart(g, cylGeo, darkWood, Math.cos(a) * 1.18, 1.32, Math.sin(a) * 1.18, 0, 0, 0, 0.14, 2.1, 0.14);
    }
    addPart(g, coneGeo, toonMat('#6E4326', 0.7), 0, 2.75, 0, 0, 0, 0, 3.3, 1.05, 3.3);
  } else if (id === 'natural_stone_fountain') {
    addContactShadow(g, 2.4, 2.4, 0.02);
    addPart(g, cylGeo, stone, 0, 0.22, 0, 0, 0, 0, 2.0, 0.44, 2.0);
    const wMat = new THREE.MeshPhysicalMaterial({ color: '#228BE6', roughness: 0.05, clearcoat: 1.0, transparent: true, opacity: 0.88 });
    addPart(g, cylGeo, wMat, 0, 0.40, 0, 0, 0, 0, 1.72, 0.12, 1.72);
    addPart(g, dodecaGeo, stone, 0, 0.75, 0, 0.2, 0.4, 0, 0.75, 0.85, 0.75);
    addPart(g, cylGeo, wMat, 0, 1.25, 0, 0, 0, 0, 0.22, 0.65, 0.22);
  } else if (id === 'timber_lantern_post') {
    addContactShadow(g, 0.9, 0.9, 0.02);
    addPart(g, cylGeo, darkWood, 0, 0.98, 0, 0, 0, 0, 0.14, 1.96, 0.14);
    addPart(g, boxGeo, darkWood, 0.18, 1.88, 0, 0, 0, 0, 0.48, 0.10, 0.10);
    const bulbMat = new THREE.MeshStandardMaterial({ color: '#FEF08A', emissive: '#F59E0B', emissiveIntensity: 0.9, roughness: 0.2 });
    addPart(g, boxGeo, bulbMat, 0.34, 1.65, 0, 0, 0, 0, 0.28, 0.34, 0.28);
    const pl = new THREE.PointLight(0xFBBF24, 1.2, 8);
    pl.position.set(0.34, 1.65, 0);
    g.add(pl);
    lights.push(pl);
  } else if (id === 'oak_garden_bench') {
    addContactShadow(g, 1.8, 1.0, 0.02);
    addPart(g, boxGeo, wood, 0, 0.44, 0, 0, 0, 0, 1.6, 0.09, 0.56);
    addPart(g, boxGeo, wood, 0, 0.78, -0.24, -0.14, 0, 0, 1.6, 0.42, 0.08);
    for (const sx of [-0.68, 0.68]) {
      addPart(g, boxGeo, darkWood, sx, 0.22, 0, 0, 0, 0, 0.10, 0.44, 0.52);
    }
  } else if (id === 'rustic_wood_fence') {
    for (const sx of [-0.95, 0, 0.95]) {
      addPart(g, cylGeo, darkWood, sx, 0.48, 0, 0, 0, 0, 0.14, 0.96, 0.14);
    }
    addPart(g, boxGeo, wood, 0, 0.68, 0, 0, 0, 0, 2.15, 0.10, 0.07);
    addPart(g, boxGeo, wood, 0, 0.34, 0, 0, 0, 0, 2.15, 0.10, 0.07);
  } else if (id === 'outdoor_duck_pond') {
    const wMat = new THREE.MeshPhysicalMaterial({ color: '#228BE6', roughness: 0.05, clearcoat: 1.0 });
    addPart(g, cylGeo, stone, 0, 0.09, 0, 0, 0, 0, 2.1, 0.18, 1.8);
    addPart(g, cylGeo, wMat, 0, 0.16, 0, 0, 0, 0, 1.75, 0.08, 1.45);
    addPart(g, cylGeo, forestFabric, 0.35, 0.21, 0.15, 0, 0, 0, 0.36, 0.02, 0.36);
  } else if (id === 'forest_sofa') {
    addPart(g, boxGeo, wood, 0, 0.18, 0, 0, 0, 0, 1.62, 0.18, 0.84);
    addPart(g, boxGeo, linen, 0, 0.36, 0.04, 0, 0, 0, 1.48, 0.22, 0.72);
    addPart(g, boxGeo, forestFabric, 0, 0.68, -0.32, -0.1, 0, 0, 1.48, 0.48, 0.20);
    addPart(g, boxGeo, wood, -0.76, 0.45, 0, 0, 0, 0, 0.12, 0.42, 0.82);
    addPart(g, boxGeo, wood, 0.76, 0.45, 0, 0, 0, 0, 0.12, 0.42, 0.82);
  } else if (id === 'cloud_bed') {
    addPart(g, boxGeo, wood, 0, 0.24, 0, 0, 0, 0, 1.75, 0.28, 1.9);
    addPart(g, boxGeo, linen, 0, 0.44, 0.05, 0, 0, 0, 1.62, 0.22, 1.72);
    addPart(g, boxGeo, forestFabric, 0, 0.48, 0.32, 0, 0, 0, 1.64, 0.20, 1.15);
    addPart(g, boxGeo, darkWood, 0, 0.78, -0.90, 0, 0, 0, 1.76, 0.85, 0.12);
  } else if (id === 'forest_table') {
    addPart(g, cylGeo, wood, 0, 0.68, 0, 0, 0, 0, 1.35, 0.08, 1.05);
    addPart(g, cylGeo, darkWood, 0, 0.34, 0, 0, 0, 0, 0.18, 0.68, 0.18);
  } else if (id === 'wall_wood_blind') {
    const blindSlats = [];
    addPart(g, boxGeo, darkWood, 0, 0.50, 0, 0, 0, 0, 1.22, 0.08, 0.12);
    for (let s = 0; s < 6; s++) {
      const sl = addPart(g, boxGeo, wood, 0, 0.36 - s * 0.15, 0.02, 0.18, 0, 0, 1.12, 0.02, 0.10);
      blindSlats.push(sl);
    }
    g.userData.blindSlats = blindSlats;
  } else {
    const sz = item.size || [1, 0.8, 1];
    addPart(g, boxGeo, wood, 0, sz[1] * 0.5, 0, 0, 0, 0, sz[0] * 0.85, sz[1] * 0.85, sz[2] * 0.85);
  }

  g.userData.lights = lights;
  if (editionId) applyUniqueEditionMutation(g, editionId);
  return g;
}

export function buildAvatarMesh(avatarCfg, isNPC = false) {
  return buildPetitPlanetStylizedAvatar(avatarCfg, isNPC ? 0.96 : 1.0, true);
}
