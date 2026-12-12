import "server-only"
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { githubOf, siteOf } from "@/lib/main-agent/design-skills.mjs"
import { designPreviews, previewKey } from "@/lib/main-agent/design-previews.mjs"
import { filePrototypeText, sitePrototypeText } from "@/lib/main-agent/design-wake.mjs"
import { addRun, designView, fileMembers, pendingFilePrototypes, readDesign, requestFilePrototype, type DesignSkillRow, type DesignTarget, type FileTarget } from "@/lib/main-agent/element-design-store"
import { elementHasSkill, elementPrototypes, fileDesignSupported } from "@/lib/main-agent/element-prototypes"

// WHAT A PRESS IN AN ELEMENT'S DESIGN DOES (node step 711; shared since 950-1). One copy for the core's computer tab
// (`/api/node/element-design`, the architect's session) and the element's own studio (`/api/node/my-design`, the element's key): the
// state of its design, the generation of ONE prototype by its agent's design pass, the pin of a winner. The data stay in the element's
// own space (`element-design-store.ts`); the prototypes are written by the element's agent in its folder, the core only reads them.
// 950-8: a project FILE's prototype is data — the agent writes it as an artifact of that file and reports «made» itself; the core keeps
// the run and its artifact's id, and the element has ONE design pass: a file run being built makes the site busy too, and back.

/** A generation counts as running while its folder is missing, at most two hours. */
const RUN_TTL_MS = 2 * 3600_000
/** 715-1: the element's build after a generation takes a minute or two — so long the test page's link says «being built». */
const BUILD_TTL_MS = 4 * 60_000

type Wake = (service: string, opts: { text?: string; confirmed?: boolean }) => Promise<Record<string, unknown> & { ok: boolean }>
const wakeFn = () => (globalThis as { __web4AgentWake?: Wake }).__web4AgentWake

/** What is left of the subscription the element's agent works on (`lib/agent-kit/limits.cjs` writes it on every state line). */
function limitsOf(element: string): { fiveHour: number | null; sevenDay: number | null; own: boolean } {
  const own = existsSync(join(process.cwd(), "data", "services", element, "claude"))
  try {
    const rec = JSON.parse(readFileSync(join(process.cwd(), "data", "node", "limits", own ? `own-${element}.json` : "node.json"), "utf8")) as { fiveHour?: { used?: number } | null; sevenDay?: { used?: number } | null }
    return { fiveHour: rec.fiveHour?.used ?? null, sevenDay: rec.sevenDay?.used ?? null, own }
  } catch {
    return { fiveHour: null, sevenDay: null, own }
  }
}

/** A skill's «Сайт» (950-1): its skills.sh page for a catalog skill, else its GitHub, else none. */
export function skillSite(origin: string, source: string | null, name: string): string | null {
  const url = origin === "catalog" && source && /^[\w.-]+\/[\w.-]+$/.test(source) ? `https://skills.sh/${source}/${name}` : null
  return siteOf({ url, github: githubOf(process.cwd(), origin, source, name) })
}

export async function designState(element: string) {
  const [design, protos, files] = [await readDesign(element), elementPrototypes(element), await pendingFilePrototypes(element)]
  const now = Date.now()
  const pending = design.runs.filter((r) => r.kind === "generate" && now - Date.parse(r.requestedAt) < RUN_TTL_MS && !protos.list.some((p) => p.id === r.prototype))
  const busy = pending.length > 0 || files.length > 0 || protos.list.some((p) => !p.archived && p.status === "draft")
  // 715-1: every skill with its GitHub repository; `building` — the test pages after which the core is building the element now
  // 958: and its living page on the showcase, when it has one (the core's copy of the showcase's list, kept an hour)
  const previews = await designPreviews(process.cwd()).catch(() => ({} as Record<string, { url: string; made: string | null }>))
  const skills = design.skills.map((s) => ({ ...s, github: githubOf(process.cwd(), s.origin, s.source, s.name), site: skillSite(s.origin, s.source, s.name), preview: previews[previewKey(s.source, s.name)] ?? null }))
  const building = design.runs.filter((r) => r.kind === "build" && now - Date.parse(r.requestedAt) < BUILD_TTL_MS).map((r) => r.prototype)
  return { ok: true as const, ...design, skills, prototypes: protos.list, supported: protos.supported, pending: pending.map((r) => r.prototype), busy, building, limits: limitsOf(element) }
}

/** 950-1: the studio's view of one target — its open set with each member's prototype, the history, and the generation state.
 *  950-8: a file's member carries its artifact (the element's studio door turns the id into the artifact's page). */
