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
    ev("lawDashboard()")
    p.locator('.open-reader').click()
    assert ev("visibleAnswers.length===1100")
    p.select_option('[aria-label="詳解分類"]','steps')
    assert ev("visibleAnswers.length===Object.keys(solutionData.steps).length")
    p.select_option('[aria-label="考試年度"]','106')
    p.select_option('[aria-label="考試科目"]','3')
    p.fill('#answer-search','第 11 題')
    assert ev("visibleAnswers.length===1 && visibleAnswers[0].id==='1062q11'")
    p.locator('.read-answer').first.click()
    assert p.locator('.reason-steps li').count()==3
    click('D 詳解')
    assert ev("document.activeElement.id==='explain-D'")
    assert '0.03333' in p.locator('#explain-D').inner_text()
    click('遮住解答')
    assert p.locator('.choice-explain').count()==0 and '官方答案' not in p.locator('main').inner_text()
    p.locator('.option').first.click()
    assert '答案 D' in p.locator('main').inner_text()
    click('再練一次')
    p.locator('.option').last.click()
    click('回到詳解')
    click('詳解列表')
    assert p.input_value('#answer-search')=='第 11 題'
    click('清除篩選')
    assert ev("visibleAnswers.length===1100")
    p.fill('#answer-search','特留分')
    assert ev("visibleAnswers.some(o=>o.id==='1131q24')")
    p.locator('#lookup-1131q24').click()
    assert '說法有誤' in p.locator('#explain-C').inner_text()
    click('同考點')
    assert ev("visibleAnswers.length>0&&visibleAnswers.every(o=>o.id!=='1131q24'&&solutionData.index[o.id]==='reserve')")
    assert ev("Object.keys(d.attempts).length===0")
    ev("begin([byId['1062q11'],byId['1113q8']],false)")
    p.locator('.option').first.click()
    assert p.locator('.reason').count()==2
    click('看本題詳解')
    click('遮住解答')
    p.locator('.option').last.click()
    click('回到詳解')
    assert ev("d.session.answers['1062q11']==='A'&&d.attempts['1062q11'].n===1")
    ev("readAnswers(true); readOne('1152q24')")
    assert p.locator('.choice-explain .answer-good').count()==2
    assert '你的選擇' not in p.locator('main').inner_text()
    ev("readOne('1082q18')")
    assert p.locator('.solution-tools .primary').count()==0
    ev("readAnswers(true)")
    for width in [320,390,1280]:
        p.set_viewport_size({'width':width,'height':820})
        for code in ["readAnswers(true)", "readOne('1062q11')","readOne('1131q24')","readOne('1082q11')","readOne('1152q24')","renderQ()","tryOriginal('1152q25',true,'A')"]:
            ev(code)
            assert ev("document.documentElement.scrollWidth<=innerWidth"),(width,code)
    ev("begin([byId['1062q11']],true);pick('A');readAnswers(true)")
    assert p.locator('.choice-explain,.reason,.read-answer').count()==0
    assert not errors,errors
    browser.close()
server.shutdown()
print('Detail browser, filters, choice focus, direct answer comparison, retries, exam isolation and widths verified')
