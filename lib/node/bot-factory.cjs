'use strict'
// THE NODE'S BOT FACTORY (node step 894-1). Roma, 2026-12-02 (Telegram 2918, 2922, 2924): an element's bot «одним нажатием» — for the
// architect and for a person he invites («друг нажимает получает Telegram бот»). The plan's yes — 2938: «В работу немедленно».
// Telegram (core.telegram.org/bots/features#managed-bots, Bot API 9.6, read 2026-12-02): a bot with Bot Management Mode makes bots by the
// link https://t.me/newbot/{manager}/{username}?name={name} — Telegram's own window, pre-filled and editable; the person who presses
// «Создать» OWNS the new bot; the manager gets the update `managed_bot` and takes the token by getManagedBotToken(bot id).
// 🔒 One factory per node — a bot the architect makes by hand once; its token in `data/node/bot-factory.json` (0600, outside git), never
// answered, never logged. It must be a bot nobody else reads: the main bot is read by the Claude plugin, which drops `managed_bot`.
// 🔒 The node reads the factory only while someone waits (the card's window, the landing — whoever calls `drain`): getUpdates for
// `managed_bot` only, timeout 0. No resident process, no webhook, no timer (CLAUDE.md §6: behaviour nobody ordered).
// 🔒 What a made bot belongs to is matched by the name the link suggested; a renamed one — by the only link that waits ≤ 30 min; else
// nothing is connected and the architect is told. The same bot twice (Telegram resends) is connected once (the idea of `telegram-bot-
// builder`, skills catalog: dedupe repeated updates).
// The connection itself (the element's channel, its people, its menu, the notice) is the caller's — `lib/node/tg-app/factory-door.ts`:
// this file knows Telegram and its own two files, nothing of the agent kit. No model.
// 942 (Roma 2026-12-09, 166: his stolen account, every old bot deleted — the factory went on «ready» by its file): the factory is believed
// only by Telegram's getMe (`alive`, `lib/node/bot-alive.cjs`); a dead one leaves the books — its record moves to `bot-factory-dead.json`
// (no token: which bot, why, when, who waits) and the node asks for a new one by the factory card (`bot-factory-ask.cjs` `check`).
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const botAlive = require('./bot-alive.cjs')

const TOKEN_SHAPE = /^\d{6,}:[A-Za-z0-9_-]{30,}$/
const MATCH_ANY_MS = 30 * 60 * 1000 // a renamed bot is matched to the only link that waits this long
const PENDING_MS = 24 * 60 * 60 * 1000 // Telegram keeps an update 24 h; so does a waiting link
const LOCK_STALE_MS = 60 * 1000
const DONE_KEEP = 100

