// petit-juice-controls.js — STEP 1~3 (v63): 관성 가감속·코너링 틸트·스쿼시 바운스·벽 슬라이딩·다이나믹 플로팅 조이스틱·자기장 포커스 링·150ms 선입력 버퍼·숫자 롤링
import * as THREE from 'three';

const _qCurrent = new THREE.Quaternion();
const _qTarget = new THREE.Quaternion();
const _yAxis = new THREE.Vector3(0, 1, 0);

/**
 * STEP 1: 프레임 독립 쫀득한 관성 가감속 + 코너링 틸트 + 스쿼시 & 스트레치 바운스 물리
 * - 출발: 1 - exp(-18 * dt) (~0.12s 최고속도 도달)
 * - 정지: 1 - exp(-26 * dt) (~0.08s 딱 멈춤, 얼음판 미끄러짐 0%)
 * - 코너링 틸트: 회전 각속도에 비례해 안쪽으로 최대 ±11° 기울어짐
 * - 달리기 전경각: 최대 +5° 앞숙임
 */
export function createJuiceLocomotionState() {
  return {
    velX: 0,
    velZ: 0,
    yaw: 0,
    prevYaw: 0,
    bankRoll: 0,
    sprintPitch: 0,
    walkPhase: 0,
    idlePhase: 0,
    hopY: 0,
    scaleX: 1,
    scaleY: 1,
    scaleZ: 1,
    stepPuffAccum: 0,
    deepSeaFovBoost: 0
  };
}

export function stepJuiceLocomotion(jState, inputDirX, inputDirZ, maxSpeed, dt, opts = {}) {
  const safeDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
  const inputMag = Math.hypot(inputDirX, inputDirZ);
  const isMovingInput = inputMag > 0.04;

  const targetVx = isMovingInput ? (inputDirX / inputMag) * maxSpeed * Math.min(1, inputMag) : 0;
  const targetVz = isMovingInput ? (inputDirZ / inputMag) * maxSpeed * Math.min(1, inputMag) : 0;

  // 1) Snappy Accel (0.12s) / Crisp Decel (0.08s)
  const blend = isMovingInput
    ? (1 - Math.exp(-18.0 * safeDt))
    : (1 - Math.exp(-26.0 * safeDt));

  jState.velX += (targetVx - jState.velX) * blend;
  jState.velZ += (targetVz - jState.velZ) * blend;

  const speed = Math.hypot(jState.velX, jState.velZ);
  if (!isMovingInput && speed < 0.03) {
    jState.velX = 0;
    jState.velZ = 0;
  }

  // 2) Quaternion Slerp 회전 + 코너링 뱅크 틸트 (최대 ±11° = 0.192 rad) + 전경각 (+5° = 0.087 rad)
  jState.prevYaw = jState.yaw;
  if (speed > 0.08) {
    const desiredYaw = Math.atan2(jState.velX, jState.velZ);
    _qCurrent.setFromAxisAngle(_yAxis, jState.yaw);
    _qTarget.setFromAxisAngle(_yAxis, desiredYaw);
    _qCurrent.slerp(_qTarget, 1 - Math.exp(-15.0 * safeDt));
    const euler = new THREE.Euler().setFromQuaternion(_qCurrent, 'YXZ');
    jState.yaw = euler.y;

    let yawDelta = jState.yaw - jState.prevYaw;
    while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
    while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
    const angularVel = yawDelta / safeDt;
    const targetRoll = THREE.MathUtils.clamp(-angularVel * 0.055, -0.192, 0.192);
    jState.bankRoll += (targetRoll - jState.bankRoll) * (1 - Math.exp(-14.0 * safeDt));

    const speedRatio = Math.min(1, speed / Math.max(0.5, maxSpeed));
    const targetPitch = speedRatio * 0.087; // 최대 5° 전경
    jState.sprintPitch += (targetPitch - jState.sprintPitch) * (1 - Math.exp(-12.0 * safeDt));

    // 3) 걸음 호핑 바운스(+0.06m) & 스쿼시/스트레치 탄성 스케일
    jState.walkPhase += safeDt * (7.5 + speedRatio * 5.2);
    const wave = Math.sin(jState.walkPhase);
    const absWave = Math.abs(wave);
    jState.hopY = absWave * 0.062 * speedRatio;

    // 도약 시 세로 스트레치(0.96, 1.06, 0.96) ↔ 착지 시 가로 스쿼시(1.05, 0.94, 1.05)
    const squashMix = (absWave - 0.5) * 2.0 * speedRatio; // -1(착지) ~ +1(도약 정점)
    const tgtSy = 1.0 + squashMix * 0.058;
    const tgtSxz = 1.0 - squashMix * 0.045;
    const sBlend = 1 - Math.exp(-18.0 * safeDt);
    jState.scaleX += (tgtSxz - jState.scaleX) * sBlend;
    jState.scaleY += (tgtSy - jState.scaleY) * sBlend;
    jState.scaleZ += (tgtSxz - jState.scaleZ) * sBlend;
    jState.stepPuffAccum += safeDt * speed;
  } else {
    // 정지 시 숨 쉬기 Idle Breathing + 수평 복귀
    jState.idlePhase += safeDt * 2.6;
    const breath = Math.sin(jState.idlePhase) * 0.018;
    const rBlend = 1 - Math.exp(-16.0 * safeDt);
    jState.bankRoll += (0 - jState.bankRoll) * rBlend;
    jState.sprintPitch += (0 - jState.sprintPitch) * rBlend;
    jState.hopY += (0 - jState.hopY) * rBlend;
    jState.scaleX += (1.0 - breath * 0.5 - jState.scaleX) * rBlend;
    jState.scaleY += (1.0 + breath - jState.scaleY) * rBlend;
    jState.scaleZ += (1.0 - breath * 0.5 - jState.scaleZ) * rBlend;
  }

  // 심해 부스터 대시 시 카메라 FOV 킥 (55 -> 62 -> 55)
  const targetFovKick = opts.isDeepSeaBoost ? 7.0 : 0.0;
  jState.deepSeaFovBoost += (targetFovKick - jState.deepSeaFovBoost) * (1 - Math.exp(-9.0 * safeDt));

  return {
    dx: jState.velX * safeDt,
    dz: jState.velZ * safeDt,
    speed,
    shouldEmitStepPuff: jState.stepPuffAccum >= 1.35 ? ((jState.stepPuffAccum = 0), true) : false
  };
}

