// Node step 902 (Roma 3118, 3120): the person's time zone (lib/node/person-zone.cjs) and the release notice said once with the person's
// dated refusal (lib/node/update-notice.cjs). `node scripts/time-and-updates.test.mjs`.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const zone = req(join(ROOT, 'lib', 'node', 'person-zone.cjs'))
const upd = req(join(ROOT, 'lib', 'node', 'update-notice.cjs'))
const asks = req(join(ROOT, 'lib', 'node', 'person-asks.cjs'))
let passed = 0
const t = (name, fn) => { try { fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const tmp = mkdtempSync(join(tmpdir(), 'time-updates-'))

t('902-1 a wall time in Madrid is the right UTC in winter, in summer and across the spring change', () => {
  assert.equal(zone.convert('2026-12-03 09:00', 'Europe/Madrid', 'UTC'), '2026-12-03 08:00')
  assert.equal(zone.convert('2026-07-01 09:00', 'Europe/Madrid', 'UTC'), '2026-07-01 07:00')
  assert.equal(zone.convert('2026-03-29 04:30', 'Europe/Madrid', 'UTC'), '2026-03-29 02:30')
  assert.equal(zone.convert('9am', 'Europe/Madrid', 'UTC'), null, 'a bad shape is refused')
})
t('902-1 a zone is written only when the machine knows it; the architect\'s goes into the person\'s part once — negative: a made-up zone', () => {
  assert.equal(zone.get(tmp, 'build'), null)
  assert.equal(zone.set(tmp, 'build', 'Mars/Olympus').ok, false)
  assert.equal(zone.set(tmp, 'build', 'Europe/Madrid').tz, 'Europe/Madrid')
  zone.set(tmp, 'build', 'Europe/Kiev')
  const part = readFileSync(join(tmp, 'data', 'main-agent', 'CLAUDE.user.md'), 'utf8')
  assert.equal((part.match(/time zone:/g) ?? []).length, 1, 'the line is replaced, never repeated')
  assert.match(part, /Europe\/Kiev|Europe\/Kyiv/)
})
t('902-1 an element\'s bot without its own zone reads the architect\'s; with its own — its own', () => {
  assert.equal(zone.get(tmp, 'shop').own, false)
  zone.set(tmp, 'shop', 'Asia/Tokyo')
  assert.equal(zone.get(tmp, 'shop').tz, 'Asia/Tokyo')
  assert.equal(zone.get(tmp, 'build').tz.startsWith('Europe/'), true)
})
t('902-2 a card may carry the check «zone»; an unknown check is still refused', () => {
  const a = asks.add(tmp, { text: 'Какой у вас часовой пояс?', check: 'zone', answer: true })
  assert.equal(a.check, 'zone')
  assert.equal(asks.nodeChecked(a), true, 'the node closes it itself')
  assert.throws(() => asks.add(tmp, { text: 'x', check: 'zonee' }))
})

const offer = (version, security = false) => ({ version, notes: { ru: ['Первое', 'Второе'], en: ['One', 'Two'] }, security })
writeFileSync(join(tmp, 'RELEASE.json'), JSON.stringify({ version: '1.3.12' }))
t('902-4 a newer release is said once; the same release again is silent; an older or equal one is never said (negative)', () => {
  assert.equal(upd.check(tmp, { offer: offer('1.3.12') }), null)
  assert.equal(upd.check(tmp, { offer: offer('1.3.9') }), null)
  assert.equal(upd.check(tmp, { offer: offer('1.3.13') }).kind, 'new')
  assert.equal(upd.check(tmp, { offer: offer('1.3.13') }), null)
  assert.match(upd.lineFor({ kind: 'new', version: '1.3.13', notes: offer('x').notes }, 'ru'), /UPDATE_NEW.*«Первое»/)
})
t('902-4 a refusal keeps its date and silences 30 days; a security release still comes once', () => {
  const now = Date.parse('2026-12-03T12:00:00Z')
  upd.refuse(tmp, { now })
  assert.equal(upd.check(tmp, { now: now + 86400000, offer: offer('1.3.14') }), null)
  assert.equal(upd.check(tmp, { now: now + 86400000, offer: offer('1.3.15', true) }).kind, 'security')
  assert.equal(upd.check(tmp, { now: now + 2 * 86400000, offer: offer('1.3.15', true) }), null)
  assert.match(readFileSync(join(tmp, 'data', 'main-agent', 'CLAUDE.user.md'), 'utf8'), /refused them \(2026-12-03\)/)
})
t('902-4 after 30 days — one soft question with the count; a second refusal is kept with its own date', () => {
  const now = Date.parse('2026-12-03T12:00:00Z') + 31 * 86400000
  const n = upd.check(tmp, { now, offer: offer('1.3.40'), since: () => 27 })
  assert.equal(n.kind, 'ask-again'); assert.equal(n.count, 27)
  assert.equal(upd.check(tmp, { now: now + 3600000, offer: offer('1.3.40'), since: () => 27 }), null, 'asked once')
  upd.refuse(tmp, { now: now + 7200000 })
  assert.equal(upd.read(tmp).refusals.length, 2)
  assert.match(readFileSync(join(tmp, 'data', 'main-agent', 'CLAUDE.user.md'), 'utf8'), /2026-12-03, 2027-01-03/)
})

// 902-6 (Roma 3131): the network came back after a build ended without it — the button and the owed result go on the next sign of it
await (async () => {
  const notice = req(join(ROOT, 'lib', 'node', 'tg-build-notice.cjs'))
  const root = mkdtempSync(join(tmpdir(), 'heal-'))
  const d = join(root, 'data', 'services', 'build', 'channel', 'telegram')
  mkdirSync(d, { recursive: true })
  writeFileSync(join(d, '.env'), 'TELEGRAM_BOT_TOKEN=7000000002:AAHelementelementelementelement1234\n')
  writeFileSync(join(d, 'access.json'), JSON.stringify({ allowFrom: ['90413601'] }))
  mkdirSync(join(root, 'logs'), { recursive: true })
  mkdirSync(join(root, 'data', 'node'), { recursive: true })
  writeFileSync(join(root, 'logs', 'tg-menu.json'), JSON.stringify({ ok: false, why: 'fetch failed' }))
  writeFileSync(join(root, 'data', 'node', 'tg-build-owed.json'), JSON.stringify({ text: '✅ Сборка ядра завершена', owed: [{ chat: 90413601, id: 55 }] }))
  const calls = []
  const real = globalThis.fetch
  globalThis.fetch = async (url, o) => { calls.push(String(url).split('/').pop()); return { json: async () => ({ ok: true, result: { message_id: 56 } }) } }
  try {
    writeFileSync(join(root, 'data', 'node', 'tg-build.json'), '{}')
    const busy = await notice.heal(root, { force: true })
    t('902-6 while a build runs nothing is touched — negative: its own end sets everything', () => { assert.equal(busy.skipped, 'build-running'); assert.equal(calls.length, 0) })
    rmSync(join(root, 'data', 'node', 'tg-build.json'))
    const r = await notice.heal(root, { force: true })
    t('902-6 the owed result is delivered (the old message edited) and forgotten', () => {
      assert.equal(r.result, 'delivered')
      assert.ok(calls.includes('editMessageText'))
      assert.throws(() => readFileSync(join(root, 'data', 'node', 'tg-build-owed.json')))
    })
    const again = await notice.heal(root)
    t('902-6 at most once a minute', () => assert.equal(again.skipped, 'recent'))
  } finally { globalThis.fetch = real; rmSync(root, { recursive: true, force: true }) }
})()

rmSync(tmp, { recursive: true, force: true })
console.log(process.exitCode ? `===TIME_UPDATES_FAILED=== ${passed} passed` : `===TIME_UPDATES_OK=== ${passed} passed`)
