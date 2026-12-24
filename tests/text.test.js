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
