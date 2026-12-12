// A NATIVE ELEMENT'S MINI APP — THE DOOR'S HALF (node step 853; the page — lib/node/tg-app/element-page.cjs). Called by the Pult's door
// `/api/node/tg-app?el=<id>`: the same public address the phone already reaches, so the proxy's lists stay as they are. The lock is THIS
// element's bot: the launch data signed with its token, the person among the chats it admitted, data not older than a day. Three actions:
// `state` — the element's name, site, agent and token use (`elementAppOf`, natives only); `chat` — the bot writes the person one line and
// the core's `came-from` hook tells the agent where they came from (`data/services/<id>/tg-context.json`, as a custom element's door does).
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import asksTg from "@/lib/node/person-asks-telegram.cjs"
import webapp from "@/lib/node/telegram-webapp.cjs"
import elementPage from "@/lib/node/tg-app/element-page.cjs"
import choice from "@/lib/node/tg-app/model-choice.cjs"
import { elementAppOf } from "@/lib/node/tg-app/state"
import { claudeLoginAction } from "@/lib/node/tg-app/claude-login-door"
import { elementKeys, keyEntry } from "@/lib/node/element-keys"
import { ownCardAct } from "@/lib/node/tg-app/own-card-act"
import { transcribeVoice } from "@/lib/node/person-ask-files"
import asks from "@/lib/node/person-asks.cjs"
import cardCancel from "@/lib/node/card-cancel.cjs"
import nodeLine from "@/lib/agent-kit/node-line.cjs"

type Lang = "en" | "ru"
type Out = { ok: true; status?: never; [k: string]: unknown } | { ok: false; reason: string; status: number }
const DAY_S = 24 * 3600
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/

export const elementIdOk = (id: string | null): id is string => typeof id === "string" && ID.test(id) && id !== "build"

/** The page for the element's bot button; a custom element or an unknown id gets null (its Mini App is its own `/tg`).
 *  898-5: `view=claude` — the sign-in to Claude alone, for ANY element with a bot (its alarm line's button, its own `/tg`'s link). */
export function elementHtml(id: string, lang: Lang, view: string | null = null): string | null {
  if (view === "claude") return asksTg.bot(process.cwd(), id) ? elementPage.signinHtml(lang, id) : null
  return elementAppOf(id, lang) ? elementPage.html(lang, id) : null
}

