// Node step 949: the birth's «close after the first session» mark (682) is taken only by a session the NODE woke — never by a
// conversation the person started. ✗ 2026-12-11, fractera.ai, «Личный штаб» (aq1he): the birth wake ended `no-account`; after the person
// signed the element in, their «Привет» became its first session, the mark closed it after the first «done» («Агент завершил работу,
// контекст сброшен…») and the main agent heard «first session done» while step 1 never ran. A contract check of mount.cjs (its done hook
// needs a live pty session) plus the module itself; the negative control puts the old line back and must fail.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
let passed = 0
const ok = (c, what) => { assert.ok(c, what); passed++ }

const src = readFileSync(join(ROOT, 'lib', 'agent-kit', 'mount.cjs'), 'utf8')
const hook = (s) => s.slice(s.indexOf("'first-session.cjs'"), s.indexOf('670-2:'))
const guarded = (s) => /const rec = out\.conversation \? null : first\.take\(id\)/.test(hook(s))
ok(guarded(src), 'the mark is not taken in a conversation the person started')
ok(!guarded(src.replace('out.conversation ? null : first.take(id)', 'first.take(id)')), 'negative control: the old line fails the check')

// `done` of the agent kit answers `conversation` exactly for a session the person started — the signal the guard reads
const bridge = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'bridge.cjs'), 'utf8')
const done = bridge.slice(bridge.indexOf('async function done(service'), bridge.indexOf('function lastReplyAt('))
ok(/if \(live\.byPerson\) \{[\s\S]{0,120}return \{ ok: true, asked: false, conversation: true \}/.test(done), 'done() marks a person\'s conversation')
ok(/r\.session\.byPerson = !from/.test(bridge) && /setStarter\(\(service, opts\) => wake\(service, \{ \.\.\.opts, confirmed: true, callerTells: true \}\)\)/.test(bridge),
  'a Telegram start («Включить», a waiting message) wakes without `from` — a person\'s session')

// the module: a mark left by a person's conversation still serves the node's own wake later
const first = require(join(ROOT, 'lib', 'web4-items', 'first-session.cjs'))
const dir = mkdtempSync(join(tmpdir(), 'fs949-'))
try {
  first.set('aq1he', { name: 'Личный штаб' }, dir)
  const out = { ok: true, asked: false, conversation: true }
  const recPerson = out.conversation ? null : first.take('aq1he', dir)
  ok(recPerson === null, 'a person\'s conversation takes nothing')
  ok(first.take('aq1he', dir)?.name === 'Личный штаб', 'the node\'s wake still finds the mark')
  ok(first.take('aq1he', dir) === null, 'and takes it once')
} finally { rmSync(dir, { recursive: true, force: true }) }

console.log(`===FIRST_SESSION_PERSON_OK=== ${passed} checks: a person's conversation never closes as the birth's first session`)
