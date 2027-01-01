import { apiGet, requireRole } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import type { AdminDashboard } from "@/lib/types";
import { Card, PageTitle, Stat } from "@/components/ui";
import { PeopleShortcuts } from "@/components/PeopleShortcuts";

export default async function AdminHome() {
  await requireRole("SUPER_ADMIN");
  const { t } = await getT();
  const a = t.dash.admin;
  const d = await apiGet<AdminDashboard>("/api/dashboard/admin");
  return (
    <>
      <PageTitle sub={a.sub}>{a.title}</PageTitle>
      <PeopleShortcuts t={t} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label={a.classes} value={d.classes} />
        <Stat label={a.sections} value={d.sections} />
        <Stat label={a.subjects} value={d.subjects} />
        <Stat label={a.users} value={d.usersByRole.reduce((a, r) => a + r.count, 0)} />
      </div>
      <div className="mt-6">
        <Card title={a.byRole}>
          <ul className="grid grid-cols-2 gap-2 text-sm md:grid-cols-3">
            {d.usersByRole.map((r) => (
              <li key={r.role} className="flex justify-between rounded border px-3 py-2">
                <span>{t.roles[r.role]}</span>
                <span className="font-medium">{r.count}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
