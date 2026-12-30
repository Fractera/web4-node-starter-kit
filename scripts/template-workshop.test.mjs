// THE ROLLOUT IN THE WORKSHOP (core step 1036-10) on a toy node: a template, seven elements and their GitHub are repositories on the disk; the lock on
// the way out (.githooks/pre-push), the proofs by zone and the workshop's lock are the real ones. Run: node scripts/template-workshop.test.mjs
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

if (process.platform === 'win32') { console.log('===TEMPLATE_WORKSHOP_TEST_SKIPPED=== the lock is bash and Windows takes no time zone from TZ: nothing is released from there'); process.exit(0) }

const CORE = join(dirname(fileURLToPath(import.meta.url)), '..')
const base = realpathSync(mkdtempSync(join(tmpdir(), 'template-workshop-')))
const root = join(base, 'node'), github = join(base, 'github.com', 'Fractera'), shops = join(root, 'data', 'workshop'), seen = join(base, 'seen')
for (const k of Object.keys(process.env)) if (/^(GIT_|PROOFS_)/.test(k)) delete process.env[k]
Object.assign(process.env, { GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: join(base, 'gitconfig'), PROOFS_ZONES: 'Europe/Madrid,Asia/Vladivostok', PROOFS_ZONES_RECORD: join(base, 'zones.json'), WORKSHOP_LOCK_ROOT: root, TOY_SEEN: seen })
writeFileSync(process.env.GIT_CONFIG_GLOBAL, '[user]\n\tname = t\n\temail = t@t.invalid\n[init]\n\tdefaultBranch = main\n[core]\n\tautocrlf = false\n')

