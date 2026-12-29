// НАПОМИНАНИЯ ЧЕЛОВЕКА — ОДНО МЕСТО (узел, шаг 630). Запись в расписании главного агента (`data/main-agent/data/cron.json`, вне git) с
// событием `telegram-message`: в свою минуту часы ядра присылают текст архитектору от бота главного агента (`runner.ts`), а сама
// запись видна в его календаре «Главный агент → Автоматизированное управление → Крон события».
// Владелец 2026-11-03: «я не хочу чтобы напоминания где-то вслепую оставались которые нельзя было увидеть без интерфейса»; «Все ваши
// напоминания видны в одном месте. Элемент (и память) передаёт просьбу ядру и отвечает квитанцией со ссылкой. Календари элементов — для
// их собственных автоматизаций». Здесь логика `npm run reminder` (главный агент). 845-A2: двери `/api/node/reminder` не было никогда — элементы
// передают напоминание дверью уведомлений ядра (`/api/node/notice`) или календарём глубокой памяти.
// Три времени оригинального календаря (Telegram Desk, шаг 148-1): когда сказано (`saidAt`), когда должно (`start` + `time`), когда
// сработало (журнал часов `cron-runs.jsonl`). Дату из «через неделю» считает агент; квитанция называет её словами — там человек ловит
// ошибку модели (примерно раз в двадцать, по прежнему календарю).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import moment from '../node/moment.cjs'
import zones from '../node/person-zone.cjs'

export const REPEATS = ['once', 'daily', 'weekdays', 'weekly', 'monthly', 'yearly']
const file = (root) => join(root, 'data', 'main-agent', 'data', 'cron.json')
const read = (root) => { try { return JSON.parse(readFileSync(file(root), 'utf8')) } catch { return { repeatsPaused: false, schedules: [] } } }
const save = (root, plan) => { mkdirSync(dirname(file(root)), { recursive: true }); writeFileSync(file(root), JSON.stringify(plan, null, 2) + '\n') }

/** Адрес календаря главного агента на этом компьютере — порт спрашивается у узла (`logs/runtime.json`). */
export function calendarLink(root, lang = 'ru') {
  let port = 24680
  try { port = JSON.parse(readFileSync(join(root, 'logs', 'runtime.json'), 'utf8')).port ?? port } catch { /* порт ядра по умолчанию */ }
  return `http://localhost:${port}/${lang}/build/automation/cron` // без слова architect: `/ru/architect/…` уводит сюда же (2026-11-03)
}

/** The wall an hour of the architect goes by: theirs, the machine's only while they have not said it. @param {string} root @returns {string} */
export const wallOf = (root) => zones.own(root, 'build')?.tz ?? zones.machine()

/** { at: «YYYY-MM-DD HH:MM», as they said it, on their own wall, or ms: a moment, text, repeat?, from? } → { ok, id, start, time, tz, repeat, words, link } | { ok:false, why }. 1036-8: the entry keeps the hour as it was
 *  said and its zone, a distance keeps the moment itself; nothing is turned into the machine's hour. */
/** 967-1 (Roma, Telegram 1064: «Кнопка отложить»): `notice` — { from, who } of a notice put off from the Pult; at its minute the reminder comes
 *  back under that element's name (`runner.ts`), not the main agent's. */
export function addReminder(root, { at = null, ms = null, text, repeat = 'once', from = null, lang = 'ru', notice = null }) {
  const tz = wallOf(root), minute = Number.isFinite(ms) ? ms - (ms % moment.MINUTE) : null, wall = minute === null ? null : moment.wallAt(minute, tz)
  const m = wall ? [null, wall.start, wall.time] : String(at ?? '').match(/^(\d{4}-\d{2}-\d{2})[ T]((?:[01]\d|2[0-3]):[0-5]\d)$/)
  if (!m || !moment.isDay(m[1])) return { ok: false, why: 'the time is «YYYY-MM-DD HH:MM», as they said it, on their own clock' }
  const body = String(text ?? '').trim()
  if (!body) return { ok: false, why: 'no text of the reminder' }
  if (!REPEATS.includes(repeat)) return { ok: false, why: `repeat is one of: ${REPEATS.join(', ')}` }
  if (minute !== null && repeat !== 'once') return { ok: false, why: 'a moment is for one time: what repeats has its hour' }
  const when = new Date(minute ?? moment.momentAt(m[1], m[2], tz))
  if (repeat === 'once' && when.getTime() <= Date.now()) return { ok: false, why: `${m[1]} ${m[2]} has already passed on their clock (${tz})` }
  const plan = read(root)
  const id = `reminder-${Date.now().toString(36)}`
  const entry = { id, event: 'telegram-message', name: body.slice(0, 60), message: body, saidAt: new Date().toISOString(), time: m[2], repeat, start: m[1], tz, ...(minute === null ? {} : { at: when.toISOString() }), enabled: true }
  if (from) entry.from = String(from).slice(0, 64)
  if (notice && typeof notice.from === 'string' && /^[a-z0-9][a-z0-9-]{0,63}$/.test(notice.from)) {
    entry.notice = { from: notice.from, who: typeof notice.who === 'string' ? notice.who.slice(0, 80) : null }
  }
  plan.schedules = [...(Array.isArray(plan.schedules) ? plan.schedules : []), entry]
  save(root, plan)
  const words = when.toLocaleString(lang === 'en' ? 'en-GB' : 'ru-RU', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
  return { ok: true, id, start: m[1], time: m[2], tz, repeat, words, text: body, link: calendarLink(root, lang) }
}

export const listReminders = (root) => (read(root).schedules ?? []).filter((s) => s.event === 'telegram-message')

export function cancelReminder(root, id) {
  const plan = read(root)
  if (!listReminders(root).some((s) => s.id === id)) return { ok: false, why: `no reminder ${id ?? ''}` }
  plan.schedules = plan.schedules.filter((s) => s.id !== id)
  save(root, plan)
  return { ok: true, id }
}
