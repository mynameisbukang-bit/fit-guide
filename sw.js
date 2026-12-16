const CACHE_NAME = 'fit-guide-v2';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './data/exercises.js',
  './js/logic.js',
  './js/storage.js',
  './js/charts.js',
  './js/app.js',
  './icons/favicon.svg',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/splash/splash-1320x2868.png',
  './icons/splash/splash-1206x2622.png',
  './icons/splash/splash-1290x2796.png',
  './icons/splash/splash-1179x2556.png',
  './icons/splash/splash-1284x2778.png',
  './icons/splash/splash-1170x2532.png',
  './icons/splash/splash-1125x2436.png',
  './icons/splash/splash-828x1792.png',
  './icons/splash/splash-750x1334.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request)),
  );
});
