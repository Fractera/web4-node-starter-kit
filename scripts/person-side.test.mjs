// Core step 1036-8: the node's machine stands in Madrid, the people of its elements on the Canaries and in Vladivostok — each element lives by its own person's hours, and the core reads them so.
// Run: node scripts/person-side.test.mjs (a scratch root, no network). The clocks are named here, the machine of the run says nothing.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { addReminder } from '../lib/main-agent-cron/reminders.mjs'
const require = createRequire(import.meta.url)
process.env.TZ = 'Europe/Madrid'
const root = mkdtempSync(join(tmpdir(), 'person-side-')), here = process.cwd()
process.chdir(root)
const side = require('../lib/node/person-side.cjs'), zones = require('../lib/node/person-zone.cjs'), share = require('../lib/node/clock-share.cjs'), moment = require('../lib/node/moment.cjs')
const entry = require('../lib/web4-items/entry-moments.cjs'), calendar = require('../lib/web4-items/element-calendar.cjs'), clocks = require('../lib/web4-items/all-clocks.cjs'), wake = require('../lib/web4-items/calendar-wake.cjs')
const CAN = 'Atlantic/Canary', VLA = 'Asia/Vladivostok', NYC = 'America/New_York'
const put = (p, v) => { const f = join(root, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)) }
const bot = (id, people, zone) => { const d = `data/services/${id}/channel/telegram`; put(`${d}/access.json`, { allowFrom: people }); if (zone) put(`${d}/zone.json`, zone); else rmSync(join(root, d, 'zone.json'), { force: true }) }
const dirOf = (id, kind = 'user') => `WEB4-ITEMS/${kind}/${id}`
/** An element of the version that keeps the zone beside the hour; `old` — of the one before. */
const element = (id, { kind = 'user', old = false, schedules = [] } = {}) => {
  rmSync(join(root, dirOf(id, kind)), { recursive: true, force: true })
  if (!old) { put(`${dirOf(id, kind)}/lib/cron/moment.cjs`, ''); if (kind === 'user') put(`${dirOf(id, kind)}/lib/cron/zoned.mjs`, '') }
  put(`${dirOf(id, kind)}/data/cron.json`, { schedules })
}
const REGISTRY = [{ id: 'canary', kind: 'user', app: 'project' }, { id: 'vlad', kind: 'user', app: 'own' }, { id: 'memory', kind: 'core' }, { id: 'fresh', kind: 'user', app: 'project' }, { id: 'sold', kind: 'user', app: 'own' }]
put('WEB4-ITEMS-REGISTRY/web4-items.json', { services: REGISTRY })
const ms = (iso) => Date.parse(iso)
let passed = 0
const t = async (name, f) => { await f(); passed += 1; console.log(`  ✓ ${name}`) }
/** The reader of before 1036-8: every hour is the machine's. The negative control of what stands below. */
const before = (s, from) => { for (let d = new Date(from.getFullYear(), from.getMonth(), from.getDate()); ; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) { const [h, m] = s.time.split(':').map(Number), at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m), p = (n) => String(n).padStart(2, '0'), key = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; if (at >= from && (s.repeat === 'daily' ? key >= s.start : key === s.start)) return at; if (d - from > 9 * 86_400_000) return null } }

