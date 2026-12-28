import pathlib,re,json,collections,math
# Run from this repository; uses only existing, checked-in exam and law data.
import subprocess,os
root_dir=pathlib.Path(__file__).resolve().parents[1]
os.chdir(root_dir)
def load_base(extra):
    names=['data','bank','explanations','legacy']
    if extra:names+=['detailed-notes','proof','coach']
    fields='papers,optionNotes,legacy,proof,passages,calcNotes,units,expandedOptionNotes' if extra else 'optionNotes,legacy'
    js="const fs=require('fs'),vm=require('vm'),c=vm.createContext({});for(const p of "+json.dumps(names)+")vm.runInContext(fs.readFileSync('public/learn/'+p+'.js','utf8'),c);console.log(vm.runInContext('JSON.stringify({"+fields+"})',c));"
    return json.loads(subprocess.check_output(['node','-e',js],text=True))
D=load_base(True);old=load_base(False)
focus=dict(l.rstrip('\n').split('|',1) for l in open('scripts/review/guides.txt') if l.strip())
manual={a[0]:a[1:] for a in (l.rstrip('\n').split('|') for l in open('scripts/review/options.txt') if l.strip())}
assert len(focus)==140 and all(len(a)==4 for a in manual.values())
Q={k+'q'+str(i):q for k,p in D['papers'].items() for i,q in enumerate(p['qs'],1)}
LET='ABCD'
# Use article-specific source references, restricted to the existing law title
# and article identifiers, not an unrestricted similarity search.
articlemap={}
for k,title,entries in [
('1151','民法',{1:'819,820,822',2:'15-2',3:'20,21,22,29',4:'881-1,881-2,881-4,881-15',6:'66',7:'1145',8:'1030-1',9:'426-1,426-2',10:'758,226,259',11:'490,497,505',12:'237,240,264',13:'72',14:'68',15:'1173,1223,1225',16:'154',17:'66',18:'1138,1140,1141',19:'229,254',20:'273',21:'865',22:'169',23:'758',24:'1017,1030-2',25:'928,145,936'}),
('1152','不動產估價技術規則',{1:'2',2:'12',3:'19,25,26,27',4:'19',5:'36,38',6:'43',7:'47',8:'2',9:'55,56',10:'65',13:'100',15:'2',16:'59',17:'43',18:'104',20:'93',21:'25',22:'68,69',23:'33',24:'23',25:'81'}),
('1153','土地徵收條例',{1:'3,3-1,3-2',17:'21',18:'22',19:'26'}),
('1154','不動產經紀業管理條例',{1:'22',2:'24-1,24-2',13:'4',14:'24-1',15:'4,19',16:'24-2',18:'29,32'}),
('1154','公平交易法',{4:'7,8',5:'10,11',6:'14,15',21:'19',25:'14,15'}),
('1154','消費者保護法',{7:'3',8:'17',9:'21',10:'50,51,52',22:'51',23:'43',24:'21'}),
('1154','公寓大廈管理條例',{11:'6',12:'13',17:'8',19:'18',20:'17'}),
('1153','土地法',{11:'20',12:'46-2',13:'102',24:'73-1'}),
('1153','平均地權條例',{9:'60-1',20:'46,47',21:'81-2',22:'79-1',23:'56'}),
('1153','房屋稅條例',{2:'15',15:'8'}),
('1153','契稅條例',{3:'14-1'}),
('1153','土地稅法',{4:'5,5-2,28,28-1',10:'39',16:'5,5-2,28'}),
('1153','都市計畫法',{6:'50-1'}),
('1153','區域計畫法',{7:'22'}),
('1153','所得稅法',{14:'14-4',25:'14-4'}),
]:
 for i,arts in entries.items():articlemap[k+'q'+str(i)]=(title,arts.split(','))
