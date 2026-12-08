// 아쿠아리아 (AQUARIA : 산호 세계수의 숨결) — 해초 벨벳 해저 바닥(Caustics) · 세로 홈 샌드스톤 & 산호 입술 절벽 · 산소 결계 & 북쪽 물기둥 게이저 · 남동쪽 초심해 열수 해구 · 햇살 부유섬 & 초심해 바이옴 · 대왕고래/만타가오리/해파리 스카이돔 팩토리
import * as THREE from 'three';
import { instantiateGLB, applyVolumetricGradientAO } from './petit-glb-loader.js';
import { buildPetitPlanetStylizedAvatar } from './petit-tools-avatar.js';
import {
  NATURAL_TREE_TONES,
  ABYSSAL_NPCS,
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

// STEP 1 (v28): 거대 크리스탈 유리 수족관 테라리움 돔(반경 58m · 직경 116m) & 외부 180m 360° 파노라마 심해 생태계!
export const GRID_N = 28;
export const TILE_SIZE = 5.0;
export const ELEV_STEP = 1.25;
export const OXYGEN_BARRIER_RADIUS = 58.0;
export const CRYSTAL_DOME_RADIUS = 58.0;

const shadowPlaneGeo = new THREE.PlaneGeometry(1, 1);
let cachedShadowMat = null;
export function addContactShadow(parent, sx = 2.8, sz = 2.8, y = 0.025) {
  if (!cachedShadowMat) {
    cachedShadowMat = new THREE.MeshBasicMaterial({
      map: getSoftShadowTexture(),
      transparent: true,
      opacity: 0.84,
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
export function toonMat(hex, rough = 0.72, metal = 0.02, emissive = 0x000000, emissiveIntensity = 0, opacity = 1) {
  const key = `${hex}_${rough}_${metal}_${emissive}_${emissiveIntensity}_${opacity}`;
  if (!matCache.has(key)) {
    const m = new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      roughness: rough,
      metalness: metal,
      emissive: new THREE.Color(emissive),
      emissiveIntensity,
      envMapIntensity: 1.05,
      transparent: opacity < 1,
      opacity
    });
    if (opacity >= 1 && emissiveIntensity < 0.2) {
      applyVolumetricGradientAO(m, {
        minY: 0.0,
        maxY: 4.5,
        shadowHex: '#124248',
        topHex: '#F2FDFF',
        aoStrength: 0.26,
        topBoost: 0.14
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
const torusGeo = new THREE.TorusGeometry(0.5, 0.12, 12, 28);

function addPart(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  const isMajorPart = Math.max(Math.abs(sx), Math.abs(sy), Math.abs(sz)) >= 0.48;
  m.castShadow = isMajorPart;
  m.receiveShadow = isMajorPart;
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
  return -0.000045 * r2;
}

export function getOrganicShorelineZ(wx) {
  return 38.0 + Math.sin(wx * 0.08) * 3.2 + Math.cos(wx * 0.15 + 0.7) * 1.4;
}

export function getSmoothBeachSlopeOffset(wx, wz) {
  const shoreZ = getOrganicShorelineZ(wx);
  const distPastMeadow = wz - (shoreZ - 3.6);
  if (distPastMeadow <= 0) return 0;
  const t = THREE.MathUtils.clamp(distPastMeadow / 9.5, 0, 1.4);
  return -THREE.MathUtils.smoothstep(t, 0, 1.2) * 0.92;
}

// ==================== STEP 4.2: 가시 풀 0%! 해초 벨벳 해저 바닥(#38A395) + 골든 샌드(#F4D35E)·코랄(#FF9F9B) 구름 패치 + 수면 물결 빛무늬(Caustics Shader) ====================
function createSeabedCausticsVelvetMaterial(causticsUniforms) {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#38A395'),
    roughness: 0.84,
    metalness: 0.0,
    envMapIntensity: 0.85
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = causticsUniforms.uWaterTime;
    shader.uniforms.uOchreRatio = causticsUniforms.uOchreRatio;
    shader.vertexShader = `varying vec3 vSeabedPos;\n` + shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
       vSeabedPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
    );

    shader.fragmentShader = `
      uniform float uWaterTime;
      uniform float uOchreRatio;
      varying vec3 vSeabedPos;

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
      `vec2 wp = vSeabedPos.xz;
       float cloudA = fbmCloud(wp * 0.092 + vec2(3.1, 1.7));
       float cloudB = fbmCloud(wp * 0.19 - vec2(1.4, 4.2));
       float cloudC = fbmCloud(wp * 0.14 + vec2(5.2, -2.1));

       // STEP 1.2 (v28): 『비비드 주얼 & 리치 트로피컬 시네마틱 톤』
       // 돔 내부 = 따스하고 먹음직스러운 골든 시나몬 & 테라코타 오커 대지(#D9822B ~ #E6A15C) + 생생한 에메랄드 그린(#16C79A) 개화
       // 돔 외부(r > 58m) = 깊고 영롱한 사파이어 코발트 블루 심해 산호초(#0A2463 ~ #1E56A0)
       vec3 velvetMint   = pow(vec3(0.086, 0.780, 0.604), vec3(2.2)); // #16C79A 비비드 에메랄드 그린
       vec3 brightKelp   = pow(vec3(0.120, 0.845, 0.655), vec3(2.2)); // #1FD8A7 영롱한 주얼 그린
       vec3 coralPink    = pow(vec3(1.000, 0.420, 0.545), vec3(2.2)); // #FF6B8B 루비 코랄 핑크
       vec3 goldenSand   = pow(vec3(0.955, 0.682, 0.255), vec3(2.2)); // #F4AE41 골든 썬샤인 샌드
       vec3 lavenderMkt  = pow(vec3(0.620, 0.420, 0.945), vec3(2.2)); // #9E6BF1 로열 바이올렛 마켓
       vec3 ivoryBeach   = pow(vec3(1.000, 0.890, 0.580), vec3(2.2)); // #FFE394 따뜻한 골든 비치
       vec3 pearlSnow    = pow(vec3(0.925, 0.968, 1.000), vec3(2.2)); // #ECF7FF 크리스탈 스노우
       vec3 amberTerra   = pow(vec3(0.851, 0.510, 0.169), vec3(2.2)); // #D9822B 골든 시나몬 테라코타
       vec3 coralPatch   = pow(vec3(1.000, 0.365, 0.475), vec3(2.2));

       vec3 seabedCol = mix(velvetMint, brightKelp, smoothstep(0.32, 0.76, cloudA));

       // 서쪽: 루비 코랄 & 골든 시나몬 대농원
       float westBiome = smoothstep(-8.0, -24.0, wp.x) * smoothstep(-14.0, 2.0, wp.y) * smoothstep(34.0, 22.0, wp.y);
       vec3 westCol = mix(coralPink, goldenSand, smoothstep(0.35, 0.72, cloudB));
       seabedCol = mix(seabedCol, westCol, westBiome * 0.68);

       // 동쪽: 로열 바이올렛 마켓 거리
       float eastBiome = smoothstep(12.0, 28.0, wp.x) * smoothstep(-28.0, -14.0, wp.y) * smoothstep(18.0, 4.0, wp.y);
       seabedCol = mix(seabedCol, lavenderMkt, eastBiome * 0.62);

       // 북서쪽: 크리스탈 스노우 고원 (챕터 5 개방 이후 강조)
       float nwSnow = smoothstep(-8.0, -24.0, wp.x) * smoothstep(-12.0, -26.0, wp.y);
       seabedCol = mix(seabedCol, pearlSnow, nwSnow * (1.0 - clamp(uOchreRatio, 0.0, 1.0)) * 0.82);

       // 남동쪽: 골든 시나몬 테라코타 광산
       float seMine = smoothstep(14.0, 30.0, wp.x) * smoothstep(12.0, 26.0, wp.y);
       seabedCol = mix(seabedCol, amberTerra, seMine * 0.78);

       // 남쪽 해변: 골든 선샤인 샌드
       float southBeach = smoothstep(34.0, 48.0, wp.y);
       seabedCol = mix(seabedCol, ivoryBeach, southBeach * 0.78);
       seabedCol = mix(seabedCol, goldenSand, smoothstep(0.68, 0.86, cloudC) * 0.42);
       seabedCol = mix(seabedCol, coralPatch, smoothstep(0.76, 0.92, cloudA * cloudB * 1.45) * 0.34);

       // 마을 중심과 주요 건물을 잇는 골든 진주 오솔길 (건물 개방에 따라 서서히 선명해짐)
       float dPath1 = segDist(wp, vec2(-18.0, -10.0), vec2(-3.5, 2.5));
       float dPath2 = segDist(wp, vec2(0.0, 2.5), vec2(0.0, 56.5));
       float dPath3 = segDist(wp, vec2(0.0, 2.5), vec2(18.0, -10.0));
       float dPath = min(min(dPath1, dPath2), dPath3);
       float pathMask = (1.0 - smoothstep(1.05, 1.65, dPath + (cloudB - 0.5) * 0.28)) * (1.0 - clamp(uOchreRatio, 0.0, 1.0) * 0.85);
       vec3 pearlSand = pow(mix(vec3(0.965, 0.845, 0.525), vec3(0.902, 0.631, 0.361), cloudA * 0.5), vec3(2.2));
       seabedCol = mix(seabedCol, pearlSand, pathMask * 0.86);

       // 일렁이는 수면 물결 빛무늬 (Vivid Underwater Caustics Shimmer!)
       float ca1 = smoothNoise(wp * 0.46 + vec2(uWaterTime * 0.30, -uWaterTime * 0.22));
       float ca2 = smoothNoise(wp * 0.50 - vec2(uWaterTime * 0.25, uWaterTime * 0.31));
       float causticBase = clamp(1.0 - abs(ca1 - ca2) * 2.2, 0.0, 1.0);
       float causticNet = causticBase * causticBase * causticBase;

       // STEP 1.2 & STEP 3.1: 텅 빈 초기 아쿠아리움 테라리움 바닥 — 진하고 따스한 골든 시나몬 & 테라코타 오커(#D9822B ~ #E6A15C)!
       float rCenter = length(wp);
       float ochreAmt = clamp(uOchreRatio, 0.0, 1.0);
       if (ochreAmt > 0.005) {
         vec3 ochreTileA = pow(vec3(0.902, 0.631, 0.361), vec3(2.2)); // #E6A15C 골든 시나몬 샌드스톤
         vec3 ochreTileB = pow(vec3(0.851, 0.510, 0.169), vec3(2.2)); // #D9822B 진한 테라코타 오커
         vec3 groutCol   = pow(vec3(0.695, 0.395, 0.125), vec3(2.2)); // #B16520 따뜻한 테라코타 줄눈
         vec2 tileUv = fract(wp * 0.36);
         float groutLine = smoothstep(0.045, 0.0, min(tileUv.x, 1.0 - tileUv.x)) + smoothstep(0.045, 0.0, min(tileUv.y, 1.0 - tileUv.y));
         float plazaMask = 1.0 - smoothstep(14.0, 20.0, rCenter + (cloudB - 0.5) * 1.6);
         vec3 ochreBase = mix(ochreTileB, ochreTileA, smoothstep(0.25, 0.78, cloudA));
         vec3 plazaCol = mix(ochreTileA, groutCol, clamp(groutLine * 0.52, 0.0, 0.62));
         vec3 ochreGround = mix(ochreBase, plazaCol, plazaMask);

         // 씨앗을 심기 전(ochreAmt >= 0.98)에는 돔 내부 전체가 100% 골든 테라코타 흙 공터!
         // 씨앗이 싹트고 성장할수록 중앙(0,0) 세계수 둘레부터 에메랄드 잔디가 원형으로 퍼져 나감!
         float grassBloomRadius = (1.0 - ochreAmt) * 64.0;
         float grassMask = 1.0 - smoothstep(max(0.0, grassBloomRadius - 5.5), grassBloomRadius + 4.5, rCenter + (cloudB - 0.5) * 3.0);
         float ochreCoverage = clamp(1.0 - grassMask, 0.0, 1.0);
         if (ochreAmt > 0.97) ochreCoverage = 1.0;
         seabedCol = mix(seabedCol, ochreGround, ochreCoverage);
       }

       // 돔 바깥(r > 58.0m): 깊고 영롱한 사파이어 코발트 블루 심해 산호초 테라스(#0A2463 ~ #1E56A0)!
       float outsideDomeMask = smoothstep(57.2, 59.4, rCenter);
       if (outsideDomeMask > 0.001) {
         vec3 deepSapphireA = pow(vec3(0.039, 0.141, 0.388), vec3(2.2)); // #0A2463
         vec3 deepSapphireB = pow(vec3(0.118, 0.337, 0.627), vec3(2.2)); // #1E56A0
         vec3 reefTerrace   = pow(vec3(0.095, 0.445, 0.685), vec3(2.2)); // 남쪽 잠수 낚시 산호초 테라스
         vec3 outerSeaCol = mix(deepSapphireA, deepSapphireB, smoothstep(0.25, 0.80, cloudA));
         float southFishingReef = (1.0 - smoothstep(22.0, 34.0, abs(wp.x))) * smoothstep(56.0, 62.0, wp.y) * (1.0 - smoothstep(88.0, 98.0, wp.y));
         outerSeaCol = mix(outerSeaCol, reefTerrace, southFishingReef * 0.72);
         outerSeaCol += pow(vec3(0.28, 0.92, 1.0), vec3(2.2)) * causticNet * 0.42;
         seabedCol = mix(seabedCol, outerSeaCol, outsideDomeMask);
       } else {
         seabedCol += pow(vec3(0.75, 0.96, 1.0), vec3(2.2)) * causticNet * 0.22;
       }

       vec4 diffuseColor = vec4( max(seabedCol, vec3(0.0)), opacity );`
    );
  };

  mat.customProgramCacheKey = () => 'aquaria_seabed_velvet_caustics_v26';
  return mat;
}

function createPastelAquaWaterMaterial(sharedUniforms) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#48CAE4'),
    roughness: 0.10,
    metalness: 0.0,
    clearcoat: 0.90,
    reflectivity: 0.75,
    transparent: true,
    opacity: 0.80
  });

  mat.userData.waterUniforms = sharedUniforms;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = sharedUniforms.uWaterTime;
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
       float radDome = length(uvW);
       if (radDome < 58.15) discard;
       float shoreWave = sin(uWaterTime * 1.3 + uvW.x * 0.35) * 0.25;
       float shoreZ = 58.15 + shoreWave;
       if (uvW.y < shoreZ - 0.15) discard;
       float depthFactor = clamp((radDome - 58.15) / 24.0, 0.0, 1.0);

       vec3 shallowAqua = pow(vec3(0.48, 0.92, 0.95), vec3(2.2));
       vec3 midAqua = pow(vec3(0.28, 0.79, 0.89), vec3(2.2));
       vec3 deepBlue = pow(vec3(0.05, 0.52, 0.78), vec3(2.2));
       vec3 waterCol = mix(shallowAqua, midAqua, smoothstep(0.0, 0.36, depthFactor));
       waterCol = mix(waterCol, deepBlue, smoothstep(0.36, 1.0, depthFactor));

       float c1 = wNoise(uvW * 0.55 + vec2(uWaterTime * 0.22, -uWaterTime * 0.18));
       float c2 = wNoise(uvW * 0.95 - vec2(uWaterTime * 0.19, uWaterTime * 0.24));
       float shimmer = smoothstep(0.66, 0.92, (c1 + c2) * 0.5);
       waterCol += pow(vec3(0.88, 0.99, 1.0), vec3(2.2)) * shimmer * 0.30;

       float shoreFoam = 1.0 - smoothstep(0.0, 0.95, uvW.y - shoreZ);
       waterCol = mix(waterCol, pow(vec3(0.97, 0.99, 1.0), vec3(2.2)), shoreFoam * 0.52);

       float edgeFade = smoothstep(shoreZ - 0.12, shoreZ + 0.65, uvW.y);
       float alphaShore = mix(0.48, 0.88, smoothstep(0.0, 0.34, depthFactor)) * edgeFade;
       vec4 diffuseColor = vec4( waterCol, alphaShore );`
    );
  };

  mat.customProgramCacheKey = () => 'aquaria_current_ripples_v9';
  return mat;
}

// ==================== 해초 수풀 · 말미잘 화분 · 산호 그루터기 · 오버행잉 산호 터프 입술(Overhanging Coral Turf Lip) ====================
export function buildRoundBushClumpMesh(scale = 1.0) {
  const g = new THREE.Group();
  addContactShadow(g, 1.7 * scale, 1.6 * scale, 0.02);
  const bushBase = toonMat('#28857A', 0.80);
  const bushMid = toonMat('#38A395', 0.76);
  const bushTop = toonMat('#64DFDF', 0.70);
  const coralDot = toonMat('#FF9F9B', 0.62);

  addPart(g, sphereGeo, bushBase, 0, 0.28 * scale, 0, 0, 0, 0, 1.25 * scale, 0.68 * scale, 1.15 * scale);
  addPart(g, sphereGeo, bushMid, -0.28 * scale, 0.34 * scale, 0.12 * scale, 0, 0, 0, 0.82 * scale, 0.62 * scale, 0.80 * scale);
  addPart(g, sphereGeo, bushMid, 0.28 * scale, 0.32 * scale, -0.08 * scale, 0, 0, 0, 0.85 * scale, 0.60 * scale, 0.82 * scale);
  addPart(g, sphereGeo, bushTop, 0.02 * scale, 0.48 * scale, 0.04 * scale, 0, 0, 0, 0.86 * scale, 0.56 * scale, 0.82 * scale);
  addPart(g, sphereGeo, coralDot, 0.20 * scale, 0.56 * scale, 0.16 * scale, 0, 0, 0, 0.24 * scale, 0.20 * scale, 0.24 * scale);
  return g;
}

export function buildBroadleafPlanterMesh(scale = 1.0) {
  const g = new THREE.Group();
  addContactShadow(g, 1.3 * scale, 1.3 * scale, 0.02);
  const glbFlower = instantiateGLB('item_sea_flower', 1.35 * scale);
  if (glbFlower) {
    g.add(glbFlower.wrapper);
    return g;
  }
  const potMat = toonMat('#F7F5EE', 0.58);
  const coralMat = toonMat('#FF8FA3', 0.62);
  const tealMat = toonMat('#48CAE4', 0.58);
  addPart(g, cylGeo, potMat, 0, 0.24 * scale, 0, 0, 0, 0, 0.56 * scale, 0.48 * scale, 0.56 * scale);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    addPart(g, sphereGeo, i % 2 === 0 ? coralMat : tealMat, Math.cos(a) * 0.20 * scale, 0.68 * scale, Math.sin(a) * 0.20 * scale, 0, a, 0, 0.32 * scale, 0.22 * scale, 0.42 * scale);
  }
  return g;
}

export function buildTreeStumpStoolMesh(scale = 1.0) {
  const g = new THREE.Group();
  addContactShadow(g, 1.3 * scale, 1.3 * scale, 0.02);
  const coralBark = toonMat('#C99A88', 0.78);
  const pearlTop = toonMat('#F7F5EE', 0.52);
  addPart(g, cylGeo, coralBark, 0, 0.24 * scale, 0, 0, 0, 0, 0.68 * scale, 0.48 * scale, 0.68 * scale);
  addPart(g, cylGeo, pearlTop, 0, 0.485 * scale, 0, 0, 0, 0, 0.62 * scale, 0.05 * scale, 0.62 * scale);
  return g;
}

// 절벽 맨 위 테두리에 도톰하고 둥글게 부풀어 오른 청록 해초·산호 입술(Overhanging Coral Turf Lip)!
function buildOverhangingCoralTurfLipMesh(width = 3.2) {
  const g = new THREE.Group();
  const lipMain = toonMat('#38A395', 0.76);
  const lipHi = toonMat('#5CE1E6', 0.70);
  const coralAccent = toonMat('#FF9F9B', 0.66);

  addPart(g, cylGeo, lipMain, 0, -0.02, 0.16, 0, 0, Math.PI / 2, 0.52, width * 1.04, 0.64);
  for (const ox of [-width * 0.32, 0, width * 0.32]) {
    addPart(g, sphereGeo, lipHi, ox, 0.16, 0.18, 0, 0, 0, width * 0.46, 0.38, 0.76);
  }
  addPart(g, sphereGeo, coralAccent, width * 0.22, 0.24, 0.24, 0, 0, 0, 0.36, 0.26, 0.34);
  return g;
}

export function applyUniqueEditionMutation(rootGroup, editionId) {
  if (!rootGroup || !editionId) return rootGroup;

  if (editionId === 'crystal_palace_2f') {
    const palaceMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ADE8F4'),
      emissive: new THREE.Color('#00B4D8'),
      emissiveIntensity: 0.22,
      roughness: 0.10,
      metalness: 0.12,
      transmission: 0.72,
      ior: 1.45,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.94
    });
    rootGroup.traverse((n) => {
      if (n.isMesh) n.material = palaceMat;
    });
    // 2층 유리 돔 아틀리에 상부 크라운 추가!
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(2.45, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.58),
      palaceMat
    );
    dome.position.set(0, 4.2, 0);
    rootGroup.add(dome);
    const goldRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.42, 0.10, 12, 42),
      new THREE.MeshStandardMaterial({ color: '#F4D35E', roughness: 0.24, metalness: 0.75 })
    );
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.set(0, 4.15, 0);
    rootGroup.add(goldRing);
  } else if (editionId === 'crystal_prism') {
    const crystalRoofMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#90E0EF'),
      roughness: 0.12,
      metalness: 0.05,
      transmission: 0.80,
      ior: 1.45,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.92
    });
    rootGroup.traverse((n) => {
      if (n.isMesh) n.material = crystalRoofMat;
    });
  } else if (editionId === 'moon_starsea') {
    const moonMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#C4B5FD'),
      roughness: 0.22,
      metalness: 0.10,
      clearcoat: 0.9,
      iridescence: 0.85
    });
    rootGroup.traverse((n) => {
      if (n.isMesh) n.material = moonMat;
    });
  } else if (editionId === 'golden_atelier') {
    const goldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F4D35E'),
      roughness: 0.32,
      metalness: 0.48
    });
    rootGroup.traverse((n) => {
      if (n.isMesh) n.material = goldMat;
    });
  }
  return rootGroup;
}

