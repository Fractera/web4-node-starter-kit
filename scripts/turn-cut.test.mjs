// Node step 960: a turn cut by a lost connection goes on by itself, and a task has a term. fractera.ai, 2026-12-13: tiho3's turn got
// StopFailure `server_error` «Connection lost mid-response» at 20:21 and stood 45 minutes until a person asked (Roma 702 there, 948 here).
// The sleeper (`lib/agent-kit/turn-cut.cjs`) runs for real against a temporary node with its clock and its door stubbed; the hook, the
// wake door and the bridge are contract checks of their source (they need the running core — their live proof comes after the build).
// Each group has its negative control. `npm run test:turn-cut`.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const cut = require('../lib/agent-kit/turn-cut.cjs')
let passed = 0
const ok = (c, what) => { assert.ok(c, what); passed++ }

// 0. Claude Code's own list of StopFailure errors (its hooks page, «StopFailure input») — every one has its road
const DOCS = ['rate_limit', 'authentication_failed', 'oauth_org_not_allowed', 'account_on_hold', 'billing_error', 'invalid_request', 'model_not_found', 'server_error', 'max_output_tokens', 'cloud_credential_error', 'unknown']
ok(['server_error', 'unknown', 'max_output_tokens'].every((e) => cut.planOf(e) === 'retry'), 'a lost connection, an overload (529 is server_error), an unknown cut and a too long answer are continued')
ok(['invalid_request', 'model_not_found', 'cloud_credential_error'].every((e) => cut.planOf(e) === 'tell'), 'an error a retry cannot cure is told, never repeated')
ok(['rate_limit', 'authentication_failed', 'oauth_org_not_allowed', 'account_on_hold', 'billing_error'].every((e) => cut.planOf(e) === null), 'a limit and the account keep their own roads (negative: never continued here)')
ok(DOCS.every((e) => cut.planOf(e) !== undefined), 'no error of the list falls through')

