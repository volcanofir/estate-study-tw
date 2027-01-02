"""Vertical, narrated course films. Run python scripts/lesson-film.py /path/to/huayan.onnx [course numbers].
Needs FFmpeg, Noto CJK, pypinyin, cn2an, opencc-python-reimplemented, Pillow, numpy and onnxruntime.
Use rhasspy/piper-voices zh/zh_CN/huayan/medium pinyin voice + adjacent .onnx.json. Only audio/video goes into Pages.
"""
import json,re,subprocess,sys,os,math,functools,concurrent.futures,tempfile,wave
from pathlib import Path
import numpy as np,onnxruntime as ort,cn2an
from pypinyin import lazy_pinyin,Style,load_phrases_dict
from opencc import OpenCC
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parents[1]
bank=json.loads(subprocess.check_output(['node','scripts/lesson-input.cjs','public/learn'],cwd=root))
target=root/'public/learn/lectures'
target.mkdir(exist_ok=True)
model=sys.argv[1]
config=json.load(open(model+'.json'))
codes=config['phoneme_id_map']
sr=config['audio']['sample_rate']
converter=OpenCC('t2s')
session=None
# Avoid finance and law homographs being read as common verbs.
readings={'标的':'biao1 di4','目的':'mu4 di4','权利':'quan2 li4','屋主':'wu1 zhu3','契约':'qi4 yue1','地号':'di4 hao4','所有权':'suo3 you3 quan2','比率':'bi3 lv4','利率':'li4 lv4','税率':'shui4 lv4','率先':'shuai4 xian1','地价':'di4 jia4','应继分':'ying1 ji4 fen4','特留分':'te4 liu2 fen4','持分':'chi2 fen4','处分':'chu3 fen4','部分':'bu4 fen4','处置':'chu3 zhi4','债务':'zhai4 wu4','房地':'fang2 di4','重划':'chong2 hua4','供给':'gong1 ji3','重测':'chong2 ce4','重建':'chong2 jian4','重置':'chong2 zhi4','重估':'chong2 gu1','重新':'chong2 xin1','价差':'jia4 cha1','差价':'cha1 jia4','差额':'cha1 e2','差距':'cha1 ju4','供住宅':'gong1 zhu4 zhai2','给付':'ji3 fu4','要约':'yao4 yue1','银行':'yin2 hang2','同行':'tong2 hang2','行为':'xing2 wei2','履行':'lv3 xing2','还款':'huan2 kuan3','金额':'jin1 e2','处理':'chu3 li3','承租人':'cheng2 zu1 ren2','调解':'tiao2 jie3','调整':'tiao2 zheng3','一栋':'yi2 dong4','工期':'gong1 qi1','租约':'zu1 yue1','建设':'jian4 she4','单价':'dan1 jia4','分母':'fen1 mu3','分子':'fen1 zi3','楼层':'lou2 ceng2','差异':'cha1 yi4','营业':'ying2 ye4','取得':'qu3 de2','期间':'qi2 jian1','身分':'shen1 fen4','重新登记':'chong2 xin1 deng1 ji4','规定':'gui1 ding4','房屋':'fang2 wu1','占有':'zhan4 you3','估价':'gu1 jia4'}
load_phrases_dict({k:[[v] for v in val.split()] for k,val in readings.items()})
def phonemes(s):
 s=converter.convert(s).replace('m²','平方公尺').replace('百％','百趴').replace('二百趴','百分之二百')
 s=re.sub(r'(?<=\d),(?=\d{3})','',s)
 s=re.sub(r'(\d+(?:\.\d+)?)\s*([%％‰]?)',lambda m:('千分之' if m[2]=='‰' else '百分之' if m[2] else '')+cn2an.an2cn(m[1]),s)
 for k,v in [('×','乘以'),('÷','除以'),('＝','等于'),('－','减'),('−','减'),('＋','加'),('「',''),('」',''),('：','，'),('·','，'),('—','，'),('～','到')]:s=s.replace(k,v)
 s=re.sub(r'\s+','',s)
 sy=lazy_pinyin(s,style=Style.TONE3,neutral_tone_with_five=True,tone_sandhi=True,errors=lambda t:list(t))
 ids=[1]
 for i,x in enumerate(sy):
  if x in codes:ps=[x]
  elif re.fullmatch('[a-zv]+[1-5]',x):
   ini=re.match('zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw]',x)
   first=ini[0] if ini else 'Ø';last=x[(len(first) if ini else 0):-1]
   tone=x[-1]
   if x=='yi1' and i+1<len(sy) and (not i or sy[i-1]!='di4') and sy[i+1][-1] in '1234':tone='2' if sy[i+1][-1]=='4' else '4'
   if x=='bu4' and i+1<len(sy) and sy[i+1].endswith('4'):tone='2'
   ps=[first,last,tone]
  elif x in '（）()、,':ps=['，']
  else:raise ValueError((s,x))
  ids.extend(codes[p][0] for p in ps);ids.append(0)
 return ids+[2]
