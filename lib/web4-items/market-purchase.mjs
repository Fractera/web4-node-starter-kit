// THE PURCHASE OF STARTERS (core step 862-3; the standard: skill `marketplace`, references/store-contract-v1.md §2, v1.2, v1.5). The client
// element «Маркетплейс» never calls the store: its «Оплатить» comes to the core's door, the core signs the store's purchase with the node's
// identity and keeps the order in its own records (data/node/market/orders.jsonl, outside git — the client's «Покупки» read them first).
// A free cart is paid at once → the install may start. A priced cart gets the store's Checkout link → the PAYER's window (`person-asks`,
// by the client) with the starters, the total, «вы покупаете для всего проекта» and the consent line. The core pulls the status; nothing
// waits for a push (a closed lid has no door). The install of a paid starter runs detached from the core's processes
// (`scripts/spawn-free.mjs` → `npm run market -- install`), its log is the state the door reads back. Money never passes through the node.
// 881-2 (round 1 on aifa.dev, 2026-12-01: a $7 order came with no Checkout link, the core recorded it and gave a bare 502, and the next
// press met 409 for that UNPAID order — the buyer was stuck for good, nobody saw why): every failed store call is one line of
// data/node/market/journal.jsonl with the store's own words; only a payable or a paid order is recorded; a held unpaid order raises the
// payer's window again from the store's status (never a second window for the same order); `replaces` (v1.5) closes the old order's
// window; every answer carries `say` — one sentence for the person — and `panel`, where the window waits. The client never words a status.
// 881-3: the payer pays from the phone — the window goes to Telegram too (the asker's bot, else the main one) with the Checkout link, and
// its «Готово» is checked by the core with the store (`payerDone`): not paid → the window stays; paid → the install starts. No agent is
// woken for it — a model session per purchase was the old road (law 879: repeated work moves to scripts).
// 881-6 (round 2 on aifa.dev, 2026-12-01: the money went all the way, the person could not follow it): the client gets `checkoutUrl` and
// opens Stripe from the cart; its `returnUrl` (a page on this node's own hosts) goes to the store for «Вернуться в проект» (v1.5.1); the
// first moment the node SEES a payment — the client's poll, the return, «Готово», the Telegram check — the window closes, Telegram hears
// «Оплата получена», the install starts (`settlePaid`, once per order). No timer anywhere: the store marks paid only when asked.
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { storeCall } from './store-call.mjs'
import { nodeNames } from '../hosting/hostnames.mjs'

const require = createRequire(import.meta.url)
const SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/
const ORDER = /^ord-[0-9a-f]{24}$/

export const ordersFile = (root) => join(root, 'data', 'node', 'market', 'orders.jsonl')
export const journalFile = (root) => join(root, 'data', 'node', 'market', 'journal.jsonl')

/** The node's own records of orders, the newest state of each order last written → [{ order, at, paid, total, items, by, … }]. */
export function readOrders(root) {
  const f = ordersFile(root)
  if (!existsSync(f)) return []
  const byOrder = new Map()
  for (const line of readFileSync(f, 'utf8').split('\n')) {
    if (!line.trim()) continue
    try { const r = JSON.parse(line); if (r?.order) byOrder.set(r.order, { ...(byOrder.get(r.order) ?? {}), ...r }) } catch { /* a torn line */ }
  }
  return [...byOrder.values()].sort((a, b) => String(b.at).localeCompare(String(a.at)))
}

function record(root, rec) {
  mkdirSync(join(root, 'data', 'node', 'market'), { recursive: true })
  appendFileSync(ordersFile(root), JSON.stringify({ ...rec, at: rec.at ?? new Date().toISOString() }) + '\n', 'utf8')
}

const cut = (v, n) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null)

/**
 * 881-2: one line per failed store call — the door, the store's HTTP status, its `error` and `reason` verbatim (Stripe's words included),
 * the order and the cart when known; never a key or a payer's data (the store sends none). Also one line in the core's error log.
 * @param {string} root
 * @param {{ door: string, status?: number, body?: any, order?: string | null, cart?: string[] | null, note?: string | null }} o
 */
