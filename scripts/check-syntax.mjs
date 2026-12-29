// GUARD: EVERY SCRIPT OF THE CORE CAN BE READ BY THE MACHINE THAT WILL RUN IT (step 1036-1, found on the way, 2026-12-29).
// ✗ `scripts/fresh-project.mjs` carried two backticks inside its own template from 2026-12-02 (894-6) to this day: a SyntaxError on line 108.
// It runs once, on a node that is being installed, so nothing here ever started it: the build is green, every test is green, and each new
// person's install stopped at step 4. A script nobody runs on the developer's node is proven by nobody — reading all of them takes seconds.
//
//   node scripts/check-syntax.mjs      every tracked .mjs, .cjs and .js of the core; the .sh files by `bash -n` where there is a bash
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SKIP = /^(public|data|logs|study|node_modules|\.next|WEB4-ITEMS)\//
const tracked = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n').filter((f) => f && !SKIP.test(f) && existsSync(join(ROOT, f)))
const bad = []
const scripts = tracked.filter((f) => /\.[mc]?js$/.test(f))
for (const f of scripts) {
  const s = ts.createSourceFile(f, readFileSync(join(ROOT, f), 'utf8'), ts.ScriptTarget.Latest, false, ts.ScriptKind.JS)
  const d = (s.parseDiagnostics ?? [])[0]
  if (d) bad.push(`${f}:${s.getLineAndCharacterOfPosition(d.start).line + 1} ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`)
}
const shells = tracked.filter((f) => /\.sh$/.test(f))
const bash = process.platform !== 'win32' && spawnSync('bash', ['--version']).status === 0
if (bash) for (const f of shells) {
  const r = spawnSync('bash', ['-n', join(ROOT, f)], { encoding: 'utf8' })
  if (r.status !== 0) bad.push(`${f} ${r.stderr.trim().split('\n')[0]}`)
}
if (bad.length) {
  console.error('✗ check:syntax — a script that cannot be read fails on the machine that needs it, never here:')
  for (const b of bad) console.error(`  ${b}`)
  console.error('===SYNTAX_FAILED===')
  process.exit(1)
}
console.log(`✓ check:syntax — ${scripts.length} scripts${bash ? ` and ${shells.length} shell files` : ''} can be read`)
console.log('===SYNTAX_OK===')
