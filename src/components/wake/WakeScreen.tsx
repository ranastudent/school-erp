"use client";

// Shown while the free Render API wakes up. Polls /api/wake; as soon as the API (and its AI
// assistant) answer, the bear stands up and the visitor goes on to the page — no reload.
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bear } from "./Bear";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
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
    <main lang="en" className="flex min-h-screen items-center justify-center bg-gradient-to-b from-sky-100 to-white px-4 py-10">
      <div className="w-full max-w-lg text-center">
        <div className="flex justify-center">
          <Bear awake={awake} />
        </div>
        <h1 data-testid="wake-title" className="mt-4 text-2xl font-semibold text-slate-900">
          {awake ? "Awake! Taking you there…" : "The server is waking up…"}
        </h1>
        {!awake && (
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            This site runs on Render&apos;s free plan, which puts the server to sleep after 15 minutes without visitors. We started
            waking it the moment you arrived — it usually takes about 1 minute, sometimes a little more. The page will open by itself
            as soon as it&apos;s up; no need to refresh.
          </p>
        )}

        <div className="mt-6 rounded-xl border bg-white p-4 shadow-sm">
          <div className="flex items-baseline justify-center gap-3">
            <span data-testid="wake-timer" aria-live="off" className="font-mono text-4xl font-bold tabular-nums text-slate-900">
              {clock(elapsed)}
            </span>
            <span className="text-xs text-slate-500">
              {awake ? "Done" : left > 0 ? `about ${left} s left` : "Almost there…"}
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Wake-up progress">
            <div className={`h-full rounded-full transition-all duration-700 ${awake ? "bg-green-500" : "bg-amber-400"}`} style={{ width: `${pct}%` }} />
          </div>
          <ul className="mt-4 space-y-1 text-left text-sm" aria-live="polite">
            <li className="flex justify-between">
              <span>Server &amp; database</span>
              <span className={server ? "text-green-700" : "text-amber-700"}>{server ? "✓ Awake" : "Sleeping…"}</span>
            </li>
            <li className="flex justify-between">
              <span>AI assistant</span>
              <span className={ai ? "text-green-700" : "text-amber-700"}>{ai ? `✓ Ready${ai === "gemini" ? " (Gemini)" : ""}` : "Waiting…"}</span>
            </li>
          </ul>
          {elapsed > 180 && !awake && (
            <p className="mt-3 text-xs text-slate-500">This is taking longer than usual. We&apos;ll keep trying — or come back in a few minutes.</p>
          )}
        </div>
      </div>
    </main>
  );
}
