const years=Array.from({length:10},(_,i)=>115-i),short=['土地與稅法','民法','經紀法規','估價','國文'],kind=['稅','民','經','估','文'],topics=[
'土地增值稅|地價稅|房屋稅|土地徵收|優先購|契稅|土地登記|市地重劃|平均地權條例|自用住宅|農業用地|房地合一|抵價地|預售屋|外國人',
'抵押權|買賣|租賃|共有|繼承|瑕疵|居間|地上權|時效|意思表示|代理|損害賠償|登記|借名|定金',
'經紀業管理條例|公寓大廈|消費者保護法|公平交易法|租賃住宅|不動產說明書|廣告|區分所有權人會議|定型化契約|營業保證金|預售屋|報酬',
'比較法|收益法|成本法|土地開發分析|資本化率|折舊|租金|比較標的|最有效使用|淨收益|價格日期|區分所有建物|利潤率|正常價格',
'經驗|生活|請以|感受|社會|體會|為題|觀點']
let all=[],byId={},ss=1,yy=115,term='',ticker,subj=0,topicQuery='',historicTab='套卷',backView=null
for(const [k,p] of Object.entries(papers)){
 let y=+k.slice(0,3),s=p.s
 function add(o,j,w){let id=k+(w?'w':'q')+(j+1),obj={k,s,y,id,w,n:j+1,...o};all.push(obj);byId[id]=obj}
 p.qs.forEach((o,j)=>add(o,j,false))
 p.essay.forEach((x,j)=>add({z:[x.replace(/^一、/,'')],refs:p.refs[j],h:p.h[j]},j,true))
}
for(let k of ['attempts','book','udone','draft','written'])d[k]??={}
let historySet=()=>all.filter(o=>o.s===ss&&(!yy||o.y===yy)&&(!term||o.z.join('').includes(term)))
const hname=o=>o.y+' 年 · '+short[o.s]+' · '+(o.w?(o.s===4?'作文':'申論'):'選擇')+' '+o.n
function select(name,entries,current,action){return '<select aria-label="'+name+'" onchange="'+action+'">'+entries.map(([v,t])=>`<option value="${v}" ${v==current?'selected':''}>${t}</option>`).join('')+'</select>'}
function choose(s,act){return select('科目',short.map((x,i)=>[i,x]),s,act)}
function link(u,t){return '<a target="_blank" rel="noopener" href="'+u+'">'+t+' ↗</a>'}
function titlebar(t,desc){return `<div class="hero">${art}<div class="flex"><span class="pill">116 年備考</span>不動產經紀人</div><h1>${t}</h1><div class="caption">${desc}</div></div>`}
function tabrow(a,v,fn){return '<div class="tabs">'+a.map(x=>`<button class="${v===x?'active':''}" onclick="${fn}('${x}')">${x}</button>`).join('')+'</div>'}
function library(s=subj,q=''){dlg.close();header(0);subj=s;topicQuery=q
out.innerHTML=titlebar('觀念地圖','20 張案例卡 · 255 張法條卡')+`<div class="box"><div class="row">${choose(s,'library(+this.value)')}<small>法條已讀 ${count(d.udone)} / 255</small></div><input class="gap" id="utext" placeholder="搜尋全部科目、法規名稱或條號" oninput="topicQuery=this.value.trim();ulist()">${d.lastUnit!=null?'<button class="wide active gap" onclick="unit(d.lastUnit)">接續上次 · '+units[d.lastUnit].t+' →</button>':''}<div id="ulist"></div></div>`
$('#utext').value=q;ulist()}
function ulist(){let q=topicQuery
let pass=(s,x)=>q?x.includes(q):subj===s
$('#ulist').innerHTML=cards.filter(c=>pass(c.s,c.t+c.a+c.b)).map(c=>`<button class="list wide" onclick="read(${c.id})"><small>案例 ${no(c.id)}　${d.done[c.id]?'✓ 已讀':''}</small>${c.t}　›</button>`).join('')+units.map((u,i)=>pass(u.s,u.t+u.f+'第'+u.n+'條'+u.b)?`<button class="list wide" onclick="unit(${i})"><small>${u.f} §${u.n}　${d.udone[i]?'✓ 已讀':''}</small>${u.t}　›</button>`:'').join('')||'<p>找不到相符主題</p>'}
function excerpt(i){let u=units[i];return `<details><summary>${u.t} · ${u.f} §${u.n}</summary><p class="rule">${esc(u.b)}</p>${link(u.u,'核對最新條文')}</details>`}
function unit(i){d.lastUnit=i;save();let u=units[i];subj=u.s;header(0)
let qs=all.filter(o=>!o.w&&o.refs.includes(i)),ws=all.filter(o=>o.w&&o.refs.includes(i))
let parts=u.b.split('\n'),tokens=[...new Set(u.b.match(/(?:百分之|千分之)?[一二三四五六七八九十百千萬零兩]+(?:個月|年|日|人|小時|倍|萬元|公尺|公畝)/g)||[])].filter(x=>x.length>=2).slice(0,8)
out.innerHTML=`<button onclick="library(subj,topicQuery)">← 觀念目錄</button>`+titlebar(u.t,u.f+' §'+u.n)+section(4,'考點導讀',u.a)+section(5,'法條原文',`<p class="rule">${esc(u.b)}</p><p>${link(u.u,'全國法規資料庫')}　<small>公式、附表及修法以原文為準</small></p>`,'#126f63','#e2f5f0')+
(tokens.length?section(6,'條文數字',tokens.map(x=>'<span class="num">'+x+'</span>').join('')+'<p><small>回到原文，說出各數字的適用對象與起算點。</small></p>','#ae5215','#fff1da'):'')+
section(1,'遮住原文，試著回想',`<p>${esc((parts.length>1?parts[0]:u.b.slice(0,Math.ceil(u.b.length/2))).slice(0,95))}……</p><details><summary>展開核對</summary><p class="rule">${esc(u.b)}</p></details>`)+
section(7,'相關考古題',`<small>依文字比對推薦，可能涉及其他條文。</small>${qs.length?`<p><button class="primary" onclick="begin(all.filter(o=>!o.w&&o.refs.includes(${i})),false)">練習 ${qs.length} 題</button></p>`:''}${ws.slice(-4).reverse().map(item).join('')}${!qs.length&&!ws.length?'<button onclick="ss=subj;archive()">開啟本科歷屆試卷</button>':''}`)+
`<div class="row foot"><button onclick="unit(${i-1})" ${i?'':'disabled'}>← 前一張</button><button class="primary" onclick="d.udone[${i}]=true;logDay('read','u${i}');save();${units[i+1]?.s===u.s?'unit('+(i+1)+')':'library(subj)'}">${d.udone[i]?'已讀':'標記已讀'} · ${units[i+1]?.s===u.s?'下一張':'回目錄'} →</button></div>`}
function item(o){return `<button class="list wide" onclick="${o.w?"writePaper('"+o.id+"')":"begin([byId['"+o.id+"']],false)"}"><small>${hname(o)}　${o.w?(d.written[o.id]?'已練習':d.draft[o.id]?'草稿':''):(d.attempts[o.id]?.ok===false?'待複習':d.attempts[o.id]?'✓':'')}</small>${esc(o.w?o.h[0]:o.z[0].slice(0,44)+(o.z[0].length>44?'…':''))} ›</button>`}
function archive(t=historicTab){historicTab=t;header(4)
out.innerHTML=titlebar('歷屆試題','106 – 115 年 · 50 份試卷')+
`<div class="box">${tabrow(['套卷','考點分析','申論作文','搜尋'],t,'archive')}<div class="flex">${choose(ss,'ss=+this.value;term="";archive()')}${t==='考點分析'?'':select('年度',[[0,'全部年度'],...years.map(y=>[y,y+' 年'])],yy,'yy=+this.value;archive()')}</div><div id="results" class="gap"></div></div>`
let res=$('#results')
if(t==='考點分析'){res.innerHTML=analysisPanel();return}
if(t==='搜尋'){res.innerHTML='<input id="query" aria-label="搜尋試題" placeholder="例如：漏水、抵押權、折舊" oninput="term=this.value.trim();matches()"><div id="found"></div>';$('#query').value=term;matches();return}
term='';let list=historySet(),qs=list.filter(o=>!o.w),ws=list.filter(o=>o.w),p=papers[list[0].k]
if(t==='申論作文'){res.innerHTML=ws.reverse().map(item).join('');return}
res.innerHTML=`${d.session?'<button class="wide active" onclick="renderQ()">繼續上次作答 · 第 '+(d.session.at+1)+' / '+d.session.ids.length+' 題 →</button>':''}
<h3 class="gap">${subjects[ss]}</h3><p>${qs.length} 道選擇 · ${ws.length} 道${ss===4?'作文':'申論'}</p>
${ss===4?'<p class="note">108 年起本庫國文為作文。106、107 年選擇題僅作舊制參考。</p>':''}
${qs.length?`<div class="tabs"><button class="primary" onclick="begin(shuffle(historySet().filter(o=>!o.w)).slice(0,10),false)">隨機 10 題</button>${yy?'<button class="active" onclick="begin(historySet().filter(o=>!o.w),true)">選擇題計時</button>':''}</div><small>${yy?'選擇題計時每題 1 分鐘。整卷模考含兩道申論，暫離仍持續倒數。':'選定單一年度可進行計時練習。'} 開始新測驗會取代未完成的練習。</small>`:''}
${yy&&ss<4?'<button class="primary gap" onclick="begin(historySet().filter(o=>!o.w),true,true)">90 分鐘整卷模考 →</button>':''}
<p class="gap">${yy?link(p.url,'考選部原卷')+(qs.length?'　'+link(p.key,'答案清冊'):''):''}</p>
<p class="muted">依考試年度公布答案判分。舊法題、公式與圖表請對照原卷及現行法規。106～115 年共 1,100 道選擇題附四選項解析。解析由築學整理，答案以考選部最新更正為準。</p>
${ws.map(item).join('')}${qs.length?'<h3 class="gap">逐題練習</h3>'+qs.map(item).join(''):''}`}
function matches(){let a=historySet();$('#found').innerHTML='<p class="gap">符合 '+a.length+' 題</p>'+a.map(item).join('')}
function analysisPanel(){let a=all.filter(o=>o.s===ss),q=a.filter(o=>!o.w),w=a.filter(o=>o.w),recent=a.filter(o=>o.y>=113)
let rows=topics[ss].split('|').map(x=>{let hit=o=>o.z.join('').includes(x);return [x,q.filter(hit).length,w.filter(hit).length,recent.filter(hit).length]}).sort((a,b)=>b[1]+b[2]-a[1]-a[2])
return `<h3>十年考點分布</h3><p class="muted">統計 ${q.length} 題選擇與 ${w.length} 題寫作的題幹及選項。每個詞每題計一次，各列可重疊。近三年為 113–115 年兩種題型合計。點選關鍵字可查看原題。</p><div class="stat"><small>關鍵字</small><small>選擇</small><small>寫作</small><small>近三年</small></div>${rows.map(([x,a,b,c])=>`<button class="stat wide" onclick="term='${x}';yy=0;archive('搜尋')"><span>${x}<i style="width:${(a+b)*100/Math.max(1,rows[0][1]+rows[0][2])}%"></i></span><b>${a}</b><b>${b}</b><b>${c}</b></button>`).join('')}
<p class="note">建議先練「${rows[0][0]}」和「${rows[1][0]}」。${['稅法題先辨稅目，再整理納稅人、基準日與例外。','案例題畫出時間軸，分開處理契約效力與物權變動。','先找行為人是業者、經紀人或營業員，再比對責任。','計算題先寫單位與期間，再代入公式。','目前以作文為主，先讀題目限制，再分配篇幅。'][ss]}</p><small>這是關鍵字出現次數，無法推算下一次命題機率。</small>` }
function refs(o){return o.refs.length?section(5,'延伸法條',concat(o.refs), '#167266','#e1f4ef'):''}
function concat(arr){return '<small>由題文相似度推薦，供查讀，非官方解答依據。</small>'+arr.map(excerpt).join('')}
function bookmark(o){return `<button aria-label="收藏試題" class="tag" onclick="flip('book','${o.id}');this.innerHTML=icon(2,d.book['${o.id}'])">${icon(2,d.book[o.id])}</button>`}
function writePaper(id){let o=byId[id];header(4)
out.innerHTML=`<div class="box"><div class="row"><button onclick="archive()">← 歷屆試題</button>${bookmark(o)}</div><small>${hname(o)}</small><h2>${o.h[0]}</h2><p class="essay">${esc(o.z[0])}</p>${link(papers[o.k].url,'核對完整原卷')}<textarea style="min-height:270px" placeholder="在這裡練習，會自動保留草稿" oninput="d.draft['${id}']=this.value;save();this.nextElementSibling.textContent=this.value.trim().length+' 字 · 自動儲存'">${esc(d.draft[id]||'')}</textarea><small>${(d.draft[id]||'').trim().length} 字 · 自動儲存</small>
<details><summary>查看作答方向與自評</summary><p class="note">${o.h[1]}</p><small>築學整理，並非官方擬答。舊題請注意適用法規的年代。</small>${(o.s===4?['回應題目所有要求','有具體例證','結尾回扣主題']:['列出每個爭點','指出法規或公式','套用題目事實','逐項作答並寫明結論']).map(x=>'<label class="flex"><input type="checkbox">'+x+'</label>').join('')}</details>
<button class="primary gap" onclick="d.written['${id}']=true;logDay('write','${id}');save();archive('申論作文')">${d.written[id]?'已完成':'標記練習完成'} →</button></div>`+refs(o)}
// Mobile embedded browsers may suppress window.confirm(), silently cancelling a
// new practice. Preserve the previous unfinished session on this device instead.
function pauseActive(){
 const s=d.session
 if(!s||s.finished||!Array.isArray(s.ids)||!s.ids.length)return
 if(!s.end&&s.ids.every(id=>s.answers?.[id]))return
 d.pausedSessions=Array.isArray(d.pausedSessions)?d.pausedSessions:[]
 d.pausedSessions.unshift(s)
}
function begin(a,timed,full=false,law=null){
 if(!Array.isArray(a)||!a.length)return false
 pauseActive()
 d.session={ids:a.map(o=>o.id),answers:{},at:0,full,part:full?1:0,writing:[],end:timed?Date.now()+(full?90:a.length)*60000:0,law}
 save()
 renderQ()
 scrollTo(0,0)
 return true
}
function resumePaused(i){
 const pending=d.pausedSessions
 if(!Array.isArray(pending)||!pending[i])return
 const s=pending.splice(i,1)[0]
 pauseActive()
 d.session=s
 save()
 renderQ()
 scrollTo(0,0)
}
function pausedPanel(){
 const pending=Array.isArray(d.pausedSessions)?d.pausedSessions:[]
 if(!pending.length)return ''
 return '<div class="box"><h3>暫存的練習</h3><small>切換新題組時保留原作答；計時試卷仍按原截止時間計時。</small>'+pending.map((s,i)=>{
 const first=byId[s.ids[0]],name=s.law&&groupDefs.find(g=>g.id===s.law)?.name
 return '<button class="list wide" onclick="resumePaused('+i+')"><b>'+esc(name||short[first?.s]||'歷屆試題')+'</b><small>已答 '+Object.keys(s.answers||{}).length+' / '+s.ids.length+' 題 · 繼續練習</small></button>'
 }).join('')+'</div>'
}
function record(o,x){if(o.ans==='#')return;let a=d.attempts[o.id]||={n:0,r:0};a.n++;a.ok=!!x&&o.ans.includes(x);a.r+=+a.ok;a.pick=x;a.time=Date.now();tick(o.id,a.ok)}
function clock(){let s=d.session;if(!s?.end||page!==4||!$('#clock'))return clearInterval(ticker)
let sec=Math.ceil((s.end-Date.now())/1000);if(sec<=0)return submit();$('#clock').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
function renderQ(){header(4);let s=d.session,o=byId[s.ids[s.at]],x=s.answers[o.id],p=papers[o.k],show=s.finished||(!s.end&&x),timed=s.end&&!s.finished
out.innerHTML=`<div class="box"><div class="row"><button onclick="d.session.law?lawChoose(d.session.law):archive('套卷')">← 回題庫</button><small>${s.at+1} / ${s.ids.length}</small>${timed?'<b id="clock"></b>':''}${bookmark(o)}</div><progress value="${s.at+1}" max="${s.ids.length}"></progress><p class="tag">${hname(o)}${s.finished?' · 檢討':''}</p>
${o.y===106?`<a href="scan/${o.k}-${o.n}.png" target="_blank"><img class="scan" alt="106 年第 ${o.n} 題，點圖放大" src="scan/${o.k}-${o.n}.png"></a><p><small>點圖放大，依原卷選擇 A 到 D。</small></p>`:'<p><b>'+esc(o.z[0])+'</b></p>'}
${[...'ABCD'].map((v,i)=>`<button onclick="pick('${v}')" ${show?'disabled':''} class="option wide ${show?(o.ans.includes(v)?'good':x===v?'bad':''):x===v?'active':''}"><b>${v}</b>${esc(o.z[i+1]||'')} ${v===x?' ✓':''}</button>`).join('')}
${show?`<div class="note"><b>${o.ans==='#'?'官方一律給分，排除於正確率':(x?(o.ans.includes(x)?'答對了':'答錯了'):'未作答')+' · 官方答案 '+o.ans.split('').join(' 或 ')}</b><p>${legacy[o.id]?esc(legacy[o.id][1]):o.tip?'【築學解析】'+o.tip:o.ans==='#'?'該題已更正，不列入錯題。':o.ans==='BC'?'依更正清冊，選 B 或 C 均可得分。':/錯誤|何者非|不正確|有誤|何者不是|不屬於|不包括/.test(o.z[0])?'這是反向題。請先圈出否定詞，正解指的是應排除的選項。':'核對題目中的主體、條件與例外，試著說出排除其他選項的原因。'}</p>${!legacy[o.id]&&!o.tip&&o.refs.length?'<p>複習方向 · '+units[o.refs[0]].a+'</p><small>依文字推薦，請用下方條文交叉核對。</small>':''}</div>`:''}
<div class="row gap"><button onclick="moveQ(-1)" ${s.at?'':'disabled'}>上一題</button>${s.at+1<s.ids.length?`<button class="primary" onclick="moveQ(1)" ${!timed&&!show?'disabled':''}>下一題 →</button>`:`<button class="primary" onclick="submit(true)" ${!timed&&!show?'disabled':''}>${s.finished?'回成績':'交卷'}</button>`}</div>
${timed||s.finished?'<div class="tabs">'+s.ids.map((id,j)=>'<button class="'+(j===s.at?'active':s.answers[id]?'good':'')+'" onclick="moveQ('+(j-s.at)+')">'+(j+1)+'</button>').join('')+'</div>':''}
${!timed?link(p.url,'原始試卷')+link(p.key,'答案清冊'):''}<p><small>依當年度答案判定。法規、題型可能變動，公式及圖表請以原卷為準。</small></p></div>`+(show?optionPanel(o)+(legacy[o.id]?'':lawPanel(o)+refs(o)):'')
if(timed&&s.full){if(s.part)out.innerHTML=fullPaper(s);else out.insertAdjacentHTML('afterbegin','<button class="active" onclick="switchPart(1)">返回申論作答</button>')}
if(timed){ticker=setInterval(clock,500);clock()}}
function moveQ(v){d.session.at+=v;save();renderQ()}
function pick(v){let s=d.session,id=s.ids[s.at];if(s.finished||(!s.end&&s.answers[id]))return;if(s.end&&Date.now()>=s.end)return submit();let y=scrollY;s.answers[id]=v;if(!s.end)record(byId[id],v);save();renderQ();scrollTo(0,y)}
function submit(user=false){let s=d.session,a=s.ids.map(id=>byId[id]),blank=a.filter(o=>!s.answers[o.id]).length
if(!s.finished&&user&&(blank||s.full)&&!confirm('選擇題未答 '+blank+' 題。'+(s.full?'申論已寫 '+s.writing.filter(x=>x?.trim()).length+' / 2 題。':'')+'確定交卷？'))return
if(!s.finished&&s.full)s.writing.forEach((x,i)=>{if(x?.trim())logDay('write',byId[s.ids[0]].k+'w'+(i+1))})
if(!s.finished&&s.end)a.forEach(o=>record(o,s.answers[o.id]));s.finished=true;d.last=s;delete d.session;save();header(4)
let valid=a.filter(o=>o.ans!=='#'),bad=valid.filter(o=>!s.answers[o.id]||!o.ans.includes(s.answers[o.id]))
out.innerHTML=titlebar('答對 '+(valid.length-bad.length)+' / '+valid.length+' 題','錯誤及未答 '+bad.length+' 題 · 送分 '+(a.length-valid.length)+' 題')+(s.full?mockSummary(s,(a.length-bad.length)*50/a.length):'')+`<div class="box"><button class="primary" onclick="d.last.law?lawChoose(d.last.law):archive()">回題庫</button> <button onclick="begin(d.last.ids.map(id=>byId[id]).filter(o=>o.ans!=='#'&&(!d.last.answers[o.id]||!o.ans.includes(d.last.answers[o.id]))),false)" ${bad.length?'':'disabled'}>重練錯題</button><p class="gap">點選題目查看原作答及延伸法條。</p>${a.map((o,j)=>`<button class="list wide" onclick="d.session=d.last;d.session.at=${j};renderQ()"><small>${hname(o)}</small>${o.ans==='#'?'送分':bad.includes(o)?'✗':'✓'}　你的答案 ${s.answers[o.id]||'未答'}　正解 ${o.ans.replace('#','送分')}</button>`).join('')}</div>`}
function records(t='待複習'){let a=all.filter(o=>d.attempts[o.id]),b=a.filter(o=>!d.attempts[o.id].ok),n=a.reduce((z,o)=>z+d.attempts[o.id].n,0),r=a.reduce((z,o)=>z+d.attempts[o.id].r,0)
let list=t==='待複習'?b:all.filter(o=>t==='已收藏'?d.book[o.id]:d.draft[o.id]||d.written[o.id])
return section(2,'歷屆試題進度',`<p>已練 ${a.length} / 1095 題 · 累計答對率 ${n?Math.round(r*100/n)+'%':'—'} · 寫作完成 ${count(d.written)} / 98</p><small>扣除 5 題一律給分。最後一次答錯或未答會列入待複習。</small>${short.map((x,j)=>{let z=a.filter(o=>o.s===j),bad=b.filter(o=>o.s===j);return `<div class="row"><span>${x}</span><small>${z.length} 題 · 待複習 ${bad.length}</small></div>`}).join('')}${tabrow(['待複習','已收藏','寫作紀錄'],t,'showRecords')}${t==='待複習'&&b.length?'<button class="primary" onclick="begin(all.filter(o=>d.attempts[o.id]?.ok===false),false)">重練全部錯題</button>':''}<div class="scroll">${list.map(item).join('')||'<small>暫無紀錄</small>'}</div>`)}
function showRecords(t){$('#records').innerHTML=records(t)}
