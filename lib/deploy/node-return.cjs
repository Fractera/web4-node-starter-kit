'use strict'
// RETURN THE WHOLE NODE WHEN AN UPDATE FAILS AFTER ITS GUARDS (node step 873-2; the plan: development-steps/new-steps/873/873-2.md).
// Roma, 2026-11-29 (Telegram 2121): «как это пофиксить чтобы я в любой момент мог сделать обновление без безопасно». Before 873-2 the
// update returned the files and the registry only up to its guards; after them an element that did not move was a warning, a failed core
// build left the code and the elements new (and the next press found «nothing to update»), and nothing looked at the node after a good
// build. Here, used by `scripts/node-update.mjs` (the TARGET's copy — stage 0 — so a node's first update to this release is already safe):
//   recordBefore  — the record, `logs/node-update/<time>/before.json`: HEAD, the node's look (`node-check.cjs`), and per element its HEAD,
//                   its stamp byte for byte, its live build, whether pm2 lists it; its env file is copied into ITS OWN data folder
//                   (`data/services/<id>/update-before/`, 0600) — an element's keys never move into `logs/`;
//   room          — free space against the copies the update will hold, before anything is touched;
//   copyModules / modulesBack — the core's `node_modules` beside the core (`<root>-node_modules-before`; macOS clones it, measured
//                   2026-11-29: 973 MB in 20 s and ~14 MB of space; Linux `cp -a --reflink=auto`; Windows robocopy);
//   returnAll     — the lid (when the new core build runs), the code and the registry (the update's own `filesBack`), the core's
//                   `node_modules` and build, every element from the record and from what the installer kept (`--keep-previous`), a new
//                   element's process stopped; then the same look against the record decides `returned`. Data is never returned;
//   dropCopies    — after a good update's check: every copy above deleted, never before.
//   filesBack     — 873-3: the code, the working tree, the registry and the ledger read back from the update's backup folder — one way for
//                   the update that wrote it and for a recovery of it after a cut (lib/deploy/update-cut.cjs);
//   returnAll's `lid` / `ensureOnline` — 873-3: a recovery closes the lid around every return and then starts every app the record saw
//                   online (a boot after a power cut started the saved list, a cut build had stopped the rest; tunnels never);
//   cleanMarked   — 1032: an element whose live process carries the core's own marks (its Next never read its file) starts again clean.
// Every pm2 call goes with a clean environment (lib/node/clean-env.cjs): what a process is started with, pm2 keeps for good.
// Every command inside an element's folder that runs its code goes through `wall.asElement` (as fe-<id> on a server), as the installer's;
// files are moved and written by the node, as the installer does (the folder's ACL lets it).
const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const paths = require('../web4-items/paths.cjs')
const { readElementProps } = require('../web4-items/element-props.cjs')
const wall = require('../hosting/element-wall.cjs')
const lid = require('./quiet-build.cjs')
const power = require('../web4-items/element-power.cjs')
const check = require('./node-check.cjs')
const { cleanEnv } = require('../node/clean-env.cjs')

