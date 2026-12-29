// HOW MANY TIMES SLOWER A MACHINE IS (core step 1036-2, part 5): the factor by made-up times, the standard task for real, what a proof is given.
// Run: node lib/deploy/proof-factor.test.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const { factor, proofEnv, timeTask, UNIT_MS, MOST } = createRequire(import.meta.url)('./proof-factor.cjs')

const times = (...ms) => { const left = [...ms]; return { time: () => left.shift() } }
assert.equal(factor(times(UNIT_MS, UNIT_MS * 2)), 1, 'the better of two runs')
assert.equal(factor(times(UNIT_MS / 3, UNIT_MS / 2)), 1, 'a faster machine never makes a limit shorter')
assert.equal(factor(times(UNIT_MS * 3.3, UNIT_MS * 3.3)), 3.3, 'the server of 28 December')
assert.equal(factor(times(null, UNIT_MS * 2)), 2, 'one run that fell says nothing')
assert.equal(factor(times(UNIT_MS * 40, UNIT_MS * 50)), MOST, 'never without an end')
assert.equal(factor(times(null, null)), MOST, 'a task that never ended: as slow as we allow')
assert.equal(timeTask({ run: () => ({ status: 0, stdout: 'another answer' }) }), null, 'only the whole work counts')
const real = timeTask()
assert.ok(real > 0, 'the task runs on this machine')
let asked = 0
const slow = () => { asked++; return 4 }
assert.deepEqual([proofEnv(slow), proofEnv(slow)], [{ TZ: 'UTC', PROOF_FACTOR: '4' }, { TZ: 'UTC', PROOF_FACTOR: '4' }])
assert.equal(asked, 1, 'timed once a pass')
console.log(`===PROOF_FACTOR_TEST_OK=== the standard task took ${Math.round(real)} ms here, its unit is ${UNIT_MS}`)
