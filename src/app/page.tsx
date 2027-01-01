import Link from "next/link";
import { api } from "@/lib/api";
import { getT } from "@/lib/i18n-server";
import { ChatWidget } from "@/components/assistant/ChatWidget";
import { AndroidDownload } from "@/components/AndroidDownload";
import { TutorialVideo } from "@/components/TutorialVideo";
import { Prefs } from "@/components/prefs/Prefs";

export const dynamic = "force-dynamic";

type Institution = { name: string; nameBn: string | null } | null;

export default async function Home() {
  const { lang, t } = await getT();
  const { institution } = await api<{ institution: Institution }>("/api/public/institution").catch(() => ({
    institution: null as Institution,
  }));
  const name =
    lang === "en"
      ? (institution?.name ?? t.schoolFallback)
      : (institution?.nameBn ?? institution?.name ?? t.schoolFallback);
  return (
    <main className="min-h-screen bg-canvas">
      <div className="h-1 bg-gradient-to-r from-primary via-accent to-primary" aria-hidden="true" />
      <header className="sticky top-0 z-20 border-b bg-canvas/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span className="flex items-center gap-2 text-lg font-semibold text-ink">
            <span
              aria-hidden="true"
              className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-base font-bold text-on-primary shadow-sm ring-2 ring-accent/60"
            >
              {name.slice(0, 1)}
            </span>
            {name}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Prefs />
            <Link
              href="/login"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary shadow-sm transition hover:bg-primary-hover"
            >
              {t.home.login}
            </Link>
            <Link
              href="/login#demo"
              className="rounded-lg border border-primary px-4 py-2 text-sm font-medium text-link transition hover:bg-primary-soft"
            >
              {t.home.demo}
            </Link>
          </div>
        </div>
      </header>

      <section className="hero-glow relative overflow-hidden">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/50 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-text">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            {t.home.badge}
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight text-ink sm:text-5xl">{t.home.welcome(name)}</h1>
          <p className="mt-4 max-w-2xl text-lg text-ink-soft">{t.home.tagline}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login#demo"
              className="rounded-xl bg-accent px-6 py-3 font-semibold text-on-accent shadow-md transition hover:-translate-y-0.5 hover:brightness-105"
            >
              {t.home.heroCta} →
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="features-title" className="mx-auto max-w-6xl px-4 py-14">
        <h2 id="features-title" className="text-2xl font-semibold text-ink">
          {t.home.featuresTitle}
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.home.features.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border bg-surface p-5 shadow-sm transition hover:-translate-y-1 hover:border-accent/60 hover:shadow-md"
            >
              <div
                aria-hidden="true"
                className="grid h-11 w-11 place-items-center rounded-xl bg-primary-soft text-2xl transition group-hover:bg-accent-soft"
              >
                {f.icon}
              </div>
              <h3 className="mt-4 font-semibold text-ink">{f.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <TutorialVideo />
      <AndroidDownload />
      <footer className="border-t bg-subtle">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted">
          © {new Date().getFullYear()} {name}
        </div>
      </footer>
      <ChatWidget greeting={t.home.greeting(name)} suggestions={t.home.suggestions} />
    </main>
  );
}
