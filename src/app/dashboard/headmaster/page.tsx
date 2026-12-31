import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Card, PageTitle, Stat } from "@/components/ui";

export default async function HeadmasterHome() {
  await requireRole("HEADMASTER");
  const [students, teachers, sections] = await Promise.all([
    prisma.student.count(),
    prisma.teacher.findMany({ include: { user: true, classTeacherOf: { include: { schoolClass: true } } } }),
    prisma.section.count(),
  ]);
  return (
    <>
      <PageTitle sub="পুরো প্রতিষ্ঠানের সারসংক্ষেপ ও অনুমোদন">প্রধান শিক্ষক ড্যাশবোর্ড</PageTitle>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <Stat label="শিক্ষার্থী" value={students} />
        <Stat label="শিক্ষক" value={teachers.length} />
        <Stat label="সেকশন" value={sections} />
      </div>
      <div className="mt-6">
        <Card title="শিক্ষকমণ্ডলী">
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500">
              <tr><th className="py-1">নাম</th><th>পদবি</th><th>যোগ্যতা</th><th>ক্লাস টিচার</th></tr>
            </thead>
            <tbody>
              {teachers.map((t) => (
                <tr key={t.id} className="border-t">
                  <td className="py-2">{t.user.name}</td>
                  <td>{t.designation}</td>
                  <td>{t.qualification}</td>
                  <td>{t.classTeacherOf.map((s) => `${s.schoolClass.name}-${s.name}`).join(", ") || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </>
  );
}
