// 쁘띠 플래닛(Petit Planet) — 100% Meshy 리얼 3D GLB 로더 · 1.8m Box3 정밀 정규화 · PBR/서브서피스 셰이딩 · 스켈레탈 본 바인더
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

// STEP 0.3: 캐릭터 기준 키 1.8m 대비 실제 월드 스케일 정규화 (집 4.5배, 거목 3.8배, 출하 상자 0.9배)
export const PLAYER_UNIT_HEIGHT = 1.8;

export const GLB_ASSET_SPECS = {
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
  }
};

const gltfLoader = new GLTFLoader();
const glbRegistry = new Map();
let preloadPromise = null;

// 플라스틱/목탁 번들거림 방지 + 수직 접촉 AO + 캐릭터 따뜻한 서브서피스 음영 보정 셰이더
export function applyVolumetricGradientAO(mat, opts = {}) {
  if (!mat || mat.userData?.hasVolAO) return mat;
  const minY = opts.minY ?? 0.0;
  const maxY = Math.max(minY + 0.25, opts.maxY ?? 3.0);
  const shadowColor = new THREE.Color(opts.shadowHex || '#13361F');
  const topTint = new THREE.Color(opts.topHex || '#FFF8EA');
  const sssColor = new THREE.Color(opts.sssHex || '#FFD8C8');
  const aoStrength = opts.aoStrength ?? 0.44;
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
      uTintMix: { value: 0.0 }
    }
  };

  mat.onBeforeCompile = (shader) => {
    const u = mat.userData.aoUniforms;
    shader.uniforms.uAoMinY = u.uAoMinY;
    shader.uniforms.uAoMaxY = u.uAoMaxY;
    shader.uniforms.uAoShadowCol = u.uAoShadowCol;
    shader.uniforms.uAoTopCol = u.uAoTopCol;
    shader.uniforms.uSssCol = u.uSssCol;
    shader.uniforms.uAoStrength = u.uAoStrength;
    shader.uniforms.uAoTopBoost = u.uAoTopBoost;
    shader.uniforms.uSssBoost = u.uSssBoost;
    shader.uniforms.uTintColA = u.uTintColA;
    shader.uniforms.uTintColB = u.uTintColB;
    shader.uniforms.uTintMix = u.uTintMix;

    shader.vertexShader = `varying float vWorldY;\nvarying float vLocalY;\nvarying vec3 vWorldNormalAO;\n` + shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
       vec4 aoWp = vec4( transformed, 1.0 );
       #ifdef USE_INSTANCING
         aoWp = instanceMatrix * aoWp;
       #endif
       aoWp = modelMatrix * aoWp;
       vWorldY = aoWp.y;
       vLocalY = position.y;
       vWorldNormalAO = normalize( mat3( modelMatrix ) * objectNormal );`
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
      varying float vWorldY;
      varying float vLocalY;
      varying vec3 vWorldNormalAO;
    \n` + shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `float hNorm = clamp((vWorldY - uAoMinY) / max(0.20, uAoMaxY - uAoMinY), 0.0, 1.0);
       float upFacing = clamp(vWorldNormalAO.y * 0.5 + 0.5, 0.0, 1.0);
       if (uTintMix > 0.001) {
         vec3 gradTint = mix(uTintColB, uTintColA, hNorm);
         gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * gradTint * 1.25, uTintMix);
       }
       float creviceAO = smoothstep(0.0, 0.52, hNorm) * mix(0.55, 1.0, upFacing);
       gl_FragColor.rgb = mix(gl_FragColor.rgb * uAoShadowCol * 1.48, gl_FragColor.rgb, mix(1.0 - uAoStrength, 1.0, creviceAO));
       float crownSun = smoothstep(0.56, 1.0, hNorm) * smoothstep(0.45, 0.96, upFacing);
       gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * uAoTopCol * 1.16, crownSun * uAoTopBoost);
       if (uSssBoost > 0.001) {
         float wrapSide = 1.0 - abs(vWorldNormalAO.y);
         gl_FragColor.rgb += uSssCol * wrapSide * uSssBoost;
       }
       #include <dithering_fragment>`
    );
  };

  mat.customProgramCacheKey = () => 'petit_pbr_sss_ao_v5';
  mat.needsUpdate = true;
  return mat;
}

