// Verify that every entry point can discover the local app icon and manifest.
// No service worker, offline cache, or authentication changes needed.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname,'..')
const pages = ['docs/index.html','docs/learn/study.html','docs/learn/login.html','public/learn/study.html']
for (const page of pages) {
 const file = path.join(root,page)
 const html = fs.readFileSync(file,'utf8')
 const asset = (rel) => {
  const m = html.match(new RegExp('<link[^>]*rel="'+rel+'"[^>]*href="([^"]+)"'))
  assert(m,page+' missing '+rel)
  return path.resolve(path.dirname(file),m[1])
 }
 const imageSize = (file,size) => {
  const img = fs.readFileSync(file)
  assert.equal(img.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
  assert.equal(img.readUInt32BE(16),size,file)
  assert.equal(img.readUInt32BE(20),size,file)
 }
 assert(html.includes('name="apple-mobile-web-app-title" content="築學"'),page)
 assert(html.includes('name="apple-mobile-web-app-capable" content="yes"'),page)
 imageSize(asset('apple-touch-icon'),180)
 imageSize(asset('icon'),32)
 const mp = asset('manifest'), m = JSON.parse(fs.readFileSync(mp,'utf8'))
 assert.equal(m.short_name,'築學')
 assert.equal(m.display,'standalone')
 assert.equal(m.scope,'./')
 const start = path.resolve(path.dirname(mp),m.start_url)
 assert.equal(start,path.join(path.dirname(mp),'study.html'))
 assert(fs.existsSync(start))
 for(const n of [192,512]){
  const icon=m.icons.find(i=>i.sizes===n+'x'+n)
  assert(icon)
  assert(icon.purpose.includes('any')&&icon.purpose.includes('maskable'))
  imageSize(path.resolve(path.dirname(mp),icon.src),n)
 }
 console.log('App metadata and icons verified:', page)
}
