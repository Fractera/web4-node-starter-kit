// Node step 951-4: «Домен» of an element's Mini App — the pure rules run for real; the door is a contract check of its source (its live
// proof comes after the core build). Every group has its negative control. Run: node scripts/my-domain.test.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { domainRows, renameRefusal } from '../lib/web4-items/my-domain-rules.mjs'
import { isElementDoor } from '../lib/node/element-doors.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
let n = 0
const ok = (c, what) => { assert.ok(c, what); n++; console.log(`  ✓ ${what}`) }

const free = { id: 'dqtfc', zone: 'x.test', agentOn: false, deploying: false, preview: false, moving: false }
ok(renameRefusal(free) === null, 'a quiet element with the node\'s domain may be renamed')
for (const [over, why] of [[{ id: 'root' }, 'root'], [{ zone: null }, 'no-zone'], [{ moving: true }, 'moving'], [{ deploying: true }, 'deploy-running'], [{ preview: true }, 'preview-open'], [{ agentOn: true }, 'agent-on']]) {
  ok(renameRefusal({ ...free, ...over }) === why, `negative: ${why} — refused`)
}

const list = [
  { name: 'free.test', state: 'active', holder: null, section: 'element' },
  { name: 'waits.test', state: 'pending', holder: null, section: 'element' },
  { name: 'mine.test', state: 'active', holder: 'dqtfc', section: 'element' },
  { name: 'theirs.test', state: 'active', holder: 'marina', section: 'element' },
  { name: 'main.test', state: 'active', holder: null, section: 'main' },
]
const states = (app) => Object.fromEntries(domainRows(list, { id: 'dqtfc', app }).map((r) => [r.name, r.state]))
assert.deepEqual(states('project'), { 'free.test': 'ready', 'waits.test': 'waiting', 'mine.test': 'current', 'theirs.test': 'taken' })
ok(true, 'part of the project: every domain of the elements\' section with its state, the main one never')
assert.deepEqual(states('own'), { 'free.test': 'ready', 'mine.test': 'current' })
ok(true, 'negative: an app of its own never learns a neighbour\'s domain nor a waiting one')
ok(!JSON.stringify(domainRows(list, { id: 'dqtfc', app: 'project' })).includes('marina'), 'a taken domain never says by whom')

const door = readFileSync(join(ROOT, 'app/api/node/my-domain/route.ts'), 'utf8')
const lib = readFileSync(join(ROOT, 'lib/web4-items/element-own-domain.ts'), 'utf8')
const panel = readFileSync(join(ROOT, 'app/api/architect/items/[id]/address/route.ts'), 'utf8')
const readsAnId = (src) => /searchParams\.get\("(item|element|id|service)"\)|body\??\.(item|element|id|service)\b/.test(src)
ok(/callerOf\(req\.headers\)/.test(door) && !readsAnId(door), 'the caller is named by its key, no id is read from the request')
ok(readsAnId(`${door}\nbody.id`), 'negative control: a body id would be caught')
ok(/after\(r\.follow\)\s*\n\s*return json\(\{ ok: true, url: r\.url \}\)/.test(door), 'the answer leaves before the move stops the server that carries it')
ok(/followRename\(/.test(lib) && /followRename\(/.test(panel) && !/moveSubdomain|element-move/.test(panel), 'the panel and the element rename by one function')
ok(/row\?\.state !== "ready"/.test(lib) && /domainsAllowed\) return \{ ok: false, reason: "domains-on-server-only"/.test(lib), 'only a domain shown as free is attached, only on a server')
for (const p of ['my-domain', 'my-build', 'my-keys']) ok(isElementDoor(`/api/node/${p}`), `the server's gate lets an element's key reach ${p}`)
ok(!isElementDoor('/api/architect/items/dqtfc/address'), 'negative: the panel\'s rename stays closed to a key')
console.log(`===MY_DOMAIN_TEST_OK=== ${n}`)
