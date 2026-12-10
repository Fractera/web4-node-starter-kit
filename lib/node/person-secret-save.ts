// THE PERSON'S SECRET SAVED AND THE REQUEST CLOSED (node steps 768-3, 768-4) — one road for the panel's window
// (`/api/node/person-asks`) and the Telegram form (`/api/node/secret-entry`). The value is checked, written into the asking element's own
// key file and dropped here: never logged, never answered back, never in the request's file; the asker wakes with its name and a tail.
import claudeAccount from "@/lib/agent-kit/claude-account.cjs"
import { listServices } from "@/lib/microservices/registry"
import asks from "@/lib/node/person-asks.cjs"
import askChecks from "@/lib/node/ask-checks.cjs"
import nodeLine from "@/lib/agent-kit/node-line.cjs"
import asksTg from "@/lib/node/person-asks-telegram.cjs"
import secrets from "@/lib/node/person-secrets.cjs"
import vault from "@/lib/node/caller-vault.cjs"
import { writeElementSecret, writeVar } from "@/lib/env-file"
import { restartService } from "@/lib/domain/resident"
import { OPENAI_KEY, probeOpenAiKey } from "@/lib/openai-probe"
import { grantElementAdmin } from "@/lib/auth/element-admin"
import { payerDone } from "@/lib/web4-items/market-purchase.mjs"
import botFactory from "@/lib/node/bot-factory.cjs"
import startCards from "@/lib/node/start-cards.cjs"
import zone from "@/lib/node/person-zone.cjs"
import claudeCli from "@/app/[lang]/(architectLayer)/architect/[item]/_agent-kit/server/claude-cli.cjs"
import invites from "@/lib/node/invites.cjs"
import githubKey from "@/lib/node/github-key-verdict.cjs"
import { saveElementToken } from "@/lib/web4-items/element-github"
import { binding } from "@/app/[lang]/(architectLayer)/architect/build/github/_github/server/binding.cjs"
import { saveToken } from "@/app/[lang]/(architectLayer)/architect/build/github/_github/server/token.cjs"

const ROOT = process.cwd()

export type Secret = { kind: "env" | "openai" | "github" | "server-root" | "element-admin"; name?: string; where?: string | null; for?: string; host?: string; port?: number; element?: string; role?: string; label?: string }
export type Ask = { id: string; text: string; href: string | null; why: string | null; hint?: string | null; copy?: string | null; by?: string; secret?: Secret; signin?: "architect" | null; at: string; tg?: { via: string; sent: number } | null; tgEntry?: { hash: string; until: string } }
export type Saved = { tail: string | null; restarted: boolean; vault?: string; admin?: "created" | "added" | "skipped" | "deferred"; github?: GithubSaved }
// 938: what GitHub said of a saved key — for the asker's wake line, never the token
export type GithubSaved = { login: string | null; canWrite: boolean | null; repo: string | null; expires: string | null }
type Wake = (service: string, opts: { text?: string; from?: string; confirmed?: boolean }) => Promise<Record<string, unknown> & { ok: boolean }>

export const knownElement = (id: string) => /^[a-z][a-z0-9-]{0,39}$/.test(id) && (listServices() as unknown as { id: string }[]).some((s) => s.id === id)

