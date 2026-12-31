import { apiGet, requireRole } from "@/lib/auth";
import type { TeacherDashboard } from "@/lib/types";
import { Card, PageTitle } from "@/components/ui";

export default async function TeacherHome() {
  await requireRole("TEACHER");
  const d = await apiGet<TeacherDashboard>("/api/dashboard/teacher");
  return (
    <>
      <PageTitle sub={`${d.designation} · ${d.qualification}`}>শিক্ষক ড্যাশবোর্ড</PageTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="আমার বিষয় ও ক্লাস">
          <ul className="space-y-1 text-sm">
            {d.subjects.map((s) => (
              <li key={s.id}>
                {s.subject} — {s.className} ({s.section})
              </li>
            ))}
            {!d.subjects.length && <li className="text-slate-500">কোনো বিষয় বরাদ্দ নেই</li>}
          </ul>
        </Card>
        {d.classTeacherOf.length > 0 && (
          <Card title="ক্লাস টিচার হিসেবে">
            <ul className="space-y-1 text-sm" data-testid="class-teacher-of">
              {d.classTeacherOf.map((s) => (
                <li key={s.id}>
                  {s.className} — সেকশন {s.section} · {s.students} জন শিক্ষার্থী
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </>
  );
}
