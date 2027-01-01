import { api } from "@/lib/api";
import type { DemoAccounts as Demo } from "@/lib/types";
import { demoLogin } from "./actions";

/** Public demo logins so visitors can try every role without personal details. */
export async function DemoAccounts({ failed }: { failed?: boolean }) {
  const d = await api<Demo>("/api/public/demo-accounts").catch(() => null);
  if (!d?.enabled || !d.password || !d.accounts.length) return null;
  return (
    <section id="demo" aria-labelledby="demo-title" className="mt-8 border-t pt-6">
      <h2 id="demo-title" className="font-semibold text-slate-900">
        ডেমো অ্যাকাউন্টে ঘুরে দেখুন
      </h2>
      <p className="mt-1 text-xs text-slate-600">
        নিজের কোনো তথ্য ছাড়াই প্রতিটি রোল কীভাবে কাজ করে দেখুন। সব ডেমো অ্যাকাউন্টের পাসওয়ার্ড:{" "}
        <code data-testid="demo-password" className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-900">
          {d.password}
        </code>
      </p>
      {failed && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          ডেমো লগইন হয়নি, একটু পরে আবার চেষ্টা করুন।
        </p>
      )}
      <ul className="mt-3 space-y-2">
        {d.accounts.map((a) => (
          <li key={a.username} className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
            <div className="min-w-0">
              <div className="text-sm font-medium text-slate-900">{a.label}</div>
              <div className="truncate text-xs text-slate-500">
                <span className="font-mono">{a.username}</span> · {a.note}
              </div>
            </div>
            <form action={demoLogin}>
              <input type="hidden" name="username" value={a.username} />
              <input type="hidden" name="password" value={d.password!} />
              <button aria-label={`${a.label} হিসেবে ডেমোতে ঢুকুন`} className="shrink-0 rounded-md bg-slate-900 px-3 py-1 text-xs text-white hover:bg-slate-700">
                ঢুকুন
              </button>
            </form>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-500">ডেমো অ্যাকাউন্টে পাসওয়ার্ড বদল, পেমেন্ট বা ওয়েবসাইট পরিবর্তনের মতো কাজ বন্ধ রাখা হয়েছে।</p>
    </section>
  );
}
