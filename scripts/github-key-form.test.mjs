// TESTS OF THE GITHUB KEY'S FORM (node step 938). `npm run test:github-key-form`.
// GitHub is faked by the check function the verdict takes (the real one is `checkAccess`, 273 — read-only calls); nothing is written.
// Negative controls: a refused token, a wrong shape, a key that may write to Fractera's own repository as the NODE's key, a kind asked by
// the wrong asker; the token looked for in every refusal and in the asker's wake line.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const secrets = req(join(ROOT, 'lib', 'node', 'person-secrets.cjs'))
const { verdict } = req(join(ROOT, 'lib', 'node', 'github-key-verdict.cjs'))
const asks = req(join(ROOT, 'lib', 'node', 'person-asks.cjs'))

let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }

const GOOD = 'ghp_' + 'a'.repeat(36)
const OWNER = 'ghp_' + 'b'.repeat(36)
const DEAD = 'ghp_' + 'c'.repeat(36)
// the fake GitHub: GOOD writes to the node's repository, OWNER also to Fractera's, DEAD is unknown (401)
const calls = []
const check = async (token, owner, repo) => {
  calls.push({ owner, repo })
  if (token === DEAD) return { ok: false, error: 'token-rejected' }
  const base = { ok: true, login: token === OWNER ? 'the-owner' : 'someone', expires: token === GOOD ? '2027-03-08 20:40:00 UTC' : null }
  if (!owner || !repo) return { ...base, repo: null, canRead: null, canWrite: null }
  if (owner === 'Fractera') return { ...base, repo: `${owner}/${repo}`, canRead: true, canWrite: token === OWNER }
  if (repo === 'hidden') return { ...base, repo: `${owner}/${repo}`, canRead: false, canWrite: false, error: 'repo-invisible' }
  return { ...base, repo: `${owner}/${repo}`, canRead: true, canWrite: true }
}
const noToken = (o) => assert.ok(!JSON.stringify(o).includes('a'.repeat(20)) && !JSON.stringify(o).includes('b'.repeat(20)), 'a token in a refusal')

await t('938-1: the kind — the node\'s key by the main agent, an element\'s own by it or the main agent; an element\'s env GITHUB_TOKEN becomes this form', async () => {
  assert.deepEqual(secrets.describe({ kind: 'github' }, 'build').kind, 'github')
  assert.equal(secrets.describe({ kind: 'github' }, 'build').element, undefined)
  assert.equal(secrets.describe({ kind: 'github', element: 'root' }, 'root').element, 'root')
  assert.equal(secrets.describe({ kind: 'github', element: 'root' }, 'build').element, 'root')
  const env = secrets.describe({ kind: 'env', name: 'GITHUB_TOKEN' }, 'shop')
  assert.equal(env.kind, 'github'); assert.equal(env.element, 'shop')
  assert.match(secrets.describe({ kind: 'github' }, 'build').where, /^https:\/\/github\.com\/settings\/tokens\/new/)
  assert.ok(asks.TELEGRAM_FORM.has('github'), 'the Telegram form takes it')
})

await t('938-1 negative: an element never asks the node\'s key, nor another element\'s', async () => {
  assert.throws(() => secrets.describe({ kind: 'github' }, 'shop'), /only by the main agent/)
  assert.throws(() => secrets.describe({ kind: 'github', element: 'root' }, 'shop'), /that element or by the main agent/)
})

await t('938-2: a good key — the login, the write right to the bound repository, its end date; the Fractera check asked for the node\'s key', async () => {
  calls.length = 0
  const v = await verdict(GOOD, { bound: { owner: 'aifa-agi', repo: 'site' }, node: true, check })
  assert.equal(v.ok, true); assert.equal(v.login, 'someone'); assert.equal(v.canWrite, true); assert.equal(v.repo, 'aifa-agi/site')
  assert.equal(v.expires, '2027-03-08 20:40:00 UTC')
  assert.deepEqual(calls.map((c) => c.owner), ['aifa-agi', 'Fractera'])
})

await t('938-2 negative: a refused key, a wrong shape and an empty field are not written — the reason, never the token', async () => {
  for (const [raw, reason] of [[DEAD, 'token-rejected'], ['sk-' + 'a'.repeat(40), 'bad-token-shape'], ['   ', 'empty']]) {
    const v = await verdict(raw, { node: true, check })
    assert.equal(v.ok, false); assert.equal(v.reason, reason); noToken(v)
  }
})

await t('938-2 negative: a key that may write to Fractera\'s own repository never becomes the node\'s key — as an element\'s own it is kept', async () => {
  const asNode = await verdict(OWNER, { bound: { owner: 'aifa-agi', repo: 'site' }, node: true, check })
  assert.equal(asNode.ok, false); assert.equal(asNode.reason, 'fractera-writer'); noToken(asNode)
  const asElement = await verdict(OWNER, { bound: { owner: 'aifa-agi', repo: 'site' }, node: false, check })
  assert.equal(asElement.ok, true)
})

await t('938-2: a repository the key does not see is no refusal — the receipt says it cannot write there', async () => {
  const v = await verdict(GOOD, { bound: { owner: 'aifa-agi', repo: 'hidden' }, node: true, check })
  assert.equal(v.ok, true); assert.equal(v.canWrite, false)
})

await t('938-2: the asker\'s wake line names the login, the right and the end — never the token', async () => {
  const a = { text: 'Ключ GitHub', at: '2026-12-08T20:40:00Z', secret: { kind: 'github', element: 'root' } }
  const line = asks.secretDoneText(a, { tail: GOOD.slice(-4), via: 'telegram', github: { login: 'someone', canWrite: true, repo: 'aifa-agi/site', expires: null } })
  assert.match(line, /own GitHub key of «root» in the Telegram form/); assert.match(line, /GitHub knows it as someone; it may write to aifa-agi\/site; it has no end date/)
  assert.ok(!line.includes(GOOD.slice(0, 20)), 'the token in the wake line')
})

console.log(process.exitCode ? `===GITHUB_KEY_FORM_FAILED=== ${passed} passed` : `===GITHUB_KEY_FORM_OK=== ${passed} passed`)
