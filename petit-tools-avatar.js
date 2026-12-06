// 쁘띠 플래닛(Petit Planet) — 3.5~4등신 애니메이션풍 3D 인간형 캐릭터 · 양손 대형 3D 도구 파지 · 관절 액션 · 오프스크린 3D 썸네일 모듈
import * as THREE from 'three';
import { DRESSUP_CATEGORIES, DRESSUP_PARTS, RADIAL_TOOLS } from './petit-catalog.js';
import { getSoftShadowTexture } from './petit-textures.js';

const sphereGeo = new THREE.SphereGeometry(0.5, 24, 20);
const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 20);
const coneGeo = new THREE.ConeGeometry(0.5, 1, 20);
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const torusGeo = new THREE.TorusGeometry(0.5, 0.12, 12, 28);
const smileArcGeo = new THREE.TorusGeometry(0.032, 0.008, 10, 22, Math.PI * 0.85);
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
export function createOmbreTwoToneMaterial(hex1 = '#2D7A47', hex2 = '#FAF4E6', minY = -0.25, maxY = 0.25, opts = {}) {
  const col1 = new THREE.Color(hex1);
  const col2 = new THREE.Color(hex2);
  const mat = opts.physical
    ? new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: opts.roughness ?? 0.20,
        metalness: opts.metalness ?? 0.05,
        clearcoat: opts.clearcoat ?? 0.88,
        clearcoatRoughness: 0.10,
        iridescence: opts.iridescence ?? 0,
        transmission: opts.transmission ?? 0,
        transparent: Boolean(opts.transparent),
        opacity: opts.opacity ?? 1
      })
    : new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: opts.roughness ?? 0.62,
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

function stdMat(hex, rough = 0.60, metal = 0.05, emissive = 0x000000, emissiveIntensity = 0) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: rough,
    metalness: metal,
    emissive: new THREE.Color(emissive),
    emissiveIntensity
  });
}

// ==================== STEP 2.3 & STEP 4: 캐릭터 몸집만 한 대형 입체 3D 도구 메쉬 생성기 ====================
const TWO_HANDED_TOOLS = new Set(['shovel', 'axe', 'watering', 'rod', 'pickaxe', 'hammer']);

export function isTwoHandedTool(toolId) {
  return TWO_HANDED_TOOLS.has(toolId);
}

