import "server-only"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { list as sessions } from "@/app/[lang]/(architectLayer)/architect/[item]/_agent-kit/server/session.cjs"
import { primaryDomain, domainHolder, domainSection, extraDomains } from "@/lib/domain/node-domains"
import deployLock from "@/lib/deploy/deploy-lock.cjs"
import { extraDomainsAllowed } from "@/lib/hosting/home-rules.mjs"
import { readPlace } from "@/lib/node-state/place"
import { refreshCatalog } from "@/lib/web4-items/catalog-push"
import { nodeZone } from "@/lib/web4-items/drafts"
import elementApp from "@/lib/web4-items/element-app.cjs"
import { addressOf, checkAddress, setAddress } from "@/lib/web4-items/element-address"
import { isBornElement } from "@/lib/web4-items/element-delete"
import { attachDomain, detachDomain, domainRecord } from "@/lib/web4-items/element-domain"
import { followRename } from "@/lib/web4-items/element-rename"
import { domainRows, renameRefusal } from "@/lib/web4-items/my-domain-rules.mjs"

// What an element's Mini App shows and does on «Домен» (951-4): the panel's own functions (324-3, 325-3) named for one element; the rules
// — `my-domain-rules.mjs`. Nothing here is a second copy of a rename or of an attach.

const ROOT = process.cwd()
const MOVE_FRESH_MS = 15 * 60_000
const ofElement = (id: string, file: string) => {
  try { return JSON.parse(readFileSync(join(ROOT, "data", "services", id, file), "utf8")) as { state?: string; at?: string; word?: string; pid?: number } } catch { return null }
}

function refusalNow(id: string): string | null {
  if (id !== "root" && !isBornElement(id)) return "not-born"
  const move = ofElement(id, "move.json")
  const preview = ofElement(id, "preview.json")
  return renameRefusal({
    id,
    zone: nodeZone(),
    moving: move?.state === "moving" && Boolean(move.at) && Date.now() - Date.parse(move.at as string) < MOVE_FRESH_MS,
    deploying: deployLock.isRunning(),
    preview: preview?.state === "ready" || (preview?.state === "building" && deployLock.pidAlive(preview.pid)),
    agentOn: ((sessions() as { service: string; running?: boolean }[]) ?? []).some((s) => (s.service === id || s.service === `${id}--work`) && s.running),
  })
}

/** The host the element answers on: its own domain when it is the main one, the node's domain for root, else its subdomain. */
function hostOf(id: string, zone: string | null): string | null {
  const own = domainRecord(id)
  if (own?.primary === "domain") return own.domain
  if (!zone) return null
  return id === "root" ? zone : `${addressOf(id)}.${zone}`
}

export function domainState(id: string) {
  const zone = nodeZone()
  const allowed = extraDomainsAllowed(readPlace()) && isBornElement(id) && id !== "root"
  const hasPrimary = Boolean(primaryDomain())
  const list = extraDomains().map((d) => ({ name: d.name, state: d.state as string, holder: domainHolder(d.name), section: domainSection(d, hasPrimary) as string }))
  const move = ofElement(id, "move.json")
  return {
    host: hostOf(id, zone),
    name: addressOf(id),
    zone,
    rename: refusalNow(id),
    // the last move's refusal in the node's own words — the person sees why the old folder stayed
    lastMove: move?.state === "failed" ? (move.word ?? null) : null,
    domain: domainRecord(id)?.domain ?? null,
    domainsAllowed: allowed,
    domains: allowed ? domainRows(list, { id, app: elementApp.appOf(id, ROOT) as string }) : [],
  }
}

export function renameCheck(id: string, name: string) {
  const c = checkAddress(name, id)
  return c.ok ? { ok: true, free: true } : { ok: true, free: false, reason: c.reason, suggestions: c.suggestions }
}

/** Writes the new name and gives the work that follows — the door runs it after its answer has left. */
export function renameNow(id: string, name: string): { ok: true; url: string; follow: () => Promise<void> } | { ok: false; reason: string } {
  const why = refusalNow(id)
  if (why) return { ok: false, reason: why }
  if (name === addressOf(id)) return { ok: false, reason: "same" }
  const r = setAddress(id, name)
  if (!r.ok) return { ok: false, reason: r.reason }
  return {
    ok: true,
    url: `https://${hostOf(id, nodeZone())}`,
    follow: async () => {
      try {
        const out = await followRename(id, r.previous)
        console.log(`[node/my-domain] ${id}: ${r.previous} → ${name} from its Mini App · subdomain ${out.subdomain?.moved ? "moved" : "not moved"} · repo ${out.repo.state}`)
      } catch (e) { console.error(`[node/my-domain] ${id}: the rename to ${name} stopped — ${e instanceof Error ? e.message : e}`) }
    },
  }
}

export async function takeDomain(id: string, act: "attach" | "detach", name: string): Promise<{ ok: true; add?: unknown } | { ok: false; reason: string }> {
  const s = domainState(id)
  if (!s.domainsAllowed) return { ok: false, reason: "domains-on-server-only" }
  // an element takes only what it was shown as free: a taken or a waiting name answers the same word the list says
  const row = s.domains.find((d) => d.name === name)
  if (act === "attach" && row?.state !== "ready") return { ok: false, reason: row?.state ?? "not-in-list" }
  const r = act === "attach" ? await attachDomain(id, name) : await detachDomain(id)
  if (!r.ok) return { ok: false, reason: r.error }
  void refreshCatalog("domain")
  return "add" in r && r.add ? { ok: true, add: r.add } : { ok: true }
}
