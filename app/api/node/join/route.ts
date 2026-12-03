// @api the invitation landing where a person takes a free element
import { NextRequest, NextResponse } from "next/server"
import page from "@/lib/node/join/page.cjs"
import { joinAction } from "@/lib/node/join/door"

// THE INVITATION'S LANDING (node step 894-2/3; Roma 2922, 2924, 2966). GET — the one page for every free element (`/join#<code>` is
// rewritten here by the proxy); POST — the page's questions (`lib/node/join/door.ts`). Public: the code and the person's own sign-in are
// the locks; a small per-address limit keeps guessing pointless (and the code has 128 bits anyway). The cross-site wall stands before it.
export const dynamic = "force-dynamic"
const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" }
const no = (reason: string, status: number) => NextResponse.json({ ok: false, reason }, { status, headers: HEADERS })

const hits = new Map<string, { n: number; at: number }>()
function limited(req: NextRequest): boolean {
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local"
  const now = Date.now()
  const h = hits.get(ip)
  if (!h || now - h.at > 60_000) { hits.set(ip, { n: 1, at: now }); if (hits.size > 5000) hits.clear(); return false }
  h.n++
  return h.n > 60
}

export async function GET() {
  return new NextResponse(page.html("/api/node/join"), { headers: { ...HEADERS, "Content-Type": "text/html; charset=utf-8" } })
}

export async function POST(req: NextRequest) {
  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) return no("json-only", 415)
  if (limited(req)) return no("too-many", 429)
  const body = (await req.json().catch(() => null)) as { do?: unknown; code?: unknown; lang?: unknown; ticket?: unknown; email?: unknown; password?: unknown } | null
  const out = await joinAction(req, body)
  return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
}
