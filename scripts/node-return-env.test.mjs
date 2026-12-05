// 904-7 (aifa.dev's report 2026-12-03, Roma 3374): a node update's return gives back the env file of an element whose props name none —
// vectors kept the new node key after a return while embeddings got the old one back, and answered 503. A temp root, no node file.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const req = createRequire(import.meta.url)
const ret = req('../lib/deploy/node-return.cjs')
let failed = 0
const test = (name, fn) => { try { fn(); console.log(`ok   ${name}`) } catch (e) { failed++; console.log(`FAIL ${name}\n     ${e?.stack ?? e}`) } }

test('an element with no env file in its props: its .env.local is recorded and comes back; one with none records nothing (negative control)', () => {
  const root = mkdtempSync(join(tmpdir(), 'node-return-env-'))
  mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'), { recursive: true })
  writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: [{ id: 'vectors', kind: 'core' }, { id: 'bare', kind: 'core' }] }))
  const dir = join(root, 'WEB4-ITEMS', 'core', 'vectors')
  mkdirSync(dir, { recursive: true })
  mkdirSync(join(root, 'WEB4-ITEMS', 'core', 'bare'), { recursive: true })
  writeFileSync(join(dir, '.env.local'), 'NODE_KEY=old\n')
  const before = ret.recordBefore(root, join(root, 'logs', 'node-update', 't'), { apps: {} }, null)
  const v = before.elements.find((e) => e.id === 'vectors')
  assert.equal(v.env?.name, '.env.local', 'recorded with no name in its props')
  assert.equal(before.elements.find((e) => e.id === 'bare').env, null, 'no env file — nothing recorded')
  writeFileSync(join(dir, '.env.local'), 'NODE_KEY=new\n')
  const r = ret.returnElement(root, v, [], () => {})
  assert.equal(readFileSync(join(dir, '.env.local'), 'utf8'), 'NODE_KEY=old\n', 'the old key is back')
  assert.ok(r.moved.includes('окружение'))
  rmSync(root, { recursive: true, force: true })
})

test('910-8 C: an element process the update started is started again from the restored files — delete + start, never restart', () => {
  const at = Date.parse('2026-12-05T08:00:00Z')
  const apps = {
    'fractera-svc-embeddings': { status: 'online', since: at + 60_000 },   // started by the update — kept the update's env
    'fractera-svc-vectors': { status: 'online', since: at - 60_000 },      // untouched since before the update
    'fractera-svc-auth': { status: 'online', since: at + 90_000 },         // the return itself just started it (moved)
    'fractera-web4': { status: 'online', since: at + 60_000 },             // the core — not an element
  }
  const calls = []
  const run = (root, args) => { calls.push(args.join(' ')); return { status: 0 } }
  const again = ret.freshAfterRecord('/nowhere', { at: new Date(at).toISOString() }, () => {}, ['auth'], { appsFn: () => apps, run })
  assert.deepEqual(again, ['fractera-svc-embeddings'])
  assert.deepEqual(calls, ['delete fractera-svc-embeddings', 'start ecosystem.config.cjs --only fractera-svc-embeddings'])
  assert.ok(!calls.some((c) => c.startsWith('restart')), 'never restart — it keeps the env pm2 holds')
  // negative control: without a record time nothing is touched
  assert.deepEqual(ret.freshAfterRecord('/nowhere', {}, () => {}, [], { appsFn: () => apps, run }), [])
})

if (failed) { console.log(`\n${failed} failed`); process.exit(1) }
console.log('\n===NODE_RETURN_ENV_OK===')