export function journal(root, { door, status = 0, body = null, order = null, cart = null, note = null }) {
  const line = { at: new Date().toISOString(), door, status: Number(status) || 0, error: cut(body?.error, 160), reason: cut(body?.reason ?? body?.message, 300), ...(order ? { order } : {}), ...(cart?.length ? { cart } : {}), ...(note ? { note } : {}) }
  try {
    mkdirSync(join(root, 'data', 'node', 'market'), { recursive: true })
    appendFileSync(journalFile(root), JSON.stringify(line) + '\n', 'utf8')
  } catch { /* the journal never breaks the answer */ }
  console.error(`[market] ${door} ${line.status}${line.error ? ` ${line.error}` : ''}${line.reason ? ` — ${line.reason}` : ''}${order ? ` · ${order}` : ''}${note ? ` · ${note}` : ''}`)
  return line
}

const money = ({ amount, currency } = {}, lang) => {
  const n = Number(amount) || 0
  if (!n) return lang === 'en' ? 'free' : 'бесплатно'
  return `${n.toFixed(2)} ${currency || 'USD'}`
}

// 881-2: the one sentence the client shows — never a raw status or reason (round 1, remark 2: «Ядро ещё не подтвердило: pending»)
const SAY = {
  ru: {
    paid: 'Готово — стартер ставится в проект.',
    awaiting: 'Откройте оплату Stripe. После оплаты стартер установится сам; окно оплаты ждёт и внизу панели проекта, и в Telegram.',
    already: 'Уже куплено — ставлю заново, без оплаты.',
    unavailable: 'Магазин не дал ссылку на оплату. Это записано в журнал узла — попробуйте позже.',
    store: 'Магазин сейчас не ответил как нужно. Это записано в журнал узла — попробуйте позже.',
    open: 'Ждём оплату: окно оплаты внизу панели проекта и в Telegram.',
    replaced: 'Этот заказ заменён новым — оплачивайте новый.',
    expired: 'Срок оплаты истёк — нажмите «Оплатить» ещё раз.',
    cart: 'В корзине должны быть от 1 до 20 разных стартеров.',
    consent: 'Нужно согласие: стартер передаётся сразу, возврата нет, кроме случаев, когда этого требует закон.',
    return: 'Адрес возврата не принадлежит этому проекту — покупка не отправлена.',
  },
  en: {
    paid: 'Done — the starter is being installed in the project.',
    awaiting: 'Open the Stripe payment. After paying the starter installs by itself; the payment window also waits at the bottom of the project panel and in Telegram.',
    already: 'Already bought — installing it again, no payment.',
    unavailable: 'The store gave no payment link. It is written in the node\'s journal — try again later.',
    store: 'The store did not answer as it should. It is written in the node\'s journal — try again later.',
    open: 'Waiting for the payment: the payment window is at the bottom of the project panel and in Telegram.',
    replaced: 'This order was replaced by a new one — pay the new one.',
    expired: 'The payment time is over — press «Pay» again.',
    cart: 'The cart takes 1 to 20 different starters.',
    consent: 'Consent is needed: the starter is delivered at once, no refund unless the law requires it.',
    return: 'The return address does not belong to this project — the purchase was not sent.',
  },
}

/** Where the person's panel answers (its own domain, else this computer) — the payer's window waits at the bottom of every page. */
export function panelOf(root, lang = 'ru') {
  try { return `${require('../node/person-asks-telegram.cjs').origin(root).base}/${lang === 'en' ? 'en' : 'ru'}` } catch { return null }
}

const reply = (root, lang, key, o) => ({ ...o, say: (SAY[lang] ?? SAY.ru)[key], panel: panelOf(root, lang) })

/** The default hands of the windows and their Telegram twin; a test passes its own. */
function hands(io = {}) {
  const asks = require('../node/person-asks.cjs')
  const tg = () => require('../node/person-asks-telegram.cjs')
  return {
    add: io.add ?? asks.add, open: io.open ?? asks.open, drop: io.drop ?? asks.drop, setTg: io.setTg ?? asks.setTg,
    announce: io.announce ?? ((root, a, name) => tg().announce(root, a, name)), closed: io.closed ?? ((root, a, kind) => tg().closed(root, a, kind)),
    done: io.done ?? asks.done, install: io.install ?? startInstall,
  }
}

