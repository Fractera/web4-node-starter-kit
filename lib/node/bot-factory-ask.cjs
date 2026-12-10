'use strict'
// THE FACTORY CARD (node step 894-1; Roma 2938). «Фабрика ботов узла» — one card whose window IS the factory's setup: BotFather's steps
// for ONE bot made by hand, once per node; the node switches its Bot Management Mode on itself. The card holds the act (893-10's rule);
// it closes only when the node holds a factory (`check: factory`, `lib/node/bot-factory.cjs` state). Put by the bot card's window
// («Сделать фабрику») and by `npm run bot-factory -- card`. Never twice; nothing when the factory is there. No model.
const fs = require('node:fs')
const path = require('node:path')
const asks = require('./person-asks.cjs')
const tg = require('./person-asks-telegram.cjs')
const factory = require('./bot-factory.cjs')

const WORDS = {
  ru: {
    text: 'Фабрика ботов узла', why: 'Один бот, который вы делаете однажды. Дальше бот любого элемента приходит одним нажатием — и его владелец тот, кто нажал',
    // 942 (Roma 168: «вывели окно с информацией о том что извините в данный момент отсутствует фабрика … описываешь что делать»)
    deadText: 'Фабрика ботов не работает — сделайте новую',
    dead: { 'token-dead': 'Telegram больше не знает @{bot}: бот удалён или его токен сброшен.', 'management-off': 'У @{bot} выключено управление ботами, и включить его узел не смог.' },
    deadWhat: 'Пока новой фабрики нет, бота элементу не создать. Сделать её — один бот в @BotFather, дальше узел всё сделает сам.',
    waiters: 'Ждут бота: {list}.',
  },
  en: {
    text: 'The node\'s bot factory', why: 'One bot you make once. After it, any element\'s bot comes in one press — owned by whoever pressed',
    deadText: 'The bot factory is down — make a new one',
    dead: { 'token-dead': 'Telegram no longer knows @{bot}: the bot was deleted or its token reset.', 'management-off': '@{bot} has bot management off, and the node could not switch it on.' },
    deadWhat: 'Until a new factory is made, no element can get a bot. Making one is one bot in @BotFather; the node does the rest.',
    waiters: 'Waiting for a bot: {list}.',
  },
}

/** The card's words: the plain factory card, or — when one died (942) — which bot, why, what now and who waits. */
function wordsFor(root, lang) {
  const w = WORDS[lang]
  const d = factory.dead(root)
  if (!d) return { text: w.text, why: w.why }
  const list = d.waiters.map((x) => `«${x.name}»${x.account ? ` (${x.account})` : ''}`).join(', ')
  const why = [(w.dead[d.why] ?? w.dead['token-dead']).replace('{bot}', d.username), w.deadWhat, list ? w.waiters.replace('{list}', list) : ''].filter(Boolean).join(' ')
  return { text: w.deadText, why: why.length > 300 ? `${why.slice(0, 299)}…` : why }
}

function langOf(root) {
  try {
    const l = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', 'build', 'channel', 'telegram', 'person.json'), 'utf8')).lang
    if (typeof l === 'string') return l.startsWith('ru') ? 'ru' : 'en'
  } catch { /* no bot — English, the base */ }
  return 'en'
}

/** Put the factory card (or give the one that waits). `announce` — its message with «📲 Открыть» in the architect's chat; the Pult's own
 *  button passes false: the person is already in the window; 945-5: `'later'` — it waits unsent until the caller has made the chain of the
 *  cards put together (the bot sweep), then the queue sends the one that can be done now.
 * @param {string} root @param {{ announce?: boolean | 'later' }} [o]
 * @returns {Promise<{ ok: true, id: string, already?: boolean, telegram?: boolean } | { ok: false, reason: string }>} */
async function askFactory(root, { announce = true } = {}) {
  if (factory.state(root).ready) return { ok: false, reason: 'factory-ready' }
  const w = wordsFor(root, langOf(root))
  const waiting = asks.open(root).find((a) => a.check === 'factory')
  if (waiting) {
    // 942: the card that waits learns what the node learned since — never a second card
    if (waiting.text !== w.text || (waiting.why ?? null) !== w.why) asks.setWords(root, waiting.id, w)
    return { ok: true, id: waiting.id, already: true }
  }
  const a = asks.add(root, { text: w.text, why: w.why, by: 'build', check: 'factory' })
  if (!announce) return { ok: true, id: a.id, telegram: false }
  if (announce === 'later') { asks.setTgWait(root, a.id, true); return { ok: true, id: a.id, telegram: false, later: true } }
  // 945-5: the bots that wait for it and the factory become one checklist before the message is made
  try { require('./node-chains.cjs').syncBots(root) } catch { /* a lone card */ }
  const t = await tg.announce(root, asks.open(root).find((x) => x.id === a.id) ?? a).catch(() => ({ sent: 0, via: null }))
  if (t.sent) asks.setTg(root, a.id, { via: t.via, sent: t.sent })
  return { ok: true, id: a.id, telegram: t.sent > 0 }
}

/** 894-6 (Roma 2026-12-02, Telegram 3018, 3020: «есть ли … требования для архитектуры показать это тревожное окно в котором пользователь
 *  обязан создать фабрику?» — a node born from the fork, at home or on a server): once the node's own bot is connected (its token and an
 *  admitted person — the same test as every card's Telegram), the factory's card waits until the factory is made. Called by the core's
 *  start (`npm run bot-factory -- card --if-bot`), the panel's cards door and the Pult's state; nothing when the factory is there or the
 *  card already waits (askFactory), so its message goes to Telegram once.
 * @param {string} root */
async function ensureFactoryCard(root, { announce = true } = {}) {
  if (factory.state(root).ready) return { ok: false, reason: 'factory-ready' }
  if (!tg.bot(root, 'build')) return { ok: false, reason: 'no-node-bot' }
  return askFactory(root, { announce })
}

/**
 * 942: the factory believed by Telegram, at a press (`fresh`) or an open (a short-kept answer). It died — now or before — and the node's bot
 * is connected: its card waits for the architect (sent to Telegram once), naming the dead bot and who waits; `waiter` — a person who
 * pressed for a bot meanwhile (an invited admin; the architect is not named — he is the one told).
 * 945-5: `announce: 'later'` — the bot sweep checks the factory FIRST and sends the cards after it made their chain.
 * @param {string} root @param {{ fresh?: boolean, fetch?: typeof fetch, waiter?: { element: string, name?: string, account?: string | null } | null, announce?: boolean | 'later' }} [o]
 */
async function check(root, { fresh = false, fetch: f = globalThis.fetch, waiter = null, announce = true } = {}) {
  const a = await factory.alive(root, { fresh, fetch: f })
  if (a.ready || !a.dead) return a
  if (waiter) factory.addWaiter(root, waiter)
  if (tg.bot(root, 'build')) await askFactory(root, { announce }).catch(() => null)
  return { ...a, dead: factory.dead(root) }
}

module.exports = { askFactory, ensureFactoryCard, check, WORDS }
