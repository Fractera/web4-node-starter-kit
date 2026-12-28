// THE INSTALLER, STEP BY STEP (node step 1032, part 2). One pass of the real installer over a throwaway node of many elements, each with its own
// trouble, the real npm and git, a pm2 stand-in. EVERY element carries the test that stopped fractera.ai on 28 Dec 2026: one that can only
// fail on this machine. Released code comes in past it; somebody's own code is stopped by it, by its name, and nothing is built after it.
//   INSTALL_STEPS_FROM=<a folder with an older core> node scripts/install-steps.test.mjs   the same world under that core's installer (the
//   negative: every test is tried, the red ones are named)
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
const FROM = process.env.INSTALL_STEPS_FROM || REPO
const WIN = process.platform === 'win32'
const base = realpathSync(mkdtempSync(join(tmpdir(), 'install-steps-')))
const [root, bin, T, home] = ['node', 'bin', 'trouble', 'home'].map((d) => { mkdirSync(join(base, d)); return join(base, d) })
const real = String(process.env.PATH).split(delimiter).map((d) => join(d, WIN ? 'npm.cmd' : 'npm')).find((f) => existsSync(f))
const run = (cmd, args, cwd, env) => spawnSync(cmd, args, { cwd, env, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 })
const git = (cwd, ...a) => { const r = run('git', ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid', '-c', 'core.autocrlf=false', ...a], cwd, process.env); assert.equal(r.status, 0, `git ${a.join(' ')}: ${r.stderr}`); return r.stdout.trim() }

// every program of an element writes its name down and fails as often as its trouble says: `<id>.<step>` = { times, says }; `<id>.now` = what the
// installer says of itself at that very moment (data/node/install-now.json: a node update reads it out to the person)
const step = (name) => `import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
const at = process.env.T1032 + '/' + JSON.parse(readFileSync('package.json', 'utf8')).name, step = ${name}
appendFileSync(at + '.did', step + '\\n')
const now = process.env.T1032 + '/../node/data/node/install-now.json'
if (existsSync(now)) appendFileSync(at + '.now', readFileSync(now))
const t = existsSync(at + '.' + step) ? JSON.parse(readFileSync(at + '.' + step, 'utf8')) : { times: 0 }
if (t.times > 0) { writeFileSync(at + '.' + step, JSON.stringify({ ...t, times: t.times - 1 })); console.log('  a line of ' + step + ' before the end'); console.error(t.says); process.exit(1) }
`
const server = (id, status) => `const h = require('http'), fs = require('fs'), now = process.env.T1032 + '/../node/data/node/install-now.json'
if (fs.existsSync(now)) fs.appendFileSync(process.env.T1032 + '/${id}.now', fs.readFileSync(now))
h.createServer((q, r) => { r.writeHead(${status}); r.end('ok') }).listen(Number(process.env.PORT), '127.0.0.1')\n`
const LINE = 'node gen.mjs && node scripts/check-a.mjs && node lib/a.test.mjs && node scripts/check-a.mjs --spoil'
function files(dir, id, { line = LINE, one = false, status = 200 } = {}) {
  for (const d of ['scripts', 'lib']) mkdirSync(join(dir, d), { recursive: true })
  const put = (f, text) => writeFileSync(join(dir, f), text)
  put('package.json', JSON.stringify({ name: id, version: '1.0.0', private: true, scripts: { prebuild: line, build: 'node build.mjs', postbuild: 'node post.mjs' } }))
  put('package-lock.json', JSON.stringify({ name: id, version: '1.0.0', lockfileVersion: 3, requires: true, packages: { '': { name: id, version: '1.0.0' } } }))
  put('OWN-SERVICE-PROPS.json', JSON.stringify({ id, name: id, env: { file: '.env', example: '.env.example' }, runtime: { build: true, ...(one ? {} : { distDirEnv: 'NEXT_DIST_DIR' }) }, health: { path: '/api/health' } }))
  put('.env.example', '# kind: derived\nPORT=\n# kind: own\nGREETING=hello\n')
  put('.gitignore', '.env\nnode_modules\n.next*\n') // as the real ones: the packages moved aside are NOT in it
  put('gen.mjs', step("'gen'")); put('post.mjs', step("'post'")); put('lib/a.test.mjs', step("'test'"))
  put('scripts/check-a.mjs', step("process.argv.includes('--spoil') ? 'spoil' : 'check'"))
  put('build.mjs', `${step("'build'")}import { mkdirSync } from 'node:fs'\nconst d = process.env.NEXT_DIST_DIR || '.next'\nmkdirSync(d + '/standalone', { recursive: true })\nwriteFileSync(d + '/standalone/server.js', ${JSON.stringify(server(id, status))})\nwriteFileSync(d + '/BUILD_ID', String(Date.now()))\n`)
}
const trouble = (id, name, times, says) => writeFileSync(join(T, `${id}.${name}`), JSON.stringify({ times, says }))
const did = (id) => { try { return readFileSync(join(T, `${id}.did`), 'utf8').trim().split('\n') } catch { return [] } }
const forget = (id) => rmSync(join(T, `${id}.did`), { force: true })
const services = []
const folder = (id, kind = 'core') => join(root, 'WEB4-ITEMS', kind, id)
const ZONE = "AssertionError [ERR_ASSERTION]: the day of a letter: '27' !== '28'"

/** A native element of Fractera on its pinned tag. `own` — what somebody did to its folder on this node. */
function native(id, opts = {}, own = null) {
  const repo = join(base, 'repos', id); mkdirSync(repo, { recursive: true })
  git(repo, 'init', '-q', '-b', 'main'); files(repo, id, opts); git(repo, 'add', '-A'); git(repo, 'commit', '-q', '-m', 'v0.1.0'); git(repo, 'tag', 'v0.1.0')
  services.push({ id, repo, version: 'v0.1.0', kind: 'core', port: null })
  trouble(id, 'test', 99, ZONE)
  if (own) { mkdirSync(dirname(folder(id)), { recursive: true }); git(base, 'clone', '-q', '--branch', 'v0.1.0', repo, folder(id)); own(folder(id)) }
}
/** An element born from a template's tag on this node, before the installer meets it. */
function born(id, more = null) {
  const dir = folder(id, 'user'); mkdirSync(dir, { recursive: true })
  git(dir, 'init', '-q', '-b', 'main'); files(dir, id); git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', 'born from a-template v1.0.0')
  services.push({ id, repo: null, version: 'v1.0.0', born: { from: 'a-template', version: 'v1.0.0' }, kind: 'user', port: null })
  trouble(id, 'test', 99, ZONE)
  more?.(dir)
}
const commit = (dir) => { writeFileSync(join(dir, 'lib', 'mine.mjs'), 'export const mine = 1\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', 'my work') }

native('zq-pinned'); native('zq-onefolder', { one: true })
native('zq-check'); trouble('zq-check', 'check', 99, '  ✗ lib/x.ts has no owner\n===OWNER_FAILED=== 1')
native('zq-cut'); trouble('zq-cut', 'ci', 1, 'npm error code ENOTFOUND\nnpm error network request to https://registry.npmjs.org/x failed')
native('zq-offline'); trouble('zq-offline', 'ci', 99, 'npm error code ENOTFOUND\nnpm error network request to https://registry.npmjs.org/x failed')
native('zq-worker'); trouble('zq-worker', 'build', 1, 'Error: kill EPERM')
native('zq-types'); trouble('zq-types', 'build', 99, 'Failed to compile.\n\nType error: Property x does not exist')
if (!WIN) native('zq-shell', { line: `node gen.mjs && (${LINE.split(' && ')[2]} || exit 1)` })
native('zq-own', {}, commit)
native('zq-loose', {}, (dir) => writeFileSync(join(dir, 'lib', 'loose.mjs'), 'export const loose = 1\n'))
// an update changes its packages: the old ones are moved aside and stay in the folder until the update's check — still released code
native('zq-moved', {}, (dir) => { mkdirSync(join(dir, 'node_modules', 'old'), { recursive: true }); writeFileSync(join(dir, 'node_modules', 'old', 'index.js'), '1\n'); writeFileSync(join(dir, '.install-stamp.json'), JSON.stringify({ version: 'v0.0.9', lockHash: 'other' })) })
// runs, and answers with an error of its own: a neighbour or a key it needs is not here
native('zq-refuses', { status: 503 })
born('zq-born'); born('zq-work', commit)
services.push({ id: 'zq-gone', repo: null, version: 'v1.0.0', born: { from: 'a-template', version: 'v1.0.0' }, kind: 'user', port: null })

// npm: the real one, but its `ci` may break as told; pm2 — a stand-in with nothing running
writeFileSync(join(bin, 'npm.mjs'), `${step("'ci'").replace(/^import/, "import { spawnSync } from 'node:child_process'\nif (process.argv[2] !== 'ci') process.exit(spawnSync(process.env.T1032_NPM, process.argv.slice(2), { stdio: 'inherit', shell: process.platform === 'win32' }).status ?? 1)\nimport")}import { mkdirSync } from 'node:fs'\nconst done = spawnSync(process.env.T1032_NPM, process.argv.slice(2), { stdio: 'inherit', shell: process.platform === 'win32' }).status ?? 1\nif (!done) mkdirSync('node_modules', { recursive: true }) // no packages — npm makes no folder, a real element has one\nprocess.exit(done)\n`)
for (const [name, file] of [['npm', join(bin, 'npm.mjs')], ['pm2', join(REPO, 'scripts', 'test-kit', 'pm2-stub.mjs')]]) {
  writeFileSync(join(bin, name), `#!/bin/sh\nexec "${process.execPath}" "${file}" "$@"\n`); chmodSync(join(bin, name), 0o755)
  writeFileSync(join(bin, `${name}.cmd`), `@"${process.execPath}" "${file}" %*\r\n`)
}
for (const d of ['WEB4-ITEMS-REGISTRY', 'logs', 'data/node']) mkdirSync(join(root, d), { recursive: true })
writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services }, null, 2))
writeFileSync(join(root, '.env.local'), '')
writeFileSync(join(root, 'logs', 'runtime.json'), JSON.stringify({ port: 9, hostname: '127.0.0.1' })) // no core answers there: the live one is never asked
const env = {}
for (const [k, v] of Object.entries(process.env)) if (!/^(GIT_|CLAUDE|NEXT_|__NEXT|FRACTERA_|WEB4_|AGI_|npm_)/i.test(k)) env[k] = v
Object.assign(env, { HOME: home, USERPROFILE: home, PATH: `${bin}${delimiter}${process.env.PATH}`, PM2_STUB_STATE: join(base, 'pm2.json'), T1032: T, T1032_NPM: real, FRACTERA_RETRY_PAUSE_MS: '50', FRACTERA_WARM_ERROR_MS: '1500', FRACTERA_NO_WAKE: '1' })
const REPORT = join(base, 'report.json')
const install = (...args) => { rmSync(REPORT, { force: true }); const r = run(process.execPath, [join(FROM, 'scripts', 'services-install.mjs'), '--report', REPORT, ...args], root, env); return { rc: r.status, pid: r.pid, out: `${r.stdout}${r.stderr}`, report: existsSync(REPORT) ? JSON.parse(readFileSync(REPORT, 'utf8')) : null } }
let n = 0
const t = (name, fn) => {
  try { fn(); n += 1; console.log(`  ✓ ${name}`) } catch (e) {
    if (!process.env.INSTALL_STEPS_FROM) throw e
    process.exitCode = 1; console.log(`  ✗ ${name}\n      ${String(e.message).split('\n')[0].slice(0, 200)}`)
  }
}

