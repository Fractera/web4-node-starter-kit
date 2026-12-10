'use strict'
// THE NODE'S OWN CHAINS OF CARDS (node step 945-5). The node itself puts linked cards — the first steps of a fresh node, a dead bot factory
// with the element bots that wait for it — and they come as ONE checklist, one card at a time, never as a scatter. Roma, 2026-12-10
// (fractera.ai, Telegram 140): three cards in 0.2 s, two of them impossible before the third — «твой ответ структурно загнал бы пользователя
// в тупик?»; 239: «это принцип связанных карточек». A chain is made when two or more of its steps are undone at once; a step done before
// shows ✅; the queue (person-asks.cjs) shows the first undone card and the next one after a checked close. No model, no timer: called where
// the cards are put (start-cards, the bot sweep, a bot card, the factory card).
const fs = require('node:fs')
const path = require('node:path')
const asks = require('./person-asks.cjs')
const lists = require('./person-lists.cjs')

const WORDS = {
  ru: { start: 'Первые шаги', claude: 'Подписка Claude Code', telegram: 'Telegram', factory: 'Фабрика ботов', newFactory: 'Новая фабрика ботов', element: 'Первый элемент', zone: 'Часовой пояс', bots: 'Боты элементов', bot: 'Бот для «{name}»' },
  en: { start: 'First steps', claude: 'Claude Code subscription', telegram: 'Telegram', factory: 'Bot factory', newFactory: 'A new bot factory', element: 'The first element', zone: 'Time zone', bots: 'Element bots', bot: 'A bot for «{name}»' },
}

function langOf(root) {
  try {
    const l = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', 'build', 'channel', 'telegram', 'person.json'), 'utf8')).lang
    if (typeof l === 'string') return l.startsWith('ru') ? 'ru' : 'en'
  } catch { /* no bot yet — English, the base */ }
  return 'en'
}
function factoryOf(root) {
  try { const f = require('./bot-factory.cjs'); return { ready: f.state(root).ready === true, dead: !!f.dead(root) } } catch { return { ready: false, dead: false } }
}
function nameOf(root, id) {
  try { return require('../web4-items/name-file.cjs').displayName(id, { root }) || id } catch { return id }
}
/** Take an open card into a checklist's step (the step holds its id, the card names its checklist). */
function take(root, listId, card, key) {
  if (!card || card.checklist) return
  if (lists.attach(root, listId, { key, card: card.id })) asks.setChecklist(root, card.id, listId)
}

// The first steps, in the order the others need them: the subscription the agents run on, the node's bot, the factory that makes every
// element's bot, the first element, the person's time zone.
const START = ['claude', 'telegram', 'factory', 'element', 'zone']
const startCheck = (k) => (k === 'factory' || k === 'zone' ? k : `start:${k}`)

/**
 * «Первые шаги» — made when two or more of them are undone at once; a done step shows ✅. `facts` — what start-cards knows now (true done ·
 * false undone · null not asked now: an open card says undone).
 * @param {string} root @param {Record<string, boolean | null>} facts
 */
function syncStart(root, facts = {}) {
  const w = WORDS[langOf(root)]
  const open = asks.open(root)
  const cardOf = (k) => open.find((a) => a.check === startCheck(k)) ?? null
  const undone = (k) => facts[k] === false || !!cardOf(k)
  let l = lists.openKey(root, 'build', 'start')
  if (!l) {
    if (START.filter(undone).length < 2) return null
    l = lists.create(root, { by: 'build', key: 'start', title: w.start, steps: START.map((k) => ({ key: k, text: w[k], done: !undone(k) })) })
  }
  for (const k of START) {
    const c = cardOf(k)
    if (c) take(root, l.id, c, k)
    else if (facts[k] === true) lists.stepDone(root, l.id, { key: k })
  }
  return lists.get(root, l.id)
}

/**
 * «Боты элементов» — the factory (when it is not ready) first, then every element bot that waits for it; made when two or more such cards
 * wait at once. A card already in a checklist (the factory of «Первые шаги») stays there.
 * @param {string} root
 */
function syncBots(root) {
  const w = WORDS[langOf(root)]
  const open = asks.open(root)
  const bots = open.filter((a) => typeof a.check === 'string' && a.check.startsWith('bot:'))
  const fac = open.find((a) => a.check === 'factory') ?? null
  let l = lists.openKey(root, 'build', 'bots')
  if (!l) {
    const loose = bots.filter((a) => !a.checklist).length + (fac && !fac.checklist ? 1 : 0)
    if (loose < 2) return null
    l = lists.create(root, { by: 'build', key: 'bots', title: w.bots, steps: [] })
  }
  if (fac && !fac.checklist) {
    lists.addStep(root, l.id, { key: 'factory', text: factoryOf(root).dead ? w.newFactory : w.factory, first: true })
    take(root, l.id, fac, 'factory')
  }
  for (const b of bots.filter((a) => !a.checklist)) {
    lists.addStep(root, l.id, { key: b.check, text: w.bot.replace('{name}', nameOf(root, b.check.slice(4))) })
    take(root, l.id, b, b.check)
  }
  // a step whose card went away for good with nothing done (an element deleted, a card dropped) is not a task any more
  const now = lists.get(root, l.id)
  for (const s of now?.steps ?? []) if (!s.doneAt && !s.card && s.key && !open.some((a) => a.check === s.key)) lists.dropStep(root, l.id, s.key)
  return lists.get(root, l.id)
}

module.exports = { syncStart, syncBots, START, WORDS }
