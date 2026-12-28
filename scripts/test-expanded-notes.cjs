// Verify the targeted 106–115 option-note supplement without altering question keys.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
for(const dir of ['public/learn','docs/learn']){
 const c=vm.createContext({});
 const read=f=>fs.readFileSync(path.join(__dirname,'..',dir,f),'utf8');
 for(const f of ['explanations.js','legacy.js'])vm.runInContext(read(f),c);
 const old=JSON.parse(vm.runInContext('JSON.stringify(optionNotes)',c));
 vm.runInContext(read('detailed-notes.js'),c);
 const after=JSON.parse(vm.runInContext('JSON.stringify(optionNotes)',c));
 const short=s=>s.replace(/[。！，、；：\s]/g,'').length<=8;
 let changed=0,questions=0;
 assert.deepEqual(Object.keys(old),Object.keys(after));
 for(const id of Object.keys(old)){
  let touched=false;
  for(let i=0;i<4;i++){
   if(short(old[id][i])){
    assert.notEqual(after[id][i],old[id][i],id);
    assert(after[id][i].length>20,id);
    changed++;touched=true;
   }else assert.equal(after[id][i],old[id][i],id);
  }
  assert.equal(new Set(after[id]).size,4,id);
  if(touched)questions++;
 }
 assert.equal(changed,960);
 assert.equal(questions,586);
 assert.equal(Object.values(after).flat().filter(short).length,0);
 assert(read('study.html').includes('detailed-notes.js?v=20261228'));
 console.log(dir,{changed,questions,unchanged:4400-changed,remainingShort:0});
}
