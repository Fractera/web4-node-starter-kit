// The plan gate (node step 999): the record's rules and the elements' guard against a real folder with a real git — no model, no core.
//   node scripts/plan-gate.test.mjs
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const gate = createRequire(import.meta.url)('../lib/main-agent/plan-gate.cjs')
const node = realpathSync(mkdtempSync(join(tmpdir(), 'plan-gate-')))
process.on('exit', () => rmSync(node, { recursive: true, force: true }))
const put = (rel, text) => { mkdirSync(dirname(join(node, rel)), { recursive: true }); writeFileSync(join(node, rel), text) }
put('WEB4-ITEMS-REGISTRY/web4-items.json', JSON.stringify({ services: [{ id: 'geo', app: 'project' }, { id: 'shop', app: 'own' }] }))
const EL = join(node, 'el'), SHOP = join(node, 'shop')
for (const d of ['el', 'shop']) {
  put(`${d}/app/page.mjs`, 'x\n'); put(`${d}/development-docs/current-step.md`, 'x\n')
  for (const a of [['init', '-q'], ['add', '-A'], ['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'born']]) spawnSync('git', ['-C', join(node, d), ...a])
}
const hook = (id, dir, tool_name, tool_input, cwd = dir) => {
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'element-boundary-hook.mjs'), '--offline', '--dir', dir, '--data', join(node, 'data', 'services', id), '--root', node],
    { encoding: 'utf8', input: JSON.stringify({ hook_event_name: 'PreToolUse', cwd, tool_name, tool_input }) })
  assert.equal(r.status, 0, r.stderr)
  const o = r.stdout.trim() ? JSON.parse(r.stdout).hookSpecificOutput : null
  return { got: o?.permissionDecision ?? 'allow', why: o?.permissionDecisionReason ?? '' }
}
let n = 0
const is = (label, got, want) => { n++; assert.equal(got.got ?? got, want, `${label}: ${got.why ?? ''}`) }
const page = { file_path: join(EL, 'app/page.mjs'), content: 'y' }

// the lock is off until the node turns it on
is('off: code as before', hook('geo', EL, 'Write', page), 'allow')
gate.turn(node, true)
const refused = hook('geo', EL, 'Write', page)
is('on, no plan: a page is refused', refused, 'deny')
assert.match(refused.why, /no plan was agreed[\s\S]*ask-core/, 'the refusal names the way')
is('on, no plan: a heredoc of code', hook('geo', EL, 'Bash', { command: "cat > lib/x.mjs <<'EOF'\nexport const a = 1\nEOF" }), 'deny')
is('on, no plan: the plan itself is written', hook('geo', EL, 'Write', { file_path: join(EL, 'development-docs/steps-new/7.md'), content: 'plan' }), 'allow')
is('on, no plan: a read', hook('geo', EL, 'Bash', { command: 'cat app/page.mjs' }), 'allow')
is('an app of its own answers to its own person', hook('shop', SHOP, 'Write', { file_path: join(SHOP, 'app/page.mjs'), content: 'y' }), 'allow')
is('the builder\'s copy is code too', hook('geo', EL, 'Write', { file_path: join(EL, '.builder/app/page.mjs'), content: 'y' }), 'deny')

// code written by a program is caught at its commit
writeFileSync(join(EL, 'app/page.mjs'), 'changed by sed\n')
is('commit of code named by add', hook('geo', EL, 'Bash', { command: 'git add app/page.mjs && git commit -qm "a page"' }), 'deny')
is('commit -am sweeps it', hook('geo', EL, 'Bash', { command: 'git commit -qam "a page"' }), 'deny')
is('NEGATIVE: a commit of the records alone passes beside dirty code', hook('geo', EL, 'Bash', { command: 'git add development-docs && git commit -qm "records"' }), 'allow')

// a message that starts no new work goes without a plan; a wish for code does not pass for one
for (const m of ['Answer from the core to «where is the port?»: …', 'Continue from your record (development-docs/current-step.md)', 'Build process, study: Study https://x.y for my product quiz.', 'Да, делай.']) is(`a message: ${m.slice(0, 30)}`, gate.isMessage(m), true)
for (const m of ['Build process: write the section', 'Да, делай страницу и дверь', 'the answer from the core to «x» — build it']) is(`NEGATIVE, not a message: ${m.slice(0, 30)}`, gate.isMessage(m), false)

