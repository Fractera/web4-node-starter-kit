// A TURN CLAUDE REFUSED IS SAID IN TELEGRAM (node step 863). Roma, 2026-11-27: «почему я тебе уже через Telegram отправил три сообщения
// но пока я не разбудил тебя через терминал компьютера ты не проснулся»; 2026-11-29 (2026): «элемент работал на подписке у которой не
// сработало автоматическая продление … в терминале я вижу уведомления и свое сообщение но бот не получает никакого уведомления».
// ✗ Measured on fractera.ai 2026-11-29 (its report): seven messages in a row ended with `oauth_org_not_allowed` 2–3 s after they arrived,
// and the chat stayed silent: the pulse acted on `rate_limit` alone.
//
// Started by the pulse (`pulse.cjs`), detached, for EVERY agent of the node — the main one, the native and the custom elements (on a walled
// server the pulse runs on the core's side of the relay). The templates carry nothing of it. No model.
//   node stop-line.cjs <node root> <element> stop|works '<{ error, last, login } of the pulse>'
// 🔒 ONE line per outage, then one «works again» after the first turn that ended well. The record of an outage is
//   `data/node/stops/<whose bot>-<whose login>.json`, created with `wx`: two hooks at once cannot both write. The node's login stops many
//   agents at once: those without a bot of their own share one line in the main bot. A line that reached nobody leaves no record.
// 🔒 ONLY OUR OWN WORDS go out: `last` comes from a session and is never quoted; only the known payment words and a clean reset time are read.
// 🔒 No API key is offered (the node's law, whatever Claude's text advises). The cause of a refused account is Claude's «usually», never
//   our claim.
// 944-2 (Roma 2026-12-10, Telegram 204, 206, the mocks M1–M10 «в целом правильно», 223): the line says WHY (the 5-hour or the weekly
//   limit, a refused or a missing account — `claude-stop.cjs`), WHEN (the reset on the person's wall) and WHERE it is fixed, with one
//   button: an element on the node's subscription → «Открыть главного агента» (one place for the node's account: «все элементы оживут
//   вместе»); an invited person there — «архитектор уже знает», no button; an element on its own account → «Открыть приложение» (switch
//   the account or see the plans there — Roma 206: «мы не можем отказать пользователю вправе переключиться на другой аккаунт», with the
//   app's one-line warning about endless switching); the main bot → «Открыть Пульт».
'use strict'

const fs = require('node:fs')
const path = require('node:path')

const ACCOUNT = new Set(['oauth_org_not_allowed', 'billing_error', 'account_on_hold', 'authentication_failed'])
// 898-5: the session's own start screen said «Not logged in» (the bridge, `screen.loginOnScreen`) — our code, never Claude's error kind
const NONE = new Set(['not_logged_in'])
const BILLING = 'https://claude.ai/settings/billing'
const STALE_MS = 24 * 3600_000
// Roma 2026-12-11 (Telegram 393): «мои сообщения … должны возвращать … фиксированные сообщения об отсутствии токенов … тут опять я пишу
// просто в никуда». Every message the person writes to a stopped agent in ITS OWN bot is answered by the node with the same line — never
// for a neighbour sharing the main bot, never twice within REPEAT_MS. Queued messages reach Claude as ONE turn, so a burst is one answer by itself; ✗ 2026-12-11 02:28 (Roma's test):
// 20 s swallowed his «Привет» written 7 s after the answer — the gap only keeps two hooks of one turn from both sending.
const REPEAT_MS = Number(process.env.STOP_LINE_REPEAT_MS) || 3_000
// «resets 3:10pm (Atlantic/Canary)», «resets Dec 4, 11am (Europe/Madrid)»: a date, a time and a zone, no other word gets through.
const RESET = /\bresets?\s+(?:at\s+)?((?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2},? (?:at )?)?\d{1,2}(?::\d{2}(?:am|pm)?|am|pm)(?: \([A-Za-z_]{1,20}\/[A-Za-z_]{1,30}\))?)/
const ID = /^[a-z][a-z0-9-]{0,39}$/

/** The kind of a stop the person has to know about, or null: a server error or a long answer is not the person's — the node continues
 *  the same conversation itself (`turn-cut.cjs`, 960: a cut turn does NOT pass by itself, the prompt waits). */