const dir = (root) => path.join(root, 'data', 'node')
const factoryFile = (root) => path.join(dir(root), 'bot-factory.json')
const pendingFile = (root) => path.join(dir(root), 'bot-factory-pending.json')
const lockFile = (root) => path.join(dir(root), 'bot-factory.lock')
const deadFile = (root) => path.join(dir(root), 'bot-factory-dead.json')
const WAITERS_MAX = 20

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return fallback }
}
function writeSecret(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.tmp`
  fs.writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 })
  try { fs.chmodSync(tmp, 0o600) } catch { /* Windows */ }
  fs.renameSync(tmp, file)
}

/** One Bot API call. The token lives only in the URL of this one request — never in a log, an error or an answer. */
async function tg(token, method, params = {}, f = globalThis.fetch) {
  try {
    const r = await f(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(params), signal: AbortSignal.timeout(15_000),
    })
    const j = await r.json().catch(() => null)
    return j && typeof j === 'object' ? j : { ok: false, description: `http-${r.status}` }
  } catch {
    return { ok: false, description: 'unreachable' }
  }
}

/** The token from the token alone or from BotFather's whole message (the shape of the agent kit's `tokenFrom`). */
function tokenFrom(text) {
  const t = String(text ?? '').trim()
  if (TOKEN_SHAPE.test(t)) return t
  const m = t.slice(0, 4096).match(/(?<![0-9])\d{6,12}:[A-Za-z0-9_-]{35}/)
  return m ? m[0] : null
}

/** Every token the node's bots already use (the main bot, every element's) — a factory must be a bot of its own. */
function tokensInUse(root) {
  const out = new Set()
  const base = path.join(root, 'data', 'services')
  let names = []
  try { names = fs.readdirSync(base) } catch { return out }
  for (const n of names) {
    for (const f of ['.token.node', '.env']) {
      try {
        const t = (fs.readFileSync(path.join(base, n, 'channel', 'telegram', f), 'utf8').match(/^TELEGRAM_BOT_TOKEN=(.+)$/m)?.[1] ?? '').trim()
        if (t) out.add(t)
      } catch { /* none */ }
    }
  }
  return out
}

const RU = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' }

/** A name for people → the Latin part of a Telegram username: «Рома 2» → «roma_2». Empty when nothing Latin is left. */
function slug(text, max = 20) {
  const latin = Array.from(String(text ?? '').toLowerCase()).map((ch) => (ch in RU ? RU[ch] : ch)).join('')
  let s = latin.replace(/[^a-z0-9]+/g, '_').replace(/_+/g, '_').replace(/^_+|_+$/g, '')
  if (s && !/^[a-z]/.test(s)) s = `e_${s}`
  return s.slice(0, max).replace(/_+$/g, '')
}

/** A bot username Telegram accepts (5–32: a-z, 0-9, _; a letter first; «bot» last) with four random characters, so a fresh one is free. */
function suggestUsername(name, fallback) {
  const tail = crypto.randomBytes(3).toString('hex').slice(0, 4)
  const base = slug(name) || slug(fallback) || 'element'
  return `${base}_${tail}_bot`
}

/** The factory that died (942): which bot, why, when, who waits for a bot since — never a token. Null when none died. */
function dead(root) {
  const d = readJson(deadFile(root), null)
  return d && typeof d.username === 'string' ? { username: d.username, why: String(d.why ?? 'token-dead'), at: d.at ?? null, waiters: Array.isArray(d.waiters) ? d.waiters : [] } : null
}

/** What the node's FILES say of its factory — never the token. Believed only together with `alive` (942): a file proves nothing. */
function state(root) {
  const f = readJson(factoryFile(root), null)
  return f && typeof f.token === 'string' && f.token && f.username ? { ready: true, username: f.username, id: f.id ?? null, dead: null } : { ready: false, username: null, id: null, dead: dead(root) }
}

/** The factory leaves the books: its record (no token) goes to the dead file, the waiters it had are kept. */
function retire(root, fac, why) {
  const was = dead(root)
  writeSecret(deadFile(root), { username: fac.username, id: fac.id ?? null, why, at: new Date().toISOString(), waiters: was?.waiters ?? [] })
  fs.rmSync(factoryFile(root), { force: true })
  console.log(`[node/bot-factory] the factory @${fac.username} is retired — ${why} (Telegram's own answer)`)
  return { ready: false, username: null, dead: dead(root), retired: true }
}

/**
 * 942: is the factory alive — Telegram's answer, not the file's. `fresh` (a press) asks Telegram now; else a short-kept answer will do.
 * dead (401/404) → retired; alive but its bot management off → the node switches it on once (as `save` does) and believes getMe, else
 * retired; no answer → kept as it is, `unverified` (a cut cable never erases a factory).
 * @param {string} root @param {{ fetch?: typeof fetch, fresh?: boolean }} [o]
 * @returns {Promise<{ ready: boolean, username: string | null, dead: ReturnType<typeof dead>, retired?: true, unverified?: true }>}
 */
async function alive(root, { fetch: f = globalThis.fetch, fresh = false } = {}) {
  const fac = readJson(factoryFile(root), null)
  if (!(fac && typeof fac.token === 'string' && fac.token && fac.username)) return { ready: false, username: null, dead: dead(root) }
  const a = await botAlive.check(root, fac.token, { fetch: f, fresh })
  if (a.state === 'silent') return { ready: true, username: fac.username, dead: null, unverified: true }
  if (a.state === 'dead') return retire(root, fac, 'token-dead')
  if (a.me.canManage) return { ready: true, username: fac.username, dead: null }
  await tg(fac.token, 'setMySettings', { can_manage_bots: true }, f)
  const me = await tg(fac.token, 'getMe', {}, f)
  botAlive.forget(root, fac.token)
  if (me.ok && me.result?.can_manage_bots === true) return { ready: true, username: fac.username, dead: null }
  if (me.description === 'unreachable') return { ready: true, username: fac.username, dead: null, unverified: true }
  return retire(root, fac, 'management-off')
}

/** Someone waits for a bot while the factory is dead — named on the architect's card. Once per element and person. */
function addWaiter(root, w) {
  const d = readJson(deadFile(root), null)
  if (!d) return false
  const list = Array.isArray(d.waiters) ? d.waiters : []
  if (list.some((x) => x.element === w.element && (x.account ?? null) === (w.account ?? null))) return false
  list.push({ element: String(w.element), name: String(w.name ?? w.element).slice(0, 64), account: w.account ?? null, at: new Date().toISOString() })
  writeSecret(deadFile(root), { ...d, waiters: list.slice(-WAITERS_MAX) })
  return true
}

const DESCRIPTION = {
  en: { short: 'Makes Telegram bots for the elements of a Fractera node.', long: 'I am the bot factory of a Fractera node. I make a bot for its element in one press — you confirm in Telegram\'s own window, and the bot is yours. There is nothing to write to me here.' },
  ru: { short: 'Создаю Telegram-ботов для элементов узла Fractera.', long: 'Я — фабрика ботов узла Fractera. Делаю бота для его элемента одним нажатием: вы подтверждаете в окне самого Telegram, и бот ваш. Писать мне здесь ничего не нужно.' },
}

/**
 * Keep the factory: a real bot, not one the node already uses, with Bot Management Mode on — the node switches it on itself
 * (`setMySettings can_manage_bots`) and believes only getMe afterwards. Anything less writes nothing.
 * @param {string} root @param {string} raw the token or BotFather's message @param {{ fetch?: typeof fetch }} [o]
 * @returns {Promise<{ ok: true, username: string, tail: string, waited: { element: string, name: string, account: string | null, at: string }[] } | { ok: false, reason: string }>}
 */
async function save(root, raw, { fetch: f = globalThis.fetch } = {}) {
  if (!String(raw ?? '').trim()) return { ok: false, reason: 'empty-token' }
  const token = tokenFrom(raw)
  if (!token) return { ok: false, reason: 'bad-format' }
  if (tokensInUse(root).has(token)) return { ok: false, reason: 'factory-token-in-use' }
  let me = await tg(token, 'getMe', {}, f)
  if (me.description === 'unreachable') return { ok: false, reason: 'telegram-unreachable' }
  if (!me.ok || !me.result) return { ok: false, reason: 'token-rejected' }
  if (me.result.is_bot !== true || !me.result.username) return { ok: false, reason: 'factory-not-a-bot' }
  if (me.result.can_manage_bots !== true) {
    await tg(token, 'setMySettings', { can_manage_bots: true }, f)
    me = await tg(token, 'getMe', {}, f)
    if (!me.ok || me.result?.can_manage_bots !== true) return { ok: false, reason: 'factory-management-off' }
  }
  // nobody else reads it — a webhook left by an earlier owner would hide every update from getUpdates
  await tg(token, 'deleteWebhook', { drop_pending_updates: false }, f)
  writeSecret(factoryFile(root), { token, id: me.result.id, username: me.result.username, name: me.result.first_name ?? '', savedAt: new Date().toISOString() })
  // 942: a new factory ends the dead one's story — who waited is answered by the caller
  const waited = dead(root)?.waiters ?? []
  fs.rmSync(deadFile(root), { force: true })
  for (const [lang, d] of Object.entries(DESCRIPTION)) {
    const code = lang === 'en' ? {} : { language_code: lang }
    await tg(token, 'setMyShortDescription', { short_description: d.short, ...code }, f)
    await tg(token, 'setMyDescription', { description: d.long, ...code }, f)
  }
  return { ok: true, username: me.result.username, tail: token.slice(-4), waited }
}

function readPending(root) {
  const p = readJson(pendingFile(root), null)
  return { pending: Array.isArray(p?.pending) ? p.pending : [], done: Array.isArray(p?.done) ? p.done : [], orphans: Array.isArray(p?.orphans) ? p.orphans : [], offset: Number.isInteger(p?.offset) ? p.offset : 0 }
}
function writePending(root, p) {
  const now = Date.now()
  writeSecret(pendingFile(root), {
    pending: p.pending.filter((x) => now - Date.parse(x.at) < PENDING_MS),
    done: p.done.slice(-DONE_KEEP),
    orphans: p.orphans.slice(-DONE_KEEP),
    offset: p.offset,
  })
}

/** Is anything waiting for a made bot? (the Pult asks this before it spends a Telegram call) */
function waiting(root) {
  const now = Date.now()
  return readPending(root).pending.some((x) => now - Date.parse(x.at) < PENDING_MS)
}

/**
 * The link that makes a bot for `element`, owned by whoever presses «Создать». A link for the same element and the same asker that
 * waits less than 30 minutes is given again — a second press never spawns a second name.
 * @param {string} root @param {string} element @param {{ name: string, by?: 'architect' | 'admin', account?: string | null }} o
 * @returns {{ ok: true, url: string, username: string } | { ok: false, reason: string }}
 */
function link(root, element, { name, by = 'architect', account = null } = {}) {
  const f = state(root)
  if (!f.ready) return { ok: false, reason: 'no-factory' }
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(String(element))) return { ok: false, reason: 'bad-element' }
  const shown = String(name ?? '').trim().slice(0, 64) || element
  const p = readPending(root)
  const now = Date.now()
  let rec = p.pending.find((x) => x.element === element && x.by === by && (x.account ?? null) === (account ?? null) && now - Date.parse(x.at) < MATCH_ANY_MS)
  if (!rec) {
    rec = { element, by, account: account ?? null, username: suggestUsername(shown, element), name: shown, at: new Date().toISOString() }
    p.pending = p.pending.filter((x) => !(x.element === element && x.by === by && (x.account ?? null) === (account ?? null)))
    p.pending.push(rec)
    writePending(root, p)
  }
  return { ok: true, url: `https://t.me/newbot/${f.username}/${rec.username}?name=${encodeURIComponent(rec.name)}`, username: rec.username }
}

