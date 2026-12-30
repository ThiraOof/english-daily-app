const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./helpers');

test('home page loads without script errors', () => {
  const t = load();
  assert.match(t.text(), /เริ่มเรียนคำศัพท์ชุดแรกกัน/);
  assert.deepStrictEqual(t.errors, []);
});

test('flashcards: a full set saves 10 words and 50 XP', () => {
  const t = load();
  t.click('[data-act=learn][data-t=basic]');
  for (let i = 0; i < 10; i++) { t.click('.flash'); t.click(`[data-act=grade][data-q="${i % 3}"]`); }
  // the 4 cards marked "not yet" come back once at the end
  assert.strictEqual(t.app.V.list.length, 14);
  for (let i = 0; i < 4; i++) { t.click('.flash'); t.click('[data-act=grade][data-q="2"]'); }
  assert.match(t.text(), /เรียนครบ 10 คำแล้ว/);
  const saved = JSON.parse(t.w.localStorage.getItem('eng-app-v1'));
  assert.strictEqual(Object.keys(saved.words).length, 10);
  assert.strictEqual(saved.xp, 50);
});


test('quiz: answering everything right scores 10 of 10 (topic quiz)', () => {
  const t = load();
  t.click('[data-act=topic][data-t=food]');
  t.click('[data-act=quizTopic]');
  for (let i = 0; i < 10; i++) {
    const q = t.app.V.qs[t.app.V.i];
    const w = t.app.W.find(x => x.id === q.id);
    if (q.ty === 'spell') {
      t.d.getElementById('spell').value = w.en;
      t.d.querySelector('form[data-form=spell]').dispatchEvent(new t.w.Event('submit', { bubbles: true, cancelable: true }));
    } else {
      const want = q.ty === 'en2th' ? w.th : w.en;
      t.click([...t.d.querySelectorAll('[data-act=ans]')].find(b => b.textContent.endsWith(want)));
    }
    t.click('[data-act=next]');
  }
  assert.match(t.text(), /10\/10/);
  assert.deepStrictEqual(t.errors, []);
});

test('sentence builder: putting words in order is marked right', () => {
  const t = load();
  t.click('[data-act=topic][data-t=travel]');
  t.click('[data-act=sentence][data-t=travel]');
  const rounds = t.app.V.rounds.length;
  for (let r = 0; r < rounds; r++) {
    const want = t.app.V.rounds[t.app.V.i].tok;
    for (const tok of want) t.click([...t.d.querySelectorAll('[data-act=pickTile]')].find(b => b.textContent === tok));
    t.click('[data-act=sentCheck]');
    assert.ok(t.d.querySelector('.fb.ok'), 'round ' + r);
    t.click('[data-act=sentNext]');
  }
  assert.match(t.text(), new RegExp(`${rounds}/${rounds}`));
});

test('progress saved by an earlier version still loads', () => {
  const old = { xp: 120, goal: 50, days: { '2026-12-20': 120 }, words: { hello: { box: 2, due: 1, r: 3, x: 1 } }, updated: 1 };
  const t = load({ saved: old });
  assert.strictEqual(t.app.S.xp, 120);
  assert.strictEqual(t.app.S.words.hello.box, 2);
  assert.match(t.text(), /ทบทวน/);
});

test('broken saved data does not stop the app', () => {
  const t = load({ saved: '{not json' });
  assert.strictEqual(t.app.S.xp, 0);
  assert.deepStrictEqual(t.errors, []);
  const t2 = load({ saved: { xp: 'x', words: { nope: 1, hello: { box: 99 } }, days: { bad: 5 } } });
  assert.strictEqual(t2.app.S.words.hello.box, 7);
  assert.ok(!('nope' in t2.app.S.words));
  assert.strictEqual(Object.keys(t2.app.S.days).length, 0);
});

test('backup code restores the same progress', () => {
  const t = load();
  t.click('[data-act=learn][data-t=basic]');
  for (let i = 0; i < 10; i++) { t.click('.flash'); t.click('[data-act=grade][data-q="2"]'); }
  const code = Buffer.from(JSON.stringify(t.app.S)).toString('base64');
  const fresh = load();
  fresh.click('#tabs [data-v=stats]');
  fresh.click('[data-act=tab][data-v=settings]');
  fresh.click('[data-act=restoreOpen]');
  fresh.d.getElementById('restoreText').value = code;
  fresh.click('[data-act=restoreText]');
  assert.strictEqual(Object.keys(fresh.app.S.words).length, 10);
  assert.match(fresh.text(), /กู้คืนแล้ว/);
});

test('a wrong backup code is refused with a message', () => {
  const t = load();
  t.click('#tabs [data-v=stats]');
  t.click('[data-act=tab][data-v=settings]');
  t.click('[data-act=restoreOpen]');
  t.d.getElementById('restoreText').value = 'hello world';
  t.click('[data-act=restoreText]');
  assert.match(t.text(), /อ่านข้อมูลสำรองไม่ได้/);
});

test('listen and type: a sentence typed right is marked right, a wrong one is not', () => {
  const t = load();
  t.click('[data-act=quizType][data-q=dict]');
  const first = t.app.W.find(x => x.id === t.app.V.qs[0].id);
  assert.ok(t.said.includes(first.ex), 'the sentence is read aloud');
  t.d.getElementById('spell').value = first.ex.toLowerCase().replace(/[.?!,]/g, '');
  t.d.querySelector('form[data-form=spell]').dispatchEvent(new t.w.Event('submit', { bubbles: true, cancelable: true }));
  assert.ok(t.d.querySelector('.fb.ok'));
  t.click('[data-act=next]');
  t.d.getElementById('spell').value = 'banana';
  t.d.querySelector('form[data-form=spell]').dispatchEvent(new t.w.Event('submit', { bubbles: true, cancelable: true }));
  assert.ok(t.d.querySelector('.fb.no'));
});

test('speaking practice is hidden when the browser cannot listen', () => {
  const t = load();
  assert.strictEqual(t.d.querySelector('[data-act=speakStart]'), null);
});

test('speaking practice: saying the word passes, saying something else does not', async () => {
  const t = load({ speech: true });
  t.click('[data-act=speakStart]');
  const it = t.app.V.items[0];
  const target = t.app.W.find(x => x.id === it.id).en;
  t.w.__heard = ['something else entirely'];
  t.click('[data-act=listen]');
  await until(() => /ยังไม่ตรง/.test(t.text()));
  assert.match(t.text(), /ยังไม่ตรง/);
  t.w.__heard = [target];
  t.click('[data-act=listen]');
  await until(() => /ออกเสียงถูกต้อง/.test(t.text()));
  assert.match(t.text(), /ออกเสียงถูกต้อง/);
  assert.strictEqual(t.app.S.xp, 10);
  for (let i = 0; i < 8; i++) { const b = t.d.querySelector('[data-act=speakNext]') || t.d.querySelector('[data-act=speakSkip]'); if (!b) break; t.click(b); }
  assert.match(t.text(), /ฝึกพูดผ่าน/);
});

test('speech speed can be changed and is kept', () => {
  const t = load();
  t.click('#tabs [data-v=stats]');
  t.click('[data-act=tab][data-v=settings]');
  t.click('[data-act=rate][data-r="0.7"]');
  assert.strictEqual(JSON.parse(t.w.localStorage.getItem('eng-app-v1')).rate, 0.7);
  const again = load({ saved: t.w.localStorage.getItem('eng-app-v1') });
  assert.strictEqual(again.app.S.rate, 0.7);
});

test('answers are announced for screen readers and English is marked as English', async () => {
  const t = load();
  t.click('[data-act=topic][data-t=food]');
  assert.ok([...t.d.querySelectorAll('.en')].every(e => e.lang === 'en'));
  t.click('[data-act=quizTopic]');
  const q = t.app.V.qs[0];
  if (q.ty === 'spell' || q.ty === 'dict') t.click('[data-act=skip]'); else t.click('[data-act=ans]');
  await new Promise(r => setTimeout(r, 50));
  assert.ok(t.d.getElementById('live').textContent.length > 0);
});

test('word list: search finds words by English and by Thai', () => {
  const t = load();
  t.click('#tabs [data-v=words]');
  assert.strictEqual(t.d.querySelectorAll('#wlist li').length, Math.min(60, t.app.W.length));
  assert.match(t.d.getElementById('wcount').textContent, new RegExp('^' + t.app.W.length + ' '));
  const box = t.d.getElementById('wsearch');
  box.value = 'hungry';
  box.dispatchEvent(new t.w.Event('input', { bubbles: true }));
  assert.ok([...t.d.querySelectorAll('#wlist b')].some(b => b.textContent === 'hungry'));
  box.value = 'หิว';
  box.dispatchEvent(new t.w.Event('input', { bubbles: true }));
  assert.ok([...t.d.querySelectorAll('#wlist b')].some(b => b.textContent === 'hungry'));
  box.value = 'zzzz';
  box.dispatchEvent(new t.w.Event('input', { bubbles: true }));
  assert.match(t.d.getElementById('wcount').textContent, /ไม่พบ/);
});

test('words missed often show on the review page with their own practice', () => {
  const saved = { xp: 0, goal: 50, days: {}, updated: 1, words: { hungry: { box: 0, due: 0, r: 0, x: 3 }, hello: { box: 3, due: 99999, r: 4, x: 0 } } };
  const t = load({ saved });
  t.click('#tabs [data-v=review]');
  assert.match(t.text(), /คำที่ตอบผิดบ่อย/);
  assert.match(t.text(), /ผิด 3 ครั้ง/);
  t.click('[data-act=weakFlash]');
  assert.match(t.text(), /hungry/);
});

test('first visit: three starting levels, each opens flashcards for that level', () => {
  const t = load();
  const starts = [...t.d.querySelectorAll('.hero [data-act=learn]')];
  assert.strictEqual(starts.length, 3);
  t.click(starts[2]);
  const first = t.app.W.find(w => w.id === t.app.V.list[0]);
  assert.strictEqual(t.app.TOPICS.find(x => x.id === first.t).lv, 'B1');
});

test('reaching the daily goal shows a message', async () => {
  const t = load({ saved: { xp: 45, goal: 50, days: { [new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10)]: 45 }, words: {}, updated: 1 } });
  t.click('[data-act=learn][data-t=basic]');
  t.click('.flash'); t.click('[data-act=grade][data-q="2"]');
  await until(() => t.d.getElementById('toast'));
  assert.match(t.d.getElementById('toast').textContent, /ถึงเป้าหมายวันนี้แล้ว/);
});


test('after a quiz, missed words can be practised straight away (all wrong)', () => {
  const t = load();
  t.click('[data-act=quizType][data-q=spell]');
  for (let i = 0; i < 10; i++) { t.click('[data-act=skip]'); t.click('[data-act=next]'); }
  assert.match(t.text(), /ทบทวนคำที่ผิด/);
  t.click('[data-act=missFlash]');
  assert.strictEqual(t.app.V.view, 'flash');
});

test('grammar lesson: reading, answering all right, and the best score is kept', () => {
  const t = load();
  t.click('[data-act=tab][data-v=glist]');
  t.click('[data-act=gramOpen][data-g=past]');
  assert.match(t.text(), /Past simple/);
  t.click('[data-act=gramStart]');
  const G = t.w.eval('GRAMMAR').find(g => g.id === 'past');
  for (let i = 0; i < G.qs.length; i++) {
    const ans = G.qs[i][2];
    t.click([...t.d.querySelectorAll('[data-act=gramAns]')].find(b => b.textContent.endsWith(ans)));
    assert.ok(t.d.querySelector('.fb.ok'));
    t.click('[data-act=gramNext]');
  }
  assert.match(t.text(), /4\/4/);
  const saved = JSON.parse(t.w.localStorage.getItem('eng-app-v1'));
  assert.strictEqual(saved.gram.past, 4);
  assert.strictEqual(saved.xp, 40);
  t.click('[data-act=tab][data-v=glist]');
  assert.match(t.text(), /ได้ 4\/4/);
});

test('progress page: activity grid, best streak, accuracy and badges', () => {
  const d0 = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const key = n => new Date(n * 864e5).toISOString().slice(0, 10);
  const days = {}; for (let i = 0; i < 7; i++) days[key(d0 - i)] = 60;
  const t = load({ saved: { xp: 420, goal: 50, days, updated: 1, words: { hello: { box: 3, due: 0, r: 3, x: 1 } } } });
  t.click('#tabs [data-v=stats]');
  assert.strictEqual(t.d.querySelectorAll('.heat i').length, 30);
  assert.match(t.text(), /ต่อเนื่องนานสุด 7 วัน/);
  assert.match(t.text(), /ตอบถูก 75%/);
  const got = [...t.d.querySelectorAll('.badge.got b')].map(b => b.textContent);
  assert.ok(got.includes('7 วันติด') && got.includes('ถึงเป้าหมาย') && got.includes('เริ่มต้นแล้ว'));
  assert.ok(!got.includes('30 วันติด'));
});

test("today's lesson mixes words that are due with new words", () => {
  const saved = { xp: 0, goal: 50, days: {}, updated: 1, words: { hello: { box: 1, due: 0, r: 1, x: 0 }, goodbye: { box: 1, due: 0, r: 1, x: 0 } } };
  const t = load({ saved });
  t.click('.hero [data-act=daily]');
  const list = t.app.V.list;
  assert.strictEqual(list.length, 10);
  assert.ok(list.includes('hello') && list.includes('goodbye'));
  assert.strictEqual(list.filter(id => !t.app.S.words[id]).length, 8);
});

test('conversation: read it, then choose every reply right and keep the score', () => {
  const t = load();
  t.click('[data-act=tab][data-v=dlist]');
  t.click('[data-act=dlgOpen][data-d=cafe]');
  assert.match(t.text(), /iced latte/);
  t.click('[data-act=dlgStart]');
  const d = t.w.eval('DIALOGUES').find(x => x.id === 'cafe');
  const bLines = d.lines.filter(l => l[0] === 'B').map(l => l[1]);
  for (const line of bLines) {
    t.click([...t.d.querySelectorAll('[data-act=dlgAns]')].find(b => b.textContent.endsWith(line)));
    assert.ok(t.d.querySelector('.fb.ok'));
    t.click('[data-act=dlgNext]');
  }
  assert.match(t.text(), new RegExp(`${bLines.length}/${bLines.length}`));
  assert.strictEqual(JSON.parse(t.w.localStorage.getItem('eng-app-v1')).dlg.cafe, bLines.length);
});

