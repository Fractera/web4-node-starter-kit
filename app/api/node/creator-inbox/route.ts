// @api the creator's node pulls appeals from Fractera's mailbox
import { NextRequest, NextResponse } from "next/server"

import { callerOf } from "@/lib/node/caller"
import inbox from "@/lib/node/creator-inbox.cjs"
import channel from "@/lib/node/creator-channel.cjs"

// 878-3 (Roma 2363: «у тебя у создателя … нативный элемент … получает обращение ставит их в очередь»). Only on the creator's node — the
// node whose identity is the creator's key shipped in the release (`isCreatorKey`); every other node — 404. A caller named by its key:
// the node key or an element's own key on this machine (k9u76 «Обращения узлов» was born here and holds its own key — 401 measured
// 2026-11-30 15:21); everything on the creator's node is the creator's. An element never holds the node's identity, so the core signs.
// POST { action: "pull", lang? } → { ok, appeals: [{ name, receivedAt, report, text }], waiting } · { action: "ack", names } → { ok, acked }.
// The mailbox does not answer — 502 with its reason; the appeals wait there.
export const dynamic = "force-dynamic"

const ROOT = process.cwd()
const HEADERS = { "Cache-Control": "no-store" }

type Appeal = { name: string; receivedAt: string | null; report: unknown }

export async function POST(req: NextRequest) {
  if (!inbox.isCreatorKey(ROOT)) return new NextResponse(null, { status: 404, headers: HEADERS })
  if (!callerOf(req.headers)) return NextResponse.json({ ok: false, reason: "the node key or the element's own key is required (X-Node-Key)" }, { status: 401, headers: HEADERS })
  let body: { action?: unknown; names?: unknown; lang?: unknown } = {}
  try { body = await req.json() } catch { /* empty */ }
  if (body.action !== "pull" && body.action !== "ack") return NextResponse.json({ ok: false, reason: "action is pull or ack" }, { status: 400, headers: HEADERS })
  const out = (await inbox.ask(ROOT, body.action, { names: body.names })) as { status: number; body: { ok?: boolean; reason?: string; appeals?: Appeal[]; waiting?: number; acked?: number } | null }
  if (out.status !== 200 || !out.body?.ok) {
    return NextResponse.json({ ok: false, reason: `the mailbox answered ${out.status || "nothing"}${out.body?.reason ? ` (${out.body.reason})` : ""}` }, { status: 502, headers: HEADERS })
  }
  if (body.action === "ack") return NextResponse.json({ ok: true, acked: out.body.acked ?? 0 }, { headers: HEADERS })
  const lang = body.lang === "en" ? "en" : "ru"
  // 908-4: the human layer for the notification and the card, the full text for the card opened
  const appeals = (out.body.appeals ?? []).map((a) => ({ ...a, human: channel.humanText(a.report, lang), text: channel.text(a.report, lang) }))
  return NextResponse.json({ ok: true, appeals, waiting: out.body.waiting ?? appeals.length }, { headers: HEADERS })
}
