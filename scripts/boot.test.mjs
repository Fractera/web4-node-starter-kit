// WHOEVER IS TO WORK AND STANDS AFTER A BOOT IS STARTED (node step 1038-13; ✗ the owner's node, 2026-12-30, twice in one evening the gatekeeper of
// the sleeping elements came back «stopped»: the system had ended it a moment before pm2 wrote its list). `npm run test:boot`.
// A scratch node of copies (`test-kit/scratch-node.mjs`), the real `scripts/boot.mjs`, `lib/node/residents.cjs` and `lib/deploy/`, pm2 — the kit's
// stand-in with the list the daemon wrote as it went down (`dump`). Two halves: the login of a Mac (lib/node/autostart.cjs runs the file), and
// `--look`, which every system runs after each start of the core.
// The control: BOOT_FROM=<a folder with an older core> runs the same on its code; at a333fcebd only «the node is up» is green.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, renameSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { limit } from './proof-limit.mjs'
import { cases, json, pause, put, scratchNode, svc, text, until } from './test-kit/scratch-node.mjs'

const FROM = resolve(process.env.BOOT_FROM || join(dirname(fileURLToPath(import.meta.url)), '..'))
const off = (more) => ({ off: { at: '2026-12-01T00:00:00Z', ...more } })
const node = await scratchNode({
  name: 'boot', from: FROM,
  copy: ['lib/deploy', 'lib/node', 'lib/web4-items', 'lib/hosting', 'lib/free-memory.cjs', 'ecosystem.config.cjs', 'scripts/boot.mjs'],
  services: [{ id: 'alpha', kind: 'core' }, { id: 'beta', kind: 'user' }, { id: 'gamma', kind: 'core' },
    { id: 'idle', kind: 'core', ...off({ reason: 'memory is short', byRule: true }) }, { id: 'quiet', kind: 'core', ...off({ reason: 'not now' }) },
    { id: 'draft', kind: 'user', installed: false }], // the last is on and never installed: there is nothing to start
})
const { root, base, kit, table, killAll, at: { STATE } } = node
const LOG = join(root, 'logs', 'boot.log')
const [RECORD, UPDATE, DEPLOY] = ['data/node/quiet-build.json', 'data/node/node-update.json', 'logs/deploy-state.json'].map((f) => join(root, f))
const [ITEMS, ASIDE, NEXT, COPY] = [join(root, 'WEB4-ITEMS'), `${root}-WEB4-ITEMS-aside`, join(root, '.next'), `${root}-next-backup`]
const gone = spawnSync(process.execPath, ['-e', '']).pid // whoever had this pid is dead

const [CORE, WATCH, QUICK, DOMAIN, KEEPER, HEALTH] = ['fractera-web4', 'fractera-web4-watch', 'fractera-web4-tunnel', 'fractera-web4-domain', 'fractera-gatekeeper', 'fractera-elements-watch']
const ON = [CORE, WATCH, ...['alpha', 'beta', 'gamma'].map(svc), KEEPER, HEALTH]
const TO_WORK = [...ON, DOMAIN]

