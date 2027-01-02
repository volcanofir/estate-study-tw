"""Run after build-pages: python scripts/verify-authorities.py path/to/source-cache
Sources: law.moj.gov.tw/api/CH/{Law,Order}/JSON, Ministry of Justice article history,
and the examination PDFs referenced in papers. Use the 116/1/2 snapshot for reproducibility.
"""
import sys,re,json,subprocess,zipfile,unicodedata,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[1]
cache=Path(sys.argv[1]).resolve()
cache.mkdir(exist_ok=True,parents=True)
def get(name,url):
 p=cache/name
 if not p.exists():subprocess.run(['curl','-fsSL','--max-time','75',url,'-o',str(p)],check=True)
 return p
bank=json.loads(subprocess.check_output(['node','scripts/audit-input.cjs','public/learn'],cwd=root))
laws={};meta={};dates=[]
for name,kind in [('laws','Law'),('orders','Order')]:
 z=zipfile.ZipFile(get(name+'.zip','https://law.moj.gov.tw/api/CH/'+kind+'/JSON'))
 feed=json.loads(z.read('Ch'+kind+'.json')); dates.append(feed['UpdateDate'])
 for v in feed['Laws']:
  if v['LawAbandonNote']:continue
  law=v['LawName'];meta[law]=[v['LawModifiedDate'],v['LawURL'],v['LawEffectiveNote']]
  for a in v['LawArticles']:
   if a['ArticleType']=='A':laws[law+'|'+re.sub('[第條 ]','',a['ArticleNo'])]=a['ArticleContent'].replace('\r','').strip()
aliases=dict(zip('MBLH KVT DRU CZJN PAIS EGF'.replace(' ',''),'民法 不動產經紀業管理條例 土地稅法 房屋稅條例 契稅條例 不動產估價技術規則 土地法 土地登記規則 租賃住宅市場發展及管理條例 都市計畫法 建築法 區域計畫法 建築技術規則建築設計施工編 非都市土地使用管制規則 平均地權條例 土地徵收條例 所得稅法 住家用房屋供自住及公益出租人出租使用認定標準 消費者保護法 公寓大廈管理條例 公平交易法'.split()))
def parse(s):
 if s=='-':return []
 return [aliases[part[0]]+'|'+num for part in s.split('+') for num in part[1:].split(',')]
courses=[]
for j,line in enumerate((root/'scripts/course-authority.txt').read_text().splitlines()):
 n,*groups=line.split()
 assert int(n)==j+1 and len(groups)==len(bank['basicsGroups'][j]),n
 courses.extend(map(parse,groups))
assert len(courses)==len(bank['basicsLessons'])==150
def norm(t):return re.sub(r'\s+','',unicodedata.normalize('NFKC',t))
latest=laws['民法|1223']
historyURL='https://mojlaw.moj.gov.tw/LawContentExtentHistory.aspx?LSID=fl001351&LawNo=1223'
history=get('art1223.html',historyURL).read_text(encoding='utf-8-sig')
old=next(x for x in re.findall(r'<pre[^>]*>(.*?)</pre>',history,re.S) if '兄弟姊妹之特留分' in x).replace('\r','').strip()
assert '兄弟姊妹' not in latest and '六個月後施行' in meta['民法'][2].replace('\n','')
version=bank['versionAudit']
keys=list(dict.fromkeys(['|'.join(a) for a in version['statutes']]+sum(courses,[])))
assert all(k in laws for k in keys),[k for k in keys if k not in laws]
deviations={}
for k,(g,opts) in bank['reviewNotes'].items():
 for j,(s,n) in enumerate(opts):
  if n is None:continue
  name,num,content,url=bank['reviewLawTexts'][n];code=name+'|'+num
  original=old if code=='民法|1223' else laws[code]
  if norm(content) not in norm(original):deviations[n]=code
  if code not in keys:keys.append(code)
for u in bank['units']:
 code=u['f']+'|'+u['n']
 if code not in keys:keys.append(code)
 if code not in laws:raise ValueError(code)
 if norm(u['b']) not in norm(laws[code]) and code!='民法|1223':print('card',code)
print('original variants',deviations,'course sources',sum(bool(v) for v in courses))
names=sorted(set(k.split('|')[0] for k in keys))
assert keys[:len(version['statutes'])]==['|'.join(a) for a in version['statutes']]
out={'date':'116 年 1 月 2 日','feeds':dates,'old1223':old,'history':historyURL,
     'names':[[k,meta[k][1].split('=')[-1],meta[k][0]] for k in names],
     'texts':[[names.index(k.split('|')[0]),k.split('|')[1],laws[k]] for k in keys],
     'courses':[[keys.index(x) for x in g] for g in courses],
     'patch':{str(n):keys.index(x) for n,x in deviations.items()}}
(root/'public/learn/authorities.js').write_text('// Compiled from MOJ open data by scripts/verify-authorities.py\nconst authorities='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print('statutes',len(keys),'laws',len(names))

# Inspect what actually appears in the application after patches.
actual=json.loads(subprocess.check_output(['node','scripts/audit-input.cjs','public/learn','--published'],cwd=root))
cited=0
assert len(actual['mc'])==len(actual['reviewNotes'])==1100
for o in actual['mc']:
 guide,items=actual['reviewNotes'][o['id']]
 assert guide.strip() and len(items)==4 and len({it[0] for it in items})==4, o['id']
 for detail,ref in items:
  assert len(detail.strip())>=25, (o['id'],detail)
  if ref is None:continue
  name,num,body,url=actual['reviewLawTexts'][ref]
  code=name+'|'+num
  expected=old if code=='民法|1223' else laws[code]
  assert norm(body) and norm(body) in norm(expected), (o['id'],code)
  cited+=1
for u in actual['units']:
 code=u['f']+'|'+u['n']
 allowed=[laws[code]]+([old] if code=='民法|1223' else [])
 assert norm(u['b']) and any(norm(u['b']) in norm(b) for b in allowed),code
assert len(actual['units'])==364 and cited==3631
print('Published passages checked:',cited,'study cards:',len(actual['units']))
