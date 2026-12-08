'use strict'
// THE BOT PASSES FROM THE INSTALL AGENT TO THE MAIN AGENT (node step 934-E4). The install agent of a fresh node (`scripts/install-agent.mjs`)
// led the whole install in the person's own bot; when its session has ended it leaves ONE mark here and asks the core's wake door with
// `reason: "installed"`. The door wakes the main agent at once — no «Запустить?» in Telegram: the person's install is that consent — only
// for the main agent and only with a fresh mark, which it consumes: a second call, an old mark or another service is refused.
const fs = require('node:fs')
const path = require('node:path')

const FRESH_MS = 15 * 60_000
const file = (root) => path.join(root, 'logs', 'install-handover.json')

/** The install agent's mark: its session has ended, the bot is free. */
function mark(root) {
  fs.mkdirSync(path.dirname(file(root)), { recursive: true })
  fs.writeFileSync(file(root), JSON.stringify({ at: Date.now() }))
}

/** Is there a fresh mark? It is consumed either way — true once, for a mark younger than 15 minutes. */
function consume(root) {
  let at = 0
  try { at = Number(JSON.parse(fs.readFileSync(file(root), 'utf8')).at) } catch { return false }
  try { fs.rmSync(file(root), { force: true }) } catch { /* gone */ }
  return at > 0 && Date.now() - at < FRESH_MS
}

module.exports = { mark, consume, file }
