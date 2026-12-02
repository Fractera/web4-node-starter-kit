// THE STATE OF THE CLAUDE ACCOUNT AN AGENT RUNS ON (node step 898-2) — ok · none · inactive · limit, by code, no model, no polling.
// Roma 3034 (2026-12-02): «вместо информации о том какая у него подписка будет показано окно аналогичное тому которое ты показываешь
// лимит исчерпан только здесь ты напишешь подписка неактивна».
// ✗ Measured 898-1 (Claude Code 2.1.334): `claude auth status` reads the credentials file, not the server — a dead token says
// `loggedIn: true`. Only a real call tells. So the state is NOTED where the node already sees a failure — a turn's StopFailure hook
// (`pulse.cjs`), a session's start screen (the agent kit's bridge), a `-p` worker's result — and cleared by the first good turn on that
// login. A press «Проверить» (898-4) is the only other check.
//   none     — no account where the agent may run (an own-only element with an empty folder; «Not logged in · Please run /login»)
//   inactive — an account Claude refuses (an expired or revoked sign-in; a subscription not accepted — payment, hold, org)
//   limit    — the subscription's limit is used up until its reset
// Record: `data/node/claude-state/<login>.json` { state, error, from, at, until } — login `node` (the node's own account: the main agent,
// the natives, elements on the node's subscription) or `own-<id>` (an element's own account). Outside git; no word of a session kept.
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const account = require('./claude-account.cjs')

const STATES = new Set(['none', 'inactive', 'limit'])
const LOGIN = /^(node|own-[a-z0-9][a-z0-9-]{0,39})$/
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/
const LIMIT_MS = 5 * 3600_000 // a limit noted with no reset time is believed for one 5-hour window

// Claude Code's own error kinds of a refused turn (its StopFailure hook; the strings are in its binary, 2.1.334).
const ERRORS = {
  rate_limit: 'limit',
  authentication_failed: 'inactive',
  oauth_org_not_allowed: 'inactive',
  billing_error: 'inactive',
  account_on_hold: 'inactive',
}

/** Claude Code's words → a state, or null. Inactive words are read before «Please run /login», which both screens may carry. */
function classify(text) {
  const t = String(text ?? '').replace(/\s+/g, ' ')
  if (/OAuth session expired|could not be refreshed|Failed to authenticate|OAuth token (?:has )?(?:expired|revoked)/i.test(t)) return 'inactive'
  if (/Not logged in|Please run \/login|Select login method/i.test(t)) return 'none'
  if (/hit your (?:\S+ ){0,2}limit|usage limit reached|limit reached\b.{0,40}reset/i.test(t)) return 'limit'
  return null
}

/** The state a refused turn means: Claude's error kind first, then its words. */
const ofError = (error, text) => ERRORS[String(error ?? '')] ?? classify(text)

/** The login an element's agent runs on now — the same key the pulse writes (`own-<id>` | `node`). */
function loginOf(root, id) {
  if (!ID.test(String(id ?? '')) || id === 'build') return 'node'
  // an own-only element with no account yet (`none`) is its own login too — its «Not logged in» never marks the node's account
  try { const a = account.accountOf(root, id); return a === 'own' || a === 'none' ? `own-${id}` : 'node' } catch { return 'node' }
}

const dir = (root) => path.join(root, 'data', 'node', 'claude-state')
const fileOf = (root, login) => path.join(dir(root), `${login}.json`)

/** Note a failure the node saw. `from` — who saw it (turn · start · worker · check). Returns the state written, or null. */
function note(root, login, state, { from = 'turn', error = null, until = null } = {}) {
  if (!LOGIN.test(String(login)) || !STATES.has(state)) return null
  const rec = { state, error: typeof error === 'string' && /^[a-z_]{1,40}$/.test(error) ? error : null, from: String(from).slice(0, 20), at: new Date().toISOString(), until: until && !Number.isNaN(Date.parse(until)) ? new Date(until).toISOString() : null }
  try {
    fs.mkdirSync(dir(root), { recursive: true })
    const f = fileOf(root, login)
    fs.writeFileSync(f + '.tmp', JSON.stringify(rec))
    fs.renameSync(f + '.tmp', f)
    return state
  } catch { return null }
}

/** Note from Claude Code's words (a screen, a `-p` result): the state found, or null when the words say nothing of the account. */
function noteText(root, login, text, from) {
  const state = classify(text)
  return state ? note(root, login, state, { from }) : null
}

/** A good turn (or a checked sign-in) on this login — the account works: the record goes. True when there was one. */
function clear(root, login) {
  if (!LOGIN.test(String(login))) return false
  try { fs.unlinkSync(fileOf(root, login)); return true } catch { return false }
}

function readRec(root, login) {
  try {
    const r = JSON.parse(fs.readFileSync(fileOf(root, login), 'utf8'))
    return r && STATES.has(r.state) ? r : null
  } catch { return null }
}

/** A limit is a wall only while its reset is ahead (the Pult's «stale» rule): `until`, else the login's measured limits, else 5 hours. */
function limitHolds(root, login, rec, now) {
  if (rec.until) return Date.parse(rec.until) > now
  try {
    const l = JSON.parse(fs.readFileSync(path.join(root, 'data', 'node', 'limits', `${login}.json`), 'utf8'))
    const full = [l?.fiveHour, l?.sevenDay].filter((x) => x && typeof x.used === 'number' && x.used >= 100 && x.resetsAt)
    if (full.length) return full.some((x) => Date.parse(x.resetsAt) > now)
  } catch { /* no measure */ }
  return now - Date.parse(rec.at) < LIMIT_MS
}

/**
 * The state of the account the agent `id` runs on. `build` — the main agent (the node's account).
 * @returns {{ state: 'ok' | 'none' | 'inactive' | 'limit', login: string | null, error: string | null, at: string | null, until: string | null }}
 */
function stateOf(root, id, { now = Date.now() } = {}) {
  if (id !== 'build' && ID.test(String(id ?? ''))) {
    let acc = 'node'
    try { acc = account.accountOf(root, id) } catch { /* the node's */ }
    // an element that runs only on its own account and has none: it cannot start — nothing to read from a turn
    if (acc === 'none') return { state: 'none', login: null, error: null, at: null, until: null }
  }
  const login = loginOf(root, id)
  const rec = readRec(root, login)
  // «none» on an own login is outdated the moment its folder holds a sign-in (made elsewhere — the panel's terminal, another phone)
  const signedSince = rec && rec.state === 'none' && login.startsWith('own-') && account.ownSignedIn(root, id)
  if (!rec || signedSince || (rec.state === 'limit' && !limitHolds(root, login, rec, now))) return { state: 'ok', login, error: null, at: null, until: null }
  return { state: rec.state, login, error: rec.error ?? null, at: rec.at ?? null, until: rec.until ?? null }
}

module.exports = { classify, ofError, loginOf, note, noteText, clear, stateOf, ERRORS }