const root = mkdtempSync(join(tmpdir(), 'turncut960-'))
const id = 'tiho3'
const svc = join(root, 'data', 'services', id)
mkdirSync(svc, { recursive: true })
const T0 = Date.parse('2026-12-13T20:21:06Z')
const pulse = (last) => writeFileSync(join(svc, 'pulse.json'), JSON.stringify({ last, history: [last] }))
const CUT = { at: new Date(T0).toISOString(), event: 'turn-error', error: 'server_error', details: '', last: 'API Error: Connection lost mid-response.' }
try {
  // 1. a cut turn goes on by itself, in the same conversation, after its pause; the line forbids repeating an outward act
  pulse(CUT)
  let slept = 0
  const sent = []
  const send = async (r, who, cwd, route, body) => { sent.push({ who, route, body }); return { ok: true, already: true } }
  let t = T0 + 1000
  const r1 = await cut.run(root, id, '', () => t, async (ms) => { slept = ms }, send)
  ok(r1 === 'continued' && slept === 30_000, 'the first try waits 30 s, then continues')
  ok(sent[0].route === '/api/agents/wake' && sent[0].body.service === id && sent[0].body.reason === 'turn-cut', 'its own agent, the wake door, reason turn-cut')
  ok(/never do an outward act twice/.test(sent[0].body.text) && /⟦node · turn-cut · tiho3 · \d\d:\d\d⟧/.test(sent[0].body.text), 'the node\'s head and «never do an outward act twice»')
  ok(cut.tries(root, id, t).length === 1, 'the try is counted in the element\'s own space')

  // 2. somebody went on during the pause (a newer turn, the person, the session's end) → nothing is written (negative)
  sent.length = 0
  const r2 = await cut.run(root, id, '', () => t, async () => { pulse({ ...CUT, at: new Date(T0 + 60_000).toISOString(), event: 'turn-start' }) }, send)
  ok(r2 === 'not-cut' || r2 === 'went-on', 'a newer turn in the pulse — the sleeper stays silent')
  ok(sent.length === 0, 'negative: nothing reached the door')
  pulse(CUT)
  const r2b = await cut.run(root, id, '', () => t, async () => { pulse({ ...CUT, at: new Date(T0 + 90_000).toISOString() }) }, send)
  ok(r2b === 'went-on' && sent.length === 0, 'a NEWER cut during the pause belongs to its own sleeper — this one stays silent')

  // 3. the pauses grow: 30 s, 2 min, 10 min; the fourth cut in an hour is not tried — the one who waits hears it
  pulse(CUT)
  const pauses = []
  await cut.run(root, id, '', () => t, async (ms) => { pauses.push(ms) }, send)
  await cut.run(root, id, '', () => t, async (ms) => { pauses.push(ms) }, send)
  ok(pauses.join() === '120000,600000' && cut.tries(root, id, t).length === 3, 'the second try after 2 min, the third after 10 min')
  sent.length = 0
  const r4 = await cut.run(root, id, '', () => t, async () => { throw new Error('a fourth pause') }, send)
  ok(r4 === 'gave-up' && sent.length === 1 && sent[0].route === 'tell', 'three tries an hour, then the one who waits is told — no fourth try (negative)')
  // an hour later the count is old — a new cut is tried again
  t += cut.HOUR + 1
  ok(cut.tries(root, id, t).length === 0, 'the count lives an hour')
  // a good turn clears it at once
  cut.noteTry(root, id, t)
  cut.clear(root, id)
  ok(!existsSync(join(svc, 'turn-cut.json')), 'a good turn clears the count')

  // 4. an error a retry cannot cure — told at once; a limit — not ours (negative)
  sent.length = 0
  pulse({ ...CUT, error: 'invalid_request' })
  ok(await cut.run(root, id, '', () => t, async () => { throw new Error('no pause') }, send) === 'told' && sent[0].route === 'tell', 'invalid_request — told, never repeated')
  sent.length = 0
  pulse({ ...CUT, error: 'rate_limit' })
  ok(await cut.run(root, id, '', () => t, async () => { throw new Error('no pause') }, send) === 'not-ours' && sent.length === 0, 'negative: a limit is left to resumeAtReset')
  pulse({ ...CUT, error: 'max_output_tokens' })
  cut.clear(root, id)
  let p0 = 0
  await cut.run(root, id, '', () => t, async (ms) => { p0 = ms }, send)
  ok(p0 === 3000 && /smaller parts/.test(sent.at(-1).body.text), 'a too long answer goes on at once, in smaller parts')

  // 5. the door's own check: only a fresh cut the node continues
  pulse(CUT)
  ok(cut.cutOf(root, id, T0 + 5 * 60_000)?.error === 'server_error', 'a cut 5 minutes old — the door continues it')
  ok(cut.cutOf(root, id, T0 + 25 * 60_000) === null, 'negative: a cut 25 minutes old is not continued by the door')
  pulse({ ...CUT, error: 'rate_limit' })
  ok(cut.cutOf(root, id, T0 + 60_000) === null, 'negative: a limit is never continued through the door')

  // 6. the key: an element's own (its folder's — so it works behind a server's wall), the main agent's — the node's
  const el = join(root, 'WEB4-ITEMS', 'user', 'tiho3')
  mkdirSync(el, { recursive: true })
  writeFileSync(join(el, '.env.local'), 'SETTINGS_SECRET=own-key\n')
  writeFileSync(join(root, '.env.local'), 'SETTINGS_SECRET=node-key\n')
  ok(cut.door(root, id, el).key === 'own-key' && cut.door(root, 'build', root).key === 'node-key', 'an element calls with its own key, the main agent with the node\'s')
  ok(cut.door(root, id, join(root, 'nowhere')).key === 'node-key', 'no own key readable — the node\'s (the hook runs as the node behind the relay)')
} finally { rmSync(root, { recursive: true, force: true }) }