test("after today's lesson the next grammar lesson is offered", () => {
  const t = load();
  t.click('.hero [data-act=learn]');
  t.app.V.daily = true;
  for (let i = 0; i < 10; i++) { t.click('.flash'); t.click('[data-act=grade][data-q="2"]'); }
  const b = t.d.querySelector('[data-act=gramOpen]');
  assert.ok(b && /ไวยากรณ์วันนี้/.test(b.textContent));
  t.click(b);
  assert.strictEqual(t.app.V.view, 'gram');
});

test('after a conversation, its lines can be built word by word', () => {
  const t = load();
  t.click('[data-act=tab][data-v=dlist]');
  t.click('[data-act=dlgOpen][data-d=cafe]');
  t.click('[data-act=dlgStart]');
  const d = t.w.eval('DIALOGUES').find(x => x.id === 'cafe');
  const bLines = d.lines.filter(l => l[0] === 'B').map(l => l[1]);
  for (const line of bLines) {
    t.click([...t.d.querySelectorAll('[data-act=dlgAns]')].find(b => b.textContent.endsWith(line)));
    t.click('[data-act=dlgNext]');
  }
  t.click('[data-act=dlgSent]');
  assert.strictEqual(t.app.V.view, 'sent');
  const r = t.app.V.rounds[0];
  assert.ok(d.lines.some(l => l[1] === r.ex && l[2] === r.exth));
  for (const tok of r.tok) {
    const i = r.bank.findIndex(x => x.t === tok);
    t.click(t.d.querySelectorAll('[data-act=pickTile]')[i]);
  }
  t.click('[data-act=sentCheck]');
  assert.ok(t.d.querySelector('.fb.ok'));
  // A wrong order can be fixed: the right words at the start stay in place.
  t.click('[data-act=sentNext]');
  const n = t.app.V.rounds[1], order = [n.tok[0], ...n.tok.slice(1).reverse()];
  for (const tok of order) t.click(t.d.querySelectorAll('[data-act=pickTile]')[n.bank.findIndex(x => x.t === tok)]);
  t.click('[data-act=sentCheck]');
  assert.ok(t.d.querySelector('.fb.no'));
  assert.ok(!t.text().includes(n.ex), 'the answer is not shown before a second try');
  t.click('[data-act=sentRetry]');
  assert.strictEqual(n.ans[0].t, n.tok[0]);
  for (const tok of n.tok.slice(n.ans.length)) t.click(t.d.querySelectorAll('[data-act=pickTile]')[n.bank.findIndex(x => x.t === tok)]);
  t.click('[data-act=sentCheck]');
  assert.match(t.text(), /ถูกแล้ว/);
  assert.strictEqual(t.app.V.score, 1, 'a second try gives no points');
});

test('mixed grammar review appears after two lessons and does not change lesson scores', () => {
  const t = load({ saved: { gram: { articles: 4, present: 3 } } });
  t.click('[data-act=tab][data-v=glist]');
  t.click('[data-act=gramMix]');
  const qs = t.app.V.mix.qs;
  assert.strictEqual(qs.length, 8);
  for (const q of qs) {
    t.click([...t.d.querySelectorAll('[data-act=gramAns]')].find(b => b.textContent.slice(1) === q[2]));
    assert.ok(t.d.querySelector('.fb.ok'));
    t.click('[data-act=gramNext]');
  }
  assert.match(t.text(), /8\/8/);
  const saved = JSON.parse(t.w.localStorage.getItem('eng-app-v1'));
  assert.deepStrictEqual([saved.gram.articles, saved.gram.present, saved.gram.mix], [4, 3, undefined]);
});

test('Enter moves to the next question after answering', () => {
  const t = load({ saved: { gram: {} } });
  t.click('[data-act=tab][data-v=glist]');
  t.click('[data-act=gramOpen][data-g=articles]');
  t.click('[data-act=gramStart]');
  t.click(t.d.querySelector('[data-act=gramAns]'));
  t.d.body.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  assert.strictEqual(t.app.V.i, 1);
});

test('the review tab shows how many words are due', () => {
  const t = load({ saved: { words: { hello: { box: 1, due: '2020-01-01', r: 1, x: 0 }, goodbye: { box: 1, due: '2020-01-01', r: 1, x: 0 } } } });
  assert.strictEqual(t.d.querySelector('#tabs [data-v=review] .tbadge').textContent, '2');
});

test('progress page lists finished grammar lessons and conversations', () => {
  const t = load({ saved: { gram: { articles: 3 }, dlg: { cafe: 3 } } });
  t.click('[data-act=tab][data-v=stats]');
  assert.match(t.text(), /ทำแล้ว 1\/\d+ บท · 1\/\d+ บทสนทนา/);
  assert.match(t.text(), /การใช้ a, an และ the\s*3\/4/);
});

test('a phone that refuses to save gets one clear warning', async () => {
  const t = load();
  t.w.Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); };
  t.click('[data-act=tab][data-v=stats]');
  t.click('[data-act=tab][data-v=settings]');
  t.click('[data-act=goal][data-g="30"]');
  t.click('[data-act=goal][data-g="100"]');
  await until(() => t.d.getElementById('toast'));
  assert.match(t.d.getElementById('toast').textContent, /บันทึกความคืบหน้าไม่ได้/);
});

test('answer boxes do not let the phone keyboard autocorrect English answers', () => {
  const t = load({ saved: { words: { hello: { box: 1, due: '2020-01-01', r: 1, x: 0 } } } });
  t.click('[data-act=tab][data-v=words]');
  const s = t.d.getElementById('wsearch');
  assert.strictEqual(s.getAttribute('autocorrect'), 'off');
  const src = require('fs').readFileSync(require('path').join(__dirname, '../web/app.js'), 'utf8');
  const boxes = src.match(/<input[^>]*id="spell" lang="en"[^>]*/g);
  assert.ok(boxes.length >= 2);
  for (const b of boxes) for (const a of ['autocorrect="off"', 'autocapitalize="off"', 'spellcheck="false"']) assert.ok(b.includes(a), a + ' missing in ' + b);
});

test('a whole topic can be listened to, word then example', () => {
  const t = load();
  t.click('[data-act=topic][data-t=basic]');
  t.click('[data-act=topicPlay]');
  const said = t.said;
  assert.strictEqual(said.length, 24);
  assert.deepStrictEqual([said[0], said[1]], ['hello.', 'Hello, my name is Ken.']);
});

test('text size can be made bigger and is remembered', () => {
  const t = load();
  t.click('[data-act=tab][data-v=stats]');
  t.click('[data-act=tab][data-v=settings]');
  t.click('[data-act=textSize][data-s="2"]');
  assert.strictEqual(t.d.documentElement.dataset.size, '2');
  const saved = t.w.localStorage.getItem('eng-app-v1');
  const t2 = load({ saved });
  assert.strictEqual(t2.d.documentElement.dataset.size, '2');
  const t3 = load({ saved: { big: 'huge' } });
  assert.strictEqual(t3.d.documentElement.dataset.size, '0');
});

test('getting a word right many times in one day moves it up only once', () => {
  const t = load();
  const { grade, S, today } = t.app;
  for (let i = 0; i < 6; i++) grade('hello', 2);
  assert.strictEqual(S.words.hello.box, 1);
  assert.strictEqual(S.words.hello.due, today() + 1);
  assert.strictEqual(S.words.hello.r, 6);
  S.words.hello.due = today();
  grade('hello', 2);
  assert.strictEqual(S.words.hello.box, 2);
  grade('hello', 0);
  assert.strictEqual(S.words.hello.due, today());
});

test('new words come in the order of the topics, easy to hard', () => {
  const t = load();
  const pos = t.app.W.map(w => t.app.TOPICS.findIndex(x => x.id === w.t));
  assert.deepStrictEqual(pos, pos.slice().sort((a, b) => a - b));
});

test('clearing progress keeps text size, speech speed and the daily goal', () => {
  const t = load({ saved: { xp: 50, goal: 100, rate: 0.7, big: 1, words: { hello: { box: 1, due: 1, r: 1, x: 0 } } } });
  t.click('[data-act=tab][data-v=stats]');
  t.click('[data-act=tab][data-v=settings]');
  t.click('[data-act=askReset]');
  t.click('[data-act=doReset]');
  const { S } = t.app;
  assert.deepStrictEqual([S.xp, Object.keys(S.words).length, S.goal, S.rate, S.big], [0, 0, 100, 0.7, 1]);
});

test('someone who starts at B1 keeps getting B1 words and grammar', () => {
  const t = load();
  t.click('.hero [data-act=learn][data-lv=B1]');
  for (let i = 0; i < 10; i++) { t.click('.flash'); t.click('[data-act=grade][data-q="2"]'); }
  t.click('#tabs [data-v=home]');
  t.click('.hero [data-act=daily]');
  const lv = id => t.app.TOPICS.find(x => x.id === t.app.W.find(w => w.id === id).t).lv;
  const fresh = t.app.V.list.filter(id => !t.app.S.words[id]);
  assert.strictEqual(fresh.length, 10);
  assert.ok(fresh.every(id => lv(id) === 'B1'));
  t.click('#tabs [data-v=stats]');
  t.click('[data-act=tab][data-v=settings]');
  assert.strictEqual(t.d.querySelector('[data-act=setLevel][data-lv=B1]').getAttribute('aria-pressed'), 'true');
  t.click('[data-act=setLevel][data-lv=A1]');
  t.click('#tabs [data-v=home]');
  t.click('.hero [data-act=daily]');
  assert.strictEqual(lv(t.app.V.list[0]), 'A1');
});

const wait = ms => new Promise(r => setTimeout(r, ms));
// Waits until something is true, for steps the browser finishes a little later.
const until = async f => { for (let i = 0; i < 100 && !f(); i++) await wait(20); };
test('the phone back button goes one screen back and stays in the app', async () => {
  const t = load();
  t.click('[data-act=tab][data-v=glist]');
  t.click('[data-act=gramOpen][data-g=past]');
  t.w.history.back(); await until(() => t.app.V.view === 'glist');
  assert.strictEqual(t.app.V.view, 'glist');
  t.w.history.back(); await until(() => t.app.V.view === 'home');
  assert.strictEqual(t.app.V.view, 'home');
  assert.ok(!t.w.history.state);
  // going home with the app's own button leaves no extra step behind
  t.click('[data-act=topic][data-t=food]');
  t.click('#tabs [data-v=home]'); await until(() => !t.w.history.state);
  assert.ok(!t.w.history.state);
  // moving on quickly while that is being tidied up does not send anyone back home
  t.click('[data-act=topic][data-t=food]'); t.click('#tabs [data-v=home]'); t.click('[data-act=topic][data-t=shop]');
  await wait(200); await until(() => t.w.history.state);
  assert.strictEqual(t.app.V.topic, 'shop');
  assert.ok(t.w.history.state && t.w.history.state.inside);
  assert.deepStrictEqual(t.errors, []);
});

test('progress saved in another tab is picked up', () => {
  const t = load({ saved: { xp: 10, updated: 5 } });
  const newer = JSON.stringify({ xp: 90, updated: 9 });
  t.w.dispatchEvent(new t.w.StorageEvent('storage', { key: 'eng-app-v1', newValue: newer }));
  assert.strictEqual(t.app.S.xp, 90);
  assert.match(t.d.getElementById('xpPill').textContent, /90 XP/);
  t.w.dispatchEvent(new t.w.StorageEvent('storage', { key: 'eng-app-v1', newValue: JSON.stringify({ xp: 1, updated: 2 }) }));
  assert.strictEqual(t.app.S.xp, 90);
});

test('keyboard focus stays in place when a page redraws', () => {
  const t = load();
  t.click('[data-act=learn][data-t=basic]');
  const show = t.d.querySelector('.grades [data-act=flip]'); show.focus(); t.click(show);
  assert.ok(t.d.activeElement.classList.contains('reveal'), 'the meaning gets focus, so it is read out');
  t.click('#tabs [data-v=stats]');
  t.click('[data-act=tab][data-v=settings]');
  const b = t.d.querySelector('[data-act=goal][data-g="100"]'); b.focus(); t.click(b);
  assert.strictEqual(t.d.activeElement.dataset.g, '100');
  t.click('#tabs [data-v=home]');
  t.click('[data-act=sentence]');
  const tile = t.d.querySelector('[data-act=pickTile]'); tile.focus(); t.click(tile);
  assert.notStrictEqual(t.d.activeElement, t.d.body);
});

test('home page: only the level being studied is open, and exercises come first once words are learned', () => {
  const t = load();
  assert.deepStrictEqual([...t.d.querySelectorAll('.lvl')].map(x => x.open), [true, false, false]);
  const order = x => [...x.d.querySelectorAll('main h2')].map(h => h.textContent);
  assert.deepStrictEqual(order(t), ['หมวดคำศัพท์', 'แบบฝึก']);
  const t2 = load({ saved: { lv: 'B1', words: { confirm: { box: 1, due: 99999, r: 1, x: 0 } } } });
  assert.deepStrictEqual([...t2.d.querySelectorAll('.lvl')].map(x => x.open), [false, false, true]);
  assert.deepStrictEqual(order(t2), ['แผนวันนี้', 'แบบฝึก', 'หมวดคำศัพท์']);
});

test('reading: open a story, see a meaning and the translation, answer the questions, keep the score', () => {
  const t = load();
  t.click('[data-act=tab][data-v=rlist]');
  t.click('[data-act=readOpen][data-r=lostphone]');
  t.click('[data-act=gloss][data-w=worried]');
  assert.match(t.d.querySelector('.gth').textContent, /กังวล/);
  assert.ok(t.said.includes('worried'));
  t.click('[data-act=readTh]');
  assert.strictEqual(t.d.querySelectorAll('.story em').length, 7);
  t.click('[data-act=readStart]');
  const r = t.w.eval('READINGS').find(x => x.id === 'lostphone');
  for (const q of r.qs) {
    const i = [...t.d.querySelectorAll('[data-act=readAns]')].findIndex(b => b.textContent.slice(1) === q[2]);
    t.d.body.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: String(i + 1), bubbles: true }));
    assert.ok(t.d.querySelector('.fb.ok'), q[0]);
    t.click('[data-act=readNext]');
  }
  const saved = JSON.parse(t.w.localStorage.getItem('eng-app-v1'));
  assert.strictEqual(saved.read.lostphone, 3);
  assert.strictEqual(saved.xp, 30);
  assert.strictEqual(load({ saved: { read: { lostphone: 3, nope: 2, trip: 9 } } }).app.S.read.trip, undefined);
  assert.deepStrictEqual(t.errors, []);
});

