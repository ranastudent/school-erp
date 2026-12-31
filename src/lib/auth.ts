// Server-only auth helpers (Node runtime).
import "server-only";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";
import { can, type AppRole, type Permission } from "./rbac";
import { SESSION_COOKIE, verifySession, type SessionPayload } from "./session";

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function checkPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

/** Use at the top of a server page/action. Redirects when not allowed. */
export async function requireRole(...roles: AppRole[]): Promise<SessionPayload> {
  const s = await getSession();
  if (!s) redirect("/login");
  if (roles.length && !roles.includes(s.role)) redirect("/dashboard");
  return s;
}

export async function requirePermission(p: Permission): Promise<SessionPayload> {
  const s = await getSession();
  if (!s) redirect("/login");
  if (!can(s.role, p, s.classTeacher)) redirect("/dashboard");
  return s;
}

export async function audit(
  userId: string | null,
  action: string,
  entity?: string,
  entityId?: string,
  detail?: Record<string, unknown>,
) {
  await prisma.auditLog.create({
    data: { userId, action, entity, entityId, detail: detail as object | undefined },
  });
}
