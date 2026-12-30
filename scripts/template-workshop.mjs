// AN ELEMENT OF FRACTERA TAKES A TEMPLATE IN THE WORKSHOP (core step 1036-10): `npm run template -- rollout <kind> <vX.Y.Z> --since <tag>`.
// An element goes out to every node, so its tests run in other places of the planet first (1036-2). Its clone in `data/workshop` is brought to what
// GitHub has, takes the files, the instruction, the new steps of the prebuild and the guard's first debt, is committed, and is proven whole:
// every step of its prebuild, its tests in four zones, its days on the stand. Only a proven commit gets a tag, through the lock, and its pin.
// The live folder is not touched: it takes the tag as on any node, `npm run services:install -- --only <id>`.
//   --dry   everything but the tag, the push and the pin: the commit waits in the clone and the next run without --dry lets it out
import { machineArgs } from '../lib/deploy/git-identity.mjs'
import { stepLines } from '../lib/deploy/prebuild-list.mjs'
import { execFileSync, spawn } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, delimiter, join } from 'node:path'
import { createRequire } from 'node:module'
import { changedSince, FACE, layer } from '../lib/web4-items/template-files.mjs'

const { isOwnTree } = createRequire(import.meta.url)('../lib/web4-items/element-tree.cjs')

const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_(DIR|WORK_TREE|INDEX_FILE|PREFIX|COMMON_DIR)$/.test(k)))
const git = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { env: clean, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, maxBuffer: 64 * 1024 * 1024 }).trim()
const ask = (dir, ...a) => { try { return git(dir, ...a) } catch { return null } }
const list = (t) => String(t ?? '').split('\n').filter(Boolean)
/** Words of the project itself: a commit of them alone rides with any release. */
const words = (p) => FACE.some((r) => r.test(p)) || p.startsWith('development-docs/')

const TREE = '.claude/skills/build-skills/skills/use-element-tree/tree-manifest.json', GUARD = 'scripts/check-two-places.mjs'
/** Written by a generator from the element's own text and tree: a merge of a seal, one line of a hash, is a conflict in every element. */
const MADE = ['CLAUDE.md', 'scripts/instruction.seal', TREE]

/** The clone of an element: its folder is named by its repository. */
export const cloneOf = (root, repo) => join(root, 'data', 'workshop', basename(String(repo)).replace(/\.git$/, ''))

/**
 * The clone stands on main, holds everything GitHub's main holds, and the element's pin is behind it. Nothing of anybody is thrown away: what
 * cannot be brought together by itself is a refusal in words.
 * @returns {{ refused?: string, own: string[] }} `own` — commits after the pin that change more than words
 */
export function bring(dir, repo, pin, mark) {
  if (!existsSync(join(dir, '.git'))) git(join(dir, '..'), 'clone', '--quiet', repo, dir)
  git(dir, 'fetch', '--quiet', '--tags', 'origin')
  const dirty = list(ask(dir, 'status', '--porcelain'))
  if (dirty.length) return { own: [], refused: `its clone holds something not committed: ${dirty.slice(0, 4).map((l) => l.trim()).join(', ')}` }
  const inside = (a, b) => ask(dir, 'merge-base', '--is-ancestor', a, b) !== null
  if (ask(dir, 'symbolic-ref', '-q', '--short', 'HEAD') !== 'main') {
    if (ask(dir, 'rev-parse', '-q', '--verify', 'refs/heads/main') === null || inside('main', 'HEAD')) git(dir, 'checkout', '-q', '-B', 'main')
    else if (inside('HEAD', 'main')) git(dir, 'checkout', '-q', 'main')
    else return { own: [], refused: 'its clone stands apart from its own main: bring them together by hand' }
  }
  if (!inside('origin/main', 'HEAD')) {
    if (inside('HEAD', 'origin/main')) git(dir, 'merge', '-q', '--ff-only', 'origin/main')
    else if (ask(dir, ...machineArgs(), 'rebase', '-q', 'origin/main') === null) { ask(dir, 'rebase', '--abort'); return { own: [], refused: 'its commits here and on GitHub touch the same lines: bring them together by hand' } }
  }
  if (!inside(pin, 'HEAD')) return { own: [], refused: `its pin ${pin} is not behind its main` }
  const own = list(git(dir, 'log', '--format=%h %s', `${pin}..HEAD`)).filter((l) => !l.endsWith(mark) && !list(git(dir, 'show', '--format=', '--name-only', l.split(' ')[0])).every(words)).map((l) => l.split(' ')[0])
  return { own }
}

/** A script beside the element's files → what it said when it failed, or null. */
const node = (dir, ...args) => { try { execFileSync(process.execPath, args, { cwd: dir, env: clean, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, maxBuffer: 64 * 1024 * 1024 }); return null } catch (e) { return String(e.stderr || e.stdout || e.message).trim().split('\n').pop() } }

