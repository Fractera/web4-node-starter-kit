// node lib/a2a/relay-guard.test.mjs — node step 924: no Telegram flood from A2A calls.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { RELAY_LIMIT, relayAllowed, refusedAnonymous } from './relay-guard.mjs'

let n = 0
const t = (name, fn) => { fn(); n++; console.log(`  ✓ ${name}`) }
t('an anonymous refused call (no key) never reaches Telegram', () => {
  assert.equal(refusedAnonymous({ fromId: null, reason: 'UNAUTHENTICATED', httpStatus: 401 }), true)
  assert.equal(refusedAnonymous({ fromId: null, reason: null, httpStatus: 403 }), true)
})
t('negative: a call between two elements of the node, or an anonymous call that was answered, still does', () => {
  assert.equal(refusedAnonymous({ fromId: 'root', reason: 'UNAUTHENTICATED', httpStatus: 401 }), false)
  assert.equal(refusedAnonymous({ fromId: null, reason: null, httpStatus: 200 }), false)
})
t(`at most ${RELAY_LIMIT} relayed messages a minute per bot, then silence until the minute passes`, () => {
  const store = new Map()
  const at = 1_000_000
  for (let i = 0; i < RELAY_LIMIT; i++) assert.equal(relayAllowed('bot-a', at + i, store), true, `message ${i + 1}`)
  assert.equal(relayAllowed('bot-a', at + 100, store), false, 'one past the limit')
  assert.equal(relayAllowed('bot-b', at + 100, store), true, 'another bot has its own budget')
  assert.equal(relayAllowed('bot-a', at + 60_001, store), true, 'the next minute opens again')
})
t('31 refused calls in one second (13:46:07) would send nothing, 31 element calls at most the limit', () => {
  const store = new Map()
  let sent = 0
  for (let i = 0; i < 31; i++) if (!refusedAnonymous({ fromId: null, reason: 'UNAUTHENTICATED' }) && relayAllowed('bot', 5_000 + i, store)) sent++
  assert.equal(sent, 0)
  for (let i = 0; i < 31; i++) if (relayAllowed('bot', 9_000 + i, store)) sent++
  assert.equal(sent, RELAY_LIMIT)
})
t('the relay asks both rules before every send', () => {
  const src = readFileSync(new URL('./telegram-relay.ts', import.meta.url), 'utf8')
  assert.match(src, /if \(refusedAnonymous\(call\)\) return \{ sent, skipped: \["refused-anonymous"\] \}/)
  assert.match(src, /if \(!relayAllowed\(t\)\) \{ skipped\.push/)
})
t('924: the tunnel closes /api/a2a for every name, and never hands its own twins back as names', () => {
  const src = readFileSync(new URL('../domain/cloudflare.ts', import.meta.url), 'utf8')
  assert.match(src, /config: \{ ingress: ingressWithClosedA2a\(rules\.filter\(\(r\) => !\("path" in r\)\)\) \}/)
  assert.match(src, /!!x\.hostname && !\("path" in x\)/)
  const path = new RegExp(src.match(/CLOSED_A2A_PATH = "([^"]+)"/)[1])
  for (const p of ['/api/a2a', '/api/a2a/tasks/1', '//api//a2a']) assert.ok(path.test(p), p)
  for (const p of ['/api/a2ab', '/en/api/a2a', '/api/agents', '/.well-known/agent-card.json']) assert.ok(!path.test(p), p)
})
console.log(`relay-guard: ${n} passed`)
