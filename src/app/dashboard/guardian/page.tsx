import { apiGet, requireRole } from "@/lib/auth";
import type { GuardianDashboard } from "@/lib/types";
import { Card, PageTitle } from "@/components/ui";

export default async function GuardianHome() {
  await requireRole("GUARDIAN");
  const d = await apiGet<GuardianDashboard>("/api/dashboard/guardian");
  return (
    <>
      <PageTitle sub="আপনার সন্তানদের তথ্য">অভিভাবক ড্যাশবোর্ড</PageTitle>
      <div className="grid gap-4 md:grid-cols-2" data-testid="children">
        {d.children.map((c) => (
          <Card key={c.id} title={c.name}>
            <p className="text-sm text-slate-600">
              {c.className ? `${c.className} — ${c.section}, রোল ${c.roll}` : "ভর্তি তথ্য নেই"}
            </p>
          </Card>
        ))}
      </div>
    </>
  );
}
