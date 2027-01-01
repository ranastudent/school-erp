"use client";

// Floating support chat. Talks only to /api/assistant/* on this site (server proxy).
import { useEffect, useRef, useState } from "react";
import { historyFor, type AssistantCard, type AssistantReply, type ChatMessage } from "@/lib/assistant";

type Child = { id: string; name: string };

const ERRORS: Record<string, string> = {
  too_many_requests: "অনেক বেশি প্রশ্ন পাঠানো হয়েছে, কয়েক মিনিট পর আবার চেষ্টা করুন।",
  backend_unreachable: "সার্ভার এখন জেগে উঠছে, একটু পরে আবার পাঠান।",
  unauthenticated: "আবার লগইন করুন।",
  demo_read_only: "ডেমো অ্যাকাউন্টে এই কাজটি বন্ধ রাখা হয়েছে।",
};

async function post(action: string, body: unknown) {
  const r = await fetch(`/api/assistant/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, data };
}

export function ChatWidget({
  greeting,
  suggestions,
  kids,
}: {
  greeting: string;
  suggestions: string[];
  kids?: Child[];
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [studentId, setStudentId] = useState<string>("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages, open]);

  async function send(message: string) {
    const m = message.trim();
    if (!m || busy) return;
    const next: ChatMessage[] = [...messages, { role: "user", text: m }];
    setMessages(next);
    setText("");
    setBusy(true);
    const r = await post("chat", { message: m, history: historyFor(messages), ...(studentId ? { studentId } : {}) });
    setBusy(false);
    if (r.ok) {
      const reply = (r.data as { reply: AssistantReply }).reply;
      setMessages([...next, { role: "assistant", text: reply.text, reply }]);
    } else {
      const code = (r.data as { error?: string }).error ?? "";
      setMessages([...next, { role: "assistant", text: ERRORS[code] ?? "দুঃখিত, এখন উত্তর দেওয়া যাচ্ছে না। একটু পরে চেষ্টা করুন।" }]);
    }
  }

  const lastSuggestions = [...messages].reverse().find((x) => x.reply)?.reply?.suggestions ?? suggestions;

  return (
    <>
      <button
        type="button"
        aria-label={open ? "সহায়তা চ্যাট বন্ধ করুন" : "সহায়তা চ্যাট খুলুন"}
        onClick={() => setOpen(!open)}
        className="fixed bottom-5 right-5 z-40 rounded-full bg-blue-700 px-5 py-3 text-sm font-medium text-white shadow-lg hover:bg-blue-800"
      >
        {open ? "✕ বন্ধ" : "💬 সহায়তা"}
      </button>
      {open && (
        <section
          role="dialog"
          aria-label="সহায়তা চ্যাট"
          className="fixed bottom-20 right-5 z-40 flex h-[32rem] max-h-[80vh] w-[22rem] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-xl border bg-white text-slate-900 shadow-2xl"
        >
          <header className="border-b bg-blue-700 px-4 py-3 text-white">
            <div className="font-semibold">সহায়ক</div>
            <div className="text-xs text-blue-100">স্কুলের তথ্য থেকে উত্তর দেয়; না জানলে অফিসে পাঠায়</div>
          </header>
          {kids && kids.length > 1 && (
            <label className="flex items-center gap-2 border-b px-4 py-2 text-xs text-slate-600">
              সন্তান
              <select
                aria-label="কোন সন্তানের তথ্য"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="rounded border px-2 py-1"
              >
                <option value="">সবাই</option>
                {kids.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div data-testid="chat-messages" className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm">
            <Bubble role="assistant">{greeting}</Bubble>
            {messages.map((m, i) => (
              <div key={i}>
                <Bubble role={m.role}>{m.text}</Bubble>
                {m.reply?.cards.map((c, j) => <CardView key={j} card={c} />)}
                {m.reply && m.reply.sources.length > 0 && (
                  <p className="mt-1 text-xs text-slate-500">উৎস: {m.reply.sources.map((s) => s.label).join(", ")}</p>
                )}
              </div>
            ))}
            {busy && <p className="text-xs text-slate-500">লিখছে…</p>}
            <div ref={end} />
          </div>
          {lastSuggestions.length > 0 && (
            <div className="flex flex-wrap gap-1 border-t px-3 py-2">
              {lastSuggestions.slice(0, 4).map((s) => (
                <button key={s} type="button" onClick={() => send(s)} className="rounded-full border px-2 py-1 text-xs hover:bg-slate-100">
                  {s}
                </button>
              ))}
            </div>
          )}
          <form
            className="flex gap-2 border-t p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(text);
            }}
          >
            <label htmlFor="assistant-input" className="sr-only">
              আপনার প্রশ্ন
            </label>
            <input
              id="assistant-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={1000}
              placeholder="প্রশ্ন লিখুন…"
              className="flex-1 rounded-md border px-3 py-2 text-sm"
            />
            <button disabled={busy || !text.trim()} className="rounded-md bg-blue-700 px-3 py-2 text-sm text-white disabled:opacity-50">
              পাঠান
            </button>
          </form>
        </section>
      )}
    </>
  );
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  return (
    <div className={role === "user" ? "flex justify-end" : "flex justify-start"}>
      <p
        data-role={role}
        className={`max-w-[85%] whitespace-pre-line rounded-lg px-3 py-2 ${role === "user" ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-900"}`}
      >
        {children}
      </p>
    </div>
  );
}

function CardView({ card }: { card: AssistantCard }) {
  switch (card.type) {
    case "table":
      return (
        <div className="mt-2 rounded-md border">
          <div className="border-b bg-slate-50 px-3 py-1 text-xs font-semibold">{card.title}</div>
          <table className="w-full text-xs">
            <tbody>
              {card.rows.map(([k, v], i) => (
                <tr key={i} className="border-b last:border-0">
                  <th className="w-1/3 px-3 py-1 text-left font-normal text-slate-500">{k}</th>
                  <td className="px-3 py-1">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "list":
      return (
        <div className="mt-2 rounded-md border">
          <div className="border-b bg-slate-50 px-3 py-1 text-xs font-semibold">{card.title}</div>
          <ul className="list-disc space-y-1 py-2 pl-7 pr-3 text-xs">
            {card.items.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        </div>
      );
    case "link":
      return (
        <a href={card.href} className="mt-2 inline-block text-xs text-blue-700 underline">
          {card.label}
        </a>
      );
    case "inquiry_form":
      return <InquiryForm prefill={card.prefill} />;
    case "ticket_form":
      return <TicketForm prefill={card.prefill} />;
    case "leave_form":
      return <LeaveForm prefill={card.prefill} />;
  }
}

function Done({ children }: { children: React.ReactNode }) {
  return <p className="mt-2 rounded-md bg-green-50 px-3 py-2 text-xs text-green-800">{children}</p>;
}

const input = "w-full rounded border px-2 py-1 text-xs";

function InquiryForm({ prefill }: { prefill: { subject: string; message: string } }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  if (state === "sent") return <Done>আপনার প্রশ্ন অফিসে পাঠানো হয়েছে। শীঘ্রই যোগাযোগ করা হবে।</Done>;
  return (
    <form
      aria-label="অফিসে প্রশ্ন পাঠান"
      className="mt-2 space-y-2 rounded-md border p-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setState("sending");
        const r = await post("inquiry", {
          name: f.get("name"),
          phone: f.get("phone"),
          subject: prefill.subject,
          message: f.get("message"),
        });
        if (r.ok) setState("sent");
        else {
          setState("error");
          setError("নাম, সঠিক ফোন নম্বর ও প্রশ্ন দিন।");
        }
      }}
    >
      <input name="name" aria-label="আপনার নাম" placeholder="আপনার নাম" required minLength={2} className={input} />
      <input name="phone" aria-label="ফোন নম্বর" placeholder="ফোন নম্বর" required className={input} />
      <textarea name="message" aria-label="প্রশ্ন" defaultValue={prefill.message} required minLength={5} className={input} />
      {state === "error" && <p className="text-xs text-red-600">{error}</p>}
      <button disabled={state === "sending"} className="rounded bg-blue-700 px-3 py-1 text-xs text-white">
        অফিসে পাঠান
      </button>
    </form>
  );
}

function TicketForm({ prefill }: { prefill: { subject: string; message: string; studentId?: string; category: string } }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  if (state === "sent") return <Done>আপনার প্রশ্ন পাঠানো হয়েছে। উত্তর এলে &quot;সহায়তা&quot; পাতায় দেখতে পাবেন।</Done>;
  return (
    <form
      aria-label="শিক্ষক বা অফিসকে জিজ্ঞেস করুন"
      className="mt-2 space-y-2 rounded-md border p-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setState("sending");
        const r = await post("ticket", {
          subject: prefill.subject,
          message: f.get("message"),
          category: prefill.category,
          ...(prefill.studentId ? { studentId: prefill.studentId } : {}),
        });
        setState(r.ok ? "sent" : "error");
      }}
    >
      <textarea name="message" aria-label="প্রশ্ন" defaultValue={prefill.message} required minLength={3} className={input} />
      {state === "error" && <p className="text-xs text-red-600">পাঠানো যায়নি, আবার চেষ্টা করুন।</p>}
      <button disabled={state === "sending"} className="rounded bg-blue-700 px-3 py-1 text-xs text-white">
        প্রশ্ন পাঠান
      </button>
    </form>
  );
}

function LeaveForm({ prefill }: { prefill: { fromDate: string; toDate: string; studentId?: string; reason: string } }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  if (state === "sent") return <Done>ছুটির আবেদন জমা হয়েছে। অনুমোদন হলে জানতে পারবেন।</Done>;
  return (
    <form
      aria-label="ছুটির আবেদন"
      className="mt-2 space-y-2 rounded-md border p-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setState("sending");
        const r = await post("leave", {
          type: f.get("type"),
          fromDate: f.get("fromDate"),
          toDate: f.get("toDate"),
          reason: f.get("reason"),
          ...(prefill.studentId ? { studentId: prefill.studentId } : {}),
        });
        if (r.ok) setState("sent");
        else {
          const code = (r.data as { error?: string }).error;
          setError(code === "overlapping_leave" ? "এই তারিখে আগেই আবেদন আছে।" : code === "invalid_range" ? "তারিখ ঠিক করুন।" : "জমা দেওয়া যায়নি।");
          setState("error");
        }
      }}
    >
      <select name="type" aria-label="ছুটির ধরন" defaultValue="SICK" className={input}>
        <option value="SICK">অসুস্থতা</option>
        <option value="CASUAL">নৈমিত্তিক</option>
        <option value="FAMILY">পারিবারিক</option>
        <option value="OTHER">অন্যান্য</option>
      </select>
      <div className="flex gap-2">
        <input type="date" name="fromDate" aria-label="শুরুর তারিখ" defaultValue={prefill.fromDate} required className={input} />
        <input type="date" name="toDate" aria-label="শেষ তারিখ" defaultValue={prefill.toDate} required className={input} />
      </div>
      <textarea name="reason" aria-label="কারণ" defaultValue={prefill.reason} required minLength={3} className={input} />
      {state === "error" && <p className="text-xs text-red-600">{error}</p>}
      <button disabled={state === "sending"} className="rounded bg-blue-700 px-3 py-1 text-xs text-white">
        আবেদন জমা দিন
      </button>
    </form>
  );
}
