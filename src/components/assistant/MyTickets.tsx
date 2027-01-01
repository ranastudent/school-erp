import { apiGet } from "@/lib/auth";
import type { SupportTicket } from "@/lib/assistant";
import { dateText } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";
import { Card, PageTitle } from "@/components/ui";

/** The signed-in user's own questions sent through the assistant, with replies. */
export async function MyTickets() {
  const { lang, t } = await getT();
  const { items } = await apiGet<{ items: SupportTicket[] }>("/api/assistant/tickets/mine");
  return (
    <>
      <PageTitle sub={t.tickets.mineSub}>{t.tickets.mineTitle}</PageTitle>
      {items.length === 0 ? (
        <Card title={t.tickets.none}>
          <p className="text-sm text-slate-600">{t.tickets.mineEmpty}</p>
        </Card>
      ) : (
        <ul data-testid="my-tickets" className="space-y-3">
          {items.map((tk) => (
            <li key={tk.id} className="rounded-lg border bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {dateText(lang, tk.createdAt)} · {t.tickets.category[tk.category]}
                </span>
                <span className={tk.status === "ANSWERED" ? "text-green-700" : tk.status === "OPEN" ? "text-amber-700" : ""}>
                  {t.tickets.status[tk.status]}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-slate-900">{tk.message}</p>
              {tk.reply && (
                <div className="mt-3 rounded-md bg-green-50 p-3 text-sm text-green-900">
                  <span className="font-medium">{t.tickets.answer}</span>
                  <span className="whitespace-pre-line">{tk.reply}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