// the road: asked → assessed → approved → its term → closed
is('approve before any plan', gate.approve(node, 'geo', { said: 'Да' }).ok, false)
gate.ask(node, 'geo', 'maps of the person\'s own place')
is('asked: still closed', hook('geo', EL, 'Write', page), 'deny')
is('approve before the assessment', gate.approve(node, 'geo', { said: 'Да' }).ok, false)
is('an assessment without the price', gate.assess(node, 'geo', { can: 'yes', tokens: '', words: 'every agreed screen is inside, nothing else', dir: EL }).ok, false)
// 1036-1: no plan is assessed without its table of two places; the freshest plan is read, `file` names another
const say = { can: 'partly', tokens: 'about 60 calls', words: 'every agreed screen is inside; the road needs another router on an Intel Mac', dir: EL }
const TABLE = '# 7 maps\n\n## Two places\n| What is needed | Whose it is | By which road it comes |\n|---|---|---|\n| the area of the map | the person\'s | the point they sent |\n'
rmSync(join(EL, 'development-docs/steps-new'), { recursive: true, force: true })
const none = gate.assess(node, 'geo', say)
is('no plan file at all', none.ok, false)
assert.match(none.error, /keeps no plan/)
put('el/development-docs/steps-new/7-maps.md', '# 7 maps\n\nThe area of this computer is loaded.\n')
const bare = gate.assess(node, 'geo', say)
is('a plan without the table', bare.ok, false)
assert.match(bare.error, /7-maps\.md: no table «## Two places»/)
for (const [label, text] of [['a table with no rows', '## Two places\n| a | b | c |\n|---|---|---|\n'], ['a row that names nobody', `${TABLE}| the hour | — | the clock |\n`], ['a row without its road', `${TABLE}| the hour | the person's |  |\n`], ['a bare line without its reason', "Nothing of the person's side is used —\n"]]) {
  put('el/development-docs/steps-new/7-maps.md', text)
  is(label, gate.assess(node, 'geo', say).ok, false)
}
is('asked: nothing refused above has opened it', gate.planOf(node, 'geo').state, 'asked')
put('el/development-docs/steps-new/7-maps.md', "# 7 a log's rotation\n\nNothing of the person's side is used — the files are the machine's own.\n")
is('one line with its reason', gate.assess(node, 'geo', say).ok, true)
put('el/development-docs/steps-new/7-maps.md', TABLE)
is('an assessment', gate.assess(node, 'geo', say).ok, true)
is('its plan is named in the record', gate.planOf(node, 'geo').file, '7-maps.md')
is('a named plan that is not there', gate.assess(node, 'geo', { ...say, file: '8-other.md' }).ok, false)
is('assessed: still closed', hook('geo', EL, 'Write', page), 'deny')
is('approve with nobody\'s words', gate.approve(node, 'geo', {}).ok, false)
is('approved by the person', gate.approve(node, 'geo', { said: 'Да, делай' }).ok, true)
is('approved: the code is written', hook('geo', EL, 'Write', page), 'allow')
is('approved: the commit passes', hook('geo', EL, 'Bash', { command: 'git commit -qam "a page"' }), 'allow')
is('the term ends', gate.mayWrite(node, 'geo', 'app/page.mjs', Date.now() + 25 * 3_600_000).ok, false)
gate.ask(node, 'geo', 'another goal')
is('a new goal closes the old approval', hook('geo', EL, 'Write', page), 'deny')
is('«cannot» needs no table', gate.assess(node, 'geo', { can: 'no', tokens: 'none', words: 'cannot be done on this machine: no ready build', dir: join(node, 'nowhere') }).ok, true)
is('«cannot» opens nothing', gate.approve(node, 'geo', { said: 'Да' }).ok, false)
gate.openForRelease(node, 'geo', 'take the custom template v9')
is('a release opens the gate for the template\'s own files', hook('geo', EL, 'Write', page), 'allow')
is('and leaves the waiting plan as it was', gate.planOf(node, 'geo').state, 'assessed')
gate.endRelease(node, 'geo')
is('taken: closed again', hook('geo', EL, 'Write', page), 'deny')
gate.close(node, 'geo', 'left the goal', 'stopped')
is('stopped', hook('geo', EL, 'Write', page), 'deny')
gate.turn(node, false)
is('off again', hook('geo', EL, 'Write', page), 'allow')
const log = readFileSync(gate.journal(node), 'utf8').trim().split('\n').map((l) => JSON.parse(l).event)
assert.deepEqual(log.filter((e) => ['on', 'off'].includes(e)), ['on', 'off'], 'every turn is in the journal')
writeFileSync(gate.file(node), '{ broken')
is('a broken record never stops the node', hook('geo', EL, 'Write', page), 'allow')
console.log(`===PLAN_GATE_OK=== ${n} cases`)
