// THE BUILDER'S COPY OF AN ELEMENT'S CODE (node step 983-2): made, caught up with the main folder, put aside, dropped.
//
// Roma, 2026-12-17 (Telegram 2004–2007): the chat, ONE build and ONE matter run at the same time, each with its own memory; the builder works
// in ITS OWN COPY of the code, and the node merges it into the main folder after the checks. The copy is a git worktree inside the element's
// folder, `<element>/.builder`: it moves aside with the element during a core build, and behind a server's wall it is the element's own.
//
// 🔒 IT RUNS AS THE ELEMENT. The core starts `builder-act.mjs` through `builder.cjs` (behind the wall — the helper's `run`, as fe-<id>), so every
// file written here belongs to the element. Only files without a secret are imported (`scripts/dedicated-server/element-readable.txt` opens
// them), and no value of a key is ever printed.
// 🔒 NOTHING OF ANYBODY IS DESTROYED: another build's unfinished work becomes a commit on its own branch `build/<id>`, work on no branch — on
// `build/left-<time>`, a broken copy is moved aside; the main folder's unsaved work is committed there, signed as the machine.
// 🔒 THE THREE SETTINGS FILES ARE LIVE DATA, NOT CODE (`node-records.cjs` JSON3): screens write them into the main folder without a commit. The
// copy gets them as they are live now, hidden from its git (`skip-worktree`: `git add -A`, `commit -a`, `stash`, `checkout .`, `reset --hard`
// leave them alone — measured), so the builder sees and edits the real look, and nobody's domain lands in a commit. What the builder changed is
// carried by key at the merge (983-3): `own` against `live`, both kept in the worktree's private git folder.
import { spawnSync } from 'node:child_process'
import { chmodSync, constants, copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { machineArgs } from '../deploy/git-identity.mjs'
import records from '../deploy/node-records.cjs'
import nodeWrites from '../web4-items/node-writes.cjs'

export const COPY = '.builder'
export const SETTINGS = records.JSON3
const IS_WIN = process.platform === 'win32'
const BUILD_ID = /^[A-Za-z0-9_][A-Za-z0-9_-]{3,63}$/
// what the element's git must never see: the copy itself (without this line its styles LEAK into the site's CSS — measured 2026-12-17), the
// installer's old dependencies, a half-made clone of them, the node's own settings of the agent
const EXCLUDES = [`${COPY}/`, `${COPY}-lost-*/`, 'node_modules.old*/', 'node_modules.part/', '.claude/settings.local.json']
// an untracked file that looks like a key, or a big one, is never committed by the node: it is left where it is and named
const SECRET_LIKE = /(^|\/)(\.env[^/]*|[^/]*\.(pem|key|p12|pfx|keystore)|id_(rsa|dsa|ecdsa|ed25519)[^/]*|[^/]*(secret|credential|token)s?\.(json|txt|ya?ml|env))$/i
const BIG = 10 * 1024 * 1024

export const read = (f) => { try { return readFileSync(f, 'utf8') } catch { return null } }
export const json = (text) => { try { return JSON.parse(text) } catch { return undefined } }
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const real = (p) => { try { return realpathSync(p) } catch { return p } }
const stampOf = () => new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)
/** A refusal in words: a reason for the program, a detail for a person, files when there are any. */
export class Stop extends Error { constructor(reason, detail = '', more = {}) { super(reason); this.reason = reason; this.detail = String(detail).trim().slice(-400); this.more = more } }

export function run(cmd, args, { cwd, input } = {}) {
  const r = spawnSync(cmd, args, { cwd, input, encoding: 'utf8', windowsHide: true, maxBuffer: 256 * 1024 * 1024, shell: IS_WIN && cmd === 'npm', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } })
  return { ok: r.status === 0, rc: r.status ?? 1, out: r.stdout ?? '', err: `${r.stderr ?? ''}${r.error ? r.error.message : ''}` }
}
const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)

