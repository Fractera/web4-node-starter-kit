// Federal step 613: one source of the element instruction → the two templates and every element of the node. In the core since federal
// step 621-4 (2026-10-30): before, it lived in the federal folder and wrote into its clones of the templates.
//   npm run instruction:element -- render <custom|native>        print the template variant
//   npm run instruction:element -- coverage [--drop <name>]      every `name` of the old CLAUDE.md (git HEAD) of each template is in the
//                                                                new variant or in its mode files; --drop removes a name (spoil)
//   npm run instruction:element -- templates [--only <name>] [--dry] CLAUDE.md, guard, seal, scripts, references into the two templates
//   npm run instruction:element -- element <dir> [--dry]         the same for one element of the node: the common part + its own sections
//   npm run instruction:element -- core [--dry]                  910-1: the core's copies of the shared skills from their one source
// The templates are the workshop clones (`npm run template -- clone <custom|native>`). 915 (Roma 3849): the root template is retired —
// root is born from the custom template and gets its instruction like every element (`element <dir>`). Sections 1–10 are sealed: they change only by the owner's word, here in element-instruction.src.md.
import { readFileSync, writeFileSync, existsSync, readdirSync, copyFileSync, statSync, mkdirSync, rmSync } from 'node:fs'
import { execSync } from 'node:child_process'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const core = path.resolve(here, '../../..')
// Each repository the instruction is written into, with the variant it gets. There are two variants, custom and native — no element
// has a variant of its own (734-1).
const TEMPLATES = {
  custom: { variant: 'custom', dir: path.join(core, 'data', 'workshop', 'fractera-custom-item-starter') },
  native: { variant: 'native', dir: path.join(core, 'data', 'workshop', 'fractera-native-item-starter') },
}
const { isOwnTree } = createRequire(import.meta.url)('../../web4-items/element-tree.cjs')
const SRC = readFileSync(path.join(here, 'element-instruction.src.md'), 'utf8').replace(/\r\n/g, '\n')
const TAGS = { custom: ['C', 'Y', 'T'], native: ['N', 'Y', 'T'] }
// Headings of the old common part (every template before 613): what is not among them in an element's CLAUDE.md is its own.
const OLD_HEADINGS = ['Process —', 'Two natures', 'On wake', 'Skills by group', 'Outbound A2A guard', 'Protocols', 'How you report']
const NEW_HEADINGS = ['1. Role and goal', '2. Where you live', '3. Your session', '4. Process', '5. On wake', '6. Protocols',
  '7. Laws everywhere', '8. Skills by group', '9. Glossary', '10. Where the details are', '11. This element', '12. Evolution']
// Where skills and documents point into CLAUDE.md by section name.
const REFS = [
  ['CLAUDE.md, «How you report»', 'CLAUDE.md, «7. Laws everywhere»'],
  ['CLAUDE.md, «On wake»', 'CLAUDE.md, «5. On wake»'],
  ['CLAUDE.md, «Two natures»', 'CLAUDE.md, «4. Process»'],
  ['CLAUDE.md`, «Two natures»', 'CLAUDE.md`, «4. Process»'],
  ['CLAUDE.md`, «Outbound A2A guard»', 'CLAUDE.md`, «6. Protocols»'],
  ['CLAUDE.md`, «Protocols»', 'CLAUDE.md`, «6. Protocols»'],
  ['CLAUDE.md, «Protocols»', 'CLAUDE.md, «6. Protocols»'],
]
const SELF_REVIEW_OLD = '- **Replacing a line beats adding a paragraph.**'
const SELF_REVIEW_NEW = '- **A rule for yourself that belongs to no skill** is an entry of `CLAUDE.md`, section 12 «Evolution»: one line\n' +
  '  `- If … — …; else …`, at most 25 words, never against sections 1–10; `npm run check:instruction` must stay green.\n' + SELF_REVIEW_OLD