// ==================== STEP 1.1 (v28): 거대 반구형 크리스탈 유리 수족관 테라리움 돔 (Hexagonal Glass Refraction Shader + 골든 산호 금속 프레임 + 상단 에어벤트 & 갓레이) ====================
export function buildOxygenBarrierAndPortals(oxygenUnlocked = false, showPortals = true) {
  const g = new THREE.Group();
  const R = CRYSTAL_DOME_RADIUS;

  // 1) 황금·코랄 금속 수족관 하단 기단 테두리 링 (Aquarium Golden-Coral Base Foundation Rim)
  const goldRimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FFB703'),
    emissive: new THREE.Color('#FB8500'),
    emissiveIntensity: 0.24,
    roughness: 0.24,
    metalness: 0.72
  });
  const coralAccentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FF4D6D'),
    emissive: new THREE.Color('#FF758F'),
    emissiveIntensity: 0.28,
    roughness: 0.28,
    metalness: 0.45
  });

  // 서쪽 온실 연결 통로(angle = Math.PI 부근 ±0.10rad) 구간은 바닥 황금 기단 턱이 막지 않도록 열림 아크(2*PI - 0.20)로 생성!
  const baseRimTorus = new THREE.Mesh(new THREE.TorusGeometry(R, 0.52, 16, 128, Math.PI * 2 - 0.20), goldRimMat);
  baseRimTorus.rotation.x = Math.PI / 2;
  baseRimTorus.rotation.z = -Math.PI + 0.10;
  baseRimTorus.position.y = 0.28;
  g.add(baseRimTorus);

  const barrierRing = new THREE.Mesh(
    new THREE.RingGeometry(R - 0.85, R + 0.85, 128),
    new THREE.MeshBasicMaterial({
      color: oxygenUnlocked ? '#16C79A' : '#38BDF8',
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  barrierRing.rotation.x = -Math.PI / 2;
  barrierRing.position.y = 0.08;
  g.add(barrierRing);

  // 2) 10개의 웅장한 골든·코랄 아치형 수족관 금속 리브 프레임 (+0.5칸 회전 오프셋으로 서쪽 x=-58, z=0 온실 출입문 정중앙 간섭 100% 제거!)
  for (let i = 0; i < 10; i++) {
    const yaw = ((i + 0.5) / 10) * Math.PI * 2;
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(R, 0.24, 10, 64, Math.PI),
      i % 2 === 0 ? goldRimMat : coralAccentMat
    );
    arch.rotation.y = yaw;
    g.add(arch);
  }

  // 천장 꼭대기 황금 공기방울 배출구(Top Crown Air-Bubble Vent Ring)
  const crownVentGrp = new THREE.Group();
  crownVentGrp.position.set(0, R - 0.6, 0);
  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.46, 14, 48), goldRimMat);
  crownRing.rotation.x = Math.PI / 2;
  crownVentGrp.add(crownRing);
  const crownInnerRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.30, 12, 36), coralAccentMat);
  crownInnerRing.rotation.x = Math.PI / 2;
  crownVentGrp.add(crownInnerRing);
  g.add(crownVentGrp);

  // 천장 수면에서 돔 내부로 영롱하게 쏟아지는 입체 햇살 빛기둥 (Volumetric Sunbeam God-Rays)
  const godRayMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#72EFDD'),
    transparent: true,
    opacity: 0.075,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  for (let r = 0; r < 5; r++) {
    const ang = (r / 5) * Math.PI * 2 + 0.35;
    const beam = new THREE.Mesh(new THREE.ConeGeometry(7.5 + (r % 2) * 2.5, R * 0.92, 20, 1, true), godRayMat);
    beam.position.set(Math.cos(ang) * 11.0, R * 0.48, Math.sin(ang) * 11.0);
    beam.rotation.z = Math.cos(ang) * 0.16;
    beam.rotation.x = -Math.sin(ang) * 0.16;
    g.add(beam);
  }

  // 3) 육각형 강화 크리스탈 유리 반사 & 프레넬 굴절 하이라이트 돔 셰이더 (Hexagonal Glass Refraction Shader)
  const domeUniforms = {
    uTime: { value: 0 }
  };
  const hexGlassMat = new THREE.ShaderMaterial({
    uniforms: domeUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNorm = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;

      // 절차적 육각형 허니컴 강화유리 이음새 그리드
      float hexEdgeDist(vec2 p) {
        p *= vec2(1.0, 1.73205);
        vec2 a = mod(p, vec2(1.0, 1.73205)) - vec2(0.5, 0.866025);
        vec2 b = mod(p - vec2(0.5, 0.866025), vec2(1.0, 1.73205)) - vec2(0.5, 0.866025);
        vec2 g = dot(a, a) < dot(b, b) ? a : b;
        vec2 ab = abs(g);
        return 0.5 - max(ab.x, ab.x * 0.5 + ab.y * 0.866025);
      }

      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - clamp(abs(dot(normalize(vWorldNorm), viewDir)), 0.0, 1.0), 2.4);

        // 구면 좌표 기반 육각형 강화유리 패널 이음새
        float az = atan(vWorldPos.z, vWorldPos.x);
        float el = asin(clamp(vWorldPos.y / ${R.toFixed(1)}, 0.0, 1.0));
        vec2 hexUv = vec2(az * 5.8, el * 11.5);
        float edgeD = hexEdgeDist(hexUv);
        float hexLine = 1.0 - smoothstep(0.0, 0.042, edgeD);

        float shimmer = 0.5 + 0.5 * sin(uTime * 1.8 + vWorldPos.y * 0.22 + az * 4.0);
        vec3 glassTint = mix(vec3(0.18, 0.78, 1.0), vec3(0.55, 0.98, 0.92), shimmer);
        vec3 goldSeam  = vec3(1.0, 0.88, 0.48);

        vec3 col = mix(glassTint, goldSeam, hexLine * 0.55);
        float alpha = clamp(0.038 + fresnel * 0.24 + hexLine * 0.16 * (0.65 + 0.35 * shimmer), 0.02, 0.42);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const domeShell = new THREE.Mesh(
    new THREE.SphereGeometry(R, 56, 32, 0, Math.PI * 2, 0, Math.PI * 0.50),
    hexGlassMat
  );
  domeShell.position.y = -0.2;
  g.add(domeShell);

  // 상단 공기방울 배출구에서 보글보글 솟아오르는 진주 기포 스트림 18개
  const ventBubbles = [];
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: '#E0FBFC',
    emissive: '#72EFDD',
    emissiveIntensity: 0.35,
    roughness: 0.08,
    transparent: true,
    opacity: 0.76
  });
  for (let b = 0; b < 18; b++) {
    const bm = new THREE.Mesh(sphereGeo, bubbleMat);
    const s = 0.38 + (b % 4) * 0.18;
    bm.scale.setScalar(s);
    const ba = (b / 18) * Math.PI * 2;
    bm.position.set(Math.cos(ba) * 3.2, R - 2.0 + (b % 6) * 2.2, Math.sin(ba) * 3.2);
    g.add(bm);
    ventBubbles.push({ mesh: bm, ang: ba, phase: b * 0.65, rad: 1.8 + (b % 3) * 1.4 });
  }

  // 4) 북쪽 『🌪️ 수면 상승 물기둥 게이저』 & 남동쪽 『🕳️ 초심해 열수 해구』 (잠수 헬멧 해금 시 또는 원정 개방 시 노출)
  const geyserGrp = new THREE.Group();
  geyserGrp.position.set(0.0, 0.05, -44.0);
  geyserGrp.userData = { interactKind: 'geyser_portal' };
  geyserGrp.visible = showPortals;

  addPart(geyserGrp, torusGeo, toonMat('#FFE66D', 0.35, 0.35), 0, 0.18, 0, Math.PI / 2, 0, 0, 3.6, 3.6, 1.4);
  const columnMat = new THREE.MeshPhysicalMaterial({
    color: oxygenUnlocked ? '#72EFDD' : '#38BDF8',
    emissive: new THREE.Color(oxygenUnlocked ? '#16C79A' : '#0284C7'),
    emissiveIntensity: oxygenUnlocked ? 0.58 : 0.24,
    roughness: 0.08,
    transparent: true,
    opacity: oxygenUnlocked ? 0.74 : 0.42,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const waterColumn = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.05, 14.5, 28, 1, true), columnMat);
  waterColumn.position.y = 7.2;
  geyserGrp.add(waterColumn);
  g.add(geyserGrp);

  const abyssGrp = new THREE.Group();
  abyssGrp.position.set(34.0, -0.05, 28.0);
  abyssGrp.userData = { interactKind: 'abyss_portal' };
  abyssGrp.visible = showPortals;

  addPart(abyssGrp, torusGeo, toonMat('#5A189A', 0.55), 0, 0.16, 0, Math.PI / 2, 0, 0, 4.0, 4.0, 1.8);
  const trenchVortex = new THREE.Mesh(
    new THREE.CircleGeometry(1.85, 36),
    new THREE.MeshBasicMaterial({
      color: oxygenUnlocked ? '#7209B7' : '#1E1B4B',
      transparent: true,
      opacity: 0.88
    })
  );
  trenchVortex.rotation.x = -Math.PI / 2;
  trenchVortex.position.y = 0.08;
  abyssGrp.add(trenchVortex);

  const ventGlow = new THREE.Mesh(
    new THREE.RingGeometry(1.2, 1.95, 36),
    new THREE.MeshBasicMaterial({ color: '#00F5D4', transparent: true, opacity: 0.68, side: THREE.DoubleSide, depthWrite: false })
  );
  ventGlow.rotation.x = -Math.PI / 2;
  ventGlow.position.y = 0.14;
  abyssGrp.add(ventGlow);
  g.add(abyssGrp);

  g.userData = {
    barrierRing,
    domeShell,
    domeUniforms,
    ventBubbles,
    waterColumn,
    geyserGrp,
    abyssGrp,
    ventGlow
  };
  return g;
}

