// Node step 983-2 — the builder's copy of an element's code, on scratch repositories: made, caught up, put aside, dropped; the main folder's
// working data committed by the node's one rule; the live settings seen and never committed; nothing of anybody destroyed. No network, no model.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const m = await import('../lib/agent-kit/builder-copy.mjs')
const core = createRequire(import.meta.url)('../lib/agent-kit/builder.cjs')
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 3).join('\n    ')}`) } }
// this computer's own git settings (a global ignore list, a name) must not decide a test
process.env.GIT_CONFIG_GLOBAL = process.platform === 'win32' ? 'NUL' : '/dev/null'; process.env.GIT_CONFIG_NOSYSTEM = '1'
const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'builder-')))
process.on('exit', () => rmSync(tmp, { recursive: true, force: true }))

const sh = (dir, ...args) => { const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`); return r.stdout }
const put = (dir, f, text) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), text) }
const get = (dir, f) => readFileSync(join(dir, f), 'utf8')
const J = (o) => `${JSON.stringify(o, null, 2)}\n`
const status = (dir) => sh(dir, 'status', '--porcelain', '--untracked-files=all').split('\n').filter(Boolean)
const names = (dir, rev) => sh(dir, '-c', 'core.quotePath=false', 'show', '--format=', '--name-only', rev).split('\n').filter(Boolean).sort()

