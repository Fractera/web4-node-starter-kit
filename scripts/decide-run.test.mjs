// Core step 1011-3 — one thought for an element's engine (`lib/agent-kit/decide-run.cjs`, the door /api/agents/decide): a pack by its name, the account's limit first, no words in the journal.
import assert from 'node:assert/strict'
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const req = createRequire(import.meta.url), { createDecider, PACKS, headEnv, AT_ONCE, logFile } = req('../lib/agent-kit/decide-run.cjs'), { argsOf, bareOk } = req('../lib/agent-kit/router-run.cjs')
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const root = mkdtempSync(join(tmpdir(), 'decide-')), NOW = Date.parse('2026-12-24T12:00:00Z'), LATER = '2026-12-24T20:00:00.000Z'
const make = (answer, over = {}) => { const calls = []; return { calls, think: createDecider({ root, now: () => NOW, launch: () => ({ ok: true, env: { CLAUDE_CONFIG_DIR: '/own' }, bin: '/bin/claude' }), decide: async (input, o) => { calls.push({ input, o }); return typeof answer === 'function' ? answer() : { model: o.model, ms: 9, usd: 0.01, tokens: { out: 5 }, err: null, decision: null, ...answer } }, ...over }) } }

await t('the core chooses the model by the pack; the call is bare, on the element\'s own account', async () => {
  for (const [pack, how] of Object.entries(PACKS)) {
    const w = make({ decision: { a: 1 } }), r = await w.think('k9', { pack, input: 'секретные слова' })
    assert.deepEqual([r.ok, r.decision, w.calls[0].o.model, w.calls[0].o.effort, w.calls[0].o.pack, w.calls[0].o.env.CLAUDE_CONFIG_DIR, w.calls[0].o.bin], [true, { a: 1 }, how.model, how.effort, pack, '/own', '/bin/claude'])
    assert.ok(bareOk(argsOf(how.model, how.effort, { pack })))
  }
  assert.ok(!readFileSync(logFile(root, 'k9'), 'utf8').includes('секретные'), 'the journal has no words of the person')
})
await t('🔒 the person\'s own model takes the place of the pack\'s: one of three; anything else is not heard', async () => {
  for (const [sent, want] of [[{ model: 'opus' }, ['opus', 'high']], [{ model: 'opus', effort: 'max' }, ['opus', 'max']], [{ model: 'haiku', effort: 'max' }, ['haiku', 'low']], [{ model: 'claude-opus-5-6' }, ['sonnet', 'low']], [{ model: '--dangerously', effort: 'x' }, ['sonnet', 'low']], [{ model: 'constructor' }, ['sonnet', 'low']], [{ effort: 'max' }, ['sonnet', 'low']]]) {
    const w = make({ decision: { a: 1 } }); await w.think('k9', { pack: 'planner', input: 'x', ...sent })
    assert.deepEqual([w.calls[0].o.model, w.calls[0].o.effort], want, JSON.stringify(sent))
  }
})

