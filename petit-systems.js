// 쁘띠 플래닛(Petit Planet) — StarPhone 앱 · 루카 나무 · 박물관 · 요리/StarDash · 이웃 · 항해 · 마켓 시스템 모듈
import {
  PLANET_ORIGINS,
  LUCA_FRUIT_PALETTES,
  LUCA_ARBOR_LEVELS,
  SEASONS,
  WEATHERS,
  PLANET_BUILDINGS,
  SPACE_STAGES,
  FURNITURE_CATALOG,
  INSPO_CARDS,
  CROPS_CATALOG,
  DISH_RECIPES,
  OMNI_GALLERY_CATALOG,
  NEIGHBORS_DATA,
  STARSEA_ISLANDS,
  CURATED_BLUEPRINTS,
  AVATAR_SPECIES,
  AVATAR_HAIRS,
  AVATAR_EYES,
  AVATAR_OUTFITS,
  AVATAR_HATS,
  AVATAR_COLORS
} from './petit-catalog.js';

export function createSystemsController(ctx) {
  const { state, showToast, saveState, rebuildWorld, refreshAvatarVisuals, updateHUD, openModal, closeModal } = ctx;

  function addInv(itemId, count = 1) {
    state.inventory[itemId] = (state.inventory[itemId] || 0) + count;
  }

  function hasMaterials(reqMap) {
    return Object.entries(reqMap).every(([k, v]) => (state.inventory[k] || 0) >= v);
  }

  function consumeMaterials(reqMap) {
    for (const [k, v] of Object.entries(reqMap)) {
      state.inventory[k] = Math.max(0, (state.inventory[k] || 0) - v);
    }
  }

  function grantLucaEnergy(amount, reason = '') {
    state.lucaEnergy += amount;
    let leveledUp = false;
    for (const lv of LUCA_ARBOR_LEVELS) {
      if (state.lucaLevel < lv.level && state.lucaEnergy >= lv.reqLuca) {
        state.lucaLevel = lv.level;
        leveledUp = true;
        showToast(`🌳 축하합니다! 루카 나무가 [${lv.title}] 단계로 성장했어요! (${lv.unlocks})`);
      }
    }
    if (leveledUp) rebuildWorld();
    else if (reason) showToast(`✨ ${reason} (+${amount} 루카 에너지)`);
    updateHUD();
    saveState();
  }

  function unlockInspo(cardId) {
    if (!state.unlockedInspoIds.includes(cardId)) {
      state.unlockedInspoIds.push(cardId);
      const card = INSPO_CARDS.find((c) => c.id === cardId);
      if (card) showToast(`💡 반짝! 새 영감 카드 해금: [${card.name}]`);
    }
  }

  // ==================== 1. StarPhone 메인 홈 & 서브 앱 ====================
  function renderPhoneHome() {
    const body = document.getElementById('pp-phone-body');
    if (!body) return;
    const galleryPct = Math.round((state.donatedIds.length / OMNI_GALLERY_CATALOG.length) * 100);
    body.innerHTML = `
      <div style="position:relative; border-radius:20px; overflow:hidden; border:2.5px solid #E5C185; margin-bottom:12px; height:96px; background:url('./assets/ui/bg_title_diorama.png.png') center/cover no-repeat;">
        <div style="position:absolute; inset:0; background:linear-gradient(90deg, rgba(255,250,240,0.92) 0%, rgba(255,250,240,0.68) 62%, rgba(255,250,240,0.2) 100%); padding:12px 15px; display:flex; flex-direction:column; justify-content:center;">
          <div style="font-size:13px; color:#7A4B2A; font-weight:900;">✨ ${getOriginCfg().name}</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px; font-size:12px; font-weight:800; color:#5E3B22;">
            <span>🌟 루카 Lv.${state.lucaLevel} (${state.lucaEnergy}E)</span>
            <span>📖 도감 ${galleryPct}%</span>
            <span>💖 보석 ${(state.inventory.star_ore || 0) + (state.inventory.drift_star || 0)}</span>
          </div>
        </div>
      </div>

      <div class="pp-phone-app-grid">
        <button class="pp-phone-app-btn" data-app="luca">
          <div class="pp-phone-app-icon"><img src="./assets/ui/cut_luca_badge.png" alt="" /></div>
          <span>루카 나무</span>
        </button>
        <button class="pp-phone-app-btn" data-app="maker_guide">
          <div class="pp-phone-app-icon"><img src="./assets/ui/cut_decor_btn.png" alt="" /></div>
          <span>플래닛메이커</span>
        </button>
        <button class="pp-phone-app-btn" data-app="bldg_shop">
          <div class="pp-phone-app-icon"><img src="./assets/ui/cut_bldg_provence_villa.png" alt="" /></div>
          <span>건물 상점</span>
        </button>
        <button class="pp-phone-app-btn" data-app="gallery">
          <div class="pp-phone-app-icon"><img src="./assets/ui/cut_hud_stamp_seal.png" alt="" /></div>
          <span>만물박물관</span>
        </button>
        <button class="pp-phone-app-btn" data-app="stardash">
          <div class="pp-phone-app-icon"><img src="./assets/ui/cut_car_btn.png" alt="" /></div>
          <span>요리·배달</span>
        </button>
        <button class="pp-phone-app-btn" data-app="neighbors">
          <div class="pp-phone-app-icon"><img src="./assets/ui/cut_neighbor_btn.png" alt="" /></div>
          <span>이웃 프렌즈</span>
        </button>
        <button class="pp-phone-app-btn" data-app="voyage">
          <div class="pp-phone-app-icon"><img src="./assets/ui/cut_voyage_btn.png" alt="" /></div>
          <span>별바다항해</span>
        </button>
        <button class="pp-phone-app-btn" data-app="market">
          <div class="pp-phone-app-icon"><img src="./assets/ui/cut_shop_btn.png" alt="" /></div>
          <span>은하마켓</span>
        </button>
      </div>

      <div style="margin-top:14px; padding-top:10px; border-top:2px dashed #E8D2B0; display:flex; gap:6px; flex-wrap:wrap;">
        <button class="pp-btn" style="flex:1;" id="pp-phone-btn-inspo">💡 Inspo 제작</button>
        <button class="pp-btn" style="flex:1;" id="pp-phone-btn-origin">🪐 행성·날씨</button>
        <button class="pp-btn" style="flex:1;" id="pp-phone-btn-bag">🎒 씨앗 상점</button>
      </div>
    `;

    body.querySelectorAll('[data-app]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const app = btn.dataset.app;
        if (app === 'maker_guide') {
          closeModal('pp-modal-phone');
          ctx.togglePlanetMaker(true);
          return;
        }
        openSubAppModal(app);
      });
    });
    body.querySelector('#pp-phone-btn-inspo')?.addEventListener('click', () => openSubAppModal('inspo'));
    body.querySelector('#pp-phone-btn-origin')?.addEventListener('click', () => openSubAppModal('origin'));
    body.querySelector('#pp-phone-btn-bag')?.addEventListener('click', () => openSubAppModal('bag'));
  }

  function getOriginCfg() {
    return PLANET_ORIGINS.find((o) => o.id === state.planetOrigin) || PLANET_ORIGINS[0];
  }

  function openSubAppModal(appName) {
    closeModal('pp-modal-phone');
    const modal = document.getElementById('pp-modal-universal');
    const titleEl = document.getElementById('pp-univ-title');
    const contentEl = document.getElementById('pp-univ-body');
    if (!modal || !titleEl || !contentEl) return;

    if (appName === 'luca') renderLucaApp(titleEl, contentEl);
    else if (appName === 'bldg_shop') renderBuildingShopApp(titleEl, contentEl);
    else if (appName === 'origin') renderOriginWeatherApp(titleEl, contentEl);
    else if (appName === 'inspo') renderInspoApp(titleEl, contentEl);
    else if (appName === 'gallery') renderGalleryApp(titleEl, contentEl);
    else if (appName === 'stardash') renderStarDashApp(titleEl, contentEl);
    else if (appName === 'neighbors') renderNeighborsApp(titleEl, contentEl);
    else if (appName === 'voyage') renderVoyageApp(titleEl, contentEl);
    else if (appName === 'market') renderGalaxyMarketApp(titleEl, contentEl);
    else if (appName === 'bag') renderBagShopApp(titleEl, contentEl);

    modal.classList.remove('hidden');
  }

  // ==================== 1-B. 건물 상점 · 업그레이드 & 인테리어 도감 ====================
  function renderBuildingShopApp(titleEl, contentEl) {
    titleEl.innerHTML = `<img src="./assets/ui/cut_hud_stamp_seal.png" style="width:28px;height:28px;object-fit:contain;" /> 🏛️ 건물 상점 · 업그레이드 & 커트어웨이 도감`;
    if (!state.buildingLevels) state.buildingLevels = {};
    contentEl.innerHTML = `
      <p style="font-size:12.5px; color:#7A5538; margin:0 0 10px;">
        행성의 핵심 랜드마크 건물들을 업그레이드해 인기와 임대 보너스를 높이고, 위치를 옮기거나 실내 인테리어를 둘러보세요!
      </p>
      <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); gap:10px;">
        ${PLANET_BUILDINGS.map((b) => {
          const lv = state.buildingLevels[b.id] || 1;
          const isUnlocked = !b.unlockedByNeighbor || state.invitedNeighbors.includes(b.unlockedByNeighbor);
          const popVal = Math.round((b.basePop || 120) * (1 + (lv - 1) * 0.35));
          const incVal = Math.round((b.baseInc || 110) * (1 + (lv - 1) * 0.35));
          const cost = Math.round((b.upgradeCost || 400) * lv);
          return `
            <div class="pp-udon-item-card" style="cursor:default; align-items:center;">
              <div class="pp-card-thumb-box" style="width:94px;height:94px;padding:9px 10px 18px;">
                <img src="${b.icon}" alt="${b.name}" />
                <span class="pp-mount-tag">Lv.${lv} ${b.fixed ? '랜드마크' : '이동가능'}</span>
              </div>
              <div class="pp-card-info">
                <div class="pp-udon-item-title">${b.name}</div>
                <div class="pp-udon-stat-line pop">인기 <strong>+${popVal}%</strong> · 수입 <strong>+${incVal}%</strong></div>
                <div style="font-size:11px; color:#7D5C43; line-height:1.32; margin:2px 0 4px;">${b.desc}</div>
                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                  ${!isUnlocked
                    ? `<button class="pp-btn pp-btn-peach" data-open-nb="1" style="font-size:11px;">🐾 이웃 초대 필요</button>`
                    : lv < 3
                      ? `<button class="pp-btn pp-btn-sage" data-up-bldg="${b.id}" style="font-size:11.5px;"><img src="./assets/ui/cut_coin_badge.png" style="width:14px;height:14px;" /> ${cost} 업그레이드</button>`
                      : `<span class="pp-stat-chip pp-stat-inc">✨ 최고 등급</span>`
                  }
                  ${isUnlocked && !b.fixed ? `<button class="pp-btn" data-move-bldg="${b.id}" style="font-size:11px;padding:4px 9px;">📍 위치 이동</button>` : ''}
                  ${b.id === 'player_house' ? `<button class="pp-btn pp-btn-peach" data-enter-bldg="1" style="font-size:11px;">🚪 실내 입장</button>` : ''}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    contentEl.querySelectorAll('[data-up-bldg]').forEach((btn) => btn.addEventListener('click', () => {
      const b = PLANET_BUILDINGS.find((x) => x.id === btn.dataset.upBldg);
      if (!b) return;
      const lv = state.buildingLevels[b.id] || 1;
      const cost = Math.round((b.upgradeCost || 400) * lv);
      if (state.coins < cost) { showToast(`🌰 업그레이드 코인이 부족해요! (${cost} 필요)`); return; }
      state.coins -= cost;
      state.buildingLevels[b.id] = lv + 1;
      grantLucaEnergy(35, `🏛️ [${b.name}] Lv.${lv + 1} 업그레이드 완료! 행성 인기와 수입이 크게 상승했어요!`);
      renderBuildingShopApp(titleEl, contentEl);
    }));
    contentEl.querySelectorAll('[data-move-bldg]').forEach((btn) => btn.addEventListener('click', () => {
      closeModal('pp-modal-universal');
      state.makerTool = 'move_building';
      state.movingBuildingId = btn.dataset.moveBldg;
      ctx.togglePlanetMaker(true);
      showToast('📍 원하는 지형 타일을 클릭하면 해당 건물이 즉시 이동해요!');
    }));
    contentEl.querySelectorAll('[data-enter-bldg]').forEach((btn) => btn.addEventListener('click', () => {
      closeModal('pp-modal-universal');
      ctx.enterOrExitHouse('indoor');
    }));
    contentEl.querySelectorAll('[data-open-nb]').forEach((btn) => btn.addEventListener('click', () => {
      renderNeighborsApp(titleEl, contentEl);
    }));
  }

  // ==================== 2. 루카 나무(Luca Arbor) & 루카 열매 환경 커스텀 ====================
  function renderLucaApp(titleEl, contentEl) {
    titleEl.innerHTML = `<img src="./assets/ui/cut_luca_badge.png" style="width:30px;height:30px;object-fit:contain;" /> 🌳 루카 나무(Luca Arbor) & 환경 열매`;
    const nextLv = LUCA_ARBOR_LEVELS.find((l) => l.level === state.lucaLevel + 1);

    contentEl.innerHTML = `
      <div class="pp-preset-card" style="background:#F4FCEB; border-color:#8AC25A;">
        <div>
          <div style="font-size:16px; font-weight:900;">현재 성장: Lv.${state.lucaLevel} · 보유 루카 에너지 ✨ ${state.lucaEnergy}</div>
          <div style="font-size:12.5px; color:#5F7D3E; margin-top:3px;">
            ${nextLv ? `다음 단계(${nextLv.title})까지 필요 에너지: ${Math.max(0, nextLv.reqLuca - state.lucaEnergy)} E` : '최고 단계 성운 행성에 도달했어요!'}
          </div>
        </div>
        <button class="pp-btn pp-btn-sage" id="btn-inject-luca">✨ 루카 이슬 주입 (+60 E / 🌰120)</button>
      </div>

      <h4 style="margin:12px 0 6px; font-size:14.5px;">🌱 단계별 행성 개방 로드맵</h4>
      ${LUCA_ARBOR_LEVELS.map((lv) => `
        <div class="pp-preset-card" style="padding:8px 12px; ${state.lucaLevel >= lv.level ? 'border-color:#93C567;' : 'opacity:0.65;'}">
          <div>
            <b>${lv.title}</b> <span style="font-size:11.5px;color:#8A684C;">(필요 ${lv.reqLuca} E · 구역 한도 ${lv.areaLoadCap})</span>
            <div style="font-size:12px; color:#6D4C32;">${lv.unlocks}</div>
          </div>
          <span>${state.lucaLevel >= lv.level ? '✅ 개방됨' : '🔒'}</span>
        </div>
      `).join('')}

      <h4 style="margin:14px 0 6px; font-size:14.5px;">🍎 루카 열매 대지·물·하늘 분위기 조합</h4>
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px,1fr)); gap:10px;">
        <div style="background:#FFF; padding:10px; border-radius:16px; border:2px solid #E8D2B0;">
          <div style="font-size:12.5px; font-weight:800; margin-bottom:6px;">🌿 대지(땅) 색상</div>
          <div class="pp-swatch-row">
            ${LUCA_FRUIT_PALETTES.ground.map((p) => `
              <button class="pp-color-swatch ${state.customEnv.groundHex === p.hex ? 'active' : ''}"
                style="background:${p.hex};" title="${p.name}" data-env-ground="${p.hex}"></button>
            `).join('')}
          </div>
        </div>
        <div style="background:#FFF; padding:10px; border-radius:16px; border:2px solid #E8D2B0;">
          <div style="font-size:12.5px; font-weight:800; margin-bottom:6px;">💧 강·바다 물빛</div>
          <div class="pp-swatch-row">
            ${LUCA_FRUIT_PALETTES.water.map((p) => `
              <button class="pp-color-swatch ${state.customEnv.waterHex === p.hex ? 'active' : ''}"
                style="background:${p.hex};" title="${p.name}" data-env-water="${p.hex}"></button>
            `).join('')}
          </div>
        </div>
        <div style="background:#FFF; padding:10px; border-radius:16px; border:2px solid #E8D2B0;">
          <div style="font-size:12.5px; font-weight:800; margin-bottom:6px;">☁️ 별하늘 색감</div>
          <div class="pp-swatch-row">
            ${LUCA_FRUIT_PALETTES.sky.map((p) => `
              <button class="pp-color-swatch ${state.customEnv.skyHex === p.hex ? 'active' : ''}"
                style="background:${p.hex};" title="${p.name}" data-env-sky="${p.hex}"></button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    contentEl.querySelector('#btn-inject-luca')?.addEventListener('click', () => {
      if (state.coins < 120) { showToast('🌰 코인이 부족해요! (120 필요)'); return; }
      state.coins -= 120;
      grantLucaEnergy(60, '루카 나무에 따뜻한 별이슬을 주입했어요!');
      renderLucaApp(titleEl, contentEl);
    });

    contentEl.querySelectorAll('[data-env-ground]').forEach((b) => b.addEventListener('click', () => {
      state.customEnv.groundHex = b.dataset.envGround;
      rebuildWorld();
      saveState();
      renderLucaApp(titleEl, contentEl);
      showToast('🌿 루카 열매의 힘으로 행성 대지 색상이 바뀌었어요!');
    }));
    contentEl.querySelectorAll('[data-env-water]').forEach((b) => b.addEventListener('click', () => {
      state.customEnv.waterHex = b.dataset.envWater;
      rebuildWorld();
      saveState();
      renderLucaApp(titleEl, contentEl);
      showToast('💧 행성의 강과 별바다 물빛이 새롭게 물들었어요!');
    }));
    contentEl.querySelectorAll('[data-env-sky]').forEach((b) => b.addEventListener('click', () => {
      state.customEnv.skyHex = b.dataset.envSky;
      ctx.applyAtmosphere();
      saveState();
      renderLucaApp(titleEl, contentEl);
      showToast('☁️ 행성 하늘 분위기가 변경되었어요!');
    }));
  }

  // ==================== 3. 시작 행성 테마 · 계절 · 날씨 설정 ====================
  function renderOriginWeatherApp(titleEl, contentEl) {
    titleEl.textContent = '🪐 시작 행성 테마 · 계절 · 날씨 제어';
    contentEl.innerHTML = `
      <h4 style="margin:4px 0 8px; font-size:14.5px;">1. 행성 바이옴 & 분위기 프리셋 선택</h4>
      ${PLANET_ORIGINS.map((o) => `
        <div class="pp-preset-card" style="${state.planetOrigin === o.id ? 'border-color:#7FB650;background:#F4FCEB;' : ''}">
          <div>
            <div style="font-size:15px; font-weight:900;">${o.name} <span class="pp-stat-chip pp-stat-inc">${o.bonusStat}</span></div>
            <div style="font-size:12px; color:#7D5A40;">${o.desc}</div>
          </div>
          <button class="pp-btn pp-btn-sage" data-pick-origin="${o.id}">${state.planetOrigin === o.id ? '적용 중' : '테마 변경'}</button>
        </div>
      `).join('')}

      <h4 style="margin:14px 0 8px; font-size:14.5px;">2. 계절(Season) 변화</h4>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
        ${SEASONS.map((s) => `
          <button class="pp-btn ${state.season === s.id ? 'pp-btn-sage' : ''}" data-pick-season="${s.id}">${s.label}</button>
        `).join('')}
      </div>

      <h4 style="margin:12px 0 8px; font-size:14.5px;">3. 행성 날씨(Weather) 변화</h4>
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px,1fr)); gap:8px;">
        ${WEATHERS.map((w) => `
          <div class="pp-preset-card" style="margin:0; ${state.weather === w.id ? 'border-color:#7FB650;background:#F4FCEB;' : ''}">
            <div>
              <div style="font-weight:900; font-size:13.5px;">${w.label}</div>
              <div style="font-size:11.5px; color:#7E5A3E;">${w.desc}</div>
            </div>
            <button class="pp-btn" data-pick-weather="${w.id}">선택</button>
          </div>
        `).join('')}
      </div>
    `;

    contentEl.querySelectorAll('[data-pick-origin]').forEach((b) => b.addEventListener('click', () => {
      const o = PLANET_ORIGINS.find((x) => x.id === b.dataset.pickOrigin);
      if (!o) return;
      state.planetOrigin = o.id;
      state.customEnv = { groundHex: o.groundHex, waterHex: o.waterHex, skyHex: o.skyDay, cliffHex: o.cliffHex };
      rebuildWorld();
      ctx.applyAtmosphere();
      saveState();
      renderOriginWeatherApp(titleEl, contentEl);
      showToast(`🪐 [${o.name}] 분위기로 행성이 단장되었어요!`);
    }));

    contentEl.querySelectorAll('[data-pick-season]').forEach((b) => b.addEventListener('click', () => {
      state.season = b.dataset.pickSeason;
      rebuildWorld();
      ctx.applyAtmosphere();
      saveState();
      renderOriginWeatherApp(titleEl, contentEl);
    }));

    contentEl.querySelectorAll('[data-pick-weather]').forEach((b) => b.addEventListener('click', () => {
      state.weather = b.dataset.pickWeather;
      if (state.weather === 'rain') ctx.waterAllCrops();
      if (state.weather === 'meteor') ctx.spawnExtraMeteors(3);
      ctx.applyAtmosphere();
      saveState();
      renderOriginWeatherApp(titleEl, contentEl);
      showToast(`🌦️ 날씨가 변경되었어요!`);
    }));
  }

  // ==================== 4. Inspo Cards (레시피/아이디어 카드 제작) ====================
  function renderInspoApp(titleEl, contentEl) {
    titleEl.innerHTML = `<img src="./assets/petit_planet/sys_inspo_blind.jpg" style="width:28px;height:28px;border-radius:8px;" /> 💡 Inspo 아이디어 카드 & 가구 제작`;
    const matNames = { star_ore: '💎별광석', drift_star: '🍾표류별', wood: '🪵통나무', cloud_wheat: '🌾구름밀', star_berry: '🍓별빛딸기' };

    contentEl.innerHTML = `
      <p style="font-size:12.5px; color:#7D5A3E; margin:0 0 10px;">
        채집·요리·표류별 수거·항해로 해금한 Inspo 카드로 특별 가구를 제작하면 꾸미기 카탈로그에 즉시 해금되고 무료 가구 1개가 배치용으로 지급됩니다!
      </p>
      <div style="margin-bottom:10px; font-size:12px; background:#FFF6E3; padding:8px 12px; border-radius:14px;">
        보유 재료: 🪵통나무 <b>${state.inventory.wood || 0}</b> · 💎별광석 <b>${state.inventory.star_ore || 0}</b> · 🍾표류별 <b>${state.inventory.drift_star || 0}</b> · 🌾구름밀 <b>${state.inventory.cloud_wheat || 0}</b> · 🍓별빛딸기 <b>${state.inventory.star_berry || 0}</b>
      </div>
      ${INSPO_CARDS.map((card) => {
        const unlocked = card.unlockedDefault || state.unlockedInspoIds.includes(card.id);
        const crafted = state.craftedFurnitureIds.includes(card.unlocksFurnitureId);
        const reqStr = Object.entries(card.materials).map(([k, v]) => `${matNames[k] || k} ×${v}`).join(' · ');
        return `
          <div class="pp-preset-card" style="${crafted ? 'background:#F4FCEB;border-color:#8AC25A;' : ''}">
            <div>
              <div style="font-weight:900; font-size:15px;">${card.name} ${crafted ? '✅ 제작 해금됨' : ''}</div>
              <div style="font-size:12px; color:#7E583A;">필요 재료: ${reqStr}</div>
              <div style="font-size:11.5px; color:#9A7658;">획득 힌트: ${card.unlockHint}</div>
            </div>
            ${!unlocked
              ? `<button class="pp-btn" data-discover-inspo="${card.id}">🔍 영감 연구 (🌰100)</button>`
              : `<button class="pp-btn pp-btn-sage" data-craft-inspo="${card.id}">${crafted ? '추가 제작 (+루카E)' : '🔨 제작하기'}</button>`
            }
          </div>
        `;
      }).join('')}
    `;

    contentEl.querySelectorAll('[data-discover-inspo]').forEach((b) => b.addEventListener('click', () => {
      if (state.coins < 100) { showToast('🌰 코인이 부족해요!'); return; }
      state.coins -= 100;
      unlockInspo(b.dataset.discoverInspo);
      updateHUD();
      renderInspoApp(titleEl, contentEl);
    }));

    contentEl.querySelectorAll('[data-craft-inspo]').forEach((b) => b.addEventListener('click', () => {
      const card = INSPO_CARDS.find((c) => c.id === b.dataset.craftInspo);
      if (!card) return;
      if (!hasMaterials(card.materials)) {
        showToast('재료가 조금 부족해요! 행성 채집이나 별바다 항해로 모아보세요.');
        return;
      }
      consumeMaterials(card.materials);
      if (!state.craftedFurnitureIds.includes(card.unlocksFurnitureId)) {
        state.craftedFurnitureIds.push(card.unlocksFurnitureId);
      }
      grantLucaEnergy(card.lucaReward, `'${card.name}' 제작 성공! 꾸미기 탭에서 바로 배치해 보세요`);
      ctx.renderCatalogCards();
      renderInspoApp(titleEl, contentEl);
    }));
  }

  // ==================== 5. 만물 박물관 (Omni Gallery) ====================
  function renderGalleryApp(titleEl, contentEl) {
    titleEl.innerHTML = `<img src="./assets/petit_planet/sys_omni_gallery.jpg" style="width:30px;height:30px;border-radius:8px;" /> 🏛️ 만물 박물관 (Omni Gallery)`;
    const donatedCount = state.donatedIds.length;
    const totalCount = OMNI_GALLERY_CATALOG.length;

    contentEl.innerHTML = `
      <div class="pp-preset-card" style="background:#FFF8E6;">
        <div>
          <div style="font-size:15.5px; font-weight:900;">박물관 전시 달성률: ${donatedCount} / ${totalCount} (${Math.round((donatedCount / totalCount) * 100)}%)</div>
          <div style="font-size:12px; color:#7E5A3E;">새 표본을 기증할 때마다 <b>✨ 루카 에너지 +25</b>와 <b>🌰 120 코인</b>을 받아요!</div>
        </div>
        <button class="pp-btn pp-btn-sage" id="btn-donate-all">🎁 보유 표본 일괄 기증</button>
      </div>
      <div class="pp-gallery-grid">
        ${OMNI_GALLERY_CATALOG.map((item) => {
          const isDonated = state.donatedIds.includes(item.id);
          const haveQty = state.inventory[item.id] || 0;
          return `
            <div class="pp-gallery-cell ${isDonated ? 'donated' : ''}">
              <div style="font-size:11px; color:#8F6B4E;">${item.group}</div>
              <div style="font-weight:900; font-size:13.5px;">${item.emoji} ${item.name}</div>
              <div style="font-size:11.5px; color:#6D523B;">보유: ${haveQty}개</div>
              ${isDonated
                ? `<span style="font-size:11.5px; color:#4E8728; font-weight:900;">🏛️ 전시 중</span>`
                : haveQty > 0
                  ? `<button class="pp-btn pp-btn-butter" style="padding:3px 8px;font-size:11px;" data-donate="${item.id}">기증하기</button>`
                  : `<span style="font-size:11px; color:#A88E76;">미발견</span>`
              }
            </div>
          `;
        }).join('')}
      </div>
    `;

    contentEl.querySelectorAll('[data-donate]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.donate;
      if ((state.inventory[id] || 0) <= 0 || state.donatedIds.includes(id)) return;
      state.inventory[id]--;
      state.donatedIds.push(id);
      state.coins += 120;
      grantLucaEnergy(25, '만물 박물관에 새 전시품을 기증했어요!');
      renderGalleryApp(titleEl, contentEl);
    }));

    contentEl.querySelector('#btn-donate-all')?.addEventListener('click', () => {
      let count = 0;
      for (const item of OMNI_GALLERY_CATALOG) {
        if (!state.donatedIds.includes(item.id) && (state.inventory[item.id] || 0) > 0) {
          state.inventory[item.id]--;
          state.donatedIds.push(item.id);
          count++;
        }
      }
      if (count === 0) {
        showToast('현재 새로 기증할 수 있는 미전시 표본이 가방에 없어요!');
        return;
      }
      state.coins += count * 120;
      grantLucaEnergy(count * 25, `${count}종의 표본을 만물 박물관에 일괄 기증했어요!`);
      renderGalleryApp(titleEl, contentEl);
    });
  }

  // ==================== 6. 요리 & StarDash 은하 배달 ====================
  function renderStarDashApp(titleEl, contentEl) {
    titleEl.innerHTML = `<img src="./assets/petit_planet/sys_stardash.jpg" style="width:30px;height:30px;border-radius:8px;" /> 🚀 우동 키친 요리 & StarDash 배달`;
    const ingLabel = { cloud_wheat: '🌾구름밀', star_berry: '🍓별빛딸기', honey_pumpkin: '🎃허니호박', rainbow_berry: '🌈무지개별딸기' };

    contentEl.innerHTML = `
      <div style="font-size:12.5px; background:#FFF6E3; padding:9px 12px; border-radius:15px; margin-bottom:10px;">
        보유 작물: 🌾구름밀 <b>${state.inventory.cloud_wheat || 0}</b> · 🍓별빛딸기 <b>${state.inventory.star_berry || 0}</b> · 🎃허니호박 <b>${state.inventory.honey_pumpkin || 0}</b> · 🌈무지개별딸기 <b>${state.inventory.rainbow_berry || 0}</b>
      </div>

      <h4 style="margin:6px 0; font-size:14.5px;">🍳 요리 레시피 조리하기</h4>
      ${DISH_RECIPES.map((r) => {
        const reqTxt = Object.entries(r.ingredients).map(([k, v]) => `${ingLabel[k] || k}×${v}`).join(' + ');
        const ownedDish = state.inventory[r.id] || 0;
        return `
          <div class="pp-preset-card">
            <div>
              <div style="font-weight:900; font-size:14.5px;">${r.name} <span class="pp-stat-chip pp-stat-coin">보유 ${ownedDish}개</span></div>
              <div style="font-size:12px; color:#7E583A;">재료: ${reqTxt} → StarDash 배달 보상 <b>🌰${r.sellCoins} · ✨루카+${r.lucaGain} · 인기+${r.popBonus}%</b></div>
            </div>
            <div style="display:flex; gap:6px;">
              <button class="pp-btn pp-btn-butter" data-cook="${r.id}">🍳 조리</button>
              ${ownedDish > 0 ? `<button class="pp-btn pp-btn-sage" data-deliver="${r.id}">🚀 StarDash 배달!</button>` : ''}
            </div>
          </div>
        `;
      }).join('')}
    `;

    contentEl.querySelectorAll('[data-cook]').forEach((b) => b.addEventListener('click', () => {
      const r = DISH_RECIPES.find((x) => x.id === b.dataset.cook);
      if (!r) return;
      if (!hasMaterials(r.ingredients)) {
        showToast('요리 재료 작물이 부족해요! 텃밭에서 수확하거나 가방 상점에서 씨앗을 심어보세요.');
        return;
      }
      consumeMaterials(r.ingredients);
      addInv(r.id, 1);
      unlockInspo('card_udon_feast');
      showToast(`🍲 맛있는 [${r.name}] 조리 완성!`);
      saveState();
      renderStarDashApp(titleEl, contentEl);
    }));

    contentEl.querySelectorAll('[data-deliver]').forEach((b) => b.addEventListener('click', () => {
      const r = DISH_RECIPES.find((x) => x.id === b.dataset.deliver);
      if (!r || (state.inventory[r.id] || 0) <= 0) return;
      state.inventory[r.id]--;
      const originBonus = state.planetOrigin === 'citrus' ? 1.2 : 1.0;
      const earned = Math.round(r.sellCoins * originBonus);
      state.coins += earned;
      state.starDashBonusPop = (state.starDashBonusPop || 0) + r.popBonus;
      grantLucaEnergy(r.lucaGain, `StarDash 로켓 배달 성공! (+🌰${earned} · 인기 +${r.popBonus}%)`);
      renderStarDashApp(titleEl, contentEl);
    }));
  }

  // ==================== 7. 이웃 프렌즈 교류 · 정착 초대 · 집 건축 ====================
  function renderNeighborsApp(titleEl, contentEl) {
    titleEl.textContent = '🐾 이웃 프렌즈 교류 & 이웃 집 건축';
    contentEl.innerHTML = NEIGHBORS_DATA.map((nb) => {
      const aff = state.neighborAffinity[nb.id] || 1;
      const invited = state.invitedNeighbors.includes(nb.id);
      return `
        <div class="pp-preset-card">
          <div style="display:flex; align-items:center; gap:11px;">
            <div class="pp-card-thumb-box" style="width:66px;height:66px;padding:7px;">
              <img src="${nb.img}" alt="${nb.name}" />
            </div>
            <div>
              <div style="font-weight:900; font-size:15px;">${nb.name} <span style="font-size:12px;color:#8D6545;">(${nb.role})</span> · ❤️ 친밀도 Lv.${aff}</div>
              <div style="font-size:12px; color:#6E4B30; margin-top:2px;">"${nb.greet}"</div>
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="pp-btn pp-btn-butter" data-gift-nb="${nb.id}">🎁 다과 선물 (🌰60)</button>
            ${nb.houseBuildingId && !invited
              ? `<button class="pp-btn pp-btn-sage" data-invite-nb="${nb.id}">🏠 이웃 집 건축 초대</button>`
              : nb.houseBuildingId ? `<span class="pp-stat-chip pp-stat-inc">🏡 행성 거주 중</span>` : ''
            }
          </div>
        </div>
      `;
    }).join('');

    contentEl.querySelectorAll('[data-gift-nb]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.giftNb;
      if (state.coins < 60) { showToast('🌰 코인이 부족해요!'); return; }
      state.coins -= 60;
      state.neighborAffinity[id] = Math.min(5, (state.neighborAffinity[id] || 1) + 1);
      grantLucaEnergy(20, '이웃과 따뜻한 티타임을 나누며 친밀도가 올랐어요!');
      renderNeighborsApp(titleEl, contentEl);
    }));

    contentEl.querySelectorAll('[data-invite-nb]').forEach((b) => b.addEventListener('click', () => {
      const nb = NEIGHBORS_DATA.find((x) => x.id === b.dataset.inviteNb);
      if (!nb) return;
      if (!state.invitedNeighbors.includes(nb.id)) state.invitedNeighbors.push(nb.id);
      rebuildWorld();
      grantLucaEnergy(45, `🎉 ${nb.name}의 집이 우리 행성에 지어졌어요! Planet Maker로 위치도 옮길 수 있어요.`);
      renderNeighborsApp(titleEl, contentEl);
    }));
  }

  // ==================== 8. 별바다 아일랜드 항해 ====================
  function renderVoyageApp(titleEl, contentEl) {
    titleEl.innerHTML = `<img src="./assets/ui/cut_voyage_btn.png" style="width:30px;height:30px;object-fit:contain;" /> ⛵ 별바다 미지 아일랜드 항해`;
    contentEl.innerHTML = `
      <p style="font-size:12.5px; color:#7E583A; margin:0 0 10px;">
        구름 범선 비행정을 타고 별바다 너머 아일랜드를 탐사해 별똥별 광석, 표류별 유리병, 교배 희귀 작물과 영감 카드를 획득하세요!
      </p>
      ${STARSEA_ISLANDS.map((isl) => `
        <div class="pp-preset-card">
          <div>
            <div style="font-weight:900; font-size:15px;">${isl.name}</div>
            <div style="font-size:12px; color:#755236;">${isl.desc}</div>
          </div>
          <button class="pp-btn pp-btn-violet" data-sail="${isl.id}">⛵ 출항 (🌰${isl.costFuel})</button>
        </div>
      `).join('')}
    `;

    contentEl.querySelectorAll('[data-sail]').forEach((b) => b.addEventListener('click', () => {
      const isl = STARSEA_ISLANDS.find((x) => x.id === b.dataset.sail);
      if (!isl) return;
      if (state.coins < isl.costFuel) { showToast('🌰 항해 보급 코인이 부족해요!'); return; }
      state.coins -= isl.costFuel;
      const summary = [];
      for (const [k, qty] of Object.entries(isl.rewards)) {
        addInv(k, qty);
        summary.push(`${k} +${qty}`);
      }
      if (isl.unlockInspo) unlockInspo(isl.unlockInspo);
      grantLucaEnergy(isl.lucaGain, `${isl.name} 탐사 대성공! 희귀 자원을 한아름 얻었어요!`);
      renderVoyageApp(titleEl, contentEl);
    }));
  }

  // ==================== 9. 은하 마켓 (별똥별 캐치 미니게임 + 교환소 + 소셜) ====================
  function renderGalaxyMarketApp(titleEl, contentEl) {
    titleEl.innerHTML = `<img src="./assets/petit_planet/sys_meteor_drift.jpg" style="width:30px;height:30px;border-radius:8px;" /> 🌌 은하 마켓 · 별똥별 미니게임 · 소셜`;
    contentEl.innerHTML = `
      <div style="background:linear-gradient(180deg,#253052,#3B4B78); border-radius:20px; padding:12px; color:#FFF; margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <b>🌠 미니게임: 떨어지는 별똥별 터치 캐치!</b>
          <button class="pp-btn pp-btn-butter" id="btn-start-minigame" style="padding:4px 12px;">게임 시작!</button>
        </div>
        <div id="pp-minigame-stage" style="position:relative; height:150px; background:rgba(15,22,42,0.65); border-radius:14px; overflow:hidden; display:flex; align-items:center; justify-content:center;">
          <span style="font-size:12.5px; opacity:0.85;">[게임 시작!]을 누르고 반짝이는 별을 클릭해 별광석과 코인을 모아보세요!</span>
        </div>
      </div>

      <h4 style="margin:8px 0 6px; font-size:14.5px;">⚖️ 은하 별조각 교환 상점</h4>
      <div class="pp-preset-card">
        <div><b>🌟 황금 비료 3개 패키지</b> (밭에 뿌리면 ★3·교배 확률 대폭 상승)</div>
        <button class="pp-btn pp-btn-butter" id="btn-buy-fert">💎별광석 1개 교환</button>
      </div>
      <div class="pp-preset-card">
        <div><b>🌈 무지개 별딸기 희귀 모종 ×2</b></div>
        <button class="pp-btn pp-btn-sage" id="btn-buy-hybrid">🍾표류별 1개 교환</button>
      </div>

      <h4 style="margin:12px 0 6px; font-size:14.5px;">💌 별바다 소셜 방명록 & 내 행성 공유</h4>
      <div class="pp-preset-card" style="background:#FFF9EE;">
        <div style="font-size:12.5px;">
          <div>📣 <b>은하 여행자 루루</b>: "폭포 옆에 우동 식탁을 놓으신 감성이 너무 따뜻해요! 좋아요 남기고 가요 ✨"</div>
          <div style="margin-top:4px; color:#7A5A3E;">내 행성 코드: <b>STAR-${state.planetOrigin.toUpperCase()}-LV${state.lucaLevel}</b></div>
        </div>
        <button class="pp-btn pp-btn-peach" id="btn-share-planet">📸 스냅샷 자랑 (+🌰100)</button>
      </div>
    `;

    contentEl.querySelector('#btn-buy-fert')?.addEventListener('click', () => {
      if ((state.inventory.star_ore || 0) < 1) { showToast('💎 별광석이 1개 필요해요!'); return; }
      state.inventory.star_ore--;
      addInv('fertilizer', 3);
      saveState();
      showToast('🌟 황금 비료 3개를 교환했어요! 텃밭에 뿌려보세요.');
    });

    contentEl.querySelector('#btn-buy-hybrid')?.addEventListener('click', () => {
      if ((state.inventory.drift_star || 0) < 1) { showToast('🍾 표류별이 1개 필요해요!'); return; }
      state.inventory.drift_star--;
      addInv('rainbow_berry', 2);
      saveState();
      showToast('🌈 무지개 별딸기 2개를 획득했어요!');
    });

    contentEl.querySelector('#btn-share-planet')?.addEventListener('click', () => {
      state.coins += 100;
      grantLucaEnergy(15, '은하 소셜 피드에 내 행성 풍경을 공유해 응원 보상을 받았어요!');
    });

    contentEl.querySelector('#btn-start-minigame')?.addEventListener('click', () => {
      const stage = contentEl.querySelector('#pp-minigame-stage');
      if (!stage) return;
      stage.innerHTML = '';
      let score = 0;
      let count = 0;
      const spawnStar = () => {
        if (count >= 8) {
          stage.innerHTML = `<div style="text-align:center;">🎉 캐치 완료! <b>${score}개</b> 성공 → +🌰${score * 35} & 💎별광석 +${Math.max(1, Math.floor(score / 3))}!</div>`;
          state.coins += score * 35;
          addInv('star_ore', Math.max(1, Math.floor(score / 3)));
          updateHUD();
          saveState();
          return;
        }
        count++;
        const star = document.createElement('button');
        star.textContent = '⭐';
        star.style.cssText = `position:absolute; left:${10 + Math.random() * 78}%; top:${12 + Math.random() * 68}%; font-size:28px; background:none; border:none; cursor:pointer; transition:transform 0.1s;`;
        star.addEventListener('click', () => {
          score++;
          star.remove();
        });
        stage.appendChild(star);
        setTimeout(() => { if (star.parentNode) star.remove(); spawnStar(); }, 850);
      };
      spawnStar();
    });
  }

  // ==================== 10. 가방 & 씨앗/비료 상점 ====================
  function renderBagShopApp(titleEl, contentEl) {
    titleEl.textContent = '🎒 내 가방 & 별숲 씨앗·비료 상점';
    contentEl.innerHTML = `
      <h4 style="margin:4px 0 8px; font-size:14.5px;">🌱 심을 작물 씨앗 선택 & 비료 구매</h4>
      ${CROPS_CATALOG.filter((c) => !c.isHybrid).map((c) => `
        <div class="pp-preset-card" style="${state.selectedSeedId === c.id ? 'border-color:#7FB650;background:#F4FCEB;' : ''}">
          <div>
            <b>🌱 ${c.name} 씨앗</b> (심기 비용 🌰${c.seedCost} · 수확 가치 🌰${c.baseSell})
          </div>
          <button class="pp-btn pp-btn-sage" data-select-seed="${c.id}">${state.selectedSeedId === c.id ? '기본 파종 씨앗' : '파종 씨앗 지정'}</button>
        </div>
      `).join('')}
      <div class="pp-preset-card">
        <div><b>🌟 반짝 영양 비료</b> (보유: ${state.inventory.fertilizer || 0}개 · 빈 밭/작물에 자동 사용되어 교배·3성 확률 UP)</div>
        <button class="pp-btn pp-btn-butter" id="btn-shop-fert">🌰 45 구매 (+2개)</button>
      </div>
    `;

    contentEl.querySelectorAll('[data-select-seed]').forEach((b) => b.addEventListener('click', () => {
      state.selectedSeedId = b.dataset.selectSeed;
      saveState();
      renderBagShopApp(titleEl, contentEl);
      showToast('🌱 파종할 기본 씨앗을 변경했어요!');
    }));
    contentEl.querySelector('#btn-shop-fert')?.addEventListener('click', () => {
      if (state.coins < 45) { showToast('🌰 코인이 부족해요!'); return; }
      state.coins -= 45;
      addInv('fertilizer', 2);
      updateHUD();
      saveState();
      renderBagShopApp(titleEl, contentEl);
      showToast('🌟 반짝 비료 2개를 구매했어요!');
    });
  }

  // ==================== 11. 하우징 확장 · 프리셋 · 아바타 스타일링 모달 ====================
  function renderPresetsModal() {
    const curatedEl = document.getElementById('pp-curated-presets-list');
    const customEl = document.getElementById('pp-custom-presets-list');
    const activeList = state.currentZone === 'indoor' ? state.indoorPlaced : state.planetPlaced;

    if (curatedEl) {
      curatedEl.innerHTML = CURATED_BLUEPRINTS.map((bp) => `
        <div class="pp-preset-card">
          <div style="display:flex; align-items:center; gap:12px;">
            ${bp.previewImg ? `<div class="pp-card-thumb-box" style="width:74px;height:74px;padding:8px;"><img src="${bp.previewImg}" alt="" /></div>` : ''}
            <div>
              <div style="font-size:14.5px; font-weight:900;">${bp.name} <span class="pp-stat-chip pp-stat-inc">${bp.badge}</span></div>
              <div style="font-size:12px; color:#7E583A;">${bp.desc}</div>
            </div>
          </div>
          <button class="pp-btn pp-btn-sage" data-apply-bp="${bp.id}">적용하기</button>
        </div>
      `).join('');
      curatedEl.querySelectorAll('[data-apply-bp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const bp = CURATED_BLUEPRINTS.find((b) => b.id === btn.dataset.applyBp);
          if (!bp) return;
          ctx.applyBlueprintToZone(bp);
          closeModal('pp-modal-presets');
        });
      });
    }

    if (customEl) {
      customEl.innerHTML = [0, 1, 2].map((idx) => {
        const saved = state.customBlueprints[idx];
        return `
          <div class="pp-preset-card">
            <div>
              <b>설계도 슬롯 ${idx + 1}: ${saved ? `${saved.name} (${saved.scope === 'indoor' ? '실내' : '행성야외'})` : '비어 있음'}</b>
              <div style="font-size:11.5px; color:#8A684C;">${saved ? `${saved.items.length}개 오브젝트 · ${saved.savedAt}` : '현재 공간의 가구 배치를 설계도로 저장하세요'}</div>
            </div>
            <div style="display:flex; gap:6px;">
              <button class="pp-btn pp-btn-butter" data-save-bp="${idx}">현재 배치 저장</button>
              ${saved ? `<button class="pp-btn pp-btn-sage" data-load-bp="${idx}">불러오기</button>` : ''}
            </div>
          </div>
        `;
      }).join('');

      customEl.querySelectorAll('[data-save-bp]').forEach((b) => b.addEventListener('click', () => {
        const idx = Number(b.dataset.saveBp);
        const d = new Date();
        state.customBlueprints[idx] = {
          name: `내 설계도 #${idx + 1}`,
          scope: state.currentZone,
          savedAt: `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`,
          items: activeList.map((it) => ({ catalogId: it.catalogId, pos: [...it.pos], rotY: it.rotY, lightOn: it.lightOn, blindOpen: it.blindOpen }))
        };
        saveState();
        renderPresetsModal();
        showToast(`💾 설계도 슬롯 ${idx + 1}에 저장되었어요!`);
      }));

      customEl.querySelectorAll('[data-load-bp]').forEach((b) => b.addEventListener('click', () => {
        const saved = state.customBlueprints[Number(b.dataset.loadBp)];
        if (saved) {
          ctx.applyBlueprintToZone(saved);
          closeModal('pp-modal-presets');
        }
      }));
    }
  }

  function renderExpandModal() {
    const listEl = document.getElementById('pp-space-stages-list');
    if (!listEl) return;
    listEl.innerHTML = SPACE_STAGES.map((st) => {
      const unlocked = state.unlockedStages.includes(st.id);
      const active = state.stageId === st.id;
      return `
        <div class="pp-preset-card" style="${active ? 'border-color:#7FB650;background:#F5FCEB;' : ''}">
          <div style="display:flex; align-items:center; gap:12px;">
            ${st.previewImg ? `<div class="pp-card-thumb-box" style="width:78px;height:78px;padding:8px;"><img src="${st.previewImg}" alt="" /></div>` : ''}
            <div>
              <div style="font-size:15.5px; font-weight:900;">${st.name} <span class="pp-stat-chip pp-stat-pop">인기 +${st.popularityCapBonus}%</span></div>
              <div style="font-size:12px; color:#6E4D32;">${st.subtitle} — ${st.desc}</div>
            </div>
          </div>
          <div>
            ${active
              ? `<span class="pp-btn" style="opacity:0.7;">사용 중</span>`
              : unlocked
                ? `<button class="pp-btn pp-btn-sage" data-sw-stage="${st.id}">전환하기</button>`
                : `<button class="pp-btn pp-btn-butter" data-un-stage="${st.id}">🌰 ${st.cost} 확장</button>`
            }
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-sw-stage]').forEach((b) => b.addEventListener('click', () => {
      state.stageId = Number(b.dataset.swStage);
      rebuildWorld();
      saveState();
      renderExpandModal();
      showToast('🏡 내 집 실내 구조가 변경되었어요!');
    }));

    listEl.querySelectorAll('[data-un-stage]').forEach((b) => b.addEventListener('click', () => {
      const st = SPACE_STAGES.find((s) => s.id === Number(b.dataset.unStage));
      if (!st) return;
      if (state.coins < st.cost) { showToast(`🌰 코인이 부족해요! (${st.cost} 필요)`); return; }
      state.coins -= st.cost;
      state.unlockedStages.push(st.id);
      state.stageId = st.id;
      if (state.currentZone !== 'indoor') ctx.enterOrExitHouse('indoor');
      else rebuildWorld();
      grantLucaEnergy(40, `'${st.name}' 하우징 확장 완료!`);
      renderExpandModal();
    }));
  }

  function renderAvatarModal() {
    const bindChoices = (containerId, list, curVal, onPick) => {
      const el = document.getElementById(containerId);
      if (!el) return;
      el.innerHTML = list.map((item) => `
        <button class="pp-choice-btn ${curVal === item.id ? 'active' : ''}" data-val="${item.id}">
          ${item.img ? `<img src="${item.img}" alt="" />` : ''}
          <span>${item.name}</span>
        </button>
      `).join('');
      el.querySelectorAll('[data-val]').forEach((b) => b.addEventListener('click', () => {
        onPick(b.dataset.val);
        refreshAvatarVisuals();
        renderAvatarModal();
        saveState();
      }));
    };

    bindChoices('pp-avatar-species-grid', AVATAR_SPECIES, state.avatar.species, (v) => { state.avatar.species = v; });
    bindChoices('pp-avatar-hair-grid', AVATAR_HAIRS, state.avatar.hair, (v) => { state.avatar.hair = v; });
    bindChoices('pp-avatar-eye-grid', AVATAR_EYES, state.avatar.eye, (v) => { state.avatar.eye = v; });
    bindChoices('pp-avatar-outfit-grid', AVATAR_OUTFITS, state.avatar.outfit, (v) => { state.avatar.outfit = v; });
    bindChoices('pp-avatar-hat-grid', AVATAR_HATS, state.avatar.hat, (v) => { state.avatar.hat = v; });

    const colRow = document.getElementById('pp-avatar-color-row');
    if (colRow) {
      colRow.innerHTML = AVATAR_COLORS.map((c) => `
        <button class="pp-color-swatch ${state.avatar.color === c.id ? 'active' : ''}"
          style="background:${c.hex};" title="${c.name}" data-col="${c.id}"></button>
      `).join('');
      colRow.querySelectorAll('[data-col]').forEach((b) => b.addEventListener('click', () => {
        state.avatar.color = b.dataset.col;
        state.avatar.hairColor = b.dataset.col;
        refreshAvatarVisuals();
        renderAvatarModal();
        saveState();
      }));
    }
  }

  return {
    addInv,
    grantLucaEnergy,
    unlockInspo,
    renderPhoneHome,
    openSubAppModal,
    renderPresetsModal,
    renderExpandModal,
    renderAvatarModal
  };
}
