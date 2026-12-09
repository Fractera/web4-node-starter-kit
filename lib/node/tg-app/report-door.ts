// @api the Pult's window of a report to Fractera's developer: read it, «Отправить», «Не отправлять» (core step 939-2)
// fractera.ai's report, 2026-12-09 (Roma: «почему у нас на телефоне нельзя это отправить … я не хочу щас идти в компьютер»): the card
// «Ждёт подтверждения» of a waiting report said «only on the computer». Now its window reads the report's full text and acts with the
// panel's own act (lib/node/creator-report-act.cjs) — the signed Telegram launch of the node's bot is the person's press.
import "server-only"
import asks from "@/lib/node/person-asks.cjs"
import channel from "@/lib/node/creator-channel.cjs"
import reportAct from "@/lib/node/creator-report-act.cjs"

type Out = { ok: true; [k: string]: unknown } | { ok: false; reason: string; status: number; [k: string]: unknown }
const ROOT = process.cwd()

/** `read` → { text }; `send` / `drop` → the panel's answer: { sent } · { dropped } · { closed } · { retry }. */
export async function reportAction(askId: string, act: unknown, lang: string): Promise<Out> {
  const ask = (asks.open(ROOT) as { id: string; report?: string | null }[]).find((a) => a.id === askId && a.report)
  if (!ask?.report) return { ok: false, reason: "gone", status: 410 }
  if (act === "read") {
    const one = channel.readOne(ROOT, ask.report, lang === "en" ? "en" : "ru") as { text: string } | null
    return one ? { ok: true, text: one.text } : { ok: false, reason: "gone", status: 410 }
  }
  if (act !== "send" && act !== "drop") return { ok: false, reason: "do-read-send-or-drop", status: 400 }
  const out = (await reportAct.act(ROOT, ask.report, act, ask.id)) as { status: number; body: { ok: boolean; reason?: string; [k: string]: unknown } }
  return out.body.ok ? { ...out.body, ok: true } : { ...out.body, ok: false, reason: out.body.retry ? "report-retry" : out.body.closed ? "report-closed" : String(out.body.reason ?? "refused"), status: out.status }
}
