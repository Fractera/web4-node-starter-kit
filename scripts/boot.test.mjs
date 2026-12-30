// WHOEVER IS TO WORK AND STANDS AFTER A BOOT IS STARTED (node step 1038-13; ✗ the owner's computer, 2026-12-30, twice in one evening the gatekeeper of
// the sleeping elements came back «stopped»: the system had ended it a moment before pm2 wrote its list). `npm run test:boot`.
// A scratch node of COPIES (through a link `boot.mjs` would find the live node), the real `scripts/boot.mjs`, `lib/node/residents.cjs` and
// `lib/deploy/`, pm2 — the kit's stand-in with the list the daemon wrote as it went down (`dump`). Two halves: the login of a Mac
// (lib/node/autostart.cjs runs the file), and `--look`, which every system runs after each start of the core.
// The control: BOOT_FROM=<a folder with an older core> runs the same on its code; at a333fcebd only «the node is up» is green.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import net from 'node:net'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..')
const FROM = resolve(process.env.BOOT_FROM || HERE)
const KIT = join(HERE, 'scripts', 'test-kit')
const base = realpathSync(mkdtempSync(join(tmpdir(), 'boot-')))
const root = join(base, 'node')
const [STATE, CALLS, LOG] = [join(base, 'pm2.json'), join(base, 'calls'), join(root, 'logs', 'boot.log')]
const [RECORD, UPDATE, DEPLOY] = ['data/node/quiet-build.json', 'data/node/node-update.json', 'logs/deploy-state.json'].map((f) => join(root, f))
const [ITEMS, ASIDE, NEXT, COPY] = [join(root, 'WEB4-ITEMS'), `${root}-WEB4-ITEMS-aside`, join(root, '.next'), `${root}-next-backup`]
const json = (f) => JSON.parse(readFileSync(f, 'utf8'))
const text = (f) => { try { return readFileSync(f, 'utf8') } catch { return '' } }
const put = (f, v) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v, null, 2)) }

for (const f of ['lib/deploy', 'lib/node', 'lib/web4-items', 'lib/hosting', 'lib/free-memory.cjs', 'ecosystem.config.cjs', 'scripts/boot.mjs']) {
  mkdirSync(dirname(join(root, f)), { recursive: true }); cpSync(join(FROM, f), join(root, f), { recursive: true })
}

// pm2 of the node's own calls: every call is written down; PM2_SILENT — a daemon that speaks and gives no list
put(join(base, 'pm2-seen.mjs'), `import { appendFileSync } from 'node:fs'
appendFileSync(${JSON.stringify(CALLS)}, process.argv.slice(2).join(' ') + '\\n')
if (process.env.PM2_SILENT) { console.log('[PM2] Spawning PM2 daemon with pm2_home=/x'); process.exit(1) }
await import(${JSON.stringify(pathToFileURL(join(KIT, 'pm2-stub.mjs')).href)})
`)
const bin = join(base, 'bin')
put(join(bin, 'pm2'), `#!/bin/sh\nexec "${process.execPath}" "${join(base, 'pm2-seen.mjs')}" "$@"\n`); chmodSync(join(bin, 'pm2'), 0o755)
put(join(bin, 'pm2.cmd'), `@"${process.execPath}" "${join(base, 'pm2-seen.mjs')}" %*\r\n`)
const env = {}
for (const [k, v] of Object.entries(process.env)) if (!/^(GIT_|CLAUDECODE|NEXT_|__NEXT|FRACTERA_|PM2_|FAKE_|TZ_GIVEN)/.test(k)) env[k] = v
Object.assign(env, { PATH: `${bin}${delimiter}${process.env.PATH}`, PM2_STUB_STATE: STATE })

const free = () => new Promise((done) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => done(port)) }) })
const pause = (ms) => new Promise((done) => setTimeout(done, ms))
const gone = spawnSync(process.execPath, ['-e', '']).pid // whoever had this pid is dead

const [CORE, WATCH, QUICK, DOMAIN, KEEPER, HEALTH] = ['fractera-web4', 'fractera-web4-watch', 'fractera-web4-tunnel', 'fractera-web4-domain', 'fractera-gatekeeper', 'fractera-elements-watch']
const svc = (id) => `fractera-svc-${id}`
const services = []
for (const [id, kind, off] of [['alpha', 'core'], ['beta', 'user'], ['gamma', 'core'],
  ['idle', 'core', { reason: 'memory is short', byRule: true }], ['quiet', 'core', { reason: 'not now' }]]) {
  services.push({ id, kind, port: await free(), ...(off ? { off: { ...off, at: '2026-12-01T00:00:00Z' } } : {}) })
}
services.push({ id: 'draft', kind: 'user', port: await free() }) // on, and never installed: there is nothing to start
const ports = { core: await free() }
const ON = [CORE, WATCH, ...['alpha', 'beta', 'gamma'].map(svc), KEEPER, HEALTH]
const TO_WORK = [...ON, DOMAIN]

