// Node step 946-2 — the node says «busy» while the agent cannot read. The queue lines are the shape Claude Code 2.1.341 writes into a
// session's transcript (measured 2026-12-11 in the main agent's own conversation): enqueue with content, dequeue without, remove with
// content (absorbed mid-turn). A fake Telegram; no network, no model.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const b = req(join(ROOT, 'lib', 'agent-kit', 'busy-line.cjs'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }

const T0 = Date.parse('2026-12-10T17:26:02Z')
const iso = (s) => new Date(T0 + s * 1000).toISOString()
const msg = (id, text = 'Ну и?') => `<channel source="plugin:telegram:telegram" chat_id="11" message_id="${id}" user="roma" user_id="11" ts="x">\n${text}\n</channel>`
const enq = (s, id) => ({ type: 'queue-operation', operation: 'enqueue', timestamp: iso(s), content: msg(id) })
const deq = (s, id = 9) => [{ type: 'queue-operation', operation: 'dequeue', timestamp: iso(s) }, { type: 'user', timestamp: iso(s), message: { role: 'user', content: msg(id) } }]
const rem = (s, id) => ({ type: 'queue-operation', operation: 'remove', timestamp: iso(s), content: msg(id), reason: 'absorbed_mid_turn' })
const tool = (s) => ({ type: 'assistant', timestamp: iso(s), message: { content: [{ type: 'tool_use', name: 'Bash' }] } })
const nodeLine = (s) => ({ type: 'queue-operation', operation: 'enqueue', timestamp: iso(s), content: '⟦node · permission · root⟧ …' })

const tmp = mkdtempSync(join(tmpdir(), 'busy-'))
let n = 0
const setup = (lines) => {
  const root = join(tmp, `n${++n}`)
  mkdirSync(join(root, 'data', 'node', 'progress'), { recursive: true })
  writeFileSync(join(root, 'data', 'node', 'progress', 'build-11.json'), JSON.stringify({ lines: [{ at: '17:26:02', who: 'главный агент', what: 'передаю задачу root' }] }))
  const file = join(root, 't.jsonl')
  writeFileSync(file, lines.map((l) => JSON.stringify(l)).join('\n') + '\n')
  return { root, file }
}
const tg = () => { const sent = []; const gone = []; return { sent, gone, bot: { service: 'build', chats: ['11'], lang: 'ru' }, send: async (chat, text) => { sent.push({ chat, text }); return 900 + sent.length }, vanish: async (chat, id) => { gone.push([chat, id]) } } }

