// 쁘띠 플래닛(Petit Planet) — 3D 도구 메쉬 · 3D 렌더 아이콘 · 8부위 투톤 옴브레 캐릭터 · 3D 관절 액션 모듈
import * as THREE from 'three';
import { DRESSUP_CATEGORIES, DRESSUP_PARTS, RADIAL_TOOLS } from './petit-catalog.js';
import { getSoftShadowTexture } from './petit-textures.js';

const sphereGeo = new THREE.SphereGeometry(0.5, 24, 20);
const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 20);
const coneGeo = new THREE.ConeGeometry(0.5, 1, 20);
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const torusGeo = new THREE.TorusGeometry(0.5, 0.12, 12, 28);
const smileArcGeo = new THREE.TorusGeometry(0.034, 0.0085, 10, 22, Math.PI * 0.86);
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

// ==================== 실시간 3D 투톤 옴브레(Two-Tone Ombre) 셰이더 재질 ====================
export function createOmbreTwoToneMaterial(hex1 = '#74A892', hex2 = '#FFF6E5', minY = -0.25, maxY = 0.25, opts = {}) {
  const col1 = new THREE.Color(hex1);
  const col2 = new THREE.Color(hex2);
  const mat = opts.physical
    ? new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: opts.roughness ?? 0.22,
        metalness: opts.metalness ?? 0.05,
        clearcoat: opts.clearcoat ?? 0.85,
        clearcoatRoughness: 0.12,
        iridescence: opts.iridescence ?? 0,
        transmission: opts.transmission ?? 0,
        transparent: Boolean(opts.transparent),
        opacity: opts.opacity ?? 1
      })
    : new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: opts.roughness ?? 0.64,
        metalness: opts.metalness ?? 0.04,
        transparent: Boolean(opts.transparent),
        opacity: opts.opacity ?? 1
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

  mat.customProgramCacheKey = () => `ombre_twotone_${opts.physical ? 'phys' : 'std'}`;
  return mat;
}

function stdMat(hex, rough = 0.62, metal = 0.05, emissive = 0x000000, emissiveIntensity = 0) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: rough,
    metalness: metal,
    emissive: new THREE.Color(emissive),
    emissiveIntensity
  });
}

