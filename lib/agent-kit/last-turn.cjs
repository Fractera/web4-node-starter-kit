'use strict'
// HOW AN AGENT'S LAST TURN ENDED (node step 1003-3) — asked before anything is said to an agent the node brings back. ✗ 2026-12-26 14:50: a core
// build called everyone it had stopped with «go on from where you stopped»; «Браузер», whose work was finished an hour before, read its whole
// conversation again (360 thousand tokens written into the cache) to answer «моя работа была закончена до неё». Words go only to a cut turn.
// The pulse says it (`pulse.cjs`, `data/services/<id>/pulse.json`): the entries of the conversation the session really runs
// (`session-mode.json`); `open` — what still ran in the background when the turn ended (Claude Code's Stop hook: `background_tasks`,
// `session_crons`; measured on 2.1.358): that work died with the session, so the turn counts as cut.
const fs = require('node:fs')
const path = require('node:path')
const nodeLine = require('./node-line.cjs')
const { docsOf } = require('../web4-items/element-tree.cjs')

const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return null } }

/** → { how: 'ended' | 'cut' | null, from, open } — `from`: when that turn began; `open`: what still ran in the background at its end; null: the
 *  pulse does not say (an older record, another conversation). */
function lastTurn(root, id) {
  const dir = path.join(root, 'data', 'services', String(id))
  const talk = readJson(path.join(dir, 'session-mode.json'))?.conversation
  const all = readJson(path.join(dir, 'pulse.json'))?.history
  const own = Array.isArray(all) && talk ? all.filter((e) => e?.session === talk && e.event !== 'session-end') : []
  if (!own.length) return { how: null, from: null, open: 0 }
  if (own[0].event !== 'turn-end') return { how: 'cut', from: own[0].at ?? null, open: 0 }
  let from = null
  for (const e of own.slice(1)) { if (e.event !== 'turn-start') break; from = e.at }
  if (typeof own[0].open !== 'number') return { how: null, from, open: 0 }
  return { how: own[0].open ? 'cut' : 'ended', from, open: own[0].open }
}

/**
 * The words for a session the node restarts by itself in its same conversation (another model, the Telegram channel, another account), or '':
 * nothing of its work was cut. ✗ 2026-12-27 15:50: Roma chose Opus · max in the Mini App of «Личный Штаб» while its whole run of checks went on
 * in the background; the switch waited for the turn's end, the run died with the old process, Claude Code only noted that in the conversation
 * and began no turn, and an agent that the run was to wake stood still. `onlyOpen`: the turn itself ended well and only its background work
 * died; a turn the limit or the connection cut has roads of its own (renewed.cjs, turn-cut.cjs) and must not hear two lines.
 */
function restartLine(root, id, why, { onlyOpen = false } = {}) {
  const t = lastTurn(root, id)
  if (t.how !== 'cut' || (onlyOpen && !t.open)) return ''
  const lost = t.open
    ? `What still ran in the background when your turn ended (${t.open}: commands, clocks of the session) was stopped with the old process: it will never finish and will not wake you. Start again what you still need`
    : 'Your last turn had been cut off before its end. First look at what you had already done (git status, a message sent, a file written) and never do an outward act twice'
  return `${nodeLine.head('session-restarted', id === 'build' ? '' : id)}${why}; the node applied it when your turn ended, by a new process of the same conversation. ${lost}, and go on from where you stopped. Nothing else is new. Ask nobody; tell the person in one line only if they wait for you.`
}

/** May a long idle conversation begin anew: its last turn ended and wrote the state record a fresh session goes on from. Otherwise it is resumed. */
function startsFresh(root, id, cwd) {
  const t = lastTurn(root, id)
  if (t.how !== 'ended' || !t.from) return false
  const record = id === 'build' ? 'development-docs/development-steps/current-steps.md' : `${docsOf(cwd)}/current-step.md`
  try { return fs.statSync(path.join(cwd, record)).mtimeMs > Date.parse(t.from) } catch { return false }
}

module.exports = { lastTurn, restartLine, startsFresh }
