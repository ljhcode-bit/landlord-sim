// 아쿠아리아 (AQUARIA) — STEP 5: 특별한 순간 기념 촬영 스튜디오 · 웃는 표정(^▽^) & 합동 포즈 · IndexedDB 인게임 『📖 추억 앨범』 엔진 (v28)
import * as THREE from 'three';

const DB_NAME = 'aquaria_memory_album_v28';
const DB_VERSION = 1;
const STORE_NAME = 'photos';
const LS_FALLBACK_KEY = 'aquaria_memory_album_fallback_v28';

const POSE_LIST = [
  { id: 'v_pose', icon: '✌️', label: '브이 포즈', badge: '✌️ ^▽^' },
  { id: 'hurray_jump', icon: '🙌', label: '만세 점프', badge: '🙌 야호!' },
  { id: 'hand_heart', icon: '🫶', label: '손하트', badge: '🫶 ❤️' },
  { id: 'clap_cheer', icon: '👏', label: '짝짝 박수', badge: '👏 ✨' },
  { id: 'happy_dance', icon: '💃', label: '신나는 춤', badge: '💃 🎵' }
];

const FRAME_LIST = [
  { id: 'polaroid', icon: '🤍', label: '폴라로이드' },
  { id: 'pearl_shell', icon: '🐚', label: '진주 조개' },
  { id: 'starlight', icon: '✨', label: '별빛 스탬프' }
];

// ==================== IndexedDB + localStorage 영구 사진첩 저장소 ====================
function openAlbumDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function readFallbackList() {
  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

function writeFallbackList(list) {
  try {
    // localStorage 용량 초과 방지를 위해 최근 16장 메타+썸네일 백업
    const trimmed = list.slice(0, 16);
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(trimmed));
  } catch (_) {}
}

async function loadAllAlbumPhotos() {
  try {
    const db = await openAlbumDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = Array.isArray(req.result) ? req.result : [];
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        resolve(items);
      };
      req.onerror = () => resolve(readFallbackList());
    });
  } catch (_) {
    return readFallbackList();
  }
}

async function saveAlbumPhotoRecord(record) {
  const curFallback = readFallbackList().filter((x) => x.id !== record.id);
  curFallback.unshift(record);
  writeFallbackList(curFallback);

  try {
    const db = await openAlbumDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (_) {}
}

async function deleteAlbumPhotoRecord(photoId) {
  const curFallback = readFallbackList().filter((x) => x.id !== photoId);
  writeFallbackList(curFallback);

  try {
    const db = await openAlbumDB();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(photoId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (_) {}
}

// ==================== 3D 해피 스마일 표정(^ ▽ ^ 반달 눈웃음 + 발그레 볼터치 + 활짝 입꼬리 + 머리 위 하트/음표) 스프라이트 ====================
const smileTextureCache = new Map();

function getHappySmileFaceTexture() {
  if (smileTextureCache.has('face')) return smileTextureCache.get('face');
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 160;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);

  // 양볼 발그레 복숭아빛 볼터치
  for (const cx of [54, 202]) {
    const g = ctx.createRadialGradient(cx, 96, 2, cx, 96, 28);
    g.addColorStop(0, 'rgba(255, 105, 145, 0.85)');
    g.addColorStop(0.6, 'rgba(255, 143, 171, 0.45)');
    g.addColorStop(1, 'rgba(255, 143, 171, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, 96, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  // 반달 모양으로 접힌 귀여운 눈웃음 (^  ^)
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#FFFDF7';
  ctx.lineWidth = 13;
  for (const ex of [78, 178]) {
    ctx.beginPath();
    ctx.arc(ex, 78, 22, Math.PI * 1.15, Math.PI * 1.85, false);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2B1D28';
  ctx.lineWidth = 8.5;
  for (const ex of [78, 178]) {
    ctx.beginPath();
    ctx.arc(ex, 78, 22, Math.PI * 1.15, Math.PI * 1.85, false);
    ctx.stroke();
  }

  // 활짝 올라간 행복한 미소 입꼬리 (▽)
  ctx.fillStyle = '#FF4D6D';
  ctx.strokeStyle = '#2B1D28';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(104, 102);
  ctx.quadraticCurveTo(128, 106, 152, 102);
  ctx.quadraticCurveTo(146, 134, 128, 134);
  ctx.quadraticCurveTo(110, 134, 104, 102);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  smileTextureCache.set('face', tex);
  return tex;
}

function getFloatingEmoteBadgeTexture(text = '❤️ ✨') {
  if (smileTextureCache.has(text)) return smileTextureCache.get(text);
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 128);

  ctx.fillStyle = 'rgba(255, 252, 242, 0.92)';
  ctx.strokeStyle = '#FFB703';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(28, 20, 200, 76, 38);
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 38px "Jua", "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#D90429';
  ctx.fillText(text, 128, 60);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  smileTextureCache.set(text, tex);
  return tex;
}

// 기계식 카메라 셔터 효과음 ("찰칵!")
function playShutterSound() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const now = ctx.currentTime;

    // 1차 기계식 미러 클릭 노이즈
    const bufLen = Math.floor(ctx.sampleRate * 0.08);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.012));
    }
    const noise1 = ctx.createBufferSource();
    noise1.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850;
    const g1 = ctx.createGain();
    g1.gain.value = 0.45;
    noise1.connect(bp);
    bp.connect(g1);
    g1.connect(ctx.destination);
    noise1.start(now);

    // 2차 커튼 닫힘 클릭 + 반짝 차임
    const noise2 = ctx.createBufferSource();
    noise2.buffer = buf;
    const g2 = ctx.createGain();
    g2.gain.value = 0.32;
    noise2.connect(bp);
    noise2.start(now + 0.055);

    [1046.5, 1318.5, 1567.98].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const eg = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = now + 0.08 + idx * 0.05;
      eg.gain.setValueAtTime(0.08, t0);
      eg.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.35);
      osc.connect(eg);
      eg.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.36);
    });
  } catch (_) {}
}

