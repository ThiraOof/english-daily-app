{
const {esc,norm,tokScore,missedWords,editDist,syllables,SAME,writeTips,wordRx,wordForms}=TEXT;
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
// [topic, english, part of speech, thai, example, example in thai]

// Words follow the order of the topics on the home page, so new words come easy to hard.
// The sounds of a word, for people who read them. Screen readers skip it; the speaker button says the word.
/* Word stress, read off the sounds: [word, syllables, the stressed one]. Words such as "hour" are left out, because people count them differently. */
const STRESS=RAW.map(r=>r[1]).filter(w=>/^[A-Za-z]+$/.test(w)&&(IPA[w]||'').includes('ˈ')&&!/a[ɪʊ]ər/.test(IPA[w])).map(w=>[w,syllables(IPA[w]),syllables(IPA[w].split('ˈ')[0])+1]).filter(x=>x[1]>1);
// Words that sound just like this one: "two" and "to". Never offered against each other when listening, and either counts when speaking.
let sounds=null;
function twins(en){
 if(!sounds){sounds={};for(const k of Object.keys(IPA)){const s=IPA[k].replace(/[ˈˌ. ]/g,'');(sounds[s]=sounds[s]||[]).push(k)}}
 const s=(IPA[en]||'').replace(/[ˈˌ. ]/g,'');return[...new Set((sounds[s]||[]).concat(SAME[en]||[]))].filter(x=>x!==en);
}
const ipa=w=>IPA[w.id]?`<span class="ipa" aria-hidden="true">/${esc(IPA[w.id])}/</span>`:'';
const topicPos=Object.fromEntries(TOPICS.map((t,i)=>[t.id,i]));
const W=RAW.map(([t,en,pos,th,ex,exth])=>({id:en,t,en,pos,th,ex,exth})).sort((a,b)=>topicPos[a.t]-topicPos[b.t]);
const byId=Object.fromEntries(W.map(w=>[w.id,w]));
const OPPS=OPPOSITES.flatMap(([a,b,f])=>[[a+'>'+b,a,b,f],[b+'>'+a,b,a,f]]).filter(x=>byId[x[1]]&&byId[x[2]]);
const CORE=W.slice(); // the app's own words, without the ones a learner adds
/* Words the learner adds. They live in S.mine and join W as topic "mine", so every exercise can use them. */
const MINE={id:'mine',lv:'',en:'My words',th:'คำของฉัน'};
const topicOf=id=>id==='mine'?MINE:TOPICS.find(t=>t.id===id);
const mineId=en=>'my:'+en.toLowerCase();
const cleanMine=a=>Array.isArray(a)?a.filter(m=>m&&typeof m.en==='string'&&typeof m.th==='string'&&m.en.trim()&&m.th.trim()).slice(0,1000).map(m=>({en:m.en.trim().slice(0,60),th:m.th.trim().slice(0,120),ex:typeof m.ex==='string'?m.ex.trim().slice(0,200):''})):[];
function syncMine(){
 for(let i=W.length-1;i>=0;i--)if(W[i].t==='mine')W.splice(i,1);
 for(const m of S.mine||[]){const w={id:mineId(m.en),t:'mine',en:m.en,pos:'คำของฉัน',th:m.th,ex:m.ex,exth:''};if(!W.some(x=>x.id===w.id)){W.push(w);byId[w.id]=w}}
}
// One word per line: English, then Thai, then an example after | if there is one.
// "stapler = ที่เย็บกระดาษ", "stapler ที่เย็บกระดาษ" and "stapler, ที่เย็บกระดาษ | I need a stapler." all work.
function parseMine(text){
 const add=[],bad=[],dup=[];
 for(const raw of text.split(/\n/)){
  const line=raw.trim();if(!line)continue;
  const[main,...ex]=line.split('|'),m=/^([^\u0E00-\u0E7F]*[A-Za-z][^\u0E00-\u0E7F]*?)\s*[=:,\-\u2013\t(]*\s*([\u0E00-\u0E7F].*)$/.exec(main.trim());
  if(!m){bad.push(line);continue}
  const en=m[1].trim(),low=en.toLowerCase();
  if(CORE.some(w=>w.en.toLowerCase()===low)||(S.mine||[]).concat(add).some(x=>x.en.toLowerCase()===low)){dup.push(en);continue}
  add.push(...cleanMine([{en,th:m[2],ex:ex.join('|')}]));
 }
 return{add,bad,dup};
}
// Days until the next review for each step a word has climbed.
const INT=[0,1,2,4,7,15,30,60],TOP=INT.length-1;
const KEY='eng-app-v1';
// clean() reads the saved progress as soon as this file starts, so all it needs has to stand above that line.
const EXAM_N=20;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const dayNum=(d=new Date())=>Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5);
const dayKey=n=>{const d=new Date(n*864e5);return d.toISOString().slice(0,10)};
const today=()=>dayNum();
const fresh=()=>({xp:0,goal:50,rate:0.9,days:{},words:{},gram:{},dlg:{},read:{},updated:0});

// Cards in one lesson: 10 unless the learner picks a shorter or longer one.
const SETS=[5,10,15],setSize=()=>S.set||10;
// A star keeps a sentence for later practice. Only sentences of the app can be kept, so the Thai is looked up, not stored.
const FAV_MAX=300;let sentMap=null;
function sentences(){if(!sentMap)sentMap=new Map([...READINGS.flatMap(r=>r.lines),...RAW.filter(r=>r[4]).map(r=>[r[4],r[5]]),...DIALOGUES.flatMap(d=>d.lines.map(l=>[l[1],l[2]])),...PATTERNS.flatMap(p=>p.lines),...PHRASES.flatMap(g=>g.lines)]);return sentMap}
let S=fresh();
// Accept saved progress only in the shape this app writes, so a bad file or old copy can't break it.
function clean(o){
 const f=fresh();if(!o||typeof o!=='object')return null;
 f.xp=Math.max(0,+o.xp||0);f.goal=[30,50,100,150].includes(+o.goal)?+o.goal:50;f.updated=+o.updated||0;f.rate=[0.7,0.9,1].includes(+o.rate)?+o.rate:0.9;
 if(o.mine)f.mine=cleanMine(o.mine);
 if(o.days&&typeof o.days==='object')for(const[k,v]of Object.entries(o.days))if(/^\d{4}-\d\d-\d\d$/.test(k)&&+v>0)f.days[k]=+v;
 if(o.words&&typeof o.words==='object')for(const[k,v]of Object.entries(o.words))if((k.startsWith('my:')?f.mine&&f.mine.some(m=>mineId(m.en)===k):byId[k])&&v&&typeof v==='object')f.words[k]={box:Math.min(TOP,Math.max(0,v.box|0)),due:v.due|0,r:v.r|0,x:v.x|0};
 if(o.gram&&typeof o.gram==='object')for(const[k,v]of Object.entries(o.gram))if(GRAMMAR.some(g=>g.id===k)&&+v>=0&&+v<=4)f.gram[k]=+v;
 if(o.dlg&&typeof o.dlg==='object')for(const[k,v]of Object.entries(o.dlg)){const d=DIALOGUES.find(x=>x.id===k);if(d&&+v>=0&&+v<=d.lines.length)f.dlg[k]=+v}
 if(o.read&&typeof o.read==='object')for(const[k,v]of Object.entries(o.read)){const r=READINGS.find(x=>x.id===k);if(r&&+v>=0&&+v<=r.qs.length)f.read[k]=+v}
 for(const k of Object.keys(o))if(!(k in f))f[k]=o[k];
 for(const[k,list]of[['mist',MISTAKES],['verb',VERBS],['vsent',VERB_SENTS],['combo',COMBOS],['mixup',MIXUPS],['fam',FAMILIES],['stress',STRESS],['ends',ENDS],['opp',OPPS],['turn',TURNS],['mailq',MAILQ],['phr',PHRASES.flatMap(g=>g.lines)]])if(k in f){const m={};if(f[k]&&typeof f[k]==='object')for(const x of list)if(f[k][x[0]])m[x[0]]=1;f[k]=m}
 if('plan' in f&&(!f.plan||typeof f.plan!=='object'))delete f.plan;
 if('fav' in f)f.fav=Array.isArray(f.fav)?[...new Set(f.fav)].filter(en=>typeof en==='string'&&sentences().has(en)).slice(0,FAV_MAX):[];
 if('pat' in f){const m={};if(f.pat&&typeof f.pat==='object')for(const p of PATTERNS)if(+f.pat[p.id]>=0)m[p.id]=Math.min(p.lines.length,+f.pat[p.id]);f.pat=m}
 if('hear' in f){const m={};if(f.hear&&typeof f.hear==='object')for(const k in f.hear)if(HEAR.hasOwnProperty(k)&&+f.hear[k]>=0)m[k]=Math.min(HEAR[k].length,+f.hear[k]);f.hear=m}
 if('diary' in f)f.diary=cleanDiary(f.diary);
 if('got' in f&&(!f.got||typeof f.got!=='object'))delete f.got;
 if('exam' in f){const m={};if(f.exam&&typeof f.exam==='object')for(const l of LEVELS){const e=f.exam[l.id];if(e&&+e.s>=0)m[l.id]={s:Math.min(EXAM_N,+e.s|0),d:e.d|0}}f.exam=m}
 if('slip' in f){const m={};if(f.slip&&typeof f.slip==='object')for(const k of Object.keys(f.slip).slice(-200))if(/^(mist|verb|vsent|combo|mixup|fam|gq)\|./.test(k))m[k]=1;f.slip=m}
 if('bak' in f)f.bak=f.bak|0;
 if('set' in f&&!SETS.includes(f.set))delete f.set;
 if('quiet' in f)f.quiet=!!f.quiet;
 if('lv' in f&&!LEVELS.some(l=>l.id===f.lv))delete f.lv;
 return f;
}
// What the learner wrote, newest first: one text a day and topic, the last hundred.
function cleanDiary(a){return Array.isArray(a)?a.filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.d)&&DIARY.some(p=>p.id===x.p)&&typeof x.t==='string'&&x.t.trim()).slice(0,100).map(x=>({d:x.d,p:x.p,t:x.t.slice(0,1000)})):[]}
// Progress this version cannot read is set aside, never lost: a later version tries it again and takes it back if it holds more.
const UNREAD=KEY+'-unread';
function readSaved(){
 let raw=null,l=null;
 try{raw=localStorage.getItem(KEY);l=clean(JSON.parse(raw||'null'))}catch(e){if(raw)try{localStorage.setItem(UNREAD,raw)}catch(x){}}
 // The set-aside copy goes only once the two together are saved.
 try{const o=clean(JSON.parse(localStorage.getItem(UNREAD)||'null'));if(o){l=l?rejoin(l,o):o;localStorage.setItem(KEY,JSON.stringify(l));localStorage.removeItem(UNREAD)}}catch(e){}
 return l;
}
// Puts what was learned after the copy was set aside (now) together with the copy itself (old).
// Progress that started again from nothing adds up; progress that already holds part of the old one takes the higher of each.
function rejoin(now,old){
 const sum=o=>Object.values(o.days).reduce((a,b)=>a+b,0),within=(a,b)=>Object.keys(a||{}).every(k=>b&&k in b);
 if(now.xp>=old.xp&&Object.keys(old.days).every(k=>now.days[k]>=old.days[k])&&['words','gram','dlg','read','exam'].every(k=>within(old[k],now[k])))return now;
 const lost=old.updated&&dayKey(dayNum(new Date(old.updated))),anew=!!lost&&sum(now)===now.xp&&Object.keys(now.days).every(k=>k>=lost);
 const add=anew?(a,b)=>a+b:Math.max,f=fresh(),m={...old,...now};
 // A setting still at its first value was not chosen again: keep the one from before.
 for(const k of['goal','rate'])if(now[k]===f[k])m[k]=old[k];
 m.xp=add(old.xp,now.xp);m.updated=Math.max(old.updated,now.updated);
 const each=(k,pick)=>{if(!old[k]||!now[k])return;m[k]={...old[k],...now[k]};for(const i in old[k])if(i in now[k])m[k][i]=pick(old[k][i],now[k][i])};
 each('days',add);
 m.xp=Math.max(m.xp,sum(m)); // every point also counts in its day
 each('words',(a,b)=>({...(a.box>b.box?a:b),r:add(a.r,b.r),x:add(a.x,b.x)}));
 for(const k of['gram','dlg','read','pat','hear'])each(k,Math.max);
 for(const k of['mist','verb','vsent','combo','mixup','fam','stress','ends','opp','turn','mailq','phr','slip','got'])each(k,a=>a);
 each('exam',(a,b)=>a.s>b.s?a:b);
 if(old.mine&&now.mine)m.mine=now.mine.concat(old.mine.filter(a=>!now.mine.some(b=>mineId(b.en)===mineId(a.en))));
 if(old.fav&&now.fav)m.fav=[...new Set(now.fav.concat(old.fav))];
 if(old.diary&&now.diary)m.diary=now.diary.concat(old.diary.filter(a=>!now.diary.some(b=>b.d===a.d&&b.p===a.p))).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);
 return clean(m);
}
S=readSaved()||S;
syncMine();

/* ---------- saving ---------- */
let docRef=null,dbReady=false,writing=false,again=false;
let saveWarned=false;
function persist(){
 award();S.updated=Date.now();
 try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){
  // Private browsing or a full phone can refuse to save. Say so once, so nobody loses a week of work unaware.
  if(!saveWarned&&!window.claude){saveWarned=true;setTimeout(()=>toast('เครื่องนี้บันทึกความคืบหน้าไม่ได้ ลองปิดโหมดไม่ระบุตัวตน หรือคัดลอกรหัสสำรองในหน้าตั้งค่า'),0)}
 }
 push();
}
function push(){
 if(!docRef||!dbReady)return;
 if(writing){again=true;return}
 writing=true;
 Promise.resolve(docRef.set(JSON.parse(JSON.stringify(S)))).catch(()=>{}).finally(()=>{writing=false;if(again){again=false;push()}});
}
async function initDb(){
 const use=window.claude&&window.claude.use;if(!use)return;
 try{
  const [db,user]=await Promise.all([use('db'),use('user')]);
  if(!db||!user)return;
  const id=await user.id();if(!id)return;
  docRef=db.doc('data/users/'+id+'/progress');
  docRef.onSnapshot(snap=>{
   if(snap.metadata&&snap.metadata.fromCache)return;
   const d=snap.exists?snap.data():null;
   if(d&&(d.updated||0)>(S.updated||0)){
    S=clean(JSON.parse(JSON.stringify(d)))||S;syncMine();
    try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
    if(!busy())render();
   }
   const first=!dbReady;dbReady=true;
   if(first&&(!d||(S.updated||0)>(d.updated||0))&&S.updated)push();
  },()=>{});
 }catch(e){}
}

/* ---------- speech ---------- */
let tts=null;const AND=window.AndroidTTS;const hasSS=!AND&&'speechSynthesis' in window;
// Quiet mode: the app behaves as on a phone without a voice, so nothing plays by surprise and no question needs listening.
const hasVoice=()=>!!AND||!!tts||hasSS;
function applyVoice(){document.documentElement.classList.toggle('can-speak',canSpeak())}
async function initTts(){
 try{const use=window.claude&&window.claude.use;if(!use)return;tts=await use('tts');applyVoice()}catch(e){}
}
const canSpeak=()=>hasVoice()&&!S.quiet;
applyVoice();
// The phone's English voices, American first. The learner can pick one in settings.
function voices(){try{return speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)).sort((a,b)=>/US/i.test(b.lang)-/US/i.test(a.lang))}catch(e){return []}}
// A Thai voice, when the phone has one, reads the meanings while the learner's hands are busy.
const thaiVoice=()=>{try{return hasSS&&!tts&&speechSynthesis.getVoices().find(v=>/^th/i.test(v.lang))||null}catch(e){return null}};
function utter(text,pitch,th){
 if(th){const u=new SpeechSynthesisUtterance(text);u.lang='th-TH';u.voice=th;return u}
 const u=new SpeechSynthesisUtterance(text),vs=voices(),v=(navigator.onLine===false&&vs.find(v=>v.localService))||vs.find(v=>v.voiceURI===S.voice)||vs[0]; // some voices only work online
 u.lang=v?v.lang.replace('_','-'):'en-US';if(v)u.voice=v;u.rate=S.rate;if(pitch)u.pitch=pitch;return u;
}
// Phones load their voices a moment after the page opens.
if(hasSS)try{speechSynthesis.addEventListener('voiceschanged',()=>{if(V.view==='settings'&&!V.restore)rerender()})}catch(e){}
function voiceBox(){
 if(!hasSS||tts)return '';
 const vs=voices();let all=0;try{all=speechSynthesis.getVoices().length}catch(e){}
 if(!vs.length)return all?'<p class="note" style="font-size:14px">เครื่องนี้ยังไม่มีเสียงอ่านภาษาอังกฤษ เพิ่มได้ในการตั้งค่าของเครื่อง หัวข้อแปลงข้อความเป็นเสียงพูด</p>':'';
 if(vs.length<2)return '';
 const cur=(vs.find(v=>v.voiceURI===S.voice)||vs[0]).voiceURI,acc={US:'อเมริกัน',GB:'อังกฤษ',AU:'ออสเตรเลีย',IN:'อินเดีย',CA:'แคนาดา',IE:'ไอร์แลนด์',ZA:'แอฟริกาใต้',NZ:'นิวซีแลนด์'};
 return `<label for="voiceSel" class="note" style="font-size:14px;display:block;margin-top:12px">เสียงที่ใช้</label><select id="voiceSel" class="inp" style="font-size:16px;margin-top:4px">${vs.map(v=>{const c=(v.lang.split(/[-_]/)[1]||'').toUpperCase();return `<option value="${esc(v.voiceURI)}"${v.voiceURI===cur?' selected':''}>${esc(v.name)}${acc[c]?' · สำเนียง'+acc[c]:''}</option>`}).join('')}</select>`;
}
async function say(text,rate=S.rate){
 if(S.quiet)return;
 if(reading){reading=false;readMark(false);keepAwake(false);followLine(-1)}
 if(AND){try{AND.speak(String(text),rate)}catch(e){try{AND.speak(String(text))}catch(e2){}}return}
 if(tts){try{await tts.speak(text,{language:'en',rate});return}catch(e){if(e&&e.code==='not_granted')tts=null;if(e&&e.code==='rate_limited')return}}
 if(hasSS){try{speechSynthesis.cancel();const u=utter(text);u.rate=rate;speechSynthesis.speak(u)}catch(e){}}
}
// Read a whole conversation, one line after another.
let reading=false,awake=null;
// Long reading would stop if the phone put its screen to sleep, so hold it on until the end.
function keepAwake(on){
 try{if(on&&!awake&&navigator.wakeLock)awake=navigator.wakeLock.request('screen').catch(()=>null);
 else if(!on&&awake){awake.then(l=>l&&l.release()).catch(()=>{});awake=null}}catch(e){}
}
// One button plays and, while it reads, stops. Voices that never say when they are done keep both buttons.
function readMark(on){
 const c=document.documentElement.classList,at=document.activeElement,held=at&&at.matches&&at.matches('.play,.stop');
 c.toggle('is-reading',on);c.toggle('knows-end',!AND&&!tts);
 // The button just pressed is hidden now; keep the keyboard on the one that took its place.
 if(held){const b=app.querySelector(on?'.stop':'.play');if(b)b.focus({preventScroll:true})}
}
function sayAll(lines){
 if(S.quiet)return;
 reading=true;readMark(true);if(hasSS&&!tts)keepAwake(true);
 if(AND){try{AND.speak(lines.map(l=>l[1]).join(' '),S.rate)}catch(e){}return}
 if(tts){try{tts.speak(lines.map(l=>({text:l[1],voice:l[0]==='A'?'airy':'rounded',language:'en'})))}catch(e){}return}
 if(hasSS){try{speechSynthesis.cancel();const from=V;lines.forEach((l,i)=>{const u=utter(l[1],l[0]==='A'?1.15:0.9,l[0]==='T'&&thaiVoice());u.onstart=()=>{if(V===from)followLine(i)};if(i===lines.length-1)u.onend=()=>{followLine(-1);keepAwake(false);if(V===from)readMark(false)};speechSynthesis.speak(u)})}catch(e){}}
}
// Marks the line being read, and keeps it on screen.
function followLine(i){
 for(const e of app.querySelectorAll('.now[data-line]'))e.classList.remove('now');
 const el=i>=0&&app.querySelector(`[data-line="${i}"]`);if(!el)return;
 el.classList.add('now');try{const r=el.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-90)el.scrollIntoView({block:'center'})}catch(e){}
}
// Stop whatever is being read aloud.
function stopSay(){
 reading=false;readMark(false);followLine(-1);keepAwake(false);
 if(AND){try{AND.speak(' ',S.rate)}catch(e){}return}
 if(tts){try{if(tts.stop)tts.stop();else if(tts.cancel)tts.cancel()}catch(e){}return}
 if(hasSS){try{speechSynthesis.cancel()}catch(e){}}
}
const spk=(text,cls='spk')=>`<button class="${cls}" data-act="say" data-t="${esc(text)}" aria-label="ฟังเสียง ${esc(text)}">${SPK}</button>`;

// The same button for listening questions: its name must not give the answer away.
// The star button itself: S.fav holds the English of every kept sentence.
const isFav=en=>!!S.fav&&S.fav.includes(en);
const star=en=>`<button class="star" data-act="fav" data-t="${esc(en)}" aria-pressed="${isFav(en)}" aria-label="เก็บประโยค ${esc(en)}"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/></svg></button>`;
const spkQ=text=>`<button class="spk" data-act="say" data-t="${esc(text)}" aria-label="ฟังเสียงอีกครั้ง">${SPK}</button>`;

/* ---------- progress logic ---------- */
const ws=id=>S.words[id];
const seen=id=>!!S.words[id];
const due=()=>W.filter(w=>seen(w.id)&&S.words[w.id].due<=today());
// Words someone keeps getting wrong: missed at least twice and more often than they got right.
// The course starts at the level the learner chose, goes on to the harder ones, then picks up the easier ones.
const fromLevel=list=>{const p=list.findIndex(x=>x.lv===S.lv);return p>0?list.slice(p).concat(list.slice(0,p)):list};
const courseTopics=()=>fromLevel(TOPICS);
const newWords=()=>[MINE,...courseTopics()].flatMap(t=>W.filter(w=>w.t===t.id&&!seen(w.id)));
const weak=()=>W.filter(w=>{const s=S.words[w.id];return s&&s.x>=2&&s.x>=s.r}).sort((a,b)=>(S.words[b.id].x-S.words[b.id].r)-(S.words[a.id].x-S.words[a.id].r));
const learnedCount=()=>W.filter(w=>seen(w.id)).length;
const mastered=()=>W.filter(w=>seen(w.id)&&S.words[w.id].box>=3).length;
function grade(id,q){
 const s=S.words[id]||{box:0,due:today(),r:0,x:0};
 const ready=s.due<=today();
 if(q===0){s.box=0;s.due=today();s.x++}
 else if(q===1){s.box=Math.max(1,s.box);s.due=Math.min(ready?Infinity:s.due,today()+1);s.r++}
 // A word moves up only when its review day has come. Getting it right again the same day is good
 // practice, but it does not show the word will be remembered next week.
 else{if(ready){s.box=Math.min(TOP,s.box+1);s.due=today()+INT[s.box]}s.r++}
 S.words[id]=s;
}
function addXP(n){
 S.xp+=n;const k=dayKey(today());const before=S.days[k]||0;S.days[k]=before+n;
 if(before<S.goal&&S.days[k]>=S.goal)setTimeout(()=>toast(`ถึงเป้าหมายวันนี้แล้ว ${S.goal} XP เก่งมาก`),0);
}
// One message at a time: a second one waits for the first to go.
function toast(text){
 if(Date.now()<(toast.until||0)){toast.next=(toast.next||[]).concat(text);return}
 let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}
 t.textContent=text;t.classList.add('show');toast.until=Date.now()+3900;setTimeout(()=>t.classList.remove('show'),3500);
 setTimeout(()=>{toast.until=0;const n=toast.next&&toast.next.shift();if(n)toast(n)},3950);
}
// Days practised in a row. One missed day is forgiven when the week before it has no other, so a sick day does not wipe out a month.
function streakAt(n,rest=-1){
 let c=0;
 for(;;n--){
  if(S.days[dayKey(n)])c++;
  else if(c&&S.days[dayKey(n-1)]&&(rest<0||rest-n>=7))rest=n;
  else return c;
 }
}
function streak(){const t=today(),d=n=>S.days[dayKey(n)];return d(t)?streakAt(t):d(t-1)||d(t-2)?d(t-1)?streakAt(t-1):streakAt(t-2,t-1):0}
const level=id=>{const s=ws(id);if(!s)return['ยังไม่เรียน','l0'];if(s.box>=3)return['จำแม่นแล้ว','l2'];return['กำลังจำ','l1']};

/* ---------- views ---------- */
const app=document.getElementById('app');
let V={view:'home'};
let shownDay=today();
const busy=()=>['flash','quiz','sent','speak','gram','dlg','read','place','nums','drill','hear','shadow','exam'].includes(V.view)&&!V.finished||V.view==='diary'&&!V.done&&!!V.text;

function setTabs(){
 const map={home:'home',mails:'home',favs:'home',abc:'home',pats:'home',pat:'home',topic:'home',glist:'home',gram:'home',dlist:'home',dlg:'home',rlist:'home',read:'home',vlist:'home',plist:'home',hear:'home',diary:'home',phrases:'home',sheets:'home',exam:'home',review:'review',words:'words',mine:'words',stats:'stats',settings:'stats'};
 for(const b of document.querySelectorAll('#tabs button'))b.setAttribute('aria-current',String(map[V.view]===b.dataset.v));
 const rv=document.querySelector('#tabs [data-v=review]'),n=due().length;if(rv){rv.innerHTML='ทบทวน'+(n?` <span class="tbadge" aria-label="ถึงเวลาทบทวน ${n} คำ">${n>99?'99+':n}</span>`:'')}
 document.getElementById('xpPill').textContent=`${S.xp} XP · ต่อเนื่อง ${streak()} วัน`;
}
function markLang(){for(const e of app.querySelectorAll('.en,.tile,.opt'))if(!/[\u0E00-\u0E7F]/.test(e.textContent))e.lang='en'}
// Bigger text for people who find the normal size hard to read; saved with the progress.
function applySize(){const v=[0,1,2].includes(S.big)?S.big:0;document.documentElement.dataset.size=String(v)}
// Light or dark by choice; otherwise the phone decides. ?theme= in the address wins, for checking the design.
function applyTheme(){if(window.claude||/[?&]theme=/.test(location.search))return;const d=document.documentElement;if(['light','dark'].includes(S.theme))d.dataset.theme=S.theme;else delete d.dataset.theme}
const screen=()=>({home,topic,review,words,stats,settings,flash,quiz,sent,speak,glist,gram,dlist,dlg,rlist,read,place,nums,mine,drill,vlist,plist,hear:hearing,exam,shadow,diary,phrases,sheets,abc,pats,pat,favs,mails}[V.view]||home)();
// A fault in one page must not leave an empty screen or cost anyone their progress.
function draw(){
 try{return screen()}catch(e){
  if(window.__onTrouble)window.__onTrouble(e);try{console.error(e)}catch(x){}
  const at=V.view;V.finished=true;
  return `<div class="panel"><div class="q done"><h2>หน้านี้เปิดไม่ได้</h2><p>ความคืบหน้าของคุณยังอยู่ครบในเครื่องนี้ ลองกลับหน้าแรก หรือเปิดแอปใหม่อีกครั้ง</p><div class="row" style="justify-content:center;margin-top:18px">${at==='home'?'':'<button class="cta" data-act="tab" data-v="home">กลับหน้าแรก</button>'}<button class="cta soft" data-act="reopen">เปิดแอปใหม่</button><button class="cta soft" data-act="backup">บันทึกไฟล์สำรอง</button></div></div></div>`}
}
function render(){
 applySize();applyTheme();applyVoice();
 setTabs();
 app.innerHTML=draw();markLang();
 syncHistory();shownDay=today();
 window.scrollTo(0,0);
 const inp=document.getElementById('spell');if(inp)inp.focus();else try{app.focus({preventScroll:true})}catch(e){}
}
// Redrawing replaces every button. Put the keyboard and screen reader back on the same one.
function focusSpot(){const e=document.activeElement;return e&&app.contains(e)&&e.dataset.act?{act:e.dataset.act,key:JSON.stringify(e.dataset)}:null}
function focusBack(at){
 if(!at)return;
 const same=[...app.querySelectorAll(`button[data-act="${at.act}"]:not(:disabled)`)],el=same.find(e=>JSON.stringify(e.dataset)===at.key)||same[0]||app;
 try{el.focus({preventScroll:true})}catch(e){}
}
function rerender(){const at=focusSpot();setTabs();app.innerHTML=draw();markLang();const inp=document.getElementById('spell');if(inp&&!V.answered)inp.focus();else focusBack(at)}