test('role play with the microphone: saying the line passes, another line does not', async () => {
  const t = load({ speech: true });
  t.click('[data-act=tab][data-v=dlist]');
  t.click('[data-act=dlgOpen][data-d=cafe]');
  t.click('[data-act=roleStart]');
  const d = t.w.eval('DIALOGUES').find(x => x.id === 'cafe'), b = d.lines.filter(l => l[0] === 'B');
  assert.ok(t.said.includes(d.lines[0][1]), 'the other person is read aloud');
  assert.ok(!t.text().includes(b[0][1]), 'the sentence is hidden at first');
  t.w.__heard = ['good night']; t.click('[data-act=roleListen]');
  await until(() => /ยังไม่ตรง/.test(t.text()));
  assert.match(t.text(), /ยังไม่ตรง/);
  for (const l of b) {
    t.w.__heard = [l[1]]; t.click('[data-act=roleListen]');
    await until(() => t.app.V.state === 'done');
    assert.ok(t.d.querySelector('.fb.ok'));
    t.click('[data-act=roleNext]');
  }
  assert.match(t.text(), /3\/3/);
  assert.strictEqual(t.app.S.xp, 30);
  assert.deepStrictEqual(t.errors, []);
});

test('role play without a microphone: say it, look, mark it', () => {
  const t = load();
  t.click('[data-act=tab][data-v=dlist]');
  t.click('[data-act=dlgOpen][data-d=taxi]');
  t.click('[data-act=roleStart]');
  for (let i = 0; i < 3; i++) { t.click('[data-act=roleShow]'); t.click('[data-act=roleSelf][data-ok="1"]'); t.click('[data-act=roleNext]'); }
  assert.match(t.text(), /3\/3/);
  assert.strictEqual(t.app.S.xp, 15);
});

test('cards can read the word aloud and can ask from Thai to English', () => {
  const t = load({ saved: { words: { hello: { box: 1, due: 0, r: 1, x: 0 } } } });
  t.click('.hero [data-act=startReview]');
  assert.strictEqual(t.said.length, 0);
  t.click('[data-act=flashOpt][data-k=auto]');
  assert.deepStrictEqual(t.said, ['hello']);
  t.click('[data-act=flashOpt][data-k=rev]');
  assert.ok(!/hello/i.test(t.d.querySelector('.flash').textContent), 'the English is hidden');
  t.click('.flash');
  assert.deepStrictEqual(t.said, ['hello', 'hello']);
  assert.match(t.d.querySelector('.flash').textContent, /hello/);
  t.click('#tabs [data-v=home]');
  t.click('[data-act=topic][data-t=food]');
  t.click('[data-act=learn]');
  assert.ok(t.d.querySelector('.flash .en'), 'a word never seen before still shows its English');
});

test('a wrong answer shows what was chosen or typed', () => {
  const t = load();
  t.click('[data-act=quizType][data-q=spell]');
  const w = t.app.W.find(x => x.id === t.app.V.qs[0].id);
  t.d.getElementById('spell').value = w.en.slice(0, -1);
  t.d.querySelector('form[data-form=spell]').dispatchEvent(new t.w.Event('submit', { bubbles: true, cancelable: true }));
  assert.match(t.text(), /เกือบถูกแล้ว/);
  const u = load();
  u.click('[data-act=topic][data-t=food]');
  for (let n = 0; n < 40; n++) {
    u.click('[data-act=topic][data-t=food],[data-act=quizTopic],[data-act=quizAgain]');
    const q = u.app.V.qs && u.app.V.qs[0];
    if (!q || q.ty !== 'en2th') { u.click('#tabs [data-v=home]'); u.click('[data-act=topic][data-t=food]'); continue; }
    const right = u.app.W.find(x => x.id === q.id).th;
    u.click(u.d.querySelectorAll('[data-act=ans]')[q.opts.findIndex(o => o !== right)]);
    assert.match(u.text(), /ที่คุณเลือก/);
    return;
  }
  assert.fail('no such question came up');
});

test('icon shortcuts open the right place once', () => {
  const s = { words: { hello: { box: 1, due: 0, r: 1, x: 0 } } };
  const a = load({ saved: s, query: '?go=review' });
  assert.strictEqual(a.app.V.view, 'flash');
  assert.strictEqual(a.w.location.search, '');
  assert.strictEqual(load({ query: '?go=review' }).app.V.view, 'review');
  assert.strictEqual(load({ query: '?go=daily' }).app.V.daily, true);
  assert.strictEqual(load({ query: '?go=rlist' }).app.V.view, 'rlist');
  assert.strictEqual(load({ query: '?go=constructor' }).app.V.view, 'home');
});

test('daily reminder: the calendar link and file use the chosen time', async () => {
  const t = load();
  t.click('#tabs [data-v=stats]');
  t.click('[data-act=tab][data-v=settings]');
  const inp = t.d.getElementById('remTime');
  inp.value = '23:50';
  inp.dispatchEvent(new t.w.Event('change', { bubbles: true }));
  const url = new URL(t.d.querySelector('.lnk').href);
  assert.match(url.searchParams.get('dates'), /^\d{8}T235000\/\d{8}T000500$/);
  assert.strictEqual(url.searchParams.get('recur'), 'RRULE:FREQ=DAILY');
  assert.strictEqual(JSON.parse(t.w.localStorage.getItem('eng-app-v1')).rem, '23:50');
  let blob = null;
  t.w.URL.createObjectURL = b => { blob = b; return '#'; }; t.w.URL.revokeObjectURL = () => {};
  t.click('[data-act=remindFile]');
  const text = await new Promise(r => { const f = new t.w.FileReader(); f.onload = () => r(f.result); f.readAsText(blob); });
  assert.match(text, /DTSTART:\d{8}T235000\r\n/);
  assert.match(text, /RRULE:FREQ=DAILY/);
});

test("today's plan ticks off words, grammar and a story or conversation, and starts again the next day", () => {
  const t = load({ saved: { words: { hello: { box: 1, due: 99999, r: 1, x: 0 } } } });
  const ticks = () => [...t.d.querySelectorAll('.plan .tick')].map(x => x.classList.contains('on'));
  assert.deepStrictEqual(ticks(), [false, false, false]);
  t.click('.plan [data-act=gramOpen]');
  t.click('[data-act=gramStart]');
  for (let i = 0; i < 4; i++) { t.click('[data-act=gramAns]'); t.click('[data-act=gramNext]'); }
  assert.match(t.text(), /ต่อในแผนวันนี้: คำศัพท์/);
  t.click('#tabs [data-v=home]');
  assert.deepStrictEqual(ticks(), [false, true, false]);
  t.click('.plan [data-act=daily]');
  while (!t.app.V.finished) { t.click('.flash'); t.click('[data-act=grade][data-q="2"]'); }
  t.click('#tabs [data-v=home]');
  assert.deepStrictEqual(ticks(), [true, true, false]);
  const saved = JSON.parse(t.w.localStorage.getItem('eng-app-v1'));
  assert.strictEqual(saved.plan.w, 1);
  saved.plan.k = '2020-01-01';
  const t2 = load({ saved });
  assert.strictEqual(t2.d.querySelectorAll('.plan .tick.on').length, 0);
  assert.deepStrictEqual(load({ saved: { plan: 'x', words: saved.words } }).errors, []);
});

test('choices never hold two words with the same meaning', () => {
  const t = load();
  const main = th => th.replace(/\(.*?\)/g, '').split(',')[0].trim();
  for (let n = 0; n < 60; n++) {
    t.app.A.quizType({ dataset: { q: n % 2 ? 'en2th' : 'th2en' } });
    for (const q of t.app.V.qs) {
      const key = q.ty === 'en2th' ? 'th' : 'en';
      const m = [...q.opts].map(o => main(t.app.W.find(w => w[key] === o).th));
      assert.strictEqual(new Set(m).size, 4, q.opts.join(' | '));
    }
  }
});

test('finding the level: all right leads to B1, unsure from the start leads to A1', () => {
  const t = load();
  t.click('[data-act=placeStart]');
  let n = 0;
  while (!t.app.V.finished) {
    const q = t.app.V.qs[t.app.V.i];
    t.click(t.d.querySelectorAll('.opt')[q.opts.indexOf(q.ans)]);
    assert.ok(++n <= 18);
  }
  assert.strictEqual(n, 18);
  assert.strictEqual(t.app.S.lv, 'B1');
  assert.strictEqual(t.app.S.xp, 0);
  t.click('[data-act=learnNext]');
  assert.strictEqual(t.app.TOPICS.find(x => x.id === t.app.V.topic).lv, 'B1');
  const u = load();
  u.click('[data-act=placeStart]');
  for (let i = 0; i < 2; i++) u.click('[data-act=placeAns][data-i="-1"]');
  assert.ok(u.app.V.finished);
  assert.strictEqual(u.app.S.lv, 'A1');
});

test('light or dark can be chosen and is applied before the page shows', () => {
  const t = load();
  t.click('#tabs [data-v=stats]');
  t.click('[data-act=tab][data-v=settings]');
  t.click('[data-act=theme][data-s=dark]');
  assert.strictEqual(t.d.documentElement.dataset.theme, 'dark');
  t.click('[data-act=theme][data-s=""]');
  assert.strictEqual(t.d.documentElement.dataset.theme, undefined);
  assert.strictEqual(load({ saved: { theme: 'light' } }).d.documentElement.dataset.theme, 'light');
  assert.strictEqual(load({ saved: { theme: 'pink' } }).d.documentElement.dataset.theme, undefined);
});

test('listening for numbers: right answers by choice and by typing', () => {
  const t = load();
  t.click('[data-act=numsStart]');
  while (!t.app.V.finished) {
    const it = t.app.V.items[t.app.V.i];
    assert.strictEqual(t.said[t.said.length - 1], it.say);
    if (it.opts) t.click(t.d.querySelectorAll('[data-act=numsAns]')[it.opts.indexOf(it.ans)]);
    else {
      t.d.getElementById('spell').value = it.k === 'price' ? (+it.ans).toLocaleString('en-US') : it.ans;
      t.d.querySelector('form').dispatchEvent(new t.w.Event('submit', { bubbles: true, cancelable: true }));
    }
    assert.ok(t.d.querySelector('.fb.ok'), it.say);
    t.click('[data-act=numsNext]');
  }
  assert.match(t.text(), /10\/10/);
  assert.strictEqual(t.app.S.xp, 100);
});

test('own words: add several at once, study them, keep them after a reload and in a backup, delete one', () => {
  const t = load();
  t.click('#tabs [data-v=words]');
  t.click('[data-act=mineOpen]');
  t.d.getElementById('mineText').value = 'stapler = ที่เย็บกระดาษ\nhang out - ไปเที่ยวเล่น | We hang out on Sundays.\ncheck-in counter เคาน์เตอร์เช็กอิน\nhello = สวัสดี\nภาษาไทยล้วน\n<b>bold</b> = ตัวหนา';
  t.click('[data-act=mineAdd]');
  assert.match(t.text(), /เพิ่มแล้ว 4 คำ/);
  assert.match(t.text(), /มีอยู่แล้ว: hello/);
  assert.match(t.text(), /อ่านไม่ออก 1 บรรทัด/);
  assert.strictEqual(t.d.querySelector('.wlist b b'), null, 'typed text is never read as page code');
  const m = t.app.S.mine.map(x => [x.en, x.th, x.ex].join('/'));
  assert.deepStrictEqual([...m].slice(0, 3), ['stapler/ที่เย็บกระดาษ/', 'hang out/ไปเที่ยวเล่น/We hang out on Sundays.', 'check-in counter/เคาน์เตอร์เช็กอิน/']);
  t.click('[data-act=learn][data-t=mine]');
  while (!t.app.V.finished) { t.click('.flash'); t.click('[data-act=grade][data-q="2"]'); }
  t.click('[data-act=quizTopic]');
  for (let i = 0; i < 10; i++) {
    const q = t.app.V.qs[t.app.V.i];
    if (q.opts) t.click('[data-act=ans]'); else t.click('[data-act=skip]');
    t.click('[data-act=next]');
  }
  const saved = t.w.localStorage.getItem('eng-app-v1');
  const again = load({ saved });
  assert.ok(again.app.S.words['my:stapler']);
  assert.ok(again.app.W.some(w => w.en === 'hang out'));
  again.click('#tabs [data-v=words]');
  again.click('[data-act=mineOpen]');
  again.click('[data-act=mineDel][data-id="my:stapler"]');
  assert.strictEqual(again.app.S.mine.length, 4, 'asks first');
  again.click('[data-act=mineDel][data-id="my:stapler"]');
  assert.strictEqual(again.app.S.mine.length, 3);
  assert.ok(!again.app.S.words['my:stapler']);
  assert.deepStrictEqual(t.errors.concat(again.errors), []);
  // sentence exercises skip words without an example
  for (const act of ['sentence', 'speakStart']) { const x = load({ saved, speech: true }); x.click(`[data-act=${act}]`); assert.deepStrictEqual(x.errors, []); }
  assert.deepStrictEqual(load({ saved: { mine: 'x', words: { 'my:zzz': { box: 1 } } } }).errors, []);
});

test("own words come first in today's lesson", () => {
  const t = load({ saved: { mine: [{ en: 'homework', th: 'การบ้าน' }], words: { hello: { box: 1, due: 99999, r: 1, x: 0 } } } });
  t.click('.hero [data-act=daily]');
  assert.strictEqual(t.app.V.list[0], 'my:homework');
});

test('review steps go up to 60 days and the next seven days are shown', () => {
  const t = load({ saved: { words: { hello: { box: 5, due: 0, r: 5, x: 0 }, goodbye: { box: 1, due: 0, r: 1, x: 0 } } } });
  const { S, grade, today } = t.app;
  grade('hello', 2);
  assert.strictEqual(S.words.hello.due, today() + 30);
  S.words.hello.due = today(); grade('hello', 2);
  assert.strictEqual(S.words.hello.due, today() + 60);
  S.words.hello.due = today(); grade('hello', 2);
  assert.strictEqual(S.words.hello.due, today() + 60);
  S.words.hello.due = today() + 3;
  t.click('#tabs [data-v=review]');
  assert.deepStrictEqual([...t.d.querySelectorAll('.ahead div span:first-child')].map(x => x.textContent), ['1', '', '', '1', '', '', '']);
});

test('listening questions do not give the answer to a screen reader', () => {
  const t = load();
  t.click('[data-act=numsStart]');
  assert.ok(!t.d.querySelector('.listen .spk').getAttribute('aria-label').includes(t.app.V.items[0].say));
  t.click('#tabs [data-v=home]');
  t.click('[data-act=quizType][data-q=listen]');
  assert.strictEqual(t.d.querySelector('.listen .spk').getAttribute('aria-label'), 'ฟังเสียงอีกครั้ง');
});

