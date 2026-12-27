// 1003-4: the node restarts a live session in its same conversation (another model the person chose, another account of Claude Code). What still
// ran in the background dies with the old process, and the agent it was to wake stood still (✗ 2026-12-27 15:50, «Личный Штаб»: the whole run
// of its checks was cut by a press on Opus · max). So a session whose work was cut is told to go on, a finished one comes back with no words.
// The REAL bridge restarts made-up sessions of a temporary node; a stand-in for node-pty keeps the command line of every start. No model, no
// network, no real claude. About 8 s: the bridge itself waits for a quiet screen. `npm run test:restart-wakes`.
import assert from 'node:assert/strict'
import { chmodSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'restart-wakes-')))
const root = join(tmp, 'root'), home = join(tmp, 'home'), bin = join(tmp, 'bin')
const IDS = ['busy', 'done', 'asked', 'cut', 'shared', 'signed', 'calm', 'limit']
for (const d of [home, bin, join(root, 'WEB4-ITEMS-REGISTRY'), ...IDS.flatMap((id) => [join(root, 'data', 'services', id), join(root, 'WEB4-ITEMS', 'user', id)])]) mkdirSync(d, { recursive: true })
writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: IDS.map((id) => ({ id, kind: 'user' })) }))
symlinkSync(join(REPO, 'lib'), join(root, 'lib'), 'junction')
for (const f of ['claude', 'claude.exe', 'claude.cmd']) { writeFileSync(join(bin, f), '#!/bin/sh\necho "--effort <level> (low, medium, high, xhigh, max) --session-id --resume"\n'); chmodSync(join(bin, f), 0o755) }
Object.assign(process.env, { HOME: home, USERPROFILE: home, PATH: `${bin}${delimiter}${process.env.PATH ?? ''}` })
delete process.env.CLAUDE_CONFIG_DIR
process.chdir(root)

