// @api the Pult's accordion of a native: what was asked of it, by whom and for how much (core step 1038-7)
// Asked when a native's card is opened, never with the Pult's polled state. The day is the day of the phone that looks (`tz` of the page, like
// every hour printed there); a phone that names no zone — the zone the node keeps for the architect. A native says ids and English words alone:
// the names of the askers are the core's, in the person's language; the words of the groups — the page's own dictionary.
import "server-only"
import requests from "@/lib/node/native-requests.cjs"
import zones from "@/lib/node/person-zone.cjs"
import { elementName } from "@/lib/web4-items/dashboard-rows"
import power from "@/lib/web4-items/element-power.cjs"
import { isNativeElement } from "@/lib/a2a/element-passport"

type Lang = "en" | "ru"
type Sums = { requests: number; answered: number; refused: number; micros: number; unpriced: number; last: string | null }
type Hand = { code: string; whose: string; who: string; group: string; engine: string | null; count: number; since: string | null; last: string | null }
type Heard = { ok: true; span: string; kept: boolean; off: boolean; from: number; to: number; at: number; total: Sums; hands: Hand[]; callers?: (Sums & { who: string })[]; groups?: unknown[]; orders?: unknown[]; moreOrders?: number }
type Services = Record<string, { service: string; page: string | null }>

const ROOT = process.cwd()
const STATUS: Record<string, number> = { "no-requests": 404, "bad-who": 400, "bad-span": 400 }

export async function requestsAction(lang: Lang, body: { id?: unknown; who?: unknown; span?: unknown; tz?: unknown } | null) {
  const id = typeof body?.id === "string" ? body.id : ""
  const who = typeof body?.who === "string" ? body.who : null
  // the zone of the phone that looks; a phone that names none — the one the person told the node; neither — said aloud, no day is counted by another wall
  const tz = (zones.valid(body?.tz) as string | null) ?? (zones.get(ROOT) as { tz: string } | null)?.tz
  if (!tz) return { ok: false as const, reason: "no-zone", status: 400 }
  const said = (await requests.read(ROOT, id, { who, span: typeof body?.span === "string" ? body.span : "day", tz })) as Heard | { ok: false; reason: string }
  if (!said.ok) return { ok: false as const, reason: said.reason, status: STATUS[said.reason] ?? 503 }
  const known = new Set((power.readRegistry(ROOT)?.services as { id: string }[] | undefined ?? []).map((e) => e.id))
  const name = (w: string) => (known.has(w) ? elementName(w, lang) : null)
  // the name of the service and its page stand beside a refusal that needs a hand: asked once for each asker that has one
  const asked = new Map<string, Services>()
  for (const w of [...new Set(said.hands.map((h) => h.who))].slice(0, 3)) asked.set(w, said.kept ? {} : ((await requests.services(ROOT, id, w)) as Services))
  const hands = said.hands.map((h) => ({ ...h, service: asked.get(h.who)?.[h.engine ?? ""]?.service || null, page: asked.get(h.who)?.[h.engine ?? ""]?.page ?? null }))
  if (who === null) return { ...said, hands, callers: (said.callers ?? []).map((c) => ({ ...c, name: name(c.who) })) }
  // only a custom element keeps matters its bot opens by «startapp=f_<matter>»
  return { ...said, hands, name: name(who), matters: known.has(who) && !isNativeElement(who) }
}
