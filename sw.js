// sw.js — 아쿠아리아 모바일 풀스크린 PWA Network-First 즉시 갱신 서비스 워커 (aquaria-cache-v44)
const CACHE_NAME = 'aquaria-cache-v44';
const CORE_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './petit-planet.css',
  './petit-ui-art.js',
  './petit-catalog.js',
  './petit-textures.js',
  './petit-glb-loader.js',
  './petit-director-qol.js',
  './petit-tools-avatar.js',
  './petit-mesh-factory.js',
  './petit-petit-features.js',
  './petit-farm-garden-vfx.js',
  './petit-story-living-npc.js',
  './petit-photo-album.js',
  './petit-title-diorama.js',
  './petit-stamina-hunger.js',
  './petit-map-decorator.js',
  './petit-deepsea-hunting.js',
  './petit-systems.js',
  './petit-main.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_SHELL).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.pathname.startsWith('/api/')) return;

  // STEP 3: 모든 HTML / JS / CSS / Manifest는 무조건 Network-First(no-cache 재검증)로 최신 코드를 즉시 로드하고 오프라인일 때만 캐시 사용
  const isCodeOrMarkup = url.pathname === '/' || /\.(html|js|mjs|css|json|webmanifest)$/i.test(url.pathname);
  if (isCodeOrMarkup) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.status === 200 && url.origin === self.location.origin) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  // 3D .glb 및 이미지/폰트도 Network-First 후 캐시 폴백으로 구버전 고착 방지 + 오프라인 지원
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
