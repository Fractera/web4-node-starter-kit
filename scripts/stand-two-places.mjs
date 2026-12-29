// THE STAND «MADRID–VLADIVOSTOK» (core step 1036-2; Roma, 2026-12-29, Telegram 5894: «если пользователь ставит во Владивостоке напоминания завтра в
// 14:00 речь идёт именно о Владивостоке а что запишет сервер?»). Every fault of this class is green where the server, the person and the
// developer share one clock, and so it was found by the people. Here an element lives through its days with its server in one place and its
// person in another: its own built server, its own commands, no Chrome, no Claude account, an empty HOME. What was said is set by every pen the
// element has; what is compared is the MOMENT the person hears it, counted apart from the element's code (scripts/stand/world.mjs `moment`).
// Beside it stands the core (1036-8): it never asks an element when it rings, it reads the file from outside, to raise a sleeping one in time and to say «it did not ring». So before every
// walk it foretells the minutes by its own road and on the machine's clock (scripts/stand/core-reads.mjs), and what was heard is held against that too.
//
//   node scripts/stand-two-places.mjs <folder> [--life <n>[,<n>]] [--loud]    the folder of a template or of a native element; it is built when it changed
// The stand itself is held by scripts/stand-two-places.test.mjs: a small element that counts right, one that lives by its machine, one that is deaf.
//
// Who asks: scripts/proofs-by-zone.mjs, for a folder that keeps a calendar: without this day its commit does not leave the workshop.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dayIn, MINUTE, moment, wall, world } from './stand/world.mjs'

const HOUR = 60 * MINUTE
const args = process.argv.slice(2), pick = args.includes('--life') ? args[args.indexOf('--life') + 1].split(',').map(Number) : null
const folder = resolve(args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--life') ?? '.')
const end = (code, line) => { console.log(line); process.exit(code) }
const PAIRS = [
  ['Europe/Madrid', 'Asia/Vladivostok'], // his case: the server nine hours behind the person
  ['Asia/Vladivostok', 'Europe/Madrid'], // turned round
  ['Europe/Madrid', 'Asia/Kolkata'], // a half hour
  ['Europe/Madrid', 'Pacific/Kiritimati'], // another day for most of the day
]
const CITY = { 'Europe/Madrid': 'Madrid', 'Asia/Vladivostok': 'Vladivostok', 'Asia/Kolkata': 'Kolkata', 'Pacific/Kiritimati': 'Kiritimati', 'America/New_York': 'New York', 'Europe/London': 'London' }

/** The element's server, built from the files as they are now: the very same files need no second build because they were committed meanwhile. */
function built() {
  const index = join(mkdtempSync(join(tmpdir(), 'stand-files-')), 'index'), own = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/.test(k)))
  const git = (...a) => spawnSync('git', a, { cwd: folder, env: { ...own, GIT_INDEX_FILE: index }, encoding: 'utf8' }).stdout?.trim() ?? ''
  git('read-tree', 'HEAD'); git('add', '-A')
  const now = git('write-tree')
  rmSync(dirname(index), { recursive: true, force: true })
  if (!/^[0-9a-f]{40,}$/.test(now)) end(2, `===STAND_FAILED=== ${folder} is no repository: which files its server is built from cannot be said`)
  const mark = join(folder, '.next', 'stand.json'), server = join(folder, '.next', 'standalone', 'server.js')
  const had = (() => { try { return JSON.parse(readFileSync(mark, 'utf8')).files } catch { return null } })()
  if (had === now && existsSync(server)) return server
  console.log(`${basename(folder)}: its server is built (once for these files)`)
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(__NEXT|NEXT_|AGI_|WEB4_|FRACTERA_|PORT$|HOSTNAME$|ELEMENT_|SERVICE_DATA_DIR|REMOTE_)/.test(k)))
  // what a build reads and git does not keep (the lists of the articles, the previews) is made by the folder's own `predev`
  if (JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')).scripts?.predev) spawnSync('npm', ['run', 'predev'], { cwd: folder, env, stdio: 'ignore', shell: process.platform === 'win32' })
  const r = spawnSync(process.execPath, [join(folder, 'node_modules', 'next', 'dist', 'bin', 'next'), 'build'], { cwd: folder, env: { ...env, NODE_ENV: 'production' }, encoding: 'utf8', maxBuffer: 1 << 28 })
  if (r.status !== 0 || !existsSync(server)) end(2, `${(r.stdout + r.stderr).trim().split('\n').slice(-15).join('\n')}\n===STAND_FAILED=== ${basename(folder)} does not build: its prebuild first, then the stand`)
  writeFileSync(mark, JSON.stringify({ files: now }))
  return server
}

