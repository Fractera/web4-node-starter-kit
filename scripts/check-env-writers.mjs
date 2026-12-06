// check:env-writers (910-8 B; fractera.ai's review 2026-12-05, Telegram 3835: «любой писатель .env* в ядре проходит через writeEnvAtomic»).
// The core's .env.local was found 0644 on a server — every walled element could read DATA_SECRET (Telegram 3802). A raw write that names an
// env file on its line (writeFileSync · appendFileSync · renameSync · copyFileSync · cpSync with ENV_FILE, NODE_ENV_FILE, «.env.local»)
// is refused unless it goes through `writeEnvAtomic` (lib/env-file-write.cjs) or stands in ALLOW with its reason.
// `--spoil` writes a probe file with a raw writer (the negative control) and expects a refusal.
import { readdirSync, readFileSync, statSync, writeFileSync, rmSync } from 'node:fs'
import { join, relative } from 'node:path'

const ROOT = process.cwd()
// one spelling of a path on every system: ALLOW, skip and the probe name use «/», Windows gives «\»
const relOf = (f) => relative(ROOT, f).replace(/\\/g, '/')
const DIRS = ['lib', 'app', 'scripts']
const FILES = ['server.js']
const WRITE = /\b(writeFileSync|appendFileSync|renameSync|copyFileSync|cpSync)\s*\(/
const ENV = /\b(ENV_FILE|NODE_ENV_FILE)\b|['"`]\.env\.local['"`]/
// a writer of an ELEMENT's env or a test's scratch env — never the core's own file
const ALLOW = {
  'scripts/repo-element.mjs': 'an element repository\'s own .env.local from its example, inside the element folder',
  'scripts/check-boundary-hook.mjs': 'probe keys in temporary folders of its own test',
  'scripts/check-env-writers.mjs': 'this guard (its words, never a write)',
}
// tests write throwaway env files in their own temporary folders — never the node's; the runtime code is what this guard reads
const skip = (p) => /(^|\/)(node_modules|\.next|_agent-kit)(\/|$)/.test(p) || /\.test\.(m?js|cjs|ts)$/.test(p)
function* walk(dir) {
  let items = []
  try { items = readdirSync(dir) } catch { return }
  for (const n of items) {
    const f = join(dir, n)
    const rel = relOf(f)
    if (skip(rel)) continue
    let st
    try { st = statSync(f) } catch { continue }
    if (st.isDirectory()) yield* walk(f)
    else if (/\.(m?js|cjs|ts|tsx)$/.test(n)) yield f
  }
}
const spoil = process.argv.includes('--spoil')
const probe = join(ROOT, 'lib', '__env-writer-probe.cjs')
if (spoil) writeFileSync(probe, "const fs = require('fs')\nfs.writeFileSync(ENV_FILE, 'X=1\\n')\n")
const bad = []
try {
  for (const f of [...DIRS.flatMap((d) => [...walk(join(ROOT, d))]), ...FILES.map((x) => join(ROOT, x))]) {
    const rel = relOf(f)
    if (ALLOW[rel]) continue
    let text = ''
    try { text = readFileSync(f, 'utf8') } catch { continue }
    text.split('\n').forEach((line, i) => {
      if (WRITE.test(line) && ENV.test(line) && !/writeEnvAtomic/.test(line) && !/^\s*(\/\/|\*)/.test(line)) bad.push(`${rel}:${i + 1}: ${line.trim().slice(0, 140)}`)
    })
  }
} finally { if (spoil) rmSync(probe, { force: true }) }
if (spoil) {
  const caught = bad.some((b) => b.startsWith('lib/__env-writer-probe.cjs'))
  console.log(caught ? '===ENV_WRITERS_SPOIL_OK=== the probe writer was refused' : '===ENV_WRITERS_SPOIL_FAILED=== the probe writer passed')
  process.exit(caught ? 0 : 1)
}
if (bad.length) {
  for (const b of bad) console.log(`  ✗ ${b}`)
  console.log(`===ENV_WRITERS_FAILED=== ${bad.length} — an env file of the core is written only through writeEnvAtomic (lib/env-file-write.cjs): 0600 kept`)
  process.exit(1)
}
console.log('===ENV_WRITERS_OK=== every write of an env file goes through writeEnvAtomic or names its reason')
