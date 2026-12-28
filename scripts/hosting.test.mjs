// TESTS OF THE DEDICATED-SERVER LIBRARY (node step 737). `npm run test:hosting`. Fixtures live in the system's temp folder, never inside
// the project (a copy of code inside the project is code to the core's build — ANTI-PATTERNS «All systems»).
// Every group of cases has its negative control: the thing that must NOT happen is asserted, not only the thing that must.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { dnsRecords, isHostName, nodeNames, primaryZone } from '../lib/hosting/hostnames.mjs'
import { finalCheck } from '../lib/hosting/final-check.mjs'
import { readableKeyPair } from '../lib/hosting/ssh.mjs'

let passed = 0
const t = (name, fn) => {
  try { fn(); passed += 1; console.log(`  ✓ ${name}`) } catch (e) { console.error(`  ✗ ${name}\n    ${e.message}`); process.exitCode = 1 }
}
const roots = []
function fixture({ services, runtime, domain, server, own = {}, addresses = {} }) {
  const root = mkdtempSync(join(tmpdir(), 'hosting-test-'))
  roots.push(root)
  const w = (rel, obj) => { mkdirSync(join(root, rel, '..'), { recursive: true }); writeFileSync(join(root, rel), JSON.stringify(obj)) }
  w('WEB4-ITEMS-REGISTRY/web4-items.json', { services })
  if (runtime) w('logs/runtime.json', runtime)
  if (domain) w('logs/domain.json', { zone: domain })
  if (server) w('data/node/server.json', server)
  for (const [id, rec] of Object.entries(own)) w(`data/services/${id}/domain.json`, rec)
  for (const [id, address] of Object.entries(addresses)) w(`data/services/${id}/address.json`, { address })
  return root
}
const hosts = (table) => table.rows.map((r) => `${r.host}>${r.service ?? 'nginx'}${r.port ? ':' + r.port : ''}${r.redirectTo ? '→' + r.redirectTo : ''}`)
const SERVICES = [
  { id: 'auth', port: 24681, kind: 'core' },
  { id: 'data', port: 24682, kind: 'core' },
  { id: 'config', port: 24685, kind: 'core' },
  { id: 'root', port: 24683, kind: 'user' },
  { id: 'bd5ln', port: 24684, kind: 'user' },
  { id: 'ghost', port: null, kind: 'user' },
]

console.log('737-1 the table of names')
t('no domain → no names (the IP stage)', () => {
  const root = fixture({ services: SERVICES })
  const table = nodeNames({ root })
  assert.equal(table.zone, null)
  assert.deepEqual(table.rows, [])
})
t('the tunnel layout: apex → root, architect → core, auth → auth, address or id → element', () => {
  const root = fixture({ services: SERVICES, runtime: { port: 24680 }, domain: 'example.org', addresses: { config: 'settings' } })
  assert.deepEqual(hosts(nodeNames({ root })), [
    'example.org>root:24683', 'www.example.org>nginx→example.org', 'architect.example.org>core:24680', 'auth.example.org>auth:24681',
    'data.example.org>data:24682', 'settings.example.org>config:24685', 'bd5ln.example.org>bd5ln:24684',
  ])
})
t('813: www is a required name — the node\'s domain and an element\'s own domain; the fresh launch table too; the final check needs it', () => {
  const root = fixture({ services: SERVICES, runtime: { port: 24680 }, domain: 'example.org', own: { bd5ln: { domain: 'pics.example.net', primary: 'domain' } } })
  const rows = nodeNames({ root }).rows
  for (const h of ['www.example.org', 'www.pics.example.net']) assert.equal(rows.find((r) => r.host === h)?.optional, false, h)
  assert.match(readFileSync(fileURLToPath(new URL('./dedicated-server/launch.mjs', import.meta.url)), 'utf8'), /row\(`www\.\$\{zone\}`, 'www', 'www'\)/, 'the fresh launch table: www without «optional»')
  const state = (wwwCert) => ({ domain: { signin: { ok: true } }, core: { zone: 'example.org', steps: { active: true }, rows: [
    { host: 'example.org', kind: 'apex', optional: false, cert: 'ok', https: true }, { host: 'www.example.org', kind: 'www', optional: false, cert: wwwCert, https: wwwCert === 'ok' ? true : null },
    { host: 'architect.example.org', kind: 'architect', optional: false, cert: 'ok', https: true }] } })
  assert.equal(finalCheck(state('ok')).ok, true)
  assert.equal(finalCheck(state('missing')).ok, false, 'negative: www without its certificate stops the final check')
})
t('negative: an element without a port and a deleted element\'s data folder never appear', () => {
  const root = fixture({ services: SERVICES, domain: 'example.org', own: { s3v6y: { domain: 'left.example.net', primary: 'domain' } } })
  const all = hosts(nodeNames({ root })).join(' ')
  assert.ok(!all.includes('ghost'), all)
  assert.ok(!all.includes('left.example.net'), all)
  assert.ok(!all.includes('s3v6y'), all)
})
t('no root → the apex goes to the core and there is no architect name', () => {
  const root = fixture({ services: SERVICES.filter((s) => s.id !== 'root'), domain: 'example.org' })
  const rows = hosts(nodeNames({ root }))
  assert.equal(rows[0], 'example.org>core:24680')
  assert.ok(!rows.some((h) => h.startsWith('architect.')), rows.join(' '))
})
t('an own domain as the main address: the domain → the element, www and the subdomain → the core (301)', () => {
  const root = fixture({ services: SERVICES, domain: 'example.org', own: { bd5ln: { domain: 'pics.example.net', primary: 'domain' } } })
  const rows = hosts(nodeNames({ root }))
  assert.ok(rows.includes('bd5ln.example.org>core:24680→pics.example.net'), rows.join(' '))
  assert.ok(rows.includes('pics.example.net>bd5ln:24684'), rows.join(' '))
  assert.ok(rows.includes('www.pics.example.net>core:24680→pics.example.net'), rows.join(' '))
})
t('the subdomain as the main address: the subdomain → the element, the domain and www → the core (301)', () => {
  const root = fixture({ services: SERVICES, domain: 'example.org', own: { bd5ln: { domain: 'pics.example.net', primary: 'subdomain' } } })
  const rows = hosts(nodeNames({ root }))
  assert.ok(rows.includes('bd5ln.example.org>bd5ln:24684'), rows.join(' '))
  assert.ok(rows.includes('pics.example.net>core:24680→bd5ln.example.org'), rows.join(' '))
})
t('negative: a broken own domain is ignored, not routed', () => {
  const root = fixture({ services: SERVICES, domain: 'example.org', own: { bd5ln: { domain: 'not a domain', primary: 'domain' } } })
  assert.ok(hosts(nodeNames({ root })).includes('bd5ln.example.org>bd5ln:24684'))
})
t('the server\'s chosen domain wins over the tunnel\'s zone; an asked domain wins over both', () => {
  const root = fixture({ services: SERVICES, domain: 'tunnel.org', server: { domain: 'server.org' } })
  assert.equal(primaryZone(root), 'server.org')
  assert.equal(primaryZone(root, 'asked.org'), 'asked.org')
  assert.equal(primaryZone(root, 'not valid'), 'server.org')
})
t('the core port comes from logs/runtime.json, 24680 without it', () => {
  assert.equal(nodeNames({ root: fixture({ services: SERVICES, runtime: { port: 24700 }, domain: 'a.org' }) }).corePort, 24700)
  assert.equal(nodeNames({ root: fixture({ services: SERVICES, domain: 'a.org' }) }).corePort, 24680)
})
t('DNS records: grouped by zone, A to the IP, the * shortcut only for the node\'s zone', () => {
  const root = fixture({ services: SERVICES, domain: 'example.org', own: { bd5ln: { domain: 'pics.example.net', primary: 'domain' } } })
  const groups = dnsRecords(nodeNames({ root }), '203.0.113.7')
  assert.deepEqual(groups.map((g) => g.zone), ['example.org', 'pics.example.net'])
  assert.ok(groups[0].records.every((r) => r.type === 'A' && r.value === '203.0.113.7'))
  assert.deepEqual(groups[0].records.map((r) => r.name), ['@', 'www', 'architect', 'auth', 'data', 'config', 'bd5ln'])
  assert.deepEqual(groups[0].wildcard, { type: 'A', name: '*', value: '203.0.113.7' })
  assert.equal(groups[1].wildcard, null)
})
t('host names by the rules of DNS and the node\'s policy (no IDN `xn--`, lib/web4-items/dns-label.mjs)', () => {
  for (const ok of ['a.org', 'x-1.example.co.uk', '1password.com']) assert.ok(isHostName(ok), ok)
  for (const bad of ['org', 'a..org', '-a.org', 'a.123', 'a b.org', 'a.org.', '', 'xn--80ak6aa92e.com']) assert.ok(!isHostName(bad), bad)
})

console.log('737-2 the edge law and the generated nginx')
// The `.ts` modules are read by Node's own type stripping (Node ≥ 22.18); its «typeless package» notice is not a failure.
process.removeAllListeners('warning')
const { isBareIpHostname, isTemporaryHostname } = await import('../components/shell/temporary-host.ts')
const { isOwnerAtMachine } = await import('../lib/auth/owner-at-machine.ts')
const { nginxSite, http2Directive, letsEncryptPaths, rejectHandshake } = await import('../lib/hosting/nginx.mjs')
const req = (headers) => ({ headers: { get: (n) => headers[n.toLowerCase()] ?? null } })

