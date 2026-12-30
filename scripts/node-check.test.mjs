// THE NODE'S LOOK AT ITSELF IS TESTED ON REAL SOCKETS (node step 873-2, `lib/deploy/node-check.cjs`). A temporary node folder with a
// registry, stamps and `logs/runtime.json`; real HTTP servers stand for the core and the elements; a pm2 stand-in prints a list the test
// rewrites. Cases: what one look sees (a page asset missing, a dead port, an element off, one without a health door, apps of other folders
// left out); the verdict without a record and against one (an element already down before is no failure; a gone one is, unless allowed;
// the core's commit); settle — it waits out a cold start, gives up after its limit, and tells a crash loop from an app that was already
// restarting. Runs in CI on three systems with the other update tests.
// 1032 — the question itself (`probe`): a healthy server that closes its idle connections is healthy after a long synchronous call of this process (a
// question that keeps its connection calls it dead — the control), a silent server and a request that holds nothing both end in time, a redirect is
// followed, a circle ends.
import assert from 'node:assert/strict'
import { chmodSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { spawn, spawnSync } from 'node:child_process'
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
  await t('1032: only what the record knew is judged when asked so: an element born since and silent is not the update\'s', async () => {
    registry([{ id: 'born-since', kind: 'user', port: deadPort }])
    put(join(root, 'WEB4-ITEMS', 'user', 'born-since', '.install-stamp.json'), { health: '/api/health' })
    const now = await check.look(root)
    registry()
    assert.deepEqual(check.verdict(whole, now).failures, ['born-since: дверь /api/health не отвечает (нет ответа)'], 'an update answers for what it added')
    assert.equal(check.verdict(whole, now, { knownOnly: true }).ok, true, 'a return does not')
  })
  await t('1032: a healthy server closes its idle connections while this process is busy → «200» every time; a question that keeps its connection calls it dead (the control)', async () => {
    const asked = new Set()
    const port = await serve((req, res) => { asked.add(req.socket); res.writeHead(200, { connection: 'keep-alive', 'content-length': 2 }); res.end('ok'); setTimeout(() => req.socket.destroy(), 30) })
    // the asking is a process of its own (the server lives in this one), in the order of `settle`: a pause, a long blocking call (`pm2 jlist` on
    // a busy server), the question
    const run = (code) => new Promise((done) => {
      const c = spawn(process.execPath, ['-e', `
        const { probe } = require(${JSON.stringify(join(import.meta.dirname, '..', 'lib', 'deploy', 'node-check.cjs'))})
        let kept = null
        const keeps = () => new Promise((ok, no) => {
          if (!kept) kept = require('node:net').connect(${port}, '127.0.0.1').on('error', () => {})
          const s = kept; let said = ''
          const hear = (d) => { said += d; if (said.endsWith('ok')) end(ok) }, gone = () => { kept = null; end(no) }
          const end = (how) => { s.off('data', hear); s.off('close', gone); how(new Error('the connection was closed')) }
          s.on('data', hear); s.on('close', gone); s.write(['GET / HTTP/1.1', 'host: x', '', ''].join(String.fromCharCode(13, 10)))
        })
        const busy = () => { const end = Date.now() + 250; while (Date.now() < end); }
        const url = 'http://127.0.0.1:${port}/'
        ;(async () => { let bad = 0; for (let i = 0; i < 8; i++) { ${code}; await new Promise((r) => setTimeout(r, 1)); busy() } console.log('bad ' + bad) })()`], { stdio: ['ignore', 'pipe', 'inherit'] })
      let out = ''; c.stdout.on('data', (d) => { out += d }); c.on('close', () => done(Number(/bad (\d+)/.exec(out)?.[1] ?? -1)))
    })
    assert.equal(await run("if ((await probe(url, 3000)).status !== 200) bad++"), 0, 'a healthy server is healthy, every time')
    assert.equal(asked.size, 8, 'a new connection for every question: counted by the server')
    // ✗ 1038-12, 1038-14: the control was `fetch`, then `http.Agent`: both come through on GitHub's Linux with Node 22.24, so this file was red there from
    // 1.3.49 to 1.3.53, and the whole stand of the update, which starts after it, did not run. The control is a bare connection now, kept by this very
    // code: no version of Node stands between the question and the socket the server has closed.
    assert.ok(await run("try { await keeps() } catch { bad++ }") > 0, 'the control: a kept connection is found closed, and the healthy server is called dead')
  })
  await t('1032: a silent server, a page that never ends, a circle of redirects — every question ends in its own time', async () => {
    const silent = await serve(() => {})
    const t0 = Date.now()
    assert.deepEqual(await check.probe(`http://127.0.0.1:${silent}/`, 300), { status: 0, text: '', error: 'не ответил вовремя' })
    assert.ok(Date.now() - t0 < 2000)
    const endless = await serve((req, res) => { res.writeHead(200); res.write('<html>') })
    assert.equal((await check.probe(`http://127.0.0.1:${endless}/`, 300)).status, 200, 'it answers: its headers came')
    assert.equal((await check.probe(`http://127.0.0.1:${endless}/`, 300, { body: true })).status, 0, 'its page did not')
    const circle = await serve((req, res) => { if (req.url === '/end') { res.writeHead(200); return res.end('here') } res.writeHead(307, { location: req.url === '/a' ? '/end' : '/circle' }); res.end() })
    assert.deepEqual(await check.probe(`http://127.0.0.1:${circle}/a`, 3000, { follow: true, body: true }), { status: 200, text: 'here' })
    assert.equal((await check.probe(`http://127.0.0.1:${circle}/circle`, 3000, { follow: true })).status, 307)
    assert.equal((await check.probe(`http://127.0.0.1:${circle}/a`, 3000)).status, 307, 'not followed unless asked')
  })
  await t('1032: a request that holds nothing → the question still ends and the process with it; the old question leaves the process dead (13)', () => {
    const run = (ask) => spawnSync(process.execPath, ['--input-type=module', '-e', `
      import http from 'node:http'
      import { EventEmitter } from 'node:events'
      import { createRequire } from 'node:module'
      http.request = () => Object.assign(new EventEmitter(), { end () {}, destroy () {} })
      globalThis.fetch = () => new Promise(() => {})
      const { probe } = createRequire(${JSON.stringify(import.meta.url)})('../lib/deploy/node-check.cjs')
      console.log('ended ' + JSON.stringify(await ${ask}))`], { encoding: 'utf8', timeout: 20_000 })
    const now = run("probe('http://127.0.0.1:1/', 200)")
    assert.equal(now.status, 0, now.stderr); assert.match(now.stdout, /ended .*не ответил вовремя/)
    const old = run("fetch('http://127.0.0.1:1/', { signal: AbortSignal.timeout(200) })")
    assert.equal(old.status, 13, 'the control: exactly the end of the updater on fractera.ai'); assert.match(old.stderr, /unsettled top-level await/)
  })
  await t('1038-12: one that sleeps until a call is judged by who stands at its port, and is not woken by the question; off by a person — not asked', async () => {
    let calls = 0
    const gate = await serve((req, res) => { calls += 1; res.end() })
    const nap = { reason: { en: 'x' }, byDefault: true, asleep: true }
    registry([{ id: 'napper', kind: 'core', port: gate, off: nap }, { id: 'orphan', kind: 'core', port: deadPort, off: nap }])
    for (const id of ['napper', 'orphan', 'sleepy']) {
      put(join(root, 'WEB4-ITEMS', 'core', id, '.install-stamp.json'), { health: '/api/health' })
      put(join(root, 'WEB4-ITEMS', 'core', id, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), { id, name: id, power: { default: 'off', asleep: true, wakeOnCall: true, reason: { en: 'x' } } })
    }
    const now = await check.look(root), said = check.words(now)
    assert.deepEqual(['napper', 'orphan', 'sleepy'].map((id) => el(now, id).guarded), [true, false, undefined]); assert.equal(calls, 0)
    assert.ok(said.includes('  napper — спит, первый вызов его разбудит') && said.some((x) => /^ {2}orphan — ⚠ спит, но разбудить его некому/.test(x)) && said.includes('  sleepy — выключен, не проверяется'), said.join('\n'))
    registry()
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
