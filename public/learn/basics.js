// Stable lesson IDs are used as progress keys. Each check links back to one reading step.
const basicsChapters=['房屋交易第一步','看懂繼承與特留分','房仲帶看與簽約','分辨房地稅費','從成交價學估價','把觀念寫成答案']
const basicsLessons=[
['deal','簽了約，房子就算我的嗎？','1151q10','民法第 345、758 條',
['先看雙方答應了什麼','小晴看中一間公寓。屋主答應賣這一戶，小晴同意付 1,200 萬元。雙方對買的是什麼、價錢是多少達成合意，買賣契約原則上就成立。這時買方可以要求賣方依約辦理移轉。'],
['再看所有權移轉了沒','所有權就是法律上這間房子歸誰。一般房屋買賣還要有書面的物權移轉約定，並完成所有權移轉登記，俗稱過戶。拿到鑰匙表示能進屋，不能單靠它判斷誰是所有人。'],
['畫一條時間線','週一簽買賣契約，週三付清，週五辦妥移轉登記。若問誰負有交屋義務，看契約；若問買方何時取得所有權，圈週五。'],
['屋主和小晴已談定房子與價格，原則上先成立什麼？','買賣契約','移轉登記',0,'雙方合意會產生依約履行的義務。移轉登記還要向地政機關辦理。'],
['只拿到鑰匙，能確定已過戶嗎？','能','不能',1,'交屋與過戶可以在不同日期，判斷所有權須核對移轉登記。'],
['照上面的時間線，小晴何時取得所有權？','週三付清時','週五登記完成時',1,'房款付清是履行付款義務，本例週五才完成所有權移轉。']],
['share','持分一半，是哪一半？','1151q1','民法第 817 至 820 條',
['一間房也能有兩位主人','兄妹共同買下一間房，各登記二分之一，叫做分別共有。每個人擁有的比例叫應有部分，口語常說持分。分母是整間房子。'],
['位置和比例分開看','持分描述權利比例。哥哥想專用前房、妹妹想專用後房，可以另約定使用方式，稱為分管。光看持分，無法辨認哪間房由誰專用。'],
['先圈出要賣的範圍','哥哥說要賣「自己的持分」，一般可以自行處分自己的應有部分，還要留意優先購買等規定。若想賣「整間房」，民法原則要全體同意，另有土地法特別規定時再查例外。'],
['登記三分之一，描述的是什麼？','固定的一個房間','整體權利的比例',1,'權利比例對應整體房屋，平面圖沒有因此被切成三塊。'],
['只看持分，能知道誰獨用客廳嗎？','不能','能',0,'某個空間由誰專用，要再查使用約定等依據。'],
['共有人只打算賣自己那一份，先辨認哪個範圍？','整間房屋','自己的應有部分',1,'處分自己持分與處分全部共有物適用的規則不同。']],
['heirs','一家人如何分遺產？','1151q18','民法第 1138、1139、1144 條',
['先畫家庭關係','過世留下財產的人叫被繼承人。假設爸爸過世，留下配偶和兩名在世子女，三人都有繼承資格。配偶先單獨列出，孩子屬第一順序。此時爸爸的父母屬後順位，不一起分。'],
['算出應繼分','應繼分是依法律分配時每個人的比例。本例配偶與兩名子女一起平均分，總共三人，所以每人各占三分之一。別把配偶漏掉，也別先給配偶一半。'],
['用金額驗算','假設可分遺產已算好是 900 萬元，沒有遺囑或其他調整。900 ÷ 3＝300 萬元。把三人拿到的金額加回來，應該剛好是 900 萬元。'],
['本例爸爸的父母也一起均分嗎？','一起分','沒有輪到',1,'孩子在第一順序，本例由配偶與孩子共同繼承。'],
['配偶與兩名子女均分，每人應繼分多少？','三分之一','二分之一',0,'把配偶算進去共三人，三份相加才會等於全部。'],
['相同家庭改為 600 萬元可分，每人分多少？','200 萬元','300 萬元',0,'600 ÷ 3＝200。若每人拿 300 萬，合計就超過遺產。']],
['reserve','特留分的「一半」怎麼算？','1131q25','民法第 1144、1223、1224 條',
['遺囑寫給別人怎麼辦？','爸爸想以遺囑把全部財產留給朋友。法律為特定繼承人保留最低保障，稱為特留分。本課只練配偶和子女，假設都能繼承，也沒有其他調整。'],
['先算份額，再乘比例','配偶和子女的特留分各為自己應繼分的二分之一。「自己」是關鍵。若一名子女的應繼分是三分之一，再乘二分之一，特留分就是全部的六分之一。'],
['跟著算一次','本例計算基礎為 900 萬元，配偶與兩名子女共三人。每人應繼額 900 ÷ 3＝300 萬元，每人特留分金額 300 ÷ 2＝150 萬元。這裡只算保障額，是否不足還要看實際取得多少。'],
['哪個名詞是在問最低保障？','特留分','應繼分',0,'應繼分是法定分配比例；特留分用來衡量最低保障。'],
['本例的二分之一要乘上什麼？','整筆遺產','個人應繼額',1,'直接把全部除二會漏掉先分給各繼承人的步驟。'],
['同樣三人，計算基礎改為 600 萬元，每名子女的特留分金額呢？','200 萬元','100 萬元',1,'先算 600 ÷ 3＝200 萬元的應繼額，再乘二分之一得 100 萬元。']],
['ad','屋主說可以賣，就能刊廣告嗎？','1134q15','不動產經紀業管理條例第 21 條',
['認識委託關係','屋主要請仲介找買方，屋主是委託人，接受委託的公司是經紀業。第一個要核對的文件是雙方的委託契約書，它記錄受託的物件與條件。'],
['什麼時候能刊登？','經紀業要先與委託人簽訂委託契約書，才可以刊登廣告及銷售。即使屋主口頭同意，照片也已經拍好，仍要先完成這一步。'],
['刊登前再查一次','屋主說附近未來可能設捷運站，廣告卻寫「出門就是現有捷運站」。兩者意思不同。廣告內容要與事實相符，並註明經紀業名稱。'],
['屋主請公司幫忙賣房，委託人是誰？','仲介公司','屋主',1,'屋主提出委託，公司接受委託。'],
['只有電話同意，仲介該先做什麼？','簽訂委託契約書','先刊登再補簽',0,'刊登前就要完成委託契約書，事後補簽會把順序顛倒。'],
['規劃中的車站，能寫成已通車嗎？','不能','只要屋主同意就能',0,'廣告要符合事實，屋主同意也無法把規劃變成現況。']],
['explain','帶看時，誰要在說明書簽名？','1134q1','不動產經紀業管理條例第 22 至 24 條',
['先把角色換成人名','阿明委託仲介賣房，小晴來買。阿明是委託人，小晴是和委託人交易的相對人。不動產說明書是整理房屋資訊、用來解說的文件，跟委託契約書用途不同。'],
['解說之前','經紀業指派經紀人簽章不動產說明書。提供解說前，還要先由委託人阿明簽章。經紀人員再用這份說明書向小晴解說。看到「解說前」，就先找委託人。'],
['正式簽買賣契約時','經紀人將說明書交付給小晴，並由小晴在上面簽章。這份說明書視為買賣契約的一部分。看到「交付時」，就找相對人。'],
['本例的交易相對人是誰？','阿明','小晴',1,'阿明是委託賣房的屋主，和他交易的是小晴。'],
['解說之前，哪一位當事人應先簽章？','阿明','小晴',0,'要先有委託人簽章，再向相對人解說。'],
['簽買賣契約時，經紀人應將說明書交給誰簽章？','只交回阿明','交給小晴',1,'小晴是相對人；說明書交付後涉及契約內容，不能只留在屋主手上。']],
['hold','住在同一戶，怎麼有兩種稅單？','1143q24','土地稅法、房屋稅條例',
['把房和地分開看','買一戶大樓，通常同時持有建物和一部分基地權利。基地就是房屋坐落的土地。雖然住在同一個地址，稅單可能分開寄來。'],
['持有是什麼意思？','持有就是在一段時間內擁有它。一般住宅的房屋稅看建物，地價稅看土地。兩者都是定期課徵的持有稅，沒有賣房也可能收到。'],
['圈出稅單上的字','小晴今年沒賣房，收到一張寫著「課稅土地面積」的通知。先從土地找地價稅；看到「房屋課稅現值」則找房屋稅。是否符合自住優惠，要再分別核對各稅要件。'],
['基地指什麼？','房屋坐落的土地','室內裝潢',0,'基地指土地，裝潢是室內設施。'],
['沒有出售，還可能收到房屋稅單嗎？','一定不會','可能',1,'持有期間就可能課稅，不需要先成交。'],
['一般住宅持有期間，與土地直接相關的是？','房屋稅','地價稅',1,'地價稅對應土地，房屋稅對應建物。']],
['tax','買進和賣出，先分哪一種稅？','1143q14','契稅條例、土地稅法',
['從交易動作找線索','小晴買一間中古屋。以一般已開徵土地增值稅地區的房地買賣為例，買方取得房屋要注意契稅。計算買賣契稅時，先找核定契價，別把房地成交總價直接拿來乘。'],
['土地移轉看漲價','有償移轉土地，例如一般買賣，原則由原所有權人負擔土地增值稅。它看的是依規定計算的土地漲價總數額，和賣房實際賺多少是兩個問題。'],
['用一筆交易辨認','阿明把房地賣給小晴。問「小晴取得房屋」就先想買賣契稅；問「阿明移轉土地的漲價」就先想土地增值稅。若問持有期間，回上一課那兩種稅。'],
['買方取得房屋，先找哪個稅？','地價稅','契稅',1,'這裡發生房屋買賣，地價稅看的是持有土地。'],
['本例一般買賣，誰原則上是土地增值稅納稅義務人？','原所有權人','買進土地的人',0,'有償移轉先找賣方，贈與等無償移轉要另外判斷。'],
['賣方的土地漲價總數額，是哪種稅的線索？','土地增值稅','房屋稅',0,'圈出土地和漲價，房屋稅課的是持有建物。']],
['compare','隔壁成交 2,000 萬，我家也一樣嗎？','1152q21','不動產估價技術規則・比較法',
['誰和誰比較？','想知道價格的這一戶叫勘估標的，拿來參考的成交案例叫比較標的。比較法就是從相似成交出發，調整差異，估算這一戶的價格。'],
['先統一單位','假設兩戶都不含車位且面積口徑相同。隔壁成交 2,000 萬元、40 坪，每坪是 2,000 ÷ 40＝50 萬元。另一戶 30 坪，每坪同價時，總價只有 1,500 萬元。'],
['把條件調到同一邊','若成交案例有更好的景觀，其餘條件相同，要用它估景觀較差的房子，就要把案例價格往下調。這裡只練方向，正式估價還須比較多筆案例與交易日期等條件。'],
['要估小晴家，隔壁成交戶叫什麼？','比較標的','勘估標的',0,'隔壁提供比較資料，小晴家才是待估的房子。'],
['同樣口徑，1,800 萬元買 30 坪，每坪多少？','54 萬元','60 萬元',1,'用總價除以坪數，1,800 ÷ 30＝60 萬元。'],
['成交案例景觀較佳，調成待估戶的條件時怎麼調？','往下調','往上調',0,'案例原有額外優勢，應扣掉優勢帶來的價差。']],
['income','一間收租房值多少？','1142q6','不動產估價技術規則・直接資本化法',
['先把月租變成年收入','每月租金 3 萬元，全年都租得出去，一年租金收入就是 3 × 12＝36 萬元。還要扣掉維持出租需要的費用。假設全年費用 6 萬元，年淨收益為 30 萬元。'],
['把百分比換成小數','收益資本化率是用來把一年淨收益換算成價格的比率。3% 表示每 100 元對應 3 元，輸入計算機時用 0.03。直接資本化法用年客觀淨收益除以這個比率。'],
['算完再乘回去','假設 30 萬元可代表穩定的年客觀淨收益，適當比率為 3%。30 ÷ 0.03＝1,000 萬元。驗算 1,000 × 0.03＝30 萬元。若比率提高到 5%，相同收益推得的價格降低到 600 萬元。'],
['年租金 48 萬，營運費用 8 萬，無其他調整，淨收益多少？','48 萬','40 萬',1,'總租金還沒扣費用，48 − 8＝40 萬元。'],
['4% 輸入計算機要用哪個小數？','0.04','0.4',0,'百分比要除以 100，0.4 代表 40%。'],
['年客觀淨收益 40 萬元，比率 4%，價格多少？','1,000 萬元','160 萬元',0,'40 ÷ 0.04＝1,000。把 1,000 乘回 4% 會得到 40。']],
['outline','申論題怎麼寫第一句？','1151q10','申論練習・民法第 758 條',
['把問句縮成爭點','題目說：「阿明賣房給小晴，已收全款、已交鑰匙，尚未移轉登記。小晴已取得所有權嗎？」爭點就是需要判斷的問題。第一句可寫「本題要判斷，付款和交屋能否取代移轉登記。」'],
['把規則接到事實','規則寫「依民法第 758 條，買賣移轉不動產所有權須完成登記才生效。」接著寫「本件雖已付清並交屋，但尚未辦妥移轉登記。」這句叫涵攝，就是把題目的事實放進規則檢查。'],
['結尾直接回答','寫下「因此，小晴尚未因本件買賣取得房屋所有權。」回頭檢查有沒有答到誰、哪項權利、是否取得。若題目另問契約是否成立，再另起一段處理。'],
['題目問房屋所有權，先抓哪個問題？','有沒有完成移轉登記','房價是否合理',0,'房價合理性屬估價問題，與本題的權利移轉要件不同。'],
['哪一句有套用本案事實？','不動產交易很重要','本件已付款，但仍未辦妥過戶',1,'後一句把題目給的條件接上規則，前一句只有一般感想。'],
['哪個結尾有正面回答？','大家應重視登記','小晴尚未取得房屋所有權',1,'題目問小晴有沒有取得所有權，結尾要清楚表態。']],
['write','作文怎麼寫出改變？','1120w1','國文練習・敘事與反思',
['先抓題目要的動作','假設題目要你寫一次面對弱點的經驗。先圈「一次」和「面對」。只列出自己有三個缺點，還沒說出哪一次你做了什麼。'],
['用場景呈現轉折','先寫「輪到我報告時，我把麥克風推給同事。」再寫「那晚我對著手機錄了七次，才把開場白說完。」讀者能從動作看出逃避與練習的差別。'],
['讓結尾回應開頭','試寫「下一次輪到我，手還在抖，但我把麥克風拿回來了。」前後用同一件物品，動作卻改變。再補一句體會，點出自己如何帶著緊張行動。'],
['題目要求一次經驗，哪個方向比較切題？','列出五種常見弱點','選定一次上台經驗',1,'一次具體事件能交代前後變化，列表容易偏離經驗敘寫。'],
['哪一句更能讓人看見練習？','我很努力','我把開場白重錄七次',1,'次數和動作讓讀者知道你如何努力。'],
['如何呼應開頭的「推開麥克風」？','寫自己把麥克風拿回來','改談同事的旅遊計畫',0,'讓同一物件再出現，前後行動的差異就能呈現改變。']]
]
// Two vocabulary cards per lesson make a separate, optional chapter review.
const basicsWords=[
 ['買賣契約','約定一方移轉財產權，另一方支付價金','過戶','辦妥所有權移轉登記的俗稱'],
 ['持分','共有人對整體擁有的權利比例','分管','共有人約定各自使用管理的方式'],
 ['被繼承人','過世而留下遺產的人','應繼分','依法律分配遺產時個人應得的比例'],
 ['特留分','法律為特定繼承人保留的最低保障份額','遺囑','依法律方式預先安排身後事項的意思表示'],
 ['委託人','本例中請仲介代為出售房屋的屋主','經紀業','經營仲介或代銷業務的公司或商號'],
 ['交易相對人','本例中向委託賣屋的屋主購屋的買方','不動產說明書','解說物件資訊且視為買賣契約一部分的法定文件'],
 ['房屋稅','持有建物可能定期負擔的稅','地價稅','持有一般住宅基地可能定期負擔的稅'],
 ['契稅','一般買賣取得建物時買方須注意的取得稅','土地增值稅','土地移轉時依土地漲價總數額等計徵的稅'],
 ['勘估標的','正在估算價格的那一戶','比較標的','拿來參考並調整的成交案例'],
 ['淨收益','有效總收入減去相關必要費用後的餘額','資本化率','直接資本化法中用年客觀淨收益除以它來推算價格的比率'],
 ['爭點','題目中最需要判斷的問題','涵攝','將個案事實放入規則逐一比對要件'],
 ['場景','故事裡有具體動作和細節的畫面','轉折','讓前後態度或行動發生改變的關鍵']
]
const basicsAims=[
 '拿到鑰匙、辦完過戶、持有一半房屋，各代表什麼？先認清自己取得的權利。',
 '先畫家庭關係，再算每人份額。最後用同一筆遺產試算特留分。',
 '從屋主委售跟到買方簽約，弄清楚誰委託、誰解說、誰簽名。',
 '分清楚稅單是在課房屋或土地，再看是持有還是移轉。',
 '跟著一間公寓的成交與出租資料，學會算單價和淨收益。',
 '先把題目改寫成一句問題，再用事實、規則或故事回答。',
 '房子能登記在小孩名下嗎？先問他能不能擁有，再問能不能自己簽約。這兩個答案可能不同。',
 '跟著買方從出價到簽約。每次有人改價或代簽，就停下來問：雙方是否已同意相同條件？誰有權答應？',
 '先把契約拆成「誰向誰要求做什麼」。遇到欠款、裝修和租約爭議，先找應負責的人，再看期限。',
 '鄰居、房東、房客和地主往往用到同一塊空間。把每個人可以怎麼使用、哪些事需先同意分開寫。',
 '銀行和兩名買方都對一棟房子主張權利時，從登記原因、權利範圍與先後順序開始查。',
 '家庭財產先分清誰的，再看哪一筆進入遺產。用一張家族圖處理先亡、拋棄和債務問題。',
 '謄本是登記資料的副本。先定位房地、查權利人與負擔，再判斷申請登記遇到缺件時怎麼處理。',
 '看見一塊空地，先問能做什麼、能蓋多少，再查哪些人可以買或同意出售。',
 '先認清公告是在辦重劃、徵收還是催辦繼承。找出起算事件、下一步及補償方式。',
 '拿到稅單先查課稅對象、稅基和稅率。稅基就是拿來乘稅率的金額，和房仲報的總價可能差很多。',
 '把買方與賣方分成兩欄。逐項填入取得房屋、移轉土地、申報所得時要做的事。',
 '從應徵門市工作開始，區分公司許可、個人訓練、國考及格與領證。',
 '想像你接到第一件委售。從委託、議價、屋況調查到收費，判斷每一步應確認的文件和責任。',
 '建案還在施工就先簽約，買方能怎樣保護自己？先整理銷售與簽約的時間線，再辨認申訴管道。',
 '從公共樓梯、泳池時間到樓下漏水，先查空間歸屬，再問誰能決定、誰負擔費用。',
 '住戶和客戶提出異議時，先分清公告、規約、權利和證據，再檢查廣告及同業行為。',
 '先看價格包含什麼、用什麼面積、代表哪一天。這三件事對齊後，再比較兩戶的單價。',
 '把隔壁的成交案例換算成這一戶的條件。先判斷往上或往下調，再檢查差距是否太大。',
 '把一年的收支寫成流水帳，從滿租金額扣到淨收益，再判斷它能支持多少房價與貸款。',
 '今天重蓋要多少錢？先算成本，再扣已消耗的價值。折舊題要分清楚一年和歷年累積。',
 '練習把未來的錢折算到今天，最後從整個建案的銷售金額倒推每坪土地的價格。',
 '讀完題目先圈動詞。分清摘要、評論與反駁，讓每個主張都有理由和證據。',
 '作文用動作寫出轉變，申論用規則說明結論，計算題則用單位和反算做最後檢查。'
]
const basicsGroups=basicsChapters.map((_,i)=>[2*i,2*i+1])
const basicsSubjects=basicsChapters.map(()=>'入門')
const basicsOrder=['入門','民法','土地與稅法','經紀法規','估價','國文']
function basicsCheck(q,a,b,why,swap){
 return swap?[q,b,a,1,why]:[q,a,b,0,why]
}
foundation.forEach(([subject,name,rows],chapter)=>{
 const group=[]
 basicsGroups.push(group);basicsChapters.push(name);basicsSubjects.push(subject)
 rows.forEach(([id,a,da,b,db,x,y,q,correct,wrong,why],j)=>{
  const i=basicsLessons.length, pair=a+'與'+b, ref=atlasMaps.find(m=>m.id===id)
  group.push(i);basicsWords.push([a,da,b,db])
  const defs=a+'：'+da+'。\n\n'+b+'：'+db+'。'
  const example='「'+x+'」對應'+a+'。\n\n換成「'+y+'」，就要看'+b+'。'
  const checks=[
   basicsCheck('「'+x+'」對應哪個概念？',a,b,a+'指'+da+'。這裡的線索是「'+x+'」。'+b+'指'+db+'。',i*17%11<5),
   basicsCheck('「'+y+'」應歸在哪一類？',b,a,b+'指'+db+'。對照「'+x+'」，後者才是'+a+'。',i*7%13<6)
  ]
  if(i*5%9<4)checks.reverse()
  basicsLessons.push(['f'+(chapter+1)+'-'+(j+1),pair,id,subject+' · '+name+' ／ 延伸地圖：'+ref.title,
   ['分清兩個概念',defs],['從例子找線索',example],['試著回答',q+'？'],
   ...checks,basicsCheck(q+'？',correct,wrong,why,i*11%17<8)])
 })
})
const basicsKey=i=>'basics1-'+basicsLessons[i][0]
const basicsStep=i=>Math.min(6,Math.max(0,Number(d.prefs[basicsKey(i)])||0))
const basicsDone=()=>basicsLessons.filter((_,i)=>basicsStep(i)===6).length
const basicsChapter=i=>basicsGroups.findIndex(g=>g.includes(i))
const basicsPassed=c=>basicsGroups[c].every(i=>basicsStep(i)===6)
function basicsNext(){
 const i=basicsLessons.findIndex(a=>a[0]===d.prefs.basicsLast)
 if(i>=0&&basicsStep(i)<6)return i
 if(i>=0){
  const member=basicsGroups[basicsChapter(i)].find(j=>basicsStep(j)<6)
  if(member!==undefined)return member
  const later=basicsLessons.findIndex((_,j)=>j>i&&basicsStep(j)<6)
  if(later>=0)return later
 }
 return basicsLessons.findIndex((_,j)=>basicsStep(j)<6)
}
function basicsButton(text,action,primary=false){
 return '<button class="basic-btn '+(primary?'primary':'')+'" onclick="'+action+'">'+text+'</button>'
}
function basicsHome(){
 const n=basicsDone(),i=basicsNext()
 return '<section class="hero basic-hero">'+art+'<div class="flex"><span class="pill">零基礎課程</span>已完成 '+n+' / '+basicsLessons.length+' 堂</div>'+
 '<h1>'+(i<0?'全部課程都學完了！':basicsLessons[i][1])+'</h1><div class="basic-caption">'+(i<0?'回顧各章，或往下挑戰歷屆試題':'第 '+(basicsChapter(i)+1)+' 章 · '+basicsChapters[basicsChapter(i)]+'<br>先看例子，再做 3 題複習')+'</div>'+
 '<progress max="'+basicsLessons.length+'" value="'+n+'"></progress><div class="basic-actions">'+(i<0?'':basicsButton(basicsStep(i)||n?'繼續上課 →':'從第一課開始 →','basicsOpen('+i+')'))+basicsButton('課程目錄','basicsIndex()')+(i<0?'':basicsButton('▷ 影片','playLecture('+i+')'))+'</div></section>'
}
let basicsFilter='全部',basicsQuery=''
function basicsIndex(reset=false){
 if(reset){basicsQuery='';basicsFilter='全部'}
 header(6)
 out.innerHTML=basicsHome()+'<div class="box basic-index"><b>29 章 · 150 堂 · '+basicsGroups.filter((_,c)=>basicsPassed(c)).length+' 章已完成</b><p>每堂讀三段，答對三題就完成。章末另有名詞複習，可自由重練，兩者都不計入考古題成績。</p><input type="search" aria-label="搜尋課程" placeholder="輸入課名、名詞或案例，例如特留分" oninput="basicsQuery=this.value.trim();basicsList()"><div class="basic-filters"></div></div><div id="basic-list"></div>'+basicsButton('查看原有案例卡與教材目錄','catalog()')+basicsButton('回今日','home()')
 $('.basic-index input').value=basicsQuery;basicsList()
}
function basicsList(){
 $('.basic-filters').innerHTML=['全部',...basicsOrder].map(x=>'<button aria-pressed="'+(x===basicsFilter)+'" class="'+(x===basicsFilter?'active':'')+'" onclick="basicsFilter=\''+x+'\';basicsList()">'+x+'</button>').join('')
 const next=basicsChapter(basicsNext())
 $('#basic-list').innerHTML=basicsGroups.map((group,c)=>{
  const subject=basicsSubjects[c],name=basicsChapters[c]
  if(basicsFilter!=='全部'&&subject!==basicsFilter)return ''
  const ids=group.filter(i=>(name+subject+basicsAims[c]+basicsLessons[i].slice(1).flat().join('')).includes(basicsQuery))
  if(!ids.length)return ''
  const done=group.filter(i=>basicsStep(i)===6).length
  return '<details class="box basic-chapter" '+(basicsQuery||next===c||basicsFilter!=='全部'?'open':'')+'><summary><small>'+subject+'　·　第 '+(c+1)+' 章　'+(basicsPassed(c)?'✓ 已完成':done+' / '+group.length+' 堂')+'</small><b>'+name+'</b></summary><p class="basic-aim">'+basicsAims[c]+'</p>'+
   ids.map(i=>'<div class="lecture-row"><button class="list wide" onclick="basicsOpen('+i+')"><small>第 '+(i+1)+' 堂 · '+(basicsStep(i)===6?'已完成，可重讀':basicsStep(i)>=3?'複習第 '+(basicsStep(i)-2)+' 題':basicsStep(i)?'閱讀中':'尚未開始')+'</small>'+basicsLessons[i][1]+'　›</button>'+filmLink(i,true)+'</div>').join('')+basicsReviewButton(c)+'</details>'
 }).join('')||'<div class="box">沒有符合的課程。'+basicsButton('清除篩選','basicsIndex(true)')+'</div>'
}
function basicsOpen(i){basicsShow(i,basicsStep(i)===6?0:basicsStep(i))}
const basicsDeck=c=>basicsGroups[c].flatMap(i=>[0,2].map(k=>[basicsWords[i][k],basicsWords[i][k+1],i]))
const basicsDrillKey=c=>'basicReview-'+c
function basicsReviewButton(c){
 const n=basicsGroups[c].length*2,k=d.prefs[basicsDrillKey(c)]||0
 return basicsButton((k===n?'✓ 再練一次':k?'接續複習 '+k+' / '+n:'章末名詞複習 · '+n+' 題'),'basicsDrill('+c+','+(k%n)+')')
}
function basicsDrill(c,k,choice=-1){
 header(6)
 const deck=basicsDeck(c),n=deck.length,key=basicsDrillKey(c)
 const top=basicsButton('← 課程目錄','basicsIndex()')+titlebar(basicsChapters[c],'第 '+(c+1)+' 章 · 名詞複習')
 if(k===n){
  d.prefs[key]=n;logDay('basics','terms'+c);save()
  out.innerHTML=top+'<div class="box basic-page"><h2>全章 '+n+' 題都答對了</h2>'+basicsButton('回課程目錄','basicsIndex()',true)+basicsReviewButton(c)+'</div>'
  return
 }
 if(choice<0&&d.prefs[key]!==n){d.prefs[key]=k;save()}
 const j=(k*5+c)%n,[term,def,i]=deck[j],ok=choice===j
 if(choice>=0)rememberCourse(i,3+j%2,ok)
 const options=[j]
 for(let t=1;t<n&&options.length<4;t++){
  const idx=(j+t*7)%n
  if(!options.some(x=>deck[x][0]===deck[idx][0]))options.push(idx)
 }
 const shift=(k*3+c+Math.floor(k/4))%options.length
 options.push(...options.splice(0,shift))
 out.innerHTML=top+'<div class="box basic-page"><small>第 '+(k+1)+' / '+n+' 題</small><h2>'+def+'，指的是什麼？</h2>'+
 options.map(x=>'<button class="basic-btn basic-choice '+(choice===x?'active':'')+'" '+(choice<0?'':'disabled')+' onclick="basicsDrill('+c+','+k+','+x+')">'+deck[x][0]+'</button>').join('')+
 (choice<0?'':'<div class="basic-tip" role="status"><b>'+(ok?'答對了':'再想一次')+'</b><p>'+(ok?term+'：'+def+'。':deck[choice][0]+'指'+deck[choice][1]+'。')+'</p>'+basicsLessons[i][5][1]+'</div>'+basicsButton(ok?k+1===n?'完成複習':'下一題 →':'再試一次','basicsDrill('+c+','+(ok?k+1:k)+')',true))+'</div>'
}
function basicsShow(i,k,answer=-1){
 header(6)
 const lesson=basicsLessons[i],c=basicsChapter(i),done=basicsStep(i)===6,reading=k<3
 if(!done){
  d.prefs.basicsLast=lesson[0]
  d.prefs[basicsKey(i)]=Math.max(basicsStep(i),k)
  if(k===6)logDay('basics',lesson[0])
  save()
 }
 const top='<div class="row bar">'+basicsButton('← 課程目錄','basicsIndex()')+'<small>第 '+(c+1)+' 章 · 第 '+(basicsGroups[c].indexOf(i)+1)+' 堂</small></div>'
 const go=(label,n,primary=false)=>basicsButton(label,'basicsShow('+i+','+n+')',primary)
 if(k===6){
  const next=basicsNext(),passed=basicsPassed(c)
  const more=i===3?'unit(units.findIndex(u=>u.f===\'民法\'&&String(u.n)===\'1223\'))':"atlasOpen('"+lesson[2]+"')"
  out.innerHTML=top+titlebar(next<0?'全部課程完成！':passed?'第 '+(c+1)+' 章完成！':'這一堂完成了！','複習 3 / 3 答對 · 累計 '+basicsDone()+' / '+basicsLessons.length+' 堂')+
   '<div class="box basic-page"><h2>'+lesson[1]+'</h2><p>'+(i<12?lesson[6][1]:lesson[9][4])+'</p>'+
   (next>=0?basicsButton('下一堂 · '+basicsLessons[next][1]+' →','basicsOpen('+next+')',true):basicsButton('回顧所有章節','basicsIndex()',true))+
   (passed?basicsReviewButton(c):'')+courseEvidence(i)+'<h3>想再多學一點？</h3>'+basicsButton(i===3?'看特留分法條與相關考古題':'看延伸地圖與歷屆試題',more)+go('重讀本課',0)+'</div>'
  return
 }
 let body=''
 if(reading){
  const [title,copy]=lesson[k+4]
  body=filmLink(i)+(k===0&&basicsGroups[c][0]===i?'<div class="basic-tip"><b>這章要學什麼？</b><br>'+basicsAims[c]+'</div>':'')+'<small>'+['認識名詞','拆解觀念','跟著做一次'][k]+'　·　閱讀 '+(k+1)+' / 3</small><h2>'+title+'</h2><p>'+copy+'</p>'+
   (i>=12&&k===2?'<details class="worked" open><summary>解題示範</summary><p><b>'+lesson[9][1+lesson[9][3]]+'</b></p><p>'+lesson[9][4]+'</p></details>':'')+
   '<div class="basic-tip"><b>延伸閱讀</b><br>'+lesson[3]+'</div>'+courseEvidence(i)+go(k===2?'讀完了，開始 3 題複習 →':'下一段 · '+lesson[k+5][0]+' →',k+1,true)+(k?go('上一段',k-1):'')
 }else{
  if(answer>=0)rememberCourse(i,k-3,answer===lesson[k+4][3])
  const recap=i<12?lesson[k+1]:k===5?['解題示範',lesson[9][4]]:lesson[5]
  const [q,a,b,right,why]=lesson[k+4],answered=answer!==-1,ok=right===answer
  body='<small>課後複習　'+(k-2)+' / 3</small><h2>'+q+'</h2>'+
   [a,b].map((v,j)=>'<button class="basic-btn basic-choice '+(j===answer?'active':'')+'" '+(answered?'disabled':'')+' onclick="basicsShow('+i+','+k+','+j+')">'+('AB'[j])+'　'+v+'</button>').join('')+
   (answered?'<div class="basic-tip" role="status"><b>'+(ok?'答對了！':'再想一次')+'</b><p>'+why+'</p></div>'+
   (ok?go(k===5?'完成本課 ✓':'下一題 →',k+1,true):'<details open><summary>回看 · '+recap[0]+'</summary><p>'+recap[1]+'</p></details>'+go('再試這一題',k,true)):
   '<details><summary>忘記了？回看這一段</summary><p>'+recap[1]+'</p></details>')
 }
 out.innerHTML=top+'<section class="box basic-page"><b>'+lesson[1]+'</b><progress max="6" value="'+(k+(reading||answer===lesson[k+4][3]?1:0))+'"></progress>'+body+'</section>'
}
