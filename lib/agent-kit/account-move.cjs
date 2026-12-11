'use strict'
// «THE CONVERSATION GOES ON UNDER THE NEW ACCOUNT» — the person's own answer, kept until Claude Code asks for it (node step 944-7). Roma,
// 2026-12-10 (Telegram 296): a switch of the account in the Pult hung on Claude Code's terminal question «This session belongs to another
// account» — «Значит … функциями должны все это переключить?». The switch form says the question in plain words before the press («the
// conversation goes on under the new account, and it will see the whole history, the files the agent read included»); the press is the
// answer, kept here as from → to for that login, and the node gives exactly this answer in the terminal when the question stands there
// («Continue, and don't ask again for A → B»). Never an answer the person did not give: another pair of accounts, an older switch, a login
// changed in a terminal → the question goes to the person as a card. Only e-mails are kept, never a token. data/node/account-moves.json.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const AGREED_MS = 30 * 24 * 60 * 60 * 1000 // sleeping agents on that login meet the question at their next start
const PENDING_MS = 60 * 60 * 1000
const EMAIL = /^[^\s@]+@[^\s@]+$/
const file = (root) => path.join(root, 'data', 'node', 'account-moves.json')

function read(root) {
  try { const j = JSON.parse(fs.readFileSync(file(root), 'utf8')); return j && typeof j === 'object' ? j : {} } catch { return {} }
}
function write(root, j) {
  fs.mkdirSync(path.dirname(file(root)), { recursive: true })
  const tmp = `${file(root)}.${process.pid}.tmp`
  fs.writeFileSync(tmp, `${JSON.stringify(j, null, 2)}\n`)
  fs.renameSync(tmp, file(root))
}
const norm = (e) => String(e ?? '').trim().toLowerCase()

/** The login an agent runs on: `build` for the node's account, the element's id for its own (as claude-login-door's loginKey). */
function keyOf(root, id) {
  if (id === 'build') return 'build'
  try { return require('./claude-account.cjs').accountOf(root, id) === 'node' ? 'build' : id } catch { return 'build' }
}

/** The e-mail of the account a login runs on now — the node's own ~/.claude.json, or the element's own Claude home; null — not known. */
function emailOf(root, key) {
  if (key !== 'build') { try { return require('./claude-account.cjs').ownEmail(root, key) || null } catch { return null } }
  try {
    const e = JSON.parse(fs.readFileSync(path.join(process.env.CLAUDE_CONFIG_DIR || os.homedir(), '.claude.json'), 'utf8')).oauthAccount?.emailAddress
    return typeof e === 'string' && EMAIL.test(e) ? e : null
  } catch { return null }
}

/** The switch form opened: from which account this login leaves (kept for an hour, until the new sign-in is proven). */
function open(root, key, from) {
  if (!EMAIL.test(String(from ?? ''))) return null
  const j = read(root)
  j[key] = { ...(j[key] ?? {}), pending: { from, at: Date.now() } }
  write(root, j)
  return from
}

/** The person pressed «Войти» under the sentence, and the node proved the new sign-in: the conversations on this login move from → to.
 * Nothing when the account is the same. → the agreement or null. */
function agree(root, key, to) {
  const j = read(root)
  const p = j[key]?.pending
  if (!p || Date.now() - p.at > PENDING_MS || !EMAIL.test(String(to ?? '')) || norm(p.from) === norm(to)) {
    if (p) { delete j[key].pending; write(root, j) }
    return null
  }
  j[key] = { agreed: { from: p.from, to, at: Date.now() } }
  write(root, j)
  return j[key].agreed
}

/** Did the form's sign-in give the account it was leaving? (the browser was still signed in to it) */
function sameAccount(root, key, to) {
  const p = read(root)[key]?.pending
  return !!p && Date.now() - p.at <= PENDING_MS && EMAIL.test(String(to ?? '')) && norm(p.from) === norm(to)
}

/** Did the person agree to move this agent's conversations TO this account (Claude Code's second «Continue this session as B?»)? */
function consentTo(root, id, to) {
  const a = read(root)[keyOf(root, id)]?.agreed
  return !!a && Date.now() - a.at < AGREED_MS && !!to && norm(a.to) === norm(to)
}

/** Did the person agree to exactly this move on the agent's login? */
function consentFor(root, id, from, to) {
  const a = read(root)[keyOf(root, id)]?.agreed
  return !!a && Date.now() - a.at < AGREED_MS && norm(a.from) === norm(from) && norm(a.to) === norm(to) && !!from && !!to
}

module.exports = { open, agree, sameAccount, consentTo, consentFor, emailOf, keyOf, file, AGREED_MS }
