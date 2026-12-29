import { appendFileSync, mkdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { AGENT_TASK, TELEGRAM_MESSAGE, dueAt, elementDir, readPlan, slotOf, type CronSchedule } from "./due"
import { noticeLang, sendNotice } from "./notice"
import { noticeWords } from "./notice.i18n"
import calendarWake from "@/lib/web4-items/calendar-wake.cjs"
import allClocks from "@/lib/web4-items/all-clocks.cjs"
import talkLang from "@/lib/main-agent/talk-lang.cjs"
import noticeDigest from "@/lib/node/notice-digest.cjs"
import clockShare from "@/lib/node/clock-share.cjs"

// ЧАСЫ «АВТОМАТИЗИРОВАННОГО УПРАВЛЕНИЯ» ГЛАВНОГО АГЕНТА (узел, шаг 558-3). Слово владельца 2026-10-21: «в Аргенти это будет
// автоматизированное управление агентами или приложениями позволяет запускать агентов по определённому расписанию»; план 558 —
// «Подтвердить, строить (Рекомендую)», где цена названа: часы в сервере ядра раз в минуту, каждое срабатывание — сессия по подписке.
// У главного агента своего сервера нет, поэтому часы — здесь, тот же порядок, что у элемента (`lib/cron/runner.ts`, шаг 465):
// без повторов при ошибке, пропуск при выключенном компьютере не догоняется, два запуска в одну минуту невозможны (журнал).
// Каталог событий — `data/main-agent/OWN-SERVICE-PROPS/CRON.json` (из `lib/main-agent/`), расписание — `data/main-agent/data/cron.json`
// (вне git), журнал — `data/main-agent/data/cron-runs.jsonl`; календарь ядра рисует их в «Автоматизированное управление → Крон события».
// Встроенное `agent-task`: главный агент просыпается с текстом записи как задачей — тем же входом, что надзор (548-11, `confirmed`).

type Result = { ok: boolean; detail?: string }
type Wake = (service: string, opts: { text?: string; from?: string; confirmed?: boolean; settle?: boolean }) => Promise<{ ok: boolean; reason?: string; already?: boolean; held?: boolean }>

const EVENTS: Record<string, (s: CronSchedule) => Promise<Result>> = {
  [AGENT_TASK]: async (s) => {
    const text = s.message?.trim()
    if (!text) return { ok: false, detail: "no message text" }
    // Вход пробуждения кладёт общее подключение комплектов (`lib/agent-kit/mount.cjs`) при старте сервера — тот же процесс.
    const wake = (globalThis as { __web4AgentWake?: Wake }).__web4AgentWake
    if (typeof wake !== "function") return { ok: false, detail: "agent kits are not mounted" }
    // 2026-12-27: «ok, pasted» stood here of a line that was dropped two minutes later, and the night was lost — `settle` waits for the paste
    const r = await wake("build", { text, from: "cron", confirmed: true, settle: true })
    if (!r.ok) return { ok: false, detail: r.reason ?? "wake failed" }
    return { ok: true, detail: !r.already ? "woke up" : r.held ? "held: a question stands on its screen, the words go in when it is gone" : "pasted into the live session" }
  },
  // 630 (владелец 2026-11-03: «я могу сказать напомни мне через неделю про день рождения мамы. И это должно вызвать соответствующий
  // процессорный»): напоминание — текст записи от бота главного агента каждому, кого бот допустил (`access.json`), без пробуждения агента.
  // 636-8: тем же видом, что уведомления элементов — «⏰ Напоминание · Главный агент» и слова цитатой (`notice.ts`).
  [TELEGRAM_MESSAGE]: async (s) => {
    const text = s.message?.trim()
    if (!text) return { ok: false, detail: "no message text" }
    const root = process.cwd()
    // 967-1: a notice put off from the Pult («Отложить») comes back as it was — under its element's name, with its buttons
    const src = s.notice && typeof s.notice.from === "string" ? s.notice : null
    const r = await sendNotice(root, { kind: "reminder", from: src?.from ?? "build", who: src?.who ?? noticeWords(noticeLang(root)).main, text })
    return { ok: r.ok, detail: r.detail }
  },
}

const MINUTE = 60_000
const CATCH_UP = 5

const logFile = () => join(elementDir(), "data", "cron-runs.jsonl")

function ranSlots(): Set<string> {
  try {
    return new Set(readFileSync(logFile(), "utf8").split(/\r?\n/).slice(-500).flatMap((l) => {
      try { const r = JSON.parse(l) as { schedule: string; slot: string }; return [`${r.schedule}@${r.slot}`] } catch { return [] }
    }))
  } catch {
    return new Set()
  }
}

function log(rec: Record<string, unknown>) {
  try {
    mkdirSync(join(elementDir(), "data"), { recursive: true })
    appendFileSync(logFile(), JSON.stringify(rec) + "\n")
  } catch (e) {
    console.warn(`[main-agent-cron] журнал не записан: ${(e as Error).message}`)
  }
}

async function checkMinute(minute: Date) {
  const plan = readPlan()
  if (!plan) return
  const ran = ranSlots()
  for (const s of dueAt(plan, minute)) {
    const slot = slotOf(minute)
    if (ran.has(`${s.id}@${slot}`)) continue
    const handler = EVENTS[s.event]
    let r: Result
    try {
      r = handler ? await handler(s) : { ok: false, detail: `no handler for event ${s.event}` }
    } catch (e) {
      r = { ok: false, detail: (e as Error).message }
    }
    log({ slot, at: new Date().toISOString(), schedule: s.id, event: s.event, ok: r.ok, detail: r.detail })
    console.log(`[main-agent-cron] ${slot} ${s.id} → ${r.ok ? "ok" : "ошибка"}${r.detail ? ` (${r.detail})` : ""}`)
  }
}

let started = false

export function startMainAgentCron() {
  if (started) return
  started = true
  const floor = (t: number) => t - (t % MINUTE)
  let last = floor(Date.now()) - MINUTE
  const upSince = new Date() // 1003: the elements' clocks start with this core and go through the minutes a build covered by themselves
  const tick = async () => {
    const now = floor(Date.now())
    const from = Math.max(last + MINUTE, now - (CATCH_UP - 1) * MINUTE)
    last = now
    for (let t = from; t <= now; t += MINUTE) await checkMinute(new Date(t))
    // 1036-8: one person, one clock — whoever has said in one element whose hour it is has said it in all of theirs (`lib/node/clock-share.cjs`)
    try {
      for (const given of clockShare.clockTick(process.cwd())) console.log(`[clock-share] ${given}`)
    } catch (e) {
      console.warn(`[clock-share] ${(e as Error).message}`)
    }
    // 663-4 (владелец 2026-11-06: «пробудить нужный элемент чтобы в нём отработало Krohn события … за 2 минуты»): тот же тик будит
    // усыплённый правилом нагрузки элемент перед его записью календаря (`lib/web4-items/calendar-wake.cjs`).
    try {
      const did = calendarWake.calendarWakeTick(process.cwd(), new Date())
      if (did.length) console.log(`[calendar-wake] ${did.join(" ")}`)
    } catch (e) {
      console.warn(`[calendar-wake] ${(e as Error).message}`)
    }
    // 697-2 (владелец 2026-11-08: «Б, только сообщать»): тот же тик — сторож всех часов: запись элемента, не отметившаяся в его журнале
    // через 3 минуты после своего времени, — одно слово человеку дверью уведомлений, с причиной; никого не будит (`all-clocks.cjs`).
    try {
      const root = process.cwd()
      const said = await allClocks.watchTick(root, new Date(), (n: { from: string; who: string; text: string; loud: boolean }) => sendNotice(root, { kind: "missed", ...n }), String(talkLang.get(root) ?? noticeLang(root)).startsWith("ru") ? "ru" : "en", { upSince })
      if (said.length) console.log(`[clock-watch] ${said.join(" ")}`)
    } catch (e) {
      console.warn(`[clock-watch] ${(e as Error).message}`)
    }
    // 1002 (Roma 3855: «отправлять исчезающую надпись один раз в несколько минут»): the one line about the elements' words — sent when its
    // five minutes have passed, taken away when read or a day old; nothing new — one small file read, no network
    try {
      const did = await noticeDigest.poke(process.cwd())
      if (did === "sent" || did === "left" || did === "silent") console.log(`[notice-digest] ${did}`)
    } catch (e) {
      console.warn(`[notice-digest] ${(e as Error).message}`)
    }
  }
  const first = setTimeout(() => {
    void tick()
    setInterval(() => void tick(), MINUTE).unref()
  }, MINUTE - (Date.now() % MINUTE) + 1_000)
  first.unref()
  void tick()
  console.log("[main-agent-cron] расписание data/main-agent/data/cron.json: проверка раз в минуту")
}
