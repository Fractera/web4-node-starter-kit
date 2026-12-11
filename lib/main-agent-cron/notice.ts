import { appendFileSync, mkdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { noticeWords, type NoticeKind } from "./notice.i18n"
import notices from "@/lib/node/notices.cjs"
import noticeRetract from "@/lib/node/notice-retract.cjs"
import asksTg from "@/lib/node/person-asks-telegram.cjs"
import tgMenu from "@/lib/node/tg-menu.cjs"

// УВЕДОМЛЕНИЕ В ГЛАВНЫЙ ЧАТ — ДОГОВОРЁННЫЙ API ВСЕХ ЭЛЕМЕНТОВ (узел, шаг 636-8).
// 🎯 Владелец 2026-11-03: «события крон должны приходить не затрагивая искусственный интеллект независимо от происходящих процессов оно
// просто должно всплыть по расписанию и всё»; «верхняя часть должна сообщать о том какой агент отвечает этим событием»; выбор — «Дверь
// ядра «уведомление» (Рекомендую)» и «Цитата + значок + шапка (Рекомендую)».
// 🔒 Без модели: часы элемента в свою минуту зовут дверь `/api/node/notice` (часы ядра — эту функцию прямо), ядро шлёт сообщение ботом
// главного агента каждому, кого бот допустил (`access.json`). Это API, о котором агенты договорились один раз (закон «Only agents talk to
// agents», инструкция ядра, раздел 6): код зовёт его напрямую, ни один агент в эту минуту не участвует.
// Вид: шапка — значок рода и имя агента, чей это календарь; слова — цитатой (`<blockquote>`). Сообщение не удаляется — в отличие от
// размышлений 🧠. Цвет фона на сообщение Telegram не задаёт (Bot API, «Formatting options», прочитано 2026-11-03): род различают значок
// и шапка. Журнал — `data/node/notices.jsonl`, без самих слов; 893-2: слова — `data/node/notices.json` (`lib/node/notices.cjs`), для
// карусели «Уведомления» Пульта до «Понятно».

const MAX = 1500
const tgDir = (root: string) => join(root, "data", "services", "build", "channel", "telegram")
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

/** Язык человека главного чата — `person.json` бота главного агента (411), иначе язык узла. */
export function noticeLang(root: string): "ru" | "en" {
  try {
    const p = JSON.parse(readFileSync(join(tgDir(root), "person.json"), "utf8")) as { lang?: unknown }
    if (typeof p.lang === "string") return p.lang.startsWith("ru") ? "ru" : "en"
  } catch { /* нет файла */ }
  return (process.env.NEXT_PUBLIC_LANG ?? "").startsWith("ru") ? "ru" : "en"
}

export function noticeHtml(kind: NoticeKind, who: string, text: string, lang: string): string {
  const w = noticeWords(lang)
  return `${w.mark[kind]} <b>${esc(w.title[kind])} · ${esc(who)}</b>\n<blockquote>${esc(text.trim().slice(0, MAX))}</blockquote>`
}

function journal(root: string, rec: Record<string, unknown>) {
  try {
    mkdirSync(join(root, "data", "node"), { recursive: true })
    appendFileSync(join(root, "data", "node", "notices.jsonl"), JSON.stringify({ at: new Date().toISOString(), ...rec }) + "\n")
  } catch { /* журнал — не условие отправки */ }
}

/** Отправить уведомление в главный чат. `who` — имя агента на языке человека (дверь берёт его из дерева ядра). */
export async function sendNotice(root: string, n: { kind: NoticeKind; from: string; who: string; text: string }): Promise<{ ok: boolean; sent: number; detail: string }> {
  const text = n.text.trim()
  if (!text) return { ok: false, sent: 0, detail: "no text" }
  // 893-2 (Roma 2864): the words stay for the Pult's «Уведомления» until «Понятно» — kept before sending, a failed send included
  let kept: { id: string; replaced?: unknown[] } | null = null
  try { kept = notices.add(root, { kind: n.kind, from: n.from, who: n.who, text }) as { id: string; replaced?: unknown[] } | null } catch { /* the carousel is not a condition of sending */ }
  let token = ""
  let chats: string[] = []
  try { token = (readFileSync(join(tgDir(root), ".env"), "utf8").match(/^TELEGRAM_BOT_TOKEN=(.+)$/m)?.[1] ?? "").trim() } catch { /* бот не подключён */ }
  try { chats = ((JSON.parse(readFileSync(join(tgDir(root), "access.json"), "utf8")) as { allowFrom?: unknown[] }).allowFrom ?? []).map(String) } catch { /* никого */ }
  if (!token || !chats.length) {
    journal(root, { from: n.from, kind: n.kind, ok: false, detail: "no-main-bot" })
    return { ok: false, sent: 0, detail: "the main agent's Telegram bot is not connected" }
  }
  const html = noticeHtml(n.kind, n.who, text, noticeLang(root))
  // 893-6 (Roma 2864, 2874: «Fractera: открыть, проверить»): the push leads into this notice's window in the Pult — a web_app button
  const lang = noticeLang(root)
  const open = kept ? ((asksTg as { pultOpenUrl: (r: string, l: string, k: string, id: string) => string | null }).pultOpenUrl(root, lang, "notice", kept.id)) : null
  const markup = open ? { reply_markup: { inline_keyboard: [[{ text: lang === "ru" ? "📲 Открыть" : "📲 Open", web_app: { url: open } }]] } } : {}
  let sent = 0
  let why = ""
  for (const chat of chats) {
    try {
      // 639: остаётся — напоминание и сообщение по расписанию не удаляются никогда (636-8)
      const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text: html, parse_mode: "HTML", link_preview_options: { is_disabled: true }, ...markup }),
        signal: AbortSignal.timeout(10_000),
      })
      const j = (await r.json().catch(() => null)) as { ok?: boolean; description?: string; result?: { message_id?: number } } | null
      if (j?.ok) sent += 1
      // 947-2: its message is kept, so a repeat or «Понятно» of a grouped signal takes it out of the chat
      if (j?.ok && kept && typeof j.result?.message_id === "number") notices.setMsg(root, kept.id, "build", chat, j.result.message_id)
      else why = j?.description ?? `HTTP ${r.status}`
    } catch (e) {
      why = (e as Error).message
    }
  }
  // 893-9 (Roma 2880, 2882): an element with its own bot hears its own event there too — the push comes from ITS bot, «Открыть» leads
  // into its own Mini App's window; the main chat and the Pult keep the duplicate, and «Понятно» in either closes it in both (one store)
  const own = n.from !== "build" ? await toOwnBot(root, n.from, html, kept?.id ?? null, lang) : 0
  // 947-2 (Roma 452): the repeats this signal replaced leave the chat once it is there
  if (sent && kept?.replaced?.length) await (noticeRetract as { retract: (r: string, items: unknown[]) => Promise<unknown> }).retract(root, kept.replaced).catch(() => null)
  journal(root, { from: n.from, kind: n.kind, ok: sent > 0, sent, ...(own ? { own } : {}), ...(why ? { detail: why.slice(0, 200) } : {}) })
  return sent ? { ok: true, sent, detail: `sent to ${sent} chat(s)${own ? ` and ${own} of the element's own bot` : ""}` } : { ok: false, sent, detail: `Telegram did not take it: ${why}` }
}

