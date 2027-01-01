import { apiGet } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import { num } from "@/lib/i18n";
import { Card, PageTitle } from "@/components/ui";
import type { TeacherRow } from "@/lib/people";
import { AccountActions, AddTeacherForm } from "../forms";

export const dynamic = "force-dynamic";

export default async function TeachersPage() {
  const { t, lang } = await getT();
  const p = t.people;
  const { items } = await apiGet<{ items: TeacherRow[] }>("/api/people/teachers?status=all");
  return (
    <>
      <PageTitle sub={p.teachersSub}>{p.teachersTitle}</PageTitle>
      <Card title={p.addTeacher}>
        <AddTeacherForm />
      </Card>
      <div className="mt-6 overflow-x-auto rounded-xl border bg-surface shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-subtle text-left text-muted">
            <tr>
              <th className="px-3 py-2">{p.colName}</th>
              <th className="px-3">{p.designation}</th>
              <th className="px-3">{p.classTeacherOf}</th>
              <th className="px-3">{p.subjects}</th>
              <th className="px-3">{p.colLogin}</th>
              <th className="px-3" />
            </tr>
          </thead>
          <tbody>
            {items.map((x) => (
              <tr key={x.id} className={`border-t align-top ${x.isActive ? "" : "opacity-60"}`}>
                <td className="px-3 py-2 font-medium">{x.name}<div className="text-xs text-muted">{x.phone ?? ""}</div></td>
                <td className="px-3 py-2">{x.designation}<div className="text-xs text-muted">{x.qualification}</div></td>
                <td className="px-3 py-2">{x.classTeacherOf.join(", ") || "—"}</td>
                <td className="px-3 py-2">{num(lang, x.subjectCount)}</td>
                <td className="px-3 py-2">
                  <span className="font-mono text-xs">{x.username}</span>
                  <div className={`text-xs ${x.pendingFirstLogin ? "text-accent-text" : "text-muted"}`}>{!x.isActive ? p.inactive : x.pendingFirstLogin ? p.pendingLogin : p.loginDone}</div>
                </td>
                <td className="px-3 py-2"><AccountActions kind="teacher" id={x.id} userId={x.userId} isActive={x.isActive} name={x.name} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
