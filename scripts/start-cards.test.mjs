// 899-3: the four actions to start as cards — put while undone, closed once done; the Claude check only when asked; the factory after
// the node's bot. Run: node scripts/start-cards.test.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const req = createRequire(import.meta.url)
const startCards = req('../lib/node/start-cards.cjs')
const asks = req('../lib/node/person-asks.cjs')
const zone = req('../lib/node/person-zone.cjs')

const sent = []
globalThis.fetch = async (url, opts) => {
  const method = String(url).split('/').pop()
  sent.push(method)
  const out = method === 'getMe' ? { ok: true, result: { id: 77, is_bot: true, username: 'node_factory_bot', can_manage_bots: true } } : { ok: true, result: { message_id: 1 } }
  return { status: 200, json: async () => out }
}

let failed = 0
async function test(name, fn) {
  try { await fn(); console.log(`ok   ${name}`) } catch (e) { failed++; console.log(`FAIL ${name}\n     ${e?.stack ?? e}`) }
}
const fresh = () => {
  const root = mkdtempSync(join(tmpdir(), 'start-cards-'))
  mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'), { recursive: true })
  writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: [{ id: 'auth', kind: 'core' }, { id: 'root', kind: 'user' }] }))
  return root
}
// 902-2: the zone card has its own test below; the start cards' tests read the rest
const open = (root) => asks.open(root).map((a) => a.check).filter((c) => c !== 'zone').sort()
const nodeBot = (root) => {
  const d = join(root, 'data', 'services', 'build', 'channel', 'telegram')
  mkdirSync(d, { recursive: true })
  writeFileSync(join(d, '.env'), 'TELEGRAM_BOT_TOKEN=7000000002:AAHelementelementelementelement1234\n')
  writeFileSync(join(d, 'access.json'), JSON.stringify({ allowFrom: ['90413601'] }))
}
const born = (root) => writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: [{ id: 'root', kind: 'user' }, { id: 'rediska', kind: 'user' }] }))

await test('a fresh node: a card for the subscription, Telegram and the first element; no factory before the node\'s bot', async () => {
  const root = fresh()
  const r = await startCards.ensureStartCards(root, { auth: () => ({ loggedIn: false }) })
  assert.deepEqual(r.put.filter((k) => k !== 'zone').sort(), ['claude', 'element', 'telegram'])
  assert.deepEqual(open(root), ['start:claude', 'start:element', 'start:telegram'])
  // again: nothing twice
  const again = await startCards.ensureStartCards(root, { auth: () => ({ loggedIn: false }) })
  assert.deepEqual(again.put, [])
  assert.equal(asks.open(root).filter((a) => a.check !== 'zone').length, 3)
  rmSync(root, { recursive: true, force: true })
})

await test('without the Claude check (the panel\'s poll) the subscription card is neither put nor closed', async () => {
  const root = fresh()
  await startCards.ensureStartCards(root)
  assert.deepEqual(open(root), ['start:element', 'start:telegram'])
  rmSync(root, { recursive: true, force: true })
})

await test('done actions close their cards; the factory card comes once the node\'s bot is connected', async () => {
  const root = fresh()
  await startCards.ensureStartCards(root, { auth: () => ({ loggedIn: false }) })
  nodeBot(root)
  born(root)
  const r = await startCards.ensureStartCards(root, { auth: () => ({ loggedIn: true }) })
  assert.deepEqual(r.closed.filter((k) => k !== 'zone').sort(), ['claude', 'element', 'telegram'])
  assert.deepEqual(open(root), ['factory'])
  rmSync(root, { recursive: true, force: true })
})

await test('902-2 a node without the person\'s zone gets one answer card «zone»; once the zone is written the card closes — never twice', async () => {
  const root = fresh()
  await startCards.ensureStartCards(root)
  await startCards.ensureStartCards(root)
  const cards = asks.open(root).filter((a) => a.check === 'zone')
  assert.equal(cards.length, 1)
  assert.equal(cards[0].answer, true)
  zone.set(root, 'build', 'Europe/Madrid')
  const r = await startCards.ensureStartCards(root)
  assert.ok(r.closed.includes('zone'))
  assert.equal(asks.open(root).some((a) => a.check === 'zone'), false)
  rmSync(root, { recursive: true, force: true })
})

await test('an unknown Claude answer (null) is not «not signed in» — no card', async () => {
  const root = fresh()
  await startCards.ensureStartCards(root, { auth: () => ({ loggedIn: null }) })
  assert.equal(open(root).includes('start:claude'), false)
  rmSync(root, { recursive: true, force: true })
})

await test('«Готово» on a start card: refused while undone, accepted once done; root alone is no custom element', async () => {
  const root = fresh()
  assert.equal(startCards.checkDone(root, 'start:element'), false)
  assert.equal(startCards.checkDone(root, 'start:telegram'), false)
  assert.equal(startCards.checkDone(root, 'start:claude', { auth: () => ({ loggedIn: false }) }), false)
  born(root)
  nodeBot(root)
  assert.equal(startCards.checkDone(root, 'start:element'), true)
  assert.equal(startCards.checkDone(root, 'start:telegram'), true)
  assert.equal(startCards.checkDone(root, 'start:claude', { auth: () => ({ loggedIn: true }) }), true)
  assert.equal(startCards.checkDone(root, 'tag:custom:v1.0.0'), null)
  rmSync(root, { recursive: true, force: true })
})

await test('899-5: the element card opens the menu\'s «Новый элемент» window; a card an earlier release put with the terminal link is put again', async () => {
  const root = fresh()
  await startCards.ensureStartCards(root, { announce: false })
  const asksMod = asks
  const card = () => asksMod.open(root).filter((a) => a.check === 'start:element')
  assert.equal(card().length, 1); assert.match(card()[0].href, /\/architect\?create=custom$/)
  const old = card()[0]; asksMod.done(root, old.id)
  asksMod.add(root, { text: old.text, why: old.why, href: '/en/build/terminal', by: 'build', check: 'start:element' })
  await startCards.ensureStartCards(root, { announce: false })
  assert.equal(card().length, 1); assert.match(card()[0].href, /create=custom/)
  rmSync(root, { recursive: true, force: true })
})

if (failed) { console.log(`\n${failed} failed`); process.exit(1) }
console.log('===START_CARDS_TEST_OK===')
