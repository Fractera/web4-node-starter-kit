// Node step 829: the effort button that turns a sleeping element's agent on. ✗ 2026-11-21 16:25, the new element j58fl (the owner:
// «что бы я не нажимал на секунду выскакивает слово загрузка»): the start waited for the channel and the paste for two minutes while the
// question kept its buttons (once the session runs, its plugin reads the bot and drops them), then said «включён» although the person's
// message never reached the agent. `npm run test:wake-button`.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const KIT = join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'telegram.cjs')
const tmp = mkdtempSync(join(tmpdir(), 'wake-button-'))
const put = (p, text) => { mkdirSync(dirname(join(tmp, p)), { recursive: true }); writeFileSync(join(tmp, p), text) }
const EL = 'el829'
put(`data/services/${EL}/channel/telegram/access.json`, JSON.stringify({ allowFrom: ['111'] }))
put(`data/services/${EL}/channel/telegram/person.json`, JSON.stringify({ lang: 'ru' }))
process.chdir(tmp) // the kit reads the node's root from the working folder at load
const telegram = createRequire(import.meta.url)(KIT)

let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }

/** A fake Bot API: every call recorded in order, with the moment the starter ran among them. */
const calls = []
globalThis.fetch = async (url, init) => {
  const method = String(url).split('/').pop()
  calls.push({ method, body: JSON.parse(init?.body ?? '{}') })
  return { json: async () => ({ ok: true, result: { message_id: 900 + calls.length } }) }
}
/** Every text the bot put into a chat (a new message, not an edit of the question). */
const said = () => calls.filter((c) => c.body?.chat_id && typeof c.body.text === 'string' && !c.method.startsWith('edit')).map((c) => c.body.text).join('\n')
const pending = (id) => put(`data/services/${EL}/wake/pending.json`, JSON.stringify({ id, createdAt: new Date().toISOString(), items: [{ kind: 'human', text: 'Привет как дела', from: '', about: '', declineUrl: '', at: new Date().toISOString() }], asked: [{ chat: '111', messageId: 77 }] }))
const press = (id, data) => telegram.onButton(EL, 'TOKEN', { id: 'q1', from: { id: 111 }, data: `wake:${id}:${data}` })

await t('829: the buttons leave the question at the press — before the agent is started, not minutes later', async () => {
  calls.length = 0
  pending('aa11')
  telegram.setStarter(async () => {
    calls.push({ method: '(starter)' })
    return { ok: true, model: 'opus', effort: 'high', channelReady: async () => ({ up: true, seconds: 7, pasted: true }) }
  })
  await press('aa11', 'fx:high')
  const order = calls.map((c) => c.method)
  const off = order.indexOf('editMessageReplyMarkup')
  assert.ok(off >= 0 && off < order.indexOf('(starter)'), order.join(' → '))
  assert.deepEqual(calls[off].body.reply_markup, { inline_keyboard: [] })
  const text = said()
  assert.match(text, /включён и получил ваше сообщение/)
})

await t('829: the message did not reach the agent (pasted false) — the bot says so and asks to write again, never «получил»', async () => {
  calls.length = 0
  pending('bb22')
  telegram.setStarter(async () => ({ ok: true, model: 'opus', effort: 'high', channelReady: async () => ({ up: true, seconds: 7, pasted: false }) }))
  await press('bb22', 'fx:high')
  const text = said()
  assert.match(text, /не дошло/)
  assert.match(text, /Напишите ещё раз/)
  assert.doesNotMatch(text, /получил ваше сообщение/)
})

await t('829 negative: the agent turned on with no message waiting — plain «включён — пишите ему», no false alarm', async () => {
  calls.length = 0
  put(`data/services/${EL}/wake/pending.json`, JSON.stringify({ id: 'cc33', createdAt: new Date().toISOString(), items: [], asked: [{ chat: '111', messageId: 78 }] }))
  telegram.setStarter(async () => ({ ok: true, model: 'opus', effort: 'high', channelReady: async () => ({ up: true, seconds: 7 }) }))
  await press('cc33', 'fx:high')
  const text = said()
  assert.match(text, /включён — пишите ему/)
  assert.doesNotMatch(text, /не дошло/)
})

await t('829 negative: a failed start puts the buttons back (the person can press again)', async () => {
  calls.length = 0
  pending('dd44')
  telegram.setStarter(async () => ({ ok: false, reason: 'busy' }))
  await press('dd44', 'fx:high')
  const back = calls.filter((c) => c.method === 'editMessageText').at(-1)
  assert.ok(back?.body.reply_markup?.inline_keyboard?.length > 0, 'the question has its buttons again')
})