test('common mistakes: right answers are remembered and new ones come first', () => {
  const t = load();
  t.click('[data-act=mistStart]');
  const first = [...t.app.V.items].map(q => q.id);
  for (let i = 0; i < 8; i++) {
    const q = t.app.V.items[i], good = q.opts.indexOf(q.ans);
    t.click(t.d.querySelectorAll('[data-act=drillAns]')[i ? good : 1 - good]);
    assert.ok(t.d.querySelector(i ? '.fb.ok' : '.fb.no'));
    t.click('[data-act=drillNext]');
  }
  assert.match(t.text(), /7\/8/);
  t.click('[data-act=mistStart]');
  assert.ok([...t.app.V.items].every(q => !first.slice(1).includes(q.id)));
  assert.strictEqual(Object.keys(load({ saved: { mist: { age: 1, nope: 1 } } }).app.S.mist).join(), 'age');
});

test('irregular verbs: the list and a practice round', () => {
  const t = load();
  t.click('[data-act=tab][data-v=vlist]');
  assert.strictEqual(t.d.querySelectorAll('.verbs li').length, t.w.eval('VERBS').length);
  for (let r = 0; r < 12; r++) {
    t.app.A.verbStart();
    for (const q of t.app.V.items) { assert.strictEqual(new Set(q.opts).size, 3, q.opts.join()); assert.ok(q.opts.includes(q.ans)); }
  }
  for (let i = 0; i < 10; i++) {
    const q = t.app.V.items[i];
    t.click(t.d.querySelectorAll('[data-act=drillAns]')[q.opts.indexOf(q.ans)]);
    t.click('[data-act=drillNext]');
  }
  assert.match(t.text(), /10\/10/);
  assert.strictEqual(Object.keys(JSON.parse(t.w.localStorage.getItem('eng-app-v1')).verb).length, 10);
});

test('a wrong tap on a card can be taken back', () => {
  const t = load();
  t.click('[data-act=topic][data-t=basic]');
  t.click('[data-act=learn]');
  assert.strictEqual(t.d.querySelector('[data-act=flashUndo]'), null);
  t.click('.flash'); t.click('[data-act=grade][data-q="0"]');
  assert.strictEqual(t.app.V.list.length, 11);
  t.click('[data-act=flashUndo]');
  assert.deepStrictEqual([t.app.V.i, t.app.V.list.length, t.app.S.xp, Object.keys(t.app.S.words).length, Object.keys(t.app.S.days).length], [0, 10, 0, 0, 0]);
  t.click('[data-act=grade][data-q="2"]');
  assert.strictEqual(t.app.S.words[t.app.V.list[0]].box, 1);
  assert.strictEqual(t.app.S.xp, 5);
});

test('the reading voice can be chosen when the phone has several', () => {
  const t = load();
  const spoken = [];
  t.w.speechSynthesis.getVoices = () => [{ voiceURI: 'th', name: 'Kanya', lang: 'th-TH' }, { voiceURI: 'gb', name: 'Daniel', lang: 'en-GB' }, { voiceURI: 'us', name: 'Samantha', lang: 'en-US' }];
  t.w.speechSynthesis.speak = u => spoken.push([u.voice && u.voice.voiceURI, u.lang]);
  t.click('#tabs [data-v=stats]'); t.click('[data-act=tab][data-v=settings]');
  const sel = t.d.getElementById('voiceSel');
  assert.deepStrictEqual([...sel.options].map(o => o.value), ['us', 'gb']);
  sel.value = 'gb';
  sel.dispatchEvent(new t.w.Event('change', { bubbles: true }));
  assert.deepStrictEqual(spoken, [['gb', 'en-GB']]);
  assert.strictEqual(JSON.parse(t.w.localStorage.getItem('eng-app-v1')).voice, 'gb');
});

test('clearing progress can be undone from the copy kept on the phone', () => {
  const t = load({ saved: { xp: 70, days: { '2026-12-20': 70 }, words: { hello: { box: 2, due: 1, r: 3, x: 0 } }, mine: [{ en: 'homework', th: 'การบ้าน' }] } });
  t.click('#tabs [data-v=stats]'); t.click('[data-act=tab][data-v=settings]');
  assert.strictEqual(t.d.querySelector('[data-act=undoReplace]'), null);
  t.click('[data-act=askReset]'); t.click('[data-act=doReset]');
  assert.strictEqual(t.app.S.xp, 0);
  t.click('[data-act=undoReplace]');
  assert.strictEqual(t.app.S.xp, 70);
  assert.ok(t.app.W.some(w => w.id === 'my:homework'));
  assert.strictEqual(t.app.S.words.hello.box, 2);
});

test('word list can be filtered by how well words are known', () => {
  const t = load({ saved: { words: { hello: { box: 4, due: 9e5, r: 3, x: 0 }, goodbye: { box: 1, due: 9e5, r: 1, x: 0 } } } });
  t.click('#tabs [data-v=words]');
  t.click('[data-act=wordFilter][data-s=l2]');
  assert.deepStrictEqual([...t.d.querySelectorAll('#wlist b')].map(b => b.textContent), ['hello']);
  t.click('[data-act=wordFilter][data-s=l1]');
  assert.deepStrictEqual([...t.d.querySelectorAll('#wlist b')].map(b => b.textContent), ['goodbye']);
  t.click('[data-act=wordFilter][data-s=""]');
  assert.strictEqual(t.d.querySelectorAll('#wlist li').length, Math.min(60, t.app.W.length));
  assert.match(t.d.getElementById('wcount').textContent, new RegExp('^' + t.app.W.length + ' '));
});

test('the sentence being read aloud is marked, and tapping a sentence reads it', () => {
  const t = load();
  const us = [];
  t.w.speechSynthesis.speak = u => us.push(u);
  t.click('[data-act=tab][data-v=rlist]');
  t.click('[data-act=readOpen][data-r=trip]');
  t.click('[data-act=readPlay]');
  assert.strictEqual(us.length, 7);
  us[2].onstart();
  assert.strictEqual(t.d.querySelector('.story .now').dataset.line, '2');
  t.click('[data-act=stopSay]');
  assert.strictEqual(t.d.querySelector('.story .now'), null);
  t.click(t.d.querySelector('.story p[data-line="1"]'));
  assert.strictEqual(us[7].text, 'The train was delayed, so they arrived at noon.');
  t.click(t.d.querySelector('.story p[data-line="1"] .gw'));
  assert.strictEqual(us[8].text, 'delayed', 'a word inside reads only the word');
  t.click('#tabs [data-v=home]');
  us[3].onstart();
  assert.deepStrictEqual(t.errors, []);
});

test('a story can be hidden to practise listening', () => {
  const t = load();
  const us = [];
  t.w.speechSynthesis.speak = u => us.push(u);
  t.click('[data-act=tab][data-v=rlist]');
  t.click('[data-act=readOpen][data-r=trip]');
  t.click('[data-act=readHide]');
  assert.strictEqual(t.d.querySelector('.story'), null);
  assert.strictEqual(us.length, 7, 'starts reading at once');
  us[0].onstart();
  t.click('[data-act=readStart]');
  assert.strictEqual(t.d.querySelector('.again').open, false);
  t.click('[data-act=readPlay]');
  assert.strictEqual(us.length, 14);
  assert.deepStrictEqual(t.errors, []);
});

test('the progress page compares this week with the one before', () => {
  const day = n => new Date(Date.now() - n * 864e5 - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const t = load({ saved: { xp: 100, days: { [day(0)]: 40, [day(1)]: 30, [day(8)]: 30 }, words: {}, updated: 1 } });
  t.click('#tabs [data-v=stats]');
  assert.match(t.text(), /ฝึก 2 จาก 7 วัน ได้ 70 XP มากกว่า 7 วันก่อนหน้า 40 XP/);
});

test('fill in the missing word: the sentence never shows the answer, and the right word counts', () => {
  const t = load();
  t.click('[data-act=quizType][data-q=gap]');
  for (let i = 0; i < 10; i++) {
    const thai = t.d.querySelector('.q .note').textContent;
    const w = t.app.W.find(x => x.exth === thai);
    assert.ok(w, thai);
    assert.strictEqual(t.d.querySelector('.thq').textContent.toLowerCase(), w.ex.toLowerCase().replace(w.en.toLowerCase(), '_____'));
    const opts = [...t.d.querySelectorAll('.opt')];
    assert.strictEqual(opts.length, 4);
    t.click(opts.find(o => o.textContent.slice(1) === w.en));
    assert.match(t.text(), /ถูกต้อง \+10 XP/);
    t.click('#nextBtn');
  }
  assert.match(t.text(), /10\/10/);
  assert.deepStrictEqual(t.errors, []);
});

test('the rules of a grammar lesson can be opened again while answering', () => {
  const t = load();
  t.click('[data-act=tab][data-v=glist]');
  t.click('[data-act=gramOpen]');
  t.click('[data-act=gramStart]');
  assert.ok(t.d.querySelector('details.again .gpoints li'));
});

test('one missed day in a week keeps the streak, two do not', () => {
  const day = n => new Date(Date.now() - n * 864e5 - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const run = list => { const days = {}; for (const n of list) days[day(n)] = 50; const t = load({ saved: { xp: 1, days, words: {}, updated: 1 } }); return +/ต่อเนื่อง (\d+) วัน/.exec(t.d.getElementById('xpPill').textContent)[1]; };
  assert.strictEqual(run([0, 1, 2]), 3);
  assert.strictEqual(run([1, 2]), 2, 'today is not over yet');
  assert.strictEqual(run([0, 2, 3]), 3, 'one rest day');
  assert.strictEqual(run([2, 3]), 2, 'yesterday was the rest day');
  assert.strictEqual(run([2, 4, 5]), 1, 'yesterday and three days ago');
  assert.strictEqual(run([0, 3, 4]), 1, 'two days off');
  assert.strictEqual(run([0, 2, 4, 5]), 2, 'a second day off in the same week');
  assert.strictEqual(run([3, 4]), 0);
  assert.strictEqual(run([]), 0);
});

test('a long list of due words is reviewed 20 at a time, the most forgotten first', () => {
  const probe = load(), words = {}, now = probe.app.today();
  probe.app.W.slice(0, 50).forEach((w, i) => { words[w.id] = { box: i < 20 ? 1 : 6, due: now - 3, r: 1, x: 0 }; });
  const t = load({ saved: { xp: 10, days: {}, words, updated: 1 } });
  assert.match(t.text(), /ทบทวน 20 คำแรก/);
  t.click('[data-act=startReview]');
  assert.deepStrictEqual([...t.app.V.list].sort(), [...probe.app.W].slice(0, 20).map(w => w.id).sort());
});

test('the progress page offers a backup once there is something to lose', () => {
  const probe = load(), words = {};
  probe.app.W.slice(0, 40).forEach(w => { words[w.id] = { box: 1, due: probe.app.today() + 1, r: 1, x: 0 }; });
  const t = load({ saved: { xp: 10, days: {}, words, updated: 1 } });
  t.click('#tabs [data-v=stats]');
  assert.match(t.text(), /เก็บสำเนาความคืบหน้าไว้หน่อยไหม/);
  t.w.URL.createObjectURL = () => 'blob:x'; t.w.URL.revokeObjectURL = () => {};
  t.click('[data-act=backup]');
  assert.doesNotMatch(t.text(), /เก็บสำเนาความคืบหน้าไว้หน่อยไหม/);
});

test('badges: a new one is announced once and never taken away', async () => {
  const t = load();
  t.click('[data-act=learn]');
  t.click('[data-act=flip]');
  t.click('[data-act=grade][data-q="2"]');
  await until(() => /ได้เหรียญใหม่: เริ่มต้นแล้ว/.test((t.d.getElementById('toast') || {}).textContent || ''));
  assert.strictEqual(t.app.S.got['เริ่มต้นแล้ว'], 1);
  const u = load({ saved: { xp: 1, days: {}, words: {}, got: { 'คุยเก่ง': 1 }, updated: 1 } });
  u.click('#tabs [data-v=stats]');
  assert.deepStrictEqual([...u.d.querySelectorAll('.badge.got b')].map(b => b.textContent), ['คุยเก่ง']);
});

test('grammar: missed questions can be tried again on their own', () => {
  const t = load();
  t.click('[data-act=tab][data-v=glist]');
  t.click('[data-act=gramOpen][data-g=be]');
  t.click('[data-act=gramStart]');
  const answer = right => {
    const q = (t.app.V.mix || t.w.eval('GRAMMAR').find(g => g.id === 'be')).qs[t.app.V.i];
    t.click([...t.d.querySelectorAll('[data-act=gramAns]')][t.app.V.order.findIndex(o => (o === q[2]) === right)]);
    t.click('#nextBtn');
  };
  answer(false); answer(true); answer(true); answer(false);
  t.click('[data-act=gramMiss]');
  answer(true); answer(true);
  assert.match(t.text(), /2\/2/);
  assert.strictEqual(t.app.S.gram.be, 2, 'the lesson keeps its own score');
  assert.deepStrictEqual(t.errors, []);
});

test('telling similar sounds apart: the word played is the right answer', () => {
  const t = load();
  t.click('[data-act=tab][data-v=plist]');
  t.click('[data-act=pairStart][data-p=rl]');
  for (let i = 0; i < 10; i++) {
    const it = t.app.V.items[i], opts = [...t.d.querySelectorAll('[data-act=numsAns]')];
    assert.strictEqual(t.said[t.said.length - 1], it.say);
    assert.strictEqual(opts.length, 2);
    t.click(opts[it.opts.findIndex(o => (o === it.say) === (i > 0))]);
    assert.strictEqual(t.d.querySelectorAll('.pairs .spk').length, 2);
    t.click('#nextBtn');
  }
  assert.match(t.text(), /แยกเสียงถูก 9\/10|แยกเสียงถูก9\/10/);
  assert.deepStrictEqual(t.errors, []);
});

test('lesson lists are grouped by level with the number done', () => {
  const t = load({ saved: { xp: 1, days: {}, words: {}, gram: { be: 4 }, updated: 1 } });
  t.click('[data-act=tab][data-v=glist]');
  const heads = [...t.d.querySelectorAll('.lesh')].map(h => h.textContent.replace(/\s+/g, ' '));
  assert.strictEqual(heads.length, 3);
  assert.match(heads[0], /^A1 .*ทำแล้ว 1\/\d+/);
  assert.strictEqual(t.d.querySelectorAll('.wlist li').length, t.w.eval('GRAMMAR').length);
  t.click('#tabs [data-v=home]');
  t.click('[data-act=tab][data-v=dlist]');
  assert.strictEqual(t.d.querySelectorAll('.wlist li').length, t.w.eval('DIALOGUES').length);
});

test('a page that did not load completely offers to try again', async () => {
  const t = load();
  delete t.w.__app;
  await until(() => t.d.getElementById('reloadBtn'));
  assert.match(t.text(), /โหลดบทเรียนไม่ครบ/);
});

test('the plan changes from day to day and every version of it works', () => {
  const day = 864e5, base = Date.now(), seen = new Set();
  for (let n = 0; n < 70; n++) {
    const t = load({ saved: { xp: 5, days: {}, words: { hello: { box: 1, due: 99999, r: 1, x: 0 } }, gram: { be: 4, pron: 4, plural: 4, this: 4 }, updated: 1 }, now: base + n * day });
    const rows = [...t.d.querySelectorAll('.plan li')];
    assert.strictEqual(rows.length, 3);
    seen.add(rows[1].textContent.includes('ทบทวนรวม') ? 'mixed' : 'lesson');
    seen.add(rows[2].querySelector('b').textContent);
    t.click(rows[2].querySelector('button'));
    assert.notStrictEqual(t.app.V.view, 'home');
    assert.deepStrictEqual(t.errors, []);
  }
  for (const x of ['mixed', 'lesson', 'อ่านเรื่องสั้น', 'บทสนทนา', 'จุดที่คนไทยมักผิด', 'กริยา 3 ช่อง', 'แยกเสียงที่คล้ายกัน', 'ฟังจับใจความ', 'เน้นเสียงพยางค์ไหน', 'ฟังตัวเลข', 'โครงประโยคใช้บ่อย', 'คำตรงข้าม', 'ฟังแล้วจดตามที่สะกด']) assert.ok(seen.has(x), x + ' never came up');
});

test('typed and spoken answers: short forms, digits and British spelling count as right', () => {
  const t = load();
  const cases = [["I'm so happy it's Friday", 'Friday'], ['I learn 5 new words a day', 'learn'], ['What colour is your car', 'color'], ['I cant afford a new car', 'afford'], ['I can not afford a new car', 'afford']];
  for (const [typed, id] of cases) {
    const w = t.app.W.find(x => x.id === id);
    t.app.A.quizType({ dataset: { q: 'dict' } });
    t.app.V.qs[0] = { id, ty: 'dict', opts: null };
    t.app.V.answered = false;
    t.d.getElementById('spell').value = typed;
    t.d.querySelector('form[data-form=spell]').dispatchEvent(new t.w.Event('submit', { bubbles: true, cancelable: true }));
    assert.match(t.text(), /ถูกต้อง \+10 XP/, typed + ' for ' + w.ex);
    assert.doesNotMatch(t.text(), /ตรง [1-9]?[0-9]%/, typed + ' should match in full');
  }
  t.app.A.quizType({ dataset: { q: 'spell' } });
  t.app.V.qs[0] = { id: 'gray', ty: 'spell', opts: null };
  t.d.getElementById('spell').value = 'grey';
  t.d.querySelector('form[data-form=spell]').dispatchEvent(new t.w.Event('submit', { bubbles: true, cancelable: true }));
  assert.match(t.text(), /ถูกต้อง \+10 XP/);
});

test('own words can be copied as a list that can be pasted back', async () => {
  const mine = [{ en: 'hang out', th: 'ไปเที่ยวเล่น', ex: 'We hang out on Sundays.' }, { en: 'cozy', th: 'อบอุ่นสบาย', ex: '' }];
  const t = load({ saved: { xp: 0, days: {}, words: {}, mine, updated: 1 }, query: '?go=mine' });
  let copied = '';
  Object.defineProperty(t.w.navigator, 'clipboard', { value: { writeText: async x => { copied = x; } }, configurable: true });
  t.click('[data-act=mineCopy]');
  await until(() => copied);
  assert.strictEqual(copied, 'hang out = ไปเที่ยวเล่น | We hang out on Sundays.\ncozy = อบอุ่นสบาย');
  const u = load({ query: '?go=mine' });
  u.d.getElementById('mineText').value = copied;
  u.click('[data-act=mineAdd]');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(u.app.S.mine)), mine);
});

