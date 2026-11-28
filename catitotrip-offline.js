
// Publicar como catitotrip-offline.js na mesma pasta do HTML.
const pagina = new URL('./catitotrip.html', self.location.href).href;
const cacheNome = 'catitotrip:' + pagina;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheNome).then(cache => cache.add(new Request(pagina, {cache:'reload'}))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || event.request.mode !== 'navigate') return;
  const url = new URL(event.request.url);
  if (url.origin + url.pathname !== pagina) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheNome);
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(pagina, response.clone()).catch(() => {});
      else return (await cache.match(pagina)) || response;
      return response;
    } catch {
      return (await cache.match(pagina)) || Response.error();
    }
  })());
});
