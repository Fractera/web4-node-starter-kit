// A TURN CUT BY A LOST CONNECTION GOES ON BY ITSELF (node step 960). fractera.ai, 2026-12-13 (Roma 702 there: «Это плохо … пусть он придумает
// решение чтобы подобные события не происходили»; here Telegram 948 «Делай сейчас»): tiho3's turn got StopFailure `server_error` «API Error:
// Connection lost mid-response» at 20:21 and stood 45 minutes — the session alive, the supervision waiting for a «done» a cut turn never says,
// until a person asked. Claude Code fires StopFailure when it has given up: the turn is over and the prompt waits (its hooks page, «StopFailure
// input»: `error` is one of rate_limit, authentication_failed, oauth_org_not_allowed, account_on_hold, billing_error, invalid_request,
// model_not_found, server_error, max_output_tokens, cloud_credential_error, unknown; an HTTP 529 overload is `server_error`; Esc is the
// separate `Interrupt` hook, never this one).
// The pulse (`pulse.cjs`) starts this detached at such a turn-error, as it starts `report-wake.cjs`: no model, no poll — one sleeper per cut.
// After its pause it looks at the pulse once more: a newer turn, the session's end or a person's word → nothing. Otherwise it asks the core's
// wake door, with the session's OWN key (an element — its folder's key, so it works behind a server's wall; the main agent — the node's), to
// go on in the SAME conversation (`reason: "turn-cut"`; the door checks the pulse itself). Three tries an hour, counted in the element's own
// space and cleared by a good turn; after the third — or for an error a retry cannot cure — the one who waits hears it: the main agent for
// an element it leads, otherwise a line in the architect's main chat.
//   node turn-cut.cjs <node root> <element|build> <cwd of the session>
'use strict'
const fs = require('node:fs')
const path = require('node:path')

const HOUR = 60 * 60_000
const MAX_TRIES = 3
const FRESH_MS = 20 * 60_000 // the door continues only a cut this fresh: the longest pause (10 min) and the wake fit in it
// what the node does by Claude Code's `error`: retry after these pauses, or tell
const RETRY = { server_error: [30_000, 120_000, 600_000], unknown: [30_000, 120_000, 600_000], max_output_tokens: [3_000, 3_000, 3_000] }
const TELL = new Set(['invalid_request', 'model_not_found', 'cloud_credential_error'])

const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return null } }
const triesFile = (root, id) => path.join(root, 'data', 'services', id, 'turn-cut.json')

/** What the node does with this error: 'retry', 'tell' or null (a limit, an account — the node's other roads). */
const planOf = (error) => (RETRY[error] ? 'retry' : TELL.has(error) ? 'tell' : null)

/** The tries of the last hour. */
function tries(root, id, now = Date.now()) {
  const t = readJson(triesFile(root, id))?.tries
  return Array.isArray(t) ? t.filter((x) => now - Date.parse(x) < HOUR) : []
}
function noteTry(root, id, now = Date.now()) {
  const list = [...tries(root, id, now), new Date(now).toISOString()]
  try { fs.writeFileSync(triesFile(root, id), JSON.stringify({ tries: list })) } catch { /* the element's own space — next time */ }
  return list.length
}
/** A good turn clears the count (pulse.cjs at turn-end). */
function clear(root, id) { try { fs.rmSync(triesFile(root, id), { force: true }) } catch { /* nothing to clear */ } }

/** Is the cut still the last word of the pulse? A newer turn, the session's end or a person's message — somebody went on. */
function stillCut(root, id, cut) {
  const last = readJson(path.join(root, 'data', 'services', id, 'pulse.json'))?.last
  return Boolean(last && last.event === 'turn-error' && last.at === cut.at)
}

/** The words the session gets. */
function lineOf(cut, n, head) {
  const at = new Date(cut.at).toISOString().slice(11, 16)
  const why = cut.error === 'max_output_tokens' ? `your answer at ${at} UTC grew past the model's output limit and was cut` : `the connection to the model was lost in the middle of your turn at ${at} UTC (${cut.error})`
  return `${head}Node (step 960, try ${n} of ${MAX_TRIES}): ${why}. Nobody stopped you — go on from the same place. First look at what you had already done `
    + '(git status, a message sent, a payment, a publication, a file written) and never do an outward act twice.'
    + (cut.error === 'max_output_tokens' ? ' Go on in smaller parts.' : '')
}

