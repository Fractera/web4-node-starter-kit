'use strict'
// A QUESTION OF CLAUDE CODE, ANSWERED FROM THE PHONE (node step 944-7). Roma, 2026-12-10 (Telegram 253, 269, 296): the agent stood in its
// terminal on a question nobody could see — «печатает» and silence for hours. The agent kit's bridge reads the question from the screen
// (lib/agent-kit/dialog.cjs) and calls `ask`: one urgent card of the node with the question in plain words and its options as buttons —
// the Pult, the panel, Telegram «📲 Открыть». The press goes back through `answer`: the bridge presses that very option in the terminal,
// checking the cursor on the screen, and the card closes. The question gone from the screen (answered at the computer) closes it too.
// The account question is answered by itself when the person agreed in the switch form (account-move.cjs) — then no card comes at all.
const asks = require('./person-asks.cjs')
const tg = require('./person-asks-telegram.cjs')

const WORDS = {
  ru: {
    account: 'Claude спрашивает: продолжить разговор агента «{name}» на новом аккаунте?',
    accountWhy: 'Разговор начат под {from}, сейчас вход под {to}. Новый аккаунт увидит всю историю разговора, включая файлы, которые читал агент. Пока ответа нет, агент ничего не читает.',
    go: 'Продолжить на {to}',
    other: 'Агент «{name}» стоит на вопросе Claude в терминале',
    otherWhy: '{words} Пока ответа нет, агент ничего не читает.',
    main: 'главный агент',
  },
  en: {
    account: 'Claude asks: go on with the conversation of «{name}» under the new account?',
    accountWhy: 'The conversation began under {from}, now signed in as {to}. The new account will see the whole history, the files the agent read included. Until it is answered, the agent reads nothing.',
    go: 'Go on under {to}',
    other: 'The agent «{name}» stands on a question of Claude in the terminal',
    otherWhy: '{words} Until it is answered, the agent reads nothing.',
    main: 'the main agent',
  },
}
// The account dialog's option that keeps the same conversation and its id — the only one offered from the phone («Change login» opens a
// browser on the computer, «Copy» makes a second conversation, «Exit» stops the agent)
const GO = '^Continue, and don\'t ask again'

const base = (key) => String(key).replace(/--.*$/, '')
const checkOf = (key) => `term:${key}` // the session's full key — the press finds the same terminal
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k] ?? '') : m))
function nameOf(root, id, lang) {
  if (id === 'build') return WORDS[lang].main
  try { return require('../web4-items/name-file.cjs').displayName(id, { root }) || id } catch { return id }
}

/**
 * Put (or refresh) the card of a question standing on an agent's screen.
 * @param {string} root @param {string} key the session's key (an element's id, «build») @param {{ kind: 'account' | 'other', from?: string | null, to?: string | null, words?: string, options: string[] }} q
 */
async function ask(root, key, q) {
  const id = base(key)
  const lang = tg.langOf(root, id) === 'ru' ? 'ru' : 'en'
  const w = WORDS[lang]
  const name = nameOf(root, id, lang)
  const v = { name, from: q.from ?? '?', to: q.to ?? '?', words: q.words ?? '' }
  const text = fill(q.kind === 'account' ? w.account : w.other, v)
  const why = fill(q.kind === 'account' ? w.accountWhy : w.otherWhy, v).trim()
  const options = q.kind === 'account' ? [{ label: fill(w.go, v), match: GO, re: true }] : q.options.map((o) => ({ label: o, match: o }))
  const same = `${q.kind}:${q.from ?? ''}>${q.to ?? ''}:${options.map((o) => o.label).join('|')}`
  const open = asks.open(root).find((a) => a.check === checkOf(key))
  if (open) {
    if (open.question === same) return { ok: true, id: open.id, already: true }
    asks.drop(root, open.id)
  }
  // an account question is the node's business when the agent runs on the node's login; another question — its person's
  const by = id === 'build' || (q.kind === 'account' && require('../agent-kit/account-move.cjs').keyOf(root, id) === 'build') ? 'build' : id
  const a = asks.add(root, { text, why: why.slice(0, 300), by, check: checkOf(key), options, question: same })
  const t = await tg.announce(root, a).catch((e) => ({ sent: 0, via: null, detail: String(e?.message ?? e) }))
  if (t.sent) asks.setTg(root, a.id, { via: t.via, sent: t.sent })
  console.log(`[node/terminal-question] ${key}: «${same}» → card ${a.id}; telegram: ${t.detail}`)
  return { ok: true, id: a.id }
}

/** The question left the screen (answered at the terminal, or the node pressed the person's answer) — its card closes. */
async function gone(root, key) {
  const open = asks.open(root).find((a) => a.check === checkOf(key))
  if (!open) return null
  const a = asks.done(root, open.id)
  if (a) await tg.closed(root, a, 'closed').catch(() => null)
  return a
}

/** The person's press on an option of the card: pressed in the terminal, checked on its screen; only a pressed answer closes the card.
 * @returns {Promise<{ ok: true } | { ok: false, reason: string }>} */
async function answer(root, cardId, n) {
  const a = asks.open(root).find((x) => x.id === cardId && typeof x.check === 'string' && x.check.startsWith('term:'))
  if (!a) return { ok: false, reason: 'gone' }
  const o = Array.isArray(a.options) ? a.options[Number(n)] : null
  if (!o) return { ok: false, reason: 'no-option' }
  const press = globalThis.__web4AnswerQuestion
  if (typeof press !== 'function') return { ok: false, reason: 'no-agent-kit' }
  const r = await press(a.check.slice(5), o.re ? new RegExp(o.match) : o.match)
  if (!r?.ok) return { ok: false, reason: r?.reason ?? 'refused' }
  const done = asks.done(root, a.id)
  if (done) await tg.closed(root, done, 'closed').catch(() => null)
  return { ok: true }
}

module.exports = { ask, gone, answer, WORDS, GO }
