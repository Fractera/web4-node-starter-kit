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
const TEXT_MAX = 1500
// `load` stays a notice until its own action card exists (893-5 deviation: «Усыпить» / «Не трогать» is a step of its own); `account` already
// has its card in the Pult (833-2) and is never kept here.
const KINDS = new Set(['reminder', 'memory', 'work', 'missed', 'load', 'bot', 'admin', 'battery'])
// 933-fix (fractera.ai's report via Roma, 2026-12-09: «закрывай одну — закрывались все уведомления связанные с батареей»): a signal that
// repeats — the battery, the load — is ONE card per element: a new one replaces the open one, and «Понятно» closes the whole group.
// Measured on this node: 50 of 50 kept notices were open battery cards, one a minute while Telegram was unreachable.
const GROUPED = new Set(['battery', 'load'])
const file = (root) => path.join(root, 'data', 'node', 'notices.json')

function read(root) {
  try { const a = JSON.parse(fs.readFileSync(file(root), 'utf8')); return Array.isArray(a) ? a : [] } catch { return [] }
}
function write(root, list) {
  fs.mkdirSync(path.dirname(file(root)), { recursive: true })
  const tmp = `${file(root)}.tmp`
  fs.writeFileSync(tmp, `${JSON.stringify(list.slice(-KEEP), null, 2)}\n`)
  fs.renameSync(tmp, file(root))
}

/** Keep a notice the core's bot sent. `load` / `account` and empty words are not kept (null).
 * @param {string} root @param {{ kind?: string, from?: string, who?: string | null, text?: string }} [n] */
function add(root, { kind, from, who = null, text } = {}) {
  const t = typeof text === 'string' ? text.trim().slice(0, TEXT_MAX) : ''
  if (!t || !KINDS.has(kind) || typeof from !== 'string' || !from) return null
  const item = { id: crypto.randomBytes(4).toString('hex'), at: new Date().toISOString(), from, who: typeof who === 'string' ? who : null, kind, text: t, seenAt: null }
  const list = read(root)
  if (GROUPED.has(kind)) for (const x of list) if (!x.seenAt && x.kind === kind && x.from === from) { x.seenAt = item.at; x.replacedBy = item.id }
  write(root, [...list, item])
  return item
}

/** Notices the person has not marked «Понятно», newest first. */
const open = (root) => read(root).filter((n) => !n.seenAt).reverse()

/** The person pressed «Понятно»: marked once; an unknown or already seen id → null. `from` limits it to one element's own notices.
 * @param {string} root @param {string} id @param {{ from?: string | null }} [o] */
function seen(root, id, { from = null } = {}) {
  const list = read(root)
  const n = list.find((x) => x.id === id && !x.seenAt && (!from || x.from === from))
  if (!n) return null
  n.seenAt = new Date().toISOString()
  if (GROUPED.has(n.kind)) for (const x of list) if (!x.seenAt && x.kind === n.kind && x.from === n.from) x.seenAt = n.seenAt
  write(root, list)
  return n
}

module.exports = { add, open, seen, read, file, KINDS, GROUPED }
