// Runs web/sw.js with a pretend browser: a cache in memory and a network the test controls.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const BASE = 'https://example.org/app/';
const strip = u => u.split('?')[0];
const res = (body, ok = true) => ({ body, ok, clone() { return res(body, ok); } });

function boot(network) {
  const stores = new Map();
  const abs = k => new URL(typeof k === 'string' ? k : k.url, BASE).href;
  const open = async name => {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name);
    return {
      put: async (k, r) => { m.set(abs(k), r); },
      addAll: async list => { for (const r of list) m.set(abs(r), res('saved ' + abs(r).replace(BASE, ''))); },
      match: async (k, o = {}) => o.ignoreSearch ? [...m].filter(([u]) => strip(u) === strip(abs(k))).map(x => x[1])[0] : m.get(abs(k)),
    };
  };
  const on = {}, sent = [];
  const ctx = {
    URL, Promise, setTimeout: (f) => setTimeout(f, 20), location: new URL(BASE),
    Request: function (u) { this.url = new URL(u, BASE).href; },
    Response: { error: () => ({ body: 'error', ok: false }) },
    caches: { open, keys: async () => [...stores.keys()], delete: async k => stores.delete(k) },
    fetch: r => network(r.url.replace(BASE, '')),
    self: { addEventListener: (n, f) => { on[n] = f; }, skipWaiting() {}, clients: { claim() {}, matchAll: async () => [{ postMessage: m => sent.push(m) }] } },
  };
  const src = fs.readFileSync(path.join(__dirname, '../web/sw.js'), 'utf8').replace(/__BUILD__/g, 'new1');
  vm.runInNewContext(src, ctx);
  const fire = async n => { let p; on[n]({ waitUntil: x => { p = x; } }); await p; };
  const get = async (url, mode = 'no-cors') => { let p; on.fetch({ request: { url: new URL(url, BASE).href, method: 'GET', mode }, respondWith: x => { p = x; }, waitUntil() {} }); return (await p).body; };
  return { fire, get, stores, sent };
}
const offline = () => Promise.reject(new Error('offline'));
const never = () => new Promise(() => {});

test('offline: the page and its files open from the saved copy', async () => {
  const s = boot(offline);
  await s.fire('install'); await s.fire('activate');
  assert.strictEqual(await s.get('./', 'navigate'), 'saved index.html');
  assert.strictEqual(await s.get('app.js?v=new1'), 'saved app.js');
  assert.strictEqual(await s.get('fonts/prompt-thai-600-normal.woff2'), 'saved fonts/prompt-thai-600-normal.woff2');
  assert.strictEqual(await s.get('nothing.png'), 'error');
});

test('a very slow network opens the saved page instead of waiting', async () => {
  const s = boot(never);
  await s.fire('install');
  assert.strictEqual(await s.get('./?from=home', 'navigate'), 'saved index.html');
});

test('online: the newest page wins, and files of a newer version come from the network', async () => {
  const s = boot(async u => res('net ' + u));
  await s.fire('install');
  assert.strictEqual(await s.get('./', 'navigate'), 'net ');
  assert.strictEqual(await s.get('app.js?v=new2'), 'net app.js?v=new2');
  assert.strictEqual(await s.get('app.js?v=new1'), 'saved app.js');
});

test('updating removes old copies, leaves other caches alone and tells open pages the version', async () => {
  const s = boot(offline);
  s.stores.set('english-daily-old', new Map()); s.stores.set('something-else', new Map());
  await s.fire('install'); await s.fire('activate');
  assert.deepStrictEqual([...s.stores.keys()].sort(), ['english-daily-new1', 'something-else']);
  assert.strictEqual(s.sent[0].build, 'new1');
});
