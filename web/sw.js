// Keeps the app working without internet. The build replaces __BUILD__ with the commit,
// so every update installs a fresh copy and old copies are removed.
const CACHE = 'english-daily-__BUILD__';
const FILES = ["./", "./index.html", "./styles.css", "./words.js", "./grammar.js", "./dialogues.js", "./app.js", "./pwa.js",
  "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./fonts/ibm-plex-sans-thai-latin-400-normal.woff2","./fonts/ibm-plex-sans-thai-latin-500-normal.woff2","./fonts/ibm-plex-sans-thai-latin-600-normal.woff2","./fonts/ibm-plex-sans-thai-thai-400-normal.woff2","./fonts/ibm-plex-sans-thai-thai-500-normal.woff2","./fonts/ibm-plex-sans-thai-thai-600-normal.woff2","./fonts/prompt-latin-500-normal.woff2","./fonts/prompt-latin-600-normal.woff2","./fonts/prompt-thai-500-normal.woff2","./fonts/prompt-thai-600-normal.woff2"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('english-daily-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Fonts never change: saved copy first. Everything else: newest from the network,
// and the saved copy when there is no connection.
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/fonts/')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
    return;
  }
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req.mode === 'navigate' ? './index.html' : req, copy)); }
    return res;
  }).catch(() => caches.match(req.mode === 'navigate' ? './index.html' : req, { ignoreSearch: true })));
});
