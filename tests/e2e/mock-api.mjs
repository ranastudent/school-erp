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

    if (url.pathname === "/api/health") return send(res, 200, { ok: true, db: "up", version: "mock" });
    if (url.pathname === "/api/public/institution")
      return send(res, 200, { institution: { name: "Adarsha High School", nameBn: "আদর্শ উচ্চ বিদ্যালয়" } });

    if (url.pathname === "/api/auth/login" && req.method === "POST") {
      const { username, password } = JSON.parse(raw || "{}");
      const u = USERS[username];
      if (!u || password !== PASSWORD) return send(res, 401, { error: "invalid_credentials" });
      const token = await new SignJWT({ uid: u.id, role: u.role, name: u.name, classTeacher: !!u.classTeacher })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("8h")
        .sign(key);
      return send(res, 200, { token, expiresIn: 28800, user: { ...u, classTeacher: !!u.classTeacher, home: HOME[u.role] } });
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
