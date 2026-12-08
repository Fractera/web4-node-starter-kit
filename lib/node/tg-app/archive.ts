// The data of an element and of the system as one file — the Pult's «Выгрузить данные» (core step 932-4). Roma, 2026-12-08, Telegram 4616:
// «отделить пользовательские данные от системных … в случае если пользователь … на новом сервере … скачал и загрузил сразу полностью всё».
// An element (registry `kind: user`): its folder with its git history (no node_modules, no build output `.next*`) and its data folder `data/services/<id>`,
// with a manifest `archive.json` there that names it. The system: the node's `data/` without the user elements' folders, the template
// copies, the vectors' model and the skills catalog (they come by themselves), and the registry — NEVER `.env.local` (the node's keys; Roma
// agreed 4622: they pass the phone — on a new server they are typed again in the secure form). A stream (`tar -czf -`), never a file left
// on disk, like the node's archive before removal (`app/api/architect/node-remove/archive`). The phone's browser downloads it through a
// one-time link the Pult's signed door gives (10 minutes, one use) — a browser carries no Telegram signature.
import "server-only"
import { spawn } from "node:child_process"
import { randomBytes } from "node:crypto"
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"
import { Readable } from "node:stream"
import { childEnv } from "@/lib/deploy/update-state"
import { elementDir } from "@/lib/web4-items/element-github"

const ROOT = process.cwd()
const TTL = 10 * 60 * 1000
type Ticket = { what: string; until: number }
const tickets: Map<string, Ticket> = ((globalThis as { __pultArchiveTickets?: Map<string, Ticket> }).__pultArchiveTickets ??= new Map())

/** The size of a folder in bytes (no symlinks followed); a missing folder is 0. */
export function dirBytes(dir: string): number {
  let n = 0
  const walk = (d: string) => {
    let names: string[] = []
    try { names = readdirSync(d) } catch { return }
    for (const f of names) {
      if (f === "node_modules" || f.startsWith(".next")) continue
      const p = join(d, f)
      try { const s = statSync(p, { throwIfNoEntry: false }); if (!s) continue; if (s.isDirectory()) walk(p); else n += s.size } catch { /* gone meanwhile */ }
    }
  }
  walk(dir)
  return n
}

/** A one-time link for `what` — an element id or "system". */
export function ticketFor(what: string): string {
  for (const [k, t] of tickets) if (t.until < Date.now()) tickets.delete(k)
  const t = randomBytes(18).toString("base64url")
  tickets.set(t, { what, until: Date.now() + TTL })
  return t
}

/** The ticket's subject, used once; a stale or unknown ticket — null. */
export function takeTicket(t: string): string | null {
  const x = tickets.get(t)
  tickets.delete(t)
  return x && x.until >= Date.now() ? x.what : null
}

const SYSTEM_SKIP = ["data/workshop", "data/backups", "data/services/embeddings/model", "data/node/skills-catalog"]

/** The archive's stream and its file name; null — nothing to pack. */
export function archiveStream(what: string, own: Set<string>, signal: AbortSignal): { stream: ReadableStream; name: string } | null {
  const day = new Date().toISOString().slice(0, 10)
  let parts: string[], skip: string[], name: string
  if (what === "system") {
    mkdirSync(join(ROOT, "data", "node"), { recursive: true })
    writeFileSync(join(ROOT, "data", "node", "system-archive.json"), JSON.stringify({ kind: "system", exportedAt: new Date().toISOString(), own: [...own] }, null, 2) + "\n")
    parts = ["data", join("WEB4-ITEMS-REGISTRY", "web4-items.json")]
    skip = [...SYSTEM_SKIP, ...[...own].map((id) => `data/services/${id}`)]
    name = `fractera-system-${day}.tar.gz`
  } else {
    const dir = own.has(what) ? elementDir(what) : null
    if (!dir) return null
    const data = join(ROOT, "data", "services", what)
    mkdirSync(data, { recursive: true })
    writeFileSync(join(data, "archive.json"), JSON.stringify({ kind: "element", id: what, folder: relative(ROOT, dir), exportedAt: new Date().toISOString() }, null, 2) + "\n")
    parts = [relative(ROOT, dir), relative(ROOT, data)]
    skip = ["node_modules", ".next*", ".turbo"]
    name = `fractera-${what}-${day}.tar.gz`
  }
  parts = parts.filter((p) => existsSync(join(ROOT, p)))
  if (!parts.length) return null
  const tar = spawn("tar", ["-czf", "-", ...skip.map((s) => `--exclude=${s}`), ...parts], { cwd: ROOT, env: childEnv(), windowsHide: true, stdio: ["ignore", "pipe", "ignore"] })
  signal.addEventListener("abort", () => tar.kill())
  return { stream: Readable.toWeb(tar.stdout) as ReadableStream, name }
}
