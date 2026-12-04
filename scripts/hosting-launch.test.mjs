// THE LAUNCH OF A DEDICATED SERVER, END TO END, DRY (node step 738). `npm run test:hosting-launch` — not in prebuild (it waits on detached
// scripts for seconds; prebuild time is time the node's sites stand behind the closed lid). Real ssh2 servers in this process play the
// servers; the runner (`scripts/dedicated-server/launch.mjs --dry`) runs every act: the server scripts print their commands instead of
// running them, and each «server's» folder is a temporary folder of this machine.
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { domainMissing, wayOf } from '../lib/hosting/launch-domain.mjs'
import { readableKeyPair } from '../lib/hosting/ssh.mjs'
import { startTestSshServer } from './hosting-test-ssh.mjs'

if (process.platform === 'win32') { console.log('· skipped on Windows: the server side is a Linux shell'); process.exit(0) }
const here = fileURLToPath(new URL('.', import.meta.url))
const tmp = (p) => mkdtempSync(join(tmpdir(), p))
const node = tmp('launch-node-')
const PASSWORD = 'dry-run-password-738'
const FORK = 'https://github.com/test-owner/web4-node-starter-kit.git'
const runner = join(here, 'dedicated-server', 'launch.mjs')
let passed = 0
const t = async (name, fn) => { try { await fn(); passed += 1; console.log(`  ✓ ${name}`) } catch (e) { console.error(`  ✗ ${name}\n    ${e.stack?.split('\n').slice(0, 3).join('\n    ') ?? e.message}`); process.exitCode = 1 } }

/** One «server»: its own home (authorized_keys) and its own launch folder (what /root/.fractera is on a real server). */
async function server(hostKey = readableKeyPair().private, port = 0) {
  const home = tmp('launch-home-')
  const dir = tmp('launch-root-')
  const s = await startTestSshServer({ home, password: PASSWORD, hostKey, port })
  return { ...s, home, dir }
}
// Asynchronous on purpose: the «servers» live in THIS process — a blocking spawn would starve them.
// 744-3: stdin is one JSON object; by default it carries this «browser's» visit key of that server, kept from its last connect.
const run = (srv, verb, extra = [], input = { key: srv.key }) => new Promise((resolve) => {
  const env = { ...process.env, FRACTERA_LAUNCH_NODE_ROOT: node, FRACTERA_LAUNCH_ROOT_DIR: srv.dir, FRACTERA_LAUNCH_FORK: FORK }
  const child = spawn(process.execPath, [runner, verb, '--dry', '--host', '127.0.0.1', '--port', String(srv.port), ...extra], { env })
  let out = ''
  child.stdout.on('data', (d) => { out += d })
  child.stderr.on('data', (d) => { out += d })
  const timer = setTimeout(() => child.kill(), 120_000)
  child.on('close', (status) => {
    clearTimeout(timer)
    const line = out.split('\n').reverse().find((l) => l.startsWith('===LAUNCH=== '))
    const a = line ? JSON.parse(line.slice(13)) : null
    if (a?.visit?.key) srv.key = a.visit.key
    resolve({ status, out, a })
  })
  child.stdin.end(JSON.stringify(input))
})
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const domainOf = (srv) => JSON.parse(readFileSync(join(srv.dir, 'domain.json'), 'utf8'))
/** Step 3 done on a «server» as the page leaves it: a domain, where its records live, a way, the first check (744-5) — written as the
 *  runner's `detect` and `dns` would (they ask the internet; this test does not). */
const domainReady = (srv, over = {}) => writeFileSync(join(srv.dir, 'domain.json'), JSON.stringify({
  domain: 'example.org', detect: { name: 'example.org', zone: 'example.org', dnsHost: 'other', ns: ['ns1.registrar.example'] }, way: 'dns',
  check: { at: new Date().toISOString(), ip: '127.0.0.1', results: [{ host: 'example.org', state: 'missing' }] }, ...over,
}))

