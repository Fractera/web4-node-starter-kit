// npm run check:skill-classes [--strict] [--core-skills <folder>] — THE CLASS OF EVERY SKILL, AND ONE SOURCE FOR THE SHARED ONES (910-1).
//
// Roma 3484 (2026-12-04): «Эта проблема возникла из-за того что при разработке я тебя каждый раз спросил отправлять на навыки и в узел и в
// остальные элементы но ты отправлял в узел сразу а про элементы писал займусь потом. Потом не наступала». The cure is a machine:
// - every skill of the core has its class in `lib/instructions/skill-classes.json` (node · shared · retired), and a shared one names its
//   element skill or the substep that brings it (`missing`) — a skill born without that decision is refused;
// - a shared skill with ONE source (`lib/instructions/skills`, field `source`) is refused when its core copy was edited on one side;
// - the main agent's skill listing, counted the way Claude Code counts it, stays under our ceiling (it rides in every session), and the
//   root's own `skillListingBudgetFraction` covers it — 910-1 proof 3: without one a server flag gave the listing 30 000 characters and
//   15 skills of the core reached the main agent as bare names (`lib/agent-kit/skill-budget.mjs`);
// - where the template workshops are present (the owner's node), every template skill has its class too, and the copies the one source
//   writes into them are compared (a refusal with `--strict`, a debt line otherwise — the template release runs it strict).
// Strict on the owner's node and in a development clone; on an installed node of another person a skill folder that Fractera never
// released is the person's OWN (CLAUDE.md §6: «their own skills as new folders of `.claude/skills/`») — listed, never refused.
// `--core-skills <folder>` reads another skills folder (a spoiled copy for the negative control, `npm run test:skill-classes`).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import yaml from 'js-yaml'
import { CLASSES_FILE, SKILLS_SRC, travellingSkills, carriedBy, coreSources, coreCopyOf, elementCopyOf } from '../lib/instructions/element/build.mjs'
import { budgetOf, folderListing, PLUGIN_RESERVE } from '../lib/agent-kit/skill-budget.mjs'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const args = process.argv.slice(2)
const arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null }
const STRICT_FLAG = args.includes('--strict')
const CORE_SKILLS = path.resolve(arg('--core-skills') ?? path.join(ROOT, '.claude', 'skills'))
// Ceilings of cost, not Claude Code's budget: the installers write a budget that fits (910-1); every character rides in every session.
const MAIN_BUDGET = 38500
const PASS_BUDGET = 28000
const lf = (s) => s.replace(/\r\n/g, '\n')

let sp = null
try { sp = req(path.join(ROOT, 'lib', 'agent-kit', 'system-part.cjs')) } catch { /* a copy without it: strict */ }
const owner = (() => { try { return Boolean(sp?.knownOwner(ROOT)) } catch { return false } })()
const installed = (() => { try { return Boolean(sp?.onNode(ROOT)) } catch { return false } })()
const strict = STRICT_FLAG || owner || !installed
// 910-8 (fractera.ai's main agent, 2026-12-05, Telegram 3794): the update to 1.3.20 failed there with 26 «shared with …, which no template
// has» — a forgotten copy of ONE template in data/workshop (v0.1.91, since 25.11) made the guard take the server for the owner's workshop.
// The workshops are checked only where the guard is strict (the owner's node, a development clone); on another person's node a workshop
// copy is a debt line. «No template has it» needs all three workshops. `--workshops <dir>`, `--as-other-node`, `--as-owner-node` — its test (✗ 1.3.21 on fractera.ai: a case without a forced mode read the server as another person's node).
const { isOwnTree } = createRequire(import.meta.url)('../lib/web4-items/element-tree.cjs')
const WORKSHOP_ROOT = path.resolve(arg('--workshops') ?? path.join(ROOT, 'data', 'workshop'))
const shopsChecked = args.includes('--as-owner-node') || (strict && !args.includes('--as-other-node'))

const reg = JSON.parse(readFileSync(CLASSES_FILE, 'utf8'))
const bad = []
const debts = []
const own = []
const descOf = (file) => {
  const m = /^---\n([\s\S]*?)\n---/.exec(lf(readFileSync(file, 'utf8')))
  try { return String((m && yaml.load(m[1])?.description) ?? '') } catch { return '' }
}

// 1. The core: every folder has its class, every entry has its folder.
const CORE_CLASSES = ['node', 'shared', 'retired']
const folders = readdirSync(CORE_SKILLS).filter((n) => existsSync(path.join(CORE_SKILLS, n, 'SKILL.md')))
for (const name of folders) {
  const e = reg.core[name]
  if (!e) {
    const fractera = (() => { try { return sp?.released(`.claude/skills/${name}/SKILL.md`, ROOT) != null } catch { return false } })()
    if (strict || fractera) bad.push(`${name}: a skill without its class — add it to lib/instructions/skill-classes.json (node · shared · retired); a shared one names its element skill or the substep that brings it`)
    else own.push(name)
    continue
  }
  if (!CORE_CLASSES.includes(e.class)) bad.push(`${name}: class «${e.class}» — one of ${CORE_CLASSES.join(', ')}`)
  if (e.class === 'shared' && !e.element && !e.missing) bad.push(`${name}: shared, but names neither its element skill (element) nor the substep that brings it (missing) — the «потом» of 3484`)
  if (e.since && descOf(path.join(CORE_SKILLS, name, 'SKILL.md')).length > 200) bad.push(`${name}: born in ${e.since}, its description is longer than 200 characters`)
}
for (const name of Object.keys(reg.core)) if (!folders.includes(name)) bad.push(`${name}: in skill-classes.json, but .claude/skills/${name}/SKILL.md does not exist`)

