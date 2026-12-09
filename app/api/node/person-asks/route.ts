// @api list the main agent action requests and confirm one done
import { NextRequest, NextResponse } from "next/server"
import { actsFor, callerOf, refusal, type Caller } from "@/lib/node/caller"

import { requireRoles } from "@/lib/auth/require-roles"
import { isTemporaryPublicAddress } from "@/lib/auth/temporary-address"
import { elementName } from "@/lib/web4-items/dashboard-rows"
import asks from "@/lib/node/person-asks.cjs"
import asksTg from "@/lib/node/person-asks-telegram.cjs"
import { closeAsk, knownElement as known, saveSecret, type Ask, type Saved } from "@/lib/node/person-secret-save"
import mainChannel from "@/lib/node/main-channel.cjs"
import startCards from "@/lib/node/start-cards.cjs"
import buildNotice from "@/lib/node/tg-build-notice.cjs"
import botFactory from "@/lib/node/bot-factory.cjs"
import factoryAsk from "@/lib/node/bot-factory-ask.cjs"
import { factoryRevived } from "@/lib/node/tg-app/factory-door"
import { sweepBots } from "@/lib/node/bot-sweep"
import { fileAction } from "@/lib/node/person-ask-files"
import vault from "@/lib/node/caller-vault.cjs"
import { elementPassport } from "@/lib/a2a/element-passport"
import cardCancel from "@/lib/node/card-cancel.cjs"
import nodeLine from "@/lib/agent-kit/node-line.cjs"

// ДЕЙСТВИЕ ЧЕЛОВЕКА (узел, шаг 761-16). GET — открытые запросы (главного агента — `npm run ask-person` ядра; агента элемента — его
// `npm run ask-person`, 761-16d), их показывает окно внизу каждой страницы пульта с именем элемента; POST `{ id }` — человек нажал
// «Готово»: запрос закрывается один раз, просыпается ТОТ, кто просил (главный агент или агент элемента), строкой узла `person-done`.
// Ворота человека — architect/admin; на временном адресе — пусто и отказ. Агент элемента приходит с ключом узла (`X-Node-Key`, как
// `tell-core`): POST `{ from, text, href?, why?, hint? }` ставит запрос, `{ from, drop }` снимает свой, `{ from, list: true }` — свои.
export const dynamic = "force-dynamic"

const ROOT = process.cwd()
const noStore = { headers: { "Cache-Control": "no-store" } }

const str = (v: unknown): string | null => (typeof v === "string" ? v : null)
const lang2 = (req: NextRequest): "en" | "ru" => (req.nextUrl.searchParams.get("lang") === "ru" ? "ru" : "en")

