// THE OLD NODE ON THIS COMPUTER (node step 934-E0) — found, described and taken off by ONE module: the install (`check-local`, the
// install window) and `npm run serve:remove` use the same code, so they never disagree about what a node is.
//
// A node is every pm2 process whose name starts with `fractera-` and whose folder lies inside the node's folder: the core, its watchers,
// the tunnel, the domain, the gatekeeper, the elements' watch, one process per element. Its core is `fractera-web4` — or `fractera-agi`,
// the name of the earlier versions (14 versions of ecosystem.config.cjs in git). Live: the running pm2 daemon; installed but stopped: pm2's
// saved list `dump.pm2`, which `pm2 resurrect` brings back at login. A record whose folder is gone is stale — no node.
// ✗ Found 2026-12-08 (fractera.ai's letter v3, read against the code): `serve:remove` filtered `^fractera-(web4|svc-)` — the gatekeeper
// and the elements' watch stayed alive, in the saved list too, while it printed «сняты»; the check knew only `fractera-web4`; the macOS
// LaunchAgent stayed. Taking off never touches the folder: the projects and the data stay on disk.
//
// No dependencies — it runs before `npm install`, with any Node ≥ 18. Never starts a pm2 daemon: `pm2 jlist` would spawn one, so the live
// list is asked only when a daemon already runs (`pm2.pid` alive).
//   node scripts/old-node.mjs [--json]                  the old nodes of this computer, except the folder this file lives in
//   node scripts/old-node.mjs --remove <folder> --yes   take that node off (its processes, its saved entries, its autostart)
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, relative, resolve, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import cleanEnvMod from '../lib/node/clean-env.cjs'

const IS_WIN = process.platform === 'win32'
export const CORE = /^fractera-(web4|agi)$/
export const OURS = /^fractera-/
const LAUNCH_AGENT = 'ai.fractera.node.plist'

const real = (p) => { try { return realpathSync(p) } catch { return resolve(p) } }
const norm = (p) => (IS_WIN ? real(p).toLowerCase() : real(p))
/** Is `dir` the folder itself or inside it? */
export function inside(folder, dir) {
  if (typeof dir !== 'string' || !dir) return false
  const rel = relative(norm(folder), norm(dir))
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}
const readJson = (file) => { try { return JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, '')) } catch { return null } }
export const pm2Home = () => process.env.PM2_HOME || join(homedir(), '.pm2')

/** A pm2 daemon runs now — its pid file names a live process. */
export function daemonAlive(home = pm2Home()) {
  const pid = Number(readFileSync(join(home, 'pm2.pid'), 'utf8').trim())
  if (!pid) return false
  try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' }
}
const alive = (home) => { try { return daemonAlive(home) } catch { return false } }

/** pm2's own command: FRACTERA_PM2, PATH, next to this Node, the global npm prefix, the old node's LaunchAgent, the usual places. */
export function pm2Bin({ home = homedir() } = {}) {
  const name = IS_WIN ? 'pm2.cmd' : 'pm2'
  const tries = [process.env.FRACTERA_PM2, join(dirname(process.execPath), name)]
  try {
    const which = spawnSync(IS_WIN ? 'where' : '/usr/bin/which', [name], { encoding: 'utf8', windowsHide: true })
    if (which.status === 0) tries.push(which.stdout.split(/\r?\n/)[0].trim())
  } catch { /* no which */ }
  try {
    const prefix = spawnSync(IS_WIN ? 'npm.cmd' : 'npm', ['prefix', '-g'], { encoding: 'utf8', shell: IS_WIN, windowsHide: true, timeout: 15_000 })
    if (prefix.status === 0) tries.push(IS_WIN ? join(prefix.stdout.trim(), name) : join(prefix.stdout.trim(), 'bin', name))
  } catch { /* no npm */ }
  const plist = join(home, 'Library', 'LaunchAgents', LAUNCH_AGENT)
  try { tries.push(/<key>FRACTERA_PM2<\/key><string>([^<]+)<\/string>/.exec(readFileSync(plist, 'utf8'))?.[1]) } catch { /* no agent */ }
  tries.push(join(home, '.npm-global', 'bin', name), '/usr/local/bin/pm2', '/opt/homebrew/bin/pm2')
  return tries.find((p) => typeof p === 'string' && p && existsSync(p)) ?? null
}