const READS = join(dirname(fileURLToPath(import.meta.url)), 'stand', 'core-reads.mjs')
/** The core of that node beside the element. `reads(from, to)` — what it finds in the calendar between two moments; `walk` — the world's walk with its word given BEFORE it and never after: a clock changed on the
 *  way moves what repeats. An entry the element made itself on the way (the next check of a matter) is read after it. While the machine sleeps (`leap`) only the minutes that are gone through one by one are held. */
function core(w, machine, row) {
  const root = join(dirname(w.el), 'core'), services = join(root, 'data', 'services')
  mkdirSync(services, { recursive: true }); symlinkSync(w.svc, join(services, 'element'))
  const reads = (from, to) => {
    const r = spawnSync(process.execPath, [READS, root, 'element', w.el, String(from), String(to)], { env: { PATH: process.env.PATH, TZ: machine }, encoding: 'utf8' })
    if (r.status !== 0) throw new Error(`the core cannot read this calendar: ${r.stderr.trim().split('\n').slice(0, 6).join(' ')}`)
    return JSON.parse(r.stdout)
  }
  const walk = async (to, near = [], { leap = false } = {}) => {
    const from = w.now() - (w.now() % MINUTE) + MINUTE, n = w.heard.length, before = reads(from, to)
    await w.walk(to, leap ? near : [...near, ...before.rings.map((r) => r.at)], { leap })
    const after = reads(from, to), looked = ({ at }) => !leap || near.some((x) => at >= x - 8 * MINUTE && at <= x + 4 * MINUTE)
    const said = [...before.rings.filter((r) => !r.ran), ...after.rings.filter((r) => !before.entries.some((e) => e.id === r.id))].filter(looked)
    const heard = w.heard.slice(n).map((h) => ({ at: h.at - (h.at % MINUTE), text: h.text })).filter(looked)
    const meets = (r, h) => r.at === h.at && h.text.includes(r.words), say = (r) => `«${r.words ?? r.text.slice(0, 40)}» ${wall(r.at, machine).slice(5)}`
    const never = said.filter((r) => !heard.some((h) => meets(r, h))), extra = heard.filter((h) => [...before.entries, ...after.entries].some((e) => h.text.includes(e.words)) && !said.some((r) => meets(r, h))), silent = after.silent.filter(looked)
    if (!said.length && !extra.length && !silent.length) return
    const why = [never.length && `foretold and not heard at that minute: ${never.map(say).join(', ')}`, extra.length && `heard and not foretold: ${extra.map(say).join(', ')}`, silent.length && `it would say «did not ring» of ${silent.map(say).join(', ')}`].filter(Boolean)
    row(!why.length, 'the core, by its own reading, on the machine’s clock', why.length ? why.join('; ') : `foretold ${said.length} of ${said.length}: ${said.map(say).join(', ')}`)
  }
  return { reads, walk }
}

const rows = []
const away = (ms) => { const h = Math.abs(ms) / HOUR; return `${h >= 1 ? `${Math.round(h * 10) / 10} h` : `${Math.round(Math.abs(ms) / MINUTE)} min`} ${ms > 0 ? 'late' : 'early'}` }

