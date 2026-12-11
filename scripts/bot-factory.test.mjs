// THE NODE'S BOT FACTORY ON A STUBBED TELEGRAM (node step 894-1): `lib/node/bot-factory.cjs` — save (a bot of its own, management on,
// or nothing written), the link (one per element and asker), drain (a made bot handed once, matched by its suggested name or the only
// fresh link, else told as an orphan), the lock. No network, no key, no node file touched: a temporary root.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const req = createRequire(import.meta.url)
const factory = req('../lib/node/bot-factory.cjs')

const TOKEN = '7000000001:AAHfactoryfactoryfactoryfactory1234' // 35 after the colon, as Telegram's
const OTHER = '7000000002:AAHelementelementelementelement1234'

/** A Telegram that answers by method; every call is recorded (method, body). */
function stubTelegram(handlers) {
  const calls = []
  const f = async (url, opts) => {
    const method = String(url).split('/').pop()
    const body = opts?.body ? JSON.parse(opts.body) : {}
    calls.push({ method, body, token: String(url).split('/bot')[1]?.split('/')[0] })
    const h = handlers[method]
    const out = typeof h === 'function' ? h(body, calls) : h ?? { ok: true, result: true }
    return { status: 200, json: async () => out }
  }
  return { f, calls }
}

const fresh = () => mkdtempSync(join(tmpdir(), 'bot-factory-'))
let failed = 0
async function test(name, fn) {
  try { await fn(); console.log(`ok   ${name}`) } catch (e) { failed++; console.log(`FAIL ${name}\n     ${e?.stack ?? e}`) }
}

await test('a text without a token is refused and nothing is written', async () => {
  const root = fresh()
  const r = await factory.save(root, 'hello', { fetch: stubTelegram({}).f })
  assert.deepEqual(r, { ok: false, reason: 'bad-format' })
  assert.equal(existsSync(factory.files.factoryFile(root)), false)
  rmSync(root, { recursive: true, force: true })
})

await test('a token the node already uses for a bot is refused before Telegram is asked', async () => {
  const root = fresh()
  mkdirSync(join(root, 'data', 'services', 'dqtfc', 'channel', 'telegram'), { recursive: true })
  writeFileSync(join(root, 'data', 'services', 'dqtfc', 'channel', 'telegram', '.token.node'), `TELEGRAM_BOT_TOKEN=${TOKEN}\n`)
  const t = stubTelegram({})
  const r = await factory.save(root, `Use this token to access the HTTP API:\n${TOKEN}\nKeep your token secure`, { fetch: t.f })
  assert.deepEqual(r, { ok: false, reason: 'factory-token-in-use' })
  assert.equal(t.calls.length, 0)
  assert.equal(existsSync(factory.files.factoryFile(root)), false)
  rmSync(root, { recursive: true, force: true })
})

await test('a user account is not a factory', async () => {
  const root = fresh()
  const r = await factory.save(root, TOKEN, { fetch: stubTelegram({ getMe: { ok: true, result: { id: 1, is_bot: false, username: 'someone' } } }).f })
  assert.deepEqual(r, { ok: false, reason: 'factory-not-a-bot' })
  assert.equal(existsSync(factory.files.factoryFile(root)), false)
  rmSync(root, { recursive: true, force: true })
})

await test('management that Telegram does not switch on — refused, nothing written (negative control)', async () => {
  const root = fresh()
  const t = stubTelegram({ getMe: { ok: true, result: { id: 77, is_bot: true, username: 'node_factory_bot', can_manage_bots: false } }, setMySettings: { ok: false, description: 'Bad Request' } })
  const r = await factory.save(root, TOKEN, { fetch: t.f })
  assert.deepEqual(r, { ok: false, reason: 'factory-management-off' })
  assert.equal(existsSync(factory.files.factoryFile(root)), false)
  assert.deepEqual(t.calls.map((c) => c.method), ['getMe', 'setMySettings', 'getMe'])
  rmSync(root, { recursive: true, force: true })
})

