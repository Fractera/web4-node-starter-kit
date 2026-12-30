// THE TESTS IN OTHER TIME ZONES, BEFORE A RELEASE: `npm run proofs:zones [-- <folder>]` (node step 1032, part 4).
// ✗ fractera.ai, 2026-12-28 (Roma, Telegram 5700: «Ошибка системная о будущем она будет проявляться и на других элементах»): a test of the mail knew
// the day of the machine it was written on: green here, red on a server whose clock stands elsewhere, and a whole node went back for it. ✗ The
// same class on 6 Dec (step 921, aifa.dev). Since part 2 released code is not tested on a person's machine any more, so what a test knows of its
// machine must come out where the code is released: every test of the folder's `prebuild` runs again under zones east and west of UTC.
//
//   node scripts/proofs-by-zone.mjs [<folder>] [--only <word>]   the core, or a clone of a template or of a native element. RC 1: a test is red, its
//                                                                line says whether the zone is why. All green on a clean tree: the commit is on record
//   node scripts/proofs-by-zone.mjs --proven <commit>            RC 0: this commit, or one that differs from it only in words, is on record
//
// Who asks: scripts/template.mjs `release` (both templates) and .githooks/pre-push: before a push to Fractera's main and, since 1036-2, before any push
// from a clone of the workshop to a repository of Fractera — a template, a native element, a site.
// 1036-2: a folder that keeps a calendar (`lib/cron`) also lives through its days with the server in one place and the person in another
// (scripts/stand-two-places.mjs): without that day it is not on record. A site without a prebuild is proven by its `test`; a folder of
// built pages alone runs nothing and is said to be so.
// 1038-10: a prebuild that is one script names its checks itself (lib/deploy/prebuild-list.mjs), and a folder of code without one test is red.
// 1036-3: one module counts the moment of a calendar entry for the whole node. A folder whose copy of it is not the core's, byte for byte, is refused
// here and at the push: an element and the core would read one entry as two different minutes.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, delimiter, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stepLines } from '../lib/deploy/prebuild-list.mjs'

const require = createRequire(import.meta.url)
const { stepsOf, failureOf, nameOf } = require('../lib/deploy/install-check.cjs')
const { cleanEnv } = require('../lib/node/clean-env.cjs')
const { RECORDS } = require('../lib/deploy/node-records.cjs')

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const LIMIT = Number(process.env.PROOFS_ZONES_LIMIT_MS) || 600_000 // a test without an end must not hold a release: both are set only by tests
const ZONES = process.env.PROOFS_ZONES?.split(',') ?? ['Europe/Madrid', 'Asia/Vladivostok', 'Asia/Kolkata', 'America/Los_Angeles']
const LANES = 4 // measured on 8 cores: six are no faster (a test starts processes of its own) and make neighbours red
const WIN = process.platform === 'win32'

// inside a hook git hands over the folder of the repository that is pushed: every question here names its own
const free = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_(DIR|WORK_TREE|INDEX_FILE|PREFIX|COMMON_DIR)$/.test(k)))
const git = (dir, ...a) => { const r = spawnSync('git', a, { cwd: dir, env: free, encoding: 'utf8', windowsHide: true }); return r.status === 0 ? r.stdout.trim() : null }
// one record for the node and every worktree of the core: a release may be made from any of them
const RECORD = process.env.PROOFS_ZONES_RECORD || join(resolve(ROOT, git(ROOT, 'rev-parse', '--git-common-dir') ?? '.git', '..'), 'data', 'workshop', '.proofs-by-zone.json')
const paths = (text) => String(text ?? '').split('\n').filter(Boolean)
const record = () => { try { return JSON.parse(readFileSync(RECORD, 'utf8')) } catch { return {} } }
/** A file no test reads: the words of the project and the mark of the release itself. */
const words = (p) => p === 'RELEASE.json' || p.endsWith('.md') || p.startsWith('development-docs/')
const end = (code, line) => { console.log(line); process.exit(code) }
const MOMENT = 'lib/cron/moment.cjs'
/** Another module than the core's, by the hash git gives a file. @param {string | null} blob */
const another = (blob) => Boolean(blob) && blob !== git(ROOT, 'hash-object', 'lib/node/moment.cjs')
const ANOTHER = `its ${MOMENT} is not lib/node/moment.cjs of the core: change it there, then npm run instruction:element -- templates (a native element: element <its folder>)`

