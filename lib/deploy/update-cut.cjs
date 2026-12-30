'use strict'
// AN UPDATE CUT IN THE MIDDLE IS TAKEN OVER (node step 873-3; the plan: development-steps/new-steps/873/873-3.md).
// Roma, 2026-11-29 (Telegram 2121): «как это пофиксить чтобы я в любой момент мог сделать обновление без безопасно». A power cut or a kill
// used to leave a node update half done — the state `running` with a dead pid («interrupted» in the panel), the code merged, elements
// moved, the core's build wiped, the lid closed — and nobody returned or finished it. After a power cut in the middle of `next build` the
// core never reaches `instrumentation.ts` (its build is gone), so the one code every start runs on every system — `server.js`, before
// `require('next')` — asks here:
//   busy(root)          the state of an update or a recovery that lives (a claim younger than 2 minutes lives; a state running for 6
//                       hours is dead whatever its pid says — pids come back);
//   deadRun(root)       the state of an update that runs no more: its process and the child it waited for are dead;
//   cutOf(state)        the cut run { startedAt, stage, pid, updater, backup, modules } — the original one when a recovery itself was cut;
//   decide(stage, disk) untouched | return | verify | forward — what the recovery does (the plan, item 4); `diskOf` reads the facts;
//   staleLocks(root)    the core's git locks a dead update left (older than 60 s), removed — a merge cut in the middle leaves index.lock;
//   dropTemp(root)      the update's temporary worktrees whose process is dead;
//   launch(root, dead)  the TARGET's updater `--recover` from a throwaway worktree (the node's own tree may be half merged and the return
//                       resets it), outside every process tree (its `spawn-free.mjs`), the claim written into the state first;
//   atCoreStart(root)   `server.js`: a dead update → launch. Never throws, never waits. 1038-13: no update, but a plain core build went down
//                       with the machine → its files go back right here (a server's systemd starts the core and asks nobody first);
//   takeOver(root, …)   1032: an updater or a recovery that ended by itself (its own end, or its launcher that outlived it) → launch, two
//                       tries at most; then the end is written, the lid opened and the person told — a silent `running` is never left.
// The recovery itself — `scripts/node-update.mjs --recover` (mark `// @recover v1`): a target without the mark is left as today.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const lid = require('./quiet-build.cjs')
const clean = require('../node/clean-env.cjs')

const STATE = (root) => path.join(root, 'data', 'node', 'node-update.json')
const CLAIM_MS = 120_000
const DEAD_AFTER_MS = 6 * 3600_000
const MAX_TRIES = 2
/** The stages of an update, in order (scripts/node-update.mjs) — names, one string: no git verb is ever run from this list. */
const ORDER = 'check fetch preflight room backup local merge registry migrate deps guards elements core verify arrivals after skills cleanup'.split(' ')
const MARK = /^\/\/ @recover v1\r?$/m

const readText = (f) => { try { return fs.readFileSync(f, 'utf8') } catch { return null } }
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')) } catch { return null } }
const alive = (pid) => {
  if (!Number.isInteger(pid) || pid <= 0) return false
  try { process.kill(pid, 0); return true } catch (e) { return e?.code === 'EPERM' }
}
const writeState = (root, s) => {
  fs.mkdirSync(path.dirname(STATE(root)), { recursive: true })
  fs.writeFileSync(STATE(root), JSON.stringify(s, null, 2) + '\n')
}

/** 1032: the state with the moment of its last write (`at`; a state of an older version has none: the file's own time). */
function stateOf(root) {
  const s = readJson(STATE(root))
  if (s && !s.at) try { s.seenAt = fs.statSync(STATE(root)).mtime.toISOString() } catch { /* read a moment ago */ }
  return s
}

/** Does this state stand for an update or a recovery that lives? */
function lives(s, now = Date.now()) {
  if (!s || s.state !== 'running') return false
  if (now - Date.parse(s.startedAt ?? '') > DEAD_AFTER_MS) return false
  if (s.claimedAt && now - Date.parse(s.claimedAt) < CLAIM_MS) return true
  return alive(s.pid) || alive(s.child)
}
const busy = (root, now = Date.now()) => { const s = readJson(STATE(root)); return lives(s, now) ? s : null }
const deadRun = (root, now = Date.now()) => { const s = stateOf(root); return s?.state === 'running' && !lives(s, now) ? s : null }