const isWindows = process.platform === 'win32'
const TUNNELS = new Set(['fractera-web4-tunnel', 'fractera-web4-domain'])
const pm2run = (root, args) => spawnSync(isWindows ? 'pm2.cmd' : 'pm2', args, { cwd: root, encoding: 'utf8', shell: isWindows, windowsHide: true, stdio: 'pipe', env: cleanEnv({ root }) })
const modulesCopy = (root) => path.join(path.dirname(root), `${path.basename(root)}-node_modules-before`)
const readText = (f) => { try { return fs.readFileSync(f, 'utf8') } catch { return null } }
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return null } }
const registryOf = (root) => readJson(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'))?.services ?? []
const dirOf = (root, s) => paths.itemDirAt(root, s.id, s.kind)
const distsIn = (dir) => { try { return fs.readdirSync(dir).filter((n) => /^\.next(-[ab])?$/.test(n)).sort() } catch { return [] } }
// the installer writes a birth time into every env file it writes — only the rest of it is the element's configuration
const material = (raw) => (raw ?? '').split('\n').filter((l) => !l.startsWith('# порождён:')).join('\n')

/** The build folder an element's stamp starts (the installer's `currentDist`). */
function liveOf(stampRaw) {
  let s = null
  try { s = JSON.parse(stampRaw) } catch { return null }
  if (typeof s?.dist === 'string' && s.dist.startsWith('.next')) return s.dist
  const first = String(s?.start?.args?.[0] ?? '').split(/[\\/]/)[0]
  return first.startsWith('.next') ? first : (s?.start ? '.next' : null)
}

function headOf(dir) {
  if (!fs.existsSync(path.join(dir, '.git'))) return null
  const r = spawnSync('git', ['-c', `safe.directory=${dir}`, '-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8', windowsHide: true, timeout: 15_000 })
  return r.status === 0 ? r.stdout.trim() : null
}

/** git inside an element's folder — as the element behind a server's wall, as the installer runs it. */
function gitAs(root, dir, args) {
  const w = wall.asElement(root, dir, 'git', ['-c', `safe.directory=${dir}`, ...args])
  const r = spawnSync(w.cmd, w.args, { cwd: dir, encoding: 'utf8', windowsHide: true, timeout: 120_000 })
  return { ok: r.status === 0, out: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim() }
}

// 904-7 (aifa.dev's report, 2026-12-03 21:10, Roma 3374): an element whose props name no env file (vectors) kept the NEW key after a
// return while its neighbour got the old one back — 503. Its `.env.local`, which the installer writes for every element, is recorded too.
function envOf(dir) {
  const named = readElementProps(dir)?.env?.file
  const name = typeof named === 'string' && named ? named : fs.existsSync(path.join(dir, '.env.local')) ? '.env.local' : null
  if (typeof name !== 'string' || !name || name.includes('..')) return null
  const raw = readText(path.join(dir, name))
  return raw === null ? null : { name, raw }
}

/** The record before an update changes anything. `look` — `node-check.record(root)`. */
function recordBefore(root, backupDir, look, head) {
  const elements = []
  for (const s of registryOf(root)) {
    const dir = dirOf(root, s)
    const stamp = readText(path.join(dir, '.install-stamp.json'))
    const env = envOf(dir)
    let envCopy = null
    if (env) {
      const to = path.join(root, 'data', 'services', s.id, 'update-before', path.basename(env.name))
      fs.mkdirSync(path.dirname(to), { recursive: true })
      fs.writeFileSync(to, env.raw, { mode: 0o600 })
      envCopy = { name: env.name, copy: path.relative(root, to) }
    }
    const app = look.apps?.[`fractera-svc-${s.id}`]
    elements.push({ id: s.id, kind: s.kind ?? null, born: !!s.born, dir: path.relative(root, dir), git: headOf(dir), stamp, live: stamp ? liveOf(stamp) : null, dists: distsIn(dir), env: envCopy, pm2: !!app, online: app?.status === 'online' })
  }
  // the ledger of migrations returns with the code (the update's filesBack): a migration whose change a return undoes — the registry, for
  // one — runs again at the next update; every migration is idempotent by its contract, so one whose change stayed finds it done
  const ledger = readText(path.join(root, 'data', 'node', 'migrations.json'))
  // 873-3: the build that ran before — a recovery takes the copy of the core's build only when it is this one
  const coreBuildId = readText(path.join(root, '.next', 'BUILD_ID'))?.trim() || null
  const rec = { v: 1, at: new Date().toISOString(), head, look, elements, ledger, coreBuildId }
  fs.mkdirSync(backupDir, { recursive: true })
  fs.writeFileSync(path.join(backupDir, 'before.json'), JSON.stringify(rec, null, 2) + '\n')
  return rec
}

/** Size of a folder in MB — `du` where it exists; `null` where it does not (the caller estimates). */
function sizeMb(dir, skip = []) {
  if (!fs.existsSync(dir)) return 0
  if (isWindows) return null
  const one = (d) => { const r = spawnSync('du', ['-sk', d], { encoding: 'utf8', timeout: 120_000 }); return r.status === 0 ? Number(r.stdout.split(/\s+/)[0]) / 1024 : null }
  const all = one(dir)
  if (all === null) return null
  return Math.round(all - skip.reduce((a, s) => a + (fs.existsSync(path.join(dir, s)) ? (one(path.join(dir, s)) ?? 0) : 0), 0))
}

/**
 * Room for the copies the update holds until its check: the core's build copy, the core's `node_modules` when the fork changes its
 * dependencies (a clone costs nothing on macOS), and for each element whose pin moves a new build and new `node_modules` beside the kept
 * ones; plus a margin (`FRACTERA_UPDATE_MARGIN_MB`, 1024 by default). `{ ok, freeMb, needMb, parts }`; unmeasurable free space — ok.
 */
function room(root, { moving = [], depsChange = false, marginMb = Number(process.env.FRACTERA_UPDATE_MARGIN_MB) || 1024 } = {}) {
  let freeMb = null
  try { const st = fs.statfsSync(root); freeMb = Math.floor((Number(st.bavail) * Number(st.bsize)) / 1048576) } catch { return { ok: true, freeMb: null, needMb: null, parts: [] } }
  const parts = [['копия сборки ядра', sizeMb(path.join(root, '.next'), ['cache']) ?? 700]]
  if (depsChange && process.platform !== 'darwin') parts.push(['копия зависимостей ядра', sizeMb(path.join(root, 'node_modules')) ?? 1500])
  for (const s of moving) {
    const dir = dirOf(root, s)
    const live = liveOf(readText(path.join(dir, '.install-stamp.json')) ?? '') ?? '.next'
    parts.push([`${s.id}: новая сборка и зависимости`, (sizeMb(path.join(dir, live), ['cache']) ?? 400) + (sizeMb(path.join(dir, 'node_modules')) ?? 700)])
  }
  const needMb = Math.round(parts.reduce((a, [, mb]) => a + mb, 0) + marginMb)
  return { ok: freeMb >= needMb, freeMb, needMb, parts: [...parts, ['запас', marginMb]] }
}

/** The core's `node_modules` copied beside the core before `npm install`. */
function copyModules(root, say = console.log) {
  const src = path.join(root, 'node_modules')
  const dst = modulesCopy(root)
  if (!fs.existsSync(src)) return { ok: true, none: true }
  fs.rmSync(dst, { recursive: true, force: true })
  const t0 = Date.now()
  let r
  if (isWindows) {
    r = spawnSync('robocopy', [src, dst, '/E', '/MT:16', '/NFL', '/NDL', '/NJH', '/NJS'], { windowsHide: true, stdio: 'ignore' })
    r = { status: r.status !== null && r.status <= 7 ? 0 : 1 }
  } else if (process.platform === 'darwin') {
    r = spawnSync('cp', ['-c', '-R', src, dst], { stdio: 'ignore' })
    if (r.status !== 0) { fs.rmSync(dst, { recursive: true, force: true }); r = spawnSync('cp', ['-R', src, dst], { stdio: 'ignore' }) }
  } else r = spawnSync('cp', ['-a', '--reflink=auto', src, dst], { stdio: 'ignore' })
  const ok = r.status === 0 && fs.existsSync(dst)
  say(ok ? `копия зависимостей ядра: ${dst} (${Math.round((Date.now() - t0) / 1000)} с)` : 'копия зависимостей ядра НЕ записана')
  return { ok }
}

/** The copy back in place of the `node_modules` the update installed. `true` — returned. */
function modulesBack(root, say = console.log) {
  const dst = modulesCopy(root)
  if (!fs.existsSync(dst)) return false
  const cur = path.join(root, 'node_modules')
  const away = path.join(path.dirname(root), `${path.basename(root)}-node_modules-new-${Date.now()}`)
  if (fs.existsSync(cur)) fs.renameSync(cur, away)
  fs.renameSync(dst, cur)
  try { fs.rmSync(away, { recursive: true, force: true }) } catch { say(`зависимости нового кода не удалены: ${away}`) }
  say('зависимости ядра возвращены из копии')
  return true
}

const readKept = (file) => (readText(file) ?? '').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l) } catch { return null } }).filter(Boolean)