// Word of the day
function wodBox(){
 const lv=S.lv||'A1',list=CORE.filter(w=>topicOf(w.t).lv===lv),wod=list[(today()*7)%list.length]; // from the learner's own level
 return `<div class="wod">
  <small>คำประจำวัน · ${esc(wod.pos)}</small>
  ${spk(wod.en)}
  <div class="en">${esc(wod.en)}</div>${ipa(wod)}
  <div class="th">${esc(wod.th)}</div>
  <div class="ex"><span lang="en">${esc(wod.ex)}</span> ${spk(wod.ex,'spk sm')}<em>${esc(wod.exth)}</em></div>
 </div>`;
}
// Words in one review round, and the due words with the most forgotten first: late for a short gap matters more than for a long one.
const ROUND=20;
const atRisk=()=>{const t=today(),k=w=>{const s=S.words[w.id];return(t-s.due+1)/Math.max(1,INT[s.box])};return due().sort((a,b)=>k(b)-k(a))};
function home(){
 const d=due().length,ln=learnedCount(),k=dayKey(today()),xpToday=S.days[k]||0;
 const nextT=courseTopics().find(t=>W.some(w=>w.t===t.id&&!seen(w.id)));
 let title,sub,cta;
 if(d){title=`วันนี้มีคำให้ทบทวน ${d} คำ`;sub=d>ROUND?`ทำทีละ ${ROUND} คำก็พอ เริ่มจากคำที่เสี่ยงลืมที่สุดก่อน`:'ทบทวนตอนนี้ช่วยให้จำได้นานขึ้น ใช้เวลาไม่กี่นาที';cta=`<button class="cta" data-act="startReview">ทบทวน ${Math.min(d,ROUND)} คำ${d>ROUND?'แรก':''}</button>`}
 else if(!ln){title='เริ่มเรียนคำศัพท์ชุดแรกกัน';sub='เรียนทีละ '+setSize()+' คำด้วยบัตรคำ แล้วทำแบบทดสอบสั้นๆ ระบบจะเตือนให้ทบทวนตามเวลาที่เหมาะ เลือกจุดเริ่มด้านล่างได้เลย';cta=`<div style="width:100%"><p style="margin:0 0 8px;color:#fff;font-weight:600">ภาษาอังกฤษของคุณตอนนี้อยู่ประมาณไหน</p><div class="row">${[['A1','เริ่มจากศูนย์'],['A2','พอรู้คำพื้นฐาน'],['B1','ใช้ทำงานได้บ้าง']].map(([lv,l])=>`<button class="cta${lv==='A1'?'':' ghost'}" data-act="learn" data-lv="${lv}" data-t="${TOPICS.find(t=>t.lv===lv).id}">${l}</button>`).join('')}</div><p style="margin:12px 0 0"><button class="lnkbtn" data-act="placeStart">ไม่แน่ใจ ลองวัดระดับ ใช้ไม่กี่นาที</button></p></div>`}
 else{title='ทบทวนครบแล้ว เก่งมาก';sub='เรียนคำใหม่ต่อ หรือทำตามแผนวันนี้';cta=nextT?`<button class="cta" data-act="learn" data-t="${nextT.id}">เรียนคำใหม่: ${esc(nextT.th)}</button>`:`<button class="cta" data-act="quizAll">ทำแบบทดสอบรวม</button>`;}
 return `<div class="hero"><div class="wrap">
 <div>
  <h1>${esc(title)}</h1><p>${esc(sub)}</p>${S.quiet&&hasVoice()?'<p class="quietbar">ปิดเสียงอยู่ <button data-act="quiet" data-s="">เปิดเสียง</button></p>':''}
  <div class="row">${cta}</div>
  ${!ln&&!S.xp?'':`<div style="margin-top:22px"><div class="goal-l">เป้าหมายวันนี้ ${xpToday} / ${S.goal} XP</div>
  <div class="goal"><b style="width:${Math.min(100,xpToday/S.goal*100)}%"></b></div></div>
  <div class="stats">
   <div><b>${streak()}</b><span>วันต่อเนื่อง</span></div>
   <div><b>${ln}</b><span>คำที่เรียนแล้ว</span></div>
   <div><b>${mastered()}</b><span>คำที่จำแม่นแล้ว</span></div>
  </div>`}
 </div>
 ${ln?planBox():wodBox()}
 </div></div>
 ${ln?homeModes()+homeTopics()+`<section><div class="wrap">${wodBox()}</div></section>`:homeTopics()+homeModes()}`;
}
// Topics by level. The level being studied is open, the others fold away so the page stays short on a phone.
/* Today's plan: words, one grammar lesson, one story or conversation. S.plan keeps what is done today. */
function mark(kind){const k=dayKey(today());if(!S.plan||S.plan.k!==k)S.plan={k};S.plan[kind]=1}
const planDone=kind=>!!(S.plan&&S.plan.k===dayKey(today())&&S.plan[kind]);
// Over ten days the third step is three stories, two conversations, two sentence patterns and three of the short drills, so they are not forgotten.
function shortDrill(){
 if(slips().length>=8)return{t:'แก้ข้อที่เคยตอบผิด',s:'10 ข้อ',b:'data-act="slipStart"'};
 const list=[{t:'จุดที่คนไทยมักผิด',s:'8 ข้อ',b:'data-act="mistStart"'},{t:'กริยา 3 ช่อง',s:'10 ข้อ',b:'data-act="verbStart"'},{t:'คำที่ใช้คู่กัน',s:'8 ข้อ',b:'data-act="comboStart"'},{t:'คำที่มักสับสน',s:'8 ข้อ',b:'data-act="mixupStart"'},{t:'เลือกรูปของคำ',s:'8 ข้อ',b:'data-act="famStart"'},{t:'คำตรงข้าม',s:'10 ข้อ',b:'data-act="oppStart"'},{t:'เปลี่ยนเป็นปฏิเสธและคำถาม',s:'8 ข้อ',b:'data-act="turnStart"'},{t:'เขียนวันละนิด',s:'2 ถึง 3 ประโยค',b:'data-act="diaryOpen"'}];
 if(canSpeak())list.push({t:'ฟังจับใจความ',s:'1 บทสนทนา 2 ข้อ',b:'data-act="hearNext"'},{t:'แยกเสียงที่คล้ายกัน',s:'10 ข้อ',b:'data-act="pairStart" data-p="all"'},{t:'เน้นเสียงพยางค์ไหน',s:'8 ข้อ',b:'data-act="stressStart"'},{t:'ฟังแล้วจดตามที่สะกด',s:'10 ข้อ',b:'data-act="abcStart"'},{t:'ฟังตัวเลข',s:'10 ข้อ',b:'data-act="numsStart"'},{t:'เสียงท้าย -ed และ -s',s:'10 ข้อ',b:'data-act="endsStart"'});
 const w=today()/5|0; // which turn this is, counting both kinds of drill day
 return list[(w+(w/2|0)+(today()%5===3?1:0))%list.length];
}
function plan(){
 const n=due().length,g=nextGrammar(),r=fromLevel(READINGS).find(x=>S.read[x.id]===undefined),c=fromLevel(DIALOGUES).find(x=>S.dlg[x.id]===undefined),pt=fromLevel(PATTERNS).find(x=>(S.pat||{})[x.id]===undefined);
 const day=today()%5,story=r&&(day%3===0||!c),drill=(day===2||day===3&&(today()/5|0)%2===1)&&shortDrill();
 const mixed=!g||today()%4===3&&Object.keys(S.gram).length>=4; // every fourth day goes back over old grammar
 return [
  {k:'w',t:'คำศัพท์',s:n?`ทบทวน ${n} คำที่ถึงกำหนดและคำใหม่`:'เรียนคำใหม่และทบทวน',b:'data-act="daily"'},
  {k:'g',t:'ไวยากรณ์',s:mixed?'ทบทวนรวม 8 ข้อ':g.th,b:mixed?'data-act="gramMix"':`data-act="gramOpen" data-g="${g.id}"`},
  drill?{k:'t',...drill}
   :day===4&&pt?{k:'t',t:'โครงประโยคใช้บ่อย',s:pt.th,b:`data-act="patOpen" data-p="${pt.id}"`}
   :story?{k:'t',t:'อ่านเรื่องสั้น',s:r.th,b:`data-act="readOpen" data-r="${r.id}"`}
   :c?{k:'t',t:'บทสนทนา',s:c.th,b:`data-act="dlgOpen" data-d="${c.id}"`}
   :{k:'t',t:'ฝึกพูดโต้ตอบ',s:'เลือกบทที่ชอบ',b:'data-act="tab" data-v="dlist"'}];
}
function planBox(){
 const p=plan(),left=p.filter(x=>!planDone(x.k)).length;
 return `<div class="plancard"><h2>แผนวันนี้</h2>${left?'':'<p class="note" style="font-size:15px;margin:-8px 0 10px">ครบแล้ววันนี้ เยี่ยมมาก ถ้ายังมีแรงก็ทำต่อได้</p>'}
 <ul class="wlist plan">${p.map(x=>{const ok=planDone(x.k);return `<li><span class="tick${ok?' on':''}" role="img" aria-label="${ok?'ทำแล้ว':'ยังไม่ได้ทำ'}"></span><span class="w"><b>${esc(x.t)}</b><span>${ok&&left?'ทำแล้ววันนี้':esc(x.s)}</span></span><button class="back" ${x.b} aria-label="${ok?'ทำต่อ':'เริ่ม'} ${esc(x.t)}">${ok?'ทำต่อ':'เริ่ม'}</button></li>`}).join('')}</ul></div>`;
}
// The next thing in the plan, offered when an exercise ends.
function planBtn(){const x=plan().find(p=>!planDone(p.k));if(!learnedCount())return '';
 return x?`<button class="cta soft" ${x.b}>ต่อในแผนวันนี้: ${esc(x.t)}</button>`:`<p style="flex-basis:100%;order:-1;margin:0 0 6px"><b>ครบแผนวันนี้แล้ว</b> ฝึกต่อเนื่อง ${streak()} วัน</p>`}
const openLv={}; // levels the learner opened or closed by hand, kept until the app is closed
// Six topics of a level, the ones in progress first and finished ones last; the rest fold away, so the page stays short.
const TOPICS_SHOWN=6;
function topicCards(list){
 const rows=list.map((t,i)=>{const all=W.filter(w=>w.t===t.id),n=all.filter(w=>seen(w.id)).length;return{t,i,n,all:all.length,k:n===all.length?2:n?0:1}}).sort((a,b)=>a.k-b.k||a.i-b.i);
 const card=({t,n,all})=>`<button class="topic" data-act="topic" data-t="${t.id}"><span class="en">${esc(t.en)}</span><span class="th">${esc(t.th)}</span><span class="meta">เรียนแล้ว ${n}/${all} คำ</span><span class="bar"><b style="width:${n/all*100}%"></b></span></button>`;
 const more=rows.slice(TOPICS_SHOWN),lv=list[0].lv+'+';
 return rows.slice(0,TOPICS_SHOWN).map(card).join('')+(more.length?`</div><details class="more" data-lv="${lv}"${openLv[lv]?' open':''}><summary>ดูอีก ${more.length} หมวด</summary><div class="topics">${more.map(card).join('')}</div></details><div>`:'');
}
function homeTopics(){
 const cur=(courseTopics().find(t=>W.some(w=>w.t===t.id&&!seen(w.id)))||TOPICS[0]).lv;
 const my=W.filter(w=>w.t==='mine');
 return `<section><div class="wrap"><h2>หมวดคำศัพท์</h2>
 ${my.length?`<div class="topics" style="margin-bottom:14px"><button class="topic" data-act="mineOpen"><span class="en">My words</span><span class="th">คำของฉัน</span><span class="meta">เรียนแล้ว ${my.filter(w=>seen(w.id)).length}/${my.length} คำ</span><span class="bar"><b style="width:${my.filter(w=>seen(w.id)).length/my.length*100}%"></b></span></button></div>`:''}
 ${LEVELS.map(lv=>{const list=TOPICS.filter(t=>t.lv===lv.id);if(!list.length)return '';const all=W.filter(w=>list.some(t=>t.id===w.t));return `<details class="lvl" data-lv="${lv.id}"${(lv.id in openLv?openLv[lv.id]:lv.id===cur)?' open':''}><summary><h3 class="lvh"><span class="lvb">${lv.id}</span>${esc(lv.th)}<small>${esc(lv.note)} · เรียนแล้ว ${all.filter(w=>seen(w.id)).length}/${all.length} คำ</small></h3></summary><div class="topics">
 ${topicCards(list)}
 </div></details>`}).join('')}
 </div></section>`;
}
// Four of a group, the rest folded away, so a beginner is not met by twenty choices at once.
const MODES_SHOWN=4;
function modeCards(list,g){
 const card=([,,ic,t,d,act])=>`<button class="mode" ${act}><span class="ic" aria-hidden="true">${ic}</span><span><b>${t}</b><span>${d}</span></span></button>`,more=list.slice(MODES_SHOWN);
 return `<div class="modes">${list.slice(0,MODES_SHOWN).map(card).join('')}</div>${more.length>1?`<details class="more" data-lv="${g}"${openLv[g]?' open':''}><summary>ดูอีก ${more.length} แบบ</summary><div class="modes">${more.map(card).join('')}</div></details>`:more.length?`<div class="modes" style="margin-top:12px">${card(more[0])}</div>`:''}`;
}
// Every exercise on the home page: [group, needs sound, icon, title, description, what the button does]
function homeModes(){
 const go=v=>`data-act="tab" data-v="${v}"`,quiz=q=>`data-act="quizType" data-q="${q}"`,snd=canSpeak();
 const list=[
  ['ฟังและพูด',snd,'ฟัง','ฟังแล้วเลือก','ฟังเสียงคำศัพท์ แล้วเลือกคำที่ได้ยิน',quiz('listen')],
  ['ฟังและพูด',true,'คุย','บทสนทนา',`${DIALOGUES.length} สถานการณ์จริง ฟัง เลือกคำตอบ และฝึกพูดโต้ตอบ`,go('dlist')],
  ['ฟังและพูด',true,'พร้อม','ประโยคพร้อมใช้',`${PHRASES.reduce((n,g)=>n+g.lines.length,0)} ประโยคใน ${PHRASES.length} สถานการณ์ ทั้งเที่ยว ใช้ชีวิต และงานบริการ`,go('phrases')],
  ['ฟังและพูด',!!(S.fav&&S.fav.length),'ดาว','ประโยคที่เก็บไว้',`${(S.fav||[]).length} ประโยค ฝึกเรียงและพูดตามได้`,go('favs')],
  ['ฟังและพูด',!!SR,'พูด','ฝึกพูด','พูดใส่ไมค์ แล้วดูว่าออกเสียงถูกไหม','data-act="speakStart"'],
  ['ฟังและพูด',snd,'ใจ','ฟังจับใจความ',`ฟังบทสนทนาโดยไม่เห็นข้อความ แล้วตอบคำถาม ทำแล้ว ${Object.keys(S.hear||{}).length}/${DIALOGUES.length}`,'data-act="hearNext"'],
  ['ฟังและพูด',snd,'123','ฟังตัวเลข','ราคา เวลา วันที่ ปี เบอร์โทร และคู่ที่สับสน เช่น 13 กับ 30','data-act="numsStart"'],
  ['ฟังและพูด',true,'A B','ตัวอักษรและการสะกด','ฟังชื่อตัวอักษร แล้วฝึกจดชื่อ รหัสจอง และอีเมลที่คนสะกดให้ฟัง',go('abc')],
  ['ฟังและพูด',snd,'r l','แยกเสียงที่คล้ายกัน',`${PAIRS.length} คู่เสียงที่คนไทยมักสับสน เช่น right กับ light`,go('plist')],
  ['ฟังและพูด',snd,'เน้น','เน้นเสียงพยางค์ไหน','ฟังคำ แล้วบอกว่าเสียงหนักอยู่ตรงไหน เช่น hoTEL','data-act="stressStart"'],
  ['ฟังและพูด',snd,'พิมพ์','ฟังแล้วพิมพ์','ฟังประโยค แล้วพิมพ์ตามที่ได้ยิน',quiz('dict')],
  ['อ่านและไวยากรณ์',true,'อ่าน','อ่านเรื่องสั้น',`${READINGS.length} เรื่อง แตะดูความหมายได้ แล้วตอบคำถาม`,go('rlist')],
  ['อ่านและไวยากรณ์',true,'Gr','ไวยากรณ์',`${GRAMMAR.length} บทสั้นๆ อธิบายเป็นภาษาไทย`,go('glist')],
  ['อ่านและไวยากรณ์',true,'I\'d','โครงประโยคใช้บ่อย',`${PATTERNS.length} แบบ เช่น I would like to แล้วเปลี่ยนคำได้เอง`,go('pats')],
  ['อ่านและไวยากรณ์',true,'ผิด?','จุดที่คนไทยมักผิด',`${MISTAKES.length} ประโยค เลือกแบบที่ถูก แล้วดูเหตุผล`,'data-act="mistStart"'],
  ['อ่านและไวยากรณ์',true,'ไม่ ?','เปลี่ยนเป็นปฏิเสธและคำถาม',`${TURNS.length} ข้อ เช่น She likes เป็น Does she like`,'data-act="turnStart"'],
  ['อ่านและไวยากรณ์',true,'V1-3','กริยา 3 ช่อง',`${VERBS.length} คำที่ต้องจำ เช่น go went gone`,go('vlist')],
  ['อ่านและไวยากรณ์',true,'คู่','คำที่ใช้คู่กัน',`${COMBOS.length} ประโยค เช่น ทำการบ้านใช้ do หรือ make`,'data-act="comboStart"'],
  ['อ่านและไวยากรณ์',true,'?','คำที่มักสับสน',`${MIXUPS.length} ประโยค เช่น borrow กับ lend, fun กับ funny`,'data-act="mixupStart"'],
  ['อ่านและไวยากรณ์',true,'< >','คำตรงข้าม',`${OPPOSITES.length} คู่ เช่น cheap กับ expensive`,'data-act="oppStart"'],
  ['อ่านและไวยากรณ์',true,'ly','เลือกรูปของคำ',`${FAMILIES.length} ประโยค เช่น danger, dangerous หรือ dangerously`,'data-act="famStart"'],
  ['เขียนและทดสอบ',true,'__','เติมคำในประโยค','ดูคำแปล แล้วเลือกคำที่หายไป',quiz('gap')],
  ['เขียนและทดสอบ',true,'ภาพ','ดูภาพแล้วเลือกคำ',`${Object.keys(PICS).length} คำที่เห็นเป็นภาพได้ เหมาะกับผู้เริ่มต้น`,quiz('pic')],
  ['เขียนและทดสอบ',true,'ABC','สะกดคำ','ดูความหมายไทย แล้วพิมพ์คำอังกฤษ',quiz('spell')],
  ['เขียนและทดสอบ',true,'เขียน','เขียนประโยค','ดูคำแปล แล้วพิมพ์ทั้งประโยคเป็นอังกฤษ',quiz('write')],
  ['เขียนและทดสอบ',true,'วันนี้','เขียนวันละนิด',`หัวข้อสั้นๆ พร้อมวลีช่วยเริ่ม แล้วเทียบกับตัวอย่าง${S.diary&&S.diary.length?` เขียนแล้ว ${S.diary.length} ครั้ง`:''}`,'data-act="diaryOpen"'],
  ['เขียนและทดสอบ',true,'@','อีเมลตัวอย่าง',`${MAILS.length} แบบ เช่น ลางาน นัดประชุม สมัครงาน คัดลอกไปใช้ได้`,go('mails')],
  ['เขียนและทดสอบ',true,'เรียง','เรียงประโยค','เรียงคำให้เป็นประโยคที่ถูกต้อง','data-act="sentence"'],
  ['เขียนและทดสอบ',true,'สอบ','สอบจบระดับ',`${EXAM_N} ข้อ คำศัพท์ ไวยากรณ์ ฟัง และอ่าน ของระดับ ${S.lv||'A1'}`,'data-act="examStart"'],
  ['เขียนและทดสอบ',true,'10','แบบทดสอบรวม','10 ข้อ ผสมทุกแบบ จากคำที่เรียนแล้ว','data-act="quizAll"']].filter(m=>m[1]);
 return `<section><div class="wrap"><h2>แบบฝึก</h2>${[...new Set(list.map(m=>m[0]))].map(g=>`<h3 class="grp">${g}</h3>${modeCards(list.filter(m=>m[0]===g),g)}`).join('')}</div></section>`;
}

