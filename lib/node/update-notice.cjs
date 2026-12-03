'use strict'
// A NEW FRACTERA RELEASE — SAID ONCE, AND THE PERSON'S REFUSAL KEPT WITH ITS DATE (node step 902-4). Roma, 2026-12-03, Telegram 3118: «в начале
// сессии проверять вышло ли новое обновление и коротко уведомлять … если хотите можем сейчас получить это обновление. Это займёт около 10
// минут … если пользователь скажет … не буду я ничего ставить … не предлагать обновления в течение одного месяца. Затем мягко спросить … за
// этот месяц вышло около 30 новых обновлений … каждый отказ фиксировать с датами». The shape agreed in 3119/3122: only the MAIN agent says it
// (one act for the whole node, the architect decides), with no model — `npm run person` at the session's start calls `check`, prints one line
// per release at most once, and the agent passes it on. A release marked `security` in RELEASE.json comes through even in the silence.
// The source is the node's own fork (`origin` main) — where the node updates from; one `git fetch` of a few kilobytes, no timer, no polling.
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const SILENCE_DAYS = 30
const DAY = 24 * 3600 * 1000
const state = (root) => path.join(root, 'data', 'node', 'update-notice.json')
const PERSON_PART = (root) => path.join(root, 'data', 'main-agent', 'CLAUDE.user.md')
const MARK = '<!-- 902: Fractera update notices, written by `npm run updates` -->'

function read(root) {
  try { const s = JSON.parse(fs.readFileSync(state(root), 'utf8')); return { told: Array.isArray(s.told) ? s.told : [], refusals: Array.isArray(s.refusals) ? s.refusals : [], askedAgain: s.askedAgain ?? null } } catch { return { told: [], refusals: [], askedAgain: null } }
}
function write(root, s) {
  fs.mkdirSync(path.dirname(state(root)), { recursive: true })
  fs.writeFileSync(state(root), `${JSON.stringify(s, null, 2)}\n`)
}

/** «1.3.12» > «1.3.9» */
function newer(a, b) {
  const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number)
  for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0) }
  return false
}

const git = (root, args, timeout = 20000) => execFileSync('git', args, { cwd: root, encoding: 'utf8', timeout, stdio: ['ignore', 'pipe', 'ignore'] })

/** What the fork offers: `{ version, notes, security, since }` or null (no network, no fork). `count(sinceIso)` — releases after a date. */
function remote(root, { fetch = true } = {}) {
  try {
    if (fetch) git(root, ['fetch', '-q', 'origin', 'main'])
    const rel = JSON.parse(git(root, ['show', 'FETCH_HEAD:RELEASE.json']))
    return { version: String(rel.version), notes: rel.notes ?? {}, security: rel.security === true }
  } catch { return null }
}
function releasesSince(root, iso) {
  try { return git(root, ['log', `--since=${iso}`, '--format=%H', 'FETCH_HEAD', '--', 'RELEASE.json']).split('\n').filter(Boolean).length } catch { return null }
}
function local(root) {
  try { return String(JSON.parse(fs.readFileSync(path.join(root, 'RELEASE.json'), 'utf8')).version) } catch { return '0' }
}

/**
 * The line for the session's start, or null. Marks a release told once. `{ kind: 'new'|'security'|'ask-again', version, notes, count? }`
 * @param {string} root @param {{ now?: number, offer?: {version:string,notes:any,security:boolean}|null, since?: (iso:string)=>number|null }} [o]
 */
function check(root, { now = Date.now(), offer, since } = {}) {
  const r = offer === undefined ? remote(root) : offer
  if (!r || !newer(r.version, local(root))) return null
  const s = read(root)
  const last = s.refusals[s.refusals.length - 1] ?? null
  const silent = last && now - Date.parse(last.at) < SILENCE_DAYS * DAY
  if (silent) {
    if (!r.security || s.told.includes(r.version)) return null
    s.told.push(r.version); write(root, s)
    return { kind: 'security', version: r.version, notes: r.notes }
  }
  if (last && (!s.askedAgain || Date.parse(s.askedAgain) < Date.parse(last.at))) {
    const count = (since ?? ((iso) => releasesSince(root, iso)))(last.at)
    s.askedAgain = new Date(now).toISOString(); if (!s.told.includes(r.version)) s.told.push(r.version); write(root, s)
    return { kind: 'ask-again', version: r.version, notes: r.notes, count, refusedAt: last.at, refusals: s.refusals.length }
  }
  if (s.told.includes(r.version)) return null
  s.told.push(r.version); write(root, s)
  return { kind: 'new', version: r.version, notes: r.notes }
}

/** The person said «не беспокой»: the refusal with its date, and one line for the agent in their part of the instruction. */
function refuse(root, { now = Date.now() } = {}) {
  const s = read(root)
  const at = new Date(now).toISOString()
  s.refusals.push({ at })
  write(root, s)
  const until = new Date(now + SILENCE_DAYS * DAY).toISOString().slice(0, 10)
  const dates = s.refusals.map((x) => x.at.slice(0, 10)).join(', ')
  const line = `${MARK}\n- Fractera update notices: the person refused them (${dates}); silent until ${until}, then one soft question with the count of releases. A «security» release still comes once.`
  try {
    const was = fs.existsSync(PERSON_PART(root)) ? fs.readFileSync(PERSON_PART(root), 'utf8') : ''
    const re = new RegExp(`${MARK.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n[^\\n]*`)
    fs.mkdirSync(path.dirname(PERSON_PART(root)), { recursive: true })
    fs.writeFileSync(PERSON_PART(root), re.test(was) ? was.replace(re, line) : `${was.replace(/\s*$/, '')}\n\n${line}\n`)
  } catch { /* the state file is the truth */ }
  return { until, refusals: s.refusals.length }
}

/** The line `npm run person` prints for the agent (English instruction; the agent speaks the person's language). */
function lineFor(n, lang = 'ru') {
  if (!n) return null
  const notes = (n.notes?.[lang] ?? n.notes?.en ?? []).slice(0, 3).map((x) => `«${x}»`).join(' ')
  const how = 'say «поставь обновление Fractera» to run it (about 10 minutes); «не беспокой» → npm run updates -- refuse'
  if (n.kind === 'ask-again') return `===UPDATE_ASK_AGAIN=== Fractera ${n.version} — the person refused update notices on ${n.refusedAt.slice(0, 10)} (refusal ${n.refusals}); since then ${n.count ?? 'several'} release(s). In your first answer ask ONCE, softly: install now or keep silent? Main points: ${notes}. ${how}`
  if (n.kind === 'security') return `===UPDATE_SECURITY=== Fractera ${n.version} carries a security fix — say it once even in the silence the person asked for: ${notes}. ${how}`
  return `===UPDATE_NEW=== Fractera ${n.version} is out. Tell the person in your first answer, in two lines: the main points ${notes}; install now (about 10 minutes) or any time by the words «поставь обновление Fractera». Say whether it needs anything from them. ${how}`
}

module.exports = { check, refuse, lineFor, newer, read, state, SILENCE_DAYS }
