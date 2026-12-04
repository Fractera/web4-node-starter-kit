// @api nodes post signed reports of systemic errors to Fractera's mailbox
import { NextRequest, NextResponse } from "next/server"

import inbox from "@/lib/node/creator-inbox.cjs"

// THE CREATOR CHANNEL'S DOOR (node steps 855-4, 878-2; lib/node/creator-inbox.cjs). Public — nodes everywhere post here — and INERT (404) on
// every node without `data/node/creator-inbox.json`, i.e. everywhere but Fractera's own node. The lock is the report's own signature; the
// door never acts on a report's words. 878 (Roma 2363: «подтверждение сервер создателя получил ваше обращение»): an accepted report is
// KEPT in the mailbox's queue and 202 is the sender's «received» — the creator's node pulls the queue (`/api/creator/inbox`).
export const dynamic = "force-dynamic"

const ROOT = process.cwd()
const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" }
// 908-1 (Roma 3440): a full report by the standard is long — 256 KB (the sender bounds a report at 200 KB)
const MAX = 256 * 1024

export async function POST(req: NextRequest) {
  if (!inbox.config(ROOT)) return new NextResponse(null, { status: 404, headers: HEADERS })
  const raw = await req.text().catch(() => "")
  if (!raw || raw.length > MAX) return NextResponse.json({ ok: false, reason: "size" }, { status: 413, headers: HEADERS })
  let envelope: unknown = null
  try { envelope = JSON.parse(raw) } catch { return NextResponse.json({ ok: false, reason: "json" }, { status: 400, headers: HEADERS }) }
  const out = inbox.accept(ROOT, envelope) as { status: number; reason?: string; name?: string }
  if (out.status !== 202) return NextResponse.json({ ok: out.status === 200, reason: out.reason }, { status: out.status, headers: HEADERS })
  console.log(`[creator/report] kept in the mailbox: ${out.name}`)
  return NextResponse.json({ ok: true, received: true }, { status: 202, headers: HEADERS })
}
