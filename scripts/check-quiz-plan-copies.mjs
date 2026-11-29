// GUARD: the product's growth by versions has ONE source (core step 871) — `lib/web4-items/quiz-plan.mjs` and its test. Both element
// templates carry byte copies (`scripts/quiz-plan.mjs`, `scripts/quiz-plan.test.mjs`): the core's page and an element's agent must count the
// same trees. Only the creator's computer has the workshops; anywhere else there is nothing to compare, and the line says so.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const FILES = ['quiz-plan.mjs', 'quiz-plan.test.mjs']
const wrong = []
let compared = 0
for (const kind of ['custom', 'native']) {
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
console.log(`===QUIZ_PLAN_COPIES_OK=== ${compared ? `${compared} copies equal the source` : 'no template workshops on this computer'}`)
