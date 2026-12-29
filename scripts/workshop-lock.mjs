// THE LOCK ON THE WAY OUT OF THE WORKSHOP (core step 1036-2): `npm run workshop:lock`. Every clone in `data/workshop` whose home is a repository of
// Fractera gets the core's own hook (`.githooks/pre-push`) as its `core.hooksPath`: a push of a commit that was not proven in other places of the
// planet is refused by git itself, whoever presses. `npm run template -- clone` sets it at once; a clone made by hand gets it here.
//   --check   says which clones have no lock, RC 1. In the core's prebuild: a clone made by hand an hour ago stops the next build by name.
// Only on the node that releases Fractera (its core has the hook on): anywhere else there is nothing to lock.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = process.env.WORKSHOP_LOCK_ROOT || join(dirname(fileURLToPath(import.meta.url)), '..') // set only by the test
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/.test(k) || k.startsWith('GIT_CONFIG')))
const git = (dir, ...a) => { const r = spawnSync('git', ['-C', dir, ...a], { env, encoding: 'utf8', windowsHide: true }); return r.status === 0 ? r.stdout.trim() : null }
const shop = join(ROOT, 'data', 'workshop'), hooks = join(ROOT, '.githooks'), check = process.argv.includes('--check')
if (git(ROOT, 'config', 'core.hooksPath') !== '.githooks' || !existsSync(shop)) { console.log('===WORKSHOP_LOCK_OK=== nothing is released from this node'); process.exit(0) }

const open = [], done = []
for (const name of readdirSync(shop)) {
  const dir = join(shop, name)
  if (!existsSync(join(dir, '.git')) || !/github\.com[/:]Fractera\//i.test(git(dir, 'remote', 'get-url', 'origin') ?? '')) continue
  const had = git(dir, 'config', 'core.hooksPath')
  if (had && resolve(dir, had) === resolve(hooks)) { done.push(name); continue }
  if (check) { open.push(name); continue }
  if (git(dir, 'config', 'core.hooksPath', hooks) === null) open.push(name); else done.push(name)
}
if (open.length) { console.log(`===WORKSHOP_LOCK_OPEN=== ${open.join(', ')}: a push from there asks nobody whether it was proven — npm run workshop:lock`); process.exit(1) }
console.log(`===WORKSHOP_LOCK_OK=== ${done.length} clones of the workshop let out only what is proven`)
