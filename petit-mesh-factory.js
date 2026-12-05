// 쁘띠 플래닛(Petit Planet) — 3D 별바다 행성 지형 · 루카 나무 · 건물 · 가구 · 아바타 메쉬 팩토리
import * as THREE from 'three';
import {
  getGrassTexture,
  getFoliageTexture,
  getWallStuccoTexture,
  getRoofShingleTexture,
  getStripedAwningTexture,
  getWoodPlankTexture,
  getCliffStrataTexture,
  getWaterCausticsTexture,
  getPastelCobbleTexture,
  getSoftShadowTexture,
  getCheckerTileTexture,
  getTerracottaTileTexture,
  getRepeatingImageTexture
} from './petit-textures.js';

const shadowPlaneGeo = new THREE.PlaneGeometry(1, 1);
let cachedShadowMat = null;
function addContactShadow(parent, sx = 2.0, sz = 2.0, y = 0.016) {
  if (!cachedShadowMat) {
    cachedShadowMat = new THREE.MeshBasicMaterial({
      map: getSoftShadowTexture(),
      transparent: true,
      depthWrite: false
    });
  }
  const m = new THREE.Mesh(shadowPlaneGeo, cachedShadowMat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  m.scale.set(sx, sz, 1);
  parent.add(m);
  return m;
}

let starGeoCache = null;
function get3DStarGeo() {
  if (starGeoCache) return starGeoCache;
  const shape = new THREE.Shape();
  const outer = 0.42;
  const inner = 0.2;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = -Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  starGeoCache = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.05,
    bevelThickness: 0.05
  });
  starGeoCache.center();
  return starGeoCache;
}

export const GRID_N = 14;
export const TILE_SIZE = 2.08;
export const ELEV_STEP = 0.72;

const matCache = new Map();
export function toonMat(hex, rough = 0.72, metal = 0.04, emissive = 0x000000, emissiveIntensity = 0, opacity = 1) {
  const key = `${hex}_${rough}_${metal}_${emissive}_${emissiveIntensity}_${opacity}`;
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      roughness: rough,
      metalness: metal,
      emissive: new THREE.Color(emissive),
      emissiveIntensity,
      transparent: opacity < 1,
      opacity
    }));
  }
  return matCache.get(key);
}

const sphereGeo = new THREE.SphereGeometry(0.5, 18, 14);
const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const coneGeo = new THREE.ConeGeometry(0.5, 1, 16);
const octGeo = new THREE.OctahedronGeometry(0.45, 0);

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

function buildFluffyCloud(parent, x, y, z, scale = 1, color = '#FFF8EC') {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const mMain = toonMat(color, 0.82);
  const mBlush = toonMat('#FAD4CC', 0.82);
  const mSun = toonMat('#FFF3CE', 0.78);
  addPart(g, sphereGeo, mMain, 0, 0.05 * scale, 0, 0, 0, 0, 1.02 * scale, 0.74 * scale, 0.78 * scale);
  addPart(g, sphereGeo, mBlush, -0.42 * scale, -0.06 * scale, 0.05 * scale, 0, 0, 0, 0.7 * scale, 0.54 * scale, 0.62 * scale);
  addPart(g, sphereGeo, mSun, 0.42 * scale, -0.04 * scale, -0.03 * scale, 0, 0, 0, 0.72 * scale, 0.56 * scale, 0.62 * scale);
  addPart(g, sphereGeo, mBlush, 0.14 * scale, -0.1 * scale, 0.22 * scale, 0, 0, 0, 0.54 * scale, 0.42 * scale, 0.48 * scale);
  parent.add(g);
  return g;
}

function buildRubberDuck(parent, x, y, z, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  addPart(g, sphereGeo, toonMat('#FFE055', 0.55), 0, 0.1 * s, 0, 0, 0, 0, 0.28 * s, 0.22 * s, 0.32 * s);
  addPart(g, sphereGeo, toonMat('#FFE055', 0.55), 0, 0.25 * s, 0.08 * s, 0, 0, 0, 0.2 * s, 0.2 * s, 0.2 * s);
  addPart(g, sphereGeo, toonMat('#FF8D47', 0.55), 0, 0.24 * s, 0.2 * s, 0, 0, 0, 0.1 * s, 0.05 * s, 0.1 * s);
  parent.add(g);
  return g;
}

// ==================== 1. 별바다(Starsea) 행성 지형 · 폭포 · 데칼 빌더 ====================
export function buildPlanetTerrainMesh(terrainGrid, envColors, seasonCfg) {
  const root = new THREE.Group();
  const floorMeshes = [];
  const waterfallMeshes = [];
  const staticColliders = [];

  const grassImgTex = getRepeatingImageTexture('./assets/ui/terr_pastel_grass.png', 1, 1);
  const groundMat = new THREE.MeshStandardMaterial({
    map: grassImgTex,
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.78
  });
  const cliffMat = new THREE.MeshStandardMaterial({ map: getCliffStrataTexture(envColors.cliffHex || '#E8A87C'), roughness: 0.74 });
  const sandMat = toonMat('#F8D8B0', 0.8);
  const waterTex = getRepeatingImageTexture('./assets/ui/terr_pastel_water.png', 1, 1);
  const waterMat = new THREE.MeshStandardMaterial({
    map: waterTex,
    roughness: 0.18,
    metalness: 0.08,
    emissive: new THREE.Color('#2AA8C8'),
    emissiveIntensity: 0.16,
    transparent: true,
    opacity: 0.94
  });
  const foamMat = toonMat('#FFFFFF', 0.22, 0, 0xD6F6FF, 0.5, 0.95);
  const starSeaMat = new THREE.MeshStandardMaterial({
    map: getRepeatingImageTexture('./assets/ui/terr_pastel_water.png', 7, 7),
    roughness: 0.22,
    metalness: 0.08,
    emissive: new THREE.Color('#238FAD'),
    emissiveIntensity: 0.15
  });

  // 미니어처 디오라마 원목 받침대(Plinth) + 아담한 파스텔 별바다 수면 & 별 궤도 링
  const sea = addPart(root, cylGeo, starSeaMat, 0, -0.36, 0, 0, 0, 0, 42, 0.36, 42);
  sea.castShadow = false;
  const woodPlinth = addPart(root, cylGeo, toonMat('#9E6B40', 0.72), 0, -0.78, 0, 0, 0, 0, 44.2, 0.56, 44.2);
  woodPlinth.castShadow = false;
  const goldRim = addPart(root, cylGeo, toonMat('#E8C067', 0.45, 0.2), 0, -0.52, 0, 0, 0, 0, 43.2, 0.14, 43.2);
  goldRim.castShadow = false;

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(24.5, 0.24, 10, 64),
    toonMat('#FFF3B8', 0.4, 0.1, 0xFFE27A, 0.65, 0.72)
  );
  ring.rotation.set(Math.PI * 0.44, 0.22, 0.12);
  ring.position.y = 3.2;
  root.add(ring);

  buildFluffyCloud(root, -15, 7.5, -12, 2.2);
  buildFluffyCloud(root, 16, 8.2, -10, 2.0);
  buildFluffyCloud(root, -14, 7.0, 14, 1.9);
  buildFluffyCloud(root, 14.5, 8.0, 13.5, 2.1);

  // 14x14 격자 지형 생성 (외곽 모서리를 자연스러운 원형 아일랜드 해안선으로 라운딩!)
  for (let gz = 0; gz < GRID_N; gz++) {
    for (let gx = 0; gx < GRID_N; gx++) {
      const distCenter = Math.hypot(gx - 6.5, gz - 6.5);
      if (distCenter > 7.65) continue; // 사각 모서리 제거 → 포근한 원형 미니 행성 섬!

      const cell = terrainGrid[gz][gx];
      const { x, z } = gridToWorld(gx, gz);
      const isEdgeBeach = distCenter > 6.35 && cell.h === 0;
      const topY = cell.water ? Math.max(-0.18, cell.h * ELEV_STEP - 0.18) : cell.h * ELEV_STEP;

      if (cell.water) {
        addPart(root, boxGeo, sandMat, x, topY - 0.35, z, 0, 0, 0, TILE_SIZE * 1.01, 0.5, TILE_SIZE * 1.01);
        const wTile = addPart(root, boxGeo, waterMat, x, topY + 0.04, z, 0, 0, 0, TILE_SIZE * 1.01, 0.14, TILE_SIZE * 1.01);
        wTile.userData = { isTerrainTile: true, gx, gz, surfaceZone: 'water' };
        floorMeshes.push(wTile);
      } else {
        const baseH = 0.9 + cell.h * ELEV_STEP;
        const body = addPart(root, cylGeo, cliffMat, x, baseH * 0.5 - 0.9 + 0.02, z, 0, Math.PI / 4, 0, TILE_SIZE * 1.36, baseH, TILE_SIZE * 1.36);
        body.userData = { isTerrainTile: true, gx, gz, surfaceZone: 'outdoor' };

        const capMat = isEdgeBeach ? sandMat : groundMat;
        const capGeo = isEdgeBeach ? cylGeo : boxGeo;
        const capScale = isEdgeBeach ? [TILE_SIZE * 1.28, 0.14, TILE_SIZE * 1.28] : [TILE_SIZE * 1.01, 0.14, TILE_SIZE * 1.01];
        const cap = addPart(root, capGeo, capMat, x, topY + 0.06, z, 0, 0, 0, capScale[0], capScale[1], capScale[2]);
        cap.userData = { isTerrainTile: true, gx, gz, surfaceZone: isEdgeBeach ? 'beach' : 'outdoor' };
        floorMeshes.push(cap);

        // 해변 모래사장 조개껍데기·조약돌·하얀 파도 거품 디테일 (terr_sandy_shore 반영)
        if (isEdgeBeach && ((gx * 5 + gz * 11) % 3 === 0)) {
          addPart(root, sphereGeo, toonMat('#FFAEBE', 0.55), x + 0.28, topY + 0.15, z + 0.22, 0, 0.4, 0, 0.26, 0.09, 0.22);
          addPart(root, sphereGeo, toonMat('#F6E8D0', 0.72), x - 0.34, topY + 0.15, z - 0.18, 0, 0, 0, 0.3, 0.12, 0.24);
          addPart(root, sphereGeo, toonMat('#9CC2DE', 0.65), x - 0.12, topY + 0.14, z + 0.32, 0, 0, 0, 0.16, 0.08, 0.16);
        }
      }

      // 절벽 폭포 (waterfall 플래그)
      if (cell.waterfall && cell.h >= 1) {
        const wfH = cell.h * ELEV_STEP + 0.15;
        const wf = addPart(root, boxGeo, waterMat, x, wfH * 0.5, z + TILE_SIZE * 0.49, 0.06, 0, 0, TILE_SIZE * 0.74, wfH, 0.22);
        const splash = addPart(root, cylGeo, foamMat, x, 0.12, z + TILE_SIZE * 0.56, 0, 0, 0, TILE_SIZE * 0.8, 0.16, 0.55);
        waterfallMeshes.push(wf, splash);
      }

      // 경로(Path) 및 데칼(Decal) 페인팅 — terr_cobble_path 파스텔 모자이크 조약돌 반영
      if (cell.decal && !cell.water) {
        const dy = cell.h * ELEV_STEP + 0.135;
        if (cell.decal === 'wood_path') {
          for (let p = -1; p <= 1; p++) {
            addPart(root, boxGeo, toonMat('#CE945E', 0.7), x, dy, z + p * 0.56, 0, 0, 0, 1.62, 0.045, 0.42);
          }
        } else if (cell.decal === 'stone_path') {
          const cobCols = ['#F5B8C4', '#FCE6C4', '#CBE2BF', '#F7C8B0', '#F9EBD4'];
          const stones = [[-0.44, -0.38, 0.52, 0.44, 0], [0.38, -0.36, 0.48, 0.44, 1], [-0.36, 0.4, 0.48, 0.44, 2], [0.42, 0.38, 0.5, 0.46, 3], [0.02, 0.02, 0.56, 0.48, 4]];
          for (const [ox, oz, sx, sz, ci] of stones) {
            addPart(root, boxGeo, toonMat(cobCols[(gx + gz + ci) % cobCols.length], 0.72), x + ox, dy + 0.01, z + oz, 0, (ci * 0.25), 0, sx, 0.055, sz);
          }
        } else if (cell.decal === 'sakura_decal') {
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            addPart(root, sphereGeo, toonMat(seasonCfg.sakuraHex, 0.75), x + Math.cos(a) * 0.52, dy + 0.01, z + Math.sin(a) * 0.52, 0, 0, 0, 0.26, 0.04, 0.2);
          }
        } else if (cell.decal === 'star_decal') {
          addPart(root, cylGeo, toonMat('#FFE57F', 0.5, 0, 0xFFCC4D, 0.45), x, dy + 0.01, z, 0, 0.4, 0, 0.88, 0.04, 0.88);
        } else if (cell.decal === 'clover_decal') {
          for (const [ox, oz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) {
            addPart(root, sphereGeo, toonMat('#5CB85C', 0.75), x + ox, dy + 0.01, z + oz, 0, 0, 0, 0.36, 0.05, 0.36);
          }
        }
      } else if (!cell.water && !isEdgeBeach && ((gx * 7 + gz * 13) % 5 === 0)) {
        const dy = cell.h * ELEV_STEP + 0.14;
        addPart(root, sphereGeo, toonMat(seasonCfg.sakuraHex, 0.76), x + 0.52, dy + 0.05, z - 0.44, 0, 0, 0, 0.22, 0.14, 0.22);
        addPart(root, sphereGeo, toonMat('#FFF39E', 0.76), x + 0.66, dy + 0.04, z - 0.32, 0, 0, 0, 0.16, 0.12, 0.16);
      }
    }
  }

  // 행성 테두리 다채로운 과수·꽃나무 & 아치형 원목 다리·중앙 분수·가로등·울타리 디테일
  const treeConfigs = [
    [-11.6, -7.8, 1.0, '#FF85A8', '#FFC2D4', '#FF4262'],
    [11.4, -7.6, 0.95, '#4FBE3B', '#8CE35E', '#FF523B'],
    [-11.8, 2.2, 0.92, '#5CC74A', '#A4ED72', '#FFA42E'],
    [11.6, 2.4, 0.95, '#FF965E', '#FFC894', '#FF5638'],
    [-9.2, -10.8, 0.88, '#46B876', '#88E5AE', '#FFE048'],
    [9.4, -10.6, 0.92, '#FF85A8', '#FFD0E0', '#FF5272'],
    [-10.2, 8.2, 0.88, '#54C040', '#96E46A', '#FF4D3D']
  ];
  const dodecaGeo = new THREE.DodecahedronGeometry(0.52, 1);
  for (const [tx, tz, rawSc, cMain, cHi, fruitHex] of treeConfigs) {
    const sc = rawSc * 0.74;
    const folDark = toonMat('#389832', 0.76);
    const folMain = toonMat(cMain, 0.72);
    const folHi = toonMat(cHi, 0.68);
    const barkMat = new THREE.MeshStandardMaterial({ map: getWoodPlankTexture('#8A5229', '#5A3214', 1, 2), roughness: 0.78 });
    addPart(root, cylGeo, toonMat('#55B83C', 0.8), tx, 0.08, tz, 0, 0, 0, 1.45 * sc, 0.08, 1.45 * sc);
    addPart(root, coneGeo, barkMat, tx, 0.26 * sc, tz, 0, 0, 0, 0.78 * sc, 0.52 * sc, 0.78 * sc);
    addPart(root, cylGeo, barkMat, tx, 0.9 * sc, tz, 0, 0, 0.04, 0.42 * sc, 1.55 * sc, 0.42 * sc);
    for (const [ox, oy, oz, rx, ry, m] of [
      [-0.45, 1.58, 0.32, 1.22, 0.96, folDark],
      [0.48, 1.6, -0.3, 1.22, 0.96, folDark],
      [0, 1.85, 0, 1.58, 1.25, folMain],
      [-0.55, 1.88, -0.35, 1.18, 0.98, folMain],
      [0.55, 1.9, 0.35, 1.18, 0.98, folMain],
      [-0.28, 2.28, 0.22, 1.12, 0.92, folHi],
      [0.25, 2.35, -0.15, 1.15, 0.95, folHi]
    ]) {
      addPart(root, dodecaGeo, m, tx + ox * sc, oy * sc, tz + oz * sc, ox, oy, 0, rx * sc, ry * sc, rx * sc);
    }
    for (const [fx, fy, fz] of [[-0.62, 1.68, 0.55], [0.62, 1.78, 0.48], [0.08, 2.15, 0.68], [-0.25, 2.32, -0.45]]) {
      addPart(root, sphereGeo, toonMat(fruitHex, 0.38), tx + fx * sc, fy * sc, tz + fz * sc, 0, 0, 0, 0.25 * sc, 0.25 * sc, 0.25 * sc);
    }
  }

  // 1) 남서쪽 전용 텃밭·정원 구역 (길·광장·건물과 분리된 깔끔한 피켓 울타리 텃밭 단지)
  const farmCenter = { x: -6.5, z: 7.75 };
  addPart(root, boxGeo, toonMat('#D9BA93', 0.82), farmCenter.x, 0.135, farmCenter.z, 0, 0, 0, 4.95, 0.04, 3.65);
  const picketCream = toonMat('#FAF0E1', 0.72);
  const picketGold = toonMat('#EBC05B', 0.3, 0.32);
  // 북측·서측·남측 아담한 미니어처 피켓 울타리 (밭 구획 크기는 그대로 넓게 유지)
  for (let i = 0; i < 9; i++) {
    const fx = -8.85 + i * 0.58;
    for (const fz of [5.85, 9.62]) {
      addPart(root, boxGeo, picketCream, fx, 0.27, fz, 0, 0, 0, 0.12, 0.34, 0.05);
      addPart(root, sphereGeo, picketGold, fx, 0.34, fz + (fz > 7 ? 0.035 : -0.035), 0, 0, 0, 0.045, 0.045, 0.045);
    }
  }
  addPart(root, boxGeo, picketCream, farmCenter.x, 0.25, 5.85, 0, 0, 0, 4.75, 0.05, 0.04);
  addPart(root, boxGeo, picketCream, farmCenter.x, 0.25, 9.62, 0, 0, 0, 4.75, 0.05, 0.04);
  for (let j = 0; j < 6; j++) {
    const fz = 6.18 + j * 0.62;
    addPart(root, boxGeo, picketCream, -8.92, 0.27, fz, 0, 0, 0, 0.05, 0.34, 0.12);
  }
  addPart(root, boxGeo, picketCream, -8.92, 0.25, farmCenter.z, 0, 0, 0, 0.04, 0.05, 3.65);
  staticColliders.push(
    { x: farmCenter.x, z: 5.85, rx: 2.42, rz: 0.15, placeRx: 2.45, placeRz: 0.22, kind: 'fence' },
    { x: farmCenter.x, z: 9.62, rx: 2.42, rz: 0.15, placeRx: 2.45, placeRz: 0.22, kind: 'fence' },
    { x: -8.92, z: farmCenter.z, rx: 0.15, rz: 1.88, placeRx: 0.22, placeRz: 1.9, kind: 'fence' }
  );

  // 2) 중앙 광장 파스텔 조약돌 원형 플라자 & 미니어처 비율 분수·가로등·화단·거북이·로드스터
  const plazaPos = gridToWorld(6.5, 6.8);
  const pastelCobbleMat = new THREE.MeshStandardMaterial({ map: getPastelCobbleTexture(3), roughness: 0.76 });
  addPart(root, cylGeo, pastelCobbleMat, plazaPos.x, 0.132, plazaPos.z, 0, 0, 0, 5.8, 0.04, 5.8);

  const ftnHolder = new THREE.Group();
  ftnHolder.position.set(plazaPos.x, 0.13, plazaPos.z);
  build3DFloralFountain(ftnHolder, 0.70);
  root.add(ftnHolder);
  staticColliders.push({ x: plazaPos.x, z: plazaPos.z, r: 0.92, placeR: 1.05, kind: 'fountain' });

  // 광장 네 모퉁이 아담한 3D 라벤더 골드 가로등 & 돌담 꽃화단 (슬림 중심 콜라이더 유지)
  for (const [lx, lz] of [[-2.95, -0.95], [2.95, -0.95], [-2.95, 2.55], [2.95, 2.55]]) {
    const lg = new THREE.Group();
    lg.position.set(lx, 0.12, lz);
    build3DLavenderLamp(lg, 0.66);
    root.add(lg);
    staticColliders.push({ x: lx, z: lz, r: 0.11, placeR: 0.30, kind: 'lamp' });
  }
  for (const [px, pz, ry] of [[-3.3, -2.5, 0.08], [3.3, -2.5, -0.08], [-3.2, 5.1, 0.15], [2.8, 5.1, -0.15]]) {
    const pg = new THREE.Group();
    pg.position.set(px, 0.12, pz);
    pg.rotation.y = ry;
    build3DFlowerPlanter(pg, 0.65);
    root.add(pg);
    staticColliders.push({ x: px, z: pz, rx: 0.22, rz: 0.16, placeRx: 0.50, placeRz: 0.38, kind: 'planter' });
  }
  const turtleGrp = new THREE.Group();
  turtleGrp.position.set(2.35, 0.12, -2.15);
  turtleGrp.rotation.y = -0.35;
  build3DBonsaiTurtle(turtleGrp, 0.68);
  root.add(turtleGrp);
  staticColliders.push({ x: 2.35, z: -2.15, r: 0.24, placeR: 0.48, kind: 'statue' });

  // 카페 옆 아담한 주차 베이 & 미니어처 레드 로드스터
  addPart(root, boxGeo, pastelCobbleMat, -9.35, 0.135, 3.6, 0, 0.12, 0, 1.55, 0.04, 2.0);
  const carGrp = new THREE.Group();
  carGrp.position.set(-9.35, 0.14, 3.6);
  carGrp.rotation.y = 0.22;
  build3DRedRoadster(carGrp, 0.68);
  root.add(carGrp);
  staticColliders.push({ x: -9.35, z: 3.6, rx: 0.38, rz: 0.58, placeRx: 0.58, placeRz: 0.85, kind: 'car' });

  // 시냇물 위 아치형 원목 다리 (동쪽 별빛 홀 & 테라스 비스트로 연결)
  const brPos = gridToWorld(9, 6);
  const woodBridgeMat = new THREE.MeshStandardMaterial({ map: getWoodPlankTexture('#D4956A', '#8A5632', 2, 1), roughness: 0.68 });
  const bridgeDeck = addPart(root, boxGeo, woodBridgeMat, brPos.x, 0.22, brPos.z, 0, 0, 0, 2.75, 0.14, 1.78);
  bridgeDeck.userData = { isTerrainTile: true, gx: 9, gz: 6, surfaceZone: 'bridge' };
  floorMeshes.push(bridgeDeck);
  for (const bz of [-0.78, 0.78]) {
    addPart(root, boxGeo, toonMat('#8A5632', 0.7), brPos.x, 0.62, brPos.z + bz, 0, 0, 0, 2.75, 0.09, 0.09);
    for (const bx of [-1.18, 0, 1.18]) {
      addPart(root, cylGeo, toonMat('#8A5632', 0.7), brPos.x + bx, 0.42, brPos.z + bz, 0, 0, 0, 0.12, 0.55, 0.12);
    }
  }

  // 남쪽 해변 선착장 & 3D 입체 별바다 항해선
  const dockPos = gridToWorld(6.5, 13);
  const dockGrp = new THREE.Group();
  dockGrp.position.set(dockPos.x, 0.08, dockPos.z + 1.8);
  addPart(dockGrp, boxGeo, toonMat('#D9A574', 0.72), 0, 0.08, 0, 0, 0, 0, 2.2, 0.15, 2.8);
  const boat = new THREE.Group();
  boat.position.set(0, -0.05, 1.9);
  boat.rotation.y = 0.35;
  boat.userData = { interactKind: 'starsea_voyage' };
  build3DStarseaBoat(boat, 0.74);
  dockGrp.add(boat);
  root.add(dockGrp);

  return { root, floorMeshes, waterfallMeshes, starSeaShip: boat, staticColliders, bridgeBox: { x: brPos.x, z: brPos.z, rx: 1.45, rz: 0.9 } };
}

