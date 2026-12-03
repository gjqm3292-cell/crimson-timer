const CACHE = 'crimson-timer-v13-' + self.registration.scope;
const PREFIX = 'crimson-timer-';
const ROOT = new URL('./', self.location.href);
const INDEX = new URL('index.html', ROOT).href;
const FILES = ['index.html','ready-stretch-strip.webp','manifest.json','icon-180.png','icon-192.png','icon-512.png'].map(f => new URL(f, ROOT).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(url => new Request(url, {cache: 'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key.endsWith(self.registration.scope) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  if (req.mode === 'navigate' && (url.pathname === ROOT.pathname || url.pathname === new URL(INDEX).pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(req, {cache: 'no-cache'});
        if (response.ok) { await cache.put(INDEX, response.clone()); return response; }
        return (await cache.match(INDEX)) || response;
      } catch (error) { return (await cache.match(INDEX)) || Response.error(); }
    })());
  } else if (FILES.includes(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(req)) || fetch(req);
    })());
  }
});

self.addEventListener('message', event => { if (event.data?.type === 'CRIMSON_ACTIVATE') event.waitUntil(self.skipWaiting()); });
