'use strict'
// CHECKLISTS OF LINKED CARDS (node step 945-1). Roma, 2026-12-10 (Telegram 239; verbatim in new-steps/945/945-intake.md): «это принцип
// связанных карточек … агент хочет предложить несколько карточек — вместо этого он должен предоставить чеклист … и будет выдавать по одной
// карточке в соответствии со степенью важности, в каждом следующем ответе будет возвращать чеклист, сколько из данных карточек уже пройдено,
// и создавать новую карточку»; his «Превосходно» (245) on the mock: ✅ done, 🔴 not yet, «шаг 3 из 4», «← сейчас» inside the card of the
// current step. A checklist is an asker's steps in their order (the first is the one the others need); a step's card names its checklist
// (`checklist` on the card, person-asks.cjs) and the step holds the card's id — so a step put in front later (a factory that died after its
// bots) renumbers nothing. A step turns ✅ only when its card closes by its check or the asker's «done» — never by «Отменить» or a drop
// (945 proof 8); a step done without a card (the asker did it itself, the node saw it done) is marked so. data/node/person-lists.json —
// outside git, the person's part. No model, no timer.
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const KEEP = 40
const STEPS_MAX = 12
const TITLE_MAX = 80
const STEP_MAX = 120
const ID = /^l[a-f0-9]{8}$/
const file = (root) => path.join(root, 'data', 'node', 'person-lists.json')

function read(root) {
  try { const a = JSON.parse(fs.readFileSync(file(root), 'utf8')); return Array.isArray(a) ? a : [] } catch { return [] }
}
function write(root, lists) {
  // an open checklist is never pushed out by closed ones
  const open = lists.filter((l) => !l.doneAt)
  const closed = lists.filter((l) => l.doneAt).slice(-Math.max(0, KEEP - open.length))
  const keep = lists.filter((l) => !l.doneAt || closed.includes(l))
  fs.mkdirSync(path.dirname(file(root)), { recursive: true })
  const tmp = `${file(root)}.${process.pid}.tmp`
  fs.writeFileSync(tmp, `${JSON.stringify(keep, null, 2)}\n`)
  fs.renameSync(tmp, file(root))
}
const clean = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '').slice(0, max)
const now = () => new Date().toISOString()
/** @param {string | { text?: string, key?: string | null, done?: boolean }} s */
function stepOf(s) {
  if (typeof s === 'string') return { text: clean(s, STEP_MAX) }
  return { text: clean(s?.text, STEP_MAX), ...(typeof s?.key === 'string' && s.key ? { key: s.key.slice(0, 60) } : {}), ...(s?.done ? { doneAt: now() } : {}) }
}
const finish = (l) => { if (l.steps.length && l.steps.every((s) => s.doneAt) && !l.doneAt) l.doneAt = now() }

/** A new checklist of `by`: a title and its steps in order. `key` — a node chain's own name (one open checklist per key and asker).
 * @param {string} root @param {{ by?: string, title?: unknown, steps?: unknown[], key?: string | null }} [o] */
function create(root, { by = 'build', title, steps = [], key = null } = {}) {
  const t = clean(title, TITLE_MAX)
  if (!t) throw new Error(`person-lists: a checklist has a title (1–${TITLE_MAX} characters)`)
  const st = (Array.isArray(steps) ? steps : []).map((s) => stepOf(/** @type {any} */ (s)))
  if (st.some((s) => !s.text)) throw new Error(`person-lists: every step has its words (1–${STEP_MAX} characters)`)
  if (st.length > STEPS_MAX) throw new Error(`person-lists: at most ${STEPS_MAX} steps`)
  const l = { id: `l${crypto.randomBytes(4).toString('hex')}`, by, ...(key ? { key } : {}), title: t, steps: st, at: now(), doneAt: null }
  finish(l)
  write(root, [...read(root), l])
  return l
}

const get = (root, id) => (ID.test(String(id)) ? read(root).find((l) => l.id === id) ?? null : null)
/** The open checklist of `by` with this key (a node chain), or null. */
const openKey = (root, by, key) => read(root).find((l) => !l.doneAt && l.by === by && l.key === key) ?? null
/** The open checklists of an asker (its own record). */
const openOf = (root, by) => read(root).filter((l) => !l.doneAt && l.by === by)