/** One life in a world of its own: where the server stands, where the person is, when it begins. What it says is printed whole at its end. */
async function life(title, server, { machine, person, at }, what) {
  const said = [], row = (ok, words, why) => { rows.push({ ok, words }); said.push(`  ${ok ? '✓' : '✗'} ${words}: ${why}`) }
  let w = null
  try {
    w = await world({ folder, server, machine, person, at: Date.parse(at), loud: args.includes('--loud') })
    /** One entry by the element's calendar command: null, or why the pen did not take it. */
    const pen = (id, words, ...more) => {
      const r = w.run('calendar.mjs', 'add', '--event', 'node-notice', '--name', id, '--message', id, '--id', id, ...more)
      const ok = r.rc === 0 && r.out.includes('===CALENDAR_OK===')
      if (!ok) row(false, words, `the pen did not take it: ${(r.out.split('\n').filter(Boolean).at(-1) ?? `code ${r.rc}`).replace(/===\w+=== /, '').slice(0, 170)}`)
      return ok
    }
    /** What was to be heard and what was heard, by moments; `zone` — the wall the answer is said by; `from` — only what was heard since. */
    const heard = (id, words, due, zone, from = 0) => {
      const at = w.heard.slice(from).filter((h) => h.text.includes(id)), got = at.map((h) => h.at - (h.at % MINUTE))
      const say = (t) => `${wall(t, zone).slice(5)} in ${CITY[zone]}${zone === machine ? '' : ` (${wall(t, machine).slice(11)} on the server)`}`
      if (got.length === due.length && got.every((t, i) => t === due[i])) return row(!at.some((h) => /Опоздало|Late after/.test(h.text)), words, `rang ${due.map(say).join(' and ')}`)
      row(false, words, got.length ? `rang ${got.map(say).join(' and ')}; it was to ring ${due.map(say).join(' and ')}${got[0] === due[0] ? '' : `: ${away(got[0] - due[0])}`}` : `never rang; it was to ring ${due.map(say).join(' and ')}`)
    }
    const { reads, walk } = core(w, machine, row)
    await what({ w: { ...w, walk }, pen, heard, row, reads, machine, person })
  } catch (e) { row(false, title, String(e.message).slice(0, 900)) } finally { w?.end() }
  console.log(`\n${title}\n${said.join('\n')}`)
}

/** The day of his sentence. */
async function firstDay({ w, pen, heard, row, machine, person }) {
  const at = w.now(), day = dayIn(at, person, 1), theirs = (time, zone = person) => moment(day, time, zone), due = []
  const say = (id, words, t, looked, ...more) => { if (pen(id, words, ...more)) due.push([id, words, [t], [t, ...looked]]) } // `looked` — the other minutes to go through one by one
  say('dated-14', '«завтра в 14:00», the calendar', theirs('14:00'), [theirs('14:00', machine)], '--time', '14:00', '--repeat', 'once', '--start', day)
  say('two-hours', '«через два часа»', at + 2 * HOUR, [], '--in', '2h')
  const eight = [0, 1].map((n) => moment(dayIn(at, person, n), '08:00', person)).find((t) => t > at)
  say('daily-08', '«каждый день в 08:00»', eight, [eight + 24 * HOUR, moment(day, '08:00', machine), moment(dayIn(at, person), '08:00', machine)], '--time', '08:00', '--repeat', 'daily', '--start', dayIn(at, person))
  if (w.has('projects.mjs')) {
    const words = '«завтра в 15:00», a matter', r = w.run('projects.mjs', 'add', 'customers/new', 'matter-15', '--text', 'matter-15', '--at', `${day} 15:00`, '--event', 'matter-15')
    if (r.rc === 0) due.push(['matter-15', words, [theirs('15:00')], [theirs('15:00'), theirs('15:00', machine)]])
    else row(false, words, `the pen did not take it: ${r.out.split('\n').at(-1).slice(0, 170)}`)
  }
  const near = due.flatMap((d) => d[3])
  await w.walk(Math.max(at + 24 * HOUR, ...near) + 10 * MINUTE, near)
  for (const [id, words, t] of due) {
    // what repeats may come once more before the last of the others: the next day's is right too
    const all = id === 'daily-08' ? [t[0], t[0] + 24 * HOUR].filter((x) => x <= w.now()) : t
    heard(id, words, all, person)
  }
}

