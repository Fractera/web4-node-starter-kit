// Node step 983-3 — a finished copy is merged by the node, or the main folder stays as it was: on scratch repositories, with a stand-in of npm
// that answers as the test says. Every refusal compares the main folder before and after: its HEAD and every file. No network, no model.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const m = await import('../lib/agent-kit/builder-copy.mjs')
const g = await import('../lib/agent-kit/builder-merge.mjs')
const { createChecker, wordsOf } = req('../lib/agent-kit/builder-check.cjs')
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 4).join('\n    ')}`) } }
process.env.GIT_CONFIG_GLOBAL = process.platform === 'win32' ? 'NUL' : '/dev/null'; process.env.GIT_CONFIG_NOSYSTEM = '1'
const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'merge-')))
process.on('exit', () => rmSync(tmp, { recursive: true, force: true }))

const sh = (dir, ...args) => { const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`); return r.stdout }
const put = (dir, f, text) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), text) }
const get = (dir, f) => readFileSync(join(dir, f), 'utf8')
const J = (o) => `${JSON.stringify(o, null, 2)}\n`
const D = 'DESIGN-CONFIG/design-config.json', P = 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json'
const ITEMS = 'app/[lang]/(protectedLayer)/tg/_projects/life/home/items.json'
/** The main folder whole: HEAD and every file that is not git's own, the copy's or a library's. */
function snapshot(dir) {
  const out = { HEAD: sh(dir, 'rev-parse', 'HEAD') }
  const walk = (d) => { for (const e of readdirSync(join(dir, d), { withFileTypes: true })) { const p = join(d, e.name); if (['.git', '.builder', 'node_modules'].includes(p)) continue; if (e.isDirectory()) walk(p); else out[p] = get(dir, p) } }
  walk('.')
  return out
}
const refuses = (fn, reason) => { try { fn() } catch (e) { assert.equal(e.reason, reason, `${e.reason}: ${e.detail}`); return e } assert.fail(`not refused (${reason})`) }

let n = 0
/** An element with a build in its copy: a page written and committed, live settings and a bot's name unsaved in the main folder. */
function built({ commit = true } = {}) {
  const dir = join(tmp, `n${++n}`, 'WEB4-ITEMS', 'user', 'el'), copy = join(dir, '.builder')
  mkdirSync(dir, { recursive: true })
  sh(dir, 'init', '-q', '-b', 'main'); sh(dir, 'config', 'user.name', 'Person'); sh(dir, 'config', 'user.email', 'person@example.test')
  put(dir, '.gitignore', 'node_modules/\n.env.local\ndata/*\n'); put(dir, 'instrumentation.ts', 'ELEMENT_COPY\n'); put(dir, 'code.ts', 'export const a = 1\n'); put(dir, 'tsconfig.json', '{}\n')
  put(dir, ITEMS, '[]\n'); put(dir, D, J({ accent: 'red', font: 'Inter' })); put(dir, P, J({ id: 'el', development: 'idle' }))
  const pk = { name: 'el', lockfileVersion: 3, packages: { 'node_modules/one': { version: '1.0.0' } } }
  put(dir, 'package-lock.json', J({ ...pk, packages: { '': { name: 'el' }, ...pk.packages } })); put(dir, 'node_modules/.package-lock.json', J(pk)); put(dir, 'node_modules/one/index.js', '1\n')
  sh(dir, 'add', '-A'); sh(dir, 'commit', '-qm', 'born')
  put(dir, D, J({ accent: 'green', font: 'Inter' })); put(dir, P, J({ id: 'el', development: 'idle', telegramBots: ['@personal_bot'] })); put(dir, 'tsconfig.json', '{"include":[".next-a"]}\n')
  m.take({ dir, build: 'k9build' })
  if (commit) { put(copy, 'page.ts', 'page\n'); put(copy, 'code.ts', 'export const a = 2\n'); sh(copy, 'add', '-A'); sh(copy, 'commit', '-qm', 'a page') }
  return { dir, copy }
}