await t('the queue: enqueue → dequeue / remove leaves nothing; the person\'s messages only, oldest first', () => {
  assert.deepEqual(b.pendingOf([enq(0, 1), ...deq(1, 1)]), [])
  assert.deepEqual(b.pendingOf([enq(0, 1), { type: 'queue-operation', operation: 'dequeue', timestamp: iso(1) }]).map((x) => x.message), ['1'], 'a bare dequeue is not a read — the words must reach the conversation')
  assert.deepEqual(b.pendingOf([enq(0, 1), enq(2, 2), rem(3, 2)]).map((x) => x.message), ['1'])
  assert.deepEqual(b.pendingOf([nodeLine(0), enq(1, 5), enq(2, 6)]).map((x) => x.message), ['5', '6'])
  assert.deepEqual(b.pendingOf([nodeLine(0), ...deq(1, 3), enq(2, 7)]).map((x) => x.chat), ['11'])
})
await t('fractera.ai 17:26–17:36: one line after 20 s, none for every next «Ну?», gone 30 s after the queue is read', async () => {
  const lines = [tool(0), enq(314, 191), enq(352, 192), enq(408, 193), enq(447, 194)]
  const { root, file } = setup(lines)
  const io = tg()
  assert.equal(await b.tick({ root, element: 'build', file, now: T0 + 320_000, ...io }), 'waiting', 'under 20 s')
  assert.equal(await b.tick({ root, element: 'build', file, now: T0 + 340_000, ...io }), 'sent')
  assert.equal(io.sent.length, 1)
  assert.match(io.sent[0].text, /Вижу ваше сообщение\. Главный агент сейчас занят \(передаю задачу root\) уже 6 мин/)
  assert.doesNotMatch(io.sent[0].text, /Ну и/, 'never the person\'s words')
  const st2 = setup(lines)
  assert.equal(await b.tick({ root: st2.root, element: 'build', file: st2.file, now: T0 + 340_000, stopped: true, ...tg() }), 'stopped', 'a standing account is the stop line\'s, never «busy»')
  for (const s of [360, 420, 480, 540]) assert.equal(await b.tick({ root, element: 'build', file, now: T0 + s * 1000, ...io }), 'already')
  assert.equal(io.sent.length, 1)
  writeFileSync(file, readFileSync(file, 'utf8') + [rem(594, 191), rem(594, 192), rem(594, 193), rem(594, 194)].map((l) => JSON.stringify(l)).join('\n') + '\n')
  assert.equal(await b.tick({ root, element: 'build', file, now: T0 + 600_000, ...io }), 'cleared')
  assert.deepEqual(io.gone, [['11', 901]])
  assert.equal(await b.tick({ root, element: 'build', file, now: T0 + 610_000, ...io }), 'none')
})
await t('negatives: nothing queued, the node\'s own lines queued, another chat, no transcript — nothing sent', async () => {
  for (const lines of [[tool(0)], [tool(0), nodeLine(1)], [tool(0), enq(1, 9), ...deq(2, 9)]]) {
    const { root, file } = setup(lines); const io = tg()
    assert.equal(await b.tick({ root, element: 'build', file, now: T0 + 600_000, ...io }), 'none')
    assert.equal(io.sent.length, 0)
  }
  const { root, file } = setup([tool(0), { ...enq(1, 9), content: msg(9).replace('chat_id="11"', 'chat_id="77"') }])
  const io = tg()
  assert.equal(await b.tick({ root, element: 'build', file, now: T0 + 600_000, ...io }), 'no-bot')
  assert.equal(await b.tick({ root, element: 'build', file: null, now: T0, ...io }), 'none')
  const old = setup([tool(0), enq(1, 385)])
  assert.equal(await b.tick({ root: old.root, element: 'build', file: old.file, now: T0 + 600_000, since: T0 + 60_000, ...io }), 'none', 'a message of a session before this one (✗ 01:33, never read) is not this session\'s queue')
  assert.equal(io.sent.length, 0)
})
await t('an element is named; the transcript is found by Claude Code\'s own folder name; the bridge starts it for channel sessions, never behind a wall', () => {
  assert.match(b.lineFor({ lang: 'en', element: 'shop1', name: 'Ceramics', what: null, since: T0, now: T0 + 45_000 }), /The agent «Ceramics» is busy \(working\) for 45 s/)
  const home = join(tmp, 'home'); const cwd = '/Users/x/web4-node-starter-kit/WEB4-ITEMS/user/root'
  const conv = '8ceec8bd-4511-4cf6-8cb3-d445f89de857'
  mkdirSync(join(home, 'projects', '-Users-x-web4-node-starter-kit-WEB4-ITEMS-user-root'), { recursive: true })
  writeFileSync(join(home, 'projects', '-Users-x-web4-node-starter-kit-WEB4-ITEMS-user-root', `${conv}.jsonl`), '')
  assert.ok(b.transcriptOf(home, cwd, conv))
  assert.equal(b.transcriptOf(home, cwd, '../../etc/passwd'), null)
  const src = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'bridge.cjs'), 'utf8')
  assert.match(src, /if \(viaChannel && mode !== 'work' && !walled\) watchBusy\(born, element\)/)
  const w = src.slice(src.indexOf('function watchBusy('), src.indexOf('s.busyTimer = setInterval'))
  assert.ok(w.indexOf('const busy = require') < w.indexOf('busy.fresh()'), 'the module is loaded before its first use')
})
// ✗ 2026-12-11 10:59 (Roma's screen 446): the line said «запускаю -s» — the progress phrase took npm's own flag for the script
await t('the phrase names the script, never npm\'s flags — negative: the old «-s»', () => {
  const p = req(join(ROOT, 'lib', 'agent-kit', 'progress.cjs'))
  assert.deepEqual(p.phraseOf('Bash', { command: 'npm run -s prove:build-wall 2>&1 | tail -1' }), ['npm', 'prove:build-wall'])
  assert.deepEqual(p.phraseOf('Bash', { command: 'npm run -s -q check:x' }), ['npm', 'check:x'])
  assert.deepEqual(p.phraseOf('Bash', { command: 'npm run --silent person' }), ['person'])
})
rmSync(tmp, { recursive: true, force: true })
console.log(`===BUSY_LINE_TEST${process.exitCode ? '_FAILED' : '_OK'}=== ${passed} passed`)
