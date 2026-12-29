// GUARD: the product's growth by versions has ONE source (core step 871) — `lib/web4-items/quiz-plan.mjs` and its test. The custom
// template carries byte copies (`scripts/quiz-plan.mjs`, `scripts/quiz-plan.test.mjs`): the core's page and an element's agent must count the
// same trees. The copies are the creator's work, so they are compared only on the creator's node (the owner's GitHub key, 720).
// ✗ 2026-11-30 09:12 UTC, fractera.ai: a server's own workshop of the native template stood at v0.1.82 (made for its own work), and this
// guard stopped the server's update to Fractera 1.3.0 — a stale copy in someone's `data/` is never a reason to refuse an update.
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const creator = createRequire(import.meta.url)(join(root, 'lib', 'agent-kit', 'system-part.cjs')).knownOwner(root)
if (!creator) {
  console.log('===QUIZ_PLAN_COPIES_OK=== not the creator\'s node: the workshops\' copies are not compared here')
  process.exit(0)
}
const FILES = ['quiz-plan.mjs', 'quiz-plan.test.mjs']
const wrong = []
let compared = 0
// 3683 (Roma, 2026-12-22): only the custom template — a native has no product quiz (CLAUDE.md §3, his 682).
for (const kind of ['custom']) {
  const shop = join(root, 'data', 'workshop', `fractera-${kind}-item-starter`, 'scripts')
  if (!existsSync(shop)) continue
  for (const name of FILES) {
    const copy = join(shop, name)
    compared += 1
    if (!existsSync(copy)) wrong.push(`${kind}: scripts/${name} is missing`)
    else if (!readFileSync(copy).equals(readFileSync(join(root, 'lib', 'web4-items', name)))) wrong.push(`${kind}: scripts/${name} differs from the core's lib/web4-items/${name}`)
  }
}
if (wrong.length) {
  console.error(`===QUIZ_PLAN_COPIES_FAIL=== ${wrong.length}\n${wrong.map((w) => `  ${w}`).join('\n')}\n  Fix: edit the core's file, then copy it into both workshops and commit there.`)
  process.exit(1)
}
console.log(`===QUIZ_PLAN_COPIES_OK=== ${compared ? `${compared} copies equal the source` : 'no template workshops here'}`)
