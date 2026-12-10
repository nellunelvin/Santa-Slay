const CACHE_NAME = "santa-slay-v4.1";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/bg.mp4",
  "./assets/rudolph.png",
  "./assets/santa.png",
  "./assets/sled.png",
  "./assets/tree1.png",
  "./assets/tree2.png",
  "./assets/tree3.png",
  "./assets/tree4.png",
  "./assets/hang1.png",
  "./assets/hang2.png",
  "./assets/hang3.png",
  "./assets/hang4.png",
  "./assets/hang5.png",
  "./assets/hang6.png",
  "./assets/hang7.png",
  "./assets/hang8.png",
  "./assets/hang9.png"
];

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return Promise.allSettled(
        ASSETS_TO_CACHE.map(url => cache.add(url).catch(() => null))
      );
    })
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request)
        .then(response => {
          if (response && response.status === 200 && response.type === "basic") {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
