// Records the how-to-use video (public/videos/tutorial-<lang>.mp4 + poster) from the LIVE site.
//
//   node scripts/video/record-tutorial.mjs bn      (or: en)
//
// Needs: Playwright's Chromium (npx playwright install chromium), ffmpeg (FFMPEG env or on PATH) and the
// `edge-tts` Python package for the voice-over (PYTHONPATH may point at a folder it was installed into).
// Each scene speaks one narration line while the browser does that scene's steps; captions and a cursor are
// drawn into the page. Prints the segment start times for src/lib/tutorial.ts.
import { chromium } from "@playwright/test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const lang = process.argv[2] === "en" ? "en" : "bn";
const SITE = process.env.SITE ?? "https://school-erp-frontend-lvyo.onrender.com";
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
const PY = process.env.PYTHON ?? "python";
const VOICE = { bn: "bn-BD-NabanitaNeural", en: "en-US-AvaNeural" }[lang];
const OUT = path.resolve("public/videos");
const WORK = path.resolve(process.env.WORK_DIR ?? `.video-work/${lang}`);
fs.mkdirSync(WORK, { recursive: true });

const L = {
  bn: {
    enterAs: (r) => `${r} হিসেবে ডেমোতে ঢুকুন`,
    roles: { hm: "প্রধান শিক্ষক", teacher: "শিক্ষক", acc: "হিসাব শাখা", student: "শিক্ষার্থী", guardian: "অভিভাবক" },
    openChat: "সহায়তা চ্যাট খুলুন",
    closeChat: /চ্যাট বন্ধ/,
    input: "আপনার প্রশ্ন",
    send: "পাঠান",
    support: "সহায়তা",
    logout: "লগআউট",
    suggestion: "ভর্তির তথ্য",
    duesQ: "আমার বকেয়া কত?",
    people: "শিক্ষার্থী ও শিক্ষক",
    importTab: "তালিকা আমদানি",
    csvFile: "CSV ফাইল",
    check: /যাচাই করুন/,
    fees: "ফি ও পেমেন্ট",
    pay: /টাকা পরিশোধ করুন/,
    other: "EN",
    self: "বাং",
  },
  en: {
    enterAs: (r) => `Enter the demo as ${r}`,
    roles: { hm: "Headmaster", teacher: "Teacher", acc: "Accounts", student: "Student", guardian: "Guardian" },
    openChat: "Open support chat",
    closeChat: /close chat/i,
    input: "Your question",
    send: "Send",
    support: "Support",
    logout: "Sign out",
    suggestion: "Admission info",
    duesQ: "How much do I owe?",
    people: "Students & teachers",
    importTab: "Import a list",
    csvFile: "CSV file",
    check: /Check the list/,
    fees: "Fees & payment",
    pay: /^Pay ৳/,
    other: "বাং",
    self: "EN",
  },
}[lang];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- scenes: [caption, narration, steps] ----
const S = (bn, en) => (lang === "bn" ? bn : en);
const scenes = [
  {
    cap: S("স্কুল ERP-তে স্বাগতম", "Welcome to School ERP"),
    say: S(
      "স্কুল ERP-তে স্বাগতম! এই ভিডিওতে ধাপে ধাপে দেখব ওয়েবসাইট, লগইন, প্রতিটি ভূমিকার প্যানেল, শিক্ষার্থী ভর্তি আর অনলাইনে ফি পরিশোধ কীভাবে করবেন।",
      "Welcome to School ERP! In this video we will walk through the website, signing in, the panel for every role, enrolling students and paying fees online, step by step.",
    ),
    run: async (p) => {
      await p.goto(SITE + "/");
    },
  },
  {
    cap: S("হোমপেজ ও মূল সুবিধা", "Home page and key features"),
    say: S(
      "হোমপেজে স্কুলের পরিচিতি আর মূল সুবিধাগুলো আছে: প্রতিটি ভূমিকার আলাদা প্যানেল, বকেয়া থাকলে অটো লক, বাংলায় AI সহায়ক, আর অ্যান্ড্রয়েড অ্যাপ।",
      "The home page introduces the school and its key features: a panel for every role, an automatic lock when fees are unpaid, an AI assistant that speaks Bangla, and an Android app.",
    ),
    run: async (p) => {
      await sleep(1500);
      await smoothScrollTo(p, "#features-title", 80);
    },
  },
  {
    cap: S("বাংলা ↔ English", "Bangla ↔ English"),
    say: S(
      "উপরের ডান দিকে বাংলা আর ইংরেজির সুইচ। এক ক্লিকে পুরো সাইটের ভাষা বদলে যায়, আর আপনার পছন্দ মনে থাকে।",
      "At the top right is the Bangla and English switch. One click changes the language of the whole site, and your choice is remembered.",
    ),
    run: async (p) => {
      await smoothScrollTo(p, "body", 0);
      await sleep(800);
      await p.getByRole("button", { name: L.other, exact: true }).click();
      await sleep(3500);
      await p.getByRole("button", { name: L.self, exact: true }).click();
      await sleep(1500);
    },
  },
  {
    cap: S("লাইট ও ডার্ক মোড", "Light and dark mode"),
    say: S(
      "পাশের চাঁদ-সূর্যের বোতাম দিয়ে লাইট আর ডার্ক মোড বদলান। রাতে চোখের আরামের জন্য ডার্ক মোড বেশ কাজের।",
      "The sun and moon button switches between light and dark mode. Dark mode is easy on the eyes at night.",
    ),
    run: async (p) => {
      await sleep(600);
      await p.getByTestId("theme-toggle").click();
      await sleep(4000);
      await p.getByTestId("theme-toggle").click();
      await sleep(800);
    },
  },
  {
    cap: S("ভিডিও নির্দেশিকা ও অ্যান্ড্রয়েড অ্যাপ", "Video guide and Android app"),
    say: S(
      "নিচে আছে এই ভিডিও নির্দেশিকা, আর অ্যান্ড্রয়েড অ্যাপ ডাউনলোডের বোতাম। কীভাবে ইনস্টল করবেন, সেই ধাপগুলোও এখানেই লেখা আছে।",
      "Further down you will find this video guide and the button to download the Android app. The installation steps are written right here too.",
    ),
    run: async (p) => {
      await smoothScrollTo(p, "#android-title", 160);
      await sleep(1200);
      await p.locator("#android-title").locator("xpath=..").locator("summary").click();
      await sleep(1500);
    },
  },
  {
    cap: S("AI সহায়ক — ভিজিটরের জন্য", "AI assistant for visitors"),
    say: S(
      "ডান কোণের সহায়তা বোতামে আছে AI সহায়ক। ভর্তি, বেতন, ছুটি বা যোগাযোগ নিয়ে প্রশ্ন করুন, উত্তর আসে স্কুলের আসল তথ্য থেকে।",
      "The help button in the corner opens the AI assistant. Ask about admission, fees, holidays or how to reach the school, and the answer comes from the school's real data.",
    ),
    run: async (p) => {
      await p.getByRole("button", { name: L.openChat }).click();
      await sleep(1200);
      await askChat(p, () => p.getByRole("button", { name: L.suggestion }).first().click());
      await sleep(2500);
    },
  },
  {
    cap: S("লগইন ও ডেমো অ্যাকাউন্ট", "Sign in and demo accounts"),
    say: S(
      "লগইন পাতায় নিজের ইউজারনেম আর পাসওয়ার্ড দিয়ে ঢুকবেন। ঘুরে দেখার জন্য নিচে প্রতিটি ভূমিকার ডেমো অ্যাকাউন্ট আছে, এক ক্লিকেই ঢোকা যায়।",
      "On the sign-in page you use your own username and password. To look around, there is a demo account for every role below, one click each.",
    ),
    run: async (p) => {
      await p.goto(SITE + "/login");
      await sleep(1500);
      await smoothScrollTo(p, "#demo", 40);
    },
  },
  {
    cap: S("প্রধান শিক্ষকের ড্যাশবোর্ড", "Headmaster dashboard"),
    say: S(
      "প্রধান শিক্ষকের ড্যাশবোর্ডে শিক্ষার্থী, শিক্ষক আর সেকশনের মোট সংখ্যা দেখা যায়, আর কোন শিক্ষক কোন ক্লাসের ক্লাস টিচার, সেটাও। উপরের হলুদ ব্যানার জানায় এটি একটি ডেমো অ্যাকাউন্ট।",
      "The headmaster sees the total number of students, teachers and sections, and which teacher is class teacher of which class. The yellow banner shows that this is a demo account.",
    ),
    run: async (p) => demoLogin(p, L.roles.hm),
  },
  {
    cap: S("শিক্ষার্থী ও শিক্ষক যোগ করা", "Adding students and teachers"),
    say: S(
      "প্রধান শিক্ষক আর অ্যাডমিন ‘শিক্ষার্থী ও শিক্ষক’ পাতা থেকে নতুন শিক্ষার্থী ভর্তি করেন। নাম, শ্রেণি আর অভিভাবকের ফোন দিলেই শিক্ষার্থী আর অভিভাবকের লগইন নিজে থেকে তৈরি হয়। প্রথম লগইনে তাঁরা নিজের পাসওয়ার্ড দেন।",
      "The headmaster and the admin enrol students from the Students and teachers page. Enter a name, a class and the guardian's phone, and sign-ins for the student and the guardian are created automatically. At first sign-in they set their own password.",
    ),
    run: async (p) => {
      await p.getByRole("link", { name: L.people, exact: true }).first().click();
      await p.waitForURL(/\/dashboard\/people/);
      await sleep(2500);
      await p.goto(SITE + "/dashboard/people/add");
      await sleep(1500);
      await smoothScrollTo(p, "fieldset", 160);
    },
  },
  {
    cap: S("Excel থেকে পুরো ক্লাস একসাথে", "A whole class from Excel"),
    say: S(
      "পুরো ক্লাসের তালিকা Excel-এ পূরণ করে একবারে আমদানি করা যায়। সংরক্ষণের আগে প্রতিটি সারি যাচাই হয়, আর কোথায় ভুল আছে, যেমন শ্রেণি মেলেনি, সেটা দেখিয়ে দেয়।",
      "A whole class list can be filled in Excel and imported at once. Every row is checked before saving, and mistakes such as an unknown class are pointed out.",
    ),
    run: async (p) => {
      await p.getByRole("link", { name: L.importTab }).click();
      await p.waitForURL(/import/);
      await sleep(1200);
      const csv = "\uFEFFনাম,শ্রেণি,শাখা,রোল,অভিভাবকের ফোন\r\nরাফি হাসান,8,A,,01711000001\r\nনুসরাত জাহান,8,A,,01711000002\r\nতানিয়া আক্তার,9,A,,01711000003\r\nভুল সারি,42,A,,\r\n";
      await p.getByLabel(L.csvFile).setInputFiles({ name: "class-8.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
      await sleep(1200);
      await p.getByRole("button", { name: L.check }).click();
      await sleep(2500);
      await smoothScrollTo(p, "section[aria-label]", 120);
    },
  },
  {
    cap: S("সহায়তা ইনবক্স", "Support inbox"),
    say: S(
      "সহায়তা পাতায় আসে অভিভাবক আর শিক্ষার্থীদের সেই প্রশ্নগুলো, যেগুলোর উত্তর AI দিতে পারেনি। এখান থেকেই উত্তর দেওয়া আর প্রশ্ন বন্ধ করা যায়।",
      "The support page collects the questions from guardians and students that the AI could not answer. Staff reply to them and close them from here.",
    ),
    run: async (p) => {
      await p.goto(SITE + "/dashboard/headmaster/support");
      await p.waitForURL(/support/);
      await sleep(1500);
      await smoothScrollTo(p, "main", 200);
    },
  },
  {
    cap: S("শিক্ষক ও ক্লাস টিচার", "Teacher and class teacher"),
    say: S(
      "শিক্ষকের প্যানেলে দেখা যায় তিনি কোন ক্লাসে কোন বিষয় পড়ান, আর কোন সেকশনের ক্লাস টিচার, সেখানে কতজন শিক্ষার্থী।",
      "A teacher's panel shows which subjects they teach in which classes, and the section they are class teacher of, with its number of students.",
    ),
    run: async (p) => demoLogin(p, L.roles.teacher, true),
  },
  {
    cap: S("হিসাব শাখা", "Accounts office"),
    say: S(
      "হিসাব শাখার প্যানেলে শিক্ষার্থীদের সারসংক্ষেপ থাকে। বেতন আর বকেয়া নিয়ে যত প্রশ্ন, সেগুলো এদের সহায়তা পাতায় আসে।",
      "The accounts panel gives a summary of the students, and every question about fees and dues lands in their support page.",
    ),
    run: async (p) => demoLogin(p, L.roles.acc, true),
  },
  {
    cap: S("শিক্ষার্থীর প্যানেল ও সহায়ক", "Student panel and assistant"),
    say: S(
      "শিক্ষার্থী নিজের ক্লাস, রোল আর অভিভাবকের তথ্য দেখে। সহায়ককে জিজ্ঞেস করলে নিজের বকেয়া, হাজিরা বা ফলাফলের উত্তর সাথে সাথে পাওয়া যায়।",
      "Students see their class, roll number and guardian. Asking the assistant gives an instant answer about their own dues, attendance or results.",
    ),
    run: async (p) => {
      await demoLogin(p, L.roles.student, true);
      await p.getByRole("button", { name: L.openChat }).click();
      await sleep(800);
      await askChat(p, async () => {
        await p.getByLabel(L.input).pressSequentially(L.duesQ, { delay: 60 });
        await p.getByRole("button", { name: L.send, exact: true }).click();
      });
      await sleep(2500);
    },
  },
  {
    cap: S("অভিভাবকের প্যানেল", "Guardian panel"),
    say: S(
      "অভিভাবক এক জায়গায় সব সন্তানের তথ্য দেখেন। সহায়তা পাতায় নিজের পাঠানো প্রশ্ন আর স্কুলের উত্তরও দেখা যায়।",
      "Guardians see all their children in one place. Their support page lists the questions they sent and the school's replies.",
    ),
    run: async (p) => {
      await demoLogin(p, L.roles.guardian, true);
      await sleep(3500);
      await p.getByRole("link", { name: L.support, exact: true }).click();
      await sleep(1500);
    },
  },
  {
    cap: S("ফি ও পেমেন্ট", "Fees and payment"),
    say: S(
      "ফি ও পেমেন্ট পাতায় প্রতিটি সন্তানের ইনভয়েস, পরিশোধ আর বকেয়া দেখা যায়। বকেয়া থাকলে অ্যাডমিট কার্ড আর রেজাল্ট বন্ধ থাকে। এখান থেকেই অনলাইনে পরিশোধ করা যায়।",
      "The Fees and payment page shows every child's invoices, payments and dues. While anything is due, the admit card and result stay locked. Payment can be made online right here.",
    ),
    run: async (p) => {
      await p.getByRole("link", { name: L.fees, exact: true }).click();
      await p.waitForURL(/\/dashboard\/fees/);
      await sleep(3000);
      await p.getByRole("button", { name: L.pay }).first().evaluate((el) => el.scrollIntoView({ block: "center", behavior: "smooth" }));
      await sleep(1500);
    },
  },
  {
    cap: S("SSLCommerz দিয়ে অনলাইন পেমেন্ট", "Online payment with SSLCommerz"),
    say: S(
      "পরিশোধ বোতাম চাপলে SSLCommerz-এর নিরাপদ পেমেন্ট পাতা খোলে। বিকাশ, নগদ, কার্ড বা নেট ব্যাংকিং, যেকোনো একটা বেছে নিন। এখানে স্যান্ডবক্স চলছে, তাই আসল টাকা কাটে না।",
      "The pay button opens SSLCommerz's secure payment page. Choose bKash, Nagad, a card or net banking. This is the sandbox, so no real money is taken.",
    ),
    run: async (p) => {
      await p.getByRole("button", { name: L.pay }).first().click();
      await p.waitForURL(/sslcommerz\.com/, { timeout: 45000, waitUntil: "commit" });
      await sleep(2500);
      await p.evaluate((c) => { localStorage.setItem("__cap", c); localStorage.setItem("__step", "17/20"); window.__drawCap?.(); }, S("SSLCommerz দিয়ে অনলাইন পেমেন্ট", "Online payment with SSLCommerz")).catch(() => {});
      await sleep(3500);
      await gwTab(p, /mobile banking/i, 640);
      await sleep(4000);
    },
  },
  {
    cap: S("পরিশোধের পর লক খুলে যায়", "After paying, the lock opens"),
    say: S(
      "পরিশোধ শেষে সাইটে ফিরে রসিদ নম্বর দেখায়। সার্ভার SSLCommerz-এর কাছে লেনদেন যাচাই করেই রসিদ তৈরি করে, বকেয়া শূন্য হয়, আর অ্যাডমিট কার্ড ও রেজাল্ট নিজে থেকে খুলে যায়। বাতিল করলে সেটাও জানিয়ে দেয়।",
      "After paying you return to the site with a receipt number. The server confirms the transaction with SSLCommerz before making the receipt, the dues drop to zero, and the admit card and result unlock by themselves. A cancelled payment is reported too.",
    ),
    run: async (p) => {
      // Cancel this demo attempt on the gateway page; it sends us back with the outcome.
      await gwCancel(p);
      await p.waitForURL(/\/dashboard\/fees/, { timeout: 30000 }).catch(() => {});
      await p.evaluate((c) => { localStorage.setItem("__cap", c); localStorage.setItem("__step", "18/20"); window.__drawCap?.(); }, S("পরিশোধের পর লক খুলে যায়", "After paying, the lock opens")).catch(() => {});
      await smoothScrollTo(p, "body", 0);
      await sleep(4000);
    },
  },
  {
    cap: S("সার্ভার জাগার পাতা", "Wake-up screen"),
    say: S(
      "ফ্রি সার্ভার কিছুক্ষণ অব্যবহৃত থাকলে ঘুমিয়ে পড়ে। তখন এই ঘুমন্ত ভালুকের পাতা আসে, আর সার্ভার জাগলেই নিজে থেকে আপনার পাতায় নিয়ে যায়।",
      "On the free plan the server sleeps after a while. Then this sleeping bear appears, and as soon as the server is awake it takes you to your page by itself.",
    ),
    run: async (p) => {
      await logout(p);
      await p.route("**/api/wake", (r) => r.fulfill({ json: { server: false, ai: false } }));
      await p.goto(SITE + "/wake?next=/");
      await sleep(5500);
      await p.unroute("**/api/wake");
    },
  },
  {
    cap: S("ধন্যবাদ!", "Thank you!"),
    say: S(
      "এই ছিল স্কুল ERP-এর পুরো ঘোরা। এখনই ডেমো অ্যাকাউন্টে ঢুকে নিজে ঘুরে দেখুন। ধন্যবাদ!",
      "That was a full tour of School ERP. Open a demo account and explore it yourself. Thank you!",
    ),
    run: async (p) => {
      await p.goto(SITE + "/");
    },
  },
];

// ---- helpers ----
// SSLCommerz checkout (sandbox): switch a tab, or cancel the attempt. The modal sits at the top centre of a 1280-wide page.
async function gwTab(p, name, x) {
  const t = p.getByText(name).first();
  if (await t.isVisible().catch(() => false)) await t.click().catch(() => p.mouse.click(x, 232));
  else await p.mouse.click(x, 232);
}
async function gwCancel(p) {
  await p.mouse.click(786, 80).catch(() => {});
  const yes = p.getByRole("button", { name: /Yes, Cancel/i });
  await yes.waitFor({ timeout: 4000 }).catch(() => {});
  await yes.click({ timeout: 4000 }).catch(() => {});
}
async function smoothScrollTo(p, sel, offset) {
  await p.evaluate(
    ([s, o]) => {
      const el = document.querySelector(s);
      const y = el ? el.getBoundingClientRect().top + window.scrollY - o : 0;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    },
    [sel, offset],
  );
  await sleep(1400);
}
async function askChat(p, doAsk) {
  const msgs = p.getByTestId("chat-messages").locator('[data-role="assistant"]');
  const before = await msgs.count();
  await doAsk();
  await p.waitForFunction(
    (n) => document.querySelectorAll('[data-testid="chat-messages"] [data-role="assistant"]').length > n,
    before,
    { timeout: 45000 },
  ).catch(() => {});
}
async function logout(p) {
  const b = p.getByRole("button", { name: L.logout });
  if (await b.count()) {
    await b.click();
    await p.waitForURL(/\/login/).catch(() => {});
  }
}
async function demoLogin(p, role, fromDashboard = false) {
  if (fromDashboard) await logout(p);
  if (!p.url().includes("/login")) await p.goto(SITE + "/login");
  await smoothScrollTo(p, "#demo", 40);
  await p.getByRole("button", { name: L.enterAs(role), exact: true }).click();
  await p.waitForURL(/\/dashboard\//, { timeout: 60000 });
  await sleep(1200);
}

// Caption bar, step chip and a visible cursor, re-drawn after every navigation.
const overlay = () => {
  const draw = () => {
    if (!document.body) return;
    let c = document.getElementById("__cap");
    if (!c) {
      c = document.createElement("div");
      c.id = "__cap";
      c.style.cssText =
        "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483647;max-width:86%;display:flex;align-items:center;gap:12px;padding:10px 18px;border-radius:14px;background:rgba(7,46,39,.92);color:#fff;font:600 21px/1.35 system-ui,'Noto Sans Bengali',sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);border:1px solid rgba(233,162,59,.55);pointer-events:none";
      document.body.appendChild(c);
    }
    const cap = localStorage.getItem("__cap") || "";
    const step = localStorage.getItem("__step") || "";
    c.innerHTML = cap
      ? `<span style="background:#e9a23b;color:#2b1a00;border-radius:999px;padding:2px 10px;font-size:15px;white-space:nowrap">${step}</span><span>${cap}</span>`
      : "";
    c.style.display = cap ? "flex" : "none";
    let k = document.getElementById("__cur");
    if (!k) {
      k = document.createElement("div");
      k.id = "__cur";
      k.style.cssText =
        "position:fixed;left:-50px;top:-50px;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(233,162,59,.55);border:2px solid #fff;box-shadow:0 0 0 2px rgba(15,92,77,.6);z-index:2147483647;pointer-events:none;transition:transform .15s";
      document.body.appendChild(k);
      addEventListener("mousemove", (e) => { k.style.left = e.clientX + "px"; k.style.top = e.clientY + "px"; }, true);
      addEventListener("mousedown", () => { k.style.transform = "scale(1.8)"; setTimeout(() => (k.style.transform = ""), 220); }, true);
    }
  };
  window.__drawCap = draw;
  document.addEventListener("DOMContentLoaded", draw);
  setInterval(draw, 700);
};

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", ...opts });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${r.stderr?.slice(-800)}`);
  return r;
}
function duration(file) {
  const r = spawnSync(FFMPEG, ["-i", file, "-f", "null", "-"], { encoding: "utf8" });
  const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(r.stderr);
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0;
}

// ---- 1. voice-over ----
const audio = scenes.map((s, i) => {
  const f = path.join(WORK, `say-${String(i).padStart(2, "0")}.mp3`);
  if (!fs.existsSync(f) || duration(f) < 0.5 || process.env.FRESH_TTS) {
    // The free TTS service sometimes drops a request: retry a few times.
    for (let attempt = 1; ; attempt++) {
      try {
        run(PY, ["-m", "edge_tts", "--voice", VOICE, "--rate", "+4%", "--text", s.say, "--write-media", f + ".part.mp3"]);
        if (duration(f + ".part.mp3") < 0.5) throw new Error("empty audio");
        fs.renameSync(f + ".part.mp3", f);
        break;
      } catch (e) {
        if (attempt >= 6) throw e;
        spawnSync(process.execPath, ["-e", `setTimeout(()=>{}, ${attempt * 3000})`]);
      }
    }
  }
  return { file: f, dur: duration(f) };
});
console.log("voice-over total", audio.reduce((a, b) => a + b.dur, 0).toFixed(1), "s");

// ---- 2. wake the live site, then record ----
for (let i = 0; i < 20; i++) {
  const ok = await fetch(SITE + "/api/health").then((r) => r.json()).then((j) => j.backend?.db === "up").catch(() => false);
  if (ok) break;
  await sleep(6000);
}
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
  recordVideo: { dir: WORK, size: { width: 1280, height: 720 } },
  locale: lang === "bn" ? "bn-BD" : "en-US",
});
const host = new URL(SITE).hostname;
await ctx.addCookies([
  { name: "erp_lang", value: lang, domain: host, path: "/" },
  { name: "erp_theme", value: "light", domain: host, path: "/" },
  { name: "erp_awake", value: "1", domain: host, path: "/" },
]);
await ctx.addInitScript(overlay);
const page = await ctx.newPage();
const t0 = Date.now();
const starts = [];
for (const [i, s] of scenes.entries()) {
  const start = (Date.now() - t0) / 1000;
  starts.push(start);
  await page.evaluate(
    ([c, st]) => {
      localStorage.setItem("__cap", c);
      localStorage.setItem("__step", st);
      window.__drawCap?.();
    },
    [s.cap, `${i + 1}/${scenes.length}`],
  ).catch(() => {});
  const steps = s.run(page).catch((e) => console.warn(`scene ${i + 1}:`, e.message.split("\n")[0]));
  await Promise.all([steps, sleep(audio[i].dur * 1000 + 700)]);
  await page.evaluate(([c, st]) => { localStorage.setItem("__cap", c); localStorage.setItem("__step", st); window.__drawCap?.(); }, [s.cap, `${i + 1}/${scenes.length}`]).catch(() => {});
}
await sleep(1500);
const end = (Date.now() - t0) / 1000;
const video = page.video();
await ctx.close();
await browser.close();
const webm = await video.path();

