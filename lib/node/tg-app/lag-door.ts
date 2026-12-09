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
import { updateElement } from "@/lib/web4-items/element-update"

type Out = { ok: true; [k: string]: unknown } | { ok: false; reason: string; status: number; [k: string]: unknown }
const ROOT = process.cwd()
const TASKS = join(ROOT, "data", "node", "lag-tasks.json")
const readTasks = (): Record<string, string> => { try { return JSON.parse(readFileSync(TASKS, "utf8")) as Record<string, string> } catch { return {} } }
const free = (script: string, args: string[]) => spawnSync(process.execPath, [join(ROOT, "scripts", "spawn-free.mjs"), join(ROOT, "scripts", script), ...args], { cwd: ROOT, windowsHide: true, stdio: "ignore", timeout: 10_000 })

/** One reading per minute for the Pult's state: git is asked at most once a minute. */
let cache: { at: number; list: ReturnType<typeof lag.lagging> } | null = null
export function laggingNow(fresh = false) {
  if (fresh || !cache || Date.now() - cache.at > 60_000) cache = { at: Date.now(), list: lag.lagging(ROOT) }
  return cache.list
}

export async function lagAction(id: string, act: unknown): Promise<Out> {
  const item = laggingNow(true).find((l) => l.id === id)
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
