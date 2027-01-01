// Stand-in for school-erp-backend during frontend e2e tests.
// Mirrors the real API's routes, auth and response shapes (see src/lib/types.ts).
// The real API has its own tests in its repo; the live deploy is smoke-tested after release.
import http from "node:http";
import { SignJWT, jwtVerify } from "jose";

const PORT = Number(process.env.MOCK_API_PORT ?? 4100);
const PASSWORD = process.env.SEED_DEMO_PASSWORD ?? "e2e-password";
const key = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "dev-only-secret-change-me-dev-only-secret",
);

const USERS = {
  admin: { id: "u-admin", name: "সিস্টেম অ্যাডমিন", role: "SUPER_ADMIN" },
  headmaster: { id: "u-hm", name: "মো. আব্দুর রহমান", role: "HEADMASTER" },
  accountant: { id: "u-acc", name: "সালমা খাতুন", role: "ACCOUNTANT" },
  teacher1: { id: "u-t1", name: "রফিকুল ইসলাম", role: "TEACHER", classTeacher: true },
  student1: { id: "u-s1", name: "তানভীর আহমেদ", role: "STUDENT" },
  guardian1: { id: "u-g1", name: "আবুল কালাম", role: "GUARDIAN" },
};
let sleepUntil = 0;
const DEMO_PASSWORD = "demo1234";
const DEMO_USERS = {
  "demo.student": { id: "u-ds", name: "রাহিম হাসান", role: "STUDENT" },
  "demo.headmaster": { id: "u-dhm", name: "ডেমো প্রধান শিক্ষক", role: "HEADMASTER" },
};
const HOME = {
  SUPER_ADMIN: "/dashboard/admin",
  HEADMASTER: "/dashboard/headmaster",
  TEACHER: "/dashboard/teacher",
  ACCOUNTANT: "/dashboard/accounts",
  STUDENT: "/dashboard/student",
  GUARDIAN: "/dashboard/guardian",
};

const DASH = {
  admin: ["SUPER_ADMIN", { classes: 5, sections: 5, subjects: 4, usersByRole: [{ role: "STUDENT", count: 2 }, { role: "TEACHER", count: 2 }] }],
  headmaster: ["HEADMASTER", { students: 2, sections: 5, teachers: [{ id: "t1", name: "রফিকুল ইসলাম", designation: "সিনিয়র শিক্ষক", qualification: "এমএসসি (গণিত)", classTeacherOf: ["Class 9-A"] }] }],
  teacher: ["TEACHER", { designation: "সিনিয়র শিক্ষক", qualification: "এমএসসি (গণিত)", subjects: [{ id: "ss1", subject: "গণিত", className: "Class 9", section: "A" }], classTeacherOf: [{ id: "sec9", className: "Class 9", section: "A", students: 2 }] }],
  accounts: ["ACCOUNTANT", { students: 2 }],
  student: ["STUDENT", { studentNo: "S2027001", className: "Class 9", section: "A", roll: 1, academicYear: "2027", guardian: "আবুল কালাম" }],
  guardian: ["GUARDIAN", { children: [{ id: "c1", name: "তানভীর আহমেদ", className: "Class 9", section: "A", roll: 1 }, { id: "c2", name: "ফারিহা ইসলাম", className: "Class 9", section: "A", roll: 2 }] }],
};

const TICKETS = [
  {
    id: "t0", userId: "u-g1", category: "FEES", subject: "সহায়কের মাধ্যমে প্রশ্ন", message: "ভর্তি ফি কিস্তিতে দেওয়া যাবে?",
    status: "ANSWERED", reply: "হ্যাঁ, দুই কিস্তিতে দেওয়া যাবে।", repliedAt: "2027-01-02T04:00:00.000Z", studentId: "c1", createdAt: "2027-01-01T04:00:00.000Z",
  },
];

function reply(text, topic, extra = {}) {
  return { text, topic, engine: "rules", handover: false, cards: [], sources: [], suggestions: [], ...extra };
}

