// THE TRANSITION IS TESTED, NOT ONLY THE DESTINATION (node step 743-6; runs in CI on three systems, D42 — not in the node's prebuild).
// ✗ 2026-11-14: a node ran its own old updater, so a fix in the target never ran (the test server rolled back at the merge); a transition
// hung on one entry point was missed; a collision was discovered minutes into an update. Fixtures are built from this commit's own files
// (`git archive` without eol conversion — Windows' autocrlf — so a shallow CI checkout is enough): a fork = this commit + one change; nodes =
// this commit + their own commit (as every install makes one), with no git identity they may use. Stand-ins (`scripts/test-kit/`): npm, npx
// and pm2 — the pm2 stand-in really starts the fixture's element servers and a stand-in core, so the update's look meets real sockets.
// Cases:
//   (a) stage 0 → the TARGET's updater runs (its canary printed, `updater` = the target), the merge is the machine's, the migrations ran
//       and their ledger returned with the node when the guards stopped it, no worktree left;   (b) the node's own updater directly → no
//       canary (negative control of the handoff);   (c) a node commit that collides with the fork → `--preflight` names the file, the real
//       update is refused at «preflight», untouched;   (d) a target without `// @handoff v1` → the node's own updater runs, said in one line.
// 873-2 (Roma 2026-11-29, Telegram 2121: «чтобы я в любой момент мог сделать обновление без безопасно») — a node with a pinned native
// element `alpha` (its own repository with tags) and a born one `solo`, installed and running; after each break the node must be exactly as
// it was — the core's HEAD and working tree, the registry byte for byte, the migrations' ledger, the core's build, each element's HEAD,
// stamp, env file, live build and dependencies, and which processes run from which build:
//   (e) alpha's new tag fails to build · (f) the core build fails · (g) a good build whose alpha answers its door 404 — the check fails ·
//   (h) a second press after (f) runs again to the same break, never «nothing to update» · (i) a good update ends new, checked, every copy
//   dropped · (j) negative control: the released updater before 873-2 (d93112fe, when this checkout has it) leaves the node NEW at (f) ·
//   (k) `check:migrations` refuses a migration without «keeps»; (l) the room: a margin above the free disk → refused, nothing touched.
// 873-3 (the same words of Roma) — an update CUT in the middle, its processes killed at a hang point of the stand-ins (the core build, an
// element's build, the skills): (o) a power cut (the reader and every app dead too) → the stub's resurrect → the core's start takes it over
// → the node exactly as before · (p) only the update's processes killed → the build reader opens the lid → the core starts → as before ·
// (q) cut in the elements' stage, the core never down → the next press returns the node first, then its own update returns to that same
// node · (r) a power cut past the check → resurrect → finished forward · (s) the agents' waiter meets the dead updater → launches the
// recovery · (t) a dead update cut before its record → untouched · (u) negative control: a target without `// @recover v1` → after the
// same power cut the node is NOT as before · (v) the decision table, the liveness of a state, the stale locks.
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { appendFileSync, chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync, realpathSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
const KIT = join(REPO, 'scripts', 'test-kit')
// 873-4: on GitHub's Linux, a branch `new-step-<N>-real-<a|b|c>` makes the runner a REAL server and updates it with planned breaks instead
// of this stand (scripts/node-update-real.test.mjs, plan new-steps/873/873-4.md) — the workflow file is not ours to change (no `workflow`
// scope), so the branch's name is the switch; every other push runs the stand below.
if (process.env.GITHUB_ACTIONS === 'true' && process.platform === 'linux' && /^new-step-\d+-real-[a-z]$/.test(process.env.GITHUB_REF_NAME ?? '')) {
  const real = spawnSync(process.execPath, [join(REPO, 'scripts', 'node-update-real.test.mjs')], { stdio: 'inherit' })
  process.exit(real.status ?? 1)
}
const check = createRequire(import.meta.url)('../lib/deploy/node-check.cjs')
const base = realpathSync(mkdtempSync(join(tmpdir(), 'node-update-test-')))
const T = (...a) => ['-c', 'user.name=Test', '-c', 'user.email=test@test.invalid', ...a]
const git = (cwd, ...a) => {
  // the fixtures are made under the same git config as the updater runs with (✗ CI windows: the system autocrlf checked them out with
  // CRLF, the updater without it saw them changed)
  const r = spawnSync('git', a, { cwd, env, encoding: 'utf8', windowsHide: true, maxBuffer: 256 * 1024 * 1024 })
  if (r.status !== 0) throw new Error(`git ${a.join(' ')} in ${cwd}: ${r.stderr}`)
  return r.stdout.trim()
}
let passed = 0
// `NODE_UPDATE_ONLY=i,j` — only those cases (a debugging aid; CI runs them all)
const ONLY = process.env.NODE_UPDATE_ONLY ? process.env.NODE_UPDATE_ONLY.split(',') : null
const t = async (name, fn) => {
  const letter = /^\((\w)\)/.exec(name)?.[1]
  if (ONLY && letter && !ONLY.includes(letter)) return console.log(`  - ${name} (skipped: NODE_UPDATE_ONLY)`)
  await fn(); passed += 1; console.log(`  ✓ ${name}`)
}

// a person with nobody's identity: an empty home, no global or system config; npm, npx and pm2 are the test kit's
const home = join(base, 'home'); mkdirSync(home)
const bin = join(base, 'bin'); mkdirSync(bin)
for (const [name, file] of [['npm', 'fake-npm.mjs'], ['npx', 'fake-npx.mjs'], ['pm2', 'pm2-stub.mjs']]) {
  writeFileSync(join(bin, name), `#!/bin/sh\nexec "${process.execPath}" "${join(KIT, file)}" "$@"\n`); chmodSync(join(bin, name), 0o755)
  writeFileSync(join(bin, `${name}.cmd`), `@"${process.execPath}" "${join(KIT, file)}" %*\r\n`)
}
writeFileSync(join(home, '.gitconfig-empty'), '')
const env = {}
for (const [k, v] of Object.entries(process.env)) if (!/^(GIT_|CLAUDECODE|NEXT_|__NEXT|FRACTERA_|PM2_STUB|FAKE_)/.test(k)) env[k] = v
Object.assign(env, {
  HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: home, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: join(home, '.gitconfig-empty'),
  FRACTERA_NO_WAKE: '1', FRACTERA_CHECK_WAIT_MS: '15000', FRACTERA_CHECK_GAP_MS: '300', PM2_STUB_STATE: join(base, 'pm2-plain.json'),
  PATH: `${bin}${delimiter}${process.env.PATH}`,
})
// this process asks pm2 too (the look) — through the same stand-in, never the machine's own pm2; 873-3: and a recovery it launches (the
// waiter's case) runs with the stand's short waits, waking nobody
process.env.PATH = env.PATH
Object.assign(process.env, { FRACTERA_NO_WAKE: '1', FRACTERA_CHECK_WAIT_MS: env.FRACTERA_CHECK_WAIT_MS, FRACTERA_CHECK_GAP_MS: env.FRACTERA_CHECK_GAP_MS })

// 873-2: the update decides by the node's look at itself whether to stay new or return whole — its own test runs first, from here,
// because CI runs this file (a workflow file is not changed for it: the node's GitHub key may not push workflows).
{
  const look = spawnSync(process.execPath, [join(REPO, 'scripts', 'node-check.test.mjs')], { stdio: 'inherit', windowsHide: true })
  assert.equal(look.status, 0, 'scripts/node-check.test.mjs failed')
}

const listen = (p) => new Promise((ok) => { const s = createServer().once('error', () => ok(false)).listen(p, '127.0.0.1', () => s.close(() => ok(true))) })
async function freePorts(n, from) { const out = []; for (let p = from; out.length < n && p < 25670; p++) if (await listen(p)) out.push(p); return out }
const alive = (pid) => { if (!pid) return false; try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' } }
const stub = (file) => { try { return JSON.parse(readFileSync(file, 'utf8')).apps } catch { return {} } }
const killAll = (file) => { for (const a of Object.values(stub(file))) if (alive(a.pid)) try { process.kill(a.pid) } catch { /* gone */ } }
const stubs = []

try {
  const [CORE, ALPHA, SOLO, BETA] = await freePorts(4, 25400)
  const work = join(base, 'forkwork'); mkdirSync(work)
  const tar = spawnSync('git', ['-c', 'core.autocrlf=false', 'archive', '--format=tar', 'HEAD'], { cwd: REPO, maxBuffer: 512 * 1024 * 1024 })
  assert.equal(tar.status, 0, String(tar.stderr))
  assert.equal(spawnSync('tar', ['-xf', '-'], { cwd: work, input: tar.stdout }).status, 0)

  // an element's own repository: a passport, an env example, a lock, and a build.mjs that makes a standalone server — or breaks
  const elementFiles = (dir, id, port, version, how, { one = false } = {}) => {
    // `one` — an element with ONE build folder (no distDirEnv): the installer copies its standalone aside before the build (standalone-prev)
    writeFileSync(join(dir, 'OWN-SERVICE-PROPS.json'), JSON.stringify({ id, name: id, env: { file: '.env', example: '.env.example' }, runtime: one ? { build: true } : { build: true, distDirEnv: 'NEXT_DIST_DIR' }, health: { path: '/api/health' }, port: { desired: port } }, null, 2) + '\n')
    writeFileSync(join(dir, '.env.example'), '# kind: derived\nPORT=\n# kind: own\nGREETING=hello\n')
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: id, version: version.slice(1), private: true, scripts: { build: 'node build.mjs' } }, null, 2) + '\n')
    writeFileSync(join(dir, 'package-lock.json'), JSON.stringify({ name: id, lockfileVersion: 3, packages: { '': { name: id }, ...(version === 'v0.0.1' ? {} : { 'node_modules/left-pad': { version: version.slice(1) } }) } }, null, 2) + '\n')
    const door = how === 'door404' ? 404 : 200
    const server = `const h = require('http'); h.createServer((q, r) => { if (q.url === '/api/health') { r.writeHead(${door}); return r.end('{"version":"${version}"}') } r.writeHead(200); r.end('${id} ${version}') }).listen(Number(process.env.PORT), process.env.HOSTNAME || '127.0.0.1')\n`
    writeFileSync(join(dir, 'build.mjs'), how === 'nobuild'
      ? "console.error('test: the element build fails'); process.exit(1)\n"
      // 873-3: a build that never ends — it names its pid where the test waits for it, and the test cuts the update right there
      : how === 'hang' ? "import { writeFileSync } from 'node:fs'\nwriteFileSync(process.env.FAKE_HANG_MARK, String(process.pid))\nsetInterval(() => {}, 1 << 30)\n"
      : `import { mkdirSync, writeFileSync } from 'node:fs'\nconst d = process.env.NEXT_DIST_DIR || '.next'\nmkdirSync(d + '/standalone', { recursive: true })\nwriteFileSync(d + '/standalone/server.js', ${JSON.stringify(server)})\nwriteFileSync(d + '/BUILD_ID', '${id}-${version}-' + Date.now())\n`)
  }
  const alphaWork = join(base, 'alpha-work'); mkdirSync(alphaWork)
  git(alphaWork, 'init', '-q', '-b', 'main')
  for (const [v, how] of [['v0.0.1', 'good'], ['v0.0.2', 'good'], ['v0.0.3', 'nobuild'], ['v0.0.4', 'door404'], ['v0.0.5', 'hang']]) {
    elementFiles(alphaWork, 'alpha', ALPHA, v, how)
    git(alphaWork, 'add', '-A'); git(alphaWork, ...T('commit', '-q', '-m', v)); git(alphaWork, 'tag', v)
  }
  const ALPHA_GIT = join(base, 'alpha.git')
  git(base, 'clone', '-q', '--bare', alphaWork, ALPHA_GIT)
  const tagCommit = (v) => git(alphaWork, 'rev-parse', `${v}^{commit}`)
  const betaWork = join(base, 'beta-work'); mkdirSync(betaWork)
  git(betaWork, 'init', '-q', '-b', 'main')
  for (const v of ['v1.0.0', 'v1.0.1']) {
    elementFiles(betaWork, 'beta', BETA, v, 'good', { one: true })
    git(betaWork, 'add', '-A'); git(betaWork, ...T('commit', '-q', '-m', v)); git(betaWork, 'tag', v)
  }
  const BETA_GIT = join(base, 'beta.git')
  git(base, 'clone', '-q', '--bare', betaWork, BETA_GIT)

  // the fork's registry: one pinned native element (the base of every node)
  const REG = 'WEB4-ITEMS-REGISTRY/web4-items.json'
  const alphaEntry = { id: 'alpha', repo: ALPHA_GIT, version: 'v0.0.1', port: ALPHA, kind: 'core' }
  const betaEntry = { id: 'beta', repo: BETA_GIT, version: 'v1.0.0', port: BETA, kind: 'core' }
  writeFileSync(join(work, REG), JSON.stringify({ _: 'the update test fixture', services: [alphaEntry, betaEntry] }, null, 2) + '\n')
  git(work, 'init', '-q', '-b', 'main'); git(work, 'add', '-A'); git(work, ...T('commit', '-q', '-m', 'base'))
  const BASE = git(work, 'rev-parse', 'HEAD')
  const bare = join(base, 'fork.git')
  git(base, 'clone', '-q', '--bare', work, bare)
  const target = (msg, change) => {
    git(work, 'reset', '-q', '--hard', BASE); change(work)
    git(work, ...T('commit', '-q', '-am', msg)); git(work, 'push', '-q', '-f', bare, 'HEAD:main')
    return git(work, 'rev-parse', '--short=8', 'HEAD')
  }
  const edit = (dir, file, from, to) => { const p = join(dir, file); const s = readFileSync(p, 'utf8'); assert.ok(s.includes(from), `${file} has «${from}»`); writeFileSync(p, s.replace(from, to)) }
  // a target moves alpha to `v` and beta (one build folder) to v1.0.1 — so every break meets both kinds of element build
  const pin = (v) => (w) => { edit(w, REG, '"version": "v0.0.1"', `"version": "${v}"`); edit(w, REG, '"version": "v1.0.0"', '"version": "v1.0.1"') }
  const node = (name, own) => {
    const dir = join(base, name)
    git(base, 'clone', '-q', bare, dir); git(dir, 'reset', '-q', '--hard', BASE); git(dir, 'config', 'user.useConfigOnly', 'true')
    mkdirSync(join(dir, 'logs'), { recursive: true }); writeFileSync(join(dir, 'logs', 'origin.json'), '{"verdict":"fork"}\n')
    if (own) own(dir); else appendFileSync(join(dir, 'development-docs', 'development-steps', 'current-steps.md'), '\nThe node itself, written at install.\n')
    git(dir, ...T('commit', '-q', '-am', 'the node own commit (as every install makes one)'))
    return dir
  }
  const run = (dir, script, ...args) => spawnSync(process.execPath, [join(dir, 'scripts', script), ...args], { cwd: dir, env, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 })
  const state = (dir) => JSON.parse(readFileSync(join(dir, 'data', 'node', 'node-update.json'), 'utf8'))
  const worktrees = (dir) => git(dir, 'worktree', 'list').split('\n').filter(Boolean).length
  const copies = () => new Set(readdirSync(realpathSync(tmpdir())).filter((f) => /^fractera-(update|dry|recover)-/.test(f)))
  const before = copies()
  const ours = () => [...copies()].filter((f) => !before.has(f)).length

  const canary = target('canary', (w) => edit(w, 'scripts/node-update.mjs', "stage('check', 'проверка')", "stage('check', 'проверка'); say('CANARY-TARGET-UPDATER')"))
  await t('(a) stage 0: the target\'s own updater runs, its merge is the machine\'s, the migrations ran and their ledger returned, no worktree left', () => {
    const dir = node('a')
    const r = run(dir, 'node-update-stage0.mjs')
    assert.match(r.stdout, new RegExp(`stage 0: the update is run by the target ${canary}`))
    assert.match(r.stdout, /CANARY-TARGET-UPDATER/)
    const s = state(dir)
    assert.equal(s.updater, canary); assert.equal(s.stage, 'guards', `stopped by the fake npm after the merge: ${s.reason}`)
    const merge = git(dir, 'reflog', '--format=%H %gs').split('\n').find((l) => / merge origin\/main/.test(l))?.split(' ')[0]
    assert.ok(merge, 'the merge happened')
    assert.equal(git(dir, 'log', '-1', '--format=%an <%ae> / %cn <%ce>', merge), 'Fractera node <node@fractera.invalid> / Fractera node <node@fractera.invalid>')
    assert.match(r.stdout, /741-2-place-record/, 'the migrations ran in the update')
    assert.equal(existsSync(join(dir, 'data', 'node', 'migrations.json')), false, '873-2: the ledger returned with the node (it had none)')
    assert.equal(s.returned, true, r.stdout.slice(-1500))
    assert.equal(worktrees(dir), 1)
  })
  await t('(b) negative: the node\'s own updater run directly prints no canary', () => {
    const dir = node('b')
    const r = run(dir, 'node-update.mjs')
    assert.doesNotMatch(r.stdout, /CANARY-TARGET-UPDATER/); assert.match(r.stdout, /обновляет: сам узел/)
  })

  target('the target changes a serve.mjs line', (w) => edit(w, 'scripts/serve.mjs', 'Собираю сайт заново', 'Собираю сайт заново (the target words)'))
  await t('(c) a collision: --preflight names the file and writes nothing; the real update is refused at «preflight», the node untouched', () => {
    const dir = node('c', (d) => edit(d, 'scripts/serve.mjs', 'Собираю сайт заново', 'Собираю сайт заново (the node own words)'))
    const head = git(dir, 'rev-parse', 'HEAD')
    const pre = run(dir, 'node-update-stage0.mjs', '--preflight')
    const line = pre.stdout.split('\n').find((l) => l.startsWith('===NODE_UPDATE_PREFLIGHT=== '))
    assert.ok(line, pre.stdout + pre.stderr)
    const v = JSON.parse(line.slice('===NODE_UPDATE_PREFLIGHT=== '.length))
    assert.equal(v.ok, false); assert.deepEqual(v.conflicts, ['scripts/serve.mjs'])
    assert.equal(existsSync(join(dir, 'data', 'node', 'node-update.json')), false, 'the preflight writes no state')
    run(dir, 'node-update-stage0.mjs')
    const s = state(dir)
    assert.equal(s.state, 'refused'); assert.equal(s.stage, 'preflight'); assert.deepEqual(s.conflicts, ['scripts/serve.mjs'])
    assert.equal(existsSync(join(dir, 'logs', 'node-update')), false, 'no backup was made')
    assert.equal(git(dir, 'rev-parse', 'HEAD'), head); assert.equal(git(dir, 'status', '--porcelain'), '')
  })
  target('a target without the handoff mark', (w) => edit(w, 'scripts/node-update.mjs', '// @handoff v1', '// (the handoff mark removed)'))
  await t('(d) a target without «// @handoff v1»: the node\'s own updater runs, said in one line', () => {
    const r = run(node('d'), 'node-update-stage0.mjs')
    assert.match(r.stdout, /this node's own updater \(the target has no @handoff v1\)/)
  })

  // ── 873-2: a node that runs — installed elements, a built core, processes up ───────────────────────────────────────────────────
  const vectorsSha = JSON.parse(readFileSync(join(REPO, 'lib', 'agent-kit', 'skills', 'catalog', 'release.json'), 'utf8')).vectorsSha
  async function prepare(name, own) {
    const dir = node(name, own)
    const e = { ...env, PM2_STUB_STATE: join(base, `pm2-${name}.json`), FAKE_NPM_PREBUILD: 'pass' }
    stubs.push(e.PM2_STUB_STATE)
    copyFileSync(join(dir, '.env.local.example'), join(dir, '.env.local'))
    writeFileSync(join(dir, 'logs', 'runtime.json'), JSON.stringify({ port: CORE, hostname: '127.0.0.1' }) + '\n')
    mkdirSync(join(dir, 'data', 'node', 'skills-catalog'), { recursive: true })
    writeFileSync(join(dir, 'data', 'node', 'skills-catalog', 'manifest.json'), JSON.stringify({ vectorsSha }) + '\n') // the catalog in place: no download
    const solo = join(dir, 'WEB4-ITEMS', 'user', 'solo'); mkdirSync(solo, { recursive: true })
    git(solo, 'init', '-q', '-b', 'main'); elementFiles(solo, 'solo', SOLO, 'v0.3.0', 'good'); git(solo, 'add', '-A'); git(solo, ...T('commit', '-q', '-m', 'born'))
    const reg = JSON.parse(readFileSync(join(dir, REG), 'utf8'))
    reg.services.push({ id: 'solo', repo: null, version: 'v0.3.0', born: { from: 'custom', version: 'v0.3.0' }, kind: 'user', app: 'project', port: SOLO })
    writeFileSync(join(dir, REG), JSON.stringify(reg, null, 2) + '\n')
    const inst = spawnSync(process.execPath, [join(dir, 'scripts', 'services-install.mjs')], { cwd: dir, env: e, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 })
    assert.equal(inst.status, 0, `the first install: ${inst.stdout.slice(-2500)}${inst.stderr.slice(-800)}`)
    assert.equal(spawnSync(process.execPath, [join(KIT, 'fake-npx.mjs'), 'next', 'build'], { cwd: dir, windowsHide: true }).status, 0)
    // as on a real node: the elements, the core, and the two watchers the installer would otherwise start during the update
    for (const app of ['fractera-svc-alpha', 'fractera-svc-beta', 'fractera-svc-solo', 'fractera-web4', 'fractera-elements-watch', 'fractera-gatekeeper']) {
      assert.equal(spawnSync(process.execPath, [join(KIT, 'pm2-stub.mjs'), 'start', 'ecosystem.config.cjs', '--only', app], { cwd: dir, env: e, windowsHide: true }).status, 0, app)
    }
    process.env.PM2_STUB_STATE = e.PM2_STUB_STATE
    for (let i = 0; i < 60; i++) { if (check.verdict(null, await check.look(dir)).ok) break; await new Promise((r) => setTimeout(r, 250)) }
    const v = check.verdict(null, await check.look(dir))
    assert.ok(v.ok, `the node runs before the update: ${v.failures.join('; ')}`)
    return { dir, env: e }
  }
  const update = (n, extra = {}, args = []) => spawnSync(process.execPath, [join(n.dir, 'scripts', 'node-update-stage0.mjs'), ...args], { cwd: n.dir, env: { ...n.env, ...extra }, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 })
  const tail = (r) => `\n${(r.stdout ?? '').slice(-3000)}${(r.stderr ?? '').slice(-600)}`
  const snapshot = (n) => {
    const d = n.dir
    const read = (p) => { try { return readFileSync(join(d, p), 'utf8') } catch { return null } }
    const el = (kind, id) => {
      const e = join('WEB4-ITEMS', kind, id)
      const stamp = read(join(e, '.install-stamp.json'))
      let live = null
      try { const s = JSON.parse(stamp); live = s.dist ?? String(s.start.args[0]).split('/')[0] } catch { /* no stamp */ }
      // what runs: the live build's standalone server (an element with one build folder gets exactly that back from standalone-prev)
      return { head: git(join(d, e), 'rev-parse', 'HEAD'), stamp, env: read(join(e, '.env')), live, server: live ? read(join(e, live, 'standalone', 'server.js')) : null, modules: read(join(e, 'node_modules', '.lock-marker')) }
    }
    const procs = Object.fromEntries(Object.entries(stub(n.env.PM2_STUB_STATE)).map(([k, a]) => [k, { up: !a.stopped && (!a.run || alive(a.pid)), script: a.run?.args?.[0] ?? null }]))
    return { head: git(d, 'rev-parse', 'HEAD'), status: git(d, 'status', '--porcelain'), registry: read(REG), ledger: read('data/node/migrations.json'), core: read('.next/BUILD_ID'), alpha: el('core', 'alpha'), beta: el('core', 'beta'), solo: el('user', 'solo'), procs }
  }
  const asBefore = (n, was, r, stage) => {
    const s = state(n.dir)
    assert.equal(s.state, 'failed', tail(r)); assert.equal(s.stage, stage, `${s.reason}${tail(r)}`)
    assert.equal(s.returned, true, `${(s.check?.failures ?? []).join('; ')}${tail(r)}`)
    assert.deepEqual(snapshot(n), was, tail(r))
    assert.match(s.told?.text ?? '', /^🟠 /, 'the one word to the person says it returned')
    assert.equal(existsSync(`${n.dir}-next-backup`), false, 'no copy of the core build is left after a whole return')
    assert.equal(existsSync(`${n.dir}-next-backup.partial`), false, '873-3: nor a copy in the making')
  }

  target('alpha v0.0.3 — its build fails', pin('v0.0.3'))
  await t('(e) an element\'s new tag fails to build → the whole node exactly as before, checked, one word', async () => {
    const n = await prepare('e'); const was = snapshot(n)
    asBefore(n, was, update(n), 'elements')
    // 877-2: a failed update is a report for Fractera's developer — queued, and the person's window with it; nothing sent alone
    const q = join(n.dir, 'data', 'node', 'creator-reports')
    const waiting = readdirSync(q).filter((f) => /^\d{4}-.+\.json$/.test(f))
    assert.equal(waiting.length, 1, 'one report waits')
    assert.match(readFileSync(join(q, waiting[0]), 'utf8'), /"component": "node-update"/)
    const asks = JSON.parse(readFileSync(join(n.dir, 'data', 'node', 'person-asks.json'), 'utf8'))
    assert.ok(asks.some((a) => a.report === waiting[0] && !a.doneAt), 'the window waits for «Отправить» / «Не отправлять»')
    killAll(n.env.PM2_STUB_STATE)
  })
  target('alpha v0.0.2 — a good tag', pin('v0.0.2'))
  let f = null
  await t('(f) the core build fails → the elements, the code, the dependencies and the core\'s build back, checked', async () => {
    f = await prepare('f'); const was = snapshot(f)
    asBefore(f, was, update(f, { FAKE_CORE_BUILD: 'fail' }), 'core')
    f.was = was
  })
  await t('(h) a second press after the failure runs the update again to the same break — never «nothing to update»', () => {
    const r = update(f, { FAKE_CORE_BUILD: 'fail' })
    assert.match(r.stdout, /сливаю форк: 1 изменений/, tail(r))
    asBefore(f, f.was, r, 'core')
    killAll(f.env.PM2_STUB_STATE)
  })
  target('alpha v0.0.4 — its door answers 404', pin('v0.0.4'))
  await t('(g) a good build whose element stops answering its door → the check fails → the whole node back, checked', async () => {
    const n = await prepare('g'); const was = snapshot(n)
    asBefore(n, was, update(n), 'verify')
    killAll(n.env.PM2_STUB_STATE)
  })
  target('alpha v0.0.2 — a good update', pin('v0.0.2'))
  await t('(i) a good update ends new and checked, with every copy dropped and the word «обновлён»', async () => {
    const n = await prepare('i'); const was = snapshot(n)
    const r = update(n)
    const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${tail(r)}`)
    // 873-3: what a recovery would need stays in the state — its backup folder; no child is left named once the update ended
    assert.match(s.backup ?? '', /^logs[\\/]node-update[\\/]\d{4}-/); assert.equal(s.child, undefined)
    const now = snapshot(n)
    assert.notEqual(now.head, was.head); assert.equal(git(n.dir, 'log', '-1', '--format=%s', 'HEAD^2'), 'alpha v0.0.2 — a good update')
    assert.equal(now.alpha.head, tagCommit('v0.0.2')); assert.notEqual(now.alpha.live, was.alpha.live); assert.notEqual(now.core, was.core)
    assert.equal(now.beta.head, git(betaWork, 'rev-parse', 'v1.0.1^{commit}')); assert.match(now.beta.server, /v1\.0\.1/)
    // the installer's pass rewrites only its own time marks there (the env file's «порождён», the stamp's «at»); the element is the same
    const same = (x) => ({ ...x, env: (x.env ?? '').replace(/^# порождён: .*$/m, ''), stamp: (x.stamp ?? '').replace(/^ {2}"at": .*$/m, '') })
    assert.deepEqual(same(now.solo), same(was.solo), 'a born element is never moved by an update')
    assert.equal(existsSync(`${n.dir}-next-backup`), false); assert.equal(existsSync(join(n.dir, 'data', 'services', 'alpha', 'update-before')), false)
    assert.deepEqual(readdirSync(join(n.dir, 'WEB4-ITEMS', 'core', 'alpha')).filter((x) => /^node_modules\.old-|^\.next-[ab]$/.test(x)), [now.alpha.live], 'only the live build is left')
    assert.match(s.told?.text ?? '', new RegExp(`^🟢 .*${git(n.dir, 'rev-parse', '--short', 'HEAD')}.* 3 `), 'the word names the node\'s new core and its three elements')
    assert.equal(existsSync(join(n.dir, 'data', 'node', 'creator-reports')), false, '877-2 negative: a good update reports nothing')
    killAll(n.env.PM2_STUB_STATE)
  })
  // 874 (Roma 2276): a native element with an edit not committed yet on a file its new tag changes — the element stays on its version with
  // the edit, the core and the other elements update (before 874 its checkout refused, and the whole node returned for one element)
  await t('(w) an uncommitted edit in a native element → that element stays with its edit, the node updates around it', async () => {
    const n = await prepare('w'); const was = snapshot(n)
    const lock = join(n.dir, 'WEB4-ITEMS', 'core', 'alpha', 'package-lock.json')
    writeFileSync(lock, readFileSync(lock, 'utf8').replace('"name": "alpha"', '"name": "alpha-edited-here"'))
    const r = update(n)
    const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${tail(r)}`)
    const now = snapshot(n)
    assert.notEqual(now.head, was.head, 'the core is new'); assert.notEqual(now.core, was.core)
    assert.equal(now.alpha.head, was.alpha.head, 'alpha is not moved to its new tag'); assert.match(readFileSync(lock, 'utf8'), /alpha-edited-here/, 'and its edit is there')
    assert.equal(now.beta.head, git(betaWork, 'rev-parse', 'v1.0.1^{commit}'), 'the other native element moved')
    assert.match(r.stdout, /несохранённые правки \(package-lock\.json\) — на тег не перевожу/, tail(r))
    killAll(n.env.PM2_STUB_STATE)
  })
  // 875 (Roma 2248, his «Да» 2292): the same collision with «Взять версию Fractera» on a node that runs — the node's edit is kept as a
  // patch outside git, the file takes Fractera's version and the update ends new; a failure later returns the node WITH its edit
  target('the target changes a serve.mjs line (875)', (w) => edit(w, 'scripts/serve.mjs', 'Собираю сайт заново', 'Собираю сайт заново (the target words)'))
  const theirs = (d) => edit(d, 'scripts/serve.mjs', 'Собираю сайт заново', 'Собираю сайт заново (the node own words)')
  await t('(x) a collision with --take-fractera: the edit kept in data/node/own-edits, the file Fractera\'s, the update ends new', async () => {
    const n = await prepare('x', theirs)
    const r = update(n, { FRACTERA_TAKE_FRACTERA: '1' })
    const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${tail(r)}`)
    assert.match(r.stdout, /беру версию Fractera для файлов, изменённых и здесь, и в Fractera: scripts\/serve\.mjs/, tail(r))
    const kept = readdirSync(join(n.dir, 'data', 'node', 'own-edits'))
    assert.equal(kept.length, 1)
    assert.match(readFileSync(join(n.dir, 'data', 'node', 'own-edits', kept[0], 'edits.patch'), 'utf8'), /\+.*the node own words/, 'the node\'s edit is in the patch')
    assert.match(git(n.dir, 'log', '--format=%s', '-8'), /Take Fractera's version of 1 file/)
    assert.equal(readFileSync(join(n.dir, 'scripts', 'serve.mjs'), 'utf8').includes('the node own words'), false, 'the file is Fractera\'s now')
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(y) the same with the core build failing: the node returns as it was — its edit in the file again, the patch kept', async () => {
    const n = await prepare('y', theirs); const was = snapshot(n)
    const r = update(n, { FAKE_CORE_BUILD: 'fail', FRACTERA_TAKE_FRACTERA: '1' })
    asBefore(n, was, r, 'core')
    assert.equal(readFileSync(join(n.dir, 'scripts', 'serve.mjs'), 'utf8').includes('the node own words'), true, 'the edit is back')
    assert.equal(readdirSync(join(n.dir, 'data', 'node', 'own-edits')).length, 1, 'and the patch stays')
    killAll(n.env.PM2_STUB_STATE)
  })

  await t('(j) negative control: the released updater before 873-2 (d93112fe) at the same core-build break leaves the node NEW', async () => {
    const old = spawnSync('git', ['show', 'd93112fe:scripts/node-update.mjs'], { cwd: REPO, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
    if (old.status !== 0) { console.log('    (skipped: d93112fe is not in this checkout — a shallow CI clone; run it where the history is)'); return }
    target('alpha v0.0.2 with the updater of d93112fe', (w) => { pin('v0.0.2')(w); writeFileSync(join(w, 'scripts', 'node-update.mjs'), old.stdout) })
    const n = await prepare('j'); const was = snapshot(n)
    const r = update(n, { FAKE_CORE_BUILD: 'fail' })
    const s = state(n.dir)
    assert.equal(s.state, 'failed', tail(r)); assert.equal(s.returned, undefined, 'the old updater knows no return')
    assert.notEqual(snapshot(n).head, was.head, 'the old code leaves the code new'); assert.equal(snapshot(n).alpha.head, tagCommit('v0.0.2'), 'and the element new')
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(k) check:migrations refuses a migration without «keeps» and passes the real ones', () => {
    const g = join(base, 'guard')
    const list = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', 'lib', 'scripts/serve.mjs', 'scripts/launch.mjs', 'scripts/dedicated-server/install.sh', 'scripts/node-update.mjs'], { cwd: REPO, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).stdout.split('\n').filter(Boolean)
    for (const p of list) { if (!existsSync(join(REPO, p))) continue; mkdirSync(dirname(join(g, p)), { recursive: true }); copyFileSync(join(REPO, p), join(g, p)) }
    git(g, 'init', '-q'); git(g, 'add', '-A')
    const guard = () => spawnSync(process.execPath, [join(REPO, 'scripts', 'check-migrations.mjs'), '--root', g], { encoding: 'utf8', windowsHide: true })
    const ok = guard()
    assert.equal(ok.status, 0, ok.stdout + ok.stderr)
    writeFileSync(join(g, 'lib', 'migrations', '999-no-keeps.mjs'), "export const id = '999-no-keeps'\nexport const why = 'w'\nexport const wraps = []\nexport function run() { return { done: true } }\n")
    const bad = guard()
    assert.equal(bad.status, 1); assert.match(bad.stderr, /999-no-keeps\.mjs — no «keeps» line/)
  })
  await t('(l) the room: more needed than the disk has → refused before any change, nothing touched', () => {
    target('the room', pin('v0.0.2'))
    const dir = node('l')
    const head = git(dir, 'rev-parse', 'HEAD')
    spawnSync(process.execPath, [join(dir, 'scripts', 'node-update-stage0.mjs')], { cwd: dir, env: { ...env, FRACTERA_UPDATE_MARGIN_MB: String(1024 * 1024 * 1024) }, encoding: 'utf8', windowsHide: true })
    const s = state(dir)
    assert.equal(s.state, 'refused'); assert.equal(s.stage, 'room'); assert.match(s.reason, /^мало места на диске: свободно \d+ МБ, обновлению нужно \d+ МБ/)
    assert.equal(existsSync(join(dir, 'logs', 'node-update')), false, 'no backup was made'); assert.equal(git(dir, 'rev-parse', 'HEAD'), head)
  })
  target('the core changes its dependencies', (w) => edit(w, 'package.json', '"dependencies": {', '"dependencies": {\n    "left-pad-test-fixture": "1.0.0",'))
  await t('(n) the core\'s dependencies change and the guards stop the update → its node_modules come back from the copy, the copy is gone', () => {
    const dir = node('n')
    mkdirSync(join(dir, 'node_modules'), { recursive: true }); writeFileSync(join(dir, 'node_modules', '.lock-marker'), 'before')
    const r = run(dir, 'node-update-stage0.mjs')
    const s = state(dir)
    assert.equal(s.stage, 'guards', `${s.reason}${tail(r)}`); assert.equal(s.returned, true, tail(r))
    assert.match(r.stdout, /копия зависимостей ядра: /, 'the copy was made before npm install')
    assert.equal(s.modules, 'copied', '873-3: the state says the copy was whole before npm install')
    assert.equal(readFileSync(join(dir, 'node_modules', '.lock-marker'), 'utf8'), 'before', 'the node_modules the old code runs with')
    assert.equal(existsSync(`${dir}-node_modules-before`), false, 'no copy is left')
  })
  // ── 873-3: an update cut in the middle ───────────────────────────────────────────────────────────────────────────────────────
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  const until = async (fn, ms, what) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await fn()) return } catch { /* not yet */ } await sleep(200) } throw new Error(`timed out waiting for ${what}`) }
  const kill = (pid) => { if (Number.isInteger(pid) && pid > 0 && alive(pid)) try { process.kill(pid, 'SIGKILL') } catch { /* gone */ } }
  const readJsonFile = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')) } catch { return null } }
  /** The update started as the door starts it (node-update-run.mjs: its output and FRACTERA_BUILD_LOG are logs/node-update.log — so the core
   * build runs in the update's own child, never re-spawned, and a cut kills the real build), by this test — its process ours to kill. */
  function startUpdate(n, extra) {
    const log = join(n.dir, 'logs', 'node-update.log')
    const fd = openSync(log, 'w')
    const child = spawn(process.execPath, [join(n.dir, 'scripts', 'node-update-stage0.mjs')], { cwd: n.dir, env: { ...n.env, FRACTERA_BUILD_LOG: log, ...extra }, stdio: ['ignore', fd, fd], windowsHide: true })
    return { child, out: () => { try { return readFileSync(log, 'utf8') } catch { return '' } } }
  }
  /** The update's processes die where the hang point holds them: the hanging stand-in, the child the updater waits for, the updater, stage 0. */
  function cut(n, u, mark, { reader = false } = {}) {
    if (reader) kill(readJsonFile(join(n.dir, 'data', 'node', 'build-reader.json'))?.pid) // a power cut: the reader dies first, with everything
    const s = state(n.dir)
    for (const pid of [Number(readFileSync(mark, 'utf8')), s.child, s.pid, u.child.pid]) kill(pid)
    return s
  }
  const boot = (n) => spawnSync(process.execPath, [join(KIT, 'pm2-stub.mjs'), 'resurrect'], { cwd: n.dir, env: n.env, windowsHide: true })
  const ended = (n) => state(n.dir).state !== 'running'
  const coreAnswers = async () => (await fetch(`http://127.0.0.1:${CORE}/api/health`, { signal: AbortSignal.timeout(1000) })).ok
  const cutCase = async (name, extra, at) => {
    const n = await prepare(name); const was = snapshot(n)
    const mark = join(base, `hang-${name}`)
    const u = startUpdate(n, { ...extra, FAKE_HANG_MARK: mark })
    await until(() => existsSync(mark) && readFileSync(mark, 'utf8').length > 0, 180_000, `the hang point of (${name})${u.out().slice(-1500)}`)
    assert.equal(state(n.dir).stage, at, u.out().slice(-1500))
    return { n, was, u, mark }
  }

  target('alpha v0.0.2 — a good tag, cut at the core build', pin('v0.0.2'))
  await t('(o) a power cut in the middle of the core build → the boot → the core\'s start takes it over → the node exactly as before', async () => {
    const { n, was, u, mark } = await cutCase('o', { FAKE_CORE_BUILD: 'hang' }, 'core')
    assert.ok(existsSync(`${n.dir}-WEB4-ITEMS-aside`), 'the cut build had moved the elements aside')
    assert.equal(existsSync(join(n.dir, '.next', 'BUILD_ID')), false, 'and wiped the core\'s build')
    cut(n, u, mark, { reader: true }); killAll(n.env.PM2_STUB_STATE)
    boot(n)
    await until(() => ended(n), 240_000, `the recovery's end${u.out().slice(-2500)}`)
    const s = state(n.dir)
    assert.equal(s.recovered, 'return', u.out().slice(-2500)); assert.equal(s.cut?.stage, 'core'); assert.equal(s.from, 'core-start')
    assert.match(s.told?.text ?? '', /it was cut in the middle/, 'the word says the update was cut (the stand node has no person: English)')
    asBefore(n, was, { stdout: u.out() }, 'core')
    assert.equal(existsSync(`${n.dir}-WEB4-ITEMS-aside`), false)
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(p) only the update\'s processes killed in the core build → the build reader opens the lid → the core starts → as before', async () => {
    const { n, was, u, mark } = await cutCase('p', { FAKE_CORE_BUILD: 'hang' }, 'core')
    cut(n, u, mark)
    await until(() => ended(n), 240_000, `the recovery's end${u.out().slice(-2500)}`)
    const s = state(n.dir)
    assert.equal(s.recovered, 'return', u.out().slice(-2500)); assert.equal(s.from, 'core-start', 'the core the reader started took it over')
    asBefore(n, was, { stdout: u.out() }, 'core')
    killAll(n.env.PM2_STUB_STATE)
  })
  target('alpha v0.0.5 — its build never ends', pin('v0.0.5'))
  await t('(q) cut in the elements\' stage, the core up → the next press returns the node first; its own update then returns to that node', async () => {
    const q = await cutCase('q', {}, 'elements')
    cut(q.n, q.u, q.mark)
    await sleep(500)
    assert.equal(state(q.n.dir).state, 'running', 'nobody took it over: the core never restarted')
    target('alpha v0.0.2 — the next release', pin('v0.0.2'))
    const r = update(q.n, { FAKE_CORE_BUILD: 'fail' })
    assert.match(r.stdout, /возврат после обрыва: обновление .* оборвалось на шаге «элементы»/, tail(r))
    assert.match(r.stdout, /предыдущее обновление оборвалось — узел вернулся как был; это обновление идёт дальше/, tail(r))
    assert.match(r.stdout, /сливаю форк: 1 изменений/, tail(r))
    asBefore(q.n, q.was, r, 'core')
    killAll(q.n.env.PM2_STUB_STATE)
  })
  target('alpha v0.0.2 — a good update, cut at the skills', pin('v0.0.2'))
  await t('(r) a power cut past the check (the skills) → the boot → finished forward: new, checked, every copy dropped', async () => {
    const { n, was, u, mark } = await cutCase('r', { FAKE_NPM_HANG: 'skills-base' }, 'skills')
    cut(n, u, mark); killAll(n.env.PM2_STUB_STATE)
    boot(n)
    await until(() => ended(n), 240_000, `the recovery's end${u.out().slice(-2500)}`)
    const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${u.out().slice(-2500)}`); assert.equal(s.recovered, 'forward'); assert.equal(s.cut?.stage, 'skills')
    const now = snapshot(n)
    assert.notEqual(now.head, was.head); assert.equal(now.alpha.head, tagCommit('v0.0.2')); assert.match(now.beta.server, /v1\.0\.1/)
    assert.equal(existsSync(`${n.dir}-next-backup`), false); assert.equal(existsSync(join(n.dir, 'data', 'services', 'alpha', 'update-before')), false)
    assert.deepEqual(readdirSync(join(n.dir, 'WEB4-ITEMS', 'core', 'alpha')).filter((x) => /^node_modules\.old-|^\.next-[ab]$/.test(x)), [now.alpha.live], 'only the live build is left')
    assert.match(s.told?.text ?? '', /^🟢 .*The update was cut at «the skills base», and the node finished it by itself/)
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(s) the agents\' waiter meets an updater that died past its build → launches the recovery and leaves the agents to it', async () => {
    const { n, u, mark } = await cutCase('s', { FAKE_NPM_HANG: 'skills-base' }, 'skills')
    const since = Date.parse(state(n.dir).startedAt) + 1
    cut(n, u, mark)
    const agentReturn = createRequire(import.meta.url)('../lib/deploy/agent-return.cjs')
    const cutMod = createRequire(import.meta.url)('../lib/deploy/update-cut.cjs')
    const lines = []
    const r = await agentReturn.afterUpdate(n.dir, since, { every: 200, limitMs: 20_000, say: (l) => lines.push(l), onDead: (st) => cutMod.launch(n.dir, st, { from: 'waiter', say: (l) => lines.push(l) }) })
    assert.equal(r.reason, 'recovering', lines.join('\n'))
    await until(() => ended(n), 240_000, `the recovery's end${u.out().slice(-2500)}`)
    const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${u.out().slice(-2500)}`); assert.equal(s.recovered, 'forward'); assert.equal(s.from, 'waiter')
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(t) an update cut before its record (no backup) → the core\'s start → untouched: nothing of the node changed, said so', async () => {
    const n = await prepare('t'); const was = snapshot(n)
    const gone = spawnSync(process.execPath, ['-e', 'process.stdout.write(String(process.pid))'], { encoding: 'utf8' }).stdout
    writeFileSync(join(n.dir, 'data', 'node', 'node-update.json'), JSON.stringify({ pid: Number(gone), startedAt: new Date(Date.now() - 60_000).toISOString(), stage: 'fetch', state: 'running' }))
    spawnSync(process.execPath, [join(KIT, 'pm2-stub.mjs'), 'restart', 'fractera-web4'], { cwd: n.dir, env: n.env, windowsHide: true })
    await until(() => ended(n), 120_000, 'the recovery\'s end')
    const s = state(n.dir)
    assert.equal(s.state, 'failed'); assert.equal(s.returned, true); assert.equal(s.recovered, 'untouched'); assert.equal(s.stage, 'fetch')
    assert.match(s.told?.text ?? '', /^🟠 The update was cut at «taking the fork» .* before its first change: the node is untouched/)
    const now = snapshot(n)
    assert.equal(now.head, was.head); assert.equal(now.status, was.status); assert.equal(now.registry, was.registry)
    killAll(n.env.PM2_STUB_STATE)
  })
  target('alpha v0.0.2 — a target without the recovery mark', (w) => { pin('v0.0.2')(w); edit(w, 'scripts/node-update.mjs', '// @recover v1', '// (the recovery mark removed)') })
  await t('(u) negative control: the same power cut with a target that cannot recover → after the boot the node is NOT as before', async () => {
    const { n, was, u, mark } = await cutCase('u', { FAKE_CORE_BUILD: 'hang' }, 'core')
    cut(n, u, mark, { reader: true }); killAll(n.env.PM2_STUB_STATE)
    boot(n)
    await until(coreAnswers, 20_000, 'the core after the boot')
    await sleep(3000)
    const s = state(n.dir)
    assert.equal(s.state, 'running', 'nobody took the update over'); assert.equal(s.stage, 'core')
    assert.notEqual(git(n.dir, 'rev-parse', 'HEAD'), was.head, 'the code stays new')
    assert.ok(existsSync(`${n.dir}-WEB4-ITEMS-aside`), 'the elements stay aside'); assert.equal(existsSync(join(n.dir, '.next', 'BUILD_ID')), false, 'the core has no build')
    // and the cut run's stage-0 copy stays in the temporary folder — a recovery removes it (update-cut.cjs dropTemp); here the test does
    const left = createRequire(import.meta.url)('../lib/deploy/update-cut.cjs').dropTemp(n.dir)
    assert.equal(left.length, 1, `the cut run's own copy was left: ${left.join(', ')}`); assert.match(left[0], /^fractera-update-[0-9a-f]{8}-\d+$/)
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(v) the decision of a recovery, the liveness of a state and the stale git locks', () => {
    const c = createRequire(import.meta.url)('../lib/deploy/update-cut.cjs')
    const now = Date.now(); const iso = (ms) => new Date(now - ms).toISOString()
    const dead = Number(spawnSync(process.execPath, ['-e', 'process.stdout.write(String(process.pid))'], { encoding: 'utf8' }).stdout)
    assert.equal(c.lives({ state: 'running', pid: process.pid, startedAt: iso(1000) }, now), true, 'its process lives')
    assert.equal(c.lives({ state: 'running', pid: dead, child: process.pid, startedAt: iso(1000) }, now), true, 'its child lives: a recovery waits')
    assert.equal(c.lives({ state: 'running', pid: dead, startedAt: iso(1000) }, now), false, 'nobody lives: cut')
    assert.equal(c.lives({ state: 'running', pid: null, claimedAt: iso(30_000), startedAt: iso(30_000) }, now), true, 'a fresh claim lives')
    assert.equal(c.lives({ state: 'running', pid: null, claimedAt: iso(c.CLAIM_MS + 1000), startedAt: iso(c.CLAIM_MS + 1000) }, now), false, 'a claim nobody took is dead')
    assert.equal(c.lives({ state: 'running', pid: process.pid, startedAt: iso(c.DEAD_AFTER_MS + 1000) }, now), false, '6 hours: dead whatever the pid says')
    assert.equal(c.lives({ state: 'done', pid: process.pid, startedAt: iso(1000) }, now), false)
    const d = (stage, x = {}) => c.decide(stage, { record: true, lidClosed: false, itemsAside: false, newBuild: false, ...x })
    assert.equal(c.decide('merge', { record: false }), 'untouched')
    for (const st of ['local', 'merge', 'registry', 'migrate', 'deps', 'guards', 'elements']) assert.equal(d(st), 'return', st)
    assert.equal(d('core', { lidClosed: true, newBuild: true }), 'return', 'the lid still closed: the build never ended')
    assert.equal(d('core', { itemsAside: true, newBuild: true }), 'return', 'the elements still aside')
    assert.equal(d('core'), 'return', 'the core runs the build of before')
    assert.equal(d('core', { newBuild: true }), 'verify', 'a build that finished on its own is looked at')
    assert.equal(d('verify'), 'verify'); assert.equal(d('check'), 'verify', 'a run of 873-2 named its post-build check «check»')
    for (const st of ['after', 'skills', 'cleanup']) assert.equal(d(st), 'forward', st)
    assert.deepEqual(c.cutOf({ cut: { startedAt: 'x', stage: 'core', backup: 'b' }, stage: 'recover' }), { startedAt: 'x', stage: 'core', backup: 'b' }, 'a recovery that was cut keeps the original run')
    assert.equal(c.cutOf({ startedAt: '2026-11-29T18:00:00.000Z', stage: 'merge' }).backup.replace(/\\/g, '/'), 'logs/node-update/2026-11-29T18-00-00-000Z')
    const repo = join(base, 'locks'); mkdirSync(repo); git(repo, 'init', '-q')
    writeFileSync(join(repo, '.git', 'index.lock'), ''); utimesSync(join(repo, '.git', 'index.lock'), new Date(now - 120_000), new Date(now - 120_000))
    mkdirSync(join(repo, '.git', 'refs', 'heads'), { recursive: true }); writeFileSync(join(repo, '.git', 'refs', 'heads', 'main.lock'), '')
    assert.deepEqual(c.staleLocks(repo).map((p) => p.replace(/\\/g, '/')), ['.git/index.lock'], 'an old lock goes, a fresh one stays')
    assert.equal(existsSync(join(repo, '.git', 'refs', 'heads', 'main.lock')), true)
  })
  await t('(m) the one word: done, returned and not fully returned in the person\'s language; a held build message is taken by it', async () => {
    const notice = createRequire(import.meta.url)('../lib/node/tg-build-notice.cjs')
    assert.match(notice.updateWords('ru', { kind: 'returned', stage: 'core', cause: 'next build упал', n: 13 }), /^🟠 Обновление не прошло на шаге «сборка ядра»: next build упал\. Узел сам вернулся .* 13 элементов .* Повторить можно в любой момент\.$/)
    assert.match(notice.updateWords('en', { kind: 'done', changes: 4, head: 'abc12345', n: 2 }), /^🟢 The node is updated: 4 changes from Fractera, the core abc12345\./)
    // 873-6: a done word with the release names it; the same word without one stays as before (the line above)
    assert.match(notice.updateWords('ru', { kind: 'done', changes: 4, head: 'abc12345', n: 12, release: '1.3.0' }), /^🟢 Узел обновлён до Fractera 1\.3\.0: 4 изменений, ядро abc12345\./)
    // 874 (fractera.ai 2265): the cause never repeats its stage — the failed guard's name stays; nothing else — the log is named
    assert.match(notice.updateWords('ru', { kind: 'returned', stage: 'guards', cause: 'сторожа сборки (npm run prebuild) — quiz-plan-copies', n: 13 }), /^🟠 Обновление не прошло на шаге «сторожа сборки»: quiz-plan-copies\. Узел/)
    assert.match(notice.updateWords('ru', { kind: 'returned', stage: 'guards', cause: 'сторожа сборки (npm run prebuild)', n: 13 }), /на шаге «сторожа сборки»: причина в журнале обновления\./)
    assert.match(notice.updateWords('ru', { kind: 'returned', stage: 'deps', cause: 'копия зависимостей ядра', n: 13 }), /на шаге «зависимости»: копия зависимостей ядра\./, 'negative control: a cause that is not the stage stays whole')
    assert.match(notice.updateWords('ru', { kind: 'partial', stage: 'verify', what: 'alpha: дверь /api/health не отвечает (404)' }), /^🔴 .*«проверка после сборки»: причина в журнале обновления — и узел вернулся не полностью: alpha: дверь/)
    const r = join(base, 'notice'); mkdirSync(join(r, 'data', 'node'), { recursive: true })
    const held = join(r, 'data', 'node', 'tg-build.json')
    writeFileSync(held, JSON.stringify({ at: new Date().toISOString(), sent: [{ chat: 1, id: 2 }], held: new Date().toISOString() }))
    const out = await notice.updateEnd(r, { kind: 'returned', stage: 'elements', cause: 'x', n: 1 })
    assert.equal(out.told, 0, 'no bot on this node — nobody told, the words still go to the panel'); assert.match(out.text, /^🟢|^🟠/)
    assert.equal(existsSync(held), false, 'the held message is the update\'s — taken by its last word')
  })
  // 934-W6: the installer end to end on the system's own shell — on the Windows runner that is Windows PowerShell 5.1, the shell of the
  // first real Windows run that failed (2026-12-09); it rides here because the workflow file is not ours to edit (no `workflow` scope)
  await t('934-W6: install.sh / install.ps1 end to end — the base detached, its log UTF-8, the window without an endless search', () => {
    const r = spawnSync(process.execPath, [join(REPO, 'scripts', 'install-e2e.test.mjs')], { encoding: 'utf8', env: process.env, timeout: 600_000 })
    for (const line of r.stdout.split(/\r?\n/).filter(Boolean)) console.log(`      e2e ${line}`) // the runner's own proof, line by line
    assert.equal(r.status, 0, `${r.stdout}\n${r.stderr}`)
    assert.match(r.stdout, /===INSTALL_E2E_OK===|install-e2e: skipped/)
  })
  await t('no temporary copy of this test run is left behind', () => assert.equal(ours(), 0))
} finally {
  for (const s of stubs) killAll(s)
  rmSync(base, { recursive: true, force: true })
}
console.log(`${passed} passed`)