// ==================== 2. 루카 나무(Luca Arbor) 3D 입체 클레이 생성 ====================
export function buildLucaArborMesh(level, seasonCfg) {
  const g = new THREE.Group();
  const s = 0.72 + level * 0.06;
  addContactShadow(g, 4.4 * s, 4.4 * s, 0.02);

  // 크림 석조 & 파스텔 민트 원형 화단 기단
  addPart(g, cylGeo, toonMat('#F8EBD7', 0.74), 0, 0.11, 0, 0, 0, 0, 3.5 * s, 0.22, 3.5 * s);
  addPart(g, cylGeo, toonMat('#A6DFC5', 0.72), 0, 0.22, 0, 0, 0, 0, 3.12 * s, 0.1, 3.12 * s);
  addPart(g, cylGeo, toonMat('#8CCB7B', 0.78), 0, 0.26, 0, 0, 0, 0, 2.85 * s, 0.08, 2.85 * s);

  // 입체 클레이 뿌리 & 유려한 줄기·가지
  const barkMat = toonMat('#D49B6A', 0.72);
  const barkDark = toonMat('#B87D4B', 0.76);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.25;
    addPart(g, sphereGeo, barkDark, Math.cos(a) * 0.72 * s, 0.36 * s, Math.sin(a) * 0.72 * s, 0, -a, 0.3, 0.78 * s, 0.34 * s, 0.42 * s);
  }
  addPart(g, coneGeo, barkMat, 0, 0.85 * s, 0, 0, 0, 0.05, 1.25 * s, 1.25 * s, 1.15 * s);
  addPart(g, cylGeo, barkMat, 0.06 * s, 1.55 * s, 0, 0, 0, -0.08, 0.72 * s, 1.35 * s, 0.68 * s);
  addPart(g, cylGeo, barkDark, -0.52 * s, 1.92 * s, 0.15 * s, 0.15, 0, 0.52, 0.36 * s, 1.05 * s, 0.36 * s);
  addPart(g, cylGeo, barkDark, 0.56 * s, 1.95 * s, -0.1 * s, -0.12, 0, -0.48, 0.36 * s, 1.05 * s, 0.36 * s);

  // 파스텔 민트·세이지 & 피치핑크 몽글몽글 클레이 수관
  const sageLight = toonMat('#A9DDA2', 0.72);
  const sageMid = toonMat('#88C684', 0.75);
  const peachPink = toonMat('#F9B8A2', 0.72);
  const peachLight = toonMat('#FFD0BE', 0.7);
  const canopyPuffs = [
    [0, 2.85, 0, 2.25, 1.65, 2.1, sageLight],
    [-0.95, 2.38, 0.38, 1.55, 1.25, 1.48, peachPink],
    [0.98, 2.32, 0.32, 1.52, 1.22, 1.45, peachLight],
    [-0.58, 2.48, -0.55, 1.55, 1.28, 1.5, sageMid],
    [0.68, 2.58, -0.45, 1.58, 1.32, 1.5, sageMid],
    [-0.25, 2.25, 0.68, 1.48, 1.2, 1.38, sageLight],
    [0.35, 3.22, 0.15, 1.38, 1.12, 1.35, sageLight]
  ];
  for (const [cx, cy, cz, sx, sy, sz, mat] of canopyPuffs) {
    addPart(g, sphereGeo, mat, cx * s, cy * s, cz * s, 0, 0, 0, sx * s, sy * s, sz * s);
  }

  // 빛나는 3D 입체 황금 별열매 5개 + 연두 새싹 잎사귀
  const starGeo = get3DStarGeo();
  const starMat = toonMat('#FFD54F', 0.28, 0.15, 0xFFB300, 0.75);
  const leafMat = toonMat('#B6E378', 0.65);
  const starSpots = [
    [0, 3.12, 0.96, 0],
    [-0.98, 2.42, 0.96, -0.35],
    [0.96, 2.38, 0.92, 0.35],
    [-0.22, 2.26, 1.28, -0.1],
    [0.52, 2.88, -0.95, Math.PI]
  ];
  for (const [sx, sy, sz, ry] of starSpots) {
    const st = addPart(g, starGeo, starMat, sx * s, sy * s, sz * s, 0, ry, 0, 0.82 * s, 0.82 * s, 0.82 * s);
    st.castShadow = true;
    addPart(g, sphereGeo, leafMat, (sx - 0.14) * s, (sy + 0.34) * s, sz * s, 0, 0, 0.45, 0.24 * s, 0.1 * s, 0.14 * s);
    addPart(g, sphereGeo, leafMat, (sx + 0.14) * s, (sy + 0.34) * s, sz * s, 0, 0, -0.45, 0.24 * s, 0.1 * s, 0.14 * s);
  }

  const auraLight = new THREE.PointLight(0xFFE382, 1.25 + level * 0.2, 14, 1.6);
  auraLight.position.set(0, 2.8 * s, 0.6);
  g.add(auraLight);
  g.userData = { interactKind: 'luca_arbor' };
  return g;
}

// ==================== 2-B. 커스텀 에셋 색감·조형 기반 3D 입체 건축물 & 정원 소품 빌더 ====================
function build3DRoyalHotel(parent, s = 1) {
  addContactShadow(parent, 4.6 * s, 4.0 * s, 0.018);
  const blushWall = toonMat('#F9C6D1', 0.72);
  const mintTrim = toonMat('#9EDAC6', 0.68);
  const creamTrim = toonMat('#FFF8EC', 0.74);
  const roseRoof = new THREE.MeshStandardMaterial({ map: getRoofShingleTexture('#EC8EA7', '#FFB8CB', '#C86B84'), roughness: 0.62 });
  const goldMat = toonMat('#F0C35A', 0.3, 0.32, 0xD99B26, 0.35);
  const warmGlass = toonMat('#FFF3BA', 0.22, 0.05, 0xFFD166, 0.85);

  // 크림 석조 기단 & 정면 계단
  addPart(parent, boxGeo, toonMat('#F6E9D7', 0.78), 0, 0.13 * s, 0, 0, 0, 0, 3.85 * s, 0.26 * s, 3.1 * s);
  addPart(parent, boxGeo, creamTrim, 0, 0.08 * s, 1.66 * s, 0, 0, 0, 1.45 * s, 0.16 * s, 0.42 * s);

  // 3층 본체(파스텔 핑크 벽체 + 민트 코너 기둥 + 층간 크림 몰딩)
  const totalH = 2.95 * s;
  addPart(parent, boxGeo, blushWall, 0, 0.26 * s + totalH * 0.5, 0, 0, 0, 0, 3.35 * s, totalH, 2.65 * s);
  for (const cx of [-1.62, -0.62, 0.62, 1.62]) {
    addPart(parent, boxGeo, mintTrim, cx * s, 0.26 * s + totalH * 0.5, 1.33 * s, 0, 0, 0, 0.16 * s, totalH, 0.08 * s);
  }
  for (const cx of [-1.62, 1.62]) {
    addPart(parent, boxGeo, mintTrim, cx * s, 0.26 * s + totalH * 0.5, -1.33 * s, 0, 0, 0, 0.16 * s, totalH, 0.08 * s);
  }
  for (const cy of [1.22, 2.2, 3.18]) {
    addPart(parent, boxGeo, creamTrim, 0, cy * s, 0, 0, 0, 0, 3.52 * s, 0.11 * s, 2.82 * s);
  }

  // 1층 아치형 민트 현관문 & 좌우 쇼윈도
  addPart(parent, boxGeo, creamTrim, 0, 0.72 * s, 1.36 * s, 0, 0, 0, 0.92 * s, 0.88 * s, 0.1 * s);
  addPart(parent, cylGeo, creamTrim, 0, 1.12 * s, 1.36 * s, Math.PI / 2, 0, 0, 0.92 * s, 0.1 * s, 0.92 * s);
  addPart(parent, boxGeo, mintTrim, 0, 0.7 * s, 1.4 * s, 0, 0, 0, 0.74 * s, 0.82 * s, 0.08 * s);
  addPart(parent, sphereGeo, goldMat, -0.08 * s, 0.68 * s, 1.46 * s, 0, 0, 0, 0.07 * s, 0.07 * s, 0.07 * s);
  addPart(parent, sphereGeo, goldMat, 0.08 * s, 0.68 * s, 1.46 * s, 0, 0, 0, 0.07 * s, 0.07 * s, 0.07 * s);

  for (const wx of [-1.12, 1.12]) {
    addPart(parent, boxGeo, creamTrim, wx * s, 0.76 * s, 1.35 * s, 0, 0, 0, 0.62 * s, 0.68 * s, 0.08 * s);
    addPart(parent, boxGeo, warmGlass, wx * s, 0.76 * s, 1.38 * s, 0, 0, 0, 0.48 * s, 0.54 * s, 0.06 * s);
  }

  // 2층 & 3층 아치 창문 + 크림 발코니 난간 + 파스텔 꽃화분
  for (const fy of [1.7, 2.66]) {
    for (const wx of [-1.12, 0, 1.12]) {
      const isCenter = wx === 0;
      const ww = (isCenter ? 0.78 : 0.6) * s;
      addPart(parent, boxGeo, creamTrim, wx * s, fy * s, 1.35 * s, 0, 0, 0, ww, 0.68 * s, 0.08 * s);
      addPart(parent, boxGeo, warmGlass, wx * s, fy * s, 1.38 * s, 0, 0, 0, ww * 0.78, 0.54 * s, 0.06 * s);
      // 발코니 & 플라워박스
      addPart(parent, boxGeo, creamTrim, wx * s, (fy - 0.34) * s, 1.46 * s, 0, 0, 0, ww + 0.12 * s, 0.12 * s, 0.24 * s);
      for (const fx of [-0.18, 0, 0.18]) {
        addPart(parent, sphereGeo, toonMat(fx === 0 ? '#FFE066' : '#FF85A6', 0.62), (wx + fx) * s, (fy - 0.23) * s, 1.5 * s, 0, 0, 0, 0.16 * s, 0.14 * s, 0.14 * s);
      }
    }
  }

  // 로즈핑크 입체 만사드 기와지붕(사면 경사 기와 + 크림 용마루) & 3D 골드 로얄 크라운 장식
  const mansardGeo = new THREE.CylinderGeometry(1.75 * s, 2.52 * s, 0.78 * s, 4);
  const mansard = addPart(parent, mansardGeo, roseRoof, 0, 3.62 * s, 0, 0, Math.PI / 4, 0, 1.08, 1, 0.86);
  mansard.castShadow = true;
  addPart(parent, boxGeo, creamTrim, 0, 4.03 * s, 0, 0, 0, 0, 2.18 * s, 0.09 * s, 1.68 * s);
  addPart(parent, boxGeo, roseRoof, 0, 4.1 * s, 0, 0, 0, 0, 1.96 * s, 0.08 * s, 1.48 * s);

  // 정면 아치형 페디먼트 & 중앙 황금 왕관(Crown)
  addPart(parent, cylGeo, creamTrim, 0, 3.55 * s, 1.25 * s, Math.PI / 2, 0, 0, 1.25 * s, 0.16 * s, 0.72 * s);
  addPart(parent, cylGeo, goldMat, 0, 4.16 * s, 0.72 * s, 0, 0, 0, 1.02 * s, 0.26 * s, 0.62 * s);
  for (const [kx, ky, rotZ] of [[-0.38, 4.42, 0.22], [-0.19, 4.48, 0.1], [0, 4.55, 0], [0.19, 4.48, -0.1], [0.38, 4.42, -0.22]]) {
    addPart(parent, coneGeo, goldMat, kx * s, ky * s, 0.74 * s, 0, 0, rotZ, 0.22 * s, 0.36 * s, 0.18 * s);
    addPart(parent, sphereGeo, goldMat, kx * s, (ky + 0.19) * s, 0.74 * s, 0, 0, 0, 0.11 * s, 0.11 * s, 0.11 * s);
  }
  addPart(parent, sphereGeo, toonMat('#FF86A8', 0.5), 0, 4.18 * s, 1.04 * s, 0, 0, 0, 0.26 * s, 0.24 * s, 0.12 * s);
}

