import { ApiError } from "@/lib/api";
import { apiGet } from "@/lib/auth";
import type { InboxTicket } from "@/lib/assistant";
import { dateText } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";
import type { AppRole } from "@/lib/rbac";
import { Card, PageTitle } from "@/components/ui";
import { ReplyForm } from "./ReplyForm";

/** Staff inbox of questions the assistant handed over to a person. */
export async function TicketInbox({ role }: { role: AppRole }) {
  const { lang, t } = await getT();
  let items: InboxTicket[] | null = null;
  try {
    items = (await apiGet<{ items: InboxTicket[] }>("/api/assistant/tickets")).items;
  } catch (e) {
    if (!(e instanceof ApiError && e.status === 403)) throw e;
  }
  return (
    <>
      <PageTitle sub={t.tickets.inboxSub(t.tickets.scope[role] ?? t.tickets.scopeDefault)}>{t.tickets.inboxTitle}</PageTitle>
      {items === null ? (
        <Card title={t.tickets.noInbox}>
          <p className="text-sm text-slate-600">{t.tickets.noInboxBody}</p>
        </Card>
      ) : items.length === 0 ? (
        <Card title={t.tickets.none}>
          <p className="text-sm text-slate-600">{t.tickets.inboxEmpty}</p>
        </Card>
      ) : (
        <ul data-testid="inbox" className="space-y-3">
          {items.map((tk) => (
            <li key={tk.id} className="rounded-lg border bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {dateText(lang, tk.createdAt, false)} · {tk.askedBy.name} ({t.roles[tk.askedBy.role as AppRole] ?? tk.askedBy.role})
                  {tk.student ? ` · ${t.tickets.student}: ${tk.student}` : ""} · {t.tickets.category[tk.category]}
                </span>
                <span className={tk.status === "OPEN" ? "text-amber-700" : tk.status === "ANSWERED" ? "text-green-700" : ""}>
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
              {tk.status !== "CLOSED" && <ReplyForm id={tk.id} canReply={tk.status === "OPEN"} />}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
