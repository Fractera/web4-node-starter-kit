// 1003-3: an agent whose work was finished comes back after a core build with no words (✗ 2026-12-26 14:50: 360 thousand tokens for «моя работа
// была закончена до неё»), a cut one is told to go on; Claude Code's «Resume this conversation?» is answered by the node, not by a card to the
// person. A temporary node, a fake core that records what it is asked, the real pulse hook. No model, no network. `npm run test:last-turn`.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const { lastTurn, startsFresh } = require('../lib/agent-kit/last-turn.cjs')
const dialog = require('../lib/agent-kit/dialog.cjs')
const root = mkdtempSync(join(tmpdir(), 'last-turn-'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const put = (rel, v) => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), typeof v === 'string' ? v : JSON.stringify(v)) }
/** An agent with this history, newest first: [event, minute, session, more]. */
const agent = (id, history, talk = 'aaa') => {
  put(`data/services/${id}/session-mode.json`, { running: true, conversation: talk })
  put(`data/services/${id}/pulse.json`, { history: history.map(([event, m, session = 'aaa', more = {}]) => ({ at: `2026-12-26T14:${String(m).padStart(2, '0')}:00.000Z`, event, session, ...more })) })
}
const DONE = { open: 0 }

agent('done', [['session-end', 41], ['turn-end', 30, 'aaa', DONE], ['turn-start', 22], ['turn-end', 10, 'aaa', DONE]])
agent('cut', [['session-end', 41], ['turn-start', 38], ['turn-end', 30, 'aaa', DONE]])
agent('killed', [['turn-start', 38], ['turn-end', 30, 'aaa', DONE]])
agent('waits', [['session-end', 41], ['turn-end', 30, 'aaa', { open: 1 }], ['turn-start', 22]])
agent('older', [['session-end', 41], ['turn-end', 30], ['turn-start', 22]])
agent('beside', [['session-end', 41], ['turn-end', 40, 'bbb', DONE], ['turn-start', 38], ['turn-start', 36, 'bbb']])

await t('a turn is ended, cut or unknown: by its own conversation, its background work and what the pulse says', () => {
  const how = Object.fromEntries(['done', 'cut', 'killed', 'waits', 'older', 'beside', 'nobody'].map((id) => [id, lastTurn(root, id).how]))
  assert.deepEqual(how, { done: 'ended', cut: 'cut', killed: 'cut', waits: 'cut', older: null, beside: 'cut', nobody: null })
  assert.equal(lastTurn(root, 'done').from, '2026-12-26T14:22:00.000Z')
})

await t('the real hook writes `open` at the end of a turn: 0 for nothing left, 2 for a command and a clock, none when Claude Code does not say', () => {
  const kit = join(root, 'lib', 'agent-kit')
  mkdirSync(kit, { recursive: true })
  for (const f of readdirSync(join(HERE, 'lib', 'agent-kit'))) if (/\.(cjs|json)$/.test(f)) cpSync(join(HERE, 'lib', 'agent-kit', f), join(kit, f))
  const end = (input) => {
    execFileSync(process.execPath, [join(kit, 'pulse.cjs'), 'hooked', 'turn-end'], { input: JSON.stringify({ session_id: 'aaa', last_assistant_message: 'ok', ...input }), stdio: ['pipe', 'ignore', 'ignore'], cwd: root })
    return JSON.parse(readFileSync(join(root, 'data', 'services', 'hooked', 'pulse.json'), 'utf8')).last.open
  }
  assert.equal(end({ background_tasks: [], session_crons: [] }), 0)
  assert.equal(end({ background_tasks: [{ id: 'b1', status: 'running' }], session_crons: [{ id: 'c1' }] }), 2)
  assert.equal(end({}), undefined)
})

await t('after a build: the finished one comes back with no words, the cut, the waiting and the unknown are told to go on, the main agent always', async () => {
  const woke = []
  const server = http.createServer((req, res) => { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => { if (req.url === '/api/agents/wake') woke.push(JSON.parse(b)); res.setHeader('content-type', 'application/json'); res.end('{"ok":true}') }) })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  process.env.FRACTERA_CORE_URL = `http://127.0.0.1:${server.address().port}`
  const ret = require('../lib/deploy/agent-return.cjs')
  put('data/node/agent-return.json', { what: 'core', sessions: ['done', 'cut', 'waits', 'older', 'build'].map((service) => ({ service, byPerson: true })) })
  const r = await ret.wakeAfter(root, 'the core build is good', () => {})
  server.closeAllConnections?.(); server.close()
  assert.deepEqual(r.back, ['done', 'cut', 'waits', 'older'])
  const said = Object.fromEntries(woke.map((w) => [w.service, w.text]))
  assert.equal(said.done, undefined)
  for (const id of ['cut', 'waits', 'older']) assert.match(said[id], /go on from where you stopped/)
  assert.match(said.build, /the core build has finished — the core build is good/)
})

await t('a long idle conversation begins anew only when its last turn ended and wrote the state record', () => {
  const cwd = join(root, 'el')
  const record = join(cwd, 'development-docs', 'current-step.md')
  assert.equal(startsFresh(root, 'done', cwd), false, 'no record')
  put('el/development-docs/current-step.md', 'where I stopped')
  const at = (m) => utimesSync(record, new Date(`2026-12-26T14:${m}:00Z`), new Date(`2026-12-26T14:${m}:00Z`))
  at('29'); assert.equal(startsFresh(root, 'done', cwd), true, 'written in the last turn')
  at('15'); assert.equal(startsFresh(root, 'done', cwd), false, 'an older record')
  at('39'); assert.equal(startsFresh(root, 'cut', cwd), false, 'a cut turn goes on')
  assert.equal(startsFresh(root, 'older', cwd), false, 'unknown goes on')
})

const SCREEN = (cursor) => [
  ' Resume this conversation?', '',
  ' This conversation has been inactive for 8h 58m and is 403.6k tokens long. Resuming it will use about 4% of your 5-hour usage limit.', '',
  ` ${cursor === 0 ? '❯' : ' '} 1. Resume`,
  ` ${cursor === 1 ? '❯' : ' '} 2. Start a new conversation  Claude can look this one up if you refer to it`, '',
  ' Enter to confirm · Esc to cancel',
].join('\r\n')
await t('«Resume this conversation?» is known by its options and the wanted one is pressed by looking; the limit\'s menu is another question', async () => {
  for (const [want, enterAt] of [[dialog.FRESH, 1], [dialog.RESUME, 0]]) {
    let cursor = 0, entered = null
    const s = { proc: { write: (k) => { if (k === '\r') entered = cursor; else { cursor += k === '\x1b[B' ? 1 : -1; dialog.feed(s, `\x1b[2J\x1b[H${SCREEN(cursor)}`) } } } }
    dialog.feed(s, SCREEN(0))
    const q = dialog.otherQuestion(await dialog.lines(s))
    assert.equal(dialog.resumeQuestion(q), true); assert.equal(dialog.limitMenu(q), false)
    assert.equal((await dialog.choose(s, want, { stepMs: 5 })).ok, true); assert.equal(entered, enterAt)
  }
  const other = { words: 'Resume?', options: [{ text: '1. Stop and wait for limit to reset' }, { text: '2. Upgrade your plan' }] }
  assert.equal(dialog.resumeQuestion(other), false); assert.equal(dialog.resumeQuestion(null), false)
})

rmSync(root, { recursive: true, force: true })
console.log(process.exitCode ? `===LAST_TURN_FAILED=== ${passed} passed` : `===LAST_TURN_OK=== ${passed} passed`)
process.exit()