/**
 * STEP 1.4: 벽·가구 접촉 시 끼임 없이 표면을 따라 부드럽게 미끄러지는 Wall-Slide Projection
 */
export function projectWallSlideMove(curX, curZ, wantX, wantZ, resolveFn) {
  const full = resolveFn(wantX, wantZ);
  const fullDist = Math.hypot(full.x - curX, full.z - curZ);
  const wantDist = Math.hypot(wantX - curX, wantZ - curZ);
  if (wantDist < 1e-4 || fullDist >= wantDist * 0.88) return full;

  // X축 단독 슬라이드 vs Z축 단독 슬라이드 중 더 많이 전진하는 접선 벡터 채택
  const slideX = resolveFn(wantX, curZ);
  const slideZ = resolveFn(curX, wantZ);
  const dX = Math.hypot(slideX.x - curX, slideX.z - curZ);
  const dZ = Math.hypot(slideZ.x - curX, slideZ.z - curZ);
  if (dX >= dZ && dX > fullDist) return slideX;
  if (dZ > fullDist) return slideZ;
  return full;
}

/**
 * STEP 2.3: 150ms 선입력 버퍼 (Input Buffer) — 모션 종료 직전 터치한 액션이 씹히지 않음
 */
export function createActionInputBuffer(windowMs = 150) {
  let buffered = null;
  let expiresAt = 0;
  return {
    queue(actionType, payload = null) {
      buffered = { actionType, payload };
      expiresAt = performance.now() + windowMs;
    },
    consume() {
      if (!buffered) return null;
      if (performance.now() > expiresAt) {
        buffered = null;
        return null;
      }
      const out = buffered;
      buffered = null;
      return out;
    },
    clear() {
      buffered = null;
      expiresAt = 0;
    }
  };
}

