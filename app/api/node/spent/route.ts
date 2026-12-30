// @api tell an element what its requests cost at every native
import { NextRequest, NextResponse } from "next/server"
import { actsFor, callerElement, callerOf, isNode, refusal } from "@/lib/node/caller"
import requests from "@/lib/node/native-requests.cjs"
import { elementName } from "@/lib/web4-items/dashboard-rows"

// ONE ASKER'S SPENDING AT EVERY NATIVE (core step 1038-7; Roma, 2026-12-30, Telegram 6179: any element gets its own spending through the node).
// GET ?from&to[&lang] — moments (2026-12-30T00:00:00+10:00 or milliseconds): the asker counts «today» in the zone of ITS person, the core knows
// moments alone; nothing said — the last twenty-four hours. The key names the asker (`X-Node-Key`, the element's own): its own numbers and
// nobody else's. The node's key names the element it asks for: `&who=<id>`. A native that is off or silent stands in `silent`, never as nought.
export const dynamic = "force-dynamic"

const HEADERS = { "Cache-Control": "no-store" }
const DAY = 86_400_000
const moment = (s: string | null) => (s === null ? null : /^\d{12,}$/.test(s) ? Number(s) : Date.parse(s))

export async function GET(req: NextRequest) {
  const caller = callerOf(req.headers), q = req.nextUrl.searchParams, asked = q.get("who")
  if (!caller || (asked !== null && !actsFor(caller, asked))) {
    const no = refusal(caller, "its own spending only")
    return NextResponse.json({ ok: false, reason: no.reason }, { status: no.status, headers: HEADERS })
  }
  const who = isNode(caller) ? asked : callerElement(caller)
  if (!who) return NextResponse.json({ ok: false, reason: "who: the node names the element it asks for" }, { status: 400, headers: HEADERS })
  const to = moment(q.get("to")) ?? Date.now(), from = moment(q.get("from")) ?? to - DAY
  const out = await requests.spent(process.cwd(), who, { from, to })
  if (!out.ok) return NextResponse.json({ ok: false, reason: out.reason === "bad-period" ? "from and to: moments, 2026-12-30T00:00:00+10:00 or milliseconds; from is the earlier one" : out.reason }, { status: 400, headers: HEADERS })
  const lang = q.get("lang") === "ru" ? "ru" : "en"
  const named = (list: { id: string }[] | undefined) => (list ?? []).map((x) => ({ name: elementName(x.id, lang), ...x }))
  return NextResponse.json({ ...out, natives: named(out.natives), silent: named(out.silent) }, { headers: HEADERS })
}
