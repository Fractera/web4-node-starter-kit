// Node step 968-C1 — the matter's executor: a headless run per matter, one slot per element, the queue ordered clock → words → step,
// `--session-id` on the first run and `--resume` after, the task on stdin. A fake spawn and a fake launch; no model, no network.
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const m = createRequire(import.meta.url)(join(ROOT, 'lib', 'agent-kit', 'matter-run.cjs'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }

const U1 = '11111111-1111-4111-8111-111111111111', U2 = '22222222-2222-4222-8222-222222222222', U3 = '33333333-3333-4333-8333-333333333333'
const call = (chat, session, why, text = `do ${chat}`, extra = {}) => ({ chat, session, why, text, title: `matter ${chat}`, ...extra })

/** A fake child: the test writes its stream and ends it. */
function fakeSpawn() {
  const runs = []
  const spawn = (bin, args, opts) => {
    const c = new EventEmitter()
    c.pid = 4000 + runs.length
    c.stdout = new EventEmitter(); c.stderr = new EventEmitter()
    const run = { bin, args, opts, stdin: null, child: c }
    c.stdin = { end: (text) => { run.stdin = text } }
    run.say = (o) => c.stdout.emit('data', `${JSON.stringify(o)}\n`)
    run.end = (code = 0) => c.emit('close', code)
    runs.push(run)
    return c
  }
  return { runs, spawn }
}
const tmp = mkdtempSync(join(tmpdir(), 'matter-'))
let n = 0
function runner(over = {}) {
  const root = join(tmp, `n${++n}`)
  const { runs, spawn } = fakeSpawn()
  const ended = [], logs = []
  const launch = (element, job) => ({ ok: true, bin: '/bin/claude', cwd: `/el/${element}`, env: { X: '1' }, args: ['--add-dir', '/data', '--permission-mode', 'auto', '--settings', '{}', '--model', job.model ?? 'opus'] })
  const r = m.createRunner({ root, launch, spawn, onEnd: (el, rec) => ended.push(rec), log: (s) => logs.push(s), ...over })
  return { root, r, runs, ended, logs }
}

await t('jobOf: a matter\'s call is checked by shape — chat, uuid, task, why; the node\'s model rule; refusals say why', () => {
  const ok = m.jobOf(call('k9matter', U1, 'words', 'Вот фото', { model: 'sonnet', effort: 'max' }))
  assert.equal(ok.ok, true)
  assert.equal(ok.job.effort, 'medium', 'Sonnet and Haiku run on medium (840-4), whatever was asked')
  assert.equal(m.jobOf(call('k9matter', U1, 'words', 'x', { model: 'opus', effort: 'xhigh' })).job.effort, 'xhigh')
  assert.equal(m.jobOf(call('k9matter', U1, 'words', 'x', { model: 'gpt-5' })).job.model, null, 'an unknown model is the element\'s own default')
  for (const [bad, why] of [[call('k9 matter', U1, 'words'), /chat/], [call('k9matter', 'not-a-uuid', 'words'), /session/], [call('k9matter', U1, 'words', '  '), /empty/],
    [call('k9matter', U1, 'later'), /why/], [call('k9matter', U1, 'words', 'x'.repeat(20_001)), /longer/], [null, /chat/]]) {
    const r = m.jobOf(bad)
    assert.equal(r.ok, false); assert.match(r.reason, why)
  }
})

await t('the queue: clock before words before step, then time; the same waiting matter becomes one run with both texts', () => {
  const j = (chat, why, at, text = chat) => ({ ...m.jobOf(call(chat, U1, why, text), at).job })
  let q = m.enqueue([], j('stepA', 'step', 1))
  q = m.enqueue(q, j('wordsB', 'words', 2))
  q = m.enqueue(q, j('clockC', 'clock', 3))
  assert.deepEqual(q.map((x) => x.chat), ['clockC', 'wordsB', 'stepA'])
  q = m.enqueue(q, j('stepA', 'clock', 4, 'и ещё'))
  assert.deepEqual(q.map((x) => x.chat), ['stepA', 'clockC', 'wordsB'], 'merged: the earlier why wins the order, its time stays')
  assert.equal(q.find((x) => x.chat === 'stepA').text, 'stepA\n\nи ещё')
  assert.equal(q.length, 3)
})

await t('a run: print mode, the stream, its own conversation; --session-id first, --resume after; never a channel, the task never in the arguments', () => {
  const job = m.jobOf(call('k9matter', U1, 'clock', 'проверь уголки')).job
  const first = m.runArgs(['--settings', '{}'], job)
  assert.deepEqual(first, ['--settings', '{}', '-p', '--output-format', 'stream-json', '--verbose', '--session-id', U1])
  const again = m.runArgs([], job, { resume: true })
  assert.deepEqual(again.slice(-2), ['--resume', U1])
  assert.ok(!again.includes('--session-id'))
  assert.ok(![...first, ...again].some((x) => x.includes('--channels') || x.includes('проверь')), 'no channel; the task goes on stdin')
  const text = m.taskText(job, new Date(2026, 11, 15, 9, 5))
  assert.equal(text, '⟦node · matter-run · clock · 09:05⟧ The matter «matter k9matter» (k9matter): its clock entry fell due.\nпроверь уголки')
})

await t('the laws: one file — the element\'s own prompt first, then matter.md with the matter\'s id; nothing of THIS run in it', () => {
  const dir = join(tmp, 'laws')
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'base.md'), 'THE SOUL AND THE MODE\n')
  const job = m.jobOf(call('k9matter', U1, 'words', 'секретное слово')).job
  const args = m.withLaws(['--model', 'opus', '--append-system-prompt-file', join(dir, 'base.md'), '--effort', 'high'], job, join(dir, 'out'))
  const file = args[args.indexOf('--append-system-prompt-file') + 1]
  assert.equal(args.length, 6); assert.notEqual(file, join(dir, 'base.md'))
  const text = readFileSync(file, 'utf8')
  assert.ok(text.startsWith('THE SOUL AND THE MODE\n\n# You are the executor of ONE matter'))
  assert.ok(text.includes('npm run chat -- load --chat k9matter') && !text.includes('{chat}'))
  assert.ok(!text.includes('секретное') && !/started because|words the person wrote/.test(text), 'a resume sends the first record: no run of its own in it')
  // 1027-5: the law about tools built at night — only for an element that holds the registry of them, and only in a matter's laws
  const words = createRequire(import.meta.url)(join(ROOT, 'lib', 'agent-kit', 'project-verbs.cjs')), el = join(dir, 'el'); assert.equal(words.growthLaw('x', { dir: el }), ''); assert.equal(words.growthLaw(null), '')
  mkdirSync(join(el, 'scripts'), { recursive: true }); writeFileSync(join(el, 'scripts', 'growth.mjs'), ''); assert.match(words.growthLaw('x', { dir: el }), /^\n6\. \*\*A tool this element could hold itself\.[^]*growth -- offer[^]*growth -- undo/)
  const bare = m.withLaws(['--model', 'opus'], job, join(dir, 'out2'))
  assert.equal(bare[bare.length - 2], '--append-system-prompt-file', 'an element with no prompt of its own still gets the laws')
})

