"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import moment from "@/lib/node/moment.cjs"
import entry from "@/lib/web4-items/entry-moments.cjs"
import type { CronPlan, CronSchedule } from "@/lib/a2a/element-passport"

// КАЛЕНДАРЬ «ПРОЦЕСС → КРОН АВТОМАТИЗАЦИИ» (шаг 465). Владелец 2026-10-12: «стандартный календарь у которого слева табло которое
// переключает месяц и год с возможностью листать месяца и … года а справа … список дел которые как карточки аккордеона могут
// раскрываться закрывая другие дела. … полоски размечены по 30 минут … если несколько на одно время то они делят горизонтальный
// секция». Данные — `OWN-SERVICE-PROPS/CRON.json` элемента и его журнал `data/cron-runs.jsonl` (lib/a2a/element-passport.ts).
// 🔒 Только показ: расписание меняется разговором с агентом элемента (терминал или Telegram). Таймеров здесь нет: календарь ничего не запускает, запускает сервер элемента.
// 🔒 1036-8 (Roma, 2026-12-29, Telegram 5883: «ядро находится в Мадриде браузер пользователю находится во Владивостоке … в любой точке мира»): the days and the hours are of the wall the plan names (`plan.wall`), never of the
// device that looks or of the node's machine. Every entry comes with its own clock named, so it is a moment, and the moments are counted by the one reader the core's minute clock has (`entry-moments.cjs`): what is drawn here
// is what rings. An entry of another clock carries both hours: «04:00 · Владивосток 14:00».

export type CronUi = {
  lead: string
  examplesTitle: string
  examples: string[]
  paused: string
  empty: string
  repeat: Record<CronSchedule["repeat"], string>
  status: { done: string; failed: string; missed: string; paused: string; planned: string }
  event: string
  repeatLabel: string
  since: string
  until: string
  lastRun: string
  said: string
  clock: string
  noTasks: string
  prevYear: string
  prevMonth: string
  nextMonth: string
  nextYear: string
}

type Status = keyof CronUi["status"]
/** One ringing of an entry: its moment, and the hour of it on the plan's wall. */
type Ring = { s: CronSchedule; at: number; time: string }

const pad = (n: number) => String(n).padStart(2, "0")
/** So many months on: «2026-12», 1 → «2027-01». */
const monthOn = (month: string, n: number) => { const [y, m] = month.split("-").map(Number), i = y * 12 + m - 1 + n; return `${Math.floor(i / 12)}-${pad((i % 12) + 1)}` }
// @utc — a named day has no clock: it is taken by its noon, only to be said in the reader's language
const noon = (day: string) => new Date(`${day}T12:00:00Z`)
const dayName = (lang: string, day: string, parts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { ...parts, timeZone: "UTC" }).format(noon(day))
/** A stamp of a log or of an entry, by the plan's wall. */
const stamp = (lang: string, iso: string, wall: string) => (Number.isNaN(Date.parse(iso)) ? iso : new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeStyle: "short", timeZone: wall }).format(Date.parse(iso)))
const MONDAY = "2026-10-12"
const slotOf = (time: string) => { const [h, m] = time.split(":").map(Number); return h * 2 + (m >= 30 ? 1 : 0) }

