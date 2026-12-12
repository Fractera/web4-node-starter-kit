// WHICH DESIGN SKILLS HAVE A LIVING PAGE (node step 958). fractera.ai's letter, Roma 621 and his «Да» 623 there, forwarded on 2026-12-12
// (Telegram 890; on the Mac, 907 «пожалуйста сам»): the showcase https://design.fractera.ai holds real full-width pages made by design
// skills; the place of choice — an element's «Строительство → Дизайн» and the panel's design search — must show which skills have one and
// open it with one press, and a node installed long ago must get every new page without an update.
// The showcase's public list `index.json` is read live when the library is asked and the copy on disk is older than an hour: one GET, 3 s,
// `If-None-Match`. No timer (CLAUDE.md §6). Silent, an error or nonsense → the last copy; no copy → no badges and no error; a failed try
// waits its hour too, so a closed showcase costs one wait, not one per page. The showcase gives LINKS only — a skill itself comes from
// Fractera's checked catalog, never from here. Bare `node` reads it (tests) — hence `.mjs`, no `@/` imports.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

/** The showcase — one constant of the core, never of a template. */
export const SHOWCASE = 'https://design.fractera.ai'
export const PREVIEWS_TTL_MS = 60 * 60_000
const TIMEOUT_MS = 3000
const fileOf = (root) => join(root, 'data', 'node', 'design-previews.json')

/** The join key of a skill: `<owner up to «/»>/<skill name>` in lower case — the base's mark and the showcase's id differ, these agree. */
export function previewKey(source, skill) {
  const owner = String(source ?? '').trim().toLowerCase().split('/')[0]
  const name = String(skill ?? '').trim().toLowerCase()
  return owner && name ? `${owner}/${name}` : ''
}

/** A page path the showcase may give: its own host only — `//x`, `https:`, `javascript:` and anything odd → null. */
export function safePage(page) {
  const p = String(page ?? '')
  return /^\/(?!\/)[A-Za-z0-9._~\-/]*$/.test(p) && !p.includes('..') ? `${SHOWCASE}${p}` : null
}

/** The showcase's list → `{ key: { url, made } }`; entries without a safe page are dropped. */
export function previewMap(list) {
  const out = {}
  for (const p of Array.isArray(list?.previews) ? list.previews : []) {
    const key = previewKey(p?.source, p?.skill)
    const url = safePage(p?.page)
    if (key && url && !out[key]) out[key] = { url, made: typeof p?.made === 'string' ? p.made.slice(0, 10) : null }
  }
  return out
}

function readCopy(root) {
  try {
    const j = JSON.parse(readFileSync(fileOf(root), 'utf8'))
    return j && typeof j === 'object' && j.map && typeof j.map === 'object' ? j : null
  } catch { return null }
}

function writeCopy(root, copy) {
  try { mkdirSync(dirname(fileOf(root)), { recursive: true }); writeFileSync(fileOf(root), `${JSON.stringify(copy)}\n`) } catch { /* the next ask tries again */ }
}

const inflight = new Map()

/**
 * The previews now: `{ key: { url, made } }`. Asks the showcase only when the copy is older than an hour.
 * @param {string} root @param {{ fetchFn?: typeof fetch, now?: () => number }} [o]
 */
export async function designPreviews(root, { fetchFn = fetch, now = Date.now } = {}) {
  const copy = readCopy(root)
  if (copy && now() - (copy.tried ?? 0) < PREVIEWS_TTL_MS) return copy.map
  if (inflight.has(root)) return inflight.get(root)
  const ask = (async () => {
    const next = { map: copy?.map ?? {}, etag: copy?.etag ?? null, tried: now(), got: copy?.got ?? null }
    try {
      const r = await fetchFn(`${SHOWCASE}/index.json`, { headers: next.etag ? { 'If-None-Match': next.etag } : {}, signal: AbortSignal.timeout(TIMEOUT_MS) })
      if (r.status === 200) {
        const list = await r.json()
        if (list && Array.isArray(list.previews)) Object.assign(next, { map: previewMap(list), etag: r.headers.get('etag'), got: now() })
      }
    } catch { /* silent showcase — the last copy */ }
    writeCopy(root, next)
    return next.map
  })()
  inflight.set(root, ask)
  try { return await ask } finally { inflight.delete(root) }
}

/** Each skill gets `preview: { url, made } | null`. */
export function withPreviews(skills, map) {
  return (skills ?? []).map((s) => ({ ...s, preview: map?.[previewKey(s?.source, s?.name)] ?? null }))
}
