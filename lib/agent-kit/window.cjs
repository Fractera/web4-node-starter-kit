// THE CONTEXT WINDOW, TOLD TO THE AGENT (step 700-1). The owner 2026-11-08: «отслеживать переполнения контекста … логика перехода этого
// события не должна быть мёртвой как у функции Compact … в некоторых случаях такое действие имеет смысл выполнить даже если у тебя 60% …
// а в некоторых случаях это может быть необязательно выполнять даже если у тебя 70». So code measures and the agent decides.
// Inside a turn too (Roma, 2026-12-26, Telegram 4929: «Конечно делать , это дыра»): after a tool call (PostToolUse) the same line comes once
// for every 50 thousand tokens the window grew — a turn of an hour hears it, and a line on every call would itself fill the window.
//   as a hook (the node's bridge gives it to every session, UserPromptSubmit and PostToolUse):  node window.cjs <element id>  < hook JSON
// Reads `data/services/<id>/context.json` (written by the status line, `lib/agent-kit/limits.cjs`) and, from 250 thousand tokens, prints
// ONE line that Claude Code adds to the turn: the size and the choice. From 400 thousand the line says «now». Below — nothing.
// The thresholds are TOKENS, not a share of the window (Roma, 2026-12-26, Telegram 4924, 4926): every call re-reads the whole window, so its
// size is the price of a step. ✗ That day the line came at 55 % of a million: 300 calls in a window of up to 600 thousand, 140 M re-read.
// A smaller window keeps the older shares (55 % and 85 %): there the room ends before the price does.
// 🛑 A hook never fails the session: any error — silent, exit code 0.
const fs = require('fs')
const path = require('path')
const nodeLine = require('./node-line.cjs')

const ROOT = path.join(__dirname, '..', '..')
const element = String(process.argv[2] ?? '')
const SHAPE = /^[a-z][a-z0-9-]{0,39}$/
const ASK_FROM = 250_000
const NOW_FROM = 400_000
const ASK_SHARE = 55
const NOW_SHARE = 85
const STEP = 50_000
const MAIN = 'build'

/** How full the window is: '' · 'ask' · 'now' — by tokens, or by the share where the window is small or its size is unknown. */
function level(rec) {
  const tokens = typeof rec.tokens === 'number' ? rec.tokens : rec.size ? (rec.used * rec.size) / 100 : 0
  if (tokens >= NOW_FROM || rec.used >= NOW_SHARE) return 'now'
  return tokens >= ASK_FROM || rec.used >= ASK_SHARE ? 'ask' : ''
}

/** Which step of growth the window stands on: 0 — nothing to say yet, then one more for every 50 thousand tokens (a small window — 10 %). */
function rung(rec) {
  if (!rec || typeof rec.used !== 'number' || !level(rec)) return 0
  const tokens = typeof rec.tokens === 'number' ? rec.tokens : rec.size ? (rec.used * rec.size) / 100 : 0
  return tokens >= ASK_FROM ? 1 + Math.floor((tokens - ASK_FROM) / STEP) : 1 + Math.max(0, Math.floor((rec.used - ASK_SHARE) / 10))
}

/** The line for this element at `used` %, or '' — exported for the proof. */
function line(id, rec, at = new Date()) {
  if (!rec || typeof rec.used !== 'number') return ''
  const full = level(rec)
  if (!full) return ''
  const size = rec.size ? ` of ${Math.round(rec.size / 1000)}k tokens` : ''
  const where = id === MAIN ? 'development-docs/development-steps/current-steps.md, section «Letter to my next session»' : 'development-docs/current-step.md, section «Letter to my next session»'
  const reset = id === MAIN ? 'npm run session -- clear --continue' : 'npm run reset'
  const how = `write the letter to your next session (${where}: where you stand, the person's words verbatim, what is half done, the next action, the clues to keep), commit it, then \`${reset}\` — the node clears the window when this turn ends and wakes your next session with the letter. Compaction is off: do not wait for it.`
  const said = full === 'now'
    ? `Your context window is ${rec.used} %${size} — reset NOW, at the nearest boundary: ${how}`
    : `Your context window is ${rec.used} %${size}, and every call re-reads all of it. Decide by the work in front of you: a small last task that fits — finish it first; a long or new piece of work — ${how}`
  return nodeLine.head('context-window', id, at) + said
}

/**
 * 728: the record of ANOTHER conversation says nothing about this one. ✗ 2026-11-11 18:23: after `/clear` the fresh conversation's first
 * line said «65 %» (the old conversation's record; the real window was 7 %) — from 85 % it would have said «reset NOW» to a clean window.
 * The status line names its conversation in the record (`lib/agent-kit/limits.cjs`); a record without one (before 728) is read as before.
 */
function lineFor(id, rec, session, at = new Date()) {
  if (rec && typeof rec.session === 'string' && typeof session === 'string' && session && rec.session !== session) return ''
  return line(id, rec, at)
}

function main(raw, root = ROOT) {
  if (!SHAPE.test(element)) return ''
  let input = {}
  try { input = JSON.parse(raw || '{}') } catch { /* not JSON — no conversation to compare */ }
  let rec = null
  try { rec = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', element, 'context.json'), 'utf8')) } catch { return '' }
  const said = lineFor(element, rec, input.session_id)
  if (!said) return ''
  // what this conversation has already heard: a message always gets the line, a tool call only when the window grew by a step
  const file = path.join(root, 'data', 'services', element, 'window-said.json')
  const session = String(input.session_id ?? '')
  let heard = 0
  try { const h = JSON.parse(fs.readFileSync(file, 'utf8')); if (h.session === session) heard = Number(h.rung) || 0 } catch { /* the first time */ }
  const now = rung(rec)
  const inTurn = input.hook_event_name === 'PostToolUse'
  if (inTurn && now <= heard) return ''
  if (now !== heard) { try { fs.writeFileSync(file, JSON.stringify({ session, rung: now })) } catch { if (inTurn) return '' /* not kept — it would come on every call */ } }
  return inTurn ? JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: said } }) : said
}

if (require.main === module) {
  let raw = ''
  process.stdin.on('data', (d) => { raw += d })
  process.stdin.on('end', () => { let out = ''; try { out = main(raw) } catch { /* never fail the session */ } if (out) process.stdout.write(out); process.exit(0) })
}

module.exports = { line, lineFor, level, rung, ASK_FROM, NOW_FROM }
