// petit-loading-gallery.js — v66 STEP 1: 8종 아쿠아 아트 엽서 & 비복원 피셔-예이츠 셔플 로딩 갤러리
export const LOADING_DECK_STORAGE_KEY = 'aquaria_loading_deck';

export const LOADING_GALLERY_POOL = [
  {
    id: 'bus_vortex',
    title: '노란 잠수 버스와 열대어 군무',
    subtitle: '에메랄드 산호 협곡 · 황금 숙박권 특급편',
    theme: 'prologue_ticket',
    bgGradient: 'linear-gradient(135deg, #063852 0%, #0E7C7B 55%, #17BEBB 100%)',
    accentHex: '#FFD86B',
    tip: '노란 잠수 버스가 도착하면 먼저 해달 대장 뭉치에게 말을 걸어 보세요!',
    svgArt: `<svg viewBox="0 0 640 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#052E44"/><stop offset="100%" stop-color="#14919B"/></linearGradient></defs><rect width="640" height="240" fill="url(#lg1)"/><g opacity="0.22" fill="#FFF7D6"><polygon points="120,0 210,0 160,240 60,240"/><polygon points="360,0 470,0 410,240 290,240"/></g><circle cx="480" cy="115" r="76" fill="none" stroke="#72EFDD" stroke-width="3" stroke-dasharray="10 10" opacity="0.55"/><rect x="235" y="96" width="160" height="62" rx="30" fill="#FFD86B" stroke="#7A4B08" stroke-width="4"/><rect x="260" y="110" width="38" height="24" rx="8" fill="#B8F2E6"/><rect x="310" y="110" width="38" height="24" rx="8" fill="#B8F2E6"/><circle cx="195" cy="130" r="10" fill="#90E0EF" opacity="0.7"/><circle cx="170" cy="118" r="7" fill="#CAF0F8" opacity="0.6"/></svg>`
  },
  {
    id: 'mungchi_morning',
    title: '해달 대장 뭉치의 빗자루질 아침',
    subtitle: '햇살 쏟아지는 유리돔 광장 · 산호 세계수',
    theme: 'world_tree',
    bgGradient: 'linear-gradient(135deg, #0B4F6C 0%, #2A9D8F 58%, #E9C46A 100%)',
    accentHex: '#3CF0C5',
    tip: '중앙 산호 세계수에 매일 물을 주면 마을 매력도와 임대 수익이 쑥쑥 자라요!',
    svgArt: `<svg viewBox="0 0 640 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="lg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0A3D62"/><stop offset="100%" stop-color="#2A9D8F"/></linearGradient></defs><rect width="640" height="240" fill="url(#lg2)"/><path d="M120 240 A200 170 0 0 1 520 240" fill="rgba(160,235,255,0.16)" stroke="#90E0EF" stroke-width="3"/><circle cx="320" cy="128" r="56" fill="#FF8FAB" opacity="0.88"/><rect x="308" y="156" width="24" height="62" rx="10" fill="#8D5524"/><ellipse cx="320" cy="222" rx="150" ry="22" fill="#E6A15C"/></svg>`
  },
  {
    id: 'botanical_greenhouse',
    title: '보타니컬 온실 서브돔의 수확 시간',
    subtitle: '따뜻한 골든 선샤인 · 바다 과일 테라리움',
    theme: 'subdome_greenhouse',
    bgGradient: 'linear-gradient(135deg, #1B4332 0%, #2D6A4F 55%, #D9822B 100%)',
    accentHex: '#74C69D',
    tip: '서쪽 온실 텃밭에서 키운 과일을 먹으면 기운이 쑥 회복돼요!',
    svgArt: `<svg viewBox="0 0 640 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="lg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1B4332"/><stop offset="100%" stop-color="#52B788"/></linearGradient></defs><rect width="640" height="240" fill="url(#lg3)"/><circle cx="520" cy="54" r="42" fill="#FFE66D" opacity="0.85"/><path d="M160 230 A160 130 0 0 1 480 230 Z" fill="rgba(255,253,248,0.18)" stroke="#B7E4C7" stroke-width="3"/><circle cx="265" cy="165" r="22" fill="#FF7E7E"/><circle cx="325" cy="155" r="26" fill="#FFD86B"/><circle cx="385" cy="168" r="21" fill="#FF9EBB"/></svg>`
  },
  {
    id: 'kang_repo_sub',
    title: '강상어 지점장의 수상한 압류 잠수함',
    subtitle: '코믹 느와르 · 5중 쇠사슬 비밀 금고',
    theme: 'season1_vault',
    bgGradient: 'linear-gradient(135deg, #1D2D44 0%, #3E5C76 58%, #9E2A2B 100%)',
    accentHex: '#FF7E7E',
    tip: '강상어의 대출을 청산하면 앞치마를 두른 충성 알바생으로 합류해요!',
    svgArt: `<svg viewBox="0 0 640 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="lg4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#14213D"/><stop offset="100%" stop-color="#4A192C"/></linearGradient></defs><rect width="640" height="240" fill="url(#lg4)"/><ellipse cx="320" cy="126" rx="132" ry="48" fill="#334155" stroke="#94A3B8" stroke-width="4"/><polygon points="295,78 330,44 352,80" fill="#475569"/><circle cx="388" cy="120" r="18" fill="#FF4D6D" opacity="0.9"/><rect x="240" y="138" width="90" height="12" rx="6" fill="#FFD86B"/></svg>`
  },
  {
    id: 'twilight_harpoon',
    title: '심해 황혼 해구와 차징 번개 작살',
    subtitle: '코발트블루 심해 · 발광 해파리 지대',
    theme: 'deep_dive',
    bgGradient: 'linear-gradient(135deg, #03045E 0%, #023E8A 55%, #00B4D8 100%)',
    accentHex: '#00F5D4',
    tip: '작살 버튼을 1초 꾹 누르면 보스 돌진을 멈추는 관통 레이저가 나가요!',
    svgArt: `<svg viewBox="0 0 640 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="lg5" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#03045E"/><stop offset="100%" stop-color="#0077B6"/></linearGradient></defs><rect width="640" height="240" fill="url(#lg5)"/><line x1="110" y1="130" x2="530" y2="105" stroke="#00F5D4" stroke-width="7" stroke-linecap="round"/><circle cx="520" cy="105" r="28" fill="#FFE66D" opacity="0.55"/><circle cx="220" cy="70" r="24" fill="#90E0EF" opacity="0.45"/><circle cx="430" cy="175" r="18" fill="#C77DFF" opacity="0.5"/></svg>`
  },
  {
    id: 'coco_night_rush',
    title: '코코의 심야 해저 식당 피크타임!',
    subtitle: '네온 초롱불 · 김이 모락모락 황금 요리',
    theme: 'season1_vault',
    bgGradient: 'linear-gradient(135deg, #2B124C 0%, #854F6C 55%, #F59E0B 100%)',
    accentHex: '#FFB703',
    tip: '낮에 잡은 심해 생선으로 90초 야간 식당을 열면 코인이 폭포처럼 쏟아져요!',
    svgArt: `<svg viewBox="0 0 640 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="lg6" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#240046"/><stop offset="100%" stop-color="#B5179E"/></linearGradient></defs><rect width="640" height="240" fill="url(#lg6)"/><circle cx="150" cy="64" r="24" fill="#FFD86B"/><circle cx="320" cy="52" r="28" fill="#FF9EBB"/><circle cx="490" cy="64" r="24" fill="#FFD86B"/><ellipse cx="320" cy="176" rx="135" ry="30" fill="#FFFDF8"/><circle cx="320" cy="162" r="34" fill="#FF9F1C"/></svg>`
  },
  {
    id: 'bella_pearl_spa',
    title: '벨라 여왕의 네온 진주 온천 스파',
    subtitle: '핑크·시안 오로라 버블 · 동쪽 2호 스파 돔',
    theme: 'season2_spa_ma',
    bgGradient: 'linear-gradient(135deg, #3A0CA3 0%, #F72585 55%, #4CC9F0 100%)',
    accentHex: '#FF8FAB',
    tip: '동쪽 2호 스파 돔을 합병하면 마을 임대 수익이 영구적으로 크게 올라가요!',
    svgArt: `<svg viewBox="0 0 640 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="lg7" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3C096C"/><stop offset="100%" stop-color="#F72585"/></linearGradient></defs><rect width="640" height="240" fill="url(#lg7)"/><ellipse cx="320" cy="184" rx="195" ry="38" fill="#72EFDD" opacity="0.82"/><circle cx="240" cy="115" r="28" fill="#FFFFFF" opacity="0.35"/><circle cx="360" cy="95" r="38" fill="#FF9EBB" opacity="0.45"/><circle cx="430" cy="128" r="20" fill="#FFFFFF" opacity="0.4"/></svg>`
  },
  {
    id: 'atlantis_seal',
    title: '잠든 고대 수도 아틀란티스의 봉인문',
    subtitle: '보라·황금 룬 신전 · 전설의 별고래 실루엣',
    theme: 'season3_atlantis',
    bgGradient: 'linear-gradient(135deg, #10002B 0%, #3C096C 52%, #00B4D8 100%)',
    accentHex: '#C77DFF',
    tip: '아틀란티스 석문을 깨우고 +10강 신화 작살로 심연 수호신에 도전하세요!',
    svgArt: `<svg viewBox="0 0 640 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="lg8" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#10002B"/><stop offset="100%" stop-color="#240046"/></linearGradient></defs><rect width="640" height="240" fill="url(#lg8)"/><rect x="240" y="48" width="160" height="170" rx="80" fill="none" stroke="#00F5D4" stroke-width="5"/><circle cx="320" cy="122" r="42" fill="none" stroke="#FFD86B" stroke-width="3.5" stroke-dasharray="8 6"/><circle cx="140" cy="70" r="4" fill="#FFE66D"/><circle cx="510" cy="85" r="5" fill="#72EFDD"/><circle cx="470" cy="45" r="3" fill="#FFFFFF"/></svg>`
  }
];