const kindOf = (error) => (error === 'rate_limit' ? 'limit' : ACCOUNT.has(error) ? 'account' : NONE.has(error) ? 'none' : null)

// 944-2: the line by the stop's kind, its login and who reads it
const LINE = {
  ru: {
    limit: (who, sub) => `⏸ ${who} сейчас не ответит: исчерпан лимит ${sub}.`,
    five: (who, sub) => `⏸ ${who} сейчас не ответит: исчерпан лимит 5 часов ${sub}.`,
    week: (who, sub) => `⏸ ${who} сейчас не ответит: исчерпан недельный лимит ${sub}.`,
    inactive: (who, sub) => `🟡 ${who} не ответит: Claude не принимает ${sub} — истёк вход, не прошла оплата или вход отозван.`,
    none: (who) => `🟡 ${who} ещё не подключён ни к одному аккаунту Claude и не может работать.`,
    limitSub: { node: 'подписки Claude', own: 'вашей подписки Claude' },
    refusedSub: { node: 'подписку узла', own: 'вашу подписку' },
    mainLimit: (five, n) => `⏸ Подписка узла исчерпала ${five ? 'лимит 5 часов' : 'недельный лимит'}: ${n ? `главный агент и ${n} ${plural(n, 'элемент', 'элемента', 'элементов')} на ней стоят` : 'главный агент стоит'}.`,
    mainRefused: (n) => `🟡 Claude не принимает подписку узла: ${n ? `главный агент и ${n} ${plural(n, 'элемент', 'элемента', 'элементов')} на ней стоят` : 'главный агент стоит'}.`,
    mainNone: '🟡 Главный агент не вошёл в аккаунт Claude и не может работать.',
    reset: (t) => `Сброс ${t}.`,
    claudeReset: (t) => `Claude пишет, когда лимит обновится: ${t}.`,
    wayMainLimit: 'Сменить аккаунт или посмотреть тарифы — в Пульте.',
    wayMainRefused: 'Войти заново или другим своим аккаунтом — в Пульте.',
    wayNodeLimit: 'Подписка общая с главным агентом узла — обновите её там, и все элементы оживут вместе.',
    wayNodeRefused: 'Почините её у главного агента — все элементы оживут вместе.',
    wayInvitedLimit: 'Архитектор уже знает. Напишите снова после сброса — это сообщение узла, агент его не видел.',
    wayInvitedRefused: 'Архитектор уже знает. Напишите снова, когда подписка оживёт — это сообщение узла, агент его не видел.',
    wayOwnLimit: 'В приложении — сменить аккаунт или посмотреть тарифы.',
    wayOwnRefused: 'Войдите тем же или другим своим аккаунтом прямо в приложении.',
    wayOwnNone: 'Войдите прямо с телефона — это одна форма в приложении.',
    toMain: 'Открыть главного агента', toApp: 'Открыть приложение', toPult: 'Открыть Пульт',
  },
  en: {
    limit: (who, sub) => `⏸ ${who} cannot answer now: the limit of ${sub} is used up.`,
    five: (who, sub) => `⏸ ${who} cannot answer now: the 5-hour limit of ${sub} is used up.`,
    week: (who, sub) => `⏸ ${who} cannot answer now: the weekly limit of ${sub} is used up.`,
    inactive: (who, sub) => `🟡 ${who} cannot answer: Claude does not accept ${sub} — the sign-in expired, a payment failed or the sign-in was revoked.`,
    none: (who) => `🟡 ${who} is not signed in to any Claude account yet and cannot work.`,
    limitSub: { node: 'the Claude subscription', own: 'your Claude subscription' },
    refusedSub: { node: 'the node\'s subscription', own: 'your subscription' },
    mainLimit: (five, n) => `⏸ The node's subscription used up its ${five ? '5-hour' : 'weekly'} limit: ${n ? `the main agent and ${n} element${n === 1 ? '' : 's'} on it stand` : 'the main agent stands'}.`,
    mainRefused: (n) => `🟡 Claude does not accept the node's subscription: ${n ? `the main agent and ${n} element${n === 1 ? '' : 's'} on it stand` : 'the main agent stands'}.`,
    mainNone: '🟡 The main agent is not signed in to a Claude account and cannot work.',
    reset: (t) => `It resets ${t}.`,
    claudeReset: (t) => `Claude says when the limit resets: ${t}.`,
    wayMainLimit: 'Switch the account or see the plans — in the Pult.',
    wayMainRefused: 'Sign in again or with another account of your own — in the Pult.',
    wayNodeLimit: 'The subscription is shared with the node\'s main agent — renew it there, and every element comes back together.',
    wayNodeRefused: 'Fix it at the main agent — every element comes back together.',
    wayInvitedLimit: 'The architect already knows. Write again after the reset — this is a message of the node, the agent has not seen it.',
    wayInvitedRefused: 'The architect already knows. Write again once the subscription is back — this is a message of the node, the agent has not seen it.',
    wayOwnLimit: 'In the app — switch the account or see the plans.',
    wayOwnRefused: 'Sign in with the same or another account of your own right in the app.',
    wayOwnNone: 'Sign in right from the phone — one form in the app.',
    toMain: 'Open the main agent', toApp: 'Open the app', toPult: 'Open the Pult',
  },
}
const plural = (n, one, few, many) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many }