// ==================== STEP 3.3: 입체 3D 도구 메쉬 빌더 (오른손 toolSocket 장착 & 3D 팝업/썸네일 겸용) ====================
export function build3DToolMesh(toolId = 'hand') {
  const root = new THREE.Group();
  root.userData.toolId = toolId;

  const woodShaft = stdMat('#9E6B43', 0.68, 0.04);
  const darkWood = stdMat('#694328', 0.72, 0.05);
  const leatherGrip = stdMat('#4E3426', 0.78, 0.04);
  const steelBlade = new THREE.MeshStandardMaterial({ color: '#DCE6F0', roughness: 0.2, metalness: 0.78 });
  const goldTrim = new THREE.MeshStandardMaterial({ color: '#F2C55C', roughness: 0.24, metalness: 0.68 });

  if (toolId === 'axe') {
    // 🪓 3D 도끼: 물푸레나무 자루 + 가죽 그립 + 광택 강철 도끼날 + 골드 칼라
    addMesh(root, cylGeo, woodShaft, 0, 0.28, 0, 0, 0, 0, 0.065, 0.72, 0.055);
    addMesh(root, cylGeo, leatherGrip, 0, 0.06, 0, 0, 0, 0, 0.075, 0.22, 0.068);
    addMesh(root, sphereGeo, goldTrim, 0, -0.06, 0, 0, 0, 0, 0.095, 0.07, 0.095);
    addMesh(root, cylGeo, goldTrim, 0, 0.56, 0, 0, 0, 0, 0.085, 0.09, 0.075);
    addMesh(root, boxGeo, steelBlade, 0, 0.56, 0.13, 0, 0, 0, 0.065, 0.22, 0.26);
    const edge = addMesh(root, cylGeo, steelBlade, 0, 0.56, 0.25, 0, 0, Math.PI / 2, 0.30, 0.042, 0.16);
    edge.scale.set(0.32, 0.038, 0.22);
    addMesh(root, boxGeo, darkWood, 0, 0.56, -0.07, 0, 0, 0, 0.06, 0.13, 0.09);
  } else if (toolId === 'hammer') {
    // 🔨 3D 건축 망치: 참나무 손잡이 + 양면 황동/강철 말렛 헤드
    addMesh(root, cylGeo, woodShaft, 0, 0.25, 0, 0, 0, 0, 0.065, 0.64, 0.065);
    addMesh(root, cylGeo, leatherGrip, 0, 0.05, 0, 0, 0, 0, 0.076, 0.2, 0.076);
    addMesh(root, cylGeo, darkWood, 0, 0.54, 0, Math.PI / 2, 0, 0, 0.20, 0.38, 0.20);
    addMesh(root, cylGeo, goldTrim, 0, 0.54, 0.19, Math.PI / 2, 0, 0, 0.22, 0.05, 0.22);
    addMesh(root, cylGeo, steelBlade, 0, 0.54, -0.19, Math.PI / 2, 0, 0, 0.21, 0.05, 0.21);
    addMesh(root, octGeo, goldTrim, 0, 0.65, 0, 0, 0, 0, 0.09, 0.09, 0.09);
  } else if (toolId === 'shovel') {
    // 🚜 3D 삽: D자 손잡이 + 나무 샤프트 + 곡면 강철 삽날
    addMesh(root, cylGeo, woodShaft, 0, 0.28, 0, 0, 0, 0, 0.058, 0.68, 0.058);
    addMesh(root, boxGeo, darkWood, 0, -0.05, 0, 0, 0, 0, 0.16, 0.045, 0.055);
    addMesh(root, cylGeo, darkWood, -0.07, 0.0, 0, 0, 0, 0, 0.04, 0.11, 0.04);
    addMesh(root, cylGeo, darkWood, 0.07, 0.0, 0, 0, 0, 0, 0.04, 0.11, 0.04);
    addMesh(root, cylGeo, goldTrim, 0, 0.58, 0, 0, 0, 0, 0.076, 0.07, 0.076);
    addMesh(root, boxGeo, steelBlade, 0, 0.72, 0.02, 0.12, 0, 0, 0.26, 0.26, 0.035);
    addMesh(root, coneGeo, steelBlade, 0, 0.89, 0.035, 0.12, Math.PI / 4, 0, 0.26, 0.14, 0.05);
  } else if (toolId === 'seed_bag') {
    // 🌱 3D 씨앗 주머니: 통통한 리넨 복주머니 + 세이지 리본 + 황금 씨앗 알갱이
    const burlap = stdMat('#DFC39D', 0.84, 0.02);
    const sageRib = stdMat('#68A88C', 0.58, 0.04);
    const seedGold = stdMat('#FFD95E', 0.35, 0.15, 0xFFB830, 0.3);
    addMesh(root, sphereGeo, burlap, 0, 0.16, 0.04, 0, 0, 0, 0.32, 0.34, 0.28);
    addMesh(root, cylGeo, sageRib, 0, 0.30, 0.04, 0, 0, 0, 0.18, 0.045, 0.16);
    addMesh(root, coneGeo, burlap, 0, 0.37, 0.04, Math.PI, 0, 0, 0.24, 0.12, 0.22);
    addMesh(root, sphereGeo, sageRib, -0.07, 0.30, 0.13, 0, 0, 0.35, 0.1, 0.06, 0.05);
    addMesh(root, sphereGeo, sageRib, 0.07, 0.30, 0.13, 0, 0, -0.35, 0.1, 0.06, 0.05);
    for (const [sx, sz] of [[-0.04, 0.02], [0.04, 0.05], [0, 0.07]]) {
      addMesh(root, sphereGeo, seedGold, sx, 0.40, sz, 0, 0, 0, 0.065, 0.05, 0.065);
    }
    // 주머니 앞 새싹 엠블럼
    addMesh(root, sphereGeo, sageRib, -0.035, 0.17, 0.18, 0, 0, 0.4, 0.09, 0.05, 0.03);
    addMesh(root, sphereGeo, sageRib, 0.035, 0.17, 0.18, 0, 0, -0.4, 0.09, 0.05, 0.03);
  } else if (toolId === 'watering') {
    // 💧 3D 물뿌리개: 아쿠아민트 물통 + 아치 손잡이 + 긴 주둥이 + 황동 분사구(spoutTip)
    const canMat = new THREE.MeshStandardMaterial({ color: '#74C7E8', roughness: 0.28, metalness: 0.32 });
    const canRim = stdMat('#BCEBFF', 0.3, 0.2);
    addMesh(root, cylGeo, canMat, 0, 0.18, 0, 0, 0, 0, 0.28, 0.28, 0.26);
    addMesh(root, cylGeo, canRim, 0, 0.32, 0, 0, 0, 0, 0.29, 0.035, 0.27);
    const handle = addMesh(root, torusGeo, canRim, 0, 0.32, -0.03, 0, Math.PI / 2, 0, 0.28, 0.26, 0.22);
    handle.castShadow = true;
    addMesh(root, cylGeo, canMat, 0, 0.25, 0.23, 0.88, 0, 0, 0.065, 0.34, 0.065);
    const nozzle = addMesh(root, coneGeo, goldTrim, 0, 0.36, 0.38, -0.68, 0, 0, 0.14, 0.09, 0.14);
    const spoutTip = new THREE.Object3D();
    spoutTip.position.set(0, 0.39, 0.43);
    root.add(spoutTip);
    root.userData.spoutTip = spoutTip;
    nozzle.castShadow = true;
  } else if (toolId === 'rod') {
    // 🎣 3D 낚싯대: 대나무·카본 테이퍼드 로드 + 골드 릴 + 낚싯줄 + 빨간 3D 찌
    addMesh(root, cylGeo, leatherGrip, 0, 0.08, 0, 0, 0, 0, 0.06, 0.24, 0.06);
    addMesh(root, cylGeo, goldTrim, 0, 0.18, 0.06, 0, 0, Math.PI / 2, 0.11, 0.07, 0.11);
    addMesh(root, cylGeo, woodShaft, 0, 0.56, 0.04, 0.1, 0, 0, 0.042, 0.78, 0.042);
    addMesh(root, cylGeo, stdMat('#EDE4D3', 0.45), 0, 1.12, 0.12, 0.14, 0, 0, 0.022, 0.52, 0.022);
    // 낚싯줄 & 3D 찌
    addMesh(root, cylGeo, stdMat('#E8F6FF', 0.2), 0, 1.12, 0.24, 0.2, 0, 0, 0.008, 0.48, 0.008);
    addMesh(root, sphereGeo, stdMat('#FF5E5B', 0.28), 0, 0.88, 0.29, 0, 0, 0, 0.09, 0.09, 0.09);
    addMesh(root, sphereGeo, stdMat('#FFFDF8', 0.3), 0, 0.84, 0.29, 0, 0, 0, 0.085, 0.06, 0.085);
  } else if (toolId === 'net') {
    // 🦋 3D 잠자리채: 원목 자루 + 골드 링 + 반투명 고운 망사 포충망
    addMesh(root, cylGeo, woodShaft, 0, 0.34, 0, 0, 0, 0, 0.05, 0.76, 0.05);
    addMesh(root, torusGeo, goldTrim, 0, 0.88, 0.04, 0.2, 0, 0, 0.38, 0.38, 0.26);
    const meshBag = new THREE.MeshPhysicalMaterial({
      color: '#F2FAFF',
      roughness: 0.25,
      transmission: 0.72,
      transparent: true,
      opacity: 0.68
    });
    addMesh(root, sphereGeo, meshBag, 0, 0.86, -0.14, 0.25, 0, 0, 0.36, 0.36, 0.44);
  } else if (toolId === 'pickaxe') {
    // ⛏️ 3D 보석 곡괭이: 다크월넛 자루 + 골드 소켓 + 자수정·프리즘 크리스탈 양날 헤드!
    addMesh(root, cylGeo, darkWood, 0, 0.30, 0, 0, 0, 0, 0.062, 0.74, 0.062);
    addMesh(root, cylGeo, leatherGrip, 0, 0.06, 0, 0, 0, 0, 0.074, 0.22, 0.074);
    addMesh(root, boxGeo, goldTrim, 0, 0.58, 0, 0, 0, 0, 0.11, 0.12, 0.12);
    const gemBladeMat = new THREE.MeshPhysicalMaterial({
      color: '#9BE8FF',
      emissive: new THREE.Color('#6A5ACD'),
      emissiveIntensity: 0.32,
      roughness: 0.1,
      metalness: 0.25,
      clearcoat: 1.0,
      iridescence: 0.85
    });
    addMesh(root, coneGeo, gemBladeMat, 0, 0.57, 0.22, Math.PI / 2 + 0.18, 0, 0, 0.11, 0.36, 0.09);
    addMesh(root, coneGeo, gemBladeMat, 0, 0.57, -0.22, -Math.PI / 2 - 0.18, 0, 0, 0.11, 0.36, 0.09);
    addMesh(root, octGeo, goldTrim, 0, 0.68, 0, 0, 0.4, 0, 0.1, 0.12, 0.1);
  } else {
    // ✋ 맨손(기본 채집 장갑 심볼): 따뜻한 크림 장갑 + 세이지 새싹 엠블럼
    const gloveMat = stdMat('#FFF5E4', 0.65);
    const leafMat = stdMat('#74A892', 0.55);
    addMesh(root, sphereGeo, gloveMat, 0, 0.16, 0, 0, 0, 0, 0.24, 0.28, 0.16);
    addMesh(root, sphereGeo, gloveMat, -0.11, 0.18, 0.02, 0, 0, 0.45, 0.10, 0.16, 0.10);
    addMesh(root, sphereGeo, leafMat, -0.04, 0.34, 0.03, 0, 0, 0.4, 0.11, 0.06, 0.05);
    addMesh(root, sphereGeo, leafMat, 0.05, 0.34, 0.03, 0, 0, -0.4, 0.11, 0.06, 0.05);
  }

  return root;
}

