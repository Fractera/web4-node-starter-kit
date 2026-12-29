'use strict'
// WHEN AN ENTRY OF SOMEBODY'S CALENDAR RINGS, SEEN FROM OUTSIDE (core step 1036-8; Roma, 2026-12-29, Telegram 5894: «крон события либо могут жить либо де факты всегда живут на
// сервере»). The node's machine stands in one country, the person of each element in another, the architect who looks in a third. So whoever reads an entry names its wall first, once
// (`pin`), and from there on it is a moment, the same for everybody. Pure, no file and no model: the core's minute clock, its commands and the calendar's page in the browser count by
// this one file; the hours themselves are counted by `lib/node/moment.cjs`, the very file the elements have.
const moment = require('../node/moment.cjs')

const REPEATS = new Set(['once', 'daily', 'weekdays', 'weekly', 'monthly', 'yearly'])
/** Is this an entry anybody can read: a day, an hour and a repeat that exist. */
const readable = (s) => Boolean(s) && typeof s.id === 'string' && /^\d{2}:\d{2}$/.test(s.time) && REPEATS.has(s.repeat) && /^\d{4}-\d{2}-\d{2}$/.test(s.start)

/** The entry with its own wall named, so that nobody after this has to know whose calendar it stood in.
 *  `zone` — the wall its element lives by today, by which everything that repeats goes (null — nobody told it: an entry goes on by the zone it was made in);
 *  `bare` — the wall of an hour that was written with no zone beside it. @template {Record<string, any>} E @param {E} s @param {{ zone: string | null, bare: string }} clock @returns {E} */
function pin(s, { zone, bare }) {
  if (s.at || (s.of && s.tz)) return s
  if (s.repeat === 'once') return s.tz ? s : { ...s, tz: bare }
  return { ...s, tz: s.tz ? zone ?? s.tz : bare, of: 'wall' }
}

const isOff = (plan, s) => s.enabled === false || (plan.repeatsPaused === true && s.repeat !== 'once')
/** 1024: the days of a repeating entry the person closed or moved alone, «only for today». */
const skipped = (s, day) => Array.isArray(s.skip) && s.skip.includes(day)

/** The moments of a pinned entry from `from` on, one after another. @param {Record<string, any>} s @param {string} wall — the wall its element lives by: the skipped days are days of it @param {number} from ms */
function* momentsOf(s, wall, from) {
  for (let at = moment.nextOf(s, wall, from); at !== null; at = moment.nextOf(s, wall, at + moment.MINUTE)) if (!skipped(s, moment.wallAt(at, wall).start)) yield at
}
/** The moment it rings on that day of the wall of whoever looks, or null. */
function onDay(s, day, wall) {
  const at = moment.onDay(s, day, wall)
  return at === null || skipped(s, s.repeat === 'once' ? day : moment.wallAt(at, s.tz).start) ? null : at
}
/** «2026-12-30T14:00» — how a log names a minute. */
const slotAt = (at, wall) => { const w = moment.wallAt(at, wall); return `${w.start}T${w.time}` }

/** A restart may cost an entry an hour (`late.mjs` of the elements), and a minute more to say it. */
const LATE_AT_MOST = 61 * moment.MINUTE
/** Is this line of a log the ringing of that moment. By the moment: the day and the hour in a line are of the wall it was written on, and they may live by another clock since. */
const rang = (run, at, wall) => { const t = Date.parse(run.at); return run.slot === slotAt(at, wall) || (t >= at - moment.MINUTE && t < at + LATE_AT_MOST) }

module.exports = { REPEATS, readable, pin, isOff, skipped, momentsOf, onDay, slotAt, rang }