await t('the good path: the builder\'s commit is the main folder\'s HEAD, its live settings and the bot\'s name stand, the branch is gone, the copy waits for the next build', () => {
  const { dir, copy } = built()
  const r = g.ready({ dir, build: 'k9build' }); assert.equal(r.ok, true); assert.equal(r.tip, sh(copy, 'rev-parse', 'HEAD').trim()); assert.equal(r.files, 2)
  const l = g.land({ dir, build: 'k9build', tip: r.tip })
  assert.equal(l.ok, true); assert.equal(l.commit, r.tip); assert.deepEqual(l.files.sort(), ['code.ts', 'page.ts']); assert.equal(l.deps, false)
  assert.equal(get(dir, 'page.ts'), 'page\n'); assert.equal(JSON.parse(get(dir, D)).accent, 'green'); assert.deepEqual(JSON.parse(get(dir, P)).telegramBots, ['@personal_bot']); assert.match(get(dir, 'tsconfig.json'), /next-a/)
  assert.equal(sh(dir, 'branch', '--list', 'build/*').trim(), ''); assert.equal(JSON.parse(sh(dir, 'show', `HEAD:${D}`)).accent, 'red', 'the live colour never entered git')
  assert.equal(m.take({ dir, build: 'k9next' }).fresh, true); assert.equal(get(copy, 'page.ts'), 'page\n')
})

await t('after the landing the same build goes on in its place («no, red»): its branch again, its unsaved files stay its own, a second landing; another build does not take its place', () => {
  const { dir, copy } = built()
  const one = g.land({ dir, build: 'k9build', tip: g.ready({ dir, build: 'k9build' }).tip })
  refuses(() => g.ready({ dir, build: 'k9other' }), 'not-this-build'); assert.equal(sh(copy, 'branch', '--show-current').trim(), '', 'negative: a stranger\'s name gives no branch')
  const idle = g.ready({ dir, build: 'k9build' }); assert.deepEqual([idle.files, idle.tip, idle.head], [0, one.commit, one.commit], 'nothing new — no file to check')
  g.land({ dir, build: 'k9build', tip: idle.tip })
  // the same run: a live colour of the person, then the builder's own font and a file
  put(dir, D, J({ accent: 'blue', font: 'Inter' })); put(copy, D, J({ accent: 'green', font: 'Onest' })); put(copy, 'page.ts', 'red page\n'); sh(copy, 'add', 'page.ts'); sh(copy, 'commit', '-qm', 'red')
  const r = g.ready({ dir, build: 'k9build' }); assert.equal(r.files, 2)
  const l = g.land({ dir, build: 'k9build', tip: r.tip }); assert.equal(l.ok, true); assert.equal(get(dir, 'page.ts'), 'red page\n')
  assert.deepEqual(JSON.parse(get(dir, D)), { accent: 'blue', font: 'Onest' }, 'the person\'s live colour and the builder\'s font'); assert.equal(JSON.parse(sh(dir, 'show', `HEAD:${D}`)).font, 'Onest')
  // the next run of the same build: what it had not committed is still its own
  put(copy, 'half.ts', 'half\n')
  const t2 = m.take({ dir, build: 'k9build' }); assert.deepEqual([t2.fresh, get(copy, 'half.ts'), sh(copy, 'status', '--porcelain').trim()], [false, 'half\n', '?? half.ts']); assert.equal(sh(dir, 'branch', '--list', 'build/*').trim().replace(/^\+ /, ''), 'build/k9build')
})

