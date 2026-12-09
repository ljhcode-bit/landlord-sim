// petit-visual-tutorials.js — v67 STEP 3: 텍스트 도움말 퇴출! 6대 핵심 재미 규칙 3~5초 3D 시범 애니메이션 온보딩
import { renderUIModSvg } from './petit-ui-art.js';
import { formatDialogueHighlightHtml } from './petit-saga-story-data.js';

export const VISUAL_TUTORIAL_CATALOG = [
  {
    id: 'tut_decor_synergy',
    title: '상권 명당 시너지 & 이용료 코인',
    durationSec: 4.5,
    speakerNpcId: 'mungchi',
    speakerName: '해달 대장 뭉치',
    line: '어푸푸! 어울리는 가구를 붙여 놓으면 **명당 +25%**에 이용료까지 쏟아져요!',
    focusTarget: { x: 14.0, y: 1.5, z: -10.0 },
    visualSteps: ['화분 가로등 톡! 배치', '✨ 황금 시너지 빛줄기 연결 (+25%)', '조개 벤치 앉기 ➔ 🪙 +20G 짤랑!']
  },
  {
    id: 'tut_reef_clearing',
    title: '성게 바위 영토 개간 & 보물상자',
    durationSec: 3.5,
    speakerNpcId: 'haeri',
    speakerName: '탐험가 해리',
    line: '대장님! 외곽 [[성게 바위]]를 깨면 황금 부지와 **보물상자**가 나와요!',
    focusTarget: { x: -28.0, y: 1.5, z: -24.0 },
    visualSteps: ['외곽 성게 바위 줌인', '해리 곡괭이 톡! 정화', '✨ 황금 명당 부지 + 보물상자!']
  },
  {
    id: 'tut_deepsea_charge_ult',
    title: '원버튼 1초 차징 작살 & 해류 폭풍',
    durationSec: 4.5,
    speakerNpcId: 'cheoli_smith',
    speakerName: '대장장이 철이',
    line: '작살을 **1초 꾹** 누르면 관통 레이저! 게이지 100%엔 **해류 폭풍**일세!',
    focusTarget: { x: 39.2, y: 1.8, z: -39.2 },
    visualSteps: ['👆 버튼 1초 홀드 ➔ 떼기', '⚡ 물고기 3마리 일직선 관통!', '🌪️ 100% 황금 해류 소용돌이 싹쓸이!']
  },
  {
    id: 'tut_night_rush_combo',
    title: '야간 90초 피크타임 콤보 러시',
    durationSec: 3.5,
    speakerNpcId: 'coco_chef',
    speakerName: '티마스터 코코',
    line: '연속 서빙하면 불꽃이 **x1.5 ➔ FEVER!** 코인이 폭포처럼 쏟아져요♪',
    focusTarget: { x: 14.0, y: 1.6, z: -10.0 },
    visualSteps: ['접시 연속 서빙', '🔥 배수 x1.5 ➔ x3.0 ➔ FEVER!', '🪙 황금 코인 폭포 정산!']
  },
  {
    id: 'tut_star_forge_pity',
    title: '진주 대장간 스타 세공 & 축복 천장',
    durationSec: 3.5,
    speakerNpcId: 'cheoli_smith',
    speakerName: '대장장이 철이',
    line: '모루를 땅! 때리면 **스타 오라**가 뜨고, 미끄러져도 **축복 천장**이 쌓이지!',
    focusTarget: { x: 16.5, y: 1.6, z: 12.0 },
    visualSteps: ['진주 모루 땅! 타격', '⚡ 작살 전기 스타 오라 점등', '🌟 실패 시 축복 천장 게이지 +50%!']
  },
  {
    id: 'tut_aquarium_set',
    title: '수족관 기증 & 해역 세트 공명',
    durationSec: 3.5,
    speakerNpcId: 'haeri',
    speakerName: '탐험가 해리',
    line: '물고기를 [[수족관]]에 넣으면 같은 해역 세트가 빛나며 수익이 **×배수** 돼요!',
    focusTarget: { x: -16.0, y: 1.8, z: -14.0 },
    visualSteps: ['물고기 수조 풍덩! 입수', '✨ 해역 도감 슬롯 황금 연결', '💰 영구 수익 곱연산 발동!']
  }
];

