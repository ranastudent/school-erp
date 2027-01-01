import Link from "next/link";
import { apiGet, requireRole } from "@/lib/auth";
import type { GuardianDashboard } from "@/lib/types";
import { ChatWidget } from "@/components/assistant/ChatWidget";
import { ASSISTANT_INTRO, SUPPORT_PATH } from "@/components/assistant/config";
import { ROLE_LABEL_BN } from "@/lib/rbac";
import { logout } from "../login/actions";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const s = await requireRole();
  // Guardians pick which child the assistant talks about (the API re-checks ownership).
  const kids =
    s.role === "GUARDIAN"
      ? await apiGet<GuardianDashboard>("/api/dashboard/guardian")
          .then((d) => d.children.map((c) => ({ id: c.id, name: c.name })))
          .catch(() => [])
      : undefined;
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/dashboard" className="font-semibold text-slate-900">
            স্কুল ERP
          </Link>
          <div className="flex items-center gap-3 text-sm">
            {SUPPORT_PATH[s.role] && (
              <Link
                href={SUPPORT_PATH[s.role]!}
                className="text-blue-700 hover:underline"
              >
                সহায়তা
              </Link>
            )}
            <span data-testid="whoami" className="text-slate-700">
              {s.name} ·{" "}
              <span className="text-slate-500">
                {ROLE_LABEL_BN[s.role]}
                {s.classTeacher ? " (ক্লাস টিচার)" : ""}
              </span>
            </span>
            <form action={logout}>
              <button className="rounded-md border px-3 py-1 hover:bg-slate-100">
                লগআউট
              </button>
            </form>
          </div>
        </div>
      </header>
      {s.demo && (
        <div role="note" className="border-b bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
          এটি একটি ডেমো অ্যাকাউন্ট। দেখা ও সহায়কের সাথে কথা বলা যাবে; পাসওয়ার্ড বদল, পেমেন্ট বা ওয়েবসাইট পরিবর্তনের মতো কাজ বন্ধ।
        </div>
      )}
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      <ChatWidget
        greeting={ASSISTANT_INTRO[s.role].greeting}
        suggestions={ASSISTANT_INTRO[s.role].suggestions}
        kids={kids}
      />
    </div>
  );
}
