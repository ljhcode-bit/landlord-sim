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
  getStardustGlowTexture,
  getTerrainPBRMaps
} from './petit-textures.js';

// 중앙 편집/지형변형 그리드 (24 × 24 = 72m × 72m) + STEP 3: 340m × 340m 광활한 미개척 프론티어 대자연 오픈필드!
export const GRID_N = 24;
export const TILE_SIZE = 3.0;
export const ELEV_STEP = 1.25;
export const WORLD_HALF_EXTENT = 165;

export function getFrontierRegionAt(wx, wz) {
  const halfCore = GRID_N * TILE_SIZE * 0.5;
  if (Math.abs(wx) <= halfCore + 2 && Math.abs(wz) <= halfCore + 2) return 'center_valley';
  if (wz > 34 && wx < 56) return 'sw_beach';
  if (wz < -34) return 'north_plateau';
  if (wx >= 34) return 'east_plain';
  return 'west_primeval';
}

export function getFrontierBaseHeight(wx, wz) {
  const halfCore = GRID_N * TILE_SIZE * 0.5;
  const distOut = Math.max(0, Math.abs(wx) - halfCore, Math.abs(wz) - halfCore);
  if (distOut <= 0.01) return 0;

  const blend = THREE.MathUtils.smoothstep(distOut, 0, 14);
  const gentleWave = Math.sin(wx * 0.032) * Math.cos(wz * 0.028) * 1.15
    + Math.sin(wx * 0.085 + wz * 0.065) * 0.38;

  // ① 남서쪽 해안 백사장 & 곶 (SW Coastal Beach & Cape): 완만히 내려가는 해변 + 곶 바위
  if (wz > 34 && wx < 58) {
    const beachSlope = -THREE.MathUtils.clamp((wz - 36) * 0.042, 0, 2.3);
    const capeBump = (wx < -65 && wz > 65) ? Math.sin((wx + 90) * 0.05) * 1.4 + 0.9 : 0;
    return (beachSlope + capeBump + gentleWave * 0.25) * blend;
  }

  // ② 북쪽 다단 고원 & 절벽 (North Multi-Tier Plateau & Cliffs): 2~3단 자연 계단식 고원
  if (wz < -34) {
    const northDist = -wz - 34;
    const tier1 = THREE.MathUtils.smoothstep(northDist, 4, 18) * 2.6;
    const tier2 = THREE.MathUtils.smoothstep(northDist, 36, 52) * 3.2;
    const tier3 = THREE.MathUtils.smoothstep(northDist, 76, 94) * 3.0;
    return (tier1 + tier2 + tier3 + gentleWave * 0.45) * blend;
  }

  // ③ 동쪽 야생 억새 대평원 (East Wild Silvergrass Plain): 대규모 농장/과수원 개척용 넓고 완만한 평원
  if (wx >= 34) {
    const rolling = Math.sin(wx * 0.025) * 0.75 + Math.cos(wz * 0.03) * 0.65;
    return (0.35 + rolling * 0.55) * blend;
  }

  // ④ 서쪽 고대 바위 & 원시림 (West Ancient Rocks & Primeval Forest): 완만한 숲 언덕
  const westHill = THREE.MathUtils.smoothstep(-wx - 34, 6, 48) * 2.2;
  return (westHill + gentleWave * 0.65) * blend;
}

