// Builds the example quiz (README.md of this folder) in a folder of its own, by the template's own commands — the fixture of the page, the
// Telegram app and the measurement:   node build.mjs <an empty folder> [--before-test]   → <folder>/development-docs/product/quiz.json
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const core = resolve(here, '..', '..', '..', '..', '..')
const out = resolve(process.argv[2] ?? '')
if (!process.argv[2]) { console.error('node build.mjs <an empty folder> [--before-test]'); process.exit(2) }
const MARK = { '✓': 'answered', '◇': 'agent', '○': 'open' }
const tree = []
let stack = []
for (const line of readFileSync(join(core, 'development-docs/development-steps/pre-steps/2026-11-27-marketplace-quiz-tree.txt'), 'utf8').split('\n')) {
  const m = /^\s*([✓◇○]) (\d+(?:\.\d+)*) (.+)$/.exec(line)
  if (!m) continue
  const level = m[2].split('.').length
  const node = { n: m[2], title: m[3].trim(), mark: MARK[m[1]], ...(m[1] === '○' ? {} : { a: '…' }) }
  stack = stack.slice(0, level - 1)
  if (level === 1) tree.push(node)
  else (stack.at(-1).children ??= []).push(node)
  stack.push(node)
}
const scripts = join(core, 'data/workshop/fractera-custom-item-starter/scripts')
mkdirSync(join(out, 'scripts'), { recursive: true })
mkdirSync(join(out, 'development-docs/product'), { recursive: true })
for (const f of readdirSync(scripts).filter((x) => /^(quiz-.*|check-product)\.mjs$/.test(x) && !x.includes('.test.'))) cpSync(join(scripts, f), join(out, 'scripts', f))
const file = join(out, 'development-docs/product/quiz.json')
writeFileSync(file, JSON.stringify({ depth: 3, freedom: 75, vision: { text: '', status: 'draft' }, actors: [], modules: [], openQuestions: [], notNow: [], stages: [], decisions: [], tree }, null, 2) + '\n')
const steps = ['1-titles-and-answers', '2-cut', '3-first-version', ...(process.argv.includes('--before-test') ? [] : ['4-after-the-test'])]
for (const s of steps) console.log(`${s}: ${execFileSync('node', [join(out, 'scripts/quiz-edit.mjs'), join(here, `${s}.json`)], { encoding: 'utf8' }).trim().split('\n').at(-1)}`)
console.log(file)
