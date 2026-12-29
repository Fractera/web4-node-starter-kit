// КАЛЕНДАРЬ ЭЛЕМЕНТА ГЛАЗАМИ ЯДРА (узел, шаг 663). Часы элемента идут внутри его же сервера (`lib/cron/` шаблона, раз в минуту по
// `<папка элемента>/data/cron.json`) — уснувший элемент свой календарь не исполнит. Ядро читает тот же файл: `npm run load` называет
// ближайшую запись (цена сна, 663-2), минутные часы ядра будят элемент за 2 минуты до неё (663-4; владелец 2026-11-06: «пробудить нужный
// элемент чтобы в нём отработало Krohn события и сделать это например за 2 минуты»).
// 🔒 1036-8 (Roma, 2026-12-29, Telegram 5894: «если пользователь ставит во Владивостоке напоминания завтра в 14:00 речь идёт именно о Владивостоке»): час записи — часы человека ЭТОГО элемента, не компьютера узла и не
// архитектора. Чьи они — `person-side.cjs` (`calendarOf`), когда звонит — одно правило на весь узел (`entry-moments.cjs` поверх `lib/node/moment.cjs`, того же файла, что у элементов): разойтись нечему.
const fs = require('node:fs')
const path = require('node:path')
const moment = require('../node/moment.cjs')
const { calendarOf } = require('../node/person-side.cjs')
const entry = require('./entry-moments.cjs')

/** Расписание элемента из `<dir>/data/cron.json`: у каждой записи названы её часы, `wall` — часы, по которым элемент живёт сейчас; null — нет файла, нет календаря.
 *  @param {string} dir @param {{ root?: string, id?: string | null }} [whose] */
function readPlan(dir, { root = process.cwd(), id = null } = {}) {
  let own
  try { own = JSON.parse(fs.readFileSync(path.join(dir, 'data', 'cron.json'), 'utf8')) } catch { return null }
  const clock = calendarOf(root, id, dir)
  return { repeatsPaused: own?.repeatsPaused === true, wall: clock.wall, schedules: (Array.isArray(own?.schedules) ? own.schedules : []).filter(entry.readable).map((s) => entry.pin(s, clock)) }
}

/** 1009: the minute to set off for it that day, when its element has counted one: the reminder comes then, so the element must be up by then. */
function leaveOf(s, at, wall) {
  const w = moment.wallAt(at, wall), l = s.leave
  return l?.day === w.start && l.for === w.time && /^\d{2}:\d{2}$/.test(l.time ?? '') && l.time < w.time ? moment.momentAt(w.start, l.time, wall) : null
}

/** Ближайший момент, когда элементу надо быть на ногах, не раньше этой минуты в пределах `days` суток: { at: Date, schedule } или null. */
function nextDue(plan, from = new Date(), days = 8) {
  if (!plan) return null
  const since = +from - (+from % moment.MINUTE), until = since + days * 86_400_000
  let best = null
  for (const s of plan.schedules) {
    if (entry.isOff(plan, s)) continue
    const [rings] = entry.momentsOf(s, plan.wall, since)
    if (rings === undefined) continue
    const leave = leaveOf(s, rings, plan.wall), at = leave !== null && leave >= since ? leave : rings
    if (at <= until && (!best || at < +best.at)) best = { at: new Date(at), schedule: s }
  }
  return best
}

module.exports = { readPlan, nextDue }