export async function GET(req: NextRequest) {
  if (isTemporaryPublicAddress(req)) return NextResponse.json({ ok: true, asks: [] }, noStore)
  const denied = await requireRoles(req, ["architect", "admin"])
  if (denied) return denied
  const lang = lang2(req)
  // 894-6, 899-3: the four actions to start (the factory once the node's bot is connected) — their cards wait here too (once; nothing when it is there)
  await startCards.ensureStartCards(ROOT).catch(() => null)
  // 902-6: the panel asks — the network is there; a stuck «идёт сборка» button or result is set again (at most once a minute)
  void buildNotice.heal(ROOT).catch(() => null)
  const list = (asks.cards(ROOT) as (Ask & { action?: string; report?: string; claimedAt?: string | null; again?: string | null; check?: string; answer?: boolean; reply?: string; files?: { name: string; type: string; size: number }[] })[]).map(({ id, text, href, why, hint, copy, by, secret, signin, action, report, at, claimedAt, again, check, answer, reply, files }) => ({
    // 893-7: a claimed card shows «Проверяю…», the asker's «again» its words
    claimedAt: claimedAt ?? null, again: again ?? null,
    // 901-2: a card that takes the person's text answer, and what they wrote last (shown again in the field)
    answer: answer === true, reply: answer === true ? reply ?? null : null,
    // 901-5: the files attached to the answer (names only — the bytes stay on the node)
    files: answer === true && Array.isArray(files) ? files.map((f) => ({ name: f.name, type: f.type, size: f.size })) : [],
    // 902-2: the zone card — the window fills in the device's zone
    zone: check === "zone",
    // 761-16e: a request without a page opens the asking element's page («Открыть» in the beacon), the main agent's — none
    id, text, href: href ?? (by && by !== "build" ? `/${lang}/${by}` : null), why, hint: hint ?? null, copy: copy ?? null, at, by: by ?? "build", byName: by && by !== "build" ? elementName(by, lang) : null,
    // 899-2: the factory card takes its token here too — the same save as the Pult's window (one field, «Сохранить»)
    // 929: an element's OpenAI key names that element by its name in the window
    secret: secret ? { ...secret, ...((secret.kind === "openai" || secret.kind === "github") && secret.element ? { elementName: elementName(secret.element, lang) } : {}) } : (check === "factory" ? { kind: "bot-factory", where: "https://t.me/BotFather?text=%2Fnewbot" } : null),
    // 877-3: a creator report waiting for «Отправить» / «Не отправлять» — its file name; the text comes from /api/node/creator-report
    report: by === "build" && report ? report : null,
    // 777: a sign-in request — the window builds its link with the node's one builder
    signin: signin === "architect" ? "architect" : null,
    // 781-5: a request whose button does the act (the autostart)
    action: action === "autostart" ? "autostart" : null,
  }))
  // 781-4: the main agent's channel rides the same poll — the panel's red band shows it only in trouble (deaf, healing, failed).
  const h = mainChannel.health(ROOT, "build")
  // 899-2: whether the node already has its bot factory — the home's third action says «it is there» instead of «connect the bot first»
  // 942: as Telegram knows it (a short-kept answer: a poll costs a file read) — a dead factory leaves the books and its card names it
  const factoryReady = ((await factoryAsk.check(ROOT).catch(() => botFactory.state(ROOT))) as { ready: boolean }).ready
  // 942-2: every bot of the node, as Telegram knows it (short-kept answers) — a dead one is retired and said once
  await sweepBots(ROOT).catch(() => null)
  return NextResponse.json({ ok: true, asks: list, channel: mainChannel.trouble(h) ? h : null, factoryReady }, noStore)
}