// ==================== 메인 포토 스튜디오 & 추억 앨범 컨트롤러 ====================
export function createPhotoStudioAndAlbumController(ctx) {
  const {
    THREE: T,
    scene,
    camera,
    renderer,
    getComposer,
    camRig,
    state,
    player,
    getTerrainHeightWorld,
    getWorldAvatarMesh,
    getLivingNPCs,
    getTreeEntities,
    setFieldHUDVisible,
    showToast,
    spawnBurst
  } = ctx;

  let cachedPhotos = [];
  let selectedPhotoId = null;
  let slideshowTimer = null;

  const studio = {
    active: false,
    poseId: 'v_pose',
    frameId: 'polaroid',
    zoomPct: 48,
    chapterTitle: '아쿠아리아의 반짝이는 하루',
    placeLabel: '크리스탈 수족관 돔 광장',
    camPos: new T.Vector3(),
    lookTarget: new T.Vector3(),
    savedFov: 50,
    savedPlayerPos: new T.Vector3(),
    savedPlayerYaw: 0,
    savedNpcs: [],
    hiddenObstructions: [],
    smileAttachments: [],
    studioParticles: [],
    studioLight: null,
    posePhase: 0,
    lastCapturedRecord: null
  };

  function updateAlbumBadgeCount() {
    const cnt = cachedPhotos.length;
    const topBadge = document.getElementById('pp-top-album-cnt');
    if (topBadge) {
      topBadge.textContent = cnt > 0 ? `앨범(${cnt})` : '앨범';
    }
  }

  async function initAlbumCache() {
    cachedPhotos = await loadAllAlbumPhotos();
    updateAlbumBadgeCount();
  }

  function mountPhotoStudioAndAlbumDOM() {
    const gc = document.getElementById('game-container');
    if (!gc || document.getElementById('pp-photo-album-root')) return;

    // 우상단 HUD 클러스터에 [🖼️ 앨범] 바로가기 버튼 장착!
    const topRight = gc.querySelector('.pp-hud-top-right');
    if (topRight && !document.getElementById('pp-top-album-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'pp-top-album-btn';
      btn.className = 'pp-top-icon-btn';
      btn.title = '추억 앨범 (찍은 기념사진 스크랩북)';
      btn.innerHTML = `
        <div class="pp-top-medallion"><span class="ico" style="font-size:18px;">🖼️</span></div>
        <span class="lbl" id="pp-top-album-cnt">앨범</span>
      `;
      topRight.insertBefore(btn, topRight.firstChild);
      btn.addEventListener('click', () => openAlbumModal());
    }

    const root = document.createElement('div');
    root.id = 'pp-photo-album-root';
    root.innerHTML = `
      <!-- 셔터 화이트 플래시 -->
      <div id="pp-shutter-white-flash" class="hidden"></div>

      <!-- STEP 5.1: 특별한 순간 기념사진 촬영 자동 제안 배너 -->
      <div id="pp-milestone-photo-prompt" class="hidden">
        <div class="pp-mpp-card">
          <div class="pp-mpp-icon">📸</div>
          <div class="pp-mpp-copy">
            <strong id="pp-mpp-title">제1장: 뭉치 대장님과 첫 생명 씨앗을 심은 날!</strong>
            <span>뭉치 대장님·해리·도리와 함께 활짝 웃으며 기념사진을 남길까요?</span>
          </div>
          <div class="pp-mpp-btns">
            <button type="button" id="pp-mpp-accept" class="pp-mpp-btn-yes">📸 다 같이 기념사진 찍기!</button>
            <button type="button" id="pp-mpp-later" class="pp-mpp-btn-no">나중에</button>
          </div>
        </div>
      </div>

      <!-- STEP 5.2: 황금 구도 기념 촬영 스튜디오 컨트롤 바 -->
      <div id="pp-commem-studio-hud" class="hidden">
        <div class="pp-cs-top-chip">
          <span>📸 <b id="pp-cs-chapter-lbl">아쿠아리아 기념 촬영</b></span>
          <span class="sep">·</span>
          <span>모두 카메라를 보며 스마일(^▽^)!</span>
          <button type="button" id="pp-cs-open-album" class="pp-cs-mini-btn">📖 추억 앨범</button>
          <button type="button" id="pp-cs-exit" class="pp-cs-close-btn">✕ 닫기</button>
        </div>

        <div class="pp-cs-bottom-dock">
          <div class="pp-cs-row">
            <div class="pp-cs-poses" id="pp-cs-pose-btns">
              ${POSE_LIST.map((p) => `
                <button type="button" class="pp-cs-pose-pill ${p.id === 'v_pose' ? 'active' : ''}" data-pose-id="${p.id}">
                  <span>${p.icon}</span><span>${p.label}</span>
                </button>
              `).join('')}
            </div>
            <div class="pp-cs-frames" id="pp-cs-frame-btns">
              ${FRAME_LIST.map((f) => `
                <button type="button" class="pp-cs-frame-pill ${f.id === 'polaroid' ? 'active' : ''}" data-frame-id="${f.id}">
                  <span>${f.icon}</span><span>${f.label}</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="pp-cs-shutter-row">
            <label class="pp-cs-zoom-wrap">
              <span>🔍 거리</span>
              <input type="range" id="pp-cs-zoom-range" min="10" max="90" value="48" />
            </label>
            <button type="button" id="pp-cs-shutter-btn" class="pp-cs-shutter-btn">📸 하나, 둘, 셋 찰칵!</button>
          </div>
        </div>
      </div>

      <!-- STEP 5.3: 폴라로이드 사진 현상 모달 (한 줄 일기 메모 즉시 작성!) -->
      <div id="pp-polaroid-develop-modal" class="hidden">
        <div class="pp-pdev-card">
          <div class="pp-pdev-kicker">✨ 찰칵! 추억 앨범에 새 사진이 인화되었어요!</div>
          <div class="pp-pdev-img-wrap">
            <img id="pp-pdev-img" alt="방금 찍은 기념사진" />
          </div>
          <input type="text" id="pp-pdev-memo-input" maxlength="60" placeholder="✏️ 오늘의 한 줄 일기를 적어 보세요 (예: 뭉치 대장님과 첫 새싹 성공!)" />
          <div class="pp-pdev-actions">
            <button type="button" id="pp-pdev-save-stay" class="pp-pdev-btn primary">💾 일기 저장 & 계속 찍기</button>
            <button type="button" id="pp-pdev-open-album" class="pp-pdev-btn accent">📖 추억 앨범 열기</button>
            <button type="button" id="pp-pdev-finish" class="pp-pdev-btn">마을로 돌아가기</button>
          </div>
        </div>
      </div>

      <!-- STEP 5.3: 인게임 『📖 추억 앨범 (추억 스크랩북)』 전체 모달 -->
      <div id="pp-memory-album-modal" class="hidden">
        <div class="pp-malb-shell">
          <div class="pp-malb-head">
            <div class="pp-malb-title">
              <span>📖 아쿠아리아 추억 앨범</span>
              <small id="pp-malb-count-lbl">0장의 소중한 추억</small>
            </div>
            <div class="pp-malb-head-actions">
              <button type="button" id="pp-malb-slideshow-btn" class="pp-malb-util-btn">▶️ 슬라이드쇼</button>
              <button type="button" id="pp-malb-take-new-btn" class="pp-malb-util-btn highlight">📸 새 기념사진 찍기</button>
              <button type="button" id="pp-malb-close-btn" class="pp-malb-close-btn" aria-label="앨범 닫기">✕</button>
            </div>
          </div>

          <div class="pp-malb-body">
            <!-- 좌측 폴라로이드 썸네일 그리드 -->
            <div class="pp-malb-grid" id="pp-malb-grid"></div>

            <!-- 우측 선택 사진 크게 보기 & 한 줄 일기 / 즐겨찾기 / 다운로드 / 삭제 -->
            <div class="pp-malb-viewer" id="pp-malb-viewer">
              <div class="pp-malb-empty" id="pp-malb-empty">
                <div style="font-size:38px;">📸</div>
                <strong>아직 찍은 기념사진이 없어요!</strong>
                <span>뭉치 대장님, 해리, 도리와 함께 첫 기념사진을 찍어 추억 앨범을 채워 보세요.</span>
              </div>
              <div class="pp-malb-detail hidden" id="pp-malb-detail">
                <div class="pp-malb-big-wrap">
                  <img id="pp-malb-big-img" alt="추억 사진 크게 보기" />
                </div>
                <div class="pp-malb-meta-row">
                  <div>
                    <strong id="pp-malb-d-title">제1장 기념사진</strong>
                    <small id="pp-malb-d-date">2026.12.08 · 크리스탈 수족관 돔</small>
                  </div>
                  <button type="button" id="pp-malb-fav-btn" class="pp-malb-icon-btn" title="즐겨찾기">🤍</button>
                </div>
                <div class="pp-malb-memo-row">
                  <input type="text" id="pp-malb-memo-edit" maxlength="60" placeholder="✏️ 한 줄 추억 일기를 남겨 보세요..." />
                  <button type="button" id="pp-malb-memo-save">저장</button>
                </div>
                <div class="pp-malb-tool-row">
                  <button type="button" id="pp-malb-download-btn" class="pp-malb-act-btn">💾 휴대폰/PC 갤러리 저장</button>
                  <button type="button" id="pp-malb-delete-btn" class="pp-malb-act-btn danger">🗑️ 사진 삭제</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    gc.appendChild(root);

    bindStudioEvents();
    initAlbumCache();
  }

  let pendingOfferOpts = null;

  function offerMilestonePhoto(opts = {}) {
    pendingOfferOpts = {
      chapterTitle: opts.chapterTitle || '아쿠아리아의 특별한 순간!',
      placeLabel: opts.placeLabel || '크리스탈 수족관 돔',
      backdropPos: opts.backdropPos || null
    };
    const titleEl = document.getElementById('pp-mpp-title');
    if (titleEl) titleEl.textContent = pendingOfferOpts.chapterTitle;
    document.getElementById('pp-milestone-photo-prompt')?.classList.remove('hidden');
  }

  // ==================== STEP 5.1 & 5.2: 황금 구도 자동 세팅(stagePhotoComposition) & 웃는 표정 부착 ====================
  function attachActorSmileOverlay(meshObj, badgeText = '❤️ ✨') {
    if (!meshObj) return;
    meshObj.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(meshObj);
    const size = box.getSize(new T.Vector3());
    const h = Math.max(1.2, Math.min(2.3, size.y || 1.7));

    const faceSprite = new T.Sprite(
      new T.SpriteMaterial({
        map: getHappySmileFaceTexture(),
        transparent: true,
        depthTest: false,
        depthWrite: false
      })
    );
    faceSprite.scale.set(0.42, 0.26, 1);
    faceSprite.position.set(0, h * 0.72, 0.28);
    faceSprite.renderOrder = 45;
    meshObj.add(faceSprite);

    const badgeSprite = new T.Sprite(
      new T.SpriteMaterial({
        map: getFloatingEmoteBadgeTexture(badgeText),
        transparent: true,
        depthTest: false,
        depthWrite: false
      })
    );
    badgeSprite.scale.set(0.58, 0.29, 1);
    badgeSprite.position.set(0, h + 0.34, 0);
    badgeSprite.renderOrder = 46;
    meshObj.add(badgeSprite);

    studio.smileAttachments.push({ parent: meshObj, faceSprite, badgeSprite, baseBadgeY: h + 0.34 });
  }

  function clearSmileAttachments() {
    for (const item of studio.smileAttachments) {
      item.parent?.remove(item.faceSprite);
      item.parent?.remove(item.badgeSprite);
    }
    studio.smileAttachments.length = 0;
  }

  function stagePhotoComposition(opts = {}) {
    studio.chapterTitle = opts.chapterTitle || '아쿠아리아 친구들과 반짝이는 추억!';
    studio.placeLabel = opts.placeLabel || (Math.hypot(player.pos.x, player.pos.z) > 58 ? '수족관 돔 밖 심해 산호초' : '크리스탈 수족관 돔 광장');

    // 배경 포커스 지점 결정 (새로 지은 건물 / 중앙 세계수 / 남쪽 고래 바다)
    let bgX = opts.backdropPos?.x ?? 0;
    let bgZ = opts.backdropPos?.z ?? 0;
    if (!opts.backdropPos && Math.hypot(player.pos.x, player.pos.z) < 2.2) {
      bgX = 0;
      bgZ = -4.0;
    }

    // 주인공 중심 좌표
    const px = player.pos.x;
    const pz = player.pos.z;
    const py = getTerrainHeightWorld(px, pz);

    // 배경(bg) -> 주인공(p) 방향 벡터를 구해 카메라를 주인공 앞쪽에 두면 배경에 건물/세계수가 황금 구도로 걸림!
    let dirX = px - bgX;
    let dirZ = pz - bgZ;
    let dLen = Math.hypot(dirX, dirZ);
    if (dLen < 0.5) {
      dirX = Math.sin(camRig.yaw);
      dirZ = Math.cos(camRig.yaw);
      dLen = Math.hypot(dirX, dirZ) || 1;
    }
    dirX /= dLen;
    dirZ /= dLen;

    // 카메라 우측 직교 벡터
    const rightX = dirZ;
    const rightZ = -dirX;

    const camDist = THREE.MathUtils.lerp(7.8, 3.4, studio.zoomPct / 100);
    const camX = px + dirX * camDist;
    const camZ = pz + dirZ * camDist;
    const camY = py + 1.52;

    studio.camPos.set(camX, camY, camZ);
    studio.lookTarget.set(px - dirX * 0.6, py + 1.18, pz - dirZ * 0.6);

    // 주인공이 카메라 렌즈를 정면으로 바라보게 회전
    const faceCamYaw = Math.atan2(camX - px, camZ - pz);
    player.facingYaw = faceCamYaw;
    const av = getWorldAvatarMesh?.();
    if (av) {
      av.position.set(px, py, pz);
      av.rotation.y = faceCamYaw;
    }

    // 마을 친구들(뭉치 · 해리 · 도리) 자동 소환 & 겹치지 않는 반원형 V자 대형 정렬 + 카메라 응시!
    studio.savedNpcs = [];
    const npcs = getLivingNPCs?.() || [];
    const slots = [
      { id: 'mungchi', side: -1.42, back: -0.32, badge: '❤️ ^▽^' },
      { id: 'haeri', side: 1.42, back: -0.32, badge: '🎵 폴짝!' },
      { id: 'dori', side: -2.55, back: -0.68, badge: '✨ 최고!' }
    ];

    clearSmileAttachments();
    if (av) attachActorSmileOverlay(av, '✌️ ^▽^');

    for (const sl of slots) {
      const npc = npcs.find((n) => n.id === sl.id);
      if (!npc || !npc.mesh) continue;
      studio.savedNpcs.push({
        npc,
        x: npc.x,
        z: npc.z,
        yaw: npc.yaw,
        mode: npc.mode
      });
      const nx = px + rightX * sl.side - dirX * Math.abs(sl.back);
      const nz = pz + rightZ * sl.side - dirZ * Math.abs(sl.back);
      const ny = getTerrainHeightWorld(nx, nz);
      const nYaw = Math.atan2(camX - nx, camZ - nz);

      npc.mode = 'cutscene';
      npc.x = nx;
      npc.z = nz;
      npc.yaw = nYaw;
      npc.mesh.visible = true;
      npc.mesh.position.set(nx, ny, nz);
      npc.mesh.rotation.y = nYaw;
      attachActorSmileOverlay(npc.mesh, sl.badge);
    }

    // 카메라와 주인공 사이 시야를 가리는 나무 일시 투명화/숨김
    studio.hiddenObstructions.forEach((m) => { m.visible = true; });
    studio.hiddenObstructions = [];
    const trees = getTreeEntities?.() || [];
    for (const tr of trees) {
      if (!tr.mesh || !tr.mesh.visible) continue;
      const toCam = Math.hypot(tr.x - camX, tr.z - camZ);
      const toPlayer = Math.hypot(tr.x - px, tr.z - pz);
      if (toCam < camDist + 0.8 && toPlayer < camDist) {
        tr.mesh.visible = false;
        studio.hiddenObstructions.push(tr.mesh);
      }
    }
  }

  function enterCommemorativeStudio(opts = {}) {
    document.getElementById('pp-milestone-photo-prompt')?.classList.add('hidden');
    document.getElementById('pp-memory-album-modal')?.classList.add('hidden');

    if (!studio.active) {
      studio.active = true;
      studio.savedFov = camera.fov;
      studio.savedPlayerPos.copy(player.pos);
      studio.savedPlayerYaw = player.facingYaw;
    }

    studio.poseId = 'v_pose';
    studio.posePhase = 0;
    setFieldHUDVisible(false);

    if (!studio.studioLight) {
      studio.studioLight = new T.PointLight(0xFFF3C4, 1.65, 18);
      scene.add(studio.studioLight);
    }

    stagePhotoComposition(opts);
    studio.studioLight.position.set(studio.camPos.x, studio.camPos.y + 1.8, studio.camPos.z);

    camera.fov = 42;
    camera.updateProjectionMatrix();

    const lbl = document.getElementById('pp-cs-chapter-lbl');
    if (lbl) lbl.textContent = studio.chapterTitle;
    document.querySelectorAll('.pp-cs-pose-pill').forEach((b) => b.classList.toggle('active', b.dataset.poseId === studio.poseId));
    document.getElementById('pp-commem-studio-hud')?.classList.remove('hidden');

    spawnBurst(player.pos, '#FFE66D', 20);
  }

  function exitCommemorativeStudio() {
    if (!studio.active) return;
    studio.active = false;
    document.getElementById('pp-commem-studio-hud')?.classList.add('hidden');
    document.getElementById('pp-polaroid-develop-modal')?.classList.add('hidden');

    clearSmileAttachments();

    for (const sv of studio.savedNpcs) {
      sv.npc.x = sv.x;
      sv.npc.z = sv.z;
      sv.npc.yaw = sv.yaw;
      sv.npc.mode = 'move';
      const ny = getTerrainHeightWorld(sv.x, sv.z);
      sv.npc.mesh.position.set(sv.x, ny, sv.z);
      sv.npc.mesh.rotation.set(0, sv.yaw, 0);
    }
    studio.savedNpcs = [];

    const av = getWorldAvatarMesh?.();
    if (av) {
      av.rotation.z = 0;
      av.position.y = player.pos.y;
    }

    studio.hiddenObstructions.forEach((m) => { m.visible = true; });
    studio.hiddenObstructions = [];

    if (studio.studioLight) {
      scene.remove(studio.studioLight);
      studio.studioLight = null;
    }

    camera.fov = studio.savedFov || 50;
    camera.updateProjectionMatrix();
    setFieldHUDVisible(true);
  }

  // ==================== STEP 5.3: 3D 캔버스 클린 캡처 & 폴라로이드 프레임 합성 & IndexedDB 저장 ====================
  async function captureCommemorativePhoto() {
    if (!renderer || !scene || !camera) return;

    playShutterSound();

    // 화이트 플래시 연출
    const flashEl = document.getElementById('pp-shutter-white-flash');
    if (flashEl) {
      flashEl.classList.remove('hidden');
      setTimeout(() => flashEl.classList.add('hidden'), 260);
    }

    // 3D WebGL 1프레임 즉시 강제 렌더링 (UI 오버레이 없는 순수 3D 장면)
    const comp = getComposer?.();
    if (comp) comp.render();
    else renderer.render(scene, camera);

    const srcCanvas = renderer.domElement;
    const outW = 960;
    const outH = 640;
    const cv = document.createElement('canvas');
    cv.width = outW;
    cv.height = outH;
    const ctx2d = cv.getContext('2d');

    const frameId = studio.frameId || 'polaroid';
    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    // 프레임 배경 스킨
    if (frameId === 'pearl_shell') {
      const g = ctx2d.createLinearGradient(0, 0, outW, outH);
      g.addColorStop(0, '#FFF5F8');
      g.addColorStop(0.5, '#E8FBFF');
      g.addColorStop(1, '#FFF1D6');
      ctx2d.fillStyle = g;
    } else if (frameId === 'starlight') {
      const g = ctx2d.createLinearGradient(0, 0, outW, outH);
      g.addColorStop(0, '#0A2463');
      g.addColorStop(0.55, '#1E56A0');
      g.addColorStop(1, '#3B1E77');
      ctx2d.fillStyle = g;
    } else {
      ctx2d.fillStyle = '#FFFDF8';
    }
    ctx2d.fillRect(0, 0, outW, outH);

    // 사진 이미지 영역 (비율 유지 센터 크롭)
    const padX = 34;
    const padTop = 30;
    const picW = outW - padX * 2;
    const picH = outH - 134;

    const srcAspect = srcCanvas.width / Math.max(1, srcCanvas.height);
    const dstAspect = picW / picH;
    let sx = 0;
    let sy = 0;
    let sw = srcCanvas.width;
    let sh = srcCanvas.height;
    if (srcAspect > dstAspect) {
      sw = Math.round(srcCanvas.height * dstAspect);
      sx = Math.round((srcCanvas.width - sw) * 0.5);
    } else {
      sh = Math.round(srcCanvas.width / dstAspect);
      sy = Math.round((srcCanvas.height - sh) * 0.5);
    }

    ctx2d.save();
    ctx2d.beginPath();
    ctx2d.roundRect(padX, padTop, picW, picH, 16);
    ctx2d.clip();
    ctx2d.drawImage(srcCanvas, sx, sy, sw, sh, padX, padTop, picW, picH);
    ctx2d.restore();

    // 테두리 장식 라인
    ctx2d.strokeStyle = frameId === 'starlight' ? '#FFD166' : frameId === 'pearl_shell' ? '#FF758F' : '#E6DCCB';
    ctx2d.lineWidth = 4;
    ctx2d.beginPath();
    ctx2d.roundRect(padX, padTop, picW, picH, 16);
    ctx2d.stroke();

    // 프레임별 코너 스탬프
    ctx2d.font = '26px sans-serif';
    if (frameId === 'pearl_shell') {
      ctx2d.fillText('🐚', padX + 12, padTop + 34);
      ctx2d.fillText('🪸', padX + picW - 42, padTop + 34);
    } else if (frameId === 'starlight') {
      ctx2d.fillText('✨', padX + 12, padTop + 34);
      ctx2d.fillText('🌟', padX + picW - 42, padTop + 34);
    }

    // 하단 폴라로이드 캡션(챕터 타이틀 · 날짜 · 촬영 장소)
    const isDarkFrame = frameId === 'starlight';
    ctx2d.fillStyle = isDarkFrame ? '#FFFDF7' : '#3B2B22';
    ctx2d.font = 'bold 24px "Jua", sans-serif';
    ctx2d.fillText(studio.chapterTitle, padX + 6, outH - 58);

    ctx2d.fillStyle = isDarkFrame ? '#90F1EF' : '#8C6D53';
    ctx2d.font = 'bold 16px "Gowun Dodum", sans-serif';
    ctx2d.fillText(`📍 ${studio.placeLabel}  ·  🗓️ ${dateStr}`, padX + 6, outH - 26);

    const poseSpec = POSE_LIST.find((p) => p.id === studio.poseId) || POSE_LIST[0];
    ctx2d.textAlign = 'right';
    ctx2d.fillStyle = isDarkFrame ? '#FFD166' : '#D9822B';
    ctx2d.font = 'bold 19px "Jua", sans-serif';
    ctx2d.fillText(`${poseSpec.icon} ${poseSpec.label} · AQUARIA`, outW - padX - 6, outH - 36);
    ctx2d.textAlign = 'left';

    const jpegDataUrl = cv.toDataURL('image/jpeg', 0.88);
    const record = {
      id: `photo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
      dateStr,
      chapterTitle: studio.chapterTitle,
      placeLabel: studio.placeLabel,
      poseId: studio.poseId,
      frameId,
      memo: '',
      favorite: false,
      dataUrl: jpegDataUrl
    };

    await saveAlbumPhotoRecord(record);
    cachedPhotos = await loadAllAlbumPhotos();
    selectedPhotoId = record.id;
    studio.lastCapturedRecord = record;
    updateAlbumBadgeCount();

    const devImg = document.getElementById('pp-pdev-img');
    const memoIn = document.getElementById('pp-pdev-memo-input');
    if (devImg) devImg.src = jpegDataUrl;
    if (memoIn) memoIn.value = '';
    document.getElementById('pp-polaroid-develop-modal')?.classList.remove('hidden');
  }

  async function saveDevelopedPhotoMemoIfAny() {
    const rec = studio.lastCapturedRecord;
    const memoIn = document.getElementById('pp-pdev-memo-input');
    if (!rec || !memoIn) return;
    const txt = memoIn.value.trim();
    if (txt !== rec.memo) {
      rec.memo = txt;
      await saveAlbumPhotoRecord(rec);
      cachedPhotos = await loadAllAlbumPhotos();
    }
  }

  // ==================== STEP 5.3: 인게임 『📖 추억 앨범』 렌더링 & 슬라이드쇼 & 갤러리 다운로드 ====================
  function stopSlideshow() {
    if (slideshowTimer) {
      clearInterval(slideshowTimer);
      slideshowTimer = null;
    }
    const btn = document.getElementById('pp-malb-slideshow-btn');
    if (btn) btn.textContent = '▶️ 슬라이드쇼';
  }

  function toggleSlideshow() {
    if (slideshowTimer) {
      stopSlideshow();
      return;
    }
    if (cachedPhotos.length === 0) {
      showToast('먼저 멋진 기념사진을 1장 이상 촬영해 보세요!');
      return;
    }
    const btn = document.getElementById('pp-malb-slideshow-btn');
    if (btn) btn.textContent = '⏸️ 슬라이드쇼 정지';
    slideshowTimer = setInterval(() => {
      if (!cachedPhotos.length) {
        stopSlideshow();
        return;
      }
      const curIdx = cachedPhotos.findIndex((p) => p.id === selectedPhotoId);
      const nextIdx = (curIdx + 1) % cachedPhotos.length;
      selectedPhotoId = cachedPhotos[nextIdx].id;
      renderAlbumModalContents();
    }, 2600);
  }

  async function openAlbumModal() {
    stopSlideshow();
    if (studio.active) {
      document.getElementById('pp-polaroid-develop-modal')?.classList.add('hidden');
      exitCommemorativeStudio();
    }
    setFieldHUDVisible(false);
    cachedPhotos = await loadAllAlbumPhotos();
    updateAlbumBadgeCount();
    if (!selectedPhotoId || !cachedPhotos.some((p) => p.id === selectedPhotoId)) {
      selectedPhotoId = cachedPhotos[0]?.id || null;
    }
    renderAlbumModalContents();
    document.getElementById('pp-memory-album-modal')?.classList.remove('hidden');
  }

  function closeAlbumModal() {
    stopSlideshow();
    document.getElementById('pp-memory-album-modal')?.classList.add('hidden');
    setFieldHUDVisible(true);
  }

  function renderAlbumModalContents() {
    const cntLbl = document.getElementById('pp-malb-count-lbl');
    const gridEl = document.getElementById('pp-malb-grid');
    const emptyEl = document.getElementById('pp-malb-empty');
    const detailEl = document.getElementById('pp-malb-detail');

    if (cntLbl) cntLbl.textContent = `${cachedPhotos.length}장의 소중한 추억`;
    if (!gridEl || !emptyEl || !detailEl) return;

    if (cachedPhotos.length === 0) {
      gridEl.innerHTML = '';
      emptyEl.classList.remove('hidden');
      detailEl.classList.add('hidden');
      return;
    }

    emptyEl.classList.add('hidden');
    detailEl.classList.remove('hidden');

    const sel = cachedPhotos.find((p) => p.id === selectedPhotoId) || cachedPhotos[0];
    selectedPhotoId = sel.id;

    gridEl.innerHTML = cachedPhotos.map((p) => `
      <button type="button" class="pp-malb-thumb ${p.id === sel.id ? 'active' : ''}" data-photo-id="${p.id}">
        <div class="thumb-pic">
          <img src="${p.dataUrl}" alt="${p.chapterTitle}" loading="lazy" />
          ${p.favorite ? '<span class="fav-tag">❤️</span>' : ''}
        </div>
        <div class="thumb-cap">${p.chapterTitle}</div>
        <div class="thumb-sub">${p.memo ? `“${p.memo}”` : p.dateStr}</div>
      </button>
    `).join('');

    gridEl.querySelectorAll('.pp-malb-thumb').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPhotoId = btn.dataset.photoId;
        renderAlbumModalContents();
      });
    });

    const bigImg = document.getElementById('pp-malb-big-img');
    const dTitle = document.getElementById('pp-malb-d-title');
    const dDate = document.getElementById('pp-malb-d-date');
    const favBtn = document.getElementById('pp-malb-fav-btn');
    const memoEdit = document.getElementById('pp-malb-memo-edit');

    if (bigImg) bigImg.src = sel.dataUrl;
    if (dTitle) dTitle.textContent = sel.chapterTitle;
    if (dDate) dDate.textContent = `📍 ${sel.placeLabel} · 🗓️ ${sel.dateStr}`;
    if (favBtn) favBtn.textContent = sel.favorite ? '❤️' : '🤍';
    if (memoEdit) memoEdit.value = sel.memo || '';
  }

  function bindStudioEvents() {
    document.getElementById('pp-mpp-accept')?.addEventListener('click', () => {
      enterCommemorativeStudio(pendingOfferOpts || {});
    });
    document.getElementById('pp-mpp-later')?.addEventListener('click', () => {
      document.getElementById('pp-milestone-photo-prompt')?.classList.add('hidden');
    });

    document.getElementById('pp-cs-exit')?.addEventListener('click', exitCommemorativeStudio);
    document.getElementById('pp-cs-open-album')?.addEventListener('click', openAlbumModal);
    document.getElementById('pp-cs-shutter-btn')?.addEventListener('click', () => {
      captureCommemorativePhoto();
    });

    document.getElementById('pp-cs-zoom-range')?.addEventListener('input', (e) => {
      studio.zoomPct = Number(e.target.value);
      if (studio.active) {
        const av = getWorldAvatarMesh?.();
        const px = player.pos.x;
        const pz = player.pos.z;
        const py = getTerrainHeightWorld(px, pz);
        const dirX = Math.sin(player.facingYaw);
        const dirZ = Math.cos(player.facingYaw);
        const camDist = THREE.MathUtils.lerp(7.8, 3.2, studio.zoomPct / 100);
        studio.camPos.set(px + dirX * camDist, py + 1.50, pz + dirZ * camDist);
        if (av) av.rotation.y = player.facingYaw;
      }
    });

    document.querySelectorAll('.pp-cs-pose-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        studio.poseId = btn.dataset.poseId || 'v_pose';
        studio.posePhase = 0;
        document.querySelectorAll('.pp-cs-pose-pill').forEach((b) => b.classList.toggle('active', b === btn));
        const spec = POSE_LIST.find((p) => p.id === studio.poseId) || POSE_LIST[0];
        // 머리 위 이모트 배지 동기 업데이트!
        for (const item of studio.smileAttachments) {
          item.badgeSprite.material.map = getFloatingEmoteBadgeTexture(spec.badge);
          item.badgeSprite.material.needsUpdate = true;
        }
        spawnBurst(player.pos, '#FFE66D', 14);
      });
    });

    document.querySelectorAll('.pp-cs-frame-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        studio.frameId = btn.dataset.frameId || 'polaroid';
        document.querySelectorAll('.pp-cs-frame-pill').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    document.getElementById('pp-pdev-save-stay')?.addEventListener('click', async () => {
      await saveDevelopedPhotoMemoIfAny();
      document.getElementById('pp-polaroid-develop-modal')?.classList.add('hidden');
      showToast('📖 추억 앨범에 사진과 한 줄 일기가 소중히 저장되었어요!');
    });
    document.getElementById('pp-pdev-open-album')?.addEventListener('click', async () => {
      await saveDevelopedPhotoMemoIfAny();
      openAlbumModal();
    });
    document.getElementById('pp-pdev-finish')?.addEventListener('click', async () => {
      await saveDevelopedPhotoMemoIfAny();
      exitCommemorativeStudio();
      showToast('📖 추억 앨범에 오늘의 기념사진이 간직되었어요!');
    });

    // 추억 앨범 모달 이벤트
    document.getElementById('pp-malb-close-btn')?.addEventListener('click', closeAlbumModal);
    document.getElementById('pp-malb-slideshow-btn')?.addEventListener('click', toggleSlideshow);
    document.getElementById('pp-malb-take-new-btn')?.addEventListener('click', () => {
      closeAlbumModal();
      enterCommemorativeStudio({});
    });

    document.getElementById('pp-malb-fav-btn')?.addEventListener('click', async () => {
      const sel = cachedPhotos.find((p) => p.id === selectedPhotoId);
      if (!sel) return;
      sel.favorite = !sel.favorite;
      await saveAlbumPhotoRecord(sel);
      cachedPhotos = await loadAllAlbumPhotos();
      renderAlbumModalContents();
    });

    document.getElementById('pp-malb-memo-save')?.addEventListener('click', async () => {
      const sel = cachedPhotos.find((p) => p.id === selectedPhotoId);
      const inp = document.getElementById('pp-malb-memo-edit');
      if (!sel || !inp) return;
      sel.memo = inp.value.trim();
      await saveAlbumPhotoRecord(sel);
      cachedPhotos = await loadAllAlbumPhotos();
      renderAlbumModalContents();
      showToast('✏️ 추억 사진에 한 줄 일기를 저장했어요!');
    });

    document.getElementById('pp-malb-download-btn')?.addEventListener('click', () => {
      const sel = cachedPhotos.find((p) => p.id === selectedPhotoId);
      if (!sel) return;
      const a = document.createElement('a');
      a.href = sel.dataUrl;
      a.download = `aquaria_memory_${sel.id}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('💾 기념사진 이미지를 기기에 다운로드했어요!');
    });

    document.getElementById('pp-malb-delete-btn')?.addEventListener('click', async () => {
      const sel = cachedPhotos.find((p) => p.id === selectedPhotoId);
      if (!sel) return;
      await deleteAlbumPhotoRecord(sel.id);
      cachedPhotos = await loadAllAlbumPhotos();
      selectedPhotoId = cachedPhotos[0]?.id || null;
      updateAlbumBadgeCount();
      renderAlbumModalContents();
      showToast('🗑️ 선택한 사진을 앨범에서 정리했어요.');
    });
  }

  // ==================== 매 프레임 스튜디오 카메라 & 주인공+NPC 합동 포즈 애니메이션 ====================
  function tickPhotoStudio(dt, tSec) {
    if (!studio.active || !camera) return false;

    studio.posePhase += dt * 5.2;
    camera.position.lerp(studio.camPos, Math.min(1, dt * 8.0));
    camera.lookAt(studio.lookTarget);

    // 주인공 & 스마일 NPC 일동 합동 포즈 모션!
    const av = getWorldAvatarMesh?.();
    const actors = [];
    if (av) actors.push({ mesh: av, baseY: getTerrainHeightWorld(player.pos.x, player.pos.z), baseYaw: player.facingYaw, phaseOff: 0 });
    studio.savedNpcs.forEach((sv, idx) => {
      if (sv.npc?.mesh) {
        actors.push({
          mesh: sv.npc.mesh,
          baseY: getTerrainHeightWorld(sv.npc.x, sv.npc.z),
          baseYaw: sv.npc.yaw,
          phaseOff: idx * 0.22
        });
      }
    });

    for (const ac of actors) {
      const ph = studio.posePhase + ac.phaseOff;
      if (studio.poseId === 'hurray_jump') {
        ac.mesh.position.y = ac.baseY + Math.abs(Math.sin(ph * 1.35)) * 0.42;
        ac.mesh.rotation.z = Math.sin(ph * 1.35) * 0.08;
        ac.mesh.rotation.y = ac.baseYaw;
      } else if (studio.poseId === 'happy_dance') {
        ac.mesh.position.y = ac.baseY + Math.abs(Math.sin(ph * 1.6)) * 0.22;
        ac.mesh.rotation.z = Math.sin(ph * 1.6) * 0.16;
        ac.mesh.rotation.y = ac.baseYaw + Math.sin(ph * 0.8) * 0.35;
      } else if (studio.poseId === 'clap_cheer') {
        ac.mesh.position.y = ac.baseY + Math.abs(Math.sin(ph * 2.2)) * 0.12;
        ac.mesh.rotation.z = Math.sin(ph * 2.2) * 0.06;
        ac.mesh.rotation.y = ac.baseYaw;
      } else if (studio.poseId === 'hand_heart') {
        ac.mesh.position.y = ac.baseY + Math.sin(ph * 0.9) * 0.04 + 0.04;
        ac.mesh.rotation.z = Math.sin(ph * 0.9) * 0.10;
        ac.mesh.rotation.y = ac.baseYaw;
      } else {
        // v_pose (귀엽게 갸우뚱 브이 포즈!)
        ac.mesh.position.y = ac.baseY + Math.abs(Math.sin(ph * 1.1)) * 0.08;
        ac.mesh.rotation.z = 0.09 + Math.sin(ph * 1.1) * 0.04;
        ac.mesh.rotation.y = ac.baseYaw;
      }
    }

    // 머리 위 하트/별빛 배지 살랑살랑 부유
    studio.smileAttachments.forEach((it, idx) => {
      it.badgeSprite.position.y = it.baseBadgeY + Math.sin(tSec * 3.8 + idx) * 0.06;
    });

    // 화면 주변 별빛 꽃잎/물방울 파티클 은은하게 생성
    if (Math.random() < 0.18) {
      const pPos = new T.Vector3(
        player.pos.x + (Math.random() - 0.5) * 5.2,
        player.pos.y + 0.8 + Math.random() * 1.8,
        player.pos.z + (Math.random() - 0.5) * 3.5
      );
      spawnBurst(pPos, Math.random() < 0.5 ? '#FFE66D' : '#72EFDD', 2);
    }

    return true;
  }

  const api = {
    mountPhotoStudioAndAlbumDOM,
    offerMilestonePhoto,
    stagePhotoComposition,
    enterCommemorativeStudio,
    exitCommemorativeStudio,
    captureCommemorativePhoto,
    openAlbumModal,
    closeAlbumModal,
    tickPhotoStudio,
    getAlbumPhotos: () => cachedPhotos,
    isStudioActive: () => studio.active
  };

  if (typeof window !== 'undefined') {
    window.__aquariaPhotoStudio = api;
  }
  return api;
}
