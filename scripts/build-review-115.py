#!/usr/bin/env python3
"""Generate the hand-authored review overrides, leaving all bank IDs and answer keys untouched."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent.parent
src=root/'scripts/review'
sources=json.loads((src/'115-sources.json').read_text())
def js(v): return json.dumps(v,ensure_ascii=False,separators=(',',':'))
prior=['1151q1','1151q2','1151q3','1151q4','1152q1','1152q2','1152q3','1152q4','1152q24','1154q1','1154q4','1154q5']
rows={}
for file,subject,law in [('115-civil.tsv','1151','民法'),('115-valuation.tsv','1152','不動產估價技術規則'),('115-land.tsv','1153',None),('115-broker.tsv','1154',None)]:
 for line in (src/file).read_text().splitlines():
  n,guide,*opts,ref=line.split('|')
  keys=ref.split(',')
  assert len(opts)==len(keys)==4
  assert len(set(opts))==4 and all(len(x)>=25 for x in opts)
  q=subject+'q'+n
  assert q not in rows and q not in prior
  rows[q]=[guide,[[note,(law+'|'+k if law else k.replace(':','|')) if k else None] for note,k in zip(opts,keys)]]
assert set(rows)|set(prior)=={f'115{s}q{n}' for s in [1,2,3,4] for n in range(1,26)}
output='// 115年逐題校訂：獨立撰寫，非模板增補。產生自 scripts/review/115-*.tsv。\n'
output+='const independentlyReviewed115=new Set('+js(prior+list(rows))+');\n'
output+='(()=>{const refs='+js(sources)+';const idx={};for(const [k,v] of Object.entries(refs)){idx[k]=reviewLawTexts.push(v)-1;}\n'
output+='const rows='+js(rows)+';for(const [id,[guide,options]] of Object.entries(rows)){reviewNotes[id]=[guide,options.map(([reason,k])=>[reason,k===null?null:idx[k]])];optionNotes[id]=options.map(x=>x[0]);}\n})();\n'
(root/'public/learn/review-115.js').write_text(output)
print(f'{len(rows)} new individual reviews; {len(rows)*4} option explanations; {len(sources)} statute excerpts')
