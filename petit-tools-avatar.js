// 아쿠아리아 (AQUARIA : 산호 세계수의 숨결) — 남/여 3D 주인공 · Head-Slice 1:1 산소마스크 & 진주 산소통 · 수중 유체 사인파 망토(30°~55° 질주 양력) · 해파리 스쿼시 & 산호 스프링 모자 모듈
import * as THREE from 'three';
import { RADIAL_TOOLS, DRESSUP_PARTS } from './petit-catalog.js';
import { computeNormalizedAvatarSockets, computeAutoSocketFitOffset } from './petit-decor-dressroom-core.js';
import { getSoftShadowTexture, getStardustGlowTexture } from './petit-textures.js';
import { instantiateGLB, isGLBReady, measureCharacterHeadSlice, PLAYER_UNIT_HEIGHT } from './petit-glb-loader.js';
import { bakeAllGLBUIIcons, getBaked3DIconUrl } from './petit-glb-icon-studio.js';

const TOOL_GLB_KEY_MAP = {
  watering: 'tool_watering_can',
  axe: 'tool_axe',
  shovel: 'tool_shovel',
  rod: 'tool_rod',
  pickaxe: 'tool_pickaxe',
  hammer: 'tool_hammer',
  seed_bag: 'tool_seed_bag',
  planter: 'item_sea_flower',
  bubble_net: 'weapon_bubble_net_gun',
  harpoon: 'weapon_aqua_harpoon',
  jellyfish_umbrella: 'prop_jellyfish_umbrella',
  pearl_ocarina: 'toy_pearl_conch_ocarina',
  clam_tambourine: 'toy_bubble_clam_tambourine',
  baby_otter_plush: 'toy_baby_otter_plush',
  drink_matcha: 'drink_matcha_pearl_latte',
  drink_hibiscus: 'drink_coral_hibiscus_ade',
  drink_teapot: 'drink_yuzu_clam_teapot',
  drink_parfait: 'drink_mango_cream_parfait'
};

const COSMETIC_GLB_KEY_MAP = {
  jellyfish_hood: 'hat_jellyfish',
  otter_fur_beanie: 'hat_beret',
  brass_captain_cap: 'hat_beret',
  coral_sprout_hat: 'hat_sprout_coral',
  manta_starlight_cape: 'cape_manta_starlight',
  atlantis_royal_cape: 'cape_manta_starlight',
  straw_bonnet: 'hat_straw',
  sprout_beret: 'hat_beret',
  flower_crown: 'hat_flower',
  star_backpack: 'bag_backpack'
};

export const MARINE_FASHION_SET_MATCHERS = [
  {
    setId: 'set_jellyfish_cape',
    name: '둥실 발광 해파리 케이프 세트',
    auraHexA: '#80FFDB',
    auraHexB: '#FF9EBB',
    matches: (parts) => parts.dress === 'jellyfish_cape_dress' || (parts.acc === 'jellyfish_hood' && parts.hand_prop === 'jellyfish_umbrella')
  },
  {
    setId: 'set_brass_diver',
    name: '꼬마 잠수부 황동 고글 세트',
    auraHexA: '#FFD166',
    auraHexB: '#48CAE4',
    matches: (parts) => parts.dress === 'brass_diver_suit' || (parts.acc === 'brass_captain_cap' && parts.face_acc === 'brass_diver_goggles')
  },
  {
    setId: 'set_manta_poncho',
    name: '만타가오리 후드 판초',
    auraHexA: '#48CAE4',
    auraHexB: '#90F1EF',
    matches: (parts) => parts.dress === 'manta_hood_poncho' || (parts.acc === 'manta_starlight_cape' && parts.face_acc === 'waterproof_bandaid')
  },
  {
    setId: 'set_pearl_frill',
    name: '진주 조개 프릴 드레스',
    auraHexA: '#FFB3C6',
    auraHexB: '#FFFDF8',
    matches: (parts) => parts.dress === 'pearl_clam_frill_dress' || (parts.acc === 'flower_crown' && parts.face_acc === 'clam_cheek_sticker')
  },
  {
    setId: 'set_baby_otter',
    name: '아기 해달 털모자 멜빵 세트',
    auraHexA: '#FFD166',
    auraHexB: '#FF8FA3',
    matches: (parts) => parts.dress === 'baby_otter_overalls' || (parts.acc === 'otter_fur_beanie' && parts.hand_prop === 'baby_otter_plush')
  }
];

export function detectEquippedMarineSet(parts = {}) {
  if (!parts) return null;
  if (parts.dress === 'atlantis_royal_wings') {
    return { setId: 'set_royal_wings', name: '은하수 날개 예복 세트', auraHexA: '#FFD166', auraHexB: '#48CAE4' };
  }
  return MARINE_FASHION_SET_MATCHERS.find((m) => m.matches(parts)) || null;
}

export function isSocialHandheldProp(toolId) {
  return [
    'jellyfish_umbrella',
    'pearl_ocarina',
    'clam_tambourine',
    'baby_otter_plush',
    'drink_matcha',
    'drink_hibiscus',
    'drink_teapot',
    'drink_parfait'
  ].includes(toolId);
}

export function isTwoHandedTool(toolId) {
  return ['axe', 'shovel', 'pickaxe', 'hammer', 'rod'].includes(toolId);
}

// STEP 3.1: 네트워크 지연 시에도 빈 손이 되지 않는 고디테일 프로시저럴 3D 도구 폴백 빌더
function buildProceduralFallbackToolMesh(toolId) {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: '#8C6239', roughness: 0.65 });
  const aquaMat = new THREE.MeshStandardMaterial({ color: '#48CAE4', roughness: 0.28, metalness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#F4D35E', roughness: 0.30, metalness: 0.55 });
  const coralMat = new THREE.MeshStandardMaterial({ color: '#FF8FA3', roughness: 0.45 });

  if (toolId === 'watering') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 16), aquaMat);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.22, 12), goldMat);
    spout.position.set(0, 0.04, 0.16);
    spout.rotation.x = Math.PI * 0.32;
    g.add(body, spout);
  } else if (toolId === 'seed_bag' || toolId === 'planter') {
    const pouch = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), coralMat);
    pouch.scale.set(1.0, 1.15, 0.82);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 16), goldMat);
    tie.rotation.x = Math.PI / 2;
    tie.position.y = 0.12;
    g.add(pouch, tie);
  } else if (toolId === 'rod') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.028, 0.92, 10), woodMat);
    pole.position.y = 0.40;
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), goldMat);
    reel.rotation.z = Math.PI / 2;
    reel.position.set(0.03, 0.10, 0.02);
    g.add(pole, reel);
  } else {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.62, 10), woodMat);
    shaft.position.y = 0.24;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.08), toolId === 'pickaxe' ? aquaMat : goldMat);
    head.position.set(0, 0.50, 0.04);
    g.add(shaft, head);
  }
  return g;
}

export function buildStarForgeWeaponAuraMesh(starLevel = 0) {
  const lv = Math.max(0, Math.floor(Number(starLevel) || 0));
  if (lv < 3) return null;

  const auraRoot = new THREE.Group();
  auraRoot.name = `StarForgeWeaponAura_Lv${lv}`;
  const orbiters = [];

  const isMax10 = lv >= 10;
  const isAurora7 = lv >= 7 && lv < 10;
  const isGold5 = lv >= 5 && lv < 7;

  const primaryHex = isMax10 ? '#C77DFF' : (isAurora7 ? '#00F5D4' : (isGold5 ? '#FFD166' : '#72EFDD'));
  const secondaryHex = isMax10 ? '#FFE66D' : (isAurora7 ? '#FF4D6D' : (isGold5 ? '#FF9F1C' : '#E0FBFC'));

  const count = isMax10 ? 10 : (isAurora7 ? 8 : (isGold5 ? 6 : 4));
  for (let i = 0; i < count; i++) {
    const col = i % 2 === 0 ? primaryHex : secondaryHex;
    const geo = (isGold5 || isMax10)
      ? new THREE.OctahedronGeometry(isMax10 ? 0.046 : 0.036, 0)
      : new THREE.SphereGeometry(0.032, 10, 8);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(col),
      transparent: true,
      opacity: 0.92
    });
    const m = new THREE.Mesh(geo, mat);
    auraRoot.add(m);
    orbiters.push({
      mesh: m,
      baseAng: (i / count) * Math.PI * 2,
      rad: isMax10 ? 0.28 : (isAurora7 ? 0.24 : 0.19),
      ySpan: isMax10 ? 0.26 : 0.18,
      speed: isMax10 ? 4.4 : (isAurora7 ? 3.5 : 2.6)
    });
  }

  let ringA = null;
  let ringB = null;
  if (lv >= 7) {
    ringA = new THREE.Mesh(
      new THREE.TorusGeometry(isMax10 ? 0.27 : 0.22, isMax10 ? 0.016 : 0.012, 10, 32),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(primaryHex),
        transparent: true,
        opacity: 0.85
      })
    );
    ringA.position.y = 0.18;
    auraRoot.add(ringA);
  }
  if (isMax10) {
    ringB = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.014, 10, 36),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#00F5D4'),
        transparent: true,
        opacity: 0.82
      })
    );
    ringB.position.y = 0.18;
    ringB.rotation.x = Math.PI * 0.35;

    const nebulaCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 16, 12),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#FFE66D'),
        transparent: true,
        opacity: 0.26
      })
    );
    nebulaCore.position.y = 0.18;
    auraRoot.add(ringB, nebulaCore);
  }

  auraRoot.userData = { starLevel: lv, orbiters, ringA, ringB };
  return auraRoot;
}

export function build3DToolMesh(toolId) {
  const g = new THREE.Group();
  g.userData.toolId = toolId;

  if (!toolId || toolId === 'hand') {
    return g;
  }

  const glbKey = TOOL_GLB_KEY_MAP[toolId];
  if (glbKey) {
    const mult = toolId === 'watering'
      ? 0.78
      : (toolId === 'jellyfish_umbrella' ? 1.18 : 1.0);
    const inst = instantiateGLB(glbKey, mult);
    if (inst) {
      const h = inst.height || 0.8;
      if (toolId === 'watering') {
        inst.wrapper.position.set(0, -h * 0.34, 0.08);
        inst.wrapper.rotation.set(0.08, Math.PI * 0.5, 0);
      } else if (toolId === 'jellyfish_umbrella') {
        inst.wrapper.position.set(0, 0.02, 0.0);
        inst.wrapper.rotation.set(-0.10, 0, 0.06);
      } else if (toolId === 'pearl_ocarina') {
        inst.wrapper.position.set(0.02, 0.02, 0.04);
        inst.wrapper.rotation.set(0.15, 0.35, 0);
      } else if (toolId === 'clam_tambourine') {
        inst.wrapper.position.set(0, 0.04, 0.05);
        inst.wrapper.rotation.set(0.20, -0.25, 0.25);
      } else if (toolId === 'baby_otter_plush') {
        inst.wrapper.position.set(0.08, 0.04, 0.08);
        inst.wrapper.rotation.set(-0.12, 0.15, 0);
      } else if (toolId.startsWith('drink_')) {
        inst.wrapper.position.set(0.04, -0.02, 0.06);
      } else if (toolId === 'seed_bag' || toolId === 'planter') {
        inst.wrapper.position.set(0, -h * 0.20, 0.04);
      } else if (toolId === 'rod') {
        inst.wrapper.position.set(0, h * 0.36, 0.04);
      } else {
        inst.wrapper.position.set(0, h * 0.28, 0);
      }
      g.add(inst.wrapper);
      g.userData.isRealGLB = true;
      g.userData.umbrellaPivot = inst.wrapper;
      return g;
    }
  }

  if (toolId === 'jellyfish_umbrella') {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.78, 12),
      new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.2 })
    );
    shaft.position.y = 0.36;
    const bell = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshPhysicalMaterial({
        color: '#80FFDB',
        emissive: '#56CFE1',
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.68,
        roughness: 0.1,
        side: THREE.DoubleSide
      })
    );
    bell.position.y = 0.56;
    const piv = new THREE.Group();
    piv.add(shaft, bell);
    g.add(piv);
    g.userData.umbrellaPivot = piv;
    g.userData.isRealGLB = false;
    return g;
  }

  g.add(buildProceduralFallbackToolMesh(toolId));
  g.userData.isRealGLB = false;
  return g;
}

