// Local cache for the /game page. Hashed files under /assets/ can stay forever.
// /models and /world are not hashed: bump CACHE after those files change, or riders keep the old copy.
const BASE = new URL(self.registration.scope).pathname;
const NAMESPACE = 'mudrider-game-' + BASE.replace(/[^a-z0-9]/gi, '_') + '-';
const CACHE = NAMESPACE + 'v2';
const PREFIXES = ['assets/', 'models/', 'world/'].map(path => BASE + path);

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith(NAMESPACE) && key !== CACHE)
        .map((key) => caches.delete(key)),
    );
    await self.clients.claim();
  })());
});

// A dropped request on a weak mobile network is retried here, so the page never sees it.
async function fetchWithRetry(request) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fetch(request);
    } catch (error) {
      if (attempt === 2) throw error;
      await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
    }
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode === 'navigate') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) return;

  event.respondWith((async () => {
    // The cache is only a speed-up: full storage or a blocked Cache API must never fail a request the network can serve.
    let cache = null;
    try {
      cache = await caches.open(CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
    } catch (error) {
      cache = null;
    }
    const response = await fetchWithRetry(request);
    if (cache && response.status === 200) {
      const copy = response.clone();
      event.waitUntil(cache.put(request, copy).catch(() => {}));
    }
    return response;
  })());
});
