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
// 🔒 No API key is offered (the node's law, whatever Claude's text advises), and at a limit no other account: that would be a way
//   around the provider's limits. The cause of a refused account is Claude's «usually», never our claim.
'use strict'

const fs = require('node:fs')
const path = require('node:path')

const ACCOUNT = new Set(['oauth_org_not_allowed', 'billing_error', 'account_on_hold', 'authentication_failed'])
// 898-5: the session's own start screen said «Not logged in» (the bridge, `screen.loginOnScreen`) — our code, never Claude's error kind
const NONE = new Set(['not_logged_in'])
const BILLING = 'https://claude.ai/settings/billing'
const STALE_MS = 24 * 3600_000
// «resets 3:10pm (Atlantic/Canary)», «resets Dec 4, 11am (Europe/Madrid)»: a date, a time and a zone, no other word gets through.
const RESET = /\bresets?\s+(?:at\s+)?((?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2},? (?:at )?)?\d{1,2}(?::\d{2}(?:am|pm)?|am|pm)(?: \([A-Za-z_]{1,20}\/[A-Za-z_]{1,30}\))?)/
const ID = /^[a-z][a-z0-9-]{0,39}$/

/** The kind of a stop the person has to know about, or null: a server error or a long answer passes by itself. */
const kindOf = (error) => (error === 'rate_limit' ? 'limit' : ACCOUNT.has(error) ? 'account' : NONE.has(error) ? 'none' : null)

const WORDS = {
  ru: {
    main: 'Главный агент',
    agent: (n) => `Агент «${n}»`,
    account: (who) => `🟡 ${who} не может ответить: Claude не принимает подписку.`,
    due: 'Claude пишет, что обычно причина в просроченной оплате.',
    pay: (l) => `1. Проверьте оплату: ${l}`,
    signIn: (l) => `2. Если оплата в порядке, войдите заново на странице «Подписка Claude Code»: ${l}`,
    local: ' (откроется только на этом компьютере)',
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
    local: ' (opens on this computer only)',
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
  const rec = { kind, error: now.error, element, at: new Date().toISOString(), sent: false }
  if (!claim(file, rec)) return 'already'
  const o = tg.origin(root)
  const markup = kind === 'limit' ? null : signInButton(root, bot.service, element, lang, now?.login)
  const body = text(kind, { lang, name, last: String(now.last ?? ''), signIn: { url: `${o.base}/${lang}/${element}/subscription`, local: o.local }, phone: Boolean(markup) })
  if (!(await sendAll(bot, body, fetchFn, markup))) { fs.rmSync(file, { force: true }); return 'not-sent' }
  // A turn that ended well meanwhile has removed the record: it is not brought back.
  if (fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify({ ...rec, sent: true }))
  return 'sent'
}

/** Is there an outage to close? The pulse asks this after every good turn, before it starts a process. */
function anyOpen(root) {
  try { return fs.readdirSync(dirOf(root)).some((f) => f.endsWith('.json')) } catch { return false }
}

module.exports = { run, text, kindOf, anyOpen, signInButton }

if (require.main === module) {
  const [root, element, what, json] = process.argv.slice(2)
  let now = {}
  try { now = JSON.parse(json || '{}') } catch { /* nothing to say */ }
  run(root, element, what, now).catch(() => null).finally(() => process.exit(0))
}
