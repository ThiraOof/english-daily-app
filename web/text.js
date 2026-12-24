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
return{esc,norm,tokScore,missedWords,editDist,syllables,SAME};
})();