const WEEKDAY_RU = ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу']
/** The reset on the person's wall: «сегодня в 14:30», «завтра в 09:00», «в пятницу, 12 декабря, в 09:00». */
function resetWords(iso, tz, lang, now = Date.now()) {
  const at = Date.parse(iso)
  if (!Number.isFinite(at)) return null
  const zone = tz || 'UTC'
  const parts = (ms) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short' }).formatToParts(ms).map((p) => [p.type, p.value]))
  const a = parts(at)
  const day = (p) => `${p.year}-${p.month}-${p.day}`
  const hm = `${a.hour}:${a.minute}`
  if (day(a) === day(parts(now))) return lang === 'ru' ? `сегодня в ${hm}` : `today at ${hm}`
  if (day(a) === day(parts(now + 86_400_000))) return lang === 'ru' ? `завтра в ${hm}` : `tomorrow at ${hm}`
  if (lang === 'ru') {
    const wd = WEEKDAY_RU[new Date(Date.UTC(+a.year, +a.month - 1, +a.day)).getUTCDay()]
    const md = new Intl.DateTimeFormat('ru-RU', { timeZone: zone, day: 'numeric', month: 'long' }).format(at)
    return `${wd}, ${md}, в ${hm}`
  }
  const md = new Intl.DateTimeFormat('en-GB', { timeZone: zone, weekday: 'long', day: 'numeric', month: 'long' }).format(at)
  return `on ${md}, at ${hm}`
}

/**
 * 944-2: the line and its button for one chat. `stop` — `claude-stop.cjs` (or the pulse's kind when the state is not noted yet);
 * `main` — the main bot speaks; `invited` — the reader is not the architect; `buttons` — { main: t.me link, app: web_app url, pult: url }.
 */
function lineFor({ lang, name, last = '', stop, main, invited, buttons, tz, now = Date.now() }) {
  const w = LINE[lang] ?? LINE.en
  const W0 = WORDS[lang] ?? WORDS.en
  const who = name ? W0.agent(name) : W0.main
  const limit = stop.kind === 'five' || stop.kind === 'week' || stop.kind === 'limit'
  const n = Math.max(0, (stop.together?.length ?? 1) - 1)
  const head = main && stop.login === 'node'
    ? (limit ? (stop.kind === 'limit' ? w.limit(W0.main, w.limitSub.node) : w.mainLimit(stop.kind === 'five', n)) : stop.kind === 'none' ? w.mainNone : w.mainRefused(n))
    : limit ? w[stop.kind](who, w.limitSub[stop.login]) : stop.kind === 'none' ? w.none(who) : w.inactive(who, w.refusedSub[stop.login])
  const words = limit && stop.until ? resetWords(stop.until, tz, lang, now) : null
  const claude = limit && !words ? RESET.exec(last)?.[1] : null
  const due = stop.kind === 'inactive' && /past due|payment/i.test(last) ? W0.due : null
  const way = main ? (limit ? w.wayMainLimit : w.wayMainRefused)
    : stop.login === 'node' ? (invited ? (limit ? w.wayInvitedLimit : w.wayInvitedRefused) : (limit ? w.wayNodeLimit : w.wayNodeRefused))
      : limit ? w.wayOwnLimit : stop.kind === 'none' ? w.wayOwnNone : w.wayOwnRefused
  const text = [head, words ? w.reset(words) : claude ? w.claudeReset(claude) : null, due, way].filter(Boolean).join('\n')
  let button = null
  if (main && buttons.pult) button = { text: w.toPult, web_app: { url: buttons.pult } }
  else if (!main && stop.login === 'node' && !invited && buttons.main) button = { text: w.toMain, url: buttons.main }
  else if (!main && stop.login === 'own' && buttons.app) button = { text: w.toApp, web_app: { url: buttons.app } }
  return { text, markup: button ? { inline_keyboard: [[button]] } : null }
}