console.log('738-2 a map of pins: one per server')
const A = await server()
const B = await server()
await t('two servers in turn: each pinned, neither forgets the other; system ssh to the FIRST still works', async () => {
  const a = await run(A, 'connect', [], { password: PASSWORD })
  assert.equal(a.a?.ok, true, a.out)
  const b = await run(B, 'connect', [], { password: PASSWORD })
  assert.equal(b.a?.ok, true, b.out)
  const pins = JSON.parse(readFileSync(join(node, 'data', 'node', 'server', 'known-hosts.json'), 'utf8'))
  assert.ok(pins[`127.0.0.1:${A.port}`] && pins[`127.0.0.1:${B.port}`], JSON.stringify(pins))
  const known = readFileSync(join(node, 'data', 'node', 'server', 'known_hosts'), 'utf8').trim().split('\n')
  assert.equal(known.length, 2)
  // The system's own ssh, asynchronously (the «server» answers from this very process), against the multi-line known_hosts.
  const ssh = await new Promise((resolve) => {
    const keyFile = join(tmp('launch-visit-'), 'visit') // the «browser's» key, outside the node: the node keeps none
    writeFileSync(keyFile, A.key, { mode: 0o600 })
    const c = spawn('ssh', ['-i', keyFile, '-p', String(A.port), '-o', 'BatchMode=yes', '-o', 'IdentitiesOnly=yes', '-o', 'StrictHostKeyChecking=yes',
      '-o', `UserKnownHostsFile=${join(node, 'data', 'node', 'server', 'known_hosts')}`, 'root@127.0.0.1', 'echo FIRST_OK'])
    let o = ''
    c.stdout.on('data', (d) => { o += d })
    c.stderr.on('data', (d) => { o += d })
    const k = setTimeout(() => c.kill(), 30_000)
    c.on('close', () => { clearTimeout(k); resolve(o) })
  })
  assert.ok(ssh.includes('FIRST_OK'), ssh)
})
await t('negative: no key on a new server and no password → «need-password», nothing pinned for it', async () => {
  const C = await server()
  const r = await run(C, 'connect', [], {})
  assert.equal(r.a?.reason, 'need-password', r.out)
  C.server.close()
})
let reinstalled = null
await t('negative: a reinstalled server (a new key on the same address) is refused with both fingerprints; a wrong one is never trusted', async () => {
  await new Promise((r) => A.server.close(r))
  reinstalled = await startTestSshServer({ home: A.home, password: PASSWORD, port: A.port })
  const r = await run(A, 'connect')
  assert.equal(r.a?.reason, 'host-key-changed', r.out)
  assert.ok(/^SHA256:/.test(r.a.seen) && /^SHA256:/.test(r.a.pinned) && r.a.seen !== r.a.pinned)
  const wrong = await run(A, 'connect', ['--trust', r.a.pinned], { password: PASSWORD })
  assert.equal(wrong.a?.ok, false, wrong.out)
  A.seen = r.a.seen
})
await t('trusting the key the person saw (with the password) re-pins this server only; the other pin stays', async () => {
  const r = await run(A, 'connect', ['--trust', A.seen], { password: PASSWORD })
  assert.equal(r.a?.ok, true, r.out)
  const pins = JSON.parse(readFileSync(join(node, 'data', 'node', 'server', 'known-hosts.json'), 'utf8'))
  assert.equal(pins[`127.0.0.1:${A.port}`].fingerprint, A.seen)
  assert.ok(pins[`127.0.0.1:${B.port}`])
  assert.equal((await run(A, 'state')).a?.ok, true)
})

console.log('744-3 access for one day: the visit key goes back to the door only; without it — the password again')
await t('connect with the password: the answer carries the visit key (for the cookie the door sets) and a deadline ≈ now + 24 h; `--minutes 1` ≈ + 1 min', async () => {
  const D = await server()
  const day = await run(D, 'connect', [], { password: PASSWORD })
  assert.equal(day.a?.ok, true, day.out)
  assert.match(day.a.visit.key, /OPENSSH PRIVATE KEY/)
  const left = Date.parse(day.a.visit.deadline) - Date.now()
  assert.ok(left > 23.9 * 3600e3 && left <= 24 * 3600e3, String(left))
  const minute = await run(D, 'connect', ['--minutes', '1'], { password: PASSWORD, key: D.key })
  const short = Date.parse(minute.a.visit.deadline) - Date.now()
  assert.ok(short > 0 && short <= 60e3, String(short))
  assert.equal(readFileSync(join(D.home, '.ssh', 'authorized_keys'), 'utf8').split('\n').filter((l) => l.includes('fractera-visit')).length, 1, 'the second visit replaced the first')
  // 769: the password's answer carries the visit and no check (the long check could outrun the door and lose the key); the check is the
  // next call, by the visit key alone
  assert.equal(minute.a.state, null, 'the password answer does not wait for the server check')
  const checked = await run(D, 'probe', [], { key: minute.a.visit.key })
  assert.equal(checked.a?.ok, true, checked.out)
  assert.ok(checked.a.state && typeof checked.a.state === 'object', 'the check by the visit key returns the state')
  D.server.close()
})
await t('negative: an act without the visit key → need-password; with it → the state; close → the next act needs the password again', async () => {
  assert.equal((await run(B, 'state', [], {})).a?.reason, 'need-password')
  assert.equal((await run(B, 'state')).a?.ok, true)
  const keep = B.key
  assert.equal((await run(B, 'close')).a?.closed, true)
  assert.equal((await run(B, 'state', [], { key: keep })).a?.reason, 'need-password')
  assert.equal((await run(B, 'connect', [], { password: PASSWORD })).a?.ok, true)
})

console.log('744-5/759 the domain first: one question (the registrar), then the installation')
await t('install before step 3 is refused with every missing fact named; «registrar yes» → `dns` recorded; «no» → `none`, still refused; the removed `cloudflare` way is refused by the runner; negative: step 3 done → the next case installs', async () => {
  const r = await run(A, 'install', ['--mode', 'install'])
  assert.deepEqual([r.a?.reason, r.a?.missing], ['domain-not-ready', ['domain', 'where', 'who', 'records']], r.out)
  assert.equal((await run(A, 'domain', ['--name', 'example.org'])).a?.ok, true)
  assert.equal((await run(A, 'way', ['--way', wayOf({ registrar: 'yes' })])).a?.ok, true)
  assert.equal(domainOf(A).way, 'dns')
  assert.equal((await run(A, 'way', ['--way', 'cloudflare'])).a?.reason, 'bad-way', '759: the Cloudflare way is gone')
  assert.equal(domainOf(A).way, 'dns', 'a refused way changes nothing')
  assert.equal((await run(A, 'way', ['--way', wayOf({ registrar: 'no' })])).a?.ok, true)
  assert.equal(domainOf(A).way, 'none')
  const still = await run(A, 'install', ['--mode', 'install'])
  assert.deepEqual([still.a?.reason, still.a?.missing], ['domain-not-ready', ['where', 'who', 'records']], still.out)
  domainReady(A)
  assert.deepEqual(domainMissing((await run(A, 'state')).a?.state.domain), [])
})

