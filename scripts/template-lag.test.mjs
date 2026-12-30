// 962-3/4/5: a born element behind its template — the card, «Пропустить на сутки», the settle after its agent's commit. A temporary node:
// a registry, the two pins, element folders with real git, a workshop with annotated tags. No server, no model, no network.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const lag = createRequire(import.meta.url)(join(ROOT, 'lib', 'web4-items', 'template-lag.cjs'))
let passed = 0
const t = (name, fn) => { try { fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }

const root = mkdtempSync(join(tmpdir(), 'template-lag-'))
const git = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' } })
const repo = (dir) => { mkdirSync(dir, { recursive: true }); git(dir, 'init', '-q'); writeFileSync(join(dir, 'a.txt'), 'a'); git(dir, 'add', '.'); git(dir, 'commit', '-q', '-m', 'start') }
const w = (rel, v) => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), JSON.stringify(v)) }
w('WEB4-ITEMS-REGISTRY/item-template.json', { from: 'fractera-custom-item-starter', version: 'v0.3.290' })
w('WEB4-ITEMS-REGISTRY/native-template.json', { from: 'fractera-native-item-starter', version: 'v0.1.106' })
const registry = { services: [
  { id: 'old', kind: 'user', born: { from: 'fractera-custom-item-starter', version: 'v0.3.250' }, templateTaken: { version: 'v0.3.285' } },
  { id: 'cur', kind: 'user', born: { from: 'fractera-custom-item-starter', version: 'v0.3.290' } },
  { id: 'nat', kind: 'user', born: { from: 'fractera-native-item-starter', version: 'v0.1.105' } },
  { id: 'foreign', kind: 'user', born: { from: 'starter', version: 'v0.0.1' } },
  { id: 'pre', kind: 'core', version: 'v1.0.0' },
] }
w('WEB4-ITEMS-REGISTRY/web4-items.json', registry)
for (const id of ['old', 'cur', 'nat', 'foreign']) repo(join(root, 'WEB4-ITEMS', 'user', id))
const shop = join(root, 'data', 'workshop', 'fractera-custom-item-starter')
repo(shop)
for (const [tag, note] of [['v0.3.285', 'old one'], ['v0.3.287', '944: options (core step 944)'], ['v0.3.290', '958: «Превью» first; TS5097\n\nru: «Превью» стоит первым']]) git(shop, 'tag', '-a', tag, '-m', `${tag}: ${note}`)

