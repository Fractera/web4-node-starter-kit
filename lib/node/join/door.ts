// THE INVITATION'S DOOR (node step 894-2/3; Roma 2922, 2924, 2966; the plan's «да» 2938). Public — a phone opens it with no session; it
// stands on the invitation code the browser holds (16 random bytes, `lib/node/invites.cjs`) and, to take the element, on the person's own
// sign-in (the node's sign-in element, the domain-wide cookie). It answers only the node's name and the element's name for a live code —
// never the node's composition, ports or anybody's e-mail but the person's own.
// do: 'state' — what the page shows; 'take' — the signed-in person (never the architect) becomes the element's admin: the code burns
// first, the sign-in grants the role (refused → the code lives again), the architect hears it; 'bot' — the admin's bot: the factory's
// link (the node waits for the made bot itself) or the bot the element already has; 'botState' — the page's poll while it waits.
import type { NextRequest } from "next/server"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import invites from "@/lib/node/invites.cjs"
import factory from "@/lib/node/bot-factory.cjs"
import factoryAsk from "@/lib/node/bot-factory-ask.cjs"
import asks from "@/lib/node/person-asks.cjs"
import tgMenu from "@/lib/node/tg-menu.cjs"
import elementAdmin from "@/lib/web4-items/element-admin-role.cjs"
import elementApp from "@/lib/web4-items/element-app.cjs"
import bases from "@/lib/auth/sign-in-bases.cjs"
import signIn from "@/lib/auth/sign-in-link.cjs"
import { getSession } from "@/lib/auth/get-session"
import { grantElementAdmin } from "@/lib/auth/element-admin"
import { elementName } from "@/lib/web4-items/dashboard-rows"
import { metaForLang } from "@/config/app-config"
import { sendNotice, noticeLang } from "@/lib/main-agent-cron/notice"
import { activationLink, channelState, setPersonLang } from "@/app/[lang]/(architectLayer)/architect/[item]/_agent-kit/server/telegram.cjs"
import { drainFactory, waitForMadeBot } from "@/lib/node/tg-app/factory-door"

type Lang = "en" | "ru"
type Out = { ok: true; [k: string]: unknown } | { ok: false; reason: string; status: number }
const ROOT = process.cwd()

const WORDS = {
  en: { took: "Admin: {email} — took the element by its invitation.", node: "a Fractera node" },
  ru: { took: "Администратор — {email}: принял элемент по приглашению.", node: "узел Fractera" },
} as const

function registry(): { services?: { id?: string; kind?: string; adminRole?: string }[] } {
  try { return JSON.parse(readFileSync(join(ROOT, "WEB4-ITEMS-REGISTRY", "web4-items.json"), "utf8")) } catch { return {} }
}

function nodeName(lang: Lang): string {
  try { const n = metaForLang(lang).siteName.trim(); if (n) return n } catch { /* no name */ }
  const b = bases.signInBases(ROOT) as { site: string | null }
  return b.site ? new URL(b.site).host : WORDS[lang].node
}

/** The element's bot as the page shows it: its @name and the link that admits by its code (the creator is admitted already). */
function botOf(id: string): { username: string; open: string } | null {
  const s = channelState(id) as { configured: boolean; botUsername: string | null }
  if (!s.configured || !s.botUsername) return null
  const a = activationLink(id) as { ok: boolean; url?: string }
  return { username: s.botUsername, open: a.ok && a.url ? a.url : `https://t.me/${s.botUsername}` }
}

function signInLinks(): { register: string; login: string } | null {
  const b = bases.signInBases(ROOT) as { web: string | null; webAuth: string | null }
  if (!b.web || !b.webAuth) return null
  const login = signIn.signInLink(b.webAuth, `${b.web}/join`, "user") as string
  return { login, register: login.replace(/\/login\?/, "/register?") }
}

function info(id: string, lang: Lang) {
  // Roma 2978: the invitation's own language (the page opens in it) and the node-subscription trial switch
  const s = invites.settings(ROOT, id) as { lang: string; nodeSub: boolean }
  return { name: elementName(id, lang), node: nodeName(lang), site: (tgMenu.elementSite(ROOT, id) as string | null) ?? null, lang: s.lang, nodeSub: s.nodeSub }
}

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/

