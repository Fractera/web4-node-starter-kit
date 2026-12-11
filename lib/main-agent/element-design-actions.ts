import "server-only"
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { githubOf, siteOf } from "@/lib/main-agent/design-skills.mjs"
import { addRun, designView, readDesign, type DesignTarget } from "@/lib/main-agent/element-design-store"
import { elementHasSkill, elementPrototypes } from "@/lib/main-agent/element-prototypes"

// WHAT A PRESS IN AN ELEMENT'S DESIGN DOES (node step 711; shared since 950-1). One copy for the core's computer tab
// (`/api/node/element-design`, the architect's session) and the element's own studio (`/api/node/my-design`, the element's key): the
// state of its design, the generation of ONE prototype by its agent's design pass, the pin of a winner. The data stay in the element's
// own space (`element-design-store.ts`); the prototypes are written by the element's agent in its folder, the core only reads them.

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
  const [design, protos] = [await readDesign(element), elementPrototypes(element)]
  const now = Date.now()
  const pending = design.runs.filter((r) => r.kind === "generate" && now - Date.parse(r.requestedAt) < RUN_TTL_MS && !protos.list.some((p) => p.id === r.prototype))
  const busy = pending.length > 0 || protos.list.some((p) => !p.archived && p.status === "draft")
  // 715-1: every skill with its GitHub repository; `building` — the test pages after which the core is building the element now
  const skills = design.skills.map((s) => ({ ...s, github: githubOf(process.cwd(), s.origin, s.source, s.name), site: skillSite(s.origin, s.source, s.name) }))
  const building = design.runs.filter((r) => r.kind === "build" && now - Date.parse(r.requestedAt) < BUILD_TTL_MS).map((r) => r.prototype)
  return { ok: true as const, ...design, skills, prototypes: protos.list, supported: protos.supported, pending: pending.map((r) => r.prototype), busy, building, limits: limitsOf(element) }
}

/** 950-1: the studio's view of one target — its open set with each member's prototype, the history, and the generation state. */
export async function studioState(element: string, target: DesignTarget) {
  const [base, view] = [await designState(element), await designView(element, target)]
  const meta = new Map(base.skills.map((s) => [s.mark, s]))
  const since = view.set ? Date.parse(view.set.createdAt) : Infinity
  const runs = base.runs.filter((r) => r.kind === "generate" && Date.parse(r.requestedAt) >= since)
  const members = (view.set?.skills ?? []).map((mark) => {
    const s = meta.get(mark)
    const run = runs.find((r) => r.mark === mark)
    const proto = run ? base.prototypes.find((p) => p.id === run.prototype) ?? null : null
    return {
      mark, name: s?.name ?? mark, origin: s?.origin ?? "catalog", summary: s?.summary ?? null, site: s?.site ?? null,
      champion: view.set?.champion === mark, prototype: run?.prototype ?? null,
      status: proto ? proto.status : run && base.pending.includes(run.prototype) ? "building" : run ? "missing" : "waiting",
    }
  })
  return { ok: true as const, ...view, members, prototypes: target === "site" ? base.prototypes : [], busy: base.busy, pending: base.pending, supported: base.supported, limits: base.limits }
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
  // The skill goes into the element's folder: the node's base comes with the template, own and catalog skills are handed by `skills hand`
  let install = ""
  if (!elementHasSkill(element, skill.name)) {
    if (skill.origin === "base") return { ok: false, reason: "base-missing", error: `${skill.name} is a skill of the node's base that this element's template does not carry` }
    const h = hand(skill.mark, element, scriptsYes)
    if ("reason" in h) return { ok: false, reason: /scripts/.test(h.reason) ? "scripts" : "hand", error: h.reason }
    install = `${h.task}\n\n`
  }
  const id = prototypeId(skill.name)
  const refs = now.refs.filter((r) => r.mark === mark)
  const abs = (url: string) => (url.startsWith("/") ? `${origin}${url}` : url)
  const refArgs = refs.map((r) => `--ref "${abs(r.url)}"${r.caption ? ` --ref-caption "${r.caption.replace(/"/g, "'")}"` : ""}`).join(" ")
  const text = `Build process, design: generate the design prototype ${id} (node step 711; the person pressed «Generate a test page» in the design of this element).
${install}Skill: ${skill.name} (${skill.mark}). Source page: ${from}. References: ${refs.length ? refs.map((r) => `${abs(r.url)}${r.caption ? ` — ${r.caption}` : ""}`).join("; ") : "none"}.
Do, in order (.claude/modes/build-design.md, «A design prototype — the order»): npm run prototype -- new ${id} --skill "${skill.mark}" --from ${from} ${refArgs}
then tokens.json first, DESIGN.md, the page; npm run prototype -- done ${id}; the two screenshots into its shots/; commit. Then answer the core: npm run reply-core "prototype ${id} is ready".`
  const r = await wake(element, { text, confirmed: true })
  if (!r.ok) return { ok: false, reason: String(r.reason ?? "wake"), error: `the element's agent did not start: ${String(r.reason ?? "unknown")}` }
  await addRun(element, id, mark, "generate")
  return { ...(await designState(element)), started: id }
}

/** 950-1 (Roma: prototypes one by one, «Собрать следующий»): the next member of the site's open set without a prototype in this set. */
export async function nextPrototype(origin: string, element: string) {
  const s = await studioState(element, "site")
  if (!s.set || !s.members.length) return { ok: false, reason: "no-skills", error: "no skill is starred for this comparison yet" }
  const next = s.members.find((m) => !m.champion && m.status === "waiting")
  if (!next) return { ok: false, reason: "all-built", error: "every skill of this comparison has its prototype" }
  return generatePrototype(origin, element, next.mark, false, "home")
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