/**
 * STEP 2.2: 자기장 근접 포커스 링 (2.4m 내 최단거리 상호작용 오브젝트 바닥 발광 링)
 */
export function createMagneticFocusRing(T = THREE) {
  const grp = new T.Group();
  grp.name = 'pp_magnetic_focus_ring';
  const outer = new T.Mesh(
    new T.RingGeometry(0.68, 0.84, 32),
    new T.MeshBasicMaterial({ color: '#00F5D4', transparent: true, opacity: 0.82, side: T.DoubleSide, depthWrite: false })
  );
  outer.rotation.x = -Math.PI * 0.5;
  const inner = new T.Mesh(
    new T.RingGeometry(0.46, 0.56, 28),
    new T.MeshBasicMaterial({ color: '#FFE66D', transparent: true, opacity: 0.65, side: T.DoubleSide, depthWrite: false })
  );
  inner.rotation.x = -Math.PI * 0.5;
  grp.add(outer, inner);
  grp.visible = false;

  return {
    group: grp,
    update(targetPos, tSec) {
      if (!targetPos) {
        grp.visible = false;
        return;
      }
      grp.visible = true;
      grp.position.set(targetPos.x, (targetPos.y || 0) + 0.06, targetPos.z);
      const pulse = 1.0 + Math.sin(tSec * 6.5) * 0.08;
      grp.scale.set(pulse, 1, pulse);
      outer.rotation.z = tSec * 1.4;
      inner.rotation.z = -tSec * 2.1;
    }
  };
}

/**
 * STEP 3.3: 슬롯머신 숫자 롤링 애니메이션 (코인/기운/매력도 증감 시 부드럽게 굴러감)
 */
const rollingMap = new WeakMap();
export function animateRollingNumber(el, targetVal, suffix = '') {
  if (!el) return;
  const tgt = Math.floor(Number(targetVal) || 0);
  const prev = rollingMap.get(el);
  if (prev === tgt) return;
  const start = Number.isFinite(prev) ? prev : tgt;
  rollingMap.set(el, tgt);
  if (Math.abs(tgt - start) < 2) {
    el.textContent = `${tgt.toLocaleString('ko-KR')}${suffix}`;
    return;
  }
  const startTs = performance.now();
  const dur = 320;
  const step = (now) => {
    const u = Math.min(1, (now - startTs) / dur);
    const ease = 1 - Math.pow(1 - u, 3);
    const cur = Math.round(start + (tgt - start) * ease);
    el.textContent = `${cur.toLocaleString('ko-KR')}${suffix}`;
    if (u < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * STEP 3.3: 바텀 시트 아래로 스와이프 닫기 제스처 바인더
 */
export function attachBottomSheetSwipeClose(sheetEl, onClose) {
  if (!sheetEl || sheetEl.dataset.swipeBound === '1') return;
  sheetEl.dataset.swipeBound = '1';
  let startY = 0;
  let dragging = false;
  sheetEl.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    if (sheetEl.scrollTop > 4) return;
    startY = e.touches[0].clientY;
    dragging = true;
  }, { passive: true });
  sheetEl.addEventListener('touchmove', (e) => {
    if (!dragging || e.touches.length !== 1) return;
    const dy = e.touches[0].clientY - startY;
    if (dy > 14) {
      sheetEl.style.transform = `translateY(${Math.min(140, dy)}px)`;
    }
  }, { passive: true });
  sheetEl.addEventListener('touchend', (e) => {
    if (!dragging) return;
    dragging = false;
    const endY = e.changedTouches[0]?.clientY ?? startY;
    const dy = endY - startY;
    sheetEl.style.transform = '';
    if (dy > 72) {
      onClose?.();
    }
  }, { passive: true });
}
