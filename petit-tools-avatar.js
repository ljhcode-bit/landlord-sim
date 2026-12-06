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

// STEP 2: 몸통 관통 도넛(TorusGeometry)·옆구리 구체·거대 UFO 원반 100% 영구 삭제!
// 어깨 옆 공중에 부드럽게 부유하는 3D 별빛 요정(Star Wisp Companion)만 깔끔하게 유지
function buildStarWispCompanion() {
  const gear = new THREE.Group();
  const H = PLAYER_UNIT_HEIGHT;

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
  const wispCore = addMesh(wispGrp, new THREE.OctahedronGeometry(0.095, 0), wispCoreMat, 0, 0, 0, 0, 0, 0, 1.0, 1.35, 1.0);
  const wispRing = addMesh(wispGrp, torusGeo, wispHaloMat, 0, 0, 0, Math.PI / 2.6, 0.4, 0, 0.28, 0.28, 0.14);
  const wispAura = addMesh(
    wispGrp,
    sphereGeo,
    new THREE.MeshBasicMaterial({ color: '#FEF08A', transparent: true, opacity: 0.22, depthWrite: false }),
    0, 0, 0, 0, 0, 0, 0.36, 0.36, 0.36
  );
  gear.add(wispGrp);

  return { gear, scarfTailPivot: null, wispGrp, wispCore, wispRing, wispAura };
}

// ==================== STEP 2.3: 캐릭터 머리 실측(Head-Slice BBox) 측정기 ====================
function measureAvatarHeadSlice(wrapper) {
  wrapper.updateMatrixWorld(true);
  const fullBox = new THREE.Box3().setFromObject(wrapper);
  const fullH = Math.max(0.5, fullBox.max.y - fullBox.min.y);
  const minY = fullBox.min.y;
  const maxY = fullBox.max.y;

  let headMinX = Infinity, headMaxX = -Infinity;
  let headMinZ = Infinity, headMaxZ = -Infinity;
  let headTopY = -Infinity;
  let torsoBackZ = -0.15;
  let localMinY = Infinity, localMaxY = -Infinity;

  const tmpV = new THREE.Vector3();
  const invRoot = new THREE.Matrix4().copy(wrapper.matrixWorld).invert();

  wrapper.traverse((n) => {
    if (!n.isMesh || !n.geometry?.attributes?.position) return;
    const posAttr = n.geometry.attributes.position;
    const matToWrapper = new THREE.Matrix4().multiplyMatrices(invRoot, n.matrixWorld);
    const step = Math.max(1, Math.floor(posAttr.count / 1800));
    for (let i = 0; i < posAttr.count; i += step) {
      const ly = posAttr.getY(i);
      if (ly < localMinY) localMinY = ly;
      if (ly > localMaxY) localMaxY = ly;

      tmpV.set(posAttr.getX(i), ly, posAttr.getZ(i)).applyMatrix4(matToWrapper);
      const normY = (tmpV.y - minY) / fullH;
      if (normY >= 0.76 && normY <= 0.99) {
        if (tmpV.x < headMinX) headMinX = tmpV.x;
        if (tmpV.x > headMaxX) headMaxX = tmpV.x;
        if (tmpV.z < headMinZ) headMinZ = tmpV.z;
        if (tmpV.z > headMaxZ) headMaxZ = tmpV.z;
        if (tmpV.y > headTopY) headTopY = tmpV.y;
      } else if (normY >= 0.48 && normY <= 0.66) {
        if (tmpV.z < torsoBackZ) torsoBackZ = tmpV.z;
      }
    }
  });

  const validHead = Number.isFinite(headMinX) && headMaxX > headMinX;
  const actualHeadWidth = validHead ? THREE.MathUtils.clamp(headMaxX - headMinX, 0.24, 0.56) : 0.36;
  const headCenterX = validHead ? (headMinX + headMaxX) * 0.5 : 0;
  const headCenterZ = validHead ? (headMinZ + headMaxZ) * 0.5 : 0;
  const resolvedTopY = Number.isFinite(headTopY) ? headTopY : maxY;

  return {
    minY,
    maxY,
    height: fullH,
    localMinY: Number.isFinite(localMinY) ? localMinY : 0,
    localHeight: Number.isFinite(localMaxY) && localMaxY > localMinY ? (localMaxY - localMinY) : fullH,
    actualHeadWidth,
    headCenterX,
    headCenterZ,
    headTopY: resolvedTopY,
    torsoBackZ: THREE.MathUtils.clamp(torsoBackZ, -0.32, -0.09)
  };
}

