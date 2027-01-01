import { apiGet } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import { PageTitle } from "@/components/ui";
import { sectionOptions, type ClassesResponse } from "@/lib/people";
import { ImportFlow } from "../ImportFlow";

export const dynamic = "force-dynamic";

export default async function ImportPage() {
  const { t } = await getT();
  const classes = await apiGet<ClassesResponse>("/api/academics/classes");
  return (
    <>
      <PageTitle sub={t.people.importSub}>{t.people.importTitle}</PageTitle>
      <ImportFlow sections={sectionOptions(classes)} />
    </>
  );
}