/** 873-3: git locks an installer cut in the middle left in an element's repository — older than 60 s, nobody's live operation. Removed by
 * the node (the folder's ACL lets it), as the element when that is refused. */
function staleElementLocks(root, dir) {
  const gone = []
  for (const n of ['index.lock', 'HEAD.lock']) {
    const f = path.join(dir, '.git', n)
    try {
      if (Date.now() - fs.statSync(f).mtimeMs <= 60_000) continue
      try { fs.rmSync(f, { force: true }) } catch { const w = wall.asElement(root, dir, 'rm', ['-f', f]); spawnSync(w.cmd, w.args, { cwd: dir, windowsHide: true }) }
      gone.push(n)
    } catch { /* no lock */ }
  }
  return gone
}

/** One element back to its record. Returns `{ id, moved: string[], failures: string[] }`. */
function returnElement(root, b, kept, say) {
  const dir = path.join(root, b.dir)
  const moved = []
  const failures = []
  if (!fs.existsSync(dir)) return { id: b.id, moved, failures: [`${b.id}: папки элемента нет`] }
  const stampFile = path.join(dir, '.install-stamp.json')
  const nowStamp = readText(stampFile)
  const nowLive = nowStamp ? liveOf(nowStamp) : null
  // 1. its code (a born element's code is never moved by the update)
  const locks = staleElementLocks(root, dir)
  if (locks.length) say(`  ${b.id}: сняты замки git, оставленные оборванной установкой: ${locks.join(', ')}`)
  const head = headOf(dir)
  if (!b.born && b.git && head && head !== b.git) {
    // the build edits these two itself (295-1) — they are its trace, never someone's work, as the installer treats them
    const own = gitAs(root, dir, ['ls-files', '-m']).out.split('\n').map((l) => l.trim()).filter((f) => /(^|\/)(tsconfig\.json|next-env\.d\.ts)$/.test(f))
    if (own.length) gitAs(root, dir, ['checkout', '--quiet', '--', ...own])
    const co = gitAs(root, dir, ['checkout', '--quiet', b.git])
    if (co.ok) moved.push('код')
    else failures.push(`${b.id}: код не вернулся на ${b.git.slice(0, 8)} (${co.out.split('\n').pop()})`)
  }
  // 2. its node_modules — the first copy the installer kept is the one from before the update (873-3: the installer names it before it
  // renames it, so a name whose folder never came is skipped — the next pass renamed the same old folder under a name of its own)
  const nm = kept.find((k) => k.nodeModules && fs.existsSync(path.join(dir, k.nodeModules)))
  let newModules = null
  if (nm) {
    try {
      if (fs.existsSync(path.join(dir, 'node_modules'))) { newModules = path.join(dir, `node_modules.old-${Date.now()}-returned`); fs.renameSync(path.join(dir, 'node_modules'), newModules) }
      fs.renameSync(path.join(dir, nm.nodeModules), path.join(dir, 'node_modules'))
      moved.push('зависимости')
    } catch (e) { failures.push(`${b.id}: зависимости не вернулись (${e.message})`) }
  }
  // 3. a standalone build copied before its rebuild (an element without two build folders)
  const sp = kept.find((k) => k.standalonePrev)
  if (sp && fs.existsSync(sp.standalonePrev)) {
    try {
      const to = path.join(dir, '.next', 'standalone')
      fs.rmSync(to, { recursive: true, force: true })
      // behind a server's wall the copy is the element's own (811-6: the node may not set modes on its files) — as the installer's copyTree
      const w = wall.asElement(root, dir, 'cp', ['-R', sp.standalonePrev, to])
      if (w.wrapped) { const r = spawnSync(w.cmd, w.args, { cwd: dir, encoding: 'utf8', timeout: 600_000 }); if (r.status !== 0) throw new Error(String(r.stderr ?? '').trim().slice(-200)) }
      else fs.cpSync(sp.standalonePrev, to, { recursive: true })
      moved.push('сборка')
    } catch (e) { failures.push(`${b.id}: прежняя сборка не вернулась (${e.message})`) }
  }
  // 4. its env file
  if (b.env) {
    const raw = readText(path.join(root, b.env.copy))
    const target = path.join(dir, b.env.name)
    if (raw !== null && readText(target) !== raw) {
      if (material(readText(target)) !== material(raw)) moved.push('окружение')
      fs.writeFileSync(target, raw)
    }
  }
  // 5. its stamp — the build ecosystem.config.cjs starts
  if (b.stamp !== null && nowStamp !== b.stamp) {
    let a = null, z = null
    try { a = JSON.parse(nowStamp ?? 'null'); z = JSON.parse(b.stamp) } catch { /* compared as text below */ }
    if (!a || !z || JSON.stringify([a.version, a.env, a.start, a.dist, a.port]) !== JSON.stringify([z.version, z.env, z.start, z.dist, z.port])) moved.push('отметка сборки')
    fs.writeFileSync(stampFile, b.stamp)
  }
  // 6. its process, from the old stamp — only where something of its life moved
  const name = `fractera-svc-${b.id}`
  if (moved.length && b.pm2) {
    pm2run(root, ['delete', name])
    const st = pm2run(root, ['start', 'ecosystem.config.cjs', '--only', name])
    if (st.status !== 0) failures.push(`${b.id}: процесс не запустился снова (${String(st.stderr ?? '').trim().split('\n').pop()})`)
  }
  // 7. what the new code brought and nobody runs any more: its build folder, its node_modules (the installer's next pass would clear both)
  if (nowLive && b.live && nowLive !== b.live && /^\.next-[ab]$/.test(nowLive)) {
    try { fs.rmSync(path.join(dir, nowLive), { recursive: true, force: true }) } catch { /* the next build into it clears it */ }
  }
  if (newModules) try { fs.rmSync(newModules, { recursive: true, force: true }) } catch { /* `node_modules.old-*` — the installer clears it */ }
  if (moved.length) say(`  ${b.id}: возвращено — ${moved.join(', ')}`)
  return { id: b.id, moved, failures }
}