const WORDS = {
  ru: {
    main: 'Главный агент',
    agent: (n) => `Агент «${n}»`,
    account: (who) => `🟡 ${who} не может ответить: Claude не принимает подписку.`,
    due: 'Claude пишет, что обычно причина в просроченной оплате.',
    pay: (l) => `1. Проверьте оплату: ${l}`,
    signIn: (l) => `2. Если оплата в порядке, войдите заново на странице «Подписка Claude Code»: ${l}`,
    local: ' (откроется только на компьютере узла)',
    limit: (who) => `⏸ ${who} не может ответить: лимит подписки Claude исчерпан.`,
    reset: (t) => `Claude пишет, когда лимит обновится: ${t}.`,
    again: 'Потом напишите ещё раз. Это сообщение узла, агент его не видел.',
    works: (who) => `🟢 ${who} снова отвечает.`,
    none: (who) => `🟡 ${who} не может начать работу: Claude Code не вошёл в аккаунт.`,
    button: 'Войти в Claude',
    phone: '2. Если оплата в порядке — войдите заново кнопкой ниже: форма откроется прямо в Telegram, ссылку скопируете там, ключ вставите туда же.',
    phoneNone: 'Войдите кнопкой ниже: форма откроется прямо в Telegram, ссылку скопируете там, ключ из браузера вставите туда же — и агент снова работает.',
  },
  en: {
    main: 'The main agent',
    agent: (n) => `The agent «${n}»`,
    account: (who) => `🟡 ${who} cannot answer: Claude does not accept the subscription.`,
    due: 'Claude says the usual cause is a payment that is past due.',
    pay: (l) => `1. Check the payment: ${l}`,
    signIn: (l) => `2. If the payment is fine, sign in again on the page «Claude Code subscription»: ${l}`,
    local: ' (opens on the node’s machine only)',
    limit: (who) => `⏸ ${who} cannot answer: the limit of the Claude subscription is used up.`,
    reset: (t) => `Claude says when the limit resets: ${t}.`,
    again: 'Then write again. This is a message of the node, the agent has not seen it.',
    works: (who) => `🟢 ${who} answers again.`,
    none: (who) => `🟡 ${who} cannot start: Claude Code is not signed in to an account.`,
    button: 'Sign in to Claude',
    phone: '2. If the payment is fine, sign in again with the button below: the form opens right in Telegram, copy the link there, paste the key back there.',
    phoneNone: 'Sign in with the button below: the form opens right in Telegram, copy the link there, paste the key from the browser back there — and the agent works again.',
  },
}

/** The line about a stop. `signIn` — `{ url, local }` of the agent's page «Claude Code subscription»; `phone` — a sign-in button goes with it (898-5). */
function text(kind, { lang, name, last = '', signIn, phone = false }) {
  const w = WORDS[lang] ?? WORDS.en
  const who = name ? w.agent(name) : w.main
  if (kind === 'none') return [w.none(who), phone ? w.phoneNone : w.signIn(signIn.url).replace(/^2\. /, '') + (signIn.local ? w.local : ''), w.again].join('\n')
  if (kind === 'limit') {
    const reset = RESET.exec(last)?.[1]
    return [w.limit(who), reset ? w.reset(reset) : null, w.again].filter(Boolean).join('\n')
  }
  return [
    w.account(who),
    /past due|payment/i.test(last) ? w.due : null,
    w.pay(BILLING),
    phone ? w.phone : w.signIn(signIn.url) + (signIn.local ? w.local : ''),
    w.again,
  ].filter(Boolean).join('\n')
}