await t('one slot: the second matter waits, starts when the first ends, resumed by its own uuid; the task goes on stdin', async () => {
  const { root, r, runs, ended, logs } = runner()
  assert.deepEqual(r.submit('dqtfc', call('k9matter', U1, 'clock', 'проверь, купил ли уголки')), { ok: true, started: true })
  assert.equal(runs.length, 1)
  assert.match(runs[0].stdin, /^⟦node · matter-run · clock · \d\d:\d\d⟧ The matter «matter k9matter»/)
  assert.ok(runs[0].stdin.endsWith('\nпроверь, купил ли уголки'))
  assert.equal(runs[0].opts.cwd, '/el/dqtfc')
  assert.deepEqual(r.submit('dqtfc', call('trip01', U2, 'words', 'а билеты?')), { ok: true, queued: 1 })
  assert.equal(runs.length, 1, 'never a second run while the slot is taken')
  assert.equal(r.status('dqtfc').running.chat, 'k9matter')
  assert.deepEqual(r.status('dqtfc').queue.map((x) => x.chat), ['trip01'])
  runs[0].say({ type: 'system', subtype: 'init', session_id: U1 })
  runs[0].say({ type: 'result', subtype: 'success', is_error: false, num_turns: 4, total_cost_usd: 0.12, duration_ms: 51000, result: 'Спросил у Ромы про уголки.' })
  runs[0].end(0)
  assert.equal(ended[0].result.ok, true)
  assert.equal(ended[0].result.turns, 4)
  assert.equal(runs.length, 2, 'the queue moved by itself')
  assert.equal(runs[1].args[runs[1].args.indexOf('--session-id') + 1], U2)
  const state = JSON.parse(readFileSync(join(root, 'data', 'services', 'dqtfc', 'matters.json'), 'utf8'))
  assert.equal(state.ran.k9matter, U1)
  assert.equal(state.running.chat, 'trip01')
  assert.ok(existsSync(join(root, 'logs', 'matters-dqtfc.jsonl')))
  runs[1].end(0)
  assert.equal(r.submit('dqtfc', call('k9matter', U1, 'words', 'Купил!')).started, true)
  assert.equal(runs[2].args[runs[2].args.indexOf('--resume') + 1], U1, 'the same matter again — its own conversation')
  assert.ok(logs.some((l) => /k9matter started \(words, resumed\)/.test(l)))
})

