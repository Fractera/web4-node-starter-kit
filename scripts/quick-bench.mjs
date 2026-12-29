#!/usr/bin/env node
// THE BENCH OF THE QUICK ROUTER (core step 1011-14; Roma, 2026-12-25, Telegram 4463: «чтобы на каких-либо кейсов она не спотыкалась»): every sample goes through the live start (lib/agent-kit/router-run.cjs
// `quick`), code grades the letter and the number of the matter; the line is printed for a person to read, its language and length are graded. A sample that failed is asked once more, as in the other benches,
// and the receipt says how many were right at once. A whole pass writes quick.receipt.json; npm run check:packs refuses another text.
//   node scripts/quick-bench.mjs [--only <id,id>] [--lanes 6] [--model sonnet] [--cases <file>] [--show]
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inLanes } from './ahead-fails.mjs'
import { sha, text } from './check-packs.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), DIR = join(ROOT, 'lib', 'instructions', 'element-v2')
const { quick, quickText, QUICK } = createRequire(import.meta.url)('../lib/agent-kit/router-run.cjs')
const args = process.argv.slice(2), one = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d }
const file = one('cases', join(DIR, 'quick.cases.json')), model = one('model', QUICK.model), only = one('only', null)?.split(',') ?? null
const packHash = () => sha(text(join(DIR, 'quick.md'))), before = [packHash(), sha(text(file))], bench = JSON.parse(readFileSync(file, 'utf8'))
const cases = bench.cases.filter((c) => !only || only.includes(c.id))
const cyr = (s) => /[а-яё]/i.test(s)
function grade(c, r) {
  const want = c.want.split('/')
  if (!want.includes(r.letter)) return `${r.letter ?? 'no letter'}${r.m ?? ''} instead of ${c.want}${c.m ?? ''}`
  if (r.letter === 'M' && r.m !== c.m) return `matter ${r.m} instead of ${c.m}`
  // the place they say they are in now (1036-6): `moved` — one zone or several names of it; absent — a mark there is a false alarm
  const there = [c.moved ?? []].flat()
  if (r.moved ? !there.includes(r.moved) : there.length > 0) return `${r.moved ? `moved to ${r.moved}` : 'no move'} instead of ${there.join(' or ') || 'none'}`
  if (r.letter === 'H' || r.letter === 'L' || r.letter === 'D') return null
  // the name of what hides behind a question, for the key under its answer: there, or not there
  if (r.letter === 'Q') return c.plan === true && !r.line ? 'no name of the matter behind it' : c.plan === false && r.line ? `a matter where there is none: ${r.line}` : !r.line ? null : cyr(r.line) !== cyr(c.said) ? `a name in another language: ${r.line}` : r.line.split(/\s+/).length > 7 ? `a name of ${r.line.split(/\s+/).length} words: ${r.line}` : null
  if (!r.line) return 'no line'
  if (cyr(r.line) !== cyr(c.said)) return `a line in another language: ${r.line}`
  return r.line.split(/\s+/).length > 24 ? `a line of ${r.line.split(/\s+/).length} words` : null
}
let first = 0, bad = 0, usd = 0
const ms = []
await inLanes(cases, Number(one('lanes', 6)), async (c) => {
  const w = bench.worlds[c.in], input = quickText({ message: c.said, recent: w.recent ?? [], cands: w.open })
  let why = null
  for (const turn of [1, 2]) {
    const r = await quick(input, { model, timeoutMs: 30_000 })
    // the account turns calls away: nobody has read the sentence, so nothing is graded and nothing more is asked
    if (r.refused) { console.log(`===QUICK_BENCH_STOPPED=== ${r.err} — ${first} of ${cases.length} were right at once until then; no receipt, run it again when calls are taken`); process.exit(2) }
    usd += r.usd ?? 0
    if (turn === 1) ms.push(r.ms)
    why = r.err ? `the call failed: ${r.err}` : grade(c, r)
    if (!why) { if (turn === 1) first += 1; if (args.includes('--show')) console.log(`  ${r.moved ? `[${r.moved}] ` : ''}${r.letter}${r.m ?? ''} «${c.said.slice(0, 70)}» → ${r.line}`); return }
    console.log(`✗ ${c.id} (${turn}) — ${why} — «${c.said.slice(0, 90)}»`)
  }
  bad += 1
})
ms.sort((a, b) => a - b)
console.log(`===QUICK_BENCH=== ${cases.length - bad}/${cases.length}, ${first} at once · ${model} · the line whole p50 ${ms[ms.length >> 1]} p90 ${ms[Math.floor(ms.length * 0.9)]} ms · $${usd.toFixed(3)}`)
if (only || model !== QUICK.model) process.exit(bad ? 1 : 0)
if (packHash() !== before[0] || sha(text(file)) !== before[1]) { console.error('the pack changed while it was benched — no receipt'); process.exit(1) }
if (bad) process.exit(1)
writeFileSync(join(DIR, 'quick.receipt.json'), `${JSON.stringify({ _: 'Written only by scripts/quick-bench.mjs (1011-14): the text its bench ran on and every set that passed whole on it; «first» — how many were right with no second try.', pack: 'quick.md', hash: before[0],
  sets: { [basename(file)]: { at: new Date().toISOString(), cases: cases.length, passed: cases.length, first, casesHash: before[1], model: `${QUICK.model} ${QUICK.effort}` } } }, null, 2)}\n`)
