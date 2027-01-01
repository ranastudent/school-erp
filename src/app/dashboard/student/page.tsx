import { apiGet, requireRole } from "@/lib/auth";
import type { StudentDashboard } from "@/lib/types";
import { Card, PageTitle } from "@/components/ui";
import { getT } from "@/lib/i18n-server";

export default async function StudentHome() {
  await requireRole("STUDENT");
  const { t } = await getT();
  const x = t.dash.student;
  const d = await apiGet<StudentDashboard>("/api/dashboard/student");
  return (
    <>
      <PageTitle sub={x.sub}>{x.title}</PageTitle>
      <Card title={x.profile}>
        <dl className="grid grid-cols-2 gap-2 text-sm" data-testid="student-profile">
          <dt className="text-slate-500">{x.studentNo}</dt><dd>{d.studentNo}</dd>
          <dt className="text-slate-500">{x.cls}</dt><dd>{d.className ? `${d.className} — ${d.section}` : "—"}</dd>
          <dt className="text-slate-500">{x.roll}</dt><dd>{d.roll ?? "—"}</dd>
          <dt className="text-slate-500">{x.year}</dt><dd>{d.academicYear ?? "—"}</dd>
          <dt className="text-slate-500">{x.guardian}</dt><dd>{d.guardian ?? "—"}</dd>
        </dl>
      </Card>
    </>
  );
}
