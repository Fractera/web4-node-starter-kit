// What the INSTALLED Claude Code asks, read by the node's own eyes — `npm run test:claude-words`, before a core build and after an update of
// Claude Code (skill `before-a-build`). Its words changed three times (✗ 2026-11-22 «Is this a directory …»; 12-10 «enter to confirm» in
// lower case; 2026-12-26 «Trust this folder?»), and each time a new element's agent stood on a question the node did not know. Three starts at
// once in a scratch folder with a scratch configuration: a new folder, an added folder, no account. No model, no key pressed, nothing of the
// person's configuration read or written; each ends the moment its screen is known, 20 s at most. Not a part of prebuild: a word changed
// by Anthropic must never hold back the update of a person's node.
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(join(ROOT, 'package.json'))
const screen = require('./app/[lang]/(architectLayer)/architect/kits/_agent-kit/core/server/screen.cjs')
const pty = require('node-pty')
const WAIT = 20_000

const dir = realpathSync(mkdtempSync(join(tmpdir(), 'claude-words-')))
const folder = (name) => { const p = join(dir, name); mkdirSync(p, { recursive: true }); return p }
const home = (name, trusted) => {
  const p = folder(name)
  writeFileSync(join(p, '.claude.json'), JSON.stringify({ hasCompletedOnboarding: true, theme: 'dark', projects: Object.fromEntries(trusted.map((f) => [f, { hasTrustDialogAccepted: true }])) }))
  return p
}
const own = folder('own'), added = folder('added')
const CASES = [
  { name: 'a new folder: the question of trust', cwd: own, conf: home('c1', []), args: [], seen: (s) => screen.trustOnScreen(s) && screen.questionOnScreen(s) },
  { name: 'an added folder: the question of trust', cwd: own, conf: home('c2', [own]), args: ['--add-dir', added], seen: (s) => screen.trustOnScreen(s) && screen.questionOnScreen(s) },
  { name: 'no account: the words about it', cwd: own, conf: home('c3', [own]), args: [], seen: (s) => screen.loginOnScreen(s) === 'none' },
]
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|ANTHROPIC)/.test(k)))
const ask = (c) => new Promise((done) => {
  let out = '', over = false
  const p = pty.spawn(process.platform === 'win32' ? 'claude.exe' : 'claude', c.args, { name: 'xterm-256color', cols: 120, rows: 40, cwd: c.cwd, env: { ...env, CLAUDE_CONFIG_DIR: c.conf } })
  const end = (ok) => { if (over) return; over = true; clearTimeout(timer); try { p.kill() } catch { /* gone */ } done({ ...c, ok, out }) }
  const timer = setTimeout(() => end(false), WAIT)
  p.onData((d) => { out += d; if (c.seen(out)) end(true) })
  p.onExit(() => end(c.seen(out)))
})
const all = await Promise.all(CASES.map(ask))
for (const r of all) console.log(r.ok ? `  ✓ ${r.name} — «${r.name.startsWith('no ') ? 'none' : screen.questionLine(r.out)}»` : `  ✗ ${r.name} — the node does not know this screen:\n    ${screen.plainScreen(r.out).slice(-600)}`)
await new Promise((r) => setTimeout(r, 300))
rmSync(dir, { recursive: true, force: true })
const red = all.filter((r) => !r.ok).length
console.log(red ? `===CLAUDE_WORDS_FAILED=== ${red} of ${all.length} — teach screen.cjs the new words (kits/_agent-kit/core/server), then npm run agent-kit:update` : `===CLAUDE_WORDS_OK=== ${all.length} of ${all.length}`)
process.exit(red ? 1 : 0)
