// A WAKE THAT CANNOT BE DONE LEAVES THE NODE AS IT WAS, AND THE LID GIVES EVERYBODY BACK (node step 1038-13; ✗ fractera.ai, 2026-12-30: one call to a
// sleeping element in the middle of the core's build, «on» in the registry with no process behind it, and the update returned the whole node).
// `npm run test:wake-refused`. A scratch node of copies (`test-kit/scratch-node.mjs`): the real gatekeeper, `element-power`, lid, load rule and waiter;
// pm2 — the kit's stand-in. `asleep.test.mjs` beside it holds who is asleep and who is off.
// The control: WAKE_FROM=<a folder with an older core> runs the same on its code; at a333fcebd only the calendar's line is green.
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { limit } from './proof-limit.mjs'
import { cases, json, pause, put, scratchNode, svc, text, until } from './test-kit/scratch-node.mjs'

const FROM = resolve(process.env.WAKE_FROM || join(dirname(fileURLToPath(import.meta.url)), '..'))
const why = { en: 'x' }
const onCall = { power: { default: 'off', switch: 'auto', wakeOnCall: true, reason: why } }
const node = await scratchNode({
  name: 'wake', from: FROM,
  copy: ['lib', 'ecosystem.config.cjs', ...['gatekeeper', 'element-power', 'load', 'load-rule', 'agent-return', 'spawn-free'].map((s) => `scripts/${s}.mjs`)],
  services: [{ id: 'alpha', kind: 'core', passport: {} }, { id: 'gamma', kind: 'core', passport: {} },
    { id: 'idle', kind: 'core', passport: onCall, off: { reason: 'memory is short', at: '2026-12-30T00:00:00.000Z', byRule: true, mb: 90 } },
    { id: 'born', kind: 'core', passport: { power: { ...onCall.power, asleep: true } }, off: { reason: why, at: '2026-12-30T00:00:00.000Z', byDefault: true, asleep: true } }],
})
const { root, env, kit, table, at: { REGISTRY, REFUSES } } = node
const RECORD = join(root, 'data/node/quiet-build.json'), UPDATE = join(root, 'data/node/node-update.json'), ITEMS = join(root, 'WEB4-ITEMS')
const gone = spawnSync(process.execPath, ['-e', '']).pid // whoever had this pid is dead
const now = () => new Date().toISOString()
node.lay()
process.chdir(root); Object.assign(process.env, { PATH: env.PATH, PM2_STUB_STATE: env.PM2_STUB_STATE }) // this process asks the lid itself
const lib = (f) => createRequire(join(root, 'x.cjs'))(`./lib/${f}`)
const run = (script, ...args) => { const r = spawnSync(process.execPath, [join(root, 'scripts', script), ...args], { cwd: root, env, encoding: 'utf8', timeout: limit(90_000) }); return `${r.stdout}${r.stderr}` }
const entry = (id) => json(REGISTRY).services.find((s) => s.id === id)

let keeper = null, log = ''
async function guard(...flags) {
  log = ''
  keeper = spawn(process.execPath, [...flags, join(root, 'scripts/gatekeeper.mjs')], { cwd: root, env: { ...env, FRACTERA_GATE_RETRY_MS: '40' }, stdio: ['ignore', 'pipe', 'pipe'] })
  for (const s of [keeper.stdout, keeper.stderr]) s.on('data', (d) => { log += d })
  assert.ok(await until(() => sleeps('idle') && sleeps('born')), log)
}
const sleeps = (id, times = 1) => log.split(`${id}: сплю — слушаю порт`).length - 1 >= times
const call = (id) => fetch(`http://127.0.0.1:${node.portOf(id)}/day`, { signal: AbortSignal.timeout(limit(20_000)) }).then((r) => r.text(), (e) => (e.name === 'TimeoutError' ? 'nobody answered in time' : 'closed'))
/** The call is refused at once, the registry says what it said, the element is under guard again. */
async function refused(id, cause) {
  const [was, before, from] = [json(REGISTRY), log.split('сплю — слушаю порт').length, Date.now()]
  assert.equal(await call(id), 'closed'); assert.ok(Date.now() - from < limit(10_000), 'at once')
  assert.match(log, new RegExp(`${id}: не разбужен \\(.*${cause}`)); assert.deepEqual(json(REGISTRY), was); assert.equal(table()[svc(id)], undefined)
  assert.ok(await until(() => log.split('сплю — слушаю порт').length > before), 'guarded again')
}
const { t, end } = cases('WAKE')

