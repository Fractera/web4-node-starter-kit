'use strict'
// THE BIRTH WINDOW OF AN ELEMENT'S ADMIN (node step 778-3). The owner, 2026-11-17 (Telegram 470): «При рождении элемента просим ввести
// e-mail и пароль»; (471) «Если пользователь проигнорировал ведение имейла, то значит только архитектор может получить эту роль по
// умолчанию». A custom element born with its admin role (elementAdmin001…980, lib/web4-items/element-admin-role.cjs) puts ONE request of
// the core: the orange window at the bottom of every panel page and, with an HTTPS address, the Telegram form — the e-mail and the
// password of the element's admin, or «Пропустить» (the architect alone). The values go straight to the sign-in element
// (lib/node/person-secret-save.ts → lib/auth/element-admin.ts), never into the request's file, a chat or an agent.
// Called by the birth (scripts/item-birth.mjs) and by `npm run ask-person -- --secret element-admin --element <id>`.
const fs = require('node:fs')
const path = require('node:path')
const asks = require('./person-asks.cjs')
const tg = require('./person-asks-telegram.cjs')
const elementAdmin = require('../web4-items/element-admin-role.cjs')

const WORDS = {
  ru: {
    text: 'Кто будет администратором элемента «{name}»? Введите его e-mail и пароль. «Пропустить» — администратором останетесь только вы',
    why: 'администратор открывает страницы управления элементом и его мини-приложение в Telegram; e-mail и пароль уходят прямо во вход узла, мимо чата и агентов',
  },
  en: {
    text: 'Who will administer the element «{name}»? Type their e-mail and password. «Skip» — you alone stay its admin',
    why: 'the admin opens the element\'s management pages and its Telegram Mini App; the e-mail and the password go straight to the node\'s sign-in, past the chat and the agents',
  },
}

function langOf(root) {
  try {
    const l = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', 'build', 'channel', 'telegram', 'person.json'), 'utf8')).lang
    if (typeof l === 'string') return l.startsWith('ru') ? 'ru' : 'en'
  } catch { /* no bot — the node's default */ }
  return 'ru'
}

/** Put the request for the admin of element `id`. `name` — its name for people; without one, the name the node keeps for it.
 * @param {string} root @param {string} id @param {{ name?: string | null }} [o]
 * @returns {Promise<{ ok: true, id: string, already?: boolean, telegram?: boolean } | { ok: false, reason: string }>} */
