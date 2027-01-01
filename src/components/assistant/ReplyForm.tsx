"use client";

import { useActionState } from "react";
import { closeTicket, replyTicket, type InboxState } from "./actions";

export function ReplyForm({ id, canReply }: { id: string; canReply: boolean }) {
  const [state, action, pending] = useActionState<InboxState, FormData>(replyTicket.bind(null, id), {});
  return (
    <div className="mt-3 space-y-2">
      {canReply && (
        <form action={action} aria-label="উত্তর দিন" className="space-y-2">
          <label htmlFor={`reply-${id}`} className="sr-only">
            উত্তর
          </label>
          <textarea id={`reply-${id}`} name="reply" required minLength={2} maxLength={2000} placeholder="উত্তর লিখুন…" className="w-full rounded border px-3 py-2 text-sm" />
          {state.error && <p className="text-xs text-red-600">{state.error}</p>}
          <button disabled={pending} className="rounded bg-blue-700 px-3 py-1 text-sm text-white disabled:opacity-50">
            উত্তর পাঠান
          </button>
        </form>
      )}
      <form action={closeTicket.bind(null, id)}>
        <button className="rounded border px-3 py-1 text-xs text-slate-600 hover:bg-slate-100">বন্ধ করুন</button>
      </form>
    </div>
  );
}
