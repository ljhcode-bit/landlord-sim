// petit-decor-dressroom-core.js — STEP 4~5 (v63): 0.5m 자석 그리드 하우징 · 동선 보호구역(No-Build Safe Corridors) · 테마 세트 공명 · ROI 경제 · 5대 정규화 아바타 소켓 자동 핏
import {
  BUS_STOP_LANDING_POS,
  EAST_SPA_DOOR_POS,
  SOUTH_VIP_DOOR_POS,
  LEGACY_VAULT_POS,
  ATLANTIS_MONOLITH_POS
} from './petit-saga-story-data.js';

// ==================== STEP 4: 0.5m 자석 그리드 & 핵심 동선 보호구역 (No-Build Safe Corridors) ====================
export const DECOR_GRID_STEP = 0.5;

export const NO_BUILD_SAFE_CORRIDORS = [
  { id: 'world_tree_plaza', name: '중앙 산호 세계수 광장', x: 0.0, z: 0.0, radius: 5.5 },
  { id: 'bus_stop_corridor', name: '잠수 버스 승강장 앞', x: BUS_STOP_LANDING_POS.x, z: BUS_STOP_LANDING_POS.z, radius: 3.2 },
  { id: 'west_greenhouse_door', name: '서쪽 1호 온실 출입문', x: -56.4, z: 0.0, radius: 2.6 },
  { id: 'east_spa_door', name: '동쪽 2호 스파 돔 출입문', x: EAST_SPA_DOOR_POS.x, z: EAST_SPA_DOOR_POS.z, radius: 2.6 },
  { id: 'south_vip_door', name: '남쪽 3호 VIP 연회장 출입문', x: SOUTH_VIP_DOOR_POS.x, z: SOUTH_VIP_DOOR_POS.z, radius: 2.6 },
  { id: 'northeast_dive_airlock', name: '동북쪽 심해 잠수 에어록', x: 39.2, z: -39.2, radius: 3.0 },
  { id: 'legacy_vault_front', name: '5중 유산 금고 앞', x: LEGACY_VAULT_POS.x, z: LEGACY_VAULT_POS.z, radius: 2.4 },
  { id: 'atlantis_monolith_front', name: '아틀란티스 석문 앞', x: ATLANTIS_MONOLITH_POS.x, z: ATLANTIS_MONOLITH_POS.z, radius: 2.6 }
];

export const HOUSING_THEME_SETS = [
  {
    id: 'theme_coral_cafe',
    name: '산호 카페 세트',
    minNearby: 3,
    radiusM: 12.0,
    rentMult: 1.35,
    keywords: ['cafe', 'table', 'chair', 'umbrella', 'drink', 'counter', 'swing']
  },
  {
    id: 'theme_pearl_fountain_garden',
    name: '진주 분수 정원 세트',
    minNearby: 3,
    radiusM: 12.0,
    rentMult: 1.35,
    keywords: ['fountain', 'flower', 'sunflower', 'daisy', 'lily', 'tree', 'gazebo', 'pond', 'fence']
  },
  {
    id: 'theme_golden_royal',
    name: '황금 로열 세트',
    minNearby: 3,
    radiusM: 12.0,
    rentMult: 1.40,
    keywords: ['bed', 'canopy', 'throne', 'rug', 'mirror', 'sofa', 'lounger', 'lantern']
  }
];

export function snapToHalfMeterGrid(val) {
  return Math.round(Number(val) / DECOR_GRID_STEP) * DECOR_GRID_STEP;
}

