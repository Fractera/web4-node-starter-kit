// Node step 893-4: «Выполнить» from the phone — only the main agent's card, only `bash logs/<file>.sh [plain args]`, its fingerprint
// fixed at the card's birth, no sudo; the run is detached and its exit code lands in its log.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const run = req(join(ROOT, 'lib', 'node', 'person-run.cjs'))
const asks = req(join(ROOT, 'lib', 'node', 'person-asks.cjs'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const tmp = mkdtempSync(join(tmpdir(), 'person-run-'))
mkdirSync(join(tmp, 'logs'), { recursive: true })
writeFileSync(join(tmp, 'logs', 'ok.sh'), '#!/bin/bash\necho "hello $1"\necho "===TEMPLATES_DONE==="\n')
writeFileSync(join(tmp, 'logs', 'root.sh'), '#!/bin/bash\nsudo pm2 startup\n')
writeFileSync(join(tmp, 'logs', 'fail.sh'), '#!/bin/bash\necho broken\nexit 3\n')

await t('the shape: only «bash logs/<file>.sh [plain args]» (negative: another place, a pipe, a quote, a missing file)', () => {
  assert.equal(run.parse(tmp, 'bash logs/ok.sh --check').ok, true)
  for (const bad of ['bash /etc/x.sh', 'bash logs/../x.sh', 'bash logs/ok.sh; rm -rf ~', 'bash logs/ok.sh | sh', "bash logs/ok.sh 'x'", 'sh logs/ok.sh', 'bash logs/none.sh']) {
    assert.equal(run.parse(tmp, bad).ok, false, bad)
  }
})
await t('a script with sudo runs only at the computer', () => {
  assert.match(run.parse(tmp, 'bash logs/root.sh').reason, /sudo/)
})
await t('only the main agent\'s card carries a run (negative: an element\'s card is refused at its birth)', () => {
  const p = run.parse(tmp, 'bash logs/ok.sh')
  assert.ok(asks.add(tmp, { text: 'Выпустить', run: p.run }).run)
  assert.throws(() => asks.add(tmp, { text: 'Выпустить', by: 'dqtfc', run: p.run }), /main agent/)
  assert.equal(run.start(tmp, { id: 'aaaaaaaa', by: 'dqtfc', run: p.run }).ok, false)
})
await t('a real run: detached, its output and exit code in its log; a changed script is refused (negative)', async () => {
  const p = run.parse(tmp, 'bash logs/ok.sh world')
  const a = asks.add(tmp, { text: 'Привет', run: p.run })
  assert.deepEqual(run.start(tmp, a), { ok: true })
  let s
  for (let i = 0; i < 50; i++) { s = run.status(tmp, a.id); if (!s.running) break; await new Promise((r) => setTimeout(r, 100)) }
  assert.equal(s.rc, 0)
  assert.match(s.tail, /hello world/)
  assert.match(s.tail, /===TEMPLATES_DONE===/)
  writeFileSync(join(tmp, 'logs', 'ok.sh'), '#!/bin/bash\necho changed\n')
  assert.match(run.start(tmp, a).reason, /changed after the card was put/)
})
await t('a failing script reports its exit code', async () => {
  const p = run.parse(tmp, 'bash logs/fail.sh')
  const a = asks.add(tmp, { text: 'Сломано', run: p.run })
  run.start(tmp, a)
  let s
  for (let i = 0; i < 50; i++) { s = run.status(tmp, a.id); if (!s.running) break; await new Promise((r) => setTimeout(r, 100)) }
  assert.equal(s.rc, 3)
  assert.match(s.tail, /broken/)
})

rmSync(tmp, { recursive: true, force: true })
console.log(process.exitCode ? `===PERSON_RUN_FAILED=== ${passed} passed` : `===PERSON_RUN_OK=== ${passed} passed`)