/**
 * The code, the working tree, the registry and the migrations' ledger as the record has them — read from the update's backup folder (its
 * `head.txt`, `tracked.diff`, `files.list`/`files.tar`, `status.txt`, `web4-items.json`), so the update that wrote it and a recovery of it
 * after a cut return the same way (873-3). `git(args, { raw })` — the caller's (the machine's identity, a clean environment). Throws when the
 * reset fails.
 */
function filesBack(root, dir, before, { git, say = console.log }) {
  const [oldHead, target] = (readText(path.join(dir, 'head.txt')) ?? '').split('\n').map((l) => l.trim())
  if (!/^[0-9a-f]{40}$/.test(oldHead ?? '')) throw new Error(`в копии обновления нет прежнего HEAD (${path.relative(root, path.join(dir, 'head.txt'))})`)
  // `reset --hard` ends a merge left open too — its MERGE_HEAD and MERGE_MSG go with it (measured on git 2.37, 2026-11-29); nothing here
  // writes a commit
  const r = git(['reset', '-q', '--hard', oldHead])
  if (!r.ok) throw new Error(`git reset: ${r.err.slice(0, 200)}`)
  // 873-3: a merge cut while it wrote the working tree leaves the fork's new files untracked — `reset --hard` keeps them; they are not the
  // node's own (the backup archived those: files.list)
  const loose = new Set((readText(path.join(dir, 'files.list')) ?? '').split('\n').filter(Boolean))
  if (/^[0-9a-f]{40}$/.test(target ?? '')) {
    const theirs = new Set(git(['ls-tree', '-r', '-z', '--name-only', target], { raw: true }).out.split('\0').filter(Boolean))
    const strays = git(['ls-files', '--others', '--exclude-standard', '-z'], { raw: true }).out.split('\0').filter((p) => p && theirs.has(p) && !loose.has(p))
    for (const p of strays) fs.rmSync(path.join(root, p), { force: true })
    if (strays.length) say(`  файлы форка, оставленные оборванным слиянием, убраны: ${strays.length}`)
  }
  const diff = path.join(dir, 'tracked.diff')
  if (readText(diff)) {
    const a = git(['apply', '--binary', '--whitespace=nowarn', diff])
    if (!a.ok) say(`🛑 изменённые файлы не вернулись сами (${a.err.slice(0, 200)}) — они в ${path.relative(root, diff)}`)
  }
  if (fs.existsSync(path.join(dir, 'files.tar'))) spawnSync('tar', ['-xf', path.join(dir, 'files.tar')], { cwd: root, windowsHide: true })
  const intentToAdd = (readText(path.join(dir, 'status.txt')) ?? '').split('\n').filter((l) => l.startsWith(' A ')).map((l) => l.slice(3))
  if (intentToAdd.length) git(['add', '-N', '--', ...intentToAdd])
  const reg = readText(path.join(dir, 'web4-items.json'))
  if (reg !== null) fs.writeFileSync(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), reg)
  // 873-2: the migrations' ledger goes back with the code and the registry (recordBefore says why); their data does not
  const ledger = path.join(root, 'data', 'node', 'migrations.json')
  if (before) { if (before.ledger === null || before.ledger === undefined) fs.rmSync(ledger, { force: true }); else fs.writeFileSync(ledger, before.ledger) }
}

