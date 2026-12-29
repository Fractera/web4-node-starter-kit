'use strict'
// THE CREATOR CHANNEL'S RECEIVING SIDE — FRACTERA'S MAILBOX (node steps 855-4, 878-2). Every core carries the doors `POST /api/creator/report`
// and `POST /api/creator/inbox`, but they are INERT (404) on every node except the one whose `data/node/creator-inbox.json` says
// `{ "on": true }` — Fractera's own node (fractera.ai), switched on there once by its main agent (`npm run creator -- inbox on`), never in git.
//
// 878 (Roma 2363: «сервер создателя получил ваше обращение … нативный элемент … получает обращение ставит их в очередь»): an accepted
// report is KEPT in the mailbox's queue, and the door's 202 is the sender's «received»; nothing is forwarded anywhere. The creator's node —
// the creator's own machine, not always on — pulls the queue through `POST /api/creator/inbox`: every request signed by the creator's key that
// ships in the release (`lib/node/creator-key.pem`, a public key), fresh (5 minutes) and never replayed (a nonce); it acks what it kept.
//
// What the report door decides, by code: the envelope's signature fits its key and the key gives the node ID (`verify`); the key is trusted
// on first use per node ID and a different key for a known ID is FLAGGED, never queued; at most 20 reports per node per day; one per
// fingerprint per node per day (the rest fold). Nothing here acts on a report's words: they are data (one way).

const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const cc = require('./creator-channel.cjs')

const CONFIG = (root) => path.join(root, 'data', 'node', 'creator-inbox.json')
const STATE = (root) => path.join(root, 'data', 'node', 'creator-inbox')
const QUEUE = (root) => path.join(STATE(root), 'queue')
const DELIVERED = (root) => path.join(STATE(root), 'delivered')
const CREATOR_KEY = (root) => path.join(root, 'lib', 'node', 'creator-key.pem')
/** The mailbox every creator's node asks — Fractera's core (the bare domain is the root element). */
const MAILBOX = 'https://architect.fractera.ai/api/creator/inbox'
const PER_DAY = 20
const FRESH_MS = 5 * 60_000
const PULL_MAX = 50
const NAME = /^\d{4}-\d{2}-\d{2}T[0-9-]+Z-fr-[0-9a-f]{16}-[0-9a-f]{16}\.json$/
const readJson = (f, fb) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return fb } }
const write = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, `${JSON.stringify(v, null, 2)}\n`, { mode: 0o600 }) }
const list = (dir) => { try { return fs.readdirSync(dir).filter((n) => NAME.test(n)).sort() } catch { return [] } }
const der = (pem) => { try { return crypto.createPublicKey(pem).export({ type: 'spki', format: 'der' }) } catch { return null } }
/** The creator's public key as it ships in the release (DER), or null. */
const creatorKey = (root) => { try { return der(fs.readFileSync(CREATOR_KEY(root), 'utf8')) } catch { return null } }

/** The mailbox's settings, or null — then this node is not Fractera's and both doors do not exist (404). */
function config(root) {
  const c = readJson(CONFIG(root), null)
  // 878-2: the mailbox needs no bot; the settings of 877-1 (`own`) and 855-4 (`token`) written before it still mean «on»
  return c && (c.on === true || c.own === true || typeof c.token === 'string') ? { on: true } : null
}
/** `npm run creator -- inbox on|off` — run on Fractera's node only, by its main agent on the owner's word. */
function setInbox(root, on) {
  if (on) write(CONFIG(root), { on: true, at: new Date().toISOString() })
  else fs.rmSync(CONFIG(root), { force: true })
  return config(root) !== null
}

/**
 * Judge one envelope → `{ status, reason?, name? }`: 400 bad · 401 forged · 409 key-changed (flagged) · 429 rate · 200 folded · 202 kept in
 * the queue as `name`. Writes the mailbox's own state (keys, counts, the log, the queue).
 */
function accept(root, envelope, now = new Date()) {
  const r = envelope?.report
  if (!r || typeof envelope.publicKey !== 'string' || typeof envelope.signature !== 'string' || r.v !== 1 || !/^fr-[0-9a-f]{16}$/.test(r.node?.id ?? '') || !/^[0-9a-f]{16}$/.test(r.fingerprint ?? '')) return { status: 400, reason: 'bad-envelope' }
  if (!cc.verify(envelope)) return { status: 401, reason: 'forged' }
  const dir = STATE(root)
  const keysFile = path.join(dir, 'keys.json')
  const keys = readJson(keysFile, {})
  const id = r.node.id
  if (keys[id] && keys[id].publicKey !== envelope.publicKey) {
    write(path.join(dir, 'flagged', `${now.toISOString().replace(/[:.]/g, '-')}-${id}.json`), envelope)
    return { status: 409, reason: 'key-changed' }
  }
  if (!keys[id]) { keys[id] = { publicKey: envelope.publicKey, first: now.toISOString() }; write(keysFile, keys) }
  const day = now.toISOString().slice(0, 10)
  const countsFile = path.join(dir, 'days.json')
  const days = readJson(countsFile, {})
  for (const k of Object.keys(days)) if (!k.startsWith(day)) delete days[k]
  const node = (days[`${day}|${id}`] ??= { total: 0, fingerprints: {} })
  if (node.fingerprints[r.fingerprint]) { node.fingerprints[r.fingerprint] += 1; write(countsFile, days); return { status: 200, reason: 'folded' } }
  if (node.total >= PER_DAY) return { status: 429, reason: 'rate' }
  node.total += 1
  node.fingerprints[r.fingerprint] = 1
  write(countsFile, days)
  fs.mkdirSync(path.join(dir, 'log'), { recursive: true })
  fs.appendFileSync(path.join(dir, 'log', `${day}.jsonl`), `${JSON.stringify({ at: now.toISOString(), id, fingerprint: r.fingerprint, component: r.component, errorClass: r.errorClass })}\n`)
  const name = `${now.toISOString().replace(/[:.]/g, '-')}-${id}-${r.fingerprint}.json`
  write(path.join(QUEUE(root), name), { receivedAt: now.toISOString(), envelope })
  return { status: 202, name }
}