// ==================== STEP 1.1 & STEP 2 (v28): 유리벽 너머 360° 파노라마 심해 생태계 (리얼 Meshy .glb 혹등고래 · 만타가오리 편대 · 96마리 열대어 군집 · 발광 해파리 · 산호초 숲!) ====================
export function buildUnderwaterSkyCreaturesRig() {
  const root = new THREE.Group();

  const spawnRealWhale = (scaleMult = 1.0, tintHex = null) => {
    const wg = new THREE.Group();
    const glbW = instantiateGLB('fish_whale_chibi', scaleMult) || instantiateGLB('fish', scaleMult * 6.5);
    if (glbW) {
      if (tintHex) {
        glbW.rawClone.traverse((n) => {
          if (!n.isMesh) return;
          const mats = Array.isArray(n.material) ? n.material : [n.material];
          mats.forEach((m) => {
            if (m?.userData?.aoUniforms) {
              m.userData.aoUniforms.uTintColA.value.set(tintHex);
              m.userData.aoUniforms.uTintColB.value.set('#FFF3B0');
              m.userData.aoUniforms.uTintMix.value = 0.72;
              m.userData.aoUniforms.uRimCol.value.set('#FFD166');
              m.userData.aoUniforms.uRimStrength.value = 0.65;
            }
          });
        });
      }
      wg.add(glbW.wrapper);
    }
    return wg;
  };

  // 1) 유리 돔 바깥과 천장 위를 유유히 유영하는 거대 혹등고래 2마리 + 황금 대왕고래 1마리 (100% 리얼 fish_whale_chibi.glb!)
  const cyanWhale = spawnRealWhale(1.35, null);
  cyanWhale.position.set(-68, 28, -42);
  root.add(cyanWhale);

  const skyOverWhale = spawnRealWhale(1.12, '#38BDF8');
  skyOverWhale.position.set(52, 46, 44);
  root.add(skyOverWhale);

  const goldenWhale = spawnRealWhale(1.68, '#FFD166');
  goldenWhale.position.set(0, 32, -64);
  goldenWhale.visible = false;
  root.add(goldenWhale);

  // 2) 비비드 만타가오리 7마리 편대 (100% 리얼 fish_manta_vivid.glb!)
  const mantas = [];
  for (let i = 0; i < 7; i++) {
    const mg = new THREE.Group();
    const glbM = instantiateGLB('fish_manta_vivid', 1.05 + (i % 3) * 0.22) || instantiateGLB('fish', 2.4);
    if (glbM) mg.add(glbM.wrapper);
    const rad = 66 + (i % 3) * 11;
    const h = 13 + (i % 4) * 6.5;
    const a = (i / 7) * Math.PI * 2;
    mg.position.set(Math.cos(a) * rad, h, Math.sin(a) * rad);
    root.add(mg);
    mantas.push({ mesh: mg, phase: a, radius: rad, height: h, speed: 0.11 + (i % 3) * 0.025 });
  }

  // 3) 수백 마리 느낌의 알록달록 열대어 대군집 (fish_clown_tropical.glb 리얼 지오메트리 추출 InstancedMesh 96마리 — Draw Call 1회로 60FPS 고정!)
  let tropicalSchoolInstanced = null;
  const tropicalFishMeta = [];
  const sampleFish = instantiateGLB('fish_clown_tropical', 1.0) || instantiateGLB('fish', 1.0);
  if (sampleFish) {
    let foundGeo = null;
    let foundMat = null;
    sampleFish.rawClone.traverse((n) => {
      if (!foundGeo && n.isMesh && n.geometry) {
        foundGeo = n.geometry.clone();
        n.updateMatrixWorld(true);
        foundGeo.applyMatrix4(n.matrixWorld);
        foundMat = Array.isArray(n.material) ? n.material[0].clone() : n.material.clone();
      }
    });
    if (foundGeo && foundMat) {
      const FISH_CNT = 96;
      tropicalSchoolInstanced = new THREE.InstancedMesh(foundGeo, foundMat, FISH_CNT);
      tropicalSchoolInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      tropicalSchoolInstanced.frustumCulled = false;
      const dummy = new THREE.Object3D();
      for (let i = 0; i < FISH_CNT; i++) {
        const schoolIdx = i % 6;
        const baseAng = (schoolIdx / 6) * Math.PI * 2 + (i * 0.045);
        const rad = 63.5 + (schoolIdx % 3) * 8.5 + (i % 4) * 1.6;
        const y = 4.5 + (schoolIdx % 3) * 7.5 + ((i % 5) - 2) * 1.1;
        const sc = 0.85 + (i % 4) * 0.22;
        dummy.position.set(Math.cos(baseAng) * rad, y, Math.sin(baseAng) * rad);
        dummy.rotation.set(0, -baseAng, 0);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        tropicalSchoolInstanced.setMatrixAt(i, dummy.matrix);
        tropicalFishMeta.push({
          baseAng,
          rad,
          baseY: y,
          scale: sc,
          speed: 0.16 + (schoolIdx % 3) * 0.04,
          wobblePhase: i * 0.73
        });
      }
      root.add(tropicalSchoolInstanced);
    }
  }

  // 4) 발광 해파리 10마리 (리얼 hat_jellyfish.glb 활용!)
  const jellies = [];
  for (let j = 0; j < 10; j++) {
    const jg = new THREE.Group();
    const glbJ = instantiateGLB('hat_jellyfish', 2.4 + (j % 3) * 0.45);
    if (glbJ) {
      jg.add(glbJ.wrapper);
    }
    const a = (j / 10) * Math.PI * 2 + 0.2;
    const rad = 64 + (j % 2) * 9;
    jg.position.set(Math.cos(a) * rad, 9 + (j % 4) * 5.2, Math.sin(a) * rad);
    root.add(jg);
    jellies.push({ mesh: jg, baseY: jg.position.y, phase: j * 0.9, ang: a, rad });
  }

  // 5) 유리벽 바깥 심해 해저 산호초 숲 실루엣 12곳 (리얼 coral_world_tree.glb & tree_fruit_jelly_coral.glb!)
  for (let c = 0; c < 12; c++) {
    const ca = (c / 12) * Math.PI * 2 + 0.18;
    // 남쪽 낚시 산호초 출항로(ca ≈ Math.PI/2)는 시야가 탁 트이게 비워둠
    if (Math.abs(Math.sin(ca) - 1.0) < 0.12 && Math.abs(Math.cos(ca)) < 0.35) continue;
    const cr = 70 + (c % 3) * 10;
    const reef = instantiateGLB(c % 2 === 0 ? 'coral_world_tree' : 'kelp_tree', 0.95 + (c % 3) * 0.25);
    if (reef) {
      reef.wrapper.position.set(Math.cos(ca) * cr, -1.6, Math.sin(ca) * cr);
      reef.wrapper.rotation.y = ca * 2.1;
      root.add(reef.wrapper);
    }
  }

  root.userData = {
    cyanWhale,
    skyOverWhale,
    goldenWhale,
    mantas,
    jellies,
    tropicalSchoolInstanced,
    tropicalFishMeta
  };
  return root;
}

