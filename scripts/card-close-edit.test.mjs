// Node step 947 (Roma 2026-12-11, Telegram 450: «лента завалена избыточными сообщениями с кнопками … а я что забыл выполнить это действие»):
// a card's close edits ITS OWN Telegram message — the button goes, the question stays under its outcome, no second message; a card moved
// down keeps its record; a closed card is never sent again with its button. A fake Telegram (global fetch stubbed); no network.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const asks = req(join(ROOT, 'lib', 'node', 'person-asks.cjs'))
const tg = req(join(ROOT, 'lib', 'node', 'person-asks-telegram.cjs'))
const progress = req(join(ROOT, 'lib', 'agent-kit', 'progress.cjs'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.stack?.split('\n').slice(0, 3).join('\n    ')}`) } }

const calls = []
let nextId = 100
globalThis.fetch = async (url, init) => {
  const method = String(url).split('/').pop()
  const body = init?.body ? JSON.parse(init.body) : {}
  calls.push({ method, body })
  return { status: 200, json: async () => (method === 'sendMessage' ? { ok: true, result: { message_id: ++nextId } } : { ok: true, result: true }) } // 639: остаётся — the test's fake Telegram
}
const tmp = mkdtempSync(join(tmpdir(), 'card-edit-'))
let n = 0
const node = () => {
  const root = join(tmp, `n${++n}`)
  const d = join(root, 'data', 'services', 'build', 'channel', 'telegram')
  mkdirSync(d, { recursive: true })
  writeFileSync(join(d, '.env'), 'TELEGRAM_BOT_TOKEN=TOKEN-build\n')
  writeFileSync(join(d, 'access.json'), JSON.stringify({ allowFrom: ['11'] }))
  writeFileSync(join(d, 'person.json'), JSON.stringify({ lang: 'ru' }))
  mkdirSync(join(root, 'data', 'node'), { recursive: true })
  return root
}

await t('the card is sent, its message is kept; its close edits THAT message — no button, the question stays, no second message', async () => {
  const root = node(); calls.length = 0
  const a = asks.add(root, { text: 'Собрать ядро на этом Маке', by: 'build' })
  const s = await tg.announce(root, a)
  assert.equal(s.sent, 1)
  asks.setTg(root, a.id, { via: s.via, sent: s.sent })
  const kept = asks.read(root).find((x) => x.id === a.id)
  assert.equal(kept.tg.msgs['11'], 101, 'the message id survives setTg')
  assert.match(kept.tg.html, /Собрать ядро/)
  calls.length = 0
  const done = asks.done(root, a.id)
  assert.equal(await tg.closed(root, done, 'closed'), 'edited')
  assert.deepEqual(calls.map((c) => c.method), ['editMessageText'])
  assert.equal(calls[0].body.message_id, 101)
  assert.deepEqual(calls[0].body.reply_markup, { inline_keyboard: [] })
  assert.match(calls[0].body.text, /^✓ Закрыто в пульте: «Собрать ядро на этом Маке»\n\n/)
})
await t('a card from before 947 (no message kept) — the closing line as before (negative)', async () => {
  const root = node()
  const a = asks.add(root, { text: 'Старая карточка', by: 'build' })
  asks.setTg(root, a.id, { via: 'build', sent: 1 })
  calls.length = 0
  assert.equal(await tg.closed(root, asks.done(root, a.id), 'closed'), 'ok')
  assert.deepEqual(calls.map((c) => c.method), ['sendMessage']) // 639: остаётся — the old closing line, asserted
})
await t('a card moved down keeps its record; a closed card is never sent again with its button', async () => {
  const root = node()
  const a = asks.add(root, { text: 'Карточка внизу', by: 'build' })
  const s = await tg.announce(root, a); asks.setTg(root, a.id, { via: s.via, sent: s.sent })
  const id = asks.read(root).find((x) => x.id === a.id).tg.msgs['11']
  calls.length = 0
  const moved = await progress.cardsDown(root, 'build', 'TOKEN-build', '11', id + 50)
  assert.deepEqual(moved, [id])
  const now = asks.read(root).find((x) => x.id === a.id).tg.msgs['11']
  assert.notEqual(now, id, 'the record follows the new message')
  asks.done(root, a.id)
  calls.length = 0
  assert.deepEqual(await progress.cardsDown(root, 'build', 'TOKEN-build', '11', now + 50), [], 'closed — not moved, not resent')
  assert.equal(calls.length, 0)
})
// 947-3 (✗ fractera.ai 2026-12-11 12:06, Roma 460, 466): the delete door closed the card by asks.done alone — its button stayed live
await t('ANY road that closes a card takes its button away — done or drop with no explicit call; an explicit call after it does nothing', async () => {
  await new Promise((r) => setTimeout(r, 50)) // the closes of the tests above finish first
  for (const [how, word] of [['done', /^✓ Закрыто в пульте/], ['drop', /^✓ Запрос снят/]]) {
    const root = node()
    const a = asks.add(root, { text: 'Удалить «Аня · учёба и дела»', by: 'build' })
    const s = await tg.announce(root, a); asks.setTg(root, a.id, { via: s.via, sent: s.sent })
    calls.length = 0
    const closedCard = asks[how](root, a.id)
    await new Promise((r) => setTimeout(r, 50))
    assert.deepEqual(calls.map((c) => c.method), ['editMessageText'], how + ' ' + JSON.stringify(calls).slice(0, 300))
    assert.match(calls[0].body.text, word)
    assert.equal(await tg.closed(root, closedCard, 'closed'), 'already', 'once per card')
    assert.equal(calls.length, 1)
  }
})
rmSync(tmp, { recursive: true, force: true })
console.log(`===CARD_CLOSE_EDIT_TEST${process.exitCode ? '_FAILED' : '_OK'}=== ${passed} passed`)
