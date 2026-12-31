// Server-only auth helpers. The backend issues the JWT; the frontend keeps it in
// an httpOnly cookie, verifies it with the shared AUTH_SECRET for routing, and
// forwards it to the API as a bearer token.
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, ApiError } from "./api";
import type { AppRole } from "./rbac";
import { SESSION_COOKIE, verifySession, type SessionPayload } from "./session";

export async function getToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

export async function getSession(): Promise<SessionPayload | null> {
  return verifySession(await getToken());
}

/** Use at the top of a server page/action. Redirects when not allowed. */
export async function requireRole(...roles: AppRole[]): Promise<SessionPayload> {
  const s = await getSession();
  if (!s) redirect("/login");
  if (roles.length && !roles.includes(s.role)) redirect("/dashboard");
  return s;
}

/** Authenticated GET against the API; sends the user to /login if the API says the token is bad. */
export async function apiGet<T>(path: string): Promise<T> {
  try {
    return await api<T>(path, { token: await getToken() });
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect("/login");
    throw e;
  }
}
