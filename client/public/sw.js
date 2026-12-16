/**
 * Minimal service worker for Chrome installability.
 * Network-only: never caches app shells or /api/* responses.
 * A fetch handler is still required for the Android "Install app" prompt.
 */
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Never intercept API traffic — leave it to the browser, uncached by us.
  if (url.pathname.startsWith('/api/')) return;
  event.respondWith(fetch(event.request));
});
