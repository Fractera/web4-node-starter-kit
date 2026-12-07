// Samples of the project's identity on the architect's pages (node step 883; Roma, Telegram 2573; the cause found by aifa.dev, 2026-12-06,
// Telegram 4216): the core asks CONFIG (found by `provides: project-settings`, never by an id) with its key, keeps the answer in
// data/node/project-settings.json, takes ONLY the identity of it (never `url`), keeps the old copy when CONFIG is silent, and subscribes
// its door /api/settings/changed. A scratch root and a stub CONFIG on the loopback; exit code 1 on any miss.
import { createServer } from 'node:http'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { identityOf, projectIdentity, pullProjectIdentity, subscribeCore, unsubscribeElement } from '../lib/web4-items/project-identity.mjs'

let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` — ${String(JSON.stringify(got)).slice(0, 400)}`}`); if (!ok) failed++ }

// 1. the identity and nothing else
const app = { short_name: 'AIFA', name: 'AIFA project', author: { name: 'AIFA' }, url: 'https://elsewhere.test', nav: { items: [] }, currency: 'EUR',
  seo: { titleTemplate: '%s | AIFA', robots: 'noindex', socialLinks: [{ network: 'x', url: 'https://x.com/aifa' }] }, og: { siteName: 'AIFA', type: 'article' },
  i18n: { name: { en: 'AIFA' }, 'nav.title': { en: 'no' } } }
const id = identityOf(app)
check('identity kept: names, author, title template, social links, site name, their translations', id.short_name === 'AIFA' && id.author?.name === 'AIFA' && id.seo?.titleTemplate === '%s | AIFA' && id.seo?.socialLinks?.length === 1 && id.og?.siteName === 'AIFA' && id.i18n?.name?.en === 'AIFA', id)
check('never the core\'s own address or a site\'s other settings (url, nav, currency, robots, og.type, other translations)', !('url' in id) && !('nav' in id) && !('currency' in id) && !('robots' in (id.seo ?? {})) && !('type' in (id.og ?? {})) && !('nav.title' in (id.i18n ?? {})), id)
check('no patch → nothing', JSON.stringify(identityOf(undefined)) === '{}')
// 922-2: the square tab icon travels with the logo — the core cuts its head icons from them
const marked = identityOf({ logo: '/api/media/l/file', iconMark: '/api/media/m/file', iconSet: { id: 'x' } })
check('the logo and the square mark kept, never a cut set of another space (iconSet)', marked.logo === '/api/media/l/file' && marked.iconMark === '/api/media/m/file' && !('iconSet' in marked), marked)

// 2. against a stub CONFIG
const root = mkdtempSync(join(tmpdir(), 'identity-'))
const seen = { key: [], tools: [], subscribe: null, unsubscribe: null }
let answer = { version: 'v1', patches: { app, platform: {}, design: {} }, catalog: null }
const server = createServer((req, res) => {
  let raw = ''
  req.on('data', (c) => { raw += c })
  req.on('end', () => {
    seen.key.push(req.headers['x-settings-key'])
    const { params } = JSON.parse(raw)
    seen.tools.push(params.name)
    if (params.name === 'subscribe') seen.subscribe = params.arguments
    if (params.name === 'unsubscribe') seen.unsubscribe = params.arguments
    const out = params.name === 'get_project_settings' ? answer : params.name === 'subscribe' ? { ok: true } : params.name === 'unsubscribe' ? { removed: 1 } : {}
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: JSON.stringify(out) }] } }))
  })
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const port = server.address().port
try {
  mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'), { recursive: true })
  const registry = { services: [{ id: 'cfg-x', kind: 'core', provides: ['project-settings'], port }] }
  writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify(registry))
  writeFileSync(join(root, '.env.local'), 'SETTINGS_SECRET=node-key-for-test\n')
  delete process.env.SETTINGS_SECRET

  check('before CONFIG ever answered: no identity (the core\'s own file stands)', projectIdentity(root) === null)
  const r = await pullProjectIdentity(root, { timeoutMs: 3000 })
  check('pulled from the element that provides project-settings, with the node key', r.ok && r.changed === true && r.version === 'v1' && seen.key.every((k) => k === 'node-key-for-test') && seen.tools.includes('get_project_settings'), { r, seen })
  const kept = projectIdentity(root)
  check('the copy gives the identity — and still no url', kept?.short_name === 'AIFA' && kept?.og?.siteName === 'AIFA' && !('url' in kept), kept)
  const again = await pullProjectIdentity(root, { timeoutMs: 3000 })
  check('the same answer again → unchanged', again.ok && again.changed === false, again)

  const s = await subscribeCore(root, 24680, { timeoutMs: 3000 })
  check('the core\'s door subscribed to CONFIG\'s signal', s.ok && seen.subscribe?.url === 'http://127.0.0.1:24680/api/settings/changed' && seen.subscribe?.who === 'core', { s, sub: seen.subscribe })

  // 922-3: a deleted element leaves CONFIG's list — the core says its id with the node key
  const u = await unsubscribeElement(root, 'bugjs', { timeoutMs: 3000 })
  check('deletion → CONFIG\'s unsubscribe {who: <the deleted id>} with the node key', u.ok && seen.unsubscribe?.who === 'bugjs' && seen.key.at(-1) === 'node-key-for-test', { u, un: seen.unsubscribe })
  const noId = await unsubscribeElement(root, '', { timeoutMs: 3000 })
  check('negative: no id → nothing is sent', !noId.ok && noId.reason === 'no-id' && seen.unsubscribe?.who === 'bugjs', noId)

  // 3. negative controls
  answer = { version: 'v2', patches: { app: {} } } // malformed: no platform, no design
  const bad = await pullProjectIdentity(root, { timeoutMs: 3000 })
  check('negative: a malformed answer is refused and the old copy stays', !bad.ok && projectIdentity(root)?.short_name === 'AIFA', { bad })
  server.close()
  await new Promise((r) => setTimeout(r, 50))
  const silent = await pullProjectIdentity(root, { timeoutMs: 1500 })
  check('negative: a silent CONFIG — refused with a reason, the old copy stays', !silent.ok && /unreachable/.test(silent.reason) && projectIdentity(root)?.short_name === 'AIFA', silent)
  writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: [{ id: 'root', kind: 'core', provides: ['site'], port }] }))
  const none = await pullProjectIdentity(root, { timeoutMs: 1500 })
  check('negative: no element provides project-settings → no-provider (never an element by its id)', !none.ok && none.reason === 'no-provider', none)
} finally {
  server.close()
  rmSync(root, { recursive: true, force: true })
}
console.log(failed ? `===PROJECT_IDENTITY_TEST_FAILED=== ${failed}` : '===PROJECT_IDENTITY_TEST_OK===')
process.exit(failed ? 1 : 0)