/** The element's own bot, if it has one: the same words, its «Открыть» into its own `/tg` window (a custom element with a Mini App). */
async function toOwnBot(root: string, from: string, html: string, id: string | null, lang: string): Promise<number> {
  const b = (asksTg as { bot: (r: string, s: string) => { token: string; chats: string[] } | null }).bot(root, from)
  if (!b) return 0
  let url: string | null = null
  try {
    const t = (tgMenu as { elementTarget: (r: string, id: string) => { url: string } | null; isNative: (id: string, r: string) => boolean })
    if (id && !t.isNative(from, root)) { const target = t.elementTarget(root, from); if (target) url = `${target.url}?open=notice:${id}` }
  } catch { /* no Mini App — the message alone */ }
  const markup = url ? { reply_markup: { inline_keyboard: [[{ text: lang === "ru" ? "📲 Открыть" : "📲 Open", web_app: { url } }]] } } : {}
  let n = 0
  for (const chat of b.chats) {
    try {
      // 639: остаётся — the element's own copy of a scheduled message is never deleted either (636-8)
      const r = await fetch(`https://api.telegram.org/bot${b.token}/sendMessage`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text: html, parse_mode: "HTML", link_preview_options: { is_disabled: true }, ...markup }),
        signal: AbortSignal.timeout(10_000),
      })
      const j = (await r.json().catch(() => null)) as { ok?: boolean; result?: { message_id?: number } } | null
      if (j?.ok) n += 1
      if (j?.ok && id && typeof j.result?.message_id === "number") notices.setMsg(root, id, from, chat, j.result.message_id)
    } catch { /* the main chat already has it */ }
  }
  return n
}
