'use strict'
// @local — the rules of the eyes door (core step 963-1, app/api/node/eyes): which options of scripts/eyes.mjs an element may pass, and
// which paths are its own. The door builds the address from the element's own port; these rules keep a neighbour and the outside away.
const VALUED = new Set(['--click', '--measure', '--width', '--height', '--wait', '--locale'])
const BARE = new Set(['--dark', '--light', '--full', '--top', '--no-js', '--telegram'])

/** Only the script's own options; a value never starts with «--» and stays short. → { ok, args } or { ok: false, bad }. */
function cleanArgs(raw) {
  const list = Array.isArray(raw) ? raw.map(String) : []
  const out = []
  for (let i = 0; i < list.length; i++) {
    const a = list[i]
    if (BARE.has(a)) { out.push(a); continue }
    if (VALUED.has(a)) {
      const v = list[i + 1]
      if (v === undefined || v.startsWith('--') || v.length > 300) return { ok: false, bad: a }
      if (['--width', '--height', '--wait'].includes(a) && !/^\d{1,5}$/.test(v)) return { ok: false, bad: a }
      out.push(a, v); i++; continue
    }
    return { ok: false, bad: a }
  }
  return out.length > 40 ? { ok: false, bad: 'too many' } : { ok: true, args: out }
}

/** A path of the element's own server: «/…», no scheme, no host, no «//», no «..», no backslash. */
const ownPath = (p) => (typeof p === 'string' && /^\/\S*$/.test(p) && !p.startsWith('//') && !p.includes('..') && !p.includes('\\') && !p.includes('@') && p.length <= 500 ? p : null)

module.exports = { cleanArgs, ownPath }
