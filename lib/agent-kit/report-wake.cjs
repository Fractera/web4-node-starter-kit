// «DONE» WAKES RELIABLY — A REPORT WITHOUT «DONE» (node step 946-4). fractera.ai's main agent, 2026-12-10 (forwarded by Roma 2026-12-11,
// Telegram 415): «В 11:46 сайт сохранил отчёт, но меня это не разбудило, и готовая правка пролежала три часа. После этого я стал опрашивать
// элемент сам» — the polling that then made it deaf for ten minutes. An element's `npm run reply-core` only writes
// `data/services/<id>/core-report.json`; the main agent wakes on the element's «done». An element that saved its report and ended its turn
// without «done» left the main agent waiting.
// So: the pulse of an element's turn end starts this, detached, with a grace (the element's own «done» usually follows its report within
// seconds and wakes the main agent the usual way — `markDelivered` from mount.cjs). After the grace: a report newer than the last one
// delivered, for an element the main agent leads (its task — `woken-by-main.json`, or supervision) → the main agent wakes with it, once.
// No model; never the main agent's own session; never a report older than an hour.
//   node report-wake.cjs <node root> <element> [graceMs]
'use strict'
const fs = require('node:fs')
const path = require('node:path')

const FRESH_MS = 60 * 60_000
const GRACE_MS = 45_000

const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return null } }
const markFile = (root, id) => path.join(root, 'data', 'services', id, 'core-report-woke.json')

/** The report this element saved, or null. */
function reportOf(root, id) {
  const r = readJson(path.join(root, 'data', 'services', id, 'core-report.json'))
  return r && typeof r.text === 'string' && Number.isFinite(Date.parse(r.at)) ? r : null
}

/** Did the main agent give this element its work? (a task — npm run task — or its lead by supervision) */
function ledByMain(root, id) {
  if (Object.prototype.hasOwnProperty.call(readJson(path.join(root, 'data', 'node', 'woken-by-main.json')) ?? {}, id)) return true
  try { return require(path.join(root, 'lib', 'web4-items', 'supervision.cjs')).byMain(id, root) } catch { return false }
}

/** «done» delivered the report the usual way (or this file did): it is not delivered twice. */
function markDelivered(root, id) {
  const r = reportOf(root, id)
  if (!r) return
  try { fs.writeFileSync(markFile(root, id), JSON.stringify({ at: r.at })) } catch { /* the folder is the element's own — next time */ }
}

/** → the text to wake the main agent with, or null; marks it delivered. */
function due(root, id, now = Date.now()) {
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(String(id)) || id === 'build') return null
  const r = reportOf(root, id)
  if (!r || now - Date.parse(r.at) > FRESH_MS) return null
  if (readJson(markFile(root, id))?.at === r.at) return null
  if (!ledByMain(root, id)) return null
  markDelivered(root, id)
  const nodeLine = require('./node-line.cjs')
  return `${nodeLine.head('report', id)}Node: the agent of element ${id} saved its report for you and ended its turn without «done» (step 946-4) — its words: «${r.text.slice(0, 1500)}». Check it by effect (npm run state -- ${id}), then go on: the next task, or npm run close -- ${id}.`
}

module.exports = { due, markDelivered, reportOf, ledByMain, FRESH_MS, GRACE_MS }

if (require.main === module) {
  const [root, id, grace] = process.argv.slice(2)
  setTimeout(async () => {
    try {
      const text = due(root, id)
      if (text) {
        const why = await require('../deploy/agent-return.cjs').wakeMainByNode(root, text)
        console.log(`[report-wake] ${id} → the main agent: ${why ? `not woken (${why})` : 'woken'}`)
      }
    } catch { /* never breaks anything */ }
    process.exit(0)
  }, Number(grace) >= 0 ? Number(grace) : GRACE_MS)
}
