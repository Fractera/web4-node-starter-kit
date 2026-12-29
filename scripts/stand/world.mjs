// THE WORLD OF THE STAND «MADRID–VLADIVOSTOK» (core step 1036-2): an element's own built server and its agent's own commands, on a machine in one
// place, with a person in another. Nothing here knows how the element counts: the stand sets the moment, uses the doors and the pens there are,
// and hears what reaches the person. Used by scripts/stand-two-places.mjs.
import { spawn, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const MINUTE = 60_000
const PRELOAD = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), 'clock.mjs')).href
const PERSON = '7001'
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms))

// ── moments, counted apart from any element's code ────────────────────────────────────────────────────────────────────────────────────────
const shown = new Map()
/** «2026-12-30 14:00» — the wall of that zone at that moment. */
export function wall(t, zone) {
  if (!shown.has(zone)) shown.set(zone, new Intl.DateTimeFormat('en-CA', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }))
  const p = Object.fromEntries(shown.get(zone).formatToParts(t).map((x) => [x.type, x.value]))
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`
}
/** The first moment at which the wall of that zone shows this hour; an hour the clocks jumped over — the first one that is there. */
export function moment(day, time, zone) {
  const want = `${day} ${time}`, about = Date.parse(`${day}T${time}:00Z`)
  for (let m = -15 * 60; m <= 15 * 60; m += 15) if (wall(about + m * MINUTE, zone) === want) return about + m * MINUTE
  for (let m = -15 * 60; m <= 15 * 60; m++) if (wall(about + m * MINUTE, zone) > want) return about + m * MINUTE
  throw new Error(`no such hour: ${want} ${zone}`)
}
/** The day on that wall, so many days on. */
// @utc — days are counted on from noon of a day that was read off the wall: the name of a day, no clock
export const dayIn = (t, zone, on = 0) => new Date(Date.parse(`${wall(t, zone).slice(0, 10)}T12:00:00Z`) + on * 864e5).toISOString().slice(0, 10)

const write = (file, text) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(`${file}.new`, text); renameSync(`${file}.new`, file) }

/**
 * The world is made and its server runs.
 * @param {{ folder: string, server: string, machine: string, person: string, at: number, loud?: boolean }} o
 */
export async function world({ folder, server, machine, person, at, loud = false }) {
  const base = mkdtempSync(join(tmpdir(), 'two-places-'))
  const el = join(base, 'element'), svc = join(base, 'svc'), clock = join(base, 'clock.json'), lived = join(base, 'beat'), tg = join(svc, 'channel', 'telegram'), bin = join(base, 'bin')
  // the element's folder as on a node: its commands and its settings are a copy (a command finds its folder by where it lies, and nothing it writes
  // may reach the workshop), the rest is looked at through links; the data begin empty
  mkdirSync(el)
  for (const d of readdirSync(folder)) {
    if (['data', 'logs', 'study', '.git', '.next', '.claude', '.env.local', 'development-docs'].includes(d)) continue
    if (['lib', 'scripts'].includes(d) || /^[A-Z-]+$/.test(d)) cpSync(join(folder, d), join(el, d), { recursive: true }); else symlinkSync(join(folder, d), join(el, d))
  }
  for (const d of [join(el, 'data'), join(base, 'home'), bin]) mkdirSync(d, { recursive: true })
  symlinkSync(process.execPath, join(bin, 'node'))
  // the calendar is the person's from the first minute: the letters a new element writes to itself are not what is looked at here
  write(join(el, 'data', 'cron.json'), JSON.stringify({ repeatsPaused: false, schedules: [] }))
  write(join(tg, 'person.json'), JSON.stringify({ lang: 'ru', id: PERSON }))
  write(join(tg, 'access.json'), JSON.stringify({ allowFrom: [PERSON] }))
  write(join(tg, '.env'), 'TELEGRAM_BOT_TOKEN=1:stand\n')
  let now = at
  const set = (t) => { now = t; write(clock, JSON.stringify({ at: t, real: Date.now() })) }
  set(at)
  /** The person's clock as the node keeps it beside their language; null — nobody has said it. */
  const zone = (tz) => (tz ? write(join(tg, 'zone.json'), JSON.stringify({ tz, at: new Date(now).toISOString(), source: 'the stand' })) : rmSync(join(tg, 'zone.json'), { force: true }))
  zone(person)

  // what reaches the person: the core's notice door, the wake of the agent, the element's own bot
  const heard = []
  const net = createServer((q, s) => {
    let body = ''
    q.on('data', (d) => { body += d }).on('end', () => {
      const j = (() => { try { return JSON.parse(body) } catch { return {} } })()
      const said = j.text ?? j.request ?? j.message ?? ''
      if (/\/api\/node\/notice|\/api\/agents\/wake|\/telegram\/.*\/send/.test(q.url)) heard.push({ at: Number(q.headers['x-stand-at']) || now, by: q.url.split('/').pop(), text: String(said), ...(j.reply_markup ? { keys: j.reply_markup } : {}) })
      const known = /\/api\/node\/notice|\/api\/agents\/wake|\/telegram\//.test(q.url)
      s.writeHead(known ? 200 : 404, { 'content-type': 'application/json' }).end(JSON.stringify(known ? { ok: true, detail: 'sent', own: 1, result: { message_id: heard.length + 1 } } : { ok: false, reason: 'the stand has no such door' }))
    })
  })
  await new Promise((ok) => net.listen(0, '127.0.0.1', ok))
  const port = net.address().port
  write(join(base, 'node', 'logs', 'runtime.json'), JSON.stringify({ port, hostname: '127.0.0.1' }))
  const free = createServer(); await new Promise((ok) => free.listen(0, '127.0.0.1', ok)); const own = free.address().port; await new Promise((ok) => free.close(ok))
  const env = {
    PATH: [bin, '/usr/bin', '/bin'].join(':'), HOME: join(base, 'home'), TMPDIR: base, LANG: 'C.UTF-8', NODE_ENV: 'production', TZ: machine,
    NODE_OPTIONS: `--import ${PRELOAD}`, STAND_CLOCK: clock, STAND_NET: `http://127.0.0.1:${port}`,
    ELEMENT_DIR: el, SERVICE_DATA_DIR: svc, NODE_DOMAIN_FILE: join(base, 'node', 'config', 'domain.json'), SETTINGS_SECRET: 'stand', ELEMENT_KEY: 'stand',
    PORT: String(own), HOSTNAME: '127.0.0.1',
  }
  const log = []
  const start = () => {
    const c = spawn(process.execPath, [server], { cwd: el, env: { ...env, STAND_BEAT: lived }, stdio: ['ignore', 'pipe', 'pipe'] })
    for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { log.push(String(d)); if (loud) process.stdout.write(d) })
    return c
  }
  let child = start()
  /** How far its server has lived: by the mark its own clock leaves, else by the timers of its process. */
  const beat = () => { try { return statSync(join(el, 'data', 'cron-beat')).mtimeMs } catch { try { return Number(readFileSync(lived, 'utf8')) } catch { return 0 } } }
  /** The element's own minute clock has begun that minute. */
  const reached = async (t) => { for (let i = 0; beat() < t; i++) { if (i > 1500 || child.exitCode !== null) throw new Error(`the element's clock did not come to ${new Date(t).toISOString()}\n${log.join('').slice(-1500)}`); await wait(10) } }
  /**
   * Lives on to that moment. Every minute of its calendar is gone through: one at a time near the moments looked at, five at a time elsewhere.
   * `leap` — the hours between those moments pass with the machine asleep, nobody counts them.
   */
  async function walk(to, near = [], { leap = false } = {}) {
    while (now < to) {
      const slow = near.some((n) => n > now - 4 * MINUTE && n < now + 9 * MINUTE), here = now - (now % MINUTE)
      const next = Math.min(to, ...near.map((n) => n - 8 * MINUTE).filter((n) => n > here + 5 * MINUTE))
      const t = slow ? Math.min(to, here + MINUTE) : leap ? Math.max(here + MINUTE, next) : Math.min(to, here + 5 * MINUTE)
      set(t + 1000)
      await reached(t)
      await wait(slow ? 90 : leap ? 250 : 15)
      now = t
    }
    await wait(250)
  }
  try { await reached(at - (at % MINUTE)) } catch (e) { end(); throw e }
  /** It is turned off, as a node lets sleep whom nobody needs now; time goes on. */
  const sleep = () => new Promise((ok) => { child.once('exit', ok); child.kill('SIGKILL') })
  /** It is up again at that moment, and its clock has begun that minute. */
  const rise = async (t) => { set(t); child = start(); await reached(t - (t % MINUTE)) }
  /** A command of the element's agent, on that machine at that moment. */
  function run(script, ...args) {
    const r = spawnSync(process.execPath, [join(el, 'scripts', script), ...args], { cwd: el, env, encoding: 'utf8' })
    return { rc: r.status, out: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim() }
  }
  function end() { child.kill('SIGKILL'); net.closeAllConnections?.(); net.close(); rmSync(base, { recursive: true, force: true }) }
  return {
    el, svc, folder, env, heard, log, run, walk, zone, sleep, rise, end, url: `http://127.0.0.1:${own}`, person: PERSON,
    has: (script) => existsSync(join(folder, 'scripts', script)),
    now: () => now,
    plan: () => JSON.parse(readFileSync(join(el, 'data', 'cron.json'), 'utf8')),
    calendar: (plan) => write(join(el, 'data', 'cron.json'), JSON.stringify(plan)),
  }
}
