import { headers } from "next/headers";
import { ANDROID_APP } from "@/lib/android";

const bn = (s: string | number) => String(s).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

/** "Download for Android" — hidden inside the app itself (its WebView announces SchoolERPApp). */
export async function AndroidDownload() {
  const ua = (await headers()).get("user-agent") ?? "";
  if (ua.includes("SchoolERPApp/")) return null;
  const kb = Math.max(1, Math.round(ANDROID_APP.sizeBytes / 1024));
  return (
    <section aria-labelledby="android-title" className="mx-auto max-w-6xl px-4 pb-16">
      <div className="flex flex-col gap-4 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="android-title" className="text-xl font-semibold">
            অ্যান্ড্রয়েড অ্যাপ
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            ফোনে অ্যাপ হিসেবে ব্যবহার করুন — একই অ্যাকাউন্ট, একই সহায়ক। সংস্করণ {bn(ANDROID_APP.version)}, মাত্র {bn(kb)} KB, অ্যান্ড্রয়েড{" "}
            {bn(ANDROID_APP.minAndroid)} বা নতুন।
          </p>
          <details className="mt-2 text-xs text-slate-400">
            <summary className="cursor-pointer">কীভাবে ইনস্টল করবেন?</summary>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>নিচের বোতাম চেপে APK ফাইলটি ডাউনলোড করুন।</li>
              <li>ডাউনলোড শেষে ফাইলটি খুলুন। ফোন জানতে চাইলে এই ব্রাউজারকে &quot;অজানা অ্যাপ ইনস্টল&quot; করার অনুমতি দিন।</li>
              <li>&quot;ইনস্টল&quot; চাপুন, তারপর &quot;স্কুল ERP&quot; অ্যাপ খুলুন।</li>
            </ol>
            <p className="mt-2 break-all">SHA-256: {ANDROID_APP.sha256}</p>
          </details>
        </div>
        <a
          href={ANDROID_APP.href}
          download="school-erp.apk"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-green-500 px-5 py-3 font-medium text-slate-900 hover:bg-green-400"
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