# Key concepts; only attach if option actually names the term, or the original
# explanation explicitly discusses it (no guessed facts for a scanned option).
concepts={
'外部性原則':'不動產價值受標的外部環境影響，例如公園改善或鄰近污染；重點是外部條件帶來的價值變化。',
'內部性原則':'著重不動產內部的構成或使用條件，並非周邊區域環境施加的外部影響。',
'貢獻原則':'單一要素的價值取決於它對整體增加或減少的價值，而非該要素自身的投入成本。',
'適合原則':'標的用途與所在區域的環境、土地使用及需求相配合時，價值較能充分實現。',
'均衡原則':'不同生產要素須適當搭配，投入比例達合理均衡時才能有效提升整體價值。',
'收益分配原則':'整體收益依土地、建物、勞力、資本等生產要素的貢獻分配。',
'預期原則':'不動產價格反映對未來可獲利益的預期，未來收益及時間價值是判斷重點。',
'供需原則':'市場中供給及需求的相互作用影響交易價格；並非比較單一標的內部設施的配置。',
'競爭原則':'同類商品與生產者競爭會影響價格及收益，須與單一標的價值貢獻區別。',
'替代原則':'理性買方會比較效用相近的替代標的，通常不願付出超過可替代物的價格。',
'正常價格':'具有市場性的標的，在市場參與者合理、資訊充分且無特殊交易條件下形成的通常交易價格。',
'限定價格':'具有市場性的標的，在與其他不動產或權利合併、分割等限定目的下形成的價值。',
'特定價格':'具有市場性的標的，在特定條件下形成的價值，與沒有市場性的特殊價格不同。',
'特殊價格':'不具市場性的不動產所估計的價值，例如缺乏通常交易市場的特殊設施。',
'正常租金':'通常市場條件下新訂租賃所形成的租賃價值；與續訂或合併目的的限定租金不同。',
'限定租金':'基於續訂租約或合併目的形成的租賃價值，不能直接等同一般市場新訂租金。',
'比較法':'從類似交易案例出發，依交易情況、價格日期、區域及個別因素調整推估標的價格。',
'成本法':'從重建或重置等成本推估價值並考量折舊、土地等構成，與直接從租金或成交價推估不同。',
'收益法':'透過預期收益及收益資本化率或折現率換算價值，重點不是單純取得或建造成本。',
'折現現金流量分析法':'把各期預期淨收益、期末價值依相應折現率換算到價格日期，並加總現值。',
'土地開發分析法':'以開發完成預期銷售或收益反推，扣除合理的利潤、利息及開發成本，推估土地價值。',
'直接資本化法':'以合理的年淨收益除以收益資本化率，取得收益價格；不等於把各期現金流逐期折現。',
'土地殘餘法':'從房地共同收益扣除建物應得收益，將土地剩餘收益資本化以估算地價。',
'建物殘餘法':'從房地共同收益扣除土地應得收益，再以建物剩餘收益推估建物價值。',
'市場萃取法':'比較相似交易案例的淨收益與成交價格，利用比值推定資本化率。',
'有效總收入乘數法':'由有效總收入乘數及淨收益率的關係推估資本化率，並非直接以貸款條件計算。',
'債務保障比率法':'收益資本化率＝債務保障比率×貸款常數×貸款資金占價格比率。',
'風險溢酬法':'以基準報酬為起點，反映不動產風險、流動性、管理等因素所需的溢酬。',
'價格日期調整':'比較成交時點與估價基準時點的價格水準，修正時間造成的價格差異。',
'情況調整':'先調整特殊交易情況對案例價格的影響，例如親友交易或法定用途不符。',
'區域因素調整':'處理兩個地區在交通、生活機能及共同環境條件的價格差異。',
'個別因素調整':'處理個別標的的面積、形狀、樓層、臨路、屋況等自身條件差異。',
'重建成本':'以相同或極類似建材、設計、配置及品質重現原建物所需的成本。',
'重置成本':'以現代建材、設計及技術取得相同效用建物所需的成本。',
'淨計法':'逐項計算工料數量及單價，再加總求施工費，屬較精細直接的成本估算。',
'等速折舊':'在可折舊總額及耐用年數固定情形下，每年的折舊金額相同。',
'定率法':'以逐年減少的未折減餘額乘固定比率，初期的折舊金額較大。',
'物理性折舊':'建物材料、構造因磨耗、老化或實際損傷造成的價值減少。',
'功能性折舊':'建物配置或設備效用不能符合現代需求，造成價值減少。',
'經濟性折舊':'因標的外部經濟與環境條件變化而形成價值減損。',
'預告登記':'以登記保全土地權利移轉、消滅或變更等請求權，與實際取得所有權不同。',
'假扣押':'用於保全金錢請求將來強制執行，須依相關法院程序。',
'假處分':'保全非金錢請求或定暫時狀態的法院程序，並非當事人自行申請即取代。',
'最高限額抵押權':'在最高限額內擔保一定範圍內的不特定債權，須與普通抵押權分辨。',
'地上權':'以在他人土地上有建築物或其他工作物為目的而使用其土地的物權。',
'典權':'支付典價後占有他人不動產並為使用收益的物權，並非取得土地所有權。',
'留置權':'占有他人動產且債權與該物有牽連等法定條件時，得依法留置。',
'獨占':'指市場競爭狀態及可排除競爭的壓倒性地位；與共同合意的聯合行為不同。',
'聯合行為':'有競爭關係的事業以合意共同限制價格、數量等事業活動，並須檢查影響市場功能要件。',
'結合行為':'企業間合併、持股、共同經營或控制等結構變動，另須確認申報門檻。',
'要約引誘':'邀請他人提出要約，不因他人單方面表示同意就當然成立契約。',
'代位繼承':'某支系繼承人於繼承開始前死亡或喪失繼承權時，由其直系血親卑親屬依法代位其應繼分。',
'特留分':'法定繼承人的最低遺產保障，依各順位應繼分的法定比例計算。',
'自用住宅用地':'地價稅、土地增值稅優惠各有個別自用要件；先確認稅種，再檢查設籍、使用與面積限制。',
'公告地價':'與地價稅申報地價等持有稅基礎相關，不能與公告土地現值或市場成交價混用。',
'公告土地現值':'土地移轉時法定申報現值的重要基準，與市場成交市價、公告地價各有不同用途。',
}
def norm(s):return re.sub(r'[^\w\u3400-\u9fff]+','',s)
def grams(s):
 t=norm(s);return set(t[i:i+2] for i in range(len(t)-1))