function fisherYatesShuffle(arr, rng = Math.random) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * 비복원 피셔-예이츠 셔플 덱 (8종 한 바퀴 전 절대 중복 노출 ZERO + 덱 경계 연속 중복도 ZERO!)
 */
export function createNonRepeatingLoadingDeck(storage = null, rng = Math.random) {
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  let state = { queue: [], lastId: null };

  if (store) {
    try {
      const saved = JSON.parse(store.getItem(LOADING_DECK_STORAGE_KEY) || 'null');
      if (saved && Array.isArray(saved.queue)) {
        state.queue = saved.queue.filter((i) => Number.isInteger(i) && i >= 0 && i < LOADING_GALLERY_POOL.length);
        state.lastId = typeof saved.lastId === 'string' ? saved.lastId : null;
      }
    } catch { /* ignore */ }
  }

  const persist = () => {
    if (!store) return;
    try { store.setItem(LOADING_DECK_STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  };

  const refill = () => {
    const indices = LOADING_GALLERY_POOL.map((_, idx) => idx);
    const shuffled = fisherYatesShuffle(indices, rng);
    // 덱 경계에서도 직전과 같은 그림이 연속으로 나오지 않도록 보정
    if (state.lastId && LOADING_GALLERY_POOL[shuffled[0]]?.id === state.lastId && shuffled.length > 1) {
      const last = shuffled.length - 1;
      [shuffled[0], shuffled[last]] = [shuffled[last], shuffled[0]];
    }
    state.queue = shuffled;
  };

  return {
    nextScene() {
      if (state.queue.length === 0) refill();
      const idx = state.queue.shift();
      const scene = LOADING_GALLERY_POOL[idx] || LOADING_GALLERY_POOL[0];
      state.lastId = scene.id;
      persist();
      return scene;
    },
    getRemainingCount: () => state.queue.length
  };
}
