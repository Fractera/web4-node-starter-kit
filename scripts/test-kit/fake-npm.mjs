// npm STAND-IN OF THE UPDATE'S TESTS (node step 873-2). `npm ci` / `npm install` lay a marker of the folder's package-lock.json (so a test
// sees which dependencies an element runs with); `npm run build` runs the folder's own `build.mjs` — a fixture element's break lives in
// its own tag, never here; `npm run prebuild` passes only with FAKE_NPM_PREBUILD=pass (the older cases stop the update at its guards);
// anything else passes.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [cmd, script] = process.argv.slice(2)
if (cmd === 'ci' || cmd === 'install') {
  const lock = existsSync('package-lock.json') ? readFileSync('package-lock.json') : Buffer.from('')
  mkdirSync('node_modules', { recursive: true })
  writeFileSync(join('node_modules', '.lock-marker'), createHash('sha256').update(lock).digest('hex').slice(0, 16))
  process.exit(0)
}
if (cmd === 'run' && script === 'prebuild') {
  if (process.env.FAKE_NPM_PREBUILD === 'pass') process.exit(0)
  console.log('test: npm run prebuild stopped by the test')
  process.exit(1)
}
if (cmd === 'run' && script === 'build' && existsSync('build.mjs')) {
  process.exit(spawnSync(process.execPath, ['build.mjs'], { stdio: 'inherit', env: process.env, windowsHide: true }).status ?? 1)
}
process.exit(0)