/** They fly from Vladivostok to New York: what was left, what repeats, what is said there. */
async function flight({ w, pen, heard, machine, person }) {
  const ny = 'America/New_York', left = '2026-12-31', there = moment('2026-12-30', '09:00', ny)
  const a = pen('left-14', 'left behind: «14:00» of the former place', '--time', '14:00', '--repeat', 'once', '--start', left)
  const b = pen('daily-08', 'what repeats: «каждый день в 08:00»', '--time', '08:00', '--repeat', 'daily', '--start', '2026-12-30')
  const rang = moment('2026-12-30', '08:00', person)
  await w.walk(rang + 10 * MINUTE, [rang])
  w.zone(ny)
  const c = pen('there-09', 'set after the flight: «завтра в 09:00»', '--time', '09:00', '--repeat', 'once', '--start', '2026-12-30')
  const kept = moment(left, '14:00', person), next = moment('2026-12-31', '08:00', ny)
  // the 30th had its 08:00 before the flight: it does not come a second time for the same day
  await w.walk(next + 10 * MINUTE, [there, kept, next, next - 24 * HOUR, moment(left, '14:00', machine), moment(left, '14:00', ny), moment('2026-12-30', '09:00', machine), moment('2026-12-30', '08:00', machine), moment(left, '08:00', machine)], { leap: true })
  if (a) heard('left-14', 'left behind: «14:00» of the former place', [kept], person)
  if (b) heard('daily-08', 'what repeats: 08:00 here, then 08:00 of New York, no day twice', [rang, next], ny)
  if (c) heard('there-09', 'set after the flight: «завтра в 09:00»', [there], ny)
}

/** The nights the clocks change in Madrid: 28 March 02:30 is not there, 31 October it comes twice. */
async function season({ w, pen, heard, person }) {
  if (!pen('night-0230', '«каждую ночь в 02:30»', '--time', '02:30', '--repeat', 'daily', '--start', '2027-03-27')) return
  const plain = moment('2027-03-27', '02:30', person), jumped = moment('2027-03-28', '02:30', person)
  await w.walk(jumped + 90 * MINUTE, [plain, plain + 24 * HOUR, jumped], { leap: true })
  heard('night-0230', '«каждую ночь в 02:30», the hour that is not there (28 March)', [plain, jumped], person)
  const n = w.heard.length, first = moment('2027-10-31', '02:30', person)
  await w.walk(first + 90 * MINUTE, [first, first + HOUR], { leap: true })
  heard('night-0230', '«каждую ночь в 02:30», the hour that comes twice (31 October)', [first], person, n)
}

/** Nobody has said where the person is: an hour is not taken, and the refusal says what to do; a distance is taken. */
async function unknown({ w, pen, heard, row }) {
  w.zone(null)
  const r = w.run('calendar.mjs', 'add', '--event', 'node-notice', '--name', 'nobody-14', '--message', 'nobody-14', '--time', '14:00', '--repeat', 'once', '--start', '2026-12-30')
  row(r.rc !== 0 && /npm run clock|--tz /.test(r.out), 'an hour while nobody confirmed the clock', r.rc === 0 ? 'taken in silence, by the hour of the server' : r.out.split('\n').at(-1).slice(0, 170))
  const at = w.now()
  if (!pen('nobody-2h', '«через два часа» while nobody confirmed the clock', '--in', '2h')) return
  await w.walk(at + 2 * HOUR + 5 * MINUTE, [at + 2 * HOUR], { leap: true })
  heard('nobody-2h', '«через два часа» while nobody confirmed the clock', [at + 2 * HOUR], 'Europe/Madrid')
}

/** An hour of a place (1036-3): London's, set in Vladivostok, on the list of Vladivostok and then of New York; London's summer comes in between. */
async function place({ w, pen, heard, row, person }) {
  const lon = 'Europe/London', ny = 'America/New_York', of = ['--of', 'Лондон', '--tz', lon]
  const once = pen('london-10', '«5 января в 10:00, встреча в Лондоне»', '--time', '10:00', '--repeat', 'once', '--start', '2027-01-05', ...of)
  const every = pen('monday-20', '«каждый понедельник в 20:00 созвон с Лондоном»', '--time', '20:00', '--repeat', 'weekly', '--start', '2027-01-04', ...of)
  /** The list of the element's own calendar says the hour by today's wall of the person. */
  const listed = (id, words, t, zone) => { const line = w.run('calendar.mjs', 'list').out.split('\n').find((l) => l.startsWith(`${id} `)) ?? ''; row(line.includes(wall(t, zone)), words, `${line.slice(0, 120) || 'not in the list'}; by the wall it is ${wall(t, zone)}`) }
  const m10 = moment('2027-01-05', '10:00', lon), m20 = moment('2027-01-04', '20:00', lon), summer = moment('2027-03-29', '20:00', lon)
  if (once) listed('london-10', 'the list in Vladivostok', m10, person)
  if (every) listed('monday-20', 'the list in Vladivostok: London’s Monday evening is Tuesday there', m20, person)
  w.zone(ny)
  if (once) listed('london-10', 'the list in New York', m10, ny)
  if (every) listed('monday-20', 'the list in New York', m20, ny)
  await w.walk(m10 + 10 * MINUTE, [m20, m10, moment('2027-01-04', '20:00', ny), moment('2027-01-05', '10:00', ny)], { leap: true })
  if (once) heard('london-10', '«5 января в 10:00, встреча в Лондоне»', [m10], lon)
  if (every) heard('monday-20', '«каждый понедельник в 20:00 созвон с Лондоном», heard in New York', [m20], lon)
  const n = w.heard.length
  await w.walk(summer + 10 * MINUTE, [summer, summer + HOUR], { leap: true })
  if (every) heard('monday-20', 'the same call after London went over to summer', [summer], lon, n)
}

