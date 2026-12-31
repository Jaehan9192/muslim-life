const CACHE = "ml-v7.1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/game_v7.js",
  "./js/iso_world.js",
  "./js/iso_renderer.js",
  "./js/iso_character.js",
  "./js/data_v7.js",
  "./js/i18n.js",
  "./js/i18n_v61.js",
  "./js/i18n_v7.js",
  "./js/audio.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request))
  );
});
