// Node step 893-2: the notices the core's bot said are kept with their words until the person marks them «Понятно».
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const n = createRequire(import.meta.url)(join(ROOT, 'lib', 'node', 'notices.cjs'))
let passed = 0
const t = (name, fn) => { try { fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const tmp = mkdtempSync(join(tmpdir(), 'notices-'))

t('a reminder is kept with its words and shown open, newest first', () => {
  const a = n.add(tmp, { kind: 'reminder', from: 'dqtfc', who: 'Рома 2', text: 'Выпить воды' })
  const b = n.add(tmp, { kind: 'missed', from: 'a7v66', text: 'Утренний отчёт не запустился' })
  assert.match(a.id, /^[a-f0-9]{8}$/)
  assert.deepEqual(n.open(tmp).map((x) => x.id), [b.id, a.id])
  assert.equal(n.open(tmp)[1].text, 'Выпить воды')
})
t('«Понятно» marks it once and it leaves the carousel (negative: a second press, an unknown id → null)', () => {
  const [first] = n.open(tmp)
  assert.ok(n.seen(tmp, first.id))
  assert.equal(n.seen(tmp, first.id), null)
  assert.equal(n.seen(tmp, 'deadbeef'), null)
  assert.ok(!n.open(tmp).some((x) => x.id === first.id))
})
t('an element marks only its own notice', () => {
  const [own] = n.open(tmp)
  assert.equal(n.seen(tmp, own.id, { from: 'k9u76' }), null)
  assert.ok(n.seen(tmp, own.id, { from: own.from }))
})
t('account is an act with its own card, not a notice; load is kept until its action card exists; empty words are not kept', () => {
  assert.equal(n.add(tmp, { kind: 'account', from: 'build', text: 'x' }), null)
  assert.ok(n.add(tmp, { kind: 'load', from: 'build', text: 'усыпить cck60?' }))
  assert.equal(n.add(tmp, { kind: 'reminder', from: 'build', text: '   ' }), null)
})
t('only the last 50 are kept', () => {
  for (let i = 0; i < 60; i++) n.add(tmp, { kind: 'work', from: 'k9u76', text: `n${i}` })
  assert.equal(n.read(tmp).length, 50)
  assert.equal(n.open(tmp)[0].text, 'n59')
})

rmSync(tmp, { recursive: true, force: true })
console.log(process.exitCode ? `===NOTICES_FAILED=== ${passed} passed` : `===NOTICES_OK=== ${passed} passed`)