// ==================== STEP 1: 리얼 3D 볼류메트릭 스카이 돔(450m) + 40개 입체 구름 군집 + 태양 빛줄기 + 활공 새 ====================
export function buildVolumetricSkyDome() {
  const skyRoot = new THREE.Group();

  // 1) 대기 산란(Atmospheric Scattering) 리얼 3D 스카이 돔 (SphereGeometry 450, 64, 32)
  const skyUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.45, 0.52, -0.72).normalize() },
    uZenithCol: { value: new THREE.Color('#1E68D8') },
    uMidSkyCol: { value: new THREE.Color('#5FA8D3') },
    uHorizonCol: { value: new THREE.Color('#E3F6FF') },
    uSunCol: { value: new THREE.Color('#FFF6D1') }
  };

  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uZenithCol;
      uniform vec3 uMidSkyCol;
      uniform vec3 uHorizonCol;
      uniform vec3 uSunCol;
      varying vec3 vWorldDir;

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);
        // 지평선(따뜻한 청백) ➔ 중천(선명한 세룰리안 #5FA8D3) ➔ 천정(깊은 코발트 #1E68D8)
        vec3 col = mix(uHorizonCol, uMidSkyCol, smoothstep(0.0, 0.28, h));
        col = mix(col, uZenithCol, smoothstep(0.24, 0.85, h));

        // 지평선 대기 안개 & 따뜻한 산란 띠
        float horizonGlow = pow(1.0 - h, 6.0);
        col += vec3(0.14, 0.16, 0.12) * horizonGlow;

        // 태양 Mie 산란 헤일로 & 햇빛 디스크
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        float sunHalo = pow(sunDot, 10.0) * 0.42 + pow(sunDot, 64.0) * 0.65;
        float sunDisc = smoothstep(0.9965, 0.9992, sunDot);
        col += uSunCol * (sunHalo + sunDisc * 1.4);

        // 높은 천정 은은한 낮별빛 반짝임
        float starMask = smoothstep(0.45, 0.92, h);
        float sHash = fract(sin(dot(floor(dir * 190.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        if (sHash > 0.996 && starMask > 0.1) {
          float tw = 0.55 + 0.45 * sin(uTime * 2.4 + sHash * 60.0);
          col += vec3(1.0, 0.98, 0.88) * tw * starMask * 0.72;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const domeMesh = new THREE.Mesh(new THREE.SphereGeometry(450, 64, 32), skyMat);
  domeMesh.renderOrder = -10;
  skyRoot.add(domeMesh);

  // 2) 태양 God-Ray 글로우 스프라이트
  const sunGlowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getStardustGlowTexture(),
      color: 0xFFF5C8,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    })
  );
  sunGlowSprite.position.copy(skyUniforms.uSunDir.value).multiplyScalar(320);
  sunGlowSprite.scale.set(110, 110, 1);
  skyRoot.add(sunGlowSprite);

  // 3) 40개 다층 입체 3D 구름 군집 (InstancedMesh — 햇빛 받는 윗면 순백 + 아랫면 라벤더 블루 입체 셰이더!)
  const cloudCount = 40;
  const puffsPerCloud = 6;
  const totalPuffs = cloudCount * puffsPerCloud;
  const puffGeo = new THREE.IcosahedronGeometry(1.0, 2);
  const cloudMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    fog: false,
    uniforms: {
      uSunDir: { value: skyUniforms.uSunDir.value },
      uTopCol: { value: new THREE.Color('#FFFFFF') },
      uBottomCol: { value: new THREE.Color('#9EB8E8') }
    },
    vertexShader: `
      varying vec3 vNormalW;
      void main() {
        #ifdef USE_INSTANCING
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        #else
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
        #endif
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      uniform vec3 uTopCol;
      uniform vec3 uBottomCol;
      varying vec3 vNormalW;
      void main() {
        vec3 n = normalize(vNormalW);
        float upMix = clamp(n.y * 0.55 + 0.52, 0.0, 1.0);
        float sunMix = clamp(dot(n, normalize(uSunDir)) * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(uBottomCol, uTopCol, smoothstep(0.18, 0.85, upMix * 0.72 + sunMix * 0.28));
        col += vec3(0.08, 0.07, 0.04) * pow(sunMix, 3.0);
        gl_FragColor = vec4(col, 0.94);
      }
    `
  });

  const cloudInst = new THREE.InstancedMesh(puffGeo, cloudMat, totalPuffs);
  cloudInst.frustumCulled = false;

  const cloudSeeds = [];
  const puffOffsets = [
    [0, 0.4, 0, 1.35, 0.88, 1.15],
    [-1.4, -0.05, 0.2, 1.05, 0.70, 0.95],
    [1.45, -0.08, -0.15, 1.12, 0.72, 0.98],
    [-0.65, 0.65, -0.45, 0.96, 0.78, 0.88],
    [0.72, 0.58, 0.48, 0.92, 0.74, 0.85],
    [0.0, -0.30, 0.1, 1.65, 0.45, 1.25]
  ];
  for (let c = 0; c < cloudCount; c++) {
    const ang = (c / cloudCount) * Math.PI * 2 + (c % 5) * 0.18;
    const rad = 75 + (c % 7) * 34 + ((c * 17) % 25);
    const y = 52 + (c % 5) * 14 + ((c * 13) % 10);
    const scale = 5.2 + (c % 4) * 2.4;
    const speed = 1.6 + (c % 5) * 0.55;
    cloudSeeds.push({
      x: Math.cos(ang) * rad,
      y,
      z: Math.sin(ang) * rad,
      scale,
      speed,
      rotY: ang
    });
  }

  const dummy = new THREE.Object3D();
  const updateClouds = (dt, tSec) => {
    skyUniforms.uTime.value = tSec;
    let idx = 0;
    for (let c = 0; c < cloudSeeds.length; c++) {
      const cl = cloudSeeds[c];
      cl.x += cl.speed * dt;
      if (cl.x > 310) cl.x = -310;
      const cosR = Math.cos(cl.rotY);
      const sinR = Math.sin(cl.rotY);
      const bobY = Math.sin(tSec * 0.35 + c) * 0.65;
      for (let p = 0; p < puffOffsets.length; p++) {
        const [ox, oy, oz, sx, sy, sz] = puffOffsets[p];
        const rx = (ox * cosR - oz * sinR) * cl.scale;
        const rz = (ox * sinR + oz * cosR) * cl.scale;
        dummy.position.set(cl.x + rx, cl.y + oy * cl.scale + bobY, cl.z + rz);
        dummy.rotation.set(0, cl.rotY, 0);
        dummy.scale.set(sx * cl.scale, sy * cl.scale, sz * cl.scale);
        dummy.updateMatrix();
        cloudInst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    cloudInst.instanceMatrix.needsUpdate = true;
  };
  updateClouds(0.001, 0);
  skyRoot.add(cloudInst);

  // 4) 상공을 유유히 활공하는 대자연 새 18마리
  const birds = [];
  const birdMat = new THREE.MeshBasicMaterial({ color: '#1E293B', side: THREE.DoubleSide });
  const wingGeo = new THREE.PlaneGeometry(0.55, 0.22);
  for (let b = 0; b < 18; b++) {
    const bg = new THREE.Group();
    const lw = new THREE.Mesh(wingGeo, birdMat);
    lw.position.x = -0.26;
    const rw = new THREE.Mesh(wingGeo, birdMat);
    rw.position.x = 0.26;
    bg.add(lw, rw);
    skyRoot.add(bg);
    birds.push({
      group: bg,
      lw,
      rw,
      radius: 26 + (b % 6) * 18,
      height: 18 + (b % 5) * 6,
      speed: 0.14 + (b % 4) * 0.045,
      phase: b * 0.72
    });
  }

  const updateBirds = (tSec) => {
    for (const bd of birds) {
      const a = tSec * bd.speed + bd.phase;
      const nx = Math.cos(a) * bd.radius;
      const nz = Math.sin(a) * bd.radius;
      const ny = bd.height + Math.sin(tSec * 0.9 + bd.phase) * 1.4;
      bd.group.position.set(nx, ny, nz);
      bd.group.rotation.y = -a;
      const flap = Math.sin(tSec * 7.5 + bd.phase * 3.0) * 0.55;
      bd.lw.rotation.z = flap;
      bd.rw.rotation.z = -flap;
    }
  };
  updateBirds(0);

  skyRoot.userData = {
    skyUniforms,
    updateSky: (dt, tSec) => {
      updateClouds(dt, tSec);
      updateBirds(tSec);
    }
  };
  return skyRoot;
}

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
  const r2 = Math.min(wx * wx + wz * wz, 5200);
  return -0.00012 * r2;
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

function createWindGrassShaderMaterial(baseHex = '#3D7A44') {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(baseHex),
    roughness: 0.78,
    metalness: 0.01,
    side: THREE.DoubleSide,
    envMapIntensity: 0.85
  });

  // STEP 4: 검은 가시 느낌 제거 ➔ 부드러운 세이지·올리브 그린(#3D7A44 ~ #6BA353) + STEP 1: 캐릭터 0.8m 근접 물리 풀잎 젖힘(uPlayerPos)!
  const windUniforms = {
    uWindTime: { value: 0 },
    uPlayerPos: { value: new THREE.Vector3(999, 0, 999) },
    uBaseCol: { value: new THREE.Color('#3D7A44') },
    uTipCol: { value: new THREE.Color('#6BA353') }
  };
  mat.userData.windUniforms = windUniforms;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windUniforms.uWindTime;
    shader.uniforms.uPlayerPos = windUniforms.uPlayerPos;
    shader.uniforms.uBaseCol = windUniforms.uBaseCol;
    shader.uniforms.uTipCol = windUniforms.uTipCol;

    shader.vertexShader = `
      uniform float uWindTime;
      uniform vec3 uPlayerPos;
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
       float breeze = sin(uWindTime * 2.35 + instPos.x * 0.45 + instPos.z * 0.38) * 0.12
                    + cos(uWindTime * 1.45 + instPos.x * 0.22 - instPos.z * 0.31) * 0.05;
       // 캐릭터 반경 0.85m 내 풀잎 바깥쪽 물리 젖힘
       vec2 fromP = instPos.xz - uPlayerPos.xz;
       float pDist = length(fromP);
       float pushMask = smoothstep(0.88, 0.12, pDist) * vBladeTip * vBladeTip;
       vec2 pushDir = (pDist > 0.001) ? (fromP / pDist) : vec2(1.0, 0.0);
       transformed.x += breeze * vBladeTip * vBladeTip + pushDir.x * pushMask * 0.42;
       transformed.z += breeze * 0.55 * vBladeTip * vBladeTip + pushDir.y * pushMask * 0.42;
       transformed.y -= pushMask * 0.16;`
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

  mat.customProgramCacheKey = () => 'lumina_grass_bend_v6';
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
  const pbrMaps = getTerrainPBRMaps(18, 18);

  const meadowMat = new THREE.MeshStandardMaterial({
    map: meadowTex,
    normalMap: pbrMaps.normalMap,
    normalScale: new THREE.Vector2(1.4, 1.4),
    roughnessMap: pbrMaps.roughnessMap,
    roughness: 0.86,
    metalness: 0.02,
    envMapIntensity: 0.95
  });
  const hillTopMat = new THREE.MeshStandardMaterial({
    map: hillGrassTex,
    normalMap: pbrMaps.normalMap,
    normalScale: new THREE.Vector2(1.6, 1.6),
    roughnessMap: pbrMaps.roughnessMap,
    roughness: 0.84,
    metalness: 0.02,
    envMapIntensity: 0.95
  });
  const cliffSideMat = new THREE.MeshStandardMaterial({
    map: cliffTex,
    normalMap: pbrMaps.normalMap,
    normalScale: new THREE.Vector2(1.8, 1.8),
    roughness: 0.90,
    metalness: 0.02
  });
  const sandBeachMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#DFC496'),
    map: sandTex,
    normalMap: pbrMaps.normalMap,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughness: 0.82
  });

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

  // ==================== STEP 1 & STEP 3: 340m × 340m 광활한 미개척 프론티어 4대 지역 Multi-Layer PBR 지형 ====================
  const frontierGeo = new THREE.PlaneGeometry(340, 340, 120, 120);
  frontierGeo.rotateX(-Math.PI / 2);
  const fPos = frontierGeo.attributes.position;
  const fCols = new Float32Array(fPos.count * 3);
  const tmpCol = new THREE.Color();
  const halfCore = GRID_N * TILE_SIZE * 0.5;

  for (let i = 0; i < fPos.count; i++) {
    const vx = fPos.getX(i);
    const vz = fPos.getZ(i);
    const domeY = getCurvedDomeOffset(vx, vz);
    const inCore = Math.abs(vx) < halfCore - 1.5 && Math.abs(vz) < halfCore - 1.5;

    let vy = getFrontierBaseHeight(vx, vz) + domeY;
    if (inCore) {
      // 중앙 편집 타일 아래로 살짝 숨겨 Z-fighting 100% 방지
      vy = domeY - 2.4;
    }
    fPos.setY(i, vy);

    // 4대 미개척 지역별 리얼 버텍스 컬러 블렌딩 (부엽토/야생잔디/고원절벽/젖은 해변 모래)
    const reg = getFrontierRegionAt(vx, vz);
    if (reg === 'sw_beach') {
      // 해안 백사장 & 젖은 모래
      const wetT = THREE.MathUtils.clamp((vz - 52) / 48, 0, 1);
      tmpCol.set('#E2CA9B').lerp(new THREE.Color('#9E825B'), wetT * 0.55);
    } else if (reg === 'north_plateau') {
      // 북쪽 다단 고원 & 이끼 절벽
      const cliffT = THREE.MathUtils.clamp((vy - 1.5) / 6.5, 0, 1);
      tmpCol.set('#4D7A3C').lerp(new THREE.Color('#8A6C4F'), cliffT * 0.65);
    } else if (reg === 'east_plain') {
      // 동쪽 야생 억새 대평원 (따뜻한 황금-올리브 초원)
      tmpCol.set('#89B24C').lerp(new THREE.Color('#C4B35B'), 0.25 + 0.15 * Math.sin(vx * 0.05 + vz * 0.04));
    } else if (reg === 'west_primeval') {
      // 서쪽 고대 바위 & 원시림 (깊은 이끼 & 부엽토)
      tmpCol.set('#4A7240').lerp(new THREE.Color('#5E4632'), 0.28 + 0.18 * Math.cos(vx * 0.06 - vz * 0.05));
    } else {
      tmpCol.set('#6BA04E');
    }
    fCols[i * 3] = tmpCol.r;
    fCols[i * 3 + 1] = tmpCol.g;
    fCols[i * 3 + 2] = tmpCol.b;
  }
  frontierGeo.setAttribute('color', new THREE.BufferAttribute(fCols, 3));
  frontierGeo.computeVertexNormals();

  const frontierMat = new THREE.MeshStandardMaterial({
    map: pbrMaps.map,
    normalMap: pbrMaps.normalMap,
    normalScale: new THREE.Vector2(1.8, 1.8),
    roughnessMap: pbrMaps.roughnessMap,
    roughness: 0.88,
    metalness: 0.02,
    vertexColors: true,
    envMapIntensity: 0.92
  });
  const frontierMesh = new THREE.Mesh(frontierGeo, frontierMat);
  frontierMesh.receiveShadow = true;
  frontierMesh.userData = { isFrontierFloor: true };
  root.add(frontierMesh);
  floorMeshes.push(frontierMesh);

  // 프론티어 야생 억새·풀잎·고사리·이끼 바위 InstancedMesh (성능 최적화 + 70% 이상 광활한 자연 생태!)
  const fGrassCount = 1600;
  const fBladeMat = createWindGrassShaderMaterial('#4A7C32');
  const fGrassInst = new THREE.InstancedMesh(getTaperedGrassBladeGeometry(), fBladeMat, fGrassCount);
  fGrassInst.frustumCulled = false;

  const silverPlumeGeo = new THREE.ConeGeometry(0.16, 1.35, 6);
  silverPlumeGeo.translate(0, 0.675, 0);
  const silverPlumeMat = new THREE.MeshStandardMaterial({ color: '#E8D69B', roughness: 0.78 });
  const silverPlumeInst = new THREE.InstancedMesh(silverPlumeGeo, silverPlumeMat, 420);
  silverPlumeInst.frustumCulled = false;

  const mossyRockMat = new THREE.MeshStandardMaterial({
    color: '#5C6B57',
    normalMap: pbrMaps.normalMap,
    normalScale: new THREE.Vector2(1.5, 1.5),
    roughness: 0.88
  });
  const mossyRockInst = new THREE.InstancedMesh(dodecaGeo, mossyRockMat, 110);
  mossyRockInst.castShadow = true;
  mossyRockInst.receiveShadow = true;
  mossyRockInst.frustumCulled = false;

  const fDummy = new THREE.Object3D();
  let fgIdx = 0;
  let spIdx = 0;
  let mrIdx = 0;
  for (let i = 0; i < fGrassCount; i++) {
    const h1 = ((i * 2654435761) >>> 0) % 10000 / 10000;
    const h2 = (((i + 7919) * 2246822519) >>> 0) % 10000 / 10000;
    const fx = (h1 - 0.5) * 290;
    const fz = (h2 - 0.5) * 290;
    if (Math.abs(fx) < halfCore + 3 && Math.abs(fz) < halfCore + 3) continue;
    const reg = getFrontierRegionAt(fx, fz);
    if (reg === 'sw_beach' && fz > 62) continue;
    const fy = getFrontierBaseHeight(fx, fz) + getCurvedDomeOffset(fx, fz);

    fDummy.position.set(fx, fy, fz);
    fDummy.rotation.set(0, h1 * Math.PI * 2, 0);
    const sc = 1.15 + (i % 5) * 0.25;
    fDummy.scale.set(sc, sc * (1.0 + (i % 3) * 0.28), sc);
    fDummy.updateMatrix();
    fGrassInst.setMatrixAt(fgIdx++, fDummy.matrix);

    if (reg === 'east_plain' && spIdx < 420 && i % 2 === 0) {
      fDummy.position.set(fx + 0.35, fy, fz - 0.25);
      fDummy.rotation.set((h2 - 0.5) * 0.22, h1 * 6.28, (h1 - 0.5) * 0.22);
      const ssc = 0.85 + (i % 4) * 0.25;
      fDummy.scale.set(ssc, ssc * 1.15, ssc);
      fDummy.updateMatrix();
      silverPlumeInst.setMatrixAt(spIdx++, fDummy.matrix);
    }

    if ((reg === 'west_primeval' || reg === 'north_plateau') && mrIdx < 110 && i % 7 === 0) {
      fDummy.position.set(fx, fy + 0.25, fz);
      fDummy.rotation.set(h1, h2 * 6.28, h1 * 0.5);
      const rsc = 1.2 + (i % 5) * 0.65;
      fDummy.scale.set(rsc * 1.2, rsc * 0.72, rsc);
      fDummy.updateMatrix();
      mossyRockInst.setMatrixAt(mrIdx++, fDummy.matrix);
    }
  }
  fGrassInst.count = fgIdx;
  fGrassInst.instanceMatrix.needsUpdate = true;
  silverPlumeInst.count = spIdx;
  silverPlumeInst.instanceMatrix.needsUpdate = true;
  mossyRockInst.count = mrIdx;
  mossyRockInst.instanceMatrix.needsUpdate = true;
  root.add(fGrassInst, silverPlumeInst, mossyRockInst);

  // 남서쪽 해안 바다 & 원거리 대양 (340m 대륙 외곽과 자연스럽게 연결!)
  const oceanGeo = new THREE.PlaneGeometry(760, 760);
  const oceanMat = new THREE.MeshPhysicalMaterial({
    map: getWaterCausticsTexture('#1D8BE0'),
    color: new THREE.Color('#1971C2'),
    roughness: 0.08,
    metalness: 0.08,
    clearcoat: 1.0,
    envMapIntensity: 1.4,
    transparent: true,
    opacity: 0.92
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.y = -1.62;
  root.add(oceanMesh);

  for (let i = 0; i < 3; i++) {
    const waveRing = new THREE.Mesh(
      new THREE.RingGeometry(156 + i * 12.0, 158.0 + i * 12.0, 64),
      new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.36 - i * 0.08, side: THREE.DoubleSide })
    );
    waveRing.rotation.x = -Math.PI / 2;
    waveRing.position.y = -1.52;
    root.add(waveRing);
    waveMeshes.push({ mesh: waveRing, baseScale: 1, baseY: -1.52, phase: i * 1.4 });
  }

  return {
    root,
    floorMeshes,
    waterfallMeshes,
    waveMeshes,
    grassWindUniforms: instGrassRes.windUniforms,
    frontierGrassWindUniforms: fBladeMat.userData.windUniforms,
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

  // STEP 3: 악마의 열매 4종은 반드시 거목 수관 아래 나뭇가지 끝단(y = 2.25m ~ 3.25m)에 2~3개씩 매달려 바람에 살랑임!
  const fruitMeshes = [];
  const fruitPool = ['fruit_swirl_purple', 'fruit_flame_coral', 'fruit_crystal_aqua', 'fruit_star_gold'];
  const hashNum = String(treeId).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const fruitId = fruitPool[hashNum % fruitPool.length];
  const hangCount = variant === 'fruit' ? 3 : 2;
  for (let f = 0; f < hangCount; f++) {
    const a = (f / hangCount) * Math.PI * 2 + (hashNum % 7) * 0.35;
    const rad = 1.55 + (f % 2) * 0.35;
    const hy = 2.35 + (f % 3) * 0.38;
    const fm = buildDevilFruitMesh(fruitId, 0.72);
    fm.position.set(Math.cos(a) * rad, hy, Math.sin(a) * rad);
    fm.userData.hangPhase = hashNum + f * 1.7;
    fm.userData.baseX = fm.position.x;
    fm.userData.baseZ = fm.position.z;
    g.add(fm);
    fruitMeshes.push(fm);
  }
  g.userData.fruitMeshes = fruitMeshes;
  g.userData.fruitId = fruitId;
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

  // STEP 4: 투박한 시퍼런 원기둥 레이저 100% 삭제 ➔ 은은한 햇살 황금 먼지 입자(Sunlit Dust Motes)로 대체!
  const dustCnt = 22;
  const dustPos = new Float32Array(dustCnt * 3);
  for (let i = 0; i < dustCnt; i++) {
    const a = (i / dustCnt) * Math.PI * 2;
    const r = 0.8 + (i % 5) * 0.48;
    dustPos[i * 3] = Math.cos(a) * r;
    dustPos[i * 3 + 1] = 0.65 + (i % 7) * 0.75;
    dustPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const sunlitDust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      size: 0.18,
      map: getStardustGlowTexture(),
      color: new THREE.Color('#FEF9C3'),
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  g.add(sunlitDust);
  g.userData.sunlitDust = sunlitDust;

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

// ==================== STEP 4: 시각 공해 100% 제거 — 고깔콘 광선·바닥 굵은 링·회전 다이아몬드 삭제 ➔ 은은한 2px 반딧불 3개! ====================
export function attachLootHighlightIndicator(group, category = 'forest', markerHeight = 0.65) {
  const palMap = {
    forest: '#A7F3D0',
    flower: '#FBCFE8',
    mineral: '#BAE6FD',
    fruit: '#FDE68A',
    water: '#7DD3FC',
    clearable: '#FEF08A'
  };
  const moteHex = palMap[category] || '#FEF9C3';

  // 아주 작고 은은한 반딧불 점 3개만 부드럽게 반짝임
  const moteArr = new Float32Array(3 * 3);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    moteArr[i * 3] = Math.cos(a) * 0.36;
    moteArr[i * 3 + 1] = 0.28 + i * 0.16;
    moteArr[i * 3 + 2] = Math.sin(a) * 0.36;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(moteArr, 3));
  const fireflies = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      size: 0.14,
      map: getStardustGlowTexture(),
      color: new THREE.Color(moteHex),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  group.add(fireflies);
  group.userData.lootFireflies = fireflies;
  return fireflies;
}

// STEP 4: 반경 2.2m 이내 가장 가까운 단 1개의 채집 대상에만 띄우는 얇은 황금 포커스 링!
export function buildProximityFocusRingMesh() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.56, 0.64, 36),
    new THREE.MeshBasicMaterial({
      color: '#FDE047',
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  g.add(ring);
  g.userData.ring = ring;
  g.visible = false;
  return g;
}

// STEP 3: 나무를 흔들어/쳐서 바닥으로 굴러떨어진 수확 가능 악마의 열매 메쉬!
export function buildDroppedDevilFruitMesh(id, fruitId = 'fruit_swirl_purple') {
  const g = new THREE.Group();
  g.userData = { interactKind: 'dropped_fruit', dropId: id, fruitId };
  addContactShadow(g, 0.85, 0.85, 0.015);
  const fm = buildDevilFruitMesh(fruitId, 0.86);
  g.add(fm);
  g.userData.fruitMesh = fm;
  attachLootHighlightIndicator(g, 'fruit', 0.55);
  return g;
}

// ==================== STEP 4: 악마의 열매 스타일 독창적 3D 소용돌이 별열매 4종 (양각 나선 문양 + 꼬불꼬불 꼭지) ====================
export function buildDevilFruitMesh(fruitId = 'fruit_swirl_purple', scale = 1.0) {
  const g = new THREE.Group();
  const specs = {
    fruit_swirl_purple: { c: '#9333EA', e: '#6B21A8', swirl: '#E9D5FF', stem: '#84CC16', shape: 'round' },
    fruit_flame_coral: { c: '#F43F5E', e: '#BE123C', swirl: '#FDE68A', stem: '#65A30D', shape: 'flame' },
    fruit_crystal_aqua: { c: '#0EA5E9', e: '#0369A1', swirl: '#E0F2FE', stem: '#38BDF8', shape: 'crystal' },
    fruit_star_gold: { c: '#EAB308', e: '#A16207', swirl: '#FFFBEB', stem: '#4ADE80', shape: 'star' }
  };
  const sp = specs[fruitId] || specs.fruit_swirl_purple;

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(sp.c),
    emissive: new THREE.Color(sp.e),
    emissiveIntensity: 0.34,
    roughness: sp.shape === 'crystal' ? 0.12 : 0.32,
    metalness: sp.shape === 'star' ? 0.35 : 0.08,
    clearcoat: 1.0,
    iridescence: 0.65
  });
  const swirlMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(sp.swirl),
    emissive: new THREE.Color(sp.c),
    emissiveIntensity: 0.45,
    roughness: 0.25
  });
  const stemMat = toonMat(sp.stem, 0.55);

  // 열매 본체 (종별 독창 실루엣!)
  if (sp.shape === 'crystal') {
    addPart(g, octGeo, bodyMat, 0, 0.30, 0, 0, 0.4, 0, 0.58, 0.72, 0.58);
  } else if (sp.shape === 'flame') {
    addPart(g, sphereGeo, bodyMat, 0, 0.28, 0, 0, 0, 0, 0.56, 0.62, 0.56);
    addPart(g, coneGeo, bodyMat, 0, 0.52, 0, 0, 0, 0, 0.40, 0.34, 0.40);
  } else if (sp.shape === 'star') {
    addPart(g, sphereGeo, bodyMat, 0, 0.30, 0, 0, 0, 0, 0.62, 0.54, 0.62);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      addPart(g, coneGeo, bodyMat, Math.cos(a) * 0.24, 0.30, Math.sin(a) * 0.24, Math.PI / 2, -a, 0, 0.18, 0.24, 0.18);
    }
  } else {
    addPart(g, sphereGeo, bodyMat, 0, 0.30, 0, 0, 0, 0, 0.58, 0.58, 0.58);
  }

  // 3D 양각 소용돌이(Swirl) 리브 6개 — 열매 표면에 입체적으로 감겨 빛남!
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2;
    const sw = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 16, Math.PI * 1.65), swirlMat);
    sw.position.set(Math.cos(a) * 0.27, 0.30 + (s % 2 === 0 ? 0.06 : -0.06), Math.sin(a) * 0.27);
    sw.lookAt(Math.cos(a) * 1.5, 0.30, Math.sin(a) * 1.5);
    g.add(sw);
  }

  // 꼬불꼬불 나선형(Curly Helical) 꼭지 + 쌍잎
  const curlPts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const ang = t * Math.PI * 3.0;
    const rad = t * 0.13;
    curlPts.push(new THREE.Vector3(Math.cos(ang) * rad, 0.56 + t * 0.34, Math.sin(ang) * rad));
  }
  const stemCurve = new THREE.CatmullRomCurve3(curlPts);
  const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 18, 0.032, 7, false), stemMat);
  stemMesh.castShadow = true;
  g.add(stemMesh);
  addPart(g, sphereGeo, toonMat('#4ADE80', 0.45), -0.14, 0.64, 0.04, 0.2, 0.2, 0.55, 0.20, 0.06, 0.10);

  g.scale.setScalar(scale);
  return g;
}