def speak(text):
 global session
 if session is None:
  opt=ort.SessionOptions();opt.intra_op_num_threads=1;opt.inter_op_num_threads=1
  session=ort.InferenceSession(model,sess_options=opt,providers=['CPUExecutionProvider'])
 ids=phonemes(text)
 arr=session.run(None,{'input':np.array([ids],np.int64),'input_lengths':np.array([len(ids)],np.int64),'scales':np.array([.42,1.09,.24],np.float32)})[0].flatten()
 peak=max(.02,np.max(abs(arr)))
 return (arr*(29000/peak)).astype('<i2')
def chunks(s):
 s=s.strip()
 while len(s)>36:
  stops=[(abs(i-24)-4*(s[i-1] in '。？'),i) for i in range(10,36) if s[i-1] in '，。、；？：！']
  k=min(stops)[1] if stops else 31
  while k<len(s) and s[k] in '，。！？”」0123456789%':k+=1
  yield s[:k];s=s[k:]
 if s:yield s
def scenes(n):
 l=bank['basicsLessons'][n-1];w=bank['basicsWords'][n-1]
 if n<=12:
  for j in range(4,7):
   for p in chunks(l[j][1]):yield j-4,l[j][0],p
 else:
  for t in [0,2]:
   yield 0,w[t],w[t]+'，'+w[t+1]+'。'
  for p in l[5][1].split('\n\n'):yield 1,'放進情境裡',p
 for p in chunks(l[9][0]):yield 2,'換你想一想',p
 yield 3,'一起核對',l[9][1+l[9][3]]+'。'
 for p in chunks(l[9][4]):yield 3,'為什麼？',p
if __name__=='__main__' and os.getenv('CHECK_PHONES'):
 for n in range(1,151):
  for t,title,s in scenes(n):
   try:phonemes(s)
   except Exception as e:print(n,s,e)
 sys.exit()
@functools.lru_cache(None)
def font(px,bold=False):
 return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-'+('Bold' if bold else 'Regular')+'.ttc',px,index=3)
def wrap(s,px,width,bd=False):
 f=font(px,bd)
 line='';lines=[]
 for v in re.findall(r'[0-9]+(?:[,.][0-9]+)*[%‰％]?|.',s):
  if line and f.getlength(line+v)>width and v not in '？。，。！：、；」%％':
   lines.append(line);line=''
  line+=v
 return lines+[line] if line else lines
