// Local migration and backup. Only load files you exported yourself.
function backupPanel(){
 dlg.innerHTML='<div class="row"><h3>學習紀錄備份</h3><button onclick="dlg.close()">關閉 ×</button></div><p>網頁版的學習紀錄只存在這個瀏覽器。換裝置、清除瀏覽器資料前，請先下載備份。</p><button class="primary wide gap" onclick="downloadStudyBackup()">下載學習紀錄 JSON</button><label class="wide gap">匯入自己的學習紀錄<input type="file" accept=".json,application/json" onchange="restoreStudyBackup(this)"></label><p class="muted">匯入會取代目前的學習統計、收藏、複習排程與草稿；不會變更原版網站。</p>'
 dlg.showModal()
}
function downloadStudyBackup(){
 const payload={format:'zhuxue-progress-v1',exportedAt:new Date().toISOString(),data:capture()}
 const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}))
 const a=document.createElement('a')
 a.href=url;a.download='zhuxue-progress-'+day()+'.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function normalizedStudyBackup(payload){
 const data=payload?.format==='zhuxue-progress-v1'?payload.data:null
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('格式不符')
 function safe(value,depth=0){
  if(depth>15)throw Error('備份結構過深')
  if(value===null||typeof value==='boolean'||typeof value==='string')return value
  if(typeof value==='number'&&Number.isFinite(value))return value
  if(Array.isArray(value))return value.map(v=>safe(v,depth+1))
  if(!value||typeof value!=='object')throw Error('資料格式錯誤')
  const obj={}
  for(const [key,v] of Object.entries(value)){
   if(['__proto__','constructor','prototype'].includes(key))throw Error('不合法的欄位')
   obj[key]=safe(v,depth+1)
  }
  return obj
 }
 const result={}
 for(const k of syncFields){
  const v=data[k]??{}
  if(typeof v!=='object'||Array.isArray(v))throw Error('資料格式錯誤：'+k)
  result[k]=safe(v)
 }
 // Daily plans are reproducible. Do not restore obsolete or modified question references.
 result.plan={}
 for(const k of Object.keys(result.attempts)){
  if(!byId[k])delete result.attempts[k]
  else {const a=result.attempts[k];if(!a||!Number.isSafeInteger(a.n)||!Number.isSafeInteger(a.r)||a.r<0||a.n<a.r)throw Error('作答統計格式錯誤')}
 }
 return result
}
async function restoreStudyBackup(input){
 try{
  const file=input.files[0];if(!file)return
  if(file.size>5*1024*1024)throw Error('備份檔超過 5 MB')
  const state=normalizedStudyBackup(JSON.parse(await file.text()))
  if(!confirm('匯入將取代目前的學習紀錄。確定繼續嗎？'))return
  const before=JSON.parse(JSON.stringify(d))
  Object.assign(d,state);delete d.session
  try{localStorage.setItem(key,JSON.stringify(d));local=true}
  catch(e){d=before;throw Error('瀏覽器無法儲存')}
  document.body.classList.toggle('night',!!d.prefs.night)
  persist();dlg.close();home()
  alert('學習紀錄已匯入')
 }catch(e){alert('無法匯入：'+e.message)}
 finally{input.value=''}
}