console.log('738-3/4 the launch: on the server, read back by its address')
await t('808 step 4: the server\'s own repository — «own» without a fork refuses the install; GitHub\'s no keeps nothing; its yes is cloned; «same» again', async () => {
  assert.equal((await run(A, 'state')).a?.state.repo.url, FORK) // no record — this node's fork, the default
  assert.equal((await run(A, 'repo', [], { key: A.key, body: { op: 'own' } })).a?.ok, true)
  const refused = await run(A, 'install', ['--mode', 'install'])
  assert.equal(refused.a?.reason, 'repo-not-chosen', refused.out)
  process.env.LAUNCH_DRY_REPO = 'fork-of-fork'
  const no = await run(A, 'repo', [], { key: A.key, body: { op: 'url', url: 'https://github.com/someone/fork-of-fork' } })
  delete process.env.LAUNCH_DRY_REPO
  assert.equal(no.a?.reason, 'repo-fork-of-fork', no.out)
  assert.equal(JSON.parse(readFileSync(join(A.dir, 'repo.json'), 'utf8')).url, undefined)
  const yes = await run(A, 'repo', [], { key: A.key, body: { op: 'url', url: 'https://github.com/person/web4-node-starter-kit' } })
  assert.deepEqual([yes.a?.ok, yes.a?.state.repo.mode, yes.a?.state.repo.url], [true, 'own', 'https://github.com/person/web4-node-starter-kit.git'], yes.out)
  assert.notEqual(yes.a?.state.relation?.kind, 'unrelated') // measured by the server's own fork
  assert.equal((await run(A, 'repo', [], { key: A.key, body: { op: 'same' } })).a?.state.repo.url, FORK)
})
await t('install: launch.sh runs on the server (dry) — prepare · source · install · mark · start · version, all done; launch.json says done', async () => {
  const r = await run(A, 'install', ['--mode', 'install'])
  assert.equal(r.a?.ok, true, r.out)
  let s = null
  for (let i = 0; i < 40; i++) { s = (await run(A, 'state')).a?.state; if (s?.launch?.state === 'done') break; await wait(250) }
  assert.equal(s?.launch?.state, 'done', JSON.stringify(s?.launch))
  assert.deepEqual(s.progress.filter((x) => x.id !== 'launch').map((x) => `${x.id}:${x.state}`), ['prepare:done', 'source:done', 'install:done', 'mark:done', 'start:done', 'version:done'])
  assert.equal(JSON.parse(readFileSync(join(A.dir, 'launch.json'), 'utf8')).fork, FORK)
})
await t('808 negative: the repository is never changed under an installed node', async () => {
  const r = await run(A, 'repo', [], { key: A.key, body: { op: 'own' } })
  assert.equal(r.a?.reason, 'repo-installed', r.out)
})
await t('parallel servers: B launches while A shows its own finished launch — each answers from its own folder', async () => {
  domainReady(B)
  const r = await run(B, 'install', ['--mode', 'install'])
  assert.equal(r.a?.ok, true, r.out)
  const a = (await run(A, 'state')).a?.state
  const b = (await run(B, 'state')).a?.state
  assert.equal(a.launch.state, 'done')
  assert.ok(b.launch && ['running', 'done'].includes(b.launch.state))
  assert.notEqual(a.launch.startedAt, b.launch.startedAt)
})
await t('negative: a launch running on the server refuses a second one', async () => {
  writeFileSync(join(B.dir, 'launch.json'), JSON.stringify({ state: 'running', mode: 'install', pid: process.pid, startedAt: new Date().toISOString() }))
  const r = await run(B, 'install', ['--mode', 'install'])
  assert.equal(r.a?.reason, 'running', r.out)
})
await t('the domain chosen on the page is kept on the server: a typed address is cleaned, who writes the records is kept', async () => {
  assert.equal((await run(A, 'domain', ['--name', 'https://Example.ORG/path'])).a?.ok, true)
  assert.equal((await run(A, 'way', ['--way', 'dns'])).a?.ok, true)
  const d = JSON.parse(readFileSync(join(A.dir, 'domain.json'), 'utf8'))
  assert.equal(d.domain, 'example.org')
  assert.equal(d.way, 'dns')
  const s = (await run(A, 'state')).a?.state
  assert.deepEqual(s.records[0].records.map((x) => x.name), ['@', 'www', 'architect', 'auth'])
  assert.equal(s.records[0].wildcard.name, '*')
})
await t('744-4 a server whose node is a 737 move of a computer: «unrelated, moved», the reasons named; negative: install is refused', async () => {
  // 769: the password's connect no longer checks the server — the check is its own call, as the page makes it
  assert.equal((await run(B, 'probe')).a?.ok, true)
  const kept = readFileSync(join(B.dir, 'probe.json'), 'utf8')
  const p = JSON.parse(kept)
  writeFileSync(join(B.dir, 'probe.json'), JSON.stringify({ ...p, fractera: { head: 'a'.repeat(40), ahead: 351, behind: 0, phase: 'live', origin: FORK, movedFrom: { from: 'MacBook-Pro-de-Roman.local', at: '2026-11-13T22:45:16Z' }, launching: false } }))
  writeFileSync(join(B.dir, 'launch.json'), JSON.stringify({ state: 'done', mode: 'install' }))
  const s = (await run(B, 'state')).a?.state
  assert.deepEqual([s.relation.kind, s.relation.reasons.map((r) => r.id), s.relation.nodes], ['unrelated', ['moved'], [basename(node)]])
  assert.equal((await run(B, 'install', ['--mode', 'update'])).a?.reason, 'unrelated')
  writeFileSync(join(B.dir, 'probe.json'), kept)
  assert.equal((await run(B, 'state')).a?.state.relation.kind, 'clean', 'the same server without the move: clean')
})
await t('744-5 a server whose node holds a domain and no record of the page: the record is written from its mark once (from: server, since); step 3 done without a detection or a check; negative: no mark → no record', async () => {
  const C = await server()
  assert.equal((await run(C, 'connect', [], { password: PASSWORD })).a?.ok, true)
  assert.equal((await run(C, 'state')).a?.state.domain, null, 'no mark, no record')
  // C's own «node» folder with its mark — never the shared one of A and B
  const own = tmp('launch-held-node-')
  mkdirSync(join(own, 'data', 'node'), { recursive: true })
  writeFileSync(join(own, 'data', 'node', 'server.json'), JSON.stringify({ phase: 'live', domain: 'held.example.org', domainWay: 'migrate', domainActive: true, ip: '127.0.0.1', at: '2026-11-13T22:45:16Z' }))
  process.env.STATE_NODE_DIR = own
  try {
    const d = (await run(C, 'state')).a?.state.domain
    assert.deepEqual([d?.domain, d?.way, d?.from, d?.since], ['held.example.org', 'migrate', 'server', '2026-11-13T22:45:16Z'], JSON.stringify(d))
    assert.equal(domainOf(C).from, 'server', 'kept on the server')
    assert.deepEqual(domainMissing(d), [], JSON.stringify(d))
    assert.deepEqual(domainMissing({ ...d, from: undefined }), ['where', 'records'], 'the same record typed on the page needs its detection and first check')
  } finally {
    delete process.env.STATE_NODE_DIR
    rmSync(own, { recursive: true, force: true })
    C.server.close()
  }
})
await t('negative: a wrong way, a bad domain, and the server node\'s door before its node lives', async () => {
  assert.equal((await run(A, 'way', ['--way', 'telepathy'])).a?.reason, 'bad-way')
  assert.equal((await run(A, 'domain', ['--name', 'not a domain'])).a?.reason, 'bad-domain')
  assert.equal((await run(A, 'door', [], { key: A.key, body: { action: 'certs' } })).a?.reason, 'not-live')
})
await t('negative: nothing per server is written on the computer — no key (744-3), only the pins and (later) the certificate ledger', async () => {
  assert.deepEqual(readdirSync(join(node, 'data', 'node', 'server')).sort(), ['known-hosts.json', 'known_hosts'])
})

