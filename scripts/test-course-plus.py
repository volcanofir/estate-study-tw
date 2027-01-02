import os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):
        super().__init__(*a,directory=str(Path(__file__).resolve().parents[1]/'public'),**kw)
    def do_GET(self):
        if self.path.endswith('.mp4') and 'Range' in self.headers:
            data=Path(self.translate_path(self.path)).read_bytes()
            start,end=self.headers['Range'].split('=')[1].split('-')
            start=int(start or 0)
            end=min(int(end or len(data)-1),len(data)-1)
            self.send_response(206)
            self.send_header('Accept-Ranges','bytes')
            self.send_header('Content-Type','video/mp4')
            self.send_header('Content-Range',f'bytes {start}-{end}/{len(data)}')
            self.send_header('Content-Length',str(end-start+1))
            self.end_headers()
            self.wfile.write(data[start:end+1])
            return
        return super().do_GET()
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
    assert ev('courseDurations.length===150&&basicsGroups.length===29')
    p.select_option('.pace select','2')
    click('影音課程')
    assert p.locator('#film-list button').count()==150
    p.fill('input[type=search]','特留分')
    assert 0<p.locator('#film-list button').count()<150
    p.fill('input[type=search]','')
    p.locator('#film-list button').first.click()
    v='openLecture.player'
    p.wait_for_function(v+'.currentTime>0',timeout=7000)
    p.select_option('.film-controls select','1.25')
    ev('openLecture.player.currentTime=12;openLecture.player.pause();keepLecture(true)')
    p.reload()
    assert ev('d.prefs.studyPace===2&&filmPosition(0)>=11&&courseRate()===1.25')
    click('續看')
    p.wait_for_function('openLecture.player.currentTime>=11&&openLecture.player.playbackRate===1.25')
    ev('openLecture.player.currentTime=openLecture.player.duration-.5;openLecture.player.play()')
    p.wait_for_function('filmDoneAt(0)&&filmPosition(0)===0')
    click('進入本課複習')
    assert ev('openLecture===null')
    right=ev('basicsLessons[0][7][3]')
    for _ in range(2):
        p.locator('.basic-choice').nth(1-right).click()
        click('再試這一題')
    p.locator('.basic-choice').nth(right).click()
    p.reload()
    click('課程錯題本')
    assert ev("courseProblems('repeat').length===1&&courseProblems('due').length===0&&courseProblems()[0].count===2")
    click('開始複習')
    p.locator('.basic-choice').nth(right).click()
    click('查看結果')
    assert ev("courseProblems()[0].level===0")
    for level,interval in enumerate([3,7,0],start=1):
        ev("d.prefs[courseProblemKey(0,0)].due=day();d.prefs[courseProblemKey(0,0)].date=shiftDate(day(),-1);studyErrors('due')")
        click('開始複習')
        p.locator('.basic-choice').nth(right).click()
        click('查看結果')
        assert ev("d.prefs[courseProblemKey(0,0)].level")==level
        if interval:
            assert ev("courseProblems()[0].due===shiftDate(day(),%d)"%interval)
    assert ev("courseProblems('mastered').length===1&&courseProblems().length===0")
    ev("rememberCourse(0,0,false);rememberCourse(3,4,false);launchRecall('active',3,4)")
    p.locator('.basic-choice').last.click()
    assert ev("recallScore===1&&courseProblems().length===2&&Object.keys(d.attempts).length===0")
    ev('auditPanel()')
    assert '1,100' in p.locator('main').inner_text()
    click('複習新舊法題目')
    assert '新舊法' in p.locator('main').inner_text()
    for width in [320,390,1280]:
        p.set_viewport_size({'width':width,'height':800})
        for code in ['home()', 'filmMenu()', 'playLecture(3)', 'studyErrors()', 'auditPanel()', 'basicsShow(3,0)']:
            ev(code)
            assert ev('document.documentElement.scrollWidth<=innerWidth'),(width,code)
    assert not errors,errors
    browser.close()
server.shutdown()
print('Course menu, player, resume, pace, recall, glossary, audit links and layouts OK')
