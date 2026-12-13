// @api look at an element's own page with the node's one browser
import { NextRequest, NextResponse } from "next/server"
import { spawn } from "node:child_process"
import { mkdirSync, readFileSync, rmSync } from "node:fs"
import { join } from "node:path"
import { actsFor, callerOf, refusal } from "@/lib/node/caller"
import { listServices, serviceUrl } from "@/lib/microservices/registry"
import { childEnv } from "@/lib/deploy/update-state"
import eyesDoor from "@/lib/node/eyes-door.cjs"

// THE EYES OF EVERY ELEMENT (node step 963-1). fractera.ai's report 2026-12-13 («eyes for every element and an outside reviewer»): behind
// the server's wall an element's user cannot read the core's `scripts/eyes.mjs`, so an element drew its pages blind and the core's agent
// had to look for it — on the architect's subscription. Roma 727/729: an element that organises its own work looks with its own eyes and
// reviews itself on its own fuel; the core's agent is never woken for it. This door is a tool, never a model: the node keeps ONE browser
// and runs one look at a time (a queue here); the element gets the screenshot back as bytes (it writes it into its own `logs/eyes/` —
// the core never writes into an element's folder) and the script's lines: the status, console errors, what covers what.
// POST `{ from, path, args? }` with the element's own key (X-Node-Key): `path` is a path of ITS OWN server («/en», «/ru/tg») — the door
// builds the address from the element's own port, so a neighbour or the outside world can never be looked at through it.
export const dynamic = "force-dynamic"

const ROOT = process.cwd()
const HEADERS = { "Cache-Control": "no-store" }
let queue: Promise<unknown> = Promise.resolve()
function look(url: string, args: string[], out: string): Promise<{ code: number | null; text: string }> {
  const run = () => new Promise<{ code: number | null; text: string }>((resolve) => {
    let text = ""
    const child = spawn(process.execPath, [join(ROOT, "scripts", "eyes.mjs"), url, ...args, "--out", out], { cwd: ROOT, env: childEnv(), windowsHide: true })
    const timer = setTimeout(() => child.kill("SIGKILL"), 120_000)
    child.stdout.on("data", (d) => { text += String(d) })
    child.stderr.on("data", (d) => { text += String(d) })
    child.on("close", (code) => { clearTimeout(timer); resolve({ code, text }) })
    child.on("error", (e) => { clearTimeout(timer); resolve({ code: 1, text: String(e.message) }) })
  })
  const next = queue.then(run, run)
  queue = next.catch(() => null)
  return next
}

export async function POST(req: NextRequest) {
  const caller = callerOf(req.headers)
  if (!caller) return NextResponse.json({ ok: false, reason: refusal(null).reason }, { status: 401, headers: HEADERS })
  let body: { from?: unknown; path?: unknown; args?: unknown }
  try { body = await req.json() } catch { return NextResponse.json({ ok: false, reason: "invalid JSON" }, { status: 400, headers: HEADERS }) }
  const from = typeof body.from === "string" ? body.from.trim() : ""
  const known = (listServices() as unknown as { id: string }[]).some((s) => s.id === from)
  if (!/^[a-z][a-z0-9-]{0,39}$/.test(from) || !known) return NextResponse.json({ ok: false, reason: "from must be an element of this node" }, { status: 400, headers: HEADERS })
  if (!actsFor(caller, from)) { const r = refusal(caller, "its own pages only"); return NextResponse.json({ ok: false, reason: r.reason }, { status: r.status, headers: HEADERS }) }
  const path = eyesDoor.ownPath(body.path) as string | null
  if (!path) return NextResponse.json({ ok: false, reason: "path must be a path of your own server, like /en or /ru/tg — never another address" }, { status: 400, headers: HEADERS })
  const clean = eyesDoor.cleanArgs(body.args) as { ok: true; args: string[] } | { ok: false; bad: string }
  if (!clean.ok) return NextResponse.json({ ok: false, reason: `option not allowed: ${clean.bad}` }, { status: 400, headers: HEADERS })
  const base = serviceUrl(from)
  if (!base) return NextResponse.json({ ok: false, reason: "your server has no port on this node" }, { status: 409, headers: HEADERS })
  const dir = join(ROOT, "data", "node", "eyes")
  mkdirSync(dir, { recursive: true })
  const out = join(dir, `${from}-${Date.now()}.png`)
  const r = await look(`${base}${path}`, clean.args, out)
  let png: string | null = null
  try { png = readFileSync(out).toString("base64") } catch { /* no screenshot — the lines say why */ }
  rmSync(out, { force: true })
  // the core's own file name is the core's: the element names its own
  const lines = r.text.replace(/\r/g, "").split("\n").filter(Boolean).map((l) => (l.startsWith("скриншот: ") ? "скриншот: <file>" : l))
  console.log(`[node/eyes] ${from} ${path} → ${r.code === 0 && png ? "seen" : `failed (${r.code})`}`)
  return NextResponse.json({ ok: r.code === 0 && !!png, lines, png }, { headers: HEADERS })
}