// ==================== STEP 6: 8부위 모듈러 『쁘띠 플래닛』 3D 캐릭터 빌더 (정면 +Z · 투톤 옴브레 · 관절 리깅) ====================
export function normalizeAvatarState(rawAvatar = {}) {
  const defaultParts = {
    hair: 'fluffy_bob',
    face: 'starry_lens',
    dress: 'apron_onepiece',
    top: 'knit_cardigan',
    bottom: 'pleated_skirt',
    socks: 'knee_stripe',
    shoes: 'mary_jane',
    acc: 'sprout_beret'
  };
  const defaultDyes = {
    hair: ['#6E4C3B', '#F3C98B'],
    face: ['#3E6B89', '#A8F0FF'],
    dress: ['#74A892', '#FFF6E6'],
    top: ['#74A892', '#FFF4DE'],
    bottom: ['#5E786D', '#DFCBB2'],
    socks: ['#FFFDF8', '#74A892'],
    shoes: ['#6E4534', '#F5D492'],
    acc: ['#74A892', '#FFF3C4']
  };

  const parts = { ...defaultParts, ...(rawAvatar.parts || {}) };
  const dyes = {};
  for (const cat of Object.keys(defaultDyes)) {
    const arr = rawAvatar.dyes?.[cat];
    dyes[cat] = Array.isArray(arr) && arr.length === 2 ? [arr[0], arr[1]] : [...defaultDyes[cat]];
  }
  return {
    species: rawAvatar.species || 'landlord',
    skinHex: rawAvatar.skinHex || '#FFE3CE',
    parts,
    dyes
  };
}

