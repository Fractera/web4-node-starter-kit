// THE LIMIT IS FRESH — WHOM IT HAD STOPPED GOES ON BY ITSELF (node step 1007). Roma, 2026-12-23, Telegram 3964: «проверь что Рома два и
// Геохрон тоже проснулись» — neither had; 3829: «Ни один агент я должен простаивать ни минуты». A build the limit cut waited with one timer to
// the reset of the OLD account; a session it cut had no road at all; after a sign-in in the Pult every session was restarted and then stood at
// an empty prompt (logs of 11:32: three restarted, nobody went on; the builder was started by hand at 11:34).
//
// 🔒 AN EVENT, NEVER A POLL. Two places know the moment a login's limit is fresh:
//   - the sign-in the node itself proved (`claudeLogin` of the kit's bridge) — `forget` drops the numbers of the old account first;
//   - the status line of any session (`limits.cjs`), which holds the record before and after: another account (a /login in a terminal), or a
//     window that held runs back and no longer does (a raised plan). It starts this file detached; it asks the core's door.
// The core (`mount.cjs` `__web4LimitRenewed`) then lets each waiting build or matter be weighed once more by its own runner, never forced, and
// `revive` sends on every live session whose last word is the limit's refusal: the same conversation, the node's line. Nobody else is touched.
// 🔒 A limit that renews by itself at its minute keeps its own roads — the runner's timer, the main agent's clock (`pulse.cjs` resumeAtReset).
//   node renewed.cjs <node root> <login> <the agent whose status line saw it>
'use strict'
const fs = require('node:fs')
const path = require('node:path')

const WINDOWS = ['fiveHour', 'sevenDay']
const LOGIN = /^(node|own-[a-z0-9][a-z0-9-]{0,39})$/
const ID = /^[a-z][a-z0-9-]{0,39}$/

const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return null } }
const norm = (e) => String(e ?? '').trim().toLowerCase()
const service = (root, id, file) => path.join(root, 'data', 'services', id, file)
const limitsFile = (root, login) => path.join(root, 'data', 'node', 'limits', `${login}.json`)
const windowsOf = (rec) => ({ fiveHour: rec?.fiveHour ?? null, sevenDay: rec?.sevenDay ?? null })
const sameWindows = (a, b) => WINDOWS.every((k) => (a?.[k]?.used ?? null) === (b?.[k]?.used ?? null) && (a?.[k]?.resetsAt ?? null) === (b?.[k]?.resetsAt ?? null))

/** Both records name an account, and not the same one. Behind a server's wall the node cannot read the e-mail — then only the numbers speak. */
const moved = (before, after) => Boolean(before?.account && after?.account && norm(before.account) !== norm(after.account))

/** Does this line fall behind the record: a window that ends earlier, or the same one with less used? Within one window use only grows. */
const behind = (before, after) => WINDOWS.some((k) => {
  const [was, now] = [before?.[k], after?.[k]]
  if (!was) return false
  const later = Date.parse(now?.resetsAt ?? '') - Date.parse(was.resetsAt ?? '')
  return !now || later < -600_000 || (!(later > 600_000) && now.used < was.used)
})

/**
 * May this status line speak for the login? It carries the numbers of its session's LAST ANSWER, and Claude Code redraws it in a session that
 * sleeps (✗ 2026-12-27: two sleeping sessions wrote their old per cent over the 100 % five times in a night; the node took it for a fresh
 * limit, restarted the main agent on a used-up one, and the work stood for eight hours) and in one that has just woken and got no answer yet
 * (✗ the same morning, 09:15: 19 % became 15 %). So a line that does not fall behind is heard from anybody; one that does, a raised plan,
 * only from a session that got an answer since: `answered`, its time at the API grew since its own last line, or its turn ended since the record.
 */
function heard(root, before, after, id, session, answered = false) {
  if (!before || moved(before, after) || !behind(before, after) || answered) return true
  const last = readJson(service(root, id, 'pulse.json'))?.history?.find((h) => String(h?.event).startsWith('turn-') && h.session === session)
  return last?.event === 'turn-end' && Date.parse(last.at) >= Date.parse(before.at)
}

/** A window used up to the end whose reset is ahead: whoever starts now is refused. */
const wall = (rec, now) => WINDOWS.some((k) => rec?.[k]?.used >= 100 && Date.parse(rec[k].resetsAt ?? '') > now)

/**
 * The record a status line may write. The first lines after a /login name the new account and still carry the numbers of the last answer, which
 * the OLD one got: while they stand unmoved they are nobody's (`stale` remembers them), and the new account counts as not measured yet.
 */
function numbersOf(before, after) {
  const old = moved(before, after) ? windowsOf(before) : before?.stale ?? null
  return old && sameWindows(old, after) ? { ...after, fiveHour: null, sevenDay: null, stale: old } : after
}

/** Is the login's limit fresh by these two records? 'account' · 'limit' (a window that held runs back no longer does) · null. */
function fresh(before, after, now = Date.now()) {
  if (!before || !after) return null
  const other = moved(before, after)
  // an ordinary line ends here: the same account, no window went down
  if (!other && !WINDOWS.some((k) => typeof after[k]?.used === 'number' && before[k]?.used > after[k].used)) return null
  if (wall(after, now)) return null
  if (other) return 'account'
  const { limitHold } = require('./matter-run.cjs')
  return limitHold(before, 'build', now) && !limitHold(after, 'build', now) ? 'limit' : null
}

