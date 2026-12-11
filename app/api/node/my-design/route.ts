// @api an element design studio sets library prototypes and approve
import { NextRequest, NextResponse } from "next/server"

import { callerOf, refusal } from "@/lib/node/caller"
import { designLibrary, pageOf } from "@/lib/main-agent/design-skills.mjs"
import { TARGET } from "@/lib/main-agent/design-sets.mjs"
import { nextPrototype, pinPrototype, studioState } from "@/lib/main-agent/element-design-actions"
import { approveFilePrototype, approveSkill, designTargets, designView, madeFilePrototype, starSkill, triedSkills, unstarSkill, type DesignTarget } from "@/lib/main-agent/element-design-store"

// THE DESIGN STUDIO OF AN ELEMENT ASKS THE CORE (node step 950-1; Roma 2026-12-11, Telegram 506, 530, 531, the plan's «Да» on card 41c41759).
// Only the element's OWN key (`X-Node-Key`), only its own space — the caller is named by the key (`lib/node/caller.ts`), never by a word of
// the request. A TARGET is the element's own face (`site`) or a file of its projects (`file:<id>`); a SET («заход») holds at most five
// skills — the sixth gets 409 `limit-5` from the store itself (`lib/main-agent/design-sets.mjs`). GET — the target's set, its members
// with their prototypes and the history; `?library=1` — the library by pages of ten with the set's stars and what each skill did before.
// POST {act}: `star` {target, skill}, `unstar` {target, mark}, `next` {target} — the agent builds ONE prototype (Roma: «по одному»),
// `approve` {target, prototype, why}. 950-8: a project file's prototype is data — `next` wakes the design pass with `--file`, the
// element's `prototype done` reports `made` {target, prototype, artifact} itself (its script, never the studio's door), and `approve`
// names the set's winner with no pin and no build.
export const dynamic = "force-dynamic"

const HEADERS = { "Cache-Control": "no-store" }
const MARK = /^[a-zA-Z0-9][a-zA-Z0-9._:/@-]{0,119}$/
const ORIGINS = new Set(["own", "base", "catalog"])
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: HEADERS })
const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "")
const own = (req: NextRequest) => {
  const c = callerOf(req.headers)
  return c && "element" in c ? c.element : null
}
const targetOf = (v: unknown): DesignTarget | null => {
  const t = str(v, 80) || "site"
  return TARGET.test(t) ? (t as DesignTarget) : null
}

export async function GET(req: NextRequest) {
  const id = own(req)
  if (!id) return json({ ok: false, reason: refusal(null).reason }, 401)
  const q = req.nextUrl.searchParams
  const target = targetOf(q.get("target"))
  if (!target) return json({ ok: false, reason: "bad-target" }, 400)
  try {
    if (q.get("targets") === "1") return json({ ok: true, targets: await designTargets(id) })
    if (q.get("library") === "1") {
      const [list, view, tried] = await Promise.all([designLibrary(process.cwd(), q.get("q") ?? ""), designView(id, target), triedSkills(id, target)])
      return json({ ok: true, target, limit: view.limit, count: view.set?.count ?? 0, left: view.set?.left ?? view.limit, ...pageOf(list, Number(q.get("cursor") ?? 0), Number(q.get("limit") ?? 10), { starred: view.set?.skills ?? [], tried }) })
    }
    return json(await studioState(id, target))
  } catch (e) {
    return json({ ok: false, reason: "core", error: String(e instanceof Error ? e.message : e).slice(0, 300) }, 502)
  }
}

export async function POST(req: NextRequest) {
  const id = own(req)
  if (!id) return json({ ok: false, reason: refusal(null).reason }, 401)
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  const target = targetOf(body?.target)
  if (!body || !target) return json({ ok: false, reason: "bad-target" }, 400)
  const act = str(body.act, 12)
  try {
    if (act === "star") {
      const s = (body.skill ?? {}) as Record<string, unknown>
      const mark = str(s.mark, 120)
      if (!MARK.test(mark) || !ORIGINS.has(str(s.origin, 10))) return json({ ok: false, reason: "bad-skill" }, 400)
      const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null)
      const r = await starSkill(id, target, { mark, name: str(s.name, 80) || mark, origin: str(s.origin, 10), source: str(s.source, 120) || null, summary: str(s.summary, 600) || null, licence: str(s.licence, 40) || null, stars: n(s.stars), installs: n(s.installs), scripts: n(s.scripts) ?? 0 })
      return json({ ...r, target }, r.ok ? 200 : 409)
    }
    if (act === "unstar") {
      const mark = str(body.mark, 120)
      if (!MARK.test(mark)) return json({ ok: false, reason: "bad-skill" }, 400)
      return json({ ...(await unstarSkill(id, target, mark)), target })
    }
    if (act === "next") {
      const r = await nextPrototype(req.nextUrl.origin, id, target)
      return json(r.ok === false ? r : await studioState(id, target), r.ok === false ? 409 : 200)
    }
    if (act === "made") {
      if (target === "site") return json({ ok: false, reason: "site-is-code", error: "a prototype of the site is read from its own folder" }, 400)
      const r = await madeFilePrototype(id, target, str(body.prototype, 48), str(body.artifact, 48))
      return json(r.ok ? { ...(await studioState(id, target)), made: r } : r, r.ok ? 200 : 409)
    }
    if (act === "approve" && target !== "site") {
      const r = await approveFilePrototype(id, target, str(body.prototype, 48), str(body.why, 300) || null)
      return json(r.ok ? { ...(await studioState(id, target)), winner: r.winner, artifact: r.artifact } : r, r.ok ? 200 : 409)
    }
    if (act === "approve") {
      const r = await pinPrototype(id, str(body.prototype, 48))
      if (!("pinning" in r)) return json(r, 409)
      await approveSkill(id, "site", r.skill, str(body.why, 300) || null)
      return json({ ...(await studioState(id, target)), pinning: r.pinning })
    }
    return json({ ok: false, reason: "unknown-act" }, 400)
  } catch (e) {
    return json({ ok: false, reason: "core", error: String(e instanceof Error ? e.message : e).slice(0, 300) }, 502)
  }
}
