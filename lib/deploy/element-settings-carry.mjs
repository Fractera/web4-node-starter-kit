// THE NODE'S SETTINGS OF AN ELEMENT RIDE OVER ITS NEW TAG (core step 881, round 2 on aifa.dev, 2026-12-01). The person changed the site
// name in CONFIG; CONFIG wrote the switches into every element's `PLATFORM-CONFIG/platform-config.json`; the node update to 1.3.6 then
// counted that unsaved file as the element's own work («несохранённые правки … на тег не перевожу») and left the marketplace client on
// v0.1.5 while the core pinned v0.1.6 — the person tested a client without the day's fixes. These three files are the node's settings,
// never an agent's work: before the checkout each changed one is copied and set back to HEAD, after it the copy is merged into the tag's
// version key by key (`merge3` of the core's own records, 773/873: the node's changed value wins, the tag's new keys come).
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRequire } from 'node:module'

const { JSON3, merge3 } = createRequire(import.meta.url)('./node-records.cjs')

/** Is this changed path one of the node's settings files of an element (never its agent's work)? */
export const isNodeSetting = (file) => JSON3.includes(String(file).replace(/\\/g, '/'))

/**
 * Before the checkout: every changed settings file of the element is copied (HEAD's text and the working text) and set back to HEAD.
 * `run(cmd, args, cwd, opts) → { rc, out }` is the installer's runner. Returns the snapshot for `putSettings`.
 * @param {string} dir @param {Function} run
 */
export function takeSettings(dir, run) {
  const changed = run('git', ['diff', '--name-only', 'HEAD'], dir, { quiet: true }).out.split('\n').map((l) => l.trim()).filter(isNodeSetting)
  const kept = []
  for (const file of changed) {
    let ours = null
    try { ours = readFileSync(join(dir, file), 'utf8') } catch { continue }
    const base = run('git', ['show', `HEAD:${file}`], dir, { quiet: true })
    kept.push({ file, ours, base: base.rc === 0 ? base.out : null })
    run('git', ['checkout', '--quiet', '--', file], dir, { quiet: true })
  }
  return kept
}

/** After the checkout: each kept file is merged into the tag's version (the node's values win, new keys come). → the files written. */
export function putSettings(dir, kept) {
  const written = []
  for (const k of kept) {
    const path = join(dir, k.file)
    let text = k.ours
    try {
      const ours = JSON.parse(k.ours)
      const base = k.base == null ? {} : JSON.parse(k.base)
      let theirs = {}
      try { theirs = JSON.parse(readFileSync(path, 'utf8')) } catch { /* the tag has no such file — the node's copy stands */ }
      text = `${JSON.stringify(merge3(base, ours, theirs), null, 2)}\n`
    } catch { /* not JSON — the node's copy as it was */ }
    writeFileSync(path, text, 'utf8')
    written.push(k.file)
  }
  return written
}
