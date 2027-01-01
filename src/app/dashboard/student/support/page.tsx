import { requireRole } from "@/lib/auth";
import { MyTickets } from "@/components/assistant/MyTickets";

export default async function SupportPage() {
  await requireRole("STUDENT");
  return <MyTickets />;
}
