// Node step 993-10 item 11 — the ears beside a matter's run: what the person's words in the matter's own chat tell (a place, a time,
// displeasure) reaches the element's own command before its one answer; silent, late or refused, the answer goes as before. Fake model, no network.
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const l = req(join(ROOT, 'lib', 'agent-kit', 'matter-listen.cjs'))
const m = req(join(ROOT, 'lib', 'agent-kit', 'matter-run.cjs'))
const { argsOf, bareOk } = req(join(ROOT, 'lib', 'agent-kit', 'router-run.cjs'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }

const root = mkdtempSync(join(tmpdir(), 'listen-'))
mkdirSync(join(root, 'data', 'services', 'k9'), { recursive: true })
const flag = (on) => writeFileSync(join(root, 'data', 'services', 'k9', 'router.json'), JSON.stringify({ on }))
const CHAT = 'mxymsxzzd9754b78', U1 = '11111111-1111-4111-8111-111111111111'
const AT = Date.parse('2026-12-20T17:30:00Z')
const words = (said, over = {}) => ({ root, element: 'k9', dir: '/el/k9', body: { chat: CHAT, said, recent: ['person: Течёт кран'] }, env: { CLAUDE_CONFIG_DIR: '/own' }, ...over })
const hands = (decision, over = {}) => {
  const asked = [], ran = []
  return { asked, ran, io: { now: () => AT, decide: async (input, o) => { asked.push({ input, o }); return { decision, err: null, tokens: { out: 9 }, start: 1600, usd: 0.0003, model: 'haiku' } }, runOwn: (_r, dir, base) => { ran.push({ dir, base }); return { ok: true, out: '' } }, ...over } }
}
const journal = () => { try { return readFileSync(join(root, 'data', 'node', 'router-live', 'k9.jsonl'), 'utf8').trim().split('\n').map((x) => JSON.parse(x)) } catch { return [] } }

await t('the start is the router\'s bare one with the listener\'s own small text: no tools, no skills, the fast model', () => {
  const a = argsOf('haiku', 'medium', { pack: 'listener' }), given = readFileSync(a[a.indexOf('--system-prompt-file') + 1], 'utf8'), FIELDS = ['place', 'when', 'spot', 'minutes', 'wait', 'what', 'displeased']
  assert.ok(bareOk(a))
  // 1011-14: the form stands in the text of the instruction, never as a tool; the second try is the tool
  assert.ok(given.startsWith(readFileSync(join(ROOT, 'lib/instructions/element-v2/listener.md'), 'utf8').trim()) && !a.includes('--json-schema'))
  assert.deepEqual(Object.keys(JSON.parse(given.trim().split('\n').at(-1)).properties), FIELDS)
  const tool = argsOf('haiku', 'medium', { pack: 'listener', form: 'tool' })
  assert.ok(bareOk(tool))
  assert.deepEqual(Object.keys(JSON.parse(tool[tool.indexOf('--json-schema') + 1]).properties), FIELDS)
  assert.match(argsOf('sonnet', 'medium').join(' '), /router-[0-9a-f]{12}\.md/, 'negative: the router still starts with its own')
})

await t('a place and a time told → the element\'s own command with ONE word --attrs, on the element\'s own account', async () => {
  flag(true)
  const h = hands({ place: 'строительный магазин', when: '2099-12-26 11:00', displeased: false })
  const r = await l.listen(words('Купил кран, поставлю в субботу в 11'), h.io)
  assert.deepEqual([r.act, r.heard], ['note', ['place', 'timed', 'at', 'wall']])
  assert.deepEqual(h.ran[0].base.slice(0, 4), ['scripts/projects.mjs', 'note', CHAT, 'Купил кран, поставлю в субботу в 11'])
  assert.equal(h.ran[0].base.length, 5)
  assert.equal(JSON.parse(h.ran[0].base[4].slice('--attrs='.length)).place, 'строительный магазин')
  assert.equal(h.asked[0].o.env.CLAUDE_CONFIG_DIR, '/own')
  assert.match(h.asked[0].input, /Message: «Купил кран.*»\nTime now: .*\nLast lines of this chat:\n- person: Течёт кран$/s)
})

await t('negative: nothing told, the switch off, no words — no command; a silent model, a late or an older element — the answer goes as before', async () => {
  const none = hands({ displeased: false })
  assert.equal((await l.listen(words('Ок'), none.io)).act, 'none')
  assert.equal(none.ran.length, 0)
  flag(false)
  const off = hands({ displeased: true })
  assert.equal((await l.listen(words('Ты тупой?'), off.io)).act, 'off')
  assert.equal(off.asked.length, 0, 'the model is not called at all')
  flag(true)
  assert.equal((await l.listen(words('   '), off.io)).act, 'off')
  assert.equal((await l.listen(words('x'), hands(null, { decide: async () => { throw new Error('no network') } }).io)).act, 'failed')
  assert.equal((await l.listen(words('x'), hands(null, { decide: async () => ({ decision: null, err: 'timeout', tokens: {}, start: 0 }) }).io)).act, 'failed')
  const late = hands({ displeased: true })
  assert.equal((await l.listen(words('Ты тупой?', { alive: () => false }), late.io)).act, 'late')
  assert.equal(late.ran.length, 0, 'a note never falls under the next answer')
  const old = await l.listen(words('Ты тупой?'), hands({ displeased: true }, { runOwn: () => ({ ok: false, why: 'usage: …' }) }).io)
  assert.deepEqual([old.act, old.why], ['failed', 'usage: …'])
  assert.ok(journal().every((x) => x.door === 'matter' && !JSON.stringify(x).includes('тупой')), 'the journal never holds the words')
})

const fake = () => {
  const runs = []
  return { runs, spawn: (bin, args, opts) => { const c = new EventEmitter(); c.pid = 9; c.stdout = new EventEmitter(); c.stderr = new EventEmitter(); c.stdin = { end: () => {} }; runs.push({ c, opts }); return c } }
}
const runnerOf = (listen, over = {}) => {
  const f = fake()
  const r = m.createRunner({ root: mkdtempSync(join(root, 'r-')), spawn: f.spawn, log: () => {}, listen, launch: (el) => ({ ok: true, bin: 'claude', args: [], cwd: `/el/${el}`, env: { A: '1' }, ...over }) })
  return { r, runs: f.runs }
}
const tick = () => new Promise((ok) => setImmediate(ok))

await t('the runner: the ears open beside the run, once, with its folder and its account; they end with it', async () => {
  const heard = []
  const { r, runs } = runnerOf((q) => { heard.push(q); return Promise.reject(new Error('never the run\'s trouble')) })
  assert.equal(r.submit('k9', { chat: CHAT, session: U1, why: 'words', text: 'task', said: 'Купил кран', recent: ['person: a', 7] }).started, true)
  await tick()
  assert.equal(runs.length, 1)
  assert.deepEqual([heard.length, heard[0].dir, heard[0].env, heard[0].body.said, heard[0].body.recent, heard[0].alive()], [1, '/el/k9', { A: '1' }, 'Купил кран', ['person: a'], true])
  assert.equal(r.submit('k9', { chat: CHAT, session: U1, why: 'words', text: 'more', said: 'И уголки' }).queued, 1)
  runs[0].c.emit('close', 0)
  await tick()
  assert.deepEqual([heard.length, heard[1].body.said, heard[0].alive()], [2, 'И уголки', false])
})

await t('negative: a clock, a step, words with no `said` (an older element), a run behind a server\'s wall — nobody listens', async () => {
  let n = 0
  for (const [body, over] of [[{ why: 'clock', said: 'x' }, {}], [{ why: 'step', said: 'x' }, {}], [{ why: 'words' }, {}], [{ why: 'words', said: 'x' }, { terminal: true }]]) {
    const { r } = runnerOf(() => { n += 1 }, over)
    r.submit('k9', { chat: CHAT, session: U1, text: 'task', ...body })
    await tick()
  }
  assert.equal(n, 0)
})

rmSync(root, { recursive: true, force: true })
console.log(process.exitCode ? '===MATTER_LISTEN_FAILED===' : `===MATTER_LISTEN_OK=== ${passed} checks`)