/** git in a folder; another git holding the index (the chat's, a matter's) is waited for, at most ten seconds. */
export function git(dir, args, input) {
  for (let i = 0; ; i++) {
    const r = run('git', ['--literal-pathspecs', '-C', dir, ...args], { cwd: dir, input })
    if (r.ok || i >= 10 || !/index\.lock/.test(r.err)) return r
    pause(1000)
  }
}
export const must = (dir, args, reason, input) => { const r = git(dir, args, input); if (!r.ok) throw new Stop(reason, r.err || r.out); return r.out }
export const line = (dir, args) => { const r = git(dir, args); return r.ok ? r.out.trim() : '' }
const gitDirs = new Map() // one program run asks for it a dozen times
const gitDir = (dir) => { if (!gitDirs.get(dir)) gitDirs.set(dir, line(dir, ['rev-parse', '--absolute-git-dir'])); return gitDirs.get(dir) }
export const branchOf = (dir) => line(dir, ['symbolic-ref', '--quiet', '--short', 'HEAD'])
export const contains = (dir, ancestor, tip = 'HEAD') => git(dir, ['merge-base', '--is-ancestor', ancestor, tip]).ok

/** `git status` as records, names unquoted: `{ xy, path }`. */
export function statusOf(dir) {
  return must(dir, ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--no-renames'], 'git-status').split('\0').filter(Boolean).map((l) => ({ xy: l.slice(0, 2), path: l.slice(3) }))
}
export const unmerged = (dir) => must(dir, ['diff', '--name-only', '--diff-filter=U', '-z'], 'git-status').split('\0').filter(Boolean)
/** A merge, a rebase or a pick somebody started in this folder and has not finished. */
export function inProgress(dir) {
  const g = gitDir(dir)
  return ['MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REVERT_HEAD', 'rebase-merge', 'rebase-apply'].find((n) => existsSync(join(g, n))) ?? null
}

// ── the main folder ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
/** The element's LOCAL exclude list names what its git must not see — no commit in the element. */
function exclude(dir) {
  const file = join(dir, '.git', 'info', 'exclude')
  const now = read(file) ?? ''
  const have = new Set(now.split(/\r?\n/).map((l) => l.trim()))
  const miss = EXCLUDES.filter((l) => !have.has(l))
  if (!miss.length) return
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, `${now}${now && !now.endsWith('\n') ? '\n' : ''}# the node's own (core lib/agent-kit/builder-copy.mjs, 983-2)\n${miss.join('\n')}\n`)
}

/** The passport as its last commit plus the element's own changes: the fields only the node writes stay as they were committed. */
export function ownPassport(committed, now) {
  const a = json(committed), b = json(now)
  if (!a || !b) return null
  const out = {}
  for (const k of Object.keys(b)) if (!nodeWrites.NODE_PASSPORT_FIELDS.has(k)) out[k] = b[k]; else if (k in a) out[k] = a[k]
  for (const k of nodeWrites.NODE_PASSPORT_FIELDS) if (k in a && !(k in out)) out[k] = a[k]
  return same(out, a) ? null : `${JSON.stringify(out, null, 2)}\n`
}

/**
 * THE MAIN FOLDER'S WORKING DATA IS COMMITTED (983-2): items of the Mini App, development documents, the passport, whatever stood unsaved — the
 * chat no longer commits, and the copy and its merge see only commits. The rule of «what is somebody's work» is the node's one (`node-writes.cjs`,
 * as the deployments board and the backup to GitHub). → { commit, files, left } — `left`: untracked files the node will not commit by itself.
 * `message` — the commit's own words (a return to an earlier version saves what stood unsaved the same way, `version-back.mjs`).
 */
export function settle(dir, why, message = `node: what stood unsaved in the main folder (${why})`) {
  // a file that came and went between the look and the commit (somebody's temporary one) — looked at again
  for (let i = 0; ; i++) {
    try { return settleOnce(dir, message) } catch (e) { if (i >= 3 || e.reason !== 'main-commit') throw e; pause(500) }
  }
}
function settleOnce(dir, message) {
  const entries = statusOf(dir)
  if (entries.some((e) => /U|^AA$|^DD$/.test(e.xy))) throw new Stop('main-busy', 'a merge with conflicts is open in the main folder')
  const nodes = (p) => nodeWrites.NODE_WRITES.some((re) => re.test(p))
  const staged = entries.filter((e) => nodes(e.path) && !/^[ ?]/.test(e.xy)).map((e) => e.path)
  if (staged.length) git(dir, ['reset', '--quiet', '--', ...staged])
  const add = [], left = []
  let passport = null
  for (const { xy, path } of entries) {
    if (nodes(path)) continue
    if (nodeWrites.PASSPORT_PATHS.has(path) && xy !== '??') {
      const committed = git(dir, ['show', `HEAD:${path}`]), now = read(join(dir, path))
      if (committed.ok && now !== null && json(now) && json(committed.out)) { const text = ownPassport(committed.out, now); if (text) passport = { path, text }; git(dir, ['reset', '--quiet', '--', path]); continue }
    }
    if (xy === '??') {
      let size = 0
      try { size = statSync(join(dir, path)).size } catch { continue }
      if (path.endsWith('/') || SECRET_LIKE.test(path) || size > BIG) { left.push(path); continue }
    }
    add.push(path)
  }
  if (add.length) must(dir, ['add', '-A', '--pathspec-from-file=-', '--pathspec-file-nul'], 'main-commit', add.join('\0'))
  if (passport) {
    const blob = must(dir, ['hash-object', '-w', '--stdin'], 'main-commit', passport.text).trim()
    must(dir, ['update-index', '--cacheinfo', `${line(dir, ['ls-files', '-s', '--', passport.path]).slice(0, 6) || '100644'},${blob},${passport.path}`], 'main-commit')
  }
  if (git(dir, ['diff', '--cached', '--quiet']).ok) return { commit: null, files: 0, left }
  must(dir, [...machineArgs(), 'commit', '--quiet', '--no-verify', '-m', message], 'main-commit')
  return { commit: line(dir, ['rev-parse', 'HEAD']), files: add.length + (passport ? 1 : 0), left }
}

