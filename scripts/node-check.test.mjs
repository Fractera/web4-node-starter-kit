// THE NODE'S LOOK AT ITSELF IS TESTED ON REAL SOCKETS (node step 873-2, `lib/deploy/node-check.cjs`). A temporary node folder with a
// registry, stamps and `logs/runtime.json`; real HTTP servers stand for the core and the elements; a pm2 stand-in prints a list the test
// rewrites. Cases: what one look sees (a page asset missing, a dead port, an element off, one without a health door, apps of other folders
// left out); the verdict without a record and against one (an element already down before is no failure; a gone one is, unless allowed;
// the core's commit); settle — it waits out a cold start, gives up after its limit, and tells a crash loop from an app that was already
// restarting. Runs in CI on three systems with the other update tests.
import assert from 'node:assert/strict'
import { chmodSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'

const require = createRequire(import.meta.url)
const check = require('../lib/deploy/node-check.cjs')
const base = realpathSync(mkdtempSync(join(tmpdir(), 'node-check-test-')))
const root = join(base, 'node')
let passed = 0
const t = async (name, fn) => { await fn(); passed += 1; console.log(`  ✓ ${name}`) }
const put = (file, data) => { mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data, null, 2)) }

// the pm2 stand-in: prints the list the test keeps in a file
const bin = join(base, 'bin')
const JLIST = join(base, 'jlist.json')
put(join(bin, 'pm2'), `#!/bin/sh\ncat "${JLIST}"\n`); chmodSync(join(bin, 'pm2'), 0o755)
put(join(bin, 'pm2.cmd'), `@type "${JLIST}"\r\n`)
process.env.PATH = `${bin}${delimiter}${process.env.PATH}`
const app = (name, cwd, restarts = 0, status = 'online') => ({ name, pm2_env: { status, restart_time: restarts, pm_cwd: cwd } })
const jlist = (restartsOfData = 0) => put(JLIST, [
  app('fractera-web4', root), app('fractera-svc-auth', join(root, 'WEB4-ITEMS', 'core', 'auth')),
  app('fractera-svc-data', join(root, 'WEB4-ITEMS', 'core', 'data'), restartsOfData),
  app('fractera-svc-auth', join(base, 'another-node'), 9), app('someone-else', root, 9),
])

const live = { coreHealth: 200, asset: 404, data: 200 }
const servers = []
const serve = (handler) => new Promise((ok) => { const s = createServer(handler).listen(0, '127.0.0.1', () => { servers.push(s); ok(s.address().port) }) })
const deadPort = await new Promise((ok) => { const s = createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)) }) })

