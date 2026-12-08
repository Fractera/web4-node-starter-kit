// @api show and act on an element's own GitHub and deploy
import { NextRequest, NextResponse } from "next/server"
import { callerOf, refusal } from "@/lib/node/caller"
import { elementBuildAct, elementBuildState } from "@/lib/web4-items/element-build-state"
import { elementName } from "@/lib/web4-items/dashboard-rows"

// GITHUB И РАЗВЁРТЫВАНИЕ ЭЛЕМЕНТА ИЗ ЕГО MINI APP (узел, шаг 929; Roma, Telegram 4517, макеты утверждены на карточке b9a43714). Только ключ
// самого элемента (`X-Node-Key`), только о себе: GET — репозиторий, не отправлено / новое на GitHub, что на сайте, что ждёт, прежние
// версии; POST {act} — `push`, `pull`, `connect`, `rollback` {commit} (функции страниц пульта), `deploy` — дверь развёртывания тем же ключом;
// `key` {lang} (938-5) — одноразовый адрес защищённой формы своего ключа GitHub элемента.
export const dynamic = "force-dynamic"

const HEADERS = { "Cache-Control": "no-store" }
const own = (req: NextRequest) => {
  const c = callerOf(req.headers)
  return c && "element" in c ? c.element : null
}

export async function GET(req: NextRequest) {
  const id = own(req)
  if (!id) return NextResponse.json({ ok: false, reason: refusal(null).reason }, { status: 401, headers: HEADERS })
  return NextResponse.json({ ok: true, ...elementBuildState(id) }, { headers: HEADERS })
}

export async function POST(req: NextRequest) {
  const id = own(req)
  if (!id) return NextResponse.json({ ok: false, reason: refusal(null).reason }, { status: 401, headers: HEADERS })
  const body = (await req.json().catch(() => null)) as { act?: unknown; commit?: unknown; lang?: unknown } | null
  const act = typeof body?.act === "string" ? body.act : ""
  if (act === "deploy") {
    // «Выкатить на сайт» — the deploy door itself, with this element's own key: its locks, its preview check, its script
    const r = await fetch(`http://localhost:${process.env.PORT || 24680}/api/node/deploy`, {
      method: "POST", headers: { "content-type": "application/json", "x-node-key": req.headers.get("x-node-key") ?? "" },
      body: JSON.stringify({ ids: [id] }), cache: "no-store", signal: AbortSignal.timeout(15_000),
    }).catch(() => null)
    const b = r ? ((await r.json().catch(() => null)) as Record<string, unknown> | null) : null
    return NextResponse.json(b ?? { ok: false, reason: "deploy-door-silent" }, { status: r?.status ?? 502, headers: HEADERS })
  }
  const lang = body?.lang === "en" ? "en" : "ru"
  const out = await elementBuildAct(id, act, typeof body?.commit === "string" ? body.commit.trim() : "", lang, elementName(id, lang))
  return NextResponse.json(out.body, { status: out.status, headers: HEADERS })
}