function topic(){
 const t=topicOf(V.topic),list=W.filter(w=>w.t===t.id);
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">กลับ</button></div>
 <h1 style="font-size:34px">${esc(t.th)}</h1><p class="note" style="font-size:15px;margin:4px 0 16px">${esc(t.en)} · ระดับ${esc((LEVELS.find(l=>l.id===t.lv)||{th:''}).th)} (${esc(t.lv)}) · ${list.length} คำ</p>
 <div class="row"><button class="cta" data-act="learn" data-t="${t.id}">เรียนด้วยบัตรคำ</button><button class="cta soft" data-act="quizTopic" data-t="${t.id}">แบบทดสอบหมวดนี้</button><button class="cta soft" data-act="sentence" data-t="${t.id}">เรียงประโยค</button><button class="cta soft spkonly" data-act="topicPlay" data-t="${t.id}">ฟังทั้งหมวด</button><button class="back spkonly" data-act="stopSay">หยุดเสียง</button></div>
 <ul class="wlist">${list.map(w=>{const[l,c]=level(w.id);return `<li>${spk(w.en)}<span class="w"><b>${esc(w.en)}</b> <small class="pos">${ipa(w)} ${esc(w.pos)}</small><span>${esc(w.th)}</span></span><span class="lv ${c}">${l}</span></li>`}).join('')}</ul>
 <p class="note">ตัวอักษรใน / / คือเสียงอ่านแบบอเมริกัน เครื่องหมาย ˈ อยู่หน้าพยางค์ที่ต้องเน้นเสียง</p>
 </div>`;
}

// How many reviews come on each of the next seven days, so nobody is surprised by a big day.
function ahead(){
 if(!learnedCount())return '';
 const t=today(),dn=['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'],c=Array(7).fill(0);
 for(const w of W)if(seen(w.id)){const d=S.words[w.id].due-t;if(d<7)c[Math.max(0,d)]++}
 const max=Math.max(...c,1);
 return `<div class="box" style="margin-top:18px"><b>คำที่จะถึงกำหนดใน 7 วัน</b><div class="days ahead" role="img" aria-label="${c.map((n,i)=>`${i?dn[new Date((t+i)*864e5).getUTCDay()]:'วันนี้'} ${n} คำ`).join(' ')}">${c.map((n,i)=>`<div class="${i?'':'today'}"><span>${n||''}</span><i style="height:${n/max*100}%"></i><span>${i?dn[new Date((t+i)*864e5).getUTCDay()]:'วันนี้'}</span></div>`).join('')}</div></div>`;
}
function review(){
 const d=due();
 return `<div class="panel">
 <h1 style="font-size:34px">ทบทวนคำศัพท์</h1>
 <p class="note" style="font-size:15px">คำที่ตอบถูกบ่อยจะเว้นระยะทบทวนนานขึ้น (1, 2, 4, 7, 15, 30 และ 60 วัน) คำที่ลืมจะกลับมาให้ทบทวนเร็วขึ้น</p>
 ${d.length?`<div class="row" style="margin:14px 0"><button class="cta" data-act="startReview">ทบทวนด้วยบัตรคำ (${Math.min(d.length,ROUND)})</button><button class="cta soft" data-act="quizReview">ทำแบบทดสอบจากคำเหล่านี้</button></div>
 <ul class="wlist">${d.map(w=>`<li>${spk(w.en)}<span class="w"><b>${esc(w.en)}</b><span>${esc(w.th)}</span></span></li>`).join('')}</ul>`
 :`<div class="box" style="margin-top:14px"><b>วันนี้ไม่มีคำที่ต้องทบทวน</b><p class="note" style="font-size:15px;margin:6px 0 12px">${learnedCount()?'คำถัดไปที่ถึงกำหนด: '+nextDueText():'เริ่มเรียนคำใหม่ก่อน แล้วคำเหล่านั้นจะมาอยู่ที่นี่'}</p><button class="cta" data-act="tab" data-v="home">ไปเรียนคำใหม่</button></div>`}
 ${learnedCount()>=5?`<div class="box spkonly" style="margin-top:18px"><b>ฟังทบทวนเฉยๆ</b><p class="note" style="font-size:15px;margin:6px 0 12px">ฟังคำที่เรียนแล้ว ${Math.min(20,learnedCount())} คำพร้อม${thaiVoice()?'ความหมายไทยและ':''}ประโยคตัวอย่าง ตอนเดินทางหรือทำงานบ้าน เปิดหน้าจอไว้</p><div class="row"><button class="cta soft play" data-act="earPlay">เริ่มฟัง</button><button class="cta soft stop" data-act="stopSay">หยุดเสียง</button></div></div>`:''}
 ${slips().length?`<div class="box" style="margin-top:18px"><b>แก้ข้อที่เคยตอบผิด</b><p class="note" style="font-size:15px;margin:6px 0 12px">มี ${slips().length} ข้อจากไวยากรณ์และแบบฝึก ตอบถูกแล้วข้อนั้นจะหายไปจากรายการนี้</p><button class="cta soft" data-act="slipStart">ทำ ${Math.min(10,slips().length)} ข้อ</button></div>`:''}
 ${ahead()}
 ${(()=>{const wk=weak();return wk.length?`<h2 style="margin-top:28px">คำที่ตอบผิดบ่อย</h2><p class="note" style="font-size:15px;margin:-6px 0 10px">ฝึกคำเหล่านี้ซ้ำอีกหน่อย จะจำได้แม่นขึ้น</p><div class="row"><button class="cta soft" data-act="weakFlash">ทบทวนด้วยบัตรคำ (${Math.min(wk.length,10)})</button><button class="cta soft" data-act="weakQuiz">ทำแบบทดสอบ</button></div>
 <ul class="wlist">${wk.slice(0,10).map(w=>`<li>${spk(w.en)}<span class="w"><b>${esc(w.en)}</b><span>${esc(w.th)}</span></span><span class="lv">ผิด ${S.words[w.id].x} ครั้ง</span></li>`).join('')}</ul>`:''})()}
 </div>`;
}
function mine(){
 const list=W.filter(w=>w.t==='mine');
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="words">กลับ</button></div>
 <h1 style="font-size:34px">คำของฉัน</h1><p class="note" style="font-size:15px;margin:4px 0 14px">เพิ่มคำที่เจอในหนังสือ เกม หรือที่ทำงาน แล้วฝึกด้วยบัตรคำและแบบทดสอบได้เหมือนคำอื่น</p>
 <div class="box"><label for="mineText"><b>เพิ่มคำ บรรทัดละคำ</b></label>
 <textarea id="mineText" class="inp" rows="4" autocapitalize="off" autocorrect="off" spellcheck="false" style="font-size:18px;margin-top:8px" placeholder="stapler = ที่เย็บกระดาษ&#10;hang out = ไปเที่ยวเล่น | We hang out on Sundays.">${esc(V.text||'')}</textarea>
 <p class="note">อังกฤษ = ไทย ถ้ามีประโยคตัวอย่างให้ใส่หลังเครื่องหมาย | วางหลายบรรทัดพร้อมกันได้</p>
 <button class="cta" data-act="mineAdd">เพิ่มคำ</button>
 ${V.msg?`<p role="status" style="margin:10px 0 0">${esc(V.msg)}</p>`:''}</div>
 ${list.length?`<div class="row" style="margin:14px 0"><button class="cta" data-act="learn" data-t="mine">เรียนด้วยบัตรคำ</button><button class="cta soft" data-act="quizTopic" data-t="mine">แบบทดสอบ</button><button class="back" data-act="mineCopy">คัดลอกรายการทั้งหมด</button></div>
 <ul class="wlist">${list.map(w=>{const[l,c]=level(w.id),ask=V.del===w.id;return `<li>${spk(w.en)}<span class="w"><b lang="en">${esc(w.en)}</b><span>${esc(w.th)}</span>${w.ex?`<span class="ex" lang="en">${esc(w.ex)}</span>`:''}</span>${ask?'':`<span class="lv ${c}">${l}</span>`}<button class="${ask?'danger':'back'}" data-act="mineDel" data-id="${esc(w.id)}" aria-label="${ask?'ยืนยันลบ':'ลบ'} ${esc(w.en)}">${ask?'ยืนยันลบ':'ลบ'}</button></li>`}).join('')}</ul>`:''}
 </div>`;
}
// The example sentence with its sound and Thai. Words the learner added may have none.
const twinLine=w=>{const l=w.t==='mine'?[]:twins(w.en).filter(x=>byId[x]);return l.length?`<p class="note" style="font-size:15px">ออกเสียงเหมือน: ${l.map(x=>`<span lang="en">${esc(x)}</span> (${esc(mainTh(byId[x]))})`).join(', ')}</p>`:''};
const oppLine=w=>{const l=w.t==='mine'?[]:OPPS.filter(x=>x[1]===w.id).map(x=>byId[x[2]]);return l.length?`<p class="note" style="font-size:15px">ตรงข้าม: ${l.map(o=>`<span lang="en">${esc(o.en)}</span> (${esc(mainTh(o))})`).join(', ')}</p>`:''};
const exLine=(w,keep)=>w.ex?`<p><span lang="en">${esc(w.ex)}</span> ${spk(w.ex)}${keep&&w.t!=='mine'?star(w.ex):''}<em>${esc(w.exth)}</em></p>`:'';
// Other sentences in the app that use a word: from stories, conversations and other words' examples, shortest first.
let corpus=null,byWord=null; // every sentence once, and which sentences hold each word
function moreEx(w){
 if(!corpus){
  const seenEn=new Set();byWord=new Map();
  corpus=READINGS.flatMap(r=>r.lines).concat(DIALOGUES.flatMap(d=>d.lines.map(l=>[l[1],l[2]])),CORE.map(x=>[x.ex,x.exth]),PHRASES.flatMap(g=>g.lines)).filter(([en])=>!seenEn.has(en)&&seenEn.add(en)).sort((a,b)=>a[0].length-b[0].length);
  corpus.forEach(([en],i)=>{for(const x of new Set(en.toLowerCase().match(/[a-z\u00e0-\u00ff'-]+/g)||[])){const l=byWord.get(x);l?l.push(i):byWord.set(x,[i])}});
 }
 const first=w.en.toLowerCase().split(' ')[0],irr=irregOf(w),rx=wordRx(w.en,w.pos,irr);
 return[...new Set(wordForms(first,w.pos,irr).flatMap(f=>byWord.get(f)||[]))].sort((a,b)=>a-b).map(i=>corpus[i]).filter(([en])=>en!==w.ex&&rx.test(en)).slice(0,3);
}
const moreExHtml=w=>`<div class="moreex" tabindex="-1"><b>ประโยคอื่นที่มีคำนี้</b>${moreEx(w).map(([en,th])=>`<p><span lang="en">${esc(en)}</span> ${spk(en)}<em>${esc(th)}</em></p>`).join('')}</div>`;
/* all words, searchable */
function wordRow(w){const[l,c]=level(w.id);return `<li>${spk(w.en)}<span class="w"><b>${esc(w.en)}</b> <small class="pos">${ipa(w)} ${esc(w.pos)}</small><span>${esc(w.th)}</span>${w.ex?`<span class="ex"><span lang="en">${esc(w.ex)}</span>${w.exth?' · '+esc(w.exth):''}</span>`:''}${moreEx(w).length?`<button class="lnk" data-act="exMore" data-id="${esc(w.id)}" aria-label="ประโยคอื่นที่มีคำว่า ${esc(w.en)}">ประโยคอื่น</button>`:''}</span><span class="lv ${c}">${l}</span></li>`}
function wordMatches(q){
 q=q.trim().toLowerCase();const all=V.f?W.filter(w=>level(w.id)[1]===V.f):W;if(!q)return all;
 return all.filter(w=>w.en.toLowerCase().includes(q)||w.th.includes(q)||w.ex.toLowerCase().includes(q));
}
// A long list is built a page at a time, so the tab opens fast on slow phones.
// Ready-to-use sentences that hold what was searched for, so "เช็กอิน" also finds what to say at the counter.
function foundLines(q){
 q=q.trim().toLowerCase();if(q.length<2)return '';
 const thai=/[\u0E00-\u0E7F]/.test(q),rx=thai?null:new RegExp('(^|[^a-z])'+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')),hit=([en,th])=>thai?th.includes(q):rx.test(en.toLowerCase());
 const all=PHRASES.flatMap(g=>g.lines.filter(hit).map(l=>[...l,g])),a=all.slice(0,5);if(!a.length)return '';
 return `<h2 style="margin-top:26px">ประโยคพร้อมใช้ที่ตรงกัน</h2><ul class="wlist">${a.map(([en,th,g])=>`<li>${spk(en)}<span class="w"><b lang="en">${esc(en)}</b><span>${esc(th)}</span></span><button class="back" data-act="phrOpen" data-p="${g.id}" aria-label="เปิดหมวด ${esc(g.th)}">${esc(g.th)}</button></li>`).join('')}</ul>`;
}
// Lessons that explain what was typed: "since", "passive" or "ที่สุด". Titles count first, then what the lesson says.
function foundLessons(q){
 q=q.trim().toLowerCase();if(q.length<2)return '';
 const thai=/[\u0E00-\u0E7F]/.test(q),rx=thai?null:new RegExp('(^|[^a-z])'+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![a-z])'),hit=s=>thai?s.includes(q):rx.test(s.toLowerCase());
 const all=GRAMMAR.map(g=>({en:g.en,th:g.th,more:g.points.map(p=>p[0]).join(' '),b:`data-act="gramOpen" data-g="${g.id}"`,k:'ไวยากรณ์'})).concat(PATTERNS.map(p=>({en:p.en,th:p.th,more:p.note,b:`data-act="patOpen" data-p="${p.id}"`,k:'โครงประโยค'})));
 const top=all.filter(x=>hit(x.en+' '+x.th)),a=top.concat(all.filter(x=>!top.includes(x)&&hit(x.more))).slice(0,4);if(!a.length)return '';
 return `<h2 style="margin-top:26px">บทเรียนที่ตรงกัน</h2><ul class="wlist">${a.map(x=>`<li><span class="w"><b lang="en">${esc(x.en)}</b><span>${esc(x.th)}</span></span><button class="back" ${x.b} aria-label="เปิดบทเรียน ${esc(x.th)}">${x.k}</button></li>`).join('')}</ul>`;
}
const PAGE=60,rowsHtml=l=>l.slice(0,V.n||PAGE).map(wordRow).join(''),moreHtml=l=>l.length>(V.n||PAGE)?`<button class="cta soft" data-act="wordMore">แสดงเพิ่ม (เหลือ ${l.length-(V.n||PAGE)} คำ)</button>`:'';
function words(){
 const list=wordMatches(V.q||''),st=[['','ทั้งหมด'],['l0','ยังไม่เรียน'],['l1','กำลังจำ'],['l2','จำแม่นแล้ว']];
 return `<div class="panel">
 <h1 style="font-size:34px">คำศัพท์ทั้งหมด</h1>
 <div class="row" style="float:none;margin:10px 0"><button class="cta soft" data-act="mineOpen">${S.mine&&S.mine.length?`คำของฉัน (${S.mine.length})`:'เพิ่มคำของฉันเอง'}</button></div>
 <label for="wsearch" class="note" style="font-size:15px">ค้นหาคำอังกฤษ ความหมายไทย หรือเรื่องไวยากรณ์</label>
 <input id="wsearch" class="inp" type="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="เช่น hungry หรือ หิว" value="${esc(V.q||'')}" style="margin-top:6px">
 <div class="seg" role="group" aria-label="กรองตามสถานะ">${st.map(([v,l])=>`<button data-act="wordFilter" data-s="${v}" aria-pressed="${(V.f||'')===v}">${l}</button>`).join('')}</div>
 <p class="note" id="wcount" role="status" style="font-size:14px">${list.length} คำ</p>
 <ul class="wlist" id="wlist">${rowsHtml(list)}</ul><div class="row" id="wmore" style="margin-top:12px">${moreHtml(list)}</div><div id="wles">${foundLessons(V.q||'')}</div><div id="wphr">${foundLines(V.q||'')}</div>
 </div>`;
}
function nextDueText(){
 const ds=W.filter(w=>seen(w.id)).map(w=>S.words[w.id].due).sort((a,b)=>a-b);
 if(!ds.length)return '';const n=ds[0]-today();const c=ds.filter(x=>x===ds[0]).length;
 return `${n===1?'พรุ่งนี้':'อีก '+n+' วัน'} (${c} คำ)`;
}

function bestStreak(){return Math.max(0,...Object.keys(S.days).map(k=>Math.round(Date.parse(k)/864e5)).filter(n=>!S.days[dayKey(n+1)]).map(n=>streakAt(n)))}
function badges(){
 const ln=learnedCount(),ms=mastered(),bs=bestStreak(),goalHit=Object.values(S.days).some(v=>v>=S.goal),gramAll=GRAMMAR.every(g=>S.gram[g.id]===4);
 const all=[
  ['เริ่มต้นแล้ว','เรียนคำแรก',ln>=1],
  ['ถึงเป้าหมาย','ได้ XP ถึงเป้าหมายใน 1 วัน',goalHit],
  ['50 คำ','เรียนครบ 50 คำ',ln>=50],
  ['100 คำ','เรียนครบ 100 คำ',ln>=100],
  ['250 คำ','เรียนครบ 250 คำ',ln>=250],
  ['500 คำ','เรียนครบ 500 คำ',ln>=500],
  ['ครบทุกคำ',`เรียนครบ ${W.length} คำ`,ln>=W.length],
  ['นักเขียน','เขียนวันละนิดครบ 10 ครั้ง',(S.diary||[]).length>=10],
  ['พร้อมออกเดินทาง','จำประโยคพร้อมใช้ได้ 50 ประโยค',Object.keys(S.phr||{}).length>=50],
  ['จำแม่น 50','จำแม่น 50 คำ',ms>=50],
  ['7 วันติด','ฝึกต่อเนื่อง 7 วัน',bs>=7],
  ['30 วันติด','ฝึกต่อเนื่อง 30 วัน',bs>=30],
  ['นักอ่าน',`อ่านครบ ${READINGS.length} เรื่อง`,READINGS.every(r=>S.read[r.id]!==undefined)],
  ['คุยเก่ง',`ฝึกครบ ${DIALOGUES.length} บทสนทนา`,DIALOGUES.every(d=>S.dlg[d.id]!==undefined)],
  ...LEVELS.map(l=>['ผ่าน '+l.id,`สอบจบระดับ ${l.id} ได้ ${EXAM_PASS} ข้อขึ้นไป`,!!(S.exam&&S.exam[l.id]&&S.exam[l.id].s>=EXAM_PASS)]),
  ['ไวยากรณ์ครบ','ได้คะแนนเต็มทุกบทไวยากรณ์',gramAll]];
 // A badge once earned stays, even when new lessons make the course longer.
 for(const b of all)if(S.got&&S.got[b[0]])b[2]=true;
 return all;
}
// Records new badges and says so. The first time, badges earned before this existed are recorded quietly.
function award(){
 const now=badges().filter(b=>b[2]&&!(S.got&&S.got[b[0]])).map(b=>b[0]);if(!now.length)return;
 const quiet=!S.got&&now.length>1;S.got=S.got||{};for(const n of now)S.got[n]=1;
 if(!quiet)setTimeout(()=>toast('ได้เหรียญใหม่: '+now.join(', ')),0);
}
// How far along each level is: the four parts count the same, so 170 words do not drown out ten conversations.
function levelParts(lv){
 const ids=TOPICS.filter(t=>t.lv===lv).map(t=>t.id),w=CORE.filter(x=>ids.includes(x.t)),of=(list,done)=>{const a=list.filter(x=>x.lv===lv);return[a.filter(x=>done[x.id]!==undefined).length,a.length]};
 const parts=[['คำ',w.filter(x=>seen(x.id)).length,w.length],['ไวยากรณ์',...of(GRAMMAR,S.gram)],['บทสนทนา',...of(DIALOGUES,S.dlg)],['เรื่องอ่าน',...of(READINGS,S.read)]].filter(p=>p[2]);
 return{parts,pct:Math.floor(parts.reduce((s,p)=>s+p[1]/p[2],0)/parts.length*100)};
}
function levelBox(){
 const at=Math.max(0,LEVELS.findIndex(l=>l.id===(S.lv||'A1'))),next=LEVELS[at+1],[,done,all]=levelParts(LEVELS[at].id).parts[0],days=Math.ceil((all-done)/setSize());
 return `<div class="box"><b>เส้นทางตามระดับ</b> <span class="note">ตอนนี้เรียนระดับ ${LEVELS[at].id}</span>
 <ul class="tprog lvprog">${LEVELS.map(l=>{const p=levelParts(l.id);return `<li><span><span class="lvb">${l.id}</span> ${esc(l.th)}</span><span class="bar"><b style="width:${p.pct}%"></b></span><span class="note">${p.pct}%</span><small>${p.parts.map(x=>`${x[0]} ${x[1]}/${x[2]}`).join(' · ')}</small><button class="back" data-act="examStart" data-lv="${l.id}">สอบจบระดับ ${l.id}${S.exam&&S.exam[l.id]?` · ดีที่สุด ${S.exam[l.id].s}/${EXAM_N}`:''}</button></li>`}).join('')}</ul>
 ${days>1?`<p class="note" style="margin-top:10px">เหลือคำใหม่ระดับ ${LEVELS[at].id} อีก ${all-done} คำ ถ้าเรียนคำใหม่วันละ ${setSize()} คำ จะครบในประมาณ ${days} วัน</p>`:''}
 ${next&&levelParts(LEVELS[at].id).pct>=80?`<div class="row" style="margin-top:12px"><button class="cta" data-act="setLevel" data-lv="${next.id}">ไประดับ ${next.id} ${esc(next.th)}</button></div>`:''}</div>`;
}
function progressExtras(){
 const t=today(),cells=[];for(let i=29;i>=0;i--){const n=t-i,xp=S.days[dayKey(n)]||0;cells.push({n,xp,c:xp===0?0:xp<S.goal/2?1:xp<S.goal?2:3})}
 let r=0,x=0;for(const v of Object.values(S.words)){r+=v.r;x+=v.x}
 const acc=r+x?Math.round(r/(r+x)*100):null,b=badges();
 return `<div class="box"><b>ฝึกใน 30 วันล่าสุด</b> <span class="note">ต่อเนื่องนานสุด ${bestStreak()} วัน${acc===null?'':` · ตอบถูก ${acc}%`} · ขาดได้ 1 วันใน 7 วัน วันต่อเนื่องไม่หาย</span>
 <div class="heat" role="img" aria-label="ฝึก ${cells.filter(c=>c.xp).length} วัน จาก 30 วัน">${cells.map(c=>`<i class="h${c.c}${c.n===t?' now':''}" title="${dayKey(c.n)}: ${c.xp} XP"></i>`).join('')}</div>
 <div class="legend"><span style="--c:var(--line)">ไม่ได้ฝึก</span><span style="--c:#9fb0ff">ฝึกบ้าง</span><span style="--c:var(--blue)">เกือบถึงเป้า</span><span style="--c:var(--acc)">ถึงเป้า</span></div></div>
 <details class="box"><summary><b>รายหมวด</b> <span class="note">เรียนครบ ${TOPICS.filter(tp=>W.every(w=>w.t!==tp.id||seen(w.id))).length}/${TOPICS.length} หมวด</span></summary><ul class="tprog">${TOPICS.map(tp=>{const all=W.filter(w=>w.t===tp.id),n=all.filter(w=>seen(w.id)).length,m=all.filter(w=>seen(w.id)&&S.words[w.id].box>=3).length;return `<li><span>${esc(tp.th)}</span><span class="bar"><b style="width:${n/all.length*100}%"></b></span><span class="note">${n}/${all.length}${m?` · แม่น ${m}`:''}</span></li>`}).join('')}</ul></details>
 <div class="box"><b>ไวยากรณ์ บทสนทนา และเรื่องอ่าน</b> <span class="note">ทำแล้ว ${GRAMMAR.filter(g=>S.gram[g.id]!==undefined).length}/${GRAMMAR.length} บท · ${DIALOGUES.filter(d=>S.dlg[d.id]!==undefined).length}/${DIALOGUES.length} บทสนทนา · อ่าน ${READINGS.filter(r=>S.read[r.id]!==undefined).length}/${READINGS.length} เรื่อง</span>
 <ul class="tprog">${GRAMMAR.filter(g=>S.gram[g.id]!==undefined).map(g=>`<li><span>${esc(g.th)}</span><span class="bar"><b style="width:${S.gram[g.id]/g.qs.length*100}%"></b></span><span class="note">${S.gram[g.id]}/${g.qs.length}</span></li>`).join('')||'<li class="note">ยังไม่ได้ทำบทไวยากรณ์</li>'}</ul></div>
 <div class="box"><b>เหรียญรางวัล</b> <span class="note">ได้แล้ว ${b.filter(x=>x[2]).length}/${b.length}</span><div class="badges">${b.map(([n,how,ok])=>`<div class="badge${ok?' got':''}"><b>${esc(n)}</b><span>${esc(how)}</span></div>`).join('')}</div></div>`;
}
// A daily reminder in the learner's own calendar. The app itself cannot ring while it is closed.
const remTime=()=>/^([01]\d|2[0-3]):[0-5]\d$/.test(S.rem)?S.rem:'20:00';
function remindTimes(){
 const day=dayKey(today()).replace(/-/g,''),[h,m]=remTime().split(':').map(Number),end=h*60+m+15;
 const f=n=>String(Math.floor(n/60)%24).padStart(2,'0')+String(n%60).padStart(2,'0')+'00';
 const endDay=end>=1440?dayKey(today()+1).replace(/-/g,''):day;
 return [day+'T'+f(h*60+m),endDay+'T'+f(end)];
}
const SITE='https://thiraoof.github.io/english-daily-app/';
function remindLink(){
 const[a,b]=remindTimes(),q=new URLSearchParams({action:'TEMPLATE',text:'ฝึกอังกฤษวันละนิด',details:SITE,dates:a+'/'+b,recur:'RRULE:FREQ=DAILY'});
 try{const z=Intl.DateTimeFormat().resolvedOptions().timeZone;if(z)q.set('ctz',z)}catch(e){}
 return 'https://calendar.google.com/calendar/render?'+q;
}
function remindFile(){
 const[a,b]=remindTimes(),now=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//english-daily-app//TH','BEGIN:VEVENT','UID:english-daily-reminder@thiraoof.github.io','DTSTAMP:'+now,'DTSTART:'+a,'DTEND:'+b,'RRULE:FREQ=DAILY','SUMMARY:ฝึกอังกฤษวันละนิด','DESCRIPTION:'+SITE,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:ฝึกอังกฤษวันละนิด','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
function remindBox(){
 if(AND||window.claude)return '';
 return `<div class="box"><b>เตือนให้ฝึกทุกวัน</b><p class="note" style="font-size:14px;margin:6px 0 10px">เลือกเวลา แล้วเพิ่มลงปฏิทินของคุณ ปฏิทินจะเตือนทุกวันตามเวลานั้น ลบได้ในปฏิทินเมื่อไม่ต้องการแล้ว</p>
 <div class="row"><label for="remTime" class="sr">เวลาเตือน</label><input id="remTime" class="inp" type="time" value="${remTime()}" style="width:auto;margin:0;font-size:18px;padding:8px 12px"><a class="back lnk" href="${esc(remindLink())}" target="_blank" rel="noopener">เพิ่มใน Google ปฏิทิน</a><button class="back" data-act="remindFile">ไฟล์ปฏิทิน (iPhone และอื่นๆ)</button></div></div>`;
}
// Saves text as a file on the device.
function saveFile(name,text,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
// How to put the app on the home screen, for the website only and only while it is open in a browser.
function installHelp(){
 if(AND||window.claude||navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches))return '';
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
 return `<div class="box"><b>ติดตั้งไว้ที่หน้าจอมือถือ</b><p class="note" style="font-size:14px;margin:6px 0 0">${ios?'เปิดหน้านี้ใน Safari แตะปุ่มแชร์ แล้วเลือก "เพิ่มไปยังหน้าจอโฮม"':'แตะปุ่ม "ติดตั้งแอป" ด้านบน ถ้าไม่เห็นปุ่ม ให้เปิดเมนูของเบราว์เซอร์ แล้วเลือกติดตั้งแอปหรือเพิ่มไปที่หน้าจอหลัก'} จะเปิดได้เหมือนแอปทั่วไปและใช้ได้ตอนไม่มีเน็ต${ios?' Safari อาจลบความคืบหน้าของเว็บที่ไม่ได้เปิดนานเกิน 7 วัน การเพิ่มไว้ที่หน้าจอโฮมช่วยลดความเสี่ยงนี้':''}</p></div>`;
}
// The last seven days against the seven before them, in one line.
function weekNote(t){
 const sum=from=>{let xp=0,days=0;for(let i=0;i<7;i++){const v=S.days[dayKey(from-i)]||0;xp+=v;if(v)days++}return{xp,days}};
 const a=sum(t),b=sum(t-7),d=a.xp-b.xp;
 return `ฝึก ${a.days} จาก 7 วัน ได้ ${a.xp} XP`+(b.xp?d>0?` มากกว่า 7 วันก่อนหน้า ${d} XP`:d<0?` 7 วันก่อนหน้าได้ ${b.xp} XP`:' เท่ากับ 7 วันก่อนหน้า':'');
}
// Browsers may clear what a site saves, so once there is a month of work with no copy, say so. Not needed with a Claude account.
const needBackup=()=>!window.claude&&learnedCount()>=30&&today()-(S.bak||0)>=30;
function stats(){
 const t=today(),week=[];
 const dn=['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'];
 for(let i=6;i>=0;i--){const n=t-i,k=dayKey(n);week.push({n,xp:S.days[k]||0,lab:dn[new Date(n*864e5).getUTCDay()]})}
 const max=Math.max(S.goal,...week.map(x=>x.xp));
 const ln=learnedCount(),ms=mastered(),lr=ln-ms,nw=W.length-ln;
 return `<div class="panel">
 <div class="row" style="justify-content:space-between;margin-bottom:14px"><h1 style="font-size:34px">ความคืบหน้า</h1><button class="back" data-act="tab" data-v="settings">ตั้งค่า</button></div>
 ${needBackup()?`<div class="box" style="background:var(--blue2)"><b>เก็บสำเนาความคืบหน้าไว้หน่อยไหม</b><p class="note" style="font-size:15px;margin:6px 0 10px">คุณเรียนไปแล้ว ${learnedCount()} คำ ถ้าเบราว์เซอร์ล้างข้อมูลหรือเปลี่ยนเครื่อง จะได้กู้คืนได้</p><button class="cta" data-act="backup">บันทึกไฟล์สำรอง</button></div>`:''}
 <div class="box"><b>XP 7 วันล่าสุด</b> <span class="note">รวมทั้งหมด ${S.xp} XP</span>
 <div class="days">${week.map(x=>`<div class="${x.n===t?'today':''}"><span>${x.xp||''}</span><i style="height:${x.xp/max*100}%"></i><span>${x.lab}</span></div>`).join('')}</div>
 <p class="note" style="font-size:14px;margin:10px 0 0">${weekNote(t)}</p></div>
 <div class="box"><b>คำศัพท์ ${W.length} คำ</b>
 <div class="split"><b style="width:${ms/W.length*100}%;background:var(--ok)"></b><b style="width:${lr/W.length*100}%;background:var(--acc)"></b></div>
 <div class="legend"><span style="--c:var(--ok)">จำแม่นแล้ว ${ms}</span><span style="--c:var(--acc)">กำลังจำ ${lr}</span><span style="--c:var(--line)">ยังไม่เรียน ${nw}</span></div></div>
 ${levelBox()}
 ${progressExtras()}
 <div class="row">${navigator.share&&!window.claude&&!AND&&S.xp?'<button class="cta soft" data-act="share">แชร์ความคืบหน้า</button>':''}<button class="cta soft" data-act="tab" data-v="settings">ตั้งค่า สำรองข้อมูล และการเตือน</button></div>
 </div>`;
}
/* settings: level, text, sound, goal, reminder, backup */
function settings(){
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="stats">กลับ</button></div>
 <h1 style="font-size:34px;margin-bottom:14px">ตั้งค่า</h1>
 <div class="box"><b>ระดับที่เรียน</b><div class="seg">${LEVELS.map(l=>`<button data-act="setLevel" data-lv="${l.id}" aria-pressed="${(S.lv||'A1')===l.id}">${l.id} ${esc(l.th)}</button>`).join('')}</div>
 <p class="note">คำใหม่และไวยากรณ์ในบทเรียนวันนี้จะเริ่มจากระดับนี้</p><button class="back" data-act="placeStart">วัดระดับ</button></div>
 <div class="box"><b>ขนาดตัวอักษร</b><div class="seg">${[[0,'ปกติ'],[1,'ใหญ่'],[2,'ใหญ่มาก']].map(([v,l])=>`<button data-act="textSize" data-s="${v}" aria-pressed="${(S.big||0)===v}">${l}</button>`).join('')}</div></div>
 ${window.claude?'':`<div class="box"><b>สีหน้าจอ</b><div class="seg">${[['','ตามเครื่อง'],['light','สว่าง'],['dark','มืด']].map(([v,l])=>`<button data-act="theme" data-s="${v}" aria-pressed="${(S.theme||'')===v}">${l}</button>`).join('')}</div></div>`}
 ${hasVoice()?`<div class="box"><b>เสียงในแอป</b><div class="seg">${[['','เปิดเสียง'],['1','โหมดเงียบ']].map(([v,l])=>`<button data-act="quiet" data-s="${v}" aria-pressed="${!!S.quiet===!!v}">${l}</button>`).join('')}</div><p class="note">โหมดเงียบเหมาะกับตอนอยู่บนรถหรือในที่ประชุม จะไม่มีเสียงและไม่มีข้อที่ต้องฟัง</p></div>`:''}
 <div class="box spkonly"><b>ความเร็วเสียงอ่าน</b><div class="seg">${[[0.7,'ช้า'],[0.9,'ปกติ'],[1,'เร็ว']].map(([r,l])=>`<button data-act="rate" data-r="${r}" aria-pressed="${S.rate===r}">${l}</button>`).join('')}</div>${voiceBox()}</div>
 <div class="box"><b>เป้าหมาย XP ต่อวัน</b><div class="seg">${[30,50,100,150].map(g=>`<button data-act="goal" data-g="${g}" aria-pressed="${S.goal===g}">${g} XP</button>`).join('')}</div>
 <p class="note">ตอบถูกข้อละ 10 XP · เรียนบัตรคำใบละ 5 XP</p></div>
 <div class="box"><b>จำนวนคำต่อบทเรียน</b><div class="seg">${SETS.map(n=>`<button data-act="setCards" data-n="${n}" aria-pressed="${setSize()===n}">${n} คำ</button>`).join('')}</div>
 <p class="note">ใช้กับบทเรียนวันนี้และบัตรคำของแต่ละหมวด วันไหนไม่ค่อยมีเวลา เลือก 5 คำก็พอ</p></div>
 <details class="box"><summary><b>วิธีใช้แอปให้ได้ผล</b></summary><ul style="margin:10px 0 0;padding-left:20px;display:grid;gap:8px">
 <li>ทำแผนวันนี้ให้ครบ 3 ข้อ ใช้เวลาไม่นาน และทำทุกวันดีกว่าทำเยอะวันเดียว</li>
 <li>บนบัตรคำ ลองนึกคำตอบก่อนพลิก แล้วกดตามจริง คำที่กดว่ายังไม่รู้จะกลับมาให้ทวนเร็วขึ้น</li>
 <li>คำที่จำได้จะเว้นระยะนานขึ้นเอง ตั้งแต่ 1 วันไปจนถึง 60 วัน</li>
 <li>ฟังแล้วพูดตามออกเสียงทุกครั้ง จะจำได้ดีกว่าอ่านอย่างเดียว</li>
 <li>เพิ่มคำที่เจอในชีวิตจริงได้ที่แท็บคำศัพท์ แล้วฝึกปนกับคำอื่น</li></ul></details>
 ${installHelp()}
 ${remindBox()}
 <div class="box"><b>การบันทึก</b><p class="note" style="font-size:14px;margin:6px 0 0">${docRef?'ความคืบหน้าบันทึกไว้กับบัญชี Claude ของคุณ เปิดจากคอมหรือมือถือก็ต่อจากเดิมได้':'ความคืบหน้าบันทึกไว้ในเครื่องนี้ ถ้าจะย้ายเครื่องหรือล้างเบราว์เซอร์ ให้สำรองไว้ก่อน'}</p>
 <div class="row" style="margin-top:12px">${window.claude?'':'<button class="back" data-act="backup">บันทึกไฟล์สำรอง</button>'}<button class="back" data-act="copyBackup">คัดลอกรหัสสำรอง</button><button class="back" data-act="restoreOpen">กู้คืนจากไฟล์หรือรหัส</button></div>
 ${V.restore?`<div class="box" style="margin-top:10px;box-shadow:none;background:var(--blue2)"><label for="restoreText"><b>วางรหัสสำรอง</b></label><textarea id="restoreText" class="inp" rows="3" style="font:14px monospace" placeholder="วางรหัสที่คัดลอกไว้"></textarea><div class="row" style="margin-top:8px"><button class="cta" data-act="restoreText">กู้คืน</button><label class="back" style="display:inline-flex;align-items:center;cursor:pointer">เลือกไฟล์สำรอง<input type="file" id="restoreFile" accept=".json,application/json" hidden></label><button class="back" data-act="restoreClose">ยกเลิก</button></div></div>`:''}
 ${V.msg?`<p class="note" role="status" style="font-size:14px">${esc(V.msg)}</p>`:''}
 ${(()=>{const o=safeCopy();return o&&!V.confirmReset?`<p class="note" style="font-size:14px;margin:12px 0 6px">มีสำเนาก่อนล้างหรือกู้คืนครั้งล่าสุด: ${Object.keys(o.words).length} คำ ${o.xp} XP</p><button class="back" data-act="undoReplace">กลับไปใช้สำเนานี้</button>`:''})()}
 ${V.confirmReset?`<div class="confirm"><b>ล้างความคืบหน้าทั้งหมด?</b><p class="note" style="margin:4px 0 10px">XP วันต่อเนื่อง และสถานะคำศัพท์จะหายทั้งหมด แอปเก็บสำเนาล่าสุดไว้ในเครื่องนี้หนึ่งชุด เผื่อเปลี่ยนใจ</p><div class="row"><button class="danger" data-act="doReset">ล้างเลย</button><button class="back" data-act="noReset">ยกเลิก</button></div></div>`
 :`<button class="back" style="margin-top:12px" data-act="askReset">ล้างความคืบหน้า</button>`}</div>
 </div>`;
}

/* Choice drills: verbs and common mistakes share one screen.
   items: {id,label,prompt,en,opts,ans,why}. S[store] keeps the ids answered right last time. */
const passed=(store,id)=>!!(S[store]&&S[store][id]);
function startDrill(store,pool,make,count,total,again){
 const left=pool.filter(x=>!passed(store,x[0])),done=pool.filter(x=>passed(store,x[0]));
 V={view:'drill',store,total,again,items:shuffle(left).concat(shuffle(done)).slice(0,count).map(make),i:0,score:0,pick:null};render();
}
function drill(){
 const n=V.items.length;
 if(V.finished)return finish(`<h2>ตอบถูก</h2><div class="big">${V.score}/${n}</div><p>+${V.score*10} XP</p><p class="note" style="font-size:15px">${V.slip?slips().length?`ยังเหลือข้อที่ต้องแก้อีก ${slips().length} ข้อ`:'แก้ครบทุกข้อแล้ว เก่งมาก':`ผ่านแล้ว ${Object.keys(S[V.store]||{}).length} จาก ${V.total} ข้อ`}</p>`,V.slip&&!slips().length?[]:[`<button class="cta" data-act="${V.again}">ทำอีกรอบ</button>`]);
 const q=V.items[V.i],ok=V.pick===q.ans;
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">ออก</button><div class="prog bar"><b style="width:${V.i/n*100}%"></b></div><span class="count">ข้อ ${V.i+1}/${n}</span></div>
 <div class="q"><div class="label">${esc(q.label)}</div>${q.en?`<div class="${q.sent?'thq':'en'}" lang="en">${esc(q.en)}${q.hear?' '+spk(q.en):''}</div>`:''}<div class="${q.en?'note':'thq'}"${q.en?' style="font-size:16px"':''}>${esc(q.prompt)}</div>
 <div class="opts">${q.opts.map((o,i)=>`<button class="opt ${V.pick?(o===q.ans?'right':o===V.pick?'wrong':''):''}" data-act="drillAns" data-i="${i}" ${V.pick?'disabled':''}${q.hear?'':' lang="en"'}><kbd>${i+1}</kbd>${esc(o)}</button>`).join('')}</div>
 ${V.pick?`<div class="fb ${ok?'ok':'no'}"><b>${ok?'ถูกต้อง +10 XP':'ยังไม่ถูก คำตอบคือ '+(q.hear?esc(q.ans):'')}</b><p><span lang="en">${esc(q.full)}</span> ${spk(q.full)}</p>${q.why?`<p>${esc(q.why)}</p>`:''}</div><div class="row" style="margin-top:14px"><button class="cta" data-act="drillNext" id="nextBtn">${V.i+1<n?'ข้อต่อไป':'ดูผล'}</button></div>`:''}</div></div>`;
}
// One question about a verb: its past form or its participle, against the usual wrong guesses.
function verbQ(v){
 const[b,p2,p3,th]=v,k=b==='be'?2:1+(Math.random()*2|0),ans=v[k];
 const pool=[guessEd(b),v[3-k].split('/')[0],b,b+'en',b+'t'].filter((x,i,a)=>x!==ans&&a.indexOf(x)===i&&!(/get$/.test(b)&&/got$/.test(x)&&k===2)); // British English also says "have got"
 return{id:b,label:`กริยาช่องที่ ${k+1} ของคำนี้คือ`,en:b,prompt:th,opts:shuffle([ans,pool[0],pool[1]]),ans,full:`${b}, ${p2.replace('/',' or ')}, ${p3}`,why:b==='read'?'เขียนเหมือนกันทั้งสามช่อง แต่ช่องที่ 2 และ 3 ออกเสียงว่า เรด':''};
}
// The verb in a sentence, against its other forms.
function verbSentQ([b,s,ans,th,why]){
 const v=VERBS.find(x=>x[0]===b),wrong=[b,...v[1].split('/'),v[2],guessEd(b)].filter((x,i,a)=>x!==ans&&a.indexOf(x)===i).slice(0,2);
 return{id:b,sent:1,label:'เติมกริยาให้ถูกช่อง',prompt:th,en:s.replace('___','_____')+` (${b})`,opts:shuffle([ans,...wrong]),ans,full:s.replace('___',ans),why};
}
// A sentence with a gap and three choices, the right one first in the data.
// Every kind of question the app can ask again after a miss: its items and how to make a question of one.
const mistQ=m=>({id:m[0],label:'ประโยคไหนถูก',prompt:m[1],opts:shuffle(m.slice(2,4)),ans:m[2],full:m[2],why:m[4]});
const gramQ=q=>({id:q[0],sent:1,label:'เลือกคำที่เติมในช่องว่างได้ถูกต้อง',prompt:'',en:q[0].replace('___','_____'),opts:shuffle(q[1]),ans:q[2],full:q[0].replace('___',q[2]),why:q[3]});
// Every pair both ways: [id, word, its opposite, subject].
const oppQ=([id,a,b,f])=>{
 const p=byId[b].pos[0],also=OPPS.filter(x=>x[1]===a).map(x=>x[2]),pool=OPPS.filter(x=>x[3]!==f&&!also.includes(x[1])&&!alike(byId[x[1]],byId[b])&&!alike(byId[x[1]],byId[a])),wrong=[];
 for(const x of shuffle(pool.filter(x=>byId[x[1]].pos[0]===p)).concat(shuffle(pool)))if(wrong.length<3&&!wrong.includes(x[1]))wrong.push(x[1]);
 return {id,label:'คำไหนตรงข้ามกับคำนี้',en:a,prompt:byId[a].th,opts:shuffle([b,...wrong]),ans:b,full:a+', '+b,why:`${b} แปลว่า ${byId[b].th}`}};
const turnQ=([id,s,th,o,why])=>({id,sent:1,label:id[0]==='n'?'ทำเป็นประโยคปฏิเสธ':'ทำเป็นประโยคคำถาม',en:s,prompt:th,opts:shuffle(o),ans:o[0],full:o[0],why});
const AGAIN={mailq:()=>[MAILQ,gapQ('เติมคำในอีเมล')],turn:()=>[TURNS,turnQ],opp:()=>[OPPS,oppQ],mist:()=>[MISTAKES,mistQ],verb:()=>[VERBS,verbQ],vsent:()=>[VERB_SENTS,verbSentQ],combo:()=>[COMBOS,gapQ('คำไหนใช้คู่กัน')],mixup:()=>[MIXUPS,gapQ('คำไหนถูก')],fam:()=>[FAMILIES,gapQ('เลือกรูปที่ถูกของคำ')],gq:()=>[GRAMMAR.flatMap(allQs),gramQ]};
// Keeps a missed question until it is answered right; the oldest go first when there are too many.
function slip(st,id,ok){
 if(!AGAIN[st])return;const k=st+'|'+id,m=S.slip=S.slip||{};delete m[k];
 if(!ok){m[k]=1;const all=Object.keys(m);if(all.length>200)delete m[all[0]]}
}
function slips(){
 const pools={};
 return Object.keys(S.slip||{}).map(k=>{const i=k.indexOf('|'),st=k.slice(0,i),id=k.slice(i+1);if(!AGAIN[st])return null;const[list,make]=pools[st]||(pools[st]=AGAIN[st]()),x=list.find(y=>y[0]===id);return x&&{st,make:()=>({...make(x),st})}}).filter(Boolean);
}
const gapQ=label=>([id,s,o,th,why])=>({id,sent:1,label,prompt:th,en:s.replace('___','_____'),opts:shuffle(o),ans:o[0],full:s.replace('___',o[0]),why});
function vlist(){
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">กลับ</button></div>
 <h1 style="font-size:34px">กริยา 3 ช่อง</h1><p class="note" style="font-size:15px;margin:4px 0 14px">กริยาที่เปลี่ยนรูปและต้องจำ ${VERBS.length} คำ ช่องที่ 2 ใช้เล่าเรื่องที่ผ่านไปแล้ว ช่องที่ 3 ใช้หลัง have และในประโยคถูกกระทำ</p>
 <div class="row" style="margin-bottom:14px"><button class="cta" data-act="verbStart">ฝึก 10 ข้อ</button><button class="cta soft" data-act="vsentStart">ฝึกในประโยค 8 ข้อ</button><span class="note" style="font-size:14px">ผ่านแล้ว ${Object.keys(S.verb||{}).length}/${VERBS.length}</span></div>
 <ul class="wlist verbs">${VERBS.map(([b,p,q,th])=>`<li>${spk(b==='read'?'read, red, red':`${b}, ${p.replace('/',' or ')}, ${q}`)}<span class="w"><b lang="en">${b} · ${p.replace('/',' / ')} · ${q}</b><span>${esc(th)}</span></span>${passed('verb',b)?'<span class="lv l2">ผ่านแล้ว</span>':''}</li>`).join('')}</ul></div>`;
}
/* sounds that are easy to mix up */
const pairWord=([w,th])=>`<span>${spk(w)}<b lang="en">${esc(w)}</b><small>${esc(th)}</small></span>`;
function plist(){
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">กลับ</button></div>
 <h1 style="font-size:34px">แยกเสียงที่คล้ายกัน</h1><p class="note" style="font-size:15px;margin:4px 0 14px">แตะฟังทีละคู่ก่อน แล้วฝึกฟังว่าได้ยินคำไหน ตอบถูกข้อละ 10 XP</p>
 <div class="row" style="margin-bottom:14px"><button class="cta" data-act="pairStart" data-p="all">ฝึกรวมทุกเสียง 10 ข้อ</button></div>
 <details class="box"><summary><b>เสียงท้าย -ed และ -s</b> <span class="note">walked, played, wanted</span></summary>
 <p style="margin:8px 0 6px">-ed และ -s ออกเสียงได้สามแบบ ขึ้นกับเสียงสุดท้ายของคำ</p>
 <ul style="margin:0 0 12px;padding-left:20px;display:grid;gap:6px"><li>หลังเสียงไม่ก้อง เช่น k p f ใช้ /t/ หรือ /s/: walked, books</li><li>หลังสระและเสียงก้อง เช่น n l g ใช้ /d/ หรือ /z/: played, dogs</li><li>หลัง t d ใช้ /ɪd/: wanted และหลัง s sh ch x ใช้ /ɪz/: buses เพิ่มมาอีกหนึ่งพยางค์</li></ul>
 <button class="cta" data-act="endsStart">ฝึกเสียงท้าย 10 ข้อ</button></details>
 ${PAIRS.map(g=>`<details class="box"><summary><b lang="en">${esc(g.en)}</b> <span class="note">${esc(g.th)}</span></summary><p style="margin:8px 0 12px">${esc(g.tip)}</p>
 ${g.pairs.map(([a,ta,b,tb])=>`<div class="pairs">${pairWord([a,ta])}${pairWord([b,tb])}</div>`).join('')}
 <button class="cta" data-act="pairStart" data-p="${g.id}">ฝึกเสียงนี้</button></details>`).join('')}</div>`;
}
/* listening for numbers */
function nums(){
 if(V.finished)return finish(`<h2>${V.pairs?'แยกเสียงถูก':V.abc?'ฟังการสะกดถูก':'ฟังตัวเลขถูก'}</h2><div class="big">${V.score}/${V.items.length}</div><p>+${V.score*10} XP</p>`,[V.pairs?`<button class="cta" data-act="pairStart" data-p="${V.pairs}">ฟังอีกรอบ</button><button class="cta soft" data-act="tab" data-v="plist">เสียงอื่น</button>`:V.abc?`<button class="cta" data-act="abcStart">ฟังอีกรอบ</button><button class="cta soft" data-act="tab" data-v="abc">ดูตัวอักษร</button>`:`<button class="cta" data-act="numsStart">ฟังอีกรอบ</button>`]);
 const it=V.items[V.i],n=V.items.length;
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">ออก</button><div class="prog bar"><b style="width:${V.i/n*100}%"></b></div><span class="count">ข้อ ${V.i+1}/${n}</span></div>
 <div class="q"><div class="label">${it.label}</div><div class="listen">${spkQ(it.say)}<span class="note" style="font-size:15px">แตะเพื่อฟังอีกครั้ง</span></div>
 ${it.opts?`<div class="opts two">${it.opts.map((o,i)=>`<button class="opt ${V.answered?(o===it.ans?'right':o===V.pick?'wrong':''):''}" data-act="numsAns" data-i="${i}" ${V.answered?'disabled':''}><kbd>${i+1}</kbd>${o}</button>`).join('')}</div>`
 :`<form data-form="nums"><input class="inp" id="spell" ${V.abc?`inputmode="${it.email?'email':'text'}" autocapitalize="off" autocorrect="off" spellcheck="false" lang="en"`:'inputmode="numeric"'} autocomplete="off" enterkeyhint="go" aria-label="${it.label}" ${V.answered?'disabled':''} value="${esc(V.typed||'')}"><div class="row" style="margin-top:10px">${V.answered?'':'<button class="cta" type="submit">ตรวจคำตอบ</button><button class="back" type="button" data-act="numsSkip">ไม่รู้</button>'}</div></form>`}
 ${V.answered?`<div class="fb ${V.ok?'ok':'no'}"><b>${V.ok?'ถูกต้อง +10 XP':'ยังไม่ถูก คำตอบคือ '+esc(numShow(it))}</b>${it.both?`<div class="pairs">${it.both.map(pairWord).join('')}</div>${V.ok?'':`<p>${esc(it.tip)}</p>`}`:`<p lang="en">${esc(it.say)}</p>${it.tip&&!V.ok?`<p>${esc(it.tip)}</p>`:''}`}</div><div class="row" style="margin-top:14px"><button class="cta" data-act="numsNext" id="nextBtn">${V.i+1<n?'ข้อต่อไป':'ดูผล'}</button></div>`:''}</div></div>`;
}
const numShow=it=>it.k==='price'?(+it.ans).toLocaleString('en-US'):it.k==='phone'?it.ans.replace(/(...)(...)(....)/,'$1-$2-$3'):it.ans;
function numCheck(ok){
 const it=V.items[V.i];V.answered=true;V.ok=ok;if(ok){V.score++;addXP(10);persist()}
 rerender();feedback(ok,ok?'ถูกต้อง':'ยังไม่ถูก คำตอบคือ '+numShow(it));if(!ok)say(it.say);
 const b=document.getElementById('nextBtn');if(b)b.focus();
}
/* Finding the right level: four questions for each level, going up while three or more are right. */
// Six questions a level. Five right moves up; the second miss settles it, so nobody sits through questions far above them.
const PLACE_N=6;
function placeSet(lv){
 const inLv=w=>topicOf(w.t).lv===lv;
 const words=shuffle(CORE.filter(inLv)).slice(0,PLACE_N/2).map(w=>({w,opts:pickOpts(w,'th'),ans:w.th}));
 const gram=shuffle(GRAMMAR.filter(g=>g.lv===lv)).slice(0,PLACE_N/2).map(g=>{const a=allQs(g),q=a[Math.random()*a.length|0];return {q:q[0],opts:shuffle(q[1]),ans:q[2]}});
 return shuffle([...words,...gram]);
}
function place(){
 if(V.finished){const l=LEVELS.find(x=>x.id===S.lv);
  return `<div class="panel"><div class="q done"><h2>ระดับที่เหมาะกับคุณ</h2><div class="big">${l.id}</div><p><b>${esc(l.th)}</b><br>${esc(l.note)}</p><p class="note" style="font-size:15px">เปลี่ยนระดับได้ทุกเมื่อในหน้าตั้งค่า</p>
  <div class="row" style="justify-content:center;margin-top:18px"><button class="cta" data-act="learnNext">เริ่มเรียนคำแรก</button><button class="cta soft" data-act="tab" data-v="home">กลับหน้าแรก</button></div></div></div>`}
 const q=V.qs[V.i],n=V.st*PLACE_N+V.i;
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">ออก</button><div class="prog bar"><b style="width:${n/(PLACE_N*LEVELS.length)*100}%"></b></div><span class="count">ข้อ ${n+1}</span></div>
 <p class="note" style="margin:0 0 8px">วัดระดับ ${LEVELS[V.st].id} · ไม่เกิน ${PLACE_N*LEVELS.length} ข้อ ไม่รู้ก็กดไม่แน่ใจได้เลย</p>
 <div class="q"><div class="label">${q.w?'คำนี้แปลว่าอะไร':'เลือกคำที่เติมในช่องว่างได้ถูกต้อง'}</div>
 ${q.w?`<div class="en">${esc(q.w.en)}</div>`:`<div class="thq" lang="en" style="font-family:Prompt,sans-serif">${esc(q.q).replace('___','<span class="blank">_____</span>')}</div>`}
 <div class="opts">${q.opts.map((o,i)=>`<button class="opt" data-act="placeAns" data-i="${i}"><kbd>${i+1}</kbd>${esc(o)}</button>`).join('')}</div>
 <div class="row" style="margin-top:14px"><button class="back" data-act="placeAns" data-i="-1">ไม่แน่ใจ</button></div></div></div>`;
}
/* A test at the end of a level: twenty questions on everything in it, answers shown only at the end. */
const EXAM_PASS=16,PARTS={w:'คำศัพท์',g:'ไวยากรณ์',r:'ตอบในบทสนทนา',l:'ฟัง',s:'อ่าน'};
function examSet(lv){
 const inLv=x=>x.lv===lv,one=a=>a[Math.random()*a.length|0],words=shuffle(CORE.filter(w=>topicOf(w.t).lv===lv)),st=one(READINGS.filter(inLv));
 const wq=words.slice(0,6).map((w,i)=>i%2?{p:'w',w,ask:'คำไหนแปลว่า',big:w.th,opts:pickOpts(w,'en'),ans:w.en,en:1}:{p:'w',w,ask:'คำนี้แปลว่าอะไร',big:w.en,bigEn:1,opts:pickOpts(w,'th'),ans:w.th});
 const gq=shuffle(GRAMMAR.filter(inLv)).slice(0,5).map(g=>{const q=one(allQs(g));return{p:'g',go:['gramOpen','g',g.id,'บทเรียนนี้'],ask:'เลือกคำที่เติมในช่องว่างได้ถูกต้อง',big:q[0],bigEn:1,opts:shuffle(q[1]),ans:q[2],why:q[3],en:1}});
 const rq=shuffle(DIALOGUES.filter(inLv)).slice(0,3).map(d=>{const at=one(bPos(d).filter(i=>i>0));return{p:'r',go:['dlgOpen','d',d.id,'บทสนทนานี้'],ask:'ควรตอบว่าอะไร',big:d.lines[at-1][1],bigEn:1,opts:dlgOrder(d,at),ans:d.lines[at][1],en:1}});
 const pool=words.filter(w=>w.ex&&w.exth),lq=pool.slice(6,9).map((w,i)=>({p:canSpeak()?'l':'r',ask:canSpeak()?'ฟังประโยค แล้วเลือกความหมาย':'ประโยคนี้แปลว่าอะไร',say:canSpeak()?w.ex:'',big:canSpeak()?'':w.ex,bigEn:1,opts:shuffle([w.exth,pool[9+i*2].exth,pool[10+i*2].exth]),ans:w.exth,line:w.ex}));
 const sq=st.qs.map(q=>({p:'s',go:['readOpen','r',st.id,'เรื่องนี้'],ask:'อ่านเรื่อง แล้วตอบคำถาม',story:st.id,big:q[0],bigEn:1,opts:shuffle(q[1]),ans:q[2],why:q[3],en:1}));
 return[...wq,...gq,...rq,...lq,...sq];
}
function exam(){
 const n=V.qs.length;
 if(V.finished){
  const pass=V.ok>=EXAM_PASS,next=LEVELS[LEVELS.findIndex(l=>l.id===V.lv)+1],bad=V.qs.filter(q=>q.got!==q.ans);
  const rows=Object.keys(PARTS).map(k=>[PARTS[k],V.qs.filter(q=>q.p===k)]).filter(r=>r[1].length);
  return `<div class="panel"><div class="q done"><h2>${pass?`สอบผ่านระดับ ${V.lv} แล้ว`:'ยังไม่ผ่าน อีกนิดเดียว'}</h2><div class="big">${V.ok}/${n}</div><p>${pass?'เก่งมาก':`ต้องได้ ${EXAM_PASS} ข้อขึ้นไป ลองทวนส่วนที่ผิดแล้วกลับมาสอบใหม่ได้เสมอ`} +${V.ok*5} XP</p>
  <div class="row" style="justify-content:center;margin-top:18px">${pass&&next&&S.lv!==next.id?`<button class="cta" data-act="setLevel" data-lv="${next.id}">ไประดับ ${next.id} ${esc(next.th)}</button>`:''}<button class="cta${pass?' soft':''}" data-act="examStart" data-lv="${V.lv}">สอบอีกครั้ง ข้อใหม่</button><button class="cta soft" data-act="tab" data-v="home">กลับหน้าแรก</button></div></div>
  <div class="box"><b>คะแนนแต่ละส่วน</b><ul class="tprog">${rows.map(([t,a])=>{const r=a.filter(q=>q.got===q.ans).length;return `<li><span>${t}</span><span class="bar"><b style="width:${r/a.length*100}%"></b></span><span class="note">${r}/${a.length}</span></li>`}).join('')}</ul></div>
  ${bad.length?`<div class="box"><b>ข้อที่ผิด</b><ul class="exbad">${bad.map(q=>`<li><span${q.bigEn?' lang="en"':''}>${esc(q.big||q.line)}</span><b${q.en?' lang="en"':''}>${esc(q.ans)}</b>${q.why?`<small>${esc(q.why)}</small>`:''}${q.go?`<button class="back" data-act="${q.go[0]}" data-${q.go[1]}="${q.go[2]}">เปิด${q.go[3]}</button>`:''}</li>`).join('')}</ul></div>`:''}</div>`}
 const q=V.qs[V.i],s=q.story&&READINGS.find(x=>x.id===q.story);
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">ออก</button><div class="prog bar"><b style="width:${V.i/n*100}%"></b></div><span class="count">ข้อ ${V.i+1}/${n}</span></div>
 <p class="note" style="margin:0 0 8px">สอบจบระดับ ${V.lv} · ${PARTS[q.p]} · ดูเฉลยตอนจบ</p>
 ${s?`<div class="q" style="margin-bottom:14px"><p class="note" style="margin:0 0 6px">${esc(s.th)}</p><p lang="en" style="margin:0;font-size:18px;line-height:1.7">${s.lines.map(l=>esc(l[0])).join(' ')}</p></div>`:''}
 <div class="q"><div class="label">${q.ask}</div>
 ${q.say?`<div class="listen"><button class="spk" data-act="say" data-t="${esc(q.say)}" aria-label="ฟังประโยค">${SPK}</button><span class="note" style="font-size:15px">แตะเพื่อฟังซ้ำ</span></div>`:`<div class="thq"${q.bigEn?' lang="en"':''} style="font-family:Prompt,sans-serif;font-size:26px">${esc(q.big).replace('___','<span class="blank">_____</span>')}</div>`}
 <div class="opts">${q.opts.map((o,i)=>`<button class="opt" data-act="examAns" data-i="${i}"${q.en?' lang="en"':''}><kbd>${i+1}</kbd>${esc(o)}</button>`).join('')}</div></div></div>`;
}
/* flashcards */
// Thai first only works for words met before; a new word always shows its English.
const thaiFirst=()=>!!S.rev&&seen(V.list[V.i]);
// Reads the word on the card when that is turned on, but never before the learner has tried to recall it.
function cardVoice(){if(S.auto&&V.view==='flash'&&!V.finished&&(V.shown||!thaiFirst()))say(byId[V.list[V.i]].en)}
function startFlash(list,label){
 V={view:'flash',list:list.map(w=>w.id),i:0,shown:false,label,res:[0,0,0]};render();cardVoice();
}
function flash(){
 if(V.finished)return finish(`<h2>เรียนครบ ${new Set(V.list).size} คำแล้ว</h2><p>จำได้ ${V.res[2]} · พอจำได้ ${V.res[1]} · ยังไม่รู้ ${V.res[0]}</p>`,[V.topic?`<button class="cta" data-act="quizTopic" data-t="${V.topic}">ทำแบบทดสอบต่อ</button>`:`<button class="cta" data-act="quizList">ทำแบบทดสอบจากคำชุดนี้</button>`,V.review&&due().length?`<button class="cta soft" data-act="startReview">ทบทวนต่ออีก ${Math.min(due().length,ROUND)} คำ</button>`:'',V.daily&&nextGrammar()?`<button class="cta soft" data-act="gramOpen" data-g="${nextGrammar().id}">ไวยากรณ์วันนี้: ${esc(nextGrammar().th)}</button>`:'']);
 const w=byId[V.list[V.i]],th1=thaiFirst();
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">ออก</button><div class="prog bar"><b style="width:${V.i/V.list.length*100}%"></b></div><span class="count">${V.i+1}/${V.list.length}</span></div>
 <p class="note" style="margin:0 0 8px">${esc(V.label)}</p>
 <div class="flash" data-act="flip">
  ${th1&&!V.shown?`<div class="thq">${esc(w.th)}</div><div class="pos">${esc(w.pos)}</div>`:`${spk(w.en)}
  <div class="en">${esc(w.en)}</div><div class="pos">${ipa(w)} ${esc(w.pos)}</div>`}
  ${V.shown?`<div class="reveal" tabindex="-1">${picOf(w)?`<div class="pic" aria-hidden="true">${picOf(w)}</div>`:''}<div class="th">${esc(w.th)}</div>${exLine(w,true)}${oppLine(w)}${twinLine(w)}</div>`:`<div class="hint">${th1?'ลองพูดคำภาษาอังกฤษก่อน แล้วแตะการ์ดเพื่อดูคำตอบ':'ลองนึกความหมายก่อน แล้วแตะการ์ดเพื่อดูคำแปล'}</div>`}
 </div>
 ${V.shown?`<div class="grades"><button class="g0" data-act="grade" data-q="0">ยังไม่รู้</button><button class="g1" data-act="grade" data-q="1">พอจำได้</button><button class="g2" data-act="grade" data-q="2">จำได้แล้ว</button></div>`:`<div class="grades" style="grid-template-columns:1fr"><button class="cta" data-act="flip">${th1?'ดูคำตอบ':'ดูคำแปล'}</button></div>`}
 ${V.shown&&moreEx(w).length?`<p style="margin:10px 0 0"><button class="lnk" data-act="exMore" data-id="${esc(w.id)}">ดูประโยคอื่นที่มีคำนี้</button></p>`:''}
 <div class="row fopts">${V.undo&&V.i>0?'<button class="back" data-act="flashUndo">แก้ใบที่แล้ว</button>':''}<button class="back spkonly" data-act="flashOpt" data-k="auto" aria-pressed="${!!S.auto}">อ่านคำให้ฟังเอง</button><button class="back" data-act="flashOpt" data-k="rev" aria-pressed="${!!S.rev}">ถามจากไทยเป็นอังกฤษ</button></div>
 </div>`;
}

/* quiz */
function playQ(q){if(!q)return;if(q.ty==='listen')say(byId[q.id].en);if(q.ty==='dict')say(byId[q.id].ex)}
// Only the course's own words have pictures; a learner's own word with the same spelling may mean something else.
const picOf=w=>w.t!=='mine'&&Object.prototype.hasOwnProperty.call(PICS,w.en)?PICS[w.en]:'';
// The main Thai meaning, without notes. Words that share it would both be right, so they never appear together.
const mainTh=w=>w.th.replace(/\(.*?\)/g,'').split(',')[0].trim();
// "เริ่ม" and "เริ่มต้น", or "ฉลาด" and "ฉลาดหลักแหลม", are the same answer to a learner.
const alike=(a,b)=>{a=mainTh(a);b=mainTh(b);return a.includes(b)||b.includes(a)};
function pickOpts(w,key,skip=[]){
 const ok=x=>x.id!==w.id&&!skip.includes(x.en),same=shuffle(W.filter(x=>x.t===w.t&&ok(x))),other=shuffle(W.filter(x=>x.t!==w.t&&ok(x)));
 const d=[];for(const x of same.concat(other)){if(d.length===3)break;if(!alike(x,w)&&!d.some(y=>alike(x,y)))d.push(x)}
 return shuffle(d.concat(w)).map(x=>x[key]);
}
// The example sentence with the word taken out, as [before, after, the word as it stands there]. The word may be in another form, such as "tools".
const PLURALS={foot:'feet',tooth:'teeth',child:'children',man:'men',woman:'women',person:'people',mouse:'mice',knife:'knives',wife:'wives',leaf:'leaves',shelf:'shelves',life:'lives'};
const irregOf=w=>{const p=/^n/.test(w.pos)&&PLURALS[w.en.toLowerCase()];if(p)return[p];const v=/^v/.test(w.pos)&&VERBS.find(x=>x[0]===w.en.toLowerCase().split(' ')[0]);return v?v.slice(1,3).join('/').split('/'):[]};
function gapOf(w){
 const cut=rx=>{const m=w.ex&&rx.exec(w.ex);return m&&[w.ex.slice(0,m.index+m[1].length),w.ex.slice(m.index+m[0].length),m[0].slice(m[1].length)]};
 return cut(new RegExp('(^|[^A-Za-z])'+w.en.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z])','i'))||cut(wordRx(w.en,w.pos,irregOf(w)))||null;
}
function startQuiz(pool,type,label){
 const fits=w=>type==='dict'?w.ex:type==='write'?w.ex&&w.exth:type==='gap'?gapOf(w):type==='pic'?picOf(w):true;
 pool=pool.filter(fits);
 if(!pool.length)pool=W.filter(w=>w.t==='basic'&&fits(w));
 // Words that are due, new or often missed come up more often.
 const weight=w=>{const s=S.words[w.id];if(!s)return 3;return 1+Math.max(0,5-s.box)+(s.due<=today()?4:0)+Math.min(s.x,4)};
 const bag=pool.map(w=>({w,k:Math.random()**(1/weight(w))})).sort((a,b)=>b.k-a.k).map(x=>x.w);
 let picks=bag.slice();while(picks.length<10&&pool.length)picks=picks.concat(shuffle(pool));picks=picks.slice(0,10);
 const types=['en2th','th2en','spell'].concat(canSpeak()?['listen']:[]);
 const qs=picks.map(w=>{const mix=types.concat(gapOf(w)?'gap':[],picOf(w)?'pic':[]),ty=type||mix[Math.random()*mix.length|0];
  return {id:w.id,ty,opts:['spell','dict','write'].includes(ty)?null:pickOpts(w,ty==='en2th'?'th':'en',ty==='pic'?PIC_LIKE.filter(l=>l.includes(w.en)).flat():ty==='listen'?twins(w.en):[])}});
 V={view:'quiz',qs,i:0,score:0,answered:false,label,miss:[]};render();
 playQ(qs[0]);
}
function quiz(){
 if(V.finished){const m=[...new Set(V.miss)];return finish(`<h2>ได้คะแนน</h2><div class="big">${V.score}/${V.qs.length}</div><p>+${V.score*10} XP</p>${m.length?`<p><b>คำที่ควรทบทวน</b></p><ul>${m.map(id=>`<li>${esc(byId[id].en)} = ${esc(byId[id].th)}</li>`).join('')}</ul>`:'<p>ถูกทุกข้อ ยอดเยี่ยมมาก</p>'}`,[m.length?`<button class="cta" data-act="missFlash">ทบทวนคำที่ผิด (${m.length})</button>`:'',`<button class="cta${m.length?' soft':''}" data-act="quizAgain">ทำอีกรอบ</button>`])}
 const q=V.qs[V.i],w=byId[q.id];
 let body='';
 if(q.ty==='en2th')body=`<div class="label">คำนี้แปลว่าอะไร</div><div class="row" style="justify-content:space-between"><div class="en">${esc(w.en)}</div>${spk(w.en)}</div>`;
 if(q.ty==='pic')body=`<div class="label">ภาพนี้คือคำไหน</div><div class="picq" role="img" aria-label="ภาพ${esc(mainTh(w))}">${picOf(w)}</div>`;
 if(q.ty==='th2en')body=`<div class="label">คำภาษาอังกฤษของคำนี้คือ</div><div class="thq">${esc(w.th)}</div>`;
 if(q.ty==='gap'){const[a,b,form]=gapOf(w);body=`<div class="label">เติมคำที่หายไป${form.toLowerCase()===w.en.toLowerCase()?'':' (ในประโยค คำนี้เปลี่ยนรูป)'}</div><div class="thq" lang="en" style="font-family:Prompt,sans-serif;font-size:24px">${esc(a)}<span class="blank">${V.answered?esc(form):'_____'}</span>${esc(b)}</div><div class="note" style="font-size:15px;margin-top:6px">${esc(w.exth||w.th)}</div>`}
 if(q.ty==='listen')body=`<div class="label">ฟังแล้วเลือกคำที่ได้ยิน</div><div class="listen">${spkQ(w.en)}<span class="note" style="font-size:15px">แตะเพื่อฟังอีกครั้ง</span></div>`;
 if(q.ty==='dict')body=`<div class="label">ฟังประโยคแล้วพิมพ์ให้ครบ</div><div class="listen">${spkQ(w.ex)}<span class="note" style="font-size:15px">แตะเพื่อฟังอีกครั้ง</span></div>
  <form data-form="spell"><input class="inp" id="spell" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="พิมพ์ประโยคที่ได้ยิน" ${V.answered?'disabled':''} value="${esc(V.typed||'')}"><div class="row" style="margin-top:10px">${V.answered?'':'<button class="cta" type="submit">ตรวจคำตอบ</button><button class="back" type="button" data-act="skip">ไม่รู้</button>'}</div></form>`;
 if(q.ty==='write')body=`<div class="label">เขียนประโยคนี้เป็นภาษาอังกฤษ</div><div class="thq" style="font-size:24px">${esc(w.exth)}</div><div class="note" style="font-size:15px;margin-top:4px">ใช้คำว่า <b lang="en">${esc(w.en)}</b> · ${w.ex.split(' ').length} คำ</div>
  <form data-form="spell"><input class="inp" id="spell" lang="en" aria-label="ประโยคภาษาอังกฤษ" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="พิมพ์ทั้งประโยค" ${V.answered?'disabled':''} value="${esc(V.typed||'')}"><div class="row" style="margin-top:10px">${V.answered?'':'<button class="cta" type="submit">ตรวจคำตอบ</button><button class="back" type="button" data-act="skip">ดูตัวอย่าง</button>'}</div></form>`;
 if(q.ty==='spell')body=`<div class="label">พิมพ์คำภาษาอังกฤษ</div><div class="thq">${esc(w.th)}</div><div class="note" style="font-size:15px">ขึ้นต้นด้วย "${esc(w.en[0])}" · ${w.en.replace(/[^ ]/g,'_ ').trim()}</div>
  <form data-form="spell"><input class="inp" id="spell" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="พิมพ์คำตอบ" ${V.answered?'disabled':''} value="${esc(V.typed||'')}"><div class="row" style="margin-top:10px">${V.answered?'':'<button class="cta" type="submit">ตรวจคำตอบ</button><button class="back" type="button" data-act="skip">ไม่รู้</button>'}</div></form>`;
 const opts=q.opts?`<div class="opts">${q.opts.map((o,i)=>{let c='';if(V.answered){if(o===(q.ty==='en2th'?w.th:w.en))c='right';else if(o===V.pick)c='wrong'}return `<button class="opt ${c}" data-act="ans" data-i="${i}" ${V.answered?'disabled':''}><kbd>${i+1}</kbd>${esc(o)}</button>`}).join('')}</div>`:'';
 const sen=q.ty==='dict'||q.ty==='write';
 const fb=V.answered?`<div class="fb ${V.ok?'ok':q.ty==='write'?'try':'no'}"><b>${V.ok?'ถูกต้อง +10 XP':q.ty==='write'?'ลองเทียบกับประโยคตัวอย่าง':'ยังไม่ถูก คำตอบคือ'}</b>${V.ok?'':wrongNote(q,w)}${sen&&V.typed?`<span class="note">${q.ty==='write'?`คุณเขียนว่า <span lang="en">${esc(V.typed)}</span> · ตรงกับตัวอย่าง`:'คุณพิมพ์ตรง'} ${Math.round(tokScore(V.typed,w.ex)*100)}%</span>${tokScore(V.typed,w.ex)<1?`<p>คำที่ขีดเส้นใต้คือคำที่ขาดหรือพิมพ์ไม่ตรง<br><span lang="en">${missedWords(V.typed,w.ex)}</span></p>`:''}`:''}${V.ok||sen?'':`<span class="en" style="font-size:22px">${esc(w.en)}</span> = ${esc(w.th)}`}${exLine(w)}</div><div class="row" style="margin-top:14px"><button class="cta" data-act="next" id="nextBtn">${V.i+1<V.qs.length?'ข้อต่อไป':'ดูผล'}</button>${q.ty==='write'&&!V.ok&&V.typed?'<button class="cta soft" data-act="writeOk">ของฉันความหมายเดียวกัน</button>':''}</div>`:'';
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">ออก</button><div class="prog bar"><b style="width:${V.i/V.qs.length*100}%"></b></div><span class="count">ข้อ ${V.i+1}/${V.qs.length}</span></div>
 <p class="note" style="margin:0 0 8px">${esc(V.label)}</p>
 <div class="q">${body}${opts}${fb}</div></div>`;
}
// What the learner's own answer was, so a mistake teaches the other word too.
function wrongNote(q,w){
 if(q.ty==='spell'&&V.typed){const near=editDist(norm(V.typed),norm(w.en))<=(w.en.length>5?2:1);return `<span class="note">${near?'เกือบถูกแล้ว ':''}คุณพิมพ์ว่า <span lang="en">${esc(V.typed)}</span></span>`}
 const o=V.pick&&W.find(x=>(q.ty==='en2th'?x.th:x.en)===V.pick);
 return o?`<span class="note">ที่คุณเลือก: <span lang="en">${esc(o.en)}</span> = ${esc(o.th)}</span>`:'';
}
const live=document.getElementById('live');
function feedback(ok,text){
 if(live){live.textContent='';setTimeout(()=>{live.textContent=text},30)}
 try{navigator.vibrate&&navigator.vibrate(ok?30:[60,40,60])}catch(e){}
}
function answer(ok){
 const q=V.qs[V.i],w=byId[q.id],sen=q.ty==='dict'||q.ty==='write';V.answered=true;V.ok=ok;
 if(q.ty==='write')V.was=S.words[q.id]?{...S.words[q.id]}:null;
 if(ok){V.score++;addXP(10);grade(q.id,2)}else{V.miss.push(q.id);grade(q.id,0)}
 persist();rerender();feedback(ok,ok?'ถูกต้อง':'ยังไม่ถูก คำตอบคือ '+(sen?w.ex:w.en));
 if(ok||q.ty==='write')say(sen?w.ex:w.en);
 const b=document.getElementById('nextBtn');if(b)b.focus();
}

/* sentence builder */
function startSent(pool,label){
 const fit=w=>w.ex&&w.exth&&w.ex.split(' ').length>=3&&w.ex.split(' ').length<=9;
 let ok=shuffle(pool.filter(fit));if(!ok.length)ok=shuffle(W.filter(w=>w.t==='basic'&&fit(w))); // own words may have no Thai sentence
 const rounds=ok.slice(0,5).map(w=>{const tok=w.ex.split(' ');let sh=shuffle(tok.map((t,i)=>({t,i})));let g=0;while(sh.every((x,i)=>x.t===tok[i])&&g++<10)sh=shuffle(sh);return {ex:w.ex,exth:w.exth,tok,bank:sh,ans:[]}});
 V={view:'sent',rounds,i:0,score:0,label,checked:false};render();
}
function sent(){
 if(V.finished)return finish(`<h2>เรียงประโยคถูก</h2><div class="big">${V.score}/${V.rounds.length}</div><p>+${V.score*10} XP</p>`,V.pat?patDone():[`<button class="cta" data-act="sentAgain">เล่นอีกรอบ</button>`]);
 const r=V.rounds[V.i],w=r;
 const fb=V.checked?`<div class="fb ${V.ok?'ok':'no'}"><b>${V.ok?V.again?'ถูกแล้ว':'ถูกต้อง +10 XP':V.again?'ยังไม่ถูก ประโยคที่ถูกคือ':'ยังไม่ถูก ลองแก้อีกครั้ง หรือดูคำตอบด้วยปุ่มฟัง'}</b>${V.ok||V.again?`<p class="en" style="font-size:20px"><span lang="en">${esc(w.ex)}</span> ${spk(w.ex)}</p>`:`<p>${spkQ(w.ex)}</p>`}</div><div class="row" style="margin-top:14px">${V.ok||V.again?'':'<button class="cta" data-act="sentRetry">แก้ประโยค</button>'}<button class="cta${V.ok||V.again?'':' soft'}" data-act="sentNext" id="nextBtn">${V.i+1<V.rounds.length?'ข้อต่อไป':'ดูผล'}</button></div>`:
 `<div class="row"><button class="cta" data-act="sentCheck" ${r.bank.length?'disabled style="opacity:.5"':''}>ตรวจคำตอบ</button><button class="back" data-act="sentClear">เริ่มข้อนี้ใหม่</button></div>`;
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">ออก</button><div class="prog bar"><b style="width:${V.i/V.rounds.length*100}%"></b></div><span class="count">ข้อ ${V.i+1}/${V.rounds.length}</span></div>
 <p class="note" style="margin:0 0 8px">${esc(V.label)}</p>
 <div class="q"><div class="label">เรียงคำให้ได้ความหมายนี้</div><div class="thq" style="font-size:24px">${esc(w.exth)}</div>
 <div class="tiles ans" aria-label="คำตอบของคุณ">${r.ans.map((x,i)=>`<button class="tile" data-act="unpick" data-i="${i}" ${V.checked?'disabled':''}>${esc(x.t)}</button>`).join('')||'<span class="note" style="align-self:center">แตะคำด้านล่างตามลำดับ</span>'}</div>
 <div class="tiles">${r.bank.map((x,i)=>`<button class="tile" data-act="pickTile" data-i="${i}">${esc(x.t)}</button>`).join('')}</div>
 ${fb}</div></div>`;
}

/* speaking practice: the phone listens and checks the words it heard */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;
let rec=null;
function startSpeak(pool,label){
 const p=shuffle(pool),items=p.slice(0,4).map(w=>({id:w.id,kind:'word'})).concat(p.slice(4).filter(w=>w.ex).slice(0,4).map(w=>({id:w.id,kind:'sent'})));
 V={view:'speak',items,i:0,score:0,tries:0,heard:'',state:'idle',label};render();
}
function speakTarget(it){const w=byId[it.id];return it.kind==='word'?w.en:w.ex}
function speakCheck(alts,t,kind){
 return alts.some(a=>kind==='word'?[t].concat(twins(t)).some(x=>(' '+norm(a)+' ').includes(' '+norm(x)+' ')):tokScore(a,t)>=(kind==='line'?0.6:0.75));
}
// Listen once and compare with the target. After three tries the exercise moves on. result(passed) saves the outcome.
function hear(target,kind,result){
 if(!SR||V.state==='listening')return;
 try{rec&&rec.abort()}catch(e){}
 rec=new SR();rec.lang='en-US';rec.interimResults=false;rec.maxAlternatives=5;
 V.state='listening';V.heard='';rerender();
 const from=V;
 rec.onresult=e=>{if(V!==from)return;const alts=[...e.results[0]].map(r=>r.transcript);V.heard=alts[0]||'';V.tries++;
  V.ok=speakCheck(alts,target,kind);V.state=V.ok||V.tries>=3?'done':'idle';
  if(V.ok){V.score++;addXP(10)}
  if(V.state==='done'){result&&result(V.ok);persist()}
  rerender();feedback(V.ok,V.ok?'ถูกต้อง':'ยังไม่ตรง')};
 rec.onerror=e=>{if(V!==from||(e&&e.error==='aborted'))return;V.state='idle';V.err=e&&e.error==='not-allowed'?'เบราว์เซอร์ไม่ได้อนุญาตให้ใช้ไมค์ เปิดสิทธิ์ไมค์ให้เว็บนี้ แล้วลองอีกครั้ง':'ไม่ได้ยินเสียง ลองพูดใกล้ไมค์อีกครั้ง';rerender()};
 rec.onend=()=>{if(V===from&&V.state==='listening'){V.state='idle';rerender()}};
 V.err='';
 try{rec.start()}catch(e){V.state='idle';rerender()}
}
function speak(){
 if(V.finished)return finish(`<h2>ฝึกพูดผ่าน</h2><div class="big">${V.score}/${V.items.length}</div><p>+${V.score*10} XP</p>`,[`<button class="cta" data-act="speakStart">ฝึกอีกรอบ</button>`]);
 const it=V.items[V.i],w=byId[it.id],t=speakTarget(it);
 const mic=V.state==='listening'?'กำลังฟัง...':V.tries?'พูดอีกครั้ง':'แตะแล้วพูด';
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">ออก</button><div class="prog bar"><b style="width:${V.i/V.items.length*100}%"></b></div><span class="count">ข้อ ${V.i+1}/${V.items.length}</span></div>
 <p class="note" style="margin:0 0 8px">${esc(V.label)}</p>
 <div class="q"><div class="label">${it.kind==='word'?`พูดคำนี้ ${ipa(w)}`:'พูดประโยคนี้'}</div>
 <div class="row" style="justify-content:space-between"><div class="${it.kind==='word'?'en':'thq'}" lang="en" style="${it.kind==='word'?'':'font-family:Prompt,sans-serif'}">${esc(t)}</div>${spk(t)}</div>
 <div class="note" style="font-size:15px">${esc(it.kind==='word'?w.th:w.exth)}</div>
 ${V.state==='done'?'':`<div class="row" style="margin-top:16px"><button class="cta mic" data-act="listen" ${V.state==='listening'?'aria-busy="true"':''}>${mic}</button><button class="back" data-act="speakSkip">ข้าม</button></div>`}
 <div role="status" aria-live="polite">
 ${V.heard?`<div class="fb ${V.ok?'ok':V.state==='done'?'no':''}" style="${V.ok||V.state==='done'?'':'background:var(--blue2)'}"><b>${V.ok?'ออกเสียงถูกต้อง +10 XP':V.state==='done'?'ลองครบ 3 ครั้งแล้ว ไปข้อต่อไปกัน':'ยังไม่ตรง ลองฟังตัวอย่างแล้วพูดอีกครั้ง'}</b><p>ระบบได้ยินว่า: <span lang="en">${esc(V.heard)}</span></p>${it.kind==='sent'&&tokScore(V.heard,t)<1?`<p>คำที่ยังไม่ได้ยินชัด: <span lang="en">${missedWords(V.heard,t)}</span></p>`:''}</div>`:''}
 ${V.err?`<p class="note" style="font-size:15px">${esc(V.err)}</p>`:''}
 </div>
 ${V.state==='done'?`<div class="row" style="margin-top:14px"><button class="cta" data-act="speakNext" id="nextBtn">${V.i+1<V.items.length?'ข้อต่อไป':'ดูผล'}</button></div>`:''}
 </div></div>`;
}

// A list of lessons under a heading for each level, with how many are done.
// Only the level with the next thing to do is open; the others fold, so fifty rows do not have to be scrolled past.
function byLevel(list,row,done){
 const next=fromLevel(list).find(x=>!done(x)),cur=next?next.lv:S.lv||'A1';
 return LEVELS.map(l=>{const a=list.filter(x=>x.lv===l.id),k=V.view+l.id;return a.length?`<details class="lvl" data-lv="${k}"${(k in openLv?openLv[k]:l.id===cur)?' open':''}><summary><h2 class="lesh">${l.id} ${esc(l.th)} <span class="note">ทำแล้ว ${a.filter(done).length}/${a.length}</span></h2></summary><ul class="wlist">${a.map(row).join('')}</ul></details>`:''}).join('');
}
/* grammar lessons */
// The lesson on screen: a real lesson, or a mixed review built from several.
const allQs=g=>g.qs.concat(MOREQ[g.id]||[]);
const curG=()=>{const g=V.mix||GRAMMAR.find(x=>x.id===V.g);return V.set?{...g,qs:V.set}:g};
function glist(){
 const done=GRAMMAR.filter(g=>S.gram[g.id]!==undefined).length;
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">กลับ</button></div>
 <h1 style="font-size:34px">ไวยากรณ์</h1><p class="note" style="font-size:15px;margin:4px 0 16px">อ่านหลักสั้นๆ แล้วลองตอบ 4 ข้อ ตอบถูกข้อละ 10 XP</p>
 <div class="row" style="margin:0 0 12px"><button class="cta soft" data-act="tab" data-v="sheets">เปิดสรุปไวยากรณ์แบบตาราง</button></div>
 ${done>=2?`<div class="row" style="margin:0 0 16px"><button class="cta" data-act="gramMix">ทบทวนไวยากรณ์รวม 8 ข้อ</button><span class="note" style="align-self:center">สุ่มจากบทที่ทำไปแล้ว</span></div>`:''}
 ${byLevel(GRAMMAR,g=>{const b=S.gram[g.id];return `<li><span class="lvb">${esc(g.lv)}</span><span class="w"><b lang="en">${esc(g.en)}</b><span>${esc(g.th)}</span></span>${b===undefined?'':`<span class="lv ${b===4?'l2':'l1'}">ได้ ${b}/4</span>`}<button class="back" data-act="gramOpen" data-g="${g.id}" aria-label="${b===undefined?'เริ่ม':'ทำอีกครั้ง'} ${esc(g.th)}">${b===undefined?'เริ่ม':'ทำอีกครั้ง'}</button></li>`},x=>S.gram[x.id]!==undefined)}
 </div>`;
}
const gpoints=g=>`<ul class="gpoints">${g.points.map(([th,ex])=>`<li><span>${esc(th)}</span><span class="gex" lang="en">${esc(ex)} ${spk(ex.replace(/\(.*?\)/g,'').replace(/→/g,','))}</span></li>`).join('')}</ul>`;
function gram(){
 const g=curG();
 const head=`<div class="head"><button class="back" data-act="tab" data-v="glist">กลับ</button>${V.i>=0&&!V.finished?`<div class="prog bar"><b style="width:${V.i/g.qs.length*100}%"></b></div><span class="count">ข้อ ${V.i+1}/${g.qs.length}</span>`:''}</div>`;
 if(V.finished)return `<div class="panel">${head}<div class="q done"><h2>${esc(g.th)}</h2><div class="big">${V.score}/${g.qs.length}</div><p>+${V.score*10} XP</p><div class="row" style="justify-content:center;margin-top:18px">${V.miss&&V.miss.length?`<button class="cta" data-act="gramMiss">ทำข้อที่ผิดอีกครั้ง (${V.miss.length})</button>`:''}<button class="cta${V.miss&&V.miss.length?' soft':''}" data-act="${V.mix?'gramMix':'gramOpen'}" data-g="${g.id}">ทำอีกครั้ง</button><button class="cta soft" data-act="tab" data-v="glist">บทอื่น</button>${planBtn()}</div></div></div>`;
 if(V.i<0)return `<div class="panel">${head}
 <h1 style="font-size:30px" lang="en">${esc(g.en)}</h1><p class="note" style="font-size:15px;margin:4px 0 14px">${esc(g.th)} · ระดับ ${esc(g.lv)}</p>
 <div class="q">${gpoints(g)}
 <div class="row" style="margin-top:16px"><button class="cta" data-act="gramStart">เริ่มแบบฝึก</button></div></div></div>`;
 const [q,opts,ans,why]=g.qs[V.i];
 const parts=esc(q).split('___');
 return `<div class="panel">${head}
 <div class="q"><div class="label">เลือกคำที่เติมในช่องว่างได้ถูกต้อง</div>
 <div class="thq" lang="en" style="font-family:Prompt,sans-serif">${parts[0]}<span class="blank">${V.pick?esc(V.pick):'_____'}</span>${parts[1]||''}</div>
 <div class="opts">${V.order.map((o,i)=>{let c='';if(V.pick){if(o===ans)c='right';else if(o===V.pick)c='wrong'}return `<button class="opt ${c}" data-act="gramAns" data-i="${i}" ${V.pick?'disabled':''}><kbd>${i+1}</kbd>${esc(o)}</button>`}).join('')}</div>
 ${V.pick?`<div class="fb ${V.pick===ans?'ok':'no'}"><b>${V.pick===ans?'ถูกต้อง +10 XP':'ยังไม่ถูก คำตอบคือ '+esc(ans)}</b><p>${esc(why)}</p></div><div class="row" style="margin-top:14px"><button class="cta" data-act="gramNext" id="nextBtn">${V.i+1<g.qs.length?'ข้อต่อไป':'ดูผล'}</button></div>`:''}
 </div>${V.mix?'':`<details class="again"><summary>ดูหลักของบทนี้อีกครั้ง</summary>${gpoints(g)}</details>`}</div>`;
}

/* ready-to-use sentences */
function phrases(){
 const at=PHRASES.find(g=>g.id===V.open),job=V.job===undefined?!!(at&&at.job):V.job;
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">กลับ</button></div>
 <h1 style="font-size:34px">ประโยคพร้อมใช้</h1><p class="note" style="font-size:15px;margin:4px 0 14px">เปิดดูได้ทันทีเวลาต้องใช้จริง หรือฝึกไว้ก่อนออกเดินทาง ใช้ได้แม้ไม่มีเน็ต</p>
 <div class="seg" role="group" aria-label="เลือกกลุ่ม" style="margin:0 0 14px">${[['ใช้ทั่วไป',false],['สำหรับงานบริการ',true]].map(([l,j])=>`<button data-act="phrTab" data-job="${j?1:''}" aria-pressed="${job===j}">${l}</button>`).join('')}</div>
 ${PHRASES.filter(g=>!!g.job===job).map(g=>{const n=g.lines.filter(x=>passed('phr',x[0])).length;return `<details class="again pgrp" data-p="${g.id}"${V.open===g.id?' open':''}><summary><b>${esc(g.th)}</b> <span class="note" lang="en">${esc(g.en)}</span>${n?` <span class="note">จำได้ ${n}/${g.lines.length}</span>`:''}</summary>
 <ul class="wlist">${g.lines.map(sentRow).join('')}</ul>
 <div class="row" style="margin-top:12px"><button class="cta" data-act="phrStart" data-p="${g.id}">ฝึกจำ 8 ข้อ</button><button class="cta soft spkonly" data-act="phrShadow" data-p="${g.id}">พูดตามทีละประโยค</button></div></details>`}).join('')}
 </div>`;
}

/* grammar at a glance */
function sheets(){
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="glist">กลับ</button></div>
 <h1 style="font-size:34px">สรุปไวยากรณ์</h1><p class="note" style="font-size:15px;margin:4px 0 14px">เปิดดูเร็วๆ ตอนนึกไม่ออก แตะชื่อตารางเพื่อเปิด</p>
 ${SHEETS.map((s,i)=>`<details class="again pgrp"${i?'':' open'}><summary><b>${esc(s.th)}</b></summary><p class="note" style="font-size:15px;margin:8px 0 0">${esc(s.note)}</p>
 <ul class="sheet">${s.rows.map(([f,when,ex,th,g])=>`<li><b>${esc(f)}</b><span>${esc(when)}</span><span class="gex"><span lang="en">${esc(ex)}</span> ${spk(ex)}</span><small>${esc(th)}</small><button class="keepw" data-act="gramOpen" data-g="${g}" aria-label="เปิดบทเรียน ${esc(GRAMMAR.find(x=>x.id===g).th)}">ดูบทเรียน</button></li>`).join('')}</ul></details>`).join('')}
 </div>`;
}
/* emails to copy */
function mails(){
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">กลับ</button></div>
 <h1 style="font-size:34px">อีเมลตัวอย่าง</h1><p class="note" style="font-size:15px;margin:4px 0 14px">แตะหัวข้อเพื่อเปิด คัดลอกแล้วเปลี่ยนชื่อ วันที่ และรายละเอียดเป็นของคุณ</p>
 <div class="row" style="margin-bottom:6px"><button class="cta" data-act="mailStart">ฝึกเติมคำ 8 ข้อ</button></div>
 ${MAILS.map(m=>`<details class="again pgrp"><summary><b>${esc(m.th)}</b> <span class="note" lang="en">${esc(m.en)}</span></summary>
 <p style="margin:8px 0 0"><span class="note">หัวเรื่อง</span> <b lang="en">${esc(m.sub)}</b></p>
 <ul class="wlist">${m.lines.map(([en,th])=>`<li>${spk(en)}<span class="w"><b lang="en">${esc(en)}</b><span>${esc(th)}</span></span></li>`).join('')}</ul>
 <div class="row" style="margin-top:12px"><button class="cta soft" data-act="mailCopy" data-m="${m.id}">คัดลอกอีเมลนี้</button></div></details>`).join('')}
 </div>`;
}
/* kept sentences */
const sentRow=([en,th])=>`<li>${spk(en)}<span class="w"><b lang="en">${esc(en)}</b><span>${esc(th)}</span></span>${star(en)}</li>`;
const favLines=()=>(S.fav||[]).map(en=>[en,sentences().get(en)]).filter(l=>l[1]);
function favs(){
 const l=favLines();
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">กลับ</button></div>
 <h1 style="font-size:34px">ประโยคที่เก็บไว้</h1><p class="note" style="font-size:15px;margin:4px 0 14px">แตะรูปดาวในประโยคพร้อมใช้ โครงประโยค บทสนทนา หรือบัตรคำ เพื่อเก็บประโยคไว้ที่นี่</p>
 ${l.length?`<div class="row" style="margin-bottom:14px"><button class="cta" data-act="favSent">ฝึกเรียงประโยค</button><button class="cta soft spkonly" data-act="favShadow">พูดตามทีละประโยค</button></div>
 <ul class="wlist">${l.map(sentRow).join('')}</ul>`:'<p>ยังไม่มีประโยคที่เก็บไว้</p><p style="margin-top:14px"><button class="cta" data-act="tab" data-v="phrases">เปิดประโยคพร้อมใช้</button></p>'}
 </div>`;
}
/* sentence patterns */
function pats(){
 const m=S.pat||{};
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">กลับ</button></div>
 <h1 style="font-size:34px">โครงประโยคใช้บ่อย</h1><p class="note" style="font-size:15px;margin:4px 0 14px">จำโครงเดียว แล้วเปลี่ยนคำท้ายได้อีกหลายประโยค</p>
 ${byLevel(PATTERNS,p=>{const b=m[p.id],n=p.lines.length;return `<li><span class="w"><b lang="en">${esc(p.en)}</b><span>${esc(p.th)}</span></span>${b===undefined?'':`<span class="lv ${b===n?'l2':'l1'}">ได้ ${b}/${n}</span>`}<button class="back" data-act="patOpen" data-p="${p.id}" aria-label="เปิด ${esc(p.th)}">เปิด</button></li>`},p=>m[p.id]!==undefined)}
 </div>`;
}
function pat(){
 const p=PATTERNS.find(x=>x.id===V.p);
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="pats">กลับ</button><span class="lvb">${esc(p.lv)}</span></div>
 <h1 style="font-size:30px" lang="en">${esc(p.en)}</h1><p style="margin:6px 0 0">${esc(p.th)}</p><p class="note" style="font-size:15px;margin:6px 0 14px">${esc(p.note)}</p>
 <ul class="wlist">${p.lines.map(sentRow).join('')}</ul>
 <div class="row" style="margin-top:16px"><button class="cta" data-act="patSent" data-p="${p.id}">ฝึกเรียงประโยค ${p.lines.length} ข้อ</button><button class="cta soft spkonly" data-act="patShadow" data-p="${p.id}">พูดตามทีละประโยค</button></div>
 </div>`;
}
// After a round: on to the next pattern not tried yet, or this one again.
function patDone(){
 const m=S.pat||{},next=fromLevel(PATTERNS).find(p=>m[p.id]===undefined);
 return [next?`<button class="cta" data-act="patOpen" data-p="${next.id}">โครงถัดไป</button>`:'',`<button class="cta soft" data-act="patSent" data-p="${V.pat}">ทำอีกรอบ</button>`];
}
/* letter names */
function abc(){
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">กลับ</button></div>
 <h1 style="font-size:34px">ตัวอักษรและการสะกด</h1><p class="note" style="font-size:15px;margin:4px 0 14px">ใช้ตอนบอกชื่อ อีเมล หรือรหัสจองทางโทรศัพท์${canSpeak()?' แตะตัวอักษรเพื่อฟัง':''}</p>
 ${canSpeak()?'<div class="row" style="margin:0 0 14px"><button class="cta" data-act="abcStart">ฝึกฟังแล้วจด 10 ข้อ</button></div>':''}
 <div class="abc">${LETTERS.ABC.map(([l,th])=>canSpeak()?`<button data-act="say" data-t="${l}." aria-label="ฟังเสียงตัว ${l} อ่านว่า ${esc(th)}"><b lang="en">${l}</b><small>${esc(th)}</small></button>`:`<div><b lang="en">${l}</b><small>${esc(th)}</small></div>`).join('')}</div>
 <h2 style="font-size:22px;margin-top:22px">คู่ที่มักฟังสลับ</h2><ul class="sheet">${LETTERS.LIKE.map(([s,tip])=>`<li><b lang="en">${s.join(' ')}</b><span>${esc(tip)}</span></li>`).join('')}</ul>
 <h2 style="font-size:22px;margin-top:22px">ประโยคที่ใช้ตอนสะกด</h2><ul class="sheet">${LETTERS.ASK.map(([en,th])=>`<li><span class="gex"><span lang="en">${esc(en)}</span> ${spk(en)}</span><small>${esc(th)}</small></li>`).join('')}</ul>
 </div>`;
}
/* free writing */
let diaryDraft={}; // unfinished text, kept while the app is open
// A topic not written about yet, at the learner's level, otherwise the one written longest ago.
function diaryTopic(skip){
 const l=fromLevel(DIARY).filter(p=>p.id!==skip),used=(S.diary||[]).map(x=>x.p);
 return (l.find(p=>!used.includes(p.id))||l.sort((a,b)=>used.indexOf(b.id)-used.indexOf(a.id))[0]).id;
}
function diary(){
 if(!V.p)V.p=diaryTopic();
 const p=DIARY.find(x=>x.id===V.p),old=S.diary||[],tips=V.done?writeTips(V.text):[];
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">กลับ</button></div>
 <h1 style="font-size:34px;margin-bottom:12px">เขียนวันละนิด</h1>
 <div class="q"><div class="label">หัวข้อ · ระดับ ${p.lv}</div>
 <div class="thq" lang="en" style="font-family:Prompt,sans-serif">${esc(p.en)}</div><p class="note" style="font-size:15px;margin:4px 0 12px">${esc(p.th)}</p>
 ${V.done?'':`<ul class="gpoints">${p.help.map(([a,b])=>`<li><span class="gex" lang="en">${esc(a)}</span><span>${esc(b)}</span></li>`).join('')}</ul>`}
 ${V.done?`<div class="box" style="margin:14px 0;box-shadow:none;background:var(--blue2)"><b>ที่คุณเขียน</b> ${spk(V.text)}<p lang="en" style="white-space:pre-wrap;margin:6px 0 0">${esc(V.text)}</p></div>
 <div class="fb ${tips.length?'try':'ok'}"><b>${tips.length?'ลองดูจุดเหล่านี้':'ไม่พบจุดผิดพื้นฐาน เก่งมาก'}</b>${tips.length?`<ul style="margin:6px 0 0;padding-left:20px">${tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}<p class="note">แอปตรวจได้แค่จุดพื้นฐาน เทียบกับตัวอย่างด้านล่างด้วย</p></div>
 <div class="box" style="margin:14px 0;box-shadow:none"><b>ตัวอย่าง</b> ${spk(p.ex)}<p lang="en" style="margin:6px 0 0">${esc(p.ex)}</p><p class="note" style="font-size:15px;margin:6px 0 0">${esc(p.exth)}</p></div>
 <div class="row"><button class="cta" data-act="diaryEdit">แก้ที่เขียน</button><button class="cta soft" data-act="diaryNext">หัวข้อต่อไป</button>${planBtn()}</div>`
 :`<label for="diaryText" style="display:block;margin-top:14px"><b>เขียน 2 ถึง 3 ประโยค</b></label>
 <textarea id="diaryText" class="inp" rows="5" lang="en" maxlength="1000" style="font-size:18px;margin-top:8px" placeholder="${esc(p.help[0][0])}">${esc(V.text||'')}</textarea>
 ${V.msg?`<p role="status" class="note">${esc(V.msg)}</p>`:''}
 <div class="row" style="margin-top:12px"><button class="cta" data-act="diarySave">บันทึกและดูตัวอย่าง</button><button class="back" data-act="diaryNext">เปลี่ยนหัวข้อ</button></div>`}
 </div>
 ${old.length?`<details class="again"${V.del!=null?' open':''}><summary>ที่เขียนไว้ ${old.length} ครั้ง</summary><ul class="wlist">${old.map((x,i)=>`<li>${spk(x.t)}<span class="w"><b lang="en">${esc(DIARY.find(q=>q.id===x.p).en)}</b><span lang="en" style="white-space:pre-wrap">${esc(x.t)}</span><span class="ex">${esc(new Date(x.d+'T12:00').toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'}))}</span></span><button class="${V.del===i?'danger':'back'}" data-act="diaryDel" data-i="${i}">${V.del===i?'ยืนยันลบ':'ลบ'}</button></li>`).join('')}</ul></details>`:''}
 </div>`;
}

/* conversations */
const bPos=d=>d.lines.map((l,i)=>l[0]==='B'?i:-1).filter(i=>i>=0);
function dlist(){
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">กลับ</button></div>
 <h1 style="font-size:34px">บทสนทนา</h1><p class="note" style="font-size:15px;margin:4px 0 16px">ฟังบทสนทนาทั้งบท แล้วฝึกเลือกสิ่งที่ควรพูดตอบ ตอบถูกข้อละ 10 XP</p>
 ${byLevel(DIALOGUES,d=>{const b=S.dlg[d.id],n=bPos(d).length;return `<li><span class="lvb">${esc(d.lv)}</span><span class="w"><b lang="en">${esc(d.en)}</b><span>${esc(d.th)}</span></span>${b===undefined?'':`<span class="lv ${b===n?'l2':'l1'}">ได้ ${b}/${n}</span>`}<button class="back" data-act="dlgOpen" data-d="${d.id}" aria-label="${b===undefined?'เริ่ม':'ทำอีกครั้ง'} ${esc(d.th)}">${b===undefined?'เริ่ม':'ทำอีกครั้ง'}</button></li>`},x=>S.dlg[x.id]!==undefined)}
 </div>`;
}
function bubble(l,hideTh,i){return `<div class="bub ${l[0]==='A'?'ba':'bb'}"${i===undefined?'':` data-line="${i}"`} role="group" aria-label="${l[0]==='A'?'อีกฝ่ายพูด':'คุณพูด'}"><span class="who" aria-hidden="true">${l[0]==='A'?'อีกฝ่าย':'คุณ'}</span><span lang="en">${V.peek?tapWords(l[1]):esc(l[1])}</span> ${spk(l[1])}${i===undefined?'':star(l[1])}${hideTh?'':`<em>${esc(l[2])}</em>`}</div>`}
function dlg(){
 const d=DIALOGUES.find(x=>x.id===V.d),pos=bPos(d);
 const head=`<div class="head"><button class="back" data-act="tab" data-v="dlist">กลับ</button>${V.mode!=='read'&&!V.finished?`<div class="prog bar"><b style="width:${V.i/pos.length*100}%"></b></div><span class="count">ข้อ ${V.i+1}/${pos.length}</span>`:''}</div>`;
 if(V.finished)return `<div class="panel">${head}<div class="q done"><h2>${esc(d.th)}</h2><div class="big">${V.score}/${pos.length}</div><p>${V.mode==='role'?'ประโยคที่พูดได้':`+${V.score*10} XP`}</p><div class="row" style="justify-content:center;margin-top:18px"><button class="cta" data-act="${V.mode==='role'?'dlgOpen':'roleStart'}" data-d="${d.id}">${V.mode==='role'?'ทำอีกครั้ง':'ฝึกพูดบทนี้'}</button>${V.mode==='role'?'':`<button class="cta soft" data-act="dlgOpen" data-d="${d.id}">ทำอีกครั้ง</button>`}<button class="cta soft" data-act="dlgSent" data-d="${d.id}">เรียงประโยคจากบทนี้</button><button class="cta soft" data-act="tab" data-v="dlist">บทอื่น</button>${planBtn()}</div></div></div>`;
 if(V.mode==='role')return role(d,pos,head);
 if(V.mode==='read')return `<div class="panel">${head}
 <h1 style="font-size:30px" lang="en">${esc(d.en)}</h1><p class="note" style="font-size:15px;margin:4px 0 14px">${esc(d.th)} · ระดับ ${esc(d.lv)}</p>
 <div class="row" style="margin-bottom:14px"><button class="cta soft spkonly play" data-act="dlgPlay">ฟังทั้งบท</button><button class="cta soft spkonly stop" data-act="stopSay">หยุดเสียง</button><button class="cta soft spkonly" data-act="shadow">พูดตามทีละประโยค</button><button class="cta" data-act="dlgStart">ฝึกเลือกคำตอบ</button><button class="cta soft" data-act="roleStart">ฝึกพูดโต้ตอบ</button><button class="back" data-act="peekOn" aria-pressed="${!!V.peek}">แตะแปลทีละคำ</button></div>
 <div class="chat" role="log" aria-label="บทสนทนา">${d.lines.map((l,i)=>bubble(l,false,i)).join('')}</div>${peekBox()}</div>`;
 const at=pos[V.i],ans=d.lines[at][1];
 return `<div class="panel">${head}
 <div class="chat" role="log" aria-label="บทสนทนา">${d.lines.slice(0,at).map(l=>bubble(l)).join('')}
 ${V.pick?bubble(d.lines[at]):`<div class="bub bb ask"><span class="who">คุณ</span><span>ควรพูดว่าอะไร</span></div>`}</div>
 <div class="opts">${V.order.map((o,i)=>{let c='';if(V.pick){if(o===ans)c='right';else if(o===V.pick)c='wrong'}return `<button class="opt ${c}" data-act="dlgAns" data-i="${i}" ${V.pick?'disabled':''} lang="en"><kbd>${i+1}</kbd>${esc(o)}</button>`}).join('')}</div>
 ${V.pick?`<div class="fb ${V.pick===ans?'ok':'no'}"><b>${V.pick===ans?'ถูกต้อง +10 XP':'ยังไม่ใช่ ประโยคที่เหมาะคือข้อที่เป็นสีเขียว'}</b></div><div class="row" style="margin-top:14px"><button class="cta" data-act="dlgNext" id="nextBtn">${V.i+1<pos.length?'ข้อต่อไป':'ดูผล'}</button></div>`:''}
 </div>`;
}
// Listening for the main point: hear a conversation, answer about it, and only then read it.
function hearing(){
 const d=DIALOGUES.find(x=>x.id===V.d),qs=HEAR[d.id],n=qs.length;
 const top=`<div class="head"><button class="back" data-act="tab" data-v="home">ออก</button><div class="prog bar"><b style="width:${V.i/n*100}%"></b></div><span class="count">${V.finished?'จบแล้ว':`ข้อ ${V.i+1}/${n}`}</span></div>
 <p class="note" style="margin:0 0 8px">ฟังจับใจความ · ระดับ ${esc(d.lv)}</p>`;
 const play=`<div class="listen"><button class="spk" data-act="dlgPlay" aria-label="ฟังบทสนทนา">${SPK}</button><span class="note" style="font-size:15px">แตะเพื่อฟังทั้งบท ฟังซ้ำได้</span><button class="back" data-act="stopSay">หยุดเสียง</button></div>`;
 if(V.finished)return `<div class="panel">${top}<div class="q done"><h2>ฟังเข้าใจ</h2><div class="big">${V.score}/${n}</div><p>+${V.score*10} XP</p><div class="row" style="justify-content:center;margin-top:18px"><button class="cta" data-act="hearNext">ฟังบทต่อไป</button><button class="cta soft" data-act="hearAgain">ฟังบทนี้อีกครั้ง</button><button class="cta soft" data-act="dlgOpen" data-d="${d.id}">ฝึกตอบบทนี้</button>${planBtn()}</div></div>
 <h2 style="margin-top:22px">${esc(d.th)}</h2>${play}<div class="chat" role="log" aria-label="บทสนทนา">${d.lines.map((l,i)=>bubble(l,false,i)).join('')}</div></div>`;
 const[q,o]=qs[V.i],ans=o[0];
 return `<div class="panel">${top}<div class="q">${play}<div class="thq" style="font-size:24px">${esc(q)}</div>
 <div class="opts">${V.order.map((x,i)=>`<button class="opt ${V.pick?x===ans?'right':x===V.pick?'wrong':'':''}" data-act="hearAns" data-i="${i}" ${V.pick?'disabled':''}><kbd>${i+1}</kbd>${esc(x)}</button>`).join('')}</div>
 ${V.pick?`<div class="fb ${V.pick===ans?'ok':'no'}"><b>${V.pick===ans?'ถูกต้อง +10 XP':'ยังไม่ถูก คำตอบคือ '+esc(ans)}</b></div><div class="row" style="margin-top:14px"><button class="cta" data-act="hearGo" id="nextBtn">${V.i+1<n?'ข้อต่อไป':'ดูผลและบทสนทนา'}</button></div>`:''}</div></div>`;
}
// Role play: the app says the other person's lines, the learner says their own from the Thai meaning.
// Without speech recognition the learner says it aloud, checks the sentence and marks it.
function role(d,pos,head){
 const at=pos[V.i],[,en,th]=d.lines[at],done=V.state==='done';
 return `<div class="panel">${head}
 <div class="chat" role="log" aria-label="บทสนทนา">${d.lines.slice(0,at).map(l=>bubble(l)).join('')}
 ${done?bubble(d.lines[at]):`<div class="bub bb ask"><span class="who">ถึงตาคุณพูด</span><span lang="th" style="font-family:'IBM Plex Sans Thai',sans-serif">${esc(th)}</span>${V.show?`<span lang="en" style="flex-basis:100%">${esc(en)} ${spk(en)}</span>`:''}</div>`}</div>
 <div role="status" aria-live="polite">
 ${V.heard?`<div class="fb ${V.ok?'ok':done?'no':''}" style="${V.ok||done?'':'background:var(--blue2)'}"><b>${V.ok?'พูดได้ดีมาก +10 XP':done?'ลองครบ 3 ครั้งแล้ว ฟังตัวอย่างแล้วไปต่อกัน':'ยังไม่ตรง ลองอีกครั้ง หรือกดดูประโยค'}</b><p>ระบบได้ยินว่า: <span lang="en">${esc(V.heard)}</span></p></div>`:''}
 ${V.err?`<p class="note" style="font-size:15px">${esc(V.err)}</p>`:''}</div>
 <div class="row" style="margin-top:16px">${done?`<button class="cta" data-act="roleNext" id="nextBtn">${V.i+1<pos.length?'ต่อไป':'ดูผล'}</button>`
 :`${SR?`<button class="cta mic" data-act="roleListen" ${V.state==='listening'?'aria-busy="true"':''}>${V.state==='listening'?'กำลังฟัง...':V.tries?'พูดอีกครั้ง':'แตะแล้วพูด'}</button>`:''}
 ${V.show?(SR?'':'<button class="cta" data-act="roleSelf" data-ok="1">พูดได้</button><button class="back" data-act="roleSelf" data-ok="0">ยังไม่คล่อง</button>'):`<button class="${SR?'back':'cta'}" data-act="roleShow">${SR?'ดูประโยค':'พูดออกเสียง แล้วกดดูประโยค'}</button>`}
 ${SR?'<button class="back" data-act="roleSelf" data-ok="0">ข้าม</button>':''}`}</div></div>`;
}
function dlgOrder(d,at){
 return shuffle([d.lines[at][1],...d.wrong[bPos(d).indexOf(at)]]);
}

// The learner's own voice, recorded to compare with the model. It stays in this phone's memory and goes when the sentence changes.
const canRecord=()=>!AND&&!window.claude&&!!(window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
let own=null; // {mr, stream, url, timer}
function ownClear(){
 if(!own)return;const o=own;own=null;clearTimeout(o.timer);
 try{if(o.mr&&o.mr.state!=='inactive')o.mr.stop()}catch(e){}
 try{o.stream.getTracks().forEach(t=>t.stop())}catch(e){}
 if(o.url)try{URL.revokeObjectURL(o.url)}catch(e){}
}
async function ownStart(){
 ownClear();stopSay();const from=V;let stream;
 try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){V.own='no';rerender();return}
 if(V!==from||V.finished){stream.getTracks().forEach(t=>t.stop());return}
 const o=own={stream},bits=[];
 try{o.mr=new MediaRecorder(stream)}catch(e){ownClear();V.own='no';rerender();return}
 o.mr.ondataavailable=e=>{if(e.data&&e.data.size)bits.push(e.data)};
 o.mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());clearTimeout(o.timer);if(own!==o)return;o.url=URL.createObjectURL(new Blob(bits,{type:o.mr.mimeType||'audio/webm'}));V.own='done';rerender();ownPlay()};
 o.mr.start();o.timer=setTimeout(()=>{if(own===o&&o.mr.state==='recording')o.mr.stop()},15000);V.own='on';rerender();
}
function ownPlay(){if(own&&own.url)try{const p=new Audio(own.url).play();p&&p.catch&&p.catch(()=>{})}catch(e){}}
const ownRow=()=>!canRecord()?'':`<div class="row" style="margin-top:12px">${V.own==='on'?'<button class="danger" data-act="ownStop">หยุดอัด</button><span class="note" role="status" style="align-self:center">กำลังอัดเสียง พูดได้เลย</span>':V.own==='done'?'<button class="back" data-act="ownPlay">ฟังเสียงตัวเอง</button><button class="back" data-act="ownStart">อัดใหม่</button>':`<button class="back" data-act="ownStart">อัดเสียงตัวเองไว้เทียบ</button>${V.own==='no'?'<span class="note" role="status" style="align-self:center">ใช้ไมค์ไม่ได้ ลองอนุญาตไมค์ในเบราว์เซอร์</span>':''}`}</div>${V.own?'<p class="note" style="font-size:14px;margin:8px 0 0">เสียงของคุณอยู่ในเครื่องนี้เท่านั้น และหายไปเมื่อไปประโยคถัดไป</p>':''}`;
// Saying each sentence right after the voice, one at a time. Needs no microphone.
function shadow(){
 const n=V.lines.length,back=`<button class="back" data-act="shadowBack">กลับ</button>`;
 if(V.finished)return `<div class="panel"><div class="head">${back}</div><div class="q done"><h2>พูดตามครบ</h2><div class="big">${n} ประโยค</div><p>+10 XP</p><div class="row" style="justify-content:center;margin-top:18px"><button class="cta" data-act="shadowAgain">ทำอีกครั้ง</button>${planBtn()}<button class="cta soft" data-act="tab" data-v="home">กลับหน้าแรก</button></div></div></div>`;
 const[en,th]=V.lines[V.i];
 return `<div class="panel"><div class="head">${back}<div class="prog bar"><b style="width:${V.i/n*100}%"></b></div><span class="count">ประโยค ${V.i+1}/${n}</span></div>
 <p class="note" style="margin:0 0 8px">พูดตาม · ${esc(V.title)}</p>
 <div class="q"><div class="label">ฟังแล้วพูดตามออกเสียง ให้จังหวะใกล้เคียงที่สุด</div>
 <div class="thq" lang="en" style="font-family:Prompt,sans-serif;font-size:26px">${esc(en)}</div><div class="note" style="font-size:16px;margin-top:6px">${esc(th)}</div>
 <div class="row" style="margin-top:16px"><button class="back" data-act="shadowSay">ฟังอีกครั้ง</button><button class="back" data-act="shadowSay" data-slow="1">ฟังช้าๆ</button></div>
 ${ownRow()}
 <div class="row" style="margin-top:14px"><button class="cta" data-act="shadowNext" id="nextBtn">${V.i+1<n?'พูดแล้ว ประโยคต่อไป':'พูดแล้ว จบ'}</button></div></div></div>`;
}

/* reading: a short story, then questions about it */
const curR=()=>READINGS.find(x=>x.id===V.r);
function rlist(){
 return `<div class="panel">
 <div class="head"><button class="back" data-act="tab" data-v="home">กลับ</button></div>
 <h1 style="font-size:34px">อ่านเรื่องสั้น</h1><p class="note" style="font-size:15px;margin:4px 0 16px">อ่านเรื่อง แตะคำที่ขีดเส้นใต้เพื่อดูความหมาย แตะประโยคเพื่อฟังเสียง แล้วตอบคำถาม 3 ข้อ ตอบถูกข้อละ 10 XP</p>
 ${byLevel(READINGS,r=>{const b=S.read[r.id],n=r.qs.length;return `<li><span class="lvb">${esc(r.lv)}</span><span class="w"><b lang="en">${esc(r.en)}</b><span>${esc(r.th)}</span></span>${b===undefined?'':`<span class="lv ${b===n?'l2':'l1'}">ได้ ${b}/${n}</span>`}<button class="back" data-act="readOpen" data-r="${r.id}" aria-label="${b===undefined?'อ่าน':'อ่านอีกครั้ง'} ${esc(r.th)}">${b===undefined?'อ่าน':'อ่านอีกครั้ง'}</button></li>`},x=>S.read[x.id]!==undefined)}
 </div>`;
}
// Is this word already in the course or among the learner's own words?
const hasWord=en=>{const k=en.toLowerCase();return W.some(w=>w.en.toLowerCase()===k)};
// What one word of a story means: a word of the course in any of its forms, or one of the small words.
let formMap=null;
function meaning(t){
 if(!formMap){formMap=new Map();for(const w of CORE){const k=w.en.toLowerCase();if(k.includes(' '))continue;
  for(const f of wordForms(k,w.pos,irregOf(w)))if(f===k||!formMap.has(f))formMap.set(f,w)}}
 const k=t.toLowerCase().replace(/\u2019/g,"'"),b=k.replace(/'s$/,'');
 for(const x of[k,b]){const w=formMap.get(x);if(w&&w.en.toLowerCase()===x)return{en:w.en,th:w.th,id:w.id};if(LITTLE.hasOwnProperty(x))return{en:x==='i'||x.startsWith("i'")?x[0].toUpperCase()+x.slice(1):x,th:LITTLE[x]};if(w)return{en:w.en,th:w.th,id:w.id}}
 return /^[A-Z]/.test(t)?{en:t,th:'ชื่อคนหรือสถานที่'}:null;
}
const peekBox=()=>V.peek?'<div id="peek" class="peek" role="status"><span class="note">แตะคำภาษาอังกฤษคำไหนก็ได้ เพื่อดูความหมาย</span></div>':'';
const tapWords=en=>en.split(/([A-Za-z\u00c0-\u00ff][A-Za-z\u00c0-\u00ff'\u2019-]*)/).map((x,i)=>i%2?`<button class="tw" data-act="peek" data-w="${esc(x)}">${esc(x)}</button>`:esc(x)).join('');
// The story text. Phrases from the word list become buttons that show their meaning.
function story(r){
 const list=Object.keys(r.words);
 const line=en=>{
  const w=list.find(k=>en.includes(k));if(!w)return V.peek?tapWords(en):esc(en);
  const i=en.indexOf(w),open=V.open&&V.open[w];
  return line(en.slice(0,i))+`<button class="gw" data-act="gloss" data-w="${esc(w)}" aria-expanded="${!!open}">${esc(w)}</button>${open?`<span class="gth" lang="th">${esc(r.words[w])}${hasWord(w)?'':` <button class="keepw" data-act="glossKeep" data-w="${esc(w)}">+ เก็บไว้ฝึก</button>`}</span>`:''}`+line(en.slice(i+w.length));
 };
 return `<div class="story${V.th?' two':''}" lang="en">${r.lines.map(([en,th],i)=>`<p data-line="${i}" data-act="line" data-t="${esc(en)}">${line(en)}${V.th?`<em lang="th">${esc(th)}</em>`:''}</p>`).join(' ')}</div>`;
}
function read(){
 const r=curR(),n=r.qs.length;
 const head=`<div class="head"><button class="back" data-act="tab" data-v="rlist">กลับ</button>${V.i>=0&&!V.finished?`<div class="prog bar"><b style="width:${V.i/n*100}%"></b></div><span class="count">ข้อ ${V.i+1}/${n}</span>`:''}</div>`;
 if(V.finished){const nx=fromLevel(READINGS).find(x=>S.read[x.id]===undefined);
  return `<div class="panel">${head}<div class="q done"><h2>${esc(r.th)}</h2><div class="big">${V.score}/${n}</div><p>+${V.score*10} XP</p><div class="row" style="justify-content:center;margin-top:18px">${nx?`<button class="cta" data-act="readOpen" data-r="${nx.id}">เรื่องต่อไป: ${esc(nx.th)}</button>`:''}<button class="cta soft" data-act="readOpen" data-r="${r.id}">อ่านอีกครั้ง</button><button class="cta soft" data-act="tab" data-v="rlist">เรื่องอื่น</button>${planBtn()}</div></div></div>`}
 if(V.i<0)return `<div class="panel">${head}
 <h1 style="font-size:30px" lang="en">${esc(r.en)}</h1><p class="note" style="font-size:15px;margin:4px 0 14px">${esc(r.th)} · ระดับ ${esc(r.lv)}</p>
 <div class="row" style="margin-bottom:14px"><button class="back spkonly play" data-act="readPlay">ฟังทั้งเรื่อง</button><button class="back spkonly stop" data-act="stopSay">หยุดเสียง</button>${V.hide?'':`<button class="back" data-act="readTh" aria-pressed="${!!V.th}">${V.th?'ซ่อนคำแปล':'แสดงคำแปล'}</button><button class="back" data-act="peekOn" aria-pressed="${!!V.peek}">แตะแปลทีละคำ</button>`}</div>
 <div class="q">${V.hide?'<p style="font-size:17px;margin:0">ซ่อนเรื่องไว้แล้ว ฟังให้จบสักหนึ่งหรือสองรอบ แล้วลองตอบคำถามโดยไม่เปิดเรื่องดู</p>':story(r)}</div>
 ${V.hide?'':peekBox()}
 <div class="row" style="margin-top:16px"><button class="cta" data-act="readStart">ตอบคำถาม</button><button class="cta soft spkonly" data-act="readHide" aria-pressed="${!!V.hide}">${V.hide?'แสดงเรื่อง':'ฝึกฟัง: ซ่อนเรื่อง'}</button><button class="cta soft spkonly" data-act="shadow">พูดตามทีละประโยค</button></div></div>`;
 const [q,,ans,why]=r.qs[V.i];
 return `<div class="panel">${head}
 <div class="q"><div class="label">ตอบคำถามจากเรื่อง</div><div class="thq" lang="en" style="font-family:Prompt,sans-serif;font-size:24px">${esc(q)}</div>
 <div class="opts">${V.order.map((o,i)=>{let c='';if(V.pick){if(o===ans)c='right';else if(o===V.pick)c='wrong'}return `<button class="opt ${c}" data-act="readAns" data-i="${i}" ${V.pick?'disabled':''} lang="en"><kbd>${i+1}</kbd>${esc(o)}</button>`}).join('')}</div>
 ${V.pick?`<div class="fb ${V.pick===ans?'ok':'no'}"><b>${V.pick===ans?'ถูกต้อง +10 XP':'ยังไม่ถูก คำตอบคือ '+esc(ans)}</b><p>${esc(why)}</p></div><div class="row" style="margin-top:14px"><button class="cta" data-act="readNext" id="nextBtn">${V.i+1<n?'ข้อต่อไป':'ดูผล'}</button></div>`:''}</div>
 ${V.hide?'<div class="row spkonly" style="margin-top:14px"><button class="back" data-act="readPlay">ฟังเรื่องอีกครั้ง</button><button class="back" data-act="stopSay">หยุดเสียง</button></div>':''}
 <details class="again"><summary>เปิดเรื่องดูอีกครั้ง</summary>${story(r)}</details></div>`;
}

function finish(inner,btns){
 return `<div class="panel"><div class="q done">${inner}<div class="row" style="justify-content:center;margin-top:18px">${btns.join('')}${V.daily?'':planBtn()}<button class="cta soft" data-act="tab" data-v="home">กลับหน้าแรก</button></div></div></div>`;
}

/* ---------- actions ---------- */
// Today's lesson: words that are due for up to half of it, then new words in course order.
function dailyList(){
 const n=setSize(),d=shuffle(due()).slice(0,Math.floor(n/2));
 const fresh=newWords().slice(0,n-d.length);
 const more=d.length+fresh.length<n?shuffle(W.filter(w=>seen(w.id)&&!d.includes(w))).slice(0,n-d.length-fresh.length):[];
 return d.concat(fresh,more);
}
// The next grammar lesson to study: the first one not yet answered all right.
// A lesson not done yet or done badly comes first; one missed answer does not hold the learner back.
function nextGrammar(){const l=fromLevel(GRAMMAR),at=g=>S.gram[g.id]||0;return l.find(g=>at(g)<g.qs.length-1)||l.find(g=>at(g)<g.qs.length)||null}
function learnTopic(t){
 const all=W.filter(w=>w.t===t);
 const list=all.filter(w=>!seen(w.id)).concat(all.filter(w=>seen(w.id)&&S.words[w.id].due<=today()),shuffle(all.filter(w=>seen(w.id)&&S.words[w.id].due>today()))).slice(0,setSize());
 const tp=topicOf(t);
 startFlash(list,'บัตรคำ · '+tp.th);V.topic=t;
}
// Words met before come first; a beginner with fewer than ten gets the A1 ones too.
function picPool(){const p=W.filter(w=>picOf(w)&&seen(w.id));return p.length>=10?p:W.filter(w=>picOf(w)&&(seen(w.id)||topicOf(w.t).lv==='A1'))}
function learnedPool(){const p=W.filter(w=>seen(w.id));return p.length>=4?p:W.filter(w=>w.t==='basic')}
let lastQuiz=null,lastSent=null;
const A={
 tab(el){leave();V={view:el.dataset.v};render()},
 topic(el){V={view:'topic',topic:el.dataset.t};render()},
 mistStart(){startDrill('mist',MISTAKES,mistQ,8,MISTAKES.length,'mistStart')},
 verbStart(){startDrill('verb',VERBS,verbQ,10,VERBS.length,'verbStart')},
 // A sentence can be right in other words. The learner says so, and the word goes back to how it was before the miss.
 writeOk(){
  const q=V.qs[V.i];if(V.ok||!V.typed||q.ty!=='write')return;
  if(V.was)S.words[q.id]=V.was;else delete S.words[q.id];
  V.miss.pop();V.ok=true;V.score++;addXP(10);grade(q.id,2);persist();rerender();feedback(true,'ถูกต้อง');const b=document.getElementById('nextBtn');if(b)b.focus()},
 // Which syllable is loud. Words already learned come first, otherwise the words of the learner's level.
 stressStart(){
  const known=STRESS.filter(x=>seen(x[0])),lv=courseTopics().slice(0,12).map(t=>t.id);
  const all=known.length>=12?known:STRESS.filter(x=>lv.includes(byId[x[0]].t)),late=all.filter(x=>x[2]>1);
  // Most words are loud at the start. Keep it even, or always answering 1 would do.
  startDrill('stress',late.concat(shuffle(all.filter(x=>x[2]===1)).slice(0,Math.max(5,late.length))),([w,n,at])=>({id:w,hear:1,label:'เสียงหนักอยู่พยางค์ไหน',prompt:byId[w].th,en:w,
   opts:Array.from({length:n},(_,i)=>'พยางค์ที่ '+(i+1)),ans:'พยางค์ที่ '+at,full:w,why:`/${IPA[w]}/ เครื่องหมาย ˈ อยู่หน้าพยางค์ที่ออกเสียงหนัก`}),10,STRESS.length,'stressStart');say(V.items[0].en)},
 endsStart(){
  const ed=['/t/','/d/','/ɪd/'],s=['/s/','/z/','/ɪz/'];
  startDrill('ends',ENDS,([w,at,th])=>({id:w,hear:1,label:'ท้ายคำนี้ออกเสียงแบบไหน',prompt:th,en:w,opts:ed.includes(at)?ed:s,ans:at,full:w,
   why:{'/t/':'-ed ตามหลังเสียงไม่ก้อง จึงเป็น /t/','/d/':'-ed ตามหลังสระหรือเสียงก้อง จึงเป็น /d/','/ɪd/':'-ed ตามหลัง t หรือ d จึงเพิ่มเป็นอีกพยางค์ /ɪd/','/s/':'-s ตามหลังเสียงไม่ก้อง จึงเป็น /s/','/z/':'-s ตามหลังสระหรือเสียงก้อง จึงเป็น /z/','/ɪz/':'ตามหลังเสียง s z sh ch หรือ j จึงเพิ่มเป็นอีกพยางค์ /ɪz/'}[at]}),10,ENDS.length,'endsStart');say(V.items[0].en)},
 comboStart(){startDrill('combo',COMBOS,gapQ('คำไหนใช้คู่กัน'),8,COMBOS.length,'comboStart')},
 mailStart(){startDrill('mailq',MAILQ,gapQ('เติมคำในอีเมล'),8,MAILQ.length,'mailStart')},
 async mailCopy(el){const m=MAILS.find(x=>x.id===el.dataset.m);try{await navigator.clipboard.writeText('Subject: '+m.sub+'\n\n'+m.lines.map(l=>l[0]).join('\n'));toast('คัดลอกแล้ว อย่าลืมเปลี่ยนชื่อและวันที่')}catch(e){toast('คัดลอกไม่ได้ ลองกดค้างที่ข้อความแทน')}},
 turnStart(){startDrill('turn',TURNS,turnQ,8,TURNS.length,'turnStart')},
 oppStart(){startDrill('opp',OPPS,oppQ,10,OPPS.length,'oppStart')},
 famStart(){startDrill('fam',FAMILIES,gapQ('เลือกรูปที่ถูกของคำ'),8,FAMILIES.length,'famStart')},
 mixupStart(){startDrill('mixup',MIXUPS,gapQ('คำไหนถูก'),8,MIXUPS.length,'mixupStart')},
 vsentStart(){startDrill('vsent',VERB_SENTS,verbSentQ,8,VERB_SENTS.length,'vsentStart')},
 slipStart(){const l=slips();if(!l.length){A.tab({dataset:{v:'review'}});return}V={view:'drill',slip:1,again:'slipStart',items:shuffle(l).slice(0,10).map(x=>x.make()),i:0,score:0,pick:null};render()},
 drillAns(el){
  const q=V.items[V.i],ok=q.opts[+el.dataset.i]===q.ans,st=q.st||V.store,m=st==='gq'?{}:S[st]=S[st]||{};slip(st,q.id,ok);V.pick=q.opts[+el.dataset.i];
  if(ok){V.score++;addXP(10);m[q.id]=1}else delete m[q.id];
  persist();rerender();feedback(ok,(ok?'ถูกต้อง ':'ยังไม่ถูก คำตอบคือ ')+q.ans);const b=document.getElementById('nextBtn');if(b)b.focus()},
 drillNext(){V.i++;V.pick=null;if(V.i>=V.items.length){V.finished=true;mark('t');persist()}render();const q=!V.finished&&V.items[V.i];if(q&&q.hear)say(q.en)},
 pairStart(el){
  const p=el.dataset.p,all=PAIRS.filter(g=>p==='all'||g.id===p).flatMap(g=>g.pairs.map(x=>[g,x]));
  let picks=shuffle(all);while(picks.length<10)picks=picks.concat(shuffle(all));
  const items=picks.slice(0,10).map(([g,[a,ta,b,tb]])=>{const say=Math.random()<.5?a:b;return{label:'ได้ยินคำไหน',say,ans:say,opts:shuffle([a,b]),both:[[a,ta],[b,tb]],tip:g.tip}});
  V={view:'nums',pairs:p,items,i:0,score:0};render();say(items[0].say)},
 abcStart(){V={view:'nums',abc:true,items:LETTERS.round(),i:0,score:0};render();say(V.items[0].say)},
 numsStart(){V={view:'nums',items:NUMS.round(),i:0,score:0};render();say(V.items[0].say)},
 numsAns(el){V.pick=V.items[V.i].opts[+el.dataset.i];numCheck(V.pick===V.items[V.i].ans)},
 numsSkip(){V.typed='';numCheck(false)},
 numsNext(){V.i++;V.answered=false;V.typed='';V.pick=null;if(V.i>=V.items.length){V.finished=true;mark('t');persist()}render();if(!V.finished)say(V.items[V.i].say)},
 placeStart(){V={view:'place',st:0,i:0,ok:0,qs:placeSet(LEVELS[0].id)};render()},
 placeAns(el){
  if(V.qs[V.i].opts[+el.dataset.i]===V.qs[V.i].ans)V.ok++;
  if(++V.i===V.qs.length||V.i-V.ok>1){
   const up=V.ok>=PLACE_N-1;
   if(up&&V.st<LEVELS.length-1){V.st++;V.i=0;V.ok=0;V.qs=placeSet(LEVELS[V.st].id)}
   else{V.finished=true;S.lv=LEVELS[V.st].id;persist()}
  }
  render()},
 reopen(){location.reload()},
 examStart(el){const lv=el.dataset.lv||S.lv||'A1';leave();V={view:'exam',lv,qs:examSet(lv),i:0,ok:0};render()},
 examAns(el){
  const q=V.qs[V.i];q.got=q.opts[+el.dataset.i];if(q.got===q.ans)V.ok++;
  // A word already learned but missed here comes back for review today.
  else if(q.w&&seen(q.w.id))S.words[q.w.id].due=Math.min(S.words[q.w.id].due,today());
  if(++V.i===V.qs.length){V.finished=true;const e=S.exam=S.exam||{},b=e[V.lv];if(!b||V.ok>=b.s)e[V.lv]={s:V.ok,d:today()};addXP(V.ok*5);mark('t');persist()}
  render();if(!V.finished&&V.qs[V.i].say)say(V.qs[V.i].say)},
 learnNext(){const t=courseTopics().find(t=>W.some(w=>w.t===t.id&&!seen(w.id)));t?learnTopic(t.id):A.quizAll()},
 learn(el){if(el.dataset.lv){S.lv=el.dataset.lv;persist()}learnTopic(el.dataset.t)},
 say(el,e){e.stopPropagation();say(el.dataset.t)},
 flip(){if(!V.shown){const quiet=!thaiFirst();V.shown=true;rerender();if(!quiet)cardVoice();const r=app.querySelector('.reveal');if(r)r.focus({preventScroll:true})}},
 grade(el,e){e.stopPropagation();const q=+el.dataset.q,id=V.list[V.i];V.rep=V.rep||{};
  V.undo=JSON.stringify({w:S.words[id]||null,xp:S.xp,day:S.days[dayKey(today())]||0,res:V.res,rep:V.rep,n:V.list.length});
  grade(id,q);
  // A card marked "not yet" comes back once at the end of this session, so it is seen again while fresh.
  if(!V.rep[id]){V.res[q]++;addXP(5);if(q===0){V.rep[id]=true;V.list.push(id)}}
  if(++V.i>=V.list.length){V.finished=true;mark('w')}V.shown=false;persist();render();cardVoice()},
 // Takes back the last answer on a card: the word, the points and the place in the set.
 flashUndo(){
  if(!V.undo||V.i<1)return;const u=JSON.parse(V.undo),id=V.list[V.i-1],k=dayKey(today());
  if(u.w)S.words[id]=u.w;else delete S.words[id];
  S.xp=u.xp;if(u.day)S.days[k]=u.day;else delete S.days[k];
  Object.assign(V,{res:u.res,rep:u.rep,i:V.i-1,undo:null,shown:true,finished:false});V.list.length=u.n;persist();render()},
 flashOpt(el){const k=el.dataset.k;S[k]=!S[k];persist();rerender();if(k==='auto')cardVoice()},
 startReview(){startFlash(shuffle(atRisk().slice(0,ROUND)),'ทบทวนคำที่ถึงกำหนด');V.review=true},
 quizAll(){lastQuiz=[learnedPool(),null,'แบบทดสอบรวม'];startQuiz(...lastQuiz)},
 quizType(el){const ty=el.dataset.q;lastQuiz=[ty==='pic'?picPool():learnedPool(),ty,{pic:'ดูภาพแล้วเลือกคำ',listen:'ฟังแล้วเลือก',spell:'สะกดคำ',dict:'ฟังประโยคแล้วพิมพ์',gap:'เติมคำในประโยค',write:'เขียนประโยค'}[ty]];startQuiz(...lastQuiz)},
 quizTopic(el){const t=el.dataset.t;lastQuiz=[W.filter(w=>w.t===t),null,'แบบทดสอบ · '+topicOf(t).th];startQuiz(...lastQuiz)},
 quizReview(){lastQuiz=[due(),null,'แบบทดสอบจากคำที่ถึงกำหนด'];startQuiz(...lastQuiz)},
 quizList(){lastQuiz=[[...new Set(V.list)].map(id=>byId[id]),null,'แบบทดสอบจากคำชุดนี้'];startQuiz(...lastQuiz)},
 quizAgain(){lastQuiz?startQuiz(...lastQuiz):A.quizAll()},
 ans(el){const q=V.qs[V.i],w=byId[q.id];V.pick=q.opts[+el.dataset.i];answer(V.pick===(q.ty==='en2th'?w.th:w.en))},
 skip(){V.typed='';answer(false)},
 next(){if(++V.i>=V.qs.length){V.finished=true;mark('w');persist()}V.answered=false;V.typed='';V.pick=null;render();const q=V.qs[V.i];if(!V.finished)playQ(q)},
 sentence(el){const t=el.dataset.t;lastSent=[t?W.filter(w=>w.t===t):learnedPool(),t?'เรียงประโยค · '+topicOf(t).th:'เรียงประโยค'];startSent(...lastSent)},
 sentAgain(){startSent(...lastSent)},
 dlgSent(el){const d=DIALOGUES.find(x=>x.id===el.dataset.d);if(!d)return;lastSent=[d.lines.map(l=>({ex:l[1],exth:l[2]})),'เรียงประโยค · '+d.th];startSent(...lastSent)},
 pickTile(el){const r=V.rounds[V.i];r.ans.push(r.bank.splice(+el.dataset.i,1)[0]);rerender()},
 unpick(el){const r=V.rounds[V.i];r.bank.push(r.ans.splice(+el.dataset.i,1)[0]);rerender()},
 // Puts back the tiles from the first wrong one on, so a learner can fix the sentence instead of starting over.
 sentRetry(){const r=V.rounds[V.i];let k=0;while(k<r.ans.length&&r.ans[k].t===r.tok[k])k++;r.bank=shuffle(r.ans.splice(k));V.checked=false;V.again=true;rerender()},
 sentClear(){const r=V.rounds[V.i];r.bank=r.bank.concat(r.ans);r.ans=[];rerender()},
 sentCheck(){const r=V.rounds[V.i];if(r.bank.length)return;V.checked=true;V.ok=r.ans.map(x=>x.t).join(' ')===r.tok.join(' ');if(V.ok&&!V.again){V.score++;addXP(10);persist()}rerender();feedback(V.ok,V.ok?'ถูกต้อง':'ยังไม่ถูก');if(V.ok)say(r.ex);const b=document.getElementById('nextBtn');if(b)b.focus()},
 sentNext(){if(++V.i>=V.rounds.length){V.finished=true;if(V.pat){const m=S.pat=S.pat||{};m[V.pat]=Math.max(m[V.pat]||0,V.score);mark('t');persist()}}V.checked=false;V.again=false;render()},
 speakStart(){startSpeak(learnedPool(),'ฝึกพูด')},
 listen(){const it=V.items[V.i];hear(speakTarget(it),it.kind,ok=>grade(it.id,ok?2:1))},
 speakSkip(){try{rec&&rec.abort()}catch(e){}V.state='done';V.ok=false;A.speakNext()},
 speakNext(){if(++V.i>=V.items.length)V.finished=true;V.state='idle';V.tries=0;V.heard='';V.err='';V.ok=false;render()},
 exMore(el){const w=byId[el.dataset.id];if(!w)return;el.insertAdjacentHTML('afterend',moreExHtml(w));const b=el.nextElementSibling;el.remove();b.focus({preventScroll:true})},
 wordMore(){const l=wordMatches(V.q||''),at=V.n||PAGE,ul=document.getElementById('wlist');V.n=at+PAGE;ul.insertAdjacentHTML('beforeend',l.slice(at,V.n).map(wordRow).join(''));document.getElementById('wmore').innerHTML=moreHtml(l);markLang();const b=ul.children[at]&&ul.children[at].querySelector('button');if(b)b.focus()},
 wordFilter(el){V.n=0;V.f=el.dataset.s;V.q=document.getElementById('wsearch').value;rerender()},
 // The list in the same form it is typed in, to send to a friend or paste back later.
 async mineCopy(){const t=S.mine.map(m=>m.en+' = '+m.th+(m.ex?' | '+m.ex:'')).join('\n');try{await navigator.clipboard.writeText(t);V.msg='คัดลอกแล้ว '+S.mine.length+' คำ วางส่งให้เพื่อนหรือเก็บในโน้ตได้'}catch(e){V.msg='คัดลอกไม่ได้ในเบราว์เซอร์นี้'}rerender()},
 diaryOpen(){leave();V={view:'diary',...diaryDraft};render()},
 diaryNext(){V={view:'diary',p:diaryTopic(V.p)};render()},
 diaryEdit(){V.done=false;V.msg='';render();const t=document.getElementById('diaryText');if(t)t.focus()},
 diarySave(){
  const t=document.getElementById('diaryText').value.trim();V.text=t;
  if(t.split(/\s+/).filter(w=>/[A-Za-z]/.test(w)).length<4){V.msg='ลองเขียนอย่างน้อยหนึ่งประโยคเต็มก่อน';rerender();return}
  const d=dayKey(today()),old=S.diary||[],again=old.some(x=>x.d===d);
  S.diary=[{d,p:V.p,t}].concat(old.filter(x=>!(x.d===d&&x.p===V.p))).slice(0,100);
  V.done=true;V.del=null;diaryDraft={};if(!again)addXP(20);mark('t');persist();render()},
 diaryDel(el){
  const i=+el.dataset.i,box=document.getElementById('diaryText');if(box)V.text=box.value;
  if(V.del!==i){V.del=i;rerender();return}
  S.diary.splice(i,1);V.del=null;persist();rerender()},
 mineOpen(){leave();V={view:'mine'};render()},
 mineAdd(){
  const t=document.getElementById('mineText').value,r=parseMine(t);
  if(!t.trim())return;
  if(r.add.length){S.mine=(S.mine||[]).concat(r.add);syncMine();persist()}
  V.text=r.bad.join('\n');V.del=null;
  V.msg=[r.add.length?`เพิ่มแล้ว ${r.add.length} คำ`:'',r.dup.length?`มีอยู่แล้ว: ${r.dup.join(', ')}`:'',r.bad.length?`อ่านไม่ออก ${r.bad.length} บรรทัด ลองพิมพ์แบบ อังกฤษ = ไทย`:''].filter(Boolean).join(' · ');
  rerender()},
 mineDel(el){
  const id=el.dataset.id;V.msg='';
  if(V.del!==id){V.del=id;V.text=document.getElementById('mineText').value;rerender();return}
  S.mine=S.mine.filter(m=>mineId(m.en)!==id);delete S.words[id];V.del=null;syncMine();persist();rerender()},
 quiet(el){const on=!!el.dataset.s;if(on)stopSay();S.quiet=on;applyVoice();persist();rerender();toast(on?'โหมดเงียบแล้ว':'เปิดเสียงแล้ว')},
 theme(el){S.theme=el.dataset.s;applyTheme();persist();rerender()},
 setLevel(el){S.lv=el.dataset.lv;persist();rerender()},
 textSize(el){S.big=+el.dataset.s;applySize();persist();rerender()},
 rate(el){S.rate=+el.dataset.r;persist();rerender();say('This is how fast I will speak.')},
 weakFlash(){startFlash(weak().slice(0,10),'ทบทวนคำที่ตอบผิดบ่อย')},
 weakQuiz(){lastQuiz=[weak(),null,'แบบทดสอบคำที่ตอบผิดบ่อย'];startQuiz(...lastQuiz)},
 missFlash(){startFlash([...new Set(V.miss)].map(id=>byId[id]),'ทบทวนคำที่ผิด')},
 gramMix(){const done=GRAMMAR.filter(g=>S.gram[g.id]!==undefined);const qs=shuffle((done.length>=2?done:GRAMMAR).flatMap(allQs)).slice(0,8);V={view:'gram',g:'mix',mix:{id:'mix',en:'Mixed review',th:'ทบทวนไวยากรณ์รวม',lv:'รวม',points:[],qs},i:0,score:0,pick:null,order:shuffle(qs[0][1])};render()},
 gramMiss(){const qs=shuffle(V.miss),g=curG();V={view:'gram',g:'mix',mix:{...g,id:'mix',points:[],qs},i:0,score:0,pick:null,order:shuffle(qs[0][1])};render()},
 gramOpen(el){V={view:'gram',g:el.dataset.g,i:-1,score:0};render()},
 // A lesson done before asks three other questions and one of the first ones.
 gramStart(){let g=curG();if(!V.mix&&S.gram[g.id]!==undefined&&MOREQ[g.id]){V.set=shuffle(shuffle(MOREQ[g.id]).slice(0,g.qs.length-1).concat([shuffle(g.qs)[0]]));g=curG()}V.i=0;V.pick=null;V.order=shuffle(g.qs[0][1]);render()},
 gramAns(el){const g=curG();const q=g.qs[V.i];V.pick=V.order[+el.dataset.i];const ok=V.pick===q[2];slip('gq',q[0],ok);if(ok){V.score++;addXP(10)}else(V.miss=V.miss||[]).push(q);persist();rerender();feedback(ok,ok?'ถูกต้อง':'ยังไม่ถูก คำตอบคือ '+q[2]);const b=document.getElementById('nextBtn');if(b)b.focus()},
 gramNext(){const g=curG();V.i++;V.pick=null;if(V.i>=g.qs.length){V.finished=true;if(!V.mix)S.gram[g.id]=Math.max(S.gram[g.id]||0,V.score);mark('g');persist()}else V.order=shuffle(g.qs[V.i][1]);render()},
 daily(){startFlash(dailyList(),'บทเรียนวันนี้: ทบทวนและคำใหม่');V.daily=true},
 // The next conversation not heard yet, from the learner's level on; when all are done, any one but the last.
 hearNext(){const h=S.hear||{},all=fromLevel(DIALOGUES);A.hearOpen((all.find(d=>h[d.id]===undefined)||shuffle(all.filter(d=>d.id!==V.d))[0]).id)},
 hearAgain(){A.hearOpen(V.d)},
 hearOpen(id){stopSay();V={view:'hear',d:id,i:0,score:0,pick:null,order:shuffle(HEAR[id][0][1])};render();A.dlgPlay()},
 hearAns(el){const o=HEAR[V.d][V.i][1],ok=V.order[+el.dataset.i]===o[0];V.pick=V.order[+el.dataset.i];if(ok){V.score++;addXP(10);persist()}rerender();feedback(ok,ok?'ถูกต้อง':'ยังไม่ถูก คำตอบคือ '+o[0]);const b=document.getElementById('nextBtn');if(b)b.focus()},
 hearGo(){V.i++;V.pick=null;if(V.i>=HEAR[V.d].length){V.finished=true;const h=S.hear=S.hear||{};h[V.d]=Math.max(h[V.d]||0,V.score);mark('t');persist()}else V.order=shuffle(HEAR[V.d][V.i][1]);render()},
 dlgOpen(el){V={view:'dlg',d:el.dataset.d,mode:'read',i:0,score:0};render()},
 topicPlay(el){sayAll(W.filter(w=>w.t===el.dataset.t).flatMap(w=>[['A',w.en+'.'],['B',w.ex]]).filter(l=>l[1]))},
 // Learned words with their sentences, the ones closest to being forgotten first.
 earPlay(){const p=atRisk().concat(shuffle(W.filter(w=>seen(w.id)&&S.words[w.id].due>today()))).slice(0,20);const th=thaiVoice();sayAll(p.flatMap(w=>[['A',w.en+'.'],['T',th&&w.th.replace(/\(.*?\)/g,'')],['B',w.ex]]).filter(l=>l[1]))},
 stopSay(){stopSay()},
 dlgPlay(){sayAll(DIALOGUES.find(x=>x.id===V.d).lines)},
 dlgStart(){const d=DIALOGUES.find(x=>x.id===V.d);V.mode='practice';V.i=0;V.pick=null;V.peek=false;V.order=dlgOrder(d,bPos(d)[0]);render()},
 roleStart(){leave();V={view:'dlg',d:V.d,mode:'role',i:-1,score:0};A.roleNext()},
 roleNext(){const d=DIALOGUES.find(x=>x.id===V.d),pos=bPos(d);V.i++;Object.assign(V,{state:'idle',tries:0,heard:'',err:'',ok:false,show:false});
  if(V.i>=pos.length){V.finished=true;mark('t');persist()}render();
  if(!V.finished&&pos[V.i]>0)say(d.lines[pos[V.i]-1][1])},
 roleListen(){const d=DIALOGUES.find(x=>x.id===V.d);hear(d.lines[bPos(d)[V.i]][1],'line')},
 roleShow(){V.show=true;rerender()},
 roleSelf(el){try{rec&&rec.abort()}catch(e){}V.state='done';V.heard='';V.err='';if(el.dataset.ok==='1'){V.score++;addXP(5);persist()}rerender();const b=document.getElementById('nextBtn');if(b)b.focus()},
 dlgAns(el){const d=DIALOGUES.find(x=>x.id===V.d),at=bPos(d)[V.i],ans=d.lines[at][1];V.pick=V.order[+el.dataset.i];const ok=V.pick===ans;if(ok){V.score++;addXP(10);persist()}rerender();feedback(ok,ok?'ถูกต้อง':'ยังไม่ใช่');say(ans);const b=document.getElementById('nextBtn');if(b)b.focus()},
 dlgNext(){const d=DIALOGUES.find(x=>x.id===V.d),pos=bPos(d);V.i++;V.pick=null;if(V.i>=pos.length){V.finished=true;S.dlg[d.id]=Math.max(S.dlg[d.id]||0,V.score);mark('t');persist()}else V.order=dlgOrder(d,pos[V.i]);render()},
 readOpen(el){leave();V={view:'read',r:el.dataset.r,i:-1,score:0,open:{}};render()},
 line(el){if(canSpeak()){say(el.dataset.t);followLine(+el.dataset.line)}},
 // Puts a phrase from a story, with its sentence, among the learner's own words.
 glossKeep(el){
  const r=curR(),k=el.dataset.w,d=el.closest('details'),line=r.lines.find(l=>l[0].includes(k));if(hasWord(k))return;
  S.mine=(S.mine||[]).concat(cleanMine([{en:k[0].toLowerCase()+k.slice(1),th:r.words[k],ex:line?line[0]:''}]));
  syncMine();persist();rerender();if(d)app.querySelector('details.again').open=true;toast('เก็บแล้ว จะอยู่ในบทเรียนวันนี้ครั้งถัดไป')},
 gloss(el){const w=el.dataset.w,d=el.closest('details');V.open[w]=!V.open[w];rerender();if(d)app.querySelector('details.again').open=true;if(V.open[w])say(w)},
 shadow(){
  const st=V.view==='read',o=st?curR():DIALOGUES.find(x=>x.id===V.d);leave();
  V={view:'shadow',lines:o.lines.map(l=>st?l:[l[1],l[2]]),title:o.th,from:st?{view:'read',r:o.id,i:-1,score:0,open:{}}:{view:'dlg',d:o.id,mode:'read',i:0,score:0},i:0};render();A.shadowSay()},
 phrTab(el){V.job=!!el.dataset.job;V.open=null;rerender()},
 phrOpen(el){V={view:'phrases',open:el.dataset.p};render();const d=app.querySelector('.pgrp[open]');if(d)try{d.scrollIntoView({block:'start'})}catch(e){}},
 fav(el,e){
  if(e)e.stopPropagation();const en=el.dataset.t,on=!isFav(en);if(on&&(S.fav||[]).length>=FAV_MAX){toast('เก็บได้ไม่เกิน '+FAV_MAX+' ประโยค');return}
  S.fav=on?[en,...(S.fav||[])]:S.fav.filter(x=>x!==en);persist();
  for(const b of app.querySelectorAll('[data-act=fav]'))if(b.dataset.t===en)b.setAttribute('aria-pressed',on);
  toast(on?'เก็บประโยคนี้แล้ว':'เอาออกจากที่เก็บไว้แล้ว')},
 favSent(){lastSent=[favLines().map(([ex,exth])=>({ex,exth})),'ประโยคที่เก็บไว้'];startSent(...lastSent)},
 favShadow(){leave();V={view:'shadow',lines:shuffle(favLines()).slice(0,10),title:'ประโยคที่เก็บไว้',from:{view:'favs'},i:0};render();A.shadowSay()},
 patOpen(el){leave();V={view:'pat',p:el.dataset.p};render()},
 patSent(el){const p=PATTERNS.find(x=>x.id===el.dataset.p);startSent(p.lines.map(([ex,exth])=>({ex,exth})),'โครงประโยค · '+p.en);V.pat=p.id},
 patShadow(el){const p=PATTERNS.find(x=>x.id===el.dataset.p);leave();V={view:'shadow',lines:p.lines,title:p.th,from:{view:'pat',p:p.id},i:0};render();A.shadowSay()},
 phrShadow(el){const g=PHRASES.find(x=>x.id===el.dataset.p);leave();V={view:'shadow',lines:g.lines,title:g.th,from:{view:'phrases',open:g.id},i:0};render();A.shadowSay()},
 phrStart(el){
  const id=el.dataset.p||V.pid,g=PHRASES.find(x=>x.id===id);
  startDrill('phr',g.lines,([en,th])=>({id:en,label:'พูดเป็นภาษาอังกฤษว่าอย่างไร',prompt:th,en:'',opts:shuffle([en,...shuffle(g.lines.filter(x=>x[0]!==en)).slice(0,2).map(x=>x[0])]),ans:en,full:en,why:''}),8,PHRASES.reduce((n,x)=>n+x.lines.length,0),'phrStart');V.pid=id},
 shadowSay(el){say(V.lines[V.i][0],el&&el.dataset.slow?0.6:undefined)},
 ownStart(){return ownStart()},
 ownStop(){if(own&&own.mr&&own.mr.state==='recording')own.mr.stop()},
 ownPlay(){stopSay();ownPlay()},
 shadowNext(){ownClear();V.own='';if(++V.i>=V.lines.length){V.finished=true;addXP(10);mark('t');persist();stopSay();render()}else{render();A.shadowSay()}},
 shadowAgain(){V.i=0;V.finished=false;render();A.shadowSay()},
 shadowBack(){ownClear();stopSay();V=V.from;render()},
 peekOn(){V.peek=!V.peek;rerender()},
 peek(el){
  const t=el.dataset.w,m=meaning(t),box=document.getElementById('peek');if(!box)return;
  for(const x of app.querySelectorAll('.tw.on'))x.classList.remove('on');el.classList.add('on');
  box.innerHTML=`${spk(t)}<span><b lang="en">${esc(t)}</b>${m&&m.en.toLowerCase()!==t.toLowerCase()?` <span class="note">มาจาก <span lang="en">${esc(m.en)}</span></span>`:''}<br>${m?esc(m.th):'ยังไม่มีคำนี้ในแอป ลองดูคำแปลทั้งประโยค'}</span>${m&&m.id?seen(m.id)?'<span class="lv">เรียนแล้ว</span>':`<button class="back" data-act="peekKeep" data-id="${esc(m.id)}">+ เรียนคำนี้</button>`:''}`;say(t)},
 // An unknown word met while reading joins the words to review today.
 peekKeep(el){const id=el.dataset.id;if(!seen(id)&&byId[id]){S.words[id]={box:0,due:today(),r:0,x:0};persist();setTabs()}el.outerHTML='<span class="lv" role="status">เพิ่มแล้ว</span>';toast('คำนี้จะอยู่ในการทบทวนวันนี้')},
 readTh(){V.th=!V.th;rerender()},
 readHide(){V.hide=!V.hide;stopSay();render();if(V.hide)A.readPlay()},
 readPlay(){sayAll(curR().lines.map(l=>['B',l[0]]))},
 readStart(){leave();V.i=0;V.pick=null;V.th=false;V.peek=false;V.order=shuffle(curR().qs[0][1]);render()},
 readAns(el){const q=curR().qs[V.i];V.pick=V.order[+el.dataset.i];const ok=V.pick===q[2];if(ok){V.score++;addXP(10);persist()}rerender();feedback(ok,ok?'ถูกต้อง':'ยังไม่ถูก คำตอบคือ '+q[2]);const b=document.getElementById('nextBtn');if(b)b.focus()},
 readNext(){const r=curR();V.i++;V.pick=null;if(V.i>=r.qs.length){V.finished=true;S.read[r.id]=Math.max(S.read[r.id]||0,V.score);mark('t');persist()}else V.order=shuffle(r.qs[V.i][1]);render()},
 setCards(el){S.set=+el.dataset.n;persist();rerender()},
 goal(el){S.goal=+el.dataset.g;persist();rerender()},
 share(){navigator.share({title:'ฝึกอังกฤษทุกวัน',text:`ฝึกภาษาอังกฤษต่อเนื่อง ${streak()} วัน เรียนไปแล้ว ${learnedCount()} คำ`,url:SITE}).catch(()=>{})},
 remindFile(){saveFile('english-daily-reminder.ics',remindFile(),'text/calendar')},
 backup(){S.bak=today();persist();saveFile('english-daily-backup-'+dayKey(today())+'.json',JSON.stringify(S),'application/json');V.msg='บันทึกไฟล์สำรองแล้ว';if(V.view==='stats')toast(V.msg);rerender()},
 async copyBackup(){const code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));try{await navigator.clipboard.writeText(code);S.bak=today();persist();V.msg='คัดลอกรหัสสำรองแล้ว เก็บไว้ในโน้ตหรือแชตของตัวเองได้'}catch(e){V.restore=false;V.msg='คัดลอกไม่ได้ ลองใช้ปุ่มบันทึกไฟล์สำรองแทน'}rerender()},
 restoreOpen(){V.restore=true;V.msg='';rerender()},
 restoreClose(){V.restore=false;rerender()},
 restoreText(){const t=document.getElementById('restoreText').value.trim();let o=null;try{o=JSON.parse(t)}catch(e){try{o=JSON.parse(decodeURIComponent(escape(atob(t))))}catch(e2){}}restoreFrom(o)},
 askReset(){V.confirmReset=true;rerender()},
 noReset(){V.confirmReset=false;rerender()},
 undoReplace(){const o=safeCopy();if(o)restoreFrom(o)},
 doReset(){keepSafe();const old=S;S=fresh();for(const k of ['goal','set','rate','big','auto','rev','rem','theme','voice'])if(k in old)S[k]=old[k];syncMine();persist();V={view:'settings',msg:'ล้างความคืบหน้าแล้ว'};render()}
};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el||el.disabled)return;
 const f=A[el.dataset.act];if(f)f(el,e);
});
// Before progress is cleared or replaced, keep one copy on this device so the step can be undone.
const SAFE=KEY+'-before';
function keepSafe(){if(learnedCount()||S.xp)try{localStorage.setItem(SAFE,JSON.stringify(S))}catch(e){}}
function safeCopy(){try{return clean(JSON.parse(localStorage.getItem(SAFE)||'null'))}catch(e){return null}}
function restoreFrom(o){
 const c=clean(o);
 if(!c||(!Object.keys(c.words).length&&!c.xp)){V.msg='อ่านข้อมูลสำรองไม่ได้ ลองตรวจว่าคัดลอกมาครบ';rerender();return}
 keepSafe();S=c;syncMine();persist();V={view:'settings',msg:`กู้คืนแล้ว: ${learnedCount()} คำ ${S.xp} XP`};render();
}
document.addEventListener('click',e=>{const s=e.target.closest('.lvl>summary,.more>summary');if(s)openLv[s.parentNode.dataset.lv]=!s.parentNode.open});
document.addEventListener('input',e=>{
 if(e.target.id==='diaryText'){V.text=e.target.value;diaryDraft={p:V.p,text:V.text};return}
 if(e.target.id!=='wsearch')return;
 V.q=e.target.value;V.n=0;const list=wordMatches(V.q);
 document.getElementById('wlist').innerHTML=rowsHtml(list);document.getElementById('wmore').innerHTML=moreHtml(list);document.getElementById('wles').innerHTML=foundLessons(V.q||'');document.getElementById('wphr').innerHTML=foundLines(V.q||'');
 document.getElementById('wcount').textContent=list.length?list.length+' คำ':'ไม่พบคำนี้ ลองพิมพ์คำอื่น';
 markLang();
});
document.addEventListener('change',e=>{
 if(e.target.id==='voiceSel'){S.voice=e.target.value;persist();say('This is how I will read to you.');return}
 if(e.target.id==='remTime'&&e.target.value){S.rem=e.target.value;persist();app.querySelector('.lnk').href=remindLink();return}
 if(e.target.id!=='restoreFile'||!e.target.files[0])return;
 const r=new FileReader();r.onload=()=>{let o=null;try{o=JSON.parse(r.result)}catch(x){}restoreFrom(o)};r.readAsText(e.target.files[0]);
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.dataset.form==='nums'&&V.abc&&!V.answered){const f=s=>s.toLowerCase().replace(/\s/g,''),v=document.getElementById('spell').value;if(!v.trim())return;V.typed=v;numCheck(f(v)===f(V.items[V.i].ans));return}
 if(e.target.dataset.form==='nums'&&!V.answered){const v=document.getElementById('spell').value.replace(/\D/g,'');if(!v)return;V.typed=document.getElementById('spell').value;numCheck(v===V.items[V.i].ans);return}
 if(e.target.dataset.form==='spell'&&!V.answered){const v=document.getElementById('spell').value;if(!v.trim())return;V.typed=v;const q=V.qs[V.i],w=byId[q.id];answer(q.ty==='dict'||q.ty==='write'?tokScore(v,w.ex)>=0.8:norm(v)===norm(w.en))}
});
document.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT')return;
 if(V.view==='flash'&&!V.finished){
  if(e.key===' '||e.key==='Enter'){if(!V.shown){e.preventDefault();A.flip()}}
  else if(V.shown&&['1','2','3'].includes(e.key)){const b=app.querySelector(`[data-act=grade][data-q="${+e.key-1}"]`);if(b)b.click()}
 }
 // Number keys pick a choice in every kind of question.
 if(/^[1-4]$/.test(e.key)){const b=app.querySelectorAll('.opts .opt')[+e.key-1];if(b&&!b.disabled)b.click()}
 // Enter moves on to the next question once an answer is shown (a focused button handles its own Enter).
 if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){const nb=document.getElementById('nextBtn');if(nb){e.preventDefault();nb.click();return}}
});

/* ---------- going back ---------- */
// Leaving a screen stops the microphone and any long reading.
function leave(){ownClear();try{rec&&rec.abort()}catch(e){}if(reading)stopSay()}
// One step back inside the app. Says false on the home page, where there is nothing to go back to.
function goBack(){
 if(V.view==='home')return false;
 leave();
 const up={gram:'glist',favs:'home',pat:'pats',sheets:'glist',drill:V.store==='phr'?'phrases':'home',dlg:'dlist',read:'rlist',settings:'stats',mine:'words'}[V.view];
 V=V.view==='shadow'?V.from:up?{view:up}:V.topic&&V.view!=='topic'?{view:'topic',topic:V.topic}:{view:'home'};
 render();return true;
}
window.__back=goBack;
// The phone's back button or gesture: one extra history entry stands for "somewhere inside the app",
// so going back returns to the screen before instead of closing the app.
const useHistory=!AND&&!window.claude;
let undoing=false;
function syncHistory(){
 if(!useHistory||undoing)return;
 const inside=!!(history.state&&history.state.inside);
 try{if(V.view!=='home'&&!inside)history.pushState({inside:true},'');
 else if(V.view==='home'&&inside){undoing=true;history.back()}}catch(e){}
}
addEventListener('popstate',()=>{
 if(!useHistory)return;
 if(undoing){undoing=false;syncHistory();return}
 if(!(history.state&&history.state.inside))goBack();
});
/* ---------- staying up to date ---------- */
// Redraw a page that only shows numbers; never interrupt an exercise, a search or a restore.
function refresh(){if(['home','topic','review','stats','settings'].includes(V.view)&&!V.restore)rerender()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today()!==shownDay){shownDay=today();refresh()}});
// The same app open in another tab saved something newer: use it, so neither tab overwrites the other.
addEventListener('storage',e=>{
 if(e.key!==KEY||!e.newValue)return;
 try{const o=clean(JSON.parse(e.newValue));if(o&&o.updated>S.updated){S=o;syncMine();refresh()}}catch(x){}
});
/* keep place across a new version */
const hot=window.claude&&window.claude.hot;
function start(d){
 if(d&&d.view&&['home','topic','review','stats'].includes(d.view))V={view:d.view,topic:d.topic};
 if(V.view==='topic'&&V.topic!=='mine'&&!TOPICS.some(t=>t.id===V.topic))V={view:'home'};
 // Shortcuts on the app's icon open straight into an activity: ?go=review, ?go=daily or a page name.
 const go=useHistory?new URLSearchParams(location.search).get('go'):null;
 if(go){
  try{history.replaceState(null,'',location.pathname)}catch(e){}
  if(go==='daily'){A.daily();return}
  if(go==='review'&&due().length){A.startReview();return}
  if(['review','words','stats','settings','vlist','plist','glist','dlist','rlist','mine','diary','phrases','sheets','abc','pats','favs','mails'].includes(go))V={view:go};
 }
 render();
}
if(hot&&hot.snapshot)hot.snapshot(()=>({view:busy()?'home':V.view==='flash'||V.view==='quiz'||V.view==='sent'?'home':V.view,topic:V.topic||null}));
hot&&hot.ready?hot.ready(start):start(hot&&hot.data||{});
initDb();initTts().then(()=>{if(V.view==='home')rerender()});
window.__app={get S(){return S},get V(){return V},A,W,TOPICS,grade,clean,restoreFrom,today,gapOf,twins,pics:{PICS,LIKE:PIC_LIKE}};
}