await t('negatives: another element\'s slot is its own; a refused launch starts nothing; a run that never began is not «ran»', async () => {
  const { root, r, runs } = runner()
  r.submit('dqtfc', call('k9matter', U1, 'words'))
  assert.equal(r.submit('root', call('site01', U3, 'step')).started, true, 'elements do not share a slot')
  assert.equal(runs.length, 2)
  runs[1].end(1)
  const st = JSON.parse(readFileSync(join(root, 'data', 'services', 'root', 'matters.json'), 'utf8'))
  assert.equal(st.ran.site01, undefined, 'exit 1 with no init — the next run is --session-id again')
  const refused = runner({ launch: () => ({ ok: false, reason: 'no-account' }) })
  assert.deepEqual(refused.r.submit('dqtfc', call('k9matter', U1, 'words')), { ok: false, reason: 'no-account' })
  assert.equal(refused.runs.length, 0)
  assert.equal(r.submit('dqtfc', call('bad chat', U1, 'words')).ok, false)
})

await t('a core restart: the run it killed goes on first in its own conversation, told why; then the queue left on disk', () => {
  const a = runner()
  a.r.submit('dqtfc', call('k9matter', U1, 'words'))
  a.r.submit('dqtfc', call('trip01', U2, 'clock'))
  // the core dies here, k9matter mid-run (its init seen, so its transcript is on disk): a new runner over the same folder
  const { runs, spawn } = fakeSpawn()
  const b = m.createRunner({ root: a.root, spawn, launch: () => ({ ok: true, bin: 'c', cwd: '/x', env: {}, args: [] }), transcript: (el, job) => job.chat === 'k9matter', log: () => {} })
  assert.equal(b.restart('dqtfc').started, true)
  assert.match(runs[0].stdin, /⟦node · run-cut⟧ The core restarted in the middle of your run/)
  assert.match(runs[0].stdin, /never repeat a message, a payment or a publication/)
  assert.equal(runs[0].args[runs[0].args.indexOf('--resume') + 1], U1, 'its own conversation, resumed')
  assert.deepEqual(b.status('dqtfc').queue.map((x) => x.chat), ['trip01'], 'the queue keeps its matter behind it')
  runs[0].end(0)
  assert.ok(runs[1].stdin.endsWith('do trip01'))
  assert.equal(runs[1].args[runs[1].args.indexOf('--session-id') + 1], U2)
  const idle = m.createRunner({ root: join(tmp, 'empty'), spawn, launch: () => ({ ok: true }), log: () => {} })
  assert.deepEqual(idle.restart('dqtfc'), { ok: true, idle: true }, 'nothing left — nothing starts')
})

// ── 971-4: the cover run ─────────────────────────────────────────────────────────────────────────────────────────────────────
const NOW = Date.parse('2026-12-15T15:00:00Z')
const week = (used, over = {}) => ({ at: '2026-12-15T14:30:00Z', login: 'node', sevenDay: { used, resetsAt: '2026-12-16T22:00:00Z' }, ...over })

await t('971-4 the cover\'s model by the weekly REMAINDER: 51 → opus, 50 → sonnet, 20 → sonnet, 19 → haiku; no fresh record → sonnet', () => {
  const pick = (r) => m.coverModel(r, NOW)
  assert.deepEqual(pick(week(49)), { model: 'opus', left: 51, basis: 'fresh' })
  assert.deepEqual([pick(week(50)).model, pick(week(50)).left], ['sonnet', 50])
  assert.deepEqual([pick(week(80)).model, pick(week(80)).left], ['sonnet', 20])
  assert.deepEqual([pick(week(81)).model, pick(week(81)).left], ['haiku', 19])
  assert.deepEqual(pick(null), { model: 'sonnet', left: null, basis: 'none' })
  assert.equal(pick({ at: '2026-12-15T14:30:00Z', fiveHour: { used: 10 } }).basis, 'none', 'no week in the record')
  assert.deepEqual(pick(week(5, { at: '2026-12-13T14:00:00Z' })), { model: 'sonnet', left: null, basis: 'none' }, 'older than a day')
  assert.deepEqual(pick(week(95, { sevenDay: { used: 95, resetsAt: '2026-12-15T10:00:00Z' } })), { model: 'opus', left: 100, basis: 'week-renewed' })
})

