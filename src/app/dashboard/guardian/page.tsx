import { apiGet, requireRole } from "@/lib/auth";
import type { GuardianDashboard } from "@/lib/types";
import { Card, PageTitle } from "@/components/ui";
import { getT } from "@/lib/i18n-server";

export default async function GuardianHome() {
  await requireRole("GUARDIAN");
  const { t } = await getT();
  const g = t.dash.guardian;
  const d = await apiGet<GuardianDashboard>("/api/dashboard/guardian");
  return (
    <>
      <PageTitle sub={g.sub}>{g.title}</PageTitle>
      <div className="grid gap-4 md:grid-cols-2" data-testid="children">
        {d.children.map((c) => (
          <Card key={c.id} title={c.name}>
            <p className="text-sm text-slate-600">
              {c.className ? g.enrolment(c.className, c.section ?? "", c.roll ?? "") : g.noEnrolment}
            </p>
          </Card>
        ))}
      </div>
    </>
  );
}