/** The cut run of a dead state — a recovery that was cut keeps the original run in `cut`. */
function cutOf(s) {
  if (s?.cut && typeof s.cut === 'object' && s.cut.startedAt) return s.cut
  const backup = typeof s?.backup === 'string' && s.backup ? s.backup : path.join('logs', 'node-update', String(s?.startedAt ?? '').replace(/[:.]/g, '-'))
  return { startedAt: s?.startedAt ?? null, stage: s?.stage ?? null, pid: s?.pid ?? null, updater: s?.updater ?? null, backup, modules: s?.modules ?? null, files: s?.files ?? null, lastAt: s?.at ?? s?.seenAt ?? null, arrivals: s?.arrivals ?? null, owed: s?.owed ?? null }
}

/**
 * The facts a recovery decides by: the record (`before.json`), the lid the cut build closed, the elements it moved aside, the build the
 * core has now against the one before (the record's `coreBuildId`; a record of 873-2 has none — the copy of the build names it), and
 * whether the copy of the core's build is this update's.
 */
function diskOf(root, c) {
  const before = readJson(path.join(root, c.backup, 'before.json'))
  const buildId = readText(path.join(root, '.next', 'BUILD_ID'))?.trim() || null
  const copyDir = lid.backupDir(root)
  const copyId = readText(path.join(copyDir, 'BUILD_ID'))?.trim() || null
  let copyMadeAfter = false
  try { copyMadeAfter = fs.statSync(copyDir).mtimeMs >= Date.parse(c.startedAt ?? '') } catch { /* no copy */ }
  const copyIsThis = !!copyId && (before?.coreBuildId ? copyId === before.coreBuildId : copyMadeAfter)
  const was = before?.coreBuildId ?? (copyIsThis ? copyId : null)
  return {
    before, record: !!before,
    lidClosed: fs.existsSync(lid.stateFile(root)),
    itemsAside: fs.existsSync(lid.asideDir(root)), // 982: even beside a new WEB4-ITEMS — the folder moved aside is the elements
    buildId, copyIsThis,
    newBuild: !!buildId && !!was && buildId !== was,
  }
}

/** untouched — no record, nothing of the node changed · forward — past its check · verify — look first · return — to the record. */
function decide(stage, disk) {
  // 1032: the node had passed its check, only new elements were left (a press that brought nothing but them has no record)
  if (stage === 'arrivals') return 'forward'
  if (!disk.record) return 'untouched'
  if (['after', 'skills', 'cleanup'].includes(stage)) return 'forward'
  // `check` with a record: the post-build check of a run of 873-2 (the first `check` comes before the record)
  if (stage === 'verify' || stage === 'check') return 'verify'
  // a core build that finished on its own (the updater died, the build did not): the lid open, the elements back, a build that is new
  if (stage === 'core' && !disk.lidClosed && !disk.itemsAside && disk.newBuild) return 'verify'
  return 'return'
}

/** The core's git locks older than `olderMs` — only ever called for a dead update, the one writer of the core's git during it. */
function staleLocks(root, { olderMs = 60_000, now = Date.now() } = {}) {
  const g = path.join(root, '.git')
  const gone = []
  try { if (!fs.statSync(g).isDirectory()) return gone } catch { return gone }
  const consider = (f) => {
    try { if (now - fs.statSync(f).mtimeMs > olderMs) { fs.rmSync(f, { force: true }); gone.push(path.relative(root, f)) } } catch { /* none */ }
  }
  for (const n of ['index.lock', 'HEAD.lock', 'ORIG_HEAD.lock', 'MERGE_HEAD.lock', 'MERGE_MSG.lock', 'packed-refs.lock', 'shallow.lock', 'config.lock']) consider(path.join(g, n))
  for (const d of [['refs', 'heads'], ['refs', 'remotes', 'origin'], ['refs', 'tags']]) {
    try { for (const n of fs.readdirSync(path.join(g, ...d))) if (n.endsWith('.lock')) consider(path.join(g, ...d, n)) } catch { /* no folder */ }
  }
  return gone
}

