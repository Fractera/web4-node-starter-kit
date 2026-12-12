// Node step 863: a turn Claude refused is said in Telegram once, for the main agent and for every element, and «answers again» once.
// Part 1 runs the module with a fake Telegram; part 2 runs the REAL hook `pulse.cjs` in a copy of the core's files, its fetch replaced.
// No live bot is ever called: every token here is made up and every fetch is a stub.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const line = createRequire(import.meta.url)(join(ROOT, 'lib', 'agent-kit', 'stop-line.cjs'))
const tmp = mkdtempSync(join(tmpdir(), 'stop-line-'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }

const bot = (root, id, { lang = 'ru', chats = ['11'] } = {}) => {
  const d = join(root, 'data', 'services', id, 'channel', 'telegram')
  mkdirSync(d, { recursive: true })
  writeFileSync(join(d, '.env'), `TELEGRAM_BOT_TOKEN=TOKEN-${id}\n`)
  writeFileSync(join(d, 'access.json'), JSON.stringify({ allowFrom: chats }))
  writeFileSync(join(d, 'person.json'), JSON.stringify({ lang }))
}
let n = 0
const node = (opts = {}) => { const root = join(tmp, `n${++n}`); mkdirSync(root, { recursive: true }); if (opts.main !== false) bot(root, 'build', opts); return root }
const telegram = (ok = true) => {
  const out = []
  const fetchFn = async (url, init) => { out.push({ bot: /bot(TOKEN-[a-z0-9]+)/.exec(url)?.[1], ...JSON.parse(init.body) }); return { json: async () => ({ ok }) } }
  return { out, fetchFn }
}
const DUE = "Claude Code can't use your Claude subscription, usually because a payment is past due · Pay or renew at https://claude.ai/settings/billing (if you just paid, try again shortly), or use an Anthropic API key instead"
const stop = (error, last = DUE, login = 'node') => ({ error, last, login })

await t('the measured stop of fractera.ai: one line in the main bot; a burst of refused turns says nothing more', async () => {
  const root = node(); const tg = telegram()
  assert.equal(await line.run(root, 'build', 'stop', stop('oauth_org_not_allowed'), tg), 'sent')
  for (let i = 0; i < 6; i++) assert.equal(await line.run(root, 'build', 'stop', stop('oauth_org_not_allowed'), tg), 'already')
  assert.equal(tg.out.length, 1)
  assert.equal(tg.out[0].bot, 'TOKEN-build')
  // 944-2: the main bot says the node's subscription is refused, who stands, the cause only as Claude says it, and where — the Pult
  assert.match(tg.out[0].text, /Claude не принимает подписку узла: главный агент стоит/)
  assert.match(tg.out[0].text, /обычно причина в просроченной оплате/)
  assert.match(tg.out[0].text, /Войти заново или другим своим аккаунтом — в Пульте/)
})
// Roma 2026-12-11 (393): «тут опять я пишу просто в никуда» — each later message of his is answered again
await t('a message written later, after the quiet gap, is answered again — only in the agent\'s own bot (negative: a neighbour)', async () => {
  const root = node(); const tg = telegram()
  assert.equal(await line.run(root, 'build', 'stop', stop('rate_limit', 'resets 11am (Atlantic/Canary)'), tg), 'sent')
  const f = join(root, 'data', 'node', 'stops', 'build-node.json')
  const back = () => { const r = JSON.parse(readFileSync(f, 'utf8')); r.lastAt = new Date(Date.now() - line.REPEAT_MS - 1000).toISOString(); writeFileSync(f, JSON.stringify(r)) }
  back()
  assert.equal(await line.run(root, 'build', 'stop', stop('rate_limit', 'resets 11am (Atlantic/Canary)'), tg), 'sent')
  assert.equal(await line.run(root, 'build', 'stop', stop('rate_limit'), tg), 'already', 'within the gap — one answer')
  assert.ok(line.REPEAT_MS <= 5000, 'a message written seconds after the answer is answered too (✗ 20 s, 2026-12-11)')
  back()
  assert.equal(await line.run(root, 'data', 'stop', stop('rate_limit'), tg), 'already', 'a neighbour on the main bot never repeats')
  assert.equal(tg.out.length, 2)
  assert.match(tg.out[1].text, /лимит/)
})
await t('every account error is said; a server error, a long answer and an unknown one are not (negative)', async () => {
  for (const e of ['oauth_org_not_allowed', 'billing_error', 'account_on_hold', 'authentication_failed', 'rate_limit']) assert.equal(await line.run(node(), 'build', 'stop', stop(e), telegram()), 'sent', e)
  for (const e of ['server_error', 'max_output_tokens', 'invalid_request', 'model_not_found', 'unknown', undefined]) {
    const tg = telegram(); assert.equal(await line.run(node(), 'build', 'stop', stop(e), tg), 'not-ours', String(e)); assert.equal(tg.out.length, 0)
  }
})
await t('the cause is said only when Claude names it; nothing of the session is quoted, no API key is offered', async () => {
  const root = node(); const tg = telegram()
  await line.run(root, 'build', 'stop', stop('authentication_failed', 'SECRET sk-ant-12345 <b>click</b> https://evil.example API key'), tg)
  assert.doesNotMatch(tg.out[0].text, /оплат[еы] просроч|просроченной|SECRET|sk-ant|evil|API|<b>/i)
  const due = telegram(); await line.run(node(), 'build', 'stop', stop('billing_error'), due)
  assert.doesNotMatch(due.out[0].text, /API|ключ/i)
})
await t('a limit with nothing measured: Claude\'s own reset time, never a payment or its other words (944-2: the Pult is where to switch)', async () => {
  const tg = telegram()
  await line.run(node(), 'build', 'stop', stop('rate_limit', "You've hit your 5-hour limit · resets 3:10pm (Atlantic/Canary) · out of usage credits"), tg)
  assert.match(tg.out[0].text, /лимит обновится: 3:10pm \(Atlantic\/Canary\)\./)
  assert.match(tg.out[0].text, /Сменить аккаунт или посмотреть тарифы — в Пульте/)
  assert.doesNotMatch(tg.out[0].text, /https?:|credits|оплат/i)
  const week = telegram(); await line.run(node(), 'build', 'stop', stop('rate_limit', 'limit · resets Dec 4, 11am (Europe/Madrid)'), week)
  assert.match(week.out[0].text, /обновится: Dec 4, 11am \(Europe\/Madrid\)\./)
  for (const said of ['API Error: Rate limit reached', 'resets SECRET word at evil.example', 'resets 5 secrets']) {
    const bare = telegram(); await line.run(node(), 'build', 'stop', stop('rate_limit', said), bare)
    assert.doesNotMatch(bare.out[0].text, /обновится|SECRET|secrets|evil/, said)
  }
})
await t('an element with its own bot speaks in that bot, named as people see it, in its person\'s language', async () => {
  const root = node(); bot(root, 'shop1', { lang: 'en', chats: ['22', '33'] })
  const nameFile = createRequire(import.meta.url)(join(ROOT, 'lib', 'web4-items', 'name-file.cjs')); nameFile.writeName('shop1', 'Ceramics', root)
  const tg = telegram()
  assert.equal(await line.run(root, 'shop1', 'stop', stop('billing_error', DUE, 'own'), tg), 'sent')
  assert.deepEqual(tg.out.map((x) => [x.bot, x.chat_id]), [['TOKEN-shop1', '22'], ['TOKEN-shop1', '33']])
  assert.match(tg.out[0].text, /The agent «Ceramics» cannot answer/)
  assert.match(tg.out[0].text, /\/en\/shop1\/subscription/)
})
await t('elements with no bot on the node\'s login share one line in the main bot; one on its own login has its own', async () => {
  const root = node(); const tg = telegram()
  assert.equal(await line.run(root, 'data', 'stop', stop('oauth_org_not_allowed'), tg), 'sent')
  assert.equal(await line.run(root, 'auth', 'stop', stop('oauth_org_not_allowed'), tg), 'already')
  assert.equal(await line.run(root, 'sgnou', 'stop', stop('oauth_org_not_allowed', DUE, 'own'), tg), 'sent')
  assert.deepEqual(tg.out.map((x) => x.bot), ['TOKEN-build', 'TOKEN-build'])
})
await t('the first good turn says «answers again» once; a later stop speaks again; no outage — silence (negative)', async () => {
  const root = node(); const tg = telegram()
  assert.equal(line.anyOpen(root), false)
  assert.equal(await line.run(root, 'build', 'works', { login: 'node' }, tg), 'nothing')
  await line.run(root, 'build', 'stop', stop('billing_error'), tg)
  assert.equal(line.anyOpen(root), true)
  assert.equal(await line.run(root, 'sgnou', 'works', { login: 'own' }, tg), 'nothing')
  assert.equal(await line.run(root, 'build', 'works', { login: 'node' }, tg), 'sent')
  assert.equal(await line.run(root, 'build', 'works', { login: 'node' }, tg), 'nothing')
  assert.equal(await line.run(root, 'build', 'stop', stop('billing_error'), tg), 'sent')
  assert.deepEqual(tg.out.map((x) => x.text[0] + (x.text[1] ?? '')), ['🟡', '🟢', '🟡'])
})
await t('two hooks at the same moment send one line', async () => {
  const root = node(); const tg = telegram()
  const r = await Promise.all(Array.from({ length: 8 }, () => line.run(root, 'build', 'stop', stop('billing_error'), tg)))
  assert.equal(r.filter((x) => x === 'sent').length, 1); assert.equal(tg.out.length, 1)
})
await t('a limit after an account stop is another outage; a day later the same one is said again', async () => {
  const root = node(); const tg = telegram()
  await line.run(root, 'build', 'stop', stop('billing_error'), tg)
  assert.equal(await line.run(root, 'build', 'stop', stop('rate_limit'), tg), 'sent')
  const f = join(root, 'data', 'node', 'stops', 'build-node.json')
  writeFileSync(f, JSON.stringify({ ...JSON.parse(readFileSync(f, 'utf8')), at: new Date(Date.now() - 25 * 3600_000).toISOString() }))
  assert.equal(await line.run(root, 'build', 'stop', stop('rate_limit'), tg), 'sent')
})
await t('Telegram did not take the line — the next message tries again; no bot — no record (negative)', async () => {
  const root = node()
  assert.equal(await line.run(root, 'build', 'stop', stop('billing_error'), telegram(false)), 'not-sent')
  assert.equal(line.anyOpen(root), false)
  assert.equal(await line.run(root, 'build', 'stop', stop('billing_error'), telegram()), 'sent')
  const bare = node({ main: false })
  assert.equal(await line.run(bare, 'build', 'stop', stop('billing_error'), telegram()), 'no-bot'); assert.equal(line.anyOpen(bare), false)
})
await t('no token is ever written into the record or the text', async () => {
  const root = node(); const tg = telegram()
  await line.run(root, 'build', 'stop', stop('billing_error'), tg)
  assert.doesNotMatch(readFileSync(join(root, 'data', 'node', 'stops', 'build-node.json'), 'utf8') + tg.out[0].text, /TOKEN-/)
})

// 898-5: with an HTTPS address the line carries «Войти в Claude» into the sign-in screen — never the node's account from a custom bot
const https = (root) => { mkdirSync(join(root, 'logs'), { recursive: true }); writeFileSync(join(root, 'logs', 'tunnel.json'), JSON.stringify({ url: 'https://abc.trycloudflare.com' })) }
const registry = (root, list) => { mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'), { recursive: true }); writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: list })) }
const button = (m) => m.reply_markup?.inline_keyboard?.[0]?.[0]
await t('898-5: the main bot\'s line opens the Pult\'s sign-in window; the words send to the button, not to a computer', async () => {
  const root = node(); https(root); const tg = telegram()
  assert.equal(await line.run(root, 'build', 'stop', stop('authentication_failed'), tg), 'sent')
  const b = button(tg.out[0])
  assert.equal(b.text, 'Открыть Пульт'); assert.equal(b.web_app.url, 'https://abc.trycloudflare.com/api/node/tg-app?lang=ru&open=claude:build')
  assert.match(tg.out[0].text, /в Пульте/); assert.doesNotMatch(tg.out[0].text, /только на этом компьютере/)
})
await t('898-5: an element on its own account — its own bot opens the core\'s sign-in page under its own signature', async () => {
  const root = node(); https(root); bot(root, 'fc4vk'); registry(root, [{ id: 'fc4vk', kind: 'user' }]); const tg = telegram()
  assert.equal(await line.run(root, 'fc4vk', 'stop', stop('authentication_failed', '', 'own'), tg), 'sent')
  assert.equal(button(tg.out[0]).web_app.url, 'https://abc.trycloudflare.com/api/node/tg-app?el=fc4vk&view=claude&lang=ru')
})
await t('944-2 (Roma 206): a custom element and a native on the node\'s account — never a sign-in of the node\'s account from their bots; «Открыть главного агента»', async () => {
  const root = node(); https(root); bot(root, 'fc4vk'); bot(root, 'market'); registry(root, [{ id: 'fc4vk', kind: 'user' }, { id: 'market', kind: 'native' }]); const tg = telegram()
  writeFileSync(join(root, 'data', 'services', 'build', 'channel', 'telegram', 'bot.json'), JSON.stringify({ username: 'Node_main_bot' }))
  await line.run(root, 'fc4vk', 'stop', stop('authentication_failed', '', 'node'), tg)
  await line.run(root, 'market', 'stop', stop('authentication_failed', '', 'node'), tg)
  const byBot = Object.fromEntries(tg.out.map((m) => [m.bot, m]))
  for (const b of ['TOKEN-fc4vk', 'TOKEN-market']) {
    assert.deepEqual(button(byBot[b]), { text: 'Открыть главного агента', url: 'https://t.me/Node_main_bot' }, b)
    assert.match(byBot[b].text, /Почините её у главного агента — все элементы оживут вместе/)
    assert.equal(button(byBot[b]).web_app, undefined, 'no sign-in window of the node\'s account from an element\'s bot')
  }
})
await t('898-5: «Not logged in» on the start screen — its own words, the button; a limit never gets a sign-in button', async () => {
  const root = node(); https(root); const tg = telegram()
  assert.equal(await line.run(root, 'build', 'stop', stop('not_logged_in', ''), tg), 'sent')
  assert.match(tg.out[0].text, /Главный агент не вошёл в аккаунт Claude/); assert.ok(button(tg.out[0]))
  const lim = node(); https(lim); const tl = telegram()
  await line.run(lim, 'build', 'stop', stop('rate_limit', 'resets 3pm'), tl)
  assert.deepEqual(button(tl.out[0]), { text: 'Открыть Пульт', web_app: { url: 'https://abc.trycloudflare.com/api/node/tg-app?lang=ru' } }, '944-2: a limit opens the Pult itself')
})

// 944-2: the lines of the mocks M1–M9 — why, when (on the person's wall), where, and to whom
const claudeState = (root, login, rec) => { mkdirSync(join(root, 'data', 'node', 'claude-state'), { recursive: true }); writeFileSync(join(root, 'data', 'node', 'claude-state', `${login}.json`), JSON.stringify(rec)) }
const measured = (root, login, l) => { mkdirSync(join(root, 'data', 'node', 'limits'), { recursive: true }); writeFileSync(join(root, 'data', 'node', 'limits', `${login}.json`), JSON.stringify(l)) }
const zone = (root, tz) => writeFileSync(join(root, 'data', 'services', 'build', 'channel', 'telegram', 'zone.json'), JSON.stringify({ tz }))
const soon = (h) => new Date(Date.now() + h * 3600_000).toISOString()
await t('944-2 M2: the weekly limit of the node\'s subscription — the architect gets «Открыть главного агента», the invited person «архитектор уже знает» and no button', async () => {
  const root = node({ chats: ['11'] }); https(root); zone(root, 'UTC'); bot(root, 'site', { chats: ['11', '77'] }); registry(root, [{ id: 'site', kind: 'user' }]); const tg = telegram()
  writeFileSync(join(root, 'data', 'services', 'build', 'channel', 'telegram', 'bot.json'), JSON.stringify({ username: 'Node_main_bot' }))
  claudeState(root, 'node', { state: 'limit', at: new Date().toISOString(), until: null })
  measured(root, 'node', { fiveHour: { used: 30, resetsAt: soon(2) }, sevenDay: { used: 100, resetsAt: soon(50) } })
  assert.equal(await line.run(root, 'site', 'stop', stop('rate_limit', '', 'node'), tg), 'sent')
  const byChat = Object.fromEntries(tg.out.map((m) => [m.chat_id, m]))
  assert.match(byChat['11'].text, /исчерпан недельный лимит подписки Claude\.\nСброс во? \S/)
  assert.match(byChat['11'].text, /обновите её там, и все элементы оживут вместе/)
  assert.deepEqual(button(byChat['11']), { text: 'Открыть главного агента', url: 'https://t.me/Node_main_bot' })
  assert.match(byChat['77'].text, /Архитектор уже знает\. Напишите снова после сброса/)
  assert.equal(byChat['77'].reply_markup, undefined)
})
await t('944-2 M4/M6: an element on its own account — «Открыть приложение» into its own Mini App; the 5-hour limit named with its reset', async () => {
  const root = node(); https(root); zone(root, 'UTC'); bot(root, 'shop'); registry(root, [{ id: 'shop', kind: 'user' }]); const tg = telegram()
  mkdirSync(join(root, 'data', 'services', 'shop', 'claude'), { recursive: true }); writeFileSync(join(root, 'data', 'services', 'shop', 'claude', '.claude.json'), JSON.stringify({ oauthAccount: { emailAddress: 's@x.io', organizationType: 'claude_pro' } }))
  claudeState(root, 'own-shop', { state: 'limit', at: new Date().toISOString(), until: null })
  measured(root, 'own-shop', { fiveHour: { used: 100, resetsAt: soon(1) }, sevenDay: { used: 50, resetsAt: soon(90) } })
  await line.run(root, 'shop', 'stop', stop('rate_limit', '', 'own'), tg)
  assert.match(tg.out[0].text, /исчерпан лимит 5 часов вашей подписки Claude\.\nСброс (сегодня|завтра) в \d\d:\d\d\./)
  assert.match(tg.out[0].text, /В приложении — сменить аккаунт или посмотреть тарифы/)
  assert.equal(button(tg.out[0]).text, 'Открыть приложение'); assert.ok(button(tg.out[0]).web_app.url.startsWith('https://abc.trycloudflare.com/'))
})
await t('944-2: the reset on the person\'s wall — today, tomorrow, a weekday with its date; a broken time says nothing (negative)', async () => {
  const now = Date.parse('2026-12-10T12:00:00Z')
  assert.equal(line.resetWords('2026-12-10T14:30:00Z', 'Atlantic/Canary', 'ru', now), 'сегодня в 14:30')
  assert.equal(line.resetWords('2026-12-11T09:00:00Z', 'UTC', 'ru', now), 'завтра в 09:00')
  assert.equal(line.resetWords('2026-12-12T09:00:00Z', 'UTC', 'ru', now), 'в субботу, 12 декабря, в 09:00')
  assert.equal(line.resetWords('2026-12-12T09:00:00Z', 'UTC', 'en', now), 'on Saturday 12 December, at 09:00')
  assert.equal(line.resetWords('not a time', 'UTC', 'ru', now), null)
})

// Part 2 — the real hook, started the way Claude Code starts it (JSON on stdin), in a copy of the core's files.
const copy = node()
cpSync(join(ROOT, 'lib', 'agent-kit'), join(copy, 'lib', 'agent-kit'), { recursive: true, filter: (s) => !/[\\/]agent-kit[\\/](skills|memory)([\\/]|$)/.test(s) })
for (const d of ['node', 'web4-items', 'auth']) cpSync(join(ROOT, 'lib', d), join(copy, 'lib', d), { recursive: true })
const sentDir = join(copy, 'sent'); mkdirSync(sentDir)
const stub = join(copy, 'stub.cjs')
writeFileSync(stub, `globalThis.fetch = async (url, init) => { require('node:fs').writeFileSync(require('node:path').join(${JSON.stringify(sentDir)}, process.hrtime.bigint() + '.json'), JSON.stringify({ bot: /bot(TOKEN-[a-z0-9]+)/.exec(url)?.[1], ...JSON.parse(init.body) })); return { json: async () => ({ ok: true }) } }\n`)
const env = { ...process.env, NODE_OPTIONS: `--require ${stub}`, STOP_LINE_REPEAT_MS: '600000' }
delete env.CLAUDE_CONFIG_DIR
const hook = (id, event, body) => { const r = spawnSync(process.execPath, [join(copy, 'lib', 'agent-kit', 'pulse.cjs'), id, event], { input: JSON.stringify({ session_id: 's', ...body }), env }); assert.equal(r.status, 0) }
const sent = () => readdirSync(sentDir).sort().map((f) => JSON.parse(readFileSync(join(sentDir, f), 'utf8')))
const until = async (want) => { for (let i = 0; i < 100 && sent().length < want; i++) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => setTimeout(r, 700)); return sent() }
const fail = (error) => ({ error, last_assistant_message: DUE })
await t('the real hook: the main agent, a native and a custom element, each in its own bot; a server error — silence', async () => {
  bot(copy, 'market'); bot(copy, 'fc4vk')
  for (const id of ['build', 'market', 'fc4vk']) { hook(id, 'turn-error', fail('oauth_org_not_allowed')); hook(id, 'turn-error', fail('server_error')) }
  const got = await until(3)
  assert.deepEqual(got.map((x) => x.bot).sort(), ['TOKEN-build', 'TOKEN-fc4vk', 'TOKEN-market'])
  assert.equal(JSON.parse(readFileSync(join(copy, 'data', 'services', 'market', 'pulse.json'), 'utf8')).history.length, 2)
})
// 946 (✗ the core build 2026-12-11 10:31, a slow machine after a boot): with the 3 s repeat a second stop more than 3 s later is answered
// again (part 1 proves it); this part holds one outage's lines — the repeat is set out of reach for its hooks
env.STOP_LINE_REPEAT_MS = '600000'
await t('the real hook: the same stop again — nothing; a good turn — one «answers again»; a second good turn — nothing', async () => {
  // ✗ the core's release prebuild 2026-12-11 10:31 and 13:01, a loaded machine: a line of the test above landed late and took the index —
  // only market's own lines are counted here
  const mine = (all) => all.filter((x) => x.bot === 'TOKEN-market')
  hook('market', 'turn-start', {}); hook('market', 'turn-error', fail('oauth_org_not_allowed'))
  await until(4)
  assert.equal(mine(sent()).length, 1, 'the same stop again — nothing new in market\'s bot')
  hook('market', 'turn-end', { last_assistant_message: 'ok' })
  for (let i = 0; i < 100 && mine(sent()).length < 2; i++) await new Promise((r) => setTimeout(r, 100))
  const m = mine(sent())
  assert.equal(m.length, 2); assert.match(m[1].text, /^🟢 Агент «market» снова отвечает\.$/)
  hook('market', 'turn-end', {}); await new Promise((r) => setTimeout(r, 1500)); assert.equal(mine(sent()).length, 2)
  assert.equal(existsSync(join(copy, 'data', 'node', 'stops', 'build-node.json')), true)
})

rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
console.log(process.exitCode ? '===STOP_LINE_TEST_FAILED===' : `===STOP_LINE_TEST_OK=== ${passed} passed`)
