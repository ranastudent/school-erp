import { apiGet } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import { PageTitle } from "@/components/ui";
import { sectionOptions, type ClassesResponse, type Year } from "@/lib/people";
import { PromoteForm } from "../PromoteForm";

export const dynamic = "force-dynamic";

export default async function PromotePage() {
  const { t } = await getT();
  const [classes, { years }] = await Promise.all([
    apiGet<ClassesResponse>("/api/academics/classes"),
    apiGet<{ years: Year[] }>("/api/academics/years"),
  ]);
  const current = years.find((y) => y.isCurrent);
  // Only years that start after the current one.
  const next = years.filter((y) => !y.isCurrent && (!current || y.startsOn > current.startsOn)).reverse();
  return (
    <>
      <PageTitle sub={t.people.promoteSub}>{t.people.promoteTitle}</PageTitle>
      <PromoteForm sections={sectionOptions(classes)} years={next} />
    </>
  );
}
