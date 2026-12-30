"""Create the map index and stable, append-only extra statute card IDs from reviewed exam material."""
from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[1]
p=root/'scripts'
def rows(name):return [line.split(' ',1) for line in (p/name).read_text().splitlines() if line]
maps={k:v.split('|') for k,v in rows('maps.txt')}
plans={k:v.split('|') for k,v in rows('essay-plans.txt')}
assert len(maps)==120 and len(plans)==40 and all(len(v)==3 for v in plans.values())
extra=[]
for law,items in rows('study-laws.txt'):
 for item in items.split():
  n,title=re.fullmatch(r'([0-9-]+)(.+)',item).groups()
  extra.append([law,n,title])
assert len(set((l,n) for l,n,t in extra))==len(extra)==109
data=dict(maps=maps,plans=plans,extra=extra)
(root/'public/learn/atlas-data.js').write_text('const atlasData='+json.dumps(data,ensure_ascii=False,indent=1)+';\n')
