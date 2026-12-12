#!/usr/bin/env node
// THE OLD NAMES OF RENAMED ELEMENTS (node step 957) — `npm run retired-names -- list | keep-old <id> <old host> | release <host>`.
// `list` — every old name that still redirects, where to and until when. `keep-old` — a name lost before 957 (fractera.ai: tiho3 and
// designs, renamed on 2026-12-12) goes back into the record pointing at the element's present name; on a dedicated server nginx learns it
// at once (`name-up.mjs`, detached: the 308, its certificate when the name points here). `release` — «Освободить сейчас»: the name stops
// redirecting at once and is free for another element. No model.
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { activeRetired, releaseRetired, retireName } from '../lib/web4-items/retired-names.mjs'
import { addressOf } from '../lib/web4-items/address-file.mjs'
import { primaryZone } from '../lib/hosting/hostnames.mjs'
import { placeKind } from '../lib/hosting/place.mjs'

const ROOT = process.cwd()
const [cmd, a, b] = process.argv.slice(2)
const day = (iso) => String(iso).slice(0, 10)

if (cmd === 'list' || !cmd) {
  const all = Object.entries(activeRetired(ROOT))
  if (!all.length) console.log('===RETIRED=== none: no old name redirects')
  for (const [h, r] of all) console.log(`===RETIRED=== ${h} → ${r.to} (element ${r.id}) until ${day(r.until)}`)
} else if (cmd === 'keep-old') {
  const zone = primaryZone(ROOT, null)
  const id = String(a ?? '').trim()
  const old = String(b ?? '').trim().toLowerCase()
  const now = zone && id ? addressOf(id, ROOT) : null
  if (!zone || !now) { console.log('===RETIRED_FAIL=== npm run retired-names -- keep-old <element id> <old host> — the node needs its domain and the element its address'); process.exit(1) }
  const rec = retireName(ROOT, { id, old: old.includes('.') ? old : `${old}.${zone}`, to: `${now}.${zone}` })
  if (!rec) { console.log(`===RETIRED_FAIL=== «${old}» is not an old name of ${id} (the same as its present one, or not a host name)`); process.exit(1) }
  console.log(`===RETIRED_KEPT=== ${old.includes('.') ? old : `${old}.${zone}`} → ${rec.to} until ${day(rec.until)}`)
  if (placeKind(ROOT) === 'server') {
    const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'spawn-free.mjs'), join(ROOT, 'scripts', 'dedicated-server', 'name-up.mjs')], { cwd: ROOT, stdio: 'ignore', timeout: 10_000 })
    console.log(r.status === 0 ? 'nginx learns it now (name-up started); its certificate comes when the name points here' : 'name-up did not start — run: node scripts/dedicated-server/name-up.mjs')
  } else console.log('this computer: the tunnel routes it at the next rename of an element (the core\'s proxy answers it then)')
} else if (cmd === 'release') {
  const was = releaseRetired(ROOT, String(a ?? ''))
  console.log(was ? `===RETIRED_RELEASED=== ${a} no longer redirects to ${was.to}; it is free` : `===RETIRED_FAIL=== ${a} is not in the record`)
  if (!was) process.exit(1)
} else {
  console.log('npm run retired-names -- list | keep-old <element id> <old host> | release <host>')
  process.exit(1)
}
