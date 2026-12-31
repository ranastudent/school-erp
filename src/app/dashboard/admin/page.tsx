import { apiGet, requireRole } from "@/lib/auth";
import { ROLE_LABEL_BN } from "@/lib/rbac";
import type { AdminDashboard } from "@/lib/types";
import { Card, PageTitle, Stat } from "@/components/ui";

export default async function AdminHome() {
  await requireRole("SUPER_ADMIN");
  const d = await apiGet<AdminDashboard>("/api/dashboard/admin");
  return (
    <>
      <PageTitle sub="প্রতিষ্ঠান, ইউজার ও একাডেমিক সেটআপ">সুপার অ্যাডমিন ড্যাশবোর্ড</PageTitle>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="ক্লাস" value={d.classes} />
        <Stat label="সেকশন" value={d.sections} />
        <Stat label="বিষয়" value={d.subjects} />
        <Stat label="মোট ইউজার" value={d.usersByRole.reduce((a, r) => a + r.count, 0)} />
      </div>
      <div className="mt-6">
        <Card title="রোল অনুযায়ী ইউজার">
          <ul className="grid grid-cols-2 gap-2 text-sm md:grid-cols-3">
            {d.usersByRole.map((r) => (
              <li key={r.role} className="flex justify-between rounded border px-3 py-2">
                <span>{ROLE_LABEL_BN[r.role]}</span>
                <span className="font-medium">{r.count}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
