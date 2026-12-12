// Node step 949-2: an element bot made by the bot factory gets its «Приложение» button even though the factory connects it before the
// person ever opened the chat. ✗ 2026-12-11, fractera.ai, «Личный штаб» (aq1he): the factory's one refresh hit a chat Telegram did not know
// yet (measured on this node: getChatMenuButton for a user the bot never met → «Bad Request: user not found»), the refusal was swallowed,
// and nothing set the button later — the channel-start refresh runs only on a `/start <nonce>` admission, which a factory bot never has.
// Now `ensureElement` (lib/node/tg-menu.cjs) is asked by the node's reader on an admitted person's message and by the element's «done»;
// the record's `okChats` makes it one Telegram call per chat. `npm run test:menu-first-chat`.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const menu = require(join(ROOT, 'lib', 'node', 'tg-menu.cjs'))
let passed = 0
const ok = (c, what) => { assert.ok(c, what); passed++ }

const root = mkdtempSync(join(tmpdir(), 'menu949-'))
const at = (p, text) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), text) }
try {
  const el = 'el949'
  at(`data/services/${el}/channel/telegram/.env`, 'TELEGRAM_BOT_TOKEN=123456:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef_-12\n')
  at(`data/services/${el}/channel/telegram/access.json`, JSON.stringify({ allowFrom: ['111', '222'] }))
  at(`items/${el}/app/[lang]/(protectedLayer)/tg/_data/menu.json`, '{}')
  at('logs/domain.json', JSON.stringify({ zone: 'example.com', hostname: 'example.com', architectHostname: 'architect.example.com', authRouted: true }))
  const dirOf = (id) => join(root, 'items', id)
  // Telegram knows chat 111 only after its person wrote; 222 never wrote
  const known = new Set()
  const calls = []
  const fetchImpl = async (_t, m, c) => { calls.push([c, m.type]); return known.has(c) ? { ok: true } : { ok: false, why: 'Bad Request: chat not found' } }
  const opts = { dirOf, fetchImpl, retryMs: 0 }

  // the factory's connect: nobody opened the chat yet — refused, recorded, nothing held
  const first = await menu.refreshElement(root, el, { dirOf, fetchImpl })
  ok(first.ok === false && first.state === 'mini-app', 'the connect-time call is refused for a chat that does not exist yet')
  const rec0 = JSON.parse(readFileSync(join(root, 'logs', 'tg-menu-elements.json'), 'utf8'))[el]
  ok(Array.isArray(rec0.okChats) && rec0.okChats.length === 0, 'the record says no chat holds the button')

  // the person writes «Привет» seconds after the refused connect — the node's reader asks for THAT chat: set now, inside the retry window
  // (955 ✗ 2026-12-12 09:07, fractera.ai: the 60-s window answered «retry-later» to /start and «Привет», and the session took the bot after)
  known.add(111)
  calls.length = 0
  const r1 = await menu.ensureElement(root, el, '111', { dirOf, fetchImpl, retryMs: 60_000 })
  ok(r1.state === 'mini-app' && calls.some(([c, t]) => c === 111 && t === 'web_app'), 'the first message of an admitted person sets the button in their chat')
  const rec1 = JSON.parse(readFileSync(join(root, 'logs', 'tg-menu-elements.json'), 'utf8'))[el]
  ok(rec1.okChats.includes('111') && !rec1.okChats.includes('222'), 'the record holds the chat that took it')

  // the next message — no Telegram call (one call per chat)
  calls.length = 0
  const r2 = await menu.ensureElement(root, el, '111', opts)
  ok(r2.skipped === true && r2.state === 'held' && calls.length === 0, 'a held chat costs nothing')

  // the element's «done» (chat = null) still tries the chat that has not taken it; a refusal inside the retry window waits
  calls.length = 0
  const r3 = await menu.ensureElement(root, el, null, { dirOf, fetchImpl, retryMs: 60_000 })
  ok(r3.skipped === true && r3.state === 'retry-later' && calls.length === 0, 'a fresh refusal is not hammered')
  known.add(222)
  const r4 = await menu.ensureElement(root, el, null, opts)
  ok(r4.ok === true && r4.state === 'mini-app', 'after the window every admitted chat holds it')
  calls.length = 0
  ok((await menu.ensureElement(root, el, null, opts)).state === 'held' && calls.length === 0, 'then «done» costs nothing')

  // 955: a record of another target is not «held» — the default menu set while the element had no Mini App, or another host
  const el2 = 'el955'
  at(`data/services/${el2}/channel/telegram/.env`, 'TELEGRAM_BOT_TOKEN=123456:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef_-12\n')
  at(`data/services/${el2}/channel/telegram/access.json`, JSON.stringify({ allowFrom: ['111'] }))
  const d0 = await menu.refreshElement(root, el2, { dirOf, fetchImpl })
  ok(d0.ok === true && d0.state === 'default', 'no Mini App yet — the default menu, recorded as held for 111')
  at(`items/${el2}/app/[lang]/(protectedLayer)/tg/_data/menu.json`, '{}')
  calls.length = 0
  const d1 = await menu.ensureElement(root, el2, '111', opts)
  ok(d1.state === 'mini-app' && calls.some(([c, t]) => c === 111 && t === 'web_app'), 'the Mini App appeared — the old default record does not hold it back')
  calls.length = 0
  ok((await menu.ensureElement(root, el2, '111', opts)).state === 'held' && calls.length === 0, 'then held again for the new target')

  // negative: the main bot and an element without a bot are never touched
  ok((await menu.ensureElement(root, 'build', '111', opts)).state === 'not-an-element', 'never the main bot')
  ok((await menu.ensureElement(root, 'nobot949', null, opts)).state === 'no-bot', 'no bot — nothing')

  // the wiring: the reader of an element bot, the element's «done», the factory's logged answer
  const kit = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'telegram.cjs'), 'utf8')
  const allowed = kit.indexOf('Чужим узел не отвечает')
  const wire = kit.indexOf("__web4TgMenu?.ensureElement?.(ROOT, String(service).split('--')[0], sender)")
  ok(allowed > 0 && wire > allowed && wire < kit.indexOf("if (activated && service === 'build') {"), 'the reader asks after the admitted-person check, before the admissions')
  const mount = readFileSync(join(ROOT, 'lib', 'agent-kit', 'mount.cjs'), 'utf8')
  ok(/modes\.baseOf\(service\) !== 'build'\) void Promise\.resolve\(globalThis\.__web4TgMenu\?\.ensureElement\?\.\(process\.cwd\(\), modes\.baseOf\(service\)\)\)/.test(mount), 'an element\'s «done» asks for every admitted chat')
  // 955: a session started with the channel takes the bot from the node's reader — the button is asked for at that moment
  const bridge = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'bridge.cjs'), 'utf8')
  ok(/if \(viaChannel && element !== 'build'\) void Promise\.resolve\(globalThis\.__web4TgMenu\?\.ensureElement\?\.\(process\.cwd\(\), element\)\)/.test(bridge), 'a channel session start asks for the button')
  const door = readFileSync(join(ROOT, 'lib', 'node', 'tg-app', 'factory-door.ts'), 'utf8')
  ok(/console\.log\(`\[node\/bot-factory\] \$\{element\}: the «App» button/.test(door) && !/refreshElement\?\.\(root, element\)\?\.catch\?\.\(\(\) => null\)/.test(door), 'the factory logs the answer instead of swallowing it')
} finally { rmSync(root, { recursive: true, force: true }) }

console.log(`===MENU_FIRST_CHAT_OK=== ${passed} checks: a factory bot's «Приложение» holds from its person's first message`)