/** `places` — the clocks the plan names, in the reader's words (`placesOf`). */
export function CronCalendar({ plan, places, lang, ui }: { plan: CronPlan; places: Record<string, string>; lang: string; ui: CronUi }) {
  const today = moment.wallAt(plan.readAt, plan.wall).start
  const [month, setMonth] = useState(() => today.slice(0, 7))
  const [day, setDay] = useState(today)
  const [open, setOpen] = useState("")
  const list = useRef<HTMLDivElement>(null)

  const eventName = (id: string) => plan.events.find((e) => e.id === id)?.name ?? id
  const eventText = (id: string) => plan.events.find((e) => e.id === id)?.description ?? ""
  const place = (tz: string) => places[tz] ?? tz

  const dayMonth = day.slice(0, 7)
  const grid = useMemo(() => entry.monthOf(plan, month) as Map<string, Ring[]>, [plan, month])
  const rings = useMemo(() => entry.monthOf(plan, dayMonth) as Map<string, Ring[]>, [plan, dayMonth])
  const tasks = rings.get(day) ?? []
  const bySlot = new Map<number, Ring[]>()
  for (const r of tasks) bySlot.set(slotOf(r.time), [...(bySlot.get(slotOf(r.time)) ?? []), r])

  // Выбран день — список встаёт на первую задачу (без плавной прокрутки: в браузере владельца она инертна, шаг 318).
  useEffect(() => {
    const box = list.current
    const first = box?.querySelector<HTMLElement>("[data-cron-task]")
    if (box) box.scrollTop = first ? Math.max(0, (first.closest("[data-cron-slot]") as HTMLElement).offsetTop - 8) : 16 * 32
  }, [day])

  // Сетка месяца: недели с понедельника.
  const first = `${month}-01`
  const cells: (string | null)[] = Array((noon(first).getUTCDay() + 6) % 7).fill(null)
  for (let d = first; d.startsWith(month); d = moment.dayOn(d, 1)) cells.push(d)
  while (cells.length % 7) cells.push(null)
  const weekdays = Array.from({ length: 7 }, (_, i) => dayName(lang, moment.dayOn(MONDAY, i), { weekday: "short" }))
  const shift = (months: number) => setMonth(monthOn(month, months))

  const tone: Record<Status, string> = {
    done: "border-emerald-500/60 bg-emerald-500/10",
    failed: "border-destructive/60 bg-destructive/10",
    missed: "border-amber-500/60 bg-amber-500/10",
    paused: "border-border bg-muted/40 text-muted-foreground",
    planned: "border-primary/50 bg-primary/5",
  }

  return (
    <div className="flex flex-col gap-4" data-block="cron-calendar" data-cron-calendar={plan.schedules.length} data-cron-wall={plan.wall}>
      <section className="flex flex-col gap-2 rounded-lg border border-border px-4 py-3" data-block="cron-calendar-lead">
        <p className="text-sm">{ui.lead}</p>
        <p className="text-xs font-medium text-muted-foreground">{ui.examplesTitle}</p>
        <ul className="ml-5 list-disc text-sm text-muted-foreground">{ui.examples.map((e) => <li key={e}>«{e}»</li>)}</ul>
      </section>
      {plan.repeatsPaused && <p className="rounded-md border border-amber-500/60 bg-amber-500/10 px-3 py-2 text-sm" data-cron-paused>{ui.paused}</p>}

      <div className="grid gap-4 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]" data-block="cron-calendar-body">
        <section className="flex flex-col gap-2 rounded-lg border border-border p-3" data-block="cron-calendar-month" data-cron-month={month}>
          <div className="flex items-center justify-between gap-1" data-block="cron-calendar-month-keys">
            <Button size="icon" variant="ghost" aria-label={ui.prevYear} onClick={() => shift(-12)}><ChevronsLeft /></Button>
            <Button size="icon" variant="ghost" aria-label={ui.prevMonth} onClick={() => shift(-1)}><ChevronLeft /></Button>
            <span className="flex-1 text-center text-sm font-medium first-letter:uppercase">{dayName(lang, first, { month: "long", year: "numeric" })}</span>
            <Button size="icon" variant="ghost" aria-label={ui.nextMonth} onClick={() => shift(1)}><ChevronRight /></Button>
            <Button size="icon" variant="ghost" aria-label={ui.nextYear} onClick={() => shift(12)}><ChevronsRight /></Button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground" data-block="cron-calendar-weekdays">{weekdays.map((w) => <span key={w}>{w}</span>)}</div>
          <div className="grid grid-cols-7 gap-1" data-block="cron-calendar-days">
            {cells.map((d, i) => {
              if (!d) return <span key={i} />
              const count = (grid.get(d) ?? []).filter((r) => r.s.enabled).length
              const chosen = d === day
              return (
                <Button
                  key={i}
                  type="button"
                  variant={chosen ? "default" : "ghost"}
                  size="bare"
                  onClick={() => { setDay(d); setOpen("") }}
                  className={cn("aspect-square flex-col rounded-md font-normal", !chosen && d === today && "ring-1 ring-primary")}
                  aria-pressed={chosen}
                >
                  {Number(d.slice(8))}
                  <span className={cn("mt-0.5 size-1 rounded-full", count ? (chosen ? "bg-primary-foreground" : "bg-primary") : "bg-transparent")} />
                </Button>
              )
            })}
          </div>
        </section>

        <section className="flex min-w-0 flex-col gap-2 rounded-lg border border-border p-3" data-block="cron-calendar-day" data-cron-day={day}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4" data-block="cron-calendar-day-title">
            <p className="text-sm font-medium first-letter:uppercase">{dayName(lang, day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
            <p className="text-xs" data-cron-clock>{ui.clock}: {place(plan.wall)}</p>
          </div>
          {!tasks.length && <p className="text-xs text-muted-foreground">{ui.noTasks}</p>}
          <div ref={list} className="relative max-h-[34rem] overflow-y-auto" data-block="cron-calendar-hours">
            <Accordion type="single" collapsible value={open} onValueChange={setOpen}>
              {Array.from({ length: 48 }, (_, slot) => {
                const here = bySlot.get(slot) ?? []
                return (
                  <div key={slot} data-block="cron-calendar-half-hour" data-cron-slot={slot} className="flex min-h-8 gap-2 border-t border-border/60 py-1">
                    <span className="w-12 shrink-0 font-mono text-xs text-muted-foreground">{pad(Math.floor(slot / 2))}:{slot % 2 ? "30" : "00"}</span>
                    <div className="flex min-w-0 flex-1 gap-2" data-block="cron-calendar-half-hour-entries">
                      {here.map((r) => {
                        const { s } = r, key = `${s.id}@${r.at}` // a day of 25 hours may hold one entry twice
                        const st = entry.stateOf(plan, r) as Status
                        const run = entry.runOf(plan, r) as CronPlan["runs"][number] | undefined
                        const own = entry.ownHour(s, r.at, plan.wall)
                        const ownDay = own && own.start !== day ? `, ${dayName(lang, own.start, { day: "numeric", month: "short" })}` : ""
                        return (
                          <AccordionItem key={key} value={key} data-cron-task={s.id} data-cron-status={st} className={cn("min-w-0 flex-1 rounded-md border px-2 last:border-b", tone[st])}>
                            <AccordionTrigger className="min-w-0 py-1.5 text-sm hover:no-underline">
                              <span className="flex min-w-0 flex-col items-start gap-0.5">
                                <span className="text-xs tabular-nums" data-cron-hours>
                                  {r.time}
                                  {own && <span className="font-normal" data-cron-own={own.tz}>{` · ${place(own.tz)} ${own.time}${ownDay}`}</span>}
                                </span>
                                <span className="max-w-full truncate">{s.name ?? eventName(s.event)}</span>
                              </span>
                            </AccordionTrigger>
                            <AccordionContent className="flex flex-col gap-1 text-xs">
                              <Badge variant="outline" className="w-fit">{ui.status[st]}</Badge>
                              {s.message && <p className="text-sm" data-cron-message>«{s.message}»</p>}
                              <p><span className="text-muted-foreground">{ui.event}:</span> {eventName(s.event)}</p>
                              {!s.message && eventText(s.event) && <p className="text-muted-foreground">{eventText(s.event)}</p>}
                              <p><span className="text-muted-foreground">{ui.repeatLabel}:</span> {ui.repeat[s.repeat]} · {ui.since} {s.start}{s.until ? ` · ${ui.until} ${s.until}` : ""}</p>
                              {own && <p><span className="text-muted-foreground">{ui.clock}:</span> {place(own.tz)}</p>}
                              {s.saidAt && <p><span className="text-muted-foreground">{ui.said}:</span> {stamp(lang, s.saidAt, plan.wall)}</p>}
                              {run && <p><span className="text-muted-foreground">{ui.lastRun}:</span> {stamp(lang, run.at, plan.wall)}{run.detail ? ` — ${run.detail}` : ""}</p>}
                            </AccordionContent>
                          </AccordionItem>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </Accordion>
          </div>
          <div className="flex flex-wrap gap-2 text-xs" data-block="cron-calendar-legend">
            {(Object.keys(tone) as Status[]).map((k) => <span key={k} className={cn("rounded border px-1.5", tone[k])}>{ui.status[k]}</span>)}
          </div>
        </section>
      </div>
    </div>
  )
}
