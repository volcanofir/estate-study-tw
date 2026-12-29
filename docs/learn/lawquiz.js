// The question identifiers and annual keys remain unchanged.
const categories=[
['civil','民法','民',/民法|意思表示|行為能力|契約自由|消滅時效|侵權行為|特留分|遺囑|繼承權/],
['broker','不動產經紀業管理條例','經',/不動產經紀業管理條例|經紀業|經紀人員|經紀營業員|營業保證金|經紀人證書/],
['condo','公寓大廈管理條例','寓',/公寓大廈|區分所有權人會議|管理委員會|管理負責人|公共基金|約定專用|防墜設施/],
['fair','公平交易法','公',/公平交易法|公平會|公平交易委員會|聯合行為|獨占事業|事業結合|市場占有率/],
['land','土地法','地',/土地法|地籍測量|地籍重測|逾期未辦繼承登記|外國人.*土地|土地權利變更登記|公有土地.*撥用/],
['landtax','土地稅法','稅',/土地稅法|土地增值稅|地價稅|田賦|土地漲價總數額|自用住宅用地|荒地稅/],
['consumer','消費者保護法','消',/消費者保護法|消保法|消保官|消費爭議|懲罰性賠償|消費者保護團體|分期付款買賣/],
['deed','契稅條例','契',/契稅|契價/],
['house','房屋稅條例','房',/房屋稅|房屋課稅現值/],
['equal','平均地權條例','均',/平均地權條例|市地重劃|重劃地區|預售屋.*換約|私法人.*住宅|規定地價|實價登錄/],
['expro','土地徵收條例','徵',/土地徵收|被徵收|徵收補償|撤銷徵收|區段徵收|廢止徵收/],
['urban','都市計畫法','都',/都市計畫法|主要計畫|細部計畫|公共設施保留地/],
['regional','區域計畫與非都市土地管制','區',/區域計畫|非都市土地|國土計畫|使用地編定|山坡地保育區/],
['income','所得稅法（房地合一）','合',/所得稅|房地合一|房地交易所得|財產交易所得/],
['register','土地登記規則','登',/土地登記規則|預告登記|登記機關|登記申請書|登記簿/],
['rental','租賃住宅市場發展及管理條例','租',/租賃住宅市場發展及管理條例|租賃住宅服務業|租賃住宅管理人員|租賃住宅服務業營業保證金/],
['contract','其他應記載或不得記載事項','約',/應記載及不得記載|應記載或不得記載|不動產說明書|成屋買賣定型化契約|預售屋買賣定型化契約|住宅租賃定型化契約/],
['estimate','不動產估價技術規則與估價理論','估',/估價技術規則|估價師/],
['other','其他土地、交易與相關法規','其',/農業發展條例|信託法|建築法|耕地三七五減租條例|都市更新條例/],
['chinese','國文（舊制選擇題）','文',/./]
].map(([id,name,mark,pattern])=>({id,name,mark,pattern}))
const catsById=Object.fromEntries(categories.map(c=>[c.id,c]))
const namedLawMap=Object.fromEntries(categories.map(c=>[c.name,c.id]))
Object.assign(namedLawMap,{'所得稅法':'income','不動產估價技術規則':'estimate'})
const exact115={
 '1153':'expro house deed landtax regional urban regional equal equal landtax land land land income house landtax expro expro expro equal equal equal equal land income'.split(' '),
 '1154':'broker broker contract fair fair fair consumer consumer consumer consumer condo condo broker broker broker broker condo broker condo condo fair consumer consumer consumer fair'.split(' ')
}
const validCategories={0:['land','landtax','deed','house','equal','expro','urban','regional','income','register','other'],2:['broker','condo','fair','consumer','rental','contract','equal','other']}
const stemOf=o=>o.z[0]
function primaryLaw(o){
 if(o.s===4)return 'chinese';if(o.s===1)return 'civil';if(o.s===3)return 'estimate'
 if(exact115[o.k]?.[o.n-1])return exact115[o.k][o.n-1]
 let stem=stemOf(o),allowed=validCategories[o.s].map(id=>catsById[id])
 const basis=legacy[o.id]?.[0]||''
 const named=allowed.find(c=>basis.startsWith(c.name.split('（')[0]+'第'))
 if(named)return named.id
 // Explicitly named law before the question takes priority over incidental options.
 let explicit=allowed.filter(c=>stem.includes(c.name.split('（')[0])&&c.id!=='other')
 if(explicit.length===1)return explicit[0].id
 if(o.s===2){
  if(/(?:說明書|契約).{0,10}(?:應記載|不得記載)|(?:應記載|不得記載).{0,12}(?:契約|說明書)/.test(stem)&&!/消費者保護法|公寓大廈管理條例/.test(stem))return 'contract'
 }
 let scores=allowed.map(c=>{
  let v=c.pattern.test(stem)?8:0
  if(c.pattern.test(o.z.join(' ')))v+=2
  const found=(proof[o.id]||[]).map(i=>i==null?null:passages[i]).filter(Boolean)
  v+=Math.min(5,found.filter(p=>namedLawMap[p[1]]===c.id).length*1.3)
  return {id:c.id,v}
 }).sort((a,b)=>b.v-a.v)
 return scores[0].v>=3?scores[0].id:'other'
}
byId['1082q11'].z=['下列敘述何者為正確？','建物價格日期當時價值未來每年折舊提存率，等速折舊型 d＝i÷[(1＋i)ⁿ－1]，償債基金型 d＝[(1－s)÷N]÷[1－(1－s)n÷N]。','建物折舊提存費，等速折舊型為 C×(1－s)×i÷[(1＋i)ⁿ－1]，償債基金型為 C×(1－s)÷N。',...byId['1082q11'].z.slice(3)]
const mc=all.filter(o=>!o.w)
for(let o of mc)o.lawGroup=primaryLaw(o)
const groupDefs=[
 {id:'all',name:'全部考題',mark:'全'},
 ...categories,
 {id:'mistakes',name:'曾經答錯',mark:'錯'},
 {id:'repeat',name:'反覆答錯（2 次以上）',mark:'弱'},
 {id:'saved',name:'已收藏試題',mark:'藏'},
 {id:'mastered',name:'已精熟（跨日答對3次）',mark:'熟'},
 {id:'learning',name:'待精熟',mark:'練'}
]
function mistakes(o){let a=d.attempts[o.id];return a?Math.max(0,a.n-a.r):0}
function mastery(o){const a=d.attempts[o.id];return o.ans==='#'?'送分題':!a?'未練習':!a.ok?'待加強':(a.mastery||0)>=3?'已精熟':(a.mastery||0)>=2?'已熟悉':'複習中'}
function needsVersion(o){return !!((typeof versionAudit!=="undefined"&&versionAudit.notes[o.id])||legacy[o.id]?.[6]||revisionFlags[o.id]?.length)}
function activeMistakes(o){return mastery(o)==='已精熟'?0:mistakes(o)}
function groupQuestions(id){return mc.filter(o=>id==='all'||(id==='mistakes'?mistakes(o)>0:id==='repeat'?activeMistakes(o)>=2:id==='saved'?d.book[o.id]:id==='mastered'?mastery(o)==='已精熟':id==='learning'?o.ans!=='#'&&mastery(o)!=='已精熟':o.lawGroup===id))}
function qStats(a){let v=a.reduce((s,o)=>{let x=d.attempts[o.id];if(x){s.n+=x.n;s.r+=x.r;s.done++}if(activeMistakes(o)>=2)s.repeat++;return s},{n:0,r:0,done:0,repeat:0});return {...v,p:v.n?Math.round(v.r*100/v.n):null}}
const fineTopics=[
 ['夫妻財產',/夫妻|婚前財產|婚後財產|剩餘財產/],['繼承與特留分',/繼承|特留分|歸扣|遺囑|遺贈/],
 ['行為能力與意思表示',/行為能力|輔助宣告|監護宣告|意思表示|詐欺|脅迫|未成年/],
 ['代理與委任',/代理權|表見代理|受任人|委任/],['共有與優先購買',/共有|共有人|優先購買|優先承買/],
 ['租賃與租地建屋',/租賃|出租|承租|租用基地/],['抵押與擔保',/抵押權|留置權|質權|保證人|典權/],
 ['買賣與契約效力',/買賣|要約|承諾|契約效力|撤銷|公序良俗/],
 ['給付遲延與損害賠償',/給付不能|遲延|違約|損害賠償|債務不履行/],
 ['權利登記與物權',/所有權|物權|主物|從物|移轉登記|登記/],
 ['自用稅率及重購優惠',/自用住宅|自住房屋|重購|自住/],
 ['申報期限及程序',/申報|公告期間|期限|登記|起算/],
 ['罰則與法律責任',/罰鍰|處罰|處分|刑罰|有期徒刑|懲罰性/],
 ['經紀人資格與開業',/經紀人員.*資格|營業保證金|證書|設立|經紀人考試|營業員/],
 ['廣告、說明書與揭露',/廣告|說明書|瑕疵|簽章|漏水/],
 ['報酬及雙方委託',/報酬|差價|雙方之委託|雙方委託/],
 ['管委會與住戶權利',/管理委員會|區分所有權|規約|住戶|公共基金|共用部分/],
 ['獨占、結合及聯合行為',/獨占|結合|聯合行為|市場占有率/],
 ['契約審閱與消費爭議',/定型化契約|審閱|消費爭議|申訴|消費訴訟|分期付款/],
 ['徵收、補償及重劃',/徵收|補償|重劃/],
 ['稅基、稅率與納稅人',/稅率|納稅義務人|課稅|課徵|稅額/],
 ['比較法與價格調整',/比較標的|比較法|情況調整|試算價格|價格日期/],
 ['收益法與資本化',/收益法|資本化|淨收益|折現|租金/],
 ['成本與折舊',/成本法|折舊|耐用年數|營造|施工費/],
 ['開發分析與樓層效用',/土地開發|開發年數|樓層別效用比|地價分配率/],
 ['估價原則與價格種類',/價格種類|限定價格|特殊價格|特定價格|估價原則/]
]
function qTopic(o){
 let st=stemOf(o),ok=fineTopics.filter(([x,r])=>r.test(st))
 // Use the most specific concept in the question, tied to its primary law.
 return ok[0]?.[0]||'基本規定與其他考點'
}
const typePools=new Map()
for(let o of mc){let name=qTopic(o),key=o.lawGroup+':'+name;if(!typePools.has(key))typePools.set(key,{key,name,law:o.lawGroup,qs:[]});typePools.get(key).qs.push(o)}
function weakTypes(){return [...typePools.values()].map(t=>({...t,...qStats(t.qs),wrong:t.qs.reduce((n,o)=>n+activeMistakes(o),0)})).filter(t=>t.wrong>=2).sort((a,b)=>b.wrong-a.wrong||a.p-b.p)}
let lawMode='all',lawOrder='weak',lawSelected='all'
function lawDashboard(){
 header(1);lawMode='all'
 let rows=groupDefs.slice(1,1+categories.length),stat=qStats(mc)
 out.innerHTML=titlebar('選擇題題庫','106–115 年 · '+mc.length+' 題 · 每題附 A–D 解析')+
 '<div class="box"><div class="row"><strong>全部考題</strong><button class="primary" onclick="lawChoose(\'all\')">開始練習</button></div><div class="law-metrics"><span>總題數 <b>'+mc.length+'</b></span><span>作答次數 <b>'+stat.n+'</b></span><span>答對率 <b>'+(stat.p===null?'—':stat.p+'%')+'</b></span></div><progress value="'+stat.done+'" max="'+mc.length+'"></progress><small>已作答 '+stat.done+' 題・5 題送分不計答對率</small></div>'+
 `<button class="wide list" onclick="lawChoose('all');lawFilter('新舊法提醒')">新舊法提醒與考題爭點　·　${mc.filter(needsVersion).length} 題　›</button>`+
 '<div class="box"><div class="row"><h3>加強弱點</h3><button onclick="weakDashboard()">常錯題型</button></div><div class="law-quick">'+['mistakes','repeat','saved','mastered','learning'].map(g=>'<button onclick="lawChoose(\''+g+'\')"><b>'+groupQuestions(g).length+'</b><span>'+groupDefs.find(x=>x.id===g).name+'</span></button>').join('')+'</div></div>'+
 (d.session&&!d.session.finished?'<button class="primary wide gap" onclick="renderQ()">接續上次作答</button>':'')+pausedPanel()+
 '<div class="box"><div class="row"><h3>各法規專項練習</h3>'+select('排序',[['normal','法規順序'],['weak','弱點優先'],['size','題數最多']],lawOrder,'lawOrder=this.value;lawDashboard()')+'</div><p class="muted">依解析法源及題幹歸入主要法規，跨法規題只計入一類。其他題目仍保留在總題庫。</p>'+
 (lawOrder==='size'?rows.sort((a,b)=>groupQuestions(b.id).length-groupQuestions(a.id).length):lawOrder==='weak'?rows.sort((a,b)=>{let x=qStats(groupQuestions(a.id)),y=qStats(groupQuestions(b.id));return (x.p??101)-(y.p??101)||y.n-x.n}):rows).map((c,i)=>lawRow(c,groupQuestions(c.id),i)).join('')+'</div>'+
 '<div class="box"><button class="wide list" onclick="archive(\'套卷\')">依年份與科目練歷屆整卷</button><button class="wide list" onclick="start(-1,16)">原創案例練習（四科）</button></div>'
}
function lawRow(c,a,i){let s=qStats(a),p=s.p===null?'未作答':s.p+'%';return '<button class="law-row" onclick="lawChoose(\''+c.id+'\')"><span class="law-mark" style="--law-color:'+['#2a6888','#bd7740','#277d73','#7a62ad','#b05d60'][i%5]+'">'+c.mark+'</span><span class="law-info"><b>'+c.name+'</b><span class="law-metrics"><span>題數 <strong>'+a.length+'</strong></span><span>作答 '+s.n+' 次</span><span>答對率 <strong class="'+(s.p!==null&&s.p<70?'law-low':'')+'">'+p+'</strong></span></span><progress value="'+s.done+'" max="'+Math.max(1,a.length)+'"></progress></span>'+icon(9)+'</button>'}
function selectedQuestions(){return lawSelected.startsWith('type:')?typePools.get(lawSelected.slice(5)).qs:groupQuestions(lawSelected)}
function lawChoose(id){
 header(1);lawSelected=id;lawMode='all'
 let type=id.startsWith('type:')?typePools.get(id.slice(5)):null
 let label=type?catsById[type.law].name+' · '+type.name:groupDefs.find(x=>x.id===id).name
 out.innerHTML='<button onclick="'+(type?'weakDashboard()':'lawDashboard()')+'">返回法規分類</button>'+titlebar(label,selectedQuestions().length+' 道選擇題')+
 '<div class="box"><h3>練習範圍</h3>'+'<div id="law-options"></div></div><div class="box"><p>每次隨機抽取不重複的原題，點選題數立即進入第 1 題。切換題組時，未完成的練習會自動保留在本機題庫首頁。作答後立即顯示解析。未作答不會記為答錯，考古題計時模式另計未答。</p><small>依當年答案計分。「新舊法提醒」收錄另有修法、制度或爭點提示的題目，整理至 115 年 12 月，考前請再核對施行日期。</small></div>'
 lawFilter('全部題目')
}
function lawFilter(t){
 lawMode=t;let a=filteredLaw(),stat=qStats(a)
 $('#law-options').innerHTML='<div class="tabs">'+['全部題目','未練習','曾答錯','反覆答錯','待精熟','已精熟','避開修法提示','新舊法提醒'].filter(x=>x!=='新舊法提醒'||selectedQuestions().some(needsVersion)).map(x=>'<button class="'+(t===x?'active':'')+'" onclick="lawFilter(\''+x+'\')">'+x+'</button>').join('')+'</div><p>目前 '+a.length+' 題 · 答對率 '+(stat.p===null?'—':stat.p+'%')+'</p><h3>選擇本次題數</h3><small>點擊題數直接開始作答。「避開修法提示」只排除已標記的題目，不代表其餘皆已核驗歷年版本。</small><div class="law-counts">'+[30,60,100,0].map(n=>'<button class="law-size" onclick="startLaw('+n+')" '+(!a.length?'disabled':'')+'><b>'+(n||'全部')+'</b><span>實際 '+(n?Math.min(n,a.length):a.length)+' 題</span></button>').join('')+'</div>'+(!a.length?'<p>此範圍目前沒有題目，請切換篩選條件。</p>':'')
}
function filteredLaw(){return selectedQuestions().filter(o=>lawMode==='未練習'?!d.attempts[o.id]:lawMode==='曾答錯'?mistakes(o)>0:lawMode==='反覆答錯'?activeMistakes(o)>=2:lawMode==='待精熟'?o.ans!=='#'&&mastery(o)!=='已精熟':lawMode==='已精熟'?mastery(o)==='已精熟':lawMode==='避開修法提示'?!needsVersion(o):lawMode==='新舊法提醒'?needsVersion(o):true)}
function startLaw(n){let a=filteredLaw();if(!a.length)return;begin(shuffle(a.slice()).slice(0,n||a.length),false,false,lawSelected)}
function weakDashboard(){
 header(1);let rows=weakTypes()
 out.innerHTML='<button onclick="lawDashboard()">返回法規分類</button>'+titlebar('常錯題型','依尚未精熟的錯題與考點整理')+
 '<div class="box"><p>同題答錯至少2次，或同一考點累計錯誤至少2次，就會列入加強清單。跨日連續答對3次的題目移出加強清單；再次答錯會重新加入。以下專項含該考點未做過的相關題，避免只背答案。</p><button class="primary" onclick="lawChoose(\'repeat\')">反覆答錯原題 '+groupQuestions('repeat').length+' 題</button></div>'+
 (rows.length?rows.map(t=>'<div class="box"><small>'+catsById[t.law].name+'</small><h3>'+t.name+'</h3><div class="law-metrics"><span>累計錯 <b>'+t.wrong+'</b> 次</span><span>正確率 '+t.p+'%</span><span>相關 '+t.qs.length+' 題</span></div><button class="primary wide gap" onclick="lawChoose(\'type:'+t.key+'\')">加強此題型</button></div>').join(''):'<div class="box">目前沒有達到常錯條件的題型。開始練習後會自動整理。</div>')
}

