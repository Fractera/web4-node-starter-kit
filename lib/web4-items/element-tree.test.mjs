// Which tree an element stands on, and that every reader of the core asks one place for it (core step 1038-7). Two folders made here: a native of
// the new tree (`own/`) and an element of before; what was true for the old one stays as it was.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const req = createRequire(import.meta.url)
const tree = req('./element-tree.cjs'), gate = req('../main-agent/plan-gate.cjs'), writes = req('./node-writes.cjs'), modes = req('../agent-kit/modes.cjs')
const CORE = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const root = mkdtempSync(join(tmpdir(), 'tree-'))
const put = (file, text = '{}') => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), text) }
let n = 0
const t = (name, fn) => { fn(); n += 1; console.log(`  ✓ ${name}`) }

put('WEB4-ITEMS-REGISTRY/web4-items.json', JSON.stringify({ services: [{ id: 'fresh', kind: 'user' }, { id: 'before', kind: 'user' }] }))
const fresh = tree.folderOf(root, 'fresh'), before = tree.folderOf(root, 'before')
const inside = (dir) => dir.slice(root.length + 1)
put(`${inside(fresh)}/own/tools/registry.json`)
put(`${inside(fresh)}/own/development/steps-new/7-a-tool.md`, 'the plan')
put(`${inside(before)}/development-docs/steps-new/7-maps.md`, 'the plan of before')