// ── the copy and its settings ───────────────────────────────────────────────────────────────────────────────────────────────────────────
const stateFile = (copy) => join(gitDir(copy), 'fractera-build.json')
export const readState = (copy) => ({ builds: {}, ...(json(read(stateFile(copy)) ?? '') ?? {}) })
export const writeState = (copy, st) => writeFileSync(stateFile(copy), JSON.stringify(st, null, 2))
export const liveSettings = (dir) => Object.fromEntries(SETTINGS.map((f) => [f, read(join(dir, f))]).filter(([, t]) => t !== null))

/** The texts of the copy's hidden settings files. */
export function ownSettings(copy) {
  return Object.fromEntries(hiddenOnes(copy).map((f) => [f, read(join(copy, f))]).filter(([, t]) => t !== null))
}
const hiddenOnes = (copy) => line(copy, ['ls-files', '-v', '--', ...SETTINGS]).split('\n').filter((l) => l.startsWith('S ')).map((l) => l.slice(2))
/** Out of git's way (a switch and a merge stop at them): the files as the commit has them. Their texts go into the state FIRST — a crash loses nothing. */
export function liftSettings(copy, st, build) {
  const own = { ...(st.builds[build]?.own ?? {}), ...ownSettings(copy) }
  if (st.builds[build]) { st.builds[build].own = own; writeState(copy, st) }
  const hidden = hiddenOnes(copy)
  if (hidden.length) { git(copy, ['update-index', '--no-skip-worktree', '--', ...hidden]); git(copy, ['checkout', '--quiet', '--', ...hidden]) }
  return own
}
/** The texts back, hidden from git again (a file git does not know here is only written). */
export function laySettings(copy, texts) {
  for (const [f, text] of Object.entries(texts)) { mkdirSync(dirname(join(copy, f)), { recursive: true }); writeFileSync(join(copy, f), text) }
  const known = Object.keys(texts).length ? line(copy, ['ls-files', '--', ...Object.keys(texts)]).split('\n').filter(Boolean) : []
  if (known.length) must(copy, ['update-index', '--skip-worktree', '--', ...known], 'settings')
}
/** One settings file, three ways: what changed live since `live` wins, then the builder's own change, then the live value. */
export function mergeSetting(live, now, own) {
  if (own == null || now == null) return now ?? own ?? live
  const a = json(live ?? '{}'), b = json(now), c = json(own)
  if (a === undefined || b === undefined || c === undefined || same(b, c)) return now
  return `${JSON.stringify(records.merge3(a, b, c), null, 2)}\n`
}

/** Is `.builder` this element's worktree, whole? */
export const ours = (dir, copy) => existsSync(join(copy, '.git')) && real(line(copy, ['rev-parse', '--show-toplevel'])) === real(copy) && real(dirname(dirname(gitDir(copy)))) === real(join(dir, '.git'))
/** The worktree stands: made at the first build, repaired after the element's folder moved, a broken one put beside and made again. */
function ensureCopy(dir, copy) {
  gitDirs.clear()
  let lost = null
  if (existsSync(copy) && !ours(dir, copy)) { git(dir, ['worktree', 'repair', copy]); gitDirs.clear() }
  if (existsSync(copy) && !ours(dir, copy)) { lost = `${COPY}-lost-${stampOf()}`; renameSync(copy, join(dir, lost)) }
  if (existsSync(copy)) return { made: false, lost }
  git(dir, ['worktree', 'prune'])
  must(dir, ['worktree', 'add', '--quiet', '--detach', copy, 'HEAD'], 'worktree')
  gitDirs.clear()
  return { made: true, lost }
}

