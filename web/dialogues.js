// Short conversations. Each line: [speaker A or B, English, Thai]. Learners practise B's lines.
const DIALOGUES=[
 {id:'cafe',lv:'A1',en:'At a café',th:'สั่งเครื่องดื่มที่ร้านกาแฟ',lines:[
  ['A','Hi, what can I get for you?','สวัสดีค่ะ รับอะไรดีคะ'],
  ['B','Can I have an iced latte, please?','ขอลาเต้เย็นแก้วหนึ่งครับ'],
  ['A','Sure. What size would you like?','ได้ค่ะ เอาขนาดไหนคะ'],
  ['B','A large one, please.','ขอแก้วใหญ่ครับ'],
  ['A','That is ninety baht.','ทั้งหมดเก้าสิบบาทค่ะ'],
  ['B','Here you are. Thank you.','นี่ครับ ขอบคุณครับ']]},
 {id:'directions',lv:'A1',en:'Asking for directions',th:'ถามทาง',lines:[
  ['A','Hello. Are you lost?','สวัสดีค่ะ หลงทางหรือเปล่าคะ'],
  ['B','Yes. How do I get to the train station?','ใช่ครับ ไปสถานีรถไฟยังไงครับ'],
  ['A','Go straight and turn left at the traffic lights.','ตรงไปแล้วเลี้ยวซ้ายที่ไฟแดงค่ะ'],
  ['B','Is it far from here?','ไกลจากที่นี่ไหมครับ'],
  ['A','No, it is about five minutes on foot.','ไม่ไกลค่ะ เดินประมาณห้านาที'],
  ['B','Great, thank you very much.','ดีเลย ขอบคุณมากครับ']]},
 {id:'restaurant',lv:'A1',en:'At a restaurant',th:'ที่ร้านอาหาร',lines:[
  ['A','Good evening. A table for two?','สวัสดีตอนเย็นค่ะ สองที่ใช่ไหมคะ'],
  ['B','Yes, please. Can we sit by the window?','ใช่ครับ ขอนั่งริมหน้าต่างได้ไหมครับ'],
  ['A','Of course. Here is the menu.','ได้เลยค่ะ นี่เมนูค่ะ'],
  ['B','Thank you. Is this dish spicy?','ขอบคุณครับ จานนี้เผ็ดไหมครับ'],
  ['A','Yes, a little. We can make it mild.','เผ็ดนิดหน่อยค่ะ ทำแบบไม่เผ็ดให้ได้ค่ะ'],
  ['B','Great. We will have two of those, please.','ดีครับ ขอจานนี้สองที่ครับ']]},
 {id:'hotel',lv:'A2',en:'Checking in at a hotel',th:'เช็กอินโรงแรม',lines:[
  ['A','Good evening. How can I help you?','สวัสดีตอนเย็นค่ะ มีอะไรให้ช่วยไหมคะ'],
  ['B','Hi, I have a reservation. My name is Ken.','สวัสดีครับ ผมจองห้องไว้ ชื่อเคนครับ'],
  ['A','Let me check. Can I see your passport, please?','ขอตรวจสอบสักครู่นะคะ ขอดูหนังสือเดินทางด้วยค่ะ'],
  ['B','Sure, here it is.','ได้ครับ นี่ครับ'],
  ['A','Thank you. Your room is on the fifth floor.','ขอบคุณค่ะ ห้องของคุณอยู่ชั้นห้าค่ะ'],
  ['B','What time is breakfast?','อาหารเช้ากี่โมงครับ'],
  ['A','From six to ten in the morning.','ตั้งแต่หกโมงถึงสิบโมงเช้าค่ะ']]},
 {id:'doctor',lv:'A2',en:'At the doctor',th:'ไปหาหมอ',lines:[
  ['A','What seems to be the problem?','เป็นอะไรมาคะ'],
  ['B','I have a fever and a bad cough.','ผมมีไข้และไอหนักครับ'],
  ['A','How long have you felt like this?','เป็นแบบนี้มานานแค่ไหนแล้วคะ'],
  ['B','Since yesterday morning.','ตั้งแต่เมื่อวานตอนเช้าครับ'],
  ['A','You should rest and drink a lot of water.','คุณควรพักผ่อนและดื่มน้ำเยอะๆ นะคะ'],
  ['B','Okay. Thank you, doctor.','ครับ ขอบคุณครับคุณหมอ']]},
 {id:'return',lv:'A2',en:'Returning an item',th:'ขอคืนสินค้า',lines:[
  ['A','Hi, how can I help you today?','สวัสดีค่ะ วันนี้มีอะไรให้ช่วยคะ'],
  ['B','I bought this shirt yesterday, but it is too small.','ผมซื้อเสื้อตัวนี้เมื่อวาน แต่มันเล็กเกินไปครับ'],
  ['A','I see. Do you have the receipt?','เข้าใจแล้วค่ะ มีใบเสร็จไหมคะ'],
  ['B','Yes, here it is.','มีครับ นี่ครับ'],
  ['A','Would you like a bigger size or a refund?','ต้องการเปลี่ยนไซซ์ใหญ่ขึ้นหรือขอคืนเงินคะ'],
  ['B','A bigger size, please.','ขอเปลี่ยนเป็นไซซ์ใหญ่ขึ้นครับ']]},
 {id:'interview',lv:'B1',en:'Job interview',th:'สัมภาษณ์งาน',lines:[
  ['A','Can you tell me a little about yourself?','ช่วยเล่าเกี่ยวกับตัวคุณสั้นๆ ได้ไหมคะ'],
  ['B','Sure. I have worked in sales for three years.','ได้ครับ ผมทำงานด้านการขายมาสามปีแล้วครับ'],
  ['A','Why do you want this job?','ทำไมคุณถึงอยากได้งานนี้คะ'],
  ['B','I want to improve my skills and grow with your team.','ผมอยากพัฒนาทักษะและเติบโตไปกับทีมของคุณครับ'],
  ['A','What is your biggest strength?','จุดแข็งที่สุดของคุณคืออะไรคะ'],
  ['B','I am good at solving problems for customers.','ผมเก่งเรื่องแก้ปัญหาให้ลูกค้าครับ']]},
 {id:'phone',lv:'B1',en:'A work phone call',th:'โทรศัพท์เรื่องงาน',lines:[
  ['A','Hello, this is Mai from the sales team.','สวัสดีค่ะ ไหมจากทีมขายค่ะ'],
  ['B','Hi Mai, how can I help you?','สวัสดีครับคุณไหม มีอะไรให้ช่วยครับ'],
  ['A','I am calling about the meeting tomorrow.','ไหมโทรมาเรื่องการประชุมพรุ่งนี้ค่ะ'],
  ['B','Yes, is everything okay?','ครับ ทุกอย่างเรียบร้อยดีไหมครับ'],
  ['A','Can we postpone it to Friday?','เราเลื่อนเป็นวันศุกร์ได้ไหมคะ'],
  ['B','No problem. I will send a new invitation.','ได้เลยครับ เดี๋ยวผมส่งนัดใหม่ให้ครับ']]}];
