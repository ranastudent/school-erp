"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, checkPassword } from "@/lib/auth";
import { ROLE_HOME, canOpenPath, type AppRole } from "@/lib/rbac";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/session";

const schema = z.object({
  username: z.string().trim().min(1).max(64),
  password: z.string().min(1).max(128),
  next: z.string().optional(),
});

export type LoginState = { error?: string };

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({
    username: form.get("username"),
    password: form.get("password"),
    next: form.get("next") || undefined,
  });
  if (!parsed.success) return { error: "ইউজারনেম ও পাসওয়ার্ড দিন" };

  const user = await prisma.user.findUnique({
    where: { username: parsed.data.username },
    include: { teacher: { include: { classTeacherOf: { select: { id: true } } } } },
  });
  const ok = user && user.isActive && (await checkPassword(parsed.data.password, user.passwordHash));
  if (!user || !ok) return { error: "ইউজারনেম বা পাসওয়ার্ড ভুল" };

  const role = user.role as AppRole;
  const token = await signSession({
    uid: user.id,
    role,
    name: user.name,
    classTeacher: (user.teacher?.classTeacherOf.length ?? 0) > 0,
  });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
  await audit(user.id, "auth.login");

  const next = parsed.data.next;
  const safeNext = next && next.startsWith("/dashboard") && canOpenPath(role, next) ? next : null;
  redirect(safeNext ?? ROLE_HOME[role]);
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