// ==================== 메인 심해 왕국 '아쿠아리아' 지형 빌더 ====================
export function buildPlanetTerrainMesh(terrainGrid, includeAccents = true) {
  const root = new THREE.Group();
  const floorMeshes = [];
  const waterfallMeshes = [];
  const waveMeshes = [];
  const staticColliders = [];

  const sharedUniforms = { uWaterTime: { value: 0 }, uOchreRatio: { value: 1.0 } };

  // STEP 5: 5배 대확장 광활한 6대 바이옴 해저 평원 (420m × 420m, 반경 210m)
  const worldSpan = 420.0;
  const groundGeo = new THREE.PlaneGeometry(worldSpan, worldSpan, 152, 152);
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

  const seabedMat = createSeabedCausticsVelvetMaterial(sharedUniforms);
  const seamlessGround = new THREE.Mesh(groundGeo, seabedMat);
  seamlessGround.receiveShadow = true;
  seamlessGround.userData = { isSeamlessGround: true };
  root.add(seamlessGround);
  floorMeshes.push(seamlessGround);

  const outerSand = new THREE.Mesh(
    new THREE.RingGeometry(204, 480, 64),
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#2B7A78'), roughness: 0.88 })
  );
  outerSand.rotation.x = -Math.PI / 2;
  outerSand.position.y = -2.25;
  root.add(outerSand);

  const aquaWaterMat = createPastelAquaWaterMaterial(sharedUniforms);
  const seaPlane = new THREE.Mesh(new THREE.PlaneGeometry(620, 300, 32, 32), aquaWaterMat);
  seaPlane.rotation.x = -Math.PI / 2;
  seaPlane.position.set(0, -0.24, 186.0);
  seaPlane.receiveShadow = true;
  seaPlane.userData = { isWater: true, interactKind: 'seawater_scoop' };
  root.add(seaPlane);

  // STEP 3: 분홍·청록 동그라미 도배 벽면 100% 폐기 -> 부드러운 자연 사암/진주 절벽 머티리얼!
  const hillTurfMat = new THREE.MeshStandardMaterial({ color: '#8ED6C5', roughness: 0.80 });
  const snowHillTopMat = new THREE.MeshStandardMaterial({ color: '#F0F7FF', roughness: 0.68 });
  const naturalSandstoneMat = new THREE.MeshStandardMaterial({ color: '#D9C3A3', roughness: 0.86, metalness: 0.02 });
  const warmCliffBandMat = new THREE.MeshStandardMaterial({ color: '#C4A882', roughness: 0.88, metalness: 0.02 });
  const stoneDecalMat = new THREE.MeshStandardMaterial({ map: getPastelCobbleTexture(1), roughness: 0.80 });
  const dirtDecalMat = new THREE.MeshStandardMaterial({ map: getDirtTrailTexture(1), roughness: 0.86 });
  const deckDecalMat = new THREE.MeshStandardMaterial({ map: getWoodPlankTexture('#B89674', '#7C5D41', 1, 1), roughness: 0.72 });

  const streamWaterMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#48CAE4'),
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.84
  });

  const waterfallMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#90F1EF'),
    emissive: new THREE.Color('#48CAE4'),
    emissiveIntensity: 0.24,
    roughness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.86
  });

  const tileBaseH = 3.2;

  for (let gz = 0; gz < GRID_N; gz++) {
    for (let gx = 0; gx < GRID_N; gx++) {
      const cell = terrainGrid[gz]?.[gx] || { h: 0, water: false, waterfall: false, decal: null };
      const wp = gridToWorld(gx, gz);
      const shoreZ = getOrganicShorelineZ(wp.x);

      // 북쪽 물기둥 게이저 통로(gx 11~12, gz 0~4)는 평탄하게 개방!
      if ((gx === 11 || gx === 12) && gz <= 4) {
        continue;
      }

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

      if (cell.water) {
        const bed = new THREE.Mesh(cylGeo, new THREE.MeshStandardMaterial({ color: '#EED492', roughness: 0.88 }));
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

      if (cell.h >= 1) {
        // STEP 3: 분홍·청록 동그라미 도배 절벽 100% 삭제 -> 부드럽게 조각된 유기적 사암 테라스 언덕 + 상단 베벨 캡!
        const totalH = tileBaseH + cell.h * ELEV_STEP;
        const isSnowZone = wp.x < -8 && wp.z < -12;
        const topCapMat = isSnowZone ? snowHillTopMat : hillTurfMat;
        const glbCliff = instantiateGLB('terrain_layered_plateau', 1.0);
        if (glbCliff) {
          glbCliff.wrapper.position.set(wp.x, elev - totalH * 0.45, wp.z);
          root.add(glbCliff.wrapper);
          floorMeshes.push(glbCliff.wrapper);
        } else {
          const cliffGrp = new THREE.Group();
          cliffGrp.position.set(wp.x, elev, wp.z);
          cliffGrp.userData = { gx, gz, elev };

          // 둥글고 완만하게 좁아지는 자연 사암 기단 (동그라미 무늬 0%!)
          const rockBody = new THREE.Mesh(
            new THREE.CylinderGeometry(TILE_SIZE * 0.62, TILE_SIZE * 0.74, totalH, 10),
            (gx + gz) % 2 === 0 ? naturalSandstoneMat : warmCliffBandMat
          );
          rockBody.position.y = -totalH * 0.5;
          rockBody.rotation.y = ((gx * 7 + gz * 13) % 10) * 0.31;
          rockBody.castShadow = true;
          rockBody.receiveShadow = true;
          cliffGrp.add(rockBody);

          // 상단 부드러운 둥근 이끼/진주눈 베벨 오버행 캡
          const topCap = new THREE.Mesh(
            new THREE.CylinderGeometry(TILE_SIZE * 0.64, TILE_SIZE * 0.66, 0.32, 10),
            topCapMat
          );
          topCap.position.y = -0.14;
          topCap.receiveShadow = true;
          cliffGrp.add(topCap);

          root.add(cliffGrp);
          floorMeshes.push(cliffGrp);
        }
      }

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

      // 우측 공중에 떠 있던 반투명 하얀 네모 폭포 아티팩트 제거 -> 자연스러운 둥근 물줄기 기둥으로 대체
      if (cell.waterfall && cell.h >= 1) {
        const dropH = cell.h * ELEV_STEP + 0.25;
        const wfGrp = new THREE.Group();
        wfGrp.position.set(wp.x, elev - dropH * 0.5, wp.z + TILE_SIZE * 0.56);
        const stream = new THREE.Mesh(cylGeo, waterfallMat);
        stream.scale.set(0.65, dropH, 0.35);
        wfGrp.add(stream);
        waterfallMeshes.push(stream);
        root.add(wfGrp);
      }
    }
  }

  const cozyAccents = [
    { kind: 'bush', x: -11.8, z: -9.2, s: 1.05 },
    { kind: 'bush', x: 10.6, z: -10.8, s: 0.95 },
    { kind: 'bush', x: -14.2, z: 3.4, s: 0.92 },
    { kind: 'bush', x: 13.6, z: 4.8, s: 1.00 },
    { kind: 'planter', x: -5.4, z: -10.2, s: 1.05 },
    { kind: 'planter', x: 5.4, z: -10.0, s: 1.05 },
    { kind: 'stump', x: 8.4, z: -1.8, s: 1.02 },
    { kind: 'stump', x: -3.6, z: 6.4, s: 0.94 }
  ];

  for (const ac of (includeAccents ? cozyAccents : [])) {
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
    waterUniforms: sharedUniforms,
    staticColliders,
    buildingMeshes: []
  };
}

// ==================== STEP 1.3: 원정지 긴급 호흡 거점 『💧 산소 간헐천 (Air Geyser)』 빌더 ====================
export function buildOxygenAirGeyserMesh(id = 'air_geyser_0') {
  const g = new THREE.Group();
  g.userData = { interactKind: 'air_geyser', geyserId: id };

  addPart(g, torusGeo, toonMat('#F7F5EE', 0.42, 0.15), 0, 0.10, 0, Math.PI / 2, 0, 0, 1.85, 1.85, 0.85);
  const coreRing = new THREE.Mesh(
    new THREE.RingGeometry(0.38, 0.82, 28),
    new THREE.MeshBasicMaterial({ color: '#00F5D4', transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  coreRing.rotation.x = -Math.PI / 2;
  coreRing.position.y = 0.08;
  g.add(coreRing);

  const plume = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.25, 3.2, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: '#90F1EF', transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })
  );
  plume.position.y = 1.65;
  g.add(plume);
  g.userData.plume = plume;
  return g;
}

