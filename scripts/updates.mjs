// npm run updates                — what the node's fork offers against this node's RELEASE.json, and the person's refusals (no marks)
// npm run updates -- refuse      — the person said «не беспокой»: the refusal with today's date; 30 days of silence, then one soft question
// Node step 902-4 (Roma 3118). The line itself comes by `npm run person` at the session's start, once per release (lib/node/update-notice.cjs).
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const u = createRequire(import.meta.url)(join(ROOT, 'lib', 'node', 'update-notice.cjs'))
if (process.argv[2] === 'refuse') {
  const r = u.refuse(ROOT)
  console.log(`===UPDATES_REFUSED=== refusal ${r.refusals}, kept with its date; silent until ${r.until}, then one soft question (a «security» release still comes once)`)
} else {
  const s = u.read(ROOT)
  let local = '?'
  try { local = JSON.parse(readFileSync(join(ROOT, 'RELEASE.json'), 'utf8')).version } catch { /* none */ }
  console.log(`===UPDATES=== this node ${local} · told: ${s.told.join(', ') || 'none'} · refusals: ${s.refusals.map((x) => x.at.slice(0, 10)).join(', ') || 'none'}`)
}
