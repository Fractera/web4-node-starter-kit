// THE TESTS IN OTHER TIME ZONES (node step 1032, part 4): a folder with one good test, one that knows the zone of its machine, one red everywhere, one
// that is red only beside another, one without an end. Run: node scripts/proofs-by-zone.test.mjs
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const IT = join(dirname(fileURLToPath(import.meta.url)), 'proofs-by-zone.mjs')
if (process.platform === 'win32') { console.log('===PROOFS_BY_ZONE_TEST_SKIPPED=== Windows takes no time zone from TZ'); process.exit(0) }

const base = realpathSync(mkdtempSync(join(tmpdir(), 'proofs-by-zone-')))
const env = { PROOFS_ZONES_RECORD: join(base, 'record.json') }
for (const [k, v] of Object.entries(process.env)) if (!/^(GIT_|PROOFS_)/.test(k)) env[k] ??= v
const dir = join(base, 'element')
const git = (...a) => { const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid', ...a], { cwd: dir, env, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim() }
const put = (f, text) => writeFileSync(join(dir, f), text)
const commit = (what) => { git('add', '-A'); git('commit', '-q', '-m', what); return git('rev-parse', 'HEAD') }
const set = (...tests) => put('package.json', JSON.stringify({ name: 'x', scripts: { prebuild: ['node gen.mjs', 'node check.mjs', ...tests.map((t) => `node ${t}`), 'node good.test.mjs --spoil'].join(' && ') } }))
const run = (args = [dir], more = {}) => { const r = spawnSync(process.execPath, [IT, ...args], { cwd: dir, env: { ...env, ...more }, encoding: 'utf8' }); return { rc: r.status, out: `${r.stdout}${r.stderr}`, last: r.stdout.trim().split('\n').pop() } }
const record = () => (existsSync(env.PROOFS_ZONES_RECORD) ? JSON.parse(readFileSync(env.PROOFS_ZONES_RECORD, 'utf8')) : {})
let n = 0
const t = (name, fn) => { fn(); n += 1; console.log(`  ✓ ${name}`) }

try {
  spawnSync('git', ['init', '-q', '-b', 'main', dir], { env })
  put('.gitignore', 'seen\nonce\n')
  // the good one writes down its zone, and refuses to stand beside itself
  put('good.test.mjs', "import { appendFileSync, mkdirSync, rmdirSync } from 'node:fs'\nif (process.argv.includes('--spoil')) throw new Error('a guard\\'s test of itself is not asked')\nmkdirSync('alone')\nawait new Promise((ok) => setTimeout(ok, 150))\nappendFileSync('seen', process.env.TZ + ' ' + new Date(2026, 11, 28).getTimezoneOffset() + '\\n')\nrmdirSync('alone')\n")
  put('day.test.mjs', "import assert from 'node:assert/strict'\nassert.equal(new Date(2026, 11, 28).toISOString().slice(0, 10), '2026-12-28', 'the day of a letter')\n")
  put('red.test.mjs', "throw new Error('red everywhere')\n")
  put('once.test.mjs', "import { existsSync, writeFileSync } from 'node:fs'\nif (!existsSync('once')) { writeFileSync('once', '1'); throw new Error('its port is taken') }\n")
  put('stuck.test.mjs', "setInterval(() => {}, 1 << 30)\n")
  for (const f of ['gen.mjs', 'check.mjs']) put(f, "throw new Error('no test: it is not run here')\n")

  t('every test in each zone, never beside itself; the checks and the self-tests are not asked; the commit is on record', () => {
    set('good.test.mjs', 'once.test.mjs'); const sha = commit('good')
    const r = run()
    assert.equal(r.rc, 0, r.out)
    assert.deepEqual(readFileSync(join(dir, 'seen'), 'utf8').trim().split('\n').sort(), ['America/Los_Angeles 480', 'Asia/Kolkata -330', 'Asia/Vladivostok -600', 'Europe/Madrid -60'])
    assert.match(r.out, /once\.test\.mjs: red beside the others, green alone/); assert.doesNotMatch(r.out, /good\.test\.mjs: red/)
    assert.match(r.last, new RegExp(`^===PROOFS_BY_ZONE_OK=== 2 tests × 4 zones in \\d+ s; ${sha.slice(0, 8)} is on record$`))
    assert.deepEqual([record()[sha].tests, record()[sha].folder], [2, 'element'])
  })
  t('proven: that commit, and one that changed only words since; a changed test is not', () => {
    assert.equal(run(['--proven', 'HEAD']).rc, 0)
    put('README.md', 'words\n'); put('RELEASE.json', '{}\n'); commit('words')
    const w = run(['--proven', 'HEAD']); assert.equal(w.rc, 0, w.out); assert.match(w.last, /only words changed since/)
    put('gen.mjs', '// changed\n'); commit('code')
    const c = run(['--proven', 'HEAD']); assert.equal(c.rc, 1); assert.match(c.last, /===PROOFS_BY_ZONE_MISSING=== [0-9a-f]{8}: its tests never ran in other time zones/)
    assert.equal(run(['--proven', 'nothing']).rc, 1)
  })
  t('green with changes that are in no commit, or only a part of the tests: nothing goes on record', () => {
    put('loose.mjs', '1\n')
    const r = run(); assert.equal(r.rc, 0, r.out); assert.match(r.last, /not on record: changes without a commit: loose\.mjs$/); assert.equal(run(['--proven', 'HEAD']).rc, 1)
    rmSync(join(dir, 'loose.mjs'))
    const o = run([dir, '--only', 'once']); assert.equal(o.rc, 0, o.out); assert.match(o.last, /=== 1 tests × 4 zones .* not on record: only a part ran$/); assert.equal(run(['--proven', 'HEAD']).rc, 1)
  })
  t('red: whose fault is said — the machine\'s clock, or not the zone at all; a test without an end is cut', () => {
    set('good.test.mjs', 'day.test.mjs', 'red.test.mjs', 'stuck.test.mjs'); const sha = commit('three red ones')
    const r = run([dir], { PROOFS_ZONES_LIMIT_MS: '1500' })
    assert.equal(r.rc, 1, r.out)
    assert.match(r.last, /^===PROOFS_BY_ZONE_FAILED=== 3 of 4 — /)
    assert.ok(r.last.includes('day.test.mjs: green in UTC, red in Europe/Madrid, Asia/Vladivostok, Asia/Kolkata: it reads the machine\'s clock'), r.last)
    assert.ok(r.last.includes('red.test.mjs: red in UTC too: not the zone'), r.last); assert.ok(r.last.includes('stuck.test.mjs: red in UTC too'), r.last)
    assert.match(r.out, /✗ day\.test\.mjs — .*the day of a letter/); assert.match(r.out, /no end in 2 s/)
    assert.equal(record()[sha], undefined)
  })
  t('a line of prebuild nobody can cut, or no folder: said, never passed over in silence', () => {
    put('package.json', JSON.stringify({ scripts: { prebuild: 'node good.test.mjs || true' } }))
    const r = run(); assert.equal(r.rc, 2); assert.match(r.last, /cannot be cut into steps/)
    assert.equal(run([join(base, 'nowhere')]).rc, 2)
  })
  // 1038-10: the starter of the new tree keeps its checks in one script, and its twenty tests were counted as none
  t('a prebuild of one script: its own list is asked, a red test in it is red; no test at all is red and is not on record', () => {
    mkdirSync(join(dir, 'scripts'), { recursive: true })
    const list = (...checks) => put('scripts/prebuild.mjs', `export const WRITERS = ['gen.mjs']\nexport const CHECKS = ${JSON.stringify(checks)}\nif (process.argv[1].endsWith('prebuild.mjs')) throw new Error('the list is read, the script is not run')\n`)
    put('package.json', JSON.stringify({ scripts: { prebuild: 'node scripts/prebuild.mjs' } }))
    list('check.mjs', '--no-warnings good.test.mjs'); const sha = commit('one script')
    const r = run(); assert.equal(r.rc, 0, r.out); assert.match(r.last, /=== 1 tests × 4 zones/); assert.equal(record()[sha].tests, 1)
    list('check.mjs', 'day.test.mjs'); commit('a red one in the list')
    const bad = run(); assert.equal(bad.rc, 1, bad.out); assert.match(bad.last, /1 of 1 — day\.test\.mjs: green in UTC/)
    list('check.mjs'); const none = commit('no test')
    const z = run(); assert.equal(z.rc, 1, z.out); assert.match(z.last, /its prebuild names no test/); assert.equal(record()[none], undefined)
    rmSync(join(dir, 'scripts'), { recursive: true })
  })
  // 1036-2: whatever leaves the workshop
  t('a site without a prebuild is proven by its test; built pages alone run nothing and are on record; code without a test is refused', () => {
    put('package.json', JSON.stringify({ scripts: { test: 'node good.test.mjs' } })); const site = commit('a site')
    const r = run(); assert.equal(r.rc, 0, r.out); assert.match(r.last, /=== 1 tests × 4 zones/); assert.equal(record()[site].tests, 1)
    git('rm', '-q', '--cached', '-r', '.'); for (const f of ['package.json', 'gen.mjs', 'check.mjs', 'good.test.mjs', 'day.test.mjs', 'red.test.mjs', 'once.test.mjs', 'stuck.test.mjs']) rmSync(join(dir, f), { force: true })
    put('index.html', '<p>built</p>'); const pages = commit('built pages')
    const p = run(); assert.equal(p.rc, 0, p.out); assert.equal(record()[pages].tests, 0); assert.equal(run(['--proven', 'HEAD']).rc, 0)
    put('loose.mjs', '1\n'); commit('code nobody tests'); const c = run(); assert.equal(c.rc, 2); assert.match(c.last, /code without a test: loose\.mjs/)
  })
  t('a folder that keeps a calendar: the tests alone are no proof, its days are asked for', () => {
    rmSync(join(dir, 'loose.mjs')); mkdirSync(join(dir, 'lib', 'cron'), { recursive: true }); put('lib/cron/pen.mjs', '// hours\n')
    put('good.test.mjs', '1\n'); put('package.json', JSON.stringify({ scripts: { prebuild: 'node good.test.mjs' } })); const sha = commit('a calendar')
    const r = run(); assert.equal(r.rc, 1, r.out); assert.match(r.last, /the stand «Madrid–Vladivostok» is red/); assert.equal(record()[sha], undefined)
    const at = (more) => writeFileSync(env.PROOFS_ZONES_RECORD, JSON.stringify({ [sha]: { at: '2026-12-29', tests: 1, zones: ['Asia/Vladivostok'], ...more } }))
    at({}); const m = run(['--proven', 'HEAD']); assert.equal(m.rc, 1); assert.match(m.last, /never lived through with the server and the person in two places/)
    at({ stand: true }); assert.equal(run(['--proven', 'HEAD']).rc, 0)
  })
  t('1036-3: the module that counts the moment is the core\'s, byte for byte: a copy with one more line neither runs nor leaves; the core\'s own does', () => {
    const own = readFileSync(join(dirname(IT), '..', 'lib', 'node', 'moment.cjs'), 'utf8'), proven = (sha) => writeFileSync(env.PROOFS_ZONES_RECORD, JSON.stringify({ [sha]: { at: '2026-12-29', tests: 1, zones: ['Asia/Vladivostok'], stand: true } }))
    put('lib/cron/moment.cjs', `${own}// a rule of my own\n`); proven(commit('a copy that went its own way'))
    for (const r of [run(), run(['--proven', 'HEAD'])]) { assert.equal(r.rc, 1, r.out); assert.match(r.last, /its lib\/cron\/moment\.cjs is not lib\/node\/moment\.cjs of the core/) }
    put('lib/cron/moment.cjs', own); proven(commit('the core\'s')); assert.equal(run(['--proven', 'HEAD']).rc, 0)
  })
  console.log(`===PROOFS_BY_ZONE_TEST_OK=== ${n}`)
} finally { rmSync(base, { recursive: true, force: true }) }
