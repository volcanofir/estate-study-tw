// MOJ snapshot references follow versionAudit.statutes. Exam keys and historical passages stay intact.
function statuteEntry(i){
 const [law,n,body]=authorities.texts[i],[name,code,date]=authorities.names[law]
 return {name,n,body,date,url:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n}
}
const statuteLookup=new Map(authorities.texts.map((a,i)=>[authorities.names[a[0]][0]+'|'+a[1],i]))
const reserveIndex=statuteLookup.get('民法|1223')
const reserveCurrent=()=>day()>='2027-02-17'
const reserveNotice=()=>'<div class="version-alert"><b>民法第 1223 條 · 以繼承開始日辨別版本</b><p>115 年 8 月 17 日公布修正，116 年 2 月 17 日施行。施行前，兄弟姊妹的特留分為其應繼分的三分之一；施行後刪除此項。應繼分、繼承順位與特留分要分開判斷。配偶和子女的特留分比例未改。</p>'+link(authorities.history,'法務部歷史條文')+'</div>'
if(!globalThis.auditBaseline)for(const [r,k] of Object.entries(authorities.patch)){
 const row=reviewLawTexts[r],s=statuteEntry(k)
 if(row?.[0]===s.name&&row[1]===s.n){row[2]=s.body;row[3]=s.url}
}
for(const id of ['1091q25','1121q23','1131q24','1151q15']){
 versionAudit.notes[id][0]='特留分新舊法'
}
versionAudit.notes['1151q15'][1]=versionAudit.notes['1151q15'][1].replace('第1223條新文本尚在等待施行。','本題依考試時第1223條，修正條文自116年2月17日施行。')
const extraOfficial={
 '1064q4':['不動產說明書 · 主管機關說明','https://www.klcg.gov.tw/wSite/public/Attachment/01906/f1765247303335.pdf#page=2'],
 '1074q5':['不動產委託銷售契約 · 行政院資料','https://www.ey.gov.tw/File/D34DC4826DA9A991#page=4'],
 '1134q8':['預售屋契約 · 行政院資料','https://www.ey.gov.tw/Page/DFB720D019CCCB0A/7beaa539-d140-4e03-97c3-020b68a9692c'],
 '1154q3':['內政部 · 115 年 4 月生效的說明書欄位','https://gazette.nat.gov.tw/EG_FileManager/eguploadpub/eg032008/ch02/type1/gov10/num2/Eg.pdf'],
 '1134q17':['公平會 · 斡旋金與要約書','https://www.ftc.gov.tw/upload/210e9425-a020-4cd5-a657-f2cae0042d13.pdf']
}
extraOfficial['1084q10']=extraOfficial['1064q4']
extraOfficial['1134q20']=extraOfficial['1134q8']
for(const [id,row] of Object.entries(extraOfficial)){
 const rows=versionAudit.extra[id]??=[]
 if(!rows.some(x=>x[1]===row[1]))rows.push(row)
}
function legalBody(i){
 const s=statuteEntry(i)
 const revised='<p class="rule">'+esc(s.body)+'</p>'+link(s.url,'全國法規資料庫')
 if(i!==reserveIndex)return revised
 return reserveNotice()+'<b>116 年 2 月 16 日以前</b><p class="rule">'+esc(authorities.old1223)+'</p><b>116 年 2 月 17 日起</b>'+revised
}
function lawShelf(indices,heading){
 if(!indices?.length)return ''
 return '<details class="study-laws"><summary>'+heading+' · '+indices.length+' 條</summary>'+
  '<small>依全國法規資料庫 115 年 12 月 24 日資料整理，116 年 1 月 2 日比對。舊題以考試時法規為準，最新版本及附表請點原文。</small>'+
  indices.map(i=>{const s=statuteEntry(i)
   return '<details><summary>'+s.name+' §'+s.n+'</summary>'+legalBody(i)+'</details>'
  }).join('')+'</details>'
}
function courseEvidence(i){
 const refs=authorities.courses[i]
 const info={85:'1074q5',86:'1134q17',89:'1154q3',91:'1154q3',93:'1134q8'}
 const other=extraOfficial[info[i+1]]
 return (i===3?reserveNotice():'')+lawShelf(refs,'對照這堂課的法條')+(other?'<p>'+link(other[1],other[0])+'</p>':'')
}
function examEvidence(o){
 const refs=versionAudit.qMap[o.id]||[]
 return '<div class="source-meta"><small>'+mastery(o)+'　·　年度答案已對照更正清冊</small>'+
  (refs.includes(reserveIndex)?reserveNotice():'')+
  lawShelf(refs,'查閱本題相關條文')+'</div>'
}
function correctedStudyCards(){if(globalThis.auditBaseline)return
 for(const u of units){
  const i=statuteLookup.get(u.f+'|'+u.n)
  if(i===reserveIndex){u.b=reserveCurrent()?statuteEntry(i).body:authorities.old1223;u.u=reserveCurrent()?statuteEntry(i).url:authorities.history}
  if(u.f==='公平交易法'&&u.n==='20')u.b=statuteEntry(i).body
 }
}
function auditPanel(){
 header(6)
 const refs=mc.reduce((sum,o)=>sum+reviewNotes[o.id][1].filter(a=>a[1]!=null).length,0)
 out.innerHTML=titlebar('題庫與法規查核','核對日 · '+authorities.date)+
 '<div class="box"><h2>逐題詳解</h2><p>1,100 道原題各有四個選項說明。另按 '+Object.keys(solutionData.topics).length+' 個考點補充共用觀念，其中 '+Object.keys(solutionData.steps).length+' 題有逐步演算或判斷流程。題解為築學整理，考選部提供的是年度答案。</p><button class="primary" onclick="readAnswers(true)">查閱逐題詳解</button></div>'+
 '<div class="box"><h2>考選部年度答案</h2><p>共 1,100 題。5 題一律給分，不計入練習正確率。113 年民法第 19 題可選 B 或 C，115 年估價第 24 題可選 C 或 D。</p>'+
 years.map(y=>'<p>'+link(papers[y+'1'].key,y+' 年 · '+mc.filter(q=>q.y===y).length+' 題 · 答案更正清冊')+'</p>').join('')+'</div>'+
 '<div class="box"><h2>條文比對範圍</h2><p>'+Object.keys(versionAudit.qMap).length+' 題有本題關聯條文。4,400 項解析中，'+refs.toLocaleString('zh-TW')+' 項另附特定條文引文。國文、公式、定型化契約與部分綜合題可另參照原題及解題步驟。</p><p>條號、引文字串與官方資料比對，無法代替法律見解或逐項人工審閱。關聯條文提供查找線索，歷屆題解以當年法規為準。</p>'+reserveNotice()+
 '<button class="wide gap" onclick="lawChoose(\'all\');lawFilter(\'新舊法提醒\')">複習新舊法題目</button>'+basicsButton('回題庫','lawDashboard()')+'</div>'
}
