// What a person's machine checks when code is installed on it, and how a failure names itself (node step 1032, part 2). Pure: text in, answers out.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { stepLines } from './prebuild-list.mjs'

const require = createRequire(import.meta.url)
const { stepsOf, isProof, planOf, passingIn, failureOf, lastLine, redact } = require('./install-check.cjs')
const { causeOf } = require('./build-failure.cjs')
let n = 0
const t = (name, fn) => { fn(); n += 1; console.log(`  ✓ ${name}`) }
const texts = (steps) => steps.map((s) => s.text)

t('a line of plain commands is cut into its steps; no line — no steps', () => {
  assert.deepEqual(texts(stepsOf('node scripts/a.mjs && npm run seed && node lib/b.test.mjs 1/5')), ['node scripts/a.mjs', 'npm run seed', 'node lib/b.test.mjs 1/5'])
  assert.deepEqual(stepsOf('node scripts/a.mjs --check')[0], { text: 'node scripts/a.mjs --check', cmd: 'node', args: ['scripts/a.mjs', '--check'], proof: false })
  assert.deepEqual(stepsOf(undefined), []); assert.deepEqual(stepsOf('  '), [])
  assert.deepEqual(texts(stepsOf('node lib/[lang]/x.test.mjs')), ['node lib/[lang]/x.test.mjs'], 'a folder of a route is a name, not a pattern')
})
t('a line a shell has to read is never cut: npm runs it whole, as before', () => {
  for (const line of ['node a.mjs || true', 'node a.mjs; node b.mjs', 'node a.mjs "x && y"', "node -e 'x'", 'A=1 node a.mjs', 'node a.mjs > out', 'node a.mjs & node b.mjs', 'node $X', 'node a.mjs && && node b.mjs', 'cd lib && node a.mjs', 'rm -rf .next && node a.mjs', 'node lib/*.test.mjs']) assert.equal(stepsOf(line), null, line)
})
t('a program of the element\'s own packages goes through npx, which never downloads; an unknown one — the line stays whole', () => {
  const hasBin = (b) => b === 'tsc'
  assert.deepEqual(stepsOf('tsc --noEmit', { hasBin })[0], { text: 'tsc --noEmit', cmd: 'npx', args: ['--no-install', 'tsc', '--noEmit'], proof: false })
  assert.equal(stepsOf('eslint .', { hasBin }), null)
})
t('a proof is a test or a self-test; a check and a generator are not', () => {
  for (const s of ['node scripts/x.test.mjs', 'node lib/engine/forks.test.mjs 1/5', 'node --test lib/a.test.mjs lib/b.test.mjs', 'node --no-warnings scripts/hosting.test.mjs', 'node scripts/test-mail.mjs', 'node scripts/test-zones.mjs lib/day/day.test.mjs', 'node scripts/check-callers.mjs --spoil', 'node scripts/check-dictionary.mjs --self', 'npm test', 'npm run test', 'npm run test:unit']) assert.equal(isProof(s), true, s)
  for (const s of ['node scripts/check-api.mjs', 'node scripts/local-fonts.mjs', 'node scripts/system-part.mjs check', 'node scripts/migrate-sections.mjs --check', 'node scripts/latest-news.mjs', 'node lib/contest-page.mjs', 'npm run seed']) assert.equal(isProof(s), false, s)
})
t('released code: the proofs are left out and counted; somebody\'s new code: every step; a line that cannot be cut: npm\'s own way', () => {
  const scripts = { prebuild: 'node scripts/gen.mjs && node scripts/check-a.mjs && node lib/a.test.mjs && node scripts/check-a.mjs --spoil', build: 'next build' }
  const short = planOf(scripts, { proven: true })
  assert.equal(short.apart, true); assert.deepEqual(texts(short.steps), ['node scripts/gen.mjs', 'node scripts/check-a.mjs']); assert.equal(short.left, 2)
  const whole = planOf(scripts, { proven: false })
  assert.equal(whole.steps.length, 4); assert.equal(whole.left, 0); assert.equal(planOf(scripts).steps.length, 4, 'nobody said it is released — it is not')
  assert.deepEqual(planOf({ prebuild: 'node a.mjs || node b.test.mjs' }, { proven: true }), { apart: false, steps: [], left: 0 })
  assert.deepEqual(planOf({ build: 'next build' }, { proven: true }), { apart: true, steps: [], left: 0 })
})
t('a template whose checks are one script says itself how a released version is checked; new code goes by the whole line', () => {
  const scripts = { prebuild: 'node scripts/prebuild.mjs', 'prebuild:released': 'node scripts/prebuild.mjs --released', build: 'next build' }
  const short = planOf(scripts, { proven: true })
  assert.deepEqual([texts(short.steps), short.own, short.left], [['node scripts/prebuild.mjs --released'], true, 0])
  assert.deepEqual([texts(planOf(scripts).steps), planOf(scripts).own], [['node scripts/prebuild.mjs'], undefined], 'somebody\'s new code is proven here, whole')
  assert.equal(planOf({ 'prebuild:released': 'node a.mjs', build: 'next build' }, { proven: true }).steps.length, 0, 'negative: no checks at all — no line for released ones')
})
t('one script of many checks: the failed check is named, not the script; a test inside it keeps the network as its own play', () => {
  const step = 'node scripts/prebuild.mjs'
  const said = '\n===PREBUILD_FAILED=== 34 of 36 checks, 11.2 s\n\n✗ scripts/check-api.mjs\n  ✗ api/x/route.ts has no @api\n===API_FAILED=== 1\n\n✗ --no-warnings lib/a.test.mjs\nAssertionError [ERR_ASSERTION]: 1 !== 2\n'
  assert.deepEqual(failureOf({ step, out: said }), { step: 'node scripts/check-api.mjs', kind: 'guard', passing: false, detail: 'scripts/check-api.mjs — api/x/route.ts has no @api' })
  assert.equal(failureOf({ step, out: said.slice(said.indexOf('✗ --no-warnings')) }).detail, 'lib/a.test.mjs — 1 !== 2')
  const net = failureOf({ step, out: '✗ lib/neighbour.test.mjs\nTypeError: fetch failed\n' })
  assert.deepEqual([net.step, net.passing], ['node lib/neighbour.test.mjs', false])
  assert.equal(failureOf({ step: 'node scripts/other.mjs', out: said }).step, 'node scripts/other.mjs', 'negative: another script\'s words are its own')
  assert.equal(failureOf({ step, out: 'SyntaxError: Unexpected token' }).step, step, 'negative: the script itself fell')
})
t('what passes by itself: the network, a held file, a killed worker, memory; a failed check and a compile error never do', () => {
  const passes = [
    ['npm error code ENOTFOUND\nnpm error network request to https://registry.npmjs.org/x failed', 'network'], ['npm error code E503', 'network'],
    ["fatal: unable to access 'https://github.com/F/x.git/': Could not resolve host: github.com", 'network'], ["fatal: unable to access 'https://github.com/F/x.git/': The requested URL returned error: 502", 'network'],
    ['error: RPC failed; curl 56 Recv failure: Connection reset by peer\nfatal: early EOF', 'network'],
    ['Failed to compile.\n\nnext/font: error:\nFailed to fetch `Inter` from Google Fonts.', 'network'],
    ['npm error code EPERM\nnpm error syscall unlink', 'held'], ["Error: EBUSY: resource busy or locked, rmdir '.next/standalone'", 'held'], ['uncaughtException Error: kill EPERM', 'held'],
    ['Next.js build worker exited with code: null and signal: SIGKILL', 'killed'], ['FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory', 'memory'],
  ]
  for (const [out, kind] of passes) assert.equal(passingIn(out), kind, out)
  const never = ['Type error: Property x does not exist', "✗ a picture\nTypeError: fetch failed\nFailed to compile.\nType error: Property x does not exist", 'AssertionError [ERR_ASSERTION]: 1 !== 2', '===API_FAILED=== 1', "fatal: unable to access 'https://github.com/F/x.git/': The requested URL returned error: 403", "error: pathspec 'tags/v1' did not match any file(s) known to git", 'посев пропущен: a.png (fetch failed)\n===STATIC_FAILED===', '']
  for (const out of never) assert.equal(passingIn(out), null, out)
  assert.equal(passingIn('ok the store is silent (ECONNREFUSED)\nAssertionError: 1 !== 2', { proof: true }), null, 'the network inside a test is the test\'s own play')
  assert.equal(passingIn('JavaScript heap out of memory', { proof: true }), 'memory')
})
t('a failure names itself: the step and its first words of failure, no path of the machine', () => {
  const test = failureOf({ step: 'node lib/mail/meaning.test.mjs', proof: true, out: "  ✓ one\nnode:internal/modules/run_main:107\n    triggerUncaughtException(\nAssertionError [ERR_ASSERTION]: the day of a letter: '27' !== '28'\n    at file:///home/fractera/web4/lib/mail/meaning.test.mjs:40:3\nNode.js v22.23.2" })
  assert.deepEqual(test, { step: 'node lib/mail/meaning.test.mjs', kind: 'guard', passing: false, detail: "lib/mail/meaning.test.mjs — the day of a letter: '27' !== '28'" })
  assert.deepEqual(failureOf({ step: 'node scripts/check-api.mjs', out: '  ✗ api/x/route.ts has no @api\n===API_FAILED=== 1' }), { step: 'node scripts/check-api.mjs', kind: 'guard', passing: false, detail: 'scripts/check-api.mjs — api/x/route.ts has no @api' })
  assert.deepEqual(failureOf({ step: 'node scripts/test-mail.mjs', proof: true, out: 'read.test.mjs — 240 s are over' }), { step: 'node scripts/test-mail.mjs', kind: 'guard', passing: false, detail: 'scripts/test-mail.mjs — read.test.mjs — 240 s are over' })
  const net = failureOf({ step: 'npm ci', out: 'npm error code ENOTFOUND\nnpm error network request to https://registry.npmjs.org/x failed' })
  assert.equal(net.kind, 'network'); assert.equal(net.passing, true); assert.match(net.detail, /^npm ci — npm error/)
  const types = failureOf({ step: 'npm run build', out: './lib/x.ts:4:2\nType error: Property x does not exist' })
  assert.equal(types.kind, 'types'); assert.equal(types.detail, 'npm run build — Type error: Property x does not exist')
  const none = failureOf({ step: 'npm run build', out: '' })
  assert.deepEqual(none, { step: 'npm run build', kind: 'unknown', passing: false, detail: 'npm run build' })
  assert.doesNotMatch(failureOf({ step: 'node a.mjs', out: "Error: ENOENT, open '/Users/somebody/node/x/y.json'" }).detail, /somebody/)
})
t('the pass\'s last line names every element, its step and where the whole output is; the cause is read back from the mark', () => {
  const f = { id: 'mail', ...failureOf({ step: 'node lib/a.test.mjs', proof: true, out: 'AssertionError: 1 !== 2' }), log: 'logs/install/mail.log' }
  const line = lastLine([f, { id: 'gone', step: null, kind: 'unknown', passing: false, detail: 'no folder' }])
  assert.match(line, /mail: lib\/a\.test\.mjs — 1 !== 2 \(logs\/install\/mail\.log\); gone: no folder/)
  assert.deepEqual(causeOf(['Error: connect ECONNREFUSED 127.0.0.1:1 (a green test\'s own)', '===STEP_FAILED=== guard · lib/a.test.mjs — 1 !== 2', '===SERVICES_INSTALL_FAILED=== 1']), { kind: 'guard', passing: false, detail: 'lib/a.test.mjs — 1 !== 2' })
  assert.deepEqual(causeOf(['===STEP_FAILED=== network · npm ci — npm error network', 'x']), { kind: 'network', passing: true, detail: 'npm ci — npm error network' })
})
t('a key inside an address never reaches a log', () => assert.equal(redact('clone https://x-access-token:ghp_abc@github.com/a/b.git and git@github.com:a/b'), 'clone https://…@github.com/a/b.git and git@github.com:a/b'))
const root = process.cwd(), lists = []
for (const d of ['.', ...(existsSync(join(root, 'data', 'workshop')) ? readdirSync(join(root, 'data', 'workshop')).map((d) => join('data', 'workshop', d)) : [])]) {
  let scripts = null
  try { scripts = JSON.parse(readFileSync(join(root, d, 'package.json'), 'utf8')).scripts } catch { continue }
  if (!scripts?.prebuild) continue
  // a template of one script says by its own line how released code is checked; of the core the list itself is asked (1038-14)
  lists.push([d, scripts['prebuild:released'] ? scripts : { ...scripts, prebuild: (await stepLines(join(root, d), scripts.prebuild)).join(' && ') }])
}
t('the core\'s own list and every template of the workshop can be cut: only their proofs are left out', () => {
  assert.equal(lists[0][0], '.')
  for (const [d, scripts] of lists) {
    const p = planOf(scripts, { proven: true })
    assert.equal(p.apart, true, d); assert.ok(p.steps.length > 0 && (p.own || p.left > 0), d)
    if (p.own) assert.ok(planOf(scripts).steps.every((s) => p.steps.some((r) => r.text === `${s.text} --released`)), `${d}: the same script, told that the code is released`)
    assert.ok(p.steps.every((s) => !/test/.test(s.text)), `${d}: ${p.steps.filter((s) => /test/.test(s.text)).map((s) => s.text)}`)
  }
})
console.log(`===INSTALL_CHECK_TEST_OK=== ${n}`)
