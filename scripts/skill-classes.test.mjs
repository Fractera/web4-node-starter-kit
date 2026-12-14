// npm run test:skill-classes — the guard of 910-1 refuses what it must (Roma 3484: «займусь потом … Потом не наступала»).
// Three runs of `scripts/check-skill-classes.mjs` on copies of the core's skills (SKILL.md only, in a temporary folder):
// the real set passes; a new skill folder without its class is refused; the core's copy of a one-source skill edited on one side is refused.
import { mkdtempSync, mkdirSync, readdirSync, existsSync, copyFileSync, appendFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const GUARD = join(ROOT, 'scripts', 'check-skill-classes.mjs')
const SKILLS = join(ROOT, '.claude', 'skills')
let failed = 0
const check = (name, ok, out = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`); if (!ok) { failed++; console.log(out.split('\n').slice(-6).join('\n')) } }
// 964 (fractera.ai 2026-12-14, 1.3.40 → 1.3.42 rolled back): only the skills Fractera released — the ones git tracks. A person's own
// skill folder (CLAUDE.md §6) is not in git; copied here it was judged by the owner's strict rules and stopped every update of that node.
const released = (() => {
  const r = spawnSync('git', ['ls-files', '--', '.claude/skills/*/SKILL.md'], { cwd: ROOT, encoding: 'utf8' })
  if (r.status !== 0) return null
  return new Set(r.stdout.split('\n').map((l) => l.split('/')[2]).filter(Boolean))
})()
const copy = () => {
  const dir = mkdtempSync(join(tmpdir(), 'skill-classes-'))
  for (const n of readdirSync(SKILLS)) if (existsSync(join(SKILLS, n, 'SKILL.md')) && (!released || released.has(n))) { mkdirSync(join(dir, n)); copyFileSync(join(SKILLS, n, 'SKILL.md'), join(dir, n, 'SKILL.md')) }
  return dir
}
// 910-8: an empty workshop folder of its own — a node's leftover template copy never decides this test (✗ 1.3.21 on fractera.ai)
const NO_SHOPS = mkdtempSync(join(tmpdir(), 'no-shops-'))
const run = (dir) => { const r = spawnSync(process.execPath, [GUARD, '--strict', '--core-skills', dir, '--workshops', NO_SHOPS], { cwd: ROOT, encoding: 'utf8' }); return { code: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') } }

const dirs = []
try {
  const a = copy(); dirs.push(a)
  const r1 = run(a)
  check('the real set of skills passes', r1.code === 0 && r1.out.includes('===SKILL_CLASSES_OK==='), r1.out)

  const b = copy(); dirs.push(b)
  mkdirSync(join(b, 'zz-born-without-a-class'))
  writeFileSync(join(b, 'zz-born-without-a-class', 'SKILL.md'), '---\nname: zz-born-without-a-class\ndescription: A probe skill born in the core with no decision about the elements — the guard must refuse it.\n---\n\nprobe\n')
  const r2 = run(b)
  check('a skill born without its class is refused (negative control)', r2.code === 1 && r2.out.includes('zz-born-without-a-class: a skill without its class'), r2.out)

  const c = copy(); dirs.push(c)
  appendFileSync(join(c, 'proactivity', 'SKILL.md'), '\nAn edit made in the core only.\n')
  const r3 = run(c)
  check('a one-source skill edited on one side is refused (negative control)', r3.code === 1 && r3.out.includes('proactivity: the core\'s copy differs from its one source'), r3.out)

  // 910-8 (fractera.ai 2026-12-05): a forgotten copy of ONE template on a node is not the owner's workshop
  const w = mkdtempSync(join(tmpdir(), 'shops-')); dirs.push(w)
  mkdirSync(join(w, 'fractera-native-item-starter', '.claude', 'skills', 'build-skills', 'skills', 'use-i2i'), { recursive: true })
  writeFileSync(join(w, 'fractera-native-item-starter', '.claude', 'skills', 'build-skills', 'skills', 'use-i2i', 'SKILL.md'), '---\nname: use-i2i\ndescription: probe\n---\n')
  const shop = (...extra) => { const r = spawnSync(process.execPath, [GUARD, '--core-skills', a, '--workshops', w, ...extra], { cwd: ROOT, encoding: 'utf8' }); return { code: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') } }
  const r4 = shop('--as-other-node')
  check('a template copy on another person\'s node is a debt, never a failure', r4.code === 0 && r4.out.includes('not the owner\'s, not checked'), r4.out)
  const r5 = shop('--as-owner-node')
  check('one workshop of two (root retired, 915): «no template has it» is not judged', r5.code === 0 && r5.out.includes('only 1 of 2 template workshops') && !r5.out.includes('which no template has'), r5.out)
} finally { for (const d of [...dirs, NO_SHOPS]) rmSync(d, { recursive: true, force: true }) }

console.log(failed ? `===SKILL_CLASSES_TEST_FAILED=== ${failed}` : '===SKILL_CLASSES_TEST_OK===')
process.exit(failed ? 1 : 0)