const LOCK = (ver = '1.0.0') => ({ name: 'el', lockfileVersion: 3, packages: { '': { name: 'el', dependencies: { one: ver } }, 'node_modules/one': { version: ver, integrity: `sha-${ver}` }, 'node_modules/win': { version: '1.0.0', optional: true, os: ['win32'] } } })
const HIDDEN = (ver = '1.0.0') => ({ name: 'el', lockfileVersion: 3, packages: { 'node_modules/one': { version: ver, integrity: `sha-${ver}` } } })
const ITEMS = 'app/[lang]/(protectedLayer)/tg/_projects/life/home/items.json'
let n = 0
/** An element as a template of 983 gives it: code, settings, a passport, installed dependencies, its own keys. */
function element() {
  const dir = join(tmp, `n${++n}`, 'WEB4-ITEMS', 'user', 'el')
  mkdirSync(dir, { recursive: true })
  sh(dir, 'init', '-q', '-b', 'main')
  sh(dir, 'config', 'user.name', 'Person'); sh(dir, 'config', 'user.email', 'person@example.test')
  put(dir, '.gitignore', 'node_modules/\n.env.local\ndata/*\n.next/\n')
  put(dir, 'instrumentation.ts', 'if (process.env.ELEMENT_COPY) return\n')
  put(dir, 'CLAUDE.md', '# el\n')
  put(dir, 'code.ts', 'export const a = 1\n')
  put(dir, ITEMS, '[]\n')
  put(dir, 'development-docs/current-step.md', 'nothing\n')
  put(dir, 'DESIGN-CONFIG/design-config.json', J({ colors: { light: { accent: 'red', text: 'black' } }, fonts: 'Inter' }))
  put(dir, 'APP-CONFIG/app-config.json', J({ name: 'El' }))
  put(dir, 'PLATFORM-CONFIG/platform-config.json', J({ menu: true }))
  put(dir, 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json', J({ id: 'el', development: 'idle', automation: { cron: true } }))
  put(dir, 'package-lock.json', J(LOCK()))
  put(dir, 'node_modules/.package-lock.json', J(HIDDEN()))
  put(dir, 'node_modules/one/index.js', 'module.exports = 1\n')
  mkdirSync(join(dir, 'node_modules', '.bin')); symlinkSync('../one/index.js', join(dir, 'node_modules', '.bin', 'one'))
  put(dir, '.env.local', `SETTINGS_SECRET=key-of-the-element\nELEMENT_DIR=${dir}\nDESIGN_CONFIG_PATH="${dir}/DESIGN-CONFIG/design-config.json"\nLEGAL_CONFIG_DIR=${dir}/APP-CONFIG/legal\nSERVICE_DATA_DIR=/node/data/services/el\nPORT=24999\nCONFIG_SERVICE_URL=http://127.0.0.1:24681\n`)
  sh(dir, 'add', '-A'); sh(dir, 'commit', '-qm', 'born')
  put(dir, '.claude/settings.local.json', J({ claudeMdExcludes: ['/node/CLAUDE.md', join(dir, '.builder', 'CLAUDE.md')], permissions: { allow: [`Edit(/${dir}/**)`, 'Edit(//node/data/services/el/**)'] } }))
  return { dir, copy: join(dir, '.builder') }
}
const refuses = (fn, reason) => { try { fn() } catch (e) { assert.equal(e.reason, reason, `${e.reason}: ${e.detail}`); return e } assert.fail(`not refused (${reason})`) }

await t('the first build: a copy on its own branch, the main folder untouched and clean; its keys, its port, its own folder — and no second clock', () => {
  const { dir, copy } = element()
  const head = sh(dir, 'rev-parse', 'HEAD')
  const r = m.take({ dir, build: 'k9build', port: 25111 })
  assert.equal(r.ok, true); assert.equal(r.made, true); assert.equal(r.fresh, true); assert.equal(r.settled, null)
  assert.equal(sh(copy, 'symbolic-ref', '--short', 'HEAD').trim(), 'build/k9build')
  assert.equal(sh(dir, 'rev-parse', 'HEAD'), head, 'nothing to settle — no commit'); assert.deepEqual(status(dir), [], 'the copy is invisible to the main folder\'s git'); assert.deepEqual(status(copy), [])
  const env = get(copy, '.env.local')
  for (const l of ['ELEMENT_COPY=1', `ELEMENT_DIR=${copy}`, 'PORT=25111', 'CONFIG_SERVICE_URL=', 'SETTINGS_SECRET=key-of-the-element', `DESIGN_CONFIG_PATH="${copy}/DESIGN-CONFIG/design-config.json"`, `LEGAL_CONFIG_DIR=${dir}/APP-CONFIG/legal`, 'SERVICE_DATA_DIR=/node/data/services/el']) assert.ok(env.split('\n').includes(l), `${l} in\n${env}`)
  assert.doesNotMatch(env, /PORT=24999|24681/); assert.equal(statSync(join(copy, '.env.local')).mode & 0o777, 0o600)
  const s = JSON.parse(get(copy, '.claude/settings.local.json'))
  assert.deepEqual(s.permissions.allow, [`Edit(/${copy}/**)`, 'Edit(//node/data/services/el/**)']); assert.ok(s.claudeMdExcludes.includes(join(dir, 'CLAUDE.md')) && s.claudeMdExcludes.includes('/node/CLAUDE.md'))
  assert.ok(!s.claudeMdExcludes.includes(join(copy, 'CLAUDE.md')), 'the builder reads its own instruction')
  assert.equal(get(copy, 'node_modules/one/index.js'), 'module.exports = 1\n'); assert.ok(lstatSync(join(copy, 'node_modules', '.bin', 'one')).isSymbolicLink())
  const again = m.take({ dir, build: 'k9build', port: 25111 })
  assert.equal(again.made, false); assert.equal(again.fresh, false); assert.equal(again.modules, 'kept')
})

await t('D8, negative: a template that does not know the copy gets none — a server in it would be a second clock', () => {
  const { dir, copy } = element()
  put(dir, 'instrumentation.ts', 'startCron()\n')
  refuses(() => m.take({ dir, build: 'k9build' }), 'no-builder'); assert.equal(existsSync(copy), false)
  refuses(() => m.take({ dir, build: '../evil' }), 'bad-build-id')
})

await t('the main folder is settled: working data, unfinished code and the passport\'s own fields are committed; the node\'s files, its passport fields, keys and big files are not', () => {
  const { dir, copy } = element()
  put(dir, ITEMS, '[{"slug":"кухня"}]\n'); put(dir, 'development-docs/pre-steps/Просьба.md', 'x\n'); put(dir, 'code.ts', 'export const a = 2\n'); put(dir, 'new.ts', 'export {}\n')
  put(dir, 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json', J({ id: 'el', development: 'a page', automation: { cron: false }, telegramBots: ['@personal_bot'] }))
  put(dir, 'PLATFORM-CONFIG/platform-config.json', J({ menu: false })); put(dir, 'tsconfig.json', '{}\n')
  put(dir, 'deploy.pem', 'PRIVATE\n'); put(dir, 'film.bin', 'x'.repeat(10 * 1024 * 1024 + 1)); put(dir, 'node_modules.old-123/one/index.js', 'old\n')
  const r = m.take({ dir, build: 'k9build' })
  assert.deepEqual(names(dir, 'HEAD'), [ITEMS, 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json', 'code.ts', 'development-docs/pre-steps/Просьба.md', 'new.ts'].sort())
  assert.match(sh(dir, 'log', '-1', '--format=%an %s'), /^Fractera node node: what stood unsaved/)
  assert.deepEqual(JSON.parse(sh(dir, 'show', 'HEAD:OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json')), { id: 'el', development: 'a page', automation: { cron: true } }, 'the bot\'s name and the switch never enter git')
  assert.equal(JSON.parse(get(dir, 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json')).telegramBots[0], '@personal_bot', 'and stay in the live file')
  assert.deepEqual(r.left.sort(), ['deploy.pem', 'film.bin']); assert.equal(get(copy, 'new.ts'), 'export {}\n'); assert.equal(existsSync(join(copy, 'deploy.pem')), false)
  // twice — nothing new to commit: only the node's own difference is left
  const head = sh(dir, 'rev-parse', 'HEAD'); assert.equal(m.take({ dir, build: 'k9build' }).settled, null); assert.equal(sh(dir, 'rev-parse', 'HEAD'), head)
})

await t('what the node\'s file was staged by somebody\'s «git add -A» is not committed either', () => {
  const { dir } = element()
  put(dir, 'PLATFORM-CONFIG/platform-config.json', J({ menu: false })); put(dir, 'code.ts', 'export const a = 3\n'); sh(dir, 'add', '-A')
  m.take({ dir, build: 'k9build' })
  assert.deepEqual(names(dir, 'HEAD'), ['code.ts']); assert.equal(JSON.parse(get(dir, 'PLATFORM-CONFIG/platform-config.json')).menu, false)
})

await t('the live settings: the builder sees and edits them, no commit ever holds them; what the person changes meanwhile wins, the builder\'s own change stays', () => {
  const { dir, copy } = element()
  const D = 'DESIGN-CONFIG/design-config.json'
  put(dir, D, J({ colors: { light: { accent: 'green', text: 'black' } }, fonts: 'Inter' })) // a screen wrote it, no commit
  m.take({ dir, build: 'k9build' })
  assert.equal(JSON.parse(get(copy, D)).colors.light.accent, 'green', 'the live colour, not the committed one')
  put(copy, D, J({ colors: { light: { accent: 'blue', text: 'black' } }, fonts: 'Inter' })); put(copy, 'code.ts', 'export const a = 4\n')
  sh(copy, 'add', '-A'); sh(copy, 'commit', '-qam', 'the builder commits everything it has')
  assert.deepEqual(names(copy, 'HEAD'), ['code.ts'], 'the settings are out of its commit')
  put(dir, D, J({ colors: { light: { accent: 'green', text: 'white' } }, fonts: 'Lora' })) // the person, meanwhile
  m.take({ dir, build: 'k9build' })
  assert.deepEqual(JSON.parse(get(copy, D)), { colors: { light: { accent: 'blue', text: 'white' } }, fonts: 'Lora' })
  // another build does not see it; back — it is there
  m.take({ dir, build: 'k9other' })
  assert.equal(JSON.parse(get(copy, D)).colors.light.accent, 'green')
  m.take({ dir, build: 'k9build' })
  assert.deepEqual(JSON.parse(get(copy, D)), { colors: { light: { accent: 'blue', text: 'white' } }, fonts: 'Lora' })
})

await t('a build per branch: the next one starts clean, the stopped one keeps its unfinished files and gets the main folder\'s news when it goes on', () => {
  const { dir, copy } = element()
  m.take({ dir, build: 'k9first' }); put(copy, 'half.ts', 'half\n'); put(copy, 'code.ts', 'export const a = 5\n')
  m.take({ dir, build: 'k9second' })
  assert.equal(existsSync(join(copy, 'half.ts')), false, 'nothing of the first build in the second'); assert.equal(get(copy, 'code.ts'), 'export const a = 1\n')
  put(dir, 'news.ts', 'news\n'); sh(dir, 'add', '-A'); sh(dir, 'commit', '-qm', 'main moves')
  const r = m.take({ dir, build: 'k9first' })
  assert.equal(r.fresh, false); assert.deepEqual(r.conflict, [])
  assert.equal(get(copy, 'half.ts'), 'half\n'); assert.equal(get(copy, 'code.ts'), 'export const a = 5\n'); assert.equal(get(copy, 'news.ts'), 'news\n')
  assert.deepEqual(m.status({ dir }).waiting, ['build/k9first'])
})

await t('the same build goes on over its own unsaved files: they are not touched, no merge over them', () => {
  const { dir, copy } = element()
  m.take({ dir, build: 'k9first' }); put(copy, 'half.ts', 'half\n')
  put(dir, 'news.ts', 'news\n'); sh(dir, 'add', '-A'); sh(dir, 'commit', '-qm', 'main moves')
  m.take({ dir, build: 'k9first' })
  assert.deepEqual(status(copy), ['?? half.ts']); assert.equal(existsSync(join(copy, 'news.ts')), false)
})

await t('a conflict is named and left open for the builder; a settings file never makes one', () => {
  const { dir, copy } = element()
  m.take({ dir, build: 'k9first' }); put(copy, 'code.ts', 'export const a = 6\n'); sh(copy, 'commit', '-qam', 'theirs')
  put(dir, 'code.ts', 'export const a = 7\n'); put(dir, 'APP-CONFIG/app-config.json', J({ name: 'New' })); sh(dir, 'add', '-A'); sh(dir, 'commit', '-qm', 'main moves, settings too')
  const r = m.take({ dir, build: 'k9first' })
  assert.deepEqual(r.conflict, ['code.ts']); assert.match(get(copy, 'code.ts'), /<<<<<<<[\s\S]*a = 6[\s\S]*a = 7/)
  assert.equal(JSON.parse(get(copy, 'APP-CONFIG/app-config.json')).name, 'New')
  // another build steps in: the open merge is taken back, the builder's commit stays on its branch
  m.take({ dir, build: 'k9second' }); assert.equal(get(copy, 'code.ts'), 'export const a = 7\n')
  assert.match(sh(dir, 'show', 'build/k9first:code.ts'), /a = 6/)
})

await t('dependencies: the same lock — taken from the main folder; another one — `npm ci` in the copy; a clone cut in the middle is never used', () => {
  const { dir, copy } = element()
  const bin = join(tmp, `bin${n}`); mkdirSync(bin)
  writeFileSync(join(bin, 'npm'), '#!/bin/sh\npwd >> "$FAKE_NPM"\nmkdir -p node_modules\ncp package-lock.json node_modules/.package-lock.json\n'); chmodSync(join(bin, 'npm'), 0o755)
  const was = process.env.PATH, calls = join(tmp, `npm${n}.log`)
  process.env.PATH = `${bin}${delimiter}${was}`; process.env.FAKE_NPM = calls
  try {
    assert.notEqual(m.take({ dir, build: 'k9first' }).modules, 'installed'); assert.equal(existsSync(calls), false, 'nothing was downloaded')
    rmSync(join(copy, 'node_modules'), { recursive: true }); put(copy, 'node_modules.part/one/index.js', 'cut\n')
    m.take({ dir, build: 'k9first' }); assert.equal(get(copy, 'node_modules/one/index.js'), 'module.exports = 1\n'); assert.equal(existsSync(join(copy, 'node_modules.part')), false)
    put(copy, 'package-lock.json', J(LOCK('2.0.0'))); sh(copy, 'commit', '-qam', 'a new library')
    assert.equal(m.modulesFit(copy, join(copy, 'node_modules')), false, 'the lock moved on — noticed')
    assert.equal(m.take({ dir, build: 'k9first' }).modules, 'installed'); assert.equal(readFileSync(calls, 'utf8').trim(), copy, 'in the copy, not in the main folder')
    assert.equal(get(dir, 'node_modules/one/index.js'), 'module.exports = 1\n')
  } finally { process.env.PATH = was; delete process.env.FAKE_NPM }
  assert.equal(m.modulesFit(dir, join(dir, 'node_modules')), true, 'a library of another system may be missing')
})

await t('the element\'s folder moved: the copy is mended; a copy broken past mending is put beside, not deleted, and made again', () => {
  const { dir } = element()
  m.take({ dir, build: 'k9first' }); put(join(dir, '.builder'), 'half.ts', 'half\n')
  const to = join(dirname(dir), 'renamed'); renameSync(dir, to)
  const r = m.take({ dir: to, build: 'k9first' }); assert.equal(r.made, false); assert.equal(get(join(to, '.builder'), 'half.ts'), 'half\n')
  rmSync(join(to, '.git', 'worktrees'), { recursive: true })
  const b = m.take({ dir: to, build: 'k9first' }); assert.equal(b.made, true); assert.match(b.lost, /^\.builder-lost-/)
  assert.equal(get(join(to, b.lost), 'half.ts'), 'half\n'); assert.deepEqual(status(to), [])
})

await t('the main folder in the middle of somebody\'s merge is not touched', () => {
  const { dir, copy } = element()
  sh(dir, 'switch', '-qc', 'other'); put(dir, 'code.ts', 'export const a = 8\n'); sh(dir, 'commit', '-qam', 'o'); sh(dir, 'switch', '-q', 'main')
  put(dir, 'code.ts', 'export const a = 9\n'); sh(dir, 'commit', '-qam', 'm'); spawnSync('git', ['-C', dir, 'merge', 'other'])
  const before = get(dir, 'code.ts'); refuses(() => m.take({ dir, build: 'k9build' }), 'main-busy')
  assert.equal(get(dir, 'code.ts'), before); assert.equal(existsSync(copy), false)
})

await t('drop: the copy goes, unfinished work stays in git on its branch; status says what stands', () => {
  const { dir, copy } = element()
  assert.deepEqual(m.status({ dir }), { ok: true, exists: false })
  m.take({ dir, build: 'k9first' }); put(copy, 'half.ts', 'half\n')
  const s = m.status({ dir }); assert.equal(s.build, 'k9first'); assert.equal(s.unsaved, 1); assert.equal(s.modules, true)
  assert.deepEqual(m.drop({ dir }), { ok: true, exists: false, waiting: ['build/k9first'] })
  assert.equal(sh(dir, 'show', 'build/k9first:half.ts'), 'half\n'); assert.deepEqual(status(dir), [])
  assert.equal(m.take({ dir, build: 'k9first' }).made, true); assert.equal(get(copy, 'half.ts'), 'half\n')
})

await t('the core starts it as the element: at home — a child with a clean environment; behind the wall — the helper\'s `run`, and no secret in its line', async () => {
  const { dir } = element()
  const r = await core.act(ROOT, dir, 'take', { build: 'k9build', port: 25111 }); assert.equal(r.ok, true, JSON.stringify(r)); assert.equal(r.branch, 'build/k9build')
  const no = await core.act(ROOT, dir, 'dance'); assert.equal(no.ok, false); assert.match(no.detail, /take, status, drop/)
  // an element of a server: kind `user` in the registry, its Linux user in passwd, the helper printing the line it was given
  const root = join(tmp, `n${n}`), etc = join(root, 'etc'); mkdirSync(etc); mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'), { recursive: true })
  writeFileSync(join(etc, 'node.env'), `NODE_DIR=${root}\n`); writeFileSync(join(etc, 'passwd'), 'fe-el:x:1:1::/:/x\n'); writeFileSync(join(etc, 'helper'), `#!/bin/sh\necho "$@" > ${join(etc, 'line')}\necho refused >&2\nexit 3\n`); chmodSync(join(etc, 'helper'), 0o755)
  writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), J({ services: [{ id: 'el', kind: 'user' }] }))
  const w = await core.act(root, dir, 'take', { build: 'k9build', port: 25111 }, { wallOpts: { anyPlatform: true, prefix: ['env'], helper: join(etc, 'helper'), nodeEnv: join(etc, 'node.env'), passwd: join(etc, 'passwd') } })
  assert.equal(w.ok, false); assert.equal(w.reason, 'program'); assert.match(w.detail, /^refused/)
  const said = readFileSync(join(etc, 'line'), 'utf8'); assert.match(said, /^run el -- \S*node\S* \S+\/lib\/agent-kit\/builder-act\.mjs take \{"build":"k9build","port":25111,"dir":/); assert.doesNotMatch(said, /key-of-the-element/)
  assert.deepEqual(Object.keys(core.cleanEnv({ PATH: '/b', HOME: '/h', PORT: '1', NODE_ENV: 'x', __NEXT_PROCESSED_ENV: '1', NEXT_PUBLIC_X: '1', WEB4_A: '1', FRACTERA_PASS: 'main' })), ['PATH', 'HOME'])
})

await t('983-8: the element hears about its build by ITS OWN command, started as the element — none, nobody hears; behind the wall the helper\'s `run`', async () => {
  const { dir } = element()
  assert.deepEqual(await core.tell(ROOT, dir, { chat: 'k9build', what: 'waits' }), { ok: false, reason: 'no-command' })
  put(dir, 'scripts/builder.mjs', "console.log('===BUILD_TOLD=== ' + process.argv.slice(2).join(' ') + ' ' + (process.env.FRACTERA_PASS ?? 'clean'))\n")
  const r = await core.tell(ROOT, dir, { chat: 'k9build', what: 'waits', why: 'fiveHour', until: 1797000000000, secret: 'never' })
  assert.deepEqual(r, { ok: true, said: '===BUILD_TOLD=== told {"chat":"k9build","what":"waits","why":"fiveHour","until":1797000000000} clean' })
  const root = join(tmp, `n${n}`), etc = join(root, 'etc'); mkdirSync(etc, { recursive: true }); mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'), { recursive: true })
  writeFileSync(join(etc, 'node.env'), `NODE_DIR=${root}\n`); writeFileSync(join(etc, 'passwd'), 'fe-el:x:1:1::/:/x\n'); writeFileSync(join(etc, 'helper'), `#!/bin/sh\necho "$@" > ${join(etc, 'line')}\nexit 3\n`); chmodSync(join(etc, 'helper'), 0o755)
  writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), J({ services: [{ id: 'el', kind: 'user' }] }))
  const w = await core.tell(root, dir, { chat: 'k9build', what: 'failed', why: 'no-port' }, { wallOpts: { anyPlatform: true, prefix: ['env'], helper: join(etc, 'helper'), nodeEnv: join(etc, 'node.env'), passwd: join(etc, 'passwd') } })
  assert.equal(w.ok, false); assert.match(readFileSync(join(etc, 'line'), 'utf8'), /^run el -- \S*node\S* \S+\/scripts\/builder\.mjs told \{"chat":"k9build","what":"failed","why":"no-port"\}/)
})

await t('every file the program imports is open to an element\'s user on a server, and none holds a secret', () => {
  const list = readFileSync(join(ROOT, 'scripts/dedicated-server/element-readable.txt'), 'utf8').split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean)
  const seen = new Set()
  const walk = (f) => { if (seen.has(f)) return; seen.add(f); for (const x of readFileSync(join(ROOT, f), 'utf8').matchAll(/(?:from\s+|require\()\s*['"](\.\.?\/[^'"]+)['"]/g)) walk(join(dirname(f), x[1])) }
  walk('lib/agent-kit/builder-act.mjs')
  assert.deepEqual([...seen].filter((f) => !list.includes(f)), [], 'missing in element-readable.txt'); assert.equal(seen.size, 6)
})

console.log(`===BUILDER_COPY_TEST=== ${passed} passed${process.exitCode ? ' — with failures' : ''}`)
