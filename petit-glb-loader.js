// 아쿠아리아 (AQUARIA : 산호 세계수의 숨결) — 48종 Meshy 리얼 3D GLB 통합 로더 · Head-Slice 1:1 산소마스크 실측 · WebGLRenderTarget 실시간 3D 카드 프리뷰 엔진
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export const PLAYER_UNIT_HEIGHT = 1.8;

export const GLB_ASSET_SPECS = {
  // 기존 호환 코어 에셋
  player: {
    url: './assets/models/player.glb',
    runClipUrl: './assets/models/player_run.glb',
    goldenRatio: 1.0,
    fitMode: 'height',
    anchorBottom: true
  },
  player_tpose: {
    url: './assets/models/player_tpose.glb',
    goldenRatio: 1.0,
    fitMode: 'height',
    anchorBottom: true
  },
  coco: {
    url: './assets/models/coco.glb',
    goldenRatio: 0.92,
    fitMode: 'height',
    anchorBottom: true
  },
  house: {
    url: './assets/models/house.glb',
    goldenRatio: 4.5,
    fitMode: 'height',
    anchorBottom: true
  },
  tree: {
    url: './assets/models/tree.glb',
    goldenRatio: 3.8,
    fitMode: 'height',
    anchorBottom: true
  },
  world_tree: {
    url: './assets/models/world_tree.glb',
    goldenRatio: 5.2,
    fitMode: 'height',
    anchorBottom: true
  },
  shipping_box: {
    url: './assets/models/shipping_box.glb',
    goldenRatio: 0.9,
    fitMode: 'height',
    anchorBottom: true
  },
  crop: {
    url: './assets/models/crop.glb',
    goldenRatio: 0.52,
    fitMode: 'height',
    anchorBottom: true
  },
  fish: {
    url: './assets/models/fish.glb',
    goldenRatio: 0.45,
    fitMode: 'maxDim',
    anchorBottom: false
  },

  // ==================== STEP 2.1: 산소마스크 2종 & 전설 유니크 장비/조형물 4종 ====================
  gear_oxygen_mask_mk1: {
    url: './assets/models/unique/gear_oxygen_mask_mk1.glb',
    goldenRatio: 0.22,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  gear_abyss_helmet_mk2: {
    url: './assets/models/unique/gear_abyss_helmet_mk2.glb',
    goldenRatio: 0.30,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  item_sun_amber: {
    url: './assets/models/unique/item_sun_amber.glb',
    goldenRatio: 0.55,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  item_abyss_core: {
    url: './assets/models/unique/item_abyss_core.glb',
    goldenRatio: 0.58,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  unique_solar_fountain: {
    url: './assets/models/unique/unique_solar_fountain.glb',
    goldenRatio: 1.95,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  unique_abyss_throne: {
    url: './assets/models/unique/unique_abyss_throne.glb',
    goldenRatio: 1.85,
    fitMode: 'height',
    anchorBottom: true
  },

  // ==================== STEP 2.2: 남자 / 여자 주인공 3D 캐릭터 ====================
  player_male: {
    url: './assets/models/characters/player_male.glb',
    walkClipUrl: './assets/models/characters/player_male_walk.glb',
    runClipUrl: './assets/models/characters/player_male_run.glb',
    goldenRatio: 1.0,
    fitMode: 'height',
    anchorBottom: true
  },
  player_female: {
    url: './assets/models/characters/player_female.glb',
    walkClipUrl: './assets/models/characters/player_female_walk.glb',
    runClipUrl: './assets/models/characters/player_female_run.glb',
    goldenRatio: 1.0,
    fitMode: 'height',
    anchorBottom: true
  },

  // ==================== STEP 2.3: 심해 전용 3D NPC 4종 ====================
  npc_coco_angler: {
    url: './assets/models/npcs/npc_coco_angler.glb',
    goldenRatio: 0.94,
    fitMode: 'height',
    anchorBottom: true
  },
  npc_popo_otter: {
    url: './assets/models/npcs/npc_popo_otter.glb',
    goldenRatio: 0.96,
    fitMode: 'height',
    anchorBottom: true
  },
  npc_toto_turtle: {
    url: './assets/models/npcs/npc_toto_turtle.glb',
    goldenRatio: 0.84,
    fitMode: 'height',
    anchorBottom: true
  },
  npc_lulu_octo: {
    url: './assets/models/npcs/npc_lulu_octo.glb',
    goldenRatio: 0.80,
    fitMode: 'height',
    anchorBottom: true
  },

  // ==================== STEP 2.4: 심해 건축물 · 생태계 · 수중 코스튬 ====================
  coral_world_tree: {
    url: './assets/models/buildings/coral_world_tree.glb',
    goldenRatio: 5.5,
    fitMode: 'height',
    anchorBottom: true
  },
  shell_house: {
    url: './assets/models/buildings/shell_house.glb',
    goldenRatio: 4.5,
    fitMode: 'height',
    anchorBottom: true
  },
  sea_shop: {
    url: './assets/models/buildings/sea_shop.glb',
    goldenRatio: 3.9,
    fitMode: 'height',
    anchorBottom: true
  },
  pearl_purifier: {
    url: './assets/models/buildings/pearl_purifier.glb',
    goldenRatio: 1.4,
    fitMode: 'height',
    anchorBottom: true
  },
  kelp_tree: {
    url: './assets/models/nature/kelp_tree.glb',
    goldenRatio: 3.7,
    fitMode: 'height',
    anchorBottom: true
  },
  fruit_abyss_swirl: {
    url: './assets/models/nature/fruit_abyss_swirl.glb',
    goldenRatio: 0.32,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  fruit_solar_devil: {
    url: './assets/models/nature/fruit_solar_devil.glb',
    goldenRatio: 0.34,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  item_coral_branch: {
    url: './assets/models/nature/item_coral_branch.glb',
    goldenRatio: 0.42,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  item_sea_flower: {
    url: './assets/models/nature/item_sea_flower.glb',
    goldenRatio: 0.44,
    fitMode: 'height',
    anchorBottom: true
  },
  hat_jellyfish: {
    url: './assets/models/cosmetics/hat_jellyfish.glb',
    goldenRatio: 0.36,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  hat_sprout_coral: {
    url: './assets/models/cosmetics/hat_sprout_coral.glb',
    goldenRatio: 0.32,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  cape_manta_starlight: {
    url: './assets/models/cosmetics/cape_manta_starlight.glb',
    goldenRatio: 0.62,
    fitMode: 'height',
    anchorBottom: false
  },

  // 기존 리얼 3D 도구 7종 & 코디 4종 & 설비 3종
  tool_watering_can: {
    url: './assets/models/tools/tool_watering_can.glb',
    goldenRatio: 0.46,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  tool_axe: {
    url: './assets/models/tools/tool_axe.glb',
    goldenRatio: 0.86,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  tool_shovel: {
    url: './assets/models/tools/tool_shovel.glb',
    goldenRatio: 0.90,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  tool_rod: {
    url: './assets/models/tools/tool_rod.glb',
    goldenRatio: 1.08,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  tool_pickaxe: {
    url: './assets/models/tools/tool_pickaxe.glb',
    goldenRatio: 0.88,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  tool_hammer: {
    url: './assets/models/tools/tool_hammer.glb',
    goldenRatio: 0.82,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  tool_seed_bag: {
    url: './assets/models/tools/tool_seed_bag.glb',
    goldenRatio: 0.38,
    fitMode: 'maxDim',
    anchorBottom: false
  },
  hat_straw: {
    url: './assets/models/cosmetics/hat_straw.glb',
    goldenRatio: 0.36,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  hat_beret: {
    url: './assets/models/cosmetics/hat_beret.glb',
    goldenRatio: 0.28,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  hat_flower: {
    url: './assets/models/cosmetics/hat_flower.glb',
    goldenRatio: 0.31,
    fitMode: 'maxDim',
    anchorBottom: true
  },
  bag_backpack: {
    url: './assets/models/cosmetics/bag_backpack.glb',
    goldenRatio: 0.36,
    fitMode: 'height',
    anchorBottom: false
  },
  station_purifier: {
    url: './assets/models/stations/station_purifier.glb',
    goldenRatio: 1.35,
    fitMode: 'height',
    anchorBottom: true
  },
  station_compost: {
    url: './assets/models/stations/station_compost.glb',
    goldenRatio: 1.25,
    fitMode: 'height',
    anchorBottom: true
  },
  station_workbench: {
    url: './assets/models/stations/station_workbench.glb',
    goldenRatio: 1.25,
    fitMode: 'height',
    anchorBottom: true
  }
};

const gltfLoader = new GLTFLoader();
const glbRegistry = new Map();
let preloadPromise = null;

export function applyVolumetricGradientAO(mat, opts = {}) {
  if (!mat || mat.userData?.hasVolAO) return mat;
  const minY = opts.minY ?? 0.0;
  const maxY = Math.max(minY + 0.25, opts.maxY ?? 3.0);
  const shadowColor = new THREE.Color(opts.shadowHex || '#133C42');
  const topTint = new THREE.Color(opts.topHex || '#F2FDFF');
  const sssColor = new THREE.Color(opts.sssHex || '#FFCFB8');
  const aoStrength = opts.aoStrength ?? 0.38;
  const topBoost = opts.topBoost ?? 0.16;
  const sssBoost = opts.sssBoost ?? 0.0;

  mat.userData = {
    ...(mat.userData || {}),
    hasVolAO: true,
    aoUniforms: {
      uAoMinY: { value: minY },
      uAoMaxY: { value: maxY },
      uAoShadowCol: { value: shadowColor },
      uAoTopCol: { value: topTint },
      uSssCol: { value: sssColor },
      uAoStrength: { value: aoStrength },
      uAoTopBoost: { value: topBoost },
      uSssBoost: { value: sssBoost },
      uTintColA: { value: new THREE.Color(0xffffff) },
      uTintColB: { value: new THREE.Color(0xffffff) },
      uTintMix: { value: 0.0 },
      uFoliageOnly: { value: 0.0 },
      uRimCol: { value: new THREE.Color('#72EFDD') },
      uRimStrength: { value: 0.0 },
      uUseRegionalDye: { value: 0.0 },
      uObjMinY: { value: opts.objMinY ?? 0.0 },
      uObjMaxY: { value: opts.objMaxY ?? 1.8 },
      uHairColA: { value: new THREE.Color('#C8E7F5') },
      uHairColB: { value: new THREE.Color('#48CAE4') },
      uHairMix: { value: 0.0 },
      uTopColA: { value: new THREE.Color('#1D3557') },
      uTopColB: { value: new THREE.Color('#F4D35E') },
      uTopMix: { value: 0.0 },
      uBottomColA: { value: new THREE.Color('#1D3557') },
      uBottomColB: { value: new THREE.Color('#90E0EF') },
      uBottomMix: { value: 0.0 },
      uShoeColA: { value: new THREE.Color('#0096C7') },
      uShoeColB: { value: new THREE.Color('#FFFFFF') },
      uShoeMix: { value: 0.0 }
    }
  };

  mat.onBeforeCompile = (shader) => {
    const u = mat.userData.aoUniforms;
    Object.assign(shader.uniforms, u);

    shader.vertexShader = `varying float vWorldY;\nvarying float vRestY;\nvarying vec3 vWorldNormalAO;\nvarying vec3 vViewDirAO;\n` + shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
       vec4 aoWp = vec4( transformed, 1.0 );
       #ifdef USE_INSTANCING
         aoWp = instanceMatrix * aoWp;
       #endif
       aoWp = modelMatrix * aoWp;
       vWorldY = aoWp.y;
       vRestY = position.y;
       vWorldNormalAO = normalize( mat3( modelMatrix ) * objectNormal );
       vViewDirAO = normalize( cameraPosition - aoWp.xyz );`
    );

    shader.fragmentShader = `
      uniform float uAoMinY;
      uniform float uAoMaxY;
      uniform vec3 uAoShadowCol;
      uniform vec3 uAoTopCol;
      uniform vec3 uSssCol;
      uniform float uAoStrength;
      uniform float uAoTopBoost;
      uniform float uSssBoost;
      uniform vec3 uTintColA;
      uniform vec3 uTintColB;
      uniform float uTintMix;
      uniform vec3 uRimCol;
      uniform float uRimStrength;
      uniform float uFoliageOnly;
      uniform float uUseRegionalDye;
      uniform float uObjMinY;
      uniform float uObjMaxY;
      uniform vec3 uHairColA;
      uniform vec3 uHairColB;
      uniform float uHairMix;
      uniform vec3 uTopColA;
      uniform vec3 uTopColB;
      uniform float uTopMix;
      uniform vec3 uBottomColA;
      uniform vec3 uBottomColB;
      uniform float uBottomMix;
      uniform vec3 uShoeColA;
      uniform vec3 uShoeColB;
      uniform float uShoeMix;
      varying float vWorldY;
      varying float vRestY;
      varying vec3 vWorldNormalAO;
      varying vec3 vViewDirAO;
    \n` + shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `float hNorm = clamp((vWorldY - uAoMinY) / max(0.20, uAoMaxY - uAoMinY), 0.0, 1.0);
       float upFacing = clamp(vWorldNormalAO.y * 0.5 + 0.5, 0.0, 1.0);

       if (uTintMix > 0.001) {
         float maskFol = uFoliageOnly > 0.5 ? smoothstep(0.26, 0.44, hNorm) : 1.0;
         vec3 gradTint = mix(uTintColB, uTintColA, clamp((hNorm - 0.25) / 0.75, 0.0, 1.0));
         float lum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
         vec3 vividCol = mix(gradTint * (0.55 + lum * 0.85), gl_FragColor.rgb * gradTint * 1.35, 0.38);
         gl_FragColor.rgb = mix(gl_FragColor.rgb, vividCol, uTintMix * maskFol);
       }

       if (uUseRegionalDye > 0.5) {
         float rY = clamp((vRestY - uObjMinY) / max(0.05, uObjMaxY - uObjMinY), 0.0, 1.0);
         float cMax = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
         float cMin = min(gl_FragColor.r, min(gl_FragColor.g, gl_FragColor.b));
         float sat = (cMax - cMin) / max(0.001, cMax);
         float isWarmSkin = (gl_FragColor.r >= gl_FragColor.g * 0.98 && gl_FragColor.g >= gl_FragColor.b * 0.96 && cMax > 0.52 && sat < 0.28) ? 1.0 : 0.0;
         float clothMask = 1.0 - isWarmSkin * 0.96;
         float lumC = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));

         if (rY < 0.20 && uShoeMix > 0.01) {
           float tS = clamp(rY / 0.20, 0.0, 1.0);
           vec3 dCol = mix(uShoeColB, uShoeColA, tS) * (0.48 + lumC * 0.82);
           gl_FragColor.rgb = mix(gl_FragColor.rgb, dCol, uShoeMix * clothMask);
         } else if (rY >= 0.34 && rY < 0.49 && uBottomMix > 0.01) {
           float tB = clamp((rY - 0.34) / 0.15, 0.0, 1.0);
           vec3 dCol = mix(uBottomColB, uBottomColA, tB) * (0.48 + lumC * 0.82);
           gl_FragColor.rgb = mix(gl_FragColor.rgb, dCol, uBottomMix * clothMask);
         } else if (rY >= 0.49 && rY < 0.75 && uTopMix > 0.01) {
           float tT = clamp((rY - 0.49) / 0.26, 0.0, 1.0);
           vec3 dCol = mix(uTopColB, uTopColA, tT) * (0.48 + lumC * 0.82);
           gl_FragColor.rgb = mix(gl_FragColor.rgb, dCol, uTopMix * clothMask);
         } else if (rY >= 0.77 && uHairMix > 0.01) {
           float tH = clamp((rY - 0.77) / 0.23, 0.0, 1.0);
           vec3 dCol = mix(uHairColB, uHairColA, tH) * (0.50 + lumC * 0.80);
           gl_FragColor.rgb = mix(gl_FragColor.rgb, dCol, uHairMix * clothMask);
         }
       }

       float creviceAO = smoothstep(0.0, 0.52, hNorm) * mix(0.55, 1.0, upFacing);
       gl_FragColor.rgb = mix(gl_FragColor.rgb * uAoShadowCol * 1.45, gl_FragColor.rgb, mix(1.0 - uAoStrength, 1.0, creviceAO));
       float crownSun = smoothstep(0.56, 1.0, hNorm) * smoothstep(0.45, 0.96, upFacing);
       gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * uAoTopCol * 1.15, crownSun * uAoTopBoost);

       if (uRimStrength > 0.001) {
         float fresBase = max(0.0, 1.0 - clamp(abs(dot(normalize(vWorldNormalAO), normalize(vViewDirAO))), 0.0, 1.0));
         float fres = fresBase * fresBase;
         float rimMask = uFoliageOnly > 0.5 ? smoothstep(0.28, 0.50, hNorm) : 1.0;
         gl_FragColor.rgb += uRimCol * fres * uRimStrength * rimMask;
       }

       if (uSssBoost > 0.001) {
         float wrapSide = 1.0 - abs(vWorldNormalAO.y);
         gl_FragColor.rgb += uSssCol * wrapSide * uSssBoost;
       }
       #include <dithering_fragment>`
    );
  };

  mat.customProgramCacheKey = () => 'aquaria_pbr_regional_rim_v16';
  mat.needsUpdate = true;
  return mat;
}

function computeRestPositionBoundsY(rootObj) {
  let minY = Infinity;
  let maxY = -Infinity;
  rootObj.traverse((n) => {
    if (n.isMesh && n.geometry?.attributes?.position) {
      n.geometry.computeBoundingBox();
      if (n.geometry.boundingBox) {
        minY = Math.min(minY, n.geometry.boundingBox.min.y);
        maxY = Math.max(maxY, n.geometry.boundingBox.max.y);
      }
    }
  });
  if (!Number.isFinite(minY) || !Number.isFinite(maxY)) return { minY: 0, maxY: 1.8 };
  return { minY, maxY };
}

// ==================== STEP 6.1: 남/여 주인공 얼굴 슬라이스(normY: 0.68 ~ 0.78, z > 0) 및 머리 폭 실측(Head-Slice BBox) ====================
export function measureCharacterHeadSlice(wrapperGroup) {
  wrapperGroup.updateMatrixWorld(true);
  const fullBox = new THREE.Box3().setFromObject(wrapperGroup);
  if (fullBox.isEmpty()) {
    return {
      headTopY: PLAYER_UNIT_HEIGHT,
      faceCenterY: PLAYER_UNIT_HEIGHT * 0.735,
      faceFrontZ: 0.145,
      headWidth: 0.34,
      backTorsoZ: -0.135,
      shoulderY: PLAYER_UNIT_HEIGHT * 0.67
    };
  }
  const totalH = Math.max(0.4, fullBox.max.y - fullBox.min.y);
  const yLow = fullBox.min.y + totalH * 0.68;
  const yHigh = fullBox.min.y + totalH * 0.78;
  const yBackLow = fullBox.min.y + totalH * 0.48;
  const yBackHigh = fullBox.min.y + totalH * 0.68;

  let minFaceX = Infinity;
  let maxFaceX = -Infinity;
  let maxFrontZ = -Infinity;
  let minBackZ = Infinity;
  const v = new THREE.Vector3();

  wrapperGroup.traverse((n) => {
    if (!n.isMesh || !n.geometry?.attributes?.position) return;
    const pos = n.geometry.attributes.position;
    const step = Math.max(1, Math.floor(pos.count / 900));
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(n.matrixWorld);
      if (v.y >= yLow && v.y <= yHigh) {
        minFaceX = Math.min(minFaceX, v.x);
        maxFaceX = Math.max(maxFaceX, v.x);
        if (v.z > 0 && Math.abs(v.x) < 0.24) {
          maxFrontZ = Math.max(maxFrontZ, v.z);
        }
      }
      if (v.y >= yBackLow && v.y <= yBackHigh && Math.abs(v.x) < 0.22) {
        minBackZ = Math.min(minBackZ, v.z);
      }
    }
  });

  const headWidth = Number.isFinite(maxFaceX - minFaceX)
    ? THREE.MathUtils.clamp(maxFaceX - minFaceX, 0.22, 0.46)
    : 0.32;
  const faceFrontZ = Number.isFinite(maxFrontZ)
    ? THREE.MathUtils.clamp(maxFrontZ, 0.08, 0.24)
    : 0.14;
  const backTorsoZ = Number.isFinite(minBackZ)
    ? THREE.MathUtils.clamp(minBackZ, -0.24, -0.07)
    : -0.13;

  return {
    headTopY: fullBox.max.y,
    faceCenterY: fullBox.min.y + totalH * 0.735,
    faceFrontZ,
    headWidth,
    backTorsoZ,
    shoulderY: fullBox.min.y + totalH * 0.665
  };
}

function tuneGLBMaterials(rootObj, assetKey = '') {
  const isFoliage = ['tree', 'kelp_tree', 'world_tree', 'coral_world_tree', 'crop', 'item_sea_flower'].includes(assetKey);
  const isCharacter = ['player', 'player_tpose', 'player_male', 'player_female', 'coco', 'npc_coco_angler', 'npc_popo_otter', 'npc_toto_turtle', 'npc_lulu_octo'].includes(assetKey);
  const maxY = (assetKey === 'world_tree' || assetKey === 'coral_world_tree') ? 9.5
    : (assetKey === 'house' || assetKey === 'shell_house' || assetKey === 'sea_shop') ? 7.8
      : (assetKey === 'tree' || assetKey === 'kelp_tree') ? 6.6
        : isCharacter ? 1.8
          : 1.8;

  const restBounds = isCharacter ? computeRestPositionBoundsY(rootObj) : { minY: 0, maxY: 1.8 };

  rootObj.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
    node.frustumCulled = false;

    const rawMats = Array.isArray(node.material) ? node.material : [node.material];
    const clonedMats = rawMats.map((origMat) => {
      if (!origMat) return origMat;
      const mat = origMat.clone();
      if (mat.map) {
        mat.map.colorSpace = THREE.SRGBColorSpace;
        mat.map.anisotropy = 4;
        mat.map.needsUpdate = true;
      }
      if (mat.emissiveMap) {
        mat.emissiveMap.colorSpace = THREE.SRGBColorSpace;
      }
      if (typeof mat.metalness === 'number') {
        mat.metalness = Math.min(mat.metalness, 0.18);
      }
      if (typeof mat.roughness === 'number') {
        const targetRough = isFoliage ? 0.70 : isCharacter ? 0.64 : 0.66;
        mat.roughness = THREE.MathUtils.clamp(Math.max(mat.roughness || targetRough, 0.56), 0.56, 0.80);
      }
      if ('envMapIntensity' in mat) {
        mat.envMapIntensity = 1.12;
      }

      applyVolumetricGradientAO(mat, {
        minY: 0.0,
        maxY,
        objMinY: restBounds.minY,
        objMaxY: restBounds.maxY,
        shadowHex: isFoliage ? '#103D42' : isCharacter ? '#2E2B3F' : '#183644',
        topHex: isFoliage ? '#A8F9FF' : '#FFFDF5',
        sssHex: '#FFCFB8',
        aoStrength: isFoliage ? 0.44 : isCharacter ? 0.22 : 0.32,
        topBoost: isFoliage ? 0.24 : 0.14,
        sssBoost: isCharacter ? 0.055 : 0.0
      });
      return mat;
    });
    node.material = Array.isArray(node.material) ? clonedMats : clonedMats[0];
  });
}

export function normalizeObjectToGoldenRatio(modelScene, goldenRatio = 1.0, fitMode = 'height', anchorBottom = true) {
  const wrapper = new THREE.Group();
  wrapper.add(modelScene);

  modelScene.position.set(0, 0, 0);
  modelScene.rotation.set(0, 0, 0);
  modelScene.scale.set(1, 1, 1);
  wrapper.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(modelScene);
  if (rawBox.isEmpty()) {
    return { wrapper, height: PLAYER_UNIT_HEIGHT * goldenRatio, size: new THREE.Vector3(1, 1, 1) };
  }

  const rawSize = rawBox.getSize(new THREE.Vector3());
  const targetSize = PLAYER_UNIT_HEIGHT * goldenRatio;
  const refExtent = fitMode === 'maxDim'
    ? Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001)
    : Math.max(rawSize.y, 0.001);

  const scaleFactor = targetSize / refExtent;
  modelScene.scale.setScalar(scaleFactor);
  wrapper.updateMatrixWorld(true);

  const normBox = new THREE.Box3().setFromObject(modelScene);
  const normCenter = normBox.getCenter(new THREE.Vector3());
  const normSize = normBox.getSize(new THREE.Vector3());

  modelScene.position.x -= normCenter.x;
  modelScene.position.z -= normCenter.z;
  if (anchorBottom) {
    modelScene.position.y -= normBox.min.y;
  } else {
    modelScene.position.y -= normCenter.y;
  }
  wrapper.updateMatrixWorld(true);

  const finalBox = new THREE.Box3().setFromObject(wrapper);
  return { wrapper, height: normSize.y, size: normSize, bounds: finalBox };
}

export function findRigBones(rootObj) {
  const bones = {
    hips: null,
    spine: null,
    head: null,
    rightArm: null,
    leftArm: null,
    rightForeArm: null,
    leftForeArm: null,
    rightHand: null,
    leftHand: null
  };
  rootObj.traverse((n) => {
    if (!n.isBone) return;
    const nm = (n.name || '').toLowerCase();
    if (!bones.hips && /hips|pelvis|root/i.test(nm)) bones.hips = n;
    if (!bones.spine && /spine02|spine2|chest|upperchest|spine1|spine/i.test(nm)) bones.spine = n;
    if (!bones.head && /^head$|mixamorig.*head$/i.test(nm)) bones.head = n;
    if (!bones.rightHand && /righthand|hand_r|hand\.r|r_hand/i.test(nm)) bones.rightHand = n;
    if (!bones.leftHand && /lefthand|hand_l|hand\.l|l_hand/i.test(nm)) bones.leftHand = n;
    if (!bones.rightForeArm && /rightforearm|forearm_r|lowerarm_r/i.test(nm)) bones.rightForeArm = n;
    if (!bones.leftForeArm && /leftforearm|forearm_l|lowerarm_l/i.test(nm)) bones.leftForeArm = n;
    if (!bones.rightArm && (/rightarm|upperarm_r|arm_r/i.test(nm) && !/fore/i.test(nm))) bones.rightArm = n;
    if (!bones.leftArm && (/leftarm|upperarm_l|arm_l/i.test(nm) && !/fore/i.test(nm))) bones.leftArm = n;
  });
  return bones;
}

function loadSingleGLTF(url) {
  return new Promise((resolve, reject) => {
    gltfLoader.load(url, (gltf) => resolve(gltf), undefined, (err) => reject(err));
  });
}

export function preloadPetitGLBModels(onLoadedCallback = null, forceReload = false) {
  if (preloadPromise && !forceReload) return preloadPromise;

  const cacheBust = `?v=${Date.now()}`;
  const entries = Object.entries(GLB_ASSET_SPECS);

  preloadPromise = (async () => {
    const results = [];
    let cursor = 0;
    const CONC = 6;
    async function worker() {
      while (cursor < entries.length) {
        const [key, spec] = entries[cursor++];
        try {
          const gltf = await loadSingleGLTF(spec.url + cacheBust);
          const extraClips = [];
          if (spec.walkClipUrl) {
            try {
              const walkGltf = await loadSingleGLTF(spec.walkClipUrl + cacheBust);
              if (walkGltf?.animations?.length) {
                walkGltf.animations.forEach((clip, idx) => {
                  const c = clip.clone();
                  c.name = `walk_${idx}_${c.name || 'clip'}`;
                  extraClips.push(c);
                });
              }
            } catch (_) {}
          }
          if (spec.runClipUrl) {
            try {
              const runGltf = await loadSingleGLTF(spec.runClipUrl + cacheBust);
              if (runGltf?.animations?.length) {
                runGltf.animations.forEach((clip, idx) => {
                  const c = clip.clone();
                  c.name = `run_${idx}_${c.name || 'clip'}`;
                  extraClips.push(c);
                });
              }
            } catch (_) {}
          }
          glbRegistry.set(key, {
            key,
            spec,
            gltf,
            animations: [...(gltf.animations || []), ...extraClips]
          });
          results.push({ key, loaded: true, clipCount: (gltf.animations?.length || 0) + extraClips.length });
        } catch (err) {
          results.push({ key, loaded: false, error: err?.message || String(err) });
        }
      }
    }
    await Promise.all(Array.from({ length: CONC }, () => worker()));
    if (typeof onLoadedCallback === 'function') {
      onLoadedCallback(results);
    }
    return results;
  })();

  return preloadPromise;
}

export function isGLBReady(key) {
  return glbRegistry.has(key);
}

export function getLoadedGLBStatus() {
  const status = {};
  for (const key of Object.keys(GLB_ASSET_SPECS)) {
    const item = glbRegistry.get(key);
    status[key] = item ? { loaded: true, animations: item.animations.length } : { loaded: false, animations: 0 };
  }
  return status;
}

export function instantiateGLB(key, customRatioMultiplier = 1.0) {
  const record = glbRegistry.get(key);
  if (!record || !record.gltf?.scene) return null;

  let clonedScene;
  let hasSkinnedMesh = false;
  record.gltf.scene.traverse((n) => {
    if (n.isSkinnedMesh) hasSkinnedMesh = true;
  });

  if (hasSkinnedMesh) {
    clonedScene = SkeletonUtils.clone(record.gltf.scene);
  } else {
    clonedScene = record.gltf.scene.clone(true);
  }

  tuneGLBMaterials(clonedScene, key);
  const effectiveRatio = record.spec.goldenRatio * customRatioMultiplier;
  const { wrapper, height, size, bounds } = normalizeObjectToGoldenRatio(
    clonedScene,
    effectiveRatio,
    record.spec.fitMode,
    record.spec.anchorBottom
  );

  const rigBones = hasSkinnedMesh ? findRigBones(clonedScene) : null;
  let mixer = null;
  let walkAction = null;
  let runAction = null;

  if (record.animations.length > 0) {
    mixer = new THREE.AnimationMixer(clonedScene);
    const walkClip = record.animations.find((c) => /walk/i.test(c.name)) || record.animations[0];
    const runClip = record.animations.find((c) => /run/i.test(c.name)) || null;
    if (walkClip) {
      walkAction = mixer.clipAction(walkClip);
      walkAction.play();
      walkAction.setEffectiveWeight(1.0);
      walkAction.setEffectiveTimeScale(0.0);
    }
    if (runClip && runClip !== walkClip) {
      runAction = mixer.clipAction(runClip);
      runAction.play();
      runAction.setEffectiveWeight(0.0);
      runAction.setEffectiveTimeScale(1.15);
    }
    mixer.setTime(0.22);
    clonedScene.updateMatrixWorld(true);
  }

  return {
    wrapper,
    rawClone: clonedScene,
    height,
    size,
    bounds,
    hasSkinnedMesh,
    rigBones,
    handBone: rigBones?.rightHand || null,
    mixer,
    walkAction,
    runAction,
    animations: record.animations
  };
}

// ==================== STEP 2 & STEP 3.2: WebGLRenderTarget 기반 초대형 160px × 190px 실시간 3D .glb 카드 프리뷰 엔진 ====================
let sharedRendererRef = null;
let cardRenderTarget = null;
let cardScene = null;
let cardCamera = null;
let cardSubjectHolder = null;
let cardScratchCanvas = null;
let cardScratchCtx = null;
let cardPixelBuf = null;
const cardFramesCache = new Map(); // glbKey -> ImageBitmap / Canvas[] (12 turntable angles)

export function attachSharedRendererFor3DCards(mainRenderer) {
  sharedRendererRef = mainRenderer;
}

function ensureCardRenderTargetRig() {
  if (!sharedRendererRef) return false;
  if (!cardRenderTarget) {
    const W = 160;
    const H = 190;
    cardRenderTarget = new THREE.WebGLRenderTarget(W, H, {
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: true
    });
    cardPixelBuf = new Uint8Array(W * H * 4);
    cardScratchCanvas = document.createElement('canvas');
    cardScratchCanvas.width = W;
    cardScratchCanvas.height = H;
    cardScratchCtx = cardScratchCanvas.getContext('2d');

    cardScene = new THREE.Scene();
    cardScene.add(new THREE.AmbientLight(0xFFFFFF, 0.85));
    const kl = new THREE.DirectionalLight(0xFFFDF2, 2.35);
    kl.position.set(2.8, 4.2, 4.0);
    cardScene.add(kl);
    const rim = new THREE.DirectionalLight(0x72EFDD, 1.15);
    rim.position.set(-2.6, 2.2, -3.0);
    cardScene.add(rim);
    cardScene.add(new THREE.HemisphereLight(0xD8F8FF, 0x2B597A, 0.85));

    const pod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.50, 0.05, 32),
      new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.40, metalness: 0.12 })
    );
    pod.position.y = -0.52;
    cardScene.add(pod);

    cardSubjectHolder = new THREE.Group();
    cardScene.add(cardSubjectHolder);

    cardCamera = new THREE.PerspectiveCamera(34, W / H, 0.05, 30);
    cardCamera.position.set(0, 0.16, 2.35);
    cardCamera.lookAt(0, -0.04, 0);
  }
  return true;
}

export function bakeGLBTurntableFrames(glbKey, tintHex = null) {
  const cacheKey = tintHex ? `${glbKey}:${tintHex}` : glbKey;
  if (cardFramesCache.has(cacheKey)) return cardFramesCache.get(cacheKey);
  if (!isGLBReady(glbKey) || !ensureCardRenderTargetRig()) return null;

  const inst = instantiateGLB(glbKey, 1.0);
  if (!inst) return null;

  if (tintHex) {
    inst.rawClone.traverse((n) => {
      if (!n.isMesh) return;
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      mats.forEach((m) => {
        if (m?.userData?.aoUniforms) {
          m.userData.aoUniforms.uTintColA.value.set(tintHex);
          m.userData.aoUniforms.uTintColB.value.set('#FFFFFF');
          m.userData.aoUniforms.uTintMix.value = 0.42;
        }
      });
    });
  }

  while (cardSubjectHolder.children.length) {
    cardSubjectHolder.remove(cardSubjectHolder.children[0]);
  }

  const box = new THREE.Box3().setFromObject(inst.wrapper);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 0.25);
  inst.wrapper.position.sub(center);
  const normWrap = new THREE.Group();
  normWrap.add(inst.wrapper);
  normWrap.scale.setScalar(1.06 / maxDim);
  cardSubjectHolder.add(normWrap);

  const W = 160;
  const H = 190;
  const prevTarget = sharedRendererRef.getRenderTarget();
  const prevClearAlpha = sharedRendererRef.getClearAlpha();
  const prevClearCol = sharedRendererRef.getClearColor(new THREE.Color());
  const prevViewport = sharedRendererRef.getViewport(new THREE.Vector4());

  const frames = [];
  const ANGLE_COUNT = 12;
  sharedRendererRef.setRenderTarget(cardRenderTarget);
  sharedRendererRef.setClearColor(0x000000, 0);

  for (let i = 0; i < ANGLE_COUNT; i++) {
    cardSubjectHolder.rotation.set(0.14, (i / ANGLE_COUNT) * Math.PI * 2 - 0.45, 0);
    sharedRendererRef.clear(true, true, true);
    sharedRendererRef.render(cardScene, cardCamera);
    sharedRendererRef.readRenderTargetPixels(cardRenderTarget, 0, 0, W, H, cardPixelBuf);

    const fc = document.createElement('canvas');
    fc.width = W;
    fc.height = H;
    const fctx = fc.getContext('2d');
    const imgData = fctx.createImageData(W, H);
    // WebGL Y-flip 복원
    for (let y = 0; y < H; y++) {
      const srcRow = (H - 1 - y) * W * 4;
      const dstRow = y * W * 4;
      imgData.data.set(cardPixelBuf.subarray(srcRow, srcRow + W * 4), dstRow);
    }
    fctx.putImageData(imgData, 0, 0);
    frames.push(fc);
  }

  sharedRendererRef.setRenderTarget(prevTarget);
  sharedRendererRef.setViewport(prevViewport);
  sharedRendererRef.setClearColor(prevClearCol, prevClearAlpha);
  while (cardSubjectHolder.children.length) {
    cardSubjectHolder.remove(cardSubjectHolder.children[0]);
  }
  inst.rawClone.traverse((n) => {
    if (n.isMesh && tintHex && n.material) {
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      mats.forEach((m) => m?.dispose?.());
    }
  });

  cardFramesCache.set(cacheKey, frames);
  return frames;
}

export function clear3DCardFramesCache() {
  cardFramesCache.clear();
}

export function disposeCardRenderTargetRig() {
  if (cardRenderTarget) {
    cardRenderTarget.dispose();
    cardRenderTarget = null;
  }
  cardFramesCache.clear();
}

// STEP 3.4: 최초 1회 정적 스냅샷 캐싱 + 마우스 호버(또는 타이틀 선택 카드) 시에만 부드럽게 회전 렌더링해 60 FPS 완벽 유지!
export function tickVisible3DCardCanvases(nowMs = 0) {
  if (typeof document === 'undefined') return;
  const canvases = document.querySelectorAll('canvas.pp-3d-card-canvas[data-glb-key]');
  if (!canvases.length) return;

  let bakedThisFrame = 0;
  const spinAngleIdx = Math.floor((nowMs * 0.0045) % 12);

  canvases.forEach((cv) => {
    const glbKey = cv.dataset.glbKey;
    const tint = cv.dataset.glbTint || '';
    if (!glbKey || !isGLBReady(glbKey)) return;

    const cacheKey = tint ? `${glbKey}:${tint}` : glbKey;
    let frames = cardFramesCache.get(cacheKey);
    if (!frames) {
      if (bakedThisFrame >= 4) return;
      frames = bakeGLBTurntableFrames(glbKey, tint || null);
      bakedThisFrame++;
    }
    if (!frames || !frames.length) return;

    const parentCard = cv.closest('.pp-jumbo-card, .pp-gender-stage-card, .pp-stamp-slot, .pp-favor-ticket, .pp-o2-board-3d');
    const isHovered = Boolean(parentCard && (parentCard.matches(':hover') || parentCard.classList.contains('selected')));
    const targetIdx = isHovered ? (spinAngleIdx % frames.length) : 0;

    if (cv.dataset.lastCacheKey === cacheKey && cv.dataset.lastFrameIdx === String(targetIdx)) {
      return;
    }
    cv.dataset.lastCacheKey = cacheKey;
    cv.dataset.lastFrameIdx = String(targetIdx);

    const frame = frames[targetIdx];
    const ctx = cv.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(frame, 0, 0, cv.width, cv.height);
      cv.parentElement?.classList.add('has-3d');
    }
  });
}