// 2. One source: the core's copy is exactly what its source renders; a core variant (@K) always has its core entry.
const sourced = new Set()
for (const [name, folder] of coreSources()) {
  sourced.add(path.resolve(folder))
  const file = path.join(CORE_SKILLS, name, 'SKILL.md')
  if (!existsSync(folder)) { bad.push(`${name}: its source ${path.relative(ROOT, folder)} does not exist`); continue }
  if (existsSync(file) && lf(readFileSync(file, 'utf8')) !== coreCopyOf(folder)) bad.push(`${name}: the core's copy differs from its one source ${path.relative(ROOT, folder)} — edit the source, then npm run instruction:element -- core`)
}
for (const [, , folder] of travellingSkills()) {
  const src = path.join(folder, 'SKILL.src.md')
  if (existsSync(src) && /^@K/m.test(readFileSync(src, 'utf8')) && !sourced.has(path.resolve(folder))) bad.push(`${path.relative(ROOT, folder)}: has core lines (@K) but no core entry names it as its source`)
}

// 3. The template workshops (the owner's node): every skill classed, cuts and lagging copies said aloud.
// 915: two templates — the root template is retired (root is born from the custom one).
const WORKSHOPS = { custom: 'fractera-custom-item-starter', native: 'fractera-native-item-starter' }
const ELEMENT_CLASSES = ['shared', 'element', 'cut']
for (const [name, e] of Object.entries(reg.element)) if (e.only && !WORKSHOPS[e.only]) bad.push(`${name}: only «${e.only}» — one of ${Object.keys(WORKSHOPS).join(', ')}`)
const inTemplates = new Set()
const passLines = []
let modes = null
try { modes = req(path.join(ROOT, 'lib', 'agent-kit', 'modes.cjs')) } catch { /* no modes — no pass budget */ }
let shopsFound = 0
for (const [tpl, folder] of Object.entries(WORKSHOPS)) {
  const dir = path.join(WORKSHOP_ROOT, folder)
  const base = path.join(dir, '.claude', 'skills')
  if (!existsSync(base)) continue
  if (!shopsChecked) { debts.push(`${tpl}: a template workshop lies on this node (${path.relative(ROOT, dir)}) — not the owner's, not checked; it may be removed`); continue }
  shopsFound++
  const skills = []
  for (const a of readdirSync(base)) {
    const p = path.join(base, a)
    if (!statSync(p).isDirectory()) continue
    if (existsSync(path.join(p, 'SKILL.md'))) skills.push(['vendored', a, path.join(p, 'SKILL.md')])
    else if (existsSync(path.join(p, 'skills'))) for (const s of readdirSync(path.join(p, 'skills'))) if (existsSync(path.join(p, 'skills', s, 'SKILL.md'))) skills.push([a, s, path.join(p, 'skills', s, 'SKILL.md')])
  }
  for (const [, name] of skills) {
    inTemplates.add(name)
    const e = reg.element[name]
    if (!e) { (strict ? bad : debts).push(`${tpl}: ${name} — a template skill without its class in skill-classes.json (shared · element · cut)`); continue }
    if (!ELEMENT_CLASSES.includes(e.class)) bad.push(`${tpl}: ${name} — class «${e.class}», one of ${ELEMENT_CLASSES.join(', ')}`)
    if (e.class === 'shared' && !reg.core[e.core]) bad.push(`${tpl}: ${name} — shared with «${e.core}», which the core does not have`)
    if (e.class === 'cut') debts.push(`${tpl}: ${name} — to be cut by ${e.by}`)
  }
  const variant = tpl === 'native' ? 'native' : 'custom'
  // 999-3: a skill of one kind of element (`only`) never lies in the other kind's template
  for (const [, name] of skills) if (!carriedBy(variant)(name)) (STRICT_FLAG ? bad : debts).push(`${tpl}: ${name} — a ${reg.element[name].only} element's skill alone; npm run instruction:element -- templates removes it`)
  // 1038-10: the native starter of the new tree writes its own skills, held by its own seal: a copy of ours is not expected there
  if (!isOwnTree(dir)) for (const [group, name, from] of travellingSkills(variant)) for (const f of readdirSync(from)) {
    if (!statSync(path.join(from, f)).isFile()) continue
    const at = path.join(base, group, 'skills', name, f === 'SKILL.src.md' ? 'SKILL.md' : f)
    const have = existsSync(at) ? lf(readFileSync(at, 'utf8')) : null
    if (have !== lf(elementCopyOf(from, f, variant))) (STRICT_FLAG ? bad : debts).push(`${tpl}: ${group}/${name}/${f} — the copy differs from its one source; npm run instruction:element -- templates`)
  }
  if (modes) {
    const passes = modes.vendoredPasses(dir)
    const group = (g) => skills.filter(([gr]) => gr === g).reduce((s, [, n, f]) => s + n.length + descOf(f).length, 0)
    const common = modes.visibleGroups('build').reduce((s, g) => s + group(g), 0)
    const vend = (pass) => skills.filter(([g, n]) => g === 'vendored' && (passes[n] == null || passes[n].includes(pass))).reduce((s, [, n, f]) => s + n.length + descOf(f).length, 0)
    const sums = modes.PASSES.map((p) => [p, common + vend(p)])
    passLines.push(`${tpl} ${sums.map(([p, n]) => `${p} ${n}`).join(' · ')}`)
    for (const [p, n] of sums) if (n > PASS_BUDGET) debts.push(`${tpl}: the ${p} pass lists ≈${n} characters of skills, over ${PASS_BUDGET}`)
  }
}
if (inTemplates.size && shopsFound < Object.keys(WORKSHOPS).length) debts.push(`only ${shopsFound} of ${Object.keys(WORKSHOPS).length} template workshops here — «no template has it» is not judged`)
else if (inTemplates.size) {
  for (const [name, e] of Object.entries(reg.core)) if (e.class === 'shared' && e.element && !inTemplates.has(e.element)) bad.push(`${name}: shared with «${e.element}», which no template has`)
  // a `cut` entry no template has any more is done — it stays as the record of the cut
  for (const [name, e] of Object.entries(reg.element)) if (!inTemplates.has(name) && e.class !== 'cut') (strict ? bad : debts).push(`${name}: in skill-classes.json (element), but no template has it`)
}

