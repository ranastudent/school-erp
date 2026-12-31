import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Card, PageTitle } from "@/components/ui";

export default async function StudentHome() {
  const s = await requireRole("STUDENT");
  const student = await prisma.student.findUnique({
    where: { userId: s.uid },
    include: {
      guardian: { include: { user: true } },
      enrollments: {
        include: { academicYear: true, section: { include: { schoolClass: true } } },
        orderBy: { academicYear: { startsOn: "desc" } },
        take: 1,
      },
    },
  });
  const e = student?.enrollments[0];
  return (
    <>
      <PageTitle sub="রুটিন, রেজাল্ট, ফি — সব এক জায়গায়">শিক্ষার্থী ড্যাশবোর্ড</PageTitle>
      <Card title="আমার প্রোফাইল">
        <dl className="grid grid-cols-2 gap-2 text-sm" data-testid="student-profile">
          <dt className="text-slate-500">শিক্ষার্থী নং</dt><dd>{student?.studentNo}</dd>
          <dt className="text-slate-500">ক্লাস</dt><dd>{e ? `${e.section.schoolClass.name} — ${e.section.name}` : "—"}</dd>
          <dt className="text-slate-500">রোল</dt><dd>{e?.roll ?? "—"}</dd>
          <dt className="text-slate-500">শিক্ষাবর্ষ</dt><dd>{e?.academicYear.name ?? "—"}</dd>
          <dt className="text-slate-500">অভিভাবক</dt><dd>{student?.guardian?.user.name ?? "—"}</dd>
        </dl>
      </Card>
    </>
  );
}