export function normalizeAvatarState(raw = {}) {
  const gender = raw?.gender === 'female' ? 'female' : 'male';
  const parts = {
    dress: raw?.parts?.dress || 'aqua_alchemist',
    acc: raw?.parts?.acc !== undefined ? raw.parts.acc : 'none',
    hair: raw?.parts?.hair || (gender === 'female' ? 'star_twintail' : 'ponytail_ribbon'),
    face_acc: raw?.parts?.face_acc !== undefined ? raw.parts.face_acc : 'none',
    hand_prop: raw?.parts?.hand_prop !== undefined ? raw.parts.hand_prop : 'none',
    face: raw?.parts?.face || 'starry_lens',
    top: raw?.parts?.top || 'vest_shirt',
    bottom: raw?.parts?.bottom || 'denim_mini',
    socks: raw?.parts?.socks || 'knee_stripe',
    shoes: raw?.parts?.shoes || 'ribbon_flats'
  };

  const defaultDyes = {};
  for (const cat of Object.keys(DRESSUP_PARTS)) {
    const found = DRESSUP_PARTS[cat].find((p) => p.id === parts[cat]) || DRESSUP_PARTS[cat][0];
    defaultDyes[cat] = [found?.baseC1 || '#48CAE4', found?.baseC2 || '#F4D35E'];
  }

  const dyes = {};
  for (const cat of Object.keys(defaultDyes)) {
    const saved = raw?.dyes?.[cat];
    dyes[cat] = Array.isArray(saved) && saved.length >= 2
      ? [saved[0] || defaultDyes[cat][0], saved[1] || defaultDyes[cat][1]]
      : [...defaultDyes[cat]];
  }

  return {
    gender,
    wearOxygenMask: raw?.wearOxygenMask !== undefined ? Boolean(raw.wearOxygenMask) : true,
    oxygenMaskTier: Number(raw?.oxygenMaskTier || 0),
    skinHex: raw?.skinHex || '#FFE4CE',
    parts,
    dyes,
    customDyedCats: Array.isArray(raw?.customDyedCats) ? [...raw.customDyedCats] : []
  };
}

// ==================== STEP 6.1: 수중 유체 파동 망토 (만타가오리 은하수 망토 & 아틀란티스 로열 윙 아머) ====================
function buildFluidUnderwaterCapeRig(c1Hex = '#0077B6', c2Hex = '#90E0EF', isRoyalWings = false, headSlice = null) {
  const rig = new THREE.Group();
  const shoulderY = headSlice?.shoulderY || PLAYER_UNIT_HEIGHT * 0.665;
  const backZ = headSlice?.backTorsoZ || -0.135;

  const capePivot = new THREE.Group();
  capePivot.position.set(0, shoulderY, backZ - 0.015);
  rig.add(capePivot);

  // 1) Meshy 3D 만타가오리 은하수 망토 .glb 인스턴스 장착
  const glbCape = instantiateGLB('cape_manta_starlight', isRoyalWings ? 1.12 : 0.96);
  if (glbCape) {
    glbCape.wrapper.position.set(0, -0.34, -0.04);
    glbCape.wrapper.rotation.y = Math.PI;
    glbCape.rawClone.traverse((n) => {
      if (!n.isMesh) return;
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      mats.forEach((m) => {
        if (m?.userData?.aoUniforms) {
          m.userData.aoUniforms.uTintColA.value.set(c1Hex);
          m.userData.aoUniforms.uTintColB.value.set(c2Hex);
          m.userData.aoUniforms.uTintMix.value = isRoyalWings ? 0.68 : 0.45;
          m.userData.aoUniforms.uRimCol.value.set(isRoyalWings ? '#FFD166' : '#80FFDB');
          m.userData.aoUniforms.uRimStrength.value = 0.42;
        }
      });
    });
    capePivot.add(glbCape.wrapper);
  }

  // 2) 수중 해류 유체 사인파 변형 리본 패브릭 베일 (서 있을 때도 해류에 일렁임!)
  const clothGeo = new THREE.PlaneGeometry(isRoyalWings ? 0.86 : 0.64, isRoyalWings ? 0.92 : 0.78, 12, 16);
  clothGeo.translate(0, -(isRoyalWings ? 0.46 : 0.39), -0.035);
  const restPos = Float32Array.from(clothGeo.attributes.position.array);

  const clothMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(c1Hex),
    emissive: new THREE.Color(c2Hex),
    emissiveIntensity: isRoyalWings ? 0.32 : 0.18,
    roughness: 0.32,
    metalness: isRoyalWings ? 0.25 : 0.08,
    transmission: 0.32,
    transparent: true,
    opacity: 0.86,
    side: THREE.DoubleSide
  });
  const fluidClothMesh = new THREE.Mesh(clothGeo, clothMat);
  fluidClothMesh.castShadow = !glbCape;
  fluidClothMesh.visible = !glbCape; // 리얼 3D 만타가오리 망토 .glb 로드 완료 시 사각 폴백 평면 숨김!
  capePivot.add(fluidClothMesh);

  // 아틀란티스 로열 윙 세트일 때 황금 날개 깃털 & 머리 위 황금 왕관 추가!
  let crownMesh = null;
  if (isRoyalWings) {
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#FFD166',
      emissive: '#F4A261',
      emissiveIntensity: 0.28,
      roughness: 0.24,
      metalness: 0.72
    });
    for (const side of [-1, 1]) {
      for (let f = 0; f < 3; f++) {
        const feather = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.42 - f * 0.06, 10), goldMat);
        feather.position.set(side * (0.24 + f * 0.09), -0.16 - f * 0.09, -0.05);
        feather.rotation.z = side * (0.55 + f * 0.22);
        feather.rotation.x = 0.18;
        capePivot.add(feather);
      }
    }

    crownMesh = new THREE.Group();
    const headTopY = headSlice?.headTopY || PLAYER_UNIT_HEIGHT;
    crownMesh.position.set(0, headTopY + 0.03, 0.01);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 10, 24), goldMat);
    ring.rotation.x = Math.PI / 2;
    crownMesh.add(ring);
    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.075, 8), goldMat);
      spike.position.set(Math.cos(ang) * 0.105, 0.042, Math.sin(ang) * 0.105);
      crownMesh.add(spike);
    }
    rig.add(crownMesh);
  }

  rig.userData = {
    capePivot,
    fluidClothMesh,
    clothRestPos: restPos,
    crownMesh,
    isRoyalWings
  };
  return rig;
}

// ==================== STEP 5: 얼굴 밀착 3D 황금·진주 산소호흡기 + 반투명 아쿠아 유리 버블 헬멧(Water-Breathing Bubble Dome) + 양볼 3D 방울 스트림 ====================
function buildOxygenMaskAndTankAttachment(maskTier = 1, headSlice = null) {
  const group = new THREE.Group();
  group.userData.normalizedSockets = computeNormalizedAvatarSockets({
    min: { x: -0.34, y: 0, z: -0.28 },
    max: { x: 0.34, y: PLAYER_UNIT_HEIGHT, z: 0.28 }
  });
  group.userData.computeAutoSocketFitOffset = computeAutoSocketFitOffset;
  const hs = headSlice || {
    headTopY: PLAYER_UNIT_HEIGHT,
    faceCenterY: PLAYER_UNIT_HEIGHT * 0.745,
    faceFrontZ: 0.145,
    headWidth: 0.32,
    backTorsoZ: -0.135,
    shoulderY: PLAYER_UNIT_HEIGHT * 0.665
  };

  const isMk2 = maskTier >= 2;
  const maskGlbKey = isMk2 ? 'gear_abyss_helmet_mk2' : 'gear_chibi_oxygen_helmet';
  const fitScale = THREE.MathUtils.clamp(hs.headWidth / 0.32, 0.85, 1.24);

  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: isMk2 ? '#FFD166' : '#FFB703',
    emissive: '#F4A261',
    emissiveIntensity: 0.22,
    roughness: 0.22,
    metalness: 0.68
  });
  const pearlTrimMat = new THREE.MeshStandardMaterial({
    color: '#F8FBFF',
    emissive: '#72EFDD',
    emissiveIntensity: 0.24,
    roughness: 0.20,
    metalness: 0.28
  });

  // 1) 귀가 달린 귀염뽀짝 투명 버블 산소 헬멧 .glb (gear_chibi_oxygen_helmet.glb) + 황금·진주 호흡기 장착!
  const maskSocket = new THREE.Group();
  maskSocket.position.set(0, hs.faceCenterY + 0.035, 0.01);

  const glbMask = instantiateGLB('gear_chibi_oxygen_helmet', 1.48 * fitScale) || instantiateGLB(maskGlbKey, isMk2 ? 1.04 * fitScale : 0.96 * fitScale);
  if (glbMask) {
    glbMask.rawClone.traverse((n) => {
      if (!n.isMesh) return;
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      mats.forEach((m) => {
        if (!m) return;
        m.transparent = true;
        m.opacity = 0.56;
        m.depthWrite = false;
      });
    });
    maskSocket.add(glbMask.wrapper);
  }
  const breatherFrame = new THREE.Mesh(new THREE.TorusGeometry(0.056 * fitScale, 0.011 * fitScale, 10, 24), goldTrimMat);
  breatherFrame.position.set(0, -0.052, hs.faceFrontZ + 0.018);
  maskSocket.add(breatherFrame);
  const breatherCore = new THREE.Mesh(new THREE.CylinderGeometry(0.036 * fitScale, 0.028 * fitScale, 0.030, 16), pearlTrimMat);
  breatherCore.rotation.x = Math.PI / 2;
  breatherCore.position.set(0, -0.052, hs.faceFrontZ + 0.026);
  maskSocket.add(breatherCore);
  group.add(maskSocket);

  // 2) 머리 전체를 영롱하게 감싸는 반투명 아쿠아 유리 버블 헬멧 (Water-Breathing Bubble Dome, transmission 0.75)
  const bubbleDomeGrp = new THREE.Group();
  bubbleDomeGrp.position.set(0, hs.faceCenterY + 0.045, 0.0);
  const domeMat = new THREE.MeshPhysicalMaterial({
    color: isMk2 ? '#BDF7FF' : '#90E0EF',
    emissive: isMk2 ? '#72EFDD' : '#48CAE4',
    emissiveIntensity: 0.16,
    roughness: 0.05,
    metalness: 0.04,
    transmission: 0.75,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.34,
    depthWrite: false
  });
  const bubbleDome = new THREE.Mesh(new THREE.SphereGeometry(0.248 * fitScale, 28, 22), domeMat);
  bubbleDomeGrp.add(bubbleDome);

  // 유리 버블 헬멧 목 칼라 황금·아쿠아 밀봉 링
  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.152 * fitScale, 0.018 * fitScale, 12, 32), goldTrimMat);
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.set(0, -0.175 * fitScale, 0);
  bubbleDomeGrp.add(collarRing);

  // 버블 돔 표면 상단 물광 하이라이트 링
  const glossRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.175 * fitScale, 0.008 * fitScale, 8, 28, Math.PI * 0.65),
    new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.58, depthWrite: false })
  );
  glossRing.position.set(-0.04, 0.09 * fitScale, 0.12 * fitScale);
  glossRing.rotation.set(0.55, 0.45, 0.35);
  bubbleDomeGrp.add(glossRing);
  group.add(bubbleDomeGrp);

  // 3) 등 뒤 1:1 소형 진주 산소통 (Mk.1 단일 진주 실린더 / Mk.2 트윈 프리즘 크리스탈 산소통)
  const tankGroup = new THREE.Group();
  tankGroup.position.set(0, hs.shoulderY - 0.14, hs.backTorsoZ - 0.045);
  const tankBodyMat = new THREE.MeshStandardMaterial({
    color: isMk2 ? '#F4D35E' : '#F7F5EE',
    roughness: 0.26,
    metalness: isMk2 ? 0.55 : 0.22
  });
  const glowBandMat = new THREE.MeshStandardMaterial({
    color: '#48CAE4',
    emissive: '#00F5D4',
    emissiveIntensity: 0.65,
    roughness: 0.2
  });

  const offsets = isMk2 ? [-0.068, 0.068] : [0];
  for (const ox of offsets) {
    const cyl = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.16, 8, 14), tankBodyMat);
    cyl.position.set(ox, 0, 0);
    cyl.castShadow = true;
    tankGroup.add(cyl);

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.050, 0.009, 8, 20), glowBandMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(ox, 0.03, 0);
    tankGroup.add(band);
  }
  group.add(tankGroup);

  // 4) 마스크 양옆에서 뽀글뽀글 피어오르는 3D 산소 방울 링 이펙트 (좌/우 8개 스트림)
  const breathBubbles = [];
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: '#CCFBF1',
    emissive: '#72EFDD',
    emissiveIntensity: 0.45,
    roughness: 0.05,
    transmission: 0.78,
    transparent: true,
    opacity: 0.88
  });
  const bubbleGeo = new THREE.SphereGeometry(0.026, 10, 10);
  for (let b = 0; b < 8; b++) {
    const side = b % 2 === 0 ? 1 : -1;
    const bm = new THREE.Mesh(bubbleGeo, bubbleMat);
    bm.position.set(side * 0.14, hs.faceCenterY - 0.02, hs.faceFrontZ + 0.05);
    group.add(bm);
    breathBubbles.push({
      mesh: bm,
      phase: b * 0.13,
      baseX: side * (0.12 + (b % 3) * 0.025),
      originY: hs.faceCenterY - 0.02,
      originZ: hs.faceFrontZ + 0.05
    });
  }

  group.userData = {
    maskSocket,
    bubbleDomeGrp,
    tankGroup,
    breathBubbles
  };
  return group;
}