/** Things of another city, set in Madrid (1036-7): by the city's bare name, by the point of a place they keep, moved by words to another hour, and an hour of their own for a thing in London. Then their clock goes to Vladivostok: each keeps its moment and rings once. */
async function abroad({ w, heard, row, machine, person }) {
  if (!w.has('projects.mjs') || !existsSync(join(folder, 'lib', 'cron', 'place-hour.mjs'))) return row(true, 'things of another city', 'this element keeps no matters and no places')
  const lon = 'Europe/London', vvo = 'Asia/Vladivostok', day = '2027-01-05', own = (...p) => import(pathToFileURL(join(folder, 'lib', ...p)).href), last = (r) => r.out.split('\n').at(-1).slice(0, 170), due = []
  /** A matter with its hour by the element's own command; `zone` — by whose clock it is to ring, `walls` — the two hours the agent is given to say. */
  const add = (id, words, hour, zone, walls, ...more) => {
    const r = w.run('projects.mjs', 'add', 'customers/new', id, '--text', id, '--at', `${day} ${hour}`, '--event', id, ...more), said = r.out.split('\n').find((l) => l.startsWith('===HOUR===')) ?? ''
    if (r.rc !== 0) { row(false, words, `the pen did not take it: ${last(r)}`); return null }
    row(walls.every((h) => said.includes(h)), `${words}, what the agent is given to say`, said.slice(11, 170).trim() || 'nothing')
    due.push([id, words, moment(day, hour, zone), zone])
    return /\bm[a-z0-9]{15,}\b/.exec(r.out)?.[0] ?? null
  }
  add('city-10', '«встреча в Лондоне в 10:00»', '10:00', lon, ['10:00', '11:00'], '--place', 'Лондон')
  const Database = createRequire(join(folder, 'package.json'))('better-sqlite3'), db = new Database(join(w.svc, 'app.db')), [{ addMyPlace }, { sqlOnFile }] = [await own('projects', 'my-places.mjs'), await own('projects', 'store.mjs')]
  await addMyPlace(sqlOnFile(db), { name: 'офис Джона', lat: 51.5074, lon: -0.1278, kind: 'other', source: 'map' })
  db.close()
  const kept = add('kept-14', '«в 14:00 в офисе Джона», a place of theirs in London', '14:00', lon, ['14:00', '15:00'], '--place', 'офис Джона')
  add('own-18', '«в Лондоне в 18:00 по моему времени»', '18:00', person, ['18:00'], '--place', 'Лондон', '--tz', person)
  if (kept) {
    const r = w.run('projects.mjs', 'next', kept, 'kept-14', '--at', `${day} 16:00`), words = '«перенеси на 16»: London’s sixteen'
    if (r.rc === 0) due.splice(1, 1, ['kept-14', words, moment(day, '16:00', lon), lon])
    else row(false, words, `the pen did not take it: ${last(r)}`)
  }
  w.zone(vvo)
  const theirs = ['10:00', '14:00', '16:00', '18:00'].flatMap((h) => [lon, person, machine, vvo].map((z) => moment(day, h, z))).filter((t) => t > w.now())
  await w.walk(moment(day, '20:00', lon), theirs, { leap: true })
  for (const [id, words, t, zone] of due) heard(id, `${words}, heard in Vladivostok`, [t], zone)
}

