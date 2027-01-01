# LinkedIn post — School ERP

**Video:** [school-erp-linkedin.mp4](https://github.com/ranastudent/school-erp-frontend/releases/download/linkedin-video-v2/school-erp-linkedin.mp4)
(1080×1350, 2 min 21 s, captions burned in, English voice-over) · [release page](https://github.com/ranastudent/school-erp-frontend/releases/tag/linkedin-video-v2)

Upload the video file directly to LinkedIn (native video plays better than a link), then paste the text below.

---

🏫 I built **School ERP**, a school management platform designed for Bangladeshi schools.

Most schools still keep fees on paper, results in spreadsheets, and notices in WhatsApp groups. School ERP brings all of it onto one platform:

✅ A public school website, no login needed
✅ Role-based dashboards for the headmaster, teachers, class teachers, accounts office, students and guardians
✅ An AI assistant that answers in Bangla or English from live school data, and hands over to staff when it can't answer
✅ Admissions in minutes: enrol students one by one, or import a whole class list from Excel with a row-by-row check before anything is saved
✅ A **dues auto-lock**: if fees are unpaid, the admit card and result stay locked. Once dues are cleared, they unlock automatically, with no staff action
💳 **NEW: online fee payment with SSLCommerz**: guardians pay with bKash, Nagad, cards or internet banking. The server confirms every transaction with SSLCommerz's validation API before it issues a receipt, records each payment exactly once, and the lock opens instantly
✅ Bangla/English, light/dark mode, and an Android app

🛠️ **Tech stack**
- Frontend: Next.js 15, React 19, TypeScript, Tailwind CSS
- Backend: Node.js, Express 5, Prisma, PostgreSQL (Neon)
- Payments: SSLCommerz (sandbox) with server-side validation and IPN
- Quality: Vitest, Supertest and Playwright end-to-end tests
- Delivery: GitHub Actions CI/CD. Only code that passes the tests reaches `main` and auto-deploys on Render

🔗 **Try the live demo** (one-click demo account for every role; sign in as Guardian and pay a sandbox fee yourself):
https://school-erp-home.onrender.com
(The home page opens instantly and starts the free servers in the background.)

বাংলাদেশের স্কুলের জন্য বানানো একটি সম্পূর্ণ স্কুল ম্যানেজমেন্ট সিস্টেম। ডেমো অ্যাকাউন্টে ঢুকে ঘুরে দেখুন, মতামত জানালে খুশি হব! 🙏

#SchoolManagement #EdTech #SSLCommerz #FinTech #NextJS #React #NodeJS #PostgreSQL #Prisma #TypeScript #FullStack #Bangladesh #WebDevelopment #OpenToWork