await test('a real bot: the node switches management on itself, keeps the token 0600 and answers only its tail', async () => {
  const root = fresh()
  let on = false
  const t = stubTelegram({
    getMe: () => ({ ok: true, result: { id: 77, is_bot: true, username: 'node_factory_bot', first_name: 'Фабрика', can_manage_bots: on } }),
    setMySettings: (b) => { on = b.can_manage_bots === true; return { ok: true, result: true } },
  })
  const r = await factory.save(root, TOKEN, { fetch: t.f })
  assert.deepEqual(r, { ok: true, username: 'node_factory_bot', tail: TOKEN.slice(-4), waited: [] })
  assert.equal(JSON.stringify(r).includes(TOKEN), false)
  const file = factory.files.factoryFile(root)
  // ✗ CI three-os, windows-latest, 4 red runs 2026-12-03 19:24 … 2026-12-04 04:23 («8 !== 384»): Windows keeps no POSIX mode bits —
  // the 0600 promise is checked where the node lives on POSIX (macOS, Linux servers).
  if (process.platform !== 'win32') assert.equal(statSync(file).mode & 0o777, 0o600)
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).token, TOKEN)
  assert.deepEqual(factory.state(root), { ready: true, username: 'node_factory_bot', id: 77, dead: null })
  assert.equal(JSON.stringify(factory.state(root)).includes(TOKEN), false)
  const methods = t.calls.map((c) => c.method)
  assert.ok(methods.includes('deleteWebhook'))
  assert.equal(methods.filter((m) => m === 'setMyDescription').length, 2) // en + ru
  assert.ok(t.calls.some((c) => c.method === 'setMyShortDescription' && c.body.language_code === 'ru'))
  rmSync(root, { recursive: true, force: true })
})

async function readyRoot() {
  const root = fresh()
  let on = false
  const t = stubTelegram({ getMe: () => ({ ok: true, result: { id: 77, is_bot: true, username: 'node_factory_bot', can_manage_bots: on } }), setMySettings: () => { on = true; return { ok: true, result: true } } })
  await factory.save(root, TOKEN, { fetch: t.f })
  return root
}

await test('names: Cyrillic to Latin, a digit first gets a letter, nothing Latin falls back', async () => {
  assert.equal(factory.slug('Рома 2'), 'roma_2')
  assert.equal(factory.slug('2 Редиски'), 'e_2_rediski')
  assert.equal(factory.slug('🙂🙂'), '')
  for (const name of ['Рома 2', 'Очень длинное имя элемента для проверки границы', '🙂', 'Shop!']) {
    const u = factory.suggestUsername(name, 'dqtfc')
    assert.match(u, /^[a-z][a-z0-9_]{1,26}_[0-9a-f]{4}_bot$/)
    assert.ok(u.length >= 5 && u.length <= 32, u)
  }
  assert.match(factory.suggestUsername('🙂', 'dqtfc'), /^dqtfc_[0-9a-f]{4}_bot$/)
})

await test('the link: none without a factory; one per element and asker for 30 minutes', async () => {
  const none = fresh()
  assert.deepEqual(factory.link(none, 'dqtfc', { name: 'Рома 2' }), { ok: false, reason: 'no-factory' })
  rmSync(none, { recursive: true, force: true })
  const root = await readyRoot()
  const a = factory.link(root, 'dqtfc', { name: 'Рома 2' })
  assert.equal(a.ok, true)
  assert.match(a.url, /^https:\/\/t\.me\/newbot\/node_factory_bot\/roma_2_[0-9a-f]{4}_bot\?name=%D0%A0%D0%BE%D0%BC%D0%B0%202$/)
  assert.equal(factory.link(root, 'dqtfc', { name: 'Рома 2' }).username, a.username)
  assert.notEqual(factory.link(root, 'dqtfc', { name: 'Рома 2', by: 'admin', account: 'anna@example.com' }).username, a.username)
  assert.equal(factory.waiting(root), true)
  assert.equal(JSON.stringify(a).includes(TOKEN), false)
  rmSync(root, { recursive: true, force: true })
})

const update = (id, botId, username, creatorId = 501) => ({ update_id: id, managed_bot: { user: { id: creatorId, first_name: 'Anna', language_code: 'es' }, bot: { id: botId, is_bot: true, username, first_name: 'X' } } })