t('a bare public IP is a temporary (read-only) address; loopback and names are not', () => {
  for (const yes of ['203.0.113.7', '203.0.113.7:80', '[2001:db8::1]', '[2001:db8::1]:8080']) assert.ok(isBareIpHostname(yes) && isTemporaryHostname(yes), yes)
  for (const no of ['127.0.0.1', '127.1.2.3:24680', 'localhost', '[::1]', '[::1]:24680', 'example.org', '0.0.0.0']) assert.ok(!isBareIpHostname(no), no)
  assert.ok(!isTemporaryHostname('example.org') && !isTemporaryHostname('localhost:24680'))
})
t('the lost backslash: a quick tunnel name with a port is temporary', () => {
  assert.ok(isTemporaryHostname('word-word-word-word.trycloudflare.com:443'))
})
t('the owner at the keyboard: loopback with no marks — yes', () => {
  assert.equal(isOwnerAtMachine(req({ host: 'localhost:24680' })), true)
})
t('negative: Host localhost through the server\'s nginx (the edge mark) — NOT the owner', () => {
  assert.equal(isOwnerAtMachine(req({ host: 'localhost', 'x-fractera-edge': '1' })), false)
  assert.equal(isOwnerAtMachine(req({ host: 'localhost', 'x-fractera-edge': '1', 'x-forwarded-host': 'localhost' })), false)
})
t('negative: Cloudflare marks and a public name stay outside', () => {
  assert.equal(isOwnerAtMachine(req({ host: 'localhost', 'cf-ray': 'x' })), false)
  assert.equal(isOwnerAtMachine(req({ host: '203.0.113.7' })), false)
})

const NAMES = nodeNames({ root: fixture({ services: SERVICES, runtime: { port: 24680 }, domain: 'example.org' }) })
const NOW = '2026-11-13T00:00:00Z'
const count = (text, needle) => text.split(needle).length - 1
t('IP stage: one default server — a card and /api/health only (741-1, D31), the edge mark, loopback refused, ACME open, no stapling', () => {
  const site = nginxSite({ table: { zone: null, corePort: 24680, rows: [] }, generatedAt: NOW })
  assert.equal(count(site, 'server {'), 1)
  assert.ok(site.includes('listen 80 default_server;') && site.includes('listen [::]:80 default_server;'))
  assert.equal(count(site, 'proxy_pass '), 1, 'the core is reached by IP for its health only')
  assert.ok(site.includes('location = /api/health {') && site.includes('proxy_pass http://localhost:24680;'), 'the core by its name')
  assert.ok(site.includes('proxy_set_header x-fractera-edge 1;'))
  assert.ok(site.includes('return 444;') && site.includes('/.well-known/acme-challenge/'))
  assert.ok(site.includes("return 200 '<!doctype html>") && site.includes('being connected to its domain'), 'the card without a domain')
  assert.ok(!site.includes('ssl_stapling') && !site.includes('443'), 'no certificate — nothing on 443')
})

