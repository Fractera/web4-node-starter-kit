// @api read, send or drop one waiting report to Fractera's developer
import { NextRequest, NextResponse } from "next/server"
import { requireRoles } from "@/lib/auth/require-roles"
import channel from "@/lib/node/creator-channel.cjs"
import reportAct from "@/lib/node/creator-report-act.cjs"

// 877-3 (Roma 2316: «кнопку открыть которая покажет модельное окно с полным текстом сообщений и кнопкой отправить … кнопка отменить
// отправку»): the window of a creator report asks here. GET ?name=<file>&lang= → { ok, text, report } — the text exactly as Fractera's
// developer will read it; POST { name, action: "send" | "drop", ask } → «Отправить» posts this one report to Fractera's door (the press is
// the consent), «Не отправлять» moves it to `dropped/`; either closes the window's request. A name of the queue only.
// 878-1 (Roma 2363: «ты администратор отправляет проблему или архитектор … подтверждение сервер создателя получил ваше обращение»): the
// node's architect or its administrator; 202 from the creator's server = { sent } (the modal says «получил»); a refusal or a report that
// is no longer waiting closes the request ({ closed }); no answer keeps it ({ retry }) — the report waits in the queue.
export const dynamic = "force-dynamic"

const ROOT = process.cwd()
const ROLES = ["architect", "admin"] as const
const NO_STORE = { "Cache-Control": "no-store" }

export async function GET(req: NextRequest) {
  const denied = await requireRoles(req, ROLES)
  if (denied) return denied
  const lang = req.nextUrl.searchParams.get("lang") === "en" ? "en" : "ru"
  const one = channel.readOne(ROOT, req.nextUrl.searchParams.get("name"), lang) as { name: string; text: string; report: unknown } | null
  if (!one) return NextResponse.json({ ok: false, reason: "no such waiting report" }, { status: 404, headers: NO_STORE })
  return NextResponse.json({ ok: true, ...one }, { headers: NO_STORE })
}

export async function POST(req: NextRequest) {
  const denied = await requireRoles(req, ROLES)
  if (denied) return denied
  let body: { name?: unknown; action?: unknown; ask?: unknown } = {}
  try { body = await req.json() } catch { /* empty */ }
  // 939-2: the same act as the Pult's window (lib/node/creator-report-act.cjs) — one place decides what a press does
  const out = (await reportAct.act(ROOT, typeof body.name === "string" ? body.name : "", body.action === "send" || body.action === "drop" ? body.action : "", typeof body.ask === "string" ? body.ask : null)) as { status: number; body: Record<string, unknown> }
  return NextResponse.json(out.body, { status: out.status, headers: NO_STORE })
}
