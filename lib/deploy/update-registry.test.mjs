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
// 1.3.46 — what a person deleted never comes back. ✗ fractera.ai, 2026-12-22: an update brought a deleted element back.
const ROOT_SITE = { id: 'root', kind: 'user', birth: 'item-template', version: 'v0.3.325', port: 24683 }
const ids = (r) => r.services.map((s) => s.id)
t('the root site deleted here, in the fork then and now → stays deleted', () => {
  assert.deepEqual(ids(mergeRegistry({ services: [...fork.services, ROOT_SITE] }, node({}), [], { services: [...fork.services, ROOT_SITE] })), ['stripe', 'data'])
})
t('negative: the same entry the fork added after this node\'s last update → comes', () => {
  assert.deepEqual(ids(mergeRegistry({ services: [...fork.services, ROOT_SITE] }, node({}), [], fork)), ['stripe', 'data', 'root'])
})
t('negative: the last update not known → every entry of the fork is new, as before', () => {
  assert.deepEqual(ids(mergeRegistry({ services: [...fork.services, ROOT_SITE] }, node({}))), ['stripe', 'data', 'root'])
})
t('1032: who came with the last update and could not be installed is news again; somebody\'s born element never is', () => {
  const both = { services: [...fork.services, ROOT_SITE, { id: 'hrutb', kind: 'user', born: { from: 'custom' } }] }
  assert.deepEqual(ids(mergeRegistry(both, node({}), [], both, ['root', 'hrutb'])), ['stripe', 'data', 'root'])
})
t('a native missing here comes back even when the fork had it at the last update: nobody deletes a native on a node', () => {
  assert.deepEqual(ids(mergeRegistry(fork, { services: [node({}).services[1]] }, [], fork)), ['stripe', 'data'])
})
t('an element born on somebody\'s node, left in the fork\'s registry → never comes', () => {
  assert.deepEqual(ids(mergeRegistry({ services: [...fork.services, { id: 'hrutb', kind: 'user', born: { from: 'custom' } }] }, node({}), [], fork)), ['stripe', 'data'])
})
t('the root site that is here keeps its own state', () => {
  const mine = { ...ROOT_SITE, version: 'v0.3.1', port: 24999, born: { from: 'item-template', version: 'v0.3.1' } }
  assert.deepEqual(pick(mergeRegistry({ services: [...fork.services, ROOT_SITE] }, node({}, [mine]), [], fork), 'root'), { ...ROOT_SITE, port: 24999, born: mine.born })
})
// 1030 — «Почта» and «Браузер» come to servers whose people have elements of their own on those numbers
t('a new native on a port an element of this node holds → comes without a number; on a free one → with it', () => {
  const MAIL = { id: 'mail', kind: 'core', port: 24701, version: 'v0.2.0', keys: 'own' }, theirs = { services: [...fork.services, MAIL] }
  const held = mergeRegistry(theirs, node({}, [{ id: 'k1abc', kind: 'user', born: {}, port: 24701 }]), [], fork)
  assert.deepEqual(['port' in pick(held, 'mail'), pick(held, 'mail').keys, pick(held, 'k1abc').port], [false, 'own', 24701])
  assert.equal(pick(mergeRegistry(theirs, node({}), [], fork), 'mail').port, 24701)
})
console.log(`===UPDATE_REGISTRY_OK=== ${n} passed`)