export function buildPetitPlanetStylizedAvatar(rawAvatarCfg, worldScale = 1.0, withShadow = true) {
  const cfg = normalizeAvatarState(rawAvatarCfg);
  const g = new THREE.Group();

  if (withShadow) {
    const shMat = new THREE.MeshBasicMaterial({
      map: getSoftShadowTexture(),
      transparent: true,
      opacity: 0.88,
      depthWrite: false
    });
    const sh1 = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 1.28), shMat);
    sh1.rotation.x = -Math.PI / 2;
    sh1.position.y = 0.018;
    g.add(sh1);
  }

  const skinMat = stdMat(cfg.skinHex || '#FFE3CE', 0.68, 0.02);
  const blushMat = new THREE.MeshStandardMaterial({ color: '#FF9EB2', roughness: 0.7, transparent: true, opacity: 0.65 });
  const darkLineMat = stdMat('#3B2621', 0.45, 0.02);
  const whiteSparkle = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const bodyPivot = new THREE.Group();
  g.add(bodyPivot);

  const hipGrp = new THREE.Group();
  hipGrp.position.set(0, 0.40, 0);
  bodyPivot.add(hipGrp);

  const waistGrp = new THREE.Group();
  waistGrp.position.set(0, 0.42, 0);
  bodyPivot.add(waistGrp);

  const torsoGrp = new THREE.Group();
  torsoGrp.position.set(0, 0.18, 0);
  waistGrp.add(torsoGrp);

  const headGrp = new THREE.Group();
  headGrp.position.set(0, 0.42, 0);
  torsoGrp.add(headGrp);

  // 1) 다리 · 양말/레깅스(⑥ socks) · 신발(⑦ shoes)
  const legL = new THREE.Group();
  legL.position.set(-0.13, 0, 0);
  const legR = new THREE.Group();
  legR.position.set(0.13, 0, 0);
  hipGrp.add(legL, legR);

  const [sockC1, sockC2] = cfg.dyes.socks;
  const sockMat = createOmbreTwoToneMaterial(sockC1, sockC2, -0.28, 0.02, { roughness: 0.68 });
  const [shoeC1, shoeC2] = cfg.dyes.shoes;
  const shoeMat = createOmbreTwoToneMaterial(shoeC1, shoeC2, -0.06, 0.08, { roughness: 0.42, metalness: 0.08 });
  const soleMat = stdMat('#F7EFE4', 0.72);
  const buckleGold = stdMat('#F2C55C', 0.25, 0.65);

  const sockStyle = cfg.parts.socks;
  const shoeStyle = cfg.parts.shoes;

  for (const [leg, side] of [[legL, -1], [legR, 1]]) {
    // 허벅지/종아리 기본 피부 또는 타이즈
    const baseLegMat = (sockStyle === 'cozy_leggings' || sockStyle === 'star_tights') ? sockMat : skinMat;
    addMesh(leg, cylGeo, baseLegMat, 0, -0.15, 0, 0, 0, 0, 0.155, 0.32, 0.155);

    if (sockStyle === 'knee_stripe') {
      addMesh(leg, cylGeo, sockMat, 0, -0.21, 0, 0, 0, 0, 0.164, 0.20, 0.164);
      addMesh(leg, cylGeo, stdMat(sockC2, 0.6), 0, -0.13, 0, 0, 0, 0, 0.168, 0.028, 0.168);
    } else if (sockStyle === 'frill_ankle') {
      addMesh(leg, cylGeo, sockMat, 0, -0.25, 0, 0, 0, 0, 0.166, 0.11, 0.166);
      addMesh(leg, torusGeo, stdMat(sockC2, 0.65), 0, -0.19, 0, Math.PI / 2, 0, 0, 0.17, 0.17, 0.12);
    } else if (sockStyle === 'loose_warmers') {
      addMesh(leg, cylGeo, sockMat, 0, -0.22, 0, 0, 0, 0, 0.19, 0.18, 0.19);
    }

    // 신발 6종 조형 (+Z 정면 발끝 방향)
    const foot = new THREE.Group();
    foot.position.set(0, -0.33, 0.035);
    leg.add(foot);

    addMesh(foot, boxGeo, soleMat, 0, -0.045, 0.01, 0, 0, 0, 0.19, 0.04, 0.28);
    addMesh(foot, sphereGeo, shoeMat, 0, 0.0, 0.01, 0, 0, 0, 0.19, 0.12, 0.27);
    if (shoeStyle === 'mary_jane') {
      addMesh(foot, boxGeo, shoeMat, 0, 0.045, 0.0, 0, 0, 0, 0.185, 0.026, 0.045);
      addMesh(foot, sphereGeo, buckleGold, side * 0.09, 0.045, 0.0, 0, 0, 0, 0.04, 0.04, 0.04);
    } else if (shoeStyle === 'lace_boots' || shoeStyle === 'rain_boots') {
      addMesh(foot, cylGeo, shoeMat, 0, 0.08, -0.02, 0, 0, 0, 0.18, 0.14, 0.18);
      if (shoeStyle === 'lace_boots') {
        addMesh(foot, boxGeo, stdMat(shoeC2, 0.5), 0, 0.08, 0.075, 0, 0, 0, 0.08, 0.09, 0.03);
      }
    } else if (shoeStyle === 'chunky_sneakers') {
      addMesh(foot, boxGeo, stdMat('#FFFFFF', 0.5), 0, -0.035, 0.01, 0, 0, 0, 0.21, 0.055, 0.30);
      addMesh(foot, boxGeo, stdMat(shoeC2, 0.5), 0, 0.03, 0.03, -0.2, 0, 0, 0.12, 0.03, 0.10);
    } else if (shoeStyle === 'ribbon_flats') {
      addMesh(foot, sphereGeo, stdMat(shoeC2, 0.5), -0.035, 0.05, 0.09, 0, 0, 0.3, 0.07, 0.04, 0.04);
      addMesh(foot, sphereGeo, stdMat(shoeC2, 0.5), 0.035, 0.05, 0.09, 0, 0, -0.3, 0.07, 0.04, 0.04);
    } else if (shoeStyle === 'penny_loafers') {
      addMesh(foot, boxGeo, buckleGold, 0, 0.05, 0.04, 0, 0, 0, 0.12, 0.025, 0.035);
    }
  }

  // 2) 원피스(③ dress) 또는 상의(④ top) + 하의(⑤ bottom)
  const hasDress = cfg.parts.dress && cfg.parts.dress !== 'none';
  const [dressC1, dressC2] = cfg.dyes.dress;
  const [topC1, topC2] = cfg.dyes.top;
  const [botC1, botC2] = cfg.dyes.bottom;

  const dressMat = createOmbreTwoToneMaterial(dressC1, dressC2, -0.32, 0.26, { roughness: 0.62 });
  const topMat = createOmbreTwoToneMaterial(topC1, topC2, -0.16, 0.24, { roughness: 0.62 });
  const botMat = createOmbreTwoToneMaterial(botC1, botC2, -0.22, 0.08, { roughness: 0.64 });

  // 기본 몸통 코어
  addMesh(torsoGrp, cylGeo, skinMat, 0, 0.28, 0, 0, 0, 0, 0.16, 0.16, 0.16);

  if (hasDress) {
    const dId = cfg.parts.dress;
    addMesh(torsoGrp, cylGeo, dressMat, 0, 0.09, 0, 0, 0, 0, 0.38, 0.34, 0.30);
    if (dId === 'apron_onepiece') {
      addMesh(torsoGrp, coneGeo, dressMat, 0, -0.14, 0, 0, 0, 0, 0.68, 0.42, 0.58);
      addMesh(torsoGrp, boxGeo, stdMat(dressC2, 0.6), 0, -0.06, 0.18, -0.16, 0, 0, 0.30, 0.36, 0.04);
      addMesh(torsoGrp, sphereGeo, stdMat(dressC2, 0.55), -0.06, 0.21, 0.16, 0, 0, 0.3, 0.11, 0.06, 0.04);
      addMesh(torsoGrp, sphereGeo, stdMat(dressC2, 0.55), 0.06, 0.21, 0.16, 0, 0, -0.3, 0.11, 0.06, 0.04);
    } else if (dId === 'sailor_dress') {
      addMesh(torsoGrp, coneGeo, dressMat, 0, -0.14, 0, 0, 0, 0, 0.64, 0.40, 0.54);
      addMesh(torsoGrp, boxGeo, stdMat(dressC2, 0.58), 0, 0.22, -0.02, 0.12, 0, 0, 0.44, 0.06, 0.34);
      addMesh(torsoGrp, coneGeo, stdMat('#E8687A', 0.55), 0, 0.13, 0.16, Math.PI, 0, 0, 0.12, 0.16, 0.05);
    } else if (dId === 'overall_jumper') {
      addMesh(torsoGrp, cylGeo, stdMat(dressC2, 0.65), 0, 0.11, 0, 0, 0, 0, 0.39, 0.32, 0.31);
      addMesh(torsoGrp, cylGeo, dressMat, 0, -0.12, 0, 0, 0, 0, 0.52, 0.36, 0.44);
      addMesh(torsoGrp, boxGeo, dressMat, 0, 0.06, 0.16, 0, 0, 0, 0.24, 0.22, 0.04);
      addMesh(torsoGrp, sphereGeo, buckleGold, -0.08, 0.15, 0.18, 0, 0, 0, 0.045, 0.045, 0.045);
      addMesh(torsoGrp, sphereGeo, buckleGold, 0.08, 0.15, 0.18, 0, 0, 0, 0.045, 0.045, 0.045);
    } else if (dId === 'ribbon_ballgown') {
      addMesh(torsoGrp, sphereGeo, dressMat, 0, -0.15, 0, 0, 0, 0, 0.74, 0.42, 0.66);
      addMesh(torsoGrp, torusGeo, stdMat(dressC2, 0.5), 0, -0.02, 0, Math.PI / 2, 0, 0, 0.44, 0.40, 0.25);
    } else {
      addMesh(torsoGrp, coneGeo, dressMat, 0, -0.13, 0, 0, 0, 0, 0.66, 0.42, 0.56);
      addMesh(torsoGrp, coneGeo, stdMat(dressC2, 0.6), 0, 0.15, 0, 0, 0, 0, 0.54, 0.22, 0.46);
    }
  } else {
    // 상의 6종
    const tId = cfg.parts.top;
    addMesh(torsoGrp, cylGeo, topMat, 0, 0.09, 0, 0, 0, 0, 0.40, 0.34, 0.32);
    if (tId === 'knit_cardigan' || tId === 'vest_shirt') {
      addMesh(torsoGrp, boxGeo, stdMat(topC2, 0.62), 0, 0.09, 0.155, 0, 0, 0, 0.12, 0.32, 0.04);
      addMesh(torsoGrp, sphereGeo, buckleGold, 0, 0.14, 0.18, 0, 0, 0, 0.038, 0.038, 0.038);
      addMesh(torsoGrp, sphereGeo, buckleGold, 0, 0.04, 0.18, 0, 0, 0, 0.038, 0.038, 0.038);
    } else if (tId === 'hoodie_crop') {
      addMesh(torsoGrp, torusGeo, stdMat(topC2, 0.65), 0, 0.24, -0.03, Math.PI / 2 - 0.2, 0, 0, 0.38, 0.36, 0.35);
    } else if (tId === 'sailor_collar') {
      addMesh(torsoGrp, boxGeo, stdMat(topC2, 0.58), 0, 0.22, -0.02, 0.12, 0, 0, 0.45, 0.06, 0.35);
    } else if (tId === 'star_capelet') {
      addMesh(torsoGrp, coneGeo, topMat, 0, 0.12, 0, 0, 0, 0, 0.58, 0.28, 0.48);
      addMesh(torsoGrp, octGeo, buckleGold, 0, 0.20, 0.18, 0, 0, 0, 0.08, 0.08, 0.08);
    }

    // 하의 6종
    const bId = cfg.parts.bottom;
    if (bId === 'pleated_skirt' || bId === 'denim_mini') {
      addMesh(torsoGrp, coneGeo, botMat, 0, -0.12, 0, 0, 0, 0, 0.58, 0.28, 0.48);
    } else if (bId === 'tulle_skirt') {
      addMesh(torsoGrp, sphereGeo, botMat, 0, -0.12, 0, 0, 0, 0, 0.66, 0.28, 0.58);
    } else if (bId === 'pumpkin_shorts') {
      addMesh(torsoGrp, sphereGeo, botMat, -0.11, -0.13, 0, 0, 0, 0, 0.28, 0.24, 0.28);
      addMesh(torsoGrp, sphereGeo, botMat, 0.11, -0.13, 0, 0, 0, 0, 0.28, 0.24, 0.28);
    } else {
      addMesh(torsoGrp, cylGeo, botMat, 0, -0.08, 0, 0, 0, 0, 0.44, 0.16, 0.35);
      addMesh(legL, cylGeo, botMat, 0, -0.08, 0, 0, 0, 0, 0.21, 0.20, 0.21);
      addMesh(legR, cylGeo, botMat, 0, -0.08, 0, 0, 0, 0, 0.21, 0.20, 0.21);
    }
  }

  // 3) 양팔 & 오른손 toolSocket (자연스럽게 내려뜨린 귀여운 포즈 — 절대 T-포즈 금지!)
  const sleeveMat = hasDress ? dressMat : topMat;
  const armL = new THREE.Group();
  armL.position.set(-0.23, 0.22, 0);
  armL.rotation.z = 0.26;
  const armR = new THREE.Group();
  armR.position.set(0.23, 0.22, 0);
  armR.rotation.z = -0.26;
  torsoGrp.add(armL, armR);

  addMesh(armL, sphereGeo, sleeveMat, 0, -0.03, 0, 0, 0, 0, 0.16, 0.16, 0.16);
  addMesh(armL, cylGeo, sleeveMat, -0.01, -0.13, 0.01, -0.12, 0, 0, 0.135, 0.22, 0.135);
  const handL = addMesh(armL, sphereGeo, skinMat, -0.015, -0.27, 0.03, 0, 0, 0, 0.12, 0.12, 0.12);

  addMesh(armR, sphereGeo, sleeveMat, 0, -0.03, 0, 0, 0, 0, 0.16, 0.16, 0.16);
  addMesh(armR, cylGeo, sleeveMat, 0.01, -0.13, 0.01, -0.12, 0, 0, 0.135, 0.22, 0.135);
  const handR = addMesh(armR, sphereGeo, skinMat, 0.015, -0.27, 0.03, 0, 0, 0, 0.12, 0.12, 0.12);

  const toolSocket = new THREE.Group();
  toolSocket.position.set(0.02, -0.28, 0.06);
  toolSocket.rotation.set(Math.PI * 0.42, 0, 0);
  armR.add(toolSocket);

  // 수확 시 머리 위로 들어 올리는 자랑용 아이템 소켓
  const overheadPrizeSocket = new THREE.Group();
  overheadPrizeSocket.position.set(0, 0.72, 0.16);
  overheadPrizeSocket.visible = false;
  addMesh(overheadPrizeSocket, coneGeo, stdMat('#FF8C42', 0.4), 0, -0.08, 0, Math.PI, 0, 0, 0.24, 0.34, 0.24);
  addMesh(overheadPrizeSocket, sphereGeo, stdMat('#74B870', 0.55), -0.06, 0.12, 0, 0, 0, 0.35, 0.16, 0.18, 0.12);
  addMesh(overheadPrizeSocket, sphereGeo, stdMat('#96D68B', 0.55), 0.06, 0.12, 0, 0, 0, -0.35, 0.16, 0.18, 0.12);
  headGrp.add(overheadPrizeSocket);

  // 4) 입체적인 3D 얼굴 & 컬러렌즈(② face — 정면 +Z 클로즈업 최적화!)
  // 통통한 볼살을 가진 쁘띠 플래닛 두상
  addMesh(headGrp, sphereGeo, skinMat, 0, 0.20, 0, 0, 0, 0, 0.62, 0.56, 0.58);
  addMesh(headGrp, sphereGeo, skinMat, -0.15, 0.12, 0.16, 0, 0, 0, 0.22, 0.18, 0.18);
  addMesh(headGrp, sphereGeo, skinMat, 0.15, 0.12, 0.16, 0, 0, 0, 0.22, 0.18, 0.18);
  // 양쪽 귀
  addMesh(headGrp, sphereGeo, skinMat, -0.31, 0.18, -0.01, 0, 0, 0, 0.11, 0.14, 0.08);
  addMesh(headGrp, sphereGeo, skinMat, 0.31, 0.18, -0.01, 0, 0, 0, 0.11, 0.14, 0.08);
  // 오똑하고 귀여운 코 & 발그레 볼터치 & 생긋 미소 입매
  addMesh(headGrp, sphereGeo, skinMat, 0, 0.165, 0.295, 0, 0, 0, 0.052, 0.044, 0.052);
  addMesh(headGrp, sphereGeo, blushMat, -0.185, 0.135, 0.255, 0, -0.32, 0, 0.11, 0.062, 0.03);
  addMesh(headGrp, sphereGeo, blushMat, 0.185, 0.135, 0.255, 0, 0.32, 0, 0.11, 0.062, 0.03);
  // 입체 미소 라인 (귀여운 반원 ◡ 스마일 아크)
  addMesh(headGrp, smileArcGeo, stdMat('#C96A6A', 0.55), 0, 0.138, 0.284, 0.12, 0, Math.PI * 1.07, 1, 0.82, 1);

  // 반짝이는 대형 3D 컬러렌즈 눈동자 (상단 메인 렌즈색 -> 하단 영롱한 투톤 발광 그라데이션!)
  const [lensC1, lensC2] = cfg.dyes.face;
  const faceSpec = DRESSUP_PARTS.face.find((f) => f.id === cfg.parts.face) || DRESSUP_PARTS.face[0];
  const irisMat = createOmbreTwoToneMaterial(lensC1, lensC2, -0.06, 0.06, {
    physical: true,
    roughness: 0.08,
    clearcoat: 1.0
  });
  const scleraMat = stdMat('#FFFFFF', 0.22);
  const lashTilt = faceSpec.eyeShape === 'cat' ? -0.18 : faceSpec.eyeShape === 'droopy' ? 0.16 : 0;

  const eyelids = [];
  for (const side of [-1, 1]) {
    const eyeRoot = new THREE.Group();
    eyeRoot.position.set(side * 0.125, 0.195, 0.268);
    headGrp.add(eyeRoot);

    addMesh(eyeRoot, sphereGeo, scleraMat, 0, 0, -0.008, 0, 0, 0, 0.125, 0.138, 0.045);
    addMesh(eyeRoot, sphereGeo, irisMat, 0, -0.004, 0.006, 0, 0, 0, 0.102, 0.118, 0.042);
    addMesh(eyeRoot, sphereGeo, darkLineMat, 0, -0.004, 0.022, 0, 0, 0, 0.052, 0.062, 0.024);
    // 메인 하이라이트 + 서브 하이라이트
    addMesh(eyeRoot, sphereGeo, whiteSparkle, -side * 0.022, 0.026, 0.030, 0, 0, 0, 0.034, 0.034, 0.018);
    addMesh(eyeRoot, sphereGeo, stdMat(lensC2, 0.1, 0, lensC2, 0.55), side * 0.018, -0.028, 0.028, 0, 0, 0, 0.024, 0.020, 0.015);
    // 윗속눈썹 아치 & 부드러운 둥근 눈썹
    addMesh(eyeRoot, sphereGeo, darkLineMat, 0, 0.062, 0.016, 0, 0, side * lashTilt, 0.134, 0.024, 0.032);
    addMesh(eyeRoot, sphereGeo, stdMat(cfg.dyes.hair[0] || '#5C4033', 0.6), 0, 0.106, 0.012, 0, 0, side * (lashTilt * 0.45 - 0.08), 0.102, 0.020, 0.024);

    // 깜빡임용 눈꺼풀
    const lid = addMesh(eyeRoot, sphereGeo, skinMat, 0, 0.01, 0.015, 0, 0, 0, 0.132, 0.145, 0.05);
    lid.scale.y = 0.001;
    lid.visible = false;
    eyelids.push(lid);
  }

  // 5) 투톤 옴브레 3D 헤어스타일(① hair — 크라운 메인 컬러 -> 끝단/브릿지 그라데이션!)
  const [hairC1, hairC2] = cfg.dyes.hair;
  const hairMat = createOmbreTwoToneMaterial(hairC1, hairC2, -0.18, 0.34, { roughness: 0.54, metalness: 0.06 });
  const hairTipOnlyMat = createOmbreTwoToneMaterial(hairC1, hairC2, -0.28, 0.12, { roughness: 0.52, metalness: 0.06 });
  const hStyle = cfg.parts.hair;

  // 정수리 & 뒷머리 기본 볼륨 캡 + 풍성한 3갈래 앞머리 뱅
  addMesh(headGrp, sphereGeo, hairMat, 0, 0.255, -0.035, 0, 0, 0, 0.66, 0.54, 0.62);
  addMesh(headGrp, sphereGeo, hairMat, 0, 0.30, 0.20, 0.25, 0, 0, 0.30, 0.20, 0.18);
  addMesh(headGrp, sphereGeo, hairMat, -0.15, 0.29, 0.19, 0.22, 0, 0.28, 0.24, 0.19, 0.16);
  addMesh(headGrp, sphereGeo, hairMat, 0.15, 0.29, 0.19, 0.22, 0, -0.28, 0.24, 0.19, 0.16);
  // 얼굴 옆 애교머리(사이드락 — 투톤 그라데이션 강조!)
  addMesh(headGrp, coneGeo, hairTipOnlyMat, -0.285, 0.12, 0.14, Math.PI, 0, -0.12, 0.14, 0.30, 0.14);
  addMesh(headGrp, coneGeo, hairTipOnlyMat, 0.285, 0.12, 0.14, Math.PI, 0, 0.12, 0.14, 0.30, 0.14);

  if (hStyle === 'fluffy_bob') {
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, -0.29, 0.14, -0.02, 0, 0, 0.18, 0.24, 0.36, 0.38);
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, 0.29, 0.14, -0.02, 0, 0, -0.18, 0.24, 0.36, 0.38);
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, 0, 0.11, -0.22, 0, 0, 0, 0.56, 0.34, 0.28);
  } else if (hStyle === 'star_twintail') {
    for (const side of [-1, 1]) {
      addMesh(headGrp, sphereGeo, buckleGold, side * 0.32, 0.31, -0.04, 0, 0, 0, 0.11, 0.11, 0.11);
      addMesh(headGrp, coneGeo, hairTipOnlyMat, side * 0.42, 0.10, -0.05, Math.PI, 0, -side * 0.24, 0.24, 0.52, 0.24);
      addMesh(headGrp, sphereGeo, stdMat(hairC2, 0.5), side * 0.48, -0.11, -0.05, 0, 0, 0, 0.17, 0.17, 0.17);
    }
  } else if (hStyle === 'cloud_wave') {
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, 0, 0.04, -0.24, 0, 0, 0, 0.66, 0.52, 0.34);
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, -0.24, -0.06, -0.16, 0, 0, 0.12, 0.32, 0.36, 0.28);
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, 0.24, -0.06, -0.16, 0, 0, -0.12, 0.32, 0.36, 0.28);
  } else if (hStyle === 'leaf_pixie') {
    addMesh(headGrp, coneGeo, stdMat(hairC2, 0.48), 0.04, 0.54, 0.02, 0, 0, -0.35, 0.12, 0.18, 0.08);
  } else if (hStyle === 'braid_crown') {
    addMesh(headGrp, torusGeo, stdMat(hairC2, 0.52), 0, 0.36, 0.02, Math.PI / 2 - 0.18, 0, 0, 0.58, 0.56, 0.32);
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, 0, 0.10, -0.22, 0, 0, 0, 0.54, 0.32, 0.26);
  } else if (hStyle === 'ponytail_ribbon') {
    addMesh(headGrp, sphereGeo, stdMat(hairC2, 0.48), 0, 0.38, -0.26, 0, 0, 0, 0.20, 0.12, 0.12);
    addMesh(headGrp, coneGeo, hairTipOnlyMat, 0, 0.16, -0.36, Math.PI - 0.35, 0, 0, 0.28, 0.50, 0.26);
  }

  // 6) 모자 · 가방 · 날개 액세서리(⑧ acc)
  const accId = cfg.parts.acc;
  const [accC1, accC2] = cfg.dyes.acc;
  const accMat = createOmbreTwoToneMaterial(accC1, accC2, -0.15, 0.20, { roughness: 0.55 });
  if (accId === 'sprout_beret') {
    addMesh(headGrp, sphereGeo, accMat, -0.04, 0.46, -0.02, 0, 0, 0.18, 0.58, 0.20, 0.56);
    addMesh(headGrp, cylGeo, stdMat(accC2, 0.5), 0, 0.55, -0.02, 0, 0, 0.15, 0.035, 0.10, 0.035);
    addMesh(headGrp, sphereGeo, stdMat('#8ED09E', 0.5), 0.05, 0.59, -0.02, 0, 0, -0.4, 0.11, 0.05, 0.05);
  } else if (accId === 'straw_bonnet') {
    addMesh(headGrp, cylGeo, accMat, 0, 0.43, -0.02, -0.12, 0, 0, 0.78, 0.05, 0.76);
    addMesh(headGrp, sphereGeo, accMat, 0, 0.49, -0.03, -0.12, 0, 0, 0.52, 0.22, 0.50);
    addMesh(headGrp, cylGeo, stdMat(accC2, 0.5), 0, 0.45, -0.02, -0.12, 0, 0, 0.54, 0.055, 0.52);
  } else if (accId === 'flower_crown') {
    addMesh(headGrp, torusGeo, stdMat('#6CA888', 0.6), 0, 0.39, 0.02, Math.PI / 2 - 0.16, 0, 0, 0.60, 0.58, 0.25);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addMesh(headGrp, sphereGeo, stdMat(i % 2 === 0 ? accC1 : accC2, 0.45), Math.cos(a) * 0.30, 0.40 - Math.sin(a) * 0.04, Math.sin(a) * 0.29 + 0.02, 0, 0, 0, 0.11, 0.10, 0.11);
    }
  } else if (accId === 'star_backpack') {
    addMesh(torsoGrp, boxGeo, accMat, 0, 0.08, -0.19, 0, 0, 0, 0.30, 0.30, 0.16);
    addMesh(torsoGrp, octGeo, stdMat(accC2, 0.3, 0.4), 0, 0.10, -0.28, 0, 0, 0, 0.11, 0.11, 0.06);
  } else if (accId === 'fairy_wings') {
    const wingMat = createOmbreTwoToneMaterial(accC1, accC2, -0.2, 0.25, {
      physical: true,
      roughness: 0.12,
      transmission: 0.72,
      iridescence: 0.9,
      transparent: true,
      opacity: 0.82
    });
    for (const side of [-1, 1]) {
      addMesh(torsoGrp, sphereGeo, wingMat, side * 0.26, 0.18, -0.16, 0, -side * 0.32, side * 0.35, 0.42, 0.26, 0.04);
      addMesh(torsoGrp, sphereGeo, wingMat, side * 0.22, -0.02, -0.16, 0, -side * 0.28, -side * 0.25, 0.30, 0.20, 0.04);
    }
  }

  g.userData.rig = {
    bodyPivot,
    hipGrp,
    waistGrp,
    torsoGrp,
    headGrp,
    legL,
    legR,
    armL,
    armR,
    handL,
    handR,
    toolSocket,
    overheadPrizeSocket,
    eyelids
  };
  g.userData.isStylizedDoll = true;
  if (worldScale !== 1) g.scale.setScalar(worldScale);
  return g;
}