const build = (dir, id) => { rmSync(dir, { recursive: true, force: true }); put(join(dir, 'BUILD_ID'), id); put(join(dir, 'fake-built-at'), id); put(join(dir, 'static/chunks/a.js'), id) }
let first = null // the table of the node's first start: the next cases begin from it with one call
/** The whole node works: its files in their places, everybody started, the quick tunnel stopped by its person (`serve:unpublish`). */
function works() {
  killAll()
  for (const p of [ITEMS, ASIDE, COPY, RECORD, UPDATE, DEPLOY, STATE, LOG]) rmSync(p, { recursive: true, force: true })
  build(NEXT, 'whole')
  node.lay()
  if (first) { put(STATE, { apps: {}, dump: first }); kit('resurrect'); return put(STATE, { apps: json(STATE).apps }) }
  for (const n of [...TO_WORK, QUICK]) kit('start', 'ecosystem.config.cjs', '--only', n)
  kit('stop', QUICK)
  first = json(STATE).apps
}
/** The computer goes down: the processes die, the daemon writes its list — whoever ended before it is «stopped» there — and goes too. */
function down({ stopped = [], unknown = [] } = {}) {
  killAll()
  const { apps } = json(STATE)
  put(STATE, { apps: {}, dump: Object.fromEntries(Object.entries(apps).filter(([n]) => !unknown.includes(n)).map(([n, a]) => [n, { ...a, pid: null, stopped: a.stopped || stopped.includes(n) }])) })
}
/** The core was being built as it went down: the lid's record, the elements aside, the previous build in its copy, half a new one in place. */
function midBuild(who) {
  put(RECORD, { since: '2026-01-02T03:04:05.000Z', names: ON, ...who })
  renameSync(ITEMS, ASIDE)
  build(COPY, 'whole')
  rmSync(NEXT, { recursive: true }); put(join(NEXT, 'BUILD_ID'), 'half')
}
function boot(args = [], more = {}) {
  const [was, seen] = [text(LOG).length, node.calls().at]
  const r = spawnSync(process.execPath, [join(root, 'scripts', 'boot.mjs'), ...args], { cwd: base, env: { ...node.env, ...more }, encoding: 'utf8', timeout: limit(60_000) })
  assert.equal(r.status, 0, r.stderr)
  return { log: text(LOG).slice(was), calls: [...node.calls(seen)] }
}
const look = (more) => boot(['--look'], more)
const starts = (calls) => calls.filter((c) => c.startsWith('start ')).map((c) => c.split(' ').at(-1)).sort()
const allWork = () => { const t = table(); assert.deepEqual(TO_WORK.filter((n) => t[n] !== 'online'), [], JSON.stringify(t)); assert.equal(t[QUICK], 'stopped', 'the quick tunnel stays as its person left it'); for (const id of ['idle', 'quiet', 'draft']) assert.equal(t[svc(id)], undefined, id) }
const saved = () => Object.entries(json(STATE).dump).filter(([, a]) => !a.stopped).map(([n]) => n).sort()
/** On which build did the core start (the stand-in reads it once, as Next does)? */
async function startedOn() {
  let on = 'silent'
  await until(async () => { try { on = (await (await fetch(`http://127.0.0.1:${node.core}/api/health`)).json()).builtAt; return true } catch { return false } })
  return on
}

const LOGIN = process.platform !== 'win32' // the login half is a Mac's; Windows and Linux have their own call of `pm2 resurrect`
const { t, end } = cases('BOOT')

if (LOGIN) {
  await t('the shutdown caught the gatekeeper, the core\'s watch, an element and the tunnel of the domain; one element was never in the list → all work, the list is saved', () => {
    works(); down({ stopped: [KEEPER, WATCH, svc('beta'), DOMAIN], unknown: [svc('gamma')] })
    const { log, calls } = boot()
    allWork()
    assert.deepEqual(starts(calls), [KEEPER, WATCH, svc('beta'), svc('gamma'), DOMAIN].sort(), 'nobody who came back is started a second time')
    assert.deepEqual(saved(), [...TO_WORK].sort(), 'the next boot brings the whole list')
    assert.match(log, /stood and were started: .*fractera-gatekeeper/)
  })
  await t('the node is up → nothing is started and nothing is saved', () => {
    works()
    const { log, calls } = boot()
    assert.deepEqual(calls, ['jlist']); assert.match(log, /already up/)
  })
  await t('a core build went down with the computer: the elements and the previous build are back before the core starts, the lid is open, all work', async () => {
    works(); down({ stopped: ON }); midBuild({ at: '2026-01-02T03:04:05.000Z', pid: process.pid }) // its pid lives again, in somebody else
    boot()
    assert.equal(await startedOn(), 'whole'); assert.equal(text(join(NEXT, 'BUILD_ID')), 'whole')
    assert.deepEqual([RECORD, ASIDE].filter((p) => existsSync(p)), []); allWork()
  })
  await t('the computer went down as the lid was being opened over a good build → that build stays, the rest is started', async () => {
    works(); down({ stopped: ON.filter((n) => n !== CORE) }); build(COPY, 'the one before')
    put(RECORD, { at: '2026-01-02T03:04:05.000Z', opening: '2026-01-02T03:14:05.000Z', pid: process.pid, names: ON })
    boot()
    assert.equal(await startedOn(), 'whole'); assert.ok(!existsSync(RECORD)); allWork()
  })
  await t('an update went down with the computer → the core alone, its start takes the update over; the files wait for that', () => {
    for (const core of ['stopped', 'came back']) {
      works(); down({ stopped: core === 'stopped' ? ON : ON.filter((n) => n !== CORE) }); midBuild({ at: new Date().toISOString(), pid: gone })
      put(UPDATE, { state: 'running', stage: 'core', startedAt: new Date(Date.now() - 600_000).toISOString(), at: new Date().toISOString(), pid: gone })
      const { log, calls } = boot()
      assert.deepEqual(starts(calls), core === 'stopped' ? [CORE] : [], core)
      const now = table(); assert.deepEqual([now[CORE], now[KEEPER], now[svc('alpha')]], ['online', 'stopped', 'stopped'])
      assert.deepEqual([RECORD, ASIDE].filter((p) => !existsSync(p)), []); assert.equal(text(join(NEXT, 'BUILD_ID')), 'half')
      assert.match(log, /an update was cut at «core»/)
    }
  })
}