export async function joinAction(req: NextRequest, body: { do?: unknown; code?: unknown; lang?: unknown; ticket?: unknown; email?: unknown; password?: unknown } | null): Promise<Out> {
  const lang: Lang = body?.lang === "ru" ? "ru" : "en"
  const what = body?.do
  const code = typeof body?.code === "string" ? body.code : ""
  const links = signInLinks()
  if (!links) return { ok: true, state: "no-domain" }
  const b = invites.byCode(ROOT, code) as { state: "open" | "taken" | "unknown"; element?: string; by?: string | null }
  if (b.state === "unknown" || !b.element) return { ok: true, state: "unknown" }
  const id = b.element
  // 904-6 (fractera.ai, Roma 3323): an APP OF ITS OWN keeps its own people — its admin is never a node account, so its page takes the
  // e-mail and the password itself (the sign-in creates the account among the app's people) and comes back with the ticket, not a session
  const own = (elementApp.appOf(id, ROOT) as string) === "own"
  const s = own ? null : await getSession(req)
  const architect = !!s && (s.roles.includes("architect") || !!s.viaMachine || !!s.viaShowcase)
  const byTicket = own && b.state === "taken" ? (invites.byTicket(ROOT, id, body?.ticket) as string | null) : null
  const email = own ? byTicket : s && !architect && !s.userId.endsWith("@agent") ? s.email : null
  const mine = b.state === "taken" && !!email && !!b.by && email.toLowerCase() === b.by.toLowerCase()

  if (b.state === "taken" && !mine) return { ok: true, state: "taken", name: elementName(id, lang) }
  if (mine) {
    // 942 (Roma 166, 168): the factory as Telegram knows it — a dead one never hands out a link («Вы не состоите в чате…»); the page says
    // so in words, the person is named on the architect's card as one who waits
    const factoryNow = async (fresh: boolean) => {
      const a = (await factoryAsk.check(ROOT, { fresh, waiter: { element: id, name: elementName(id, lang), account: email } })) as { ready: boolean; dead: unknown }
      return { factory: a.ready, factoryDown: !a.ready && !!a.dead }
    }
    if (what === "bot") {
      const have = botOf(id)
      if (have) return { ok: true, bot: have }
      const f = await factoryNow(true)
      if (f.factoryDown) return { ok: false, reason: "factory-dead", status: 409 }
      const l = factory.link(ROOT, id, { name: elementName(id, lang), by: "admin", account: email }) as { ok: boolean; url?: string; reason?: string }
      if (!l.ok) return { ok: false, reason: l.reason ?? "no-factory", status: 409 }
      waitForMadeBot(ROOT)
      return { ok: true, url: l.url }
    }
    if (what === "botState") {
      await drainFactory(ROOT).catch(() => null)
      return { ok: true, bot: botOf(id) }
    }
    const have = botOf(id)
    return { ok: true, state: "admin", ...info(id, lang), email, own, bot: have, ...(have ? { factory: true } : await factoryNow(false)) }
  }
  // the code is open
  if (what === "take") {
    if (architect) return { ok: false, reason: "architect", status: 403 }
    const ownEmail = own && typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
    const password = own && typeof body?.password === "string" ? body.password : ""
    if (own && !EMAIL.test(ownEmail)) return { ok: false, reason: "bad-email", status: 400 }
    if (own && (password.length < 8 || password.length > 200)) return { ok: false, reason: "password-length", status: 400 }
    const who = own ? ownEmail : email
    if (!who) return { ok: false, reason: "not-signed-in", status: 401 }
    const role = elementAdmin.adminRoleOf(registry(), id) as string
    if (!role) return { ok: false, reason: "no-admin-role", status: 409 }
    const t = invites.take(ROOT, code, who) as { ok: boolean; reason?: string }
    if (!t.ok) return { ok: false, reason: t.reason ?? "taken", status: 409 }
    const g = await grantElementAdmin({ email: who, role, element: id, ...(own ? { password } : {}) })
    if (!g.ok) {
      invites.untake(ROOT, id, code)
      console.log(`[node/invites] ${id}: the sign-in refused the role — ${g.reason}; the invitation lives again`)
      return { ok: false, reason: g.reason, status: 502 }
    }
    // the element's bot speaks the language the architect chose for this person
    try { setPersonLang(id, (invites.settings(ROOT, id) as { lang: string }).lang, "invite") } catch { /* the bot keeps its language */ }
    // the birth's admin card of this element, if one still waits, is answered now
    for (const a of (asks.open(ROOT) as { id: string; secret?: { kind?: string; element?: string } }[]).filter((x) => x.secret?.kind === "element-admin" && x.secret.element === id)) asks.drop(ROOT, a.id)
    const nl = noticeLang(ROOT)
    await sendNotice(ROOT, { kind: "admin", from: "build", who: elementName(id, nl), text: WORDS[nl].took.replace("{email}", who) }).catch(() => null)
    console.log(`[node/invites] ${id} (${role}): taken by its invitation — ${g.created ? "a new account" : "an existing account"} got the role${own ? " (among the app's own people)" : ""}`)
    return { ok: true, state: "admin", ...info(id, lang), email: who, own, ...(own ? { ticket: invites.issueTicket(ROOT, id) } : {}), bot: botOf(id), ...(await (async () => {
      // 942: the factory as Telegram knows it, at the moment the person becomes the admin
      const a = (await factoryAsk.check(ROOT, { waiter: { element: id, name: elementName(id, lang), account: who } })) as { ready: boolean; dead: unknown }
      return { factory: a.ready, factoryDown: !a.ready && !!a.dead }
    })()) }
  }
  if (own) return { ok: true, state: "welcome", own: true, ...info(id, lang) }
  if (architect) return { ok: true, state: "architect", name: elementName(id, lang), signIn: links }
  if (email) return { ok: true, state: "signed", ...info(id, lang), email, signIn: links }
  return { ok: true, state: "welcome", ...info(id, lang), signIn: links }
}
