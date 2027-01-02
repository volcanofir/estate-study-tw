// Run with node scripts/test-question-bank.cjs [path to built learn directory].
// Only use an isolated DOM stub and in-memory attempts. Never sync test results.
const path=require('path')
process.chdir(process.argv[2]||path.join(__dirname,'../public/learn'))
const fs=require('fs'),vm=require('vm'),assert=require('assert')
const els={},noop=()=>{},element=q=>els[q]??={innerHTML:'',classList:{toggle:noop},addEventListener:noop,close:noop}
let ctx=vm.createContext({console,assert,document:{querySelector:element,querySelectorAll:()=>[],body:element('body'),addEventListener:noop},window:{addEventListener:noop},localStorage:{getItem:()=>null,setItem:noop},scrollY:0,scrollTo:noop,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop,location:{origin:'https://example.org'},navigator:{},Intl,fs})
for(let m of fs.readFileSync('study.html','utf8').matchAll(/<script src="([^"?]+)/g)){
 if(['init.js','auth-config.js','auth-client.js'].includes(m[1]))continue
 vm.runInContext(fs.readFileSync(m[1],'utf8'),ctx,{filename:m[1]})
}
vm.runInContext(`
seed()
assert.equal(mc.length,1100)
const todo=mc.filter(o=>!optionNotes[o.id])
assert.equal(todo.length,0,'Missing notes: '+todo.map(o=>o.id).join(','));assert.equal(Object.keys(legacy).length,1000)
let n=0,gifts=0,changed=0,links=0
for(let o of mc){
 if(o.y===106){assert(fs.existsSync('scan/'+o.k+'-'+o.n+'.png'));assert.equal(o.z.length,5,o.id);assert(o.z.every(t=>t.trim()),o.id)}
 if(!optionNotes[o.id])continue
 let a=optionNotes[o.id]
 assert.equal(a.length,4,o.id)
 assert(a.every(v=>v.trim().length>0),o.id)
 assert.equal(new Set(a).size,4,o.id)
 d.session={ids:[o.id],at:0,answers:{[o.id]:'A'}}
 renderQ()
 let h=out.innerHTML
 if(versionAudit.archive[o.id]){
  assert(h.includes(o.y+' 年考試依據 · 官方原文'),o.id)
  for(const [label,,ids] of versionAudit.archive[o.id]){
   assert(h.includes(esc(label)),o.id)
   assert(ids.every(i=>versionAudit.qMap[o.id].includes(i)),o.id)
  }
 }
 if(o.id==='1063q19')assert(h.includes('新舊法對讀'))
 if(versionAudit.notes[o.id])assert(h.includes(esc(versionAudit.notes[o.id][1])),o.id)
 if(versionAudit.qMap[o.id])assert(h.includes('修法沿革'),o.id)
 if(o.y===106){assert(!h.includes('點圖放大'),o.id);assert(!h.includes('src="scan/'),o.id);for(const t of o.z)assert(h.includes(esc(t)),o.id+' missing text')}
 assert.equal(h.split('choice-explain').length,5,o.id)
 const revision=reviewNotes[o.id]
 assert(revision&&guideOf(o)&&h.includes(esc(guideOf(o)[2])),o.id+' review guide')
 assert(solutionData.steps[o.id]?solutionData.steps[o.id].every(e=>h.includes(esc(e))):h.includes(esc(revision[0])),o.id+' worked steps')
 assert.deepStrictEqual(a,revision[1].map(r=>r[0]),o.id+' different sources')
 assert.equal(new Set(revision[1].map(r=>r[0])).size,4)
 for(let v of 'ABCD'){
  const brief=answerBrief(o,v)
  if(o.ans!=='#'&&!o.ans.includes(v)){
   for(const j of v+o.ans)assert(brief.includes(esc(a['ABCD'.indexOf(j)])),o.id+' answer contrast')
  }
 }
 for(const [detail,source] of revision[1]){
  assert(h.includes(esc(detail)),o.id+' option detail')
  if(source!==null)assert(h.includes(esc(reviewLawTexts[source][2])),o.id+' cited passage')
 }

 assert(!/undefined|待補|尚未補/.test(h),o.id)
 if(o.ans==='#'){assert(h.includes('送分題'));gifts++}
 if(o.ans.length>1)assert(h.includes(o.ans.split('').join(' 或 ')))
 if(h.includes('新舊規定與提醒'))changed++
 if(h.includes('修法沿革'))links++
 n++
}
 assert.equal(gifts,5);console.log({n,gifts,changed,links})
for(let c of groupDefs.slice(0,-3)){
 lawChoose(c.id)
 let total=selectedQuestions().length
 if(!total)continue
 for(let size of [30,60,100,0]){
  startLaw(size)
  assert.equal(d.session.ids.length,Math.min(total,size||total))
  assert.equal(new Set(d.session.ids).size,d.session.ids.length)
  assert(out.innerHTML.includes('pick('))
  assert(!out.innerHTML.includes('choice-explain'))
 }
}
lawChoose('civil');startLaw(0);assert.equal(d.session.ids.length,265)
lawChoose('all');lawFilter('新舊法提醒');assert.equal(filteredLaw().length,mc.filter(needsVersion).length)
startLaw(0);pick('A');assert(out.innerHTML.includes('choice-explain'))
assert(byId['1082q11'].z[1].includes('d＝i/'));assert.equal(byId['1082q11'].ans,'#')
let o=byId['1131q19']
begin([o],false);pick('B');assert(d.attempts[o.id].ok)
begin([o],false);pick('C');assert(d.attempts[o.id].ok)
for(let j=0;j<2;j++){begin([o],false);pick('A')}
assert(groupQuestions('repeat').includes(o))
begin([o],true);pick('A');assert(!out.innerHTML.includes('choice-explain'));d.session.finished=true;renderQ();assert(out.innerHTML.includes('choice-explain'))
begin([byId['1082q11']],false);pick('B');assert(!d.attempts['1082q11'])
let corrected=byId['1152q24']
assert.equal(corrected.ans,'CD')
for(let answer of ['C','D']){begin([corrected],false);pick(answer);assert(d.attempts[corrected.id].ok)}
let m=byId['1131q19'];d.attempts[m.id].mastery=2;d.attempts[m.id].masteryDay=shiftDate(day(),-1)
begin([m],false);pick('B');assert.equal(mastery(m),'已精熟');assert(!groupQuestions('repeat').includes(m))
begin([m],false);pick('B');assert.equal(d.attempts[m.id].mastery,3)
begin([m],false);pick('A');assert.equal(mastery(m),'待加強');assert(groupQuestions('repeat').includes(m))
assert.equal(mc.filter(o=>needsVersion(o)).length,97)
console.log('flow OK; corrected key and mastery OK')
// Ensure browsing and answer comparisons never overwrite graded work.
{
readAnswers(true)
assert(visibleAnswers.length===1100)
const prior=JSON.stringify(capture())
const stats={};let files=0, references=0
for(const q of visibleAnswers){
 const h=instruction(q)[0]
 stats[h]=(stats[h]||0)+1
 readOne(q.id)
 const answer=out.innerHTML
 assert.equal(answer.split('class="choice-explain"').length,5)
 assert(answer.includes(esc(guideOf(q)[2])))
 assert(!answer.includes('undefined'))
 assert.equal(answer.split('和採計答案比較').length-1,q.ans==='#'?0:4-q.ans.length)
 assert.equal(answer.split('另一個也給分的答案').length-1,q.ans.length>1?2:0)
 for(const [i,explain] of optionNotes[q.id].entries())assert(answer.includes(esc(explain)))
 assert(optionNotes[q.id].every(note=>note.trim().length>27),q.id)
 const [lesson]=guideOf(q)
 assert(answer.includes(esc(basicsLessons[lesson][1])))
 assert(fs.existsSync(filmFile(lesson)))
 if(solutionData.steps[q.id])files++
 if(q.ans!=='#')for(const a of 'ABCD'){
  tryOriginal(q.id,true,a)
  assert(out.innerHTML.includes(esc(optionNotes[q.id]['ABCD'.indexOf(a)])))
  assert.equal(out.innerHTML.includes('答對了'),q.ans.includes(a))
  references++
 }
}
assert.equal(JSON.stringify(capture()),prior)
console.log({stats,files,references})

assert.equal(references,4380)
assert.equal(files,Object.keys(solutionData.steps).length)
}
`,ctx)