console.log('758 step 5: the server\'s own bot while the server installs')
await t('a token before the node lives waits on the server (0600) and never comes back (negative: the token is not in the runner\'s output, only its tail); «later» is kept; a bad token is refused; when the node answers, the token goes to its channel door once and the file goes; the invite link comes from the server; a token Telegram refuses is dropped and named by its tail', async () => {
  const E = await server()
  assert.equal((await run(E, 'connect', [], { password: PASSWORD })).a?.ok, true)
  const TOKEN = '7654321098:AAH-dry-run-token-for-step-758-abcdefgh'
  const bad = await run(E, 'telegram', [], { key: E.key, body: { action: 'token', token: 'not-a-token' } })
  assert.equal(bad.a?.reason, 'bad-token', bad.out)
  const later = await run(E, 'telegram', [], { key: E.key, body: { action: 'skip' } })
  assert.deepEqual([later.a?.ok, later.a?.state?.telegram?.skipped, later.a?.state?.telegram?.pending], [true, true, false], later.out)
  const LINES = { active: 'Сервер bot.invalid (https://bot.invalid) · on', inactive: 'Сервер bot.invalid (https://bot.invalid) · off', noSubscription: 'Сервер bot.invalid (https://bot.invalid) · sign in', lang: 'ru' }
  // 784 (Telegram 714): Telegram refuses the token → nothing is kept; BotFather's whole message (its line breaks dropped by a one-line
  // field, the next word glued on) → the token found and kept, with the bot's address Telegram gave back
  process.env.LAUNCH_DRY_TELEGRAM = 'refused'
  const refused = await run(E, 'telegram', [], { key: E.key, body: { action: 'token', token: TOKEN } })
  delete process.env.LAUNCH_DRY_TELEGRAM
  assert.equal(refused.a?.reason, 'token-refused', refused.out)
  assert.equal(existsSync(join(E.dir, 'telegram.json')) && JSON.parse(readFileSync(join(E.dir, 'telegram.json'), 'utf8')).token === TOKEN, false, 'a refused token is never kept')
  const SECRET = 'AAFq0-dry_run_secret_of_35_chars_xyz'.slice(0, 35)
  const MESSAGE = `Done! Congratulations on your new bot. You will find it at t.me/dry_test_bot. Use this token to access the HTTP API: 8123456789:${SECRET}Keep your token secure and store it safely`
  const whole = await run(E, 'telegram', [], { key: E.key, body: { action: 'token', token: MESSAGE } })
  assert.deepEqual([whole.a?.ok, whole.a?.tail, whole.a?.state?.telegram?.username], [true, SECRET.slice(-4), 'dry_test_bot'], whole.out)
  assert.equal(JSON.parse(readFileSync(join(E.dir, 'telegram.json'), 'utf8')).token, `8123456789:${SECRET}`)
  const put = await run(E, 'telegram', [], { key: E.key, body: { action: 'token', token: TOKEN, lines: LINES } })
  assert.deepEqual([put.a?.ok, put.a?.tail, put.a?.state?.telegram?.pending, put.a?.state?.telegram?.skipped, put.a?.state?.telegram?.live], [true, 'efgh', true, false, false], put.out)
  assert.equal(put.out.includes(TOKEN), false, 'the token never comes back to the computer')
  assert.equal(put.out.includes('efgh'), true, 'control: the same output does carry the tail')
  const file = join(E.dir, 'telegram.json')
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).token, TOKEN)
  // CI three-os, windows-latest (✗ 2026-12-04, run 47306114361): Windows keeps no POSIX mode bits — checked on POSIX only.
  if (process.platform !== 'win32') assert.equal(statSync(file).mode & 0o777, 0o600)
  assert.equal((await run(E, 'telegram', [], { key: E.key, body: { action: 'skip' } })).a?.state?.telegram?.pending, true, '«later» never drops a waiting token')
  assert.equal((await run(E, 'telegram', [], { key: E.key, body: { action: 'link' } })).a?.reason, 'no-bot')
  // E's own node comes alive: its domain door and its main agent's channel door on loopback
  const got = []
  let bot = { configured: false }
  let answer = null // what the channel door answers to a token; null — it accepts it
  let auth = { ok: true, loggedIn: false } // 761-1: the server's `claude auth status` behind its door
  const core = { zone: 'bot.invalid', rows: [], steps: { domain: true, dns: false, certs: false, check: false, active: false }, certsRun: null, helper: true }
  const door = createServer((req, res) => {
    let body = ''
    req.on('data', (d) => { body += d })
    req.on('end', () => {
      res.setHeader('content-type', 'application/json')
      // as a live server node: the old address of the panel redirects (the panel's addresses drop «architect»), the page's own answers
      if (req.url.endsWith('/architect/build/agent-api/channel')) { res.statusCode = 307; res.setHeader('location', req.url.replace('/architect/', '/')); return res.end() }
      if (req.url.endsWith('/build/agent-api/claude-auth')) return res.end(JSON.stringify(auth))
      if (!req.url.endsWith('/build/agent-api/channel')) return res.end(JSON.stringify(core))
      if (req.method === 'GET') return res.end(JSON.stringify({ ok: true, service: 'build', ...bot, allowed: bot.configured ? 1 : 0 }))
      const b = JSON.parse(body || '{}')
      got.push(b)
      if (b.action === 'activation-link') return res.end(JSON.stringify({ ok: true, url: 'https://t.me/dry_server_bot?start=abc' }))
      if (b.action === 'messages') return res.end(JSON.stringify({ ok: true }))
      if (answer) return res.end(answer)
      bot = { configured: true, tail: b.token.slice(-4), botUsername: 'dry_server_bot', botName: 'Dry' }
      res.end(JSON.stringify({ ok: true, tail: b.token.slice(-4), username: 'dry_server_bot' }))
    })
  })
  await new Promise((r) => door.listen(0, '127.0.0.1', r))
  const own = tmp('launch-bot-node-')
  mkdirSync(join(own, 'data', 'node'), { recursive: true })
  mkdirSync(join(own, 'logs'), { recursive: true })
  writeFileSync(join(own, 'data', 'node', 'server.json'), JSON.stringify({ phase: 'live', ip: '127.0.0.1', at: '2026-11-16T01:00:00Z' }))
  writeFileSync(join(own, 'logs', 'runtime.json'), JSON.stringify({ port: door.address().port }))
  // 761-1: the server node's own wake of its main agent, as a stand-in that writes down what it was asked
  mkdirSync(join(own, 'lib', 'agent-kit'), { recursive: true })
  mkdirSync(join(own, 'lib', 'deploy'), { recursive: true })
  writeFileSync(join(own, 'lib', 'agent-kit', 'node-line.cjs'), "module.exports = { head: (k, e) => '⟦node · ' + k + ' · ' + e + '⟧ ' }\n")
  writeFileSync(join(own, 'lib', 'deploy', 'agent-return.cjs'), "module.exports = { wakeMainByNode: async (r, t) => { require('fs').appendFileSync(r + '/woke.txt', t + '\\n'); return null } }\n")
  const woke = () => (existsSync(join(own, 'woke.txt')) ? readFileSync(join(own, 'woke.txt'), 'utf8').trim().split('\n').filter(Boolean) : [])
  process.env.STATE_NODE_DIR = own
  try {
    const s = await run(E, 'state')
    assert.deepEqual([s.a?.state?.telegram?.configured, s.a?.state?.telegram?.username, s.a?.state?.telegram?.pending], [true, 'dry_server_bot', false], s.out)
    assert.deepEqual(got.filter((b) => b.action === 'token').map((b) => b.token), [TOKEN], 'the waiting token reached the node\'s channel door once')
    assert.equal(existsSync(file), false, 'the waiting file is gone once the node holds the token')
    assert.equal(s.out.includes(TOKEN), false)
    assert.equal((await run(E, 'state')).a?.state?.telegram?.configured, true)
    assert.equal(got.filter((b) => b.action === 'token').length, 1, 'never handed twice')
    const l = await run(E, 'telegram', [], { key: E.key, body: { action: 'link' } })
    assert.deepEqual([l.a?.ok, l.a?.link], [true, 'https://t.me/dry_server_bot?start=abc'], l.out)
    // T2 (761-2/761-14): the lines the token waited with reached the node's channel together with it, in the page's language
    assert.deepEqual(got.filter((b) => b.action === 'messages').map((b) => b.messages.lang), ['ru'])
    assert.ok(got.find((b) => b.action === 'messages').messages.noSubscription.includes('bot.invalid (https://bot.invalid)'))
    // T3 (761-1): not signed in → no greeting; negative control of the next case
    assert.deepEqual([s.a?.state?.telegram?.signedIn, s.a?.state?.telegram?.greeted, woke().length], [false, false, 0], s.out)
    auth = { ok: true, loggedIn: true }
    const g = await run(E, 'state')
    assert.deepEqual([g.a?.state?.telegram?.signedIn, g.a?.state?.telegram?.greeted], [true, true], g.out)
    assert.equal(woke().length, 1, 'the greeting woke the server\'s main agent once')
    assert.ok(woke()[0].startsWith('⟦node · moved · build⟧ ') && woke()[0].includes('bot.invalid (https://bot.invalid)'), woke()[0])
    assert.equal((await run(E, 'state')).a?.state?.telegram?.greeted, true)
    assert.equal(woke().length, 1, 'never a second greeting')
    // op messages: the lines again for a bot set before 761
    assert.equal((await run(E, 'telegram', [], { key: E.key, body: { action: 'messages', lines: { ...LINES, lang: 'en' } } })).a?.ok, true)
    assert.equal(got.filter((b) => b.action === 'messages').at(-1).messages.lang, 'en')
    assert.equal((await run(E, 'telegram', [], { key: E.key, body: { action: 'messages', lines: { active: '' } } })).a?.reason, 'bad-lines')
    // a token that waited and Telegram refuses: dropped, named by its tail, the step asks again
    bot = { configured: false }
    answer = JSON.stringify({ ok: false, error: 'token-rejected' })
    writeFileSync(file, JSON.stringify({ token: '1111111111:AAH-refused-token-for-step-758-zzzzwxyz' }), { mode: 0o600 })
    const r = await run(E, 'state')
    assert.deepEqual([r.a?.state?.telegram?.rejected, r.a?.state?.telegram?.pending, r.a?.state?.telegram?.configured], ['wxyz', false, false], r.out)
    assert.equal(JSON.parse(readFileSync(file, 'utf8')).token, undefined, 'a refused token is not kept to be tried on every read')
  } finally {
    delete process.env.STATE_NODE_DIR
    door.close()
    rmSync(own, { recursive: true, force: true })
    E.server.close()
  }
})

