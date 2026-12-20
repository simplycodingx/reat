const prefix = 'reat-' + self.registration.scope + '-';
const version = prefix + 'discovery6';
const assets = [
  './',
  './index.html',
  './store.html',
  './logo.png',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(version);
    await cache.addAll(assets.map((a) => new Request(a, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k.startsWith(prefix) && k !== version) {
        await caches.delete(k);
      }
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;

  const isAsset = assets.some(
    (a) => new URL(a, self.registration.scope).href === url.origin + url.pathname
  );
  if (!isAsset) return;

  const cacheKey = url.origin + url.pathname;
  e.respondWith((async () => {
    const cache = await caches.open(version);
    try {
      const response = await fetch(e.request);
      if (response.ok) {
        await cache.put(cacheKey, response.clone());
        return response;
      }
    } catch (_) {
      // Offline: fall back to cache below
    }
    return (
      (await cache.match(cacheKey)) ||
      (await cache.match(e.request, { ignoreSearch: true })) ||
      Response.error()
    );
  })());
});
