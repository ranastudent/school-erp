import { getT } from "@/lib/i18n-server";

// "How to use" video on the home page: a screen recording of the live site with the demo accounts
// (captions in the picture, Bangla with English). Re-record when the main screens change.
export async function TutorialVideo() {
  const { t } = await getT();
  return (
    <section aria-labelledby="tutorial-title" className="mx-auto max-w-6xl px-4 pb-16">
      <h2 id="tutorial-title" className="text-2xl font-semibold text-slate-900">
        {t.tutorial.title}
      </h2>
      <p className="mt-1 text-sm text-slate-600">{t.tutorial.sub}</p>
      <div className="mt-4 grid gap-6 md:grid-cols-3">
        <video
          controls
          playsInline
          preload="none"
          poster="/videos/tutorial-poster.jpg"
          aria-label={t.tutorial.video}
          className="w-full rounded-xl border bg-gray-900 shadow-sm md:col-span-2"
        >
          <source src="/videos/tutorial.mp4" type="video/mp4" />
          {t.tutorial.noVideo} <a href="/videos/tutorial.mp4">{t.tutorial.download}</a>
        </video>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
          {t.tutorial.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