// ==================== STEP 1.2: 🏝️ 원정지 1 — 수면 위 『햇살 부유섬 (Sky-Surface Island)』 지형 빌더 ====================
export function buildSkySurfaceIslandZoneMesh() {
  const root = new THREE.Group();
  const staticColliders = [];
  const airGeysers = [];

  // 따사로운 에메랄드 바다 수면
  const seaMat = new THREE.MeshPhysicalMaterial({
    color: '#48CAE4',
    roughness: 0.12,
    clearcoat: 0.95,
    transparent: true,
    opacity: 0.88
  });
  const ocean = new THREE.Mesh(new THREE.CircleGeometry(180, 64), seaMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.85;
  root.add(ocean);

  // 하얀 모래사장 베이스 + 따사로운 초록 부유섬 언덕
  const sandIsland = new THREE.Mesh(
    new THREE.CylinderGeometry(23.5, 26.0, 1.4, 56),
    new THREE.MeshStandardMaterial({ color: '#FFF6DC', roughness: 0.82 })
  );
  sandIsland.position.y = -0.62;
  sandIsland.receiveShadow = true;
  root.add(sandIsland);

  const grassTop = new THREE.Mesh(
    new THREE.CylinderGeometry(18.2, 20.4, 0.45, 56),
    new THREE.MeshStandardMaterial({ color: '#74C655', roughness: 0.80 })
  );
  grassTop.position.y = -0.18;
  grassTop.receiveShadow = true;
  root.add(grassTop);

  // 고대 아틀란티스 대리석 유적 기둥 6개
  const marbleMat = toonMat('#F7F5EE', 0.45, 0.08);
  const goldCapMat = toonMat('#F4D35E', 0.28, 0.55);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const rx = Math.cos(a) * 12.8;
    const rz = Math.sin(a) * 12.8 - 2.0;
    const h = i % 2 === 0 ? 4.2 : 2.9;
    addPart(root, cylGeo, marbleMat, rx, h * 0.5, rz, 0, 0, 0, 0.92, h, 0.92);
    addPart(root, boxGeo, goldCapMat, rx, h + 0.12, rz, 0, a, 0, 1.18, 0.22, 1.18);
    staticColliders.push({ x: rx, z: rz, r: 0.65 });
  }

  // 부유섬 햇살 나무 5그루
  const palmPositions = [[-9.5, -6.5], [9.8, -6.2], [-12.5, 4.5], [12.2, 5.2], [0, -11.5]];
  for (const [px, pz] of palmPositions) {
    const tr = buildLushGiantTreeMesh(`sky_tr_${px}`, 'sunlit_gold');
    tr.position.set(px, 0, pz);
    root.add(tr);
    staticColliders.push({ x: px, z: pz, r: 0.75 });
  }

  // 부유섬 산소 간헐천 2곳
  for (const [idx, [gx, gz]] of [[-4.2, 2.2], [4.6, -4.2]].entries()) {
    const ag = buildOxygenAirGeyserMesh(`sky_air_${idx}`);
    ag.position.set(gx, 0.05, gz);
    root.add(ag);
    airGeysers.push({ mesh: ag, x: gx, z: gz });
  }

  // 아쿠아리아 복귀용 수면 하강 물기둥 포털 (x: 0, z: 13.8)
  const retPortal = new THREE.Group();
  retPortal.position.set(0, 0.05, 13.8);
  retPortal.userData = { interactKind: 'return_aquaria' };
  addPart(retPortal, torusGeo, goldCapMat, 0, 0.16, 0, Math.PI / 2, 0, 0, 3.4, 3.4, 1.4);
  const geyserPool = new THREE.Mesh(
    new THREE.CircleGeometry(1.55, 32),
    new THREE.MeshBasicMaterial({ color: '#48CAE4', transparent: true, opacity: 0.86 })
  );
  geyserPool.rotation.x = -Math.PI / 2;
  geyserPool.position.y = 0.10;
  retPortal.add(geyserPool);
  root.add(retPortal);

  return { root, staticColliders, retPortal, airGeysers };
}

// ==================== STEP 1.2: 🌋 원정지 2 — 초심해 『심연의 열수 해구 (Abyssal Trench)』 지형 빌더 ====================
export function buildAbyssalTrenchZoneMesh() {
  const root = new THREE.Group();
  const staticColliders = [];
  const airGeysers = [];

  // 신비로운 다크 인디고·바이올렛 초심해 암반 바닥
  const trenchFloor = new THREE.Mesh(
    new THREE.CircleGeometry(28.0, 64),
    new THREE.MeshStandardMaterial({ color: '#161B33', roughness: 0.86, metalness: 0.12 })
  );
  trenchFloor.rotation.x = -Math.PI / 2;
  trenchFloor.receiveShadow = true;
  root.add(trenchFloor);

  // 뜨거운 열수 기포와 마그마 빛이 솟아오르는 열수 분출구(Hydrothermal Vents) 5기!
  const ventRockMat = toonMat('#2B2D42', 0.85);
  const magmaMat = new THREE.MeshBasicMaterial({ color: '#FF595E' });
  const cyanBioMat = new THREE.MeshBasicMaterial({ color: '#00F5D4', transparent: true, opacity: 0.72, side: THREE.DoubleSide });

  const ventCoords = [[-9.2, -5.5], [9.6, -4.8], [-10.8, 6.4], [10.4, 6.8], [0.0, 9.8]];
  for (const [vx, vz] of ventCoords) {
    addPart(root, coneGeo, ventRockMat, vx, 1.1, vz, 0, 0, 0, 2.2, 2.2, 2.2);
    const crater = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), magmaMat);
    crater.rotation.x = -Math.PI / 2;
    crater.position.set(vx, 2.18, vz);
    root.add(crater);

    const ring = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.45, 28), cyanBioMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(vx, 0.08, vz);
    root.add(ring);
    staticColliders.push({ x: vx, z: vz, r: 1.05 });
  }

  // 초심해 생존용 산소 간헐천 2곳
  for (const [idx, [gx, gz]] of [[-4.4, 1.8], [4.6, -2.2]].entries()) {
    const ag = buildOxygenAirGeyserMesh(`abyss_air_${idx}`);
    ag.position.set(gx, 0.04, gz);
    root.add(ag);
    airGeysers.push({ mesh: ag, x: gx, z: gz });
  }

  // 아쿠아리아 복귀용 상승 해류 포털 (x: 0, z: -14.2)
  const retPortal = new THREE.Group();
  retPortal.position.set(0, 0.05, -14.2);
  retPortal.userData = { interactKind: 'return_aquaria' };
  addPart(retPortal, torusGeo, toonMat('#48CAE4', 0.35, 0.3), 0, 0.16, 0, Math.PI / 2, 0, 0, 3.4, 3.4, 1.4);
  const upStream = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.0, 10.0, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: '#00F5D4', transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false })
  );
  upStream.position.y = 5.0;
  retPortal.add(upStream);
  root.add(retPortal);

  return { root, staticColliders, retPortal, airGeysers };
}

function buildTimberBridgeMesh(span = 3.0) {
  const g = new THREE.Group();
  const woodMain = toonMat('#D4A373', 0.65);
  const pearlPost = toonMat('#F7F5EE', 0.55);
  for (let i = -3; i <= 3; i++) {
    const archY = Math.cos((i / 3.5) * 1.1) * 0.14;
    addPart(g, boxGeo, woodMain, 0, archY, i * (span / 7.2), 0, 0, 0, span * 0.82, 0.09, span / 8.2);
  }
  for (const side of [-1, 1]) {
    const rx = side * (span * 0.38);
    addPart(g, cylGeo, pearlPost, rx, 0.34, -span * 0.36, 0, 0, 0, 0.11, 0.56, 0.11);
    addPart(g, cylGeo, pearlPost, rx, 0.42, 0, 0, 0, 0, 0.11, 0.58, 0.11);
    addPart(g, cylGeo, pearlPost, rx, 0.34, span * 0.36, 0, 0, 0, 0.11, 0.56, 0.11);
    addPart(g, boxGeo, woodMain, rx, 0.62, 0, 0, 0, 0, 0.08, 0.08, span * 0.86);
  }
  return g;
}

// ==================== 정제·연금술 설비 & 포포 심해 마켓 건물(sea_shop.glb) ====================
export function buildRefineryStationMesh(stationCfg) {
  const g = new THREE.Group();
  g.userData = {
    interactKind: `station_${stationCfg.id}`,
    stationId: stationCfg.id,
    supportsRimHighlight: true
  };
  addContactShadow(g, 2.8, 2.8, 0.02);
  addPart(g, cylGeo, toonMat('#F7F5EE', 0.65), 0, 0.06, 0, 0, 0, 0, 2.25, 0.12, 2.25);

  const glbSt = instantiateGLB(stationCfg.glbKey, 1.0) || instantiateGLB(stationCfg.fallbackGlbKey || 'station_workbench', 1.0);
  if (glbSt) {
    glbSt.wrapper.position.y = 0.12;
    g.add(glbSt.wrapper);
    g.userData.stationBody = glbSt.wrapper;
  } else {
    addPart(g, cylGeo, toonMat(stationCfg.accentHex || '#48CAE4', 0.35), 0, 0.58, 0, 0, 0, 0, 1.15, 0.96, 1.15);
    addPart(g, sphereGeo, toonMat('#FFFDF8', 0.25), 0, 1.12, 0, 0, 0, 0, 0.65, 0.45, 0.65);
  }
  return g;
}

export function buildSeaShopMesh() {
  const g = new THREE.Group();
  g.userData = {
    interactKind: 'sea_shop',
    supportsRimHighlight: true
  };
  addContactShadow(g, 6.2, 5.8, 0.025);

  const glbShop = instantiateGLB('bldg_kawaii_shop', 1.0) || instantiateGLB('sea_shop', 1.0) || instantiateGLB('house', 0.82);
  if (glbShop) {
    g.add(glbShop.wrapper);
  }
  return g;
}

// ==================== STEP 2.3: 심해 3D NPC 4종 (코코 · 포포 · 토토 · 루루) ====================
export function buildAbyssalNPCMesh(npcCfg) {
  const g = new THREE.Group();
  g.userData = {
    interactKind: npcCfg.isMerchant ? 'sea_shop' : `npc_${npcCfg.id}`,
    npcId: npcCfg.id
  };
  addContactShadow(g, 1.4, 1.4, 0.02);

  const glbNpc = instantiateGLB(npcCfg.glbKey, 1.0) || instantiateGLB(npcCfg.fallbackGlbKey || 'coco', 0.95);
  if (glbNpc) {
    g.add(glbNpc.wrapper);
    g.userData.npcBody = glbNpc.wrapper;
  } else {
    const fallbackNpc = new THREE.Group();
    const col = npcCfg.isMerchant ? '#9C734B' : (npcCfg.id === 'lulu' ? '#FF8FA3' : '#48CAE4');
    addPart(fallbackNpc, sphereGeo, toonMat(col, 0.48), 0, 0.42, 0, 0, 0, 0, 0.56, 0.62, 0.56);
    addPart(fallbackNpc, sphereGeo, toonMat('#FFFDF8', 0.42), 0, 0.86, 0, 0, 0, 0, 0.46, 0.44, 0.46);
    g.add(fallbackNpc);
    g.userData.npcBody = fallbackNpc;
  }

  const pCnt = 8;
  const posArr = new Float32Array(pCnt * 3);
  for (let i = 0; i < pCnt; i++) {
    const a = (i / pCnt) * Math.PI * 2;
    posArr[i * 3] = Math.cos(a) * 0.55;
    posArr[i * 3 + 1] = 0.45 + (i % 3) * 0.28;
    posArr[i * 3 + 2] = Math.sin(a) * 0.55;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  const aura = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.18,
      map: getStardustGlowTexture(),
      color: npcCfg.isMerchant ? 0xF4D35E : 0x90F1EF,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  g.add(aura);
  g.userData.auraPoints = aura;
  return g;
}

export function buildCocoGuideMesh() {
  return buildAbyssalNPCMesh(ABYSSAL_NPCS[0]);
}

// ==================== STEP 4.2 & STEP 5.2: 주변 해초·말미잘 나무(화려함 3) + 소용돌이 심해 열매 + 점선 물결 원형 링 ====================
function applyPeacefulNaturalTreeTone(glbTreeInst, toneId = 'deep_green') {
  if (!glbTreeInst) return;
  const spec = toneId === 'sunlit_gold' ? NATURAL_TREE_TONES.sunlit_gold : NATURAL_TREE_TONES.deep_green;
  const mixAmt = toneId === 'sunlit_gold' ? 0.78 : 0.36;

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
      u.uRimStrength.value = 0.0; // 화려함 3 유지 (과한 발광 0%)
    });
  });
}