// ==================== STEP 3.3 & STEP 6: 3D 캐릭터 전용 관절 애니메이션 컨트롤러 ====================
export function applyAvatarJointAnimation(avatarMesh, opts = {}, nowMs = 0) {
  const rig = avatarMesh?.userData?.rig;
  if (!rig || !rig.waistGrp) return;

  const t = nowMs * 0.001;
  const {
    moving = false,
    bobPhase = 0,
    actionType = null,
    actionProg = 0, // 0.0 -> 1.0
    studioIdle = false,
    waveTimer = 0,
    activeTool = 'hand'
  } = opts;

  // 기본 자세 초기화 (자연스럽게 내려뜨린 팔 각도 ±0.26 — 절대 T-포즈 아님!)
  rig.bodyPivot.position.set(0, 0, 0);
  rig.waistGrp.rotation.set(0, 0, 0);
  rig.torsoGrp.rotation.set(0, 0, 0);
  rig.headGrp.rotation.set(0, 0, 0);
  rig.legL.rotation.set(0, 0, 0);
  rig.legR.rotation.set(0, 0, 0);
  rig.armL.rotation.set(0, 0, 0.26);
  rig.armR.rotation.set(0, 0, -0.26);
  if (rig.overheadPrizeSocket) rig.overheadPrizeSocket.visible = false;

  // 자연스러운 눈 깜빡임 (3.8초 주기)
  if (rig.eyelids?.length) {
    const blinkCycle = t % 3.8;
    const isBlinking = blinkCycle > 3.64;
    rig.eyelids.forEach((lid) => {
      lid.visible = isBlinking;
      lid.scale.y = isBlinking ? 0.145 : 0.001;
    });
  }

  // 1) 전용 3D 도구 액션 관절 모션 (0.0 ~ 1.0 진행률)
  if (actionType && actionProg > 0 && actionProg < 1) {
    const p = actionProg;
    if (actionType === 'pickup_celebrate') {
      // ✋ 맨손: 무릎·허리 숙여 두 손으로 움켜쥐기 -> "영차!" 뽑아 올리기 -> 머리 위로 높이 들어 자랑하기!
      if (p < 0.42) {
        const k = Math.sin((p / 0.42) * (Math.PI * 0.5));
        rig.bodyPivot.position.y = -0.14 * k;
        rig.waistGrp.rotation.x = 0.78 * k;
        rig.legL.rotation.x = -0.35 * k;
        rig.legR.rotation.x = 0.25 * k;
        rig.armL.rotation.set(-1.15 * k, 0, 0.12);
        rig.armR.rotation.set(-1.15 * k, 0, -0.12);
      } else if (p < 0.65) {
        const k = (p - 0.42) / 0.23;
        rig.bodyPivot.position.y = THREE.MathUtils.lerp(-0.14, 0.08, k);
        rig.waistGrp.rotation.x = THREE.MathUtils.lerp(0.78, -0.22, k);
        rig.armL.rotation.set(THREE.MathUtils.lerp(-1.15, -2.75, k), 0, 0.18);
        rig.armR.rotation.set(THREE.MathUtils.lerp(-1.15, -2.75, k), 0, -0.18);
      } else {
        const bounce = Math.sin(((p - 0.65) / 0.35) * Math.PI * 2) * 0.05;
        rig.bodyPivot.position.y = 0.06 + Math.abs(bounce);
        rig.headGrp.rotation.x = -0.18;
        rig.armL.rotation.set(-2.78, 0, 0.22);
        rig.armR.rotation.set(-2.78, 0, -0.22);
        if (rig.overheadPrizeSocket) {
          rig.overheadPrizeSocket.visible = true;
          rig.overheadPrizeSocket.rotation.y = p * 8.0;
        }
      }
      return;
    }

    if (actionType === 'axe_chop') {
      // 🪓 도끼: 어깨 뒤로 크게 젖혔다 나무 기둥을 힘차게 베는 스윙
      if (p < 0.38) {
        const k = p / 0.38;
        rig.waistGrp.rotation.y = -0.62 * k;
        rig.waistGrp.rotation.x = -0.18 * k;
        rig.armR.rotation.set(-2.25 * k, 0, -0.45 * k);
        rig.armL.rotation.set(-1.2 * k, 0.3 * k, 0.2);
      } else {
        const k = Math.min(1, (p - 0.38) / 0.32);
        const ease = 1 - Math.pow(1 - k, 3);
        rig.waistGrp.rotation.y = THREE.MathUtils.lerp(-0.62, 0.55, ease);
        rig.waistGrp.rotation.x = THREE.MathUtils.lerp(-0.18, 0.42, ease);
        rig.armR.rotation.set(THREE.MathUtils.lerp(-2.25, -0.35, ease), 0, -0.15);
        rig.armL.rotation.set(-0.65, 0.25, 0.15);
      }
      return;
    }

    if (actionType === 'shovel_dig') {
      // 🚜 삽: 양손으로 쥐고 땅에 깊게 꽂은 뒤 흙을 퍼 올리기
      if (p < 0.48) {
        const k = Math.sin((p / 0.48) * (Math.PI * 0.5));
        rig.bodyPivot.position.y = -0.10 * k;
        rig.waistGrp.rotation.x = 0.58 * k;
        rig.armR.rotation.set(-0.95 * k, -0.2, -0.1);
        rig.armL.rotation.set(-1.05 * k, 0.32, 0.1);
      } else {
        const k = Math.sin(((p - 0.48) / 0.52) * Math.PI);
        rig.waistGrp.rotation.x = 0.58 - 0.78 * k;
        rig.armR.rotation.set(-0.95 - 0.85 * k, -0.15, -0.1);
        rig.armL.rotation.set(-1.05 - 0.75 * k, 0.28, 0.1);
      }
      return;
    }

    if (actionType === 'seed_scatter') {
      // 🌱 씨앗 주머니: 허리를 살짝 숙여 오른손을 좌우로 흔들며 포물선 씨앗 뿌리기
      const sway = Math.sin(p * Math.PI * 4);
      rig.waistGrp.rotation.x = 0.34;
      rig.waistGrp.rotation.y = sway * 0.28;
      rig.armR.rotation.set(-1.25, sway * 0.52, -0.25);
      rig.armL.rotation.set(-0.65, 0, 0.25);
      return;
    }

    if (actionType === 'water_pour') {
      // 💧 물뿌리개: 앞으로 내밀어 45도 기울여 부드럽게 좌우로 흔들기
      const sway = Math.sin(p * Math.PI * 3) * 0.22;
      rig.waistGrp.rotation.x = 0.24;
      rig.waistGrp.rotation.y = sway;
      rig.armR.rotation.set(-1.18, sway * 0.6, -0.12);
      rig.armL.rotation.set(-0.95, 0.28, 0.12);
      return;
    }

    if (actionType === 'rod_fish') {
      // 🎣 낚싯대: 휘둘러 던지는 캐스팅 -> 대기 -> 몸을 뒤로 젖혀 낚아채는 챔질!
      if (p < 0.32) {
        const k = p / 0.32;
        rig.waistGrp.rotation.x = THREE.MathUtils.lerp(-0.32, 0.35, k);
        rig.armR.rotation.set(THREE.MathUtils.lerp(-2.4, -1.05, k), 0, -0.15);
      } else if (p < 0.68) {
        rig.waistGrp.rotation.x = 0.18;
        rig.armR.rotation.set(-1.12 + Math.sin(p * 24) * 0.06, 0, -0.15);
      } else {
        const k = (p - 0.68) / 0.32;
        rig.waistGrp.rotation.x = -0.44 * Math.sin(k * Math.PI);
        rig.armR.rotation.set(-2.35, 0, -0.18);
        rig.armL.rotation.set(-1.6, 0, 0.25);
      }
      return;
    }

    if (actionType === 'pickaxe_mine' || actionType === 'net_swing') {
      // ⛏️ 보석 곡괭이 / 🦋 잠자리채: 머리 위로 높이 들어 힘차게 내려치기
      const strike = p < 0.42 ? (p / 0.42) : 1 - Math.min(1, (p - 0.42) / 0.32) * 1.6;
      if (p < 0.42) {
        rig.waistGrp.rotation.x = -0.28 * strike;
        rig.armR.rotation.set(-2.65 * strike, 0, -0.15);
        rig.armL.rotation.set(-2.35 * strike, 0.25, 0.15);
      } else {
        const down = Math.min(1, (p - 0.42) / 0.28);
        rig.waistGrp.rotation.x = THREE.MathUtils.lerp(-0.28, 0.56, down);
        rig.armR.rotation.set(THREE.MathUtils.lerp(-2.65, -0.32, down), 0, -0.12);
        rig.armL.rotation.set(THREE.MathUtils.lerp(-2.35, -0.42, down), 0.22, 0.12);
      }
      return;
    }

    if (actionType === 'hammer_build') {
      // 🔨 건축 망치: 경쾌한 3연타 망치질 모션
      const beat = Math.abs(Math.sin(p * Math.PI * 3));
      rig.waistGrp.rotation.x = 0.15 + beat * 0.28;
      rig.armR.rotation.set(-1.85 + beat * 1.25, 0, -0.18);
      rig.armL.rotation.set(-0.55, 0, 0.26);
      return;
    }
  }

  // 2) 드레스업 스튜디오 전용 생동감 아이들 포즈 (숨쉬기 · 고개 갸우뚱 · 손 흔들기)
  if (studioIdle) {
    rig.bodyPivot.position.y = Math.sin(t * 2.2) * 0.016;
    rig.torsoGrp.rotation.z = Math.sin(t * 1.3) * 0.03;
    rig.headGrp.rotation.z = Math.sin(t * 1.65) * 0.085;
    rig.headGrp.rotation.y = Math.sin(t * 0.9) * 0.09;
    rig.armL.rotation.x = Math.sin(t * 1.8) * 0.08;
    if (waveTimer > 0) {
      rig.armR.rotation.z = -2.35 + Math.sin(t * 12.5) * 0.28;
      rig.armR.rotation.x = -0.22;
      rig.headGrp.rotation.z = -0.12;
    } else {
      rig.armR.rotation.x = -Math.sin(t * 1.8) * 0.08;
    }
    return;
  }

  // 3) 월드 보행 & 대기 모션
  if (moving) {
    const swing = Math.sin(bobPhase) * 0.62;
    rig.legL.rotation.x = swing;
    rig.legR.rotation.x = -swing;
    rig.armL.rotation.x = -swing * 0.72;
    rig.armR.rotation.x = activeTool !== 'hand' ? -0.58 + swing * 0.25 : swing * 0.72;
    rig.torsoGrp.rotation.z = Math.cos(bobPhase) * 0.04;
  } else {
    rig.bodyPivot.position.y = Math.sin(t * 2.1) * 0.012;
    rig.headGrp.rotation.z = Math.sin(t * 1.3) * 0.04;
    if (activeTool !== 'hand') {
      rig.armR.rotation.x = -0.52 + Math.sin(t * 2.1) * 0.04;
    }
  }
}

