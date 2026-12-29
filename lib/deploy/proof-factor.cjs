'use strict'
// HOW MANY TIMES SLOWER IS THIS MACHINE THAN THE ONE THE TESTS WERE WRITTEN ON (core step 1036-2, part 5). ✗ 28 December: a good commit fell on a
// person's server because its test runner gave 240 seconds and that machine needed 303. A limit in a test is there to cut a test that hangs, never
// to judge a machine: before somebody's commit is proven on a node, one standard task is timed there, and every limit is taken so many times.
//   the installer (scripts/services-install.mjs) gives a proof PROOF_FACTOR; a test reads it through `limit()` of its own scripts/proof-limit.mjs.
const { spawnSync } = require('node:child_process')

/** What a test of ours is made of: a Node that starts, objects written and read back, a sort. The same work on every machine. */
const TASK = 'const a=[];for(let i=0;i<2e5;i++)a.push({i,s:String(i*7919%100003)});let n=0;for(let k=0;k<4;k++){const b=JSON.parse(JSON.stringify(a));b.sort((x,y)=>x.s<y.s?-1:1);n+=b.length}process.stdout.write(String(n))'
/** How long it takes on the machine the tests are written on: 1067 to 1430 ms (2026-12-29, five times, other work beside it). */
const UNIT_MS = 1100
const MOST = 10

/** One run of the task, in ms; null — it did not run here. */
function timeTask({ run = spawnSync } = {}) {
  const t = process.hrtime.bigint()
  const r = run(process.execPath, ['-e', TASK], { encoding: 'utf8', windowsHide: true, timeout: UNIT_MS * MOST * 3, env: { PATH: process.env.PATH ?? '', SystemRoot: process.env.SystemRoot ?? '' } })
  return r.status === 0 && r.stdout === '800000' ? Number(process.hrtime.bigint() - t) / 1e6 : null
}
/** The better of two runs against the unit: never under 1 (a limit never shrinks), at most 10. A task that did not end says 10. */
function factor({ time = timeTask } = {}) {
  const runs = [time(), time()].filter((ms) => ms !== null)
  return runs.length ? Math.min(MOST, Math.max(1, Math.round((Math.min(...runs) / UNIT_MS) * 10) / 10)) : MOST
}

let world = null
/** What a proof of somebody's commit runs with on this machine: one fixed clock (the person's zone is the test's own), and how many times to take a limit. Timed once a pass. */
const proofEnv = (times = factor) => (world ??= { TZ: 'UTC', PROOF_FACTOR: String(times()) })

module.exports = { factor, proofEnv, timeTask, TASK, UNIT_MS, MOST }
