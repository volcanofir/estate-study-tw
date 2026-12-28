#!/usr/bin/env python3
"""Recreate the GitHub Pages site from the original web assets without changing them."""
from pathlib import Path
import shutil
root=Path(__file__).resolve().parent.parent
docs=root/'docs'
target=docs/'learn'
if target.exists():
    shutil.rmtree(target)
shutil.copytree(root/'public'/'learn',target)
cloud=target/'cloud.js'
s=cloud.read_text()
start=s.index('save=function(){persist();')
end=s.index('function logDay',start)
s=s[:start]+'''// GitHub Pages: login bootstrap installs the account-specific sync transport.
cloudStatus='本機儲存 · 備份'
save=function(){persist();showSync(local?'本機儲存 · 備份':'無法儲存 · 備份')}
function sync(){showSync(local?'本機儲存 · 備份':'無法儲存 · 備份')}
'''+s[end:]
s=s.replace('const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y)', 'const equal=(x,y)=>stableState(x)===stableState(y)')
cloud.write_text(s)
app=target/'app.js'
s=app.read_text().replace("dlg=$('dialog'),key='zhuxue1'", "dlg=$('dialog');let key='zhuxue1'")
app.write_text(s)
today=target/'today.js'
s=today.read_text().replace('data-sync onclick="sync()"','data-sync onclick="accountPanel()"').replace('雲端同步包含作答統計、複習排程、草稿、收藏與閱讀進度。進行中的測驗及計時保留在本機。','學習紀錄依帳號同步；當前測驗保留在此瀏覽器。你可在帳號選單下載備份或登出。')
today.write_text(s)
page=target/'study.html'
s=page.read_text().replace('<html lang="zh-Hant">','<html lang="zh-Hant" data-auth-pending>')
s=s.replace('</style>','[data-auth-pending] header,[data-auth-pending] main,[data-auth-pending] dialog{display:none!important}#auth-gate{display:none}[data-auth-pending] #auth-gate{display:grid;min-height:100vh;place-content:center;text-align:center;padding:24px}#auth-gate a{color:#4055bc}</style>',1)
s=s.replace('<header>','<div id="auth-gate"><h2>築學</h2><p role="status">正在驗證登入狀態…</p><a href="login.html" hidden>返回登入</a></div><header>',1)
s=s.replace('<script src="init.js"></script>','<script src="pages-backup.js"></script><script src="auth-config.js"></script><script src="auth-client.js"></script><script src="pages-auth.js"></script><script src="init.js"></script>')
page.write_text(s)
shutil.copyfile(root/'scripts'/'pages-backup.js',target/'pages-backup.js')
for f in (root/'scripts'/'pages-auth').iterdir():
    if f.is_file():
        shutil.copyfile(f,target/f.name)
(target/'init.js').write_text('bootAccount()\n')
(docs/'index.html').write_text('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>築學｜不動產經紀人備考</title><meta http-equiv="refresh" content="0;url=learn/study.html"><body><a href="learn/study.html">進入築學</a></body></html>\n')
(docs/'.nojekyll').touch()