// ---- 3. mix voice-over onto the recording and encode for the web ----
const s0 = starts[0];
const inputs = ["-ss", s0.toFixed(2), "-t", (end - s0).toFixed(2), "-i", webm];
const filters = [];
audio.forEach((a, i) => {
  inputs.push("-i", a.file);
  const ms = Math.round((starts[i] - s0 + 0.35) * 1000);
  filters.push(`[${i + 1}:a]adelay=${ms}|${ms}[a${i}]`);
});
filters.push(`${audio.map((_, i) => `[a${i}]`).join("")}amix=inputs=${audio.length}:normalize=0,volume=1.1[aout]`);
const mp4 = path.join(OUT, `tutorial-${lang}.mp4`);
run(FFMPEG, [
  "-y", ...inputs, "-filter_complex", filters.join(";"), "-map", "0:v", "-map", "[aout]",
  "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-pix_fmt", "yuv420p", "-r", "25",
  "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", "-shortest", mp4,
]);
run(FFMPEG, ["-y", "-ss", "3", "-i", mp4, "-frames:v", "1", "-q:v", "4", path.join(OUT, `tutorial-${lang}-poster.jpg`)]);
const segs = starts.map((s) => +(s - s0 + 0.35).toFixed(2));
fs.writeFileSync(path.join(WORK, "segments.json"), JSON.stringify(segs));
console.log(JSON.stringify({ lang, seconds: +(end - s0).toFixed(1), mb: +(fs.statSync(mp4).size / 1e6).toFixed(1), segments: segs }));