console.log('744-6 never «available» before every certificate and the final check')
await t('the domain is switched on only over ready names (negative: a name without its certificate → not-ready, named); with the names ready but sign-in elsewhere → no «launched» mark on this computer; the server door\'s refusal keeps its reason, its silence fails', async () => {
  const D = await server()
  assert.equal((await run(D, 'connect', [], { password: PASSWORD })).a?.ok, true)
  // D's own node: its mark (live, the domain on) and its door on loopback, answering as a live node's /api/node/server/domain does
  let core = { zone: 'ready.invalid', rows: [{ host: 'ready.invalid', zone: 'ready.invalid', optional: false, dns: 'ok', cert: 'missing', https: null }], steps: { domain: true, dns: true, certs: false, check: false, active: true }, certsRun: null, helper: true }
  let refuse = null // 744-9: what the server node's door answers to an act (POST); null — it answers like a GET
  const door = createServer((req, res) => { res.setHeader('content-type', 'application/json'); res.end(req.method === 'POST' && refuse !== null ? refuse : JSON.stringify(core)) })
  await new Promise((r) => door.listen(0, '127.0.0.1', r))
  const own = tmp('launch-ready-node-')
  mkdirSync(join(own, 'data', 'node'), { recursive: true })
  mkdirSync(join(own, 'logs'), { recursive: true })
  writeFileSync(join(own, 'data', 'node', 'server.json'), JSON.stringify({ phase: 'live', domain: 'ready.invalid', domainWay: 'dns', domainActive: true, ip: '127.0.0.1', at: '2026-11-14T12:00:00Z' }))
  writeFileSync(join(own, 'logs', 'runtime.json'), JSON.stringify({ port: door.address().port }))
  const launched = join(node, 'data', 'node', 'server', 'launched.json')
  process.env.STATE_NODE_DIR = own
  try {
    const r = await run(D, 'door', [], { key: D.key, body: { action: 'activate' } })
    assert.deepEqual([r.a?.reason, r.a?.missing], ['not-ready', [{ host: 'ready.invalid', what: 'cert' }, { host: 'ready.invalid', what: 'https' }]], r.out)
    core = { ...core, rows: [{ ...core.rows[0], cert: 'ok', https: true }], steps: { ...core.steps, certs: true, check: true } }
    const s = await run(D, 'signin') // asked from the internet: auth.ready.invalid never answers (RFC 2606)
    assert.deepEqual([s.a?.ok, s.a?.ready?.ok, s.a?.ready?.missing], [true, false, [{ host: 'auth.ready.invalid', what: 'signin' }]], s.out)
    assert.equal(existsSync(launched), false, 'no «launched» mark without the final check')
    // 744-9: the server node's own refusal reaches the page with its reason; a door that answers nothing is a failure, never ok
    refuse = JSON.stringify({ ok: false, reason: 'check-first' })
    const refused = await run(D, 'door', [], { key: D.key, body: { action: 'activate' } })
    assert.deepEqual([refused.a?.ok, refused.a?.reason], [false, 'check-first'], refused.out)
    refuse = 'not json'
    const silent = await run(D, 'door', [], { key: D.key, body: { action: 'activate' } })
    assert.deepEqual([silent.a?.ok, silent.a?.reason], [false, 'door-silent'], silent.out)
    assert.equal(existsSync(launched), false, 'a refused or silent switch-on leaves no «launched» mark')
  } finally {
    delete process.env.STATE_NODE_DIR
    door.close()
    rmSync(own, { recursive: true, force: true })
    D.server.close()
  }
})

