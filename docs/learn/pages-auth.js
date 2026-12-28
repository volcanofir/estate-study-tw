// GitHub Pages authenticated learning state. The public content remains static.
let authClient=null,authUser=null,cloudBaseKey='',authBooted=false,authLeaving=false,syncInFlight=null;
const authMessage=()=>document.getElementById('auth-gate');
function authFail(message){
 const el=authMessage();if(el){el.querySelector('p').textContent=message;el.querySelector('a').hidden=false}
}
const authRedirect=()=>location.replace('login.html');
function freshAccountState(){let state={i:0,total:0,right:0};for(const field of syncFields)state[field]={};return state}
function hasStudyProgress(state){return !!state&&['attempts','caseStats','done','udone','notes','draft','book','stars','wrong','written','log'].some(k=>Object.keys(state[k]||{}).length)}
function readAccountStorage(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}}
function writeCloudBase(state){try{localStorage.setItem(cloudBaseKey,JSON.stringify(state))}catch{}}
function canonicalState(state){return Object.fromEntries(syncFields.map(k=>[k,state?.[k]&&typeof state[k]==='object'&&!Array.isArray(state[k])?state[k]:{}]))}
function sameState(a,b){return stableState(a)===stableState(b)}
function stableState(value){if(value===undefined)return 'undefined';if(!value||typeof value!=='object')return JSON.stringify(value);if(Array.isArray(value))return '['+value.map(stableState).join(',')+']';return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+stableState(value[k])).join(',')+'}'}
async function readCloud(){const r=await authClient.from('study_progress').select('revision,state').eq('user_id',authUser.id).maybeSingle();if(r.error)throw r.error;return r.data}
async function saveCloud(row,state){
 const payload={state,revision:(row?.revision||0)+1,updated_at:new Date().toISOString()};
 if(!row){const r=await authClient.from('study_progress').insert({user_id:authUser.id,...payload}).select('revision').maybeSingle();if(r.error?.code==='23505')return false;if(r.error)throw r.error;return !!r.data}
 const r=await authClient.from('study_progress').update(payload).eq('user_id',authUser.id).eq('revision',row.revision).select('revision').maybeSingle();if(r.error)throw r.error;return !!r.data;
}
async function runAccountSync(){
 if(!authBooted||!authUser)return false;
 showSync('同步中… · 帳號')
 try{
  for(let n=0;n<5;n++){
   const row=await readCloud(),remote=canonicalState(row?.state),here=capture();
   const merged=mergeState(previous,here,remote);
   if(!sameState(merged,remote)||!row){if(!await saveCloud(row,merged))continue}
   const current=capture(),updated=mergeState(here,current,merged);
   if(!sameState(updated,current)){Object.assign(d,updated);if(page===5){document.body.classList.toggle('night',!!d.prefs.night);home()}}
   previous=merged;writeCloudBase(previous);persist();
   showSync('雲端已同步 · 帳號');
   if(!sameState(updated,merged)){if(!authLeaving)scheduleAccountSync()}
   return true;
  }
  throw new Error('同步衝突，稍後再試');
 }catch{showSync('尚未同步 · 帳號');return false}
}
function syncAccount(){
 if(syncInFlight)return syncInFlight;
 syncInFlight=runAccountSync().finally(()=>{syncInFlight=null});
 return syncInFlight;
}
function scheduleAccountSync(){if(authLeaving)return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>syncAccount(),900)}
function accountPanel(){
 if(!authUser)return;
 dlg.innerHTML='<div class="row"><h3>我的帳號</h3><button onclick="dlg.close()">關閉 ×</button></div><p id="account-email"></p><p class="muted">作答、收藏、筆記與複習排程會依登入帳號同步；當前作答中的題組保留在此裝置。</p><button class="primary wide gap" onclick="syncAccount();dlg.close()">立即同步</button><button class="wide gap" onclick="backupPanel()">備份與匯入學習紀錄</button><button class="wide gap" onclick="logoutAccount()">登出</button>';
 dlg.querySelector('#account-email').textContent='帳號：'+authUser.email.split('@')[0];
 if(hasStudyProgress(readAccountStorage('zhuxue1'))) {const button=document.createElement('button');button.className='wide gap';button.textContent='匯入舊版本機紀錄';button.onclick=importGuestProgress;dlg.appendChild(button)}
 dlg.showModal();
}
function importGuestProgress(){
 const guest=readAccountStorage('zhuxue1');if(!hasStudyProgress(guest))return;
 if(!confirm('將舊版本機紀錄合併到目前帳號，原始紀錄保留。確定匯入？'))return;
 Object.assign(d,mergeState(canonicalState(null),capture(),canonicalState(guest)));seed();save();dlg.close();home();
}
async function logoutAccount(){
 if(authLeaving)return;authLeaving=true;clearTimeout(syncTimer);
 let ok=await syncAccount();if(!ok&&!confirm('雲端尚未同步，紀錄仍保存在本機。確定登出？')){authLeaving=false;scheduleAccountSync();return}
 try{const result=await authClient.auth.signOut({scope:'local'});if(result.error)throw result.error;authRedirect()}
 catch{authLeaving=false;alert('登出失敗，請重試。')}
}
async function bootAccount(){
 try{
  authClient=await zhuxueAuth.client();
  const session=await authClient.auth.getSession();
  if(!session.data?.session){authRedirect();return}
  authUser=await zhuxueAuth.member(authClient);
  if(!authUser){await authClient.auth.signOut({scope:'local'});authRedirect();return}
  const guest=readAccountStorage('zhuxue1');
  key='zhuxue1:account:'+authUser.id;cloudBaseKey='study-base3:account:'+authUser.id;
  const cached=readAccountStorage(key),base=readAccountStorage(cloudBaseKey);
  d=Object.assign(freshAccountState(),cached||{});previous=canonicalState(base);
  // Read remote data before importing the old local-only study state.
  let row;
  try{row=await readCloud()}catch(error){if(!cached){authFail('無法讀取雲端學習紀錄，請重試。');return}}
  if(!cached&&!row&&hasStudyProgress(guest)&&confirm('偵測到這個瀏覽器原有的學習紀錄。是否匯入到目前登入的帳號？原有紀錄將保留。'))d=Object.assign(freshAccountState(),guest);
  const remote=canonicalState(row?.state);
  if(row){Object.assign(d,mergeState(previous,capture(),remote));previous=remote;writeCloudBase(previous)}
  for(const field of syncFields)d[field]??={};
  authBooted=true;cloudStatus='雲端同步 · 帳號';
  save=function(){persist();showSync('待同步 · 帳號');scheduleAccountSync()};
  sync=syncAccount;
  idx=d.i||0;seed();document.body.classList.toggle('night',!!d.prefs.night);home();
  document.documentElement.removeAttribute('data-auth-pending');
  authClient.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT')authRedirect()});
  window.addEventListener('online',()=>syncAccount());
  window.addEventListener('pageshow',()=>{if(page===5&&day()!==initialDay){initialDay=day();home()}syncAccount()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncAccount()});
  let initialDay=day();
  setInterval(()=>{if(!document.hidden&&!authLeaving)syncAccount()},45000);
  syncAccount();
 }catch{authFail('登入服務暫時無法連線，請返回登入頁重試。')}
}