// ==================== STEP 2.2: 부위별 3D 높이 슬라이스 코디 셰이더(normY) 실시간 적용 ====================
function applyWardrobeHeightSliceShader(glbInst, cfg, metrics) {
  if (!glbInst?.rawClone) return;
  const p = cfg.parts || {};
  const d = cfg.dyes || {};

  const isDress = p.dress && p.dress !== 'none';
  const topDyes = isDress ? (d.dress || ['#2F764A', '#FAF5E8']) : (d.top || ['#2F764A', '#FAF5E8']);
  const botDyes = isDress ? (d.dress || ['#2F764A', '#FAF5E8']) : (d.bottom || ['#C7A982', '#EBE0CE']);
  const hairDyes = d.hair || ['#4A3427', '#8C6239'];
  const faceDyes = d.face || ['#1E6B4B', '#8CE8B5'];
  const sockDyes = d.socks || ['#FFFFFF', '#2D7A47'];
  const shoeDyes = d.shoes || ['#FFFFFF', '#2D7A47'];

  const hairChanged = p.hair !== 'leaf_pixie' || hairDyes[0] !== '#4A3427' || hairDyes[1] !== '#8C6239';
  const faceChanged = p.face !== 'emerald_forest' || faceDyes[0] !== '#1E6B4B' || faceDyes[1] !== '#8CE8B5';
  const topChanged = isDress || p.top !== 'vest_shirt' || topDyes[0] !== '#2F764A' || topDyes[1] !== '#FAF5E8';
  const botChanged = isDress || p.bottom !== 'wide_cargo' || botDyes[0] !== '#C7A982' || botDyes[1] !== '#EBE0CE';
  const sockChanged = p.socks !== 'knee_stripe' || sockDyes[0] !== '#FFFFFF' || sockDyes[1] !== '#2D7A47';
  const shoeChanged = p.shoes !== 'chunky_sneakers' || shoeDyes[0] !== '#FFFFFF' || shoeDyes[1] !== '#2D7A47';

  const botPattern = (p.bottom === 'pleated_skirt' || p.bottom === 'denim_mini') ? 1.0 : 0.0;
  const topPattern = (p.top === 'knit_cardigan' || p.top === 'sailor_collar' || p.dress === 'overall_jumper') ? 1.0 : 0.0;

  glbInst.rawClone.traverse((n) => {
    if (!n.isMesh) return;
    const mats = Array.isArray(n.material) ? n.material : [n.material];
    mats.forEach((m) => {
      const u = m?.userData?.aoUniforms;
      if (!u) return;
      u.uWardrobeEnabled.value = 1.0;
      u.uSliceMinY.value = metrics.localMinY;
      u.uSliceHeight.value = metrics.localHeight;

      u.uHairColA.value.set(hairDyes[0]);
      u.uHairColB.value.set(hairDyes[1]);
      u.uHairMix.value = hairChanged ? 0.82 : 0.0;

      u.uEyeColA.value.set(faceDyes[0]);
      u.uEyeColB.value.set(faceDyes[1]);
      u.uFaceMix.value = faceChanged ? 0.92 : 0.0;

      u.uTopColA.value.set(topDyes[0]);
      u.uTopColB.value.set(topDyes[1]);
      u.uTopMix.value = topChanged ? 0.86 : 0.0;
      u.uTopPattern.value = topPattern;

      u.uBottomColA.value.set(botDyes[0]);
      u.uBottomColB.value.set(botDyes[1]);
      u.uBottomMix.value = botChanged ? 0.86 : 0.0;
      u.uBottomPattern.value = botPattern;

      u.uSocksColA.value.set(sockDyes[0]);
      u.uSocksColB.value.set(sockDyes[1]);
      u.uSocksMix.value = (p.socks === 'bare_legs') ? 0.0 : (sockChanged ? 0.85 : 0.0);

      u.uShoesColA.value.set(shoeDyes[0]);
      u.uShoesColB.value.set(shoeDyes[1]);
      u.uShoesMix.value = shoeChanged ? 0.86 : 0.0;
    });
  });
}

