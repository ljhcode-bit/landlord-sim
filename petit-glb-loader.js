// 쁘띠 플래닛(Petit Planet) — 100% Meshy 리얼 3D GLB 통합 로더 (캐릭터·도구 7종·코디 4종·정제설비 3종 · 버텍스 부위별 투톤 염색 · Rim 발광 셰이더)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export const PLAYER_UNIT_HEIGHT = 1.8;

export const GLB_ASSET_SPECS = {
  // 코어 캐릭터 · NPC · 월드 에셋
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

  // STEP 6.2: 리얼 .glb 3D 도구 7종 (원기둥 가짜 도형 100% 대체!)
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

  // STEP 6.2: 리얼 .glb 3D 코디 모자 3종 & 배낭 1종 (초록 원반 도형 100% 대체!)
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

  // STEP 2: 3대 다단계 정제·가공 3D 설비 (.glb)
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

// PBR 매트 음영 + 수관 Rim Emissive 발광 + 캐릭터 버텍스 부위 타겟팅 실시간 투톤 염색 셰이더
export function applyVolumetricGradientAO(mat, opts = {}) {
  if (!mat || mat.userData?.hasVolAO) return mat;
  const minY = opts.minY ?? 0.0;
  const maxY = Math.max(minY + 0.25, opts.maxY ?? 3.0);
  const shadowColor = new THREE.Color(opts.shadowHex || '#13361F');
  const topTint = new THREE.Color(opts.topHex || '#FFF8EA');
  const sssColor = new THREE.Color(opts.sssHex || '#FFD8C8');
  const aoStrength = opts.aoStrength ?? 0.42;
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
      // 일반 오브젝트·나무 수관 투톤 컬러 변이 & 끝단 Rim 발광 유니폼
      uTintColA: { value: new THREE.Color(0xffffff) },
      uTintColB: { value: new THREE.Color(0xffffff) },
      uTintMix: { value: 0.0 },
      uFoliageOnly: { value: 0.0 },
      uRimCol: { value: new THREE.Color(0xffffff) },
      uRimStrength: { value: 0.0 },
      // STEP 6.2: 캐릭터 버텍스 부위 타겟팅(헤어/조끼/반바지/양말·운동화) 투톤 그라데이션 염색 유니폼
      uUseRegionalDye: { value: 0.0 },
      uObjMinY: { value: opts.objMinY ?? 0.0 },
      uObjMaxY: { value: opts.objMaxY ?? 1.8 },
      uHairColA: { value: new THREE.Color('#4A3427') },
      uHairColB: { value: new THREE.Color('#8C6239') },
      uHairMix: { value: 0.0 },
      uTopColA: { value: new THREE.Color('#2F764A') },
      uTopColB: { value: new THREE.Color('#FAF5E8') },
      uTopMix: { value: 0.0 },
      uBottomColA: { value: new THREE.Color('#374151') },
      uBottomColB: { value: new THREE.Color('#9CA3AF') },
      uBottomMix: { value: 0.0 },
      uShoeColA: { value: new THREE.Color('#2563EB') },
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
      uniform float uFoliageOnly;
      uniform vec3 uRimCol;
      uniform float uRimStrength;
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
         float fres = pow(1.0 - clamp(abs(dot(normalize(vWorldNormalAO), normalize(vViewDirAO))), 0.0, 1.0), 2.1);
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

  mat.customProgramCacheKey = () => 'petit_pbr_regional_rim_v14';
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

function tuneGLBMaterials(rootObj, assetKey = '') {
  const isFoliage = assetKey === 'tree' || assetKey === 'world_tree' || assetKey === 'crop';
  const isCharacter = assetKey === 'player' || assetKey === 'player_tpose' || assetKey === 'coco';
  const maxY = assetKey === 'world_tree' ? 9.0
    : assetKey === 'house' ? 7.8
      : assetKey === 'tree' ? 6.6
        : isCharacter ? 1.8
          : 1.6;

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
        mat.metalness = Math.min(mat.metalness, 0.14);
      }
      if (typeof mat.roughness === 'number') {
        const targetRough = isFoliage ? 0.74 : isCharacter ? 0.68 : 0.70;
        mat.roughness = THREE.MathUtils.clamp(Math.max(mat.roughness || targetRough, 0.65), 0.65, 0.80);
      }
      if ('envMapIntensity' in mat) {
        mat.envMapIntensity = 1.1;
      }

      applyVolumetricGradientAO(mat, {
        minY: 0.0,
        maxY,
        objMinY: restBounds.minY,
        objMaxY: restBounds.maxY,
        shadowHex: isFoliage ? '#12351E' : isCharacter ? '#3E2E3A' : '#1E2D3B',
        topHex: isFoliage ? '#B2F084' : '#FFF8EC',
        sssHex: '#FFCFB8',
        aoStrength: isFoliage ? 0.50 : isCharacter ? 0.24 : 0.36,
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
