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
    assert ev('basicsLessons.length===12&&basicsLessons.every(a=>a.length===10&&atlasMaps.some(m=>m.id===a[2]))')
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
    assert ev('basicsDone()===12&&basicsNext()===-1&&Object.keys(d.attempts).length===0')
    click('課程目錄')
    assert p.locator('.basic-chapter').count()==6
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
print('12 lessons, 36 checks, retry, persistence, completion, links and widths OK')