// 진주 산호 새싹 핀 & 노란 별 스카프 빌더 (머리를 덮는 파란 구체 후드 완전 제거!)
function buildSproutHoodAndStarScarfMesh(hoodHex = '#48CAE4', scarfHex = '#F4D35E', maxHeadY = 1.8) {
  const g = new THREE.Group();
  const coralMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#FF8FA3'), roughness: 0.52 });
  const starYellowMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(scarfHex), roughness: 0.58, metalness: 0.08 });

  const sproutPivot = new THREE.Group();
  sproutPivot.position.set(0, maxHeadY * 0.99, 0.0);
  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), coralMat);
    fin.scale.set(1.25, 0.34, 0.72);
    fin.position.set(side * 0.062, 0.045, 0.006);
    fin.rotation.z = side * -0.32;
    sproutPivot.add(fin);
  }
  g.add(sproutPivot);
  g.userData.sproutPivot = sproutPivot;

  const neckY = maxHeadY * 0.758;
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.026, 10, 22), starYellowMat);
  scarfRing.rotation.x = Math.PI * 0.5 + 0.12;
  scarfRing.position.set(0, neckY, 0.015);
  g.add(scarfRing);

  return g;
}

function buildWardrobeAttachments(cfg, headSlice) {
  const group = new THREE.Group();
  group.userData.normalizedSockets = computeNormalizedAvatarSockets({
    min: { x: -0.34, y: 0, z: -0.28 },
    max: { x: 0.34, y: PLAYER_UNIT_HEIGHT, z: 0.28 }
  });
  group.userData.computeAutoSocketFitOffset = computeAutoSocketFitOffset;
  const maxHeadY = headSlice?.headTopY || PLAYER_UNIT_HEIGHT;

  // 1) 아틀란티스 로열 윙 / 만타가오리 판초 / 발광 해파리 케이프 / 진주 조개 프릴 / 해달 멜빵 세트 3D 실루엣 파츠 장착
  const isRoyalSet = cfg.parts.dress === 'atlantis_royal_wings' || cfg.parts.acc === 'atlantis_royal_cape';
  const isMantaCape = cfg.parts.acc === 'manta_starlight_cape' || cfg.parts.dress === 'manta_hood_poncho';
  const isJellyCape = cfg.parts.dress === 'jellyfish_cape_dress';

  if (isRoyalSet || isMantaCape || isJellyCape) {
    const [c1, c2] = isRoyalSet
      ? (cfg.dyes.dress || ['#00B4D8', '#FFD166'])
      : isJellyCape
        ? (cfg.dyes.dress || ['#72EFDD', '#FF9EBB'])
        : (cfg.parts.dress === 'manta_hood_poncho' ? (cfg.dyes.dress || ['#0077B6', '#80FFDB']) : (cfg.dyes.acc || ['#0077B6', '#90E0EF']));
    const capeRig = buildFluidUnderwaterCapeRig(c1, c2, isRoyalSet, headSlice);
    group.add(capeRig);
    group.userData.capeRig = capeRig;
  }

  // 진주 조개 프릴 드레스: 허리 둘레 반투명 자개 프릴 스커트 + 가슴 진주 브로치
  if (cfg.parts.dress === 'pearl_clam_frill_dress') {
    const [fc1, fc2] = cfg.dyes.dress || ['#FFB3C6', '#FFFDF8'];
    const frillGrp = new THREE.Group();
    const waistY = (headSlice?.shoulderY || PLAYER_UNIT_HEIGHT * 0.66) - 0.24;
    const frillMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(fc1),
      emissive: new THREE.Color(fc2),
      emissiveIntensity: 0.22,
      roughness: 0.22,
      transmission: 0.24,
      transparent: true,
      opacity: 0.90,
      side: THREE.DoubleSide
    });
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.30, 0.28, 20, 1, true), frillMat);
    skirt.position.set(0, waistY - 0.08, 0);
    const pearlHem = new THREE.Mesh(
      new THREE.TorusGeometry(0.29, 0.022, 10, 24),
      new THREE.MeshStandardMaterial({ color: fc2, emissive: '#90F1EF', emissiveIntensity: 0.25, roughness: 0.16 })
    );
    pearlHem.rotation.x = Math.PI * 0.5;
    pearlHem.position.set(0, waistY - 0.21, 0);
    frillGrp.add(skirt, pearlHem);
    group.add(frillGrp);
  }

  // 아기 해달 멜빵 세트 & 해달 귀 털모자: 배 앞 핑크 가리비 포켓 + 양쪽 동글 해달 귀
  if (cfg.parts.dress === 'baby_otter_overalls' || cfg.parts.acc === 'otter_fur_beanie') {
    const otterGrp = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: '#C68B59', roughness: 0.42 });
    const innerMat = new THREE.MeshStandardMaterial({ color: '#FFE5D9', roughness: 0.36 });
    if (cfg.parts.acc === 'otter_fur_beanie' || cfg.parts.dress === 'baby_otter_overalls') {
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), furMat);
        ear.position.set(sx * 0.155, maxHeadY * 0.93, 0.01);
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), innerMat);
        inner.position.set(sx * 0.155, maxHeadY * 0.93, 0.045);
        otterGrp.add(ear, inner);
      }
    }
    if (cfg.parts.dress === 'baby_otter_overalls') {
      const bellyShell = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 16, 12),
        new THREE.MeshStandardMaterial({ color: '#FF8FA3', emissive: '#FFB3C6', emissiveIntensity: 0.18, roughness: 0.24 })
      );
      bellyShell.scale.set(1.15, 0.95, 0.42);
      bellyShell.position.set(0, (headSlice?.shoulderY || 1.18) - 0.20, 0.145);
      otterGrp.add(bellyShell);
    }
    group.add(otterGrp);
  }

  // 꼬마 잠수부 황동 슈트: 가슴 황동 수심계 배지
  if (cfg.parts.dress === 'brass_diver_suit') {
    const gaugeMat = new THREE.MeshStandardMaterial({ color: '#FFD166', metalness: 0.65, roughness: 0.20, emissive: '#FFB703', emissiveIntensity: 0.20 });
    const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.024, 18), gaugeMat);
    gauge.rotation.x = Math.PI * 0.5;
    gauge.position.set(0.06, (headSlice?.shoulderY || 1.18) - 0.13, 0.148);
    group.add(gauge);
  }

  // 2) 모자 / 배낭 / 해파리 모자(Squash & Stretch) / 아기 산호 모자(Spring Bounce)
  const effectiveAccId = cfg.parts.acc !== 'none'
    ? cfg.parts.acc
    : (cfg.parts.dress === 'jellyfish_cape_dress' ? 'jellyfish_hood'
      : cfg.parts.dress === 'brass_diver_suit' ? 'brass_captain_cap'
      : cfg.parts.dress === 'pearl_clam_frill_dress' ? 'flower_crown'
      : cfg.parts.dress === 'manta_hood_poncho' ? 'sprout_hood'
      : 'none');

  const accId = effectiveAccId;
  if (accId === 'sprout_hood') {
    const [c1, c2] = cfg.dyes.acc || ['#48CAE4', '#F4D35E'];
    const sproutMesh = buildSproutHoodAndStarScarfMesh(c1, c2, maxHeadY);
    group.add(sproutMesh);
    group.userData.sproutPivot = sproutMesh.userData.sproutPivot;
  } else if (accId && accId !== 'none' && accId !== 'manta_starlight_cape' && accId !== 'atlantis_royal_cape') {
    const glbKey = COSMETIC_GLB_KEY_MAP[accId];
    const inst = glbKey ? instantiateGLB(glbKey, 1.0) : null;

    if (inst) {
      const partDef = (DRESSUP_PARTS.acc || []).find((p) => p.id === accId);
      const [accC1, accC2] = cfg.dyes.acc || [partDef?.baseC1 || '#72EFDD', partDef?.baseC2 || '#FF9F9B'];
      const dyedAcc = cfg.customDyedCats?.includes('acc') || (partDef && (accC1 !== partDef.baseC1 || accC2 !== partDef.baseC2)) || accId === 'otter_fur_beanie' || accId === 'brass_captain_cap';
      if (dyedAcc) {
        inst.rawClone.traverse((n) => {
          if (!n.isMesh) return;
          const mats = Array.isArray(n.material) ? n.material : [n.material];
          mats.forEach((m) => {
            if (m?.userData?.aoUniforms) {
              m.userData.aoUniforms.uTintColA.value.set(accC1);
              m.userData.aoUniforms.uTintColB.value.set(accC2);
              m.userData.aoUniforms.uTintMix.value = 0.68;
            }
          });
        });
      }

      const hatPivot = new THREE.Group();
      if (accId === 'star_backpack') {
        hatPivot.position.set(0, maxHeadY * 0.56, (headSlice?.backTorsoZ || -0.14) - 0.03);
        inst.wrapper.rotation.set(0.05, Math.PI, 0);
      } else if (accId === 'jellyfish_hood') {
        hatPivot.position.set(0, maxHeadY * 0.90, 0.0);
        group.userData.jellyHatPivot = hatPivot;
      } else if (accId === 'coral_sprout_hat') {
        hatPivot.position.set(0, maxHeadY * 0.86, 0.0);
        group.userData.coralSpringPivot = hatPivot;
      } else if (accId === 'flower_crown') {
        hatPivot.position.set(0, maxHeadY * 0.87, 0.015);
      } else {
        hatPivot.position.set(0, maxHeadY * 0.88, -0.01);
      }
      hatPivot.add(inst.wrapper);
      group.add(hatPivot);
    }
  }

  // 2.5) STEP 2: 뺨/콧등 피부 표면 Head-Slice 1:1 밀착형 『얼굴 장식(face_acc)』 (허공 붕 뜸 0%!)
  const effectiveFaceAcc = cfg.parts.face_acc !== 'none'
    ? cfg.parts.face_acc
    : (cfg.parts.dress === 'brass_diver_suit' ? 'brass_diver_goggles' : 'none');

  if (effectiveFaceAcc && effectiveFaceAcc !== 'none') {
    const faceGrp = new THREE.Group();
    const fy = headSlice?.faceCenterY || (maxHeadY * 0.745);
    const fz = headSlice?.faceFrontZ || 0.142;
    const hw = headSlice?.headWidth || 0.31;
    const [fc1, fc2] = cfg.dyes.face_acc || ['#FF8FA3', '#FFD166'];

    if (effectiveFaceAcc === 'clam_cheek_sticker') {
      const shellMat = new THREE.MeshStandardMaterial({ color: fc1, emissive: fc1, emissiveIntensity: 0.25, roughness: 0.22 });
      const pearlMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: fc2, emissiveIntensity: 0.35, roughness: 0.12 });
      for (const sx of [-1, 1]) {
        const cheekX = sx * (hw * 0.275);
        const cheekZ = fz - 0.016;
        const sticker = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), shellMat);
        sticker.scale.set(1.15, 0.88, 0.28);
        sticker.position.set(cheekX, fy - 0.032, cheekZ);
        sticker.rotation.y = sx * 0.36;
        const miniPearl = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 8), pearlMat);
        miniPearl.position.set(cheekX + sx * 0.014, fy - 0.020, cheekZ + 0.004);
        faceGrp.add(sticker, miniPearl);
      }
    } else if (effectiveFaceAcc === 'waterproof_bandaid') {
      const bandMat = new THREE.MeshStandardMaterial({ color: fc1 || '#FFD166', roughness: 0.35 });
      const padMat = new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.30 });
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.022, 0.008), bandMat);
      band.position.set(0, fy - 0.012, fz + 0.004);
      band.rotation.z = 0.10;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.020, 0.010), padMat);
      pad.position.set(0, fy - 0.012, fz + 0.005);
      pad.rotation.z = 0.10;
      faceGrp.add(band, pad);
    } else if (effectiveFaceAcc === 'coral_glasses' || effectiveFaceAcc === 'brass_diver_goggles') {
      const isGoggle = effectiveFaceAcc === 'brass_diver_goggles';
      const rimMat = new THREE.MeshStandardMaterial({
        color: isGoggle ? '#FFD166' : (fc1 || '#FF6B7A'),
        metalness: isGoggle ? 0.68 : 0.28,
        roughness: 0.20,
        emissive: isGoggle ? '#FFB703' : '#FF8FA3',
        emissiveIntensity: 0.18
      });
      const lensMat = new THREE.MeshPhysicalMaterial({
        color: isGoggle ? '#48CAE4' : '#E0FBFC',
        emissive: '#72EFDD',
        emissiveIntensity: isGoggle ? 0.25 : 0.12,
        transparent: true,
        opacity: isGoggle ? 0.62 : 0.38,
        roughness: 0.08
      });
      const eyeOffset = hw * 0.195;
      const eyeY = fy + 0.010;
      const eyeZ = fz + 0.006;
      for (const sx of [-1, 1]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(isGoggle ? 0.046 : 0.042, isGoggle ? 0.009 : 0.006, 10, 22), rimMat);
        ring.position.set(sx * eyeOffset, eyeY, eyeZ);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(isGoggle ? 0.043 : 0.039, 20), lensMat);
        lens.position.set(sx * eyeOffset, eyeY, eyeZ + 0.002);
        faceGrp.add(ring, lens);
      }
      const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, eyeOffset * 0.85, 8), rimMat);
      bridge.rotation.z = Math.PI * 0.5;
      bridge.position.set(0, eyeY + 0.004, eyeZ + 0.002);
      faceGrp.add(bridge);
    }
    group.add(faceGrp);
    group.userData.faceAccGroup = faceGrp;
  }

  // 2.8) STEP 2: 풀세트 코디 완성 시 캐릭터 주변 『진주 물방울 & 발광 플랑크톤 오라 (Aqua Set Aura)』 발동!
  const matchedSet = detectEquippedMarineSet(cfg.parts);
  if (matchedSet) {
    const auraGroup = new THREE.Group();
    const auraRing = new THREE.Mesh(
      new THREE.RingGeometry(0.56, 0.68, 36),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(matchedSet.auraHexA),
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    auraRing.rotation.x = -Math.PI * 0.5;
    auraRing.position.y = 0.04;
    auraGroup.add(auraRing);

    const orbitBubbles = [];
    for (let i = 0; i < 8; i++) {
      const col = i % 2 === 0 ? matchedSet.auraHexA : matchedSet.auraHexB;
      const bMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(col),
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.55,
        roughness: 0.10,
        transparent: true,
        opacity: 0.82
      });
      const bMesh = new THREE.Mesh(new THREE.SphereGeometry(i % 2 === 0 ? 0.042 : 0.028, 12, 10), bMat);
      auraGroup.add(bMesh);
      orbitBubbles.push({
        mesh: bMesh,
        baseAngle: (i / 8) * Math.PI * 2,
        radius: 0.52 + (i % 3) * 0.08,
        baseY: 0.28 + (i % 4) * 0.30,
        speed: 1.15 + (i % 3) * 0.25
      });
    }
    auraGroup.userData = { auraRing, orbitBubbles, setInfo: matchedSet };
    group.add(auraGroup);
    group.userData.aquaSetAura = auraGroup;
  }

  // 3) 산소마스크 해금 & 착용 ON 상태일 때 얼굴 + 등 산소통 1:1 장착!
  if (cfg.wearOxygenMask && Number(cfg.oxygenMaskTier || 0) >= 1) {
    const oxyRig = buildOxygenMaskAndTankAttachment(cfg.oxygenMaskTier, headSlice);
    group.add(oxyRig);
    group.userData.oxygenRig = oxyRig;
  }

  return group;
}

