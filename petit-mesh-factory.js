// 쁘띠 플래닛(Petit Planet) — 보송보송 벨벳 잔디 셰이더(가시 풀·격자·구슬 0%) · 평화로운 2톤 망고거목 & 골드 단풍 · 파스텔 석축 생울타리 · 아쿠아 해변 팩토리
import * as THREE from 'three';
import { instantiateGLB, applyVolumetricGradientAO } from './petit-glb-loader.js';
import { buildPetitPlanetStylizedAvatar } from './petit-tools-avatar.js';
import {
  NATURAL_TREE_TONES,
  computeWorldTreeProfile
} from './petit-catalog.js';
import {
  getGrassTexture,
  getWallStuccoTexture,
  getWoodPlankTexture,
  getCliffStrataTexture,
  getPastelCobbleTexture,
  getDirtTrailTexture,
  getSoftShadowTexture,
  getStardustGlowTexture,
  getMangoGradientTexture
} from './petit-textures.js';

export const GRID_N = 24;
export const TILE_SIZE = 3.0;
export const ELEV_STEP = 1.25;

const shadowPlaneGeo = new THREE.PlaneGeometry(1, 1);
let cachedShadowMat = null;
export function addContactShadow(parent, sx = 2.8, sz = 2.8, y = 0.025) {
  if (!cachedShadowMat) {
    cachedShadowMat = new THREE.MeshBasicMaterial({
      map: getSoftShadowTexture(),
      transparent: true,
      opacity: 0.85,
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
export function toonMat(hex, rough = 0.74, metal = 0.02, emissive = 0x000000, emissiveIntensity = 0, opacity = 1) {
  const key = `${hex}_${rough}_${metal}_${emissive}_${emissiveIntensity}_${opacity}`;
  if (!matCache.has(key)) {
    const m = new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      roughness: rough,
      metalness: metal,
      emissive: new THREE.Color(emissive),
      emissiveIntensity,
      envMapIntensity: 1.0,
      transparent: opacity < 1,
      opacity
    });
    if (opacity >= 1 && emissiveIntensity < 0.2) {
      applyVolumetricGradientAO(m, {
        minY: 0.0,
        maxY: 4.5,
        shadowHex: '#244A2C',
        topHex: '#FFFDF2',
        aoStrength: 0.28,
        topBoost: 0.12
      });
    }
    matCache.set(key, m);
  }
  return matCache.get(key);
}

const sphereGeo = new THREE.SphereGeometry(0.5, 20, 16);
const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 18);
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
  return -0.00045 * r2;
}

// STEP 3.1: 칼로 자른 일자 해안선 완전 폐기 -> 완만한 자연 곡선 해안선 함수!
export function getOrganicShorelineZ(wx) {
  return 18.2 + Math.sin(wx * 0.13) * 1.9 + Math.cos(wx * 0.24 + 0.7) * 0.85;
}

export function getSmoothBeachSlopeOffset(wx, wz) {
  const shoreZ = getOrganicShorelineZ(wx);
  const distPastMeadow = wz - (shoreZ - 3.6);
  if (distPastMeadow <= 0) return 0;
  // 초록 잔디(0m) ➔ 모래사장 ➔ 얕은 바닷물 바닥(-0.85m)으로 매끄럽게 낮아지는 완만한 곡선 경사
  const t = THREE.MathUtils.clamp(distPastMeadow / 9.5, 0, 1.4);
  return -THREE.MathUtils.smoothstep(t, 0, 1.2) * 0.92;
}

// ==================== STEP 1.2 & STEP 3.1: 격자 줄무늬 제로! 『Cozy Velvet Lawn & Curved Sandy Beach Shader』 ====================
function createCozyVelvetLawnMaterial() {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#68B842'),
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.75
  });

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = `varying vec3 vLawnWorldPos;\n` + shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
       vLawnWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
    );

    shader.fragmentShader = `
      varying vec3 vLawnWorldPos;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float smoothNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbmCloud(vec2 p) {
        float v = 0.0;
        float amp = 0.55;
        for (int i = 0; i < 3; i++) {
          v += amp * smoothNoise(p);
          p *= 2.03;
          amp *= 0.5;
        }
        return v;
      }

      float segDist(vec2 p, vec2 a, vec2 b) {
        vec2 pa = p - a;
        vec2 ba = b - a;
        float h = clamp(dot(pa, ba) / max(0.0001, dot(ba, ba)), 0.0, 1.0);
        return length(pa - ba * h);
      }
    \n` + shader.fragmentShader.replace(
      'vec4 diffuseColor = vec4( diffuse, opacity );',
      `vec2 wp = vLawnWorldPos.xz;
       // 거대한 구름 무늬 Smooth Perlin FBM 그라데이션 (바둑판 타일 줄무늬 0%!)
       float cloudA = fbmCloud(wp * 0.095 + vec2(3.1, 1.7));
       float cloudB = fbmCloud(wp * 0.22 - vec2(1.4, 4.2));

       // Linear 색공간 보정으로 레퍼런스(image_235868.png)처럼 선명하고 포근한 애플그린~초원그린 벨벳 색감 구현!
       vec3 sunlitApple = pow(vec3(0.455, 0.745, 0.255), vec3(2.2));   // #74BE41 햇살 애플그린
       vec3 meadowGreen = pow(vec3(0.310, 0.612, 0.204), vec3(2.2));   // #4F9C34 포근한 초원 그린
       vec3 forestShade = pow(vec3(0.212, 0.455, 0.220), vec3(2.2));   // #367438 차분한 나무그늘 그린

       vec3 lawnCol = mix(meadowGreen, sunlitApple, smoothstep(0.30, 0.72, cloudA));
       lawnCol = mix(lawnCol, forestShade, smoothstep(0.58, 0.88, cloudB) * 0.48);

       // 레퍼런스 좌하단처럼 가장자리가 둥글고 부드럽게 블렌딩된 따뜻한 코코아 브라운 오솔길 (#7A5C43)
       float dPath1 = segDist(wp, vec2(-11.2, -3.6), vec2(-6.2, 3.6));
       float dPath2 = segDist(wp, vec2(-6.2, 3.6), vec2(-2.2, 9.8));
       float dPath3 = segDist(wp, vec2(-2.2, 9.8), vec2(0.0, 17.5));
       float dPath = min(dPath1, min(dPath2, dPath3));
       float pathNoise = (cloudB - 0.5) * 0.24;
       float pathMask = 1.0 - smoothstep(0.72, 1.12, dPath + pathNoise);
       vec3 cocoaPath = pow(mix(vec3(0.465, 0.345, 0.248), vec3(0.525, 0.400, 0.292), cloudA), vec3(2.2));
       lawnCol = mix(lawnCol, cocoaPath, pathMask * 0.94);

       // STEP 3.1: 완만한 곡선 해안선을 따라 초록 잔디 ➔ 따뜻한 크림 베이지 모래사장(#F2E2C4) 자연 그라데이션!
       float shoreZ = 18.2 + sin(wp.x * 0.13) * 1.9 + cos(wp.x * 0.24 + 0.7) * 0.85;
       float sandBlend = smoothstep(shoreZ - 3.6, shoreZ - 0.3, wp.y + (cloudB - 0.5) * 1.1);
       vec3 warmSand = pow(mix(vec3(0.945, 0.875, 0.745), vec3(0.885, 0.800, 0.655), cloudB), vec3(2.2));
       vec3 finalGround = mix(lawnCol, warmSand, sandBlend);

       vec4 diffuseColor = vec4( finalGround, opacity );`
    );
  };

  mat.customProgramCacheKey = () => 'cozy_velvet_lawn_sand_v7';
  return mat;
}

