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
// Who asks: scripts/template.mjs `release` (both templates), .githooks/pre-push (the core, before a push to Fractera's main), a person's hand
// before the tag of a native element.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { cpus } from 'node:os'
import { basename, delimiter, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { stepsOf, failureOf, nameOf } = require('../lib/deploy/install-check.cjs')
const { cleanEnv } = require('../lib/node/clean-env.cjs')
const { RECORDS } = require('../lib/deploy/node-records.cjs')

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const LIMIT = Number(process.env.PROOFS_ZONES_LIMIT_MS) || 600_000 // a test without an end must not hold a release: both are set only by tests
const ZONES = ['Europe/Berlin', 'Asia/Tokyo', 'America/Los_Angeles']
const LANES = Math.max(4, cpus().length - 2) // the machine goes on with its own work; whoever fell because of its neighbours runs once more alone
const WIN = process.platform === 'win32'

const git = (dir, ...a) => { const r = spawnSync('git', a, { cwd: dir, encoding: 'utf8', windowsHide: true }); return r.status === 0 ? r.stdout.trim() : null }
// one record for the node and every worktree of the core: a release may be made from any of them
const RECORD = process.env.PROOFS_ZONES_RECORD || join(resolve(ROOT, git(ROOT, 'rev-parse', '--git-common-dir') ?? '.git', '..'), 'data', 'workshop', '.proofs-by-zone.json')
const paths = (text) => String(text ?? '').split('\n').filter(Boolean)
const record = () => { try { return JSON.parse(readFileSync(RECORD, 'utf8')) } catch { return {} } }
/** A file no test reads: the words of the project and the mark of the release itself. */
const words = (p) => p === 'RELEASE.json' || p.endsWith('.md') || p.startsWith('development-docs/')
const end = (code, line) => { console.log(line); process.exit(code) }

const args = process.argv.slice(2)
if (args[0] === '--proven') {
  const here = process.cwd(), sha = git(here, 'rev-parse', '--verify', '-q', `${args[1]}^{commit}`)
  if (!sha) end(1, `===PROOFS_BY_ZONE_MISSING=== no commit «${args[1]}» here`)
  for (const [c, r] of Object.entries(record()).reverse()) {
    const same = c === sha || (git(here, 'merge-base', '--is-ancestor', c, sha) !== null && paths(git(here, 'diff', '--name-only', c, sha)).every(words))
    if (same) end(0, `===PROOFS_BY_ZONE_PROVEN=== ${sha.slice(0, 8)}: ${r.tests} tests in ${r.zones.join(', ')}, ${r.at}${c === sha ? '' : `, on ${c.slice(0, 8)}: only words changed since`}`)
  }
  end(1, `===PROOFS_BY_ZONE_MISSING=== ${sha.slice(0, 8)}: its tests never ran in other time zones — npm run proofs:zones, on this very commit`)
}

const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null
const dir = resolve(args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--only') ?? ROOT)
const line = (() => { try { return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).scripts?.prebuild ?? '' } catch { return null } })()
if (line === null) end(2, `===PROOFS_BY_ZONE_FAILED=== no package.json in ${dir}`)
const steps = stepsOf(line, { hasBin: (name) => existsSync(join(dir, 'node_modules', '.bin', name)) })
if (!steps) end(2, `===PROOFS_BY_ZONE_FAILED=== the line of prebuild in ${dir} cannot be cut into steps (lib/deploy/install-check.cjs stepsOf)`)
// a guard's test of itself knows no clock; the template's own runner of zones sets them itself
const tests = steps.filter((s) => s.proof && !/ --(?:self|spoil)\b|[\\/]test-zones\.mjs\b/.test(s.text) && (!only || s.text.includes(only)))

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

// the tree is the commit's: of the core, the node's own records may differ (they never go to Fractera)
const own = dir === ROOT ? [...RECORDS, 'WEB4-ITEMS-REGISTRY/web4-items.json'] : []
const head = git(dir, 'rev-parse', 'HEAD')
const changed = [...paths(git(dir, 'diff', '--name-only', 'HEAD')), ...paths(git(dir, 'ls-files', '--others', '--exclude-standard'))].filter((p) => !words(p) && !own.includes(p))
const not = only ? 'only a part ran' : !head ? 'no commit here' : changed.length ? `changes without a commit: ${changed.slice(0, 5).join(', ')}` : null
if (!not) {
  const last = Object.entries({ ...record(), [head]: { folder: basename(dir), at: new Date().toISOString(), tests: tests.length, zones: ZONES, s: Math.round((Date.now() - t0) / 1000) } }).slice(-40)
  mkdirSync(dirname(RECORD), { recursive: true }); writeFileSync(RECORD, `${JSON.stringify(Object.fromEntries(last), null, 2)}\n`)
}
end(0, `===PROOFS_BY_ZONE_OK=== ${tests.length} tests × ${ZONES.length} zones in ${took()}; ${not ? `not on record: ${not}` : `${head.slice(0, 8)} is on record`}`)
