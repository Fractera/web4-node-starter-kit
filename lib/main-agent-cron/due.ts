// 558-3: СРОКИ РАСПИСАНИЯ ГЛАВНОГО АГЕНТА — копия `lib/cron/due.ts` элемента (шаг 465), меняется только папка и встроенное событие.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import moment from "@/lib/node/moment.cjs"
import side from "@/lib/node/person-side.cjs"
import entry from "@/lib/web4-items/entry-moments.cjs"

// РАСПИСАНИЕ ЭЛЕМЕНТА — ЧТЕНИЕ И «ПОРА ЛИ» (шаг 465).
// 🔒 1036-8: the hours are the architect's, never the machine's: an entry keeps the hour as it was said and its zone (`tz`), a distance keeps the moment (`at`); an hour with no zone was written before the zones, by the
// machine's wall, and goes on by it. One rule for the whole node (`lib/node/moment.cjs`), each entry with its wall named once (`entry-moments.cjs`).
//
// 🔒 465-4 (владелец 2026-10-12: «автоматизация рабочего процесса не должна приводить к сборке проекта … Только строительный
// процесс должен приводить к сборке»). Два файла разной природы:
// - `OWN-SERVICE-PROPS/CRON.json` (git) — что элемент УМЕЕТ: каталог событий (код) и `seed` — пример расписания для нового элемента.
//   Меняется только строительным процессом.
// - `data/cron.json` (вне git) — РАСПИСАНИЕ человека: `schedules`, `repeatsPaused`. Рабочий процесс: агент правит этот файл, и всё —
//   ни кода, ни коммита, ни сборки; сервер читает его раз в минуту.
// ✗ Оплачено: расписание лежало в git, а текст напоминания нельзя было вписать — агент на «напомни про день рождения» написал код,
// коммит и попросил пересобрать элемент.

export type CronRepeat = "once" | "daily" | "weekdays" | "weekly" | "monthly" | "yearly"
export type CronEvent = { id: string; name: string; description: string }
export type CronSchedule = {
  id: string; event: string; name?: string; message?: string
  /** 630: когда напоминание поставлено (третье время оригинального календаря шага 148-1: сказано · должно · сработало). */
  saidAt?: string
  time: string; repeat: CronRepeat; start: string; until?: string; enabled: boolean
  /** 1024: the days of a repeating entry that were closed or moved alone; the same rule as the template's `lib/cron/occurs.mjs`. */
  skip?: string[]
  /** 967-1: a notice put off from the Pult comes back under its element's name. */
  notice?: { from: string; who: string | null }
  /** 1036-8: the zone the hour was said in; `at` — the moment itself, when it was said as a distance; `of` — whose wall what repeats goes by. */
  tz?: string; at?: string; of?: string
}
export type CronPlan = { repeatsPaused: boolean; events: CronEvent[]; schedules: CronSchedule[] }

/** 558-3: встроенное событие главного агента — разбудить его текстом `message` записи как задачей. Новое поручение = запись, а не код. */
export const AGENT_TASK = "agent-task"
/** 630: встроенное событие — текст `message` записи уходит архитектору от бота главного агента; агент не будится, токенов ноль. */
export const TELEGRAM_MESSAGE = "telegram-message"

/** 558-3: папка главного агента узла — `data/main-agent` под корнем ядра (сервер ядра работает из корня, как `readNodeType(process.cwd())`). */
export const elementDir = () => join(process.cwd(), "data", "main-agent")
export const scheduleFile = () => join(elementDir(), "data", "cron.json")

const readJson = (file: string): Record<string, unknown> | null => {
  try { return JSON.parse(readFileSync(file, "utf8")) } catch { return null }
}

/**
 * Нет расписания человека — создать его один раз из `seed` (первый старт элемента = «регистрация»). Зовётся при старте сервера.
 * 465-5 (владелец 2026-10-12: «Новому пользователю … одной автоматической задачей через 24 часа после регистрации»): запись засева
 * с `afterHours` становится разовой на «сейчас + N часов» — это сам момент (1036-8).
 */
export function seedSchedule(now = new Date()): boolean {
  if (existsSync(scheduleFile())) return false
  const catalog = readJson(join(elementDir(), "OWN-SERVICE-PROPS", "CRON.json"))
  const seed = catalog?.seed as { repeatsPaused?: boolean; schedules?: (Partial<CronSchedule> & { afterHours?: number })[] } | undefined
  if (!seed) return false
  const schedules = (seed.schedules ?? []).map(({ afterHours, ...s }) => {
    if (typeof afterHours !== "number") return s
    return { ...s, repeat: "once", ...atMoment(now.getTime() + afterHours * 3_600_000) }
  })
  mkdirSync(join(elementDir(), "data"), { recursive: true })
  writeFileSync(scheduleFile(), JSON.stringify({ repeatsPaused: seed.repeatsPaused === true, schedules }, null, 2) + "\n")
  return true
}

export function readPlan(): CronPlan | null {
  const catalog = readJson(join(elementDir(), "OWN-SERVICE-PROPS", "CRON.json"))
  const own = readJson(scheduleFile())
  if (!catalog && !own) return null
  const clock = side.calendarOf(process.cwd(), "build", elementDir())
  const schedules = ((Array.isArray(own?.schedules) ? own.schedules : []) as CronSchedule[]).filter(entry.readable).map((s) => entry.pin(s, clock))
  const events = (Array.isArray(catalog?.events) ? catalog.events : []) as CronEvent[]
  return { repeatsPaused: own?.repeatsPaused === true, events, schedules }
}

/** The wall the main agent's calendar goes by: the architect's, the machine's while they have not said theirs. */
export const wall = () => side.calendarOf(process.cwd(), "build", elementDir()).wall
/** A moment as an entry keeps it. @param ms */
export const atMoment = (ms: number) => { const at = ms - (ms % moment.MINUTE), tz = wall(); return { at: new Date(at).toISOString(), ...moment.wallAt(at, tz), tz } }
/** How the log names a minute: the day and the hour of that wall. */
export const slotOf = (minute: Date) => entry.slotAt(minute.getTime(), wall())

/** Расписания, которым пора в эту минуту. */
export function dueAt(plan: CronPlan, minute: Date): CronSchedule[] {
  const today = wall(), day = moment.wallAt(minute.getTime(), today).start
  return plan.schedules.filter((s) => !entry.isOff(plan, s) && !entry.skipped(s, day) && moment.dueNow(s, minute, today))
}