await t('the build changed the look, the passport and a file the node keeps unsaved: its own keys land in git, everything live stays, the live file is never reset', () => {
  const { dir, copy } = built()
  put(copy, D, J({ accent: 'blue', font: 'Inter' })); put(copy, P, J({ id: 'el', development: 'a page' })); put(copy, 'tsconfig.json', '{"paths":1}\n'); sh(copy, 'commit', '-qam', 'more')
  put(dir, D, J({ accent: 'green', font: 'Lora' })) // the person, while it was built
  const r = g.ready({ dir, build: 'k9build' }); const l = g.land({ dir, build: 'k9build', tip: r.tip })
  assert.equal(l.ok, true, JSON.stringify(l)); assert.deepEqual(JSON.parse(get(dir, D)), { accent: 'blue', font: 'Lora' })
  assert.deepEqual(JSON.parse(sh(dir, 'show', `HEAD:${D}`)), { accent: 'blue', font: 'Inter' }, 'in git — the build\'s own key alone')
  assert.deepEqual(JSON.parse(get(dir, P)), { id: 'el', development: 'a page', telegramBots: ['@personal_bot'] }); assert.doesNotMatch(sh(dir, 'show', `HEAD:${P}`), /personal_bot/)
  assert.match(get(dir, 'tsconfig.json'), /next-a/, 'the build\'s own trace stays'); assert.match(sh(dir, 'show', 'HEAD:tsconfig.json'), /paths/)
})

await t('refusals before the check, the main folder untouched: unsaved files, another build in the copy, an open conflict, somebody\'s merge', () => {
  const { dir, copy } = built()
  put(copy, 'half.ts', 'x\n'); let was = snapshot(dir)
  assert.deepEqual(refuses(() => g.ready({ dir, build: 'k9build' }), 'dirty-copy').more.files, ['half.ts']); assert.deepEqual(snapshot(dir), was)
  refuses(() => g.ready({ dir, build: 'k9other' }), 'not-this-build'); assert.deepEqual(snapshot(dir), was)
  rmSync(join(copy, 'half.ts')); put(dir, 'code.ts', 'export const a = 3\n'); sh(dir, 'commit', '-qm', 'the same line', '--', 'code.ts'); was = snapshot(dir)
  assert.deepEqual(refuses(() => g.ready({ dir, build: 'k9build' }), 'conflict').more.files, ['code.ts']); assert.deepEqual(snapshot(dir), was)
  assert.deepEqual(refuses(() => g.ready({ dir, build: 'k9build' }), 'conflict').more.files, ['code.ts'], 'asked again — the same answer'); assert.deepEqual(snapshot(dir), was)
  put(copy, 'code.ts', 'export const a = 5\n'); sh(copy, 'add', '-A'); sh(copy, 'commit', '-qm', 'both')
  const r = g.ready({ dir, build: 'k9build' }); assert.equal(g.land({ dir, build: 'k9build', tip: r.tip }).ok, true); assert.equal(get(dir, 'code.ts'), 'export const a = 5\n')
})

await t('the main folder moved during the check: working data lands with it at once, new code asks for one more check', () => {
  const { dir } = built()
  const r = g.ready({ dir, build: 'k9build' }); put(dir, ITEMS, '[{"slug":"kitchen"}]\n'); put(dir, 'development-docs/x.md', 'x\n'); sh(dir, 'add', ITEMS, 'development-docs'); sh(dir, 'commit', '-qm', 'an item')
  const l = g.land({ dir, build: 'k9build', tip: r.tip }); assert.equal(l.ok, true); assert.equal(l.again, undefined); assert.equal(get(dir, 'page.ts'), 'page\n'); assert.match(get(dir, ITEMS), /kitchen/)
  const b = built(); const r2 = g.ready({ dir: b.dir, build: 'k9build' }); put(b.dir, 'other.ts', 'code\n'); sh(b.dir, 'add', 'other.ts'); sh(b.dir, 'commit', '-qm', 'code'); const was = snapshot(b.dir)
  assert.equal(g.land({ dir: b.dir, build: 'k9build', tip: r2.tip }).again, true); assert.deepEqual(snapshot(b.dir), was)
  const r3 = g.ready({ dir: b.dir, build: 'k9build' }); assert.notEqual(r3.tip, r2.tip); assert.equal(g.land({ dir: b.dir, build: 'k9build', tip: r3.tip }).ok, true); assert.equal(get(b.dir, 'other.ts'), 'code\n'); assert.equal(get(b.dir, 'page.ts'), 'page\n')
})

