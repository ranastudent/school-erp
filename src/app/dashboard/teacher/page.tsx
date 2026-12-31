import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Card, PageTitle } from "@/components/ui";

export default async function TeacherHome() {
  const s = await requireRole("TEACHER");
  const teacher = await prisma.teacher.findUnique({
    where: { userId: s.uid },
    include: {
      subjects: { include: { subject: true, section: { include: { schoolClass: true } } } },
      classTeacherOf: { include: { schoolClass: true, _count: { select: { enrollments: true } } } },
    },
  });
  return (
    <>
      <PageTitle sub={teacher ? `${teacher.designation} · ${teacher.qualification}` : undefined}>
        শিক্ষক ড্যাশবোর্ড
      </PageTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="আমার বিষয় ও ক্লাস">
          <ul className="space-y-1 text-sm">
            {teacher?.subjects.map((ss) => (
              <li key={ss.id}>
                {ss.subject.name} — {ss.section.schoolClass.name} ({ss.section.name})
              </li>
            ))}
            {!teacher?.subjects.length && <li className="text-slate-500">কোনো বিষয় বরাদ্দ নেই</li>}
          </ul>
        </Card>
        {teacher && teacher.classTeacherOf.length > 0 && (
          <Card title="ক্লাস টিচার হিসেবে">
            <ul className="space-y-1 text-sm" data-testid="class-teacher-of">
              {teacher.classTeacherOf.map((sec) => (
                <li key={sec.id}>
                  {sec.schoolClass.name} — সেকশন {sec.name} · {sec._count.enrollments} জন শিক্ষার্থী
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </>
  );
}