console.log('738-5/6/8 the weekly budget, where sign-in leads, a silent core')
const launch = await import('./dedicated-server/launch.mjs')
await t('Let\'s Encrypt week: the ledger plus young certificates it never saw; older than 7 days is not counted', async () => {
  const now = Date.parse('2026-11-14T12:00:00Z')
  const day = 24 * 3600_000
  const ledger = { 'example.org': [...Array.from({ length: 46 }, (_, i) => ({ host: `e${i}.example.org`, at: new Date(now - 2 * day).toISOString(), ip: '203.0.113.7' })), { host: 'old.example.org', at: new Date(now - 8 * day).toISOString(), ip: '203.0.113.7' }, ...Array.from({ length: 4 }, () => ({ host: 'auth.example.org', at: new Date(now - day).toISOString(), ip: '203.0.113.7' }))] }
  const rows = [{ host: 'fresh.example.org', certSource: 'letsencrypt', daysLeft: 89 }, { host: 'aged.example.org', certSource: 'letsencrypt', daysLeft: 40 }, { host: 'own.example.org', certSource: 'own', daysLeft: 300 }]
  const c = launch.weekCount(ledger, 'example.org', rows, '203.0.113.7', now)
  assert.equal(c.week, 51)
  assert.equal(c.perName['auth.example.org'], 4)
  assert.equal(launch.LE_LIMITS.domain, 50)
})
await t('sign-in leads to https://auth.<zone>; negative: a loopback address or a silent auth element is a failure', async () => {
  const net = (location, providers = 200) => async (url) => {
    if (url.endsWith('/api/auth/providers')) return { status: providers, headers: new Headers() }
    // as measured on aifa.dev 2026-11-14: the architect pages end on the lock window (200, no redirect); /login leads to sign-in
    if (url === 'https://architect.example.org/architect') return { status: 307, headers: new Headers({ location: '/en/architect' }) }
    if (url === 'https://architect.example.org/en/architect') return { status: 307, headers: new Headers({ location: '/en' }) }
    if (url === 'https://architect.example.org/en') return { status: 200, headers: new Headers() }
    if (url === 'https://architect.example.org/login') return { status: 307, headers: new Headers({ location }) }
    return { status: 404, headers: new Headers() }
  }
  assert.equal((await launch.signinCheck('example.org', net('https://auth.example.org/login?requireRole=architect'))).ok, true)
  assert.equal((await launch.signinCheck('example.org', net('http://127.0.0.1:24681/login?requireRole=architect'))).ok, false)
  assert.equal((await launch.signinCheck('example.org', net('https://auth.example.org/login', 502))).ok, false)
})
await t('a silent core is «a build» only while its reader answered or for three minutes; then «the core does not answer»', async () => {
  const { silenceVerdict, SILENT_AFTER_MS } = await import('../lib/deploy/core-silence.mjs')
  const now = Date.now()
  assert.equal(silenceVerdict({ since: now - SILENT_AFTER_MS - 1000, now, readerSeen: false }), 'silent')
  assert.equal(silenceVerdict({ since: now - 60_000, now, readerSeen: false }), 'build')
  assert.equal(silenceVerdict({ since: now - 10 * 3600_000, now, readerSeen: true }), 'build')
})

