// WHAT THE STAND «MADRID–VLADIVOSTOK» TELLS A PROCESS ABOUT ITS WORLD (core step 1036-2): `node --import <this file>`, for the element's server and
// for every command of its agent. Four things, each the stand's and not this machine's:
//   the moment    `STAND_CLOCK` — a small file `{ at, real }`: it is `at` since the real moment `real`, and time goes on from there. The stand writes
//                 the file again and the whole world is an hour, a day or a season further;
//   the minute    a timer of a minute comes twenty-five times a second, so that a day of the element's own clock passes in half a minute of ours;
//   the system    Linux for the element's own code, as on a person's server; the zone, the HOME and the PATH come with the environment;
//   the outside   Telegram is the stand's own listener (`STAND_NET`); any other address off this machine is not there.
import { readFileSync } from 'node:fs'
import { syncBuiltinESMExports } from 'node:module'
import os from 'node:os'

const FILE = process.env.STAND_CLOCK, NET = process.env.STAND_NET
const Real = Date, real = Real.now.bind(Real)
let read = -1e9, state = null
function now() {
  const t = performance.now()
  if (t - read > 10) { read = t; try { state = JSON.parse(readFileSync(FILE, 'utf8')) } catch { /* it is being written: what was read before holds */ } }
  return state ? Math.round(state.at + real() - state.real) : real()
}
globalThis.Date = new Proxy(Real, {
  construct: (t, a, made) => Reflect.construct(t, a.length ? a : [now()], made),
  apply: () => new Real(now()).toString(),
  get: (t, k, r) => (k === 'now' ? now : Reflect.get(t, k, r)),
})

const every = globalThis.setInterval, later = globalThis.setTimeout
/** The same timer under another delay, with everything Node keeps on it (`util.promisify`). */
const as = (timer, delay) => Object.defineProperties((fn, ms, ...a) => timer(fn, delay(fn, ms), ...a), Object.getOwnPropertyDescriptors(timer))
globalThis.setInterval = as(every, (fn, ms) => (ms === 60_000 ? 40 : ms))
globalThis.setTimeout = as(later, (fn, ms) => (ms > 1000 && ms <= 61_000 && /setInterval/.test(String(fn)) ? 40 : ms)) // the wait for the first whole minute

// the element's own code asks — a server's Linux; a package with a part built for this machine (the image library) hears the truth
const mine = process.platform, asked = () => (/node_modules|\(node:|at node:/.test(new Error().stack.split('\n')[3] ?? '') ? mine : 'linux')
Object.defineProperty(process, 'platform', { get: () => asked() })
os.platform = () => asked()
syncBuiltinESMExports()

const out = globalThis.fetch
/** What goes to the stand's listener carries the moment it was sent at: a message that is slow to arrive on a loaded machine is not one that was sent a minute late. */
const stamped = (init) => { const at = String(now()); return { ...init, headers: { ...Object.fromEntries(new Headers(init?.headers)), 'x-stand-at': at } } } // the moment first: the first Headers of a process wakes its whole net
globalThis.fetch = (to, init) => {
  const url = String(to?.url ?? to)
  if (url.startsWith('https://api.telegram.org/')) return out(url.replace('https://api.telegram.org', `${NET}/telegram`), stamped(init))
  if (NET && url.startsWith(NET)) return out(to, stamped(init))
  return /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])[:/]/.test(url) || !/^https?:/.test(url) ? out(to, init) : Promise.reject(new TypeError(`fetch failed: the stand has no such address (${new URL(url).host})`))
}
