// Node step 898-2: the state of the Claude account an agent runs on — ok · none · inactive · limit — noted where the node sees a refused
// call and cleared by a good turn. Part 1 — the module; part 2 — the REAL hook `pulse.cjs` in a copy of the core's files; part 3 — the
// agent kit's screen reader. The words are Claude Code 2.1.334's own, measured in a scratch home (898-1). No `claude` is run.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const st = require(join(ROOT, 'lib', 'agent-kit', 'claude-state.cjs'))
const screen = require(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'screen.cjs'))
const tmp = mkdtempSync(join(tmpdir(), 'claude-state-'))
let passed = 0
const t = (name, fn) => { try { fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
let n = 0
const node = () => { const r = join(tmp, `n${++n}`); mkdirSync(r, { recursive: true }); return r }
const NOT_LOGGED = 'Not logged in · Please run /login'
const EXPIRED = 'Failed to authenticate: OAuth session expired and could not be refreshed'
const own = (root, id) => { const d = join(root, 'data', 'services', id, 'claude'); mkdirSync(d, { recursive: true }); writeFileSync(join(d, '.credentials.json'), '{}') }

// Part 1 — the module
t('the measured words: «Not logged in» → none, «OAuth session expired» → inactive, a limit → limit; a good answer → nothing', () => {
  assert.equal(st.classify(NOT_LOGGED), 'none')
  assert.equal(st.classify(EXPIRED), 'inactive')
  assert.equal(st.classify(`${EXPIRED} · Please run /login`), 'inactive')
  assert.equal(st.classify("You've hit your 5-hour limit · resets 3:10pm (Atlantic/Canary)"), 'limit')
  assert.equal(st.classify('Готово: страница собрана, 12 тестов зелёные. Limit the scope to login forms.'), null)
  assert.equal(st.ofError('authentication_failed', ''), 'inactive')
  assert.equal(st.ofError('rate_limit', ''), 'limit')
  assert.equal(st.ofError('server_error', 'overloaded'), null)
})
t('a fresh node: every agent ok (the negative control)', () => {
  const root = node()
  for (const id of ['build', 'market', 'fc4vk']) assert.equal(st.stateOf(root, id).state, 'ok', id)
})
t('the node\'s account refused: the main agent and a native read inactive; a good turn clears it', () => {
  const root = node()
  assert.equal(st.note(root, 'node', 'inactive', { from: 'turn', error: 'authentication_failed' }), 'inactive')
  assert.equal(st.stateOf(root, 'build').state, 'inactive')
  assert.equal(st.stateOf(root, 'market').state, 'inactive')
  assert.equal(st.stateOf(root, 'build').error, 'authentication_failed')
  assert.equal(st.clear(root, 'node'), true)
  assert.equal(st.stateOf(root, 'build').state, 'ok')
  assert.equal(st.clear(root, 'node'), false)
})
t('an element on its own account: its state is its own, the node\'s is the node\'s', () => {
  const root = node(); own(root, 'fc4vk')
  assert.equal(st.loginOf(root, 'fc4vk'), 'own-fc4vk')
  st.note(root, 'node', 'none', { from: 'start' })
  assert.equal(st.stateOf(root, 'fc4vk').state, 'ok')
  st.note(root, 'own-fc4vk', 'inactive', { from: 'turn' })
  assert.equal(st.stateOf(root, 'fc4vk').state, 'inactive')
  st.clear(root, 'node')
  assert.equal(st.stateOf(root, 'build').state, 'ok')
  assert.equal(st.stateOf(root, 'fc4vk').state, 'inactive')
})
t('an app of its own with no account of its own reads none — it may never run on the node\'s', () => {
  const root = node(); mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'))
  writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: [{ id: 'shop1', kind: 'user', app: 'own' }] }))
  assert.equal(st.stateOf(root, 'shop1').state, 'none')
  assert.equal(st.loginOf(root, 'shop1'), 'own-shop1')
  st.note(root, st.loginOf(root, 'shop1'), 'none', { from: 'start' })
  assert.equal(st.stateOf(root, 'build').state, 'ok')
  own(root, 'shop1')
  assert.equal(st.stateOf(root, 'shop1').state, 'ok')
})
t('a limit holds only while its reset is ahead', () => {
  const root = node()
  st.note(root, 'node', 'limit', { until: new Date(Date.now() + 3600_000).toISOString() })
  assert.equal(st.stateOf(root, 'build').state, 'limit')
  st.note(root, 'node', 'limit', { until: new Date(Date.now() - 60_000).toISOString() })
  assert.equal(st.stateOf(root, 'build').state, 'ok')
  st.note(root, 'node', 'limit', {})
  assert.equal(st.stateOf(root, 'build').state, 'limit')
  assert.equal(st.stateOf(root, 'build', { now: Date.now() + 6 * 3600_000 }).state, 'ok')
})
t('a foreign login or state is refused, nothing written outside the folder', () => {
  const root = node()
  assert.equal(st.note(root, '../../x', 'inactive'), null)
  assert.equal(st.note(root, 'node', 'ok'), null)
  assert.equal(st.note(root, 'node', 'inactive', { error: 'SECRET sk-ant-123' }), 'inactive')
  assert.doesNotMatch(readFileSync(join(root, 'data', 'node', 'claude-state', 'node.json'), 'utf8'), /SECRET|sk-ant/)
})

