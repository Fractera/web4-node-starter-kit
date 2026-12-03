// npm run zone                         — the person's time zone of the main bot, their wall clock now, the machine's zone
// npm run zone -- set <IANA> [--for <bot>]   — write it (Europe/Madrid); the architect's also goes as one line into the person's block
// npm run zone -- convert "<YYYY-MM-DD HH:MM>" [--for <bot>] — the person's wall time as this machine's wall time
// Node step 902-1 (Roma 3120): the person's zone is data, read by one method (lib/node/person-zone.cjs). No model.
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const zone = createRequire(import.meta.url)(join(ROOT, 'lib', 'node', 'person-zone.cjs'))
const args = process.argv.slice(2)
const i = args.indexOf('--for')
const bot = i >= 0 ? args.splice(i, 2)[1] : 'build'

if (args[0] === 'set') {
  const r = zone.set(ROOT, bot, args[1] ?? '', 'agent')
  console.log(r.ok ? `===ZONE_SET=== ${bot}: ${r.tz}` : `===ZONE_REFUSED=== ${r.reason}: «${args[1] ?? ''}» is not a time zone this machine knows (an IANA name like Europe/Madrid)`)
  if (!r.ok) process.exitCode = 1
} else if (args[0] === 'convert') {
  const z = zone.get(ROOT, bot)
  if (!z) { console.log('===ZONE_UNKNOWN=== the person has not said their time zone yet — ask them (the card «Какой у вас часовой пояс?»)'); process.exit(1) }
  const out = zone.convert(args[1], z.tz)
  console.log(out ? `===ZONE_CONVERT=== ${args[1]} ${z.tz} = ${out} ${zone.machine()} (this machine)` : '===ZONE_REFUSED=== the time is «YYYY-MM-DD HH:MM»')
  if (!out) process.exitCode = 1
} else {
  const z = zone.get(ROOT, bot)
  const n = zone.now(ROOT, bot)
  console.log(z ? `===ZONE=== ${bot}: ${z.tz}${z.own ? '' : ' (the architect\'s)'} · now ${n.wall} there · this machine ${zone.machine()}` : `===ZONE_UNKNOWN=== ${bot}: no time zone yet · this machine ${zone.machine()}`)
}