/** An element agent's own requests: put, drop or list — with the node key and its id (761-16d). */
async function fromElement(req: NextRequest, caller: Caller) {
  let body: { from?: unknown; text?: unknown; href?: unknown; why?: unknown; hint?: unknown; copy?: unknown; copyText?: unknown; secret?: unknown; drop?: unknown; done?: unknown; again?: unknown; why_again?: unknown; list?: unknown; answer?: unknown }
  try { body = await req.json() } catch { return NextResponse.json({ ok: false, reason: "invalid JSON" }, { status: 400, ...noStore }) }
  const from = typeof body.from === "string" ? body.from.trim() : ""
  if (from === "build" || !known(from)) return NextResponse.json({ ok: false, reason: "from must be an element of this node" }, { status: 400, ...noStore })
  // 818-7a (817 H6): an element's own key puts, lists and closes only its own requests — a key for ANOTHER element's account is never
  // asked of the person in its name; the node key — for any.
  if (!actsFor(caller, from)) {
    const r = refusal(caller)
    return NextResponse.json({ ok: false, reason: r.reason }, { status: r.status, ...noStore })
  }
  if (body.list === true) return NextResponse.json({ ok: true, asks: (asks.cards(ROOT) as Ask[]).filter((a) => a.by === from) }, noStore)
  // 761-16b: the person answered «Готово · <id>» in Telegram and the element's running agent got it — it closes its own request, no wake
  if (typeof body.done === "string") {
    // 881-3: a payer's window (`market`) closes only through the core's check of the payment (`closeAsk`), never by its asker's word
    const mine = (asks.open(ROOT) as (Ask & { market?: string })[]).some((a) => a.id === body.done && a.by === from && a.secret?.kind !== "env" && a.secret?.kind !== "openai" && !a.market)
    const out = mine ? (asks.done(ROOT, body.done) as Ask | null) : null
    return NextResponse.json({ ok: true, done: !!out, ...(out ? {} : { already: true }) }, noStore)
  }
  // 893-3: the element checked a claimed card and the act is NOT done — the card shows its words and waits again
  if (typeof body.again === "string") {
    const mine = (asks.open(ROOT) as Ask[]).some((a) => a.id === body.again && a.by === from)
    const out = mine ? asks.again(ROOT, body.again, str(body.why_again)) : null
    return NextResponse.json({ ok: !!out, ...(out ? {} : { reason: "no open request of yours with this id" }) }, { status: out ? 200 : 404, ...noStore })
  }
  if (typeof body.drop === "string") {
    const mine = (asks.open(ROOT) as Ask[]).some((a) => a.id === body.drop && a.by === from)
    const out = mine ? asks.drop(ROOT, body.drop) : null
    return NextResponse.json({ ok: !!out, ...(out ? {} : { reason: "no open request of yours with this id" }) }, { status: out ? 200 : 404, ...noStore })
  }
  try {
    // 768: `secret: { name, where? }` — a key of this element's own account, typed by the person in the window; refused names say why
    const secret = body.secret && typeof body.secret === "object" ? { ...(body.secret as Record<string, unknown>), kind: "env" } : null
    // 920-4: a key for a native this element pays with its own key — only a name that native's card declares with payer caller
    const raw = (body.secret && typeof body.secret === "object" ? body.secret : {}) as Record<string, unknown>
    const target = typeof raw.for === "string" && raw.for.trim() ? raw.for.trim() : null
    if (target) {
      const why = vault.forRefusal({ ext: elementPassport(target)?.ext ?? null, native: target, asker: from, name: typeof raw.name === "string" ? raw.name.trim() : "" }) as string | null
      if (why) return NextResponse.json({ ok: false, reason: `person-asks: ${why}` }, { status: 400, ...noStore })
    }
    // 901-5 (Roma 3152: «не только для узла но и для кастомного элемента и нативного»): an element's card may take the person's answer —
    // text, voice, files; the files lie in ITS data (data/services/<id>/person-files), which its agent reads
    const a = asks.add(ROOT, { text: body.text, href: str(body.href), why: str(body.why), hint: str(body.hint), copy: str(body.copyText) ?? str(body.copy), literal: str(body.copyText) != null, by: from, secret, answer: body.answer === true && !secret }) as Ask & { answer?: boolean }
    const t = await asksTg.announce(ROOT, a, elementName(from, "ru"))
    if (t.sent) asks.setTg(ROOT, a.id, { via: t.via, sent: t.sent })
    console.log(`[node/person-asks] ${from} put ${a.id}; telegram: ${t.detail}`)
    return NextResponse.json({ ok: true, id: a.id, telegram: t.sent > 0, answer: a.answer === true }, noStore)
  } catch (e) {
    return NextResponse.json({ ok: false, reason: e instanceof Error ? e.message : String(e) }, { status: 400, ...noStore })
  }
}

