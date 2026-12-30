// The core reads the requests of a native (core step 1038-7): the day by the wall of whoever looks, the last answer of a switched-off native,
// nobody woken, a stranger's words cut to what a screen can hold, one asker's spending at every native. A real HTTP server plays each native.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

process.env.SETTINGS_SECRET = 'the-node-key-of-the-test'
process.env.DATA_SECRET = 'the-data-key-of-the-test'
const req = createRequire(import.meta.url)
const R = req('./native-requests.cjs')
const { isOwnTree, docsDir } = req('../web4-items/element-tree.cjs')

const root = mkdtempSync(join(tmpdir(), 'native-requests-'))
let done = 0
const check = async (what, f) => { try { await f(); done++ } catch (e) { console.error(`✗ ${what}\n  ${e.message}`); process.exitCode = 1 } }

const heard = []
const sums = (requests, refused, micros) => ({ requests, answered: requests - refused, refused, micros, last: '2026-12-29T19:08:00.000Z' })
const HAND = { code: 'no_money', whose: 'asker', who: 'hq', group: 'sound', engine: 'speaker', count: 9, since: '2026-12-29T19:00:00.000Z', last: '2026-12-29T19:08:00.000Z' }
const ALL = { ok: true, total: sums(1392, 9, 3_400_000), callers: [{ who: 'hq', ...sums(1284, 9, 3_100_000) }, { who: 'studio', ...sums(96, 0, 280_000) }, { who: 'blog', ...sums(12, 0, 20_000) }], hands: [HAND], secret: 'not for the screen' }
const ONE = { ok: true, who: 'hq', total: sums(1284, 9, 3_100_000), payers: { asker: 3_100_000 }, groups: [{ group: 'pictures', ...sums(912, 0, 2_610_000), tools: [{ tool: 'cover', ...sums(640, 0, 1_800_000) }] }], orders: [{ order: '214', ...sums(38, 0, 310_000), groups: ['pictures', 'texts'] }], hands: [HAND] }
const ACCESS = { ok: true, who: 'hq', engines: [{ engine: 'speaker', service: 'Sample speaker', page: 'https://example.com/keys' }, { engine: 'odd', service: 'Odd', page: 'javascript:alert(1)' }] }
let mood = 'well'
const native = (name) => createServer((q, r) => {
  heard.push({ name, url: q.url, key: q.headers['x-node-key'] })
  if (mood === 'silent') return
  const at = q.url.split('?')[0], body = at === '/api/callers' ? ALL : at === '/api/callers/hq' ? ONE : at === '/api/callers/hq/access' ? ACCESS : { ok: false }
  r.writeHead(mood === 'ill' ? 500 : 200, { 'content-type': 'application/json' }); r.end(mood === 'nonsense' ? '<html>' : JSON.stringify(body))
})
const up = async (s) => { await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); return s.address().port }
const a = native('content'), b = native('films'), old = native('mail')
const services = [{ id: 'content', kind: 'core', port: await up(a) }, { id: 'films', kind: 'user', port: await up(b) }, { id: 'mail', kind: 'core', port: await up(old) }]
const registry = () => { mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'), { recursive: true }); writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services })) }
registry()
for (const [kind, id] of [['core', 'content'], ['user', 'films']]) { const d = join(root, 'WEB4-ITEMS', kind, id, 'own', 'tools'); mkdirSync(d, { recursive: true }); writeFileSync(join(d, 'registry.json'), '[]') }
mkdirSync(join(root, 'WEB4-ITEMS', 'core', 'mail', 'development-docs'), { recursive: true })

const at = Date.parse('2026-12-30T00:30:00Z') // half past midnight on the Canaries, half past ten in the morning in Vladivostok
await check('the tree of an element is told by its registry of tools, the documents lie by it', () => {
  assert.equal(isOwnTree(join(root, 'WEB4-ITEMS', 'core', 'content')), true)
  assert.equal(isOwnTree(join(root, 'WEB4-ITEMS', 'core', 'mail')), false)
  assert.equal(isOwnTree(null), false)
  assert.ok(docsDir(join(root, 'WEB4-ITEMS', 'core', 'content')).endsWith(join('own', 'development')))
  assert.ok(docsDir(join(root, 'WEB4-ITEMS', 'core', 'mail')).endsWith('development-docs'))
})
await check('today begins at the midnight of whoever looks, not of the machine', () => {
  const day = (tz) => new Date(R.periodOf('day', tz, at).from).toISOString()
  assert.equal(day('Atlantic/Canary'), '2026-12-30T00:00:00.000Z')
  assert.equal(day('Asia/Vladivostok'), '2026-12-29T14:00:00.000Z')
  assert.equal(day('America/New_York'), '2026-12-29T05:00:00.000Z')
})
await check('seven and thirty days hold today; a span or a zone nobody knows is refused', () => {
  assert.equal(new Date(R.periodOf('week', 'Atlantic/Canary', at).from).toISOString(), '2026-12-24T00:00:00.000Z')
  assert.equal(new Date(R.periodOf('month', 'Atlantic/Canary', at).from).toISOString(), '2026-12-01T00:00:00.000Z')
  // a week over the change of the clock begins at midnight too: 29 March 2026, Madrid
  assert.equal(new Date(R.periodOf('week', 'Europe/Madrid', Date.parse('2026-04-01T10:00:00Z')).from).toISOString(), '2026-03-25T23:00:00.000Z')
  assert.equal(R.periodOf('year', 'Atlantic/Canary', at), null)
  assert.equal(R.periodOf('constructor', 'Atlantic/Canary', at), null)
  assert.equal(R.periodOf('day', 'Atlantic/Atlantis', at), null)
})
await check('only the natives that write their requests down are asked, by the moments and with the node’s key', async () => {
  assert.deepEqual(R.natives(root).map((e) => e.id), ['content', 'films'])
  const t = await R.read(root, 'content', { span: 'day', tz: 'Asia/Vladivostok', at })
  assert.equal(heard.at(-1).url, `/api/callers?from=${Date.parse('2026-12-29T14:00:00Z')}&to=${at}`)
  assert.equal(heard.at(-1).key, 'the-node-key-of-the-test')
  assert.deepEqual([t.ok, t.kept, t.off, t.total.requests, t.total.refused, t.total.micros], [true, false, false, 1392, 9, 3_400_000])
  assert.deepEqual(t.callers.map((c) => [c.who, c.requests, c.micros]), [['hq', 1284, 3_100_000], ['studio', 96, 280_000], ['blog', 12, 20_000]])
  assert.deepEqual(t.hands, [HAND])
  assert.equal('secret' in t, false)
  const n = heard.length
  assert.deepEqual(await R.read(root, 'mail', { span: 'day', tz: 'UTC', at }), { ok: false, reason: 'no-requests' })
  assert.equal(heard.length, n, 'a native of the old tree is not asked at all')
})
await check('one asker: groups with their tools, its own matters; a crooked name never becomes a road', async () => {
  const t = await R.read(root, 'content', { who: 'hq', span: 'day', tz: 'Atlantic/Canary', at })
  assert.deepEqual([t.groups[0].group, t.groups[0].tools[0].tool, t.orders[0].order, t.orders[0].groups, t.payers.asker], ['pictures', 'cover', '214', ['pictures', 'texts'], 3_100_000])
  for (const who of ['../../settings', 'HQ', 'a b', '']) assert.equal((await R.read(root, 'content', { who, span: 'day', tz: 'UTC', at })).reason, 'bad-who')
  assert.deepEqual(await R.services(root, 'content', 'hq'), { speaker: { service: 'Sample speaker', page: 'https://example.com/keys' }, odd: { service: 'Odd', page: null } })
})
await check('a silent, an ill or a nonsensical native: the last answer with its moment, never a zero', async () => {
  for (const m of ['ill', 'nonsense']) {
    mood = m
    const t = await R.read(root, 'content', { span: 'day', tz: 'Asia/Vladivostok', at: at + 60_000 })
    assert.deepEqual([t.ok, t.kept, t.off, t.total.requests, t.at], [true, true, false, 1392, at])
    assert.deepEqual(await R.read(root, 'content', { span: 'month', tz: 'UTC', at }), { ok: false, reason: 'silent' })
  }
  mood = 'well'
})
await check('a switched-off native is not knocked at: its last answer, or «off» when nothing was ever heard', async () => {
  Object.assign(services[0], { off: { by: 'architect', reason: 'off for the night', at: '2026-12-30T00:00:00Z' } }); registry()
  const n = heard.length
  const t = await R.read(root, 'content', { span: 'day', tz: 'Atlantic/Canary', at: at + 86_400_000 })
  assert.deepEqual([t.ok, t.kept, t.off, t.total.requests], [true, true, true, 1392])
  assert.deepEqual(await R.read(root, 'content', { span: 'week', tz: 'UTC', at }), { ok: false, reason: 'off' })
  assert.deepEqual(await R.services(root, 'content', 'hq'), {})
  assert.equal(heard.length, n)
})
await check('one asker’s spending at every native: summed, and whoever could not answer is named', async () => {
  const from = at - 86_400_000
  const s = await R.spent(root, 'hq', { from, to: at })
  assert.deepEqual([s.total.requests, s.total.micros, s.payers.asker], [1284, 3_100_000, 3_100_000])
  assert.deepEqual([s.natives.map((x) => x.id), s.silent], [['films'], [{ id: 'content', why: 'off' }]])
  assert.notEqual(heard.at(-1).key, 'the-node-key-of-the-test', 'the node key never goes to an element of the person')
  delete services[0].off; registry()
  const both = await R.spent(root, 'hq', { from, to: at })
  assert.deepEqual([both.total.requests, both.total.micros, both.silent], [2568, 6_200_000, []])
  assert.equal((await R.spent(root, 'hq', { from: at, to: from })).reason, 'bad-period')
  assert.equal((await R.spent(root, '../x', { from, to: at })).reason, 'bad-who')
})
await check('a flood is cut to what a screen can hold, numbers that are no numbers are nought', async () => {
  const keep = { ...ALL }
  ALL.callers = Array.from({ length: 5000 }, (_, i) => ({ who: `x${i}`, requests: -1, micros: 'much', last: 'yesterday' })); ALL.hands = 'many'; ALL.total = null
  const t = await R.read(root, 'content', { span: 'day', tz: 'UTC', at })
  assert.deepEqual([t.callers.length, t.callers[0].requests, t.callers[0].micros, t.callers[0].last, t.hands, t.total.requests], [200, 0, 0, null, [], 0])
  Object.assign(ALL, keep)
})
await check('the kept file holds numbers and names of elements alone', () => {
  const text = readFileSync(join(root, 'data', 'node', 'requests', 'content.json'), 'utf8')
  assert.ok(!text.includes('not for the screen'))
  assert.deepEqual(Object.keys(JSON.parse(text)).sort(), ['hq|day', '|day'].sort())
})

for (const s of [a, b, old]) { s.closeAllConnections(); s.close() }
rmSync(root, { recursive: true, force: true })
console.log(process.exitCode ? '✗ the requests of a native: not everything holds' : `✓ the requests of a native: ${done} checks`)