/**
 * A clone that `bring` made ready takes the template and is committed: the texts of the core's generator, the files, the texts once more (a new
 * skill gets its row), what the template dropped, the element's own snapshot of its tree, the first debt of the guard. A refusal leaves it as it was;
 * a file whose merge conflicts stays as the element has it and is named, the rest is committed: a hand brings that one change in.
 * @param {string} root the core @param {string} dir the clone @param {{ lay: ReturnType<typeof layer>, drop: string[], message: string }} o
 * @returns {{ refused?: string, files: string[], got?: ReturnType<ReturnType<typeof layer>> }}
 */
export function dress(root, dir, { lay, drop, message }) {
  const build = join(root, 'lib', 'instructions', 'element', 'build.mjs'), refused = (why) => { git(dir, 'add', '-A'); git(dir, 'reset', '-q', '--hard'); return { refused: why, files: [] } }
  const texts = () => (existsSync(build) && existsSync(join(dir, 'CLAUDE.md')) ? node(root, build, 'element', dir) : null)
  const early = texts()
  if (early) return refused(`the instruction: ${early}`)
  const got = lay(dir)
  if (got.refused) return refused(got.refused)
  const late = texts()
  if (late) return refused(`the instruction: ${late}`)
  for (const p of drop) if (list(ask(dir, 'ls-files', '--', p)).length) git(dir, 'rm', '-r', '-q', '-f', '--', p)
  git(dir, 'add', '-A')
  // the snapshot is read from git: the element's own tree with everything that came
  const tree = existsSync(join(dir, 'scripts', 'tree-manifest.mjs')) ? node(dir, 'scripts/tree-manifest.mjs') : null
  if (tree) return refused(`the snapshot of its tree: ${tree}`)
  // the guard of two places comes with the lines the element had before it: HEAD still stands without the guard, so git tells them apart
  const debt = ask(dir, 'cat-file', '-e', `HEAD:${GUARD}`) === null && existsSync(join(dir, GUARD)) ? node(dir, GUARD, '--adopt') : null
  if (debt) return refused(`check:two-places --adopt: ${debt}`)
  git(dir, 'add', '-A')
  const files = list(git(dir, 'diff', '--cached', '--name-only', 'HEAD'))
  if (files.length) git(dir, 'commit', '-q', '-m', message)
  return { files, got }
}

/** One program of the element → { rc, out }; its log grows meanwhile. */
const run = (dir, log, cmd, args, shell = false) => new Promise((done) => {
  const path = Object.keys(clean).find((k) => k.toUpperCase() === 'PATH') ?? 'PATH'
  const c = spawn(cmd, args, { cwd: dir, shell, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...clean, [path]: `${join(dir, 'node_modules', '.bin')}${delimiter}${clean[path] ?? ''}` } })
  let out = ''
  for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { out += d; appendFileSync(log, d) })
  c.on('error', (e) => done({ rc: 1, out: e.message }))
  c.on('close', (rc) => done({ rc: rc ?? 1, out }))
})

/** What the element runs on: `npm ci` once for a lock file, said by a mark beside the modules. */
async function modules(dir, log) {
  const mark = join(dir, 'node_modules', '.workshop-lock'), want = ask(dir, 'rev-parse', 'HEAD:package-lock.json')
  if (!want || (existsSync(mark) && readFileSync(mark, 'utf8') === want)) return null
  const r = await run(dir, log, 'npm', ['ci', '--no-audit', '--no-fund'], true)
  if (r.rc) return `npm ci: ${r.out.trim().split('\n').slice(-2).join(' | ').slice(0, 300)}`
  mkdirSync(join(dir, 'node_modules'), { recursive: true })
  writeFileSync(mark, want)
  return null
}

/** Every step of the prebuild in its order: all the red ones are named at once, a second round for each fault costs an hour on thirteen elements. */
async function prebuild(dir, log) {
  const steps = await stepLines(dir, JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).scripts?.prebuild), red = []
  for (const s of steps) {
    appendFileSync(log, `\n--- ${s}\n`)
    const r = await run(dir, log, s, [], true)
    if (r.rc) red.push(`${s.replace(/^node /, '')}: ${r.out.trim().split('\n').slice(-3).join(' | ').slice(0, 400)}`)
  }
  const moved = list(ask(dir, 'status', '--porcelain'))
  if (!red.length && moved.length) red.push(`its prebuild writes files the commit does not hold: ${moved.map((l) => l.trim()).join(', ')}`)
  return { steps: steps.length, red }
}

