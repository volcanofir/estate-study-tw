import {getChatGPTUser} from '../../chatgpt-auth'
import {env} from 'cloudflare:workers'
export const dynamic='force-dynamic'
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
export async function GET(){
 const u=await getChatGPTUser()
 if(!u)return reply({},401)
 const row=await env.DB!.prepare('SELECT revision,body FROM progress WHERE owner=?').bind(u.userId).first<{revision:number,body:string}>()
 return reply({revision:row?.revision||0,data:row?JSON.parse(row.body):{}})
}
export async function POST(req:Request){
 const u=await getChatGPTUser()
 if(!u)return reply({},401)
 if(req.headers.get('sec-fetch-site')==='cross-site'||req.headers.get('x-study')!=='3')return reply({},403)
 const {revision,data}=await req.json() as {revision:number,data:Record<string,unknown>}
 if(!Number.isSafeInteger(revision)||revision<0||!data||typeof data!=='object'||Array.isArray(data))return reply({},400)
 const body=JSON.stringify(data)
 if(new TextEncoder().encode(body).length>1500000)return reply({},413)
 const stmt=revision===0?env.DB!.prepare('INSERT OR IGNORE INTO progress(owner,revision,body) VALUES(?,1,?)').bind(u.userId,body):env.DB!.prepare('UPDATE progress SET revision=revision+1,body=? WHERE owner=? AND revision=?').bind(body,u.userId,revision)
 const result=await stmt.run()
 return result.meta.changes===1?reply({revision:revision+1}):reply({},409)
}
