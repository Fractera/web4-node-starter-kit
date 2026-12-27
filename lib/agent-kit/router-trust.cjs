#!/usr/bin/env node
// HOW OFTEN THE QUICK ROUTER ERRS, BY WHAT CAME AFTER IT (core step 1011-14; Roma, 2026-12-25, Telegram 4466: «накопить вероятность описать как это вероятность резервировать»). A model's own percent is worth
// nothing, so it is never asked for one: beside every letter the hook writes what the words turned out to be (`after` in data/node/router-live/<element>.jsonl) — `same`, or the desk they went to in the end.
// A letter that was led elsewhere too often among its last ones is not acted on by itself: the thinking router reads such a message first, until the letter earns its trust back.
// 🔒 The journal holds letters, desks, seconds and prices — never a word of the person.
//   node lib/agent-kit/router-trust.cjs [<element id>]   — the count for a person: how many of each letter, how many went elsewhere, how long the first line took
const fs = require('node:fs')
const path = require('node:path')

/** So many of a letter's last decisions are looked at; fewer than LEAST say nothing about it. */
const LAST = 60
const LEAST = 20
/** Above this share of errors the letter is read by the thinking router first. */
const TOO_MANY = 0.12
const TAIL = 512 * 1024
const NAMES = { P: 'plan', B: 'build', M: 'a matter', D: 'the diary', L: 'letters', Q: 'a question', T: 'talk', H: 'the HQ', S: 'several' }

const fileOf = (root, element) => path.join(root, 'data', 'node', 'router-live', `${element}.jsonl`)
/** The last rows of the journal that carry a letter, the oldest first. */
function rows(root, element) {
  try {
    const f = fileOf(root, element), size = fs.statSync(f).size, fd = fs.openSync(f, 'r'), buf = Buffer.alloc(Math.min(size, TAIL))
    try { fs.readSync(fd, buf, 0, buf.length, size - buf.length) } finally { fs.closeSync(fd) }
    return buf.toString('utf8').split('\n').flatMap((l) => { try { const r = JSON.parse(l); return typeof r.letter === 'string' ? [r] : [] } catch { return [] } })
  } catch { return [] }
}
/** letter → { n, moved, to: { desk: times }, ms: the middle of its line's time }. A letter read by the thinking router has no `after` and is not counted. Pure. */
function count(list, last = LAST) {
  const out = {}
  for (const letter of Object.keys(NAMES)) {
    const mine = list.filter((r) => r.letter === letter && typeof r.after === 'string').slice(-last), moved = mine.filter((r) => r.after !== 'same'), to = {}
    for (const r of moved) to[r.after] = (to[r.after] ?? 0) + 1
    const ms = mine.map((r) => r.lineMs).filter(Number.isFinite).sort((a, b) => a - b)
    if (mine.length) out[letter] = { n: mine.length, moved: moved.length, to, ms: ms[ms.length >> 1] ?? null }
  }
  return out
}
/** The letters that are not acted on by themselves now. S is the thinking router's own: it never needs a reserve. Pure. @returns {Set<string>} */
function weak(list) { return new Set(Object.entries(count(list)).filter(([letter, c]) => letter !== 'S' && c.n >= LEAST && c.moved / c.n > TOO_MANY).map(([letter]) => letter)) }

module.exports = { rows, count, weak, LAST, LEAST, TOO_MANY }

if (require.main === module) {
  const root = path.join(__dirname, '..', '..'), dir = path.join(root, 'data', 'node', 'router-live'), asked = process.argv[2]
  let ids = []
  try { ids = asked ? [asked] : fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl')).map((f) => f.slice(0, -6)) } catch { /* nobody was routed yet */ }
  for (const id of ids) {
    const list = rows(root, id), c = count(list), slow = weak(list)
    console.log(`${id}: ${list.length} message(s) read by the quick router`)
    for (const [letter, x] of Object.entries(c)) console.log(`  ${letter} ${NAMES[letter]}: ${x.n}, led elsewhere ${x.moved} (${Math.round((100 * x.moved) / x.n)} %)${x.moved ? ` — ${Object.entries(x.to).map(([k, n]) => `${k} ${n}`).join(', ')}` : ''}${x.ms ? ` · its line in ${(x.ms / 1000).toFixed(1)} s` : ''}${slow.has(letter) ? ' · 🟠 read by the thinking router first' : ''}`)
  }
  if (!ids.length) console.log('no message was routed yet')
}
