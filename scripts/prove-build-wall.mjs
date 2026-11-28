// npm run prove:build-wall [-- --full] [--at <commit>] — THE CORE'S BUILD NEVER ENTERS data/ (node step 870), proven, not assumed.
//
// A server's elements keep private folders under data/services (0700, their own user). On this computer everything is readable, so a build
// here is green while the same code dies on every server (✗ 2026-11-28, fractera.ai). This makes the server's case here: a copy of HEAD in
// the system's temporary folder, an element folder nobody may read, and `next build` in the copy. The node, its .next, its .env.local and
// its data/ are never touched. Run it before a push to Fractera that adds or changes server code.
//   default — stops at «Compiled successfully»: the walk happens while compiling (about 1–2 minutes); --full — types and pages too.
//   --at — another commit than HEAD: the negative control (a commit before 870, 2d8a5b5d, must fail on «reading dir»).
// The verdict is only «compiled or not»: modules run in parallel, so the module a failure names is random.
// macOS and Linux (a mode does not lock a folder on Windows); never as root, who reads everything.
import { execFileSync, spawn } from 'node:child_process'
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const FULL = process.argv.includes('--full')
const AT = process.argv.includes('--at') ? process.argv[process.argv.indexOf('--at') + 1] : 'HEAD'
const git = (...args) => execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 })
const stop = (line, code) => { console.log(line); process.exitCode = code }

if (process.platform === 'win32' || process.getuid?.() === 0) {
  console.log('===BUILD_WALL_SKIPPED=== needs macOS or Linux and a user that is not root')
  process.exit(0)
}

const base = mkdtempSync(join(tmpdir(), 'fractera-build-wall-'))
const copy = join(base, 'core')
const locked = join(copy, 'data', 'services', 'locked-element', 'keys')
try {
  git('worktree', 'add', '-q', '--detach', copy, AT)
  // A clone of the files on APFS, reflinks where Linux has them: fast, and Turbopack refuses a link that leaves the project.
  execFileSync('cp', process.platform === 'darwin' ? ['-c', '-R', join(ROOT, 'node_modules'), copy] : ['-a', '--reflink=auto', join(ROOT, 'node_modules'), copy])
  // What prebuild generates and git ignores — code and public files only, never an environment file.
  for (const f of git('ls-files', '-z', '-o', '-i', '--exclude-standard', '--', 'lib', 'app', 'components', 'config', 'sections', '_tools', 'public').split('\0')) {
    if (!f || /(^|\/)(node_modules|\.env[^/]*)(\/|$)/.test(f) || !existsSync(join(ROOT, f))) continue
    mkdirSync(dirname(join(copy, f)), { recursive: true })
    copyFileSync(join(ROOT, f), join(copy, f))
  }
  mkdirSync(locked, { recursive: true })
  writeFileSync(join(locked, 'secret.json'), '{}')
  chmodSync(locked, 0o000)
  let shut = false
  try { readdirSync(locked) } catch { shut = true }
  if (!shut) throw new Error('the test folder is readable — the proof would prove nothing')

  const env = { ...process.env, NODE_ENV: 'production' }
  for (const k of ['__NEXT_PROCESSED_ENV', 'TURBOPACK']) delete env[k]
  const started = Date.now()
  let out = ''
  let compiled = false
  const code = await new Promise((resolve) => {
    const child = spawn(process.execPath, [join(copy, 'node_modules', 'next', 'dist', 'bin', 'next'), 'build'], { cwd: copy, env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] })
    const read = (d) => {
      out += d
      if (compiled || !out.includes('Compiled successfully')) return
      compiled = true
      if (!FULL) { try { process.kill(-child.pid, 'SIGTERM') } catch { /* it has ended */ } }
    }
    child.stdout.on('data', read)
    child.stderr.on('data', read)
    child.on('error', (e) => { out += String(e); resolve(1) })
    child.on('close', resolve)
  })
  const seconds = Math.round((Date.now() - started) / 1000)
  if (compiled && (!FULL || code === 0)) {
    stop(`===BUILD_WALL_OK=== ${git('rev-parse', '--short=8', AT).trim()}: the ${FULL ? 'whole build passed' : 'core compiled'} in ${seconds} s beside a folder nobody may read`, 0)
  } else {
    const why = out.split('\n').filter((l) => /reading dir|Permission denied|Type error|Can't resolve|Module not found|Error \[Turbopack/.test(l) && l.length < 400)
    console.error([...new Set(why)].slice(0, 8).join('\n').split(copy).join('') || out.split('\n').slice(-15).join('\n'))
    stop(`===BUILD_WALL_FAILED=== after ${seconds} s. «reading dir data/…» — the build walks the elements' data again: lib/build/untraced/loader.cjs does not hide some way to a path. Never open the folder instead.`, 1)
  }
} catch (e) {
  stop(`===BUILD_WALL_FAILED=== ${e instanceof Error ? e.message : e}`, 1)
} finally {
  try { chmodSync(locked, 0o700) } catch { /* it was never made */ }
  rmSync(base, { recursive: true, force: true })
  try { git('worktree', 'prune') } catch { /* the next git gc does it */ }
}
