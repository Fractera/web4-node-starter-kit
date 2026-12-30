// THE STEPS OF A PREBUILD, ALSO WHEN IT IS ONE SCRIPT (core step 1038-10). ✗ 2026-12-30: the native starter of the new tree keeps its checks in
// `scripts/prebuild.mjs`, its line in package.json is that one script, and the release asked the line: «0 tests × 4 zones», green, with twenty
// tests inside. Such a script says its list itself (`WRITERS`, `CHECKS`); every other line is cut at its `&&` as before.
// The list is read by running the folder's own file, so never on code of somebody unknown: the workshop asks here, and since 1038-14 the core
// about itself (scripts/guards-short.mjs).
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const ONE = 'scripts/prebuild.mjs'

/** @param {string} dir the folder @param {string | null | undefined} line its line of `prebuild` @returns {Promise<string[]>} the steps, as commands */
export async function stepLines(dir, line) {
  const cut = String(line ?? '').split('&&').map((s) => s.trim()).filter(Boolean)
  const out = []
  for (const step of cut) {
    const file = join(dir, ONE)
    if (step !== `node ${ONE}` || !existsSync(file)) { out.push(step); continue }
    const { WRITERS = [], CHECKS } = await import(pathToFileURL(file).href)
    if (!Array.isArray(CHECKS)) { out.push(step); continue }
    out.push(...[...WRITERS, ...CHECKS].map((one) => `node ${one}`))
  }
  return out
}