/** The person has moved (1036-6): Madrid yesterday, London today. Their phone tells the element's own door where it stands, as the page does; they are asked once, an hour named in the meantime waits, and one answer settles all. */
async function moved({ w, pen, heard, row, person }) {
  if (!w.has('clock.mjs') || !existsSync(join(folder, 'lib', 'clock-moved.mjs'))) return row(true, 'they have moved', 'this element never asks: nothing here opens on their phone')
  const lon = 'Europe/London', { mintTicket } = await import(pathToFileURL(join(folder, 'lib', 'auth', 'telegram-ticket.mjs')).href)
  /** The door of the clock, from the phone of the element's person: Telegram gives their Mini App a fresh ticket at every opening. */
  const door = async (body) => (await fetch(`${w.url}/en/tg/api/clock`, { ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}), headers: { 'content-type': 'application/json', cookie: `fractera-telegram=${mintTicket(w.person, 'stand', w.now())}`, origin: w.url, 'sec-fetch-site': 'same-origin' } })).json()
  const opens = (tz, off, before) => door({ do: 'here', phone: { tz, off }, before }), alarms = () => w.heard.filter((h) => h.by === 'sendMessage' && h.keys?.keyboard).length // 639: исчезает — what the false Telegram of the stand heard, nothing is sent
  const until = async (done) => { for (let i = 0; i < 60 && !done(); i++) await new Promise((r) => setTimeout(r, 50)) }, settle = async (n) => { await until(() => alarms() >= n); return alarms() }
  const receipts = () => w.heard.filter((h) => h.by === 'sendMessage' && h.keys?.remove_keyboard) // 639: исчезает — what the false Telegram of the stand heard, nothing is sent
  const a = pen('madrid-18', 'left behind: «послезавтра в 18:00» of Madrid', '--time', '18:00', '--repeat', 'once', '--start', '2027-01-07')
  const b = pen('daily-08', 'what repeats: «каждый день в 08:00»', '--time', '08:00', '--repeat', 'daily', '--start', '2027-01-06')

  const home = await opens(person, 60, null)
  row(home.ok && home.road === 'same' && !home.moved && alarms() === 0, 'at home their phone is heard and nothing is asked', home.road ?? JSON.stringify(home).slice(0, 170))
  const away = await opens(lon, 0, person), first = await settle(1), again = await opens(lon, 0, person)
  row(away.road === 'moved' && away.moved?.tz === lon && away.tz === person && first === 1, 'in London they are asked, on the home and in the chat, and the clock goes on by Madrid', `${away.road}, the clock ${away.tz}, alarms ${first}`)
  row(again.road === 'stands' && again.moved?.tz === lon && (await settle(2)) === 1, 'another opening: the same question, no second alarm', `${again.road}, alarms ${alarms()}`)
  const early = w.run('calendar.mjs', 'add', '--event', 'node-notice', '--name', 'early-15', '--message', 'early-15', '--time', '15:00', '--repeat', 'once', '--start', '2027-01-06')
  row(early.rc !== 0 && !w.plan().schedules.some((s) => s.name === 'early-15'), 'an hour named before they answered is taken by neither of the two clocks', early.rc === 0 ? 'taken in silence' : early.out.split('\n').at(-1).slice(0, 170))
  const yes = await door({ do: 'confirm', tz: lon, phone: { tz: lon, off: 0 } }), seen = await door()
  row(yes.ok && yes.kept?.tz === lon && !seen.moved && seen.tz === lon, '«Да, совпадает»: the clock is London’s and nothing is asked', `${seen.tz}, asked ${Boolean(seen.moved)}`)
  await until(() => receipts().length)
  row(/madrid-18/.test(receipts()[0]?.text ?? ''), 'the chat hears it too: its list is closed, and what stays by Madrid is named', (receipts()[0]?.text ?? 'nothing').replace(/\s+/g, ' ').slice(0, 170))
  const told = w.heard.length // the receipt names the entries: from here on only what rings is counted
  const c = pen('early-15', 'the same hour after the answer', '--time', '15:00', '--repeat', 'once', '--start', '2027-01-06')
  const stay = await opens(lon, 0, lon), desk = await opens(person, 60, person), paris = await opens('Europe/Paris', 60, person)
  row(!stay.moved && !desk.moved && !paris.moved && alarms() === 1, 'a phone that stays, a computer left at home in Madrid, the same one in Paris: silence', [stay, desk, paris].map((x) => x.road).join(', '))

  const eight = moment('2027-01-06', '08:00', lon), three = moment('2027-01-06', '15:00', lon), left = moment('2027-01-07', '18:00', person)
  await w.walk(left + 10 * MINUTE, [eight, eight - HOUR, three, three - HOUR, eight + 24 * HOUR, eight + 23 * HOUR, left, left + HOUR], { leap: true })
  if (b) heard('daily-08', 'what repeats goes by London', [eight, eight + 24 * HOUR], lon, told)
  if (c) heard('early-15', '«в 15:00», said in London', [three], lon, told)
  if (a) heard('madrid-18', 'left behind: «18:00» of Madrid', [left], person, told)

  const back = await opens(person, 60, lon), n = await settle(2)
  row(back.road === 'moved' && back.moved?.tz === person && n === 2, 'the flight home asks again', `${back.road}, alarms ${n}`)
  const stays = await door({ do: 'confirm', tz: lon, sure: true, phone: { tz: person, off: 60 } }), other = await opens(person, 60, null)
  row(stays.ok && stays.kept?.tz === lon && !other.moved && (await settle(3)) === 2, '«Остаюсь по Лондону»: the clock goes on, and a new device in Madrid does not ask the same', `${stays.kept?.tz}, ${other.road}`)
}

