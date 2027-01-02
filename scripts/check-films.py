"""Decode every stream; build a lightweight index without fetching media at startup."""
from concurrent.futures import ThreadPoolExecutor
import subprocess,json,math,hashlib,re
from pathlib import Path
base=Path(__file__).resolve().parents[1]/'public/learn'
def check(n):
 f=base/'lectures'/('%03d.mp4'%n)
 probe=json.loads(subprocess.check_output(['ffprobe','-loglevel','error','-show_streams','-of','json',f]))
 v,a=probe['streams']
 assert (v['codec_name'],v['width'],v['height'],a['codec_name'])==('h264',540,810,'aac')
 t=float(v['duration'])
 assert t>10 and abs(float(a['duration'])-t)<.25,(n,t,a['duration'])
 stats=subprocess.run(['ffmpeg','-hide_banner','-xerror','-threads','1','-i',str(f),'-af','volumedetect','-f','null','-'],check=True,capture_output=True,text=True).stderr
 db=float(re.search('mean_volume: ([-.0-9]+) dB',stats)[1]);assert -43<db<-6,(n,db)
 return [round(t,2),hashlib.sha256(f.read_bytes()).hexdigest(),db]
with ThreadPoolExecutor(4) as pool:rows=list(pool.map(check,range(1,151)))
assert len(set(x[1] for x in rows))==150
times=[x[0] for x in rows]
print('seconds',sum(times),min(times),max(times),'volume',min(x[2] for x in rows),max(x[2] for x in rows))
(base/'film-index.js').write_text('const courseDurations='+json.dumps(times)+';\n')
