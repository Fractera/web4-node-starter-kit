// Node step 946-1 — the wait guard: a session that talks to a person never holds the foreground over a minute. Part 1 — the verdict on
// the commands that deafened fractera.ai's main agent (its report, 2026-12-10) and on ordinary ones (negatives); part 2 — the REAL hook
// process on Claude Code's hook input; part 3 — the bridge gives it to a channel session and the relay carries it behind a wall.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const g = req(join(ROOT, 'lib', 'agent-kit', 'guard-wait.cjs'))
let passed = 0
const t = (name, fn) => { try { fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }

// the command of 2026-12-10 17:26 on fractera.ai (its shape; the task words replaced)
const DEAF = 'npm run task -- root "fix the header" && for i in $(seq 1 60); do git -C WEB4-ITEMS/user/root log -1 --format=%h | grep -q abc && break; sleep 10; done'

t('the deafening loop is refused, with any timeout; in the background it passes', () => {
  assert.match(g.verdict({ command: DEAF, timeout: 600000 }), /wait loop/)
  assert.match(g.verdict({ command: DEAF }), /wait loop/)
  assert.match(g.verdict({ command: 'while ! curl -s localhost:24680/api/health; do sleep 3; done' }), /wait loop/)
  assert.match(g.verdict({ command: 'until [ -f x ]; do sleep 1; done', timeout: 30000 }), /wait loop/)
  assert.equal(g.verdict({ command: DEAF, run_in_background: true }), null)
})
t('a long timeout or a long sleep is refused; the exception is named, never for a loop', () => {
  assert.match(g.verdict({ command: 'npm run prebuild', timeout: 600000 }), /600 s/)
  assert.match(g.verdict({ command: 'sleep 120 && ls' }), /sleep 120/)
  assert.match(g.verdict({ command: 'sleep 2m' }), /sleep 120/)
  assert.equal(g.verdict({ command: 'npm run prebuild # foreground: the build card checks its RC', timeout: 600000 }), null)
  assert.match(g.verdict({ command: `${DEAF} # foreground: I must`, timeout: 600000 }), /wait loop/)
})
t('ordinary work passes — negatives: short commands, a short sleep, a minute, words that only look like a loop', () => {
  for (const c of ['ls', 'git status', 'npm run -s person', 'sleep 2; tail -5 logs/x.log', 'for f in *.md; do wc -l "$f"; done', 'echo "while you sleep"', 'grep -n "sleep" lib/x.cjs'])
    assert.equal(g.verdict({ command: c }), null, c)
  assert.equal(g.verdict({ command: 'npm test', timeout: 60000 }), null)
  assert.equal(g.verdict({ command: 'npm test', timeout: 120000, run_in_background: true }), null)
  assert.equal(g.verdict({}), null)
})
t('the real hook: Claude Code\'s input → a deny for the loop, nothing for ls, nothing for another tool', () => {
  const run = (ev) => spawnSync(process.execPath, [join(ROOT, 'lib', 'agent-kit', 'guard-wait.cjs')], { input: JSON.stringify(ev), encoding: 'utf8' })
  const deny = run({ hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command: DEAF, timeout: 600000 } })
  assert.equal(deny.status, 0)
  const out = JSON.parse(deny.stdout)
  assert.equal(out.hookSpecificOutput.permissionDecision, 'deny')
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /run_in_background: true/)
  assert.equal(run({ hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command: 'ls' } }).stdout, '')
  assert.equal(run({ hook_event_name: 'PreToolUse', tool_name: 'Read', tool_input: { command: DEAF } }).stdout, '')
  assert.equal(spawnSync(process.execPath, [join(ROOT, 'lib', 'agent-kit', 'guard-wait.cjs')], { input: 'not json', encoding: 'utf8' }).status, 0, 'broken input passes')
})
t('the bridge gives it to every session with a channel; the relay carries it behind a wall', () => {
  const src = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'bridge.cjs'), 'utf8')
  assert.match(src, /const waitGuard = viaChannel \? waitGuardHook\(\) : null/)
  assert.match(src, /PreToolUse: \[\.\.\.\(guard \? \[guard\] : \[\]\), \.\.\.\(waitGuard \? \[waitGuard\] : \[\]\)/)
  const relay = req(join(ROOT, 'lib', 'agent-kit', 'hook-relay-run.cjs'))
  assert.ok(relay.NAMES.includes('guard-wait'))
  const at = { node: '/usr/bin/node', relay: '/srv/node/lib/agent-kit/hook-relay.cjs' }
  const twin = relay.relayOne({ type: 'command', command: '/usr/bin/node', args: [join(ROOT, 'lib', 'agent-kit', 'guard-wait.cjs')], timeout: 10 }, at)
  assert.deepEqual(twin.args, [at.relay, 'guard-wait'])
  assert.match(relay.planOf(ROOT, 'guard-wait', 'shop1', null).script, /guard-wait\.cjs$/)
})
console.log(`===GUARD_WAIT_TEST${process.exitCode ? '_FAILED' : '_OK'}=== ${passed} passed`)
