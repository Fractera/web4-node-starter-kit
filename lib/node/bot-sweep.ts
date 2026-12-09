// 942-2 — EVERY BOT OF THE NODE, AS TELEGRAM KNOWS IT. Roma, 2026-12-09 (Telegram 166, 168): «никогда подобные проблемы не оставались
// непонятными» — a bot deleted with a stolen account went on «1 activated». `lib/node/bot-alive.cjs` `sweep` asks Telegram (short-kept
// answers, no timer: the Pult's open and the panel's cards poll call this), retires a dead bot and puts a custom element's bot card itself;
// here the rest is said to the architect once — the node's own bot and a built-in element's bot, which have no card of the Pult.
import botAlive from "@/lib/node/bot-alive.cjs"
import { sendNotice, noticeLang } from "@/lib/main-agent-cron/notice"
import { elementName } from "@/lib/web4-items/dashboard-rows"

const WORDS = {
  ru: {
    node: "Бот узла",
    nodeText: "Telegram больше не знает @{bot}: бот удалён или его токен сброшен. Узел его отключил — подключите новый в панели узла, «Первые действия».",
    elText: "Telegram больше не знает @{bot}: бот удалён или его токен сброшен. Узел его отключил — новый подключается на странице элемента «Telegram-бот».",
  },
  en: {
    node: "The node's bot",
    nodeText: "Telegram no longer knows @{bot}: the bot was deleted or its token reset. The node took it off — connect a new one in the node's panel, «First actions».",
    elText: "Telegram no longer knows @{bot}: the bot was deleted or its token reset. The node took it off — a new one is connected on the element's «Telegram bot» page.",
  },
} as const

type Dead = { id: string; username: string | null; why: string; news: boolean; card?: string | null }

/** Ask Telegram about every bot of the node (short-kept answers); a dead one is retired and said once — by its card or by a notice. */
export async function sweepBots(root: string): Promise<Dead[]> {
  const r = (await botAlive.sweep(root)) as { checked: number; dead: Dead[] }
  const lang = noticeLang(root) as "en" | "ru"
  for (const d of r.dead) {
    if (!d.news || d.card) continue
    const w = WORDS[lang] ?? WORDS.en
    const main = d.id === "build"
    await sendNotice(root, { kind: "bot", from: "build", who: main ? w.node : elementName(d.id, lang), text: (main ? w.nodeText : w.elText).replace("{bot}", d.username ?? "?") }).catch(() => null)
  }
  return r.dead
}
