// The person's interests of an agent (node step 891-2; skill `proactivity`): npm run interests -- <verb> …
//   add "<1–4 words>" --said "<the person's own words>" [--also "<a>; <b>; <c>"] [--kept]   kept for the match before a message
//   list | forget <key> | pause <key> | resume <key>                                         what is kept; «не напоминай про X» → forget
//   calibrate                                                                                 the threshold's check and proof sets again
// --agent <id>: whose list (default: the main agent `build`). An element uses its own `npm run interests` (the core's door).
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const I = require('../lib/agent-kit/memory/interests.cjs')
const argv = process.argv.slice(2)
const flag = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null }
const VALUED = new Set(['--said', '--also', '--agent'])
const pos = argv.filter((a, i) => !a.startsWith('--') && !VALUED.has(argv[i - 1]))
const [verb, ...rest] = pos
const agent = flag('--agent') ?? 'build'
const key = rest.join(' ')
const fail = (why) => { console.log(`===INTERESTS_FAIL=== ${why}`); process.exit(1) }

if (verb === 'add') {
  const r = await I.add(agent, key, flag('--said') ?? '', { also: flag('--also') ?? [], kept: argv.includes('--kept'), root: ROOT })
  if (!r.ok) fail(r.why)
  console.log(`===INTERESTS_OK=== «${r.item.key}» kept for ${agent} (${r.words}/${I.MAX_WORDS} words; ${r.vector})`)
} else if (verb === 'list') {
  const r = I.list(agent, { root: ROOT })
  console.log(`===INTERESTS_LIST=== ${agent}: ${r.items.length} interest(s), ${r.words}/${r.max} words`)
  for (const i of r.items) console.log(`- «${i.key}»${i.paused ? ' (paused)' : ''} — ${i.at.slice(0, 10)}: «${i.said}»${i.hinted ? ` · last footnote ${i.hinted.slice(0, 10)}` : ''}`)
} else if (verb === 'forget') {
  const r = await I.forget(agent, key, { root: ROOT })
  if (!r.ok) fail(r.why)
  console.log(`===INTERESTS_OK=== «${r.item.key}» forgotten for ${agent}`)
} else if (verb === 'pause' || verb === 'resume') {
  const r = I.pause(agent, key, verb === 'pause', { root: ROOT })
  if (!r.ok) fail(r.why)
  console.log(`===INTERESTS_OK=== «${r.item.key}» ${verb === 'pause' ? 'paused' : 'resumed'} for ${agent}`)
} else if (verb === 'calibrate') {
  // A throw-away agent's collection: the five interests of the sets with their related phrases, every message of both sets, then gone.
  const S = require('../lib/agent-kit/memory/interests-sets.json')
  const door = I.vectorDoor(ROOT)
  if (!door) fail('no vector element or data key now')
  const tmp = 'calibration'
  const store = join(ROOT, 'data', 'node', 'memory', 'interests', `${tmp}.json`)
  for (const it of S.interests) { const r = await I.add(tmp, it.key, it.said, { also: it.also, root: ROOT }); if (!r.ok) fail(r.why) }
  const keys = S.interests.map((i) => i.key)
  for (const set of ['check', 'proof']) {
    let hits = 0
    let falses = 0
    const misses = []
    for (const [n, m] of S[set].related) { const h = await I.match(tmp, m, { root: ROOT, mark: false }); if (h?.item.key === keys[n]) hits += 1; else misses.push(m) }
    const wrong = []
    for (const m of S[set].unrelated) { const h = await I.match(tmp, m, { root: ROOT, mark: false }); if (h) { falses += 1; wrong.push(m) } }
    console.log(`${set}: hits ${hits}/${S[set].related.length}, false ${falses}/${S[set].unrelated.length} at ${I.MIN_SCORE}${misses.length ? ` · missed: ${misses.join('; ')}` : ''}${wrong.length ? ` · false: ${wrong.join('; ')}` : ''}`)
  }
  for (const k of keys) await I.forget(tmp, k, { root: ROOT })
  try { (await import('node:fs')).rmSync(store, { force: true }) } catch { /* gone */ }
} else {
  fail('npm run interests -- add "<key>" --said "<their words>" [--also "<a>; <b>"] [--kept] | list | forget <key> | pause <key> | resume <key> | calibrate  [--agent <id>]')
}