export function buildDevilFruitNodeMesh(id, fruitId = 'fruit_swirl_purple') {
  const g = new THREE.Group();
  g.userData = { interactKind: 'devil_fruit_spot', nodeId: id, fruitId };
  addContactShadow(g, 1.35, 1.35, 0.015);
  // 이끼 받침돌 위에 빛나는 악마의 열매!
  addPart(g, dodecaGeo, toonMat('#3F6248', 0.85), 0, 0.14, 0, 0.1, 0.4, 0, 0.88, 0.34, 0.85);
  const fruit = buildDevilFruitMesh(fruitId, 1.08);
  fruit.position.y = 0.26;
  g.add(fruit);
  g.userData.fruitMesh = fruit;
  attachLootHighlightIndicator(g, 'fruit', 1.75);
  return g;
}

// ==================== STEP 4: 독창적 채집물 (별빛 고목가지 · 천공 오로라 백합 · 희귀 광맥 · fish.glb) ====================
export function buildTwigNodeMesh(id) {
  // branch_starwood: 뒤틀린 고목가지 + 형광 청록 이끼 + 황금 버섯 + 호박 수액 구슬!
  const g = new THREE.Group();
  g.userData = { interactKind: 'twig_spot', nodeId: id, itemId: 'branch_starwood' };
  addContactShadow(g, 1.45, 1.45, 0.015);

  const bark = toonMat('#5C3A21', 0.82);
  const mossGlow = new THREE.MeshStandardMaterial({ color: '#2DD4BF', emissive: '#0D9488', emissiveIntensity: 0.72, roughness: 0.45 });
  const mushCap = new THREE.MeshStandardMaterial({ color: '#F59E0B', emissive: '#D97706', emissiveIntensity: 0.48, roughness: 0.35 });
  const resinMat = new THREE.MeshPhysicalMaterial({ color: '#FBBF24', emissive: '#F59E0B', emissiveIntensity: 0.55, roughness: 0.08, clearcoat: 1.0 });

  // 뒤틀린 주 가지 + 갈라진 소가지
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, 0.10, 0.12),
    new THREE.Vector3(-0.18, 0.22, -0.05),
    new THREE.Vector3(0.24, 0.18, 0.08),
    new THREE.Vector3(0.58, 0.30, -0.10)
  ]);
  const branchMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.075, 8, false), bark);
  branchMesh.castShadow = true;
  g.add(branchMesh);
  addPart(g, cylGeo, bark, -0.05, 0.28, -0.18, 0.65, 0.4, 0.48, 0.07, 0.46, 0.07);

  // 형광 청록 이끼 패치
  addPart(g, sphereGeo, mossGlow, -0.22, 0.26, -0.04, 0, 0, 0.2, 0.28, 0.10, 0.20);
  addPart(g, sphereGeo, mossGlow, 0.26, 0.22, 0.07, 0, 0.4, -0.15, 0.24, 0.09, 0.18);

  // 황금 미니 버섯 2송이
  addPart(g, cylGeo, toonMat('#FEF3C7', 0.7), 0.02, 0.29, 0.02, 0, 0, 0, 0.045, 0.16, 0.045);
  addPart(g, sphereGeo, mushCap, 0.02, 0.38, 0.02, 0, 0, 0, 0.18, 0.10, 0.18);
  addPart(g, cylGeo, toonMat('#FEF3C7', 0.7), 0.18, 0.27, 0.06, 0, 0, -0.18, 0.035, 0.12, 0.035);
  addPart(g, sphereGeo, mushCap, 0.19, 0.34, 0.06, 0, 0, -0.18, 0.13, 0.08, 0.13);

  // 영롱한 호박 수액 구슬
  addPart(g, sphereGeo, resinMat, 0.44, 0.28, -0.04, 0, 0, 0, 0.11, 0.13, 0.11);

  attachLootHighlightIndicator(g, 'forest', 1.48);
  return g;
}