export function build3DToolMesh(toolId) {
  const g = new THREE.Group();
  g.name = `tool3d_${toolId}`;

  const woodShaft = stdMat('#8C5832', 0.62, 0.04);
  const darkGrip = stdMat('#4A2C18', 0.72, 0.02);
  const steelMat = stdMat('#D8E2EC', 0.24, 0.82);
  const darkSteel = stdMat('#64748B', 0.34, 0.74);
  const goldTrim = stdMat('#F59E0B', 0.24, 0.72);

  if (toolId === 'axe') {
    // 캐릭터 몸집만 한 대형 양손 벌목 도끼 (길이 ~1.18m)
    addMesh(g, cylGeo, woodShaft, 0, 0.44, 0, 0, 0, 0, 0.068, 1.12, 0.068);
    addMesh(g, cylGeo, darkGrip, 0, 0.08, 0, 0, 0, 0, 0.082, 0.32, 0.082);
    addMesh(g, cylGeo, darkGrip, 0, 0.48, 0, 0, 0, 0, 0.078, 0.18, 0.078);
    addMesh(g, sphereGeo, goldTrim, 0, -0.14, 0, 0, 0, 0, 0.105, 0.09, 0.105);
    addMesh(g, boxGeo, darkSteel, 0.03, 0.86, 0, 0, 0, 0, 0.18, 0.22, 0.12);
    addMesh(g, cylGeo, steelMat, 0.20, 0.86, 0, Math.PI / 2, 0, 0, 0.38, 0.055, 0.44);
    addMesh(g, boxGeo, steelMat, 0.28, 0.86, 0, 0, 0, 0.12, 0.14, 0.42, 0.03);
    addMesh(g, coneGeo, goldTrim, 0, 1.03, 0, 0, 0, 0, 0.085, 0.10, 0.085);
  } else if (toolId === 'shovel') {
    // 레퍼런스 스타일 큼직한 양손 원예·논밭 3D 삽 (길이 ~1.28m, D-핸들 + 넓은 강철 삽날)
    addMesh(g, cylGeo, woodShaft, 0, 0.44, 0, 0, 0, 0, 0.064, 1.02, 0.064);
    addMesh(g, cylGeo, darkGrip, 0, 0.38, 0, 0, 0, 0, 0.076, 0.20, 0.076);
    // 상단 D자 손잡이 (오른손 파지부)
    addMesh(g, cylGeo, darkGrip, -0.08, -0.05, 0, 0, 0, 0.35, 0.045, 0.16, 0.045);
    addMesh(g, cylGeo, darkGrip, 0.08, -0.05, 0, 0, 0, -0.35, 0.045, 0.16, 0.045);
    addMesh(g, cylGeo, goldTrim, 0, -0.12, 0, 0, 0, Math.PI / 2, 0.052, 0.22, 0.052);
    // 큼직하고 입체적인 오목 강철 삽날
    addMesh(g, cylGeo, goldTrim, 0, 0.90, 0, 0, 0, 0, 0.092, 0.10, 0.092);
    addMesh(g, boxGeo, steelMat, 0, 1.06, 0.015, 0.12, 0, 0, 0.34, 0.34, 0.045);
    addMesh(g, coneGeo, steelMat, 0, 1.28, 0.03, 0.14, Math.PI / 4, 0, 0.35, 0.22, 0.055);
  } else if (toolId === 'watering') {
    // 양손으로 큼직하게 안아 드는 코발트·민트 대형 3D 물뿌리개
    const canMat = new THREE.MeshPhysicalMaterial({ color: '#2B8BE6', roughness: 0.22, metalness: 0.18, clearcoat: 0.9 });
    const spoutGold = stdMat('#FBBF24', 0.25, 0.68);
    addMesh(g, cylGeo, canMat, 0, 0.32, 0.04, 0, 0, 0, 0.38, 0.42, 0.36);
    addMesh(g, torusGeo, goldTrim, 0, 0.52, 0.04, Math.PI / 2, 0, 0, 0.36, 0.36, 0.18);
    // 상단·후면 아치형 양손 손잡이
    addMesh(g, torusGeo, stdMat('#FAF5E8', 0.35), 0, 0.44, -0.08, 0, Math.PI / 2, 0, 0.42, 0.44, 0.22);
    // 길고 큼직한 물줄기 주둥이 & 황금 분사구 헤드
    addMesh(g, cylGeo, canMat, 0, 0.52, 0.32, 0.85, 0, 0, 0.095, 0.54, 0.095);
    addMesh(g, coneGeo, spoutGold, 0, 0.70, 0.54, -0.72, 0, 0, 0.24, 0.14, 0.24);
    addMesh(g, sphereGeo, stdMat('#60A5FA', 0.15), 0, 0.74, 0.59, 0, 0, 0, 0.17, 0.06, 0.17);
  } else if (toolId === 'rod') {
    // 길고 탄력 있는 대나무·카본 3D 양손 낚싯대 (길이 ~1.55m) + 골드 릴 + 반짝이는 찌
    const bambooMat = stdMat('#B07D3C', 0.46, 0.08);
    addMesh(g, cylGeo, darkGrip, 0, 0.08, 0, 0, 0, 0, 0.072, 0.36, 0.072);
    addMesh(g, cylGeo, bambooMat, 0, 0.62, 0, 0, 0, 0, 0.048, 0.85, 0.048);
    addMesh(g, cylGeo, bambooMat, 0, 1.25, 0.04, 0.08, 0, 0, 0.028, 0.62, 0.028);
    // 골드 스피닝 릴
    addMesh(g, cylGeo, goldTrim, 0.065, 0.24, 0.04, 0, 0, Math.PI / 2, 0.14, 0.075, 0.14);
    // 낚싯줄 & 홍백 찌
    addMesh(g, cylGeo, stdMat('#E2E8F0', 0.3), 0, 1.18, 0.22, 0.22, 0, 0, 0.009, 0.68, 0.009);
    addMesh(g, sphereGeo, stdMat('#EF4444', 0.25), 0, 0.84, 0.30, 0, 0, 0, 0.11, 0.13, 0.11);
    addMesh(g, sphereGeo, stdMat('#FFFFFF', 0.25), 0, 0.78, 0.30, 0, 0, 0, 0.10, 0.09, 0.10);
  } else if (toolId === 'hammer') {
    // 큼직한 양손 건축·지형변형 목수 망치 (길이 ~1.08m)
    const oakHead = stdMat('#9C5D30', 0.48, 0.08);
    addMesh(g, cylGeo, woodShaft, 0, 0.40, 0, 0, 0, 0, 0.066, 0.98, 0.066);
    addMesh(g, cylGeo, darkGrip, 0, 0.08, 0, 0, 0, 0, 0.082, 0.28, 0.082);
    addMesh(g, cylGeo, oakHead, 0, 0.84, 0, Math.PI / 2, 0, 0, 0.28, 0.48, 0.28);
    addMesh(g, cylGeo, goldTrim, 0, 0.84, 0.24, Math.PI / 2, 0, 0, 0.295, 0.055, 0.295);
    addMesh(g, cylGeo, steelMat, 0, 0.84, -0.24, Math.PI / 2, 0, 0, 0.295, 0.055, 0.295);
  } else if (toolId === 'pickaxe') {
    // 희귀 광물 채광용 대형 크리스탈 보석 곡괭이 (길이 ~1.18m)
    const gemBlade = new THREE.MeshPhysicalMaterial({
      color: '#60A5FA',
      emissive: '#3B82F6',
      emissiveIntensity: 0.28,
      roughness: 0.10,
      metalness: 0.12,
      clearcoat: 1.0,
      iridescence: 0.85
    });
    addMesh(g, cylGeo, woodShaft, 0, 0.44, 0, 0, 0, 0, 0.066, 1.08, 0.066);
    addMesh(g, cylGeo, darkGrip, 0, 0.10, 0, 0, 0, 0, 0.082, 0.30, 0.082);
    addMesh(g, boxGeo, goldTrim, 0, 0.88, 0, 0, 0, 0, 0.15, 0.15, 0.15);
    addMesh(g, coneGeo, gemBlade, 0, 0.87, 0.28, Math.PI * 0.56, 0, 0, 0.14, 0.48, 0.12);
    addMesh(g, coneGeo, gemBlade, 0, 0.87, -0.28, -Math.PI * 0.56, 0, 0, 0.14, 0.48, 0.12);
    addMesh(g, octGeo, gemBlade, 0, 1.04, 0, 0, 0, 0, 0.16, 0.20, 0.16);
  } else if (toolId === 'seed_bag') {
    // 큼직한 황마 씨앗 주머니 & 황금 볍씨 알갱이
    const burlapMat = stdMat('#C99E67', 0.84, 0.01);
    const greenTie = stdMat('#2D7A47', 0.5);
    addMesh(g, sphereGeo, burlapMat, 0, 0.18, 0.04, 0, 0, 0, 0.34, 0.38, 0.30);
    addMesh(g, torusGeo, greenTie, 0, 0.34, 0.04, Math.PI / 2, 0, 0, 0.20, 0.20, 0.18);
    addMesh(g, coneGeo, burlapMat, 0, 0.43, 0.04, Math.PI, 0, 0, 0.24, 0.14, 0.22);
    addMesh(g, sphereGeo, stdMat('#FACC15', 0.35), 0, 0.20, 0.19, 0, 0, 0, 0.11, 0.14, 0.05);
  } else {
    // 맨손 채집용 가드닝 장갑 & 새싹 엠블럼
    const gloveMat = stdMat('#FAF5E8', 0.65);
    const cuffMat = stdMat('#2D7A47', 0.55);
    addMesh(g, sphereGeo, gloveMat, 0, 0.14, 0, 0, 0, 0, 0.24, 0.28, 0.18);
    addMesh(g, sphereGeo, gloveMat, 0.11, 0.12, 0.02, 0, 0, -0.45, 0.10, 0.16, 0.10);
    addMesh(g, cylGeo, cuffMat, 0, 0.0, 0, 0, 0, 0, 0.22, 0.10, 0.18);
  }

  return g;
}

// ==================== STEP 2.3 & STEP 7.1: 예쁘고 귀여운 3.5~4등신 애니메이션풍 3D 인간형 캐릭터 ====================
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