def match(a,b):return len(grams(a)&grams(b))
def sentence(s):return s.strip().rstrip('。；！？')+'。'
def artname(n):return '第'+n.replace('-','條之')+('' if '-' in n else '條')
# index unique authoritative existing text fragments by title and article.
bylaw=collections.defaultdict(list)
for u in D['units']:
 # Paragraphs and numbered subclauses keep exact text; never adapt current legal text into an old key.
 for line in re.split(r'\n+',u['b']):
  line=line.strip()
  if 12<=len(line)<=750:bylaw[u['f']].append((u['n'],line,u['u']))
for code,law,num,b in D['passages']:
 if 12<=len(b)<=750:bylaw[law].append((num,b,'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+num))
for l in bylaw:bylaw[l]=list(dict.fromkeys(bylaw[l]))
def scope(id):
 if id in articlemap:return articlemap[id]
 r=old['legacy'].get(id)
 if not r:return None
 m=re.match(r'^(.+?)第([\d、，,～~\-之條及至\s]+)',r[0])
 if not m:return None
 title=m.group(1); a=m.group(2).replace('條之','-').replace('之','-')
 nums=re.findall(r'\d+(?:-\d+)?',a)
 if len(nums)==2 and ('～' in a or '至' in a or '~' in a) and all(n.isdigit() for n in nums):
  lo,hi=map(int,nums)
  if 0<=hi-lo<=20:nums=[str(i) for i in range(lo,hi+1)]
 return title,nums
refpool=[];refindex={}
def addref(t):
 if t not in refindex:refindex[t]=len(refpool);refpool.append(list(t))
 return refindex[t]
def find_evidence(id,q,reason,opt,i):
 sc=scope(id)
 if not sc:return None
 law,arts=sc
 # Use the law article specified by the existing item's analysis, not a broad keyword match.
 choices=[(n,b,url) for n,b,url in bylaw.get(law,[]) if n in arts]
 if not choices:return None
 ranked=[]
 for n,b,url in choices:
  rr=match(reason,b); oo=match(opt,b)
  if rr<2 and not (rr>=1 and oo>=5) and oo<7:continue
  # Weight the option-specific explanation; reduce common broad text.
  score=4*rr+1.1*oo+min(match(q['z'][0],b),12)*.1-0.012*len(b)
  ranked.append((score,rr,oo,n,b,url))
 if not ranked:return None
 _,rr,oo,n,b,url=max(ranked)
 return addref((law,n,b,url))
def concept_for(opt,z,s):
 # Only exact option terms; avoid applying definitions to unrelated factual or scenario statements.
 o=opt.strip('。 「」')
 for k,v in sorted(concepts.items(),key=lambda a:-len(a[0])):
  if o==k or (len(o)<=12 and o.startswith(k) and (o.endswith('法') or o.endswith('原則'))):return v
  if not opt and k in s:return v
 return ''
def original_reason(id,i):
 # Preserve earlier manual work (no boilerplate comparison or autogenerated quote).
 a=D['optionNotes'][id][i]
 b=old['optionNotes'][id][i]
 if id in manual:return manual[id][i]
 if a!=b and len(a)>=36 and not any(x in a for x in ['判斷重點：','本題應選','判斷關鍵在於對照','易混淆選項','條文對讀（','本題接受的答案為','因此本項符合本題所問','本題要找錯誤或不符合規定的敘述']):
  return a
 return b
def opttext(q,j):
 return q['z'][j+1] if len(q['z'])==5 else ''
def compact_label(q,j,reason):
 o=opttext(q,j).strip()
 if o and len(o)<=32 and norm(o) not in norm(reason):return LET[j]+'「'+o.rstrip('。')+'」'
 return LET[j]+' 選項'
def rich_reason(id,q,i,reason,allr,ev,concept):
 # Preserve substantive long notes. For shorter notes, add the actual
 # condition / concept and a contrast with another option's specific reasoning.
 if id in manual:return sentence(reason)
 s=sentence(reason)
 if concept and norm(concept) not in norm(s):s=concept+s
 a=q['ans']; ok=LET[i] in a
 # Do not reinvent the official key or treat a negatively worded question as truth.
 if a=='#':return s+'本題為官方一律給分；此處是考點說明，不能據此當作唯一正解。'
 # If existing explanation is concise, anchor it in the actual option's terms.
 opt=opttext(q,i)
 if len(reason)<24 and opt and len(opt)<=35 and norm(opt) not in norm(reason) and not concept:
  s='這項「'+opt.strip().rstrip('。')+'」：'+s
 if len(reason)<42:
  if not ok:
   targets=[LET.index(v) for v in a]
   other='；'.join(compact_label(q,j,allr[j])+'的判斷：'+allr[j].strip().rstrip('。') for j in targets)
   s+= '與本題年度答案的差別在於，'+other+'。'
  else:
   others=[j for j in range(4) if LET[j] not in a]
   j=max(others,key=lambda j:(match(reason+opt,allr[j]+opttext(q,j)),len(allr[j])))
   s+='比較容易混淆的是'+compact_label(q,j,allr[j])+'；'+sentence(allr[j])
 return s
def question_focus(id,q,allr):
 if id in focus:return focus[id]
 if id in D['calcNotes']: return D['calcNotes'][id]
 r=old['legacy'].get(id); a=q['ans']
 if a=='#':return '本題考點：'+(r[1] if r else '依題目辨認各項條件')+'。官方一律給分，以下各選項仍供觀念辨析。'
 # Existing key's actual idea, not just repeating the key letter.
 lead=(r[1] if r else q.get('tip','')).strip()
 targets=[LET.index(v) for v in a]
 keynotes='；'.join(allr[j].rstrip('。') for j in targets)
 # A short subject-specific focus from the existing topic and key reasoning.
 if lead and keynotes and norm(keynotes) not in norm(lead):return sentence(lead)+'解題關鍵：'+sentence(keynotes)
 return sentence(lead or keynotes)
reviews={}; stats=collections.Counter()
for id,q in Q.items():
 allr=[original_reason(id,i) for i in range(4)]
 if id in manual:stats['manually_rewritten_options']+=4
 if id in focus:stats['manually_written_question_guides']+=1
 summary=question_focus(id,q,allr)
 result=[]
 for i in range(4):
  opt=opttext(q,i)
  concept=concept_for(opt,q['z'][0],allr[i]) if id[3]=='2' or id[3]=='1' or id[3]=='3' or id[3]=='4' else ''
  ev=find_evidence(id,q,allr[i],opt,i)
  reason=rich_reason(id,q,i,allr[i],allr,ev,concept)
  result.append([reason,ev])
  if ev is not None:stats['options_with_matched_statute']+=1
  if concept:stats['options_with_concept_definition']+=1
  stats['options']+=1
 reviews[id]=[summary,result]
 stats['questions']+=1
assert len(reviews)==1100 and stats['options']==4400
# Files are split by subject to keep the static site manageable.
root=pathlib.Path('public/learn')
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
(root/'review-sources.js').write_text('// 依網站原有法條庫整理；現行法條對讀不等同歷屆答案法源核驗。\nconst reviewLawTexts='+dump(refpool)+';\nconst reviewNotes={};\n')
for s in range(5):
 part={id:r for id,r in reviews.items() if id[3]==str(s)}
 (root/f'review-{s}.js').write_text('// 各選項的獨立說明及相關法條對讀索引。\nObject.assign(reviewNotes,'+dump(part)+');\n')
print(stats,'unique evidence',len(refpool))
print('sizes',[(p.name,p.stat().st_size) for p in sorted(root.glob('review-*.js'))])