/** Restrict a made bot to its owner and `others` (≤ 10 — Telegram's bound). The owner can always reach it (Telegram). */
async function restrict(root, botId, others = [], { fetch: f = globalThis.fetch } = {}) {
  const fac = readJson(factoryFile(root), null)
  if (!fac?.token) return { ok: false, reason: 'no-factory' }
  const ids = [...new Set(others.map(Number).filter((x) => Number.isSafeInteger(x) && x > 0))].slice(0, 10)
  const r = await tg(fac.token, 'setManagedBotAccessSettings', { user_id: botId, is_access_restricted: true, ...(ids.length ? { added_user_ids: ids } : {}) }, f)
  return r.ok ? { ok: true } : { ok: false, reason: r.description ?? 'refused' }
}

function takeLock(root) {
  fs.mkdirSync(dir(root), { recursive: true })
  try {
    fs.writeFileSync(lockFile(root), String(Date.now()), { flag: 'wx' })
    return true
  } catch {
    try {
      const at = Number(fs.readFileSync(lockFile(root), 'utf8'))
      if (Number.isFinite(at) && Date.now() - at > LOCK_STALE_MS) { fs.rmSync(lockFile(root), { force: true }); return takeLock(root) }
    } catch { /* gone meanwhile */ }
    return false
  }
}