await t('whose clock it is: their own, the architect\'s where the person is the architect, and of anybody else nothing', () => {
  bot('build', ['7001'], { tz: CAN, at: '2026-12-03T12:00:00Z', source: 'person' }); bot('canary', ['7001']); bot('vlad', ['7002'], { tz: VLA, at: '2026-12-29T01:00:00Z', source: 'widget', who: '7002' })
  assert.deepEqual([side.clockOf(root, 'canary')?.tz, side.clockOf(root, 'canary')?.road], [CAN, 'same'])
  assert.deepEqual([side.clockOf(root, 'vlad')?.tz, side.clockOf(root, 'vlad')?.road], [VLA, 'own'])
  bot('vlad', ['7002']); assert.equal(side.clockOf(root, 'vlad'), null, 'a stranger never gets the architect\'s clock'); assert.equal(zones.get(root, 'vlad'), null)
  bot('vlad', ['7001', '7002']); assert.equal(side.clockOf(root, 'vlad'), null, 'two people, one of them unknown')
  assert.equal(side.clockOf(root, 'fresh')?.road, 'same', 'a part of the project nobody has opened yet'); assert.equal(side.clockOf(root, 'sold'), null, 'an app of its own waits for its person')
  assert.equal(zones.valid('Asia/Kolkata'), 'Asia/Kolkata', 'the name stays as it was given'); assert.equal(zones.valid('europe/madrid'), 'Europe/Madrid'); assert.equal(zones.valid('Mars/Base'), null)
})
await t('«30 декабря 14:00» said in Vladivostok: the core sees 04:00 of Greenwich, the reader of before nine hours later', () => {
  const s = { id: 'a', event: 'node-notice', name: 'Рыбалка', time: '14:00', repeat: 'once', start: '2026-12-30', tz: VLA, enabled: true }, from = new Date('2026-12-29T12:00:00Z')
  bot('vlad', ['7002'], { tz: VLA, at: '2026-12-29T01:00:00Z', source: 'widget', who: '7002' }); element('vlad', { schedules: [s] })
  const plan = calendar.readPlan(join(root, dirOf('vlad')), { root, id: 'vlad' })
  assert.equal(calendar.nextDue(plan, from).at.toISOString(), '2026-12-30T04:00:00.000Z'); assert.equal(before(s, from).toISOString(), '2026-12-30T13:00:00.000Z')
  element('canary', { schedules: [{ ...s, id: 'c', tz: CAN }] }); bot('canary', ['7001'], { tz: CAN, at: '2026-12-29T01:00:00Z', source: 'widget', who: '7001' })
  assert.equal(calendar.nextDue(calendar.readPlan(join(root, dirOf('canary')), { root, id: 'canary' }), from).at.toISOString(), '2026-12-30T14:00:00.000Z')
})
await t('what repeats goes by the wall they live by today; of a place — by the place\'s; an element of the former version — by the machine\'s', () => {
  const daily = { id: 'd', event: 'node-notice', time: '08:00', repeat: 'daily', start: '2026-12-01', tz: VLA, enabled: true }, from = new Date('2026-12-29T12:00:00Z')
  const next = (id, kind) => calendar.nextDue(calendar.readPlan(join(root, dirOf(id, kind)), { root, id }), from).at.toISOString()
  element('vlad', { schedules: [daily] }); assert.equal(next('vlad'), '2026-12-29T22:00:00.000Z')
  bot('vlad', ['7002'], { tz: NYC, at: '2026-12-29T02:00:00Z', source: 'widget', who: '7002' }); assert.equal(next('vlad'), '2026-12-29T13:00:00.000Z', 'they flew to New York')
  element('vlad', { schedules: [{ ...daily, tz: 'Europe/London', of: 'Лондон' }] }); assert.equal(next('vlad'), '2026-12-30T08:00:00.000Z')
  element('vlad', { old: true, schedules: [{ ...daily, tz: undefined }] }); assert.equal(next('vlad'), '2026-12-30T07:00:00.000Z', 'its server counts by the machine')
  element('memory', { kind: 'core', schedules: [{ ...daily, tz: undefined }] }); assert.equal(next('memory', 'core'), '2026-12-30T07:00:00.000Z', 'a native keeps an hour of before as it was written')
  element('memory', { kind: 'core', schedules: [{ ...daily, tz: CAN }] }); assert.equal(next('memory', 'core'), '2026-12-30T08:00:00.000Z', 'and a new one by the zone it was made in')
})
await t('told while it slept: a matter\'s hour of before is the machine\'s until its element has turned the file, so nobody is raised hours late', () => {
  const s = { id: 'm', event: 'node-notice', name: 'Звонок', time: '20:00', repeat: 'once', start: '2026-12-30', thread: 'm1', enabled: true }, from = new Date('2026-12-29T12:00:00Z') // «14:00» of New York, as the former version wrote it down in Madrid
  const next = (one, more = {}) => { element('vlad'); put(`${dirOf('vlad')}/data/cron.json`, { schedules: [{ ...s, ...one }], ...more }); return calendar.nextDue(calendar.readPlan(join(root, dirOf('vlad')), { root, id: 'vlad' }), from).at.toISOString() }
  bot('vlad', ['7002'], { tz: NYC, at: '2026-12-29T02:00:00Z', source: 'shared', who: '7002' })
  assert.equal(next({}), '2026-12-30T19:00:00.000Z')
  assert.equal(next({ time: '00:30', repeat: 'weekdays', start: '2026-12-28' }), '2026-12-29T23:30:00.000Z', 'what repeats: 18:30 of theirs')
  assert.equal(next({ thread: undefined }), '2026-12-31T01:00:00.000Z', 'a plain hour stands as it was said'); assert.equal(next({ time: '10:00', check: 1 }), '2026-12-30T15:00:00.000Z', 'the code\'s ten o\'clock is theirs')
  assert.equal(next({}, { zoned: { was: 'Europe/Madrid', ahead: 1 } }), '2026-12-31T01:00:00.000Z', 'a turned file: an hour with no zone is theirs')
})
await t('asleep, it is woken two minutes before its person\'s hour; the minute to set off comes first', () => {
  put('WEB4-ITEMS-REGISTRY/web4-items.json', { services: REGISTRY.map((s) => (s.id === 'vlad' ? { ...s, off: { byRule: true, reason: { ru: 'спит', en: 'asleep' } } } : s)) })
  bot('vlad', ['7002'], { tz: VLA, at: '2026-12-29T01:00:00Z', source: 'widget', who: '7002' })
  const s = { id: 'a', event: 'node-notice', time: '14:00', repeat: 'once', start: '2026-12-30', tz: VLA, enabled: true }, ran = []
  const tick = (iso) => wake.calendarWakeTick(root, new Date(iso), (_, script, args) => ran.push(`${script} ${args.join(' ')}`))
  element('vlad', { schedules: [s] }); tick('2026-12-30T03:57:30Z'); assert.deepEqual(ran, []); tick('2026-12-30T03:58:10Z'); assert.deepEqual(ran, ['element-power.mjs vlad on --by-rule']); tick('2026-12-30T12:58:10Z'); assert.equal(ran.filter((x) => /vlad on/.test(x)).length, 1, 'not at 14:00 of the machine')
  rmSync(join(root, 'data/node/calendar-wake.json'), { force: true }); ran.length = 0
  element('vlad', { schedules: [{ ...s, leave: { day: '2026-12-30', for: '14:00', time: '13:10', minutes: 50, by: 'car' } }] }); tick('2026-12-30T03:08:10Z'); assert.deepEqual(ran, ['element-power.mjs vlad on --by-rule'])
  put('WEB4-ITEMS-REGISTRY/web4-items.json', { services: REGISTRY })
})
await t('it rang by its person\'s clock: no word that it was missed, nor after they changed the clock; it did not ring — both hours are said', async () => {
  const s = { id: 'a', event: 'node-notice', name: 'Рыбалка', message: 'x', time: '14:00', repeat: 'once', start: '2026-12-30', tz: VLA, enabled: true }, RUNS = `${dirOf('vlad')}/data/cron-runs.jsonl`
  element('canary'); element('memory', { kind: 'core' }); element('vlad', { schedules: [s] })
  const tick = async (iso) => { const said = []; rmSync(join(root, 'data/node/clock-watch.json'), { force: true }); await clocks.watchTick(root, new Date(iso), async (n) => { said.push(n.text); return { ok: true } }, 'ru'); return said }
  assert.deepEqual(await tick('2026-12-30T13:10:00Z'), [], 'at 14:00 of the machine nothing was due')
  const [miss] = await tick('2026-12-30T04:10:00Z'); assert.match(miss, /«Рыбалка» в 04:00 \(Владивосток: 14:00\) не сработала/)
  put(RUNS, `${JSON.stringify({ slot: '2026-12-30T14:00', at: '2026-12-30T04:00:01.000Z', schedule: 'a', ok: true })}\n`); assert.deepEqual(await tick('2026-12-30T04:10:00Z'), [])
  bot('vlad', ['7002'], { tz: NYC, at: '2026-12-30T04:05:00Z', source: 'widget', who: '7002' }); assert.deepEqual(await tick('2026-12-30T04:10:00Z'), [], 'they changed the clock five minutes after it rang')
  put(RUNS, `${JSON.stringify({ slot: '2026-12-29T14:00', at: '2026-12-29T04:00:01.000Z', schedule: 'a', ok: true })}\n`); assert.equal((await tick('2026-12-30T04:10:00Z')).length, 1, 'yesterday\'s ringing is not today\'s')
})
await t('the calendar\'s page on the architect\'s wall: the fishing of Vladivostok stands on his own day and hour and both are said; what repeats there falls on his evening before', () => {
  const s = { id: 'a', event: 'node-notice', name: 'Рыбалка', time: '14:30', repeat: 'once', start: '2026-12-30', tz: VLA, enabled: true }, daily = { id: 'd', event: 'node-notice', time: '08:00', repeat: 'daily', start: '2026-12-01', tz: VLA, enabled: true, saidAt: '2026-12-27T12:00:00Z' }
  const page = (wall, iso) => ({ wall, readAt: ms(iso), ...clocks.canvasPart(root) }), said = (plan, day) => (entry.monthOf(plan, day.slice(0, 7)).get(day) ?? []).map((r) => { const o = entry.ownHour(r.s, r.at, plan.wall); return `${r.time} ${o ? `${side.placeWord(o.tz)} ${o.start} ${o.time}` : ''} ${entry.stateOf(plan, r)}` })
  bot('build', ['7001'], { tz: CAN, at: '2026-12-03T12:00:00Z', source: 'person' }); bot('vlad', ['7002'], { tz: VLA, at: '2026-12-29T01:00:00Z', source: 'widget', who: '7002' }); element('vlad', { schedules: [s, daily] }); rmSync(join(root, dirOf('vlad'), 'data/cron-runs.jsonl'), { force: true })
  assert.deepEqual(said(page(CAN, '2026-12-29T12:00:00Z'), '2026-12-30'), ['04:30 Владивосток 2026-12-30 14:30 planned', '22:00 Владивосток 2026-12-31 08:00 planned'])
  assert.deepEqual(said(page(VLA, '2026-12-29T12:00:00Z'), '2026-12-30'), ['08:00  planned', '14:30  planned'], 'on the wall of its person one hour is enough')
  assert.deepEqual([...entry.monthOf(page(CAN, '2026-12-29T12:00:00Z'), '2026-12').keys()].sort().slice(0, 2), ['2026-12-27', '2026-12-28'], 'before it was made it is not in the calendar')
  assert.equal(before(s, new Date('2026-12-29T12:00:00Z')).toISOString(), '2026-12-30T13:30:00.000Z', 'the reader of before drew it nine hours later')
})
await t('the page says «it did not ring» of what did not, three minutes after its time; what rang stays «done» when its person has changed the clock since', () => {
  const s = { id: 'a', event: 'node-notice', time: '14:30', repeat: 'once', start: '2026-12-30', tz: VLA, enabled: true }, RUNS = `${dirOf('vlad')}/data/cron-runs.jsonl`
  const state = (iso) => { const plan = { wall: CAN, readAt: ms(iso), ...clocks.canvasPart(root) }, [r] = entry.monthOf(plan, '2026-12').get('2026-12-30'); return entry.stateOf(plan, r) }
  element('vlad', { schedules: [s] }); assert.deepEqual(['2026-12-30T04:29:00Z', '2026-12-30T04:30:02Z', '2026-12-30T04:33:01Z'].map(state), ['planned', 'planned', 'missed'])
  put(RUNS, `${JSON.stringify({ slot: '2026-12-30T14:30', at: '2026-12-30T04:30:01.000Z', schedule: 'a', ok: true })}\n`); assert.equal(state('2026-12-30T05:00:00Z'), 'done')
  bot('vlad', ['7002'], { tz: NYC, at: '2026-12-30T04:40:00Z', source: 'widget', who: '7002' }); assert.equal(state('2026-12-30T05:00:00Z'), 'done', 'they flew to New York ten minutes later')
  put('WEB4-ITEMS-REGISTRY/web4-items.json', { services: REGISTRY.map((x) => (x.id === 'vlad' ? { ...x, off: { reason: { ru: 'выключен', en: 'off' } } } : x)) }); rmSync(join(root, RUNS)); assert.equal(state('2026-12-30T05:00:00Z'), 'paused', 'switched off by the person'); put('WEB4-ITEMS-REGISTRY/web4-items.json', { services: REGISTRY })
  const twice = { id: 't', time: '23:30', repeat: 'daily', start: '2026-01-01', tz: 'UTC', of: 'wall', enabled: true }, long = entry.monthOf({ wall: 'Europe/London', schedules: [twice] }, '2026-10').get('2026-10-25'); assert.deepEqual(long.map((r) => r.time), ['00:30', '23:30'], 'a day of 25 hours holds it twice')
})
await t('the main agent\'s own calendar: what was written before the zones goes on by the machine\'s wall, the new by the architect\'s', () => {
  const clock = side.calendarOf(root, 'build', join(root, 'data/main-agent')), due = (s, iso) => moment.dueNow(entry.pin(s, clock), ms(iso), clock.wall), daily = { id: 'x', time: '09:00', repeat: 'daily', start: '2026-12-01' }
  assert.deepEqual(clock, { wall: CAN, zone: CAN, bare: 'Europe/Madrid' })
  assert.ok(due(daily, '2026-12-30T08:00:00Z')); assert.ok(due({ ...daily, tz: CAN }, '2026-12-30T09:00:00Z')); assert.ok(!due({ ...daily, tz: CAN }, '2026-12-30T08:00:00Z'))
})
await t('«напомни в 14:30» keeps their hour and its zone, a distance keeps the moment; an hour that is over there is refused', () => {
  const day = moment.dayOn(moment.wallAt(Date.now(), CAN).start, 2), read = () => JSON.parse(readFileSync(join(root, 'data/main-agent/data/cron.json'), 'utf8')).schedules.at(-1)
  assert.equal(addReminder(root, { at: `${day} 14:30`, text: 'рыбалка' }).tz, CAN); assert.deepEqual([read().start, read().time, read().tz, read().at], [day, '14:30', CAN, undefined])
  const at = Date.now() + 3_600_000, r = addReminder(root, { ms: at, text: 'через час' }); assert.ok(r.ok, r.why); assert.equal(ms(read().at), at - (at % 60_000)); assert.equal(`${read().start} ${read().time}`, `${r.start} ${r.time}`)
  const past = moment.wallAt(Date.now() - 1_800_000, CAN); assert.match(addReminder(root, { at: `${past.start} ${past.time}`, text: 'x' }).why, /already passed on their clock/) // half an hour later the machine's wall would still have it ahead of nobody
  for (const at of ['2027-02-30 10:00', '2027-01-05 24:00', '2027-01-05 1:00', '14:30', null]) assert.equal(addReminder(root, { at, text: 'x' }).ok, false, String(at))
})
await t('the session of an agent starts by its person\'s clock, only where its version knows whose hour an entry holds', () => {
  bot('vlad', ['7002'], { tz: VLA, at: '2026-12-29T01:00:00Z', source: 'widget' }); element('vlad')
  assert.deepEqual(side.sessionClock(root, 'vlad', join(root, dirOf('vlad'))), { TZ: VLA, TZ_GIVEN: 'Europe/Madrid' })
  element('vlad', { old: true }); assert.deepEqual(side.sessionClock(root, 'vlad', join(root, dirOf('vlad'))), {}); assert.deepEqual(side.sessionClock(root, 'fresh', join(root, dirOf('fresh'))), {}); assert.deepEqual(side.sessionClock(root, 'build', root), {})
})
await t('an hour for the deep memory: theirs with its zone; a memory of before gets the machine\'s; nobody told the zone — as it was said', () => {
  const dir = join(root, dirOf('memory', 'core')), at = '2027-01-05 14:30'
  bot('build', ['7001'], { tz: CAN, at: '2026-12-03T12:00:00Z', source: 'person' }); element('memory', { kind: 'core' }); assert.deepEqual(side.hourFor(root, dir, at), { known: true, hour: { at, tz: CAN } })
  element('memory', { kind: 'core', old: true }); assert.deepEqual(side.hourFor(root, dir, at), { known: true, hour: { at: '2027-01-05 15:30' } })
  bot('build', ['7001']); assert.deepEqual(side.hourFor(root, dir, at), { known: false, hour: { at } })
})
await t('what an agent\'s session starts on the node is no part of its person\'s day', () => {
  const { cleanEnv } = require('../lib/node/clean-env.cjs')
  assert.deepEqual(cleanEnv({ root, env: { PATH: '/bin', TZ: VLA, TZ_GIVEN: 'Europe/Madrid' } }), { PATH: '/bin' }); assert.deepEqual(cleanEnv({ root, env: { PATH: '/bin', TZ: 'UTC' } }), { PATH: '/bin', TZ: 'UTC' }, 'the machine\'s own setting stays')
})

