// 쁘띠 플래닛(Petit Planet) — 3D 별바다 행성 지형 · 루카 나무 · 건물 · 가구 · 아바타 메쉬 팩토리
import * as THREE from 'three';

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

function buildFluffyCloud(parent, x, y, z, scale = 1, color = '#FFFDF8') {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const m = toonMat(color, 0.85);
  addPart(g, sphereGeo, m, 0, 0, 0, 0, 0, 0, 0.95 * scale, 0.7 * scale, 0.75 * scale);
  addPart(g, sphereGeo, m, -0.38 * scale, -0.05 * scale, 0.03 * scale, 0, 0, 0, 0.68 * scale, 0.54 * scale, 0.6 * scale);
  addPart(g, sphereGeo, m, 0.4 * scale, -0.05 * scale, -0.03 * scale, 0, 0, 0, 0.7 * scale, 0.56 * scale, 0.6 * scale);
  addPart(g, sphereGeo, m, 0.1 * scale, 0.22 * scale, 0, 0, 0, 0, 0.62 * scale, 0.52 * scale, 0.56 * scale);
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

  const groundMat = toonMat(envColors.groundHex, 0.86);
  const cliffMat = toonMat(envColors.cliffHex || '#B68352', 0.78);
  const sandMat = toonMat('#F6E3B8', 0.85);
  const waterMat = toonMat(envColors.waterHex, 0.22, 0.12, 0x3898B8, 0.18, 0.86);
  const foamMat = toonMat('#EEFCFF', 0.3, 0, 0xBCEFFF, 0.45, 0.9);
  const starSeaMat = toonMat(envColors.waterHex, 0.28, 0.18, 0x2B689C, 0.22, 0.88);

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

  // 14x14 격자 지형 생성
  for (let gz = 0; gz < GRID_N; gz++) {
    for (let gx = 0; gx < GRID_N; gx++) {
      const cell = terrainGrid[gz][gx];
      const { x, z } = gridToWorld(gx, gz);
      const isEdgeBeach = (gz >= GRID_N - 2 || gx === 0 || gx === GRID_N - 1) && cell.h === 0;
      const topY = cell.water ? Math.max(-0.18, cell.h * ELEV_STEP - 0.18) : cell.h * ELEV_STEP;

      if (cell.water) {
        // 강 · 연못 수조 바닥 & 반투명 물결
        addPart(root, boxGeo, sandMat, x, topY - 0.35, z, 0, 0, 0, TILE_SIZE * 0.99, 0.5, TILE_SIZE * 0.99);
        const wTile = addPart(root, boxGeo, waterMat, x, topY + 0.04, z, 0, 0, 0, TILE_SIZE * 0.99, 0.14, TILE_SIZE * 0.99);
        wTile.userData = { isTerrainTile: true, gx, gz, surfaceZone: 'water' };
        floorMeshes.push(wTile);
      } else {
        const baseH = 0.9 + cell.h * ELEV_STEP;
        const body = addPart(root, boxGeo, cliffMat, x, baseH * 0.5 - 0.9 + 0.02, z, 0, 0, 0, TILE_SIZE * 0.99, baseH, TILE_SIZE * 0.99);
        body.userData = { isTerrainTile: true, gx, gz, surfaceZone: 'outdoor' };

        const capMat = isEdgeBeach ? sandMat : groundMat;
        const cap = addPart(root, boxGeo, capMat, x, topY + 0.06, z, 0, 0, 0, TILE_SIZE * 1.0, 0.14, TILE_SIZE * 1.0);
        cap.userData = { isTerrainTile: true, gx, gz, surfaceZone: 'outdoor' };
        floorMeshes.push(cap);
      }

      // 절벽 폭포 (waterfall 플래그)
      if (cell.waterfall && cell.h >= 1) {
        const wfH = cell.h * ELEV_STEP + 0.15;
        const wf = addPart(root, boxGeo, waterMat, x, wfH * 0.5, z + TILE_SIZE * 0.49, 0.06, 0, 0, TILE_SIZE * 0.74, wfH, 0.22);
        const splash = addPart(root, cylGeo, foamMat, x, 0.12, z + TILE_SIZE * 0.56, 0, 0, 0, TILE_SIZE * 0.8, 0.16, 0.55);
        waterfallMeshes.push(wf, splash);
      }

      // 경로(Path) 및 데칼(Decal) 페인팅
      if (cell.decal && !cell.water) {
        const dy = cell.h * ELEV_STEP + 0.135;
        if (cell.decal === 'wood_path') {
          for (let p = -1; p <= 1; p++) {
            addPart(root, boxGeo, toonMat('#C78F5B', 0.72), x, dy, z + p * 0.56, 0, 0, 0, 1.62, 0.04, 0.42);
          }
        } else if (cell.decal === 'stone_path') {
          for (const [ox, oz, r] of [[-0.4, -0.35, 0.46], [0.38, -0.32, 0.42], [-0.3, 0.38, 0.44], [0.42, 0.38, 0.48], [0, 0, 0.52]]) {
            addPart(root, cylGeo, toonMat('#EFE6D5', 0.78), x + ox, dy, z + oz, 0, 0, 0, r, 0.04, r);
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

  // 행성 테두리 포근한 둥근 미니어처 나무 장식
  for (const [tx, tz, sc] of [[-11.8, -8.5, 0.92], [11.8, -8.2, 0.88], [-12.2, 2.2, 0.85], [12.0, 2.5, 0.9], [-9.6, -11.5, 0.82], [9.6, -11.2, 0.86]]) {
    addPart(root, cylGeo, toonMat('#8C5A35', 0.74), tx, 0.85 * sc, tz, 0, 0, 0, 0.42 * sc, 1.5 * sc, 0.42 * sc);
    addPart(root, sphereGeo, toonMat(seasonCfg.foliageHex, 0.78), tx, 1.95 * sc, tz, 0, 0, 0, 1.85 * sc, 1.55 * sc, 1.85 * sc);
    addPart(root, sphereGeo, toonMat(seasonCfg.sakuraHex, 0.78), tx + 0.35, 2.45 * sc, tz - 0.2, 0, 0, 0, 1.2 * sc, 1.05 * sc, 1.2 * sc);
  }

  // 남쪽 해변 선착장 & 구름 별바다 항해선
  const dockPos = gridToWorld(7, 13);
  const dockGrp = new THREE.Group();
  dockGrp.position.set(dockPos.x, 0.08, dockPos.z + 2.6);
  addPart(dockGrp, boxGeo, toonMat('#B98252', 0.72), 0, 0.08, 0, 0, 0, 0, 3.2, 0.18, 4.8);
  // 항해선(Starsea Airship Boat)
  const boat = new THREE.Group();
  boat.position.set(0, 0.35, 3.4);
  boat.userData = { interactKind: 'starsea_voyage' };
  addPart(boat, boxGeo, toonMat('#9E673B', 0.68), 0, 0.25, 0, 0, 0, 0, 2.2, 0.65, 3.6);
  addPart(boat, cylGeo, toonMat('#7A4B27', 0.7), 0, 1.65, 0, 0, 0, 0, 0.14, 2.6, 0.14);
  addPart(boat, boxGeo, toonMat('#FFFDF5', 0.8), 0, 1.85, 0.1, 0, 0, 0, 1.95, 1.55, 0.12);
  buildFluffyCloud(boat, -1.25, 1.45, 0, 0.85, '#E3F5FF');
  buildFluffyCloud(boat, 1.25, 1.45, 0, 0.85, '#E3F5FF');
  addPart(boat, sphereGeo, toonMat('#FFE999', 0.3, 0, 0xFFCE54, 1.3), 0, 0.85, -1.85, 0, 0, 0, 0.3, 0.3, 0.3);
  dockGrp.add(boat);
  root.add(dockGrp);

  return { root, floorMeshes, waterfallMeshes, starSeaShip: boat };
}

// ==================== 2. 루카 나무(Luca Arbor) 3D 생성 ====================
export function buildLucaArborMesh(level, seasonCfg) {
  const g = new THREE.Group();
  const s = 0.92 + level * 0.16;
  const trunkMat = toonMat('#9F6A3F', 0.72);
  const leafMat = toonMat(seasonCfg.foliageHex, 0.78);
  const leafLight = toonMat(seasonCfg.sakuraHex, 0.76);
  const fruitMat = toonMat('#FFE885', 0.3, 0.1, 0xFFCF48, 1.35);

  // 신비한 뿌리 제단 & 루카 오라 링
  addPart(g, cylGeo, toonMat('#85BD5E', 0.82), 0, 0.1, 0, 0, 0, 0, 3.8 * s, 0.2, 3.8 * s);
  addPart(g, cylGeo, trunkMat, 0, 1.55 * s, 0, 0, 0, 0.05, 0.95 * s, 3.1 * s, 0.95 * s);
  addPart(g, cylGeo, trunkMat, -0.55 * s, 2.5 * s, 0.2 * s, 0, 0, 0.42, 0.45 * s, 1.5 * s, 0.45 * s);
  addPart(g, cylGeo, trunkMat, 0.6 * s, 2.55 * s, -0.2 * s, 0, 0, -0.42, 0.45 * s, 1.5 * s, 0.45 * s);

  // 풍성한 루카 수관
  addPart(g, sphereGeo, leafMat, 0, 3.6 * s, 0, 0, 0, 0, 3.6 * s, 2.5 * s, 3.6 * s);
  addPart(g, sphereGeo, leafLight, -1.3 * s, 3.2 * s, 0.6 * s, 0, 0, 0, 2.2 * s, 1.8 * s, 2.2 * s);
  addPart(g, sphereGeo, leafLight, 1.35 * s, 3.3 * s, -0.5 * s, 0, 0, 0, 2.3 * s, 1.85 * s, 2.3 * s);
  addPart(g, sphereGeo, leafMat, 0, 4.55 * s, 0, 0, 0, 0, 2.3 * s, 1.7 * s, 2.3 * s);

  // 레벨에 비례해 열리는 빛나는 루카 별열매들
  const fruitCount = 3 + level * 2;
  for (let i = 0; i < fruitCount; i++) {
    const ang = (i / fruitCount) * Math.PI * 2;
    const rad = 1.45 * s;
    addPart(g, octGeo, fruitMat, Math.cos(ang) * rad, (2.65 + (i % 2) * 0.45) * s, Math.sin(ang) * rad, 0, ang, 0, 0.48, 0.58, 0.48);
  }

  const auraLight = new THREE.PointLight(0xFFE382, 1.2 + level * 0.25, 14, 1.6);
  auraLight.position.set(0, 3.2 * s, 0);
  g.add(auraLight);

  g.userData = { interactKind: 'luca_arbor' };
  return g;
}

// ==================== 3. 주요 행성 건물 메쉬 (광장 본관, 내 집, 박물관, 상점, 이웃집) ====================
export function buildPlanetBuildingMesh(bId) {
  const g = new THREE.Group();
  const wood = toonMat('#B78050', 0.72);
  const woodDark = toonMat('#855530', 0.75);
  const cream = toonMat('#FFF7E5', 0.8);
  const sage = toonMat('#8BC262', 0.76);
  const peach = toonMat('#FFA48E', 0.74);
  const gold = toonMat('#FFE074', 0.35, 0.2, 0xFFC947, 0.7);
  const winGlow = toonMat('#FFF4BA', 0.3, 0, 0xFFD269, 0.95);

  if (bId === 'plaza_hq') {
    // 광장 본관 (고정 기준점 · 시계탑 파빌리온)
    addPart(g, boxGeo, toonMat('#E9D5B5', 0.8), 0, 0.12, 0, 0, 0, 0, 5.2, 0.24, 5.2);
    addPart(g, boxGeo, cream, 0, 1.45, -0.4, 0, 0, 0, 3.8, 2.5, 3.2);
    addPart(g, coneGeo, sage, 0, 3.35, -0.4, 0, Math.PI / 4, 0, 4.9, 1.6, 4.9);
    // 시계탑 & 별 풍향계
    addPart(g, boxGeo, wood, 0, 3.9, -0.4, 0, 0, 0, 1.35, 1.6, 1.35);
    addPart(g, cylGeo, cream, 0, 4.05, 0.3, Math.PI / 2, 0, 0, 0.72, 0.08, 0.72);
    addPart(g, coneGeo, peach, 0, 5.1, -0.4, 0, Math.PI / 4, 0, 1.85, 1.0, 1.85);
    addPart(g, octGeo, gold, 0, 5.85, -0.4, 0, 0, 0, 0.55, 0.55, 0.55);
    addPart(g, boxGeo, toonMat('#F3A6B8', 0.65), 0, 0.95, 1.22, 0, 0, 0, 1.15, 1.7, 0.12);
  } else if (bId === 'player_house') {
    // 내 우동 코티지 (실내 입장 가능!)
    addPart(g, boxGeo, wood, 0, 0.12, 0, 0, 0, 0, 4.8, 0.24, 4.8);
    addPart(g, boxGeo, cream, 0, 1.45, -0.2, 0, 0, 0, 3.9, 2.5, 3.5);
    // 통나무 코너 & 초록 지붕
    addPart(g, coneGeo, sage, 0, 3.4, -0.2, 0, Math.PI / 4, 0, 5.2, 1.8, 5.2);
    addPart(g, cylGeo, woodDark, 1.2, 3.8, -0.8, 0, 0, 0, 0.48, 1.2, 0.48);
    buildFluffyCloud(g, 1.2, 4.65, -0.8, 0.55, '#FFFFFF');
    // 핑크 아치 현관문 & 빛나는 창문
    addPart(g, boxGeo, toonMat('#F59EB3', 0.65), 0, 0.95, 1.56, 0, 0, 0, 1.15, 1.75, 0.14);
    addPart(g, boxGeo, winGlow, -1.15, 1.45, 1.56, 0, 0, 0, 0.75, 0.75, 0.1);
    addPart(g, boxGeo, winGlow, 1.15, 1.45, 1.56, 0, 0, 0, 0.75, 0.75, 0.1);
  } else if (bId === 'omni_gallery') {
    // 만물 박물관 (황금 별 유리돔 & 기둥)
    addPart(g, boxGeo, toonMat('#EFE4CE', 0.78), 0, 0.15, 0, 0, 0, 0, 5.0, 0.3, 4.6);
    addPart(g, boxGeo, cream, 0, 1.55, -0.15, 0, 0, 0, 4.2, 2.6, 3.6);
    addPart(g, sphereGeo, toonMat('#BCE8FF', 0.2, 0.3, 0x8ED8FF, 0.45, 0.85), 0, 3.15, -0.15, 0, 0, 0, 2.8, 1.8, 2.8);
    addPart(g, octGeo, gold, 0, 4.3, -0.15, 0, 0, 0, 0.65, 0.65, 0.65);
    for (const px of [-1.4, -0.55, 0.55, 1.4]) {
      addPart(g, cylGeo, toonMat('#FFFDF9', 0.7), px, 1.35, 1.75, 0, 0, 0, 0.26, 2.3, 0.26);
    }
    addPart(g, boxGeo, woodDark, 0, 0.95, 1.66, 0, 0, 0, 1.25, 1.75, 0.12);
  } else if (bId === 'general_shop') {
    // 별숲 잡화 · StarDash · 마켓 상점
    addPart(g, boxGeo, wood, 0, 0.1, 0, 0, 0, 0, 4.6, 0.2, 3.4);
    addPart(g, boxGeo, cream, 0, 1.3, -0.2, 0, 0, 0, 3.8, 2.2, 2.5);
    addPart(g, boxGeo, peach, 0, 2.55, 0.15, 0.22, 0, 0, 4.2, 0.35, 3.2);
    addPart(g, boxGeo, woodDark, -1.1, 0.55, 1.25, 0, 0, 0, 0.9, 0.55, 0.65);
    addPart(g, sphereGeo, toonMat('#FF7A8A', 0.65), -1.1, 0.9, 1.25, 0, 0, 0, 0.5, 0.3, 0.5);
    addPart(g, octGeo, gold, 1.25, 0.85, 1.25, 0, 0, 0, 0.55, 0.75, 0.55);
  } else {
    // 이웃 프렌즈 오두막 (보바 수달 / 밀크 토끼)
    const roofCol = bId === 'neighbor_house_1' ? '#8DD4B8' : '#FFB5C8';
    addPart(g, boxGeo, wood, 0, 0.1, 0, 0, 0, 0, 4.2, 0.2, 4.2);
    addPart(g, cylGeo, cream, 0, 1.3, -0.1, 0, 0, 0, 3.4, 2.2, 3.4);
    addPart(g, coneGeo, toonMat(roofCol, 0.74), 0, 2.95, -0.1, 0, 0, 0, 4.3, 1.65, 4.3);
    addPart(g, boxGeo, woodDark, 0, 0.88, 1.58, 0, 0, 0, 0.98, 1.55, 0.14);
    addPart(g, boxGeo, winGlow, 0.95, 1.35, 1.35, 0, 0.5, 0, 0.62, 0.62, 0.1);
  }

  g.userData = { buildingId: bId, interactKind: 'building' };
  return g;
}

// ==================== 4. 생활 루프 필드 오브젝트 (농작물·별광석·표류별·물고기·곤충) ====================
export function buildCropPlotMesh(plot, cropCfg) {
  const g = new THREE.Group();
  const soilHex = plot.watered ? '#6E472B' : '#B6895B';
  addPart(g, boxGeo, toonMat(soilHex, 0.92), 0, 0.05, 0, 0, 0, 0, 1.25, 0.1, 1.25);

  if (plot.fertilized) {
    for (const [fx, fz] of [[-0.38, -0.35], [0.4, 0.32], [-0.3, 0.38], [0.35, -0.36]]) {
      addPart(g, sphereGeo, toonMat('#FFE680', 0.3, 0, 0xFFD043, 1.0), fx, 0.13, fz, 0, 0, 0, 0.1, 0.06, 0.1);
    }
  }

  if (plot.cropId && cropCfg) {
    const prog = plot.stage || 0; // 0: 씨앗, 1: 새싹, 2: 다 자람(수확 가능)
    if (prog === 0) {
      addPart(g, sphereGeo, toonMat('#88C959', 0.8), 0, 0.14, 0, 0, 0, 0, 0.2, 0.16, 0.2);
    } else if (prog === 1) {
      addPart(g, cylGeo, toonMat('#6DB344', 0.8), 0, 0.24, 0, 0, 0, 0, 0.1, 0.32, 0.1);
      addPart(g, sphereGeo, toonMat('#8FD162', 0.8), -0.12, 0.34, 0, 0, 0, 0.4, 0.24, 0.1, 0.14);
      addPart(g, sphereGeo, toonMat('#8FD162', 0.8), 0.12, 0.34, 0, 0, 0, -0.4, 0.24, 0.1, 0.14);
    } else {
      const fruitMat = toonMat(cropCfg.color, 0.5, 0.08, cropCfg.isHybrid ? 0xFFD56B : 0x000000, cropCfg.isHybrid ? 0.55 : 0);
      addPart(g, sphereGeo, toonMat('#6DB344', 0.8), 0, 0.22, 0, 0, 0, 0, 0.65, 0.24, 0.65);
      addPart(g, sphereGeo, fruitMat, 0, 0.44, 0, 0, 0, 0, 0.46, 0.44, 0.46);
      if (plot.quality >= 3 || cropCfg.isHybrid) {
        addPart(g, octGeo, toonMat('#FFF08A', 0.25, 0, 0xFFD952, 1.2), 0, 0.78, 0, 0, 0, 0, 0.22, 0.22, 0.22);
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
  g.userData = { interactKind: isDriftBottle ? 'drift_star' : 'star_ore', nodeId };
  return g;
}

export function buildFishShadowMesh(fishId) {
  const g = new THREE.Group();
  addPart(g, sphereGeo, toonMat('#2B5D7C', 0.5, 0, 0, 0, 0.72), 0, 0.05, 0, 0, 0, 0, 0.32, 0.06, 0.64);
  addPart(g, coneGeo, toonMat('#2B5D7C', 0.5, 0, 0, 0, 0.72), 0, 0.05, -0.36, -Math.PI / 2, 0, 0, 0.26, 0.24, 0.06);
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
    case 'fantasy_bath': {
      addPart(root, cylGeo, sage, 0, 0.05, 0, 0, 0, 0, 2.15, 0.1, 1.6);
      addPart(root, cylGeo, pink, 0.22, 0.42, 0.08, 0, 0, 0, 1.35, 0.68, 0.98);
      addPart(root, cylGeo, cream, 0.22, 0.75, 0.08, 0, 0, 0, 1.44, 0.12, 1.06);
      addPart(root, cylGeo, sky, 0.22, 0.69, 0.08, 0, 0, 0, 1.24, 0.08, 0.86);
      buildRubberDuck(root, 0.42, 0.72, 0.16, 0.9);
      buildFluffyCloud(root, -0.52, 1.08, -0.25, 1.12);
      break;
    }
    case 'forest_table': {
      addPart(root, boxGeo, woodWarm, 0, 0.76, 0, 0, 0, 0, 2.02, 0.12, 1.22);
      for (const [lx, lz] of [[-0.82, -0.45], [0.82, -0.45], [-0.82, 0.45], [0.82, 0.45]]) {
        addPart(root, cylGeo, woodDark, lx, 0.38, lz, 0, 0, 0, 0.14, 0.76, 0.14);
      }
      addPart(root, boxGeo, pink, 0, 0.825, 0, 0, 0, 0, 1.55, 0.02, 1.25);
      addPart(root, cylGeo, cream, -0.52, 0.24, 0.78, 0, 0, 0, 0.42, 0.48, 0.42);
      addPart(root, cylGeo, cream, 0.52, 0.24, 0.78, 0, 0, 0, 0.42, 0.48, 0.42);
      break;
    }
    case 'forest_rack': {
      addPart(root, cylGeo, sage, 0, 0.04, 0, 0, 0, 0, 1.4, 0.08, 1.1);
      addPart(root, cylGeo, woodDark, -0.25, 0.75, -0.05, 0, 0, 0, 0.08, 1.35, 0.08);
      addPart(root, coneGeo, cream, -0.25, 0.95, -0.05, 0, 0, 0, 0.58, 0.72, 0.48);
      addPart(root, boxGeo, woodDark, 0.42, 0.82, -0.14, -0.1, 0, 0, 0.42, 1.5, 0.12);
      addPart(root, sphereGeo, pink, 0.42, 1.18, -0.12, 0, 0, 0, 0.26, 0.24, 0.26);
      break;
    }
    case 'forest_sofa': {
      addPart(root, boxGeo, woodDark, -0.2, 0.1, 0, 0, 0, 0, 1.75, 0.12, 0.92);
      addPart(root, boxGeo, sage, -0.2, 0.34, 0.04, 0, 0, 0, 1.68, 0.36, 0.84);
      addPart(root, boxGeo, sageDark, -0.2, 0.72, -0.32, 0, 0, 0, 1.68, 0.62, 0.26);
      addPart(root, boxGeo, sageDark, -0.98, 0.52, 0.02, 0, 0, 0, 0.24, 0.48, 0.88);
      addPart(root, boxGeo, sageDark, 0.58, 0.52, 0.02, 0, 0, 0, 0.24, 0.48, 0.88);
      addPart(root, sphereGeo, butter, -0.52, 0.62, -0.08, 0, 0, 0, 0.36, 0.32, 0.22);
      addPart(root, sphereGeo, peach, 0.18, 0.62, -0.08, 0, 0, 0, 0.36, 0.32, 0.22);
      addPart(root, cylGeo, woodWarm, 0.92, 0.85, -0.15, 0, 0, 0, 0.09, 1.55, 0.09);
      addPart(root, sphereGeo, sage, 0.92, 1.56, -0.15, 0, 0, 0, 0.52, 0.44, 0.52);
      addPart(root, sphereGeo, bulbMat, 0.82, 1.46, 0.04, 0, 0, 0, 0.18, 0.18, 0.18);
      const pl = new THREE.PointLight(0xFFD584, 1.2, 6.5, 1.8);
      pl.position.set(0.92, 1.55, 0.05);
      root.add(pl);
      lights.push(pl);
      break;
    }
    case 'cloud_bed': {
      addPart(root, boxGeo, woodWarm, 0, 0.24, 0, 0, 0, 0, 2.15, 0.36, 2.35);
      addPart(root, boxGeo, cream, 0, 0.5, 0.05, 0, 0, 0, 2.0, 0.24, 2.15);
      addPart(root, boxGeo, pink, 0, 0.55, 0.32, 0, 0, 0, 2.04, 0.2, 1.52);
      buildFluffyCloud(root, 0, 1.05, -1.02, 1.45);
      addPart(root, sphereGeo, butter, -0.45, 0.72, -0.68, 0, 0, 0, 0.48, 0.22, 0.36);
      addPart(root, sphereGeo, butter, 0.45, 0.72, -0.68, 0, 0, 0, 0.48, 0.22, 0.36);
      break;
    }
    case 'espresso_counter': {
      addPart(root, boxGeo, cream, 0, 0.48, 0, 0, 0, 0, 1.82, 0.96, 0.78);
      addPart(root, boxGeo, woodWarm, 0, 0.99, 0, 0, 0, 0, 1.92, 0.08, 0.86);
      addPart(root, boxGeo, sage, -0.48, 1.24, -0.1, 0, 0, 0, 0.48, 0.42, 0.38);
      addPart(root, boxGeo, sky, 0.42, 1.18, 0, 0, 0, 0, 0.62, 0.3, 0.46);
      break;
    }
    case 'wood_bookshelf': {
      addPart(root, boxGeo, woodWarm, 0, 0.97, 0, 0, 0, 0, 1.56, 1.94, 0.52);
      for (const sy of [0.48, 0.98, 1.48]) addPart(root, boxGeo, woodDark, 0, sy, 0.03, 0, 0, 0, 1.44, 0.07, 0.48);
      for (let i = 0; i < 7; i++) addPart(root, boxGeo, i % 2 ? peach : sage, -0.48 + i * 0.15, 1.16, 0.05, 0, 0, 0, 0.1, 0.28, 0.32);
      break;
    }
    case 'moss_rug': {
      addPart(root, cylGeo, sage, 0, 0.02, 0, 0, 0, 0, 2.75, 0.04, 2.05);
      addPart(root, cylGeo, cream, 0, 0.026, 0, 0, 0, 0, 2.25, 0.035, 1.62);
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
export function buildAvatarMesh(avatarCfg, catalogs) {
  const sp = catalogs.species.find((s) => s.id === avatarCfg.species) || catalogs.species[0];
  const col = catalogs.colors.find((c) => c.id === avatarCfg.color) || catalogs.colors[0];
  const hairCol = catalogs.colors.find((c) => c.id === (avatarCfg.hairColor || avatarCfg.color)) || col;
  const eyeCfg = (catalogs.eyes || []).find((e) => e.id === avatarCfg.eye) || { pupilHex: '#4E3629' };

  const g = new THREE.Group();
  const furMat = toonMat(sp.bodyTint, 0.78);
  const outfitMat = toonMat(col.hex, 0.72);
  const accentMat = toonMat(col.accent, 0.75);
  const hairMat = toonMat(hairCol.hex, 0.7);
  const eyeMat = toonMat(eyeCfg.pupilHex, 0.3);
  const whiteMat = toonMat('#FFFFFF', 0.2);

  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 20),
    new THREE.MeshBasicMaterial({ color: 0x4A331E, transparent: true, opacity: 0.25 })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  g.add(shadowDisc);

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

  // 눈동자 & 별 하이라이트
  addPart(g, sphereGeo, eyeMat, -0.13, 1.05, 0.28, 0, 0, 0, 0.08, 0.1, 0.05);
  addPart(g, sphereGeo, eyeMat, 0.13, 1.05, 0.28, 0, 0, 0, 0.08, 0.1, 0.05);
  addPart(g, sphereGeo, whiteMat, -0.11, 1.075, 0.3, 0, 0, 0, 0.03, 0.03, 0.03);
  addPart(g, sphereGeo, whiteMat, 0.15, 1.075, 0.3, 0, 0, 0, 0.03, 0.03, 0.03);

  // 헤어 파츠
  const hair = avatarCfg.hair || 'bob';
  addPart(g, sphereGeo, hairMat, 0, 1.2, 0.08, 0, 0, 0, 0.52, 0.22, 0.48);
  if (hair === 'twintail') {
    addPart(g, sphereGeo, hairMat, -0.34, 1.02, -0.04, 0, 0, 0.35, 0.18, 0.34, 0.18);
    addPart(g, sphereGeo, hairMat, 0.34, 1.02, -0.04, 0, 0, -0.35, 0.18, 0.34, 0.18);
  } else if (hair === 'fluffy_wave') {
    addPart(g, sphereGeo, hairMat, 0, 1.06, -0.16, 0, 0, 0, 0.68, 0.48, 0.45);
  }

  // 동물 귀
  if (sp.earStyle === 'bunny') {
    addPart(g, sphereGeo, furMat, -0.15, 1.44, 0, 0, 0, 0.1, 0.14, 0.42, 0.1);
    addPart(g, sphereGeo, furMat, 0.15, 1.44, 0, 0, 0, -0.1, 0.14, 0.42, 0.1);
  } else {
    addPart(g, sphereGeo, furMat, -0.24, 1.26, 0, 0, 0, 0, 0.18, 0.18, 0.14);
    addPart(g, sphereGeo, furMat, 0.24, 1.26, 0, 0, 0, 0, 0.18, 0.18, 0.14);
  }

  if (avatarCfg.hat === 'sprout') {
    addPart(g, sphereGeo, outfitMat, 0, 1.33, -0.02, 0, 0, 0, 0.44, 0.16, 0.44);
    addPart(g, sphereGeo, toonMat('#7AC143', 0.7), 0.05, 1.45, 0, 0, 0, -0.3, 0.14, 0.08, 0.08);
  } else if (avatarCfg.hat === 'bonnet') {
    addPart(g, cylGeo, toonMat('#F3D59B', 0.75), 0, 1.32, -0.02, 0.2, 0, 0, 0.62, 0.1, 0.58);
  } else if (avatarCfg.hat === 'cloud_pin') {
    buildFluffyCloud(g, 0.22, 1.28, 0.16, 0.22);
  }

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
