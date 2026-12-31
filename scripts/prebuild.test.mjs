// THE CORE'S CHECKS ARE A LIST (node step 1038-14): how lib/deploy/prebuild-run.mjs runs them, that the list of scripts/prebuild.mjs is whole, and
// that no command of package.json is longer than Windows takes. The real list is only read here, never run.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stepLines } from '../lib/deploy/prebuild-list.mjs'
import { fileOf, lanesHere, runAll } from '../lib/deploy/prebuild-run.mjs'
import { longLines } from './check-ps1.mjs'
import { CHECKS, WRITERS } from './prebuild.mjs'

const require = createRequire(import.meta.url)
const { causeOf } = require('../lib/deploy/build-failure.cjs')
const { failureOf, planOf } = require('../lib/deploy/install-check.cjs')
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const TMP = mkdtempSync(join(tmpdir(), 'prebuild-'))
let n = 0, folders = 0
const t = async (name, fn) => { await fn(); n += 1; console.log(`  ✓ ${name}`) }

/** A folder of small programs and its run → { ok, red, alone, ran, log, has }. */
async function folder(files, o) {
  const root = join(TMP, `f${++folders}`), log = []
  mkdirSync(root, { recursive: true })
  for (const [name, text] of Object.entries(files)) writeFileSync(join(root, name), text)
  const r = await runAll({ root, writers: [], checks: [], lanes: 2, say: (l) => log.push(l), ...o })
  return { ...r, log: log.join('\n'), has: (f) => existsSync(join(root, f)) }
}
const good = 'console.log("said by a green one")\n'
const bad = (words) => `console.log("the lines before")\nthrow new Error("${words}")\n`
const mark = (f) => `import { writeFileSync } from 'node:fs'\nwriteFileSync('${f}', '')\n`
const waits = (mine, other) => `import { existsSync, writeFileSync } from 'node:fs'\nwriteFileSync('${mine}', '')\nfor (let i = 0; i < 200 && !existsSync('${other}'); i++) await new Promise((ok) => setTimeout(ok, 50))\nif (!existsSync('${other}')) throw new Error('nobody stood beside me')\n`

