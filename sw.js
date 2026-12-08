const CACHE_NAME = 'reat-store-v3';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './store.html',
  './manifest.json',
  './logo.png',
  './store.html?mode=store',
  'https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js',
  'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Never intercept PeerJS signaling/WebRTC traffic or non-GET requests
  if (event.request.method !== 'GET' || url.hostname.includes('peerjs')) {
    return;
  }

  // Network-first for HTML pages so updates still arrive when online, falling back to cache offline
  if (event.request.mode === 'navigate' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return res;
        })
        .catch(() => caches.match(event.request) || caches.match('./store.html'))
    );
    return;
  }

  // Cache-first for scripts, fonts, icons, and manifest (with background refresh)
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
