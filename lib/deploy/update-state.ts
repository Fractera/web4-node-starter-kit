// The node's update state, one source for the panel's banner door (`app/api/node/update`) and the Telegram Pult (core step 932-3).
// Moved from the door unchanged (632-4, 815, 839-4, 873-6): GET's body — the fork behind Fractera (`logs/origin.json`), the node behind its
// fork (`git rev-list`), the update record (`data/node/node-update.json`), the release now and next (`RELEASE.json` in git). No network —
// except `lookHourly` (962-2): a person's open of the Pult or an element's Mini App looks into the fork at most once an hour.
// 🛑 The children's environment is cleaned (ANTI-PATTERNS: a child of the Next server would not read its own `.env.local` otherwise).
import { spawn } from "node:child_process"
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"

export const ROOT = process.cwd()
const STATE = join(ROOT, "data", "node", "node-update.json")
const LOG = join(ROOT, "logs", "node-update.log")

export type UpdateState = { state: string; stage?: string; pid?: number; startedAt?: string; finishedAt?: string; summary?: string; reason?: string; changes?: number }

const readJson = <T,>(file: string): T | null => { try { return JSON.parse(readFileSync(file, "utf8")) as T } catch { return null } }

export function childEnv(): NodeJS.ProcessEnv {
  const env: Record<string, string | undefined> = {}
  for (const [k, v] of Object.entries(process.env)) if (!/^(__NEXT|NEXT_|AGI_)/.test(k) && !["PORT", "HOSTNAME", "NODE_ENV"].includes(k)) env[k] = v
  return env as NodeJS.ProcessEnv
}

export function sh(cmd: string, args: string[], ms: number): Promise<{ code: number | null; out: string }> {
  return new Promise((resolve) => {
    let out = ""
    const child = spawn(cmd, args, { cwd: ROOT, env: childEnv(), windowsHide: true })
    child.stdout.on("data", (b: Buffer) => { out = (out + b.toString()).slice(-8000) })
    child.stderr.on("data", (b: Buffer) => { out = (out + b.toString()).slice(-8000) })
    const timer = setTimeout(() => child.kill(), ms)
    child.on("exit", (code) => { clearTimeout(timer); resolve({ code, out }) })
    child.on("error", (e) => { clearTimeout(timer); resolve({ code: null, out: String(e) }) })
  })
}

export type Release = { version: string; notes?: Record<string, string[]> }
/** 873-6: a release record (`RELEASE.json`) at a revision — read from git, no network; an older release without the file — null. */
async function releaseAt(rev: string): Promise<Release | null> {
  const r = await sh("git", ["show", `${rev}:RELEASE.json`], 10_000)
  if (r.code !== 0) return null
  try { const j = JSON.parse(r.out) as Release; return typeof j?.version === "string" ? { version: j.version, notes: j.notes } : null } catch { return null }
}

export function update(): UpdateState | null {
  const s = readJson<UpdateState>(STATE)
  if (s?.state === "running" && s.pid) { try { process.kill(s.pid, 0) } catch { return { ...s, state: "interrupted" } } }
  return s
}

export async function updateBody(lines = 8) {
  const rec = readJson<{ verdict?: string; url?: string; version?: { behindBy?: number; checkedAt?: string } }>(join(ROOT, "logs", "origin.json"))
  const fork = rec?.verdict === "fork"
  const nodeBehind = fork ? Number((await sh("git", ["rev-list", "--count", "HEAD..origin/main"], 15_000)).out.trim()) || 0 : 0
  let log: string[] = []
  try { log = readFileSync(LOG, "utf8").replace(/\r/g, "").split("\n").filter(Boolean).slice(-lines) } catch { /* обновления ещё не было */ }
  return {
    ok: true,
    fork,
    behindBy: fork ? Number(rec?.version?.behindBy) || 0 : 0,
    nodeBehind,
    checkedAt: rec?.version?.checkedAt ?? null,
    repo: typeof rec?.url === "string" ? rec.url.replace(/\.git$/, "") : null,
    update: update(),
    // 873-6: the release this node's code is, and — when the node is behind its fork — the one the update brings, with its plain words
    release: { now: (await releaseAt("HEAD"))?.version ?? null, next: nodeBehind > 0 ? await releaseAt("origin/main") : null },
    // 839-4: the running core's build time — a failure older than it is history (a later rebuild by hand succeeded), never «not passed»
    builtAt: process.env.NEXT_PUBLIC_BUILT_AT ?? null,
    log,
  }
}


/** 815-6: «Обновить узел» — stage 0 through `spawn-free` (the core build stops the core itself); answers without waiting for the run.
 *  `take` (875) — «Взять версию Fractera» for files changed both here and in Fractera. */
export async function startUpdate(take = false): Promise<void> {
  await sh(process.execPath, [join(ROOT, "scripts", "spawn-free.mjs"), join(ROOT, "scripts", "node-update-run.mjs"), ...(take ? ["--take-fractera"] : [])], 10_000)
}

/** 962-2 (Roma 972–974: «я открою пульт любого сервера и увижу что пора обновляться»): a Pult or an element's Mini App opening looks into
 *  the fork — `check-origin` (the fork against Fractera) and `git fetch origin` (the node against its fork), with the template workshops'
 *  tags — at most once an hour; the network is touched only by a person's open, never by a timer. One look at a time. */
const LOOK = join(ROOT, "data", "node", "update-look.json")
const HOUR = 60 * 60 * 1000
let looking: Promise<boolean> | null = null
export function lookHourly(now = Date.now()): Promise<boolean> {
  let at = 0
  try { at = Number((JSON.parse(readFileSync(LOOK, "utf8")) as { at?: number }).at) || 0 } catch { /* never looked */ }
  if (now - at < HOUR) return Promise.resolve(false)
  if (update()?.state === "running") return Promise.resolve(false)
  if (looking) return looking
  looking = (async () => {
    try {
      mkdirSync(dirname(LOOK), { recursive: true })
      writeFileSync(LOOK, JSON.stringify({ at: now }) + "\n")
      await sh(process.execPath, [join(ROOT, "scripts", "check-origin.mjs")], 30_000)
      await sh("git", ["fetch", "--quiet", "origin"], 30_000)
      const shop = join(ROOT, "data", "workshop")
      for (const d of existsSync(shop) ? readdirSync(shop) : []) {
        if (/^fractera-(custom|native)-item-starter$/.test(d) && existsSync(join(shop, d, ".git"))) await sh("git", ["-C", join(shop, d), "fetch", "--quiet", "--tags", "origin"], 30_000)
      }
      return true
    } catch { return false } finally { looking = null }
  })()
  return looking
}