/** Change one checklist in place; the checklist is passed when every step is done. → fn's answer, or null when it is not there. */
function update(root, id, fn) {
  const lists = read(root)
  const l = lists.find((x) => x.id === id)
  if (!l) return null
  const out = fn(l)
  finish(l)
  write(root, lists)
  return out
}
const indexOf = (l, { n = null, key = null } = {}) => (n != null ? (Number.isInteger(n) && n >= 1 && n <= l.steps.length ? n - 1 : -1) : key ? l.steps.findIndex((s) => s.key === key && !s.doneAt) : -1)

/** A chain grows: an undone step with the same key IS that step; `first` puts a new one in front. → its index, or -1.
 * @param {string} root @param {string} id @param {{ text?: string, key?: string | null, first?: boolean, done?: boolean }} [o] */
function addStep(root, id, { text, key = null, first = false, done = false } = {}) {
  return update(root, id, (l) => {
    if (l.doneAt) return -1
    const i = key ? l.steps.findIndex((s) => s.key === key && !s.doneAt) : -1
    if (i >= 0) return i
    if (l.steps.length >= STEPS_MAX) return -1
    const s = stepOf({ text, key, done })
    if (!s.text) return -1
    if (first) { l.steps.unshift(s); return 0 }
    l.steps.push(s)
    return l.steps.length - 1
  }) ?? -1
}

/** The card of a step (`n` from 1, or the undone step with `key`). → true when attached.
 * @param {string} root @param {string} id @param {{ n?: number | null, key?: string | null, card?: string }} [o] */
function attach(root, id, { n = null, key = null, card } = {}) {
  return update(root, id, (l) => {
    const i = indexOf(l, { n, key })
    if (i < 0 || l.doneAt || l.steps[i].doneAt || !/^[a-f0-9]{8}$/.test(String(card))) return false
    l.steps[i].card = card
    return true
  }) === true
}

/** A step done without a card. → true when marked.
 * @param {string} root @param {string} id @param {{ n?: number | null, key?: string | null }} [o] */
function stepDone(root, id, { n = null, key = null } = {}) {
  return update(root, id, (l) => {
    const i = indexOf(l, { n, key })
    if (i < 0 || l.steps[i].doneAt) return false
    l.steps[i].doneAt = now()
    return true
  }) === true
}

/** Drop a step nobody waits for any more (a node chain whose card went away for good). */
function dropStep(root, id, key) {
  return update(root, id, (l) => {
    const before = l.steps.length
    l.steps = l.steps.filter((s) => !(s.key === key && !s.doneAt && !s.card))
    if (l.steps.length === 0) l.doneAt = now()
    return l.steps.length !== before
  }) === true
}

/** The card closed: `done` (by its check or the asker's «done») → its step ✅; otherwise (dropped, cancelled) the step waits for a new card.
 * → { list, index, complete } or null when the card is in no checklist. */
function cardClosed(root, cardId, { done = true } = {}) {
  const lists = read(root)
  const l = lists.find((x) => !x.doneAt && x.steps.some((s) => s.card === cardId))
  if (!l) return null
  const i = l.steps.findIndex((s) => s.card === cardId)
  if (done) l.steps[i].doneAt = now()
  else delete l.steps[i].card
  finish(l)
  write(root, lists)
  return { list: l, index: i, complete: !!l.doneAt }
}

/** What a card shows: its checklist's title, its place, every step ✅ or not. null — a lone card. */
function view(root, card, all = null) {
  if (!card?.checklist) return null
  const l = (all ?? read(root)).find((x) => x.id === card.checklist)
  const i = l ? l.steps.findIndex((s) => s.card === card.id) : -1
  if (!l || i < 0) return null
  return { id: l.id, title: l.title, step: i + 1, of: l.steps.length, steps: l.steps.map((s) => ({ text: s.text, done: !!s.doneAt })) }
}

/** For the queue: where each card stands — its checklist's time and its step — so the cards of one checklist come in its order. */
function places(root) {
  const m = new Map()
  for (const l of read(root)) l.steps.forEach((s, i) => { if (s.card && !s.doneAt) m.set(s.card, { at: l.at, i }) })
  return m
}

module.exports = { create, get, openKey, openOf, addStep, attach, stepDone, dropStep, cardClosed, view, places, read, file, STEPS_MAX, ID }