/** An element's key typed by the person: written into ITS key file, its process restarted. `{ ok: false, reason }` — nothing written. */
export function saveEnvSecret(ask: Ask, raw: unknown): { ok: true; saved: Saved } | { ok: false; reason: string; status: number } {
  if (typeof raw !== "string") return { ok: false, reason: "secret required", status: 400 }
  const value = raw.trim()
  const bad = secrets.valueRefusal(value) as string | null
  if (bad) return { ok: false, reason: bad, status: 400 }
  const owner = ask.by && ask.by !== "build" && knownElement(ask.by) ? ask.by : null
  // 920-4: a key for a native — into that native's vault, the asker's own cell; the native reads it at every call, nothing restarts
  const target = typeof ask.secret?.for === "string" && knownElement(ask.secret.for) ? ask.secret.for : null
  if (ask.secret?.for) {
    if (!owner || !target || !vault.writeCallerSecret(ROOT, target, owner, ask.secret?.name ?? "", value)) {
      console.log(`[node/person-asks] ${ask.id} secret ${ask.secret?.name} for ${ask.secret.for} → ${owner ?? "?"}: not written`)
      return { ok: false, reason: "not-written", status: 500 }
    }
    console.log(`[node/person-asks] ${ask.id} secret ${ask.secret?.name} → the vault of ${target}, the cell of ${owner}: written`)
    return { ok: true, saved: { tail: secrets.tail(value) as string | null, restarted: false, vault: target } }
  }
  if (!owner || !writeElementSecret(owner, ask.secret?.name ?? "", value)) {
    console.log(`[node/person-asks] ${ask.id} secret ${ask.secret?.name} → ${owner ?? "?"}: not written`)
    return { ok: false, reason: "not-written", status: 500 }
  }
  const saved = { tail: secrets.tail(value) as string | null, restarted: restartService(`fractera-svc-${owner}`) }
  console.log(`[node/person-asks] ${ask.id} secret ${ask.secret?.name} → ${owner}: written, restarted ${saved.restarted}`)
  return { ok: true, saved }
}

/** 768-6: the node's OpenAI key typed by the person — tried live with OpenAI first (the «Окружение» screen's check), then written into the
 * core's key file; refused — nothing written, the reason goes back to the form. */
export async function saveOpenAiSecret(raw: unknown, element: string | null = null): Promise<{ ok: true; saved: Saved } | { ok: false; reason: string; status: number }> {
  if (typeof raw !== "string") return { ok: false, reason: "secret required", status: 400 }
  const value = raw.trim()
  if (!OPENAI_KEY.test(value)) return { ok: false, reason: "bad-format", status: 400 }
  if (element && !knownElement(element)) return { ok: false, reason: "not-written", status: 400 }
  const checked = await probeOpenAiKey(value)
  if (checked !== "ok") return { ok: false, reason: checked, status: 400 }
  // 927-2 (hole 1 of fractera.ai's report): an element's own key — into ITS key file, the element restarted; the core's key untouched
  if (element) {
    if (!writeVar(element, "OPENAI_API_KEY", value)) return { ok: false, reason: "not-written", status: 500 }
    const restarted = restartService(`fractera-svc-${element}`)
    console.log(`[node/person-asks] the OpenAI key of ${element}: checked live, written into its key file, restarted ${restarted}`)
    return { ok: true, saved: { tail: secrets.tail(value) as string | null, restarted } }
  }
  if (!writeVar("core", "OPENAI_API_KEY", value)) return { ok: false, reason: "not-written", status: 500 }
  // 901-8 (✗ Roma 3215, 2026-12-03 15:20: the key was saved and checked, and the voice and the agents' translations still used the dead one):
  // every reader inside the core's process — the voice tool, the agent kit's translations — takes the process's env first, loaded once at
  // the start; the new key goes there too, at once, so no rebuild and no restart is ever needed after a key
  process.env.OPENAI_API_KEY = value
  console.log("[node/person-asks] the node's OpenAI key: checked live, written into the core and into the running process")
  return { ok: true, saved: { tail: secrets.tail(value) as string | null, restarted: true } }
}

/** 938 (fractera.ai's letter, Roma 4867): a GitHub key typed by the person — GitHub checks it first (lib/node/github-key-verdict.cjs);
 * the NODE's key may never be one that writes to Fractera's own repository (it would make this node the owner's); an element's own key
 * goes where its binding reads it (`saveElementToken`, 401). Refused — nothing written, the reason goes back to the form. */