await test('drain: a made bot goes to the element whose link suggested its name; the offset is confirmed', async () => {
  const root = await readyRoot()
  const a = factory.link(root, 'dqtfc', { name: 'Рома 2' })
  factory.link(root, 'k9u76', { name: 'Редиска' })
  const t = stubTelegram({
    getUpdates: (b) => (b.offset === 11 ? { ok: true, result: [] } : { ok: true, result: [update(10, 9001, a.username)] }),
    getManagedBotToken: (b) => (b.user_id === 9001 ? { ok: true, result: OTHER } : { ok: false }),
  })
  const seen = []
  const r = await factory.drain(root, { fetch: t.f, connect: async (x) => { seen.push(x); return { ok: true } } })
  assert.equal(r.ok, true)
  assert.deepEqual(r.connected, [{ element: 'dqtfc', username: a.username }])
  assert.equal(seen.length, 1)
  assert.equal(seen[0].element, 'dqtfc')
  assert.equal(seen[0].token, OTHER)
  assert.equal(seen[0].creator.id, 501)
  assert.ok(t.calls.some((c) => c.method === 'getUpdates' && c.body.offset === 11), 'confirmed with offset 11')
  assert.deepEqual(t.calls.find((c) => c.method === 'getUpdates').body.allowed_updates, ['managed_bot'])
  // the other link still waits; the connected one is gone
  const pend = JSON.parse(readFileSync(factory.files.pendingFile(root), 'utf8')).pending.map((x) => x.element)
  assert.deepEqual(pend, ['k9u76'])
  rmSync(root, { recursive: true, force: true })
})

await test('drain: the same bot twice (Telegram repeats) is connected once (negative control)', async () => {
  const root = await readyRoot()
  const a = factory.link(root, 'dqtfc', { name: 'Рома 2' })
  const t = stubTelegram({ getUpdates: { ok: true, result: [update(10, 9001, a.username), update(11, 9001, a.username)] }, getManagedBotToken: { ok: true, result: OTHER } })
  let n = 0
  await factory.drain(root, { fetch: t.f, connect: async () => { n++; return { ok: true } } })
  const t2 = stubTelegram({ getUpdates: { ok: true, result: [update(12, 9001, a.username)] }, getManagedBotToken: { ok: true, result: OTHER } })
  let refreshed = 0
  await factory.drain(root, { fetch: t2.f, connect: async () => { n++; return { ok: true } }, refresh: async () => { refreshed++ } })
  assert.equal(n, 1)
  assert.equal(refreshed, 1, 'a known bot coming again re-saves its token, never connects again')
  rmSync(root, { recursive: true, force: true })
})

await test('drain: a renamed bot — the only fresh link takes it; two fresh links — nobody guesses, the architect is told', async () => {
  const root = await readyRoot()
  factory.link(root, 'dqtfc', { name: 'Рома 2' })
  const t = stubTelegram({ getUpdates: { ok: true, result: [update(20, 9100, 'my_own_name_bot')] }, getManagedBotToken: { ok: true, result: OTHER } })
  const got = []
  await factory.drain(root, { fetch: t.f, connect: async (x) => { got.push(x.element); return { ok: true } } })
  assert.deepEqual(got, ['dqtfc'])
  rmSync(root, { recursive: true, force: true })

  const root2 = await readyRoot()
  factory.link(root2, 'dqtfc', { name: 'Рома 2' })
  factory.link(root2, 'k9u76', { name: 'Редиска' })
  const t2 = stubTelegram({ getUpdates: { ok: true, result: [update(21, 9200, 'renamed_bot')] }, getManagedBotToken: { ok: true, result: OTHER } })
  let connects = 0
  const told = []
  const r = await factory.drain(root2, { fetch: t2.f, connect: async () => { connects++; return { ok: true } }, orphan: async (o) => { told.push(o.reason) } })
  assert.equal(connects, 0)
  assert.deepEqual(told, ['no-match'])
  assert.equal(r.orphans, 1)
  assert.equal(t2.calls.some((c) => c.method === 'getManagedBotToken'), false, 'no token is taken for a bot nobody is sure of')
  rmSync(root2, { recursive: true, force: true })
})

