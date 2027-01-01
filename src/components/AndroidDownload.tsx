import { headers } from "next/headers";
import { ANDROID_APP } from "@/lib/android";
import { num } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";

/** "Download for Android" — hidden inside the app itself (its WebView announces SchoolERPApp). */
export async function AndroidDownload() {
  const ua = (await headers()).get("user-agent") ?? "";
  if (ua.includes("SchoolERPApp/")) return null;
  const { lang, t } = await getT();
  const kb = Math.max(1, Math.round(ANDROID_APP.sizeBytes / 1024));
  return (
    <section aria-labelledby="android-title" className="mx-auto max-w-6xl px-4 pb-16">
      <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-br from-[#0d4f42] to-[#072e27] p-6 text-white ring-1 ring-accent/30 shadow-lg sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="android-title" className="text-xl font-semibold">
            {t.android.title}
          </h2>
          <p className="mt-1 text-sm text-white/80">
            {t.android.body(num(lang, ANDROID_APP.version), num(lang, kb), num(lang, ANDROID_APP.minAndroid))}
          </p>
          <details className="mt-2 text-xs text-white/65">
            <summary className="cursor-pointer">{t.android.how}</summary>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              {t.android.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <p className="mt-2 break-all">SHA-256: {ANDROID_APP.sha256}</p>
          </details>
        </div>
        <a
          href={ANDROID_APP.href}
          download="school-erp.apk"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 font-semibold text-on-accent transition hover:-translate-y-0.5 hover:brightness-105"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
            <path d="M17.6 9.48l1.84-3.18a.38.38 0 00-.66-.38l-1.86 3.22a11.4 11.4 0 00-9.84 0L5.22 5.92a.38.38 0 10-.66.38L6.4 9.48A10.8 10.8 0 001 18h22a10.8 10.8 0 00-5.4-8.52zM7 15.25a1.25 1.25 0 110-2.5 1.25 1.25 0 010 2.5zm10 0a1.25 1.25 0 110-2.5 1.25 1.25 0 010 2.5z" />
          </svg>
          Download for Android
        </a>
      </div>
    </section>
  );
}
