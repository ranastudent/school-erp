import { NextResponse } from "next/server";
import { apiBase } from "@/lib/api";

export const dynamic = "force-dynamic";

// The frontend is healthy on its own; backend status is reported, not required
// (the free backend may be asleep and wake up on the first request).
export async function GET() {
  let backend: unknown = "unreachable";
  try {
    const r = await fetch(`${apiBase()}/api/health`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    backend = await r.json();
  } catch {
    /* backend asleep or down */
  }
  return NextResponse.json({ ok: true, version: process.env.RENDER_GIT_COMMIT ?? "local", backend });
}