await test('drain: a failed connection is told, its link is used up', async () => {
  const root = await readyRoot()
  const a = factory.link(root, 'dqtfc', { name: 'Рома 2' })
  const t = stubTelegram({ getUpdates: { ok: true, result: [update(30, 9300, a.username)] }, getManagedBotToken: { ok: true, result: OTHER } })
  const told = []
  const r = await factory.drain(root, { fetch: t.f, connect: async () => ({ ok: false, reason: 'has-a-bot' }), orphan: async (o) => { told.push(`${o.element}:${o.reason}`) } })
  assert.deepEqual(told, ['dqtfc:has-a-bot'])
  assert.equal(r.connected.length, 0)
  assert.equal(factory.waiting(root), false)
  rmSync(root, { recursive: true, force: true })
})

await test('drain: one reader at a time — a held lock answers busy and reads nothing', async () => {
  const root = await readyRoot()
  writeFileSync(join(root, 'data', 'node', 'bot-factory.lock'), String(Date.now()))
  const t = stubTelegram({})
  const r = await factory.drain(root, { fetch: t.f, connect: async () => ({ ok: true }) })
  assert.equal(r.busy, true)
  assert.equal(t.calls.length, 0)
  // a lock left by a crash is taken over after a minute
  writeFileSync(join(root, 'data', 'node', 'bot-factory.lock'), String(Date.now() - 120_000))
  const t2 = stubTelegram({ getUpdates: { ok: true, result: [] } })
  const r2 = await factory.drain(root, { fetch: t2.f, connect: async () => ({ ok: true }) })
  assert.equal(r2.busy, undefined)
  assert.equal(existsSync(join(root, 'data', 'node', 'bot-factory.lock')), false)
  rmSync(root, { recursive: true, force: true })
})

await test('restrict: the owner plus at most ten others, by Telegram ids only', async () => {
  const root = await readyRoot()
  const t = stubTelegram({ setManagedBotAccessSettings: { ok: true, result: true } })
  const r = await factory.restrict(root, 9001, ['90413601', 'x', 90413601, ...Array.from({ length: 12 }, (_, i) => 1000 + i)], { fetch: t.f })
  assert.equal(r.ok, true)
  const body = t.calls[0].body
  assert.equal(body.user_id, 9001)
  assert.equal(body.is_access_restricted, true)
  assert.equal(body.added_user_ids.length, 10)
  assert.equal(body.added_user_ids[0], 90413601)
  rmSync(root, { recursive: true, force: true })
})

await test('894-6: the factory card at birth — none before the node bot is connected, one card once it is, none when the factory is made', async () => {
  const ask = req('../lib/node/bot-factory-ask.cjs')
  const asks = req('../lib/node/person-asks.cjs')
  const saved = globalThis.fetch
  const tgStub = stubTelegram({ sendMessage: { ok: true, result: { message_id: 1 } } })
  globalThis.fetch = tgStub.f
  const nodeBot = (root, admitted) => {
    const d = join(root, 'data', 'services', 'build', 'channel', 'telegram')
    mkdirSync(d, { recursive: true })
    writeFileSync(join(d, '.env'), `TELEGRAM_BOT_TOKEN=${OTHER}\n`)
    if (admitted) writeFileSync(join(d, 'access.json'), JSON.stringify({ allowFrom: ['90413601'] }))
  }
  const cards = (root) => asks.open(root).filter((a) => a.check === 'factory').length
  try {
    const root = fresh()
    assert.deepEqual(await ask.ensureFactoryCard(root), { ok: false, reason: 'no-node-bot' })
    nodeBot(root, false) // negative: a token nobody was admitted to is not a connected bot yet
    assert.equal((await ask.ensureFactoryCard(root)).reason, 'no-node-bot')
    assert.equal(cards(root), 0)
    nodeBot(root, true)
    const r1 = await ask.ensureFactoryCard(root)
    assert.equal(r1.ok, true)
    const r2 = await ask.ensureFactoryCard(root)
    assert.equal(r2.already, true)
    assert.equal(r2.id, r1.id)
    assert.equal(cards(root), 1)
    assert.equal(tgStub.calls.filter((c) => c.method === 'sendMessage').length, 1, 'its message goes to Telegram once') // 639: остаётся (a test counting the card's one message)
    rmSync(root, { recursive: true, force: true })
    const made = await readyRoot() // negative: the factory is there — no card
    nodeBot(made, true)
    assert.deepEqual(await ask.ensureFactoryCard(made), { ok: false, reason: 'factory-ready' })
    assert.equal(cards(made), 0)
    rmSync(made, { recursive: true, force: true })
  } finally { globalThis.fetch = saved }
})

