const modes={'10 分鐘':[1,4,2,0],'25 分鐘':[2,8,4,0],'45 分鐘':[3,12,5,1]}
function due(){return Object.keys(d.schedule).filter(k=>d.schedule[k].due<=day()).sort((a,b)=>d.schedule[a].due.localeCompare(d.schedule[b].due))}
function rates(){return short.slice(0,4).map((t,s)=>{let a=all.filter(o=>o.s===s&&d.attempts[o.id]),n=a.reduce((x,o)=>x+d.attempts[o.id].n,0),r=a.reduce((x,o)=>x+d.attempts[o.id].r,0);return {s,t,n,r,p:n?Math.round(100*r/n):null}})}
function planDay(){
 let now=day(),offset=Math.floor(Date.parse(now)/86400000),order=rates().sort((a,b)=>((a.r+1)/(a.n+2)-(b.r+1)/(b.n+2))||((a.s+offset)%4-(b.s+offset)%4))
 let plan=d.plan[now]
 if(!plan){
  let s=order[0].s
  let sorted=all.filter(o=>!o.w&&o.s<4&&o.ans!=='#').sort((a,b)=>(d.attempts[a.id]?.n||0)-(d.attempts[b.id]?.n||0)||b.y-a.y||a.n-b.n)
  let mixed=sorted.filter(o=>o.s===s).slice(0,7).concat(sorted.filter(o=>o.s!==s).slice(0,5))
  let candidates=units.map((u,i)=>i).filter(i=>units[i].s===s),unread=candidates.filter(i=>!d.udone[i])
  let lesson=[...new Set([...unread,...candidates])].slice(0,3)
  let writing=all.filter(o=>o.w&&o.s===(offset%7===0?4:s)).reverse().sort((a,b)=>Number(!!d.written[a.id])-Number(!!d.written[b.id]))
  plan=d.plan[now]={s,lesson,quiz:mixed.map(o=>o.id),writing:writing[0].id,rev:due().slice(0,5)}
  save()
 }
 return plan
}
function todayCount(t){return Object.keys(d.log).filter(k=>k.startsWith(day()+':'+t+':')).length}
function todayGoal(){return modes[d.prefs.pace]||modes['25 分鐘']}
function week(){
 let dates=new Set(Object.keys(d.log).map(k=>k.slice(0,10))),streak=0,dt=dates.has(day())?day():shiftDate(day(),-1)
 while(dates.has(dt)){streak++;dt=shiftDate(dt,-1)}
 return '<div class="row"><b>近七天學習</b><small>連續 '+streak+' 天</small></div><div class="week">'+Array.from({length:7},(_,i)=>{let x=shiftDate(day(),i-6);return '<div class="'+(dates.has(x)?'on':'')+'"><small>'+x.slice(5).replace('-','/')+'</small><b>'+(dates.has(x)?'✓':i===6?'今':'·')+'</b></div>'}).join('')+'</div>'
}
function doTask(type){
 let p=planDay(),g=todayGoal()
 if(type===0){unit(p.lesson.slice(0,g[0]).find(i=>!d.log[day()+':read:u'+i])??p.lesson[0]);return}
 if(type===1){let q=p.quiz.slice(0,g[1]).filter(id=>!d.log[day()+':quiz:'+id]);if(d.session&&!d.session.finished&&d.session.ids.some(id=>q.includes(id)))return renderQ();begin((q.length?q:p.quiz.slice(0,g[1])).map(id=>byId[id]),false);return}
 if(type===2){scheduledReview();return}
 writePaper(p.writing)
}
function scheduledReview(){
 header(6);let q=due(),ids=q.filter(id=>byId[id])
 out.innerHTML=titlebar('間隔複習','今日到期 '+q.length+' 題')+'<div class="box"><p>答錯後隔天重練，跨日答對依序延至 3、7、14、30 天。當天重做不延長間隔。</p>'+(ids.length?'<button class="primary gap" onclick="begin(due().filter(id=>byId[id]).slice(0,10).map(id=>byId[id]),false)">練習到期考古題 →</button>':'')+q.map(id=>byId[id]?item(byId[id]):'<button class="wide list" onclick="read('+id.slice(1)+')">案例 · '+cards[+id.slice(1)].t+'</button>').join('')+(!q.length?'<p class="note">今天沒有到期錯題。</p>':'')+'<h3 class="gap">接下來的複習</h3>'+Object.entries(d.schedule).filter(([id,x])=>x.due>day()).sort((a,b)=>a[1].due.localeCompare(b[1].due)).slice(0,15).map(([id,x])=>'<p class="gap"><small>'+x.due+'</small>　'+(byId[id]?hname(byId[id]):cards[id.slice(1)].t)+'</p>').join('')+'</div>'
}
function home(){
 dlg.close();header(5);let p=planDay(),g=todayGoal().slice(),now=day(),got=['read','quiz','review','write'].map(todayCount)
 g[2]=Math.min(g[2],due().length+got[2])
 let total=g.reduce((a,b)=>a+b),n=g.reduce((a,v,j)=>a+Math.min(v,got[j]),0),percent=Math.round(n/total*100),next=g.findIndex((v,j)=>v>got[j])
 let names=['閱讀觀念卡','練習歷屆試題','複習到期錯題','寫一題申論或作文'],sub=[units[p.lesson.find(i=>!d.log[now+':read:u'+i])??p.lesson[0]].t,'依各科作答紀錄安排',due().length?'優先練習最早到期的題目':'今天沒有待複習的題目',byId[p.writing].h[0]]
 out.innerHTML=`<div class="row bar"><b>${now.replaceAll('-',' / ')}</b><button class="sync" data-sync onclick="accountPanel()">${cloudStatus}</button></div>${basicsHome()}${coursePace()}<h2 class="basic-advanced">進階備考 · 每日練習</h2><div class="hero daily">${art}<div class="flex"><span class="pill">116 年備考</span>今日主題 · ${short[p.s]}</div><h1>${next<0?'今日任務已完成':'今天練習'+short[p.s]}</h1><div class="meter"><progress max="100" value="${percent}"></progress> ${percent}%</div><button onclick="${next<0?'archive()':'doTask('+next+')'}">${next<0?'自由練習':n?'繼續任務':'開始任務'}　→</button></div>
 ${d.session&&!d.session.finished?'<button class="wide gap active" onclick="renderQ()">接續作答 · '+(d.session.at+1)+' / '+d.session.ids.length+' 題 →</button>':''}
 <button class="wide gap active" onclick="cinema(Math.max(0,cards.findIndex(x=>!d.done[x.id])))">▷　案例微課　·　25 支字幕短片　›</button>
 <div class="box"><div class="row"><h3>今日任務</h3>${select('每日時間',Object.keys(modes).map(t=>[t,t]),d.prefs.pace||'25 分鐘','d.prefs.pace=this.value;save();home()')}</div>
 ${names.map((t,i)=>i===3&&!g[i]?'':`<button class="wide row list todo" onclick="doTask(${i})"><i class="${got[i]>=g[i]?'done':''}">${icon(got[i]>=g[i]?11:[0,1,2,7][i])}</i><span>${t}<small>${sub[i]}</small></span><b>${Math.min(got[i],g[i])} / ${g[i]}　›</b></button>`).join('')}
 <small>每天依台灣時間更新。當天不同題目各算一次，所有科目都列入進度。</small></div>
 <div class="box">${week()}</div>
 <div class="box"><div class="row"><h3>專業科目答對率</h3><button class="tag" onclick="ranking()">法條排行 ›</button></div>
 ${rates().map(a=>`<button class="wide list" onclick="ss=${a.s};archive('考點分析')"><div class="row">${a.t}<small>${a.n} 次作答　${a.p===null?'尚無紀錄':a.p+'%'}</small></div><progress max="100" value="${a.p||0}"></progress></button>`).join('')}
 <small>只計歷屆選擇題，包含重練，排除一律給分題。樣本少時請先完成一份套卷。</small></div>
 <div class="box"><h3>備考工具</h3><button class="wide list" onclick="changes()">新舊法規對照　›</button><button class="wide list" onclick="scheduledReview()">複習排程　›</button><button class="wide list" onclick="exam()">考試日期與成績試算　›</button><button class="wide list" onclick="toggleNight()">切換深淺色　◐</button><p class="muted">學習紀錄依帳號同步；當前測驗保留在此瀏覽器。你可在帳號選單下載備份或登出。</p>${Object.entries(d.copies).map(([k,v])=>'<details><summary>合併時保留的草稿 · '+esc(k)+'</summary><p>'+esc(v)+'</p></details>').join('')}</div>`
}
function toggleNight(){d.prefs.night=!d.prefs.night;document.body.classList.toggle('night',!!d.prefs.night);save()}
function ranking(s=1){
 header(6);let rows=units.map((u,i)=>({u,i,qs:all.filter(o=>o.s===s&&o.refs.includes(i))})).filter(x=>x.u.s===s&&x.qs.length).sort((a,b)=>b.qs.length-a.qs.length)
 out.innerHTML=titlebar('法條關聯排行','106 – 115 年 · 四科專業')+`<div class="box">${choose(s,"if(+this.value===4){ss=4;archive('申論作文')}else ranking(+this.value)")}<p class="note">依題幹及選項文字相似度連到法條卡，非官方命題條號。一題可關聯多條，供安排查讀順序。</p>${rows.map(({u,i,qs})=>{let w=qs.filter(o=>o.w).length,a=qs.filter(o=>d.attempts[o.id]),n=a.reduce((x,o)=>x+d.attempts[o.id].n,0),r=a.reduce((x,o)=>x+d.attempts[o.id].r,0);return `<button class="wide list" onclick="unit(${i})"><small>${u.f} §${u.n}</small>${u.t} · ${qs.length} 題<small>選擇 ${qs.length-w} · 申論 ${w} · 最近 ${qs.at(-1).y} 年 · 近三年 ${qs.filter(o=>o.y>=113).length} 題 · 答對率 ${n?Math.round(100*r/n)+'%':'—'}</small></button>`}).join('')}</div>`
}
function switchPart(n){d.session.part=n;save();renderQ()}
function fullPaper(s){
 let p=papers[byId[s.ids[0]].k]
 return '<div class="box"><div class="row"><button onclick="archive()">暫離 · 繼續計時</button><b id="clock"></b></div><div class="tabs"><button class="active" onclick="switchPart(1)">申論 1</button><button class="active" onclick="switchPart(2)">申論 2</button><button class="primary" onclick="switchPart(0)">選擇題 →</button></div><p class="tag">'+subjects[p.s]+' · 申論 '+s.part+' / 2</p><p class="essay">'+esc(p.essay[s.part-1])+'</p><textarea style="min-height:290px" aria-label="模考申論作答" oninput="saveMock(this)">'+esc(s.writing[s.part-1]||'')+'</textarea><small>作答自動保留在此裝置，交卷後可對照參考架構。</small><div class="row"><button onclick="switchPart('+(s.part===1?2:1)+')">另一題申論</button><button class="primary" onclick="switchPart(0)">選擇題 →</button></div></div>'
}
function saveMock(el){if(Date.now()>=d.session.end)return submit();d.session.writing[d.session.part-1]=el.value;save()}
function mockSummary(s,points){
 let p=papers[byId[s.ids[0]].k]
 return '<div class="box"><h3>選擇題 '+points+' / 50 分</h3><p>一律給分題計入此處配分。兩題申論請依架構自評，各占 25 分。</p>'+p.essay.map((e,i)=>'<details><summary>申論 '+(i+1)+' · '+p.h[i][0]+'</summary><p>'+esc(e)+'</p><p class="rule">'+esc(s.writing[i]||'未作答')+'</p><p class="note">'+p.h[i][1]+'</p></details><label class="row">第 '+(i+1)+' 題自評<input style="width:94px" min="0" max="25" type="number" class="mockscore" oninput="scoreMock('+points+')"></label>').join('')+'<b id="mockResult"></b></div>'
}
function scoreMock(points){
 let a=Array.from(document.querySelectorAll('.mockscore'))
 $('#mockResult').textContent=a.every(el=>el.value!==''&&el.validity.valid)?'含自評共 '+(points+Number(a[0].value)+Number(a[1].value))+' / 100 分':'兩題請各填 0 到 25 分'
}