// ==================== STEP 3.1: 파란 장판 타일 완전 제거 ➔ 투명 파스텔 아쿠아·민트 잔물결 셰이더 ====================
function createPastelAquaWaterMaterial() {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#64C5D3'),
    roughness: 0.12,
    metalness: 0.0,
    clearcoat: 0.85,
    reflectivity: 0.70,
    transparent: true,
    opacity: 0.82
  });

  const waterUniforms = {
    uWaterTime: { value: 0 }
  };
  mat.userData.waterUniforms = waterUniforms;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = waterUniforms.uWaterTime;
    shader.vertexShader = `varying vec3 vAquaWorldPos;\n` + shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
       vAquaWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
    );

    shader.fragmentShader = `
      uniform float uWaterTime;
      varying vec3 vAquaWorldPos;

      float wHash(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }
      float wNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(wHash(i), wHash(i + vec2(1.0, 0.0)), f.x),
          mix(wHash(i + vec2(0.0, 1.0)), wHash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
    \n` + shader.fragmentShader.replace(
      'vec4 diffuseColor = vec4( diffuse, opacity );',
      `vec2 uvW = vAquaWorldPos.xz;
       float shoreWave = sin(uWaterTime * 1.3 + uvW.x * 0.35) * 0.20;
       float shoreZ = 18.2 + sin(uvW.x * 0.13) * 1.9 + cos(uvW.x * 0.24 + 0.7) * 0.85 + shoreWave;
       if (uvW.y < shoreZ - 0.15) discard;
       float depthFactor = clamp((uvW.y - shoreZ) / 15.0, 0.0, 1.0);

       // 얕은 물가 민트 아쿠아(#74D8E2) ➔ 부드러운 파스텔 블루(#3A9BDC) 연속 그라데이션 (줄무늬 제로!)
       vec3 shallowAqua = pow(vec3(0.455, 0.847, 0.886), vec3(2.2));
       vec3 midAqua = pow(vec3(0.365, 0.765, 0.835), vec3(2.2));
       vec3 deepPastelBlue = pow(vec3(0.227, 0.608, 0.863), vec3(2.2));
       vec3 waterCol = mix(shallowAqua, midAqua, smoothstep(0.0, 0.36, depthFactor));
       waterCol = mix(waterCol, deepPastelBlue, smoothstep(0.36, 1.0, depthFactor));

       // 직선 줄무늬 없는 자연 유기적 햇살 윤슬(Caustic Shimmer)
       float c1 = wNoise(uvW * 0.55 + vec2(uWaterTime * 0.22, -uWaterTime * 0.18));
       float c2 = wNoise(uvW * 0.95 - vec2(uWaterTime * 0.19, uWaterTime * 0.24));
       float shimmer = smoothstep(0.68, 0.92, (c1 + c2) * 0.5);
       waterCol += pow(vec3(0.86, 0.97, 1.0), vec3(2.2)) * shimmer * 0.28;

       float shoreFoam = 1.0 - smoothstep(0.0, 0.95, uvW.y - shoreZ);
       waterCol = mix(waterCol, pow(vec3(0.97, 0.99, 1.0), vec3(2.2)), shoreFoam * 0.52);

       float edgeFade = smoothstep(shoreZ - 0.12, shoreZ + 0.65, uvW.y);
       float alphaShore = mix(0.48, 0.88, smoothstep(0.0, 0.34, depthFactor)) * edgeFade;
       vec4 diffuseColor = vec4( waterCol, alphaShore );`
    );
  };

  mat.customProgramCacheKey = () => 'pastel_aqua_sea_ripples_v7';
  return mat;
}

// ==================== STEP 1.3: 여유로운 포인팅 식생 (둥근 아기 수풀 · 열대 몬스테라 화분 · 은방울 백합 · 그루터기 의자) ====================
export function buildRoundBushClumpMesh(scale = 1.0) {
  const g = new THREE.Group();
  addContactShadow(g, 1.7 * scale, 1.6 * scale, 0.02);
  const bushBase = toonMat('#42883C', 0.82);
  const bushMid = toonMat('#5AA844', 0.78);
  const bushTop = toonMat('#76C24A', 0.74);

  addPart(g, sphereGeo, bushBase, 0, 0.28 * scale, 0, 0, 0, 0, 1.25 * scale, 0.68 * scale, 1.15 * scale);
  addPart(g, sphereGeo, bushMid, -0.28 * scale, 0.34 * scale, 0.12 * scale, 0, 0, 0, 0.82 * scale, 0.62 * scale, 0.80 * scale);
  addPart(g, sphereGeo, bushMid, 0.28 * scale, 0.32 * scale, -0.08 * scale, 0, 0, 0, 0.85 * scale, 0.60 * scale, 0.82 * scale);
  addPart(g, sphereGeo, bushTop, 0.02 * scale, 0.48 * scale, 0.04 * scale, 0, 0, 0, 0.86 * scale, 0.56 * scale, 0.82 * scale);
  return g;
}

export function buildBroadleafPlanterMesh(scale = 1.0) {
  const g = new THREE.Group();
  addContactShadow(g, 1.3 * scale, 1.3 * scale, 0.02);
  const potMat = toonMat('#D89E48', 0.68);
  const potRimMat = toonMat('#E6B25C', 0.64);
  const soilMat = toonMat('#5C402C', 0.90);
  const stemMat = toonMat('#3F7238', 0.75);
  const leafMat = toonMat('#4E8E42', 0.66);
  const leafStripeMat = toonMat('#C8E89E', 0.64);

  // 따뜻한 오커 화분 몸통
  addPart(g, cylGeo, potMat, 0, 0.24 * scale, 0, 0, 0, 0, 0.54 * scale, 0.48 * scale, 0.54 * scale);
  addPart(g, cylGeo, potRimMat, 0, 0.46 * scale, 0, 0, 0, 0, 0.60 * scale, 0.08 * scale, 0.60 * scale);
  addPart(g, cylGeo, soilMat, 0, 0.47 * scale, 0, 0, 0, 0, 0.50 * scale, 0.04 * scale, 0.50 * scale);

  // 넓고 귀여운 열대 아글라오네마/몬스테라 잎 5장 (레퍼런스 나무 옆 화분 재현!)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    const lx = Math.cos(a) * 0.22 * scale;
    const lz = Math.sin(a) * 0.22 * scale;
    const ly = (0.72 + (i % 2) * 0.14) * scale;
    addPart(g, cylGeo, stemMat, lx * 0.5, 0.58 * scale, lz * 0.5, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35, 0.04 * scale, 0.36 * scale, 0.04 * scale);

    const leaf = addPart(g, sphereGeo, leafMat, lx, ly, lz, 0.42 * Math.sin(a), a, -0.42 * Math.cos(a), 0.38 * scale, 0.07 * scale, 0.52 * scale);
    leaf.castShadow = true;
    addPart(g, sphereGeo, leafStripeMat, lx, ly + 0.015 * scale, lz, 0.42 * Math.sin(a), a, -0.42 * Math.cos(a), 0.10 * scale, 0.05 * scale, 0.38 * scale);
  }
  return g;
}