await t('a file changed by hand in the main folder where the build writes: both kept when they meet, refused by name when they do not; a stranger\'s untracked file is never overwritten', () => {
  const { dir, copy } = built(); const r = g.ready({ dir, build: 'k9build' })
  put(dir, 'code.ts', 'export const a = 7\n'); const head = sh(dir, 'rev-parse', 'HEAD')
  assert.deepEqual(refuses(() => g.land({ dir, build: 'k9build', tip: r.tip }), 'conflict').more.files, ['code.ts'])
  assert.equal(get(dir, 'code.ts'), 'export const a = 7\n', 'the hand\'s words stand'); assert.equal(sh(dir, 'rev-parse', 'HEAD~1'), head, 'saved as a commit of the main folder, nothing of the build in it'); assert.equal(existsSync(join(dir, 'page.ts')), false)
  const b = built(); const s = g.ready({ dir: b.dir, build: 'k9build' }); put(b.dir, 'page.ts', 'page\n') // the same text, not in git: nothing to lose
  assert.equal(g.land({ dir: b.dir, build: 'k9build', tip: s.tip }).ok, true)
  const c = built({ commit: false }); put(c.copy, 'key.pem', 'theirs\n'); sh(c.copy, 'add', '-A', '-f'); sh(c.copy, 'commit', '-qm', 'k'); const q = g.ready({ dir: c.dir, build: 'k9build' }); put(c.dir, 'key.pem', 'mine\n'); const was = snapshot(c.dir)
  assert.deepEqual(refuses(() => g.land({ dir: c.dir, build: 'k9build', tip: q.tip }), 'main-unsaved').more.files, ['key.pem']); assert.deepEqual(snapshot(c.dir), was)
  void copy
})

await t('what the prebuild itself generated lands with the commit it checked; a commit nobody checked does not', () => {
  const { dir, copy } = built(); const r = g.ready({ dir, build: 'k9build' }); put(copy, 'list.generated.ts', 'made\n')
  const l = g.land({ dir, build: 'k9build', tip: r.tip }); assert.equal(l.ok, true); assert.equal(get(dir, 'list.generated.ts'), 'made\n')
  const b = built(); const s = g.ready({ dir: b.dir, build: 'k9build' }); put(b.copy, 'late.ts', 'x\n'); sh(b.copy, 'add', '-A'); sh(b.copy, 'commit', '-qm', 'late'); const was = snapshot(b.dir)
  refuses(() => g.land({ dir: b.dir, build: 'k9build', tip: s.tip }), 'moved'); assert.deepEqual(snapshot(b.dir), was)
})

// ── the node's check, with a stand-in of npm: `FAKE` holds what each command does ──
const bin = join(tmp, 'bin'); mkdirSync(bin)
writeFileSync(join(bin, 'npm'), '#!/bin/sh\necho "$PWD $*" >> "$FAKE/calls"\nf="$FAKE/$2"\n[ -f "$f" ] && . "$f"\nexit 0\n'); chmodSync(join(bin, 'npm'), 0o755)
process.env.PATH = `${bin}${delimiter}${process.env.PATH}`
function checker(dir, over = {}) {
  const fake = join(tmp, `fake${++n}`), root = join(tmp, `root${n}`); mkdirSync(fake); mkdirSync(join(root, 'lib'), { recursive: true }); process.env.FAKE = fake
  // the program is this core's; its data folder — a scratch one
  const act = (_root, d, verb, input) => req('../lib/agent-kit/builder.cjs').act(ROOT, d, verb, input)
  const logs = [], landed = []
  const c = createChecker({ root, dirOf: (el) => (el === 'el' ? dir : null), act, wall: { asElement: (_r, _c, cmd, args) => ({ cmd, args }) }, landed: (el, a) => landed.push([el, a.commit]), pause: 20, log: (s) => logs.push(s), ...over })
  const done = async () => { for (let i = 0; i < 600; i++) { const s = c.status('el'); if (s.state === 'done') return s; await new Promise((r) => setTimeout(r, 50)) } throw new Error(`still ${JSON.stringify(c.status('el'))}`) }
  return { c, fake, root, done, logs, landed, calls: () => (existsSync(join(fake, 'calls')) ? readFileSync(join(fake, 'calls'), 'utf8').trim().split('\n') : []) }
}

