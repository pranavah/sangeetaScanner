const CACHE_NAME = 'sangeeta-scanner-v4';
const LOCAL_ASSETS = [
  './',
  './index.html',
  './help.html',
  './css/styles.css',
  './js/theme-manager.js',
  './js/ragas-data.js',
  './js/carnatic-data.js',
  './js/indic-transliterator.js',
  './js/notation-parser.js',
  './js/performance-engine.js',
  './js/audio-engine.js',
  './js/app.js',
  './js/help.js',
  './manifest.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(LOCAL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first for local app files so code updates apply immediately, falling back to cache offline.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((networkRes) => {
        if (networkRes && networkRes.ok) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return networkRes;
      })
      .catch(() => caches.match(event.request))
  );
});
