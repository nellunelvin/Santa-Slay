const CACHE_NAME = 'santa-slay-v3.2';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './tree1.png',
  './tree2.png',
  './tree3.png',
  './tree4.png',
  './hang1.png',
  './hang2.png',
  './hang3.png',
  './hang4.png',
  './hang5.png',
  './hang6.png',
  './hang7.png',
  './hang8.png',
  './hang9.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      // Use allSettled so a missing optional sprite never blocks SW install
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  // Let streaming video range requests (bg.mp4) bypass CacheStorage directly
  if (req.headers.get('range') || req.url.endsWith('.mp4')) {
    return;
  }

  // Network-first for HTML so updates appear immediately; cache-first for static PNGs
  if (req.mode === 'navigate' || req.url.endsWith('index.html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});