import Link from "next/link";
import LoginForm from "./LoginForm";

export const metadata = { title: "লগইন — ERP" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-xl border bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">ERP লগইন</h1>
        <p className="mt-1 text-sm text-slate-500">
          শিক্ষার্থী, অভিভাবক, শিক্ষক ও স্টাফদের জন্য
        </p>
        <LoginForm next={next} />
        <Link href="/" className="mt-6 block text-center text-sm text-blue-700 hover:underline">
          ← হোমপেজে ফিরুন
        </Link>
      </div>
    </main>
  );
}
