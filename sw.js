const CACHE_NAME = 'santa-slay-v4.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/tree1.png',
  './assets/tree2.png',
  './assets/tree3.png',
  './assets/tree4.png',
  './assets/hang1.png',
  './assets/hang2.png',
  './assets/hang3.png',
  './assets/hang4.png',
  './assets/hang5.png',
  './assets/hang6.png',
  './assets/hang7.png',
  './assets/hang8.png',
  './assets/hang9.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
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
  // Let streaming video range requests (assets/bg.mp4) bypass CacheStorage directly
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