await t('971-4 a cover job: no conversation asked or used — never --session-id or --resume; its own laws; its own queue place', () => {
  const j = m.jobOf({ chat: 'k9bath', why: 'cover', text: 'draw it', title: 'Ремонт ванной', model: 'haiku', effort: 'max' })
  assert.equal(j.ok, true)
  assert.deepEqual([j.job.session, j.job.model, j.job.effort], [null, null, null], 'the model is the core\'s choice at the start')
  const args = m.runArgs(['--settings', '{}'], { ...j.job, model: 'opus' }, { resume: true })
  assert.deepEqual(args.slice(-1), ['--no-session-persistence'])
  assert.ok(!args.includes('--session-id') && !args.includes('--resume'))
  assert.match(m.taskText(j.job, new Date(2026, 11, 15, 9, 5)), /^⟦node · matter-run · cover · 09:05⟧ The matter «Ремонт ванной» \(k9bath\): its cover is to be drawn\.\ndraw it$/)
  const dir = join(tmp, 'cover-laws')
  const laws = readFileSync(m.withLaws(['--x'], j.job, dir).at(-1), 'utf8')
  assert.ok(laws.startsWith('# You draw the cover of ONE matter — k9bath') && !laws.includes('# You are the executor of ONE matter'))
  const words = m.jobOf(call('k9bath', U1, 'words', 'а плитка?')).job
  let q = m.enqueue([], words)
  q = m.enqueue(q, j.job)
  assert.deepEqual(q.map((x) => x.why), ['words', 'cover'], 'never merged into the matter\'s run')
  q = m.enqueue(q, { ...j.job, text: 'draw it again' })
  assert.deepEqual([q.length, q[1].text], [2, 'draw it'], 'negative: a second cover of the same matter is not queued')
})

await t('971-4 a cover run: the model by the record at its START, on medium; the record names the remainder; the matter is never «ran»', () => {
  let record = week(70)
  const launched = []
  const { root, r, runs, ended } = runner({ limits: () => record, now: () => NOW, launch: (el, job) => { launched.push(job); return { ok: true, bin: 'c', cwd: '/x', env: {}, args: [] } } })
  r.submit('dqtfc', call('k9matter', U1, 'words', 'привет'))
  assert.deepEqual(r.submit('dqtfc', { chat: 'k9matter', why: 'cover', text: 'draw' }), { ok: true, queued: 1 }, 'it waits behind the matter\'s own run')
  record = week(30)
  runs[0].end(0)
  assert.deepEqual([launched[1].why, launched[1].model, launched[1].effort], ['cover', 'opus', 'medium'], '70 % left when it STARTED')
  assert.deepEqual(runs[1].args.slice(-1), ['--no-session-persistence'])
  runs[1].say({ type: 'system', subtype: 'init', session_id: 'x' })
  runs[1].end(0)
  assert.deepEqual([ended[1].why, ended[1].model, ended[1].weekLeft, ended[1].basis], ['cover', 'opus', 70, 'fresh'])
  const state = JSON.parse(readFileSync(join(root, 'data', 'services', 'dqtfc', 'matters.json'), 'utf8'))
  assert.equal(state.ran.k9matter, U1, 'the matter\'s own conversation is still the one to resume — the cover never took its place')
  const cut = runner({ limits: () => null })
  cut.r.submit('dqtfc', { chat: 'k9cut', why: 'cover', text: 'draw' })
  const { spawn } = fakeSpawn()
  const logs = []
  const again = m.createRunner({ root: cut.root, spawn, launch: () => ({ ok: true, bin: 'c', cwd: '/x', env: {}, args: [] }), log: (l) => logs.push(l) })
  assert.deepEqual(again.restart('dqtfc'), { ok: true, idle: true }, 'negative: a cut cover is not resumed — it has no conversation')
  assert.ok(logs.some((l) => /cover run was cut/.test(l)))
})