const git = (root, ...a) => spawnSync('git', ['-C', root, ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 32 * 1024 * 1024 })
const worktrees = (root) => (git(root, 'worktree', 'list', '--porcelain').stdout ?? '').split('\n').filter((l) => l.startsWith('worktree ')).map((l) => path.resolve(l.slice(9).trim()))
const removeTree = (root, p) => { git(root, 'worktree', 'remove', '--force', p); fs.rmSync(p, { recursive: true, force: true }) }

/** The update's temporary worktrees (stage 0's, the trial merge's) whose process is dead — known by their own name: the folder they stand
 * in is not compared (✗ CI 46296324823, Windows: git lists the temporary folder in another form than `os.tmpdir()` — slashes, the
 * runner's 8.3 short name — and a cut run's copy was never found). */
function dropTemp(root) {
  const out = []
  for (const p of worktrees(root)) {
    const m = /^fractera-(?:dry|update)-[0-9a-f]+-(\d+)$/.exec(path.basename(p))
    if (!m || alive(Number(m[1]))) continue
    removeTree(root, p)
    out.push(path.basename(p))
  }
  git(root, 'worktree', 'prune')
  return out
}

/** The environment of the recovery: no marks of Next (a child of the core's server would not read its own `.env.local` — ANTI-PATTERNS). */
function cleanEnv(root) {
  return { ...clean.cleanEnv({ root }), FRACTERA_BUILD_LOG: path.join(root, 'logs', 'node-update.log'), FRACTERA_BUILD_WHAT: 'update', FRACTERA_SPAWN_FREE_PID: '1' }
}

/**
 * Launch the recovery of `dead` — the target's `scripts/node-update.mjs --root <root> --recover`. Resolves `{ launched, reason, target,
 * pid }`; a target without `// @recover v1` (older than 873-3) is left as today — the panel says «interrupted».
 */