export function buildTreeStumpStoolMesh(scale = 1.0) {
  const g = new THREE.Group();
  addContactShadow(g, 1.3 * scale, 1.3 * scale, 0.02);
  const barkMat = toonMat('#5C4332', 0.85);
  const ringTopMat = toonMat('#D8BC92', 0.72);
  addPart(g, cylGeo, barkMat, 0, 0.24 * scale, 0, 0, 0, 0, 0.68 * scale, 0.48 * scale, 0.68 * scale);
  addPart(g, cylGeo, ringTopMat, 0, 0.485 * scale, 0, 0, 0, 0, 0.60 * scale, 0.03 * scale, 0.60 * scale);
  for (let r = 0; r < 3; r++) {
    const rad = (0.34 + r * 0.02) * scale;
    const a = r * 2.1;
    addPart(g, sphereGeo, barkMat, Math.cos(a) * rad, 0.08 * scale, Math.sin(a) * rad, 0, a, 0, 0.24 * scale, 0.16 * scale, 0.34 * scale);
  }
  return g;
}

// STEP 2.3: 배경 자연석 축대 위에 얹어지는 둥글고 포근한 생울타리(Rounded Green Hedge)
function buildSoftHedgeSegmentMesh(width = 3.0) {
  const g = new THREE.Group();
  const hBase = toonMat('#42883C', 0.80);
  const hTop = toonMat('#66B844', 0.75);
  addPart(g, boxGeo, hBase, 0, 0.38, 0, 0, 0, 0, width * 0.96, 0.68, 0.82);
  for (const ox of [-width * 0.30, 0, width * 0.30]) {
    addPart(g, sphereGeo, hTop, ox, 0.68, 0, 0, 0, 0, width * 0.46, 0.44, 0.86);
  }
  return g;
}

export function applyUniqueEditionMutation(rootGroup, editionId) {
  if (!rootGroup || !editionId) return rootGroup;

  if (editionId === 'crystal_prism') {
    const crystalRoofMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9ED8F6'),
      roughness: 0.12,
      metalness: 0.05,
      transmission: 0.85,
      ior: 1.45,
      thickness: 0.5,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.90
    });
    rootGroup.traverse((n) => {
      if (n.isMesh) n.material = crystalRoofMat;
    });
  } else if (editionId === 'moon_starsea') {
    const moonMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#B8C4EE'),
      roughness: 0.24,
      metalness: 0.08,
      clearcoat: 0.9,
      iridescence: 0.8
    });
    rootGroup.traverse((n) => {
      if (n.isMesh) n.material = moonMat;
    });
  } else if (editionId === 'golden_atelier') {
    const goldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F2D272'),
      roughness: 0.38,
      metalness: 0.42
    });
    rootGroup.traverse((n) => {
      if (n.isMesh) n.material = goldMat;
    });
  }
  return rootGroup;
}