const KIT = process.env.KIT_DIR || join(REPO, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server')
const req = createRequire(join(KIT, 'bridge.cjs'))
// 🛑 `lib` is a link, so its modules know the REAL node by their own folder: at every start of a session the bridge brings the system part back
// from the last release (a temporary home has no owner's key) and starts the load rule. ✗ 2026-12-27 15:57: the first run of this very test put
// the old CLAUDE.md, the settings and 23 skills over the owner's. Both get a stand-in before the bridge is loaded.
const part = req.resolve(join(REPO, 'lib', 'agent-kit', 'system-part.cjs'))
req.cache[part] = { id: part, filename: part, loaded: true, exports: { restore: () => ({ node: false, restored: [] }), soulUserText: () => '', knownOwner: () => false, onNode: () => false } }
const child = req('node:child_process'), spawnReal = child.spawn
child.spawn = (cmd, args, ...rest) => (Array.isArray(args) && args.some((a) => /load-rule/.test(String(a))) ? { unref() {}, on() {} } : spawnReal(cmd, args, ...rest))
const starts = []
const pty = req.resolve('node-pty')
req.cache[pty] = { id: pty, filename: pty, loaded: true, exports: { spawn: (cmd, args, opts) => { starts.push({ id: opts.cwd.split(/[\\/]/).pop(), args }); return { pid: 0, onData() {}, onExit() {}, write() {}, resize() {}, kill() {} } } } }
const bridge = req('./bridge.cjs'), session = req('./session.cjs')
const resume = req(join(REPO, 'lib', 'agent-kit', 'resume.cjs'))
const alive = setInterval(() => {}, 500) // the bridge's own clocks do not hold a process

/** A live session of this element whose last turn ended like this. */
function live(id, last, service = id) {
  const cwd = join(root, 'WEB4-ITEMS', 'user', id), talk = `00000000-0000-4000-8000-${String(IDS.indexOf(id)).padStart(12, '0')}`
  const file = resume.journalDir(cwd, null)
  mkdirSync(file, { recursive: true })
  writeFileSync(join(file, `${talk}.jsonl`), `${JSON.stringify({ type: 'user', sessionId: talk, message: { role: 'user', content: 'go' } })}\n`)
  writeFileSync(join(root, 'data', 'services', id, 'session-mode.json'), JSON.stringify({ running: true, service: id, conversation: talk }))
  const at = (m) => new Date(Date.UTC(2026, 11, 27, 15, m)).toISOString()
  writeFileSync(join(root, 'data', 'services', id, 'pulse.json'), JSON.stringify({ last: { at: at(49), session: talk, ...last }, history: [{ at: at(49), session: talk, ...last }, { at: at(42), event: 'turn-start', session: talk }] }))
  const s = session.register({ service, pid: 0, cwd, channel: false, proc: { write() {}, kill() {} } })
  s.mode = { model: 'opus', effort: 'high', ultracode: false }
  return s
}
const ended = (open) => ({ event: 'turn-end', open })
const LIMIT = { event: 'turn-error', error: 'rate_limit' }

// the sign-in first: the bridge takes the list of live sessions at the call, the others are born after it
live('signed', ended(1)); live('calm', ended(0)); live('limit', LIMIT)
bridge.reviveLogin('node', { all: true })
live('busy', ended(2)); live('done', ended(0)); live('asked', ended(2)); live('cut', LIMIT); live('shared', ended(2), 'shared--work')
const press = { action: 'model', model: 'opus', effort: 'max' }
for (const [service, more] of [['busy'], ['done'], ['asked', { continue: true }], ['cut'], ['shared--work']]) assert.equal(bridge.sessionCommand(service, { ...press, ...more }).ok, true, service)
for (const end = Date.now() + 25_000; Date.now() < end && starts.length < IDS.length;) await new Promise((r) => setTimeout(r, 100))
await new Promise((r) => setTimeout(r, 300))

let passed = 0
const t = (name, fn) => { try { fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const words = (id) => starts.find((s) => s.id === id)?.args.filter((a) => a.includes('⟦node · ')) ?? []
const started = (id) => assert.equal(starts.filter((s) => s.id === id).length, 1, `${id}: started once`)

t('every session is started once more, in the conversation it had', () => {
  for (const id of IDS) { started(id); if (id !== 'shared') assert.ok(starts.find((s) => s.id === id).args.includes('--resume'), `${id}: --resume`) }
})
t('the person chose a model while a run went on in the background: the agent is told what died and goes on', () => {
  assert.equal(words('busy').length, 1)
  assert.match(words('busy')[0], /^⟦node · session-restarted · busy · \d\d:\d\d⟧ The person chose opus \(effort max\) for you/)
  assert.match(words('busy')[0], /\(2: commands, clocks of the session\).*will never finish and will not wake you.*go on from where you stopped/)
})
t('its work was finished: no words, so nothing is read again', () => assert.deepEqual(words('done'), []))
t('the agent asked for the model itself: its own line and no second one', () => {
  assert.equal(words('asked').length, 1); assert.match(words('asked')[0], /^⟦node · model-switch · /)
})
t('its turn had been cut by the limit and the person gave it another model: it goes on, looking first', () => {
  assert.equal(words('cut').length, 1); assert.match(words('cut')[0], /cut off before its end\. First look at what you had already done/)
})
t('a worker shares the pulse of its element and never hears its words', () => assert.deepEqual(words('shared'), []))
t('another account signed in: the one with work in the background hears it, the finished one does not', () => {
  assert.equal(words('signed').length, 1); assert.match(words('signed')[0], /Another sign-in of Claude Code.*\(1: commands/)
  assert.deepEqual(words('calm'), [])
})
t('a turn the limit cut keeps its own line after a sign-in: the restart adds none', () => assert.ok(!words('limit').some((w) => w.includes('session-restarted'))))

clearInterval(alive)
process.chdir(REPO)
rmSync(tmp, { recursive: true, force: true })
console.log(process.exitCode ? `===RESTART_WAKES_FAILED=== ${passed} passed` : `===RESTART_WAKES_OK=== ${passed} passed`)
process.exit()
