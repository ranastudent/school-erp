import Link from "next/link";
import { api } from "@/lib/api";
import { ChatWidget } from "@/components/assistant/ChatWidget";
import { AndroidDownload } from "@/components/AndroidDownload";
import { TutorialVideo } from "@/components/TutorialVideo";

export const dynamic = "force-dynamic";

type Institution = { name: string; nameBn: string | null } | null;

export default async function Home() {
  const { institution } = await api<{ institution: Institution }>(
    "/api/public/institution",
  ).catch(() => ({
    institution: null as Institution,
  }));
  const name = institution?.nameBn ?? institution?.name ?? "আদর্শ উচ্চ বিদ্যালয়";
  return (
    <main className="min-h-screen bg-white">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <span className="text-lg font-semibold text-slate-900">{name}</span>
          <div className="flex gap-2">
            <Link
              href="/login"
              className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
            >
              ERP লগইন
            </Link>
            <Link
              href="/login#demo"
              className="rounded-md border border-blue-700 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
            >
              ডেমো দেখুন
            </Link>
          </div>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="text-4xl font-bold text-slate-900">{name}-এ স্বাগতম</h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          শিক্ষক, ক্লাস, ফলাফল ও ভর্তি সংক্রান্ত সব তথ্য এক জায়গায়।
        </p>
      </section>
      <TutorialVideo />
      <AndroidDownload />
      <ChatWidget
        greeting={`আসসালামু আলাইকুম! আমি ${name}-এর সহায়ক। ভর্তি, বেতন, ছুটি, পরীক্ষা, নোটিশ বা যোগাযোগ নিয়ে জিজ্ঞেস করুন।`}
        suggestions={[
          "ভর্তির তথ্য",
          "মাসিক বেতন কত?",
          "পরবর্তী ছুটি কবে?",
          "যোগাযোগের ঠিকানা",
        ]}
      />
    </main>
  );
}
