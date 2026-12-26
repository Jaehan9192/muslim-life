/* Muslim Life v3 — service worker */
const CACHE_NAME = 'ml-v3';

const PRECACHE_URLS = [
  './',
  './index.html',
  './styles.css',
  './data.js',
  './i18n.js',
  './i18n-v3.js',
  './app.js',
  './manifest.json',
  './sw.js',
  './assets/apple-touch-icon.png',
  './assets/avatar-wardrobe-f-burgundy.jpg',
  './assets/avatar-wardrobe-f-cream.jpg',
  './assets/avatar-wardrobe-f-emerald.jpg',
  './assets/avatar-wardrobe-f-sage.jpg',
  './assets/avatar-wardrobe-f-sapphire.jpg',
  './assets/avatar-wardrobe-m-emerald.jpg',
  './assets/avatar-wardrobe-m-navy.jpg',
  './assets/avatar-wardrobe-m-thobe.jpg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/scene-celebration.jpg',
  './assets/scene-courtyard.jpg',
  './assets/scene-family-room.jpg',
  './assets/scene-home-cutaway.jpg',
  './assets/wardrobe-f-burgundy.jpg',
  './assets/wardrobe-f-cream.jpg',
  './assets/wardrobe-f-emerald.jpg',
  './assets/wardrobe-f-sage.jpg',
  './assets/wardrobe-f-sapphire.jpg',
  './assets/wardrobe-m-emerald.jpg',
  './assets/wardrobe-m-navy.jpg',
  './assets/wardrobe-m-thobe.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isImage(request, url) {
  if (request.destination === 'image') return true;
  return /\.(png|jpe?g|webp|gif|svg|ico)$/i.test(url.pathname);
}

function isNetworkFirst(request, url) {
  if (request.mode === 'navigate') return true;
  const dest = request.destination;
  if (dest === 'document' || dest === 'script' || dest === 'style') return true;
  return /\.(html|js|css)$/i.test(url.pathname) || url.pathname.endsWith('/');
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (err) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === 'navigate') {
      const fallback = await cache.match('./index.html') || await cache.match('./');
      if (fallback) return fallback;
    }
    throw err;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isImage(request, url)) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (isNetworkFirst(request, url)) {
    event.respondWith(networkFirst(request));
    return;
  }
  // manifest and other same-origin files: network-first with cache fallback
  event.respondWith(networkFirst(request));
});