function build3DCafeBooth(parent, s = 1) {
  addContactShadow(parent, 3.5 * s, 2.8 * s, 0.018);
  const mintPanel = toonMat('#A8DFC9', 0.7);
  const creamWall = toonMat('#FFF8EC', 0.74);
  const woodOak = toonMat('#CE9762', 0.68);
  const goldMat = toonMat('#ECC05B', 0.3, 0.3);
  const awningTex = new THREE.MeshStandardMaterial({ map: getStripedAwningTexture('#F59EB3', '#FFFDF8'), roughness: 0.65 });

  // 기단 & 파스텔 민트 웨인스코팅 카운터
  addPart(parent, boxGeo, toonMat('#F5E7D3', 0.78), 0, 0.09 * s, 0, 0, 0, 0, 2.85 * s, 0.18 * s, 2.05 * s);
  addPart(parent, boxGeo, mintPanel, 0, 0.52 * s, 0.12 * s, 0, 0, 0, 2.6 * s, 0.72 * s, 1.68 * s);
  for (const px of [-0.78, 0, 0.78]) {
    addPart(parent, boxGeo, creamWall, px * s, 0.52 * s, 0.97 * s, 0, 0, 0, 0.62 * s, 0.48 * s, 0.04 * s);
    addPart(parent, sphereGeo, goldMat, px * s, 0.52 * s, 1.01 * s, 0, 0, 0, 0.08 * s, 0.08 * s, 0.08 * s);
  }
  addPart(parent, boxGeo, woodOak, 0, 0.92 * s, 0.18 * s, 0, 0, 0, 2.74 * s, 0.1 * s, 1.82 * s);

  // 후면·측면 부스 벽체 & 원목 기둥
  addPart(parent, boxGeo, creamWall, 0, 1.52 * s, -0.56 * s, 0, 0, 0, 2.52 * s, 1.25 * s, 0.22 * s);
  for (const sx of [-1.18, 1.18]) {
    addPart(parent, cylGeo, creamWall, sx * s, 1.52 * s, 0.78 * s, 0, 0, 0, 0.16 * s, 1.18 * s, 0.16 * s);
  }

  // 카운터 위 아기자기한 세라믹 화분 3종 & 따뜻한 황동 랜턴
  for (const [bx, potCol, flCol] of [[-0.68, '#A9D6F5', '#FF8DA6'], [-0.08, '#FAD2DF', '#FFE066'], [0.55, '#CDEAC0', '#C9A8F5']]) {
    addPart(parent, cylGeo, toonMat(potCol, 0.55), bx * s, 1.09 * s, 0.55 * s, 0, 0, 0, 0.34 * s, 0.26 * s, 0.34 * s);
    addPart(parent, sphereGeo, toonMat('#7AC46A', 0.74), bx * s, 1.24 * s, 0.55 * s, 0, 0, 0, 0.36 * s, 0.18 * s, 0.36 * s);
    addPart(parent, sphereGeo, toonMat(flCol, 0.58), (bx - 0.06) * s, 1.34 * s, 0.58 * s, 0, 0, 0, 0.16 * s, 0.15 * s, 0.16 * s);
    addPart(parent, sphereGeo, toonMat('#FFF3B0', 0.58), (bx + 0.08) * s, 1.33 * s, 0.52 * s, 0, 0, 0, 0.14 * s, 0.14 * s, 0.14 * s);
  }
  addPart(parent, sphereGeo, toonMat('#FFF0A6', 0.22, 0.1, 0xFFCA4B, 1.2), 0.85 * s, 1.62 * s, 0.65 * s, 0, 0, 0, 0.24 * s, 0.28 * s, 0.24 * s);

  // 핑크·크림 스트라이프 경사 어닝 + 물결 프릴 마감
  addPart(parent, boxGeo, creamWall, 0, 2.15 * s, 0.05 * s, 0, 0, 0, 2.68 * s, 0.18 * s, 1.65 * s);
  addPart(parent, boxGeo, awningTex, 0, 2.18 * s, 0.36 * s, 0.34, 0, 0, 2.86 * s, 0.14 * s, 1.75 * s);
  for (let i = -4; i <= 4; i++) {
    const isPink = Math.abs(i) % 2 === 0;
    addPart(parent, cylGeo, toonMat(isPink ? '#F59EB3' : '#FFFDF8', 0.66), i * 0.3 * s, 1.88 * s, 1.12 * s, Math.PI / 2, 0, 0, 0.31 * s, 0.12 * s, 0.26 * s);
  }
}

function build3DFloralFountain(parent, s = 1) {
  addContactShadow(parent, 3.1 * s, 3.1 * s, 0.015);
  const marble = toonMat('#F8F1E5', 0.64);
  const goldRim = toonMat('#E8C067', 0.35, 0.25);
  const aquaWater = toonMat('#7BE0F2', 0.18, 0.08, 0x3BC2DE, 0.32, 0.9);
  const foam = toonMat('#E8FBFF', 0.25, 0, 0xBCEEFF, 0.45, 0.82);

  // 1단 대리석 수반 + 외곽 파스텔 꽃화환 장식
  addPart(parent, cylGeo, marble, 0, 0.16 * s, 0, 0, 0, 0, 2.48 * s, 0.32 * s, 2.48 * s);
  addPart(parent, cylGeo, goldRim, 0, 0.33 * s, 0, 0, 0, 0, 2.54 * s, 0.06 * s, 2.54 * s);
  addPart(parent, cylGeo, aquaWater, 0, 0.31 * s, 0, 0, 0, 0, 2.22 * s, 0.06 * s, 2.22 * s);
  const flowerCols = ['#FF9BB3', '#CDB6F0', '#FFE47A', '#9EE0C4'];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 1.28 * s;
    addPart(parent, sphereGeo, toonMat('#80C876', 0.76), Math.cos(a) * r, 0.12 * s, Math.sin(a) * r, 0, 0, 0, 0.36 * s, 0.18 * s, 0.36 * s);
    addPart(parent, sphereGeo, toonMat(flowerCols[i % 4], 0.58), Math.cos(a) * r, 0.22 * s, Math.sin(a) * r, 0, 0, 0, 0.22 * s, 0.18 * s, 0.22 * s);
  }

  // 2단 & 3단 조각 수반 + 떨어지는 물줄기
  addPart(parent, cylGeo, marble, 0, 0.66 * s, 0, 0, 0, 0, 0.56 * s, 0.68 * s, 0.56 * s);
  addPart(parent, cylGeo, marble, 0, 0.98 * s, 0, 0, 0, 0, 1.48 * s, 0.18 * s, 1.48 * s);
  addPart(parent, cylGeo, aquaWater, 0, 1.08 * s, 0, 0, 0, 0, 1.28 * s, 0.05 * s, 1.28 * s);
  addPart(parent, cylGeo, foam, 0, 0.65 * s, 0, 0, 0, 0, 1.36 * s, 0.64 * s, 1.36 * s);

  addPart(parent, cylGeo, marble, 0, 1.38 * s, 0, 0, 0, 0, 0.36 * s, 0.58 * s, 0.36 * s);
  addPart(parent, cylGeo, marble, 0, 1.64 * s, 0, 0, 0, 0, 0.86 * s, 0.14 * s, 0.86 * s);
  addPart(parent, cylGeo, foam, 0, 1.36 * s, 0, 0, 0, 0, 0.78 * s, 0.52 * s, 0.78 * s);
  addPart(parent, sphereGeo, foam, 0, 1.92 * s, 0, 0, 0, 0, 0.34 * s, 0.42 * s, 0.34 * s);
}

function build3DLavenderLamp(parent, s = 1, lights = null) {
  addContactShadow(parent, 1.2 * s, 1.2 * s, 0.015);
  const lav = toonMat('#CDB7EC', 0.66);
  const lavDark = toonMat('#B196DC', 0.7);
  const gold = toonMat('#EBC05E', 0.3, 0.32);
  const warmBulb = toonMat('#FFF4BE', 0.18, 0, 0xFFD060, 1.35);

  addPart(parent, cylGeo, lavDark, 0, 0.09 * s, 0, 0, 0, 0, 0.68 * s, 0.18 * s, 0.68 * s);
  addPart(parent, cylGeo, gold, 0, 0.2 * s, 0, 0, 0, 0, 0.54 * s, 0.06 * s, 0.54 * s);
  addPart(parent, coneGeo, lav, 0, 0.42 * s, 0, 0, 0, 0, 0.46 * s, 0.42 * s, 0.46 * s);
  addPart(parent, cylGeo, lav, 0, 1.08 * s, 0, 0, 0, 0, 0.16 * s, 1.05 * s, 0.16 * s);
  addPart(parent, cylGeo, gold, 0, 1.56 * s, 0, 0, 0, 0, 0.36 * s, 0.08 * s, 0.36 * s);

  // 6각 황금 랜턴 글라스 & 파스텔 라벤더 지붕 캡
  addPart(parent, cylGeo, warmBulb, 0, 1.82 * s, 0, 0, 0, 0, 0.46 * s, 0.44 * s, 0.46 * s);
  addPart(parent, coneGeo, lav, 0, 2.14 * s, 0, 0, 0, 0, 0.64 * s, 0.26 * s, 0.64 * s);
  addPart(parent, sphereGeo, gold, 0, 2.3 * s, 0, 0, 0, 0, 0.14 * s, 0.16 * s, 0.14 * s);
  for (const [fx, fz, fc] of [[-0.26, 0.2, '#FF96B2'], [0.26, 0.18, '#FFE066'], [0, 0.3, '#A6E2C8']]) {
    addPart(parent, sphereGeo, toonMat(fc, 0.6), fx * s, 0.18 * s, fz * s, 0, 0, 0, 0.16 * s, 0.14 * s, 0.16 * s);
  }
  const pl = new THREE.PointLight(0xFFD984, 1.15, 7.5, 1.7);
  pl.position.set(0, 1.82 * s, 0);
  parent.add(pl);
  if (lights) lights.push(pl);
}

function build3DFlowerPlanter(parent, s = 1) {
  addContactShadow(parent, 1.75 * s, 1.35 * s, 0.015);
  const cobbleWall = new THREE.MeshStandardMaterial({ map: getPastelCobbleTexture(1), roughness: 0.76 });
  const woodRim = toonMat('#CE945E', 0.68);
  addPart(parent, boxGeo, cobbleWall, 0, 0.22 * s, 0, 0, 0, 0, 1.32 * s, 0.44 * s, 0.92 * s);
  addPart(parent, boxGeo, woodRim, 0, 0.45 * s, 0, 0, 0, 0, 1.42 * s, 0.08 * s, 1.02 * s);
  addPart(parent, boxGeo, toonMat('#6D472A', 0.88), 0, 0.46 * s, 0, 0, 0, 0, 1.22 * s, 0.06 * s, 0.82 * s);

  for (const lx of [-0.36, 0, 0.36]) {
    addPart(parent, sphereGeo, toonMat('#7AC66C', 0.74), lx * s, 0.56 * s, 0, 0, 0, 0, 0.56 * s, 0.28 * s, 0.58 * s);
  }
  const blooms = [
    [-0.42, 0.7, 0.14, '#FF8FA8'], [-0.14, 0.74, -0.12, '#CDB4F0'], [0.16, 0.75, 0.14, '#FFE169'],
    [0.42, 0.7, -0.1, '#FF9BB6'], [0, 0.78, 0.02, '#FFF6D6'], [-0.28, 0.68, -0.18, '#FFE169'], [0.28, 0.69, 0.2, '#CDB4F0']
  ];
  for (const [bx, by, bz, col] of blooms) {
    addPart(parent, sphereGeo, toonMat(col, 0.55), bx * s, by * s, bz * s, 0, 0, 0, 0.23 * s, 0.2 * s, 0.23 * s);
  }
}

function build3DBonsaiTurtle(parent, s = 1) {
  addContactShadow(parent, 1.75 * s, 1.75 * s, 0.015);
  const skin = toonMat('#95BE7A', 0.72);
  const shell = toonMat('#6E6448', 0.74);
  const shellRim = toonMat('#EDE0C8', 0.72);
  const tux = toonMat('#3D3835', 0.76);
  const gold = toonMat('#ECC05B', 0.3, 0.35);
  const bark = toonMat('#9C683E', 0.76);

  for (const [lx, lz] of [[-0.42, 0.36], [0.42, 0.36], [-0.42, -0.36], [0.42, -0.36]]) {
    addPart(parent, sphereGeo, skin, lx * s, 0.16 * s, lz * s, 0, 0, 0, 0.32 * s, 0.26 * s, 0.36 * s);
  }
  // 턱시도 조끼 & 나비넥타이 & 등딱지
  addPart(parent, sphereGeo, tux, 0, 0.34 * s, 0.42 * s, 0, 0, 0, 0.56 * s, 0.36 * s, 0.42 * s);
  addPart(parent, sphereGeo, toonMat('#FFFFFF', 0.7), 0, 0.35 * s, 0.6 * s, 0, 0, 0, 0.26 * s, 0.24 * s, 0.12 * s);
  addPart(parent, boxGeo, gold, 0, 0.42 * s, 0.66 * s, 0, 0, 0, 0.2 * s, 0.09 * s, 0.06 * s);

  addPart(parent, cylGeo, shellRim, 0, 0.36 * s, -0.04 * s, 0, 0, 0, 1.24 * s, 0.12 * s, 1.34 * s);
  addPart(parent, sphereGeo, shell, 0, 0.52 * s, -0.04 * s, 0, 0, 0, 1.16 * s, 0.66 * s, 1.26 * s);

  // 귀여운 얼굴 & 황금 동글 안경
  addPart(parent, sphereGeo, skin, 0, 0.56 * s, 0.68 * s, 0, 0, 0, 0.48 * s, 0.44 * s, 0.48 * s);
  for (const ex of [-0.12, 0.12]) {
    addPart(parent, sphereGeo, toonMat('#2B1E19', 0.3), ex * s, 0.6 * s, 0.9 * s, 0, 0, 0, 0.08 * s, 0.08 * s, 0.08 * s);
    addPart(parent, cylGeo, gold, ex * s, 0.6 * s, 0.91 * s, Math.PI / 2, 0, 0, 0.16 * s, 0.03 * s, 0.16 * s);
  }

  // 등 위의 미니 분재 소나무
  addPart(parent, cylGeo, bark, 0, 0.98 * s, -0.06 * s, 0.12, 0, 0.18, 0.18 * s, 0.52 * s, 0.18 * s);
  addPart(parent, sphereGeo, toonMat('#5DA856', 0.74), 0.08 * s, 1.26 * s, -0.05 * s, 0, 0, 0, 0.72 * s, 0.3 * s, 0.62 * s);
  addPart(parent, sphereGeo, toonMat('#74BE68', 0.72), -0.16 * s, 1.42 * s, 0.04 * s, 0, 0, 0, 0.56 * s, 0.26 * s, 0.5 * s);
}

function build3DRedRoadster(parent, s = 1) {
  addContactShadow(parent, 2.2 * s, 2.5 * s, 0.015);
  const redGloss = toonMat('#DF332E', 0.24, 0.18);
  const chrome = toonMat('#EEF2F6', 0.18, 0.65);
  const leather = toonMat('#F6E4C8', 0.68);
  const tireMat = toonMat('#2C2B2E', 0.82);
  const lampGlow = toonMat('#FFF8CC', 0.15, 0, 0xFFE27A, 1.1);

  // 클래식 오픈카 차체 & 곡선 펜더
  addPart(parent, boxGeo, redGloss, 0, 0.36 * s, 0, 0, 0, 0, 1.32 * s, 0.38 * s, 2.16 * s);
  addPart(parent, sphereGeo, redGloss, 0, 0.48 * s, 0.62 * s, 0, 0, 0, 1.22 * s, 0.36 * s, 0.98 * s);
  addPart(parent, sphereGeo, redGloss, 0, 0.46 * s, -0.72 * s, 0, 0, 0, 1.2 * s, 0.34 * s, 0.82 * s);
  for (const [wx, wz] of [[-0.66, 0.66], [0.66, 0.66], [-0.66, -0.66], [0.66, -0.66]]) {
    addPart(parent, cylGeo, tireMat, wx * s, 0.24 * s, wz * s, 0, 0, Math.PI / 2, 0.48 * s, 0.2 * s, 0.48 * s);
    addPart(parent, cylGeo, chrome, (wx + Math.sign(wx) * 0.09) * s, 0.24 * s, wz * s, 0, 0, Math.PI / 2, 0.28 * s, 0.05 * s, 0.28 * s);
  }

  // 크롬 그릴·범퍼·동글 헤드라이트 & 크림 가죽 시트·윈드실드
  addPart(parent, cylGeo, chrome, 0, 0.38 * s, 1.09 * s, Math.PI / 2, 0, 0, 0.52 * s, 0.08 * s, 0.34 * s);
  addPart(parent, boxGeo, chrome, 0, 0.22 * s, 1.14 * s, 0, 0, 0, 1.28 * s, 0.08 * s, 0.1 * s);
  for (const hx of [-0.42, 0.42]) {
    addPart(parent, cylGeo, chrome, hx * s, 0.48 * s, 1.06 * s, Math.PI / 2, 0, 0, 0.24 * s, 0.12 * s, 0.24 * s);
    addPart(parent, sphereGeo, lampGlow, hx * s, 0.48 * s, 1.12 * s, 0, 0, 0, 0.18 * s, 0.18 * s, 0.08 * s);
  }
  addPart(parent, boxGeo, chrome, 0, 0.72 * s, 0.22 * s, -0.32, 0, 0, 1.12 * s, 0.32 * s, 0.05 * s);
  addPart(parent, boxGeo, toonMat('#BCE8FA', 0.16, 0.2, 0x000000, 0, 0.65), 0, 0.72 * s, 0.22 * s, -0.32, 0, 0, 1.02 * s, 0.26 * s, 0.03 * s);
  for (const sx of [-0.28, 0.28]) {
    addPart(parent, boxGeo, leather, sx * s, 0.52 * s, -0.18 * s, 0, 0, 0, 0.44 * s, 0.22 * s, 0.44 * s);
    addPart(parent, boxGeo, leather, sx * s, 0.68 * s, -0.36 * s, -0.15, 0, 0, 0.42 * s, 0.32 * s, 0.14 * s);
  }
}

function build3DBobaCup(parent, s = 1) {
  addContactShadow(parent, 0.72 * s, 0.72 * s, 0.012);
  addPart(parent, cylGeo, toonMat('#ECC89E', 0.48), 0, 0.26 * s, 0, 0, 0, 0, 0.42 * s, 0.5 * s, 0.42 * s);
  addPart(parent, sphereGeo, toonMat('#FFF8EC', 0.35, 0.05, 0x000000, 0, 0.88), 0, 0.5 * s, 0, 0, 0, 0, 0.43 * s, 0.24 * s, 0.43 * s);
  addPart(parent, cylGeo, toonMat('#FFFDF7', 0.5), 0, 0.51 * s, 0, 0, 0, 0, 0.46 * s, 0.04 * s, 0.46 * s);
  addPart(parent, cylGeo, toonMat('#F596B0', 0.5), 0.05 * s, 0.64 * s, 0, 0, 0, -0.18, 0.08 * s, 0.36 * s, 0.08 * s);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addPart(parent, sphereGeo, toonMat('#3B2216', 0.4), Math.cos(a) * 0.14 * s, 0.09 * s, Math.sin(a) * 0.14 * s, 0, 0, 0, 0.09 * s, 0.09 * s, 0.09 * s);
  }
}

function build3DMoneyCannon(parent, s = 1) {
  addContactShadow(parent, 1.25 * s, 1.25 * s, 0.014);
  const mint = toonMat('#92D8BE', 0.58);
  const gold = toonMat('#F0C35A', 0.28, 0.35);
  const wood = toonMat('#B87D4B', 0.72);
  addPart(parent, boxGeo, wood, 0, 0.22 * s, 0, 0, 0, 0, 0.48 * s, 0.18 * s, 0.62 * s);
  for (const wx of [-0.28, 0.28]) {
    addPart(parent, cylGeo, wood, wx * s, 0.22 * s, 0, 0, 0, Math.PI / 2, 0.44 * s, 0.08 * s, 0.44 * s);
    addPart(parent, cylGeo, gold, (wx + Math.sign(wx) * 0.04) * s, 0.22 * s, 0, 0, 0, Math.PI / 2, 0.2 * s, 0.04 * s, 0.2 * s);
  }
  addPart(parent, cylGeo, mint, 0, 0.46 * s, 0.06 * s, 1.05, 0, 0, 0.38 * s, 0.78 * s, 0.38 * s);
  addPart(parent, cylGeo, gold, 0, 0.65 * s, 0.39 * s, 1.05, 0, 0, 0.44 * s, 0.1 * s, 0.44 * s);
  addPart(parent, get3DStarGeo(), gold, 0, 0.56 * s, 0.12 * s, -0.5, 0, 0, 0.42 * s, 0.42 * s, 0.42 * s);
}