export function buildWildflowerNodeMesh(id) {
  // flower_celestial: 말린 날개형 오로라 백합 + 발광 황금 수술 + 빛가루!
  const g = new THREE.Group();
  g.userData = { interactKind: 'wildflower_spot', nodeId: id, itemId: 'flower_celestial' };
  addContactShadow(g, 1.45, 1.45, 0.015);

  const stemMat = toonMat('#16A34A', 0.65);
  const petalMat = new THREE.MeshPhysicalMaterial({
    color: '#F472B6',
    emissive: '#DB2777',
    emissiveIntensity: 0.42,
    roughness: 0.22,
    iridescence: 1.0,
    clearcoat: 0.9
  });
  const wingTipMat = new THREE.MeshStandardMaterial({
    color: '#7DD3FC',
    emissive: '#0284C7',
    emissiveIntensity: 0.52,
    roughness: 0.25
  });
  const stamenMat = new THREE.MeshStandardMaterial({
    color: '#FEF08A',
    emissive: '#F59E0B',
    emissiveIntensity: 0.95
  });

  // 3송이 군락으로 구성된 오로라 백합
  const offsets = [[0, 0, 1.0], [-0.26, 0.18, 0.76], [0.24, -0.16, 0.80]];
  for (const [ox, oz, sc] of offsets) {
    const fl = new THREE.Group();
    fl.position.set(ox, 0, oz);
    fl.scale.setScalar(sc);
    addPart(fl, cylGeo, stemMat, 0, 0.28, 0, 0, 0, 0, 0.05, 0.56, 0.05);
    addPart(fl, sphereGeo, stemMat, -0.12, 0.18, 0, 0.2, 0, 0.7, 0.26, 0.06, 0.10);
    addPart(fl, sphereGeo, stemMat, 0.12, 0.22, 0.05, -0.2, 0.4, -0.7, 0.24, 0.06, 0.10);
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      addPart(fl, sphereGeo, p % 2 === 0 ? petalMat : wingTipMat, Math.cos(a) * 0.18, 0.58, Math.sin(a) * 0.18, Math.sin(a) * 0.5, -a, -Math.cos(a) * 0.5, 0.24, 0.07, 0.12);
    }
    addPart(fl, sphereGeo, stamenMat, 0, 0.62, 0, 0, 0, 0, 0.12, 0.14, 0.12);
    g.add(fl);
  }

  attachLootHighlightIndicator(g, 'flower', 1.52);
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
    emissiveIntensity: 0.48,
    roughness: 0.08,
    transmission: 0.78,
    clearcoat: 1.0,
    iridescence: 0.9
  });
  addPart(g, octGeo, gemMat, 0.06, 0.92, 0.04, 0.15, 0.3, -0.18, 0.50, 0.92, 0.50);
  addPart(g, octGeo, gemMat, -0.32, 0.72, -0.14, -0.28, 0.5, 0.32, 0.38, 0.68, 0.38);

  attachLootHighlightIndicator(g, 'mineral', 2.05);
  return g;
}

