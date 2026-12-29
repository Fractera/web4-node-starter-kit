// THE FILES OF A TEMPLATE LAID INTO AN ELEMENT — the rules of `npm run template -- rollout`, which works in the element's clone in the workshop
// (core step 1036-10, scripts/template-workshop.mjs). What the element changed itself is merged and never overwritten,
// what is only behind the template is taken whole, a conflict is said by name. Nothing is committed here.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, posix } from 'node:path'
import { premergeRows } from './skill-rows.mjs'

const lf = (t) => t.replace(/\r\n/g, '\n')
const git = (dir, argv, input) => execFileSync('git', ['-C', dir, ...argv], { encoding: 'utf8', input, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, maxBuffer: 64 * 1024 * 1024 })
const gitOk = (dir, argv) => { try { return git(dir, argv).trim() } catch { return null } }

/** What a template shows of itself and an element never takes: its README and the README's pictures, the words of its own face. */
export const FACE = [/^README\.md$/, /^public\/images\/readme\//, /^app\/\[lang\]\/\(publicLayer\)\/_data\//]

/**
 * What changed in the template between two of its tags, without its own face: what an element takes and what the template dropped.
 * @param {string} shop the template's clone @param {string} since @param {string} version
 */
export function changedSince(shop, since, version) {
  const take = [], drop = []
  for (const line of git(shop, ['diff', '--no-renames', '--name-status', since, version]).split('\n').filter(Boolean)) {
    const [how, path] = line.split('\t')
    if (!FACE.some((r) => r.test(path))) (how === 'D' ? drop : take).push(path)
  }
  return { take, drop }
}

/**
 * The template's prebuild steps an element does not run yet, each put after the step it follows in the template. Only a step whose file came
 * now: an older one the element has lived without is a question of its own. The element's own steps keep their places.
 * @param {string} mine @param {string} theirs @param {(file: string) => boolean} came
 */
export function mergePrebuild(mine, theirs, came) {
  const steps = (t) => String(t ?? '').split('&&').map((s) => s.trim()).filter(Boolean)
  const have = steps(mine), all = steps(theirs), added = []
  all.forEach((step, i) => {
    const file = /(?:^|\s)([\w./-]+\.[cm]?js)(?=\s|$)/.exec(step)?.[1]
    if (have.includes(step) || !file || !came(file)) return
    const before = all.slice(0, i).reverse().find((s) => have.includes(s))
    have.splice(before ? have.indexOf(before) + 1 : have.length, 0, step)
    added.push(step)
  })
  return { line: have.join(' && '), added }
}

/** What a file of code asks for in its own project: relative and `@/` addresses, as they are written. */
const asks = (p, text) => [...text.matchAll(/(?:from|import|require)\s*\(?\s*["']((?:\.{1,2}|@)\/[^"']+)["']/g)].map((m) => (m[1].startsWith('@/') ? posix.normalize(m[1].slice(2)) : posix.join(posix.dirname(p), m[1])))
const CODE = /\.[cm]?[jt]sx?$/, TEST = /\.test\.[cm]?[jt]sx?$/, ENDS = ['', '.ts', '.tsx', '.mjs', '.cjs', '.js', '/index.ts', '/index.tsx']

/** A folder made for a new file goes away with it: an empty skill folder fails the element's guard (✗ 2026-11-17). */
export function dropEmptyParents(dir, rel) {
  for (let p = dirname(join(dir, rel)); p.startsWith(dir) && p !== dir; p = dirname(p)) {
    try { if (readdirSync(p).length) return; rmdirSync(p) } catch { return }
  }
}

/**
 * @param {{ shop: string, version: string, paths: string[], mergeBase?: string | null,
 *   leaveConflicts?: boolean, prebuild?: boolean, leaveAbsent?: boolean }} o the template's clone, its tag, what goes, and how a file both sides changed is
 *   treated. `leaveAbsent`: a file the template had already at `mergeBase` and the element lives without stays away, it is a question of its own, and
 *   so does a new test of it; code that came brings what it stands on
 * @returns {(dir: string) => { changed: string[], created: string[], left: string[], behind: string[], absent: string[], steps: string[], refused?: string }}
 */
export function layer({ shop, version, paths, mergeBase = null, leaveConflicts = false, prebuild = false, leaveAbsent = false }) {
  const at = (rev, p) => git(shop, ['show', `${rev}:${p}`])
  const tree = (rev) => new Set(git(shop, ['ls-tree', '-r', '--name-only', '-z', rev]).split('\0').filter(Boolean)), old = mergeBase ? tree(mergeBase) : new Set(), all = tree(version)
  // last: it gains the scripts of the files that are here by then
  const order = [...paths.filter((p) => p !== 'package.json'), ...paths.filter((p) => p === 'package.json')]
  // 920-10: a file equal to ANY earlier version of the template's was never changed by the element, it is only behind
  const blobs = new Map()
  const templateHad = (p, text) => {
    if (!blobs.has(p)) blobs.set(p, new Set((gitOk(shop, ['log', '--format=', '--raw', '--no-abbrev', version, '--', p]) ?? '').split('\n').map((l) => l.trim().split(/\s+/)[3]).filter(Boolean)))
    return blobs.get(p).has(git(shop, ['hash-object', '--stdin'], lf(text)).trim())
  }

  return function lay(dir) {
    const changed = [], created = [], left = [], behind = [], absent = [], steps = [], done = { changed, created, left, behind, absent, steps }
    const came = (f) => paths.includes(f) && existsSync(join(dir, f)) && (!old.has(f) || created.includes(f))
    const out = (list, p) => { const i = list.indexOf(p); if (i >= 0) list.splice(i, 1) }
    const needs = (p) => [...new Set(asks(p, readFileSync(join(dir, p), 'utf8')).map((q) => ENDS.map((e) => q + e).find((x) => all.has(x))).filter((q) => q && !existsSync(join(dir, q))))]
    const stand = () => {
      // the code first: a test of what the element lives without is known only when nothing more comes
      for (const queue = changed.filter((p) => CODE.test(p) && !TEST.test(p)); queue.length;) for (const q of needs(queue.shift())) {
        mkdirSync(dirname(join(dir, q)), { recursive: true }); writeFileSync(join(dir, q), at(version, q))
        created.push(q); changed.push(q); out(absent, q); queue.push(q)
      }
      for (const p of created.filter((q) => TEST.test(q) && needs(q).length)) { rmSync(join(dir, p)); dropEmptyParents(dir, p); out(created, p); out(changed, p); absent.push(p) }
    }
    for (const p of order) {
      if (p === 'package.json' && leaveAbsent) stand()
      let next = at(version, p)
      const file = join(dir, p), now = existsSync(file) ? readFileSync(file, 'utf8') : null
      if (now !== null && lf(now) === lf(next)) continue
      if (now === null && leaveAbsent && old.has(p)) { absent.push(p); continue }
      if (now !== null && p === 'package.json') {
        // an element's package.json is its own: it only gains a script whose file comes now (✗ 2026-11-16: every missing one came along) and,
        // where the whole prebuild is run after it, the steps of these files
        const mine = JSON.parse(now), theirs = JSON.parse(next), before = JSON.stringify(mine)
        const add = Object.entries(theirs.scripts ?? {}).filter(([k, v]) => !(k in (mine.scripts ?? {})) && paths.some((q) => came(q) && String(v).includes(q)))
        if (add.length) mine.scripts = { ...(mine.scripts ?? {}), ...Object.fromEntries(add) }
        if (prebuild && mine.scripts?.prebuild) {
          const line = mergePrebuild(mine.scripts.prebuild, theirs.scripts?.prebuild, came)
          mine.scripts.prebuild = line.line
          steps.push(...line.added)
        }
        if (JSON.stringify(mine) === before) continue
        next = JSON.stringify(mine, null, 2) + '\n'
      } else if (mergeBase && now !== null) {
        const base = old.has(p) ? at(mergeBase, p) : null
        if (base !== null && lf(base) !== lf(now)) {
          if (templateHad(p, now)) behind.push(p)
          else {
            const merged = merge(p, now, base, next)
            if (merged === null && leaveConflicts) { left.push(p); continue }
            if (merged === null) return { ...done, refused: `${p}: the element changed it and the merge with ${version} conflicts` }
            next = merged
          }
        }
      }
      if (now !== null && lf(now) === lf(next)) continue
      if (now === null) { created.push(p); mkdirSync(dirname(file), { recursive: true }) }
      writeFileSync(file, now?.includes('\r\n') ? next.replace(/\r?\n/g, '\r\n') : next)
      changed.push(p)
    }
    if (leaveAbsent && !order.includes('package.json')) stand()
    return done
  }
}

/** Three sides of one file: the element's text, or null when they conflict. A skills row both changed is merged by its entries first (920-10). */
function merge(p, ours, base, theirs) {
  const tmp = mkdtempSync(join(tmpdir(), 'merge-')), names = ['ours', 'base', 'theirs'].map((n) => join(tmp, n))
  try {
    const three = p.endsWith('.md') ? premergeRows(ours, base, theirs) : [ours, base, theirs]
    names.forEach((f, i) => writeFileSync(f, three[i]))
    try { execFileSync('git', ['merge-file', '-q', ...names], { stdio: 'ignore', windowsHide: true }) } catch { return null }
    return readFileSync(names[0], 'utf8')
  } finally { rmSync(tmp, { recursive: true, force: true }) }
}
