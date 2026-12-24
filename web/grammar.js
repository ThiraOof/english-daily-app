// Short grammar lessons in Thai. Each question: [sentence with ___, [choices], right answer, why in Thai]
const GRAMMAR=[
 {id:'be',lv:'A1',en:'am / is / are',th:'เป็น อยู่ คือ',
  points:[
   ['am ใช้กับ I','I am tired.'],
   ['is ใช้กับ he, she, it และของชิ้นเดียว','She is a nurse. The soup is hot.'],
   ['are ใช้กับ you, we, they และของหลายชิ้น','They are at home.'],
   ['ทำเป็นปฏิเสธโดยเติม not ข้างหลัง','He is not here. (ย่อเป็น isn\'t)']],
  qs:[
   ['My brother ___ a doctor.',['am','is','are'],'is','my brother คือ he จึงใช้ is'],
   ['We ___ hungry.',['is','are','am'],'are','ประธานคือ we จึงใช้ are'],
   ['I ___ not busy today.',['am','is','are'],'am','ประธานคือ I จึงใช้ am'],
   ['___ your parents at home?',['Is','Are','Do'],'Are','your parents มีสองคน จึงใช้ Are และย้ายมาไว้หน้าประธานเมื่อเป็นคำถาม']]},
 {id:'pron',lv:'A1',en:'I / me / my',th:'ฉัน และของฉัน',
  points:[
   ['คนที่ทำกริยา ใช้ I, you, he, she, we, they','She likes coffee.'],
   ['คนที่ถูกกระทำ (อยู่หลังกริยา) ใช้ me, you, him, her, us, them','I called her.'],
   ['บอกว่าเป็นของใคร ใช้ my, your, his, her, our, their แล้วตามด้วยคำนาม','This is my bag.']],
  qs:[
   ['Can you help ___ with my bag?',['I','me','my'],'me','อยู่หลังกริยา help จึงใช้ me'],
   ['___ works at a bank.',['He','Him','His'],'He','เป็นคนที่ทำกริยา works จึงใช้ He'],
   ['That is ___ house. They live there.',['they','them','their'],'their','บอกว่าเป็นบ้านของพวกเขา จึงใช้ their'],
   ['Ton is my friend. I see ___ every day.',['he','him','his'],'him','อยู่หลังกริยา see จึงใช้ him']]},
 {id:'havehas',lv:'A1',en:"have / has",th:"บอกว่ามีอะไร",
  points:[
   ["I, you, we, they ใช้ have ส่วน he, she, it ใช้ has", "I have a cat. She has a cat."],
   ["ประโยคปฏิเสธใช้ do not have และ does not have (กลับเป็น have)", "He does not have a car."],
   ["have ใช้กับมื้ออาหารและกิจกรรมด้วย", "We have lunch at noon."]],
  qs:[
   ["My sister ___ two children.", ["has", "have", "having"], "has", "My sister คือ she จึงใช้ has"],
   ["They ___ a big garden.", ["have", "has", "is"], "have", "They ใช้ have"],
   ["He does not ___ a phone.", ["have", "has", "had"], "have", "หลัง does not ใช้ have ไม่ใช้ has"],
   ["Do you ___ any questions?", ["have", "has", "are"], "have", "คำถามที่ขึ้นด้วย Do ใช้ have"]]},
 {id:'plural',lv:'A1',en:'Plural nouns',th:'คำนามมากกว่าหนึ่ง',
  points:[
   ['ของมากกว่าหนึ่งชิ้น เติม s','one book → two books'],
   ['คำที่ลงท้ายด้วย s, x, ch, sh เติม es','box → boxes, watch → watches'],
   ['บางคำเปลี่ยนรูป ต้องจำเป็นคำๆ','child → children, person → people, foot → feet']],
  qs:[
   ['I have two ___ at home.',['cat','cats','cates'],'cats','มีสองตัว จึงเติม s'],
   ['There are three ___ on the table.',['box','boxs','boxes'],'boxes','box ลงท้ายด้วย x จึงเติม es'],
   ['The ___ are playing outside.',['childs','children','child'],'children','child เปลี่ยนรูปเป็น children'],
   ['Many ___ live in Bangkok.',['person','people','peoples'],'people','คนหลายคนใช้ people ไม่เติม s']]},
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
 {id:'this',lv:'A1',en:"this / that / these / those",th:"นี่ นั่น เหล่านี้ เหล่านั้น",
  points:[
   ["this ใช้กับของชิ้นเดียวที่อยู่ใกล้ และ these ใช้กับหลายชิ้นที่อยู่ใกล้", "This is my phone. These are my keys."],
   ["that ใช้กับของชิ้นเดียวที่อยู่ไกล และ those ใช้กับหลายชิ้นที่อยู่ไกล", "That is my house. Those are my dogs."]],
  qs:[
   ["___ shoes are new. I am wearing them today.", ["This", "These", "That"], "These", "shoes มีสองข้าง และใส่อยู่ จึงอยู่ใกล้ ใช้ These"],
   ["What is ___ over there?", ["that", "this", "these"], "that", "over there บอกว่าอยู่ไกล และถามถึงของชิ้นเดียว จึงใช้ that"],
   ["___ is my brother. He is standing next to me.", ["This", "These", "Those"], "This", "คนเดียวและอยู่ใกล้ จึงใช้ This"],
   ["Look at ___ birds high in the sky.", ["this", "that", "those"], "those", "นกหลายตัวและอยู่ไกล จึงใช้ those"]]},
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
 {id:'conj',lv:'A1',en:"and / but / so / because",th:"เชื่อมประโยค",
  points:[
   ["and แปลว่าและ ส่วน but แปลว่าแต่", "I like tea and coffee. I like tea, but I do not like milk."],
   ["so แปลว่าดังนั้น ตามด้วยผล", "It was late, so I went home."],
   ["because แปลว่าเพราะ ตามด้วยเหตุผล", "I went home because it was late."]],
  qs:[
   ["I was tired, ___ I went to bed.", ["so", "but", "because"], "so", "การไปนอนเป็นผลของความเหนื่อย จึงใช้ so"],
   ["She likes tea, ___ she doesn't like coffee.", ["but", "so", "because"], "but", "สองส่วนขัดแย้งกัน จึงใช้ but"],
   ["He stayed home ___ he was sick.", ["because", "so", "but"], "because", "การป่วยเป็นเหตุผล จึงใช้ because"],
   ["I bought milk ___ bread.", ["and", "so", "because"], "and", "เชื่อมของสองอย่าง จึงใช้ and"]]},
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
 {id:'whq',lv:'A1',en:'What, who, where, when, why, how',th:'ถามว่าใคร อะไร ที่ไหน เมื่อไหร่',
  points:[
   ['What ถามถึงสิ่งของ และ Who ถามถึงคน','What is this? Who is she?'],
   ['Where ถามสถานที่ และ When ถามเวลา','Where do you live? When is your birthday?'],
   ['Why ถามเหตุผล และ How ถามวิธีหรือความเป็นอยู่','Why are you late? How are you?']],
  qs:[
   ['A: ___ is the toilet? B: It is over there.',['Where','When','Who'],'Where','คำตอบคือสถานที่ จึงถามด้วย Where'],
   ['A: ___ is that man? B: He is my teacher.',['Where','Who','Why'],'Who','คำตอบคือคน จึงถามด้วย Who'],
   ['A: ___ does the movie start? B: At eight.',['When','Where','Who'],'When','คำตอบคือเวลา จึงถามด้วย When'],
   ['A: ___ are you tired? B: Because I worked late.',['Why','What','Where'],'Why','คำตอบขึ้นต้นด้วย Because คือเหตุผล จึงถามด้วย Why']]},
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
 {id:'place',lv:'A1',en:'in / on / under / between',th:'บอกตำแหน่งของสิ่งของ',
  points:[
   ['in แปลว่าข้างใน และ on แปลว่าบนพื้นผิว','The milk is in the fridge. The keys are on the table.'],
   ['under แปลว่าข้างใต้','The cat is under the bed.'],
   ['next to แปลว่าติดกับ และ between แปลว่าระหว่างสองสิ่ง','The bank is next to the school.']],
  qs:[
   ['Your phone is ___ your bag. Open it and look.',['in','on','between'],'in','ต้องเปิดกระเป๋าดู แปลว่าอยู่ข้างใน จึงใช้ in'],
   ['There is a clock ___ the wall.',['in','on','under'],'on','ของที่ติดอยู่บนพื้นผิว เช่น ผนัง ใช้ on'],
   ['The ball is ___ the sofa. Can you move the sofa?',['between','on','under'],'under','ต้องเลื่อนโซฟาก่อน แปลว่าลูกบอลอยู่ข้างใต้'],
   ['My house is ___ the bank and the school.',['between','next to','on'],'between','อยู่ระหว่างสองที่ (... and ...) จึงใช้ between']]},
 {id:'poss',lv:'A1',en:"Tom's car",th:"บอกว่าเป็นของใคร",
  points:[
   ["เติม 's หลังชื่อคนหรือคำนาม เพื่อบอกว่าเป็นเจ้าของ", "This is Tom's car. My sister's room is big."],
   ["ถ้าเจ้าของมีหลายคนและลงท้ายด้วย s อยู่แล้ว เติมแค่ ' ข้างหลัง", "My parents' house is near here."],
   ["เจ้าของมาก่อน สิ่งของตามหลัง กลับกันกับภาษาไทย", "my friend's phone = โทรศัพท์ของเพื่อนฉัน"]],
  qs:[
   ["This is ___ bag.", ["Mai", "Mai's", "Mais"], "Mai's", "กระเป๋าเป็นของไหม จึงเติม 's หลังชื่อ"],
   ["My ___ name is Somsak.", ["father's", "father", "fathers"], "father's", "ชื่อของพ่อ จึงใช้ father's"],
   ["Whose phone is this? It is ___.", ["my brother's phone", "phone my brother", "my brother phone"], "my brother's phone", "เจ้าของมาก่อนและเติม 's แล้วตามด้วยสิ่งของ"],
   ["The ___ toys are on the floor. She has many toys.", ["baby's", "baby", "babies"], "baby's", "ของเล่นของเด็กคนเดียว (she) จึงใช้ baby's"]]},
 {id:'imper',lv:'A1',en:"Open ... / Don't ...",th:"บอกให้ทำ และบอกว่าอย่าทำ",
  points:[
   ["บอกให้ทำ ขึ้นต้นด้วยกริยาช่องที่ 1 ได้เลย ไม่ต้องมีประธาน", "Open the window. Turn left."],
   ["บอกว่าอย่าทำ ใช้ Don't + กริยาช่องที่ 1", "Don't worry. Don't touch that."],
   ["เติม please ให้สุภาพขึ้น", "Please sit down. Wait here, please."]],
  qs:[
   ["___ your name here, please.", ["Write", "Writes", "Writing"], "Write", "ประโยคบอกให้ทำใช้กริยาช่องที่ 1"],
   ["___ late for the meeting. It is important.", ["Don't be", "Not be", "Don't"], "Don't be", "บอกว่าอย่า ใช้ Don't + กริยา ซึ่งในที่นี้คือ be"],
   ["Please ___ quiet. The baby is sleeping.", ["be", "are", "is"], "be", "กริยาช่องที่ 1 ของ is และ are คือ be"],
   ["The floor is wet. ___ run!", ["Don't", "Doesn't", "Not"], "Don't", "ห้ามใครทำอะไรใช้ Don't เสมอ"]]},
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
 {id:'freq',lv:'A2',en:"always, often, never",th:"บอกว่าทำบ่อยแค่ไหน",
  points:[
   ["เรียงจากบ่อยที่สุดไปน้อยที่สุด: always, usually, often, sometimes, never", "I sometimes cook at home."],
   ["วางไว้หน้ากริยาหลัก", "I always drink coffee in the morning."],
   ["ถ้ามี am, is, are ให้วางไว้ข้างหลัง", "She is never late."]],
  qs:[
   ["He ___ late for work.", ["is never", "never is", "never"], "is never", "ประโยคนี้ใช้ is และ never ต้องอยู่หลัง is"],
   ["I ___ breakfast at home.", ["usually eat", "eat usually", "am usually eat"], "usually eat", "usually อยู่หน้ากริยาหลัก eat"],
   ["Sam doesn't like fish. He ___ eats it.", ["never", "always", "often"], "never", "ไม่ชอบปลา จึงไม่เคยกินเลย ใช้ never"],
   ["My friends ___ to the gym on Fridays.", ["often go", "often goes", "are often go"], "often go", "ประธานเป็นหลายคน กริยาจึงไม่เติม s และ often อยู่หน้ากริยา"]]},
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
 {id:'super',lv:'A2',en:'Superlatives',th:'ที่สุด',
  points:[
   ['คำสั้นใช้ the แล้วเติม -est','tall → the tallest'],
   ['คำยาวใช้ the most ข้างหน้า','expensive → the most expensive'],
   ['บางคำเปลี่ยนรูปทั้งคำ','good → the best, bad → the worst']],
  qs:[
   ['This is the ___ building in the city.',['taller','tallest','most tall'],'tallest','tall เป็นคำสั้น จึงเติม -est'],
   ['She is the ___ student in the class.',['better','goodest','best'],'best','good เปลี่ยนรูปเป็น the best'],
   ['It is the ___ hotel in town.',['most expensive','expensivest','more expensive'],'most expensive','expensive เป็นคำยาว จึงใช้ most'],
   ['April is ___ month in Thailand.',['hotter','the hottest','the most hot'],'the hottest','hot เป็นคำสั้น เติม -est (เพิ่ม t อีกตัว) และมี the ข้างหน้า']]},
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
 {id:'haveto',lv:'A2',en:"have to / mustn't",th:"ต้องทำ ไม่ต้องทำ และห้ามทำ",
  points:[
   ["have to แปลว่าต้อง ถ้าประธานเป็น he, she, it ใช้ has to", "I have to work today. She has to work today."],
   ["don't have to แปลว่าไม่จำเป็นต้องทำ", "You don't have to pay. It is free."],
   ["mustn't แปลว่าห้ามทำ", "You mustn't park here."]],
  qs:[
   ["She ___ wear a uniform at work.", ["has to", "have to", "having to"], "has to", "ประธานคือ she จึงใช้ has to"],
   ["It is a holiday. I ___ go to work today.", ["don't have to", "have to", "mustn't"], "don't have to", "วันหยุดไม่จำเป็นต้องไปทำงาน แต่ไม่ได้ห้ามไป"],
   ["You ___ smoke here. It is not allowed.", ["mustn't", "don't have to", "have to"], "mustn't", "not allowed แปลว่าไม่อนุญาต จึงใช้ mustn't (ห้าม)"],
   ["We have to ___ early tomorrow.", ["leave", "leaves", "leaving"], "leave", "หลัง have to ใช้กริยาช่องที่ 1"]]},
 {id:'pastcont',lv:'A2',en:'Past continuous',th:'กำลังทำอยู่ในตอนนั้น',
  points:[
   ['was หรือ were + กริยาเติม -ing ใช้กับสิ่งที่กำลังทำอยู่ ณ เวลาหนึ่งในอดีต','I was sleeping at ten.'],
   ['ใช้คู่กับ past simple เมื่อมีอีกเรื่องแทรกเข้ามา','I was cooking when the phone rang.'],
   ['was ใช้กับ I, he, she, it ส่วน were ใช้กับ you, we, they','They were watching TV.']],
  qs:[
   ['I could not answer. I ___ a shower when you called.',['was taking','am taking','take'],'was taking','ตอนที่โทรมา กำลังอาบน้ำอยู่ จึงใช้ was + -ing'],
   ['They ___ playing football at five yesterday.',['was','were','are'],'were','ประธานคือ they และเป็นอดีต จึงใช้ were'],
   ['She was walking home when it ___ to rain.',['starts','started','starting'],'started','เรื่องที่แทรกเข้ามาใช้ past simple'],
   ['What ___ you doing at nine last night?',['were','was','did'],'were','ประธานคือ you และมี doing จึงใช้ were']]},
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
 {id:'someany',lv:'A2',en:"some / any",th:"บ้าง และ เลย",
  points:[
   ["some ใช้ในประโยคบอกเล่า", "I have some money."],
   ["any ใช้ในประโยคปฏิเสธและคำถาม", "I don't have any money. Do you have any pens?"],
   ["ตอนเสนอหรือขอของ ใช้ some ในคำถามได้", "Would you like some tea?"]],
  qs:[
   ["There isn't ___ milk in the fridge.", ["any", "some", "many"], "any", "isn't เป็นประโยคปฏิเสธ จึงใช้ any"],
   ["I bought ___ apples at the market.", ["some", "any", "much"], "some", "เป็นประโยคบอกเล่า จึงใช้ some"],
   ["Would you like ___ more rice?", ["some", "many", "a"], "some", "เป็นการเสนอให้ จึงใช้ some"],
   ["Do you have ___ questions?", ["any", "much", "a"], "any", "เป็นคำถาม และ questions เป็นพหูพจน์ จึงใช้ any"]]},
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
 {id:'adverb',lv:'A2',en:"quick / quickly",th:"บอกว่าทำอย่างไร",
  points:[
   ["คำที่ขยายคำนามใช้ adjective เช่น quick, careful", "She is a careful driver."],
   ["คำที่ขยายกริยาใช้ adverb ซึ่งมักเติม -ly", "She drives carefully."],
   ["บางคำไม่เติม -ly", "good → well, fast → fast, hard → hard"]],
  qs:[
   ["He speaks English very ___.", ["well", "good", "goodly"], "well", "ขยายกริยา speaks จึงใช้ well ซึ่งเป็นรูปของ good"],
   ["Please drive ___. It is raining.", ["slowly", "slow driver", "slowness"], "slowly", "ขยายกริยา drive จึงเติม -ly"],
   ["She is a ___ singer.", ["beautiful", "beautifully", "beauty"], "beautiful", "ขยายคำนาม singer จึงใช้ beautiful"],
   ["They worked ___ all week.", ["hard", "hardly", "harder than"], "hard", "hard ไม่เติม -ly ส่วน hardly แปลว่าแทบจะไม่"]]},
 {id:'wantto',lv:'A2',en:"want to / would like to",th:"อยากทำ และอยากให้คนอื่นทำ",
  points:[
   ["อยากทำอะไร ใช้ want to + กริยาช่องที่ 1", "I want to learn Japanese."],
   ["would like to แปลว่าอยากเหมือนกัน แต่สุภาพกว่า", "I would like to book a table."],
   ["อยากให้คนอื่นทำ ใส่คนไว้ตรงกลาง", "I want you to help me."]],
  qs:[
   ["I want ___ a doctor.", ["to be", "be", "being"], "to be", "หลัง want ใช้ to + กริยาช่องที่ 1"],
   ["___ you like to join us for dinner tonight?", ["Would", "Do", "Are"], "Would", "like to ในการเชิญหรือเสนอ ใช้ Would you like to"],
   ["My mother wants me ___ home early.", ["to come", "come", "coming"], "to come", "want + คน + to + กริยา"],
   ["We ___ like to order now, please.", ["would", "are", "can"], "would", "would like เป็นวิธีขอที่สุภาพ"]]},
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
 {id:'cond2',lv:'B1',en:'If ... would',th:'ถ้า... (แต่ไม่เป็นจริง)',
  points:[
   ['ใช้พูดถึงสิ่งที่ไม่จริงในตอนนี้ หรือไม่น่าจะเกิดขึ้น','If I had a car, I would drive to work. (ตอนนี้ไม่มีรถ)'],
   ['ส่วนที่มี if ใช้ past simple ส่วนผลใช้ would + กริยาช่องที่ 1','If she knew, she would tell us.'],
   ['กับ be มักใช้ were กับทุกประธาน','If I were you, I would rest.']],
  qs:[
   ['If I ___ rich, I would travel the world.',['were','am','will be'],'were','ตอนนี้ไม่ได้รวยจริง ส่วนที่มี if จึงใช้ were'],
   ['If we had more time, we ___ longer.',['will stay','would stay','stayed'],'would stay','ส่วนผลของเรื่องที่ไม่จริงใช้ would + กริยาช่องที่ 1'],
   ['She would be happier if she ___ less.',['works','worked','will work'],'worked','ส่วนที่มี if ใช้ past simple แม้จะพูดถึงปัจจุบัน'],
   ['What would you do if you ___ your phone?',['lost','lose','will lose'],'lost','มี would ในส่วนผล ส่วนที่มี if จึงใช้ past simple']]},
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
 {id:'reported',lv:'B1',en:"He said (that) ...",th:"เล่าคำพูดของคนอื่น",
  points:[
   ["เวลาเล่าต่อ กริยามักถอยไปเป็นอดีตหนึ่งขั้น", "\"I am tired.\" → He said he was tired."],
   ["will เปลี่ยนเป็น would และ can เปลี่ยนเป็น could", "\"I will help.\" → She said she would help."],
   ["tell ต้องมีคนฟังตามหลัง ส่วน say ไม่ต้อง", "He told me he was busy. He said he was busy."]],
  qs:[
   ["\"I am busy.\" → Mai said she ___ busy.", ["was", "been", "be"], "was", "am ถอยเป็นอดีต คือ was"],
   ["\"I will call you.\" → Ton said he ___ call me.", ["would", "was", "did"], "would", "will เปลี่ยนเป็น would"],
   ["\"I can help.\" → Fah said she ___ help.", ["could", "was", "had"], "could", "can เปลี่ยนเป็น could"],
   ["He ___ me that he was tired.", ["told", "said", "spoke"], "told", "มีคนฟัง (me) ตามหลังทันที จึงใช้ told"]]},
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
   ['My head hurts. I shouldn\'t have ___ so much coffee.',['drunk','drink','drinking'],'drunk','หลัง shouldn\'t have ใช้กริยาช่องที่ 3 ของ drink คือ drunk']]},
 {id:'indirect',lv:'B1',en:"Can you tell me where ...",th:"ถามอย่างสุภาพ",
  points:[
   ["ขึ้นต้นด้วย Can you tell me หรือ Do you know จะสุภาพกว่าถามตรงๆ", "Do you know where the station is?"],
   ["ส่วนหลังเรียงแบบประโยคบอกเล่า ไม่ย้ายกริยามาไว้หน้า", "Where is it? → Can you tell me where it is?"],
   ["ไม่ใช้ do, does, did ในส่วนหลัง", "When does it open? → Do you know when it opens?"]],
  qs:[
   ["Can you tell me where ___?", ["the toilet is", "is the toilet", "the toilet"], "the toilet is", "ส่วนหลังเรียงแบบบอกเล่า ประธานมาก่อนกริยา"],
   ["Do you know what time the shop ___?", ["closes", "does close", "close"], "closes", "ไม่ใช้ does แล้วจึงต้องเติม s ที่กริยา"],
   ["I don't know why ___ angry.", ["he is", "is he", "he"], "he is", "หลัง why ในประโยคบอกเล่า ประธานมาก่อน"],
   ["Could you tell me how much ___?", ["it costs", "does it cost", "costs it"], "it costs", "ไม่ใช้ does ในส่วนหลัง จึงเป็น it costs"]]},
 {id:'although',lv:'B1',en:"although / despite / however",th:"ถึงแม้ และ อย่างไรก็ตาม",
  points:[
   ["although ตามด้วยประโยค (มีประธานและกริยา)", "Although it was late, we kept working."],
   ["despite ตามด้วยคำนามหรือกริยาเติม -ing", "Despite the rain, we went out."],
   ["however ขึ้นต้นประโยคใหม่ และมีเครื่องหมาย , ตามหลัง", "The hotel was old. However, it was clean."]],
  qs:[
   ["___ he was tired, he finished the report.", ["Although", "Despite", "However"], "Although", "ตามด้วยประโยค he was tired จึงใช้ Although"],
   ["___ the traffic, we arrived on time.", ["Despite", "Although", "However"], "Despite", "ตามด้วยคำนาม the traffic จึงใช้ Despite"],
   ["The phone is expensive. ___, it works very well.", ["However", "Although", "Despite"], "However", "ขึ้นประโยคใหม่และมี , ตามหลัง จึงใช้ However"],
   ["Despite ___ hard, he did not pass the test.", ["studying", "he studied", "study"], "studying", "หลัง despite ใช้กริยาเติม -ing"]]},
 {id:'phrasal',lv:'A2',en:"turn it off / turn off the light",th:"กริยาที่มีสองคำ",
  points:[
   ["กริยาบางตัวมาคู่กับคำสั้นๆ แล้วความหมายเปลี่ยน", "turn on, turn off, pick up, put on"],
   ["ถ้าเป็นคำนาม วางตรงกลางหรือข้างหลังก็ได้", "Turn off the light. Turn the light off."],
   ["ถ้าเป็น it, them, him, her ต้องอยู่ตรงกลางเท่านั้น", "Turn it off. (ไม่พูดว่า Turn off it.)"]],
  qs:[
   ["The TV is too loud. Please turn ___.", ["it off", "off it", "it"], "it off", "it ต้องอยู่ตรงกลางระหว่าง turn กับ off"],
   ["It is cold. Put ___ your jacket.", ["on", "up", "off"], "on", "put on แปลว่าสวม"],
   ["The children are at school. I will pick ___ at four.", ["them up", "up them", "them"], "them up", "them ต้องอยู่ตรงกลางระหว่าง pick กับ up"],
   ["Please turn off ___ before you leave.", ["the lights", "it", "them"], "the lights", "อยู่หลัง turn off ได้เฉพาะคำนาม ไม่ใช่ it หรือ them"]]},
 {id:'another',lv:'A2',en:"another / other / others",th:"อีกอันหนึ่ง และ อันอื่นๆ",
  points:[
   ["another ใช้กับของชิ้นเดียว แปลว่าอีกอันหนึ่ง", "Can I have another cup of tea?"],
   ["other ใช้กับของหลายชิ้น", "Do you have other colors?"],
   ["the other คืออันที่เหลือเมื่อมีสองอัน", "One shoe is here. Where is the other one?"]],
  qs:[
   ["This glass is dirty. Can I have ___ one?", ["another", "other", "others"], "another", "ขออีกหนึ่งใบ จึงใช้ another"],
   ["Some people like tea. ___ people like coffee.", ["Other", "Another", "The another"], "Other", "people เป็นพหูพจน์ จึงใช้ Other"],
   ["I have two brothers. One is a doctor and ___ is a teacher.", ["the other", "another", "other"], "the other", "มีสองคน คนที่เหลือใช้ the other"],
   ["Would you like ___ piece of cake?", ["another", "other", "others"], "another", "piece เป็นชิ้นเดียว จึงใช้ another"]]},
 {id:'perfcont',lv:'B1',en:"have been + -ing",th:"ทำมาตั้งแต่ตอนนั้น และยังทำอยู่",
  points:[
   ["have been หรือ has been + กริยาเติม -ing ใช้กับสิ่งที่เริ่มในอดีตและยังทำอยู่", "I have been waiting for an hour."],
   ["for บอกว่านานเท่าไหร่ ส่วน since บอกว่าเริ่มเมื่อไหร่", "for two years, since 2024"],
   ["กริยาอย่าง know, like, have (มี) ไม่ใช้รูปนี้ ใช้ have known แทน", "I have known her for ten years."]],
  qs:[
   ["She has been ___ English for two years.", ["studying", "studied", "study"], "studying", "หลัง has been ใช้กริยาเติม -ing"],
   ["We have been waiting ___ nine o'clock.", ["since", "for", "from"], "since", "เก้าโมงคือจุดเริ่ม จึงใช้ since"],
   ["It ___ raining all morning.", ["has been", "have been", "was been"], "has been", "ประธานเป็น It จึงใช้ has been"],
   ["I have ___ him since we were children.", ["known", "been knowing", "know"], "known", "know ไม่ใช้รูป -ing จึงเป็น have known"]]},
 {id:'sosuch',lv:'B1',en:"so ... that / such ... that",th:"มาก...จน...",
  points:[
   ["so + คำคุณศัพท์", "The soup was so hot that I could not eat it."],
   ["such + a หรือ an + คำคุณศัพท์ + คำนาม", "It was such a good movie that I watched it twice."],
   ["so many ใช้กับของที่นับได้ so much ใช้กับของที่นับไม่ได้", "There were so many people that we left."]],
  qs:[
   ["The bag was ___ heavy that I could not lift it.", ["so", "such", "such a"], "so", "heavy เป็นคำคุณศัพท์อย่างเดียว จึงใช้ so"],
   ["It was ___ cold day that we stayed home.", ["such a", "so", "such"], "such a", "มีคำนาม day จึงใช้ such a"],
   ["She has ___ much work that she cannot rest.", ["so", "such", "very"], "so", "ใช้ so much กับ work ที่นับไม่ได้"],
   ["They are ___ kind people.", ["such", "so", "such a"], "such", "people เป็นพหูพจน์ จึงใช้ such โดยไม่มี a"]]},
 {id:'tags',lv:'B1',en:"..., isn't it?",th:"ใช่ไหม ท้ายประโยค",
  points:[
   ["ประโยคบอกเล่า ท้ายประโยคใช้รูปปฏิเสธ", "It is cold today, isn't it?"],
   ["ประโยคปฏิเสธ ท้ายประโยคใช้รูปบอกเล่า", "You are not busy, are you?"],
   ["ถ้าประโยคไม่มี be หรือ can ให้ใช้ do, does, did", "She lives here, doesn't she?"]],
  qs:[
   ["This is your seat, ___?", ["isn't it", "is it", "doesn't it"], "isn't it", "This is เป็นบอกเล่า ท้ายประโยคจึงเป็น isn't it"],
   ["You can swim, ___?", ["can't you", "can you", "don't you"], "can't you", "ประโยคมี can จึงใช้ can't"],
   ["They did not call, ___?", ["did they", "didn't they", "do they"], "did they", "ประโยคเป็นปฏิเสธ ท้ายประโยคจึงเป็น did they"],
   ["He works at a bank, ___?", ["doesn't he", "isn't he", "does he"], "doesn't he", "works ไม่มี be จึงใช้ doesn't"]]},
{"id":"mine","lv":"A1","en":"mine / yours / his","th":"ของฉัน ของคุณ ของเขา แบบไม่มีคำนามตาม","points":[["my, your, her, our, their ต้องมีคำนามตาม","This is my bag."],["mine, yours, hers, ours, theirs ใช้แทนได้เลย ไม่มีคำนามตาม","This bag is mine."],["his ใช้ได้ทั้งสองแบบ","This is his car. The car is his."]],"qs":[["This phone is not ___. Mine is black.",["mine","my","me"],"mine","ไม่มีคำนามตาม จึงใช้ mine"],["Is this ___ umbrella?",["your","yours","you"],"your","มีคำนาม umbrella ตาม จึงใช้ your"],["Our house is small, but ___ is big.",["theirs","their","them"],"theirs","แทน their house ไม่มีคำนามตาม ใช้ theirs"],["A: Whose keys are these? B: They are ___.",["hers","her","she"],"hers","ไม่มีคำนามตาม ใช้ hers"]]},
{"id":"ableto","lv":"A2","en":"could / was able to","th":"ทำได้ในอดีต และ be able to","points":[["could แปลว่าเคยทำได้ เป็นความสามารถทั่วไปในอดีต","I could swim when I was five."],["was able to แปลว่าทำได้สำเร็จในครั้งนั้น","The door was stuck, but I was able to open it."],["หลัง will ใช้ can ไม่ได้ ต้องใช้ be able to","You will be able to speak well soon."]],"qs":[["My grandfather ___ speak four languages when he was young.",["could","can","is able"],"could","ความสามารถทั่วไปในอดีต ใช้ could"],["You will ___ see the sea from your room.",["be able to","can","could"],"be able to","หลัง will ใช้ can ไม่ได้ ต้องใช้ be able to"],["The exam was hard, but she was able ___ it.",["to pass","pass","passing"],"to pass","be able ตามด้วย to + กริยา"],["We ___ find a taxi, so we walked home.",["couldn't","can't","aren't able to"],"couldn't","พูดถึงอดีต และหาไม่ได้ ใช้ couldn't"]]},
{"id":"eding","lv":"A2","en":"bored / boring","th":"รู้สึกเบื่อ กับ น่าเบื่อ","points":[["ลงท้าย -ed บอกความรู้สึกของคน","I am bored."],["ลงท้าย -ing บอกว่าสิ่งนั้นทำให้รู้สึกอย่างไร","This movie is boring."],["ระวัง I am boring แปลว่าฉันเป็นคนน่าเบื่อ","I am interested in history. History is interesting."]],"qs":[["I am ___ in learning to cook.",["interested","interesting","interest"],"interested","บอกความรู้สึกของคน ใช้ interested"],["The news was ___. Nobody expected it.",["surprising","surprised","surprise"],"surprising","ข่าวทำให้คนอื่นแปลกใจ ใช้ surprising"],["The children are ___ about the trip.",["excited","exciting","excite"],"excited","เด็กเป็นคนรู้สึก ใช้ excited"],["It was a long and ___ day.",["tiring","tired","tire"],"tiring","วันทำให้คนเหนื่อย ใช้ tiring"]]},
{"id":"reflex","lv":"A2","en":"myself / yourself","th":"ตัวเอง และทำด้วยตัวเอง","points":[["ใช้เมื่อคนทำกับคนถูกทำเป็นคนเดียวกัน","I cut myself with a knife."],["เอกพจน์ลงท้าย -self พหูพจน์ลงท้าย -selves","Enjoy yourselves, everyone!"],["by myself แปลว่าคนเดียว หรือด้วยตัวเอง","She lives by herself."]],"qs":[["Be careful! Don't hurt ___.",["yourself","you","your"],"yourself","คนทำกับคนเจ็บคือคุณคนเดียวกัน ใช้ yourself"],["He looked at ___ in the mirror.",["himself","hisself","him"],"himself","เขามองตัวเองในกระจก ใช้ himself และไม่มีคำว่า hisself"],["We painted the house ___.",["ourselves","ourself","us"],"ourselves","we เป็นพหูพจน์ ใช้ ourselves"],["She made this cake by ___.",["herself","her","she"],"herself","by herself แปลว่าทำด้วยตัวเอง"]]},
{"id":"both","lv":"A2","en":"both / either / neither","th":"ทั้งคู่ อย่างใดอย่างหนึ่ง และไม่ทั้งคู่","points":[["both แปลว่าทั้งสอง ใช้กับพหูพจน์","Both shirts are nice."],["either แปลว่าอันไหนก็ได้ในสองอัน","Tea or coffee? Either is fine."],["neither แปลว่าไม่ทั้งสองอัน กริยาจึงไม่ต้องมี not","Neither answer is correct."]],"qs":[["I have two sisters. ___ of them are teachers.",["Both","Either","Neither"],"Both","กริยาเป็น are และหมายถึงทั้งสองคน ใช้ both"],["We can meet on Monday ___ Tuesday. Either day is fine.",["or","and","nor"],"or","อย่างใดอย่างหนึ่ง ใช้ or"],["___ of the two phones works. I need a new one.",["Neither","Both","Either"],"Neither","เสียทั้งสองเครื่อง ใช้ neither"],["She speaks ___ Thai and English.",["both","either","neither"],"both","วลีคือ both ... and"]]},
{"id":"makelet","lv":"B1","en":"make / let / help","th":"ทำให้ ปล่อยให้ และช่วยให้","points":[["make + คน + กริยาช่อง 1 แปลว่าทำให้หรือบังคับให้","The movie made me cry."],["let + คน + กริยาช่อง 1 แปลว่ายอมให้","My parents let me stay up late."],["get + คน + to + กริยา แปลว่าทำให้ยอมทำ ส่วน help มี to หรือไม่มีก็ได้","I got him to try it. She helped me carry the bags."]],"qs":[["This song always makes me ___.",["smile","to smile","smiling"],"smile","make + คน + กริยาช่อง 1"],["My boss let me ___ home early.",["go","to go","going"],"go","let + คน + กริยาช่อง 1"],["I finally got my son ___ his room.",["to clean","clean","cleaned"],"to clean","get + คน + to + กริยา"],["Could you help me ___ this table?",["move","moving","moved"],"move","help + คน + กริยาช่อง 1"]]},
{"id":"pastperf","lv":"B1","en":"had + done","th":"เกิดขึ้นก่อนอีกเหตุการณ์ในอดีต","points":[["had + กริยาช่อง 3 ใช้กับเรื่องที่เกิดก่อนอีกเรื่องหนึ่งในอดีต","When we arrived, the movie had started."],["เรื่องที่เกิดทีหลังใช้กริยาช่อง 2","I had eaten before she called."],["มักใช้กับ already, just, never และ before","I had never flown before that trip."]],"qs":[["When I got to the station, the train ___.",["had left","has left","leaves"],"had left","รถไฟออกไปก่อนที่ฉันจะถึง ใช้ had + ช่อง 3"],["She was sad because she ___ her ring.",["had lost","has lost","loses"],"had lost","ทำหายก่อน แล้วจึงเสียใจ ใช้ had lost"],["After he had finished his work, he ___ home.",["went","had gone","goes"],"went","เกิดทีหลัง ใช้ช่อง 2"],["I ___ never seen snow before I went to Japan.",["had","have","was"],"had","ก่อนเหตุการณ์ในอดีต ใช้ had"]]},
{"id":"cond3","lv":"B1","en":"If ... had, would have","th":"ถ้าตอนนั้นทำอีกแบบ","points":[["ใช้พูดถึงอดีตที่แก้ไม่ได้แล้ว","If I had known, I would have told you."],["หลัง if ใช้ had + ช่อง 3 ส่วนผลลัพธ์ใช้ would have + ช่อง 3","If we had left earlier, we would have caught the bus."],["could have แปลว่าอาจจะทำได้","If you had asked, I could have helped."]],"qs":[["If she had studied, she would ___ passed.",["have","has","had"],"have","would have + ช่อง 3"],["If I ___ your message, I would have called you.",["had seen","have seen","would see"],"had seen","หลัง if ใช้ had + ช่อง 3"],["We would have ___ if the food had been better.",["stayed","stay","staying"],"stayed","would have ตามด้วยช่อง 3"],["If it hadn't rained, we ___ have gone to the beach.",["would","will","did"],"would","ผลลัพธ์ที่ไม่ได้เกิดขึ้น ใช้ would have"]]}];
