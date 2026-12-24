/* Grammar at a glance. Each row: [form, when to use it, example, its Thai, the lesson that explains it] */
const SHEETS=[
 {"id":"tenses","th":"กาลที่ใช้บ่อย 8 แบบ","note":"ดูว่าเหตุการณ์เกิดเมื่อไหร่ แล้วเลือกรูปกริยา","rows":[
  ["verb 1 (เติม s เมื่อเป็น he, she, it)", "ทำเป็นประจำ หรือเป็นความจริง", "She works every day.", "เธอทำงานทุกวัน", "present"],
  ["am / is / are + -ing", "กำลังทำอยู่ตอนนี้", "She is working now.", "ตอนนี้เธอกำลังทำงาน", "present"],
  ["verb 2", "จบไปแล้วในอดีต บอกเวลาได้", "She worked yesterday.", "เมื่อวานเธอทำงาน", "past"],
  ["was / were + -ing", "กำลังทำอยู่ตอนที่อีกเรื่องเกิดขึ้น", "She was working when I called.", "ตอนฉันโทรหา เธอกำลังทำงานอยู่", "pastcont"],
  ["have / has + verb 3", "ทำแล้ว หรือเคยทำ ไม่ได้บอกว่าเมื่อไหร่", "She has worked in Japan.", "เธอเคยทำงานที่ญี่ปุ่น", "perfect"],
  ["have / has been + -ing", "ทำต่อเนื่องมาจนถึงตอนนี้", "She has been working since eight.", "เธอทำงานมาตั้งแต่แปดโมง", "perfcont"],
  ["had + verb 3", "เกิดก่อนอีกเรื่องหนึ่งในอดีต", "She had left before I arrived.", "เธอออกไปก่อนฉันมาถึง", "pastperf"],
  ["will + verb 1", "ตัดสินใจตอนนั้น หรือคาดการณ์", "She will work tomorrow.", "พรุ่งนี้เธอจะทำงาน", "future"]]},
 {"id":"be","th":"ตารางประธานกับกริยา","note":"he, she, it ใช้คนละแบบกับคนอื่นเสมอ","rows":[
  ["I", "am / was / have / do", "I am ready.", "ฉันพร้อมแล้ว", "be"],
  ["you, we, they", "are / were / have / do", "They are at home.", "พวกเขาอยู่บ้าน", "be"],
  ["he, she, it", "is / was / has / does", "He has a car.", "เขามีรถ", "havehas"],
  ["ชื่อคนคนเดียว", "เหมือน he หรือ she", "Mali likes tea.", "มะลิชอบชา", "present"],
  ["คนสองคนขึ้นไป", "เหมือน they", "Mali and Ton like tea.", "มะลิกับต้นชอบชา", "present"]]},
 {"id":"pronouns","th":"คำแทนคน","note":"I ทำ, me ถูกทำ, my ตามด้วยของ, mine ไม่ต้องมีของตาม","rows":[
  ["I / me / my / mine", "ฉัน", "This is my bag. It is mine.", "นี่กระเป๋าฉัน มันเป็นของฉัน", "pron"],
  ["you / you / your / yours", "คุณ", "Is this pen yours?", "ปากกานี้ของคุณหรือเปล่า", "mine"],
  ["he / him / his / his", "เขา ผู้ชาย", "I know him. That is his house.", "ฉันรู้จักเขา นั่นบ้านเขา", "pron"],
  ["she / her / her / hers", "เธอ ผู้หญิง", "I called her. The red car is hers.", "ฉันโทรหาเธอ รถคันสีแดงเป็นของเธอ", "pron"],
  ["it / it / its", "มัน สิ่งของหรือสัตว์", "The dog hurt its leg.", "หมาเจ็บขา", "pron"],
  ["we / us / our / ours", "พวกเรา", "Our teacher helped us.", "ครูของเราช่วยเรา", "pron"],
  ["they / them / their / theirs", "พวกเขา", "They love their children.", "พวกเขารักลูกๆ", "pron"]]},
 {"id":"questions","th":"วิธีตั้งคำถาม","note":"เอากริยาช่วยมาไว้หน้าประธาน","rows":[
  ["Do / Does + คน + verb 1", "ถามเรื่องทั่วไป", "Do you like coffee?", "คุณชอบกาแฟไหม", "questions"],
  ["Did + คน + verb 1", "ถามเรื่องที่ผ่านมา", "Did you see her?", "คุณเห็นเธอไหม", "questions"],
  ["Am / Is / Are + คน", "ถามว่าเป็น อยู่ หรือรู้สึก", "Are you tired?", "คุณเหนื่อยไหม", "be"],
  ["Can / Could + คน + verb 1", "ขอร้อง หรือถามว่าทำได้ไหม", "Could you help me?", "ช่วยฉันหน่อยได้ไหม", "modals"],
  ["What / Where / When / Why / How", "วางไว้หน้าสุด ที่เหลือเรียงเหมือนเดิม", "Where do you live?", "คุณอยู่ที่ไหน", "whq"],
  ["Who + verb", "ถามว่าใครเป็นคนทำ ไม่ต้องมี do", "Who called me?", "ใครโทรหาฉัน", "whq"]]},
 {"id":"time","th":"in, on, at กับเวลาและสถานที่","note":"จากกว้างไปแคบ: in กว้างสุด, on แคบลง, at เจาะจงที่สุด","rows":[
  ["in + เดือน ปี ฤดู", "ช่วงเวลายาว", "My birthday is in May.", "วันเกิดฉันเดือนพฤษภาคม", "prep"],
  ["on + วัน วันที่", "วันใดวันหนึ่ง", "See you on Monday.", "เจอกันวันจันทร์", "prep"],
  ["at + เวลา", "เวลาบนนาฬิกา และ at night", "The bus leaves at six.", "รถเมล์ออกหกโมง", "prep"],
  ["in + เมือง ประเทศ ห้อง", "อยู่ข้างใน", "She lives in Chiang Mai.", "เธออยู่เชียงใหม่", "place"],
  ["on + พื้นผิว ถนน ชั้น", "อยู่บนหรือติดกับ", "The keys are on the table.", "กุญแจอยู่บนโต๊ะ", "place"],
  ["at + จุด", "สถานที่ที่เป็นจุดนัด", "I am at the bus stop.", "ฉันอยู่ที่ป้ายรถเมล์", "place"]]},
 {"id":"compare","th":"เปรียบเทียบ","note":"คำสั้นเติม er, est คำยาวใช้ more, most","rows":[
  ["คำสั้น + er + than", "กว่า", "This road is longer than that one.", "ถนนสายนี้ยาวกว่าสายนั้น", "compare"],
  ["more + คำยาว + than", "กว่า", "Trains are more comfortable than buses.", "รถไฟนั่งสบายกว่ารถเมล์", "compare"],
  ["the + คำสั้น + est", "ที่สุด", "He is the tallest in the class.", "เขาสูงที่สุดในห้อง", "super"],
  ["the most + คำยาว", "ที่สุด", "It is the most expensive shop here.", "เป็นร้านที่แพงที่สุดแถวนี้", "super"],
  ["good, better, the best", "ดี ดีกว่า ดีที่สุด", "Your idea is better than mine.", "ความคิดของคุณดีกว่าของฉัน", "compare"],
  ["bad, worse, the worst", "แย่ แย่กว่า แย่ที่สุด", "Today is worse than yesterday.", "วันนี้แย่กว่าเมื่อวาน", "compare"],
  ["as + คำ + as", "เท่ากัน", "She is as tall as her mother.", "เธอสูงเท่าแม่", "compare"]]},
 {"id":"helpers","th":"กริยาช่วย","note":"ตามด้วยกริยาช่องที่ 1 เสมอ ไม่เติม s ไม่ใส่ to","rows":[
  ["can / can't", "ทำได้ หรือทำไม่ได้", "I can swim.", "ฉันว่ายน้ำเป็น", "modals"],
  ["should / shouldn't", "ควร หรือไม่ควร", "You should rest.", "คุณควรพัก", "modals"],
  ["have to / don't have to", "ต้อง หรือไม่จำเป็นต้อง", "You don't have to pay.", "คุณไม่ต้องจ่าย", "haveto"],
  ["must / mustn't", "ต้อง หรือห้าม", "You mustn't smoke here.", "ห้ามสูบบุหรี่ตรงนี้", "haveto"],
  ["might", "อาจจะ", "It might rain.", "ฝนอาจจะตก", "might"],
  ["would like to", "อยาก แบบสุภาพ", "I would like to book a table.", "ฉันอยากจองโต๊ะ", "wantto"],
  ["used to", "เคยทำ แต่ตอนนี้ไม่ทำแล้ว", "I used to live in Phuket.", "ฉันเคยอยู่ภูเก็ต", "usedto"]]},
 {"id":"ifs","th":"ประโยคที่มี if","note":"เรื่องจริงใช้ปัจจุบัน เรื่องสมมติถอยไปใช้อดีต","rows":[
  ["If + verb 1, will + verb 1", "เป็นไปได้จริง", "If it rains, we will stay home.", "ถ้าฝนตก เราจะอยู่บ้าน", "cond"],
  ["If + verb 2, would + verb 1", "สมมติเรื่องตอนนี้", "If I had time, I would travel.", "ถ้าฉันมีเวลา ฉันจะไปเที่ยว", "cond2"],
  ["If + had + verb 3, would have + verb 3", "สมมติเรื่องที่ผ่านไปแล้ว", "If I had known, I would have called.", "ถ้าฉันรู้ ฉันคงโทรไปแล้ว", "cond3"]]}];