const args = process.argv.slice(2)
if (args[0] === '--proven') {
  const here = process.cwd(), sha = git(here, 'rev-parse', '--verify', '-q', `${args[1]}^{commit}`)
  if (!sha) end(1, `===PROOFS_BY_ZONE_MISSING=== no commit «${args[1]}» here`)
  if (another(git(here, 'rev-parse', '--verify', '-q', `${sha}:${MOMENT}`))) end(1, `===PROOFS_BY_ZONE_MISSING=== ${sha.slice(0, 8)}: ${ANOTHER}`)
  const calendar = Boolean(git(here, 'ls-tree', sha, 'lib/cron')) // it lives by hours: the tests alone prove too little
  for (const [c, r] of Object.entries(record()).reverse()) {
    if (calendar && !r.stand) continue
    const same = c === sha || (git(here, 'merge-base', '--is-ancestor', c, sha) !== null && paths(git(here, 'diff', '--name-only', c, sha)).every(words))
    if (same) end(0, `===PROOFS_BY_ZONE_PROVEN=== ${sha.slice(0, 8)}: ${r.tests} tests in ${r.zones.join(', ')}, ${r.at}${c === sha ? '' : `, on ${c.slice(0, 8)}: only words changed since`}`)
  }
  end(1, `===PROOFS_BY_ZONE_MISSING=== ${sha.slice(0, 8)}: ${calendar ? 'its days were never lived through with the server and the person in two places' : 'its tests never ran in other time zones'} — npm run proofs:zones -- <its folder>, on this very commit`)
}

