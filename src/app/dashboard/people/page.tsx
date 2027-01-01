import Link from "next/link";
import { apiGet } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import { num } from "@/lib/i18n";
import { PageTitle } from "@/components/ui";
import { sectionOptions, type ClassesResponse, type StudentsResponse } from "@/lib/people";
import { AccountActions } from "./forms";

export const dynamic = "force-dynamic";

type Search = { q?: string; sectionId?: string; status?: string; page?: string };

export default async function StudentsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const { t, lang } = await getT();
  const p = t.people;
  const qs = new URLSearchParams();
  if (sp.q) qs.set("q", sp.q);
  if (sp.sectionId) qs.set("sectionId", sp.sectionId);
  if (sp.status) qs.set("status", sp.status);
  qs.set("page", String(Math.max(1, Number(sp.page) || 1)));
  qs.set("pageSize", "50");
  const [list, classes] = await Promise.all([
    apiGet<StudentsResponse>(`/api/people/students?${qs}`),
    apiGet<ClassesResponse>("/api/academics/classes"),
  ]);
  const sections = sectionOptions(classes);
  const pages = Math.max(1, Math.ceil(list.total / list.pageSize));
  const pageLink = (n: number) => {
    const q = new URLSearchParams(qs);
    q.set("page", String(n));
    q.delete("pageSize");
    return `/dashboard/people?${q}`;
  };
  return (
    <>
      <PageTitle sub={p.studentsSub}>{p.studentsTitle}</PageTitle>
      <form className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border bg-surface p-4" role="search">
        <label className="text-sm">
          <span className="mb-1 block text-muted">{p.search}</span>
          <input name="q" defaultValue={sp.q} className="rounded-md border px-3 py-2 text-sm" />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">{p.section}</span>
          <select name="sectionId" defaultValue={sp.sectionId ?? ""} className="rounded-md border px-3 py-2 text-sm">
            <option value="">{p.allSections}</option>
            {sections.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">{p.status}</span>
          <select name="status" defaultValue={sp.status ?? "active"} className="rounded-md border px-3 py-2 text-sm">
            <option value="active">{p.active}</option>
            <option value="inactive">{p.inactive}</option>
            <option value="all">{p.all}</option>
          </select>
        </label>
        <button className="rounded-md bg-primary px-4 py-2 text-sm text-on-primary hover:bg-primary-hover">{p.find}</button>
        <span className="ml-auto text-sm text-muted">{p.total}: {num(lang, list.total)} · {list.year.name}</span>
      </form>

      <div className="overflow-x-auto rounded-xl border bg-surface shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-subtle text-left text-muted">
            <tr>
              <th className="px-3 py-2">{p.colNo}</th>
              <th className="px-3">{p.colName}</th>
              <th className="px-3">{p.colClass}</th>
              <th className="px-3">{p.colRoll}</th>
              <th className="px-3">{p.colGuardian}</th>
              <th className="px-3">{p.colLogin}</th>
              <th className="px-3" />
            </tr>
          </thead>
          <tbody>
            {list.items.map((s) => (
              <tr key={s.id} className={`border-t align-top ${s.isActive ? "" : "opacity-60"}`}>
                <td className="px-3 py-2 font-mono text-xs">{s.studentNo}</td>
                <td className="px-3 py-2">
                  <Link href={`/dashboard/people/students/${s.id}?no=${encodeURIComponent(s.studentNo)}`} className="font-medium text-link hover:underline">{s.name}</Link>
                </td>
                <td className="px-3 py-2">{s.enrollment ? `${s.enrollment.className} · ${s.enrollment.sectionName}` : <span className="text-muted">{p.notEnrolled}</span>}</td>
                <td className="px-3 py-2">{s.enrollment ? num(lang, s.enrollment.roll) : "—"}</td>
                <td className="px-3 py-2">{s.guardian ? <>{s.guardian.name}<div className="text-xs text-muted">{s.guardian.phone}</div></> : "—"}</td>
                <td className="px-3 py-2">
                  <span className="font-mono text-xs">{s.username}</span>
                  <div className={`text-xs ${s.pendingFirstLogin ? "text-accent-text" : "text-muted"}`}>{!s.isActive ? p.inactive : s.pendingFirstLogin ? p.pendingLogin : p.loginDone}</div>
                </td>
                <td className="px-3 py-2"><AccountActions kind="student" id={s.id} userId={s.userId} isActive={s.isActive} name={s.name} /></td>
              </tr>
            ))}
            {!list.items.length && (
              <tr><td colSpan={7} className="px-3 py-6 text-center text-muted">{p.none}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          {list.page > 1 ? <Link href={pageLink(list.page - 1)} className="text-link hover:underline">{p.prev}</Link> : <span />}
          <span className="text-muted">{num(lang, list.page)} / {num(lang, pages)}</span>
          {list.page < pages ? <Link href={pageLink(list.page + 1)} className="text-link hover:underline">{p.next}</Link> : <span />}
        </div>
      )}
    </>
  );
}