try {
  const t0 = Date.now()
  const a = install('--keep-previous', join(base, 'kept.jsonl')) // as an update calls it
  if (process.env.INSTALL_STEPS_FROM) { for (const s of services) console.log(`  ${s.id}: ${did(s.id).join(' ')}`); console.log(a.out.split('\n').filter((l) => /ОШИБКА|FAILED/.test(l)).join('\n')) }
  const f = Object.fromEntries((a.report?.failures ?? []).map((x) => [x.id, x]))
  const said = (id) => a.out.split('\n── ').find((x) => x.startsWith(`${id} `)) ?? ''
  const IN = ['gen', 'check', 'build', 'post']
  t('released code comes in: its generators, its checks, its build; the test that can only fail here stays with its release', () => {
    for (const id of ['zq-pinned', 'zq-onefolder', 'zq-moved', 'zq-refuses', 'zq-born']) { assert.deepEqual(did(id), ['ci', ...IN], `${id}\n${said(id)}`); assert.equal(f[id], undefined); assert.match(said(id), /проверок пройдено: 2 за \d+ с; тесты \(2\) прошли там, где эта версия выпущена/) }
    assert.ok(readdirSync(folder('zq-moved')).some((x) => x.startsWith('node_modules.old-')), 'the old packages lie beside, as in an update')
    assert.ok(['zq-pinned', 'zq-onefolder', 'zq-moved', 'zq-cut', 'zq-worker', 'zq-refuses', 'zq-born'].every((id) => a.report.installed.includes(id)))
  })
  t('somebody\'s own code is proven whole: the failed test is named, its whole output kept, nothing built after it, nothing repeated', () => {
    for (const id of ['zq-own', 'zq-loose', 'zq-work']) {
      assert.deepEqual(did(id), ['ci', 'gen', 'check', 'test'], `${id}\n${said(id)}`)
      assert.deepEqual(f[id], { id, step: 'node lib/a.test.mjs', kind: 'guard', passing: false, detail: "lib/a.test.mjs — the day of a letter: '27' !== '28'", log: `logs/install/${id}.log` })
      assert.match(readFileSync(join(root, 'logs', 'install', `${id}.log`), 'utf8'), /── node lib\/a\.test\.mjs · .+\n  a line of test before the end\nAssertionError/)
    }
  })
  t('a failed check stops released code too, by its name, once', () => { assert.deepEqual(did('zq-check'), ['ci', 'gen', 'check']); assert.equal(f['zq-check'].detail, 'scripts/check-a.mjs — lib/x.ts has no owner'); assert.equal(f['zq-check'].kind, 'guard') })
  t('a broken network and a killed worker are tried once more, that step alone; a compile error never', () => {
    assert.deepEqual(did('zq-cut'), ['ci', 'ci', ...IN], said('zq-cut')); assert.match(said('zq-cut'), /зависимости: оборвалась сеть — повторяю один раз/)
    assert.deepEqual(did('zq-worker'), ['ci', 'gen', 'check', 'build', 'build', 'post']); assert.match(said('zq-worker'), /«npm run build»: файл держит другая программа — повторяю один раз/)
    assert.deepEqual(did('zq-offline'), ['ci', 'ci']); assert.equal(f['zq-offline'].kind, 'network'); assert.equal(f['zq-offline'].step, 'npm ci')
    assert.deepEqual(did('zq-types'), ['ci', 'gen', 'check', 'build']); assert.equal(f['zq-types'].kind, 'types'); assert.match(f['zq-types'].detail, /^npm run build — .*(Failed to compile|Property x)/)
  })
  if (!WIN) t('a line only a shell can read: npm runs it whole, as before, once', () => { assert.deepEqual(did('zq-shell'), ['ci', 'gen', 'test']); assert.equal(f['zq-shell'].detail, "npm run build — the day of a letter: '27' !== '28'") })
  t('the pass ends with the names of all that failed and why', () => {
    assert.equal(a.rc, 1); assert.equal(f['zq-gone'].kind, 'unknown'); assert.match(f['zq-gone'].detail, /^папки рождённого элемента нет/)
    const last = a.out.trim().split('\n').pop()
    assert.match(last, new RegExp(`^===SERVICES_INSTALL_FAILED=== элементов с ошибкой: ${Object.keys(f).length} — `))
    for (const x of a.report.failures) { assert.ok(last.includes(`${x.id}: ${x.detail}`), x.id); assert.ok(a.out.includes(`===STEP_FAILED=== ${x.kind} · ${x.detail}`), x.id) }
  })
  t('where the pass stands, for whoever waits: the element, what is done with it, by its name, which of how many; gone with the pass', () => {
    const now = (id) => readFileSync(join(T, `${id}.now`), 'utf8').trim().split('\n').map((l) => JSON.parse(l))
    const seen = now('zq-pinned')
    assert.deepEqual(seen.map((x) => [x.what, x.step ?? '']), [['deps', ''], ['check', 'node gen.mjs'], ['check', 'node scripts/check-a.mjs'], ['build', 'npm run build'], ['build', 'npm run postbuild'], ['start', '']])
    for (const x of seen) assert.deepEqual([x.id, x.at, x.of, x.pid], ['zq-pinned', 1, services.length, a.pid])
    assert.ok(seen.every((x, i) => i === 0 || Date.parse(x.since) >= Date.parse(seen[i - 1].since)) && Date.parse(seen[0].since) >= t0, 'each since its own moment')
    assert.deepEqual([...new Set(now('zq-work').map((x) => `${x.what} ${x.at}`))], [`deps ${services.findIndex((s) => s.id === 'zq-work') + 1}`, `check ${services.findIndex((s) => s.id === 'zq-work') + 1}`], 'a refused one never says «build»')
    assert.equal(existsSync(join(root, 'data', 'node', 'install-now.json')), false, 'the pass is over: nobody reads that it still goes')
  })
  t('a build that runs and answers with an error of its own is not waited for three minutes: the node\'s look decides', () => {
    assert.match(said('zq-refuses'), /запущен на порту \d+, но отвечает 503 на \/api\/health — дольше не жду/)
    const at = Date.now(), r = install('--only', 'zq-refuses', '--rebuild')
    assert.equal(r.rc, 0, r.out.slice(-1500)); assert.match(r.out, /отвечает 503/); assert.ok(Date.now() - at < 60_000, `${Date.now() - at} ms`)
    assert.ok(readFileSync(join(T, 'zq-refuses.now'), 'utf8').trim().split('\n').slice(-1).every((l) => !('of' in JSON.parse(l))), 'one element alone is no «N of M»')
  })
  t('the same version again — only its settings changed: short; a commit over it — whole, and the working version stays', () => {
    forget('zq-born')
    const b = install('--only', 'zq-born', '--rebuild')
    assert.equal(b.rc, 0, b.out.slice(-1500)); assert.deepEqual(did('zq-born'), IN); assert.equal(b.report.ok, true); assert.deepEqual(b.report.failures, [])
    const stamp = () => JSON.parse(readFileSync(join(folder('zq-born', 'user'), '.install-stamp.json'), 'utf8'))
    const was = stamp()
    commit(folder('zq-born', 'user')); forget('zq-born')
    const c = install('--only', 'zq-born', '--rebuild')
    assert.equal(c.rc, 1); assert.deepEqual(did('zq-born'), ['gen', 'check', 'test']); assert.deepEqual(stamp(), was)
    assert.ok(existsSync(join(folder('zq-born', 'user'), was.dist, 'standalone', 'server.js')), 'what works is untouched')
  })
  console.log(`===INSTALL_STEPS_TEST_${process.exitCode ? 'FAILED' : 'OK'}=== ${n} (${Math.round((Date.now() - t0) / 1000)} s)`)
} finally { rmSync(base, { recursive: true, force: true }) }