def panel(n,j,N,phase,title,body):
 i=n-1;c=next(k for k,g in enumerate(bank['basicsGroups']) if i in g)
 lesson=bank['basicsLessons'][i]
 ink='#142848'
 accent,highlight=[('#17655e','#6be5c0'),('#234986','#9bbdff'),('#833b2d','#ffbf82'),('#55469e','#cfbaff')][phase]
 image=Image.new('RGB',(540,810),'#101e37');d=ImageDraw.Draw(image)
 def text(x,y,s,px,col='white',bold=False,anchor='lm'):
  d.text((x,y),s,fill=col,font=font(px,bold),anchor=anchor)
 d.rounded_rectangle((29,34,75,80),12,fill=highlight)
 d.line([(37,54),(52,43),(67,54)],fill=ink,width=4)
 d.line([(41,55),(41,68),(63,68),(63,55)],fill=ink,width=3)
 d.line([(52,60),(52,68)],fill=ink,width=4)
 text(87,55,'築學',29,'white',True)
 text(512,55,'基礎課程    '+str(n).zfill(3)+' / 150',21,'#c4d5f1',False,'rm')
 text(29,122,'第 '+str(c+1)+' 章   /   '+bank['basicsChapters'][c],22,highlight,True)
 px=36
 while len(wrap(lesson[1],px,470,True))>2:px-=1
 for r,part in enumerate(wrap(lesson[1],px,470,True)):text(29,(174 if len(wrap(lesson[1],px,470,True))==1 else 158+43*r),part,px,'white',True)
 for k,name in enumerate(['概念','舉例','思考','解答']):
  x=30+121*k
  d.rounded_rectangle((x,277,x+113,282),2,fill=highlight if k<=phase else '#364969')
  text(x+55,253,name,20,highlight if k==phase else '#bac6dc',k==phase,'mm')
 d.rounded_rectangle((24,305,516,731),24,fill='#f6f9fd')
 px=31
 while font(px,True).getlength(title)>429:px-=1
 text(53,359,title,px,accent,True)
 d.line((54,398,483,398),fill='#dae3ec',width=2)
 px=39
 while True:
  parts=wrap(body,px,405)
  if len(parts)*px*1.52<=285 and max(font(px).getlength(x) for x in parts)<=432:break
  px-=1
 assert px>=24,(n,body)
 for r,line in enumerate(parts):
  text(54,551+int((r-(len(parts)-1)/2)*px*1.55),line,px,ink)
 text(31,768,'築學  /  不動產經紀人',19,'#a8bcd9')
 text(508,768,str(j+1).zfill(2)+'    /    '+str(N).zfill(2),20,highlight,True,'rm')
 return image
def film(n):
 import io
 pieces=list(scenes(n));audio=[];frames=[];fps=4
 for j,(phase,title,s) in enumerate(pieces):
  a=speak(s)
  hold=2.0 if phase==2 and pieces[j+1][0]==3 else .34
  length=math.ceil((len(a)/sr+hold+.10)*fps)
  length=max(length,7)
  if len(a)<sr*.15 or len(a)>sr*24:raise ValueError((n,s,len(a)))
  audio.append(np.pad(a,(int(.08*sr),int(length*sr/fps)-len(a)-int(.08*sr))))
  b=io.BytesIO()
  panel(n,j,len(pieces),phase,title,s).save(b,format='PNG',compress_level=1);frames.append((length,b.getvalue()))
 with tempfile.TemporaryDirectory() as tmp:
  wav=Path(tmp)/'n.wav'
  with wave.open(str(wav),'wb') as w:
   w.setnchannels(1);w.setframerate(sr);w.setsampwidth(2);w.writeframes(np.concatenate(audio).tobytes())
  out=target/(str(n).zfill(3)+'.mp4')
  cmd=['ffmpeg','-y','-loglevel','error','-filter_threads','1','-threads','1','-f','image2pipe','-framerate',str(fps),'-vcodec','png','-i','pipe:0','-i',str(wav),'-c:v','libx264','-threads','1','-preset','veryfast','-g','240','-crf','26','-pix_fmt','yuv420p','-c:a','aac','-b:a','36k','-ac','1','-ar','24000','-movflags','+faststart',str(out)]
  p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
  for count,frame in frames:
   for _ in range(count):p.stdin.write(frame)
  p.stdin.close()
  if p.wait():raise RuntimeError(n)
  print(n,sum(k for k,_ in frames)/fps,out.stat().st_size,flush=True)
if __name__=='__main__':
 with concurrent.futures.ProcessPoolExecutor(max_workers=int(os.getenv('JOBS','4'))) as pool:
  list(pool.map(film,[int(a) for a in sys.argv[2:]] or range(1,151)))
