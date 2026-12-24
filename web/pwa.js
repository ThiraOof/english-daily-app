// Installing, offline use and updates. Only the website uses this file.
{
const $=id=>document.getElementById(id);
const mine=(document.querySelector('meta[name=build]')||{}).content;
if('serviceWorker' in navigator&&location.protocol==='https:'){
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(reg=>{
  // An installed app can stay open for days: look for a new version when the learner comes back to it.
  let last=Date.now();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>36e5){last=Date.now();reg.update().catch(()=>{})}});
 }).catch(()=>{}));
 navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.build&&mine&&e.data.build!==mine)$('updateBtn').hidden=false});
}
// Ask the browser not to clear the saved progress when the phone runs low on space. Firefox asks the user, so skip it there.
if(navigator.storage&&navigator.storage.persist&&!/Firefox/.test(navigator.userAgent)&&localStorage.getItem('eng-app-v1'))navigator.storage.persist().catch(()=>{});
$('updateBtn').addEventListener('click',()=>location.reload());
let ev=null;const b=$('installBtn');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;b.hidden=false});
b.addEventListener('click',async()=>{if(!ev)return;ev.prompt();try{await ev.userChoice}catch(e){}ev=null;b.hidden=true});
addEventListener('appinstalled',()=>{b.hidden=true});
}
