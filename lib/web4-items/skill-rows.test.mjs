// 920-10: the rollout merges a skills row both sides changed by its entries. Run: npm run test:skill-rows
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { entries, mergeRow, premergeRows } from './skill-rows.mjs'

const row = (...items) => `| build-skills | build | ${items.join(', ')} |`
const door = '`add-door` (a door for a neighbour: `npm run door:add` writes the route, the key and the card — you write the work)'
const weigh = '`before-a-build` (weigh a rebuild or a deploy before it starts: the cases it touches, what rides along, now, later or ask)'
const callers = '`serve-callers` (a door that calls a paid provider for its callers: who calls from the key, whose key pays)'
const own = '`use-auth-providers` (its own: the sign-in providers of this element)'

// 1. the cell splits only outside parentheses and backticks
assert.deepEqual(entries(`${door}, \`use-i2i\`, ${weigh}`).map(([n]) => n), ['add-door', 'use-i2i', 'before-a-build'])

// 2. auth's case: the element has its own entry and lacks one of the base; the template adds serve-callers after add-door
const base = row(weigh, door, '`use-i2i`')
const ours = row(door, '`use-i2i`', own)
const theirs = row(weigh, door, callers, '`use-i2i`')
assert.equal(mergeRow(ours, base, theirs), row(door, callers, '`use-i2i`', own))

// 3. the template dropped an entry, reworded another the element kept as in the base
assert.equal(mergeRow(row('`a` (x)', '`old`', own), row('`a` (x)', '`old`'), row('`a` (x2)')), row('`a` (x2)', own))
// …but an entry the element reworded itself keeps its words
assert.equal(mergeRow(row('`a` (mine)'), row('`a` (x)'), row('`a` (x2)', '`b`')), row('`a` (mine)', '`b`'))

// 4. not a skills row (an entry without a name) — null, git merge-file decides
assert.equal(mergeRow('| g | m | plain words |', '| g | m | other words |', '| g | m | third |'), null)

// 5. the whole file through git merge-file: without the pre-merge it conflicts (the control), with it the merge is clean and keeps both
const head = '# Build mode\n\n| Group | Mode | Skills |\n|---|---|---|\n'
const tail = '\n\nA rule below the table.\n'
const merge = (o, b, t) => {
  const dir = mkdtempSync(join(tmpdir(), 'skill-rows-'))
  const [fo, fb, ft] = ['ours', 'base', 'theirs'].map((n) => join(dir, n))
  writeFileSync(fo, o); writeFileSync(fb, b); writeFileSync(ft, t)
  let clean = true
  try { execFileSync('git', ['merge-file', '-q', fo, fb, ft], { stdio: 'ignore' }) } catch { clean = false }
  const out = readFileSync(fo, 'utf8')
  rmSync(dir, { recursive: true, force: true })
  return { clean, out }
}
const [O, B, T] = [ours, base, theirs].map((r) => head + r + tail)
assert.equal(merge(O, B, T).clean, false, 'the control: git merge-file alone conflicts on the row')
const fixed = merge(...premergeRows(O, B, T))
assert.equal(fixed.clean, true)
assert.equal(fixed.out, head + row(door, callers, '`use-i2i`', own) + tail)

// 6. a row only one side changed is left to git merge-file (theirs comes in whole)
const [o6, b6, t6] = premergeRows(head + base + tail, head + base + tail, head + theirs + tail)
assert.equal(merge(o6, b6, t6).out, head + theirs + tail)

console.log('===SKILL_ROWS_OK=== a skills row both sides changed merges by entries; git merge-file alone conflicts (control)')