/** The build in the copy steps aside: its settings kept in the state, its unfinished files a commit on its own branch. */
function park(copy, st) {
  const id = /^build\/(.+)$/.exec(branchOf(copy))?.[1] ?? null
  liftSettings(copy, st, id)
  if (inProgress(copy) === 'MERGE_HEAD' && unmerged(copy).length) must(copy, ['merge', '--abort'], 'park')
  if (!statusOf(copy).length && !inProgress(copy)) return
  if (!id) must(copy, ['switch', '--quiet', '-c', `build/left-${stampOf()}`], 'park')
  must(copy, ['add', '-A'], 'park')
  must(copy, [...machineArgs(), 'commit', '--quiet', '--no-verify', '--allow-empty', '-m', 'node: unfinished work of this build, kept'], 'park')
}
/**
 * The main folder's new commits into the build's branch. A conflict stays open in the copy — the builder resolves it; → its files. A settings
 * file never waits for anybody: in git it is only a base, the live file rules.
 */
export function catchUp(copy, head) {
  if (contains(copy, head)) return []
  const r = git(copy, [...machineArgs(), 'merge', '--quiet', '--no-edit', '-m', 'node: what came into the main folder since this build started', head])
  if (r.ok) return []
  const files = unmerged(copy)
  if (!files.length) { if (inProgress(copy)) git(copy, ['merge', '--abort']); throw new Stop('catch-up', r.err || r.out) }
  for (const f of files.filter((x) => SETTINGS.includes(x))) { git(copy, ['checkout', '--theirs', '--', f]); git(copy, ['add', '--', f]) }
  const left = files.filter((x) => !SETTINGS.includes(x))
  if (!left.length) must(copy, [...machineArgs(), 'commit', '--quiet', '--no-verify', '--no-edit'], 'catch-up')
  return left
}

/** The main folder's work into the build's branch, the copy's settings brought to what is live now — put back whatever came of the merge. → conflicts */
export function bring(dir, copy, st, build, head) {
  const was = st.builds[build]?.live ?? {}
  const own = liftSettings(copy, st, build)
  try { return catchUp(copy, head) } finally {
    const now = liveSettings(dir)
    laySettings(copy, Object.fromEntries(SETTINGS.filter((f) => f in now || f in own).map((f) => [f, mergeSetting(was[f], now[f], own[f])])))
    st.builds[build] = { live: now }
    writeState(copy, st)
  }
}

// ── its dependencies, its environment, its agent's settings ─────────────────────────────────────────────────────────────────────────────
const packagesOf = (file) => json(read(file) ?? '')?.packages ?? null
/** Are these installed dependencies the ones that lock asks for? npm writes its own record of what it installed, `node_modules/.package-lock.json`. */
export function modulesFit(lockDir, modulesDir) {
  const lock = packagesOf(join(lockDir, 'package-lock.json')), got = packagesOf(join(modulesDir, '.package-lock.json'))
  if (!lock || !got) return false
  for (const [p, g] of Object.entries(got)) if (!lock[p] || lock[p].version !== g.version || (lock[p].integrity && g.integrity && lock[p].integrity !== g.integrity)) return false
  // an optional one may be missing: another system's binary
  return Object.entries(lock).every(([p, l]) => p === '' || got[p] || l.optional || l.devOptional || l.link)
}
/** A folder tree twice for the price of none where the disk can: APFS clones, Linux reflinks, else hard links, else a copy. → how */
export function cloneTree(from, to) {
  const tried = (cmd, args) => { if (run(cmd, args).ok) return true; rmSync(to, { recursive: true, force: true }); return false }
  if (process.platform === 'darwin' && tried('cp', ['-c', '-R', from, to])) return 'clone'
  if (process.platform === 'linux') {
    const npmsOwn = join(from, '.package-lock.json'), probe = `${to}.probe`
    const reflink = run('cp', ['--reflink=always', npmsOwn, probe]).ok
    rmSync(probe, { force: true })
    if (reflink && tried('cp', ['-a', '--reflink=always', from, to])) return 'clone'
    // hard links, as pnpm keeps a project: a program replaces a file, it does not write into it — npm's own record alone is written in place
    if (tried('cp', ['-al', from, to])) {
      rmSync(join(to, '.package-lock.json'), { force: true })
      copyFileSync(npmsOwn, join(to, '.package-lock.json'))
      return 'links'
    }
    if (tried('cp', ['-a', from, to])) return 'copy'
  }
  cpSync(from, to, { recursive: true, verbatimSymlinks: true, mode: constants.COPYFILE_FICLONE })
  return 'copy'
}
function bringModules(dir, copy) {
  const to = join(copy, 'node_modules')
  if (modulesFit(copy, to)) return 'kept'
  const part = `${to}.part`, old = `${to}.old`
  for (const d of [part, old]) rmSync(d, { recursive: true, force: true })
  if (existsSync(to)) renameSync(to, old)
  let how
  if (modulesFit(copy, join(dir, 'node_modules'))) {
    how = cloneTree(join(dir, 'node_modules'), part)
    renameSync(part, to) // whole or not at all: a clone cut in the middle keeps the name `.part`
  } else {
    const r = run('npm', ['ci', '--prefer-offline', '--no-audit', '--no-fund'], { cwd: copy })
    if (!r.ok) throw new Stop('npm-ci', (r.out + r.err).split('\n').filter((l) => /npm (error|ERR)/i.test(l)).slice(0, 6).join(' · ') || r.err)
    how = 'installed'
  }
  rmSync(old, { recursive: true, force: true })
  return how
}

