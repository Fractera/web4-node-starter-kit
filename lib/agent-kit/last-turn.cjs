'use strict'
// HOW AN AGENT'S LAST TURN ENDED (node step 1003-3) — asked before anything is said to an agent the node brings back. ✗ 2026-12-26 14:50: a core
// build called everyone it had stopped with «go on from where you stopped»; «Браузер», whose work was finished an hour before, read its whole
// conversation again (360 thousand tokens written into the cache) to answer «моя работа была закончена до неё». Words go only to a cut turn.
// The pulse says it (`pulse.cjs`, `data/services/<id>/pulse.json`): the entries of the conversation the session really runs
// (`session-mode.json`); `open` — what still ran in the background when the turn ended (Claude Code's Stop hook: `background_tasks`,
// `session_crons`; measured on 2.1.358): that work died with the session, so the turn counts as cut.
const fs = require('node:fs')
const path = require('node:path')

const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return null } }

/** → { how: 'ended' | 'cut' | null, from } — `from`: when that turn began; null: the pulse does not say (an older record, another conversation). */
function lastTurn(root, id) {
  const dir = path.join(root, 'data', 'services', String(id))
  const talk = readJson(path.join(dir, 'session-mode.json'))?.conversation
  const all = readJson(path.join(dir, 'pulse.json'))?.history
  const own = Array.isArray(all) && talk ? all.filter((e) => e?.session === talk && e.event !== 'session-end') : []
  if (!own.length) return { how: null, from: null }
  if (own[0].event !== 'turn-end') return { how: 'cut', from: own[0].at ?? null }
  let from = null
  for (const e of own.slice(1)) { if (e.event !== 'turn-start') break; from = e.at }
  if (typeof own[0].open !== 'number') return { how: null, from }
  return { how: own[0].open ? 'cut' : 'ended', from }
}

/** May a long idle conversation begin anew: its last turn ended and wrote the state record a fresh session goes on from. Otherwise it is resumed. */
function startsFresh(root, id, cwd) {
  const t = lastTurn(root, id)
  if (t.how !== 'ended' || !t.from) return false
  const record = id === 'build' ? ['development-docs', 'development-steps', 'current-steps.md'] : ['development-docs', 'current-step.md']
  try { return fs.statSync(path.join(cwd, ...record)).mtimeMs > Date.parse(t.from) } catch { return false }
}

module.exports = { lastTurn, startsFresh }
