// WHAT THE CORE READS IN AN ELEMENT'S CALENDAR, FROM OUTSIDE (core step 1036-8): `node scripts/stand/core-reads.mjs <root> <id> <its folder> <from> <to>`, the moments in ms, the machine's clock
// in `TZ`. The core never asks an element when it rings: it reads the file, wakes a sleeping one two minutes before and says «it did not ring» three minutes after. So here it reads by that very
// road (whose hour — `person-side.cjs`, when — `entry-moments.cjs`), and scripts/stand-two-places.mjs holds its words against what the person heard. One line of JSON:
//   entries  whose words these are;
//   rings    every ring of those minutes; `ran` — its log already has that hour of that day: a flight west brings it once more, and it does not ring twice;
//   wake     when a sleeping element would have to be up for the first of them;
//   silent   those the core would call «it did not ring» by the log as it stands now.
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const require = createRequire(import.meta.url)
const { readPlan, nextDue } = require('../../lib/web4-items/element-calendar.cjs')
const { dueBetween, LATE_MS } = require('../../lib/web4-items/all-clocks.cjs')
const { rang, slotAt } = require('../../lib/web4-items/entry-moments.cjs')

const [root, id, dir, from, to] = process.argv.slice(2), log = join(dir, 'data', 'cron-runs.jsonl')
const plan = readPlan(dir, { root, id }), runs = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []
const words = (s) => s.message ?? s.name ?? s.id, own = (s) => runs.filter((r) => r.schedule === s.id)
const due = dueBetween(plan, new Date(+from), new Date(+to))
console.log(JSON.stringify({
  entries: plan.schedules.map((s) => ({ id: s.id, words: words(s) })),
  rings: due.map(({ schedule: s, at }) => ({ id: s.id, words: words(s), at: +at, ran: own(s).some((r) => r.slot === slotAt(+at, plan.wall)) })),
  wake: +(nextDue(plan, new Date(+from), 400)?.at ?? 0) || null,
  silent: due.filter(({ schedule: s, at }) => +at + LATE_MS <= +to && !own(s).some((r) => rang(r, +at, plan.wall))).map(({ schedule: s, at }) => ({ id: s.id, words: words(s), at: +at })),
}))
