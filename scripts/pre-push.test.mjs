// THE PRE-PUSH HOOK OF THE OWNER'S NODE (node steps 784 and 873-1): `.githooks/pre-push`. Run: `node scripts/pre-push.test.mjs`.
// Not in `prebuild`: the hook is on only where `core.hooksPath` says so (the owner's node), and it is bash.
// Nothing leaves this computer: GitHub's addresses are turned into two local bare repositories by git's `url.<base>.insteadOf`, and the
// hook is called exactly as git calls it — the remote's name and address as arguments, one line per ref on stdin.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

if (process.platform === 'win32') {
  console.log('===PRE_PUSH_TEST_SKIPPED=== the hook is bash and is on only on the owner\'s node')
  process.exit(0)
}

const HOOK = join(dirname(fileURLToPath(import.meta.url)), '..', '.githooks', 'pre-push')
const FRACTERA = 'https://github.com/Fractera/web4-node-starter-kit.git'
const FORK = 'https://github.com/aifa-agi/web4-node-starter-kit.git'
const ZERO = '0'.repeat(40)
const base = realpathSync(mkdtempSync(join(tmpdir(), 'pre-push-test-')))
const work = join(base, 'work')
const original = join(base, 'fractera.git')
const env = {}
for (const [k, v] of Object.entries(process.env)) if (!/^GIT_/.test(k)) env[k] = v
Object.assign(env, { GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: join(base, 'empty-config'), PROOFS_ZONES_RECORD: join(base, 'zones.json') })
writeFileSync(env.GIT_CONFIG_GLOBAL, '')