const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null
const dir = resolve(args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--only') ?? ROOT)
// a site has no prebuild: its own `test` is the line; built pages have no package.json at all, and no code of anybody's beside them
const line = (() => { try { const { scripts } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')); return scripts?.prebuild ?? scripts?.test ?? '' } catch { return null } })()
const code = line === null ? paths(git(dir, 'ls-files')).filter((p) => /\.([mc]?tsx?|[mc]js|jsx|sh|py)$/.test(p)) : []
if (line === null && (code.length || !git(dir, 'rev-parse', 'HEAD'))) end(2, `===PROOFS_BY_ZONE_FAILED=== no package.json in ${dir}${code.length ? `, and code without a test: ${code.slice(0, 3).join(', ')}` : ''}`)
if (existsSync(join(dir, MOMENT)) && another(git(dir, 'hash-object', MOMENT))) end(1, `===PROOFS_BY_ZONE_FAILED=== ${ANOTHER}`)
const steps = stepsOf((await stepLines(dir, line)).join(' && '), { hasBin: (name) => existsSync(join(dir, 'node_modules', '.bin', name)) })
if (!steps) end(2, `===PROOFS_BY_ZONE_FAILED=== the line of prebuild in ${dir} cannot be cut into steps (lib/deploy/install-check.cjs stepsOf)`)
// a guard's test of itself knows no clock; the template's own runner of zones sets them itself
const tests = steps.filter((s) => s.proof && !/ --(?:self|spoil)\b|[\\/]test-zones\.mjs\b/.test(s.text) && (!only || s.text.includes(only)))
// 1038-10: «0 tests × 4 zones» was said as OK about a starter with twenty tests: where there is code and nothing to run, nothing is proven
if (line !== null && !tests.length) end(1, `===PROOFS_BY_ZONE_FAILED=== ${only ? `no test of its prebuild is named «${only}»` : 'its prebuild names no test: nothing of its code can be proven'}`)

const offset = (tz) => spawnSync(process.execPath, ['-e', 'console.log(new Date(2027, 0, 15, 9).getTimezoneOffset())'], { env: { ...process.env, TZ: tz }, encoding: 'utf8', windowsHide: true }).stdout.trim()
if (offset('Europe/Berlin') !== '-60' || offset('Asia/Tokyo') !== '-540') end(2, '===PROOFS_BY_ZONE_FAILED=== this machine does not take a time zone from TZ: nothing can be proven here')

const base = cleanEnv({ root: ROOT })
const PATH = Object.keys(base).find((k) => k.toUpperCase() === 'PATH') ?? 'PATH'
/** One test under one zone → { rc, out }. A child of its own that keeps the pipe open does not keep us. */
const run = (step, zone) => new Promise((ok) => {
  const c = spawn(step.cmd, step.args, { cwd: dir, env: { ...base, [PATH]: `${join(dir, 'node_modules', '.bin')}${delimiter}${base[PATH] ?? ''}`, TZ: zone }, shell: WIN, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
  let out = '', code = 1
  const late = setTimeout(() => { out += `\nError: no end in ${Math.round(LIMIT / 1000)} s\n`; c.kill('SIGKILL') }, LIMIT)
  const done = () => { clearTimeout(late); ok({ rc: code, out }) }
  for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { out += d })
  c.on('error', (e) => { out += `\n${e.message}\n`; done() })
  c.on('exit', (x) => { code = x ?? 1; setTimeout(done, 2000).unref() })
  c.on('close', done)
})

const t0 = Date.now()
const took = () => `${Math.round((Date.now() - t0) / 1000)} s`
const pairs = ZONES.flatMap((zone) => tests.map((step) => ({ step, zone })))
const all = pairs.length
console.log(`${basename(dir)}: ${tests.length} tests of prebuild × ${ZONES.join(', ')}`)
const busy = new Set(), red = []
let ran = 0
/** Tests stand side by side, the same one never with itself: it may keep a file or a port of its own. */
async function lane() {
  while (pairs.length) {
    const i = pairs.findIndex((p) => !busy.has(p.step.text))
    if (i < 0) { await new Promise((ok) => setTimeout(ok, 50)); continue }
    const [p] = pairs.splice(i, 1)
    busy.add(p.step.text)
    const r = await run(p.step, p.zone)
    busy.delete(p.step.text)
    if (r.rc !== 0) red.push(p)
    if (++ran % 100 === 0) console.log(`  · ${ran} of ${all}, ${took()}`)
  }
}
await Promise.all(Array.from({ length: LANES }, lane))

// a red one once more, alone: neighbours that took its port are no defect of the code. Red again → is it the zone? UTC says
const bad = new Map()
for (const { step, zone } of red) {
  const again = await run(step, zone)
  if (again.rc === 0) { console.log(`  · ${nameOf(step.text)}: red beside the others, green alone (${zone})`); continue }
  bad.set(step.text, { step, zones: [...(bad.get(step.text)?.zones ?? []), zone], out: again.out })
}
const said = []
for (const { step, zones, out } of bad.values()) {
  const zone = (await run(step, 'UTC')).rc === 0
  const why = zone ? `green in UTC, red in ${zones.join(', ')}: it reads the machine's clock` : 'red in UTC too: not the zone'
  said.push(`${nameOf(step.text)}: ${why}`)
  console.log(`✗ ${failureOf({ step: step.text, out, proof: true }).detail}\n  ${why}\n${out.trimEnd().split('\n').slice(-12).map((l) => `    ${l}`).join('\n')}`)
}
if (said.length) end(1, `===PROOFS_BY_ZONE_FAILED=== ${said.length} of ${tests.length} — ${said.join('; ')}`)

// a calendar is lived through: the server in Madrid, the person in Vladivostok, a flight, the nights the clocks change
const calendar = !only && existsSync(join(dir, 'lib', 'cron'))
if (calendar && spawnSync(process.execPath, [join(ROOT, 'scripts', 'stand-two-places.mjs'), dir], { stdio: 'inherit', env: free, windowsHide: true }).status !== 0) end(1, '===PROOFS_BY_ZONE_FAILED=== the stand «Madrid–Vladivostok» is red: its lines stand above')

// the tree is the commit's: of the core, the node's own records may differ (they never go to Fractera)
const own = dir === ROOT ? [...RECORDS, 'WEB4-ITEMS-REGISTRY/web4-items.json'] : []
const head = git(dir, 'rev-parse', 'HEAD')
const changed = [...paths(git(dir, 'diff', '--name-only', 'HEAD')), ...paths(git(dir, 'ls-files', '--others', '--exclude-standard'))].filter((p) => !words(p) && !own.includes(p))
const not = only ? 'only a part ran' : !head ? 'no commit here' : changed.length ? `changes without a commit: ${changed.slice(0, 5).join(', ')}` : null
if (!not) {
  const last = Object.entries({ ...record(), [head]: { folder: basename(dir), at: new Date().toISOString(), tests: tests.length, zones: ZONES, ...(calendar ? { stand: true } : {}), s: Math.round((Date.now() - t0) / 1000) } }).slice(-40)
  mkdirSync(dirname(RECORD), { recursive: true }); writeFileSync(RECORD, `${JSON.stringify(Object.fromEntries(last), null, 2)}\n`)
}
end(0, `===PROOFS_BY_ZONE_OK=== ${tests.length} tests × ${ZONES.length} zones in ${took()}; ${not ? `not on record: ${not}` : `${head.slice(0, 8)} is on record`}`)