function pm2(bin, args) {
  return spawnSync(bin, args, { encoding: 'utf8', shell: IS_WIN, windowsHide: true, timeout: 30_000, env: cleanEnvMod.cleanEnv() })
}

/** The running daemon's processes → [{ name, pm_id, cwd, status }], or null (no daemon, or no command to ask it). */
export function liveList(bin = null, home = pm2Home()) {
  if (!alive(home)) return null
  bin = bin ?? pm2Bin()
  if (!bin) return null
  const out = pm2(bin, ['jlist'])
  if (out.status !== 0) return null
  const line = out.stdout.split('\n').map((l) => l.trim()).find((l) => l.startsWith('[') && !l.startsWith('[PM2')) ?? ''
  try {
    return JSON.parse(line).map((p) => ({ name: p.name, pm_id: p.pm_id, cwd: p.pm2_env?.pm_cwd ?? p.pm2_env?.cwd, status: p.pm2_env?.status ?? '?' }))
  } catch { return null }
}

/** pm2's saved list (what `pm2 resurrect` brings back) → [{ name, cwd, status }], or [] when there is none. */
export function dumpList(home = pm2Home()) {
  const a = readJson(join(home, 'dump.pm2'))
  return Array.isArray(a) ? a.map((p) => ({ name: p.name, cwd: p.pm_cwd ?? p.cwd, status: p.status ?? '?' })) : []
}

/**
 * The autostart that belongs to this folder: the macOS LaunchAgent whose program or working folder lies in it (781-5, `boot.mjs` of that
 * node); null — none of its own. Linux (`pm2 startup`) and Windows (the Startup folder's `pm2 resurrect`) bring back pm2's saved list
 * for any node — they name no folder; taking the node out of the saved list is what keeps it from coming back there.
 */
export function autostartOf(folder, { home = homedir() } = {}) {
  const file = join(home, 'Library', 'LaunchAgents', LAUNCH_AGENT)
  let text = ''
  try { text = readFileSync(file, 'utf8') } catch { return null }
  const named = [...text.matchAll(/<string>([^<]+)<\/string>/g)].map((m) => m[1].trim())
  return named.some((p) => isAbsolute(p) && inside(folder, p)) ? { file, kind: 'launch-agent' } : null
}