// STEP 2 & 3.2: 일반 배경 나무 크기 고정(높이 ~3.5m, 물주기로 절대 안 자람!) + 밑동 시꺼먼 바위 제거(밝은 모래 조약돌) + 열매 발광 림 글로우
export function buildShellNodeMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'shell_spot', nodeId: id };
  addContactShadow(g, 0.9, 0.9, 0.018);
  const glb = instantiateGLB('item_rainbow_shell', 1.28) || instantiateGLB('shell_house', 0.16);
  if (glb) {
    applyCollectibleRimGlow(glb.rawClone, '#FFE66D', '#FF758F');
    g.add(glb.wrapper);
  }
  return g;
}

export function buildSeaweedNodeMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'seaweed_spot', nodeId: id };
  addContactShadow(g, 0.9, 0.9, 0.018);
  const glb = instantiateGLB('worldtree_kawaii_s1', 0.56) || instantiateGLB('kelp_tree', 0.25);
  if (glb) {
    applyCollectibleRimGlow(glb.rawClone, '#72EFDD', '#2EC4B6');
    g.add(glb.wrapper);
  }
  return g;
}

export function buildLushGiantTreeMesh(treeId, variant = 'deep_green', customFruitType = null) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'tree_spot', treeId, variant, fixedBackgroundTree: true };

  if (variant === 'round_bush') return buildRoundBushClumpMesh(1.0);
  if (variant === 'monstera_pot') return buildBroadleafPlanterMesh(0.95);

  addContactShadow(g, 3.4, 3.2, 0.025);

  const hashNum = (String(treeId).split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)) || 0;
  const scaleVar = 0.94 + (hashNum % 4) * 0.04;

  // STEP 2.4 & STEP 3.1 (v43): 다품종 조경 나무(꽃나무·단풍나무·침엽수) 및 다층 비늘형 잎사귀 과일나무 베이스(tree_layered_canopy_base.glb)
  const isOrnamentalTree = ['yellow_blossom', 'golden_autumn', 'pine_cone'].includes(variant);
  const treeGlbKey = variant === 'yellow_blossom'
    ? 'tree_yellow_blossom'
    : variant === 'golden_autumn'
      ? 'tree_golden_autumn'
      : variant === 'pine_cone'
        ? 'tree_pine_cone_evergreen'
        : 'tree_layered_canopy_base';

  const fruitKind = customFruitType
    || (variant === 'sunlit_gold' || variant === 'mango'
      ? 'mango'
      : variant === 'peach'
        ? 'peach'
        : (hashNum % 3 === 0 ? 'mango' : (hashNum % 3 === 1 ? 'apple' : 'peach')));

  const fruitGlbKey = fruitKind === 'mango'
    ? 'fruit_golden_mango'
    : fruitKind === 'peach'
      ? 'fruit_coral_peach'
      : 'fruit_ruby_apple';
  g.userData.fruitKind = isOrnamentalTree ? null : fruitKind;

  // 1) 온전한 다층 과일나무 본체 그룹
  const treeBodyGroup = new THREE.Group();
  const glbTree = instantiateGLB(treeGlbKey, scaleVar)
    || instantiateGLB('tree_fruit_jelly_coral', scaleVar)
    || instantiateGLB('tree', scaleVar);
  if (glbTree) {
    treeBodyGroup.add(glbTree.wrapper);
  }

  // 뿌리 옆 연노랑/하얀 들꽃 수풀 장식 (1796700447688.jpeg 감성 고증!)
  const rootFlower = instantiateGLB('flower_white_daisy_patch', 0.56) || instantiateGLB('item_crystal_flower', 0.65);
  if (rootFlower) {
    rootFlower.wrapper.position.set(0.68, 0.0, 0.46);
    rootFlower.wrapper.rotation.y = (hashNum % 6) * 0.8;
    treeBodyGroup.add(rootFlower.wrapper);
  }

  g.add(treeBodyGroup);
  g.userData.treeBodyGroup = treeBodyGroup;

  // 2) 벌목(도끼) 시 나타나는 귀여운 그루터기 + 어린 새순 그룹 (85초 후 재성장!)
  const stumpGroup = new THREE.Group();
  stumpGroup.visible = false;
  const barkMat = toonMat('#9C6B4E', 0.72);
  const ringTopMat = toonMat('#F3D5A5', 0.55);
  addPart(stumpGroup, cylGeo, barkMat, 0, 0.24, 0, 0, 0, 0, 0.54, 0.48, 0.54);
  addPart(stumpGroup, cylGeo, ringTopMat, 0, 0.49, 0, 0, 0, 0, 0.48, 0.04, 0.48);
  const miniSprout = instantiateGLB('worldtree_kawaii_s1', 0.30);
  if (miniSprout) {
    miniSprout.wrapper.position.set(0.24, 0.44, 0.14);
    stumpGroup.add(miniSprout.wrapper);
  }
  g.add(stumpGroup);
  g.userData.stumpGroup = stumpGroup;

  // 밑동 주변 밝은 모래색 조약돌
  const pebbleMat = toonMat('#E9DAC1', 0.65);
  addPart(g, dodecaGeo, pebbleMat, -0.52, 0.09, 0.32, 0.4, 1.1, 0, 0.28, 0.18, 0.26);

  // 나무 바닥 점선 물결 원형 링
  const dottedRingGrp = new THREE.Group();
  const dotMat = new THREE.MeshBasicMaterial({ color: '#90F1EF', transparent: true, opacity: 0.68, side: THREE.DoubleSide, depthWrite: false });
  for (let d = 0; d < 16; d++) {
    const a = (d / 16) * Math.PI * 2;
    const seg = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.44, 8, 1, a, (Math.PI * 2) / 28), dotMat);
    seg.rotation.x = -Math.PI / 2;
    seg.position.y = 0.05;
    dottedRingGrp.add(seg);
  }
  dottedRingGrp.visible = false;
  g.add(dottedRingGrp);
  g.userData.dottedRippleRing = dottedRingGrp;

  // STEP 3.1 & 3.2: 수관 바깥 아랫단 소켓에 잎 앞으로 또렷하게 매달린 3D 과일(망고·사과·복숭아)!
  // 수확 즉시 100% 숨겨져 멀리서도 열매 열린 나무와 빈 잎사귀 나무가 한눈에 구별됨!
  const fruitMeshes = [];
  if (!isOrnamentalTree) {
    const fruitSockets = [
      { x: -0.96, y: 1.72, z: 0.92 },
      { x: 0.98, y: 1.78, z: 0.88 },
      { x: 0.06, y: 2.08, z: 1.08 }
    ];
    const rimHi = fruitKind === 'mango' ? '#FFF3B0' : (fruitKind === 'peach' ? '#FFE5EC' : '#FFD6D6');
    const rimEmi = fruitKind === 'mango' ? '#FFB703' : (fruitKind === 'peach' ? '#FF758F' : '#E63946');
    for (const sk of fruitSockets) {
      const fGrp = new THREE.Group();
      fGrp.position.set(sk.x, sk.y, sk.z);
      const glbFruit = instantiateGLB(fruitGlbKey, 1.24) || instantiateGLB('item_star_berry', 1.18);
      if (glbFruit) {
        applyCollectibleRimGlow(glbFruit.rawClone, rimHi, rimEmi);
        fGrp.add(glbFruit.wrapper);
      }
      treeBodyGroup.add(fGrp);
      fruitMeshes.push(fGrp);
    }
  }
  g.userData.fruitMeshes = fruitMeshes;
  return g;
}

export function buildShippingBoxMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'shipping_box', supportsRimHighlight: true };
  addContactShadow(g, 2.0, 1.8, 0.02);

  const glbBox = instantiateGLB('shipping_box', 1.0);
  if (glbBox) {
    g.add(glbBox.wrapper);
    g.userData.crateBody = glbBox.wrapper;
  } else {
    addPart(g, boxGeo, toonMat('#D4A373', 0.65), 0, 0.42, 0, 0, 0, 0, 1.15, 0.84, 0.92);
    addPart(g, boxGeo, toonMat('#F7F5EE', 0.48), 0, 0.86, 0, 0, 0, 0, 1.22, 0.12, 0.98);
  }
  return g;
}

// ==================== STEP 2.2: 중앙 『아쿠아 산호 세계수』 (날씬한 하단 줄기 0~3.5m + 머리 위 상공 3.5m+ 우아한 수관 · 최대 스케일 엄격 제한!) ====================
export function buildCustomWorldTreeMesh(worldTreeState) {
  const profile = computeWorldTreeProfile(worldTreeState);
  const lv = profile.level;
  const g = new THREE.Group();
  g.userData = { interactKind: 'wish_seed', profile };

  addContactShadow(g, lv >= 3 ? 6.2 : 4.2, lv >= 3 ? 6.2 : 4.2, 0.025);
  const pearlStoneMat = toonMat('#F7F5EE', 0.62);
  const coralStoneMat = toonMat('#FF9F9B', 0.68);
  const aquaSandMat = toonMat('#38A395', 0.84);

  const ringRadius = lv >= 4 ? 2.4 : 2.0;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    addPart(g, dodecaGeo, i % 3 === 0 ? coralStoneMat : pearlStoneMat, Math.cos(a) * ringRadius, 0.18, Math.sin(a) * ringRadius, 0.08 * i, a, 0, 0.56, 0.34, 0.48);
  }
  addPart(g, cylGeo, aquaSandMat, 0, 0.12, 0, 0, 0, 0, ringRadius * 1.88, 0.24, ringRadius * 1.88);

  if (lv <= 0) {
    addPart(g, torusGeo, toonMat('#48CAE4', 0.55), 0, 0.26, 0, Math.PI / 2, 0, 0, 0.62, 0.62, 0.18);
    return g;
  }

  const treeCore = new THREE.Group();
  treeCore.position.y = 0.20;
  g.add(treeCore);

  // Lv.1: 아담하고 영롱한 산호 새싹 (절대 과성장/시야 가림 금지!)
  if (lv === 1) {
    const sprout = instantiateGLB('item_sea_flower', 0.82) || instantiateGLB('crop', 0.72);
    if (sprout) {
      applyCollectibleRimGlow(sprout.rawClone, '#72EFDD', '#FFE66D');
      treeCore.add(sprout.wrapper);
    }
    return g;
  }

  // Lv.2~Lv.5: 바닥(y: 0~3.4m)은 날씬한 산호 기둥으로 통행로 100% 확보, 화려한 가지는 y > 3.5m 상공에서만 우아하게 전개!
  const lvScaleMap = { 2: 0.42, 3: 0.56, 4: 0.70, 5: 0.82 };
  const wtScale = Math.min(0.85, lvScaleMap[lv] || 0.50);
  const trunkH = 2.6 + lv * 0.28;
  const trunkMat = toonMat('#D9B99B', 0.62);
  addPart(treeCore, cylGeo, trunkMat, 0, trunkH * 0.5, 0, 0, 0, 0, 0.52, trunkH, 0.52);

  const glbWT = instantiateGLB('coral_world_tree', wtScale) || instantiateGLB('world_tree', wtScale);
  if (glbWT) {
    glbWT.wrapper.position.y = Math.max(2.2, trunkH - 0.85);
    glbWT.rawClone.traverse((n) => {
      if (!n.isMesh) return;
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      mats.forEach((m) => {
        const u = m?.userData?.aoUniforms;
        if (!u) return;
        u.uFoliageOnly.value = 1.0;
        u.uTintColA.value.set(profile.primarySpec.leafHiHex);
        u.uTintColB.value.set(profile.primarySpec.leafBaseHex);
        u.uTintMix.value = 0.48;
        u.uRimCol.value.set(profile.primarySpec.auraHex);
        u.uRimStrength.value = 0.46;
      });
    });
    treeCore.add(glbWT.wrapper);
  }

  const canopyY = Math.max(4.4, trunkH + 2.8 * wtScale);

  // 세계수 상공 물방울 나선 고리
  const spiralGroup = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#90F1EF',
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  for (let r = 0; r < 2; r++) {
    const torus = new THREE.Mesh(new THREE.TorusGeometry((2.1 + r * 0.55) * Math.max(0.75, wtScale), 0.038, 10, 48), ringMat);
    torus.rotation.x = Math.PI * 0.42 + r * 0.25;
    torus.rotation.y = r * 0.8;
    torus.position.y = canopyY * (0.72 + r * 0.14);
    spiralGroup.add(torus);
  }
  treeCore.add(spiralGroup);
  g.userData.spiralGroup = spiralGroup;

  // 유영하는 발광 물고기 궤도
  const fishOrbit = new THREE.Group();
  fishOrbit.position.y = canopyY * 0.86;
  const fCnt = lv >= 4 ? 4 : 3;
  for (let f = 0; f < fCnt; f++) {
    const a = (f / fCnt) * Math.PI * 2;
    const rad = 2.6 * Math.max(0.85, wtScale);
    const fg = new THREE.Group();
    fg.position.set(Math.cos(a) * rad, (f % 2) * 0.55, Math.sin(a) * rad);
    fg.rotation.y = -a;
    const glbF = instantiateGLB('fish', 0.95);
    if (glbF) fg.add(glbF.wrapper);
    fishOrbit.add(fg);
  }
  treeCore.add(fishOrbit);
  g.userData.fishOrbit = fishOrbit;

  // 상승하는 나선 진주 물방울 오라
  const pCnt = 36 + lv * 10;
  const posArr = new Float32Array(pCnt * 3);
  for (let i = 0; i < pCnt; i++) {
    const a = (i / pCnt) * Math.PI * 2 * 4;
    const r = (1.6 + (i % 4) * 0.45);
    posArr[i * 3] = Math.cos(a) * r;
    posArr[i * 3 + 1] = 1.6 + (i / pCnt) * (4.8 * Math.max(0.85, wtScale));
    posArr[i * 3 + 2] = Math.sin(a) * r;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  const wtAura = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.34,
      map: getStardustGlowTexture(),
      color: new THREE.Color(profile.primarySpec.auraHex),
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  treeCore.add(wtAura);
  g.userData.wtAura = wtAura;

  return g;
}

