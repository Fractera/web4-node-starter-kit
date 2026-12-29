// THE NOTICES THE CORE'S BOT SAID TO THE PERSON (node step 893-2). Roma, 2026-12-02, Telegram 2864: «в ленте надо показать уведомления
// с иконкой часики … но оно прокрути и уйдёт вверх раньше чем пользу отреагирует. При этом приложении мы можем в любой момент вернуться к
// уведомлении … две карусели это нормально». Every clock event the core sends to the main chat (`lib/main-agent-cron/notice.ts`
// `sendNotice`) is also kept here WITH its words, so the Pult's second carousel «Уведомления» can return to it until the person presses
// «Понятно» (`seen`). These are the words the core's own bot already said (they are in Telegram and in the main chat's diary too); the
// element's calendar stays the only source of the schedule. `account` is an act with its own card (833-2), never kept here.
// A file in `data/node/` — outside git, the person's part. No model.
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const KEEP = 50
// 1002 (Roma, 2026-12-22, Telegram 3855: «представь что у нас сотни или 1000 элементов и каждой шлёт уведомление на что это будет похоже?»):
// what the elements say of their work has a room of its own — a thousand of their words never push a reminder out of the other one.
const KEEP_QUIET = 500
const TEXT_MAX = 1500
// `load` stays a notice until its own action card exists (893-5 deviation: «Усыпить» / «Не трогать» is a step of its own); `account` already
// has its card in the Pult (833-2) and is never kept here.
// 1002: `words` — what an element's agent says to the architect (`npm run tell-core`, `lib/node/element-words.cjs`).
const KINDS = new Set(['reminder', 'memory', 'work', 'missed', 'load', 'bot', 'admin', 'battery', 'words'])
// 1002: the kinds that may be QUIET — kept for the Pult's list «Элементы пишут» with no message of their own; Telegram hears of all of them
// together by one line (`notice-digest.cjs`). `words` always are; the other two when their sender says so (`quiet: true`) — an entry
// written before this step has no mark and stays in the carousel.
const QUIET = new Set(['words', 'work', 'missed'])
// 933-fix (fractera.ai's report via Roma, 2026-12-09: «закрывай одну — закрывались все уведомления связанные с батареей»): a signal that
// repeats — the battery, the load — is ONE card per element: a new one replaces the open one, and «Понятно» closes the whole group.
// Measured on this node: 50 of 50 kept notices were open battery cards, one a minute while Telegram was unreachable.
const GROUPED = new Set(['battery', 'load'])
const file = (root) => path.join(root, 'data', 'node', 'notices.json')

function read(root) {
  try { const a = JSON.parse(fs.readFileSync(file(root), 'utf8')); return Array.isArray(a) ? a : [] } catch { return [] }
}
/** The newest of each room, their order as it was. */
function kept(list) {
  let quiet = 0
  let rest = 0
  const out = []
  for (let i = list.length - 1; i >= 0; i--) if (list[i].quiet === true ? quiet++ < KEEP_QUIET : rest++ < KEEP) out.push(list[i])
  return out.reverse()
}
function write(root, list) {
  fs.mkdirSync(path.dirname(file(root)), { recursive: true })
  const tmp = `${file(root)}.tmp`
  fs.writeFileSync(tmp, `${JSON.stringify(kept(list), null, 2)}\n`)
  fs.renameSync(tmp, file(root))
}

/** Keep a notice the core's bot sent. `load` / `account` and empty words are not kept (null). 989-9: a reminder of matters keeps its
 *  `files` (checked at the door, `notice-own.cjs`) — each one's file, calendar entry, step, title and Mini App path, for the tap (989-12).
 *  1002: `quiet` — a kind of QUIET kept for the Pult's list alone; `away` — words said while the main agent slept (`element-words.cjs`).
 * @param {string} root @param {{ kind?: string, from?: string, who?: string | null, text?: string, files?: Array<Record<string, unknown>> | null, ask?: boolean, quiet?: boolean, away?: boolean }} [n] */