// ==================== STEP 3.1 & STEP 6.2: 오프스크린 3D WebGL 썸네일 렌더러 (도구 9종 & 의상 파츠 48종) ====================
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
    const amb = new THREE.AmbientLight(0xffffff, 0.45);
    const key = new THREE.DirectionalLight(0xFFF6E5, 2.2);
    key.position.set(3, 5, 4);
    const fill = new THREE.HemisphereLight(0xB8D4F5, 0x385A52, 0.85);
    const rim = new THREE.DirectionalLight(0xA8D8FF, 1.1);
    rim.position.set(-3, 2, -3);
    sc.add(amb, key, fill, rim);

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
      const maxD = Math.max(size.x, size.y, size.z, 0.35);
      mesh.position.sub(center);
      holder.add(mesh);
      holder.rotation.set(0.28, -0.58, -0.42);
      sc.add(holder);

      cam.position.set(0, 0.05, maxD * 2.15);
      cam.lookAt(0, 0, 0);
      ren.render(sc, cam);
      toolIconDataUrls.set(tool.id, canvas.toDataURL('image/png'));
      sc.remove(holder);
    }
  });

  return { toolIconDataUrls, partThumbDataUrls };
}

function ensureCategoryPartThumbs(catId) {
  if (!catId || generatedPartCats.has(catId)) return;
  generatedPartCats.add(catId);

  const camPresets = {
    hair: { pos: [0.22, 1.27, 2.05], look: [0, 1.22, 0] },
    face: { pos: [0.0, 1.21, 1.52], look: [0, 1.20, 0.05] },
    dress: { pos: [0.18, 0.78, 2.48], look: [0, 0.70, 0] },
    top: { pos: [0.18, 0.86, 1.85], look: [0, 0.80, 0] },
    bottom: { pos: [0.18, 0.48, 1.82], look: [0, 0.42, 0] },
    socks: { pos: [0.24, 0.24, 1.55], look: [0, 0.18, 0] },
    shoes: { pos: [0.28, 0.16, 1.35], look: [0, 0.08, 0.02] },
    acc: { pos: [0.28, 1.06, 2.68], look: [0, 0.94, 0] }
  };

  withThumbRenderer((ren, sc, cam, canvas) => {
    const list = DRESSUP_PARTS[catId] || [];
    const cp = camPresets[catId] || camPresets.dress;
    for (const part of list) {
      const sampleCfg = normalizeAvatarState({
        parts: {
          dress: catId === 'top' || catId === 'bottom' ? 'none' : (catId === 'dress' ? part.id : 'apron_onepiece'),
          [catId]: part.id
        },
        dyes: {
          [catId]: [part.baseC1 || '#74A892', part.baseC2 || '#FFF6E6']
        }
      });
      const doll = buildPetitPlanetStylizedAvatar(sampleCfg, 1.0, false);
      if (catId === 'acc' && (part.slot === 'bag' || part.slot === 'back')) {
        doll.rotation.y = Math.PI * 0.78;
      } else {
        doll.rotation.y = 0.16;
      }
      sc.add(doll);

      cam.position.set(cp.pos[0], cp.pos[1], cp.pos[2]);
      cam.lookAt(cp.look[0], cp.look[1], cp.look[2]);
      ren.render(sc, cam);
      partThumbDataUrls.set(`${catId}:${part.id}`, canvas.toDataURL('image/png'));
      sc.remove(doll);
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
