import { requireRole } from "@/lib/auth";
import { TicketInbox } from "@/components/assistant/TicketInbox";

export default async function SupportInboxPage() {
  await requireRole("HEADMASTER");
  return <TicketInbox role="HEADMASTER" />;
}