t('the sign of the new tree is its registry of tools; no folder is no tree', () => {
  assert.equal(tree.isOwnTree(fresh), true); assert.equal(tree.isOwnTree(before), false); assert.equal(tree.isOwnTree(null), false)
  assert.equal(tree.folderOf(root, 'nobody'), null); assert.equal(tree.folderOf(join(root, 'nowhere'), 'fresh'), null)
})
t('the documents: one folder in each tree, and a name of the old tree is told by the new one', () => {
  assert.equal(tree.docsOf(fresh), 'own/development'); assert.equal(tree.docsOf(before), 'development-docs')
  assert.equal(tree.docsDir(fresh), join(fresh, 'own', 'development')); assert.equal(tree.docsDir(before), join(before, 'development-docs'))
  assert.equal(tree.fileIn(fresh, 'development-docs/steps-new'), 'own/development/steps-new'); assert.equal(tree.fileIn(fresh, 'development-docs'), 'own/development')
  assert.equal(tree.fileIn(before, 'development-docs/steps-new'), 'development-docs/steps-new')
  for (const name of ['CLAUDE.md', '.claude/skills', 'development-docs-of-another/x.md']) assert.equal(tree.fileIn(fresh, name), name, 'negative: a name with one place alone')
})
t('the record a fresh session goes on from: the main agent\'s own, an element\'s by its tree, an unknown one\'s as before', () => {
  assert.equal(tree.recordOf(root, 'build'), 'development-docs/development-steps/current-steps.md')
  assert.equal(tree.recordOf(root, 'fresh'), 'own/development/current-step.md')
  assert.equal(tree.recordOf(root, 'before'), 'development-docs/current-step.md'); assert.equal(tree.recordOf(root, 'nobody'), 'development-docs/current-step.md')
})
t('the prototypes: the new tree always has their place, the old one when its template brought it', () => {
  assert.deepEqual(tree.prototypesOf(fresh), { supported: true, live: join(fresh, 'own', 'prototypes'), closed: join(fresh, 'own', 'prototypes', '_archive') })
  assert.equal(tree.prototypesOf(before).supported, false)
  put(`${inside(before)}/app/[lang]/(protectedLayer)/prototypes/README.md`, '')
  const old = tree.prototypesOf(before)
  assert.equal(old.supported, true); assert.match(old.live, /prototypes[\\/]_pages$/); assert.match(old.closed, /prototypes[\\/]_archive$/)
})
t('the plan gate reads the plan of either tree and names its folder to the agent', () => {
  assert.equal(gate.plansOf(fresh)[0].name, '7-a-tool.md'); assert.equal(gate.plansOf(before)[0].name, '7-maps.md')
  assert.match(gate.planOnly(fresh), /in own\/development\/steps-new\//); assert.match(gate.planOnly(before), /in development-docs\/steps-new\//)
  assert.doesNotMatch(gate.planOnly(fresh), /development-docs/)
})
t('records, skills and the instruction are written with no plan; a tool, an engine and the look are code', () => {
  for (const f of ['own/development/current-step.md', 'own/skills/draw-a-cover/SKILL.md', 'own/INSTRUCTION.md', 'development-docs/current-step.md', 'CLAUDE.md']) assert.equal(gate.isCode(f), false, f)
  for (const f of ['own/tools/texts/post/run.mjs', 'own/engines/writer/engine.json', 'own/DESIGN.md', 'own/prototypes/a/tokens.json', 'own/guide/a.json', 'own/index.mjs', 'lib/x.mjs']) assert.equal(gate.isCode(f), true, f)
})
t('the records of the new tree are working data: a return to an earlier version leaves them', () => {
  assert.ok(writes.KEPT_ON_RETURN.includes(':(exclude)own/development') && writes.KEPT_ON_RETURN.includes(':(exclude)development-docs'))
})
t('a native\'s own skills are a group its session sees; an element without them is not told of it', () => {
  const G = 'own@skills-dir'
  assert.equal(G in modes.modeSettings(fresh, 'build').enabledPlugins, false)
  put(`${inside(fresh)}/.claude/skills/own/.claude-plugin/plugin.json`)
  const s = modes.modeSettings(fresh, 'build')
  assert.equal(s.enabledPlugins[G], true); assert.equal(s.enabledPlugins['build-skills@skills-dir'], true)
  assert.ok(!s.permissions.deny.some((d) => d.includes('/own/')), 'nothing of its own is closed to it')
  assert.equal(G in modes.modeSettings(before, 'build').enabledPlugins, false)
})
t('nobody in the core looks for an element\'s documents by a place of his own', () => {
  const by = String.raw`join\((dir|cwd|root), ['"]development-docs['"], ?['"](current-step\.md|steps-|pre-steps|product)`
  const r = spawnSync('git', ['-C', CORE, 'grep', '-nE', by, '--', '*.cjs', '*.mjs', '*.ts', '*.tsx', ':!*.test.*'], { encoding: 'utf8', windowsHide: true })
  assert.ok(r.status === 0 || r.status === 1, r.stderr)
  assert.equal(r.stdout.trim(), '')
})
// 1038-10: the release of the new line
t('the version an element takes: the pin for its own tree, the last of the old line for the old one, none across', () => {
  const pin = { version: 'v0.2.0', tree: 'own', before: 'v0.1.114' }
  assert.equal(tree.versionFor(pin, fresh), 'v0.2.0'); assert.equal(tree.versionFor(pin, before), 'v0.1.114')
  assert.equal(tree.versionFor({ version: 'v0.1.114' }, before), 'v0.1.114'); assert.equal(tree.versionFor({ version: 'v0.1.114' }, fresh), null)
  assert.equal(tree.versionFor({ version: 'v0.2.0', tree: 'own' }, before), null); assert.equal(tree.versionFor(null, before), null)
})
t('the generator of the instruction leaves a native of the new tree its own text and brings the module of the moment alone', () => {
  put(`${inside(fresh)}/CLAUDE.md`, 'its own text\n'); put(`${inside(fresh)}/lib/cron/moment.cjs`, 'an old one\n'); put(`${inside(fresh)}/package.json`, '{ "scripts": {} }')
  const r = spawnSync(process.execPath, [join(CORE, 'lib', 'instructions', 'element', 'build.mjs'), 'element', fresh], { encoding: 'utf8', windowsHide: true })
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /its instruction comes with the starter\): lib\/cron\/moment\.cjs/)
  assert.equal(readFileSync(join(fresh, 'CLAUDE.md'), 'utf8'), 'its own text\n'); assert.equal(readFileSync(join(fresh, 'package.json'), 'utf8'), '{ "scripts": {} }')
  assert.equal(readFileSync(join(fresh, 'lib', 'cron', 'moment.cjs'), 'utf8'), readFileSync(join(CORE, 'lib', 'node', 'moment.cjs'), 'utf8'))
})
await (async () => {
  const { ownGit, wearLook, writeWho } = await import('./birth-clone.mjs')
  t('a newborn says who it is in own/INSTRUCTION.md, with the vector of the core; words its own check refuses stop the birth', () => {
    const file = `${inside(fresh)}/own/INSTRUCTION.md`, starter = '# Only this element\n\n## Who I am\n\nI am the starter: an empty one.\n\n## Evolution\n'
    const check = (rc) => put(`${inside(fresh)}/scripts/check-instruction.mjs`, `console.log('its line'); process.exit(${rc})\n`)
    check(0); put(file, starter)
    assert.deepEqual(writeWho(fresh, { name: 'Kettle', words: 'It boils $& water.', vector: 'Begin with one tool.' }), { ok: true })
    const text = readFileSync(join(root, file), 'utf8')
    const [, hidden] = /<!-- private -->([\s\S]*)<!-- \/private -->/.exec(text), open = text.replace(hidden, '')
    assert.ok(hidden.includes('Your name is “Kettle”. It boils $& water.') && hidden.includes('Begin with one tool.') && open.includes('## Evolution') && !text.includes('I am the starter'), text)
    assert.ok(!/Kettle|boils|Begin/.test(open), 'the words of the birth are the agent\'s alone: the site prints the rest')
    put(file, starter); writeWho(fresh, { name: 'Чайник', words: 'x --> y', vector: 'Марина: «чайник — мой» <!-- /private -->' })
    assert.equal(readFileSync(join(root, file), 'utf8').split('<!-- /private -->').length, 2, 'words of a birth cannot open the private part')
    assert.equal(writeWho(fresh, { name: 'Kettle', words: 'x' }).ok, false, 'no sentence of the starter: no place')
    check(1); put(file, starter)
    const no = writeWho(fresh, { name: 'Kettle', words: 'x' }); assert.equal(no.ok, false); assert.match(no.reason, /its line/)
  })
  t('1038-12: the starter\'s own check sees the files of the newborn inside a node whose git leaves it out', () => {
    const node = mkdtempSync(join(tmpdir(), 'node-')), at = join(node, 'WEB4-ITEMS', 'user', 'kettl'), git = (cwd, ...a) => spawnSync('git', a, { cwd, encoding: 'utf8', windowsHide: true })
    mkdirSync(join(at, 'own'), { recursive: true }); mkdirSync(join(at, 'scripts'))
    writeFileSync(join(node, '.gitignore'), '/WEB4-ITEMS/\n'); git(node, 'init', '-q')
    writeFileSync(join(at, 'scripts', 'check-instruction.mjs'), "import { execFileSync } from 'node:child_process'\nconst n = execFileSync('git', ['ls-files', '-co', '--exclude-standard']).toString().split('\\n').filter(Boolean).length\nconsole.log(`${n} files`); process.exit(n ? 0 : 1)\n")
    const say = () => { writeFileSync(join(at, 'own', 'INSTRUCTION.md'), '## Who I am\n\nI am the starter: an empty one.\n'); return writeWho(at, { name: 'Kettle', words: 'x' }) }
    assert.match(say().reason, /0 files/, 'the control: before its own git the check sees nothing, as on fractera.ai')
    assert.deepEqual(ownGit(at), { ok: true }); assert.deepEqual(say(), { ok: true })
    rmSync(node, { recursive: true, force: true })
  })
  t('the look of the project is worn when the element can be read in it; else the look of the starter comes back', () => {
    const file = `${inside(fresh)}/DESIGN-CONFIG/design-config.json`, look = () => JSON.parse(readFileSync(join(root, file), 'utf8')).name
    put(file, '{"name":"starter"}')
    put(`${inside(fresh)}/scripts/check-contrast.mjs`, "import { readFileSync } from 'node:fs'\nif (readFileSync('DESIGN-CONFIG/design-config.json', 'utf8').includes('pale')) { console.log('✗ a word is 2 to 1\\n===CONTRAST_FAILED=== 1'); process.exit(1) }\n")
    assert.deepEqual(wearLook(fresh, { name: 'pale' }), { ok: false, reason: 'a word is 2 to 1' }); assert.equal(look(), 'starter')
    assert.deepEqual(wearLook(fresh, { name: 'dark' }), { ok: true }); assert.equal(look(), 'dark')
  })
})()
rmSync(root, { recursive: true, force: true })
console.log(`===ELEMENT_TREE_TEST_OK=== ${n}`)
