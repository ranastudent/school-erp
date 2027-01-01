import Link from "next/link";
import { notFound } from "next/navigation";
import { apiGet } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import { PageTitle } from "@/components/ui";
import { sectionOptions, type ClassesResponse, type StudentsResponse } from "@/lib/people";
import { AccountActions, EditStudentForm } from "../../forms";

export const dynamic = "force-dynamic";

export default async function EditStudentPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ no?: string }> }) {
  const { id } = await params;
  const { t } = await getT();
  const p = t.people;
  // Look the student up through the list endpoint (by id among all statuses).
  const [list, classes] = await Promise.all([
    apiGet<StudentsResponse>(`/api/people/students?status=all&pageSize=100&q=${encodeURIComponent((await searchParams).no ?? "")}`),
    apiGet<ClassesResponse>("/api/academics/classes"),
  ]);
  let s = list.items.find((x) => x.id === id);
  if (!s && list.total > list.items.length) {
    for (let page = 2; !s && (page - 1) * 100 < list.total; page++) {
      const more = await apiGet<StudentsResponse>(`/api/people/students?status=all&pageSize=100&page=${page}`);
      s = more.items.find((x) => x.id === id);
    }
  }
  if (!s) notFound();
  return (
    <>
      <Link href="/dashboard/people" className="text-sm text-link hover:underline">{p.back}</Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <PageTitle sub={`${s.studentNo} · ${s.username}`}>{s.name}</PageTitle>
        <AccountActions kind="student" id={s.id} userId={s.userId} isActive={s.isActive} name={s.name} />
      </div>
      <EditStudentForm sections={sectionOptions(classes)} s={s} />
    </>
  );
}