// Own text of an element rewritten once on the move (a tombstone is history, not a law — federal step 612).
const OWN_REWRITE = [
  ['🪦 «Thinking never goes to OpenAI» (owner 2026-09-09) — lifted by the owner\n  2026-10-26 (node step 597-2), his words:',
    'Thinking goes to OpenAI (the owner\n  2026-10-26, node step 597-2, lifting his rule of 2026-09-09), his words:'],
]
// Skills an element has: its own in groups and vendored at the root.
function skillsOf(dir) {
  const root = path.join(dir, '.claude', 'skills')
  const out = new Set()
  if (!existsSync(root)) return out
  for (const a of readdirSync(root)) {
    if (existsSync(path.join(root, a, 'SKILL.md'))) out.add(a)
    const g = path.join(root, a, 'skills')
    if (existsSync(g)) for (const s of readdirSync(g)) if (existsSync(path.join(g, s, 'SKILL.md'))) out.add(s)
  }
  return out
}
// 879-3: the skills that travel with the instruction (`skills/<name>/` and `skills/<group>/<name>/`), as [group, name, folder]. They are
// the element's from the moment the instruction is written, so they are counted BEFORE the render: ✗ 2026-12-01 the first render left
// `repeated-work-to-scripts` out of its group's row (the skill was not in the element yet) and the element's check-skill-process refused.
// 910-1 (Roma 3484: «ты отправлял в узел сразу а про элементы писал займусь потом. Потом не наступала»): ONE source of every shared skill,
// `lib/instructions/skills/` (it lived in `element/skills` until 910-1). A `SKILL.src.md` is one text for both sides with line labels —
// `@K` the core's copy only, `@E` every element's, `@C` custom, `@N` native — and is written as `SKILL.md`: into the templates by
// `templates`/`element`, into the core's `.claude/skills/<its core name>` by `core` (the core name comes from `skill-classes.json`,
// field `source`). A plain `SKILL.md` travels to the elements as it is. Guard: `npm run check:skill-classes`.
export const SKILLS_SRC = path.join(here, '..', 'skills')
export const CLASSES_FILE = path.join(here, '..', 'skill-classes.json')
const skillFile = (p) => ['SKILL.src.md', 'SKILL.md'].find((f) => existsSync(path.join(p, f))) ?? null
const SKILL_TAGS = { core: ['K'], custom: ['E', 'C'], native: ['E', 'N'] }
/** A skill source rendered for one side: unlabeled lines everywhere, a labeled line only where its label belongs. Nothing else changes. */
export function renderSkill(text, target) {
  const tags = SKILL_TAGS[target]
  if (!tags) throw new Error(`renderSkill: target is one of ${Object.keys(SKILL_TAGS).join(', ')}`)
  return lf(text).split('\n').flatMap((l) => {
    const m = /^@([A-Z])(.*)$/.exec(l)
    return !m ? [l] : tags.includes(m[1]) ? [m[2]] : []
  }).join('\n')
}
// 999-3 (Roma 3683, 2026-12-22: «не должно быть противоречащих инструкций»): a shared skill may belong to one kind of element — `only` in
// skill-classes.json (element). A native is a service behind doors: a skill about a person's life, matters, interests or channels taught
// it to be an assistant (Geochron's sixth answer the same day), so those seven are a custom element's alone.
const onlyOf = () => { const reg = JSON.parse(readFileSync(CLASSES_FILE, 'utf8')).element ?? {}; return (name) => reg[name]?.only ?? null }
/** Does an element of this kind carry this shared skill? */
export const carriedBy = (variant) => { const only = onlyOf(); return (name) => !only(name) || only(name) === variant }
/** The shared skills as [group, name, folder] — all of them, or those one kind of element carries. */
export function travellingSkills(variant = null) {
  const all = allTravelling()
  return variant ? all.filter(([, name]) => carriedBy(variant)(name)) : all
}
function allTravelling() {
  const src = SKILLS_SRC
  const out = []
  if (!existsSync(src)) return out
  for (const a of readdirSync(src)) {
    const p = path.join(src, a)
    if (!statSync(p).isDirectory()) continue
    if (skillFile(p)) { out.push(['build-skills', a, p]); continue }
    for (const s of readdirSync(p)) if (skillFile(path.join(p, s))) out.push([a, s, path.join(p, s)])
  }
  return out
}
/** The core's copies the one source writes: [core name, source folder]. */
export function coreSources() {
  const reg = JSON.parse(readFileSync(CLASSES_FILE, 'utf8'))
  return Object.entries(reg.core).filter(([, e]) => e.source).map(([name, e]) => [name, path.join(SKILLS_SRC, e.source)])
}
/** The core's copy of one source, as it must be on disk. */
export const coreCopyOf = (folder) => renderSkill(readFileSync(path.join(folder, skillFile(folder)), 'utf8'), 'core')
/** An element's copy of one source file for a template variant. */
export const elementCopyOf = (folder, file, variant) => (file === 'SKILL.src.md' ? renderSkill(readFileSync(path.join(folder, file), 'utf8'), variant) : readFileSync(path.join(folder, file), 'utf8'))
// The common part names only the skills this element has: a missing one leaves the table row and the prose «(skill …)».
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
function onlyOwnSkills(text, have) {
  const dropped = []
  const named = new Set([...text.matchAll(/`([a-z0-9]+(?:-[a-z0-9]+)+)`/g)].map((m) => m[1]))
  for (const n of named) {
    if (have.has(n)) continue
    const row = new RegExp(', `' + esc(n) + '`( \\([^)]*\\))?(?=[,| ])', 'g')
    const prose = new RegExp(' \\(skill `' + esc(n) + '`\\)', 'g')
    const before = text
    text = text.split('\n').map((l) => (l.startsWith('| ') ? l.replace(row, '') : l)).join('\n').replace(prose, '')
    if (text !== before) dropped.push(n)
  }
  return { text, dropped }
}