test('listening for the main point: the text stays hidden until the end', () => {
  const t = load();
  t.click('[data-act=hearNext]');
  const id = t.app.V.d;
  assert.ok(t.said.length >= 6, 'reads the conversation at once');
  assert.strictEqual(t.d.querySelector('.chat'), null);
  for (let i = 0; i < 2; i++) {
    const right = t.w.eval('HEAR')[id][i][1][0];
    t.click([...t.d.querySelectorAll('[data-act=hearAns]')].find(b => b.textContent.slice(1) === right));
    t.click('#nextBtn');
  }
  assert.strictEqual(t.app.S.hear[id], 2);
  assert.ok(t.d.querySelector('.chat .bub'));
  t.click('[data-act=hearNext]');
  assert.notStrictEqual(t.app.V.d, id, 'moves on to another conversation');
  assert.deepStrictEqual(load({ saved: { xp: 1, hear: { cafe: 9, nope: 1 }, updated: 1 } }).app.S.hear.cafe, 2);
  assert.deepStrictEqual(t.errors, []);
});

test('dictation shows which words were missed', () => {
  const t = load();
  t.app.A.quizType({ dataset: { q: 'dict' } });
  const w = t.app.W.find(x => x.id === 'afford'); // I cannot afford a new car.
  t.app.V.qs[0] = { id: w.id, ty: 'dict', opts: null };
  t.d.getElementById('spell').value = "I can't afford new cat";
  t.d.querySelector('form[data-form=spell]').dispatchEvent(new t.w.Event('submit', { bubbles: true, cancelable: true }));
  assert.deepStrictEqual([...t.d.querySelectorAll('mark.miss')].map(m => m.textContent), ['a', 'car.']);
});

test('home shows a few topics of a level first, the ones in progress on top', () => {
  const t = load({ saved: { xp: 5, days: {}, words: { shirt: { box: 1, due: 99999, r: 1, x: 0 } }, updated: 1 } });
  const lvl = t.d.querySelector('.lvl[data-lv=A1]');
  const shown = [...lvl.querySelectorAll('[data-act=topic]')].filter(b => !b.closest('.more'));
  assert.strictEqual(shown.length, 6);
  assert.strictEqual(shown[0].dataset.t, 'clothes');
  assert.ok(lvl.querySelectorAll('.more [data-act=topic]').length > 5);
});

test('verbs can be practised in sentences', () => {
  const t = load({ query: '?go=vlist' });
  t.click('[data-act=vsentStart]');
  for (let i = 0; i < 8; i++) {
    const q = t.app.V.items[i], opts = [...t.d.querySelectorAll('[data-act=drillAns]')];
    assert.strictEqual(opts.length, 3);
    t.click(opts[q.opts.indexOf(q.ans)]);
    assert.ok(t.text().includes(q.full));
    t.click('#nextBtn');
  }
  assert.match(t.text(), /8\/8/);
  assert.strictEqual(Object.keys(JSON.parse(t.w.localStorage.getItem('eng-app-v1')).vsent).length, 8);
  assert.deepStrictEqual(t.errors, []);
});

test('a phrase from a story can be kept and comes up in the next lesson', () => {
  const t = load({ query: '?go=rlist' });
  t.click('[data-act=readOpen][data-r=trip]');
  t.click('[data-act=gloss][data-w="at the top"]');
  t.click('[data-act=glossKeep]');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(t.app.S.mine)), [{ en: 'at the top', th: 'ข้างบนสุด', ex: 'It was cold at the top, and they did not have jackets.' }]);
  assert.strictEqual(t.d.querySelector('[data-act=glossKeep]'), null, 'offered once');
  t.click('[data-act=gloss][data-w=temple]');
  assert.strictEqual(t.d.querySelector('[data-act=glossKeep]'), null, 'the course already has this word');
  t.click('#tabs [data-v=home]');
  t.app.A.daily();
  assert.strictEqual(t.app.V.list[0], 'my:at the top');
  assert.deepStrictEqual(t.errors, []);
});

test('the progress page shows each level and offers the next one when this one is nearly done', () => {
  const t = load({ query: '?go=stats' });
  assert.strictEqual(t.d.querySelectorAll('.lvprog li').length, 3);
  assert.match(t.d.querySelector('.lvprog li').textContent, /A1.*0%.*คำ 0\/\d+/s);
  assert.strictEqual(t.d.querySelector('#app [data-act=setLevel]'), null);
  const get = n => t.w.eval(n), a1 = get('TOPICS').filter(x => x.lv === 'A1').map(x => x.id);
  for (const w of t.app.W) if (a1.includes(w.t)) t.app.S.words[w.id] = { box: 1, due: 99999, r: 1, x: 0 };
  for (const [n, k] of [['GRAMMAR', 'gram'], ['DIALOGUES', 'dlg'], ['READINGS', 'read']]) for (const x of get(n)) if (x.lv === 'A1') t.app.S[k][x.id] = 1;
  t.click('#tabs [data-v=stats]');
  assert.match(t.d.querySelector('.lvprog li').textContent, /100%/);
  t.click('#app [data-act=setLevel][data-lv=A2]');
  assert.strictEqual(t.app.S.lv, 'A2');
  assert.strictEqual(t.d.querySelector('#app [data-act=setLevel]'), null, 'A2 has only just begun');
  assert.deepStrictEqual(t.errors, []);
});