await t('the look after the core\'s start: the gatekeeper stopped, an element fallen for good → both work, the list is saved', async () => {
  works(); kit('stop', KEEPER); put(STATE, { ...json(STATE), dump: {} })
  process.kill(json(STATE).apps[svc('alpha')].pid)
  for (let i = 0; i < 50 && table()[svc('alpha')] !== 'errored'; i += 1) await pause(50)
  const from = Date.now()
  const { log, calls } = boot(['--look', '--settle', '1'])
  assert.ok(Date.now() - from >= 1000, 'it waits first'); allWork()
  assert.deepEqual(starts(calls), [KEEPER, svc('alpha')].sort()); assert.deepEqual(saved(), [...TO_WORK].sort())
  assert.match(log, /the core started; stood and were started/)
  assert.match(look().log, /everybody of the node works/)
})
await t('one that does not start is named, and the list is not saved without it', () => {
  works(); kit('stop', svc('beta')); put(STATE, { ...json(STATE), dump: { kept: { stopped: true } } })
  const st = json(STATE); st.apps[svc('beta')].run.cwd = join(base, 'nowhere'); put(STATE, st)
  const { log } = look()
  assert.match(log, /silent still: fractera-svc-beta/); assert.deepEqual(Object.keys(json(STATE).dump), ['kept'])
})
await t('it rests under a held lid, a living update and a deploy, and starts whoever stands when they are over', () => {
  works(); kit('stop', KEEPER)
  const now = new Date().toISOString()
  for (const [file, state, why] of [[RECORD, { at: now, pid: process.pid, names: ON }, /lid of a core build/], [RECORD, { at: now, opening: now, pid: process.pid, names: ON }, /lid of a core build/],
    [UPDATE, { state: 'running', stage: 'elements', startedAt: now, pid: process.pid }, /being updated/], [DEPLOY, { running: true, pid: process.pid, queue: [], results: [] }, /being deployed/]]) {
    put(file, state)
    const { log, calls } = look()
    assert.deepEqual(calls, [], file); assert.match(log, why); assert.deepEqual(existsSync(file), true)
    rmSync(file)
  }
  look(); allWork()
})
await t('a server went down in the middle of a core build: systemd starts the whole list, the core puts the previous build back before it reads one, the look opens the lid', async () => {
  works(); down(); midBuild({ at: new Date().toISOString(), pid: gone })
  kit('resurrect') // the unit of the server: nobody asked anything
  assert.equal(await startedOn(), 'whole'); assert.ok(existsSync(RECORD)); assert.ok(!existsSync(ASIDE))
  look()
  assert.ok(!existsSync(RECORD)); allWork()
})
await t('pm2 is silent, or holds somebody else\'s core → nobody is started', () => {
  works(); kit('stop', KEEPER)
  const mute = look({ PM2_SILENT: '1' })
  assert.deepEqual(starts(mute.calls), []); assert.match(mute.log, /pm2 does not answer/)
  killAll(); put(STATE, { apps: { [CORE]: { run: null, cwd: base } } }) // the live node's names, another folder: a copy of the core served in a workshop
  const other = look()
  assert.deepEqual(starts(other.calls), []); assert.match(other.log, /pm2 does not hold this node/)
})

node.end(); end()