/** Which waiting link a made bot answers: its suggested name, else the only link younger than 30 minutes, else none. */
function matchOf(pending, bot, now = Date.now()) {
  const u = String(bot?.username ?? '').toLowerCase()
  const exact = pending.find((x) => String(x.username).toLowerCase() === u)
  if (exact) return exact
  const fresh = pending.filter((x) => now - Date.parse(x.at) < MATCH_ANY_MS)
  return fresh.length === 1 ? fresh[0] : null
}

/**
 * Read what the factory made and hand each new bot to `connect`. One reader at a time (a lock); the same bot is handed once.
 * `connect({ element, by, account, token, bot, creator })` → `{ ok, reason? }` is the caller's (the core).
 * `orphan({ bot, creator, reason, element? })` — a bot nobody can be sure of, or one whose connection failed: the architect is told.
 * `refresh({ element, token, bot })` — a bot already connected came again (its owner replaced the token): the caller re-saves a new one.
 * @param {string} root
 * @param {{ connect: (m: any) => Promise<{ ok: boolean, reason?: string }>, orphan?: (o: any) => Promise<void>, refresh?: ((r: any) => Promise<void>) | null, fetch?: typeof fetch, now?: number }} o
 * @returns {Promise<{ ok: true, busy?: true, connected: { element: string, username: string }[], orphans: number } | { ok: false, reason: string }>}
 */
