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

if (failed) { console.log(`\n${failed} failed`); process.exit(1) }
console.log('\n===NODE_RETURN_ENV_OK===')
