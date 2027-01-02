// All materials use the live question index. Existing unit and exercise identifiers stay stable.
const atlasMaps=Object.entries(atlasData.maps).map(([id,[title,method,prompt,example,warning]])=>{
 const o=byId[id],r=reviewNotes[id]
 return {id,title,method,prompt,example,warning,o,s:o.s,guide:o.w?o.h[1]:r[0],notes:o.w?[]:r[1]}
})
const atlasLawIndex=new Map(),atlasSources=new Map(),atlasItems=new Map()
for(const [i,u] of units.entries())atlasLawIndex.set(u.f+'|'+u.n,i)
for(const v of reviewLawTexts){
 const key=v[0]+'|'+v[1]
 if(!atlasSources.has(key)||atlasSources.get(key)[2].length<v[2].length)atlasSources.set(key,v)
}
for(const id of [...independentlyReviewed115,...independentlyReviewed114,...independentlyReviewed113,...independentlyReviewed112,...reviewed106to111]){
 for(const [,ref] of reviewNotes[id][1]){
  if(ref==null)continue
  const [law,n]=reviewLawTexts[ref],k=law+'|'+n
  if(!atlasItems.has(k))atlasItems.set(k,new Set())
  atlasItems.get(k).add(id)
 }
}
for(const [f,n,t] of atlasData.extra){
 const k=f+'|'+n,src=atlasSources.get(k)
 if(!src||atlasLawIndex.has(k))continue
 const s=f==='民法'?1:f==='不動產估價技術規則'?3:['公寓大廈管理條例','不動產經紀業管理條例','公平交易法','消費者保護法'].includes(f)?2:0
 const id=units.length,ids=[...(atlasItems.get(k)||[])],first=ids[0]
 const why=first&&reviewNotes[first][1].find(([,r])=>r!=null&&reviewLawTexts[r][0]===f&&reviewLawTexts[r][1]===n)
 units.push({s,f,n,t,a:why?'考題辨析 · '+hname(byId[first])+'<br>'+esc(why[0]):'讀完下方條文，試著用自己的話說明「'+t+'」的適用條件及法律效果。',b:src[2],u:src[3],snippet:true})
 atlasLawIndex.set(k,id)
 for(const q of ids)if(!byId[q].refs.includes(id))byId[q].refs=[...byId[q].refs,id]
}
correctedStudyCards()
const quickSheets=[
 [0,'先判斷交易，再找期限',[['繼承登記','繼承開始起 6 個月內','1123q8'],['未登記公告','逾 1 年未辦，公告 3 個月','1153q24'],['列冊管理','原則 15 年，標售價款另計 10 年','1133q10'],['預售成交','買賣契約簽訂日起 30 日','1123q10'],['登記補正','接到通知日起 15 日內','1123q15']]],
 [0,'持有、移轉與稅率',[['自用地價稅','符合要件按 2‰，屬持有稅','1143q24'],['自用土增稅','優惠 10%，稅基為漲價總數額','1123q2'],['契稅','買賣與贈與 6%、典權 4%、交換與分割 2%','1143q14'],['房地合一 2.0','境內居住個人一般交易依 2、5、10 年分 45%、35%、20%、15%','1123q23']]],
 [1,'權利變動的判斷順序',[['一物二賣','各買賣契約與實際登記分開判斷','1151q10'],['繼承取得','死亡時開始繼承，處分不動產前要登記','1131q13'],['取得時效','符合要件後可請求登記','1131q15'],['抵押順位','先查設定登記次序，再分拍賣價金','1151q21']]],
 [1,'民法的期間與效果',[['拋棄繼承','知悉得繼承時起 3 個月內，書面向法院提出','1131q25'],['暴利行為','法律行為後 1 年內向法院聲請','1121q4'],['不動產租賃','逾 1 年未立字據，視為不定期限','1141q12'],['成年年齡','112 年起滿 18 歲，舊制 20 歲','1141q5']]],
 [2,'房仲執業必記數字',[['營業員','首次訓練至少 30 小時，期滿重登錄至少 20 小時','1144q19'],['經紀人','考試及格，領證須有 1 年以上營業員經驗','1144q12'],['證書換發','經紀人 4 年換證，專業訓練至少 30 小時','1134q2'],['消費申訴','企業應於申訴日起 15 日內妥適處理','1154q23']]],
 [2,'誰來簽？何時交？',[['委託','有書面委託契約後再刊登廣告','1134q15'],['簽章','經紀業指派經紀人，查六類文件及代銷例外','1154q1'],['解說','先由委託人簽章，經紀人員再向相對人說明','1124q4'],['簽約','經紀人交付說明書，由相對人簽章','1134q1']]],
 [3,'比較法的三個數字',[['15%','區域、個別或其單項調整率大於門檻原則排除','1152q21'],['30%','總調整率大於門檻原則排除，注意特殊例外','1142q5'],['20%','檢討後價差除以高低平均價，達此值即排除','1132q8']]],
 [3,'估價公式速查',[['直接資本化','價格＝年客觀淨收益 ÷ 收益資本化率','1142q6'],['定額折舊','年折舊＝重建成本 ×（1－殘餘率）÷ 耐用年數','1142q3'],['日期調整','成交價 × 價格日指數 ÷ 成交日指數','1152q4'],['樓層效用比','樓層單價 ÷ 基準樓層單價 × 100%','1122q10']]],
 [4,'作文段落檢查',[['審題','分清摘要、評論和個人經驗，有無字數限制？','1130w1'],['立意','我採取什麼立場？哪一個情境會使我調整？','1140w1'],['舉例','用一次行動描述轉折，避免只喊口號。','1120w1'],['收束','把結尾帶回開場的景物，寫出改變。','1150w2']]]
]
let atlasTab='地圖',atlasFrame=0,atlasTimer=null,atlasRun=0
function atlasStop(){
 clearTimeout(atlasTimer);atlasTimer=null;atlasRun++
 if(window.speechSynthesis?.speaking)window.speechSynthesis.cancel()
}
function atlasMenu(t){atlasTab=t;library(subj)}
function atlasList(){
 let q=topicQuery.trim(),pass=(s,v)=>q?v.includes(q):s===subj
 const mapList=atlasMaps.filter(m=>pass(m.s,m.title+m.method+m.guide+m.prompt+m.id))
 const cases=cards.filter(c=>pass(c.s,c.t+c.a+c.b))
 const lawList=units.map((u,i)=>[u,i]).filter(([u])=>pass(u.s,u.t+u.f+'第'+u.n+'條'+u.b))
 const plans=all.filter(o=>o.w&&(atlasData.plans[o.id]||o.s===4)&&pass(o.s,o.y+o.h.join('')+o.z[0])).reverse()
 const sets=quickSheets.filter(([s,t,rows])=>pass(s,t+rows.flat().join('')))
 let h=!q&&atlasTab==="地圖"?atlasFilmButton(subj):""
 if(q||atlasTab==='地圖'){
  if(mapList.length)h+='<h3>一頁地圖 · '+mapList.length+'</h3><div class="atlas-grid">'+mapList.map(m=>'<button class="atlas-tile" onclick="atlasOpen(\''+m.id+'\')"><small>'+short[m.s]+'　'+m.o.y+' 年 '+(d.prefs['atlas-'+m.id]?'✓ 已讀':'')+'</small><b>'+m.title+'</b><span>'+m.prompt+'</span></button>').join('')+'</div>'
  if(cases.length)h+='<h3>案例短片 · '+cases.length+'</h3>'+cases.map(c=>'<button class="wide list" onclick="read('+c.id+')">'+c.t+'　› '+(d.done[c.id]?'✓':'')+'</button>').join('')
 }
 if(q||atlasTab==='速查')h+=sets.map(([s,t,rows])=>'<section class="atlas-sheet"><h3>'+t+'</h3>'+rows.map(([label,value,id])=>'<button onclick="atlasPractice(\''+id+'\')"><strong>'+label+'</strong><span>'+value+'</span><b>›</b></button>').join('')+'</section>').join('')
 if((q||atlasTab==='申論')&&plans.length)h+='<h3>申論架構與作文練習</h3>'+plans.map(item).join('')
 if((q||atlasTab==='法條')&&lawList.length)h+='<h3>法條卡 · '+lawList.length+'</h3>'+lawList.map(([u,i])=>'<button class="list wide" onclick="unit('+i+')"><small>'+u.f+' §'+u.n+(d.udone[i]?'　✓ 已讀':'')+'</small>'+u.t+'　›</button>').join('')
 $('#ulist').innerHTML=h||(subj===4&&atlasTab==='法條'&&!q?'<p>國文以作文練習為主。</p><button onclick="atlasMenu(\'申論\')">開啟作文練習</button>':'<p>查無符合的教材，請更換關鍵字。</p>')
}
function atlasLibrary(s=subj,q=''){
 dlg.close();header(0);subj=s;topicQuery=q
 const readCount=atlasMaps.filter(m=>d.prefs['atlas-'+m.id]).length
 out.innerHTML=titlebar('觀念地圖',atlasMaps.length+' 張一頁地圖 · '+cards.length+' 張案例卡 · '+units.length+' 張法條卡')+
 '<div class="box atlas-list"><div class="row">'+choose(s,'library(+this.value)')+'<small>地圖已讀 '+readCount+' / '+atlasMaps.length+'　法條 '+count(d.udone)+' / '+units.length+'</small></div>'+
 '<input type="search" class="gap" id="utext" aria-label="搜尋全部教材" placeholder="搜尋全部科目、法規、題號或考點" oninput="topicQuery=this.value.trim();atlasList()">'+
 tabrow(['地圖','速查','法條','申論'],atlasTab,'atlasMenu')+
 (Number.isInteger(d.lastUnit)&&units[d.lastUnit]&&atlasTab==='法條'?'<button class="wide active" onclick="unit(d.lastUnit)">接續上次 · '+units[d.lastUnit].t+' →</button>':'')+'<div id="ulist"></div></div>'
 $('#utext').value=q;atlasList()
}
function atlasPractice(id){atlasStop();const o=byId[id];if(o.w)writePaper(id);else begin([o],false)}
function atlasParts(m){
 return [['先想一想',m.prompt],['判斷順序',m.method],['核心觀念',m.guide],...(m.o.w?[['寫作示範',m.example],['容易忽略',m.warning]]:[['回想練習','闔上筆記，用自己的話回答開頭的問題，再做下方歷屆題。']])]
}
function atlasOpen(id){
 const m=atlasMaps.find(m=>m.id===id);subj=m.s;atlasTab='地圖';header(0)
 const group=atlasMaps.filter(x=>x.s===m.s),pos=group.indexOf(m),next=group[pos+1]
 const refs=[...new Set(m.notes.map(x=>x[1]).filter(x=>x!=null).map(i=>reviewLawTexts[i].slice(0,2).join('|')))]
 const related=[...new Set(refs.flatMap(k=>[...(atlasItems.get(k)||[])]))].filter(q=>q!==id&&byId[q].s===m.s).slice(0,4)
 const key='atlas-'+id
 out.innerHTML='<div class="row"><button onclick="library(subj,topicQuery)">← 觀念地圖</button><small>'+short[m.s]+'　'+(pos+1)+' / '+group.length+'</small></div>'+
 '<div class="box atlas-page"><small>'+hname(m.o)+'</small><h1>'+m.title+'</h1><div class="atlas-actions"><button onclick="atlasPlay(\''+id+'\',0)">▷ 播放直式導讀</button><button onclick="atlasPractice(\''+id+'\')" class="primary">'+(m.o.w?'練習作文':'挑戰原題')+' →</button></div><div id="atlas-player"></div><div id="atlas-flow">'+atlasParts(m).map(([t,b],i)=>'<div class="atlas-node tone'+i+'"><strong>'+t+'</strong><p>'+esc(b)+'</p></div>').join('')+'</div>'+
 (m.o.w?'':'<details><summary>逐項辨析 · 含原題答案</summary><p>'+esc(m.o.z[0])+'</p>'+m.notes.map(([v],j)=>'<p><b>'+('ABCD'[j])+'　'+esc(m.o.z[j+1])+'</b><br>'+esc(v)+'</p>').join('')+'<b>考選部答案　'+esc(m.o.ans)+'</b></details>')+
 (refs.length?'<h3>法條對照</h3>'+refs.map(k=>{const [law,n,b,u]=atlasSources.get(k);return '<details><summary>'+law+' §'+n+'</summary><p class="rule">'+esc(b)+'</p>'+link(u,'核對官方條文')+(k==='民法|1223'?reserveNotice():'')+'</details>'}).join(''):'')+
 (related.length?'<h3>同條文延伸練習</h3>'+related.map(q=>item(byId[q])).join(''):'')+
 '<div class="row foot"><button onclick="flip(\'prefs\',\''+key+'\');this.textContent=d.prefs[\''+key+'\']?\'已讀 ✓\':\'標記已讀\'">'+(d.prefs[key]?'已讀 ✓':'標記已讀')+'</button>'+(next?'<button onclick="atlasOpen(\''+next.id+'\')">下一張 →</button>':'<button onclick="library(subj)">回目錄</button>')+'</div></div>'
}
function atlasPlay(id,i,auto=true){
 atlasStop();const m=atlasMaps.find(x=>x.id===id),parts=atlasParts(m),host=$('#atlas-player')
 if(!host)return
 if(i<0||i>=parts.length){host.innerHTML='';$('#atlas-flow').hidden=false;return}
 const [t,b]=parts[i],run=atlasRun
 $('#atlas-flow').hidden=true
 const act=(n,label,play=true)=>'<button onclick="atlasPlay(\''+id+'\','+n+','+play+')">'+label+'</button>'
 host.innerHTML='<div class="atlas-screen"><small>'+m.title+'</small><div aria-live="polite"><strong>'+t+'</strong><p>'+esc(b)+'</p></div><div><progress max="'+parts.length+'" value="'+(i+1)+'"></progress><div class="atlas-actions">'+(i?act(i-1,'上一段',false):'')+act(i,auto?'暫停':'重播本段',!auto)+act(i+1,i===parts.length-1?'完成':'下一段')+act(-1,'關閉')+'</div></div></div>'
 if(!auto)return
 const advance=()=>{if(run===atlasRun&&$('#atlas-player')===host)atlasPlay(id,i+1)}
 atlasTimer=setTimeout(advance,Math.max(6500,b.length*390+2700))
 if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
  const u=new SpeechSynthesisUtterance(t+'。'+b);u.lang='zh-TW';u.rate=.92
  u.onend=()=>{if(run===atlasRun){clearTimeout(atlasTimer);atlasTimer=setTimeout(advance,1100)}}
  window.speechSynthesis.speak(u)
 }
}
const atlasFilms=[['繼承登記的四個時鐘','1153q24'],['一間房子賣了兩次','1151q10'],['說明書的簽章順序','1134q1'],['定額折舊分三步','1142q3'],['用一個場景寫出轉折','1120w1']]
function atlasFilmButton(s){return '<button class="wide list active" onclick="atlasVideo('+s+')">▷ '+atlasFilms[s][0]+'　· 40 秒</button>'}
function atlasVideo(s){
 header(0);subj=s;atlasTab='地圖'
 const [title,id]=atlasFilms[s]
 out.innerHTML=titlebar(title,subjects[s]+' · 直式字幕短片')+
 '<div class="box"><video style="display:block;width:100%;max-height:60vh;background:#152c49;aspect-ratio:2/3;border-radius:16px" aria-label="'+title+'" src="mini/'+s+'.mp4" controls playsinline preload="metadata"></video>'+
 '<div class="row foot"><button onclick="cinema(0)">影音微課</button><a download href="mini/'+s+'.mp4">下載 MP4</a><button class="primary" onclick="atlasOpen(\''+id+'\')">讀地圖與練習 →</button></div></div>'
}
