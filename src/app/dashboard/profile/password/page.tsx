import { requireRole } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import { ROLE_HOME } from "@/lib/rbac";
import { PageTitle } from "@/components/ui";
import { PasswordForm } from "./PasswordForm";

export default async function PasswordPage({ searchParams }: { searchParams: Promise<{ first?: string }> }) {
  const s = await requireRole();
  const { t } = await getT();
  const first = (await searchParams).first === "1";
  return (
    <>
      <PageTitle sub={first ? t.password.first : t.password.sub}>{t.password.title}</PageTitle>
      <PasswordForm home={ROLE_HOME[s.role]} />
    </>
  );
}
