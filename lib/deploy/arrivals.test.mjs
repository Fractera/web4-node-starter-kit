// 1032, part 3: new elements come after the core (lib/deploy/arrivals.cjs) — its pure parts and its hand on the registry; the whole update with
// them runs on the stand (scripts/node-update.test.mjs, cases K to R). Run: node lib/deploy/arrivals.test.mjs
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const root = realpathSync(mkdtempSync(join(tmpdir(), 'arrivals-')))
process.env.PATH = root // no pm2 on this path: `leave` must not reach the machine's own
const arr = createRequire(import.meta.url)('./arrivals.cjs')
const REG = join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json')
const put = (f, body) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), typeof body === 'string' ? body : JSON.stringify(body)) }
const services = () => JSON.parse(readFileSync(REG, 'utf8')).services
let n = 0
const t = (name, run) => { run(); n++; console.log(`ok   ${name}`) }
const mail = { id: 'mail', kind: 'core', version: 'v1', port: 24701 }
const element = (id, example, env, { stamp = true } = {}) => {
  put(`WEB4-ITEMS/core/${id}/OWN-SERVICE-PROPS.json`, { id, name: id, env: { file: '.env.local', example: '.env.example' } })
  put(`WEB4-ITEMS/core/${id}/.env.example`, example); put(`WEB4-ITEMS/core/${id}/.env.local`, env)
  if (stamp) put(`WEB4-ITEMS/core/${id}/.install-stamp.json`, {})
}

try {
  t('split: what the node knows stays, the newcomers go apart; nothing new → nothing apart; a fresh node keeps all', () => {
    const merged = { _: 'note', services: [{ id: 'data', version: 'v2' }, mail] }
    assert.deepEqual(arr.split(merged, { services: [{ id: 'data', version: 'v1' }] }), { registry: { _: 'note', services: [{ id: 'data', version: 'v2' }] }, news: [mail] })
    assert.deepEqual(arr.split(merged, { services: [{ id: 'data' }, { id: 'mail' }] }).news, [])
    assert.deepEqual(arr.split(merged, null), { registry: merged, news: [] })
  })
  t('enter: once, into the registry as it is on the disk now; a port taken meanwhile is left to the installer', () => {
    put('WEB4-ITEMS-REGISTRY/web4-items.json', { services: [{ id: 'data', port: 24682 }, { id: 'born', kind: 'user', port: 24710 }] })
    arr.enter(root, mail); arr.enter(root, mail)
    assert.deepEqual(services().map((s) => [s.id, s.port]), [['data', 24682], ['born', 24710], ['mail', 24701]])
    arr.enter(root, { id: 'late', kind: 'core', port: 24710 })
    assert.equal('port' in services().find((s) => s.id === 'late'), false)
  })
  t('leave: its entry goes, and its folder only when this update made it', () => {
    put('WEB4-ITEMS/core/mail/package.json', {}); put('WEB4-ITEMS/core/late/package.json', {})
    arr.leave(root, { entry: mail, folder: false }); arr.leave(root, { entry: { id: 'late', kind: 'core' }, folder: true })
    assert.deepEqual(services().map((s) => s.id), ['data', 'born'])
    assert.equal(existsSync(join(root, 'WEB4-ITEMS/core/mail')), false); assert.equal(existsSync(join(root, 'WEB4-ITEMS/core/late')), true, 'a folder from before stays')
  })
  t('the address an element asks for: MAIL_URL and MAIL_SERVICE_URL, a dash in the id; never a secret or its own setting', () => {
    const example = '# kind: derived\nPORT=\nMAIL_URL=\nAI_BROWSER_SERVICE_URL=\n# kind: own\nMAIL_URL=\n# kind: secret\nAI_BROWSER_URL=\n'
    assert.deepEqual(arr.addressesIn(example, ['mail', 'ai-browser']), [{ id: 'mail', name: 'MAIL_URL' }, { id: 'ai-browser', name: 'AI_BROWSER_SERVICE_URL' }])
    assert.deepEqual(arr.addressesIn('AUTH_SERVICE_URL=\n', ['mail']), [])
  })
  t('askers: who names it and does not hold it yet; not who holds it, not one that was never installed here', () => {
    put('WEB4-ITEMS-REGISTRY/web4-items.json', { services: [mail, ...['empty', 'holds', 'other', 'bare'].map((id) => ({ id, kind: 'core' }))] })
    element('empty', 'MAIL_URL=\n', 'MAIL_URL=\n'); element('holds', 'MAIL_URL=\n', 'MAIL_URL=http://127.0.0.1:24701\n')
    element('other', 'GRAPH_URL=\n', ''); element('bare', 'MAIL_URL=\n', '', { stamp: false })
    assert.deepEqual(arr.askers(root, ['mail']), ['empty'])
  })
  t('neededBy: only the newcomers a silent element names', () => {
    const list = [{ entry: mail }, { entry: { id: 'graph' } }, { entry: { id: 'cards' } }]
    assert.deepEqual(arr.neededBy(root, ['empty', 'other'], list).map((a) => a.entry.id), ['mail', 'graph'])
    assert.deepEqual(arr.neededBy(root, [], list), [])
  })
  t('the room for one more element, with the margin of an update', () => {
    assert.equal(arr.room(root, { needMb: 1, marginMb: 1 }).ok, true)
    assert.equal(arr.room(root, { needMb: 1024 ** 3, marginMb: 1 }).ok, false)
  })
} finally { rmSync(root, { recursive: true, force: true }) }
console.log(`===ARRIVALS_OK=== ${n} passed`)
