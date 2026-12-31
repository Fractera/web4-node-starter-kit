#!/usr/bin/env node
// THE LOCKS OF THE ROLE PACKS (node step 993-4; Roma, 2026-12-20, Telegram 3266: «ты сам должен защитить нашу новую инструкцию»).
// `npm run check:packs`, in `prebuild`. Every pack named in `lib/instructions/element-v2/locks.json` — today the router — is held by
// code, never by memory:
//   · ceiling  — the pack's bytes (UTF-8, LF line ends) never above its hard ceiling;
//   · ratchet  — never above the last step of its ratchet; a step is lower than the one before it, or a raise with the date, who decided
//                and their words (the bench lowers the ratchet by itself when a smaller text passes);
//   · history  — no dates, message or step numbers, the owner's name, tombstones or «previously» lines: history lives in git and in the
//                step documents, never in the text a model reads at every start («…» quotes stay: the router's examples use them);
//   · form     — its schema is one the reader of a decision understands (lib/agent-kit/router-run.cjs `fit`): one type a field, and nothing
//                required that may be null — null is «no such field» there, and a required field that is missing throws the whole answer away;
//   · receipt  — the pack and its schema are the very texts its bench passed: their sha256 equal the receipt's, and every case set the
//                lock names passed whole, with no fewer cases than its floor. The receipt is written only by scripts/router-bench.mjs.
// Reads only files in git (never data/), so it runs the same on this computer, on a server and in a fresh clone.
//   node scripts/check-packs.mjs [--dir <a folder with locks.json and the packs>]   — --dir is for the negative controls.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const dirArg = args.indexOf('--dir') >= 0 ? args[args.indexOf('--dir') + 1] : null
const DIR = dirArg ?? join(ROOT, 'lib', 'instructions', 'element-v2')

export const text = (file) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
export const sha = (t) => createHash('sha256').update(t).digest('hex')
export const bytes = (t) => Buffer.byteLength(t, 'utf8')