export function createVisualTutorialDirector(ctx = {}) {
  const {
    state,
    camera,
    getWorldAvatarMesh,
    setFieldHUDVisible,
    saveState,
    onCameraFocus
  } = ctx;

  let active = false;
  let activeSpec = null;
  let elapsed = 0;
  let onDoneCb = null;

  function ensureFlags() {
    if (!state) return {};
    if (!state.tutorialSeenFlags || typeof state.tutorialSeenFlags !== 'object') {
      state.tutorialSeenFlags = {};
    }
    return state.tutorialSeenFlags;
  }

  function ensureOverlayDOM() {
    if (typeof document === 'undefined') return null;
    let ov = document.getElementById('pp-visual-tut-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'pp-visual-tut-overlay';
      ov.className = 'pp-visual-tut-overlay hidden';
      ov.innerHTML = `
        <div class="vt-stage-pills" id="vt-stage-pills"></div>
        <div class="vt-touch-ring hidden" id="vt-touch-ring"><span>1초 꾹!</span></div>
        <div class="aq-dialogue-box vt-dialog-card">
          <div class="sd-speaker" id="vt-speaker">해달 대장 뭉치</div>
          <div class="sd-line" id="vt-line"></div>
        </div>
      `;
      document.body.appendChild(ov);
    }
    return ov;
  }

  function setGlobalSkip(show) {
    if (typeof document === 'undefined') return;
    let btn = document.getElementById('global-cutscene-skip-btn');
    if (!btn && show) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'global-cutscene-skip-btn';
      btn.className = 'aq-global-skip-btn aq-btn-3d danger';
      btn.innerHTML = `<span>건너뛰기</span> ${renderUIModSvg('skip', 16)}`;
      document.body.appendChild(btn);
    }
    if (btn) {
      btn.classList.toggle('hidden', !show);
      if (show) btn.onclick = () => finishTutorialNow();
    }
  }

  function restoreAfterTutorial() {
    if (typeof document !== 'undefined') {
      document.getElementById('pp-visual-tut-overlay')?.classList.add('hidden');
      document.getElementById('vt-touch-ring')?.classList.add('hidden');
    }
    setGlobalSkip(false);
    const av = getWorldAvatarMesh?.();
    if (av && (!state || state.currentZone === 'planet')) av.visible = true;
    window.__aquariaUIMode?.setCutscene?.(false);
    setFieldHUDVisible?.(true);
  }

  function finishTutorialNow() {
    if (!active) return;
    const cb = onDoneCb;
    active = false;
    activeSpec = null;
    elapsed = 0;
    onDoneCb = null;
    try {
      restoreAfterTutorial();
    } finally {
      const av = getWorldAvatarMesh?.();
      if (av && (!state || state.currentZone === 'planet')) av.visible = true;
      setFieldHUDVisible?.(true);
    }
    if (typeof cb === 'function') cb();
  }

  function startTutorial(tutorialId, { forceReplay = false, onDone = null } = {}) {
    const spec = VISUAL_TUTORIAL_CATALOG.find((t) => t.id === tutorialId);
    if (!spec) return false;
    const flags = ensureFlags();
    if (!forceReplay && flags[tutorialId]) return false;

    flags[tutorialId] = true;
    saveState?.();

    active = true;
    activeSpec = spec;
    elapsed = 0;
    onDoneCb = onDone;

    // 1인칭 단독 시점 유지: 시범 중 주인공 숨김 + 필드 HUD 숨김 + 최상단 SKIP 표시
    const av = getWorldAvatarMesh?.();
    if (av) av.visible = false;
    window.__aquariaUIMode?.setCutscene?.(true);
    setFieldHUDVisible?.(false);
    setGlobalSkip(true);

    const ov = ensureOverlayDOM();
    if (ov) {
      ov.classList.remove('hidden');
      const sp = ov.querySelector('#vt-speaker');
      const ln = ov.querySelector('#vt-line');
      const pills = ov.querySelector('#vt-stage-pills');
      const ring = ov.querySelector('#vt-touch-ring');
      if (sp) sp.textContent = spec.speakerName;
      if (ln) ln.innerHTML = formatDialogueHighlightHtml(spec.line);
      if (pills) {
        pills.innerHTML = spec.visualSteps.map((s, idx) => `<span class="vt-pill" data-step="${idx}">${s}</span>`).join('');
      }
      if (ring) ring.classList.toggle('hidden', spec.id !== 'tut_deepsea_charge_ult');
    }
    return true;
  }

  function tickVisualTutorial(dt) {
    if (!active || !activeSpec) return false;
    elapsed += Math.min(0.05, Math.max(0.001, dt || 0.016));
    const u = Math.min(1, elapsed / activeSpec.durationSec);

    if (camera && activeSpec.focusTarget) {
      const ft = activeSpec.focusTarget;
      const ang = u * 0.65;
      onCameraFocus?.(ft, ang);
    }
    if (typeof document !== 'undefined') {
      const stepIdx = Math.min(activeSpec.visualSteps.length - 1, Math.floor(u * activeSpec.visualSteps.length));
      document.querySelectorAll('#vt-stage-pills .vt-pill').forEach((el, idx) => {
        el.classList.toggle('active', idx === stepIdx);
      });
    }
    if (elapsed >= activeSpec.durationSec) {
      finishTutorialNow();
    }
    return active;
  }

  return {
    playTutorialIfUnseen: (id, onDone) => startTutorial(id, { forceReplay: false, onDone }),
    replayTutorial: (id, onDone) => startTutorial(id, { forceReplay: true, onDone }),
    finishTutorialNow,
    tickVisualTutorial,
    isActive: () => active,
    getCatalog: () => VISUAL_TUTORIAL_CATALOG
  };
}