await t('pm2 starts nobody → the call is closed at once, the registry is as it was, the element is guarded again and wakes when the cause is gone', async () => {
  await guard()
  put(REFUSES, ''); await refused('idle', 'it does not start'); rmSync(REFUSES)
  assert.equal(await call('idle'), 'awake /day'); assert.equal(entry('idle').off, undefined); assert.equal(entry('idle').powerChosenAt, undefined, 'a call is no choice of a person')
})
await t('the lid is closed over the node → no wake, nothing touched; while it is being opened, and under a record nobody holds, a call wakes again', async () => {
  put(RECORD, { at: now(), pid: process.pid, names: [] }); await refused('born', 'the core is being built')
  put(RECORD, { at: now(), pid: process.pid, opening: now(), names: [] }); assert.equal(await call('born'), 'awake /day')
  assert.match(run('element-power.mjs', 'born', 'off', 'memory is short', '--by-rule'), /===POWER_OFF===/); assert.ok(await until(() => sleeps('born', 3)), log)
  put(RECORD, { at: now(), pid: gone, names: [] }); assert.equal(await call('born'), 'awake /day'); rmSync(RECORD)
})
await t('nothing is installed there → refused in words, the person\'s own «on» too', async () => {
  run('element-power.mjs', 'born', 'off', 'memory is short', '--by-rule'); assert.ok(await until(() => sleeps('born', 4)), log)
  const stamp = join(ITEMS, 'core/born/.install-stamp.json'), kept = readFileSync(stamp); rmSync(stamp)
  await refused('born', 'not installed'); const was = json(REGISTRY)
  assert.match(run('element-power.mjs', 'born', 'on'), /===POWER_FAILED=== born: it is not installed here/); assert.deepEqual(json(REGISTRY), was)
  writeFileSync(stamp, kept)
})
await t('the elements\' folder is away, or the registry does not read → nobody is let go', async () => {
  run('element-power.mjs', 'idle', 'off', 'memory is short', '--by-rule'); assert.ok(await until(() => sleeps('idle', 3)), log)
  const seen = log.length, whole = text(REGISTRY)
  renameSync(ITEMS, `${ITEMS}-away`); put(REGISTRY, whole); await pause(900)
  put(REGISTRY, '{ "services": ['); await pause(900); renameSync(`${ITEMS}-away`, ITEMS); put(REGISTRY, whole); await pause(900)
  assert.ok(!/больше не сплю/.test(log.slice(seen)), log.slice(seen))
  assert.equal(await call('idle'), 'awake /day')
})
await t('the system takes the watch of files away → the gatekeeper lives, guards, and sees the registry again', async () => {
  keeper.kill(); run('element-power.mjs', 'idle', 'off', 'memory is short', '--by-rule')
  put(join(node.base, 'emfile.mjs'), `import fs from 'node:fs'
import { syncBuiltinESMExports } from 'node:module'
const real = fs.watch; let n = 0
fs.watch = (...a) => { const w = real(...a); if (n++ === 0) setTimeout(() => w.emit('error', new Error('EMFILE: too many open files, watch')), 100); return w }
syncBuiltinESMExports()
`)
  await guard('--import', pathToFileURL(join(node.base, 'emfile.mjs')).href)
  assert.ok(await until(() => /реестр не наблюдается: EMFILE/.test(log)), log); await pause(2800); assert.equal(keeper.exitCode, null, log)
  lib('web4-items/element-power.cjs').setOn('born', root); assert.ok(await until(() => /born: больше не сплю/.test(log)), log)
  assert.equal(await call('idle'), 'awake /day')
})
keeper?.kill()

