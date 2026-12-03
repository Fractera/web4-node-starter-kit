// FREE ELEMENTS AND THEIR ONE INVITATION (node step 894-2): `lib/node/invites.cjs` on a temporary root — deferral, one live code, the
// first person takes it and the code burns, a new code kills the old one, a refused grant gives the code back. No network, no node file.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const req = createRequire(import.meta.url)
const inv = req('../lib/node/invites.cjs')
let failed = 0
const test = async (name, fn) => { try { await fn(); console.log(`ok   ${name}`) } catch (e) { failed++; console.log(`FAIL ${name}\n     ${e?.stack ?? e}`) } }
const fresh = () => mkdtempSync(join(tmpdir(), 'invites-'))

await test('an element is free only after «Отложить»; it has no code until one is asked', () => {
  const root = fresh()
  assert.equal(inv.isFree(root, 'rediska'), false)
  assert.equal(inv.code(root, 'rediska').ok, false)
  assert.deepEqual(inv.free(root, 'rediska'), { ok: true })
  assert.equal(inv.isFree(root, 'rediska'), true)
  assert.deepEqual(inv.freeList(root), ['rediska'])
  const c = inv.code(root, 'rediska')
  assert.equal(c.ok, true)
  assert.match(c.code, /^[A-Za-z0-9_-]{22}$/)
  assert.equal(inv.code(root, 'rediska').code, c.code, 'the same live code until a new one is asked')
  assert.equal(statSync(inv.file(root)).mode & 0o777, 0o600)
  rmSync(root, { recursive: true, force: true })
})

await test('the first person takes it; the same QR again says «taken», never a second grant (negative control)', () => {
  const root = fresh()
  inv.free(root, 'rediska')
  const { code } = inv.code(root, 'rediska')
  assert.deepEqual(inv.byCode(root, code), { state: 'open', element: 'rediska' })
  assert.deepEqual(inv.take(root, code, 'anna@example.com'), { ok: true, element: 'rediska' })
  assert.deepEqual(inv.take(root, code, 'boris@example.com'), { ok: false, reason: 'taken' })
  assert.equal(inv.byCode(root, code).state, 'taken')
  assert.equal(inv.takenBy(root, 'rediska'), 'anna@example.com')
  assert.equal(inv.isFree(root, 'rediska'), false)
  assert.deepEqual(inv.free(root, 'rediska'), { ok: false, reason: 'taken' }, 'a taken element is not freed by a stray press')
  rmSync(root, { recursive: true, force: true })
})

await test('«Выпустить новую»: the old code (and its printed QR) is dead, the new one opens', () => {
  const root = fresh()
  inv.free(root, 'rediska')
  const old = inv.code(root, 'rediska').code
  const neu = inv.code(root, 'rediska', { fresh: true }).code
  assert.notEqual(old, neu)
  assert.equal(inv.byCode(root, old).state, 'unknown')
  assert.equal(inv.take(root, old, 'x@example.com').ok, false)
  assert.equal(inv.byCode(root, neu).state, 'open')
  rmSync(root, { recursive: true, force: true })
})

await test('a grant the sign-in refused gives the same code back; garbage codes open nothing', () => {
  const root = fresh()
  inv.free(root, 'rediska')
  const { code } = inv.code(root, 'rediska')
  inv.take(root, code, 'anna@example.com')
  assert.equal(inv.untake(root, 'rediska', code).ok, true)
  assert.equal(inv.byCode(root, code).state, 'open')
  for (const bad of ['', 'x', null, `${code}x`, '../../etc/passwd', code.toLowerCase() === code ? 'A'.repeat(22) : code.toLowerCase()]) assert.equal(inv.byCode(root, bad).state, 'unknown')
  assert.equal(inv.free(root, '../x').ok, false)
  rmSync(root, { recursive: true, force: true })
})

await test('free elements stay apart: one code opens only its own element', () => {
  const root = fresh()
  inv.free(root, 'a1'); inv.free(root, 'b2')
  const a = inv.code(root, 'a1').code
  const b = inv.code(root, 'b2').code
  assert.equal(inv.byCode(root, a).element, 'a1')
  assert.equal(inv.byCode(root, b).element, 'b2')
  inv.unfree(root, 'a1')
  assert.deepEqual(inv.freeList(root), ['b2'])
  assert.equal(inv.byCode(root, a).state, 'unknown')
  rmSync(root, { recursive: true, force: true })
})

// 904-1 (Roma 886): an app of its own is born FREE — no admin card, no bot card; part of the project keeps both; a native has none
await test('a newborn app of its own is free; part of the project gets the cards (negative control); a native gets nothing', () => {
  const { bornAs } = req('../lib/node/element-admin-ask.cjs')
  assert.equal(bornAs('own', false), 'free')
  assert.equal(bornAs('project', false), 'cards')
  assert.equal(bornAs('project', true), 'none')
  assert.equal(bornAs('own', true), 'none')
  const root = fresh()
  if (bornAs('own', false) === 'free') inv.free(root, 'l31ak')
  assert.equal(inv.isFree(root, 'l31ak'), true, 'invite works with no --free')
  assert.equal(inv.unfree(root, 'l31ak').was, true, '--mine: the architect keeps it')
  assert.equal(inv.isFree(root, 'l31ak'), false)
  rmSync(root, { recursive: true, force: true })
})

// 904-5 (Roma 3304): «Взять себе» — the free element is the architect's (its QR burns) and its cards are asked; a taken one refuses
await test('«Взять себе» takes a free element and burns its QR; a second press refuses (negative control)', async () => {
  const { takeElement } = req('../lib/node/element-admin-ask.cjs')
  const root = fresh()
  inv.free(root, 'l31ak')
  const { code } = inv.code(root, 'l31ak')
  const t = await takeElement(root, 'l31ak')
  assert.equal(t.ok, true)
  assert.equal(inv.isFree(root, 'l31ak'), false)
  assert.equal(inv.byCode(root, code).state, 'unknown', 'the old QR opens nothing')
  assert.deepEqual(await takeElement(root, 'l31ak'), { ok: false, reason: 'not-free' })
  rmSync(root, { recursive: true, force: true })
})

if (failed) { console.log(`\n${failed} failed`); process.exit(1) }
console.log('\n===INVITES_OK===')
