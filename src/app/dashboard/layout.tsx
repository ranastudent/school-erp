import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { ROLE_LABEL_BN } from "@/lib/rbac";
import { logout } from "../login/actions";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const s = await requireRole();
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/dashboard" className="font-semibold text-slate-900">
            স্কুল ERP
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span data-testid="whoami" className="text-slate-700">
              {s.name} · <span className="text-slate-500">{ROLE_LABEL_BN[s.role]}{s.classTeacher ? " (ক্লাস টিচার)" : ""}</span>
            </span>
            <form action={logout}>
              <button className="rounded-md border px-3 py-1 hover:bg-slate-100">লগআউট</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
