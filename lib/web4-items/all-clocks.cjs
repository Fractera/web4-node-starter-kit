// ВСЕ ЧАСЫ УЗЛА ГЛАЗАМИ ЯДРА (узел, шаг 697). Владелец 2026-11-08: «Б, только сообщать»; «проверить что все возможные задачи из
// элементов переносится на главный холст Cron событий». Записи живут в элементе (`<папка>/data/cron.json`, его сервер их исполняет и
// пишет журнал `data/cron-runs.jsonl`) — элемент живёт и без ядра (CLAUDE.md §3); ядро их только ЧИТАЕТ: один холст, сводка, и слово
// человеку, когда запись не сработала. Никого не будит и модель не зовёт: часы будят только своего агента (§6).
// Один модуль на трёх читателей: холст главного агента (`main-agent-automation.tsx`), `npm run clocks` и сторож минутного тика ядра
// (`lib/main-agent-cron/runner.ts`, тот же тик — нового таймера нет).
const fs = require('node:fs')
const path = require('node:path')
const power = require('./element-power.cjs')
const paths = require('./paths.cjs')
const calendar = require('./element-calendar.cjs')
const entry = require('./entry-moments.cjs')
const moment = require('../node/moment.cjs')
const side = require('../node/person-side.cjs')
const zones = require('../node/person-zone.cjs')
const names = require('./name-file.cjs')
const { lids } = require('../deploy/quiet-build.cjs')

const LATE_MS = entry.SILENT // запись считается несработавшей через 3 минуты после своего времени (минутный тик элемента + запас)
const LOOK_BACK_MS = 60 * 60_000 // смотрим час назад: ядро, поднявшееся после сборки, видит недавние пропуски
// 1002: the events whose words the PERSON waits for — the clock's two built-in reminders and the template's own; a missed one is said to them
// whole, at once. Every other event is the element's own work: its miss goes to the Pult's list (Roma 3855), never a message of its own.
const TO_PERSON = new Set(['node-notice', 'telegram-message', 'daily-project-reminder'])
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return null } }

/** Журнал срабатываний элемента: запись → её строки. */
function runsOf(dir) {
  const runs = new Map()
  try {
    for (const l of fs.readFileSync(path.join(dir, 'data', 'cron-runs.jsonl'), 'utf8').split(/\r?\n/).slice(-2000)) {
      try { const r = JSON.parse(l); if (r && r.schedule && r.slot) runs.set(r.schedule, [...(runs.get(r.schedule) ?? []), r]) } catch { /* строка не JSON */ }
    }
  } catch { /* журнала ещё нет */ }
  return runs
}

/** 1036-8: the wall of whoever reads the core's words about the clocks: the architect. */
const architectsWall = (root) => zones.own(root, 'build')?.tz ?? zones.machine()
/** The hour of a moment as the architect reads it: «10:00», and of an element whose person lives by another clock both of them: «04:00 (Владивосток: 14:00)». */
function hourSaid(root, at, wall, lang = 'ru') {
  const here = architectsWall(root), hour = (zone) => moment.wallAt(+at, zone).time
  return hour(here) === hour(wall) ? hour(here) : `${hour(here)} (${side.placeWord(wall, lang)}: ${hour(wall)})`
}

