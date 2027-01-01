// Polled by the wake screen: pings the API and its AI assistant so both start waking up.
import { NextResponse } from "next/server";
import { AWAKE_COOKIE, AWAKE_MAX_AGE, assistantEngine, backendUp } from "@/lib/wake";

export const dynamic = "force-dynamic";

export async function GET() {
  // Render holds requests to a sleeping service while it starts, so wait a while.
  const [server, ai] = await Promise.all([backendUp(12_000), assistantEngine(12_000)]);
  const res = NextResponse.json({ server, ai }, { headers: { "Cache-Control": "no-store" } });
  if (server) res.cookies.set(AWAKE_COOKIE, "1", { maxAge: AWAKE_MAX_AGE, httpOnly: true, sameSite: "lax", path: "/" });
  return res;
}
