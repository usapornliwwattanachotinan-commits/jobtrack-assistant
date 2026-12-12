/* ==========================================================
   JobTrack Assistant — i18n (English / Thai)

   How it works
   - Static text: any element with data-i18n="key". English comes from the
     HTML itself (captured on first run); Thai comes from TH below.
   - Attributes: data-i18n-attr="placeholder:key,aria-label:key".
   - Dynamic text (built in JS): I18n.t("key", {vars}) using EN + TH.
   - Changing language fires a "jt:langchange" event on document.
   ========================================================== */
(function () {
  "use strict";

  const STORE_KEY = "jt_lang";

  /* ---------- English strings used by JavaScript ---------- */
  const EN = {
    "status.All": "All",
    "status.Applied": "Applied",
    "status.Screening": "Screening",
    "status.Interview": "Interview",
    "status.Offer": "Offer",
    "status.Rejected": "Rejected",
    "status.Ghosted": "Ghosted",

    "platform.LinkedIn": "LinkedIn",
    "platform.Company site": "Company site",
    "platform.Campus portal": "Campus portal",
    "platform.Indeed": "Indeed",
    "platform.Job fair": "Job fair",

    "nav.openMenu": "Open menu",
    "nav.closeMenu": "Close menu",

    "kpi.apps": "Applications",
    "kpi.appsNote": "Sep – Nov 2026",
    "kpi.response": "Response rate",
    "kpi.responseNote": "{n} heard back",
    "kpi.interviews": "Interviews",
    "kpi.interviewsNote": "{p} of applications",
    "kpi.offers": "Offers",
    "kpi.spend": "Money spent",
    "kpi.spendNote": "travel, fees, printing",
    "kpi.cpi": "Cost / interview",
    "kpi.cpiNote": "money only",

    "chart.tipPlatform": "{iv} interview{s} from {n} applications<br>Spent {cost}",
    "table.foot": "Showing {n} of {total} applications · {sum} spent on these",

    "calc.hoursUnit": "{v} h",
    "calc.note1": "Excellent — keep doing what works",
    "calc.note2": "Good — room to optimise",
    "calc.note3": "Fair — focus on higher-converting platforms",
    "calc.note4": "Needs attention — review your channels",
    "calc.toastReset": "Calculator reset to the sample data",

    "reviews.slide": "Review {i} of {n}",
    "reviews.stars": "{r} out of 5 stars",
    "reviews.goto": "Go to review {i}",

    "form.errName": "Please enter your name.",
    "form.errEmail": "Please enter a valid email address.",
    "form.errMsg": "Please write at least 10 characters.",
    "form.thanks": "Thanks, {name}! This is a demo, so your message wasn't sent.",

    /* Auth */
    "auth.signin": "Sign in",
    "auth.signup": "Sign up",
    "auth.signout": "Sign out",
    "auth.myProfile": "My Profile",
    "auth.accountMenu": "Account menu",
    "auth.kmitlHint": "KMITL email detected ✓",
    "auth.uniHint": "University email ✓",
    "auth.show": "Show",
    "auth.hide": "Hide",
    "auth.showPw": "Show password",
    "auth.hidePw": "Hide password",
    "auth.errEmailFormat": "Please enter a valid email address.",
    "auth.errUniversity": "Please use a university email, e.g. 65010001@kmitl.ac.th.",
    "auth.errPassword": "Use at least 8 characters, including a letter and a number.",
    "auth.errPwRequired": "Please enter your password (at least 8 characters).",
    "auth.errConfirm": "Passwords don't match.",
    "auth.errName": "Please enter your full name.",
    "auth.errAgree": "Please tick this box to continue.",
    "auth.errExists": "An account with this email already exists. Please sign in instead.",
    "auth.errNotFound": "No account found for this email. Please sign up first.",
    "auth.errStorage": "Your browser is blocking storage, so the demo can't save accounts.",
    "auth.toastSignin": "Welcome back, {name}!",
    "auth.toastSignup": "Account created. Welcome, {name}!",
    "auth.toastSignout": "You've signed out.",

    /* Profile (dynamic) */
    "pf.hello": "Hello, {name} 👋",
    "pf.memberSince": "Member since {date}",
    "pf.ageVal": "{n} years old",
    "pf.notSet": "Not set",
    "pf.present": "Present",
    "pf.introEmpty": "You haven't written a self-introduction yet.",
    "pf.expEmpty": "No work experience added yet. Internships, part-time jobs and volunteer work all count!",
    "pf.noResume": "No resume uploaded yet.",
    "pf.uploaded": "Uploaded {date}",
    "pf.resumePending": "New file — it will be saved when you click Save changes.",
    "pf.resumeRemovePending": "Your resume will be removed when you click Save changes.",
    "pf.view": "View",
    "pf.download": "Download",
    "pf.remove": "Remove",
    "pf.expRole": "Position",
    "pf.expOrg": "Organization",
    "pf.expStart": "Start",
    "pf.expEnd": "End",
    "pf.expCurrent": "I currently work here",
    "pf.expDesc": "Description",
    "pf.expRemove": "Remove",
    "pf.expRolePh": "e.g. Data Analyst Intern",
    "pf.expOrgPh": "e.g. Northwind Analytics",
    "pf.expDescPh": "What did you do and achieve?",
    "pf.expEntry": "Experience {n}",
    "pf.kmitl": "KMITL student",
    "pf.uniEmail": "University email",
    "pf.complete": "{p}% complete",
    "pf.saved": "Profile saved.",
    "pf.errFix": "Please fix the highlighted fields.",
    "pf.errName": "Please enter your full name (2–80 characters).",
    "pf.errDob": "Please enter a valid date of birth (age 15–100).",
    "pf.errGpa": "GPA must be between 0.00 and 4.00.",
    "pf.errYear": "Please enter a year between 1990 and 2040.",
    "pf.errIntro": "Please keep your introduction under 600 characters.",
    "pf.errExpReq": "Position and organization are required.",
    "pf.errExpDates": "The end date must be after the start date.",
    "pf.errPhotoType": "Please choose a JPG, PNG or WebP image.",
    "pf.errPhotoSize": "The image must be 5 MB or smaller.",
    "pf.errPhotoRead": "That image couldn't be read. Please try another file.",
    "pf.errPdfType": "Please choose a PDF file.",
    "pf.errPdfSize": "The PDF must be 5 MB or smaller.",
    "pf.errStorage": "Couldn't save: browser storage is full. Try a smaller photo or PDF.",
    "pf.errIdb": "This browser can't store files, so the resume wasn't saved.",
    "pf.unsaved": "You have unsaved changes. Discard them?",
    "pf.deleteConfirm": "Delete this demo account and all of its profile data from this browser?",
    "pf.deleted": "Demo account deleted.",
    "pf.cancelled": "Changes discarded.",
    "pf.kmitlName": "King Mongkut's Institute of Technology Ladkrabang"
  };

  /* ---------- Thai: static page text + dynamic strings ---------- */
  const TH = {
    /* Meta & accessibility */
    "meta.title": "JobTrack Assistant — ติดตามการสมัครงาน ใช้จ่ายอย่างคุ้มค่า",
    "meta.profileTitle": "โปรไฟล์ของฉัน — JobTrack Assistant",
    "a11y.skip": "ข้ามไปยังเนื้อหา",
    "a11y.top": "กลับขึ้นด้านบน",
    "lang.label": "ภาษา",

    /* Navigation */
    "nav.home": "หน้าแรก",
    "nav.details": "รายละเอียด",
    "nav.pros": "ข้อดี",
    "nav.cons": "ข้อจำกัด",
    "nav.review": "รีวิว",
    "nav.how": "วิธีใช้งาน",
    "nav.contact": "ติดต่อ",
    "nav.demo": "ลองใช้เดโม",
    "nav.profile": "โปรไฟล์ของฉัน",
    "nav.openMenu": "เปิดเมนู",
    "nav.closeMenu": "ปิดเมนู",

    /* Hero */
    "hero.eyebrow": "สร้างมาเพื่อนักศึกษาและบัณฑิตจบใหม่",
    "hero.title": 'การหางานของคุณ<br /><span class="gradient-text">เป็นระบบและวัดผลได้</span>',
    "hero.lead": "JobTrack Assistant รวบรวมทุกใบสมัคร การสัมภาษณ์ และการติดตามผลไว้ในที่เดียว พร้อมแสดงให้เห็นว่าการหางานของคุณใช้เวลาและเงินไปเท่าไร เพื่อให้คุณโฟกัสกับสิ่งที่ช่วยให้ได้งานจริง ๆ",
    "hero.cta1": "ดูแดชบอร์ด",
    "hero.cta2": "ดูวิธีใช้งาน →",
    "hero.signupLead": "เพิ่งเคยใช้?",
    "hero.signupBtn": "สร้างบัญชีฟรีด้วยอีเมลมหาวิทยาลัย →",
    "hero.trust1": "ใบสมัครที่ถูกติดตาม",
    "hero.trust2": "ต้นทุนต่อการสัมภาษณ์ที่ลดลง",
    "hero.trust3": "คะแนนเฉลี่ย",
    "hero.previewAria": "ตัวอย่างแดชบอร์ด JobTrack Assistant",
    "mock.title": "jobtrack · ไปป์ไลน์ของฉัน",
    "mock.applied": "สมัครแล้ว",
    "mock.interviews": "สัมภาษณ์",
    "mock.cpi": "ต้นทุน/สัมภาษณ์",
    "mock.rate": "อัตราการได้สัมภาษณ์",
    "mock.followup": "ถึงเวลาติดตามผล",
    "mock.followupWhen": "Brightpath · ศุกร์",

    /* Details */
    "details.eyebrow": "รายละเอียด",
    "details.title": "ผู้ช่วยเดียวสำหรับการหางานทั้งหมด",
    "details.lead": "สเปรดชีตเริ่มรก อีเมลเริ่มจม JobTrack Assistant แทนที่ทั้งสองอย่างด้วยตัวติดตามที่ใช้งานง่าย และช่วยคำนวณความคุ้มค่าของความพยายามของคุณ",
    "f1.title": "ตัวติดตามใบสมัคร",
    "f1.text": "บันทึกบริษัท ตำแหน่ง ช่องทาง กำหนดส่ง และสถานะได้ในไม่กี่วินาที ย้ายการ์ดจาก <em>สมัครแล้ว</em> ไปจนถึง <em>ได้รับข้อเสนอ</em> ตามความคืบหน้า",
    "f2.title": "เครื่องคำนวณความคุ้มค่า",
    "f2.text": "บันทึกค่าเดินทาง ค่าพิมพ์เอกสาร ค่าคอร์ส และค่าธรรมเนียมเว็บหางาน รวมถึงชั่วโมงที่ใช้ แล้วดูต้นทุนต่อใบสมัคร ต่อการสัมภาษณ์ และต่อข้อเสนองาน",
    "f3.title": "แดชบอร์ดข้อมูลเชิงลึก",
    "f3.text": "อัตราการตอบกลับแยกตามช่องทาง กิจกรรมรายสัปดาห์ และภาพรวมไปป์ไลน์ เพื่อให้รู้ว่าช่องทางไหนคุ้มค่ากับเวลาของคุณ",
    "f4.title": "การแจ้งเตือนอัจฉริยะ",
    "f4.text": "เตือนให้ติดตามผล เตรียมสัมภาษณ์ และส่งใบสมัครก่อนกำหนด โดยจัดเวลาให้เข้ากับตารางเรียนของคุณ",
    "f5.title": "บันทึกและเอกสาร",
    "f5.text": "แนบเรซูเม่และจดหมายสมัครงานเวอร์ชันที่ส่งไป พร้อมชื่อผู้สัมภาษณ์และคำถามที่เจอ พร้อมสำหรับรอบถัดไป",
    "f6.title": "ออกแบบเพื่อนักศึกษา",
    "f6.text": "แพ็กเกจหลักใช้ฟรี มีเทมเพลตสำหรับฝึกงานและโครงการบัณฑิต และหน้าจอเรียบง่ายที่ใช้บนมือถือได้ระหว่างคาบเรียน",
    "tabs.aria": "โมดูลของผลิตภัณฑ์",
    "tabs.track": "ติดตาม",
    "tabs.measure": "วัดผล",
    "tabs.improve": "พัฒนา",
    "tabs.trackTitle": "ทุกอย่างอยู่ในไปป์ไลน์เดียว",
    "tabs.trackText": "ทุกใบสมัครจะกลายเป็นการ์ดที่มีสถานะ วันที่ ช่วงเงินเดือน และผู้ติดต่อ กรองตามสถานะหรือค้นหาตามบริษัทได้ในคลิกเดียว",
    "tabs.track1": "6 ขั้นตอนชัดเจน: สมัครแล้ว → คัดกรอง → สัมภาษณ์ → ได้รับข้อเสนอ / ไม่ผ่าน / ไม่มีการตอบกลับ",
    "tabs.track2": "นำเข้าตำแหน่งงานจากลิงก์ได้โดยตรง",
    "tabs.track3": "มุมมองปฏิทินกำหนดส่ง",
    "tabs.measureTitle": "รู้ว่าการหางานใช้ต้นทุนเท่าไร",
    "tabs.measureText": "ทั้งเงินและเวลาคือการลงทุน JobTrack ตีมูลค่าชั่วโมงของคุณ รวมกับค่าใช้จ่าย แล้วหารด้วยผลลัพธ์จริง",
    "tabs.measure1": "ต้นทุนต่อใบสมัคร ต่อการสัมภาษณ์ และต่อข้อเสนองาน",
    "tabs.measure2": "อัตราส่วนชั่วโมงต่อการได้สัมภาษณ์",
    "tabs.measure3": "แยกค่าใช้จ่ายตามหมวดหมู่",
    "tabs.improveTitle": "ทุ่มเทให้กับสิ่งที่ได้ผล",
    "tabs.improveText": "ดูว่าช่องทางและเรซูเม่เวอร์ชันไหนทำให้ได้สัมภาษณ์ และเลิกใช้ช่องทางที่เปลืองงบโดยไม่มีผลลัพธ์",
    "tabs.improve1": "อัตราการตอบกลับแยกตามช่องทาง",
    "tabs.improve2": "เปรียบเทียบเรซูเม่แบบ A/B",
    "tabs.improve3": "สรุปความคืบหน้ารายสัปดาห์",
    "art.travel": "ค่าเดินทาง",
    "art.courses": "ค่าคอร์ส",
    "art.boards": "เว็บหางาน",
    "art.printing": "ค่าพิมพ์",

    /* Pros */
    "pros.eyebrow": "ข้อดี",
    "pros.title": "ทำไมนักศึกษาถึงชอบ",
    "pros.lead": "นิสัยเล็ก ๆ ที่ทำอย่างสม่ำเสมอ สร้างความแตกต่างได้มากตลอดหลายเดือนของการสมัครงาน",
    "p1.title": "ไม่มีอะไรหลุดรอด",
    "p1.text": "ทุกกำหนดส่งและการติดตามผลอยู่ในที่เดียว พร้อมแจ้งเตือนก่อนจะสายเกินไป",
    "p2.title": "ตัวเลขจริง ไม่ใช่การเดา",
    "p2.text": "ต้นทุนต่อการสัมภาษณ์เปลี่ยนการหางานที่ตึงเครียดให้เป็นโปรเจกต์ที่วัดผลและพัฒนาได้",
    "p3.title": "ประหยัดเงินสำหรับงบนักศึกษา",
    "p3.text": "เห็นช่องทางที่แพงได้ตั้งแต่เนิ่น ๆ ผู้ใช้ลดค่าใช้จ่ายเฉลี่ยต่อการสัมภาษณ์ได้มากกว่าหนึ่งในสาม",
    "p4.title": "เครียดน้อยลง มั่นใจมากขึ้น",
    "p4.text": "การเห็นความคืบหน้า แม้แต่การบันทึกว่าไม่ผ่าน ทำให้กระบวนการรู้สึกจัดการได้",
    "p5.title": "เริ่มใช้ฟรี เรียนรู้ง่าย",
    "p5.text": "ตัวติดตามหลักใช้ฟรีตลอดไป และผู้ใช้ส่วนใหญ่บันทึกใบสมัครแรกได้ภายในสองนาที",
    "p6.title": "เหมาะกับที่ปรึกษาด้านอาชีพ",
    "p6.text": "ส่งออกสรุปที่อ่านง่ายเพื่อแชร์กับศูนย์แนะแนวอาชีพของมหาวิทยาลัยหรือพี่เลี้ยงของคุณ",

    /* Cons */
    "cons.eyebrow": "ข้อจำกัด",
    "cons.title": "ข้อจำกัดที่บอกกันตรง ๆ",
    "cons.lead": "ไม่มีเครื่องมือไหนสมบูรณ์แบบ นี่คือสิ่งที่ JobTrack Assistant ยังทำไม่ได้ (ในตอนนี้)",
    "c1.title": "ยังต้องกรอกข้อมูลเอง",
    "c1.text": "ใบสมัครส่วนใหญ่ต้องบันทึกด้วยตนเองหรือผ่านลิงก์งาน การซิงก์อีเมลอัตโนมัติอยู่ในแผนพัฒนา แต่ยังไม่พร้อมใช้งาน",
    "c2.title": "ข้อมูลเชิงลึกขึ้นอยู่กับการใช้งานสม่ำเสมอ",
    "c2.text": "สถิติต้นทุนและการตอบกลับจะแม่นยำเท่ากับข้อมูลที่คุณบันทึก หากข้ามบางรายการ ตัวเลขจะคลาดเคลื่อน",
    "c3.title": "การวิเคราะห์ขั้นสูงอยู่ในแพ็กเกจเสียเงิน",
    "c3.text": "การเปรียบเทียบเรซูเม่แบบ A/B การส่งออกไม่จำกัด และการซิงก์ปฏิทิน ต้องใช้ JobTrack Plus ($3.99/เดือน มีส่วนลดสำหรับนักศึกษา)",
    "c4.title": "ไม่ได้หางานให้คุณ",
    "c4.text": "JobTrack เป็นเครื่องมือติดตามและวิเคราะห์ ไม่ใช่เว็บหางาน คุณยังต้องค้นหางานบน LinkedIn เว็บไซต์บริษัท และระบบหางานของมหาวิทยาลัย",
    "c5.title": "รองรับการใช้งานออฟไลน์อย่างจำกัด",
    "c5.text": "ดูข้อมูลล่าสุดแบบออฟไลน์ได้ แต่การเพิ่มและซิงก์ใบสมัครต้องเชื่อมต่ออินเทอร์เน็ต",

    /* Review / dashboard */
    "review.eyebrow": "รีวิว",
    "review.title": "ส่องแดชบอร์ด",
    "review.lead": "ข้อมูลตัวอย่างจากการหางาน 3 เดือนของนักศึกษาปีสุดท้าย ลองกรองตาราง แล้วใช้เครื่องคำนวณต้นทุนกับตัวเลขของคุณเอง",
    "chart1.title": "ใบสมัครแยกตามสถานะ",
    "chart1.sub": "ใบสมัคร 16 รายการ ก.ย.–พ.ย. 2569",
    "chart1.aria": "กราฟแท่งแนวนอนแสดงจำนวนใบสมัครแยกตามสถานะ",
    "chart2.title": "อัตราการได้สัมภาษณ์แยกตามช่องทาง",
    "chart2.sub": "จำนวนสัมภาษณ์ ÷ จำนวนใบสมัคร ในแต่ละช่องทาง",
    "chart2.aria": "กราฟแท่งแนวนอนแสดงอัตราการได้สัมภาษณ์แยกตามช่องทาง",
    "table.title": "บันทึกการสมัครงาน",
    "table.searchLabel": "ค้นหาใบสมัคร",
    "table.searchPh": "ค้นหาบริษัทหรือตำแหน่ง…",
    "table.filterAria": "กรองตามสถานะ",
    "table.company": "บริษัท",
    "table.role": "ตำแหน่ง",
    "table.date": "วันที่สมัคร",
    "table.platform": "ช่องทาง",
    "table.cost": "ค่าใช้จ่าย",
    "table.status": "สถานะ",
    "table.empty": "ไม่พบใบสมัครที่ตรงกับตัวกรอง",
    "table.foot": "แสดง {n} จาก {total} ใบสมัคร · ใช้เงินไป {sum}",
    "calc.title": "เครื่องคำนวณความคุ้มค่า",
    "calc.lead": "ปรับแถบเลื่อนเพื่อดูต้นทุนการหางานของคุณเอง เวลาก็นับเป็นต้นทุนด้วย กำหนดมูลค่าต่อชั่วโมงได้ (เช่น รายได้จากงานพาร์ทไทม์)",
    "calc.reset": "รีเซ็ตเป็นข้อมูลตัวอย่าง",
    "calc.apps": "จำนวนใบสมัครที่ส่ง",
    "calc.interviews": "จำนวนครั้งที่ได้สัมภาษณ์",
    "calc.offers": "จำนวนข้อเสนองาน",
    "calc.spend": "เงินที่ใช้ ($)",
    "calc.hours": "ชั่วโมงที่ใช้",
    "calc.rate": "มูลค่าเวลาต่อชั่วโมง ($)",
    "calc.rTotal": "การลงทุนทั้งหมด",
    "calc.rPerApp": "ต้นทุน/ใบสมัคร",
    "calc.rPerInterview": "ต้นทุน/สัมภาษณ์",
    "calc.rPerOffer": "ต้นทุน/ข้อเสนอ",
    "calc.rRate": "อัตราการได้สัมภาษณ์",
    "calc.rScore": "ประสิทธิภาพ",
    "calc.hoursUnit": "{v} ชม.",
    "calc.note1": "ยอดเยี่ยม — ทำแบบนี้ต่อไป",
    "calc.note2": "ดี — ยังปรับให้ดีขึ้นได้",
    "calc.note3": "พอใช้ — เน้นช่องทางที่ได้ผลมากกว่า",
    "calc.note4": "ควรปรับปรุง — ทบทวนช่องทางที่ใช้",
    "calc.toastReset": "รีเซ็ตเครื่องคำนวณเป็นข้อมูลตัวอย่างแล้ว",
    "reviews.title": "เสียงจากผู้ใช้",
    "reviews.count": "จากรีวิวของนักศึกษา 1,240 รายการ",
    "reviews.aria": "รีวิวจากผู้ใช้",
    "reviews.prev": "รีวิวก่อนหน้า",
    "reviews.next": "รีวิวถัดไป",
    "reviews.choose": "เลือกรีวิว",
    "reviews.slide": "รีวิว {i} จาก {n}",
    "reviews.stars": "{r} จาก 5 ดาว",
    "reviews.goto": "ไปที่รีวิว {i}",

    "status.All": "ทั้งหมด",
    "status.Applied": "สมัครแล้ว",
    "status.Screening": "คัดกรอง",
    "status.Interview": "สัมภาษณ์",
    "status.Offer": "ได้รับข้อเสนอ",
    "status.Rejected": "ไม่ผ่าน",
    "status.Ghosted": "ไม่ตอบกลับ",
    "platform.Company site": "เว็บไซต์บริษัท",
    "platform.Campus portal": "ระบบของมหาวิทยาลัย",
    "platform.Job fair": "งาน Job Fair",
    "kpi.apps": "ใบสมัครทั้งหมด",
    "kpi.appsNote": "ก.ย. – พ.ย. 2569",
    "kpi.response": "อัตราการตอบกลับ",
    "kpi.responseNote": "ตอบกลับ {n} แห่ง",
    "kpi.interviews": "การสัมภาษณ์",
    "kpi.interviewsNote": "{p} ของใบสมัคร",
    "kpi.offers": "ข้อเสนองาน",
    "kpi.spend": "เงินที่ใช้ไป",
    "kpi.spendNote": "ค่าเดินทาง ค่าธรรมเนียม ค่าพิมพ์",
    "kpi.cpi": "ต้นทุน/สัมภาษณ์",
    "kpi.cpiNote": "เฉพาะตัวเงิน",
    "chart.tipPlatform": "สัมภาษณ์ {iv} ครั้ง จาก {n} ใบสมัคร<br>ใช้เงินไป {cost}",

    /* How to use */
    "how.eyebrow": "วิธีใช้งาน",
    "how.title": "เริ่มใช้งานได้ใน 4 ขั้นตอน",
    "how.lead": "ตั้งแต่สมัครสมาชิกจนเห็นข้อมูลเชิงลึกแรก ใช้เวลาประมาณ 10 นาที",
    "s1.title": "สร้างโปรไฟล์",
    "s1.text": "สมัครด้วยอีเมลมหาวิทยาลัย เลือกตำแหน่งงานที่สนใจ และตั้งเป้าหมายการสมัครรายสัปดาห์",
    "s2.title": "เพิ่มใบสมัคร",
    "s2.text": "วางลิงก์งาน หรือกรอกบริษัท ตำแหน่ง ช่องทาง และกำหนดส่ง แล้วแนบเรซูเม่ที่ใช้",
    "s3.title": "บันทึกค่าใช้จ่ายและเวลา",
    "s3.text": "เพิ่มค่าใช้จ่าย เช่น ค่าเดินทางไปสัมภาษณ์หรือค่าคอร์สประกาศนียบัตร และชั่วโมงที่ใช้เตรียมตัว",
    "s4.title": "ทบทวนและพัฒนา",
    "s4.text": "ดูแดชบอร์ดทุกสัปดาห์ อัปเดตสถานะ ทำตามการแจ้งเตือน และโฟกัสกับช่องทางที่ได้ผล",
    "faq.title": "คำถามที่พบบ่อย",
    "faq1.q": "JobTrack Assistant ใช้ฟรีไหม?",
    "faq1.a": "ฟรี ตัวติดตาม การแจ้งเตือน และเครื่องคำนวณต้นทุนพื้นฐานใช้ได้ฟรี ส่วน JobTrack Plus เพิ่มการวิเคราะห์ขั้นสูงในราคา $3.99/เดือน หรือ $1.99 เมื่อใช้อีเมลนักศึกษา",
    "faq2.q": "“ต้นทุนต่อการสัมภาษณ์” คำนวณอย่างไร?",
    "faq2.a": "เรานำค่าใช้จ่ายที่บันทึกไว้ บวกกับจำนวนชั่วโมงคูณมูลค่าต่อชั่วโมงที่คุณกำหนด แล้วหารด้วยจำนวนครั้งที่ได้สัมภาษณ์",
    "faq3.q": "ข้อมูลของฉันเป็นส่วนตัวไหม?",
    "faq3.a": "ข้อมูลเป็นของคุณ มีการเข้ารหัส ไม่ถูกขาย และคุณส่งออกหรือลบได้ทุกเมื่อ",
    "faq4.q": "ใช้บนมือถือได้ไหม?",
    "faq4.a": "ได้ JobTrack Assistant รองรับทุกขนาดหน้าจอและใช้ได้บนเบราว์เซอร์มือถือสมัยใหม่ทุกตัว",
    "faq5.q": "สมัครด้วยอีเมลไหนได้บ้าง?",
    "faq5.a": "ใช้อีเมลมหาวิทยาลัยของคุณ เช่น <strong>65010001@kmitl.ac.th</strong> อีเมลของสถาบันการศึกษาอื่น ๆ เช่น <strong>.ac.th</strong> และ <strong>.edu</strong> ก็ใช้ได้เช่นกัน",

    /* Contact */
    "contact.eyebrow": "ติดต่อเรา",
    "contact.title": "มีคำถาม? เรายินดีช่วยเหลือ",
    "contact.lead": "ไม่ว่าคุณจะเป็นนักศึกษา ที่ปรึกษาด้านอาชีพ หรือพันธมิตรมหาวิทยาลัย ติดต่อเราได้เลย เราจะตอบกลับภายใน 1 วันทำการ",
    "contact.email": "อีเมล",
    "contact.phone": "โทรศัพท์",
    "contact.office": "สำนักงาน",
    "contact.officeVal": "Innovation Hub ถนน Campus Road",
    "contact.hours": "เวลาทำการ",
    "contact.hoursVal": "จันทร์–ศุกร์ 9:00–18:00 น.",
    "form.title": "ส่งข้อความถึงเรา",
    "form.name": "ชื่อ",
    "form.email": "อีเมล",
    "form.topic": "ฉันเป็น…",
    "form.opt1": "นักศึกษา",
    "form.opt2": "บัณฑิตจบใหม่",
    "form.opt3": "ที่ปรึกษาด้านอาชีพ",
    "form.opt4": "พันธมิตรมหาวิทยาลัย",
    "form.opt5": "อื่น ๆ",
    "form.message": "ข้อความ",
    "form.send": "ส่งข้อความ",
    "form.note": "นี่คือแบบฟอร์มสาธิต ข้อความจะไม่ถูกส่งไปที่ใด",
    "form.errName": "กรุณากรอกชื่อ",
    "form.errEmail": "กรุณากรอกอีเมลให้ถูกต้อง",
    "form.errMsg": "กรุณาพิมพ์อย่างน้อย 10 ตัวอักษร",
    "form.thanks": "ขอบคุณ คุณ{name}! นี่เป็นแบบฟอร์มสาธิต ข้อความจึงยังไม่ถูกส่งจริง",
    "footer.note": "ข้อมูลที่แสดงเป็นข้อมูลตัวอย่าง",

    /* Auth modal */
    "auth.signin": "เข้าสู่ระบบ",
    "auth.signup": "สมัครสมาชิก",
    "auth.signout": "ออกจากระบบ",
    "auth.myProfile": "โปรไฟล์ของฉัน",
    "auth.accountMenu": "เมนูบัญชี",
    "auth.dialog": "เข้าสู่ระบบหรือสมัครสมาชิก",
    "auth.close": "ปิด",
    "auth.signinTitle": "ยินดีต้อนรับกลับมา",
    "auth.signinLead": "เข้าสู่ระบบด้วยอีเมลมหาวิทยาลัยของคุณ",
    "auth.signupTitle": "สร้างบัญชีของคุณ",
    "auth.signupLead": "ฟรีสำหรับนักศึกษา ใช้อีเมลมหาวิทยาลัย (เช่น @kmitl.ac.th)",
    "auth.fullName": "ชื่อ-นามสกุล",
    "auth.fullNamePh": "เช่น สมชาย ใจดี",
    "auth.email": "อีเมลมหาวิทยาลัย",
    "auth.password": "รหัสผ่าน",
    "auth.confirm": "ยืนยันรหัสผ่าน",
    "auth.pwHint": "อย่างน้อย 8 ตัวอักษร มีทั้งตัวอักษรและตัวเลข",
    "auth.remember": "จดจำการเข้าสู่ระบบ",
    "auth.agree": "ฉันเข้าใจว่านี่คือระบบสาธิต และข้อมูลจะถูกเก็บไว้ในเบราว์เซอร์นี้เท่านั้น",
    "auth.submitSignin": "เข้าสู่ระบบ",
    "auth.submitSignup": "สร้างบัญชี",
    "auth.noAccount": "ยังไม่มีบัญชี?",
    "auth.haveAccount": "มีบัญชีอยู่แล้ว?",
    "auth.toSignup": "สมัครสมาชิก",
    "auth.toSignin": "เข้าสู่ระบบ",
    "auth.demoNote": "โหมดสาธิต: บัญชีจะถูกบันทึกไว้ในเบราว์เซอร์นี้เท่านั้น ระบบตรวจสอบเพียงรูปแบบของรหัสผ่าน และจะไม่บันทึกหรือส่งรหัสผ่านไปที่ใด",
    "auth.kmitlHint": "ตรวจพบอีเมล สจล. ✓",
    "auth.uniHint": "อีเมลมหาวิทยาลัย ✓",
    "auth.show": "แสดง",
    "auth.hide": "ซ่อน",
    "auth.showPw": "แสดงรหัสผ่าน",
    "auth.hidePw": "ซ่อนรหัสผ่าน",
    "auth.errEmailFormat": "กรุณากรอกอีเมลให้ถูกต้อง",
    "auth.errUniversity": "กรุณาใช้อีเมลมหาวิทยาลัย เช่น 65010001@kmitl.ac.th",
    "auth.errPassword": "ใช้อย่างน้อย 8 ตัวอักษร และมีทั้งตัวอักษรและตัวเลข",
    "auth.errPwRequired": "กรุณากรอกรหัสผ่าน (อย่างน้อย 8 ตัวอักษร)",
    "auth.errConfirm": "รหัสผ่านไม่ตรงกัน",
    "auth.errName": "กรุณากรอกชื่อ-นามสกุล",
    "auth.errAgree": "กรุณาติ๊กช่องนี้เพื่อดำเนินการต่อ",
    "auth.errExists": "มีบัญชีที่ใช้อีเมลนี้แล้ว กรุณาเข้าสู่ระบบแทน",
    "auth.errNotFound": "ไม่พบบัญชีของอีเมลนี้ กรุณาสมัครสมาชิกก่อน",
    "auth.errStorage": "เบราว์เซอร์ของคุณบล็อกการจัดเก็บข้อมูล ระบบสาธิตจึงบันทึกบัญชีไม่ได้",
    "auth.toastSignin": "ยินดีต้อนรับกลับมา คุณ{name}!",
    "auth.toastSignup": "สร้างบัญชีสำเร็จ ยินดีต้อนรับ คุณ{name}!",
    "auth.toastSignout": "คุณออกจากระบบแล้ว",

    /* Profile page */
    "pf.eyebrow": "โปรไฟล์ของฉัน",
    "pf.guestTitle": "เข้าสู่ระบบเพื่อดูโปรไฟล์ของคุณ",
    "pf.guestText": "โปรไฟล์ ข้อมูลการศึกษา และเรซูเม่ของคุณอยู่ที่นี่ เข้าสู่ระบบหรือสร้างบัญชีฟรีด้วยอีเมลมหาวิทยาลัย",
    "pf.backHome": "← กลับหน้าแรก",
    "pf.hello": "สวัสดี คุณ{name} 👋",
    "pf.lead": "อัปเดตโปรไฟล์ให้เป็นปัจจุบัน พร้อมใช้ทุกครั้งที่ผู้สรรหางานขอข้อมูล",
    "pf.edit": "แก้ไขโปรไฟล์",
    "pf.save": "บันทึกการเปลี่ยนแปลง",
    "pf.cancel": "ยกเลิก",
    "pf.completeness": "ความสมบูรณ์ของโปรไฟล์",
    "pf.complete": "สมบูรณ์ {p}%",
    "pf.memberSince": "เป็นสมาชิกตั้งแต่ {date}",
    "pf.deleteAccount": "ลบบัญชีสาธิต",
    "pf.about": "เกี่ยวกับฉัน",
    "pf.personal": "ข้อมูลส่วนตัว",
    "pf.education": "การศึกษา",
    "pf.experience": "ประสบการณ์ทำงาน",
    "pf.resume": "เรซูเม่ (PDF)",
    "pf.photo": "รูปโปรไฟล์",
    "pf.fullName": "ชื่อ-นามสกุล",
    "pf.email": "อีเมลมหาวิทยาลัย",
    "pf.emailNote": "ไม่สามารถเปลี่ยนอีเมลที่ใช้เข้าสู่ระบบได้",
    "pf.dob": "วันเกิด",
    "pf.age": "อายุ",
    "pf.ageVal": "{n} ปี",
    "pf.ageAuto": "คำนวณจากวันเกิดโดยอัตโนมัติ",
    "pf.university": "มหาวิทยาลัย",
    "pf.faculty": "คณะ",
    "pf.facultyPh": "เช่น คณะวิศวกรรมศาสตร์",
    "pf.major": "สาขาวิชา",
    "pf.majorPh": "เช่น วิศวกรรมคอมพิวเตอร์",
    "pf.degree": "ระดับการศึกษา",
    "pf.deg.none": "เลือก…",
    "pf.deg.diploma": "อนุปริญญา / ปวส.",
    "pf.deg.bachelor": "ปริญญาตรี",
    "pf.deg.master": "ปริญญาโท",
    "pf.deg.doctorate": "ปริญญาเอก",
    "pf.gradYear": "ปีที่จบการศึกษา (ค.ศ.)",
    "pf.gpa": "เกรดเฉลี่ยสะสม (GPAX)",
    "pf.gpaHint": "ระหว่าง 0.00 ถึง 4.00",
    "pf.intro": "แนะนำตัว",
    "pf.introPh": "เล่าให้ผู้สรรหางานรู้ว่าคุณเป็นใคร ถนัดอะไร และกำลังมองหางานแบบไหน",
    "pf.addExp": "+ เพิ่มประสบการณ์",
    "pf.uploadPhoto": "อัปโหลดรูป",
    "pf.removePhoto": "ลบรูป",
    "pf.photoHint": "JPG, PNG หรือ WebP ขนาดไม่เกิน 5 MB",
    "pf.chooseResume": "เลือกไฟล์ PDF",
    "pf.resumeHint": "เฉพาะไฟล์ PDF ขนาดไม่เกิน 5 MB เก็บไว้ในเบราว์เซอร์นี้เท่านั้น",
    "pf.privacy": "สาธิต: โปรไฟล์ รูป และเรซูเม่ของคุณถูกบันทึกในเบราว์เซอร์นี้เท่านั้น ระบบไม่เก็บรหัสผ่านหรือเลขบัตรประชาชน",
    "pf.notSet": "ยังไม่ได้ระบุ",
    "pf.present": "ปัจจุบัน",
    "pf.introEmpty": "คุณยังไม่ได้เขียนแนะนำตัว",
    "pf.expEmpty": "ยังไม่มีประสบการณ์ทำงาน การฝึกงาน งานพาร์ทไทม์ และงานอาสาสมัครก็นับได้!",
    "pf.noResume": "ยังไม่ได้อัปโหลดเรซูเม่",
    "pf.uploaded": "อัปโหลดเมื่อ {date}",
    "pf.resumePending": "ไฟล์ใหม่ — จะถูกบันทึกเมื่อกด บันทึกการเปลี่ยนแปลง",
    "pf.resumeRemovePending": "เรซูเม่จะถูกลบเมื่อกด บันทึกการเปลี่ยนแปลง",
    "pf.view": "ดู",
    "pf.download": "ดาวน์โหลด",
    "pf.remove": "ลบ",
    "pf.expRole": "ตำแหน่ง",
    "pf.expOrg": "องค์กร",
    "pf.expStart": "เริ่ม",
    "pf.expEnd": "สิ้นสุด",
    "pf.expCurrent": "ยังทำงานอยู่ที่นี่",
    "pf.expDesc": "รายละเอียด",
    "pf.expRemove": "ลบ",
    "pf.expRolePh": "เช่น นักศึกษาฝึกงานด้านวิเคราะห์ข้อมูล",
    "pf.expOrgPh": "เช่น Northwind Analytics",
    "pf.expDescPh": "คุณทำอะไรและได้ผลลัพธ์อะไรบ้าง?",
    "pf.expEntry": "ประสบการณ์ที่ {n}",
    "pf.kmitl": "นักศึกษา สจล.",
    "pf.uniEmail": "อีเมลมหาวิทยาลัย",
    "pf.saved": "บันทึกโปรไฟล์แล้ว",
    "pf.errFix": "กรุณาแก้ไขช่องที่ไฮไลต์",
    "pf.errName": "กรุณากรอกชื่อ-นามสกุล (2–80 ตัวอักษร)",
    "pf.errDob": "กรุณาระบุวันเกิดที่ถูกต้อง (อายุ 15–100 ปี)",
    "pf.errGpa": "เกรดเฉลี่ยต้องอยู่ระหว่าง 0.00 ถึง 4.00",
    "pf.errYear": "กรุณาระบุปี ค.ศ. ระหว่าง 1990 ถึง 2040",
    "pf.errIntro": "กรุณาเขียนแนะนำตัวไม่เกิน 600 ตัวอักษร",
    "pf.errExpReq": "กรุณากรอกตำแหน่งและองค์กร",
    "pf.errExpDates": "วันที่สิ้นสุดต้องอยู่หลังวันที่เริ่ม",
    "pf.errPhotoType": "กรุณาเลือกไฟล์รูปภาพ JPG, PNG หรือ WebP",
    "pf.errPhotoSize": "รูปภาพต้องมีขนาดไม่เกิน 5 MB",
    "pf.errPhotoRead": "ไม่สามารถอ่านรูปภาพนี้ได้ กรุณาลองไฟล์อื่น",
    "pf.errPdfType": "กรุณาเลือกไฟล์ PDF",
    "pf.errPdfSize": "ไฟล์ PDF ต้องมีขนาดไม่เกิน 5 MB",
    "pf.errStorage": "บันทึกไม่สำเร็จ: พื้นที่เก็บข้อมูลของเบราว์เซอร์เต็ม ลองใช้รูปหรือไฟล์ PDF ที่เล็กลง",
    "pf.errIdb": "เบราว์เซอร์นี้ไม่รองรับการเก็บไฟล์ จึงไม่ได้บันทึกเรซูเม่",
    "pf.unsaved": "คุณมีการเปลี่ยนแปลงที่ยังไม่ได้บันทึก ต้องการยกเลิกหรือไม่?",
    "pf.deleteConfirm": "ลบบัญชีสาธิตนี้และข้อมูลโปรไฟล์ทั้งหมดออกจากเบราว์เซอร์นี้หรือไม่?",
    "pf.deleted": "ลบบัญชีสาธิตแล้ว",
    "pf.cancelled": "ยกเลิกการเปลี่ยนแปลงแล้ว",
    "pf.kmitlName": "สถาบันเทคโนโลยีพระจอมเกล้าเจ้าคุณทหารลาดกระบัง"
  };

  const DICT = { en: EN, th: TH };
  const capturedEn = {};               // key -> original English HTML (from the page)
  const originals = new WeakMap();     // element -> { html, attrs }

  let lang = "en";
  try { if (localStorage.getItem(STORE_KEY) === "th") lang = "th"; } catch (e) { /* storage blocked */ }

  function lookup(key) {
    if (DICT[lang][key] != null) return DICT[lang][key];
    if (EN[key] != null) return EN[key];
    if (capturedEn[key] != null) return capturedEn[key];
    return key;
  }

  function t(key, vars) {
    let s = lookup(key);
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
    return s;
  }

  function original(el) {
    let o = originals.get(el);
    if (!o) {
      o = { html: el.innerHTML, attrs: {} };
      originals.set(el, o);
    }
    return o;
  }

  function apply(root) {
    root = root || document;
    const nodes = [];
    if (root.nodeType === 1 && root.hasAttribute("data-i18n")) nodes.push(root);
    root.querySelectorAll("[data-i18n]").forEach((n) => nodes.push(n));

    nodes.forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const o = original(el);
      if (capturedEn[key] == null && o.html.trim()) capturedEn[key] = o.html.trim();
      const val = DICT[lang][key] != null ? DICT[lang][key]
        : EN[key] != null ? EN[key]
        : o.html;
      if (el.tagName === "TITLE") document.title = val.replace(/<[^>]+>/g, "");
      else if (el.innerHTML !== val) el.innerHTML = val;
    });

    const attrNodes = [];
    if (root.nodeType === 1 && root.hasAttribute("data-i18n-attr")) attrNodes.push(root);
    root.querySelectorAll("[data-i18n-attr]").forEach((n) => attrNodes.push(n));
    attrNodes.forEach((el) => {
      const o = original(el);
      el.getAttribute("data-i18n-attr").split(",").forEach((pair) => {
        const [attr, key] = pair.split(":").map((s) => s.trim());
        if (!attr || !key) return;
        if (!(attr in o.attrs)) o.attrs[attr] = el.getAttribute(attr) || "";
        const val = DICT[lang][key] != null ? DICT[lang][key] : EN[key] != null ? EN[key] : o.attrs[attr];
        el.setAttribute(attr, val);
      });
    });

    document.querySelectorAll("[data-lang]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang))
    );
  }

  function setLang(next) {
    if (next !== "en" && next !== "th") return;
    lang = next;
    try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* ignore */ }
    document.documentElement.lang = lang;
    apply(document);
    document.dispatchEvent(new CustomEvent("jt:langchange", { detail: { lang } }));
  }

  // Set an element's text from a key, and keep it translated on language change
  function bind(el, key, vars) {
    if (!el) return;
    if (!key) {
      el.removeAttribute("data-i18n");
      el.textContent = "";
      return;
    }
    if (vars) {
      el.removeAttribute("data-i18n");
      el.innerHTML = t(key, vars);
    } else {
      el.setAttribute("data-i18n", key);
      el.innerHTML = t(key);
    }
  }

  window.I18n = {
    t,
    apply,
    bind,
    setLang,
    get lang() { return lang; },
    locale: () => (lang === "th" ? "th-TH" : "en-GB"),
    formatDate(value, opts) {
      const d = value instanceof Date ? value : new Date(String(value).length === 10 ? value + "T00:00:00" : value);
      if (isNaN(d)) return "";
      return d.toLocaleDateString(lang === "th" ? "th-TH" : "en-GB",
        opts || { day: "numeric", month: "short", year: "numeric" });
    }
  };

  document.documentElement.lang = lang;
  apply(document);
})();
