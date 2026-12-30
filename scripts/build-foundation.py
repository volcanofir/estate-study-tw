"""Compile the editable, ordered syllabus. Lesson IDs are stable across copy edits."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
src=root/'scripts'
maps={x.split(' ')[0] for x in (src/'maps.txt').read_text().splitlines()}
sections=[]
for line in (src/'foundation.txt').read_text().splitlines():
    if line.startswith('#'):
        subject,name=line[1:].split(' ',1)
        sections.append([subject,name,[]])
    else:
        ref,content=line.split(' ',1)
        row=content.split('|')
        assert len(row)==10 and all(row) and ref in maps,line
        assert row[0]!=row[2] and row[7]!=row[8]
        sections[-1][2].append([ref,*row])
assert len(sections)==23 and all(len(x[2])==6 for x in sections)
(root/'public/learn/foundation.js').write_text('// Generated from scripts/foundation.txt\nconst foundation='+json.dumps(sections,ensure_ascii=False,indent=1)+';\n')