// 942 (Roma 2026-12-09, 166/168): the factory is believed only by Telegram — a dead one leaves the books and its card names it
const alive = req('../lib/node/bot-alive.cjs')
const dead401 = () => ({ status: 401, json: async () => ({ ok: false, error_code: 401, description: 'Unauthorized' }) })

await test('942: alive — Telegram answers 401: the factory is retired (no token kept), state says not ready and names the dead bot', async () => {
  const root = await readyRoot()
  const r = await factory.alive(root, { fresh: true, fetch: async () => dead401() })
  assert.equal(r.ready, false)
  assert.equal(r.retired, true)
  assert.equal(r.dead.username, 'node_factory_bot')
  assert.equal(r.dead.why, 'token-dead')
  assert.equal(existsSync(factory.files.factoryFile(root)), false)
  assert.equal(readFileSync(factory.files.deadFile(root), 'utf8').includes(TOKEN), false, 'the dead record never keeps the token')
  assert.equal(readFileSync(alive.files.cacheFile(root), 'utf8').includes(TOKEN), false, 'the cache keys a hash, never the token')
  assert.equal(factory.state(root).ready, false)
  assert.equal(factory.state(root).dead.username, 'node_factory_bot')
  assert.equal(factory.link(root, 'shop', { name: 'Shop' }).reason, 'no-factory', 'a dead factory hands out no link')
  rmSync(root, { recursive: true, force: true })
})

await test('942: alive — no answer from Telegram is never «dead»: the factory stays, unverified, and links are given (negative)', async () => {
  const root = await readyRoot()
  const r = await factory.alive(root, { fresh: true, fetch: async () => { throw new Error('ENETDOWN') } })
  assert.equal(r.ready, true)
  assert.equal(r.unverified, true)
  assert.equal(existsSync(factory.files.factoryFile(root)), true)
  assert.equal(factory.link(root, 'shop', { name: 'Shop' }).ok, true)
  const r500 = await factory.alive(root, { fresh: true, fetch: async () => ({ status: 502, json: async () => null }) })
  assert.equal(r500.ready, true, 'a 502 is Telegram having a bad minute, not a dead bot')
  rmSync(root, { recursive: true, force: true })
})

await test('942: alive — a live factory is untouched and its answer is kept: the next open asks Telegram nothing (negative)', async () => {
  const root = await readyRoot()
  const t = stubTelegram({ getMe: { ok: true, result: { id: 77, is_bot: true, username: 'node_factory_bot', can_manage_bots: true } } })
  assert.equal((await factory.alive(root, { fetch: t.f })).ready, true)
  assert.equal((await factory.alive(root, { fetch: t.f })).ready, true)
  assert.equal(t.calls.length, 1, 'one getMe for two opens — the poll costs a file read')
  assert.equal((await factory.alive(root, { fresh: true, fetch: t.f })).ready, true)
  assert.equal(t.calls.length, 2, 'a press asks Telegram again')
  assert.equal(existsSync(factory.files.deadFile(root)), false)
  rmSync(root, { recursive: true, force: true })
})