// What the instruction of this element may name: its own skills and the shared ones its kind carries.
const haveOf = (dir, variant) => new Set([...skillsOf(dir)].filter(carriedBy(variant)).concat(travellingSkills(variant).map(([, n]) => n)))

const lf = (s) => s.replace(/\r\n/g, '\n')
const LOCK = ['check-two-places.mjs', 'check-two-places.test.mjs']
/** 1036-3: the module that counts the moment of a calendar entry is one for the whole node; an element keeps it beside its calendar. */
const MOMENT = [['lib/node/moment.cjs', 'lib/cron/moment.cjs'], ['lib/node/moment.test.mjs', 'lib/cron/moment.test.mjs']]
const arg =(k) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : null }

export function render(variant, own = null) {
  const tags = TAGS[variant]
  const out = []
  for (const line of SRC.split('\n')) {
    // `@C+Y` (node step 752): a line of both labels — a custom element with `npm run need`; one label stays the common case.
    const m = /^@([A-Z])(?:\+([A-Z]))?(.*)$/.exec(line)
    if (!m) { out.push(line); continue }
    if (m[1] === 'T' && own !== null) continue
    if (tags.includes(m[1]) && (!m[2] || tags.includes(m[2]))) out.push(m[3])
  }
  let text = out.join('\n')
  if (own !== null) text = text.replace('## 11. This element\n\n', `## 11. This element\n\n${own.trim()}\n\n`)
  return text.replace(/\n{3,}/g, '\n\n').trimEnd() + '\n'
}