await Promise.all([
  t('all green: one line each, their own words stay out of the log', async () => {
    const r = await folder({ 'w.mjs': good, 'a.mjs': good, 'b.mjs': good }, { writers: ['w.mjs'], checks: ['a.mjs', '--no-warnings b.mjs'] })
    assert.equal(r.ok, true); assert.match(r.log, /^· 1\/3 w\.mjs [\d.]+ s$/m); assert.match(r.log, /^· \d\/3 --no-warnings b\.mjs /m)
    assert.match(r.log, /===PREBUILD_OK=== 3 of 3, 2 at a time/); assert.doesNotMatch(r.log, /said by a green one/)
  }),
  t('a red writer stops everything: nothing after it is touched', async () => {
    const r = await folder({ 'w1.mjs': bad('another node lives here'), 'w2.mjs': mark('w2.done'), 'a.mjs': mark('a.done') }, { writers: ['w1.mjs', 'w2.mjs'], checks: ['a.mjs'] })
    assert.deepEqual([r.ok, r.ran, r.has('w2.done'), r.has('a.done')], [false, 1, false, false]); assert.match(r.log, /===PREBUILD_FAILED=== 0 of 3/)
  }),
  t('a red check: the others still run, its words stand whole, the cause has its name for whoever reads the log', async () => {
    const r = await folder({ 'a.mjs': mark('a.done'), 'b.mjs': bad('1 !== 2'), 'c.mjs': mark('c.done') }, { checks: ['a.mjs', 'b.mjs', 'c.mjs'] })
    assert.deepEqual([r.ok, r.ran, r.has('a.done'), r.has('c.done')], [false, 3, true, true]); assert.match(r.log, /^✗ b\.mjs\nthe lines before\n/m)
    const why = { kind: 'guard', passing: false, detail: 'b.mjs — 1 !== 2' }
    assert.deepEqual(causeOf(r.log), why, 'the page of the build, Telegram')
    const { kind, passing, detail } = failureOf({ step: 'node scripts/prebuild.mjs', out: r.log }); assert.deepEqual({ kind, passing, detail }, why, 'an installer of elements')
  }),
  t('two red ones: both are printed, the mark names the second too', async () => {
    const r = await folder({ 'a.mjs': bad('first'), 'b.mjs': bad('second') }, { checks: ['a.mjs', 'b.mjs'], lanes: 1 })
    assert.equal(r.red.length, 2); assert.match(r.log, /===STEP_FAILED=== guard · a\.mjs — first \(and 1 more: b\.mjs\)/); assert.match(r.log, /^✗ b\.mjs$/m)
  }),
  t('red beside the others and green alone: it passes and is said; with one lane nothing is run twice', async () => {
    const once = `import { existsSync, writeFileSync } from 'node:fs'\nif (!existsSync('seen')) { writeFileSync('seen', ''); throw new Error('the port is taken') }\n`
    const r = await folder({ 'a.mjs': once, 'b.mjs': good }, { checks: ['a.mjs', 'b.mjs'] })
    assert.deepEqual([r.ok, r.alone], [true, ['a.mjs']]); assert.match(r.log, /a\.mjs: red beside the others, green alone/)
    const one = await folder({ 'a.mjs': once }, { checks: ['a.mjs'], lanes: 1 }); assert.equal(one.ok, false)
  }),
  t('they really stand side by side', async () => assert.equal((await folder({ 'a.mjs': waits('a', 'b'), 'b.mjs': waits('b', 'a') }, { checks: ['a.mjs', 'b.mjs'] })).ok, true)),
  t('a line of the list whose file is gone is red, in words', async () => {
    const r = await folder({ 'a.mjs': good }, { checks: ['a.mjs', '--no-warnings gone.test.mjs'] })
    assert.equal(r.ok, false); assert.match(r.log, /STEP_FAILED=== guard · gone\.test\.mjs — it stands on the list and its file is gone/)
  }),
  t('a program of its own that keeps the pipe does not hold the list; one without an end is cut', async () => {
    const at = Date.now()
    const held = `import { spawn } from 'node:child_process'\nimport { tmpdir } from 'node:os'\nspawn(process.execPath, ['-e', 'setTimeout(() => {}, 9000)'], { stdio: 'inherit', detached: true, windowsHide: true, cwd: tmpdir() }).unref()\n`
    assert.equal((await folder({ 'a.mjs': held }, { checks: ['a.mjs'] })).ok, true); assert.ok(Date.now() - at < 8000, `${Date.now() - at} ms`)
    const r = await folder({ 'a.mjs': 'setInterval(() => {}, 1000)\n' }, { checks: ['a.mjs'], lanes: 1, limit: 1500 })
    assert.equal(r.ok, false); assert.match(r.log, /a\.mjs — no end in 2 s/)
  }),
])
await t('half of the processors, four at most, or what is asked', () => assert.deepEqual([1, 2, 4, 8, 64].map((c) => lanesHere(c, '')).concat(lanesHere(8, '6')), [1, 1, 2, 4, 4, 6]))
await t('the list is whole: no line twice, every file is there, another node and a foreign repository are looked at before anything is written', () => {
  const all = [...WRITERS, ...CHECKS]
  assert.equal(new Set(all).size, all.length); assert.deepEqual(all.filter((l) => !existsSync(join(ROOT, fileOf(l)))), [])
  assert.equal(WRITERS[0], 'scripts/check-local.mjs'); assert.ok(WRITERS.indexOf('scripts/check-origin.mjs') < WRITERS.indexOf('scripts/sync-site-design.mjs'))
})
const { scripts } = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
const lines = await stepLines(ROOT, scripts.prebuild)
await t('an update and a first installation take the same list without its proofs', () => {
  assert.equal(scripts.prebuild, 'node scripts/prebuild.mjs'); assert.deepEqual(lines, [...WRITERS, ...CHECKS].map((l) => `node ${l}`))
  const p = planOf({ prebuild: lines.join(' && ') }, { proven: true })
  assert.equal(p.apart, true); assert.ok(p.steps.length > 60 && p.left > 100); assert.deepEqual(p.steps.slice(0, WRITERS.length).map((s) => s.text), WRITERS.map((l) => `node ${l}`))
  assert.ok(p.steps.every((s) => !/\.test\.|--spoil/.test(s.text)))
})
await t('no command is longer than Windows takes; the one line of all the checks, as 1.3.48 had it, is refused', () => {
  assert.deepEqual(longLines(scripts), []); assert.deepEqual(longLines({ prebuild: lines.join(' && ') }).map((x) => x.name), ['prebuild'])
  assert.deepEqual(longLines({ a: 'x'.repeat(8000), b: 'x'.repeat(8001) }), [{ name: 'b', length: 8001 }])
})
rmSync(TMP, { recursive: true, force: true, maxRetries: 3 })
console.log(`===PREBUILD_TEST_OK=== ${n}`)
process.exit(0) // the program that kept the pipe lives a few seconds more