/** A calendar of before the zones: a matter's hour stands there turned into the machine's, a plain one as it was said; then the person confirms their clock. A native element kept hours of the machine alone (the deep memory's
 *  were turned into them, 902-3): they stay by it. */
async function before({ w, heard, row, machine, person }) {
  const day = dayIn(w.now(), person, 1), at = moment(day, '14:00', person), said = moment(day, '16:00', person), eight = moment(day, '08:00', person), machines = moment(day, '16:00', machine)
  const native = !existsSync(join(folder, 'lib', 'cron', 'zoned.mjs')), rings = native ? machines : said
  const matters = w.has('projects.mjs') ? [['old-14', at], ['old-08', eight]].filter(([id, t]) => { const [d, h] = wall(t, person).split(' '); return w.run('projects.mjs', 'add', 'customers/new', id, '--text', id, '--at', `${d} ${h}`, '--event', id).rc === 0 }) : []
  w.zone(null)
  const old = w.plan().schedules.map((s) => { // as the version before wrote them: no zone, a matter's hour by the machine's wall
    const { tz, said: _, ...e } = s, m = matters.find(([id]) => (s.name ?? '').includes(id) && !Number.isInteger(s.check))
    if (!m) return e
    const [start, time] = wall(m[1], machine).split(' ')
    return { ...e, start, time, ...(m[0] === 'old-08' ? { repeat: 'daily' } : {}) }
  })
  w.calendar({ repeatsPaused: false, schedules: [...old, { id: 'plain-16', event: 'node-notice', name: 'plain-16', message: 'plain-16', saidAt: new Date(w.now()).toISOString(), time: '16:00', repeat: 'once', start: day, enabled: true }] })
  await w.walk(w.now() + 3 * MINUTE)
  w.zone(person)
  await w.walk(rings + 10 * MINUTE, [eight, at, said, machines, moment(day, '08:00', machine)], { leap: true })
  if (native) return heard('plain-16', 'an hour of before stays by the clock of the machine that wrote it', [rings], machine)
  if (matters.length) { heard('old-14', 'a matter’s hour of before keeps its moment', [at], person); heard('old-08', 'a matter’s daily hour of before: 08:00 of the person', [eight], person) }
  heard('plain-16', 'a plain hour of before is read as it was said', [said], person)
  const z = w.plan().zoned
  row(z?.ahead === matters.length + 1, 'they are told how many hours ahead to look at', `${JSON.stringify(z ?? null)}, entries ahead: ${matters.length + 1}`)
}

/** It sleeps, and the core alone reads its calendar and raises it two minutes before (663-4). Meanwhile its person told their clock in another element of theirs, and the node handed it over: the hours a matter had before the
 *  zones are still the machine's in this file, they are turned only when the element is up. Their west of the machine is the hard side: read by their wall, such an hour is hours late. */
