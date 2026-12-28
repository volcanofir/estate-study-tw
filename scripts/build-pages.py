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
s=s[:start]+'''// GitHub Pages: all study records stay on this browser; no private API requests.
cloudStatus='本機儲存 · 備份'
save=function(){persist();showSync(local?'本機儲存 · 備份':'無法儲存 · 備份')}
function sync(){showSync(local?'本機儲存 · 備份':'無法儲存 · 備份')}
'''+s[end:]
cloud.write_text(s)
today=target/'today.js'
s=today.read_text().replace('data-sync onclick="sync()"','data-sync onclick="backupPanel()"').replace('雲端同步包含作答統計、複習排程、草稿、收藏與閱讀進度。進行中的測驗及計時保留在本機。','作答統計、複習排程、草稿、收藏及閱讀進度儲存在此瀏覽器。換裝置前請下載備份，再於新裝置匯入。')
today.write_text(s)
page=target/'study.html'
s=page.read_text().replace('<script src="init.js"></script>','<script src="pages-backup.js"></script><script src="init.js"></script>')
page.write_text(s)
shutil.copyfile(root/'scripts'/'pages-backup.js',target/'pages-backup.js')
(docs/'index.html').write_text('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>築學｜不動產經紀人備考</title><meta http-equiv="refresh" content="0;url=learn/study.html"><body><a href="learn/study.html">進入築學</a></body></html>\n')
(docs/'.nojekyll').touch()