export function buildPetitPlanetStylizedAvatar(rawAvatarCfg, worldScale = 1.0, withShadow = true) {
  const cfg = normalizeAvatarState(rawAvatarCfg);
  const g = new THREE.Group();

  if (withShadow) {
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 1.18),
      new THREE.MeshBasicMaterial({ map: getSoftShadowTexture(), transparent: true, opacity: 0.88, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.02;
    g.add(sh);
  }

  const skinMat = stdMat(cfg.skinHex || '#FFE4CE', 0.66, 0.02);
  const blushMat = new THREE.MeshStandardMaterial({ color: '#FF8FA3', roughness: 0.7, transparent: true, opacity: 0.58 });
  const darkLineMat = stdMat('#2D1E18', 0.42, 0.02);
  const whiteSparkle = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const buckleGold = stdMat('#EAB308', 0.25, 0.68);

  // 3.6등신 황금 비율 골격 (총 신장 ~1.48m, 머리 높이 ~0.40m -> 날렵하고 귀여운 애니메이션풍 인간형!)
  const bodyPivot = new THREE.Group();
  g.add(bodyPivot);

  const hipGrp = new THREE.Group();
  hipGrp.position.set(0, 0.48, 0);
  bodyPivot.add(hipGrp);

  const waistGrp = new THREE.Group();
  waistGrp.position.set(0, 0.50, 0);
  bodyPivot.add(waistGrp);

  const torsoGrp = new THREE.Group();
  torsoGrp.position.set(0, 0.11, 0);
  waistGrp.add(torsoGrp);

  const headGrp = new THREE.Group();
  headGrp.position.set(0, 0.44, 0);
  torsoGrp.add(headGrp);

  // 1) 날렵한 다리 · 양말(⑥ socks) · 액티브 운동화/부츠(⑦ shoes)
  const legL = new THREE.Group();
  legL.position.set(-0.12, 0, 0);
  const legR = new THREE.Group();
  legR.position.set(0.12, 0, 0);
  hipGrp.add(legL, legR);

  const [sockC1, sockC2] = cfg.dyes.socks;
  const sockMat = createOmbreTwoToneMaterial(sockC1, sockC2, -0.34, 0.02, { roughness: 0.66 });
  const [shoeC1, shoeC2] = cfg.dyes.shoes;
  const shoeMat = createOmbreTwoToneMaterial(shoeC1, shoeC2, -0.06, 0.08, { roughness: 0.40, metalness: 0.08 });
  const soleMat = stdMat('#F8FAFC', 0.65);

  const sockStyle = cfg.parts.socks;
  const shoeStyle = cfg.parts.shoes;

  for (const [leg, side] of [[legL, -1], [legR, 1]]) {
    const baseLegMat = (sockStyle === 'cozy_leggings' || sockStyle === 'star_tights') ? sockMat : skinMat;
    addMesh(leg, cylGeo, baseLegMat, 0, -0.19, 0, 0, 0, 0, 0.135, 0.39, 0.135);

    if (sockStyle === 'knee_stripe') {
      addMesh(leg, cylGeo, sockMat, 0, -0.26, 0, 0, 0, 0, 0.146, 0.22, 0.146);
      addMesh(leg, cylGeo, stdMat(sockC2, 0.55), 0, -0.17, 0, 0, 0, 0, 0.150, 0.028, 0.150);
    } else if (sockStyle === 'frill_ankle') {
      addMesh(leg, cylGeo, sockMat, 0, -0.31, 0, 0, 0, 0, 0.148, 0.12, 0.148);
    } else if (sockStyle === 'loose_warmers') {
      addMesh(leg, cylGeo, sockMat, 0, -0.27, 0, 0, 0, 0, 0.172, 0.20, 0.172);
    }

    const foot = new THREE.Group();
    foot.position.set(0, -0.40, 0.038);
    leg.add(foot);

    addMesh(foot, boxGeo, soleMat, 0, -0.048, 0.015, 0, 0, 0, 0.18, 0.045, 0.29);
    addMesh(foot, sphereGeo, shoeMat, 0, 0.0, 0.012, 0, 0, 0, 0.18, 0.12, 0.28);
    if (shoeStyle === 'chunky_sneakers') {
      addMesh(foot, boxGeo, stdMat('#FFFFFF', 0.45), 0, -0.04, 0.015, 0, 0, 0, 0.20, 0.055, 0.31);
      addMesh(foot, boxGeo, stdMat(shoeC2, 0.45), side * 0.085, 0.01, 0.01, 0, 0, 0, 0.025, 0.05, 0.14);
      addMesh(foot, boxGeo, stdMat('#FFFFFF', 0.5), 0, 0.042, 0.035, -0.22, 0, 0, 0.11, 0.025, 0.10);
    } else if (shoeStyle === 'lace_boots' || shoeStyle === 'rain_boots') {
      addMesh(foot, cylGeo, shoeMat, 0, 0.085, -0.02, 0, 0, 0, 0.165, 0.15, 0.165);
    } else if (shoeStyle === 'mary_jane') {
      addMesh(foot, boxGeo, shoeMat, 0, 0.045, 0.0, 0, 0, 0, 0.178, 0.025, 0.045);
      addMesh(foot, sphereGeo, buckleGold, side * 0.085, 0.045, 0.0, 0, 0, 0, 0.038, 0.038, 0.038);
    } else if (shoeStyle === 'penny_loafers') {
      addMesh(foot, boxGeo, buckleGold, 0, 0.05, 0.04, 0, 0, 0, 0.115, 0.024, 0.035);
    } else if (shoeStyle === 'ribbon_flats') {
      addMesh(foot, boxGeo, stdMat(shoeC2, 0.5), 0, 0.045, 0.07, 0, 0, 0, 0.11, 0.025, 0.05);
    }
  }

  // 2) 상·하의 (필드 조끼 & 셔츠 + 아웃도어 카고 반바지 기본!) 또는 원피스(③ dress)
  const hasDress = cfg.parts.dress && cfg.parts.dress !== 'none';
  const [dressC1, dressC2] = cfg.dyes.dress;
  const [topC1, topC2] = cfg.dyes.top;
  const [botC1, botC2] = cfg.dyes.bottom;

  const dressMat = createOmbreTwoToneMaterial(dressC1, dressC2, -0.32, 0.26, { roughness: 0.60 });
  const topMat = createOmbreTwoToneMaterial(topC1, topC2, -0.16, 0.24, { roughness: 0.58 });
  const botMat = createOmbreTwoToneMaterial(botC1, botC2, -0.22, 0.08, { roughness: 0.62 });

  // 목 라인
  addMesh(torsoGrp, cylGeo, skinMat, 0, 0.27, 0, 0, 0, 0, 0.135, 0.16, 0.135);

  if (hasDress) {
    const dId = cfg.parts.dress;
    addMesh(torsoGrp, cylGeo, dressMat, 0, 0.08, 0, 0, 0, 0, 0.35, 0.34, 0.27);
    if (dId === 'overall_jumper') {
      addMesh(torsoGrp, cylGeo, stdMat(dressC2, 0.6), 0, 0.11, 0, 0, 0, 0, 0.355, 0.26, 0.275);
      addMesh(torsoGrp, boxGeo, dressMat, 0, 0.04, 0.145, 0, 0, 0, 0.24, 0.24, 0.04);
      addMesh(hipGrp, cylGeo, dressMat, -0.12, -0.08, 0, 0, 0, 0, 0.19, 0.22, 0.19);
      addMesh(hipGrp, cylGeo, dressMat, 0.12, -0.08, 0, 0, 0, 0, 0.19, 0.22, 0.19);
    } else if (dId === 'sailor_dress') {
      addMesh(torsoGrp, coneGeo, dressMat, 0, -0.15, 0, 0, 0, 0, 0.58, 0.38, 0.48);
      addMesh(torsoGrp, boxGeo, stdMat(dressC2, 0.55), 0, 0.21, -0.01, 0.10, 0, 0, 0.40, 0.055, 0.31);
      addMesh(torsoGrp, coneGeo, stdMat('#EF4444', 0.5), 0, 0.13, 0.15, Math.PI, 0, 0, 0.10, 0.14, 0.04);
    } else if (dId === 'atelier_coatdress') {
      addMesh(torsoGrp, coneGeo, dressMat, 0, -0.14, 0, 0, 0, 0, 0.56, 0.40, 0.46);
      addMesh(torsoGrp, coneGeo, stdMat(dressC2, 0.55), 0, 0.15, 0, 0, 0, 0, 0.48, 0.18, 0.38);
    } else {
      addMesh(torsoGrp, coneGeo, dressMat, 0, -0.15, 0, 0, 0, 0, 0.60, 0.40, 0.50);
      addMesh(torsoGrp, boxGeo, stdMat(dressC2, 0.6), 0, -0.06, 0.16, -0.14, 0, 0, 0.26, 0.34, 0.035);
    }
  } else {
    const tId = cfg.parts.top;
    if (tId === 'vest_shirt') {
      // 흰/크림 이너 셔츠 + 포레스트 그린 필드 아웃도어 조끼 + 셔츠 카라 & 포켓 디테일!
      addMesh(torsoGrp, cylGeo, stdMat(topC2, 0.58), 0, 0.08, 0, 0, 0, 0, 0.33, 0.33, 0.25);
      addMesh(torsoGrp, cylGeo, topMat, 0, 0.07, 0, 0, 0, 0, 0.36, 0.29, 0.275);
      // 셔츠 브이넥 & 칼라
      addMesh(torsoGrp, coneGeo, stdMat(topC2, 0.55), 0, 0.18, 0.135, Math.PI, 0, 0, 0.12, 0.14, 0.04);
      addMesh(torsoGrp, boxGeo, buckleGold, 0.09, 0.03, 0.14, 0, 0, 0, 0.06, 0.06, 0.025);
    } else {
      addMesh(torsoGrp, cylGeo, topMat, 0, 0.08, 0, 0, 0, 0, 0.35, 0.33, 0.27);
      if (tId === 'hoodie_crop') {
        addMesh(torsoGrp, torusGeo, stdMat(topC2, 0.6), 0, 0.22, -0.03, Math.PI / 2 - 0.2, 0, 0, 0.26, 0.26, 0.22);
      } else if (tId === 'sailor_collar') {
        addMesh(torsoGrp, boxGeo, stdMat(topC2, 0.55), 0, 0.21, -0.01, 0.1, 0, 0, 0.40, 0.05, 0.30);
      } else if (tId === 'knit_cardigan') {
        addMesh(torsoGrp, boxGeo, stdMat(topC2, 0.6), 0, 0.08, 0.14, 0, 0, 0, 0.06, 0.30, 0.03);
      } else if (tId === 'star_capelet') {
        addMesh(torsoGrp, coneGeo, topMat, 0, 0.14, 0, 0, 0, 0, 0.50, 0.22, 0.40);
      }
    }

    const bId = cfg.parts.bottom;
    if (bId === 'wide_cargo' || bId === 'linen_slacks' || bId === 'pumpkin_shorts') {
      // 활동적인 아웃도어 롤업 반바지 + 가죽 벨트!
      addMesh(hipGrp, boxGeo, stdMat('#5C3A21', 0.55), 0, 0.02, 0, 0, 0, 0, 0.35, 0.045, 0.27);
      addMesh(hipGrp, boxGeo, buckleGold, 0, 0.02, 0.14, 0, 0, 0, 0.065, 0.05, 0.02);
      addMesh(hipGrp, cylGeo, botMat, 0, -0.04, 0, 0, 0, 0, 0.35, 0.12, 0.27);
      addMesh(hipGrp, cylGeo, botMat, -0.115, -0.12, 0, 0, 0, 0, 0.178, 0.20, 0.178);
      addMesh(hipGrp, cylGeo, botMat, 0.115, -0.12, 0, 0, 0, 0, 0.178, 0.20, 0.178);
      // 롤업 밑단 커프스
      addMesh(hipGrp, cylGeo, stdMat(botC2, 0.6), -0.115, -0.21, 0, 0, 0, 0, 0.186, 0.036, 0.186);
      addMesh(hipGrp, cylGeo, stdMat(botC2, 0.6), 0.115, -0.21, 0, 0, 0, 0, 0.186, 0.036, 0.186);
    } else {
      addMesh(hipGrp, coneGeo, botMat, 0, -0.09, 0, 0, 0, 0, 0.54, 0.28, 0.44);
    }
  }

  // 3) 양팔 관절 & 대형 도구 양손 파지 소켓(toolSocket)
  const sleeveHex1 = hasDress ? dressC1 : (cfg.parts.top === 'vest_shirt' ? topC2 : topC1);
  const sleeveHex2 = hasDress ? dressC2 : topC2;
  const sleeveMat = createOmbreTwoToneMaterial(sleeveHex1, sleeveHex2, -0.24, 0.08, { roughness: 0.60 });

  const armL = new THREE.Group();
  armL.position.set(-0.22, 0.21, 0.0);
  armL.rotation.set(0.08, 0, 0.20);
  torsoGrp.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.22, 0.21, 0.0);
  armR.rotation.set(0.08, 0, -0.20);
  torsoGrp.add(armR);

  addMesh(armL, sphereGeo, sleeveMat, 0, -0.02, 0, 0, 0, 0, 0.135, 0.135, 0.135);
  addMesh(armL, cylGeo, sleeveMat, -0.01, -0.10, 0.01, -0.10, 0, 0, 0.115, 0.16, 0.115);
  addMesh(armL, cylGeo, skinMat, -0.012, -0.21, 0.02, -0.10, 0, 0, 0.098, 0.14, 0.098);
  addMesh(armL, sphereGeo, skinMat, -0.015, -0.29, 0.03, 0, 0, 0, 0.11, 0.11, 0.11);

  addMesh(armR, sphereGeo, sleeveMat, 0, -0.02, 0, 0, 0, 0, 0.135, 0.135, 0.135);
  addMesh(armR, cylGeo, sleeveMat, 0.01, -0.10, 0.01, -0.10, 0, 0, 0.115, 0.16, 0.115);
  addMesh(armR, cylGeo, skinMat, 0.012, -0.21, 0.02, -0.10, 0, 0, 0.098, 0.14, 0.098);
  addMesh(armR, sphereGeo, skinMat, 0.015, -0.29, 0.03, 0, 0, 0, 0.11, 0.11, 0.11);

  // 오른손 메인 소켓: 대형 도구가 몸 앞 대각선(우측 하단 그립 ➔ 좌측 상단 날/헤드)으로 자연스럽게 가로지르도록 배치!
  const toolSocket = new THREE.Group();
  toolSocket.position.set(0.01, -0.30, 0.06);
  toolSocket.rotation.set(0.55, 0.12, 0.58);
  armR.add(toolSocket);

  // 수확 시 머리 위로 들어 올리는 자랑용 농작물 다발 소켓
  const overheadPrizeSocket = new THREE.Group();
  overheadPrizeSocket.position.set(0, 0.64, 0.14);
  overheadPrizeSocket.visible = false;
  addMesh(overheadPrizeSocket, cylGeo, stdMat('#EAB308', 0.42), 0, -0.04, 0, 0, 0, 0, 0.22, 0.28, 0.22);
  addMesh(overheadPrizeSocket, coneGeo, stdMat('#4ADE80', 0.48), -0.06, 0.16, 0, 0, 0, 0.28, 0.14, 0.24, 0.12);
  addMesh(overheadPrizeSocket, coneGeo, stdMat('#FACC15', 0.42), 0.06, 0.18, 0, 0, 0, -0.24, 0.14, 0.26, 0.12);
  headGrp.add(overheadPrizeSocket);

  // 4) 맑고 큰 눈동자를 가진 귀여운 애니메이션풍 얼굴 (② face)
  addMesh(headGrp, sphereGeo, skinMat, 0, 0.18, 0, 0, 0, 0, 0.48, 0.45, 0.46);
  addMesh(headGrp, sphereGeo, skinMat, -0.12, 0.11, 0.13, 0, 0, 0, 0.17, 0.14, 0.14);
  addMesh(headGrp, sphereGeo, skinMat, 0.12, 0.11, 0.13, 0, 0, 0, 0.17, 0.14, 0.14);
  addMesh(headGrp, sphereGeo, skinMat, -0.245, 0.165, -0.01, 0, 0, 0, 0.085, 0.11, 0.065);
  addMesh(headGrp, sphereGeo, skinMat, 0.245, 0.165, -0.01, 0, 0, 0, 0.085, 0.11, 0.065);
  // 오똑한 작은 코 · 생기가 도는 볼터치 · 귀여운 ◡ 미소
  addMesh(headGrp, sphereGeo, skinMat, 0, 0.148, 0.236, 0, 0, 0, 0.038, 0.034, 0.042);
  addMesh(headGrp, sphereGeo, blushMat, -0.145, 0.12, 0.205, 0, -0.30, 0, 0.085, 0.046, 0.025);
  addMesh(headGrp, sphereGeo, blushMat, 0.145, 0.12, 0.205, 0, 0.30, 0, 0.085, 0.046, 0.025);
  addMesh(headGrp, smileArcGeo, stdMat('#C85A5A', 0.52), 0, 0.122, 0.228, 0.10, 0, Math.PI * 1.07, 0.88, 0.78, 1);

  const [lensC1, lensC2] = cfg.dyes.face;
  const faceSpec = DRESSUP_PARTS.face.find((f) => f.id === cfg.parts.face) || DRESSUP_PARTS.face[0];
  const irisMat = createOmbreTwoToneMaterial(lensC1, lensC2, -0.055, 0.055, {
    physical: true,
    roughness: 0.06,
    clearcoat: 1.0
  });
  const scleraMat = stdMat('#FFFFFF', 0.20);
  const lashTilt = faceSpec.eyeShape === 'cat' ? -0.16 : 0;

  const eyelids = [];
  for (const side of [-1, 1]) {
    const eyeRoot = new THREE.Group();
    eyeRoot.position.set(side * 0.102, 0.175, 0.214);
    headGrp.add(eyeRoot);

    addMesh(eyeRoot, sphereGeo, scleraMat, 0, 0, -0.006, 0, 0, 0, 0.106, 0.120, 0.038);
    addMesh(eyeRoot, sphereGeo, irisMat, 0, -0.003, 0.006, 0, 0, 0, 0.088, 0.104, 0.036);
    addMesh(eyeRoot, sphereGeo, darkLineMat, 0, -0.004, 0.020, 0, 0, 0, 0.044, 0.054, 0.022);
    addMesh(eyeRoot, sphereGeo, whiteSparkle, -side * 0.018, 0.024, 0.026, 0, 0, 0, 0.030, 0.030, 0.016);
    addMesh(eyeRoot, sphereGeo, stdMat(lensC2, 0.1, 0, lensC2, 0.55), side * 0.015, -0.024, 0.024, 0, 0, 0, 0.020, 0.018, 0.014);
    addMesh(eyeRoot, sphereGeo, darkLineMat, 0, 0.054, 0.014, 0, 0, side * lashTilt, 0.112, 0.020, 0.028);
    addMesh(eyeRoot, sphereGeo, stdMat(cfg.dyes.hair[0] || '#4A3427', 0.58), 0, 0.092, 0.010, 0, 0, side * (lashTilt * 0.4 - 0.06), 0.085, 0.016, 0.020);

    const lid = addMesh(eyeRoot, sphereGeo, skinMat, 0, 0.01, 0.014, 0, 0, 0, 0.114, 0.126, 0.045);
    lid.scale.y = 0.001;
    lid.visible = false;
    eyelids.push(lid);
  }

  // 5) 산뜻한 결이 살아있는 애니메이션 헤어스타일(① hair)
  const [hairC1, hairC2] = cfg.dyes.hair;
  const hairMat = createOmbreTwoToneMaterial(hairC1, hairC2, -0.16, 0.30, { roughness: 0.52, metalness: 0.05 });
  const hairTipOnlyMat = createOmbreTwoToneMaterial(hairC1, hairC2, -0.24, 0.10, { roughness: 0.50, metalness: 0.05 });
  const hStyle = cfg.parts.hair;

  addMesh(headGrp, sphereGeo, hairMat, 0, 0.225, -0.028, 0, 0, 0, 0.52, 0.44, 0.50);
  // 자연스럽게 뾰족한 애니메이션 앞머리 가닥들
  addMesh(headGrp, coneGeo, hairMat, 0, 0.26, 0.19, Math.PI * 0.88, 0, 0.05, 0.13, 0.18, 0.08);
  addMesh(headGrp, coneGeo, hairMat, -0.10, 0.255, 0.18, Math.PI * 0.88, 0, 0.22, 0.12, 0.17, 0.08);
  addMesh(headGrp, coneGeo, hairMat, 0.10, 0.255, 0.18, Math.PI * 0.88, 0, -0.22, 0.12, 0.17, 0.08);
  // 옆머리 가닥
  addMesh(headGrp, coneGeo, hairTipOnlyMat, -0.225, 0.10, 0.11, Math.PI, 0, -0.10, 0.11, 0.25, 0.11);
  addMesh(headGrp, coneGeo, hairTipOnlyMat, 0.225, 0.10, 0.11, Math.PI, 0, 0.10, 0.11, 0.25, 0.11);

  if (hStyle === 'fluffy_bob') {
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, -0.23, 0.12, -0.02, 0, 0, 0.15, 0.19, 0.30, 0.30);
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, 0.23, 0.12, -0.02, 0, 0, -0.15, 0.19, 0.30, 0.30);
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, 0, 0.09, -0.18, 0, 0, 0, 0.44, 0.28, 0.22);
  } else if (hStyle === 'star_twintail') {
    for (const side of [-1, 1]) {
      addMesh(headGrp, sphereGeo, buckleGold, side * 0.25, 0.26, -0.04, 0, 0, 0, 0.09, 0.09, 0.09);
      addMesh(headGrp, coneGeo, hairTipOnlyMat, side * 0.34, 0.08, -0.05, Math.PI, 0, -side * 0.24, 0.19, 0.44, 0.19);
      addMesh(headGrp, sphereGeo, stdMat(hairC2, 0.5), side * 0.39, -0.10, -0.05, 0, 0, 0, 0.14, 0.14, 0.14);
    }
  } else if (hStyle === 'cloud_wave') {
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, 0, 0.03, -0.20, 0, 0, 0, 0.52, 0.44, 0.28);
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, -0.19, -0.05, -0.14, 0, 0, 0.12, 0.25, 0.30, 0.22);
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, 0.19, -0.05, -0.14, 0, 0, -0.12, 0.25, 0.30, 0.22);
  } else if (hStyle === 'braid_crown') {
    addMesh(headGrp, torusGeo, stdMat(hairC2, 0.52), 0, 0.30, 0.01, Math.PI / 2 - 0.18, 0, 0, 0.46, 0.45, 0.26);
    addMesh(headGrp, sphereGeo, hairTipOnlyMat, 0, 0.08, -0.18, 0, 0, 0, 0.44, 0.26, 0.20);
  } else if (hStyle === 'ponytail_ribbon') {
    addMesh(headGrp, sphereGeo, stdMat(hairC2, 0.5), 0, 0.30, -0.21, 0, 0, 0, 0.14, 0.10, 0.09);
    addMesh(headGrp, coneGeo, hairTipOnlyMat, 0, 0.09, -0.30, Math.PI * 0.86, 0, 0, 0.22, 0.44, 0.22);
  }

  // 6) 모자 · 배낭 · 장식(⑧ acc — 모험가 캡모자 기본 장착!)
  const accId = cfg.parts.acc;
  const [accC1, accC2] = cfg.dyes.acc;
  const accMat = createOmbreTwoToneMaterial(accC1, accC2, -0.12, 0.16, { roughness: 0.50 });

  if (accId === 'explorer_cap') {
    // 레퍼런스 스타일 스포티 필드 캡모자 (크라운 + 곡선 챙 + 황금 뱃지)
    addMesh(headGrp, sphereGeo, accMat, 0, 0.32, -0.01, -0.06, 0, 0, 0.51, 0.28, 0.50);
    addMesh(headGrp, cylGeo, stdMat(accC2, 0.52), 0, 0.275, 0.16, 0.16, 0, 0, 0.46, 0.032, 0.36);
    addMesh(headGrp, sphereGeo, buckleGold, 0, 0.34, 0.23, 0, 0, 0, 0.065, 0.065, 0.03);
  } else if (accId === 'sprout_beret') {
    addMesh(headGrp, sphereGeo, accMat, 0.02, 0.38, -0.02, 0.08, 0, -0.14, 0.50, 0.18, 0.48);
    addMesh(headGrp, sphereGeo, stdMat('#4ADE80', 0.5), 0.06, 0.48, 0, 0, 0, -0.4, 0.11, 0.055, 0.06);
  } else if (accId === 'straw_bonnet') {
    addMesh(headGrp, cylGeo, accMat, 0, 0.35, -0.01, -0.08, 0, 0, 0.72, 0.036, 0.70);
    addMesh(headGrp, sphereGeo, accMat, 0, 0.42, -0.01, -0.08, 0, 0, 0.46, 0.20, 0.44);
    addMesh(headGrp, torusGeo, stdMat(accC2, 0.5), 0, 0.37, -0.01, Math.PI / 2 - 0.08, 0, 0, 0.47, 0.45, 0.18);
  } else if (accId === 'flower_crown') {
    addMesh(headGrp, torusGeo, accMat, 0, 0.34, 0.01, Math.PI / 2 - 0.14, 0, 0, 0.50, 0.48, 0.24);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addMesh(headGrp, sphereGeo, stdMat(i % 2 === 0 ? accC2 : '#FFFFFF', 0.45), Math.cos(a) * 0.25, 0.35 + Math.sin(a) * 0.02, Math.sin(a) * 0.24, 0, 0, 0, 0.085, 0.085, 0.085);
    }
  } else if (accId === 'star_backpack') {
    addMesh(torsoGrp, boxGeo, accMat, 0, 0.07, -0.19, 0, 0, 0, 0.28, 0.30, 0.16);
    addMesh(torsoGrp, boxGeo, stdMat(accC2, 0.5), 0, 0.14, -0.20, 0.1, 0, 0, 0.26, 0.11, 0.17);
    addMesh(torsoGrp, sphereGeo, buckleGold, 0, 0.08, -0.28, 0, 0, 0, 0.065, 0.065, 0.04);
  }

  g.scale.setScalar(worldScale);
  g.userData.rig = {
    bodyPivot,
    hipGrp,
    waistGrp,
    torsoGrp,
    headGrp,
    armL,
    armR,
    legL,
    legR,
    toolSocket,
    overheadPrizeSocket,
    eyelids,
    equippedToolId: null
  };
  g.userData.toolSocket = toolSocket;
  return g;
}