/**
 * @param {{ root: string, kind: string, version: string, shop: string, templates: string[], services: any[], flag: (n: string) => string | null, has: (n: string) => boolean,
 *   own?: boolean, paths: string[], dry: boolean, nextPatch: (v: string) => string | null, push: (dir: string, repo: string, tag: string) => void, pin: (pins: [string, string, string][]) => string, zones?: string }} o
 * @returns {Promise<number>} the exit code
 */
export async function rolloutInWorkshop({ root, kind, version, own = false, shop, templates, services, flag, has, paths, dry, nextPatch, push, pin, zones = join(root, 'scripts', 'proofs-by-zone.mjs') }) {
  const names = (n) => new Set(String(flag(n) ?? '').split(',').map((s) => s.trim()).filter(Boolean))
  const since = flag('--since'), only = names('--elements'), skip = names('--skip'), withOwn = names('--with-own-commits'), mark = `(template ${kind} ${version})`
  if (!since && !paths.length) { console.log('===TEMPLATE_USAGE=== rollout <kind> <vX.Y.Z> --since <the tag the elements were rolled from> [<path…>] [--elements a,b] [--with-own-commits a,b] [--dry]'); return 1 }
  if (since && ask(shop, 'rev-parse', `${since}^{commit}`) === null) { console.log(`===TEMPLATE_FAIL=== the workshop has no tag ${since}`); return 1 }
  const change = since ? changedSince(shop, since, version) : { take: [], drop: [] }
  const take = (paths.length ? paths : change.take).filter((p) => own || !MADE.includes(p)), drop = [...(paths.length ? [] : change.drop), ...names('--remove')]
  const lay = layer({ shop, version, paths: take, mergeBase: flag('--merge-base') ?? since, leaveConflicts: true, prebuild: true, leaveAbsent: !paths.length })
  const message = flag('--message') ?? `files of the ${kind} template ${version}`, norm = (u) => String(u ?? '').replace(/\.git$/, '').replace(/\/+$/, '').toLowerCase()
  const logs = join(root, 'logs', 'rollout'); mkdirSync(logs, { recursive: true })
  const greens = join(root, 'data', 'workshop', '.prebuild-green.json'), green = () => { try { return JSON.parse(readFileSync(greens, 'utf8')) } catch { return {} } }
  const ready = [], red = []

  // a born element takes the template itself (`offer`), one without a home of its own is pushed nowhere: a template's own clone is never touched here
  const homes = new Set(templates.map(norm))
  const mine = services.filter((s) => !s.born && s.repo && !homes.has(norm(s.repo)) && !skip.has(s.id) && (!only.size || only.has(s.id)))
  for (const id of only) if (!mine.some((s) => s.id === id)) red.push([id, 'no such element with a repository of its own here'])
  for (const s of mine) {
    const dir = cloneOf(root, s.repo)
    const other = () => {
      let type = 'custom'
      try { type = JSON.parse(readFileSync(join(dir, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), 'utf8').replace(/^\uFEFF/, '')).elementType ?? type } catch { /* a passport that says nothing is a custom one's */ }
      if (type !== kind && only.has(s.id)) red.push([s.id, `it is a ${type} element, not a ${kind} one`])
      return type !== kind
    }
    // the clone of an element of the other kind is not even brought up to date
    if (existsSync(dir) && other()) continue
    const stood = bring(dir, s.repo, s.version, mark)
    if (stood.refused) { red.push([s.id, stood.refused]); continue }
    if (other()) continue
    // 1038-10: a version of the new tree laid over an element of the old one (or back) would leave neither; the element moves by a work of its own
    if (isOwnTree(dir) !== own) { if (only.has(s.id)) red.push([s.id, `it stands on the ${own ? 'old' : 'new'} tree and ${version} on the ${own ? 'new' : 'old'} one: no update leads there`]); else console.log(`· ${s.id} ${s.version}: another tree, left as it is`); continue }
    if (stood.own.length && !withOwn.has(s.id)) { red.push([s.id, `commits of its own after ${s.version}: ${stood.own.join(', ')} — they go out with it by name: --with-own-commits ${s.id}`]); continue }
    // the files were laid by a run before this one: what stands after them is a hand's mending, and only the proof is asked
    if (list(git(dir, 'log', '--format=%s', `${s.version}..HEAD`)).some((l) => l.endsWith(mark))) { ready.push({ s, dir, own: stood.own }); continue }
    const { refused, files, got } = dress(root, dir, { lay, drop, message: `${message} ${mark}` })
    if (refused) { red.push([s.id, refused]); continue }
    if (got.left.length) { red.push([s.id, `${got.left.join(', ')}: the element changed it and the merge with ${version} conflicts. The rest is committed; bring that change in by hand (git -C ${shop} diff ${since ?? `${version}~1`} ${version} -- <file>)`]); continue }
    if (!files.length && !stood.own.length) { console.log(`· ${s.id} ${s.version}: already current`); continue }
    ready.push({ s, dir, own: stood.own })
    console.log(`· ${s.id} ${s.version}: ${files.length || 'no'} new file(s)${got.behind.length ? `, ${got.behind.length} were only behind` : ''}${got.absent.length ? `, lives without ${got.absent.join(', ')}` : ''}${got.steps.length ? `, prebuild + ${got.steps.map((x) => x.replace(/^node /, '')).join(', ')}` : ''}${stood.own.length ? `, with its own ${stood.own.join(', ')}` : ''}`)
  }

  // a clone that came just now is let out by nobody unproven, like every other one (1036-2)
  try { execFileSync(process.execPath, [join(import.meta.dirname, 'workshop-lock.mjs')], { env: clean, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true }) } catch (e) { console.log(`===TEMPLATE_FAIL=== ${String(e.stdout || e.message).trim()}`); return 1 }

  // two at a time: each one builds and lives through its days, and this machine has four cores
  const queue = [...ready], proven = []
  await Promise.all([0, 1].map(async () => {
    for (let x; (x = queue.shift());) {
      const { s, dir } = x, head = git(dir, 'rev-parse', 'HEAD'), log = join(logs, `${s.id}.log`), t0 = Date.now(), took = () => `${Math.round((Date.now() - t0) / 1000)} s`
      const onRecord = async () => (await run(dir, log, process.execPath, [zones, '--proven', 'HEAD'])).rc === 0
      if (green()[s.id] === head && await onRecord()) { proven.push(x); console.log(`✓ ${s.id}: proven already, ${head.slice(0, 8)}`); continue }
      writeFileSync(log, `${s.id} ${head} · ${new Date().toISOString()}\n`)
      const bad = await modules(dir, log)
      if (bad) { red.push([s.id, bad]); continue }
      const all = await prebuild(dir, log)
      if (all.red.length) { red.push([s.id, `${all.red.length} of ${all.steps} steps of its prebuild are red:\n    ${all.red.join('\n    ')}`]); console.log(`✗ ${s.id}: its prebuild is red, ${took()}`); continue }
      writeFileSync(greens, JSON.stringify({ ...green(), [s.id]: head }, null, 2) + '\n')
      const r = await run(dir, log, process.execPath, [zones, dir])
      if (r.rc || !await onRecord()) { red.push([s.id, `its hours: ${r.out.trim().split('\n').filter((l) => /^✗|===/.test(l)).slice(-4).join(' | ').slice(0, 700)}`]); console.log(`✗ ${s.id}: its hours are red, ${took()}`); continue }
      proven.push(x)
      console.log(`✓ ${s.id}: ${all.steps} steps of its prebuild, ${r.out.trim().split('\n').pop().replace(/^===\w+=== /, '')}; ${took()}`)
    }
  }))

  const pins = []
  if (!dry) for (const { s, dir, own } of proven) {
    const tag = nextPatch(s.version)
    if (!tag || ask(dir, 'ls-remote', '--tags', 'origin', `refs/tags/${tag}`)) { red.push([s.id, `no free next tag after ${s.version}`]); continue }
    if (ask(dir, 'rev-parse', '-q', '--verify', `refs/tags/${tag}`) === null) git(dir, 'tag', '-a', tag, '-m', `${tag}: ${message}${own.length ? ` — with its own commit(s) ${own.join(', ')}` : ''}`)
    push(dir, s.repo, tag)
    // the pin at once: what is out on GitHub is never left without its line here when the next one stops
    const commit = pin([[s.id, s.version, tag]])
    pins.push(s.id)
    console.log(`✓ ${s.id} ${s.version} → ${tag}, pinned in ${commit.slice(0, 7)}`)
  }
  for (const [id, why] of red) console.log(`✗ ${id}: ${why}`)
  if (red.length) console.log(`  the logs: ${logs}/<id>.log; mend in the element's clone, commit there, run again with --with-own-commits <id>; the files anew: git -C <the clone> reset --hard origin/main`)
  if (dry) console.log(`===TEMPLATE_DRY_${red.length ? 'RED' : 'OK'}=== rollout ${kind} ${version}: ${proven.length} proven and waiting in the workshop${red.length ? `, ${red.length} red` : ''}; nothing tagged, pushed or pinned`)
  else console.log(`===TEMPLATE_ROLLOUT_${red.length ? 'RED' : 'OK'}=== ${pins.length} released and pinned${red.length ? `, ${red.length} red` : ''}${pins.length ? ` — push the core: git push origin main:workbench; the live folders: npm run services:install -- --only <id> for ${pins.join(', ')}` : ''}`)
  return red.length ? 1 : 0
}
