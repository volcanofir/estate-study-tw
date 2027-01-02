// The beginner curriculum has its own progress, review queue and player. Never writes d.attempts.
const filmKey=i=>'lecture.'+basicsLessons[i][0]
const filmFile=i=>'lectures/'+String(i+1).padStart(3,'0')+'.mp4'
const filmPosition=i=>Math.max(0,Math.min(courseDurations[i],Number(d.prefs[filmKey(i)])||0))
const filmDoneAt=i=>d.prefs[filmKey(i)+'.done']===true
const filmTime=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
const courseRate=()=>[.75,1,1.25,1.5,2].includes(d.prefs.filmRate)?d.prefs.filmRate:1
let openLecture=null
function filmLink(i,compact=false){
 const label=filmDoneAt(i)?'✓ 看過':filmPosition(i)?'續看 '+filmTime(filmPosition(i)):'看影片'
 return '<button class="lecture-link" onclick="playLecture('+i+')" aria-label="播放第 '+(i+1)+' 堂影片"><span>▷　'+label+'</span>'+(compact?'':'<small>中文旁白　'+filmTime(courseDurations[i])+'</small>')+'</button>'
}
function filmMenu(){
 header(6)
 const viewed=basicsLessons.filter((_,i)=>filmDoneAt(i)).length
 out.innerHTML=titlebar('影音課程','150 堂中文旁白 · '+viewed+' 堂已看完')+
 '<div class="box basic-index"><div class="row">'+basicsButton('← 回今日','home()')+basicsButton('25 支案例短片','cinema(0)')+'</div>'+
 '<p>語音為合成旁白，繁體字幕以講義為準。播放時才讀取影片，可切換倍速或下載 MP4。</p>'+
 '<input type="search" aria-label="搜尋影片" placeholder="搜尋課名或考點" oninput="filmList(this.value)"></div><div id="film-list"></div>'
 filmList('')
}
function filmList(query){
 const q=query.trim(),last=basicsLessons.findIndex(l=>l[0]===d.prefs.lastLecture)
 $('#film-list').innerHTML=basicsGroups.map((group,c)=>{
  const ids=group.filter(i=>(basicsChapters[c]+basicsSubjects[c]+basicsLessons[i][1]+basicsLessons[i][4][1]+(i+1)).includes(q))
  if(!ids.length)return ''
  return '<details class="box basic-chapter" '+(q||group.includes(last<0?Math.max(0,basicsNext()):last)?'open':'')+'><summary><small>第 '+(c+1)+' 章　·　看完 '+group.filter(filmDoneAt).length+' / '+group.length+'</small><b>'+basicsChapters[c]+'</b></summary>'+
  ids.map(i=>'<button class="wide list" onclick="playLecture('+i+')"><small>'+(filmDoneAt(i)?'✓ 看過　':filmPosition(i)?'續看 '+filmTime(filmPosition(i))+' / ':'▷　')+filmTime(courseDurations[i])+'</small>'+(i+1)+'　'+basicsLessons[i][1]+'</button>').join('')+'</details>'
 }).join('')||'<p>查無符合的課程。</p>'
}
function keepLecture(force=false){
 if(!openLecture)return
 const {player:v,i}=openLecture
 if(!Number.isFinite(v.duration)||!v.currentTime)return
 const t=v.ended?0:Math.floor(v.currentTime)
 if(!force&&Math.abs(filmPosition(i)-t)<6)return
 d.prefs[filmKey(i)]=t
 if(v.ended){d.prefs[filmKey(i)+'.done']=true;logDay('film',basicsLessons[i][0])}
 save()
}
function leaveLecture(){
 if(!openLecture)return
 keepLecture(true)
 const v=openLecture.player;openLecture=null;v.pause()
}
window.addEventListener('pagehide',()=>keepLecture(true))
function playLecture(i){
 header(6)
 const l=basicsLessons[i],src=filmFile(i),position=filmPosition(i)
 d.prefs.lastLecture=l[0]
 if(basicsStep(i)<6)d.prefs.basicsLast=l[0]
 save()
 const sentences=l.slice(4,7).map(r=>r[1])
 if(i<12)sentences.push(l[9][0])
 sentences.push(l[9][1+l[9][3]]+'。'+l[9][4])
 out.innerHTML='<div class="row bar">'+basicsButton('← 影片目錄','filmMenu()')+basicsButton('閱讀講義','basicsShow('+i+',0)')+'</div>'+
 '<section class="box lecture"><small>第 '+(i+1)+' 堂 · '+filmTime(courseDurations[i])+' · 合成旁白</small><h2>'+l[1]+'</h2>'+
 '<video aria-label="'+l[1]+'" controls playsinline preload="metadata" src="'+src+'"></video>'+
 '<p id="screen-note" role="status">'+(position?'接續 '+filmTime(position):'可點影片全螢幕觀看')+'</p>'+
 '<div class="row film-controls"><button id="rewind">回到開頭</button>'+select('速度',[.75,1,1.25,1.5,2].map(n=>[n,n+'×']),courseRate(),'speedLecture(+this.value)')+'<a download href="'+src+'">下載 MP4</a></div>'+
 basicsButton('進入本課複習 →','basicsShow('+i+','+(basicsStep(i)===6?3:Math.max(3,basicsStep(i)))+')',true)+
 '<details class="study-laws"><summary>閱讀影片文字</summary>'+sentences.map(s=>'<p>'+esc(s)+'</p>').join('')+'</details>'+courseEvidence(i)+
 (i+1<basicsLessons.length?basicsButton('下一支 · '+basicsLessons[i+1][1],'playLecture('+(i+1)+')'):'')+'</section>'
 const v=$('.lecture video')
 openLecture={i,player:v}
 const on=(type,fn)=>v.addEventListener(type,()=>{if(openLecture?.player===v)fn()})
 on('loadedmetadata',()=>{v.playbackRate=courseRate();if(position>=1&&position<v.duration-1)v.currentTime=position})
 on('timeupdate',()=>keepLecture())
 on('pause',()=>keepLecture(true))
 on('ended',()=>{keepLecture(true);$('#screen-note').textContent='影片看完了！答對三題就能完成這堂課。'})
 on('error',()=>{$('#screen-note').textContent='影片讀取失敗。請重試或先展開下方文字。'})
 $('#rewind').onclick=()=>{v.currentTime=0;d.prefs[filmKey(i)]=0;save();$('#screen-note').textContent='已回到開頭';v.play().catch(()=>{})}
 v.play().catch(()=>{})
}
function speedLecture(rate){
 if(!openLecture)return
 d.prefs.filmRate=rate;openLecture.player.playbackRate=courseRate();save()
}
function coursePace(){
 const pace=[1,2,3,5].includes(d.prefs.studyPace)?d.prefs.studyPace:3
 const count=basicsLessons.filter(l=>d.log[day()+':basics:'+l[0]]).length
 const left=basicsLessons.length-basicsDone(),total=left+count
 const due=courseProblems('due').length,allMiss=courseProblems('active').length
 const last=basicsLessons.findIndex(l=>l[0]===d.prefs.lastLecture)
 return '<section class="box pace"><div class="row"><b>今日課程　'+count+' / '+Math.min(pace,total)+' 堂</b>'+select('每日目標',[1,2,3,5].map(n=>[n,'每天 '+n+' 堂']),pace,'d.prefs.studyPace=+this.value;save();home()')+'</div>'+
 '<small>'+(left?(count>=pace?'今天的目標已達成。':'')+'還有 '+left+' 堂，照此進度約需 '+Math.ceil(left/pace)+' 個學習日。':'已完成全套課程，可以回顧錯題或挑戰歷屆試題。')+'</small>'+
 '<div class="course-tools"><button onclick="filmMenu()"><b>▷ 影音課程</b><small>150 堂 · 中文旁白</small></button><button onclick="studyErrors()"><b>課程錯題本</b><small>到期 '+due+' 題 · 待加強 '+allMiss+' 題</small></button></div>'+
 (last>=0&&filmPosition(last)>0?basicsButton('續看 · '+basicsLessons[last][1]+'　'+filmTime(filmPosition(last)),'playLecture('+last+')'):'')+'</section>'
}
// A miss is scheduled for tomorrow. Same-day retries never count as spaced recall.
const courseProblemKey=(i,j)=>'miss.'+basicsLessons[i][0]+'.'+j
function rememberCourse(i,j,ok){
 const k=courseProblemKey(i,j),r=d.prefs[k],today=day()
 if(ok&&!r)return
 if(!ok){
  d.prefs[k]={count:(Number(r?.count)||0)+1,level:0,date:today,due:shiftDate(today,1),time:Date.now()}
 }else if(r.level<3&&r.due<=today&&r.date!==today){
  const level=r.level+1
  d.prefs[k]={...r,level,date:today,due:level===3?'':shiftDate(today,level===1?3:7),time:Date.now()}
  logDay('basicRecall',k)
 }else return
 save()
}
function courseProblems(filter='active'){
 const today=day(),rows=[]
 for(const [key,v] of Object.entries(d.prefs)){
  if(!key.startsWith('miss.')||!v?.count)continue
  const [,id,num]=key.split('.'),i=basicsLessons.findIndex(l=>l[0]===id),j=Number(num)
  if(i<0||!Number.isInteger(j)||j<0||j>4)continue
  if(filter==='mastered'?v.level!==3:v.level===3)continue
  if(filter==='due'&&v.due>today||filter==='repeat'&&v.count<2)continue
  rows.push({i,j,...v})
 }
 return rows.sort((a,b)=>Number(b.due<=today)-Number(a.due<=today)||b.count-a.count||a.time-b.time)
}
function studyErrors(mode='active'){
 header(2)
 const rows=courseProblems(mode)
 const filters=[['active','待加強'],['due','今天到期'],['repeat','錯兩次以上'],['mastered','已熟練']]
 out.innerHTML=titlebar('課程錯題本','課後題與章末名詞分開追蹤，不影響考古題分數。')+
 '<div class="box"><div class="basic-filters">'+filters.map(([id,name])=>'<button class="'+(id===mode?'active':'')+'" onclick="studyErrors(\''+id+'\')">'+name+' '+courseProblems(id).length+'</button>').join('')+'</div>'+
 '<p>答錯後隔天再練。到期答對後，分別隔 3 天、7 天再複習，三次都通過就列為已熟練。提前練習不會跳級。</p>'+
 (rows.length?basicsButton('開始複習 '+Math.min(rows.length,10)+' 題 →',"launchRecall('"+mode+"')",true):'<p class="note">這個分類暫時沒有題目。</p>')+
 rows.map(r=>'<button class="list wide" onclick="launchRecall(\''+mode+'\','+r.i+','+r.j+')"><small>第 '+(r.i+1)+' 堂 · '+(r.j<3?'課後 '+(r.j+1):'名詞 '+(r.j-2))+'　累計錯 '+Number(r.count)+' 次　'+(r.level===3?'✓':esc(String(r.due))+' 到期')+'</small>'+basicsLessons[r.i][1]+'</button>').join('')+'</div>'+
 basicsButton('回課程目錄','basicsIndex()')+basicsButton('查看考古題弱點','weakDashboard()')
}
let recallList=[],recallMode='active',recallScore=0
function launchRecall(mode,i,j){
 recallList=courseProblems(mode).filter(r=>i===undefined||r.i===i&&r.j===j).slice(0,10)
 recallScore=0;recallMode=mode;courseRecall(0)
}
function courseRecall(at,chosen=-1){
 header(2)
 if(at>=recallList.length){
  out.innerHTML=titlebar('本次複習完成','答對 '+recallScore+' / '+recallList.length+' 題')+basicsButton('回課程錯題本',"studyErrors('"+recallMode+"')",true)
  return
 }
 const {i,j}=recallList[at],l=basicsLessons[i],w=basicsWords[i]
 const [question,a,b,right,why]=j<3?l[7+j]:[w[(j-3)*2+1]+'，指的是什麼？',w[0],w[2],j-3,w[0]+'：'+w[1]+'。'+w[2]+'：'+w[3]+'。']
 const ok=chosen===right
 if(chosen!==-1){if(ok)recallScore++;rememberCourse(i,j,ok)}
 out.innerHTML=basicsButton('← 錯題本',"studyErrors('"+recallMode+"')")+'<div class="box basic-page"><small>複習 '+(at+1)+' / '+recallList.length+'　·　第 '+(i+1)+' 堂</small><h2>'+esc(question)+'</h2>'+
 [a,b].map((v,n)=>'<button class="basic-btn basic-choice '+(chosen===n?'active':'')+'" '+(chosen===-1?'':'disabled')+' onclick="courseRecall('+at+','+n+')">'+'AB'[n]+'　'+esc(v)+'</button>').join('')+
 (chosen<0?'':'<div class="basic-tip" role="status"><b>'+(ok?'答對了':'答案是 '+'AB'[right])+'</b><p>'+esc(why)+'</p></div>'+basicsButton(at+1===recallList.length?'查看結果':'下一題 →','courseRecall('+(at+1)+')',true)+'<details><summary>回看重點</summary><p>'+esc(l[4][1])+'</p><p>'+esc(l[5][1])+'</p></details>')+'</div>'
}
