// Node step 903-1 (the fractera.ai report, Roma 3238): the loss sheet of an element — what its deletion takes, and LIVE (no agent may
// delete it). `node scripts/loss-sheet.test.mjs`.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const { lossSheet } = createRequire(import.meta.url)(join(ROOT, 'lib', 'web4-items', 'loss-sheet.cjs'))
let passed = 0
const t = (name, fn) => { try { fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const root = mkdtempSync(join(tmpdir(), 'loss-sheet-'))
mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'), { recursive: true })
writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: [
  { id: 'root', kind: 'user', address: 'root' },
  { id: 'lidt5', kind: 'user', address: 'store', provides: ['market'] },
  { id: 'z8asv', kind: 'user', address: 'test', provides: ['element-site'] },
  { id: 'shop1', kind: 'user', address: 'shop' },
] }))
mkdirSync(join(root, 'data', 'services', 'shop1', 'marketplace'), { recursive: true })
writeFileSync(join(root, 'data', 'services', 'shop1', 'marketplace', 'orders.db'), 'x')
mkdirSync(join(root, 'data', 'services', 'z8asv'), { recursive: true })
writeFileSync(join(root, 'data', 'services', 'z8asv', 'note.txt'), 'hello')

t('903-1 the node\'s root site is live', () => assert.equal(lossSheet(root, 'root').live, true))
t('903-1 an element other elements use is live, and the sheet names what it serves', () => {
  const s = lossSheet(root, 'lidt5'); assert.equal(s.live, true); assert.deepEqual(s.provides, ['market'])
})
t('903-1 an element with a database is live, and the sheet names the database', () => {
  const s = lossSheet(root, 'shop1'); assert.equal(s.live, true); assert.ok(s.databases.some((d) => d.endsWith('orders.db')))
})
t('903-1 an empty trial with only its template\'s own capabilities is NOT live — negative: the person can still delete what is truly empty', () => {
  const s = lossSheet(root, 'z8asv'); assert.equal(s.live, false); assert.deepEqual(s.why, [])
})
t('903-1 the fingerprint is stable while nothing changes, and changes with the sheet', () => {
  const a = lossSheet(root, 'shop1').fingerprint
  assert.equal(lossSheet(root, 'shop1').fingerprint, a)
  writeFileSync(join(root, 'data', 'services', 'shop1', 'users.sqlite'), 'y')
  assert.notEqual(lossSheet(root, 'shop1').fingerprint, a)
})

rmSync(root, { recursive: true, force: true })
console.log(process.exitCode ? `===LOSS_SHEET_FAILED=== ${passed} passed` : `===LOSS_SHEET_OK=== ${passed} passed`)
