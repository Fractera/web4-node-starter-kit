// 915-5: root is born from the standard custom template (Roma 3849). A scratch world of local repositories — no network, no node:
//   1. a fresh node: no folder → born from the pin (one commit «born from …», passport id root, `born` from the pin);
//   2. the same folder at the next install → it stays born from the same pin (read from its first commit), nothing cloned again;
//   3. a live root of the retired template with its own commits → born from the retired template at its tag; HEAD and files untouched;
//   4. a folder without git → refused, never written over;
//   5. an update: the fork's `birth` meets a node's root with and without `born` (lib/deploy/update-registry.cjs) — born survives;
//   6. negative control: the registry before 915 (repo fractera-root-starter, no `birth`) never bears — the installer cloned that tag.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { bearOrMigrate, bornFromFirstCommit, repoName } from '../lib/web4-items/birth-clone.mjs'

const require = createRequire(import.meta.url)
const { mergeRegistry } = require('../lib/deploy/update-registry.cjs')
const ROOT = resolve(import.meta.dirname, '..')
const W = mkdtempSync(join(tmpdir(), 'root-birth-'))
const ID = ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid']
const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
let bad = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` — ${JSON.stringify(got).slice(0, 300)}`}`); if (!ok) bad++ }

function repo(name, tag, files) {
  const d = join(W, name)
  mkdirSync(d, { recursive: true })
  git(d, 'init', '-q', '-b', 'main')
  for (const [f, c] of Object.entries(files)) { mkdirSync(join(d, f, '..'), { recursive: true }); writeFileSync(join(d, f), c) }
  git(d, 'add', '-A')
  git(d, ...ID, 'commit', '-q', '-m', `${name} ${tag}`)
  git(d, 'tag', tag)
  return d
}
const passport = (id) => JSON.stringify({ id, name: id, shortDescription: 'template', power: { default: 'on' } }, null, 2)

try {
  const custom = repo('fractera-custom-item-starter', 'v9.9.9', { 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json': passport('item'), 'app/home.txt': 'hello, agentic world' })
  const retired = repo('fractera-root-starter', 'v3.0.1', { 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json': passport('root'), 'app/home.txt': 'first task prompt' })
  const pinFile = join(W, 'item-template.json')
  writeFileSync(pinFile, JSON.stringify({ from: 'fractera-custom-item-starter', repo: custom, version: 'v9.9.9' }))
  const entry = { id: 'root', repo: custom, version: 'v9.9.9', birth: 'item-template', kind: 'user' }

  // 1. a fresh node
  const fresh = join(W, 'node-a', 'WEB4-ITEMS', 'user', 'root')
  const read = (dir) => (args) => { try { return git(dir, ...args) } catch { return '' } }
  const a = bearOrMigrate({ entry, dir: fresh, cwd: W, templateFile: pinFile, readGit: read(fresh) })
  check('1 fresh node: born', a.ok && a.action === 'born' && a.born.from === 'fractera-custom-item-starter' && a.born.version === 'v9.9.9', a)
  check('1 fresh node: one commit «born from fractera-custom-item-starter v9.9.9»', git(fresh, 'log', '--format=%s') === 'born from fractera-custom-item-starter v9.9.9', git(fresh, 'log', '--format=%s'))
  const p = JSON.parse(readFileSync(join(fresh, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), 'utf8'))
  check('1 fresh node: the passport says root', p.id === 'root' && p.name === 'root' && /born from fractera-custom-item-starter v9\.9\.9/.test(p.shortDescription), p)
  check('1 fresh node: the custom home, no template history', readFileSync(join(fresh, 'app', 'home.txt'), 'utf8') === 'hello, agentic world' && git(fresh, 'remote').length === 0)

  // 2. the next install of the same node
  const headA = git(fresh, 'rev-parse', 'HEAD')
  const a2 = bearOrMigrate({ entry, dir: fresh, cwd: W, templateFile: pinFile, readGit: read(fresh) })
  check('2 next install: still born from the pin, no flag of a migration', a2.ok && a2.action === 'migrated' && a2.born.from === 'fractera-custom-item-starter' && a2.born.version === 'v9.9.9' && !a2.born.migrated, a2)
  check('2 next install: nothing cloned again', git(fresh, 'rev-parse', 'HEAD') === headA)

  // 3. a live root of the retired template with its agent's work
  const live = join(W, 'node-b', 'WEB4-ITEMS', 'user', 'root')
  mkdirSync(join(live, '..'), { recursive: true })
  git(W, 'clone', '-q', '--branch', 'v3.0.1', retired, live)
  writeFileSync(join(live, 'app', 'mine.txt'), 'the agent\'s own page')
  git(live, 'add', '-A')
  git(live, ...ID, 'commit', '-q', '-m', 'own work')
  const headB = git(live, 'rev-parse', 'HEAD')
  const b = bearOrMigrate({ entry, dir: live, cwd: W, templateFile: pinFile, readGit: read(live) })
  check('3 live root: born from the retired template at its tag, marked migrated', b.ok && b.action === 'migrated' && b.born.from === 'fractera-root-starter' && b.born.version === 'v3.0.1' && b.born.migrated === '915', b)
  check('3 live root: its HEAD and its own page untouched', git(live, 'rev-parse', 'HEAD') === headB && existsSync(join(live, 'app', 'mine.txt')))

  // 4. a folder without git
  const stray = join(W, 'node-c', 'WEB4-ITEMS', 'user', 'root')
  mkdirSync(stray, { recursive: true })
  writeFileSync(join(stray, 'note.txt'), 'someone\'s file')
  const c = bearOrMigrate({ entry, dir: stray, cwd: W, templateFile: pinFile, readGit: read(stray) })
  check('4 a folder without git: refused, the file stays', !c.ok && existsSync(join(stray, 'note.txt')), c)

  // 5. an update meets the fork's birth
  const fork = { services: [{ ...entry, note: 'fork', provides: ['site'], required: false }] }
  const bornNode = mergeRegistry(fork, { services: [{ id: 'root', repo: 'x.git', version: 'v1.0.0', born: a.born, port: 24683 }] }).services[0]
  check('5 update: a born root keeps born, takes the pin', bornNode.born?.version === 'v9.9.9' && bornNode.birth === 'item-template' && bornNode.version === 'v9.9.9' && bornNode.port === 24683, bornNode)
  const oldNode = mergeRegistry(fork, { services: [{ id: 'root', repo: 'https://github.com/Fractera/fractera-root-starter.git', version: 'v3.0.74', port: 24683 }] }).services[0]
  check('5 update: a live root of before gets birth and no born — the installer migrates it', oldNode.birth === 'item-template' && !oldNode.born, oldNode)

  // 6. negative control: the registry before 915
  let before = null
  try { before = JSON.parse(git(ROOT, 'show', '55ef6f00:WEB4-ITEMS-REGISTRY/web4-items.json')).services.find((s) => s.id === 'root') } catch { /* history not here */ }
  if (before) check('6 negative control: before 915 root was a clone of fractera-root-starter, never born', /fractera-root-starter\.git$/.test(before.repo) && !('birth' in before), before)
  else console.log('skip 6 negative control: commit 55ef6f00 is not in this history')
  check('6 today: the registry bears root from the custom pin', (() => {
    const now = JSON.parse(readFileSync(join(ROOT, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')).services.find((s) => s.id === 'root')
    const pin = JSON.parse(readFileSync(join(ROOT, 'WEB4-ITEMS-REGISTRY', 'item-template.json'), 'utf8'))
    return now?.birth === 'item-template' && now.repo === pin.repo && now.version === pin.version
  })())
  check('3 the name from an origin on every system', repoName('C:\\a\\fractera-root-starter') === 'fractera-root-starter' && repoName('/tmp/w/fractera-root-starter') === 'fractera-root-starter' && repoName('https://github.com/Fractera/fractera-root-starter.git') === 'fractera-root-starter' && repoName('git@github.com:Fractera/fractera-root-starter.git') === 'fractera-root-starter' && repoName('') === 'template')
  check('parse: a first commit that is not a birth gives null', bornFromFirstCommit('own work\nborn from x v1.0.0') === null)
} finally {
  rmSync(W, { recursive: true, force: true })
}
console.log(bad ? `===ROOT_BIRTH_FAILED=== ${bad}` : '===ROOT_BIRTH_OK===')
process.exit(bad ? 1 : 0)