const dirOf = (root) => path.join(root, 'data', 'node', 'stops')
const fileOf = (root, service, login, element) => path.join(dirOf(root), `${service}-${login === 'own' ? element : 'node'}.json`)

/** Take the outage for this process: true — its line is ours to send. The same kind within a day — already said. */
function claim(file, rec) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const body = JSON.stringify(rec)
  for (let i = 0; i < 2; i++) {
    try { fs.writeFileSync(file, body, { flag: 'wx' }); return true } catch (e) { if (e?.code !== 'EEXIST') return false }
    let old = null
    try { old = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { /* another hook is writing it right now, or it is broken */ }
    const age = old ? Date.now() - Date.parse(old.at) : Date.now() - (fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? 0)
    if (age < STALE_MS && (!old || old.kind === rec.kind)) return false
    fs.rmSync(file, { force: true })
  }
  return false
}

/** 898-5: the web_app button into the sign-in screen — the Pult's window for the main bot (its signature), the core's sign-in page of
 *  the element for its own bot (that bot's signature, `/api/node/tg-app?el=<id>&view=claude`). Null without an HTTPS address. */
function signInButton(root, botService, element, lang, login = 'node') {
  // a custom element's own bot never signs in the node's account (its person may not be the architect) — the Pult's card does that
  if (botService !== 'build' && login !== 'own') {
    let native = false
    try { native = (require('../web4-items/element-app.cjs').readRegistry(root).services ?? []).some((e) => e && e.id === element && e.kind !== 'user') } catch { /* not native */ }
    if (!native) return null
  }
  let base = null
  try { base = require('../node/person-asks-telegram.cjs').httpsBase(root) } catch { /* no address */ }
  if (!base) return null
  const w = WORDS[lang] ?? WORDS.en
  const url = botService === 'build'
    ? `${base}/api/node/tg-app?lang=${lang}&open=claude:${element}`
    : `${base}/api/node/tg-app?el=${element}&view=claude&lang=${lang}`
  return { inline_keyboard: [[{ text: w.button, web_app: { url } }]] }
}

/** 944-2: where each line's button goes — the main agent's chat (t.me), the element's own app (web_app), the Pult (web_app). */
function buttonsFor(root, element, lang, stop, main) {
  const out = { main: null, app: null, pult: null }
  let base = null
  try { base = require('../node/person-asks-telegram.cjs').httpsBase(root) } catch { /* no address */ }
  if (main) {
    if (!base) return out
    const limit = stop.kind === 'five' || stop.kind === 'week' || stop.kind === 'limit'
    out.pult = limit && element === 'build' ? `${base}/api/node/tg-app?lang=${lang}` : `${base}/api/node/tg-app?lang=${lang}&open=claude:${element}`
    return out
  }
  if (stop.login === 'node') {
    try {
      const u = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', 'build', 'channel', 'telegram', 'bot.json'), 'utf8')).username
      if (typeof u === 'string' && /^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(u)) out.main = `https://t.me/${u}`
    } catch { /* the main bot has no name on record */ }
    return out
  }
  try { out.app = require('../node/tg-menu.cjs').elementTarget(root, element)?.url ?? null } catch { /* no app of its own */ }
  if (!out.app && base) out.app = `${base}/api/node/tg-app?el=${element}&view=claude&lang=${lang}`
  return out
}

async function sendAll(bot, body, fetchFn, markup = null) {
  let sent = 0
  for (const chat of bot.chats) {
    const r = await fetchFn(`https://api.telegram.org/bot${bot.token}/sendMessage`, { // 639: остаётся — the person has to act on it
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: body, link_preview_options: { is_disabled: true }, ...(markup ? { reply_markup: markup } : {}) }), signal: AbortSignal.timeout(10_000),
    }).catch(() => null)
    const j = r ? await r.json().catch(() => null) : null
    if (j?.ok) sent++
  }
  return sent
}

