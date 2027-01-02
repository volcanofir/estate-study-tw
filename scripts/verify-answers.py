"""python scripts/verify-answers.py /path/to/cached-pdfs; requires pdftotext and Node."""
from pathlib import Path
import sys,json,re,subprocess,unicodedata,hashlib
root=Path(__file__).resolve().parents[1];cache=Path(sys.argv[1]).resolve()
cache.mkdir(exist_ok=True,parents=True)
d=json.loads(subprocess.check_output(['node','scripts/audit-input.cjs','public/learn'],cwd=root))
verified=[]
for year in range(106,116):
 url=d['papers'][str(year)+'1']['key']
 pdf=cache/(str(year)+'A.pdf')
 if not pdf.exists():subprocess.run(['curl','-fsSL','--max-time','60',url,'-o',str(pdf)],check=True)
 sha=hashlib.sha256(pdf.read_bytes()).hexdigest()
 text=unicodedata.normalize('NFKC',subprocess.check_output(['pdftotext','-layout',str(pdf),'-']).decode())
 if year<115:
  entries=re.split(r'(?:類科|科別)名稱\s*:\s*不動產經紀人',text)[1:]
  rows=[re.sub(r'\s','',re.search(r'答案\s+([A-D# ]+)',s)[1]) for s in entries]
  if year==113:assert re.search('第19題答B或C',text)
 else:
  # Image-only official correction list, page 1, transcribed with its C/D footnote.
  assert sha=='f91035dfa322b229609efc5671c7af2edf6de45ba1aa4ee0023640f5e013de37', 'Re-read the new 115 image before using the transcription'
  rows=['CDBCACBABBABCDCBADCDBCADA','CBCBDCAACABACABDCBDCDAC#C','CDBDCDAAAADDABCCBADCBAAAB','BDADBCDABAABDCDBACCDBBADC']
 assert len(rows)==(5 if year<108 else 4),(year,rows)
 for idx,answers in enumerate(rows):
  k=str(year)+str(idx+(year>=108))
  vals=[{'1131q19':'BC','1152q24':'CD'}.get(k+'q'+str(j+1),'#') if s=='#' else s for j,s in enumerate(answers)]
  assert vals==[o['ans'] for o in d['mc'] if o['k']==k],(k,vals)
  verified.extend(vals)
 print(year,len(rows),sum(map(len,rows)),sha[:12])
assert len(verified)==1100 and verified.count('#')==5 and sum(len(x)>1 for x in verified)==2