function add(root, { kind, from, who = null, text, files = null, ask = false, quiet = false, away = false } = {}) {
  const t = typeof text === 'string' ? text.trim().slice(0, TEXT_MAX) : ''
  if (!t || !KINDS.has(kind) || typeof from !== 'string' || !from) return null
  const matters = kind === 'reminder' && Array.isArray(files) && files.length
    ? { files: files.map((f) => ({ thread: f.thread, entry: f.entry, step: f.step ?? null, title: f.title, href: f.href })) } : {}
  // 989-14: the secretary's question (`ask`) waits like a reminder but never says a minute passed — the follow adds no overdue line
  const item = { id: crypto.randomBytes(4).toString('hex'), at: new Date().toISOString(), from, who: typeof who === 'string' ? who : null, kind, text: t, seenAt: null, ...matters, ...(kind === 'reminder' && ask === true ? { ask: true } : {}), ...(kind === 'words' || (quiet === true && QUIET.has(kind)) ? { quiet: true } : {}), ...(away === true ? { away: true } : {}) }
  const list = read(root)
  const replaced = []
  if (GROUPED.has(kind)) for (const x of list) if (!x.seenAt && x.kind === kind && x.from === from) { x.seenAt = item.at; x.replacedBy = item.id; replaced.push(x) }
  write(root, [...list, item])
  // 947-2: the messages of the notices this one replaced leave the chat once it is sent (retract)
  return replaced.length ? { ...item, replaced } : item
}

/** 947-2 (Roma 2026-12-11, Telegram 452: «информация о разряде батареи приходит многократно и когда оно исчезает в ленте все сообщения
 *  должны исчезать»): a notice's own Telegram messages — `bot` is the service whose bot sent it (`build` or the element's), so a repeat or
 *  «Понятно» takes them out of the chat.
 * @param {string} root @param {string} id @param {string} bot @param {string} chat @param {number} messageId
 * @param {Record<string, unknown> | null} [body] */
function setMsg(root, id, bot, chat, messageId, body = null) {
  if (!Number.isInteger(messageId)) return null
  const list = read(root)
  const n = list.find((x) => x.id === id)
  if (!n) return null
  // 989-5: a reminder's copy in the element's own chat keeps the body it was sent with — the progress hook brings it down the talk
  n.msgs = [...(n.msgs ?? []), { bot: String(bot), chat: String(chat), id: messageId, ...(body && typeof body === 'object' ? { body } : {}) }]
  write(root, list)
  return n
}

/** 989-5 (Roma 2947: «предыдущее напоминание всегда удаляется»): a reminder's copy came down the chat — its kept number changes, its
 *  body stays, so «Понятно» (947-2) still takes the copy that is really there. Read and written in one call. */
function moveMsg(root, id, bot, chat, fromId, toId) {
  if (!Number.isInteger(toId)) return null
  const list = read(root)
  const m = list.find((x) => x.id === id)?.msgs?.find((x) => x.bot === String(bot) && x.chat === String(chat) && x.id === fromId)
  if (!m) return null
  m.id = toId
  write(root, list)
  return m
}

/** Notices the person has not marked «Понятно», newest first. */
const open = (root) => read(root).filter((n) => !n.seenAt).reverse()

/** 1002: what the elements said and the person has not read yet, newest first — the Pult's list, never its carousel. */
const quietOpen = (root) => open(root).filter((n) => n.quiet === true)

/** 1002: «Прочитано всё» — every quiet notice up to the moment the person's list was read (`upto`); one that came after it stays. How
 *  many were marked; a moment that is no date → 0. @param {string} root @param {string} upto */
function seenQuiet(root, upto) {
  const t = Date.parse(upto)
  if (!Number.isFinite(t)) return 0
  const list = read(root)
  const at = new Date().toISOString()
  let n = 0
  for (const x of list) if (x.quiet === true && !x.seenAt && Date.parse(x.at) <= t) { x.seenAt = at; n += 1 }
  if (n) write(root, list)
  return n
}