export function validateFurniturePlacement(candidate, placedList = [], opts = {}) {
  const cx = snapToHalfMeterGrid(candidate.x);
  const cz = snapToHalfMeterGrid(candidate.z);
  const radius = Math.max(0.45, Number(candidate.radius) || 0.75);
  const ignoreUid = candidate.uid || null;
  const maxDomeRadius = opts.maxDomeRadius || 53.5;

  // 1) 어항 경계 체크 (메인 돔 + 서쪽 1호 온실 서브돔 + 동쪽 2호 스파 서브돔 + 남쪽 3호 VIP 서브돔 모두 허용!)
  const inMainDome = Math.hypot(cx, cz) <= maxDomeRadius;
  const inWestSubDome = Math.hypot(cx - (-84.0), cz) <= 23.5;
  const inEastSpaDome = Math.hypot(cx - 84.0, cz) <= 24.5;
  const inSouthVipDome = Math.hypot(cx, cz - 84.0) <= 24.5;
  if (!inMainDome && !inWestSubDome && !inEastSpaDome && !inSouthVipDome) {
    return { valid: false, reason: '어항 유리벽 바깥에는 배치할 수 없어요!', x: cx, z: cz, blocker: 'dome_wall' };
  }

  // 2) 핵심 동선 보호구역(No-Build Safe Corridors) 체크 — 길막 100% 차단!
  for (const z of NO_BUILD_SAFE_CORRIDORS) {
    const dist = Math.hypot(cx - z.x, cz - z.z);
    if (dist < z.radius + radius * 0.5) {
      return {
        valid: false,
        reason: `${z.name} 동선을 막을 수 없어요! (안전 반경 ${z.radius}m)`,
        x: cx,
        z: cz,
        blocker: z.id
      };
    }
  }

  // 3) 기존 가구와의 겹침 충돌 체크
  for (const item of placedList) {
    if (!item || (ignoreUid && item.uid === ignoreUid)) continue;
    const ix = Array.isArray(item.pos) ? Number(item.pos[0]) : Number(item.x);
    const iz = Array.isArray(item.pos) ? Number(item.pos[2]) : Number(item.z);
    const iRad = Math.max(0.45, Number(item.radius) || 0.72);
    if (Math.hypot(cx - ix, cz - iz) < (radius + iRad) * 0.85) {
      return { valid: false, reason: '다른 가구와 겹쳐서 놓을 수 없어요!', x: cx, z: cz, blocker: item.uid || 'furniture_overlap' };
    }
  }

  return { valid: true, reason: '설치 가능', x: cx, z: cz, blocker: null };
}

/**
 * 근처(12m 이내) 같은 테마 가구 3종 이상 배치 시 3D 테마 세트 공명 판정!
 */
export function evaluateHousingThemeResonance(placedList = []) {
  const activeSets = [];
  let combinedRentMult = 1.0;

  for (const setDef of HOUSING_THEME_SETS) {
    const matched = placedList.filter((item) => {
      const id = String(item?.catalogId || '').toLowerCase();
      return setDef.keywords.some((kw) => id.includes(kw));
    });
    if (matched.length < setDef.minNearby) continue;

    // 12m 반경 내 클러스터링 확인
    let clusterLinks = [];
    for (let i = 0; i < matched.length; i++) {
      const a = matched[i];
      const ax = Array.isArray(a.pos) ? a.pos[0] : a.x;
      const az = Array.isArray(a.pos) ? a.pos[2] : a.z;
      const neighbors = matched.filter((b) => {
        const bx = Array.isArray(b.pos) ? b.pos[0] : b.x;
        const bz = Array.isArray(b.pos) ? b.pos[2] : b.z;
        return Math.hypot(ax - bx, az - bz) <= setDef.radiusM;
      });
      if (neighbors.length >= setDef.minNearby) {
        clusterLinks = neighbors.slice(0, 4).map((n) => ({
          x: Array.isArray(n.pos) ? n.pos[0] : n.x,
          z: Array.isArray(n.pos) ? n.pos[2] : n.z
        }));
        break;
      }
    }

    if (clusterLinks.length >= setDef.minNearby) {
      activeSets.push({ id: setDef.id, name: setDef.name, rentMult: setDef.rentMult, links: clusterLinks });
      combinedRentMult *= setDef.rentMult;
    }
  }

  // 테마 공명 소프트캡 (최대 ×2.25배)
  const cappedRentMult = Math.min(2.25, Number(combinedRentMult.toFixed(2)));
  return { activeSets, rentMult: cappedRentMult };
}

/**
 * 하우징 매력도(★) & 일일 관광객 임대 수익 계산 (30일 성장 수익의 20~30% 기여 목표!)
 */
export function computeHousingEconomics(placedList = [], totalInvestedCoins = 0) {
  const count = placedList.length;
  const charmPoints = count * 25;
  const charmStars = Math.min(20, Math.floor(count * 0.45));
  const { activeSets, rentMult } = evaluateHousingThemeResonance(placedList);
  // 가구당 기본 일일 임대료 320G × 세트 공명 배수
  const dailyRentCoins = Math.round(count * 320 * rentMult);
  const roiDays = dailyRentCoins > 0 ? Number((totalInvestedCoins / dailyRentCoins).toFixed(1)) : 0;
  return { count, charmPoints, charmStars, activeSets, rentMult, dailyRentCoins, roiDays };
}