// ==================== STEP 1, 2.3 & 3: 심리스 벨벳 잔디밭 + 파스텔 석축 언덕/생울타리 + 아쿠아 모래해변 ====================
export function buildPlanetTerrainMesh(terrainGrid) {
  const root = new THREE.Group();
  const floorMeshes = [];
  const waterfallMeshes = [];
  const waveMeshes = [];
  const staticColliders = [];

  // 1) 격자 줄무늬가 전혀 없는 단일 심리스 140×140 고밀도 벨벳 잔디~모래해변 연속 지형 메쉬!
  const worldSpan = GRID_N * TILE_SIZE + 8.0;
  const groundGeo = new THREE.PlaneGeometry(worldSpan, worldSpan, 136, 136);
  groundGeo.rotateX(-Math.PI / 2);

  const posAttr = groundGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    const domeY = getCurvedDomeOffset(vx, vz);
    const slopeY = getSmoothBeachSlopeOffset(vx, vz);
    posAttr.setY(i, domeY + slopeY);
  }
  groundGeo.computeVertexNormals();

  const lawnShaderMat = createCozyVelvetLawnMaterial();
  const seamlessGround = new THREE.Mesh(groundGeo, lawnShaderMat);
  seamlessGround.receiveShadow = true;
  seamlessGround.userData = { isSeamlessGround: true };
  root.add(seamlessGround);
  floorMeshes.push(seamlessGround);

  // 원경 외곽 모래 해저 확장 바닥
  const outerSand = new THREE.Mesh(
    new THREE.RingGeometry(worldSpan * 0.46, 240, 64),
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#EAD7B7'), roughness: 0.90 })
  );
  outerSand.rotation.x = -Math.PI / 2;
  outerSand.position.y = -1.65;
  root.add(outerSand);

  // 2) 단일 연속 파스텔 아쿠아·민트 바다 수면 (파란 네모 장판 타일 및 동그란 원 그림 100% 제거!)
  const aquaWaterMat = createPastelAquaWaterMaterial();
  const seaPlane = new THREE.Mesh(new THREE.PlaneGeometry(360, 220, 32, 32), aquaWaterMat);
  seaPlane.rotation.x = -Math.PI / 2;
  seaPlane.position.set(0, -0.24, 124.0);
  seaPlane.receiveShadow = true;
  seaPlane.userData = { isWater: true, interactKind: 'seawater_scoop' };
  root.add(seaPlane);

  // 3) 파스텔 자연석 축대 언덕(h >= 1) + 둥근 생울타리(Hedge) + 사용자 커스텀 산책로/시냇물 처리
  const hillGrassMat = new THREE.MeshStandardMaterial({ map: getGrassTexture('#6EBE46', 1), roughness: 0.86 });
  const pastelRetainingWallMat = new THREE.MeshStandardMaterial({ map: getCliffStrataTexture('#B8B0A4', '#72BE46'), roughness: 0.86 });
  const stoneDecalMat = new THREE.MeshStandardMaterial({ map: getPastelCobbleTexture(1), roughness: 0.82 });
  const dirtDecalMat = new THREE.MeshStandardMaterial({ map: getDirtTrailTexture(1), roughness: 0.88 });
  const deckDecalMat = new THREE.MeshStandardMaterial({ map: getWoodPlankTexture('#9E734E', '#6E4B2E', 1, 1), roughness: 0.74 });

  const streamWaterMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#64C5D3'),
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.84
  });

  const waterfallMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#8AE2EC'),
    emissive: new THREE.Color('#48B2C8'),
    emissiveIntensity: 0.16,
    roughness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.85
  });

  const tileBaseH = 3.2;

  for (let gz = 0; gz < GRID_N; gz++) {
    for (let gx = 0; gx < GRID_N; gx++) {
      const cell = terrainGrid[gz]?.[gx] || { h: 0, water: false, waterfall: false, decal: null };
      const wp = gridToWorld(gx, gz);
      const shoreZ = getOrganicShorelineZ(wp.x);

      // 남쪽 바다 영역(wp.z > shoreZ - 0.5)은 이미 심리스 모래해변+아쿠아 바다로 자연스럽게 렌더링됨!
      if (wp.z > shoreZ - 0.5) {
        if (cell.decal === 'wood_bridge') {
          const br = buildTimberBridgeMesh(TILE_SIZE);
          br.position.set(wp.x, -0.18, wp.z);
          root.add(br);
        }
        continue;
      }

      const domeY = getCurvedDomeOffset(wp.x, wp.z) + getSmoothBeachSlopeOffset(wp.x, wp.z);
      const elev = (cell.water ? -0.24 : cell.h * ELEV_STEP) + domeY;

      // 내륙 시냇물 / 연못
      if (cell.water) {
        const bed = new THREE.Mesh(cylGeo, new THREE.MeshStandardMaterial({ color: '#E8D8BC', roughness: 0.9 }));
        bed.scale.set(TILE_SIZE * 1.18, 0.24, TILE_SIZE * 1.18);
        bed.position.set(wp.x, domeY - 0.30, wp.z);
        root.add(bed);

        const wm = new THREE.Mesh(cylGeo, streamWaterMat);
        wm.scale.set(TILE_SIZE * 1.12, 0.12, TILE_SIZE * 1.12);
        wm.position.set(wp.x, domeY - 0.14, wp.z);
        wm.userData = { gx, gz, isWater: true };
        root.add(wm);

        if (cell.decal === 'wood_bridge') {
          const br = buildTimberBridgeMesh(TILE_SIZE);
          br.position.set(wp.x, domeY + 0.06, wp.z);
          root.add(br);
        } else {
          staticColliders.push({ x: wp.x, z: wp.z, r: TILE_SIZE * 0.42, kind: 'water' });
        }
        continue;
      }

      // STEP 2.3: 배경 단차 언덕(cell.h >= 1) — 파스텔 자연석 옹벽(#B8B0A4) + 초록 잔디 + 생울타리(Hedge)!
      if (cell.h >= 1) {
        const totalH = tileBaseH + cell.h * ELEV_STEP;
        const terraceBlock = new THREE.Mesh(
          boxGeo,
          [pastelRetainingWallMat, pastelRetainingWallMat, hillGrassMat, pastelRetainingWallMat, pastelRetainingWallMat, pastelRetainingWallMat]
        );
        terraceBlock.scale.set(TILE_SIZE * 1.02, totalH, TILE_SIZE * 1.02);
        terraceBlock.position.set(wp.x, elev - totalH * 0.5, wp.z);
        terraceBlock.castShadow = true;
        terraceBlock.receiveShadow = true;
        terraceBlock.userData = { gx, gz, elev };
        root.add(terraceBlock);
        floorMeshes.push(terraceBlock);

        // 테라스 앞쪽 경계면에 레퍼런스처럼 둥글고 포근한 초록 생울타리(Hedge) 배치!
        const southNeighbor = terrainGrid[gz + 1]?.[gx];
        if (cell.h === 1 && southNeighbor && southNeighbor.h === 0 && !cell.waterfall && gx % 2 === 0) {
          const hedge = buildSoftHedgeSegmentMesh(TILE_SIZE * 1.85);
          hedge.position.set(wp.x + TILE_SIZE * 0.45, elev, wp.z + TILE_SIZE * 0.34);
          root.add(hedge);
        }
      }

      // 산책로 데칼 (둥근 모서리 처리로 바둑판 느낌 방지)
      if (cell.decal) {
        if (cell.decal === 'wood_bridge') {
          const bMesh = buildTimberBridgeMesh(TILE_SIZE);
          bMesh.position.set(wp.x, elev + 0.04, wp.z);
          root.add(bMesh);
        } else {
          const dMat = cell.decal === 'stone_path'
            ? stoneDecalMat
            : cell.decal === 'wood_deck'
              ? deckDecalMat
              : dirtDecalMat;
          const plate = new THREE.Mesh(cylGeo, dMat);
          plate.scale.set(TILE_SIZE * 0.96, 0.04, TILE_SIZE * 0.96);
          plate.position.set(wp.x, elev + 0.02, wp.z);
          plate.receiveShadow = true;
          root.add(plate);
        }
      }

      if (cell.waterfall && cell.h >= 1) {
        const dropH = cell.h * ELEV_STEP + 0.35;
        const wfGrp = new THREE.Group();
        wfGrp.position.set(wp.x, elev - dropH * 0.48, wp.z + TILE_SIZE * 0.52);

        const stream = new THREE.Mesh(boxGeo, waterfallMat);
        stream.scale.set(TILE_SIZE * 0.68, dropH, 0.24);
        wfGrp.add(stream);
        waterfallMeshes.push(stream);

        const foamMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.35 });
        for (let k = -2; k <= 2; k++) {
          addPart(wfGrp, sphereGeo, foamMat, k * 0.36, -dropH * 0.48, 0.16, 0, 0, 0, 0.42, 0.26, 0.36);
        }
        root.add(wfGrp);
      }
    }
  }

  // 4) STEP 1.3: 넓은 잔디 여백(70%+ 깨끗한 잔디!) 위에 여유 있게 포인팅된 아기 수풀 · 몬스테라 화분 · 그루터기 의자 배치!
  const cozyAccents = [
    { kind: 'bush', x: -11.8, z: -9.2, s: 1.05 },
    { kind: 'bush', x: 10.6, z: -8.6, s: 0.95 },
    { kind: 'bush', x: -14.2, z: 3.4, s: 0.92 },
    { kind: 'bush', x: 12.8, z: 4.8, s: 1.00 },
    { kind: 'bush', x: -4.8, z: 12.6, s: 0.88 },
    { kind: 'planter', x: -5.4, z: -10.2, s: 1.05 },
    { kind: 'planter', x: 4.8, z: -10.0, s: 1.05 },
    { kind: 'planter', x: -10.8, z: -3.6, s: 0.98 },
    { kind: 'stump', x: 8.8, z: -9.4, s: 1.02 },
    { kind: 'stump', x: -3.6, z: 6.4, s: 0.94 }
  ];

  for (const ac of cozyAccents) {
    const gCoord = worldToGrid(ac.x, ac.z);
    const cell = gCoord ? terrainGrid[gCoord.gz]?.[gCoord.gx] : null;
    if (cell?.water) continue;
    const ay = (cell ? cell.h * ELEV_STEP : 0) + getCurvedDomeOffset(ac.x, ac.z) + getSmoothBeachSlopeOffset(ac.x, ac.z);
    const m = ac.kind === 'bush'
      ? buildRoundBushClumpMesh(ac.s)
      : ac.kind === 'planter'
        ? buildBroadleafPlanterMesh(ac.s)
        : buildTreeStumpStoolMesh(ac.s);
    m.position.set(ac.x, ay, ac.z);
    root.add(m);
    if (ac.kind === 'stump' || ac.kind === 'planter') {
      staticColliders.push({ x: ac.x, z: ac.z, r: 0.42, kind: 'prop' });
    }
  }

  return {
    root,
    floorMeshes,
    waterfallMeshes,
    waveMeshes,
    waterUniforms: aquaWaterMat.userData.waterUniforms,
    staticColliders,
    buildingMeshes: []
  };
}

