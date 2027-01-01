import { apiGet, requireRole } from "@/lib/auth";
import type { HeadmasterDashboard } from "@/lib/types";
import { Card, PageTitle, Stat } from "@/components/ui";
import { PeopleShortcuts } from "@/components/PeopleShortcuts";
import { getT } from "@/lib/i18n-server";

export default async function HeadmasterHome() {
  await requireRole("HEADMASTER");
  const { t } = await getT();
  const h = t.dash.headmaster;
  const d = await apiGet<HeadmasterDashboard>("/api/dashboard/headmaster");
  return (
    <>
      <PageTitle sub={h.sub}>{h.title}</PageTitle>
      <PeopleShortcuts t={t} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <Stat label={h.students} value={d.students} />
        <Stat label={h.teachers} value={d.teachers.length} />
        <Stat label={h.sections} value={d.sections} />
      </div>
      <div className="mt-6">
        <Card title={h.staff}>
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr><th className="py-1">{h.name}</th><th>{h.designation}</th><th>{h.qualification}</th><th>{h.classTeacher}</th></tr>
            </thead>
            <tbody>
              {d.teachers.map((t) => (
                <tr key={t.id} className="border-t">
                  <td className="py-2">{t.name}</td>
                  <td>{t.designation}</td>
                  <td>{t.qualification}</td>
                  <td>{t.classTeacherOf.join(", ") || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </>
  );
}
