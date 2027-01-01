"use server";

import { api, ApiError } from "@/lib/api";
import { getToken, requireRole } from "@/lib/auth";

/** Start an SSLCommerz session for an invoice; the browser then goes to the returned page. */
export async function startPayment(invoiceId: string): Promise<{ url?: string; error?: string }> {
  await requireRole("STUDENT", "GUARDIAN");
  try {
    const r = await api<{ url: string }>("/api/payments/online/init", { method: "POST", body: { invoiceId }, token: await getToken() });
    // Only ever send the browser to the gateway.
    return /^https:\/\/(sandbox|securepay)\.sslcommerz\.com\//.test(r.url) ? { url: r.url } : { error: "gateway_error" };
  } catch (e) {
    return { error: e instanceof ApiError ? e.code : "generic" };
  }
}
