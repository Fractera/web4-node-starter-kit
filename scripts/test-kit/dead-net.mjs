// A NETWORK THAT DIES INSIDE THE UPDATER (node step 1032, part 1; `scripts/node-update.test.mjs`, cases A and B). Loaded into every process of
// an update by `NODE_OPTIONS=--import`, it acts only in the updater itself (`node-update.mjs`, its recovery included) and only while the
// update's state stands at one of the stages named: `DEAD_NET=<how>@<stage>[,<stage>]`.
//   never — a request never answers and holds nothing: no socket, no timer. ✗ fractera.ai, 2026-12-28: at the last look of a return the
//           process ran out of anything to wait for and ended by itself, «Detected unsettled top-level await», the state `running` for good.
//   die   — the process ends by itself at that request (code 13): whatever kills an updater from inside, its end must be taken over.
import { EventEmitter } from 'node:events'
import { readFileSync } from 'node:fs'
import http from 'node:http'
import { join } from 'node:path'

const [how, at = ''] = (process.env.DEAD_NET ?? '').split('@')
if (how && /[\\/]node-update\.mjs$/.test(process.argv[1] ?? '')) {
  const stage = () => { try { return JSON.parse(readFileSync(join(process.cwd(), 'data', 'node', 'node-update.json'), 'utf8')).stage } catch { return null } }
  const dead = () => {
    if (!at.split(',').includes(stage())) return false
    if (how === 'die') process.exit(13)
    return true
  }
  const realFetch = globalThis.fetch
  globalThis.fetch = (...a) => (dead() ? new Promise(() => {}) : realFetch(...a))
  const realRequest = http.request
  http.request = (...a) => {
    if (!dead()) return realRequest.apply(http, a)
    const silent = new EventEmitter()
    return Object.assign(silent, { end: () => silent, destroy: () => silent, setTimeout: () => silent, setHeader: () => {}, write: () => true })
  }
}
