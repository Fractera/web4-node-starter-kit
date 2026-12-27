// Node step 1007 — after a change of the account everybody whom the limit stopped goes on by itself (Roma, 2026-12-23, Telegram 3964: «проверь что
// Рома два и Геохрон тоже проснулись» — neither had). The status line runs for real in a temporary node against a stand-in core; the runner and the
// sessions run with fake hands; no model, no network outside this machine. Every group has its negative. `npm run test:renewed`.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { EventEmitter } from 'node:events'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const r7 = req('../lib/agent-kit/renewed.cjs')
const run = req('../lib/agent-kit/matter-run.cjs')
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.stack}`) } }

const NOW = Date.now(), H = 3600_000
const iso = (ms) => new Date(ms).toISOString()
const OLD = 'old@x.io', NEW = 'new@x.io'
const lim = (account, five, week, { fiveAt = NOW + 3 * H, weekAt = NOW + 60 * H } = {}) => ({ at: iso(NOW), login: 'node', element: 'build', account,
  fiveHour: five === null ? null : { used: five, resetsAt: iso(fiveAt) }, sevenDay: week === null ? null : { used: week, resetsAt: iso(weekAt) } })
const tmp = mkdtempSync(join(tmpdir(), 'renewed-'))
let n = 0
const node = () => { const root = join(tmp, `n${++n}`); mkdirSync(join(root, 'data', 'node', 'limits'), { recursive: true }); return root }
const put = (root, id, file, j) => { mkdirSync(join(root, 'data', 'services', id), { recursive: true }); writeFileSync(join(root, 'data', 'services', id, file), JSON.stringify(j)) }
const CUT = { at: iso(NOW - 20 * 60_000), event: 'turn-error', error: 'rate_limit', session: 'talk-1', login: 'node' }
const pulse = (root, id, ...events) => put(root, id, 'pulse.json', { last: events[0], history: events })
const until = async (what, ms = 8000) => { for (const t0 = Date.now(); Date.now() - t0 < ms;) { if (what()) return true; await new Promise((d) => setTimeout(d, 40)) } return false }

await t('the event: another account, or a window that held runs back and no longer does', () => {
  assert.equal(r7.fresh(lim(OLD, 100, 60), lim(NEW, 3, 20), NOW), 'account')
  assert.equal(r7.fresh(lim(OLD, 70, 60), lim(NEW, null, null), NOW), 'account', 'not measured yet — still another account')
  assert.equal(r7.fresh(lim(OLD, 100, 60), lim(OLD, 20, 12), NOW), 'limit', 'the same account, a raised plan')
  assert.equal(r7.fresh(lim(null, 97, 60), lim(null, 4, 60), NOW), 'limit', 'behind a wall the e-mail is not readable: the numbers speak')
})
await t('negative: 96 → 97, a small step down under the line, the first measure, a new account used up too, a window that renewed at its own minute', () => {
  assert.equal(r7.fresh(lim(OLD, 96, 60), lim(OLD, 97, 60), NOW), null)
  assert.equal(r7.fresh(lim(OLD, 50, 60), lim(OLD, 49, 60), NOW), null)
  assert.equal(r7.fresh(lim(OLD, 99, 60), lim(OLD, 97, 60), NOW), null, 'it still holds')
  assert.equal(r7.fresh(null, lim(NEW, 3, 20), NOW), null)
  assert.equal(r7.fresh(lim(OLD, 100, 60), lim(NEW, 100, 20), NOW), null)
  assert.equal(r7.fresh(lim(OLD, 100, 60, { fiveAt: NOW - 60_000 }), lim(OLD, 1, 60), NOW), null, 'the runner\'s timer and the clock have that road')
})
await t('the first lines after a /login carry the old account\'s numbers: nobody\'s, however many such lines come; the first own number counts', () => {
  const a = r7.numbersOf(lim(OLD, 100, 60), lim(NEW, 100, 60))
  assert.deepEqual([a.account, a.fiveHour, a.sevenDay], [NEW, null, null])
  const b = r7.numbersOf(a, lim(NEW, 100, 60))
  assert.deepEqual([b.fiveHour, b.stale.fiveHour.used], [null, 100], 'the second such line too')
  const c = r7.numbersOf(b, lim(NEW, 2, 11))
  assert.deepEqual([c.fiveHour.used, c.stale], [2, undefined])
  assert.equal(r7.numbersOf(lim(OLD, 100, 60), lim(OLD, 100, 60)).fiveHour.used, 100, 'negative: the same account keeps its wall')
})
await t('a sign-in the node proved: the old account\'s numbers hold nobody; the same account keeps them (negative)', () => {
  const root = node(), f = join(root, 'data', 'node', 'limits', 'node.json')
  writeFileSync(f, JSON.stringify(lim(OLD, 100, 60)))
  assert.equal(r7.forget(root, 'node', 'OLD@x.io'), false)
  assert.equal(run.limitHold(JSON.parse(readFileSync(f, 'utf8')), 'build', NOW).why, 'fiveHour')
  assert.equal(r7.forget(root, 'node', NEW), true)
  assert.equal(run.limitHold(JSON.parse(readFileSync(f, 'utf8')), 'build', NOW), null)
  assert.equal(r7.forget(root, '../x', NEW), false)
})

// ── the runner ──
const U1 = '11111111-1111-4111-8111-111111111111'
function lane(rec, launch = null) {
  const world = { limits: rec, runs: [], waits: 0, root: node() }
  const r = run.createRunner({ root: world.root, lane: 'build', now: () => NOW, log: () => {}, timer: () => ({ unref() {} }), limits: () => world.limits, onWait: () => { world.waits++ },
    launch: () => launch?.() ?? { ok: true, bin: 'c', args: [], cwd: '/x', env: {} },
    spawn: () => { const c = new EventEmitter(); c.pid = 1; c.stdout = new EventEmitter(); c.stderr = new EventEmitter(); c.stdin = { end() {} }; c.kill = () => {}; world.runs.push(c); return c } })
  return { ...world, world, r, order: () => r.submit('kub97', { chat: 'k9page', session: U1, why: 'order', text: 'сделай', title: 'x' }) }
}
await t('a build the old limit holds back starts once, however many times the event comes', () => {
  const b = lane(lim(OLD, 100, 60))
  assert.equal(b.order().waits.why, 'fiveHour')
  b.world.limits = lim(NEW, null, null)
  assert.equal(b.r.renewed('kub97').started, true)
  assert.deepEqual([b.r.renewed('kub97').idle, b.world.runs.length], [true, 1])
})
await t('negative: the new account is near its end too — it waits on, said once; one that waits for memory and an empty queue are not touched', () => {
  const b = lane(lim(OLD, 100, 60)); b.order()
  assert.equal(b.r.renewed('kub97').waits.why, 'fiveHour')
  assert.deepEqual([b.world.runs.length, b.world.waits], [0, 1])
  let asked = 0
  const m = lane(null, () => { asked++; return { ok: false, reason: 'memory' } }); m.order()
  assert.deepEqual([m.r.renewed('kub97').idle, asked], [true, 1])
  assert.equal(lane(null).r.renewed('kub97').idle, true)
})

// ── the sessions ──
function sessions(root, ids) {
  const live = Object.fromEntries(ids.map((id) => [id, { id, n: 0 }])), did = [], lines = []
  const hands = { current: (id) => live[id] ?? null, idle: async () => true, log: (l) => lines.push(l),
    restart: async (s, id) => { did.push(`restart ${id}`); const p = JSON.parse(readFileSync(join(root, 'data', 'services', id, 'pulse.json'), 'utf8')); pulse(root, id, { at: iso(NOW), event: 'session-end', session: 'talk-1' }, ...p.history); live[id] = { id, n: s.n + 1 }; return { ok: true } },
    say: async (id, text) => { did.push(`say ${id}`); lines.push(text); return { ok: true } } }
  return { live, did, lines, hands }
}
await t('a session the limit cut: restarted in its conversation, then told to go on; the one that signed in itself is only told', async () => {
  const root = node(); for (const id of ['build', 's1f03']) { pulse(root, id, CUT); put(root, id, 'session-mode.json', { running: true, conversation: 'talk-1' }) }
  const w = sessions(root, ['build', 's1f03'])
  await r7.revive(root, ['build', 's1f03'], w.hands, { by: 'build' })
  assert.deepEqual(w.did.sort(), ['restart s1f03', 'say build', 'say s1f03'])
  assert.ok(w.lines.some((l) => /⟦node · limit-resume · s1f03 · \d\d:\d\d⟧/.test(l) && /never do an outward act twice/.test(l)))
})
await t('two events at once — one restart, one word', async () => {
  const root = node(); pulse(root, 's1f03', CUT)
  const w = sessions(root, ['s1f03'])
  await Promise.all([r7.revive(root, ['s1f03'], w.hands), r7.revive(root, ['s1f03'], w.hands)])
  assert.deepEqual(w.did, ['restart s1f03', 'say s1f03'])
})
await t('a sign-in in the Pult restarts every live session; only the cut one gets words — also one cut while it finished its turn', async () => {
  const root = node(); pulse(root, 's1f03', { at: iso(NOW), event: 'turn-start', session: 'talk-1' }); pulse(root, 'data', { at: iso(NOW), event: 'turn-end', session: 'talk-1' })
  const w = sessions(root, ['s1f03', 'data'])
  w.hands.idle = async (s) => { if (s.id === 's1f03') pulse(root, 's1f03', CUT); return true }
  await r7.revive(root, ['s1f03', 'data'], w.hands, { all: true })
  assert.deepEqual(w.did.sort(), ['restart data', 'restart s1f03', 'say s1f03'])
})
await t('negative: a newer word in the session, a good end, a lost connection, a worker\'s cut, a closed session — nobody is touched', async () => {
  const root = node()
  pulse(root, 'a', { at: iso(NOW), event: 'turn-start', session: 'talk-1' }, CUT)
  pulse(root, 'b', { at: iso(NOW), event: 'turn-end', session: 'talk-1' }, CUT)
  pulse(root, 'c', { ...CUT, error: 'server_error' })
  pulse(root, 'd', CUT); put(root, 'd', 'session-mode.json', { conversation: 'the-face' })
  pulse(root, 'e', CUT)
  const w = sessions(root, ['a', 'b', 'c', 'd'])
  await r7.revive(root, ['a', 'b', 'c', 'd', 'e'], w.hands)
  assert.deepEqual(w.did, [])
  pulse(root, 'e', CUT); const x = sessions(root, ['e'])
  x.hands.idle = async () => { pulse(root, 'e', { at: iso(NOW), event: 'turn-start', session: 'talk-1' }, CUT); return true }
  await r7.revive(root, ['e'], x.hands)
  assert.deepEqual(x.did, [], 'the person wrote while it was waited for')
})

// ── the status line for real ──
await t('the status line of a real process: a /login is told to the core once per event, with the node\'s key; an ordinary line tells nobody', async () => {
  const root = join(tmp, 'live'), kit = join(root, 'lib', 'agent-kit'), home = join(root, 'home')
  mkdirSync(kit, { recursive: true }); mkdirSync(home); mkdirSync(join(root, 'logs'))
  for (const f of ['limits.cjs', 'renewed.cjs', 'turn-cut.cjs', 'matter-run.cjs', 'node-line.cjs']) cpSync(join(ROOT, 'lib', 'agent-kit', f), join(kit, f))
  const got = []
  const core = createServer((q, s) => { let b = ''; q.on('data', (d) => { b += d }); q.on('end', () => { got.push({ url: q.url, key: q.headers['x-node-key'], body: JSON.parse(b) }); s.end('{"ok":true}') }) })
  await new Promise((d) => core.listen(0, 'localhost', d))
  writeFileSync(join(root, 'logs', 'runtime.json'), JSON.stringify({ port: core.address().port }))
  writeFileSync(join(root, '.env.local'), 'SETTINGS_SECRET=node-key\n')
  const login = (email) => writeFileSync(join(home, '.claude.json'), JSON.stringify({ oauthAccount: { emailAddress: email } }))
  const env = { ...process.env, HOME: home, USERPROFILE: home }; delete env.CLAUDE_CONFIG_DIR; delete env.FRACTERA_CORE_URL
  const line = (id, five, session, api) => new Promise((d) => { const c = spawn(process.execPath, [join(kit, 'limits.cjs'), id], { env }); let o = ''; c.stdout.on('data', (x) => { o += x }); c.on('close', () => d(o))
    c.stdin.end(JSON.stringify({ session_id: session, ...(api ? { cost: { total_api_duration_ms: api }, context_window: { used_percentage: 10, context_window_size: 1e6, total_input_tokens: 1e5 } } : {}), rate_limits: { five_hour: { used_percentage: five, resets_at: Math.round((NOW + 3 * H) / 1000) }, seven_day: { used_percentage: 30, resets_at: Math.round((NOW + 60 * H) / 1000) } } })) })
  try {
    login(OLD); await line('build', 99); await line('build', 100)
    await new Promise((d) => setTimeout(d, 700))
    assert.equal(got.length, 0, 'negative: 99 → 100 of the same account')
    login(NEW); assert.equal(await line('build', 100), '', 'the old account\'s numbers are not shown as the new one\'s')
    assert.ok(await until(() => got.length === 1), 'the event reached the core')
    assert.deepEqual(got[0], { url: '/api/node/limit-renewed', key: 'node-key', body: { login: 'node', by: 'build' } })
    await line('s1f03', 100); await line('build', 4); await line('build', 5)
    await new Promise((d) => setTimeout(d, 700))
    assert.equal(got.length, 1, 'negative: the lines after it tell nobody')
    const used = () => JSON.parse(readFileSync(join(root, 'data', 'node', 'limits', 'node.json'), 'utf8')).fiveHour.used
    assert.equal(used(), 5)
    // 2026-12-27, the night: sleeping sessions wrote their old per cent over the 100 %, and the main agent was restarted on a used-up limit
    const ago = (min) => iso(Date.now() - min * 60_000)
    await line('build', 100, 'talk-1')
    pulse(root, 'kub97', { at: ago(90), event: 'turn-end', session: 'sleeps' })
    assert.equal(await line('kub97', 44, 'sleeps'), '5 ч 100 % · 7 дн 30 %', 'its own terminal shows what the login\'s record knows')
    pulse(root, 'feakv', { at: ago(1), event: 'turn-start', session: 'a worker' }, { at: ago(300), event: 'turn-end', session: 'sleeps too' })
    await line('feakv', 60, 'sleeps too'); await line('s1f03', 12, 'nobody knows it')
    await new Promise((d) => setTimeout(d, 700))
    assert.equal(used(), 100, 'negative: an old number is written by none of the three'); assert.equal(got.length, 1, 'negative: and nobody is told of a fresh limit')
    // the same morning, 09:15: a session that has just woken draws its line before its first answer, with the numbers of its last one
    pulse(root, 'build', { at: iso(Date.now()), event: 'turn-start', session: 'talk-1' })
    await line('build', 61, 'talk-1', 5000); await line('build', 61, 'talk-1', 5000)
    await new Promise((d) => setTimeout(d, 700))
    assert.equal(used(), 100, 'negative: a turn that began has no answer yet'); assert.equal(got.length, 1, 'negative: and is no fresh limit')
    pulse(root, 'cyj9t', { at: ago(90), event: 'turn-start', session: 'works' })
    await line('cyj9t', 20, 'works', 1000); assert.equal(used(), 100, 'its first line says nothing of when it was answered')
    await line('cyj9t', 20, 'works', 2400)
    assert.ok(await until(() => got.length === 2), 'a raised plan is heard from the one who answers now'); assert.equal(used(), 20)
    pulse(root, 'kub97', { at: iso(Date.now() + 1000), event: 'turn-end', session: 'sleeps' })
    await line('kub97', 18, 'sleeps'); assert.equal(used(), 18, 'and from one that has answered since the record')
  } finally { core.close() }
})

// ── the wiring (its live proof is the next change of an account) ──
await t('the bridge, its entry, the mount, the door and the gate hold together', () => {
  const read = (...p) => readFileSync(join(ROOT, ...p), 'utf8')
  const kit = ['app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server']
  const bridge = read(...kit, 'bridge.cjs'), entry = read(...kit, 'entry.cjs'), mount = read('lib', 'agent-kit', 'mount.cjs'), door = read('app', 'api', 'node', 'limit-renewed', 'route.ts')
  assert.equal(bridge.match(/renewed: \(element\) => (matter|build)Runner\(\)\.renewed\(element\)/g)?.length, 2)
  assert.ok(bridge.indexOf('renewedRule().forget(process.cwd(), login, email)') < bridge.indexOf('(globalThis.__web4LimitRenewed ?? reviveLogin)(login, { all: true })') && bridge.includes('renewedRule().forget(process.cwd(), login, email)'), 'the old numbers go first')
  assert.ok(/channelAction, claudeLogin, reviveLogin/.test(bridge) && entry.match(/claudeLogin, reviveLogin/g)?.length === 2, 'exported by the bridge AND by the entry (✗ 944-7, 983-4)')
  assert.ok(/kitOf\(id\)\?\.\[lane\]\?\.renewed\?\.\(id\)/.test(mount) && /kits\.build\?\.reviveLogin\?\.\(login, \{ by, all \}\)/.test(mount), 'each run in the runner of its own copy')
  assert.ok(/if \(!isNode\(caller\)\)/.test(door) && read('lib', 'node', 'element-doors.mjs').includes("'/api/node/limit-renewed'"), 'the node\'s key only, and the gate of a server lets it through')
  assert.ok(existsSync(join(ROOT, 'lib', 'agent-kit', 'renewed.cjs')))
})

rmSync(tmp, { recursive: true, force: true })
console.log(`${process.exitCode ? '===RENEWED_TEST_FAILED===' : '===RENEWED_TEST_OK==='} ${passed}`)
