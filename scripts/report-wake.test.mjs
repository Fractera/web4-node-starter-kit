// Node step 946-4 — «done» wakes reliably: a report saved without «done» still wakes the main agent, once; «done» delivered it — no second
// wake; a report of an element the main agent does not lead — nothing (negatives). And the deploy the main agent started wakes it at its end.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const rw = req(join(ROOT, 'lib', 'agent-kit', 'report-wake.cjs'))
let passed = 0
const t = (name, fn) => { try { fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const tmp = mkdtempSync(join(tmpdir(), 'report-wake-'))
let n = 0
const node = ({ led = true, at = new Date().toISOString() } = {}) => {
  const root = join(tmp, `n${++n}`)
  mkdirSync(join(root, 'data', 'services', 'root'), { recursive: true })
  mkdirSync(join(root, 'data', 'node'), { recursive: true })
  mkdirSync(join(root, 'lib', 'web4-items'), { recursive: true })
  writeFileSync(join(root, 'lib', 'web4-items', 'supervision.cjs'), 'module.exports = { byMain: () => false }')
  if (led) writeFileSync(join(root, 'data', 'node', 'woken-by-main.json'), JSON.stringify({ root: { at } }))
  writeFileSync(join(root, 'data', 'services', 'root', 'core-report.json'), JSON.stringify({ at, text: 'the header is fixed, commit abc123' }))
  return root
}

t('a report without «done», led by the main agent: one wake with its words, never a second', () => {
  const root = node()
  const text = rw.due(root, 'root')
  assert.match(text, /saved its report for you and ended its turn without «done»/)
  assert.match(text, /commit abc123/)
  assert.equal(rw.due(root, 'root'), null, 'delivered once')
})
t('negatives: «done» delivered it; not led by the main agent; an old report; the main agent itself', () => {
  const a = node(); rw.markDelivered(a, 'root'); assert.equal(rw.due(a, 'root'), null)
  assert.equal(rw.due(node({ led: false }), 'root'), null)
  assert.equal(rw.due(node({ at: new Date(Date.now() - rw.FRESH_MS - 60_000).toISOString() }), 'root'), null)
  assert.equal(rw.due(node(), 'build'), null)
})
t('a NEW report after a delivered one wakes again', () => {
  const root = node(); rw.markDelivered(root, 'root')
  writeFileSync(join(root, 'data', 'services', 'root', 'core-report.json'), JSON.stringify({ at: new Date(Date.now() + 1000).toISOString(), text: 'second result' }))
  assert.match(rw.due(root, 'root'), /second result/)
})
t('the wiring: the pulse starts it at an element\'s turn end; «done» marks it; the deploy the main agent started wakes it', () => {
  const pulse = readFileSync(join(ROOT, 'lib', 'agent-kit', 'pulse.cjs'), 'utf8')
  assert.match(pulse, /if \(event === 'turn-end' && element !== 'build'\) reportWake\(\)/)
  assert.match(readFileSync(join(ROOT, 'lib', 'agent-kit', 'mount.cjs'), 'utf8'), /report-wake\.cjs'\)\)\.markDelivered\(process\.cwd\(\), modes\.baseOf\(service\)\)/)
  assert.match(readFileSync(join(ROOT, 'app', 'api', 'node', 'deploy', 'route.ts'), 'utf8'), /startFree\("deploy-elements\.mjs", ids, caller && "node" in caller \? \{ FRACTERA_DEPLOY_BY: "build" \} : undefined\)/)
  assert.match(readFileSync(join(ROOT, 'scripts', 'deploy-elements.mjs'), 'utf8'), /if \(process\.env\.FRACTERA_DEPLOY_BY === 'build'\)[\s\S]*wakeMainByNode/)
})
rmSync(tmp, { recursive: true, force: true })
console.log(`===REPORT_WAKE_TEST${process.exitCode ? '_FAILED' : '_OK'}=== ${passed} passed`)
