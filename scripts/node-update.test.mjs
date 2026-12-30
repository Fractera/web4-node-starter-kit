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
// 1.3.46 (✗ fractera.ai, 2026-12-22: an update brought a deleted element back on the port of its successor) — (z) a node whose own commit
//   holds its list of elements, two of them deleted since: neither comes back, while a new native of Fractera comes and a retired one
//   leaves; (Z) its negative control — the released updater before 1.3.46 (de407ee10, when this checkout has it) brings both back.
// 873-3 (the same words of Roma) — an update CUT in the middle, its processes killed at a hang point of the stand-ins (the core build, an
// element's build, the skills): (o) a power cut (the reader and every app dead too) → the stub's resurrect → the core's start takes it over
// → the node exactly as before · (p) only the update's processes killed → the build reader opens the lid → the core starts → as before ·
// (q) cut in the elements' stage, the core never down → the next press returns the node first, then its own update returns to that same
// node · (r) a power cut past the check → resurrect → finished forward · (s) the agents' waiter meets the dead updater → launches the
// recovery · (t) a dead update cut before its record → untouched · (u) negative control: a target without `// @recover v1` → after the
// same power cut the node is NOT as before · (v) the decision table, the liveness of a state, the stale locks.
// 1032, part 1 (✗ fractera.ai, 2026-12-28: the return put everything back, and at its last look the updater ended by itself — `running` for
// good, nobody told, the vector store started with the core's environment; its next update would have rolled the mended node back): (A) a
// network call that never ends, in the return → the return still ends, written and said · (B) the updater ends by itself → its return is
// taken over at once · (E) the updater killed (−9), the core never down → the launcher takes it over · (C) a dead update on a node mended
// since → nothing is returned, a port changed since stays · (D) an update started with the core's marks → no element carries them after ·
// (G) a return killed in its own middle, some elements returned and some not → what is left is returned, nothing twice ·
// (F) every return dies → two tries, then the end is written, the lid open, the person told — never a silent `running`.
// 1032, part 3 (✗ the same day: the new native of a release could not be installed on that server, and the whole node went back with it): new
// elements come after the core, one at a time — (K) one that fails its check and one that works, in one release → the node new, the first left
// out and named, reported once, and the next release brings it · (L) no network for it → left out; the next press brings it, though the fork has
// nothing new · (M) one that works: after the check, not before; who asks for its address gets it · (N) a power cut between two of them →
// finished forward, the first not installed twice · (O) its door does not answer → out · (P) a known element that is silent without it → it comes
// first, then the node is judged; when it cannot come → the whole node back · (Q) cut twice with the node → left out, no endless circle · (R)
// one that dies after it answered → the last look finds it, it leaves.
// 1032, part 4 (✗ the same day: 82 minutes without a word in the person's chat): (S) a long stage says where it stands, in one message edited in
// place — a failed update, one whose updater ends by itself in the return, a good one with a new element: never two messages alive, the last is the result.
// `NODE_UPDATE_TREE=<commit>` — the nodes are built from that version's files: the same cases on the old code are their negative control.
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { appendFileSync, chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync, realpathSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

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
const power = createRequire(import.meta.url)('../lib/web4-items/element-power.cjs')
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
// `NODE_UPDATE_ONLY=i,j` — only those cases (a debugging aid; CI runs them all). Parts side by side: each with its own TMPDIR and its own
// `NODE_UPDATE_PORTS=<first port>`, else they take each other's ports and count each other's temporary copies.
const ONLY = process.env.NODE_UPDATE_ONLY ? process.env.NODE_UPDATE_ONLY.split(',') : null
let inCase = false, owedTarget = null // 1032: a release of Fractera named between the cases is made when a case that runs needs it
const t = async (name, fn) => {
  const letter = /^\((\w)\)/.exec(name)?.[1] ?? /^(\d{3}-\w+)/.exec(name)?.[1]
  if (ONLY && letter && !ONLY.includes(letter)) return console.log(`  - ${name} (skipped: NODE_UPDATE_ONLY)`)
  const at = Date.now()
  inCase = true; owedTarget?.(); owedTarget = null
  await fn(); inCase = false; passed += 1; console.log(`  ✓ ${name} · ${Math.round((Date.now() - at) / 1000)} s`)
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
// because CI runs this file (a workflow file is not changed for it: the node's GitHub key may not push workflows). 1032: a part of the
// stand leaves it out unless it names `look`: beside five others it took every part a minute.
if (!ONLY || ONLY.includes('look')) {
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
  const [CORE, ALPHA, SOLO, BETA, GAMMA, SITE, MOVED, DELTA] = await freePorts(8, Number(process.env.NODE_UPDATE_PORTS) || 25400)
  const work = join(base, 'forkwork'); mkdirSync(work)
  const tar = spawnSync('git', ['-c', 'core.autocrlf=false', 'archive', '--format=tar', process.env.NODE_UPDATE_TREE || 'HEAD'], { cwd: REPO, maxBuffer: 512 * 1024 * 1024 })
  assert.equal(tar.status, 0, String(tar.stderr))
  assert.equal(spawnSync('tar', ['-xf', '-'], { cwd: work, input: tar.stdout }).status, 0)

  // an element's own repository: a passport, an env example, a lock, and a build.mjs that makes a standalone server — or breaks
  // 1038-13: born asleep, as the mail and the browser are — it wakes on a call
  const SLEEPS = { default: 'off', asleep: true, wakeOnCall: true, switch: 'auto', reason: { en: 'It sleeps until a call', ru: 'Спит до первого вызова' } }
  const NAPS = { default: 'on', switch: 'auto', wakeOnCall: true } // it works, and the load rule may put it to sleep
  const PRE = { zonetest: 'node check.mjs && node zone.test.mjs', badcheck: 'node check.mjs' }
  const elementFiles = (dir, id, port, version, how, { one = false } = {}) => {
    // `one` — an element with ONE build folder (no distDirEnv): the installer copies its standalone aside before the build (standalone-prev)
    writeFileSync(join(dir, 'OWN-SERVICE-PROPS.json'), JSON.stringify({ id, name: id, env: { file: '.env', example: '.env.example' }, runtime: one ? { build: true } : { build: true, distDirEnv: 'NEXT_DIST_DIR' }, health: { path: '/api/health' }, port: { desired: port }, ...(how === 'sleeps' ? { power: SLEEPS } : how === 'naps' ? { power: NAPS } : {}) }, null, 2) + '\n')
    writeFileSync(join(dir, '.gitignore'), '.env\nnode_modules\n.next*\n.install-stamp.json\n') // as the real ones: the packages moved aside are NOT in it
    writeFileSync(join(dir, '.env.example'), `# kind: derived\nPORT=\n${/^(asks|needs)$/.test(how) ? 'GAMMA_URL=\n' : ''}# kind: own\nGREETING=hello\n`)
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: id, version: version.slice(1), private: true, scripts: { ...(PRE[how] ? { prebuild: PRE[how] } : {}), build: 'node build.mjs' } }, null, 2) + '\n')
    // 1032: checks of its own — a test that can only fail on this machine (the server of 28 Dec), or a check that fails
    if (PRE[how]) {
      writeFileSync(join(dir, 'check.mjs'), how === 'badcheck' ? "console.log('  ✗ this element has no owner\\n===OWNER_FAILED==='); process.exit(1)\n" : "console.log('===OWNER_OK===')\n")
      writeFileSync(join(dir, 'zone.test.mjs'), "throw new Error('the day of a letter: 27 is not 28')\n")
    }
    writeFileSync(join(dir, 'package-lock.json'), JSON.stringify({ name: id, lockfileVersion: 3, packages: { '': { name: id }, ...(version === 'v0.0.1' ? {} : { 'node_modules/left-pad': { version: version.slice(1) } }) } }, null, 2) + '\n')
    // 1032: `needs` — silent without the address of gamma, which its build bakes in, as Next does; `dies` — ends by itself after its third answer
    const door = how === 'door404' ? 404 : how === 'needs' ? '__GAMMA__' : 200
    const server = `const h = require('http'); let asked = 0; h.createServer((q, r) => { if (q.url === '/api/health') { ${how === 'dies' ? 'if (++asked >= 3) setTimeout(() => process.exit(1), 50); ' : ''}r.writeHead(${door}); return r.end('{"version":"${version}"}') } r.writeHead(200); r.end('${id} ${version}') }).listen(Number(process.env.PORT), process.env.HOSTNAME || '127.0.0.1')\n`
    writeFileSync(join(dir, 'build.mjs'), how === 'nobuild'
      ? "console.error('test: the element build fails'); process.exit(1)\n"
      // 873-3: a build that never ends — it names its pid where the test waits for it, and the test cuts the update right there
      : how === 'hang' ? "import { writeFileSync } from 'node:fs'\nwriteFileSync(process.env.FAKE_HANG_MARK, String(process.pid))\nsetInterval(() => {}, 1 << 30)\n"
      // 1032: `hangonce` — it never ends only where the test waits for it; the return of the node builds it
      : `import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'\n${how === 'hangonce' ? "if (process.env.FAKE_HANG_MARK) { writeFileSync(process.env.FAKE_HANG_MARK, String(process.pid)); setInterval(() => {}, 1 << 30); await new Promise(() => {}) }\n" : ''}const d = process.env.NEXT_DIST_DIR || '.next'\nmkdirSync(d + '/standalone', { recursive: true })\nwriteFileSync(d + '/standalone/server.js', ${JSON.stringify(server)}.replace('__GAMMA__', /^GAMMA_URL=.+$/m.test(readFileSync('.env', 'utf8')) ? 200 : 503))\nwriteFileSync(d + '/BUILD_ID', '${id}-${version}-' + Date.now())\n`)
  }
  const alphaWork = join(base, 'alpha-work'); mkdirSync(alphaWork)
  git(alphaWork, 'init', '-q', '-b', 'main')
  for (const [v, how] of [['v0.0.1', 'good'], ['v0.0.2', 'good'], ['v0.0.3', 'nobuild'], ['v0.0.4', 'door404'], ['v0.0.5', 'hang'], ['v0.0.6', 'zonetest'], ['v0.0.7', 'badcheck'], ['v0.0.8', 'asks'], ['v0.0.9', 'needs'], ['v0.1.0', 'sleeps'], ['v0.1.1', 'sleeps'], ['v0.2.0', 'naps'], ['v0.2.1', 'naps']]) {
    elementFiles(alphaWork, 'alpha', ALPHA, v, how)
    git(alphaWork, 'add', '-A'); git(alphaWork, ...T('commit', '-q', '-m', v)); git(alphaWork, 'tag', v)
  }
  const ALPHA_GIT = join(base, 'alpha.git')
  git(base, 'clone', '-q', '--bare', alphaWork, ALPHA_GIT)
  const tagCommit = (v) => git(alphaWork, 'rev-parse', `${v}^{commit}`)
  const betaWork = join(base, 'beta-work'); mkdirSync(betaWork)
  git(betaWork, 'init', '-q', '-b', 'main')
  for (const [v, how] of [['v1.0.0', 'good'], ['v1.0.1', 'good'], ['v1.1.0', 'sleeps'], ['v1.1.1', 'sleeps']]) {
    elementFiles(betaWork, 'beta', BETA, v, how, { one: true })
    git(betaWork, 'add', '-A'); git(betaWork, ...T('commit', '-q', '-m', v)); git(betaWork, 'tag', v)
  }
  const BETA_GIT = join(base, 'beta.git')
  git(base, 'clone', '-q', '--bare', betaWork, BETA_GIT)

  // 1.3.46: a native the fork adds later, and a site the fork names itself (`kind: user`, as the root site) — for case (z) alone
  const [GAMMA_GIT, SITE_GIT, DELTA_GIT] = [['gamma', GAMMA, ['good', 'badcheck', 'door404', 'dies']], ['site', SITE, ['good']], ['delta', DELTA, ['good', 'hangonce']]].map(([id, port, hows]) => {
    const w = join(base, `${id}-work`); mkdirSync(w)
    git(w, 'init', '-q', '-b', 'main')
    for (const [i, how] of hows.entries()) { elementFiles(w, id, port, `v1.0.${i}`, how); git(w, 'add', '-A'); git(w, ...T('commit', '-q', '-m', `v1.0.${i}`)); git(w, 'tag', `v1.0.${i}`) }
    git(base, 'clone', '-q', '--bare', w, join(base, `${id}.git`))
    return join(base, `${id}.git`)
  })

  // the fork's registry: one pinned native element (the base of every node)
  const REG = 'WEB4-ITEMS-REGISTRY/web4-items.json'
  const alphaEntry = { id: 'alpha', repo: ALPHA_GIT, version: 'v0.0.1', port: ALPHA, kind: 'core' }
  const betaEntry = { id: 'beta', repo: BETA_GIT, version: 'v1.0.0', port: BETA, kind: 'core' }
  writeFileSync(join(work, REG), JSON.stringify({ _: 'the update test fixture', services: [alphaEntry, betaEntry] }, null, 2) + '\n')
  git(work, 'init', '-q', '-b', 'main'); git(work, '-c', 'core.looseCompression=0', 'add', '-A'); git(work, ...T('commit', '-q', '-m', 'base'))
  git(work, '-c', 'pack.compression=0', 'repack', '-q', '-a', '-d', '--window=0') // one file instead of thousands: every clone below is made of it at once
  const BASE = git(work, 'rev-parse', 'HEAD')
  const bare = join(base, 'fork.git')
  git(base, 'clone', '-q', '--bare', work, bare)
  const target = (msg, change) => {
    const make = () => {
      git(work, 'reset', '-q', '--hard', BASE); change(work)
      git(work, ...T('commit', '-q', '-am', msg)); git(work, 'push', '-q', '-f', bare, 'HEAD:main')
      return git(work, 'rev-parse', '--short=8', 'HEAD')
    }
    if (inCase) return make()
    owedTarget = make // each starts from BASE: only the last one before a case counts, and a part of the stand makes none for the cases it leaves out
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

  target('canary', (w) => edit(w, 'scripts/node-update.mjs', "stage('check', 'проверка')", "stage('check', 'проверка'); say('CANARY-TARGET-UPDATER')"))
  await t('(a) stage 0: the target\'s own updater runs, its merge is the machine\'s, the migrations ran and their ledger returned, no worktree left', () => {
    const canary = git(work, 'rev-parse', '--short=8', 'HEAD')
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
  async function prepare(name, own, { deleted = [], awake = [] } = {}) {
    const dir = node(name, own)
    // 1038-13: `awake` — born asleep, woken since by a call, as on fractera.ai; there the node's own gatekeeper and watch really run
    const e = { ...env, PM2_STUB_STATE: join(base, `pm2-${name}.json`), FAKE_NPM_PREBUILD: 'pass', ...(awake.length ? { PM2_STUB_REAL: 'fractera-gatekeeper,fractera-elements-watch' } : {}) }
    stubs.push(e.PM2_STUB_STATE)
    copyFileSync(join(dir, '.env.local.example'), join(dir, '.env.local'))
    writeFileSync(join(dir, 'logs', 'runtime.json'), JSON.stringify({ port: CORE, hostname: '127.0.0.1' }) + '\n')
    mkdirSync(join(dir, 'data', 'node', 'skills-catalog'), { recursive: true })
    writeFileSync(join(dir, 'data', 'node', 'skills-catalog', 'manifest.json'), JSON.stringify({ vectorsSha }) + '\n') // the catalog in place: no download
    const solo = join(dir, 'WEB4-ITEMS', 'user', 'solo'); mkdirSync(solo, { recursive: true })
    git(solo, 'init', '-q', '-b', 'main'); elementFiles(solo, 'solo', SOLO, 'v0.3.0', 'good'); git(solo, 'add', '-A'); git(solo, ...T('commit', '-q', '-m', 'born'))
    const reg = JSON.parse(readFileSync(join(dir, REG), 'utf8'))
    reg.services = reg.services.filter((x) => !deleted.includes(x.id)) // 1.3.46: the panel takes an element out of this file, never out of a commit
    reg.services.push({ id: 'solo', repo: null, version: 'v0.3.0', born: { from: 'custom', version: 'v0.3.0' }, kind: 'user', app: 'project', port: SOLO })
    writeFileSync(join(dir, REG), JSON.stringify(reg, null, 2) + '\n')
    const inst = spawnSync(process.execPath, [join(dir, 'scripts', 'services-install.mjs')], { cwd: dir, env: e, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 })
    assert.equal(inst.status, 0, `the first install: ${inst.stdout.slice(-2500)}${inst.stderr.slice(-800)}`)
    assert.equal(spawnSync(process.execPath, [join(KIT, 'fake-npx.mjs'), 'next', 'build'], { cwd: dir, windowsHide: true }).status, 0)
    for (const id of awake) power.setOn(id, dir, { byRule: true })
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
  // ── 1032, part 2: what is checked at an install, and how a failure names itself ─────────────────────────────────────────────
  target('alpha v0.0.6 — its own test can only fail on this machine', pin('v0.0.6'))
  await t('(H) the server of 28 Dec: a released tag whose test knows another machine → the update ends new, the test is not run', async () => {
    const n = await prepare('hh')
    const r = update(n); const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${tail(r)}`)
    assert.equal(snapshot(n).alpha.head, tagCommit('v0.0.6'))
    assert.match(r.stdout, /── alpha — v0\.0\.6[^]*?проверок пройдено: 1 за \d+ с; тесты \(1\) прошли там, где эта версия выпущена/, tail(r))
    assert.doesNotMatch(r.stdout, /the day of a letter/)
    killAll(n.env.PM2_STUB_STATE)
  })
  target('alpha v0.0.7 — its check fails', pin('v0.0.7'))
  await t('(I) a check that fails → the whole node back, no second pass, and the one word names the element and the check', async () => {
    const n = await prepare('ii'); const was = snapshot(n)
    const r = update(n, { FRACTERA_BUILD_LOG: join(n.dir, 'logs', 'node-update.log') })
    asBefore(n, was, r, 'elements')
    const s = state(n.dir)
    assert.equal(r.stdout.split('── alpha — v0.0.7').length - 1, 1, `the installer went over it once${tail(r)}`)
    assert.match(s.told.text, /«alpha»: check\.mjs — this element has no owner/); assert.match(s.reason, /«alpha»: check\.mjs — this element has no owner \(logs\/install\/alpha\.log\)/)
    assert.deepEqual(s.cause, { kind: 'guard', passing: false, detail: 'check.mjs — this element has no owner' })
    assert.match(readFileSync(join(n.dir, 'logs', 'install', 'alpha.log'), 'utf8'), /── node check\.mjs · /)
    killAll(n.env.PM2_STUB_STATE)
  })
  target('alpha v0.0.2 — over a broken network', pin('v0.0.2'))
  await t('(J) the network breaks twice in the first pass → a second pass, and the update ends new', async () => {
    const n = await prepare('jj')
    const breaks = join(base, 'ci-breaks'); writeFileSync(breaks, '2')
    const r = update(n, { FAKE_NPM_CI_BREAKS: breaks, FRACTERA_RETRY_PAUSE_MS: '50' }); const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${tail(r)}`)
    assert.match(r.stdout, /второй проход: оборвалась сеть/, tail(r)); assert.equal(snapshot(n).alpha.head, tagCommit('v0.0.2')); assert.equal(readFileSync(breaks, 'utf8'), '0')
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

  // ── 1.3.46: what a person deleted never comes back with an update ─────────────────────────────────────────────────────────────
  // The road of fractera.ai: the node committed its own registry once; since then its person deleted the element `gone` and the site the
  // fork names, and `solo` was born on the port of `gone`. The fork's next release does not touch the registry — so the file in the folder
  // after the merge is the node's own old list.
  const commitOn = (from, msg, change) => {
    git(work, 'reset', '-q', '--hard', from); change(work)
    git(work, ...T('commit', '-q', '-am', msg)); git(work, 'push', '-q', '-f', bare, 'HEAD:main')
    return git(work, 'rev-parse', 'HEAD')
  }
  const inRegistry = (dir, change) => { const r = JSON.parse(readFileSync(join(dir, REG), 'utf8')); r.services = change(r.services); writeFileSync(join(dir, REG), JSON.stringify(r, null, 2) + '\n') }
  const listed = (dir) => JSON.parse(readFileSync(join(dir, REG), 'utf8')).services.map((x) => x.id)
  const withSite = () => commitOn(BASE, 'the fork names a site', (w) => inRegistry(w, (l) => [...l, { id: 'site', repo: SITE_GIT, version: 'v1.0.0', port: SITE, kind: 'user' }]))
  const deletedNode = (name, at) => prepare(name, (d) => {
    git(d, 'fetch', '-q', 'origin'); git(d, 'reset', '-q', '--hard', at)
    inRegistry(d, (l) => [...l, { id: 'gone', repo: null, version: 'v0.3.0', born: { from: 'custom', version: 'v0.3.0' }, kind: 'user', app: 'project', port: SOLO }])
  }, { deleted: ['gone', 'site'] })
  await t('(z) two elements deleted since the node\'s own commit → neither comes back; then a new native comes, a retired one leaves', async () => {
    const at = withSite()
    const n = await deletedNode('z', at)
    assert.deepEqual(listed(n.dir), ['alpha', 'beta', 'solo'])
    assert.match(git(n.dir, 'show', `HEAD:${REG}`), /"gone"/, 'the node\'s own commit still lists the deleted one, on the port of `solo`')
    const next = commitOn(at, 'a release that does not touch the registry', (w) => edit(w, 'scripts/serve.mjs', 'Собираю сайт заново', 'Собираю сайт заново (the target words)'))
    const r = update(n)
    assert.equal(state(n.dir).state, 'done', `${state(n.dir).reason}${tail(r)}`)
    assert.deepEqual(listed(n.dir), ['alpha', 'beta', 'solo'], tail(r))
    assert.match(r.stdout, /удалены на этом узле — обновление их не возвращает: site/, tail(r))
    for (const id of ['gone', 'site']) assert.equal(existsSync(join(n.dir, 'WEB4-ITEMS', 'user', id)), false, `no folder of ${id}`)
    // negative: Fractera's own news and farewells still arrive on this very node
    commitOn(next, 'a new native, a retired one', (w) => inRegistry(w, (l) => [...l.filter((x) => x.id !== 'beta'), { id: 'gamma', repo: GAMMA_GIT, version: 'v1.0.0', port: GAMMA, kind: 'core' }]))
    const r2 = update(n)
    assert.equal(state(n.dir).state, 'done', `${state(n.dir).reason}${tail(r2)}`)
    assert.deepEqual(listed(n.dir).sort(), ['alpha', 'gamma', 'solo'], tail(r2))
    const apps = stub(n.env.PM2_STUB_STATE) // not `snapshot`: the folder of the retired one is gone
    assert.ok(alive(apps['fractera-svc-gamma']?.pid), 'the new native runs'); assert.equal(apps['fractera-svc-beta'], undefined, 'the retired one is gone')
    assert.equal(existsSync(join(n.dir, 'WEB4-ITEMS', 'core', 'beta')), false, 'and its folder with it')
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(Z) negative control of (z): the released updater before 1.3.46 (de407ee10) brings the deleted ones back', async () => {
    const old = ['scripts/node-update.mjs', 'lib/deploy/update-registry.cjs'].map((f) => [f, spawnSync('git', ['show', `de407ee10:${f}`], { cwd: REPO, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })])
    if (old.some(([, x]) => x.status !== 0)) { console.log('    (skipped: de407ee10 is not in this checkout — a shallow CI clone; run it where the history is)'); return }
    const at = withSite()
    const n = await deletedNode('z-old', at); const was = snapshot(n)
    commitOn(at, 'the same release with the updater of de407ee10', (w) => { for (const [f, x] of old) writeFileSync(join(w, f), x.stdout) })
    const r = update(n)
    assert.match(r.stdout, /── site — v1\.0\.0/, `the deleted site is installed again${tail(r)}`)
    assert.match(r.stdout, /── gone — рождённый[^]*?папки рождённого элемента нет/, `the deleted element stops the installer${tail(r)}`)
    asBefore(n, was, r, 'elements')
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
  function startUpdate(n, extra, by = 'node-update-stage0.mjs') {
    const log = join(n.dir, 'logs', 'node-update.log')
    const fd = openSync(log, 'w')
    const child = spawn(process.execPath, [join(n.dir, 'scripts', by)], { cwd: n.dir, env: { ...n.env, FRACTERA_BUILD_LOG: log, ...extra }, stdio: ['ignore', fd, fd], windowsHide: true })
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
  const cutCase = async (name, extra, at, by) => {
    const n = await prepare(name); const was = snapshot(n)
    const mark = join(base, `hang-${name}`)
    const u = startUpdate(n, { ...extra, FAKE_HANG_MARK: mark }, by)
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
    for (const st of ['arrivals', 'after', 'skills', 'cleanup']) assert.equal(d(st), 'forward', st)
    assert.equal(c.decide('arrivals', { record: false }), 'forward', '1032: a press that brought only new elements has no record')
    assert.deepEqual(c.cutOf({ cut: { startedAt: 'x', stage: 'core', backup: 'b' }, stage: 'recover' }), { startedAt: 'x', stage: 'core', backup: 'b' }, 'a recovery that was cut keeps the original run')
    assert.equal(c.cutOf({ startedAt: '2026-11-29T18:00:00.000Z', stage: 'merge' }).backup.replace(/\\/g, '/'), 'logs/node-update/2026-11-29T18-00-00-000Z')
    const repo = join(base, 'locks'); mkdirSync(repo); git(repo, 'init', '-q')
    writeFileSync(join(repo, '.git', 'index.lock'), ''); utimesSync(join(repo, '.git', 'index.lock'), new Date(now - 120_000), new Date(now - 120_000))
    mkdirSync(join(repo, '.git', 'refs', 'heads'), { recursive: true }); writeFileSync(join(repo, '.git', 'refs', 'heads', 'main.lock'), '')
    assert.deepEqual(c.staleLocks(repo).map((p) => p.replace(/\\/g, '/')), ['.git/index.lock'], 'an old lock goes, a fresh one stays')
    assert.equal(existsSync(join(repo, '.git', 'refs', 'heads', 'main.lock')), true)
  })
  // ── 1032, part 1: the return always ends, and an element never starts with the core's environment ─────────────────────────────────
  const deadNet = (how) => ({ DEAD_NET: how, NODE_OPTIONS: `--import=${pathToFileURL(join(KIT, 'dead-net.mjs')).href}` })
  const marked = (n) => Object.entries(stub(n.env.PM2_STUB_STATE)).filter(([k, a]) => /^fractera-svc-/.test(k) && a.marked).map(([k]) => k)
  target('alpha v0.0.2 — a good tag; the core build fails and the network dies in the return', pin('v0.0.2'))
  await t('(A) a network call that never ends, in the return → the return ends: everything back, written, said — never `running`', async () => {
    const n = await prepare('A'); const was = snapshot(n)
    const r = update(n, { FAKE_CORE_BUILD: 'fail', ...deadNet('never@core') })
    const s = state(n.dir)
    assert.equal(s.state, 'failed', `the state: ${s.state}, the updater's code ${r.status}${tail(r)}`)
    assert.equal(s.stage, 'core'); assert.equal(s.returned, false, 'it could not look, and says so')
    assert.match(s.told?.text ?? '', /^🔴 /, 'the person is told')
    assert.deepEqual(snapshot(n), was, tail(r))
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(B) the updater ends by itself at the last look of a return → taken over at once → as before, checked, said', async () => {
    const n = await prepare('B'); const was = snapshot(n)
    const r = update(n, { FAKE_CORE_BUILD: 'fail', ...deadNet('die@core') })
    await until(() => ended(n), 60_000, `the end of a return cut from inside (code ${r.status})${tail(r)}`)
    const s = state(n.dir)
    assert.equal(s.from, 'exit', 'taken over by the end of the updater itself'); assert.equal(s.tries, 1)
    asBefore(n, was, r, 'core')
    killAll(n.env.PM2_STUB_STATE)
  })
  target('alpha v0.0.5 — its build never ends, the updater is killed', pin('v0.0.5'))
  await t('(E) the updater killed (−9) in the elements\' stage, the core up → the launcher takes it over → as before, nobody pressed anything', async () => {
    const { n, was, u, mark } = await cutCase('E', { FRACTERA_RUNNER_GRACE_MS: '300' }, 'elements', 'node-update-run.mjs')
    const s0 = state(n.dir)
    for (const pid of [Number(readFileSync(mark, 'utf8')), s0.child, s0.pid]) kill(pid)
    await until(() => ended(n), 90_000, `the launcher's recovery${u.out().slice(-2500)}`)
    const s = state(n.dir)
    assert.equal(s.from, 'runner'); assert.equal(s.recovered, 'return', u.out().slice(-2500))
    asBefore(n, was, { stdout: u.out() }, 'elements')
    await until(() => !alive(u.child.pid), 20_000, 'the launcher leaves once the update has ended')
    killAll(n.env.PM2_STUB_STATE)
  })
  target('alpha v0.0.3 — its build fails on a node with the core\'s marks', pin('v0.0.3'))
  await t('(D) an update started with the core\'s marks, an element already carrying them → after the return no element does', async () => {
    const n = await prepare('D'); const was = snapshot(n)
    assert.equal(spawnSync(process.execPath, [join(KIT, 'pm2-stub.mjs'), 'start', 'ecosystem.config.cjs', '--only', 'fractera-svc-solo'], { cwd: n.dir, env: { ...n.env, __NEXT_PROCESSED_ENV: 'true' }, windowsHide: true }).status, 0)
    assert.deepEqual(marked(n), ['fractera-svc-solo'], 'before: solo carries the mark, as an element started from an agent\'s terminal does')
    const r = update(n, { __NEXT_PROCESSED_ENV: 'true' })
    assert.deepEqual(marked(n), [], `elements carry the core's mark after the return${tail(r)}`)
    asBefore(n, was, r, 'elements')
    killAll(n.env.PM2_STUB_STATE)
  })
  target('alpha v0.0.3 — its build fails, and the return is killed in its middle', pin('v0.0.3'))
  if (process.platform !== 'win32') await t('(G) a return killed (−9) between two elements → the launcher\'s return gives back what is left → as before', async () => {
    const n = await prepare('G'); const was = snapshot(n)
    const trap = join(base, 'trap-G'); writeFileSync(trap, 'delete fractera-svc-beta')
    const u = startUpdate(n, { FRACTERA_RUNNER_GRACE_MS: '300', PM2_STUB_KILL_CALLER: trap }, 'node-update-run.mjs')
    await until(() => ended(n), 180_000, `the end of a return cut in its middle${u.out().slice(-2500)}`)
    assert.equal(existsSync(trap), false, 'the return was killed where it was meant to be')
    const s = state(n.dir)
    assert.equal(s.from, 'runner'); assert.match(u.out(), /код и реестр уже вернулись до обрыва/)
    asBefore(n, was, { stdout: u.out() }, 'elements')
    await until(() => !alive(u.child.pid), 20_000, 'the launcher leaves once the update has ended')
    killAll(n.env.PM2_STUB_STATE)
  })
  target('alpha v0.0.2 — a good tag, and every return dies', pin('v0.0.2'))
  await t('(F) the updater and both returns end by themselves → the end is written after two tries, the core up, the person told', async () => {
    const n = await prepare('F')
    const r = update(n, { FAKE_CORE_BUILD: 'fail', ...deadNet('die@core,recover') })
    await until(() => ended(n) && state(n.dir).told, 90_000, `an end after two dead returns (code ${r.status})${tail(r)}`)
    const s = state(n.dir)
    assert.equal(s.state, 'failed'); assert.equal(s.returned, false); assert.equal(s.stage, 'core'); assert.equal(s.tries, 2)
    assert.match(s.reason, /возврат узла не дошёл до конца за 2 попытки/)
    assert.match(s.told.text, /^🔴 /, 'the person is told')
    assert.equal((await fetch(`http://127.0.0.1:${CORE}/api/health`, { signal: AbortSignal.timeout(3000) })).status, 200, 'the core answers')
    await until(() => ours() === 0, 30_000, 'the last return\'s own copy to go')
    // the next press still finds a node to update, not a dead end
    const again = update(n)
    assert.equal(state(n.dir).state, 'done', `${state(n.dir).reason}${tail(again)}`)
    killAll(n.env.PM2_STUB_STATE)
  })
  target('alpha v0.0.2 — the next release for a node mended by hand', pin('v0.0.2'))
  await t('(C) a dead update on a node mended since → the next press returns nothing: a port changed since stays, the update goes on', async () => {
    const n = await prepare('C')
    const first = update(n, { FAKE_CORE_BUILD: 'fail' })
    const s = state(n.dir)
    assert.equal(s.returned, true, tail(first))
    // the server's state of 28 Dec: everything returned, the last look never written — `running` with a dead process
    const gone = Number(spawnSync(process.execPath, ['-e', 'process.stdout.write(String(process.pid))'], { encoding: 'utf8' }).stdout)
    writeFileSync(join(n.dir, 'data', 'node', 'node-update.json'), JSON.stringify({ pid: gone, startedAt: s.startedAt, stage: 'elements', state: 'running', updater: s.updater, backup: s.backup, modules: s.modules }, null, 2))
    // hours later its agent moved an element to another port, and the born one has a commit of its own
    const reg = JSON.parse(readFileSync(join(n.dir, REG), 'utf8'))
    reg.services.find((x) => x.id === 'alpha').port = MOVED
    writeFileSync(join(n.dir, REG), JSON.stringify(reg, null, 2) + '\n')
    const inst = spawnSync(process.execPath, [join(n.dir, 'scripts', 'services-install.mjs'), '--only', 'alpha'], { cwd: n.dir, env: n.env, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 })
    assert.equal(inst.status, 0, tail(inst))
    // and solo was started by a hand in an agent's terminal: a good update leaves no element with the core's marks either
    spawnSync(process.execPath, [join(KIT, 'pm2-stub.mjs'), 'start', 'ecosystem.config.cjs', '--only', 'fractera-svc-solo'], { cwd: n.dir, env: { ...n.env, __NEXT_PROCESSED_ENV: 'true' }, windowsHide: true })
    await until(async () => check.verdict(null, await check.look(n.dir)).ok, 30_000, 'the mended node answers')
    const r = update(n)
    assert.deepEqual(marked(n), [], `an element carries the core's mark after a good update${tail(r)}`)
    const e = state(n.dir)
    const port = JSON.parse(readFileSync(join(n.dir, REG), 'utf8')).services.find((x) => x.id === 'alpha').port
    assert.equal(port, MOVED, `the port set since was rolled back to ${port}${tail(r)}`)
    assert.equal(e.state, 'done', `${e.reason}${tail(r)}`)
    assert.match(r.stdout, /узел с тех пор исправлен и отвечает — возвращать нечего/, tail(r))
    assert.match(r.stdout, /без окружения ядра: fractera-svc-solo/, 'and said')
    killAll(n.env.PM2_STUB_STATE)
  })
  // ── 1032, part 3: new elements come after the core, one at a time, and one that fails leaves alone ─────────────────────────────────
  const GOOD = { gamma: 'v1.0.0', delta: 'v1.0.0' }
  const newcomers = (list) => (w) => inRegistry(w, (l) => [...l, ...Object.entries(list).map(([id, version]) => ({ id, repo: id === 'gamma' ? GAMMA_GIT : DELTA_GIT, version, port: id === 'gamma' ? GAMMA : DELTA, kind: 'core' }))])
  const release = (msg, alpha, list) => target(msg, (w) => { if (alpha) pin(alpha)(w); newcomers(list)(w) })
  const isUp = (n, id) => alive(stub(n.env.PM2_STUB_STATE)[`fractera-svc-${id}`]?.pid)
  const isOut = (n, id, why) => {
    assert.equal(listed(n.dir).includes(id), false, `${id} is not in the registry${why}`)
    assert.equal(stub(n.env.PM2_STUB_STATE)[`fractera-svc-${id}`], undefined, `no process of ${id}${why}`)
    assert.equal(existsSync(join(n.dir, 'WEB4-ITEMS', 'core', id)), false, `no folder of ${id}${why}`)
  }
  const reports = (n) => { try { return readdirSync(join(n.dir, 'data', 'node', 'creator-reports')).filter((x) => /^\d{4}-.+\.json$/.test(x)).map((x) => readFileSync(join(n.dir, 'data', 'node', 'creator-reports', x), 'utf8')) } catch { return [] } }
  await t('(K) two new elements in one release, one fails its check → the node new with the other one, the failed one left out, named, reported; the next release brings it', async () => {
    release('two new ones, one broken', 'v0.0.2', { gamma: 'v1.0.1', delta: 'v1.0.0' })
    const n = await prepare('K'); const was = snapshot(n)
    const r = update(n); const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${tail(r)}`)
    const now = snapshot(n)
    assert.notEqual(now.head, was.head, 'the core is new'); assert.notEqual(now.core, was.core); assert.equal(now.alpha.head, tagCommit('v0.0.2'))
    isOut(n, 'gamma', tail(r)); assert.ok(isUp(n, 'delta'), `delta works${tail(r)}`); assert.deepEqual(listed(n.dir).sort(), ['alpha', 'beta', 'delta', 'solo'])
    assert.deepEqual(s.arrived, [{ id: 'delta', name: 'delta' }]); assert.equal(s.late?.length, 1); assert.equal(s.late[0].detail, 'check.mjs — this element has no owner')
    assert.match(s.told.text, /^🟢 [^]*The new element «delta» is installed and answers\.\n🟠 The new element «gamma» did not come in yet: check\.mjs — this element has no owner\./)
    assert.equal(r.stdout.split('── gamma — v1.0.1').length - 1, 1, 'a failed check is not repeated')
    assert.equal(reports(n).length, 1, 'one report for the developer waits'); assert.match(reports(n)[0], /element-not-installed/)
    assert.equal(existsSync(`${n.dir}-next-backup`), false, 'the copies are dropped as after every good update')
    release('the next release, both good', 'v0.0.2', GOOD)
    const r2 = update(n)
    assert.equal(state(n.dir).state, 'done', `${state(n.dir).reason}${tail(r2)}`)
    assert.ok(isUp(n, 'gamma'), `the next update brings it${tail(r2)}`); assert.equal(state(n.dir).late, undefined); assert.equal(state(n.dir).owed, undefined)
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(L) a new element without a network → left out; the next press brings it, though the fork has nothing new', async () => {
    release('one new, no network for it', null, { gamma: 'v1.0.0' })
    const n = await prepare('L')
    const breaks = join(base, 'ci-breaks-L'); writeFileSync(breaks, '4')
    const r = update(n, { FAKE_NPM_CI_BREAKS: breaks, FRACTERA_RETRY_PAUSE_MS: '50' }); const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${tail(r)}`); isOut(n, 'gamma', tail(r))
    assert.match(s.late?.[0]?.detail ?? '', /ECONNRESET|network/, 'the cause is the network'); assert.match(r.stdout, /--only gamma \(второй проход: оборвалась сеть\)/)
    const head = git(n.dir, 'rev-parse', 'HEAD')
    const r2 = update(n); const s2 = state(n.dir)
    assert.equal(s2.state, 'done', `${s2.reason}${tail(r2)}`); assert.equal(s2.changes, 0); assert.equal(git(n.dir, 'rev-parse', 'HEAD'), head)
    assert.ok(isUp(n, 'gamma'), tail(r2)); assert.match(s2.told.text, /^🟢 The node is on the latest version of Fractera[^]*«gamma» is installed and answers/)
    assert.match(update(n).stdout, /узел уже на версии форка — обновлять нечего/, 'and then there is nothing left to bring')
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(M) a new element that works comes after the node\'s check, and the known one that asks for its address gets it', async () => {
    release('one new, asked for by alpha', 'v0.0.8', { gamma: 'v1.0.0' })
    const n = await prepare('M')
    const r = update(n); const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${tail(r)}`)
    const [checked, came] = [r.stdout.indexOf('проверка прошла: ядро'), r.stdout.indexOf('── gamma — v1.0.0')]
    assert.ok(checked > 0 && came > checked, `the check first (${checked}), then the new one (${came})`)
    assert.match(readFileSync(join(n.dir, 'WEB4-ITEMS', 'core', 'alpha', '.env'), 'utf8'), new RegExp(`^GAMMA_URL=http://127\\.0\\.0\\.1:${GAMMA}$`, 'm'))
    for (const id of ['alpha', 'beta', 'solo', 'gamma']) assert.ok(isUp(n, id), id)
    assert.match(s.told.text, / 4 elements answer\.\nThe new element «gamma» is installed and answers\.$/); assert.equal(reports(n).length, 0)
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(N) a power cut between two new elements → the boot → finished forward: the first not installed twice, the second comes', async () => {
    release('two new ones, cut at the second', 'v0.0.2', { gamma: 'v1.0.0', delta: 'v1.0.1' })
    const { n, u, mark } = await cutCase('N', {}, 'arrivals')
    assert.ok(isUp(n, 'gamma'), 'the first one is in'); cut(n, u, mark); killAll(n.env.PM2_STUB_STATE)
    boot(n)
    await until(() => ended(n), 240_000, `the recovery's end${u.out().slice(-2500)}`)
    const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${u.out().slice(-2500)}`); assert.equal(s.recovered, 'forward'); assert.equal(s.cut?.stage, 'arrivals')
    assert.ok(isUp(n, 'gamma') && isUp(n, 'delta'), u.out().slice(-2500)); assert.deepEqual(s.arrived.map((a) => a.id), ['gamma', 'delta'])
    assert.equal(u.out().split('── gamma — v1.0.0').length - 1, 1, 'the first one was not installed twice')
    assert.equal(existsSync(`${n.dir}-next-backup`), false)
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(O) a new element whose door answers 404 → it leaves, the node stays new', async () => {
    release('one new, its door is dead', 'v0.0.2', { gamma: 'v1.0.2' })
    const n = await prepare('O')
    const r = update(n); const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${tail(r)}`); isOut(n, 'gamma', tail(r))
    assert.match(s.late?.[0]?.detail ?? '', /^дверь \/api\/health не отвечает \(404\)/); assert.equal(snapshot(n).alpha.head, tagCommit('v0.0.2'))
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(P) a known element that is silent without the new one → the new one first, then the check; it cannot come → the whole node back', async () => {
    release('alpha needs gamma', 'v0.0.9', { gamma: 'v1.0.0' })
    const n = await prepare('P')
    const r = update(n); const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${tail(r)}`); assert.match(r.stdout, /им нужны новые соседи \(gamma\)/); assert.ok(isUp(n, 'gamma') && isUp(n, 'alpha'))
    killAll(n.env.PM2_STUB_STATE)
    release('alpha needs a broken gamma', 'v0.0.9', { gamma: 'v1.0.1' })
    const m = await prepare('P2'); const was = snapshot(m)
    const r2 = update(m)
    asBefore(m, was, r2, 'verify'); isOut(m, 'gamma', tail(r2)); assert.match(state(m.dir).reason, /нужный им новый элемент «gamma» не встал: check\.mjs — this element has no owner/)
    killAll(m.env.PM2_STUB_STATE)
  })
  await t('(Q) an install that was cut twice together with the node → left out: no endless circle', async () => {
    release('one new', null, { gamma: 'v1.0.0' })
    const n = await prepare('Q')
    const gone = Number(spawnSync(process.execPath, ['-e', 'process.stdout.write(String(process.pid))'], { encoding: 'utf8' }).stdout)
    const entry = { id: 'gamma', repo: GAMMA_GIT, version: 'v1.0.0', port: GAMMA, kind: 'core' }
    inRegistry(n.dir, (l) => [...l, entry])
    git(n.dir, 'fetch', '-q', 'origin')
    writeFileSync(join(n.dir, 'data', 'node', 'node-update.json'), JSON.stringify({ pid: gone, startedAt: new Date(Date.now() - 60_000).toISOString(), stage: 'arrivals', state: 'running', arrivals: [{ entry, at: 'coming', tries: 2, folder: false }] }))
    spawnSync(process.execPath, [join(KIT, 'pm2-stub.mjs'), 'restart', 'fractera-web4'], { cwd: n.dir, env: n.env, windowsHide: true })
    await until(() => ended(n), 120_000, 'the recovery\'s end')
    const s = state(n.dir)
    assert.equal(s.state, 'done', s.reason); assert.match(s.late?.[0]?.detail ?? '', /дважды обрывалась/); isOut(n, 'gamma', '')
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(R) a new element that dies after it answered → the last look finds it, it leaves, the node stays', async () => {
    release('one new that dies', 'v0.0.2', { gamma: 'v1.0.3', delta: 'v1.0.0' })
    const n = await prepare('R')
    const r = update(n); const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${tail(r)}`); isOut(n, 'gamma', tail(r)); assert.ok(isUp(n, 'delta'), 'the other new one stays')
    assert.deepEqual(s.arrived?.map((a) => a.id), ['delta']); assert.match(s.late?.[0]?.detail ?? '', /не отвечает/); assert.deepEqual(s.warnings, [])
    killAll(n.env.PM2_STUB_STATE)
  })
  // ── 1032, part 4: a long stage says where it stands ─────────────────────────────────────────────────────────────────────────────────
  await t('(S) a long stage says where it stands, in one message: never two alive, the last one is the result — failed, cut from inside, and good', async () => {
    target('alpha v0.0.3 — its build fails, and the person has a bot', pin('v0.0.3'))
    const n = await prepare('S'); const was = snapshot(n)
    const tg = join(n.dir, 'data', 'services', 'build', 'channel', 'telegram'); mkdirSync(tg, { recursive: true })
    writeFileSync(join(tg, '.env'), 'TELEGRAM_BOT_TOKEN=1032:stub\n'); writeFileSync(join(tg, 'access.json'), '{"allowFrom":["7"]}'); writeFileSync(join(tg, 'person.json'), '{"lang":"ru"}')
    /** An update with the person's chat beside it: Telegram's stand-in writes down every call, whichever process makes it. */
    const talk = (name, more = {}) => {
      const file = join(base, `chat-${name}.jsonl`)
      const opts = [more.NODE_OPTIONS, `--import=${pathToFileURL(join(KIT, 'tg-stub.mjs')).href}`].filter(Boolean).join(' ')
      const r = update(n, { FRACTERA_LONG_STAGE_MS: '1000', FRACTERA_WATCH_MS: '200', ...more, TG_STUB_CHAT: file, NODE_OPTIONS: opts })
      return { r, calls: () => readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((c) => c.ok) }
    }
    /** The law of the chat: one message alive; a second one only for the moment between the new one and the removal of the old; the last word is the
     * result. The window of 877-2 («Нужно ваше действие»: send the report or not) is a question to the person, not a word of the update: it stays, after the result. */
    const oneChat = (calls, told, r, windows) => {
      const all = `\n${calls.map((c) => `${c.method} ${c.alive} ${c.quiet ? '(quiet) ' : ''}${c.text ?? ''}`).join('\n')}${tail(r)}`
      // 639: остаётся — a reading of the stand-in's chat, nothing is sent
      const asks = new Set(calls.filter((c) => c.method === 'sendMessage' && c.text.includes('Нужно ваше действие')).map((c) => c.id))
      assert.equal(asks.size, windows, `the report's window${all}`)
      const own = calls.filter((c) => !asks.has(c.id)), alive = new Map()
      if (windows) assert.ok(calls.findIndex((c) => asks.has(c.id)) > calls.findIndex((c) => c.text === told.text), `the result first, then the window${all}`)
      const turns = own.filter((c) => /^(send|delete)Message$/.test(c.method))
      for (const c of own) {
        if (c.method === 'deleteMessage') alive.delete(c.id); else if (c.id) alive.set(c.id, c.text)
        const next = turns[turns.indexOf(c) + 1]
        if (alive.size > 1) assert.ok(alive.size === 2 && turns.includes(c) && next?.method === 'deleteMessage' && next.id !== c.id && alive.has(next.id), `two messages stay alive${all}`)
      }
      assert.deepEqual([...alive.values()], [told.text], `the chat ends with the result alone${all}`); assert.equal(told.count, 1)
      // 639: исчезает — a reading of the stand-in's chat, nothing is sent
      const sent = turns.filter((c) => c.method === 'sendMessage')
      assert.equal(sent.length, 2, `two messages in the whole update, everything else is an edit${all}`)
      assert.equal(sent[0].quiet, true, 'where it stands does not ring'); assert.equal(sent[1].quiet, undefined, 'the next one rings')
      assert.equal(existsSync(join(n.dir, 'data', 'node', 'tg-build.json')), false); assert.equal(existsSync(join(n.dir, 'data', 'node', 'install-now.json')), false)
      return { said: own.filter((c) => c.text).map((c) => c.text), sent }
    }
    const bad = talk('failed'); asBefore(n, was, bad.r, 'elements')
    const a = oneChat(bad.calls(), state(n.dir).told, bad.r, 1)
    assert.ok(a.said.some((x) => /^⏳ Обновление идёт: элементы, уже 0 мин\. Сейчас «(alpha|beta|solo)», \d из 3: (забираю код|ставлю библиотеки|проверка|сборка|первый запуск)/.test(x)), `the element and what is done with it\n${a.said.join('\n')}`)
    assert.match(a.sent[1].text, /^🟠 Обновление не прошло на шаге «элементы»/)

    const cutRun = talk('cut', { ...deadNet('die@elements') })
    await until(() => ended(n), 90_000, `the end of a return cut from inside${tail(cutRun.r)}`)
    assert.equal(state(n.dir).from, 'exit', tail(cutRun.r)); asBefore(n, was, cutRun.r, 'elements')
    await until(() => state(n.dir).told, 10_000, 'its word')
    oneChat(cutRun.calls(), state(n.dir).told, cutRun.r, 0) // the same defect again: its window is there already

    release('alpha v0.0.2 and a new element, the person has a bot', 'v0.0.2', { gamma: 'v1.0.0' })
    const good = talk('good'); const s = state(n.dir)
    assert.equal(s.state, 'done', `${s.reason}${tail(good.r)}`)
    const g = oneChat(good.calls(), s.told, good.r, 0)
    assert.match(g.sent[1].text, /^🔧 Ядро собирается с /, 'the build speaks for itself, and rings'); assert.match(s.told.text, /^🟢 Узел обновлён[^]*«gamma»/)
    killAll(n.env.PM2_STUB_STATE)
  })
  // ── 1038-13: an element that sleeps is called in the middle of the core's build (✗ fractera.ai, 2026-12-30) ─────────────────────────
  // `NODE_UPDATE_TREE=51ace98db NODE_UPDATE_TO=fef9a965f` — the road of that very server: a node of 1.3.51 updates to 1.3.52. There (T) is red
  // in the server's own words, and (U) is the way that was given to its person.
  const TO = process.env.NODE_UPDATE_TO
  const wholeTree = (w) => {
    if (!TO) return
    const registry = readFileSync(join(w, REG))
    git(w, 'rm', '-r', '-q', '--', '.')
    const files = spawnSync('git', ['-c', 'core.autocrlf=false', 'archive', '--format=tar', TO], { cwd: REPO, maxBuffer: 512 * 1024 * 1024 })
    assert.equal(files.status, 0, String(files.stderr)); assert.equal(spawnSync('tar', ['-xf', '-'], { cwd: w, input: files.stdout }).status, 0)
    writeFileSync(join(w, REG), registry); git(w, 'add', '-A')
  }
  // the pins of the next release: one of the two moves, the other stays (✗ on that server neither moved: `NODE_UPDATE_PINS=v0.1.0,v1.1.0`, and a
  // return started nobody it had nothing to give back)
  const NEXT = (process.env.NODE_UPDATE_PINS ?? 'v0.1.1,v1.1.0').split(',')
  const pins = (w, a, b) => inRegistry(w, (l) => l.map((x) => ({ ...x, version: { alpha: a, beta: b }[x.id] ?? x.version })))
  /** A node whose two natives were born asleep and work now: calls woke them, nobody chose anything by word. `alpha`: its version now and next. */
  const sleepers = async (name, alpha = ['v0.1.0', NEXT[0]]) => {
    const at = commitOn(BASE, 'two natives that are born asleep', (w) => pins(w, alpha[0], 'v1.1.0'))
    const n = await prepare(name, (d) => { git(d, 'fetch', '-q', 'origin'); git(d, 'reset', '-q', '--hard', at); appendFileSync(join(d, 'development-docs', 'development-steps', 'current-steps.md'), '\nThe node itself.\n') }, { awake: ['alpha', 'beta'] })
    commitOn(at, 'the next release', (w) => { wholeTree(w); pins(w, alpha[1], NEXT[1]); appendFileSync(join(w, 'README.md'), '\nThe next release.\n') })
    return n
  }
  const entryIn = (n, id) => JSON.parse(readFileSync(join(n.dir, REG), 'utf8')).services.find((x) => x.id === id)
  const lineOf = (n, file) => { try { return readFileSync(join(n.dir, 'logs', file), 'utf8') } catch { return '' } }
  const versionAt = async (port) => (await (await fetch(`http://127.0.0.1:${port}/api/health`, { signal: AbortSignal.timeout(20_000) })).json()).version
  const called = (name) => { const said = join(base, `call-${name}`); return { said: () => readFileSync(said, 'utf8'), env: { FAKE_CORE_CALL: String(ALPHA), FAKE_CORE_CALL_SAID: said, ...(process.env.NODE_UPDATE_CALL_MS ? { FAKE_CORE_CALL_MS: process.env.NODE_UPDATE_CALL_MS } : {}) } } }
  /** What the server's own report showed: the state, the look in words, the gatekeeper's log. */
  const seen = async (n, r) => `\n${state(n.dir).state} at ${state(n.dir).stage}: ${state(n.dir).reason}\n${check.words(await check.look(n.dir)).join('\n')}\n--- gatekeeper.log\n${lineOf(n, 'gatekeeper.log')}--- the update${tail(r)}`
  await t('(T) two asleep, the first called in the middle of the core\'s build → the update ends new, both sleep under guard, a first call wakes each', async () => {
    const n = await sleepers('tt'); const c = called('tt')
    const r = update(n, c.env)
    assert.equal(c.said(), 'ECONNREFUSED', 'the caller meets a closed door for the time of the build')
    assert.equal(state(n.dir).state, 'done', await seen(n, r))
    for (const id of ['alpha', 'beta']) assert.equal(entryIn(n, id).off?.asleep, true, `${id} sleeps${await seen(n, r)}`)
    const l = await check.look(n.dir)
    assert.deepEqual(l.elements.filter((e) => e.guarded !== undefined).map((e) => [e.id, e.guarded]), [['alpha', true], ['beta', true]], await seen(n, r))
    assert.equal(await versionAt(ALPHA), NEXT[0], await seen(n, r)); assert.equal(await versionAt(BETA), NEXT[1], await seen(n, r))
    killAll(n.env.PM2_STUB_STATE)
  })
  await t('(U) the same call, both turned on by the person\'s word before the update → new, both work, nobody sleeps and nobody is at their ports', async () => {
    const n = await sleepers('uu'); const c = called('uu')
    for (const id of ['alpha', 'beta']) {
      const on = spawnSync(process.execPath, [join(n.dir, 'scripts', 'element-power.mjs'), id, 'on'], { cwd: n.dir, env: n.env, encoding: 'utf8', windowsHide: true })
      assert.match(on.stdout, new RegExp(`===POWER_ON=== ${id} answers /api/health → 200`), on.stdout + on.stderr)
      assert.ok(entryIn(n, id).powerChosenAt, `${id}: the choice of a person is written`)
    }
    const r = update(n, c.env)
    assert.equal(c.said(), 'ECONNREFUSED', 'the caller meets a closed door for the time of the build')
    assert.equal(state(n.dir).state, 'done', await seen(n, r))
    for (const id of ['alpha', 'beta']) assert.equal(entryIn(n, id).off, undefined, `${id} works${await seen(n, r)}`)
    assert.equal(await versionAt(ALPHA), NEXT[0], await seen(n, r)); assert.equal(await versionAt(BETA), NEXT[1], await seen(n, r))
    assert.equal(state(n.dir).check?.failures?.length ?? 0, 0, await seen(n, r))
    if (process.env.NODE_UPDATE_SHOW) console.log(await seen(n, r))
    killAll(n.env.PM2_STUB_STATE)
  })
  /** Asleep in earnest, as the load rule or an install leaves it: the mark, no process, the port under guard. */
  const toBed = async (n, id, { byRule }) => {
    const r = spawnSync(process.execPath, [join(n.dir, 'scripts', 'element-power.mjs'), id, 'off', 'memory is short', '--by-rule'], { cwd: n.dir, env: n.env, encoding: 'utf8', windowsHide: true })
    assert.match(r.stdout, /===POWER_OFF===/, r.stdout + r.stderr)
    if (!byRule) {
      const reg = JSON.parse(readFileSync(join(n.dir, REG), 'utf8'))
      reg.services.find((x) => x.id === id).off = { reason: SLEEPS.reason, at: new Date().toISOString(), byDefault: true, asleep: true }
      writeFileSync(join(n.dir, REG), JSON.stringify(reg, null, 2) + '\n')
    }
    await until(async () => (await check.look(n.dir)).elements.find((e) => e.id === id)?.guarded === true, 20_000, `${id} to sleep under guard`)
  }
  await t('(W) one that sleeps is called in the middle of its own build → born asleep, it sleeps under guard on the new version; put to sleep by the load rule, it works on the new one', async () => {
    for (const [name, versions, byRule] of [['wb', ['v0.1.0', 'v0.1.1'], false], ['wr', ['v0.2.0', 'v0.2.1'], true]]) {
      const n = await sleepers(name, versions); const said = join(base, `call-${name}`)
      await toBed(n, 'alpha', { byRule }); await toBed(n, 'beta', { byRule: false })
      const r = update(n, { FAKE_ITEM_CALL: `alpha:${ALPHA}`, FAKE_CORE_CALL_SAID: said })
      assert.equal(readFileSync(said, 'utf8'), 'taken', 'the gatekeeper stands at its port in this stage')
      assert.equal(state(n.dir).state, 'done', await seen(n, r))
      const l = await check.look(n.dir)
      assert.deepEqual(l.elements.filter((e) => e.guarded !== undefined).map((e) => [e.id, e.guarded]), byRule ? [['beta', true]] : [['alpha', true], ['beta', true]], await seen(n, r))
      assert.equal(entryIn(n, 'alpha').off?.asleep, byRule ? undefined : true, await seen(n, r))
      assert.equal(await versionAt(ALPHA), versions[1], await seen(n, r)); assert.equal(await versionAt(BETA), NEXT[1], await seen(n, r))
      killAll(n.env.PM2_STUB_STATE)
    }
  })
  await t('(X) both work, neither version moves, the core\'s build fails → the whole node back, and both work again', async () => {
    const n = await sleepers('xx', ['v0.1.0', 'v0.1.0'])
    const r = update(n, { FAKE_CORE_BUILD: 'fail' }); const s = state(n.dir)
    assert.equal(`${s.state} at ${s.stage}, returned ${s.returned}`, 'failed at core, returned true', await seen(n, r))
    for (const id of ['alpha', 'beta']) assert.equal(entryIn(n, id).off, undefined, `${id} works${await seen(n, r)}`)
    assert.ok(check.verdict(null, await check.look(n.dir)).ok, await seen(n, r))
    assert.equal(await versionAt(ALPHA), 'v0.1.0'); assert.equal(await versionAt(BETA), 'v1.1.0')
    killAll(n.env.PM2_STUB_STATE)
  })
  // the whole day of that server, on its own two releases alone: the fall, a return that leaves the two silent, both woken by hand, then the way
  if (TO) await t('(V) fractera.ai, 2026-12-30: the fall, the two woken by hand, both turned on by word, the same update pressed again → new', async () => {
    const n = await sleepers('vv'); const c = called('vv')
    const first = update(n, c.env); const fell = state(n.dir)
    assert.equal(`${fell.state} at ${fell.stage}, returned ${fell.returned}`, 'failed at verify, returned false', await seen(n, first))
    console.log(`      the fall: ${fell.reason}`)
    for (const more of [['--by-rule'], []]) for (const id of ['alpha', 'beta']) {
      const on = spawnSync(process.execPath, [join(n.dir, 'scripts', 'element-power.mjs'), id, 'on', ...more], { cwd: n.dir, env: n.env, encoding: 'utf8', windowsHide: true })
      assert.match(on.stdout, new RegExp(`===POWER_ON=== ${id} answers /api/health → 200`), on.stdout + on.stderr)
    }
    const r = update(n, c.env)
    assert.equal(state(n.dir).state, 'done', await seen(n, r))
    assert.equal(await versionAt(ALPHA), NEXT[0], await seen(n, r)); assert.equal(await versionAt(BETA), NEXT[1], await seen(n, r))
    if (process.env.NODE_UPDATE_SHOW) console.log(await seen(n, r))
    killAll(n.env.PM2_STUB_STATE)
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
  // the last recovery writes its end before it removes the copy it ran from (1032: seen when a recovery is the last case of a part)
  await t('no temporary copy of this test run is left behind', () => until(() => ours() === 0, 30_000, `the temporary copies to go: ${ours()}`))
} finally {
  for (const s of stubs) killAll(s)
  rmSync(base, { recursive: true, force: true })
}
console.log(`${passed} passed`)