// 910-8 (fractera.ai's report, 2026-12-05, Telegram 3802 §3: «a bought third-party starter can read the core's .env.local … on a home
// computer»): a node without the wall (lib/hosting/element-wall.cjs — every element is one OS user there) says it before a starter is bought,
// and names the safer place. On a server behind the wall the line is not said.
function noWallLine(root, lang, wall = null) {
  let on = wall
  if (on === null) { try { on = require('../hosting/element-wall.cjs').wallOn(root) } catch { on = false } }
  if (on) return ''
  return lang === 'en'
    ? ' This computer has no wall between elements: a starter\'s code can read the node\'s keys. Install starters only of authors you trust; for the others — a dedicated server.'
    : ' На этом компьютере нет стены между элементами: код стартера может прочитать ключи узла. Ставьте стартеры только тех авторов, кому доверяете; для остальных — выделенный сервер.'
}

// 920-8 (Roma, Telegram 4202, «Да» 4208: «мы можем это сделать фиксированным блоком по информации потому что абсолютно любой элемент который
// попадёт в Маркетплейс будет причинён таким же правилам»): one fixed block, the same for every starter — the same words stand on the
// store's card (standard v1.6) and in the client «Маркетплейс». Never a per-starter promise: the rules of the caller standard (step 920).
export const STARTER_RULES = {
  ru: 'Стартер ставится в проект один раз и служит всем его элементам. За внешние сервисы каждый элемент платит сам, своим ключом, и видит только свою историю.',
  en: 'A starter is installed in the project once and serves all its elements. Each element pays for outside services itself, with its own key, and sees only its own history.',
}

const starters = (n, lang) => {
  if (lang === 'en') return `${n} starter${n === 1 ? '' : 's'}`
  const d = n % 10, h = n % 100
  return `${n} ${d === 1 && h !== 11 ? 'стартер' : d >= 2 && d <= 4 && (h < 12 || h > 14) ? 'стартера' : 'стартеров'}`
}

/** The payer's window for a priced order — the words of the standard §2/§7 and the fixed block (920-8) in the person's language. A long
 * cart is named by its count, so the window's 400 characters always keep the total, the block and the consent line. */
export function payerWindow(root, { order, items, total, checkoutUrl, by, lang = 'ru', add = require('../node/person-asks.cjs').add, wall = null }) {
  const say = (names) => lang === 'en'
    ? `Pay for the starters: ${names} — ${money(total, 'en')} in total. You buy them for the whole project. ${STARTER_RULES.en} A starter is delivered at once; no refund unless the law requires it. After paying it installs by itself.`
    : `Оплатите стартеры: ${names} — итого ${money(total, 'ru')}. Вы покупаете для всего проекта. ${STARTER_RULES.ru} Стартер передаётся сразу; возврата нет, кроме случаев, когда этого требует закон. После оплаты он установится сам.`
  const full = say(items.map((x) => x.name || x.slug).join(', '))
  const text = full.length <= 400 ? full : say(starters(items.length, lang))
  const item = add(root, {
    text: text.slice(0, 400),
    href: checkoutUrl,
    by,
    why: (lang === 'en' ? 'Only the payer pays: the page is Fractera\'s Stripe Checkout, the node never sees the card.' : 'Платит только плательщик: страница — Stripe Checkout Fractera, узел карту не видит.') + noWallLine(root, lang, wall),
    hint: lang === 'en' ? `Order ${order}. After paying press «Готово» — the node checks the payment itself.` : `Заказ ${order}. После оплаты нажмите «Готово» — узел сам проверит оплату.`,
    market: order,
  })
  return item?.id ?? null
}

/** 881-2: one window per order — the order's window still open is returned as it is; otherwise a new one is put and recorded.
 * 881-3: a new window also goes to Telegram (the asker's bot, else the main one) — the Checkout link opens on the phone. */
async function raiseWindow(root, { order, items, total, checkoutUrl, by, lang, name, io }) {
  const held = readOrders(root).find((o) => o.order === order)
  if (held?.window && io.open(root).some((a) => a.id === held.window)) return held.window
  const window = payerWindow(root, { order, items, total, checkoutUrl, by, lang, add: io.add })
  record(root, { order, window })
  const a = io.open(root).find((x) => x.id === window)
  if (a) {
    const t = await Promise.resolve(io.announce(root, a, name ?? null)).catch((e) => ({ sent: 0, detail: String(e?.message ?? e) }))
    if (t?.sent) io.setTg(root, a.id, { via: t.via, sent: t.sent })
    else journal(root, { door: 'telegram', note: `the payer's window ${a.id} did not reach Telegram: ${t?.detail ?? 'no answer'}`, order })
  }
  return window
}

