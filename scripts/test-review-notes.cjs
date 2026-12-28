// Full coverage, preserved original keys, correct references, and rendered detail.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert')
const root=path.join(__dirname,'..')
for(const dir of ['public/learn','docs/learn']){
 const p=path.join(root,dir),read=f=>fs.readFileSync(path.join(p,f),'utf8')
 const c=vm.createContext({console})
 for(const f of ['bank.js','official-keys.js','explanations.js','legacy.js','review-sources.js',...Array.from({length:5},(_,i)=>'review-'+i+'.js'),'bank-audit.js','review-115.js','review-114.js','review-113.js','review-112.js'])vm.runInContext(read(f),c)
 const data=JSON.parse(vm.runInContext('JSON.stringify({papers,reviewNotes,reviewLawTexts,reviewed:[...independentlyReviewed115,...independentlyReviewed114,...independentlyReviewed113,...independentlyReviewed112]})',c))
 let n=0,opts=0,refs=0,gifts=0,multiple=0
 for(const [p,paper] of Object.entries(data.papers)){
  for(let i=0;i<paper.qs.length;i++){
   const id=p+'q'+(i+1),q=paper.qs[i],r=data.reviewNotes[id]
   assert(r,id);assert(r[0].trim().length>0,id);assert.equal(r[1].length,4,id)
   assert.equal(new Set(r[1].map(a=>a[0])).size,4,id)
   for(const [reason,source] of r[1]){
    assert(reason.trim().length>=25,id)
    if(source!==null){
     assert(Number.isInteger(source),id);const e=data.reviewLawTexts[source]
     assert(e&&e.length===4&&e[2].length>0&&e[3].startsWith('https://law.moj.gov.tw/'),id);refs++
    }
    opts++
   }
   n++;if(q.ans==='#')gifts++;if(q.ans.length>1)multiple++
  }
 }
 assert.equal(data.reviewed.length,400);assert.equal(new Set(data.reviewed).size,400);for(const year of ["112","113","114","115"])for(const subj of [1,2,3,4])for(let i=1;i<=25;i++)assert(data.reviewed.includes(year+subj+"q"+i));assert(read("study.html").includes("review-115.js?v=20261229-2"));assert(read("study.html").includes("review-114.js?v=20261229"));assert(read("study.html").includes("review-113.js?v=20261229"));assert(read("study.html").includes("review-112.js?v=20261229"));assert.equal(n,1100);assert.equal(Object.keys(data.reviewNotes).length,n);assert.equal(opts,4400);assert.equal(gifts,5);assert.equal(multiple,2)
 for(const f of ['review-sources.js',...Array.from({length:5},(_,i)=>'review-'+i+'.js')])assert(read('study.html').includes(f+'?v=20261228-2'))
 console.log(dir,{questions:n,options:opts,statuteComparisons:refs,gifts,multiple})
}
