// THE BOT FACTORY — THE CORE'S HALF (node step 894-1; Roma 2938). `lib/node/bot-factory.cjs` knows Telegram and its two files; here a made
// bot becomes an element's bot exactly as the Pult's hand road makes it (839): the element's own «Telegram-бот» logic of the agent kit
// (`saveToken`, the idle reader, the menu's Mini App button, the passport's bot slots) — nothing of it is written twice. Then what only
// the factory knows: Telegram names the creator, so the creator and the architect are admitted at once (no /start code to pass around),
// the bot is closed at Telegram's own door to them (`setManagedBotAccessSettings`), it speaks the creator's Telegram language, and the
// architect hears it in the main chat (the notice door's kind «bot», no model).
// Called by the Pult's door (the factory card, the bot card's «Создать бота», its state) and later by the invitation's landing (894-3).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { randomBytes } from "node:crypto"
import { join } from "node:path"
import factory from "@/lib/node/bot-factory.cjs"
import factoryAsk from "@/lib/node/bot-factory-ask.cjs"
import asks from "@/lib/node/person-asks.cjs"
import asksTg from "@/lib/node/person-asks-telegram.cjs"
import { isService, readJson, saveToken, setPersonLang, startIdlePoller, stateDir, storedToken, writeSecret } from "@/app/[lang]/(architectLayer)/architect/[item]/_agent-kit/server/telegram.cjs"
import * as slots from "@/app/[lang]/(architectLayer)/architect/[item]/_agent-kit/server/telegram-slots.cjs"
import { writePassportField } from "@/lib/web4-items/passport-file"
import { elementName } from "@/lib/web4-items/dashboard-rows"
import { sendNotice, noticeLang } from "@/lib/main-agent-cron/notice"
import { closeAsk } from "@/lib/node/person-secret-save"
import { metaForLang } from "@/config/app-config"

type Lang = "en" | "ru"
type Out = { ok: true; [k: string]: unknown } | { ok: false; reason: string; status: number; [k: string]: unknown }
type TgUser = { id: number; first_name?: string; username?: string; language_code?: string }
type Made = { element: string; by: "architect" | "admin"; account: string | null; token: string; bot: TgUser; creator: TgUser }

const WORDS = {
  ru: {
    mine: "Бот @{bot} готов — владелец вы.",
    theirs: "Бот @{bot} готов — владелец {who}. Внутри только владелец и вы.",
    noMatch: "Фабрика сделала бота @{bot} ({who}), но я не понял, для какого элемента, — он не подключён. Нажмите «Создать бота» в карточке нужного элемента ещё раз.",
    hasBot: "Фабрика сделала бота @{bot}, но у «{el}» бот уже есть — новый не подключён.",
    failed: "Бот @{bot} для «{el}» сделан, но подключить его не вышло: {reason}.",
    factoryName: "{node} · фабрика ботов",
    revived: "Фабрика @{bot} готова. Бота ждали: {list} — кнопка «Получить Telegram-бота» в их приглашении снова работает.",
  },
  en: {
    mine: "Bot @{bot} is ready — you own it.",
    theirs: "Bot @{bot} is ready — {who} owns it. Only the owner and you are inside.",
    noMatch: "The factory made the bot @{bot} ({who}), but I could not tell which element it is for — it is not connected. Press «Create the bot» in the right element's card again.",
    hasBot: "The factory made the bot @{bot}, but «{el}» already has a bot — the new one is not connected.",
    failed: "The bot @{bot} for «{el}» is made, but connecting it failed: {reason}.",
    factoryName: "{node} · bot factory",
    revived: "The factory @{bot} is ready. Waiting for a bot: {list} — «Get a Telegram bot» in their invitation works again.",
  },
} as const

const fill = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "")

function customElement(root: string, id: string): boolean {
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(id)) return false
  try {
    const reg = JSON.parse(readFileSync(join(root, "WEB4-ITEMS-REGISTRY", "web4-items.json"), "utf8")) as { services?: { id?: string; kind?: string }[] }
    return (reg.services ?? []).some((s) => s.id === id && s.kind === "user")
  } catch { return false }
}

