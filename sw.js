const CACHE = "ml-v6.1";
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
  "./js/i18n_v61.js",
  "./js/audio.js",
  "./assets/zone_courtyard.jpg",
  "./assets/zone_home.jpg",
  "./assets/zone_cafe.jpg",
  "./assets/zone_bazaar.jpg",
  "./assets/zone_madrasa.jpg",
  "./assets/zone_garden.jpg",
  "./assets/zone_harbor.jpg",
  "./assets/zone_charity.jpg",
  "./assets/zone_studio.jpg",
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
  "./assets/sprites/sprite_npc_scholar.png",
  "./assets/sprites/sprite_h_f_east_asian.png",
  "./assets/sprites/sprite_h_m_east_asian.png",
  "./assets/sprites/sprite_h_f_southeast_asian.png",
  "./assets/sprites/sprite_h_m_southeast_asian.png",
  "./assets/sprites/sprite_h_f_south_asian.png",
  "./assets/sprites/sprite_h_m_south_asian.png",
  "./assets/sprites/sprite_h_f_african.png",
  "./assets/sprites/sprite_h_m_african.png",
  "./assets/sprites/sprite_h_f_persian.png",
  "./assets/sprites/sprite_h_m_persian.png",
  "./assets/sprites/sprite_h_f_european.png",
  "./assets/sprites/sprite_h_m_european.png"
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
