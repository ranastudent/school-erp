"use server";

// Staff inbox actions: reply to / close a handed-over question. The API re-checks who may.
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { api } from "@/lib/api";
import { getToken, requireRole } from "@/lib/auth";

export type InboxState = { error?: string; ok?: boolean };

const STAFF = ["SUPER_ADMIN", "HEADMASTER", "TEACHER", "ACCOUNTANT"] as const;

export async function replyTicket(id: string, _prev: InboxState, form: FormData): Promise<InboxState> {
  await requireRole(...STAFF);
  const p = z.object({ reply: z.string().trim().min(2).max(2000) }).safeParse({ reply: form.get("reply") });
  if (!p.success) return { error: "উত্তর লিখুন (কমপক্ষে ২ অক্ষর)।" };
  try {
    await api(`/api/assistant/tickets/${encodeURIComponent(id)}/reply`, { method: "POST", body: p.data, token: await getToken() });
  } catch {
    return { error: "উত্তর পাঠানো যায়নি।" };
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

export async function closeTicket(id: string): Promise<void> {
  await requireRole(...STAFF);
  await api(`/api/assistant/tickets/${encodeURIComponent(id)}/close`, { method: "POST", token: await getToken() }).catch(() => undefined);
  revalidatePath("/dashboard", "layout");
}
