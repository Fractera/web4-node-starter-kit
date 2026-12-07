// @api delete a born WEB4 element after its name is typed back
import { revalidatePath } from "next/cache"
import { NextRequest, NextResponse } from "next/server"
import { requireRoles } from "@/lib/auth/require-roles"
import { isTemporaryPublicAddress } from "@/lib/auth/temporary-address"
import { draftAddress } from "@/lib/web4-items/drafts"
import { deleteElement, deletionRisk, isBornElement } from "@/lib/web4-items/element-delete"
import { elementDisplayName } from "@/lib/web4-items/element-name"
import { sameName } from "@/lib/web4-items/name-match.mjs"
import { refreshCatalog } from "@/lib/web4-items/catalog-push"
import losses from "@/lib/web4-items/loss-sheet.cjs"
import { unsubscribeElement } from "@/lib/web4-items/project-identity.mjs"

// УДАЛЕНИЕ РОЖДЁННОГО WEB4 ЭЛЕМЕНТА (325-5, «Удалить насовсем»). GET — что потеряется (коммиты, которых нет в GitHub); DELETE
// `{ confirm }` — НАЗВАНИЕ элемента для людей (749-1, владелец 2026-11-15: «вместо того чтобы показать его название ты показываешь
// его идентификатор»; прежде — адрес буква в букву), сверенное `sameName`; иначе 409 и ничего не снято. Окно показывает то же имя
// (`elementLabel` — у рождённого кастомного элемента оно и есть `elementDisplayName`). Только рождённые элементы: встроенные
// службы — 404. Ворота architect/admin; на временном публичном адресе — отказ.

export const dynamic = "force-dynamic"

const ROLES = ["architect", "admin"] as const
const noStore = { headers: { "Cache-Control": "no-store" } }

async function gate(req: NextRequest, id: string) {
  if (isTemporaryPublicAddress(req)) return NextResponse.json({ ok: false, error: "temporary-address" }, { status: 403 })
  const denied = await requireRoles(req, ROLES)
  if (denied) return denied
  if (!isBornElement(id)) return NextResponse.json({ ok: false, error: "not-a-born-element" }, { status: 404 })
  return null
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const g = await gate(req, id)
  if (g) return g
  // 903-1: the loss sheet — what the deletion takes away, and whether the element is LIVE (then only the person's own press deletes it)
  return NextResponse.json({ ok: true, address: draftAddress(id), ...deletionRisk(id), sheet: losses.lossSheet(process.cwd(), id) }, noStore)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const g = await gate(req, id)
  if (g) return g
  const body = (await req.json().catch(() => null)) as { confirm?: unknown; sheet?: unknown } | null
  if (!sameName(body?.confirm, elementDisplayName(id))) {
    return NextResponse.json({ ok: false, error: "confirm-mismatch" }, { status: 409, ...noStore })
  }
  // 903-1 (the fractera.ai report, Roma 3238): a LIVE element — the node's root site, an app of its own, one that serves others, holds
  // databases or a big data space — is deleted only by the person's own press in the panel's window, which showed its loss sheet and
  // sends back its fingerprint; a call that is not the browser's own (no same-origin fetch mark) or without that sheet gets 409
  // `live-element` with the sheet, and nothing is touched. A request that names a class («все», «лишние») is a question, never this call.
  const sheet = losses.lossSheet(process.cwd(), id) as { live: boolean; fingerprint: string }
  if (sheet.live) {
    const browser = req.headers.get("sec-fetch-site") === "same-origin"
    if (!browser || body?.sheet !== sheet.fingerprint) {
      console.log(`[items/delete] ${id} refused — live-element (${browser ? "the sheet was not the one shown" : "not the person's window"})`)
      return NextResponse.json({ ok: false, error: "live-element", sheet }, { status: 409, ...noStore })
    }
  }
  const r = await deleteElement(id)
  revalidatePath("/[lang]", "layout")
  // 553: каталог «Все проекты» — без удалённого элемента; ответ двери его не ждёт.
  if (r.ok) void refreshCatalog("delete")
  // 922-3: CONFIG forgets the deleted element's subscription (its signal kept bugjs, gjb7f, km6ws after deletion).
  if (r.ok) void unsubscribeElement(process.cwd(), id).then((u) => { if (!u.ok) console.log(`[items/delete] ${id} unsubscribe — ${u.reason}`) })
  return NextResponse.json(r, { status: r.ok ? 200 : 500, ...noStore })
}
