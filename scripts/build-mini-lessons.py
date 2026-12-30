"""Render silent traditional Chinese vertical mini lessons. Requires FFmpeg/libass and Noto Sans CJK TC."""
import subprocess,tempfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'public'/'learn'/'mini'
root.mkdir(exist_ok=True)
lessons=[
 ('土地與稅法','繼承登記的四個時鐘',[
 ('先看繼承開始日','六個月內辦理繼承登記。\n這是繼承登記的申請期限。'),
 ('逾一年仍未登記','查明後，地政機關公告\n繼承人於三個月內申請，\n並以書面通知繼承人。'),
 ('仍未辦理怎麼辦？','逾期得列冊管理十五年。\n屆期仍未申請，依法通知\n繼承人並移請國產署標售。'),
 ('價款另有期限','標售價款存入國庫專戶，\n繼承人依應繼分領取。\n逾十年無人申領，歸國庫。'),
 ('閉眼回想','六個月、逾一年、三個月、\n十五年與十年，\n各自對應哪個階段？')]),
 ('民法','一間房子賣了兩次',[
 ('先看這個案例','屋主先與甲簽約，\n隔天又賣給乙。\n乙先完成移轉登記。'),
 ('第一步　看契約','兩份買賣契約分開檢查。\n單憑時間先後，不能判定\n第二份契約當然無效。'),
 ('第二步　看登記','在物權行為有效的前提下，\n依法律行為取得所有權，\n原則須完成移轉登記。'),
 ('第三步　看救濟','若乙已有效取得所有權，\n甲應檢查可否向屋主\n主張債務不履行的責任。'),
 ('換個條件試試','假設甲已付完價金，\n但尚未辦理登記，\n結論會改變嗎？')]),
 ('經紀法規','說明書的簽章順序',[
 ('看屋到簽約','一份不動產說明書，\n經紀人、委託人與相對人\n各自在哪一步簽章？'),
 ('文件製作','由經紀業指派經紀人簽章。\n不能把這項法定簽章\n交給營業員代替。'),
 ('提供解說前','說明書先經委託人簽章，\n再由經紀人員向交易\n相對人解說。'),
 ('雙方簽約時','經紀人交付說明書，\n由交易相對人簽章。\n說明書視為契約的一部分。'),
 ('現場自我檢查','誰負責文件簽章？\n解說前誰簽？\n簽約時又交給誰？')]),
 ('不動產估價','定額折舊分三步',[
 ('試算一間十年屋','重建成本八百萬元，\n耐用年數五十年，\n殘餘價格率百分之五。'),
 ('先扣殘值','殘值為 800 × 5%＝40 萬。\n可折舊金額為\n800－40＝760 萬元。'),
 ('再算每年折舊','760 ÷ 50＝15.2 萬元。\n十年合計折舊\n15.2 × 10＝152 萬元。'),
 ('最後扣累積折舊','800－152＝648 萬元。\n注意這是建物成本價格，\n尚未加上土地價格。'),
 ('該如何檢查？','屋齡只是起點。還要觀察\n修繕狀況、功能及市場，\n再判斷結果是否合理。')]),
 ('國文作文','用一個場景寫出轉折',[
 ('題目　面對弱點','只寫「我變勇敢了」，\n讀者看不見改變。\n把改變拆成三個畫面。'),
 ('起點　一次逃避','會議桌上的麥克風傳來，\n我把手縮進口袋，\n假裝低頭找筆。'),
 ('轉折　練習的細節','回家後，我反覆錄下\n第一句開場白。第五次，\n我終於聽完自己的聲音。'),
 ('落點　回到原場景','隔週的會議上，\n我還是緊張，卻把手伸出來\n接住了麥克風。'),
 ('現在換你寫','選一個日常物品，\n讓它在開頭與結尾各出現\n一次，寫出行動的不同。')])]
for i,(subject,title,parts) in enumerate(lessons):
 with tempfile.TemporaryDirectory() as tmp:
  ass=Path(tmp)/'lesson.ass'
  data='''[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1080
WrapStyle: 2
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Base,Noto Sans CJK TC,48,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
'''
  for j,(point,body) in enumerate(parts):
   for y,size,col,msg in [(102,33,'E2D69A','築學     /     '+subject),(225,60,'FFFFFF',title),(417,49,'94DBFF',point),(628,46,'FFFFFF',body),(952,32,'E2D69A','  ━  '* (j+1)+'  ┄  '*(4-j))]:
    tag=r'{\an5\pos(360,'+str(y)+r')\fs'+str(size)+r'\c&H'+col+r'&\fad(300,250)}'
    data+=f'Dialogue: 0,0:00:{j*8:02}.00,0:00:{(j+1)*8:02}.00,Base,,0,0,0,,'+tag+msg.replace('\n',r'\N')+'\n'
  ass.write_text(data)
  subprocess.run(['ffmpeg','-loglevel','error','-y','-f','lavfi','-i','color=c=0x182D53:s=720x1080:r=10:d=40','-vf',f'drawbox=x=54:y=316:w=612:h=3:c=0x4B6B92:t=fill,ass={ass}','-c:v','libx264','-threads','3','-preset','veryfast','-crf','26','-pix_fmt','yuv420p','-movflags','+faststart',str(root/f'{i}.mp4')],check=True)
