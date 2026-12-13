// @api the Pult's update tile in «Ждёт вас»: what waits, «Обновить» and «Скрыть» (core step 932-3)
// THE NODE'S UPDATE IN THE PULT (node step 932-3). Roma, 2026-12-08, Telegram 4600: «Уведомления ждёт вас должно показывать обновления …
// Логика появления такая же как и на веб то есть пользователь может скрыть эту карточку … Но если она есть то её нужно показывать»; the mock
// approved 4622. The same facts and the same one function as the web's banner (`lib/deploy/update-state.ts`, `bannerView`), never a copy.
// A tile for: the fork behind Fractera, the node behind its fork, a failure that is still the latest word; running — the Pult's own strip.
// «Обновить»: the node behind its fork — the update itself (the press is the person's yes to the core build); the fork behind Fractera —
// the main agent syncs the fork first (CLAUDE.md §4: the fork's sync is the agent's work, never the person's). «Скрыть» — a day, kept by
// the node (a WebView's storage is not reliable); a NEW situation (another release, another failure) shows again at once.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs"
import { dirname, join } from "node:path"
import nodeLine from "@/lib/agent-kit/node-line.cjs"
import { bannerView } from "@/lib/deploy/update-banner.mjs"
import { lookHourly, startUpdate, update, updateBody } from "@/lib/deploy/update-state"

export type TgRelease = { kind: string; now: string | null; next: string | null; behindBy: number; notes: string[]; start: boolean }
type Out = { ok: true; [k: string]: unknown } | { ok: false; reason: string; status: number }
type Wake = (service: string, opts: Record<string, unknown>) => Promise<{ ok: boolean; reason?: string; already?: boolean }>

const ROOT = process.cwd()
const SNOOZE = join(ROOT, "data", "node", "pult-snooze.json")
const DAY = 24 * 60 * 60 * 1000
const SHOWN = new Set(["forkBehind", "nodeBehind", "failed", "refused", "interrupted"])
/** One reading per minute: the Pult asks its state on every open and every refresh; git is asked at most once a minute. */
let cache: { at: number; body: Awaited<ReturnType<typeof updateBody>> } | null = null

async function facts(fresh = false) {
  // 962-2: the Pult's open looks into the fork at most once an hour — a release is seen without anybody's «Проверить снова»
  if (await lookHourly()) fresh = true
  if (fresh || !cache || Date.now() - cache.at > 60_000) cache = { at: Date.now(), body: await updateBody(1) }
  return cache.body
}

const keyOf = (r: TgRelease) => [r.kind, r.next ?? "", r.behindBy].join("|")
function snoozed(r: TgRelease): boolean {
  try { const s = JSON.parse(readFileSync(SNOOZE, "utf8")) as { update?: { until: number; key: string } }; return !!s.update && s.update.until > Date.now() && s.update.key === keyOf(r) } catch { return false }
}

async function release(lang: string, fresh = false): Promise<TgRelease | null> {
  const d = await facts(fresh)
  const view = bannerView(d, { doneHidden: true, evenHidden: true }) as { kind: string; rebuild: string } | null
  if (!view || !SHOWN.has(view.kind)) return null
  const next = d.release?.next ?? null
  const notes = next?.notes ? (next.notes[lang] ?? next.notes.en ?? []).slice(0, 2) : []
  return { kind: view.kind, now: d.release?.now ?? null, next: next?.version ?? null, behindBy: d.behindBy, notes, start: view.rebuild === "on" }
}

/** The tile of «Ждёт вас», or null — nothing new, or hidden by the person for a day. */
export async function pultRelease(lang: string): Promise<TgRelease | null> {
  try { const r = await release(lang); return r && !snoozed(r) ? r : null } catch { return null }
}

/** `do: "go"` — «Обновить»; `do: "hide"` — «Скрыть» for a day. */
export async function updateAction(act: unknown, lang: string): Promise<Out> {
  const r = await release(lang, true)
  if (!r) return { ok: false, reason: "update-nothing", status: 409 }
  if (act === "hide") {
    mkdirSync(dirname(SNOOZE), { recursive: true })
    let s: Record<string, unknown> = {}
    try { s = JSON.parse(readFileSync(SNOOZE, "utf8")) as Record<string, unknown> } catch { /* the first hide */ }
    writeFileSync(SNOOZE, JSON.stringify({ ...s, update: { until: Date.now() + DAY, key: keyOf(r) } }, null, 2) + "\n")
    return { ok: true, hidden: true }
  }
  if (act !== "go") return { ok: false, reason: "do-go-or-hide", status: 400 }
  if (update()?.state === "running") return { ok: false, reason: "update-running", status: 409 }
  if (r.start) {
    await startUpdate(false)
    cache = null
    console.log(`[node/tg-app] node update started from Telegram (${r.now} → ${r.next ?? "?"})`)
    return { ok: true, started: true }
  }
  const wake = (globalThis as { __web4AgentWake?: Wake }).__web4AgentWake
  if (typeof wake !== "function") return { ok: false, reason: "no-agent-kit", status: 503 }
  const what = r.kind === "forkBehind" ? `the fork is ${r.behindBy} commit(s) behind Fractera: sync it yourself (Chrome or a token that may write to the fork), then start the node update (POST /api/node/update {action:"update"}) — the press is the person's yes to that core build` : `the last update ended «${r.kind}»: read logs/node-update.log, tell the person in two lines what happened and what you propose`
  const out = await wake("build", { text: `${nodeLine.head("pult-update", "build")}The person pressed «Обновить» in the Pult: ${what}.`, confirmed: true })
  console.log(`[node/tg-app] update from Telegram (${r.kind}) → main agent ${out.ok ? "woken" : out.reason}`)
  return out.ok ? { ok: true, agent: true } : { ok: false, reason: String(out.reason ?? "refused"), status: 400 }
}
