const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { load, WEB } = require('./helpers');

const { app } = load();
const THAI = /[\u0E00-\u0E7F]/;

test('every word is complete and unique', () => {
  const seen = new Set();
  for (const w of app.W) {
    assert.ok(!seen.has(w.id), 'duplicate word ' + w.id);
    seen.add(w.id);
    assert.ok(app.TOPICS.some(t => t.id === w.t), 'unknown topic for ' + w.id);
    for (const k of ['en', 'pos', 'th', 'ex', 'exth']) assert.ok(w[k] && w[k].trim() === w[k], `${w.id}: ${k} empty or padded`);
    assert.match(w.th, THAI, w.id + ': meaning is not Thai');
    assert.match(w.exth, THAI, w.id + ': example translation is not Thai');
    assert.match(w.ex, /^[A-Z].*[.?!]$/, w.id + ': example must start with a capital and end with . ? or !');
    assert.ok(!/\s{2}/.test(w.ex), w.id + ': double space in example');
  }
});

test('every topic has at least 8 words', () => {
  for (const t of app.TOPICS) assert.ok(app.W.filter(w => w.t === t.id).length >= 8, t.id);
});

test('every file the offline cache needs exists', () => {
  const sw = fs.readFileSync(path.join(WEB, 'sw.js'), 'utf8');
  const files = JSON.parse(sw.match(/const FILES = (\[[\s\S]*?\]);/)[1]);
  for (const f of files) if (f !== './') assert.ok(fs.existsSync(path.join(WEB, f)), 'missing ' + f);
  for (const f of fs.readdirSync(path.join(WEB, 'fonts'))) assert.ok(files.includes('./fonts/' + f), 'font not cached: ' + f);
});

test('every topic has a known level and levels are in order', () => {
  const { w } = load();
  const levels = w.eval('LEVELS').map(l => l.id);
  let last = 0;
  for (const t of app.TOPICS) {
    const i = levels.indexOf(t.lv);
    assert.ok(i >= 0, t.id + ': unknown level ' + t.lv);
    assert.ok(i >= last, t.id + ': topics should be listed from easy to hard');
    last = i;
  }
});

test('home page shows every topic under its level', () => {
  const { d } = load();
  assert.strictEqual(d.querySelectorAll('[data-act=topic]').length, app.TOPICS.length);
  assert.strictEqual(d.querySelectorAll('.lvh').length, 3);
});

test('every grammar question has one blank and its answer among three different choices', () => {
  const { w } = load();
  const G = w.eval('GRAMMAR');
  assert.ok(G.length >= 8);
  for (const g of G) {
    assert.ok(g.points.length >= 2 && g.qs.length >= 4, g.id);
    const more = w.eval('MOREQ')[g.id];
    assert.strictEqual(more.length, 4, g.id);
    assert.strictEqual(new Set(g.qs.concat(more).map(q => q[0])).size, g.qs.length + 4, g.id + ': question repeated');
    for (const [q, opts, ans, why] of g.qs.concat(more)) {
      assert.strictEqual(q.split('___').length, 2, g.id + ': ' + q);
      assert.strictEqual(new Set(opts).size, 3, g.id + ': ' + q);
      assert.ok(opts.includes(ans), g.id + ': answer missing for ' + q);
      assert.match(why, /[\u0E00-\u0E7F]/, g.id + ': explanation should be Thai');
    }
  }
});

test('every conversation alternates speakers and has Thai for each line', () => {
  const { w } = load();
  for (const d of w.eval('DIALOGUES')) {
    assert.ok(d.lines.length >= 4, d.id);
    const b = d.lines.filter(l => l[0] === 'B').map(l => l[1]);
    assert.strictEqual(d.wrong.length, b.length, d.id + ': wrong replies for every line');
    d.wrong.forEach((w, i) => {
      assert.strictEqual(new Set([b[i], ...w]).size, 3, d.id + ': three different choices');
      for (const x of w) assert.match(x, /^[A-Z].*[.?!]$/, d.id + ': ' + x);
    });
    d.lines.forEach((l, i) => {
      assert.ok(['A', 'B'].includes(l[0]), d.id);
      if (i) assert.notStrictEqual(l[0], d.lines[i - 1][0], d.id + ': same speaker twice at line ' + i);
      assert.match(l[1], /^[A-Z].*[.?!]$/, d.id + ': ' + l[1]);
      assert.match(l[2], /[\u0E00-\u0E7F]/, d.id + ': Thai missing');
    });
  }
});