// ==================== STEP 2.3: Head-Slice 실측 기반 1:1 정밀 피팅 모자·배낭 어태치먼트 ====================
function buildWardrobeAttachments(cfg, metrics) {
  const group = new THREE.Group();
  const accId = cfg.parts.acc || 'none';
  if (accId === 'none') return group;

  const [accC1, accC2] = cfg.dyes.acc || ['#2D7A47', '#FAF4E6'];
  const accMat = createOmbreTwoToneMaterial(accC1, accC2, -0.15, 0.22, { roughness: 0.64 });
  const trimMat = stdMat(accC2, 0.52);
  const brassMat = stdMat('#EAB308', 0.28, 0.76);
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: '#38BDF8',
    emissive: '#0284C7',
    emissiveIntensity: 0.35,
    roughness: 0.08,
    clearcoat: 1.0
  });

  // 가방: 등판 실측 위치에 1:1 비율 밀착
  if (accId === 'star_backpack') {
    const bag = new THREE.Group();
    addMesh(bag, boxGeo, accMat, 0, 0, 0, 0, 0, 0, 0.28, 0.32, 0.14);
    addMesh(bag, sphereGeo, accMat, 0, 0.14, 0.01, 0, 0, 0, 0.28, 0.12, 0.15);
    addMesh(bag, boxGeo, stdMat('#5C3A21', 0.72), -0.15, -0.02, 0, 0, 0, 0, 0.05, 0.14, 0.10);
    addMesh(bag, boxGeo, stdMat('#5C3A21', 0.72), 0.15, -0.02, 0, 0, 0, 0, 0.05, 0.14, 0.10);
    addMesh(bag, new THREE.OctahedronGeometry(0.045, 0), brassMat, 0, 0.03, -0.08, 0, 0, 0, 1, 1, 0.45);
    bag.position.set(0, metrics.minY + metrics.height * 0.56, metrics.torsoBackZ - 0.06);
    group.add(bag);
    return group;
  }

  // 모자류: 원점(0,0,0) 기준으로 정밀 조형 후 actualHeadWidth * 1.08 로 1:1 자동 정규화 및 y = headTopY - hatHeight * 0.42 깊숙이 밀착!
  const hat = new THREE.Group();
  if (accId === 'explorer_cap') {
    // 둥글고 컴팩트한 탐험가 캡 + 이마 위 정밀 고글 (거대 UFO 원반 완전 제거!)
    const capDome = new THREE.SphereGeometry(0.5, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58);
    addMesh(hat, capDome, accMat, 0, 0, 0, 0.06, 0, 0, 1.0, 0.68, 1.02);
    // 앞챙 (곡면 챙)
    const brim = new THREE.SphereGeometry(0.46, 20, 12, -Math.PI * 0.35, Math.PI * 0.70, Math.PI * 0.42, Math.PI * 0.18);
    addMesh(hat, brim, trimMat, 0, 0.02, 0.22, 0.24, 0, 0, 0.92, 0.35, 0.76);
    // 이마 위 컴팩트 고글 2구
    for (const sx of [-0.18, 0.18]) {
      addMesh(hat, new THREE.TorusGeometry(0.11, 0.024, 10, 20), brassMat, sx, 0.16, 0.46, 0, sx * 0.5, 0, 1, 1, 1);
      addMesh(hat, cylGeo, lensMat, sx, 0.16, 0.465, Math.PI / 2, 0, sx * 0.5, 0.18, 0.03, 0.18);
    }
    addMesh(hat, boxGeo, brassMat, 0, 0.16, 0.48, 0, 0, 0, 0.14, 0.035, 0.03);
  } else if (accId === 'straw_bonnet') {
    const crown = new THREE.SphereGeometry(0.42, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55);
    addMesh(hat, crown, accMat, 0, 0.04, 0, 0, 0, 0, 1.0, 0.85, 1.0);
    const brim = new THREE.ConeGeometry(0.66, 0.16, 28, 1, true);
    addMesh(hat, brim, accMat, 0, 0.03, 0, 0, 0, 0, 1.0, 1.0, 1.0);
    addMesh(hat, new THREE.TorusGeometry(0.42, 0.042, 10, 28), trimMat, 0, 0.11, 0, Math.PI / 2, 0, 0, 1, 1, 1);
  } else if (accId === 'sprout_beret') {
    const dome = new THREE.SphereGeometry(0.52, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56);
    addMesh(hat, dome, accMat, 0.04, 0.02, -0.02, 0.08, 0, -0.14, 1.06, 0.54, 1.02);
    addMesh(hat, cylGeo, stdMat('#15803D', 0.6), 0.02, 0.34, 0, 0, 0, -0.15, 0.04, 0.18, 0.04);
    addMesh(hat, sphereGeo, stdMat('#4ADE80', 0.45), 0.12, 0.42, 0, 0, 0, -0.5, 0.22, 0.09, 0.11);
    addMesh(hat, sphereGeo, stdMat('#22C55E', 0.45), -0.08, 0.40, 0.03, 0, 0, 0.45, 0.19, 0.08, 0.10);
  } else if (accId === 'flower_crown') {
    addMesh(hat, new THREE.TorusGeometry(0.46, 0.048, 10, 28), stdMat('#166534', 0.68), 0, 0.06, 0, Math.PI / 2, 0, 0, 1, 1, 1);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const fx = Math.cos(a) * 0.46;
      const fz = Math.sin(a) * 0.46;
      addMesh(hat, sphereGeo, stdMat(i % 2 === 0 ? accC2 : '#FBCFE8', 0.42), fx, 0.09, fz, 0, a, 0, 0.16, 0.12, 0.16);
      addMesh(hat, sphereGeo, stdMat('#FEF08A', 0.35), fx * 1.03, 0.11, fz * 1.03, 0, 0, 0, 0.06, 0.06, 0.06);
    }
  }

  // Head-Slice 1:1 자동 스케일 정규화 (hatWidth === actualHeadWidth * 1.08, y === headTopY - hatHeight * 0.42)
  hat.updateMatrixWorld(true);
  const rawHatBox = new THREE.Box3().setFromObject(hat);
  const rawHatSize = rawHatBox.getSize(new THREE.Vector3());
  const rawHatWidth = Math.max(0.1, rawHatSize.x);
  const targetWidth = metrics.actualHeadWidth * (accId === 'straw_bonnet' ? 1.24 : 1.08);
  const scaleFactor = targetWidth / rawHatWidth;
  hat.scale.setScalar(scaleFactor);
  hat.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(hat);
  const hatHeight = scaledBox.max.y - scaledBox.min.y;
  const hatCenter = scaledBox.getCenter(new THREE.Vector3());
  hat.position.set(
    metrics.headCenterX - hatCenter.x,
    metrics.headTopY - (hatHeight * 0.42) - scaledBox.min.y,
    metrics.headCenterZ - hatCenter.z
  );
  group.add(hat);
  return group;
}

