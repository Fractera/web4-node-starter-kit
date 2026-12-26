// 1015 — the Personal HQ hears that the Claude account of the browser was changed: once for one account, never for another login. Doors are stand-ins. Run: node --test lib/node/claude-moved.test.mjs
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

const moved = createRequire(import.meta.url)('./claude-moved.cjs')
const stand = (over = {}) => {
  const root = mkdtempSync(path.join(tmpdir(), 'moved-')), calls = []
  const io = { browser: () => 'chrome', loginOf: (_, id) => (id === 'own' ? 'own-own' : 'node'), hq: { read: () => ({ id: 'hq' }), call: async (_, id, body) => { calls.push([id, body]); return { status: 200, json: { ok: true } } } }, ...over }
  return { root, calls, io }
}

test('told once for one account; back to the former one — told again; no address is written or sent', async () => {
  const s = stand()
  assert.deepEqual(await moved.tell(s.root, 'build', 'a@example.com', s.io), { told: true })
  assert.deepEqual(await moved.tell(s.root, 'kub', 'A@example.com ', s.io), { told: false, why: 'no-email' })
  assert.deepEqual(await moved.tell(s.root, 'kub', 'A@example.com', s.io), { told: false, why: 'already' })
  assert.deepEqual(await moved.tell(s.root, 'build', 'b@example.com', s.io), { told: true })
  assert.deepEqual(await moved.tell(s.root, 'build', 'a@example.com', s.io), { told: true })
  assert.deepEqual(s.calls, Array(3).fill(['hq', { do: 'account' }]))
  assert.doesNotMatch(readFileSync(moved.fileOf(s.root), 'utf8'), /example/)
})

test('NEGATIVE: another login, no browser, no HQ → nobody is called; a silent HQ is told at the next moment', async () => {
  const s = stand()
  assert.equal((await moved.tell(s.root, 'own', 'a@example.com', s.io)).why, 'other-login')
  assert.equal((await moved.tell(s.root, 'build', 'a@example.com', { ...s.io, browser: () => null })).why, 'no-browser')
  assert.equal((await moved.tell(s.root, 'build', 'a@example.com', { ...s.io, hq: { ...s.io.hq, read: () => null } })).why, 'no-hq')
  assert.equal((await moved.tell(s.root, 'build', 'a@example.com', { ...s.io, hq: { ...s.io.hq, call: async () => null } })).why, 'silent')
  assert.deepEqual(s.calls, [])
  assert.equal((await moved.tell(s.root, 'build', 'a@example.com', s.io)).told, true)
})
