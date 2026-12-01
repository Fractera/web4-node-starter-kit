// The main agent's person's interests (node step 891-2; skill `proactivity`): npm run interests -- <verb> …
//   add "<1–4 words>" --said "<the person's own words>" [--also "<a>; <b>; <c>"] [--kept]   kept for the match before a message
//   list | forget <key> | pause <key> | resume <key>                                         what is kept; «не напоминай про X» → forget
//   calibrate                                                                                 the threshold's check and proof sets again
// The list is data/main-agent/interests.json. An element keeps its own list in its own folder with its own `npm run interests` (Roma 2757:
// an element's interests never live in the core).
import { createRequire } from 'node:module'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const I = require('../lib/agent-kit/memory/interests.cjs')
const argv = process.argv.slice(2)
const flag = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null }
const VALUED = new Set(['--said', '--also'])
const [verb, ...rest] = argv.filter((a, i) => !a.startsWith('--') && !VALUED.has(argv[i - 1]))
const key = rest.join(' ')
const file = I.fileFor(I.MAIN, { root: ROOT })
const fail = (why) => { console.log(`===INTERESTS_FAIL=== ${why}`); process.exit(1) }

if (verb === 'add') {
  const r = I.add(file, key, flag('--said') ?? '', { also: flag('--also') ?? [], kept: argv.includes('--kept') })
  if (!r.ok) fail(r.why)
  console.log(`===INTERESTS_OK=== «${r.item.key}» kept (${r.words}/${I.MAX_WORDS} words); its vectors follow at the next message`)
} else if (verb === 'list') {
  const r = I.list(file)
  console.log(`===INTERESTS_LIST=== ${r.items.length} interest(s), ${r.words}/${r.max} words`)
  for (const i of r.items) console.log(`- «${i.key}»${i.paused ? ' (paused)' : ''} — ${i.at.slice(0, 10)}: «${i.said}»${i.hinted ? ` · last footnote ${i.hinted.slice(0, 10)}` : ''}`)
} else if (verb === 'forget') {
  const r = I.forget(file, key)
  if (!r.ok) fail(r.why)
  console.log(`===INTERESTS_OK=== «${r.item.key}» forgotten`)
} else if (verb === 'pause' || verb === 'resume') {
  const r = I.pause(file, key, verb === 'pause')
  if (!r.ok) fail(r.why)
  console.log(`===INTERESTS_OK=== «${r.item.key}» ${verb === 'pause' ? 'paused' : 'resumed'}`)
} else if (verb === 'calibrate') {
  // A throw-away agent: its list and its vector index in a temporary folder, its vectors dropped at the end.
  const S = require('../lib/agent-kit/memory/interests-sets.json')
  const door = I.vectorDoor(ROOT)
  if (!door) fail('no vector element or data key now')
  const tmp = mkdtempSync(join(tmpdir(), 'interests-calibration-'))
  const list = join(tmp, 'interests.json')
  const ledgerFile = join(tmp, 'ledger.json')
  const agent = 'calibration'
  for (const it of S.interests) { const r = I.add(list, it.key, it.said, { also: it.also }); if (!r.ok) fail(r.why) }
  const keys = S.interests.map((i) => i.key)
  try {
    for (const set of ['check', 'proof']) {
      let hits = 0
      const misses = []
      const wrong = []
      for (const [n, m] of S[set].related) { const h = await I.match(agent, list, m, { root: ROOT, mark: false, door, ledgerFile }); if (h?.item.key === keys[n]) hits += 1; else misses.push(m) }
      for (const m of S[set].unrelated) { if (await I.match(agent, list, m, { root: ROOT, mark: false, door, ledgerFile })) wrong.push(m) }
      console.log(`${set}: hits ${hits}/${S[set].related.length}, false ${wrong.length}/${S[set].unrelated.length} at ${I.MIN_SCORE}${misses.length ? ` · missed: ${misses.join('; ')}` : ''}${wrong.length ? ` · false: ${wrong.join('; ')}` : ''}`)
    }
  } finally {
    await I.sync(agent, [], door, { ledgerFile })
    rmSync(tmp, { recursive: true, force: true })
  }
} else {
  fail('npm run interests -- add "<key>" --said "<their words>" [--also "<a>; <b>"] [--kept] | list | forget <key> | pause <key> | resume <key> | calibrate')
}