// ==================== STEP 2.3 & STEP 4: 양손 대각선 도구 파지 포즈 & 전용 3D 관절 모션 엔진 ====================
export function applyAvatarJointAnimation(avatarMesh, animState = {}, nowMs = 0) {
  const rig = avatarMesh?.userData?.rig;
  if (!rig) return;

  const t = nowMs * 0.001;
  const {
    moving = false,
    bobPhase = 0,
    actionType = null,
    actionProg = 0,
    studioIdle = false,
    waveTimer = 0,
    activeTool = 'hand'
  } = animState;

  // 오른손 소켓 3D 도구 메쉬 실시간 동기화
  if (rig.equippedToolId !== activeTool) {
    rig.equippedToolId = activeTool;
    while (rig.toolSocket.children.length) {
      rig.toolSocket.remove(rig.toolSocket.children[0]);
    }
    if (activeTool && activeTool !== 'hand' && !studioIdle) {
      const tm = build3DToolMesh(activeTool);
      rig.toolSocket.add(tm);
    }
  }
  rig.toolSocket.visible = Boolean(!studioIdle && activeTool && activeTool !== 'hand' && actionType !== 'pickup_celebrate');

  // 기본 관절 초기화
  rig.bodyPivot.position.set(0, 0, 0);
  rig.bodyPivot.rotation.set(0, 0, 0);
  rig.waistGrp.rotation.set(0, 0, 0);
  rig.torsoGrp.rotation.set(0, 0, 0);
  rig.headGrp.rotation.set(0, 0, 0);
  rig.legL.rotation.set(0, 0, 0);
  rig.legR.rotation.set(0, 0, 0);
  rig.overheadPrizeSocket.visible = false;

  const twoHand = !studioIdle && isTwoHandedTool(activeTool);

  if (twoHand) {
    // 레퍼런스 사진 완벽 재현: 캐릭터 몸집만 한 큰 3D 도구를 몸 앞 대각선으로 두 손으로 자연스럽게 쥐고 있는 파지 스탠스!
    rig.armR.rotation.set(-0.58, -0.22, -0.18);
    rig.armL.rotation.set(-0.88, 0.56, 0.34);
    rig.toolSocket.rotation.set(0.42, 0.16, 0.62);
  } else {
    rig.armL.rotation.set(0.08, 0, 0.20);
    rig.armR.rotation.set(0.08, 0, -0.20);
    rig.toolSocket.rotation.set(Math.PI * 0.42, 0, 0);
  }

  // 자연스러운 눈 깜빡임
  const blinkCycle = t % 3.8;
  const isBlinking = blinkCycle > 3.64;
  for (const lid of rig.eyelids) {
    lid.visible = isBlinking;
    lid.scale.y = isBlinking ? 0.13 : 0.001;
  }

  if (studioIdle) {
    const breath = Math.sin(t * 2.3);
    rig.bodyPivot.position.y = breath * 0.012;
    rig.torsoGrp.rotation.z = Math.sin(t * 1.4) * 0.032;
    rig.headGrp.rotation.z = Math.sin(t * 1.4 + 0.5) * 0.055;
    rig.headGrp.rotation.y = Math.sin(t * 0.9) * 0.075;
    rig.armL.rotation.z = 0.20 + Math.sin(t * 2.3) * 0.035;
    rig.armR.rotation.z = -0.20 - Math.sin(t * 2.3) * 0.035;

    if (waveTimer > 0) {
      rig.armR.rotation.set(-0.25, 0, -2.42 + Math.sin(t * 14) * 0.28);
      rig.headGrp.rotation.z = -0.09;
    }
    return;
  }

  // 걷기/달리기 애니메이션 (양손 도구 파지 중에도 상체 흔들림 유지!)
  if (moving && !actionType) {
    const sw = Math.sin(bobPhase);
    rig.legL.rotation.x = sw * 0.64;
    rig.legR.rotation.x = -sw * 0.64;
    if (twoHand) {
      rig.torsoGrp.rotation.y = sw * 0.08;
      rig.armR.rotation.x = -0.58 + sw * 0.12;
      rig.armL.rotation.x = -0.88 + sw * 0.12;
    } else {
      rig.armL.rotation.x = -sw * 0.52;
      rig.armR.rotation.x = sw * 0.52;
      rig.torsoGrp.rotation.y = sw * 0.09;
    }
    rig.headGrp.rotation.z = sw * 0.04;
  } else if (!actionType) {
    const idleSw = Math.sin(t * 2.2);
    rig.bodyPivot.position.y = idleSw * 0.009;
    rig.headGrp.rotation.z = Math.sin(t * 1.3) * 0.028;
    if (twoHand) {
      rig.armR.rotation.x = -0.58 + idleSw * 0.035;
      rig.armL.rotation.x = -0.88 + idleSw * 0.035;
    }
  }

  if (waveTimer > 0 && !actionType) {
    rig.armR.rotation.set(-0.2, 0, -2.4 + Math.sin(t * 14) * 0.28);
  }

  // ==================== 도구별 전용 3D 관절 액션 모션 ====================
  if (!actionType) return;
  const p = THREE.MathUtils.clamp(actionProg, 0, 1);

  if (actionType === 'pickup_celebrate') {
    if (p < 0.45) {
      const k = Math.sin((p / 0.45) * Math.PI);
      rig.bodyPivot.position.y = -0.16 * k;
      rig.legL.rotation.x = -0.52 * k;
      rig.legR.rotation.x = -0.52 * k;
      rig.waistGrp.rotation.x = 0.74 * k;
      rig.armL.rotation.set(-1.15 * k, 0, 0.12);
      rig.armR.rotation.set(-1.15 * k, 0, -0.12);
    } else {
      const k = Math.sin(((p - 0.45) / 0.55) * Math.PI);
      rig.bodyPivot.position.y = 0.09 * k;
      rig.waistGrp.rotation.x = -0.12 * k;
      rig.armL.rotation.set(-2.72 * k, 0, 0.24);
      rig.armR.rotation.set(-2.72 * k, 0, -0.24);
      rig.overheadPrizeSocket.visible = k > 0.22;
      rig.overheadPrizeSocket.scale.setScalar(Math.min(1, k * 1.3));
    }
  } else if (actionType === 'axe_chop') {
    // 양손으로 큰 3D 도끼를 감싸 쥐고 대각선 풀 스윙!
    const swing = p < 0.36
      ? -THREE.MathUtils.lerp(0, 1.0, p / 0.36)
      : THREE.MathUtils.lerp(-1.0, 1.15, Math.min(1, (p - 0.36) / 0.34));
    rig.torsoGrp.rotation.y = -swing * 0.58;
    rig.waistGrp.rotation.x = Math.max(0, swing * 0.36);
    rig.armR.rotation.set(-1.15 + swing * 1.25, -0.28, -0.22);
    rig.armL.rotation.set(-1.18 + swing * 1.20, 0.46, 0.26);
    rig.toolSocket.rotation.set(0.50, 0.14, 0.42);
  } else if (actionType === 'shovel_dig') {
    // 양손으로 큰 3D 삽을 쥐고 깊게 찔러 넣은 뒤 흙을 파 올리는 모션!
    if (p < 0.45) {
      const k = p / 0.45;
      rig.bodyPivot.position.y = -0.10 * k;
      rig.waistGrp.rotation.x = 0.52 * k;
      rig.armR.rotation.set(-1.28 * k - 0.35, -0.20, -0.15);
      rig.armL.rotation.set(-1.35 * k - 0.40, 0.50, 0.30);
      rig.toolSocket.rotation.set(0.68, 0.12, 0.48);
    } else {
      const k = Math.sin(((p - 0.45) / 0.55) * Math.PI);
      rig.waistGrp.rotation.x = 0.52 - 0.72 * k;
      rig.armR.rotation.set(-1.62 + 1.15 * k, -0.20, -0.15);
      rig.armL.rotation.set(-1.72 + 1.10 * k, 0.48, 0.28);
      rig.toolSocket.rotation.set(0.68 - 0.85 * k, 0.12, 0.48);
    }
  } else if (actionType === 'seed_scatter') {
    const shake = Math.sin(p * Math.PI * 5);
    rig.waistGrp.rotation.x = 0.32 * Math.sin(p * Math.PI);
    rig.armL.rotation.set(-0.78, 0.25, 0.18);
    rig.armR.rotation.set(-1.05 + shake * 0.24, shake * 0.36, -0.22);
  } else if (actionType === 'water_pour') {
    // 대형 3D 물뿌리개를 양손으로 45도 기울여 흔들며 물줄기 분사!
    const sway = Math.sin(p * Math.PI * 4) * 0.16;
    const tilt = Math.sin(p * Math.PI);
    rig.waistGrp.rotation.x = 0.26 * tilt;
    rig.torsoGrp.rotation.y = sway;
    rig.armR.rotation.set(-1.05 * tilt - 0.25, sway, -0.14);
    rig.armL.rotation.set(-1.08 * tilt - 0.30, 0.42, 0.26);
    rig.toolSocket.rotation.set(0.82 + 0.45 * tilt, 0.10, 0.35);
  } else if (actionType === 'rod_fish') {
    if (p < 0.35) {
      const k = p / 0.35;
      rig.armR.rotation.set(-2.25 * k - 0.3, -0.15, -0.12);
      rig.armL.rotation.set(-2.10 * k - 0.4, 0.45, 0.25);
    } else if (p < 0.72) {
      rig.armR.rotation.set(-1.12, -0.18, -0.12);
      rig.armL.rotation.set(-1.18, 0.45, 0.26);
    } else {
      const yank = Math.sin(((p - 0.72) / 0.28) * Math.PI);
      rig.waistGrp.rotation.x = -0.28 * yank;
      rig.armR.rotation.set(-1.12 - 1.10 * yank, -0.18, -0.12);
      rig.armL.rotation.set(-1.18 - 1.05 * yank, 0.45, 0.26);
    }
  } else if (actionType === 'pickaxe_mine' || actionType === 'hammer_build') {
    const hit = p < 0.42
      ? -THREE.MathUtils.lerp(0, 1.65, p / 0.42)
      : THREE.MathUtils.lerp(-1.65, 0.65, Math.min(1, (p - 0.42) / 0.28));
    rig.waistGrp.rotation.x = Math.max(-0.22, hit * 0.46);
    rig.armR.rotation.set(-0.95 + hit * 0.92, -0.18, -0.14);
    rig.armL.rotation.set(-1.02 + hit * 0.88, 0.42, 0.24);
    rig.toolSocket.rotation.set(0.45, 0.10, 0.36);
  }
}

