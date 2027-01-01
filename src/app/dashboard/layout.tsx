import Link from "next/link";
import { apiGet, requireRole } from "@/lib/auth";
import type { GuardianDashboard } from "@/lib/types";
import { ChatWidget } from "@/components/assistant/ChatWidget";
import { SUPPORT_PATH } from "@/components/assistant/config";
import { getT } from "@/lib/i18n-server";
import { Prefs } from "@/components/prefs/Prefs";
import { logout } from "../login/actions";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const s = await requireRole();
  const { t } = await getT();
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
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/dashboard" className="font-semibold text-slate-900">
            {t.dash.brand}
          </Link>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            {SUPPORT_PATH[s.role] && (
              <Link href={SUPPORT_PATH[s.role]!} className="text-blue-700 hover:underline">
                {t.dash.support}
              </Link>
            )}
            <span data-testid="whoami" className="text-slate-700">
              {s.name} ·{" "}
              <span className="text-slate-500">
                {t.roles[s.role]}
                {s.classTeacher ? t.dash.classTeacher : ""}
              </span>
            </span>
            <Prefs />
            <form action={logout}>
              <button className="rounded-md border px-3 py-1 hover:bg-slate-100">{t.dash.logout}</button>
            </form>
          </div>
        </div>
      </header>
      {s.demo && (
        <div role="note" className="border-b bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
          {t.dash.demoBanner}
        </div>
      )}
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      <ChatWidget
        greeting={t.assistantIntro[s.role].greeting}
        suggestions={t.assistantIntro[s.role].suggestions}
        kids={kids}
      />
    </div>
  );
}
