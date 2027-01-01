import { apiGet } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import { PageTitle } from "@/components/ui";
import { sectionOptions, type ClassesResponse } from "@/lib/people";
import { AddStudentForm } from "../forms";

export const dynamic = "force-dynamic";

export default async function AddStudentPage() {
  const { t } = await getT();
  const classes = await apiGet<ClassesResponse>("/api/academics/classes");
  return (
    <>
      <PageTitle sub={t.people.addSub}>{t.people.addTitle}</PageTitle>
      <AddStudentForm sections={sectionOptions(classes)} />
    </>
  );
}