/** 873-3: every app the record saw online and is not now (tunnels never: a quick tunnel's restart changes the address). */
function ensureOnline(root, look, say) {
  const now = check.apps(root) ?? {}
  const started = []
  for (const [name, a] of Object.entries(look?.apps ?? {})) {
    if (a?.status !== 'online' || TUNNELS.has(name) || now[name]?.status === 'online') continue
    // 910-8 C: an element's app comes back with the environment of its files (delete + start), never the one pm2 kept (restart)
    let r
    if (/^fractera-svc-/.test(name)) { pm2run(root, ['delete', name]); r = pm2run(root, ['start', 'ecosystem.config.cjs', '--only', name]) }
    else r = pm2run(root, ['restart', name])
    started.push(name)
  }
  if (started.length) say(`  снова запущены, как были до обновления: ${started.join(', ')}`)
  return started
}

/**
 * 1038-13: who slept in the record sleeps after the return. A call in the middle of the update woke it, the registry is the old one again, and
 * its process would stand on files the return takes away, at the port the gatekeeper waits for. → their ids.
 */
function sleepAgain(root, say, { appsFn = check.apps, run = pm2run } = {}) {
  const known = appsFn(root) ?? {}
  const back = registryOf(root).filter((s) => power.isOff(s) && known[`fractera-svc-${s.id}`]).map((s) => s.id)
  for (const id of back) run(root, ['delete', `fractera-svc-${id}`])
  if (back.length) say(`  снова не работают, как до обновления: ${back.join(', ')}`)
  return back
}

