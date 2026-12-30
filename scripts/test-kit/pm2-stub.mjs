// A pm2 STAND-IN FOR THE UPDATE'S TESTS (node step 873-2, `scripts/node-update.test.mjs`). It keeps a process table in `$PM2_STUB_STATE`
// and REALLY starts what the node asks for: an element from the node's own `ecosystem.config.cjs` (the build its stamp names, with its
// port), the core as `fake-core.mjs` (what the update's check asks of a core); the other apps (watchers, tunnels) are only listed. So the
// update, the installer and `serve.mjs rebuild` run their real pm2 calls, and the node's look at itself meets real sockets.
// Commands: jlist · start <ecosystem file> --only <name> · start|stop|restart|delete <name> · resurrect · anything else answers 0.
// 873-3: `resurrect` — the boot after a power cut: every app of the table starts again, as pm2 brings back its saved list (an app whose
// folder is gone — a cut core build had moved the elements aside — is listed errored, as pm2 would show it).
// 1038-13: a state with a `dump` (the list the daemon wrote as it went down) — `resurrect` brings back from it whoever is not in the table, a
// stopped one as stopped, as the real pm2 does; `save` writes it anew.
// 1032: a process keeps the environment of whoever STARTED it from the ecosystem file (a restart by its name does not renew it), and pm2 shows
// it: `marked` — it was started with the core's own mark `__NEXT_PROCESSED_ENV`, with which an element's Next never reads its own file.
// 1038-13: `PM2_STUB_REAL=<names by comma>` — these helpers of the node really run too (the gatekeeper of the sleeping elements, the elements'
// watch), the node's own code, their words in the file the ecosystem names. ✗ For a month the stand only listed them, and no case saw what they do.
import { spawn } from 'node:child_process'
import { existsSync, openSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const STATE = process.env.PM2_STUB_STATE
if (!STATE) { console.error('pm2 stub: PM2_STUB_STATE is not set'); process.exit(1) }
const KIT = dirname(fileURLToPath(import.meta.url))
const REAL = new Set((process.env.PM2_STUB_REAL ?? '').split(',').filter(Boolean))
const read = () => { try { return JSON.parse(readFileSync(STATE, 'utf8')) } catch { return { apps: {} } } }
const save = (s) => writeFileSync(STATE, JSON.stringify(s, null, 2))
const alive = (pid) => { if (!pid) return false; try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' } }
const kill = (pid) => { if (pid && alive(pid)) try { process.kill(pid) } catch { /* gone */ } }
const [cmd, ...rest] = process.argv.slice(2)
const s = read()

/** What to run for an app of the node's ecosystem — null for the apps that are only listed. */
function runOf(app, root) {
  if (app.name === 'fractera-web4') return { args: [join(KIT, 'fake-core.mjs')], cwd: root, env: { FAKE_CORE_ROOT: root } }
  if (!/^fractera-svc-/.test(app.name) && !REAL.has(app.name)) return null
  const env = {}
  for (const [k, v] of Object.entries(app.env ?? {})) if (v !== undefined && v !== null) env[k] = String(v)
  return { args: [app.script, ...(Array.isArray(app.args) ? app.args : String(app.args ?? '').split(' ').filter(Boolean))], cwd: app.cwd, env, ...(REAL.has(app.name) ? { log: app.out_file } : {}) }
}

function launch(rec) {
  if (!rec.run) return { ...rec, pid: null, stopped: false }
  if (!existsSync(rec.run.cwd)) return { ...rec, pid: null, stopped: false }
  const log = rec.run.log ? openSync(rec.run.log, 'a') : 'ignore'
  const child = spawn(process.execPath, rec.run.args, { cwd: rec.run.cwd, env: { ...process.env, ...rec.run.env }, detached: true, stdio: ['ignore', log, log], windowsHide: true })
  child.unref()
  return { ...rec, pid: child.pid, stopped: false }
}

const name = rest.find((a) => !a.startsWith('-'))
// 1032: `PM2_STUB_KILL_CALLER=<a file>` — «<command> <app>» in that file: at this call, once a return has given the node's files back, whoever
// asked is killed (−9): a return cut in its own middle, at a named place. Once: the file goes first.
const trap = process.env.PM2_STUB_KILL_CALLER
if (trap && existsSync(trap) && readFileSync(trap, 'utf8').trim() === `${cmd} ${name}`) {
  let files = null
  try { files = JSON.parse(readFileSync(join(process.cwd(), 'data', 'node', 'node-update.json'), 'utf8')).files } catch { /* no update */ }
  if (files === 'back') { unlinkSync(trap); process.kill(process.ppid, 'SIGKILL') }
}
if (cmd === 'jlist') {
  const list = Object.entries(s.apps).map(([n, a], i) => ({
    name: n, pid: a.pid ?? 0, pm_id: i,
    pm2_env: { status: a.stopped ? 'stopped' : a.run ? (alive(a.pid) ? 'online' : 'errored') : 'online', restart_time: 0, pm_cwd: a.cwd, pm_uptime: a.at ?? 0, ...(a.marked ? { __NEXT_PROCESSED_ENV: 'true' } : {}) },
  }))
  process.stdout.write(JSON.stringify(list))
  process.exit(0)
}
if (cmd === 'start' && /\.(c?js|json)$/.test(name ?? '')) {
  const only = rest[rest.indexOf('--only') + 1]
  const root = process.cwd()
  const cfg = createRequire(join(root, 'pm2-stub.cjs'))(resolve(root, name))
  const app = (cfg.apps ?? []).find((a) => a.name === only)
  if (!app) { console.error(`pm2 stub: no app ${only} in ${name}`); process.exit(1) }
  kill(s.apps[only]?.pid)
  s.apps[only] = launch({ run: runOf(app, root), cwd: app.cwd ?? root, at: Date.now(), marked: process.env.__NEXT_PROCESSED_ENV !== undefined })
  save(s)
  process.exit(0)
}
if (cmd === 'resurrect') {
  if (s.dump) { for (const [k, a] of Object.entries(s.dump)) if (!s.apps[k]) s.apps[k] = a.stopped ? { ...a, pid: null } : launch({ ...a, at: Date.now() }) }
  else for (const [k, a] of Object.entries(s.apps)) { kill(a.pid); s.apps[k] = launch({ ...a, at: Date.now() }) }
  save(s)
  process.exit(0)
}
if (cmd === 'save' && s.dump) {
  s.dump = Object.fromEntries(Object.entries(s.apps).map(([k, a]) => [k, { ...a, pid: null }]))
  save(s)
  process.exit(0)
}
if (['start', 'stop', 'restart', 'delete'].includes(cmd)) {
  const key = s.apps[name] ? name : Object.keys(s.apps)[Number(name)]
  const a = key ? s.apps[key] : null
  if (!a) { console.error(`pm2 stub: process or namespace ${name} not found`); process.exit(1) }
  kill(a.pid)
  if (cmd === 'delete') delete s.apps[key]
  else if (cmd === 'stop') s.apps[key] = { ...a, pid: null, stopped: true }
  else s.apps[key] = launch({ ...a, at: Date.now() })
  save(s)
  process.exit(0)
}
process.exit(0)
