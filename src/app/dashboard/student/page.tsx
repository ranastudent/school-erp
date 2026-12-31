import { apiGet, requireRole } from "@/lib/auth";
import type { StudentDashboard } from "@/lib/types";
import { Card, PageTitle } from "@/components/ui";

export default async function StudentHome() {
  await requireRole("STUDENT");
  const d = await apiGet<StudentDashboard>("/api/dashboard/student");
  return (
    <>
      <PageTitle sub="রুটিন, রেজাল্ট, ফি — সব এক জায়গায়">শিক্ষার্থী ড্যাশবোর্ড</PageTitle>
      <Card title="আমার প্রোফাইল">
        <dl className="grid grid-cols-2 gap-2 text-sm" data-testid="student-profile">
          <dt className="text-slate-500">শিক্ষার্থী নং</dt><dd>{d.studentNo}</dd>
          <dt className="text-slate-500">ক্লাস</dt><dd>{d.className ? `${d.className} — ${d.section}` : "—"}</dd>
          <dt className="text-slate-500">রোল</dt><dd>{d.roll ?? "—"}</dd>
          <dt className="text-slate-500">শিক্ষাবর্ষ</dt><dd>{d.academicYear ?? "—"}</dd>
          <dt className="text-slate-500">অভিভাবক</dt><dd>{d.guardian ?? "—"}</dd>
        </dl>
      </Card>
    </>
  );
}
