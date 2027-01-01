"use client";

import { useActionState } from "react";
import { closeTicket, replyTicket, type InboxState } from "./actions";
import { useT } from "@/components/prefs/I18nProvider";

export function ReplyForm({ id, canReply }: { id: string; canReply: boolean }) {
  const t = useT();
  const [state, action, pending] = useActionState<InboxState, FormData>(replyTicket.bind(null, id), {});
  return (
    <div className="mt-3 space-y-2">
      {canReply && (
        <form action={action} aria-label={t.tickets.replyForm} className="space-y-2">
          <label htmlFor={`reply-${id}`} className="sr-only">
            {t.tickets.replyLabel}
          </label>
          <textarea id={`reply-${id}`} name="reply" required minLength={2} maxLength={2000} placeholder={t.tickets.replyPlaceholder} className="w-full rounded border px-3 py-2 text-sm" />
          {state.error && <p className="text-xs text-red-600">{state.error}</p>}
          <button disabled={pending} className="rounded bg-blue-700 px-3 py-1 text-sm text-white disabled:opacity-50">
            {t.tickets.send}
          </button>
        </form>
      )}
      <form action={closeTicket.bind(null, id)}>
        <button className="rounded border px-3 py-1 text-xs text-slate-600 hover:bg-slate-100">{t.tickets.close}</button>
      </form>
    </div>
  );
}
