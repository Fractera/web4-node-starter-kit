// THE FOUR ACTIONS TO START AS CARDS FROM THE TERMINAL AND AT THE CORE'S START (node step 899-3; Roma 2026-12-02, Telegram 3041).
// `npm run start-cards` — a card for every undone action (the node's Claude subscription, Telegram, the bot factory, the first custom
// element), the done ones closed; it asks Claude whether the node is signed in (`claude auth status`, about a second). No model.
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const startCards = req(join(ROOT, 'lib', 'node', 'start-cards.cjs'))
const claudeCli = req(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', '[item]', '_agent-kit', 'server', 'claude-cli.cjs'))

const r = await startCards.ensureStartCards(ROOT, { auth: () => claudeCli.claudeAuthState() })
console.log(`===START_CARDS=== put: ${r.put.join(', ') || 'none'} · closed: ${r.closed.join(', ') || 'none'}`)
