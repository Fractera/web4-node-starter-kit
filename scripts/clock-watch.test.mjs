// Step 1003: a build of the core covered 10:00 — the watcher of the clocks waits for the element's own clock, then names the build, never
// «its process fell». Run: node scripts/clock-watch.test.mjs (a scratch root, a stand-in door, no network).
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const require = createRequire(import.meta.url)
const root = mkdtempSync(join(tmpdir(), 'clock-watch-'))
const put = (p, v) => { mkdirSync(join(root, p, '..'), { recursive: true }); writeFileSync(join(root, p), typeof v === 'string' ? v : JSON.stringify(v)) }
const here = process.cwd()
process.chdir(root)
const clocks = require('../lib/web4-items/all-clocks.cjs')
const lid = require('../lib/deploy/quiet-build.cjs')
const RUNS = 'WEB4-ITEMS/user/probe/data/cron-runs.jsonl'
const at = (hms) => new Date(`2026-12-23T${hms}`)
put('WEB4-ITEMS-REGISTRY/web4-items.json', { services: [{ id: 'probe', kind: 'user' }] })
put('WEB4-ITEMS/user/probe/data/cron.json', { schedules: [{ id: 'a', event: 'node-notice', name: 'Измерить проём', message: 'x', time: '10:00', repeat: 'once', start: '2026-12-23', enabled: true }] })
let passed = 0
const t = async (name, f) => {
  for (const p of ['data/node/clock-watch.json', 'data/node/lids.json', RUNS]) rmSync(join(root, p), { force: true })
  const said = []
  await f((lids) => put('data/node/lids.json', lids), async (now, more) => { await clocks.watchTick(root, at(now), async (n) => { said.push(n); return { ok: true } }, 'ru', more); return said })
  passed += 1; console.log(`  ✓ ${name}`)
}
const BUILD = [{ from: at('09:58:00').toISOString(), to: at('10:05:38').toISOString() }]
const up = { upSince: at('10:05:38') }

await t('the core is up again, the element\'s clock has not gone through its minutes yet: silence', async (lids, tick) => {
  lids(BUILD); assert.equal((await tick('10:05:39', up)).length, 0); assert.equal((await tick('10:08:30', up)).length, 0)
})
await t('the element\'s clock ran it late by itself: silence for good', async (lids, tick) => {
  lids(BUILD); assert.equal((await tick('10:05:39', up)).length, 0)
  put(RUNS, `${JSON.stringify({ slot: '2026-12-23T10:00', at: 'x', schedule: 'a', ok: true })}\n`)
  assert.equal((await tick('10:09:00', up)).length, 0)
})
await t('an element whose clock does not catch up yet: one word, and the reason is our build', async (lids, tick) => {
  lids(BUILD); const said = await tick('10:09:00', up); await tick('10:10:00', up)
  assert.equal(said.length, 1); assert.match(said[0].text, /«Измерить проём» в 10:00 не сработала: в эту минуту собиралось ядро, и элемент стоял/); assert.doesNotMatch(said[0].text, /упал/)
})
await t('NEGATIVE: no build over that minute — the old reason stays', async (lids, tick) => {
  lids([{ from: at('08:00:00').toISOString(), to: at('08:07:00').toISOString() }]); const said = await tick('10:04:00', { upSince: at('08:07:00') })
  assert.equal(said.length, 1); assert.match(said[0].text, /его процесс не работал/)
})
await t('the lid writes its own time: closed, opened, the last ten kept', async () => {
  for (let i = 0; i < 12; i++) lid.noteLid(root, at('09:58:00').toISOString())
  const l = JSON.parse(readFileSync(join(root, 'data/node/lids.json'), 'utf8')); assert.equal(l.length, 10); assert.ok(l[9].from && l[9].to); assert.equal(lid.lids(root).length, 10)
})
// 1024: «закрой на сегодня» on a repeating matter writes that day into `skip` of its entry: the element does not fire then, so nothing was missed
const DAILY = { id: 'd', event: 'node-notice', name: 'Полить цветы', message: 'x', time: '10:00', repeat: 'daily', start: '2026-12-01', enabled: true }
const plan = (skip) => put('WEB4-ITEMS/user/probe/data/cron.json', { schedules: [{ ...DAILY, ...(skip ? { skip } : {}) }] })
await t('a repeating entry closed for today alone: no word that it was missed', async (_, tick) => {
  plan(['2026-12-23']); assert.equal((await tick('10:04:00')).length, 0)
})
await t('NEGATIVE: another day is skipped, or none, or the field is broken — the miss is said', async (_, tick) => {
  for (const skip of [['2026-12-24'], [], null, '2026-12-23']) { plan(skip); rmSync(join(root, 'data/node/clock-watch.json'), { force: true }); const n = (await tick('10:04:00')).length; assert.ok(n >= 1, JSON.stringify(skip)) }
})
// 1036-8: the rule of the day is one for the core and the elements (`lib/node/moment.cjs`); it answers as the three copies of before did, day by day, for every kind of repeat
await t('the one rule answers as the copies of before, over four hundred days', async () => {
  const { nextDue } = require('../lib/web4-items/element-calendar.cjs'), { momentsOf } = require('../lib/web4-items/entry-moments.cjs'), { wallAt } = require('../lib/node/moment.cjs')
  const wall = Intl.DateTimeFormat().resolvedOptions().timeZone, pad = (n) => String(n).padStart(2, '0'), ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const before = (s, day) => {
    const key = ymd(day), start = new Date(2026, 11, 29)
    if (key < s.start || (s.until && key > s.until) || s.skip?.includes(key)) return false
    return { once: key === s.start, daily: true, weekdays: day.getDay() >= 1 && day.getDay() <= 5, weekly: day.getDay() === start.getDay(), monthly: day.getDate() === start.getDate(), yearly: day.getDate() === start.getDate() && day.getMonth() === start.getMonth() }[s.repeat]
  }
  let fires = 0
  for (const repeat of ['once', 'daily', 'weekdays', 'weekly', 'monthly', 'yearly']) for (const more of [{}, { until: '2027-02-10' }, { skip: ['2026-12-30', '2027-01-29'] }]) {
    const s = { id: 'x', time: '10:00', start: '2026-12-29', repeat, ...more }, days = new Set(), from = new Date(2026, 11, 20), to = new Date(2026, 11, 20 + 400)
    for (const at of momentsOf(s, wall, +from)) { if (at >= +to) break; days.add(wallAt(at, wall).start) }
    for (let i = 0; i < 400; i++) { const d = new Date(2026, 11, 20 + i), said = before(s, d); assert.equal(days.has(ymd(d)), said, `${repeat} ${JSON.stringify(more)} ${ymd(d)}`); fires += said ? 1 : 0 }
  }
  assert.ok(fires > 1000, String(fires))
  const next = (s) => ymd(nextDue({ wall, schedules: [s] }, at('09:00:00')).at)
  assert.equal(next({ ...DAILY, skip: ['2026-12-23'] }), '2026-12-24', 'a sleeping element is not woken for a day that is skipped'); assert.equal(next(DAILY), '2026-12-23')
})
process.chdir(here)
rmSync(root, { recursive: true, force: true })
console.log(`${passed} passed`)
