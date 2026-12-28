// A LONG TASK GOES WHOLE OR NOT AT ALL (BACKLOG 980, core step 1032). ✗ 2026-12-16 15:53: `npm run task` answered TASK_OK for 17,164
// letters, the wake door had cut them at 8,000, and only the element's agent noticed that its task ended in the middle of a sentence.
// Here: the one number of the three ways into an agent's input; the REAL door (bundled by esbuild) with a stand-in for the agent; the REAL
// command in a node of its own with a stand-in for the core. Each has its negative. No model, no agent. `npm run test:task-limit`.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(join(HERE, 'package.json'))
const { LIMIT, tooLong } = req('./lib/agent-kit/task-limit.cjs')
const { elementKeyOf } = req('./lib/element-key.cjs')
let passed = 0
const t = async (name, fn) => { try { await fn(); passed += 1; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.error(`  ✗ ${name}\n    ${e.stack}`) } }
const node = realpathSync(mkdtempSync(join(tmpdir(), 'task-limit-')))
process.on('exit', () => rmSync(node, { recursive: true, force: true }))
const put = (rel, text) => { mkdirSync(dirname(join(node, rel)), { recursive: true }); writeFileSync(join(node, rel), text) }
/** A text of exactly `n` letters whose last word shows that nothing was cut. */
const letters = (n, from = '') => `${from}${'ж'.repeat(n - from.length - 4)} END`

await t('20,000 letters go, 20,001 do not, and the refusal names both numbers', () => {
  assert.equal(tooLong(letters(LIMIT)), null)
  assert.equal(tooLong(undefined), null)
  const no = tooLong(letters(LIMIT + 1))
  assert.equal(no.letters, 20_001); assert.equal(no.limit, 20_000); assert.match(no.reason, /20001 letters.*takes 20000.*nothing was sent/)
})

await t('one number in the three ways into an agent\'s input: the door, the terminal\'s paste window, the task of a link', async () => {
  const kit = 'app/[lang]/(architectLayer)/architect/kits/_agent-kit/core'
  const { PASTE_LIMIT } = await import(join(HERE, kit, 'client', 'terminal-paste.mjs'))
  assert.equal(PASTE_LIMIT, LIMIT)
  assert.equal(Number(/const TASK_LIMIT = ([\d_]+)/.exec(readFileSync(join(HERE, kit, 'server', 'bridge.cjs'), 'utf8'))[1].replace(/_/g, '')), LIMIT)
})

// a node of its own: two elements, a key, no bot
const SECRETS = { SETTINGS_SECRET: 'node-key-980', DATA_SECRET: 'data-key-980' }
put('.env.local', Object.entries(SECRETS).map(([k, v]) => `${k}=${v}`).join('\n'))
put('WEB4-ITEMS-REGISTRY/web4-items.json', JSON.stringify({ services: ['one', 'two'].map((id, i) => ({ id, kind: 'user', dir: `WEB4-ITEMS/user/${id}`, port: 1 + i })) }))
for (const id of ['one', 'two']) put(`WEB4-ITEMS/user/${id}/CLAUDE.md`, id)

let esbuild = null
try { esbuild = req('esbuild') } catch { console.warn('  - the door skipped: esbuild is not installed') }
if (esbuild) {
  const built = await esbuild.build({ entryPoints: [join(HERE, 'app/api/agents/wake/route.ts')], bundle: true, platform: 'node', format: 'cjs', target: 'node20', packages: 'external', write: false, absWorkingDir: HERE, logLevel: 'silent' })
  const text = built.outputFiles[0].text.replace(/require\("([^".][^"]*)"\)/g, (all, spec) => (spec.startsWith('node:') ? all : spec === 'server-only' ? '({})' : `require(${JSON.stringify(req.resolve(spec))})`)) // next's own marker, no module
  put('door.cjs', text)
  const was = process.cwd()
  process.chdir(node); Object.assign(process.env, SECRETS)
  const { POST } = createRequire(join(node, 'door.cjs'))(join(node, 'door.cjs'))
  const { NextRequest } = req('next/server')
  const got = []
  globalThis.__web4AgentWake = async (service, o) => { got.push({ service, text: o.text }); return { ok: true, started: true } }
  const post = async (body, key = SECRETS.SETTINGS_SECRET) => {
    const r = await POST(new NextRequest('http://localhost:24680/api/agents/wake', { method: 'POST', headers: { host: 'localhost:24680', 'content-type': 'application/json', 'x-node-key': key }, body: JSON.stringify(body) }))
    return { status: r.status, body: await r.json() }
  }
  await t('the door: 8,001 letters reach the agent as 8,001, and 20,000 whole to the last word', async () => {
    for (const n of [8_001, LIMIT]) {
      const r = await post({ service: 'one', text: letters(n), reason: 'main-agent-task' })
      assert.equal(r.status, 200, JSON.stringify(r.body))
      assert.equal(got.at(-1).text.length, n); assert.ok(got.at(-1).text.endsWith(' END'))
    }
  })
  await t('NEGATIVE: 20,001 letters are refused aloud, 413, and the agent hears nothing', async () => {
    const before = got.length, r = await post({ service: 'one', text: letters(LIMIT + 1), reason: 'main-agent-task' })
    assert.equal(r.status, 413); assert.equal(r.body.ok, false); assert.match(r.body.reason, /20001 letters/)
    assert.equal(got.length, before)
  })
  await t('an element with its own key: the mark of the node does not eat its letters, and 20,001 are refused the same way', async () => {
    const own = elementKeyOf('one', SECRETS.DATA_SECRET)
    const ok = await post({ service: 'build', text: letters(LIMIT, 'Element one asks: ') }, own)
    assert.equal(ok.status, 200, JSON.stringify(ok.body)); assert.ok(got.at(-1).text.endsWith(' END')); assert.ok(got.at(-1).text.length >= LIMIT)
    assert.equal((await post({ service: 'build', text: letters(LIMIT + 1) }, own)).status, 413)
  })
  process.chdir(was)
}

