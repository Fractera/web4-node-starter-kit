// @api the Pult's tile of an element behind its pin: «Обновить» merges and deploys, a conflict goes to its agent on a second press (core step 939-1)
// fractera.ai's report, 2026-12-09: «Маркетплейс» waited 13 versions for a press nobody was told about. The tile (lib/node/tg-app/
// lag-window.cjs) acts here with the panel's own merge (lib/web4-items/element-update.ts — never a copy): merged or nothing of its own →
// the element's deploy starts (the deploy door's own script, detached); a conflict keeps the merge open and its task waits for the
// person's «Поручить агенту» — a model run is never started by the first press.
import "server-only"
import { spawnSync } from "node:child_process"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import deployLock from "@/lib/deploy/deploy-lock.cjs"
import lag from "@/lib/web4-items/element-lag.cjs"
import templateLag from "@/lib/web4-items/template-lag.cjs"
import { updateElement } from "@/lib/web4-items/element-update"

type Out = { ok: true; [k: string]: unknown } | { ok: false; reason: string; status: number; [k: string]: unknown }
const ROOT = process.cwd()
const TASKS = join(ROOT, "data", "node", "lag-tasks.json")
const readTasks = (): Record<string, string> => { try { return JSON.parse(readFileSync(TASKS, "utf8")) as Record<string, string> } catch { return {} } }
const free = (script: string, args: string[]) => spawnSync(process.execPath, [join(ROOT, "scripts", "spawn-free.mjs"), join(ROOT, "scripts", script), ...args], { cwd: ROOT, windowsHide: true, stdio: "ignore", timeout: 10_000 })

type Born = ReturnType<typeof templateLag.bornLagging>[number]
export type LagItem = ReturnType<typeof lag.lagging>[number] & { born?: boolean; card?: string; kind?: string }

/** One reading per minute for the Pult's state: git is asked at most once a minute. 962-3: born elements behind their template too —
 *  except the ones skipped for a day or whose update their agent is already doing. */
let cache: { at: number; list: LagItem[]; born: Born[] } | null = null
export function laggingNow(fresh = false): LagItem[] {
  return lagState(fresh).list
}
function lagState(fresh = false): { at: number; list: LagItem[]; born: Born[] } {
  if (fresh || !cache || Date.now() - cache.at > 60_000) {
    settleOffers()
    const born = templateLag.bornLagging(ROOT)
    const shown = born.filter((b) => !b.snoozed && !(b.offered && b.offered.state !== "failed"))
    cache = { at: Date.now(), born, list: [...lag.lagging(ROOT), ...shown.map((b) => ({ id: b.id, name: b.name, base: b.base, target: b.target, merging: false, born: true, card: b.card, kind: b.kind ?? undefined }))] }
  }
  return cache
}

/** 962-3: the born element's own card for its Mini App — or null (not behind, skipped for a day, its agent already on it). */
export function bornCard(id: string, lang: "ru" | "en") {
  const item = lagState().list.find((l) => l.id === id && l.born)
  const born = item && lagState().born.find((b) => b.id === id)
  return born ? templateLag.card(ROOT, born, lang) : null
}

/** 962-4: a press on a born element's card — «Обновить» (the person's word: its agent takes the template) or «Пропустить на сутки». */
export function bornAct(id: string, what: "go" | "skip", via: string): Out {
  const born = templateLag.bornLagging(ROOT).find((b) => b.id === id)
  if (!born) return { ok: false, reason: "lag-nothing", status: 409 }
  if (what === "skip") { templateLag.skip(ROOT, id, born.target); cache = null; return { ok: true, skipped: true } }
  if (born.offered && born.offered.state !== "failed") return { ok: true, tasked: true, already: true }
  templateLag.go(ROOT, born, via)
  cache = null
  return { ok: true, tasked: true }
}

/** 962-4: the element committed «Take the <kind> template <tag>» → the core records `taken` and deploys it (the window promised it). */
function settleOffers() {
  for (const s of templateLag.settled(ROOT)) {
    const r = spawnSync(process.execPath, [join(ROOT, "scripts", "template.mjs"), "taken", s.kind, s.id, s.target], { cwd: ROOT, encoding: "utf8", windowsHide: true, timeout: 60_000 })
    const ok = r.status === 0
    templateLag.mark(ROOT, s.id, { state: ok ? "deploy-waits" : "failed", reason: ok ? null : `taken: ${String(r.stdout || r.stderr).trim().split("\n").pop()}`, takenAt: new Date().toISOString() })
    console.log(`[tg-app/lag] ${s.id} took ${s.kind} ${s.target} → ${ok ? "taken" : "taken failed"}`)
  }
  // the deploy waits while another one runs; the next reading starts it
  for (const id of templateLag.deployWaits(ROOT)) {
    if (deployLock.isRunning()) break
    free("deploy-elements.mjs", [id])
    templateLag.mark(ROOT, id, { state: "deployed", deployedAt: new Date().toISOString() })
    console.log(`[tg-app/lag] ${id} deploying after its template update`)
  }
}

export async function lagAction(id: string, act: unknown): Promise<Out> {
  const item = laggingNow(true).find((l) => l.id === id)
  // 962-4: a born element — its agent takes the template; the core never merges into it
  if (item?.born) return act === "go" || act === "skip" ? bornAct(id, act, "pult") : { ok: false, reason: "do-go-or-agent", status: 400 }
  if (act === "agent") {
    const task = readTasks()[id]
    if (!task) return { ok: false, reason: "lag-no-task", status: 409 }
    free("main-agent-cli.mjs", ["task", id, task])
    return { ok: true, tasked: true }
  }
  if (act !== "go") return { ok: false, reason: "do-go-or-agent", status: 400 }
  if (!item) return { ok: false, reason: "lag-nothing", status: 409 }
  const r = updateElement(id) as { ok: boolean; mode?: string; error?: string; files?: string[]; task?: string }
  if (!r.ok && r.error === "conflict") {
    mkdirSync(dirname(TASKS), { recursive: true })
    writeFileSync(TASKS, JSON.stringify({ ...readTasks(), [id]: r.task ?? "" }, null, 2) + "\n")
    cache = null
    return { ok: false, reason: "lag-conflict", status: 409, files: r.files?.length ?? 0 }
  }
  if (!r.ok) return { ok: false, reason: r.error ?? "lag-failed", status: 409 }
  cache = null
  if (deployLock.isRunning()) return { ok: true, merged: r.mode === "merged", deploying: false, waits: true }
  free("deploy-elements.mjs", [id])
  return { ok: true, merged: r.mode === "merged", deploying: true }
}
