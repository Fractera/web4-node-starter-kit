// @api list an element's declared keys and open the secure key form
import { NextRequest, NextResponse } from "next/server"
import { callerOf, refusal } from "@/lib/node/caller"
import { elementKeys, keyEntry } from "@/lib/node/element-keys"
import { elementName } from "@/lib/web4-items/dashboard-rows"

// КЛЮЧИ ЭЛЕМЕНТА ИЗ TELEGRAM (узел, шаг 927-1; Roma, Telegram 4483: «…в елемента такого нет и ввод ключа только через сайт. Нужно
// сделать»). Только ключ самого элемента (`X-Node-Key` — его ключ), только о себе: GET — сторонние ключи, которые он объявил в своём
// `.env.example` (`# kind: foreign`), задан ли каждый и хвост из 4 знаков; POST {name} — его собственная карточка ключа и одноразовый адрес
// защищённой формы ядра. Значение ключа сюда не приходит и отсюда не уходит никогда.
export const dynamic = "force-dynamic"

const HEADERS = { "Cache-Control": "no-store" }

export async function GET(req: NextRequest) {
  const caller = callerOf(req.headers)
  if (!caller || !("element" in caller)) return NextResponse.json({ ok: false, reason: caller ? "element-key-only" : refusal(null).reason }, { status: 401, headers: HEADERS })
  return NextResponse.json({ ok: true, keys: elementKeys(caller.element) }, { headers: HEADERS })
}

export async function POST(req: NextRequest) {
  const caller = callerOf(req.headers)
  if (!caller || !("element" in caller)) return NextResponse.json({ ok: false, reason: caller ? "element-key-only" : refusal(null).reason }, { status: 401, headers: HEADERS })
  const body = (await req.json().catch(() => null)) as { name?: unknown; lang?: unknown } | null
  const name = typeof body?.name === "string" ? body.name.trim() : ""
  const lang = body?.lang === "en" ? "en" : "ru"
  const out = keyEntry(caller.element, name, lang, elementName(caller.element, lang))
  return NextResponse.json(out.body, { status: out.status, headers: HEADERS })
}
