// THE BASE OF A NEW NODE, ON ITS OWN (node step 934-W1). The Windows pass of 2026-12-09 (logs/934-windows/laptop-agent-report-v2.md):
// ✗ H — install.ps1 sent launch.mjs's output through PowerShell 5.1's `*>>`, which writes UTF-16LE after the script's ANSI lines; the
//   install window read the log as UTF-8, never saw a mark and showed «Ищу прежнюю установку» forever, hiding the bot.
// ✗ J — the base lived inside the agent's command: the person stopped the agent, launch.mjs died, npm install was left an orphan and
//   nobody went on.
// So the base is this one Node process: it runs `node scripts/launch.mjs --base` as its child and writes the log ITSELF, in UTF-8, on
// every system; it is started detached (`--detach`, through spawn-free.mjs), so the agent, the window or a closed terminal never takes
// it down. Its state is a small file the install window reads — no mark is searched in a shell's encoding.
//   node scripts/install-base.mjs --detach   start it free and print ===BASE_STARTED=== (or ===BASE_RUNNING=== / ===BASE_DONE===)
//   node scripts/install-base.mjs            the worker itself (what --detach starts)
// logs/install-base.json: { state: running | done | failed, stage?, pid, at, endedAt? } · logs/install-base.log: UTF-8, append-only.
import { spawn, spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
// a test points both at its own folder and its own stand-in of launch.mjs
export const LOGS = process.env.FRACTERA_BASE_LOGS || join(ROOT, 'logs')
const LAUNCH = process.env.FRACTERA_BASE_SCRIPT || join(ROOT, 'scripts', 'launch.mjs')
export const LOG = join(LOGS, 'install-base.log')
export const STATE = join(LOGS, 'install-base.json')
// a base that says «running» longer than this is dead whatever its pid says (Windows reuses pids — defect G of the same pass)
const STALE_MS = 45 * 60_000

export function readState() {
  try { return JSON.parse(readFileSync(STATE, 'utf8')) } catch { return null }
}
const pidAlive = (pid) => { try { return Boolean(pid) && process.kill(pid, 0) } catch (e) { return e.code === 'EPERM' } }
/** The base runs now: its file says so, its pid lives and it is not older than a base can be. */
export function running(s = readState()) {
  return s?.state === 'running' && pidAlive(s.pid) && Date.now() - Date.parse(s.at) < STALE_MS
}
/** The base is done: launch.mjs stamped it and the packages are on disk (the same test the window and launch.mjs use). */
export function baseDone() {
  try { return Boolean(JSON.parse(readFileSync(join(LOGS, 'launch.json'), 'utf8')).base) && existsSync(join(ROOT, 'node_modules')) } catch { return false }
}
const save = (s) => { mkdirSync(LOGS, { recursive: true }); writeFileSync(STATE, `${JSON.stringify(s, null, 2)}\n`) }
const log = (text) => { mkdirSync(LOGS, { recursive: true }); appendFileSync(LOG, text, 'utf8') }

async function work() {
  if (running()) { console.log('===BASE_RUNNING==='); return 0 }
  const at = new Date().toISOString()
  save({ state: 'running', pid: process.pid, at })
  log(`### ${at} base begins\n`)
  const child = spawn(process.execPath, [LAUNCH, '--base'], { cwd: ROOT, env: process.env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true })
  let tail = ''
  const take = (chunk) => { const t = chunk.toString('utf8'); tail = (tail + t).slice(-4000); log(t) }
  child.stdout.on('data', take)
  child.stderr.on('data', take)
  const code = await new Promise((done) => { child.on('error', (e) => { log(`\n${e.message}\n`); done(1) }); child.on('close', (c) => done(c ?? 1)) })
  const endedAt = new Date().toISOString()
  if (code === 0) { save({ state: 'done', pid: process.pid, at, endedAt }); log(`### ${endedAt} base done\n===BASE_DONE===\n`); return 0 }
  const stage = /===LAUNCH_FAILED=== (.+)/.exec(tail)?.[1]?.trim() || 'base'
  save({ state: 'failed', stage, pid: process.pid, at, endedAt })
  log(`### ${endedAt} base failed: ${stage}\n===BASE_FAILED=== ${stage}\n`)
  return 1
}

/** Start the worker free of the caller's process tree; the caller learns only that it started. */
export function detach() {
  if (baseDone()) return 'done'
  if (running()) return 'running'
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'spawn-free.mjs'), join(ROOT, 'scripts', 'install-base.mjs')], { cwd: ROOT, env: process.env, stdio: 'ignore', windowsHide: true })
  return r.status === 0 ? 'started' : 'not-started'
}

const isMain = (() => { try { return realpathSync(process.argv[1] ?? '') === realpathSync(fileURLToPath(import.meta.url)) } catch { return false } })()
if (isMain) {
  if (process.argv.includes('--detach')) {
    const r = detach()
    console.log(r === 'done' ? '===BASE_DONE===' : r === 'running' ? '===BASE_RUNNING===' : r === 'started' ? '===BASE_STARTED===' : '===BASE_FAILED=== start')
    process.exit(r === 'not-started' ? 1 : 0)
  }
  process.exit(await work())
}