// ==================== STEP 3: 미개척 프론티어 개척 가능 오브젝트 (야생 억새덤불 · 고대 이끼바위 · 고목 그루터기) ====================
export function buildFrontierClearableMesh(id, kind = 'silvergrass_clump') {
  const g = new THREE.Group();
  g.userData = { interactKind: 'frontier_clearable', nodeId: id, clearKind: kind };
  addContactShadow(g, 2.0, 2.0, 0.02);

  if (kind === 'moss_boulder') {
    addPart(g, dodecaGeo, toonMat('#646A63', 0.88), 0, 0.55, 0, 0.3, 0.5, 0.1, 1.75, 1.15, 1.55);
    addPart(g, sphereGeo, toonMat('#2E6B3A', 0.82), 0.15, 0.98, -0.10, 0, 0, 0, 1.10, 0.36, 0.95);
    attachLootHighlightIndicator(g, 'clearable', 1.85);
  } else if (kind === 'ancient_stump') {
    addPart(g, cylGeo, toonMat('#5C3A21', 0.84), 0, 0.42, 0, 0, 0, 0, 1.25, 0.84, 1.25);
    addPart(g, cylGeo, toonMat('#B08354', 0.72), 0, 0.85, 0, 0, 0, 0, 1.12, 0.06, 1.12);
    addPart(g, sphereGeo, toonMat('#34D399', 0.6), 0.45, 0.32, 0.25, 0, 0, 0, 0.36, 0.24, 0.30);
    attachLootHighlightIndicator(g, 'forest', 1.65);
  } else if (kind === 'wild_bush') {
    const bushMat = toonMat('#2A6B36', 0.78);
    addPart(g, sphereGeo, bushMat, 0, 0.48, 0, 0, 0, 0, 1.55, 1.05, 1.45);
    addPart(g, sphereGeo, toonMat('#3F8C46', 0.74), 0.42, 0.56, 0.26, 0, 0, 0, 0.95, 0.78, 0.92);
    addPart(g, sphereGeo, toonMat('#F43F5E', 0.45), -0.35, 0.72, 0.32, 0, 0, 0, 0.16, 0.16, 0.16);
    addPart(g, sphereGeo, toonMat('#FACC15', 0.45), 0.38, 0.76, -0.12, 0, 0, 0, 0.16, 0.16, 0.16);
    attachLootHighlightIndicator(g, 'clearable', 1.65);
  } else {
    // silvergrass_clump (황금 억새 군락)
    const stalkMat = toonMat('#A3B159', 0.80);
    const plumeMat = toonMat('#EFE0A4', 0.72);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const r = 0.22 + (i % 2) * 0.22;
      addPart(g, cylGeo, stalkMat, Math.cos(a) * r, 0.52, Math.sin(a) * r, Math.sin(a) * 0.22, a, -Math.cos(a) * 0.22, 0.06, 1.08, 0.06);
      addPart(g, coneGeo, plumeMat, Math.cos(a) * (r + 0.12), 1.15, Math.sin(a) * (r + 0.12), Math.sin(a) * 0.28, a, -Math.cos(a) * 0.28, 0.18, 0.46, 0.18);
    }
    attachLootHighlightIndicator(g, 'clearable', 1.75);
  }
  return g;
}

