// @api the node panel Telegram opens from the main bot's menu
import { revalidatePath } from "next/cache"
import { NextRequest, NextResponse } from "next/server"

import asks from "@/lib/node/person-asks.cjs"
import asksTg from "@/lib/node/person-asks-telegram.cjs"
import webapp from "@/lib/node/telegram-webapp.cjs"
import page from "@/lib/node/tg-app/page.cjs"
import ownerPress from "@/lib/node/owner-press.cjs"
import choice from "@/lib/node/tg-app/model-choice.cjs"
import nodeLine from "@/lib/agent-kit/node-line.cjs"
import { tgState } from "@/lib/node/tg-app/state"
import { closeAsk, runEnded, saveSecret, type Ask } from "@/lib/node/person-secret-save"
import personRun from "@/lib/node/person-run.cjs"
import noticesStore from "@/lib/node/notices.cjs"
import { powerState, runElementPower } from "@/lib/web4-items/run-element-power"
import autostartLib from "@/lib/node/autostart.cjs"
import { botAction, guideFile } from "@/lib/node/tg-app/bot-door"
import { drainFactory, factoryAction } from "@/lib/node/tg-app/factory-door"
import botFactory from "@/lib/node/bot-factory.cjs"
import factoryAsk from "@/lib/node/bot-factory-ask.cjs"
import { sweepBots } from "@/lib/node/bot-sweep"
import startCards from "@/lib/node/start-cards.cjs"
import terminalQuestion from "@/lib/node/terminal-question.cjs"
import noticeRetract from "@/lib/node/notice-retract.cjs"
import buildNotice from "@/lib/node/tg-build-notice.cjs"
import { inviteAction, invitePrint, setInvite } from "@/lib/node/tg-app/invite-door"
import { elementAction, elementHtml, elementIdOk } from "@/lib/node/tg-app/element-door"
import { claudeLoginAction } from "@/lib/node/tg-app/claude-login-door"
import { deleteAction } from "@/lib/node/tg-app/delete-door"
import { deployAction } from "@/lib/node/tg-app/deploy-door"
import { resetAction } from "@/lib/node/tg-app/reset-door"
import { updateAction } from "@/lib/node/tg-app/update-door"
import { reportAction } from "@/lib/node/tg-app/report-door"
import { lagAction } from "@/lib/node/tg-app/lag-door"
import { snoozeAction, talkAction, talkFileAction } from "@/lib/node/tg-app/notice-door"
import { wordsAction, wordsSeenAction } from "@/lib/node/tg-app/words-door"
import { requestsAction } from "@/lib/node/tg-app/requests-door"
import cardCancel from "@/lib/node/card-cancel.cjs"
import { systemAction } from "@/lib/node/tg-app/system-door"
import elementAdminAsk from "@/lib/node/element-admin-ask.cjs"
import { fileAction, transcribeVoice } from "@/lib/node/person-ask-files"

// ПУЛЬТ УЗЛА В TELEGRAM (узел, шаг 771). Владелец, 2026-11-16: «раз уже я больше большую часть времени собираюсь проводить в Telegram»;
// 23:13 — «Хорошо продолжай работать до конца». Кнопка меню бота главного агента (771-3) открывает GET — страницу; страница зовёт POST
// с подписанными Telegram данными запуска (`initData`) при КАЖДОМ вызове: сессии нет, вход — сама подпись бота (771-1).
// 🔒 Дверь публичная (её открывает телефон по HTTPS-адресу узла), поэтому замок один и обязательный: подпись токеном бота главного
// агента, человек — из его разрешённых чатов (архитектор), данные не старше суток. Пароль сервера здесь не вводится никогда.
export const dynamic = "force-dynamic"

const ROOT = process.cwd()
const DAY_S = 24 * 3600
const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" }
const langOf = (req: NextRequest): "en" | "ru" => (req.nextUrl.searchParams.get("lang") === "ru" ? "ru" : "en")
const no = (reason: string, status: number) => NextResponse.json({ ok: false, reason }, { status, headers: HEADERS })

