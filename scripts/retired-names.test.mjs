// Node step 957: a renamed element's old names keep answering — 308 to the new name, the same path and query, CORS kept, until their date.
// ✗ 2026-12-12, fractera.ai: tiho3.fractera.ai and then designs.fractera.ai answered nothing right after each rename (Roma 871, «Сделай
// это» 875). `npm run test:retired-names`.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { activeRetired, readRetired, releaseRetired, retiredFor, retireName, sweepRetired, KEEP_DAYS } from '../lib/web4-items/retired-names.mjs'
import { nginxSite } from '../lib/hosting/nginx.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
let passed = 0
const ok = (c, what) => { assert.ok(c, what); passed++ }
const root = mkdtempSync(join(tmpdir(), 'retired957-'))
const T0 = Date.parse('2026-12-12T14:42:00Z'), DAY = 86_400_000
try {
  // the record: the first rename keeps the old name, the second re-points it at the newest
  const r1 = retireName(root, { id: 'tiho3', old: 'tiho3.fractera.ai', to: 'designs.fractera.ai', now: T0 })
  ok(r1 && r1.to === 'designs.fractera.ai' && Date.parse(r1.until) === T0 + KEEP_DAYS * DAY, `the old name redirects for ${KEEP_DAYS} days`)
  retireName(root, { id: 'tiho3', old: 'designs.fractera.ai', to: 'design.fractera.ai', now: T0 + DAY })
  const all = readRetired(root)
  ok(all['tiho3.fractera.ai'].to === 'design.fractera.ai' && all['designs.fractera.ai'].to === 'design.fractera.ai', 'every older name points at the newest — no chain of redirects')
  ok(!all['design.fractera.ai'], 'the present name is never its own redirect')
  retireName(root, { id: 'tiho3', old: 'design.fractera.ai', to: 'designs.fractera.ai', now: T0 + 2 * DAY })
  ok(!readRetired(root)['designs.fractera.ai'] && readRetired(root)['design.fractera.ai'].to === 'designs.fractera.ai', 'taking an old name back drops its redirect')
  ok(retireName(root, { id: 'x', old: 'a.b', to: 'a.b' }) === null && retireName(root, { id: 'x', old: 'not a host', to: 'y.fractera.ai' }) === null, 'nothing kept for the same name or a non-host')
  // the proxy's lookup: the host with a port and in capitals, a live record only
  ok(retiredFor(root, 'TIHO3.fractera.ai:443', T0 + 3 * DAY)?.to === 'designs.fractera.ai', 'the proxy finds the old name (port and case ignored)')
  ok(retiredFor(root, 'unknown.fractera.ai', T0) === null, 'negative: an unknown host is not redirected')
  ok(retiredFor(root, 'tiho3.fractera.ai', T0 + (KEEP_DAYS + 1) * DAY) === null, 'negative: after its date the old name redirects no more')
  // the end without a timer: the next writer drops what expired; «Освободить сейчас»
  const late = T0 + (KEEP_DAYS + 5) * DAY
  ok(Object.keys(activeRetired(root, late)).length === 0 && sweepRetired(root, late).length === 2 && Object.keys(readRetired(root)).length === 0, 'the sweep drops every expired name')
  retireName(root, { id: 'tiho3', old: 'tiho3.fractera.ai', to: 'design.fractera.ai', now: Date.now() })
  ok(releaseRetired(root, 'tiho3.fractera.ai')?.to === 'design.fractera.ai' && retiredFor(root, 'tiho3.fractera.ai') === null, '«release» frees the name at once')

  // nginx on a dedicated server: a retired row answers 308 with CORS, other redirects keep their 301
  const cert = (h) => ({ fullchain: `/etc/letsencrypt/live/${h}/fullchain.pem`, privkey: `/etc/letsencrypt/live/${h}/privkey.pem` })
  const rows = [{ host: 'designs.fractera.ai', service: null, port: null, redirectTo: 'design.fractera.ai', retired: true }, { host: 'www.fractera.ai', service: null, port: null, redirectTo: 'fractera.ai' }]
  const site = nginxSite({ table: { zone: 'fractera.ai', corePort: 24680, rows }, certs: { 'designs.fractera.ai': cert('designs.fractera.ai'), 'www.fractera.ai': cert('www.fractera.ai') }, live: true, generatedAt: 'x' })
  const part = site.slice(site.indexOf('# designs.fractera.ai'), site.indexOf('# www.fractera.ai'))
  ok(part.includes('return 308 https://design.fractera.ai$request_uri;') && part.includes('add_header Access-Control-Allow-Origin "*" always;') && part.includes('if ($request_method = OPTIONS) { return 204; }'), 'nginx: the old name → 308 with the path and query, CORS, a preflight answered')
  ok(/# www\.fractera\.ai[\s\S]*return 301 https:\/\/fractera\.ai\$request_uri;/.test(site) && !/# www\.fractera\.ai[\s\S]*return 308/.test(site), 'negative: www keeps its 301')

  // the wiring: the proxy redirects before anything else and lets files with an extension in only for it; both roads keep the old name
  const proxy = readFileSync(join(ROOT, 'proxy.ts'), 'utf8')
  ok(proxy.indexOf('const moved = retired(request);') < proxy.indexOf('chosen ??= choose();') && readFileSync(join(ROOT, 'proxy', 'retired.ts'), 'utf8').includes('status: 308') && proxy.includes('matcher: ["/((?!_next/static|_next/image).*)"]'), 'the proxy: the old name first, files with an extension included (index.json)')
  ok(/if \(\/\\\.\/\.test\(request\.nextUrl\.pathname\)\) return NextResponse\.next\(\);/.test(proxy), 'a file with an extension of a live name is served as before')
  const sub = readFileSync(join(ROOT, 'lib', 'web4-items', 'element-subdomain.ts'), 'utf8')
  ok(sub.includes('retireName(root, { id, old: h, to: newHost })') && sub.includes('retireName(process.cwd(), { id, old: `${from}.${zoneName}`, to: newHost })'), 'both roads write the old name instead of dropping it')
  ok(!/for \(const h of oldHosts\) \{\s*const del = await deleteTunnelRecord/.test(sub), 'negative: the tunnel road no longer deletes every old record at once')
  ok(readFileSync(join(ROOT, 'lib', 'hosting', 'hostnames.mjs'), 'utf8').includes("kind: 'retired', service: null, port: null, redirectTo: r.to, retired: true, optional: true"), 'the server\'s names carry the retired rows (optional: the final check never waits)')
  ok(readFileSync(join(ROOT, 'lib', 'web4-items', 'element-address.ts'), 'utf8').includes('r.id !== forId)) return true'), 'another element\'s live old name is taken; its own may come back')
} finally { rmSync(root, { recursive: true, force: true }) }
console.log(`===RETIRED_NAMES_OK=== ${passed} checks: a renamed element's old name answers 308 to the new one until its date`)
