import { apiGet, requireRole } from "@/lib/auth";
import type { AccountsDashboard } from "@/lib/types";
import { Card, PageTitle, Stat } from "@/components/ui";

export default async function AccountsHome() {
  await requireRole("ACCOUNTANT");
  const d = await apiGet<AccountsDashboard>("/api/dashboard/accounts");
  return (
    <>
      <PageTitle sub="ফি, পেমেন্ট ও বকেয়া">হিসাব শাখা ড্যাশবোর্ড</PageTitle>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <Stat label="মোট শিক্ষার্থী" value={d.students} />
      </div>
      <div className="mt-6">
        <Card title="ফি মডিউল">
          <p className="text-sm text-slate-600">ফি স্ট্রাকচার, ইনভয়েস ও পেমেন্ট — ধাপ ৪-এ আসছে।</p>
        </Card>
      </div>
    </>
  );
}
