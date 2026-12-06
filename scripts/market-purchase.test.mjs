// Samples of the purchase (core steps 862-3, 881-2) against a local stub of the store with the shapes of standard v1.2/v1.5: a free cart is
// paid at once and recorded; a priced cart puts the payer's window with the Checkout link, the total and the consent line, and stays unpaid
// until the store says paid; a repeat of a paid starter → already-ordered (R-05). 881-2 (round 1 on aifa.dev, 2026-12-01: a $7 order with
// no Checkout link, then 409 for that unpaid order — the buyer stuck): every failed store call is one journal line with the store's words;
// an order nobody can pay is never recorded; a held unpaid order raises the window again, never twice; `replaces` closes the old order and
// takes its window back; every answer carries `say` and `panel`. A scratch identity and folder; the windows are a stub.
import { createServer } from 'node:http'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { resetTestOrder, installState, journalFile, orderStatus, ordersFile, purchase, readOrders, payerWindow, STARTER_RULES } from '../lib/web4-items/market-purchase.mjs'

let failures = 0
const check = (label, ok, extra = '') => { if (!ok) failures++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${!ok && extra ? ` — ${extra}` : ''}`) }
const id = (c) => 'ord-' + c.repeat(24)
const PRICED = id('b'), FREE = id('a'), NOLINK = id('c'), H_OPEN = id('d'), H_STUCK = id('e'), H_PAID = id('f'), R1 = id('1'), R2 = id('2')
const LINK = 'https://checkout.stripe.com/c/pay/cs_test_a'
const state = { pricedPaid: false, held: false, link: LINK, replaced: false, calls: { order: 0 }, bodies: [] }
const priced = (order, extra = {}) => ({ v: 2, order, paid: false, paidBy: 'stripe', total: { amount: 7, currency: 'USD' }, items: [{ slug: 'x', name: 'Платный' }], ...extra })
const server = createServer((req, res) => {
  let raw = ''
  req.on('data', (c) => { raw += c })
  req.on('end', () => {
    const b = JSON.parse(raw).body
    const json = (code, o) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)) }
    if (req.url === '/api/marketplace/purchase') {
      state.bodies.push(b)
      const s = b.cart.map((x) => x.slug)[0]
      if (state.held && s === 'free-one') return json(409, { error: 'already-ordered', items: [{ slug: 'free-one', order: FREE, paid: true }] })
      if (s === 'priced-one') return json(200, { ...priced(PRICED, { checkoutUrl: state.link }), total: { amount: 9, currency: 'USD' }, items: [{ slug: 'priced-one', name: 'Платный' }] })
      if (s === 'nolink-one') return json(200, priced(NOLINK, { checkoutUrl: null }))
      if (s === 'down-one') return json(500, { error: 'boom', reason: 'Stripe: No API key provided' })
      if (s === 'unavail-one') return json(502, { error: 'checkout-unavailable', reason: 'Stripe test keys are not set' })
      if (s === 'held-open') return json(409, { error: 'already-ordered', items: [{ slug: 'held-open', order: H_OPEN }] })
      if (s === 'held-stuck') return json(409, { error: 'already-ordered', items: [{ slug: 'held-stuck', order: H_STUCK }] })
      if (s === 'held-paid') return json(409, { error: 'already-ordered', items: [{ slug: 'held-paid', order: H_PAID, paid: true }] })
      if (s === 'priced-two') {
        const again = state.replaced
        state.replaced = true
        return json(200, priced(again ? R2 : R1, { checkoutUrl: `${LINK}${again ? '2' : '1'}`, ...(again ? { replaces: R1 } : {}), items: [{ slug: 'priced-two', name: 'Второй' }] }))
      }
      return json(200, { v: 2, order: FREE, paid: true, paidBy: 'free', total: { amount: 0, currency: 'USD' }, items: [{ slug: 'free-one', name: 'Бесплатный', tag: 'v0.1.0' }] })
    }
    if (req.url === '/api/marketplace/order') {
      state.calls.order++
      if (b.order === PRICED) return json(200, { v: 2, order: PRICED, paid: state.pricedPaid, items: [{ slug: 'priced-one', name: 'Платный', tag: 'v1.0.0' }] })
      if (b.order === FREE) return json(200, { v: 2, order: FREE, paid: true, items: [{ slug: 'free-one', tag: 'v0.1.0' }] })
      if (b.order === H_OPEN) return json(200, { v: 2, order: H_OPEN, paid: false, status: 'open', checkoutUrl: `${LINK}h`, total: { amount: 7, currency: 'USD' }, items: [{ slug: 'held-open', name: 'Удержанный' }] })
      if (b.order === H_STUCK) return json(200, { v: 2, order: H_STUCK, paid: false, items: [{ slug: 'held-stuck' }] })
      if (b.order === R1) return json(200, { v: 2, order: R1, paid: false, status: 'replaced', replacedBy: R2, items: [{ slug: 'priced-two' }] })
      return json(404, { error: 'unknown-order' })
    }
    if (req.url === '/api/marketplace/reset-test-order') {
      state.calls.forget = (state.calls.forget ?? 0) + 1
      if (b.order === R2) return json(200, { ok: true, order: R2, forgotten: true })
      if (b.order === FREE) return json(403, { error: 'live-order', reason: 'a live order is never forgotten' })
      return json(404, { error: 'unknown-order' })
    }
    json(404, {})
  })
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}`
const root = mkdtempSync(join(tmpdir(), 'market-purchase-'))
// 881-6: this scratch node has a zone and a client element, so `returnUrl` has hosts of its own to be checked against
mkdirSync(join(root, 'logs'), { recursive: true }); writeFileSync(join(root, 'logs', 'domain.json'), JSON.stringify({ zone: 'shop.test' }))
mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'), { recursive: true }); writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: [{ id: 'market', port: 24697 }] }))
const installs = []
const windows = []
const closedTg = []
const announced = []
const io = {
  add: (_root, w) => { const a = { id: `w${windows.length + 1}`, ...w }; windows.push(a); return a },
  open: () => windows.filter((w) => !w.dropped && !w.done),
  done: (_root, wid) => { const w = windows.find((x) => x.id === wid && !x.dropped && !x.done); if (w) w.done = true; return w ?? null },
  install: (_root, { order, slug }) => { installs.push(`${order}:${slug}`); return { ok: true, state: 'running' } },
  drop: (_root, wid) => { const w = windows.find((x) => x.id === wid && !x.dropped); if (w) w.dropped = true; return w ?? null },
  closed: async (_root, a, kind) => { closedTg.push(`${a.id}:${kind}`) },
  announce: async (_root, a) => { announced.push(a); return { sent: 1, via: 'build' } },
  setTg: () => null,
}
const consent = { immediateDelivery: true, noRefund: true }
const journal = () => (existsSync(journalFile(root)) ? readFileSync(journalFile(root), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [])
const buy = (slug, extra = {}) => purchase(root, { cart: [{ slug }], by: 'market', consent, base, io, ...extra })
try {
  let r = await purchase(root, { cart: [{ slug: 'free-one' }], by: 'market', consent: { immediateDelivery: true }, base, io })
  check('negative: no full consent → 400, nothing recorded, a sentence for the person', !r.ok && r.status === 400 && readOrders(root).length === 0 && /согласие/.test(r.say), r.reason)
  r = await purchase(root, { cart: [{ slug: 'Bad Slug' }], by: 'market', consent, base, io })
  check('negative: a bad cart → 400', !r.ok && r.status === 400)
  r = await purchase(root, { cart: [{ slug: 'free-one' }, { slug: 'free-one' }], by: 'market', consent, base, io })
  check('negative: the same starter twice in one cart → 400', !r.ok && r.status === 400)
  check('negative: refusals before the store leave no journal line', journal().length === 0)

  r = await buy('free-one')
  check('a free cart → paid at once, no window, say and panel', r.ok && r.state === 'paid' && r.order === FREE && windows.length === 0 && /стартер ставится/.test(r.say) && /\/ru$/.test(r.panel ?? ''), JSON.stringify(r))
  check('the order is in the node\'s records, paid', readOrders(root).find((o) => o.order === FREE)?.paid === true)

  state.held = true
  r = await buy('free-one')
  check('a repeat of a paid starter → already-ordered with the held order, no window', r.ok && r.state === 'already-ordered' && r.items[0]?.order === FREE && windows.length === 0 && /Уже куплено/.test(r.say))

  r = await buy('priced-one', { lang: 'ru' })
  const w = windows[0]
  check('a priced cart → awaiting-payer with the payer\'s window, «установится сам», and the Checkout link for the client (881-6)', r.ok && r.state === 'awaiting-payer' && r.window === 'w1' && /внизу панели проекта/.test(r.say) && /установится сам/.test(r.say) && r.checkoutUrl === state.link, JSON.stringify(r))
  check('the window: the Checkout link, by the client, the total, «для всего проекта», the consent line', w?.href === state.link && w?.by === 'market' && /9\.00 USD/.test(w.text) && /для всего проекта/.test(w.text) && /возврата нет, кроме случаев, когда этого требует закон/.test(w.text))
  check('unpaid until the store says paid', readOrders(root).find((o) => o.order === PRICED)?.paid === false)
  check('881-3: the window carries its order and went to Telegram with the Checkout link', w?.market === PRICED && announced[0]?.id === 'w1' && announced[0]?.href === state.link)
  r = await buy('priced-one')
  check('the same order again → the SAME window, never a second one', r.ok && r.window === 'w1' && windows.length === 1, JSON.stringify(r))
  let s = await orderStatus(root, PRICED, { base, io })
  check('the status pulled: not paid, «ждём оплату», the window stays, nothing installed', s.ok && s.paid === false && /Ждём оплату/.test(s.say) && !windows[0].done && installs.length === 0)
  state.pricedPaid = true
  s = await orderStatus(root, PRICED, { base, io })
  check('after the payment: paid, the record follows', s.ok && s.paid === true && readOrders(root).find((o) => o.order === PRICED)?.paid === true)
  check('881-6: the payment seen first → its window closes, Telegram «paid», the install starts', windows[0].done === true && closedTg.includes('w1:paid') && installs.join() === `${PRICED}:priced-one`, JSON.stringify({ installs, closedTg }))
  s = await orderStatus(root, PRICED, { base, io })
  check('… seen again → nothing settled twice', s.ok && s.paid === true && installs.length === 1 && closedTg.filter((x) => x === 'w1:paid').length === 1)

  // 881-6 — the way back
  const sent = state.bodies.length
  r = await buy('priced-one', { returnUrl: 'https://evil.example/ru/admin/purchases' })
  check('negative: a returnUrl on another host → 400, nothing sent to the store', !r.ok && r.status === 400 && /не принадлежит/.test(r.say) && state.bodies.length === sent, JSON.stringify(r))
  r = await buy('priced-one', { returnUrl: 'http://market.shop.test/ru/admin/purchases' })
  check('negative: a returnUrl without https → 400', !r.ok && r.status === 400 && state.bodies.length === sent)
  r = await buy('priced-one', { returnUrl: 'https://market.shop.test/ru/admin/purchases' })
  check('a returnUrl on this node\'s own host travels to the store in the signed purchase', r.ok !== undefined && state.bodies.at(-1)?.returnUrl === 'https://market.shop.test/ru/admin/purchases', JSON.stringify(state.bodies.at(-1)))

  // 881-2 — the defects of round 1
  const before = windows.length
  r = await buy('nolink-one')
  const j1 = journal().at(-1)
  check('negative: a priced order without a link → 502, no window, the sentence names it', !r.ok && r.status === 502 && windows.length === before && /не дал ссылку/.test(r.say), JSON.stringify(r))
  check('negative: … that order is NOT recorded (no phantom in «Покупки»)', !readOrders(root).some((o) => o.order === NOLINK))
  check('… one journal line: purchase, the order, the cart', j1?.door === 'purchase' && j1.order === NOLINK && j1.error === 'no-checkout-link' && j1.cart?.[0] === 'nolink-one', JSON.stringify(j1))
  r = await buy('down-one')
  const j2 = journal().at(-1)
  check('negative: the store fails → its status and Stripe\'s words verbatim in the journal', !r.ok && j2?.status === 500 && j2.error === 'boom' && j2.reason === 'Stripe: No API key provided', JSON.stringify(j2))
  r = await buy('unavail-one')
  check('the store\'s 502 checkout-unavailable → 502, «не дал ссылку», journaled', !r.ok && r.status === 502 && /не дал ссылку/.test(r.say) && journal().at(-1)?.reason === 'Stripe test keys are not set')
  r = await purchase(root, { cart: [{ slug: 'free-one' }], by: 'market', consent, base: 'http://127.0.0.1:9', io })
  check('negative: the store unreachable → status 0 in the journal, a sentence', !r.ok && journal().at(-1)?.status === 0 && /не ответил/.test(r.say))

  r = await buy('held-open')
  const hw = windows.at(-1)
  check('409 for an UNPAID order with a link → the payer\'s window again (the buyer is not stuck)', r.ok && r.state === 'awaiting-payer' && r.order === H_OPEN && hw?.href === `${LINK}h` && /7\.00 USD/.test(hw.text), JSON.stringify(r))
  const n = windows.length
  r = await buy('held-open')
  check('… pressed again → the same window', r.ok && r.window === hw.id && windows.length === n)
  r = await buy('held-stuck')
  check('negative: 409 for an unpaid order with no link → 502, journaled «held-unpaid», no window', !r.ok && r.status === 502 && journal().at(-1)?.error === 'held-unpaid' && journal().at(-1)?.order === H_STUCK && windows.length === n, JSON.stringify(r))
  const asked = state.calls.order
  r = await buy('held-paid')
  check('409 for a paid starter (v1.5) → already-ordered without asking the order', r.ok && r.state === 'already-ordered' && r.items[0]?.order === H_PAID && state.calls.order === asked)

  r = await buy('priced-two')
  const old = r.window
  check('v1.5: a priced order → its window', r.ok && r.order === R1 && !!old)
  r = await buy('priced-two')
  check('v1.5 replaces: a new order and a new window', r.ok && r.order === R2 && r.window !== old, JSON.stringify(r))
  check('… the old order is closed in the records and its window taken back (panel and Telegram)', readOrders(root).find((o) => o.order === R1)?.replacedBy === R2 && windows.find((x) => x.id === old)?.dropped === true && closedTg.includes(`${old}:dropped`))
  s = await orderStatus(root, R1, { base, io })
  check('the replaced order\'s status → «заменён новым»', s.ok && s.status === 'replaced' && /заменён/.test(s.say))

  s = await orderStatus(root, id('9'), { base, io })
  check('negative: an unknown order → 404, journaled', !s.ok && s.status === 404 && journal().at(-1)?.door === 'order')
  s = await orderStatus(root, 'nonsense', { base, io })
  check('negative: a malformed order → 400, the store not asked', !s.ok && s.status === 400)

  // 888-2 (R2-5): «установлен» is a fact of the living registry, never of an old install log
  const IN = id('7'), GONE = id('8'), HAD = id('6')
  writeFileSync(join(root, 'logs', `market-install-${IN}-x.log`), 'born\n===STARTER_INSTALLED=== market\n')
  writeFileSync(join(root, 'logs', `market-install-${GONE}-x.log`), 'born\n===STARTER_INSTALLED=== k9gone\n')
  writeFileSync(join(root, 'logs', `market-install-${HAD}-x.log`), 'this order is already installed here: k9gone (x 0.1.0)\n')
  let st = installState(root, IN, 'x')
  check('888-2 negative: the element is in the registry → «installed»', st.state === 'installed' && st.element === 'market', JSON.stringify(st))
  st = installState(root, GONE, 'x')
  check('888-2: the log says installed, the element is gone → «none», removed named', st.state === 'none' && st.removed === 'k9gone', JSON.stringify(st))
  st = installState(root, HAD, 'x')
  check('888-2: «already installed here» of a gone element → «none» too', st.state === 'none' && st.removed === 'k9gone', JSON.stringify(st))

  // 888-4 (R2-6): a TEST order is forgotten by the store's signed door; a live one is refused — by the store, and here when its link is live
  const held2 = readOrders(root).find((o) => o.order === R2)
  let f = await resetTestOrder(root, R2, { base, io })
  check('888-4: the store forgets a TEST order → ok, recorded forgotten', f.ok && !!readOrders(root).find((o) => o.order === R2)?.forgotten, JSON.stringify(f))
  check('… its open payer window is taken back (panel and Telegram)', !!held2?.window && windows.find((x) => x.id === held2.window)?.dropped === true && closedTg.includes(`${held2.window}:dropped`))
  f = await resetTestOrder(root, FREE, { base, io })
  check('888-4 negative: the store refuses a live order → 403, journaled, the order stays', !f.ok && f.status === 403 && f.reason === 'live-order' && journal().at(-1)?.door === 'reset-test-order' && !readOrders(root).find((o) => o.order === FREE)?.forgotten, JSON.stringify(f))
  const LIVE = id('3'), forgetAsked = state.calls.forget
  writeFileSync(ordersFile(root), readFileSync(ordersFile(root), 'utf8') + JSON.stringify({ order: LIVE, at: new Date().toISOString(), paid: false, checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_live_a' }) + '\n')
  f = await resetTestOrder(root, LIVE, { base, io })
  check('888-4 negative: a live Checkout link seen here → refused, the store not asked', !f.ok && f.status === 403 && state.calls.forget === forgetAsked, JSON.stringify(f))
  f = await resetTestOrder(root, 'nonsense', { base, io })
  check('888-4 negative: a malformed order → 400', !f.ok && f.status === 400)
} finally {
  server.close()
  rmSync(root, { recursive: true, force: true })
}

// 920-8 (Roma 4202, «Да» 4208): the fixed block «как стартер работает в проекте» stands in every payer's window, in both languages; a long
// cart is named by its count, so the 400 characters keep the total, the block and the consent line. No store, no node: the window's hand is a stub.
{
  const put = []
  const add = (_root, a) => { put.push(a); return { id: 'w' + put.length } }
  const one = [{ slug: 'fractera-exa-search-starter', name: 'Веб-поиск Exa' }]
  const many = Array.from({ length: 20 }, (_, i) => ({ slug: `s${i}`, name: `Очень длинное название стартера номер ${i}` }))
  for (const lang of ['ru', 'en']) {
    put.length = 0
    payerWindow('/nonexistent', { order: id('9'), items: one, total: { amount: 7, currency: 'USD' }, checkoutUrl: LINK, by: 'market', lang, add, wall: true })
    const a = put[0]?.text ?? ''
    check(`920-8 ${lang}: one starter — its name, the total and the fixed block in the window`, a.includes('Веб-поиск Exa') && a.includes('7.00 USD') && a.includes(STARTER_RULES[lang]) && a.length <= 400, a)
    put.length = 0
    payerWindow('/nonexistent', { order: id('9'), items: many, total: { amount: 140, currency: 'USD' }, checkoutUrl: LINK, by: 'market', lang, add, wall: true })
    const b = put[0]?.text ?? ''
    check(`920-8 ${lang}: twenty long names — named by count, the block and the consent line survive the 400 cut`, b.length <= 400 && b.includes(STARTER_RULES[lang]) && b.includes(lang === 'en' ? '20 starters' : '20 стартеров') && /(закон|law)/.test(b) && !b.includes('номер 19'), `${b.length}: ${b}`)
  }
}
if (failures) { console.error(`===MARKET_PURCHASE_TEST_FAILED=== ${failures}`); process.exit(1) }
console.log('===MARKET_PURCHASE_TEST_OK===')