const git = (cwd, ...args) => {
  const r = spawnSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@test.invalid', ...args], { cwd, env, encoding: 'utf8' })
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`)
  return r.stdout.trim()
}
/** Commit a registry with these services; returns the commit. */
const commit = (services, message) => {
  writeFileSync(join(work, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services }))
  writeFileSync(join(work, 'note.txt'), message)
  git(work, 'add', '-A')
  git(work, 'commit', '-q', '-m', message)
  return git(work, 'rev-parse', 'HEAD')
}
/** Call the hook as git does. `lines`: [local sha, remote ref] pairs. */
const hook = (url, ...lines) => {
  const input = lines.map(([sha, ref]) => `refs/heads/main ${sha} ${ref} ${ZERO}\n`).join('')
  const r = spawnSync('bash', [HOOK, 'origin', url], { cwd: work, env, input, encoding: 'utf8' })
  return { code: r.status, said: r.stderr }
}
/** 1032: these commits had their tests run in other time zones. */
const provenIn = (...shas) => writeFileSync(env.PROOFS_ZONES_RECORD, JSON.stringify(Object.fromEntries(shas.map((s) => [s, { at: '2026-12-28', tests: 1, zones: ['Asia/Tokyo'] }]))))
/** Where the address of Fractera leads in this test. */
const fracteraIs = (where) => {
  spawnSync('git', ['config', '--remove-section', `url.${join(base, 'gone.git')}`], { cwd: work, env })
  spawnSync('git', ['config', '--remove-section', `url.${original}`], { cwd: work, env })
  git(work, 'config', `url.${where}.insteadOf`, FRACTERA)
}

let passed = 0
let failed = 0
const t = (name, fn) => {
  try { fn(); passed += 1; console.log(`  ✓ ${name}`) } catch (e) { failed += 1; console.log(`  ✗ ${name}\n    ${String(e.message).split('\n').slice(0, 6).join('\n    ')}`) }
}

try {
  mkdirSync(join(work, 'WEB4-ITEMS-REGISTRY'), { recursive: true })
  git(work, 'init', '-q', '-b', 'main')
  git(base, 'init', '-q', '--bare', '-b', 'main', original)
  const released = commit([], 'released')
  git(work, 'push', '-q', original, `${released}:refs/heads/main`)
  const unfinished = commit([], 'unfinished')
  const born = commit([{ id: 'zzzzz', kind: 'user', status: 'active', born: { from: 'fractera-custom-item-starter' } }], 'a born element')
  fracteraIs(original)

  t('873-1 negative: an unreleased commit never reaches main of the fork, and the message names the right command', () => {
    const r = hook(FORK, [unfinished, 'refs/heads/main'])
    assert.equal(r.code, 1)
    assert.match(r.said, /===FORK_MAIN_REFUSED===/)
    assert.match(r.said, new RegExp(`${unfinished.slice(0, 8)} is not in Fractera's main \\(${released.slice(0, 8)}\\)`))
    assert.match(r.said, /git push origin main:workbench/)
  })
  t('873-1: what Fractera released passes', () => assert.deepEqual(hook(FORK, [released, 'refs/heads/main']), { code: 0, said: '' }))
  t('873-1: the workbench, a check branch and a tag take unfinished work', () => {
    assert.deepEqual(hook(FORK, [unfinished, 'refs/heads/workbench'], [unfinished, 'refs/heads/new-step-873'], [unfinished, 'refs/tags/x']), { code: 0, said: '' })
  })
  t('873-1 negative: one bad line among good ones is enough (stdin is read to the end)', () => {
    assert.equal(hook(FORK, [released, 'refs/heads/main'], [unfinished, 'refs/heads/workbench'], [unfinished, 'refs/heads/main']).code, 1)
  })
  t('873-1 negative: main of the fork is never deleted', () => {
    const r = hook(FORK, [ZERO, 'refs/heads/main'])
    assert.equal(r.code, 1)
    assert.match(r.said, /never deleted/)
  })
  t('873-1 negative: Fractera does not answer — refused, even a commit known as released a moment ago', () => {
    fracteraIs(join(base, 'gone.git'))
    const r = hook(FORK, [released, 'refs/heads/main'])
    fracteraIs(original)
    assert.equal(r.code, 1)
    assert.match(r.said, /Fractera did not answer/)
  })
  t('873-1: an ssh address of the fork is the fork too', () => {
    assert.equal(hook('git@github.com:aifa-agi/web4-node-starter-kit.git', [unfinished, 'refs/heads/main']).code, 1)
  })
  t('873-1: the order of a release — Fractera first, then the same commit passes to the fork', () => {
    assert.equal(hook(FORK, [unfinished, 'refs/heads/main']).code, 1)
    provenIn(unfinished)
    assert.deepEqual(hook(FRACTERA, [unfinished, 'refs/heads/main']), { code: 0, said: '' })
    git(work, 'push', '-q', original, `${unfinished}:refs/heads/main`)
    assert.deepEqual(hook(FORK, [unfinished, 'refs/heads/main']), { code: 0, said: '' })
  })
  t('1032: main of Fractera takes only a commit whose tests ran in other time zones, or one that changed only words since', () => {
    provenIn(released)
    const code = commit([], 'code of its own') // note.txt is no word of the project: it stands for code
    const r = hook(FRACTERA, [code, 'refs/heads/main'])
    assert.equal(r.code, 1); assert.match(r.said, new RegExp(`===FRACTERA_PUSH_REFUSED===.*${code.slice(0, 8)}.*npm run proofs:zones`))
    assert.deepEqual(hook(FRACTERA, [code, 'refs/heads/new-step-1032'], [code, 'refs/tags/x']), { code: 0, said: '' }, 'a check branch and a tag are not asked')
    provenIn(code)
    assert.deepEqual(hook(FRACTERA, [code, 'refs/heads/main']), { code: 0, said: '' })
    writeFileSync(join(work, 'RELEASE.json'), '{"version":"9.9.9"}'); git(work, 'add', '-A'); git(work, 'commit', '-q', '-m', 'the mark of a release')
    assert.deepEqual(hook(FRACTERA, [git(work, 'rev-parse', 'HEAD'), 'refs/heads/main']), { code: 0, said: '' })
  })
  t('784 stays: a registry with a born element never goes to Fractera', () => {
    const r = hook(FRACTERA, [born, 'refs/heads/main'])
    assert.equal(r.code, 1)
    assert.match(r.said, /===FRACTERA_PUSH_REFUSED===.*zzzzz/)
  })
  t('1036-2: a clone of the workshop: no branch and no tag of an unproven commit reaches a repository of Fractera, by any address', () => {
    provenIn(released)
    const code = commit([], 'an element, today')
    for (const url of ['https://github.com/Fractera/fractera-mail-starter.git', 'https://x-access-token:key@github.com/Fractera/fractera-mail-starter.git', 'git@github.com:Fractera/fractera-mail-starter.git', 'https://github.com/fractera/fractera-mail-starter/', 'https://github.com/Fractera/web4-node-starter-kit-root.git']) for (const ref of ['refs/heads/main', 'refs/heads/try', 'refs/tags/v0.1.1']) {
      const r = hook(url, [code, ref])
      assert.equal(r.code, 1, `${url} ${ref}`); assert.match(r.said, new RegExp(`===WORKSHOP_PUSH_REFUSED===.*${code.slice(0, 8)}.*npm run proofs:zones`)); assert.ok(!r.said.includes('key@'))
    }
    assert.equal(hook('https://github.com/Fractera/fractera-mail-starter.git', [released, 'refs/heads/main'], [code, 'refs/tags/v0.1.1']).code, 1, 'one unproven among good ones is enough')
    provenIn(code)
    assert.deepEqual(hook('https://github.com/Fractera/fractera-mail-starter.git', [code, 'refs/heads/main'], [code, 'refs/tags/v0.1.1'], [ZERO, 'refs/heads/old']), { code: 0, said: '' })
    assert.deepEqual(hook('https://github.com/somebody/their-element.git', [born, 'refs/heads/main']), { code: 0, said: '' }, 'somebody else\'s repository is theirs')
  })
  t('1036-2: the lock is set in every clone whose home is Fractera\'s, and one made by hand is named', () => {
    const node = join(base, 'node'), shop = join(node, 'data', 'workshop'), lock = (...a) => { const r = spawnSync(process.execPath, [join(dirname(HOOK), '..', 'scripts', 'workshop-lock.mjs'), ...a], { env: { ...env, WORKSHOP_LOCK_ROOT: node }, encoding: 'utf8' }); return { code: r.status, said: r.stdout.trim() } }
    mkdirSync(join(node, '.githooks'), { recursive: true }); git(node, 'init', '-q'); mkdirSync(shop, { recursive: true })
    const clone = (name, url) => { git(shop, 'init', '-q', name); git(join(shop, name), 'remote', 'add', 'origin', url) }
    clone('fractera-mail-starter', 'https://github.com/Fractera/fractera-mail-starter.git'); clone('theirs', 'https://github.com/somebody/theirs.git')
    assert.match(lock('--check').said, /nothing is released from this node/)
    git(node, 'config', 'core.hooksPath', '.githooks')
    assert.deepEqual([lock('--check').code, /===WORKSHOP_LOCK_OPEN=== fractera-mail-starter:/.test(lock('--check').said)], [1, true])
    assert.match(lock().said, /1 clones/); assert.equal(lock('--check').code, 0)
    assert.equal(git(join(shop, 'fractera-mail-starter'), 'config', 'core.hooksPath'), join(node, '.githooks'))
    assert.equal(spawnSync('git', ['config', 'core.hooksPath'], { cwd: join(shop, 'theirs'), env, encoding: 'utf8' }).stdout, '', 'somebody else\'s is not touched')
  })
} finally {
  rmSync(base, { recursive: true, force: true })
}
console.log(failed ? `===PRE_PUSH_TEST_FAILED=== ${failed}` : `===PRE_PUSH_TEST_OK=== ${passed} checks`)
process.exit(failed ? 1 : 0)
