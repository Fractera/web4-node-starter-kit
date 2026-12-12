import { NextResponse, type NextRequest } from "next/server";
import { retiredFor } from "@/lib/web4-items/retired-names.mjs";

// 957 (fractera.ai's letter, Roma «Сделай это», Telegram 875): a renamed element's old name answers 308 to its new one, the same path
// and query, until its date (`data/node/retired-names.json`); the CORS header rides the redirect so a program reading a file (the
// showcase's index.json) follows it, and a preflight is answered here — a browser never follows a redirect on one.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS", "Access-Control-Allow-Headers": "*" };
export function retired(request: NextRequest): NextResponse | null {
  const r = retiredFor(process.cwd(), request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "");
  if (!r) return null;
  if (request.method === "OPTIONS") return new NextResponse(null, { status: 204, headers: CORS });
  const to = new URL(request.nextUrl.pathname + request.nextUrl.search, `https://${r.to}`);
  return new NextResponse(null, { status: 308, headers: { ...CORS, Location: to.toString(), "Cache-Control": "public, max-age=3600" } });
}

