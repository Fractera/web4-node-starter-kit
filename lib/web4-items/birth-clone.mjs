// THE BIRTH OF AN ELEMENT FROM A TEMPLATE TAG — ONE SOURCE (node step 915-1). Two callers: `scripts/item-birth.mjs` (the person's
// «Create», `npm run create`) and `scripts/services-install.mjs` (an element the fork's registry names with `birth: "item-template"` —
// root since 915, Roma 3849: «больше у нас не будет четырёх стартовых шаблонов … root … заменяем его стандартным кастомным шаблоном»).
// Both clone the pinned tag, cut the template's history, stamp the passport and start the element's own history with one commit
// «born from <template> <tag>» — so a born element is the same thing whichever door it came through.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { machineArgs } from '../deploy/git-identity.mjs'

function git(args, cwd) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true })
  return { rc: r.status ?? 1, out: `${r.stdout ?? ''}${r.stderr ?? ''}` }
}
const last = (out) => out.trim().split('\n').slice(-1)[0]

/**
 * The template's history goes and the newborn's own git begins at that very moment (core step 1038-12). ✗ 30 December 2026, fractera.ai: between the
 * cut and the first commit the folder lay inside the node's repository, which leaves WEB4-ITEMS out; the starter's own check asked git for the files, got an
 * empty list with no error, and Fractera 1.3.51 bore no native element at all.
 * @param {string} dir @returns {{ ok: boolean, reason?: string }}
 */
export function ownGit(dir) {
  rmSync(join(dir, '.git'), { recursive: true, force: true })
  const r = git(['init', '--quiet', '-b', 'main'], dir)
  return r.rc === 0 ? { ok: true } : { ok: false, reason: `git init: ${last(r.out)}` }
}

/** Clone `template.repo` at `template.version` (depth 1) into `dir` and cut its history. @returns {{ok: boolean, reason?: string}} */
export function cloneTemplate(template, dir, cwd) {
  const c = git(['clone', '--quiet', '--depth', '1', '--branch', template.version, template.repo, dir], cwd)
  return c.rc === 0 ? ownGit(dir) : { ok: false, reason: `the template was not cloned: ${last(c.out)}` }
}

/** The passport file of a folder (the folder layout since template v0.3.71, the old root file before). */
export function passportFile(dir) {
  const folder = join(dir, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json')
  if (existsSync(folder)) return folder
  const flat = join(dir, 'OWN-SERVICE-PROPS.json')
  return existsSync(flat) ? flat : null
}

/** The passport gets the element's id, name and its first words about itself. @returns the passport object written, or null. */
export function stampPassport(dir, { id, name, words }) {
  const file = passportFile(dir)
  if (!file) return null
  const props = JSON.parse(readFileSync(file, 'utf8'))
  props.id = id
  props.name = name || id
  if (file.endsWith(join('OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'))) props.shortDescription = words
  else props.summary = words
  writeFileSync(file, JSON.stringify(props, null, 2) + '\n', 'utf8')
  return props
}

const STARTER = /^I am the starter: .*$/m

/**
 * A newborn of the new tree says who it is (core step 1038-10). The common instruction is the same in every native, so its name, its first words and the core's
 * starting vector stand in `own/INSTRUCTION.md`; the starter's sentence about itself goes, or the newborn's own check refuses its first build.
 * 🔒 All that the core writes there is PRIVATE (1038-12): the site of a native prints this file for everybody, and the vector keeps the person's words as they
 * were said, in their language. Between the two marks the starter (v0.2.2 on) prints nothing and judges nothing.
 * @param {string} dir @param {{ name: string, words: string, vector?: string | null }} o @returns {{ ok: boolean, reason?: string }}
 */
export function writeWho(dir, { name, words, vector = null }) {
  const file = join(dir, 'own', 'INSTRUCTION.md')
  const text = existsSync(file) ? readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : ''
  if (!STARTER.test(text)) return { ok: false, reason: 'own/INSTRUCTION.md of the starter has no sentence “I am the starter: …”: there is no place for who this element is' }
  const plain = (s) => String(s).replace(/<!--|-->/g, '')
  const who = [
    'I am a native element that was just born. What I do and for whom is written here by my agent, together with my architect.', '',
    '<!-- private -->', '### From the core', '',
    "Written by the core's main agent at your birth. Your site prints nothing that stands between these two marks. Say above, in English and in your own words, who you are; then this part can go.", '',
    `Your name is “${plain(name)}”. ${plain(words)}`, ...(vector ? ['', plain(vector)] : []),
    '<!-- /private -->',
  ].join('\n')
  writeFileSync(file, text.replace(STARTER, () => who), 'utf8')
  // the starter's own check of the instruction says what a word of ours breaks: a road, a file of code, a skill that is not there
  const r = spawnSync(process.execPath, ['scripts/check-instruction.mjs'], { cwd: dir, encoding: 'utf8', windowsHide: true })
  return r.status === 0 ? { ok: true } : { ok: false, reason: `the words of the birth do not fit the element's instruction: ${`${r.stdout ?? ''}${r.stderr ?? ''}`.trim().split('\n').slice(-6).join(' | ').slice(0, 600)}` }
}

/**
 * The project's look laid into a newborn, when the newborn can wear it (core step 1038-10). ✗ 2026-12-30, a rehearsal: the starter of the new tree checks that
 * every word of its pages can be read, six pairs of the project's colours were too pale, and the newborn's first build was red with nobody at fault in
 * the element. Its own check is asked at once; a red one gives the starter's look back.
 * @param {string} dir @param {object} config the project's DESIGN-CONFIG @returns {{ ok: boolean, reason?: string }}
 */
export function wearLook(dir, config) {
  const file = join(dir, 'DESIGN-CONFIG', 'design-config.json'), check = join(dir, 'scripts', 'check-contrast.mjs')
  const had = existsSync(file) ? readFileSync(file, 'utf8') : null
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, JSON.stringify(config, null, 2) + '\n', 'utf8')
  if (had === null || !existsSync(check)) return { ok: true }
  const r = spawnSync(process.execPath, [check], { cwd: dir, encoding: 'utf8', windowsHide: true })
  if (r.status === 0) return { ok: true }
  writeFileSync(file, had, 'utf8')
  return { ok: false, reason: (`${r.stdout ?? ''}${r.stderr ?? ''}`.trim().split('\n').map((l) => l.replace(/^\s*✗\s*/, '')).filter((l) => l && !l.startsWith('===')).slice(0, 3).join('; ') || 'its check of contrast is red').slice(0, 300) }
}