export function buildQuestNavigationRig() {
  const root = new THREE.Group();

  const footCompass = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x48CAE4,
    transparent: true,
    opacity: 0.78,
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
    color: '#FFFDF0',
    emissive: '#F4D35E',
    emissiveIntensity: 0.62,
    roughness: 0.25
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
      color: 0x90F1EF,
      transparent: true,
      opacity: 0.82,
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

// ==================== 소라 산호 하우스(shell_house.glb) & 3x3 해저 진흙 쿠션 밭 ====================
export function buildHumbleStarterCabinMesh(editionId = null) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'building', buildingId: 'player_house', supportsRimHighlight: true };
  addContactShadow(g, 6.4, 6.0, 0.025);

  const glbH = instantiateGLB('bldg_kawaii_house', 0.92) || instantiateGLB('shell_house', 0.82) || instantiateGLB('house', 0.72);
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
  g.userData = { interactKind: isCompleted ? 'building' : 'build_plot', buildingId: 'player_house', supportsRimHighlight: true };

  if (isCompleted) {
    addContactShadow(g, 8.6, 8.2, 0.025);
    const glbH = instantiateGLB('bldg_kawaii_house', 1.08) || instantiateGLB('shell_house', 1.05) || instantiateGLB('house', 1.0);
    if (glbH) {
      g.add(glbH.wrapper);
    }
    if (editionId) applyUniqueEditionMutation(g, editionId);
    return g;
  }

  addContactShadow(g, 7.2, 6.8, 0.025);
  const partialHouse = instantiateGLB('bldg_kawaii_house', 0.55 + (progress / 100) * 0.45) || instantiateGLB('shell_house', 0.88);
  if (partialHouse) g.add(partialHouse.wrapper);
  return g;
}

// STEP 5.1: 통나무·조개 테두리 프레임의 폭신한 해저 진흙 쿠션 밭!
export function buildCropPlotMesh(plot) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'crop_plot', plotId: plot.id };

  const borderWood = toonMat('#9E734E', 0.72);
  const pearlCorner = toonMat('#F7F5EE', 0.45);
  const dryMudMat = toonMat('#6D5A50', 0.86);

  const S = 2.36;
  // 둥근 통나무 테두리 + 네 귀퉁이 진주 조개 장식
  addPart(g, cylGeo, borderWood, 0, 0.08, -S * 0.5, 0, 0, Math.PI / 2, 0.16, S + 0.12, 0.16);
  addPart(g, cylGeo, borderWood, 0, 0.08, S * 0.5, 0, 0, Math.PI / 2, 0.16, S + 0.12, 0.16);
  addPart(g, cylGeo, borderWood, -S * 0.5, 0.08, 0, Math.PI / 2, 0, 0, 0.16, S, 0.16);
  addPart(g, cylGeo, borderWood, S * 0.5, 0.08, 0, Math.PI / 2, 0, 0, 0.16, S, 0.16);

  for (const cx of [-S * 0.5, S * 0.5]) {
    for (const cz of [-S * 0.5, S * 0.5]) {
      addPart(g, sphereGeo, pearlCorner, cx, 0.13, cz, 0, 0, 0, 0.28, 0.16, 0.28);
    }
  }

  if (plot.tilled === false) {
    addPart(g, sphereGeo, dryMudMat, 0, 0.05, 0, 0, 0, 0, S - 0.16, 0.14, S - 0.16);
    return g;
  }

  const isWet = Boolean(plot.watered);
  const cushionMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(isWet ? '#3E3532' : '#63534B'),
    roughness: isWet ? 0.34 : 0.78
  });

  // 폭신한 쿠션 이랑 3줄
  for (const rz of [-0.66, 0.0, 0.66]) {
    const cushion = new THREE.Mesh(cylGeo, cushionMat);
    cushion.rotation.z = Math.PI / 2;
    cushion.scale.set(0.46, S - 0.22, 0.26);
    cushion.position.set(0, 0.10, rz);
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    g.add(cushion);
  }

  if (isWet) {
    const aquaSheet = new THREE.Mesh(
      boxGeo,
      new THREE.MeshPhysicalMaterial({ color: '#48CAE4', roughness: 0.06, clearcoat: 1.0, transparent: true, opacity: 0.58 })
    );
    aquaSheet.scale.set(S - 0.18, 0.09, S - 0.18);
    aquaSheet.position.set(0, 0.06, 0);
    g.add(aquaSheet);
  }

  if (!plot.cropId) return g;

  // STEP 2.2: 밭 작물 최대 크기 엄격 제한 (무릎~허리 높이 0.8m 이하 · 최대 스케일 0.68 · 충돌체 없음)
  const isMature = plot.stage >= 2;
  const cScale = isMature ? 0.68 : (isWet ? 0.48 : 0.34);
  for (const rx of [-0.55, 0.55]) {
    for (const rz of [-0.55, 0.55]) {
      const glbC = instantiateGLB('crop', cScale);
      if (glbC) {
        glbC.wrapper.position.set(rx, 0.14, rz);
        glbC.wrapper.rotation.y = (rx + rz) * 1.2;
        if (isMature) {
          applyCollectibleRimGlow(glbC.rawClone, '#FFE66D', '#72EFDD');
        }
        g.add(glbC.wrapper);
      }
    }
  }
  return g;
}

// STEP 5.1: 타겟 칸의 둥근 아쿠아 민트 발광 테두리(#48CAE4)
export function buildMintTargetGridFrame(size = 2.48) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  const hs = size * 0.5;
  const r = 0.36;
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
  const ih = hs - 0.11;
  const ir = 0.28;
  hole.moveTo(-ih + ir, -ih);
  hole.lineTo(ih - ir, -ih);
  hole.quadraticCurveTo(ih, -ih, ih, -ih + ir);
  hole.lineTo(ih, ih - ir);
  hole.quadraticCurveTo(ih, ih, ih - ir, ih);
  hole.lineTo(-ih + ir, ih);
  hole.quadraticCurveTo(-ih, ih, -ih, ih - ir);
  hole.lineTo(-ih, -ih + ir);
  hole.quadraticCurveTo(-ih, -ih, -ih + ir, -ih);
  shape.holes.push(hole);

  const geo = new THREE.ShapeGeometry(shape, 16);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x48CAE4,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const frame = new THREE.Mesh(geo, mat);
  frame.rotation.x = -Math.PI / 2;
  frame.position.y = 0.17;
  g.add(frame);
  return g;
}

// ==================== STEP 1 & STEP 4: 채집 가능 오브젝트 상시 발광 림 글로우(#72EFDD~#FFE66D) + 반짝이 빛 입자 4개 + 바닥 빛 고리 ====================
const sparkleOrbGeo = new THREE.SphereGeometry(0.065, 8, 8);

function applyCollectibleRimGlow(obj, rimHex = '#72EFDD', emissiveHex = '#FFE66D') {
  if (!obj) return;
  const rimCol = new THREE.Color(rimHex);
  const emiCol = new THREE.Color(emissiveHex);
  obj.traverse((n) => {
    if (!n.isMesh) return;
    const mats = Array.isArray(n.material) ? n.material : [n.material];
    mats.forEach((m) => {
      if (!m) return;
      if (m.userData?.aoUniforms) {
        m.userData.aoUniforms.uRimCol.value.copy(rimCol);
        m.userData.aoUniforms.uRimStrength.value = 0.88;
      }
      if (m.emissive) {
        m.emissive.copy(emiCol);
        m.emissiveIntensity = Math.max(m.emissiveIntensity || 0, 0.24);
      }
    });
  });
}

function addCollectibleGlowAura(g, innerR = 0.60, outerR = 0.72, haloHex = '#72EFDD', orbHex = '#FFE66D') {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(innerR, outerR, 28),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(haloHex),
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.025;
  g.add(ring);
  g.userData.groundRipple = ring;

  const orbMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(orbHex),
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const sparkleOrbs = [];
  for (let i = 0; i < 4; i++) {
    const orb = new THREE.Mesh(sparkleOrbGeo, orbMat);
    const ang = (i / 4) * Math.PI * 2;
    const rad = innerR * 0.72;
    orb.position.set(Math.cos(ang) * rad, 0.35 + i * 0.16, Math.sin(ang) * rad);
    g.add(orb);
    sparkleOrbs.push({ mesh: orb, ang, rad, phase: i * 1.57 });
  }
  g.userData.sparkleOrbs = sparkleOrbs;
  return ring;
}

export function buildTwigNodeMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'twig_spot', nodeId: id };
  addContactShadow(g, 1.55, 1.55, 0.015);
  addCollectibleGlowAura(g, 0.62, 0.74, '#72EFDD', '#FFE66D');
  const glbCoral = instantiateGLB('item_coral_branch', 1.72);
  if (glbCoral) {
    applyCollectibleRimGlow(glbCoral.rawClone, '#72EFDD', '#FF8FA3');
    g.add(glbCoral.wrapper);
    return g;
  }
  const coral = toonMat('#FF8FA3', 0.52, 0.05, '#72EFDD', 0.28);
  addPart(g, cylGeo, coral, 0, 0.24, 0, 0.2, 0.3, 0.25, 0.17, 0.78, 0.17);
  addPart(g, cylGeo, coral, 0.17, 0.28, 0.07, -0.2, 0.1, -0.35, 0.14, 0.64, 0.14);
  return g;
}

export function buildSandMoundMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'sand_spot', nodeId: id };
  addContactShadow(g, 1.45, 1.45, 0.015);
  addCollectibleGlowAura(g, 0.58, 0.70, '#FFE66D', '#72EFDD');
  const glbShell = instantiateGLB('item_rainbow_shell', 1.45) || instantiateGLB('item_sun_amber', 1.15);
  if (glbShell) {
    applyCollectibleRimGlow(glbShell.rawClone, '#FFE66D', '#FF758F');
    g.add(glbShell.wrapper);
    return g;
  }
  return g;
}

export function buildSeawaterScoopMarkerMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'seawater_scoop', nodeId: id };
  const r1 = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.82, 32),
    new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false })
  );
  r1.rotation.x = -Math.PI / 2;
  r1.position.y = 0.04;
  g.add(r1);
  const glbDrop = instantiateGLB('seed_jewel_heart', 0.72);
  if (glbDrop) {
    glbDrop.wrapper.position.y = 0.35;
    g.add(glbDrop.wrapper);
  }
  g.userData.groundRipple = r1;
  return g;
}