async function drain(root, { connect, orphan = async () => {}, refresh = null, fetch: f = globalThis.fetch, now = Date.now() } = {}) {
  const fac = readJson(factoryFile(root), null)
  if (!fac?.token) return { ok: false, reason: 'no-factory' }
  if (!takeLock(root)) return { ok: true, busy: true, connected: [], orphans: 0 }
  const connected = []
  let orphans = 0
  try {
    const p = readPending(root)
    const got = await tg(fac.token, 'getUpdates', { offset: p.offset ? p.offset : undefined, allowed_updates: ['managed_bot'], timeout: 0 }, f)
    if (!got.ok) return { ok: false, reason: got.description === 'unreachable' ? 'telegram-unreachable' : 'factory-read-failed' }
    const updates = Array.isArray(got.result) ? got.result : []
    for (const u of updates) {
      p.offset = Math.max(p.offset, Number(u.update_id) + 1)
      const m = u.managed_bot
      const bot = m?.bot
      const creator = m?.user
      if (!bot?.id || !creator?.id) continue
      const known = p.done.find((d) => d.botId === bot.id)
      if (known) {
        // a token or owner change of a bot already connected, or Telegram's repeat — never connected twice; a new token is re-saved
        if (known.element && typeof refresh === 'function') {
          const tok = await tg(fac.token, 'getManagedBotToken', { user_id: bot.id }, f)
          if (tok.ok && typeof tok.result === 'string') await Promise.resolve(refresh({ element: known.element, token: tok.result, bot })).catch(() => {})
        }
        continue
      }
      const rec = matchOf(p.pending, bot, now)
      if (!rec) {
        orphans++
        p.orphans.push({ botId: bot.id, username: bot.username ?? null, creatorId: creator.id, at: new Date(now).toISOString(), reason: 'no-match' })
        p.done.push({ botId: bot.id, element: null, at: new Date(now).toISOString() })
        await orphan({ bot, creator, reason: 'no-match' }).catch(() => {})
        continue
      }
      const tok = await tg(fac.token, 'getManagedBotToken', { user_id: bot.id }, f)
      const token = tok.ok && typeof tok.result === 'string' ? tok.result : null
      const res = token ? await connect({ element: rec.element, by: rec.by, account: rec.account ?? null, token, bot, creator }).catch((e) => ({ ok: false, reason: String(e?.message ?? e).slice(0, 120) })) : { ok: false, reason: 'no-token' }
      p.pending = p.pending.filter((x) => x !== rec)
      p.done.push({ botId: bot.id, element: rec.element, at: new Date(now).toISOString() })
      if (res?.ok) connected.push({ element: rec.element, username: bot.username ?? '' })
      else {
        orphans++
        p.orphans.push({ botId: bot.id, username: bot.username ?? null, creatorId: creator.id, element: rec.element, at: new Date(now).toISOString(), reason: res?.reason ?? 'connect-failed' })
        await orphan({ bot, creator, element: rec.element, reason: res?.reason ?? 'connect-failed' }).catch(() => {})
      }
    }
    writePending(root, p)
    // confirm what was read, so Telegram stops resending it (the stored offset already skips it on the next read)
    if (updates.length) await tg(fac.token, 'getUpdates', { offset: p.offset, allowed_updates: ['managed_bot'], timeout: 0 }, f)
    return { ok: true, connected, orphans }
  } finally {
    fs.rmSync(lockFile(root), { force: true })
  }
}

module.exports = { state, alive, dead, addWaiter, save, link, drain, restrict, waiting, tokenFrom, slug, suggestUsername, matchOf, files: { factoryFile, pendingFile, deadFile } }