async function asleep({ w, pen, heard, row, reads, person, machine }) {
  const day = dayIn(w.now(), person, 1), at = moment(day, '14:00', person), said = '«завтра в 14:00», the element sleeps'
  if (w.has('projects.mjs')) {
    const r = w.run('projects.mjs', 'add', 'customers/new', 'asleep-14', '--text', 'asleep-14', '--at', `${day} 14:00`, '--event', 'asleep-14')
    if (r.rc !== 0) return row(false, said, `the pen did not take it: ${r.out.split('\n').at(-1).slice(0, 170)}`)
    const [start, time] = wall(at, machine).split(' ')
    w.zone(null)
    w.calendar({ repeatsPaused: false, schedules: w.plan().schedules.filter((s) => s.name === 'asleep-14').map(({ tz, said: _, ...s }) => ({ ...s, start, time })) }) // as the version before wrote a matter's hour
  } else if (!pen('asleep-14', said, '--time', '14:00', '--repeat', 'once', '--start', day)) return
  await w.sleep()
  w.zone(person)
  const { wake } = reads(w.now() + MINUTE, at + 48 * HOUR), say = (t) => (t ? `${wall(t, person).slice(5)} in ${CITY[person]} (${wall(t, machine).slice(11)} on the server)` : 'never')
  row(wake === at, 'the core finds the minute in the calendar of one that sleeps', `${say(wake)}${wake === at ? '' : `; it is ${say(at)}`}`)
  await w.rise((wake ?? at) - 2 * MINUTE)
  await w.walk(Math.max(at, wake ?? 0) + 10 * MINUTE, [at])
  heard('asleep-14', `${said} and is raised for it`, [at], person)
}

if (!existsSync(join(folder, 'lib', 'cron'))) end(0, `===STAND_TWO_PLACES_OK=== ${basename(folder)} keeps no calendar: nothing here lives by an hour`)
const server = built(), t0 = Date.now()
const noon = '2026-12-29T12:00:00Z' // 22:00 in Vladivostok, 13:00 in Madrid: his «tomorrow»
const lives = [
  ...PAIRS.map(([machine, person]) => () => life(`The server in ${CITY[machine]}, the person in ${CITY[person]}: a day`, server, { machine, person, at: noon }, firstDay)),
  () => life('They fly from Vladivostok to New York', server, { machine: 'Europe/Madrid', person: 'Asia/Vladivostok', at: '2026-12-29T21:45:00Z' }, flight),
  () => life('The nights the clocks change in Madrid, the server in Vladivostok', server, { machine: 'Asia/Vladivostok', person: 'Europe/Madrid', at: '2027-03-27T01:00:00Z' }, season),
  () => life('Nobody has confirmed the clock yet', server, { machine: 'Europe/Madrid', person: 'Asia/Vladivostok', at: noon }, unknown),
  () => life('An hour of London, set in Vladivostok, heard in New York', server, { machine: 'Europe/Madrid', person: 'Asia/Vladivostok', at: '2027-01-01T12:00:00Z' }, place),
  () => life('Things in London, set in Madrid, heard in Vladivostok, the server in Kolkata', server, { machine: 'Asia/Kolkata', person: 'Europe/Madrid', at: '2027-01-04T09:00:00Z' }, abroad),
  () => life('The calendar of before the zones, then the clock is confirmed', server, { machine: 'Europe/Madrid', person: 'Asia/Vladivostok', at: noon }, before),
  () => life('They have moved: Madrid yesterday, London today, the server in Vladivostok', server, { machine: 'Asia/Vladivostok', person: 'Europe/Madrid', at: '2027-01-05T09:12:00Z' }, moved),
  () => life('It sleeps in Madrid, its person is in New York, and the core raises it', server, { machine: 'Europe/Madrid', person: 'America/New_York', at: noon }, asleep),
].filter((_, i) => pick === null || pick.includes(i))
// three worlds side by side: each is a server of its own, and the node beside them must have its memory
await Promise.all([0, 1, 2].map(async () => { while (lives.length) await lives.shift()() }))
const red = rows.filter((r) => !r.ok)
end(red.length ? 1 : 0, `\n===STAND_TWO_PLACES_${red.length ? 'FAILED' : 'OK'}=== ${basename(folder)}: ${rows.length - red.length} of ${rows.length} right, ${Math.round((Date.now() - t0) / 1000)} s`)
