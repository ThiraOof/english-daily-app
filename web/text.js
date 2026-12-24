// Comparing what a learner typed or said with the right answer. Nothing here touches the page, so plain Node can test it.
const TEXT=(()=>{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Puts typed and spoken answers in one plain form, so "I'm", "Im" and "I am" or "2" and "two" count as the same.
const SHORT=[[/\b(can)(not|'?t| not)\b/g,'cannot'],[/\bwon'?t\b/g,'will not'],[/\blet'?s\b/g,'let us'],[/\b(do|does|did|is|are|was|were|have|has|had|would|should|could|must|need)n'?t\b/g,'$1 not'],
 [/\b(i)'?m\b/g,'$1 am'],[/\b(you|we|they)'re\b/g,'$1 are'],[/\b(i|you|we|they)'ve\b/g,'$1 have'],[/\b(i|you|he|she|it|we|they)'ll\b/g,'$1 will'],[/\b(i|you|he|she|we|they)'d\b/g,'$1 would'],
 [/\b(it|he|she|that|there|here|what|where|who|how)'s\b/g,'$1 is'],[/\b(it|that|what)s\b/g,'$1 is'],[/\b(\d+):00\b/g,"$1 o'clock"],[/\b1st\b/g,'first'],[/\b2nd\b/g,'second'],[/\b3rd\b/g,'third'],[/(\d),(\d{3})/g,'$1$2'],[/%/g,' percent'],
 // British spellings
 [/\bcolour/g,'color'],[/\bgrey\b/g,'gray'],[/\bneighbour/g,'neighbor'],[/\bfavourite/g,'favorite'],[/\b(apolog|organ|real)is(e|ed|ing)\b/g,'$1iz$2'],[/\bcentre\b/g,'center'],[/\btravell/g,'travel'],[/\bpractise/g,'practice'],[/\btheatre/g,'theater'],[/\b(kilo|centi|)metre/g,'$1meter'],[/\blicence/g,'license'],[/\bprogramme\b/g,'program'],[/\bmum\b/g,'mom'],[/\bok\b/g,'okay']];
function norm(s){
 s=s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2018\u2019\u02BC]/g,"'");for(const[a,b]of SHORT)s=s.replace(a,b);
 return s.replace(/\d{1,5}/g,n=>' '+NUMS.words(+n)+' ').replace(/-/g,' ').replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim();
}
// Words that sound the same as ours: speech recognition may write either one.
const SAME={eye:['i','aye'],hour:['our'],buy:['by','bye'],write:['right'],flower:['flour'],week:['weak'],red:['read'],blue:['blew'],know:['no'],see:['sea','c'],tea:['tee','t'],bread:['bred'],plane:['plain'],road:['rode'],bored:['board'],new:['knew'],nose:['knows'],read:['reed'],loan:['lone'],wear:['where'],tax:['tacks'],son:['sun'],sun:['son'],meat:['meet'],meet:['meat'],hear:['here'],here:['hear'],sea:['see','c'],there:['their'],night:['knight'],aunt:['ant'],wait:['weight'],wife:['waif'],horse:['hoarse'],one:['won'],win:['when']};
// How much of a sentence someone got right, word by word, in order (0 to 1).
function tokScore(got,want){
 const a=norm(got).split(' ').filter(Boolean),b=norm(want).split(' ').filter(Boolean);if(!b.length)return 0;
 const dp=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);
 return dp[a.length][b.length]/Math.max(b.length,a.length);
}
// The right sentence with the words the learner missed marked.
function missedWords(got,want){
 const a=norm(got).split(' ').filter(Boolean),words=want.split(' '),b=[],of=[];
 words.forEach((w,i)=>norm(w).split(' ').filter(Boolean).forEach(x=>{b.push(x);of.push(i)}));
 const dp=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)dp[i][j]=a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
 const miss=new Set();let i=0,j=0;
 while(j<b.length){if(i<a.length&&a[i]===b[j]){i++;j++}else if(i<a.length&&dp[i+1][j]>=dp[i][j+1])i++;else miss.add(of[j++])}
 return words.map((w,k)=>miss.has(k)?`<mark class="miss">${esc(w)}</mark>`:esc(w)).join(' ');
}
// Letters to add, drop or change to turn one word into the other.
function editDist(a,b){
 let p=Array.from({length:b.length+1},(_,j)=>j);
 for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}
 return p[b.length];
}
// Syllables in a word, counted from its sounds.
const SYL=/aɪ|aʊ|ɔɪ|eɪ|oʊ|[iuɑɔɜ]ː|[iuɪʊeɛæʌəɑɔɜɚɝao]/g;
const syllables=s=>(s.match(SYL)||[]).length+(/[bdfɡgkptszʃʒθðv][ln]$/.test(s)?1:0);
// The usual forms of a word: plural, -s, -ed, -ing, and the irregular ones passed in.
// Longer verbs that double their last letter: admitted, preferred, beginning.
const DOUBLES=/^(admit|permit|commit|submit|prefer|refer|transfer|occur|regret|begin|forget|control|equip|plan|shop|stop|drop)$/;
function wordForms(w,pos,irregular){
 const f=new Set([w]);
 if(/^(n|v)\./.test(pos)&&/^[a-z]{2,}$/.test(w)){
  f.add(/(s|x|z|ch|sh|o)$/.test(w)?w+'es':/[^aeiou]y$/.test(w)?w.slice(0,-1)+'ies':w+'s');
  if(/^v/.test(pos)){
   const e=/e$/.test(w),stem=/[^aeiou][aeiou][bdgmnprt]$/.test(w)&&w.length<5||DOUBLES.test(w)?w+w.slice(-1):w;
   f.add(e?w+'d':/[^aeiou]y$/.test(w)?w.slice(0,-1)+'ied':stem+'ed');f.add(/ie$/.test(w)?w.slice(0,-2)+'ying':e&&!/ee$/.test(w)?w.slice(0,-1)+'ing':stem+'ing');
  }
 }
 for(const x of irregular||[])f.add(x.toLowerCase());
 return[...f];
}
// Finds a word or phrase in a sentence; its first word may be in any of its forms.
function wordRx(en,pos,irregular){
 const [w,...rest]=en.toLowerCase().split(' '),q=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 return new RegExp("(^|[^A-Za-z'])(?:"+wordForms(w,pos,irregular).map(q).join('|')+')'+rest.map(x=>' '+q(x)).join('')+"(?![A-Za-z'])",'i');
}
// Simple slips in something the learner wrote freely, as short Thai tips. It only looks for clear patterns:
// saying nothing is better than calling a good sentence wrong.
const TIPS=[
 [t=>/[\u0E00-\u0E7F]/.test(t),'ยังมีคำไทยอยู่ ลองค้นคำนั้นในหน้าคำศัพท์'],
 [t=>/(^|[\s"(])i(?=[\s'\u2019.,!?]|$)/.test(t),'I ที่แปลว่าฉัน เขียนตัวใหญ่เสมอ'],
 [t=>/^\s*["'(]*[a-z]/.test(t)||/[.?!]\s+["'(]*[a-z]/.test(t),'ขึ้นต้นประโยคด้วยตัวพิมพ์ใหญ่'],
 [t=>!/[.?!]["')\u2019\u201D]*\s*$/.test(t),'จบประโยคด้วยจุด หรือเครื่องหมาย ? หรือ !'],
 [t=>/(?:^|[.?!,]\s+|\b(?:and|but|because|so|when)\s+)(?:he|she|it)\s+(?:always\s+|often\s+|usually\s+|sometimes\s+)?(?:have|go|do|like|love|want|work|live|make|play|eat|need|look|taste)\b/i.test(t),'หลัง he, she, it กริยาปัจจุบันเติม s เช่น she likes, he has'],
 [t=>/\b(?:I am|I'm|I\u2019m)\s+(?:go|like|love|want|work|live|agree|have|need|think)\b/i.test(t),'I am ไม่ใช้นำหน้ากริยาธรรมดา เช่นใช้ I agree หรือ I like'],
 [t=>/\ba\s+(?:apple|egg|orange|umbrella|hour|old|English|animal|office|artist|engineer|easy|interesting|important|idea|onion|island|airport|aunt|uncle)\b/i.test(t),'หน้าคำที่ขึ้นต้นด้วยเสียงสระใช้ an เช่น an apple, an hour'],
 [t=>/\b(?:two|three|four|five|six|seven|eight|nine|ten|many|[2-9]|[1-9]\d+)\s+(?:day|hour|year|week|month|friend|cat|dog|book|brother|sister|minute|time|car|egg)\b/i.test(t),'มากกว่าหนึ่งต้องเติม s เช่น two days, many friends'],
 [t=>/\b(?:yesterday|last (?:night|week|month|year))\b[^.?!]*\bI (?:go|eat|buy|see|meet|have|do|make|come|take)\b/i.test(t)||/\bI (?:go|eat|buy|see|meet|do|make|come|take)\b[^.?!]*\b(?:yesterday|last (?:night|week|month|year))\b/i.test(t),'เรื่องในอดีตใช้กริยาช่อง 2 เช่น I went, I ate'],
 [t=>/\b(?!(?:had|that)\b)([a-z]+)\s+\1\b/i.test(t),'มีคำซ้ำติดกัน ลองอ่านทวนอีกครั้ง'],
 [t=>/\bvery (?:like|love|want)\b/i.test(t),'ชอบมากใช้ I like it very much หรือ I really like it']];
const writeTips=t=>TIPS.filter(([f])=>f(t)).map(x=>x[1]);
return{esc,norm,tokScore,missedWords,editDist,syllables,SAME,writeTips,wordRx,wordForms};
})();