// 7. the hook: a cut starts the sleeper, a good turn clears its count
const hook = readFileSync(join(ROOT, 'lib', 'agent-kit', 'pulse.cjs'), 'utf8')
ok(/if \(event === 'turn-error'\) turnCut\(now\)/.test(hook) && /if \(event === 'turn-end'\) turnCutClear\(\)/.test(hook), 'the pulse starts turn-cut at a cut and clears it at a good turn')
ok(/spawn\(process\.execPath, \[path\.join\(__dirname, 'turn-cut\.cjs'\), ROOT, element, process\.cwd\(\)\], \{ detached: true/.test(hook), 'detached, with the session\'s folder (its own key)')
ok(/if \(!cut\.planOf\(now\.error\)\) return/.test(hook), 'only the errors the node continues or tells')

// 8. the wake door: reason turn-cut — only a fresh cut, only a running session; never a closed session's start
const door = readFileSync(join(ROOT, 'app', 'api', 'agents', 'wake', 'route.ts'), 'utf8')
const branch = door.slice(door.indexOf('if (body.reason === "turn-cut")'), door.indexOf('// 934-E4'))
ok(/turnCut\.cutOf\(process\.cwd\(\), service\)/.test(branch) && /readMode\(process\.cwd\(\), service\)\?\.running === true/.test(branch), 'the door checks the pulse and that the session runs')
ok(/if \(!cut \|\| !running\)[\s\S]{0,200}status: 409/.test(branch), 'negative: no fresh cut or no session — 409, nothing woken')
ok(/wake\(service, \{ text, confirmed: true, continueLast: true \}\)/.test(branch), 'the same conversation')
ok(door.indexOf('if (body.reason === "turn-cut")') > door.indexOf('if (!wakeAllowed(caller, { ...body, service }))'), 'an element\'s key is limited to its own agent BEFORE the branch')
const callerTs = readFileSync(join(ROOT, 'lib', 'node', 'caller.ts'), 'utf8')
ok(!/turn-cut/.test(/const NODE_REASONS = (.*)/.exec(callerTs)[1]), 'turn-cut is not a reason only the node may give — the element continues ITS OWN turn')

// 9. the task's term — the bridge (master and every copy, check:agent-kits keeps them equal)
const bridge = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'bridge.cjs'), 'utf8')
ok(/const termMs = \(within\) => \(Number\(within\) >= 1 \? Math\.min\(Number\(within\), 720\) : Number\(process\.env\.AGENT_TASK_TERM_MIN\) \|\| 60\) \* 60_000/.test(bridge), 'a term: --within 1–720 minutes, else 60')
ok(/if \(\(s\.doneAt \?\? 0\) >= at\) return/.test(bridge) && /live\.doneAt = Date\.now\(\)/.test(bridge), '«done» before the term — silence')
ok(/rep && Date\.parse\(rep\.at\) >= at\) return/.test(bridge), 'a report before the term — silence')
ok(/tellMain\('task-term', element,/.test(bridge) && /t\.unref\?\.\(\)/.test(bridge.slice(bridge.indexOf('function watchTerm'))), 'past the term — the main agent hears what the node saw, once')
ok(/watchTerm\(live, element, at, about, within\)/.test(bridge) && /watchTerm\(r\.session, element, at, about, within\)/.test(bridge), 'both roads of a task: a live session and a new one')
const vm = await import('node:vm')
const termMs = vm.runInNewContext(`(${/const termMs = (\(within\) => [^\n]+)/.exec(bridge)[1]})`, { Number, Math, process: { env: {} } })
ok(termMs(undefined) === 3_600_000 && termMs(1) === 60_000 && termMs(9999) === 720 * 60_000, 'the default 60 min, the shortest 1, the longest 12 h')
const cli = readFileSync(join(ROOT, 'scripts', 'main-agent-cli.mjs'), 'utf8')
ok(/flag\('--within'\)/.test(cli) && /\.\.\.\(within \? \{ within \} : \{\}\)/.test(cli) && /within\?: unknown/.test(door), 'npm run task … --within reaches the bridge')

// 10. the words: the stop-line no longer says a cut «passes by itself»; where names how long it stood and the node's tries
const stopLine = readFileSync(join(ROOT, 'lib', 'agent-kit', 'stop-line.cjs'), 'utf8')
ok(!/a server error or a long answer passes by itself/.test(stopLine), 'negative of the old belief: a cut turn does not pass by itself')
ok(/стоит \$\{cutStood\} мин, продолжен узлом \$\{cutTries\} раз/.test(cli), 'where: «стоит N мин, продолжен узлом N раз»')
ok(/openJournals\(\)[\s\S]{0,400}closedJournal/.test(cli), 'session tail/context open a walled journal first and name a closed one, never a trace')

console.log(`===TURN_CUT_TEST_OK=== ${passed} checks: a cut turn goes on by itself (30 s, 2 min, 10 min, three an hour), a task's term, the words`)