// 4. The main agent's listing: under our ceiling, and the root's own budget covers it.
let offList = {}
try { offList = JSON.parse(readFileSync(path.join(ROOT, 'lib', 'main-agent', 'root-skills-off.json'), 'utf8')).off ?? {} } catch { /* none off */ }
const { chars: listing } = folderListing(CORE_SKILLS, new Set(Object.keys(offList)))
if (listing > MAIN_BUDGET) (strict ? bad : debts).push(`the main agent's skill listing is ${listing} characters, over ${MAIN_BUDGET} — it rides in every session: shorten the longest descriptions`)
const localSettings = path.join(ROOT, '.claude', 'settings.local.json')
let budgetLine = ''
if (!arg('--core-skills') && existsSync(localSettings)) {
  let fraction = null
  try { fraction = JSON.parse(readFileSync(localSettings, 'utf8')).skillListingBudgetFraction ?? null } catch { /* unreadable — as none */ }
  const budget = typeof fraction === 'number' ? budgetOf(fraction) : 0
  budgetLine = budget ? `, budget ${budget}` : ', budget: a server flag'
  if (budget < listing + PLUGIN_RESERVE) (strict ? bad : debts).push(`the root's .claude/settings.local.json gives the skill listing ${budget ? budget : 'no budget of its own (a server flag decides)'}, the listing needs ${listing + PLUGIN_RESERVE} with the plugins: npm run main-agent:install`)
}

// 5. What is owed, said aloud.
const missing = Object.entries(reg.core).filter(([, e]) => e.class === 'shared' && !e.element)
const merge = Object.entries(reg.core).filter(([, e]) => e.merge)
const count = (map, k) => Object.values(map).filter((e) => e.class === k).length
for (const line of debts) console.log(`  debt  ${line}`)
if (missing.length) console.log(`  owed  shared skills the element does not have yet: ${missing.map(([n, e]) => `${n} (${e.missing})`).join(', ')}`)
if (merge.length) console.log(`  owed  pairs to merge into one source: ${merge.map(([n, e]) => `${n} (${e.merge})`).join(', ')}`)
if (own.length) console.log(`  own   the person's own skills (never released by Fractera): ${own.join(', ')}`)
if (passLines.length) console.log(`  room  template passes (≈ characters of skills, of ${PASS_BUDGET}): ${passLines.join(' | ')}`)
if (bad.length) {
  for (const line of bad) console.log(`  ✗ ${line}`)
  console.log(`===SKILL_CLASSES_FAILED=== ${bad.length}`)
  process.exit(1)
}
console.log(`===SKILL_CLASSES_OK=== core ${folders.length} (node ${count(reg.core, 'node')} · shared ${count(reg.core, 'shared')} · retired ${count(reg.core, 'retired')}), one source ${sourced.size}, template skills ${inTemplates.size || 'not here'}; the main agent's listing ${listing} of ${MAIN_BUDGET}${budgetLine}${strict ? '' : ' (another person\'s node: their own skills are theirs)'}`)
