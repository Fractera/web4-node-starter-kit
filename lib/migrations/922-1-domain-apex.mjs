// 922-1 — the node's domain file names the element on the zone's own name (`apex`). A node whose domain was activated before 922 has no
// such field, and its element on the zone (root) called itself `<id>.<zone>` in canonical, og:url, the sitemap, robots and llms.txt
// (fractera.ai, 2026-12-07: «fractera.ai называет себя root.fractera.ai», up to two weeks, on a name with no certificate). The field is
// added once; the activation (home and server) writes it from now on, and the node window carries it to a walled element.
import { readFileSync, renameSync, writeFileSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { apexElement } from '../hosting/hostnames.mjs'

const require = createRequire(import.meta.url)

export const id = '922-1-domain-apex'
export const why = 'the node domain file names the element that holds the zone (apex), so its pages call themselves by the zone'
export const wraps = ['addApexToDomainFile']
// 873-2: why the version before still runs on the node's data after this migration
export const keeps = 'it only adds the field apex to logs/domain.json; a version before reads the file and ignores a field it does not know'

/** Adds `apex` to the node's domain file when it has a zone and no such field yet; refreshes the node window for walled elements. */
export function addApexToDomainFile(root) {
  const file = join(root, 'logs', 'domain.json')
  if (!existsSync(file)) return { done: true, note: 'no own domain on this node' }
  const raw = readFileSync(file, 'utf8')
  const d = JSON.parse(raw)
  if (!d || typeof d.zone !== 'string' || !d.zone) return { done: true, note: 'no zone in the domain file' }
  if (Object.prototype.hasOwnProperty.call(d, 'apex')) return { done: true, note: `apex already named: ${d.apex ?? 'none'}` }
  d.apex = apexElement(root)
  const tmp = `${file}.${process.pid}.tmp`
  writeFileSync(tmp, `${JSON.stringify(d, null, 2)}\n`, 'utf8')
  renameSync(tmp, file)
  try { require('../hosting/node-window.cjs').writeNodeWindow(root) } catch { /* no wall on this computer */ }
  return { done: true, note: `apex = ${d.apex ?? 'none (the core holds the zone)'} written into logs/domain.json` }
}

export function run(root) {
  return addApexToDomainFile(root)
}
