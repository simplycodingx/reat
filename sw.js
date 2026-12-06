const CACHE_NAME = 'reat-store-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

// Pass network requests through so live PeerJS connections stay fresh
self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});
