// 쁘띠 플래닛(Petit Planet) — Meshy 리얼 3D player.glb 스켈레탈 캐릭터 · 1.8m 비례 대형 양손 3D 도구 · 코디 어태치먼트 · 3D 썸네일 모듈
import * as THREE from 'three';
import { DRESSUP_CATEGORIES, DRESSUP_PARTS, RADIAL_TOOLS } from './petit-catalog.js';
import { instantiateGLB, isGLBReady, PLAYER_UNIT_HEIGHT } from './petit-glb-loader.js';
import { getSoftShadowTexture } from './petit-textures.js';

const sphereGeo = new THREE.SphereGeometry(0.5, 22, 18);
const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 20);
const coneGeo = new THREE.ConeGeometry(0.5, 1, 20);
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const torusGeo = new THREE.TorusGeometry(0.5, 0.12, 12, 26);
const octGeo = new THREE.OctahedronGeometry(0.5, 0);

function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function stdMat(hex, rough = 0.68, metal = 0.06, emissive = 0x000000, emissiveIntensity = 0) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: rough,
    metalness: metal,
    emissive: new THREE.Color(emissive),
    emissiveIntensity,
    envMapIntensity: 1.1
  });
}

export function createOmbreTwoToneMaterial(hex1 = '#2D7A47', hex2 = '#FAF4E6', minY = -0.25, maxY = 0.25, opts = {}) {
  const col1 = new THREE.Color(hex1);
  const col2 = new THREE.Color(hex2);
  const mat = opts.physical
    ? new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: opts.roughness ?? 0.25,
        metalness: opts.metalness ?? 0.05,
        clearcoat: opts.clearcoat ?? 0.85,
        envMapIntensity: 1.1
      })
    : new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: opts.roughness ?? 0.68,
        metalness: opts.metalness ?? 0.05,
        envMapIntensity: 1.1
      });

  mat.userData.ombreUniforms = {
    uColTop: { value: col1 },
    uColBot: { value: col2 },
    uMinY: { value: minY },
    uMaxY: { value: maxY }
  };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uColTop = mat.userData.ombreUniforms.uColTop;
    shader.uniforms.uColBot = mat.userData.ombreUniforms.uColBot;
    shader.uniforms.uMinY = mat.userData.ombreUniforms.uMinY;
    shader.uniforms.uMaxY = mat.userData.ombreUniforms.uMaxY;

    shader.vertexShader = `varying float vOmbreLocalY;\n` + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vOmbreLocalY = position.y;`
    );

    shader.fragmentShader = `
      uniform vec3 uColTop;
      uniform vec3 uColBot;
      uniform float uMinY;
      uniform float uMaxY;
      varying float vOmbreLocalY;
    \n` + shader.fragmentShader.replace(
      'vec4 diffuseColor = vec4( diffuse, opacity );',
      `float ombreT = clamp((vOmbreLocalY - uMinY) / max(0.05, uMaxY - uMinY), 0.0, 1.0);
       vec3 ombreMix = mix(uColBot, uColTop, smoothstep(0.08, 0.92, ombreT));
       vec4 diffuseColor = vec4( diffuse * ombreMix, opacity );`
    );
  };

  mat.customProgramCacheKey = () => `ombre_twotone_v5_${opts.physical ? 'phys' : 'std'}`;
  return mat;
}

// ==================== STEP 3.2: 캐릭터 키(1.8m)에 맞춘 존재감 넘치는 대형 입체 3D 도구 ====================
const TWO_HANDED_TOOLS = new Set(['shovel', 'axe', 'watering', 'rod', 'pickaxe', 'hammer']);

export function isTwoHandedTool(toolId) {
  return TWO_HANDED_TOOLS.has(toolId);
}

export function build3DToolMesh(toolId) {
  const g = new THREE.Group();
  g.name = `tool3d_${toolId}`;

  const ashWood = stdMat('#8B5A2B', 0.68, 0.04);
  const leatherWrap = stdMat('#4A2C16', 0.76, 0.02);
  const forgedSteel = stdMat('#CBD5E1', 0.34, 0.76);
  const darkIron = stdMat('#475569', 0.42, 0.68);
  const brassTrim = stdMat('#EAB308', 0.30, 0.70);

  if (toolId === 'axe') {
    // 양손 벌목 도끼 (~1.52m)
    addMesh(g, cylGeo, ashWood, 0, 0.56, 0, 0, 0, 0, 0.075, 1.42, 0.075);
    addMesh(g, cylGeo, leatherWrap, 0, 0.12, 0, 0, 0, 0, 0.092, 0.38, 0.092);
    addMesh(g, cylGeo, leatherWrap, 0, 0.62, 0, 0, 0, 0, 0.088, 0.24, 0.088);
    addMesh(g, sphereGeo, brassTrim, 0, -0.16, 0, 0, 0, 0, 0.12, 0.10, 0.12);
    addMesh(g, boxGeo, darkIron, 0.03, 1.12, 0, 0, 0, 0, 0.20, 0.26, 0.14);
    addMesh(g, cylGeo, forgedSteel, 0.24, 1.12, 0, Math.PI / 2, 0, 0, 0.46, 0.06, 0.52);
    addMesh(g, coneGeo, brassTrim, 0, 1.32, 0, 0, 0, 0, 0.095, 0.12, 0.095);
  } else if (toolId === 'shovel') {
    // 레퍼런스 스타일 자기 키만 한 대형 양손 3D 삽 (~1.62m)
    addMesh(g, cylGeo, ashWood, 0, 0.56, 0, 0, 0, 0, 0.072, 1.28, 0.072);
    addMesh(g, cylGeo, leatherWrap, 0, 0.52, 0, 0, 0, 0, 0.086, 0.24, 0.086);
    addMesh(g, cylGeo, leatherWrap, -0.09, -0.08, 0, 0, 0, 0.35, 0.05, 0.20, 0.05);
    addMesh(g, cylGeo, leatherWrap, 0.09, -0.08, 0, 0, 0, -0.35, 0.05, 0.20, 0.05);
    addMesh(g, cylGeo, brassTrim, 0, -0.17, 0, 0, 0, Math.PI / 2, 0.058, 0.26, 0.058);
    addMesh(g, cylGeo, brassTrim, 0, 1.16, 0, 0, 0, 0, 0.105, 0.12, 0.105);
    addMesh(g, boxGeo, forgedSteel, 0, 1.36, 0.02, 0.12, 0, 0, 0.42, 0.42, 0.05);
    addMesh(g, coneGeo, forgedSteel, 0, 1.62, 0.04, 0.14, Math.PI / 4, 0, 0.44, 0.26, 0.06);
  } else if (toolId === 'watering') {
    const canMat = new THREE.MeshPhysicalMaterial({ color: '#2589F5', roughness: 0.28, metalness: 0.15, clearcoat: 0.85, envMapIntensity: 1.1 });
    addMesh(g, cylGeo, canMat, 0, 0.38, 0.05, 0, 0, 0, 0.46, 0.50, 0.42);
    addMesh(g, torusGeo, brassTrim, 0, 0.62, 0.05, Math.PI / 2, 0, 0, 0.44, 0.44, 0.18);
    addMesh(g, torusGeo, stdMat('#FAF5E8', 0.45), 0, 0.52, -0.10, 0, Math.PI / 2, 0, 0.50, 0.52, 0.22);
    addMesh(g, cylGeo, canMat, 0, 0.62, 0.38, 0.85, 0, 0, 0.11, 0.64, 0.11);
    addMesh(g, coneGeo, brassTrim, 0, 0.84, 0.65, -0.72, 0, 0, 0.28, 0.16, 0.28);
  } else if (toolId === 'rod') {
    const bamboo = stdMat('#B57F3D', 0.52, 0.08);
    addMesh(g, cylGeo, leatherWrap, 0, 0.12, 0, 0, 0, 0, 0.082, 0.44, 0.082);
    addMesh(g, cylGeo, bamboo, 0, 0.78, 0, 0, 0, 0, 0.055, 1.05, 0.055);
    addMesh(g, cylGeo, bamboo, 0, 1.56, 0.05, 0.08, 0, 0, 0.032, 0.78, 0.032);
    addMesh(g, cylGeo, brassTrim, 0.075, 0.32, 0.05, 0, 0, Math.PI / 2, 0.16, 0.085, 0.16);
    addMesh(g, sphereGeo, stdMat('#EF4444', 0.3), 0, 1.05, 0.34, 0, 0, 0, 0.13, 0.15, 0.13);
    addMesh(g, sphereGeo, stdMat('#FFFFFF', 0.3), 0, 0.98, 0.34, 0, 0, 0, 0.12, 0.10, 0.12);
  } else if (toolId === 'hammer') {
    const mallet = stdMat('#9A5B2E', 0.56, 0.08);
    addMesh(g, cylGeo, ashWood, 0, 0.50, 0, 0, 0, 0, 0.075, 1.22, 0.075);
    addMesh(g, cylGeo, leatherWrap, 0, 0.12, 0, 0, 0, 0, 0.092, 0.34, 0.092);
    addMesh(g, cylGeo, mallet, 0, 1.06, 0, Math.PI / 2, 0, 0, 0.34, 0.58, 0.34);
    addMesh(g, cylGeo, brassTrim, 0, 1.06, 0.29, Math.PI / 2, 0, 0, 0.355, 0.065, 0.355);
    addMesh(g, cylGeo, forgedSteel, 0, 1.06, -0.29, Math.PI / 2, 0, 0, 0.355, 0.065, 0.355);
  } else if (toolId === 'pickaxe') {
    const gemBlade = new THREE.MeshPhysicalMaterial({
      color: '#38BDF8',
      emissive: '#0284C7',
      emissiveIntensity: 0.28,
      roughness: 0.12,
      clearcoat: 1.0,
      iridescence: 0.9,
      envMapIntensity: 1.2
    });
    addMesh(g, cylGeo, ashWood, 0, 0.54, 0, 0, 0, 0, 0.075, 1.32, 0.075);
    addMesh(g, cylGeo, leatherWrap, 0, 0.12, 0, 0, 0, 0, 0.092, 0.36, 0.092);
    addMesh(g, boxGeo, brassTrim, 0, 1.10, 0, 0, 0, 0, 0.18, 0.18, 0.18);
    addMesh(g, coneGeo, gemBlade, 0, 1.08, 0.34, Math.PI * 0.56, 0, 0, 0.16, 0.58, 0.14);
    addMesh(g, coneGeo, gemBlade, 0, 1.08, -0.34, -Math.PI * 0.56, 0, 0, 0.16, 0.58, 0.14);
    addMesh(g, octGeo, gemBlade, 0, 1.28, 0, 0, 0, 0, 0.18, 0.24, 0.18);
  } else if (toolId === 'seed_bag') {
    const burlap = stdMat('#C99E67', 0.80);
    addMesh(g, sphereGeo, burlap, 0, 0.20, 0.04, 0, 0, 0, 0.40, 0.44, 0.36);
    addMesh(g, torusGeo, stdMat('#2D7A47', 0.6), 0, 0.38, 0.04, Math.PI / 2, 0, 0, 0.24, 0.24, 0.18);
    addMesh(g, sphereGeo, stdMat('#FACC15', 0.35), 0, 0.22, 0.22, 0, 0, 0, 0.13, 0.16, 0.06);
  } else {
    const glove = stdMat('#FAF5E8', 0.68);
    addMesh(g, sphereGeo, glove, 0, 0.16, 0, 0, 0, 0, 0.26, 0.30, 0.20);
    addMesh(g, cylGeo, stdMat('#2D7A47', 0.6), 0, 0.0, 0, 0, 0, 0, 0.24, 0.11, 0.20);
  }
  return g;
}

export function normalizeAvatarState(raw = {}) {
  const parts = {
    hair: raw?.parts?.hair || 'leaf_pixie',
    face: raw?.parts?.face || 'emerald_forest',
    dress: raw?.parts?.dress || 'none',
    top: raw?.parts?.top || 'vest_shirt',
    bottom: raw?.parts?.bottom || 'wide_cargo',
    socks: raw?.parts?.socks || 'knee_stripe',
    shoes: raw?.parts?.shoes || 'chunky_sneakers',
    acc: raw?.parts?.acc || 'explorer_cap'
  };

  const defaultDyes = {};
  for (const cat of Object.keys(DRESSUP_PARTS)) {
    const found = DRESSUP_PARTS[cat].find((p) => p.id === parts[cat]) || DRESSUP_PARTS[cat][0];
    defaultDyes[cat] = [found?.baseC1 || '#2D7A47', found?.baseC2 || '#FAF4E6'];
  }

  const dyes = {};
  for (const cat of Object.keys(defaultDyes)) {
    const saved = raw?.dyes?.[cat];
    dyes[cat] = Array.isArray(saved) && saved.length >= 2
      ? [saved[0] || defaultDyes[cat][0], saved[1] || defaultDyes[cat][1]]
      : [...defaultDyes[cat]];
  }

  return {
    skinHex: raw?.skinHex || '#FFE4CE',
    parts,
    dyes
  };
}

// STEP 2 & STEP 5: 별빛 연금술사/개척자 시그니처 장비(고글 베레모 · 비대칭 스카프 · 발광 포션병 · 별빛 요정) + 입체 3D 모자/배낭
function buildStarlightAlchemistGear(cfg) {
  const gear = new THREE.Group();
  const H = PLAYER_UNIT_HEIGHT;

  // 1) 비대칭 별빛 스카프 (목 칼라 + 앞뒤 비대칭 펄럭이는 스카프 자락)
  const scarfMat = createOmbreTwoToneMaterial('#1D4ED8', '#38BDF8', -0.25, 0.25, { roughness: 0.58 });
  const goldTrimMat = stdMat('#FBBF24', 0.30, 0.72);
  addMesh(gear, torusGeo, scarfMat, 0, H * 0.695, 0.01, Math.PI / 2 + 0.10, 0, 0, 0.36, 0.34, 0.34);

  const scarfTailPivot = new THREE.Group();
  scarfTailPivot.position.set(0.09, H * 0.68, -0.14);
  addMesh(scarfTailPivot, boxGeo, scarfMat, 0.02, -0.20, -0.04, 0.22, 0.14, 0.08, 0.14, 0.44, 0.035);
  addMesh(scarfTailPivot, boxGeo, goldTrimMat, 0.02, -0.41, -0.08, 0.22, 0.14, 0.08, 0.15, 0.045, 0.04);
  addMesh(scarfTailPivot, boxGeo, scarfMat, -0.09, -0.13, -0.03, 0.18, -0.12, -0.12, 0.10, 0.28, 0.03);
  gear.add(scarfTailPivot);

  // 2) 허리 가죽 벨트 + 발광 연금술 포션 병 (유리 플라스크 + 청록·황금 발광 액체)
  const beltMat = stdMat('#5C3A21', 0.68, 0.08);
  addMesh(gear, torusGeo, beltMat, 0, H * 0.49, 0, Math.PI / 2, 0, 0, 0.39, 0.36, 0.22);
  addMesh(gear, boxGeo, goldTrimMat, 0, H * 0.49, 0.19, 0, 0, 0, 0.11, 0.08, 0.04);

  const potionGrp = new THREE.Group();
  potionGrp.position.set(-0.21, H * 0.45, 0.06);
  potionGrp.rotation.z = 0.22;
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#E0F2FE',
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.72,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.85
  });
  const glowLiquidMat = new THREE.MeshStandardMaterial({
    color: '#38BDF8',
    emissive: '#0EA5E9',
    emissiveIntensity: 0.95,
    roughness: 0.2
  });
  addMesh(potionGrp, sphereGeo, glassMat, 0, -0.05, 0, 0, 0, 0, 0.14, 0.15, 0.14);
  addMesh(potionGrp, sphereGeo, glowLiquidMat, 0, -0.065, 0, 0, 0, 0, 0.105, 0.10, 0.105);
  addMesh(potionGrp, cylGeo, glassMat, 0, 0.045, 0, 0, 0, 0, 0.055, 0.07, 0.055);
  addMesh(potionGrp, cylGeo, stdMat('#A16207', 0.8), 0, 0.09, 0, 0, 0, 0, 0.048, 0.04, 0.048);
  gear.add(potionGrp);

  // 3) 어깨 위를 부유하며 질주 시 따라오는 3D 별빛 요정(Star Wisp Companion)
  const wispGrp = new THREE.Group();
  wispGrp.position.set(0.46, H * 0.88, -0.08);
  const wispCoreMat = new THREE.MeshStandardMaterial({
    color: '#FEF08A',
    emissive: '#F59E0B',
    emissiveIntensity: 1.15,
    roughness: 0.12
  });
  const wispHaloMat = new THREE.MeshBasicMaterial({
    color: '#7DD3FC',
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide
  });
  const wispCore = addMesh(wispGrp, new THREE.OctahedronGeometry(0.11, 0), wispCoreMat, 0, 0, 0, 0, 0, 0, 1.0, 1.35, 1.0);
  const wispRing = addMesh(wispGrp, torusGeo, wispHaloMat, 0, 0, 0, Math.PI / 2.6, 0.4, 0, 0.34, 0.34, 0.18);
  const wispAura = addMesh(
    wispGrp,
    sphereGeo,
    new THREE.MeshBasicMaterial({ color: '#FEF08A', transparent: true, opacity: 0.24, depthWrite: false }),
    0, 0, 0, 0, 0, 0, 0.42, 0.42, 0.42
  );
  gear.add(wispGrp);

  return { gear, scarfTailPivot, wispGrp, wispCore, wispRing, wispAura, potionGrp };
}

// 입체 3D 모자·고글 베레모·화관·배낭 코디 파츠 어태치먼트 (정수리 굴곡에 딱 맞게 밀착 — 납작한 원반 금지!)
function buildWardrobeAttachments(cfg) {
  const group = new THREE.Group();
  const accId = cfg.parts.acc || 'explorer_cap';
  if (accId === 'none') return group;

  const H = PLAYER_UNIT_HEIGHT;
  const [accC1, accC2] = cfg.dyes.acc || ['#2D7A47', '#FAF4E6'];
  const accMat = createOmbreTwoToneMaterial(accC1, accC2, -0.15, 0.22, { roughness: 0.64 });
  const brassMat = stdMat('#EAB308', 0.28, 0.76);
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: '#38BDF8',
    emissive: '#0284C7',
    emissiveIntensity: 0.38,
    roughness: 0.08,
    clearcoat: 1.0
  });

  if (accId === 'explorer_cap') {
    // STEP 2 시그니처: 고글 달린 입체 탐험가 베레모 (정수리 밀착 돔 + 가죽 밴드 + 황동 고글 렌즈 2구!)
    addMesh(group, sphereGeo, accMat, 0, H * 0.945, -0.02, 0.10, 0, -0.10, 0.56, 0.28, 0.54);
    addMesh(group, torusGeo, stdMat('#5C3A21', 0.72), 0, H * 0.895, -0.01, Math.PI / 2 + 0.08, 0, 0, 0.49, 0.48, 0.22);
    addMesh(group, cylGeo, brassMat, 0.02, H * 1.07, -0.03, 0, 0, -0.12, 0.045, 0.07, 0.045);
    // 이마 위 입체 황동 고글
    for (const sx of [-0.095, 0.095]) {
      addMesh(group, torusGeo, brassMat, sx, H * 0.915, 0.215, 0, sx * 0.7, 0, 0.13, 0.13, 0.30);
      addMesh(group, cylGeo, lensMat, sx, H * 0.915, 0.22, Math.PI / 2, 0, sx * 0.7, 0.11, 0.025, 0.11);
    }
    addMesh(group, boxGeo, brassMat, 0, H * 0.915, 0.225, 0, 0, 0, 0.07, 0.025, 0.03);
  } else if (accId === 'straw_bonnet') {
    // 입체 돔 크라운 + 자연스럽게 곡면 처리된 밀짚 챙 + 리본 매듭
    addMesh(group, sphereGeo, accMat, 0, H * 0.955, 0, -0.05, 0, 0, 0.48, 0.30, 0.46);
    addMesh(group, torusGeo, accMat, 0, H * 0.905, 0, Math.PI / 2 - 0.05, 0, 0, 0.64, 0.62, 0.22);
    addMesh(group, torusGeo, stdMat(accC2, 0.55), 0, H * 0.925, 0, Math.PI / 2 - 0.05, 0, 0, 0.47, 0.45, 0.16);
    addMesh(group, boxGeo, stdMat(accC2, 0.55), 0.18, H * 0.92, -0.15, 0.3, 0.5, 0.2, 0.08, 0.22, 0.025);
  } else if (accId === 'sprout_beret') {
    // 폭신한 입체 베레모 + 곡선 줄기 + 쌍잎 새싹
    addMesh(group, sphereGeo, accMat, 0.02, H * 0.955, -0.01, 0.08, 0, -0.12, 0.56, 0.26, 0.54);
    addMesh(group, torusGeo, stdMat(accC2, 0.6), 0, H * 0.90, -0.01, Math.PI / 2 + 0.06, 0, 0, 0.48, 0.46, 0.18);
    addMesh(group, cylGeo, stdMat('#15803D', 0.6), 0.02, H * 1.08, 0, 0, 0, -0.18, 0.03, 0.14, 0.03);
    addMesh(group, sphereGeo, stdMat('#4ADE80', 0.45), 0.10, H * 1.13, 0, 0, 0, -0.5, 0.15, 0.07, 0.08);
    addMesh(group, sphereGeo, stdMat('#22C55E', 0.45), -0.05, H * 1.12, 0.03, 0, 0, 0.45, 0.13, 0.06, 0.07);
  } else if (accId === 'flower_crown') {
    // 풍성한 덩굴 화관 + 8송이 입체 꽃봉오리 & 잎사귀
    addMesh(group, torusGeo, stdMat('#166534', 0.68), 0, H * 0.92, 0.01, Math.PI / 2 - 0.08, 0, 0, 0.52, 0.50, 0.22);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const fx = Math.cos(a) * 0.26;
      const fz = Math.sin(a) * 0.25;
      addMesh(group, sphereGeo, stdMat(i % 2 === 0 ? accC2 : '#FBCFE8', 0.42), fx, H * 0.94, fz, 0, a, 0, 0.11, 0.08, 0.11);
      addMesh(group, sphereGeo, stdMat('#FEF08A', 0.35), fx * 1.04, H * 0.95, fz * 1.04, 0, 0, 0, 0.045, 0.045, 0.045);
    }
  } else if (accId === 'star_backpack') {
    // 입체 캔버스 탐험 배낭 (본체 + 둥근 덮개 + 측면 포켓 + 멜빵 끈 + 황금 별 버클 + 말린 침낭 롤!)
    addMesh(group, boxGeo, accMat, 0, H * 0.56, -0.22, 0, 0, 0, 0.36, 0.40, 0.20);
    addMesh(group, sphereGeo, accMat, 0, H * 0.74, -0.21, 0, 0, 0, 0.36, 0.16, 0.21);
    addMesh(group, boxGeo, stdMat('#5C3A21', 0.7), -0.19, H * 0.52, -0.21, 0, 0, 0, 0.07, 0.18, 0.14);
    addMesh(group, boxGeo, stdMat('#5C3A21', 0.7), 0.19, H * 0.52, -0.21, 0, 0, 0, 0.07, 0.18, 0.14);
    addMesh(group, cylGeo, stdMat(accC2, 0.65), 0, H * 0.80, -0.22, 0, 0, Math.PI / 2, 0.11, 0.42, 0.11);
    addMesh(group, new THREE.OctahedronGeometry(0.065, 0), brassMat, 0, H * 0.61, -0.33, 0, 0, 0, 1, 1, 0.5);
  }
  return group;
}

// ==================== STEP 0.1 & STEP 6.1: 100% Meshy player.glb / player_tpose.glb 기반 아바타 빌더 ====================
export function buildPetitPlanetStylizedAvatar(rawAvatarCfg, worldScale = 1.0, withShadow = true, isStudioView = false) {
  const cfg = normalizeAvatarState(rawAvatarCfg);
  const root = new THREE.Group();

  if (withShadow) {
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.45, 1.45),
      new THREE.MeshBasicMaterial({ map: getSoftShadowTexture(), transparent: true, opacity: 0.88, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.02;
    root.add(sh);
  }

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  // 스튜디오와 인게임 모두 자연스럽게 팔을 내린 스켈레탈 클립이 내장된 player.glb를 최우선 로드 (T-포즈 방지!)
  const preferredKey = isGLBReady('player') ? 'player' : 'player_tpose';
  const glbInst = instantiateGLB(preferredKey, 1.0) || instantiateGLB('player_tpose', 1.0);

  // 양손 대각선 대형 도구 파지 캐리어 (가슴·허리 앞 y=0.78m 에서 우하단 ➔ 좌상단 대각선 파지!)
  const toolCarrier = new THREE.Group();
  toolCarrier.position.set(0.18, PLAYER_UNIT_HEIGHT * 0.44, 0.28);
  toolCarrier.rotation.set(0.32, -0.28, 0.62);
  bodyPivot.add(toolCarrier);

  // 머리 위 작물 수확 자랑 소켓 (crop.glb 우선 활용!)
  const overheadPrizeSocket = new THREE.Group();
  overheadPrizeSocket.position.set(0, PLAYER_UNIT_HEIGHT * 1.08, 0.12);
  overheadPrizeSocket.visible = false;
  const glbCrop = instantiateGLB('crop', 0.75);
  if (glbCrop) {
    overheadPrizeSocket.add(glbCrop.wrapper);
  } else {
    addMesh(overheadPrizeSocket, sphereGeo, stdMat('#EAB308', 0.45), 0, 0.15, 0, 0, 0, 0, 0.34, 0.34, 0.34);
  }
  bodyPivot.add(overheadPrizeSocket);

  if (glbInst) {
    bodyPivot.add(glbInst.wrapper);

    // 코디 스튜디오에서 유저가 메인/투톤 염색 색상을 커스텀한 경우 GLB PBR 셰이더 유니폼에 부드러운 투톤 틴트 반영!
    const activeTopDye = cfg.parts.dress !== 'none' ? cfg.dyes.dress : cfg.dyes.top;
    const isCustomDyed = activeTopDye && (activeTopDye[0] !== '#2F764A' || activeTopDye[1] !== '#FAF5E8');
    if (isCustomDyed) {
      glbInst.rawClone.traverse((n) => {
        if (!n.isMesh) return;
        const mats = Array.isArray(n.material) ? n.material : [n.material];
        mats.forEach((m) => {
          if (m?.userData?.aoUniforms) {
            m.userData.aoUniforms.uTintColA.value.set(activeTopDye[0]);
            m.userData.aoUniforms.uTintColB.value.set(activeTopDye[1]);
            m.userData.aoUniforms.uTintMix.value = 0.42;
          }
        });
      });
    }

    const wardAttach = buildWardrobeAttachments(cfg);
    bodyPivot.add(wardAttach);

    const alchGear = buildStarlightAlchemistGear(cfg);
    bodyPivot.add(alchGear.gear);

    // 스켈레탈 본 초기 포즈 백업 (액션 스윙 후 깔끔하게 원위치 복원)
    const boneRest = {};
    if (glbInst.rigBones) {
      for (const [bk, bone] of Object.entries(glbInst.rigBones)) {
        if (bone) boneRest[bk] = bone.rotation.clone();
      }
    }

    root.scale.setScalar(worldScale);
    root.userData.glbRig = {
      isGLB: true,
      bodyPivot,
      glbInst,
      boneRest,
      toolCarrier,
      overheadPrizeSocket,
      alchGear,
      equippedToolId: null,
      lastAnimMs: 0
    };
    root.userData.toolSocket = toolCarrier;
    return root;
  }

  // GLB 비동기 로드 완료 전 0.3초 동안만 잠시 표시되는 최소 실루엣 홀더 (로드 즉시 player.glb로 100% 교체됨)
  const loadingSil = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.28, 0.95, 8, 16),
    new THREE.MeshStandardMaterial({ color: '#2D7A47', roughness: 0.75, transparent: true, opacity: 0.35 })
  );
  loadingSil.position.y = 0.82;
  bodyPivot.add(loadingSil);

  const alchGearFallback = buildStarlightAlchemistGear(cfg);
  bodyPivot.add(alchGearFallback.gear);

  root.scale.setScalar(worldScale);
  root.userData.glbRig = {
    isGLB: false,
    bodyPivot,
    glbInst: null,
    boneRest: {},
    toolCarrier,
    overheadPrizeSocket,
    alchGear: alchGearFallback,
    equippedToolId: null,
    lastAnimMs: 0
  };
  root.userData.toolSocket = toolCarrier;
  return root;
}

// ==================== STEP 2: 2단계 가속(걷기 0~1.1s ➔ 전력 질주 >=1.1s) 스켈레탈 애니메이션 + 스카프·별빛 요정 동역학 ====================
export function applyAvatarJointAnimation(avatarMesh, animState = {}, nowMs = 0) {
  const rig = avatarMesh?.userData?.glbRig;
  if (!rig) return;

  const t = nowMs * 0.001;
  const dt = rig.lastAnimMs > 0 ? Math.min(0.05, Math.max(0.001, (nowMs - rig.lastAnimMs) * 0.001)) : 0.016;
  rig.lastAnimMs = nowMs;

  const {
    moving = false,
    sprintFactor = 0,
    turnBank = 0,
    bobPhase = 0,
    actionType = null,
    actionProg = 0,
    studioIdle = false,
    waveTimer = 0,
    activeTool = 'hand'
  } = animState;

  const sp = THREE.MathUtils.clamp(sprintFactor, 0, 1);

  // 대형 3D 도구 실시간 교체 장착
  if (rig.equippedToolId !== activeTool) {
    rig.equippedToolId = activeTool;
    while (rig.toolCarrier.children.length) {
      rig.toolCarrier.remove(rig.toolCarrier.children[0]);
    }
    if (activeTool && activeTool !== 'hand' && !studioIdle) {
      rig.toolCarrier.add(build3DToolMesh(activeTool));
    }
  }
  rig.toolCarrier.visible = Boolean(!studioIdle && activeTool && activeTool !== 'hand' && actionType !== 'pickup_celebrate');
  rig.overheadPrizeSocket.visible = false;

  rig.bodyPivot.position.set(0, 0, 0);
  rig.bodyPivot.rotation.set(0, 0, 0);

  // 별빛 스카프 자락 펄럭임 & 별빛 요정(Star Wisp) 궤도·질주 추종 애니메이션
  const ag = rig.alchGear;
  if (ag) {
    if (ag.scarfTailPivot) {
      const windPush = moving ? (0.32 + sp * 0.82) : 0.08;
      const flutter = Math.sin(t * (moving ? 9.5 + sp * 7.5 : 2.6)) * (moving ? (0.14 + sp * 0.22) : 0.04);
      ag.scarfTailPivot.rotation.x = windPush + flutter;
      ag.scarfTailPivot.rotation.z = Math.cos(t * (moving ? 7.5 : 2.0)) * (0.08 + sp * 0.14) - turnBank * 0.45;
    }
    if (ag.wispGrp) {
      const targetX = 0.46 - sp * 0.14 + Math.sin(t * 1.9) * 0.07;
      const targetY = PLAYER_UNIT_HEIGHT * 0.88 + Math.sin(t * 3.1) * 0.09 - sp * 0.06;
      const targetZ = -0.08 - sp * 0.48 + Math.cos(t * 2.1) * 0.06;
      ag.wispGrp.position.x = THREE.MathUtils.lerp(ag.wispGrp.position.x, targetX, Math.min(1, dt * 8));
      ag.wispGrp.position.y = THREE.MathUtils.lerp(ag.wispGrp.position.y, targetY, Math.min(1, dt * 8));
      ag.wispGrp.position.z = THREE.MathUtils.lerp(ag.wispGrp.position.z, targetZ, Math.min(1, dt * 8));
      if (ag.wispCore) ag.wispCore.rotation.y += dt * (2.2 + sp * 3.8);
      if (ag.wispRing) {
        ag.wispRing.rotation.z += dt * (2.6 + sp * 4.2);
        ag.wispRing.rotation.x = Math.PI / 2.6 + Math.sin(t * 2.4) * 0.25;
      }
    }
  }

  const glbInst = rig.glbInst;
  const bones = glbInst?.rigBones || {};

  // 1) 스켈레탈 AnimationMixer 업데이트 (STEP 2: 0~1.1s 걷기 walkAction ➔ >=1.1s 전력 질주 runAction 크로스페이드!)
  if (glbInst?.mixer) {
    if (studioIdle) {
      if (glbInst.walkAction) {
        glbInst.walkAction.setEffectiveWeight(1.0);
        glbInst.walkAction.setEffectiveTimeScale(0.0);
        glbInst.walkAction.time = 0.22;
      }
      if (glbInst.runAction) glbInst.runAction.setEffectiveWeight(0.0);
      glbInst.mixer.update(0.0001);
    } else if (moving && !actionType) {
      if (glbInst.runAction && glbInst.walkAction) {
        const runW = THREE.MathUtils.smoothstep(sp, 0.05, 0.95);
        glbInst.walkAction.setEffectiveWeight(1.0 - runW);
        glbInst.walkAction.setEffectiveTimeScale(1.05 + sp * 0.35);
        glbInst.runAction.setEffectiveWeight(runW);
        glbInst.runAction.setEffectiveTimeScale(1.18 + sp * 0.36);
      } else if (glbInst.walkAction) {
        glbInst.walkAction.setEffectiveWeight(1.0);
        glbInst.walkAction.setEffectiveTimeScale(1.05 + sp * 0.72);
      }
      glbInst.mixer.update(dt);
    } else {
      if (glbInst.walkAction) {
        glbInst.walkAction.setEffectiveWeight(1.0);
        glbInst.walkAction.setEffectiveTimeScale(0.0);
        glbInst.walkAction.time = 0.22;
      }
      if (glbInst.runAction) glbInst.runAction.setEffectiveWeight(0.0);
      glbInst.mixer.update(0.0001);
    }
  }

  // 본 기본 회전(팔을 자연스럽게 내린 0.22s 휴식 포즈) 복원 후 상체 파지·액션 포즈 블렌딩
  for (const [bk, restRot] of Object.entries(rig.boneRest)) {
    if (bones[bk] && !moving) {
      bones[bk].rotation.copy(restRot);
    }
  }

  if (studioIdle) {
    // 코디 스튜디오: 정면 대기 호흡 + 팔을 자연스럽게 내린 자세 + 고개 까딱임 + 손 흔들기
    rig.bodyPivot.position.y = Math.sin(t * 2.2) * 0.014;
    if (bones.head) {
      bones.head.rotation.y = (rig.boneRest.head?.y || 0) + Math.sin(t * 0.9) * 0.08;
      bones.head.rotation.z = (rig.boneRest.head?.z || 0) + Math.sin(t * 1.4) * 0.04;
    }
    if (waveTimer > 0 && bones.rightArm) {
      bones.rightArm.rotation.z = (rig.boneRest.rightArm?.z || 0) + 0.85 + Math.sin(t * 14) * 0.25;
    }
    return;
  }

  // STEP 2: 걷기(경쾌한 바운스) ➔ 질주(15°~18° 전방 기울임 + 턴 뱅킹 + 역동적 상하 바운스) 동역학!
  if (moving && !actionType) {
    const strideBounce = Math.abs(Math.sin(bobPhase)) * (0.045 + sp * 0.085);
    rig.bodyPivot.position.y = strideBounce;
    // 질주 시 16.5° (0.29 rad) 전방 기울임 + 코너링 뱅킹(turnBank)
    rig.bodyPivot.rotation.x = 0.04 + sp * 0.26;
    rig.bodyPivot.rotation.z = THREE.MathUtils.clamp(-turnBank * (0.14 + sp * 0.16), -0.24, 0.24);
    if (bones.spine) {
      bones.spine.rotation.x += sp * 0.10;
    }
  }

  // 양손 대형 도구 대각선 파지 기본 스탠스 & 질주 시 양손 질주 파지!
  const twoHand = isTwoHandedTool(activeTool);
  if (twoHand) {
    const idleBob = Math.sin(t * 2.4) * 0.025;
    const runSwing = moving ? Math.sin(bobPhase) * (0.05 + sp * 0.10) : 0;
    rig.toolCarrier.position.set(0.16 + sp * 0.04, PLAYER_UNIT_HEIGHT * (0.43 - sp * 0.04) + idleBob, 0.30 + sp * 0.08);
    rig.toolCarrier.rotation.set(0.28 + sp * 0.26 + runSwing, -0.24 - sp * 0.18, 0.58 + sp * 0.14);
    if (!moving && bones.rightArm && bones.leftArm) {
      bones.rightArm.rotation.x = (rig.boneRest.rightArm?.x || 0) - 0.55;
      bones.leftArm.rotation.x = (rig.boneRest.leftArm?.x || 0) - 0.65;
      bones.leftArm.rotation.y = (rig.boneRest.leftArm?.y || 0) + 0.38;
    }
  } else {
    const runSwing = moving ? Math.sin(bobPhase) * (0.06 + sp * 0.14) : 0;
    rig.toolCarrier.position.set(0.22, PLAYER_UNIT_HEIGHT * 0.46, 0.26);
    rig.toolCarrier.rotation.set(0.45 + runSwing, 0, 0);
  }

  if (!actionType) return;
  const p = THREE.MathUtils.clamp(actionProg, 0, 1);

  if (actionType === 'pickup_celebrate') {
    if (p < 0.45) {
      const k = Math.sin((p / 0.45) * Math.PI);
      rig.bodyPivot.position.y = -0.22 * k;
      rig.bodyPivot.rotation.x = 0.48 * k;
    } else {
      const k = Math.sin(((p - 0.45) / 0.55) * Math.PI);
      rig.bodyPivot.position.y = 0.14 * k;
      rig.bodyPivot.rotation.x = -0.10 * k;
      if (bones.rightArm) bones.rightArm.rotation.x = -2.2 * k;
      if (bones.leftArm) bones.leftArm.rotation.x = -2.2 * k;
      rig.overheadPrizeSocket.visible = k > 0.20;
      rig.overheadPrizeSocket.scale.setScalar(Math.min(1, k * 1.35));
    }
  } else if (actionType === 'axe_chop') {
    const swing = p < 0.36
      ? -THREE.MathUtils.lerp(0, 1.05, p / 0.36)
      : THREE.MathUtils.lerp(-1.05, 1.25, Math.min(1, (p - 0.36) / 0.34));
    rig.bodyPivot.rotation.y = -swing * 0.52;
    rig.bodyPivot.rotation.x = Math.max(0, swing * 0.28);
    rig.toolCarrier.position.set(0.14 - swing * 0.22, PLAYER_UNIT_HEIGHT * 0.48 - swing * 0.15, 0.36);
    rig.toolCarrier.rotation.set(0.35 + swing * 0.95, -0.20 - swing * 0.45, 0.42);
  } else if (actionType === 'shovel_dig') {
    if (p < 0.46) {
      const k = p / 0.46;
      rig.bodyPivot.position.y = -0.14 * k;
      rig.bodyPivot.rotation.x = 0.38 * k;
      rig.toolCarrier.position.set(0.12, PLAYER_UNIT_HEIGHT * (0.42 - 0.16 * k), 0.36 + 0.18 * k);
      rig.toolCarrier.rotation.set(0.95 * k + 0.35, -0.15, 0.38);
    } else {
      const k = Math.sin(((p - 0.46) / 0.54) * Math.PI);
      rig.bodyPivot.rotation.x = 0.38 - 0.55 * k;
      rig.toolCarrier.position.set(0.12, PLAYER_UNIT_HEIGHT * (0.28 + 0.26 * k), 0.50);
      rig.toolCarrier.rotation.set(1.25 - 1.35 * k, -0.15, 0.38);
    }
  } else if (actionType === 'seed_scatter') {
    const sway = Math.sin(p * Math.PI * 5);
    rig.bodyPivot.rotation.x = 0.26 * Math.sin(p * Math.PI);
    rig.toolCarrier.position.set(0.20 + sway * 0.16, PLAYER_UNIT_HEIGHT * 0.45, 0.38);
  } else if (actionType === 'water_pour') {
    const tilt = Math.sin(p * Math.PI);
    const sway = Math.sin(p * Math.PI * 4) * 0.14;
    rig.bodyPivot.rotation.x = 0.22 * tilt;
    rig.bodyPivot.rotation.y = sway;
    rig.toolCarrier.position.set(0.08, PLAYER_UNIT_HEIGHT * 0.46, 0.44);
    rig.toolCarrier.rotation.set(0.82 * tilt + 0.25, sway, 0.15);
  } else if (actionType === 'rod_fish') {
    if (p < 0.36) {
      const k = p / 0.36;
      rig.toolCarrier.rotation.set(-0.95 * k + 0.3, -0.1, 0.25);
    } else if (p < 0.72) {
      rig.toolCarrier.rotation.set(0.65, -0.1, 0.20);
    } else {
      const yank = Math.sin(((p - 0.72) / 0.28) * Math.PI);
      rig.bodyPivot.rotation.x = -0.24 * yank;
      rig.toolCarrier.rotation.set(0.65 - 1.25 * yank, -0.1, 0.20);
    }
  } else if (actionType === 'pickaxe_mine' || actionType === 'hammer_build') {
    const hit = p < 0.42
      ? -THREE.MathUtils.lerp(0, 1.35, p / 0.42)
      : THREE.MathUtils.lerp(-1.35, 0.95, Math.min(1, (p - 0.42) / 0.28));
    rig.bodyPivot.rotation.x = Math.max(-0.18, hit * 0.34);
    rig.toolCarrier.position.set(0.10, PLAYER_UNIT_HEIGHT * (0.50 - hit * 0.12), 0.38);
    rig.toolCarrier.rotation.set(0.45 + hit * 0.95, -0.12, 0.25);
  }
}

// ==================== 오프스크린 3D 썸네일 렌더러 (도구 8종 & 코디 파츠 아이콘) ====================
const toolIconDataUrls = new Map();
const partThumbDataUrls = new Map();
const generatedPartCats = new Set();
let thumbsGenerated = false;

function withThumbRenderer(fn) {
  if (typeof document === 'undefined') return;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ren = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
    ren.setSize(128, 128);
    ren.outputColorSpace = THREE.SRGBColorSpace;
    ren.toneMapping = THREE.ACESFilmicToneMapping;
    ren.toneMappingExposure = 1.08;

    const sc = new THREE.Scene();
    sc.add(new THREE.AmbientLight(0xffffff, 0.52));
    const key = new THREE.DirectionalLight(0xFFF8EA, 2.2);
    key.position.set(3, 5, 4);
    sc.add(key);
    sc.add(new THREE.HemisphereLight(0x88C8FF, 0x1E4628, 0.85));

    const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 20);
    fn(ren, sc, cam, canvas);

    ren.forceContextLoss();
    ren.dispose();
  } catch (_) {}
}

export function ensure3DThumbnailsGenerated() {
  if (thumbsGenerated) return { toolIconDataUrls, partThumbDataUrls };
  thumbsGenerated = true;

  withThumbRenderer((ren, sc, cam, canvas) => {
    for (const tool of RADIAL_TOOLS) {
      const holder = new THREE.Group();
      const mesh = build3DToolMesh(tool.id);
      const box = new THREE.Box3().setFromObject(mesh);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxD = Math.max(size.x, size.y, size.z, 0.4);
      mesh.position.sub(center);
      holder.add(mesh);
      holder.rotation.set(0.28, -0.58, -0.42);
      sc.add(holder);

      cam.position.set(0, 0.05, maxD * 1.85);
      cam.lookAt(0, 0, 0);
      ren.render(sc, cam);
      toolIconDataUrls.set(tool.id, canvas.toDataURL('image/png'));
      sc.remove(holder);
    }
  });

  return { toolIconDataUrls, partThumbDataUrls };
}

function buildPartPreviewIconMesh(catId, part) {
  const g = new THREE.Group();
  const mat = createOmbreTwoToneMaterial(part.baseC1 || '#2D7A47', part.baseC2 || '#FAF4E6', -0.25, 0.25, { roughness: 0.58 });
  if (catId === 'hair') {
    addMesh(g, sphereGeo, mat, 0, 0.06, 0, 0, 0, 0, 0.54, 0.48, 0.52);
    addMesh(g, coneGeo, mat, -0.22, -0.10, 0.08, Math.PI, 0, -0.15, 0.16, 0.34, 0.16);
    addMesh(g, coneGeo, mat, 0.22, -0.10, 0.08, Math.PI, 0, 0.15, 0.16, 0.34, 0.16);
  } else if (catId === 'face') {
    const iris = createOmbreTwoToneMaterial(part.baseC1 || '#1E6B4B', part.baseC2 || '#8CE8B5', -0.15, 0.15, { physical: true });
    addMesh(g, sphereGeo, stdMat('#FFFFFF', 0.2), -0.16, 0, 0, 0, 0, 0, 0.24, 0.28, 0.10);
    addMesh(g, sphereGeo, iris, -0.16, 0, 0.03, 0, 0, 0, 0.19, 0.23, 0.09);
    addMesh(g, sphereGeo, stdMat('#FFFFFF', 0.2), 0.16, 0, 0, 0, 0, 0, 0.24, 0.28, 0.10);
    addMesh(g, sphereGeo, iris, 0.16, 0, 0.03, 0, 0, 0, 0.19, 0.23, 0.09);
  } else if (catId === 'shoes') {
    addMesh(g, boxGeo, stdMat('#FFFFFF', 0.45), -0.15, -0.08, 0, 0, 0.2, 0, 0.22, 0.06, 0.36);
    addMesh(g, sphereGeo, mat, -0.15, 0, 0, 0, 0.2, 0, 0.21, 0.16, 0.34);
    addMesh(g, boxGeo, stdMat('#FFFFFF', 0.45), 0.15, -0.08, 0, 0, -0.2, 0, 0.22, 0.06, 0.36);
    addMesh(g, sphereGeo, mat, 0.15, 0, 0, 0, -0.2, 0, 0.21, 0.16, 0.34);
  } else if (catId === 'socks') {
    addMesh(g, cylGeo, mat, -0.13, 0, 0, 0, 0, 0, 0.16, 0.42, 0.16);
    addMesh(g, cylGeo, mat, 0.13, 0, 0, 0, 0, 0, 0.16, 0.42, 0.16);
  } else if (catId === 'acc') {
    if (part.slot === 'bag') {
      addMesh(g, boxGeo, mat, 0, 0, 0, 0.1, 0.35, 0, 0.42, 0.46, 0.24);
    } else {
      addMesh(g, sphereGeo, mat, 0, 0.04, 0, -0.1, 0.2, 0, 0.56, 0.28, 0.54);
      addMesh(g, cylGeo, stdMat(part.baseC2 || '#FAF4E6', 0.5), 0, -0.05, 0.14, 0.15, 0, 0, 0.52, 0.04, 0.40);
    }
  } else if (catId === 'bottom') {
    addMesh(g, cylGeo, mat, -0.12, -0.04, 0, 0, 0, 0, 0.22, 0.36, 0.22);
    addMesh(g, cylGeo, mat, 0.12, -0.04, 0, 0, 0, 0, 0.22, 0.36, 0.22);
    addMesh(g, boxGeo, stdMat('#5C3A21', 0.55), 0, 0.14, 0, 0, 0, 0, 0.46, 0.06, 0.26);
  } else {
    addMesh(g, cylGeo, mat, 0, 0.04, 0, 0, 0, 0, 0.44, 0.46, 0.30);
    addMesh(g, coneGeo, mat, 0, -0.16, 0, 0, 0, 0, 0.62, 0.32, 0.48);
  }
  return g;
}

function ensureCategoryPartThumbs(catId) {
  if (!catId || generatedPartCats.has(catId)) return;
  generatedPartCats.add(catId);

  withThumbRenderer((ren, sc, cam, canvas) => {
    const list = DRESSUP_PARTS[catId] || [];
    cam.position.set(0.18, 0.12, 1.35);
    cam.lookAt(0, 0, 0);
    for (const part of list) {
      const m = buildPartPreviewIconMesh(catId, part);
      sc.add(m);
      ren.render(sc, cam);
      partThumbDataUrls.set(`${catId}:${part.id}`, canvas.toDataURL('image/png'));
      sc.remove(m);
    }
  });
}

export function getTool3DThumb(toolId) {
  ensure3DThumbnailsGenerated();
  return toolIconDataUrls.get(toolId) || '';
}

export function getPart3DThumb(catId, partId) {
  ensureCategoryPartThumbs(catId);
  return partThumbDataUrls.get(`${catId}:${partId}`) || '';
}