// 741-1 (the owner approved 2026-11-14): nginx forwards only the name it matched. The negative control — the generator of 82a074ed
// passed `$host` — is recorded in completed-steps/741-1.md.
const CERTS_ALL = { 'example.org': letsEncryptPaths('example.org'), 'architect.example.org': letsEncryptPaths('architect.example.org'), 'www.example.org': letsEncryptPaths('www.example.org') }
const servers = (site) => site.split('\nserver {').slice(1).map((b) => b.slice(0, b.indexOf('\n}')))
t('741-1: no proxied location passes the client\'s name; a named server passes its own, the IP its address', () => {
  for (const version of ['1.18.0', '1.22.1', '1.24.0', '1.26.3']) {
    for (const site of [nginxSite({ table: NAMES, certs: CERTS_ALL, nginxVersion: version, generatedAt: NOW }), nginxSite({ table: NAMES, nginxVersion: version, generatedAt: NOW })]) {
      assert.ok(!/proxy_set_header (Host|X-Forwarded-Host) \$host;/.test(site), `$host forwarded (nginx ${version})`)
      for (const b of servers(site)) {
        const name = b.match(/server_name (\S+);/)?.[1]
        const hosts = [...b.matchAll(/proxy_set_header Host (\S+);/g)].map((m) => m[1])
        const forwarded = [...b.matchAll(/proxy_set_header X-Forwarded-Host (\S+);/g)].map((m) => m[1])
        assert.deepEqual(forwarded, hosts)
        for (const h of hosts) assert.equal(h, name === '_' ? '$fractera_ip_host' : name, `server ${name}`)
      }
    }
  }
  const site = nginxSite({ table: NAMES, certs: CERTS_ALL, generatedAt: NOW })
  assert.ok(site.includes('map $server_addr $fractera_ip_host { "~:" "[$server_addr]"; default $server_addr; }'), 'IPv6 in brackets')
  assert.ok(site.includes('return 301 https://example.org$request_uri;') && !site.includes('https://$host'), 'port 80 sends to its own name')
})
t('741-1: a default server on 443 refuses unknown names — the handshake from nginx 1.19.4, a certificate and 444 before it', () => {
  assert.equal(rejectHandshake('1.18.0'), false)
  assert.equal(rejectHandshake('1.19.3'), false)
  assert.equal(rejectHandshake('1.19.4'), true)
  assert.equal(rejectHandshake('1.24.0'), true)
  assert.equal(rejectHandshake('2.0.0'), true)
  const modern = nginxSite({ table: NAMES, certs: CERTS_ALL, nginxVersion: '1.24.0', generatedAt: NOW })
  const deflt = servers(modern).filter((b) => b.includes('default_server') && b.includes('443'))
  assert.equal(deflt.length, 1)
  assert.ok(deflt[0].includes('listen 443 ssl http2 default_server;') && deflt[0].includes('listen [::]:443 ssl http2 default_server;'))
  assert.ok(deflt[0].includes('ssl_reject_handshake on;') && deflt[0].includes('return 444;') && !deflt[0].includes('proxy_pass'))
  const old = nginxSite({ table: NAMES, certs: CERTS_ALL, nginxVersion: '1.18.0', ipv6: false, generatedAt: NOW })
  const oldDefault = servers(old).find((b) => b.includes('default_server') && b.includes('443'))
  assert.ok(!old.includes('ssl_reject_handshake'), 'nginx 1.18 does not know the directive')
  assert.ok(oldDefault.includes('ssl_certificate /etc/letsencrypt/live/') && oldDefault.includes('return 444;') && !oldDefault.includes('proxy_pass'))
  const modernHttp2 = nginxSite({ table: NAMES, certs: CERTS_ALL, nginxVersion: '1.26.3', ipv6: false, generatedAt: NOW })
  assert.ok(modernHttp2.includes('listen 443 ssl default_server;'), 'http2 on: the flag is not on listen')
  // negative: no certificate — no 443 at all, so no default server there either
  assert.ok(!nginxSite({ table: NAMES, nginxVersion: '1.24.0', generatedAt: NOW }).includes('443'))
})
t('741-1: the IP card names the domain, carries no $ or quote, and is replaced by the redirect once the domain is on', () => {
  const site = nginxSite({ table: { ...NAMES, zone: 'example.org' }, generatedAt: NOW })
  const ip = servers(site)[0]
  const card = ip.slice(ip.indexOf("return 200 '") + 12, ip.lastIndexOf("';"))
  assert.ok(card.includes('https://example.org') && card.includes('lang="ru"'))
  assert.ok(!/['$\\]/.test(card), card)
  const evil = nginxSite({ table: { zone: '$evil.org', corePort: 24680, rows: [] }, generatedAt: NOW })
  assert.ok(!evil.includes('$evil') && evil.includes('being connected to its domain'), 'an invalid zone never enters the card')
  const on = nginxSite({ table: NAMES, certs: CERTS_ALL, active: true, architectHost: 'architect.example.org', generatedAt: NOW })
  assert.ok(!servers(on)[0].includes("return 200 '") && !servers(on)[0].includes('proxy_pass'), 'switched on: the IP only redirects')
})
t('domain stage: 443 only for names with a certificate, 503 for the others, every proxy carries the edge mark', () => {
  const certs = { 'example.org': letsEncryptPaths('example.org'), 'architect.example.org': letsEncryptPaths('architect.example.org'), 'www.example.org': letsEncryptPaths('www.example.org') }
  const site = nginxSite({ table: NAMES, certs, generatedAt: NOW, nginxVersion: '1.24.0' })
  assert.ok(site.includes('server_name example.org;') && site.includes('ssl_certificate /etc/letsencrypt/live/example.org/fullchain.pem;'))
  assert.equal(count(site, 'listen 443 ssl http2;'), 3)
  assert.ok(site.includes('return 301 https://example.org$request_uri;'), 'www → apex')
  assert.equal(count(site, 'proxy_pass '), count(site, 'proxy_set_header x-fractera-edge 1;'))
  // 924: every proxied server also closes /api/a2a to the internet with a silent 444 — one per proxied site, counted apart
  const closed = count(site, 'location ~ ^/api/a2a(/|$) { access_log off; return 444; }')
  assert.equal(closed, count(site, 'location / {\n        proxy_pass '), 'every proxied site closes A2A before its proxy')
  assert.ok(closed > 0, 'the domain stage proxies at least one site')
  assert.equal(count(site, 'return 444;') - closed, count(site, 'server {'))
  const authBlock = site.slice(site.indexOf('# auth.example.org'), site.indexOf('# data.example.org'))
  assert.ok(authBlock.includes('return 503') && !authBlock.includes('443'), authBlock)
})
t('switched on: the bare IP sends to the architect name', () => {
  const site = nginxSite({ table: NAMES, active: true, architectHost: 'architect.example.org', generatedAt: NOW })
  assert.ok(site.split('# example.org')[0].includes('return 301 https://architect.example.org$request_uri;'))
})
t('http2: `http2 on` from nginx 1.25.1, the listen flag before it; no IPv6 listens when the server has none', () => {
  assert.equal(http2Directive('1.24.0'), 'legacy')
  assert.equal(http2Directive('1.25.1'), 'modern')
  assert.equal(http2Directive('1.28.0'), 'modern')
  const site = nginxSite({ table: NAMES, certs: { 'example.org': letsEncryptPaths('example.org') }, nginxVersion: '1.26.3', ipv6: false, generatedAt: NOW })
  assert.ok(site.includes('http2 on;') && site.includes('listen 443 ssl;') && !site.includes('[::]'))
})
t('negative: a certificate path that could inject a directive, a bad port, a bad host — refused', () => {
  assert.throws(() => nginxSite({ table: NAMES, certs: { 'example.org': { fullchain: '/x; include /etc/passwd', privkey: '/y' } } }))
  assert.throws(() => nginxSite({ table: { zone: null, corePort: 70000, rows: [] } }))
  assert.throws(() => letsEncryptPaths('../etc'))
})

const ta = async (name, fn) => {
  try { await fn(); passed += 1; console.log(`  ✓ ${name}`) } catch (e) { console.error(`  ✗ ${name}\n    ${e.message}`); process.exitCode = 1 }
}
// The remote side of a move is always Linux: the SSH server of these cases runs its commands through bash in a POSIX home. On Windows
// (CI's second runner) the client half alone would prove nothing new — the ssh2 client is the same code proven on macOS and Linux.
if (process.platform === 'win32') {
  console.log('737-3 the SSH road — skipped on Windows (its remote side is a Linux shell)')
} else {
  console.log('737-3 the SSH road (a real ssh2 server in this process, commands run by bash in a temporary home)')
  const { default: ssh2 } = await import('ssh2')
  const { readdirSync, readFileSync, statSync } = await import('node:fs')
  const sshLib = await import('../lib/hosting/ssh.mjs')
  const SECRET = 'correct-horse-737'
  const home = mkdtempSync(join(tmpdir(), 'hosting-ssh-home-'))
  const nodeRoot = mkdtempSync(join(tmpdir(), 'hosting-ssh-node-'))
  roots.push(home, nodeRoot)
  const { startTestSshServer } = await import('./hosting-test-ssh.mjs')
  const sshState = { passwordAllowed: true }
  const sshServer = async (hostKey, port = 0) => (await startTestSshServer({ home, password: SECRET, hostKey, port, state: sshState })).server
  const hostKeyA = readableKeyPair().private
  let srv = await sshServer(hostKeyA)
  const sshPort = srv.address().port

  await ta('negative: a wrong password is refused as `auth`', async () => {
    await assert.rejects(sshLib.connect({ root: nodeRoot, host: '127.0.0.1', port: sshPort, password: 'wrong' }), (e) => e.reason === 'auth')
  })
  // 744-3: ACCESS FOR ONE DAY — the password once makes a VISIT key in memory; its line carries the server's own deadline.
  const keysOf = () => readFileSync(join(home, '.ssh', 'authorized_keys'), 'utf8').split('\n').filter(Boolean)
  const pad = (n) => String(n).padStart(2, '0')
  const at = { root: nodeRoot, host: '127.0.0.1', port: sshPort }
  let v1 = null
  await ta('744-3 a visit: the line carries expiry-time by the server\'s own clock (≈ now + 24 h), a key-only login proves it, the server is pinned', async () => {
    v1 = await sshLib.openVisit({ ...at, password: SECRET })
    assert.match(v1.fingerprint, /^SHA256:/)
    const line = keysOf().find((l) => l.includes('fractera-visit'))
    assert.match(line, /^expiry-time="\d{12}" ssh-ed25519 [A-Za-z0-9+/]+=* fractera-visit \d{4}-/)
    const left = Date.parse(v1.deadline) - Date.now()
    assert.ok(left > 23.9 * 3600e3 && left <= 24 * 3600e3, `${left} ms left`)
    // The «server» is this machine: its zone is ours, so the stamp in the line is the deadline in local time — minutes, no «Z».
    const d = new Date(v1.deadline)
    assert.equal(line.match(/expiry-time="(\d{12})"/)[1], `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}`)
    assert.equal(v1.stamp, line.match(/expiry-time="(\d{12})"/)[1])
    const pins = JSON.parse(readFileSync(join(nodeRoot, 'data', 'node', 'server', 'known-hosts.json'), 'utf8'))
    assert.equal(pins[`127.0.0.1:${sshPort}`].fingerprint, v1.fingerprint)
  })
  await ta('744-3 the visit key alone opens the server; negative: no key and no password → `need-password` before any connection', async () => {
    const { client } = await sshLib.connect({ ...at, privateKey: v1.privateKey })
    const out = await sshLib.exec(client, 'echo hello-from-server; exit 3')
    client.end()
    assert.deepEqual([out.stdout.trim(), out.code], ['hello-from-server', 3])
    await assert.rejects(sshLib.connect(at), (e) => e.reason === 'need-password')
  })
  await ta('744-3 negative: a server with password login off is named `no-password-login`; the visit key still works there', async () => {
    sshState.passwordAllowed = false
    try {
      await assert.rejects(sshLib.connect({ ...at, password: SECRET }), (e) => e.reason === 'no-password-login')
      const { client } = await sshLib.connect({ ...at, privateKey: v1.privateKey })
      client.end()
    } finally { sshState.passwordAllowed = true }
  })
  let v2 = null
  let v3 = null
  await ta('744-3 a new visit of this browser replaces its line; the persistent key of before and an expired visit leave; a stranger\'s key stays', async () => {
    const stranger = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIStrangerStrangerStrangerStrangerStranger0 someone@laptop'
    const legacy = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAILegacyLegacyLegacyLegacyLegacyLegacyLega fractera-node'
    const expired = 'expiry-time="200001010000" ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIExpiredExpiredExpiredExpiredExpiredExpi fractera-visit 2000-01-01T00:00:00Z'
    writeFileSync(join(home, '.ssh', 'authorized_keys'), `${keysOf().join('\n')}\n${stranger}\n${legacy}\n${expired}\n`)
    v2 = await sshLib.openVisit({ ...at, password: SECRET, previous: v1.privateKey })
    const keys = keysOf()
    assert.ok(keys.includes(stranger), 'a key of someone else is never touched')
    assert.ok(!keys.some((l) => l.endsWith(' fractera-node')), 'the persistent node key of before 744-3 is removed at the next visit (D45)')
    assert.ok(!keys.some((l) => l.includes('200001010000')), 'an expired visit is removed')
    assert.ok(!keys.some((l) => l.includes(sshLib.publicBody(v1.privateKey))), 'the replaced visit is removed')
    assert.equal(keys.filter((l) => l.includes('fractera-visit')).length, 1)
    v3 = await sshLib.openVisit({ ...at, password: SECRET })
    assert.equal(keysOf().filter((l) => l.includes('fractera-visit')).length, 2, 'another browser\'s visit stays until its own deadline')
  })
  await ta('744-3 closing a visit removes its line now: the same key is refused (`auth`), the other visit still works', async () => {
    assert.equal((await sshLib.closeVisit({ ...at, privateKey: v3.privateKey })).closed, true)
    await assert.rejects(sshLib.connect({ ...at, privateKey: v3.privateKey }), (e) => e.reason === 'auth')
    const { client } = await sshLib.connect({ ...at, privateKey: v2.privateKey })
    client.end()
  })
  await ta('744-3 negative: an sshd that does not know expiry-time (older than 8.2) — the visit fails `key-refused` and leaves no line behind', async () => {
    const before = keysOf()
    sshState.legacySshd = true
    try {
      await assert.rejects(sshLib.openVisit({ ...at, password: SECRET }), (e) => e.reason === 'key-refused')
    } finally { sshState.legacySshd = false }
    assert.deepEqual(keysOf(), before)
  })
  await ta('negative: neither the password nor any key is in a file of the node — only the pins', async () => {
    const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]))
    for (const f of walk(nodeRoot)) {
      const text = readFileSync(f, 'utf8')
      assert.ok(!text.includes(SECRET) && !text.includes('PRIVATE KEY'), f)
    }
    assert.deepEqual(readdirSync(join(nodeRoot, 'data', 'node', 'server')).sort(), ['known-hosts.json', 'known_hosts'])
  })
  // 741-5: the SSH window — the server's core reached through the pinned server by a visit key (744-3), without nginx, so without the edge mark.
  const { openWindow, windowPortAllowed, WINDOW_FIRST, WINDOW_LAST } = await import('../lib/hosting/window.mjs')
  const http = await import('node:http')
  const fakeCore = http.createServer((req, res) => res.end(JSON.stringify({ host: req.headers.host, edge: req.headers['x-fractera-edge'] ?? null })))
  await new Promise((r) => fakeCore.listen(0, '127.0.0.1', r))
  const fakeNode = mkdtempSync(join(tmpdir(), 'hosting-window-node-'))
  roots.push(fakeNode)
  mkdirSync(join(fakeNode, 'logs'), { recursive: true })
  writeFileSync(join(fakeNode, 'logs', 'runtime.json'), JSON.stringify({ port: fakeCore.address().port }))
  await ta('741-5: the window — a local port of 25680–25689, the request reaches the core with a loopback Host and NO edge mark', async () => {
    const w = await openWindow({ root: nodeRoot, ip: '127.0.0.1', nodeDir: fakeNode, privateKey: v2.privateKey })
    assert.equal(w.ok, true, String(w.reason ?? ""))
    try {
      assert.ok(w.port >= WINDOW_FIRST && w.port <= WINDOW_LAST, String(w.port))
      const seen = await (await fetch(`http://127.0.0.1:${w.port}/api/me`)).json()
      assert.equal(seen.edge, null, 'through SSH there is no nginx, so no edge mark — the owner at that keyboard')
      assert.equal(seen.host, `127.0.0.1:${w.port}`)
    } finally { w.close() }
  })
  await ta('741-5 negative: a busy first port moves the window up, never into the node\'s range; no pin or a bad port — refused', async () => {
    const busy = http.createServer(() => {})
    const taken = await new Promise((r) => { busy.once('error', () => r(false)); busy.listen(WINDOW_FIRST, '127.0.0.1', () => r(true)) })
    const w = await openWindow({ root: nodeRoot, ip: '127.0.0.1', nodeDir: fakeNode, privateKey: v2.privateKey })
    try {
      assert.equal(w.ok, true)
      if (taken) assert.notEqual(w.port, WINDOW_FIRST)
      assert.ok(w.port >= WINDOW_FIRST && w.port <= WINDOW_LAST)
    } finally { w.close(); busy.close() }
    assert.equal((await openWindow({ root: nodeRoot, ip: '203.0.113.9', nodeDir: fakeNode })).reason, 'no-pin')
    assert.equal((await openWindow({ root: nodeRoot, ip: '127.0.0.1', nodeDir: fakeNode, localPort: 24680 })).reason, 'bad-port')
    for (const p of [3000, 24680, 25679, 49152]) assert.equal(windowPortAllowed(p), false, String(p))
    assert.equal((await openWindow({ root: nodeRoot, ip: '127.0.0.1', nodeDir: join(fakeNode, 'missing'), privateKey: v2.privateKey })).reason, 'no-core-port')
    assert.equal((await openWindow({ root: nodeRoot, ip: '127.0.0.1', nodeDir: fakeNode })).reason, 'need-password', '744-3: no key from the caller, no window')
  })
  await new Promise((r) => fakeCore.close(r))
  await ta('negative: the same address with a different server key is refused as `host-key-changed`', async () => {
    await new Promise((r) => srv.close(r))
    srv = await sshServer(readableKeyPair().private, sshPort)
    // 738-2: the refusal names both fingerprints — the page shows them before the person trusts a reinstalled server.
    await assert.rejects(sshLib.connect({ root: nodeRoot, host: '127.0.0.1', port: sshPort, privateKey: v2.privateKey }), (e) => e.reason === 'host-key-changed' && /^SHA256:/.test(e.seen) && /^SHA256:/.test(e.pinned) && e.seen !== e.pinned)
  })
  await new Promise((r) => srv.close(r))
}

