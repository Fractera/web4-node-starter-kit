// AN ELEMENT'S PLACE IN THE NODE'S STORES (node step 978; Roma, 2026-12-15: «Почини удаление, чтобы чистило хранилища»).
//
// ✗ 2026-12-15: «Рома 2» (dqtfc) was deleted and its place stayed — its database file in the data element (4.5 MB, 139 rows), its matters'
// graph (2.3 MB), its deep-memory files; the deletion door never asked a store. A store owns its place (CLAUDE.md §3: the data element is
// the only door to data), so the core never opens a store's files: it asks each store's own door, built by that store's agent, one contract:
//   GET    <door> → { ok, element, held: { count, bytes } }      what the store keeps of that element, nothing changed
//   DELETE <door> → { ok, element, removed: { count, bytes } }   all of it gone; nothing held → zeros
// with the node data key (X-Data-Secret). The data element passes /media and /vectors on to storage and vectors unchanged.
// 🔒 Only an id the registry no longer lists: a living element's place is never forgotten here (`living` refuses before any call).
// 🔒 A store that is off or has no such door yet is NAMED as a leftover, never passed over: the deletion says «ok, left: …».

const fs = require('node:fs')
const path = require('node:path')

// a native is named by its word («data», «auth», «mail»: core step 1030), so four letters are an id too
const ID = /^[a-z][a-z0-9]{1,23}$/
// the core's own places that look like an id but are no element: the main agent's folder, the node, the core
const RESERVED = new Set(['build', 'node', 'core', 'architect'])

// [store, the element whose port answers, the door for an id]
const STORES = [
  ['data', 'data', (id) => `/db/elements/${id}`],
  ['storage', 'data', (id) => `/media/elements/${id}`],
  ['vectors', 'data', (id) => `/vectors/elements/${id}`],
  ['graph', 'graph', (id) => `/api/graph-element?element=${id}`],
  ['memory', 'memory', (id) => `/api/memory-element?element=${id}`],
]

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return fallback }
}

function dataSecret(root) {
  try {
    for (const line of fs.readFileSync(path.join(root, '.env.local'), 'utf8').split(/\r?\n/)) {
      const m = line.match(/^DATA_SECRET=(.*)$/)
      if (m && m[1].trim()) return m[1].trim().replace(/^["']|["']$/g, '')
    }
  } catch { /* no key — every store is named as a leftover */ }
  return ''
}

function services(root) {
  return readJson(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), {}).services ?? []
}

/** True when the registry still lists the id — its place is not to be forgotten. */
function living(root, id) {
  return services(root).some((s) => s.id === id)
}

async function ask(root, id, method, { timeout = 30_000, skip = [] } = {}) {
  if (!ID.test(String(id)) || RESERVED.has(String(id))) return [{ store: '*', ok: false, why: 'bad-id' }]
  if (method === 'DELETE' && living(root, id)) return [{ store: '*', ok: false, why: 'living' }]
  const key = dataSecret(root)
  const list = services(root)
  const out = []
  for (const [store, host, door] of STORES) {
    // a store the person chose to keep («всё, кроме памяти») is named, never asked
    if (skip.includes(store)) { out.push({ store, ok: false, why: 'kept' }); continue }
    const el = list.find((s) => s.id === host)
    if (!el?.port) { out.push({ store, ok: false, why: 'no-element' }); continue }
    if (el.off) { out.push({ store, ok: false, why: 'off' }); continue }
    if (!key) { out.push({ store, ok: false, why: 'no-key' }); continue }
    try {
      const r = await fetch(`http://localhost:${el.port}${door(id)}`, { method, headers: { 'X-Data-Secret': key }, signal: AbortSignal.timeout(timeout) })
      const body = await r.json().catch(() => null)
      if (r.status === 404 && !body?.ok) { out.push({ store, ok: false, why: 'no-door' }); continue }
      if (!r.ok || !body?.ok) { out.push({ store, ok: false, why: `http-${r.status}`, detail: body?.error ?? null }); continue }
      const n = (method === 'DELETE' ? body.removed : body.held) ?? {}
      out.push({ store, ok: true, count: Number(n.count) || 0, bytes: Number(n.bytes) || 0 })
    } catch (e) {
      out.push({ store, ok: false, why: 'no-answer', detail: String(e?.name ?? e) })
    }
  }
  return out
}

/** What every store keeps of the element — nothing changed. */
const heldBy = (root, id, o) => ask(root, id, 'GET', o)
/** Every store forgets the element; only for an id the registry no longer lists. */
const forget = (root, id, o) => ask(root, id, 'DELETE', o)

/** One line for a deletion's step: «data 139/4.5 MB · storage 0 · … · left: memory (off)». */
function line(results) {
  const mb = (b) => (b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : b >= 1e3 ? `${Math.round(b / 1e3)} KB` : `${b} B`)
  const done = results.filter((r) => r.ok).map((r) => `${r.store} ${r.count}${r.bytes ? `/${mb(r.bytes)}` : ''}`)
  const left = results.filter((r) => !r.ok).map((r) => `${r.store} (${r.why})`)
  return [done.join(' · '), left.length ? `left: ${left.join(', ')}` : ''].filter(Boolean).join(' · ')
}

/** Every id that was ever in this node's registry (its git history) and is not there now — the candidates of the old leftovers. */
function deadIds(root) {
  const { spawnSync } = require('node:child_process')
  const r = spawnSync('git', ['log', '-p', '--format=', '--', 'WEB4-ITEMS-REGISTRY/web4-items.json'], { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, windowsHide: true })
  const seen = new Set()
  for (const m of (r.stdout ?? '').matchAll(/^[-+ ]\s*"id":\s*"([a-z][a-z0-9]{4,23})"/gm)) seen.add(m[1])
  const alive = new Set(services(root).map((s) => s.id))
  return [...seen].filter((id) => !alive.has(id)).sort()
}

module.exports = { STORES, living, heldBy, forget, line, deadIds }
