"use server";

import { api, ApiError } from "@/lib/api";
import { getToken, requireRole } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";

export type PasswordState = { ok?: boolean; error?: string };

export async function changePassword(_prev: PasswordState, form: FormData): Promise<PasswordState> {
  const s = await requireRole();
  const { t } = await getT();
  const m = t.password;
  if (s.demo) return { error: m.demo };
  const currentPassword = String(form.get("currentPassword") ?? "");
  const newPassword = String(form.get("newPassword") ?? "");
  if (newPassword.length < 8) return { error: m.short };
  if (newPassword !== String(form.get("confirm") ?? "")) return { error: m.mismatch };
  try {
    await api("/api/auth/change-password", { method: "POST", body: { currentPassword, newPassword }, token: await getToken() });
    return { ok: true };
  } catch (e) {
    const c = e instanceof ApiError ? e.code : "";
    return { error: c === "invalid_current_password" ? m.wrong : c === "same_password" ? m.same : c === "demo_read_only" ? m.demo : m.error };
  }
}
