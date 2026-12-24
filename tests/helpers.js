// Loads web/index.html in jsdom with its own scripts inlined, so tests run the real app.
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const WEB = path.join(__dirname, '..', 'web');

function load({ saved, speech, query = '', now, unread } = {}) {
  let html = fs.readFileSync(path.join(WEB, 'index.html'), 'utf8');
  html = html.replace(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g, (m, f) =>
    '<script>' + fs.readFileSync(path.join(WEB, f), 'utf8') + '</script>');
  const errors = [];
  const said = [];
  const dom = new JSDOM(html, {
    url: 'https://example.org/english-daily-app/' + query,
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      w.scrollTo = () => {};
      if (now) { const D = w.Date; w.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return now; } }; }
      w.addEventListener('error', e => errors.push(e.message));
      w.__onTrouble = e => errors.push(e.message); // a page that failed to draw
      w.speechSynthesis = { cancel() {}, speak(u) { said.push(u.text); }, getVoices() { return []; } };
      w.SpeechSynthesisUtterance = function (t) { this.text = t; };
      if (speech) {
        // A pretend speech recogniser that "hears" whatever the test sets in w.__heard.
        w.webkitSpeechRecognition = function () {
          this.start = () => setTimeout(() => {
            const alts = [].concat(w.__heard || []).map(t => ({ transcript: t }));
            this.onresult && this.onresult({ results: [alts] });
            this.onend && this.onend();
          }, 0);
          this.abort = () => {};
        };
      }
      if (unread) w.localStorage.setItem('eng-app-v1-unread', unread);
      if (saved !== undefined) w.localStorage.setItem('eng-app-v1', typeof saved === 'string' ? saved : JSON.stringify(saved));
    },
  });
  const w = dom.window, d = w.document;
  const click = sel => {
    const el = typeof sel === 'string' ? d.querySelector(sel) : sel;
    if (!el) throw new Error('not found: ' + sel);
    el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  };
  const text = () => d.getElementById('app').textContent.replace(/\s+/g, ' ');
  return { w, d, click, text, errors, said, app: w.__app, WEB };
}
module.exports = { load, WEB };