function buildTimberBridgeMesh(span = 3.0) {
  const g = new THREE.Group();
  const woodMain = toonMat('#9E734E', 0.68);
  const woodDark = toonMat('#6E4B2E', 0.74);
  for (let i = -3; i <= 3; i++) {
    const archY = Math.cos((i / 3.5) * 1.1) * 0.14;
    addPart(g, boxGeo, woodMain, 0, archY, i * (span / 7.2), 0, 0, 0, span * 0.82, 0.09, span / 8.2);
  }
  for (const side of [-1, 1]) {
    const rx = side * (span * 0.38);
    addPart(g, cylGeo, woodDark, rx, 0.34, -span * 0.36, 0, 0, 0, 0.11, 0.56, 0.11);
    addPart(g, cylGeo, woodDark, rx, 0.42, 0, 0, 0, 0, 0.11, 0.58, 0.11);
    addPart(g, cylGeo, woodDark, rx, 0.34, span * 0.36, 0, 0, 0, 0.11, 0.56, 0.11);
    addPart(g, boxGeo, woodMain, rx, 0.62, 0, 0, 0, 0, 0.08, 0.08, span * 0.86);
  }
  return g;
}

// ==================== 3종의 리얼 .glb 3D 정제·가공 설비 ====================
export function buildRefineryStationMesh(stationCfg) {
  const g = new THREE.Group();
  g.userData = {
    interactKind: `station_${stationCfg.id}`,
    stationId: stationCfg.id
  };
  addContactShadow(g, 2.8, 2.8, 0.02);

  addPart(g, cylGeo, toonMat('#C4B9AC', 0.80), 0, 0.06, 0, 0, 0, 0, 2.25, 0.12, 2.25);

  const glbSt = instantiateGLB(stationCfg.glbKey, 1.0);
  if (glbSt) {
    glbSt.wrapper.position.y = 0.12;
    g.add(glbSt.wrapper);
    g.userData.stationBody = glbSt.wrapper;
  }
  return g;
}

// ==================== STEP 2.1 & 2.2: 형광색/원반 100% 폐기 ➔ 평화로운 2톤 자연 거목(딥그린 80% · 햇살 골드 20%) + 망고 열매! ====================
function applyPeacefulNaturalTreeTone(glbTreeInst, toneId = 'deep_green') {
  if (!glbTreeInst) return;
  const spec = toneId === 'sunlit_gold' ? NATURAL_TREE_TONES.sunlit_gold : NATURAL_TREE_TONES.deep_green;
  const mixAmt = toneId === 'sunlit_gold' ? 0.84 : 0.42;

  glbTreeInst.rawClone.traverse((n) => {
    if (!n.isMesh) return;
    const mats = Array.isArray(n.material) ? n.material : [n.material];
    mats.forEach((m) => {
      const u = m?.userData?.aoUniforms;
      if (!u) return;
      u.uFoliageOnly.value = 1.0;
      u.uTintColA.value.set(spec.hiHex);
      u.uTintColB.value.set(spec.mainHex);
      u.uTintMix.value = mixAmt;
      // 형광 Rim 발광 0으로 완전 억제하여 눈이 편안한 자연 수관 유지!
      u.uRimStrength.value = 0.0;
    });
  });
}