/** 881-2 (v1.5 `replaces`): the old unpaid order is closed in the node's records and its open window is taken back. */
async function closeReplaced(root, old, by, io) {
  const held = readOrders(root).find((o) => o.order === old)
  record(root, { order: old, replacedBy: by })
  if (!held?.window) return
  const a = io.open(root).find((x) => x.id === held.window)
  if (a && io.drop(root, a.id)) await Promise.resolve(io.closed(root, a, 'dropped')).catch(() => null)
}

/**
 * 888-4 (round 2 on aifa.dev, R2-6: a second pass of the buying test needed the store's base cleaned by hand): a TEST order of this node
 * is forgotten by the store's signed door `reset-test-order` (standard v1.5.2 §9; its `forget` is another door — a node's messages and bookmarks) — its rows and its archive copy go there, its journal line stays; here the
 * records keep `forgotten`, so «Покупки» hide it, and its open payer's window is taken back. A live order is refused here when the node
 * saw its live Checkout link, and by the store always (403 `live-order`). No timer: the person's or an agent's command, once.
 */
export async function resetTestOrder(root, order, { base, io: given } = {}) {
  if (!ORDER.test(order ?? '')) return { ok: false, status: 400, reason: 'order' }
  const held = readOrders(root).find((o) => o.order === order)
  if (/cs_live_/.test(String(held?.checkoutUrl ?? ''))) return { ok: false, status: 403, reason: 'live-order' }
  const r = await storeCall(root, 'reset-test-order', { order }, { base })
  if (r.status !== 200 || r.body?.forgotten !== true) {
    journal(root, { door: 'reset-test-order', status: r.status, body: r.body, order })
    return { ok: false, status: r.status || 502, reason: cut(r.body?.error, 160) ?? 'store', store: cut(r.body?.reason, 300) }
  }
  record(root, { order, forgotten: new Date().toISOString() })
  if (held?.window) {
    const io = hands(given ?? {})
    const a = io.open(root).find((x) => x.id === held.window)
    if (a && io.drop(root, a.id)) await Promise.resolve(io.closed(root, a, 'dropped')).catch(() => null)
  }
  return { ok: true, order }
}

/** 881-6: the client's `returnUrl` — https, no user or password, at most 500 characters, on one of THIS node's own hosts (its zone, its
 * elements' names, their own domains) — or null. The store never fetches it; the signature proves the node sent it. */
export function cleanReturnUrl(root, v) {
  if (typeof v !== 'string' || !v || v.length > 500) return null
  let u
  try { u = new URL(v) } catch { return null }
  if (u.protocol !== 'https:' || u.username || u.password) return null
  const hosts = new Set((nodeNames({ root }).rows ?? []).map((r) => r.host))
  return hosts.has(u.hostname.toLowerCase()) ? u.href : null
}

const httpsOrNull = (v) => { try { const u = new URL(v ?? ''); return u.protocol === 'https:' ? u.href : null } catch { return null } }
const itemsOf = (b) => (Array.isArray(b?.items) ? b.items : Array.isArray(b?.starters) ? b.starters : []).map((x) => ({ slug: x.slug, name: x.name ?? x.slug, tag: x.tag ?? null }))

/** The store's §3 for one order, signed → { ok, paid, status, checkoutUrl, replacedBy, items, total } | { ok: false, status, body }. */
async function askOrder(root, order, base) {
  const r = await storeCall(root, 'order', { order }, base ? { base } : {})
  if (r.status !== 200) { journal(root, { door: 'order', status: r.status, body: r.body, order }); return { ok: false, status: r.status, body: r.body } }
  const b = r.body ?? {}
  const paid = b.paid === true || b.status === 'paid'
  const status = paid ? 'paid' : ['open', 'replaced', 'expired', 'failed'].includes(b.status) ? b.status : 'open'
  return { ok: true, paid, status, checkoutUrl: paid ? null : httpsOrNull(b.checkoutUrl), replacedBy: ORDER.test(b.replacedBy ?? '') ? b.replacedBy : null, items: itemsOf(b), total: b.total ?? null }
}

