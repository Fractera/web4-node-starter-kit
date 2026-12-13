// @local — the element Mini App's acts on its own cards and notices (node step 893-9)
// Roma, 2026-12-02, Telegram 2880: «задача не может быть оценена как завершенное если она не имеет те же самые инструменты для кастомных
// элементов»; 2882 «полностью согласен». The element's `/tg` gets what the core's Pult has: «Я выполнил — проверить» (the same checked
// close — `closeAsk`), «Понятно» on its notice, and a fresh one-time entry into the core's secure key form for its own key (the key never
// passes the element's code: the form is the core's door, opened by the element's bot's signed launch). Only its own — the element key
// names it (`/api/node/my-agent`), another element's card or the node's keys never.
import asks from "@/lib/node/person-asks.cjs"
import asksTg from "@/lib/node/person-asks-telegram.cjs"
import noticesStore from "@/lib/node/notices.cjs"
import webapp from "@/lib/node/telegram-webapp.cjs"
import { closeAsk, type Ask } from "@/lib/node/person-secret-save"
import terminalQuestion from "@/lib/node/terminal-question.cjs"
import noticeRetract from "@/lib/node/notice-retract.cjs"
import { fileAction } from "@/lib/node/person-ask-files"
import { bornAct, bornCard } from "@/lib/node/tg-app/lag-door"

const ROOT = process.cwd()
type Out = { status: number; body: Record<string, unknown> }
const no = (reason: string, status = 400): Out => ({ status, body: { ok: false, reason } })

/** 918-8 (Roma, Telegram 4102: «нету возможности отреагировать … написать комментарий записать аудио голос или приложить картинку или
 *  документ … касается в равной степени нативных элементов и кастомных»): the element's Mini App gets the Pult's standard form — the
 *  comment rides «done» (an answer card refuses an empty one), a file is attached or taken back (`attach` / `unattach`); the voice is the
 *  element's own transcription proxy. Only ITS OWN card, as every act here. */
export async function ownCardAct(element: string, act: string, id: string, lang: "ru" | "en", form: { reply?: unknown; file?: unknown; name?: unknown; option?: unknown } = {}): Promise<Out> {
  if (!/^[a-f0-9]{8}$/.test(id)) return no("id required")
  if (act === "seen") {
    const n = noticesStore.seen(ROOT, id, { from: element }) as { group?: unknown[] } | null
    // 947-2 (Roma 452): «Понятно» on a repeating signal takes all its messages out of the chat
    if (n?.group?.length) await (noticeRetract as { retract: (r: string, items: unknown[]) => Promise<unknown> }).retract(ROOT, n.group).catch(() => null)
    return n ? { status: 200, body: { ok: true } } : no("gone", 410)
  }
  // 962-4: the core's own card of this element behind its template — option 0 «Обновить», 1 «Пропустить на сутки»; an element older than
  // the card's options (template v0.3.287) has one button, its «done» — read as «Обновить», as the card's words say
  const update = bornCard(element, lang)
  if (update && update.id === id) {
    const what = act === "option" ? (Number(form.option) === 1 ? "skip" : Number(form.option) === 0 ? "go" : null) : act === "done" ? "go" : null
    if (!what) return no("bad-act")
    const out = bornAct(element, what, "element")
    return out.ok ? { status: 200, body: out } : no(out.reason, out.status)
  }
  const ask = (asks.open(ROOT) as Ask[]).find((a) => a.id === id && a.by === element) ?? null
  if (!ask) return no("gone", 410)
  // 944-7: an answer to a question of Claude Code standing in this element's terminal — pressed there, checked on its screen
  if (act === "option") {
    const r = (await terminalQuestion.answer(ROOT, id, Number(form.option))) as { ok: boolean; reason?: string }
    return r.ok ? { status: 200, body: { ok: true } } : no(String(r.reason ?? "refused"), 409)
  }
  if (act === "attach" || act === "unattach") {
    const out = fileAction(id, act === "attach" ? { attach: form.file } : { unattach: form.name })
    return out.ok ? { status: 200, body: out } : no(out.reason, out.status)
  }
  if (act === "done") {
    // a key closes only by its form; the rest — the checked close (a press claims it, the element's agent gives the verdict)
    if (ask.secret) return no("secret-needs-a-value", 400)
    const kept = asks.reply(ROOT, id, form.reply)
    if ((ask as Ask & { answer?: boolean }).answer === true && !kept) return no("answer-empty", 400)
    const out = await closeAsk(id, { via: "telegram" })
    if (!out) return no("gone", 410)
    if ("notYet" in out) return no(String(out.notYet), 409)
    return { status: 200, body: { ok: true, ...("claimed" in out ? { claimed: true } : {}) } }
  }
  if (act === "entry") {
    // the element's own key only (kind env); the form's two locks: this one-time token and the element bot's signature of the launch
    // 927-2: its own OpenAI key too (kind openai naming this element) — the form checks it live with OpenAI
    // 938: its own GitHub key too (kind github naming this element) — GitHub checks it before it is written
    if (ask.secret?.kind !== "env" && !((ask.secret?.kind === "openai" || ask.secret?.kind === "github") && ask.secret.element === element)) return no("not-a-key", 400)
    const base = (asksTg as { httpsBase: (root: string) => string | null }).httpsBase(ROOT)
    if (!base) return no("no-https", 409)
    const { token, entry } = webapp.issue() as { token: string; entry: unknown }
    if (!asks.setEntry(ROOT, id, entry)) return no("gone", 410)
    return { status: 200, body: { ok: true, url: `${base}/api/node/secret-entry?t=${token}&lang=${lang}` } }
  }
  return no("bad-act")
}
