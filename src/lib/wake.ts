// Free Render services sleep after ~15 idle minutes. Before a page needs the API we
// check it quickly; if it is asleep the visitor gets the /wake screen instead of a hang.
// Edge-safe (used by middleware).
export const AWAKE_COOKIE = "erp_awake";
export const AWAKE_MAX_AGE = 10 * 60; // refreshed on every page the visitor opens

const base = () => (process.env.API_URL ?? "http://localhost:4000").replace(/\/$/, "");

export async function backendUp(timeoutMs: number): Promise<boolean> {
  try {
    const r = await fetch(`${base()}/api/health`, { cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
    return r.ok && ((await r.json()) as { db?: string }).db === "up";
  } catch {
    return false;
  }
}

export async function assistantEngine(timeoutMs: number): Promise<string | null> {
  try {
    const r = await fetch(`${base()}/api/assistant/status`, { cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
    return r.ok ? (((await r.json()) as { engine?: string }).engine ?? null) : null;
  } catch {
    return null;
  }
}

/** Only same-site paths may be the destination after waking. */
export function safeNext(next: string | null | undefined): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/wake") ? next : "/";
}