function isCatDyed(cfg, cat) {
  if (cfg.customDyedCats?.includes(cat)) return true;
  const partId = cfg.parts[cat];
  const def = (DRESSUP_PARTS[cat] || []).find((p) => p.id === partId) || DRESSUP_PARTS[cat]?.[0];
  const cur = cfg.dyes[cat];
  if (!def || !cur) return false;
  return cur[0]?.toUpperCase() !== def.baseC1?.toUpperCase() || cur[1]?.toUpperCase() !== def.baseC2?.toUpperCase();
}

export function buildPetitPlanetStylizedAvatar(rawAvatarCfg, worldScale = 1.0, withShadow = true) {
  const cfg = normalizeAvatarState(rawAvatarCfg);
  const root = new THREE.Group();

  if (withShadow) {
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.45, 1.45),
      new THREE.MeshBasicMaterial({ map: getSoftShadowTexture(), transparent: true, opacity: 0.78, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.02;
    root.add(sh);
  }

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const genderKey = cfg.gender === 'female' ? 'player_female' : 'player_male';
  const glbInst = instantiateGLB(genderKey, 1.0)
    || instantiateGLB('player', 1.0)
    || instantiateGLB('player_tpose', 1.0);

  const toolCarrier = new THREE.Group();
  toolCarrier.position.set(-0.20, PLAYER_UNIT_HEIGHT * 0.43, 0.28);
  bodyPivot.add(toolCarrier);

  if (glbInst) {
    bodyPivot.add(glbInst.wrapper);

    const headSlice = measureCharacterHeadSlice(glbInst.wrapper);

    const hairDyed = isCatDyed(cfg, 'hair');
    const topCat = cfg.parts.dress !== 'none' ? 'dress' : 'top';
    const topDyed = isCatDyed(cfg, topCat) || cfg.parts.dress === 'atlantis_royal_wings';
    const btmDyed = isCatDyed(cfg, 'bottom');
    const shoeDyed = isCatDyed(cfg, 'shoes');

    if (hairDyed || topDyed || btmDyed || shoeDyed) {
      glbInst.rawClone.traverse((n) => {
        if (!n.isMesh) return;
        const mats = Array.isArray(n.material) ? n.material : [n.material];
        mats.forEach((m) => {
          const u = m?.userData?.aoUniforms;
          if (!u) return;
          u.uUseRegionalDye.value = 1.0;
          if (hairDyed) {
            u.uHairColA.value.set(cfg.dyes.hair[0]);
            u.uHairColB.value.set(cfg.dyes.hair[1]);
            u.uHairMix.value = 0.68;
          }
          if (topDyed) {
            u.uTopColA.value.set(cfg.dyes[topCat][0]);
            u.uTopColB.value.set(cfg.dyes[topCat][1]);
            u.uTopMix.value = 0.76;
          }
          if (btmDyed) {
            u.uBottomColA.value.set(cfg.dyes.bottom[0]);
            u.uBottomColB.value.set(cfg.dyes.bottom[1]);
            u.uBottomMix.value = 0.74;
          }
          if (shoeDyed) {
            u.uShoeColA.value.set(cfg.dyes.shoes[0]);
            u.uShoeColB.value.set(cfg.dyes.shoes[1]);
            u.uShoeMix.value = 0.72;
          }
        });
      });
    }

    const wardAttach = buildWardrobeAttachments(cfg, headSlice);
    bodyPivot.add(wardAttach);

    const boneRest = {};
    if (glbInst.rigBones) {
      for (const [bk, bone] of Object.entries(glbInst.rigBones)) {
        if (bone) boneRest[bk] = bone.rotation.clone();
      }
    }

    root.scale.setScalar(worldScale);
    root.userData.glbRig = {
      isGLB: true,
      genderKey,
      headSlice,
      bodyPivot,
      glbInst,
      boneRest,
      wardAttach,
      toolCarrier,
      capeLiftRad: 0.08,
      handPropId: cfg.parts.hand_prop || 'none',
      equippedToolId: null,
      equippedWasGLB: false,
      lastAnimMs: 0
    };
    root.userData.toolSocket = toolCarrier;
    return root;
  }

  // 비동기 GLB 스트리밍 전에도 투명 인간이 절대 되지 않는 고디테일 프로시저럴 3D 다이버 아바타 폴백!
  const fallbackHeadSlice = {
    headTopY: PLAYER_UNIT_HEIGHT,
    faceCenterY: PLAYER_UNIT_HEIGHT * 0.735,
    faceFrontZ: 0.145,
    headWidth: 0.32,
    backTorsoZ: -0.135,
    shoulderY: PLAYER_UNIT_HEIGHT * 0.665
  };
  const procGroup = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skinHex || '#FFE4CE', roughness: 0.58 });
  const suitHex = cfg.dyes?.dress?.[0] || cfg.dyes?.top?.[0] || '#2B597A';
  const hairHex = cfg.dyes?.hair?.[0] || (cfg.gender === 'female' ? '#FF8FA3' : '#C8E7F5');
  const suitMat = new THREE.MeshStandardMaterial({ color: suitHex, roughness: 0.52 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.48 });
  const bootMat = new THREE.MeshStandardMaterial({ color: cfg.dyes?.shoes?.[0] || '#0096C7', roughness: 0.45 });

  const headM = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 16), skinMat);
  headM.position.set(0, PLAYER_UNIT_HEIGHT * 0.76, 0);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.195, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hairCap.position.set(0, PLAYER_UNIT_HEIGHT * 0.78, -0.01);
  const torsoM = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.34, 8, 16), suitMat);
  torsoM.position.set(0, PLAYER_UNIT_HEIGHT * 0.48, 0);
  procGroup.add(headM, hairCap, torsoM);

  for (const sx of [-0.075, 0.075]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.28, 6, 12), skinMat);
    leg.position.set(sx, 0.24, 0);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.18), bootMat);
    boot.position.set(sx, 0.06, 0.02);
    procGroup.add(leg, boot);
    if (!procGroup.userData.legs) procGroup.userData.legs = [];
    procGroup.userData.legs.push(leg);
  }
  for (const sx of [-0.19, 0.19]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.26, 6, 12), suitMat);
    arm.position.set(sx, PLAYER_UNIT_HEIGHT * 0.48, 0);
    procGroup.add(arm);
    if (!procGroup.userData.arms) procGroup.userData.arms = [];
    procGroup.userData.arms.push(arm);
  }
  procGroup.userData.headM = headM;
  procGroup.userData.torsoM = torsoM;
  bodyPivot.add(procGroup);

  const wardAttach = buildWardrobeAttachments(cfg, fallbackHeadSlice);
  bodyPivot.add(wardAttach);

  root.scale.setScalar(worldScale);
  root.userData.glbRig = {
    isGLB: false,
    genderKey,
    headSlice: fallbackHeadSlice,
    bodyPivot,
    procGroup,
    glbInst: null,
    boneRest: {},
    wardAttach,
    toolCarrier,
    capeLiftRad: 0.08,
    locomotionBlend: 0,
    handPropId: cfg.parts.hand_prop || 'none',
    equippedToolId: null,
    equippedWasGLB: false,
    lastAnimMs: 0
  };
  root.userData.toolSocket = toolCarrier;
  return root;
}

