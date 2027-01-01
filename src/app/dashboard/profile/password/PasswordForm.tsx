"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useT } from "@/components/prefs/I18nProvider";
import { changePassword, type PasswordState } from "../actions";

export function PasswordForm({ home }: { home: string }) {
  const t = useT();
  const m = t.password;
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePassword, {});
  if (state.ok)
    return (
      <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
        ✓ {m.done} <Link href={home} className="ml-2 text-link underline">{t.dash.brand} →</Link>
      </p>
    );
  const field = (name: string, label: string, auto: string) => (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-ink-soft">{label}</span>
      <input name={name} type="password" required autoComplete={auto} minLength={name === "currentPassword" ? 1 : 8} maxLength={128} className="w-full rounded-md border px-3 py-2 text-sm" />
    </label>
  );
  return (
    <form action={action} aria-label={m.title} className="max-w-md space-y-4 rounded-xl border bg-surface p-5 shadow-sm">
      {field("currentPassword", m.current, "current-password")}
      {field("newPassword", m.next, "new-password")}
      {field("confirm", m.confirm, "new-password")}
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:bg-primary-hover disabled:opacity-50">{m.save}</button>
    </form>
  );
}