await t('970-1 the ledger says where the money went: per model fresh input, cache written, cache read, output and its price; kind and who chose ride with the run', () => {
  // the shape of a real run's result (a probe of 2026-12-16: `claude -p … --output-format stream-json`, its `modelUsage`)
  const usage = { 'claude-haiku-5-5': { inputTokens: 2, outputTokens: 4, cacheReadInputTokens: 9682, cacheCreationInputTokens: 11807, costUSD: 0.00246042, contextWindow: 1000000 } }
  assert.deepEqual(m.tokensOf(usage), { 'claude-haiku-5-5': { in: 2, cw: 11807, cr: 9682, out: 4, usd: 0.00246 } })
  assert.equal(m.tokensOf(null), null, 'negative: no modelUsage — no split, never a made-up zero')
  assert.equal(m.tokensOf({}), null)
  const rec = m.readLine(JSON.stringify({ type: 'result', subtype: 'success', is_error: false, num_turns: 1, total_cost_usd: 0.00246042, duration_ms: 900, result: 'ok', modelUsage: usage }), { started: true, result: null })
  assert.equal(rec.result.ok, true)
  assert.deepEqual(rec.result.tokens['claude-haiku-5-5'], { in: 2, cw: 11807, cr: 9682, out: 4, usd: 0.00246 })
  const old = m.readLine(JSON.stringify({ type: 'result', subtype: 'success', is_error: false, num_turns: 1, total_cost_usd: 0.1, result: 'ok' }), { result: null })
  assert.equal('tokens' in old.result, false, 'an older CLI without modelUsage — the record stays as it was')
  const chosen = m.jobOf(call('k9matter', U1, 'words', 'a letter', { model: 'sonnet', kind: 'text', by: 'person' })).job
  assert.equal(chosen.kind, 'text'); assert.equal(chosen.by, 'person')
  // 993-16: a matter of «Разработка элементов» — the template's runMatter sends kind element, Opus max, by router
  const designed = m.jobOf(call('k9matter', U1, 'words', 'a design', { model: 'opus', effort: 'max', kind: 'element', by: 'router' })).job
  assert.equal(designed.kind, 'element'); assert.equal(designed.model, 'opus'); assert.equal(designed.effort, 'max')
  const plain = m.jobOf(call('k9matter', U1, 'words', 'x')).job
  assert.equal(plain.by, 'default', 'no model asked — the element\'s default, said so')
  assert.equal('kind' in plain, false)
  assert.equal('kind' in m.jobOf(call('k9matter', U1, 'words', 'x', { kind: 'poetry' })).job, false, 'negative: an unknown kind is dropped')
  assert.equal('by' in m.jobOf(call('k9matter', U1, 'words', 'x', { model: 'opus', by: 'boss' })).job, false, 'negative: an unknown chooser is dropped')
})