await test('942: alive — bot management switched off: the node switches it on once and believes getMe; still off → retired with that why', async () => {
  const root = await readyRoot()
  let on = false
  const t = stubTelegram({ getMe: () => ({ ok: true, result: { id: 77, is_bot: true, username: 'node_factory_bot', can_manage_bots: on } }), setMySettings: () => { on = true; return { ok: true, result: true } } })
  assert.equal((await factory.alive(root, { fresh: true, fetch: t.f })).ready, true)
  assert.equal(t.calls.filter((c) => c.method === 'setMySettings').length, 1)
  const stuck = stubTelegram({ getMe: { ok: true, result: { id: 77, is_bot: true, username: 'node_factory_bot', can_manage_bots: false } }, setMySettings: { ok: false, description: 'Forbidden' } })
  const r = await factory.alive(root, { fresh: true, fetch: stuck.f })
  assert.equal(r.ready, false)
  assert.equal(r.dead.why, 'management-off')
  rmSync(root, { recursive: true, force: true })
})

await test('942: the card names the dead bot and who waits (once each); a new factory clears the story and returns the waiters', async () => {
  const ask = req('../lib/node/bot-factory-ask.cjs')
  const asks = req('../lib/node/person-asks.cjs')
  const saved = globalThis.fetch
  const tgStub = stubTelegram({ sendMessage: { ok: true, result: { message_id: 1 } } })
  globalThis.fetch = tgStub.f
  try {
    const root = await readyRoot()
    const d = join(root, 'data', 'services', 'build', 'channel', 'telegram')
    mkdirSync(d, { recursive: true })
    writeFileSync(join(d, '.env'), `TELEGRAM_BOT_TOKEN=${OTHER}\n`)
    writeFileSync(join(d, 'access.json'), JSON.stringify({ allowFrom: ['90413601'] }))
    const waiter = { element: 'yulia', name: 'Юля тест два', account: 'yulia@example.com' }
    const r = await ask.check(root, { fresh: true, fetch: async () => dead401(), waiter })
    assert.equal(r.ready, false)
    await ask.check(root, { fresh: true, fetch: async () => dead401(), waiter })
    const cards = asks.open(root).filter((a) => a.check === 'factory')
    assert.equal(cards.length, 1, 'one card, never two')
    assert.match(`${cards[0].text} ${cards[0].why}`, /node_factory_bot/)
    assert.match(cards[0].why, /Юля тест два/)
    assert.equal(factory.dead(root).waiters.length, 1, 'the same person waits once')
    assert.equal(tgStub.calls.filter((c) => c.method === 'sendMessage').length, 1, 'the architect hears it once') // 639: остаётся (a test counting the card's one message)
    // the new factory
    let on = false
    const t = stubTelegram({ getMe: () => ({ ok: true, result: { id: 78, is_bot: true, username: 'new_factory_bot', can_manage_bots: on } }), setMySettings: () => { on = true; return { ok: true, result: true } } })
    const s = await factory.save(root, '7000000003:AAHnewfactorynewfactorynewfactory1234', { fetch: t.f })
    assert.equal(s.ok, true)
    assert.deepEqual(s.waited.map((x) => x.name), ['Юля тест два'])
    assert.equal(factory.dead(root), null)
    assert.equal(factory.state(root).ready, true)
    rmSync(root, { recursive: true, force: true })
    const none = fresh() // negative: never a factory — not «dead», no card about a dead bot
    assert.equal((await ask.check(none, { fresh: true, fetch: async () => dead401() })).dead, null)
    rmSync(none, { recursive: true, force: true })
  } finally { globalThis.fetch = saved }
})

