'use strict';
// Cache version bumped with the NOWRO brand/logo update (2026-12-25) so no older CSS or icon copy stays.
const CACHE_VERSION = 'nowro-v3-valueup-20261227';
// Only optional local photos are intercepted. Never store pages, data or requests.
self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil(
  // Drop caches left by the previous V2 shell worker and any older NOWRO cache so no stale copy can resurface.
  // Only this project's legacy caches; other previews on this origin keep theirs.
  caches.keys()
    .then(keys => Promise.all(keys
      .filter(k => k.startsWith('nowro-v2-') || (k.startsWith('nowro-v3-') && k !== CACHE_VERSION))
      .map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
const photos = new Set(['hero-gwangan','drone-night','coastal-walk','rainy-cafe']
  .map(key => new URL('images/'+key+'.webp', self.registration.scope).href));
self.addEventListener('fetch', event => {
  if (!photos.has(event.request.url) || event.request.method !== 'GET') return;
  event.respondWith((async () => {
    try {
      const result = await fetch(event.request);
      const type = result.headers.get('Content-Type') || '';
      if (result.ok && (type.startsWith('image/') || /x-webp|octet-stream/i.test(type))) return result;
    } catch {}
    // Signal an empty slot to the renderer without a broken image or a cached 404.
    return new Response('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
      { headers:{'Content-Type':'image/svg+xml','Cache-Control':'no-store'} });
  })());
});
