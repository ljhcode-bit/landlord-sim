// petit-saga-story-engine.js — AQUARIA v58 3시즌 메인 스토리 캠페인 · 1인칭 단독 아이컨택 대화 · 잠수 버스 입주 연출 · 첫 만남 명함 · 3종 퀘스트 클리어 시네마틱 · 2·3호 서브돔 증축 통합 엔진
import * as THREE from 'three';
import { instantiateGLB, disposeObject3DTree } from './petit-glb-loader.js';
import { render3DUIIcon, bakeAllGLBUIIcons, trigger3DButtonJellyPop } from './petit-glb-icon-studio.js';
import { renderUIModSvg } from './petit-ui-art.js';
import { createNormalizedRig } from './petit-director-qol.js';
import { playAquariaSynthTone } from './petit-aquaria-social-world.js';
import {
  EAST_SPA_DOME_CENTER,
  EAST_SPA_DOME_RADIUS,
  EAST_SPA_DOOR_POS,
  SOUTH_VIP_DOME_CENTER,
  SOUTH_VIP_DOME_RADIUS,
  SOUTH_VIP_DOOR_POS,
  LEGACY_VAULT_POS,
  ATLANTIS_MONOLITH_POS,
  BUS_STOP_LANDING_POS,
  SAGA_CHARACTER_PROFILES,
  SAGA_EPISODES,
  ensureSagaStoryState,
  getSagaPassiveIncomeMultiplier,
  stripDialogueMarkup,
  formatDialogueHighlightHtml
} from './petit-saga-story-data.js';

function createClosedSignCanvasTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 192;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#5C4033';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#3E2723';
  ctx.lineWidth = 14;
  ctx.strokeRect(8, 8, 496, 176);
  ctx.fillStyle = '#84A98C';
  ctx.beginPath();
  ctx.arc(46, 36, 26, 0, Math.PI * 2);
  ctx.arc(466, 152, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFE8B6';
  ctx.font = 'bold 42px "Jua", "Cafe24Ssurround", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('아쿠아리아 (임시 휴업)', 256, 82);
  ctx.fillStyle = '#FF9F9B';
  ctx.font = 'bold 24px "Jua", sans-serif';
  ctx.fillText('압류 예정 · 관리인 급구', 256, 138);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSagaStoryEngine(ctx) {
  const {
    THREE: T,
    scene,
    camera,
    camRig,
    state,
    player,
    getWorldGroup,
    getWorldAvatarMesh,
    getLivingNPCs,
    getNpcEntities,
    getTerrainHeightWorld,
    setFieldHUDVisible,
    closeAllExclusiveDrawers,
    rebuildWorld,
    updateHUD,
    saveState,
    showToast,
    triggerPlayerAction,
    spawnBurst,
    spawnShockwaveRing,
    addCoins
  } = ctx;

  ensureSagaStoryState(state);

  const sagaWorldGroup = new T.Group();
  sagaWorldGroup.name = 'AquariaSagaWorldGroup';

  const sagaNpcs = []; // { id, profile, mesh, x, z, yaw }
  let repoSubMesh = null;
  let legacyVaultMesh = null;
  let atlantisMonolithMesh = null;
  let eastSpaDomeGroup = null;
  let southVipDomeGroup = null;
  let footGuideArrowGroup = null;
  let footGuideTimer = 0;
  let footGuideTarget = null;

  // ==================== 1) 최상단 전역 건너뛰기(#global-cutscene-skip-btn) & 연출 상태 머신 ====================
  const soloDialogue = {
    active: false,
    npcId: null,
    speakerMesh: null,
    tempSpawnedMesh: null,
    savedVisMap: new Map(),
    lines: [],
    idx: 0,
    onDone: null,
    firstMeetTimer: 0,
    motionKind: 'hat_bow',
    sirenLight: null
  };

  const busArrival = {
    active: false,
    elapsed: 0,
    duration: 6.0,
    npcId: null,
    busMesh: null,
    npcMesh: null,
    onDone: null
  };

  const questClear = {
    active: false,
    variant: 'normal_trophy',
    elapsed: 0,
    duration: 2.2,
    doorPos: null,
    onDone: null
  };

  function getActiveEpisode() {
    const s = ensureSagaStoryState(state);
    return SAGA_EPISODES.find((ep) => !s.completedEpisodes.includes(ep.id)) || null;
  }

  function isNpcUnlockedBySaga(npcId) {
    if (state.devMode) return true;
    const s = ensureSagaStoryState(state);
    if (npcId === 'mungchi') return true;
    if (npcId === 'haeri') return s.unlockedResidents.includes('haeri') || s.completedEpisodes.includes('s1_ep1');
    if (npcId === 'dori' || npcId === 'cheoli_smith' || npcId === 'coco_chef') {
      return s.unlockedResidents.includes('coco_chef') || s.completedEpisodes.includes('s1_ep2');
    }
    if (npcId === 'kang_shark') return s.completedEpisodes.includes('s1_ep3');
    if (npcId === 'bella') return s.completedEpisodes.includes('s2_ep1');
    if (npcId === 'don_octo') return s.completedEpisodes.includes('s2_ep2');
    if (npcId === 'leblanc') return s.completedEpisodes.includes('s2_ep3');
    return s.unlockedResidents.includes(npcId);
  }

  function isAnySagaCinematicActive() {
    return soloDialogue.active || busArrival.active || questClear.active;
  }

  function showGlobalSkipBtn(show, onClickCb = null) {
    let btn = document.getElementById('global-cutscene-skip-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'global-cutscene-skip-btn';
      btn.className = 'aq-global-skip-btn aq-btn-3d danger hidden';
      btn.innerHTML = `<span>건너뛰기</span> ${renderUIModSvg('skip', 16)}`;
      document.body.appendChild(btn);
    }
    btn.classList.toggle('hidden', !show);
    btn.onclick = onClickCb || (() => skipActiveSagaScene());
  }

  function skipActiveSagaScene() {
    if (soloDialogue.active) {
      closeSoloDialogue(true);
    } else if (busArrival.active) {
      finishBusArrivalNow();
    } else if (questClear.active) {
      finishQuestClearNow();
    }
  }

  // ==================== 2) 1인칭 단독 아이컨택 대화 & 첫 만남 명함 배너 DOM ====================
  function mountSagaDOM() {
    const gc = document.getElementById('game-container') || document.body;

    // 1) 좌상단 미니멀 1줄 스토리 목표 카드
    if (!document.getElementById('pp-saga-mini-bar')) {
      const bar = document.createElement('button');
      bar.type = 'button';
      bar.id = 'pp-saga-mini-bar';
      bar.className = 'pp-saga-mini-bar ingame-hud-element';
      bar.innerHTML = `
        <span class="sg-ico">${render3DUIIcon('chapter_crest', 24)}</span>
        <span class="sg-txt" id="pp-saga-mini-txt">시즌 1-1화: 강상어의 1차 이자 갚기 (0 / 1,500 코인)</span>
        <span class="sg-cta hidden" id="pp-saga-mini-cta">완료하기!</span>
      `;
      bar.addEventListener('click', (e) => {
        e.stopPropagation();
        trigger3DButtonJellyPop(bar);
        handleMiniBarClick();
      });
      gc.appendChild(bar);
    }

    // 2) 1인칭 단독 대화창 + 첫 만남 해양 스탬프 명함 배너 + 깨알 계약서 도장 모달 + 퀘스트 클리어 리본/스탬프 + 이야기 수첩 모달
    if (!document.getElementById('pp-saga-overlay-root')) {
      const wrap = document.createElement('div');
      wrap.id = 'pp-saga-overlay-root';
      wrap.innerHTML = `
        <!-- STEP 3: 첫 만남 해양 스탬프 명함 배너 -->
        <div id="pp-saga-nameplate" class="pp-saga-nameplate hidden">
          <div class="np-badge" id="pp-saga-np-role">전임 촌장 대행</div>
          <div class="np-name" id="pp-saga-np-name">해달 대장 뭉치</div>
          <div class="np-quote" id="pp-saga-np-quote">"어푸푸, 도장 찍었으니 무르기 없기라구요오!"</div>
        </div>

        <!-- STEP 2: 잠수 버스 도착 공지 배너 -->
        <div id="pp-saga-bus-banner" class="pp-saga-bus-banner hidden">
          <span class="ico">${render3DUIIcon('van', 28)}</span>
          <strong id="pp-saga-bus-txt">빵빠앙~ 부두에 노란 잠수 버스가 도착했습니다!</strong>
        </div>

        <!-- 1인칭 단독 정면 대화창 -->
        <div id="pp-saga-solo-dialog" class="pp-saga-solo-dialog hidden">
          <div class="sd-card" id="pp-saga-sd-card">
            <div class="sd-speaker" id="pp-saga-sd-speaker">해달 대장 뭉치</div>
            <div class="sd-line" id="pp-saga-sd-line"></div>
            <div class="sd-hint">터치하여 계속 ▼</div>
          </div>
        </div>

        <!-- STEP 1.2: 돋보기 깨알 계약서 도장 찍기 모달 -->
        <div id="pp-saga-contract-modal" class="pp-saga-contract-modal hidden">
          <div class="ct-paper">
            <div class="ct-kicker">★ 아쿠아리아 해저 펜트하우스 평생 무료 숙박권 ★</div>
            <h3>입주 및 시설 인수 확인서</h3>
            <p class="ct-body">당첨자는 바닷속 크리스탈 수족관 『아쿠아리아』의 영구 숙박 및 소유권을 무상으로 인수합니다.</p>
            <div class="ct-magnifier">
              <span class="mag-tag">🔍 돋보기 확대 · 깨알 약관 제74조</span>
              <p>※ 단, 전임 문어 촌장이 메갈로 캐피탈(강상어 지점장)에 남긴 어항 대출 원금 및 1차 이자 1,500 코인은 도장 날인과 동시에 100% 승계됩니다.</p>
            </div>
            <div class="ct-stamp-mark hidden" id="pp-saga-stamp-mark">${render3DUIIcon('starfish_stamp', 34)} <span>인수 승인</span></div>
            <button type="button" id="pp-saga-sign-btn" class="ct-sign-btn">${render3DUIIcon('starfish_stamp', 22)} 도장 꾹— 찍고 입주하기!</button>
          </div>
        </div>

        <!-- STEP 4: 퀘스트 클리어 리본 & M&A 황금 인장 오버레이 -->
        <div id="pp-saga-clear-overlay" class="pp-saga-clear-overlay hidden">
          <div class="qc-ribbon">
            <div class="qc-kicker">${render3DUIIcon('shell_trophy', 30)} <span>QUEST CLEAR! 임무 완료</span> ${render3DUIIcon('shell_trophy', 30)}</div>
            <h2 id="pp-saga-qc-title">1차 이자 상환 & 서쪽 온실 개방!</h2>
            <p id="pp-saga-qc-sub">노란 잠수 버스 1호가 도착해 탐험가 해리가 합류합니다!</p>
          </div>
          <div class="qc-ma-stamp hidden" id="pp-saga-ma-stamp">${render3DUIIcon('ma_stamp', 40)} <span id="pp-saga-ma-stamp-txt">M&A 인수합병 완료!</span></div>
        </div>

        <!-- STEP 8: 스마트폰 [📖 바다 이야기 수첩] 모달 -->
        <div id="pp-saga-notebook-modal" class="aq-social-modal-backdrop hidden">
          <div class="aq-social-modal-card pp-saga-nb-card">
            <div class="aq-modal-header" style="background:linear-gradient(135deg,#0B4F6C,#01BAEF);">
              <div class="ttl">
                ${render3DUIIcon('encyclopedia', 28)}
                <div>
                  <h3>아쿠아리아 바다 이야기 수첩</h3>
                  <small id="pp-saga-nb-sub">시즌 1 · 강상어 참교육 & 폐업 어항 부활</small>
                </div>
              </div>
              <button type="button" id="pp-saga-nb-close" class="aq-x-btn">닫기</button>
            </div>
            <div class="pp-saga-nb-tabs">
              <button type="button" class="nb-tab active" data-nb-tab="episodes">에피소드 일지</button>
              <button type="button" class="nb-tab" data-nb-tab="codex">입주 주민 & M&A 인물 도감</button>
              <button type="button" class="nb-tab" data-nb-tab="prestige">제2해역 프랜차이즈</button>
            </div>
            <div class="aq-modal-body pp-saga-nb-body" id="pp-saga-nb-body"></div>
          </div>
        </div>
      `;
      gc.appendChild(wrap);

      document.getElementById('pp-saga-sd-card')?.addEventListener('click', (e) => {
        e.stopPropagation();
        advanceSoloDialogue();
      });
      document.getElementById('pp-saga-sign-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        handleContractStampSign();
      });
      document.getElementById('pp-saga-nb-close')?.addEventListener('click', () => closeSagaNotebookModal());
      document.getElementById('pp-saga-notebook-modal')?.addEventListener('pointerdown', (e) => {
        if (e.target.id === 'pp-saga-notebook-modal') closeSagaNotebookModal();
      });
      wrap.querySelectorAll('[data-nb-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          wrap.querySelectorAll('[data-nb-tab]').forEach((b) => b.classList.toggle('active', b === btn));
          renderSagaNotebookTab(btn.dataset.nbTab || 'episodes');
        });
      });
    }

    bakeAllGLBUIIcons(false);
    refreshSagaMiniBar();
  }

  // ==================== 3) 1인칭 단독 아이컨택 시점 전환 + 비화자·주인공 100% 숨김 ====================
  function hideAllActorsExcept(activeMesh) {
    soloDialogue.savedVisMap.clear();
    const av = getWorldAvatarMesh?.();
    if (av) {
      soloDialogue.savedVisMap.set(av, av.visible);
      av.visible = false;
    }
    for (const n of (getLivingNPCs?.() || [])) {
      if (n?.mesh && n.mesh !== activeMesh) {
        soloDialogue.savedVisMap.set(n.mesh, n.mesh.visible);
        n.mesh.visible = false;
      }
    }
    for (const n of (getNpcEntities?.() || [])) {
      if (n?.mesh && n.mesh !== activeMesh) {
        soloDialogue.savedVisMap.set(n.mesh, n.mesh.visible);
        n.mesh.visible = false;
      }
    }
    for (const n of sagaNpcs) {
      if (n?.mesh && n.mesh !== activeMesh) {
        soloDialogue.savedVisMap.set(n.mesh, n.mesh.visible);
        n.mesh.visible = false;
      }
    }
    if (activeMesh) {
      soloDialogue.savedVisMap.set(activeMesh, activeMesh.visible);
      activeMesh.visible = true;
    }
  }

  function restoreHiddenActors() {
    for (const [m, wasVis] of soloDialogue.savedVisMap.entries()) {
      if (m) m.visible = wasVis;
    }
    soloDialogue.savedVisMap.clear();
    applyPopulationGatekeeperVisibility();
  }

  function findSpeakerMeshByNpcId(npcId) {
    const live = (getLivingNPCs?.() || []).find((n) => n.id === npcId);
    if (live?.mesh) return live.mesh;
    const sg = sagaNpcs.find((n) => n.id === npcId);
    if (sg?.mesh) return sg.mesh;
    return null;
  }

  function openSoloFirstPersonDialogue({ npcId, lines, forceFirstMeet = false, onDone = null }) {
    const s = ensureSagaStoryState(state);
    const prof = SAGA_CHARACTER_PROFILES[npcId] || SAGA_CHARACTER_PROFILES.mungchi;
    const isMA = (npcId === 'kang_shark' && s.completedEpisodes.includes('s1_ep3'))
      || (npcId === 'bella' && s.completedEpisodes.includes('s2_ep1'))
      || (npcId === 'don_octo' && s.completedEpisodes.includes('s2_ep2'))
      || (npcId === 'leblanc' && s.completedEpisodes.includes('s2_ep3'));

    const isFirstMeet = forceFirstMeet || !s.firstMetFlags[npcId];
    if (isFirstMeet) {
      s.firstMetFlags[npcId] = true;
      saveState?.();
    }

    closeAllExclusiveDrawers?.('saga_dialogue');
    window.__aquariaUIMode?.setDialogue?.(true);
    setFieldHUDVisible?.(false);

    let spMesh = findSpeakerMeshByNpcId(npcId);
    let tempSpawned = null;
    if (!spMesh) {
      const glbKey = (isMA && prof.glbKeyAfterMA) ? prof.glbKeyAfterMA : prof.glbKey;
      const rig = createNormalizedRig(glbKey, { anchorBottom: true });
      tempSpawned = rig?.root || instantiateGLB(glbKey, 1.0)?.wrapper || new T.Group();
      const tx = player.pos.x + Math.sin(player.facingYaw) * 2.2;
      const tz = player.pos.z + Math.cos(player.facingYaw) * 2.2;
      tempSpawned.position.set(tx, getTerrainHeightWorld(tx, tz), tz);
      tempSpawned.rotation.y = Math.atan2(player.pos.x - tx, player.pos.z - tz);
      sagaWorldGroup.add(tempSpawned);
      spMesh = tempSpawned;
    }

    hideAllActorsExcept(spMesh);

    soloDialogue.active = true;
    soloDialogue.npcId = npcId;
    soloDialogue.speakerMesh = spMesh;
    soloDialogue.tempSpawnedMesh = tempSpawned;
    soloDialogue.lines = Array.isArray(lines) && lines.length > 0
      ? lines
      : (isMA && prof.afterMALines ? prof.afterMALines : prof.firstMeetLines);
    soloDialogue.idx = 0;
    soloDialogue.onDone = onDone;
    soloDialogue.firstMeetTimer = isFirstMeet ? 3.2 : 0;
    soloDialogue.motionKind = prof.motionKind || 'hat_bow';

    // 강상어 첫 대면 시 붉은 싸이렌 림라이트!
    if (soloDialogue.sirenLight) {
      scene.remove(soloDialogue.sirenLight);
      soloDialogue.sirenLight = null;
    }
    const rimCol = new T.Color(prof.rimHex || '#FFD166');
    soloDialogue.sirenLight = new T.PointLight(rimCol, isFirstMeet ? 2.8 : 1.4, 8);
    soloDialogue.sirenLight.position.set(spMesh.position.x, spMesh.position.y + 1.6, spMesh.position.z + 1.0);
    scene.add(soloDialogue.sirenLight);

    // STEP 3: 첫 만남 전용 해양 스탬프 명함 배너 표시!
    const npEl = document.getElementById('pp-saga-nameplate');
    if (npEl) {
      document.getElementById('pp-saga-np-role').textContent = (isMA && prof.roleTitleAfterMA) ? prof.roleTitleAfterMA : prof.roleTitle;
      document.getElementById('pp-saga-np-name').textContent = prof.name;
      document.getElementById('pp-saga-np-quote').textContent = (isMA && prof.quoteAfterMA) ? prof.quoteAfterMA : prof.quote;
      npEl.style.setProperty('--np-accent', prof.accentHex || '#00B4D8');
      npEl.classList.toggle('hidden', !isFirstMeet);
    }

    const spEl = document.getElementById('pp-saga-sd-speaker');
    if (spEl) spEl.textContent = prof.name;
    soloDialogue.rawMarkupLine = soloDialogue.lines[0] || '';
    soloDialogue.typewriterFullText = stripDialogueMarkup(soloDialogue.rawMarkupLine);
    soloDialogue.typewriterChars = 0;
    soloDialogue.typewriterAccum = 0;
    const lnEl = document.getElementById('pp-saga-sd-line');
    if (lnEl) lnEl.textContent = soloDialogue.typewriterFullText.slice(0, 1);
    document.getElementById('pp-saga-solo-dialog')?.classList.remove('hidden');

    playAquariaSynthTone(isFirstMeet ? 'bubble_pop' : 'ui_click', isFirstMeet ? 660 : 520, 0, 0.16);
    showGlobalSkipBtn(true, () => closeSoloDialogue(true));
  }

  function finishTypewriterNow() {
    if (!soloDialogue.typewriterFullText) return false;
    if (soloDialogue.typewriterChars < soloDialogue.typewriterFullText.length) {
      soloDialogue.typewriterChars = soloDialogue.typewriterFullText.length;
      const lnEl = document.getElementById('pp-saga-sd-line');
      if (lnEl) lnEl.innerHTML = formatDialogueHighlightHtml(soloDialogue.rawMarkupLine || soloDialogue.typewriterFullText);
      return true;
    }
    return false;
  }

  function advanceSoloDialogue() {
    if (!soloDialogue.active) return;
    // 1st tap: 타이핑 중이면 현재 대사 즉시 전체 출력(키워드 하이라이트 포함)! 2nd tap: 다음 대사로 이동!
    if (finishTypewriterNow()) {
      playAquariaSynthTone('ui_click', 520, 0, 0.05);
      return;
    }
    if (soloDialogue.idx < soloDialogue.lines.length - 1) {
      soloDialogue.idx++;
      soloDialogue.rawMarkupLine = soloDialogue.lines[soloDialogue.idx] || '';
      soloDialogue.typewriterFullText = stripDialogueMarkup(soloDialogue.rawMarkupLine);
      soloDialogue.typewriterChars = 0;
      soloDialogue.typewriterAccum = 0;
      const lnEl = document.getElementById('pp-saga-sd-line');
      if (lnEl) lnEl.textContent = soloDialogue.typewriterFullText.slice(0, 1);
      playAquariaSynthTone('ui_click', 580, 0, 0.08);
    } else {
      closeSoloDialogue(true);
    }
  }

  function ensurePlayerAndWorldVisibleAfterCutscene() {
    const contractOpen = typeof document !== 'undefined' && !document.getElementById('pp-saga-contract-modal')?.classList.contains('hidden');
    if (soloDialogue.active || busArrival.active || questClear.active || contractOpen) return;
    const av = getWorldAvatarMesh?.();
    if (av && state.currentZone === 'planet') av.visible = true;
    applyPopulationGatekeeperVisibility();
    showGlobalSkipBtn(false);
    window.__aquariaUIMode?.setDialogue?.(false);
    window.__aquariaUIMode?.setCutscene?.(false);
    setFieldHUDVisible?.(true);
  }

  function closeSoloDialogue(runCb = true) {
    if (!soloDialogue.active) return;
    const cb = soloDialogue.onDone;
    soloDialogue.active = false;
    soloDialogue.onDone = null;
    soloDialogue.firstMeetTimer = 0;

    try {
      if (soloDialogue.tempSpawnedMesh) {
        sagaWorldGroup.remove(soloDialogue.tempSpawnedMesh);
        disposeObject3DTree(soloDialogue.tempSpawnedMesh);
        soloDialogue.tempSpawnedMesh = null;
      }
      if (soloDialogue.sirenLight) {
        scene.remove(soloDialogue.sirenLight);
        soloDialogue.sirenLight = null;
      }
      if (soloDialogue.speakerMesh) {
        soloDialogue.speakerMesh.rotation.z = 0;
      }
      soloDialogue.speakerMesh = null;

      document.getElementById('pp-saga-solo-dialog')?.classList.add('hidden');
      document.getElementById('pp-saga-nameplate')?.classList.add('hidden');
    } finally {
      restoreHiddenActors();
      ensurePlayerAndWorldVisibleAfterCutscene();
    }

    if (runCb && typeof cb === 'function') {
      try { cb(); } finally { ensurePlayerAndWorldVisibleAfterCutscene(); }
    }
  }

  // ==================== 4) STEP 1.2: 프롤로그 깨알 계약서 도장 & 강상어 1차 협박 시퀀스 ====================
  function triggerPrologueMungchiContractSequence() {
    const s = ensureSagaStoryState(state);
    if (s.prologueContractSigned) return;

    openSoloFirstPersonDialogue({
      npcId: 'mungchi',
      forceFirstMeet: true,
      onDone: () => {
        window.__aquariaUIMode?.setCutscene?.(true);
        setFieldHUDVisible?.(false);
        document.getElementById('pp-saga-stamp-mark')?.classList.add('hidden');
        document.getElementById('pp-saga-contract-modal')?.classList.remove('hidden');
        showGlobalSkipBtn(true, () => handleContractStampSign());
      }
    });
  }

  let contractSigningInProgress = false;
  function handleContractStampSign() {
    if (contractSigningInProgress) return;
    contractSigningInProgress = true;
    const s = ensureSagaStoryState(state);
    const modal = document.getElementById('pp-saga-contract-modal');
    const stamp = document.getElementById('pp-saga-stamp-mark');
    if (stamp) stamp.classList.remove('hidden');
    playAquariaSynthTone('puffer_boom', 140, 0, 0.24);
    s.prologueContractSigned = true;
    saveState?.();

    setTimeout(() => {
      try {
        modal?.classList.add('hidden');
        if (!s.kangThreatSeen) {
          s.kangThreatSeen = true;
          saveState?.();
          openSoloFirstPersonDialogue({
            npcId: 'kang_shark',
            forceFirstMeet: true,
            onDone: () => {
              showToast('🦈 강상어가 검은 압류 잠수함을 타고 어항 바깥으로 물러났습니다! 1차 이자 1,500 코인을 모아 갚아 주세요!');
              refreshSagaMiniBar();
              rebuildSagaWorldProps();
            }
          });
        } else {
          ensurePlayerAndWorldVisibleAfterCutscene();
          refreshSagaMiniBar();
        }
      } finally {
        contractSigningInProgress = false;
      }
    }, 520);
  }

  // ==================== 5) STEP 2: 잠수 버스 신규 NPC 도착 입주 애니메이션 (6초) ====================
  function playBusArrivalCutscene(npcId, onDone = null) {
    const prof = SAGA_CHARACTER_PROFILES[npcId];
    if (!prof) {
      onDone?.();
      return;
    }
    const s = ensureSagaStoryState(state);
    if (!s.unlockedResidents.includes(npcId)) s.unlockedResidents.push(npcId);
    if (npcId === 'coco_chef' && !s.unlockedResidents.includes('cheoli_smith')) {
      s.unlockedResidents.push('cheoli_smith');
    }
    saveState?.();

    closeAllExclusiveDrawers?.('bus_arrival');
    window.__aquariaUIMode?.setCutscene?.(true);
    setFieldHUDVisible?.(false);

    const isLuxury = npcId === 'bella' || npcId === 'don_octo' || npcId === 'leblanc';
    const busKey = npcId === 'kang_shark' ? 'prop_shark_repo_sub' : 'bus_submarine_chibi';
    const busRig = createNormalizedRig(busKey, { anchorBottom: true });
    const busMesh = busRig?.root || instantiateGLB(busKey, 1.0)?.wrapper || new T.Group();
    busMesh.position.set(BUS_STOP_LANDING_POS.x + 28, 12.0, BUS_STOP_LANDING_POS.z - 22);
    sagaWorldGroup.add(busMesh);

    const npcGlb = (npcId === 'kang_shark' && prof.glbKeyAfterMA) ? prof.glbKeyAfterMA : prof.glbKey;
    const npcRig = createNormalizedRig(npcGlb, { anchorBottom: true });
    const npcMesh = npcRig?.root || instantiateGLB(npcGlb, 1.0)?.wrapper || new T.Group();
    npcMesh.position.set(BUS_STOP_LANDING_POS.x - 1.2, getTerrainHeightWorld(BUS_STOP_LANDING_POS.x - 1.2, BUS_STOP_LANDING_POS.z + 1.8), BUS_STOP_LANDING_POS.z + 1.8);
    npcMesh.visible = false;
    sagaWorldGroup.add(npcMesh);

    busArrival.active = true;
    busArrival.elapsed = 0;
    busArrival.duration = 6.0;
    busArrival.npcId = npcId;
    busArrival.busMesh = busMesh;
    busArrival.npcMesh = npcMesh;
    busArrival.onDone = onDone;

    const banner = document.getElementById('pp-saga-bus-banner');
    const bTxt = document.getElementById('pp-saga-bus-txt');
    if (bTxt) {
      bTxt.textContent = isLuxury
        ? `빵빠앙~ 🫧 럭셔리 리무진 잠수함을 타고 「${prof.name}」이(가) 도착했습니다!`
        : npcId === 'kang_shark'
          ? `빵빠앙~ 🫧 개조된 배달 셔틀을 타고 앞치마 차림의 「${prof.name}」이(가) 합류했습니다!`
          : `빵빠앙~ 🫧 부두에 노란 잠수 버스가 도착해 「${prof.name}」이(가) 내렸습니다!`;
    }
    banner?.classList.remove('hidden');
    playAquariaSynthTone('bubble_pop', 523.25, 0, 0.25);
    setTimeout(() => playAquariaSynthTone('bubble_pop', 659.25, 0, 0.30), 220);
    showGlobalSkipBtn(true, () => finishBusArrivalNow());
  }

  function finishBusArrivalNow() {
    if (!busArrival.active) return;
    const npcId = busArrival.npcId;
    const cb = busArrival.onDone;
    busArrival.active = false;
    busArrival.onDone = null;

    try {
      if (busArrival.busMesh) {
        sagaWorldGroup.remove(busArrival.busMesh);
        disposeObject3DTree(busArrival.busMesh);
        busArrival.busMesh = null;
      }
      if (busArrival.npcMesh) {
        sagaWorldGroup.remove(busArrival.npcMesh);
        disposeObject3DTree(busArrival.npcMesh);
        busArrival.npcMesh = null;
      }
      document.getElementById('pp-saga-bus-banner')?.classList.add('hidden');
      rebuildSagaWorldProps();
    } finally {
      ensurePlayerAndWorldVisibleAfterCutscene();
    }

    // 버스 도착 직후 새 주민과 바로 첫 만남 인사 연결!
    openSoloFirstPersonDialogue({
      npcId,
      forceFirstMeet: true,
      onDone: () => {
        refreshSagaMiniBar();
        cb?.();
      }
    });
  }

  // ==================== 6) STEP 4: 3종 퀘스트 클리어 전용 3D 애니메이션 ====================
  function playQuestClearCinematic(ep, onDone = null) {
    closeAllExclusiveDrawers?.('quest_clear');
    window.__aquariaUIMode?.setCutscene?.(true);
    setFieldHUDVisible?.(false);

    const ov = document.getElementById('pp-saga-clear-overlay');
    const titleEl = document.getElementById('pp-saga-qc-title');
    const subEl = document.getElementById('pp-saga-qc-sub');
    const stampEl = document.getElementById('pp-saga-ma-stamp');
    if (titleEl) titleEl.textContent = ep.clearTitle || ep.title;
    if (subEl) subEl.textContent = ep.clearSub || '';

    const variant = ep.clearVariant || 'normal_trophy';
    if (stampEl) {
      const stampTxt = document.getElementById('pp-saga-ma-stamp-txt');
      if (stampTxt) stampTxt.textContent = ep.clearStampText || 'M&A 인수합병 완료!';
      else stampEl.textContent = ep.clearStampText || 'M&A 인수합병 완료!';
      stampEl.classList.toggle('hidden', variant !== 'debt_ma_stamp');
    }
    ov?.classList.remove('hidden');

    questClear.active = true;
    questClear.variant = variant;
    questClear.elapsed = 0;
    questClear.duration = variant === 'facility_door' ? 3.8 : (variant === 'debt_ma_stamp' ? 3.0 : 2.2);
    questClear.doorPos = ep.clearDoorPos || null;
    questClear.onDone = onDone;

    if (variant === 'normal_trophy') {
      triggerPlayerAction?.('pickup_celebrate', 1.4);
      spawnBurst?.(new T.Vector3(player.pos.x, player.pos.y + 1.4, player.pos.z), '#FFD166', 28);
      spawnShockwaveRing?.(player.pos, '#00F5D4', 0.4, 4.5, 1.0, 0.12);
    } else if (variant === 'facility_door' && ep.clearDoorPos) {
      const dp = new T.Vector3(ep.clearDoorPos.x, 1.6, ep.clearDoorPos.z);
      spawnBurst?.(dp, '#FFD166', 34);
      spawnBurst?.(dp, '#72EFDD', 26);
      spawnShockwaveRing?.(new T.Vector3(dp.x, 0.1, dp.z), '#FFD166', 0.5, 6.8, 1.2, 0.14);
    } else if (variant === 'debt_ma_stamp') {
      spawnBurst?.(new T.Vector3(player.pos.x, player.pos.y + 1.5, player.pos.z), '#FFD166', 36);
      spawnShockwaveRing?.(player.pos, '#FFD166', 0.4, 7.2, 1.1, 0.14);
    }

    // 경쾌한 승전보 화음
    playAquariaSynthTone('bubble_pop', 523.25, 0, 0.22);
    setTimeout(() => playAquariaSynthTone('bubble_pop', 659.25, 0, 0.22), 140);
    setTimeout(() => playAquariaSynthTone('bubble_pop', 783.99, 0, 0.28), 280);
    setTimeout(() => playAquariaSynthTone('bubble_pop', 1046.5, 0, 0.36), 430);

    showGlobalSkipBtn(true, () => finishQuestClearNow());
  }

  function finishQuestClearNow() {
    if (!questClear.active) return;
    const cb = questClear.onDone;
    questClear.active = false;
    questClear.onDone = null;
    try {
      document.getElementById('pp-saga-clear-overlay')?.classList.add('hidden');
    } finally {
      ensurePlayerAndWorldVisibleAfterCutscene();
    }
    if (typeof cb === 'function') {
      try { cb(); } finally { ensurePlayerAndWorldVisibleAfterCutscene(); }
    }
  }

  // ==================== 7) 에피소드 다중 성장 축 진행 체크 · 소급 판정(retroactiveQuestCheck) & 완료 실행 ====================
  function computeVillageCharmStars() {
    const placed = Array.isArray(state.planetPlaced) ? state.planetPlaced.length : 0;
    const treeLv = Math.max(1, state.worldTree?.level || 1);
    const aqSpecies = state.socialAquaria?.donatedSpecies?.length || 0;
    const extraDomes = (state.saga?.eastSpaDomeUnlocked ? 2 : 0) + (state.saga?.southVipDomeUnlocked ? 3 : 0);
    return Math.min(20, Math.floor(treeLv * 0.5 + placed * 0.2 + aqSpecies * 0.35 + extraDomes));
  }

  function getMaxStarForgeLevel() {
    const lvls = Object.values(state.hyperAddiction?.starForgeLevels || {});
    return lvls.length ? Math.max(...lvls.map((v) => Number(v) || 0)) : 0;
  }

  function checkEpisodeReady(ep) {
    if (!ep) return false;
    if (state.devMode) return true;
    const s = ensureSagaStoryState(state);
    if (ep.targetFishCount && ep.targetFishCount > 0) {
      const fishDone = (s.sagaFishCaught || 0) >= ep.targetFishCount || (state.gatherStats?.fish || 0) >= ep.targetFishCount;
      if (!fishDone) return false;
    }
    if (ep.targetCoins && ep.targetCoins > 0) {
      if ((Number(state.coins) || 0) < ep.targetCoins) return false;
    }
    if (ep.reqCharmStars && computeVillageCharmStars() < ep.reqCharmStars) return false;
    if (ep.reqStarForgeLv && getMaxStarForgeLevel() < ep.reqStarForgeLv) return false;
    if (ep.reqNightRushRevenue && (state.hyperAddiction?.bestNightRushRevenue || 0) < ep.reqNightRushRevenue) return false;
    if (ep.reqAquariumSpecies && (state.socialAquaria?.donatedSpecies?.length || 0) < ep.reqAquariumSpecies) return false;
    if (ep.reqBossCount && (state.hyperAddiction?.defeatedBossIds?.length || 0) < ep.reqBossCount) return false;
    return true;
  }

  let lastRetroNotifiedEpId = '';
  function retroactiveQuestCheck() {
    const ep = getActiveEpisode();
    if (!ep) return false;
    if (checkEpisodeReady(ep) && lastRetroNotifiedEpId !== ep.id) {
      lastRetroNotifiedEpId = ep.id;
      showToast(`✨ [${ep.title}] 목표 조건을 이미 달성했습니다! 좌상단 목표 바를 눌러 바로 완료하세요!`);
      return true;
    }
    return false;
  }

  let episodeCompletingLock = false;
  function completeCurrentEpisode() {
    if (episodeCompletingLock) return false;
    const ep = getActiveEpisode();
    if (!ep || !checkEpisodeReady(ep)) return false;
    episodeCompletingLock = true;
    setTimeout(() => { episodeCompletingLock = false; }, 500);
    const s = ensureSagaStoryState(state);

    if (!state.devMode && ep.payCostOnClear > 0) {
      if ((state.coins || 0) < ep.payCostOnClear) {
        showToast(`코인이 부족해요! (${Math.floor(state.coins || 0).toLocaleString()} / ${ep.payCostOnClear.toLocaleString()} 코인)`);
        return false;
      }
      state.coins = Math.max(0, (state.coins || 0) - ep.payCostOnClear);
    }

    s.completedEpisodes.push(ep.id);
    if (ep.id === 's1_ep1') {
      if (!s.unlockedResidents.includes('haeri')) s.unlockedResidents.push('haeri');
    } else if (ep.id === 's1_ep2') {
      if (!s.unlockedResidents.includes('coco_chef')) s.unlockedResidents.push('coco_chef');
      if (!s.unlockedResidents.includes('cheoli_smith')) s.unlockedResidents.push('cheoli_smith');
      s.touristBusUnlocked = true;
    } else if (ep.id === 's1_ep3') {
      s.villageRemodeled = true;
      s.season = Math.max(s.season, 2);
      if (!s.unlockedResidents.includes('kang_shark')) s.unlockedResidents.push('kang_shark');
    } else if (ep.id === 's2_ep1') {
      s.eastSpaDomeUnlocked = true;
      if (!s.unlockedResidents.includes('bella')) s.unlockedResidents.push('bella');
    } else if (ep.id === 's2_ep2') {
      if (!s.unlockedResidents.includes('don_octo')) s.unlockedResidents.push('don_octo');
    } else if (ep.id === 's2_ep3') {
      s.southVipDomeUnlocked = true;
      s.season = Math.max(s.season, 3);
      if (!s.unlockedResidents.includes('leblanc')) s.unlockedResidents.push('leblanc');
    } else if (ep.id === 's3_ep1') {
      s.atlantisSealOpened = true;
    }

    // 보상 지급
    if (ep.rewardCoins > 0) {
      if (typeof addCoins === 'function') addCoins(ep.rewardCoins);
      else state.coins = (state.coins || 0) + ep.rewardCoins;
    }
    if (ep.rewardDew > 0) {
      state.inventory = state.inventory || {};
      state.inventory.pearl_dew = (state.inventory.pearl_dew || 0) + ep.rewardDew;
    }

    ensureSagaStoryState(state);
    saveState?.();
    rebuildWorld?.();
    updateHUD?.();
    refreshSagaMiniBar();

    playQuestClearCinematic(ep, () => {
      if (ep.busArrivalNpcId) {
        playBusArrivalCutscene(ep.busArrivalNpcId, () => {
          rebuildSagaWorldProps();
          refreshSagaMiniBar();
        });
      }
    });
    return true;
  }

  // ==================== 8) STEP 6: 어항 환경 진화 · 2호 스파 돔 · 3호 VIP 연회장 돔 · 5중 유산 금고 · 아틀란티스 석문 ====================
  function buildExtraThemeSubDome({ center, radius, doorPos, floorHex, glassHex, ribHex, accentHex, isEast }) {
    const g = new T.Group();
    const floor = new T.Mesh(
      new T.CylinderGeometry(radius - 0.3, radius + 0.5, 0.5, 40),
      new T.MeshStandardMaterial({ color: floorHex, roughness: 0.55, metalness: 0.10 })
    );
    floor.position.set(center.x, -0.25, center.z);
    floor.receiveShadow = true;
    g.add(floor);

    const dome = new T.Mesh(
      new T.SphereGeometry(radius, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new T.MeshPhysicalMaterial({ color: glassHex, emissive: accentHex, emissiveIntensity: 0.14, roughness: 0.08, transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false })
    );
    dome.position.set(center.x, -0.1, center.z);
    g.add(dome);

    const ring = new T.Mesh(
      new T.TorusGeometry(radius, 0.26, 12, 48),
      new T.MeshStandardMaterial({ color: ribHex, roughness: 0.24, metalness: 0.65, emissive: accentHex, emissiveIntensity: 0.22 })
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(center.x, 0.15, center.z);
    g.add(ring);

    // 연결 통로 바닥
    const cor = new T.Mesh(
      new T.BoxGeometry(isEast ? 14.0 : 7.6, 0.16, isEast ? 7.6 : 14.0),
      new T.MeshStandardMaterial({ color: isEast ? '#FDE2E4' : '#B91C1C', roughness: 0.45, metalness: 0.08 })
    );
    cor.position.set(doorPos.x, 0.02, doorPos.z);
    g.add(cor);

    // 스파 온천 풀(동쪽 2호) 또는 VIP 미식 샹들리에/레드카펫(남쪽 3호) 장식
    if (isEast) {
      const pool = new T.Mesh(
        new T.CylinderGeometry(7.2, 7.2, 0.18, 32),
        new T.MeshStandardMaterial({ color: '#72EFDD', emissive: '#FF8FAB', emissiveIntensity: 0.42, roughness: 0.12, transparent: true, opacity: 0.85 })
      );
      pool.position.set(center.x, 0.10, center.z);
      g.add(pool);
    } else {
      const carpet = new T.Mesh(
        new T.BoxGeometry(4.4, 0.08, 18.0),
        new T.MeshStandardMaterial({ color: '#9B1C31', roughness: 0.65 })
      );
      carpet.position.set(center.x, 0.06, center.z);
      g.add(carpet);
      const chandelier = new T.Mesh(
        new T.TorusGeometry(3.2, 0.18, 12, 32),
        new T.MeshStandardMaterial({ color: '#FFD166', emissive: '#FFB703', emissiveIntensity: 0.65, metalness: 0.8, roughness: 0.2 })
      );
      chandelier.rotation.x = Math.PI * 0.5;
      chandelier.position.set(center.x, 7.5, center.z);
      g.add(chandelier);
    }
    return g;
  }

  function applyPopulationGatekeeperVisibility() {
    if (state.currentZone !== 'planet') return;
    // 초반 Ch.1 시점에는 오직 해달 대장 '뭉치' 딱 1명만 보이도록 엄격 제어!
    for (const n of (getLivingNPCs?.() || [])) {
      if (!n?.mesh) continue;
      n.mesh.visible = isNpcUnlockedBySaga(n.id);
    }
    const unlockedCoco = isNpcUnlockedBySaga('coco_chef');
    for (const n of (getNpcEntities?.() || [])) {
      if (!n?.mesh) continue;
      n.mesh.visible = unlockedCoco || Boolean(state.devMode);
    }
  }

  function rebuildSagaWorldProps() {
    const wg = getWorldGroup?.();
    if (!wg) return;

    while (sagaWorldGroup.children.length > 0) {
      const ch = sagaWorldGroup.children[0];
      sagaWorldGroup.remove(ch);
      disposeObject3DTree(ch);
    }
    sagaNpcs.length = 0;
    repoSubMesh = null;
    legacyVaultMesh = null;
    atlantisMonolithMesh = null;
    eastSpaDomeGroup = null;
    southVipDomeGroup = null;

    if (state.currentZone !== 'planet') return;
    if (!wg.children.includes(sagaWorldGroup)) {
      wg.add(sagaWorldGroup);
    }

    const s = ensureSagaStoryState(state);

    // 1) 5중 쇠사슬 비밀 유산 금고 (시즌 1~3 핵심 랜드마크)
    const vInst = instantiateGLB('prop_chained_legacy_vault', 1.0);
    if (vInst) {
      legacyVaultMesh = vInst.wrapper;
      legacyVaultMesh.position.set(LEGACY_VAULT_POS.x, getTerrainHeightWorld(LEGACY_VAULT_POS.x, LEGACY_VAULT_POS.z), LEGACY_VAULT_POS.z);
      legacyVaultMesh.rotation.y = 0.52;
      legacyVaultMesh.userData.interactKind = 'saga_legacy_vault';
      sagaWorldGroup.add(legacyVaultMesh);
    }

    // 2) 초반 폐업 어항 연출 (시즌 1 클리어 전: 삐딱한 임시 휴업 간판 + 이끼 + 외곽 압류 잠수함 순찰!)
    if (!s.villageRemodeled && !state.devMode) {
      const signGrp = new T.Group();
      const post = new T.Mesh(new T.CylinderGeometry(0.08, 0.10, 2.2, 10), new T.MeshStandardMaterial({ color: '#5C4033', roughness: 0.85 }));
      post.position.y = 1.1;
      const board = new T.Mesh(
        new T.BoxGeometry(2.4, 0.92, 0.12),
        new T.MeshStandardMaterial({ map: createClosedSignCanvasTexture(), roughness: 0.72 })
      );
      board.position.set(0, 1.95, 0.06);
      board.rotation.z = -0.14; // 삐딱하게 매달린 휴업 간판!
      signGrp.add(post, board);
      signGrp.position.set(6.2, getTerrainHeightWorld(6.2, 6.2), 6.2);
      signGrp.rotation.y = -0.45;
      sagaWorldGroup.add(signGrp);

      // 어항 바깥을 맴도는 강상어의 검은 압류 잠수함
      const subRig = createNormalizedRig('prop_shark_repo_sub', { anchorBottom: false });
      if (subRig?.root) {
        repoSubMesh = subRig.root;
        repoSubMesh.position.set(66, 12, -25);
        sagaWorldGroup.add(repoSubMesh);
      }
    } else {
      // 시즌 1 클리어 후 리모델링: 로즈골드 아치 & 해파리 등불
      const archMat = new T.MeshStandardMaterial({ color: '#F4A261', emissive: '#FFD166', emissiveIntensity: 0.25, metalness: 0.65, roughness: 0.24 });
      const plazaArch = new T.Mesh(new T.TorusGeometry(4.8, 0.14, 12, 42, Math.PI), archMat);
      plazaArch.position.set(0, getTerrainHeightWorld(0, 8.5), 8.5);
      sagaWorldGroup.add(plazaArch);
    }

    // 3) 시즌 2 증축: 동쪽 2호 네온 진주 온천 스파 돔
    if (s.eastSpaDomeUnlocked || state.devMode) {
      eastSpaDomeGroup = buildExtraThemeSubDome({
        center: EAST_SPA_DOME_CENTER,
        radius: EAST_SPA_DOME_RADIUS,
        doorPos: EAST_SPA_DOOR_POS,
        floorHex: '#2A9D8F',
        glassHex: '#FFC8DD',
        ribHex: '#FF8FAB',
        accentHex: '#00F5D4',
        isEast: true
      });
      sagaWorldGroup.add(eastSpaDomeGroup);
    }

    // 4) 시즌 2 증축: 남쪽 3호 VIP 미식 연회장 돔
    if (s.southVipDomeUnlocked || state.devMode) {
      southVipDomeGroup = buildExtraThemeSubDome({
        center: SOUTH_VIP_DOME_CENTER,
        radius: SOUTH_VIP_DOME_RADIUS,
        doorPos: SOUTH_VIP_DOOR_POS,
        floorHex: '#3D2B1F',
        glassHex: '#FFE5B4',
        ribHex: '#FFD166',
        accentHex: '#FF9F1C',
        isEast: false
      });
      sagaWorldGroup.add(southVipDomeGroup);
    }

    // 5) 시즌 3: 고대 아틀란티스 석문
    if (s.season >= 3 || s.atlantisSealOpened || state.devMode) {
      const mInst = instantiateGLB('prop_atlantis_seal_monolith', 1.0);
      if (mInst) {
        atlantisMonolithMesh = mInst.wrapper;
        atlantisMonolithMesh.position.set(ATLANTIS_MONOLITH_POS.x, getTerrainHeightWorld(ATLANTIS_MONOLITH_POS.x, ATLANTIS_MONOLITH_POS.z), ATLANTIS_MONOLITH_POS.z);
        atlantisMonolithMesh.userData.interactKind = 'saga_atlantis_monolith';
        sagaWorldGroup.add(atlantisMonolithMesh);
      }
    }

    // 6) M&A로 정식 입주한 사가 주민들 스폰 (앞치마 강상어, 벨라, 돈 옥토, 르블랑)
    const residentPlacements = [
      { id: 'kang_shark', x: 11.4, z: 1.8, yaw: -1.1 },
      { id: 'bella', x: EAST_SPA_DOME_CENTER.x - 4.0, z: 2.0, yaw: -1.5 },
      { id: 'don_octo', x: -10.5, z: -10.8, yaw: 0.7 },
      { id: 'leblanc', x: 0.0, z: SOUTH_VIP_DOME_CENTER.z - 5.5, yaw: Math.PI }
    ];
    for (const rp of residentPlacements) {
      if (!isNpcUnlockedBySaga(rp.id)) continue;
      const prof = SAGA_CHARACTER_PROFILES[rp.id];
      const glbKey = (rp.id === 'kang_shark' && prof.glbKeyAfterMA) ? prof.glbKeyAfterMA : prof.glbKey;
      const rig = createNormalizedRig(glbKey, { anchorBottom: true });
      const mesh = rig?.root || instantiateGLB(glbKey, 1.0)?.wrapper;
      if (!mesh) continue;
      mesh.position.set(rp.x, getTerrainHeightWorld(rp.x, rp.z), rp.z);
      mesh.rotation.y = rp.yaw;
      mesh.userData.interactKind = `saga_npc_${rp.id}`;
      mesh.userData.sagaNpcId = rp.id;
      sagaWorldGroup.add(mesh);
      sagaNpcs.push({ id: rp.id, profile: prof, mesh, x: rp.x, z: rp.z, yaw: rp.yaw });
    }

    // 7) 발밑 3초 물방울 방향 화살표 가이드 그룹
    footGuideArrowGroup = new T.Group();
    const arrowMat = new T.MeshStandardMaterial({ color: '#00F5D4', emissive: '#72EFDD', emissiveIntensity: 0.75, roughness: 0.2 });
    const cone = new T.Mesh(new T.ConeGeometry(0.32, 0.72, 14), arrowMat);
    cone.rotation.x = Math.PI * 0.5;
    cone.position.set(0, 0.25, 1.45);
    footGuideArrowGroup.add(cone);
    footGuideArrowGroup.visible = false;
    sagaWorldGroup.add(footGuideArrowGroup);

    applyPopulationGatekeeperVisibility();
  }

  // ==================== 9) STEP 8: 좌상단 1줄 미니 바 & 스마트폰 [📖 바다 이야기 수첩] ====================
  function getActiveEpisodeTargetCoords(ep) {
    if (!ep) return { x: 0, z: 0, label: '중앙 산호 세계수' };
    if (ep.targetKind === 'dive_airlock') return { x: 39.2, z: -39.2, label: '동북쪽 심해 잠수 에어록' };
    if (ep.targetKind === 'legacy_vault') return { x: LEGACY_VAULT_POS.x, z: LEGACY_VAULT_POS.z, label: '5중 쇠사슬 유산 금고' };
    if (ep.targetKind === 'east_spa_door') return { x: EAST_SPA_DOOR_POS.x, z: EAST_SPA_DOOR_POS.z, label: '동쪽 2호 네온 스파 돔' };
    if (ep.targetKind === 'south_vip_door') return { x: SOUTH_VIP_DOOR_POS.x, z: SOUTH_VIP_DOOR_POS.z, label: '남쪽 3호 VIP 연회장 돔' };
    if (ep.targetKind === 'atlantis_monolith') return { x: ATLANTIS_MONOLITH_POS.x, z: ATLANTIS_MONOLITH_POS.z, label: '아틀란티스 고대 석문' };
    const m = (getLivingNPCs?.() || []).find((n) => n.id === 'mungchi');
    return m ? { x: m.x, z: m.z, label: '해달 대장 뭉치' } : { x: 2.0, z: 3.0, label: '해달 대장 뭉치' };
  }

  function refreshSagaMiniBar() {
    const txtEl = document.getElementById('pp-saga-mini-txt');
    const ctaEl = document.getElementById('pp-saga-mini-cta');
    const barEl = document.getElementById('pp-saga-mini-bar');
    if (!txtEl || !barEl) return;

    const s = ensureSagaStoryState(state);
    const ep = getActiveEpisode();
    if (!ep) {
      const pm = s.prestigeCount > 0 ? `프레스티지 ×${s.prestigeCount * 3}배` : '시즌 3 완료!';
      txtEl.textContent = `👑 아쿠아리아 신화 달성 (${pm}) · 이야기 수첩 열기`;
      ctaEl?.classList.add('hidden');
      barEl.classList.remove('ready');
      return;
    }

    const ready = checkEpisodeReady(ep);
    if (ready) retroactiveQuestCheck();
    let progText = '';
    if (ep.targetFishCount) {
      const curF = Math.max(s.sagaFishCaught || 0, state.gatherStats?.fish || 0);
      progText = `(${Math.min(curF, ep.targetFishCount)} / ${ep.targetFishCount}마리)`;
    } else if (ep.targetCoins) {
      progText = `(${Math.floor(state.coins || 0).toLocaleString()} / ${ep.targetCoins.toLocaleString()} 코인)`;
    }
    txtEl.textContent = `시즌 ${ep.episodeNo}: ${ep.shortObjective} ${progText}`;
    ctaEl?.classList.toggle('hidden', !ready);
    barEl.classList.toggle('ready', ready);
  }

  function handleMiniBarClick() {
    const ep = getActiveEpisode();
    if (!ep) {
      openSagaNotebookModal('prestige');
      return;
    }
    if (checkEpisodeReady(ep)) {
      completeCurrentEpisode();
      return;
    }
    // 3초간 발밑 물방울 방향 화살표 안내!
    footGuideTarget = getActiveEpisodeTargetCoords(ep);
    footGuideTimer = 3.2;
    if (footGuideArrowGroup) footGuideArrowGroup.visible = true;
    showToast(`💧 물방울 화살표가 [${footGuideTarget.label}] 방향을 안내합니다!`);
  }

  function openSagaNotebookModal(initialTab = 'episodes') {
    closeAllExclusiveDrawers?.('saga_notebook');
    const modal = document.getElementById('pp-saga-notebook-modal');
    if (!modal) return;
    const s = ensureSagaStoryState(state);
    const sub = document.getElementById('pp-saga-nb-sub');
    if (sub) {
      const mult = getSagaPassiveIncomeMultiplier(state);
      sub.textContent = `현재 시즌 ${s.season} · 완료 ${s.completedEpisodes.length}/${SAGA_EPISODES.length}화 · 누적 스토리 수익 배수 ×${mult.toFixed(1)}배`;
    }
    modal.querySelectorAll('[data-nb-tab]').forEach((b) => b.classList.toggle('active', b.dataset.nbTab === initialTab));
    renderSagaNotebookTab(initialTab);
    modal.classList.remove('hidden');
    bakeAllGLBUIIcons(false);
  }

  function closeSagaNotebookModal() {
    document.getElementById('pp-saga-notebook-modal')?.classList.add('hidden');
  }

  function renderSagaNotebookTab(tab) {
    const body = document.getElementById('pp-saga-nb-body');
    if (!body) return;
    const s = ensureSagaStoryState(state);

    if (tab === 'episodes') {
      body.innerHTML = SAGA_EPISODES.map((ep) => {
        const done = s.completedEpisodes.includes(ep.id);
        const cur = getActiveEpisode()?.id === ep.id;
        const ready = cur && checkEpisodeReady(ep);
        return `
          <div class="pp-saga-ep-card ${done ? 'done' : ''} ${cur ? 'current' : ''}">
            <div class="ep-head">
              <span class="ep-tag">시즌 ${ep.episodeNo}</span>
              <strong>${ep.title}</strong>
              <span class="ep-stat">${done ? '완료 ✔' : (ready ? '달성!' : (cur ? '진행 중' : '대기'))}</span>
            </div>
            <p>${ep.summary}</p>
            ${ready ? `<button type="button" class="ep-clear-btn" data-clear-ep="${ep.id}">✨ 지금 완료 & 보상 받기!</button>` : ''}
          </div>
        `;
      }).join('');
      body.querySelectorAll('[data-clear-ep]').forEach((btn) => {
        btn.addEventListener('click', () => {
          closeSagaNotebookModal();
          completeCurrentEpisode();
        });
      });
      return;
    }

    if (tab === 'codex') {
      body.innerHTML = `<div class="pp-saga-codex-grid">` + Object.values(SAGA_CHARACTER_PROFILES).map((p) => {
        const unlocked = isNpcUnlockedBySaga(p.id) || Boolean(s.firstMetFlags[p.id]);
        const isMA = (p.id === 'kang_shark' && s.completedEpisodes.includes('s1_ep3'))
          || (p.id === 'bella' && s.completedEpisodes.includes('s2_ep1'))
          || (p.id === 'don_octo' && s.completedEpisodes.includes('s2_ep2'))
          || (p.id === 'leblanc' && s.completedEpisodes.includes('s2_ep3'));
        const icoKey = (isMA && p.iconKeyAfterMA) ? p.iconKeyAfterMA : p.iconKey;
        return `
          <div class="pp-saga-char-card ${unlocked ? 'unlocked' : 'locked'}">
            <div class="ch-ico">${render3DUIIcon(icoKey, 46)}</div>
            <div class="ch-info">
              <strong>${unlocked ? p.name : '??? (미입주 주민)'}</strong>
              <span class="ch-role">${unlocked ? ((isMA && p.roleTitleAfterMA) ? p.roleTitleAfterMA : p.roleTitle) : p.arrivalBadge}</span>
              <p>${unlocked ? p.passiveBonus : '스토리를 진행하면 잠수 버스를 타고 도착합니다!'}</p>
            </div>
            ${unlocked ? `<button type="button" class="ch-replay-btn" data-replay-meet="${p.id}">첫 만남 다시보기</button>` : ''}
          </div>
        `;
      }).join('') + `</div>`;
      bakeAllGLBUIIcons(false);
      body.querySelectorAll('[data-replay-meet]').forEach((btn) => {
        btn.addEventListener('click', () => {
          closeSagaNotebookModal();
          openSoloFirstPersonDialogue({ npcId: btn.dataset.replayMeet, forceFirstMeet: true });
        });
      });
      return;
    }

    // Prestige & Weekly Gourmet Grand Prix Tab
    const canPrestige = s.completedEpisodes.includes('s3_ep2') || state.devMode;
    const nextMult = (s.prestigeCount + 1) * 3;
    body.innerHTML = `
      <div class="pp-saga-prestige-box">
        <h4>👑 제2해역 프랜차이즈 개척 (프레스티지 무한 확장)</h4>
        <p>도감·의상·스타 세공 무기·영구 수익 배수(다음 <strong>×${nextMult}배</strong>!)를 모두 계승한 채 새로운 해역 프랜차이즈를 개척합니다.</p>
        <div class="pr-stats">
          <span>현재 프랜차이즈 차수: <strong>${s.prestigeCount}회차</strong></span>
          <span>누적 스토리 수익 배수: <strong>×${getSagaPassiveIncomeMultiplier(state).toFixed(1)}배</strong></span>
          <span>주간 미식 그랑프리 기록: <strong>${s.weeklyGrandPrixRank > 0 ? `TOP ${s.weeklyGrandPrixRank}` : '도전 가능'}</strong></span>
        </div>
        <div class="pr-actions">
          <button type="button" id="pp-saga-grandprix-btn" class="ep-clear-btn">🍽️ 주간 미식 그랑프리 도전 (+3,500 코인)</button>
          <button type="button" id="pp-saga-prestige-btn" class="ep-clear-btn" ${canPrestige ? '' : 'disabled'}>🌊 제2해역 프랜차이즈 개척 (×${nextMult}배)</button>
        </div>
      </div>
    `;
    document.getElementById('pp-saga-grandprix-btn')?.addEventListener('click', () => {
      s.weeklyGrandPrixRank = Math.max(1, (s.weeklyGrandPrixRank || 4) - 1);
      const reward = Math.round(3500 * getSagaPassiveIncomeMultiplier(state));
      if (typeof addCoins === 'function') addCoins(reward);
      else state.coins = (state.coins || 0) + reward;
      saveState?.();
      updateHUD?.();
      showToast(`🏆 주간 미식 그랑프리 우승! 상금 +${reward.toLocaleString()} 코인을 획득했어요!`);
      renderSagaNotebookTab('prestige');
    });
    document.getElementById('pp-saga-prestige-btn')?.addEventListener('click', () => {
      if (!canPrestige) return;
      s.prestigeCount += 1;
      s.completedEpisodes = [];
      s.season = 1;
      state.coins = 2500;
      saveState?.();
      closeSagaNotebookModal();
      rebuildWorld?.();
      updateHUD?.();
      refreshSagaMiniBar();
      showToast(`👑 제${s.prestigeCount + 1}해역 프랜차이즈 개척 시작! 영구 수익 배수 ×${s.prestigeCount * 3}배가 계승되었습니다!`);
    });
  }

  // ==================== 10) 매 프레임 틱: 단독 아이컨택 카메라 · 버스 착륙 · 퀘스트 클리어 · 3초 발밑 화살표 ====================
  // ==================== 10) 매 프레임 틱: Raycaster 장애물 회피 1인칭 단독 카메라 · 타이프라이터 · 버스 착륙 ====================
  const _soloRaycaster = new T.Raycaster();
  const _soloRayOrigin = new T.Vector3();
  const _soloRayDir = new T.Vector3();

  function resolveUnoccludedSoloCameraPos(sp) {
    const eyeY = sp.position.y + 1.05;
    _soloRayOrigin.set(sp.position.x, eyeY, sp.position.z);
    const baseYaw = sp.rotation.y;
    const wg = getWorldGroup?.();
    const candidates = [0, 0.6, -0.6, 1.2, -1.2, 2.0, -2.0, Math.PI];

    for (const offset of candidates) {
      const yaw = baseYaw + offset;
      const fx = Math.sin(yaw);
      const fz = Math.cos(yaw);
      const goal = new T.Vector3(sp.position.x + fx * 2.15, sp.position.y + 1.22, sp.position.z + fz * 2.15);
      if (!wg) return { goal, yaw };

      _soloRayDir.subVectors(goal, _soloRayOrigin).normalize();
      _soloRaycaster.set(_soloRayOrigin, _soloRayDir);
      _soloRaycaster.far = 2.05;
      const hits = _soloRaycaster.intersectObjects(wg.children, true).filter((h) => {
        let cur = h.object;
        while (cur) {
          if (cur === sp || cur === sagaWorldGroup) return false;
          cur = cur.parent;
        }
        return h.object?.visible && h.distance > 0.25;
      });
      if (hits.length === 0) {
        if (offset !== 0) sp.rotation.y = yaw;
        return { goal, yaw };
      }
    }
    return {
      goal: new T.Vector3(sp.position.x + Math.sin(baseYaw) * 2.15, sp.position.y + 1.22, sp.position.z + Math.cos(baseYaw) * 2.15),
      yaw: baseYaw
    };
  }

  function tickSagaStoryEngine(dt, tSec) {
    // 0) 어항 바깥 강상어 압류 잠수함 순찰
    if (repoSubMesh && state.currentZone === 'planet') {
      const ang = tSec * 0.14;
      repoSubMesh.position.set(Math.cos(ang) * 68, 12.5 + Math.sin(tSec * 1.4) * 1.2, Math.sin(ang) * 68);
      repoSubMesh.rotation.y = -ang;
    }

    // 1) 발밑 3초 물방울 방향 화살표
    if (footGuideTimer > 0 && footGuideArrowGroup && footGuideTarget) {
      footGuideTimer = Math.max(0, footGuideTimer - dt);
      footGuideArrowGroup.visible = footGuideTimer > 0;
      footGuideArrowGroup.position.set(player.pos.x, player.pos.y + 0.08, player.pos.z);
      footGuideArrowGroup.rotation.y = Math.atan2(footGuideTarget.x - player.pos.x, footGuideTarget.z - player.pos.z);
    }

    // 2) 1인칭 단독 아이컨택 대화 카메라 오버라이드 (주인공·비화자 0명 + Raycaster 장애물 자동 회피 + 타이프라이터)
    if (soloDialogue.active && soloDialogue.speakerMesh && camera) {
      const sp = soloDialogue.speakerMesh;
      const { goal: camGoal } = resolveUnoccludedSoloCameraPos(sp);
      camera.position.lerp(camGoal, Math.min(1, dt * 8.5));
      camera.lookAt(sp.position.x, sp.position.y + 1.02, sp.position.z);

      if (soloDialogue.typewriterFullText && soloDialogue.typewriterChars < soloDialogue.typewriterFullText.length) {
        soloDialogue.typewriterAccum = (soloDialogue.typewriterAccum || 0) + dt * 30;
        const nextChars = Math.min(soloDialogue.typewriterFullText.length, Math.max(1, Math.floor(soloDialogue.typewriterAccum)));
        if (nextChars > soloDialogue.typewriterChars) {
          soloDialogue.typewriterChars = nextChars;
          const lnEl = document.getElementById('pp-saga-sd-line');
          if (lnEl) {
            if (nextChars >= soloDialogue.typewriterFullText.length) {
              lnEl.innerHTML = formatDialogueHighlightHtml(soloDialogue.rawMarkupLine || soloDialogue.typewriterFullText);
            } else {
              lnEl.textContent = soloDialogue.typewriterFullText.slice(0, nextChars);
            }
          }
        }
      }

      if (soloDialogue.firstMeetTimer > 0) {
        soloDialogue.firstMeetTimer = Math.max(0, soloDialogue.firstMeetTimer - dt);
        const w = Math.sin(tSec * 9.0);
        if (soloDialogue.motionKind === 'watch_flick_siren') {
          sp.rotation.z = w * 0.08;
          if (soloDialogue.sirenLight) soloDialogue.sirenLight.intensity = 1.6 + Math.abs(Math.sin(tSec * 12)) * 2.8;
        } else if (soloDialogue.motionKind === 'hat_bow') {
          sp.rotation.z = Math.sin(tSec * 6.0) * 0.09;
        } else {
          sp.rotation.z = w * 0.06;
        }
      } else {
        sp.rotation.z = THREE.MathUtils.lerp(sp.rotation.z, 0, Math.min(1, dt * 10));
      }
      return true;
    }

    // 3) 6초 잠수 버스 신규 NPC 도착 애니메이션
    if (busArrival.active && busArrival.busMesh && camera) {
      busArrival.elapsed += dt;
      const u = Math.min(1, busArrival.elapsed / busArrival.duration);
      const lx = BUS_STOP_LANDING_POS.x;
      const lz = BUS_STOP_LANDING_POS.z;
      const ly = getTerrainHeightWorld(lx, lz);

      if (u < 0.55) {
        const k = u / 0.55;
        const ease = 1 - Math.pow(1 - k, 2.5);
        busArrival.busMesh.position.set(
          THREE.MathUtils.lerp(lx + 26, lx, ease),
          THREE.MathUtils.lerp(11.5, ly + 0.1, ease),
          THREE.MathUtils.lerp(lz - 20, lz, ease)
        );
        busArrival.busMesh.rotation.y = Math.atan2(-26, 20);
      } else {
        busArrival.busMesh.position.set(lx, ly + 0.1, lz);
        if (busArrival.npcMesh) {
          busArrival.npcMesh.visible = true;
          const k2 = (u - 0.55) / 0.45;
          busArrival.npcMesh.position.set(lx - 1.2 - k2 * 1.4, ly + Math.abs(Math.sin(k2 * Math.PI * 5)) * 0.12, lz + 1.8 + k2 * 1.1);
          busArrival.npcMesh.rotation.z = Math.sin(tSec * 10) * 0.08;
        }
      }
      camera.position.lerp(new T.Vector3(lx - 6.5, ly + 4.8, lz + 9.2), Math.min(1, dt * 6.0));
      camera.lookAt(busArrival.busMesh.position.x, busArrival.busMesh.position.y + 1.1, busArrival.busMesh.position.z);

      if (u >= 1) finishBusArrivalNow();
      return true;
    }

    // 4) 퀘스트 클리어 시네마틱
    if (questClear.active && camera) {
      questClear.elapsed += dt;
      if (questClear.variant === 'facility_door' && questClear.doorPos) {
        const dp = questClear.doorPos;
        camera.position.lerp(new T.Vector3(dp.x * 0.72, 5.5, dp.z * 0.72 + 8.5), Math.min(1, dt * 5.0));
        camera.lookAt(dp.x, 1.5, dp.z);
      }
      if (questClear.elapsed >= questClear.duration) finishQuestClearNow();
      return questClear.variant === 'facility_door';
    }

    return false;
  }

  function onFishCaughtForSaga() {
    const s = ensureSagaStoryState(state);
    s.sagaFishCaught = (s.sagaFishCaught || 0) + 1;
    refreshSagaMiniBar();
    saveState?.();
  }

  function tryInteractSagaEntity(kind, targetMesh) {
    if (!kind) return false;
    if (kind === 'saga_legacy_vault') {
      const ep = getActiveEpisode();
      if (ep && (ep.targetKind === 'legacy_vault' || ep.id === 's1_ep3' || ep.id === 's2_ep2' || ep.id === 's3_ep1') && checkEpisodeReady(ep)) {
        completeCurrentEpisode();
      } else {
        openSagaNotebookModal('episodes');
      }
      return true;
    }
    if (kind === 'saga_atlantis_monolith') {
      const ep = getActiveEpisode();
      if (ep && ep.id === 's3_ep1' && checkEpisodeReady(ep)) {
        completeCurrentEpisode();
      } else {
        showToast('🏛️ 시안색 룬이 빛나는 고대 아틀란티스 석문입니다! 동북쪽 심해 4~5층으로 잠수해 수호 보스에 도전하세요!');
      }
      return true;
    }
    if (kind.startsWith('saga_npc_')) {
      const npcId = targetMesh?.userData?.sagaNpcId || kind.replace('saga_npc_', '');
      openSoloFirstPersonDialogue({ npcId });
      return true;
    }
    return false;
  }

  return {
    mountSagaDOM,
    rebuildSagaWorldProps,
    applyPopulationGatekeeperVisibility,
    isNpcUnlockedBySaga,
    isAnySagaCinematicActive,
    triggerPrologueMungchiContractSequence,
    openSoloFirstPersonDialogue,
    playBusArrivalCutscene,
    playQuestClearCinematic,
    completeCurrentEpisode,
    openSagaNotebookModal,
    closeSagaNotebookModal,
    refreshSagaMiniBar,
    onFishCaughtForSaga,
    tryInteractSagaEntity,
    getSagaNpcs: () => sagaNpcs,
    getLegacyVaultMesh: () => legacyVaultMesh,
    getAtlantisMonolithMesh: () => atlantisMonolithMesh,
    getPassiveIncomeMultiplier: () => getSagaPassiveIncomeMultiplier(state),
    tickSagaStoryEngine
  };
}
