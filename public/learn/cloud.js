const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'}).format(new Date())
function shiftDate(s,n){return new Date(Date.parse(s)+n*86400000).toISOString().slice(0,10)}
const syncFields=['done','stars','wrong','notes','attempts','book','udone','draft','written','schedule','log','plan','copies','prefs','caseStats']
for(const k of syncFields)d[k]??={}
let previous={},busy=false,scheduled=false,syncTimer,cloudStatus='正在連線',ready=false,painted=false
try{previous=JSON.parse(localStorage.getItem('study-base3')||'{}')}catch{}
const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y),capture=()=>JSON.parse(JSON.stringify(Object.fromEntries(syncFields.map(k=>[k,d[k]]))))
function mergeState(base,here,there){
 const copy={},clashes={}
 for(let key of syncFields){
  const a=base[key]||{},b=here[key]||{},c=there[key]||{},out={}
  for(let id of new Set([...Object.keys(a),...Object.keys(b),...Object.keys(c)])){
   if(!/^[a-zA-Z0-9_.:-]{1,100}$/.test(id)||['__proto__','constructor','prototype'].includes(id))continue
   let x=a[id],y=b[id],z=c[id],v=equal(x,y)?z:y
   if(!equal(y,x)&&!equal(z,x)&&!equal(y,z)){
    if((key==='draft'||key==='notes')&&z)clashes[key+'-'+id+'-'+Date.now()]=z
    if(key==='attempts'||key==='caseStats'){
     let latest=(y?.time||0)>=(z?.time||0)?y:z
     let combine=f=>x?(y[f]+z[f]-x[f]):Math.max(y[f],z[f])
     if(y&&z)v={...latest,n:combine('n'),r:combine('r')}
    }
    if(key==='schedule')v=(y?.time||0)>=(z?.time||0)?y:z
    if(key==='plan')v=z||y
    if(key==='prefs'&&id.startsWith('miss.'))v=(y?.time||0)>=(z?.time||0)?y:z
    if(key==='prefs'&&(id.startsWith('basics1-')||id.startsWith('basicReview-')))v=Math.max(Number(y)||0,Number(z)||0)
    if(key==='prefs'&&id.startsWith('lecture.')&&id.endsWith('.done'))v=!!(y||z)
   }
   if(v!==undefined)out[id]=v
  }
  copy[key]=out
 }
 Object.assign(copy.copies,clashes)
 return copy
}
function showSync(msg){cloudStatus=msg;document.querySelectorAll('[data-sync]').forEach(el=>el.textContent=msg)}
const localSave=save
function persist(){d.total=Object.values(d.caseStats).reduce((v,a)=>v+a.n,d.prefs.oldN||0);d.right=Object.values(d.caseStats).reduce((v,a)=>v+a.r,d.prefs.oldR||0);localSave()}
if(d.total&&!Object.keys(d.caseStats).length&&!('oldN' in d.prefs)){d.prefs.oldN=d.total;d.prefs.oldR=d.right}
save=function(){persist();clearTimeout(syncTimer);if(ready){showSync('待同步');syncTimer=setTimeout(sync,850)}}
async function sync(){
 if(busy){scheduled=true;return}
 busy=true;clearTimeout(syncTimer);showSync('同步中…')
 try{
  for(let n=0;n<4;n++){
   let res=await fetch('/api/study',{cache:'no-store'})
   if(!res.ok)throw Error('offline')
   let {revision,data}=await res.json()
   let now=capture(),next=mergeState(previous,now,data)
   if(!equal(next,data)){
    res=await fetch('/api/study',{method:'POST',headers:{'Content-Type':'application/json','X-Study':'3'},body:JSON.stringify({revision,data:next}),keepalive:false})
    if(res.status===409)continue
    if(!res.ok)throw Error('upload')
   }
   let current=capture(),combined=equal(current,now)?next:mergeState(now,current,next)
   if(!equal(current,now))scheduled=true
   let changed=!equal(current,combined)
   Object.assign(d,combined);document.body.classList.toggle("night",!!d.prefs.night);previous=next
   try{localStorage.setItem('study-base3',JSON.stringify(next))}catch{}
   persist();showSync('已同步 · '+new Date().toLocaleTimeString('zh-TW',{hour12:false,hour:'2-digit',minute:'2-digit'}))
   if(page===5&&(changed||!painted)){painted=true;home()}
   return
  }
  throw Error('retry')
 }catch{showSync(local?'僅存本機 · 點此重試':'暫時無法儲存')}
 finally{busy=false;ready=true;if(scheduled){scheduled=false;syncTimer=setTimeout(sync,900)}}
}
window.addEventListener('online',sync)
document.addEventListener('visibilitychange',()=>{if(!document.hidden||cloudStatus==='待同步')sync()})
function logDay(type,id){d.log[day()+':'+type+':'+id]=true}
function tick(id,ok){
 let old=d.schedule[id],at=day(),same=old?.day===at
 if(old||!ok){
  let stage=!ok?0:same?old.stage:Math.min(old.stage+1,4)
  d.schedule[id]={stage,day:at,time:Date.now(),due:shiftDate(at,[1,3,7,14,30][stage])}
  if(old&&old.due<=at)logDay('review',id)
 }
 logDay('quiz',id)
}
function logCase(i,ok){
 let a=d.caseStats[i]??={n:0,r:0};a.time=Date.now();a.n++;a.r+=+ok;a.ok=ok;tick('c'+i,ok)
}
function seed(){
 for(let [id,x] of Object.entries(d.attempts))if(!x.ok&&!d.schedule[id])d.schedule[id]={stage:0,due:day()}
 for(let i in d.wrong)if(!d.schedule['c'+i])d.schedule['c'+i]={stage:0,due:day()}
}
