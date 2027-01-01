import { apiGet, requireRole } from "@/lib/auth";
import type { TeacherDashboard } from "@/lib/types";
import { Card, PageTitle } from "@/components/ui";
import { getT } from "@/lib/i18n-server";

export default async function TeacherHome() {
  await requireRole("TEACHER");
  const { t } = await getT();
  const x = t.dash.teacher;
  const d = await apiGet<TeacherDashboard>("/api/dashboard/teacher");
  return (
    <>
      <PageTitle sub={`${d.designation} · ${d.qualification}`}>{x.title}</PageTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title={x.subjects}>
          <ul className="space-y-1 text-sm">
            {d.subjects.map((s) => (
              <li key={s.id}>
                {s.subject} — {s.className} ({s.section})
              </li>
            ))}
            {!d.subjects.length && <li className="text-slate-500">{x.none}</li>}
          </ul>
        </Card>
        {d.classTeacherOf.length > 0 && (
          <Card title={x.classTeacherOf}>
            <ul className="space-y-1 text-sm" data-testid="class-teacher-of">
              {d.classTeacherOf.map((s) => (
                <li key={s.id}>
                  {x.sectionLine(s.className, s.section, s.students)}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </>
  );
}