console.log('737-4/8 the phase mark and the certificates')
const { createRequire } = await import('node:module')
const { nodePhase } = createRequire(import.meta.url)('../lib/hosting/phase.cjs')
const certsLib = await import('../lib/hosting/certs.mjs')
t('the phase is read from data/node/server.json; anything else is «not a server node»', () => {
  assert.equal(nodePhase(fixture({ services: SERVICES, server: { phase: 'silent' } })), 'silent')
  assert.equal(nodePhase(fixture({ services: SERVICES, server: { phase: 'live' } })), 'live')
  assert.equal(nodePhase(fixture({ services: SERVICES, server: { phase: 'maybe' } })), null)
  assert.equal(nodePhase(fixture({ services: SERVICES })), null)
})
const NOWMS = Date.parse('2026-11-13T00:00:00Z')
const LIST = certsLib.parseCertList([
  '{"name":"example.org","source":"letsencrypt","fullchain":"/etc/letsencrypt/live/example.org/fullchain.pem","privkey":"/etc/letsencrypt/live/example.org/privkey.pem","notAfter":"Feb 10 00:00:00 2027 GMT","sans":"example.org"}',
  '{"name":"wild","source":"own","fullchain":"/etc/fractera/certs/wild/fullchain.pem","privkey":"/etc/fractera/certs/wild/privkey.pem","notAfter":"Jan 20 00:00:00 2027 GMT","sans":"*.example.org"}',
  '{"name":"old.example.org","source":"letsencrypt","fullchain":"/a","privkey":"/b","notAfter":"Nov 01 00:00:00 2026 GMT","sans":"old.example.org"}',
  'not json at all',
].join('\n'))
t('the inventory: three certificates read, a broken line skipped', () => assert.equal(LIST.length, 3))
t('a wildcard covers one level only (RFC 6125): a.example.org yes; example.org and a.b.example.org no', () => {
  assert.ok(certsLib.sanCovers('*.example.org', 'a.example.org'))
  assert.ok(!certsLib.sanCovers('*.example.org', 'example.org'))
  assert.ok(!certsLib.sanCovers('*.example.org', 'a.b.example.org'))
})
t('certFor: the apex by its lineage, an element by the wildcard; negative: an expired one covers nothing', () => {
  assert.equal(certsLib.certFor('example.org', LIST, NOWMS).fullchain, '/etc/letsencrypt/live/example.org/fullchain.pem')
  assert.equal(certsLib.certFor('data.example.org', LIST, NOWMS).source, 'own')
  assert.equal(certsLib.certFor('old.example.org', LIST, NOWMS)?.fullchain, '/etc/fractera/certs/wild/fullchain.pem')
  assert.equal(certsLib.certFor('other.net', LIST, NOWMS), null)
})
t('coverage of the table: ok / expiring / missing per name', () => {
  const cov = certsLib.coverage(NAMES, LIST, NOWMS)
  assert.equal(cov.find((c) => c.host === 'example.org').state, 'ok')
  assert.equal(cov.find((c) => c.host === 'www.example.org').state, 'ok')
  assert.equal(certsLib.coverage(NAMES, LIST, Date.parse('2027-01-05T00:00:00Z')).find((c) => c.host === 'auth.example.org').state, 'expiring')
  assert.equal(certsLib.coverage(NAMES, [], NOWMS).every((c) => c.state === 'missing'), true)
})