export async function saveGithubSecret(raw: unknown, element: string | null = null): Promise<{ ok: true; saved: Saved } | { ok: false; reason: string; status: number }> {
  if (typeof raw !== "string") return { ok: false, reason: "secret required", status: 400 }
  if (element) {
    if (!knownElement(element)) return { ok: false, reason: "not-written", status: 400 }
    const r = await saveElementToken(element, raw)
    if (!r.ok) return { ok: false, reason: r.error === "no-token" ? "empty" : r.error, status: 400 }
    console.log(`[node/person-asks] the GitHub key of ${element}: checked by GitHub, written into its own token file`)
    const a = r.access
    return { ok: true, saved: { tail: secrets.tail(raw.trim()) as string | null, restarted: false, github: { login: a.login, canWrite: a.canWrite, repo: a.repo, expires: a.expires } } }
  }
  const where = binding() as { owner?: string | null; repo?: string | null }
  const v = await githubKey.verdict(raw, { bound: { owner: where.owner ?? null, repo: where.repo ?? null }, node: true })
  if (!v.ok) return { ok: false, reason: v.reason, status: 400 }
  if (!saveToken(v.token).ok) return { ok: false, reason: "not-written", status: 500 }
  console.log("[node/person-asks] the node's GitHub key: checked by GitHub, written into the node's key file")
  return { ok: true, saved: { tail: secrets.tail(v.token) as string | null, restarted: false, github: { login: v.login, canWrite: v.canWrite, repo: v.repo, expires: v.expires } } }
}

/** 778-3 (the owner, 2026-11-17, Telegram 470, 471): the admin of a newborn element — the e-mail and the password go straight to the sign-in
 * (`grantElementAdmin`: a new e-mail → an account with that password and the element's role; a known one → the role only, its password
 * unchanged); «Пропустить» sends nothing — the role stays the architect's alone. Neither value is logged, kept or answered back. */
export async function saveElementAdmin(ask: Ask, raw: unknown, skip: boolean, defer = false): Promise<{ ok: true; saved: Saved } | { ok: false; reason: string; status: number }> {
  const s = ask.secret
  if (s?.kind !== "element-admin" || !s.role) return { ok: false, reason: "not-an-admin-request", status: 400 }
  // 894-2 (Roma 2966: «кнопка отложить активацию»): the element becomes FREE — it waits for a person who takes it through its invitation
  // (QR + link, the Pult's free element). Its bot card goes too: the person who takes it makes the bot on the landing.
  if (defer && s.element) {
    const f = invites.free(ROOT, s.element) as { ok: boolean; reason?: string }
    if (!f.ok) return { ok: false, reason: f.reason ?? "refused", status: 409 }
    for (const b of (asks.open(ROOT) as { id: string; check?: string }[]).filter((x) => x.check === `bot:${s.element}`)) asks.drop(ROOT, b.id)
    console.log(`[node/person-asks] ${ask.id} the admin of ${s.element}: deferred — a free element, waiting for its invitation`)
    return { ok: true, saved: { tail: null, restarted: false, admin: "deferred" } }
  }
  if (skip) {
    console.log(`[node/person-asks] ${ask.id} the admin of ${s.element}: skipped — the architect alone`)
    return { ok: true, saved: { tail: null, restarted: false, admin: "skipped" } }
  }
  const bad = secrets.adminRefusal(raw) as string | null
  if (bad) return { ok: false, reason: bad, status: 400 }
  const o = raw as { email: string; password?: unknown }
  const password = typeof o.password === "string" && o.password ? o.password : undefined
  const r = await grantElementAdmin({ email: o.email.trim(), password, role: s.role, ...(s.element ? { element: s.element } : {}) })
  if (!r.ok) {
    console.log(`[node/person-asks] ${ask.id} the admin of ${s.element}: the sign-in refused — ${r.reason}`)
    return { ok: false, reason: r.reason, status: ["auth-unreachable", "no-auth-element", "no-architect-token"].includes(r.reason) ? 502 : 400 }
  }
  console.log(`[node/person-asks] ${ask.id} the admin of ${s.element} (${s.role}): ${r.created ? "a new account" : "an existing account"} got the role`)
  if (s.element) invites.unfree(ROOT, s.element) // an admin set by hand — the element is no longer free
  return { ok: true, saved: { tail: null, restarted: false, admin: r.created ? "created" : "added" } }
}

/** The person's secret by its kind: an element's key, the node's OpenAI key or a newborn element's admin (`skip` — «Пропустить»). */
export async function saveSecret(ask: Ask, raw: unknown, { skip = false, defer = false }: { skip?: boolean; defer?: boolean } = {}) {
  if (ask.secret?.kind === "element-admin") return saveElementAdmin(ask, raw, skip, defer)
  if (ask.secret?.kind === "github") return saveGithubSecret(raw, ask.secret.element ?? null)
  return ask.secret?.kind === "openai" ? saveOpenAiSecret(raw, ask.secret.element ?? null) : saveEnvSecret(ask, raw)
}

