// Node step 946-3 — a permission question that ran out is said to the main agent (✗ fractera.ai 2026-12-10 17:35: denied by its timeout
// while the main agent sat in one long command; it learned of it only by reading the journal). A short wait, a fake wake; no network.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

process.env.PERMISSION_WAIT_MS = '150'
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const perm = createRequire(import.meta.url)(join(ROOT, 'lib', 'agent-kit', 'permission.cjs'))
const root = mkdtempSync(join(tmpdir(), 'perm-'))
const woke = []
const p = perm.create(root, { wakeMain: (text, from) => { woke.push({ text, from }); return true } })
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }

await t('unanswered: the element gets the deny, the main agent hears it ran out — once', async () => {
  const a = p.ask({ service: 'root', tool: 'Bash', input: { command: 'git -C ../other status' }, cwd: '/x' })
  assert.equal(a.state, 'pending')
  const r = await p.wait(a.token, 1000)
  assert.equal(r.state, 'deny'); assert.equal(r.by, 'timeout')
  assert.equal(woke.length, 2, 'the question, then the timeout line')
  assert.match(woke[1].text, /отказом по времени/); assert.match(woke[1].text, /npm run task -- root/)
  assert.equal(woke[1].from, 'root')
})
await t('answered in time: no timeout line — negative', async () => {
  woke.length = 0
  const a = p.ask({ service: 'shop', tool: 'Bash', input: { command: 'ls ../x' }, cwd: '/x' })
  p.answer(a.token, 'allow', 'inside its task')
  await new Promise((r) => setTimeout(r, 300))
  assert.equal(woke.length, 1)
  assert.doesNotMatch(woke[0].text, /отказом по времени/)
})
rmSync(root, { recursive: true, force: true })
console.log(`===PERMISSION_TIMEOUT_TEST${process.exitCode ? '_FAILED' : '_OK'}=== ${passed} passed`)