// Small keyword stand-in for the backend assistant.
function assistantReply(message, s, studentId) {
  const t = message.toLowerCase();
  if (s && s.role === "TEACHER" && /ক্লাস/.test(t))
    return reply("আজ আপনার ২টি ক্লাস; প্রথমটি ০৯:০০-এ Class 9-A।", "routine", {
      cards: [{ type: "table", title: "আমার ক্লাস — আজ", rows: [["০৯:০০–০৯:৪৫", "Class 9-A · বাংলা"], ["১০:০০–১০:৪৫", "Class 8-A · বাংলা"]] }],
    });
  if (s && (s.role === "HEADMASTER" || s.role === "SUPER_ADMIN") && /অনুমোদন/.test(t))
    return reply("অনুমোদন বাকি: ১টি ছুটি, ০টি মওকুফ, ০টি ফলাফল প্রকাশ।", "approvals", {
      cards: [{ type: "list", title: "অনুমোদনের অপেক্ষায়", items: ["ছুটি: নাসরিন আক্তার (শিক্ষক), ১২–১৩ জানুয়ারি ২০২৭"] }],
    });
  if (s && s.role === "ACCOUNTANT" && /আদায়/.test(t)) return reply("আজ আদায় ১,২০০ টাকা, এ মাসে ৫,৪০০ টাকা। মোট বকেয়া ৯৫০ টাকা।", "collection");
  if (s && (s.role === "STUDENT" || s.role === "GUARDIAN")) {
    if (/বকেয়া|bokeya|due/.test(t)) {
      const kids = s.role === "GUARDIAN" ? (studentId === "c2" ? ["ফারিহা ইসলাম"] : studentId === "c1" ? ["তানভীর আহমেদ"] : ["তানভীর আহমেদ", "ফারিহা ইসলাম"]) : [null];
      const lines = kids.map((k) => (k === "ফারিহা ইসলাম" ? `${k}: মোট বকেয়া ৯৫০ টাকা।` : `${k ? k + ": " : ""}কোনো বকেয়া নেই।`));
      return reply(lines.join("\n"), "dues", { sources: [{ label: "ফি হিসাব (লাইভ)" }] });
    }
    if (/ছুটির আবেদন/.test(t))
      return reply("ছুটির আবেদনের ফর্ম নিচে দেওয়া হলো।", "leave_apply", {
        cards: [{ type: "leave_form", prefill: { fromDate: "2027-01-10", toDate: "2027-01-10", reason: "", ...(studentId ? { studentId } : {}) } }],
      });
    if (!/ভর্তি|admission|ছুটি কবে|holiday/.test(t))
      return reply("এই প্রশ্নের উত্তর আমার কাছে নেই। প্রশ্নটি শিক্ষক বা অফিসে পাঠিয়ে দিন।", "unknown", {
        handover: true,
        cards: [{ type: "ticket_form", prefill: { subject: "সহায়কের মাধ্যমে প্রশ্ন", message, category: "GENERAL", ...(studentId ? { studentId } : {}) } }],
      });
  }
  if (/ভর্তি|admission/.test(t))
    return reply("৬ষ্ঠ থেকে ৯ম শ্রেণিতে সীমিত আসনে ভর্তি চলছে। আবেদন ফি ৫০০ টাকা।", "admission", {
      cards: [{ type: "table", title: "ভর্তি বিজ্ঞপ্তি ২০২৭", rows: [["আবেদন ফি", "৫০০ টাকা"], ["আসন", "৬০"]] }],
      sources: [{ label: "ভর্তি বিজ্ঞপ্তি ২০২৭" }],
    });
  if (/ছুটি কবে|holiday/.test(t))
    return reply("সামনের ছুটি: শহীদ দিবস, ২১ ফেব্রুয়ারি ২০২৭।", "holidays", {
      cards: [{ type: "list", title: "আসন্ন ছুটি", items: ["২১ ফেব্রুয়ারি ২০২৭ — শহীদ দিবস"] }],
    });
  return reply("এই প্রশ্নের উত্তর আমার কাছে নেই। আপনার প্রশ্নটি অফিসে পাঠিয়ে দিন।", "unknown", {
    handover: true,
    cards: [{ type: "inquiry_form", prefill: { subject: "ওয়েবসাইট থেকে প্রশ্ন", message } }],
  });
}

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

