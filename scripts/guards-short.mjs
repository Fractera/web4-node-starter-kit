// THE CORE'S GUARDS AT AN UPDATE: `npm run guards:short` (node step 1032, part 2).
// An update brings RELEASED code to a person's machine: its tests passed where it was released, and a test that knew that machine (its zone, its
// clock, its speed) stops servers for nothing (✗ 21 Dec 2026, the certificates' clock; ✗ 28 Dec, the mail's day). What only this node can say is
// checked here: its registry, its settings, its elements. So: the generators and the checks of `prebuild`, one by one, each by its name; the
// tests stay with the release. A build by hand and a release keep the whole `npm run prebuild`.
// 1038-14: a first installation is released code too, at home (scripts/launch.mjs) and on a server (scripts/dedicated-server/install.sh, start.sh):
// it runs this and then `npm run build --ignore-scripts`. The steps come from the list itself (scripts/prebuild.mjs).
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { stepLines } from '../lib/deploy/prebuild-list.mjs'

const { planOf, passingIn, failureOf, WHY } = createRequire(import.meta.url)('../lib/deploy/install-check.cjs')
const WIN = process.platform === 'win32'
const t0 = Date.now()
const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'))
const plan = planOf({ ...scripts, prebuild: (await stepLines('.', scripts.prebuild)).join(' && ') }, { proven: true })
if (!plan.apart) {
  console.log('The line of `prebuild` cannot be cut into steps — npm runs it whole.')
  process.exit(spawnSync('npm', ['run', 'prebuild'], { stdio: 'inherit', shell: WIN, windowsHide: true }).status ?? 1)
}
const run = (s) => {
  const r = spawnSync(s.cmd, s.args, { encoding: 'utf8', shell: WIN, windowsHide: true, maxBuffer: 64 * 1024 * 1024 })
  return { rc: r.status ?? 1, out: `${r.stdout ?? ''}${r.stderr ?? ''}` }
}
for (const [i, s] of plan.steps.entries()) {
  console.log(`· ${i + 1}/${plan.steps.length} ${s.text}`)
  let r = run(s)
  const why = r.rc === 0 ? null : passingIn(r.out)
  if (why) {
    console.log(`  ${WHY[why]} — повторяю один раз`)
    await new Promise((ok) => setTimeout(ok, Number(process.env.FRACTERA_RETRY_PAUSE_MS) || 5000))
    r = run(s)
  }
  if (r.rc !== 0) {
    const f = failureOf({ step: s.text, out: r.out })
    console.log(`${r.out.trimEnd()}\n===STEP_FAILED=== ${f.kind} · ${f.detail}\n===GUARDS_SHORT_FAILED===`)
    process.exit(1)
  }
}
console.log(`===GUARDS_SHORT_OK=== ${plan.steps.length} за ${Math.round((Date.now() - t0) / 1000)} с; тесты (${plan.left}) прошли там, где ядро выпущено`)
