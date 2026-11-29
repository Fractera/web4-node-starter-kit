// 868: a node update never moves the switch of an element this node knows. Run: npm run test:update-registry
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const { mergeRegistry } = createRequire(import.meta.url)('./update-registry.cjs')
const OFF = { reason: { en: 'Turn it on after you enter your Stripe keys', ru: 'Включите, когда введёте ключи Stripe' }, at: '2026-11-15T23:37:31.185Z', byDefault: true }
const fork = { _: 'note', services: [
  { id: 'stripe', kind: 'core', version: 'v2', repo: 'r', port: 24691, address: 'stripe', off: OFF },
  { id: 'data', kind: 'core', version: 'v2', port: 24682, fresh: 'a new field of Fractera' },
] }
const node = (stripe, more = []) => ({ services: [{ id: 'stripe', kind: 'core', version: 'v1', repo: 'r', port: 24999, address: 'pay', ...stripe }, { id: 'data', kind: 'core', version: 'v1', port: 24682 }, ...more] })
const pick = (r, id) => r.services.find((s) => s.id === id)
let n = 0
const t = (name, run) => { run(); n++; console.log(`ok   ${name}`) }

t('turned on by the person (no off, a chosen date) → stays on', () => {
  const s = pick(mergeRegistry(fork, node({ powerChosenAt: '2026-11-27T10:00:00.000Z' })), 'stripe')
  assert.equal('off' in s, false)
  assert.equal(s.powerChosenAt, '2026-11-27T10:00:00.000Z')
})
t('on, with no chosen date → stays on too', () => assert.equal('off' in pick(mergeRegistry(fork, node({})), 'stripe'), false))
t('turned off here → stays off with THIS node\'s reason and date', () => {
  const mine = { reason: 'the person turned it off', at: '2026-11-28T09:00:00.000Z' }
  assert.deepEqual(pick(mergeRegistry(fork, node({ off: mine, powerChosenAt: mine.at })), 'stripe').off, mine)
})
t('on at Fractera, off here → stays off', () => {
  const mine = { reason: 'rule', at: 'x', byRule: true }
  assert.deepEqual(pick(mergeRegistry({ services: [{ id: 'stripe', version: 'v2', powerChosenAt: 'theirs' }] }, node({ off: mine })), 'stripe'), { id: 'stripe', version: 'v2', port: 24999, address: 'pay', off: mine })
})
t('negative: an element this node does not know takes the fork\'s switch', () => assert.deepEqual(pick(mergeRegistry(fork, { services: [] }), 'stripe').off, OFF))
t('negative: a fresh node takes the fork\'s registry as it is', () => assert.equal(mergeRegistry(fork, null), fork))
t('the rest as before: the fork\'s version, the node\'s port and address, a new field of Fractera arrives', () => {
  const r = mergeRegistry(fork, node({}))
  assert.deepEqual([pick(r, 'stripe').version, pick(r, 'stripe').port, pick(r, 'stripe').address, pick(r, 'data').fresh, r._], ['v2', 24999, 'pay', 'a new field of Fractera', 'note'])
})
t('the node\'s own elements stay, a retired native leaves', () => {
  const r = mergeRegistry(fork, node({}, [{ id: 'k1abc', kind: 'user', born: {} }, { id: 'sections', kind: 'core' }]), ['sections'])
  assert.deepEqual(r.services.map((s) => s.id), ['stripe', 'data', 'k1abc'])
})
console.log(`===UPDATE_REGISTRY_OK=== ${n} passed`)
