// THE SKILL LISTING'S BUDGET, COUNTED THE WAY CLAUDE CODE COUNTS IT (910-1, proof 3; read in Claude Code 2.1.336 on 2026-12-04).
//
// Claude Code shows every skill to the model as one line «- <name>: <description>» (the description, then « - <when_to_use>», cut at
// 1 536 characters), the lines joined by a newline. The listing's budget is window × 4 × `skillListingBudgetFraction` — the window is
// 200 000 tokens unless the model is a [1m] one. WITHOUT that setting a server flag decides: 30 000 measured on 2026-11-30 and on
// 2026-12-04, and it may change any day. Over the budget a skill loses its WHOLE description — recently used skills keep theirs first,
// the rest in listing order — and reaches the agent as a bare name, which it never loads by meaning.
// 548-6 read the flag's 30 000 as «1 % of the window», 910-1 as «1 % of a 1M window = 40 000»: both wrong, and on 2026-12-04 the main
// agent saw 15 skills of its own without descriptions (Claude Code's debug: «73 skills, 38135 chars > 30000 budget»).
// So the node ALWAYS writes the fraction itself: enough for the folder's own listing and the plugins' skills, never under 30 000.
// Written by `scripts/main-agent-install.mjs` (the core's root) and `scripts/element-isolate.mjs` (every element); checked by
// `npm run check:skill-classes`.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { skillField } from './foreign-off.mjs'

export const WINDOW_TOKENS = 200_000
export const CHARS_PER_TOKEN = 4
export const MAX_DESC = 1536
export const PLUGIN_RESERVE = 1_500
export const FLOOR = 30_000
const MARGIN = 1.08

/** One line of the listing, as Claude Code builds it. */
export function entryChars(name, description = '', whenToUse = '') {
  const d = String(whenToUse ? `${description} - ${whenToUse}` : description).replace(/\s+/g, ' ').trim().slice(0, MAX_DESC)
  return `- ${name}: ${d}`.length
}

/** The listing of a folder's own skills (`<dir>/<name>/SKILL.md`), the names in `off` left out: its characters and how many skills. */
export function folderListing(skillsDir, off = new Set()) {
  let chars = 0
  let count = 0
  for (const d of existsSync(skillsDir) ? readdirSync(skillsDir, { withFileTypes: true }) : []) {
    if (!d.isDirectory() || off.has(d.name)) continue
    let text = ''
    try { text = readFileSync(join(skillsDir, d.name, 'SKILL.md'), 'utf8') } catch { continue }
    chars += entryChars(skillField(text, 'name') || d.name, skillField(text, 'description'), skillField(text, 'when_to_use'))
    count++
  }
  return { chars: chars + Math.max(0, count - 1), count }
}

/** The fraction to write: the listing and the plugins' reserve with 8 % of room, never under today's 30 000. */
export function fractionFor(chars) {
  const need = Math.max(FLOOR, Math.ceil((chars + PLUGIN_RESERVE) * MARGIN))
  return Math.ceil((need / (WINDOW_TOKENS * CHARS_PER_TOKEN)) * 1000) / 1000
}

/** The budget a fraction gives on a window. */
export const budgetOf = (fraction, windowTokens = WINDOW_TOKENS) => Math.floor(windowTokens * CHARS_PER_TOKEN * fraction)
