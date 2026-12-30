// npm STAND-IN OF THE UPDATE'S TESTS (node step 873-2). `npm ci` / `npm install` lay a marker of the folder's package-lock.json (so a test
// sees which dependencies an element runs with); `npm run build` runs the folder's own `build.mjs` — a fixture element's break lives in
// its own tag, never here; `npm run prebuild` passes only with FAKE_NPM_PREBUILD=pass (the older cases stop the update at its guards);
// anything else passes. 873-3: FAKE_NPM_HANG=<script> — `npm run <script>` names its pid in FAKE_HANG_MARK and waits forever (a cut there).
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { callInTheMiddle } from './call.mjs'

const [cmd, script] = process.argv.slice(2)
// the interval keeps the process alive; the await stops the module right here — without it the lines below ran and npm answered 0
// (✗ CI 46294963808: on Linux the update went on to its end before the test could cut it; on the Mac the cut won that race)
if (cmd === 'run' && script && script === process.env.FAKE_NPM_HANG) { writeFileSync(process.env.FAKE_HANG_MARK, String(process.pid)); setInterval(() => {}, 1 << 30); await new Promise(() => {}) }
if (cmd === 'ci' && process.env.FAKE_NPM_CI_BREAKS) { // 1032: a file with a number — so many times `npm ci` finds no network
  const left = Number(readFileSync(process.env.FAKE_NPM_CI_BREAKS, 'utf8'))
  if (left > 0) { writeFileSync(process.env.FAKE_NPM_CI_BREAKS, String(left - 1)); console.error('npm error code ECONNRESET\nnpm error network aborted'); process.exit(1) }
}
if (cmd === 'ci' || cmd === 'install') {
  // the marker names what was installed: package.json and its lock (the core's update changes its dependencies in package.json)
  const h = createHash('sha256')
  for (const f of ['package.json', 'package-lock.json']) if (existsSync(f)) h.update(readFileSync(f))
  mkdirSync('node_modules', { recursive: true })
  writeFileSync(join('node_modules', '.lock-marker'), h.digest('hex').slice(0, 16))
  process.exit(0)
}
if (cmd === 'run' && (script === 'prebuild' || script === 'guards:short')) { // 1032: an update runs the core's short guards
  if (process.env.FAKE_NPM_PREBUILD === 'pass') process.exit(0)
  console.log(`test: npm run ${script} stopped by the test`)
  process.exit(1)
}
if (cmd === 'run' && script === 'build' && existsSync('build.mjs')) {
  // 1032: as the real npm — the folder's own `prebuild` first, unless the caller ran it itself (`--ignore-scripts`)
  const pre = process.argv.includes('--ignore-scripts') ? null : JSON.parse(readFileSync('package.json', 'utf8')).scripts?.prebuild
  if (pre) { const p = spawnSync(pre, { shell: true, stdio: 'inherit', env: process.env, windowsHide: true }); if (p.status !== 0) process.exit(p.status ?? 1) }
  // 1038-13: FAKE_ITEM_CALL=<id>:<port> — in the middle of that element's build somebody calls the port, as FAKE_CORE_CALL does in the core's
  const [who, port] = (process.env.FAKE_ITEM_CALL ?? '').split(':')
  if (who && process.cwd().split(/[\\/]/).includes(who)) await callInTheMiddle(port)
  process.exit(spawnSync(process.execPath, ['build.mjs'], { stdio: 'inherit', env: process.env, windowsHide: true }).status ?? 1)
}
process.exit(0)
