// @api the Pult's delete window: an element is deleted inside Telegram by its typed name (core step 903-2)
// DELETION FROM TELEGRAM, NEVER A TRIP TO THE SITE (node step 903-2). Roma, 2026-12-03 — Telegram 870 (the fractera.ai server): «ты меня
// перебросил на сайт на телефоне и сказать честно это очень неудобно … чтобы внутри Telegram я написал слово тест и удалил»; 3265: «я
// сейчас пытаюсь удалить редиску нажимаю на окно и серверы отправляет меня на странице сайта в телефоне, где я не авторизовался это жутко».
// The agent puts the card (`npm run ask-person -- --check delete:<id> "<text>"`); its window in the Pult shows the element's name and its
// loss sheet, a field and «Удалить». The CORE checks the typed name (`sameName`) and deletes on the person's press — the agent never calls
// a door. The press comes signed by Telegram (the Pult's initData, checked by the door before this) — the person's own act, like the
// panel's window. A LIVE element (903-1) needs the sheet that was shown (its fingerprint) and a second press «Да, удалить насовсем».
import { revalidatePath } from "next/cache"
import asks from "@/lib/node/person-asks.cjs"
import { refreshCatalog } from "@/lib/web4-items/catalog-push"
import { deleteElement, isBornElement } from "@/lib/web4-items/element-delete"
import { elementDisplayName } from "@/lib/web4-items/element-name"
import losses from "@/lib/web4-items/loss-sheet.cjs"
import { sameName } from "@/lib/web4-items/name-match.mjs"

type Sheet = { live: boolean; fingerprint: string; why: string[]; serves: string[]; app: string; provides: string[]; databases: string[]; dataBytes: number }
type Out = { ok: true; [k: string]: unknown } | { ok: false; reason: string; status: number; [k: string]: unknown }
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/

/** The delete cards of element `id` still open — closed together when it is gone. */
const cardsOf = (root: string, id: string) => (asks.open(root) as { id: string; check?: string }[]).filter((a) => a.check === `delete:${id}`)

/** `do: "sheet"` — the name and the loss sheet; `do: "go"` — `confirm` (the typed name), `sheet` (the fingerprint shown), `sure` (a live
 * element's second press). */
export async function deleteAction(root: string, id: unknown, act: unknown, body: { confirm?: unknown; sheet?: unknown; sure?: unknown } | null): Promise<Out> {
  if (typeof id !== "string" || !ID.test(id)) return { ok: false, reason: "bad-element", status: 400 }
  if (id === "root" || !isBornElement(id)) {
    // gone already (deleted in the panel) — the card has nothing left to do
    if (id !== "root") for (const a of cardsOf(root, id)) asks.done(root, a.id)
    return { ok: false, reason: id === "root" ? "root-never" : "gone", status: id === "root" ? 400 : 404 }
  }
  const name = elementDisplayName(id)
  const sheet = losses.lossSheet(root, id) as Sheet
  if (act === "sheet") return { ok: true, name, sheet }
  if (act !== "go") return { ok: false, reason: "bad-do", status: 400 }
  if (!sameName(body?.confirm, name)) return { ok: false, reason: "confirm-mismatch", status: 409 }
  if (body?.sheet !== sheet.fingerprint) return { ok: false, reason: "sheet-changed", status: 409, sheet }
  if (sheet.live && body?.sure !== true) return { ok: false, reason: "live-needs-sure", status: 409, sheet }
  console.log(`[node/tg-app] delete ${id} from Telegram — the person typed its name${sheet.live ? " and confirmed a live element" : ""}`)
  const r = await deleteElement(id)
  revalidatePath("/[lang]", "layout")
  if (!r.ok) return { ok: false, reason: "delete-failed", status: 500, steps: r.steps }
  void refreshCatalog("delete")
  for (const a of cardsOf(root, id)) asks.done(root, a.id)
  return { ok: true, name }
}