// ==================== STEP 6.1: 수중 해류 사인파 망토 · 30°~55° 질주 양력 · 해파리 스쿼시 · 산호마스크 호흡 방울 모션 엔진 ====================
export function applyAvatarJointAnimation(avatarMesh, animState = {}, nowMs = 0) {
  const rig = avatarMesh?.userData?.glbRig;
  if (!rig) return;

  const t = nowMs * 0.001;
  const dt = rig.lastAnimMs > 0 ? Math.min(0.05, Math.max(0.001, (nowMs - rig.lastAnimMs) * 0.001)) : 0.016;
  rig.lastAnimMs = nowMs;

  const {
    moving = false,
    sprinting = false,
    horizontalSpeed = null,
    waterCurrentOn = true,
    actionType = null,
    actionProg = 0,
    studioIdle = false,
    waveTimer = 0,
    idlePhaseOffset = 0,
    activeTool = 'hand',
    isDeepSeaSwimming = false
  } = animState;

  // STEP 2.1 (v29): 실제 수평 이동 속도(horizontalSpeed >= 0.05) 기반 엄격한 IDLE vs WALK vs RUN 상태 판정!
  // 멈춰 서 있을 때(horizontalSpeed < 0.05)는 sprinting 플래그가 설령 true여도 절대 달리기/걷기가 켜지지 않음!
  const speedVal = typeof horizontalSpeed === 'number'
    ? horizontalSpeed
    : (moving ? (sprinting ? 6.8 : 4.2) : 0.0);
  const effectiveMoving = speedVal >= 0.05;
  const effectiveSprinting = effectiveMoving && Boolean(sprinting || speedVal >= 5.6);

  // 1) 정수리 산호/새싹 살랑임
  const sproutPivot = rig.wardAttach?.userData?.sproutPivot;
  if (sproutPivot) {
    sproutPivot.rotation.z = Math.sin(t * (effectiveMoving ? 9.0 : 2.6)) * (effectiveMoving ? 0.14 : 0.06);
  }

  // 2) 『🎐 퐁퐁 발광 해파리 모자』 Squash & Stretch + 『🌺 아기 산호 모자』 용수철 통통 바운스! (남/여 Head-Slice 1:1 밀착 높이 유지!)
  const jellyPivot = rig.wardAttach?.userData?.jellyHatPivot;
  if (jellyPivot) {
    const freq = effectiveMoving ? 10.5 : (waterCurrentOn ? 3.2 : 1.2);
    const amp = effectiveMoving ? 0.16 : (waterCurrentOn ? 0.06 : 0.015);
    const sY = 1.0 + Math.sin(t * freq) * amp;
    const sXZ = 1.0 / Math.sqrt(Math.max(0.65, sY));
    jellyPivot.scale.set(sXZ, sY, sXZ);
    jellyPivot.position.y = (rig.headSlice?.headTopY || PLAYER_UNIT_HEIGHT) * 0.90 + Math.max(0, Math.sin(t * freq)) * (effectiveMoving ? 0.032 : 0.010);
  }

  const coralSpring = rig.wardAttach?.userData?.coralSpringPivot;
  if (coralSpring) {
    const freq = effectiveMoving ? 13.0 : 3.6;
    const bounce = Math.abs(Math.sin(t * freq)) * (effectiveMoving ? 0.052 : 0.014);
    coralSpring.position.y = (rig.headSlice?.headTopY || PLAYER_UNIT_HEIGHT) * 0.86 + bounce;
    coralSpring.rotation.z = Math.sin(t * freq * 0.5) * (effectiveMoving ? 0.14 : 0.04);
  }

  // 3) 『🌌 만타가오리 은하수 망토 & 아틀란티스 로열 윙』 수중 유체 사인파 + 해류 질주 시 30°~55° 양력 들림!
  const capeRig = rig.wardAttach?.userData?.capeRig;
  if (capeRig?.userData?.capePivot) {
    const targetLift = effectiveSprinting
      ? THREE.MathUtils.degToRad(48 + Math.sin(t * 9.5) * 6.5) // 41.5° ~ 54.5°!
      : effectiveMoving
        ? THREE.MathUtils.degToRad(34 + Math.sin(t * 7.5) * 5.0) // 29° ~ 39°!
        : (waterCurrentOn ? THREE.MathUtils.degToRad(11 + Math.sin(t * 2.1) * 4.5) : 0.06);

    rig.capeLiftRad = THREE.MathUtils.lerp(rig.capeLiftRad || 0.08, targetLift, 1 - Math.exp(-9.0 * dt));
    capeRig.userData.capePivot.rotation.x = rig.capeLiftRad;
    capeRig.userData.capePivot.rotation.y = Math.sin(t * (effectiveMoving ? 5.4 : 1.8)) * (waterCurrentOn ? 0.08 : 0.02);

    const cloth = capeRig.userData.fluidClothMesh;
    const rest = capeRig.userData.clothRestPos;
    if (cloth && rest) {
      const posAttr = cloth.geometry.attributes.position;
      const waveSpeed = effectiveMoving ? 9.2 : (waterCurrentOn ? 3.1 : 0.6);
      const waveAmp = effectiveMoving ? 0.085 : (waterCurrentOn ? 0.042 : 0.008);
      for (let i = 0; i < posAttr.count; i++) {
        const rx = rest[i * 3];
        const ry = rest[i * 3 + 1];
        const rz = rest[i * 3 + 2];
        const distFromCollar = Math.min(1.0, Math.abs(ry) / 0.82);
        const rippleZ = Math.sin(t * waveSpeed - distFromCollar * 4.6 + rx * 3.2) * waveAmp * distFromCollar;
        const rippleX = Math.cos(t * (waveSpeed * 0.7) - distFromCollar * 3.2) * (waveAmp * 0.35) * distFromCollar;
        posAttr.setXYZ(i, rx + rippleX, ry, rz - Math.abs(rippleZ) * 0.35 + rippleZ);
      }
      posAttr.needsUpdate = true;
      cloth.geometry.computeVertexNormals();
    }
  }

  // 4) 『🤿 산소마스크』 입 주변 3D 호흡 공기방울 주기적 상승 애니메이션!
  const oxyRig = rig.wardAttach?.userData?.oxygenRig;
  if (oxyRig?.userData?.breathBubbles) {
    for (const bb of oxyRig.userData.breathBubbles) {
      const cyc = (t * 0.62 + bb.phase) % 1.0;
      bb.mesh.visible = true;
      bb.mesh.position.set(
        bb.baseX + Math.sin(t * 4.2 + bb.phase * 9) * 0.025,
        bb.originY + cyc * 0.48,
        bb.originZ + cyc * 0.06
      );
      const sc = Math.sin(cyc * Math.PI) * 1.15;
      bb.mesh.scale.setScalar(Math.max(0.01, sc));
    }
  }

  // 4.5) STEP 2: 풀세트 코디 『진주 물방울 & 발광 플랑크톤 오라 (Aqua Set Aura)』 실시간 궤도 회전!
  const setAura = rig.wardAttach?.userData?.aquaSetAura;
  if (setAura?.userData?.orbitBubbles) {
    if (setAura.userData.auraRing) {
      setAura.userData.auraRing.rotation.z = t * 0.65;
      setAura.userData.auraRing.material.opacity = 0.34 + Math.sin(t * 3.0) * 0.12;
    }
    for (const ob of setAura.userData.orbitBubbles) {
      const ang = ob.baseAngle + t * ob.speed;
      ob.mesh.position.set(
        Math.cos(ang) * ob.radius,
        ob.baseY + Math.sin(t * 2.4 + ob.baseAngle * 2) * 0.12,
        Math.sin(ang) * ob.radius
      );
    }
  }

  // 맨손('hand') 상태에서 손 소품(발광 해파리 우산 / 소라 오카리나 / 조개 탬버린 / 해달 봉제인형) 장착 시 자동 표시!
  const resolvedHandTool = (!activeTool || activeTool === 'hand') && rig.handPropId && rig.handPropId !== 'none'
    ? rig.handPropId
    : activeTool;
  const effectiveHoldTool = actionType === 'umbrella_spin'
    ? 'jellyfish_umbrella'
    : actionType === 'play_ocarina'
      ? 'pearl_ocarina'
      : actionType === 'shake_tambourine'
        ? 'clam_tambourine'
        : actionType === 'hug_plush'
          ? 'baby_otter_plush'
          : (animState.overrideHoldProp || resolvedHandTool);

  const targetGlbKey = TOOL_GLB_KEY_MAP[effectiveHoldTool];
  const glbNowReady = targetGlbKey ? isGLBReady(targetGlbKey) : true;
  const starForgeMap = (typeof window !== 'undefined' && window.__aquariaStarForgeLevels) || null;
  const toolStarLv = Number(
    animState.weaponStarLevel ??
    (starForgeMap ? (starForgeMap[effectiveHoldTool] || starForgeMap[activeTool] || 0) : 0)
  );

  if (
    rig.equippedToolId !== effectiveHoldTool ||
    rig.equippedStarLv !== toolStarLv ||
    (!rig.equippedWasGLB && glbNowReady && effectiveHoldTool !== 'hand')
  ) {
    rig.equippedToolId = effectiveHoldTool;
    rig.equippedStarLv = toolStarLv;
    while (rig.toolCarrier.children.length) {
      rig.toolCarrier.remove(rig.toolCarrier.children[0]);
    }
    if (effectiveHoldTool && (effectiveHoldTool !== 'hand' || toolStarLv >= 3) && (!studioIdle || isSocialHandheldProp(effectiveHoldTool) || effectiveMoving || toolStarLv >= 3)) {
      const tm = build3DToolMesh(effectiveHoldTool);
      const starAura = buildStarForgeWeaponAuraMesh(toolStarLv);
      if (starAura) {
        tm.add(starAura);
        tm.userData.starForgeAura = starAura;
      }
      rig.equippedWasGLB = Boolean(tm.userData.isRealGLB);
      rig.toolCarrier.add(tm);
    } else {
      rig.equippedWasGLB = false;
    }
  }

  // +3강 ~ +10강 3D 무기 발광 오라 실시간 회전 애니메이션!
  const activeStarAura = rig.toolCarrier.children[0]?.userData?.starForgeAura;
  if (activeStarAura?.userData) {
    const ad = activeStarAura.userData;
    for (const ob of (ad.orbiters || [])) {
      const ang = ob.baseAng + t * ob.speed;
      ob.mesh.position.set(
        Math.cos(ang) * ob.rad,
        0.18 + Math.sin(t * 3.8 + ob.baseAng * 2) * ob.ySpan * 0.5,
        Math.sin(ang) * ob.rad
      );
      ob.mesh.rotation.y = ang;
      ob.mesh.rotation.x = t * 2.5;
    }
    if (ad.ringA) {
      ad.ringA.rotation.x = Math.PI * 0.5 + Math.sin(t * 2.2) * 0.45;
      ad.ringA.rotation.y = t * 2.8;
    }
    if (ad.ringB) {
      ad.ringB.rotation.y = -t * 3.6;
      ad.ringB.rotation.z = t * 2.1;
    }
  }

  const isHoldingSocialProp = isSocialHandheldProp(effectiveHoldTool);
  const stowWhileRunning = effectiveMoving && !actionType && !isDeepSeaSwimming && !isHoldingSocialProp && toolStarLv < 5;
  rig.toolCarrier.visible = Boolean(
    (!studioIdle || isHoldingSocialProp || toolStarLv >= 3) &&
    effectiveHoldTool &&
    (effectiveHoldTool !== 'hand' || toolStarLv >= 3) &&
    !stowWhileRunning &&
    actionType !== 'pickup_celebrate' &&
    actionType !== 'hand_wave' &&
    actionType !== 'hungry_slump' &&
    actionType !== 'eat_snack'
  );

  rig.bodyPivot.position.set(0, 0, 0);
  rig.bodyPivot.rotation.set(0, 0, 0);
  rig.bodyPivot.scale.set(1, 1, 1);

  const glbInst = rig.glbInst;
  const bones = glbInst?.rigBones || {};
  // 0.1초 이내에 달리기 보폭에서 자연스러운 스탠딩 대기 자세로 즉시 수렴하도록 빠른 보간 계수(dt * 24) 적용!
  const lerpBack = Math.min(1.0, dt * 24.0);
  const tIdle = t + idlePhaseOffset;

  // ==================== STEP 2.1 & 2.2 (v29): AnimationMixer & 본 스탠딩 리셋 + Cozy Breathing Idle ====================
  if (glbInst?.mixer) {
    if (effectiveMoving && !actionType) {
      rig.locomotionBlend = THREE.MathUtils.lerp(rig.locomotionBlend ?? 0, 1.0, Math.min(1, dt * 12.0));
      const speedScale = THREE.MathUtils.clamp(speedVal / 5.4, 0.72, 1.45);
      if (glbInst.idleAction) glbInst.idleAction.setEffectiveWeight(1.0 - rig.locomotionBlend);

      if (glbInst.runAction) {
        const runRatio = effectiveSprinting ? 0.88 : 0.35;
        if (glbInst.walkAction) {
          glbInst.walkAction.setEffectiveWeight((1.0 - runRatio) * rig.locomotionBlend);
          glbInst.walkAction.setEffectiveTimeScale(1.12 * speedScale);
        }
        glbInst.runAction.setEffectiveWeight(runRatio * rig.locomotionBlend);
        glbInst.runAction.setEffectiveTimeScale((effectiveSprinting ? 1.32 : 1.08) * speedScale);
      } else if (glbInst.walkAction) {
        glbInst.walkAction.setEffectiveWeight(rig.locomotionBlend);
        glbInst.walkAction.setEffectiveTimeScale((effectiveSprinting ? 1.45 : 1.15) * speedScale);
      }
      glbInst.mixer.timeScale = 1.0;
      glbInst.mixer.update(dt);
    } else {
      // 정지(IDLE) 시 달리기/걷기 클립 weight를 즉시 0으로 페이드아웃하고 mixer 정지!
      rig.locomotionBlend = THREE.MathUtils.lerp(rig.locomotionBlend ?? 0, 0.0, lerpBack);
      if (glbInst.walkAction) {
        glbInst.walkAction.setEffectiveWeight(0.0);
        glbInst.walkAction.setEffectiveTimeScale(0.0);
      }
      if (glbInst.runAction) {
        glbInst.runAction.setEffectiveWeight(0.0);
        glbInst.runAction.setEffectiveTimeScale(0.0);
      }
      if (glbInst.idleAction) {
        glbInst.idleAction.setEffectiveWeight(1.0);
        glbInst.mixer.timeScale = 1.0;
        glbInst.mixer.update(dt);
      } else {
        glbInst.mixer.timeScale = 0.0;
        // 전체 스켈레톤 본(양팔·양다리·발·허리·골반 전체!)을 달리기 보폭에서 순수 중립 스탠딩 바인드 포즈로 부드럽고 빠르게(dt * 14) 복귀!
        if (Array.isArray(glbInst.allRestBones)) {
          for (let i = 0; i < glbInst.allRestBones.length; i++) {
            const rb = glbInst.allRestBones[i];
            rb.bone.quaternion.slerp(rb.restQuat, lerpBack);
            rb.bone.position.lerp(rb.restPos, lerpBack);
          }
        } else {
          for (const [bk, restRot] of Object.entries(rig.boneRest)) {
            if (bones[bk]) {
              bones[bk].rotation.x = THREE.MathUtils.lerp(bones[bk].rotation.x, restRot.x, lerpBack);
              bones[bk].rotation.y = THREE.MathUtils.lerp(bones[bk].rotation.y, restRot.y, lerpBack);
              bones[bk].rotation.z = THREE.MathUtils.lerp(bones[bk].rotation.z, restRot.z, lerpBack);
            }
          }
        }
      }
    }
  } else if (rig.procGroup) {
    // 프로시저럴 파츠 아바타 폴백도 이동 시에만 스윙, 정지 시 즉시 lerp(0, dt * 14) 복귀!
    const legs = rig.procGroup.userData?.legs || [];
    const arms = rig.procGroup.userData?.arms || [];
    if (effectiveMoving && !actionType) {
      const pace = effectiveSprinting ? 13.0 : 9.5;
      const swing = Math.sin(t * pace) * (effectiveSprinting ? 0.55 : 0.36);
      if (legs[0]) legs[0].rotation.x = swing;
      if (legs[1]) legs[1].rotation.x = -swing;
      if (arms[0]) arms[0].rotation.x = -swing * 0.8;
      if (arms[1]) arms[1].rotation.x = swing * 0.8;
      rig.bodyPivot.position.y = Math.abs(Math.sin(t * pace)) * 0.075;
      rig.bodyPivot.rotation.x = effectiveSprinting ? 0.14 : 0.08;
    } else {
      for (const lg of legs) lg.rotation.x = THREE.MathUtils.lerp(lg.rotation.x, 0, lerpBack);
      for (const ar of arms) ar.rotation.x = THREE.MathUtils.lerp(ar.rotation.x, 0, lerpBack);
    }
  }

  // ==================== STEP 2.2: 살아 숨 쉬는 귀염뽀짝 『정지 대기 모션 (Cozy Breathing Idle)』 ====================
  if (!effectiveMoving && !actionType) {
    const breathWave = Math.sin(tIdle * 2.15);
    const swayWave = Math.sin(tIdle * 1.12);
    // 3.6초 주기로 고개를 살짝 갸우뚱하거나 두리번거리는 귀여운 대기 제스처
    const lookCycle = Math.sin(tIdle * 0.88) * Math.pow(Math.max(0, Math.sin(tIdle * 0.44)), 2);
    const tiltCycle = Math.sin(tIdle * 1.35) * Math.pow(Math.max(0, Math.cos(tIdle * 0.48)), 2);

    rig.bodyPivot.position.y = breathWave * 0.015;
    const breathScaleY = 1.0 + breathWave * 0.009;
    const breathScaleXZ = 1.0 - breathWave * 0.0045;
    rig.bodyPivot.scale.set(breathScaleXZ, breathScaleY, breathScaleXZ);
    rig.bodyPivot.rotation.z = swayWave * 0.012;

    if (bones.spine) {
      bones.spine.rotation.x += breathWave * 0.022;
      bones.spine.rotation.y += lookCycle * 0.035;
    }
    if (bones.head) {
      bones.head.rotation.y += lookCycle * 0.11;
      bones.head.rotation.z += tiltCycle * 0.065;
      bones.head.rotation.x += breathWave * 0.018;
    }
    // 양팔이 몸 옆에서 살며시 숨 쉬듯 살랑임 (달리기 스윙 0%!)
    if (bones.leftArm) {
      bones.leftArm.rotation.z += (breathWave * 0.028);
      bones.leftArm.rotation.x += (swayWave * 0.018);
    }
    if (bones.rightArm) {
      bones.rightArm.rotation.z -= (breathWave * 0.028);
      bones.rightArm.rotation.x -= (swayWave * 0.018);
    }
    // 타이틀 무대 / 옷장 선택 리액션: 오른팔을 번쩍 들어 카메라를 향해 반갑게 좌우로 손 흔들기!
    if (waveTimer > 0) {
      const waveBlend = Math.min(1.0, waveTimer * 3.5);
      const rArmEntry = Array.isArray(glbInst?.allRestBones)
        ? glbInst.allRestBones.find((b) => b.bone === bones.rightArm)
        : null;
      const rForeEntry = Array.isArray(glbInst?.allRestBones)
        ? glbInst.allRestBones.find((b) => b.bone === bones.rightForeArm)
        : null;
      if (bones.rightArm && rArmEntry?.tPoseQuat) {
        const upTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, -0.25, 0.38));
        const goalArmQ = rArmEntry.tPoseQuat.clone().multiply(upTilt);
        bones.rightArm.quaternion.slerp(goalArmQ, waveBlend * 0.92);
      } else if (bones.rightArm) {
        bones.rightArm.rotation.z += (1.15 + Math.sin(t * 13.5) * 0.34) * waveBlend;
      }
      if (bones.rightForeArm && rForeEntry?.tPoseQuat) {
        const swingAng = 1.05 + Math.sin(t * 13.5) * 0.42;
        const foreBend = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.18, 0.0, swingAng));
        const goalForeQ = rForeEntry.tPoseQuat.clone().multiply(foreBend);
        bones.rightForeArm.quaternion.slerp(goalForeQ, waveBlend * 0.95);
      }
      if (bones.head) {
        bones.head.rotation.z += 0.11 * waveBlend;
      }
      rig.bodyPivot.position.y += Math.abs(Math.sin(t * 6.8)) * 0.042 * waveBlend;
    }
  }

  if (studioIdle) {
    return;
  }

  if (effectiveHoldTool === 'jellyfish_umbrella') {
    const bob = Math.sin(t * 2.4) * 0.018;
    rig.toolCarrier.position.set(-0.22, PLAYER_UNIT_HEIGHT * 0.56 + bob, 0.16);
    rig.toolCarrier.rotation.set(-0.08, 0, 0.08);
    const umbChild = rig.toolCarrier.children[0]?.userData?.umbrellaPivot;
    if (umbChild && actionType !== 'umbrella_spin') {
      umbChild.rotation.y = Math.sin(t * 1.4) * 0.15;
    }
    if (!effectiveMoving && bones.rightArm) {
      bones.rightArm.rotation.x = (rig.boneRest.rightArm?.x || 0) - 0.88;
      bones.rightArm.rotation.z = (rig.boneRest.rightArm?.z || 0) - 0.14;
    }
  } else if (effectiveHoldTool === 'baby_otter_plush') {
    const hugBob = Math.sin(t * 2.6) * 0.015;
    rig.toolCarrier.position.set(0.0, PLAYER_UNIT_HEIGHT * 0.45 + hugBob, 0.24);
    rig.toolCarrier.rotation.set(-0.05, 0, 0);
    if (!effectiveMoving && bones.rightArm && bones.leftArm) {
      bones.rightArm.rotation.x = (rig.boneRest.rightArm?.x || 0) - 0.72;
      bones.leftArm.rotation.x = (rig.boneRest.leftArm?.x || 0) - 0.72;
    }
  } else if (effectiveHoldTool === 'pearl_ocarina' || effectiveHoldTool === 'clam_tambourine' || (effectiveHoldTool && effectiveHoldTool.startsWith('drink_'))) {
    const bob = Math.sin(t * 2.8) * 0.016;
    rig.toolCarrier.position.set(-0.14, PLAYER_UNIT_HEIGHT * 0.48 + bob, 0.26);
    rig.toolCarrier.rotation.set(0.08, 0, 0);
  } else if (activeTool === 'bubble_net' || activeTool === 'harpoon') {
    const bob = Math.sin(t * 2.8) * 0.02;
    rig.toolCarrier.position.set(-0.18, PLAYER_UNIT_HEIGHT * 0.50 + bob, 0.36);
    rig.toolCarrier.rotation.set(isDeepSeaSwimming ? -0.55 : 0.05, 0, 0);
  } else if (activeTool === 'watering') {
    const bob = Math.sin(t * 2.2) * 0.015;
    rig.toolCarrier.position.set(-0.21, PLAYER_UNIT_HEIGHT * 0.42 + bob, 0.28);
    rig.toolCarrier.rotation.set(0.10, 0, 0);
    if (!effectiveMoving && bones.rightArm) {
      bones.rightArm.rotation.x = (rig.boneRest.rightArm?.x || 0) - 0.55;
      bones.rightArm.rotation.z = (rig.boneRest.rightArm?.z || 0) - 0.08;
    }
  } else if (isTwoHandedTool(activeTool)) {
    const idleBob = Math.sin(t * 2.4) * 0.02;
    rig.toolCarrier.position.set(0.14, PLAYER_UNIT_HEIGHT * 0.43 + idleBob, 0.28);
    rig.toolCarrier.rotation.set(0.28, -0.24, 0.54);
    if (!effectiveMoving && bones.rightArm && bones.leftArm) {
      bones.rightArm.rotation.x = (rig.boneRest.rightArm?.x || 0) - 0.50;
      bones.leftArm.rotation.x = (rig.boneRest.leftArm?.x || 0) - 0.60;
      bones.leftArm.rotation.y = (rig.boneRest.leftArm?.y || 0) + 0.34;
    }
  } else {
    rig.toolCarrier.position.set(-0.18, PLAYER_UNIT_HEIGHT * 0.44, 0.25);
    rig.toolCarrier.rotation.set(0.22, 0, 0);
  }

  // STEP 5 (v43): 독립 3D 심해 산호초 공간 입체 수영(오리발 착용 + 몸 기울임 + 팔다리 헤엄 모션)!
  if (isDeepSeaSwimming) {
    if (!rig.swimFlippers && rig.bodyPivot) {
      const flipGrp = new THREE.Group();
      const flipMat = new THREE.MeshStandardMaterial({ color: '#00F5D4', roughness: 0.28, metalness: 0.18, emissive: '#0096C7', emissiveIntensity: 0.2 });
      const leftFin = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.36), flipMat);
      leftFin.position.set(-0.10, 0.04, 0.14);
      const rightFin = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.36), flipMat);
      rightFin.position.set(0.10, 0.04, 0.14);
      flipGrp.add(leftFin, rightFin);
      rig.bodyPivot.add(flipGrp);
      rig.swimFlippers = { group: flipGrp, leftFin, rightFin };
    }
    if (rig.swimFlippers) {
      rig.swimFlippers.group.visible = true;
      const kick = Math.sin(t * (effectiveMoving ? 11.5 : 4.2)) * (effectiveMoving ? 0.42 : 0.16);
      rig.swimFlippers.leftFin.rotation.x = kick;
      rig.swimFlippers.rightFin.rotation.x = -kick;
    }

    const targetTilt = effectiveMoving ? 0.98 : 0.32;
    rig.swimTilt = THREE.MathUtils.lerp(rig.swimTilt ?? 0.32, targetTilt, Math.min(1, dt * 7.5));
    rig.bodyPivot.rotation.x = rig.swimTilt;
    rig.bodyPivot.rotation.z = Math.sin(t * 2.4) * 0.06;
    rig.bodyPivot.position.y = 0.24 + Math.sin(t * 2.8) * 0.09;

    const stroke = Math.sin(t * (effectiveMoving ? 7.8 : 2.8));
    if (bones.leftArm) {
      bones.leftArm.rotation.x = (rig.boneRest.leftArm?.x || 0) - 0.85 + stroke * 0.45;
      bones.leftArm.rotation.z = (rig.boneRest.leftArm?.z || 0) + 0.35 + Math.abs(stroke) * 0.25;
    }
    if (bones.rightArm && activeTool !== 'bubble_net' && activeTool !== 'harpoon') {
      bones.rightArm.rotation.x = (rig.boneRest.rightArm?.x || 0) - 0.85 - stroke * 0.45;
      bones.rightArm.rotation.z = (rig.boneRest.rightArm?.z || 0) - 0.35 - Math.abs(stroke) * 0.25;
    } else if (bones.rightArm) {
      bones.rightArm.rotation.x = (rig.boneRest.rightArm?.x || 0) - 1.05;
    }
    if (bones.leftUpLeg) bones.leftUpLeg.rotation.x = (rig.boneRest.leftUpLeg?.x || 0) + Math.sin(t * 10.5) * 0.32;
    if (bones.rightUpLeg) bones.rightUpLeg.rotation.x = (rig.boneRest.rightUpLeg?.x || 0) - Math.sin(t * 10.5) * 0.32;
  } else {
    rig.swimTilt = 0;
    if (rig.swimFlippers) {
      rig.swimFlippers.group.visible = false;
      rig.swimFlippers.leftFin.rotation.x = 0;
      rig.swimFlippers.rightFin.rotation.x = 0;
    }
  }

  if (!actionType) return;
  const p = THREE.MathUtils.clamp(actionProg, 0, 1);

  if (actionType === 'hungry_slump') {
    const env = Math.sin(p * Math.PI);
    const shiver = Math.sin(p * Math.PI * 8.0) * 0.035 * env;
    rig.bodyPivot.position.y = -0.10 * env;
    rig.bodyPivot.rotation.x = 0.34 * env;
    rig.bodyPivot.rotation.z = shiver;
    if (bones.head) bones.head.rotation.x += 0.28 * env;
    if (bones.rightArm) {
      bones.rightArm.rotation.x -= 0.72 * env;
      bones.rightArm.rotation.z += 0.38 * env;
    }
    if (bones.leftArm) {
      bones.leftArm.rotation.x -= 0.72 * env;
      bones.leftArm.rotation.z -= 0.38 * env;
    }
  } else if (actionType === 'eat_snack') {
    const env = Math.sin(p * Math.PI);
    const chomp = Math.abs(Math.sin(p * Math.PI * 5.0));
    rig.bodyPivot.position.y = chomp * 0.07 * env;
    rig.bodyPivot.rotation.x = (-0.08 + chomp * 0.12) * env;
    if (bones.rightArm) {
      bones.rightArm.rotation.x -= (1.18 + chomp * 0.14) * env;
      bones.rightArm.rotation.z += 0.32 * env;
    }
    if (bones.leftArm) {
      bones.leftArm.rotation.x -= (1.18 + chomp * 0.14) * env;
      bones.leftArm.rotation.z -= 0.32 * env;
    }
  } else if (actionType === 'harpoon_fire') {
    const recoil = Math.sin(p * Math.PI);
    rig.toolCarrier.visible = true;
    rig.toolCarrier.position.z = 0.36 - recoil * 0.14;
    rig.toolCarrier.rotation.x = (isDeepSeaSwimming ? -0.55 : 0.05) - recoil * 0.26;
  } else if (actionType === 'hand_wave') {
    const env = Math.sin(p * Math.PI);
    const wave = Math.sin(p * Math.PI * 3.0);
    rig.bodyPivot.rotation.y = wave * 0.08 * env;
    if (bones.rightArm) {
      bones.rightArm.rotation.x -= 1.35 * env;
      bones.rightArm.rotation.z -= (0.45 + wave * 0.28) * env;
    }
    if (bones.rightForeArm) {
      bones.rightForeArm.rotation.z -= (0.35 + wave * 0.36) * env;
    }
  } else if (actionType === 'pickup_celebrate') {
    if (p < 0.42) {
      const k = Math.sin((p / 0.42) * Math.PI);
      rig.bodyPivot.position.y = -0.18 * k;
      rig.bodyPivot.rotation.x = 0.36 * k;
    } else {
      const k = Math.sin(((p - 0.42) / 0.58) * Math.PI);
      rig.bodyPivot.position.y = 0.12 * k;
      rig.bodyPivot.rotation.x = -0.06 * k;
      if (bones.rightArm) bones.rightArm.rotation.x -= 1.25 * k;
      if (bones.leftArm) bones.leftArm.rotation.x -= 1.25 * k;
    }
  } else if (actionType === 'water_pour') {
    const tilt = Math.sin(p * Math.PI);
    const sweep = Math.sin(p * Math.PI * 2.5) * 0.32;
    rig.bodyPivot.rotation.x = 0.22 * tilt;
    rig.bodyPivot.rotation.y = sweep;
    rig.toolCarrier.position.set(-0.04 + sweep * 0.24, PLAYER_UNIT_HEIGHT * (0.46 + 0.08 * tilt), 0.44);
    rig.toolCarrier.rotation.set(0.82 * tilt + 0.12, sweep * 0.7, 0);
  } else if (actionType === 'seawater_scoop') {
    if (p < 0.55) {
      const k = Math.sin((p / 0.55) * (Math.PI * 0.5));
      rig.bodyPivot.position.y = -0.24 * k;
      rig.bodyPivot.rotation.x = 0.54 * k;
      rig.toolCarrier.position.set(-0.08, PLAYER_UNIT_HEIGHT * (0.40 - 0.24 * k), 0.36 + 0.22 * k);
      rig.toolCarrier.rotation.set(0.95 * k + 0.15, 0, 0);
    } else {
      const k = (p - 0.55) / 0.45;
      rig.bodyPivot.position.y = -0.24 * (1 - k);
      rig.bodyPivot.rotation.x = 0.54 * (1 - k);
      rig.toolCarrier.position.set(-0.08, PLAYER_UNIT_HEIGHT * (0.16 + 0.28 * k), 0.48 - 0.16 * k);
      rig.toolCarrier.rotation.set(1.10 * (1 - k) + 0.12, 0, 0);
    }
  } else if (actionType === 'station_craft' || actionType === 'alchemy_forge') {
    const pulse = Math.sin(p * Math.PI * 6);
    rig.bodyPivot.rotation.x = 0.18 * Math.sin(p * Math.PI);
    rig.bodyPivot.rotation.y = pulse * 0.18;
    rig.toolCarrier.visible = true;
    rig.toolCarrier.position.set(0.08, PLAYER_UNIT_HEIGHT * (0.52 - pulse * 0.16), 0.40);
    rig.toolCarrier.rotation.set(0.55 + pulse * 0.75, -0.1, 0.2);
  } else if (actionType === 'axe_chop') {
    const swing = p < 0.36
      ? -THREE.MathUtils.lerp(0, 1.12, p / 0.36)
      : THREE.MathUtils.lerp(-1.12, 1.30, Math.min(1, (p - 0.36) / 0.32));
    rig.bodyPivot.rotation.y = -swing * 0.52;
    rig.bodyPivot.rotation.x = Math.max(0, swing * 0.28);
    rig.toolCarrier.position.set(0.14 - swing * 0.22, PLAYER_UNIT_HEIGHT * 0.48 - swing * 0.15, 0.38);
    rig.toolCarrier.rotation.set(0.35 + swing * 0.98, -0.20 - swing * 0.45, 0.42);
  } else if (actionType === 'shovel_dig') {
    if (p < 0.46) {
      const k = p / 0.46;
      rig.bodyPivot.position.y = -0.15 * k;
      rig.bodyPivot.rotation.x = 0.38 * k;
      rig.toolCarrier.position.set(0.12, PLAYER_UNIT_HEIGHT * (0.42 - 0.16 * k), 0.36 + 0.18 * k);
      rig.toolCarrier.rotation.set(0.98 * k + 0.35, -0.15, 0.38);
    } else {
      const k = Math.sin(((p - 0.46) / 0.54) * Math.PI);
      rig.bodyPivot.rotation.x = 0.38 - 0.55 * k;
      rig.toolCarrier.position.set(0.12, PLAYER_UNIT_HEIGHT * (0.26 + 0.26 * k), 0.50);
      rig.toolCarrier.rotation.set(1.25 - 1.35 * k, -0.15, 0.38);
    }
  } else if (actionType === 'seed_scatter') {
    const sway = Math.sin(p * Math.PI * 5);
    rig.bodyPivot.rotation.x = 0.24 * Math.sin(p * Math.PI);
    rig.bodyPivot.rotation.y = sway * 0.20;
    rig.toolCarrier.position.set(-0.10 + sway * 0.18, PLAYER_UNIT_HEIGHT * 0.45, 0.36);
  } else if (actionType === 'rod_fish_tension') {
    // 심해 해류 텐션 낚시 중 활처럼 휘어지는 낚싯대 모션!
    const pull = Math.sin(t * 16.0) * 0.08;
    rig.bodyPivot.rotation.x = -0.22 + pull;
    rig.toolCarrier.visible = true;
    rig.toolCarrier.position.set(0.10, PLAYER_UNIT_HEIGHT * 0.48, 0.38);
    rig.toolCarrier.rotation.set(0.72 + pull * 1.4, -0.08, 0.18);
  } else if (actionType === 'rod_fish') {
    if (p < 0.34) {
      const k = p / 0.34;
      rig.toolCarrier.rotation.set(-1.0 * k + 0.3, -0.1, 0.25);
    } else if (p < 0.68) {
      rig.toolCarrier.rotation.set(0.65, -0.1, 0.20);
    } else {
      const yank = Math.sin(((p - 0.68) / 0.32) * Math.PI);
      rig.bodyPivot.rotation.x = -0.25 * yank;
      rig.toolCarrier.rotation.set(0.65 - 1.30 * yank, -0.1, 0.20);
    }
  } else if (actionType === 'pickaxe_mine' || actionType === 'hammer_build') {
    const hit = p < 0.40
      ? -THREE.MathUtils.lerp(0, 1.35, p / 0.40)
      : THREE.MathUtils.lerp(-1.35, 0.98, Math.min(1, (p - 0.40) / 0.28));
    rig.bodyPivot.rotation.x = Math.max(-0.16, hit * 0.34);
    rig.toolCarrier.position.set(0.10, PLAYER_UNIT_HEIGHT * (0.50 - hit * 0.14), 0.38);
    rig.toolCarrier.rotation.set(0.45 + hit * 0.98, -0.12, 0.25);
  } else if (actionType === 'umbrella_spin') {
    // STEP 2: [우산 빙글 돌리기 (T)] — 발광 해파리 투명 우산을 머리 위로 받쳐 들고 3바퀴 빙그르르 회전!
    const env = Math.sin(p * Math.PI);
    rig.toolCarrier.visible = true;
    rig.toolCarrier.position.set(-0.10, PLAYER_UNIT_HEIGHT * (0.62 + 0.07 * env), 0.20);
    rig.toolCarrier.rotation.set(-0.14, 0, 0.06 * Math.sin(p * Math.PI * 4));
    const umbChild = rig.toolCarrier.children[0]?.userData?.umbrellaPivot || rig.toolCarrier.children[0];
    if (umbChild) {
      umbChild.rotation.y = p * Math.PI * 6.0;
    }
    rig.bodyPivot.position.y = Math.abs(Math.sin(p * Math.PI * 2)) * 0.075;
    rig.bodyPivot.rotation.y = Math.sin(p * Math.PI * 2) * 0.18;
    if (bones.rightArm) {
      bones.rightArm.rotation.x = (rig.boneRest.rightArm?.x || 0) - 1.15 * env;
      bones.rightArm.rotation.z = (rig.boneRest.rightArm?.z || 0) - 0.18 * env;
    }
  } else if (actionType === 'play_ocarina') {
    const env = Math.sin(p * Math.PI);
    const sway = Math.sin(p * Math.PI * 4.0) * 0.10;
    rig.toolCarrier.visible = true;
    rig.toolCarrier.position.set(0.0, (rig.headSlice?.faceCenterY || PLAYER_UNIT_HEIGHT * 0.72) - 0.06, 0.25);
    rig.toolCarrier.rotation.set(-0.12, sway, 0);
    rig.bodyPivot.rotation.z = sway * 0.6;
    if (bones.rightArm && bones.leftArm) {
      bones.rightArm.rotation.x -= 1.22 * env;
      bones.leftArm.rotation.x -= 1.22 * env;
    }
  } else if (actionType === 'shake_tambourine') {
    const shake = Math.sin(p * Math.PI * 10.0);
    rig.toolCarrier.visible = true;
    rig.toolCarrier.position.set(-0.20 + shake * 0.08, PLAYER_UNIT_HEIGHT * 0.64 + Math.abs(shake) * 0.06, 0.28);
    rig.toolCarrier.rotation.set(0.15, 0, shake * 0.45);
    rig.bodyPivot.position.y = Math.abs(Math.sin(p * Math.PI * 5.0)) * 0.09;
    rig.bodyPivot.rotation.z = shake * 0.08;
    if (bones.rightArm) {
      bones.rightArm.rotation.x -= 1.32;
      bones.rightArm.rotation.z -= 0.28 + shake * 0.22;
    }
  } else if (actionType === 'hug_plush') {
    const env = Math.sin(p * Math.PI);
    const cuddle = Math.sin(p * Math.PI * 4.0) * 0.08;
    rig.toolCarrier.visible = true;
    rig.toolCarrier.position.set(0.0, PLAYER_UNIT_HEIGHT * (0.50 + 0.04 * env), 0.22);
    rig.toolCarrier.rotation.set(-0.08, cuddle, cuddle * 0.8);
    rig.bodyPivot.rotation.z = cuddle;
    if (bones.head) bones.head.rotation.x += 0.16 * env;
    if (bones.rightArm && bones.leftArm) {
      bones.rightArm.rotation.x -= 0.96 * env;
      bones.leftArm.rotation.x -= 0.96 * env;
    }
  } else if (actionType === 'drink_tea') {
    const env = Math.sin(p * Math.PI);
    rig.toolCarrier.visible = true;
    rig.toolCarrier.position.set(0.0, (rig.headSlice?.faceCenterY || PLAYER_UNIT_HEIGHT * 0.72) - 0.10 * (1 - env) - 0.05, 0.24);
    rig.toolCarrier.rotation.set(-0.38 * env, 0, 0);
    if (bones.head) bones.head.rotation.x -= 0.18 * env;
    if (bones.rightArm) bones.rightArm.rotation.x -= 1.18 * env;
  }
}

