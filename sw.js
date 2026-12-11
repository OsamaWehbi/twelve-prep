/* Twelve Prep: lets the app be installed and open without a connection.
   The page is always fetched fresh when online, so updates arrive at once;
   the saved copy is used only when the network is down. AI requests are never cached. */
const CACHE = 'twelve-prep-v1';
const CORE = ['./', 'manifest.webmanifest', 'app/icon-192.png', 'app/icon-512.png', 'spell/typo.js', 'spell/en_CA.aff', 'spell/en_CA.dic'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match('./'))));
});