/**
 * 910-8 C (fractera.ai's review, 2026-12-05, Telegram 3835 §C): twice that day, after a return, embeddings answered the node's key 401 and
 * the vector store 503 until its agent ran services:install --only embeddings. pm2 holds the environment a process was started with: an
 * element the update (re)started kept the update's environment, and neither the env step (its file did not move) nor ensureOnline (it was
 * online) touched it. Every element process started after the record starts again from the restored files — delete + start, never restart;
 * those the return itself just started (`done`) are left. → the names started again.
 */
function freshAfterRecord(root, before, say, done = [], { appsFn = check.apps, run = pm2run } = {}) {
  const at = Date.parse(before?.at ?? '')
  if (!Number.isFinite(at)) return []
  const skip = new Set(done.map((id) => `fractera-svc-${id}`))
  const again = []
  for (const [name, a] of Object.entries(appsFn(root) ?? {})) {
    if (!/^fractera-svc-/.test(name) || skip.has(name) || a?.status !== 'online' || !(Number(a.since) > at)) continue
    run(root, ['delete', name])
    const st = run(root, ['start', 'ecosystem.config.cjs', '--only', name])
    again.push(st.status === 0 ? name : `${name} (✗ ${String(st.stderr ?? '').trim().split('\n').pop()})`)
  }
  if (again.length) say(`  запущены заново с окружением до обновления: ${again.join(', ')}`)
  return again
}

