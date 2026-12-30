'use strict'
// THE REQUESTS OF A NATIVE, AS THE CORE READS THEM (core step 1038-7). Roma, 2026-12-30, Telegram 6171: the dashboard is an accordion in the
// Pult's card of a native, closed by default; 6179: any element learns its own spending through the node. A native of the new tree
// (lib/web4-items/element-tree.cjs) writes down every request without a word of it and tells the sums in one form for all natives:
// GET /api/callers?from&to — everybody's, GET /api/callers/<who>?from&to — one asker's. The core reads them; it keeps no journal and counts nothing.
// - TWO PLACES. A native knows moments alone. «Today» is the day on the wall of whoever looks: `periodOf` finds its two moments by THEIR zone,
//   never by the machine's.
// - NOBODY IS WOKEN for numbers. A switched-off native shows the last answer the core heard, with the moment it was heard (`kept`).
// - An element's answer is a stranger's word: known fields alone, numbers and short lines, no more than a screen can hold.
const fs = require('node:fs')
const path = require('node:path')

const callKey = require('./element-call-key.cjs')
const zones = require('./person-zone.cjs')
const power = require('../web4-items/element-power.cjs')
const { isOwnTree } = require('../web4-items/element-tree.cjs')
const { itemDirAt } = require('../web4-items/paths.cjs')

const DAYS = { day: 1, week: 7, month: 30 } // today · seven days, today with them · thirty
const ASK_MS = 2500
const MOST_BYTES = 2_000_000
const MOST = { callers: 200, groups: 60, tools: 80, orders: 60, hands: 20, kept: 60 }
const WHO = /^[a-z0-9][a-z0-9-]{0,39}$/

// ── the moments ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const wallDay = (ms, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms))

/** The two moments of a span on the wall of `tz`: from the midnight that began its first day till now. null — an unknown span or zone. */
function periodOf(span, tz, at = Date.now()) {
  const days = Object.hasOwn(DAYS, span) ? DAYS[span] : 0
  if (!days || !zones.valid(tz)) return null
  // @person — the day on the wall of the phone that looks (wallDay), counted back by whole days; Greenwich here is the arithmetic of a date alone
  const first = new Date(Date.parse(`${wallDay(at, tz)}T00:00:00Z`) - (days - 1) * 86_400_000).toISOString().slice(0, 10)
  const from = zones.instant(`${first} 00:00`, tz)
  return Number.isFinite(from) ? { from, to: at } : null
}

// ── what a native said, and nothing more ─────────────────────────────────────────────────────────────────────────────────────────────────
const num = (x) => (Number.isFinite(x) && x > 0 ? Math.round(x) : 0)
const line = (x, max = 60) => (typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max) : '')
const moment = (x) => (typeof x === 'string' && Number.isFinite(Date.parse(x)) ? new Date(x).toISOString() : null)
const few = (x, most, form) => (Array.isArray(x) ? x.filter((i) => i && typeof i === 'object').slice(0, most).map(form) : [])
const sums = (t) => ({ requests: num(t?.requests), answered: num(t?.answered), refused: num(t?.refused), micros: num(t?.micros), unpriced: num(t?.unpriced), last: moment(t?.last) })
const payersOf = (p) => Object.fromEntries(Object.entries(p && typeof p === 'object' ? p : {}).slice(0, 5).map(([k, v]) => [line(k, 20), num(v)]))
const handOf = (h) => ({ code: line(h.code, 30), whose: line(h.whose, 20), who: line(h.who, 40), group: line(h.group), engine: line(h.engine) || null, count: num(h.count), since: moment(h.since), last: moment(h.last) })
const groupOf = (g) => ({ group: line(g.group), ...sums(g), tools: few(g.tools, MOST.tools, (t) => ({ tool: line(t.tool), ...sums(t) })) })

function told(body, who) {
  const base = { total: sums(body.total), hands: few(body.hands, MOST.hands, handOf) }
  if (!who) return { ...base, callers: few(body.callers, MOST.callers, (c) => ({ who: line(c.who, 40), ...sums(c) })) }
  const orders = few(body.orders, MOST.orders, (o) => ({ order: line(o.order, 60), ...sums(o), groups: Array.isArray(o.groups) ? o.groups.slice(0, 6).map((g) => line(g)) : [] }))
  return { ...base, payers: payersOf(body.payers), groups: few(body.groups, MOST.groups, groupOf), orders, moreOrders: Math.max(0, (Array.isArray(body.orders) ? body.orders.length : 0) - orders.length) }
}