function build3DStarseaBoat(parent, s = 1) {
  const hullCream = toonMat('#FFF6E6', 0.68);
  const mintStripe = toonMat('#92D8BE', 0.66);
  const wood = toonMat('#C28654', 0.7);
  const gold = toonMat('#F0C35A', 0.3, 0.32, 0xDDA028, 0.3);
  const sailPink = toonMat('#FAD0DC', 0.72);

  addPart(parent, sphereGeo, hullCream, 0, 0.32 * s, 0, 0, 0, 0, 1.55 * s, 0.56 * s, 2.65 * s);
  addPart(parent, sphereGeo, mintStripe, 0, 0.42 * s, 0, 0, 0, 0, 1.6 * s, 0.18 * s, 2.7 * s);
  addPart(parent, cylGeo, wood, 0, 0.52 * s, 0, 0, 0, 0, 1.36 * s, 0.08 * s, 2.35 * s);
  addPart(parent, cylGeo, wood, 0, 1.45 * s, 0.1 * s, 0, 0, 0, 0.12 * s, 1.85 * s, 0.12 * s);
  addPart(parent, sphereGeo, sailPink, 0, 1.52 * s, 0.25 * s, 0, 0, 0, 1.35 * s, 1.25 * s, 0.28 * s);
  addPart(parent, get3DStarGeo(), gold, 0, 1.52 * s, 0.4 * s, 0, 0, 0, 0.68 * s, 0.68 * s, 0.68 * s);
  addPart(parent, get3DStarGeo(), gold, 0, 2.48 * s, 0.1 * s, 0, 0, 0, 0.42 * s, 0.42 * s, 0.42 * s);
}

function addShutterWindow(parent, x, y, z, s = 1, rotY = 0, hasFlowerBox = true) {
  const wg = new THREE.Group();
  wg.position.set(x, y, z);
  wg.rotation.y = rotY;
  const stoneTrim = toonMat('#F3DEC4', 0.76);
  const skyGlass = toonMat('#8EC2E2', 0.24, 0.12, 0x5A9EC8, 0.22);
  const creamMullion = toonMat('#FFFDF7', 0.7);
  const sageShutter = toonMat('#9FC08D', 0.7);
  const terraPot = toonMat('#D9784E', 0.74);

  addPart(wg, boxGeo, stoneTrim, 0, 0.34 * s, 0.02 * s, 0, 0, 0, 0.72 * s, 0.14 * s, 0.08 * s);
  addPart(wg, boxGeo, creamMullion, 0, 0, 0.02 * s, 0, 0, 0, 0.56 * s, 0.66 * s, 0.06 * s);
  addPart(wg, boxGeo, skyGlass, 0, 0, 0.035 * s, 0, 0, 0, 0.46 * s, 0.56 * s, 0.05 * s);
  addPart(wg, boxGeo, creamMullion, 0, 0.02 * s, 0.065 * s, 0, 0, 0, 0.48 * s, 0.04 * s, 0.03 * s);
  addPart(wg, boxGeo, creamMullion, 0, 0, 0.065 * s, 0, 0, 0, 0.04 * s, 0.58 * s, 0.03 * s);
  // 좌우 세이지 루버 셔터
  addPart(wg, boxGeo, sageShutter, -0.4 * s, 0, 0.05 * s, 0, 0.18, 0, 0.22 * s, 0.66 * s, 0.05 * s);
  addPart(wg, boxGeo, sageShutter, 0.4 * s, 0, 0.05 * s, 0, -0.18, 0, 0.22 * s, 0.66 * s, 0.05 * s);

  if (hasFlowerBox) {
    addPart(wg, boxGeo, terraPot, 0, -0.36 * s, 0.1 * s, 0, 0, 0, 0.64 * s, 0.16 * s, 0.18 * s);
    for (const [fx, col] of [[-0.18, '#FF96B2'], [0, '#FFF1B8'], [0.18, '#FFA3BD']]) {
      addPart(wg, sphereGeo, toonMat('#7AC26B', 0.74), fx * s, -0.26 * s, 0.13 * s, 0, 0, 0, 0.2 * s, 0.14 * s, 0.16 * s);
      addPart(wg, sphereGeo, toonMat(col, 0.55), fx * s, -0.2 * s, 0.15 * s, 0, 0, 0, 0.16 * s, 0.15 * s, 0.15 * s);
    }
  }
  parent.add(wg);
}

function build3DProvenceVilla(parent, s = 1) {
  addContactShadow(parent, 4.7 * s, 4.1 * s, 0.018);
  const apricotWall = new THREE.MeshStandardMaterial({ map: getWallStuccoTexture('#FAD5B8'), roughness: 0.76 });
  const stoneQuoin = toonMat('#F0DAC0', 0.78);
  const terraRoof = new THREE.MeshStandardMaterial({ map: getTerracottaTileTexture(2), roughness: 0.64 });
  const terraRidge = toonMat('#DC744B', 0.66);
  const sageDoor = toonMat('#9AB889', 0.68);
  const ironRail = toonMat('#4B3933', 0.55, 0.25);
  const goldKnob = toonMat('#EBC05B', 0.28, 0.38);

  // 석조 기단 & 입구 계단
  addPart(parent, boxGeo, stoneQuoin, 0, 0.11 * s, 0, 0, 0, 0, 3.76 * s, 0.22 * s, 3.05 * s);
  addPart(parent, boxGeo, stoneQuoin, 0, 0.07 * s, 1.65 * s, 0, 0, 0, 1.38 * s, 0.14 * s, 0.42 * s);

  // 2층 살구·크림 회반죽 본체 + 모서리 코인스톤(Quoins) 블록
  const wallH = 2.58 * s;
  addPart(parent, boxGeo, apricotWall, 0, 0.22 * s + wallH * 0.5, 0, 0, 0, 0, 3.45 * s, wallH, 2.75 * s);
  for (let q = 0; q < 7; q++) {
    const qy = (0.38 + q * 0.36) * s;
    const qw = (q % 2 === 0 ? 0.28 : 0.2) * s;
    for (const [qx, qz] of [[-1.66, 1.34], [1.66, 1.34], [-1.66, -1.34], [1.66, -1.34]]) {
      addPart(parent, boxGeo, stoneQuoin, qx * s, qy, qz * s, 0, 0, 0, qw, 0.24 * s, 0.18 * s);
    }
  }

  // 테라코타 기와 박공지붕 + 용마루 배럴 기와 + 우측 굴뚝
  addGabledRoof(parent, 3.55 * s, 2.86 * s, 2.76 * s, 1.18 * s, terraRoof, terraRidge);
  for (let r = -5; r <= 5; r++) {
    addPart(parent, cylGeo, terraRidge, r * 0.3 * s, 2.82 * s, 1.56 * s, Math.PI / 2, 0, 0, 0.2 * s, 0.22 * s, 0.2 * s);
  }
  addPart(parent, boxGeo, stoneQuoin, 1.08 * s, 3.68 * s, -0.35 * s, 0, 0, 0, 0.52 * s, 0.92 * s, 0.52 * s);
  addPart(parent, boxGeo, terraRidge, 1.08 * s, 4.18 * s, -0.35 * s, 0, 0, 0, 0.62 * s, 0.12 * s, 0.62 * s);

  // 1층 아치형 세이지 현관문 + 석조 아치 테두리 + 라벤더 테라코타 화분 2개
  addPart(parent, boxGeo, stoneQuoin, 0, 0.82 * s, 1.38 * s, 0, 0, 0, 0.98 * s, 1.2 * s, 0.1 * s);
  addPart(parent, cylGeo, stoneQuoin, 0, 1.38 * s, 1.38 * s, Math.PI / 2, 0, 0, 0.98 * s, 0.1 * s, 0.98 * s);
  addPart(parent, boxGeo, sageDoor, 0, 0.78 * s, 1.41 * s, 0, 0, 0, 0.76 * s, 1.14 * s, 0.08 * s);
  addPart(parent, cylGeo, sageDoor, 0, 1.34 * s, 1.41 * s, Math.PI / 2, 0, 0, 0.76 * s, 0.08 * s, 0.76 * s);
  addPart(parent, sphereGeo, goldKnob, 0.24 * s, 0.78 * s, 1.48 * s, 0, 0, 0, 0.09 * s, 0.09 * s, 0.09 * s);

  for (const lx of [-0.62, 0.62]) {
    addPart(parent, cylGeo, toonMat('#D9784E', 0.74), lx * s, 0.3 * s, 1.62 * s, 0, 0, 0, 0.36 * s, 0.34 * s, 0.36 * s);
    addPart(parent, sphereGeo, toonMat('#7AC26B', 0.74), lx * s, 0.49 * s, 1.62 * s, 0, 0, 0, 0.34 * s, 0.18 * s, 0.34 * s);
    for (const ox of [-0.08, 0, 0.08]) {
      addPart(parent, coneGeo, toonMat('#9B7BE8', 0.62), (lx + ox) * s, 0.66 * s, 1.62 * s, 0, 0, ox * -1.2, 0.11 * s, 0.28 * s, 0.11 * s);
    }
  }

  // 1층·2층·측면 세이지 셔터 창문 & 2층 돌출 단조 철제 발코니
  addShutterWindow(parent, -1.14 * s, 0.88 * s, 1.38 * s, s, 0, true);
  addShutterWindow(parent, 1.14 * s, 0.88 * s, 1.38 * s, s, 0, true);
  addShutterWindow(parent, -1.14 * s, 2.04 * s, 1.38 * s, s, 0, true);
  addShutterWindow(parent, 1.14 * s, 2.04 * s, 1.38 * s, s, 0, true);
  addShutterWindow(parent, 1.73 * s, 0.88 * s, 0, s * 0.92, Math.PI / 2, true);
  addShutterWindow(parent, 1.73 * s, 2.04 * s, 0, s * 0.92, Math.PI / 2, true);

  // 2층 중앙 프렌치 창문 & 돌출 철제 난간 발코니 + 덩굴 꽃
  addShutterWindow(parent, 0, 2.06 * s, 1.38 * s, s * 1.1, 0, false);
  addPart(parent, boxGeo, stoneQuoin, 0, 1.64 * s, 1.56 * s, 0, 0, 0, 1.38 * s, 0.12 * s, 0.42 * s);
  addPart(parent, boxGeo, ironRail, 0, 2.02 * s, 1.74 * s, 0, 0, 0, 1.34 * s, 0.05 * s, 0.05 * s);
  for (let b = -3; b <= 3; b++) {
    addPart(parent, cylGeo, ironRail, b * 0.21 * s, 1.84 * s, 1.74 * s, 0, 0, 0, 0.04 * s, 0.36 * s, 0.04 * s);
  }
  for (const [fx, fy, fc] of [[-0.42, 1.98, '#FF94B2'], [-0.26, 1.9, '#FFE8A6'], [0.34, 1.76, '#FF94B2'], [0.48, 1.68, '#7AC26B']]) {
    addPart(parent, sphereGeo, toonMat(fc, 0.58), fx * s, fy * s, 1.78 * s, 0, 0, 0, 0.2 * s, 0.18 * s, 0.16 * s);
  }
}

function build3DCutawayCafe(parent, s = 1, lights = null) {
  addContactShadow(parent, 4.4 * s, 4.0 * s, 0.018);
  const sageWall = toonMat('#AECBB2', 0.72);
  const creamPlaster = toonMat('#FBF0DE', 0.76);
  const stoneCurb = toonMat('#F2DFC6', 0.78);
  const woodOak = toonMat('#CE9258', 0.66);
  const goldMat = toonMat('#EDC058', 0.26, 0.38);
  const warmBulb = toonMat('#FFF4BE', 0.16, 0, 0xFFD166, 1.35);
  const checkFloor = new THREE.MeshStandardMaterial({ map: getCheckerTileTexture('#FBF2E3', '#BDD4E6', 3), roughness: 0.68 });
  const sageShingle = new THREE.MeshStandardMaterial({ map: getRoofShingleTexture('#9EC0A4', '#BEDBC2', '#7BA082'), roughness: 0.64 });
  const awningStripe = new THREE.MeshStandardMaterial({ map: getStripedAwningTexture('#F5A2B4', '#FFF6EA'), roughness: 0.64 });

  // 크림 석조 연석 기단 & 파우더블루·크림 체크무늬 카페 타일 바닥
  addPart(parent, boxGeo, stoneCurb, 0, 0.1 * s, 0, 0, 0, 0, 3.68 * s, 0.2 * s, 3.25 * s);
  addPart(parent, boxGeo, checkFloor, -0.15 * s, 0.21 * s, 0.05 * s, 0, 0, 0, 3.3 * s, 0.04 * s, 2.9 * s);

  // 커트어웨이 뒷벽(-z) & 좌벽(-x) + 아치 창문 & 아이비 덩굴
  addPart(parent, boxGeo, sageWall, 0, 1.42 * s, -1.46 * s, 0, 0, 0, 3.55 * s, 2.45 * s, 0.2 * s);
  addPart(parent, boxGeo, creamPlaster, 0, 1.42 * s, -1.35 * s, 0, 0, 0, 3.35 * s, 2.35 * s, 0.05 * s);
  addPart(parent, boxGeo, sageWall, -1.68 * s, 1.42 * s, -0.05 * s, 0, 0, 0, 0.2 * s, 2.45 * s, 2.95 * s);
  addPart(parent, boxGeo, creamPlaster, -1.56 * s, 1.42 * s, -0.05 * s, 0, 0, 0, 0.05 * s, 2.35 * s, 2.75 * s);
  addPart(parent, boxGeo, warmBulb, -1.52 * s, 1.52 * s, -0.25 * s, 0, 0, 0, 0.04 * s, 0.88 * s, 0.72 * s);
  addPart(parent, boxGeo, woodOak, -1.46 * s, 1.04 * s, -0.25 * s, 0, 0, 0, 0.18 * s, 0.08 * s, 0.86 * s);
  for (let iv = 0; iv < 5; iv++) {
    addPart(parent, sphereGeo, toonMat('#7EBB6E', 0.72), -1.76 * s, (2.25 - iv * 0.26) * s, (1.15 - iv * 0.12) * s, 0, 0, 0, 0.24 * s, 0.18 * s, 0.22 * s);
  }

  // 좌측 전면 베이커리 출입구 윙(-x) + 우측(+x)·전면(+z)이 시원하게 열린 3D 커트어웨이 구조!
  addPart(parent, boxGeo, sageWall, -1.12 * s, 1.25 * s, 0.55 * s, 0, 0, 0, 1.28 * s, 2.1 * s, 1.95 * s);
  addPart(parent, boxGeo, creamPlaster, -0.78 * s, 0.86 * s, 1.54 * s, 0, 0, 0, 0.68 * s, 1.18 * s, 0.08 * s);
  addPart(parent, boxGeo, toonMat('#8EB394', 0.68), -0.78 * s, 0.84 * s, 1.57 * s, 0, 0, 0, 0.54 * s, 1.1 * s, 0.06 * s);
  addPart(parent, boxGeo, warmBulb, -1.42 * s, 1.06 * s, 1.55 * s, 0, 0, 0, 0.52 * s, 0.68 * s, 0.06 * s);
  addPart(parent, boxGeo, awningStripe, -1.12 * s, 1.88 * s, 1.72 * s, 0.42, 0, 0, 1.38 * s, 0.12 * s, 0.76 * s);
  for (let f = -2; f <= 2; f++) {
    addPart(parent, cylGeo, toonMat(Math.abs(f) % 2 === 0 ? '#F5A2B4' : '#FFF6EA', 0.66), (-1.12 + f * 0.26) * s, 1.72 * s, 2.02 * s, Math.PI / 2, 0, 0, 0.26 * s, 0.1 * s, 0.2 * s);
  }

  // 커트어웨이 세이지 민트 지붕 + 원목 노출 대들보 + 황금 펜던트 조명 2구
  addPart(parent, boxGeo, sageShingle, 0.25 * s, 2.76 * s, -0.62 * s, 0.26, 0, 0, 3.55 * s, 0.18 * s, 1.95 * s);
  addPart(parent, boxGeo, sageShingle, -1.12 * s, 2.48 * s, 0.52 * s, 0.3, 0, 0.18, 1.45 * s, 0.18 * s, 2.1 * s);
  addPart(parent, boxGeo, stoneCurb, -1.05 * s, 3.02 * s, -0.65 * s, 0, 0, 0, 0.46 * s, 0.52 * s, 0.46 * s);
  addPart(parent, boxGeo, woodOak, 0.2 * s, 2.38 * s, -0.45 * s, 0, 0, 0, 2.95 * s, 0.18 * s, 0.18 * s);
  for (const lx of [0.15, 1.05]) {
    addPart(parent, cylGeo, goldMat, lx * s, 2.15 * s, -0.45 * s, 0, 0, 0, 0.05 * s, 0.38 * s, 0.05 * s);
    addPart(parent, sphereGeo, goldMat, lx * s, 1.94 * s, -0.45 * s, 0, 0, 0, 0.42 * s, 0.22 * s, 0.42 * s);
    addPart(parent, sphereGeo, warmBulb, lx * s, 1.86 * s, -0.45 * s, 0, 0, 0, 0.24 * s, 0.16 * s, 0.24 * s);
  }
  const cafePl = new THREE.PointLight(0xFFD685, 1.25, 8, 1.7);
  cafePl.position.set(0.55 * s, 1.9 * s, 0.2 * s);
  parent.add(cafePl);
  if (lights) lights.push(cafePl);

  // 커트어웨이 내부(우측 개방): 민트 베이커리 카운터 + 크루아상 유리 쇼케이스 + 에스프레소 머신 + 원형 테이블 2조
  addPart(parent, boxGeo, sageWall, 0.55 * s, 0.56 * s, -0.82 * s, 0, 0, 0, 1.95 * s, 0.68 * s, 0.68 * s);
  addPart(parent, boxGeo, woodOak, 0.55 * s, 0.92 * s, -0.8 * s, 0, 0, 0, 2.06 * s, 0.08 * s, 0.76 * s);
  addPart(parent, boxGeo, toonMat('#FFF6E0', 0.2, 0.1, 0xFFE299, 0.45, 0.72), 0.92 * s, 1.18 * s, -0.76 * s, 0, 0, 0, 0.88 * s, 0.46 * s, 0.48 * s);
  for (const cx of [0.66, 0.92, 1.16]) {
    addPart(parent, sphereGeo, toonMat('#E5943C', 0.55), cx * s, 1.22 * s, -0.76 * s, 0, 0, 0, 0.18 * s, 0.11 * s, 0.12 * s);
    addPart(parent, sphereGeo, toonMat('#FF9EB5', 0.55), cx * s, 1.04 * s, -0.76 * s, 0, 0, 0, 0.15 * s, 0.12 * s, 0.15 * s);
  }
  addPart(parent, boxGeo, toonMat('#92BA9A', 0.5), 0.02 * s, 1.16 * s, -0.82 * s, 0, 0, 0, 0.44 * s, 0.42 * s, 0.38 * s);

  for (const [tx, tz] of [[0.25, 0.32], [1.08, 0.78]]) {
    addPart(parent, cylGeo, goldMat, tx * s, 0.24 * s, tz * s, 0, 0, 0, 0.32 * s, 0.05 * s, 0.32 * s);
    addPart(parent, cylGeo, woodOak, tx * s, 0.5 * s, tz * s, 0, 0, 0, 0.09 * s, 0.52 * s, 0.09 * s);
    addPart(parent, cylGeo, woodOak, tx * s, 0.76 * s, tz * s, 0, 0, 0, 0.62 * s, 0.07 * s, 0.62 * s);
    addPart(parent, sphereGeo, toonMat('#FF9BB4', 0.58), tx * s, 0.9 * s, tz * s, 0, 0, 0, 0.2 * s, 0.18 * s, 0.2 * s);
    for (const ox of [-0.42, 0.42]) {
      addPart(parent, cylGeo, toonMat('#A9C6DE', 0.68), (tx + ox) * s, 0.48 * s, tz * s, 0, 0, 0, 0.32 * s, 0.08 * s, 0.32 * s);
      addPart(parent, cylGeo, woodOak, (tx + ox) * s, 0.32 * s, tz * s, 0, 0, 0, 0.08 * s, 0.28 * s, 0.08 * s);
    }
  }
}

