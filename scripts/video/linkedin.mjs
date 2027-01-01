// Builds the ~2½-minute LinkedIn promo video (1080×1350, captions burned in, English voice-over).
//
//   FFMPEG=/path/to/ffmpeg node scripts/video/linkedin.mjs
//
// Output: .video-work/linkedin/school-erp-linkedin.mp4 (not served by the site; attach it to a GitHub Release).
// Needs the same tools as record-tutorial.mjs (Playwright Chromium, ffmpeg, edge-tts).
import { chromium } from "@playwright/test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const SITE = process.env.SITE ?? "https://school-erp-frontend-lvyo.onrender.com";
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
const PY = process.env.PYTHON ?? "python";
const VOICE = "en-US-AndrewNeural";
const W = 1080, H = 1350, FPS = 30;
const CLIP = { x: 40, y: 330, w: 1000, h: 625 }; // where live-site footage sits on the card
const WORK = path.resolve(".video-work/linkedin");
fs.mkdirSync(WORK, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// kind: "card" (full-frame design) or "clip" (live-site footage framed on a branded card)
const segments = [
  {
    kind: "card", min: 4.5, tag: "", title: "School ERP", sub: "A school management platform built for Bangladeshi schools",
    say: "Meet School ERP, a school management platform built for Bangladeshi schools.", hero: true,
  },
  {
    kind: "card", min: 6, tag: "THE PROBLEM", title: "Fees on paper. Results in Excel. Notices on WhatsApp.",
    sub: "One platform now runs the whole school — website, academics, fees and results.",
    say: "Fees on paper, results in spreadsheets, notices scattered everywhere. School ERP brings the whole school onto one platform.",
  },
  {
    kind: "clip", min: 8, tag: "BANGLA • ENGLISH • DARK MODE", title: "Made for everyone",
    sub: "Switch language and theme in one click — every page, remembered per device.",
    say: "Every page works in Bangla and English, in light or dark mode, on a phone or a desktop, and your choice is remembered.",
    lang: "bn",
    run: async (p) => {
      await p.goto(SITE + "/");
      await sleep(1200);
      await p.getByRole("button", { name: "EN", exact: true }).click();
      await sleep(2500);
      await p.getByTestId("theme-toggle").click();
      await sleep(2500);
      await p.getByRole("button", { name: "বাং", exact: true }).click();
      await sleep(2000);
    },
  },
  {
    kind: "clip", min: 11, tag: "ROLE-BASED DASHBOARDS", title: "A panel for every role",
    sub: "Headmaster, teachers, class teachers, accounts, students and guardians — each sees only what is theirs.",
    say: "The headmaster, teachers, class teachers, the accounts office, students and guardians each get their own panel. Everyone sees only what is theirs, and every rule is checked on the server, not just hidden in the page.",
    run: async (p) => {
      await demo(p, "Headmaster");
      await sleep(3000);
      await p.getByRole("button", { name: "Sign out" }).click();
      await p.waitForURL(/\/login/);
      await demo(p, "Teacher");
      await sleep(2500);
    },
  },
  {
    kind: "clip", min: 14, tag: "ADMISSIONS", title: "Enrol a whole class in minutes",
    sub: "Type one student, or import the class list from Excel — every row is checked before anything is saved.",
    say: "The headmaster or admin enrols students one by one, or imports a whole class list from Excel. Every row is checked before anything is saved, and wrong rows are pointed out. Student and guardian sign-ins are created automatically, and each person sets their own password at first sign-in.",
    run: async (p) => {
      await demo(p, "Headmaster");
      await p.goto(SITE + "/dashboard/people");
      await sleep(2500);
      await p.goto(SITE + "/dashboard/people/import");
      await sleep(1200);
      const csv = "\uFEFFName,Class,Section,Roll,Guardian phone\r\nRafi Hasan,8,A,,01711000001\r\nNusrat Jahan,8,A,,01711000002\r\nTania Akter,9,A,,01711000003\r\nWrong row,42,A,,\r\n";
      await p.getByLabel("CSV file").setInputFiles({ name: "class-8.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
      await sleep(1500);
      await p.getByRole("button", { name: /Check the list/ }).click();
      await sleep(2500);
      await p.evaluate(() => document.querySelector("section[aria-label]")?.scrollIntoView({ behavior: "smooth", block: "start" }));
      await sleep(4000);
    },
  },
  {
    kind: "clip", min: 9, tag: "AI ASSISTANT", title: "Answers in Bangla, from live data",
    sub: "Dues, attendance, results, admission — and a hand-off to staff when it can't answer.",
    say: "A built-in AI assistant answers in Bangla or English from live school data, and hands over to staff when it cannot answer.",
    lang: "bn",
    run: async (p) => {
      await demo(p, "শিক্ষার্থী", "bn");
      await p.getByRole("button", { name: "সহায়তা চ্যাট খুলুন" }).click();
      await sleep(700);
      await p.getByLabel("আপনার প্রশ্ন").pressSequentially("আমার বকেয়া কত?", { delay: 70 });
      await p.getByRole("button", { name: "পাঠান", exact: true }).click();
      await p.waitForFunction(
        () => document.querySelectorAll('[data-testid="chat-messages"] [data-role="assistant"]').length > 1,
        null, { timeout: 45000 },
      ).catch(() => {});
      await sleep(3000);
    },
  },
  {
    kind: "card", min: 7, tag: "THE RULE THAT RUNS ITSELF", title: "Dues auto-lock",
    sub: "Unpaid fees → admit card and result stay locked.\nFees cleared → both unlock instantly. No staff action needed.",
    say: "And the rule every school wants: if fees are unpaid, the admit card and result stay locked. Once dues are cleared, they unlock automatically.",
    lock: true,
  },
  {
    kind: "clip", min: 11, tag: "FEES & PAYMENT", title: "Every invoice, for every child",
    sub: "Guardians see each child's invoices, payments, dues and lock status on one page.",
    say: "Students and guardians now have a Fees and payment page. A guardian sees every child's invoices, what has been paid, what is still due, and whether the admit card is locked.",
    run: async (p) => {
      await demo(p, "Guardian");
      await p.goto(SITE + "/dashboard/fees");
      await sleep(2500);
      await p.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
      await sleep(3500);
      await p.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
      await sleep(3000);
    },
  },
  {
    kind: "clip", min: 12, tag: "NEW • SSLCOMMERZ", title: "Pay online with SSLCommerz", vp: { width: 880, height: 550 },
    sub: "One click opens the SSLCommerz checkout. Running in the sandbox — no real money moves.",
    say: "And dues can now be paid online through SSLCommerz, Bangladesh's largest payment gateway. One click opens the secure checkout, with bKash, Nagad, cards and internet banking. The live demo runs in the sandbox, so no real money moves.",
    run: async (p) => {
      await demo(p, "Guardian");
      await p.goto(SITE + "/dashboard/fees");
      await sleep(1500);
      const pay = p.getByRole("button", { name: /^Pay ৳/ }).first();
      await pay.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "smooth" }));
      await sleep(1500);
      await pay.click();
      await p.waitForURL(/sslcommerz\.com/, { timeout: 45000, waitUntil: "commit" });
      await sleep(2500);
      await sleep(3500);
      await gwTab(p, /mobile banking/i, 640);
      await sleep(4000);
      await gwTab(p, /net banking/i, 754);
      await sleep(3000);
      // leave the gateway cleanly: cancel this demo attempt
      await gwCancel(p);
      await p.waitForURL(/\/dashboard\/fees/, { timeout: 20000 }).catch(() => {});
    },
    cutEnd: 3, // the cancel click happens after the footage we keep
  },
  {
    kind: "card", min: 12, tag: "SECURE BY DESIGN", title: "A payment counts only when the gateway confirms it",
    sub: "", flow: true,
    say: "Security matters here. The browser's word is never trusted. The server asks SSLCommerz directly to confirm the transaction, the amount and the currency. Only then is a receipt created, the dues drop, and the lock opens by itself. Each payment is recorded exactly once, even if the gateway calls back twice.",
  },
  {
    kind: "clip", min: 6, tag: "ANDROID APP", title: "On the web and on Android",
    sub: "A signed Android app, downloadable straight from the website.",
    say: "It runs on the web and as a signed Android app, downloadable straight from the website.",
    run: async (p) => {
      await p.goto(SITE + "/");
      await sleep(800);
      await p.evaluate(() => document.querySelector("#android-title")?.scrollIntoView({ behavior: "smooth", block: "center" }));
      await sleep(3500);
    },
  },
  {
    kind: "card", min: 7, tag: "TECH STACK", title: "Built with a modern, tested stack",
    sub: "", stack: true,
    say: "Built with Next.js, Express, Prisma and PostgreSQL, SSLCommerz for payments, automated tests for every feature, and a CI/CD pipeline that only deploys code that passes.",
  },
  {
    kind: "card", min: 6, tag: "TRY IT LIVE", title: "Open a demo account in one click", sub: "", end: true,
    say: "Try it live: open a demo account in one click, and even pay a sandbox fee yourself. Link in the post.",
  },
];

