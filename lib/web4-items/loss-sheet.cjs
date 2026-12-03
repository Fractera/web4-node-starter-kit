'use strict'
// THE LOSS SHEET OF AN ELEMENT — WHAT ITS DELETION TAKES AWAY (node step 903-1). The fractera.ai server's report, forwarded by Roma
// 2026-12-03 (Telegram 3238): «Удали все существующие кастомные элементы … скорее всего у тебя был один только тест» — the registry held
// the node's root site and the Fractera store; only the agent's own caution saved them. The name check of the delete door stops a typo,
// never a misread wish. This sheet says what is lost, and marks an element LIVE: then no agent may delete it — only the person's own
// press in a window that showed this very sheet (its fingerprint comes back with the press). No model, no network.
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const paths = require('./paths.cjs')
const elementApp = require('./element-app.cjs')

const BIG = 10 * 1024 * 1024 // a data space above this is somebody's work
const DB = /\.(db|sqlite3?)$/i
// ✗ measured 2026-12-03 17:20 on this node: every custom element declares its template's own capabilities (its site, its shell, following
// the settings) — those serve nobody else; only a capability beyond them means other elements call it
const OWN = new Set(['site', 'element-site', 'site-shell', 'current-user', 'follow-settings', 'redraw-pages'])

function readRegistry(root) {
  try { return JSON.parse(fs.readFileSync(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')) } catch { return { services: [] } }
}

// the size of a folder and its databases, three levels down at most (a data space is shallow; node_modules never lives there)
function walk(dir, depth = 0, out = { bytes: 0, dbs: [] }) {
  let list = []
  try { list = fs.readdirSync(dir, { withFileTypes: true }) } catch { return out }
  for (const e of list) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) { if (depth < 3 && e.name !== 'node_modules') walk(p, depth + 1, out) } else if (e.isFile()) {
      try { out.bytes += fs.statSync(p).size } catch { /* gone */ }
      if (DB.test(e.name)) out.dbs.push(path.relative(dir, p) || e.name)
    }
  }
  return out
}

/**
 * The sheet: `{ id, serves: string[], rootDomain, dataBytes, databases: string[], app, provides: string[], live, why: string[], fingerprint }`.
 * @param {string} root @param {string} id
 */
function lossSheet(root, id) {
  const reg = readRegistry(root)
  const entry = (reg.services ?? []).find((s) => s && s.id === id) ?? null
  let pub = null
  try { pub = require('../domain/public-auth.cjs').publicAuth(root) } catch { /* no domain */ }
  const address = (() => { try { return paths.addressOf(id, root) ?? id } catch { return id } })()
  const rootDomain = id === 'root' && Boolean(pub)
  const serves = pub ? [rootDomain ? `https://${pub.siteHost}` : `https://${address}.${pub.zone}`] : []
  const data = walk(path.join(root, 'data', 'services', id))
  const app = (() => { try { return elementApp.appOf(id, root, reg) } catch { return 'project' } })()
  const provides = Array.isArray(entry?.provides) ? entry.provides.filter((x) => typeof x === 'string' && !OWN.has(x)) : []
  const why = []
  if (id === 'root') why.push('root-site')
  if (app === 'own') why.push('own-app')
  if (provides.length) why.push('serves-others')
  if (data.dbs.length) why.push('databases')
  if (data.bytes > BIG) why.push('big-data')
  const sheet = { id, serves, rootDomain, dataBytes: data.bytes, databases: data.dbs.slice(0, 20), app, provides, live: why.length > 0, why }
  return { ...sheet, fingerprint: fingerprint(sheet) }
}

/** What the window showed: the press must carry it back, so a sheet nobody saw can never authorise a live deletion. */
function fingerprint(sheet) {
  const { id, serves, dataBytes, databases, app, provides, why } = sheet
  return crypto.createHash('sha256').update(JSON.stringify({ id, serves, mb: Math.round(dataBytes / 1048576), databases, app, provides, why })).digest('hex').slice(0, 16)
}

module.exports = { lossSheet, fingerprint, BIG }
