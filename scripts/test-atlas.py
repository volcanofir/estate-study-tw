import os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):
        super().__init__(*a,directory=str(Path(__file__).resolve().parents[1]/'public'),**kw)
    def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    p=browser.new_page(viewport={'width':390,'height':844})
    p.set_default_timeout(3000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('**/api/**',lambda r:r.fulfill(status=404,body='{}'))
    p.goto('http://127.0.0.1:%s/learn/study.html'%server.server_port)
    ev=p.evaluate
    assert not errors,errors
    ev('library(0)')
    assert p.locator('.atlas-tile').count()==28
    p.locator('.atlas-tile').first.click()
    for label in ['播放直式導讀','暫停','下一段','關閉','標記已讀']:
        p.locator('main button').filter(has_text=label).first.click()
    ev('atlasOpen(atlasMaps.find(m=>m.s===0).id)')
    assert '已讀 ✓' in p.locator('main').inner_text()
    p.get_by_text('挑戰原題',exact=False).first.click()
    assert not errors,errors
    p.locator('.option').first.click()
    assert p.locator('.choice-explain').count()==4
    assert (ev("""()=>{
      let check=(b,id)=>{if(!b)throw Error(id)}
      check(atlasMaps.length===120&&units.length===364&&Object.keys(atlasData.plans).length===40,'counts')
      check(new Set(units.map(u=>u.f+'|'+u.n)).size===364,'duplicate')
      for(const m of atlasMaps){atlasOpen(m.id);check(document.querySelector('.atlas-page h1').innerText===m.title&&!out.innerText.includes('undefined'),m.id)}
      for(let i=255;i<364;i++){unit(i);check(out.innerText.includes(units[i].t),i)}
      for(const id in atlasData.plans){writePaper(id);check(out.textContent.includes('分段答題架構'),id)}
      for(const [s,t,rows] of quickSheets)for(const [l,v,id] of rows)check(byId[id]?.s===s,id)
      cinema(0);return out.querySelectorAll('[onclick^="atlasVideo"]').length
    }"""))
    for i in range(5):
        ev('atlasVideo(%d)'%i)
        p.wait_for_function('document.querySelector("video").duration>=39')
        ev('document.querySelector("video").play()')
        p.wait_for_function('document.querySelector("video").currentTime>0')
        p.get_by_text('讀地圖與練習').click()
    assert not errors,errors
    for width in [320,390]:
        p.set_viewport_size({'width':width,'height':740})
        assert not (ev("""()=>{const bad=[];for(let i=0;i<5;i++)for(const t of ['地圖','法條','申論','速查']){library(i);atlasMenu(t);if(document.documentElement.scrollWidth>innerWidth)bad.push([i,t])}return bad}"""))
    browser.close()
server.shutdown()
