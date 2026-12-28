// GUARD: NOBODY CALLS pm2 WITH SOMEBODY ELSE'S ENVIRONMENT (node step 1032, part 1).
// pm2 keeps the environment of whoever called it for every process it starts, and for its own daemon, for good. ✗ fractera.ai, 2026-12-28: an
// update returned the node, and its vector store worked with the core's marks: 503 for hours, its own file right all the time. The five files
// that return a node were exactly the ones without the filter the other twenty had. So: every direct call of pm2 in the core's code names an
// `env` of its own (`lib/node/clean-env.cjs`), a read-only `jlist` too — the first call of any kind starts the daemon.
//   node scripts/check-pm2-env.mjs            the core's code
//   node scripts/check-pm2-env.mjs --spoil    the negative: the same files with every such `env` taken out must fail
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SPOIL = process.argv.includes('--spoil')
const files = spawnSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', 'scripts', 'lib', 'app', 'server.js', 'instrumentation.ts'], { cwd: ROOT, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 })
  .stdout.split('\0').filter((f) => /\.(mjs|cjs|js|ts|tsx)$/.test(f) && !/\.test\.|^scripts\/test-kit\/|^scripts\/check-pm2-env\.mjs$/.test(f))

/** The arguments of a call, from its opening bracket (strings and templates are stepped over). */
function argumentsAt(text, open) {
  let depth = 0
  const cuts = [open + 1]
  for (let i = open; i < text.length; i++) {
    const c = text[i]
    if (c === "'" || c === '"' || c === '`') { for (i++; i < text.length && text[i] !== c; i++) if (text[i] === '\\') i++ } else if ('([{'.includes(c)) depth++
    else if (')]}'.includes(c)) { if (--depth === 0) return { all: text.slice(open + 1, i), first: text.slice(cuts[0], cuts[1] ? cuts[1] - 1 : i) } } else if (c === ',' && depth === 1) cuts.push(i + 1)
  }
  return { all: text.slice(open + 1), first: '' }
}

const CALL = /\b(?:spawn|spawnSync|execFile|execFileSync)\(/g
/** The program is pm2 itself: a string or a name of it — not a path that only mentions it. */
const IS_PM2 = /(?:^|[\s'"?:(])pm2(?:cmd|Bin)?(?:\.cmd)?(?:['"\s)]|$)/i
const bad = []
let calls = 0
for (const f of files) {
  let text = ''
  try { text = readFileSync(join(ROOT, f), 'utf8') } catch { continue }
  if (!/pm2/i.test(text)) continue
  for (const m of text.matchAll(CALL)) {
    const a = argumentsAt(text, m.index + m[0].length - 1)
    if (!IS_PM2.test(a.first)) continue
    calls++
    const all = SPOIL ? a.all.replace(/\benv\b\s*:/g, 'spoiled:') : a.all
    if (!/\benv\b\s*[:,}]/.test(all)) bad.push(`${f}:${text.slice(0, m.index).split('\n').length}  ${all.replace(/\s+/g, ' ').slice(0, 120)}`)
  }
}

if (SPOIL) {
  if (calls < 15 || bad.length !== calls) { console.error(`the guard is blind: ${calls} calls of pm2, ${bad.length} found without an environment once it was taken out`); process.exit(1) }
  console.log(`===PM2_ENV_SPOIL_OK=== ${calls} calls, each one caught without its environment`)
  process.exit(0)
}
if (bad.length) {
  console.error(`pm2 is called with the caller's own environment (it keeps it for good) — add env: cleanEnv({ root }) of lib/node/clean-env.cjs:\n  ${bad.join('\n  ')}`)
  process.exit(1)
}
console.log(`===PM2_ENV_OK=== ${calls} calls of pm2, each with an environment of its own`)