await t('the node\'s check: the whole prebuild, then `next build` without a second prebuild, in the copy; green — landed and told; asked while it runs — the same check', async () => {
  const { dir, copy } = built(); const k = checker(dir)
  const first = k.c.merge('el', 'k9build'); assert.equal(first.state, 'running'); assert.equal(k.c.merge('el', 'k9build').state, 'running'); assert.equal(k.c.merge('el', 'k9other').reason, 'another-merge'); assert.equal(k.c.busy('el'), true)
  const a = await k.done(); assert.equal(a.ok, true, JSON.stringify(a)); assert.deepEqual(k.calls(), [`${copy} run prebuild`, `${copy} run build --ignore-scripts`]); assert.equal(a.commit, sh(dir, 'rev-parse', 'HEAD').trim()); assert.deepEqual(k.landed, [['el', a.commit]])
  assert.equal(k.c.merge('nobody', 'k9build').reason, 'no-agent-dir')
})

await t('merge asked again after the landing (its command was cut by a time limit): «already», no check runs a second time, nothing is pushed twice', async () => {
  const { dir, copy } = built(); const k = checker(dir)
  k.c.merge('el', 'k9build'); const a = await k.done(); assert.equal(a.ok, true)
  k.c.merge('el', 'k9build'); const b = await k.done(); assert.deepEqual([b.ok, b.already, b.commit], [true, true, a.commit]); assert.equal(k.calls().length, 2); assert.equal(k.landed.length, 1)
  put(copy, 'page.ts', 'more\n'); sh(copy, 'add', 'page.ts'); sh(copy, 'commit', '-qm', 'more')
  k.c.merge('el', 'k9build'); const c = await k.done(); assert.deepEqual([c.ok, c.already ?? null, k.calls().length, k.landed.length], [true, null, 4, 2], 'negative: new work is checked whole')
})

await t('red — the main folder is untouched and the builder gets the guard\'s own lines, not the log; a red prebuild starts no build', async () => {
  const { dir } = built(); const was = snapshot(dir); const k = checker(dir)
  writeFileSync(join(k.fake, 'prebuild'), 'for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do echo "  ✓ fine $i"; done\necho "  ✗ page.ts: a wrong colour"\necho "===CONTRAST_FAIL=== 1"\nexit 1\n')
  k.c.merge('el', 'k9build'); const a = await k.done(); assert.equal(a.ok, false); assert.equal(a.reason, 'prebuild-red'); assert.equal(a.cause, 'guard'); assert.ok(a.lines.includes('  ✗ page.ts: a wrong colour')); assert.ok(a.lines.length < 20); assert.match(readFileSync(a.log, 'utf8'), /fine 1\n/)
  assert.equal(k.calls().length, 1); assert.deepEqual(snapshot(dir), was); assert.deepEqual(k.landed, [])
  rmSync(join(k.fake, 'prebuild')); writeFileSync(join(k.fake, 'build'), 'echo "Failed to compile."\necho "./page.ts:1:1"\necho "Type error: no such name"\nexit 1\n')
  k.c.merge('el', 'k9build'); const b = await k.done(); assert.equal(b.reason, 'build-red'); assert.equal(b.cause, 'types'); assert.match(b.lines.join('\n'), /Failed to compile\.\n\.\/page\.ts:1:1\nType error/); assert.deepEqual(snapshot(dir), was)
})