// ==================== 오프스크린 3D WebGL 썸네일 렌더러 (도구 8종 & 의상 파츠 48종 온디맨드 생성) ====================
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
    const amb = new THREE.AmbientLight(0xffffff, 0.46);
    const key = new THREE.DirectionalLight(0xFFF8EA, 2.25);
    key.position.set(3, 5, 4);
    const fill = new THREE.HemisphereLight(0x88C8FF, 0x1E4628, 0.82);
    const rim = new THREE.DirectionalLight(0x9ED8FF, 1.05);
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

      cam.position.set(0, 0.05, maxD * 1.95);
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
    hair: { pos: [0.20, 1.30, 1.72], look: [0, 1.26, 0] },
    face: { pos: [0.0, 1.26, 1.28], look: [0, 1.25, 0.05] },
    dress: { pos: [0.18, 0.80, 2.28], look: [0, 0.72, 0] },
    top: { pos: [0.16, 0.86, 1.65], look: [0, 0.80, 0] },
    bottom: { pos: [0.16, 0.48, 1.62], look: [0, 0.42, 0] },
    socks: { pos: [0.22, 0.24, 1.45], look: [0, 0.18, 0] },
    shoes: { pos: [0.26, 0.15, 1.25], look: [0, 0.08, 0.02] },
    acc: { pos: [0.24, 1.12, 2.28], look: [0, 0.98, 0] }
  };

  withThumbRenderer((ren, sc, cam, canvas) => {
    const list = DRESSUP_PARTS[catId] || [];
    const cp = camPresets[catId] || camPresets.dress;
    for (const part of list) {
      const sampleCfg = normalizeAvatarState({
        parts: {
          dress: catId === 'dress' ? part.id : 'none',
          [catId]: part.id
        },
        dyes: {
          [catId]: [part.baseC1 || '#2D7A47', part.baseC2 || '#FAF4E6']
        }
      });
      const doll = buildPetitPlanetStylizedAvatar(sampleCfg, 1.0, false);
      if (catId === 'acc' && part.slot === 'bag') {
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
