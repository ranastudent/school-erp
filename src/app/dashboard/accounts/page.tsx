import { apiGet, requireRole } from "@/lib/auth";
import type { AccountsDashboard } from "@/lib/types";
import { Card, PageTitle, Stat } from "@/components/ui";
import { getT } from "@/lib/i18n-server";

export default async function AccountsHome() {
  await requireRole("ACCOUNTANT");
  const { t } = await getT();
  const a = t.dash.accounts;
  const d = await apiGet<AccountsDashboard>("/api/dashboard/accounts");
  return (
    <>
      <PageTitle sub={a.sub}>{a.title}</PageTitle>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <Stat label={a.students} value={d.students} />
      </div>
      <div className="mt-6">
        <Card title={a.fees}>
          <p className="text-sm text-slate-600">{a.feesSoon}</p>
        </Card>
      </div>
    </>
  );
}