export function buildLushGiantTreeMesh(treeId, variant = 'deep_green') {
  const g = new THREE.Group();
  g.userData = { interactKind: 'tree_spot', treeId, variant };

  if (variant === 'round_bush') {
    return buildRoundBushClumpMesh(1.1);
  }
  if (variant === 'monstera_pot') {
    return buildBroadleafPlanterMesh(1.05);
  }

  // 부드러운 나뭇잎 그림자(Soft Dappled Leaf Shadow) 드리움!
  addContactShadow(g, 5.6, 5.4, 0.028);

  const isGoldTree = variant === 'sunlit_gold';
  const scaleVar = 0.96 + ((String(treeId).charCodeAt(String(treeId).length - 1) || 0) % 4) * 0.04;
  const glbTree = instantiateGLB('tree', scaleVar);
  if (glbTree) {
    applyPeacefulNaturalTreeTone(glbTree, isGoldTree ? 'sunlit_gold' : 'deep_green');
    g.add(glbTree.wrapper);
  }

  // 나뭇잎 수관 바로 아래 주황·연두 투톤 그라데이션의 탐스러운 망고 열매 3개 매달기! (바닥 스폰 금지!)
  const fruitMeshes = [];
  if (!isGoldTree) {
    const mangoMat = new THREE.MeshStandardMaterial({
      map: getMangoGradientTexture(),
      roughness: 0.48,
      metalness: 0.02
    });
    const stemMat = toonMat('#4E6E32', 0.78);
    const mangoOffsets = [
      { x: -1.18, y: 3.15, z: 0.85 },
      { x: 1.12, y: 3.30, z: 0.72 },
      { x: 0.15, y: 3.22, z: -1.15 }
    ];
    for (const mo of mangoOffsets) {
      const fGrp = new THREE.Group();
      fGrp.position.set(mo.x * scaleVar, mo.y * scaleVar, mo.z * scaleVar);
      addPart(fGrp, cylGeo, stemMat, 0, 0.22, 0, 0, 0, 0, 0.04, 0.18, 0.04);
      const mango = addPart(fGrp, sphereGeo, mangoMat, 0, 0, 0, 0.15, 0, -0.12, 0.34, 0.46, 0.32);
      mango.castShadow = true;
      g.add(fGrp);
      fruitMeshes.push(fGrp);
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

  const pCnt = 10;
  const posArr = new Float32Array(pCnt * 3);
  for (let i = 0; i < pCnt; i++) {
    const a = (i / pCnt) * Math.PI * 2;
    posArr[i * 3] = Math.cos(a) * 0.60;
    posArr[i * 3 + 1] = 0.50 + (i % 3) * 0.30;
    posArr[i * 3 + 2] = Math.sin(a) * 0.60;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  const aura = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.20,
      map: getStardustGlowTexture(),
      color: 0xFFF4B8,
      transparent: true,
      opacity: 0.78,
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

// ==================== STEP 2.2: 맵 정중앙 단 1그루 주인공 『소원의 세계수』(일반 나무의 2.5배 크기 & 품격 있는 은은한 별빛 아우라!) ====================
export function buildCustomWorldTreeMesh(worldTreeState) {
  const profile = computeWorldTreeProfile(worldTreeState);
  const lv = profile.level;
  const g = new THREE.Group();
  g.userData = { interactKind: 'wish_seed', profile };

  addContactShadow(g, lv >= 3 ? 11.0 : 5.2, lv >= 3 ? 11.0 : 5.2, 0.028);
  const warmStoneMat = toonMat('#C2B8AC', 0.82);
  const mossStoneMat = toonMat('#6BA84F', 0.80);
  const richSoilMat = toonMat('#5C4332', 0.90);

  const ringRadius = lv >= 4 ? 3.2 : 2.1;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    addPart(g, dodecaGeo, i % 4 === 0 ? mossStoneMat : warmStoneMat, Math.cos(a) * ringRadius, 0.22, Math.sin(a) * ringRadius, 0.08 * i, a, 0, 0.66, 0.40, 0.58);
  }
  addPart(g, cylGeo, richSoilMat, 0, 0.14, 0, 0, 0, 0, ringRadius * 1.90, 0.28, ringRadius * 1.90);

  if (lv <= 0) {
    addPart(g, torusGeo, toonMat('#4A3424', 0.90), 0, 0.29, 0, Math.PI / 2, 0, 0, 0.58, 0.58, 0.18);
    return g;
  }

  const treeCore = new THREE.Group();
  treeCore.position.y = 0.22;
  g.add(treeCore);

  if (lv === 1) {
    const sprout = instantiateGLB('crop', 1.45) || instantiateGLB('world_tree', 0.28);
    if (sprout) treeCore.add(sprout.wrapper);
    return g;
  }

  // 일반 거목(tree.glb 3.8x = 6.84m) 대비 최대 2.5배 크기(world_tree.glb 5.2x * 1.85 ≈ 17.3m!)로 웅장하게 성장!
  const lvScaleMap = { 2: 0.72, 3: 1.15, 4: 1.52, 5: 1.86 };
  const wtScale = lvScaleMap[lv] || 1.0;
  const glbWT = instantiateGLB('world_tree', wtScale) || instantiateGLB('tree', wtScale * 1.35);

  if (glbWT) {
    glbWT.rawClone.traverse((n) => {
      if (!n.isMesh) return;
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      mats.forEach((m) => {
        const u = m?.userData?.aoUniforms;
        if (!u) return;
        u.uFoliageOnly.value = 1.0;
        u.uTintColA.value.set(profile.primarySpec.leafHiHex);
        u.uTintColB.value.set(profile.primarySpec.leafBaseHex);
        u.uTintMix.value = 0.62;
        u.uRimCol.value.set(profile.primarySpec.auraHex);
        u.uRimStrength.value = 0.28; // 품격 있고 은은한 빛결
      });
    });
    treeCore.add(glbWT.wrapper);
  }

  const canopyY = 4.4 * wtScale;

  if (profile.hasForestFeature && lv >= 3) {
    const swingPivot = new THREE.Group();
    swingPivot.position.set(1.9 * wtScale, canopyY * 0.68, 0);
    const ropeLen = Math.max(1.2, canopyY * 0.55);
    const ropeMat = toonMat('#DFC89E', 0.8);
    addPart(swingPivot, cylGeo, ropeMat, 0, -ropeLen * 0.5, -0.24, 0, 0, 0, 0.03, ropeLen, 0.03);
    addPart(swingPivot, cylGeo, ropeMat, 0, -ropeLen * 0.5, 0.24, 0, 0, 0, 0.03, ropeLen, 0.03);
    addPart(swingPivot, boxGeo, toonMat('#9E734E', 0.65), 0, -ropeLen, 0, 0, 0, 0, 0.36, 0.07, 0.68);
    treeCore.add(swingPivot);
    g.userData.swingPivot = swingPivot;
  }

  if (profile.hasSeaFeature) {
    const fishOrbit = new THREE.Group();
    fishOrbit.position.y = canopyY * 0.78;
    const fCnt = lv >= 4 ? 4 : 2;
    for (let f = 0; f < fCnt; f++) {
      const a = (f / fCnt) * Math.PI * 2;
      const rad = 2.8 * wtScale;
      const fg = new THREE.Group();
      fg.position.set(Math.cos(a) * rad, (f % 2) * 0.65, Math.sin(a) * rad);
      fg.rotation.y = -a;
      const glbF = instantiateGLB('fish', 1.0);
      if (glbF) fg.add(glbF.wrapper);
      fishOrbit.add(fg);
    }
    treeCore.add(fishOrbit);
    g.userData.fishOrbit = fishOrbit;
  }

  // 세계수 전용 품격 있는 은은한 별빛 반딧불 오라
  const pCnt = 36 + lv * 12;
  const posArr = new Float32Array(pCnt * 3);
  for (let i = 0; i < pCnt; i++) {
    const a = (i / pCnt) * Math.PI * 2 * 3;
    const r = (2.2 + (i % 5) * 0.65) * wtScale;
    posArr[i * 3] = Math.cos(a) * r;
    posArr[i * 3 + 1] = 1.0 + (i % 7) * (0.95 * wtScale);
    posArr[i * 3 + 2] = Math.sin(a) * r;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  const wtAura = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.36,
      map: getStardustGlowTexture(),
      color: new THREE.Color(profile.primarySpec.auraHex),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  treeCore.add(wtAura);
  g.userData.wtAura = wtAura;

  return g;
}

// ==================== 부드럽고 정갈한 퀘스트 황금 방향 안내 링 (과한 콘 기둥 제거!) ====================
export function buildQuestNavigationRig() {
  const root = new THREE.Group();

  const footCompass = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xF6D860,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const footRing = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.78, 36), ringMat);
  footRing.rotation.x = -Math.PI / 2;
  footRing.position.y = 0.05;
  footCompass.add(footRing);

  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(0, 0.38);
  arrowShape.lineTo(0.22, -0.04);
  arrowShape.lineTo(0.08, 0.0);
  arrowShape.lineTo(0.08, -0.20);
  arrowShape.lineTo(-0.08, -0.20);
  arrowShape.lineTo(-0.08, 0.0);
  arrowShape.lineTo(-0.22, -0.04);
  arrowShape.closePath();

  const arrowGeo = new THREE.ExtrudeGeometry(arrowShape, { depth: 0.04, bevelEnabled: false });
  const arrowMat = new THREE.MeshStandardMaterial({
    color: '#FFF2A6',
    emissive: '#E8B838',
    emissiveIntensity: 0.55,
    roughness: 0.3
  });
  const arrowMesh = new THREE.Mesh(arrowGeo, arrowMat);
  arrowMesh.rotation.x = Math.PI / 2;
  arrowMesh.position.set(0, 0.10, 1.05);
  footCompass.add(arrowMesh);
  root.add(footCompass);

  const targetBeacon = new THREE.Group();
  const groundHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.15, 36),
    new THREE.MeshBasicMaterial({
      color: 0xFFF2A6,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  groundHalo.rotation.x = -Math.PI / 2;
  groundHalo.position.y = 0.08;
  targetBeacon.add(groundHalo);

  const bounceDiamond = new THREE.Mesh(octGeo, arrowMat);
  bounceDiamond.scale.set(0.42, 0.65, 0.42);
  bounceDiamond.position.y = 2.1;
  targetBeacon.add(bounceDiamond);
  root.add(targetBeacon);

  root.userData = {
    footCompass,
    arrowMesh,
    trailOrbs: [],
    targetBeacon,
    groundHalo,
    bounceDiamond
  };
  return root;
}

// ==================== house.glb 코티지 & 텃밭 ====================
export function buildHumbleStarterCabinMesh(editionId = null) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'building', buildingId: 'player_house' };
  addContactShadow(g, 6.4, 6.0, 0.025);

  const glbH = instantiateGLB('house', 0.72);
  if (glbH) g.add(glbH.wrapper);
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
    const glbH = instantiateGLB('house', 1.0);
    if (glbH) g.add(glbH.wrapper);
    if (editionId) applyUniqueEditionMutation(g, editionId);
    return g;
  }

  addContactShadow(g, 7.2, 6.8, 0.025);
  const dirtPad = toonMat('#8C6D52', 0.9);
  const stakeWood = toonMat('#8A6242', 0.72);
  const timberMat = toonMat('#B08052', 0.68);

  addPart(g, boxGeo, dirtPad, 0, 0.06, 0, 0, 0, 0, 5.6, 0.12, 5.2);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPart(g, cylGeo, stakeWood, sx * 2.5, 0.50, sz * 2.3, 0, 0, 0, 0.16, 1.0, 0.16);
    }
  }
  if (progress < 25) return g;

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPart(g, boxGeo, timberMat, sx * 2.0, 1.6, sz * 1.8, 0, 0, 0, 0.24, 3.0, 0.24);
    }
  }
  if (progress < 60) return g;

  const partialHouse = instantiateGLB('house', 0.88);
  if (partialHouse) g.add(partialHouse.wrapper);
  return g;
}

