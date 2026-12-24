// Letter names, and listening practice for names, codes and email addresses that someone spells out.
const LETTERS=(()=>{
const ABC=[['A','เอ'],['B','บี'],['C','ซี'],['D','ดี'],['E','อี'],['F','เอฟ'],['G','จี'],['H','เอช'],['I','ไอ'],['J','เจ'],['K','เค'],['L','แอล'],['M','เอ็ม'],['N','เอ็น'],['O','โอ'],['P','พี'],['Q','คิว'],['R','อาร์'],['S','เอส'],['T','ที'],['U','ยู'],['V','วี'],['W','ดับเบิลยู'],['X','เอ็กซ์'],['Y','วาย'],['Z','ซี (อเมริกัน) แซด (อังกฤษ)']];
// Names that are easy to take for each other, and how to tell them apart.
const LIKE=[
[['G','J'],'G อ่านว่า จี ส่วน J อ่านว่า เจ'],
[['A','E','I'],'A อ่านว่า เอ, E อ่านว่า อี, I อ่านว่า ไอ'],
[['B','P','V','D'],'V ให้ฟันบนแตะริมฝีปากล่าง ส่วน B และ P ปิดปากสนิทก่อนออกเสียง'],
[['M','N'],'M จบด้วยปากปิด ส่วน N จบด้วยลิ้นแตะเหงือก'],
[['F','S','X'],'ฟังเสียงท้าย F จบด้วยลมผ่านริมฝีปาก S จบด้วยเสียง ส X จบด้วยเสียง คส'],
[['L','R'],'L จบด้วยเสียง ล ส่วน R อ่านว่า อาร์'],
[['U','W','Q'],'U อ่านว่า ยู, W อ่านว่า ดับเบิลยู, Q อ่านว่า คิว'],
[['Y','I'],'Y อ่านว่า วาย ส่วน I อ่านว่า ไอ'],
[['H','A','K'],'H อ่านว่า เอช มีเสียง ช ตอนท้าย']];
const ASK=[['How do you spell that?','สะกดอย่างไร'],['Could you spell your name, please?','ช่วยสะกดชื่อหน่อยได้ไหม'],['It is spelled N, I, D.','สะกดว่า N I D'],['B as in book.','B อย่างในคำว่า book'],['Is that G or J?','ตัว G หรือตัว J'],['My email is nida at example dot com.','อีเมลของฉันคือ nida@example.com']];
const NAMES='Mark Jane Kevin Emily George Alice Peter Grace Victor Helen Wendy Bruce Susan Oliver Julia Simon Diana Frank Paula Henry Laura Martin Fiona Edward Maria Philip Vera Brian Joyce Ethan Nicole Walter Hazel Jason Sophie Ryan Clara Hugo Irene Leo'.split(' ');
const USER='nida mike jane paul ben lisa kate dan vera greg'.split(' ');
const pick=n=>Math.random()*n|0;
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const out=s=>[...s.toUpperCase()].join(', ');
const MAKE={
 letter(skip){const [set,tip]=LIKE.filter(l=>!skip.includes(l))[pick(LIKE.length-skip.length)],g=LIKE.find(l=>l[0]===set);skip.push(g);
  const ans=set[pick(set.length)],opts=mix(set.concat(mix(ABC.map(x=>x[0]).filter(x=>!set.includes(x))).slice(0,4-set.length)));
  return{label:'ได้ยินตัวอักษรไหน',say:ans+'.',ans,opts,tip}},
 name(skip){const l=NAMES.filter(x=>!skip.includes(x)),n=l[pick(l.length)];skip.push(n);return{label:'พิมพ์ชื่อที่ได้ยินสะกด',say:out(n),ans:n}},
 // Booking codes leave out O and I, which look like 0 and 1.
 code(){const L='ABCDEFGHJKLMNPQRSTUVWXYZ',D='23456789';const c=L[pick(24)]+L[pick(24)]+D[pick(8)]+L[pick(24)]+D[pick(8)];return{label:'พิมพ์รหัสจองที่ได้ยิน (5 ตัว)',say:out(c),ans:c}},
 email(){const u=USER[pick(USER.length)],k=pick(3),n=String(10+pick(90)),l='abcdefghjkmnprstw'[pick(17)];
  const [w,say]=k===0?[u+n,out(u)+', '+out(n)]:k===1?[u+'.'+l,out(u)+', dot, '+out(l)]:[u+'_'+n,out(u)+', underscore, '+out(n)];
  return{label:'พิมพ์อีเมลที่ได้ยิน',say:say+', at example dot com',ans:w+'@example.com',email:true}}
};
return{ABC,ASK,LIKE,NAMES,round:()=>{const a=[],b=[];return ['letter','letter','letter','letter','name','name','name','code','email','email'].map(k=>({k,...MAKE[k](k==='letter'?a:b)}))}};
})();