/** The element's own history: `git init -b main`, everything added, one commit signed by the machine. */
export function firstCommit(dir, message) {
  for (const step of [['init', '--quiet', '-b', 'main'], ['add', '-A'], [...machineArgs(), 'commit', '--quiet', '-m', message]]) {
    const r = git(step, dir)
    if (r.rc !== 0) return { ok: false, reason: `git ${step.filter((a) => !a.startsWith('user.') && a !== '-c').join(' ')}: ${last(r.out)}` }
  }
  return { ok: true, commit: git(['rev-parse', '--short', 'HEAD'], dir).out.trim() }
}

/** The first commit's words — and back: what a born folder says about where it came from. */
export const bornMessage = (from, version) => `born from ${from} ${version}`
/** `git log --reverse --format=%s` of a folder → where it was born from, or null (not born by a template, or git could not read it). */
// The repository's name from its origin: a URL, an ssh address or a local path on any system (Windows has backslashes).
export const repoName = (origin) => String(origin ?? '').trim().match(/[\\/:]([^\\/:]+?)(\.git)?[\\/]?$/)?.[1] || 'template'

export function bornFromFirstCommit(log) {
  const m = String(log ?? '').split('\n')[0]?.match(/^born from (\S+) (v\d+\.\d+\.\d+)$/)
  return m ? { from: m[1], version: m[2] } : null
}

/**
 * The whole birth from a template tag, for a caller with nothing else to add between the clone and the first commit (the installer).
 * `scripts/item-birth.mjs` calls the three steps itself: it writes the starting vector, the look and the links in between.
 */
export function bornFromTemplate({ template, dir, cwd, id, name, words }) {
  const cloned = cloneTemplate(template, dir, cwd)
  if (!cloned.ok) return cloned
  if (!stampPassport(dir, { id, name, words })) return { ok: false, reason: 'the template has no passport (OWN-SERVICE-PROPS/)' }
  const committed = firstCommit(dir, bornMessage(template.from, template.version))
  if (!committed.ok) return committed
  return { ok: true, commit: committed.commit, born: { from: template.from, version: template.version, at: new Date().toISOString() } }
}

/**
 * 915-2: what the installer does with an element the fork's registry BEARS (`birth: "item-template"`) and this node has not marked born.
 * No folder — it is born here from the custom pin (`templateFile`). A live folder from before — it only becomes born from where it came:
 * its first commit «born from …», else its origin's repository at its last tag; its files are never touched.
 * `readGit(args)` runs git inside the element's folder (the installer passes its wall-aware runner).
 * @returns {{ ok: true, action: 'born' | 'migrated', born: object, commit?: string } | { ok: false, reason: string }}
 */
export function bearOrMigrate({ entry, dir, cwd, templateFile, readGit }) {
  if (!existsSync(join(dir, '.git'))) {
    if (existsSync(dir) && readdirSync(dir).length) return { ok: false, reason: `the folder ${dir} exists without git — a birth never writes over someone's files; move it away and repeat` }
    const template = JSON.parse(readFileSync(templateFile, 'utf8'))
    mkdirSync(dirname(dir), { recursive: true })
    const day = new Date().toISOString().slice(0, 10)
    const b = bornFromTemplate({ template, dir, cwd, id: entry.id, name: entry.id, words: `WEB4 element ${entry.id}, born from ${template.from} ${template.version} at the node's install on ${day}. Its capabilities are written by its agent from Settings → Capabilities description.` })
    if (!b.ok) {
      rmSync(dir, { recursive: true, force: true })
      return { ok: false, reason: `the birth from ${template.from} ${template.version}: ${b.reason}` }
    }
    return { ok: true, action: 'born', born: b.born, commit: b.commit }
  }
  const was = bornFromFirstCommit(readGit(['log', '--reverse', '--format=%s']))
  const origin = String(readGit(['remote', 'get-url', 'origin']) ?? '').trim()
  const from = was?.from ?? repoName(origin)
  const version = was?.version ?? (String(readGit(['describe', '--tags', '--abbrev=0', 'HEAD']) ?? '').trim() || entry.version)
  return { ok: true, action: 'migrated', born: { from, version, at: new Date().toISOString(), ...(was ? {} : { migrated: '915' }) } }
}