/** The architect's Telegram ids — the people the main bot admitted. */
const architectIds = (root: string): string[] => ((asksTg.bot(root, "build") as { chats?: string[] } | null)?.chats ?? []).map(String)

const whoOf = (u: TgUser) => [u.first_name, u.username ? `@${u.username}` : ""].filter(Boolean).join(" ") || String(u.id)

async function tell(root: string, element: string | null, text: string) {
  const lang = noticeLang(root)
  await sendNotice(root, { kind: "bot", from: "build", who: element ? elementName(element, lang) : lang === "ru" ? "Фабрика ботов" : "Bot factory", text }).catch(() => null)
}

/** A made bot becomes `element`'s bot: its channel, its people, its door at Telegram, its language, its reader and menu, the notice. */
async function connect(root: string, m: Made): Promise<{ ok: boolean; reason?: string }> {
  const { element, token, bot, creator } = m
  if (!customElement(root, element) || !isService(element)) return { ok: false, reason: "not-custom" }
  // an element that meanwhile got a bot keeps it — a second one is never swapped in silently
  if (asksTg.bot(root, element)) return { ok: false, reason: "has-a-bot" }
  const saved = (await saveToken(element, token)) as { ok: boolean; error?: string; username?: string }
  if (!saved.ok) return { ok: false, reason: saved.error ?? "token-rejected" }
  const architect = architectIds(root)
  const people = [...new Set([String(creator.id), ...architect])]
  const file = join(stateDir(element) as string, "access.json")
  const acc = { dmPolicy: "allowlist", allowFrom: [] as string[], groups: {}, pending: {}, ...(readJson(file, {}) as Record<string, unknown>) } as { allowFrom: unknown[] } & Record<string, unknown>
  const allow = (Array.isArray(acc.allowFrom) ? acc.allowFrom : []).map(String)
  for (const p of people) if (!allow.includes(p)) allow.push(p)
  writeSecret(file, JSON.stringify({ ...acc, allowFrom: allow }, null, 2))
  await factory.restrict(root, bot.id, architect.filter((x) => x !== String(creator.id)))
  if (typeof creator.language_code === "string" && creator.language_code) setPersonLang(element, creator.language_code, "factory")
  startIdlePoller(element)
  const g = globalThis as { __web4TgMenu?: { refreshElement?: (root: string, id: string) => Promise<{ ok?: boolean; state?: string; why?: string } | null> }; __web4TgAdmitted?: (id: string) => unknown }
  // 949-2: the person has not opened the new bot's chat yet — Telegram may refuse the button now; the node's reader sets it at their
  // first message (tg-menu ensureElement). The answer is logged: a silent refusal cost a server report (2026-12-11, aq1he).
  const menu = await Promise.resolve(g.__web4TgMenu?.refreshElement?.(root, element)).catch((e: unknown) => ({ ok: false, state: "error", why: String(e) }))
  console.log(`[node/bot-factory] ${element}: the «App» button — ${menu ? `${menu.state}${menu.ok ? "" : ` (not yet: ${menu.why ?? "?"}; set at the person's first message)`}` : "the menu module is not mounted"}`)
  // admitted while its session runs without the channel — the bridge restarts the same conversation with it (846), as the reader does
  try { await Promise.resolve(g.__web4TgAdmitted?.(element)) } catch { /* the next session starts with the channel anyway */ }
  if (slots.grouped(element)) {
    const bots = Object.fromEntries(Object.entries(slots.bots(element)).map(([slot, b]) => [slot, { username: b.username, name: b.name }]))
    await writePassportField(element, "telegramBots", bots).catch(() => false)
  }
  const lang = noticeLang(root)
  const mine = architect.includes(String(creator.id))
  await tell(root, element, fill(mine ? WORDS[lang].mine : WORDS[lang].theirs, { bot: saved.username ?? bot.username ?? "", who: whoOf(creator) }))
  console.log(`[node/bot-factory] ${element}: @${saved.username} connected — the owner ${mine ? "is the architect" : "is a person the architect invited"}`)
  return { ok: true }
}

