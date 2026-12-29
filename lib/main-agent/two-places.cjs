// THE TABLE OF TWO PLACES IN A PLAN (core step 1036; Roma, 2026-12-29, Telegram 5905, 5939): the server stands in one place, the element's person
// lives in another, and time, place and things part them. Every plan says of each fact it rests on whose it is and by which road it comes:
//
//   ## Two places
//   | What is needed | Whose it is | By which road it comes |
//   |---|---|---|
//   | the hour of the reminder | the person's | the zone they confirmed, `zone.json`; none → ask |
//
// or, when nothing of the person's side is used, one line: «Nothing of the person's side is used — <why>».
// One reading for both locks: the plan of an element (`plan-gate.cjs`, assess) and a step of the core (`scripts/check-steps.mjs`).
'use strict'

const HEAD = '| What is needed | Whose it is | By which road it comes |'
const NOTHING = "Nothing of the person's side is used"
/** The heading of the table: «## Two places», «## 2. The two places (…)», «## Два места». */
const TITLE = /^#{2,4}\s+(?:\d+[.)]?\s*)?(?:the\s+)?(?:two places|два места)\b/i
const TITLE_RU = /^#{2,4}\s+(?:\d+[.)]?\s*)?два места(?:\s|$|[.:(—-])/i
/** One line instead of the table; its reason is words, not a dash alone. */
const LINE = /nothing of the person[’']s side is used\s*[—–:-]+\s*\S.{7,}|ничего со стороны человека не берётся\s*[—–:-]+\s*\S.{7,}/i
/** Whose a fact is, in words: «yes», a dash or a question mark names nobody. */
const NOBODY = /^(?:yes|no|n\/a|none|unknown|да|нет|неизвестно|[\s?.…—–-]*)$/i

const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())

/** Does this plan say whose each fact is? `{ ok: true, rows }` · `{ ok: true, nothing: true }` · `{ ok: false, why }`. */
function read(text) {
  const lines = String(text ?? '').replace(/\r\n/g, '\n').split('\n')
  if (lines.some((l) => LINE.test(l))) return { ok: true, rows: 0, nothing: true }
  const at = lines.findIndex((l) => TITLE.test(l) || TITLE_RU.test(l))
  if (at < 0) return { ok: false, why: `no table «## Two places» (${HEAD}), and no line «${NOTHING} — <why>»` }
  const end = lines.findIndex((l, i) => i > at && /^#{1,4}\s/.test(l))
  const rows = lines.slice(at + 1, end < 0 ? undefined : end).filter((l) => l.trim().startsWith('|')).map(cells)
  const body = rows.slice(1).filter((c) => !c.every((x) => /^:?-{2,}:?$/.test(x)))
  if (!body.length) return { ok: false, why: 'the table «## Two places» has no rows' }
  const poor = body.find((c) => c.length < 3 || c.slice(0, 3).some((x) => x.length < 2) || NOBODY.test(c[1]))
  if (poor) return { ok: false, why: `a row of «## Two places» does not say what, whose and by which road: «${poor.join(' | ').slice(0, 120)}»` }
  return { ok: true, rows: body.length, nothing: false }
}

module.exports = { read, HEAD, NOTHING }
