// sw.js — 아쿠아리아 모바일 풀스크린 PWA Network-First 즉시 갱신 서비스 워커 (aquaria-cache-v70)
const CACHE_NAME = 'aquaria-cache-v70';
const CORE_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './petit-planet.css',
  './aquaria-design-system.css',
  './petit-ui-art.js',
  './petit-glb-icon-studio.js',
  './petit-catalog.js',
  './petit-textures.js',
  './petit-glb-loader.js',
  './petit-loading-gallery.js',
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
  './petit-aquaria-social-data.js',
  './petit-aquaria-social-world.js',
  './petit-hyper-addiction-data.js',
  './petit-hyper-addiction-engine.js',
  './petit-saga-story-data.js',
  './petit-saga-story-engine.js',
  './petit-juice-controls.js',
  './petit-decor-dressroom-core.js',
  './petit-decor-synergy-lots.js',
  './petit-visual-tutorials.js',
  './petit-production-readiness.js',
  './petit-systems.js',
  './petit-main.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/models/ui_icons/ui_shell_smartphone.glb',
  './assets/models/ui_icons/ui_quest_clipboard.glb',
  './assets/models/ui_icons/ui_pearl_coin_emblem.glb',
  './assets/models/ui_icons/ui_stamina_berry_bolt.glb',
  './assets/models/ui_icons/ui_wooden_toolbox.glb',
  './assets/models/ui_icons/ui_chibi_glove_hand.glb',
  './assets/models/ui_icons/ui_shell_watering_can.glb',
  './assets/models/ui_icons/ui_seed_pouch.glb',
  './assets/models/ui_icons/ui_coral_shovel_axe.glb',
  './assets/models/ui_icons/ui_polaroid_camera_album.glb',
  './assets/models/ui_icons/ui_adventurer_backpack.glb',
  './assets/models/ui_icons/ui_otter_treasure_chest.glb',
  './assets/models/ui_icons/ui_illustrated_encyclopedia.glb',
  './assets/models/ui_icons/ui_decorator_house_brush.glb',
  './assets/models/ui_icons/ui_compass_gear_menu.glb',
  './assets/models/social/aqua_grand_aquarium_dome.glb',
  './assets/models/social/prop_jellyfish_umbrella.glb',
  './assets/models/social/stage_coral_pipe_organ.glb',
  './assets/models/social/table_captain_puffer_bomb.glb',
  './assets/models/social/prop_golden_puffer_bomb.glb',
  './assets/models/social/prop_fashion_mannequin.glb',
  './assets/models/social/drink_matcha_pearl_latte.glb',
  './assets/models/social/drink_coral_hibiscus_ade.glb',
  './assets/models/social/drink_yuzu_clam_teapot.glb',
  './assets/models/social/drink_mango_cream_parfait.glb',
  './assets/models/social/toy_pearl_conch_ocarina.glb',
  './assets/models/social/toy_bubble_clam_tambourine.glb',
  './assets/models/social/toy_baby_otter_plush.glb',
  './assets/models/social/carriage_golden_seahorse_chest.glb',
  './assets/models/story_saga/npc_shark_tycoon_kang.glb',
  './assets/models/story_saga/npc_shark_apron_kang.glb',
  './assets/models/story_saga/npc_beluga_queen_bella.glb',
  './assets/models/story_saga/npc_octopus_don_octo.glb',
  './assets/models/story_saga/npc_lobster_count_leblanc.glb',
  './assets/models/story_saga/prop_shark_repo_sub.glb',
  './assets/models/story_saga/prop_chained_legacy_vault.glb',
  './assets/models/story_saga/prop_atlantis_seal_monolith.glb',
  './assets/models/ui_polish/ui_starfish_ink_stamp.glb',
  './assets/models/ui_polish/ui_golden_ma_stamp.glb',
  './assets/models/ui_polish/ui_pearl_anvil_hammer.glb',
  './assets/models/ui_polish/ui_trident_vortex_emblem.glb',
  './assets/models/ui_polish/ui_golden_shell_trophy.glb',
  './assets/models/ui_polish/ui_saga_chapter_crest.glb'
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
