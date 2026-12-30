'use strict'
// WHO OF THE NODE IS TO WORK AND DOES NOT (node step 1038-13).
// ✗ The owner's node, 2026-12-30, 21:41 and again 22:07 UTC: its machine went down for a restart, the system ended some processes a moment before pm2's
// daemon, and the daemon wrote its list as it stood that second: the gatekeeper «stopped», the first time the core's watch too. At the boot pm2
// brings a stopped one back as stopped: nobody would have woken a sleeping element or noticed a silent core, and no line said so. By the log the same
// on 23 Nov, 3 and 7 Dec. So somebody looks: right after the boot's `resurrect` (scripts/boot.mjs, macOS), and once after every start of the core on
// every system (`instrumentation.ts` → `boot.mjs --look`): a server's own systemd calls `pm2 resurrect` and asks nobody.
//   due(root)          who is to work: the core, its watch, every element that is on and installed, the gatekeeper, the elements' watch
//   resting(root)      why nobody is started this minute (a build's lid, an update, a deploy of an element), or null
//   raise(root)        one look: whoever of them stands is started; the list is saved when all work → { started, silent, why? }
//   afterStart(root)   the look after a start: a lid nobody holds any more is opened (a build that went down with the machine), then `raise`
//   boot(root, …)      the boot itself: the files of a cut core build go back first, then pm2's list, then `afterStart`
// Never touched: an element that is off or asleep, and the quick tunnel (started anew it is a new address, and `serve:unpublish` leaves it stopped by
// the person's word). The tunnel of an own domain keeps its name for good: known to pm2 and standing, it is started.
const path = require('node:path')
const lid = require('../deploy/quiet-build.cjs')
const cut = require('../deploy/update-cut.cjs')
const power = require('../web4-items/element-power.cjs')

const CORE = 'fractera-web4'
const WATCH = 'fractera-web4-watch'
const DOMAIN = 'fractera-web4-domain'

function due(root) {
  let services = []
  try { services = power.readRegistry(root).services ?? [] } catch { /* no registry: the core alone */ }
  const elements = services.filter((s) => !power.isOff(s) && lid.startable(s, root)).map((s) => `fractera-svc-${s.id}`)
  return [CORE, WATCH, ...elements, ...(elements.length ? lid.HELPERS : [])] // the two helpers live where an element does, as in ecosystem.config.cjs
}

function resting(root) {
  if (lid.held(root)) return 'the lid of a core build is not open yet'
  if (cut.busy(root)) return 'the node is being updated'
  if (require('../deploy/deploy-lock.cjs').isRunning()) return 'an element is being deployed'
  return null
}

const look = (root) => { const list = lid.pm2List(); return list && new Map(lid.nodeApps(root, list).map((a) => [a.name, a.pm2_env?.status])) }

function raise(root, { say = console.log } = {}) {
  const now = look(root)
  // a copy of the core served without pm2 (a workshop, a test) raises nobody: the names are the live node's
  if (!now?.has(CORE)) { const why = now ? 'pm2 does not hold this node' : 'pm2 does not answer'; say(`nobody is looked at: ${why}`); return { started: [], silent: [], why } }
  const names = [...due(root), ...(now.has(DOMAIN) ? [DOMAIN] : [])]
  const idle = names.filter((n) => !lid.WORKS.has(now.get(n)))
  for (const n of idle) lid.pm2run(now.has(n) ? ['start', n] : ['start', path.join(root, 'ecosystem.config.cjs'), '--only', n], root)
  const after = idle.length ? look(root) : now
  const silent = names.filter((n) => !lid.WORKS.has(after?.get(n)))
  if (idle.length && !silent.length) lid.pm2run(['save'], root) // the next boot brings the whole list
  say(idle.length ? `stood and were started: ${idle.join(', ')}${silent.length ? `; silent still: ${silent.join(', ')}` : ''}` : 'everybody of the node works')
  return { started: idle, silent }
}

function afterStart(root, { say = console.log } = {}) {
  const why = resting(root)
  if (why) { say(`nobody is looked at: ${why}`); return { started: [], silent: [], why } }
  if (lid.readState(root)) lid.openLid(root, say)
  return raise(root, { say })
}

function boot(root, { resurrect, say = console.log }) {
  const update = cut.deadRun(root)
  if (!update) lid.mendCut(root, say) // a core build that went down with the computer: its files are in their places before anybody starts on them
  resurrect()
  if (!update) return afterStart(root, { say })
  // its recovery is launched by the core's start (update-cut.cjs), closes the lid again and brings the rest back itself: nobody is started beside it
  if (!lid.WORKS.has(look(root)?.get(CORE))) lid.pm2run(['start', CORE], root)
  say(`an update was cut at «${update.stage}»: the core's start takes it over`)
  return { started: [CORE], silent: [] }
}

module.exports = { due, resting, raise, afterStart, boot }
