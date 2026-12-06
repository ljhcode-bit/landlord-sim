// 쁘띠 플래닛(Petit Planet) — 100% Meshy 리얼 3D GLB 메쉬 팩토리 · InstancedMesh 수천 개 입체 풀잎 셰이더 · 세계수 DNA · 출하 상자 · 코코 NPC
import * as THREE from 'three';
import { instantiateGLB, applyVolumetricGradientAO } from './petit-glb-loader.js';
import { buildPetitPlanetStylizedAvatar } from './petit-tools-avatar.js';
import { computeWorldTreeProfile } from './petit-catalog.js';
import {
  getGrassTexture,
  getCloverGrassTexture,
  getWallStuccoTexture,
  getWoodPlankTexture,
  getCliffStrataTexture,
  getWaterCausticsTexture,
  getPastelCobbleTexture,
  getDirtTrailTexture,
  getSoftShadowTexture,
  getStardustGlowTexture
} from './petit-textures.js';

// 4배 이상 확장된 드넓은 대자연 오픈필드 (24 × 24 타일, 약 72m × 72m — 1.8m 캐릭터 스케일 완벽 매칭!)
export const GRID_N = 24;
export const TILE_SIZE = 3.0;
export const ELEV_STEP = 1.25;

const shadowPlaneGeo = new THREE.PlaneGeometry(1, 1);
let cachedShadowMat = null;
export function addContactShadow(parent, sx = 2.4, sz = 2.4, y = 0.02) {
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
export function toonMat(hex, rough = 0.72, metal = 0.04, emissive = 0x000000, emissiveIntensity = 0, opacity = 1) {
  const key = `${hex}_${rough}_${metal}_${emissive}_${emissiveIntensity}_${opacity}`;
  if (!matCache.has(key)) {
    const m = new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      roughness: rough,
      metalness: metal,
      emissive: new THREE.Color(emissive),
      emissiveIntensity,
      envMapIntensity: 1.1,
      transparent: opacity < 1,
      opacity
    });
    if (opacity >= 1 && emissiveIntensity < 0.25) {
      applyVolumetricGradientAO(m, {
        minY: 0.0,
        maxY: 4.5,
        shadowHex: '#12331D',
        topHex: '#FFF8EA',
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

export function getCurvedDomeOffset(wx, wz) {
  const r2 = wx * wx + wz * wz;
  return -0.00072 * r2;
}

// ==================== STEP 1.1: THREE.InstancedMesh 수천 개 입체 3D 풀잎 & 들꽃 바람 셰이더 ====================
let taperedGrassGeo = null;
function getTaperedGrassBladeGeometry() {
  if (taperedGrassGeo) return taperedGrassGeo;
  const segs = 4;
  const bladeW = 0.085;
  const bladeH = 0.46;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const w = bladeW * (1.0 - t * 0.88);
    const y = t * bladeH;
    const curveZ = t * t * 0.11;
    positions.push(-w * 0.5, y, curveZ);
    positions.push(w * 0.5, y, curveZ);
    uvs.push(0, t, 1, t);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  taperedGrassGeo = geo;
  return geo;
}

function createWindGrassShaderMaterial(baseHex = '#2D7A47') {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(baseHex),
    roughness: 0.72,
    metalness: 0.02,
    side: THREE.DoubleSide,
    envMapIntensity: 1.0
  });

  const windUniforms = {
    uWindTime: { value: 0 },
    uBaseCol: { value: new THREE.Color('#1B522C') },
    uTipCol: { value: new THREE.Color('#68C95C') }
  };
  mat.userData.windUniforms = windUniforms;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windUniforms.uWindTime;
    shader.uniforms.uBaseCol = windUniforms.uBaseCol;
    shader.uniforms.uTipCol = windUniforms.uTipCol;

    shader.vertexShader = `
      uniform float uWindTime;
      varying float vBladeTip;
    \n` + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vBladeTip = clamp(uv.y, 0.0, 1.0);
       #ifdef USE_INSTANCING
         vec3 instPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
       #else
         vec3 instPos = vec3(0.0);
       #endif
       float breeze = sin(uWindTime * 2.35 + instPos.x * 0.45 + instPos.z * 0.38) * 0.14
                    + cos(uWindTime * 1.45 + instPos.x * 0.22 - instPos.z * 0.31) * 0.06;
       transformed.x += breeze * vBladeTip * vBladeTip;
       transformed.z += breeze * 0.55 * vBladeTip * vBladeTip;`
    );

    shader.fragmentShader = `
      uniform vec3 uBaseCol;
      uniform vec3 uTipCol;
      varying float vBladeTip;
    \n` + shader.fragmentShader.replace(
      'vec4 diffuseColor = vec4( diffuse, opacity );',
      `vec3 grassGrad = mix(uBaseCol, uTipCol, smoothstep(0.05, 0.95, vBladeTip));
       vec4 diffuseColor = vec4( grassGrad, opacity );`
    );
  };

  mat.customProgramCacheKey = () => 'petit_instanced_grass_wind_v5';
  return mat;
}

function buildInstancedMeadowGrass(meadowTiles, baseGroundHex) {
  const group = new THREE.Group();
  const bladesPerTile = 13;
  const maxBlades = meadowTiles.length * bladesPerTile;
  if (maxBlades === 0) return { group, windUniforms: null };

  const bladeGeo = getTaperedGrassBladeGeometry();
  const grassMat = createWindGrassShaderMaterial(baseGroundHex);
  const instGrass = new THREE.InstancedMesh(bladeGeo, grassMat, maxBlades);
  instGrass.castShadow = false;
  instGrass.receiveShadow = true;
  instGrass.frustumCulled = false;

  const flowerGeo = new THREE.DodecahedronGeometry(0.065, 0);
  const flowerMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.02 });
  const maxFlowers = Math.max(1, Math.floor(meadowTiles.length * 1.4));
  const instFlowers = new THREE.InstancedMesh(flowerGeo, flowerMat, maxFlowers);
  instFlowers.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const flowerPalette = ['#FEF08A', '#FFFFFF', '#FBCFE8', '#93C5FD'];

  let bIdx = 0;
  let fIdx = 0;
  for (let t = 0; t < meadowTiles.length; t++) {
    const tile = meadowTiles[t];
    // 중앙 화단 바로 안쪽(반경 2.2m)은 잔디 비움
    if (Math.hypot(tile.x, tile.z) < 2.2) continue;

    for (let k = 0; k < bladesPerTile; k++) {
      const seed = (t * 37 + k * 97) % 1000;
      const ox = ((seed % 29) / 29 - 0.5) * (TILE_SIZE * 0.90);
      const oz = (((seed * 7) % 31) / 31 - 0.5) * (TILE_SIZE * 0.90);
      const px = tile.x + ox;
      const pz = tile.z + oz;
      dummy.position.set(px, tile.elev, pz);
      dummy.rotation.set(0, (seed * 0.21) % (Math.PI * 2), 0);
      const sc = 0.78 + (seed % 7) * 0.09;
      dummy.scale.set(sc, sc * (0.85 + (k % 4) * 0.14), sc);
      dummy.updateMatrix();
      instGrass.setMatrixAt(bIdx++, dummy.matrix);
    }

    if (t % 2 === 0 && fIdx < maxFlowers) {
      const fSeed = (t * 53 + 19) % 100;
      const fx = tile.x + ((fSeed % 17) / 17 - 0.5) * (TILE_SIZE * 0.72);
      const fz = tile.z + (((fSeed * 3) % 19) / 19 - 0.5) * (TILE_SIZE * 0.72);
      dummy.position.set(fx, tile.elev + 0.26, fz);
      dummy.rotation.set(0.2, fSeed * 0.1, 0);
      dummy.scale.setScalar(0.9 + (fSeed % 3) * 0.2);
      dummy.updateMatrix();
      instFlowers.setMatrixAt(fIdx, dummy.matrix);
      col.set(flowerPalette[fIdx % flowerPalette.length]);
      instFlowers.setColorAt(fIdx, col);
      fIdx++;
    }
  }

  instGrass.count = bIdx;
  instGrass.instanceMatrix.needsUpdate = true;
  instFlowers.count = fIdx;
  instFlowers.instanceMatrix.needsUpdate = true;
  if (instFlowers.instanceColor) instFlowers.instanceColor.needsUpdate = true;

  group.add(instGrass);
  if (fIdx > 0) group.add(instFlowers);
  return { group, windUniforms: grassMat.userData.windUniforms };
}

// ==================== STEP 4.2: 희귀 광물 유니크 변이 재질 (크리스탈 온실 / 오로라 달빛 / 골든 로열) ====================
export function applyUniqueEditionMutation(rootGroup, editionId) {
  if (!rootGroup || !editionId) return rootGroup;

  if (editionId === 'crystal_prism') {
    const crystalRoofMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#7DD3FC'),
      emissive: new THREE.Color('#0284C7'),
      emissiveIntensity: 0.16,
      roughness: 0.08,
      metalness: 0.08,
      transmission: 0.90,
      ior: 1.48,
      thickness: 0.65,
      clearcoat: 1.0,
      envMapIntensity: 1.35,
      transparent: true,
      opacity: 0.90
    });
    rootGroup.traverse((n) => {
      if (n.isMesh) n.material = crystalRoofMat;
    });
  } else if (editionId === 'moon_starsea') {
    const auroraMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#818CF8'),
      emissive: new THREE.Color('#4338CA'),
      emissiveIntensity: 0.22,
      roughness: 0.20,
      metalness: 0.14,
      clearcoat: 1.0,
      iridescence: 1.0,
      iridescenceIOR: 1.35,
      envMapIntensity: 1.35
    });
    rootGroup.traverse((n) => {
      if (n.isMesh) n.material = auroraMat;
    });
  } else if (editionId === 'golden_atelier') {
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F59E0B'),
      emissive: new THREE.Color('#B45309'),
      emissiveIntensity: 0.16,
      roughness: 0.24,
      metalness: 0.78,
      clearcoat: 0.88,
      envMapIntensity: 1.4
    });
    rootGroup.traverse((n) => {
      if (n.isMesh) n.material = goldMat;
    });
  }
  return rootGroup;
}

// ==================== STEP 1.1: 대자연 오픈필드 지형 · 계단식 갈색 흙 절벽 · 폭포 · 시냇물 · InstancedMesh 잔디 ====================
export function buildPlanetTerrainMesh(terrainGrid, envColors = {}, seasonCfg = {}) {
  const root = new THREE.Group();
  const floorMeshes = [];
  const waterfallMeshes = [];
  const waveMeshes = [];
  const meadowTiles = [];
  const staticColliders = [];

  const baseGroundHex = envColors.groundHex || '#2D7A47';
  const baseCliffHex = envColors.cliffHex || '#6E492D';
  const baseWaterHex = envColors.waterHex || '#228BE6';

  const meadowTex = getCloverGrassTexture(baseGroundHex, 1);
  const hillGrassTex = getGrassTexture('#246B3C', 1);
  const cliffTex = getCliffStrataTexture(baseCliffHex, baseGroundHex);
  const sandTex = getDirtTrailTexture(1);
  const stonePathTex = getPastelCobbleTexture(1);
  const woodDeckTex = getWoodPlankTexture('#8C5832', '#523018', 1, 1);

  const meadowMat = new THREE.MeshStandardMaterial({ map: meadowTex, roughness: 0.84, metalness: 0.02, envMapIntensity: 1.0 });
  const hillTopMat = new THREE.MeshStandardMaterial({ map: hillGrassTex, roughness: 0.82, metalness: 0.02, envMapIntensity: 1.0 });
  const cliffSideMat = new THREE.MeshStandardMaterial({ map: cliffTex, roughness: 0.88, metalness: 0.02 });
  const sandBeachMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#DFC496'), map: sandTex, roughness: 0.88 });

  const waterMat = new THREE.MeshPhysicalMaterial({
    map: getWaterCausticsTexture(baseWaterHex),
    color: new THREE.Color(baseWaterHex),
    roughness: 0.06,
    metalness: 0.06,
    clearcoat: 1.0,
    reflectivity: 0.95,
    envMapIntensity: 1.45,
    transparent: true,
    opacity: 0.90
  });

  const waterfallMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#68C5FF'),
    emissive: new THREE.Color('#1D7ED6'),
    emissiveIntensity: 0.24,
    roughness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88
  });

  const stoneDecalMat = new THREE.MeshStandardMaterial({ map: stonePathTex, roughness: 0.80 });
  const dirtDecalMat = new THREE.MeshStandardMaterial({ map: sandTex, color: new THREE.Color('#B88E63'), roughness: 0.86 });
  const deckDecalMat = new THREE.MeshStandardMaterial({ map: woodDeckTex, roughness: 0.72 });
  const flowerDecalMat = new THREE.MeshStandardMaterial({ map: meadowTex, color: new THREE.Color('#6EE787'), roughness: 0.78 });

  const tileBaseH = 3.4;

  for (let gz = 0; gz < GRID_N; gz++) {
    for (let gx = 0; gx < GRID_N; gx++) {
      const cell = terrainGrid[gz]?.[gx] || { h: 0, water: false, waterfall: false, decal: null };
      const wp = gridToWorld(gx, gz);
      const domeY = getCurvedDomeOffset(wp.x, wp.z);
      const elev = (cell.water ? -0.28 : cell.h * ELEV_STEP) + domeY;

      if (cell.water) {
        const bed = new THREE.Mesh(boxGeo, sandBeachMat);
        bed.scale.set(TILE_SIZE * 1.01, 1.8, TILE_SIZE * 1.01);
        bed.position.set(wp.x, domeY - 1.38, wp.z);
        bed.receiveShadow = true;
        root.add(bed);

        const wm = new THREE.Mesh(boxGeo, waterMat);
        wm.scale.set(TILE_SIZE * 1.005, 0.38, TILE_SIZE * 1.005);
        wm.position.set(wp.x, domeY - 0.32, wp.z);
        wm.receiveShadow = true;
        wm.userData = { gx, gz, isWater: true };
        root.add(wm);
        floorMeshes.push(wm);

        if (cell.decal === 'wood_bridge') {
          const br = buildTimberBridgeMesh(TILE_SIZE);
          br.position.set(wp.x, domeY + 0.06, wp.z);
          root.add(br);
        } else if (gz < 20) {
          staticColliders.push({ x: wp.x, z: wp.z, r: TILE_SIZE * 0.44, kind: 'water' });
        }
        continue;
      }

      const isBeachSand = gz >= 19 && cell.h === 0 && !cell.decal;
      const topMat = isBeachSand ? sandBeachMat : (cell.h >= 1 ? hillTopMat : meadowMat);
      const totalH = tileBaseH + Math.max(0, cell.h * ELEV_STEP);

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

      if (cell.h >= 1) {
        const grassLip = new THREE.Mesh(boxGeo, topMat);
        grassLip.scale.set(TILE_SIZE * 1.045, 0.16, TILE_SIZE * 1.045);
        grassLip.position.set(wp.x, elev - 0.07, wp.z);
        grassLip.castShadow = true;
        grassLip.receiveShadow = true;
        root.add(grassLip);
      }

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
        }
      } else if (!isBeachSand) {
        meadowTiles.push({ x: wp.x, z: wp.z, elev });
      }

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
        const dropH = cell.h * ELEV_STEP + 0.38;
        const wfGrp = new THREE.Group();
        wfGrp.position.set(
          wp.x + chosen.dx * (TILE_SIZE * 0.52),
          elev - dropH * 0.48,
          wp.z + chosen.dz * (TILE_SIZE * 0.52)
        );
        wfGrp.rotation.y = chosen.rotY;

        const stream = new THREE.Mesh(boxGeo, waterfallMat);
        stream.scale.set(TILE_SIZE * 0.74, dropH, 0.26);
        wfGrp.add(stream);
        waterfallMeshes.push(stream);

        const foamMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#BAE6FD', emissiveIntensity: 0.25, roughness: 0.3 });
        for (let k = -2; k <= 2; k++) {
          addPart(wfGrp, sphereGeo, foamMat, k * 0.40, -dropH * 0.48, 0.16, 0, 0, 0, 0.46, 0.30, 0.40);
          addPart(wfGrp, sphereGeo, foamMat, k * 0.34, dropH * 0.48, 0.06, 0, 0, 0, 0.32, 0.22, 0.28);
        }
        root.add(wfGrp);
      }
    }
  }

  // 수천 개의 입체 3D 풀잎 & 들꽃 GPU InstancedMesh 생성!
  const instGrassRes = buildInstancedMeadowGrass(meadowTiles, baseGroundHex);
  root.add(instGrassRes.group);

  const oceanGeo = new THREE.RingGeometry(GRID_N * TILE_SIZE * 0.52, 260, 64);
  const oceanMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1971C2'),
    roughness: 0.08,
    metalness: 0.08,
    clearcoat: 1.0,
    envMapIntensity: 1.35,
    transparent: true,
    opacity: 0.94
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.y = -1.75;
  root.add(oceanMesh);

  for (let i = 0; i < 3; i++) {
    const waveRing = new THREE.Mesh(
      new THREE.RingGeometry(37 + i * 6.0, 37.5 + i * 6.0, 56),
      new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.40 - i * 0.1, side: THREE.DoubleSide })
    );
    waveRing.rotation.x = -Math.PI / 2;
    waveRing.position.y = -1.65;
    root.add(waveRing);
    waveMeshes.push({ mesh: waveRing, baseScale: 1, baseY: -1.65, phase: i * 1.4 });
  }

  return {
    root,
    floorMeshes,
    waterfallMeshes,
    waveMeshes,
    grassWindUniforms: instGrassRes.windUniforms,
    staticColliders,
    buildingMeshes: []
  };
}

function buildTimberBridgeMesh(span = 3.0) {
  const g = new THREE.Group();
  const woodMain = toonMat('#8C5832', 0.68);
  const woodDark = toonMat('#543219', 0.74);
  for (let i = -3; i <= 3; i++) {
    const archY = Math.cos((i / 3.5) * 1.1) * 0.15;
    addPart(g, boxGeo, woodMain, 0, archY, i * (span / 7.2), 0, 0, 0, span * 0.82, 0.09, span / 8.2);
  }
  for (const side of [-1, 1]) {
    const rx = side * (span * 0.38);
    addPart(g, cylGeo, woodDark, rx, 0.36, -span * 0.36, 0, 0, 0, 0.12, 0.60, 0.12);
    addPart(g, cylGeo, woodDark, rx, 0.44, 0, 0, 0, 0, 0.12, 0.62, 0.12);
    addPart(g, cylGeo, woodDark, rx, 0.36, span * 0.36, 0, 0, 0, 0.12, 0.60, 0.12);
    addPart(g, boxGeo, woodMain, rx, 0.66, 0, 0, 0, 0, 0.08, 0.08, span * 0.86);
  }
  return g;
}

// ==================== STEP 0.2 & STEP 2: 100% Meshy tree.glb 거목 · coco.glb 가이드 · shipping_box.glb 출하 상자 ====================
export function buildLushGiantTreeMesh(treeId, variant = 'oak', seasonCfg = {}) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'tree_spot', treeId, variant };

  if (variant === 'flower_bush') {
    addContactShadow(g, 2.2, 2.2, 0.02);
    const glbC = instantiateGLB('crop', 1.45);
    if (glbC) {
      g.add(glbC.wrapper);
    }
    return g;
  }

  addContactShadow(g, 4.8, 4.8, 0.025);
  const scaleVar = 0.94 + ((String(treeId).charCodeAt(String(treeId).length - 1) || 0) % 5) * 0.05;
  const glbTree = instantiateGLB('tree', scaleVar);
  if (glbTree) {
    if (variant === 'sakura') {
      glbTree.rawClone.traverse((n) => {
        if (!n.isMesh) return;
        const mats = Array.isArray(n.material) ? n.material : [n.material];
        mats.forEach((m) => {
          if (m?.userData?.aoUniforms) {
            m.userData.aoUniforms.uTintColA.value.set('#F9A8D4');
            m.userData.aoUniforms.uTintColB.value.set('#EC4899');
            m.userData.aoUniforms.uTintMix.value = 0.62;
          }
        });
      });
    }
    g.add(glbTree.wrapper);
  }

  // 거목 수관 아래 매달린 과실/도토리 포인트
  const fruitMeshes = [];
  if (variant === 'fruit') {
    const berryMat = toonMat('#DC2626', 0.45);
    for (let f = 0; f < 4; f++) {
      const a = (f / 4) * Math.PI * 2 + 0.5;
      const fm = addPart(g, sphereGeo, berryMat, Math.cos(a) * 1.5, 2.8 + (f % 2) * 0.35, Math.sin(a) * 1.5, 0, 0, 0, 0.32, 0.34, 0.32);
      fruitMeshes.push(fm);
    }
  }
  g.userData.fruitMeshes = fruitMeshes;
  return g;
}

export function buildCocoGuideMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'coco_guide' };
  addContactShadow(g, 1.4, 1.4, 0.02);

  const glbCoco = instantiateGLB('coco', 1.0);
  if (glbCoco) {
    g.add(glbCoco.wrapper);
    g.userData.cocoBody = glbCoco.wrapper;
  }

  // 코코 주변을 감싸는 은은한 별빛 반딧불 오라
  const pCnt = 14;
  const posArr = new Float32Array(pCnt * 3);
  for (let i = 0; i < pCnt; i++) {
    const a = (i / pCnt) * Math.PI * 2;
    posArr[i * 3] = Math.cos(a) * 0.65;
    posArr[i * 3 + 1] = 0.45 + (i % 4) * 0.32;
    posArr[i * 3 + 2] = Math.sin(a) * 0.65;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  const aura = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.24,
      map: getStardustGlowTexture(),
      color: 0xFDE047,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  g.add(aura);
  g.userData.auraPoints = aura;
  return g;
}

export function buildShippingBoxMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'shipping_box' };
  addContactShadow(g, 2.0, 1.8, 0.02);

  const glbBox = instantiateGLB('shipping_box', 1.0);
  if (glbBox) {
    g.add(glbBox.wrapper);
    g.userData.crateBody = glbBox.wrapper;
  }
  return g;
}

// ==================== STEP 2: 3D 별빛 기둥(Starlight Beacon) & world_tree.glb 4대 DNA 실시간 변이 세계수 ====================
export function buildCustomWorldTreeMesh(worldTreeState) {
  const profile = computeWorldTreeProfile(worldTreeState);
  const lv = profile.level;
  const g = new THREE.Group();
  g.userData = { interactKind: 'wish_seed', profile };

  addContactShadow(g, lv >= 3 ? 8.5 : 4.8, lv >= 3 ? 8.5 : 4.8, 0.025);
  const stoneMat = toonMat('#78716C', 0.82);
  const mossStoneMat = toonMat('#3F6248', 0.80);
  const richSoilMat = toonMat('#3E2616', 0.90);

  const ringRadius = lv >= 4 ? 2.8 : 2.05;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    addPart(g, dodecaGeo, i % 3 === 0 ? mossStoneMat : stoneMat, Math.cos(a) * ringRadius, 0.24, Math.sin(a) * ringRadius, 0.1 * i, a, 0, 0.68, 0.46, 0.60);
  }
  addPart(g, cylGeo, richSoilMat, 0, 0.15, 0, 0, 0, 0, ringRadius * 1.92, 0.30, ringRadius * 1.92);

  // STEP 2.1: 넓어진 오픈필드 어디서든 중심을 찾을 수 있는 은은한 3D 별빛 기둥 (Starlight Beacon, 높이 48m!)
  const beaconColor = lv >= 2 ? profile.primarySpec.auraHex : '#BAE6FD';
  const beaconInner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.55, 48, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(beaconColor),
      transparent: true,
      opacity: 0.20,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  beaconInner.position.y = 24.0;
  g.add(beaconInner);

  const beaconRing = new THREE.Mesh(
    new THREE.RingGeometry(ringRadius * 0.65, ringRadius * 0.88, 36),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(beaconColor),
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  beaconRing.rotation.x = -Math.PI / 2;
  beaconRing.position.y = 0.32;
  g.add(beaconRing);
  g.userData.beaconMesh = beaconInner;

  if (lv <= 0) {
    // Lv.0 빈 소원 화단: 황금빛 씨앗 자리 표시
    addPart(g, torusGeo, toonMat('#29180D', 0.90), 0, 0.31, 0, Math.PI / 2, 0, 0, 0.62, 0.62, 0.22);
    return g;
  }

  // Lv.1 ~ Lv.5: Meshy 리얼 world_tree.glb (또는 Lv.1 crop.glb 새싹) + 4대 속성 DNA 실시간 변이!
  const treeCore = new THREE.Group();
  treeCore.position.y = 0.25;
  g.add(treeCore);

  if (lv === 1) {
    const sprout = instantiateGLB('crop', 1.45) || instantiateGLB('world_tree', 0.24);
    if (sprout) treeCore.add(sprout.wrapper);
    return g;
  }

  const lvScaleMap = { 2: 0.48, 3: 0.78, 4: 1.08, 5: 1.42 };
  const wtScale = lvScaleMap[lv] || 1.0;
  const glbWT = instantiateGLB('world_tree', wtScale) || instantiateGLB('tree', wtScale * 1.25);

  if (glbWT) {
    // 투입된 4대 속성 DNA에 따라 world_tree.glb의 PBR 재질·셰이더를 실시간 변이!
    if (profile.primaryKey === 'mineral') {
      const prismMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#7DD3FC'),
        emissive: new THREE.Color('#6366F1'),
        emissiveIntensity: 0.24,
        roughness: 0.08,
        metalness: 0.10,
        transmission: 0.90,
        ior: 1.48,
        thickness: 0.75,
        iridescence: 1.0,
        clearcoat: 1.0,
        envMapIntensity: 1.45,
        transparent: true,
        opacity: 0.92
      });
      glbWT.rawClone.traverse((n) => {
        if (n.isMesh) n.material = prismMat;
      });
    } else if (profile.primaryKey === 'sea') {
      glbWT.rawClone.traverse((n) => {
        if (!n.isMesh) return;
        const mats = Array.isArray(n.material) ? n.material : [n.material];
        mats.forEach((m) => {
          if (m?.userData?.aoUniforms) {
            m.userData.aoUniforms.uTintColA.value.set('#38BDF8');
            m.userData.aoUniforms.uTintColB.value.set('#0D9488');
            m.userData.aoUniforms.uTintMix.value = 0.65;
          }
        });
      });
    } else if (profile.primaryKey === 'blossom') {
      glbWT.rawClone.traverse((n) => {
        if (!n.isMesh) return;
        const mats = Array.isArray(n.material) ? n.material : [n.material];
        mats.forEach((m) => {
          if (m?.userData?.aoUniforms) {
            m.userData.aoUniforms.uTintColA.value.set('#FBCFE8');
            m.userData.aoUniforms.uTintColB.value.set('#F472B6');
            m.userData.aoUniforms.uTintMix.value = 0.68;
          }
        });
      });
    }
    treeCore.add(glbWT.wrapper);
  }

  const canopyY = 4.2 * wtScale;

  // ① 🌲 숲/목재 우세: 풍성한 확장 수관 + 나뭇가지 원목 그네 & 새집!
  if (profile.hasForestFeature && lv >= 3) {
    const swingPivot = new THREE.Group();
    swingPivot.position.set(1.85 * wtScale, canopyY * 0.72, 0);
    const ropeLen = Math.max(1.1, canopyY * 0.58);
    const ropeMat = toonMat('#D6B88A', 0.8);
    addPart(swingPivot, cylGeo, ropeMat, 0, -ropeLen * 0.5, -0.24, 0, 0, 0, 0.03, ropeLen, 0.03);
    addPart(swingPivot, cylGeo, ropeMat, 0, -ropeLen * 0.5, 0.24, 0, 0, 0, 0.03, ropeLen, 0.03);
    addPart(swingPivot, boxGeo, toonMat('#8C5832', 0.65), 0, -ropeLen, 0, 0, 0, 0, 0.36, 0.07, 0.68);
    treeCore.add(swingPivot);
    g.userData.swingPivot = swingPivot;
  }

  // ② 🐟 바다/어류 우세: 세계수 주변 공중을 유영하는 리얼 fish.glb 빛의 물고기 & 물방울 오빗!
  if (profile.hasSeaFeature) {
    const fishOrbit = new THREE.Group();
    fishOrbit.position.y = canopyY * 0.80;
    const fCnt = lv >= 4 ? 5 : 3;
    for (let f = 0; f < fCnt; f++) {
      const a = (f / fCnt) * Math.PI * 2;
      const rad = 2.6 * wtScale;
      const fg = new THREE.Group();
      fg.position.set(Math.cos(a) * rad, (f % 2) * 0.65, Math.sin(a) * rad);
      fg.rotation.y = -a;
      const glbF = instantiateGLB('fish', 1.05);
      if (glbF) fg.add(glbF.wrapper);
      fishOrbit.add(fg);
    }
    treeCore.add(fishOrbit);
    g.userData.fishOrbit = fishOrbit;
  }

  // ③ 🔮 희귀 광물 우세: 부양 프리즘 보석 코어 & 오로라 빛 고리!
  if (profile.hasMineralFeature) {
    const gemCoreMat = new THREE.MeshPhysicalMaterial({
      color: '#C084FC',
      emissive: '#7C3AED',
      emissiveIntensity: 0.72,
      roughness: 0.06,
      clearcoat: 1.0,
      iridescence: 1.0
    });
    const floatingCrystal = addPart(treeCore, octGeo, gemCoreMat, 0, canopyY * 2.15, 0, 0, 0, 0, 0.85 * wtScale, 1.35 * wtScale, 0.85 * wtScale);
    g.userData.floatingCrystal = floatingCrystal;
  }

  // ④ 🌸 들꽃/작물 우세: 따뜻한 덩굴 꽃등 & 초원에 흩날리는 꽃잎 파티클!
  if (profile.hasBlossomFeature) {
    const lanternMat = new THREE.MeshStandardMaterial({ color: '#FEF08A', emissive: '#F59E0B', emissiveIntensity: 0.9, roughness: 0.25 });
    for (let l = 0; l < 4; l++) {
      const a = (l / 4) * Math.PI * 2 + 0.7;
      const lx = Math.cos(a) * (2.1 * wtScale);
      const lz = Math.sin(a) * (2.1 * wtScale);
      addPart(treeCore, cylGeo, toonMat('#3F6212', 0.7), lx, canopyY * 0.78 + 0.25, lz, 0, 0, 0, 0.03, 0.5, 0.03);
      addPart(treeCore, sphereGeo, lanternMat, lx, canopyY * 0.78, lz, 0, 0, 0, 0.30, 0.36, 0.30);
    }
  }

  // 세계수 오라 파티클 링
  if (lv >= 2) {
    const cnt = 42;
    const posArr = new Float32Array(cnt * 3);
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2;
      const r = (2.1 + (i % 4) * 0.55) * wtScale;
      posArr[i * 3] = Math.cos(a) * r;
      posArr[i * 3 + 1] = 0.8 + (i % 6) * (0.95 * wtScale);
      posArr[i * 3 + 2] = Math.sin(a) * r;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const aura = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        size: 0.38,
        map: getStardustGlowTexture(),
        color: new THREE.Color(profile.primarySpec.auraHex),
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    treeCore.add(aura);
    g.userData.auraPoints = aura;
  }

  return g;
}

// ==================== STEP 0.2 & STEP 4.2: house.glb 초기 오두막 & 4단계 리얼 3D 건축 공정 ====================
export function buildHumbleStarterCabinMesh(editionId = null) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'building', buildingId: 'player_house' };
  addContactShadow(g, 6.4, 6.0, 0.025);

  // 아담한 초기 오두막 스케일(house.glb 기본 4.5배의 0.72배 = 약 5.8m 높이 리얼 동화풍 오두막!)
  const glbH = instantiateGLB('house', 0.72);
  if (glbH) {
    g.add(glbH.wrapper);
  }
  if (editionId) applyUniqueEditionMutation(g, editionId);
  return g;
}

export function buildHouseConstructionMesh(cottageBuild = {}) {
  const progress = Number(cottageBuild?.progress || 0);
  const editionId = cottageBuild?.infusedMineral || null;
  const isCompleted = progress >= 100 || Boolean(cottageBuild?.completed);
  const g = new THREE.Group();
  g.userData = { interactKind: isCompleted ? 'building' : 'build_plot', buildingId: 'player_house' };

  if (isCompleted) {
    addContactShadow(g, 8.6, 8.2, 0.025);
    // STEP 0.3: 완공 시 캐릭터(1.8m) 대비 정확히 4.5배(8.1m) 풀스케일 house.glb 코티지!
    const glbH = instantiateGLB('house', 1.0);
    if (glbH) {
      g.add(glbH.wrapper);
    }
    if (editionId) applyUniqueEditionMutation(g, editionId);
    return g;
  }

  addContactShadow(g, 7.2, 6.8, 0.025);
  const dirtPad = toonMat('#6E4E34', 0.9);
  const stakeWood = toonMat('#7C4D2B', 0.72);
  const ropeMat = toonMat('#D9B382', 0.8);
  const timberMat = toonMat('#9E6637', 0.68);
  const scaffSteel = toonMat('#64748B', 0.42, 0.65);

  addPart(g, boxGeo, dirtPad, 0, 0.07, 0, 0, 0, 0, 5.8, 0.14, 5.4);

  // Stage 1 (말뚝·로프 울타리·자재 더미)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPart(g, cylGeo, stakeWood, sx * 2.65, 0.55, sz * 2.45, 0, 0, 0, 0.16, 1.10, 0.16);
    }
  }
  addPart(g, cylGeo, ropeMat, 0, 0.82, 2.45, 0, 0, Math.PI / 2, 0.045, 5.3, 0.045);
  addPart(g, cylGeo, ropeMat, 0, 0.82, -2.45, 0, 0, Math.PI / 2, 0.045, 5.3, 0.045);
  addPart(g, cylGeo, ropeMat, -2.65, 0.82, 0, Math.PI / 2, 0, 0, 0.045, 4.9, 0.045);
  addPart(g, cylGeo, ropeMat, 2.65, 0.82, 0, Math.PI / 2, 0, 0, 0.045, 4.9, 0.045);
  for (let i = 0; i < 3; i++) {
    addPart(g, cylGeo, timberMat, -1.4, 0.26 + (i === 2 ? 0.22 : 0), 1.4 + (i % 2) * 0.28, 0, 0, Math.PI / 2, 0.26, 1.8, 0.26);
  }
  if (progress < 25) return g;

  // Stage 2 (3D 목조 골조 & 공사 비계)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPart(g, boxGeo, timberMat, sx * 2.1, 1.65, sz * 1.9, 0, 0, 0, 0.26, 3.2, 0.26);
      addPart(g, cylGeo, scaffSteel, sx * 2.75, 2.1, sz * 2.55, 0, 0, 0, 0.08, 4.2, 0.08);
    }
  }
  addPart(g, boxGeo, timberMat, 0, 3.22, 1.9, 0, 0, 0, 4.5, 0.24, 0.24);
  addPart(g, boxGeo, timberMat, 0, 3.22, -1.9, 0, 0, 0, 4.5, 0.24, 0.24);
  addPart(g, boxGeo, stakeWood, 0, 1.85, 2.55, 0, 0, 0, 5.4, 0.09, 0.52);
  if (progress < 60) return g;

  // Stage 3 (외벽·기와지붕 조립 — 비계 안쪽으로 house.glb가 조립 중인 모습 + 공사 먼지!)
  const partialHouse = instantiateGLB('house', 0.88);
  if (partialHouse) {
    g.add(partialHouse.wrapper);
  }
  const dustGroup = new THREE.Group();
  const dustMat = new THREE.MeshBasicMaterial({ color: '#FAF5EB', transparent: true, opacity: 0.62 });
  for (let d = 0; d < 6; d++) {
    const a = (d / 6) * Math.PI * 2;
    const dm = new THREE.Mesh(sphereGeo, dustMat);
    dm.position.set(Math.cos(a) * 2.1, 2.2 + (d % 2) * 0.9, Math.sin(a) * 2.1);
    dm.scale.setScalar(0.65);
    dustGroup.add(dm);
  }
  g.add(dustGroup);
  g.userData.dustGroup = dustGroup;
  return g;
}

// ==================== STEP 3.3: 물 고인 리얼 3D 밭고랑 + crop.glb 모종/작물 ====================
export function buildCropPlotMesh(plot) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'crop_plot', plotId: plot.id };

  const borderWood = toonMat('#784B2A', 0.74);
  const pegWood = toonMat('#4E2F18', 0.78);
  const dryEarthMat = toonMat('#6E4E34', 0.92);

  const S = 2.45;
  addPart(g, boxGeo, borderWood, 0, 0.09, -S * 0.5, 0, 0, 0, S + 0.14, 0.18, 0.14);
  addPart(g, boxGeo, borderWood, 0, 0.09, S * 0.5, 0, 0, 0, S + 0.14, 0.18, 0.14);
  addPart(g, boxGeo, borderWood, -S * 0.5, 0.09, 0, 0, 0, 0, 0.14, 0.18, S);
  addPart(g, boxGeo, borderWood, S * 0.5, 0.09, 0, 0, 0, 0, 0.14, 0.18, S);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPart(g, cylGeo, pegWood, sx * S * 0.5, 0.15, sz * S * 0.5, 0, 0, 0, 0.16, 0.30, 0.16);
    }
  }

  if (plot.tilled === false) {
    addPart(g, boxGeo, dryEarthMat, 0, 0.05, 0, 0, 0, 0, S - 0.10, 0.10, S - 0.10);
    return g;
  }

  const isWet = Boolean(plot.watered);
  const ridgeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(isWet ? '#382010' : '#573620'),
    roughness: isWet ? 0.28 : 0.76,
    clearcoat: isWet ? 0.85 : 0.12
  });

  const paddyWaterMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(isWet ? '#2589F5' : '#3B7EA8'),
    roughness: 0.04,
    clearcoat: 1.0,
    reflectivity: 1.0,
    envMapIntensity: 1.5,
    transparent: true,
    opacity: isWet ? 0.90 : 0.68
  });
  const waterSheet = new THREE.Mesh(boxGeo, paddyWaterMat);
  waterSheet.scale.set(S - 0.14, isWet ? 0.125 : 0.09, S - 0.14);
  waterSheet.position.set(0, isWet ? 0.072 : 0.052, 0);
  waterSheet.receiveShadow = true;
  g.add(waterSheet);

  const ridgeZList = [-0.72, 0.0, 0.72];
  for (const rz of ridgeZList) {
    const ridge = new THREE.Mesh(cylGeo, ridgeMat);
    ridge.rotation.z = Math.PI / 2;
    ridge.scale.set(0.40, S - 0.18, 0.28);
    ridge.position.set(0, 0.12, rz);
    ridge.castShadow = true;
    ridge.receiveShadow = true;
    g.add(ridge);
  }

  if (!plot.cropId) return g;

  // Meshy 리얼 crop.glb 모종(작은 스케일) ➔ 성숙 작물(풍성한 스케일 + 황금 이삭/열매 포인트)!
  const isMature = plot.stage >= 2;
  const cScale = isMature ? 0.92 : (isWet ? 0.56 : 0.42);
  for (const rx of [-0.62, 0.62]) {
    for (const rz of [-0.62, 0.62]) {
      const glbC = instantiateGLB('crop', cScale);
      if (glbC) {
        glbC.wrapper.position.set(rx, 0.16, rz);
        glbC.wrapper.rotation.y = (rx + rz) * 1.2;
        g.add(glbC.wrapper);
      }
      if (isMature) {
        const col = plot.cropId === 'star_berry' ? '#EF4444' : plot.cropId === 'honey_carrot' ? '#F97316' : '#EAB308';
        addPart(g, sphereGeo, toonMat(col, 0.42), rx, 0.68, rz, 0, 0, 0, 0.24, 0.28, 0.24);
      }
    }
  }
  return g;
}

export function buildMintTargetGridFrame(size = 2.62) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  const hs = size * 0.5;
  const r = 0.30;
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
  const ihs = hs - 0.12;
  const ir = 0.22;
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

  const frameMesh = new THREE.Mesh(
    new THREE.ShapeGeometry(shape, 16),
    new THREE.MeshBasicMaterial({ color: 0x5EEAD4, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false })
  );
  frameMesh.rotation.x = -Math.PI / 2;
  frameMesh.position.y = 0.20;
  g.add(frameMesh);
  return g;
}

// ==================== 채집물 (나뭇가지 · 들꽃 · 희귀 광맥 · fish.glb 어류) ====================
export function buildTwigNodeMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'twig_spot', nodeId: id };
  addContactShadow(g, 1.2, 1.2, 0.015);
  const bark = toonMat('#6E492B', 0.80);
  addPart(g, cylGeo, bark, 0, 0.08, 0, Math.PI / 2, 0.3, 0.35, 0.11, 0.95, 0.11);
  addPart(g, cylGeo, bark, 0.10, 0.10, 0.06, Math.PI / 2, -0.5, -0.42, 0.09, 0.75, 0.09);
  return g;
}

export function buildWildflowerNodeMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'wildflower_spot', nodeId: id };
  addContactShadow(g, 1.3, 1.3, 0.015);
  const glbC = instantiateGLB('crop', 0.62);
  if (glbC) g.add(glbC.wrapper);
  const cols = ['#FACC15', '#FFFBEB', '#F472B6'];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.3;
    addPart(g, sphereGeo, toonMat(cols[i % 3], 0.45), Math.cos(a) * 0.24, 0.48, Math.sin(a) * 0.24, 0, 0, 0, 0.18, 0.12, 0.18);
  }
  return g;
}

export function buildMineralVeinMesh(id, mineralType = 'star_crystal') {
  const g = new THREE.Group();
  g.userData = { interactKind: 'mineral_vein', nodeId: id, mineralType };
  addContactShadow(g, 2.2, 2.2, 0.02);

  addPart(g, dodecaGeo, toonMat('#57534E', 0.85), 0, 0.42, 0, 0.2, 0.4, 0, 1.45, 0.95, 1.35);
  const gemCfg = mineralType === 'sun_amber'
    ? { c: '#F59E0B', e: '#D97706' }
    : mineralType === 'moonstone'
      ? { c: '#818CF8', e: '#4F46E5' }
      : { c: '#38BDF8', e: '#0284C7' };
  const gemMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(gemCfg.c),
    emissive: new THREE.Color(gemCfg.e),
    emissiveIntensity: 0.45,
    roughness: 0.08,
    transmission: 0.78,
    clearcoat: 1.0,
    iridescence: 0.9
  });
  addPart(g, octGeo, gemMat, 0.06, 0.92, 0.04, 0.15, 0.3, -0.18, 0.50, 0.92, 0.50);
  addPart(g, octGeo, gemMat, -0.32, 0.72, -0.14, -0.28, 0.5, 0.32, 0.38, 0.68, 0.38);
  return g;
}

export function buildFishShadowMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'fish_spot', fishId: id };
  const glbF = instantiateGLB('fish', 1.05);
  if (glbF) {
    glbF.wrapper.position.y = -0.04;
    g.add(glbF.wrapper);
  }
  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(0.36, 0.48, 24),
    new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.65, side: THREE.DoubleSide })
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.y = 0.05;
  g.add(ripple);
  g.userData.ripple = ripple;
  return g;
}

export function buildIndoorRoomMesh(stageCfg) {
  const root = new THREE.Group();
  const w = stageCfg.width || 9.5;
  const d = stageCfg.depth || 8.5;
  const wallH = stageCfg.wallH || 3.8;

  const floorWood = new THREE.MeshStandardMaterial({ map: getWoodPlankTexture('#9A663C', '#5C381C', 4, 4), roughness: 0.70 });
  const wallTimber = new THREE.MeshStandardMaterial({ map: getWallStuccoTexture('#FAF3E6'), roughness: 0.78 });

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

  const exitMat = new THREE.Group();
  exitMat.position.set(0, 0.02, d * 0.5 - 0.65);
  exitMat.userData = { interactKind: 'exit_house' };
  addPart(exitMat, boxGeo, toonMat('#2D7A47', 0.75), 0, 0.02, 0, 0, 0, 0, 1.9, 0.05, 1.0);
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
    placementTargets: { floors: [floor], walls: [backWall, leftWall], ceilings: [ceilingPlane] }
  };
}

export function buildFurnitureMesh(item, editionId = null, buildProgress = 100) {
  if (!item) return new THREE.Group();
  if (item.requires4StageBuild && buildProgress < 100) {
    const under = buildHouseConstructionMesh({ progress: buildProgress, completed: false, infusedMineral: editionId });
    under.scale.setScalar(0.80);
    return under;
  }

  const g = new THREE.Group();
  const lights = [];
  const wood = toonMat('#8C5832', 0.68);
  const darkWood = toonMat('#523018', 0.74);
  const stone = toonMat('#78716C', 0.80);
  const id = item.id;

  if (id === 'country_wood_cabin') {
    const glbH = instantiateGLB('house', 0.85);
    if (glbH) g.add(glbH.wrapper);
  } else if (id === 'meadow_wood_gazebo') {
    addContactShadow(g, 3.4, 3.4, 0.02);
    addPart(g, cylGeo, wood, 0, 0.18, 0, 0, 0, 0, 3.0, 0.36, 3.0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addPart(g, cylGeo, darkWood, Math.cos(a) * 1.28, 1.45, Math.sin(a) * 1.28, 0, 0, 0, 0.15, 2.3, 0.15);
    }
    addPart(g, coneGeo, toonMat('#6E4326', 0.72), 0, 2.95, 0, 0, 0, 0, 3.6, 1.15, 3.6);
  } else if (id === 'natural_stone_fountain') {
    addContactShadow(g, 2.5, 2.5, 0.02);
    addPart(g, cylGeo, stone, 0, 0.24, 0, 0, 0, 0, 2.1, 0.48, 2.1);
    const wMat = new THREE.MeshPhysicalMaterial({ color: '#228BE6', roughness: 0.06, clearcoat: 1.0, transparent: true, opacity: 0.88 });
    addPart(g, cylGeo, wMat, 0, 0.44, 0, 0, 0, 0, 1.8, 0.12, 1.8);
    addPart(g, dodecaGeo, stone, 0, 0.80, 0, 0.2, 0.4, 0, 0.8, 0.9, 0.8);
  } else if (id === 'timber_lantern_post') {
    addPart(g, cylGeo, darkWood, 0, 1.10, 0, 0, 0, 0, 0.15, 2.20, 0.15);
    addPart(g, boxGeo, darkWood, 0.20, 2.10, 0, 0, 0, 0, 0.52, 0.10, 0.10);
    const bulbMat = new THREE.MeshStandardMaterial({ color: '#FEF08A', emissive: '#F59E0B', emissiveIntensity: 0.9, roughness: 0.25 });
    addPart(g, boxGeo, bulbMat, 0.38, 1.85, 0, 0, 0, 0, 0.30, 0.36, 0.30);
    const pl = new THREE.PointLight(0xFBBF24, 1.2, 8);
    pl.position.set(0.38, 1.85, 0);
    g.add(pl);
    lights.push(pl);
  } else if (id === 'oak_garden_bench') {
    addPart(g, boxGeo, wood, 0, 0.48, 0, 0, 0, 0, 1.75, 0.10, 0.62);
    addPart(g, boxGeo, wood, 0, 0.84, -0.26, -0.14, 0, 0, 1.75, 0.46, 0.09);
    addPart(g, boxGeo, darkWood, -0.74, 0.24, 0, 0, 0, 0, 0.12, 0.48, 0.56);
    addPart(g, boxGeo, darkWood, 0.74, 0.24, 0, 0, 0, 0, 0.12, 0.48, 0.56);
  } else if (id === 'rustic_wood_fence') {
    for (const sx of [-1.0, 0, 1.0]) addPart(g, cylGeo, darkWood, sx, 0.52, 0, 0, 0, 0, 0.15, 1.04, 0.15);
    addPart(g, boxGeo, wood, 0, 0.74, 0, 0, 0, 0, 2.25, 0.10, 0.08);
    addPart(g, boxGeo, wood, 0, 0.38, 0, 0, 0, 0, 2.25, 0.10, 0.08);
  } else {
    const sz = item.size || [1.2, 0.9, 1.0];
    addPart(g, boxGeo, wood, 0, sz[1] * 0.5, 0, 0, 0, 0, sz[0] * 0.88, sz[1] * 0.88, sz[2] * 0.88);
  }

  g.userData.lights = lights;
  if (editionId) applyUniqueEditionMutation(g, editionId);
  return g;
}

export function buildAvatarMesh(avatarCfg, isNPC = false) {
  return buildPetitPlanetStylizedAvatar(avatarCfg, isNPC ? 0.96 : 1.0, true, false);
}