test('every story has Thai for each sentence, words that appear once and sound questions', () => {
  const { w } = load();
  const R = w.eval('READINGS'), ids = new Set();
  assert.ok(R.length >= 9);
  for (const r of R) {
    assert.ok(!ids.has(r.id)); ids.add(r.id);
    const all = r.lines.map(l => l[0]).join(' ');
    for (const [en, th] of r.lines) { assert.match(en, /^["A-Z].*[.?!]"?$/, en); assert.match(th, THAI, en); }
    for (const [k, th] of Object.entries(r.words)) { assert.strictEqual(all.split(k).length, 2, `${r.id}: "${k}" should appear once`); assert.match(th, THAI); }
    assert.strictEqual(r.qs.length, 3, r.id);
    for (const [q, opts, ans, why] of r.qs) {
      assert.match(q, /\?$/, q);
      assert.strictEqual(new Set(opts).size, 3, q);
      assert.ok(opts.includes(ans), q);
      assert.match(why, THAI, q);
    }
  }
});

test('every word has its sounds, with a stress mark when it has more than one vowel', () => {
  const { w } = load();
  const IPA = w.eval('IPA');
  assert.deepStrictEqual(Object.keys(IPA).sort(), [...app.W].map(x => x.id).sort());
  for (const [k, v] of Object.entries(IPA)) {
    assert.match(v, /^[a-zæðŋɑɔəɛɜɡɪʃʊʌʒθː ˈˌ]+$/, k + ': ' + v);
    const vowels = v.match(/(aɪ|aʊ|eɪ|oʊ|ɔɪ|iː|uː|ɑː|ɔː|ɜː|[aeiouæɑɔəɪʊʌ])/g) || [];
    if (vowels.length > 1) assert.ok(v.includes('ˈ'), k + ': which syllable is stressed?');
  }
});

test('numbers and clock times are put into words correctly', () => {
  const { w } = load();
  const N = w.eval('NUMS');
  const want = { 0: 'zero', 13: 'thirteen', 30: 'thirty', 45: 'forty-five', 100: 'one hundred', 219: 'two hundred and nineteen', 1000: 'one thousand', 1050: 'one thousand and fifty', 1250: 'one thousand two hundred and fifty', 20900: 'twenty thousand nine hundred' };
  for (const [n, t] of Object.entries(want)) assert.strictEqual(N.words(+n), t);
  assert.strictEqual(N.clock(7, 0, true), "seven o'clock");
  assert.strictEqual(N.clock(12, 45, true), 'quarter to one');
  assert.strictEqual(N.clock(8, 45, true), 'quarter to nine');
  assert.strictEqual(N.clock(6, 30, true), 'half past six');
  assert.strictEqual(N.clock(10, 5, false), 'ten oh five');
  for (const [y, t] of [[1905, 'nineteen oh five'], [1998, 'nineteen ninety-eight'], [2000, 'two thousand'], [2007, 'two thousand and seven'], [2026, 'twenty twenty-six']]) assert.strictEqual(N.year(y), t);
  for (const [n, t] of [[3, 'third'], [12, 'twelfth'], [20, 'twentieth'], [22, 'twenty-second'], [30, 'thirtieth']]) assert.strictEqual(N.day(n), t);
  for (let k = 0; k < 200; k++) for (const it of N.round()) {
    if (it.opts) { assert.strictEqual(new Set(it.opts).size, 4, it.say + ': ' + it.opts); assert.ok(it.opts.includes(it.ans), it.say); }
    if (it.k === 'phone') assert.match(it.ans, /^0[689]\d{8}$/);
  }
});

test('common mistakes: two different sentences, a Thai meaning and a reason each', () => {
  const { w } = load();
  const L = w.eval('MISTAKES');
  assert.strictEqual(new Set([...L].map(m => m[0])).size, L.length);
  for (const [id, th, good, bad, why] of L) {
    assert.match(th, THAI, id); assert.match(why, THAI, id);
    assert.notStrictEqual(good, bad, id);
    for (const s of [good, bad]) assert.match(s, /^[A-Z].*[.?!]$/, s);
  }
});

test('sound pairs: two different words with Thai, and a tip for each sound', () => {
  const { w } = load();
  const P = w.eval('PAIRS');
  assert.strictEqual(new Set([...P].map(g => g.id)).size, P.length);
  for (const g of P) {
    assert.match(g.tip, THAI, g.id);
    assert.ok(g.pairs.length >= 4, g.id);
    for (const [a, ta, b, tb] of g.pairs) {
      assert.notStrictEqual(a, b);
      for (const x of [a, b]) assert.match(x, /^[a-z]+$/);
      for (const x of [ta, tb]) assert.match(x, THAI, a + ' ' + b);
    }
  }
});

test('listening questions: two for every conversation, three different Thai answers each', () => {
  const { w } = load();
  const H = w.eval('HEAR'), ids = [...w.eval('DIALOGUES')].map(d => d.id);
  assert.deepStrictEqual(Object.keys(H).sort(), ids.sort());
  for (const id of ids) {
    assert.strictEqual(H[id].length, 2, id);
    for (const [q, o] of H[id]) { assert.match(q, THAI, id); assert.strictEqual(new Set(o).size, 3, id); }
  }
});

test('colors work on older phones: no light-dark(), and the two dark lists are the same', () => {
  const css = fs.readFileSync(path.join(WEB, 'styles.css'), 'utf8');
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /light-dark\(/);
  const media = css.match(/prefers-color-scheme:dark\)\{:root:not\(\[data-theme=light\]\)\{([^}]*)\}/)[1];
  const forced = css.match(/:root\[data-theme=dark\]\{([^}]*)\}/)[1];
  assert.strictEqual(media, forced);
  for (const [, name] of forced.matchAll(/(--[\w-]+):/g)) assert.ok(css.slice(css.indexOf(':root{'), css.indexOf('/* Dark colors')).includes(name + ':'), name + ' has no light color');
  for (const [, name] of css.matchAll(/var\((--[\w-]+)/g)) if (name !== '--c') assert.ok(css.includes(name + ':'), name + ' is not defined');
});