await t('970-1 a run records its kind, its chooser and its token split in the ledger; a queued merge keeps the person\'s choice above the router\'s', () => {
  const { root, r, runs, ended } = runner()
  assert.deepEqual(r.submit('dqtfc', call('k9aa', U1, 'words', 'first', { model: 'haiku', kind: 'hint', by: 'router' })), { ok: true, started: true })
  assert.deepEqual(r.submit('dqtfc', call('k9bb', U2, 'words', 'one', { model: 'haiku', kind: 'hint', by: 'router' })), { ok: true, queued: 1 })
  r.submit('dqtfc', call('k9bb', U2, 'words', 'two', { model: 'opus', effort: 'max', by: 'person' }))
  const merged = m.readState(root, 'dqtfc').queue.find((x) => x.chat === 'k9bb')
  assert.equal(merged.by, 'person', 'the person\'s choice wins the merge'); assert.equal(merged.model, 'opus'); assert.equal(merged.kind, 'hint')
  runs[0].say({ type: 'system', subtype: 'init', session_id: U1 })
  runs[0].say({ type: 'result', subtype: 'success', is_error: false, num_turns: 1, total_cost_usd: 0.01, result: 'ok', modelUsage: { 'claude-haiku-5-5': { inputTokens: 1, outputTokens: 2, cacheReadInputTokens: 3, cacheCreationInputTokens: 4, costUSD: 0.01 } } })
  runs[0].end(0)
  assert.equal(ended[0].kind, 'hint'); assert.equal(ended[0].by, 'router')
  assert.deepEqual(ended[0].result.tokens, { 'claude-haiku-5-5': { in: 1, cw: 4, cr: 3, out: 2, usd: 0.01 } })
  const kept = readFileSync(join(root, 'logs', 'matters-dqtfc.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l))
  assert.equal(kept[0].kind, 'hint'); assert.deepEqual(kept[0].result.tokens['claude-haiku-5-5'].cw, 4)
  assert.equal(runs.length, 2, 'the merged job of k9bb started next')
  assert.equal(runs[1].args[runs[1].args.indexOf('--model') + 1], 'opus', 'it runs on the person\'s model')
  runs[1].end(0)
})

await t('970-1: a resumed run keeps its OWN share — the live kub97 numbers (03:00): Haiku $0.0147, not the conversation\'s $0.2275', () => {
  const sonnet = { in: 6, cw: 47387, cr: 121033, out: 1117, usd: 0.212833 }
  const first = { chat: 'c', why: 'words', resume: false, result: { costUsd: 0.2128333, tokens: { 'claude-sonnet-5-5': sonnet } } }
  const second = { chat: 'c', why: 'words', resume: true, result: { costUsd: 0.22752935, tokens: { 'claude-sonnet-5-5': sonnet, 'claude-haiku-5-5': { in: 4, cw: 66564, cr: 84585, out: 1074, usd: 0.014696 } } } }
  assert.deepEqual(m.ownOf(first, second), { costUsd: 0.014696, tokens: { 'claude-haiku-5-5': { in: 4, cw: 66564, cr: 84585, out: 1074, usd: 0.014696 } } }, 'only what this run added')
  assert.deepEqual(m.ownOf(null, first), { costUsd: 0.2128333, tokens: { 'claude-sonnet-5-5': sonnet } }, 'a fresh run is its own share')
  assert.equal(m.ownOf(null, second), null, 'negative: resumed with no record before it — unknown, never the total')
  assert.equal(m.ownOf(second, first.result && { ...first, resume: true }), null, 'negative: a chain that does not add up (less than before) — unknown')
  assert.deepEqual(m.ownOf({ result: { costUsd: 0.2128333 } }, second), { costUsd: 0.014696 }, 'the run before kept no tokens (before 970-1): the money only')
})

await t('970-1: the ledger writes `own` from the chat\'s previous record, skipping a cover and other chats', () => {
  const { root, r, runs } = runner()
  const res = (cost) => ({ type: 'result', subtype: 'success', is_error: false, num_turns: 1, total_cost_usd: cost, result: 'ok' })
  r.submit('dqtfc', call('k9cc', U3, 'words', 'first'))
  runs[0].say({ type: 'system', subtype: 'init', session_id: U3 }); runs[0].say(res(0.5)); runs[0].end(0)
  const f = join(root, 'logs', 'matters-dqtfc.jsonl')
  writeFileSync(f, readFileSync(f, 'utf8') + [{ chat: 'k9cc', why: 'cover', result: { costUsd: 0.02 } }, { chat: 'k9zz', why: 'words', resume: true, result: { costUsd: 9 } }].map((x) => JSON.stringify(x)).join('\n') + '\n')
  r.submit('dqtfc', call('k9cc', U3, 'words', 'again'))
  runs[1].say(res(0.62)); runs[1].end(0)
  const kept = readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((x) => x.chat === 'k9cc' && x.why === 'words')
  assert.deepEqual([kept[0].resume, kept[0].result.own], [false, { costUsd: 0.5 }], 'the fresh run: its own share is its total')
  assert.deepEqual([kept[1].resume, kept[1].result.costUsd, kept[1].result.own], [true, 0.62, { costUsd: 0.12 }], 'the resumed run: 0.62 − 0.5, never the cover\'s nor another chat\'s')
})

// ── 983-1: behind the wall of a server ─────────────────────────────────────────────────────────────────────────────────────────
/** A fake node-pty: one stream, `\r\n` at every line's end, its exit after the last data. */
function fakePty() {
  const runs = []
  const spawn = (bin, args, opts) => {
    const on = {}
    const run = { bin, args, opts, killed: null, print: (s) => on.data(s), exit: (exitCode) => on.exit({ exitCode }) }
    runs.push(run)
    return { pid: 7000 + runs.length, onData: (f) => { on.data = f }, onExit: (f) => { on.exit = f }, kill: (sig) => { run.killed = sig } }
  }
  return { runs, spawn }
}
const RESULT = { type: 'result', subtype: 'success', is_error: false, num_turns: 4, total_cost_usd: 0.12, duration_ms: 51000, result: 'Спросил «уголки» — \u001b[31mкрасные\u001b[0m, 25 мм.' }

await t('983-1 a run behind the wall speaks through a terminal: \\r\\n, a painted line and a chunk cut in half give the SAME record as pipes', () => {
  const pipes = runner()
  pipes.r.submit('dqtfc', call('k9matter', U1, 'clock', 'проверь'))
  pipes.runs[0].say({ type: 'system', subtype: 'init', session_id: U1 }); pipes.runs[0].say(RESULT); pipes.runs[0].end(0)

  const pty = fakePty()
  const tasks = []
  const wall = runner({
    launch: (el, job, { task }) => { tasks.push(task); return { ok: true, bin: 'sudo', cwd: '/x', env: { TERM: 'dumb' }, args: ['helper', '--', 'claude'], terminal: true } },
    spawn: (cmd, args, { terminal, ...opts }) => { assert.equal(terminal, true); return m.terminalChild(pty, cmd, args, opts) },
  })
  assert.equal(wall.r.submit('dqtfc', call('k9matter', U1, 'clock', 'проверь')).started, true)
  assert.equal(pty.runs[0].opts.name, 'dumb')
  assert.ok(tasks[0].startsWith('⟦node · matter-run · clock') && tasks[0].endsWith('\nпроверь'), 'the task goes to the launch — nothing writes it on a stdin that is not there')
  const said = `\u001b[48;5;17m\u001b]0;claude\u0007${JSON.stringify({ type: 'system', subtype: 'init', session_id: U1 })}\u001b[K\r\n${JSON.stringify(RESULT)}\r\n\u001b[0m`
  pty.runs[0].print(said.slice(0, 90)); pty.runs[0].print(said.slice(90)); pty.runs[0].exit(0)
  const bare = ({ startedAt, endedAt, ...x }) => x
  assert.deepEqual(bare(wall.ended[0]), bare(pipes.ended[0]))
  assert.match(wall.ended[0].result.last, /^Спросил «уголки»/)
  assert.deepEqual(wall.r.status('dqtfc').running, null)
})

await t('983-1 negative: the old reading loses a painted line; a run that failed behind the wall keeps its last words as the cause', () => {
  assert.throws(() => JSON.parse(`\u001b[48;5;17m${JSON.stringify(RESULT)}\r`), 'JSON.parse alone refuses it')
  const pty = fakePty()
  const wall = runner({ launch: () => ({ ok: true, bin: 'sudo', cwd: '/x', env: {}, args: [], terminal: true }), spawn: (cmd, args, { terminal, ...opts }) => m.terminalChild(pty, cmd, args, opts) })
  wall.r.submit('dqtfc', call('k9matter', U1, 'words'))
  pty.runs[0].print('\u001b[31mNot logged in · Please run /login\u001b[0m\r\n'); pty.runs[0].exit(1)
  assert.deepEqual([wall.ended[0].code, wall.ended[0].result, wall.ended[0].stderr], [1, null, 'Not logged in · Please run /login'])
  assert.equal('noise' in wall.ended[0], false)
})

await t('983-1 the bridge gives a matter\'s run its own unit, its task and no background commands (the wall keeps that switch)', () => {
  const bridge = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'bridge.cjs'), 'utf8')
  const launch = bridge.slice(bridge.indexOf('function runLaunch('), bridge.indexOf('function laneRunner('))
  assert.match(launch, /unit: build \? 'build' : 'matter', inside: build \? builder\(\)\.COPY : null, task \}/)
  assert.match(launch, /build \? matterRun\(\)\.BUILD_ENV : matterRun\(\)\.RUN_ENV/)
  assert.deepEqual(m.RUN_ENV, { CLAUDE_CODE_DISABLE_BACKGROUND_TASKS: '1' })
  const { KEEP_ENV } = createRequire(import.meta.url)(join(ROOT, 'lib', 'agent-kit', 'walled-session.cjs'))
  for (const name of Object.keys(m.RUN_ENV)) assert.ok(KEEP_ENV.includes(name), `${name} does not cross the wall`)
})