const NOW = Date.parse('2026-12-13T22:00:00Z')
t('962-3 born elements behind their pin are listed; a current, a foreign starter and a preinstalled one are not', () => {
  const list = lag.bornLagging(root, { now: NOW })
  assert.deepEqual(list.map((x) => [x.id, x.kind, x.base, x.target]), [['old', 'custom', 'v0.3.285', 'v0.3.290'], ['nat', 'native', 'v0.1.105', 'v0.1.106']])
  assert.equal(list[0].card, lag.cardId('old', 'v0.3.290'))
  assert.match(list[0].card, /^[a-f0-9]{8}$/)
})
t('1038-10 a pin of the new tree: an element of the old one is led to the last version of its own line, never across; one of the new tree takes the pin', () => {
  w('WEB4-ITEMS-REGISTRY/native-template.json', { from: 'fractera-native-item-starter', version: 'v0.2.0', tree: 'own', before: 'v0.1.106' })
  assert.deepEqual(lag.bornLagging(root, { now: NOW }).filter((x) => x.kind === 'native').map((x) => x.target), ['v0.1.106'])
  w('WEB4-ITEMS-REGISTRY/native-template.json', { from: 'fractera-native-item-starter', version: 'v0.2.0', tree: 'own' })
  assert.equal(lag.bornLagging(root, { now: NOW }).some((x) => x.kind === 'native'), false, 'no version of its line: no card')
  w('WEB4-ITEMS/user/nat/own/tools/registry.json', {})
  assert.deepEqual(lag.bornLagging(root, { now: NOW }).filter((x) => x.kind === 'native').map((x) => x.target), ['v0.2.0'])
  rmSync(join(root, 'WEB4-ITEMS', 'user', 'nat', 'own'), { recursive: true })
  w('WEB4-ITEMS-REGISTRY/native-template.json', { from: 'fractera-native-item-starter', version: 'v0.1.106' })
})
t('962-5 the card: versions, the notes between base and target only, clean words, two options; an element older than v0.3.287 gets the one-button line', () => {
  const c = lag.card(root, lag.bornLagging(root, { now: NOW })[0], 'ru')
  assert.equal(c.text.split('\n')[0], 'Готова версия v0.3.290 — у вас v0.3.285')
  assert.ok(c.text.includes('• «Превью» стоит первым'), c.text)
  assert.ok(!c.text.includes('old one') && !c.text.includes('TS5097') && !c.text.includes('core step') && !c.text.includes('options'), c.text)
  assert.ok(c.text.includes('• и ещё 4'), c.text) // 5 versions, one says it in Russian
  assert.ok(c.text.endsWith('элемент обновится сам.'), c.text)
  assert.deepEqual(c.options, ['Обновить', 'Пропустить на сутки'])
})
t('962-6 the card speaks the person\'s language only: the others are counted, a Russian subject is read as it is, a long line is cut between words', () => {
  const item = lag.bornLagging(root, { now: NOW })[0]
  const en = lag.card(root, item, 'en').text
  assert.ok(en.includes('• «Превью» first') && en.includes('• options') && !en.includes('стоит'), en)
  const none = lag.card(root, { ...item, target: 'v0.3.289' }, 'ru').text
  assert.ok(none.includes('Версий между ними: 4.') && !none.includes('•') && !none.includes('Что нового'), none)
  const long = `${'слово '.repeat(40)}конец`
  git(shop, 'tag', '-a', 'v0.3.288', '-m', `v0.3.288: ${long}`)
  const line = lag.card(root, item, 'ru').text.split('\n').find((l) => l.includes('слово'))
  assert.ok(line.length <= 162 && line.endsWith('слово…'), line)
  git(shop, 'tag', '-d', 'v0.3.288')
})
t('962-4 «Пропустить на сутки» hides it for 24 h; a day later — back; a newer pin — back at once', () => {
  lag.skip(root, 'old', 'v0.3.290', NOW)
  assert.equal(lag.bornLagging(root, { now: NOW + 3600_000 })[0].snoozed, true)
  assert.equal(lag.bornLagging(root, { now: NOW + 25 * 3600_000 })[0].snoozed, false)
  w('WEB4-ITEMS-REGISTRY/item-template.json', { from: 'fractera-custom-item-starter', version: 'v0.3.291' })
  assert.equal(lag.bornLagging(root, { now: NOW + 3600_000 })[0].snoozed, false)
  w('WEB4-ITEMS-REGISTRY/item-template.json', { from: 'fractera-custom-item-starter', version: 'v0.3.290' })
})
t('962-4 settle: an offered element counts as taken only when its commit «Take the custom template <tag>» stands', () => {
  w('data/node/template-offers.json', { old: { target: 'v0.3.290', base: 'v0.3.285', kind: 'custom', state: 'offered' } })
  assert.deepEqual(lag.settled(root, { registry }), [])
  const dir = join(root, 'WEB4-ITEMS', 'user', 'old')
  writeFileSync(join(dir, 'b.txt'), 'b'); git(dir, 'add', '.'); git(dir, 'commit', '-q', '-m', 'Take the custom template v0.3.290')
  assert.deepEqual(lag.settled(root, { registry }), [{ id: 'old', target: 'v0.3.290', kind: 'custom' }])
  lag.mark(root, 'old', { state: 'deploy-waits' })
  assert.deepEqual(lag.deployWaits(root), ['old'])
  assert.deepEqual(lag.settled(root, { registry }), [])
})

t('1015: an offer the main agent made by hand is on its way - known as offered, neither recorded nor deployed by itself; a press of the person keeps its own record', () => {
  const now = () => lag.bornLagging(root, { registry }).find((b) => b.id === 'old').offered?.state ?? null, item = { id: 'old', base: 'v0.3.285', target: 'v0.3.290', kind: 'custom' }
  w('data/node/template-offers.json', {}); assert.equal(now(), null)
  lag.byHand(root, item); assert.equal(now(), 'by-hand')
  assert.deepEqual([lag.settled(root, { registry }), lag.deployWaits(root)], [[], []])
  for (const [state, left] of [['offering', 'offering'], ['failed', 'by-hand']]) { w('data/node/template-offers.json', { old: { ...item, state } }); lag.byHand(root, item); assert.equal(now(), left) }
})

rmSync(root, { recursive: true, force: true })
console.log(`template-lag: ${passed} passed${process.exitCode ? ', FAILED' : ''}`)