export async function GET(req: NextRequest) {
  // 839: the bot guide a person forwards — a text file behind a signed link that lives an hour (lib/node/tg-app/bot-door.ts)
  if (req.nextUrl.searchParams.has("guide")) {
    const bot = asksTg.bot(ROOT, "build")
    if (!bot) return no("no-bot", 409)
    const g = guideFile(ROOT, req.nextUrl.searchParams, bot.token)
    if (!g.ok) return new NextResponse(null, { status: g.status, headers: HEADERS })
    return new NextResponse(g.text, { headers: { ...HEADERS, "Content-Type": "text/plain; charset=utf-8", "Content-Disposition": `attachment; filename="${g.file}"` } })
  }
  // 894-2: a free element's print sheet (its QR) — an SVG behind a signed link that lives an hour (lib/node/tg-app/invite-door.ts)
  if (req.nextUrl.searchParams.has("invitePrint")) {
    const bot = asksTg.bot(ROOT, "build")
    if (!bot) return no("no-bot", 409)
    const p = invitePrint(ROOT, req.nextUrl.searchParams, bot.token)
    if (!p.ok) return new NextResponse(null, { status: p.status, headers: HEADERS })
    return new NextResponse(p.svg, { headers: { ...HEADERS, "Content-Type": "image/svg+xml; charset=utf-8", "Content-Disposition": `attachment; filename="${p.file}"` } })
  }
  // 853: `?el=<id>` — a native element's Mini App, opened by ITS bot's menu button (lib/node/tg-app/element-door.ts)
  const el = req.nextUrl.searchParams.get("el")
  if (el !== null) {
    const html = elementIdOk(el) ? elementHtml(el, langOf(req), req.nextUrl.searchParams.get("view")) : null
    if (!html) return new NextResponse(null, { status: 404, headers: HEADERS })
    return new NextResponse(html, { headers: { ...HEADERS, "Content-Type": "text/html; charset=utf-8" } })
  }
  return new NextResponse(page.html(langOf(req)), { headers: { ...HEADERS, "Content-Type": "text/html; charset=utf-8" } })
}

