// 944-1: why an agent stopped — five · week · inactive · none, the login, the plan, who stands together; null when the account works.
// A temporary root: no node file, no network, no `claude`.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const req = createRequire(import.meta.url)
const stop = req('../lib/agent-kit/claude-stop.cjs')
let failed = 0
const test = (name, fn) => { try { fn(); console.log(`ok   ${name}`) } catch (e) { failed++; console.log(`FAIL ${name}\n     ${e?.stack ?? e}`) } }

const NOW = Date.parse('2026-12-10T12:00:00Z')
function node() {
  const root = mkdtempSync(join(tmpdir(), 'claude-stop-'))
  mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'), { recursive: true })
  writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: [{ id: 'root', kind: 'user' }, { id: 'data', kind: 'core' }, { id: 'shop', kind: 'user' }] }))
  return root
}
const state = (root, login, rec) => { mkdirSync(join(root, 'data', 'node', 'claude-state'), { recursive: true }); writeFileSync(join(root, 'data', 'node', 'claude-state', `${login}.json`), JSON.stringify(rec)) }
const limits = (root, login, l) => { mkdirSync(join(root, 'data', 'node', 'limits'), { recursive: true }); writeFileSync(join(root, 'data', 'node', 'limits', `${login}.json`), JSON.stringify(l)) }
const own = (root, id, org) => { const d = join(root, 'data', 'services', id, 'claude'); mkdirSync(d, { recursive: true }); writeFileSync(join(d, '.claude.json'), JSON.stringify({ oauthAccount: { emailAddress: `${id}@x.io`, organizationType: org } })) }

test('a working account: null (negative)', () => {
  const root = node()
  assert.equal(stop.stopOf(root, 'build', { now: NOW }), null)
  assert.equal(stop.stopOf(root, 'shop', { now: NOW }), null)
  rmSync(root, { recursive: true, force: true })
})

test('the weekly window at 100 % → week, its reset; everyone on the node\'s login stands together, the main agent first', () => {
  const root = node()
  state(root, 'node', { state: 'limit', at: '2026-12-10T11:00:00Z', until: null })
  limits(root, 'node', { fiveHour: { used: 40, resetsAt: '2026-12-10T14:00:00Z' }, sevenDay: { used: 100, resetsAt: '2026-12-12T09:00:00Z' } })
  const s = stop.stopOf(root, 'root', { now: NOW })
  assert.equal(s.kind, 'week')
  assert.equal(s.until, '2026-12-12T09:00:00Z')
  assert.equal(s.login, 'node')
  assert.deepEqual(s.together, ['build', 'root', 'data', 'shop'])
  assert.equal(stop.stopOf(root, 'build', { now: NOW }).kind, 'week')
  rmSync(root, { recursive: true, force: true })
})

test('the 5-hour window at 100 % → five; a limit whose reset passed is no stop (negative)', () => {
  const root = node()
  state(root, 'node', { state: 'limit', at: '2026-12-10T11:00:00Z', until: null })
  limits(root, 'node', { fiveHour: { used: 100, resetsAt: '2026-12-10T14:00:00Z' }, sevenDay: { used: 60, resetsAt: '2026-12-12T09:00:00Z' } })
  assert.equal(stop.stopOf(root, 'build', { now: NOW }).kind, 'five')
  assert.equal(stop.stopOf(root, 'build', { now: Date.parse('2026-12-10T15:00:00Z') }), null)
  rmSync(root, { recursive: true, force: true })
})

test('no measure: a reset more than 5 hours away is the week, a nearer one the five', () => {
  const root = node()
  state(root, 'node', { state: 'limit', at: '2026-12-10T11:00:00Z', until: '2026-12-13T09:00:00Z' })
  assert.equal(stop.stopOf(root, 'build', { now: NOW }).kind, 'week')
  state(root, 'node', { state: 'limit', at: '2026-12-10T11:00:00Z', until: '2026-12-10T15:00:00Z' })
  assert.equal(stop.stopOf(root, 'build', { now: NOW }).kind, 'five')
  rmSync(root, { recursive: true, force: true })
})

test('an element on its own account: inactive, login own, its plan from its own file; nobody else stands with it', () => {
  const root = node()
  own(root, 'shop', 'claude_max')
  state(root, 'own-shop', { state: 'inactive', error: 'billing_error', at: '2026-12-10T11:00:00Z' })
  const s = stop.stopOf(root, 'shop', { now: NOW })
  assert.equal(s.kind, 'inactive')
  assert.equal(s.login, 'own')
  assert.equal(s.plan, 'max')
  assert.deepEqual(s.together, ['shop'])
  assert.equal(stop.stopOf(root, 'root', { now: NOW }), null, 'the node\'s login works — another element is untouched')
  assert.equal(stop.planOf(root, 'own-nobody'), null)
  rmSync(root, { recursive: true, force: true })
})

test('a plan word Claude has not got is never shown', () => {
  const root = node()
  own(root, 'shop', 'claude_galaxy')
  assert.equal(stop.planOf(root, 'own-shop'), null)
  rmSync(root, { recursive: true, force: true })
})

test('944-5: after a sign-in ends a stop, only the agents on that login with a live session come back', () => {
  const root = node()
  own(root, 'shop', 'claude_pro')
  const live = new Set(['build', 'data', 'shop'])
  const cur = (id) => (live.has(id) ? { id } : null)
  assert.deepEqual(stop.liveOn(root, 'node', cur), ['build', 'data'], 'shop runs on its own account — not the node\'s')
  assert.deepEqual(stop.liveOn(root, 'own-shop', cur), ['shop'])
  assert.deepEqual(stop.liveOn(root, 'node', () => null), [], 'nobody live — nobody restarted (negative)')
  rmSync(root, { recursive: true, force: true })
})

if (failed) { console.log(`\n${failed} failed`); process.exit(1) }
console.log('===CLAUDE_STOP_OK===')
