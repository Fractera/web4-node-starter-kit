// Node step 939-1 (fractera.ai's report, 2026-12-09: «Маркетплейс» on v0.1.0 under the pin v0.1.13, nobody told): the node names the
// elements whose own work keeps them behind their pin — in the Pult's tiles, the update's last word, the main agent's start, a 404.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const lag = req(join(ROOT, 'lib', 'web4-items', 'element-lag.cjs'))
const page = req(join(ROOT, 'lib', 'node', 'tg-app', 'page.cjs'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.stack}`) } }
const tmp = mkdtempSync(join(tmpdir(), 'element-lag-'))
const g = (dir, ...a) => { const r = spawnSync('git', ['-C', dir, '-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(r.stderr) }
function element(id, tags, own) {
  const dir = join(tmp, 'WEB4-ITEMS', 'core', id); mkdirSync(dir, { recursive: true }); g(dir, 'init', '-q')
  for (const tag of tags) { writeFileSync(join(dir, 'f'), tag); g(dir, 'add', 'f'); g(dir, 'commit', '-qm', tag); g(dir, 'tag', tag) }
  if (own) { writeFileSync(join(dir, 'own'), 'x'); g(dir, 'add', 'own'); g(dir, 'commit', '-qm', 'own work') }
}

await t('only an element with its own work AND a base behind its pin is named (negatives: on its pin; behind without own work; born)', () => {
  element('market', ['v0.1.0'], true) // the report's case: v0.1.0 + its own commit, pinned at v0.1.13
  element('stripe', ['v1.3.55'], true) // own work, on its pin
  element('cache', ['v0.1.50'], false) // behind, no own work — it takes the tag at its deploy
  element('dqtfc', ['v0.3.1'], true)
  mkdirSync(join(tmp, 'WEB4-ITEMS-REGISTRY'), { recursive: true })
  writeFileSync(join(tmp, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: [
    { id: 'market', kind: 'core', version: 'v0.1.13' }, { id: 'stripe', kind: 'core', version: 'v1.3.55' },
    { id: 'cache', kind: 'core', version: 'v0.1.56' }, { id: 'dqtfc', kind: 'core', version: 'v0.3.9', born: true },
  ] }))
  const list = lag.lagging(tmp)
  assert.deepEqual(list.map((l) => [l.id, l.base, l.target, l.merging]), [['market', 'v0.1.0', 'v0.1.13', false]])
})
await t('the words name each element from → to and send the person to the Pult; an empty list says nothing', () => {
  const w = lag.words([{ name: 'Маркетплейс', base: 'v0.1.0', target: 'v0.1.13', merging: false }], 'ru')
  assert.match(w, /• Маркетплейс: v0\.1\.0 → v0\.1\.13/); assert.match(w, /Пульте/)
  assert.equal(lag.words([], 'ru'), '')
})
await t('the Pult: «Ждёт вас» draws a tile per lagging element with «Обновить»; a conflict offers «Поручить агенту» (never on the first press)', () => {
  const ru = page.html('ru')
  assert.ok(ru.includes('lags.forEach(function(l){askBox.appendChild(lagTile(l))})') && ru.includes("call({action:'lag',id:l.id,do:what})"))
  assert.ok(ru.includes("if(d&&d.reason==='lag-conflict')") && ru.includes("act('agent',b2)"))
  const door = readFileSync(join(ROOT, 'lib', 'node', 'tg-app', 'lag-door.ts'), 'utf8')
  assert.ok(/if \(act === "agent"\)[\s\S]*free\("main-agent-cli\.mjs", \["task"/.test(door) && /error === "conflict"[\s\S]*lag-conflict/.test(door), 'a conflict keeps its task for the second press')
  new Function(ru.slice(ru.lastIndexOf('<script>') + 8, ru.lastIndexOf('</script>')))
})
await t('the update\'s last word and the main agent\'s start carry the lag; a market 404 names it', () => {
  assert.ok(readFileSync(join(ROOT, 'lib', 'node', 'tg-build-notice.cjs'), 'utf8').includes("require('../web4-items/element-lag.cjs').lagging(root)"))
  const cli = readFileSync(join(ROOT, 'scripts', 'main-agent-cli.mjs'), 'utf8')
  assert.ok(cli.includes('===ELEMENTS_BEHIND===') && cli.includes("its door needs ${behind.target}"))
})

rmSync(tmp, { recursive: true, force: true })
console.log(process.exitCode ? `===ELEMENT_LAG_FAILED=== ${passed} passed` : `===ELEMENT_LAG_OK=== ${passed} passed`)
