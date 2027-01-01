import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";
import { canOpenPath, ROLE_HOME } from "@/lib/rbac";
import { AWAKE_COOKIE, AWAKE_MAX_AGE, backendUp } from "@/lib/wake";

export async function middleware(req: NextRequest) {
  const res = await route(req);
  if (res.headers.get("location")?.includes("/wake")) return res;
  // Keep the "API is awake" mark fresh while the visitor is active.
  res.cookies.set(AWAKE_COOKIE, "1", { maxAge: AWAKE_MAX_AGE, httpOnly: true, sameSite: "lax", path: "/" });
  return res;
}

async function route(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // The free API sleeps when idle: show the wake screen instead of a page that hangs.
  if (!req.cookies.get(AWAKE_COOKIE) && !(await backendUp(1500))) {
    const url = new URL("/wake", req.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/dashboard")) {
    if (!session) {
      const url = new URL("/login", req.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (pathname === "/dashboard") {
      return NextResponse.redirect(new URL(ROLE_HOME[session.role], req.url));
    }
    if (!canOpenPath(session.role, pathname)) {
      return NextResponse.redirect(new URL(ROLE_HOME[session.role], req.url));
    }
  }

  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL(ROLE_HOME[session.role], req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/login"],
};