/** The node proved a sign-in: what was measured on the account before is not the new one's. The same account keeps its numbers. */
function forget(root, login, account) {
  if (!LOGIN.test(String(login))) return false
  const file = limitsFile(root, login)
  const before = readJson(file)
  if (!before || (before.account && norm(before.account) === norm(account))) return false
  const rec = { at: new Date().toISOString(), login, element: null, account: account || null, fiveHour: null, sevenDay: null, stale: windowsOf(before) }
  try { fs.writeFileSync(file + '.tmp', JSON.stringify(rec, null, 2)); fs.renameSync(file + '.tmp', file); return true } catch { return false }
}

/** The turn the limit cut in this agent's own conversation, while it is the last thing that happened there — or null. A worker shares the
 *  element's pulse and has a conversation of its own: its cut is never told to the one the person talks to. */
function cutOf(root, id) {
  const last = readJson(service(root, id, 'pulse.json'))?.last
  if (last?.event !== 'turn-error' || last.error !== 'rate_limit') return null
  const talk = readJson(service(root, id, 'session-mode.json'))?.conversation
  return talk && last.session && talk !== last.session ? null : last
}

/** After the restart: no turn has begun since that cut (the session's own end is no turn). */
const stillCut = (root, id, cut) => readJson(service(root, id, 'pulse.json'))?.history?.find((h) => String(h?.event).startsWith('turn-'))?.at === cut.at

/** The words the session gets, in the conversation it was cut in. */
function lineOf(id, cut) {
  const nodeLine = require('./node-line.cjs')
  return `${nodeLine.head('limit-resume', id === 'build' ? '' : id)}The subscription limit stopped your turn at ${new Date(cut.at).toISOString().slice(11, 16)} UTC. The limit is fresh now: another account is signed in, or the plan was raised. `
    + 'Go on from the same place, nothing else is new. First look at what you had already done (git status, a message sent, a payment, a publication, a file written) and never do an outward act twice.'
}

const reviving = globalThis.__web4Reviving ??= new Set()
/**
 * The live sessions of a login. `all` — after a sign-in in the Pult: each restarts in its same conversation once its turn ends, for a running
 * Claude Code is never trusted to re-read the account (944-5, 944-7); otherwise only those the limit cut. Then the cut ones get the node's line.
 * `by` — the session that signed in itself: it needs no restart.
 * @param {{ current: (id: string) => any, idle: (s: any) => Promise<boolean>, restart: (s: any, id: string) => Promise<{ ok: boolean, reason?: string } | null>, say: (id: string, text: string) => Promise<{ ok: boolean, reason?: string }>, log?: (line: string) => void }} hands
 */
async function revive(root, ids, hands, { by = null, all = false } = {}) {
  const log = hands.log ?? console.log
  await Promise.all(ids.map(async (id) => {
    const s = hands.current(id)
    if (!s || reviving.has(id) || !(all || cutOf(root, id))) return
    reviving.add(id)
    try {
      const idle = await hands.idle(s)
      if (!idle || hands.current(id) !== s) return log(`[claude] ${id}: not restarted after the sign-in — ${idle ? 'another session took its place' : 'its screen never went quiet'}`)
      const cut = cutOf(root, id) // read before the restart: the session's end is the pulse's next word
      if (!all && !cut) return
      if (id !== by) {
        const r = await hands.restart(s, id).catch(() => null)
        log(`[claude] ${id}: ${r?.ok ? 'restarted on the new sign-in, the same conversation' : `did not restart on the new sign-in (${r?.reason ?? 'error'})`}`)
        if (!r?.ok) return
      }
      if (!cut || !stillCut(root, id, cut)) return
      const w = await hands.say(id, lineOf(id, cut)).catch((e) => ({ ok: false, reason: e?.message }))
      log(`[claude] ${id}: the limit had cut its turn at ${cut.at} — ${w?.ok ? 'it goes on by itself' : `not told (${w?.reason ?? 'error'})`}`)
    } finally { reviving.delete(id) }
  }))
}

/** From the status line: a process of its own — the line never waits for the network. */
function launch(root, login, by) {
  const child = require('node:child_process').spawn(process.execPath, [__filename, root, login, by ?? ''], { detached: true, stdio: 'ignore', windowsHide: true })
  child.on('error', () => { /* the line never fails the session */ })
  child.unref()
}

/** The core's door, with the node's key. The core is down (a build) — its start weighs every waiting run itself and brings its agents back. */
async function tell(root, login, by) {
  if (!LOGIN.test(String(login))) return 'bad-login'
  const { base, key } = require('./turn-cut.cjs').door(root, 'build', '')
  if (!key) return 'no-key'
  try {
    const r = await fetch(`${base}/api/node/limit-renewed`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Node-Key': key }, body: JSON.stringify({ login, ...(ID.test(String(by ?? '')) ? { by } : {}) }), signal: AbortSignal.timeout(30_000) })
    return r.ok ? 'told' : `refused: ${r.status}`
  } catch (e) { return `no answer: ${e?.message ?? e}` }
}

module.exports = { fresh, numbersOf, heard, forget, cutOf, stillCut, lineOf, revive, launch, tell }

if (require.main === module) {
  const [root, login, by] = process.argv.slice(2)
  tell(root, login, by).catch(() => {}).finally(() => process.exit(0))
}
