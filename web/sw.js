// Keeps the app working without internet. The build replaces __BUILD__ with the commit,
// so every update installs a fresh copy and old copies are removed.
const BUILD = '__BUILD__';
const CACHE = 'english-daily-' + BUILD;
const WAIT = 2500; // milliseconds to wait for a slow network before opening the saved copy
const FILES = ["./", "./index.html", "./styles.css", "./words.js", "./ipa.js", "./grammar.js", "./grammar2.js", "./dialogues.js", "./hear.js", "./readings.js", "./mistakes.js", "./combos.js", "./pairs.js", "./verbs.js", "./numbers.js", "./patterns.js", "./pics.js", "./mails.js", "./turn.js", "./letters.js", "./little.js", "./sheets.js", "./phrases.js", "./diary.js", "./text.js", "./app.js", "./pwa.js",
  "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./fonts/ibm-plex-sans-thai-latin-400-normal.woff2","./fonts/ibm-plex-sans-thai-latin-500-normal.woff2","./fonts/ibm-plex-sans-thai-latin-600-normal.woff2","./fonts/ibm-plex-sans-thai-thai-400-normal.woff2","./fonts/ibm-plex-sans-thai-thai-500-normal.woff2","./fonts/ibm-plex-sans-thai-thai-600-normal.woff2","./fonts/prompt-latin-500-normal.woff2","./fonts/prompt-latin-600-normal.woff2","./fonts/prompt-thai-500-normal.woff2","./fonts/prompt-thai-600-normal.woff2"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('english-daily-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    // Pages compare this with their own version, and offer a reload if they are older.
    .then(() => self.clients.matchAll())
    .then(list => list.forEach(c => c.postMessage({ build: BUILD }))));
});

const saved = (key, opt) => caches.open(CACHE).then(c => c.match(key, opt));
const keep = (key, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return res; };

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  // The page itself: newest from the network, but a weak signal never leaves anyone waiting.
  // After WAIT the saved copy opens, and the new one is kept for next time.
  if (req.mode === 'navigate') {
    const net = fetch(req, { cache: 'no-cache' }).then(res => keep('./index.html', res));
    e.waitUntil(net.catch(() => {}));
    const slow = new Promise(done => setTimeout(done, WAIT)).then(() => saved('./index.html')).then(hit => hit || net);
    e.respondWith(Promise.race([net, slow]).catch(() => saved('./index.html')).then(res => res || Response.error()));
    return;
  }
  // Fonts, icons and files of this very version never change: open the saved copy at once.
  if (url.pathname.includes('/fonts/') || url.pathname.includes('/icons/') || url.search === '?v=' + BUILD) {
    e.respondWith(saved(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
    return;
  }
  // Files of another version, and everything else: network first. Offline, the exact file if we have it,
  // otherwise the one that came with this version.
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => keep(req, res))
    .catch(() => saved(req).then(hit => hit || saved(req, { ignoreSearch: true })).then(hit => hit || Response.error())));
});
