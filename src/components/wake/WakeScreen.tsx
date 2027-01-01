"use client";

// Shown while the free Render API wakes up. Polls /api/wake; as soon as the API (and its AI
// assistant) answer, the bear stands up and the visitor goes on to the page — no reload.
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bear } from "./Bear";

const bn = (n: number) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
const clock = (s: number) => `${bn(Math.floor(s / 60))}:${bn(s % 60).padStart(2, "০")}`;
const EXPECTED = 60; // seconds a free service usually needs

export function WakeScreen({ next }: { next: string }) {
  const router = useRouter();
  const [elapsed, setElapsed] = useState(0);
  const [server, setServer] = useState(false);
  const [ai, setAi] = useState<string | null>(null);
  const awake = server && ai !== null;
  const done = useRef(false);

  useEffect(() => {
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let stop = false;
    (async () => {
      while (!stop && !done.current) {
        try {
          const r = await fetch("/api/wake", { cache: "no-store" });
          const d = (await r.json()) as { server: boolean; ai: string | null };
          if (stop) return;
          setServer(d.server);
          setAi(d.ai);
          if (d.server && d.ai !== null) {
            done.current = true;
            setTimeout(() => {
              router.replace(next);
              router.refresh();
            }, 1800); // let the bear stand up first
            return;
          }
        } catch {
          /* the frontend itself may be restarting; try again */
        }
        await new Promise((ok) => setTimeout(ok, 2500));
      }
    })();
    return () => {
      stop = true;
    };
  }, [next, router]);

  const left = Math.max(0, EXPECTED - elapsed);
  const pct = awake ? 100 : Math.min(95, Math.round((elapsed / EXPECTED) * 90));

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-sky-100 to-white px-4 py-10">
      <div className="w-full max-w-lg text-center">
        <div className="flex justify-center">
          <Bear awake={awake} />
        </div>
        <h1 data-testid="wake-title" className="mt-4 text-2xl font-semibold text-slate-900">
          {awake ? "জেগে উঠেছে! নিয়ে যাচ্ছি…" : "সার্ভার ঘুম থেকে জাগছে…"}
        </h1>
        {!awake && (
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            এই সাইটটি Render-এর ফ্রি সার্ভিসে চলে। ১৫ মিনিট কেউ ব্যবহার না করলে সার্ভার ঘুমিয়ে পড়ে। আপনি আসার সাথে সাথেই আমরা তাকে
            জাগাচ্ছি — সাধারণত ১ মিনিট, কখনো তার একটু বেশি সময় লাগে। জেগে উঠলেই পাতাটি নিজে থেকে খুলে যাবে, রিফ্রেশ করতে হবে না।
          </p>
        )}

        <div className="mt-6 rounded-xl border bg-white p-4 shadow-sm">
          <div className="flex items-baseline justify-center gap-3">
            <span data-testid="wake-timer" aria-live="off" className="font-mono text-4xl font-bold tabular-nums text-slate-900">
              {clock(elapsed)}
            </span>
            <span className="text-xs text-slate-500">
              {awake ? "সম্পন্ন" : left > 0 ? `আনুমানিক বাকি ${bn(left)} সেকেন্ড` : "আর একটু অপেক্ষা করুন…"}
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="জাগার অগ্রগতি">
            <div className={`h-full rounded-full transition-all duration-700 ${awake ? "bg-green-500" : "bg-amber-400"}`} style={{ width: `${pct}%` }} />
          </div>
          <ul className="mt-4 space-y-1 text-left text-sm" aria-live="polite">
            <li className="flex justify-between">
              <span>সার্ভার ও ডাটাবেস</span>
              <span className={server ? "text-green-700" : "text-amber-700"}>{server ? "✓ জেগেছে" : "ঘুমাচ্ছে…"}</span>
            </li>
            <li className="flex justify-between">
              <span>এআই সহায়ক</span>
              <span className={ai ? "text-green-700" : "text-amber-700"}>{ai ? `✓ প্রস্তুত${ai === "gemini" ? " (Gemini)" : ""}` : "অপেক্ষা…"}</span>
            </li>
          </ul>
          {elapsed > 180 && !awake && (
            <p className="mt-3 text-xs text-slate-500">স্বাভাবিকের চেয়ে বেশি সময় লাগছে। আমরা চেষ্টা চালিয়ে যাচ্ছি; চাইলে কিছুক্ষণ পর আবার আসুন।</p>
          )}
        </div>
      </div>
    </main>
  );
}