// ==================== STEP 2: 100% Meshy player.glb + 부위별 높이 슬라이스 코디 셰이더 + 1:1 Head-Slice 피팅 아바타 빌더 ====================
export function buildPetitPlanetStylizedAvatar(rawAvatarCfg, worldScale = 1.0, withShadow = true, isStudioView = false) {
  const cfg = normalizeAvatarState(rawAvatarCfg);
  const root = new THREE.Group();

  if (withShadow) {
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.35, 1.35),
      new THREE.MeshBasicMaterial({ map: getSoftShadowTexture(), transparent: true, opacity: 0.88, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.02;
    root.add(sh);
  }

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const preferredKey = isGLBReady('player') ? 'player' : 'player_tpose';
  const glbInst = instantiateGLB(preferredKey, 1.0) || instantiateGLB('player_tpose', 1.0);

  const toolCarrier = new THREE.Group();
  toolCarrier.position.set(0.18, PLAYER_UNIT_HEIGHT * 0.44, 0.28);
  toolCarrier.rotation.set(0.32, -0.28, 0.62);
  bodyPivot.add(toolCarrier);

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

    // 1) 실제 머리·몸통 버텍스 실측 (Head-Slice BBox)
    const headMetrics = measureAvatarHeadSlice(glbInst.wrapper);

    // 2) 부위별 3D 높이 슬라이스 코디 셰이더 즉시 적용 (헤어·얼굴/렌즈·상의·하의·양말·신발 100% 실제 변경!)
    applyWardrobeHeightSliceShader(glbInst, cfg, headMetrics);

    // 3) 1:1 실측 기반 모자·가방 정밀 피팅 장착
    const wardAttach = buildWardrobeAttachments(cfg, headMetrics);
    bodyPivot.add(wardAttach);

    // 4) 몸통 관통 없는 어깨 위 별빛 요정(Star Wisp) 동반자
    const alchGear = isStudioView ? null : buildStarWispCompanion();
    if (alchGear) bodyPivot.add(alchGear.gear);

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
      headMetrics,
      equippedToolId: null,
      lastAnimMs: 0
    };
    root.userData.toolSocket = toolCarrier;
    return root;
  }

  const loadingSil = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.28, 0.95, 8, 16),
    new THREE.MeshStandardMaterial({ color: '#2D7A47', roughness: 0.75, transparent: true, opacity: 0.35 })
  );
  loadingSil.position.y = 0.82;
  bodyPivot.add(loadingSil);

  const alchGearFallback = isStudioView ? null : buildStarWispCompanion();
  if (alchGearFallback) bodyPivot.add(alchGearFallback.gear);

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

