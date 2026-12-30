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
    def click(label):
        p.locator('main button').filter(has_text=label).first.click()
    assert ev('basicsLessons.length===150&&basicsLessons.every(a=>a.length===10&&atlasMaps.some(m=>m.id===a[2]))')
    click('從第一課開始')
    click('下一段')
    p.reload()
    click('繼續上課')
    assert '閱讀 2 / 3' in p.locator('main').inner_text()
    click('下一段')
    click('開始 3 題複習')
    p.locator('.basic-choice').last.click()
    assert p.locator('.basic-page details[open]').count()==1
    click('再試這一題')
    p.locator('.basic-choice').first.click()
    click('下一題')
    p.reload()
    click('繼續上課')
    assert '2 / 3' in p.locator('main').inner_text()
    for i in range(12):
        if i:
            click('下一堂')
            click('下一段')
            click('下一段')
            click('開始 3 題複習')
        for j in range(1 if i==0 else 0,3):
            right=ev(f'basicsLessons[{i}][{7+j}][3]')
            p.locator('.basic-choice').nth(1-right).click()
            assert p.locator('.basic-page details[open]').count()==1
            click('再試這一題')
            p.locator('.basic-choice').nth(right).click()
            click('下一題' if j<2 else '完成本課')
        assert ev('basicsDone()')==i+1
        assert ev(f'basicsPassed({i//2})')==bool(i%2)
    p.reload()
    assert ev('basicsDone()===12&&basicsNext()===12&&Object.keys(d.attempts).length===0')
    click('課程目錄')
    assert p.locator('.basic-chapter').count()==29
    assert ev("basicsNext()===12 && basicsLessons[0][0]==='deal' && basicsStep(3)===6")
    p.locator('.basic-index input').fill('特留分')
    assert p.locator('.basic-chapter').count()>0
    p.locator('.basic-index input').fill('')
    p.locator('.basic-filters button').filter(has_text='估價').click()
    assert p.locator('.basic-chapter').count()==5
    ev("basicsIndex(true)")
    print(ev("""()=>{
      const assert=(v,msg)=>{if(!v)throw Error(msg)}
      let clicks=0,terms=0
      const tap=s=>{const e=out.querySelector(s);assert(e,s);e.click()}
      assert(new Set(basicsLessons.map(l=>l[0])).size===150,'ids')
      for(let i=12;i<150;i++){
        assert(basicsNext()===i,'next '+i)
        basicsOpen(i)
        for(let k=0;k<3;k++){
          if(k===2)assert(out.querySelector('.worked')?.open,'worked '+i)
          tap('.basic-page .primary')
        }
        for(let k=0;k<3;k++){
          const opt=basicsLessons[i][7+k][3]
          out.querySelectorAll('.basic-choice')[1-opt].click()
          assert(out.querySelector('details[open]')&&basicsStep(i)===k+3,'error '+i)
          tap('.basic-page .primary')
          out.querySelectorAll('.basic-choice')[opt].click()
          assert(out.querySelector('.basic-tip').textContent.includes('答對了'),'correct '+i)
          tap('.basic-page .primary');clicks++
        }
        assert(basicsStep(i)===6,'lesson '+i)
        if((i-12)%6===5)assert(basicsPassed(basicsChapter(i)),'chapter '+i)
      }
      for(let c=0;c<29;c++){
        const deck=basicsDeck(c),seen=new Set()
        basicsDrill(c,0)
        for(let k=0;k<deck.length;k++){
          const prompt=out.querySelector('h2').innerText
          const row=deck.find(r=>prompt===r[1]+'，指的是什麼？')
          assert(row&&!seen.has(prompt),'definition '+c+' '+k)
          seen.add(prompt)
          const options=()=>[...out.querySelectorAll('.basic-choice')]
          assert(new Set(options().map(e=>e.textContent)).size===4,'choices '+c+' '+k)
          options().find(e=>e.textContent!==row[0]).click()
          assert(out.querySelector('.basic-tip').textContent.includes('再想一次'),'retry')
          tap('.basic-page .primary')
          options().find(e=>e.textContent===row[0]).click()
          assert(out.querySelector('.basic-tip').textContent.includes('答對了'),'right')
          tap('.basic-page .primary');terms++
        }
        assert(d.prefs[basicsDrillKey(c)]===deck.length,'deck '+c)
      }
      return {clicks,terms}
    }"""))
    p.reload()
    assert ev('basicsDone()===150&&basicsNext()===-1&&Object.keys(d.attempts).length===0')
    ev('basicsShow(3,6)')
    click('看特留分法條')
    assert '練習 9 題' in p.locator('main').inner_text()
    for width in [320,390,1280]:
        p.set_viewport_size({'width':width,'height':800})
        for code in ['home()', 'basicsIndex()', 'basicsShow(3,1)', 'basicsShow(3,5,0)', 'basicsShow(3,6)']:
            ev(code)
            assert ev('document.documentElement.scrollWidth<=innerWidth'),(width,code)
    assert not errors,errors
    browser.close()
server.shutdown()
print('150 lessons, 750 checks, retry, persistence, completion, links and widths OK')