/**
 * «Оплатить»: the signed purchase of a cart. → { ok, state: 'paid' | 'awaiting-payer' | 'already-ordered', order, items, total, window?,
 * say, panel } | { ok: false, status, reason, say, panel }.
 * @param {string} root
 * @param {{ cart?: unknown, by?: string, name?: string | null, lang?: string, consent?: { immediateDelivery?: boolean, noRefund?: boolean }, returnUrl?: string | null, base?: string, add?: Function, io?: { add?: Function, open?: Function, drop?: Function, closed?: Function, announce?: Function, setTg?: Function, done?: Function, install?: Function } }} [o]
 */
export async function purchase(root, { cart, by, name = null, lang = 'ru', consent, returnUrl = null, base, add, io: given } = {}) {
  const io = hands({ ...(given ?? {}), ...(add ? { add } : {}) })
  const slugs = Array.isArray(cart) ? cart.map((x) => (typeof x === 'string' ? x : x?.slug)).filter((s) => typeof s === 'string') : []
  if (!slugs.length || slugs.length > 20 || new Set(slugs).size !== slugs.length || !slugs.every((s) => SLUG.test(s))) return reply(root, lang, 'cart', { ok: false, status: 400, reason: 'cart: 1–20 different starter slugs' })
  if (consent?.immediateDelivery !== true || consent?.noRefund !== true) return reply(root, lang, 'consent', { ok: false, status: 400, reason: 'consent: the payer agrees to immediate delivery and no refund unless the law requires it' })
  const back = returnUrl == null || returnUrl === '' ? null : cleanReturnUrl(root, returnUrl)
  if (returnUrl && !back) return reply(root, lang, 'return', { ok: false, status: 400, reason: 'returnUrl: https on one of this node\'s own hosts' })
  const r = await storeCall(root, 'purchase', { element: by, cart: slugs.map((slug) => ({ slug })), consent: { immediateDelivery: true, noRefund: true }, lang, ...(back ? { returnUrl: back } : {}) }, base ? { base } : {})
  if (r.status === 409 && Array.isArray(r.body?.items)) return heldStarters(root, { r, slugs, by, name, lang, base, io })
  if (r.status !== 200 || !ORDER.test(r.body?.order ?? '')) {
    journal(root, { door: 'purchase', status: r.status, body: r.body, cart: slugs })
    const unavailable = r.body?.error === 'checkout-unavailable'
    return reply(root, lang, unavailable ? 'unavailable' : 'store', { ok: false, status: unavailable ? 502 : r.status || 502, reason: `store purchase ${r.status}${r.body?.error ? ` ${r.body.error}` : ''}` })
  }
  const b = r.body
  const paid = b.paid === true || b.status === 'paid'
  const items = itemsOf(b)
  const total = b.total ?? { amount: 0, currency: 'USD' }
  if (paid) {
    record(root, { order: b.order, paid, paidBy: b.paidBy ?? null, total, items, by, lang })
    return reply(root, lang, 'paid', { ok: true, state: 'paid', order: b.order, items, total })
  }
  const checkoutUrl = httpsOrNull(b.checkoutUrl)
  if (!checkoutUrl) {
    // 881-2: an order nobody can pay is not recorded — it would sit in «Покупки» as a phantom
    journal(root, { door: 'purchase', status: 200, body: { error: 'no-checkout-link', reason: 'the store answered a priced order without an https Checkout link' }, order: b.order, cart: slugs })
    return reply(root, lang, 'unavailable', { ok: false, status: 502, reason: 'checkout-unavailable: the store left a priced order without an https Checkout link', order: b.order })
  }
  if (ORDER.test(b.replaces ?? '') && b.replaces !== b.order) await closeReplaced(root, b.replaces, b.order, io)
  record(root, { order: b.order, paid: false, paidBy: b.paidBy ?? null, total, items, by, lang, ...(typeof b.expiresAt === 'string' ? { expiresAt: b.expiresAt } : {}) })
  const window = await raiseWindow(root, { order: b.order, items, total, checkoutUrl, by, lang, name, io })
  return reply(root, lang, 'awaiting', { ok: true, state: 'awaiting-payer', order: b.order, items, total, window, checkoutUrl })
}