// The element's own sections: every `## ` section of its CLAUDE.md that is not one of the old (or new) common headings; demoted to `###`.
export function ownOf(text) {
  text = lf(text)
  const parts = text.split(/\n(?=## )/)
  const known = (h) => [...OLD_HEADINGS, ...NEW_HEADINGS].some((k) => h.startsWith(k))
  const own = []
  for (const b of parts) {
    if (!b.startsWith('## ')) continue
    const h = b.slice(3, b.indexOf('\n') < 0 ? undefined : b.indexOf('\n')).trim()
    if (h.startsWith('11. This element')) { own.push(b.split('\n').slice(1).join('\n').trim()); continue }
    if (known(h)) continue
    own.push(b.replace(/^## /, '### ').replace(/<!-- PROOF[^\n]*-->\n?/g, '').trim())
  }
  return own.filter((s) => s && !s.startsWith('(Nothing yet.')).join('\n\n')
}

export function variantOf(dir) {
  const t = existsSync(path.join(dir, 'CLAUDE.md')) ? readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8') : ''
  if (/You are a custom element/.test(t)) return 'custom'
  if (/You are a native element/.test(t)) return 'native'
  const props = path.join(dir, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json')
  const type = existsSync(props) ? JSON.parse(readFileSync(props, 'utf8')).elementType : null
  return type === 'native' ? 'native' : 'custom'
}

const names = (text) => new Set([...lf(text).matchAll(/`([^`\n]+)`/g)].map((m) => m[1]))
const modeTexts = (dir) => {
  const d = path.join(dir, '.claude', 'modes')
  return existsSync(d) ? readdirSync(d).map((f) => readFileSync(path.join(d, f), 'utf8')).join('\n') : ''
}
// Names the old text had that the new one drops on purpose, with the reason (613-description.md, «what did not go in»).
// 910-2 (Roma 3478, 3484, 3486; card 90815c28 «всё убирай»): one session — no work.md, no workspace or messenger group; the H2A media rule
// lives in `telegram-channel`; a2a, f2f and H2H are not a custom element's.
const DROPPED = new Set(['.claude/modes/work.md', 'use-h2a', 'use-h2h', 'use-a2a', 'order-summary', 'workspace-skills', 'use-f2f'])
// 3683 (Roma, 2026-12-22): a native has no product quiz (CLAUDE.md §3 of the core, his 682) — its instruction names it no more.
// 999-3: the seven skills of a person's life and matters left it too, with the command of the interests.
const DROPPED_BY = { native: new Set(['product-quiz', 'shape-the-need', 'proactivity', 'own-agents', 'content-factory', 'automate-a-case',
  'fractera-vs-anthropic', 'helpful-links', 'npm run interests', 'npm run memory -- remember']) }

// 1038-10: the native starter of the new tree writes its own instruction, skills and guards: one text for every native, held by its own seal, taken
// whole with its update. This generator would lay the old ones over them. What it still brings there is the one file the whole node holds
// byte for byte, the moment of a calendar entry (proofs-by-zone.mjs refuses another one).
function patchOwnTree(dir, dry) {
  const [from, to] = MOMENT[0], want = readFileSync(path.join(core, from), 'utf8'), file = path.join(dir, to)
  if (!existsSync(file) || readFileSync(file, 'utf8') === want) return []
  if (!dry) writeFileSync(file, want)
  return [to]
}

function coverage() {
  let missing = 0
  for (const [name, { variant, dir }] of Object.entries(TEMPLATES)) {
    if (isOwnTree(dir)) { console.log(`${name} (${variant}): the new tree, its instruction is its own (npm run check:instruction there)`); continue }
    const old = execSync('git show HEAD:CLAUDE.md', { cwd: dir, encoding: 'utf8' })
    let fresh = render(variant)
    if (arg('--drop')) fresh = fresh.split('`' + arg('--drop') + '`').join('')
    const have = lf(fresh) + '\n' + modeTexts(dir)
    const lost = [...names(old)].filter((n) => !DROPPED.has(n) && !DROPPED_BY[variant]?.has(n) && !have.includes('`' + n + '`'))
    console.log(`${name} (${variant}): names in the old CLAUDE.md ${names(old).size}, lost ${lost.length}${lost.length ? ' — ' + lost.join(' · ') : ''}`)
    console.log(`${name} (${variant}): ${lf(old).length} → ${fresh.length} characters`)
    missing += lost.length
  }
  console.log(missing ? '===COVERAGE_FAIL===' : '===COVERAGE_OK===')
  process.exitCode = missing ? 1 : 0
}

function patchRepo(dir, text, seal, dry, variant) {
  const changed = []
  const put = (rel, content) => {
    const p = path.join(dir, rel)
    const before = existsSync(p) ? readFileSync(p, 'utf8') : null
    if (before !== null && lf(before) === lf(content)) return
    changed.push(rel)
    if (!dry) writeFileSync(p, content)
  }
  put('CLAUDE.md', text)
  // 862-6 (Roma, Telegram 1514/1522): a skill every element must hold the same way — one text here, written into Build skills of every
  // template and element, so the copies never drift (`templates --dry` says «nothing to change» when they agree).
  // 879-2: a folder of `skills/` with its own SKILL.md is a skill of Build skills (`use-marketplace`); a folder without one is a group
  // (a plugin of `.claude/skills/`) — `skills/<group>/<name>/` goes to `.claude/skills/<group>/skills/<name>/`. The law of repeated work
  // lives in `own-service-props-skills`, on in every mode: a repeat shows in the working process, the pipeline is built in the build one.
  // 999-3: a skill of the other kind leaves this one whole, its folder with it
  for (const [group, name] of travellingSkills().filter(([, n]) => !carriedBy(variant)(n))) {
    const rel = path.join('.claude', 'skills', group, 'skills', name)
    if (!existsSync(path.join(dir, rel))) continue
    changed.push(`${rel} — removed`)
    if (!dry) rmSync(path.join(dir, rel), { recursive: true })
  }
  for (const [group, name, from] of travellingSkills(variant)) {
    for (const f of readdirSync(from)) {
      if (!statSync(path.join(from, f)).isFile()) continue
      // 910-1: a labeled source lands as the element's SKILL.md of this variant
      const rel = path.join('.claude', 'skills', group, 'skills', name, f === 'SKILL.src.md' ? 'SKILL.md' : f)
      if (!dry) mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true })
      put(rel, elementCopyOf(from, f, variant))
    }
    // 879-3: a Build skill names itself in the `| build-skills |` row of `.claude/modes/build.md` (that row is the element's file, not the
    // instruction's): its words come from `skills/<name>.row` beside its folder. ✗ 2026-12-01 auth had use-marketplace (862-6) and no row
    // for it, and its check-skill-process stopped the rollout. A group skill's row is the instruction's own table — rendered above.
    const rowFile = path.join(SKILLS_SRC, `${name}.row`)
    const modes = path.join(dir, '.claude', 'modes', 'build.md')
    if (group === 'build-skills' && existsSync(rowFile) && existsSync(modes)) {
      const t = readFileSync(modes, 'utf8')
      const fixed = t.replace(/^(\| build-skills \|.*?)\s*\|[ \t]*$/m, (row, head) => row.includes('`' + name + '`') ? row : `${head}, ${readFileSync(rowFile, 'utf8').trim()} |`)
      if (fixed !== t) put(path.join('.claude', 'modes', 'build.md'), fixed)
    }
  }
  put('scripts/check-instruction.mjs', readFileSync(path.join(here, 'check-instruction.mjs'), 'utf8'))
  put('scripts/instruction.seal', seal)
  // 1036-1 (Roma 5905, 5939): the lock on the two places goes with the law it holds — one file for the core and every element, byte for byte
  for (const f of LOCK) put(`scripts/${f}`, readFileSync(path.join(core, 'scripts', f), 'utf8'))
  if (existsSync(path.join(dir, 'lib', 'cron'))) for (const [from, to] of MOMENT) put(to, readFileSync(path.join(core, from), 'utf8'))
  // The modes guard knows the new headings of CLAUDE.md.
  const modes = path.join(dir, 'scripts', 'check-instruction-modes.mjs')
  if (existsSync(modes)) {
    const t = readFileSync(modes, 'utf8')
    const line = `  'CLAUDE.md': [${NEW_HEADINGS.filter((h) => !h.startsWith('11.')).map((h) => `'${h}'`).join(', ')}],`
    put('scripts/check-instruction-modes.mjs', t.replace(/^ {2}'CLAUDE\.md': \[[^\n]*\],$/m, line))
  }
  // package.json: the scripts and the prebuild steps.
  const pkgPath = path.join(dir, 'package.json')
  let pkg = readFileSync(pkgPath, 'utf8')
  if (!pkg.includes('"check:instruction"')) pkg = pkg.replace(/("scripts"\s*:\s*\{\s*\n)(\s*)/, `$1$2"check:instruction": "node scripts/check-instruction.mjs",\n$2`)
  if (!/prebuild"[^\n]*check-instruction\.mjs/.test(pkg)) pkg = pkg.replace(/("prebuild"\s*:\s*"[^"\n]*)"/, '$1 && node scripts/check-instruction.mjs"')
  if (!pkg.includes('"check:two-places"')) pkg = pkg.replace(/("scripts"\s*:\s*\{\s*\n)(\s*)/, `$1$2"check:two-places": "node scripts/${LOCK[0]}",\n$2`)
  for (const f of LOCK) if (!new RegExp(`prebuild"[^\\n]*${esc(f)}`).test(pkg)) pkg = pkg.replace(/("prebuild"\s*:\s*"[^"\n]*)"/, `$1 && node scripts/${f}"`)
  put('package.json', pkg)
  // References into CLAUDE.md by section name, and the review skill's line about section 12.
  const files = execSync('git ls-files "*.md" "*.mjs" "*.cjs" "*.ts"', { cwd: dir, encoding: 'utf8' }).split('\n').filter(Boolean)
    .filter((f) => !f.startsWith('node_modules/') && f !== 'CLAUDE.md' && !f.startsWith('study/'))
  for (const f of files) {
    const p = path.join(dir, f)
    if (!existsSync(p) || statSync(p).size > 400000) continue
    let t = readFileSync(p, 'utf8')
    const before = t
    for (const [a, b] of REFS) t = t.split(a).join(b)
    if (f.endsWith('self-review/SKILL.md') && !t.includes('section 12 «Evolution»')) t = t.replace(SELF_REVIEW_OLD, SELF_REVIEW_NEW)
    if (t !== before) put(f, t)
  }
  return changed
}

function sealOf(text) {
  const lines = lf(text).split('\n')
  const own = lines.findIndex((l) => l.startsWith('## 11. This element'))
  const evo = lines.findIndex((l) => l.startsWith('## 12. Evolution'))
  const at = lines.findIndex((l, i) => i > evo && l.trim() === 'Entries:')
  const fixed = [...lines.slice(0, own), ...lines.slice(evo, at + 1)].join('\n')
  return execSync('node -e "process.stdout.write(require(\'crypto\').createHash(\'sha256\').update(require(\'fs\').readFileSync(0)).digest(\'hex\'))"', { input: fixed, encoding: 'utf8' }) + '\n'
}

// The command line runs only when this file is started itself — verify-elements.mjs imports ownOf from it.
const cmd = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) ? process.argv[2] : 'imported'
if (cmd === 'imported') { /* used as a module */ }
else if (cmd === 'render') process.stdout.write(render(process.argv[3]))
else if (cmd === 'coverage') coverage()
else if (cmd === 'templates') {
  // 890 (Roma 2726: «распространяем изменения только на рому … никакие другие элементы не надо … переделывать»): --only <name> writes
  // one template and leaves the others (root is an element of the node) untouched.
  const only = arg('--only')
  if (only && !TEMPLATES[only]) { console.error(`--only: one of ${Object.keys(TEMPLATES).join(', ')}`); process.exit(1) }
  for (const [name, { variant, dir }] of Object.entries(TEMPLATES)) {
    if (only && name !== only) continue
    if (isOwnTree(dir)) { console.log(`${name} (${variant}, the new tree: its instruction is its own): ${patchOwnTree(dir, process.argv.includes('--dry')).join(', ') || 'nothing to change'}`); continue }
    // 906 (✗ caught 2026-12-03 before a release: root would name «original-ideas», a skill only the custom template carries — the very
    // fault that failed 1.3.18 on both servers): a template's instruction names only the skills that template has, as an element's does
    const fit = onlyOwnSkills(render(variant), haveOf(dir, variant))
    const text = fit.text
    console.log(`${name} (${variant}): ${patchRepo(dir, text, sealOf(text), process.argv.includes('--dry'), variant).join(', ') || 'nothing to change'}`)
    if (fit.dropped.length) console.log(`  not in this template, left out: ${fit.dropped.join(', ')}`)
  }
} else if (cmd === 'element') {
  const dir = path.resolve(process.argv[3])
  if (isOwnTree(dir)) { console.log(`${path.basename(dir)} (the new tree: its instruction comes with the starter): ${patchOwnTree(dir, process.argv.includes('--dry')).join(', ') || 'nothing to change'}`); process.exit(0) }
  const variant = variantOf(dir)
  let own = ownOf(readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'))
  for (const [a, b] of OWN_REWRITE) own = own.split(a).join(b)
  // the text speaks of `npm run need` (every template since 822): an older element takes the template first, its text comes with it
  if (!existsSync(path.join(dir, '.claude', 'skills', 'own-service-props-skills', 'skills', 'need-capability', 'SKILL.md'))) {
    console.log(`===ELEMENT_TOO_OLD=== ${path.basename(dir)}: no skill need-capability — its agent takes the template first (npm run template -- offer)`)
    process.exit(1)
  }
  const fit = onlyOwnSkills(render(variant, own || '(Nothing yet. What only this element does, and the laws of it, are written here by its agent in the build process.)'), haveOf(dir, variant))
  const changed = patchRepo(dir, fit.text, sealOf(fit.text), process.argv.includes('--dry'), variant)
  console.log(`${path.basename(dir)} (${variant}, own ${own.length} characters): ${changed.join(', ') || 'nothing to change'}`)
  if (fit.dropped.length) console.log(`  not in this element, left out: ${fit.dropped.join(', ')}`)
} else if (cmd === 'core') {
  // 910-1: the core's copies of the shared skills that have one source (`skill-classes.json` → `source`)
  const dry = process.argv.includes('--dry')
  const changed = []
  for (const [name, folder] of coreSources()) {
    const rel = path.join('.claude', 'skills', name, 'SKILL.md')
    const want = coreCopyOf(folder)
    const have = existsSync(path.join(core, rel)) ? lf(readFileSync(path.join(core, rel), 'utf8')) : null
    if (have === want) continue
    changed.push(rel)
    if (!dry) { mkdirSync(path.dirname(path.join(core, rel)), { recursive: true }); writeFileSync(path.join(core, rel), want) }
  }
  console.log(`core: ${changed.join(', ') || 'nothing to change'}${dry && changed.length ? ' (dry)' : ''}`)
} else console.log('usage: render | coverage | templates | element <dir> | core [--dry]')
