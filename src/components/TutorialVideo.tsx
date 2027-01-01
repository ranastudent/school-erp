import { getT } from "@/lib/i18n-server";
import { TutorialPlayer } from "@/components/TutorialPlayer";

// "How to use" video on the home page: a screen recording of the live site with the demo accounts, in two versions
// (site, captions and voice-over in Bangla or English); it starts in the site's language and the visitor can switch.
// Re-record when the main screens change.
export async function TutorialVideo() {
  const { lang, t } = await getT();
  return (
    <section aria-labelledby="tutorial-title" className="mx-auto max-w-6xl px-4 pb-16">
      <h2 id="tutorial-title" className="text-2xl font-semibold text-slate-900">
        {t.tutorial.title}
      </h2>
      <p className="mt-1 text-sm text-slate-600">{t.tutorial.sub}</p>
      <div className="mt-4 grid gap-6 md:grid-cols-3">
        <TutorialPlayer initial={lang} />
        <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
          {t.tutorial.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