// ==================== STEP 6: 오두막 옆 3D 모래·숯 물 정제기(Purifier) & 남서 해변 바닷물 채집 스팟 ====================
export function buildWaterPurifierMesh() {
  const g = new THREE.Group();
  g.userData = { interactKind: 'water_purifier' };
  addContactShadow(g, 2.8, 2.8, 0.02);

  const woodMat = toonMat('#7C4D2B', 0.72);
  const darkWood = toonMat('#4E2F18', 0.76);
  const stoneMat = toonMat('#64748B', 0.82);
  const glassTankMat = new THREE.MeshPhysicalMaterial({
    color: '#E0F2FE',
    roughness: 0.08,
    transmission: 0.72,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.72
  });
  const pureWaterMat = new THREE.MeshPhysicalMaterial({
    color: '#38BDF8',
    emissive: '#0284C7',
    emissiveIntensity: 0.55,
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.90
  });

  // 목조 삼각대 프레임 + 돌 받침대
  addPart(g, cylGeo, stoneMat, 0, 0.18, 0, 0, 0, 0, 2.1, 0.36, 2.1);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    addPart(g, cylGeo, darkWood, Math.cos(a) * 0.72, 1.32, Math.sin(a) * 0.72, -Math.sin(a) * 0.22, 0, Math.cos(a) * 0.22, 0.12, 2.55, 0.12);
  }

  // 상단 3단 모래·숯·자갈 투명 정제 탱크
  addPart(g, cylGeo, glassTankMat, 0, 1.82, 0, 0, 0, 0, 0.95, 1.05, 0.95);
  addPart(g, cylGeo, toonMat('#D9B982', 0.88), 0, 1.98, 0, 0, 0, 0, 0.84, 0.24, 0.84); // 고운 모래층
  addPart(g, cylGeo, toonMat('#1E293B', 0.92), 0, 1.72, 0, 0, 0, 0, 0.84, 0.24, 0.84); // 활성 숯층
  addPart(g, cylGeo, toonMat('#94A3B8', 0.85), 0, 1.48, 0, 0, 0, 0, 0.84, 0.20, 0.84); // 자갈 필터층
  addPart(g, torusGeo, woodMat, 0, 2.34, 0, Math.PI / 2, 0, 0, 1.00, 1.00, 0.16);
  addPart(g, torusGeo, woodMat, 0, 1.32, 0, Math.PI / 2, 0, 0, 1.00, 1.00, 0.16);

  // 대나무 수도꼭지 + 하단 발광 생명수 수조
  addPart(g, cylGeo, toonMat('#65A30D', 0.65), 0, 1.18, 0.56, Math.PI / 2 + 0.25, 0, 0, 0.08, 0.58, 0.08);
  addPart(g, cylGeo, woodMat, 0, 0.56, 0.68, 0, 0, 0, 0.96, 0.44, 0.96);
  const waterSurface = addPart(g, cylGeo, pureWaterMat, 0, 0.74, 0.68, 0, 0, 0, 0.84, 0.09, 0.84);
  const dripDrop = addPart(g, sphereGeo, pureWaterMat, 0, 0.96, 0.72, 0, 0, 0, 0.10, 0.16, 0.10);
  g.userData.waterSurface = waterSurface;
  g.userData.dripDrop = dripDrop;

  attachLootHighlightIndicator(g, 'water', 2.85);
  return g;
}

