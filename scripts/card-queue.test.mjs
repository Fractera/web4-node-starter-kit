// Node step 945 — linked cards as a checklist, one card at a time (Roma, Telegram 140, 239; the mock he accepted, 245). The plan's proofs on
// a stubbed Telegram: the messages the node sends are recorded, getMe answers by token. No network, no model.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const asks = req(join(ROOT, 'lib', 'node', 'person-asks.cjs'))
const lists = req(join(ROOT, 'lib', 'node', 'person-lists.cjs'))
const tg = req(join(ROOT, 'lib', 'node', 'person-asks-telegram.cjs'))
const botAlive = req(join(ROOT, 'lib', 'node', 'bot-alive.cjs'))
const startCards = req(join(ROOT, 'lib', 'node', 'start-cards.cjs'))
const cardCancel = req(join(ROOT, 'lib', 'node', 'card-cancel.cjs'))

let passed = 0
const test = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.stack?.split('\n').slice(0, 3).join('\n    ') ?? e}`) } }
const tick = () => new Promise((r) => setTimeout(r, 60))

const MAIN = '7000000001:AAHmainmainmainmainmainmainmainmain1'
const FAC = '7000000002:AAHfactoryfactoryfactoryfactory1234'
const BOT_A = '7000000003:AAHshtabshtabshtabshtabshtabshtab12'
const BOT_B = '7000000004:AAHshopshopshopshopshopshopshopsho1'

// Telegram, stubbed: getMe by token (alive · dead · silent), every sendMessage recorded
let sent = []
let edited = []
let answers = {}
let offline = false
globalThis.fetch = async (url, init) => {
  if (offline) throw new Error('network down')
  const u = String(url)
  const token = /\/bot([^/]+)\//.exec(u)?.[1] ?? ''
  // 639: остаётся — a stub: the node's card message, recorded, nothing goes to Telegram
  // 947-3: a card's close edits its own message — the closing words are recorded like a send
  if (u.endsWith('/editMessageText')) { edited.push(JSON.parse(init.body)); return new Response(JSON.stringify({ ok: true, result: true })) }
  if (u.endsWith('/sendMessage')) { sent.push(JSON.parse(init.body)); return new Response(JSON.stringify({ ok: true, result: { message_id: sent.length } })) } // 639: остаётся — the stub records it, nothing goes to Telegram
  const a = answers[token] ?? 'alive'
  if (a === 'dead') return new Response(JSON.stringify({ ok: false, error_code: 401, description: 'Unauthorized' }), { status: 401 })
  return new Response(JSON.stringify({ ok: true, result: { id: 1, is_bot: true, username: token === FAC ? 'node_factory_bot' : 'x_bot', can_manage_bots: token === FAC } }))
}

function node({ factory = 'ready', bots = [] } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'card-queue-'))
  const tgDir = (id) => join(root, 'data', 'services', id, 'channel', 'telegram')
  mkdirSync(tgDir('build'), { recursive: true })
  writeFileSync(join(tgDir('build'), '.env'), `TELEGRAM_BOT_TOKEN=${MAIN}\n`)
  writeFileSync(join(tgDir('build'), 'access.json'), JSON.stringify({ allowFrom: ['111'] }))
  writeFileSync(join(tgDir('build'), 'person.json'), JSON.stringify({ lang: 'ru' }))
  mkdirSync(join(root, 'data', 'node'), { recursive: true })
  if (factory === 'ready') writeFileSync(join(root, 'data', 'node', 'bot-factory.json'), JSON.stringify({ token: FAC, username: 'node_factory_bot', id: 2 }))
  const services = [{ id: 'build', kind: 'core' }]
  for (const [id, token] of bots) {
    mkdirSync(tgDir(id), { recursive: true })
    writeFileSync(join(tgDir(id), '.env'), `TELEGRAM_BOT_TOKEN=${token}\n`)
    writeFileSync(join(tgDir(id), 'access.json'), JSON.stringify({ allowFrom: ['111'] }))
    writeFileSync(join(tgDir(id), 'bot.json'), JSON.stringify({ username: `${id}_bot` }))
    services.push({ id, kind: 'user', address: id })
  }
  mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'), { recursive: true })
  writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services }))
  return { root, connect: (id, token) => { mkdirSync(tgDir(id), { recursive: true }); writeFileSync(join(tgDir(id), '.env'), `TELEGRAM_BOT_TOKEN=${token}\n`); writeFileSync(join(tgDir(id), 'access.json'), JSON.stringify({ allowFrom: ['111'] })) } }
}
const reset = () => { sent = []; answers = {}; offline = false }
const cardOf = (root, check) => asks.open(root).find((a) => a.check === check)

await test('1 — a dead factory and two dead bots: ONE message, the factory card, «Боты элементов · шаг 1 из 3»; the bot cards are not sent', async () => {
  reset()
  const { root } = node({ factory: 'ready', bots: [['shtab', BOT_A], ['shop', BOT_B]] })
  answers = { [FAC]: 'dead', [BOT_A]: 'dead', [BOT_B]: 'dead' }
  await botAlive.sweep(root, { fresh: true })
  assert.equal(asks.open(root).length, 3, 'the factory card and two bot cards are put')
  const q = asks.queue(root)
  assert.deepEqual(q.shown.map((a) => a.check), ['factory'])
  assert.equal(sent.length, 1, `one message, got ${sent.length}`)
  assert.match(sent[0].text, /Боты элементов · шаг 1 из 3/)
  assert.match(sent[0].text, /🔴 <b>1\. Новая фабрика ботов<\/b> {2}← сейчас/)
  // the bots come in the order the sweep met them (their folders, alphabetical): shop, then shtab
  assert.match(sent[0].text, /🔴 2\. Бот для «shop»\n🔴 3\. Бот для «shtab»/)
  rmSync(root, { recursive: true, force: true })
})

await test('2 — the factory made and checked → the first bot card (✅ 1, 🔴 2 ← сейчас); its bot connected → the second; the last close says the checklist is passed', async () => {
  reset()
  const { root, connect } = node({ factory: 'ready', bots: [['shtab', BOT_A], ['shop', BOT_B]] })
  answers = { [FAC]: 'dead', [BOT_A]: 'dead', [BOT_B]: 'dead' }
  await botAlive.sweep(root, { fresh: true })
  sent = []
  writeFileSync(join(root, 'data', 'node', 'bot-factory.json'), JSON.stringify({ token: FAC, username: 'node_factory_bot2', id: 2 }))
  asks.done(root, cardOf(root, 'factory').id)
  await tick()
  assert.equal(sent.length, 1, `the next card goes by itself, got ${sent.length}`)
  assert.match(sent[0].text, /шаг 2 из 3/)
  assert.match(sent[0].text, /✅ 1\. Новая фабрика ботов/)
  assert.match(sent[0].text, /🔴 <b>2\. Бот для «shop»<\/b> {2}← сейчас/)
  connect('shop', BOT_B)
  asks.done(root, cardOf(root, 'bot:shop').id)
  await tick()
  assert.equal(sent.length, 2)
  assert.match(sent[1].text, /✅ 2\. Бот для «shop»\n🔴 <b>3\. Бот для «shtab»<\/b>/)
  edited = []
  asks.done(root, cardOf(root, 'bot:shtab').id)
  await tick()
  // 947-3: the close itself edits the card's message — the passed line rides it, no second message
  assert.match(edited.at(-1)?.text ?? '', /✅ «Боты элементов» пройден: 3 из 3/)
  rmSync(root, { recursive: true, force: true })
})

await test('3 — a live factory and two dead bots: still one at a time', async () => {
  reset()
  const { root } = node({ factory: 'ready', bots: [['shtab', BOT_A], ['shop', BOT_B]] })
  answers = { [BOT_A]: 'dead', [BOT_B]: 'dead' }
  await botAlive.sweep(root, { fresh: true })
  assert.equal(asks.open(root).length, 2)
  assert.equal(asks.queue(root).shown.length, 1)
  assert.equal(sent.length, 1)
  assert.match(sent[0].text, /Боты элементов · шаг 1 из 2/)
  rmSync(root, { recursive: true, force: true })
})

await test('4 — no network: no new card (silence is never death)', async () => {
  reset()
  const { root } = node({ factory: 'ready', bots: [['shtab', BOT_A]] })
  offline = true
  await botAlive.sweep(root, { fresh: true })
  assert.equal(asks.open(root).length, 0)
  assert.equal(sent.length, 0)
  rmSync(root, { recursive: true, force: true })
})

await test('5 — an urgent card during the queue comes at once; the queue is kept', async () => {
  reset()
  const { root } = node({ factory: 'ready', bots: [['shtab', BOT_A], ['shop', BOT_B]] })
  answers = { [BOT_A]: 'dead', [BOT_B]: 'dead' }
  await botAlive.sweep(root, { fresh: true })
  sent = []
  const pay = asks.add(root, { text: 'Оплатите заказ', href: 'https://checkout.stripe.com/x', by: 'build', market: `ord-${'a'.repeat(24)}` })
  const t = await tg.announce(root, pay)
  assert.equal(t.sent, 1, 'the payment goes at once')
  const q = asks.queue(root)
  assert.ok(q.shown.some((a) => a.id === pay.id))
  assert.equal(q.shown.filter((a) => a.check?.startsWith('bot:')).length, 1, 'the shown bot card stays')
  assert.equal(q.waiting.filter((a) => a.check?.startsWith('bot:')).length, 1, 'the queue is kept')
  rmSync(root, { recursive: true, force: true })
})

await test('6 — an agent puts two cards in one turn: the person sees one; the second goes after the first closes', async () => {
  reset()
  const { root } = node({ factory: 'ready' })
  const a = asks.add(root, { text: 'Пришлите название магазина', answer: true })
  const b = asks.add(root, { text: 'Пришлите ключи Stripe', answer: true })
  await tg.announce(root, a)
  const tb = await tg.announce(root, b)
  assert.equal(tb.queued, true)
  assert.equal(sent.length, 1)
  assert.deepEqual(asks.queue(root).shown.map((x) => x.id), [a.id])
  asks.done(root, a.id)
  await tick()
  assert.equal(sent.length, 2)
  assert.match(sent[1].text, /Пришлите ключи Stripe/)
  rmSync(root, { recursive: true, force: true })
})

await test('7 — an agent\'s checklist of 4: steps 1–2 ✅, step 3 shown «шаг 3 из 4» with «← сейчас», step 4 waits', async () => {
  reset()
  const { root } = node({ factory: 'ready' })
  const l = lists.create(root, { by: 'build', title: 'Запуск магазина', steps: ['Название и адрес магазина', 'Ключи Stripe', 'Первый товар: фото и цена', 'Пробная покупка'] })
  for (const n of [1, 2]) { const c = asks.add(root, { text: `шаг ${n}`, checklist: l.id, step: n }); asks.done(root, c.id) }
  await tick()
  sent = []
  const c3 = asks.add(root, { text: 'Пришлите фото первого товара и его цену', answer: true, checklist: l.id, step: 3 })
  await tg.announce(root, c3)
  const v = lists.view(root, c3)
  assert.deepEqual([v.step, v.of, v.steps.map((s) => s.done)], [3, 4, [true, true, false, false]])
  assert.match(sent[0].text, /Запуск магазина · шаг 3 из 4/)
  assert.match(sent[0].text, /✅ 1\. Название и адрес магазина\n✅ 2\. Ключи Stripe\n🔴 <b>3\. Первый товар: фото и цена<\/b> {2}← сейчас\n🔴 4\. Пробная покупка/)
  assert.match(sent[0].text, /Мы на шаге 3 из 4 — откройте, пожалуйста, эту карточку 👇/)
  rmSync(root, { recursive: true, force: true })
})

await test('8 — negative: a dropped or cancelled card never turns its step ✅; a card waiting for another is never sent', async () => {
  reset()
  const { root } = node({ factory: 'ready' })
  const l = lists.create(root, { by: 'build', title: 'Два шага', steps: ['Первый', 'Второй'] })
  const c1 = asks.add(root, { text: 'Первый шаг', checklist: l.id, step: 1 })
  asks.drop(root, c1.id)
  assert.equal(lists.get(root, l.id).steps[0].doneAt ?? null, null, 'a drop is not «done»')
  const c2 = asks.add(root, { text: 'Первый шаг снова', checklist: l.id, step: 1 })
  await cardCancel.cancel(root, c2.id)
  assert.equal(lists.get(root, l.id).steps[0].doneAt ?? null, null, 'a cancel is not «done»')
  const first = asks.add(root, { text: 'Сначала это' })
  const after = asks.add(root, { text: 'Потом это', after: first.id })
  await tg.announce(root, first)
  sent = []
  await tg.announce(root, after)
  assert.equal(sent.length, 0, 'a card waiting for another is not sent')
  assert.equal(asks.queue(root).waiting.some((a) => a.id === after.id), true)
  rmSync(root, { recursive: true, force: true })
})

await test('9 — a fresh node\'s first steps are one checklist «Первые шаги», one message for the first undone step', async () => {
  reset()
  const { root } = node({ factory: 'none' })
  await startCards.ensureStartCards(root, { auth: () => ({ loggedIn: false }) })
  const open = asks.open(root).map((a) => a.check).sort()
  assert.deepEqual(open, ['factory', 'start:claude', 'start:element', 'zone'])
  assert.equal(sent.length, 1, `one message, got ${sent.length}`)
  assert.match(sent[0].text, /Первые шаги · шаг 1 из 5/)
  assert.match(sent[0].text, /🔴 <b>1\. Подписка Claude Code<\/b> {2}← сейчас\n✅ 2\. Telegram\n🔴 3\. Фабрика ботов/)
  rmSync(root, { recursive: true, force: true })
})

await test('the person-asks file stays one JSON list after the queue wrote its marks', () => {
  const { root } = node({ factory: 'ready' })
  const a = asks.add(root, { text: 'x' })
  asks.setTgWait(root, a.id, true)
  assert.ok(Array.isArray(JSON.parse(readFileSync(asks.file(root), 'utf8'))))
  rmSync(root, { recursive: true, force: true })
})

console.log(`card-queue: ${passed} passed${process.exitCode ? ' — FAILED' : ''}`)
