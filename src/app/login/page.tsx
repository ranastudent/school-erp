import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "./LoginForm";
import { DemoAccounts } from "./DemoAccounts";
import { getT } from "@/lib/i18n-server";
import { Prefs } from "@/components/prefs/Prefs";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.meta.login };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; demo?: string }>;
}) {
  const { next, demo } = await searchParams;
  const { t } = await getT();
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="absolute right-4 top-4">
        <Prefs />
      </div>
      <div className="w-full max-w-md rounded-xl border bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">{t.login.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{t.login.sub}</p>
        <LoginForm next={next} />
        <DemoAccounts failed={demo === "failed"} />
        <Link href="/" className="mt-6 block text-center text-sm text-blue-700 hover:underline">
          {t.login.back}
        </Link>
      </div>
    </main>
  );
}
