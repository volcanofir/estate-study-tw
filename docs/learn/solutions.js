// One data source for practice, the answer reader, review and the concept map.
if(!globalThis.auditBaseline){
 for(const [key,body] of Object.entries(solutionData.fixes)){
  const id=key.slice(0,-1),j='ABCD'.indexOf(key.slice(-1))
  reviewNotes[id][1][j][0]=body
 }
 for(const [id,steps] of Object.entries(solutionData.steps)){
  reviewNotes[id][0]=steps.join(' ')
 }
 for(const [id,[guide,rows]] of Object.entries(reviewNotes)){
  optionNotes[id]=rows.map(([why])=>why)
 }
}
function guideOf(o){return solutionData.topics[solutionData.index[o.id]]}
function instruction(o){
 if(o.ans==='#')return ['送分題','考選部一律給分，下面只比較各選項的觀念。']
 const s=o.z[0].replace(/[？?：:。\s]+$/,'').slice(-36)
 if(/(何[者項]|敘述|定義之內容)(為|係|是|最|有|敘述|之敘述)?(錯誤|有誤|不正確)$/.test(s)||/(與.+規定不符|敘述錯誤)$/.test(s))
  return ['找錯誤敘述','這題選說錯的那一項。正確的敘述反而要排除。']
 if(!/何[者項].{0,4}正確$/.test(s)&&/不屬|非屬|不包含|不包括|並非公同|何者不適用|何者不符合/.test(s))
  return ['找例外','先圈出題目指定的範圍，再找落在範圍外的選項。']
 if(/(何者|何項)(為|最|敘述|之敘述)?正確$/.test(s))return ['找正確敘述','']
 return [solutionData.steps[o.id]?'分步解題':'判斷關鍵','']
}
const sameGuide=o=>mc.filter(a=>a!==o&&a.ans!=='#'&&solutionData.index[o.id]===solutionData.index[a.id])
function answerBrief(o,pick){
 const gift=o.ans==='#',miss=pick&&!o.ans.includes(pick)&&!gift
 const [heading,hint]=instruction(o),display=o.ans.split('').join(' 或 ')
 const read=x=>'<div class="reason '+(x===pick&&miss?'error-reason':'')+'"><b>'+x+(x===pick?' · 你的選擇':' · 採計答案')+'</b><p>'+esc(reviewNotes[o.id][1]['ABCD'.indexOf(x)][0])+'</p></div>'
 const outcome=gift?'官方一律給分，排除於正確率':(pick?(miss?'答錯了':'答對了'):'未作答')+' · 官方答案 '+display
 return '<div class="answer-brief" role="status"><b>'+outcome+'</b><div class="exam-kind">'+heading+(hint?'　'+hint:'')+'</div>'+
 (miss?read(pick)+[...o.ans].map(read).join(''):'')+
 '<button onclick="showSolution()" class="jump-detail">看本題詳解 ↓</button></div>'
}
function showSolution(id='guide-title'){
 const node=document.getElementById(id)
 if(node){node.focus({preventScroll:true});node.scrollIntoView({block:'start'})}
}
function pairAnswer(o,v){
 if(o.ans==='#'||o.ans===v)return ''
 const refs=[...o.ans].filter(letter=>letter!==v)
 const title=o.ans.includes(v)?'另一個也給分的答案':'和採計答案比較'
 return '<details class="review-evidence"><summary>'+title+' · '+refs.join('、')+'</summary>'+
  refs.map(letter=>{const n='ABCD'.indexOf(letter)
   return '<p><b>'+letter+'　'+esc(o.z[n+1])+'</b></p><p>'+esc(optionNotes[o.id][n])+'</p>'
  }).join('')+'</details>'
}
function guidePanel(o,reader){
 const [num,title,guide]=guideOf(o),worked=solutionData.steps[o.id],review=reviewNotes[o.id]
 const [heading,hint]=instruction(o)
 const detail=worked?'<ol class="reason-steps" aria-label="三步拆解">'+worked.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol>':'<p>'+esc(review[0])+'</p>'
 return '<div class="reason-intro" id="guide-title" tabindex="-1"><small>'+heading+'　·　'+(worked?'三步拆解':'解題思路')+'</small>'+
 '<h3>'+esc(title)+'</h3>'+(reader&&hint?'<p>'+hint+'</p>':'')+
 '<p>'+esc(guide)+'</p>'+detail+
 '<div class="jump-choices" aria-label="跳至選項解析">'+[...'ABCD'].map(v=>'<button onclick="showSolution(\'explain-'+v+'\')">'+v+' 詳解</button>').join('')+'</div></div>'
}
function afterChoices(o,reader){
 const [i,title]=guideOf(o),lesson=basicsLessons[i],similar=sameGuide(o)
 return '<div class="solution-tools">'+(o.ans==='#'?'':'<button class="primary" onclick="tryOriginal(\''+o.id+'\','+!!reader+')">遮住解答再做一次</button>')+
 (similar.length?'<button onclick="otherSolutions(\''+o.id+'\')">同考點 '+similar.length+' 題</button>':'')+'</div>'+
 '<details class="study-laws"><summary>延伸閱讀 · 第 '+(i+1)+' 堂 '+esc(lesson[1])+'</summary>'+
 lesson.slice(4,7).map(r=>'<b>'+esc(r[0])+'</b><p>'+esc(r[1])+'</p>').join('')+'</details>'
}
const solutionState={y:'all',s:'all',kind:'any',text:'',topic:null,skip:null,limit:20}
let visibleAnswers=[]
function otherSolutions(id){
 Object.assign(solutionState,{y:'all',s:'all',kind:'any',text:'',topic:solutionData.index[id],skip:id,limit:20})
 readAnswers()
}
function readAnswers(fresh=false){
 if(fresh)Object.assign(solutionState,{y:'all',s:'all',kind:'any',text:'',topic:null,skip:null,limit:20})
 header(1)
 if(d.session?.end&&!d.session.finished){
  out.innerHTML=titlebar('逐題詳解','計時測驗進行中，交卷後可看詳解。')+basicsButton('回到測驗','renderQ()',true)
  return
 }
 const f=solutionState
 out.innerHTML='<div class="row">'+basicsButton('← 題庫練習','lawDashboard()')+(d.session?basicsButton('接續作答','renderQ()'):'')+'</div>'+
 titlebar('逐題詳解','1,100 題 · 查閱與試做不計分')+
 '<div class="box answer-index"><div class="answer-filters">'+
 select('考試年度',[['all','全部年度'],...years.map(y=>[y,y+' 年'])],f.y,'solutionState.y=this.value;listAnswers()')+
 select('考試科目',[['all','全部科目'],...short.map((s,i)=>[i,s])],f.s,'solutionState.s=this.value;listAnswers()')+
 select('詳解分類',[['any','全部題目'],['steps','三步拆解'],['reverse','反向題'],['miss','曾答錯'],['repeated','常錯題'],['exceptions','送分與多解'],['law','新舊法提醒']],f.kind,'solutionState.kind=this.value;listAnswers()')+
 '</div><input id="answer-search" type="search" placeholder="輸入考點、題目文字或第 11 題" aria-label="搜尋詳解" oninput="solutionState.text=this.value;listAnswers()">'+
 (f.topic?'<p>同考點 · '+esc(solutionData.topics[f.topic][1])+'</p>':'')+
 '<div class="row"><b id="answer-count" aria-live="polite"></b><button onclick="readAnswers(true)">清除篩選</button></div></div><div id="answer-rows"></div>'
 $('#answer-search').value=f.text;listAnswers(true)
}
function listAnswers(keep=false){
 const f=solutionState
 if(!keep)f.limit=20
 const terms=f.text.trim().replace(/第\s*(\d+)\s*題/g,'#$1').split(/\s+/).filter(Boolean)
 visibleAnswers=mc.filter(o=>{
  if(f.topic&&(f.topic!==solutionData.index[o.id]||f.skip===o.id||o.ans==='#'))return false
  if(f.y!=='all'&&o.y!=f.y||f.s!=='all'&&o.s!=f.s)return false
  if(f.kind==='steps'&&!solutionData.steps[o.id]||f.kind==='reverse'&&!['找錯誤敘述','找例外'].includes(instruction(o)[0]))return false
  if(f.kind==='miss'&&!mistakes(o)||f.kind==='repeated'&&activeMistakes(o)<2||f.kind==='exceptions'&&o.ans!=='#'&&o.ans.length===1||f.kind==='law'&&!needsVersion(o))return false
  if(!terms.length)return true
  const hay=[o.id,hname(o),catsById[o.lawGroup].name,...o.z,guideOf(o)[1],reviewNotes[o.id][0],...optionNotes[o.id]].join(' ').toLowerCase()
  return terms.every(t=>/^#\d+$/.test(t)?o.n===+t.slice(1):hay.includes(t.toLowerCase()))
 }).sort((a,b)=>b.y-a.y||a.s-b.s||a.n-b.n)
 const n=visibleAnswers.length
 $('#answer-count').textContent='符合 '+n.toLocaleString('zh-TW')+' 題'
 $('#answer-rows').innerHTML=n?'<div class="box">'+visibleAnswers.slice(0,f.limit).map(o=>
 '<button id="lookup-'+o.id+'" class="list wide read-answer" onclick="readOne(\''+o.id+'\')"><small>'+hname(o)+(solutionData.steps[o.id]?'　·　三步拆解':'')+'</small><b>'+esc(guideOf(o)[1])+'</b><span>'+esc(o.z[0].slice(0,70))+(o.z[0].length>70?'…':'')+'</span></button>').join('')+'</div>'+
 (n>f.limit?basicsButton('再顯示 '+Math.min(n-f.limit,20)+' 題','solutionState.limit+=20;listAnswers(true)',true):''):'<p class="box">沒有符合條件的題目，試試其他關鍵字或清除篩選。</p>'
}
function readOne(id){
 const o=byId[id],at=visibleAnswers.indexOf(o)
 if(at<0)return readAnswers()
 header(1)
 const nav='<div class="row solution-nav"><button onclick="readAnswers();showSolution(\'lookup-'+id+'\')">← 詳解列表</button>'+
 (at?'<button onclick="readOne(\''+visibleAnswers[at-1].id+'\')">上一題</button>':'')+
 (at+1<visibleAnswers.length?'<button onclick="readOne(\''+visibleAnswers[at+1].id+'\')">下一題 →</button>':'')+'</div>'
 solutionState.limit=Math.max(solutionState.limit,at+1)
 out.innerHTML=nav+'<div class="box lookup"><div class="row"><small>'+hname(o)+'</small>'+bookmark(o)+'</div><p><b>'+esc(o.z[0])+'</b></p>'+
 o.z.slice(1).map((s,j)=>'<p class="original-choice"><b>'+'ABCD'[j]+'</b>　'+esc(s)+'</p>').join('')+
 '<p class="note">'+(o.ans==='#'?'送分題 · 一律給分':'官方答案 '+[...o.ans].join(' 或 '))+'　·　只讀不計分</p>'+link(papers[o.k].url,'原始試卷')+'　'+link(papers[o.k].key,'答案清冊')+'</div>'+optionPanel(o,true)+nav
}
function tryOriginal(id,reader,choice=''){
 const o=byId[id]
 if(!o||o.ans==='#')return
 header(1)
 const back=reader?"readOne('"+id+"')":"renderQ()"
 out.innerHTML=basicsButton('← 返回原詳解',back)+'<div class="box lookup"><small>'+hname(o)+' · 重練不計分</small><h2>'+esc(o.z[0])+'</h2>'+
 o.z.slice(1).map((s,j)=>{
  const v='ABCD'[j]
  return '<button class="option wide '+(choice?(o.ans.includes(v)?'good':choice===v?'bad':''):'')+'" '+(choice?'disabled':'')+' onclick="tryOriginal(\''+id+'\','+reader+',\''+v+'\')"><b>'+v+'</b>'+esc(s)+'</button>'
 }).join('')+(choice?'<div class="reason-intro" role="status"><b>'+(o.ans.includes(choice)?'答對了':'再看一次 · 答案 '+[...o.ans].join(' 或 '))+'</b><p>'+esc(optionNotes[id]['ABCD'.indexOf(choice)])+'</p>'+
 (!o.ans.includes(choice)?[...o.ans].map(v=>'<p><b>'+v+'</b>　'+esc(optionNotes[id]['ABCD'.indexOf(v)])+'</p>').join('')+basicsButton('再練一次',"tryOriginal('"+id+"',"+reader+")"):'')+'</div>'+basicsButton('回到詳解',back,true):'')+'</div>'
}
