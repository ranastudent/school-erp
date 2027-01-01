import Link from "next/link";
import { apiGet, requireRole } from "@/lib/auth";
import type { GuardianDashboard } from "@/lib/types";
import { ChatWidget } from "@/components/assistant/ChatWidget";
import { SUPPORT_PATH } from "@/components/assistant/config";
import { getT } from "@/lib/i18n-server";
import { Prefs } from "@/components/prefs/Prefs";
import { logout } from "../login/actions";
import { can } from "@/lib/rbac";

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
    <div className="min-h-screen bg-canvas">
      <div className="h-1 bg-gradient-to-r from-primary via-accent to-primary" aria-hidden="true" />
      <header className="border-b bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/dashboard" className="font-semibold text-ink">
            {t.dash.brand}
          </Link>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            {(s.role === "STUDENT" || s.role === "GUARDIAN") && (
              <Link href="/dashboard/fees" className="font-medium text-link hover:underline">
                {t.fees.nav}
              </Link>
            )}
            {can(s.role, "users.manage") && (
              <Link href="/dashboard/people" className="text-link hover:underline">
                {t.people.nav}
              </Link>
            )}
            {SUPPORT_PATH[s.role] && (
              <Link href={SUPPORT_PATH[s.role]!} className="text-link hover:underline">
                {t.dash.support}
              </Link>
            )}
            <span data-testid="whoami" className="text-ink-soft">
              {s.name} ·{" "}
              <span className="text-muted">
                {t.roles[s.role]}
                {s.classTeacher ? t.dash.classTeacher : ""}
              </span>
            </span>
            {!s.demo && (
              <Link href="/dashboard/profile/password" className="text-muted hover:underline">
                {t.password.link}
              </Link>
            )}
            <Prefs />
            <form action={logout}>
              <button className="rounded-md border px-3 py-1 hover:bg-subtle">{t.dash.logout}</button>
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