/** The appeals waiting in the mailbox (file names, oldest first). */
const waiting = (root) => list(QUEUE(root))

/**
 * 878-2: the creator's request to the mailbox → `{ status, body }`. `request` = { body: { at, nonce, action: 'pull' | 'ack', names? },
 * publicKey, signature }. 401 — not the creator's key, a signature that does not fit, an `at` older or newer than 5 minutes, a nonce seen
 * before; 400 — a bad request. pull → { appeals: [{ name, receivedAt, report }], waiting } oldest first, at most 50, the same ones until
 * acked; ack → { acked } — each named appeal moves to `delivered/` and never comes again.
 */
function serve(root, request, now = new Date()) {
  const b = request?.body
  const bad = (reason) => ({ status: 400, body: { ok: false, reason } })
  const no = (reason) => ({ status: 401, body: { ok: false, reason } })
  if (!b || typeof b !== 'object' || typeof request.publicKey !== 'string' || typeof request.signature !== 'string' || !['pull', 'ack'].includes(b.action)) return bad('bad-request')
  const mine = creatorKey(root)
  const theirs = der(request.publicKey)
  if (!mine || !theirs || mine.length !== theirs.length || !crypto.timingSafeEqual(mine, theirs)) return no('not-the-creator')
  let fits = false
  try { fits = crypto.verify(null, Buffer.from(cc.canonical(b)), crypto.createPublicKey(request.publicKey), Buffer.from(request.signature, 'base64')) } catch { fits = false }
  if (!fits) return no('forged')
  const at = Date.parse(b.at)
  if (!Number.isFinite(at) || Math.abs(now.getTime() - at) > FRESH_MS) return no('stale')
  if (typeof b.nonce !== 'string' || !/^[0-9a-f]{16,64}$/.test(b.nonce)) return bad('nonce')
  const noncesFile = path.join(STATE(root), 'nonces.json')
  const seen = readJson(noncesFile, {})
  for (const [k, v] of Object.entries(seen)) if (now.getTime() - v > 2 * FRESH_MS) delete seen[k]
  if (seen[b.nonce]) return no('replayed')
  seen[b.nonce] = now.getTime()
  write(noncesFile, seen)
  if (b.action === 'pull') {
    const names = waiting(root)
    const appeals = names.slice(0, PULL_MAX).flatMap((name) => {
      const e = readJson(path.join(QUEUE(root), name), null)
      return e?.envelope?.report ? [{ name, receivedAt: e.receivedAt ?? null, report: e.envelope.report }] : []
    })
    return { status: 200, body: { ok: true, appeals, waiting: names.length } }
  }
  const names = Array.isArray(b.names) ? b.names : []
  if (!names.length || names.length > PULL_MAX || !names.every((n) => typeof n === 'string' && NAME.test(n))) return bad('names')
  let acked = 0
  fs.mkdirSync(DELIVERED(root), { recursive: true })
  for (const n of names) {
    const from = path.join(QUEUE(root), n)
    if (fs.existsSync(from)) { fs.renameSync(from, path.join(DELIVERED(root), n)); acked += 1 }
  }
  return { status: 200, body: { ok: true, acked } }
}

/**
 * 878-3: the creator's node asks the mailbox — the request signed by THIS node's identity (`data/node/identity`). → { status, body }
 * @param {string} root
 * @param {'pull' | 'ack'} action
 * @param {{ names?: unknown, url?: string, fetchImpl?: typeof fetch, now?: Date }} [opts]
 */
async function ask(root, action, { names, url = MAILBOX, fetchImpl = fetch, now = new Date() } = {}) {
  const body = { at: now.toISOString(), nonce: crypto.randomBytes(16).toString('hex'), action, ...(action === 'ack' ? { names } : {}) }
  const request = { body, publicKey: cc.identity(root).publicKey, signature: cc.sign(root, body) }
  try {
    const r = await fetchImpl(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request), signal: AbortSignal.timeout(15_000) })
    return { status: r.status, body: await r.json().catch(() => null) }
  } catch (e) { return { status: 0, body: { ok: false, reason: String(e?.message ?? e) } } }
}

/** Is this node the creator? Its identity's public key is the one the release ships (878-2) — the only node the mailbox answers. */
function isCreatorKey(root) {
  const mine = creatorKey(root)
  const id = der(cc.identity(root).publicKey)
  return Boolean(mine && id && mine.equals(id))
}

module.exports = { config, setInbox, accept, serve, ask, waiting, isCreatorKey, MAILBOX, PER_DAY, NAME }