function cinema(i){
 header(0)
 let c=cards[i]
 out.innerHTML=titlebar('案例微課','25 支字幕短片 · 可用播放器全螢幕觀看，語音朗讀在觀念卡內。')+basicsButton('切換到 150 堂旁白課程','filmMenu()')+
 '<div class="box"><div class="row"><strong>'+no(i)+'　'+c.t+'</strong><button onclick="home()">回今日</button></div>'+
 '<video style="display:block;width:100%;max-height:61vh;background:#152c49;margin:16px auto;border-radius:16px;aspect-ratio:3/4" aria-label="'+c.t+'" src="clips/'+i+'.mp4" controls playsinline preload="auto" onended="filmDone('+i+')"></video>'+
 '<div class="row"><button onclick="read('+i+')">朗讀與例題</button><a download href="clips/'+i+'.mp4">下載 MP4</a><button class="primary" onclick="'+(i===19?'home()':'cinema('+(i+1)+')')+'">'+(i===19?'回今日':'下一堂 →')+'</button></div></div>'+
 subjects.map((s,n)=>'<div class="box"><h3>'+s+'</h3>'+atlasFilmButton(n)+cards.filter(x=>x.s===n).map(x=>'<button class="wide list '+(x.id===i?'active':'')+'" onclick="cinema('+x.id+')">'+no(x.id)+'　'+x.t+' <small>'+(d.done[x.id]?'✓ 已學習':'▷')+'</small></button>').join('')+'</div>').join('')
}
function filmDone(i){d.done[i]=true;logDay('read','c'+i);save()}
