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

// ── 942-2: every bot of the node ─────────────────────────────────────────────────────────────────────────────────────────────────
// A dead bot of an element (or of the node itself) leaves its books the same way: the token files go (a dead token is worth nothing,
// and while it lies there every file test says «connected» and the factory refuses the element a new bot: «has-a-bot»), its record
// stays as `bot-dead.json` (which bot, why, when — no token). What the person gave stays: the admitted people, the inbox, the messages.
// The same files `removeBot` of the agent kit erases, less the person's own.
const RETIRE = ['.env', '.token.node', 'bot.json', 'bot.pid', 'activation.json']
const channelDir = (root, id) => path.join(root, 'data', 'services', id, 'channel', 'telegram')
const deadBotFile = (root, id) => path.join(channelDir(root, id), 'bot-dead.json')

function tokenIn(dir) {
  for (const f of ['.token.node', '.env']) {
    try {
      const t = (fs.readFileSync(path.join(dir, f), 'utf8').match(/^TELEGRAM_BOT_TOKEN=(.+)$/m)?.[1] ?? '').trim()
      if (t) return t
    } catch { /* not this file */ }
  }
  return ''
}

/** The bot of `id` that died: { username, why, at } or null. */
function deadBot(root, id) {
  try { const d = JSON.parse(fs.readFileSync(deadBotFile(root, id), 'utf8')); return d && typeof d === 'object' ? d : null } catch { return null }
}

/** The bot of `id` leaves the books. Returns whether this is news (a bot not already recorded dead). */
function retireBot(root, id, why) {
  const dir = channelDir(root, id)
  let username = null
  try { username = JSON.parse(fs.readFileSync(path.join(dir, 'bot.json'), 'utf8')).username ?? null } catch { /* unnamed */ }
  const was = deadBot(root, id)
  for (const f of RETIRE) { try { fs.rmSync(path.join(dir, f), { force: true }) } catch { /* named by what stayed */ } }
  // news: a bot not recorded dead yet (a second reader racing the first finds bot.json gone — never news, never a record overwritten)
  const news = !was || (username !== null && was.username !== username)
  if (news) fs.writeFileSync(deadBotFile(root, id), `${JSON.stringify({ username, why, at: new Date().toISOString() }, null, 2)}\n`)
  console.log(`[node/bot-alive] ${id}: the bot @${username ?? '?'} is retired — ${why} (Telegram's own answer)${tokenIn(dir) ? ' · its token file could not be removed' : ''}`)
  return { id, username, why, news }
}

/**
 * Every bot of the node asked of Telegram (short-kept answers; `fresh` asks now): a dead one is retired. For a custom element whose bot
 * died, the architect gets its bot card naming the dead bot (one card, its window makes the new bot in one press); the rest — the
 * node's own bot, a built-in element's — come back in `dead` for the caller to tell. Silence is never death.
 * @param {string} root @param {{ fetch?: typeof fetch, fresh?: boolean }} [o]
 * @returns {Promise<{ checked: number, dead: { id: string, username: string | null, why: string, news: boolean, card?: string | null }[] }>}
 */
async function sweep(root, { fetch: f = globalThis.fetch, fresh = false } = {}) {
  const base = path.join(root, 'data', 'services')
  let ids = []
  try { ids = fs.readdirSync(base).filter((n) => /^[a-z0-9][a-z0-9-]{0,60}$/.test(n)) } catch { return { checked: 0, dead: [] } }
  const withToken = ids.map((id) => ({ id, token: tokenIn(channelDir(root, id)) })).filter((x) => x.token)
  // 945-5 (fractera.ai, Roma 140: two bot cards «одним нажатием» came BEFORE the card of the dead factory they needed): the factory first,
  // believed by Telegram — every card of this sweep waits unsent until they are one chain, then the queue sends the one that can be done
  try { await require('./bot-factory-ask.cjs').check(root, { fresh, fetch: f, announce: 'later' }) } catch { /* silence is never death */ }
  const answers = await Promise.all(withToken.map(async (x) => ({ ...x, a: await check(root, x.token, { fetch: f, fresh }) })))
  const dead = []
  for (const x of answers.filter((y) => y.a.state === 'dead')) {
    const r = retireBot(root, x.id, x.a.why ?? 'token-dead')
    // a free element (an app of its own nobody took yet, 904) gets no card — its bot comes with the person who takes it
    if (r.news && customElement(root, x.id) && !isFree(root, x.id)) {
      const name = nameOf(root, x.id)
      const c = await require('./element-admin-ask.cjs').askElementBot(root, x.id, { name, deadBot: r.username, announce: 'later' }).catch(() => null)
      dead.push({ ...r, card: c?.ok ? c.id : null })
    } else dead.push(r)
  }
  try {
    require('./node-chains.cjs').syncBots(root)
    await require('./person-asks-telegram.cjs').release(root)
  } catch { /* the cards wait; the next read of the panel or the Pult releases them */ }
  return { checked: withToken.length, dead }
}

function customElement(root, id) {
  try {
    const reg = JSON.parse(fs.readFileSync(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8'))
    return (reg.services ?? []).some((s) => s?.id === id && s.kind === 'user')
  } catch { return false }
}
function isFree(root, id) {
  try { return require('./invites.cjs').isFree(root, id) === true } catch { return false }
}
function nameOf(root, id) {
  try { return require('../web4-items/name-file.cjs').displayName(id, { root }) } catch { return id }
}

module.exports = { ask, check, forget, keyOf, sweep, retireBot, deadBot, files: { cacheFile, deadBotFile }, ALIVE_MS, DEAD_MS }