const lawCodes={...Object.fromEntries(passages.map(a=>[a[1],a[0]])),不動產估價師法:'D0060076',不動產經紀業管理條例施行細則:'D0060068',消費者保護法施行細則:'J0170002'}
function optionPanel(o){
 const a=optionNotes[o.id],r=legacy[o.id],s=d.session,review=typeof reviewNotes!=='undefined'?reviewNotes[o.id]:null
 if(!a)return '<p>本題請核對原卷和當年答案。</p>'
 let source='<p class="tag">學習狀態：'+mastery(o)+'</p>'+(((typeof reviewed106to111!=="undefined"&&reviewed106to111.has(o.id))||(typeof independentlyReviewed115!=='undefined'&&independentlyReviewed115.has(o.id))||(typeof independentlyReviewed114!=='undefined'&&independentlyReviewed114.has(o.id))||(typeof independentlyReviewed113!=='undefined'&&independentlyReviewed113.has(o.id))||(typeof independentlyReviewed112!=='undefined'&&independentlyReviewed112.has(o.id)))?'<p class="tag">詳解：已逐題校訂</p>':'<p class="tag">詳解：既有解析 · 待逐項複核</p>')
 if(typeof versionAudit!=="undefined")source+=versionAudit.panel(o.id)
 else if(revisionFlags[o.id]?.length){source+='<div class="note"><b>法規版本核對提醒</b><p>相關條文於考試同年度或之後有公布異動。未必改變本題答案；歷屆評分依當年更正清冊。新法是否生效須查沿革。</p>'+revisionFlags[o.id].map(([law,num,date,url])=>'<p>'+esc(law)+' 第 '+esc(num)+' 條 · '+esc(date)+' '+link(url,'查閱版本')+'</p>').join('')+(revisionFlags[o.id].some(x=>x[0]==='民法'&&x[1]==='1223')?'<p>115年8月17日公布修正第1223條，明定公布六個月後施行；115年12月28日仍適用原特留分規定。此處引用生效中的舊條文。</p>':'')+'</div>'}
 if(r){
  const m=r[0].match(/^(.+?)第(\d+)(?:(?:條?之|-)(\d+))?/)
  source+='<p class="rule"><b>'+esc(r[0])+'</b></p>'
  if(m&&lawCodes[m[1]]&&(typeof versionAudit==="undefined"||!versionAudit.qMap[o.id])){
   const num=m[2]+(m[3]?'-'+m[3]:'')
   const code=lawCodes[m[1]]
   source+='<div class="tabs">'+link('https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+num,'查看第 '+num+' 條')+'　'+link('https://law.moj.gov.tw/LawClass/LawHistory.aspx?pcode='+code,'修法沿革')+'</div>'
  }
  if(r[6]&&(typeof versionAudit==="undefined"||!versionAudit.notes[o.id]))source+='<div class="note"><b>新舊規定與提醒 · 115 年 12 月</b><p>'+esc(r[6])+'</p></div>'
 }
 const next=s&&s.ids[s.at]===o.id&&s.at+1<s.ids.length?'<button class="primary wide gap" onclick="moveQ(1)">下一題 →</button>':''
 return section(4,'A–D 逐項詳解',source+(review?'<div class="note review-focus"><b>解題思路</b><p>'+esc(review[0])+'</p></div>':'')+'<small>以考選部年度更正答案評分，包含否定式問法。相關法條引文已對照官方公布文字；歷屆作答另須核對當時版本。</small>'+[...'ABCD'].map((v,i)=>{
  const valid=o.ans.includes(v),gift=o.ans==='#',mine=s?.answers?.[o.id]===v
  const detail=review?.[1]?.[i], law=detail&&detail[1]!=null?reviewLawTexts[detail[1]]:null
  const pastLaw=law&&typeof versionAudit!=='undefined'?versionAudit.historicalLinks(o.id,law):''
  const evidence=law?'<details class="review-evidence"><summary>'+(pastLaw?'新舊法對讀':'法條對讀')+' · '+esc(law[0])+' 第 '+esc(law[1])+' 條</summary>'+(pastLaw?'<b>考試時適用的版本</b>'+pastLaw+'<b>核對日適用條文節錄</b>':'')+'<p>'+esc(law[2])+'</p>'+link(law[3],'查看完整條文')+'<small>引文依核對日資料整理。歷屆適用版本請參照上方法規沿革。</small>'+'</details>':''
  return '<div class="choice-explain"><div class="row"><b>'+v+' 選項'+(mine?' · 你的選擇':'')+'</b><span class="answer-status '+(gift?'':valid?'answer-good':'answer-bad')+'">'+(gift?'送分題':valid?'符合題意':'不符合題意')+'</span></div>'+(o.z[i+1]?'<p class="choice-text">'+esc(o.z[i+1])+'</p>':'')+'<p>'+esc(detail?detail[0]:a[i])+'</p>'+evidence+'</div>'
 }).join('')+'<small>解析由築學依原題、年度答案及站內法規資料整理。遇到修法題，請先看考試年度的依據，再比對核對日的條文。若有修法或爭議，請對照考選部原卷、答案及法規沿革。</small>'+next)
}
