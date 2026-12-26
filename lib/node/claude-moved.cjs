'use strict'
// THE CLAUDE ACCOUNT CHANGED — THE PERSONAL HQ IS TOLD (core step 1015; Roma, 2026-12-26, Telegram 4873: «В ленте чата после смены подписки можешь сразу вызвать проверку браузера и сообщить ему»; the drawing — 4888, 4907).
// The person's Chrome answers to ONE Claude account, so after another sign-in the browser may be silent or be another one. The core knows the moment of the change and nothing more: it says so to the HQ's door
// (`POST /api/hq {do:'account'}`, no account in it); the HQ asks «Браузер» and words the message in its own bot. Told only when the login that changed is the one «Браузер» runs on, and once for one account.
// Two moments: the sign-in proven by the switch form, and Claude Code's own question «This session belongs to another account» after a /login typed in a terminal. No model, no timer.
const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

const fileOf = (root) => path.join(root, 'data', 'node', 'claude-moved.json')
const markOf = (email) => crypto.createHash('sha256').update(String(email).trim().toLowerCase()).digest('hex').slice(0, 16)
const read = (root) => { try { const j = JSON.parse(fs.readFileSync(fileOf(root), 'utf8')); return j && typeof j === 'object' ? j : {} } catch { return {} } }

/**
 * @param {string} root @param {string} service — whose sign-in it was @param {string | null | undefined} email — the account it gave; its short hash alone is kept
 * @param {{ browser?: () => string | null, loginOf?: (root: string, id: string) => string, hq?: { read: Function, call: Function } }} [io]
 * @returns {Promise<{ told: boolean, why?: 'no-email' | 'no-browser' | 'other-login' | 'no-hq' | 'already' | 'silent' }>}
 */
async function tell(root, service, email, { browser = () => require('./element-call-key.cjs').whoGives('browser-gate', {}), loginOf = require('../agent-kit/claude-state.cjs').loginOf, hq = require('./hq.cjs') } = {}) {
  if (!/^[^\s@]+@[^\s@]+$/.test(String(email ?? ''))) return { told: false, why: 'no-email' }
  const id = browser()
  if (!id) return { told: false, why: 'no-browser' }
  const login = loginOf(root, service)
  if (loginOf(root, id) !== login) return { told: false, why: 'other-login' }
  const to = hq.read(root)?.id
  if (!to) return { told: false, why: 'no-hq' }
  const all = read(root), mark = markOf(email)
  if (all[login]?.mark === mark) return { told: false, why: 'already' }
  // kept before the call: several sessions of one login ask their question in the same second
  const put = (rec) => { fs.mkdirSync(path.dirname(fileOf(root)), { recursive: true }); fs.writeFileSync(fileOf(root), `${JSON.stringify({ ...read(root), [login]: rec }, null, 2)}\n`) }
  put({ mark, at: new Date().toISOString() })
  const r = await hq.call(root, to, { do: 'account' })
  if (r?.status === 200 && r.json?.ok) return { told: true }
  put(all[login])
  return { told: false, why: 'silent' }
}

module.exports = { tell, fileOf }