await t('the machine ran out of memory — once more by itself; twice — said, nothing landed', async () => {
  const { dir } = built(); const k = checker(dir)
  writeFileSync(join(k.fake, 'build'), '[ -f "$FAKE/again" ] && exit 0\ntouch "$FAKE/again"\necho "FATAL ERROR: Reached heap limit Allocation failed"\nexit 134\n')
  k.c.merge('el', 'k9build'); assert.equal((await k.done()).ok, true); assert.equal(k.calls().filter((l) => / run build /.test(l)).length, 2)
  const b = built(); const was = snapshot(b.dir); const q = checker(b.dir); writeFileSync(join(q.fake, 'build'), 'echo "JavaScript heap out of memory"\nexit 134\n')
  q.c.merge('el', 'k9build'); const a = await q.done(); assert.equal(a.reason, 'build-red'); assert.equal(a.cause, 'memory'); assert.deepEqual(snapshot(b.dir), was)
})

await t('new code in the main folder during the check — checked once more and landed; a folder that never rests is said after three rounds', async () => {
  const { dir } = built(); const k = checker(dir)
  writeFileSync(join(k.fake, 'build'), `[ -f "$FAKE/once" ] || { touch "$FAKE/once"; cd ${dir}; echo c > late.ts; git add late.ts; git commit -qm late; }\n`)
  k.c.merge('el', 'k9build'); const a = await k.done(); assert.equal(a.ok, true, JSON.stringify(a)); assert.equal(k.calls().length, 4); assert.equal(get(dir, 'late.ts'), 'c\n'); assert.equal(get(dir, 'page.ts'), 'page\n')
  const b = built(); const q = checker(b.dir); writeFileSync(join(q.fake, 'build'), `cd ${b.dir}; date +%s%N >> late.ts; git add late.ts; git commit -qm late\n`)
  q.c.merge('el', 'k9build'); assert.equal((await q.done()).reason, 'main-keeps-moving'); assert.equal(existsSync(join(b.dir, 'page.ts')), false)
})

await t('a deploy in progress is waited for — before the check and before the landing; «stop» ends a check at once and leaves no process of it', async () => {
  const { dir } = built(); let who = 'a deploy of shop'; const k = checker(dir, { deploying: () => who })
  // ✗ 2026-12-28 (core step 1032): a second and a half was too little for git on a busy machine: the check went red, the deploy stayed «in progress»,
  // and the wait inside held the process, and with it the core's whole prebuild, for a quarter of an hour. The state is waited for, not the clock
  k.c.merge('el', 'k9build'); const waits = 'waiting: a deploy of shop'
  try {
    for (let i = 0; i < 400 && k.c.status('el').stage !== waits; i++) await new Promise((r) => setTimeout(r, 50))
    assert.equal(k.c.status('el').stage, waits); assert.deepEqual(k.calls(), [])
  } finally { who = null }
  assert.equal((await k.done()).ok, true)
  if (process.platform === 'win32') return
  const b = built(); const was = snapshot(b.dir); const q = checker(b.dir); writeFileSync(join(q.fake, 'prebuild'), 'sleep 61\n')
  q.c.merge('el', 'k9build'); for (let i = 0; i < 100 && !q.calls().length; i++) await new Promise((r) => setTimeout(r, 50))
  assert.equal(await q.c.stop('el'), true); assert.equal((await q.done()).reason, 'stopped'); assert.deepEqual(snapshot(b.dir), was)
  assert.equal(spawnSync('pgrep', ['-f', 'sleep 61'], { encoding: 'utf8' }).stdout.trim(), '', 'its processes are gone')
})

await t('the lines of a red check: the compiler\'s own lines first, a long line cut, at most forty', () => {
  const w = wordsOf(`${'x\n'.repeat(500)}\x1b[31m  ✗ one\x1b[0m\n${'=='.repeat(400)}\n===TYPES_FAIL=== 2\nend\n`)
  assert.equal(w[0], '  ✗ one'); assert.ok(w.includes('===TYPES_FAIL=== 2')); assert.ok(w.length <= 40 && w.every((l) => l.length <= 300))
})

console.log(`===BUILDER_MERGE_TEST=== ${passed} passed${process.exitCode ? ' — with failures' : ''}`)
process.exit(process.exitCode ?? 0) // a red case must not live on in a wait of its own