await t('a name that is no pack, an empty or a huge input — refused before any call', async () => {
  const w = make({ decision: {} })
  for (const body of [{ pack: 'router', input: 'x' }, { pack: '../x', input: 'x' }, { pack: 'constructor', input: 'x' }, { pack: 'planner', input: ' ' }, { pack: 'planner', input: 'x'.repeat(20_001) }, undefined]) assert.equal((await w.think('k9', body)).ok, false)
  assert.equal(w.calls.length, 0)
})
await t('the limit: weighed before the call; met on the way — until when it is renewed; a plain failure is no limit', async () => {
  const full = { sevenDay: { used: 99, resetsAt: LATER } }, w = make({ decision: {} }, { limits: () => full })
  assert.deepEqual(await w.think('k9', { pack: 'planner', input: 'x' }), { ok: false, reason: 'limit', until: Date.parse(LATER) })
  assert.equal(w.calls.length, 0)
  const near = { sevenDay: { used: 97, resetsAt: LATER } }, met = make({ said: 'You\'ve hit your weekly limit · resets 8pm' }, { limits: () => near })
  assert.deepEqual(await met.think('k9', { pack: 'planner', input: 'x' }), { ok: false, reason: 'limit', until: Date.parse(LATER) })
  assert.equal((await make({ said: 'You\'ve hit your limit' }).think('k9', { pack: 'planner', input: 'x' })).until, NOW + 30 * 60_000)
  assert.equal((await make({ err: 'Command failed' }).think('k9', { pack: 'planner', input: 'x' })).reason, 'failed')
})
await t('at most three at once for one element, another element is not held; a call that threw gives its place back', async () => {
  const go = [], w = make(() => new Promise((r) => go.push(r))), all = Array.from({ length: AT_ONCE }, () => w.think('k9', { pack: 'reader', input: 'x' }))
  assert.equal((await w.think('k9', { pack: 'reader', input: 'x' })).reason, 'busy')
  const other = w.think('k8', { pack: 'reader', input: 'x' })
  for (const r of go) r({ model: 'haiku', ms: 1, decision: { ok: 1 }, tokens: {} })
  assert.deepEqual((await Promise.all([...all, other])).map((r) => r.ok), [true, true, true, true])
  const bad = make(() => { throw new Error('boom') })
  for (let i = 0; i < 5; i++) await assert.rejects(bad.think('k9', { pack: 'reader', input: 'x' }), /boom/)
})
await t('no account, a wall — the launch\'s own word comes back, nothing is called', async () => {
  const w = make({ decision: {} }, { launch: () => ({ ok: false, reason: 'walled' }) })
  assert.deepEqual([(await w.think('k9', { pack: 'planner', input: 'x' })).reason, w.calls.length], ['walled', 0])
})
// core step 1030, point 6 — the reader of foreign letters holds no key of the node, whatever a key is called
const NEEDED = { PATH: process.env.PATH ?? process.env.Path ?? '', HOME: '/home/x', CLAUDE_CONFIG_DIR: '/own', LC_ALL: 'C.UTF-8', HTTPS_PROXY: 'http://p:1', USERPROFILE: 'C:\\x', APPDATA: 'C:\\a' }
const NODE_KEYS = { DATA_SECRET: 'leak', AUTH_SECRET: 'leak', SETTINGS_SECRET: 'leak', ELEMENT_KEY: 'leak', CLOUDFLARE_API_TOKEN: 'leak', OPENAI_API_KEY: 'leak', DATABASE_URL: 'leak', NODE_OPTIONS: 'leak', SMTP_PASS: 'leak', NEW_NAME_OF_A_KEY: 'leak', PATH_KEY: 'leak', MY_HOME: 'leak' }
await t('🔒 the reading model gets the allow-list alone: what the program needs passes, every other name stays outside', async () => {
  assert.deepEqual(headEnv({ ...NODE_KEYS, ...NEEDED }), NEEDED)
  assert.ok('Path' in headEnv({ Path: 'x' }), 'Windows writes it so')
})
if (process.platform !== 'win32') await t('🔒 the real process of the call has no key in its environment', async () => {
  const bin = join(root, 'claude'), seen = join(root, 'seen')
  writeFileSync(bin, `#!/bin/sh\nenv > '${seen}'\necho '{}'\n`); chmodSync(bin, 0o755)
  const real = createDecider({ root, now: () => NOW, launch: () => ({ ok: true, env: { ...NODE_KEYS, ...NEEDED, HOME: root }, bin }) })
  await real('k9', { pack: 'mail-in', input: 'x' })
  const env = readFileSync(seen, 'utf8')
  assert.ok(env.includes('CLAUDE_CONFIG_DIR=/own'), 'the program ran with its login')
  assert.ok(!env.includes('leak'), env.split('\n').filter((l) => l.includes('leak')).join(', '))
})
rmSync(root, { recursive: true, force: true })
console.log(`${passed} passed`)