function tuneGLBMaterials(rootObj, assetKey = '') {
  const isFoliage = assetKey === 'tree' || assetKey === 'world_tree' || assetKey === 'crop';
  const isCharacter = assetKey === 'player' || assetKey === 'player_tpose' || assetKey === 'coco';
  const maxY = assetKey === 'world_tree' ? 9.0
    : assetKey === 'house' ? 7.8
      : assetKey === 'tree' ? 6.6
        : isCharacter ? 1.8
          : 1.5;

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
      // STEP 0.3: 목탁·플라스틱 번들거림 방지 (거칠기 0.65 ~ 0.80, 부드러운 반사광 envMapIntensity 1.1)
      if (typeof mat.metalness === 'number') {
        mat.metalness = Math.min(mat.metalness, 0.10);
      }
      if (typeof mat.roughness === 'number') {
        const targetRough = isFoliage ? 0.74 : isCharacter ? 0.68 : 0.72;
        mat.roughness = THREE.MathUtils.clamp(Math.max(mat.roughness || targetRough, 0.65), 0.65, 0.80);
      }
      if ('envMapIntensity' in mat) {
        mat.envMapIntensity = 1.1;
      }

      applyVolumetricGradientAO(mat, {
        minY: 0.0,
        maxY,
        shadowHex: isFoliage ? '#12351E' : isCharacter ? '#3E2E3A' : '#1E2D3B',
        topHex: isFoliage ? '#B2F084' : '#FFF8EC',
        sssHex: '#FFCFB8',
        aoStrength: isFoliage ? 0.56 : isCharacter ? 0.28 : 0.42,
        topBoost: isFoliage ? 0.26 : 0.14,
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

  return { wrapper, height: normSize.y, size: normSize };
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
    leftHand: null,
    leftUpLeg: null,
    rightUpLeg: null,
    leftLeg: null,
    rightLeg: null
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
    if (!bones.leftUpLeg && /leftupleg|thigh_l|upleg_l/i.test(nm)) bones.leftUpLeg = n;
    if (!bones.rightUpLeg && /rightupleg|thigh_r|upleg_r/i.test(nm)) bones.rightUpLeg = n;
    if (!bones.leftLeg && (/leftleg|calf_l|shin_l/i.test(nm) && !/upleg/i.test(nm))) bones.leftLeg = n;
    if (!bones.rightLeg && (/rightleg|calf_r|shin_r/i.test(nm) && !/upleg/i.test(nm))) bones.rightLeg = n;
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

  preloadPromise = Promise.all(entries.map(async ([key, spec]) => {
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
      return { key, loaded: true, clipCount: (gltf.animations?.length || 0) + extraClips.length };
    } catch (err) {
      return { key, loaded: false, error: err?.message || String(err) };
    }
  })).then((summary) => {
    if (typeof onLoadedCallback === 'function') {
      onLoadedCallback(summary);
    }
    return summary;
  });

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
  const { wrapper, height, size } = normalizeObjectToGoldenRatio(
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
    // 즉시 0.22초 워킹 프레임을 샘플링하여 기본 T-포즈 대신 팔을 자연스럽게 내린 대기 자세로 초기화!
    mixer.setTime(0.22);
    clonedScene.updateMatrixWorld(true);
  }

  return {
    wrapper,
    rawClone: clonedScene,
    height,
    size,
    hasSkinnedMesh,
    rigBones,
    handBone: rigBones?.rightHand || null,
    mixer,
    walkAction,
    runAction,
    animations: record.animations
  };
}
