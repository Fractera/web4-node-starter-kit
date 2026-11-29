// The guard of RELEASE.json sees what it must refuse (node step 873-6): the real file passes; three spoiled copies — a missing Russian
// line, a version «1.3», a step number in a line — are refused, each naming its fault (the negative control of `check:release`).
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
const guard = (...a) => spawnSync(process.execPath, [join(REPO, 'scripts', 'check-release.mjs'), ...a], { encoding: 'utf8', windowsHide: true })
const real = JSON.parse(readFileSync(join(REPO, 'RELEASE.json'), 'utf8'))
const dir = mkdtempSync(join(tmpdir(), 'release-record-'))
try {
  const ok = guard()
  assert.equal(ok.status, 0, ok.stdout + ok.stderr)
  assert.match(ok.stdout, /===RELEASE_OK=== Fractera \d+\.\d+\.\d+/)
  const spoil = (name, change, why) => {
    const copy = structuredClone(real); change(copy)
    const f = join(dir, `${name}.json`); writeFileSync(f, JSON.stringify(copy))
    const r = guard('--file', f)
    assert.equal(r.status, 1, `${name} must be refused: ${r.stdout}`)
    assert.match(r.stderr, why, name)
  }
  spoil('no-ru', (c) => { delete c.notes.ru }, /notes\.ru: 1–5 lines are needed/)
  spoil('short-version', (c) => { c.version = '1.3' }, /version «1\.3» is not x\.y\.z/)
  spoil('step-number', (c) => { c.notes.en[0] = 'Step 873-2 makes the update safe.' }, /notes\.en\[0\] names a step number/)
  console.log('release-record: the real file passes, 3 spoiled copies are refused')
} finally {
  rmSync(dir, { recursive: true, force: true })
}
