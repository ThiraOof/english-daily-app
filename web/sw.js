// Keeps the app working without internet: the files below are saved on first visit.
const CACHE = 'english-daily-v1';
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png",  "./fonts/ibm-plex-sans-thai-latin-400-normal.woff2",  "./fonts/ibm-plex-sans-thai-latin-500-normal.woff2",  "./fonts/ibm-plex-sans-thai-latin-600-normal.woff2",  "./fonts/ibm-plex-sans-thai-thai-400-normal.woff2",  "./fonts/ibm-plex-sans-thai-thai-500-normal.woff2",  "./fonts/ibm-plex-sans-thai-thai-600-normal.woff2",  "./fonts/prompt-latin-500-normal.woff2",  "./fonts/prompt-latin-600-normal.woff2",  "./fonts/prompt-thai-500-normal.woff2",  "./fonts/prompt-thai-600-normal.woff2"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Page: try the network first so updates arrive, fall back to the saved copy offline.
// Other files: saved copy first.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