// Part 2 — the real hook, started the way Claude Code starts it (JSON on stdin), in a copy of the core's files
const copy = node()
cpSync(join(ROOT, 'lib', 'agent-kit'), join(copy, 'lib', 'agent-kit'), { recursive: true, filter: (s) => !/[\\/]agent-kit[\\/](skills|memory)([\\/]|$)/.test(s) })
for (const d of ['node', 'web4-items', 'auth', 'hosting']) cpSync(join(ROOT, 'lib', d), join(copy, 'lib', d), { recursive: true })
const stub = join(copy, 'stub.cjs')
writeFileSync(stub, 'globalThis.fetch = async () => ({ json: async () => ({ ok: true }) })\n')
const env = { ...process.env, NODE_OPTIONS: `--require ${stub}` }
delete env.CLAUDE_CONFIG_DIR
const hook = (id, event, body, extra = {}) => { const r = spawnSync(process.execPath, [join(copy, 'lib', 'agent-kit', 'pulse.cjs'), id, event], { input: JSON.stringify({ session_id: 's', ...body }), env: { ...env, ...extra } }); assert.equal(r.status, 0) }
const rec = (login) => { try { return JSON.parse(readFileSync(join(copy, 'data', 'node', 'claude-state', `${login}.json`), 'utf8')) } catch { return null } }
t('the real hook: a refused turn of the main agent notes inactive; a server error — nothing; a good turn clears it', () => {
  hook('build', 'turn-error', { error: 'server_error', last_assistant_message: 'overloaded' })
  assert.equal(rec('node'), null)
  hook('build', 'turn-error', { error: 'authentication_failed', last_assistant_message: EXPIRED })
  assert.equal(rec('node').state, 'inactive'); assert.equal(rec('node').from, 'turn')
  assert.doesNotMatch(JSON.stringify(rec('node')), /OAuth/)
  hook('build', 'turn-end', { last_assistant_message: 'ok' })
  assert.equal(rec('node'), null)
})
t('the real hook: a limit carries its reset; an element on its own login notes its own record', () => {
  hook('market', 'turn-error', { error: 'rate_limit', error_details: 'limit reached, resets at 2099-01-01T00:00:00Z' })
  assert.equal(rec('node').state, 'limit'); assert.equal(rec('node').until, '2099-01-01T00:00:00.000Z')
  hook('fc4vk', 'turn-error', { error: 'billing_error' }, { CLAUDE_CONFIG_DIR: join(copy, 'data', 'services', 'fc4vk', 'claude') })
  assert.equal(rec('own-fc4vk').state, 'inactive')
  assert.equal(rec('node').state, 'limit')
})

// Part 3 — the agent kit's screen reader (the session's start screen)
const ink = (s) => s.replace(/ /g, '\x1b[1C')
t('the screen: Claude Code\'s login words read, Ink\'s cursor moves included; a working screen — nothing', () => {
  assert.equal(screen.loginOnScreen(`\x1b[2J${ink('Select login method:')}\r\n 1. Claude account with subscription`), 'none')
  assert.equal(screen.loginOnScreen(ink(NOT_LOGGED)), 'none')
  assert.equal(screen.loginOnScreen(`> привет\r\n⎿ ${ink('API Error: 401 · ' + EXPIRED)}`), 'inactive')
  assert.equal(screen.loginOnScreen('> привет\r\n● Привет! Чем помочь?\r\n esc to interrupt'), null)
})

rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
console.log(process.exitCode ? '===CLAUDE_STATE_TEST_FAILED===' : `===CLAUDE_STATE_TEST_OK=== ${passed} passed`)