// STEP 5: 우하단 [도구링] / [맨손] 알약 도형 완전 퇴출 ➔ 고해상도 일러스트 손바닥/도구 아이콘!
function drawIllustratedHandIcon() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  // 따뜻한 금빛 오라
  const aura = ctx.createRadialGradient(128, 128, 22, 128, 128, 118);
  aura.addColorStop(0, 'rgba(254, 240, 138, 0.48)');
  aura.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(128, 138);
  ctx.rotate(-0.12);

  // 손목 소매 커프스 (포레스트 그린 + 골드 라인)
  ctx.fillStyle = '#1E5631';
  ctx.strokeStyle = '#E8C67A';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-42, 46, 84, 34, 14);
  ctx.fill();
  ctx.stroke();

  // 손바닥 & 5개 손가락 (탐험가 가죽/크림 장갑)
  const skinGrad = ctx.createLinearGradient(-46, -86, 46, 54);
  skinGrad.addColorStop(0, '#FFF6E8');
  skinGrad.addColorStop(0.65, '#F9D7B2');
  skinGrad.addColorStop(1, '#E6B282');
  ctx.fillStyle = skinGrad;
  ctx.strokeStyle = '#7C4D2B';
  ctx.lineWidth = 5.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 엄지
  ctx.beginPath();
  ctx.ellipse(-48, 4, 14, 30, -0.58, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 검지·중지·약지·소지
  const fingers = [
    [-30, -56, 12, 34, -0.14],
    [-8, -68, 12.5, 38, -0.02],
    [15, -62, 12, 35, 0.08],
    [35, -42, 10.5, 28, 0.22]
  ];
  for (const [fx, fy, rx, ry, rot] of fingers) {
    ctx.beginPath();
    ctx.ellipse(fx, fy, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 손바닥 본체
  ctx.beginPath();
  ctx.roundRect(-42, -30, 84, 82, 28);
  ctx.fill();
  ctx.stroke();

  // 손바닥 중앙 황금 별빛 엠블럼
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(8, 8);
  ctx.lineTo(26, 14);
  ctx.lineTo(8, 20);
  ctx.lineTo(0, 38);
  ctx.lineTo(-8, 20);
  ctx.lineTo(-26, 14);
  ctx.lineTo(-8, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 반짝임 스파클 2개
  ctx.fillStyle = '#FEF08A';
  for (const [sx, sy, sr] of [[194, 58, 9], [56, 72, 6.5]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  return c.toDataURL('image/png');
}

export function ensure3DThumbnailsGenerated() {
  if (thumbsGenerated) return { toolIconDataUrls, partThumbDataUrls };
  thumbsGenerated = true;

  // 맨손은 고해상도 일러스트 손바닥 아이콘으로 교체 (알약 도형 완전 제거!)
  toolIconDataUrls.set('hand', drawIllustratedHandIcon());

  withThumbRenderer((ren, sc, cam, canvas) => {
    for (const tool of RADIAL_TOOLS) {
      if (tool.id === 'hand') continue;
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

// STEP 2.3: 좌측 코디 카탈로그 마카롱/네모 상자 썸네일 퇴출 ➔ 실제 의상·모자·렌즈·신발 고해상도 일러스트!
function drawPartIllustration(catId, part) {
  const c = document.createElement('canvas');
  c.width = 200;
  c.height = 200;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 200, 200);

  const c1 = part.baseC1 || '#2D7A47';
  const c2 = part.baseC2 || '#FAF4E6';
  const grad = ctx.createLinearGradient(40, 25, 160, 175);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (part.isNone) {
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(100, 100, 52, 0, Math.PI * 2);
    ctx.moveTo(64, 64);
    ctx.lineTo(136, 136);
    ctx.stroke();
    ctx.restore();
    return c.toDataURL('image/png');
  }

  if (catId === 'hair') {
    // 옴브레 헤어 일러스트
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#2B1D12';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(100, 88, 56, Math.PI, 0);
    ctx.bezierCurveTo(166, 108, 164, 158, 144, 170);
    ctx.lineTo(132, 132);
    ctx.quadraticCurveTo(100, 108, 68, 132);
    ctx.lineTo(56, 170);
    ctx.bezierCurveTo(36, 158, 34, 108, 44, 88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 앞머리 하이라이트 아치
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(100, 84, 38, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  } else if (catId === 'face') {
    // 선명한 컬러렌즈 눈동자 한 쌍 + 반사광 하이라이트
    for (const cx of [64, 136]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(cx, 104, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const ig = ctx.createLinearGradient(cx, 74, cx, 134);
      ig.addColorStop(0, c1);
      ig.addColorStop(1, c2);
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.ellipse(cx, 106, 20, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(cx, 104, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx - 8, 92, 6, 0, Math.PI * 2);
      ctx.arc(cx + 7, 114, 3.5, 0, Math.PI * 2);
      ctx.fill();
      // 속눈썹 라인
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx, 104, 29, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
  } else if (catId === 'top' || catId === 'dress') {
    // 셔츠/조끼/원피스 실루엣
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(72, 36);
    ctx.lineTo(128, 36);
    ctx.lineTo(170, 68);
    ctx.lineTo(150, 98);
    ctx.lineTo(136, 86);
    if (catId === 'dress') {
      ctx.lineTo(158, 174);
      ctx.lineTo(42, 174);
      ctx.lineTo(64, 86);
    } else {
      ctx.lineTo(138, 166);
      ctx.lineTo(62, 166);
      ctx.lineTo(64, 86);
    }
    ctx.lineTo(50, 98);
    ctx.lineTo(30, 68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 카라 & 단추 디테일
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(74, 36);
    ctx.lineTo(100, 68);
    ctx.lineTo(126, 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (catId === 'bottom') {
    // 반바지 / 치마 실루엣
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(52, 42);
    ctx.lineTo(148, 42);
    ctx.lineTo(160, 162);
    ctx.lineTo(108, 162);
    ctx.lineTo(100, 108);
    ctx.lineTo(92, 162);
    ctx.lineTo(40, 162);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 가죽 벨트 허리띠
    ctx.fillStyle = '#5C3A21';
    ctx.fillRect(52, 42, 96, 16);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(92, 43, 16, 14);
  } else if (catId === 'socks') {
    // 양말 한 쌍
    for (const ox of [-26, 26]) {
      ctx.fillStyle = c1;
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(100 + ox - 18, 36, 36, 98, 14);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(100 + ox + 10, 144, 28, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c2;
      ctx.fillRect(100 + ox - 16, 54, 32, 10);
      ctx.fillRect(100 + ox - 16, 70, 32, 8);
    }
  } else if (catId === 'shoes') {
    // 운동화 / 워커부츠 측면 일러스트
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(42, 86);
    ctx.lineTo(86, 76);
    ctx.lineTo(118, 106);
    ctx.quadraticCurveTo(164, 108, 168, 138);
    ctx.lineTo(36, 138);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 하얀 밑창
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(32, 136, 140, 22, 10);
    ctx.fill();
    ctx.stroke();
  } else if (catId === 'acc') {
    if (part.slot === 'bag') {
      // 탐험가 캔버스 배낭
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#3E2716';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.roundRect(46, 46, 108, 124, 24);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.roundRect(54, 48, 92, 46, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EAB308';
      ctx.beginPath();
      ctx.arc(100, 94, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (part.id === 'flower_crown') {
      // 들꽃 화관
      ctx.strokeStyle = '#166534';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.ellipse(100, 106, 62, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const fx = 100 + Math.cos(a) * 60;
        const fy = 106 + Math.sin(a) * 32;
        ctx.fillStyle = i % 2 === 0 ? c2 : '#FBCFE8';
        ctx.beginPath();
        ctx.arc(fx, fy, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(fx, fy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (part.id === 'straw_bonnet') {
      // 밀짚 썬햇
      ctx.fillStyle = c1;
      ctx.strokeStyle = '#7C4D2B';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(100, 128, 76, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(100, 114, 46, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c2;
      ctx.fillRect(54, 106, 92, 16);
    } else {
      // 탐험가 캡 / 새싹 베레모
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(100, 112, 54, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.ellipse(116, 116, 56, 16, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (part.id === 'explorer_cap') {
        for (const gx of [78, 118]) {
          ctx.fillStyle = '#38BDF8';
          ctx.strokeStyle = '#EAB308';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(gx, 96, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = '#4ADE80';
        ctx.beginPath();
        ctx.ellipse(108, 48, 18, 9, -0.45, 0, Math.PI * 2);
        ctx.ellipse(90, 50, 15, 8, 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
  return c.toDataURL('image/png');
}

function ensureCategoryPartThumbs(catId) {
  if (!catId || generatedPartCats.has(catId)) return;
  generatedPartCats.add(catId);
  const list = DRESSUP_PARTS[catId] || [];
  for (const part of list) {
    partThumbDataUrls.set(`${catId}:${part.id}`, drawPartIllustration(catId, part));
  }
}

export function getTool3DThumb(toolId) {
  ensure3DThumbnailsGenerated();
  return toolIconDataUrls.get(toolId) || '';
}

export function getPart3DThumb(catId, partId) {
  ensureCategoryPartThumbs(catId);
  return partThumbDataUrls.get(`${catId}:${partId}`) || '';
}
