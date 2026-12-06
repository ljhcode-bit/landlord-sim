// 쁘띠 플래닛(Petit Planet) — 100% 리얼 3D GLB 로더 · Box3 황금비율 정규화 · AnimationMixer 연동 모듈
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

// 캐릭터 기본 키(1.0 기준 단위 = 1.15m) 대비 쁘띠 플래닛 황금 비율 정의
export const PLAYER_UNIT_HEIGHT = 1.15;

export const GLB_ASSET_SPECS = {
  player: {
    url: './assets/models/player.glb',
    runClipUrl: './assets/models/player_run.glb',
    goldenRatio: 1.0,
    fitMode: 'height',
    anchorBottom: true
  },
  tree: {
    url: './assets/models/tree.glb',
    goldenRatio: 3.2,
    fitMode: 'height',
    anchorBottom: true
  },
  house: {
    url: './assets/models/house.glb',
    goldenRatio: 4.0,
    fitMode: 'height',
    anchorBottom: true
  },
  crop: {
    url: './assets/models/crop.glb',
    goldenRatio: 0.6,
    fitMode: 'height',
    anchorBottom: true
  },
  fish: {
    url: './assets/models/fish.glb',
    goldenRatio: 0.5,
    fitMode: 'maxDim',
    anchorBottom: false
  }
};

const gltfLoader = new GLTFLoader();
const glbRegistry = new Map();
let preloadPromise = null;

export function applyVolumetricGradientAO(mat, opts = {}) {
  if (!mat || mat.userData?.hasVolAO) return mat;
  const minY = opts.minY ?? 0.0;
  const maxY = Math.max(minY + 0.25, opts.maxY ?? 2.5);
  const shadowColor = new THREE.Color(opts.shadowHex || '#274546');
  const topTint = new THREE.Color(opts.topHex || '#E2F6EC');
  const aoStrength = opts.aoStrength ?? 0.48;
  const topBoost = opts.topBoost ?? 0.14;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uAoMinY = { value: minY };
    shader.uniforms.uAoMaxY = { value: maxY };
    shader.uniforms.uAoShadowCol = { value: shadowColor };
    shader.uniforms.uAoTopCol = { value: topTint };
    shader.uniforms.uAoStrength = { value: aoStrength };
    shader.uniforms.uAoTopBoost = { value: topBoost };

    shader.vertexShader = `varying float vWorldY;\nvarying vec3 vWorldNormalAO;\n` + shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
       vec4 aoWp = vec4( transformed, 1.0 );
       #ifdef USE_INSTANCING
         aoWp = instanceMatrix * aoWp;
       #endif
       aoWp = modelMatrix * aoWp;
       vWorldY = aoWp.y;
       vWorldNormalAO = normalize( mat3( modelMatrix ) * objectNormal );`
    );

    shader.fragmentShader = `
      uniform float uAoMinY;
      uniform float uAoMaxY;
      uniform vec3 uAoShadowCol;
      uniform vec3 uAoTopCol;
      uniform float uAoStrength;
      uniform float uAoTopBoost;
      varying float vWorldY;
      varying vec3 vWorldNormalAO;
    \n` + shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `float hNorm = clamp((vWorldY - uAoMinY) / max(0.15, uAoMaxY - uAoMinY), 0.0, 1.0);
       float upFacing = clamp(vWorldNormalAO.y * 0.5 + 0.5, 0.0, 1.0);
       float creviceAO = smoothstep(0.0, 0.55, hNorm) * mix(0.52, 1.0, upFacing);
       gl_FragColor.rgb = mix(gl_FragColor.rgb * uAoShadowCol * 1.45, gl_FragColor.rgb, mix(1.0 - uAoStrength, 1.0, creviceAO));
       float crownSun = smoothstep(0.58, 1.0, hNorm) * smoothstep(0.45, 0.95, upFacing);
       gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * uAoTopCol * 1.18, crownSun * uAoTopBoost);
       #include <dithering_fragment>`
    );
  };
  mat.userData = { ...(mat.userData || {}), hasVolAO: true };
  mat.customProgramCacheKey = () => `vol_ao_${minY.toFixed(1)}_${maxY.toFixed(1)}_${opts.shadowHex || 'd'}`;
  mat.needsUpdate = true;
  return mat;
}

function tuneGLBMaterials(rootObj, assetKey = '') {
  const isFoliage = assetKey === 'tree' || assetKey === 'crop';
  const maxY = assetKey === 'house' ? 4.4 : assetKey === 'tree' ? 3.6 : assetKey === 'player' ? 1.15 : 0.8;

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
        mat.map.needsUpdate = true;
      }
      if (mat.emissiveMap) {
        mat.emissiveMap.colorSpace = THREE.SRGBColorSpace;
      }
      if (typeof mat.metalness === 'number') {
        mat.metalness = Math.min(mat.metalness, 0.12);
      }
      if (typeof mat.roughness === 'number') {
        mat.roughness = isFoliage ? 0.72 : Math.max(mat.roughness, 0.52);
      }
      if (typeof mat.envMapIntensity === 'number') {
        mat.envMapIntensity = 0.65;
      }
      applyVolumetricGradientAO(mat, {
        minY: 0.0,
        maxY,
        shadowHex: isFoliage ? '#13361F' : '#1E2D3D',
        topHex: isFoliage ? '#AEEB7C' : '#FFF8EA',
        aoStrength: isFoliage ? 0.62 : 0.46,
        topBoost: isFoliage ? 0.30 : 0.14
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

  // X·Z 중심 정렬 + 바닥(y = 0) 정확 안착 (어류는 수면 중심 정렬)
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

function findRightHandBone(rootObj) {
  let hand = null;
  rootObj.traverse((n) => {
    if (hand || !n.isBone) return;
    if (/righthand|hand_r|hand\.r|r_hand|mixamorig.*righthand|arm_r|forearm_r/i.test(n.name || '')) {
      hand = n;
    }
  });
  return hand;
}

function loadSingleGLTF(url) {
  return new Promise((resolve, reject) => {
    gltfLoader.load(url, (gltf) => resolve(gltf), undefined, (err) => reject(err));
  });
}

export function preloadPetitGLBModels(onLoadedCallback = null) {
  if (preloadPromise) return preloadPromise;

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
              c.name = c.name || `run_${idx}`;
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

  const handBone = hasSkinnedMesh ? findRightHandBone(clonedScene) : null;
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
      walkAction.paused = false;
      walkAction.setEffectiveWeight(1.0);
      walkAction.setEffectiveTimeScale(0.0);
    }
    if (runClip && runClip !== walkClip) {
      runAction = mixer.clipAction(runClip);
    }
  }

  return {
    wrapper,
    rawClone: clonedScene,
    height,
    size,
    hasSkinnedMesh,
    handBone,
    mixer,
    walkAction,
    runAction,
    animations: record.animations
  };
}