try {
  const corePort = await serve((req, res) => {
    if (req.url === '/api/health') { res.writeHead(live.coreHealth, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ ok: live.coreHealth === 200, commit: 'abc12345', builtAt: '2026-11-29T00:00:00.000Z' })) }
    if (req.url === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end('<html><script src="/_next/static/chunks/a.js"></script><link href="/_next/static/css/b.css?dpl=1&amp;x=2" rel="stylesheet"></html>') }
    if (req.url === '/_next/static/chunks/a.js') { res.writeHead(200); return res.end('1') }
    if (req.url.startsWith('/_next/static/css/b.css')) { res.writeHead(live.asset); return res.end('') }
    res.writeHead(404); res.end()
  })
  const authPort = await serve((req, res) => { if (req.url === '/api/auth/methods') { res.writeHead(200); return res.end('{}') } res.writeHead(307, { location: '/en' }); res.end() })
  const dataPort = await serve((req, res) => { res.writeHead(req.url === '/health' ? live.data : 200); res.end() })
  const noDoorPort = await serve((req, res) => { res.writeHead(200); res.end('ok') })

  put(join(root, 'logs', 'runtime.json'), { port: corePort, hostname: '127.0.0.1' })
  const registry = (extra = []) => put(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), { services: [
    { id: 'auth', kind: 'core', port: authPort }, { id: 'data', kind: 'core', port: dataPort }, { id: 'dead', kind: 'user', port: deadPort },
    { id: 'sleepy', kind: 'core', port: deadPort, off: { reason: 'test' } }, { id: 'nodoor', kind: 'user', port: noDoorPort }, ...extra,
  ] })
  registry()
  put(join(root, 'WEB4-ITEMS', 'core', 'auth', '.install-stamp.json'), { health: '/api/auth/methods' })
  put(join(root, 'WEB4-ITEMS', 'core', 'data', '.install-stamp.json'), { health: '/health' })
  put(join(root, 'WEB4-ITEMS', 'user', 'dead', '.install-stamp.json'), { health: '/api/health' })
  put(join(root, 'WEB4-ITEMS', 'user', 'nodoor', '.install-stamp.json'), { health: null })
  jlist()

  const l = await check.look(root)
  const el = (x, id) => x.elements.find((e) => e.id === id)
  await t('one look: the core with its commit and one missing asset of two, every element as it is, other folders\' apps left out', () => {
    assert.equal(l.core.health.ok, true); assert.equal(l.core.health.commit, 'abc12345')
    assert.equal(l.core.page.ok, true); assert.equal(l.core.page.assets, 2); assert.equal(l.core.page.bad.length, 1)
    assert.match(l.core.page.bad[0], /b\.css\?dpl=1&x=2 → 404/)
    assert.equal(el(l, 'auth').health.ok, true); assert.equal(el(l, 'auth').page.status, 307); assert.equal(el(l, 'auth').page.ok, true)
    assert.equal(el(l, 'data').health.ok, true)
    assert.equal(el(l, 'dead').health.ok, false); assert.equal(el(l, 'dead').health.status, 0)
    assert.equal(el(l, 'sleepy').off, true); assert.equal(el(l, 'sleepy').health, null)
    assert.equal(el(l, 'nodoor').health, null); assert.equal(el(l, 'nodoor').page.ok, true)
    assert.deepEqual(Object.keys(l.apps).sort(), ['fractera-svc-auth', 'fractera-svc-data', 'fractera-web4'])
    assert.equal(l.apps['fractera-svc-auth'].restarts, 0, 'the other node\'s app of the same name is not ours')
  })
  await t('the verdict without a record: the missing asset and the dead element fail; the element off and the one without a door do not', () => {
    const v = check.verdict(null, l)
    assert.equal(v.ok, false)
    assert.equal(v.failures.length, 2, v.failures.join('\n'))
    assert.ok(v.failures.some((f) => /1 из 2 файлов \/_next\/static/.test(f)))
    assert.ok(v.failures.some((f) => /^dead: дверь \/api\/health не отвечает/.test(f)))
  })
  live.asset = 200
  const whole = await check.look(root)
  await t('the core\'s commit: a prefix matches, another commit is a failure (negative)', () => {
    assert.equal(check.verdict(null, whole, { commit: 'abc1' }).failures.filter((f) => /ядро/.test(f)).length, 0)
    const v = check.verdict(null, whole, { commit: 'ffff0000' })
    assert.ok(v.failures.includes('ядро работает на сборке abc12345, а должно на ffff0000'), v.failures.join('\n'))
  })
  await t('against a record: an element down before is no failure; one that answered and stopped is; a gone one is unless allowed', async () => {
    assert.equal(check.verdict(whole, whole).ok, true, check.verdict(whole, whole).failures.join('\n'))
    live.data = 500
    const after = await check.look(root)
    assert.deepEqual(check.verdict(whole, after).failures, ['data: дверь /health не отвечает (500)'])
    live.data = 200
    registry([{ id: 'gone', kind: 'user', port: noDoorPort }])
    const withGone = await check.look(root)
    registry()
    const now = await check.look(root)
    assert.deepEqual(check.verdict(withGone, now).failures, ['gone: пропал из реестра'])
    assert.equal(check.verdict(withGone, now, { allowGone: ['gone'] }).ok, true)
  })
  await t('settle waits out a cold start of the core and gives up after its limit', async () => {
    live.coreHealth = 503
    setTimeout(() => { live.coreHealth = 200 }, 600)
    const r = await check.settle(root, whole, { waitMs: 5000, everyMs: 100, gapMs: 50 })
    assert.equal(r.ok, true, r.failures.join('\n')); assert.ok(r.waitedMs >= 500, String(r.waitedMs))
    live.data = 500
    const g = await check.settle(root, whole, { waitMs: 300, everyMs: 100, gapMs: 50 })
    assert.equal(g.ok, false); assert.deepEqual(g.failures, ['data: дверь /health не отвечает (500)'])
    live.data = 200
  })
  await t('settle tells a crash loop (a failure) from an app that was already restarting in the record (a note)', async () => {
    jlist(0); setTimeout(() => jlist(3), 150)
    const loop = await check.settle(root, { ...whole, growing: [] }, { waitMs: 1000, everyMs: 50, gapMs: 400 })
    assert.equal(loop.ok, false); assert.deepEqual(loop.failures, ['fractera-svc-data перезапускается по кругу (0 → 3 за 0 с)'])
    jlist(3); setTimeout(() => jlist(5), 150)
    const known = await check.settle(root, { ...whole, growing: ['fractera-svc-data'] }, { waitMs: 1000, everyMs: 50, gapMs: 400 })
    assert.equal(known.ok, true, known.failures.join('\n')); assert.deepEqual(known.notes, ['fractera-svc-data перезапускался и до перемены (3 → 5)'])
  })
  await t('the words name the core and every element, the one off as off', () => {
    const w = check.words(whole)
    assert.match(w[0], /^ядро: процесс online, перезапусков 0 · \/api\/health 200, сборка abc12345/)
    assert.ok(w.includes('  sleepy — выключен, не проверяется'))
    assert.ok(w.some((x) => /^ {2}dead — .*дверь \/api\/health нет ответа/.test(x)), w.join('\n'))
  })
} finally {
  for (const s of servers) s.close()
  rmSync(base, { recursive: true, force: true })
}
console.log(`${passed} passed`)