/** Read the factory if a link waits (else nothing is asked of Telegram). */
export async function drainFactory(root: string): Promise<{ ok: boolean; connected?: { element: string; username: string }[]; idle?: true; reason?: string }> {
  if (!factory.state(root).ready || !factory.waiting(root)) return { ok: true, idle: true }
  const lang = noticeLang(root)
  return factory.drain(root, {
    connect: (m: Made) => connect(root, m),
    orphan: async (o: { bot: TgUser; creator: TgUser; reason: string; element?: string }) => {
      const w = WORDS[lang]
      const el = o.element ? elementName(o.element, lang) : ""
      const text = o.reason === "no-match" ? fill(w.noMatch, { bot: o.bot.username ?? "", who: whoOf(o.creator) })
        : o.reason === "has-a-bot" ? fill(w.hasBot, { bot: o.bot.username ?? "", el })
          : fill(w.failed, { bot: o.bot.username ?? "", el, reason: o.reason })
      await tell(root, o.element ?? null, text)
    },
    // its owner replaced the token in Telegram — the element keeps working on the new one
    refresh: async (r: { element: string; token: string }) => { if (storedToken(r.element) !== r.token) await saveToken(r.element, r.token) },
  }) as Promise<{ ok: boolean; connected?: { element: string; username: string }[]; reason?: string }>
}

// ✗ 2026-12-02 17:58 (the first live press, Roma 2962): Telegram's «Создать» window closes the Mini App, so the card window's own poll
// stopped and the made bot waited unread until the Pult was opened again. The person's press now starts the node's own short wait: a read
// every 3 s while a link waits, for at most 10 minutes — started by the act, never resident (CLAUDE.md §6), one at a time.
const WAIT_MS = 10 * 60 * 1000
const WAIT_EVERY_MS = 3000
export function waitForMadeBot(root: string): void {
  const g = globalThis as { __web4FactoryWait?: { timer: ReturnType<typeof setInterval>; until: number } }
  const until = Date.now() + WAIT_MS
  if (g.__web4FactoryWait) { g.__web4FactoryWait.until = until; return }
  let busy = false
  const timer = setInterval(async () => {
    const w = g.__web4FactoryWait
    if (!w) return
    if (Date.now() > w.until || !factory.waiting(root)) { clearInterval(w.timer); g.__web4FactoryWait = undefined; return }
    if (busy) return
    busy = true
    try { await drainFactory(root) } catch (e) { console.log(`[node/bot-factory] wait read failed — ${String((e as Error)?.message ?? e).slice(0, 160)}`) }
    busy = false
  }, WAIT_EVERY_MS)
  timer.unref?.()
  g.__web4FactoryWait = { timer, until }
}

/** 942: a new factory after a dead one — the architect hears who waited for a bot meanwhile (they press again in their invitation). */
export async function factoryRevived(root: string, username: string, waited: { name: string; account: string | null }[] | undefined): Promise<void> {
  if (!waited?.length) return
  const lang = noticeLang(root)
  const list = waited.map((x) => `«${x.name}»${x.account ? ` (${x.account})` : ""}`).join(", ")
  await tell(root, null, fill(WORDS[lang].revived, { bot: username, list }))
}

/** The link of the bot card's «Создать бота» — the architect presses it, the architect owns the bot. 942: the factory is asked first —
 *  a dead one never hands out a link Telegram cannot open; the window says so and its card waits for the architect. */
export async function botFactoryLink(root: string, id: string, lang: Lang): Promise<Out> {
  if (!customElement(root, id) || !isService(id)) return { ok: false, reason: "not-custom", status: 400 }
  if (asksTg.bot(root, id)) return { ok: false, reason: "has-a-bot", status: 409 }
  const alive = (await factoryAsk.check(root, { fresh: true })) as { ready: boolean; dead: { username: string; why: string } | null }
  if (!alive.ready) return alive.dead ? { ok: false, reason: "factory-dead", status: 409, dead: alive.dead.username, why: alive.dead.why } : { ok: false, reason: "no-factory", status: 409 }
  const l = factory.link(root, id, { name: elementName(id, lang), by: "architect" }) as { ok: boolean; url?: string; username?: string; reason?: string }
  if (!l.ok) return { ok: false, reason: l.reason ?? "no-factory", status: 409 }
  waitForMadeBot(root)
  return { ok: true, url: l.url, username: l.username }
}

