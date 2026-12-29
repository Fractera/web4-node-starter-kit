// npm run zone                         — the person's time zone of the main bot, their wall clock now, the machine's zone
// npm run zone -- set <IANA> [--for <bot> --by "<their words>" [--chat <id>]]   — whose hour it is, as THEY said it (Europe/Madrid); the architect's also goes as one line into the person's part. An element that keeps the clock
//                                        of its person itself takes it by its own command: its pages are drawn anew, what waited for the hour is taken up, their chat reads what stands now
// npm run zone -- share                — one person, one clock (1036-8): what they said in one element goes to the rest of theirs; the core's minute clock starts it by itself (`clock-share.cjs`, `logs/clock-share.log`)
// npm run zone -- convert "<YYYY-MM-DD HH:MM>" [--for <bot>] — the person's wall time as this machine's wall time: a help for the eye, no hour is kept by it
// Node step 902-1 (Roma 3120): the person's zone is data, read by one method (lib/node/person-zone.cjs). No model.
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), require = createRequire(import.meta.url)
const zone = require('../lib/node/person-zone.cjs')
const args = process.argv.slice(2)
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] ?? '' : null }
const bot = flag('--for') || 'build', by = flag('--by'), chat = flag('--chat')
const refuse = (why) => { console.log(`===ZONE_REFUSED=== ${why}`); process.exitCode = 1 }

if (args[0] === 'set') {
  const dir = bot === 'build' ? null : require('../lib/node/clock-share.cjs').clockDir(ROOT, bot)
  if (dir && !by) refuse(`${bot} keeps the clock of its person itself, and only they say whose hour it is: --by "<their words>"`)
  else if (dir) {
    const r = require('../lib/agent-kit/route-hook.cjs').runOwn(ROOT, dir, ['scripts/clock.mjs', 'set', args[1] ?? '', '--by', by, ...(chat ? ['--chat', chat] : [])], { timeout: 60_000 })
    if (r.ok) console.log(r.out)
    else refuse(`${bot}: ${r.why}`)
  } else {
    const r = zone.set(ROOT, bot, args[1] ?? '', 'agent')
    if (r.ok) console.log(`===ZONE_SET=== ${bot}: ${r.tz}`)
    else refuse(`${r.reason}: «${args[1] ?? ''}» is not a time zone this machine knows (an IANA name like Europe/Madrid)`)
  }
} else if (args[0] === 'share') {
  const given = require('../lib/node/clock-share.cjs').shareClocks(ROOT)
  for (const g of given) console.log(`===ZONE_SHARED=== ${new Date().toISOString()} · ${g.from} → ${g.id}: ${g.tz}${g.ok ? '' : ` · NOT taken: ${g.why}`}`)
  if (!given.length) console.log('===ZONE_SHARED=== nothing to give: whoever has said whose hour it is lives by it in all of their elements')
  if (given.some((g) => !g.ok)) process.exitCode = 1
} else if (args[0] === 'convert') {
  const z = zone.get(ROOT, bot)
  if (!z) { console.log('===ZONE_UNKNOWN=== the person has not said their time zone yet — ask them (the card «Какой у вас часовой пояс?»)'); process.exit(1) }
  const out = zone.convert(args[1], z.tz)
  if (out) console.log(`===ZONE_CONVERT=== ${args[1]} ${z.tz} = ${out} ${zone.machine()} (this machine)`)
  else refuse('the time is «YYYY-MM-DD HH:MM»')
} else {
  const z = zone.get(ROOT, bot)
  const n = zone.now(ROOT, bot)
  console.log(z ? `===ZONE=== ${bot}: ${z.tz}${z.own ? '' : ' (the architect\'s)'} · now ${n.wall} there · this machine ${zone.machine()}` : `===ZONE_UNKNOWN=== ${bot}: no time zone yet · this machine ${zone.machine()}`)
}
