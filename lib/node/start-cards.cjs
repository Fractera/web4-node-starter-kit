'use strict'
// THE FOUR ACTIONS TO START AS CARDS (node step 899-3). Roma, 2026-12-02 (Telegram 3041): «у нас есть уведомления которые на старте каждого
// сервера может показывать требования выполнить все те четыре действия. Если они ещё не выполнены». The home's section «Четыре действия,
// чтобы начать» (architect-home.i18n.ts) — the node's Claude subscription, Telegram, the bot factory, the first custom element — and here
// each undone one is a card at the bottom of every page and in the Pult until its own check passes; a done one closes its card itself.
// Called by the core's start (`npm run start-cards`, with the Claude check — it runs `claude auth status`, about a second), and by the
// panel's cards door and the Pult's state (without it: they poll). The factory card is 894-6's own (`bot-factory-ask.cjs`). No model,
// no timer of its own.
const fs = require('node:fs')
const path = require('node:path')
const asks = require('./person-asks.cjs')
const tg = require('./person-asks-telegram.cjs')
const factoryAsk = require('./bot-factory-ask.cjs')
const zone = require('./person-zone.cjs')
const chains = require('./node-chains.cjs')

const WORDS = {
  ru: {
    claude: { text: 'Активируйте подписку Claude Code', why: 'Агенты узла работают по вашей подписке Claude. Войдите один раз — и главный агент сможет создавать и менять элементы.' },
    telegram: { text: 'Подключите Telegram', why: 'Управляйте проектом с телефона: голосом или сообщением попросите главного агента создать что угодно.' },
    element: { text: 'Создайте первый кастомный элемент', why: 'Элемент — отдельный сервер узла со своим агентом, адресом и ботом: сайт, магазин, ассистент. Назовите его — узел создаст элемент, а его агент построит и будет вести его для вас.' },
  },
  en: {
    claude: { text: 'Activate your Claude Code subscription', why: 'The node\'s agents work on your Claude subscription. Sign in once, and the main agent can create and change elements.' },
    telegram: { text: 'Connect Telegram', why: 'Run the project from your phone: ask the main agent by voice or in a message to build anything.' },
    element: { text: 'Create your first custom element', why: 'An element is a separate server of the node with its own agent, address and bot: a site, a shop, an assistant. Give it a name — the node creates the element, and its agent builds and runs it for you.' },
  },
}
// 899-5 (Roma 3058): the element card opens the left menu's own «Новый элемент» window (`create-draft-button.client.tsx`), never the terminal
const PATHS = { claude: '/build/subscription', telegram: '/build/telegram', element: '/architect?create=custom' }
const KINDS = ['claude', 'telegram', 'element']
const checkOf = (kind) => `start:${kind}`

function langOf(root) {
  try {
    const l = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', 'build', 'channel', 'telegram', 'person.json'), 'utf8')).lang
    if (typeof l === 'string') return l.startsWith('ru') ? 'ru' : 'en'
  } catch { /* no bot yet — English, the base */ }
  return 'en'
}

