// TESTS OF THE PAGES A SERVER SHOWS FOR A SILENT ELEMENT (node step 982). `npm run test:server-pages`.
// A small living element answers on loopback; the collector, the store and the generated nginx are the real ones. With a real nginx on this
// machine (`NGINX_BIN=<path>` or `nginx` in PATH) the generated file is also RUN: element on → off → on.
import assert from 'node:assert/strict'
import { spawnSync, spawn } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { IMAGE_QUERY, collectPages, imageName, pickImages } from '../lib/web4-items/page-snapshot.mjs'
import { nginxSite } from '../lib/hosting/nginx.mjs'

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..')
const pages = createRequire(import.meta.url)('../lib/hosting/server-pages.cjs')
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.stack?.split('\n').slice(0, 4).join('\n    ')}`) } }
const root = realpathSync(mkdtempSync(join(tmpdir(), 'f-pages-')))
const put = (p, text) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), text) }
put('data/node/server.json', '{"phase":"live"}')
put('scripts/dedicated-server/updating.html', readFileSync(join(HERE, 'scripts/dedicated-server/updating.html'), 'utf8'))

// ── a living element ──
const dir = join(root, 'WEB4-ITEMS/user/shop')
put('WEB4-ITEMS/user/shop/.env.local', 'NEXT_PUBLIC_SUPPORTED_LANGUAGES=en,ru\n')
put('WEB4-ITEMS/user/shop/.next-a/static/chunks/a.js', 'DISK')
put('WEB4-ITEMS/user/shop/public/logo.svg', 'DISK')
put('secret.env', 'NODE_KEY=do-not-publish')
symlinkSync(join(root, 'secret.env'), join(dir, 'public', 'planted.txt'))
const html = (w, img = '') => `<html><head><link rel="alternate" hreflang="ru" href="https://shop.example.org/ru"></head><body>${w}${img}<img src="/logo.svg"></body></html>`
const IMG = '<img srcset="/_next/image?url=%2Fphoto.png&amp;w=640&amp;q=75 640w, /_next/image?url=%2Fphoto.png&amp;w=1200&amp;q=75 1200w, /_next/image?url=%2Fphoto.png&amp;w=3840&amp;q=75 3840w">'
const ANSWERS = {
  '/en': ['text/html', html('HOME EN', IMG)], '/ru': ['text/html', html('HOME RU')], '/en/admin': ['text/html', html('PRIVATE'), { 'cache-control': 'private, no-store' }],
  '/_next/static/chunks/a.js': ['application/javascript', 'console.log(1)'], '/logo.svg': ['image/svg+xml', '<svg/>'],
  '/sitemap.xml': ['application/xml', '<urlset><url><loc>https://old.example.org/en/admin</loc></url></urlset>'], '/llms-full.txt': ['text/plain', 'FULL'],
}
const asked = []
const live = createServer((q, r) => {
  asked.push(q.url)
  if (q.url === '/') { r.writeHead(307, { location: '/en' }); r.end(); return }
  if (q.url.startsWith('/_next/image?')) { r.writeHead(200, { 'content-type': 'image/webp' }); r.end(`WEBP ${new URL(q.url, 'http://x').searchParams.get('w')}`); return }
  if (q.method === 'POST') { r.writeHead(200); r.end('POSTED'); return }
  const a = ANSWERS[q.url]
  if (!a) { r.writeHead(404); r.end('no'); return }
  r.writeHead(200, { 'content-type': a[0], ...a[2] }); r.end(q.url.startsWith('/en') || q.url === '/ru' ? a[1].replace('HOME', asked.live ? 'LIVE' : 'HOME') : a[1])
})
const listen = (port = 0) => new Promise((ok) => live.listen(port, '127.0.0.1', () => ok(live.address().port)))
const port = await listen()
const stamp = { port, dist: '.next-a', version: '1.0.0+abc' }
let got = null

await t('the snapshot: every page, its language twin, the machine maps, the files — by the element\'s answers', async () => {
  got = await collectPages({ dir, stamp, port, hosts: ['shop.example.org'], overHttp: true, images: true, waitMs: 2000 })
  assert.ok(got.files.get('/en.html').includes('HOME EN') && got.files.get('/ru.html').includes('HOME RU'))
  assert.equal(got.redirects['/'], '/en')
  assert.equal(got.files.get('/_next/static/chunks/a.js').toString(), 'console.log(1)', 'the answer, not the disk')
  assert.equal(got.files.get('/llms-full.txt').toString(), 'FULL')
  assert.equal(got.images.get('i-%2Fphoto.png').toString(), 'WEBP 1200', 'one good size of a picture')
})
await t('negative: a page made for each visitor and a link planted in public/ never get into it', () => {
  assert.ok(!got.files.has('/en/admin.html'))
  assert.ok(![...got.files.values()].some((b) => b.includes('do-not-publish')) && !got.files.has('/planted.txt'))
  assert.ok(!asked.includes('/planted.txt'))
})
await t('the Cloudflare copy reads the same files from the disk, as before', async () => {
  rmSync(join(dir, 'public', 'planted.txt'))
  const cf = await collectPages({ dir, stamp, port, waitMs: 2000 })
  assert.equal(cf.files.get('/_next/static/chunks/a.js').toString(), 'DISK')
  assert.equal(cf.images.size, 0)
  assert.ok(!cf.files.has('/llms-full.txt'))
})
await t('a picture\'s name never holds a way out of its folder; nginx takes it by the same pattern', () => {
  assert.equal(imageName('url=%2Fa.png&w=640&q=75&dpl=x'), 'i-%2Fa.png')
  for (const bad of ['url=../../etc/passwd&w=1&q=1', 'url=/etc/passwd&w=1&q=1', 'url=..&q=1', 'w=1&url=a&q=1', `url=${'a'.repeat(300)}&w=1&q=1`]) assert.equal(imageName(bad), null, bad)
  const site = nginxSite({ table: { zone: 'example.org', corePort: 24680, rows: [] }, pagesRoot: '/home/f/n/data/pages' })
  assert.ok(site.includes(`"~${IMAGE_QUERY.source.replace('&w=([0-9]+)', '&w=[0-9]+')}" $1;`), 'the two patterns are twins')
  assert.equal(pickImages(['/_next/image?url=a&w=1920&q=75 /_next/image?url=a&w=3840&q=75']).get('i-a').w, 1920)
})
await t('the store: whole, readable by nginx, `/` shows its page; a second copy replaces the first', () => {
  assert.equal(pages.publish(root, 'shop', { files: new Map([['/old.html', Buffer.from('x')]]) }).ok, true)
  const r = pages.publish(root, 'shop', { ...got, version: stamp.version })
  assert.ok(r.ok && r.images === 1)
  const site = join(root, 'data/pages/shop/site')
  assert.ok(!existsSync(join(site, 'old.html')) && !existsSync(join(root, 'data/pages/.shop.old')))
  assert.ok(readFileSync(join(site, 'index.html'), 'utf8').includes('HOME EN'))
  assert.equal(statSync(join(site, 'en.html')).mode & 0o777, 0o644)
  assert.equal(statSync(join(site, '_next/static')).mode & 0o777, 0o755)
  assert.equal(pages.state(root, 'shop').version, '1.0.0+abc')
})
await t('negative: a climbing name is not written, a full disk keeps the previous copy, a bad id is refused', () => {
  const files = new Map([['/../../../out.html', Buffer.from('x')], ['/en.html', Buffer.from('y')]])
  assert.equal(pages.publish(root, 'other', { files }).files, 1)
  assert.ok(!existsSync(join(root, 'out.html')) && !existsSync(join(root, 'data/out.html')))
  assert.deepEqual(pages.publish(root, 'shop', { files }, { free: () => 1024 }).reason, 'no-space')
  assert.equal(pages.state(root, 'shop').version, '1.0.0+abc')
  assert.throws(() => pages.publish(root, '../x', { files }))
})
await t('at a start: the words of who is off, the rights the walls closed, the gone and the closed elements away', () => {
  chmodSync(join(root, 'data/pages/shop/site/en.html'), 0o600)
  put('data/pages/gone/site/en.html', 'x'); put('data/pages/shut/site/en.html', 'x')
  pages.sync(root, [{ id: 'shop', off: { reason: 'x' } }, { id: 'nap', off: { reason: 'x', byRule: true } }, { id: 'born', off: { reason: 'x', byDefault: true, asleep: true } }, { id: 'shut' }, { id: 'up' }], (e) => e.id === 'shut')
  assert.equal(statSync(join(root, 'data/pages/shop/site/en.html')).mode & 0o777, 0o644)
  for (const gone of ['gone', 'shut', 'other']) assert.ok(!existsSync(join(root, 'data/pages', gone)), gone)
  assert.ok(existsSync(join(root, 'data/pages/.off/shop.html')))
  for (const no of ['nap', 'born', 'shut', 'up']) assert.ok(!existsSync(join(root, `data/pages/.off/${no}.html`)), `${no} is not switched off by a person`)
  const off = readFileSync(join(root, 'data/pages/.off/shop.html'), 'utf8')
  assert.ok(off.includes('Сайт временно выключен') && !off.includes('http-equiv="refresh"') && !/обновляется|updating<|few minutes/.test(off))
})
await t('a computer keeps nothing: the phase decides', () => {
  assert.equal(pages.onServer(root), true)
  assert.equal(pages.onServer(join(root, 'WEB4-ITEMS')), false)
})

const row = { host: 'shop.example.org', service: 'shop', port, redirectTo: null }
const core = { host: 'architect.example.org', service: 'core', port: 24680, redirectTo: null }
const certs = Object.fromEntries([row, core].map((r) => [r.host, { fullchain: `/c/${r.host}.pem`, privkey: `/c/${r.host}.key` }]))
const table = { zone: 'example.org', corePort: 24680, rows: [row, core] }
await t('nginx: an element falls back to its pages, the core to «updating» as before; without a pages folder nothing changes', () => {
  const site = nginxSite({ table, certs, pagesRoot: join(root, 'data/pages'), generatedAt: 'x' })
  const [shop, architect] = ['shop', 'architect'].map((n) => site.slice(site.indexOf(`# ${n}.example.org`)).split('\n# ')[0])
  assert.ok(shop.includes('error_page 502 504 = @pages;') && shop.includes('/data/pages/shop/site;'))
  assert.ok(architect.includes('error_page 502 504 =503 /.fractera-updating.html;') && !architect.includes('@pages'))
  const plain = nginxSite({ table, certs, generatedAt: 'x' })
  assert.ok(!/@pages|fractera_ask|recursive_error_pages/.test(plain))
  assert.throws(() => nginxSite({ table, certs, pagesRoot: '/x; include /etc/passwd' }))
})

