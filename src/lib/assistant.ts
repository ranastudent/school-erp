// Shapes of the backend's assistant replies (keep in sync with school-erp-backend README "AI support assistant").
export type AssistantCard =
  | { type: "table"; title: string; rows: [string, string][] }
  | { type: "list"; title: string; items: string[] }
  | { type: "link"; label: string; href: string }
  | { type: "inquiry_form"; prefill: { subject: string; message: string } }
  | { type: "ticket_form"; prefill: { subject: string; message: string; studentId?: string; category: string } }
  | { type: "leave_form"; prefill: { fromDate: string; toDate: string; studentId?: string; reason: string } };

export type AssistantReply = {
  text: string;
  topic: string;
  engine: "gemini" | "rules";
  handover: boolean;
  cards: AssistantCard[];
  sources: { label: string; href?: string }[];
  suggestions: string[];
};

export type ChatMessage = { role: "user" | "assistant"; text: string; reply?: AssistantReply };

/** Last messages sent back to the API for follow-up questions. */
export function historyFor(messages: ChatMessage[]) {
  return messages.slice(-8).map((m) => ({ role: m.role, text: m.text.slice(0, 2000) }));
}

export type SupportTicket = {
  id: string;
  category: "GENERAL" | "FEES" | "ACADEMIC" | "ATTENDANCE" | "LEAVE";
  subject: string;
  message: string;
  status: "OPEN" | "ANSWERED" | "CLOSED";
  reply: string | null;
  repliedAt: string | null;
  studentId: string | null;
  createdAt: string;
};

export const TICKET_STATUS_BN: Record<SupportTicket["status"], string> = {
  OPEN: "অপেক্ষমাণ",
  ANSWERED: "উত্তর দেওয়া হয়েছে",
  CLOSED: "বন্ধ",
};

export const TICKET_CATEGORY_BN: Record<SupportTicket["category"], string> = {
  GENERAL: "সাধারণ",
  FEES: "ফি",
  ACADEMIC: "পড়াশোনা ও ফলাফল",
  ATTENDANCE: "হাজিরা",
  LEAVE: "ছুটি",
};

export type InboxTicket = SupportTicket & {
  askedBy: { name: string; role: string };
  student: string | null;
};
