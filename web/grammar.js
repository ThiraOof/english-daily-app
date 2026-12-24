// Short grammar lessons in Thai. Each question: [sentence with ___, [choices], right answer, why in Thai]
const GRAMMAR=[
 {id:'articles',lv:'A1',en:'a / an / the',th:'การใช้ a, an และ the',
  points:[
   ['ใช้ a หน้าคำนามนับได้ชิ้นเดียว ที่ขึ้นต้นด้วยเสียงพยัญชนะ','a book, a university (ออกเสียง "ยู")'],
   ['ใช้ an หน้าคำที่ขึ้นต้นด้วยเสียงสระ','an apple, an hour (h ไม่ออกเสียง)'],
   ['ใช้ the เมื่อทั้งคนพูดและคนฟังรู้ว่าหมายถึงสิ่งไหน','Please close the door.']],
  qs:[
   ['I eat ___ apple every day.',['a','an','the'],'an','apple ขึ้นต้นด้วยเสียงสระ จึงใช้ an'],
   ['She is ___ teacher.',['a','an','the'],'a','บอกอาชีพของคนคนหนึ่ง และ teacher ขึ้นต้นด้วยเสียงพยัญชนะ จึงใช้ a'],
   ['We waited for ___ hour.',['a','an','the'],'an','ตัว h ใน hour ไม่ออกเสียง คำนี้จึงขึ้นต้นด้วยเสียงสระ'],
   ['It is cold. Please close ___ window in this room.',['a','an','the'],'the','ทั้งสองคนรู้ว่าหมายถึงหน้าต่างบานไหน จึงใช้ the']]},
 {id:'present',lv:'A1',en:'Present simple and continuous',th:'ทำเป็นประจำ กับ กำลังทำอยู่',
  points:[
   ['Present simple ใช้กับสิ่งที่ทำเป็นประจำ หรือความจริงทั่วไป','I work in Bangkok.'],
   ['ประธานเป็น he, she, it ให้เติม s ที่กริยา','She works in a bank.'],
   ['Present continuous (am, is, are + กริยาเติม ing) ใช้กับสิ่งที่กำลังทำอยู่ตอนนี้','I am working now.']],
  qs:[
   ['He ___ coffee every morning.',['drink','drinks','is drinking'],'drinks','ทำเป็นประจำทุกเช้า และประธานคือ he จึงเติม s'],
   ['Look! It ___ outside.',['rains','is raining','rain'],'is raining','Look! บอกว่ากำลังเกิดขึ้นตอนนี้ จึงใช้ is + ing'],
   ['I usually ___ the bus to work.',['take','takes','am taking'],'take','usually บอกว่าทำเป็นประจำ และประธานคือ I จึงไม่เติม s'],
   ['Please be quiet. The baby ___ .',['sleeps','is sleeping','sleep'],'is sleeping','เด็กกำลังหลับอยู่ตอนนี้ จึงใช้ is + ing']]},
 {id:'past',lv:'A1',en:'Past simple',th:'เล่าเรื่องที่จบไปแล้ว',
  points:[
   ['เล่าเรื่องที่เกิดขึ้นและจบไปแล้ว ใช้กริยาช่องที่ 2','I watched a movie last night.'],
   ['กริยาปกติเติม -ed','work → worked, play → played'],
   ['กริยาไม่ปกติต้องจำเป็นคำๆ','go → went, eat → ate, see → saw, buy → bought']],
  qs:[
   ['Yesterday I ___ to the market.',['go','went','goed'],'went','go เป็นกริยาไม่ปกติ ช่องที่ 2 คือ went'],
   ['We ___ football last weekend.',['play','played','plays'],'played','last weekend เป็นอดีต และ play เป็นกริยาปกติ จึงเติม -ed'],
   ['She ___ a new phone last month.',['buyed','bought','buys'],'bought','buy เป็นกริยาไม่ปกติ ช่องที่ 2 คือ bought'],
   ['Did you ___ the movie?',['see','saw','seen'],'see','หลัง Did ใช้กริยาช่องที่ 1 เสมอ']]},
 {id:'questions',lv:'A1',en:'Questions with do, does, did',th:'ตั้งคำถามด้วย Do, Does, Did',
  points:[
   ['ใช้ Do กับ I, you, we, they','Do you like coffee?'],
   ['ใช้ Does กับ he, she, it และกริยาไม่เติม s','Does she work here?'],
   ['ถามเรื่องที่ผ่านไปแล้วใช้ Did กับทุกประธาน','Did you eat breakfast?']],
  qs:[
   ['A: ___ you like coffee? B: Yes, I do.',['Do','Does','Did'],'Do','ประธานคือ you และคำตอบคือ I do ซึ่งเป็นเรื่องปัจจุบัน จึงใช้ Do'],
   ['___ he live near here?',['Do','Does','Is'],'Does','ประธานคือ he จึงใช้ Does'],
   ['___ they call you yesterday?',['Do','Does','Did'],'Did','yesterday เป็นอดีต จึงใช้ Did'],
   ['Does she ___ tea?',['like','likes','liked'],'like','หลัง Does ใช้กริยาช่องที่ 1 ไม่เติม s']]},
 {id:'thereis',lv:'A1',en:'There is / There are',th:'บอกว่ามีอะไรอยู่ที่ไหน',
  points:[
   ['There is ใช้กับของชิ้นเดียว หรือคำนามนับไม่ได้','There is a cat on the bed.'],
   ['There are ใช้กับของหลายชิ้น','There are two cats on the bed.'],
   ['ตั้งคำถามโดยย้าย is หรือ are ขึ้นหน้า','Is there a bank near here?']],
  qs:[
   ['___ a park near my house.',['There is','There are','There has'],'There is','a park มีแห่งเดียว จึงใช้ There is และภาษาอังกฤษไม่ใช้ has หรือ have กับ There ในความหมายนี้'],
   ['There ___ many people here today.',['is','are','be'],'are','many people เป็นหลายคน จึงใช้ are'],
   ['___ there any milk in the fridge?',['Is','Are','Do'],'Is','milk เป็นคำนามนับไม่ได้ จึงใช้ Is'],
   ['There ___ three bedrooms in this house.',['is','are','has'],'are','three bedrooms มีหลายห้อง จึงใช้ are']]},
 {id:'prep',lv:'A2',en:'in / on / at (time)',th:'บอกเวลาด้วย in, on, at',
  points:[
   ['at ใช้กับเวลาที่ระบุชัด','at 7 o\'clock, at night'],
   ['on ใช้กับวันและวันที่','on Monday, on 5 May'],
   ['in ใช้กับเดือน ปี และช่วงของวัน','in June, in 2026, in the morning']],
  qs:[
   ['The class starts ___ 9 o\'clock.',['in','on','at'],'at','บอกเวลาที่ชัดเจนใช้ at'],
   ['My birthday is ___ Friday.',['in','on','at'],'on','บอกวันในสัปดาห์ใช้ on'],
   ['I was born ___ 1999.',['in','on','at'],'in','บอกปีใช้ in'],
   ['I drink coffee ___ the morning.',['in','on','at'],'in','ช่วงของวัน เช่น the morning ใช้ in']]},
 {id:'compare',lv:'A2',en:'Comparatives',th:'การเปรียบเทียบ มากกว่า น้อยกว่า',
  points:[
   ['คำสั้นเติม -er แล้วตามด้วย than','tall → taller than'],
   ['คำยาวใช้ more ข้างหน้า','expensive → more expensive than'],
   ['บางคำเปลี่ยนรูปทั้งคำ','good → better, bad → worse']],
  qs:[
   ['Bangkok is ___ than Chiang Mai.',['hot','hotter','more hot'],'hotter','hot เป็นคำสั้น เติม -er (เพิ่ม t อีกตัว)'],
   ['This phone is ___ than that one.',['expensiver','more expensive','expensive'],'more expensive','expensive เป็นคำยาว จึงใช้ more'],
   ['Her English is ___ than mine.',['gooder','better','more good'],'better','good เปลี่ยนรูปเป็น better'],
   ['A car is ___ than a bike.',['faster','more fast','fast'],'faster','fast เป็นคำสั้น จึงเติม -er']]},
 {id:'modals',lv:'A2',en:'can / should',th:'ทำได้ และ ควรทำ',
  points:[
   ['can แปลว่าทำได้ หรือใช้ขออนุญาต','I can swim. Can I sit here?'],
   ['should แปลว่าควร','You should rest.'],
   ['หลัง can และ should ใช้กริยาช่องที่ 1 ไม่เติม s และไม่มี to','She can drive. (ไม่ใช่ She can drives)']],
  qs:[
   ['She can ___ three languages.',['speak','speaks','to speak'],'speak','หลัง can ใช้กริยาช่องที่ 1 ไม่เติม s'],
   ['You look tired. You ___ go to bed early.',['should','can\'t','are'],'should','แนะนำว่าควรทำ จึงใช้ should'],
   ['___ I use your pen, please?',['Can','Am','Do'],'Can','ขออนุญาตใช้ Can'],
   ['He should ___ more water.',['drinks','drink','to drink'],'drink','หลัง should ใช้กริยาช่องที่ 1 ไม่เติม s และไม่มี to']]},
 {id:'countable',lv:'A2',en:'much / many / a lot of',th:'บอกจำนวนมาก',
  points:[
   ['many ใช้กับคำนามที่นับได้ ในรูปพหูพจน์','How many books do you have?'],
   ['much ใช้กับคำนามที่นับไม่ได้ มักใช้ในคำถามและประโยคปฏิเสธ','I don\'t have much time.'],
   ['a lot of ใช้ได้ทั้งคำนามนับได้และนับไม่ได้','She has a lot of friends.']],
  qs:[
   ['How ___ apples do you want?',['much','many','a lot'],'many','apples นับได้และเป็นพหูพจน์ จึงใช้ many'],
   ['I don\'t have ___ time today.',['many','much','a few'],'much','time นับไม่ได้ จึงใช้ much'],
   ['She has ___ friends at work.',['a lot of','much','a lot'],'a lot of','a lot of ใช้กับคำนามนับได้อย่าง friends ได้'],
   ['How ___ is this shirt?',['many','much','lot'],'much','ถามราคาใช้ How much']]},
 {id:'tooenough',lv:'A2',en:'Too and enough',th:'มากเกินไป และ พอ',
  points:[
   ['too + คำคุณศัพท์ แปลว่ามากเกินไป มักมีความหมายในทางไม่ดี','This bag is too heavy.'],
   ['คำคุณศัพท์ + enough แปลว่าพอ (enough อยู่หลังคำคุณศัพท์)','He is tall enough.'],
   ['enough + คำนาม แปลว่ามีพอ (enough อยู่หน้าคำนาม)','We have enough time.']],
  qs:[
   ['I can\'t drink this coffee. It is ___ hot.',['too','enough','very much'],'too','ร้อนมากจนดื่มไม่ได้ จึงใช้ too'],
   ['She is 20, so she is old ___ to drive.',['enough','too','much'],'enough','อายุ 20 ขับรถได้แล้ว แปลว่าอายุพอ และ enough อยู่หลังคำคุณศัพท์ old'],
   ['We don\'t have ___ chairs for everyone.',['enough','too','too much'],'enough','enough อยู่หน้าคำนาม chairs'],
   ['These shoes are ___ small. I need a bigger size.',['too','enough','so much'],'too','เล็กเกินไปจนใส่ไม่ได้ จึงใช้ too']]},
 {id:'future',lv:'B1',en:'will / going to',th:'พูดถึงอนาคต',
  points:[
   ['will ใช้เมื่อตัดสินใจตอนที่พูด หรือคาดเดา','I will help you. It will rain.'],
   ['be going to ใช้กับแผนที่ตัดสินใจไว้แล้ว','I am going to visit my parents this weekend.'],
   ['หลัง will และ going to ใช้กริยาช่องที่ 1','She will call you. (ไม่ใช่ will calls)']],
  qs:[
   ['The phone is ringing. I ___ answer it.',['will','am going to','going'],'will','ตัดสินใจตอนที่ได้ยินเสียงโทรศัพท์ จึงใช้ will'],
   ['We ___ move next month. We bought a new house.',['will','are going to','going to'],'are going to','เป็นแผนที่ตัดสินใจไว้แล้ว จึงใช้ are going to'],
   ['I think it ___ rain tomorrow.',['will','is','does'],'will','คาดเดาอนาคตด้วย I think ใช้ will'],
   ['She is ___ study abroad next year.',['going to','will','go'],'going to','is ... going to ใช้กับแผนที่วางไว้แล้ว']]},
 {id:'perfect',lv:'B1',en:'Present perfect',th:'เคยทำ และเพิ่งทำเสร็จ',
  points:[
   ['ใช้ have หรือ has ตามด้วยกริยาช่องที่ 3','I have finished my work.'],
   ['ใช้บอกประสบการณ์ ว่าเคยหรือไม่เคยทำ','Have you ever eaten durian?'],
   ['ใช้กับ already, yet, ever, never','We haven\'t seen it yet.']],
  qs:[
   ['I ___ to Japan twice.',['have been','was been','am'],'have been','บอกประสบการณ์ใช้ have + กริยาช่องที่ 3 (been)'],
   ['She ___ already finished her homework.',['have','has','is'],'has','ประธานคือ she จึงใช้ has'],
   ['Have you ever ___ sushi?',['eat','ate','eaten'],'eaten','หลัง have ใช้กริยาช่องที่ 3 ของ eat คือ eaten'],
   ['We ___ seen that movie yet.',['haven\'t','didn\'t','don\'t'],'haven\'t','yet ในประโยคปฏิเสธใช้คู่กับ haven\'t + กริยาช่องที่ 3']]},
 {id:'cond',lv:'B1',en:'If ... will',th:'ถ้า... ก็จะ...',
  points:[
   ['ใช้พูดถึงสิ่งที่น่าจะเกิดขึ้นจริงในอนาคต ถ้ามีเงื่อนไขนั้น','If it rains, I will stay home.'],
   ['ส่วนที่มี if ใช้ present simple ไม่ใช้ will','If you study, you will pass. (ไม่ใช่ If you will study)'],
   ['ส่วนผลใช้ will ตามด้วยกริยาช่องที่ 1','If she calls, I will tell you.']],
  qs:[
   ['If it ___ tomorrow, we will stay home.',['rains','will rain','rained'],'rains','ส่วนที่มี if ใช้ present simple และประธานคือ it จึงเติม s'],
   ['If you hurry, you ___ the bus.',['catch','will catch','caught'],'will catch','ส่วนผลใช้ will ตามด้วยกริยาช่องที่ 1'],
   ['If I ___ time, I will call you.',['have','will have','had'],'have','ส่วนที่มี if ใช้ present simple ไม่ใช้ will'],
   ['She will be happy if you ___ her.',['visit','will visit','visits'],'visit','ส่วนที่มี if อยู่ท้ายประโยคก็ยังใช้ present simple และประธานคือ you จึงไม่เติม s']]},
 {id:'usedto',lv:'B1',en:'Used to',th:'เคย... (แต่ตอนนี้ไม่แล้ว)',
  points:[
   ['used to + กริยาช่องที่ 1 ใช้บอกสิ่งที่เคยทำเป็นประจำในอดีต แต่ตอนนี้ไม่ทำแล้ว','I used to play football. (ตอนนี้ไม่เล่นแล้ว)'],
   ['ประโยคปฏิเสธและคำถามใช้ did และ use to (ไม่มี d)','I didn\'t use to like coffee. Did you use to live here?'],
   ['ถ้ายังทำอยู่ตอนนี้ ให้ใช้ present simple แทน','I play football every week.']],
  qs:[
   ['I ___ live in Chiang Mai, but now I live in Bangkok.',['used to','use to','am used to'],'used to','เคยอยู่ในอดีตแต่ตอนนี้ไม่ได้อยู่แล้ว จึงใช้ used to'],
   ['He used to ___ a lot of soda.',['drink','drinks','drinking'],'drink','หลัง used to ใช้กริยาช่องที่ 1'],
   ['Did you ___ play the guitar?',['used to','use to','using to'],'use to','คำถามที่มี Did ใช้ use to ไม่มี d'],
   ['We ___ have a car, but we sold it.',['used to','use to','were'],'used to','เคยมีรถแต่ขายไปแล้ว จึงใช้ used to']]},
 {id:'passive',lv:'B1',en:'Passive voice',th:'ประโยคถูกกระทำ',
  points:[
   ['ใช้เมื่อสนใจสิ่งที่ถูกกระทำ มากกว่าคนที่ทำ','This bridge was built in 1990.'],
   ['รูปคือ is, are, was, were ตามด้วยกริยาช่องที่ 3','English is spoken here. The cars were washed.'],
   ['ถ้าอยากบอกว่าใครทำ ให้ใช้ by','The book was written by a Thai author.']],
  qs:[
   ['English ___ in many countries.',['speaks','is spoken','is speaking'],'is spoken','ภาษาอังกฤษถูกพูด จึงใช้ is + กริยาช่องที่ 3 (spoken)'],
   ['This temple ___ 200 years ago.',['built','was built','is built'],'was built','วัดถูกสร้างในอดีต (200 years ago) จึงใช้ was + built'],
   ['The letters ___ yesterday.',['were sent','was sent','sent'],'were sent','letters เป็นพหูพจน์และเป็นอดีต จึงใช้ were + sent'],
   ['The cake was made ___ my mother.',['by','from','with'],'by','บอกว่าใครเป็นคนทำในประโยคถูกกระทำใช้ by']]},
 {id:'relative',lv:'B1',en:'who, which, that',th:'คำเชื่อมขยายคำนาม',
  points:[
   ['who ใช้ขยายคน','The woman who lives next door is a nurse.'],
   ['which ใช้ขยายสิ่งของหรือสัตว์','I lost the bag which I bought yesterday.'],
   ['that ใช้ได้ทั้งคนและสิ่งของ ในประโยคทั่วไป','This is the phone that I want.']],
  qs:[
   ['I have a friend ___ speaks Japanese.',['who','which','where'],'who','friend เป็นคน จึงใช้ who'],
   ['This is the book ___ I told you about.',['which','who','when'],'which','book เป็นสิ่งของ จึงใช้ which'],
   ['The man ___ called you is my boss.',['that','which','what'],'that','that ขยายคนได้ และ which ใช้กับคนไม่ได้'],
   ['Do you know the restaurant ___ opened last week?',['that','who','where'],'that','restaurant เป็นสถานที่ที่ทำหน้าที่ประธานของ opened จึงใช้ that (หรือ which)']]},
 {id:'gerund',lv:'B1',en:'-ing or to + verb',th:'ตามด้วย -ing หรือ to + กริยา',
  points:[
   ['หลัง enjoy, finish, mind, keep ใช้กริยาเติม -ing','I enjoy swimming. Do you mind waiting?'],
   ['หลัง want, need, decide, plan, hope ใช้ to + กริยาช่องที่ 1','I want to learn English.'],
   ['หลังคำบุพบท เช่น at, about, before ใช้กริยาเติม -ing','She is good at cooking.']],
  qs:[
   ['I enjoy ___ to music.',['listening','to listen','listen'],'listening','หลัง enjoy ใช้กริยาเติม -ing'],
   ['We decided ___ a new car.',['to buy','buying','buy'],'to buy','หลัง decide ใช้ to + กริยา'],
   ['Have you finished ___ the report?',['writing','to write','write'],'writing','หลัง finish ใช้กริยาเติม -ing'],
   ['He is interested in ___ Japanese.',['learning','to learn','learn'],'learning','หลังคำบุพบท in ใช้กริยาเติม -ing']]},
 {id:'might',lv:'B1',en:'might and should have',th:'อาจจะ และ น่าจะทำ (แต่ไม่ได้ทำ)',
  points:[
   ['might + กริยาช่องที่ 1 แปลว่าอาจจะ (ไม่แน่ใจ)','It might rain later.'],
   ['should have + กริยาช่องที่ 3 แปลว่าน่าจะทำ แต่ไม่ได้ทำ (เสียดาย)','I should have studied harder.'],
   ['shouldn\'t have + กริยาช่องที่ 3 แปลว่าไม่น่าทำเลย แต่ทำไปแล้ว','You shouldn\'t have eaten so much.']],
  qs:[
   ['Take an umbrella. It ___ rain this afternoon.',['might','should have','is'],'might','ยังไม่แน่ใจว่าฝนจะตก จึงใช้ might'],
   ['I missed the bus. I ___ left home earlier.',['should have','might','should'],'should have','เสียดายสิ่งที่ไม่ได้ทำในอดีต จึงใช้ should have + กริยาช่องที่ 3'],
   ['She ___ come to the party. She is not sure yet.',['might','should have','must'],'might','ยังไม่แน่ใจ จึงใช้ might'],
   ['My head hurts. I shouldn\'t have ___ so much coffee.',['drunk','drink','drinking'],'drunk','หลัง shouldn\'t have ใช้กริยาช่องที่ 3 ของ drink คือ drunk']]}];
