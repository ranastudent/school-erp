import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { ROLE_LABEL_BN, type AppRole } from "@/lib/rbac";
import { Card, PageTitle, Stat } from "@/components/ui";

export default async function AdminHome() {
  await requireRole("SUPER_ADMIN");
  const [byRole, classes, sections, subjects] = await Promise.all([
    prisma.user.groupBy({ by: ["role"], _count: true }),
    prisma.schoolClass.count(),
    prisma.section.count(),
    prisma.subject.count(),
  ]);
  return (
    <>
      <PageTitle sub="প্রতিষ্ঠান, ইউজার ও একাডেমিক সেটআপ">সুপার অ্যাডমিন ড্যাশবোর্ড</PageTitle>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="ক্লাস" value={classes} />
        <Stat label="সেকশন" value={sections} />
        <Stat label="বিষয়" value={subjects} />
        <Stat label="মোট ইউজার" value={byRole.reduce((a, r) => a + r._count, 0)} />
      </div>
      <div className="mt-6">
        <Card title="রোল অনুযায়ী ইউজার">
          <ul className="grid grid-cols-2 gap-2 text-sm md:grid-cols-3">
            {byRole.map((r) => (
              <li key={r.role} className="flex justify-between rounded border px-3 py-2">
                <span>{ROLE_LABEL_BN[r.role as AppRole]}</span>
                <span className="font-medium">{r._count}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