export async function elementAction(root: string, id: string, lang: Lang, body: { initData?: unknown; action?: unknown; model?: unknown; effort?: unknown; do?: unknown; code?: unknown; name?: unknown; act?: unknown; id?: unknown; reply?: unknown; file?: unknown; option?: unknown; audio?: unknown; type?: unknown } | null): Promise<Out> {
  const bot = asksTg.bot(root, id) as { token: string; chats: string[] } | null
  if (!bot) return { ok: false, reason: "no-bot", status: 409 }
  const signed = webapp.check(typeof body?.initData === "string" ? body.initData : "", bot.token, { allow: bot.chats, maxAgeS: DAY_S }) as { ok: boolean; user?: string; reason?: string }
  if (!signed.ok) {
    console.log(`[node/tg-app] ${id} refused — ${signed.reason}`)
    return { ok: false, reason: signed.reason ?? "refused", status: 401 }
  }
  // 898-5: the sign-in to Claude — any element with a bot, custom too (the page `view=claude`); a native's Mini App calls it the same way
  if (body?.action === "claude-login") return claudeLoginAction(root, id, body.do, body.code, { from: "element" })
  const app = elementAppOf(id, lang)
  if (!app) return { ok: false, reason: "not-native", status: 404 }
  // 927-3: the keys it declares ride the state; «Ввести» (`key`) — its own key card and a one-time address of the core's form
  if (body?.action === "state") return { ok: true, app: { ...app, keys: elementKeys(id) } }
  if (body?.action === "key") {
    const out = keyEntry(id, typeof body.name === "string" ? body.name.trim() : "", lang, (app as { name?: string }).name ?? id)
    return out.body.ok ? { ok: true, ...out.body } : { ok: false, reason: String(out.body.reason ?? "refused"), status: out.status }
  }
  // 955 (Roma 825, 836): «Ждёт вас» of a native's Mini App — the acts on ITS OWN cards and notices (own-card-act.ts, the engine a custom
  // element's /tg uses), «Отменить» on its own card, and the voice of an answer (the node's one transcription)
  if (body?.action === "card") {
    const act = typeof body.act === "string" ? body.act : ""
    const cardId = typeof body.id === "string" ? body.id : ""
    if (act === "cancel") {
      const mine = (asks.open(root) as { id: string; by?: string }[]).some((a) => a.id === cardId && a.by === id)
      if (!mine) return { ok: false, reason: "gone", status: 410 }
      const wake = (globalThis as { __web4AgentWake?: (s: string, o: Record<string, unknown>) => Promise<{ ok: boolean }> }).__web4AgentWake ?? null
      const r = (await cardCancel.cancel(root, cardId, { head: (k: string, w: string) => nodeLine.head(k, w), wake })) as { ok: boolean; reason?: string }
      console.log(`[node/tg-app] ${id} card ${cardId} cancelled from its Mini App → ${r.ok ? "ok" : r.reason}`)
      return r.ok ? { ok: true } : { ok: false, reason: r.reason ?? "refused", status: r.reason === "gone" ? 410 : 409 }
    }
    const out = await ownCardAct(id, act, cardId, lang, { reply: body.reply, file: body.file, name: body.name, option: body.option })
    return out.status === 200 ? { ok: true, ...out.body } : { ok: false, reason: String(out.body.reason ?? "refused"), status: out.status }
  }
  if (body?.action === "transcribe") {
    const out = (await transcribeVoice({ audio: body.audio, type: body.type }, lang)) as { ok: boolean; text?: string; reason?: string; status?: number; card?: unknown }
    if (out.ok) return { ok: true, text: out.text ?? "" }
    return { ok: false, reason: String(out.reason ?? "refused"), status: out.status ?? 400 }
  }
  if (body?.action === "chat") {
    try {
      mkdirSync(join(root, "data", "services", id), { recursive: true })
      const title = (elementPage.WORDS as Record<string, { title: string }>)[lang]?.title ?? "Mini App"
      writeFileSync(join(root, "data", "services", id, "tg-context.json"), JSON.stringify({ path: [title], href: null, at: new Date().toISOString() }) + "\n")
    } catch { /* the agent's hint is a courtesy */ }
    const line = (elementPage.CHAT_LINE as Record<string, string>)[lang] ?? elementPage.CHAT_LINE.en
    const r = await fetch(`https://api.telegram.org/bot${bot.token}/sendMessage`, { // 639: остаётся — the person's mark of where they came from, like a custom element's
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: Number(signed.user), text: line }), signal: AbortSignal.timeout(10_000),
    }).then((x) => x.json() as Promise<{ ok?: boolean; description?: string }>).catch((e) => ({ ok: false, description: String(e) }))
    if (!r.ok) console.log(`[node/tg-app] ${id} chat line not sent — ${r.description ?? "?"}`)
    return { ok: true, line: r.ok === true }
  }
  // 861-5 (Roma 2026-11-27, Telegram 1475: «нету верхней карточки … на какой подписке … на какой модели с каким усилием»): the card switches
  // THIS element's agent — Opus with its effort, Sonnet or Haiku on medium (`model-choice.cjs`), the act `npm run session -- model` does;
  // Ultracode stays the bot's, behind its Telegram confirmation (as the custom element's own Mini App, 840-1). The bridge switches when
  // the current turn ends and the conversation goes on; asleep → 409 `no-session`, the page says how to wake it.
  if (body?.action === "model") {
    const picked = choice.modelChoice({ model: body.model, effort: body.effort })
    if (!picked.ok) return { ok: false, reason: picked.reason, status: 400 }
    const command = (globalThis as { __web4AgentSession?: (service: string, opts: Record<string, unknown>) => Record<string, unknown> & { ok: boolean } }).__web4AgentSession
    if (typeof command !== "function") return { ok: false, reason: "no-agent-kit", status: 503 }
    const out = command(id, { action: "model", model: picked.model, effort: picked.effort })
    console.log(`[node/tg-app] ${id} model ${picked.model} · ${picked.effort} from its Mini App → ${out.ok ? "scheduled" : out.reason}`)
    if (!out.ok) return { ok: false, reason: String(out.reason ?? "refused"), status: out.reason === "no-session" ? 409 : 400 }
    return { ok: true, model: picked.model, effort: picked.effort }
  }
  return { ok: false, reason: "unknown-action", status: 400 }
}