// the command, whole, in that node: its code is copied, because it finds its node by where it lies
cpSync(join(HERE, 'scripts', 'main-agent-cli.mjs'), join(node, 'scripts', 'main-agent-cli.mjs'))
cpSync(join(HERE, 'lib'), join(node, 'lib'), { recursive: true, filter: (s) => !/[\\/]agent-kit[\\/]skills([\\/]|$)/.test(s) })
const woke = []
const core = http.createServer((q, res) => { let b = ''; q.on('data', (c) => { b += c }); q.on('end', () => { if (q.url === '/api/agents/wake') woke.push(JSON.parse(b)); res.setHeader('content-type', 'application/json'); res.end('{"ok":true}') }) })
await new Promise((r) => { core.listen(0, r) })
put('logs/runtime.json', JSON.stringify({ port: core.address().port }))
const task = (...args) => new Promise((done) => {
  const p = spawn(process.execPath, [join(node, 'scripts', 'main-agent-cli.mjs'), 'task', ...args], { cwd: node, env: { ...process.env, ...SECRETS, FRACTERA_CORE_URL: '' } })
  let out = ''; p.stdout.on('data', (c) => { out += c }); p.stderr.on('data', (c) => { out += c }); p.on('close', (code) => done({ code, out }))
})
const WHY = 'a check with no code in it'
const led = () => (existsSync(join(node, 'data', 'node', 'supervision.json')) ? readFileSync(join(node, 'data', 'node', 'supervision.json'), 'utf8') : '')
await t('NEGATIVE: npm run task with 20,001 letters says so, sends nothing and leaves nothing behind it', async () => {
  const r = await task('one', letters(LIMIT + 1), '--no-code', WHY)
  assert.equal(r.code, 1, r.out); assert.match(r.out, /===TASK_TOO_LONG=== one: the text is \d+ letters/)
  assert.equal(woke.length, 0); assert.equal(led(), '', 'the element is led for a task that never went')
})
await t('npm run task with 17,164 letters, the task of that day: they arrive whole', async () => {
  const said = letters(17_164), r = await task('one', said, '--no-code', WHY)
  assert.equal(r.code, 0, r.out); assert.match(r.out, /===TASK_OK=== one/)
  assert.equal(woke.length, 1); assert.ok(woke[0].text.includes(said), `${woke[0].text.length} letters arrived`)
  assert.match(led(), /one/)
})
await t('a batch of jobs is judged the same way, before any of them is written down', async () => {
  const before = woke.length, no = await task('one,two', letters(LIMIT + 1), '--work')
  assert.equal(no.code, 1); assert.match(no.out, /===TASK_TOO_LONG=== one, two/); assert.equal(woke.length, before)
  for (const f of ['jobs-by-main.json', 'job-batches.json']) assert.ok(!existsSync(join(node, 'data', 'node', f)), `${f} was written`)
  const said = letters(9_000), yes = await task('one,two', said, '--work')
  assert.equal(yes.code, 0, yes.out); assert.equal(woke.length, before + 2); assert.ok(woke.slice(before).every((w) => w.text.includes(said)))
})
core.closeAllConnections?.(); core.close()
console.log(`${passed} passed${process.exitCode ? ', some failed' : ''}`)