function build3DLittlePrinceHall(parent, s = 1, lights = null) {
  addContactShadow(parent, 4.8 * s, 4.2 * s, 0.018);
  const creamStone = toonMat('#F9EFE0', 0.72);
  const powderBlue = toonMat('#9DC0DC', 0.66);
  const blueDoor = toonMat('#85AED0', 0.62);
  const goldDome = toonMat('#EDC054', 0.24, 0.42, 0xD89B22, 0.28);
  const warmGlass = toonMat('#FFF2B6', 0.2, 0.08, 0xFFD060, 0.95);

  // 원형·타원형 크림 석조 기단 + 정면 3단 계단 + 장미 석조 화병 2조
  addPart(parent, cylGeo, toonMat('#EFE0CA', 0.78), 0, 0.12 * s, 0, 0, 0, 0, 4.15 * s, 0.24 * s, 3.45 * s);
  addPart(parent, boxGeo, creamStone, 0, 0.1 * s, 1.56 * s, 0, 0, 0, 1.48 * s, 0.2 * s, 0.48 * s);

  // 중앙 본관 & 좌우 곡선 윙(파우더블루 벽체 + 크림 기둥 + 아치 창문)
  addPart(parent, cylGeo, powderBlue, 0, 1.32 * s, 0, 0, 0, 0, 3.68 * s, 2.15 * s, 2.75 * s);
  addPart(parent, boxGeo, powderBlue, 0, 1.38 * s, 0.18 * s, 0, 0, 0, 2.25 * s, 2.28 * s, 2.55 * s);
  for (const px of [-1.05, -0.56, 0.56, 1.05]) {
    addPart(parent, cylGeo, creamStone, px * s, 1.36 * s, 1.46 * s, 0, 0, 0, 0.24 * s, 2.22 * s, 0.24 * s);
    addPart(parent, cylGeo, goldDome, px * s, 2.38 * s, 1.46 * s, 0, 0, 0, 0.29 * s, 0.08 * s, 0.29 * s);
    addPart(parent, cylGeo, goldDome, px * s, 0.34 * s, 1.46 * s, 0, 0, 0, 0.29 * s, 0.08 * s, 0.29 * s);
  }
  addPart(parent, boxGeo, creamStone, 0, 2.52 * s, 0.12 * s, 0, 0, 0, 3.78 * s, 0.14 * s, 2.86 * s);

  // 정면 파우더블루 아치 양문 + 황금 손잡이 + 전구 가랜드 + 장미 화병
  addPart(parent, boxGeo, creamStone, 0, 1.05 * s, 1.48 * s, 0, 0, 0, 1.08 * s, 1.62 * s, 0.1 * s);
  addPart(parent, boxGeo, blueDoor, 0, 1.02 * s, 1.52 * s, 0, 0, 0, 0.88 * s, 1.52 * s, 0.08 * s);
  addPart(parent, boxGeo, goldDome, -0.06 * s, 0.96 * s, 1.58 * s, 0, 0, 0, 0.05 * s, 0.26 * s, 0.05 * s);
  addPart(parent, boxGeo, goldDome, 0.06 * s, 0.96 * s, 1.58 * s, 0, 0, 0, 0.05 * s, 0.26 * s, 0.05 * s);
  for (const wx of [-1.42, 1.42]) {
    addPart(parent, boxGeo, warmGlass, wx * s, 1.28 * s, 1.22 * s, 0, 0, 0, 0.56 * s, 1.12 * s, 0.08 * s);
  }
  for (let b = -3; b <= 3; b++) {
    addPart(parent, sphereGeo, warmGlass, b * 0.22 * s, (2.06 - Math.abs(b) * 0.04) * s, 1.58 * s, 0, 0, 0, 0.1 * s, 0.1 * s, 0.1 * s);
  }
  for (const ux of [-0.78, 0.78]) {
    addPart(parent, cylGeo, creamStone, ux * s, 0.38 * s, 1.68 * s, 0, 0, 0, 0.44 * s, 0.36 * s, 0.44 * s);
    addPart(parent, sphereGeo, toonMat('#7AC26B', 0.74), ux * s, 0.62 * s, 1.68 * s, 0, 0, 0, 0.48 * s, 0.24 * s, 0.48 * s);
    for (const [ox, oz] of [[-0.1, 0.06], [0.1, 0.06], [0, -0.08]]) {
      addPart(parent, sphereGeo, toonMat('#FF92AE', 0.55), (ux + ox) * s, 0.74 * s, (1.68 + oz) * s, 0, 0, 0, 0.19 * s, 0.17 * s, 0.19 * s);
    }
  }

  // 상단 원형 채광 드럼 & 황금 리브 돔 + 3D 황금 별 꼭대기
  addPart(parent, cylGeo, creamStone, 0, 2.92 * s, 0, 0, 0, 0, 2.15 * s, 0.68 * s, 2.15 * s);
  addPart(parent, sphereGeo, goldDome, 0, 3.26 * s, 0, 0, 0, 0, 2.08 * s, 1.48 * s, 2.08 * s);
  addPart(parent, sphereGeo, goldDome, 0, 4.06 * s, 0, 0, 0, 0, 0.32 * s, 0.22 * s, 0.32 * s);
  addPart(parent, get3DStarGeo(), goldDome, 0, 4.46 * s, 0, 0, 0, 0, 0.96 * s, 0.96 * s, 0.96 * s);

  const pl = new THREE.PointLight(0xFFE094, 1.2, 8.5, 1.7);
  pl.position.set(0, 2.1 * s, 1.8 * s);
  parent.add(pl);
  if (lights) lights.push(pl);
}

function build3DTerraceBistro(parent, s = 1, lights = null) {
  addContactShadow(parent, 4.5 * s, 4.4 * s, 0.018);
  const butterWall = new THREE.MeshStandardMaterial({ map: getWallStuccoTexture('#FCE5A6'), roughness: 0.76 });
  const stonePatio = toonMat('#EED8BA', 0.78);
  const terraRoof = new THREE.MeshStandardMaterial({ map: getTerracottaTileTexture(2), roughness: 0.64 });
  const terraTrim = toonMat('#DC744B', 0.68);
  const sageDoor = toonMat('#9AB889', 0.68);
  const ironRail = toonMat('#4B3933', 0.55, 0.25);
  const parasolTex = new THREE.MeshStandardMaterial({ map: getStripedAwningTexture('#F5A2B4', '#FFF8EA'), roughness: 0.65 });

  // 넓은 석조 야외 테라스 바닥 + 2층 버터크림 본체
  addPart(parent, boxGeo, stonePatio, 0, 0.1 * s, 0.22 * s, 0, 0, 0, 3.72 * s, 0.2 * s, 3.65 * s);
  addPart(parent, boxGeo, butterWall, 0, 1.42 * s, -0.35 * s, 0, 0, 0, 3.35 * s, 2.45 * s, 2.35 * s);
  addGabledRoof(parent, 3.48 * s, 2.48 * s, 2.62 * s, 1.08 * s, terraRoof, terraTrim);
  addPart(parent, boxGeo, butterWall, 0.95 * s, 3.46 * s, -0.55 * s, 0, 0, 0, 0.52 * s, 0.68 * s, 0.42 * s);

  // 1층 세이지 도어 + 벽부 랜턴 + 2층 단조 발코니 + 장미 덩굴
  addPart(parent, boxGeo, sageDoor, -0.78 * s, 0.82 * s, 0.84 * s, 0, 0, 0, 0.78 * s, 1.24 * s, 0.08 * s);
  addShutterWindow(parent, 0.56 * s, 0.88 * s, 0.84 * s, s * 1.05, 0, false);
  addShutterWindow(parent, -1.05 * s, 1.98 * s, 0.84 * s, s * 0.92, 0, true);
  addShutterWindow(parent, 0, 2.0 * s, 0.84 * s, s * 1.05, 0, false);
  addShutterWindow(parent, 1.05 * s, 1.98 * s, 0.84 * s, s * 0.92, 0, true);
  addPart(parent, boxGeo, terraTrim, 0, 1.58 * s, 1.02 * s, 0, 0, 0, 1.42 * s, 0.1 * s, 0.38 * s);
  addPart(parent, boxGeo, ironRail, 0, 1.92 * s, 1.18 * s, 0, 0, 0, 1.38 * s, 0.05 * s, 0.05 * s);

  // 전면 테라스 핑크·크림 스트라이프 파라솔 & 야외 비스트로 테이블 세트
  addPart(parent, cylGeo, toonMat('#C78D52', 0.65), 0.75 * s, 0.95 * s, 1.45 * s, 0, 0, 0, 0.09 * s, 1.55 * s, 0.09 * s);
  addPart(parent, coneGeo, parasolTex, 0.75 * s, 1.72 * s, 1.45 * s, 0, 0, 0, 1.52 * s, 0.46 * s, 1.52 * s);
  for (const tx of [-0.08, 0.82]) {
    addPart(parent, cylGeo, toonMat('#FFF6E5', 0.68), tx * s, 0.62 * s, 1.45 * s, 0, 0, 0, 0.56 * s, 0.06 * s, 0.56 * s);
    addPart(parent, cylGeo, toonMat('#C78D52', 0.68), tx * s, 0.4 * s, 1.45 * s, 0, 0, 0, 0.08 * s, 0.42 * s, 0.08 * s);
    addPart(parent, sphereGeo, toonMat('#FF98B4', 0.58), tx * s, 0.74 * s, 1.45 * s, 0, 0, 0, 0.18 * s, 0.16 * s, 0.18 * s);
  }
  const pl = new THREE.PointLight(0xFFD984, 1.05, 7, 1.7);
  pl.position.set(-0.2 * s, 1.25 * s, 1.3 * s);
  parent.add(pl);
  if (lights) lights.push(pl);
}

function build3DRoseArch(parent, s = 1) {
  addContactShadow(parent, 2.3 * s, 1.6 * s, 0.015);
  const creamWood = toonMat('#F6E5C8', 0.7);
  const sageLattice = toonMat('#9DC292', 0.72);
  const goldStud = toonMat('#ECC058', 0.3, 0.35);
  const leafMat = toonMat('#7AC06A', 0.72);

  // 파스텔 징검다리 돌길
  for (const [sx, sz, isBlue] of [[0, 0.62, false], [-0.08, 0.18, true], [0.06, -0.26, false], [-0.05, -0.68, true]]) {
    addPart(parent, cylGeo, toonMat(isBlue ? '#BDCEE0' : '#F3E2C6', 0.78), sx * s, 0.03 * s, sz * s, 0, 0, 0, 0.62 * s, 0.05 * s, 0.42 * s);
  }

  // 좌우 크림 원목 아치 기둥 + 세이지 격자
  for (const side of [-1, 1]) {
    const px = side * 0.82 * s;
    addPart(parent, boxGeo, creamWood, px, 0.72 * s, 0.18 * s, 0, 0, 0, 0.14 * s, 1.42 * s, 0.14 * s);
    addPart(parent, boxGeo, creamWood, px, 0.72 * s, -0.18 * s, 0, 0, 0, 0.14 * s, 1.42 * s, 0.14 * s);
    addPart(parent, boxGeo, sageLattice, px, 0.72 * s, 0, 0, 0, 0, 0.06 * s, 1.32 * s, 0.28 * s);
    addPart(parent, boxGeo, creamWood, px, 1.42 * s, 0, 0, 0, 0, 0.22 * s, 0.12 * s, 0.5 * s);
    addPart(parent, sphereGeo, goldStud, px, 1.42 * s, 0.26 * s, 0, 0, 0, 0.07 * s, 0.07 * s, 0.07 * s);
  }

  // 상단 반원형 아치 & 만개한 핑크·라벤더 입체 장미꽃
  const archGeo = new THREE.TorusGeometry(0.82 * s, 0.08 * s, 10, 24, Math.PI);
  addPart(parent, archGeo, creamWood, 0, 1.42 * s, 0.16 * s, 0, 0, 0, 1, 1, 1);
  addPart(parent, archGeo, sageLattice, 0, 1.42 * s, -0.14 * s, 0, 0, 0, 1, 1, 1);
  addPart(parent, boxGeo, creamWood, 0, 2.24 * s, 0.02 * s, 0, 0, 0, 0.2 * s, 0.24 * s, 0.46 * s);

  const roses = [
    [-0.86, 0.58, 0.22, '#FF96B4', 0.26], [-0.84, 0.92, 0.2, '#C8ACF0', 0.22],
    [-0.76, 1.68, 0.22, '#FF96B4', 0.28], [-0.42, 2.15, 0.2, '#C8ACF0', 0.26],
    [-0.08, 2.34, 0.22, '#FF92B0', 0.3], [0.36, 2.22, 0.2, '#C8ACF0', 0.24],
    [0.78, 1.76, 0.2, '#C8ACF0', 0.23], [0.86, 1.05, 0.22, '#FF96B4', 0.27],
    [0.85, 0.52, 0.2, '#C8ACF0', 0.22]
  ];
  for (const [rx, ry, rz, col, rs] of roses) {
    addPart(parent, sphereGeo, leafMat, rx * s, ry * s, (rz - 0.05) * s, 0, 0, 0, (rs + 0.12) * s, (rs + 0.08) * s, 0.18 * s);
    addPart(parent, sphereGeo, toonMat(col, 0.52), rx * s, ry * s, rz * s, 0, 0, 0, rs * s, rs * s, (rs * 0.85) * s);
  }
}

// ==================== 3. 주요 행성 건물 메쉬 (광장 본관, 내 집, 박물관, 상점, 이웃집) ====================
function addGabledRoof(parent, w, d, baseY, roofH, roofTexMat, trimMat) {
  const halfW = w * 0.5;
  const slopeLen = Math.hypot(halfW + 0.3, roofH);
  const angle = Math.atan2(roofH, halfW + 0.3);
  // 깔끔한 삼각 박공 벽체 (삐져나오는 피라미드 대신 정밀 Extrude 삼각기둥!)
  const shape = new THREE.Shape();
  shape.moveTo(-halfW + 0.04, 0);
  shape.lineTo(halfW - 0.04, 0);
  shape.lineTo(0, roofH - 0.02);
  shape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: d - 0.06, bevelEnabled: false });
  gableGeo.translate(0, 0, -(d - 0.06) * 0.5);
  const gableMat = new THREE.MeshStandardMaterial({ map: getWallStuccoTexture('#FFF6E3'), roughness: 0.78 });
  addPart(parent, gableGeo, gableMat, 0, baseY, 0, 0, 0, 0, 1, 1, 1);

  // 다락 원형 창문 디테일
  addPart(parent, cylGeo, trimMat, 0, baseY + roofH * 0.44, d * 0.5, Math.PI / 2, 0, 0, 0.52, 0.08, 0.52);
  addPart(parent, cylGeo, toonMat('#FFEFA6', 0.25, 0, 0xFFCE54, 1.1), 0, baseY + roofH * 0.44, d * 0.5 + 0.02, Math.PI / 2, 0, 0, 0.38, 0.08, 0.38);

  // 좌·우 기와 경사면 & 하얀 처마 몰딩 & 용마루
  addPart(parent, boxGeo, roofTexMat, -(halfW + 0.14) * 0.5, baseY + roofH * 0.5, 0, 0, 0, angle, slopeLen, 0.16, d + 0.48);
  addPart(parent, boxGeo, roofTexMat, (halfW + 0.14) * 0.5, baseY + roofH * 0.5, 0, 0, 0, -angle, slopeLen, 0.16, d + 0.48);
  addPart(parent, cylGeo, trimMat, 0, baseY + roofH + 0.05, 0, Math.PI / 2, 0, 0, 0.22, d + 0.54, 0.22);
}

function addStorybookWindow(parent, x, y, z, flowerHex = '#FF6F61') {
  const frameMat = toonMat('#6E4323', 0.72);
  const paneMat = toonMat('#FFEFA6', 0.22, 0, 0xFFCE54, 1.15);
  addPart(parent, boxGeo, frameMat, x, y, z, 0, 0, 0, 0.76, 0.82, 0.12);
  addPart(parent, boxGeo, paneMat, x, y + 0.02, z + 0.02, 0, 0, 0, 0.6, 0.64, 0.11);
  addPart(parent, boxGeo, frameMat, x, y + 0.02, z + 0.07, 0, 0, 0, 0.62, 0.06, 0.04);
  addPart(parent, boxGeo, frameMat, x, y + 0.02, z + 0.07, 0, 0, 0, 0.06, 0.66, 0.04);
  addPart(parent, boxGeo, toonMat('#A86838', 0.74), x, y - 0.44, z + 0.12, 0, 0, 0, 0.82, 0.18, 0.22);
  for (const [ox, col] of [[-0.22, flowerHex], [0, '#FFE055'], [0.22, '#FF94B8']]) {
    addPart(parent, sphereGeo, toonMat(col, 0.62), x + ox, y - 0.3, z + 0.14, 0, 0, 0, 0.22, 0.18, 0.2);
  }
}

