// Core step 881-3: the payer pays from the phone. A payer's window carries its order (`market`), goes to Telegram with the Checkout link
// (an https place — it opens on the phone, no «на компьютере» line), and its «Готово» is checked by the core with the store, no agent woken
// (`payerDone`; the TypeScript `closeAsk` calls it and returns before any wake): not paid → the window stays; paid → the install of each
// starter starts. Negatives: an unpaid order installs nothing; a silent store installs nothing; a window without an order is not a payer's;
// a malformed order is refused when the window is put. A local stub of the store (standard v1.5 shapes), a scratch folder.
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { payerDone } from '../lib/web4-items/market-purchase.mjs'

const require = createRequire(import.meta.url)
const asks = require('../lib/node/person-asks.cjs')
const tg = require('../lib/node/person-asks-telegram.cjs')

let failures = 0
const check = (label, ok, extra = '') => { if (!ok) failures++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${!ok && extra ? ` — ${extra}` : ''}`) }
const PAID = 'ord-' + 'a'.repeat(24), OPEN = 'ord-' + 'b'.repeat(24)
const LINK = 'https://checkout.stripe.com/c/pay/cs_test_x'
const server = createServer((req, res) => {
  let raw = ''
  req.on('data', (c) => { raw += c })
  req.on('end', () => {
    const b = JSON.parse(raw).body
    const json = (code, o) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)) }
    if (req.url !== '/api/marketplace/order') return json(404, {})
    if (b.order === PAID) return json(200, { v: 2, order: PAID, paid: true, status: 'paid', items: [{ slug: 'fractera-exa-search-starter', tag: 'v0.1.1' }, { slug: 'second-starter', tag: 'v1.0.0' }] })
    if (b.order === OPEN) return json(200, { v: 2, order: OPEN, paid: false, status: 'open', checkoutUrl: LINK, items: [{ slug: 'fractera-exa-search-starter' }] })
    json(404, { error: 'unknown-order' })
  })
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}`
const root = mkdtempSync(join(tmpdir(), 'market-done-'))
const installs = []
const install = (_root, { order, slug }) => { installs.push(`${order}:${slug}`); return { ok: true, state: 'running' } }
try {
  // the window itself
  const w = asks.add(root, { text: 'Оплатите стартеры: Веб-поиск Exa — итого 7.00 USD.', href: LINK, by: 'market', market: OPEN })
  check('a payer\'s window keeps its order', w.market === OPEN && asks.open(root).find((a) => a.id === w.id)?.market === OPEN)
  const plain = asks.add(root, { text: 'Войдите в аккаунт', by: 'market' })
  check('negative: an ordinary window carries no order (an element\'s own request cannot make one)', !('market' in plain))
  let threw = false
  try { asks.add(root, { text: 'x', by: 'market', market: 'ord-nope' }) } catch { threw = true }
  check('negative: a malformed order is refused when the window is put', threw)

  // its Telegram twin
  const m = tg.message(w, 'ru', 'Маркетплейс', tg.linkFor(root, w, 'ru'))
  check('the Telegram message carries the Checkout link as the place, named by the element', m.text.includes(`href="${LINK}"`) && m.text.includes('Маркетплейс просит'), m.text)
  check('… and never sends the payer to the computer (an https place opens on the phone)', !m.text.includes('Это делается на компьютере'))

  // «Готово»
  let r = await payerDone(root, w, { base, install })
  check('«Готово» before paying → not paid, nothing installed', r.paid === false && r.reason === 'not-paid' && installs.length === 0, JSON.stringify(r))
  r = await payerDone(root, { market: PAID }, { base, install })
  check('«Готово» after paying → paid, the install of EACH starter of the order starts', r.paid === true && installs.length === 2 && installs[0] === `${PAID}:fractera-exa-search-starter` && installs[1] === `${PAID}:second-starter` && r.started.length === 2, JSON.stringify(r))
  r = await payerDone(root, { market: PAID }, { base: 'http://127.0.0.1:9', install })
  check('negative: the store silent → not paid, nothing more installed', r.paid === false && r.reason === 'store-silent' && installs.length === 2)
  r = await payerDone(root, plain, { base, install })
  check('negative: a window without an order is not a payer\'s window', r.paid === false && r.reason === 'not-a-payer-window' && installs.length === 2)
} finally {
  server.close()
  rmSync(root, { recursive: true, force: true })
}
if (failures) { console.error(`===MARKET_DONE_TEST_FAILED=== ${failures}`); process.exit(1) }
console.log('===MARKET_DONE_TEST_OK===')