function launch(root, dead, { from = 'core-start', say = console.log } = {}) {
  const c = cutOf(dead)
  const head = (readText(path.join(root, c.backup, 'head.txt')) ?? '').split('\n').map((l) => l.trim())
  const target = /^[0-9a-f]{40}$/.test(head[1] ?? '') ? head[1] : (git(root, 'rev-parse', 'origin/main').stdout ?? '').trim()
  if (!target || !MARK.test(git(root, 'show', `${target}:scripts/node-update.mjs`).stdout ?? '')) {
    say(`[update-cut] обновление ${c.startedAt} оборвалось на шаге «${c.stage}»; его версия не умеет возвращать после обрыва — панель скажет «прервано»`)
    return { launched: false, reason: 'no-recover' }
  }
  // 1032: the claim first — making the copy below takes seconds, and the core's start, the agents' waiter and the launcher may all see the
  // same dead run in them; whoever claimed it since `dead` was read has it
  const cur = readJson(STATE(root))
  if (cur?.claimedAt && cur.claimedAt !== dead.claimedAt && lives(cur)) return { launched: false, reason: 'claimed' }
  const claimedAt = new Date().toISOString()
  const claim = { state: 'running', stage: 'recover', pid: null, startedAt: claimedAt, claimedAt, updater: target.slice(0, 8), from, backup: c.backup, cut: c, ...(dead.tries ? { tries: dead.tries } : {}) }
  writeState(root, claim)
  const tmp = fs.realpathSync(os.tmpdir())
  // no recovery lives (the caller found the update dead), so a worktree left by a recovery that died is ours to remove (by its name)
  for (const p of worktrees(root)) if (/^fractera-recover-[0-9a-f]{8}-\d+$/.test(path.basename(p))) removeTree(root, p)
  git(root, 'worktree', 'prune')
  const wt = path.join(tmp, `fractera-recover-${target.slice(0, 8)}-${Date.now()}`)
  const add = git(root, 'worktree', 'add', '--quiet', '--detach', wt, target)
  if (add.status !== 0) {
    writeState(root, dead)
    say(`[update-cut] временная копия версии ${target.slice(0, 8)} не создана: ${String(add.stderr ?? '').trim().slice(0, 200)}`)
    return { launched: false, reason: 'worktree' }
  }
  const r = spawnSync(process.execPath, [path.join(wt, 'scripts', 'spawn-free.mjs'), path.join(wt, 'scripts', 'node-update.mjs'), '--root', root, '--recover'], { cwd: root, env: cleanEnv(root), windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8', timeout: 20_000 })
  const pid = Number(String(r.stdout ?? '').trim()) || null
  if (r.status !== 0) {
    writeState(root, dead)
    removeTree(root, wt)
    say(`[update-cut] возврат не запустился (spawn-free: ${r.status ?? r.error?.message})`)
    return { launched: false, reason: 'spawn' }
  }
  // the recovery writes its own pid too; until it does, the claim names it
  const now = readJson(STATE(root))
  if (pid && now?.claimedAt === claimedAt && !now.pid) writeState(root, { ...now, pid })
  say(`[update-cut] обновление ${c.startedAt} оборвалось на шаге «${c.stage}» — возврат запущен версией ${target.slice(0, 8)} (${from}, процесс ${pid ?? '?'})`)
  return { launched: true, reason: 'launched', target, pid, worktree: wt }
}

/**
 * 1032 (✗ fractera.ai, 2026-12-28: the updater ended by itself at the last look of its return; the core never restarted, so nobody took it
 * over: `running` for hours, the person untold): the return of a dead run is started again, `MAX_TRIES` times over all its deaths; after them
 * the end is written as a failure, what the lid had stopped starts, and `scripts/update-tell.mjs` of `scripts` (the folder of the caller's
 * own version — the node's tree may stand halfway) says it to the person. Synchronous: it runs in the last moment of a process.
 */
function takeOver(root, dead, { from, why = '', scripts = path.join(root, 'scripts'), say = console.log } = {}) {
  const tries = (Number(dead.tries) || 0) + 1
  const c = cutOf(dead)
  let cause = why
  if (tries <= MAX_TRIES) {
    const r = launch(root, { ...dead, tries }, { from, say })
    if (r.launched || r.reason === 'claimed') return { ...r, tries }
    cause = [why, r.reason].filter(Boolean).join(', ')
  }
  const reason = `обновление оборвалось на шаге «${c.stage}», и возврат узла не дошёл до конца${tries > MAX_TRIES ? ` за ${MAX_TRIES} попытки` : ''}${cause ? ` (${cause})` : ''} — журнал logs/node-update.log`
  writeState(root, { ...dead, state: 'failed', stage: c.stage, returned: false, reason, cut: c, finishedAt: new Date().toISOString() })
  say(`[update-cut] ${reason}`)
  try { if (lid.itemsBack(root, say) || fs.existsSync(lid.stateFile(root))) lid.openLid(root, say) } catch (e) { say(`[update-cut] ${e instanceof Error ? e.message : e}`) }
  spawnSync(process.execPath, [path.join(scripts, 'update-tell.mjs'), '--root', root], { cwd: root, env: cleanEnv(root), windowsHide: true, stdio: 'ignore', timeout: 120_000 })
  // the copy the last return ran from (this very process, maybe): nobody comes to remove it any more
  try { for (const p of worktrees(root)) if (/^fractera-recover-[0-9a-f]{8}-\d+$/.test(path.basename(p))) removeTree(root, p); git(root, 'worktree', 'prune') } catch { /* the next return removes it */ }
  return { launched: false, reason: 'given-up', tries }
}

/** `server.js`, before Next reads its build: an update cut in the middle is taken over. Never throws, never waits. */
function atCoreStart(root, { say = console.log } = {}) {
  try {
    const dead = deadRun(root)
    if (dead) return launch(root, dead, { from: 'core-start', say })
    return { launched: false, reason: !busy(root) && lid.mendCut(root, say) ? 'build-back' : 'none' }
  } catch (e) {
    say(`[update-cut] ${e instanceof Error ? e.message : e}`)
    return { launched: false, reason: 'error' }
  }
}

module.exports = { ORDER, CLAIM_MS, DEAD_AFTER_MS, MAX_TRIES, takeOver, stateOf, lives, busy, deadRun, cutOf, diskOf, decide, staleLocks, dropTemp, launch, atCoreStart, alive }
