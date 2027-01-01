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
    <main className="min-h-screen bg-white">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <span className="text-lg font-semibold text-slate-900">{name}</span>
          <div className="flex flex-wrap items-center gap-2">
            <Prefs />
            <Link href="/login" className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800">
              {t.home.login}
            </Link>
            <Link
              href="/login#demo"
              className="rounded-md border border-blue-700 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
            >
              {t.home.demo}
            </Link>
          </div>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="text-4xl font-bold text-slate-900">{t.home.welcome(name)}</h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">{t.home.tagline}</p>
      </section>
      <TutorialVideo />
      <AndroidDownload />
      <ChatWidget greeting={t.home.greeting(name)} suggestions={t.home.suggestions} />
    </main>
  );
}