export async function POST(req: NextRequest) {
  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) return no("json-only", 415)
  const body = (await req.json().catch(() => null)) as { initData?: unknown; action?: unknown; id?: unknown; secret?: unknown; admin?: unknown; skip?: unknown; power?: unknown; reason?: unknown; model?: unknown; effort?: unknown; ultracode?: unknown; confirmed?: unknown; text?: unknown; reply?: unknown } | null
  // 853: a native element's Mini App — the lock is that element's own bot, never the main one
  const el = req.nextUrl.searchParams.get("el")
  if (el !== null) {
    if (!elementIdOk(el)) return no("bad-element", 400)
    const out = await elementAction(ROOT, el, langOf(req), body)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }
  const bot = asksTg.bot(ROOT, "build")
  if (!bot) return no("no-bot", 409)
  const signed = webapp.check(typeof body?.initData === "string" ? body.initData : "", bot.token, { allow: bot.chats, maxAgeS: DAY_S })
  if (!signed.ok) {
    console.log(`[node/tg-app] refused — ${signed.reason}`)
    return no(signed.reason ?? "refused", 401)
  }
  const lang = langOf(req)
  const action = typeof body?.action === "string" ? body.action : ""
  if (action === "state") {
    // 902-6: the Pult opened — the network is there; a button or a build's result that Telegram did not take goes now (no wait for it)
    void buildNotice.heal(ROOT).catch(() => null)
    // 894-1: a bot made by the factory while someone waits is connected first — read only when a link waits (no Telegram call else)
    await drainFactory(ROOT).catch((e: unknown) => console.log(`[node/bot-factory] read failed — ${String((e as Error)?.message ?? e).slice(0, 160)}`))
    // 942-2: every bot of the node as Telegram knows it — a dead one is retired, its card (a custom element) or a notice tells the architect
    // once; 945-5: the sweep asks about the factory FIRST and makes its cards one chain before any is sent (the factory, then the bots)
    await sweepBots(ROOT).catch(() => null)
    // 942 (Roma 166, 168): the factory as Telegram knows it (a short-kept answer) — a dead one leaves the books and its card names it
    await factoryAsk.check(ROOT).catch(() => null)
    // 894-6, 899-3: the four actions to start (the factory once the node's bot is connected) — their cards wait in the Pult (once; nothing when it is there)
    await startCards.ensureStartCards(ROOT).catch(() => null)
    // 893-10: a bot card whose bot is ready (a token and an admitted chat) closes by itself — the window sees it vanish
    for (const a of (asks.open(ROOT) as (Ask & { check?: string })[]).filter((x) => typeof x.check === "string" && x.check.startsWith("bot:"))) {
      if (asksTg.bot(ROOT, String(a.check).slice(4))) await closeAsk(a.id, { via: "telegram" }).catch(() => null)
    }
    // 894-1: the factory card closes once the node holds a factory
    if ((botFactory.state(ROOT) as { ready: boolean }).ready) {
      for (const a of (asks.open(ROOT) as (Ask & { check?: string })[]).filter((x) => x.check === "factory")) await closeAsk(a.id, { via: "telegram" }).catch(() => null)
    }
    return NextResponse.json({ ok: true, state: await tgState(lang) }, { headers: HEADERS })
  }

  const id = typeof body?.id === "string" ? body.id : ""
  // 893-4 (Roma 2872, 2874): «Выполнить» — the node runs exactly the main agent's card script on this signed press; the launch must be
  // fresh (an hour), not the day the rest of the Pult accepts. The bounds live in `person-run.cjs`.
  // 893-5: «Понятно» on a notice of the second carousel
  if (action === "seen") {
    const n = noticesStore.seen(ROOT, id) as { group?: unknown[] } | null
    // 947-2 (Roma 452): «Понятно» on a repeating signal takes all its messages out of the chat
    if (n?.group?.length) await (noticeRetract as { retract: (r: string, items: unknown[]) => Promise<unknown> }).retract(ROOT, n.group).catch(() => null)
    return n ? NextResponse.json({ ok: true }, { headers: HEADERS }) : no("gone", 410)
  }
  // 1002 (Roma 3855): what the elements wrote — the words themselves, asked by the open list alone; «Прочитано всё»
  if (action === "words") return NextResponse.json(wordsAction(lang), { headers: HEADERS })
  // 1038-7 (Roma 6171): what was asked of a native, by whom, for how much — asked when its card is open
  if (action === "requests") {
    const out = await requestsAction(lang, body as { id?: unknown; who?: unknown; span?: unknown; tz?: unknown } | null)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }
  if (action === "wordsSeen") {
    const out = wordsSeenAction((body as { upto?: unknown } | null)?.upto)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }
  // 967-1 (Roma 1064): «Отложить» on a reminder — it comes back at the chosen minute under its element's name
  if (action === "snooze") {
    const out = snoozeAction(id, (body as { minutes?: unknown } | null)?.minutes, lang)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }
  // 967-2 (Roma 1075, 1080): the talk behind a reminder, 10 lines at a time
  if (action === "talk") {
    const b = body as { before?: unknown; after?: unknown } | null
    const out = await talkAction(id, b?.before, b?.after)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }
  // 968-A5: a picture of that talk, from the element's chat store through the core
  if (action === "talkFile") {
    const b = body as { c?: unknown; i?: unknown } | null
    const out = await talkFileAction(id, b?.c, b?.i)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }
  // 940-2 (Roma 119/121): «Отменить» on a card — gone at once; the main agent is woken, an element hears it in its sleeping bot's queue
  if (action === "cancel") {
    const wake = (globalThis as { __web4AgentWake?: (s: string, o: Record<string, unknown>) => Promise<{ ok: boolean }> }).__web4AgentWake ?? null
    const r = (await cardCancel.cancel(ROOT, id, { head: (k: string, w: string) => nodeLine.head(k, w), wake })) as { ok: boolean; reason?: string; who?: string; told?: string }
    console.log(`[node/tg-app] card ${id} cancelled → ${r.ok ? `${r.who}: ${r.told}` : r.reason}`)
    return r.ok ? NextResponse.json({ ok: true }, { headers: HEADERS }) : no(r.reason ?? "refused", r.reason === "gone" ? 410 : 409)
  }
  // 939-1: an element behind its pin — «Обновить» (merge + deploy), «Поручить агенту» on a conflict (lib/node/tg-app/lag-door.ts)
  if (action === "lag") {
    const out = await lagAction(id, (body as { do?: unknown } | null)?.do)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : NextResponse.json(out, { status: out.status, headers: HEADERS })
  }
  // 939-2: a report to Fractera's developer — read, «Отправить», «Не отправлять» in the Pult (lib/node/tg-app/report-door.ts)
  if (action === "report") {
    const out = await reportAction(id, (body as { do?: unknown } | null)?.do, lang)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : NextResponse.json(out, { status: out.status, headers: HEADERS })
  }
  // 1012-1: «Работа в браузере» — the page of «Браузер» with this press as the owner's entry; a fresh launch, as «Выполнить» asks
  if (action === "browser") {
    const fresh = webapp.check(typeof body?.initData === "string" ? body.initData : "", bot.token, { allow: bot.chats, maxAgeS: 3600 })
    if (!fresh.ok) return no(fresh.reason ?? "stale", 401)
    const url = ownerPress.browserPage(ROOT, lang) as string | null
    console.log(`[node/tg-app] the browser's page by ${fresh.user} → ${url ? "signed" : "no page"}`)
    return url ? NextResponse.json({ ok: true, url }, { headers: HEADERS }) : no("no-page", 409)
  }
  if (action === "run" || action === "runStatus") {
    const ask = (asks.open(ROOT) as (Ask & { run?: unknown })[]).find((a) => a.id === id) ?? null
    if (action === "runStatus") return NextResponse.json({ ok: true, run: personRun.status(ROOT, id), open: !!ask }, { headers: HEADERS })
    const fresh = webapp.check(typeof body?.initData === "string" ? body.initData : "", bot.token, { allow: bot.chats, maxAgeS: 3600 })
    if (!fresh.ok) return no(fresh.reason ?? "stale", 401)
    // the script's end is the node's word: five seconds later, so an open window claims the card itself first
    const startedAt = new Date().toISOString()
    const r = personRun.start(ROOT, ask, undefined, (s: { rc: number | null }) => { setTimeout(() => void runEnded(id, startedAt, s.rc).catch((e: unknown) => console.error(`[node/tg-app] run ${id}: ${e}`)), 5000) }) as { ok: boolean; reason?: string }
    console.log(`[node/tg-app] run ${id} by ${fresh.user} → ${r.ok ? "started" : r.reason}`)
    return r.ok ? NextResponse.json({ ok: true }, { headers: HEADERS }) : no(r.reason ?? "refused", 409)
  }
  // 901-5 (Roma 3111): an answer card's voice and files — the text of a recording (the node's one transcription), a file attached or taken back
  if (action === "transcribe") {
    const out = await transcribeVoice(body as { audio?: unknown; type?: unknown } | null, lang)
    // 901-7: a key refusal carries the id of the OpenAI key card — the window opens it with one press
    if (!out.ok && out.card) return NextResponse.json({ ok: false, reason: out.reason, card: out.card }, { status: out.status, headers: HEADERS })
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }
  if (action === "attach" || action === "unattach") {
    const out = fileAction(id, action === "attach" ? { attach: (body as { file?: unknown } | null)?.file } : { unattach: (body as { name?: unknown } | null)?.name })
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }
  // 944-7 (Roma 296): the answer to a question of Claude Code standing in an agent's terminal — pressed there, checked on its screen
  if (action === "answer-option") {
    const r = (await terminalQuestion.answer(ROOT, id, Number((body as { option?: unknown } | null)?.option))) as { ok: boolean; reason?: string }
    console.log(`[node/tg-app] terminal question ${id} → ${r.ok ? "pressed" : r.reason}`)
    return NextResponse.json(r, { status: r.ok ? 200 : 409, headers: HEADERS })
  }
  if (action === "done" || action === "secret") {
    const ask = (asks.open(ROOT) as Ask[]).find((a) => a.id === id) ?? null
    if (!ask) return no("gone", 410)
    if (action === "done") {
      if (ask.secret) return no("secret-needs-a-value", 400)
      // 901-2: an answer card — the text typed in the Pult's window is kept first; empty is refused
      // 918-8 (Roma 4102): every card is the standard form — a plain card's comment is kept when given, an answer card requires one
      const kept = asks.reply(ROOT, id, body?.reply)
      if ((ask as Ask & { answer?: boolean }).answer === true && !kept) return no("answer-empty", 400)
      const closed = await closeAsk(id, { via: "telegram" })
      if (closed && "notYet" in closed) return no(String(closed.notYet), 409)
      // 893-3: a claimed card stays «Проверяю…» until the asker's verdict
      return NextResponse.json({ ok: true, ...(closed && "claimed" in closed ? { claimed: true } : {}) }, { headers: HEADERS })
    }
    if (!ask.secret?.kind || !asks.TELEGRAM_FORM.has(ask.secret.kind)) return no("computer-only", 400)
    // 778-3: a newborn element's admin — `admin: { email, password? }` or `skip: true` (the Pult is the architect's own: his bot's signature)
    const admin = ask.secret?.kind === "element-admin"
    const r = await saveSecret(ask, admin ? body?.admin : body?.secret, { skip: admin && body?.skip === true, defer: admin && (body as { defer?: unknown } | null)?.defer === true })
    if (!r.ok) return no(r.reason, r.status)
    await closeAsk(id, { saved: r.saved, via: "telegram" })
    return NextResponse.json({ ok: true, tail: r.saved.tail, ...(r.saved.admin ? { admin: r.saved.admin } : {}) }, { headers: HEADERS })
  }

  // 932-4 (Roma 4600, 4616): «Система» — «Проверить ресурсы», an element's data card, a download link (lib/node/tg-app/system-door.ts)
  if (action === "system") {
    const b = body as { do?: unknown; id?: unknown } | null
    const out = await systemAction(b?.do, b?.id, lang)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }
  // 932-3 (Roma 4600): the update tile of «Ждёт вас» — «Обновить» or «Скрыть» (lib/node/tg-app/update-door.ts)
  if (action === "update") {
    const out = await updateAction((body as { do?: unknown } | null)?.do, lang)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }
  // 932-2 (Roma 4600): «Сбросить контекст» — soft (the agent's letter first) or hard (lib/node/tg-app/reset-door.ts)
  if (action === "reset") {
    const out = await resetAction((body as { mode?: unknown } | null)?.mode)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }

  // 779-2 (the owner, 2026-11-17, Telegram 462): the main agent's model and effort from the Pult's card. Opus takes the chosen effort,
  // Sonnet and Haiku run on medium (as the bot gives them, 666); Ultracode only with the person's «Включить» in its warning
  // (`confirmed: true`) — the Telegram confirmation CLAUDE.md §6 asks before subagents; always Opus · max. The bridge switches when the
  // current turn ends and the same conversation goes on; nobody is woken by a line — the person writes next.
  if (action === "model") {
    const picked = choice.modelChoice(body)
    if (!picked.ok) return no(picked.reason, 400)
    const { model, effort, ultracode } = picked
    const command = (globalThis as { __web4AgentSession?: (service: string, opts: Record<string, unknown>) => Record<string, unknown> & { ok: boolean } }).__web4AgentSession
    if (typeof command !== "function") return no("no-agent-kit", 503)
    const out = command("build", { action: "model", model, effort, ...(ultracode ? { ultracode: true } : {}) })
    console.log(`[node/tg-app] model ${model} · ${effort}${ultracode ? " · ultracode (confirmed)" : ""} from Telegram → ${out.ok ? `scheduled${out.joined ? ", joined" : ""}` : out.reason}`)
    if (!out.ok) return no(String(out.reason ?? "refused"), out.reason === "no-session" ? 409 : 400)
    return NextResponse.json({ ok: true, model, effort, ultracode }, { headers: HEADERS })
  }

  // 780 (the owner, 2026-11-17, Telegram 538 → «Да» 540 to variant A): «+ Новый элемент» — the person's words about a new element go to
  // the main agent as their request (the node's head `pult-request`); the agent shapes it and answers in Telegram, the Pult creates nothing.
  if (action === "newElement") {
    const words = typeof body?.text === "string" ? body.text.replace(/\s+/g, " ").trim() : ""
    if (words.length < 3 || words.length > 1000) return no("text-3-1000", 400)
    const wake = (globalThis as { __web4AgentWake?: (service: string, opts: Record<string, unknown>) => Promise<Record<string, unknown> & { ok: boolean }> }).__web4AgentWake
    if (typeof wake !== "function") return no("no-agent-kit", 503)
    const line = `${nodeLine.head("pult-request", "build")}The person wrote in the Pult's «+ Новый элемент»: «${words}». It is their request for a new element: follow the order of a request (skills_find, shape-the-need, npm run find), answer them in Telegram with the variants and your pick; create nothing before their yes.`
    const out = await wake("build", { text: line, confirmed: true })
    console.log(`[node/tg-app] new element asked from Telegram (${words.length} chars) → ${out.ok ? (out.already ? "into the running session" : "the main agent started") : out.reason}`)
    if (!out.ok) return no(String(out.reason ?? "refused"), out.reason === "memory" ? 503 : 400)
    return NextResponse.json({ ok: true }, { headers: HEADERS })
  }

  // 781-4 (the owner, 2026-11-18: «в пульте телеграмма … сейчас бот спит. Разбудить бота нужно это сделать?»): the main agent's card —
  // «Разбудить» (asleep, or closed after the channel failed twice) and «Переподключить сейчас» (a live session whose Telegram does not hear).
  // The bridge's `channelAction` through the same global as the panel's red band; the Pult's lock — the bot token's signature above.
  // 781-5: «Включить автозапуск» from the Pult — the core writes the node's LaunchAgent (no sudo); the request it answers is closed after.
  if (action === "autostart") {
    const out = autostartLib.enable(ROOT)
    console.log(`[node/tg-app] autostart from Telegram → ${out.ok ? `on (${out.file})` : out.reason}`)
    return NextResponse.json(out, { status: out.ok ? 200 : 409, headers: HEADERS })
  }
  if (action === "channel") {
    const want = (body as { do?: unknown } | null)?.do
    const what = want === "wake" || want === "reconnect" ? want : null
    if (!what) return no("do-wake-or-reconnect", 400)
    const run = (globalThis as { __web4AgentChannel?: (service: string, action: string) => Promise<{ ok: boolean; did?: string; reason?: string }> }).__web4AgentChannel
    if (typeof run !== "function") return no("no-agent-kit", 503)
    const out = await run("build", what)
    console.log(`[node/tg-app] channel ${what} from Telegram → ${out.ok ? out.did : out.reason}`)
    return NextResponse.json(out, { status: out.ok ? 200 : 500, headers: HEADERS })
  }
  // 839 (the owner, 2026-11-22, Telegram 901): an element without a bot gets one from the Pult — state, token, activation, the guide
  // 894-2: a free element's invitation window — its link and QR, a new link, the print sheet
  // 904-5 (Roma 3304), 907-1: «Взять себе» on a free element — it is the architect's now; its bot card comes (no admin card — it is his)
  if (action === "take") {
    const t = await (elementAdminAsk as { takeElement: (root: string, id: string, o?: { name?: string | null }) => Promise<{ ok: boolean; reason?: string }> }).takeElement(ROOT, id)
    return t.ok ? NextResponse.json(t, { headers: HEADERS }) : no(t.reason ?? "not-free", 409)
  }
  if (action === "invite") {
    const ib = body as { do?: unknown; lang?: unknown; nodeSub?: unknown } | null
    const out = ib?.do === "set" ? setInvite(ROOT, id, ib.lang, ib.nodeSub) : inviteAction(ROOT, id, ib?.do, lang, bot.token)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }
  // 894-1: the factory card's window (state, the token, BotFather's steps) and the bot card's «Сделать фабрику»
  if (action === "factory") {
    const b = body as { do?: unknown; token?: unknown } | null
    const out = await factoryAction(ROOT, b?.do, b?.token, lang)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }
  // 898-4: «Подписка неактивна» → the sign-in to Claude from the phone (start · code · cancel · state); the main agent's card signs in the
  // node's own account (`build`), an element's — its own when it has one (`claude-login-door.ts`)
  if (action === "claude-login") {
    const b = body as { id?: unknown; do?: unknown; code?: unknown } | null
    const who = typeof b?.id === "string" ? b.id : "build"
    const out = await claudeLoginAction(ROOT, who, b?.do, b?.code)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : no(out.reason, out.status)
  }
  // 903-2 (Roma 3265): an element deleted inside Telegram by its typed name — never a trip to the site in the phone
  if (action === "delete") {
    const b = body as { do?: unknown; confirm?: unknown; sheet?: unknown; sure?: unknown } | null
    const out = await deleteAction(ROOT, id, b?.do, b)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : NextResponse.json(out, { status: out.status, headers: HEADERS })
  }
  // 1008-1 (Roma 1444): an element's new version put live inside Telegram by the person's press; the press itself — a launch of an hour
  if (action === "deploy") {
    const b = body as { do?: unknown; print?: unknown; reply?: unknown; to?: unknown } | null
    if (b?.do === "go" || b?.do === "back") {
      const fresh = webapp.check(typeof body?.initData === "string" ? body.initData : "", bot.token, { allow: bot.chats, maxAgeS: 3600 })
      if (!fresh.ok) {
        console.log(`[node/tg-app] deploy card ${id} refused — ${fresh.reason}`)
        return no(fresh.reason ?? "stale", 401)
      }
    }
    const out = await deployAction(ROOT, id, b?.do, b, `telegram:${signed.user}`, lang)
    return out.ok ? NextResponse.json(out, { headers: HEADERS }) : NextResponse.json(out, { status: out.status, headers: HEADERS })
  }
  if (action === "bot") {
    const b = body as { do?: unknown; token?: unknown } | null
    const out = await botAction(ROOT, id, b?.do, b?.token, lang, bot.token)
    if (!out.ok) return no(out.reason, out.status)
    return NextResponse.json(out, { headers: HEADERS })
  }
  if (action === "power") {
    const s = powerState(id, lang)
    if (!s) return no("unknown-element", 404)
    if (s.required) return no("required", 400)
    const want = body?.power === "off" ? "off" : body?.power === "on" ? "on" : null
    if (!want) return no("power-on-or-off", 400)
    const reason = typeof body?.reason === "string" ? body.reason.trim().slice(0, 200) : ""
    if (want === "off" && !reason) return no("reason-1-200", 400)
    const { done, line } = await runElementPower(id, want, reason)
    console.log(`[node/tg-app] power ${id} ${want} from Telegram: ${line ?? "no line"}`)
    revalidatePath("/[lang]", "layout")
    return NextResponse.json({ ok: done, ...(done ? {} : { reason: line ?? "power-failed" }) }, { status: done ? 200 : 500, headers: HEADERS })
  }
  return no("unknown-action", 400)
}