const git = (dir, ...a) => { const r = spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr}`); return r.stdout.trim() }
const put = (dir, files) => { for (const [p, text] of Object.entries(files)) { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), text) } }
const commit = (dir, what, files = {}) => { put(dir, files); git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', what); return git(dir, 'rev-parse', 'HEAD') }
const read = (dir, p) => readFileSync(join(dir, p), 'utf8')
const lines = (n, more = {}) => Array.from({ length: n }, (_, i) => more[i + 1] ?? `line ${i + 1}`).join('\n') + '\n'
const pack = (...steps) => JSON.stringify({ name: 'toy', scripts: { prebuild: steps.map((s) => `node scripts/${s}`).join(' && ') } }, null, 2) + '\n'
const fine = "import { existsSync } from 'node:fs'\nif (!existsSync('package.json')) process.exit(1)\n"
const repo = (name) => join(github, `${name}.git`), shop = (name) => join(shops, name)
const onGithub = (name) => git(repo(name), 'for-each-ref', '--format=%(refname:short) %(objectname:short)')

/** A repository on the toy GitHub and the folder its author works in. */
const home = (name, files, tag) => {
  const dir = join(base, 'made', name)
  mkdirSync(dir, { recursive: true }); git(dir, 'init', '-q'); commit(dir, 'first', files); git(dir, 'tag', '-a', tag, '-m', tag)
  mkdirSync(github, { recursive: true }); git(base, 'init', '-q', '--bare', repo(name)); git(dir, 'remote', 'add', 'origin', repo(name)); git(dir, 'push', '-q', 'origin', 'main', tag)
  return dir
}
const cloned = (name) => { git(shops, 'clone', '-q', repo(name), shop(name)); return shop(name) }

let n = 0
const t = async (name, fn) => { await fn(); n += 1; console.log(`  ✓ ${name}`) }

try {
  // the toy core: its generator of the instruction writes one common line; its lock is the real one
  mkdirSync(shops, { recursive: true }); git(root, 'init', '-q'); git(root, 'config', 'core.hooksPath', '.githooks')
  put(root, {
    '.githooks/pre-push': `#!/usr/bin/env bash\nexec bash '${join(CORE, '.githooks', 'pre-push')}' "$@"\n`,
    'lib/instructions/element/build.mjs': "import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'\nimport { basename, join } from 'node:path'\nconst f = join(process.argv[3], 'CLAUDE.md'), text = readFileSync(f, 'utf8')\nif (text.includes('BROKEN')) { console.log('its section 1 is not found'); process.exit(1) }\nif (!text.includes('the common part')) appendFileSync(f, 'the common part\\n')\nwriteFileSync(join(process.argv[3], 'scripts/instruction.seal'), 'sealed for ' + basename(process.argv[3]) + '\\n')\n",
  })
  spawnSync('chmod', ['+x', join(root, '.githooks', 'pre-push')])

  // the template: v0.0.9 → v0.1.0 (the elements were made of it) → v0.1.1
  const TREE = '.claude/skills/build-skills/skills/use-element-tree/tree-manifest.json'
  const snapshot = `import { execSync } from 'node:child_process'\nimport { writeFileSync } from 'node:fs'\nwriteFileSync('${TREE}', execSync('git ls-files lib', { encoding: 'utf8' }))\n`
  const old = { 'scripts/instruction.seal': 'the seal of the template\n', 'scripts/tree-manifest.mjs': snapshot, [TREE]: 'the tree of the template\n', 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json': '{ "elementType": "native" }\n', '.gitignore': 'node_modules\n', 'CLAUDE.md': '# an element\n', 'README.md': 'the template\n', 'app/[lang]/(publicLayer)/_data/face.ts': 'its words\n',
    'lib/taken.mjs': 'one\n', 'lib/older.mjs': 'the first\n', 'lib/both.mjs': lines(9), 'lib/clash.mjs': lines(3), 'lib/gone.mjs': 'x\n', 'lib/helper.mjs': 'export const h = 1\n', 'scripts/lonely.mjs': '', 'scripts/a.mjs': fine, 'scripts/long-ago.mjs': fine, 'scripts/z.mjs': fine, 'package.json': pack('a.mjs', 'long-ago.mjs', 'z.mjs') }
  const template = home('toy-template', old, 'v0.0.9')
  commit(template, 'second', { 'lib/older.mjs': 'the second\n' }); git(template, 'tag', '-a', 'v0.1.0', '-m', 'v0.1.0')
  rmSync(join(template, 'lib/gone.mjs'))
  commit(template, 'third', { 'README.md': 'the template, new\n', 'app/[lang]/(publicLayer)/_data/face.ts': 'its new words\n', 'lib/taken.mjs': 'two\n', 'lib/older.mjs': 'the third\n', 'lib/both.mjs': lines(9, { 8: 'of the template' }), 'lib/clash.mjs': lines(3, { 2: 'of the template' }),
    'scripts/instruction.seal': 'the new seal of the template\n', [TREE]: 'the new tree of the template\n', 'scripts/long-ago.mjs': `${fine}// changed\n`,
    'lib/fresh/new.mjs': "import { h } from '../helper.mjs'\nexport default h\n", 'scripts/lonely.test.mjs': "import './lonely.mjs'\n", 'lib/a-helper.test.mjs': "import './helper.mjs'\n", 'scripts/new.test.mjs': `import { appendFileSync } from 'node:fs'\nappendFileSync(process.env.TOY_SEEN, process.cwd() + '\\n')\n`,
    'scripts/check-two-places.mjs': "import { existsSync, writeFileSync } from 'node:fs'\nif (process.argv.includes('--adopt')) writeFileSync('scripts/two-places.debt', 'taken in\\n')\nif (!existsSync('scripts/two-places.debt')) { console.error('old lines without a debt'); process.exit(1) }\n",
    'package.json': pack('a.mjs', 'long-ago.mjs', 'new.test.mjs', 'lonely.test.mjs', 'z.mjs', 'check-two-places.mjs') })
  git(template, 'tag', '-a', 'v0.1.1', '-m', 'v0.1.1'); git(template, 'push', '-q', 'origin', 'main', 'v0.1.0', 'v0.1.1')
  cloned('toy-template')

  const without = Object.fromEntries(Object.entries(old).filter(([p]) => !['scripts/long-ago.mjs', 'scripts/lonely.mjs', 'lib/helper.mjs'].includes(p)))
  const element = { ...without, 'README.md': 'my own face\n', 'scripts/instruction.seal': 'my own seal\n', [TREE]: 'my own tree\n', 'package.json': pack('a.mjs', 'my.mjs', 'z.mjs'), 'scripts/my.mjs': fine }
  const lock = JSON.stringify({ name: 'toy', lockfileVersion: 3, requires: true, packages: { '': { name: 'toy' } } }, null, 2) + '\n'
  const made = {
    alpha: home('alpha', { ...element, 'package-lock.json': lock }, 'v1.0.0'), beta: home('beta', element, 'v1.0.0'), gamma: home('gamma', { ...element, 'lib/clash.mjs': lines(3, { 2: 'my own' }) }, 'v1.0.0'),
    delta: home('delta', { ...element, 'scripts/my.mjs': "console.error('my first red')\nprocess.exit(1)\n", 'scripts/z.mjs': "console.error('my second red')\nprocess.exit(1)\n" }, 'v1.0.0'),
    epsilon: home('epsilon', element, 'v1.0.0'), zeta: home('zeta', { ...element, 'CLAUDE.md': 'BROKEN\n' }, 'v1.0.0'), custom: home('custom', { ...element, 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json': '{ "elementType": "custom" }\n' }, 'v1.0.0'),
  }
  for (const name of ['alpha', 'beta', 'gamma', 'delta', 'zeta']) cloned(name)
  for (const name of ['alpha', 'beta']) { commit(made[name], 'the guide of its README', { 'README.md': 'my own face, with a guide\n' }); git(made[name], 'push', '-q', 'origin', 'main') } // GitHub went on, the clone did not
  commit(shop('beta'), 'my own work', { 'lib/both.mjs': lines(9, { 1: 'my own' }) }); git(shop('beta'), 'checkout', '-q', '--detach')

  const services = [...Object.keys(made).map((id) => ({ id, repo: repo(id), version: 'v1.0.0' })), { id: 'born', repo: repo('nowhere'), version: 'v1.0.0', born: { at: '2026-12-29' } }, { id: 'its-template', repo: repo('toy-template'), version: 'v0.1.0' }]
  const { rolloutInWorkshop } = await import('./template-workshop.mjs')
  const pins = []
  const run = async (args, more = {}) => {
    const say = console.log, out = []
    console.log = (x) => out.push(String(x))
    try {
      const rc = await rolloutInWorkshop({
        root, kind: 'native', version: 'v0.1.1', shop: shop('toy-template'), templates: [repo('toy-template')], services, paths: [], dry: args.includes('--dry'), flag: (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null), has: (k) => args.includes(k),
        nextPatch: (v) => v.replace(/\d+$/, (x) => Number(x) + 1), push: (dir, to, tag) => git(dir, 'push', '-q', to, 'HEAD:refs/heads/main', `refs/tags/${tag}`),
        pin: (rows) => { pins.push(...rows); for (const [id, , tag] of rows) services.find((s) => s.id === id).version = tag; return '0123456789' }, zones: join(CORE, 'scripts', 'proofs-by-zone.mjs'), ...more,
      })
      return { rc, out: out.join('\n') }
    } finally { console.log = say }
  }
  const proofs = (id) => (existsSync(seen) ? readFileSync(seen, 'utf8').split('\n').filter((l) => l === shop(id)).length : 0)
  const before = Object.fromEntries(Object.keys(made).map((id) => [id, onGithub(id)]))
  const stood = Object.fromEntries(['gamma', 'zeta'].map((id) => [id, git(shop(id), 'rev-parse', 'HEAD')]))
  const dry = await run(['--dry', '--since', 'v0.1.0'])

  await t('a dry run proves what it can and leaves GitHub, the tags and the pins as they were', () => {
    assert.equal(dry.rc, 1, dry.out)
    assert.match(dry.out, /===TEMPLATE_DRY_RED=== rollout native v0\.1\.1: 2 proven and waiting in the workshop, 4 red; nothing tagged, pushed or pinned$/)
    for (const id of Object.keys(made)) assert.equal(onGithub(id), before[id], id)
    assert.deepEqual(pins, []); assert.equal(git(shop('alpha'), 'tag', '--points-at', 'HEAD'), '')
    assert.deepEqual([proofs('alpha'), proofs('epsilon'), proofs('delta')], [3, 3, 1]) // once in the prebuild, once in each zone; a red prebuild goes no further
  })
  await t('files: only behind → whole; its own edit → merged; the face of the template stays at home; what it dropped goes away', () => {
    const d = shop('alpha')
    assert.deepEqual(['lib/taken.mjs', 'lib/older.mjs', 'README.md', 'app/[lang]/(publicLayer)/_data/face.ts'].map((p) => read(d, p).trim()), ['two', 'the third', 'my own face, with a guide', 'its words'])
    assert.equal(existsSync(join(d, 'lib/gone.mjs')), false); assert.match(read(d, 'CLAUDE.md'), /the common part/)
    assert.equal(git(d, 'status', '--porcelain'), ''); assert.equal(git(d, 'log', '-1', '--format=%s'), 'files of the native template v0.1.1 (template native v0.1.1)')
  })
  await t('what generators write is made by them, never merged: the instruction, its seal, the snapshot of its own tree', () => {
    const d = shop('alpha')
    assert.equal(read(d, 'scripts/instruction.seal'), 'sealed for alpha\n')
    assert.equal(read(d, TREE), 'lib/a-helper.test.mjs\nlib/both.mjs\nlib/clash.mjs\nlib/fresh/new.mjs\nlib/helper.mjs\nlib/older.mjs\nlib/taken.mjs\n')
  })
  await t('prebuild: a new step stands after the one it follows there, one it always lacked does not come, its own stays', () => {
    assert.equal(JSON.parse(read(shop('alpha'), 'package.json')).scripts.prebuild, ['a.mjs', 'new.test.mjs', 'my.mjs', 'z.mjs', 'check-two-places.mjs'].map((s) => `node scripts/${s}`).join(' && '))
    assert.equal(read(shop('alpha'), 'scripts/two-places.debt'), 'taken in\n')
    assert.match(dry.out, /· alpha v1\.0\.0: \d+ new file\(s\), 1 were only behind, lives without scripts\/long-ago\.mjs, scripts\/lonely\.test\.mjs, prebuild \+ scripts\/new\.test\.mjs, scripts\/check-two-places\.mjs/)
  })
  await t('what it lived without stays away, a new test of it too; code that came brings what it stands on', () => {
    assert.deepEqual(['scripts/long-ago.mjs', 'scripts/lonely.mjs', 'scripts/lonely.test.mjs', 'lib/fresh/new.mjs', 'lib/helper.mjs', 'lib/a-helper.test.mjs'].map((p) => existsSync(join(shop('alpha'), p))), [false, false, false, true, true, true])
  })
  await t('a clone comes to what GitHub has, a missing one comes by itself, and every one of them is behind the lock', () => {
    assert.equal(git(shop('alpha'), 'rev-parse', 'HEAD~1'), git(repo('alpha'), 'rev-parse', 'main'))
    for (const id of ['alpha', 'epsilon']) assert.equal(git(shop(id), 'config', 'core.hooksPath'), join(root, '.githooks'), id)
    for (const id of ['nowhere', 'its-template']) assert.equal(existsSync(shop(id)), false, id)
    assert.equal(git(shop('toy-template'), 'rev-parse', 'HEAD'), git(repo('toy-template'), 'rev-parse', 'main'))
    assert.doesNotMatch(dry.out, /custom:|its-template|born/)
  })
  await t('commits of its own are named and wait for their name; they stand on what GitHub has', () => {
    const own = git(shop('beta'), 'rev-parse', '--short', 'HEAD')
    assert.match(dry.out, new RegExp(`✗ beta: commits of its own after v1\\.0\\.0: ${own} — .*--with-own-commits beta`))
    assert.equal(git(shop('beta'), 'symbolic-ref', '--short', 'HEAD'), 'main'); assert.equal(git(shop('beta'), 'rev-parse', 'HEAD~1'), git(repo('beta'), 'rev-parse', 'main'))
  })
  await t('a conflict is named and the rest is committed, nothing of it goes to be proven; a broken instruction leaves the folder as it was', () => {
    assert.match(dry.out, /✗ gamma: lib\/clash\.mjs: the element changed it and the merge with v0\.1\.1 conflicts\. The rest is committed; .* diff v0\.1\.0 v0\.1\.1 -- <file>/)
    assert.equal(read(shop('gamma'), 'lib/clash.mjs'), lines(3, { 2: 'my own' })); assert.equal(git(shop('gamma'), 'rev-parse', 'HEAD~1'), stood.gamma); assert.equal(proofs('gamma'), 0)
    assert.match(dry.out, /✗ zeta: the instruction: its section 1 is not found/); assert.equal(git(shop('zeta'), 'rev-parse', 'HEAD'), stood.zeta)
    assert.deepEqual(['lib/fresh', 'lib/gone.mjs'].map((p) => existsSync(join(shop('zeta'), p))), [false, true])
    for (const id of ['gamma', 'zeta']) assert.equal(git(shop(id), 'status', '--porcelain'), '', id)
  })
  await t('a red prebuild names every red step at once', () => assert.match(dry.out, /✗ delta: 2 of 5 steps of its prebuild are red:\n {4}scripts\/my\.mjs: my first red\n {4}scripts\/z\.mjs: my second red/))

  await t('the real run lets the proven ones out without proving them again: the next patch, main and the tag on one commit, the pin at once', async () => {
    const r = await run(['--since', 'v0.1.0', '--elements', 'alpha,epsilon'])
    assert.equal(r.rc, 0, r.out); assert.match(r.out, /✓ alpha: proven already/); assert.deepEqual([proofs('alpha'), proofs('epsilon')], [3, 3])
    assert.deepEqual(pins.sort(), [['alpha', 'v1.0.0', 'v1.0.1'], ['epsilon', 'v1.0.0', 'v1.0.1']])
    for (const id of ['alpha', 'epsilon']) assert.deepEqual([git(repo(id), 'rev-parse', 'v1.0.1^{commit}'), git(repo(id), 'rev-parse', 'main')], Array(2).fill(git(shop(id), 'rev-parse', 'HEAD')), id)
    const again = await run(['--since', 'v0.1.0', '--elements', 'alpha,epsilon'])
    assert.equal(again.rc, 0, again.out); assert.match(again.out, /· alpha v1\.0\.1: already current/); assert.match(again.out, /ROLLOUT_OK=== 0 released/); assert.equal(pins.length, 2)
  })
  await t('a new text of the instruction goes out alone: from a tag to the same tag no file differs', async () => {
    put(root, { 'lib/instructions/element/build.mjs': read(root, 'lib/instructions/element/build.mjs').replaceAll('the common part', 'the new common part') })
    const r = await run(['--since', 'v0.1.1', '--elements', 'epsilon', '--message', 'the instruction'])
    assert.equal(r.rc, 0, r.out); assert.deepEqual(pins.pop(), ['epsilon', 'v1.0.1', 'v1.0.2'])
    assert.equal(git(repo('epsilon'), 'diff', '--name-only', 'v1.0.1', 'v1.0.2'), 'CLAUDE.md'); assert.match(git(repo('epsilon'), 'show', 'v1.0.2:CLAUDE.md'), /the new common part$/)
  })
  await t('its own work goes out by name, merged with the template’s', async () => {
    const r = await run(['--since', 'v0.1.0', '--elements', 'beta', '--with-own-commits', 'beta'])
    assert.equal(r.rc, 0, r.out); assert.equal(read(shop('beta'), 'lib/both.mjs'), lines(9, { 1: 'my own', 8: 'of the template' }))
    assert.match(git(repo('beta'), 'tag', '-l', '--format=%(contents:subject)', 'v1.0.1'), /with its own commit\(s\) [0-9a-f]{7}/)
  })
  await t('mended in the clone and committed there, it goes on; what its prebuild writes past the commit is red too', async () => {
    const d = shop('delta')
    commit(d, 'mended', { 'scripts/my.mjs': "import { writeFileSync } from 'node:fs'\nwriteFileSync('lib/written.mjs', '1')\n", 'scripts/z.mjs': fine })
    const args = ['--since', 'v0.1.0', '--elements', 'delta', '--with-own-commits', 'delta'], r = await run(args)
    assert.equal(r.rc, 1, r.out); assert.match(r.out, /its prebuild writes files the commit does not hold: \?\? lib\/written\.mjs/)
    const loose = await run(args)
    assert.equal(loose.rc, 1); assert.match(loose.out, /✗ delta: its clone holds something not committed: \?\? lib\/written\.mjs/)
    commit(d, 'its written file'); const ok = await run(args)
    assert.equal(ok.rc, 0, ok.out); assert.equal(git(repo('delta'), 'rev-parse', 'v1.0.1^{commit}'), git(d, 'rev-parse', 'HEAD'))
    assert.equal(git(d, 'log', '--format=%s').split('\n').filter((l) => l.endsWith('(template native v0.1.1)')).length, 1) // the files are laid once
  })
  await t('a rollout that lies about the hours is stopped by the lock: nothing on GitHub, no pin', async () => {
    commit(shop('gamma'), 'mended', { 'lib/clash.mjs': lines(3, { 2: 'of the template' }) })
    const liar = join(base, 'liar.mjs'), had = onGithub('gamma'), pinned = pins.length
    writeFileSync(liar, "console.log('===PROOFS_BY_ZONE_OK=== all is well')\n")
    await assert.rejects(run(['--since', 'v0.1.0', '--elements', 'gamma', '--with-own-commits', 'gamma'], { zones: liar }), /===WORKSHOP_PUSH_REFUSED===.*its tests never ran in other time zones/)
    assert.equal(onGithub('gamma'), had); assert.equal(pins.length, pinned)
  })
  await t('a name that is not here and a tag that is not there are said', async () => {
    const r = await run(['--since', 'v0.1.0', '--elements', 'nobody', '--dry'])
    assert.equal(r.rc, 1); assert.match(r.out, /✗ nobody: no such element with a repository of its own here/)
    assert.match((await run(['--since', 'v9.9.9'])).out, /===TEMPLATE_FAIL=== the workshop has no tag v9\.9\.9/); assert.match((await run([])).out, /===TEMPLATE_USAGE===/)
  })
  await t('1038-10: a version of the new tree is never laid over an element of the old one: named, it is red; unnamed, it stays as it is', async () => {
    const stands = git(shop('beta'), 'rev-parse', 'HEAD'), had = pins.length
    const r = await run(['--since', 'v0.1.0', '--elements', 'beta', '--with-own-commits', 'beta', '--dry'], { own: true })
    assert.equal(r.rc, 1); assert.match(r.out, /✗ beta: it stands on the old tree and v0\.1\.1 on the new one: no update leads there/)
    const all = await run(['--since', 'v0.1.0', '--skip', 'gamma,delta,epsilon,zeta', '--dry'], { own: true })
    assert.match(all.out, /· beta v[\d.]+: another tree, left as it is/)
    assert.equal(git(shop('beta'), 'rev-parse', 'HEAD'), stands); assert.equal(pins.length, had)
  })
  console.log(`===TEMPLATE_WORKSHOP_TEST_OK=== ${n} checks`)
} finally {
  rmSync(base, { recursive: true, force: true })
}