// ==================== 오프스크린 리얼 .glb 도구 & 파츠 썸네일 생성기 ====================
const toolIconDataUrls = new Map();
const partThumbDataUrls = new Map();
const generatedPartCats = new Set();
let thumbsGeneratedWithGLB = false;

const TOOL_TO_3D_STUDIO_KEY = {
  hand: 'hand',
  watering: 'watering',
  seed_bag: 'seed_bag',
  shovel: 'shovel',
  axe: 'axe',
  pickaxe: 'pickaxe',
  rod: 'rod',
  hammer: 'hammer',
  harpoon: 'harpoon',
  bubble_net: 'bubble_net',
  bug_net: 'bubble_net',
  beach_tongs: 'shell',
  surfboard: 'surfboard'
};

const DRESSUP_CAT_3D_KEY = {
  dress: 'mannequin',
  hair: 'flower',
  face_acc: 'deepsea',
  hand_prop: 'umbrella',
  face: 'star_berry',
  top: 'wardrobe',
  bottom: 'bag',
  socks: 'shell',
  shoes: 'bag',
  acc: 'music'
};

export function ensure3DThumbnailsGenerated(force = false) {
  bakeAllGLBUIIcons(force);
  const allToolIds = [
    ...RADIAL_TOOLS.map((t) => t.id),
    'hand', 'seed_bag', 'hammer', 'harpoon', 'bubble_net', 'bug_net', 'beach_tongs', 'surfboard',
    'jellyfish_umbrella', 'pearl_ocarina', 'clam_tambourine', 'baby_otter_plush'
  ];
  for (const tid of allToolIds) {
    const sk = TOOL_TO_3D_STUDIO_KEY[tid] || TOOL_GLB_KEY_MAP[tid] || tid;
    const url = getBaked3DIconUrl(sk);
    if (url) toolIconDataUrls.set(tid, url);
  }
  return { toolIconDataUrls, partThumbDataUrls };
}