/** One event of the pulse → what was done: 'not-ours' · 'no-bot' · 'already' · 'sent' · 'not-sent' · 'nothing' · 'closed'. */
async function run(root, element, what, now, { fetchFn = fetch } = {}) {
  if (!ID.test(String(element)) || !['stop', 'works'].includes(what)) return 'not-ours'
  const kind = what === 'stop' ? kindOf(now?.error) : null
  if (what === 'stop' && !kind) return 'not-ours'
  const tg = require('../node/person-asks-telegram.cjs')
  const bot = tg.botFor(root, element)
  if (!bot) return 'no-bot'
  const file = fileOf(root, bot.service, now?.login, element)
  const lang = tg.langOf(root, bot.service)
  const name = element === 'build' ? null : require('../web4-items/name-file.cjs').displayName(element, { root })
  if (what === 'works') {
    let rec
    try { rec = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return 'nothing' }
    // Two turns may end at once: the one that removes the record says it.
    try { fs.unlinkSync(file) } catch { return 'nothing' }
    if (!rec.sent) return 'closed'
    const w = WORDS[lang] ?? WORDS.en
    return (await sendAll(bot, w.works(name ? w.agent(name) : w.main), fetchFn)) ? 'sent' : 'not-sent'
  }
  let rec = { kind, error: now.error, element, at: new Date().toISOString(), sent: false }
  if (!claim(file, rec)) {
    let old = null
    try { old = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return 'already' }
    const ownBot = (bot.service === 'build' ? 'build' : bot.service) === element && old?.element === element
    if (!old?.sent || !ownBot || old.kind !== kind || Date.now() - Date.parse(old.lastAt ?? old.at) < REPEAT_MS) return 'already'
    rec = old
  }
  // 944-2: why (claude-stop: the pulse noted the state just before), when, where — one line per chat with its one button
  let stop = null
  try { stop = require('./claude-stop.cjs').stopOf(root, element) } catch { /* the state is not readable — the pulse's kind */ }
  if (!stop) stop = { kind: kind === 'limit' ? 'limit' : kind === 'account' ? 'inactive' : 'none', until: null, login: now?.login === 'own' ? 'own' : 'node', together: [element] }
  const main = bot.service === 'build'
  const buttons = buttonsFor(root, element, lang, stop, main)
  let architect = new Set()
  try { architect = new Set((tg.bot(root, 'build')?.chats ?? []).map(String)) } catch { /* nobody known */ }
  let tz = null
  try { tz = require('../node/person-zone.cjs').get(root, bot.service)?.tz ?? null } catch { /* UTC */ }
  const o = tg.origin(root)
  let sent = 0
  for (const chat of bot.chats) {
    const l = lineFor({ lang, name, last: String(now.last ?? ''), stop, main, invited: !main && !architect.has(String(chat)), buttons, tz })
    // no button on this address (a temporary or local one) — the agent's own page, as before 944
    const body = l.markup || main || stop.login === 'node' ? l.text : `${l.text}\n${(WORDS[lang] ?? WORDS.en).signIn(`${o.base}/${lang}/${element}/subscription`).replace(/^2\. /, '')}${o.local ? (WORDS[lang] ?? WORDS.en).local : ''}`
    sent += await sendAll({ ...bot, chats: [chat] }, body, fetchFn, l.markup)
  }
  if (!sent) { fs.rmSync(file, { force: true }); return 'not-sent' }
  // A turn that ended well meanwhile has removed the record: it is not brought back.
  if (fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify({ ...rec, sent: true, lastAt: new Date().toISOString() }))
  return 'sent'
}

/** Is there an outage to close? The pulse asks this after every good turn, before it starts a process. */
function anyOpen(root) {
  try { return fs.readdirSync(dirOf(root)).some((f) => f.endsWith('.json')) } catch { return false }
}

module.exports = { REPEAT_MS, run, text, kindOf, anyOpen, signInButton, lineFor, resetWords, buttonsFor }

if (require.main === module) {
  const [root, element, what, json] = process.argv.slice(2)
  let now = {}
  try { now = JSON.parse(json || '{}') } catch { /* nothing to say */ }
  run(root, element, what, now).catch(() => null).finally(() => process.exit(0))
}