export async function POST(req: NextRequest) {
  const key = req.headers.get("x-node-key")
  if (key) {
    const caller = callerOf(req.headers)
    if (!caller) return NextResponse.json({ ok: false, reason: refusal(null).reason }, { status: 401, ...noStore })
    return fromElement(req, caller)
  }
  if (isTemporaryPublicAddress(req)) return NextResponse.json({ ok: false, reason: "temporary address" }, { status: 403, ...noStore })
  const denied = await requireRoles(req, ["architect", "admin"])
  if (denied) return denied
  let body: { id?: unknown; secret?: unknown; admin?: unknown; skip?: unknown; defer?: unknown; reply?: unknown; attach?: unknown; unattach?: unknown; cancel?: unknown }
  try { body = await req.json() } catch { return NextResponse.json({ ok: false, reason: "invalid JSON" }, { status: 400, ...noStore }) }
  const id = typeof body.id === "string" && /^[a-f0-9]{8}$/.test(body.id) ? body.id : null
  if (!id) return NextResponse.json({ ok: false, reason: "id required" }, { status: 400, ...noStore })
  // 940-2 (Roma 119/121): «Отменить» — the same act as the Pult's (lib/node/card-cancel.cjs)
  if (body.cancel === true) {
    const wake = (globalThis as { __web4AgentWake?: (s: string, o: Record<string, unknown>) => Promise<{ ok: boolean }> }).__web4AgentWake ?? null
    const r = (await cardCancel.cancel(ROOT, id, { head: (k: string, w: string) => nodeLine.head(k, w), wake })) as { ok: boolean; reason?: string; who?: string; told?: string }
    console.log(`[node/person-asks] ${id} cancelled (window) → ${r.ok ? `${r.who}: ${r.told}` : r.reason}`)
    return r.ok ? NextResponse.json({ ok: true }, noStore) : NextResponse.json({ ok: false, reason: r.reason }, { status: r.reason === "gone" ? 410 : 409, ...noStore })
  }
  // 901-5: a file attached to an answer card in the panel, or taken back — the card stays open
  if (body.attach !== undefined || body.unattach !== undefined) {
    const out = fileAction(id, body)
    return out.ok ? NextResponse.json(out, noStore) : NextResponse.json({ ok: false, reason: out.reason }, { status: out.status, ...noStore })
  }
  // 768: an element's key typed in the window — written into ITS key file, its process restarted, then the request closes as «Готово»
  // (the same road as the Telegram form, `lib/node/person-secret-save.ts`).
  let saved: Saved | null = null
  const pending = (asks.open(ROOT) as Ask[]).find((x) => x.id === id) ?? null
  if (pending?.secret?.kind === "env" || pending?.secret?.kind === "openai") {
    const r = await saveSecret(pending, body.secret)
    if (!r.ok) return NextResponse.json({ ok: false, reason: r.reason }, { status: r.status, ...noStore })
    saved = r.saved
  }
  // 899-2: the factory's token typed in the panel — only the architect; the node checks it with Telegram, switches management on and keeps
  // it (`lib/node/bot-factory.cjs` save); the card then closes by its own check
  if ((pending as (Ask & { check?: string }) | null)?.check === "factory") {
    const onlyArchitect = await requireRoles(req, ["architect"])
    if (onlyArchitect) return onlyArchitect
    const r = (await botFactory.save(ROOT, typeof body.secret === "string" ? body.secret : "")) as { ok: boolean; reason?: string; username?: string; waited?: { name: string; account: string | null }[] }
    if (!r.ok) return NextResponse.json({ ok: false, reason: r.reason ?? "refused" }, { status: 409, ...noStore })
    await factoryRevived(ROOT, r.username ?? "", r.waited).catch(() => null)
  }
  // 778-3: a newborn element's admin — only the architect names one (the sign-in's own counterweight, 778-2: a project admin may not
  // give an element-admin role); `admin: { email, password? }` goes straight to the sign-in, `skip: true` sends nothing.
  if (pending?.secret?.kind === "element-admin") {
    const onlyArchitect = await requireRoles(req, ["architect"])
    if (onlyArchitect) return onlyArchitect
    const r = await saveSecret(pending, body.admin, { skip: body.skip === true, defer: body.defer === true })
    if (!r.ok) return NextResponse.json({ ok: false, reason: r.reason }, { status: r.status, ...noStore })
    saved = r.saved
  }
  // 901-2: an answer card — the person's text is kept before the press claims it (the asker's wake line carries it); empty is refused
  if ((pending as (Ask & { answer?: boolean }) | null)?.answer === true && !asks.reply(ROOT, id, body.reply)) {
    return NextResponse.json({ ok: false, reason: "answer-empty" }, { status: 400, ...noStore })
  }
  const out = await closeAsk(id, { saved, via: "window" })
  if (!out) return NextResponse.json({ ok: true, already: true }, noStore)
  if ("notYet" in out) return NextResponse.json({ ok: false, reason: out.notYet, ...("reason" in out && out.reason ? { detail: out.reason } : {}) }, { status: 409, ...noStore })
  const { woke, who } = out
  // 893-3: `claimed` — the card stays «Проверяю…» until the asker's verdict
  return NextResponse.json({ ok: true, woke, who, ...("claimed" in out ? { claimed: true } : {}), ...("paid" in out && out.paid ? { paid: true } : {}), ...(saved ? { saved: true, restarted: saved.restarted, ...(saved.admin ? { admin: saved.admin } : {}) } : {}) }, noStore)
}
