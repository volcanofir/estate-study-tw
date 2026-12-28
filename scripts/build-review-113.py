#!/usr/bin/env python3
"""Generate the hand-authored review overrides, leaving all bank IDs and answer keys untouched."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent.parent
src=root/'scripts/review'
sources=json.loads((src/'113-sources.json').read_text())
def js(v): return json.dumps(v,ensure_ascii=False,separators=(',',':'))
prior=[]
rows={}
for file,subject,law in [('113-civil.tsv','1131','民法'),('113-valuation.tsv','1132','不動產估價技術規則'),('113-land.tsv','1133',None),('113-broker.tsv','1134',None)]:
 for line in (src/file).read_text().splitlines():
  n,guide,*opts,ref=line.split('|')
  keys=ref.split(',')
  assert len(opts)==len(keys)==4
  assert len(set(opts))==4 and all(len(x)>=25 for x in opts)
  q=subject+'q'+n
  assert q not in rows and q not in prior
  assert all((k.replace(':','|') if ':' in k else law+'|'+k) in sources for k in keys if k)
  rows[q]=[guide,[[note,(k.replace(':','|') if ':' in k else law+'|'+k) if k else None] for note,k in zip(opts,keys)]]
assert set(rows)|set(prior)=={f'113{s}q{n}' for s in [1,2,3,4] for n in range(1,26)}
output='// 113年逐題校訂：獨立撰寫，非模板增補。產生自 scripts/review/113-*.tsv。\n'
output+='const independentlyReviewed113=new Set('+js(prior+list(rows))+');\n'
output+='(()=>{const refs='+js(sources)+';const idx={};for(const [k,v] of Object.entries(refs)){idx[k]=reviewLawTexts.push(v)-1;}\n'
output+='const rows='+js(rows)+';for(const [id,[guide,options]] of Object.entries(rows)){reviewNotes[id]=[guide,options.map(([reason,k])=>[reason,k===null?null:idx[k]])];optionNotes[id]=options.map(x=>x[0]);}\n})();\n'
(root/'public/learn/review-113.js').write_text(output)
print(f'{len(rows)} new individual reviews; {len(rows)*4} option explanations; {len(sources)} statute excerpts')