// ── one person, one clock ──
const T = (h) => `2026-12-29T${String(h).padStart(2, '0')}:00:00.000Z`
const e = (id, people, tz, source, h, more = {}) => ({ id, native: false, people, kept: tz ? { tz, source, at: T(h), ...more } : null })
const given = (list) => share.toShare(list).map((c) => `${c.from}>${c.id}:${c.tz}`).sort()
await t('one press for all of theirs: the rest, the main bot and the natives take it; a stranger and an element of several people never', () => {
  const list = [e('build', ['1'], CAN, 'person', 1), { ...e('memory', []), native: true }, e('hq', ['1'], VLA, 'widget', 9), e('shop', ['1']), e('sold', ['2']), e('family', ['1', '2'])]
  assert.deepEqual(given(list), ['hq>build:Asia/Vladivostok', 'hq>memory:Asia/Vladivostok', 'hq>shop:Asia/Vladivostok'])
  const after = list.map((x) => { const c = share.toShare(list).find((y) => y.id === x.id); return c ? { ...x, kept: { tz: c.tz, source: 'shared', at: c.at, from: c.from } } : x }); assert.deepEqual(given(after), [], 'taken once, nothing goes back')
})
await t('nobody has confirmed anything yet: the first clock is asked in the element, only the natives take the architect\'s', () => {
  assert.deepEqual(given([e('build', ['1'], CAN, 'person', 1), e('hq', ['1']), { ...e('memory', []), native: true }]), [`build>memory:${CAN}`])
})
await t('they moved: the newest word wins wherever it was said, the main agent\'s chat too', () => {
  assert.deepEqual(given([e('build', ['1'], CAN, 'shared', 5), e('hq', ['1'], CAN, 'widget', 5), e('shop', ['1'], NYC, 'words', 9)]), [`shop>build:${NYC}`, `shop>hq:${NYC}`])
  assert.deepEqual(given([e('build', ['1'], NYC, 'agent', 9), e('hq', ['1'], CAN, 'widget', 5), e('new', ['1']), e('sold', ['2'], VLA, 'widget', 2)]), [`build>hq:${NYC}`, `hq>new:${CAN}`])
  assert.deepEqual(given([e('build', ['1'], CAN, 'person', 1), e('family', ['1', '2'], VLA, 'widget', 9, { who: '2' }), e('hers', ['2'])]), [`family>hers:${VLA}`], 'of several people the clock is of the one who pressed')
})
await t('«I stay by Madrid here» is said once too: the rest of theirs do not ask about this trip again, a native and the main bot keep nothing of it', () => {
  const stay = [e('build', ['1'], CAN, 'shared', 5), { ...e('memory', [], CAN, 'shared', 5), native: true }, e('hq', ['1'], CAN, 'widget', 9, { against: VLA }), e('shop', ['1'], CAN, 'shared', 5)]
  assert.deepEqual(share.toShare(stay), [{ id: 'shop', tz: CAN, from: 'hq', who: '1', at: T(9), against: VLA }])
  assert.deepEqual(share.toShare(stay.map((x) => (x.id === 'shop' ? { ...x, kept: { tz: CAN, source: 'shared', at: T(10), against: VLA } } : x))), [])
})
await t('given by the node: the file is written with whose word it is, a second round gives nothing; the minute clock starts it once', () => {
  bot('build', ['7001'], { tz: CAN, at: T(1), source: 'person' }); bot('canary', ['7001'], { tz: NYC, at: T(9), source: 'widget', who: '7001' }); bot('fresh', ['7001']); bot('vlad', ['7002'], { tz: VLA, at: T(2), source: 'widget' }); bot('memory', [])
  const starts = []; assert.equal(share.clockTick(root, () => starts.push(1)).length, 3); share.clockTick(root, () => starts.push(1)); assert.equal(starts.length, 1)
  assert.deepEqual(share.shareClocks(root).map((r) => [r.id, r.ok]), [['build', true], ['memory', true], ['fresh', true]]); assert.deepEqual(share.shareClocks(root), [])
  assert.deepEqual([zones.own(root, 'fresh').tz, zones.own(root, 'fresh').from, zones.own(root, 'fresh').at, zones.own(root, 'vlad').tz], [NYC, 'canary', T(9), VLA]); assert.match(readFileSync(join(root, 'data/main-agent/CLAUDE.user.md'), 'utf8'), /America\/New_York/)
})
await t('their first «Start» asks whose hour it is, whoever heard it, and once; known, said elsewhere, no clock of its own, a rehearsal — silence', async () => {
  const menu = require('../lib/node/tg-menu.cjs'), asked = [], opts = { fetchImpl: async () => ({ ok: true }), dirOf: (id) => join(root, dirOf(id)), clock: { start: (_, dir, args) => asked.push([dir.split('/').at(-1), ...args]) } }
  const start = async (id, chat) => { asked.length = 0; await menu.ensureElement(root, id, chat, opts); return asked.flat().join(' ') }, own = (id, kind) => put(`${dirOf(id, kind)}/scripts/clock.mjs`, '')
  for (const id of ['canary', 'vlad', 'fresh', 'sold', 'memory']) put(`data/services/${id}/channel/telegram/.env`, 'TELEGRAM_BOT_TOKEN=123456:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef_-12\n')
  element('sold'); own('sold'); bot('sold', ['7003']); assert.equal(await start('sold', '7003'), 'sold scripts/clock.mjs ask --chat 7003'); assert.equal(await start('sold', '7003'), '', 'the next message costs nothing')
  own('canary'); bot('canary', ['7001'], { tz: NYC, at: T(9), source: 'widget', who: '7001' }); assert.equal(await start('canary', '7001'), '', 'the clock is known')
  element('fresh'); own('fresh'); bot('fresh', ['7001']); assert.equal(await start('fresh', '7001'), '', 'they said it in another element: it is on its way')
  element('vlad', { old: true }); bot('vlad', ['7004']); assert.equal(await start('vlad', '7004'), '', 'a version with no clock of its own')
  rmSync(join(root, 'logs/tg-menu-elements.json')); put('data/node/server.json', { phase: 'silent' }); assert.equal(await start('sold', '7003'), '', 'a server that rehearses'); rmSync(join(root, 'data/node/server.json'))
})
process.chdir(here)
rmSync(root, { recursive: true, force: true })
console.log(`${passed} passed`)