test('a focused button is kept clear of the bars at the top and bottom', () => {
  const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'web', 'styles.css'), 'utf8');
  assert.match(css, /html\{scroll-padding:/);
  assert.match(css, /html\{scroll-padding-bottom:calc\(88px/);
});

test('words that go together are practised in sentences and remembered', () => {
  const t = load();
  const L = [...t.w.eval('COMBOS'), ...t.w.eval('MIXUPS'), ...t.w.eval('FAMILIES')];
  for (const [id, s, o, th, why] of L) {
    assert.strictEqual(s.split('___').length, 2, id);
    assert.strictEqual(new Set(o).size, 3, id);
    assert.match(th, /[\u0E00-\u0E7F]/); assert.match(why, /[\u0E00-\u0E7F]/);
  }
  t.click('[data-act=comboStart]');
  const q = t.app.V.items[0];
  t.click(`[data-act=drillAns][data-i="${q.opts.indexOf(q.ans)}"]`);
  assert.strictEqual(t.app.S.combo[q.id], 1);
  assert.match(t.d.querySelector('.fb').textContent, /ถูกต้อง/);
  assert.strictEqual(Object.keys(load({ saved: { combo: { homework: 1, nope: 1 } } }).app.S.combo).join(), 'homework');
  t.click('#tabs [data-v=home]');
  t.click('[data-act=mixupStart]');
  assert.strictEqual(t.app.V.items.length, 8);
  t.click('#tabs [data-v=home]');
  t.click('[data-act=famStart]');
  assert.strictEqual(t.app.V.items.length, 8);
  assert.deepStrictEqual(t.errors, []);
});

test('writing a whole sentence from its Thai, and saying another wording is right too', () => {
  const t = load();
  t.click('[data-act=quizType][data-q=write]');
  const write = s => { t.d.getElementById('spell').value = s; t.d.querySelector('[data-form=spell]').dispatchEvent(new t.w.Event('submit', { bubbles: true, cancelable: true })); };
  const word = () => t.app.W.find(w => w.id === t.app.V.qs[t.app.V.i].id);
  assert.ok(t.text().includes(word().exth));
  write(word().ex);
  assert.strictEqual(t.app.V.score, 1);
  t.click('[data-act=next]');
  const id = word().id, before = JSON.stringify(t.app.S.words[id]);
  write('Something else entirely');
  assert.strictEqual(t.app.V.score, 1);
  assert.match(t.d.querySelector('.fb').textContent, /ลองเทียบกับประโยคตัวอย่าง/);
  t.click('[data-act=writeOk]');
  assert.strictEqual(t.app.V.score, 2);
  assert.strictEqual(t.app.V.miss.length, 0);
  assert.ok(t.app.S.words[id].box >= 1, 'counted as known; was ' + before);
  assert.strictEqual(t.d.querySelector('[data-act=writeOk]'), null);
  t.click('[data-act=next]');
  t.click('[data-act=skip]');
  assert.strictEqual(t.d.querySelector('[data-act=writeOk]'), null, 'nothing was written');
  assert.deepStrictEqual(t.errors, []);
});

test('word stress: the loud syllable is read off the sounds, heard first and remembered', () => {
  const t = load();
  t.click('[data-act=stressStart]');
  const q = t.app.V.items[0];
  assert.ok(t.said.includes(q.en), 'the word is read out');
  t.click(`[data-act=drillAns][data-i="${q.opts.indexOf(q.ans)}"]`);
  assert.strictEqual(t.app.S.stress[q.id], 1);
  const at = w => Object.keys(load({ saved: { stress: { [w]: 1 } } }).app.S.stress).length;
  assert.strictEqual(at('hotel'), 1);
  assert.strictEqual(at('hour'), 0, 'left out');
  assert.strictEqual(at('cat'), 0, 'one syllable');
  for (const x of t.app.V.items) assert.ok(x.opts.includes(x.ans) && x.opts.length > 1, x.en);
  const all = JSON.parse(JSON.stringify(t.app.V.items.map(x => x.en)));
  assert.strictEqual(new Set(all).size, all.length);
  let later = 0;
  for (let k = 0; k < 5; k++) { t.app.A.stressStart(); later += t.app.V.items.filter(x => x.ans !== 'พยางค์ที่ 1').length; }
  assert.ok(later >= 10, 'many words are loud on a later syllable: ' + later + ' of 50');
  assert.deepStrictEqual(t.errors, []);
});

test('saying a story or a conversation after the voice, one sentence at a time', () => {
  const t = load({ query: '?go=rlist' });
  t.click('[data-act=readOpen][data-r=balcony]');
  t.click('[data-act=shadow]');
  const n = t.app.V.lines.length, xp = t.app.S.xp;
  assert.strictEqual(t.said[t.said.length - 1], t.app.V.lines[0][0]);
  t.click('[data-act=shadowSay][data-slow]');
  assert.strictEqual(t.said[t.said.length - 1], t.app.V.lines[0][0]);
  for (let i = 0; i < n; i++) t.click('[data-act=shadowNext]');
  assert.match(t.text(), /พูดตามครบ/);
  assert.strictEqual(t.app.S.xp, xp + 10);
  t.click('[data-act=shadowBack]');
  assert.strictEqual(t.app.V.view, 'read');
  t.click('#tabs [data-v=home]');
  t.click('[data-act=tab][data-v=dlist]');
  t.click('[data-act=dlgOpen][data-d=cafe]');
  t.click('[data-act=shadow]');
  assert.strictEqual(t.app.V.lines.length, 6);
  assert.match(t.app.V.lines[0][1], /[\u0E00-\u0E7F]/);
  t.w.__back();
  assert.strictEqual(t.app.V.view, 'dlg');
  assert.deepStrictEqual(t.errors, []);
});

test('the number of cards in a lesson can be chosen and is remembered', () => {
  const t = load({ query: '?go=settings' });
  t.app.A.daily();
  assert.strictEqual(t.app.V.list.length, 10);
  t.click('#tabs [data-v=stats]');
  t.click('[data-act=tab][data-v=settings]');
  t.click('[data-act=setCards][data-n="5"]');
  t.app.A.daily();
  assert.strictEqual(t.app.V.list.length, 5);
  t.click('#tabs [data-v=home]');
  assert.strictEqual(load({ saved: { set: 15 } }).app.S.set, 15);
  assert.strictEqual(load({ saved: { set: 700 } }).app.S.set, undefined);
  assert.deepStrictEqual(t.errors, []);
});

test('learned words can be listened to in a row, due ones first', () => {
  const words = {};
  for (const w of ['hello', 'goodbye', 'please', 'sorry', 'welcome']) words[w] = { box: 2, due: 99999, r: 2, x: 0 };
  const few = load({ query: '?go=settings', saved: { words: { hello: words.hello } } });
  few.click('#tabs [data-v=review]');
  assert.strictEqual(few.d.querySelector('[data-act=earPlay]'), null, 'too few words');
  words.please.due = 1;
  const t = load({ saved: { words } });
  t.click('#tabs [data-v=review]');
  t.click('[data-act=earPlay]');
  assert.strictEqual(t.said[0], 'please.');
  assert.strictEqual(t.said.length, 10);
  assert.deepStrictEqual(t.errors, []);
});

test('endings: -ed and -s are practised by sound', () => {
  const t = load({ query: '?go=plist' });
  for (const [w, at] of t.w.eval('ENDS')) {
    const ed = /ed$/.test(w), last = w.replace(ed ? /ed$/ : /e?s$/, '');
    if (at === '/ɪd/') assert.match(last, /[td]$/, w);
    if (['/t/', '/d/', '/ɪd/'].includes(at)) assert.ok(ed, w); else assert.match(w, /s$/, w);
    if (ed && at !== '/ɪd/') assert.doesNotMatch(last, /[td]$/, w);
  }
  t.click('[data-act=endsStart]');
  const q = t.app.V.items[0];
  assert.ok(t.said.includes(q.en));
  t.click(`[data-act=drillAns][data-i="${q.opts.indexOf(q.ans)}"]`);
  assert.strictEqual(t.app.S.ends[q.id], 1);
  assert.deepStrictEqual(t.errors, []);
});

test('a first visit shows no empty numbers, and the word of the day fits the level', () => {
  const t = load();
  assert.strictEqual(t.d.querySelector('.stats'), null);
  const word = t.d.querySelector('.wod .en').textContent, lv = w => t.app.TOPICS.find(x => x.id === t.app.W.find(y => y.en === w).t).lv;
  assert.strictEqual(lv(word), 'A1');
  const b = load({ saved: { lv: 'B1', xp: 20 } });
  assert.ok(b.d.querySelector('.stats'));
  assert.strictEqual(lv(b.d.querySelector('.wod .en').textContent), 'B1');
  assert.deepStrictEqual(t.errors.concat(b.errors), []);
});

test('a grammar lesson done before asks mostly new questions, still out of the same total', () => {
  const t = load({ saved: { xp: 1, days: {}, words: {}, gram: { be: 4 }, updated: 1 } });
  t.click('[data-act=tab][data-v=glist]');
  t.click('[data-act=gramOpen][data-g=be]');
  t.click('[data-act=gramStart]');
  const first = t.w.eval('GRAMMAR').find(g => g.id === 'be').qs.map(q => q[0]), set = t.app.V.set;
  assert.strictEqual(set.length, 4);
  assert.strictEqual(set.filter(q => !first.includes(q[0])).length, 3);
  for (const q of [...set]) {
    t.click([...t.d.querySelectorAll('[data-act=gramAns]')][t.app.V.order.indexOf(q[2])]);
    t.click('#nextBtn');
  }
  assert.match(t.text(), /4\/4/);
});

test('the word list grows a page at a time and goes back to one page after a search', () => {
  const t = load();
  t.click('#tabs [data-v=words]');
  const rows = () => t.d.querySelectorAll('#wlist li').length;
  assert.strictEqual(rows(), 60);
  t.click('[data-act=wordMore]');
  assert.strictEqual(rows(), 120);
  assert.strictEqual(new Set([...t.d.querySelectorAll('#wlist li .w > b')].map(b => b.textContent)).size, 120);
  const inp = t.d.getElementById('wsearch');
  inp.value = 'hungry';
  inp.dispatchEvent(new t.w.Event('input', { bubbles: true }));
  assert.strictEqual(t.d.querySelector('[data-act=wordMore]'), null);
});

test('one missed grammar answer does not hold the plan on the same lesson, a bad score does', () => {
  const plan = gram => {
    const t = load({ saved: { xp: 5, days: {}, words: { hello: { box: 1, due: 99999, r: 1, x: 0 } }, gram, updated: 1 }, now: Date.UTC(2026, 0, 5, 5) });
    const b = t.d.querySelector('.plan [data-act=gramOpen]');
    return b && b.dataset.g;
  };
  const first = plan({});
  assert.ok(first);
  assert.strictEqual(plan({ [first]: 2 }), first);
  assert.notStrictEqual(plan({ [first]: 3 }), first);
});

test('free writing: topic, tips, example, saved once a day for XP, and delete asks first', () => {
  const t = load();
  t.click('[data-act=diaryOpen]');
  const box = () => t.d.getElementById('diaryText');
  t.click('[data-act=diarySave]');
  assert.match(t.text(), /หนึ่งประโยคเต็ม/);
  box().value = 'i like <b>tea</b> very much.';
  box().dispatchEvent(new t.w.Event('input', { bubbles: true }));
  t.click('#tabs [data-v=home]');
  t.click('[data-act=diaryOpen]');
  assert.strictEqual(box().value, 'i like <b>tea</b> very much.', 'unfinished text is kept');
  t.click('[data-act=diarySave]');
  assert.match(t.text(), /ตัวใหญ่/);
  assert.strictEqual(t.d.querySelector('.panel p b'), null, 'typed text is shown as text');
  assert.strictEqual(t.app.S.xp, 20);
  t.click('[data-act=diaryEdit]');
  box().value = 'I like tea very much.';
  t.click('[data-act=diarySave]');
  assert.strictEqual(t.app.S.xp, 20);
  assert.strictEqual(t.app.S.diary.map(x => x.t).join('|'), 'I like tea very much.');
  t.click('[data-act=diaryNext]');
  t.click('[data-act=diaryDel]');
  assert.strictEqual(t.app.S.diary.length, 1);
  t.click('[data-act=diaryDel]');
  assert.strictEqual(t.app.S.diary.length, 0);
  assert.deepStrictEqual(t.errors, []);
});

test('saved writing in a wrong shape is dropped', () => {
  const t = load({ saved: { xp: 1, days: {}, words: {}, diary: [{ d: '2026-01-01', p: 'me', t: 'Hello there.' }, { d: 'x', p: 'me', t: 'a' }, { d: '2026-01-01', p: 'nope', t: 'a' }, 5], updated: 1 } });
  assert.strictEqual(t.app.S.diary.length, 1);
});

test('more sentences with a word: on a turned card and in the word list', () => {
  const t = load();
  t.click('#tabs [data-v=words]');
  const row = t.d.querySelector('#wlist li');
  t.click(row.querySelector('[data-act=exMore]'));
  assert.ok(row.querySelector('.moreex'));
  assert.strictEqual(row.querySelector('[data-act=exMore]'), null);
  t.click('#tabs [data-v=home]');
  t.app.A.daily();
  assert.strictEqual(t.d.querySelector('[data-act=exMore]'), null, 'not before the answer shows');
  t.click('.grades [data-act=flip]');
  t.click('[data-act=exMore]');
  assert.ok(t.d.querySelector('.moreex'));
  assert.deepStrictEqual(t.errors, []);
});

test('ready-to-use sentences: practice, then say after, and back to the same situation', () => {
  const t = load();
  t.click('[data-act=tab][data-v=phrases]');
  t.click('[data-act=phrStart][data-p=hotel]');
  while (!t.app.V.finished) {
    t.click([...t.d.querySelectorAll('[data-act=drillAns]')][t.app.V.items[t.app.V.i].opts.indexOf(t.app.V.items[t.app.V.i].ans)]);
    t.click('#nextBtn');
  }
  assert.strictEqual(Object.keys(t.app.S.phr).length, 8);
  t.click('[data-act=phrStart]');
  assert.strictEqual(t.app.V.items.length, 8, 'another round of the same situation');
  t.click('#tabs [data-v=home]');
  t.click('[data-act=tab][data-v=phrases]');
  assert.match(t.d.querySelector('[data-p=hotel] summary').textContent, /8\/10/);
  t.click('[data-act=phrShadow][data-p=hotel]');
  assert.strictEqual(t.app.V.lines.length, 10);
  t.click('[data-act=shadowBack]');
  assert.ok(t.d.querySelector('.pgrp[data-p=hotel]').open);
  assert.deepStrictEqual(t.errors, []);
});

test('home: four exercises of a group show, the rest open on a tap and stay open', () => {
  const t = load();
  const first = t.d.querySelector('.modes');
  assert.strictEqual(first.querySelectorAll('.mode').length, 4);
  const more = first.nextElementSibling;
  assert.strictEqual(more.tagName, 'DETAILS');
  assert.ok(more.querySelectorAll('.mode').length > 1);
  assert.ok(!more.open);
  const names = [...t.d.querySelectorAll('.mode b')].map(b => b.textContent);
  assert.strictEqual(new Set(names).size, names.length);
});

test('stories: any word can be tapped for its meaning, and nearly all are known', () => {
  const t = load();
  t.click('[data-act=tab][data-v=rlist]');
  t.click('[data-act=readOpen]');
  assert.strictEqual(t.d.querySelector('.tw'), null);
  t.click('[data-act=peekOn]');
  let known = 0, all = 0;
  for (const r of t.w.eval('READINGS')) {
    t.app.V.r = r.id;
    t.app.A.peekOn(); t.app.A.peekOn();
    for (const b of t.d.querySelectorAll('.tw')) {
      t.app.A.peek(b);
      all++;
      if (!/ยังไม่มีคำนี้/.test(t.d.getElementById('peek').textContent)) known++;
    }
  }
  assert.ok(all > 1500, String(all));
  assert.ok(known / all > 0.98, known + ' of ' + all);
  assert.deepStrictEqual(t.errors, []);
});

test('conversations: words can be tapped while reading, not while answering', () => {
  const t = load();
  t.app.A.dlgOpen({ dataset: { d: 'cafe' } });
  t.click('[data-act=peekOn]');
  t.click('.tw');
  assert.match(t.d.getElementById('peek').textContent, /[\u0E00-\u0E7F]/);
  t.click('[data-act=dlgStart]');
  assert.strictEqual(t.d.querySelector('.tw'), null);
  assert.deepStrictEqual(t.errors, []);
});

test('level exam: twenty questions, answers only at the end, a pass earns a badge and is kept', () => {
  for (const lv of ['A1', 'A2', 'B1']) {
    const t = load({ saved: { xp: 10, lv, words: {}, days: {} } });
    t.app.A.examStart({ dataset: { lv } });
    assert.strictEqual(t.app.V.qs.length, 20);
    for (let i = 0; i < 20; i++) {
      const q = t.app.V.qs[t.app.V.i];
      assert.ok(q.opts.includes(q.ans), q.big);
      assert.ok(q.opts.length >= 3 && new Set(q.opts).size === q.opts.length, q.big || q.say);
      assert.strictEqual(t.d.querySelector('.fb'), null);
      t.click(t.d.querySelectorAll('.opt')[i < 2 ? q.opts.findIndex(o => o !== q.ans) : q.opts.indexOf(q.ans)]);
    }
    assert.match(t.text(), /สอบผ่านระดับ/);
    assert.match(t.text(), /18\/20/);
    assert.strictEqual(t.d.querySelectorAll('.exbad li').length, 2);
    for (const q of t.app.V.qs) if (q.go) assert.strictEqual(typeof t.app.A[q.go[0]], 'function');
    assert.strictEqual(t.app.S.exam[lv].s, 18);
    assert.ok(t.app.S.got['ผ่าน ' + lv]);
    assert.strictEqual(t.app.clean(JSON.parse(JSON.stringify(t.app.S))).exam[lv].s, 18);
    assert.deepStrictEqual(t.errors, []);
  }
});

test('reading aloud: play turns into stop, and back when it ends or is stopped', () => {
  const t = load(), root = t.d.documentElement;
  const us = [];
  t.w.speechSynthesis.speak = u => us.push(u);
  t.app.A.readOpen({ dataset: { r: 'trip' } });
  t.d.querySelector('.play').focus();
  t.click('.play');
  assert.ok(root.classList.contains('is-reading') && root.classList.contains('knows-end'));
  assert.ok(t.d.activeElement.classList.contains('stop'));
  t.click('.stop');
  assert.ok(!root.classList.contains('is-reading'));
  assert.ok(t.d.activeElement.classList.contains('play'));
  t.click('.play');
  us[us.length - 1].onend();
  assert.ok(!root.classList.contains('is-reading'));
  assert.deepStrictEqual(t.errors, []);
});

test('a course word tapped in a story can be added to the words to review', () => {
  const t = load();
  t.app.A.readOpen({ dataset: { r: 'morning' } });
  t.click('[data-act=peekOn]');
  t.click([...t.d.querySelectorAll('.tw')].find(b => b.textContent === 'breakfast'));
  t.click('[data-act=peekKeep]');
  assert.strictEqual(t.app.S.words.breakfast.box, 0);
  assert.strictEqual(t.app.S.words.breakfast.due, t.app.today());
  t.click([...t.d.querySelectorAll('.tw')].find(b => b.textContent === 'breakfast'));
  assert.strictEqual(t.d.querySelector('[data-act=peekKeep]'), null);
  assert.match(t.d.getElementById('peek').textContent, /เรียนแล้ว/);
  assert.deepStrictEqual(t.errors, []);
});

test('grammar at a glance: every row has an example, Thai and a lesson to open', () => {
  const t = load();
  const ids = [...t.w.eval('GRAMMAR')].map(g => g.id);
  for (const s of t.w.eval('SHEETS')) for (const [f, when, ex, th, g] of s.rows) {
    assert.ok(f && ids.includes(g), g);
    assert.match(when + s.th, /[\u0E00-\u0E7F]/, f);
    assert.match(ex, /^[A-Z].*[.?]$/, ex);
    assert.match(th, /[\u0E00-\u0E7F]/, ex);
  }
  t.click('[data-act=tab][data-v=glist]');
  t.click('[data-act=tab][data-v=sheets]');
  assert.strictEqual(t.d.querySelectorAll('.sheet').length, t.w.eval('SHEETS').length);
  t.click('.sheet [data-act=gramOpen]');
  assert.strictEqual(t.app.V.view, 'gram');
  assert.deepStrictEqual(t.errors, []);
});

test('a page that cannot be drawn says so and keeps the way home', () => {
  const t = load({ saved: { xp: 70, words: {}, days: {} } });
  t.app.A.readOpen({ dataset: { r: 'no-such-story' } });
  assert.match(t.text(), /หน้านี้เปิดไม่ได้/);
  assert.strictEqual(t.errors.length, 1);
  t.click('#app [data-act=tab][data-v=home]');
  assert.match(t.text(), /หมวดคำศัพท์/);
  assert.strictEqual(t.app.S.xp, 70);
});

test('list pages open at the level with the next lesson, and remember a level opened by hand', () => {
  const t = load({ saved: { xp: 5, lv: 'A2', words: {}, days: {} } });
  t.click('#tabs [data-v=home]');
  t.click('[data-act=tab][data-v=rlist]');
  const open = () => [...t.d.querySelectorAll('.lvl')].map(d => d.open ? 1 : 0).join('');
  assert.strictEqual(open(), '010');
  t.click(t.d.querySelectorAll('.lvl>summary')[2]);
  t.d.querySelectorAll('.lvl')[2].open = true;
  t.click('#tabs [data-v=home]');
  t.click('[data-act=tab][data-v=rlist]');
  assert.strictEqual(open(), '011');
  assert.deepStrictEqual(t.errors, []);
});

test('searching words also finds ready-to-use sentences', () => {
  const t = load();
  t.click('#tabs [data-v=words]');
  const s = t.d.getElementById('wsearch');
  const type = q => { s.value = q; s.dispatchEvent(new t.w.Event('input', { bubbles: true })); };
  assert.strictEqual(t.d.getElementById('wphr').textContent, '');
  type('check-in');
  assert.match(t.d.getElementById('wphr').textContent, /check-in counter/);
  type('(');
  type('เช็กอิน');
  assert.match(t.d.getElementById('wphr').textContent, /เช็กอิน/);
  t.click('[data-act=phrOpen]');
  assert.strictEqual(t.app.V.view, 'phrases');
  assert.ok(t.d.querySelector('.pgrp[open]'));
  assert.deepStrictEqual(t.errors, []);
});

test('listening to learned words reads the Thai meaning when the phone has a Thai voice', () => {
  const words = {};
  for (const k of ['water', 'rice', 'house', 'dog', 'cat', 'book']) words[k] = { box: 2, due: 99999, r: 1, x: 0 };
  const t = load({ saved: { xp: 5, days: {}, words, updated: 1 } });
  const us = [];
  t.w.speechSynthesis.speak = u => us.push(u);
  t.w.speechSynthesis.getVoices = () => [{ lang: 'en-US', name: 'E', voiceURI: 'e' }, { lang: 'th-TH', name: 'T', voiceURI: 't' }];
  t.click('#tabs [data-v=review]');
  assert.match(t.text(), /ความหมายไทย/);
  t.click('[data-act=earPlay]');
  const th = us.filter(u => u.lang === 'th-TH');
  assert.ok(th.length >= 5 && th.length === us.length / 3, us.length + ' ' + th.length);
  for (const u of th) assert.match(u.text, /[\u0E00-\u0E7F]/);
  assert.deepStrictEqual(t.errors, []);
});

test('fill-in questions: nearly every word has one, also when the sentence uses another form', () => {
  const t = load();
  const D = t.app.W.filter(w => w.ex);
  let none = 0;
  for (const w of D) {
    const g = t.app.gapOf(w);
    if (!g) { none++; continue; }
    assert.strictEqual(g[0] + g[2] + g[1], w.ex);
  }
  assert.ok(none < D.length / 50, none + ' without');
  assert.strictEqual(t.app.gapOf(t.app.W.find(w => w.en === 'foot'))[2], 'feet');
});

test('missed questions are kept until answered right', () => {
  const t = load({ saved: { xp: 5, days: {}, words: {}, slip: { 'nope|x': 1, 'combo|gone': 1 } } });
  assert.strictEqual(Object.keys(t.app.S.slip).join(), 'combo|gone');
  t.app.A.mixupStart();
  const miss = t.app.V.items[0];
  t.click(`[data-act=drillAns][data-i="${miss.opts.findIndex(o => o !== miss.ans)}"]`);
  t.app.A.gramOpen({ dataset: { g: 'be' } });
  t.click('[data-act=gramStart]');
  const q = t.app.V.set ? t.app.V.set[0] : t.w.eval('GRAMMAR').find(g => g.id === 'be').qs[0];
  t.click(`[data-act=gramAns][data-i="${t.app.V.order.findIndex(o => o !== q[2])}"]`);
  t.click('#tabs [data-v=review]');
  assert.match(t.text(), /แก้ข้อที่เคยตอบผิด.*มี 2 ข้อ/);
  t.click('[data-act=slipStart]');
  assert.strictEqual(t.app.V.items.length, 2);
  for (let i = 0; i < 2; i++) {
    const x = t.app.V.items[i];
    t.click(`[data-act=drillAns][data-i="${x.opts.indexOf(x.ans)}"]`);
    t.click('#nextBtn');
  }
  assert.match(t.text(), /แก้ครบทุกข้อแล้ว/);
  assert.strictEqual(t.app.S.mixup[miss.id], 1);
  assert.strictEqual(t.app.S.gq, undefined);
  assert.deepStrictEqual(t.errors, []);
});

test('ready-to-use sentences: everyday and service-job groups are one tap apart', () => {
  const t = load({ query: '?go=phrases' });
  const all = [...t.w.eval('PHRASES')], n = () => t.d.querySelectorAll('.pgrp').length;
  assert.strictEqual(n(), all.filter(g => !g.job).length);
  t.click('[data-act=phrTab][data-job="1"]');
  assert.strictEqual(n(), all.filter(g => g.job).length);
  t.app.A.phrOpen({ dataset: { p: 'jhotel' } });
  assert.strictEqual(t.d.querySelector('.pgrp[open]').dataset.p, 'jhotel');
  assert.deepStrictEqual(t.errors, []);
});

test('the learner can record a sentence and hear it back; the microphone is let go of', async () => {
  const t = load({ query: '?go=rlist' });
  t.app.A.readOpen({ dataset: { r: 'balcony' } });
  t.app.A.shadow();
  assert.strictEqual(t.d.querySelector('[data-act=ownStart]'), null, 'no button where recording is not possible');
  let stopped = 0, played = 0, deny = false;
  Object.defineProperty(t.w.navigator, 'mediaDevices', { value: { getUserMedia: async () => { if (deny) throw new Error('denied'); return { getTracks: () => [{ stop() { stopped++; } }] }; } } });
  t.w.MediaRecorder = class { constructor() { this.state = 'inactive'; this.mimeType = 'audio/webm'; } start() { this.state = 'recording'; } stop() { this.state = 'inactive'; this.ondataavailable({ data: new t.w.Blob(['x']) }); this.onstop(); } };
  t.w.URL.createObjectURL = () => 'blob:x'; t.w.URL.revokeObjectURL = () => {};
  t.w.Audio = class { play() { played++; return Promise.resolve(); } };
  t.app.A.shadowAgain();
  await t.app.A.ownStart();
  t.click('[data-act=ownStop]');
  assert.ok(stopped >= 1);
  assert.strictEqual(played, 1);
  t.click('[data-act=ownPlay]');
  assert.strictEqual(played, 2);
  t.click('[data-act=shadowNext]');
  assert.ok(t.d.querySelector('[data-act=ownStart]'));
  assert.strictEqual(t.d.querySelector('[data-act=ownPlay]'), null);
  await t.app.A.ownStart();
  const before = stopped;
  t.click('#tabs [data-v=home]');
  assert.ok(stopped > before, 'leaving stops the microphone');
  deny = true;
  t.app.A.readOpen({ dataset: { r: 'balcony' } });
  t.app.A.shadow();
  await t.app.A.ownStart();
  assert.match(t.text(), /ใช้ไมค์ไม่ได้/);
  assert.deepStrictEqual(t.errors, []);
});

test('picture questions: every picture belongs to a course word, and no wrong choice could also fit', () => {
  const t = load();
  const { PICS, LIKE } = t.app.pics;
  assert.ok(Object.keys(PICS).length > 150);
  assert.strictEqual(new Set(Object.values(PICS)).size, Object.keys(PICS).length, 'a picture is used twice');
  for (const en of Object.keys(PICS)) assert.ok(t.app.W.some(w => w.en === en), en);
  t.click('[data-act=quizType][data-q=pic]');
  for (let i = 0; i < 10; i++) {
    const pic = t.d.querySelector('.picq').textContent, en = Object.keys(PICS).find(k => PICS[k] === pic);
    const opts = [...t.d.querySelectorAll('.opt')], words = opts.map(o => o.textContent.slice(1));
    assert.strictEqual(opts.length, 4);
    assert.ok(words.includes(en), en);
    for (const l of LIKE.filter(l => l.includes(en))) assert.strictEqual(words.filter(x => l.includes(x)).length, 1, en + ': ' + words);
    t.click(opts[words.indexOf(en)]);
    assert.ok(t.d.querySelector('.fb.ok'));
    t.click('#nextBtn');
  }
  assert.match(t.text(), /10\/10/);
  assert.deepStrictEqual(t.errors, []);
});

test('letters: tap to hear one, then write down what is spelled out', () => {
  const t = load();
  const L = t.w.eval('LETTERS');
  assert.strictEqual(L.ABC.length, 26);
  for (let k = 0; k < 200; k++) for (const it of L.round()) {
    if (it.opts) { assert.strictEqual(new Set(it.opts).size, 4); assert.ok(it.opts.includes(it.ans)); }
    if (it.k === 'name') assert.strictEqual(it.say.replace(/, /g, ''), it.ans.toUpperCase());
    if (it.email) assert.match(it.ans, /^[a-z]+[._]?[a-z0-9]+@example\.com$/);
  }
  t.click('[data-act=tab][data-v=abc]');
  assert.strictEqual(t.d.querySelectorAll('.abc > *').length, 26);
  t.click('.abc [data-act=say]');
  assert.strictEqual(t.said[t.said.length - 1], 'A.');
  t.click('[data-act=abcStart]');
  while (!t.app.V.finished) {
    const it = t.app.V.items[t.app.V.i];
    assert.strictEqual(t.said[t.said.length - 1], it.say);
    if (it.opts) t.click(t.d.querySelectorAll('[data-act=numsAns]')[it.opts.indexOf(it.ans)]);
    else {
      t.d.getElementById('spell').value = ' ' + it.ans.toUpperCase();
      t.d.querySelector('form').dispatchEvent(new t.w.Event('submit', { bubbles: true, cancelable: true }));
    }
    assert.ok(t.d.querySelector('.fb.ok'), it.say);
    t.click('[data-act=numsNext]');
  }
  assert.match(t.text(), /ฟังการสะกดถูก/);
  assert.match(t.text(), /10\/10/);
  assert.deepStrictEqual(t.errors, []);
});

test('sentence patterns: open one, build its five sentences, keep the best score, go on to the next', () => {
  const t = load();
  const P = t.w.eval('PATTERNS');
  t.click('[data-act=tab][data-v=pats]');
  assert.strictEqual(t.d.querySelectorAll('[data-act=patOpen]').length, P.length);
  t.click(`[data-act=patOpen][data-p=${P[0].id}]`);
  assert.strictEqual(t.d.querySelectorAll('.wlist li').length, 5);
  t.click('[data-act=patSent]');
  while (!t.app.V.finished) {
    const r = t.app.V.rounds[t.app.V.i];
    for (const w of r.tok) t.click(t.d.querySelectorAll('[data-act=pickTile]')[r.bank.findIndex(x => x.t === w)]);
    t.click('[data-act=sentCheck]');
    assert.ok(t.d.querySelector('.fb.ok'), r.ex);
    t.click('#nextBtn');
  }
  assert.strictEqual(t.app.S.pat[P[0].id], 5);
  assert.strictEqual(t.app.clean(JSON.parse(JSON.stringify(t.app.S))).pat[P[0].id], 5);
  t.click('.done [data-act=patOpen]');
  assert.strictEqual(t.app.V.p, P[1].id);
  for (const p of P) {
    assert.match(p.th + p.note, /[\u0E00-\u0E7F]/);
    for (const [en, th] of p.lines) { assert.match(en, /^[A-Z].*[.?!]$/); assert.match(th, /[\u0E00-\u0E7F]/); }
  }
  assert.deepStrictEqual(t.errors, []);
});

test('opposites: one right choice from another subject, remembered, and shown on the card', () => {
  const t = load();
  const L = t.w.eval('OPPOSITES');
  for (const [a, b] of L) for (const x of [a, b]) assert.ok(t.app.W.some(w => w.en === x), x);
  assert.strictEqual(new Set(L.map(x => x[0] + x[1])).size, L.length);
  const subject = Object.fromEntries(L.flatMap(([a, b, f]) => [[a, f], [b, f]]));
  t.click('[data-act=oppStart]');
  for (let i = 0; i < 10; i++) {
    const q = t.app.V.items[i];
    assert.strictEqual(new Set(q.opts).size, 4);
    assert.ok(L.some(([a, b]) => a === q.en && b === q.ans || b === q.en && a === q.ans), q.id);
    assert.strictEqual(q.opts.filter(o => L.some(([a, b]) => a === q.en && b === o || b === q.en && a === o)).length, 1, q.id + ': ' + q.opts);
    assert.ok(subject[q.ans]);
    t.click(`[data-act=drillAns][data-i="${q.opts.indexOf(q.ans)}"]`);
    assert.strictEqual(t.app.S.opp[q.id], 1);
    t.click('#nextBtn');
  }
  assert.match(t.text(), /10\/10/);
  assert.strictEqual(Object.keys(load({ saved: { opp: { 'hot>cold': 1, nope: 1 } } }).app.S.opp).join(), 'hot>cold');
  assert.deepStrictEqual(t.errors, []);
});

test('every example sentence really uses its word, and no two words share one', () => {
  const t = load(), seen = {};
  const apart = ['try on', 'look for', 'pick up', 'run out of', 'grow up', 'call back', 'break down']; // split up or irregular in their sentence
  for (const w of t.app.W) {
    if (!apart.includes(w.en)) assert.ok(t.app.gapOf(w), w.en + ': ' + w.ex);
    assert.ok(!seen[w.ex], w.en + ' and ' + seen[w.ex] + ': ' + w.ex);
    seen[w.ex] = w.en;
  }
});

test('searching also finds the lesson that explains it', () => {
  const t = load();
  t.click('#tabs [data-v=words]');
  const s = t.d.getElementById('wsearch'), box = () => t.d.getElementById('wles').textContent;
  const type = q => { s.value = q; s.dispatchEvent(new t.w.Event('input', { bubbles: true })); };
  assert.strictEqual(box(), '');
  type('passive');
  assert.match(box(), /Passive voice/);
  type('(');
  type('ที่สุด');
  assert.match(box(), /Superlatives/);
  type('used to');
  assert.match(box(), /Used to/);
  t.click('#wles [data-act=gramOpen]');
  assert.strictEqual(t.app.V.view, 'gram');
  assert.deepStrictEqual(t.errors, []);
});

test('a star keeps a sentence, survives a reload, and the kept ones can be practised', () => {
  const t = load();
  t.click('[data-act=tab][data-v=phrases]');
  const b = () => t.d.querySelector('[data-act=fav]'), en = b().dataset.t;
  assert.strictEqual(b().getAttribute('aria-pressed'), 'false');
  t.click(b());
  assert.strictEqual(b().getAttribute('aria-pressed'), 'true');
  assert.deepStrictEqual([...t.app.S.fav], [en]);
  const u = load({ saved: { fav: [en, 'not a sentence of the app', 5, en] } });
  assert.deepStrictEqual([...u.app.S.fav], [en]);
  u.click('[data-act=tab][data-v=favs]');
  assert.ok(u.text().includes(en));
  u.click('[data-act=favSent]');
  assert.strictEqual(u.app.V.rounds[0].ex, en);
  u.click('#tabs [data-v=home]');
  u.click('[data-act=tab][data-v=favs]');
  u.click('[data-act=fav]');
  assert.deepStrictEqual([...u.app.S.fav], []);
  assert.deepStrictEqual(t.errors.concat(u.errors), []);
});

test('progress that cannot be read is set aside, and taken back once it can be', () => {
  const t = load({ saved: '{"xp":500,' });
  assert.strictEqual(t.app.S.xp, 0);
  assert.strictEqual(t.w.localStorage.getItem('eng-app-v1-unread'), '{"xp":500,');
  const u = load({ saved: { xp: 20 }, unread: JSON.stringify({ xp: 500, words: { hello: { box: 2, due: 1, r: 2, x: 0 } } }) });
  assert.strictEqual(u.app.S.xp, 500);
  assert.strictEqual(u.app.S.words.hello.box, 2);
  assert.strictEqual(u.w.localStorage.getItem('eng-app-v1-unread'), null);
  const v = load({ saved: { xp: 900 }, unread: JSON.stringify({ xp: 500 }) });
  assert.strictEqual(v.app.S.xp, 900);
});

// Progress of someone who has used nearly everything, with every kind of record the app keeps.
const DAY = 864e5, NOON = Date.UTC(2026, 11, 24, 12);
const stored = t => JSON.parse(t.w.localStorage.getItem('eng-app-v1'));
const setAside = t => t.w.localStorage.getItem('eng-app-v1-unread');
const everything = () => ({
  xp: 500, goal: 100, rate: 0.7, days: { '2026-12-23': 300, '2026-12-24': 200 }, updated: NOON,
  words: { hello: { box: 4, due: 20820, r: 6, x: 1 }, goodbye: { box: 1, due: 20812, r: 1, x: 2 }, 'my:stapler': { box: 2, due: 20813, r: 2, x: 0 } },
  gram: { be: 3 }, dlg: { cafe: 3 }, read: { trip: 2 }, mine: [{ en: 'stapler', th: 'ที่เย็บกระดาษ', ex: '' }],
  mist: {}, verb: { go: 1 }, vsent: {}, combo: {}, mixup: {}, fam: {}, stress: {}, ends: {}, opp: {}, turn: {}, mailq: {}, phr: {},
  plan: { k: '2026-12-24', w: 1 }, fav: ['Hello, my name is Ken.'], pat: {}, hear: { cafe: 1 }, diary: [], got: { 'เริ่มต้นแล้ว': 1 },
  slip: {}, bak: 20810, set: 5, quiet: false, lv: 'A2', theme: 'dark', big: 1, exam: { A1: { s: 17, d: 20811 } },
});

test('every kind of record is still there when the app is opened again', () => {
  const t = load({ saved: everything(), now: NOON });
  assert.strictEqual(setAside(t), null);
  const S = JSON.parse(JSON.stringify(t.app.S)), was = everything();
  for (const k of ['xp', 'goal', 'rate', 'days', 'words', 'exam', 'mine', 'lv', 'set', 'theme', 'fav', 'hear', 'read']) assert.deepStrictEqual(S[k], was[k], k);
  assert.deepStrictEqual(t.errors, []);
});

test('finishing a level exam and opening the app again keeps everything', () => {
  const before = everything(); delete before.exam;
  const t = load({ saved: before, now: NOON });
  t.app.A.examStart({ dataset: { lv: 'A1' } });
  for (let i = 0; i < 20; i++) t.click('.opt');
  assert.strictEqual(t.app.V.finished, true);
  const u = load({ saved: stored(t), now: NOON + 6e4 });
  assert.ok(u.app.S.xp >= 500);
  assert.strictEqual(u.app.S.xp, t.app.S.xp);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(u.app.S)), stored(t));
  assert.strictEqual(setAside(u), null);
  assert.deepStrictEqual(t.errors.concat(u.errors), []);
});

