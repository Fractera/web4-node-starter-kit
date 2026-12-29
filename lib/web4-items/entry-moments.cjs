'use strict'
// WHEN AN ENTRY OF SOMEBODY'S CALENDAR RINGS, SEEN FROM OUTSIDE (core step 1036-8; Roma, 2026-12-29, Telegram 5894: «крон события либо могут жить либо де факты всегда живут на
// сервере»). The node's machine stands in one country, the person of each element in another, the architect who looks in a third. So whoever reads an entry names its wall first, once
// (`pin`), and from there on it is a moment, the same for everybody. Pure, no file and no model: the core's minute clock, its commands and the calendar's page in the browser count by
// this one file; the hours themselves are counted by `lib/node/moment.cjs`, the very file the elements have.
const moment = require('../node/moment.cjs')

const REPEATS = new Set(['once', 'daily', 'weekdays', 'weekly', 'monthly', 'yearly'])
/** Is this an entry anybody can read: a day, an hour and a repeat that exist. */
const readable = (s) => Boolean(s) && typeof s.id === 'string' && /^\d{2}:\d{2}$/.test(s.time) && REPEATS.has(s.repeat) && /^\d{4}-\d{2}-\d{2}$/.test(s.start)

const isOff = (plan, s) => s.enabled === false || (plan.repeatsPaused === true && s.repeat !== 'once')
/** 1024: the days of a repeating entry the person closed or moved alone, «only for today». */
const skipped = (s, day) => Array.isArray(s.skip) && s.skip.includes(day)

/** The moments of a pinned entry from `from` on, one after another. @param {Record<string, any>} s @param {string} wall — the wall its element lives by: the skipped days are days of it @param {number} from ms */
function* momentsOf(s, wall, from) {
  for (let at = moment.nextOf(s, wall, from); at !== null; at = moment.nextOf(s, wall, at + moment.MINUTE)) if (!skipped(s, moment.wallAt(at, wall).start)) yield at
}
/** «2026-12-30T14:00» — how a log names a minute. */
const slotAt = (at, wall) => { const w = moment.wallAt(at, wall); return `${w.start}T${w.time}` }

/** A restart may cost an entry an hour (`late.mjs` of the elements), and a minute more to say it. */
const LATE_AT_MOST = 61 * moment.MINUTE
/** Is this line of a log the ringing of that moment. By the moment: the day and the hour in a line are of the wall it was written on, and they may live by another clock since. */
const rang = (run, at, wall) => { const t = Date.parse(run.at); return run.slot === slotAt(at, wall) || (t >= at - moment.MINUTE && t < at + LATE_AT_MOST) }
/** «It did not ring» is said three minutes after its time and not before: the minute clock of its element, and a margin. */
const SILENT = 3 * moment.MINUTE

// ── a calendar's page: `plan.wall` — the wall it is drawn on, whoever looks and from wherever; `s.wall` — the wall the entry's element lives by, where it is another one ──
/** What rings in a month («2026-12») of that wall, day by day; a day of 25 hours may hold one entry twice.
 *  @param {{ wall: string, schedules: any[] }} plan @param {string} month @returns {Map<string, { s: any, at: number, time: string }[]>} */
function monthOf(plan, month) {
  const next = moment.dayOn(`${month}-28`, 4).slice(0, 7), from = moment.momentAt(`${month}-01`, '00:00', plan.wall), to = moment.momentAt(`${next}-01`, '00:00', plan.wall)
  const days = new Map()
  for (const s of plan.schedules) {
    const made = Date.parse(s.saidAt) // 697-6: of the minutes before it was made an entry says nothing
    for (const at of momentsOf(s, s.wall ?? plan.wall, from)) {
      if (at >= to) break
      if (at < made) continue
      const { start, time } = moment.wallAt(at, plan.wall)
      days.set(start, [...(days.get(start) ?? []), { s, at, time }])
    }
  }
  for (const list of days.values()) list.sort((a, b) => a.at - b.at)
  return days
}
/** The hour of that moment on the entry's own clock, or null: the page's wall shows the same. @param {any} s @param {number} at @param {string} wall @returns {{ start: string, time: string, tz: string } | null} */
function ownHour(s, at, wall) {
  if (!s.tz || s.tz === wall) return null
  const own = moment.wallAt(at, s.tz), here = moment.wallAt(at, wall)
  return own.time === here.time && own.start === here.start ? null : { ...own, tz: s.tz }
}
/** The line of the log about that moment. @param {{ wall: string, runs: any[] }} plan @param {{ s: any, at: number }} ring @returns {any} */
const runOf = (plan, { s, at }) => plan.runs.filter((r) => r.schedule === s.id && rang(r, at, s.wall ?? plan.wall)).at(-1)
/** What is said of it, at the moment the files were read (`readAt`). @param {{ wall: string, readAt: number, runs: any[] }} plan @param {{ s: any, at: number }} ring @returns {'done' | 'failed' | 'paused' | 'missed' | 'planned'} */
function stateOf(plan, ring) {
  const run = runOf(plan, ring)
  if (run) return run.ok ? 'done' : 'failed'
  return !ring.s.enabled ? 'paused' : ring.at + SILENT < plan.readAt ? 'missed' : 'planned'
}

module.exports = { REPEATS, SILENT, readable, pin: moment.pin, isOff, skipped, momentsOf, slotAt, rang, monthOf, ownHour, runOf, stateOf }