export function buildPlanetBuildingMesh(bId) {
  const g = new THREE.Group();
  const woodPlank = new THREE.MeshStandardMaterial({ map: getWoodPlankTexture('#C4824A', '#7A4620', 2, 1), roughness: 0.68 });
  const woodDark = toonMat('#6E4121', 0.74);
  const creamWall = new THREE.MeshStandardMaterial({ map: getWallStuccoTexture('#FFF6E2'), roughness: 0.76 });
  const stoneBase = toonMat('#D9C6AC', 0.8);
  const gold = toonMat('#FFE05D', 0.3, 0.25, 0xFFC738, 0.85);

  const roofCoral = new THREE.MeshStandardMaterial({ map: getRoofShingleTexture('#E86448', '#FF987D', '#B33F28'), roughness: 0.64 });
  const roofGold = new THREE.MeshStandardMaterial({ map: getRoofShingleTexture('#EEAB36', '#FFD970', '#B87818'), roughness: 0.64 });
  const roofMint = new THREE.MeshStandardMaterial({ map: getRoofShingleTexture('#3DB898', '#7CE3C6', '#24826A'), roughness: 0.64 });
  const roofViolet = new THREE.MeshStandardMaterial({ map: getRoofShingleTexture('#8B6CE0', '#B9A1FA', '#5D41AC'), roughness: 0.64 });
  const roofRose = new THREE.MeshStandardMaterial({ map: getRoofShingleTexture('#EC6E96', '#FFA4C0', '#B54268'), roughness: 0.64 });
  const awningCoral = new THREE.MeshStandardMaterial({ map: getStripedAwningTexture('#F0644C', '#FFF9EB'), roughness: 0.66 });
  const awningMint = new THREE.MeshStandardMaterial({ map: getStripedAwningTexture('#45BA95', '#FFF9EB'), roughness: 0.66 });

  if (bId === 'plaza_hq') {
    build3DRoyalHotel(g, 1.0);
  } else if (bId === 'general_shop') {
    build3DCutawayCafe(g, 1.0);
  } else if (bId === 'player_house') {
    build3DProvenceVilla(g, 1.0);
  } else if (bId === 'omni_gallery') {
    build3DLittlePrinceHall(g, 1.0);
  } else if (bId === 'neighbor_house_1') {
    build3DTerraceBistro(g, 1.0);
  } else {
    addContactShadow(g, 4.0, 3.8, 0.018);
    addPart(g, boxGeo, woodPlank, 0, 0.12, 0, 0, 0, 0, 3.5, 0.24, 3.4);
    addPart(g, boxGeo, creamWall, 0, 1.28, -0.1, 0, 0, 0, 2.95, 2.1, 2.65);
    addGabledRoof(g, 3.15, 2.8, 2.28, 1.25, roofRose, woodDark);
    addPart(g, boxGeo, toonMat('#FF8DA8', 0.68), 0, 0.9, 1.25, 0, 0, 0, 0.92, 1.5, 0.14);
    addStorybookWindow(g, -0.88, 1.32, 1.24, '#FF6B8B');
    addStorybookWindow(g, 0.88, 1.32, 1.24, '#FFD24C');
  }

  g.userData = { buildingId: bId, interactKind: 'building' };
  return g;
}

