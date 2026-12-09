'use strict'
// IS THIS BOT ALIVE? — ASKED OF TELEGRAM, NEVER OF A FILE (node step 942). Roma, 2026-12-09 (Telegram 166, 168): his Telegram account was
// stolen, he deleted every old bot — the node went on saying «фабрика готова» and «1 activated» about bots Telegram no longer knew, and a
// person pressing «Получить Telegram-бота» met Telegram's «Вы не состоите в чате…». «Мне нужно чтобы никогда подобные проблемы не
// оставались непонятными.» A token in a file proves nothing; only Telegram's own answer to getMe does:
//   alive  — getMe ok (its username, and whether it may manage bots);
//   dead   — 401 or 404: the token was reset or the bot deleted; final, a reset token never comes back;
//   silent — no answer, a network error, anything else: NEVER «dead» (a cut cable must not erase a working bot).
// The answer is kept a short while (alive 5 min, dead 1 h) so a poll of the panel costs a file read; the key is a hash of the token —
// the token itself is never written, logged or answered. Asked only on a press or an open (CLAUDE.md §6: no timer nobody ordered).
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const ALIVE_MS = 5 * 60 * 1000
const DEAD_MS = 60 * 60 * 1000
const KEEP = 200

const cacheFile = (root) => path.join(root, 'data', 'node', 'bot-alive.json')
const keyOf = (token) => crypto.createHash('sha256').update(String(token)).digest('hex').slice(0, 16)

function readCache(root) {
  try { const j = JSON.parse(fs.readFileSync(cacheFile(root), 'utf8')); return j && typeof j === 'object' ? j : {} } catch { return {} }
}
function writeCache(root, c) {
  try {
    const keep = Object.entries(c).sort((a, b) => (b[1]?.at ?? 0) - (a[1]?.at ?? 0)).slice(0, KEEP)
    fs.mkdirSync(path.dirname(cacheFile(root)), { recursive: true })
    const tmp = `${cacheFile(root)}.${process.pid}.tmp`
    fs.writeFileSync(tmp, `${JSON.stringify(Object.fromEntries(keep))}\n`)
    fs.renameSync(tmp, cacheFile(root))
  } catch { /* a cache that cannot be written only costs one more question to Telegram */ }
}

/**
 * Telegram's own answer about one token, now.
 * @param {string} token @param {{ fetch?: typeof fetch }} [o]
 * @returns {Promise<{ state: 'alive', me: { id: number, username: string, canManage: boolean } } | { state: 'dead', why: 'token-dead' } | { state: 'silent' }>}
 */
async function ask(token, { fetch: f = globalThis.fetch } = {}) {
  if (!token) return { state: 'silent' }
  let r = null
  let j = null
  try {
    r = await f(`https://api.telegram.org/bot${token}/getMe`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(10_000) })
    j = await r.json().catch(() => null)
  } catch {
    return { state: 'silent' }
  }
  if (j?.ok === true && j.result?.is_bot === true && j.result.username) {
    return { state: 'alive', me: { id: j.result.id, username: j.result.username, canManage: j.result.can_manage_bots === true } }
  }
  const code = Number(j?.error_code ?? r?.status)
  if (code === 401 || code === 404) return { state: 'dead', why: 'token-dead' }
  return { state: 'silent' }
}

/**
 * The same answer, kept a short while: `fresh` asks Telegram whatever the cache says (a press — the moment of use).
 * @param {string} root @param {string} token @param {{ fetch?: typeof fetch, fresh?: boolean, now?: number }} [o]
 */
async function check(root, token, { fetch: f = globalThis.fetch, fresh = false, now = Date.now() } = {}) {
  const k = keyOf(token)
  const c = readCache(root)
  const hit = c[k]
  if (!fresh && hit && ((hit.state === 'alive' && now - hit.at < ALIVE_MS) || (hit.state === 'dead' && now - hit.at < DEAD_MS))) {
    return hit.state === 'alive' ? { state: 'alive', me: hit.me, cached: true } : { state: 'dead', why: hit.why, cached: true }
  }
  const a = await ask(token, { fetch: f })
  if (a.state === 'silent') return a
  c[k] = a.state === 'alive' ? { state: 'alive', me: a.me, at: now } : { state: 'dead', why: a.why, at: now }
  writeCache(root, c)
  return a
}

/** Forget what was kept about a token (a factory whose management the node has just switched on). */
function forget(root, token) {
  const c = readCache(root)
  const k = keyOf(token)
  if (!(k in c)) return
  delete c[k]
  writeCache(root, c)
}

module.exports = { ask, check, forget, keyOf, files: { cacheFile }, ALIVE_MS, DEAD_MS }
