// Node step 947-2 (Roma 2026-12-11, Telegram 452): the repeats of a signal leave the chat together — a newer battery notice takes the older
// ones' messages out, «Понятно» takes the whole group out; a message older than Telegram's 48 hours loses its button instead; a reminder is
// never retracted (negative). A fake Telegram; no network.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const notices = req(join(ROOT, 'lib', 'node', 'notices.cjs'))
const { retract } = req(join(ROOT, 'lib', 'node', 'notice-retract.cjs'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const tmp = mkdtempSync(join(tmpdir(), 'retract-'))
const root = join(tmp, 'n')
const d = join(root, 'data', 'services', 'build', 'channel', 'telegram')
mkdirSync(d, { recursive: true })
writeFileSync(join(d, '.env'), 'TELEGRAM_BOT_TOKEN=TOKEN-build\n')
writeFileSync(join(d, 'access.json'), JSON.stringify({ allowFrom: ['11'] }))
const calls = []
const old = new Set()
const fetchFn = async (url, init) => { const method = String(url).split('/').pop(); const body = JSON.parse(init.body); calls.push({ method, id: body.message_id }); return { json: async () => ({ ok: !(method === 'deleteMessage' && old.has(body.message_id)) }) } }

await t('a newer battery notice replaces the older ones — their messages leave the chat', async () => {
  const a = notices.add(root, { kind: 'battery', from: 'build', text: 'заряд 20 %' }); notices.setMsg(root, a.id, 'build', '11', 501)
  const b = notices.add(root, { kind: 'battery', from: 'build', text: 'заряд 10 %' }); notices.setMsg(root, b.id, 'build', '11', 502)
  assert.deepEqual(b.replaced.map((x) => x.id), [a.id])
  calls.length = 0
  assert.deepEqual(await retract(root, b.replaced, { fetchFn }), { deleted: 1, unbuttoned: 0, failed: 0 })
  assert.deepEqual(calls, [{ method: 'deleteMessage', id: 501 }])
})
await t('«Понятно» takes the open group out; a message older than 48 hours loses its button instead', async () => {
  const c = notices.add(root, { kind: 'battery', from: 'build', text: 'заряд 5 %' }); notices.setMsg(root, c.id, 'build', '11', 503)
  old.add(503)
  const n = notices.seen(root, c.id)
  assert.deepEqual(n.group.map((x) => x.id), [c.id], 'the open one — the replaced ones were taken out when replaced')
  calls.length = 0
  assert.deepEqual(await retract(root, n.group, { fetchFn }), { deleted: 0, unbuttoned: 1, failed: 0 })
  assert.deepEqual(calls.map((x) => x.method), ['deleteMessage', 'editMessageReplyMarkup'])
})
await t('negatives: a reminder replaces nothing and its «Понятно» retracts nothing', async () => {
  const r1 = notices.add(root, { kind: 'reminder', from: 'build', text: 'позвонить' })
  const r2 = notices.add(root, { kind: 'reminder', from: 'build', text: 'позвонить ещё' })
  assert.equal(r2.replaced, undefined)
  assert.equal(notices.seen(root, r1.id).group, undefined)
})
rmSync(tmp, { recursive: true, force: true })
console.log(`===NOTICE_RETRACT_TEST${process.exitCode ? '_FAILED' : '_OK'}=== ${passed} passed`)