export function buildSeawaterSpotMesh(id) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'seawater_spot', nodeId: id };
  const poolMat = new THREE.MeshPhysicalMaterial({
    color: '#0EA5E9',
    emissive: '#0284C7',
    emissiveIntensity: 0.45,
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88
  });
  addPart(g, cylGeo, poolMat, 0, 0.06, 0, 0, 0, 0, 1.85, 0.12, 1.65);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addPart(g, dodecaGeo, toonMat('#94A3B8', 0.82), Math.cos(a) * 0.88, 0.12, Math.sin(a) * 0.78, 0.2, a, 0, 0.36, 0.22, 0.32);
  }
  attachLootHighlightIndicator(g, 'water', 1.65);
  return g;
}

// ==================== STEP 6: 중앙 세계수 주변 12그루 위성 나무 생태계 공명 (5대 독창 수형 + 5대 생동감 색상!) ====================
export function buildSatelliteResonanceTreeMesh(index, styleKey = 'umbrella_giant', colorHex = '#10B981', accentHex = '#6EE7B7', worldTreeLevel = 0) {
  const g = new THREE.Group();
  g.userData = { interactKind: 'satellite_tree', satIndex: index, styleKey };
  addContactShadow(g, 3.8, 3.8, 0.02);

  // 세계수 Lv.0~1일 때는 잠든 묘목 상태 ➔ Lv.2+부터 5대 수형과 찬란한 색상으로 극적 공명 변이!
  const awakened = worldTreeLevel >= 2;
  const growthScale = awakened ? (0.85 + (worldTreeLevel - 2) * 0.20) : 0.48;

  const trunkHex = styleKey === 'cherry_blossom' ? '#D6CFC5'
    : styleKey === 'spiral_crystal' ? '#4C3B82'
      : styleKey === 'coral_tree' ? '#9A3412'
        : '#5C3A21';
  const trunkMat = toonMat(trunkHex, 0.76);
  const foliageMat = styleKey === 'spiral_crystal'
    ? new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(awakened ? colorHex : '#3B5E46'),
      emissive: new THREE.Color(awakened ? colorHex : '#14291A'),
      emissiveIntensity: awakened ? 0.38 : 0.05,
      roughness: 0.10,
      transmission: 0.75,
      clearcoat: 1.0,
      iridescence: 1.0
    })
    : new THREE.MeshStandardMaterial({
      color: new THREE.Color(awakened ? colorHex : '#3A5E42'),
      emissive: new THREE.Color(awakened ? accentHex : '#122618'),
      emissiveIntensity: awakened ? 0.22 : 0.02,
      roughness: 0.62
    });
  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(awakened ? accentHex : '#5E8565'),
    emissive: new THREE.Color(awakened ? colorHex : '#122618'),
    emissiveIntensity: awakened ? 0.45 : 0.02,
    roughness: 0.38
  });

  if (styleKey === 'umbrella_giant') {
    // ① 우산형 거목 (넓게 펼쳐진 2층 우산 수관 + 굵은 버팀뿌리)
    addPart(g, cylGeo, trunkMat, 0, 1.85, 0, 0, 0, 0, 0.52, 3.7, 0.52);
    addPart(g, sphereGeo, foliageMat, 0, 3.75, 0, 0, 0, 0, 4.4, 1.15, 4.4);
    addPart(g, sphereGeo, accentMat, 0, 4.35, 0, 0, 0, 0, 3.1, 0.92, 3.1);
  } else if (styleKey === 'arched_willow') {
    // ② 아치형 버드나무 (휘어진 기둥 + 길게 늘어진 아쿠아 민트 버들가지 커튼!)
    const wCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.45, 1.8, 0.15),
      new THREE.Vector3(0.15, 3.4, -0.10)
    ]);
    const wTrunk = new THREE.Mesh(new THREE.TubeGeometry(wCurve, 14, 0.24, 8, false), trunkMat);
    wTrunk.castShadow = true;
    g.add(wTrunk);
    addPart(g, sphereGeo, foliageMat, 0.15, 3.65, -0.10, 0, 0, 0, 3.2, 1.5, 3.2);
    for (let v = 0; v < 8; v++) {
      const a = (v / 8) * Math.PI * 2;
      addPart(g, cylGeo, accentMat, 0.15 + Math.cos(a) * 1.25, 2.35, -0.10 + Math.sin(a) * 1.25, 0, 0, 0, 0.14, 2.25, 0.14);
    }
  } else if (styleKey === 'spiral_crystal') {
    // ③ 나선형 수정수 (나선 기둥 + 빛 굴절 프리즘 크리스탈 잎송이)
    const sPts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      sPts.push(new THREE.Vector3(Math.cos(t * 4.5) * 0.35, t * 3.8, Math.sin(t * 4.5) * 0.35));
    }
    const sTrunk = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sPts), 20, 0.22, 8, false), trunkMat);
    sTrunk.castShadow = true;
    g.add(sTrunk);
    for (let c = 0; c < 6; c++) {
      const a = (c / 6) * Math.PI * 2;
      addPart(g, octGeo, c % 2 === 0 ? foliageMat : accentMat, Math.cos(a) * 1.05, 3.1 + (c % 3) * 0.55, Math.sin(a) * 1.05, 0.3, a, 0.2, 0.95, 1.45, 0.95);
    }
    addPart(g, octGeo, accentMat, 0, 4.65, 0, 0, 0.5, 0, 1.05, 1.65, 1.05);
  } else if (styleKey === 'cherry_blossom') {
    // ④ 만개 벚꽃나무 (자작나무 흰 기둥 + 풍성한 다중 사쿠라 구름 수관 + 빛나는 꽃등)
    addPart(g, cylGeo, trunkMat, 0, 1.65, 0, 0, 0, 0.08, 0.44, 3.3, 0.44);
    const puffs = [[0, 3.6, 0, 2.6], [-1.25, 3.2, 0.55, 1.9], [1.2, 3.3, -0.5, 1.95], [0.2, 3.1, 1.15, 1.75], [-0.4, 3.4, -1.1, 1.8]];
    for (const [px, py, pz, ps] of puffs) {
      addPart(g, sphereGeo, foliageMat, px, py, pz, 0, 0, 0, ps, ps * 0.68, ps);
    }
    if (awakened) {
      const glowOrb = new THREE.MeshStandardMaterial({ color: '#FEF08A', emissive: '#F59E0B', emissiveIntensity: 0.9 });
      addPart(g, sphereGeo, glowOrb, -1.15, 2.45, 0.45, 0, 0, 0, 0.28, 0.32, 0.28);
      addPart(g, sphereGeo, glowOrb, 1.10, 2.52, -0.40, 0, 0, 0, 0.28, 0.32, 0.28);
    }
  } else {
    // ⑤ 황금 산호수 (부채꼴로 뻗는 5갈래 황금 산호 가지 + 발광 호박 구슬 열매)
    addPart(g, cylGeo, trunkMat, 0, 1.4, 0, 0, 0, 0, 0.48, 2.8, 0.48);
    for (let b = 0; b < 5; b++) {
      const a = (b / 5) * Math.PI * 2;
      addPart(g, cylGeo, foliageMat, Math.cos(a) * 0.85, 2.85, Math.sin(a) * 0.85, Math.sin(a) * 0.55, a, -Math.cos(a) * 0.55, 0.26, 2.1, 0.26);
      addPart(g, sphereGeo, accentMat, Math.cos(a) * 1.45, 3.75, Math.sin(a) * 1.45, 0, 0, 0, 1.05, 0.85, 1.05);
    }
    addPart(g, sphereGeo, foliageMat, 0, 4.15, 0, 0, 0, 0, 1.35, 1.05, 1.35);
  }

  g.scale.setScalar(growthScale);
  g.userData.awakened = awakened;
  return g;
}

