import { ApiError } from "@/lib/api";
import { apiGet } from "@/lib/auth";
import { TICKET_CATEGORY_BN, TICKET_STATUS_BN, type InboxTicket } from "@/lib/assistant";
import { ROLE_LABEL_BN, type AppRole } from "@/lib/rbac";
import { Card, PageTitle } from "@/components/ui";
import { ReplyForm } from "./ReplyForm";

const date = (s: string) => new Date(s).toLocaleDateString("bn-BD", { day: "numeric", month: "long", timeZone: "Asia/Dhaka" });

const SCOPE: Record<string, string> = {
  TEACHER: "আপনি যে শাখার শ্রেণি শিক্ষক, সেই শাখার শিক্ষার্থী ও অভিভাবকদের প্রশ্ন",
  ACCOUNTANT: "ফি-সংক্রান্ত প্রশ্ন",
  HEADMASTER: "সব প্রশ্ন",
  SUPER_ADMIN: "সব প্রশ্ন",
};

/** Staff inbox of questions the assistant handed over to a person. */
export async function TicketInbox({ role }: { role: AppRole }) {
  let items: InboxTicket[] | null = null;
  try {
    items = (await apiGet<{ items: InboxTicket[] }>("/api/assistant/tickets")).items;
  } catch (e) {
    if (!(e instanceof ApiError && e.status === 403)) throw e;
  }
  return (
    <>
      <PageTitle sub={`সহায়কের মাধ্যমে আসা ${SCOPE[role] ?? "প্রশ্ন"}`}>সহায়তা ইনবক্স</PageTitle>
      {items === null ? (
        <Card title="ইনবক্স নেই">
          <p className="text-sm text-slate-600">শ্রেণি শিক্ষক না হলে আপনার কাছে প্রশ্ন আসে না। ডানদিকের নিচের &quot;সহায়তা&quot; বোতামে নিজের কাজের হিসাব জিজ্ঞেস করতে পারেন।</p>
        </Card>
      ) : items.length === 0 ? (
        <Card title="কোনো প্রশ্ন নেই">
          <p className="text-sm text-slate-600">এখন উত্তরের অপেক্ষায় কোনো প্রশ্ন নেই।</p>
        </Card>
      ) : (
        <ul data-testid="inbox" className="space-y-3">
          {items.map((t) => (
            <li key={t.id} className="rounded-lg border bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {date(t.createdAt)} · {t.askedBy.name} ({ROLE_LABEL_BN[t.askedBy.role as AppRole] ?? t.askedBy.role}){t.student ? ` · শিক্ষার্থী: ${t.student}` : ""} · {TICKET_CATEGORY_BN[t.category]}
                </span>
                <span className={t.status === "OPEN" ? "text-amber-700" : t.status === "ANSWERED" ? "text-green-700" : ""}>{TICKET_STATUS_BN[t.status]}</span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-slate-900">{t.message}</p>
              {t.reply && (
                <div className="mt-3 rounded-md bg-green-50 p-3 text-sm text-green-900">
                  <span className="font-medium">উত্তর: </span>
                  <span className="whitespace-pre-line">{t.reply}</span>
                </div>
              )}
              {t.status !== "CLOSED" && <ReplyForm id={t.id} canReply={t.status === "OPEN"} />}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
