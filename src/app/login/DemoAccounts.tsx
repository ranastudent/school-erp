import { api } from "@/lib/api";
import type { DemoAccounts as Demo } from "@/lib/types";
import { demoLogin } from "./actions";
import { getT } from "@/lib/i18n-server";

/** Public demo logins so visitors can try every role without personal details. */
export async function DemoAccounts({ failed }: { failed?: boolean }) {
  const d = await api<Demo>("/api/public/demo-accounts").catch(() => null);
  if (!d?.enabled || !d.password || !d.accounts.length) return null;
  const { lang, t } = await getT();
  const label = (a: Demo["accounts"][number]) => (lang === "en" ? t.roles[a.role] : a.label);
  const note = (a: Demo["accounts"][number]) => (lang === "en" ? (t.demo.notes[a.username] ?? a.note) : a.note);
  return (
    <section id="demo" aria-labelledby="demo-title" className="mt-8 border-t pt-6">
      <h2 id="demo-title" className="font-semibold text-slate-900">
        {t.demo.title}
      </h2>
      <p className="mt-1 text-xs text-slate-600">
        {t.demo.intro}{" "}
        <code data-testid="demo-password" className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-900">
          {d.password}
        </code>
      </p>
      {failed && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {t.demo.failed}
        </p>
      )}
      <ul className="mt-3 space-y-2">
        {d.accounts.map((a) => (
          <li key={a.username} className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
            <div className="min-w-0">
              <div className="text-sm font-medium text-slate-900">{label(a)}</div>
              <div className="truncate text-xs text-slate-500">
                <span className="font-mono">{a.username}</span> · {note(a)}
              </div>
            </div>
            <form action={demoLogin}>
              <input type="hidden" name="username" value={a.username} />
              <input type="hidden" name="password" value={d.password!} />
              <button aria-label={t.demo.enterAs(label(a))} className="shrink-0 rounded-md bg-gray-900 px-3 py-1 text-xs text-white transition hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600">
                {t.demo.enter}
              </button>
            </form>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-500">{t.demo.locked}</p>
    </section>
  );
}
