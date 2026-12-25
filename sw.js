/* NOWRO for Hosts V2 — 오프라인 앱 셸 서비스 워커 (시연용 정적 사이트) */
const CACHE = 'nowro-v2-shell-v1';
const SHELL = ["./", "index.html", "manifest.json", "images/hero-gwangan.webp", "images/drone-night.webp", "images/rainy-cafe.webp", "images/coastal-walk.webp", "images/og-image.jpg", "images/icons/icon-192.png", "images/icons/icon-512.png", "images/icons/icon-maskable-512.png", "images/icons/apple-touch-icon.png", "images/icons/favicon-32.png", "images/icons/favicon.svg"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('index.html', copy));
        return res;
      }).catch(() => caches.match(req).then((r) => r || caches.match('index.html')).then((r) => r || caches.match('./')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }))
  );
});
