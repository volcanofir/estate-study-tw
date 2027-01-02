// Full coverage, preserved original keys, correct references, and rendered detail.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert')
const root=path.join(__dirname,'..')
for(const dir of ['public/learn','docs/learn']){
 const p=path.join(root,dir),read=f=>fs.readFileSync(path.join(p,f),'utf8')
 const c=vm.createContext({console})
 for(const f of ['bank.js','official-keys.js','explanations.js','legacy.js','review-sources.js',...Array.from({length:5},(_,i)=>'review-'+i+'.js'),'bank-audit.js','review-115.js','review-114.js','review-113.js','review-112.js','review-106-111-civil.js','review-106-111-broker.js','review-106-111-valuation.js','review-106-111-land.js','version-audit.js','review-20261230.js','review-edits.js','authorities.js','evidence.js','solution-data.js','solutions.js'])vm.runInContext(read(f),c)
 const data=JSON.parse(vm.runInContext('JSON.stringify({papers,reviewNotes,reviewLawTexts,reviewed:[...independentlyReviewed115,...independentlyReviewed114,...independentlyReviewed113,...independentlyReviewed112,...reviewed106to111]})',c))
 const html=read('study.html')
 assert(html.includes('version-audit.js?v=20261230'))
 assert.equal(vm.runInContext('Object.keys(versionAudit.notes).length',c),97)
 assert.equal(vm.runInContext('Object.keys(versionAudit.qMap).length',c),1038)
 assert.equal(vm.runInContext('versionAudit.statutes.length',c),889)
 assert(data.reviewNotes['1061q8'][0].includes('第36條'))
 assert(data.reviewNotes['1153q21'][0].includes('紅單'))
 const archive=JSON.parse(vm.runInContext('JSON.stringify(versionAudit.archive)',c))
 assert.equal(Object.keys(archive).length,65)
 assert.equal(Object.values(archive).flat().reduce((n,row)=>n+row[2].length,0),73)
 for(const id of Object.keys(archive))assert(data.reviewNotes[id],id)
 const cited=id=>data.reviewNotes[id][1].map(([,i])=>i===null?'':data.reviewLawTexts[i].slice(0,2).join('/'))
 assert.deepStrictEqual(cited('1063q19'),['土地稅法/3','房屋稅條例/4','契稅條例/5','土地稅法/29'])
 assert(data.reviewLawTexts[data.reviewNotes['1083q11'][1][2][1]][2].includes('承領人'))
 assert(archive['1093q10'].some(([,key])=>key==='pub2'))
 assert(archive['1084q4'].some(([,key])=>key==='pub1'))
 assert(html.includes('review-20261230.js?v=20261230'))
 assert(html.indexOf('review-20261230.js')<html.indexOf('lawquiz.js'))
 assert.deepStrictEqual(cited('1074q16'),Array(4).fill('公寓大廈管理條例/26'))
 assert.deepStrictEqual(cited('1104q19'),Array(4).fill('消費者保護法/45-4'))
 assert(data.papers['1082'].qs[10].z[1].includes('d＝i/'))
 assert.equal(data.papers['1082'].qs[10].ans,'#')
 const years={}
 for(const name of ['civil','broker','valuation','land']){
  const f='review-106-111-'+name+'.js'
  assert(html.includes(f+'?v=20261229-1'),f+' missing from page')
  assert(html.indexOf(f)<html.indexOf('lawquiz.js'),f+' load order')
  assert.equal(read(f),fs.readFileSync(path.join(root,'public/learn',f),'utf8'))
 }
 assert(html.includes('lawquiz.js?v=20261230'))
 let n=0,opts=0,refs=0,gifts=0,multiple=0
 for(const [p,paper] of Object.entries(data.papers)){
  for(let i=0;i<paper.qs.length;i++){
   const id=p+'q'+(i+1),q=paper.qs[i],r=data.reviewNotes[id]
   years[p.slice(0,3)]=(years[p.slice(0,3)]||0)+1
   assert(data.reviewed.includes(id),id);assert(r,id);assert(r[0].trim().length>0,id);assert.equal(r[1].length,4,id)
   assert.equal(new Set(r[1].map(a=>a[0])).size,4,id)
   for(const [reason,source] of r[1]){
    assert(reason.trim().length>=25,id)
    if(source!==null){
     assert(Number.isInteger(source),id);const e=data.reviewLawTexts[source]
     assert(e&&e.length===4&&e[2].length>0&&(e[3].startsWith('https://law.moj.gov.tw/')||(e[0]==='民法'&&e[1]==='1223'&&e[2].includes('依左列')&&e[3].startsWith('https://mojlaw.moj.gov.tw/'))),id);refs++
    }
    opts++
   }
   n++;if(q.ans==='#')gifts++;if(q.ans.length>1)multiple++
  }
 }
 assert.deepStrictEqual(years,{106:180,107:120,108:100,109:100,110:100,111:100,112:100,113:100,114:100,115:100})
 assert.equal(data.reviewed.length,1100);assert.equal(new Set(data.reviewed).size,1100);for(const year of ["112","113","114","115"])for(const subj of [1,2,3,4])for(let i=1;i<=25;i++)assert(data.reviewed.includes(year+subj+"q"+i));assert(read("study.html").includes("review-115.js?v=20261229-2"));assert(read("study.html").includes("review-114.js?v=20261229"));assert(read("study.html").includes("review-113.js?v=20261229"));assert(read("study.html").includes("review-112.js?v=20261229"));assert.equal(n,1100);assert.equal(Object.keys(data.reviewNotes).length,n);assert.equal(opts,4400);assert.equal(gifts,5);assert.equal(multiple,2)
 for(const f of ['review-sources.js',...Array.from({length:5},(_,i)=>'review-'+i+'.js')])assert(read('study.html').includes(f+'?v=20261228-2'))
 console.log(dir,{questions:n,options:opts,statuteComparisons:refs,gifts,multiple})
}