export async function studioState(element: string, target: DesignTarget) {
  const [base, view] = [await designState(element), await designView(element, target)]
  const meta = new Map(base.skills.map((s) => [s.mark, s]))
  const about = (mark: string) => {
    const s = meta.get(mark)
    return { name: s?.name ?? mark, origin: s?.origin ?? "catalog", summary: s?.summary ?? null, site: s?.site ?? null }
  }
  if (target !== "site") {
    const members = (await fileMembers(element, target)).map((m) => ({ mark: m.mark, ...about(m.mark), champion: m.champion, prototype: m.prototype, artifact: m.artifact, status: m.status }))
    return { ok: true as const, ...view, members, prototypes: [], busy: base.busy, pending: base.pending, supported: fileDesignSupported(element), limits: base.limits }
  }
  const since = view.set ? Date.parse(view.set.createdAt) : Infinity
  const runs = base.runs.filter((r) => r.kind === "generate" && Date.parse(r.requestedAt) >= since)
  const members = (view.set?.skills ?? []).map((mark) => {
    const run = runs.find((r) => r.mark === mark)
    const proto = run ? base.prototypes.find((p) => p.id === run.prototype) ?? null : null
    return {
      mark, ...about(mark), champion: view.set?.champion === mark, prototype: run?.prototype ?? null, artifact: null,
      status: proto ? proto.status : run && base.pending.includes(run.prototype) ? "building" : run ? "missing" : "waiting",
    }
  })
  return { ok: true as const, ...view, members, prototypes: base.prototypes, busy: base.busy, pending: base.pending, supported: base.supported, limits: base.limits }
}

/** The name of a prototype from its skill's name: `design-dna-k9x2`. */
const prototypeId = (name: string) => `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 38) || "prototype"}-${Date.now().toString(36).slice(-4)}`

/** Hand a skill to the element (`npm run skills -- hand`): the text of the install task or the reason of a refusal. */
function hand(mark: string, element: string, scriptsYes: boolean): { task: string } | { reason: string } {
  const r = spawnSync(process.execPath, [join(process.cwd(), "scripts", "skills.mjs"), "hand", mark, "--to", element, ...(scriptsYes ? ["--scripts-yes"] : [])], { cwd: process.cwd(), encoding: "utf8", timeout: 180_000 })
  const out = String(r.stdout ?? "")
  const fail = out.match(/===SKILLS_HAND_FAIL=== (.*)/)
  if (fail || r.status !== 0) return { reason: fail?.[1] ?? `skills hand ended with ${r.status}` }
  return { task: out.split("===SKILLS_HANDED===")[0].trim() }
}

/** The skill goes into the element's folder: the node's base comes with the template, own and catalog skills are handed by `skills hand`.
 *  The install task's words (empty when the folder has it), or why it cannot be handed. */
function installOf(element: string, skill: DesignSkillRow, scriptsYes: boolean): { install: string } | { ok: false; reason: string; error: string } {
  if (elementHasSkill(element, skill.name)) return { install: "" }
  if (skill.origin === "base") return { ok: false, reason: "base-missing", error: `${skill.name} is a skill of the node's base that this element's template does not carry` }
  const h = hand(skill.mark, element, scriptsYes)
  if ("reason" in h) return { ok: false, reason: /scripts/.test(h.reason) ? "scripts" : "hand", error: h.reason }
  return { install: `${h.task}\n\n` }
}

/** The skill's references with full addresses — `origin` is where its uploaded references are read from. */
const refsOf = (now: Awaited<ReturnType<typeof designState>>, mark: string, origin: string) =>
  now.refs.filter((r) => r.mark === mark).map((r) => ({ url: r.url.startsWith("/") ? `${origin}${r.url}` : r.url, caption: r.caption }))

