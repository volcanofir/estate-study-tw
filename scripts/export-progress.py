#!/usr/bin/env python3
"""Convert a private SQLite progress snapshot to an importable JSON file."""
import argparse,json,sqlite3
from pathlib import Path
from datetime import datetime,timezone
p=argparse.ArgumentParser()
p.add_argument('sqlite',type=Path)
p.add_argument('output',type=Path)
p.add_argument('--owner',help='Only needed if there is more than one owner in the snapshot')
a=p.parse_args()
with sqlite3.connect(a.sqlite.resolve().as_uri()+'?mode=ro',uri=True) as conn:
    rows=conn.execute('SELECT body FROM progress'+(' WHERE owner=?' if a.owner else ''),([a.owner] if a.owner else [])).fetchall()
if len(rows)!=1:raise SystemExit('Need exactly one progress row. If necessary, specify --owner.')
with a.output.open('x',encoding='utf-8') as f:
    json.dump({'format':'zhuxue-progress-v1','exportedAt':datetime.now(timezone.utc).isoformat(),'data':json.loads(rows[0][0])},f,ensure_ascii=False,indent=2)
print('Private backup saved. Do not commit it to GitHub.')