// ── the element ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const entriesOf = (root) => {
  try { const r = JSON.parse(fs.readFileSync(path.join(/* turbopackIgnore: true */ root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')); return Array.isArray(r.services) ? r.services : [] } catch { return [] }
}
const stands = (root, e) => isOwnTree(itemDirAt(root, e.id, e.kind))

/** Every element of this node that writes down its requests. */
const natives = (root) => entriesOf(root).filter((e) => e && WHO.test(String(e.id)) && stands(root, e))

/** Its answer by the machine's loopback, or null: no door, no key, silence, a refusal, something that is no answer. */
async function ask(root, e, road) {
  const key = Number(e.port) > 0 ? callKey.keyFor(e.id, { root }) : ''
  if (!key) return null
  try {
    const r = await fetch(`http://127.0.0.1:${Number(e.port)}${road}`, { headers: { 'x-node-key': key }, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(ASK_MS) })
    if (!r.ok) return null
    const text = await r.text(), body = text.length > MOST_BYTES ? null : JSON.parse(text)
    return body && body.ok === true ? body : null
  } catch { return null }
}

// ── the last answer, for a native that is off ────────────────────────────────────────────────────────────────────────────────────────────
const keptFile = (root, id) => path.join(/* turbopackIgnore: true */ root, 'data', 'node', 'requests', `${id}.json`)
const keptAll = (root, id) => { try { const k = JSON.parse(fs.readFileSync(keptFile(root, id), 'utf8')); return k && typeof k === 'object' ? k : {} } catch { return {} } }
const keptKey = (who, span) => `${who ?? ''}|${span}`

function keep(root, id, key, value) {
  try {
    const file = keptFile(root, id), all = { ...keptAll(root, id), [key]: value }
    const newest = Object.entries(all).sort((a, b) => (b[1]?.at ?? 0) - (a[1]?.at ?? 0)).slice(0, MOST.kept)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    const aside = `${file}.${process.pid}.${Math.random().toString(36).slice(2, 8)}`
    fs.writeFileSync(aside, JSON.stringify(Object.fromEntries(newest)))
    fs.renameSync(aside, file)
  } catch { /* a full disk loses the memory of the last answer, never the answer */ }
}

/**
 * What was asked of a native in a span of whoever looks: everybody's (`who` null) or one asker's.
 * `{ ok: true, span, from, to, at, kept, off, total, hands, callers | groups, orders, payers }` · `kept`: the last answer heard, `at` its moment ·
 * `{ ok: false, reason }`: no-requests (it writes none down), bad-span, bad-who, off (and never heard), silent.
 * @param {string} root @param {string} id @param {{ who?: string | null, span?: string, tz?: string, at?: number }} [o]
 */
async function read(root, id, { who = null, span = 'day', tz = 'UTC', at = Date.now() } = {}) {
  const e = natives(root).find((x) => x.id === id)
  if (!e) return { ok: false, reason: 'no-requests' }
  if (who !== null && !WHO.test(String(who))) return { ok: false, reason: 'bad-who' }
  const p = periodOf(span, tz, at)
  if (!p) return { ok: false, reason: 'bad-span' }
  const off = Boolean(power.offOf(e)), key = keptKey(who, span)
  const body = off ? null : await ask(root, e, `/api/callers${who ? `/${who}` : ''}?from=${p.from}&to=${p.to}`)
  if (body) {
    const said = { from: p.from, to: p.to, at, ...told(body, who) }
    keep(root, id, key, said)
    return { ok: true, span, kept: false, off: false, ...said }
  }
  const had = keptAll(root, id)[key]
  return had ? { ok: true, span, kept: true, off, ...had } : { ok: false, reason: off ? 'off' : 'silent' }
}

/** What a native's services say of one asker: `{ [engine]: { service, page } }` — the name of the service and its page of keys and money. */
async function services(root, id, who) {
  const e = natives(root).find((x) => x.id === id)
  const body = e && WHO.test(String(who)) && !power.offOf(e) ? await ask(root, e, `/api/callers/${who}/access`) : null
  const page = (u) => { try { const x = new URL(String(u)); return x.protocol === 'https:' ? x.href : null } catch { return null } }
  return Object.fromEntries(few(body?.engines, MOST.groups, (x) => [line(x.engine), { service: line(x.service), page: page(x.page) }]))
}

/**
 * What ONE asker's requests cost at every native of the node, between two moments: an element asks for itself with its own key.
 * A native that is off or silent is NAMED, never left out of the sum in silence.
 */
async function spent(root, who, { from, to }) {
  if (!WHO.test(String(who))) return { ok: false, reason: 'bad-who' }
  if (!Number.isFinite(from) || !Number.isFinite(to) || from >= to) return { ok: false, reason: 'bad-period' }
  const heard = await Promise.all(natives(root).filter((e) => e.id !== who).map(async (e) => {
    if (power.offOf(e)) return { id: e.id, why: 'off' }
    const body = await ask(root, e, `/api/callers/${who}?from=${from}&to=${to}`)
    return body ? { id: e.id, ...told(body, who) } : { id: e.id, why: 'silent' }
  }))
  const said = heard.filter((x) => x.total), total = { requests: 0, answered: 0, refused: 0, micros: 0, unpriced: 0 }, payers = {}
  for (const x of said) {
    for (const k of Object.keys(total)) total[k] += x.total[k]
    for (const [k, v] of Object.entries(x.payers)) payers[k] = (payers[k] ?? 0) + v
  }
  return {
    ok: true, who, from: new Date(from).toISOString(), to: new Date(to).toISOString(), total, payers,
    natives: said.filter((x) => x.total.requests).sort((a, b) => b.total.micros - a.total.micros || b.total.requests - a.total.requests),
    silent: heard.filter((x) => x.why),
  }
}

module.exports = { natives, periodOf, read, services, spent, SPANS: Object.keys(DAYS) }