test('progress without an exam is read as before', () => {
  const was = everything(); delete was.exam;
  const t = load({ saved: was, now: NOON });
  assert.deepStrictEqual(JSON.parse(JSON.stringify(t.app.S.words)), was.words);
  assert.strictEqual(t.app.S.xp, 500);
  assert.ok(!('exam' in t.app.S));
  assert.strictEqual(setAside(t), null);
});

test('progress that showed 0 after an exam comes back, saved at once', () => {
  const old = everything(), raw = JSON.stringify(old), zero = { xp: 0, goal: 50, rate: 0.9, days: {}, words: {}, gram: {}, dlg: {}, read: {}, updated: NOON + 1e6 };
  for (const saved of [raw, zero, undefined]) { // opened only, opened and changed nothing, saved copy gone
    const t = load({ saved, unread: raw, now: NOON + 2 * DAY });
    assert.strictEqual(t.app.S.xp, 500);
    assert.strictEqual(t.app.S.goal, 100);
    assert.deepStrictEqual(JSON.parse(JSON.stringify(t.app.S.words)), old.words);
    assert.strictEqual(t.app.S.exam.A1.s, 17);
    // Closing without a single tap must not lose it.
    assert.strictEqual(stored(t).xp, 500);
    assert.strictEqual(setAside(t), null);
  }
});