/**
 * The element's own environment turned to the copy: a path inside the element's folder becomes the copy's; `ELEMENT_COPY` — a server started
 * here is no second element (no clock, no signals of CONFIG: the template's `instrumentation.ts`); CONFIG's address is empty (it keeps ONE
 * listener per name: the copy would take the live one's place). The legal texts stay the live folder's: they are not in git.
 */
export function copyEnv(text, { dir, copy, port }) {
  const set = { ELEMENT_COPY: '1', ELEMENT_DIR: copy, PORT: port ? String(port) : '', CONFIG_SERVICE_URL: '' }
  const out = ['# written by the node for the builder\'s copy (983-2) at every build — the element\'s own file is one folder up']
  for (const l of String(text ?? '').split(/\r?\n/)) {
    const m = l.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(["']?)(.*)$/)
    if (!m) { out.push(l); continue }
    if (m[1] in set) continue
    const inside = m[1] !== 'LEGAL_CONFIG_DIR' && (m[3] === dir || m[3] === `${dir}${m[2]}` || m[3].startsWith(`${dir}/`) || m[3].startsWith(`${dir}\\`))
    out.push(inside ? `${m[1]}=${m[2]}${copy}${m[3].slice(dir.length)}` : l)
  }
  return `${out.join('\n').trimEnd()}\n${Object.entries(set).map(([k, v]) => `${k}=${v}`).join('\n')}\n`
}
const posix = (p) => p.replace(/\\/g, '/').replace(/^([A-Za-z]):/, (_, d) => `/${d.toLowerCase()}`)
/** The agent's settings of the main folder for the copy: it may edit the copy, and only the copy's instruction is read. */
export function copySettings(text, { dir, copy }) {
  const s = json(text ?? '') ?? {}
  const md = ['CLAUDE.md', 'CLAUDE.local.md'].map((f) => join(dir, f))
  // the element's agent skips the copy's instruction (scripts/element-isolate.mjs); the builder must read it: it is its only one
  const own = join(copy, 'CLAUDE.md').replace(/\\/g, '/')
  s.claudeMdExcludes = [...new Set([...(s.claudeMdExcludes ?? []).filter((p) => p.replace(/\\/g, '/') !== own), ...md, ...md.map((p) => p.replace(/\\/g, '/'))])]
  const mine = `Edit(/${posix(dir)}/**)`
  if (Array.isArray(s.permissions?.allow)) s.permissions.allow = s.permissions.allow.map((r) => (r === mine ? `Edit(/${posix(copy)}/**)` : r))
  return `${JSON.stringify(s, null, 2)}\n`
}
function writeClosed(file, text) {
  mkdirSync(dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.tmp`
  writeFileSync(tmp, text, { mode: 0o600 })
  renameSync(tmp, file)
  try { chmodSync(file, 0o600) } catch { /* Windows */ }
}

// ── the acts ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
/**
 * The build that landed last goes on where it stands (the person said «no, red» after the merge, in the same run or in the next): `land` left the
 * copy on no branch — its branch again, its settings counted from the live ones of that landing. Unfinished files stay its own.
 */
export function again(copy, st, build) {
  if (st.landed?.build !== build || branchOf(copy)) return
  must(copy, ['switch', '--quiet', '-c', `build/${build}`], 'branch')
  st.builds[build] = { live: st.landed.live }
  delete st.landed
  writeState(copy, st)
}

/** The copy ready for the build `build`: its branch, the main folder's work in it, its dependencies, its environment. */
export function take({ dir, build, port = null }) {
  if (!BUILD_ID.test(String(build ?? ''))) throw new Stop('bad-build-id')
  const copy = join(dir, COPY), want = `build/${build}`
  const t0 = Date.now(), ms = {}
  const timed = (name, fn) => { const t = Date.now(); const r = fn(); ms[name] = Date.now() - t; return r }
  // D8: a template that does not know the copy would start a second clock in it
  if (!/\bELEMENT_COPY\b/.test(read(join(dir, 'instrumentation.ts')) ?? '')) throw new Stop('no-builder')
  if (!line(dir, ['rev-parse', '--verify', '--quiet', 'HEAD'])) throw new Stop('no-commits')
  if (inProgress(dir)) throw new Stop('main-busy', `${inProgress(dir)} in the main folder`)
  exclude(dir)
  const { made, lost } = timed('worktree', () => ensureCopy(dir, copy))
  const settled = timed('settle', () => settle(dir, `before the build ${build}`))
  const head = line(dir, ['rev-parse', 'HEAD'])
  const st = readState(copy)
  again(copy, st, build)
  let conflict = [], fresh = false
  const mine = branchOf(copy) === want
  timed('branch', () => {
    if (!mine) {
      park(copy, st)
      fresh = !line(copy, ['rev-parse', '--verify', '--quiet', `refs/heads/${want}`])
      must(copy, ['switch', '--quiet', ...(fresh ? ['-c', want, head] : [want])], 'branch')
    }
    // the same build goes on with its own unfinished files as they stand: the main folder's news reach it at its next clean take or at the merge
    if (mine && (inProgress(copy) || statusOf(copy).length)) { conflict = unmerged(copy); return }
    conflict = bring(dir, copy, st, build, head)
  })
  const modules = timed('modules', () => bringModules(dir, copy))
  writeClosed(join(copy, '.env.local'), copyEnv(read(join(dir, '.env.local')), { dir, copy, port }))
  writeClosed(join(copy, '.claude', 'settings.local.json'), copySettings(read(join(dir, '.claude', 'settings.local.json')), { dir, copy }))
  return { ok: true, copy, branch: want, made, fresh, lost, head, settled: settled.commit, left: settled.left, conflict, modules, ms: { ...ms, all: Date.now() - t0 } }
}

/** What stands in the copy now. */
export function status({ dir }) {
  const copy = join(dir, COPY)
  if (!existsSync(copy)) return { ok: true, exists: false }
  if (!ours(dir, copy)) return { ok: true, exists: true, whole: false }
  const branch = branchOf(copy) || null, head = line(dir, ['rev-parse', 'HEAD'])
  const [behind, ahead] = line(copy, ['rev-list', '--left-right', '--count', `${head}...HEAD`]).split(/\s+/).map(Number)
  const waiting = line(dir, ['for-each-ref', '--format=%(refname:short)', '--no-merged', 'HEAD', 'refs/heads/build/']).split('\n').filter(Boolean)
  return { ok: true, exists: true, whole: true, branch, build: /^build\/(.+)$/.exec(branch ?? '')?.[1] ?? null, ahead, behind, unsaved: statusOf(copy).length, conflict: unmerged(copy), waiting, modules: modulesFit(copy, join(copy, 'node_modules')) }
}

/** The copy goes; unfinished work stays in git, on its branch — the names of such branches are the answer. */
export function drop({ dir }) {
  const copy = join(dir, COPY)
  if (existsSync(copy) && ours(dir, copy)) {
    park(copy, readState(copy))
    if (!git(dir, ['worktree', 'remove', '--force', copy]).ok) rmSync(copy, { recursive: true, force: true })
  } else if (existsSync(copy)) renameSync(copy, join(dir, `${COPY}-lost-${stampOf()}`))
  git(dir, ['worktree', 'prune'])
  return { ok: true, exists: existsSync(copy), waiting: line(dir, ['for-each-ref', '--format=%(refname:short)', '--no-merged', 'HEAD', 'refs/heads/build/']).split('\n').filter(Boolean) }
}
