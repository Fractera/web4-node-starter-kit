// @api the Pult's reminder card: «Отложить» puts it off for a chosen time (core step 967-1)
// Roma, 2026-12-14, Telegram 1064: «Кнопка отложить: раскрывает список: отложить на 30 минут, на 01:00, на 04:00, на один день, на одну
// неделю, на один месяц». The card closes and the same words come back at that minute as a new reminder — the core's own calendar
// (`lib/main-agent-cron/reminders.mjs`, the one place of the person's reminders, seen in «Крон события»), under the element's name, with
// the push and the card again. The element's own calendar is never written here: moving its matter's entry is the element's act (967, stage 2).
import "server-only"
import noticesStore from "@/lib/node/notices.cjs"
import noticeTalk from "@/lib/node/notice-talk.cjs"
import { addReminder } from "@/lib/main-agent-cron/reminders.mjs"

type Out = { ok: true; minutes: number } | { ok: false; reason: string; status: number }
type Notice = { id: string; kind: string; from: string; who: string | null; text: string }
const ROOT = process.cwd()

export function snoozeAction(id: string, minutes: unknown, lang: string): Out {
  const m = Number(minutes)
  const ms = (noticesStore as { snoozeAt: (m: number) => number | null }).snoozeAt(m)
  if (!ms) return { ok: false, reason: "bad-minutes", status: 400 }
  const n = (noticesStore as { find: (r: string, id: string) => Notice | null }).find(ROOT, id)
  if (!n) return { ok: false, reason: "gone", status: 410 }
  if (n.kind !== "reminder") return { ok: false, reason: "not-a-reminder", status: 409 }
  // the reminder first: a failed write keeps the card where it is
  // the .mjs carries no types of its own: its JSDoc reads `notice = null` as «always null»
  const add = addReminder as unknown as (r: string, o: Record<string, unknown>) => { ok: boolean; why?: string; id?: string }
  const r = add(ROOT, { ms, text: n.text, repeat: "once", lang, notice: { from: n.from, who: n.who } })
  if (!r.ok) {
    console.log(`[node/tg-app] notice ${id}: not put off — ${r.why}`)
    return { ok: false, reason: "calendar", status: 500 }
  }
  ;(noticesStore as { seen: (r: string, id: string) => unknown }).seen(ROOT, id)
  console.log(`[node/tg-app] notice ${id} put off ${m} min → ${new Date(ms).toISOString()} (${r.id})`)
  return { ok: true, minutes: m }
}

// 967-2 (Roma 1075, 1080, 1082): the talk behind a reminder — the person's and the agent's Telegram words of that element from the node's
// diary, opened where the matter was talked about, 10 at a time up (`before`) or down (`after`); another owner's talk is refused.
type TalkOut = { ok: true; lines: { t: string; who: string; text: string }[]; more?: boolean; newer?: boolean; found?: string } | { ok: false; reason: string; status: number }
export async function talkAction(id: string, before: unknown, after: unknown): Promise<TalkOut> {
  const n = (noticesStore as { read: (r: string) => (Notice & { at: string })[] }).read(ROOT).find((x) => x.id === id) ?? null
  if (!n) return { ok: false, reason: "gone", status: 410 }
  if (n.kind !== "reminder") return { ok: false, reason: "not-a-reminder", status: 409 }
  const cur = (v: unknown) => (typeof v === "string" && v ? v : null)
  const r = (await (noticeTalk as { talk: (root: string, n: unknown, o: unknown) => Promise<Record<string, unknown>> }).talk(ROOT, n, { before: cur(before), after: cur(after) })) as
    { ok: boolean; reason?: string; lines?: { t: string; who: string; text: string }[]; more?: boolean; newer?: boolean; found?: string }
  if (!r.ok) return { ok: false, reason: r.reason ?? "refused", status: r.reason === "own-app" ? 403 : 400 }
  return { ok: true, lines: r.lines ?? [], ...(r.more != null ? { more: r.more } : {}), ...(r.newer != null ? { newer: r.newer } : {}), ...(r.found ? { found: r.found } : {}) }
}

// 968-A5: a picture of the reminder's chat — the core asks the element's door with its own key and gives the Pult the bytes, so the key
// never reaches the browser; only a message of that reminder's chat (notice-talk.cjs talkFile).
type FileOut = { ok: true; type: string; data: string } | { ok: false; reason: string; status: number }
const FILE_STATUS: Record<string, number> = { "own-app": 403, "bad-file": 400, gone: 404, "too-big": 413, "no-agent": 400 }
export async function talkFileAction(id: string, c: unknown, i: unknown): Promise<FileOut> {
  const n = (noticesStore as { read: (r: string) => (Notice & { at: string })[] }).read(ROOT).find((x) => x.id === id) ?? null
  if (!n) return { ok: false, reason: "gone", status: 410 }
  if (n.kind !== "reminder") return { ok: false, reason: "not-a-reminder", status: 409 }
  const r = (await (noticeTalk as { talkFile: (root: string, n: unknown, c: unknown, i: unknown) => Promise<Record<string, unknown>> }).talkFile(ROOT, n, c, i)) as
    { ok: boolean; reason?: string; type?: string; data?: string }
  if (!r.ok || !r.type || !r.data) return { ok: false, reason: r.reason ?? "refused", status: FILE_STATUS[r.reason ?? ""] ?? 502 }
  return { ok: true, type: r.type, data: r.data }
}