console.log('739-4/5 sign-in never leads a public visitor to loopback; the architect code passes through, kept nowhere')
await t('a public name with the registry\'s loopback sign-in → closed; negative: loopback requests and a real auth name stay as they are', async () => {
  const { loopbackForPublic, signInClosedPage } = await import('../lib/auth/sign-in-closed.mjs')
  assert.equal(loopbackForPublic('architect.aifa.dev', 'http://127.0.0.1:24681'), true)
  assert.equal(loopbackForPublic('aifa.dev:443', 'http://localhost:24681'), true)
  assert.equal(loopbackForPublic('localhost:24680', 'http://127.0.0.1:24681'), false)
  assert.equal(loopbackForPublic('127.0.0.1:24680', 'http://127.0.0.1:24681'), false)
  assert.equal(loopbackForPublic('architect.aifa.dev', 'https://auth.aifa.dev'), false)
  assert.ok(signInClosedPage('ru').includes('Вход ещё не включён') && signInClosedPage('en').includes('not switched on'))
  const base = readFileSync(join(here, '..', 'lib', 'auth-base-server.ts'), 'utf8')
  assert.ok(/if \(assigned && loopbackForPublic\(host, assigned\)\) return ""/.test(base))
})
await t('the claim goes server door → sign-in element with the architect key; the computer keeps no code', async () => {
  const door = readFileSync(join(here, '..', 'app', 'api', 'node', 'server', 'domain', 'route.ts'), 'utf8')
  assert.ok(door.includes('action === "claim"') && door.includes('"x-architect-token": token') && door.includes('/api/claim'))
  const runner = readFileSync(join(here, 'dedicated-server', 'launch.mjs'), 'utf8')
  assert.ok(!/writeFileSync\([^)]*code/.test(runner) && runner.includes("'claim'"))
  const reg = JSON.parse(readFileSync(join(here, '..', 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8'))
  // 796: the e-mail claim needs the sign-in from v2.4.43 on (the code of 739 came with v2.4.36)
  const [ma, mi, pa] = reg.services.find((x) => x.id === 'auth').version.slice(1).split('.').map(Number)
  assert.ok(ma > 2 || (ma === 2 && (mi > 4 || (mi === 4 && pa >= 43))), 'auth pinned below v2.4.43')
})
await t('796: the e-mail goes page → launch door → runner stdin → server door → sign-in; the trace never holds it; an old sign-in is refused', async () => {
  const launch = readFileSync(join(here, '..', 'app', 'api', 'node', 'launch', 'route.ts'), 'utf8')
  assert.ok(launch.includes('action === "claim"') && launch.includes('"bad-email"') && launch.includes('answer("door", at, { body: { action, ...(email ? { email } : {}) } })'))
  const runner = readFileSync(join(here, 'dedicated-server', 'launch.mjs'), 'utf8')
  assert.ok(/trace\(\{ verb: 'claim', key: 'given', result: claim\.status \? 'status' : claim\.email \? 'email' : 'code' \}\)/.test(runner))
  assert.ok(!/trace\([^)]*email:/.test(runner), 'the trace must never carry the e-mail')
  const door = readFileSync(join(here, '..', 'app', 'api', 'node', 'server', 'domain', 'route.ts'), 'utf8')
  assert.ok(door.includes('body: JSON.stringify({ email })') && door.includes('"auth-too-old"') && door.includes('reason: "claimed"'))
})
await t('796 ✗ 14:56: the architect status is a quiet read — answered by the runner before any SSH, settled; the page asks once per zone', async () => {
  const runner = readFileSync(join(here, 'dedicated-server', 'launch.mjs'), 'utf8')
  const door = runner.slice(runner.indexOf('async door()'))
  const quiet = door.indexOf("if (body.action === 'claim' && body.status === true) return done(")
  assert.ok(quiet > 0 && quiet < door.indexOf('await byKey()'), 'the status must be answered before the SSH connection')
  const page = readFileSync(join(here, '..', 'components', 'hosting', 'server-launch-end.client.tsx'), 'utf8')
  assert.ok(page.includes('asked.current === zone') && page.includes('asked.current = zone') && !/\[claim, onAct, onClaim\]/.test(page))
  const island = readFileSync(join(here, '..', 'components', 'hosting', 'server-launch.client.tsx'), 'utf8')
  assert.ok(island.includes('if (action === "claim" && extra.status === true) return post('), 'the status read must not make the page busy')
})

console.log('738-7 the move road is gone')
await t('serve:start sets a 737 move mark aside and never refuses; no code reads the move\'s state any more', async () => {
  const serve = readFileSync(join(here, 'serve.mjs'), 'utf8')
  assert.ok(serve.includes("renameSync(mark, path.join(kept, `moved-${Date.now()}.json`))") && !serve.includes('SERVE_MOVED'))
  const left = spawnSync('git', ['grep', '-l', '-e', 'move-state', '-e', 'local-node.mjs', '-e', 'transfer.mjs', '--', 'app', 'lib', 'components', 'scripts/*.mjs', 'scripts/dedicated-server', ':!scripts/hosting-launch.test.mjs'], { cwd: join(here, '..'), encoding: 'utf8' })
  assert.equal(left.stdout.trim(), '', left.stdout)
})

reinstalled?.server.close()
B.server.close()
console.log(`${passed} passed`)
setTimeout(() => process.exit(), 100)
