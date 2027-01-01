import Link from "next/link";
import { apiGet, requireRole } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import { dateText, num } from "@/lib/i18n";
import { fill } from "@/lib/people";
import type { GuardianDashboard } from "@/lib/types";
import type { OnlinePaymentView, PaymentConfig, Statement } from "@/lib/fees";
import { PageTitle, Stat } from "@/components/ui";
import { PayButton } from "./PayButton";

export const dynamic = "force-dynamic";

export default async function FeesPage({ searchParams }: { searchParams: Promise<{ tran?: string }> }) {
  const s = await requireRole("STUDENT", "GUARDIAN");
  const { t, lang } = await getT();
  const f = t.fees;
  const { tran } = await searchParams;
  const taka = (n: number) => `৳${num(lang, n.toLocaleString("en-IN"))}`;

  const [config, result] = await Promise.all([
    apiGet<PaymentConfig>("/api/payments/online/config").catch(() => null),
    tran ? apiGet<{ payment: OnlinePaymentView }>(`/api/payments/online/${encodeURIComponent(tran)}`).then((r) => r.payment).catch(() => null) : null,
  ]);
  const students =
    s.role === "STUDENT"
      ? [{ name: null as string | null, st: await apiGet<Statement>("/api/fees/me") }]
      : await Promise.all(
          (await apiGet<GuardianDashboard>("/api/dashboard/guardian")).children.map(async (c) => ({
            name: `${c.name}${c.className ? ` · ${c.className} ${c.section ?? ""}` : ""}`,
            st: await apiGet<Statement>(`/api/fees/students/${encodeURIComponent(c.id)}`),
          })),
        );

  const resultTone =
    result?.status === "SUCCESS" ? "bg-green-50 text-green-800" : result?.status === "INITIATED" ? "bg-amber-50 text-amber-900" : "bg-red-50 text-red-700";
  return (
    <>
      <PageTitle sub={f.sub}>{f.title}</PageTitle>

      {result && (
        <div role="status" className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-3 text-sm ${resultTone}`}>
          <span>
            {fill(f[`result${result.status}`], { r: result.receiptNo ?? "" })}{" "}
            <span className="opacity-75">({result.invoice.title} · {taka(result.amount)})</span>
          </span>
          {result.status === "INITIATED" && (
            <Link href={`/dashboard/fees?tran=${encodeURIComponent(result.tranId)}`} className="underline">{f.refresh}</Link>
          )}
        </div>
      )}
      {config?.enabled && config.sandbox && (
        <p className="mb-2 rounded-lg border border-accent bg-accent-soft px-4 py-2 text-sm text-accent-text">🧪 {f.sandbox}</p>
      )}
      {config?.enabled && s.demo && <p className="mb-4 text-xs text-muted">{f.demoNote}</p>}
      {config && !config.enabled && <p className="mb-4 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-900">{f.disabled}</p>}

      {students.map(({ name, st }) => (
        <section key={st.studentId} aria-label={name ?? f.title} className="mb-8">
          {name && <h2 className="mb-3 text-lg font-semibold text-ink">{name}</h2>}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label={f.total} value={taka(st.totals.invoiced)} />
            <Stat label={f.paid} value={taka(st.totals.paid)} />
            <Stat label={f.waived} value={taka(st.totals.waived)} />
            <Stat label={f.due} value={taka(st.totals.due)} />
          </div>
          <p className={`mt-3 rounded-lg px-4 py-2 text-sm ${st.totals.due > 0 ? "bg-red-50 text-red-700" : "bg-green-50 text-green-800"}`}>
            {st.totals.due > 0 ? `🔒 ${f.lockOn}` : `🔓 ${f.lockOff}`}
          </p>
          <div className="mt-3 overflow-x-auto rounded-xl border bg-surface shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-subtle text-left text-muted">
                <tr>
                  <th className="px-3 py-2">{f.invoice}</th>
                  <th className="px-3">{f.dueOn}</th>
                  <th className="px-3">{f.amount}</th>
                  <th className="px-3">{f.due}</th>
                  <th className="px-3">{f.status}</th>
                  <th className="px-3" />
                </tr>
              </thead>
              <tbody>
                {st.invoices.map((i) => (
                  <tr key={i.id} className="border-t">
                    <td className="px-3 py-2">{i.title}<div className="font-mono text-xs text-muted">{i.invoiceNo}</div></td>
                    <td className="px-3 py-2">{dateText(lang, i.dueOn)}{i.overdue && <div className="text-xs text-red-700">{f.overdue}</div>}</td>
                    <td className="px-3 py-2">{taka(i.amount)}</td>
                    <td className="px-3 py-2 font-medium">{taka(i.due)}</td>
                    <td className="px-3 py-2">{f[`status${i.status}`]}</td>
                    <td className="px-3 py-2 text-right">
                      {config?.enabled && i.status !== "CANCELLED" && i.due >= (config.minAmount ?? 10) && (
                        <PayButton invoiceId={i.id} amount={i.due} label={i.title} />
                      )}
                    </td>
                  </tr>
                ))}
                {!st.invoices.length && (
                  <tr><td colSpan={6} className="px-3 py-6 text-center text-muted">{f.none}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}