// What history looks like inside a pack. Each pattern has its reason; a match is a refusal.
export const HISTORY = [
  [/\b(19|20)\d\d-[01]\d-[0-3]\d\b/, 'a date'],
  [/\b\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(19|20)\d\d\b/i, 'a date'],
  [/\b\d{1,2}\s+(январ|феврал|март|апрел|ма[йя]|июн|июл|август|сентябр|октябр|ноябр|декабр)/i, 'a date'],
  [/\b(Telegram|msg|message)\s*#?\d{2,}\b/i, 'a message number'],
  // JS \b knows only Latin letters: a Cyrillic word is bounded by look-arounds over \p{L}.
  [/(?<![\p{L}\p{N}])сообщени[еяию]\s*№?\s*\d{2,}/iu, 'a message number'],
  [/(?<![\p{L}\p{N}])(step|шаг[а-я]*)\s+\d{2,}/iu, 'a step number'],
  [/\b\d{3,4}-(\d{1,2}|R)\b/, 'a step number'],
  [/(?<![\p{L}\p{N}])(Roma|Рома|Ромы|Роме|Рому|Ромой|Bolshiyanov)(?![\p{L}\p{N}])/u, 'the owner\'s name'],
  [/🪦|~~/, 'a tombstone or a strike-through'],
  [/\b(previously|formerly|was replaced|earlier version|deprecated|no longer(?! than))\b/i, 'a history word'],
]

/** What the reader of a decision cannot read in a form → a list of lines. ✗ 1015: `"type": ["string", "null"]`, required — 82 answers of 92 were thrown away whole, and the bench said only «no decision». */
export function formProblems(s, at = 'the form') {
  if (!s || typeof s !== 'object') return []
  const own = Array.isArray(s.type) ? [`${at}: a list of types`] : s.type === 'null' || (Array.isArray(s.enum) && s.enum.includes(null)) ? [`${at}: null`] : []
  return [...own, ...Object.entries(s.properties ?? {}).flatMap(([k, v]) => formProblems(v, `${at === 'the form' ? '' : `${at}.`}${k}`)), ...(s.items ? formProblems(s.items, `${at === 'the form' ? '' : at}[]`) : [])]
}

/** Every problem of one pack under its lock → a list of lines (empty = held). */
export function checkPack(dir, name, lock) {
  const problems = []
  const file = join(dir, name)
  if (!existsSync(file)) return [`${name}: the pack is missing`]
  const t = text(file)
  const size = bytes(t)
  if (!(lock.ceiling > 0)) problems.push(`${name}: the lock has no ceiling`)
  else if (size > lock.ceiling) problems.push(`${name}: ${size} bytes, above the ceiling of ${lock.ceiling}`)
  const steps = Array.isArray(lock.ratchet) ? lock.ratchet : []
  if (!steps.length) problems.push(`${name}: the lock has no ratchet`)
  for (const [i, s] of steps.entries()) {
    if (!(s.bytes > 0) || !s.at) { problems.push(`${name}: ratchet step ${i + 1} without bytes or a date`); continue }
    if (i === 0) continue
    const prev = steps[i - 1].bytes
    if (s.bytes > prev && !(s.raise && String(s.raise.by ?? '').trim() && String(s.raise.words ?? '').trim())) {
      problems.push(`${name}: ratchet step ${i + 1} goes up (${prev} → ${s.bytes}) without a raise naming who decided and their words`)
    }
  }
  const top = steps.length ? steps[steps.length - 1].bytes : 0
  if (top && size > top) problems.push(`${name}: ${size} bytes, above its ratchet of ${top} — a text only grows by a raise with the decider's words`)
  for (const [i, line] of t.split('\n').entries()) {
    for (const [re, why] of HISTORY) if (re.test(line)) { problems.push(`${name}, line ${i + 1}: ${why} — history lives in git: «${line.trim().slice(0, 60)}»`); break }
  }
  const rFile = lock.receipt ? join(dir, lock.receipt) : null
  if (!rFile || !existsSync(rFile)) return [...problems, `${name}: no receipt of its bench (${lock.receipt ?? 'none named'}) — run scripts/router-bench.mjs on every set`]
  let r = null
  try { r = JSON.parse(text(rFile)) } catch { return [...problems, `${name}: the receipt is not JSON`] }
  if (r.hash !== sha(t)) problems.push(`${name}: the text is not the one its bench passed — run the bench on every set, it writes the receipt`)
  if (lock.schema) {
    const sFile = join(dir, lock.schema)
    if (!existsSync(sFile)) problems.push(`${name}: its schema ${lock.schema} is missing`)
    else if (r.schema !== sha(text(sFile))) problems.push(`${name}: the schema ${lock.schema} is not the one its bench passed — run the bench`)
    if (existsSync(sFile)) { let form = null; try { form = JSON.parse(text(sFile)) } catch { problems.push(`${name}: the schema ${lock.schema} is not JSON`) } for (const p of formProblems(form)) problems.push(`${name}: ${lock.schema}, ${p} — one type a field; what may be missing is not required and is left out`) }
  }
  for (const [set, floor] of Object.entries(lock.sets ?? {})) {
    const e = r.sets?.[set]
    if (!e) { problems.push(`${name}: the set ${set} has not passed on this text — run the bench with it`); continue }
    if (!(e.cases >= floor)) problems.push(`${name}: the set ${set} had ${e.cases ?? 0} cases, its floor is ${floor} — cases are never removed to pass`)
    if (e.passed !== e.cases) problems.push(`${name}: the set ${set} passed ${e.passed ?? 0} of ${e.cases ?? 0} — a receipt is for a whole pass only`)
  }
  return problems
}

/** The lines of a text that carry history (see HISTORY) → how many. */
export function historyLines(t) {
  return t.split('\n').filter((line) => HISTORY.some(([re]) => re.test(line))).length
}

/** 993-8 (Roma 2026-12-21, Telegram 3411: «Проработать так чтобы теперь инструкции не раздавались»): every other text a model reads at a
 *  start — the soul, the secretary's and the builder's packs, the element's instruction — is held without a bench: a ceiling, a ratchet of
 *  bytes, and a ratchet of its history lines (old texts still carry some; their count only goes down). A step up — a raise with the
 *  decider's words, as for a pack. `rel` — from the core's root. */
export function checkText(root, rel, lock) {
  const problems = []
  const file = join(root, rel)
  if (!existsSync(file)) return [`${rel}: the text is missing`]
  const t = text(file)
  const size = bytes(t)
  const hist = historyLines(t)
  if (!(lock.ceiling > 0)) problems.push(`${rel}: the lock has no ceiling`)
  else if (size > lock.ceiling) problems.push(`${rel}: ${size} bytes, above the ceiling of ${lock.ceiling}`)
  const steps = Array.isArray(lock.ratchet) ? lock.ratchet : []
  if (!steps.length) return [...problems, `${rel}: the lock has no ratchet`]
  for (const [i, st] of steps.entries()) {
    if (!(st.bytes > 0) || !st.at || !(st.history >= 0)) { problems.push(`${rel}: ratchet step ${i + 1} without bytes, history or a date`); continue }
    if (i === 0) continue
    const prev = steps[i - 1]
    const up = st.bytes > prev.bytes || st.history > prev.history
    if (up && !(st.raise && String(st.raise.by ?? '').trim() && String(st.raise.words ?? '').trim())) {
      problems.push(`${rel}: ratchet step ${i + 1} goes up (${prev.bytes} B/${prev.history} → ${st.bytes} B/${st.history}) without a raise naming who decided and their words`)
    }
  }
  const top = steps[steps.length - 1]
  if (size > top.bytes) problems.push(`${rel}: ${size} bytes, above its ratchet of ${top.bytes} — a text only grows by a raise with the decider's words`)
  if (hist > top.history) problems.push(`${rel}: ${hist} lines of history, above its ratchet of ${top.history} — history lives in git and the step documents`)
  return problems
}

/** All packs of a folder → { problems, held }. */
export function checkAll(dir = DIR) {
  const lFile = join(dir, 'locks.json')
  if (!existsSync(lFile)) return { problems: ['locks.json is missing'], held: [] }
  let locks
  try { locks = JSON.parse(text(lFile)) } catch { return { problems: ['locks.json is not JSON'], held: [] } }
  const problems = []
  const held = []
  for (const [name, lock] of Object.entries(locks.packs ?? {})) {
    const p = checkPack(dir, name, lock)
    problems.push(...p)
    if (!p.length) held.push(`${name} ${bytes(text(join(dir, name)))}/${lock.ratchet.at(-1).bytes} B (ceiling ${lock.ceiling}), sets ${Object.keys(lock.sets ?? {}).join(' + ')}`)
  }
  // 993-8: the texts without a bench — paths from the core's root (a test folder passes `--dir` and its own root)
  const root = locks.root === '.' ? dir : ROOT
  for (const [rel, lock] of Object.entries(locks.texts ?? {})) {
    const p = checkText(root, rel, lock)
    problems.push(...p)
    if (!p.length) { const t = text(join(root, rel)); held.push(`${rel.split('/').pop()} ${bytes(t)}/${lock.ratchet.at(-1).bytes} B, history ${historyLines(t)}/${lock.ratchet.at(-1).history}`) }
  }
  return { problems, held }
}

if (process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1])) { // a linked folder: never silently green
  const { problems, held } = checkAll()
  if (problems.length) {
    for (const p of problems) console.log(`✗ ${p}`)
    console.log('===PACKS_FAIL===')
    process.exit(1)
  }
  console.log(`===PACKS_OK=== ${held.join(' · ')}`)
}
