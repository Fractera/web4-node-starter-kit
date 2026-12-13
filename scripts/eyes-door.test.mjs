// 963-1: the eyes door's rules — an element looks only at paths of its own server, with the script's own options. No server, no browser.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const d = createRequire(import.meta.url)('../lib/node/eyes-door.cjs')
let passed = 0
const t = (name, fn) => { try { fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
t('963-1 own paths pass', () => { for (const p of ['/', '/en', '/ru/tg?open=ask:1', '/en/admin#x']) assert.equal(d.ownPath(p), p) })
t('963-1 negative: another address, a protocol-relative one, a climb, a userinfo, a backslash are refused', () => {
  for (const p of ['http://127.0.0.1:24681/en', '//evil.com/x', 'en', '/../x', '/a/..%2f', '/@127.0.0.1:24681', '/a\\b', ' /en', 42, null]) assert.equal(d.ownPath(p), null, String(p))
})
t('963-1 the script\'s own options pass with their values', () => {
  assert.deepEqual(d.cleanArgs(['--width', '390', '--dark', '--click', 'Меню', '--telegram']), { ok: true, args: ['--width', '390', '--dark', '--click', 'Меню', '--telegram'] })
})
t('963-1 negative: --out (a file of the core), an unknown flag, a non-number width, a value that is a flag', () => {
  assert.equal(d.cleanArgs(['--out', '/etc/x.png']).ok, false)
  assert.equal(d.cleanArgs(['--exec']).ok, false)
  assert.equal(d.cleanArgs(['--width', '390px']).ok, false)
  assert.equal(d.cleanArgs(['--click', '--dark']).ok, false)
  assert.equal(d.cleanArgs(['http://127.0.0.1:24681']).ok, false)
})
console.log(`eyes-door: ${passed} passed${process.exitCode ? ', FAILED' : ''}`)
