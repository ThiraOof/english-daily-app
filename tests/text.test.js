// Checks how answers are compared. Runs in plain Node: no page, no packages.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'web', f), 'utf8');
const T = new Function(read('numbers.js') + read('text.js') + ';return TEXT')();

test('short forms, numbers, accents and British spelling count as the same', () => {
  const same = [["I'm fine", 'I am fine'], ['Im fine', 'I am fine'], ["Let's go", 'let us go'], ["He can't swim", 'He cannot swim'], ["She doesn\u2019t know", 'she does not know'],
    ['2 tickets', 'two tickets'], ['the cafe', 'the caf\u00e9'], ['My favourite colour', 'my favorite color'], ['OK mum', 'okay mom'], ['ten-year-old', 'ten year old'], ["What's that?", 'what is that'], ['5 kilometres', 'five kilometers']];
  for (const [a, b] of same) assert.strictEqual(T.norm(a), T.norm(b), a);
  for (const [a, b] of [['I can go', "I can't go"], ['ship', 'sheep'], ['13', '30']]) assert.notStrictEqual(T.norm(a), T.norm(b));
});

test('a sentence is scored word by word and missing words are marked', () => {
  assert.strictEqual(T.tokScore('We are not in a hurry', "We aren't in a hurry."), 1);
  assert.strictEqual(T.tokScore('', 'Hello there.'), 0);
  assert.ok(T.tokScore('I like tea very much too', 'I like tea.') < 0.8, 'extra words cost too');
  assert.strictEqual(T.missedWords('I like coffee', 'I like iced coffee.'), 'I like <mark class="miss">iced</mark> coffee.');
  assert.strictEqual(T.missedWords('', '<b>'), '<mark class="miss">&lt;b&gt;</mark>', 'made safe to show');
});

test('spelling distance and syllables', () => {
  assert.strictEqual(T.editDist('recieve', 'receive'), 2);
  assert.strictEqual(T.editDist('', 'abc'), 3);
  for (const [s, n] of [['ho\u028a\u02c8tel', 2], ['\u02c8to\u028atl', 2], ['k\u0259n\u02c8vi\u02d0ni\u0259nt', 4], ['\u02ccju\u02d0n\u026a\u02c8v\u025cr\u02d0s\u0259ti', 5]]) assert.strictEqual(T.syllables(s), n, s);
});

test('writing tips catch clear slips and stay quiet about good sentences', () => {
  const bad = [['i like tea.', /ตัวใหญ่/], ['She like tea.', /เติม s/], ['I am agree with you.', /I am/], ['I have a apple.', /an apple/], ['I have two cat.', /two days/], ['Yesterday I go to school.', /ช่อง 2/], ['I like the the dog.', /คำซ้ำ/], ['I like tea', /จบประโยค/], ['I very like it.', /very much/], ['I ชอบ tea.', /คำไทย/]];
  for (const [t, want] of bad) assert.match(T.writeTips(t).join('|'), want, t);
  const D = new Function(read('diary.js') + read('words.js') + read('dialogues.js') + read('readings.js') + ';return {DIARY,RAW,DIALOGUES,READINGS}')();
  const good = D.DIARY.map(p => p.ex).concat(D.RAW.map(r => r[4]), D.DIALOGUES.flatMap(d => d.lines.map(l => l[1])), D.READINGS.map(r => r.lines.map(l => l[0]).join(' ')));
  for (const t of good) assert.deepStrictEqual(T.writeTips(t), [], t);
  assert.ok(D.DIARY.length >= 20);
  for (const l of ['A1', 'A2', 'B1']) assert.ok(D.DIARY.filter(p => p.lv === l).length >= 5, l);
});

test('a word is found in its other forms, not inside longer words', () => {
  const yes = [['walk', 'v.', 'She walked home.'], ['study', 'v.', 'He studies hard.'], ['stop', 'v.', 'They stopped.'], ['make', 'v.', 'I am making tea.'], ['box', 'n.', 'Two boxes.'], ['baby', 'n.', 'The babies sleep.'], ['wake up', 'v.', 'He wakes up late.'], ['happy', 'adj.', 'I am happy.']];
  for (const [w, pos, s] of yes) assert.match(s, T.wordRx(w, pos), w);
  assert.match('I went home.', T.wordRx('go', 'v.', ['went', 'gone']));
  for (const [w, pos, s] of [['art', 'n.', 'We start at nine.'], ['happy', 'adj.', 'I am unhappy.'], ['can', 'v.', "I can't go."]]) assert.doesNotMatch(s, T.wordRx(w, pos), w);
});

test('longer verbs double their last letter only where English does', () => {
  const has = (w, f) => T.wordForms(w, 'v.').includes(f);
  for (const [w, f] of [['admit', 'admitted'], ['prefer', 'preferring'], ['begin', 'beginning'], ['die', 'dying'], ['tie', 'tied'], ['offer', 'offered'], ['visit', 'visiting']]) assert.ok(has(w, f), f);
  for (const [w, f] of [['offer', 'offerred'], ['visit', 'visitting'], ['die', 'diing']]) assert.ok(!has(w, f), f);
});