function nodeSlug(root: string, lang: Lang): string {
  let zone = ""
  try { zone = String((JSON.parse(readFileSync(join(root, "logs", "domain.json"), "utf8")) as { zone?: unknown }).zone ?? "") } catch { /* no domain */ }
  let site = ""
  try { site = metaForLang(lang).siteName.trim() } catch { /* no name */ }
  return (factory.slug(zone.split(".")[0] ?? "") as string) || (factory.slug(site) as string) || "fractera_node"
}

// 942-5 (Roma 176): the factory's username may be taken — a deleted bot keeps its name in Telegram; a fresh one is kept on the node so the
// window shows the same one when it opens again (as an element's suggestion, 940)
const suggestFile = (root: string) => join(root, "data", "node", "bot-factory-suggest.json")
function keptUsername(root: string): string | null {
  try { const u = (JSON.parse(readFileSync(suggestFile(root), "utf8")) as { username?: unknown }).username; return typeof u === "string" && /^[a-z][a-z0-9_]{3,28}bot$/.test(u) ? u : null } catch { return null }
}

// 948-2 (Roma 2026-12-11, Telegram 484, fractera.ai's window: «юзер Name представленные по умолчанию для нового узла не содержал cuid и только
// после того как я обновил он появился … пользователи … скопируют и столкнуться с проблемой»): the bare «<node>_factory_bot» is taken on
// most nodes (fractera_factory_bot was) — the first show already carries the random part, and it is kept, so the window shows it again
function freshUsername(root: string, lang: Lang): string {
  const username = `${nodeSlug(root, lang).slice(0, 15).replace(/_+$/, "")}_factory_${randomBytes(2).toString("hex")}_bot`
  mkdirSync(join(root, "data", "node"), { recursive: true })
  writeFileSync(suggestFile(root), `${JSON.stringify({ username, at: new Date().toISOString() })}\n`)
  return username
}

/** POST {action:'factory', do: 'state'|'token'|'card'|'newUsername', token?} — the factory card's window and the bot card's «Сделать фабрику». */
export async function factoryAction(root: string, what: unknown, token: unknown, lang: Lang): Promise<Out> {
  if (what === "state") {
    const s = factory.state(root) as { ready: boolean; username: string | null }
    let node = ""
    try { node = metaForLang(lang).siteName.trim() } catch { /* no name */ }
    const base = nodeSlug(root, lang)
    return { ok: true, ready: s.ready, username: s.username, suggest: { name: fill(WORDS[lang].factoryName, { node: node || base }).slice(0, 64), username: keptUsername(root) ?? freshUsername(root, lang) } }
  }
  if (what === "newUsername") {
    return { ok: true, username: freshUsername(root, lang) }
  }
  if (what === "token") {
    const saved = (await factory.save(root, typeof token === "string" ? token : "")) as { ok: boolean; username?: string; reason?: string; waited?: { name: string; account: string | null }[] }
    if (!saved.ok) return { ok: false, reason: saved.reason ?? "token-rejected", status: 400 }
    await factoryRevived(root, saved.username ?? "", saved.waited)
    rmSync(suggestFile(root), { force: true })
    for (const a of (asks.open(root) as { id: string; check?: string }[]).filter((x) => x.check === "factory")) await closeAsk(a.id, { via: "telegram" }).catch(() => null)
    console.log(`[node/bot-factory] the factory is @${saved.username} — Bot Management Mode on`)
    return { ok: true, username: saved.username }
  }
  if (what === "card") {
    const r = (await factoryAsk.askFactory(root, { announce: false })) as { ok: boolean; id?: string; reason?: string }
    return r.ok ? { ok: true, id: r.id } : { ok: false, reason: r.reason ?? "refused", status: 409 }
  }
  return { ok: false, reason: "unknown-action", status: 400 }
}