async function session(req) {
  const h = req.headers.authorization ?? "";
  if (!h.startsWith("Bearer ")) return null;
  try {
    return (await jwtVerify(h.slice(7), key)).payload;
  } catch {
    return null;
  }
}

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://x");
    let raw = "";
    for await (const c of req) raw += c;

    // Test hook: pretend the free API is asleep for a while (GET /__sleep?ms=4000).
    if (url.pathname === "/__sleep") {
      sleepUntil = Date.now() + Number(url.searchParams.get("ms") ?? 4000);
      return send(res, 200, { ok: true });
    }
    if (Date.now() < sleepUntil && (url.pathname === "/api/health" || url.pathname === "/api/assistant/status"))
      return send(res, 503, { error: "waking_up" });
    if (url.pathname === "/api/health") return send(res, 200, { ok: true, db: "up", version: "mock" });
    if (url.pathname === "/api/assistant/status") return send(res, 200, { engine: "rules" });
    if (url.pathname === "/api/public/institution")
      return send(res, 200, { institution: { name: "Adarsha High School", nameBn: "আদর্শ উচ্চ বিদ্যালয়" } });

    if (url.pathname === "/api/public/demo-accounts" && req.method === "GET") {
      return send(res, 200, {
        enabled: true,
        password: DEMO_PASSWORD,
        accounts: [
          { username: "demo.student", role: "STUDENT", label: "শিক্ষার্থী", note: "৮ম-A, বকেয়া নেই" },
          { username: "demo.headmaster", role: "HEADMASTER", label: "প্রধান শিক্ষক", note: "অনুমোদন, হাজিরা, ফলাফল" },
        ],
      });
    }
    if (url.pathname === "/api/auth/login" && req.method === "POST") {
      const { username, password } = JSON.parse(raw || "{}");
      const demo = DEMO_USERS[username];
      const u = demo ?? USERS[username];
      if (!u || password !== (demo ? DEMO_PASSWORD : PASSWORD)) return send(res, 401, { error: "invalid_credentials" });
      const token = await new SignJWT({ uid: u.id, role: u.role, name: u.name, classTeacher: !!u.classTeacher, ...(demo ? { demo: true } : {}) })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("8h")
        .sign(key);
      return send(res, 200, { token, expiresIn: 28800, user: { ...u, classTeacher: !!u.classTeacher, home: HOME[u.role] } });
    }

    // ---- AI support assistant (mirrors school-erp-backend /api/assistant) ----
    if (url.pathname === "/api/assistant/public/chat" && req.method === "POST") {
      const { message = "", lang } = JSON.parse(raw || "{}");
      if (lang === "en") return send(res, 200, { reply: reply(`English answer to: ${message}`, "unknown") });
      return send(res, 200, { reply: assistantReply(String(message), null) });
    }
    if (url.pathname === "/api/assistant/chat" && req.method === "POST") {
      const s = await session(req);
      if (!s) return send(res, 401, { error: "unauthenticated" });
      const { message = "", studentId, lang } = JSON.parse(raw || "{}");
      if (lang === "en") return send(res, 200, { reply: reply(`English answer to: ${message}`, "unknown") });
      return send(res, 200, { reply: assistantReply(String(message), s, studentId) });
    }
    if (url.pathname === "/api/assistant/tickets/mine" && req.method === "GET") {
      const s = await session(req);
      if (!s) return send(res, 401, { error: "unauthenticated" });
      return send(res, 200, { items: TICKETS.filter((t) => t.userId === s.uid).map(({ userId, ...t }) => t) });
    }
    if (url.pathname === "/api/assistant/tickets" && req.method === "GET") {
      const s = await session(req);
      if (!s) return send(res, 401, { error: "unauthenticated" });
      const scope = { SUPER_ADMIN: () => true, HEADMASTER: () => true, ACCOUNTANT: (t) => t.category === "FEES", TEACHER: s.classTeacher ? () => true : null }[s.role];
      if (!scope) return send(res, 403, { error: "forbidden" });
      const names = { "u-g1": ["আবুল কালাম", "GUARDIAN"], "u-s1": ["তানভীর আহমেদ", "STUDENT"] };
      return send(res, 200, {
        items: TICKETS.filter(scope).map(({ userId, ...t }) => ({
          ...t, askedBy: { name: names[userId]?.[0] ?? "", role: names[userId]?.[1] ?? "" }, student: t.studentId === "c1" ? "তানভীর আহমেদ (S2027001)" : null,
        })),
      });
    }
    const tm = url.pathname.match(/^\/api\/assistant\/tickets\/([\w-]+)\/(reply|close)$/);
    if (tm && req.method === "POST") {
      const s = await session(req);
      if (!s) return send(res, 401, { error: "unauthenticated" });
      if (!["SUPER_ADMIN", "HEADMASTER", "ACCOUNTANT", "TEACHER"].includes(s.role)) return send(res, 403, { error: "forbidden" });
      const t = TICKETS.find((x) => x.id === tm[1]);
      if (!t) return send(res, 404, { error: "ticket_not_found" });
      if (tm[2] === "close") t.status = "CLOSED";
      else {
        const { reply } = JSON.parse(raw || "{}");
        if (!reply || String(reply).trim().length < 2) return send(res, 400, { error: "invalid_input" });
        Object.assign(t, { reply, status: "ANSWERED", repliedAt: new Date().toISOString() });
      }
      const { userId, ...view } = t;
      return send(res, 200, { ticket: view });
    }
    if (url.pathname === "/api/assistant/tickets" && req.method === "POST") {
      const s = await session(req);
      if (!s) return send(res, 401, { error: "unauthenticated" });
      const b = JSON.parse(raw || "{}");
      if (!b.message || String(b.message).trim().length < 3) return send(res, 400, { error: "invalid_input" });
      const t = {
        id: `t${TICKETS.length + 1}`, userId: s.uid, category: b.category ?? "GENERAL", subject: b.subject ?? "সহায়কের মাধ্যমে প্রশ্ন",
        message: b.message, status: "OPEN", reply: null, repliedAt: null, studentId: b.studentId ?? null, createdAt: new Date().toISOString(),
      };
      TICKETS.unshift(t);
      const { userId, ...view } = t;
      return send(res, 201, { ticket: view });
    }
    if (url.pathname === "/api/leaves" && req.method === "POST") {
      const s = await session(req);
      if (!s) return send(res, 401, { error: "unauthenticated" });
      return send(res, 201, { leave: { id: "l1", status: "PENDING" } });
    }
    if (url.pathname === "/api/public/inquiries" && req.method === "POST") {
      const b = JSON.parse(raw || "{}");
      if (!b.name || !/^[0-9+\-\s]{6,20}$/.test(b.phone ?? "") || !b.message) return send(res, 400, { error: "invalid_input" });
      return send(res, 201, { inquiry: { id: "inq1", createdAt: new Date().toISOString() } });
    }

    const m = url.pathname.match(/^\/api\/dashboard\/(\w+)$/);
    if (m && DASH[m[1]]) {
      const s = await session(req);
      if (!s) return send(res, 401, { error: "unauthenticated" });
      const [role, body] = DASH[m[1]];
      if (s.role !== role) return send(res, 403, { error: "forbidden" });
      return send(res, 200, body);
    }
    send(res, 404, { error: "not_found" });
  })
  .listen(PORT, () => console.log(`mock api on :${PORT}`));