/** The person pressed «Понятно»: marked once; an unknown or already seen id → null. `from` limits it to one element's own notices.
 * 989-6: `done` — the person tapped «Выполнено» on the reminder (`notice-done.cjs`): the same close, with the moment kept as `doneAt`.
 * @param {string} root @param {string} id @param {{ from?: string | null, done?: boolean }} [o] */
function seen(root, id, { from = null, done = false } = {}) {
  const list = read(root)
  const n = list.find((x) => x.id === id && !x.seenAt && (!from || x.from === from))
  if (!n) return null
  n.seenAt = new Date().toISOString()
  if (done) n.doneAt = n.seenAt
  // 947-2: «Понятно» on a grouped signal takes every message of its group out of the chat — the earlier repeats included
  const group = GROUPED.has(n.kind) ? list.filter((x) => x.kind === n.kind && x.from === n.from && (x.id === n.id || !x.seenAt)) : []
  if (GROUPED.has(n.kind)) for (const x of list) if (!x.seenAt && x.kind === n.kind && x.from === n.from) x.seenAt = n.seenAt
  write(root, list)
  return group.length ? { ...n, group } : n
}

/** 989-12: files of a reminder of matters are settled — by the person's tap «Выполнено» (`by: 'tap'`) or by the matter itself, as its
 *  element's door answers the follow's peek (why: done · moved · quiet · closed · answered · gone). Each file is marked once; `bodyOf`
 *  gives each kept copy in the element's own chat its new body (the card's line, that file's row gone), in the same read and write; the
 *  last file closes the notice like «Понятно» — `doneAt` when every file is done. Unknown, closed or nothing new → null.
 * @param {string} root @param {string} id @param {Array<{ f: number, why: string, hhmm?: string | null, by?: string | null }>} marks
 * @param {{ from?: string | null, bodyOf?: ((m: any, n: any, fresh: any[], last: boolean) => any) | null }} [o] */
function markFiles(root, id, marks, { from = null, bodyOf = null } = {}) {
  const list = read(root)
  const n = list.find((x) => x.id === id && !x.seenAt && (!from || x.from === from))
  if (!n || !Array.isArray(n.files)) return null
  const fresh = (Array.isArray(marks) ? marks : []).filter((k) => Number.isInteger(k?.f) && n.files[k.f] && !n.files[k.f].why && typeof k.why === 'string')
  if (!fresh.length) return null
  const at = new Date().toISOString()
  for (const k of fresh) Object.assign(n.files[k.f], { why: k.why, at, ...(k.hhmm ? { hhmm: k.hhmm } : {}), ...(k.by ? { by: k.by } : {}) })
  const last = n.files.every((x) => x.why)
  if (bodyOf) for (const m of n.msgs ?? []) if (m.bot === n.from && m.body && typeof m.body.text === 'string') m.body = bodyOf(m, n, fresh, last)
  if (last) { n.seenAt = at; if (n.files.every((x) => x.why === 'done')) n.doneAt = at }
  write(root, list)
  return { n, fresh, last }
}

// 967-1 (Roma, Telegram 1064: «Кнопка отложить: раскрывает список: отложить на 30 минут, на 01:00, на 04:00, на один день, на одну неделю,
// на один месяц»): the minutes a reminder may be put off by; anything else is refused.
const SNOOZE = [30, 60, 240, 1440, 10080, 43200]

/** An open notice by its id, or null. */
const find = (root, id) => read(root).find((x) => x.id === id && !x.seenAt) ?? null

/** When a reminder put off by `minutes` comes back — the moment itself, ms (1036-8: «через час» needs nobody's wall; `lib/main-agent-cron/reminders.mjs` keeps it so); a month is 30 days. Minutes outside SNOOZE → null. */
const snoozeAt = (minutes, now = new Date()) => (SNOOZE.includes(minutes) ? now.getTime() + minutes * 60_000 : null)

module.exports = { add, open, quietOpen, seen, seenQuiet, setMsg, moveMsg, markFiles, read, file, find, snoozeAt, KINDS, GROUPED, QUIET, KEEP, KEEP_QUIET, SNOOZE }
