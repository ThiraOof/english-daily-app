// Listening practice for numbers, prices, times and phone numbers. Every question is made up on the spot.
const NUMS=(()=>{
const ONE=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TEN=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
// 0 to 99,999 in words
function words(n){
 if(n<20)return ONE[n];
 if(n<100)return TEN[n/10|0]+(n%10?'-'+ONE[n%10]:'');
 if(n<1000)return ONE[n/100|0]+' hundred'+(n%100?' and '+words(n%100):'');
 return words(n/1000|0)+' thousand'+(n%1000?(n%1000<100?' and ':' ')+words(n%1000):'');
}
// Clock times the way people say them. m is a multiple of 5.
function clock(h,m,style){
 const nx=h%12+1;
 if(m===0)return words(h)+" o'clock";
 if(style){if(m===30)return 'half past '+words(h);if(m===15)return 'quarter past '+words(h);if(m===45)return 'quarter to '+words(nx)}
 return words(h)+' '+(m<10?'oh '+words(m):words(m));
}
const hm=(h,m)=>h+':'+String(m).padStart(2,'0');
const pick=n=>Math.random()*n|0;
function shuffled(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const MAKE={
 // thirteen or thirty: the pair Thai ears mix up most
 teen(){const d=3+pick(7),n=pick(2)?d*10:10+d;return{label:'ได้ยินตัวเลขไหน',say:words(n),ans:String(n),opts:shuffled([d*10,10+d,...shuffled([3,4,5,6,7,8,9].filter(x=>x!==d)).slice(0,1).flatMap(x=>[x*10,10+x])]).map(String)}},
 price(){const n=pick(2)?(1+pick(9))*100+pick(100):(1+pick(20))*1000+pick(10)*100+(pick(2)?0:pick(10)*10);return{label:'พิมพ์ราคาที่ได้ยิน (บาท)',say:words(n)+' baht',ans:String(n)}},
 time(){const h=1+pick(12),m=[0,5,10,15,20,25,30,35,40,45,50,55][pick(12)],st=pick(2)===1,pv=(h+10)%12+1,nx=h%12+1;
  const set=[hm(h,m)];for(const o of shuffled([hm(nx,m),hm(pv,m),hm(h,(m+15)%60),hm(h,(m+30)%60),hm(nx,(60-m)%60)]))if(set.length<4&&!set.includes(o))set.push(o);
  return{label:'ได้ยินเวลาไหน',say:clock(h,m,st),ans:hm(h,m),opts:shuffled(set)}},
 phone(){const d='0'+'689'[pick(3)]+Array.from({length:8},()=>pick(10)).join('');const w=s=>[...s].map(c=>ONE[+c]).join(' ');return{label:'พิมพ์เบอร์โทรที่ได้ยิน (10 หลัก)',say:w(d.slice(0,3))+', '+w(d.slice(3,6))+', '+w(d.slice(6)),ans:d}}
};
return{words,clock,round:()=>['teen','teen','teen','time','time','time','price','price','price','phone'].map(k=>({k,...MAKE[k]()}))};
})();