/** A custom element the person made — root is preinstalled and does not count. */
function customBorn(root) {
  try {
    const j = JSON.parse(fs.readFileSync(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8'))
    return (j.services ?? []).some((s) => s?.kind === 'user' && s.id !== 'root')
  } catch { return null }
}

/** Is the action done? `null` — not asked now (the Claude check runs only when `auth` is given).
 * @param {string} root @param {string} kind @param {{ auth?: (() => { loggedIn?: boolean | null } | null) | null }} [o] */
function isDone(root, kind, { auth = null } = {}) {
  if (kind === 'telegram') return !!tg.bot(root, 'build')
  if (kind === 'element') return customBorn(root)
  if (kind === 'claude') {
    if (!auth) return null
    const s = auth()
    return s?.loggedIn === true ? true : s?.loggedIn === false ? false : null
  }
  return null
}

/**
 * Put a card for every undone action, close the card of every done one. `auth` — `() => ({ loggedIn })` (claude-cli's claudeAuthState):
 * given only by the core's start and by «Готово» on the subscription card.
 * @param {string} root @param {{ auth?: (() => { loggedIn?: boolean | null } | null) | null, announce?: boolean }} [o]
 */
async function ensureStartCards(root, { auth = null, announce = true } = {}) {
  const out = { put: [], closed: [] }
  const w = WORDS[langOf(root)]
  // 945-5 (Roma 140, 239): the cards put now are sent only after they are one checklist «Первые шаги» — and then the queue sends just the
  // one that can be done now; the rest follow one by one, each after the previous one is checked done
  const fresh = []
  const facts = {}
  for (const kind of KINDS) {
    const done = isDone(root, kind, { auth })
    facts[kind] = done
    if (done === null) continue
    let card = asks.open(root).find((a) => a.check === checkOf(kind))
    if (done && card) { asks.done(root, card.id); out.closed.push(kind) }
    // 899-5: a card put by an earlier release with another link (the element card once led to the terminal) is put again with today's
    // 945: a replaced card is dropped, never «done» — its checklist step is not ✅ by it
    if (!done && card && card.href !== `/${langOf(root)}${PATHS[kind]}`) { asks.drop(root, card.id); card = null }
    if (!done && !card) {
      const a = asks.add(root, { text: w[kind].text, why: w[kind].why, href: `/${langOf(root)}${PATHS[kind]}`, by: 'build', check: checkOf(kind) })
      out.put.push(kind)
      // Telegram hears it only when the node's bot is there (never for the Telegram card itself)
      if (announce && kind !== 'telegram') fresh.push(a.id)
    }
  }
  const f = await factoryAsk.ensureFactoryCard(root, { announce: announce ? 'later' : false }).catch(() => ({ ok: false }))
  if (f.ok && !f.already) out.put.push('factory')
  // 902-2 (Roma 3120: «до этого момента должна висеть тревожная карточка какое у него время»): the person's time zone — an answer card the
  // window fills with the phone's or the browser's zone; it closes by the node's check that the zone is written (`closeAsk`)
  const zcard = asks.open(root).find((a) => a.check === 'zone')
  const known = zone.get(root, 'build')
  if (known && zcard) { asks.done(root, zcard.id); out.closed.push('zone') }
  if (!known && !zcard) {
    const z = ZONE[langOf(root)] ?? ZONE.en
    const a = asks.add(root, { text: z.text, why: z.why, by: 'build', check: 'zone', answer: true })
    out.put.push('zone')
    if (announce) fresh.push(a.id)
  }
  try {
    let ready = null
    try { ready = require('./bot-factory.cjs').state(root).ready === true } catch { /* not asked */ }
    chains.syncStart(root, { ...facts, factory: ready, zone: !!known })
  } catch { /* lone cards */ }
  if (announce && tg.bot(root, 'build')) {
    for (const id of fresh) asks.setTgWait(root, id, true)
    await tg.release(root).catch(() => null)
  }
  return out
}

const ZONE = {
  ru: { text: 'Какой у вас часовой пояс?', why: 'Напоминания, расписания и время в сообщениях узел считает по вашему поясу, а не по поясу компьютера или сервера. Окно уже подставило пояс вашего устройства — проверьте и нажмите «Отправить ответ».' },
  en: { text: 'What is your time zone?', why: 'Reminders, schedules and the times in messages are counted on your zone, not the computer\'s or the server\'s. The window has filled in your device\'s zone — check it and press «Send the answer».' },
}

/** «Готово» on a start card: is its action done? (the subscription card asks Claude — `auth` given by the door)
 * @param {string} root @param {unknown} check @param {{ auth?: (() => { loggedIn?: boolean | null } | null) | null }} [o] */
function checkDone(root, check, { auth = null } = {}) {
  const kind = typeof check === 'string' && check.startsWith('start:') ? check.slice(6) : null
  if (!kind || !KINDS.includes(kind)) return null
  return isDone(root, kind, { auth }) === true
}

module.exports = { ensureStartCards, checkDone, isDone, customBorn, KINDS, WORDS }