await t('993-11-2: what the run does now — one word of the dictionary from its own hook, in its status; never a path; stale or another lane is nothing', async () => {
  const progress = createRequire(import.meta.url)(join(ROOT, 'lib', 'agent-kit', 'progress.cjs'))
  assert.equal(progress.runActOf('Bash', { command: 'npm run projects -- reply "Готово" --chat 42 --open k9' }), 'answer')
  assert.equal(progress.runActOf('Bash', { command: 'npm run -s projects -- brief k9matter' }), 'read')
  assert.equal(progress.runActOf('Read', { file_path: '/el/dqtfc/secret/plan.md' }), 'read')
  assert.equal(progress.runActOf('Grep', { pattern: 'x' }), 'search')
  assert.equal(progress.runActOf('Edit', { file_path: '/x.ts' }), 'edit')
  assert.equal(progress.runActOf('mcp__unknown__tool', {}), 'think', 'an unknown call is «думает»')
  const { root, r, runs } = runner()
  assert.deepEqual(r.submit('dqtfc', call('k9matter', U1, 'words', 'сколько стоит сантехник?')), { ok: true, started: true })
  assert.equal(r.status('dqtfc').running.act, undefined, 'no act before its first call')
  await progress.onRunPre(root, 'dqtfc', 'matter', { hook_event_name: 'PreToolUse', tool_name: 'Read', tool_input: { file_path: '/el/dqtfc/private/notes.md' } })
  assert.equal(r.status('dqtfc').running.act, 'read')
  const kept = readFileSync(join(root, 'data', 'node', 'progress', 'run-dqtfc-matter.json'), 'utf8')
  assert.doesNotMatch(kept, /notes|private|el\//, 'negative: the file holds the word only — never the path')
  assert.equal(progress.runAct(root, 'dqtfc', 'build', 0), null, 'negative: another lane hears nothing')
  assert.equal(progress.runAct(root, 'dqtfc', 'matter', Date.now() + 60_000), null, 'negative: an act older than the run\'s start is not this run\'s')
  assert.equal(progress.runAct(root, 'dqtfc', 'matter', 0, Date.now() + 46_000), null, 'negative: older than 45 s is gone')
  writeFileSync(join(root, 'data', 'node', 'progress', 'run-dqtfc-matter.json'), JSON.stringify({ act: '<b>rm -rf</b>', at: Date.now() }))
  assert.equal(r.status('dqtfc').running.act, undefined, 'negative: a word outside the dictionary is never given out')
  runs[0].end(0)
  assert.equal(r.status('dqtfc').running, null, 'the run ended — no act at all')
})

await t('993-11-2 round 2: the status carries the steps Telegram\'s draft of THIS run drew — a lean launch by its own fresh conversation, nothing of another', async () => {
  const answer = createRequire(import.meta.url)(join(ROOT, 'lib', 'agent-kit', 'matter-answer.cjs'))
  const quiet = async () => ({ ok: true })
  const { root, r, runs } = runner({ launch: (element) => ({ ok: true, bin: '/bin/claude', cwd: `/el/${element}`, env: {}, args: [], fresh: true }) })
  mkdirSync(join(root, 'data', 'services', 'dqtfc', 'channel', 'telegram'), { recursive: true })
  writeFileSync(join(root, 'data', 'services', 'dqtfc', 'channel', 'telegram', '.env'), 'TELEGRAM_BOT_TOKEN=T\n')
  assert.deepEqual(r.submit('dqtfc', call('k9matter', U1, 'words', 'сколько стоит сантехник?')), { ok: true, started: true })
  assert.equal('steps' in r.status('dqtfc').running, false, 'no step before its first call')
  const own = runs[0].args[runs[0].args.indexOf('--session-id') + 1]
  assert.notEqual(own, U1, 'the lean launch begins a conversation of its own')
  await answer.drawStep({ root, element: 'dqtfc', tg: '42', file: 'k9matter', session: U1, command: 'npm run projects -- reply x', call: quiet })
  assert.equal('steps' in r.status('dqtfc').running, false, 'negative: the matter\'s other conversation is not this run')
  await answer.drawStep({ root, element: 'dqtfc', tg: '42', file: 'k9matter', session: own, command: 'npm run projects -- brief k9matter', call: quiet })
  await answer.drawStep({ root, element: 'dqtfc', tg: '42', file: 'k9matter', session: own, command: 'npm run projects -- reply "x" --chat 42 --open k9matter', call: quiet })
  assert.deepEqual(r.status('dqtfc').running.steps.map((x) => x.key), ['read', 'answer'])
  runs[0].end(0)
  assert.equal(r.status('dqtfc').running, null, 'the run ended — no steps at all')
})

rmSync(tmp, { recursive: true, force: true })
console.log(`${passed} passed${process.exitCode ? ', FAILED' : ''}`)
