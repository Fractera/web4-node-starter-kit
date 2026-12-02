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
  ru: { text: 'Фабрика ботов узла', why: 'Один бот, который вы делаете однажды. Дальше бот любого элемента приходит одним нажатием — и его владелец тот, кто нажал' },
  en: { text: 'The node\'s bot factory', why: 'One bot you make once. After it, any element\'s bot comes in one press — owned by whoever pressed' },
}

function langOf(root) {
  try {
    const l = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', 'build', 'channel', 'telegram', 'person.json'), 'utf8')).lang
    if (typeof l === 'string') return l.startsWith('ru') ? 'ru' : 'en'
  } catch { /* no bot — English, the base */ }
  return 'en'
}

/** Put the factory card (or give the one that waits). `announce` — its message with «📲 Открыть» in the architect's chat; the Pult's own
 *  button passes false: the person is already in the window.
 * @param {string} root @param {{ announce?: boolean }} [o]
 * @returns {Promise<{ ok: true, id: string, already?: boolean, telegram?: boolean } | { ok: false, reason: string }>} */
async function askFactory(root, { announce = true } = {}) {
  if (factory.state(root).ready) return { ok: false, reason: 'factory-ready' }
  const waiting = asks.open(root).find((a) => a.check === 'factory')
  if (waiting) return { ok: true, id: waiting.id, already: true }
  const w = WORDS[langOf(root)]
  const a = asks.add(root, { text: w.text, why: w.why, by: 'build', check: 'factory' })
  if (!announce) return { ok: true, id: a.id, telegram: false }
  const t = await tg.announce(root, a).catch(() => ({ sent: 0, via: null }))
  if (t.sent) asks.setTg(root, a.id, { via: t.via, sent: t.sent })
  return { ok: true, id: a.id, telegram: t.sent > 0 }
}

/** 894-6 (Roma 2026-12-02, Telegram 3018, 3020: «есть ли … требования для архитектуры показать это тревожное окно в котором пользователь
 *  обязан создать фабрику?» — a node born from the fork, at home or on a server): once the node's own bot is connected (its token and an
 *  admitted person — the same test as every card's Telegram), the factory's card waits until the factory is made. Called by the core's
 *  start (`npm run bot-factory -- card --if-bot`), the panel's cards door and the Pult's state; nothing when the factory is there or the
 *  card already waits (askFactory), so its message goes to Telegram once.
 * @param {string} root */
async function ensureFactoryCard(root) {
  if (factory.state(root).ready) return { ok: false, reason: 'factory-ready' }
  if (!tg.bot(root, 'build')) return { ok: false, reason: 'no-node-bot' }
  return askFactory(root)
}

module.exports = { askFactory, ensureFactoryCard, WORDS }