export function buildCropPlotMesh(plot) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'crop_plot', plotId: plot.id };

  const borderWood = toonMat('#8A6242', 0.76);
  const dryEarthMat = toonMat('#7A5C43', 0.90);

  const S = 2.40;
  addPart(g, boxGeo, borderWood, 0, 0.07, -S * 0.5, 0, 0, 0, S + 0.12, 0.14, 0.12);
  addPart(g, boxGeo, borderWood, 0, 0.07, S * 0.5, 0, 0, 0, S + 0.12, 0.14, 0.12);
  addPart(g, boxGeo, borderWood, -S * 0.5, 0.07, 0, 0, 0, 0, 0.12, 0.14, S);
  addPart(g, boxGeo, borderWood, S * 0.5, 0.07, 0, 0, 0, 0, 0.12, 0.14, S);

  if (plot.tilled === false) {
    addPart(g, boxGeo, dryEarthMat, 0, 0.04, 0, 0, 0, 0, S - 0.10, 0.08, S - 0.10);
    return g;
  }

  const isWet = Boolean(plot.watered);
  const ridgeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(isWet ? '#4E3422' : '#6E4E36'),
    roughness: isWet ? 0.36 : 0.82
  });

  const paddyWaterMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(isWet ? '#64C5D3' : '#7AA8B8'),
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: isWet ? 0.86 : 0.52
  });
  const waterSheet = new THREE.Mesh(boxGeo, paddyWaterMat);
  waterSheet.scale.set(S - 0.14, isWet ? 0.11 : 0.08, S - 0.14);
  waterSheet.position.set(0, isWet ? 0.065 : 0.045, 0);
  g.add(waterSheet);

  for (const rz of [-0.70, 0.0, 0.70]) {
    const ridge = new THREE.Mesh(cylGeo, ridgeMat);
    ridge.rotation.z = Math.PI / 2;
    ridge.scale.set(0.38, S - 0.18, 0.24);
    ridge.position.set(0, 0.10, rz);
    ridge.castShadow = true;
    ridge.receiveShadow = true;
    g.add(ridge);
  }

  if (!plot.cropId) return g;

  const isMature = plot.stage >= 2;
  const cScale = isMature ? 0.90 : (isWet ? 0.56 : 0.42);
  for (const rx of [-0.58, 0.58]) {
    for (const rz of [-0.58, 0.58]) {
      const glbC = instantiateGLB('crop', cScale);
      if (glbC) {
        glbC.wrapper.position.set(rx, 0.14, rz);
        glbC.wrapper.rotation.y = (rx + rz) * 1.2;
        g.add(glbC.wrapper);
      }
    }
  }
  return g;
}

export function buildMintTargetGridFrame(size = 2.55) {
  const g = new THREE.Group();
  const frameMesh = new THREE.Mesh(
    new THREE.RingGeometry(size * 0.46, size * 0.52, 32),
    new THREE.MeshBasicMaterial({ color: 0x9CE3DC, transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false })
  );
  frameMesh.rotation.x = -Math.PI / 2;
  frameMesh.position.y = 0.16;
  g.add(frameMesh);
  return g;
}

// ==================== STEP 1.3 & STEP 3.1: 깔끔하고 평화로운 채집 노드 (구슬·찐빵 바위 100% 폐기!) ====================
export function buildTwigNodeMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'twig_spot', nodeId: id };
  addContactShadow(g, 1.0, 1.0, 0.015);
  const bark = toonMat('#7A5C43', 0.82);
  const leaf = toonMat('#78C248', 0.70);
  addPart(g, cylGeo, bark, 0, 0.06, 0, Math.PI / 2, 0.3, 0.35, 0.08, 0.78, 0.08);
  addPart(g, cylGeo, bark, 0.08, 0.07, 0.05, Math.PI / 2, -0.5, -0.42, 0.07, 0.62, 0.07);
  addPart(g, sphereGeo, leaf, -0.22, 0.12, 0.08, 0, 0, 0.3, 0.18, 0.07, 0.12);
  return g;
}