/** What a person needs to decide about one old node: its folder, whether it runs, its processes, version, elements, bot, port. */
export function describe(folder, procs, { home = homedir() } = {}) {
  const git = spawnSync('git', ['-C', folder, 'describe', '--tags', '--abbrev=0'], { encoding: 'utf8', windowsHide: true, timeout: 10_000 })
  const reg = readJson(join(folder, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'))
  const tg = join(folder, 'data', 'services', 'build', 'channel', 'telegram')
  return {
    folder,
    running: procs.some((p) => p.live && p.status === 'online'),
    processes: procs.map(({ name, pm_id, status, live }) => ({ name, pm_id, status, live })),
    version: git.status === 0 ? git.stdout.trim() : null,
    elements: Array.isArray(reg?.services) ? reg.services.length : null,
    bot: existsSync(join(tg, '.env')) || existsSync(join(tg, '.token.node')),
    port: readJson(join(folder, 'logs', 'runtime.json'))?.port ?? null,
    autostart: autostartOf(folder, { home }),
  }
}

/** Every node on this computer except `self`: live processes first, the saved list for a stopped one; a gone folder is stale. */
export function findOldNodes(self, { bin = null, pm2home = pm2Home(), home = homedir() } = {}) {
  const live = liveList(bin, pm2home)
  const saved = dumpList(pm2home)
  const cores = new Set()
  for (const p of [...(live ?? []), ...saved]) if (CORE.test(p.name ?? '') && p.cwd && existsSync(join(p.cwd, 'package.json'))) cores.add(real(p.cwd))
  const nodes = []
  for (const folder of cores) {
    if (self && inside(self, folder) && inside(folder, self)) continue
    const procs = [
      ...(live ?? []).filter((p) => OURS.test(p.name ?? '') && inside(folder, p.cwd)).map((p) => ({ ...p, live: true })),
      ...saved.filter((p) => OURS.test(p.name ?? '') && inside(folder, p.cwd) && !(live ?? []).some((l) => l.name === p.name && inside(folder, l.cwd)))
        .map((p) => ({ ...p, pm_id: null, live: false })),
    ]
    nodes.push(describe(folder, procs, { home }))
  }
  return { nodes, daemon: live !== null }
}

/**
 * Take the node in `folder` off this computer: its live processes by pm_id (never by name — another folder may hold the same name), its
 * entries in pm2's saved list (a copy of the list is kept as `dump.pm2.bak`, as pm2 does), its own autostart file. Foreign processes,
 * foreign entries and the folder itself are never touched. → { ok, removed, saved, autostart, left, reason? }
 */
export function removeOldNode(folder, { bin = null, pm2home = pm2Home(), home = homedir() } = {}) {
  const target = real(folder)
  const removed = []
  const daemon = alive(pm2home)
  if (daemon) bin = bin ?? pm2Bin({ home })
  if (daemon && !bin) return { ok: false, reason: 'no-pm2', removed, saved: 0, autostart: null, left: [] }
  for (const p of liveList(bin, pm2home) ?? []) {
    if (!OURS.test(p.name ?? '') || !inside(target, p.cwd) || p.pm_id === undefined || p.pm_id === null) continue
    if (pm2(bin, ['delete', String(p.pm_id)]).status === 0) removed.push(p.name)
  }
  const file = join(pm2home, 'dump.pm2')
  const list = readJson(file)
  let saved = 0
  if (Array.isArray(list)) {
    const keep = list.filter((p) => !(OURS.test(p.name ?? '') && inside(target, p.pm_cwd ?? p.cwd)))
    saved = list.length - keep.length
    if (saved > 0) {
      writeFileSync(`${file}.bak`, JSON.stringify(list))
      writeFileSync(`${file}.tmp`, JSON.stringify(keep))
      renameSync(`${file}.tmp`, file)
    }
  }
  const auto = autostartOf(target, { home })
  if (auto) rmSync(auto.file, { force: true })
  const left = [
    ...(liveList(bin, pm2home) ?? []).filter((p) => OURS.test(p.name ?? '') && inside(target, p.cwd)).map((p) => p.name),
    ...dumpList(pm2home).filter((p) => OURS.test(p.name ?? '') && inside(target, p.cwd)).map((p) => `${p.name} (saved)`),
  ]
  return { ok: left.length === 0, removed, saved, autostart: auto?.file ?? null, left }
}

// ── the command ───────────────────────────────────────────────────────────────
const isMain = (() => { try { return real(process.argv[1] ?? '') === real(fileURLToPath(import.meta.url)) } catch { return false } })()
if (isMain) {
  const args = process.argv.slice(2)
  const self = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const at = args.indexOf('--remove')
  if (at >= 0) {
    const folder = args[at + 1]
    if (!folder || folder.startsWith('--') || !existsSync(folder)) {
      console.error('===OLD_NODE_REFUSED=== нужна папка узла: node scripts/old-node.mjs --remove <папка> --yes')
      process.exit(2)
    }
    if (!args.includes('--yes')) {
      const found = findOldNodes(null).nodes.find((n) => inside(n.folder, folder) && inside(folder, n.folder))
      console.log(JSON.stringify(found ?? { folder, processes: [] }, null, 2))
      console.log('Ничего не изменено. Снять этот узел: добавьте --yes')
      process.exit(0)
    }
    const r = removeOldNode(folder)
    if (args.includes('--json')) console.log(JSON.stringify(r))
    if (r.reason === 'no-pm2') {
      console.error('===OLD_NODE_FAILED=== pm2 работает, но его команды на компьютере узла не нашлось: node scripts/ensure-pm2.mjs, затем повторите')
      process.exit(1)
    }
    if (!r.ok) {
      console.error(`===OLD_NODE_FAILED=== не сняты: ${r.left.join(', ')}`)
      process.exit(1)
    }
    console.log(`Сняты процессы: ${r.removed.join(', ') || 'нет работающих'}; из сохранённого списка pm2: ${r.saved}; автозапуск: ${r.autostart ?? 'своего не было'}.`)
    console.log('Папка узла с проектами и данными осталась на диске.')
    console.log(`===OLD_NODE_REMOVED=== ${real(folder)}`)
    process.exit(0)
  }
  const found = findOldNodes(self)
  if (args.includes('--json')) console.log(JSON.stringify(found, null, 2))
  else if (!found.nodes.length) console.log('===OLD_NODE_NONE===')
  else for (const n of found.nodes) console.log(`===OLD_NODE=== ${n.folder} · ${n.running ? 'работает' : 'остановлен'} · процессов ${n.processes.length}${n.version ? ` · ${n.version}` : ''}`)
}
