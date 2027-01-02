#!/usr/bin/env python3
"""Browser smoke test, using isolated temporary browser storage."""
from pathlib import Path
from tempfile import TemporaryDirectory
import http.server,threading,os,shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
with TemporaryDirectory() as tmp:
    # Mimic a GitHub Pages project subpath.
    site=Path(tmp)/'estate-study-tw'
    shutil.copytree(root/'docs',site)
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw):super().__init__(*a,directory=tmp,**kw)
        def log_message(self,*a):pass
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/estate-study-tw/'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None,args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True)
        errors=[];bad=[];api=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('response',lambda r:bad.append(r.url) if r.status>=400 and 'favicon.ico' not in r.url else None)
        page.on('request',lambda r:api.append(r.url) if '/api/study' in r.url else None)
        page.set_default_timeout(6000)
        # Test the Pages bootstrap against an in-memory client. No real login or writes.
        page.add_init_script('''window.supabase={createClient(){
          let row=null
          return {auth:{getSession:async()=>({data:{session:{}}}),getUser:async()=>({data:{user:{id:'test-user',email:'learner@example.invalid'}}}),onAuthStateChange(){}},
            from(t){let payload=null;return {
              select(){return this},eq(){return this},
              insert(v){payload=v;return this},update(v){payload=v;return this},
              async maybeSingle(){if(t==='study_members')return {data:{enabled:true}}
                if(payload)row=structuredClone(payload)
                return {data:row}
              }
            }}
          }
        }}''')
        page.goto(base,wait_until='networkidle')
        page.wait_for_function('authBooted && !document.documentElement.hasAttribute("data-auth-pending")')
        print('home / project subpath OK')
        page.get_by_role('button',name='題庫練習').click()
        page.locator("button[onclick=\"lawChoose('civil')\"]").click()
        page.locator('button[onclick="startLaw(0)"]').click()
        assert page.evaluate('d.session.ids.length')==265
        page.locator('.option').first.click()
        assert page.locator('.choice-explain').count()==4
        assert page.evaluate('Object.keys(d.attempts).length')==1 or page.evaluate('byId[d.session.ids[0]].ans')=='#'
        page.reload(wait_until='networkidle')
        assert page.evaluate('d.session.ids.length')==265
        page.evaluate('renderQ()')
        assert page.locator('.choice-explain').count()==4
        print('all civil questions / four explanations / reload-resume OK')
        page.evaluate("lawChoose('all');startLaw(100)")
        assert page.evaluate('d.session.ids.length')==100
        page.evaluate("lawChoose('all');startLaw(60)")
        assert page.evaluate('d.session.ids.length')==60
        page.evaluate("lawChoose('all');startLaw(30)")
        assert page.evaluate('d.session.ids.length')==30
        page.evaluate("lawChoose('all');startLaw(0)")
        assert page.evaluate('d.session.ids.length')==1100
        page.evaluate("begin([byId['1131q19']],false);pick('A');begin([byId['1131q19']],false);pick('A');weakDashboard()")
        assert page.evaluate("groupQuestions('repeat').some(o=>o.id==='1131q19')")
        assert page.evaluate('weakTypes().length')>0
        print('30/60/100/all / repeated-mistake groups OK')
        page.evaluate('home()')
        page.locator('[data-sync]').first.click()
        page.get_by_text('備份與匯入學習紀錄',exact=True).click()
        with page.expect_download() as info:page.get_by_role('button',name='下載學習紀錄 JSON').click()
        backup=Path(tmp)/'backup.json';info.value.save_as(backup)
        page.evaluate("d.attempts={};save()")
        page.on('dialog',lambda d:d.accept())
        page.locator('input[type=file]').set_input_files(backup)
        page.wait_for_function("d.attempts['1131q19']?.n>=2")
        print('local backup export and restore OK')
        page.evaluate('cinema(0)')
        page.wait_for_function("document.querySelector('video').readyState>=1")
        assert page.locator('video').get_attribute('src')=='clips/0.mp4'
        for i in range(20):assert page.request.get(base+f'learn/clips/{i}.mp4').ok
        page.evaluate("begin([mc.find(o=>o.y===106)],false)")
        assert page.locator('.option').count()==4 and not page.locator('img.scan').count()
        page.evaluate("readAnswers(true);readOne('1062q11')")
        assert page.locator('.reason-steps li').count()==3 and page.locator('.choice-explain').count()==4
        assert page.locator('.choice-explain details').first.count()
        page.evaluate("rememberCourse(2,0,false); syncAccount()")
        assert page.evaluate("async()=>!!(await readCloud()).state.prefs[courseProblemKey(2,0)]")
        page.evaluate("archive('申論作文')")
        assert page.get_by_text('申論作文',exact=True).count()>0
        print('video / 106 text choices / details / account sync fixture / essay archive OK')
        print(page.evaluate("({multipleChoice:mc.length,notes:Object.values(optionNotes).flat().length,shortNotes:Object.values(optionNotes).flat().filter(s=>s.trim().length<=8).length,essays:all.filter(o=>o.w).length,cards:cards.length,units:units.length,lawGroups:categories.length})"))
        assert not errors,errors
        assert not bad,bad
        assert not api,api
        browser.close()
    server.shutdown()
