// Turn a sentence into its negative or its question. Each: who, helper or time, verb, its form in the sentence, the rest, Thai.
const TURNS=(()=>{
const L=[
['She','s','like','likes','green tea','เธอชอบชาเขียว'],
['My brother','s','work','works','at night','พี่ชายฉันทำงานกลางคืน'],
['He','s','have','has','a car','เขามีรถ'],
['The shop','s','open','opens','at nine','ร้านเปิดเก้าโมง'],
['Your sister','s','speak','speaks','Japanese','พี่สาวคุณพูดภาษาญี่ปุ่น'],
['It','s','rain','rains','a lot here','ที่นี่ฝนตกบ่อย'],
['They','p','live','live','near the school','พวกเขาอยู่ใกล้โรงเรียน'],
['You','p','eat','eat','meat','คุณกินเนื้อสัตว์'],
['The children','p','want','want','ice cream','เด็กๆ อยากกินไอศกรีม'],
['We','p','need','need','more time','เราต้องการเวลาเพิ่ม'],
['Your parents','p','know','know','him','พ่อแม่คุณรู้จักเขา'],
['He','d','go','went','home early','เขากลับบ้านเร็ว'],
['She','d','buy','bought','a new phone','เธอซื้อโทรศัพท์ใหม่'],
['They','d','see','saw','the film','พวกเขาดูหนังเรื่องนั้นแล้ว'],
['You','d','call','called','the doctor','คุณโทรหาหมอ'],
['The bus','d','come','came','on time','รถเมล์มาตรงเวลา'],
['Your team','d','win','won','the game','ทีมคุณชนะการแข่งขัน'],
['She','is','','','tired','เธอเหนื่อย'],
['They','are','','','at home','พวกเขาอยู่บ้าน'],
['The food','was','','','cold','อาหารเย็นแล้ว'],
['The shops','were','','','closed yesterday','เมื่อวานร้านปิด'],
['He','is','sleep','sleeping','now','ตอนนี้เขากำลังนอน'],
['They','are','wait','waiting','for us','พวกเขากำลังรอเรา'],
['She','can','swim','swim','well','เธอว่ายน้ำเก่ง'],
['You','can','see','see','the sea from here','คุณมองเห็นทะเลจากตรงนี้'],
['It','will','rain','rain','tomorrow','พรุ่งนี้ฝนจะตก'],
['He','will','come','come','to the party','เขาจะมางานเลี้ยง'],
['She','has','finish','finished','her work','เธอทำงานเสร็จแล้ว'],
['They','have','arrive','arrived','in Bangkok','พวกเขามาถึงกรุงเทพฯ แล้ว'],
['He','should','see','see','a doctor','เขาควรไปหาหมอ']];
const WHY={
 s:['ใช้ does not แล้วกริยากลับเป็นช่องที่ 1 ไม่เติม s','ใช้ Does นำหน้า แล้วกริยากลับเป็นช่องที่ 1 ไม่เติม s'],
 p:['ประธานหลายคน หรือ I กับ you ใช้ do not','ประธานหลายคน หรือ I กับ you ใช้ Do นำหน้า'],
 d:['อดีตใช้ did not แล้วกริยากลับเป็นช่องที่ 1','อดีตใช้ Did นำหน้า แล้วกริยากลับเป็นช่องที่ 1'],
 be:['ประโยคที่มี is, are, was, were เติม not ข้างหลังได้เลย ไม่ใช้ do','ย้าย is, are, was, were มาไว้หน้าประธาน ไม่ใช้ do'],
 has:['ใช้ has not หรือ have not ตามด้วยกริยาช่องที่ 3','ย้าย has หรือ have มาไว้หน้าประธาน กริยายังเป็นช่องที่ 3'],
 can:['can, will, should เติม not ข้างหลังได้เลย กริยาเป็นช่องที่ 1','ย้าย can, will, should มาไว้หน้าประธาน กริยาเป็นช่องที่ 1']};
const cap=s=>s[0].toUpperCase()+s.slice(1),s3=v=>/(s|x|z|ch|sh|o)$/.test(v)?v+'es':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ies':v+'s';
const out=[];
for(const [who,h,v,f,rest,th] of L){
 const low=/^(My|Your|The|She|He|It|They|We|You)\b/.test(who)?who[0].toLowerCase()+who.slice(1):who,is=['is','are','was','were'].includes(h),k=is?'be':['has','have'].includes(h)?'has':'spd'.includes(h)?h:'can';
 const said='spd'.includes(h)?`${who} ${f} ${rest}.`:`${who} ${h} ${f?f+' ':''}${rest}.`;
 let n,q;
 if(k==='s'){n=[`${who} does not ${v} ${rest}.`,`${who} does not ${f} ${rest}.`,`${who} not ${v} ${rest}.`];q=[`Does ${low} ${v} ${rest}?`,`Does ${low} ${f} ${rest}?`,`Do ${low} ${v} ${rest}?`]}
 else if(k==='p'){n=[`${who} do not ${v} ${rest}.`,`${who} does not ${v} ${rest}.`,`${who} not ${v} ${rest}.`];q=[`Do ${low} ${v} ${rest}?`,`Does ${low} ${v} ${rest}?`,`Are ${low} ${v} ${rest}?`]}
 else if(k==='d'){n=[`${who} did not ${v} ${rest}.`,`${who} did not ${f} ${rest}.`,`${who} not ${f} ${rest}.`];q=[`Did ${low} ${v} ${rest}?`,`Did ${low} ${f} ${rest}?`,`${cap(f)} ${low} ${rest}?`]}
 else if(k==='be'){const t=f?f+' '+rest:rest,d=h==='was'||h==='were'?'did':h==='is'?'does':'do';n=[`${who} ${h} not ${t}.`,`${who} ${d} not ${t}.`,`${who} not ${h} ${t}.`];q=[`${cap(h)} ${low} ${t}?`,`${cap(d)} ${low} ${t}?`,`${cap(d)} ${low} ${h} ${t}?`]}
 else if(k==='has'){const d=h==='has'?'does':'do';n=[`${who} ${h} not ${f} ${rest}.`,`${who} ${h} not ${v} ${rest}.`,`${who} ${d} not ${f} ${rest}.`];q=[`${cap(h)} ${low} ${f} ${rest}?`,`${cap(h)} ${low} ${v} ${rest}?`,`${cap(d)} ${low} ${f} ${rest}?`]}
 else{const d=who==='You'?'do':'does',no=h==='can'?'cannot':h+' not';n=[`${who} ${no} ${v} ${rest}.`,`${who} ${d} not ${h} ${v} ${rest}.`,`${who} ${no} ${s3(v)} ${rest}.`];q=[`${cap(h)} ${low} ${v} ${rest}?`,`${cap(d)} ${low} ${h} ${v} ${rest}?`,`${cap(h)} ${low} ${s3(v)} ${rest}?`]}
 out.push(['n:'+said,said,th,n,WHY[k][0]],['q:'+said,said,th,q,WHY[k][1]]);
}
return out;
})();