/**
 * 881-2: a 409 for held starters. Under v1.5 it names only PAID ones; an older store named unpaid ones too and the buyer was stuck. Each
 * held order is asked (§3): paid → the install again (R-05); open with a link → the payer's window again; open without one → journal, 502.
 */
async function heldStarters(root, { r, slugs, by, name, lang, base, io }) {
  const list = r.body.items.filter((x) => SLUG.test(x?.slug ?? '') && ORDER.test(x?.order ?? '')).map((x) => ({ slug: x.slug, order: x.order, paid: x.paid === true }))
  const facts = new Map()
  for (const order of new Set(list.map((x) => x.order))) {
    facts.set(order, list.some((x) => x.order === order && x.paid) ? { ok: true, paid: true } : await askOrder(root, order, base))
  }
  const stuck = [...facts].filter(([, f]) => !f.paid && !(f.ok && f.checkoutUrl && f.status === 'open')).map(([o]) => o)
  if (stuck.length) {
    journal(root, { door: 'purchase', status: 409, body: { error: 'held-unpaid', reason: 'the store holds an unpaid order of this node and gives no way to pay it' }, order: stuck[0], cart: slugs })
    return reply(root, lang, 'unavailable', { ok: false, status: 502, reason: 'checkout-unavailable: the store holds an unpaid order without a payment link', order: stuck[0] })
  }
  const payable = [...facts].filter(([, f]) => !f.paid)
  if (payable.length) {
    const [order, f] = payable[0]
    const known = readOrders(root).find((o) => o.order === order)
    const items = f.items?.length ? f.items : known?.items ?? list.filter((x) => x.order === order).map((x) => ({ slug: x.slug, name: x.slug, tag: null }))
    const total = f.total ?? known?.total ?? { amount: 0, currency: 'USD' }
    if (!known) record(root, { order, paid: false, total, items, by, lang })
    const window = await raiseWindow(root, { order, items, total, checkoutUrl: f.checkoutUrl, by, lang, name, io })
    return reply(root, lang, 'awaiting', { ok: true, state: 'awaiting-payer', order, items, total, window, checkoutUrl: f.checkoutUrl })
  }
  return reply(root, lang, 'already', { ok: true, state: 'already-ordered', items: list.map(({ slug, order }) => ({ slug, order })) })
}

/**
 * 881-6: the first time the node sees an order paid — its open payer's windows close (panel and Telegram: «Оплата получена»), the install
 * of each starter starts. Once per order: the record's `paidSeenAt` is written in the same breath.
 */
async function settlePaid(root, order, items, io) {
  for (const a of io.open(root).filter((x) => x.market === order)) {
    const closed = io.done(root, a.id)
    if (closed) await Promise.resolve(io.closed(root, closed, 'paid')).catch(() => null)
  }
  return items.map((x) => x.slug).filter((slug) => SLUG.test(slug ?? '') && io.install(root, { order, slug })?.ok)
}

/** The order's status from the store, signed; the node's record follows it. → { ok, order, paid, status, items, say, panel } | { ok: false, … }
 * @param {string} root @param {string} order
 * @param {{ base?: string, lang?: string, io?: { open?: Function, done?: Function, closed?: Function, install?: Function } }} [o] */
export async function orderStatus(root, order, { base, lang = 'ru', io: given } = {}) {
  if (!ORDER.test(order ?? '')) return { ok: false, status: 400, reason: 'order: ord- and 24 hex' }
  const f = await askOrder(root, order, base)
  if (!f.ok) return reply(root, lang, 'store', { ok: false, status: f.status === 404 ? 404 : f.status || 502, reason: `store order ${f.status}${f.body?.error ? ` ${f.body.error}` : ''}` })
  const mine = readOrders(root).find((o) => o.order === order)
  if (mine?.paid !== f.paid) record(root, { order, paid: f.paid, items: f.items, ...(f.paid ? { paidSeenAt: new Date().toISOString() } : {}) })
  const settled = f.paid && mine && mine.paid !== true ? await settlePaid(root, order, f.items, hands(given)) : null
  if (f.status === 'replaced' && f.replacedBy && mine?.replacedBy !== f.replacedBy) record(root, { order, replacedBy: f.replacedBy })
  return reply(root, lang, f.paid ? 'paid' : f.status === 'replaced' ? 'replaced' : f.status === 'expired' ? 'expired' : 'open', { ok: true, order, paid: f.paid, status: f.status, items: f.items, ...(settled ? { settled } : {}) })
}

