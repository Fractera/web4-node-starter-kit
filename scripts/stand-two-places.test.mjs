// THE STAND «MADRID–VLADIVOSTOK» IS HELD ITSELF (core step 1036-2): a stand that says «right» to a wrong element is worse than none. Three small
// elements of our own, a pen, a minute clock and a `next build` each: one counts by its person's zone, one by its machine's (the code of every
// element before 1036-3), one takes an entry and never rings. Run: node scripts/stand-two-places.test.mjs
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const STAND = join(dirname(fileURLToPath(import.meta.url)), 'stand-two-places.mjs')
if (process.platform === 'win32') { console.log('===STAND_TEST_SKIPPED=== Windows takes no time zone from TZ'); process.exit(0) }

// ── the small element ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
/** Its hours: whose wall it reads is the one line in which the three differ. */
const HOURS = (whose) => `import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const said = () => { try { return JSON.parse(readFileSync(join(process.env.SERVICE_DATA_DIR, 'channel', 'telegram', 'zone.json'), 'utf8')).tz } catch { return null } }
export const zone = () => ${whose === 'machine' ? 'process.env.TZ' : 'said()'}
export const deaf = ${whose === 'nobody'}
/** «2026-12-30 14:00» on that wall. */
export const wall = (t, tz) => new Date(t).toLocaleString('sv-SE', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
`
const PEN = `import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { wall, zone } from '../lib/cron/hours.mjs'
const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'cron.json'), a = process.argv.slice(3), v = (k) => (a.includes('--' + k) ? a[a.indexOf('--' + k) + 1] : null)
const plan = JSON.parse(readFileSync(file, 'utf8')), e = { id: v('id') ?? v('name'), message: v('message'), repeat: v('repeat') ?? 'once', made: Date.now() }
if (v('in')) {
  const at = Date.now() + parseInt(v('in')) * 36e5, tz = zone() ?? process.env.TZ, [start, time] = wall(at, tz).split(' ')
  Object.assign(e, { at: new Date(at).toISOString(), start, time, tz })
} else {
  if (!zone()) { console.log('===CALENDAR_FAIL=== whose hour is it: npm run clock -- ask'); process.exit(1) }
  Object.assign(e, { time: v('time'), start: v('start'), tz: zone() })
}
plan.schedules.push(e); writeFileSync(file, JSON.stringify(plan)); console.log('===CALENDAR_OK=== ' + e.id)
`
/** Every minute: the first moment at which the entry's wall shows its hour or a later one of its day (what repeats goes with the person); an hour that was gone when it was set is not made up for. */
const SERVER = `const { appendFileSync, readFileSync } = require('node:fs')
const { join } = require('node:path')
const el = process.env.ELEMENT_DIR, rung = new Set()
import(join(el, 'lib', 'cron', 'hours.mjs')).then(({ deaf, wall, zone }) => {
  const minute = async () => {
    const now = Date.now(), t = now - (now % 60000)
    for (const e of JSON.parse(readFileSync(join(el, 'data', 'cron.json'), 'utf8')).schedules) {
      const tz = e.repeat === 'once' ? e.tz : zone(), day = e.at ? 'at' : wall(t, tz).slice(0, 10)
      const due = e.at ? Date.parse(e.at) - (Date.parse(e.at) % 60000) <= t : (e.repeat === 'once' ? day === e.start : day >= e.start) && wall(t, tz).slice(11) >= e.time && wall(e.made, tz) < day + ' ' + e.time
      if (!due || rung.has(e.id + day)) continue
      rung.add(e.id + day)
      if (deaf) continue
      await fetch(process.env.STAND_NET + '/api/node/notice', { method: 'POST', body: JSON.stringify({ text: e.message }) })
      appendFileSync(join(el, 'data', 'cron-runs.jsonl'), JSON.stringify({ slot: wall(t, zone() ?? process.env.TZ).replace(' ', 'T'), at: new Date().toISOString(), schedule: e.id }) + '\\n')
    }
  }
  setInterval(minute, 60_000); minute()
})
`
const base = realpathSync(mkdtempSync(join(tmpdir(), 'stand-test-')))
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/.test(k)))
function element(whose, name = whose) {
  const dir = join(base, name), put = (f, text) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), text) }
  put('package.json', JSON.stringify({ name: whose, scripts: { predev: 'node lists.mjs' } }))
  put('.gitignore', '.next\nnode_modules\nlist.json\n')
  put('lists.mjs', "import { writeFileSync } from 'node:fs'\nwriteFileSync('list.json', '[]')\n")
  put('lib/cron/hours.mjs', HOURS(whose)); put('scripts/calendar.mjs', PEN)
  if (whose === name && whose !== 'machine') put('lib/cron/moment.cjs', '') // by this file the core knows a version whose entries say whose hour they hold
  // its `next build`: it asks for the list `predev` makes, and says how many times it was asked
  put('node_modules/next/dist/bin/next', `const { appendFileSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs')\nreadFileSync('list.json')\nmkdirSync('.next/standalone', { recursive: true })\nwriteFileSync('.next/standalone/server.js', ${JSON.stringify(SERVER)})\nappendFileSync('.next/builds', 'one\\n')\n`)
  const git = (...a) => { const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid', ...a], { cwd: dir, env, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr) }
  git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-q', '-m', whose)
  return dir
}
const stand = (dir, lives) => new Promise((ok) => {
  const c = spawn(process.execPath, [STAND, dir, '--life', lives], { env }), out = []
  for (const s of [c.stdout, c.stderr]) s.on('data', (d) => out.push(String(d)))
  c.on('exit', (rc) => ok({ rc, out: out.join('') }))
})
const has = (r, line) => assert.ok(r.out.includes(line), `«${line}» is not in:\n${r.out}`)
let n = 0
const ok = (what) => { n += 1; console.log(`  ✓ ${what}`) }