/** Wake the element's design pass for ONE prototype of `mark`. `origin` — the address its uploaded references are read from. */
export async function generatePrototype(origin: string, element: string, mark: string, scriptsYes: boolean, from: string) {
  const now = await designState(element)
  if (!now.supported) return { ok: false, reason: "template", error: "this element's template has no design prototypes yet — it needs the custom template v0.3.179 or newer" }
  if (now.busy) return { ok: false, reason: "busy", error: "a prototype of this element is being built — one at a time" }
  // 715-1: a skill saved for testing is the candidate — there is no separate «for the test» any more (the owner: «тарабарщина»)
  const skill = now.skills.find((s) => s.mark === mark)
  if (!skill) return { ok: false, error: "the skill is not saved for testing in this element" }
  const wake = wakeFn()
  if (typeof wake !== "function") return { ok: false, error: "agent kits are not mounted in this process" }
  const inst = installOf(element, skill, scriptsYes)
  if (!("install" in inst)) return inst
  const id = prototypeId(skill.name)
  const text = sitePrototypeText({ id, mark: skill.mark, name: skill.name, from, install: inst.install, refs: refsOf(now, mark, origin) })
  const r = await wake(element, { text, confirmed: true })
  if (!r.ok) return { ok: false, reason: String(r.reason ?? "wake"), error: `the element's agent did not start: ${String(r.reason ?? "unknown")}` }
  await addRun(element, id, mark, "generate")
  return { ...(await designState(element)), started: id }
}

/** 950-8: wake the element's design pass for ONE prototype of a project file — data, the artifact of that file; the run is kept by
 *  the core until the element's «made». */
export async function generateFilePrototype(origin: string, element: string, target: FileTarget, mark: string) {
  if (!fileDesignSupported(element)) return { ok: false, reason: "template", error: "this element's template has no project designs yet — it needs the custom template v0.3.288 or newer" }
  const now = await designState(element)
  if (now.busy) return { ok: false, reason: "busy", error: "a prototype of this element is being built — one at a time" }
  const skill = now.skills.find((s) => s.mark === mark)
  if (!skill) return { ok: false, reason: "no-skill", error: "the skill is not saved in this element's design" }
  const wake = wakeFn()
  if (typeof wake !== "function") return { ok: false, error: "agent kits are not mounted in this process" }
  const inst = installOf(element, skill, false)
  if (!("install" in inst)) return inst
  const id = prototypeId(skill.name)
  const text = filePrototypeText({ id, mark: skill.mark, name: skill.name, file: target.slice("file:".length), install: inst.install, refs: refsOf(now, mark, origin) })
  const r = await wake(element, { text, confirmed: true })
  if (!r.ok) return { ok: false, reason: String(r.reason ?? "wake"), error: `the element's agent did not start: ${String(r.reason ?? "unknown")}` }
  const asked = await requestFilePrototype(element, target, mark, id)
  if (!asked.ok) return { ok: false, reason: asked.reason, error: `the agent builds ${id}, but the set did not take it: ${asked.reason}` }
  return { ok: true as const, started: id }
}

/** 950-1 (Roma: prototypes one by one, «Собрать следующий»): the next member of the target's open set without a prototype in this set.
 *  950-8: a file target too; a member whose prototype went missing (asked, nothing came within two hours) is asked again after the
 *  waiting ones — otherwise its comparison could never finish. */
export async function nextPrototype(origin: string, element: string, target: DesignTarget = "site") {
  const s = await studioState(element, target)
  if (!s.set || !s.members.length) return { ok: false, reason: "no-skills", error: "no skill is starred for this comparison yet" }
  const free = s.members.filter((m) => !m.champion)
  const next = free.find((m) => m.status === "waiting") ?? free.find((m) => m.status === "missing")
  if (!next) return { ok: false, reason: "all-built", error: "every skill of this comparison has its prototype" }
  return target === "site" ? generatePrototype(origin, element, next.mark, false, "home") : generateFilePrototype(origin, element, target, next.mark)
}

/** Wake the element's design pass to pin a ready prototype. */
export async function pinPrototype(element: string, prototype: string) {
  const now = await designState(element)
  const p = now.prototypes.find((x) => x.id === prototype && !x.archived)
  if (!p || p.status !== "ready") return { ok: false, error: "only a ready prototype is pinned" }
  if (now.busy) return { ok: false, reason: "busy", error: "a prototype of this element is being built — pin after it" }
  const wake = wakeFn()
  if (typeof wake !== "function") return { ok: false, error: "agent kits are not mounted in this process" }
  const text = `Build process, design: pin the design prototype ${prototype} (node step 711; the person pressed «Pin» in the design of this element).
Do: npm run design:pin -- ${prototype}; remove any section code written only for the prototypes that lost; npm run describe:publish; commit; then «Preview & Deploy». Then answer the core: npm run reply-core "pinned ${prototype}".`
  const r = await wake(element, { text, confirmed: true })
  if (!r.ok) return { ok: false, reason: String(r.reason ?? "wake"), error: `the element's agent did not start: ${String(r.reason ?? "unknown")}` }
  await addRun(element, prototype, p.skill, "pin")
  return { ...(await designState(element)), pinning: prototype, skill: p.skill }
}
