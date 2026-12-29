'use strict'
// THE PERSON'S TIME ZONE (node step 902-1). Roma, 2026-12-03, Telegram 3120: «у одного сервера могут быть элементы в разных странах и мы во
// многих местах говорим вещи связанные с временем … основная инструкция должна требовать сделать соответствующую запись без этого элемент
// должен содержать тревожную карточку … И инструкции даем метод для чтения даты?».
// 🔒 The zone is the PERSON's, beside their language: `data/services/<bot>/channel/telegram/zone.json` — `{ tz, at, source }`, an IANA name
// (Europe/Madrid: summer time counts itself). A file of its own, never inside `person.json`: the kit rewrites that file whole when the
// language changes. APP-CONFIG `timezone` is the SITE's zone, not this.
// 🔒 1036-8: an element with no zone of its own gets the architect's only where its person IS the architect (`person-side.cjs`); of anybody else nothing is known, and that is the answer (`null`).
// One method for every reader (`get`), one writer (`set`, which also writes the line for the agent into the person's part). No model.
const fs = require('node:fs')
const path = require('node:path')

const SERVICE = /^[a-z0-9][a-z0-9-]{0,39}$/
const file = (root, service) => path.join(root, 'data', 'services', service, 'channel', 'telegram', 'zone.json')
const PERSON_PART = (root) => path.join(root, 'data', 'main-agent', 'CLAUDE.user.md')
const MARK = '<!-- 902: the person\'s time zone, written by `npm run zone` -->'

/** An IANA zone this machine knows, by the name it was given (`Intl` would answer India with «Asia/Calcutta»), or null. */
function valid(tz) {
  const name = typeof tz === 'string' ? tz.trim() : ''
  if (!/^[A-Za-z_]+(\/[A-Za-z0-9_+-]+){0,2}$/.test(name)) return null
  try { const known = new Intl.DateTimeFormat('en-US', { timeZone: name }).resolvedOptions().timeZone; return known.toLowerCase() === name.toLowerCase() ? known : name } catch { return null }
}

/** What is kept for this very bot: `{ tz, at, source, who, … }`, or null. */
function own(root, service) {
  try { const z = JSON.parse(fs.readFileSync(file(root, service), 'utf8')), tz = valid(z.tz); return tz ? { ...z, tz, at: z.at ?? null, source: z.source ?? null } : null } catch { return null }
}

/** The person's zone for this bot: its own, else the architect's where the person is the architect; null — nobody said it. `{ tz, at, source, own }` */
function get(root, service = 'build') {
  const c = require('./person-side.cjs').clockOf(root, SERVICE.test(String(service)) ? String(service) : 'build')
  return c ? { tz: c.tz, at: c.at, source: c.source, own: c.road === 'own' } : null
}

/** The machine's own zone (the node's processes read wall times in it). */
const machine = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

// offset of a zone at an instant, in minutes east of UTC
function offsetAt(tz, ms) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
    .formatToParts(new Date(ms)).map((x) => [x.type, x.value]))
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000) / 60000
}

/** «YYYY-MM-DD HH:MM» on the wall of `tz` → the instant (ms); null for a bad shape. */
function instant(wall, tz) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/.exec(String(wall ?? '').trim())
  if (!m) return null
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])
  let t = guess - offsetAt(tz, guess) * 60000
  t = guess - offsetAt(tz, t) * 60000 // the second pass lands right across a summer-time change
  return t
}

/** A wall time on `tz` as the wall time of `toTz` («YYYY-MM-DD HH:MM»). The person's 09:00 in Madrid → the server's 08:00 UTC. */
function convert(wall, tz, toTz = machine()) {
  const t = instant(wall, tz)
  if (t == null) return null
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: toTz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(new Date(t)).map((x) => [x.type, x.value]))
  return `${p.year}-${p.month}-${p.day} ${String(+p.hour % 24).padStart(2, '0')}:${p.minute}`
}

/** Now on the person's wall: «YYYY-MM-DD HH:MM» and the zone, or null without a zone. */
function now(root, service = 'build', at = Date.now()) {
  const z = get(root, service)
  if (!z) return null
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: z.tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(new Date(at)).map((x) => [x.type, x.value]))
  return { wall: `${p.year}-${p.month}-${p.day} ${String(+p.hour % 24).padStart(2, '0')}:${p.minute}`, tz: z.tz }
}

/** Write the person's zone, whole or not at all; for the architect also the one line in their part of the instruction. `{ ok, tz }` or `{ ok: false, reason }`.
 *  `from`, `who`, `at` — a clock taken from another element of the same person (`clock-share.cjs`): the moment is that of their word, not of the copy. */
function set(root, service, tz, source = 'person', { who = null, from = null, at = new Date().toISOString() } = {}) {
  const s = SERVICE.test(String(service)) ? String(service) : null
  if (!s) return { ok: false, reason: 'bad-service' }
  const v = valid(tz)
  if (!v) return { ok: false, reason: 'bad-zone' }
  const part = `${file(root, s)}.${process.pid}.part`
  fs.mkdirSync(path.dirname(part), { recursive: true })
  fs.writeFileSync(part, `${JSON.stringify({ tz: v, at, source, ...(who ? { who } : {}), ...(from ? { from } : {}) }, null, 2)}\n`)
  fs.renameSync(part, file(root, s))
  if (s === 'build') {
    const line = `${MARK}\n- The person's time zone: ${v} (since ${at.slice(0, 10)}). Every time you say or take is on this wall; scripts read it with \`lib/node/person-zone.cjs\`.`
    try {
      const was = fs.existsSync(PERSON_PART(root)) ? fs.readFileSync(PERSON_PART(root), 'utf8') : ''
      const re = new RegExp(`${MARK.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n[^\\n]*`)
      fs.mkdirSync(path.dirname(PERSON_PART(root)), { recursive: true })
      fs.writeFileSync(PERSON_PART(root), re.test(was) ? was.replace(re, line) : `${was.replace(/\s*$/, '')}\n\n${line}\n`)
    } catch { /* the zone file is the truth; the line is for the agent */ }
  }
  return { ok: true, tz: v }
}

module.exports = { get, own, set, valid, now, convert, instant, machine, file }