/**
 * 881-3: «Готово» on a payer's window (`ask.market` = the order) — the core asks the store itself, no agent is woken. Not paid (or the
 * store silent) → { paid: false }, the window stays; paid → the install of each starter of the order starts → { paid: true, started }.
 * @param {string} root
 * @param {{ market?: string | null }} ask
 * @param {{ base?: string, install?: Function, io?: { open?: Function, done?: Function, closed?: Function } }} [o]
 */
export async function payerDone(root, ask, { base, install = startInstall, io } = {}) {
  const order = ask?.market
  if (!ORDER.test(order ?? '')) return { paid: false, reason: 'not-a-payer-window' }
  const s = await orderStatus(root, order, { base, io: { ...(io ?? {}), install } })
  if (!s.ok || !s.paid) return { paid: false, reason: s.ok ? 'not-paid' : 'store-silent' }
  // the payment seen first here was settled inside (the windows closed, the installs started); one seen before — start them now
  const slugs = (s.items ?? []).map((x) => x.slug).filter((x) => SLUG.test(x ?? ''))
  const started = Array.isArray(s.settled) ? s.settled : slugs.filter((slug) => install(root, { order, slug })?.ok)
  return { paid: true, order, started }
}

const installLog = (root, order, slug) => join(root, 'logs', `market-install-${order}-${slug}.log`)

// 888-2 (round 2 on aifa.dev, R2-5: «установлен» stood after the element was deleted): the log is history, the registry is the fact —
// an element no longer in the registry is «none» with `removed`, so «Установить ещё раз» installs (the CLI checks the same registry).
// An unreadable registry proves nothing: the log's word stands.
function living(root, element) {
  try {
    const reg = JSON.parse(readFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8'))
    return (reg.services ?? []).some((s) => s?.id === element) ? { state: 'installed', element } : { state: 'none', removed: element }
  } catch { return { state: 'installed', element } }
}

/** The state of an install the door started: running | installed (element) | failed (reason) | none (removed — the element was deleted). */
export function installState(root, order, slug) {
  const f = installLog(root, order, slug)
  if (!existsSync(f)) return { state: 'none' }
  const log = readFileSync(f, 'utf8')
  const ok = /===STARTER_INSTALLED=== ([a-z0-9]+)/.exec(log)
  if (ok) return living(root, ok[1])
  // 862-9: the order was installed before (another call, a script) — that is «installed», not a failure (market 2026-11-27 20:17)
  const had = /already installed here: ([a-z0-9]+)/.exec(log)
  if (had) return living(root, had[1])
  const bad = /===MAIN_AGENT_FAIL=== (.+)/.exec(log)
  if (bad) return { state: 'failed', reason: bad[1].slice(0, 300) }
  return { state: 'running' }
}

/** Start the install of a paid starter, detached from the core's processes; the log is its state. */
export function startInstall(root, { order, slug, again = false }) {
  if (!ORDER.test(order ?? '') || !SLUG.test(slug ?? '')) return { ok: false, status: 400, reason: 'order and slug' }
  const now = installState(root, order, slug)
  if (now.state === 'running') return { ok: true, state: 'running' }
  if (now.state === 'installed' && !again) return { ok: true, ...now }
  mkdirSync(join(root, 'logs'), { recursive: true })
  const log = installLog(root, order, slug)
  // The shell-free launcher writes the log itself: `market-install-run.mjs` runs the CLI with its output into the file.
  spawnSync(process.execPath, [join(root, 'scripts', 'spawn-free.mjs'), join(root, 'scripts', 'market-install-run.mjs'), order, slug, log, ...(again ? ['--again'] : [])], { cwd: root, windowsHide: true, stdio: 'ignore', timeout: 10_000 })
  return { ok: true, state: 'running' }
}
