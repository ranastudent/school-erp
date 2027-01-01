// Server-side proxy for the chat widget. The browser never sees the token:
// it stays in the httpOnly cookie and is added here.
import { NextResponse, type NextRequest } from "next/server";
import { apiBase } from "@/lib/api";
import { SESSION_COOKIE, verifySession } from "@/lib/session";
import { LANG_COOKIE, toLang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

// action → backend path; `auth`: "optional" picks the signed-in route when a session exists.
const ROUTES: Record<string, { path: string; publicPath?: string; auth: "none" | "optional" | "required" }> = {
  chat: { path: "/api/assistant/chat", publicPath: "/api/assistant/public/chat", auth: "optional" },
  inquiry: { path: "/api/public/inquiries", auth: "none" },
  ticket: { path: "/api/assistant/tickets", auth: "required" },
  leave: { path: "/api/leaves", auth: "required" },
};

export async function POST(req: NextRequest, ctx: { params: Promise<{ action: string }> }) {
  const { action } = await ctx.params;
  const route = ROUTES[action];
  if (!route) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const signedIn = route.auth !== "none" && (await verifySession(token)) !== null;
  if (route.auth === "required" && !signedIn) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const path = route.auth === "optional" && !signedIn ? route.publicPath! : route.path;

  let body = await req.text();
  if (body.length > 20_000) return NextResponse.json({ error: "too_large" }, { status: 413 });
  // The assistant answers in the language the visitor reads the site in.
  if (action === "chat") {
    try {
      body = JSON.stringify({ ...JSON.parse(body), lang: toLang(req.cookies.get(LANG_COOKIE)?.value) });
    } catch {
      /* not JSON: the API answers 400 */
    }
  }
  const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json" };
  if (signedIn && token) headers.Authorization = `Bearer ${token}`;
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) headers["X-Forwarded-For"] = fwd;

  try {
    const r = await fetch(`${apiBase()}${path}`, {
      method: "POST",
      headers,
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
    const data = await r.json().catch(() => ({ error: "bad_gateway" }));
    return NextResponse.json(data, { status: r.status });
  } catch {
    return NextResponse.json({ error: "backend_unreachable" }, { status: 502 });
  }
}
