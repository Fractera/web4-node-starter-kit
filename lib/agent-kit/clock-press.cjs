#!/usr/bin/env node
// THE ANSWER TO «WHOSE HOUR IS IT» IS TAKEN BY CODE (core step 1036-6; Roma, 2026-12-29, Telegram 5901). While an element asks its person about their clock, the clocks of the world stand as keys under the input line of that
// chat, and a key of such a list comes as the person's own words: «Лондон · 09:12», «Остаюсь по Мадриду · 10:12»; so does «Лондон», typed or said by voice. The element's own command (`scripts/clock.mjs press --router`) knows
// its list: it keeps the clock, closes the list and says the receipt itself. Then the prompt is BLOCKED: no model runs, 0 tokens. Anything else passes untouched, and so does every message while nothing is asked: the question
// is one file of the element's data, `channel/telegram/clock-ask.json`, there only while it stands.
// Who calls it: `route-hook.cjs` before anything else; where the router is off, or the session stands behind a server's wall, this file is the hook by itself (`modes.routeHooks`, `hook-relay-run.cjs`) — never both.
// An answer comes in words no list knows as well — «да, мы тут до пятницы», «нет, считай по-старому»: while the question stands the agent is told of it with every message it reads (`ASKED`).
// 🔒 Never a message stopped in silence: an answer whose receipt did not reach the chat goes to the agent with those words. 🛑 Any error → the message passes.
//   as a hook:  node clock-press.cjs <element id>   < hook JSON (UserPromptSubmit)
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.join(__dirname, '..', '..')

/** Does the question stand in this very chat. One that stands on the home alone has no chat: its answer may come from any chat of the person. */
function asks(root, element, chat) {
  try {
    const q = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', element, 'channel', 'telegram', 'clock-ask.json'), 'utf8'))
    return typeof q?.tz === 'string' && (q.chat === undefined || String(q.chat) === String(chat))
  } catch { return false }
}

/** What the agent hears beside a message while the question stands: it did not ask it, the element's code did. */
const ASKED = '⟦clock · they are asked at this minute whose clock they live by, and the question stands in this chat. Do these words answer it? Then `npm run clock -- set "<the city whose clock they choose>" --by "<their words>"`: it tells them itself. They do not — answer them as always, never ask it again, and an hour they name waits⟧'
const pass = (context) => ({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: context } })

/** `===CLOCK_PRESS=== {…}`, `===CLOCK_MOVED=== {…}` of the element's command → { road, told, text }, or null. @param {unknown} out @param {'PRESS' | 'MOVED'} name */
function toldIn(out, name) {
  const m = String(out ?? '').match(new RegExp(`===CLOCK_${name}=== (\\{.*\\})`))
  try { const r = m ? JSON.parse(m[1]) : null; return typeof r?.road === 'string' ? r : null } catch { return null }
}

/** One message of the person, already read (`route-hook.cjs` `parse`) → the hook's output, or null: it is no answer. */
function press({ root = ROOT, element, dir, m, session = '', spawn, episodes, memoryOn }) {
  if (!m?.text || !asks(root, element, m.chat)) return null
  const hook = require('./route-hook.cjs')
  const done = hook.runOwn(root, dir, ['scripts/clock.mjs', 'press', m.text, '--chat', String(m.chat), '--router'], { ...(spawn ? { spawn } : {}), timeout: 40_000 })
  const r = done.ok ? toldIn(done.out, 'PRESS') : null
  if (r?.road !== 'set' && r?.road !== 'stay') return null
  const said = String(r.text ?? '').replace(/\s+/g, ' ').trim()
  if (!r.told) return pass(`⟦clock · they have chosen whose hour they live by, and it is kept: never set it again. The chat did not take the receipt, so say it yourself, word for word: «${said}»⟧`)
  // a blocked prompt is never written as read: the node's «busy» line must not wait for it
  try { require('./busy-line.cjs').markTaken(root, element, m.chat, m.msg) } catch { /* the line may speak once */ }
  hook.keep(root, dir, element, session, m, said ? { id: null, text: said } : null, { ...(spawn ? { spawn } : {}), ...(episodes ? { episodes } : {}), ...(memoryOn ? { memoryOn } : {}) })
  return { decision: 'block', reason: '⟦clock⟧ handled by code: whose hour they live by' }
}

module.exports = { ASKED, asks, press, toldIn }

if (require.main === module) {
  let raw = ''
  process.stdin.on('data', (d) => { raw += d }).on('end', () => {
    try {
      const event = JSON.parse(raw || '{}'), m = require('./route-hook.cjs').parse(event.prompt), dir = String(event.cwd ?? ''), element = String(process.argv[2] ?? '')
      const out = m && dir && fs.existsSync(dir) ? press({ element, dir, m, session: String(event.session_id ?? '') }) ?? (asks(ROOT, element, m.chat) ? pass(ASKED) : null) : null
      if (out) process.stdout.write(JSON.stringify(out))
    } catch { /* the message passes */ }
    process.exitCode = 0
  })
}