async function askElementAdmin(root, id, { name = null } = {}) {
  let registry = null
  try { registry = JSON.parse(fs.readFileSync(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')) } catch { return { ok: false, reason: 'no-registry' } }
  const role = elementAdmin.adminRoleOf(registry, id)
  // a built-in element (or one born when all 980 were taken) has no role — its admin is the architect alone, nothing to ask
  if (!role) return { ok: false, reason: 'no-admin-role' }
  const waiting = asks.open(root).find((a) => a.secret?.kind === 'element-admin' && a.secret.element === id)
  if (waiting) return { ok: true, id: waiting.id, already: true }
  let label = typeof name === 'string' && name.trim() ? name.trim() : null
  // the name for people, never the id (CLAUDE.md §1): the core's name → the passport's → for root without one, «Личный штаб» (Roma 472; as the
  // panel's elementLabel, 721-1)
  if (!label) {
    try {
      const entry = (registry.services ?? []).find((x) => x?.id === id)
      const dir = require('../web4-items/paths.cjs').entryDir(entry)
      const props = dir ? require('../web4-items/element-props.cjs').readElementProps(dir) : null
      const shown = require('../web4-items/name-file.cjs').displayName(id, { root, passportName: typeof props?.name === 'string' ? props.name : null, address: entry?.address ?? id })
      label = shown && shown !== id && shown !== entry?.address ? shown : id === 'root' ? (langOf(root) === 'ru' ? 'Личный штаб' : 'Personal Headquarters') : null
    } catch { /* no name yet */ }
  }
  const w = WORDS[langOf(root)]
  const a = asks.add(root, { text: w.text.replace('{name}', label || id), why: w.why, by: 'build', secret: { kind: 'element-admin', element: id, role, label: label || id } })
  const t = await tg.announce(root, a).catch(() => ({ sent: 0, via: null }))
  if (t.sent) asks.setTg(root, a.id, { via: t.via, sent: t.sent })
  return { ok: true, id: a.id, telegram: t.sent > 0 }
}

// 893-10 (Roma, 2026-12-02, Telegram 2899: «странно что ты создал новый элемент и не предложил мне его настроить»; 2910: «пользователь должен
// ввести логин пароль активировать Telegram бот до сих пор пока это не сделано тревожные карточки должны оставаться»): a custom element
// born without its own bot puts a second card — its window IS the bot's setup (the Pult's 839 steps) and it closes only when the bot has a
// token and has admitted the person (`check: bot:<id>`). Never twice; never for a native element (its Mini App is the core's).
const BOT_WORDS = {
  ru: { text: 'Бот для «{name}»', why: 'Его мини-приложение откроется кнопкой меню его бота и первым делом сверит с вами часы, его напоминания придут push из его бота',
    // 942-2 (Roma 166, 168): the element's bot died — Telegram's own answer
    dead: 'Telegram больше не знает @{bot}: бот удалён или его токен сброшен, и узел его отключил. Новый — одним нажатием «Создать бота» в этом окне.' },
  en: { text: 'A bot for «{name}»', why: 'Its Mini App opens from its bot\'s menu button and first checks the clock with you, its reminders come as a push from its bot',
    dead: 'Telegram no longer knows @{bot}: the bot was deleted or its token reset, and the node took it off. A new one — «Create the bot» in this window, one press.' },
}
/** @param {string} root @param {string} id @param {{ name?: string | null, deadBot?: string | null, announce?: boolean | 'later' }} [o] —
 * `deadBot`: the bot that died (942-2); 945-5: `announce: 'later'` — the sweep sends it after it made the chain of the cards put together.
 * A bot card waits for the factory by its nature (person-asks queue): it is never shown or sent while the factory is not ready. */
async function askElementBot(root, id, { name = null, deadBot = null, announce = true } = {}) {
  if (tg.bot(root, id)) return { ok: false, reason: 'has-a-bot' }
  const w = BOT_WORDS[langOf(root)]
  const why = deadBot ? w.dead.replace('{bot}', deadBot) : w.why
  const waiting = asks.open(root).find((a) => a.check === `bot:${id}`)
  if (waiting) {
    if (deadBot && waiting.why !== why) asks.setWords(root, waiting.id, { why })
    return { ok: true, id: waiting.id, already: true }
  }
  const label = typeof name === 'string' && name.trim() ? name.trim() : id
  const a = asks.add(root, { text: w.text.replace('{name}', label), why, by: 'build', check: `bot:${id}` })
  if (announce === 'later') { asks.setTgWait(root, a.id, true); return { ok: true, id: a.id, telegram: false, later: true } }
  // 945-5: the factory and the bots that wait for it become one checklist before the message is made
  try { require('./node-chains.cjs').syncBots(root) } catch { /* a lone card */ }
  const t = await tg.announce(root, asks.open(root).find((x) => x.id === a.id) ?? a).catch(() => ({ sent: 0, via: null }))
  if (t.sent) asks.setTg(root, a.id, { via: t.via, sent: t.sent })
  return { ok: true, id: a.id, telegram: t.sent > 0 }
}

// 904-1 (Roma, the fractera.ai server, Telegram 886, 2026-12-03: «мы создали редиску и пока она никому не принадлежит она свободная
// спросить меня буду ли я для себя её активировать или она будет ожидать партнёра»): a newborn APP OF ITS OWN is free — no admin card,
// no bot card; the main agent asks «для себя или для партнёра». Part of the project keeps both cards (the architect's own project); a
// native element has neither.
/** @param {string} app 'own' | 'project' @param {boolean} native @returns {'free' | 'cards' | 'none'} */
const bornAs = (app, native) => (native ? 'none' : app === 'own' ? 'free' : 'cards')

// 904-5 (Roma 3304): «Взять себе» — the free element is the architect's now (its QR burns).
// 907-1 (Roma 3430, his yes 3434: «А если я говорю взять себе то это автоматически значит … он становится зависимым элементом от
// архитектора»): the element is HIS — no admin card (the architect enters everywhere). One card comes: the bot (its window — the node's
// factory first); the sign-in to Claude with the same account the Pult draws by itself for every taken element without an account of its
// own (page.cjs claudeOut). His Claude sign-in is never copied into the element (law 837-0e, the server's wall) — the element signs in itself.
/** @param {string} root @param {string} id @param {{ name?: string | null }} [o] */
async function takeElement(root, id, { name = null } = {}) {
  const invites = require('./invites.cjs')
  if (!invites.isFree(root, id)) return { ok: false, reason: 'not-free' }
  invites.unfree(root, id)
  const bot = await askElementBot(root, id, { name }).catch((e) => ({ ok: false, reason: e.message }))
  return { ok: true, bot: bot.ok ? bot.id : null }
}

module.exports = { askElementAdmin, askElementBot, bornAs, takeElement }
