import { requireRole } from "@/lib/auth";
import { PeopleTabs } from "./Tabs";

export default async function PeopleLayout({ children }: { children: React.ReactNode }) {
  await requireRole("SUPER_ADMIN", "HEADMASTER");
  return (
    <>
      <PeopleTabs />
      {children}
    </>
  );
}
