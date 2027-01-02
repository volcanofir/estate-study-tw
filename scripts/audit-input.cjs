// Run from project root. Export course material only, without user state.
// Only use an isolated DOM stub and in-memory attempts. Never sync test results.
const path=require('path')
process.chdir(process.argv[2]||path.join(__dirname,'../public/learn'))
const fs=require('fs'),vm=require('vm'),assert=require('assert')
const els={},noop=()=>{},element=q=>els[q]??={innerHTML:'',classList:{toggle:noop},addEventListener:noop,close:noop}
let ctx=vm.createContext({console,assert,document:{querySelector:element,querySelectorAll:()=>[],body:element('body'),addEventListener:noop},window:{addEventListener:noop},localStorage:{getItem:()=>null,setItem:noop},scrollY:0,scrollTo:noop,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop,location:{origin:'https://example.org'},navigator:{},Intl,fs})
for(let m of fs.readFileSync('study.html','utf8').matchAll(/<script src="([^"?]+)/g)){
 if(['init.js','course-plus.js','auth-config.js','auth-client.js'].includes(m[1]))continue
 if(m[1]==="evidence.js"&&!process.argv.includes("--published"))ctx.auditBaseline=true
 vm.runInContext(fs.readFileSync(m[1],'utf8'),ctx,{filename:m[1]})
}
process.stdout.write(vm.runInContext('JSON.stringify({basicsGroups,basicsLessons,versionAudit,reviewLawTexts,reviewNotes,units,mc,papers})',ctx))