if (process.platform !== 'win32') {
  console.log('737-4 the server scripts (dry run: every command printed, none run)')
  const { spawnSync } = await import('node:child_process')
  const { cpSync, readFileSync: readText } = await import('node:fs')
  const scripts = mkdtempSync(join(tmpdir(), 'hosting-scripts-'))
  roots.push(scripts)
  cpSync(new URL('./dedicated-server/', import.meta.url), scripts, { recursive: true })
  const run = (...a) => spawnSync('bash', [join(scripts, 'prepare.sh'), ...a], { encoding: 'utf8', env: { ...process.env, DRY_RUN: '1' } })
  t('prepare.sh: every stage runs in order and reports done; the progress lines are JSON', () => {
    const r = run('fractera', 'web4-node-starter-kit', '22')
    assert.equal(r.status, 0, r.stderr)
    const lines = readText(join(scripts, 'prepare.progress.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l))
    const done = lines.filter((l) => l.state === 'done').map((l) => l.id)
    assert.deepEqual(done, ['apt-lock', 'foreign', 'swap', 'apt', 'node', 'pm2', 'certbot', 'user', 'git', 'element-group', 'helper', 'nginx', 'chrome', 'firewall', 'resolver', 'pm2-startup', 'prepare'])
    assert.match(r.stdout, /DRY foreign: NODE_USER='fractera' bash '\S+\/leftovers\.sh'/, '818-1: every install erases what is not Fractera, for the node user it was given')
  })
  t('negative: a command smuggled in place of the folder, a bad user, a bad port — refused before any stage', () => {
    for (const a of [['fractera', "x'; rm -rf / #", '22'], ['Root;', 'x', '22'], ['fractera', 'x', '22;reboot']]) {
      const r = run(...a)
      assert.equal(r.status, 1, a.join(' '))
    }
    const last = readText(join(scripts, 'prepare.progress.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)).pop()
    assert.equal(last.state, 'failed')
  })
}

console.log('737-8 the domain on the server: DNS, certificates, HTTPS, the five steps')
{
  const dom = await import('../lib/hosting/server-domain.mjs')
  const { checkNames } = await import('../lib/hosting/dns-check.mjs')
  const IP = '203.0.113.7'
  // A fake public resolver: a table host → { A, AAAA }; a host marked `down` makes every resolver fail.
  const resolver = (zone) => async (url) => {
    const u = new URL(url)
    const host = u.searchParams.get('name')
    const type = u.searchParams.get('type')
    const rec = zone[host] ?? {}
    if (rec.down) throw new Error('resolver down')
    const data = rec[type] ?? []
    return { ok: true, json: async () => ({ Answer: data.map((d) => ({ type: type === 'A' ? 1 : 28, data: d })) }) }
  }
  const serverRoot = (extra = {}) => fixture({ services: SERVICES, runtime: { port: 24680 }, server: { phase: 'live', ip: IP, domain: 'example.org', ...extra } })
  await ta('DNS: ok / missing / elsewhere / AAAA elsewhere / no resolver answered — each named', async () => {
    const table = nodeNames({ root: serverRoot() })
    const zone = { 'example.org': { A: [IP] }, 'architect.example.org': { A: [IP], AAAA: ['2001:db8::1'] }, 'auth.example.org': { A: ['198.51.100.1'] }, 'data.example.org': { down: true } }
    const res = await checkNames(table, IP, null, resolver(zone))
    const st = Object.fromEntries(res.map((r) => [r.host, r.state]))
    assert.equal(st['example.org'], 'ok')
    assert.equal(st['architect.example.org'], 'aaaa')
    assert.equal(st['auth.example.org'], 'elsewhere')
    assert.equal(st['data.example.org'], 'unknown')
    assert.equal(st['config.example.org'], 'missing')
    // negative: the server's own IPv6 in AAAA is no trap
    assert.equal((await checkNames(table, IP, '2001:db8::1', resolver(zone))).find((r) => r.host === 'architect.example.org').state, 'ok')
  })
  await ta('the five steps are measured: a DNS answer for another IP counts as «not checked»; all ok → steps open in order', async () => {
    const root = serverRoot()
    const all = Object.fromEntries(nodeNames({ root }).rows.map((r) => [r.host, { A: [IP] }]))
    await dom.runDnsCheck(root, resolver(all))
    let st = dom.domainState(root, { certs: [] })
    assert.equal(st.steps.domain, true)
    assert.equal(st.steps.dns, true)
    assert.equal(st.steps.certs, false)
    assert.ok(st.records.length >= 1 && st.records[0].records.every((r) => r.value === IP))
    assert.ok(!JSON.stringify(st).includes('2468'), 'a port leaked into the domain state')
    // negative: the server's IP changed → the old answer is not a proof
    dom.writeServerMark(root, { ip: '203.0.113.8' })
    st = dom.domainState(root, { certs: [] })
    assert.equal(st.steps.dns, false)
    assert.ok(st.rows.every((r) => r.dns === 'unchecked'))
  })
  await ta('certificates to issue: only names whose DNS points here and which have none or under 30 days', async () => {
    const root = serverRoot()
    const zone = Object.fromEntries(nodeNames({ root }).rows.map((r) => [r.host, { A: [r.host === 'auth.example.org' ? '198.51.100.1' : IP] }]))
    await dom.runDnsCheck(root, resolver(zone))
    // ✗ 2026-12-21: the wildcard of the fixture (Jan 20 2027) came within 30 days of the real clock and the build went red — the test's own clock
    const st = dom.domainState(root, { certs: LIST, now: NOWMS })
    const issue = dom.namesToIssue(st)
    assert.ok(!issue.includes('example.org'), 'the apex has a valid certificate')
    assert.ok(!issue.includes('auth.example.org'), 'auth points elsewhere')
    assert.ok(!issue.includes('data.example.org'), 'covered by the wildcard')
  })
  await ta('HTTPS from outside: 200 and 301 answer, nginx 503 and a TLS refusal do not', async () => {
    const root = serverRoot()
    const answers = { 'example.org': 200, 'www.example.org': 301, 'architect.example.org': 503 }
    const fake = async (url) => {
      const host = new URL(url).hostname
      if (host === 'auth.example.org') throw Object.assign(new Error('fetch failed'), { cause: { code: 'ERR_TLS_CERT_ALTNAME_INVALID' } })
      return { status: answers[host] ?? 200 }
    }
    const rec = await dom.runHttpsCheck(root, fake)
    const by = Object.fromEntries(rec.results.map((r) => [r.host, r]))
    assert.equal(by['example.org'].ok, true)
    assert.equal(by['www.example.org'].ok, true)
    assert.equal(by['architect.example.org'].ok, false)
    assert.equal(by['auth.example.org'].error, 'ERR_TLS_CERT_ALTNAME_INVALID')
    assert.equal(dom.domainState(root, { certs: [] }).steps.check, false)
  })
  await ta('742-10: after the switch-on the check waits for sign-in; negative: the check taken at once keeps its 503', async () => {
    const root = serverRoot()
    const isAuth = (url) => new URL(url).hostname === 'auth.example.org'
    const at = await dom.runHttpsCheck(root, async (url) => ({ status: isAuth(url) ? 503 : 200 }))
    assert.equal(at.results.find((r) => r.host === 'auth.example.org').ok, false)
    let asked = 0
    const restarting = async (url) => (isAuth(url) ? { status: ++asked <= 2 ? 503 : 307 } : { status: 200 })
    const rec = await dom.checkAfterSwitch(root, restarting, { tries: 5, pauseMs: 1 })
    assert.deepEqual([rec.results.find((r) => r.host === 'auth.example.org').status, asked], [307, 4])
    assert.equal(dom.readSide(root, 'check').results.find((r) => r.host === 'auth.example.org').ok, true)
    // sign-in never comes up: the tries run out and the check says what it saw — a 503, never an invented «ok»
    const down = await dom.checkAfterSwitch(root, async (url) => ({ status: isAuth(url) ? 503 : 200 }), { tries: 2, pauseMs: 1 })
    assert.equal(down.results.find((r) => r.host === 'auth.example.org').ok, false)
  })
  t('the domain typed by a person is cleaned; negative: not a domain → null', () => {
    assert.equal(dom.cleanDomain(' https://Example.ORG/path?x=1 '), 'example.org')
    assert.equal(dom.cleanDomain('example.org.'), 'example.org')
    assert.equal(dom.cleanDomain('localhost'), null)
    assert.equal(dom.cleanDomain('a b.org'), null)
    assert.equal(dom.cleanDomain('203.0.113.7'), null)
  })
  await ta('the certificate runner (dry): nginx before and after, one cert-issue per name to issue; negative: a name pointing elsewhere is never issued', async () => {
    const { spawnSync } = await import('node:child_process')
    const root = serverRoot()
    const zone = Object.fromEntries(nodeNames({ root }).rows.map((r) => [r.host, { A: [r.host === 'auth.example.org' ? '198.51.100.1' : IP] }]))
    await dom.runDnsCheck(root, resolver(zone))
    const r = spawnSync(process.execPath, [join(import.meta.dirname, 'dedicated-server', 'certs.mjs'), '--dry', '--root', root], { encoding: 'utf8' })
    assert.equal(r.status, 0, r.stderr + r.stdout)
    const run = dom.readSide(root, 'certs')
    assert.equal(run.running, false)
    // 864: public DNS first, HTTPS last — «check and add» means it
    assert.deepEqual(run.commands.slice(0, 2), ['dns-check', 'fractera-root nginx-apply'])
    assert.deepEqual(run.commands.slice(-2), ['fractera-root nginx-apply', 'https-check'])
    assert.ok(run.commands.includes('fractera-root cert-issue example.org'))
    assert.ok(!run.commands.some((c) => c.includes('auth.example.org')), 'issued for a name that points elsewhere')
    assert.ok(run.hosts.every((h) => h.state === 'done'))
    // negative: the caller that has just asked DNS and checks HTTPS itself (names-ready → name-up) gets neither twice
    const fresh = spawnSync(process.execPath, [join(import.meta.dirname, 'dedicated-server', 'certs.mjs'), '--dry', '--dns-fresh', '--no-check', '--root', root], { encoding: 'utf8' })
    assert.equal(fresh.status, 0, fresh.stderr + fresh.stdout)
    const again = dom.readSide(root, 'certs')
    assert.equal(again.commands[0], 'fractera-root nginx-apply')
    assert.ok(!again.commands.includes('dns-check') && !again.commands.includes('https-check'), again.commands.join(' | '))
  })
  t('864: a required name without a certificate is «uncertified»; negatives: an optional name, a covered one, an expiring one', () => {
    const rows = [
      { host: 'market.example.org', optional: false, cert: 'missing' },
      { host: 'extra.example.org', optional: true, cert: 'missing' },
      { host: 'example.org', optional: false, cert: 'ok' },
      { host: 'auth.example.org', optional: false, cert: 'expiring' },
    ]
    assert.deepEqual(dom.uncertified(rows), ['market.example.org'])
  })
  t('864: a start heals the uncertified names of an active domain; negatives: the domain off, no helper, a run at work, a failure within the hour', () => {
    const DAY = 24 * 60 * 60 * 1000
    const root = serverRoot({ domainActive: true })
    const born = 'data.example.org'
    const list = nodeNames({ root }).rows.filter((r) => r.host !== born)
      .map((r) => ({ name: r.host, source: 'letsencrypt', fullchain: '/f', privkey: '/k', notAfter: Date.now() + 80 * DAY, sans: [r.host] }))
    const st = () => dom.domainState(root, { certs: list })
    assert.deepEqual(st().uncertified, [born])
    assert.deepEqual(dom.namesToHeal(st()), [born])
    // negative: the domain is not switched on yet — the launch's own certificate step decides, the start does not
    const off = serverRoot()
    const offList = nodeNames({ root: off }).rows.filter((r) => r.host !== born)
      .map((r) => ({ name: r.host, source: 'letsencrypt', fullchain: '/f', privkey: '/k', notAfter: Date.now() + 80 * DAY, sans: [r.host] }))
    assert.deepEqual(dom.domainState(off, { certs: offList }).uncertified, [born])
    assert.deepEqual(dom.namesToHeal(dom.domainState(off, { certs: offList })), [])
    // negative: no root helper (not a prepared server) — nothing to run
    assert.deepEqual(dom.namesToHeal(dom.domainState(root, { certs: null })), [])
    // negative: a certificate run works right now — never doubled
    dom.writeSide(root, 'certs', { running: true, pid: process.pid, hosts: [] })
    assert.deepEqual(dom.namesToHeal(st()), [])
    // negative: this name failed ten minutes ago — Let's Encrypt's hourly limit of failures waits; two hours ago it is tried again
    const failed = (minutes) => dom.writeSide(root, 'certs', { running: false, endedAt: new Date(Date.now() - minutes * 60_000).toISOString(), hosts: [{ host: born, state: 'failed' }] })
    failed(10)
    assert.deepEqual(dom.namesToHeal(st()), [])
    failed(120)
    assert.deepEqual(dom.namesToHeal(st()), [born])
    // and a name covered by every certificate is never healed
    assert.deepEqual(dom.namesToHeal(dom.domainState(root, { certs: [...list, { ...list[0], name: born, sans: [born] }] })), [])
  })
  await ta('864: `server -- domain` says «не закончено» for an uncertified name, a real process over a door; negative: all certified → ok', async () => {
    const http = await import('node:http')
    let answer = null
    const door = http.createServer((req, res) => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(answer)) })
    await new Promise((r) => door.listen(0, 'localhost', r))
    try {
      const root = fixture({ services: SERVICES, runtime: { port: door.address().port } })
      const steps = { domain: true, dns: true, certs: false, check: false, active: true }
      const row = (host, cert) => ({ host, dns: 'ok', cert, daysLeft: cert === 'ok' ? 80 : null, https: cert === 'ok' ? true : null, status: cert === 'ok' ? 200 : null, optional: false })
      const cli = async () => {
        const { spawn } = await import('node:child_process')
        const c = spawn(process.execPath, [join(import.meta.dirname, 'server.mjs'), 'domain', '--root', root])
        let out = ''
        c.stdout.on('data', (d) => { out += d })
        c.stderr.on('data', (d) => { out += d })
        await new Promise((r) => c.on('close', r))
        return out
      }
      answer = { ok: true, phase: 'live', zone: 'example.org', ip: IP, rows: [row('example.org', 'ok'), row('market.example.org', 'missing')], steps, uncertified: ['market.example.org'], certsRun: null }
      let out = await cli()
      assert.match(out, /не закончено: без сертификата — market\.example\.org — npm run server -- certs/)
      assert.match(out, /===SERVER_DOMAIN=== unfinished domain,dns,active uncertified market\.example\.org/)
      answer = { ...answer, certsRun: { running: true, hosts: [{ host: 'market.example.org', state: 'running' }] } }
      assert.match(await cli(), /===SERVER_DOMAIN=== issuing /)
      // negative: every required name certified — the old verdict, no «не закончено»
      answer = { ...answer, rows: [row('example.org', 'ok'), row('market.example.org', 'ok')], steps: { ...steps, certs: true, check: true }, uncertified: [], certsRun: null }
      out = await cli()
      assert.ok(!out.includes('не закончено'), out)
      assert.match(out, /===SERVER_DOMAIN=== ok domain,dns,certs,check,active\n/)
    } finally { door.close() }
  })
  t('864: the heal runs at the start and at the one end of every build (serve.mjs); negative: never before the edge is written', () => {
    const serve = readFileSync(join(import.meta.dirname, 'serve.mjs'), 'utf8').replace(/\r\n/g, '\n') // a Windows checkout is CRLF
    assert.match(serve, /reapplyServerEdge\(\)\n  await healServerNames\(\)/, 'the start: the heal right after nginx')
    assert.match(serve, /async function agentsBackAfter\([^)]*\) \{\n(?:  \/\/[^\n]*\n)*  await healServerNames\(\)/, 'the end of every build')
    // 1032: a new element comes after the core build of an update — the updater asks for both again by this verb
    assert.match(serve, /command === 'edge'\) \{ reapplyServerEdge\(\); await healServerNames\(\) \}/, 'after the new elements of an update')
    assert.match(readFileSync(join(import.meta.dirname, 'node-update.mjs'), 'utf8'), /node\('serve\.mjs', 'edge'\)/, 'and the updater calls it')
    assert.equal((serve.match(/await healServerNames\(\)/g) ?? []).length, 3)
    assert.ok(!/await healServerNames\(\)\n\s*reapplyServerEdge\(\)/.test(serve), 'healed before nginx learned the names')
  })
}

console.log('737-7 the judge of a server (the owner\'s test server, 2026-11-13: another install lived there)')
{
  const { judge } = await import('../lib/hosting/judge.mjs')
  const base = { os: { id: 'ubuntu', pretty: 'Ubuntu 24.04', arch: 'x86_64' }, cores: 4, ramMb: 7941, availMb: 5838, diskFreeGb: 69, port80Busy: true, port443Busy: true, nginx: true, systemd: true, publicIp: '203.0.113.7' }
  const needs = { ramMb: 2549, copyBytes: 826e6 }
  t('another site on nginx is a refusal, root\'s pm2 processes a warning; the memory judged is the AVAILABLE one', () => {
    const v = judge({ ...base, foreignSites: ['fractera', 'fractera-custom'], pm2Root: 14 }, needs, '203.0.113.7')
    assert.equal(v.level, 'fail')
    assert.equal(v.items.find((i) => i.id === 'sites').value, 'fractera, fractera-custom')
    assert.equal(v.items.find((i) => i.id === 'others').level, 'warn')
    assert.equal(v.items.find((i) => i.id === 'memory').value, 5838)
    assert.equal(judge({ ...base, availMb: 2000 }, needs, '203.0.113.7').items.find((i) => i.id === 'memory').level, 'fail')
  })
  t('negative: a clean server with nginx of its own — no «sites», no «others», ok', () => {
    const v = judge({ ...base, port80Busy: false, port443Busy: false, foreignSites: [], pm2Root: 0 }, needs, '203.0.113.7')
    assert.equal(v.level, 'ok')
    assert.ok(!v.items.some((i) => i.id === 'sites' || i.id === 'others'))
  })
}

// 806-1 (the owner, 2026-11-19: «полная очистка»): a STRANGER's programs and sites are still set aside, never erased; a Fractera node
// is erased only through the script's one `erase` (its run on a scratch tree — scripts/server-install-live.test.mjs).
console.log('737-7 / 806-1 a busy server: a stranger set aside, a Fractera node erased by one function')
{
  if (process.platform !== 'win32') {
    const { spawnSync } = await import('node:child_process')
    t('clear.sh is valid bash; no apt purge, no dropdb; every rm -rf is the one erase() or the empty backup', () => {
      assert.equal(spawnSync('bash', ['-n', join(import.meta.dirname, 'dedicated-server', 'clear.sh')]).status, 0)
      const text = readFileSync(join(import.meta.dirname, 'dedicated-server', 'clear.sh'), 'utf8')
      assert.ok(!/apt(-get)? (purge|remove)|dropdb|DROP DATABASE/i.test(text))
      const rm = text.split('\n').filter((l) => /\brm -rf\b/.test(l) && !l.trim().startsWith('#'))
      assert.deepEqual(rm.map((l) => l.trim()), ['run rm -rf -- "$1" && ERASED+=("$1")', 'rm -rf -- "$BACKUP"; BACKUP=""'])
      assert.ok(/grep -q 'Managed by the Fractera node \(step 737\)' "\$f" 2>\/dev\/null && continue\n\s+name=/.test(text), 'a stranger\'s site is moved, never passed to erase')
    })
  }
}

console.log('737-18 the place is detected, never declared')
{
  const { nodePlace, isPublicIpv4 } = await import('../lib/hosting/place.mjs')
  const nic = (address) => ({ eth0: [{ family: 'IPv4', address, internal: false }], lo: [{ family: 'IPv4', address: '127.0.0.1', internal: true }] })
  t('a move record → server; macOS and Windows → computer; Linux with a public IPv4 → server, behind a private one → computer', () => {
    assert.equal(nodePlace(fixture({ services: SERVICES, server: { phase: 'live', at: '2026-11-13T11:00:00Z' } }), { platform: 'darwin' }).kind, 'server')
    const bare = fixture({ services: SERVICES })
    assert.equal(nodePlace(bare, { platform: 'darwin', interfaces: nic('213.199.61.7') }).kind, 'home')
    assert.equal(nodePlace(bare, { platform: 'win32' }).kind, 'home')
    assert.equal(nodePlace(bare, { platform: 'linux', interfaces: nic('213.199.61.7') }).detail, 'public-ip 213.199.61.7')
    assert.equal(nodePlace(bare, { platform: 'linux', interfaces: nic('192.168.1.20') }).kind, 'home')
  })
  t('negative: a declaration file never makes this computer «server»; private, shared and loopback ranges are not public', () => {
    const declared = fixture({ services: SERVICES })
    mkdirSync(join(declared, 'data', 'node'), { recursive: true })
    writeFileSync(join(declared, 'data', 'node', 'place.json'), JSON.stringify({ place: 'server' }))
    assert.equal(nodePlace(declared, { platform: 'darwin' }).kind, 'home')
    for (const ip of ['10.0.0.1', '172.20.1.1', '100.64.0.1', '169.254.1.1', '127.0.0.1']) assert.equal(isPublicIpv4(ip), false, ip)
    assert.equal(isPublicIpv4('213.199.61.7'), true)
  })

  // 741-2 (approved 2026-11-14): the installation records where the node lives; the measurement only checks it.
  const { writePlaceRecord, migratePlaceRecord, readPlaceRecord } = await import('../lib/hosting/place.mjs')
  const M = { machine: 'aaaaaaaaaaaaaaaa' }
  t('741-2: the installation\'s record wins over the measurement, and a disagreement is returned, not obeyed', () => {
    const home = fixture({ services: SERVICES })
    writePlaceRecord(home, 'home', 'launch', M)
    const onLinuxPublic = nodePlace(home, { platform: 'linux', interfaces: nic('213.199.61.7'), ...M })
    assert.deepEqual([onLinuxPublic.kind, onLinuxPublic.source, onLinuxPublic.detail, onLinuxPublic.mismatch], ['home', 'installed', 'launch', 'public-ip 213.199.61.7'])
    const mac = nodePlace(home, { platform: 'darwin', ...M })
    assert.equal(mac.kind, 'home')
    assert.equal(mac.mismatch, undefined, 'record and measurement agree — no line')
    const srv = fixture({ services: SERVICES })
    writePlaceRecord(srv, 'server', 'dedicated-server', M)
    const nat = nodePlace(srv, { platform: 'linux', interfaces: nic('10.0.0.5'), ...M })
    assert.deepEqual([nat.kind, nat.source, nat.detail, nat.mismatch], ['server', 'installed', 'new-server', 'private-address'], 'a NAT cloud')
  })
  t('741-2 negative: a record from another machine is foreign — the node goes by its measurement', () => {
    const copied = fixture({ services: SERVICES })
    writePlaceRecord(copied, 'server', 'dedicated-server', { machine: 'bbbbbbbbbbbbbbbb' })
    const p = nodePlace(copied, { platform: 'darwin', machine: 'cccccccccccccccc' })
    assert.deepEqual([p.kind, p.source, p.foreign], ['home', 'measured', true])
    const unknownHere = nodePlace(copied, { platform: 'linux', interfaces: nic('192.168.1.2'), machine: null })
    assert.equal(unknownHere.kind, 'server', 'the id cannot be read here — the check is skipped, the record stands')
  })
  t('741-2: the migration — the launch\'s mark → server, else the measurement; never over a version-2 record; the 276-3 declaration replaced', () => {
    const moved = fixture({ services: SERVICES, server: { phase: 'live', at: '2026-11-13T11:00:00Z' } })
    assert.equal(migratePlaceRecord(moved, { platform: 'darwin', ...M }).place, 'server')
    assert.deepEqual([nodePlace(moved, { platform: 'darwin', ...M }).source, nodePlace(moved, { platform: 'darwin', ...M }).kind], ['migrated', 'server'])
    const declared = fixture({ services: SERVICES })
    mkdirSync(join(declared, 'data', 'node'), { recursive: true })
    writeFileSync(join(declared, 'data', 'node', 'place.json'), JSON.stringify({ place: 'server', changedAt: '2026-11-13T10:15:54.387Z' }))
    assert.equal(readPlaceRecord(declared), null, 'the 276-3 declaration is not a record')
    assert.equal(migratePlaceRecord(declared, { platform: 'darwin', ...M }).place, 'home')
    assert.equal(JSON.parse(readFileSync(join(declared, 'data', 'node', 'place.json'), 'utf8')).v, 2)
    assert.equal(migratePlaceRecord(declared, { platform: 'linux', interfaces: nic('213.199.61.7'), ...M }), null, 'never over a version-2 record')
    assert.throws(() => writePlaceRecord(declared, 'castle', 'launch', M))
  })
  t('741-2: the CLI — --home never turns a server record into «home»; --show prints the marked line', () => {
    const srv = fixture({ services: SERVICES })
    writePlaceRecord(srv, 'server', 'dedicated-server', { machine: null })
    const cli = (flag) => spawnSync(process.execPath, [join(import.meta.dirname, 'place-record.mjs'), flag, '--root', srv], { encoding: 'utf8' })
    const r = cli('--home')
    assert.equal(r.status, 0, r.stderr)
    assert.match(r.stdout, /===PLACE=== server installed new-server/)
    assert.match(cli('--show').stdout, /===PLACE=== server/)
    assert.equal(cli('--castle').status, 2)
  })
}

console.log('741-3 the core\'s second wall: the request\'s signs read the place and the configured site')
{
  const { requestHostname, temporaryFor, showcaseFor } = await import('../lib/auth/request-signs.mjs')
  const { isShowcaseOrigin, isShowcaseHostname } = await import('../lib/showcase.ts')
  const { placeKind, writePlaceRecord } = await import('../lib/hosting/place.mjs')
  const head = (h) => (name) => h[name] ?? null
  const TUNNEL = 'four-random-words-here.trycloudflare.com'
  // [Host, the computer's answer, the server's answer] — the computer keeps the owner's trade of 243, the server gives no identity.
  const table = [[TUNNEL, true, false], ['203.0.113.7', true, false], ['[2001:db8::1]:80', true, false], ['example.org', false, false],
    ['fractera.ai', false, false], ['localhost:24680', false, false]]
  t('741-3: a tunnel name or a bare IP is a temporary address on a computer and a forgery on a server', () => {
    for (const [host, home, server] of table) {
      const name = requestHostname(head({ host }))
      assert.equal(temporaryFor('home', name, isTemporaryHostname), home, `home ${host}`)
      assert.equal(temporaryFor('server', name, isTemporaryHostname), server, `server ${host}`)
    }
  })
  t('741-3: the showcase needs BOTH — the node configured as fractera.ai and the request by that name', () => {
    const name = (host, xfh) => requestHostname(head({ host, ...(xfh ? { 'x-forwarded-host': xfh } : {}) }))
    assert.equal(showcaseFor('https://fractera.ai', name('fractera.ai'), isShowcaseOrigin, isShowcaseHostname), true)
    assert.equal(showcaseFor('https://fractera.ai/', name('FRACTERA.AI:443'), isShowcaseOrigin, isShowcaseHostname), true)
    // negative: the name alone on a guest node (measured live on 2026-11-14 as all roles) — now nothing
    assert.equal(showcaseFor('https://throughsongs.com', name('fractera.ai'), isShowcaseOrigin, isShowcaseHostname), false)
    assert.equal(showcaseFor('', name('nobody', 'fractera.ai'), isShowcaseOrigin, isShowcaseHostname), false)
    // negative: the showcase node reached by another name is not the showcase
    assert.equal(showcaseFor('https://fractera.ai', name('www.fractera.ai'), isShowcaseOrigin, isShowcaseHostname), false)
  })
  t('741-3: the request path asks the record first; a foreign record falls back to the launch\'s mark and the measurement', () => {
    const srv = fixture({ services: SERVICES })
    writePlaceRecord(srv, 'server', 'dedicated-server', { machine: null })
    assert.equal(placeKind(srv), 'server')
    const moved = fixture({ services: SERVICES, server: { phase: 'live' } })
    writePlaceRecord(moved, 'home', 'launch', { machine: 'ffffffffffffffff' })
    assert.equal(placeKind(moved), 'server', 'a foreign record is skipped; the launch\'s mark stands')
  })
}

console.log('741-4 a server never opens a quick tunnel')
{
  const { tunnelAllowed } = await import('../lib/hosting/place.mjs')
  t('741-4: the start opens a tunnel only on a computer without its own domain and not after the person took the site off', () => {
    assert.equal(tunnelAllowed({ kind: 'home' }), true)
    assert.equal(tunnelAllowed({ kind: 'home', unpublished: true }), false, '371-1 kept')
    assert.equal(tunnelAllowed({ kind: 'home', ownDomain: 'example.org' }), false)
    assert.equal(tunnelAllowed({ kind: 'server' }), false, 'a server — never, whatever tunnel.json says')
    assert.equal(tunnelAllowed({ kind: 'server', unpublished: false }), false)
  })
  t('741-4: serve:publish refuses on a server BEFORE it writes logs/tunnel.json; the new-address door refuses there too', () => {
    const serve = readFileSync(new URL('./serve.mjs', import.meta.url), 'utf8')
    const body = serve.slice(serve.indexOf('async function publish('))
    assert.ok(body.indexOf("placeKind(root) === 'server'") > 0, 'publish asks the place')
    assert.ok(body.indexOf("placeKind(root) === 'server'") < body.indexOf('writeFileSync('), 'the refusal comes before any write')
    assert.ok(serve.includes('tunnelAllowed({ kind: placeKind(root)'), 'the start asks the same rule')
    const door = readFileSync(new URL('../app/api/domain/new-address/route.ts', import.meta.url), 'utf8')
    assert.ok(door.indexOf('placeKind(ROOT) === "server"') < door.indexOf('await publishNew()'), 'the door refuses before it publishes')
  })
}

console.log('743-1 the machine signs what the machine does (D38)')
{
  const { machineEnv, machineArgs, MACHINE } = await import('../lib/deploy/git-identity.mjs')
  const base = mkdtempSync(join(tmpdir(), 'identity-'))
  roots.push(base)
  const emptyHome = join(base, 'home')
  mkdirSync(emptyHome)
  // Nobody's identity: no global or system config, and no guessing from the user and the host name (the server's failure class).
  const bare = { PATH: process.env.PATH, HOME: emptyHome, XDG_CONFIG_HOME: emptyHome, GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'user.useConfigOnly', GIT_CONFIG_VALUE_0: 'true' }
  const setup = { ...bare, GIT_AUTHOR_NAME: 'Setup', GIT_AUTHOR_EMAIL: 'setup@test.invalid', GIT_COMMITTER_NAME: 'Setup', GIT_COMMITTER_EMAIL: 'setup@test.invalid' }
  const g = (cwd, env, ...a) => spawnSync('git', a, { cwd, env, encoding: 'utf8' })
  const fork = join(base, 'fork')
  mkdirSync(fork)
  g(fork, setup, 'init', '-q', '-b', 'main')
  writeFileSync(join(fork, 'a.txt'), 'a\n'); g(fork, setup, 'add', '.'); g(fork, setup, 'commit', '-q', '-m', 'a')
  const node = join(base, 'node')
  g(base, setup, 'clone', '-q', fork, node)
  writeFileSync(join(node, 'letter.md'), 'the node keeps its own letter\n'); g(node, setup, 'add', '.'); g(node, setup, 'commit', '-q', '-m', 'letter')
  writeFileSync(join(fork, 'b.txt'), 'b\n'); g(fork, setup, 'add', '.'); g(fork, setup, 'commit', '-q', '-m', 'b')
  g(node, bare, 'fetch', '-q', 'origin')
  t('741-8 negative: without an identity the merge over the node\'s own commit fails — the test server\'s rollback, reproduced', () => {
    const r = g(node, bare, 'merge', '--no-edit', 'origin/main')
    assert.notEqual(r.status, 0)
    assert.match(r.stderr + r.stdout, /identity|who you are|auto-detection is disabled/i)
    g(node, bare, 'merge', '--abort')
  })
  t('743-1: with the machine\'s env the same merge succeeds, authored and committed «Fractera node <node@fractera.invalid>»', () => {
    assert.equal(machineEnv().GIT_COMMITTER_EMAIL, MACHINE.email)
    const r = g(node, { ...bare, ...machineEnv() }, 'merge', '--no-edit', 'origin/main')
    assert.equal(r.status, 0, r.stderr)
    assert.equal(g(node, bare, 'log', '-1', '--format=%an <%ae> / %cn <%ce>').stdout.trim(), 'Fractera node <node@fractera.invalid> / Fractera node <node@fractera.invalid>')
  })
  t('743-1 (D38): a configured identity does not change a machine commit; a plain commit by hand keeps the person\'s', () => {
    g(node, bare, 'config', 'user.name', 'Owner Of This Node')
    g(node, bare, 'config', 'user.email', 'owner@example.invalid')
    writeFileSync(join(node, 'c.txt'), 'c\n'); g(node, bare, 'add', 'c.txt')
    assert.equal(g(node, bare, ...machineArgs(), 'commit', '-q', '-m', 'machine').status, 0)
    assert.equal(g(node, bare, 'log', '-1', '--format=%an <%ae>').stdout.trim(), 'Fractera node <node@fractera.invalid>')
    writeFileSync(join(node, 'd.txt'), 'd\n'); g(node, bare, 'add', 'd.txt')
    assert.equal(g(node, bare, 'commit', '-q', '-m', 'by hand').status, 0)
    assert.equal(g(node, bare, 'log', '-1', '--format=%an <%ae>').stdout.trim(), 'Owner Of This Node <owner@example.invalid>')
  })
}

console.log('741-6 the servers this computer launched (D36)')
{
  const { markLaunched, readLaunched } = await import('../lib/hosting/launched.mjs')
  t('741-6: a live server is remembered by its IP and domain only; invalid values are never written; newest first', () => {
    const root = fixture({ services: SERVICES })
    assert.deepEqual(readLaunched(root), [])
    assert.equal(markLaunched(root, { ip: '203.0.113.7', domain: 'example.org' }), true)
    assert.equal(markLaunched(root, { ip: 'not-an-ip', domain: 'example.org' }), false)
    assert.equal(markLaunched(root, { ip: '203.0.113.8', domain: 'bad domain' }), false)
    const list = readLaunched(root)
    assert.deepEqual(list.map((l) => [l.ip, l.domain]), [['203.0.113.7', 'example.org']])
    const raw = readFileSync(join(root, 'data', 'node', 'server', 'launched.json'), 'utf8')
    assert.ok(!/password|token|key/i.test(raw), 'nothing but the address and the time')
  })
}

console.log('737-15 the names before the move')
{
  const { nginxSite } = await import('../lib/hosting/nginx.mjs')
  const dom = await import('../lib/hosting/server-domain.mjs')
  const table = { zone: 'example.org', corePort: 24680, rows: [{ host: 'example.org', service: 'root', port: 24683, redirectTo: null }] }
  const certs = { 'example.org': { fullchain: '/etc/letsencrypt/live/example.org/fullchain.pem', privkey: '/etc/letsencrypt/live/example.org/privkey.pem' } }
  t('before the move every name answers 503 on 80 and 443 with the ACME path open; after it the name serves the node', () => {
    const held = nginxSite({ table, certs, live: false })
    const site = held.slice(held.indexOf('# example.org'))
    assert.ok(!site.includes('proxy_pass'), 'a held name must not reach the rehearsal node')
    assert.equal((site.match(/return 503/g) ?? []).length, 2)
    assert.ok(site.includes('/.well-known/acme-challenge/'))
    assert.ok(nginxSite({ table, certs, live: true }).includes('proxy_pass http://127.0.0.1:24683'))
  })
  t('readiness: a name pointing here without a certificate waits; one on the tunnel or elsewhere does not hold the move', () => {
    const r = dom.readiness({ zone: 'example.org', rows: [
      { host: 'example.org', dns: 'ok', cert: 'ok' }, { host: 'auth.example.org', dns: 'ok', cert: 'missing' },
      { host: 'data.example.org', dns: 'elsewhere', cert: 'missing' }, { host: 'www.example.org', dns: 'missing', cert: 'missing' }] })
    assert.deepEqual(r.waiting, ['auth.example.org'])
    assert.deepEqual(r.elsewhere, ['data.example.org'])
    assert.deepEqual(r.unknown, ['www.example.org'])
  })
}

console.log('737-19 the domain ladder: detection, record names, DNS only')
{
  const det = await import('../lib/hosting/domain-detect.mjs')
  // A fake internet: DoH answers by «name type» and resolver, one registry, one site. Recorded from the live probe of 2026-11-13.
  const fakeNet = (zones) => async (url) => {
    const u = new URL(url)
    const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body, text: async () => JSON.stringify(body) })
    if (u.hostname === 'data.iana.org') return json({ services: [[['dev'], ['https://pubapi.registry.google/rdap/']]] })
    if (u.hostname === 'pubapi.registry.google') return json({ entities: [{ roles: ['registrar'], vcardArray: ['vcard', [['fn', {}, 'text', 'Porkbun LLC']]] }], events: [{ eventAction: 'expiration', eventDate: '2027-06-13T10:50:14Z' }] })
    if (u.pathname === '/' && !u.searchParams.has('name')) return { ok: true, status: 200, text: async () => '<html><title>Live &amp; well</title></html>' }
    const name = u.searchParams.get('name')
    const type = u.searchParams.get('type')
    const which = u.hostname === 'dns.google' ? 'google' : 'cf'
    const z = zones[which]?.[`${name} ${type}`] ?? zones.any?.[`${name} ${type}`]
    return json(z ?? { Status: 3, Answer: [], Authority: [{ name: 'aifa.dev.', type: 6, data: 'jaxson.ns.cloudflare.com. dns.cloudflare.com.' }] })
  }
  const ns = (a, b) => ({ Status: 0, Answer: [{ name: 'aifa.dev.', type: 2, TTL: 86400, data: `${a}.` }, { name: 'aifa.dev.', type: 2, TTL: 86400, data: `${b}.` }] })
  const base = {
    'aifa.dev SOA': { Status: 0, Answer: [{ name: 'aifa.dev.', type: 6, data: 'jaxson.ns.cloudflare.com. dns.cloudflare.com. 1 2 3 4 5' }] },
    'aifa.dev A': { Status: 0, Answer: [{ name: 'aifa.dev.', type: 1, TTL: 300, data: '188.114.96.5' }] },
    'aifa.dev MX': { Status: 0, Answer: [] }, 'aifa.dev TXT': { Status: 0, Answer: [] }, 'aifa.dev DS': { Status: 0, Answer: [] },
  }
  await ta('detect: an apex on Cloudflare behind the proxy — the registrar from the registry, the live site named', async () => {
    const d = await det.detectDomain('aifa.dev', { ip: '203.0.113.7', fetchImpl: fakeNet({ any: { ...base, 'aifa.dev NS': ns('jaxson.ns.cloudflare.com', 'kehlani.ns.cloudflare.com') } }) })
    assert.equal(d.zone, 'aifa.dev'); assert.equal(d.sub, ''); assert.equal(d.dnsHost, 'cloudflare'); assert.equal(d.aKind, 'cloudflare')
    assert.equal(d.registrar, 'Porkbun LLC'); assert.equal(d.nsTtl, 86400); assert.equal(d.changing, false)
    assert.equal(d.site?.title, 'Live & well')
  })
  await ta('detect: a subdomain belongs to its zone (SOA of the authority); nothing answers on it → no site', async () => {
    const d = await det.detectDomain('node.aifa.dev', { ip: '203.0.113.7', fetchImpl: fakeNet({ any: { ...base, 'aifa.dev NS': ns('jaxson.ns.cloudflare.com', 'kehlani.ns.cloudflare.com'), 'node.aifa.dev A': { Status: 3, Answer: [] } } }) })
    assert.equal(d.zone, 'aifa.dev'); assert.equal(d.sub, 'node'); assert.equal(d.aKind, 'none'); assert.equal(d.site, null)
  })
  await ta('detect: two resolvers disagree on the name servers → «changing»; the server\'s own IP → «server»; DNS elsewhere → «other»', async () => {
    const d = await det.detectDomain('aifa.dev', { ip: '203.0.113.7', fetchImpl: fakeNet({
      cf: { ...base, 'aifa.dev NS': ns('curitiba.ns.porkbun.com', 'fortaleza.ns.porkbun.com'), 'aifa.dev A': { Status: 0, Answer: [{ name: 'aifa.dev.', type: 1, data: '203.0.113.7' }] } },
      google: { ...base, 'aifa.dev NS': ns('jaxson.ns.cloudflare.com', 'kehlani.ns.cloudflare.com') },
    }) })
    assert.equal(d.changing, true); assert.equal(d.aKind, 'server'); assert.equal(d.dnsHost, 'other'); assert.equal(d.site, null)
  })
  await ta('negative: a TLD without RDAP and silent resolvers → unknown fields, never a guess', async () => {
    const d = await det.detectDomain('example.ru', { ip: '203.0.113.7', fetchImpl: async () => { throw new Error('offline') } })
    assert.equal(d.registrar, null); assert.equal(d.dnsHost, 'none'); assert.equal(d.aKind, 'unknown')
  })
  t('Cloudflare ranges: 188.114.96.5 inside, the server and a neighbour outside', () => {
    assert.equal(det.inRanges('188.114.96.5'), true); assert.equal(det.inRanges('104.21.26.12'), true)
    assert.equal(det.inRanges('213.199.61.7'), false); assert.equal(det.inRanges('188.114.112.1'), false)
  })
  const { dnsRecords } = await import('../lib/hosting/hostnames.mjs')
  const rows = (zone) => [{ host: zone, zone, label: '@', kind: 'apex', optional: false }, { host: `auth.${zone}`, zone, label: 'auth', kind: 'auth', optional: false }]
  t('record names: an apex → @ and *; a subdomain base → node, auth.node and *.node inside its zone', () => {
    const apex = dnsRecords({ zone: 'aifa.dev', rows: rows('aifa.dev') }, '1.2.3.4', 'aifa.dev')[0]
    assert.deepEqual([apex.zone, apex.records.map((r) => r.name), apex.wildcard.name], ['aifa.dev', ['@', 'auth'], '*'])
    const sub = dnsRecords({ zone: 'node.aifa.dev', rows: rows('node.aifa.dev') }, '1.2.3.4', 'aifa.dev')[0]
    assert.deepEqual([sub.zone, sub.records.map((r) => r.name), sub.wildcard.name], ['aifa.dev', ['node', 'auth.node'], '*.node'])
    // Negative: without the zone the old labels stay (a subdomain base would get «@» — what a registrar of aifa.dev would read as aifa.dev).
    assert.equal(dnsRecords({ zone: 'node.aifa.dev', rows: rows('node.aifa.dev') }, '1.2.3.4')[0].records[0].name, '@')
  })
  t('DNS only: the server\'s records are written with proxied:false (737-19b); the tunnel record keeps its own rule', () => {
    const src = readFileSync(new URL('../lib/domain/cloudflare.ts', import.meta.url), 'utf8')
    const fn = src.slice(src.indexOf('export async function upsertServerRecord'), src.indexOf('\n}\n', src.indexOf('export async function upsertServerRecord')))
    assert.match(fn, /proxied: false, ttl: 1/)
    assert.doesNotMatch(fn, /proxied: true/)
  })
}

for (const r of roots) rmSync(r, { recursive: true, force: true })
console.log(`${passed} passed${process.exitCode ? ', FAILED' : ''}`)
