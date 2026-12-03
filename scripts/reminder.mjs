// НАПОМИНАНИЯ ПО ВРЕМЕНИ — КОМАНДА ГЛАВНОГО АГЕНТА (узел, шаг 630). Логика — одна, `lib/main-agent-cron/reminders.mjs` (845-A2: двери
// `/api/node/reminder` не было никогда); напоминание видно в календаре главного агента, ссылка — в квитанции.
//   npm run reminder -- add "<YYYY-MM-DD HH:MM>" "<текст>" [--repeat once|daily|weekdays|weekly|monthly|yearly]
//   npm run reminder -- list
//   npm run reminder -- cancel <id>
// Компьютер выключен в минуту срабатывания — пропуск не догоняется (закон часов ядра), но виден в календаре.
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { addReminder, calendarLink, cancelReminder, listReminders, REPEATS } from '../lib/main-agent-cron/reminders.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const [cmd, ...args] = process.argv.slice(2)
const flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null }
const fail = (why) => { console.log(`===REMINDER_FAIL=== ${why}`); process.exit(1) }

if (cmd === 'add') {
  // 902-3: the time the person named is on their wall; the calendar reads this machine's wall
  const zone = createRequire(import.meta.url)(join(ROOT, 'lib', 'node', 'person-zone.cjs'))
  const z = zone.get(ROOT, 'build')
  const at = z ? zone.convert(args[0], z.tz) ?? args[0] : args[0]
  if (z && at !== args[0]) console.log(`(the person's ${args[0]} ${z.tz} = ${at} on this machine, ${zone.machine()})`)
  if (!z) console.log(`(the person's time zone is unknown — the time is this machine's, ${zone.machine()}; ask them: npm run zone)`)
  const r = addReminder(ROOT, { at, text: args[1], repeat: flag('--repeat') ?? 'once' })
  if (!r.ok) fail(r.why)
  console.log(`===REMINDER_SET=== ${r.id} · ${r.start} ${r.time} (${r.words}) · ${r.repeat} · «${r.text}»`)
  console.log(`in the calendar: ${r.link} (Главный агент → Автоматизированное управление → Крон события)`)
} else if (cmd === 'list') {
  const list = listReminders(ROOT)
  for (const s of list) console.log(`${s.id} · ${s.start} ${s.time} · ${s.repeat}${s.enabled ? '' : ' · off'}${s.from ? ` · from ${s.from}` : ''} · «${s.message}»`)
  console.log(`===REMINDERS=== ${list.length} · ${calendarLink(ROOT)}`)
} else if (cmd === 'cancel') {
  const r = cancelReminder(ROOT, args[0])
  if (!r.ok) fail(`${r.why} — npm run reminder -- list`)
  console.log(`===REMINDER_CANCELLED=== ${r.id}`)
} else {
  fail(`commands: add "<YYYY-MM-DD HH:MM>" "<text>" [--repeat ${REPEATS.join('|')}] · list · cancel <id>`)
}