// ── the generated file in a real nginx ──
const bin = process.env.NGINX_BIN || (spawnSync('nginx', ['-v']).error ? null : 'nginx')
if (!bin) console.log('  – no nginx on this machine: the generated file was read, not run (NGINX_BIN=<path>)')
else {
  const free = () => new Promise((ok) => { const s = createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)) }) })
  const at = await free()
  // the same text, only the wrapper differs: plain HTTP on a loopback port instead of 443 with a certificate, the maintenance folder here
  put('maint/.fractera-updating.html', readFileSync(join(HERE, 'scripts/dedicated-server/updating.html'), 'utf8'))
  const text = nginxSite({ table: { ...table, rows: [row] }, certs, pagesRoot: join(root, 'data/pages'), ipv6: false, generatedAt: 'x' })
  const maps = text.split('\n').filter((l) => l.startsWith('map ')).join('\n')
  const own = text.split('\nserver {').find((b) => b.includes('listen 443 ssl http2;') && b.includes('server_name shop.example.org;'))
  const body = own.slice(0, own.indexOf('\n}')).replace(/^\s*(listen|ssl_\w+|if \(\$host).*$/gm, '').replaceAll('/var/www/fractera-maint', join(root, 'maint'))
  put('ng/mime.types', 'types { text/html html; application/javascript js; image/svg+xml svg; application/xml xml; text/plain txt; }')
  put('ng/nginx.conf', `daemon off; master_process off; error_log ${root}/ng/error.log; pid ${root}/ng/pid;\nevents { worker_connections 64; }\nhttp {\ninclude ${root}/ng/mime.types; access_log off; client_body_temp_path ${root}/ng/b; proxy_temp_path ${root}/ng/p;\n${maps}\nserver { listen 127.0.0.1:${at};\n${body}\n}\n}\n`)
  const check = spawnSync(bin, ['-t', '-c', join(root, 'ng/nginx.conf'), '-p', join(root, 'ng')], { encoding: 'utf8' })
  await t('nginx itself accepts the file', () => assert.equal(check.status, 0, check.stderr))
  const run = spawn(bin, ['-c', join(root, 'ng/nginx.conf'), '-p', join(root, 'ng')], { stdio: 'ignore' })
  await new Promise((r) => setTimeout(r, 600))
  const ask = async (p, o = {}) => { const r = await fetch(`http://127.0.0.1:${at}${p}`, { redirect: 'manual', ...o }); return { s: r.status, type: r.headers.get('content-type') ?? '', copy: r.headers.get('x-fractera-copy'), retry: r.headers.get('retry-after'), body: await r.text() } }
  asked.live = true
  await t('on: the living element answers everything', async () => {
    assert.ok((await ask('/en')).body.includes('LIVE EN'))
    assert.equal((await ask('/api/x', { method: 'POST', body: 'a' })).body, 'POSTED')
    assert.equal((await ask('/en/none')).s, 404, 'its own 404 stays its own')
  })
  live.closeAllConnections(); await new Promise((r) => live.close(r))
  await t('off: the main page and the others are plain files with 200', async () => {
    for (const [p, word] of [['/', 'HOME EN'], ['/en', 'HOME EN'], ['/ru', 'HOME RU'], ['/ru/', 'HOME RU'], ['/ru?utm=1', 'HOME RU']]) {
      const r = await ask(p)
      assert.ok(r.s === 200 && r.body.includes(word) && r.type.startsWith('text/html') && r.copy === 'pages', `${p} ${r.s} ${r.type}`)
    }
    const js = await ask('/_next/static/chunks/a.js')
    assert.ok(js.s === 200 && js.type.startsWith('application/javascript') && js.body === 'console.log(1)')
    const pic = await ask('/_next/image?url=%2Fphoto.png&w=640&q=75')
    assert.ok(pic.s === 200 && pic.type === 'image/webp' && pic.body === 'WEBP 1200', `${pic.s} ${pic.type} ${pic.body}`)
    assert.equal((await ask('/en', { method: 'HEAD' })).s, 200)
  })
  await t('off: what needs the element says «switched off» with 503', async () => {
    for (const [p, o] of [['/api/me', {}], ['/en/admin', {}], ['/en', { method: 'POST', body: 'a' }]]) {
      const r = await ask(p, o)
      assert.ok(r.s === 503 && r.body.includes('Сайт временно выключен') && r.retry === '86400', `${p} ${r.s} ${r.body.slice(0, 80)}`)
    }
    const rsc = await ask('/en', { headers: { rsc: '1' } })
    assert.ok(rsc.s === 503 && !rsc.body.includes('HOME'))
    assert.equal((await ask('/en?_rsc=abc')).s, 503)
  })
  await t('negative: no way out of the copy', async () => {
    for (const p of ['/_next/image?url=../copy.json&w=1&q=1', '/_next/image?url=%2F..%2Fcopy.json&w=1&q=1', '/%2e%2e/copy.json', '/..%2fcopy.json', '/copy.json', '/.fractera-off.html']) {
      const r = await ask(p)
      assert.ok(r.s !== 200 && !r.body.includes('"pages"'), `${p} ${r.s}`)
    }
  })
  await t('a build of the node, not a person\'s «off»: the same pages, «updating» for the rest', async () => {
    pages.markOff(root, 'shop', false)
    assert.equal((await ask('/ru')).s, 200)
    const r = await ask('/api/me')
    assert.ok(r.s === 503 && r.body.includes('Сайт обновляется') && r.retry === '120')
  })
  await t('no copy at all: today\'s page', async () => {
    pages.remove(root, 'shop')
    const r = await ask('/ru')
    assert.ok(r.s === 503 && r.body.includes('Сайт обновляется'))
  })
  await listen(port)
  await t('on again: the living element at once', async () => assert.ok((await ask('/en')).body.includes('LIVE EN')))
  run.kill()
}
live.closeAllConnections(); live.close()
rmSync(root, { recursive: true, force: true })
console.log(process.exitCode ? `===SERVER_PAGES_FAILED=== ${passed} passed` : `===SERVER_PAGES_OK=== ${passed} passed${bin ? ', run in nginx' : ''}`)