/** Каждый элемент с настоящим расписанием (не заготовкой шаблона): его записи, состояние и журнал. */
function elementClocks(root = process.cwd()) {
  let services = []
  try { services = power.readRegistry(root).services || [] } catch { return [] }
  const out = []
  for (const s of services) {
    if (!s || s.id === 'build') continue
    const dir = paths.entryDir(s)
    if (!dir || !fs.existsSync(dir)) continue
    const plan = calendar.readPlan(dir, { root, id: s.id })
    if (!plan || !plan.schedules.length) continue
    const off = power.offOf(s)
    const passport = readJson(path.join(dir, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json')) || {}
    const catalog = readJson(path.join(dir, 'OWN-SERVICE-PROPS', 'CRON.json')) || {}
    out.push({
      id: s.id,
      name: names.displayName(s.id, { root, passportName: passport.name || null }),
      dir,
      plan,
      events: Array.isArray(catalog.events) ? catalog.events : [],
      automationOff: passport.automation && passport.automation.cron === false,
      sleep: off ? (power.asleep(s) ? 'by-rule' : 'off') : null,
      offReason: off ? power.reasonIn(off, 'en') : '',
    })
  }
  return out
}

/** Моменты записи в окне [from, to]: { schedule, at }. Час каждой — по часам человека её элемента (1036-8, `entry-moments.cjs`). */
function dueBetween(plan, from, to) {
  const res = []
  for (const s of plan.schedules) {
    if (entry.isOff(plan, s)) continue
    for (const at of entry.momentsOf(s, plan.wall, +from)) {
      if (at > +to) break
      if (at >= +from) res.push({ schedule: s, at: new Date(at) })
    }
  }
  return res.sort((a, b) => a.at - b.at)
}

/** 1003: a build of the core stood over this minute — it stops every element (the lid closes at `from`, opens at `to`; a minute on each side). */
const coveredByBuild = (root, at) => lids(root).some((l) => +at >= Date.parse(l.from) - 60_000 && +at <= Date.parse(l.to) + 60_000)

/** Почему запись элемента могла не сработать — словами для человека. */
function reasonOf(c, lang = 'ru', covered = false) {
  const ru = lang === 'ru'
  if (c.sleep === 'off') return ru ? `элемент выключен тобой${c.offReason ? ` («${c.offReason}»)` : ''}` : `the element is turned off by you${c.offReason ? ` («${c.offReason}»)` : ''}`
  if (c.sleep === 'by-rule') return ru ? 'элемент спал и не проснулся к записи' : 'the element was asleep and did not wake for the entry'
  if (covered) return ru ? 'в эту минуту собиралось ядро, и элемент стоял' : 'the core was being built at that minute, and the element stood still'
  return ru ? 'элемент не ответил: его процесс не работал (упал, или компьютер был выключен)' : 'the element did not answer: its process was not running (it fell, or the computer was off)'
}

/** Пропуски: записи, время которых прошло 3–60 минут назад, а строки в журнале элемента нет. Элемент с выключенной автоматизацией — его выбор. */
function missed(root = process.cwd(), now = new Date()) {
  const res = []
  for (const c of elementClocks(root)) {
    if (c.automationOff) continue
    const runs = runsOf(c.dir)
    for (const d of dueBetween(c.plan, new Date(now - LOOK_BACK_MS), new Date(now - LATE_MS))) {
      if (!(runs.get(d.schedule.id) ?? []).some((r) => entry.rang(r, +d.at, c.plan.wall))) res.push({ clock: c, ...d })
    }
  }
  return res
}

const stateFile = (root) => path.join(root, 'data', 'node', 'clock-watch.json')

/**
 * Один тик сторожа (минутные часы ядра). `send({ from, who, text, loud })` — дверь уведомлений ядра (1002: `loud` — пропало напоминание человеку). Каждый пропуск — одно слово человеку,
 * один раз (ключ — запись и её момент — в `data/node/clock-watch.json`, вне git, сутки). Возвращает сказанное.
 * 1003: `upSince` — when this core started. An entry of an earlier minute is judged only three minutes after that: the element's clock has just
 * started too, and it goes through the minutes its stop covered by itself (the template's `lib/cron/late.mjs`).
 * @param {string} [root] @param {Date} [now] @param {(n: { from: string, who: string, text: string, loud: boolean }) => unknown} [send] @param {string} [lang] @param {{ upSince?: Date | null }} [opts]
 */
async function watchTick(root = process.cwd(), now = new Date(), send, lang = 'ru', { upSince = null } = {}) {
  let state = readJson(stateFile(root)) || { told: [] }
  const told = new Set((state.told || []).map((t) => t.key))
  const said = []
  for (const m of missed(root, now)) {
    const key = `${m.clock.id}@${m.schedule.id}@${m.at.toISOString()}`
    if (told.has(key)) continue
    if (upSince && m.at < upSince && now - upSince < LATE_MS) continue
    const covered = coveredByBuild(root, m.at)
    const what = m.schedule.name || m.schedule.message || m.schedule.event, hour = hourSaid(root, m.at, m.clock.plan.wall, lang)
    const text = lang === 'ru'
      ? `Запись «${what}» в ${hour} не сработала: ${reasonOf(m.clock, 'ru', covered)}. Ядро только сообщает и никого не будит.`
      : `The entry «${what}» at ${hour} did not run: ${reasonOf(m.clock, 'en', covered)}. The core only tells and wakes nobody.`
    // Нет бота главного агента — сказать некуда: отмечаем сказанным, чтобы не стучать каждую минуту; пропуск виден на холсте и в
    // `npm run clocks`. Дверь ответила иначе — скажем в следующую минуту.
    let r = null
    // 1002: a reminder the person was waiting for comes whole; an agent's own work that did not run goes to the Pult's list
    try { r = await send({ from: m.clock.id, who: m.clock.name, text, loud: TO_PERSON.has(m.schedule.event) }) } catch { /* дверь молчит */ }
    if (!(r && (r.ok || /not connected|no-main-bot/.test(String(r.detail ?? ''))))) continue
    told.add(key)
    state.told = [...(state.told || []), { key, at: now.toISOString() }]
    said.push(key)
  }
  if (said.length) {
    state.told = state.told.filter((t) => now - Date.parse(t.at) < 24 * 3600_000)
    try { fs.mkdirSync(path.dirname(stateFile(root)), { recursive: true }); fs.writeFileSync(stateFile(root), JSON.stringify(state, null, 2) + '\n') } catch { /* состояние — не условие */ }
  }
  return said
}

/** Для холста главного агента: записи элементов — тем же видом, что его собственные, с именем элемента, его журналом и часами, по которым он живёт (`wall`). */
function canvasPart(root = process.cwd()) {
  const events = []
  const schedules = []
  const runs = []
  for (const c of elementClocks(root)) {
    const tag = (x) => `${c.id}/${x}`
    for (const e of c.events) events.push({ ...e, id: tag(e.id), name: `${c.name} · ${e.name ?? e.id}` })
    const paused = c.automationOff || c.sleep === 'off'
    for (const s of c.plan.schedules) {
      const event = tag(s.event)
      if (!events.some((e) => e.id === event)) events.push({ id: event, name: `${c.name} · ${s.event}`, description: '' })
      schedules.push({ ...s, id: tag(s.id), event, name: `${c.name} · ${s.name ?? s.message ?? s.event}`, enabled: !paused && !entry.isOff(c.plan, s), wall: c.plan.wall })
    }
    try {
      for (const l of fs.readFileSync(path.join(c.dir, 'data', 'cron-runs.jsonl'), 'utf8').split(/\r?\n/).filter(Boolean).slice(-500)) {
        try { const r = JSON.parse(l); runs.push({ ...r, schedule: tag(r.schedule) }) } catch { /* — */ }
      }
    } catch { /* журнала нет */ }
  }
  return { events, schedules, runs }
}

module.exports = { elementClocks, architectsWall, hourSaid, dueBetween, missed, coveredByBuild, watchTick, canvasPart, reasonOf, TO_PERSON, LATE_MS, LOOK_BACK_MS }
