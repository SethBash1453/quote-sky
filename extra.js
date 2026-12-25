// installing, backing up and restoring
{
const $=i=>document.getElementById(i),Q=window.quoteStore;
const app=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let t;const say=s=>{$('msg').textContent=s;$('msg').hidden=false;clearTimeout(t);t=setTimeout(()=>$('msg').hidden=true,4200)};
const look=()=>{$('bring').hidden=Q.count()>0||!$('setup').hidden;const b=Q.lastBackup(),n=Q.count();$('kept').textContent=!n?'':!b?'You haven’t made a backup from this phone yet.':`Last backup: ${new Date(b).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'})}.${Q.changedSince(b)?' You’ve added quotes since then.':''}`;$('backup').hidden=!n};
const load=()=>$('file').click();
$('file').onchange=async()=>{const f=$('file').files[0];$('file').value='';if(!f)return;try{const n=await Q.restore(f);$('setup').hidden=true;look();document.querySelector('.page:not([hidden]) [data-back]')?.click();say(`${n} quotes loaded`)}catch{say('That isn’t a Quote Sky backup. Choose the file that starts with “quote-sky”.')}};
$('bring').onclick=load;$('restore').onclick=load;
$('backup').onclick=async()=>{try{await Q.backup();look();say('Backup made')}catch(e){if(e?.name!=='AbortError')say('The backup didn’t finish. Try again.')}};
$('peek').onclick=()=>{$('setup').hidden=true;look()};
window.claude.use('db').then(d=>{if(ios&&!app&&!Q.count())$('setup').hidden=false;d.collection('quotes').onSnapshot(look);d.collection('prefs').onSnapshot(look)}).catch(()=>say('This browser is blocking storage, so quotes can’t be saved here.'));
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