// 937 (✗ 2026-12-08: the main agent woke with 28 of the owner's messages queued since 2026-11-16 — the queue was cleared only by the
// question's buttons, a bare «включить» started the agent and left it to grow). The bare word carries what waits and clears the queue.
put(`data/services/${EL}/channel/telegram/.token.node`, 'TELEGRAM_BOT_TOKEN=123456:abcdefghijklmnopqrstuvwxyzABCDEFGH\n')
globalThis.__web4ClaudeAccount = { ownOnly: () => true, ownSignedIn: () => true }
globalThis.__web4NodeCommands = { bareOf: (text) => (/^включить$/i.test(String(text).trim()) ? 'on' : null) }
/** One read of the bot that returns this one message of the admitted person. */
const tick = async (text) => {
  let first = true
  const real = globalThis.fetch
  globalThis.fetch = async (url, init) => {
    const method = String(url).split('/').pop()
    if (method === 'getUpdates') {
      const r = first ? [{ update_id: 5, message: { message_id: 42, date: 1765208460, chat: { id: 111, type: 'private' }, from: { id: 111, first_name: 'Roma' }, text } }] : []
      first = false
      return { json: async () => ({ ok: true, result: r }) }
    }
    return real(url, init)
  }
  try { await telegram.idleTick(EL) } finally { globalThis.fetch = real }
}
const pendingNow = () => { try { return JSON.parse(readFileSync(join(tmp, `data/services/${EL}/wake/pending.json`), 'utf8')) } catch { return null } }

await t('937: a bare «включить» carries the waiting message into the start and clears the queue', async () => {
  calls.length = 0
  pending('ee55')
  let got = null
  telegram.setStarter(async (_s, opts) => { got = opts; return { ok: true, channelReady: async () => ({ up: true, seconds: 3, pasted: true }) } })
  await tick('включить')
  assert.match(String(got?.text ?? ''), /Привет как дела/)
  assert.equal(pendingNow(), null, 'the queue is gone')
})

await t('937 negative: «включить» with nothing waiting starts with no task', async () => {
  calls.length = 0
  rmSync(join(tmp, `data/services/${EL}/wake/pending.json`), { force: true })
  let got = null
  telegram.setStarter(async (_s, opts) => { got = opts; return { ok: true, channelReady: async () => ({ up: true, seconds: 3 }) } })
  await tick('включить')
  assert.equal(got?.text, undefined)
})

await t('937 negative: the start failed — the queue stays for the next press', async () => {
  calls.length = 0
  pending('ff66')
  telegram.setStarter(async () => ({ ok: false, reason: 'busy' }))
  await tick('включить')
  assert.equal(pendingNow()?.id, 'ff66')
})

await t('937: a message that waits carries its own time, so it is never taken for a new one', async () => {
  calls.length = 0
  rmSync(join(tmp, `data/services/${EL}/wake/pending.json`), { force: true })
  telegram.setStarter(async () => ({ ok: true }))
  await tick('как дела')
  assert.match(String(pendingNow()?.items?.[0]?.text ?? ''), /\(написано 2025-12-08 15:41 UTC\), пока ты был выключен/)
})

await t('937: a session started by another road (terminal, build return) takes the queue — its texts, the file gone, the buttons off', async () => {
  calls.length = 0
  pending('gg77')
  const q = telegram.takeQueue(EL)
  assert.match(q.text, /Привет как дела/)
  assert.equal(pendingNow(), null)
  await new Promise((r) => setTimeout(r, 20))
  assert.ok(calls.some((c) => c.method === 'editMessageReplyMarkup' && c.body.message_id === 77), 'the question lost its buttons')
})

await t('937 negative: nothing waits — takeQueue gives nothing and touches no message', async () => {
  calls.length = 0
  const q = telegram.takeQueue(EL)
  assert.equal(q.text, '')
  assert.equal(calls.length, 0)
})

await t('934-E3: while the install agent reads the bot (its lock names a live pid) the core does not read it at all', async () => {
  calls.length = 0
  put(`data/services/${EL}/channel/telegram/install-agent.json`, JSON.stringify({ pid: process.pid }))
  let started = false
  telegram.setStarter(async () => { started = true; return { ok: true } })
  let asked = 0
  const real = globalThis.fetch
  globalThis.fetch = async (url, init) => { if (String(url).endsWith('/getUpdates')) asked++; return real(url, init) }
  try { await telegram.idleTick(EL) } finally { globalThis.fetch = real }
  assert.equal(asked, 0, 'getUpdates was called')
  assert.equal(started, false)
})

await t('934-E3 negative: a lock of a dead install agent is no reader — the core reads the bot again', async () => {
  put(`data/services/${EL}/channel/telegram/install-agent.json`, JSON.stringify({ pid: 999999 }))
  let started = null
  telegram.setStarter(async (_s, opts) => { started = opts; return { ok: true, channelReady: async () => ({ up: true, seconds: 1 }) } })
  await tick('включить')
  assert.ok(started, 'the bare word started the agent')
  rmSync(join(tmp, `data/services/${EL}/channel/telegram/install-agent.json`), { force: true })
})

process.chdir(ROOT)
rmSync(tmp, { recursive: true, force: true })
console.log(process.exitCode ? `===WAKE_BUTTON_FAILED=== ${passed} passed` : `===WAKE_BUTTON_OK=== ${passed} passed`)
process.exit()
