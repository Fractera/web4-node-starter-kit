// 26 Dec 2026: an element BORN ASLEEP (Geochron) wakes like one the load rule put to bed, and one OFF BY DEFAULT (the cache, stripe) never
// wakes by itself. Run: node scripts/asleep.test.mjs — a scratch node, the real gatekeeper on real ports, a stand-in for pm2.
// The negative: ASLEEP_FROM=<a folder with an older core> runs the same checks on its code; before this step all seven are red.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import net from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const FROM = resolve(process.env.ASLEEP_FROM || join(dirname(fileURLToPath(import.meta.url)), '..'))
const root = mkdtempSync(join(tmpdir(), 'asleep-'))
const put = (p, v) => { mkdirSync(join(root, p, '..'), { recursive: true }); writeFileSync(join(root, p), typeof v === 'string' ? v : JSON.stringify(v)) }
for (const f of ['scripts/gatekeeper.mjs', 'lib/web4-items/element-power.cjs', 'lib/web4-items/paths.cjs', 'lib/web4-items/element-props.cjs', 'lib/node/clean-env.cjs']) {
  mkdirSync(join(root, f, '..'), { recursive: true }); cpSync(join(FROM, f), join(root, f))
}
// The stand-in for `element-power on --by-rule`: the flag goes, a server rises on the element's port.
put('scripts/element-power.mjs', `import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { appendFileSync } from 'node:fs'
const power = createRequire(import.meta.url)('../lib/web4-items/element-power.cjs')
const [id, , flag] = process.argv.slice(2)
power.setOn(id, process.cwd(), { byRule: flag === '--by-rule' })
const { port } = power.readRegistry(process.cwd()).services.find((s) => s.id === id)
const up = spawn(process.execPath, ['-e', 'require("node:http").createServer((q, s) => s.end("awake " + q.url)).listen(' + port + ', "127.0.0.1")'], { detached: true, stdio: 'ignore' })
appendFileSync('pids', up.pid + '\\n'); up.unref()
`)
const free = () => new Promise((done) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => done(port)) }) })
const why = { en: 'x' }
const PASSPORTS = {
  born: { default: 'off', switch: 'auto', wakeOnCall: true, asleep: true, reason: why }, // Geochron
  cache: { default: 'off', switch: 'auto', wakeOnCall: true, reason: why }, // off until a person's word
  stripe: { default: 'off', switch: 'manual', reason: why },
}
const REG = 'WEB4-ITEMS-REGISTRY/web4-items.json'
const services = []
for (const id of Object.keys(PASSPORTS)) {
  services.push({ id, kind: 'core', port: await free() })
  put(`WEB4-ITEMS/core/${id}/OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json`, { id, name: id, power: PASSPORTS[id] })
}
const portOf = (id) => services.find((s) => s.id === id).port
const fresh = () => put(REG, { services })
fresh()
process.chdir(root)
const require = createRequire(import.meta.url)
const lib = (f) => require(join(FROM, 'lib', f))
const power = lib('web4-items/element-power.cjs')
const entry = (id) => power.readRegistry(root).services.find((s) => s.id === id)
const seed = (id, passport = { power: PASSPORTS[id] }) => power.seedPower(id, passport, root)
let bad = 0
const t = async (name, f) => { try { await f(); console.log(`  ✓ ${name}`) } catch (e) { bad += 1; console.log(`  ✗ ${name}\n      ${String(e.message).split('\n')[0]}`) } }

