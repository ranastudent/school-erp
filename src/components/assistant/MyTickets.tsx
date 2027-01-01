import { apiGet } from "@/lib/auth";
import { TICKET_CATEGORY_BN, TICKET_STATUS_BN, type SupportTicket } from "@/lib/assistant";
import { Card, PageTitle } from "@/components/ui";

const date = (s: string) => new Date(s).toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });

/** The signed-in user's own questions sent through the assistant, with replies. */
export async function MyTickets() {
  const { items } = await apiGet<{ items: SupportTicket[] }>("/api/assistant/tickets/mine");
  return (
    <>
      <PageTitle sub="সহায়কের মাধ্যমে পাঠানো আপনার প্রশ্ন ও উত্তর">সহায়তা</PageTitle>
      {items.length === 0 ? (
        <Card title="কোনো প্রশ্ন নেই">
          <p className="text-sm text-slate-600">নিচের ডানদিকের &quot;সহায়তা&quot; বোতামে প্রশ্ন করুন। সহায়ক উত্তর না জানলে প্রশ্নটি শিক্ষক বা অফিসে পাঠাতে পারবেন।</p>
        </Card>
      ) : (
        <ul data-testid="my-tickets" className="space-y-3">
          {items.map((t) => (
            <li key={t.id} className="rounded-lg border bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {date(t.createdAt)} · {TICKET_CATEGORY_BN[t.category]}
                </span>
                <span className={t.status === "ANSWERED" ? "text-green-700" : t.status === "OPEN" ? "text-amber-700" : ""}>{TICKET_STATUS_BN[t.status]}</span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-slate-900">{t.message}</p>
              {t.reply && (
                <div className="mt-3 rounded-md bg-green-50 p-3 text-sm text-green-900">
                  <span className="font-medium">উত্তর: </span>
                  <span className="whitespace-pre-line">{t.reply}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
