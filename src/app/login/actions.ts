"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { ROLE_HOME, canOpenPath, type AppRole } from "@/lib/rbac";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { getT } from "@/lib/i18n-server";

const schema = z.object({
  username: z.string().trim().min(1).max(64),
  password: z.string().min(1).max(128),
  next: z.string().optional(),
});

export type LoginState = { error?: string };

type LoginResponse = { token: string; user: { role: AppRole; mustChangePwd?: boolean; demo?: boolean } };

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const { t } = await getT();
  const parsed = schema.safeParse({
    username: form.get("username"),
    password: form.get("password"),
    next: form.get("next") || undefined,
  });
  if (!parsed.success) return { error: t.login.errRequired };

  let res: LoginResponse;
  try {
    res = await api<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: { username: parsed.data.username, password: parsed.data.password },
    });
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return { error: t.login.errWrong };
    return { error: t.login.errServer };
  }

  (await cookies()).set(SESSION_COOKIE, res.token, sessionCookieOptions);
  const role = res.user.role;
  // Accounts made by the school start with a one-time password.
  if (res.user.mustChangePwd && !res.user.demo) redirect("/dashboard/profile/password?first=1");
  const next = parsed.data.next;
  const safeNext = next && next.startsWith("/dashboard") && canOpenPath(role, next) ? next : null;
  redirect(safeNext ?? ROLE_HOME[role]);
}

/** One-click login from the demo accounts list (the backend only accepts its shared password for demo users). */
export async function demoLogin(form: FormData): Promise<void> {
  const r = await login({}, form);
  if (r.error) redirect("/login?demo=failed#demo");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