/** The core's address and the session's own key: an element's — its folder's; the main agent's — the node's. */
function door(root, id, cwd) {
  let port = 24680
  try { port = Number(readJson(path.join(root, 'logs', 'runtime.json'))?.port) || port } catch { /* the default */ }
  const envOf = (f) => { try { return /^SETTINGS_SECRET=["']?([^"'\r\n]*)/m.exec(fs.readFileSync(f, 'utf8'))?.[1] ?? '' } catch { return '' } }
  const key = (id !== 'build' && cwd ? envOf(path.join(cwd, '.env.local')) : '') || envOf(path.join(root, '.env.local'))
  return { base: process.env.FRACTERA_CORE_URL || `http://localhost:${port}`, key }
}

async function post(root, id, cwd, route, body) {
  const { base, key } = door(root, id, cwd)
  if (!key) return { ok: false, reason: 'no key' }
  try {
    const r = await fetch(`${base}${route}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Node-Key': key }, body: JSON.stringify(body), signal: AbortSignal.timeout(60_000) })
    return await r.json().catch(() => ({ ok: r.ok }))
  } catch (e) { return { ok: false, reason: String(e?.message ?? e) } }
}

/** Does the main agent lead this element (its task, or supervision)? */
function ledByMain(root, id) {
  try { return require('./report-wake.cjs').ledByMain(root, id) } catch { return false }
}

/** The one who waits hears that the node gave up. */
async function tell(root, id, cwd, cut, why) {
  const nodeLine = require('./node-line.cjs')
  const at = new Date(cut.at).toISOString().slice(11, 16)
  if (id !== 'build' && ledByMain(root, id)) {
    return post(root, id, cwd, '/api/agents/wake', { service: 'build', text: `${nodeLine.head('turn-cut', id)}The turn of element ${id} stopped at ${at} UTC (${cut.error}) and ${why}. Look: npm run where, npm run state -- ${id}; then wake it with the next step, or tell the person.` })
  }
  const who = id === 'build' ? 'Главный агент' : 'Агент элемента'
  return post(root, id, cwd, '/api/node/notice', { from: id, kind: 'work', text: `${who} стоит: связь с моделью оборвалась в ${at} UTC (${cut.error}), ${why === 'three tries did not help' ? 'узел трижды продолжил ход, но связь обрывается снова' : 'повтор не поможет'}. Напишите ему «продолжай», когда связь наладится.` })
}

async function run(root, id, cwd, now = Date.now, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), send = post) {
  if (!/^[a-z][a-z0-9-]{0,39}$/.test(String(id))) return 'bad-id'
  const cut = readJson(path.join(root, 'data', 'services', id, 'pulse.json'))?.last
  if (!cut || cut.event !== 'turn-error') return 'not-cut'
  const plan = planOf(cut.error)
  if (!plan) return 'not-ours'
  if (plan === 'tell') { await tellWith(send, root, id, cwd, cut, 'a retry would not help'); return 'told' }
  const done = tries(root, id, now())
  if (done.length >= MAX_TRIES) { await tellWith(send, root, id, cwd, cut, 'three tries did not help'); return 'gave-up' }
  await sleep(RETRY[cut.error][done.length])
  if (!stillCut(root, id, cut)) return 'went-on'
  const n = noteTry(root, id, now())
  const nodeLine = require('./node-line.cjs')
  const out = await send(root, id, cwd, '/api/agents/wake', { service: id, reason: 'turn-cut', text: lineOf(cut, n, nodeLine.head('turn-cut', id === 'build' ? '' : id)) })
  return out?.ok ? 'continued' : `refused: ${out?.reason ?? 'no answer'}`
}
const tellWith = (send, root, id, cwd, cut, why) => (send === post ? tell(root, id, cwd, cut, why) : send(root, id, cwd, 'tell', { why, error: cut.error }))

/** The wake door's check (reason «turn-cut»): the pulse's last word is a cut the node continues, and a fresh one — else null. */
function cutOf(root, id, now = Date.now()) {
  const last = readJson(path.join(root, 'data', 'services', id, 'pulse.json'))?.last
  return last && last.event === 'turn-error' && planOf(last.error) === 'retry' && now - Date.parse(last.at) < FRESH_MS ? last : null
}

module.exports = { planOf, tries, noteTry, clear, stillCut, cutOf, lineOf, door, run, RETRY, MAX_TRIES, HOUR, FRESH_MS }

if (require.main === module) {
  const [root, id, cwd] = process.argv.slice(2)
  run(root, id, cwd).then((r) => console.log(`[turn-cut] ${id} → ${r}`)).catch(() => {}).finally(() => process.exit(0))
}