await test('942-2: sweep — a dead element bot is retired (the person\'s things stay), its card names it once; a live and a silent bot are untouched (negatives)', async () => {
  const asks = req('../lib/node/person-asks.cjs')
  const saved = globalThis.fetch
  const root = fresh()
  const DEADT = '7000000005:AAHdeaddeaddeaddeaddeaddeaddeadd1234'
  const LIVET = '7000000006:AAHlivelivelivelivelivelivelivel1234'
  const SILENT = '7000000007:AAHsilentsilentsilentsilentsilen1234'
  const chan = (id, token, username) => {
    const d = join(root, 'data', 'services', id, 'channel', 'telegram')
    mkdirSync(join(d, 'inbox'), { recursive: true })
    writeFileSync(join(d, '.env'), `TELEGRAM_BOT_TOKEN=${token}\n`)
    writeFileSync(join(d, '.token.node'), `TELEGRAM_BOT_TOKEN=${token}\n`)
    writeFileSync(join(d, 'bot.json'), JSON.stringify({ name: id, username }))
    writeFileSync(join(d, 'access.json'), JSON.stringify({ allowFrom: ['90413601'] }))
    writeFileSync(join(d, 'inbox', 'photo.jpg'), 'x')
    return d
  }
  mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'), { recursive: true })
  writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: [{ id: 'shop', kind: 'user' }, { id: 'calm', kind: 'user' }] }))
  const shop = chan('shop', DEADT, 'shop_dead_bot')
  const build = chan('build', LIVET, 'node_main_bot')
  const calm = chan('calm', SILENT, 'calm_bot')
  const tgStub = async (url) => {
    const u = String(url)
    if (u.includes(DEADT)) return { status: 401, json: async () => ({ ok: false, error_code: 401, description: 'Unauthorized' }) }
    if (u.includes(SILENT)) throw new Error('ETIMEDOUT')
    if (u.includes('/getMe')) return { status: 200, json: async () => ({ ok: true, result: { id: 5, is_bot: true, username: 'node_main_bot' } }) }
    return { status: 200, json: async () => ({ ok: true, result: { message_id: 1 } }) }
  }
  globalThis.fetch = tgStub
  try {
    const r = await alive.sweep(root, { fetch: tgStub })
    assert.equal(r.checked, 3)
    assert.deepEqual(r.dead.map((d) => [d.id, d.username, d.news]), [['shop', 'shop_dead_bot', true]])
    for (const f of ['.env', '.token.node', 'bot.json']) assert.equal(existsSync(join(shop, f)), false, `${f} of the dead bot is gone`)
    for (const f of ['access.json', join('inbox', 'photo.jpg')]) assert.equal(existsSync(join(shop, f)), true, `${f} — the person's — stays`)
    assert.equal(alive.deadBot(root, 'shop').username, 'shop_dead_bot')
    assert.equal(readFileSync(join(shop, 'bot-dead.json'), 'utf8').includes(DEADT), false, 'no token in the record')
    const cards = asks.open(root).filter((a) => a.check === 'bot:shop')
    assert.equal(cards.length, 1)
    assert.match(cards[0].why, /shop_dead_bot/)
    assert.equal(existsSync(join(build, '.env')), true, 'a live bot is untouched')
    assert.equal(existsSync(join(calm, '.env')), true, 'a silent bot is never taken for dead')
    const again = await alive.sweep(root, { fetch: tgStub })
    assert.equal(again.dead.length, 0, 'nothing to retire twice')
    assert.equal(asks.open(root).filter((a) => a.check === 'bot:shop').length, 1, 'one card')
    // a race: a second reader that still saw the token retires again — no news, the record is not overwritten
    assert.equal(alive.retireBot(root, 'shop', 'token-dead').news, false)
    assert.equal(alive.deadBot(root, 'shop').username, 'shop_dead_bot')
  } finally { globalThis.fetch = saved; rmSync(root, { recursive: true, force: true }) }
})

// 948-2 (✗ fractera.ai 2026-12-11, Roma 484): the window first showed the bare «fractera_factory_bot» (taken) — the random part came only after ⟳
await test('the factory window\'s first username already carries its random part and is kept; never the bare «<node>_factory_bot»', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../lib/node/tg-app/factory-door.ts', import.meta.url), 'utf8')
  assert.match(src, /username: keptUsername\(root\) \?\? freshUsername\(root, lang\)/)
  assert.doesNotMatch(src, /`\$\{base\.slice\(0, 20\)\}_factory_bot`/)
  assert.match(src, /function freshUsername[\s\S]*_factory_\$\{randomBytes\(2\)\.toString\("hex"\)\}_bot[\s\S]*writeFileSync\(suggestFile\(root\)/)
})
if (failed) { console.log(`\n${failed} failed`); process.exit(1) }
console.log('\nbot-factory: all passed')
