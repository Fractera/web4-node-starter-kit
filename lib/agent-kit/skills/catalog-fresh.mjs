// FRESH CATALOG CARDS FOR OLD NODES (node step 958-5). fractera.ai's letter (Roma 621/623): «когда мы будем добавлять новые навыки будут ли
// там в том числе у Старых пользователей автоматически появляться». The catalog `catalog/cards.jsonl` (11 MB) arrives only with a node's
// update; a skill marked after it waits for that update. Now a small file of FRESH cards lives beside it in Fractera's public repository —
// the same shape and the same marking as `cards.jsonl`, written only by Fractera's own catalog work — and every node reads it live: when
// it is asked and its disk copy (`data/node/catalog-fresh.json`) is older than an hour, one GET, 3 s, `If-None-Match`. No timer (CLAUDE.md
// §6); silent, 404 or nonsense → the last copy, no copy → none, never an error. 🔒 Only from Fractera's repository, never from the showcase
// or an element (one mistake or break-in there would reach every node): the showcase gives LINKS, skills come from here. A fresh card is
// handed exactly like a catalog card — its files from Fractera's store or GitHub, installed only when their folder's fingerprint equals the
// card's `folderSha` (`scripts/catalog/adopt.mjs`). Bare `node` reads it — hence `.mjs`, no `@/` imports.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

export const FRESH_URL = 'https://raw.githubusercontent.com/Fractera/web4-node-starter-kit/main/lib/agent-kit/skills/catalog/fresh-cards.jsonl'
export const FRESH_TTL_MS = 60 * 60_000
const TIMEOUT_MS = 3000
const MAX_BYTES = 2_000_000
const fileOf = (root) => join(root, 'data', 'node', 'catalog-fresh.json')
const ID = /^[\w.-]+\/[\w.-]+@[\w.:-]+$/

/** One card of the fresh file, or null when it lacks what a catalog card must carry to be handed safely. */
export function freshCard(c) {
  if (!c || typeof c !== 'object' || !ID.test(String(c.id ?? ''))) return null
  if (typeof c.source !== 'string' || typeof c.skill !== 'string' || !/^[0-9a-f]{12,64}$/.test(String(c.folderSha ?? ''))) return null
  if (`${c.source}@${c.skill}`.toLowerCase() !== String(c.id).toLowerCase()) return null
  // a store reference is taken only from Fractera's own store
  const store = c.store && c.store.repo === 'Fractera/fractera-skills-store' && /^[0-9a-f]{40}$/.test(String(c.store.commit ?? ''))
    ? { repo: c.store.repo, commit: c.store.commit, manifest: `https://raw.githubusercontent.com/Fractera/fractera-skills-store/${c.store.commit}/manifest.json` }
    : null
  return { ...c, store, fresh: true }
}

/** The fresh file's text → its valid cards. */
export function parseFresh(text) {
  const out = []
  for (const line of String(text ?? '').split('\n')) {
    if (!line.trim()) continue
    let c = null
    try { c = freshCard(JSON.parse(line)) } catch { /* a broken line is skipped */ }
    if (c && !out.some((x) => x.id.toLowerCase() === c.id.toLowerCase())) out.push(c)
  }
  return out
}

/** The disk copy only (synchronous readers: the library list, `catalogCard`). */
export function freshCardsCopy(root) {
  try {
    const j = JSON.parse(readFileSync(fileOf(root), 'utf8'))
    return Array.isArray(j?.cards) ? j.cards.map(freshCard).filter(Boolean) : []
  } catch { return [] }
}

const inflight = new Map()

/** The fresh cards now; asks Fractera's repository only when the copy is older than an hour.
 *  @param {string} root @param {{ fetchFn?: typeof fetch, now?: () => number }} [o] */
export async function freshCards(root, { fetchFn = fetch, now = Date.now } = {}) {
  let copy = null
  try { copy = JSON.parse(readFileSync(fileOf(root), 'utf8')) } catch { /* none yet */ }
  if (copy && now() - (copy.tried ?? 0) < FRESH_TTL_MS) return freshCardsCopy(root)
  if (inflight.has(root)) return inflight.get(root)
  const ask = (async () => {
    const next = { cards: Array.isArray(copy?.cards) ? copy.cards : [], etag: copy?.etag ?? null, tried: now() }
    try {
      const r = await fetchFn(FRESH_URL, { headers: next.etag ? { 'If-None-Match': next.etag } : {}, signal: AbortSignal.timeout(TIMEOUT_MS) })
      if (r.status === 200) {
        const text = await r.text()
        if (text.length <= MAX_BYTES) Object.assign(next, { cards: parseFresh(text), etag: r.headers.get('etag') })
      }
    } catch { /* silent — the last copy */ }
    try { mkdirSync(dirname(fileOf(root)), { recursive: true }); writeFileSync(fileOf(root), `${JSON.stringify(next)}\n`) } catch { /* next ask tries again */ }
    return next.cards.map(freshCard).filter(Boolean)
  })()
  inflight.set(root, ask)
  try { return await ask } finally { inflight.delete(root) }
}
