"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";
import { useT } from "@/components/prefs/I18nProvider";

export default function LoginForm({ next }: { next?: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <label className="block">
        <span className="text-sm font-medium text-ink-soft">{t.login.username}</span>
        <input
          name="username"
          autoComplete="username"
          required
          className="mt-1 w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-ink-soft">{t.login.password}</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-1 w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-primary py-2 font-medium text-white hover:bg-primary-hover disabled:opacity-60"
      >
        {pending ? t.login.wait : t.login.submit}
      </button>
    </form>
  );
}
