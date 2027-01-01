import { safeNext } from "@/lib/wake";
import { WakeScreen } from "@/components/wake/WakeScreen";

export const metadata = { title: "সার্ভার জাগছে…" };
export const dynamic = "force-dynamic";

export default async function WakePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <WakeScreen next={safeNext(next)} />;
}
