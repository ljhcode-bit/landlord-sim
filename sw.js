// sw.js — 아쿠아리아 모바일 풀스크린 PWA 고속 로딩 & 오프라인 캐시 서비스 워커
const CACHE_NAME = 'aquaria-pwa-cache-v2';
const CORE_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './petit-planet.css',
  './petit-ui-art.js',
  './petit-catalog.js',
  './petit-textures.js',
  './petit-glb-loader.js',
  './petit-tools-avatar.js',
  './petit-mesh-factory.js',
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

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.pathname.startsWith('/api/')) return;

  // 3D .glb 모델 및 아이콘/이미지는 캐시 우선 + 백그라운드 갱신으로 모바일 로딩 속도 극대화
  const isHeavyStatic = /\.(glb|png|jpg|jpeg|webp|woff|woff2)$/i.test(url.pathname);
  if (isHeavyStatic) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const fresh = await fetch(req);
          if (fresh && fresh.status === 200) {
            cache.put(req, fresh.clone());
          }
          return fresh;
        } catch (err) {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // HTML / JS / CSS는 최신 코드 즉시 반영을 위해 Network-First + 오프라인 시 캐시 폴백
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