try {
  const [right, wrong, deaf, former] = [['person'], ['machine'], ['nobody'], ['person', 'former']].map((e) => element(...e))
  const [r, w, d, f] = await Promise.all([stand(right, '0,4,5,6'), stand(wrong, '0,6'), stand(deaf, '6'), stand(former, '0')])

  assert.equal(r.rc, 0, r.out)
  has(r, '✓ «завтра в 14:00», the calendar: rang 12-30 14:00 in Vladivostok (05:00 on the server)')
  has(r, '✓ «через два часа»: rang 12-30 00:00 in Vladivostok (15:00 on the server)')
  has(r, '✓ left behind: «14:00» of the former place: rang 12-31 14:00 in Vladivostok')
  has(r, '✓ what repeats: 08:00 here, then 08:00 of New York, no day twice: rang 12-29 17:00 in New York')
  has(r, '✓ «каждую ночь в 02:30», the hour that is not there (28 March): rang 03-27 02:30 in Madrid (11:30 on the server) and 03-28 03:00 in Madrid')
  has(r, '✓ «каждую ночь в 02:30», the hour that comes twice (31 October): rang 10-31 02:30 in Madrid')
  has(r, '✓ an hour while nobody confirmed the clock: ===CALENDAR_FAIL=== whose hour is it: npm run clock')
  assert.match(r.out, /===STAND_TWO_PLACES_OK=== person: 16 of 16 right/)
  ok('an element that counts by its person lives right through the day, the flight, the two nights and the first minute without a clock')
  has(r, '✓ the core, by its own reading, on the machine’s clock: foretold 4 of 4: «two-hours» 12-29 15:00, «daily-08» 12-29 23:00, «dated-14» 12-30 05:00, «daily-08» 12-30 23:00')
  has(r, '✓ the core, by its own reading, on the machine’s clock: foretold 3 of 3: «there-09» 12-30 15:00, «left-14» 12-31 05:00, «daily-08» 12-31 14:00')
  ok('the core foretells every ring of it on the clock of the machine, and after the flight too')

  assert.equal(w.rc, 1, w.out)
  has(w, '✗ «завтра в 14:00», the calendar: rang 12-30 23:00 in Vladivostok (14:00 on the server); it was to ring 12-30 14:00 in Vladivostok (05:00 on the server): 9 h late')
  has(w, '✗ an hour while nobody confirmed the clock: taken in silence, by the hour of the server')
  has(w, '✓ «через два часа»: rang 12-30 00:00 in Vladivostok') // a distance needs no zone: right even there
  ok('his very case: an element that lives by its machine is red, «rang 23:00 in Vladivostok», nine hours late')

  assert.equal(d.rc, 1, d.out)
  has(d, '✗ «через два часа» while nobody confirmed the clock: never rang; it was to ring 12-29 15:00 in Madrid')
  has(d, '✗ the core, by its own reading, on the machine’s clock: foretold and not heard at that minute: «nobody-2h» 12-29 15:00; it would say «did not ring» of «nobody-2h» 12-29 15:00')
  ok('an entry that was taken and never rang is red too, and the core says it')

  // the core that reads this element as one of the former version, by the hour of its machine: nine hours off, and red though every ring of it was right
  assert.equal(f.rc, 1, f.out)
  has(f, '✓ «каждый день в 08:00»: rang 12-30 08:00 in Vladivostok (23:00 on the server)')
  has(f, '✗ the core, by its own reading, on the machine’s clock: foretold and not heard at that minute: «daily-08» 12-30 08:00; heard and not foretold: «daily-08» 12-29 23:00, «daily-08» 12-30 23:00')
  ok('a core that takes their hour for the machine’s is red by itself, whatever the element does')

  const again = await stand(deaf, '6')
  assert.equal(again.rc, 1); assert.ok(!again.out.includes('its server is built')); assert.equal(readFileSync(join(deaf, '.next', 'builds'), 'utf8'), 'one\n')
  writeFileSync(join(deaf, 'lib', 'cron', 'hours.mjs'), HOURS('person'))
  const mended = await stand(deaf, '6')
  assert.equal(mended.rc, 0, mended.out); has(mended, 'its server is built'); assert.equal(readFileSync(join(deaf, '.next', 'builds'), 'utf8'), 'one\none\n')
  ok('the server is built with the lists the folder makes itself, once for its files, and again when one of them changed')
  console.log(`===STAND_TEST_OK=== ${n}`)
} finally { rmSync(base, { recursive: true, force: true }) }