/**
 * 1032 (✗ fractera.ai, 2026-12-28: after a return the vector store answered 503 «EMBEDDINGS_URL is empty», though its file was right): an
 * element that was started with the core's marks by anybody — an update of an older version, an agent's terminal, a hand — works without its
 * own settings and looks alive. It is started again from the ecosystem file with a clean environment, and pm2's saved list with it. → names.
 */
function cleanMarked(root, say, { appsFn = check.apps, run = pm2run } = {}) {
  const again = []
  for (const [name, a] of Object.entries(appsFn(root) ?? {})) {
    if (!/^fractera-svc-/.test(name) || !a?.marked || a.status !== 'online') continue
    run(root, ['delete', name])
    const st = run(root, ['start', 'ecosystem.config.cjs', '--only', name])
    again.push(st.status === 0 ? name : `${name} (✗ ${String(st.stderr ?? '').trim().split('\n').pop()})`)
  }
  if (again.length) { run(root, ['save']); say(`  запущены заново без окружения ядра: ${again.join(', ')}`) }
  return again
}

/**
 * Return the whole node to the record. `ctx`: { before, keptFile, filesBack() (the update's own: code, working tree, registry), newIds
 * (elements the update added), coreBuilt (the new core build runs), coreStartedNew (a failed build restarted the core on the new code's
 * files), modules (this update copied the core's node_modules: true, or 'none' when there were none), settle (options of the look), say;
 * 873-3: lid (close the lid around the return whatever ran — a recovery); 1038-13: after EVERY return each app the record saw online is online
 * again, not only after a cut (✗ fractera.ai, 2026-12-30: the installer had put two elements to sleep, neither moved, nobody started them); 1032: only (a Set of ids — a recovery of a node whose files are back already returns only what is left), back (called once everything is given back, before the look: a run that dies later has nothing left
 * to return) }. Resolves `{ returned, failures, notes, moved, look }`.
 */
