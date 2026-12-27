const CACHE = "ml-v5.1";
const ASSETS = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/game.js",
  "./js/engine25d.js",
  "./js/characters25d.js",
  "./js/minigames.js",
  "./js/data.js",
  "./js/i18n.js",
  "./js/audio.js",
  "./assets/zone_courtyard.jpg",
  "./assets/zone_home.jpg",
  "./assets/zone_bazaar.jpg",
  "./assets/zone_madrasa.jpg",
  "./assets/zone_garden.jpg",
  "./assets/zone_mosque.jpg",
  "./assets/wardrobe_studio.jpg",
  "./assets/title_hero.jpg",
  "./assets/sprites/sprite_f_emerald.png",
  "./assets/sprites/sprite_f_royal.png",
  "./assets/sprites/sprite_f_sapphire.png",
  "./assets/sprites/sprite_f_nikah.png",
  "./assets/sprites/sprite_m_royal.png",
  "./assets/sprites/sprite_m_indigo.png",
  "./assets/sprites/sprite_m_crimson.png",
  "./assets/sprites/sprite_horse_white.png",
  "./assets/sprites/sprite_horse_chestnut.png",
  "./assets/sprites/sprite_cat.png",
  "./assets/sprites/sprite_npc_merchant.png",
  "./assets/sprites/sprite_npc_scholar.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