// ==================== STEP 5: 바운딩 박스 역산 5대 표준 아바타 부착 소켓 (Auto-Socket Fit) ====================
/**
 * 캐릭터 월드 바운딩 박스(min/max)로부터 공중 부양·메쉬 뚫림 0%의 5대 정규화 소켓 좌표를 역산!
 * @param {{ min: {x:number,y:number,z:number}, max: {x:number,y:number,z:number} }} bbox
 */
export function computeNormalizedAvatarSockets(bbox) {
  const minY = Number(bbox?.min?.y ?? 0);
  const maxY = Number(bbox?.max?.y ?? 1.25);
  const minX = Number(bbox?.min?.x ?? -0.35);
  const maxX = Number(bbox?.max?.x ?? 0.35);
  const minZ = Number(bbox?.min?.z ?? -0.30);
  const maxZ = Number(bbox?.max?.z ?? 0.30);

  const H = Math.max(0.4, maxY - minY);
  const W = Math.max(0.2, maxX - minX);
  const D = Math.max(0.2, maxZ - minZ);
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;

  return {
    metrics: { height: H, width: W, depth: D, headTopY: maxY, centerX: cx, centerZ: cz },
    Socket_HeadTop: {
      position: { x: cx, y: maxY - 0.03 * H, z: cz },
      rotation: { x: -0.0698, y: 0, z: 0 }, // -4° 정수리 곡면 밀착
      maxClearanceErrM: 0.015
    },
    Socket_FaceFront: {
      position: { x: cx, y: minY + 0.74 * H, z: maxZ + 0.012 * D },
      rotation: { x: 0, y: 0, z: 0 },
      maxClearanceErrM: 0.015
    },
    Socket_Back: {
      position: { x: cx, y: minY + 0.52 * H, z: minZ - 0.018 * D },
      rotation: { x: 0, y: 0, z: 0 },
      maxClearanceErrM: 0.018
    },
    Socket_ColorPalette: {
      position: { x: cx, y: minY + 0.45 * H, z: cz },
      rotation: { x: 0, y: 0, z: 0 }
    },
    Socket_Aura: {
      position: { x: cx, y: minY + 0.08 * H, z: cz },
      rotation: { x: 0, y: 0, z: 0 }
    }
  };
}

/**
 * 파츠 GLB 자체 바운딩 박스를 소켓에 자동 밀착시키는 보정 오프셋 계산기
 */
export function computeAutoSocketFitOffset(socketName, avatarSockets, partBBox) {
  const sock = avatarSockets[socketName] || avatarSockets.Socket_HeadTop;
  const pMinY = Number(partBBox?.min?.y ?? 0);
  const pMaxY = Number(partBBox?.max?.y ?? 0.25);
  const pMinZ = Number(partBBox?.min?.z ?? -0.15);
  const pMaxZ = Number(partBBox?.max?.z ?? 0.15);
  const pMidY = (pMinY + pMaxY) * 0.5;
  const pMidZ = (pMinZ + pMaxZ) * 0.5;

  let y = sock.position.y;
  let z = sock.position.z;
  if (socketName === 'Socket_HeadTop') {
    // 모자 바닥면(pMinY)이 정확히 Socket_HeadTop.y에 닿도록 보정
    y = sock.position.y - pMinY;
  } else if (socketName === 'Socket_FaceFront') {
    // 고글/안경 뒷면(pMinZ)이 얼굴 전면(+Z)에 밀착
    y = sock.position.y - pMidY;
    z = sock.position.z - pMinZ;
  } else if (socketName === 'Socket_Back') {
    // 배낭/산소통 앞면(pMaxZ)이 등판(-Z)에 밀착
    y = sock.position.y - pMidY;
    z = sock.position.z - pMaxZ;
  }

  return {
    x: sock.position.x,
    y: Number(y.toFixed(4)),
    z: Number(z.toFixed(4)),
    rotX: sock.rotation.x,
    rotY: sock.rotation.y,
    rotZ: sock.rotation.z
  };
}

/**
 * 의상 도감 수집 패시브 보너스 (수집 의상 3종당 이동속도 +0.8%, 매력도 +0.5★)
 */
export function computeCosmeticCollectionBonus(ownedCosmetics = []) {
  const cnt = Array.isArray(ownedCosmetics) ? ownedCosmetics.length : 0;
  const tiers = Math.floor(cnt / 3);
  return {
    ownedCount: cnt,
    moveSpeedMult: Number((1.0 + Math.min(0.16, tiers * 0.008)).toFixed(3)),
    bonusCharmStars: Number(Math.min(3.0, tiers * 0.5).toFixed(1))
  };
}