// ==================== 4. 생활 루프 필드 오브젝트 (벽돌 화단 텃밭·별광석·물고기·곤충) ====================
export function buildCropPlotMesh(plot, cropCfg) {
  const g = new THREE.Group();
  addContactShadow(g, 1.55, 1.55, 0.012);
  const woodFrame = new THREE.MeshStandardMaterial({ map: getWoodPlankTexture('#CE8C4E', '#8F5828', 1, 1), roughness: 0.68 });
  const soilHex = plot.watered ? '#5B3820' : '#8A5632';
  const soilMat = toonMat(soilHex, 0.88);

  // terr_garden_farm_plot 반영: 결이 살아있는 원목 틀 + 둥근 모서리 기둥 + 3줄 흙이랑(Furrows)
  addPart(g, boxGeo, woodFrame, 0, 0.1, 0, 0, 0, 0, 1.32, 0.2, 1.32);
  for (const [cx, cz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) {
    addPart(g, cylGeo, woodFrame, cx, 0.12, cz, 0, 0, 0, 0.18, 0.24, 0.18);
  }
  addPart(g, boxGeo, soilMat, 0, 0.15, 0, 0, 0, 0, 1.14, 0.12, 1.14);
  for (const rz of [-0.34, 0, 0.34]) {
    addPart(g, cylGeo, soilMat, 0, 0.21, rz, 0, 0, Math.PI / 2, 0.22, 1.08, 0.14);
  }

  if (plot.fertilized) {
    for (const [fx, fz] of [[-0.32, -0.3], [0.35, 0.28], [-0.26, 0.32], [0.3, -0.32]]) {
      addPart(g, sphereGeo, toonMat('#FFE66D', 0.25, 0, 0xFFC830, 1.1), fx, 0.25, fz, 0, 0, 0, 0.1, 0.07, 0.1);
    }
  }

  if (plot.cropId && cropCfg) {
    const prog = plot.stage || 0;
    if (prog === 0) {
      // 떡잎 새싹 3포기
      for (const ox of [-0.32, 0, 0.32]) {
        addPart(g, sphereGeo, toonMat('#9EDB6E', 0.7), ox - 0.06, 0.29, 0.18, 0, 0, 0.4, 0.16, 0.08, 0.1);
        addPart(g, sphereGeo, toonMat('#9EDB6E', 0.7), ox + 0.06, 0.29, 0.18, 0, 0, -0.4, 0.16, 0.08, 0.1);
      }
    } else if (prog === 1) {
      // 겹겹이 말린 파스텔 양배추/잎채소 포기
      for (const [ox, oz] of [[-0.28, -0.2], [0.28, -0.2], [0, 0.22]]) {
        addPart(g, sphereGeo, toonMat('#7AC26B', 0.74), ox, 0.3, oz, 0, 0, 0, 0.38, 0.24, 0.38);
        addPart(g, sphereGeo, toonMat('#BEE59E', 0.7), ox, 0.34, oz, 0, 0, 0, 0.24, 0.22, 0.24);
      }
    } else {
      // 탐스러운 열매 + 하얀 꽃잎
      const fruitMat = toonMat(cropCfg.color, 0.42, 0.08, cropCfg.isHybrid ? 0xFFD56B : 0x000000, cropCfg.isHybrid ? 0.55 : 0);
      for (const [ox, oz] of [[-0.28, -0.18], [0.28, -0.18], [0, 0.22]]) {
        addPart(g, sphereGeo, toonMat('#74BE66', 0.74), ox, 0.31, oz, 0, 0, 0, 0.42, 0.22, 0.42);
        addPart(g, sphereGeo, fruitMat, ox - 0.08, 0.36, oz + 0.1, 0, 0, 0, 0.22, 0.25, 0.22);
        addPart(g, sphereGeo, fruitMat, ox + 0.09, 0.35, oz + 0.08, 0, 0, 0, 0.2, 0.23, 0.2);
        addPart(g, sphereGeo, toonMat('#FFFDF7', 0.6), ox, 0.45, oz, 0, 0, 0, 0.15, 0.08, 0.15);
      }
      if (plot.quality >= 3 || cropCfg.isHybrid) {
        addPart(g, get3DStarGeo(), toonMat('#FFE066', 0.22, 0.2, 0xFFC830, 0.9), 0, 0.72, 0, 0, 0, 0, 0.34, 0.34, 0.34);
      }
    }
  }
  g.userData = { interactKind: 'crop_plot', plotId: plot.id };
  return g;
}

export function buildStarOreMesh(nodeId, isDriftBottle = false) {
  const g = new THREE.Group();
  if (isDriftBottle) {
    addPart(g, cylGeo, toonMat('#BCEEFF', 0.18, 0.2, 0x80D8FF, 0.35, 0.8), 0, 0.22, 0, 0.35, 0, 0.45, 0.32, 0.62, 0.32);
    addPart(g, octGeo, toonMat('#FFE066', 0.3, 0, 0xFFCA3A, 1.2), 0, 0.22, 0, 0, 0, 0, 0.22, 0.22, 0.22);
  } else {
    addPart(g, cylGeo, toonMat('#9B89B3', 0.8), 0, 0.08, 0, 0, 0, 0, 0.95, 0.16, 0.95);
    addPart(g, octGeo, toonMat('#C7A6FF', 0.28, 0.15, 0x9B6BFF, 0.9), -0.12, 0.46, 0, 0.2, 0, 0.15, 0.55, 0.88, 0.55);
    addPart(g, octGeo, toonMat('#FFE27A', 0.28, 0.15, 0xFFC940, 1.1), 0.22, 0.36, 0.12, -0.2, 0.3, -0.2, 0.42, 0.66, 0.42);
  }
  g.scale.setScalar(0.72);
  g.userData = { interactKind: isDriftBottle ? 'drift_star' : 'star_ore', nodeId };
  return g;
}

export function buildForageNodeMesh(nodeId, variant = 'herb') {
  const g = new THREE.Group();
  addContactShadow(g, 0.9, 0.9, 0.015);
  if (variant === 'mineral') {
    // 크림사암 + 테라코타점토 + 민트쿼츠 광맥 바위 (미니어처 비율)
    addPart(g, cylGeo, toonMat('#EBD4B0', 0.78), 0, 0.06, 0, 0, 0, 0, 0.72, 0.12, 0.72);
    addPart(g, octGeo, toonMat('#D9875E', 0.74), -0.14, 0.2, 0.06, 0.2, 0.4, 0, 0.36, 0.34, 0.36);
    addPart(g, octGeo, toonMat('#6FE3C1', 0.28, 0.12, 0x3AC9A2, 0.55), 0.12, 0.28, -0.04, -0.15, 0.2, 0.15, 0.3, 0.48, 0.3);
  } else {
    // 네잎클로버 + 별라벤더 + 핑크장미 + 허브열매 야생 채집 수풀 (미니어처 비율)
    addPart(g, sphereGeo, toonMat('#74C95B', 0.76), 0, 0.16, 0, 0, 0, 0, 0.58, 0.34, 0.54);
    addPart(g, sphereGeo, toonMat('#8FE074', 0.74), -0.14, 0.22, 0.1, 0, 0, 0, 0.34, 0.26, 0.34);
    addPart(g, sphereGeo, toonMat('#FF8AA8', 0.65), 0.12, 0.3, 0.08, 0, 0, 0, 0.15, 0.15, 0.15);
    addPart(g, sphereGeo, toonMat('#B698F8', 0.65), -0.1, 0.32, -0.08, 0, 0, 0, 0.14, 0.18, 0.14);
    addPart(g, sphereGeo, toonMat('#FF5C6C', 0.5), 0.04, 0.24, -0.16, 0, 0, 0, 0.11, 0.11, 0.11);
  }
  g.scale.setScalar(0.76);
  g.userData = { interactKind: variant === 'mineral' ? 'mineral_spot' : 'forage_spot', nodeId, variant };
  return g;
}

export function buildFishShadowMesh(fishId) {
  const g = new THREE.Group();
  addPart(g, sphereGeo, toonMat('#2B5D7C', 0.5, 0, 0, 0, 0.72), 0, 0.05, 0, 0, 0, 0, 0.24, 0.05, 0.48);
  addPart(g, coneGeo, toonMat('#2B5D7C', 0.5, 0, 0, 0, 0.72), 0, 0.05, -0.28, -Math.PI / 2, 0, 0, 0.2, 0.18, 0.05);
  g.userData = { interactKind: 'fish_spot', fishId };
  return g;
}

export function buildBugMesh(bugId, speciesId) {
  const g = new THREE.Group();
  const col = speciesId === 'bug_luca_firefly' ? '#DAFF7A' : speciesId === 'bug_honey_beetle' ? '#E39B46' : '#FFA8C5';
  const wingMat = toonMat(col, 0.35, 0, speciesId === 'bug_luca_firefly' ? 0xB8FF47 : 0xFF9EBB, 0.75);
  addPart(g, sphereGeo, toonMat('#5C3D2E', 0.6), 0, 0, 0, 0, 0, 0, 0.12, 0.12, 0.26);
  addPart(g, sphereGeo, wingMat, -0.16, 0.04, 0, 0, 0, 0.3, 0.26, 0.04, 0.24);
  addPart(g, sphereGeo, wingMat, 0.16, 0.04, 0, 0, 0, -0.3, 0.26, 0.04, 0.24);
  g.scale.setScalar(0.74);
  g.userData = { interactKind: 'bug_spot', bugId, speciesId };
  return g;
}

// ==================== 5. 가구 & 소품 & 블라인드 & Inspo 메쉬 ====================
export function buildFurnitureMesh(item) {
  const root = new THREE.Group();
  const lights = [];
  const woodWarm = toonMat('#B88252', 0.68);
  const woodDark = toonMat('#8C5A35', 0.72);
  const sage = toonMat('#95C86B', 0.78);
  const sageDark = toonMat('#6FA448', 0.8);
  const pink = toonMat('#FFB7C5', 0.7);
  const cream = toonMat('#FFF9ED', 0.76);
  const sky = toonMat('#A9E2FA', 0.42);
  const butter = toonMat('#FFE27A', 0.65);
  const peach = toonMat('#FF9E84', 0.68);
  const bulbMat = toonMat('#FFF5C0', 0.3, 0, 0xFFCF6B, 1.35);

  switch (item.id) {
    case 'provence_villa_mini':
      build3DProvenceVilla(root, 0.72);
      break;
    case 'cutaway_cafe_mini':
      build3DCutawayCafe(root, 0.72, lights);
      break;
    case 'little_prince_hall_mini':
      build3DLittlePrinceHall(root, 0.7, lights);
      break;
    case 'terrace_bistro_mini':
      build3DTerraceBistro(root, 0.72, lights);
      break;
    case 'pastel_rose_arch':
      build3DRoseArch(root, 1.0);
      break;
    case 'royal_hotel_mini':
      build3DRoyalHotel(root, 0.72);
      break;
    case 'floral_plaza_fountain':
      build3DFloralFountain(root, 0.92);
      break;
    case 'pink_cafe_awning':
      build3DCafeBooth(root, 0.82);
      break;
    case 'bonsai_turtle_friend':
      build3DBonsaiTurtle(root, 1.0);
      break;
    case 'red_roadster_car':
      build3DRedRoadster(root, 0.95);
      break;
    case 'pastel_flower_planter':
      build3DFlowerPlanter(root, 1.0);
      break;
    case 'lavender_gold_lamp':
      build3DLavenderLamp(root, 0.96, lights);
      break;
    case 'boba_milk_tea_cup':
      build3DBobaCup(root, 1.0);
      break;
    case 'star_money_cannon':
      build3DMoneyCannon(root, 1.0);
      break;
    case 'pastel_cobble_tile': {
      const cobMat = new THREE.MeshStandardMaterial({ map: getPastelCobbleTexture(1), roughness: 0.75 });
      addPart(root, boxGeo, cobMat, 0, 0.03, 0, 0, 0, 0, 2.15, 0.06, 2.15);
      break;
    }
    case 'fantasy_bath': {
      // 클로풋 파스텔 욕조 + 황금 수전 + 거품 구름 & 러버덕
      addContactShadow(root, 2.2, 1.65, 0.012);
      const goldFoot = toonMat('#ECC056', 0.28, 0.38);
      addPart(root, cylGeo, sage, 0, 0.04, 0, 0, 0, 0, 2.15, 0.08, 1.58);
      for (const [fx, fz] of [[-0.42, -0.32], [0.82, -0.32], [-0.42, 0.44], [0.82, 0.44]]) {
        addPart(root, sphereGeo, goldFoot, fx, 0.12, fz, 0, 0, 0, 0.16, 0.16, 0.16);
      }
      addPart(root, cylGeo, pink, 0.22, 0.46, 0.08, 0, 0, 0, 1.38, 0.66, 0.98);
      addPart(root, cylGeo, cream, 0.22, 0.78, 0.08, 0, 0, 0, 1.48, 0.11, 1.08);
      addPart(root, cylGeo, sky, 0.22, 0.73, 0.08, 0, 0, 0, 1.26, 0.06, 0.88);
      addPart(root, cylGeo, goldFoot, -0.44, 0.92, 0.08, 0, 0, -0.25, 0.06, 0.28, 0.06);
      for (const [bx, bz, bs] of [[0.02, -0.1, 0.26], [0.22, -0.18, 0.22], [0.55, -0.05, 0.24]]) {
        addPart(root, sphereGeo, toonMat('#FFFDF9', 0.5), bx, 0.78, bz, 0, 0, 0, bs, bs * 0.75, bs);
      }
      buildRubberDuck(root, 0.42, 0.75, 0.18, 0.92);
      buildFluffyCloud(root, -0.52, 1.08, -0.25, 1.08);
      break;
    }
    case 'garden_farm_bed': {
      const demoPlot = buildCropPlotMesh({ id: 'decor_bed', cropId: 'star_berry', stage: 2, watered: true, fertilized: false, quality: 2 }, { color: '#FF6B7E' });
      root.add(demoPlot);
      for (let i = -2; i <= 2; i++) {
        addPart(root, boxGeo, cream, i * 0.26, 0.36, -0.66, 0, 0, 0, 0.14, 0.46, 0.06);
      }
      addPart(root, boxGeo, cream, 0, 0.34, -0.66, 0, 0, 0, 1.28, 0.06, 0.04);
      break;
    }
    case 'forest_table': {
      // furn_cafe_table_set 반영: 골드 페데스탈 라운드 티테이블 + 세이지 벤트우드 의자 2조 + 핑크 티포트·마카롱
      addContactShadow(root, 2.0, 1.4, 0.012);
      const goldPed = toonMat('#E8BC52', 0.28, 0.38);
      const sageChair = toonMat('#A8CEA0', 0.68);
      addPart(root, cylGeo, goldPed, 0, 0.06, 0, 0, 0, 0, 0.56, 0.12, 0.56);
      addPart(root, cylGeo, goldPed, 0, 0.42, 0, 0, 0, 0, 0.12, 0.68, 0.12);
      addPart(root, cylGeo, goldPed, 0, 0.76, 0, 0, 0, 0, 1.08, 0.07, 1.08);
      addPart(root, cylGeo, cream, 0, 0.78, 0, 0, 0, 0, 1.0, 0.05, 1.0);
      addPart(root, sphereGeo, toonMat('#F6A8B8', 0.52), 0, 0.92, -0.14, 0, 0, 0, 0.28, 0.24, 0.28);
      addPart(root, sphereGeo, toonMat('#FF9EB5', 0.55), -0.08, 0.85, 0.16, 0, 0, 0, 0.13, 0.09, 0.13);
      addPart(root, sphereGeo, toonMat('#C8ACEA', 0.55), 0.08, 0.85, 0.14, 0, 0, 0, 0.13, 0.09, 0.13);
      for (const sx of [-0.78, 0.78]) {
        addPart(root, cylGeo, sageChair, sx, 0.44, 0, 0, 0, 0, 0.48, 0.06, 0.48);
        addPart(root, cylGeo, cream, sx, 0.48, 0, 0, 0, 0, 0.42, 0.07, 0.42);
        for (const [lx, lz] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) {
          addPart(root, cylGeo, sageChair, sx + lx, 0.22, lz, 0, 0, 0, 0.06, 0.44, 0.06);
        }
        addPart(root, new THREE.TorusGeometry(0.22, 0.035, 8, 18, Math.PI), sageChair, sx, 0.48, -0.18, 0, Math.sign(sx) * -1.2, 0, 1, 1.7, 1);
      }
      break;
    }
    case 'forest_rack': {
      // furn_wood_desk 반영: 원목 5서랍 스터디 데스크 + 스핀들 의자 + 민트 멜론 스탠드 + 파스텔 책·다육화분
      addContactShadow(root, 1.85, 1.35, 0.012);
      const oak = toonMat('#D49456', 0.65);
      const goldKnob = toonMat('#E8BC52', 0.28, 0.38);
      addPart(root, boxGeo, oak, 0, 0.74, -0.08, 0, 0, 0, 1.56, 0.09, 0.82);
      for (const sx of [-0.52, 0.52]) {
        addPart(root, boxGeo, oak, sx, 0.52, -0.08, 0, 0, 0, 0.42, 0.38, 0.74);
        addPart(root, boxGeo, cream, sx, 0.6, 0.3, 0, 0, 0, 0.34, 0.14, 0.03);
        addPart(root, boxGeo, cream, sx, 0.43, 0.3, 0, 0, 0, 0.34, 0.14, 0.03);
        addPart(root, sphereGeo, goldKnob, sx, 0.6, 0.33, 0, 0, 0, 0.05, 0.05, 0.05);
        addPart(root, sphereGeo, goldKnob, sx, 0.43, 0.33, 0, 0, 0, 0.05, 0.05, 0.05);
      }
      addPart(root, boxGeo, cream, 0, 0.62, 0.28, 0, 0, 0, 0.54, 0.12, 0.03);
      for (const [lx, lz] of [[-0.64, -0.36], [0.64, -0.36], [-0.64, 0.2], [0.64, 0.2]]) {
        addPart(root, cylGeo, oak, lx, 0.18, lz, 0, 0, 0, 0.08, 0.36, 0.08);
      }
      // 민트 멜론 램프 + 다육화분 + 의자
      addPart(root, sphereGeo, toonMat('#9ED0B2', 0.6), -0.5, 0.86, -0.14, 0, 0, 0, 0.22, 0.16, 0.22);
      addPart(root, sphereGeo, bulbMat, -0.5, 1.04, -0.14, 0, 0, 0, 0.38, 0.24, 0.38);
      addPart(root, boxGeo, toonMat('#F5A4B8', 0.65), 0, 0.84, -0.12, 0, 0.1, 0, 0.32, 0.06, 0.24);
      addPart(root, cylGeo, cream, 0.5, 0.85, -0.12, 0, 0, 0, 0.2, 0.16, 0.2);
      addPart(root, sphereGeo, sage, 0.5, 0.96, -0.12, 0, 0, 0, 0.22, 0.14, 0.22);
      addPart(root, cylGeo, oak, -0.05, 0.42, 0.46, 0, 0, 0, 0.44, 0.06, 0.44);
      const pl = new THREE.PointLight(0xFFE094, 1.05, 5.5, 1.8);
      pl.position.set(-0.5, 1.08, -0.05);
      root.add(pl);
      lights.push(pl);
      break;
    }
    case 'forest_sofa': {
      // furn_pastel_sofa 반영: 파스텔 코랄핑크 라운드 와플 소파 + 골드 버튼 + 크림 좌석 + 민트·스카이 쿠션
      addContactShadow(root, 2.05, 1.25, 0.012);
      const wafflePink = toonMat('#F4A5A8', 0.74);
      addPart(root, boxGeo, wafflePink, 0, 0.24, 0, 0, 0, 0, 1.66, 0.18, 0.88);
      addPart(root, sphereGeo, wafflePink, 0, 0.66, -0.32, 0, 0, 0, 1.64, 0.92, 0.32);
      addPart(root, sphereGeo, wafflePink, -0.78, 0.48, 0.04, 0, 0, 0, 0.34, 0.56, 0.86);
      addPart(root, sphereGeo, wafflePink, 0.78, 0.48, 0.04, 0, 0, 0, 0.34, 0.56, 0.86);
      addPart(root, sphereGeo, toonMat('#EBC058', 0.28, 0.38), 0, 0.78, -0.16, 0, 0, 0, 0.08, 0.08, 0.06);
      for (const cx of [-0.34, 0.34]) {
        addPart(root, boxGeo, cream, cx, 0.38, 0.06, 0, 0, 0, 0.64, 0.18, 0.68);
        addPart(root, cylGeo, woodWarm, cx * 1.9, 0.09, 0.3, 0, 0, 0, 0.1, 0.18, 0.1);
        addPart(root, cylGeo, woodWarm, cx * 1.9, 0.09, -0.3, 0, 0, 0, 0.1, 0.18, 0.1);
      }
      addPart(root, boxGeo, toonMat('#BCE0C4', 0.72), -0.44, 0.58, -0.1, 0.18, 0.22, 0.12, 0.38, 0.36, 0.16);
      addPart(root, boxGeo, toonMat('#A8C8E6', 0.72), 0.44, 0.58, -0.1, 0.18, -0.22, -0.12, 0.38, 0.36, 0.16);
      break;
    }
    case 'cloud_bed': {
      // furn_canopy_bed 반영: 세이지 민트 4주 캐노피 침대 + 조개 헤드보드 + 핑크 베개 + 매달린 황금 별
      addContactShadow(root, 2.35, 2.55, 0.012);
      const mintWood = toonMat('#B0CEA8', 0.68);
      const goldStar = toonMat('#EDC058', 0.28, 0.35);
      addPart(root, boxGeo, mintWood, 0, 0.26, 0, 0, 0, 0, 2.02, 0.28, 2.22);
      addPart(root, boxGeo, cream, 0, 0.48, 0.05, 0, 0, 0, 1.88, 0.28, 2.02);
      addPart(root, boxGeo, mintWood, 0, 0.54, 0.42, 0, 0, 0, 1.92, 0.2, 0.28);
      addPart(root, sphereGeo, cream, 0, 0.88, -0.98, 0, 0, 0, 1.72, 0.85, 0.22);
      for (const px of [-0.42, 0.42]) {
        addPart(root, boxGeo, toonMat('#F5ABB8', 0.7), px, 0.68, -0.68, 0.25, 0, 0, 0.54, 0.22, 0.32);
      }
      for (const [cx, cz] of [[-0.96, -1.04], [0.96, -1.04], [-0.96, 1.04], [0.96, 1.04]]) {
        addPart(root, cylGeo, mintWood, cx, 1.05, cz, 0, 0, 0, 0.14, 1.96, 0.14);
        addPart(root, sphereGeo, mintWood, cx, 2.08, cz, 0, 0, 0, 0.22, 0.22, 0.22);
      }
      // 상단 시어 캐노피 천 & 황금 별 모빌
      addPart(root, boxGeo, toonMat('#FAF2E4', 0.5, 0, 0, 0, 0.82), 0, 1.96, 0, 0, 0, 0, 1.96, 0.08, 2.12);
      for (const sx of [-0.55, 0, 0.55]) {
        addPart(root, get3DStarGeo(), goldStar, sx, 1.74, 1.02, 0, 0, 0, 0.26, 0.26, 0.26);
      }
      break;
    }
    case 'espresso_counter': {
      // 민트 웨인스코팅 베이커리 키친바 + 원목 상판 + 유리 크루아상 진열장 + 에스프레소 머신
      addContactShadow(root, 2.05, 1.05, 0.012);
      const mintFront = toonMat('#AECBB2', 0.7);
      const oak = toonMat('#CE9258', 0.65);
      const gold = toonMat('#ECC056', 0.28, 0.38);
      addPart(root, boxGeo, mintFront, 0, 0.48, 0, 0, 0, 0, 1.82, 0.92, 0.76);
      for (const px of [-0.54, 0, 0.54]) {
        addPart(root, boxGeo, cream, px, 0.48, 0.39, 0, 0, 0, 0.44, 0.62, 0.03);
        addPart(root, sphereGeo, gold, px, 0.48, 0.42, 0, 0, 0, 0.06, 0.06, 0.06);
      }
      addPart(root, boxGeo, oak, 0, 0.97, 0.02, 0, 0, 0, 1.94, 0.08, 0.86);
      // 세이지 에스프레소 머신 + 컵
      addPart(root, boxGeo, toonMat('#8EB696', 0.52), -0.52, 1.2, -0.06, 0, 0, 0, 0.48, 0.38, 0.38);
      addPart(root, cylGeo, gold, -0.52, 1.18, 0.16, Math.PI / 2, 0, 0, 0.1, 0.08, 0.1);
      addPart(root, cylGeo, cream, -0.52, 1.06, 0.16, 0, 0, 0, 0.12, 0.1, 0.12);
      // 크루아상 & 마카롱 유리 쇼케이스
      addPart(root, boxGeo, toonMat('#FFF6E0', 0.2, 0.1, 0xFFE299, 0.35, 0.72), 0.38, 1.2, 0.02, 0, 0, 0, 0.82, 0.38, 0.46);
      for (const cx of [0.16, 0.38, 0.6]) {
        addPart(root, sphereGeo, toonMat('#E5943C', 0.55), cx, 1.22, 0.02, 0, 0, 0, 0.17, 0.1, 0.12);
        addPart(root, sphereGeo, toonMat('#FF9EB5', 0.55), cx, 1.07, 0.06, 0, 0, 0, 0.14, 0.1, 0.14);
      }
      break;
    }
    case 'wood_bookshelf': {
      // furn_bookshelf_display 반영: 아치형 원목 진열장 + 하단 크림 양문 + 트로피·테디베어·파스텔 책
      addContactShadow(root, 1.65, 0.75, 0.012);
      const oak = toonMat('#CE9054', 0.66);
      const gold = toonMat('#ECC056', 0.26, 0.4);
      addPart(root, boxGeo, oak, 0, 0.92, 0, 0, 0, 0, 1.38, 1.76, 0.48);
      addPart(root, cylGeo, cream, 0, 1.8, 0, Math.PI / 2, 0, 0, 1.38, 0.48, 0.44);
      for (const dx of [-0.31, 0.31]) {
        addPart(root, boxGeo, cream, dx, 0.34, 0.24, 0, 0, 0, 0.58, 0.48, 0.04);
        addPart(root, sphereGeo, gold, dx * 0.28, 0.34, 0.28, 0, 0, 0, 0.06, 0.06, 0.06);
      }
      for (const sy of [0.62, 1.06, 1.48]) addPart(root, boxGeo, woodDark, 0, sy, 0.03, 0, 0, 0, 1.26, 0.06, 0.44);
      // 2단 테디베어 & 파우더블루 화병, 3단 골드 트로피
      addPart(root, sphereGeo, toonMat('#F2DEC2', 0.76), 0, 1.22, 0.06, 0, 0, 0, 0.24, 0.22, 0.2);
      addPart(root, sphereGeo, toonMat('#F2DEC2', 0.76), 0, 1.38, 0.06, 0, 0, 0, 0.22, 0.2, 0.2);
      addPart(root, cylGeo, toonMat('#9CC0DC', 0.45), -0.38, 1.22, 0.06, 0, 0, 0, 0.2, 0.26, 0.2);
      addPart(root, cylGeo, gold, 0, 1.64, 0.06, 0, 0, 0, 0.18, 0.24, 0.18);
      break;
    }
    case 'moss_rug': {
      // furn_rug_floor_lamp 반영: 핑크·크림 동심원 브레이드 러그 + 세이지 구즈넥 플로어 램프
      const p1 = toonMat('#F2A6AC', 0.82);
      const p2 = toonMat('#FAF0DC', 0.82);
      addPart(root, cylGeo, p1, -0.15, 0.02, 0.05, 0, 0, 0, 2.25, 0.04, 2.05);
      addPart(root, cylGeo, p2, -0.15, 0.025, 0.05, 0, 0, 0, 1.75, 0.04, 1.6);
      addPart(root, cylGeo, p1, -0.15, 0.03, 0.05, 0, 0, 0, 1.22, 0.04, 1.12);
      addPart(root, cylGeo, p2, -0.15, 0.035, 0.05, 0, 0, 0, 0.68, 0.04, 0.62);
      // 플로어 스탠드 램프
      const gold = toonMat('#E8BC52', 0.28, 0.38);
      const mintLamp = toonMat('#9DC49E', 0.66);
      addPart(root, cylGeo, gold, 0.88, 0.05, -0.55, 0, 0, 0, 0.36, 0.09, 0.36);
      addPart(root, cylGeo, mintLamp, 0.88, 0.68, -0.55, 0, 0, 0, 0.07, 1.18, 0.07);
      addPart(root, sphereGeo, mintLamp, 0.66, 1.22, -0.42, 0, 0, 0.35, 0.38, 0.26, 0.38);
      addPart(root, sphereGeo, bulbMat, 0.64, 1.15, -0.4, 0, 0, 0, 0.22, 0.14, 0.22);
      const pl = new THREE.PointLight(0xFFD984, 1.15, 6.5, 1.8);
      pl.position.set(0.62, 1.12, -0.38);
      root.add(pl);
      lights.push(pl);
      break;
    }
    case 'wall_wood_blind': {
      // 블라인드 열기/닫기 가능 창문
      addPart(root, boxGeo, woodDark, 0, 0, 0.05, 0, 0, 0, 1.42, 1.22, 0.1);
      const sunPane = addPart(root, boxGeo, toonMat('#FFF6C2', 0.2, 0, 0xFFE680, 0.95), 0, 0, 0.09, 0, 0, 0, 1.24, 1.04, 0.03);
      const slats = [];
      for (let i = -3; i <= 3; i++) {
        const sMesh = addPart(root, boxGeo, woodWarm, 0, i * 0.13, 0.12, 0.15, 0, 0, 1.22, 0.035, 0.08);
        slats.push(sMesh);
      }
      const sunLight = new THREE.PointLight(0xFFE799, 1.15, 6.5, 1.8);
      sunLight.position.set(0, 0, 0.45);
      root.add(sunLight);
      root.userData.blindSlats = slats;
      root.userData.sunPane = sunPane;
      lights.push(sunLight);
      break;
    }
    case 'wall_forest_frame': {
      addPart(root, boxGeo, woodDark, 0, 0, 0.04, 0, 0, 0, 1.22, 0.9, 0.08);
      addPart(root, boxGeo, sky, 0, 0, 0.085, 0, 0, 0, 1.04, 0.72, 0.02);
      addPart(root, sphereGeo, sage, -0.2, -0.15, 0.095, 0, 0, 0, 0.5, 0.34, 0.04);
      break;
    }
    case 'wall_vine_mirror': {
      addPart(root, cylGeo, toonMat('#E5B85B', 0.38, 0.35), 0, 0, 0.04, Math.PI / 2, 0, 0, 0.92, 0.08, 1.26);
      addPart(root, cylGeo, toonMat('#D9F2FF', 0.14, 0.55), 0, 0, 0.085, Math.PI / 2, 0, 0, 0.76, 0.02, 1.08);
      break;
    }
    case 'ceiling_cloud_chandelier': {
      addPart(root, cylGeo, woodWarm, 0, -0.18, 0, 0, 0, 0, 0.06, 0.36, 0.06);
      buildFluffyCloud(root, 0, -0.42, 0, 0.95);
      addPart(root, sphereGeo, bulbMat, -0.3, -0.78, 0.15, 0, 0, 0, 0.2, 0.2, 0.2);
      addPart(root, sphereGeo, bulbMat, 0.32, -0.82, -0.14, 0, 0, 0, 0.2, 0.2, 0.2);
      const pl = new THREE.PointLight(0xFFE3A3, 1.55, 11, 1.6);
      pl.position.set(0, -0.85, 0);
      root.add(pl);
      lights.push(pl);
      break;
    }
    case 'outdoor_sakura_tree': {
      addPart(root, cylGeo, sage, 0, 0.06, 0, 0, 0, 0, 1.65, 0.12, 1.65);
      addPart(root, cylGeo, woodDark, 0, 0.95, 0, 0, 0, 0.06, 0.36, 1.75, 0.36);
      addPart(root, sphereGeo, toonMat('#FFC2D4', 0.78), 0, 2.15, 0, 0, 0, 0, 1.85, 1.35, 1.85);
      addPart(root, sphereGeo, toonMat('#FFE1EB', 0.8), -0.65, 1.95, 0.35, 0, 0, 0, 1.15, 0.95, 1.15);
      addPart(root, sphereGeo, toonMat('#FFE1EB', 0.8), 0.68, 2.02, -0.25, 0, 0, 0, 1.2, 0.98, 1.2);
      break;
    }
    case 'outdoor_duck_pond': {
      addPart(root, cylGeo, woodWarm, 0, 0.12, 0, 0, 0, 0, 2.3, 0.24, 1.85);
      addPart(root, cylGeo, sky, 0, 0.23, 0, 0, 0, 0, 1.98, 0.06, 1.54);
      buildRubberDuck(root, -0.22, 0.22, 0.1, 1.25);
      break;
    }
    case 'outdoor_picnic_set': {
      addPart(root, boxGeo, pink, 0, 0.02, 0, 0, 0, 0, 2.0, 0.04, 1.65);
      addPart(root, boxGeo, cream, 0, 0.03, 0, 0, 0, 0, 1.65, 0.03, 1.3);
      addPart(root, boxGeo, woodWarm, -0.35, 0.2, -0.22, 0, 0.2, 0, 0.48, 0.32, 0.36);
      break;
    }
    case 'outdoor_cloud_lantern': {
      addPart(root, cylGeo, sage, 0, 0.06, 0, 0, 0, 0, 0.72, 0.12, 0.72);
      addPart(root, cylGeo, woodDark, 0, 0.95, 0, 0, 0, 0, 0.14, 1.75, 0.14);
      buildFluffyCloud(root, 0, 1.85, 0, 0.75);
      addPart(root, sphereGeo, bulbMat, 0, 1.62, 0.16, 0, 0, 0, 0.24, 0.24, 0.24);
      const pl = new THREE.PointLight(0xFFD98A, 1.35, 8, 1.7);
      pl.position.set(0, 1.65, 0.2);
      root.add(pl);
      lights.push(pl);
      break;
    }
    case 'inspo_star_fountain': {
      addPart(root, cylGeo, cream, 0, 0.22, 0, 0, 0, 0, 2.3, 0.44, 2.3);
      addPart(root, cylGeo, sky, 0, 0.43, 0, 0, 0, 0, 1.98, 0.06, 1.98);
      addPart(root, cylGeo, cream, 0, 0.85, 0, 0, 0, 0, 0.48, 1.1, 0.48);
      addPart(root, octGeo, bulbMat, 0, 1.65, 0, 0, 0, 0, 0.55, 0.65, 0.55);
      const pl = new THREE.PointLight(0x9EE6FF, 1.4, 9, 1.6);
      pl.position.set(0, 1.7, 0);
      root.add(pl);
      lights.push(pl);
      break;
    }
    case 'inspo_meteor_lamp':
    case 'clutter_cloud_lamp': {
      addPart(root, cylGeo, woodWarm, 0, 0.06, 0, 0, 0, 0, 0.26, 0.12, 0.26);
      addPart(root, octGeo, toonMat('#D8B6FF', 0.25, 0.1, 0xB888FF, 1.1), 0, 0.38, 0, 0, 0.4, 0, 0.36, 0.52, 0.36);
      const pl = new THREE.PointLight(0xFFE09E, 1.0, 5.2, 1.8);
      pl.position.set(0, 0.42, 0);
      root.add(pl);
      lights.push(pl);
      break;
    }
    case 'inspo_udon_feast':
    case 'clutter_latte_tray':
    case 'clutter_bread_basket': {
      addPart(root, cylGeo, woodWarm, 0, 0.03, 0, 0, 0, 0, 0.56, 0.06, 0.46);
      addPart(root, cylGeo, cream, -0.1, 0.14, 0.03, 0, 0, 0, 0.24, 0.16, 0.24);
      addPart(root, sphereGeo, butter, 0.14, 0.14, -0.04, 0, 0, 0, 0.18, 0.14, 0.18);
      break;
    }
    case 'clutter_kitty_cushion': {
      addPart(root, cylGeo, woodWarm, 0, 0.08, 0, 0, 0, 0, 0.54, 0.15, 0.48);
      addPart(root, sphereGeo, toonMat('#FFFFFF', 0.8), 0, 0.22, 0, 0, 0, 0, 0.34, 0.18, 0.26);
      break;
    }
    default: {
      addPart(root, cylGeo, peach, 0, 0.16, 0, 0, 0, 0, 0.32, 0.32, 0.32);
      addPart(root, sphereGeo, sage, 0, 0.42, 0, 0, 0, 0, 0.42, 0.38, 0.42);
      break;
    }
  }

  // 집(isHouseScale)·밭(isFarmScale)은 현재 큼직한 비율 유지, 나머지 소품·가구는 아담한 미니어처 비율로 축소
  if (!item.isHouseScale && !item.isFarmScale) {
    const miniScale = item.mountType === 'rug' ? 0.9 : (item.category === 'outdoor' || item.mountType === 'outdoor') ? 0.72 : 0.80;
    root.scale.setScalar(miniScale);
  }

  root.userData.lights = lights;
  return root;
}

// ==================== 6. 실내 하우징(내 집 내부) 환경 빌더 ====================
export function buildIndoorRoomEnvironment(stageCfg) {
  const envGroup = new THREE.Group();
  const placementTargets = { floors: [], walls: [], ceilings: [] };
  const walkColliders = [];

  const W = stageCfg.width;
  const D = stageCfg.depth;
  const H = stageCfg.wallH;
  const halfW = W / 2;
  const halfD = D / 2;

  const woodFloorMat = toonMat('#DEB382', 0.66);
  const logMat = toonMat('#B67D4E', 0.72);
  const logDarkMat = toonMat('#8E5B34', 0.76);
  const creamWallMat = toonMat('#FFF6E3', 0.82);

  // 우동호텔 스타일 2.5D 컷어웨이 돌하우스(뒷벽 -z + 좌벽 -x 만 세우고 앞·우측은 단면 개방!)
  addPart(envGroup, boxGeo, logDarkMat, 0, -0.22, 0, 0, 0, 0, W + 0.9, 0.42, D + 0.9);
  const floor = addPart(envGroup, boxGeo, woodFloorMat, 0, 0.02, 0, 0, 0, 0, W, 0.08, D);
  floor.userData.surfaceZone = 'floor';
  placementTargets.floors.push(floor);

  const backWall = addPart(envGroup, boxGeo, creamWallMat, 0, H / 2, -halfD, 0, 0, 0, W, H, 0.28);
  const leftWall = addPart(envGroup, boxGeo, creamWallMat, -halfW, H / 2, 0, 0, 0, 0, 0.28, H, D);
  placementTargets.walls.push(backWall, leftWall);

  // 통나무 단면 상단 캡 & 앞·우측 낮은 컷어웨이 몰딩
  addPart(envGroup, boxGeo, logMat, 0, H + 0.06, -halfD, 0, 0, 0, W + 0.28, 0.16, 0.34);
  addPart(envGroup, boxGeo, logMat, -halfW, H + 0.06, 0, 0, 0, 0, 0.34, 0.16, D + 0.28);
  addPart(envGroup, boxGeo, toonMat('#93C567', 0.78), 0, 0.12, halfD + 0.08, 0, 0, 0, W + 0.3, 0.2, 0.18);
  addPart(envGroup, boxGeo, toonMat('#93C567', 0.78), halfW + 0.08, 0.12, 0, 0, 0, 0, 0.18, 0.2, D + 0.3);

  // 따뜻한 원목 웨인스코팅 몰딩
  addPart(envGroup, boxGeo, woodFloorMat, 0, 0.52, -halfD + 0.15, 0, 0, 0, W - 0.2, 1.04, 0.04);
  addPart(envGroup, boxGeo, woodFloorMat, -halfW + 0.15, 0.52, 0, 0, 0, 0, 0.04, 1.04, D - 0.2);

  // 전면 현관 도어 매트 & 출구 표지 (+z 앞쪽 클릭 시 행성 필드로 퇴장)
  const exitDoor = addPart(envGroup, boxGeo, toonMat('#F59EB3', 0.65), 0, 0.18, halfD - 0.35, 0, 0, 0, 1.65, 0.26, 0.85);
  exitDoor.userData = { interactKind: 'exit_house' };

  // 천장 조명 스냅용 투명 픽 플레인 + 장식 서까래 들보 (2.5D 시야를 가리지 않음!)
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, H - 0.05, 0);
  envGroup.add(ceiling);
  placementTargets.ceilings.push(ceiling);
  addPart(envGroup, boxGeo, logMat, 0, H - 0.08, -0.4, 0, 0, 0, W, 0.14, 0.2);

  walkColliders.push(
    { minX: -halfW - 0.4, maxX: halfW + 0.4, minZ: -halfD - 0.4, maxZ: -halfD + 0.22 },
    { minX: -halfW - 0.4, maxX: -halfW + 0.22, minZ: -halfD, maxZ: halfD },
    { minX: halfW - 0.22, maxX: halfW + 0.4, minZ: -halfD, maxZ: halfD },
    { minX: -halfW - 0.4, maxX: halfW + 0.4, minZ: halfD - 0.22, maxZ: halfD + 0.4 }
  );

  let stairZone = null;
  let loftBounds = null;
  if (stageCfg.hasLoft) {
    const loftY = stageCfg.loftY || 3.45;
    const loftDepth = D * 0.5;
    const loftZ = -halfD + loftDepth / 2;
    const loftSlab = addPart(envGroup, boxGeo, woodFloorMat, 0, loftY, loftZ, 0, 0, 0, W - 0.2, 0.18, loftDepth);
    loftSlab.userData.surfaceZone = 'floor';
    placementTargets.floors.push(loftSlab);
    placementTargets.ceilings.push(loftSlab);

    const stairX = halfW - 1.25;
    const stairStartZ = loftZ + loftDepth / 2 + 3.2;
    const stairEndZ = loftZ + loftDepth / 2 - 0.1;
    for (let s = 0; s < 12; s++) {
      const t = (s + 0.5) / 12;
      addPart(envGroup, boxGeo, logMat, stairX, t * loftY, THREE.MathUtils.lerp(stairStartZ, stairEndZ, t), 0, 0, 0, 1.85, 0.16, 0.36);
    }
    stairZone = { minX: stairX - 1.0, maxX: stairX + 1.0, startZ: stairStartZ + 0.2, endZ: stairEndZ - 0.1, loftY };
    loftBounds = { minX: -halfW + 0.3, maxX: halfW - 0.3, minZ: -halfD + 0.3, maxZ: loftZ + loftDepth / 2 + 0.15, loftY };
  }

  return { envGroup, placementTargets, walkColliders, stairZone, loftBounds, exitDoor };
}