// 찐빵 같은 모래 덩어리 대신 모래사장 위의 예쁜 소라·조개 포인팅!
export function buildSandMoundMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'sand_spot', nodeId: id };
  const shellCream = toonMat('#FFF8EA', 0.48);
  const shellPeach = toonMat('#F6C8A8', 0.52);
  addPart(g, coneGeo, shellCream, 0, 0.08, 0, Math.PI * 0.42, 0.4, 0.2, 0.28, 0.36, 0.24);
  addPart(g, sphereGeo, shellPeach, 0.22, 0.05, 0.12, 0, 0.3, 0, 0.24, 0.09, 0.22);
  return g;
}

export function buildSeawaterScoopMarkerMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'seawater_scoop', nodeId: id };
  const r1 = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.68, 32),
    new THREE.MeshBasicMaterial({ color: 0xE6FBFF, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
  );
  r1.rotation.x = -Math.PI / 2;
  r1.position.y = 0.05;
  g.add(r1);
  return g;
}

// 레퍼런스 나무 밑동의 아기자기한 하얀 백합/은방울꽃 2~3송이! (알록달록 구슬 꽃 완전 삭제!)
export function buildWildflowerNodeMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'wildflower_spot', nodeId: id };
  addContactShadow(g, 1.1, 1.1, 0.015);

  const leafMat = toonMat('#4E9440', 0.72);
  const stemMat = toonMat('#5AA646', 0.74);
  const whiteLilyMat = new THREE.MeshStandardMaterial({ color: '#FFFDF7', roughness: 0.42 });
  const stamenMat = toonMat('#F2C94C', 0.5);

  for (let l = 0; l < 4; l++) {
    const a = (l / 4) * Math.PI * 2 + 0.3;
    addPart(g, sphereGeo, leafMat, Math.cos(a) * 0.20, 0.12, Math.sin(a) * 0.20, 0.4 * Math.sin(a), a, -0.4 * Math.cos(a), 0.16, 0.05, 0.42);
  }
  const offsets = [[-0.10, 0.06], [0.11, -0.04], [0.0, 0.12]];
  for (const [ox, oz] of offsets) {
    addPart(g, cylGeo, stemMat, ox, 0.22, oz, 0.06, 0, -0.08, 0.035, 0.38, 0.035);
    addPart(g, coneGeo, whiteLilyMat, ox + 0.03, 0.40, oz, Math.PI * 0.85, 0, -0.22, 0.18, 0.20, 0.18);
    addPart(g, sphereGeo, stamenMat, ox + 0.03, 0.36, oz, 0, 0, 0, 0.06, 0.06, 0.06);
  }
  return g;
}

// 파란 수정 뿔 삭제 -> 외곽 석축 언덕에만 조용히 놓인 파스텔 자연석 광석 바위!
export function buildMineralVeinMesh(id, mineralType = 'raw_star_ore') {
  const g = new THREE.Group();
  g.userData = { interactKind: 'mineral_vein', nodeId: id, mineralType };
  addContactShadow(g, 1.8, 1.8, 0.02);

  addPart(g, dodecaGeo, toonMat('#B4ACA0', 0.86), 0, 0.34, 0, 0.2, 0.4, 0, 1.20, 0.72, 1.12);
  const gemHex = mineralType === 'raw_amber_ore' ? '#E8C854' : mineralType === 'raw_moonstone_ore' ? '#B8C4EE' : '#8AC8F2';
  const gemMat = new THREE.MeshStandardMaterial({ color: gemHex, roughness: 0.25, metalness: 0.15 });
  addPart(g, dodecaGeo, gemMat, 0.14, 0.62, 0.10, 0.2, 0.5, 0, 0.38, 0.34, 0.38);
  return g;
}

export function buildFishShadowMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'fish_spot', fishId: id };
  const glbF = instantiateGLB('fish', 1.0);
  if (glbF) {
    glbF.wrapper.position.y = -0.10;
    g.add(glbF.wrapper);
  }
  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(0.34, 0.44, 24),
    new THREE.MeshBasicMaterial({ color: '#E8FBFF', transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.y = 0.04;
  g.add(ripple);
  g.userData.ripple = ripple;
  return g;
}

export function buildIndoorRoomMesh(stageCfg) {
  const root = new THREE.Group();
  const w = stageCfg.width || 9.5;
  const d = stageCfg.depth || 8.5;
  const wallH = stageCfg.wallH || 3.8;

  const floorWood = new THREE.MeshStandardMaterial({ map: getWoodPlankTexture('#9E734E', '#6E4B2E', 4, 4), roughness: 0.70 });
  const wallTimber = new THREE.MeshStandardMaterial({ map: getWallStuccoTexture('#FAF5EC'), roughness: 0.78 });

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
  addPart(exitMat, boxGeo, toonMat('#68B842', 0.75), 0, 0.02, 0, 0, 0, 0, 1.9, 0.05, 1.0);
  root.add(exitMat);

  const floorGrid = new THREE.GridHelper(Math.max(w, d), Math.round(Math.max(w, d)), 0x68B842, 0xCBD5E1);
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
  const wood = toonMat('#9E734E', 0.68);
  const darkWood = toonMat('#6E4B2E', 0.74);
  const stone = toonMat('#B8B0A4', 0.80);
  const id = item.id;

  if (id === 'country_wood_cabin') {
    const glbH = instantiateGLB('house', 0.85);
    if (glbH) g.add(glbH.wrapper);
  } else if (id === 'stump_stool_set') {
    return buildTreeStumpStoolMesh(1.05);
  } else if (id === 'monstera_planter_item') {
    return buildBroadleafPlanterMesh(1.05);
  } else if (id === 'meadow_wood_gazebo') {
    addContactShadow(g, 3.4, 3.4, 0.02);
    addPart(g, cylGeo, wood, 0, 0.18, 0, 0, 0, 0, 3.0, 0.36, 3.0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addPart(g, cylGeo, darkWood, Math.cos(a) * 1.28, 1.45, Math.sin(a) * 1.28, 0, 0, 0, 0.15, 2.3, 0.15);
    }
    addPart(g, coneGeo, toonMat('#7A5C43', 0.72), 0, 2.95, 0, 0, 0, 0, 3.6, 1.15, 3.6);
  } else if (id === 'natural_stone_fountain') {
    addContactShadow(g, 2.5, 2.5, 0.02);
    addPart(g, cylGeo, stone, 0, 0.24, 0, 0, 0, 0, 2.1, 0.48, 2.1);
    const wMat = new THREE.MeshPhysicalMaterial({ color: '#64C5D3', roughness: 0.06, clearcoat: 1.0, transparent: true, opacity: 0.86 });
    addPart(g, cylGeo, wMat, 0, 0.44, 0, 0, 0, 0, 1.8, 0.12, 1.8);
    addPart(g, dodecaGeo, stone, 0, 0.80, 0, 0.2, 0.4, 0, 0.8, 0.9, 0.8);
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
  return buildPetitPlanetStylizedAvatar(avatarCfg, isNPC ? 0.96 : 1.0, true);
}