export function buildWildflowerNodeMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'wildflower_spot', nodeId: id };
  addContactShadow(g, 1.65, 1.65, 0.015);
  addCollectibleGlowAura(g, 0.64, 0.76, '#72EFDD', '#FFE66D');
  const glbFlower = instantiateGLB('item_crystal_flower', 1.65) || instantiateGLB('item_sea_flower', 1.75);
  if (glbFlower) {
    applyCollectibleRimGlow(glbFlower.rawClone, '#72EFDD', '#C77DFF');
    g.add(glbFlower.wrapper);
    return g;
  }
  return g;
}

export function buildMineralVeinMesh(id, mineralType = 'raw_star_ore') {
  const g = new THREE.Group();
  g.userData = { interactKind: 'mineral_vein', nodeId: id, mineralType };
  addContactShadow(g, 2.35, 2.35, 0.02);
  addCollectibleGlowAura(g, 0.90, 1.04, '#FFE66D', '#72EFDD');

  if (mineralType === 'solar_amber_crystal') {
    const glbSun = instantiateGLB('item_sun_amber', 2.35);
    if (glbSun) { applyCollectibleRimGlow(glbSun.rawClone, '#FFE66D', '#FFB703'); g.add(glbSun.wrapper); return g; }
  }
  if (mineralType === 'kraken_black_pearl' || mineralType === 'leviathan_glow_scale') {
    const glbAbyss = instantiateGLB('item_abyss_core', 2.35);
    if (glbAbyss) { applyCollectibleRimGlow(glbAbyss.rawClone, '#72EFDD', '#9B5DE5'); g.add(glbAbyss.wrapper); return g; }
  }
  if (mineralType === 'solar_devil_fruit') {
    const glbDevil = instantiateGLB('fruit_solar_devil', 2.60);
    if (glbDevil) {
      glbDevil.wrapper.position.y = 0.48;
      applyCollectibleRimGlow(glbDevil.rawClone, '#FFE66D', '#FB8500');
      g.add(glbDevil.wrapper);
      return g;
    }
  }

  addPart(g, dodecaGeo, toonMat('#D8C8B8', 0.78), 0, 0.52, 0, 0.2, 0.4, 0, 1.88, 1.15, 1.78);
  const gemHex = mineralType === 'abyss_magma_crystal'
    ? '#EF476F'
    : mineralType === 'windbird_golden_feather' || mineralType === 'solar_amber_crystal' || mineralType === 'raw_amber_ore'
      ? '#FFB703'
      : mineralType === 'raw_moonstone_ore'
        ? '#9FA8DA'
        : '#48CAE4';
  const gemMat = new THREE.MeshStandardMaterial({ color: gemHex, emissive: gemHex, emissiveIntensity: 0.48, roughness: 0.18, metalness: 0.28 });
  addPart(g, octGeo, gemMat, 0.14, 1.08, 0.12, 0.2, 0.5, 0, 0.78, 1.02, 0.78);
  return g;
}

// STEP 6 (v28): 눈에 선명히 보이는 리얼 3D 열대어·만타가오리 .glb 낚시 타겟 + 물결 발광 링!
export function buildFishShadowMesh(id, speciesVariant = 'clown') {
  const g = new THREE.Group();
  g.userData = { interactKind: 'fish_spot', fishId: id, speciesVariant };

  const glbKey = speciesVariant === 'manta'
    ? 'fish_manta_vivid'
    : speciesVariant === 'rare'
      ? 'fish'
      : 'fish_clown_tropical';
  const mult = speciesVariant === 'manta' ? 0.52 : 1.45;
  const glbFish = instantiateGLB(glbKey, mult) || instantiateGLB('fish_clown_tropical', 1.35) || instantiateGLB('fish', 1.25);
  if (glbFish) {
    glbFish.wrapper.position.y = 0.28;
    applyCollectibleRimGlow(glbFish.rawClone, '#FFE66D', '#38BDF8');
    g.add(glbFish.wrapper);
    g.userData.fishBody = glbFish.wrapper;
  }

  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(0.52, 0.68, 28),
    new THREE.MeshBasicMaterial({ color: '#72EFDD', transparent: true, opacity: 0.74, side: THREE.DoubleSide, depthWrite: false })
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

  const floorWood = new THREE.MeshStandardMaterial({ map: getWoodPlankTexture('#D8CFC2', '#A69888', 4, 4), roughness: 0.58 });
  const wallPearl = new THREE.MeshStandardMaterial({ map: getWallStuccoTexture('#F7F5EE'), roughness: 0.70 });

  const floor = new THREE.Mesh(boxGeo, floorWood);
  floor.scale.set(w, 0.24, d);
  floor.position.set(0, -0.12, 0);
  floor.receiveShadow = true;
  root.add(floor);

  const backWall = new THREE.Mesh(boxGeo, wallPearl);
  backWall.scale.set(w, wallH, 0.24);
  backWall.position.set(0, wallH * 0.5, -d * 0.5);
  backWall.receiveShadow = true;
  root.add(backWall);

  const leftWall = new THREE.Mesh(boxGeo, wallPearl);
  leftWall.scale.set(0.24, wallH, d);
  leftWall.position.set(-w * 0.5, wallH * 0.5, 0);
  leftWall.receiveShadow = true;
  root.add(leftWall);

  // 2층 크리스탈 해저 궁전일 때 유리 로프트 메자닌 추가!
  if (stageCfg.hasLoft) {
    const glassLoft = new THREE.Mesh(
      boxGeo,
      new THREE.MeshPhysicalMaterial({ color: '#ADE8F4', transmission: 0.72, transparent: true, opacity: 0.85, roughness: 0.1 })
    );
    glassLoft.scale.set(w * 0.92, 0.16, d * 0.42);
    glassLoft.position.set(0, stageCfg.loftY || 3.5, -d * 0.26);
    root.add(glassLoft);
  }

  const exitMat = new THREE.Group();
  exitMat.position.set(0, 0.02, d * 0.5 - 0.65);
  exitMat.userData = { interactKind: 'exit_house' };
  addPart(exitMat, boxGeo, toonMat('#48CAE4', 0.65), 0, 0.02, 0, 0, 0, 0, 1.9, 0.05, 1.0);
  root.add(exitMat);

  const floorGrid = new THREE.GridHelper(Math.max(w, d), Math.round(Math.max(w, d)), 0x48CAE4, 0xCBD5E1);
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

// ==================== 가구 & 전설 유니크 조형물(unique_solar_fountain.glb, unique_abyss_throne.glb) ====================
export function buildFurnitureMesh(item, editionId = null, buildProgress = 100) {
  if (!item) return new THREE.Group();
  if (item.requires4StageBuild && buildProgress < 100) {
    const under = buildHouseConstructionMesh({ progress: buildProgress, completed: false, infusedMineral: editionId });
    under.scale.setScalar(0.80);
    return under;
  }

  const g = new THREE.Group();
  g.userData.supportsRimHighlight = true;
  const lights = [];
  const wood = toonMat('#D4A373', 0.65);
  const pearl = toonMat('#F7F5EE', 0.52);
  const id = item.id;

  if (id === 'unique_solar_fountain') {
    addContactShadow(g, 3.6, 3.6, 0.02);
    const glbF = instantiateGLB('unique_solar_fountain', 1.0);
    if (glbF) {
      g.add(glbF.wrapper);
    } else {
      addPart(g, cylGeo, pearl, 0, 0.35, 0, 0, 0, 0, 2.6, 0.7, 2.6);
      addPart(g, octGeo, toonMat('#FFB703', 0.25, 0.6), 0, 1.4, 0, 0, 0, 0, 0.8, 1.2, 0.8);
    }
    // 무지개 오로라 햇살 기둥!
    const sunBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.35, 8.5, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: '#FFE66D', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
    );
    sunBeam.position.y = 4.4;
    g.add(sunBeam);
  } else if (id === 'unique_abyss_throne') {
    addContactShadow(g, 3.2, 3.0, 0.02);
    const glbT = instantiateGLB('unique_abyss_throne', 1.0);
    if (glbT) {
      g.add(glbT.wrapper);
    } else {
      addPart(g, cylGeo, pearl, 0, 0.3, 0, 0, 0, 0, 2.2, 0.6, 2.2);
      addPart(g, coneGeo, toonMat('#7209B7', 0.3, 0.4), 0, 1.6, -0.4, 0, 0, 0, 1.6, 2.4, 0.6);
    }
  } else if (id === 'country_wood_cabin') {
    const glbH = instantiateGLB('shell_house', 0.85) || instantiateGLB('house', 0.85);
    if (glbH) g.add(glbH.wrapper);
  } else if (id === 'stump_stool_set') {
    return buildTreeStumpStoolMesh(1.05);
  } else if (id === 'monstera_planter_item') {
    return buildBroadleafPlanterMesh(1.05);
  } else if (id === 'natural_stone_fountain') {
    addContactShadow(g, 2.5, 2.5, 0.02);
    const glbP = instantiateGLB('pearl_purifier', 1.15);
    if (glbP) g.add(glbP.wrapper);
    else addPart(g, cylGeo, pearl, 0, 0.4, 0, 0, 0, 0, 2.0, 0.8, 2.0);
  } else if (id === 'meadow_wood_gazebo') {
    addContactShadow(g, 3.4, 3.4, 0.02);
    addPart(g, cylGeo, pearl, 0, 0.18, 0, 0, 0, 0, 3.0, 0.36, 3.0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addPart(g, cylGeo, wood, Math.cos(a) * 1.28, 1.45, Math.sin(a) * 1.28, 0, 0, 0, 0.15, 2.3, 0.15);
    }
    addPart(g, coneGeo, toonMat('#FF9F9B', 0.62), 0, 2.95, 0, 0, 0, 0, 3.6, 1.15, 3.6);
  } else if (id === 'oak_garden_bench') {
    addPart(g, boxGeo, pearl, 0, 0.48, 0, 0, 0, 0, 1.75, 0.10, 0.62);
    addPart(g, boxGeo, pearl, 0, 0.84, -0.26, -0.14, 0, 0, 1.75, 0.46, 0.09);
    addPart(g, boxGeo, wood, -0.74, 0.24, 0, 0, 0, 0, 0.12, 0.48, 0.56);
    addPart(g, boxGeo, wood, 0.74, 0.24, 0, 0, 0, 0, 0.12, 0.48, 0.56);
  } else if (id === 'rustic_wood_fence') {
    for (const sx of [-1.0, 0, 1.0]) addPart(g, cylGeo, pearl, sx, 0.52, 0, 0, 0, 0, 0.15, 1.04, 0.15);
    addPart(g, boxGeo, wood, 0, 0.74, 0, 0, 0, 0, 2.25, 0.10, 0.08);
    addPart(g, boxGeo, wood, 0, 0.38, 0, 0, 0, 0, 2.25, 0.10, 0.08);
  } else if (item.glbKey) {
    const sz = item.size || [1.4, 1.2, 1.4];
    addContactShadow(g, Math.max(1.0, sz[0] * 1.08), Math.max(1.0, sz[2] * 1.08), 0.02);
    const glbGeneric = instantiateGLB(item.glbKey, 1.0);
    if (glbGeneric) {
      g.add(glbGeneric.wrapper);
    } else {
      addPart(g, boxGeo, pearl, 0, sz[1] * 0.5, 0, 0, 0, 0, sz[0] * 0.88, sz[1] * 0.88, sz[2] * 0.88);
    }
  } else {
    const sz = item.size || [1.2, 0.9, 1.0];
    addPart(g, boxGeo, pearl, 0, sz[1] * 0.5, 0, 0, 0, 0, sz[0] * 0.88, sz[1] * 0.88, sz[2] * 0.88);
  }

  g.userData.lights = lights;
  if (editionId) applyUniqueEditionMutation(g, editionId);
  return g;
}

export function buildAvatarMesh(avatarCfg, isNPC = false) {
  return buildPetitPlanetStylizedAvatar(avatarCfg, isNPC ? 0.96 : 1.0, true);
}