// ---------- helpers ----------
function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`${path.basename(cmd)} failed: ${r.stderr?.slice(-1200)}`);
  return r;
}
function duration(file) {
  const r = spawnSync(FFMPEG, ["-i", file, "-f", "null", "-"], { encoding: "utf8" });
  const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(r.stderr);
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0;
}
function tts(text, file) {
  if (fs.existsSync(file) && duration(file) > 0.5) return;
  for (let a = 1; ; a++) {
    try {
      run(PY, ["-m", "edge_tts", "--voice", VOICE, "--rate", "+6%", "--text", text, "--write-media", file + ".part.mp3"]);
      if (duration(file + ".part.mp3") < 0.5) throw new Error("empty audio");
      fs.renameSync(file + ".part.mp3", file);
      return;
    } catch (e) {
      if (a >= 6) throw e;
      spawnSync(process.execPath, ["-e", `setTimeout(()=>{}, ${a * 3000})`]);
    }
  }
}
// SSLCommerz checkout (sandbox): switch a tab, or cancel the attempt. The modal sits at the top centre of the page.
const mid = (p) => (p.viewportSize()?.width ?? 1280) / 2;
async function gwTab(p, name, x) {
  const at = () => p.mouse.click(mid(p) + (x - 640), 232);
  const t = p.getByText(name).first();
  if (await t.isVisible().catch(() => false)) await t.click().catch(at);
  else await at();
}
async function gwCancel(p) {
  await p.mouse.click(mid(p) + 146, 80).catch(() => {});
  const yes = p.getByRole("button", { name: /Yes, Cancel/i });
  await yes.waitFor({ timeout: 4000 }).catch(() => {});
  await yes.click({ timeout: 4000 }).catch(() => {});
}
async function demo(p, role, lang = "en") {
  if (!p.url().includes("/login")) await p.goto(SITE + "/login");
  await p.evaluate(() => document.querySelector("#demo")?.scrollIntoView({ block: "start" }));
  const name = lang === "bn" ? `${role} হিসেবে ডেমোতে ঢুকুন` : `Enter the demo as ${role}`;
  await p.getByRole("button", { name, exact: true }).click();
  await p.waitForURL(/\/dashboard\//, { timeout: 60000 });
  await sleep(1000);
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>");
function cardHtml(s, i) {
  const base = `
  <style>
    *{box-sizing:border-box;margin:0}
    body{width:${W}px;height:${H}px;overflow:hidden;font-family:'Segoe UI',system-ui,'Nirmala UI',sans-serif;color:#fffdf8;
      background:radial-gradient(900px 600px at 90% -5%,rgba(233,162,59,.35),transparent 60%),
                 radial-gradient(800px 700px at -10% 110%,rgba(76,194,154,.28),transparent 60%),
                 linear-gradient(160deg,#0f5c4d 0%,#0a3f35 55%,#06251f 100%);}
    .dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.08) 1.4px,transparent 1.4px);background-size:26px 26px}
    .bar{position:absolute;top:0;left:0;right:0;height:10px;background:linear-gradient(90deg,#0f5c4d,#e9a23b,#0f5c4d)}
    .brand{position:absolute;top:44px;left:56px;display:flex;align-items:center;gap:14px;font-weight:700;font-size:30px}
    .logo{width:54px;height:54px;border-radius:16px;background:#fffdf8;color:#0f5c4d;display:grid;place-items:center;font-size:30px;font-weight:800;box-shadow:0 0 0 4px rgba(233,162,59,.7)}
    .tag{display:inline-block;padding:8px 18px;border-radius:999px;background:#e9a23b;color:#2b1a00;font-weight:800;font-size:24px;letter-spacing:.08em}
    h1{font-size:66px;line-height:1.08;font-weight:800;margin-top:22px}
    p.sub{font-size:34px;line-height:1.35;color:rgba(255,253,248,.86);margin-top:22px}
    .step{position:absolute;right:56px;top:54px;font-size:24px;color:rgba(255,253,248,.7)}
  </style>
  <div class="dots"></div><div class="bar"></div>
  <div class="brand"><div class="logo">S</div>School ERP</div>
  <div class="step">${i}/${segments.length}</div>`;
  if (s.kind === "clip") {
    return base + `
    <div style="position:absolute;left:56px;right:56px;top:140px">
      <span class="tag">${esc(s.tag)}</span><h1 style="font-size:54px">${esc(s.title)}</h1></div>
    <div style="position:absolute;left:${CLIP.x - 10}px;top:${CLIP.y - 10}px;width:${CLIP.w + 20}px;height:${CLIP.h + 20}px;border-radius:22px;background:#e9a23b;box-shadow:0 30px 80px rgba(0,0,0,.45)"></div>
    <div style="position:absolute;left:56px;right:56px;top:${CLIP.y + CLIP.h + 50}px"><p class="sub" style="font-size:36px">${esc(s.sub)}</p></div>`;
  }
  let body = "";
  if (s.hero) {
    body = `<div style="position:absolute;left:56px;right:56px;top:360px">
      <div style="font-size:150px;line-height:1;font-weight:900;letter-spacing:-.02em">School <span style="color:#e9a23b">ERP</span></div>
      <p class="sub" style="font-size:44px;margin-top:36px">${esc(s.sub)}</p>
      <div style="margin-top:70px;display:flex;flex-wrap:wrap;gap:16px;font-size:30px">
        ${["Website", "Dashboards", "Admissions", "Fees & dues", "Online payment", "Exams & results", "AI assistant", "Android"].map((x) => `<span style="padding:12px 22px;border-radius:14px;background:rgba(255,253,248,.1);border:1px solid rgba(233,162,59,.6)">${x}</span>`).join("")}
      </div><p class="sub" style="margin-top:60px;font-size:40px">স্কুল ম্যানেজমেন্ট ইআরপি</p></div>`;
  } else if (s.lock) {
    body = `<div style="position:absolute;left:56px;right:56px;top:220px"><span class="tag">${esc(s.tag)}</span><h1 style="font-size:96px">${esc(s.title)}</h1></div>
      <div style="position:absolute;left:56px;right:56px;top:520px;display:grid;grid-template-columns:1fr 1fr;gap:28px">
        <div style="border-radius:26px;padding:34px;background:rgba(53,22,26,.75);border:2px solid #ff8a8a"><div style="font-size:90px">🔒</div><div style="font-size:40px;font-weight:800;margin-top:14px">Dues unpaid</div><div style="font-size:30px;margin-top:10px;color:#ffd0d0">Admit card &amp; result locked</div></div>
        <div style="border-radius:26px;padding:34px;background:rgba(13,42,31,.8);border:2px solid #5ee29a"><div style="font-size:90px">✅</div><div style="font-size:40px;font-weight:800;margin-top:14px">Dues cleared</div><div style="font-size:30px;margin-top:10px;color:#b5f5d0">Unlocked automatically</div></div>
      </div>
      <div style="position:absolute;left:56px;right:56px;top:930px"><p class="sub" style="font-size:38px">No staff action. Checked by the server on every request.</p></div>`;
  } else if (s.flow) {
    const steps = [
      ["💳", "Guardian taps Pay", "Invoice and amount checked — no overpaying"],
      ["🏦", "SSLCommerz checkout", "bKash · Nagad · cards · internet banking"],
      ["🛡️", "Server-side validation", "Transaction id, amount and currency confirmed with SSLCommerz"],
      ["🧾", "Receipt, exactly once", "Dues drop, admit card and result unlock"],
    ];
    body = `<div style="position:absolute;left:56px;right:56px;top:170px"><span class="tag">${esc(s.tag)}</span><h1 style="font-size:60px">${esc(s.title)}</h1>
      <div style="margin-top:46px;display:grid;gap:14px">${steps.map(([ic, t, d], k) => `
        <div style="display:flex;gap:26px;align-items:center;padding:24px 28px;border-radius:20px;background:rgba(255,253,248,.08);border:1px solid rgba(233,162,59,.45)">
          <div style="font-size:60px;width:80px;text-align:center">${ic}</div>
          <div><div style="font-size:24px;color:#e9a23b;font-weight:800">STEP ${k + 1}</div><div style="font-size:38px;font-weight:800">${t}</div><div style="font-size:28px;color:rgba(255,253,248,.82);margin-top:4px">${d}</div></div></div>`).join("")}</div>
      <p class="sub" style="font-size:30px;margin-top:30px">Fake “success” messages are ignored. Demo payments reset after 30 minutes.</p></div>`;
  } else if (s.stack) {
    const rows = [
      ["Frontend", "Next.js 15 · React 19 · TypeScript · Tailwind CSS"],
      ["Backend", "Node.js · Express 5 · Prisma · PostgreSQL (Neon)"],
      ["AI", "Gemini with a rules fallback — private data never sent"],
      ["Payments", "SSLCommerz with server-side validation"],
      ["Quality", "Vitest · Supertest · Playwright end-to-end tests"],
      ["Delivery", "GitHub Actions CI/CD → auto-deploy on Render"],
      ["Mobile", "Native Android app (signed APK)"],
    ];
    body = `<div style="position:absolute;left:56px;right:56px;top:190px"><span class="tag">${esc(s.tag)}</span><h1 style="font-size:64px">${esc(s.title)}</h1>
      <div style="margin-top:44px;display:grid;gap:18px">${rows.map(([k, v]) => `<div style="display:flex;gap:24px;align-items:center;padding:22px 26px;border-radius:18px;background:rgba(255,253,248,.08);border:1px solid rgba(255,253,248,.16)"><span style="min-width:180px;color:#e9a23b;font-weight:800;font-size:30px">${k}</span><span style="font-size:32px">${v}</span></div>`).join("")}</div></div>`;
  } else if (s.end) {
    body = `<div style="position:absolute;left:56px;right:56px;top:200px"><span class="tag">${esc(s.tag)}</span><h1 style="font-size:84px">${esc(s.title)}</h1>
      <div style="margin-top:56px;padding:34px;border-radius:26px;background:#fffdf8;color:#12302a">
        <div style="font-size:28px;color:#566b64;font-weight:700">LIVE DEMO</div>
        <div style="font-size:40px;font-weight:800;margin-top:8px;word-break:break-all">school-erp-home.onrender.com</div></div>
      <div style="margin-top:34px;font-size:32px;line-height:1.6;color:rgba(255,253,248,.9)">
        GitHub: <b>ranastudent/school-erp-frontend</b><br>GitHub: <b>ranastudent/school-erp-backend</b></div>
      <div style="margin-top:60px;font-size:36px;color:#e9a23b;font-weight:800">Built by Reduanul Islam</div></div>`;
  } else {
    body = `<div style="position:absolute;left:56px;right:56px;top:300px"><span class="tag">${esc(s.tag)}</span><h1 style="font-size:84px">${esc(s.title)}</h1><p class="sub" style="font-size:44px;margin-top:50px">${esc(s.sub)}</p></div>`;
  }
  return base + body;
}

// ---------- 1. voice-over ----------
for (const [i, s] of segments.entries()) {
  s.audio = path.join(WORK, `vo-${i}.mp3`);
  tts(s.say, s.audio);
  s.dur = Math.max(s.min, duration(s.audio) + 0.9);
}
console.log("planned length", segments.reduce((a, s) => a + s.dur, 0).toFixed(1), "s");

// ---------- 2. cards and clips ----------
const browser = await chromium.launch();
const cardPage = await browser.newPage({ viewport: { width: W, height: H } });
const host = new URL(SITE).hostname;
for (const [i, s] of segments.entries()) {
  await cardPage.setContent(`<!doctype html><meta charset="utf-8">${cardHtml(s, i + 1)}`);
  await cardPage.waitForTimeout(150);
  s.png = path.join(WORK, `card-${i}.png`);
  await cardPage.screenshot({ path: s.png });
  if (s.kind !== "clip") continue;
  const ctx = await browser.newContext({
    viewport: s.vp ?? { width: 1280, height: 800 },
    recordVideo: { dir: WORK, size: s.vp ?? { width: 1280, height: 800 } },
  });
  await ctx.addCookies([
    { name: "erp_lang", value: s.lang ?? "en", domain: host, path: "/" },
    { name: "erp_theme", value: "light", domain: host, path: "/" },
    { name: "erp_awake", value: "1", domain: host, path: "/" },
  ]);
  const p = await ctx.newPage();
  const t0 = Date.now();
  await s.run(p).catch((e) => console.warn(`segment ${i + 1}:`, e.message.split("\n")[0]));
  const total = (Date.now() - t0) / 1000 - (s.cutEnd ?? 0);
  const v = p.video();
  await ctx.close();
  s.webm = await v.path();
  s.clipLen = total;
}
await browser.close();

// ---------- 3. render each segment, then join ----------
const parts = [];
for (const [i, s] of segments.entries()) {
  const out = path.join(WORK, `seg-${i}.mp4`);
  const d = s.dur.toFixed(2);
  if (s.kind === "clip") {
    // Use the last `dur` seconds of the recording (skips page loads), slowed slightly if it is too short.
    const start = Math.max(0, s.clipLen - s.dur);
    const speed = s.clipLen < s.dur ? (s.clipLen / s.dur).toFixed(3) : "1";
    run(FFMPEG, [
      "-y", "-loop", "1", "-t", d, "-i", s.png, "-ss", start.toFixed(2), "-i", s.webm,
      "-filter_complex",
      `[1:v]setpts=PTS/${speed},scale=${CLIP.w}:${CLIP.h},fps=${FPS}[c];[0:v][c]overlay=${CLIP.x}:${CLIP.y}:shortest=0,trim=duration=${d},format=yuv420p[v]`,
      "-map", "[v]", "-r", String(FPS), "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-t", d, out,
    ]);
  } else {
    const frames = Math.round(s.dur * FPS);
    run(FFMPEG, [
      "-y", "-loop", "1", "-i", s.png,
      "-vf", `scale=${W * 2}:${H * 2},zoompan=z='min(zoom+0.0006,1.06)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${W}x${H}:fps=${FPS},format=yuv420p`,
      "-frames:v", String(frames), "-c:v", "libx264", "-preset", "medium", "-crf", "22", out,
    ]);
  }
  parts.push(out);
}
const list = path.join(WORK, "parts.txt");
fs.writeFileSync(list, parts.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"));
const silent = path.join(WORK, "silent.mp4");
run(FFMPEG, ["-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", silent]);

// voice-over: each line starts 0.35 s into its segment
let t = 0;
const ins = ["-i", silent];
const f = [];
segments.forEach((s, i) => {
  ins.push("-i", s.audio);
  const ms = Math.round((t + 0.35) * 1000);
  f.push(`[${i + 1}:a]adelay=${ms}|${ms}[a${i}]`);
  t += s.dur;
});
f.push(`${segments.map((_, i) => `[a${i}]`).join("")}amix=inputs=${segments.length}:normalize=0,volume=1.15[aout]`);
const final = path.join(WORK, "school-erp-linkedin.mp4");
run(FFMPEG, [
  "-y", ...ins, "-filter_complex", f.join(";"), "-map", "0:v", "-map", "[aout]",
  "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-shortest", final,
]);
run(FFMPEG, ["-y", "-ss", "1.5", "-i", final, "-frames:v", "1", "-q:v", "3", path.join(WORK, "school-erp-linkedin-cover.jpg")]);
console.log(JSON.stringify({ file: final, seconds: +duration(final).toFixed(1), mb: +(fs.statSync(final).size / 1e6).toFixed(1) }));