// ==================== STEP 6: 발밑 3D 황금 퀘스트 내비게이션 화살표 링 & 목표 하늘 기둥(Sky Beacon) ====================
export function buildUnderfootGuideRingMesh() {
  const g = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#FDE047',
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.82, 0.96, 36), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;
  g.add(ring);

  // 목표 방향(+Z)을 가리키는 황금 3D 화살촉
  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(0, 0.46);
  arrowShape.lineTo(0.28, 0.0);
  arrowShape.lineTo(0.11, 0.04);
  arrowShape.lineTo(0.11, -0.22);
  arrowShape.lineTo(-0.11, -0.22);
  arrowShape.lineTo(-0.11, 0.04);
  arrowShape.lineTo(-0.28, 0.0);
  arrowShape.closePath();

  const arrowMesh = new THREE.Mesh(
    new THREE.ShapeGeometry(arrowShape),
    new THREE.MeshBasicMaterial({
      color: '#FEF08A',
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  arrowMesh.rotation.x = Math.PI / 2;
  arrowMesh.position.set(0, 0.11, 1.28);
  g.add(arrowMesh);

  // 발밑에서 목표 방향 앞쪽으로 이어지는 별빛 점선 가이드 도트 4개
  const trailDots = [];
  const dotMat = new THREE.MeshBasicMaterial({ color: '#FDE047', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 4; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.085 - i * 0.012, 8, 8), dotMat);
    dot.position.set(0, 0.18, 2.0 + i * 1.15);
    g.add(dot);
    trailDots.push(dot);
  }
  g.userData = { ring, arrowMesh, trailDots };
  return g;
}

export function buildSkyBeaconMesh() {
  const g = new THREE.Group();
  // 거대한 불투명 레이저 원기둥 대신 얇고 세련된 황금 퀘스트 마커 링 & 은은한 별빛 입자만 표시
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#FEF08A',
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const baseRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.08, 32), ringMat);
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.08;
  g.add(baseRing);

  const pArr = new Float32Array(12 * 3);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    pArr[i * 3] = Math.cos(a) * 0.72;
    pArr[i * 3 + 1] = 0.4 + (i % 6) * 0.55;
    pArr[i * 3 + 2] = Math.sin(a) * 0.72;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
  const beam = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.18,
      map: getStardustGlowTexture(),
      color: '#FDE047',
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  g.add(beam);

  g.userData = { beam, baseRing };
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