await t('the lid stops the gatekeeper and the elements\' watch first and starts them last; a wake it cut in two is finished; a record with no names goes', () => {
  const lid = lib('deploy/quiet-build.cjs'), say = () => {}
  const HELPERS = ['fractera-gatekeeper', 'fractera-elements-watch'], REST = ['fractera-web4', svc('alpha')]
  node.killAll(); rmSync(env.PM2_STUB_STATE, { force: true })
  for (const n of [...REST, ...HELPERS]) kit('start', 'ecosystem.config.cjs', '--only', n) // gamma is on in the registry, and pm2 does not know it
  let from = node.calls().at
  lid.closeLid(root, say)
  const stopped = node.calls(from).filter((c) => c.startsWith('stop ')).map((c) => c.slice(5))
  assert.deepEqual([stopped.slice(0, 2).sort(), stopped.slice(2).sort()], [[...HELPERS].sort(), [...REST].sort()])
  assert.equal(lid.closedNow(root), true); assert.equal(json(RECORD).pid, process.pid)
  from = node.calls().at
  lid.openLid(root, say)
  const started = node.calls(from).filter((c) => c.startsWith('start ')).map((c) => c.split(' ').at(-1))
  assert.deepEqual(started.slice(-2).sort(), [...HELPERS].sort()); assert.ok(started.includes(svc('gamma')), started.join())
  assert.deepEqual([...new Set(Object.values(table()))], ['online']); assert.ok(!existsSync(RECORD))
  put(RECORD, { at: now(), pid: gone, names: [] }); lid.openLid(root, say); assert.ok(!existsSync(RECORD))
})
await t('the load rule rests while the node is built or updated', () => {
  const rule = () => run('load-rule.mjs', '--dry', '--free', '100000')
  put(RECORD, { at: now(), pid: process.pid, names: [] }); assert.match(rule(), /rests, the core is being built/); rmSync(RECORD)
  put(UPDATE, { state: 'running', stage: 'elements', startedAt: now(), pid: process.pid }); assert.match(rule(), /rests, the node is being updated/)
  put(UPDATE, { state: 'done' }); assert.doesNotMatch(rule(), /rests/)
})
await t('the core starts inside a living update → nobody is woken with «the build was cut off»; one waiter waits for its end, and a dead one is no waiter', () => {
  const ret = lib('deploy/agent-return.cjs')
  put(ret.file(root), { at: now(), builder: gone, agents: [] }); put(UPDATE, { state: 'running', stage: 'verify', startedAt: now(), pid: process.pid })
  run('agent-return.mjs', '--cut-off'); assert.match(text(join(root, 'logs/agent-return.log')), /не будятся — update-alive/); assert.equal(json(UPDATE).state, 'running')
  put(ret.waiterFile(root), { pid: gone }); assert.equal(ret.waiterAlive(root), false)
  put(ret.waiterFile(root), { pid: process.pid }); assert.equal(ret.waiterAlive(root), true)
  run('agent-return.mjs', '--after-update', String(Date.now())); assert.match(text(join(root, 'logs/agent-return.log')), /уже ждёт другой ждун/); assert.equal(json(ret.waiterFile(root)).pid, process.pid)
})
await t('the load command with an entry ahead names it by the clock of its person', () => {
  put(join(ITEMS, 'core/alpha/data/cron.json'), { schedules: [{ id: 'a', event: 'e', name: 'n', message: 'm', time: '14:30', repeat: 'daily', start: '2026-12-01', enabled: true, tz: 'Asia/Vladivostok' }] })
  const row = JSON.parse(run('load.mjs', '--json').replace(/^[^{]*/, '')).elements.find((e) => e.id === 'alpha')
  assert.match(row.nextEntry.local, /^\d{4}-\d\d-\d\d 14:30, \S/)
})

process.chdir(dirname(node.base)); node.end(); end()