async function returnAll(root, ctx) {
  const say = ctx.say ?? console.log
  const failures = []
  const moved = []
  // 873-3: a cut core build moved the elements aside — they come back before anything is returned inside them
  try { if (lid.itemsBack(root, say)) moved.push('папка элементов') } catch (e) { failures.push(`папка элементов не вернулась: ${e.message}`) }
  const around = ctx.lid ?? ctx.coreBuilt
  if (around) lid.closeLid(root, say)
  for (const id of ctx.newIds ?? []) {
    pm2run(root, ['delete', `fractera-svc-${id}`])
    say(`  новый элемент ${id}: процесс остановлен — реестр возвращается без него`)
  }
  try { ctx.filesBack(); moved.push('код и реестр') } catch (e) { failures.push(`код и реестр не вернулись: ${e.message}`) }
  try { sleepAgain(root, say) } catch (e) { say(`  ✗ спавшие до обновления не проверены: ${e.message}`) }
  // the core's node_modules — only when this update copied them (a copy left by another run is never taken for this one's)
  try {
    if (ctx.modules === 'none') { fs.rmSync(path.join(root, 'node_modules'), { recursive: true, force: true }); moved.push('зависимости ядра') }
    else if (ctx.modules && modulesBack(root, say)) moved.push('зависимости ядра')
  } catch (e) { failures.push(`зависимости ядра не вернулись: ${e.message}`) }
  if (ctx.coreBuilt) {
    if (lid.restoreNext(root, say)) moved.push('сборка ядра')
    else failures.push('прежняя сборка ядра не вернулась: её копии нет')
  }
  const kept = readKept(ctx.keptFile)
  for (const b of ctx.before.elements) {
    if (ctx.only && !ctx.only.has(b.id)) continue
    try {
      const r = returnElement(root, b, kept.filter((k) => k.id === b.id), say)
      if (r.moved.length) moved.push(b.id)
      failures.push(...r.failures)
    } catch (e) { failures.push(`${b.id}: ${e.message}`) }
  }
  if (around) lid.openLid(root, say)
  else if (ctx.coreStartedNew) pm2run(root, ['restart', 'fractera-web4'])
  try { freshAfterRecord(root, ctx.before, say, moved) } catch (e) { say(`  ✗ элементы не перезапущены после возврата: ${e.message}`) }
  try { cleanMarked(root, say) } catch (e) { say(`  ✗ окружение элементов не проверено после возврата: ${e.message}`) }
  ensureOnline(root, ctx.before.look, say)
  pm2run(root, ['save']) // the list a reboot brings back is the returned one
  ctx.back?.()
  const s = await check.settle(root, ctx.before.look, { builtAt: ctx.before.look.core.health.builtAt ?? null, ...(ctx.settle ?? {}), ...(ctx.judge ?? {}) })
  const returned = failures.length === 0 && s.ok
  // the env copies are the env files again; the core's build copy is the build again — kept only when the return did not end whole
  for (const b of ctx.before.elements) if (b.env) try { fs.rmSync(path.join(root, path.dirname(b.env.copy)), { recursive: true, force: true }) } catch { /* the next record overwrites it */ }
  if (returned) lid.dropBackup(root)
  return { returned, failures: [...failures, ...s.failures], notes: s.notes, moved, look: s.after }
}

/** After a good update's check: every copy deleted — the core's build and node_modules copies, what the installer kept, the env copies. */
function dropCopies(root, { before, keptFile, say = console.log }) {
  lid.dropBackup(root)
  fs.rmSync(modulesCopy(root), { recursive: true, force: true })
  const byId = new Map(registryOf(root).map((s) => [s.id, s]))
  let n = 0
  for (const k of readKept(keptFile)) {
    const s = byId.get(k.id)
    if (!s) continue
    const dir = dirOf(root, s)
    const live = liveOf(readText(path.join(dir, '.install-stamp.json')) ?? '')
    const what = k.nodeModules ?? (k.dist && k.dist !== live ? k.dist : null)
    if (!what || what === 'node_modules' || what.includes('..')) continue
    try { fs.rmSync(path.join(dir, what), { recursive: true, force: true }); n++ } catch { say(`  ${k.id}: ${what} пока занят — удалится при следующей установке`) }
  }
  for (const b of before?.elements ?? []) if (b.env) fs.rmSync(path.join(root, path.dirname(b.env.copy)), { recursive: true, force: true })
  say(`копии обновления удалены: сборка и зависимости ядра, прежнее элементов — ${n}`)
}

module.exports = { pm2run, cleanMarked, freshAfterRecord, recordBefore, room, copyModules, modulesBack, returnAll, returnElement, dropCopies, readKept, liveOf, modulesCopy, filesBack, ensureOnline, sleepAgain }