/** Close the request once and wake the one who asked; Telegram learns it. `null` — it was already closed. */
export async function closeAsk(id: string, { saved = null, via = "window" }: { saved?: Saved | null; via?: "window" | "telegram" } = {}) {
  // 833-6: a sign-in window stays open until the element's own Claude account is really signed in (`check: "claude:<id>"`)
  const waiting = (asks.open(ROOT) as (Ask & { check?: string })[]).find((x) => x.id === id)
  const claudeOf = typeof waiting?.check === "string" && waiting.check.startsWith("claude:") ? waiting.check.slice(7) : null
  if (claudeOf && !claudeAccount.ownSignedIn(ROOT, claudeOf)) {
    console.log(`[node/person-asks] ${id} «Готово» (${via}) refused — ${claudeOf} is not signed in to its own Claude account yet`)
    return { notYet: "not-signed-in" as const }
  }
  // 881-3: a payer's window of a marketplace order — the core asks the store itself and nobody is woken (law 879): not paid → the window
  // stays, said in words; paid → it closes, the install of each starter starts, Telegram hears «Оплата получена»
  const order = typeof (waiting as (Ask & { market?: string }) | undefined)?.market === "string" ? (waiting as Ask & { market: string }).market : null
  if (order) {
    const paid = await payerDone(ROOT, { market: order })
    if (!paid.paid) {
      console.log(`[node/person-asks] ${id} «Готово» (${via}) refused — order ${order}: ${paid.reason}`)
      return { notYet: "not-paid" as const }
    }
    // 881-6: the payment, seen first by this check, already closed the window and told Telegram (`settlePaid`); a window still open —
    // its order was seen paid before — closes here
    const done = asks.done(ROOT, id) as Ask | null
    const tg = done ? await asksTg.closed(ROOT, done, "paid").catch((e: unknown) => String(e)) : "closed-by-the-payment"
    console.log(`[node/person-asks] ${id} done (${via}) → order ${order} paid, installing ${paid.started.join(", ") || "nothing"} · no agent woken · telegram: ${tg}`)
    return { woke: "not-needed", who: waiting?.by ?? "build", tg, paid: true as const }
  }
  // 944-7: a question in an agent's terminal closes only by a press on one of its options (terminal-question.cjs answer)
  if (typeof waiting?.check === "string" && waiting.check.startsWith("term:")) return { notYet: "choose-option" as const }
  // 893-3: a release card — the node itself looks for the template's tag on GitHub; no tag → the card stays, said in words
  // 893-10: a bot card — closes only when the element's bot has its token and an admitted chat
  const botOf = typeof waiting?.check === "string" && waiting.check.startsWith("bot:") ? waiting.check.slice(4) : null
  if (botOf && !asksTg.bot(ROOT, botOf)) {
    console.log(`[node/person-asks] ${id} (${via}) not yet — ${botOf} has no admitted bot`)
    return { notYet: "no-bot-yet" as const }
  }
  // 894-1: the factory card — closes only when the node holds a factory with Bot Management Mode on
  if (waiting?.check === "factory" && !(botFactory.state(ROOT) as { ready: boolean }).ready) {
    console.log(`[node/person-asks] ${id} (${via}) not yet — the node has no bot factory`)
    return { notYet: "no-factory-yet" as const }
  }
  // 899-3: a start card — closes only when its action is done (the subscription card asks Claude itself, about a second)
  if (typeof waiting?.check === "string" && waiting.check.startsWith("start:")) {
    const ok = startCards.checkDone(ROOT, waiting.check, { auth: () => claudeCli.claudeAuthState() })
    if (!ok) {
      console.log(`[node/person-asks] ${id} (${via}) not yet — ${waiting.check} is not done`)
      return { notYet: "start-not-done" as const }
    }
  }
  // 902-2: the zone card — the answer is the zone; the node writes it (a zone it knows, else the card stays) and closes the card with no
  // agent woken (the node checked it itself)
  if (waiting?.check === "zone") {
    const r = zone.set(ROOT, "build", String((waiting as Ask & { reply?: string }).reply ?? ""), "person") as { ok: boolean; tz?: string }
    if (!r.ok) {
      console.log(`[node/person-asks] ${id} (${via}) not yet — «${(waiting as Ask & { reply?: string }).reply ?? ""}» is not a time zone`)
      return { notYet: "bad-zone" as const }
    }
    const z = asks.done(ROOT, id) as Ask | null
    const tgz = z ? await asksTg.closed(ROOT, z, "closed").catch((e: unknown) => String(e)) : null
    console.log(`[node/person-asks] ${id} done (${via}) → the person's zone ${r.tz} · no agent woken · telegram: ${tgz}`)
    return { woke: "not-needed", who: "build", tg: tgz }
  }
  const tagCheck = typeof waiting?.check === "string" && waiting.check.startsWith("tag:") ? waiting.check : null
  if (tagCheck) {
    const seen = askChecks.tagSeen(tagCheck) as { ok: boolean; reason?: string }
    if (!seen.ok) {
      console.log(`[node/person-asks] ${id} (${via}) not yet — ${tagCheck}: ${seen.reason}`)
      return { notYet: "tag-missing" as const, reason: seen.reason ?? null }
    }
  }
  const wake = (globalThis as { __web4AgentWake?: Wake }).__web4AgentWake
  // 893-3 (Roma 2860): a card the node cannot check itself is never closed by a press — the press claims it («Проверяю…») and wakes the
  // asker, who closes it after its own check (`ask-person -- done <id>`) or gives it back (`again <id> "<why>"`)
  if (waiting && !asks.nodeChecked(waiting)) {
    const c = asks.claim(ROOT, id) as Ask | null
    if (!c) return null
    const asker = c.by && c.by !== "build" && knownElement(c.by) ? c.by : "build"
    let wokeC = "no-agent-kit"
    if (typeof wake === "function") {
      const lead = asker === "build" ? "" : "Working process: "
      const out = await wake(asker, { text: `${lead}${nodeLine.head("person-done", asker)}${asks.claimText(c)}`, from: "node", confirmed: true })
      wokeC = out.ok ? "ok" : String(out.reason ?? "refused")
    }
    console.log(`[node/person-asks] ${id} claimed (${via}) → ${asker}: ${wokeC} · the card stays «Проверяю…» until the asker's verdict`)
    return { claimed: true as const, woke: wokeC, who: asker }
  }
  const a = asks.done(ROOT, id) as Ask | null
  if (!a) return null
  // the one who asked wakes: the main agent (`build`) or the element whose agent put the request
  const who = a.by && a.by !== "build" && knownElement(a.by) ? a.by : "build"
  let woke: string = "no-agent-kit"
  // 778-3: nobody waits for a birth window — the window and Telegram say the outcome; the main agent is not woken for it (no fuel spent)
  // 929: a quiet form the person opened from a Mini App — they typed the key and see its new state themselves; no agent turn is spent
  if (a.secret?.kind === "element-admin" || (a as Ask & { quiet?: boolean }).quiet === true) woke = "not-needed"
  else if (typeof wake === "function") {
    // an element's bridge routes by the first word: «Working process:» — its work session, never a new build session (✗ 15:23 live:
    // the bare line opened root's build session); the main agent is woken in its own conversation as it is
    const lead = who === "build" ? "" : "Working process: "
    const words = a.secret ? asks.secretDoneText(a, { ...(saved ?? {}), via }) : asks.doneText(a)
    const out = await wake(who, { text: `${lead}${nodeLine.head("person-done", who)}${words}`, from: "node", confirmed: true })
    woke = out.ok ? "ok" : String(out.reason ?? "refused")
  }
  const kind = a.secret?.kind === "element-admin" && saved?.admin ? (saved.admin === "skipped" ? "adminSkipped" : saved.admin === "deferred" ? "adminDeferred" : "adminSet")
    : (a.secret?.kind === "env" || a.secret?.kind === "openai" || a.secret?.kind === "github") && saved ? "saved" : "closed"
  const tg = await asksTg.closed(ROOT, a, kind, { tail: saved?.tail ?? null }).catch((e: unknown) => String(e))
  console.log(`[node/person-asks] ${id} done (${via}) → ${who}: ${woke} · telegram: ${tg}`)
  return { woke, who, tg }
}