// ==================== 7. 아바타 (헤어/컬러/눈/의상/모자) & 1인칭 도구 손 ====================
export function buildAvatarMesh(avatarCfg, catalogs, worldScale = 0.68) {
  const sp = catalogs.species.find((s) => s.id === avatarCfg.species) || catalogs.species[0];
  const col = catalogs.colors.find((c) => c.id === avatarCfg.color) || catalogs.colors[0];
  const hairCol = catalogs.colors.find((c) => c.id === (avatarCfg.hairColor || avatarCfg.color)) || col;
  const eyeCfg = (catalogs.eyes || []).find((e) => e.id === avatarCfg.eye) || { pupilHex: '#4E3629' };

  const g = new THREE.Group();
  addContactShadow(g, 1.15, 1.15, 0.016);

  // 분재 거북이 타이쿤 전용 3D 입체 캐릭터
  if (sp.id === 'turtle') {
    build3DBonsaiTurtle(g, 0.82);
    if (worldScale !== 1) g.scale.setScalar(worldScale);
    return g;
  }

  const furMat = toonMat(sp.bodyTint, 0.76);
  const outfitMat = toonMat(col.hex, 0.72);
  const accentMat = toonMat(col.accent, 0.75);
  const hairMat = toonMat(sp.id === 'landlord' ? '#7A472A' : hairCol.hex, 0.7);
  const eyeMat = toonMat(eyeCfg.pupilHex, 0.28);
  const whiteMat = toonMat('#FFFFFF', 0.2);
  const goldMat = toonMat('#EDC058', 0.28, 0.35);

  if (sp.id === 'landlord') {
    // 건물주 캡틴: 크림 로퍼 + 파우더블루 팬츠 + 세이지 니트 가디건 + 골드 별 배지 + 캡틴 모자
    for (const lx of [-0.14, 0.14]) {
      addPart(g, boxGeo, toonMat('#F6E8D0', 0.7), lx, 0.08, 0.04, 0, 0, 0, 0.18, 0.14, 0.28);
      addPart(g, cylGeo, toonMat('#A8BED6', 0.74), lx, 0.28, 0, 0, 0, 0, 0.19, 0.34, 0.19);
    }
    addPart(g, cylGeo, toonMat('#A8D2AF', 0.74), 0, 0.62, 0, 0, 0, 0, 0.56, 0.46, 0.46);
    addPart(g, boxGeo, toonMat('#FAF0DC', 0.74), 0, 0.68, 0.21, 0, 0, 0, 0.16, 0.34, 0.06);
    addPart(g, get3DStarGeo(), goldMat, 0.14, 0.72, 0.24, 0, 0, 0, 0.2, 0.2, 0.2);
    for (const ax of [-0.32, 0.32]) {
      addPart(g, cylGeo, toonMat('#A8D2AF', 0.74), ax, 0.6, 0, 0, 0, ax < 0 ? 0.28 : -0.28, 0.16, 0.38, 0.16);
      addPart(g, sphereGeo, furMat, ax * 1.12, 0.42, 0.04, 0, 0, 0, 0.13, 0.13, 0.13);
    }
    addPart(g, sphereGeo, furMat, 0, 1.08, 0, 0, 0, 0, 0.66, 0.58, 0.62);
    addPart(g, sphereGeo, hairMat, 0, 1.18, -0.04, 0, 0, 0, 0.7, 0.48, 0.66);
    for (const hx of [-0.18, 0, 0.18]) {
      addPart(g, sphereGeo, hairMat, hx, 1.24, 0.25, 0, 0, 0, 0.22, 0.16, 0.16);
    }
    // 크림 캡틴 모자 + 골드 스타 엠블럼
    addPart(g, cylGeo, toonMat('#F8ECDA', 0.7), 0, 1.42, -0.02, -0.12, 0, 0, 0.74, 0.24, 0.72);
    addPart(g, cylGeo, goldMat, 0, 1.31, 0.04, -0.12, 0, 0, 0.68, 0.05, 0.68);
    addPart(g, get3DStarGeo(), goldMat, 0, 1.45, 0.35, -0.12, 0, 0, 0.24, 0.24, 0.24);
  } else if (sp.id === 'poodle') {
    // 푸들 가이드: 복슬복슬 화이트 컬 + 차콜 베레모 + 핑크·크림 스트라이프 머플러
    addPart(g, cylGeo, furMat, -0.14, 0.18, 0, 0, 0, 0, 0.18, 0.36, 0.18);
    addPart(g, cylGeo, furMat, 0.14, 0.18, 0, 0, 0, 0, 0.18, 0.36, 0.18);
    addPart(g, sphereGeo, furMat, 0, 0.56, 0, 0, 0, 0, 0.62, 0.54, 0.56);
    addPart(g, cylGeo, toonMat('#F49EB4', 0.7), 0, 0.8, 0.02, 0, 0, 0, 0.54, 0.16, 0.52);
    addPart(g, boxGeo, toonMat('#F49EB4', 0.7), 0.14, 0.64, 0.26, -0.15, 0, -0.18, 0.16, 0.32, 0.08);
    addPart(g, sphereGeo, furMat, 0, 1.06, 0, 0, 0, 0, 0.66, 0.58, 0.62);
    for (const ex of [-0.34, 0.34]) {
      addPart(g, sphereGeo, furMat, ex, 1.02, 0, 0, 0, 0, 0.28, 0.38, 0.28);
    }
    addPart(g, sphereGeo, furMat, 0, 1.3, 0.06, 0, 0, 0, 0.48, 0.24, 0.44);
    addPart(g, sphereGeo, toonMat('#3E3936', 0.75), -0.08, 1.38, -0.02, 0, 0, 0.32, 0.58, 0.18, 0.56);
  } else if (sp.id === 'bunny') {
    // 라이벌 토끼: 라벤더 후드티 + 쫑긋 귀 + 양손에 든 3D 황금 별
    addPart(g, cylGeo, furMat, -0.14, 0.18, 0, 0, 0, 0, 0.17, 0.36, 0.17);
    addPart(g, cylGeo, furMat, 0.14, 0.18, 0, 0, 0, 0, 0.17, 0.36, 0.17);
    addPart(g, coneGeo, toonMat('#CBB2EA', 0.72), 0, 0.58, 0, 0, 0, 0, 0.68, 0.58, 0.58);
    addPart(g, get3DStarGeo(), goldMat, 0, 0.66, 0.32, 0, 0, 0, 0.42, 0.42, 0.42);
    addPart(g, sphereGeo, furMat, 0, 1.05, 0, 0, 0, 0, 0.66, 0.58, 0.62);
    for (const ex of [-0.16, 0.16]) {
      addPart(g, sphereGeo, furMat, ex, 1.48, 0, 0, 0, ex < 0 ? 0.12 : -0.12, 0.17, 0.48, 0.12);
      addPart(g, sphereGeo, toonMat('#FFB2C5', 0.7), ex, 1.47, 0.04, 0, 0, ex < 0 ? 0.12 : -0.12, 0.1, 0.34, 0.06);
    }
  } else {
    addPart(g, cylGeo, furMat, -0.14, 0.18, 0, 0, 0, 0, 0.16, 0.36, 0.16);
    addPart(g, cylGeo, furMat, 0.14, 0.18, 0, 0, 0, 0, 0.16, 0.36, 0.16);
    if (avatarCfg.outfit === 'apron') {
      addPart(g, coneGeo, outfitMat, 0, 0.56, 0, 0, 0, 0, 0.66, 0.58, 0.56);
      addPart(g, boxGeo, accentMat, 0, 0.54, 0.22, -0.12, 0, 0, 0.34, 0.42, 0.08);
    } else if (avatarCfg.outfit === 'cape') {
      addPart(g, cylGeo, accentMat, 0, 0.54, 0, 0, 0, 0, 0.52, 0.52, 0.46);
      addPart(g, coneGeo, outfitMat, 0, 0.66, 0, 0, 0, 0, 0.74, 0.36, 0.66);
    } else {
      addPart(g, sphereGeo, outfitMat, 0, 0.56, 0, 0, 0, 0, 0.62, 0.56, 0.54);
    }
    addPart(g, sphereGeo, furMat, 0, 1.04, 0, 0, 0, 0, 0.66, 0.58, 0.62);
    addPart(g, sphereGeo, hairMat, 0, 1.2, 0.08, 0, 0, 0, 0.52, 0.22, 0.48);
    addPart(g, sphereGeo, furMat, -0.24, 1.26, 0, 0, 0, 0, 0.18, 0.18, 0.14);
    addPart(g, sphereGeo, furMat, 0.24, 1.26, 0, 0, 0, 0, 0.18, 0.18, 0.14);
  }

  // 눈동자 & 볼터치 하이라이트
  addPart(g, sphereGeo, eyeMat, -0.13, 1.06, 0.29, 0, 0, 0, 0.085, 0.105, 0.05);
  addPart(g, sphereGeo, eyeMat, 0.13, 1.06, 0.29, 0, 0, 0, 0.085, 0.105, 0.05);
  addPart(g, sphereGeo, whiteMat, -0.11, 1.085, 0.31, 0, 0, 0, 0.032, 0.032, 0.032);
  addPart(g, sphereGeo, whiteMat, 0.15, 1.085, 0.31, 0, 0, 0, 0.032, 0.032, 0.032);
  addPart(g, sphereGeo, toonMat('#FFA6B8', 0.7), -0.2, 0.99, 0.26, 0, 0, 0, 0.09, 0.05, 0.04);
  addPart(g, sphereGeo, toonMat('#FFA6B8', 0.7), 0.2, 0.99, 0.26, 0, 0, 0, 0.09, 0.05, 0.04);

  if (worldScale !== 1) g.scale.setScalar(worldScale);
  return g;
}

export function buildFirstPersonHands(avatarCfg, catalogs, activeTool = 'hand') {
  const sp = catalogs.species.find((s) => s.id === avatarCfg.species) || catalogs.species[0];
  const col = catalogs.colors.find((c) => c.id === avatarCfg.color) || catalogs.colors[0];

  const root = new THREE.Group();
  const sleeveMat = toonMat(col.hex, 0.72);
  const pawMat = toonMat(sp.bodyTint, 0.78);

  addPart(root, cylGeo, sleeveMat, -0.32, -0.34, -0.48, 0.9, 0, -0.25, 0.13, 0.34, 0.13);
  addPart(root, sphereGeo, pawMat, -0.28, -0.23, -0.37, 0, 0, 0, 0.13, 0.11, 0.14);
  addPart(root, cylGeo, sleeveMat, 0.34, -0.34, -0.48, 0.9, 0, 0.25, 0.13, 0.34, 0.13);
  addPart(root, sphereGeo, pawMat, 0.29, -0.23, -0.37, 0, 0, 0, 0.13, 0.11, 0.14);

  // 오른손 장착 도구 비주얼
  const toolGrp = new THREE.Group();
  if (activeTool === 'watering') {
    addPart(toolGrp, cylGeo, toonMat('#82CEF5', 0.45), 0.28, -0.15, -0.46, 0, 0, 0, 0.16, 0.16, 0.16);
    addPart(toolGrp, cylGeo, toonMat('#82CEF5', 0.45), 0.24, -0.1, -0.56, 0.8, 0, 0, 0.04, 0.16, 0.04);
  } else if (activeTool === 'rod') {
    addPart(toolGrp, cylGeo, toonMat('#9E6B40', 0.65), 0.26, -0.05, -0.58, 0.75, 0, 0.15, 0.025, 0.55, 0.025);
  } else if (activeTool === 'net') {
    addPart(toolGrp, cylGeo, toonMat('#9E6B40', 0.65), 0.27, -0.08, -0.52, 0.6, 0, 0.15, 0.025, 0.38, 0.025);
    addPart(toolGrp, sphereGeo, toonMat('#FFFDF7', 0.8, 0, 0, 0, 0.65), 0.24, 0.08, -0.64, 0, 0, 0, 0.18, 0.18, 0.18);
  } else if (activeTool === 'hammer' || activeTool === 'wand') {
    addPart(toolGrp, cylGeo, toonMat('#9E6B40', 0.65), 0.28, -0.12, -0.45, 0.35, 0, 0.18, 0.03, 0.3, 0.03);
    addPart(toolGrp, octGeo, toonMat('#FFE478', 0.35, 0, 0xFFC94D, 0.85), 0.25, 0.01, -0.5, 0, 0, 0, 0.12, 0.12, 0.12);
  }
  root.add(toolGrp);
  return root;
}
