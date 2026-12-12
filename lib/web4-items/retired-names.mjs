// A RENAMED ELEMENT'S OLD NAMES KEEP ANSWERING (node step 957). fractera.ai's main agent, forwarded by Roma (Telegram 871, 2026-12-12):
// `tiho3.fractera.ai` answered nothing six hours after it became `designs`, and `designs.fractera.ai` nothing after it became `design` —
// every link given away, every search result and every node reading a file there broke silently. Roma's «Сделай это» (875) on the plan
// `new-steps/957/957-main.md`. The record `data/node/retired-names.json` — `{ "<old host>": { id, to, since, until } }` — is written by a
// rename on both roads (the tunnel here, nginx on a dedicated server) instead of dropping the old names; the old name answers 308 to the new
// one with the same path and query until `until`. No timer (CLAUDE.md §6): an expired name is dropped by the next writer of the names.
// Bare `node` reads it (the server's scripts, the proxy) — hence `.mjs`, no `@/` imports.
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

export const KEEP_DAYS = 90
const HOST = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/
const fileOf = (root) => join(root, 'data', 'node', 'retired-names.json')
const iso = (ms) => new Date(ms).toISOString()

/** The whole record, expired names included. */
export function readRetired(root = process.cwd()) {
  try {
    const j = JSON.parse(readFileSync(fileOf(root), 'utf8'))
    return j && typeof j === 'object' && !Array.isArray(j) ? j : {}
  } catch { return {} }
}

function write(root, j) {
  mkdirSync(dirname(fileOf(root)), { recursive: true })
  writeFileSync(fileOf(root), `${JSON.stringify(j, null, 2)}\n`)
  cache = null
}

/**
 * The element `id` left `old` for `to`: `old` redirects to `to` for `days`; every older name of the same element now points at the newest,
 * and the new name is never its own redirect. Returns the record of `old`, or null when nothing is to keep.
 * @param {string} root @param {{ id: string, old: string, to: string, now?: number, days?: number }} o
 */
export function retireName(root, { id, old, to, now = Date.now(), days = KEEP_DAYS }) {
  const from = String(old).toLowerCase(), dest = String(to).toLowerCase()
  if (!HOST.test(from) || !HOST.test(dest) || from === dest) return null
  const j = readRetired(root)
  for (const h of Object.keys(j)) if (j[h]?.id === id) j[h].to = dest
  delete j[dest]
  j[from] = { id, to: dest, since: iso(now), until: iso(now + days * 86_400_000) }
  write(root, j)
  return j[from]
}

/** The names that still redirect. */
export function activeRetired(root = process.cwd(), now = Date.now()) {
  const out = {}
  for (const [h, r] of Object.entries(readRetired(root))) if (r && typeof r.to === 'string' && Date.parse(r.until) > now) out[h] = r
  return out
}

/** Drop the expired names; returns the hosts dropped (the caller takes their routes and records away). */
export function sweepRetired(root = process.cwd(), now = Date.now()) {
  const j = readRetired(root)
  const gone = Object.keys(j).filter((h) => !(Date.parse(j[h]?.until) > now))
  if (gone.length) { for (const h of gone) delete j[h]; write(root, j) }
  return gone
}

/** «Освободить сейчас» — the old name stops redirecting at once; returns its record or null. */
export function releaseRetired(root, host) {
  const j = readRetired(root)
  const h = String(host).toLowerCase()
  const was = j[h] ?? null
  if (was) { delete j[h]; write(root, j) }
  return was
}

// the proxy asks on every request: the file is read again only when it changed
let cache = null
/** The redirect for a host, or null — `{ id, to, until }`. */
export function retiredFor(root, host, now = Date.now()) {
  const h = String(host || '').toLowerCase().replace(/:\d+$/, '')
  if (!h) return null
  let m = 0
  try { m = statSync(fileOf(root)).mtimeMs } catch { return null }
  if (!cache || cache.m !== m || cache.root !== root) cache = { m, root, all: readRetired(root) }
  const r = cache.all[h]
  return r && typeof r.to === 'string' && Date.parse(r.until) > now ? r : null
}
