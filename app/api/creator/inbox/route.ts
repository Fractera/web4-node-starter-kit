// @api the creator's node pulls and acks the appeals kept in Fractera's mailbox
import { NextRequest, NextResponse } from "next/server"

import inbox from "@/lib/node/creator-inbox.cjs"

// THE MAILBOX'S OWN DOOR (node step 878-2; lib/node/creator-inbox.cjs `serve`). Public like `/api/creator/report` and INERT (404) on every
// node but Fractera's own. It answers ONE key — the creator's, shipped in the release (`lib/node/creator-key.pem`): every request is
// signed by it, at most 5 minutes old and never replayed. POST { body: { at, nonce, action: "pull" }, publicKey, signature } → the waiting
// appeals; { …action: "ack", names } → they leave the queue. Anyone else — 401.
export const dynamic = "force-dynamic"

const ROOT = process.cwd()
const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" }
const MAX = 16 * 1024

export async function POST(req: NextRequest) {
  if (!inbox.config(ROOT)) return new NextResponse(null, { status: 404, headers: HEADERS })
  const raw = await req.text().catch(() => "")
  if (!raw || raw.length > MAX) return NextResponse.json({ ok: false, reason: "size" }, { status: 413, headers: HEADERS })
  let request: unknown = null
  try { request = JSON.parse(raw) } catch { return NextResponse.json({ ok: false, reason: "json" }, { status: 400, headers: HEADERS }) }
  const out = inbox.serve(ROOT, request) as { status: number; body: unknown }
  return NextResponse.json(out.body, { status: out.status, headers: HEADERS })
}
