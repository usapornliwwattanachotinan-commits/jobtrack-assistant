/* ==========================================================
   JobTrack Assistant — sample data
   Illustrative data for a final-year student's search
   (September–November 2026). Companies are fictional.
   ========================================================== */

window.JOBTRACK_DATA = {
  // Ordered pipeline stages (order is used for charts & filters)
  statuses: ["Applied", "Screening", "Interview", "Offer", "Rejected", "Ghosted"],

  applications: [
    { company: "Northwind Analytics",   role: "Junior Data Analyst",          date: "2026-09-03", platform: "LinkedIn",      cost: 12, status: "Interview", interviewed: true },
    { company: "Brightpath Labs",       role: "UX Design Intern",             date: "2026-09-06", platform: "Company site",  cost: 0,  status: "Applied",   interviewed: false },
    { company: "Greenhill Retail",      role: "Marketing Associate",          date: "2026-09-08", platform: "Campus portal", cost: 28, status: "Offer",     interviewed: true },
    { company: "Cobalt Systems",        role: "Software Engineer I",          date: "2026-09-12", platform: "LinkedIn",      cost: 0,  status: "Screening", interviewed: false },
    { company: "Harbor & Finch",        role: "Graduate Finance Trainee",     date: "2026-09-15", platform: "Indeed",        cost: 18, status: "Rejected",  interviewed: true },
    { company: "Lumen Health",          role: "Health Data Coordinator",      date: "2026-09-19", platform: "Company site",  cost: 6,  status: "Ghosted",   interviewed: false },
    { company: "Arcadia Media",         role: "Content Strategist",           date: "2026-09-24", platform: "LinkedIn",      cost: 0,  status: "Rejected",  interviewed: false },
    { company: "Vertex Logistics",      role: "Operations Analyst",           date: "2026-09-29", platform: "Job fair",      cost: 35, status: "Interview", interviewed: true },
    { company: "Pinecrest Bank",        role: "Graduate Risk Analyst",        date: "2026-10-04", platform: "Indeed",        cost: 15, status: "Rejected",  interviewed: false },
    { company: "Orbit Labs",            role: "Product Intern",               date: "2026-10-10", platform: "Campus portal", cost: 0,  status: "Screening", interviewed: false },
    { company: "Silverline Consulting", role: "Business Analyst",             date: "2026-10-16", platform: "LinkedIn",      cost: 22, status: "Interview", interviewed: true },
    { company: "Maple Education",       role: "Learning Designer",            date: "2026-10-22", platform: "Company site",  cost: 0,  status: "Applied",   interviewed: false },
    { company: "Nimbus Cloud",          role: "Cloud Support Associate",      date: "2026-10-28", platform: "Indeed",        cost: 10, status: "Screening", interviewed: false },
    { company: "Riverstone Energy",     role: "Graduate Engineer",            date: "2026-11-03", platform: "Job fair",      cost: 0,  status: "Applied",   interviewed: false },
    { company: "Kitebird Studio",       role: "Junior Graphic Designer",      date: "2026-11-09", platform: "LinkedIn",      cost: 0,  status: "Applied",   interviewed: false },
    { company: "Tidewater Foods",       role: "Supply Chain Trainee",         date: "2026-11-15", platform: "Campus portal", cost: 10, status: "Applied",   interviewed: false }
  ],

  // Time spent on the search (used by the calculator defaults)
  hoursSpent: 42,
  hourlyValue: 8,

  reviews: [
    {
      name: "Aisha R.",
      meta: "Computer Science, final year",
      meta_th: "วิทยาการคอมพิวเตอร์ ปีสุดท้าย",
      rating: 5,
      text: "I was tracking 30+ applications in a messy spreadsheet. JobTrack showed me LinkedIn got me interviews and paid job boards didn't — I stopped paying for premium listings that week.",
      text_th: "เมื่อก่อนฉันติดตามใบสมัครกว่า 30 ที่ในสเปรดชีตที่วุ่นวายมาก JobTrack ทำให้เห็นว่า LinkedIn ช่วยให้ได้สัมภาษณ์ แต่เว็บหางานแบบเสียเงินไม่ได้ผลเลย ฉันเลิกจ่ายค่าประกาศพรีเมียมตั้งแต่สัปดาห์นั้น"
    },
    {
      name: "Daniel K.",
      meta: "Business graduate, 2026",
      meta_th: "บัณฑิตบริหารธุรกิจ รุ่นปี 2569",
      rating: 5,
      text: "The follow-up reminders alone are worth it. I got my current role because JobTrack nudged me to email the recruiter a week after my interview.",
      text_th: "แค่ระบบเตือนให้ติดตามผลก็คุ้มแล้ว ผมได้งานปัจจุบันเพราะ JobTrack เตือนให้ส่งอีเมลหาผู้สรรหางานหนึ่งสัปดาห์หลังสัมภาษณ์"
    },
    {
      name: "Mei L.",
      meta: "Design student",
      meta_th: "นักศึกษาออกแบบ",
      rating: 4,
      text: "Clean, calm and easy on my phone. I'd love automatic email import, but adding an application takes less than a minute anyway.",
      text_th: "เรียบง่าย สบายตา และใช้บนมือถือได้สะดวก อยากให้มีการนำเข้าอีเมลอัตโนมัติ แต่การเพิ่มใบสมัครก็ใช้เวลาไม่ถึงนาทีอยู่แล้ว"
    },
    {
      name: "Tom O.",
      meta: "Engineering graduate",
      meta_th: "บัณฑิตวิศวกรรมศาสตร์",
      rating: 5,
      text: "Seeing my cost per interview drop from $70 to $28 made the whole search feel like progress instead of endless rejection.",
      text_th: "การเห็นต้นทุนต่อการสัมภาษณ์ลดจาก $70 เหลือ $28 ทำให้การหางานรู้สึกเหมือนกำลังก้าวหน้า แทนที่จะเป็นการถูกปฏิเสธไม่รู้จบ"
    },
    {
      name: "Priya S.",
      meta: "Careers advisor",
      meta_th: "ที่ปรึกษาด้านอาชีพ",
      rating: 5,
      text: "I recommend it to all my students. The exported summary makes our one-to-one sessions much more focused.",
      text_th: "ฉันแนะนำให้นักศึกษาทุกคนใช้ สรุปที่ส่งออกได้ทำให้การให้คำปรึกษาแบบตัวต่อตัวตรงประเด็นขึ้นมาก"
    },
    {
      name: "Lucas M.",
      meta: "Marketing, 3rd year",
      meta_th: "การตลาด ปี 3",
      rating: 4,
      text: "Perfect for internship season. The free plan covers everything I need; the analytics in Plus are nice but optional.",
      text_th: "เหมาะมากสำหรับช่วงหาที่ฝึกงาน แพ็กเกจฟรีครอบคลุมทุกอย่างที่ต้องใช้ ส่วนการวิเคราะห์ในแพ็กเกจ Plus ก็ดีแต่ไม่จำเป็น"
    }
  ]
};