test('text is easy to read on its background, light and dark', () => {
  const css = fs.readFileSync(path.join(WEB, 'styles.css'), 'utf8');
  const get = b => Object.fromEntries([...b.matchAll(/--([\w-]+):(#\w+)/g)].map(m => [m[1], m[2]]));
  const light = get(css.slice(css.indexOf(':root{'), css.indexOf('/* Dark colors')));
  const dark = { ...light, ...get(css.match(/:root\[data-theme=dark\]\{([^}]*)\}/)[1]) };
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  for (const T of [light, dark]) for (const pair of ['ink bg', 'ink blue2', 'mute bg', 'mute blue2', 'mute card', 'link blue2', 'link card', 'warn warn-bg', 'ok ok-bg', 'bad bad-bg', 'bad ok-bg', 'gap card', 'acc-ink acc', 'mute warm']) {
    const [f, b] = pair.split(' ');
    assert.ok(ratio(T[f], T[b]) >= 4.5, `${f} on ${b}: ${ratio(T[f], T[b]).toFixed(2)}`);
  }
});

test('no two functions of the app share a name', () => {
  const src = fs.readFileSync(path.join(WEB, 'app.js'), 'utf8'), seen = new Set();
  for (const [, n] of src.matchAll(/^(?:async )?function (\w+)/gm)) { assert.ok(!seen.has(n), n + ' is defined twice'); seen.add(n); }
  const acts = src.slice(src.indexOf('const A={')), names = new Set();
  for (const [, n] of acts.slice(0, acts.indexOf('\n};')).matchAll(/^ (?:async )?(\w+)\([\w,]*\)\{/gm)) { assert.ok(!names.has(n), 'action ' + n + ' is defined twice'); names.add(n); }
});

test('verbs in sentences: one gap, and the right form belongs to that verb', () => {
  const { w } = load();
  const V = w.eval('VERBS');
  for (const [b, s, ans, th, why] of w.eval('VERB_SENTS')) {
    const v = V.find(x => x[0] === b);
    assert.ok(v, b);
    assert.strictEqual(s.split('___').length, 2, s);
    assert.ok([...v[1].split('/'), v[2]].includes(ans), b + ': ' + ans);
    assert.match(th, THAI); assert.match(why, THAI);
  }
});

test('ready-to-use sentences: ten or more a situation, English and Thai, none twice', () => {
  const { w } = load();
  const seen = new Set(), ids = new Set();
  for (const g of w.eval('PHRASES')) {
    assert.ok(!ids.has(g.id)); ids.add(g.id);
    assert.ok(g.lines.length >= 10, g.id);
    for (const [en, th] of g.lines) { assert.match(en, /^[A-Z].*[.?!]$/, en); assert.match(th, THAI, en); assert.ok(!seen.has(en), en); seen.add(en); }
  }
});