function ensureCategoryPartThumbs(catId) {
  if (!catId) return;
  const list = DRESSUP_PARTS[catId] || [];
  const glbReadyNow = isGLBReady('hat_flower') || isGLBReady('ui_adventurer_backpack');
  if (generatedPartCats.has(catId) && !glbReadyNow) return;
  if (glbReadyNow) generatedPartCats.add(catId);

  for (const part of list) {
    const gKey = part.glbKey || COSMETIC_GLB_KEY_MAP[part.id] || TOOL_GLB_KEY_MAP[part.id] || DRESSUP_CAT_3D_KEY[catId] || 'wardrobe';
    const url = getBaked3DIconUrl(gKey);
    if (url) {
      partThumbDataUrls.set(`${catId}:${part.id}`, url);
    }
  }
}

export function getTool3DThumb(toolId) {
  const sk = TOOL_TO_3D_STUDIO_KEY[toolId] || toolId;
  const url = getBaked3DIconUrl(sk);
  if (url) toolIconDataUrls.set(toolId, url);
  return url || toolIconDataUrls.get(toolId) || '';
}

export function getPart3DThumb(catId, partId) {
  ensureCategoryPartThumbs(catId);
  return partThumbDataUrls.get(`${catId}:${partId}`) || getBaked3DIconUrl(DRESSUP_CAT_3D_KEY[catId] || 'wardrobe');
}