test('what was learned since the progress showed 0 is added to the old progress, once', () => {
  const old = everything(), since = {
    xp: 60, goal: 50, rate: 0.9, updated: NOON + DAY, lv: 'B1', days: { '2026-12-24': 20, '2026-12-25': 40 },
    words: { hello: { box: 1, due: 20813, r: 1, x: 1 }, please: { box: 1, due: 20813, r: 1, x: 0 } },
    gram: { be: 1 }, dlg: {}, read: { trip: 3 }, mine: [{ en: 'glue', th: 'กาว', ex: '' }], fav: ['Goodbye, see you tomorrow.'], got: { 'เริ่มต้นแล้ว': 1 },
  };
  const t = load({ saved: since, unread: JSON.stringify(old), now: NOON + DAY });
  const S = JSON.parse(JSON.stringify(t.app.S));
  assert.strictEqual(S.xp, 560);
  assert.deepStrictEqual(S.days, { '2026-12-23': 300, '2026-12-24': 220, '2026-12-25': 40 });
  assert.deepStrictEqual(S.words.hello, { box: 4, due: 20820, r: 7, x: 2 });
  assert.deepStrictEqual(Object.keys(S.words).sort(), ['goodbye', 'hello', 'my:stapler', 'please']);
  assert.strictEqual(S.gram.be, 3);
  assert.strictEqual(S.read.trip, 3);
  assert.deepStrictEqual(S.mine.map(m => m.en), ['glue', 'stapler']);
  assert.strictEqual(S.fav.length, 2);
  assert.strictEqual(S.lv, 'B1');
  assert.strictEqual(S.goal, 100);
  const u = load({ saved: stored(t), now: NOON + DAY });
  assert.strictEqual(u.app.S.xp, 560);
  assert.deepStrictEqual(t.errors.concat(u.errors), []);
});

test('progress that already holds the old one is never counted twice', () => {
  const old = everything();
  // The same progress, then more learned on top of it.
  const more = { ...everything(), xp: 530, days: { ...old.days, '2026-12-25': 30 }, updated: NOON + DAY };
  assert.strictEqual(load({ saved: more, unread: JSON.stringify(old), now: NOON + DAY }).app.S.xp, 530);
  // An older backup was put back, then more learned: the two overlap, so the higher of each counts.
  const backup = { ...everything(), xp: 340, days: { '2026-12-23': 300, '2026-12-25': 40 }, updated: NOON + DAY };
  delete backup.exam;
  const S = load({ saved: backup, unread: JSON.stringify(old), now: NOON + DAY }).app.S;
  assert.strictEqual(S.xp, 540);
  assert.strictEqual(S.exam.A1.s, 17);
  assert.strictEqual(S.days['2026-12-25'], 40);
});

test('words that sound the same are never both offered when listening', () => {
  const t = load();
  for (let k = 0; k < 40; k++) {
    t.app.A.quizType({ dataset: { q: 'listen' } });
    for (const q of t.app.V.qs) {
      const like = t.app.twins(q.id);
      assert.ok(!q.opts.some(o => like.includes(o)), q.id + ': ' + q.opts);
    }
  }
  assert.ok(t.app.twins('two').includes('to'));
  assert.ok(t.app.twins('eye').includes('I'));
  assert.deepStrictEqual([...t.app.twins('hello')], []);
});

test('quiet mode: nothing is read aloud and no question needs listening, until sound is turned on again', () => {
  const t = load({ saved: { xp: 10, words: { hello: { box: 1, due: 99999, r: 1, x: 0 } } } });
  t.click('#tabs [data-v=stats]');
  t.click('[data-act=tab][data-v=settings]');
  t.click('[data-act=quiet][data-s="1"]');
  assert.strictEqual(t.app.S.quiet, true);
  assert.ok(!t.d.documentElement.classList.contains('can-speak'));
  t.click('#tabs [data-v=home]');
  assert.ok(!t.d.querySelector('[data-act=quizType][data-q=listen]'));
  const before = t.said.length;
  for (let k = 0; k < 10; k++) { t.app.A.quizAll(); assert.ok(t.app.V.qs.every(q => q.ty !== 'listen')); }
  t.app.A.quizType({ dataset: { q: 'en2th' } });
  t.click('.opt');
  assert.strictEqual(t.said.length, before);
  const u = load({ saved: JSON.parse(JSON.stringify(t.app.S)) });
  assert.ok(!u.d.documentElement.classList.contains('can-speak'));
  u.click('.quietbar button');
  assert.ok(u.d.documentElement.classList.contains('can-speak'));
  assert.ok(u.d.querySelector('[data-act=quizType][data-q=listen]'));
  assert.deepStrictEqual(t.errors.concat(u.errors), []);
});

test('turning a sentence into its negative or question: three different choices, one right, remembered', () => {
  const t = load();
  const L = t.w.eval('TURNS');
  assert.strictEqual(new Set([...L].map(x => x[0])).size, L.length);
  for (const [id, said, th, o, why] of L) {
    assert.strictEqual(new Set(o).size, 3, id);
    for (const s of [said, ...o]) assert.match(s, id[0] === 'q' && s !== said ? /^[A-Z][^.]*\?$/ : /^[A-Z][^?]*\.$/, s);
    assert.match(th + why, /[\u0E00-\u0E7F]/);
  }
  t.click('[data-act=turnStart]');
  const q = t.app.V.items[0];
  t.click(`[data-act=drillAns][data-i="${q.opts.indexOf(q.ans)}"]`);
  assert.strictEqual(t.app.S.turn[q.id], 1);
  assert.deepStrictEqual(t.errors, []);
});

test('emails to copy: every one has Thai, copies whole, and its phrases can be practised', async () => {
  const t = load();
  const M = t.w.eval('MAILS'), Q = t.w.eval('MAILQ');
  for (const m of M) for (const [en, th] of m.lines) { assert.match(en, /^[A-Z].*[.?!,]$/, en); assert.match(th, /[\u0E00-\u0E7F]/, en); }
  for (const [id, s, o, th, why] of Q) { assert.strictEqual(s.split('___').length, 2, id); assert.strictEqual(new Set(o).size, 3, id); assert.match(th + why, /[\u0E00-\u0E7F]/); }
  let copied = '';
  Object.defineProperty(t.w.navigator, 'clipboard', { value: { writeText: async x => { copied = x; } }, configurable: true });
  t.click('[data-act=tab][data-v=mails]');
  assert.strictEqual(t.d.querySelectorAll('.pgrp').length, M.length);
  t.click('[data-act=mailCopy]');
  await new Promise(r => setTimeout(r, 20));
  assert.ok(copied.startsWith('Subject: ' + M[0].sub) && copied.includes(M[0].lines[1][0]));
  t.click('[data-act=mailStart]');
  const q = t.app.V.items[0];
  t.click(`[data-act=drillAns][data-i="${q.opts.indexOf(q.ans)}"]`);
  assert.strictEqual(t.app.S.mailq[q.id], 1);
  assert.deepStrictEqual(t.errors, []);
});