const kit = (...args) => { const r = spawnSync(process.execPath, [join(KIT, 'pm2-stub.mjs'), ...args], { cwd: root, env, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout }
const table = () => Object.fromEntries(JSON.parse(kit('jlist')).map((a) => [a.name, a.pm2_env.status]))
const killAll = () => { for (const a of Object.values(existsSync(STATE) ? json(STATE).apps : {})) if (a.pid) try { process.kill(a.pid) } catch { /* gone */ } }
const build = (dir, id) => { rmSync(dir, { recursive: true, force: true }); put(join(dir, 'BUILD_ID'), id); put(join(dir, 'fake-built-at'), id); put(join(dir, 'static/chunks/a.js'), id) }
let first = null // the table of the node's first start: the next cases begin from it with one call
/** The whole node works: its files in their places, everybody started, the quick tunnel stopped by its person (`serve:unpublish`). */
function works() {
  killAll()
  for (const p of [ITEMS, ASIDE, COPY, RECORD, UPDATE, DEPLOY, STATE, CALLS, LOG]) rmSync(p, { recursive: true, force: true })
  build(NEXT, 'whole')
  put(join(root, 'logs/runtime.json'), { port: ports.core, hostname: '127.0.0.1' })
  put(join(root, 'WEB4-ITEMS-REGISTRY/web4-items.json'), { services })
  for (const s of services) {
    const dir = join(ITEMS, s.kind, s.id)
    put(join(dir, 'server.js'), 'require("node:http").createServer((q, r) => r.end("ok")).listen(Number(process.env.PORT), "127.0.0.1")\n')
    if (s.id !== 'draft') put(join(dir, '.install-stamp.json'), { port: s.port, start: { args: ['server.js'], cwd: dir } })
  }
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
  const [was, seen] = [text(LOG).length, text(CALLS).length]
  const r = spawnSync(process.execPath, [join(root, 'scripts', 'boot.mjs'), ...args], { cwd: base, env: { ...env, ...more }, encoding: 'utf8', timeout: 60_000 })
  assert.equal(r.status, 0, r.stderr)
  return { log: text(LOG).slice(was), calls: text(CALLS).slice(seen).trim().split('\n').filter(Boolean) }
}
const look = (more) => boot(['--look'], more)
const starts = (calls) => calls.filter((c) => c.startsWith('start ')).map((c) => c.split(' ').at(-1)).sort()
const allWork = () => { const t = table(); assert.deepEqual(TO_WORK.filter((n) => t[n] !== 'online'), [], JSON.stringify(t)); assert.equal(t[QUICK], 'stopped', 'the quick tunnel stays as its person left it'); for (const id of ['idle', 'quiet', 'draft']) assert.equal(t[svc(id)], undefined, id) }
const saved = () => Object.entries(json(STATE).dump).filter(([, a]) => !a.stopped).map(([n]) => n).sort()
/** On which build did the core start (the stand-in reads it once, as Next does)? */
async function startedOn() {
  for (let i = 0; i < 100; i += 1) { try { return (await (await fetch(`http://127.0.0.1:${ports.core}/api/health`)).json()).builtAt } catch { await pause(100) } }
  return 'silent'
}

const LOGIN = process.platform !== 'win32' // the login half is a Mac's; Windows and Linux have their own call of `pm2 resurrect`
let bad = 0
const t = async (name, f) => { try { await f(); console.log(`  ✓ ${name}`) } catch (e) { bad += 1; console.log(`  ✗ ${name}\n      ${String(e.message).split('\n').slice(0, 3).join(' ')}`) } }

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
  rmSync(join(ITEMS, 'user', 'beta', 'server.js')); const st = json(STATE); st.apps[svc('beta')].run.cwd = join(base, 'nowhere'); put(STATE, st)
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

killAll(); rmSync(base, { recursive: true, force: true })
console.log(bad ? `\n===BOOT_FAILED=== ${bad} red` : '\n===BOOT_OK===')
process.exit(bad ? 1 : 0)