await t('the seed: born asleep is asleep; the cache and stripe are off by default and wait for a word', () => {
  for (const id of Object.keys(PASSPORTS)) assert.equal(seed(id), true)
  assert.deepEqual(['born', 'cache', 'stripe'].map((id) => [power.asleep(entry(id)), power.switchedOff(entry(id))]), [[true, false], [false, true], [false, true]])
  assert.equal(power.asleep({ off: { reason: 'x', byRule: true } }), true); assert.equal(power.asleep({}), false); assert.equal(power.switchedOff({}), false)
})
await t('a default seeded earlier follows the passport; a person\'s word stands above it both ways', () => {
  assert.equal(seed('cache', { power: PASSPORTS.born }), false); assert.equal(power.asleep(entry('cache')), true)
  seed('cache'); assert.equal(power.asleep(entry('cache')), false)
  power.setOff('born', 'not now', root); seed('born'); assert.equal(power.switchedOff(entry('born')), true)
  power.setOn('born', root); assert.equal(seed('born'), false); assert.equal(power.isOff(entry('born')), false)
})
await t('work that goes on by itself: an install leaves the element awake, its end puts it back; a person\'s «off» and a default without «asleep» stand', () => {
  const file = 'data/services/born/stay-on.json'
  fresh(); assert.equal(seed('born'), true); put(file, { why: 'a connected box' })
  assert.equal(seed('born'), false); assert.equal(power.isOff(entry('born')), false)
  put(file, '{'); assert.equal(seed('born'), true); assert.equal(power.asleep(entry('born')), true)
  put(file, { why: 'a connected box' }); power.setOff('born', 'not now', root); seed('born'); assert.equal(power.switchedOff(entry('born')), true)
  put('data/services/cache/stay-on.json', { why: 'x' }); assert.equal(seed('cache'), true); assert.equal(power.switchedOff(entry('cache')), true)
  rmSync(join(root, file)); rmSync(join(root, 'data/services/cache/stay-on.json')); fresh(); assert.equal(seed('born'), true)
})
await t('the passport\'s word is judged: only beside «off» and «a call wakes it»', async () => {
  const { powerProblems } = await import(pathToFileURL(join(FROM, 'lib/a2a/passport.mjs')))
  assert.deepEqual(Object.values(PASSPORTS).map((p) => powerProblems(p).length), [0, 0, 0])
  for (const p of [{ ...PASSPORTS.born, default: 'on' }, { ...PASSPORTS.born, wakeOnCall: false }, { ...PASSPORTS.born, asleep: 'yes' }]) assert.ok(powerProblems(p).length > 0, JSON.stringify(p))
})
await t('a helper started before its own code was written is started again; a newer one and an unknown one are left alone', () => {
  const { olderThanItsCode, GATEKEEPER } = lib('web4-items/elements-watch.cjs'), at = (pm_uptime, name = GATEKEEPER) => olderThanItsCode({ name, pm2_env: { pm_uptime } }, FROM)
  assert.deepEqual([at(1), at(Date.now() + 60_000), at(undefined), at(1, 'someone-else')], [true, false, false, false])
})
fresh(); for (const id of Object.keys(PASSPORTS)) seed(id)
await t('the menu: born asleep «asleep», the cache «off»', () => {
  const { stateOf } = lib('web4-items/menu-state.cjs')
  assert.deepEqual(['born', 'cache', 'stripe'].map((id) => stateOf(entry(id))), ['asleep', 'off', 'off'])
})
await t('a clock wakes the one born asleep two minutes ahead, and never the cache', () => {
  const now = new Date(2026, 11, 26, 9, 59)
  for (const id of ['born', 'cache']) put(`WEB4-ITEMS/core/${id}/data/cron.json`, { schedules: [{ id: 'a', event: 'e', name: 'n', message: 'm', time: '10:00', repeat: 'once', start: '2026-12-26', enabled: true }] })
  const ran = []
  lib('web4-items/calendar-wake.cjs').calendarWakeTick(root, now, (_, script, args) => ran.push([script, ...args].join(' ')))
  assert.deepEqual(ran, ['element-power.mjs born on --by-rule'])
})
await t('the words of a missed entry: asleep, or off by its person', () => {
  const clocks = lib('web4-items/all-clocks.cjs')
  const by = new Map(clocks.elementClocks(root).map((c) => [c.id, c.sleep]))
  assert.deepEqual([by.get('born'), by.get('cache')], ['by-rule', 'off'])
})
await t('a call: the gatekeeper wakes the one born asleep and the call is answered; the cache refuses', async () => {
  const keeper = spawn(process.execPath, [join(root, 'scripts/gatekeeper.mjs')], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] })
  let log = ''
  await new Promise((done) => { const say = (d) => { log += d; if (/привратник пущен/.test(log)) setTimeout(done, 400) }; keeper.stdout.on('data', say); keeper.stderr.on('data', say); setTimeout(done, 5000) })
  const get = (id) => fetch(`http://127.0.0.1:${portOf(id)}/day`, { signal: AbortSignal.timeout(15_000) }).then((r) => r.text(), (e) => `refused ${e.cause?.code ?? e.name}`)
  try {
    assert.equal(await get('cache'), 'refused ECONNREFUSED'); assert.equal(power.isOff(entry('cache')), true)
    assert.equal(await get('born'), 'awake /day'); assert.equal(power.isOff(entry('born')), false)
    assert.equal(entry('born').powerChosenAt, undefined, 'a call is not a person\'s choice: the next install puts it back to sleep')
  } finally {
    keeper.kill()
    for (const pid of (() => { try { return readFileSync(join(root, 'pids'), 'utf8').trim().split('\n') } catch { return [] } })()) try { process.kill(Number(pid)) } catch { /* gone */ }
  }
})
await t('1038-12: the port of the one put to sleep is given up late: the gatekeeper waits past its twenty tries and wakes it then', async () => {
  power.setOff('born', 'memory is short', root, { byRule: true })
  let old = null
  for (let i = 0; i < 100 && !old; i += 1) { // the one woken by the test before is still letting the port go
    const s = net.createServer((c) => c.destroy())
    old = await new Promise((done) => { s.once('error', () => setTimeout(() => done(null), 50)); s.listen(portOf('born'), '127.0.0.1', () => done(s)) })
  }
  const keeper = spawn(process.execPath, [join(root, 'scripts/gatekeeper.mjs')], { cwd: root, env: { ...process.env, FRACTERA_GATE_RETRY_MS: '20' }, stdio: ['ignore', 'pipe', 'pipe'] })
  let log = ''
  const heard = (what) => new Promise((done) => { const end = setTimeout(() => done(false), 8000), look = setInterval(() => { if (what.test(log)) { clearInterval(look); clearTimeout(end); done(true) } }, 20) })
  keeper.stdout.on('data', (d) => { log += d }); keeper.stderr.on('data', (d) => { log += d })
  try {
    assert.ok(await heard(/ещё занят прежним процессом/), log)
    await new Promise((done) => setTimeout(done, 250)); assert.ok(!/слушаю порт/.test(log), 'the port is still the old process\'s')
    await new Promise((done) => old.close(done))
    assert.ok(await heard(/born: сплю — слушаю порт/), log)
    assert.equal(await fetch(`http://127.0.0.1:${portOf('born')}/day`, { signal: AbortSignal.timeout(15_000) }).then((r) => r.text()), 'awake /day')
  } finally {
    keeper.kill()
    for (const pid of (() => { try { return readFileSync(join(root, 'pids'), 'utf8').trim().split('\n') } catch { return [] } })()) try { process.kill(Number(pid)) } catch { /* gone */ }
  }
})
process.chdir(tmpdir()); rmSync(root, { recursive: true, force: true })
console.log(bad ? `\n${bad} red` : '\nall green'); process.exit(bad ? 1 : 0)
