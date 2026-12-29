'use strict'
// WHAT IS THE PERSON'S, READ BY THE CORE (core step 1036-8; Roma, 2026-12-29, Telegram 5883: «ядро находится в Мадриде браузер пользователю находится во Владивостоке … в любой точке мира»).
// The node's machine stands in one place, the person of every element in another. Whoever in the core needs their hour asks here, by the element's id, and gets it with the road it came by, or null:
// nobody said it. The machine's clock is never put in its place in silence, and the architect's is taken only where the person IS the architect.
//   clockOf(root, id)            { tz, at, source, who, road } | null    road: 'own' — said for this element; 'same' — its person is the architect, who said it to the main bot
//   calendarOf(root, id, dir)    { wall, zone, bare }                    how the hours of its calendar are to be read (`lib/web4-items/entry-moments.cjs`)
//   sessionClock(root, id, dir)  { TZ, TZ_GIVEN } | {}                   what the session of its agent starts with
//   hourFor(root, dir, said)     { at, tz } | { at }                     an hour the architect named, as the element in that folder takes it
//   placeWord(tz, lang)          «Владивосток», «Испания»                the clock in a word, for a line the architect reads
// The language of its person is `person.json` of the same folder, read where it is spoken. One person, one clock — `clock-share.cjs`. No model here.
const fs = require('node:fs')
const path = require('node:path')
const zones = require('./person-zone.cjs')

const readJson = (file) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return null } }
/** The chats its bot has admitted: its people. @returns {string[]} */
const peopleOf = (root, id) => { const a = readJson(path.join(root, 'data', 'services', id, 'channel', 'telegram', 'access.json'))?.allowFrom; return Array.isArray(a) ? a.map(String) : [] }
const isOwnApp = (root, id) => { try { return require('../web4-items/element-app.cjs').isOwnApp(id, root) } catch { return true } }

/** Is its person the architect: everybody its bot knows is known to the main bot. Nobody has come yet: a part of the project is the architect's, an app of its own waits for somebody else. */
function isArchitects(root, id) {
  const people = peopleOf(root, id)
  if (!people.length) return !isOwnApp(root, id)
  const main = peopleOf(root, 'build')
  return people.every((p) => main.includes(p))
}

function clockOf(root, id = 'build') {
  const own = zones.own(root, id)
  if (own) return { ...own, road: 'own' }
  const main = id === 'build' ? null : zones.own(root, 'build')
  return main && isArchitects(root, id) ? { ...main, road: 'same' } : null
}

/** How the hours of its calendar are to be read. `wall` — the wall its clock goes by at this moment; `zone` — what repeats goes by it; `bare` — the wall of an hour with no zone beside it.
 *  The main agent's own: today's word of the architect, what was written before the zones — by the machine's. An element whose version keeps no zones: all of it is the machine's wall, as its server counts.
 *  A custom one that does turned every hour of before into its person's at the first minute (`zoned.mjs`); a native keeps those of before as they were written, by the machine's, and what repeats there goes by the zone
 *  it was made in while nobody told it another. @param {string} root @param {string | null} id @param {string} dir */
function calendarOf(root, id, dir) {
  const has = (file) => fs.existsSync(path.join(dir, 'lib', 'cron', file)), machine = zones.machine()
  const own = id ? zones.own(root, id)?.tz ?? null : null
  if (id === 'build') return { wall: own ?? machine, zone: own ?? machine, bare: machine }
  if (!id || !has('moment.cjs')) return { wall: machine, zone: machine, bare: machine }
  return has('zoned.mjs') ? { wall: own ?? machine, zone: own ?? machine, bare: own ?? machine } : { wall: own ?? machine, zone: own, bare: machine }
}

/** The clock the session of an element's agent starts with: its shell's `date` and Claude Code's own «today» are its person's day. Only where its version knows whose hour an entry holds, and only while the clock is
 *  known; `TZ_GIVEN` — the machine's, by which the entries of before were written. Its server is given nothing: it reads the file itself, every minute, and a zone kept by the manager of processes would outlive the person. */
function sessionClock(root, id, dir) {
  const own = id && id !== 'build' && fs.existsSync(path.join(dir, 'lib', 'cron', 'moment.cjs')) ? zones.own(root, id) : null
  return own ? { TZ: own.tz, TZ_GIVEN: zones.machine() } : {}
}

/** An hour the architect named, handed to an element (the deep memory's reminder): as it was said, with the zone it was said in, and it rings by their clock wherever the node's machine stands. A version that knows the machine's
 *  hour alone gets that one (902-3). Nobody told the zone — by the machine's too, and `known: false` says so. @param {string} root @param {string} dir @param {string} said «YYYY-MM-DD HH:MM» */
function hourFor(root, dir, said) {
  const clock = clockOf(root)
  if (!clock) return { known: false, hour: { at: said } }
  return { known: true, hour: fs.existsSync(path.join(dir, 'lib', 'cron', 'moment.cjs')) ? { at: said, tz: clock.tz } : { at: zones.convert(said, clock.tz) ?? said } }
}

/** @param {string} tz @param {string} [lang] */
function placeWord(tz, lang = 'ru') {
  try { return new Intl.DateTimeFormat(lang, { timeZone: tz, timeZoneName: 'shortGeneric' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName').value } catch { return tz }
}

module.exports = { clockOf, calendarOf, sessionClock, hourFor, placeWord, isArchitects, peopleOf }
