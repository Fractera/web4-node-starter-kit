// @api keep, list, forget or pause the interests of an element's person
import { NextRequest, NextResponse } from "next/server"
import { actsFor, callerOf, refusal } from "@/lib/node/caller"

import { listServices } from "@/lib/microservices/registry"
import interests from "@/lib/agent-kit/memory/interests.cjs"

// ИНТЕРЕСЫ ЧЕЛОВЕКА ЭЛЕМЕНТА (узел, шаг 891-2; Рома 2026-12-01, Telegram 2714: «про активность … я помню о тебе»). POST
// `{ from, action: add|list|forget|pause|resume, key?, said?, also?, kept? }` с ключом элемента (только за себя) или узла. Список живёт в
// ядре (`data/node/memory/interests/<from>.json`, вне git): совпадение ищет хук памяти ядра перед сообщением человека, без модели.
export const dynamic = "force-dynamic"

const HEADERS = { "Cache-Control": "no-store" }
const ACTIONS = ["add", "list", "forget", "pause", "resume"] as const

export async function POST(req: NextRequest) {
  const caller = callerOf(req.headers)
  if (!caller) return NextResponse.json({ ok: false, reason: refusal(null).reason }, { status: 401, headers: HEADERS })
  let body: { from?: unknown; action?: unknown; key?: unknown; said?: unknown; also?: unknown; kept?: unknown }
  try { body = await req.json() } catch {
    return NextResponse.json({ ok: false, reason: "invalid JSON" }, { status: 400, headers: HEADERS })
  }
  const from = typeof body.from === "string" ? body.from.trim() : ""
  const known = from === "build" || (listServices() as unknown as { id: string }[]).some((s) => s.id === from)
  if (!/^[a-z][a-z0-9-]{0,39}$/.test(from) || !known) {
    return NextResponse.json({ ok: false, reason: "from must be an element of this node" }, { status: 400, headers: HEADERS })
  }
  if (!actsFor(caller, from)) {
    const r = refusal(caller)
    return NextResponse.json({ ok: false, reason: r.reason }, { status: r.status, headers: HEADERS })
  }
  const action = typeof body.action === "string" ? body.action : ""
  if (!(ACTIONS as readonly string[]).includes(action)) {
    return NextResponse.json({ ok: false, reason: `action is one of: ${ACTIONS.join(", ")}` }, { status: 400, headers: HEADERS })
  }
  const root = process.cwd()
  const key = typeof body.key === "string" ? body.key : ""
  if (action === "list") return NextResponse.json({ ok: true, ...interests.list(from, { root }) }, { headers: HEADERS })
  if (action === "add") {
    const also = Array.isArray(body.also) ? body.also.filter((a): a is string => typeof a === "string") : typeof body.also === "string" ? body.also : []
    const r = await interests.add(from, key, typeof body.said === "string" ? body.said : "", { also, kept: body.kept === true, root })
    return NextResponse.json(r, { status: r.ok ? 200 : 400, headers: HEADERS })
  }
  if (action === "forget") {
    const r = await interests.forget(from, key, { root })
    return NextResponse.json(r, { status: r.ok ? 200 : 404, headers: HEADERS })
  }
  const r = interests.pause(from, key, action === "pause", { root })
  return NextResponse.json(r, { status: r.ok ? 200 : 404, headers: HEADERS })
}
