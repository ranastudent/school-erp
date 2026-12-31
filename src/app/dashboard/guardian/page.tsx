import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Card, PageTitle } from "@/components/ui";

export default async function GuardianHome() {
  const s = await requireRole("GUARDIAN");
  const g = await prisma.guardian.findUnique({
    where: { userId: s.uid },
    include: {
      children: {
        include: {
          user: true,
          enrollments: { include: { section: { include: { schoolClass: true } } }, take: 1 },
        },
      },
    },
  });
  return (
    <>
      <PageTitle sub="আপনার সন্তানদের তথ্য">অভিভাবক ড্যাশবোর্ড</PageTitle>
      <div className="grid gap-4 md:grid-cols-2">
        {g?.children.map((c) => (
          <Card key={c.id} title={c.user.name}>
            <p className="text-sm text-slate-600">
              {c.enrollments[0]
                ? `${c.enrollments[0].section.schoolClass.name} — ${c.enrollments[0].section.name}, রোল ${c.enrollments[0].roll}`
                : "ভর্তি তথ্য নেই"}
            </p>
          </Card>
        ))}
      </div>
    </>
  );
}
