import { requireRole } from "@/lib/auth";
import { TicketInbox } from "@/components/assistant/TicketInbox";

export default async function SupportInboxPage() {
  await requireRole("SUPER_ADMIN");
  return <TicketInbox role="SUPER_ADMIN" />;
}
