// Node step 761-16: the main agent's action requests to the person — put, shown open, closed once by «Готово», dropped, refused when bad.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const asks = req(join(ROOT, 'lib', 'node', 'person-asks.cjs'))
const nodeLine = req(join(ROOT, 'lib', 'agent-kit', 'node-line.cjs'))
const tg = req(join(ROOT, 'lib', 'node', 'person-asks-telegram.cjs'))
let passed = 0
const t = (name, fn) => { try { fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const tmp = mkdtempSync(join(tmpdir(), 'person-asks-'))

t('a request is put and shown open, with its page', () => {
  const a = asks.add(tmp, { text: 'Введите пароль root и нажмите «Проверить сервер»', href: '/ru/architect/hosting/hosting', why: 'пароль вводит только человек' })
  assert.match(a.id, /^[a-f0-9]{8}$/)
  assert.deepEqual(asks.open(tmp).map((x) => x.id), [a.id])
})
t('1000: a mistyped verb is no request; what a person is really asked is — in Russian, in English, short', () => {
  for (const x of ['help', 'status', 'close 7e2fa419', 'done-it 7e2fa419 now']) assert.equal(asks.mistypedVerb(x), true, x)
  for (const x of ['Нажмите «Обновить»', 'обнови сервер', 'Press Update', 'press the blue Update button at the top', 'npm: введите код']) assert.equal(asks.mistypedVerb(x), false, `negative: ${x}`)
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'ask-person.mjs'), 'help'], { encoding: 'utf8' })
  assert.equal(r.status, 1); assert.match(r.stdout, /===ASK_REFUSED=== «help» is no request/)
})
t('a hint of what may pop up travels with the request', () => {
  const h = asks.add(tmp, { text: 'Войдите в Telegram Web', href: 'https://web.telegram.org/k/', hint: 'Если Chrome спросит «Открыть приложение Telegram?» — нажмите «Отмена»' })
  assert.match(asks.open(tmp).find((x) => x.id === h.id).hint, /Отмена/)
  asks.drop(tmp, h.id)
})
t('«Готово» closes it once; a second press (another tab) gets null — negative control', () => {
  const [a] = asks.open(tmp)
  assert.equal(asks.done(tmp, a.id)?.id, a.id)
  assert.equal(asks.done(tmp, a.id), null)
  assert.equal(asks.open(tmp).length, 0)
})
t('the agent takes a request back; a done one cannot be dropped', () => {
  const b = asks.add(tmp, { text: 'Отправьте /start боту', href: 'https://web.telegram.org/k/#@x_bot' })
  assert.equal(asks.drop(tmp, b.id)?.id, b.id)
  assert.equal(asks.open(tmp).length, 0)
  assert.equal(asks.drop(tmp, b.id), null)
})
t('bad requests are refused: empty text, foreign http, a protocol-relative or script address', () => {
  assert.throws(() => asks.add(tmp, { text: '   ' }))
  assert.throws(() => asks.add(tmp, { text: 'x', href: 'http://evil.example/' }))
  assert.throws(() => asks.add(tmp, { text: 'x', href: '//evil.example/' }))
  assert.throws(() => asks.add(tmp, { text: 'x', href: 'javascript:alert(1)' }))
  assert.equal(asks.cleanHref('http://localhost:24680/ru'), 'http://localhost:24680/ru')
})
t('the press wakes the main agent with a known node line that names the request', () => {
  const line = nodeLine.head('person-done', 'build') + asks.doneText({ text: 'пароль', at: '2026-11-16T13:55:00.000Z' })
  assert.equal(nodeLine.parse(line)?.kind, 'person-done')
  assert.ok(line.includes('«пароль»') && line.includes('Check the result yourself'))
})

t('761-16b, 826 the Telegram message: the act, the hint, the command apart, «on the computer», «Ждёт вас» and no button with the id', () => {
  const m = tg.message({ id: 'ab12cd34', text: 'Введите пароль', href: '/ru/architect/hosting/hosting', hint: 'нажмите «Отмена»', copy: 'npm run x' }, 'ru')
  assert.ok(m.text.includes('Введите пароль') && m.text.includes('<pre>npm run x</pre>') && m.text.includes('на компьютере'), m.text)
  assert.deepEqual(m.keyboard, { remove_keyboard: true }, '826: no button with the id — the Pult\'s «Ждёт вас» confirms')
  assert.ok(m.text.includes('Ждёт вас') && !m.text.includes('ab12cd34'), '826: the message names «Ждёт вас», never the id')
  assert.equal(tg.doneId('Готово · ab12cd34'), 'ab12cd34')
  assert.equal(tg.doneId('Done · ab12cd34'), 'ab12cd34')
  assert.equal(tg.doneId('готово'), null)
  const phone = tg.message({ id: 'ab12cd34', text: 'Отправьте /start', href: 'https://web.telegram.org/k/' }, 'ru')
  assert.ok(!phone.text.includes('на компьютере'), 'an https place may open on the phone')
})
t('761-16b negative: no bot connected — nothing goes to Telegram, the window alone', () => {
  assert.equal(tg.botFor(tmp, 'build'), null)
  assert.equal(tg.botFor(tmp, 'some-element'), null)
})

t('761-16e the link: the given page, else the asking element\'s page, else the panel — at the machine\'s own address', () => {
  const l1 = tg.linkFor(tmp, { by: 'root', href: null }, 'ru')
  assert.equal(l1.url, 'http://localhost:24680/ru/root'); assert.equal(l1.local, true)
  assert.equal(tg.linkFor(tmp, { by: 'auth', href: '/ru/auth/build/telegram' }, 'ru').url, 'http://localhost:24680/ru/auth/build/telegram')
  assert.equal(tg.linkFor(tmp, { by: 'build', href: null }, 'ru').url, 'http://localhost:24680/ru')
  assert.equal(tg.linkFor(tmp, { by: 'root', href: 'https://web.telegram.org/k/' }, 'ru').url, 'https://web.telegram.org/k/')
  const m = tg.message({ id: 'ab12cd34', text: 'Войдите', href: null }, 'ru', 'Главный сайт', l1)
  assert.ok(m.text.includes('<a href="http://localhost:24680/ru/root">') && m.text.includes('только на компьютере узла'), m.text)
})
t('761-16e own domain connected: the link opens anywhere, no mark of the machine', () => {
  mkdirSync(join(tmp, 'logs'), { recursive: true })
  writeFileSync(join(tmp, 'logs', 'domain.json'), JSON.stringify({ zone: 'example.org', activatedAt: '2026-11-16T00:00:00Z' }))
  const l = tg.linkFor(tmp, { by: 'root', href: null }, 'en')
  assert.equal(l.url, 'https://example.org/en/root'); assert.equal(l.local, false)
  writeFileSync(join(tmp, 'logs', 'domain.json'), JSON.stringify({ zone: 'example.org' }))
  assert.equal(tg.linkFor(tmp, { by: 'root', href: null }, 'en').local, true, 'a zone not activated yet is not the address')
})

const sec = req(join(ROOT, 'lib', 'node', 'person-secrets.cjs'))
t('768 names: an element\'s own key passes; the node\'s keys, the sign-in\'s, NEXT_PUBLIC_, Stripe, OpenAI and Anthropic are refused with a reason', () => {
  assert.equal(sec.nameRefusal('EXA_API_KEY'), null)
  assert.equal(sec.nameRefusal('LINKEDIN_CLIENT_ID'), null)
  for (const [n, why] of [['SETTINGS_SECRET', 'node-key'], ['ELEMENT_KEY', 'node-key'], ['AUTH_SECRET', 'node-key'], ['NEXTAUTH_URL', 'node-key'], ['NODE_DOMAIN_FILE', 'node-key'],
    ['ANTHROPIC_API_KEY', 'node-key'], ['NEXT_PUBLIC_MAP_KEY', 'baked-into-build'], ['STRIPE_SECRET_KEY', 'own-screen-stripe'], ['OPENAI_API_KEY', 'own-screen-openai'],
    ['exa_api_key', 'bad-name'], ['A', 'bad-name'], ['', 'bad-name']]) assert.equal(sec.nameRefusal(n), why, n)
})
t('768 values: one line of printable ASCII; spaces, quotes, line breaks, non-ASCII and the empty refused; # is quoted; a tail only for a long value', () => {
  assert.equal(sec.valueRefusal('exa-0123456789abcdef'), null)
  for (const [v, why] of [['', 'empty'], ['a b', 'space'], ['ab"c', 'quote'], ["ab'c", 'quote'], ['a\\b', 'quote'], ['a\nb', 'line-break'], ['ключ', 'not-ascii'], ['x'.repeat(4097), 'too-long']]) assert.equal(sec.valueRefusal(v), why, JSON.stringify(v))
  assert.equal(sec.envValue('abc#def'), '"abc#def"')
  assert.equal(sec.envValue('abcdef'), 'abcdef')
  assert.equal(sec.tail('exa-0123456789abcdef'), 'cdef')
  assert.equal(sec.tail('short-pass'), null, 'a short password keeps no tail')
})
t('768 a request keeps the name, never a value; the core asks no env key; only the main agent asks a server root password', () => {
  const a = asks.add(tmp, { text: 'Введите ключ Exa', by: 'root', secret: { kind: 'env', name: 'EXA_API_KEY', where: 'https://dashboard.exa.ai/api-keys' } })
  assert.deepEqual(a.secret, { kind: 'env', name: 'EXA_API_KEY', where: 'https://dashboard.exa.ai/api-keys' })
  assert.throws(() => asks.add(tmp, { text: 'x', by: 'root', secret: { name: 'SETTINGS_SECRET' } }), /node-key/)
  assert.throws(() => asks.add(tmp, { text: 'x', by: 'build', secret: { kind: 'env', name: 'EXA_API_KEY' } }), /own screens/)
  assert.throws(() => asks.add(tmp, { text: 'x', by: 'root', secret: { kind: 'server-root', host: '109.199.105.213' } }), /only by the main agent/)
  const r = asks.add(tmp, { text: 'Пароль root', by: 'build', secret: { kind: 'server-root', host: '109.199.105.213' } })
  assert.deepEqual(r.secret, { kind: 'server-root', host: '109.199.105.213', port: 22 })
  const words = asks.secretDoneText(a, { tail: 'cdef', restarted: true })
  assert.ok(words.includes('EXA_API_KEY') && words.includes('…cdef') && !words.includes('0123456789'), words)
})
t('768 Telegram: a secret request carries no «Готово» and says it is typed only in the window', () => {
  const m = tg.message({ id: 'cd34ef56', text: 'Введите ключ Exa', secret: { kind: 'env', name: 'EXA_API_KEY' } }, 'ru')
  assert.ok(m.text.includes('в окне на компьютере') && m.text.includes('не присылайте'), m.text)
  assert.deepEqual(m.keyboard, { remove_keyboard: true })
})

// 768-4: the Telegram form — its button, its two locks (Telegram's signature, the one-time token)
const webapp = req(join(ROOT, 'lib', 'node', 'telegram-webapp.cjs'))
const BOT = '123456:TEST-not-a-real-bot-token'
const launch = (fields) => { const p = new URLSearchParams(fields); p.set('hash', webapp.sign(fields, BOT)); return p.toString() }
const now = Date.now()
const user = JSON.stringify({ id: 90413601, first_name: 'R' })
t('768-4 Telegram: with an HTTPS address an env request gets the web_app button; a server password never does', () => {
  const m = tg.message({ id: 'cd34ef56', text: 'Введите ключ', secret: { kind: 'env', name: 'FAKE_DEMO_API_KEY' } }, 'ru', null, null, 'https://x.trycloudflare.com/api/node/secret-entry?t=abc')
  assert.equal(m.keyboard.inline_keyboard[0][0].web_app.url, 'https://x.trycloudflare.com/api/node/secret-entry?t=abc')
  assert.ok(m.text.includes('Ввести здесь, в Telegram') && m.text.includes('мимо чата'), m.text)
  const r = tg.message({ id: 'ab12cd34', text: 'Пароль root', secret: { kind: 'server-root', host: '1.2.3.4', port: 22 } }, 'ru', null, null, 'https://x.trycloudflare.com/api/node/secret-entry?t=abc')
  assert.deepEqual(r.keyboard, { remove_keyboard: true }, 'negative control: no button for a server password')
  assert.ok(r.text.includes('только на компьютере'), r.text)
})
t('768-4 a signed launch from an allowed person passes', () => {
  const r = webapp.check(launch({ auth_date: String(Math.floor(now / 1000)), user, query_id: 'q' }), BOT, { allow: ['90413601'], now })
  assert.deepEqual(r, { ok: true, user: '90413601' })
})
t('768-4 forged, foreign bot, stale, not allowed, no data — each refused (negative controls)', () => {
  const good = { auth_date: String(Math.floor(now / 1000)), user }
  const forged = launch(good).replace(/user=[^&]+/, `user=${encodeURIComponent(JSON.stringify({ id: 1 }))}`)
  assert.equal(webapp.check(forged, BOT, { allow: ['90413601', '1'], now }).reason, 'forged')
  assert.equal(webapp.check(launch(good), '999:OTHER', { allow: ['90413601'], now }).reason, 'forged')
  assert.equal(webapp.check(launch({ ...good, auth_date: String(Math.floor(now / 1000) - 7200) }), BOT, { allow: ['90413601'], now }).reason, 'stale')
  assert.equal(webapp.check(launch(good), BOT, { allow: ['555'], now }).reason, 'not-allowed')
  assert.equal(webapp.check('', BOT, { allow: ['90413601'], now }).reason, 'no-data')
})
t('768-4 launch data with Telegram\'s third-party signature field still checks by the bot token', () => {
  const f = { auth_date: String(Math.floor(now / 1000)), user, signature: 'abc' }
  const p = new URLSearchParams(f); const { signature, ...rest } = f; void signature; p.set('hash', webapp.sign(rest, BOT))
  assert.equal(webapp.check(p.toString(), BOT, { allow: ['90413601'], now }).ok, true)
})
t('768-4 the one-time token opens only its open request; closed or expired — none (negative controls)', () => {
  const a = asks.add(tmp, { text: 'Введите ключ', by: 'hrutb', secret: { kind: 'env', name: 'FAKE_DEMO_API_KEY' } })
  const { token, entry } = webapp.issue()
  asks.setEntry(tmp, a.id, entry)
  assert.ok(!JSON.stringify(asks.read(tmp)).includes(token), 'the token itself is never kept')
  assert.equal(asks.byToken(tmp, token)?.id, a.id)
  assert.equal(asks.byToken(tmp, webapp.issue().token), null, 'another token')
  assert.equal(webapp.tokenOk(entry, token, Date.parse(entry.until) + 1), false, 'expired')
  asks.done(tmp, a.id)
  assert.equal(asks.byToken(tmp, token), null, 'a closed request')
  const words = asks.secretDoneText(a, { tail: 'cdef', restarted: true, via: 'telegram' })
  assert.ok(words.includes('Telegram form'), words)
})

t('768-6 the node\'s OpenAI key: asked only by the main agent, gets the Telegram button, opens by its token', () => {
  assert.throws(() => asks.add(tmp, { text: 'x', by: 'root', secret: { kind: 'openai' } }), /only by the main agent/, 'negative control: an element may not ask the core key')
  const a = asks.add(tmp, { text: 'Введите ключ OpenAI узла', by: 'build', secret: { kind: 'openai' } })
  assert.deepEqual(a.secret, { kind: 'openai', name: 'OPENAI_API_KEY' })
  const m = tg.message(a, 'ru', null, null, 'https://x.trycloudflare.com/api/node/secret-entry?t=abc')
  assert.ok(m.keyboard.inline_keyboard[0][0].web_app.url.includes('secret-entry'))
  const { token, entry } = webapp.issue()
  asks.setEntry(tmp, a.id, entry)
  assert.equal(asks.byToken(tmp, token)?.id, a.id)
  const words = asks.secretDoneText(a, { tail: 'wxyz', via: 'telegram' })
  assert.ok(words.includes('OpenAI key') && words.includes('…wxyz') && words.includes('Telegram form'), words)
  asks.done(tmp, a.id)
})

t('927-2 an element\'s own OpenAI key: its own ask or the main agent\'s for it; never another element\'s; the words name it', () => {
  const own = asks.add(tmp, { text: 'Ключ OpenAI', by: 'root', secret: { kind: 'env', name: 'OPENAI_API_KEY' } })
  assert.deepEqual(own.secret, { kind: 'openai', name: 'OPENAI_API_KEY', element: 'root' }, 'an element asking its OPENAI_API_KEY gets the checked form, not a refusal')
  const forIt = asks.add(tmp, { text: 'Ключ OpenAI для root', by: 'build', secret: { kind: 'openai', element: 'root' } })
  assert.equal(forIt.secret.element, 'root')
  assert.throws(() => asks.add(tmp, { text: 'x', by: 'shop', secret: { kind: 'openai', element: 'root' } }), /by that element or by the main agent/, 'negative control: another element\'s key')
  assert.throws(() => asks.add(tmp, { text: 'x', by: 'root', secret: { kind: 'env', name: 'OPENAI_API_KEY', for: 'exa' } }), /own-screen-openai/, 'negative control: an OpenAI key never goes to a native\'s vault')
  const words = asks.secretDoneText(own, { tail: 'wxyz', restarted: true, via: 'telegram' })
  assert.ok(words.includes('OpenAI key of «root»') && words.includes('restarted') && !words.includes('the core keeps it'), words)
  asks.done(tmp, own.id); asks.done(tmp, forIt.id)
})

t('929 a quiet form is no card: open() holds it (its form needs it), cards() — every list — never; a plain card is in both (negative)', () => {
  const q = asks.add(tmp, { text: 'Ключ из Mini App', by: 'root', quiet: true, secret: { kind: 'env', name: 'EXA_API_KEY' } })
  const c = asks.add(tmp, { text: 'Обычная карточка', by: 'root' })
  assert.equal(q.quiet, true)
  assert.ok(asks.open(tmp).some((a) => a.id === q.id), 'the form keeps its request')
  assert.ok(!asks.cards(tmp).some((a) => a.id === q.id), 'no list shows it')
  assert.ok(asks.cards(tmp).some((a) => a.id === c.id), 'negative control: a plain card is listed')
  assert.equal(c.quiet, undefined)
  asks.drop(tmp, q.id); asks.done(tmp, c.id)
})

t('778-3 a newborn element\'s admin: asked only by the core, keeps no e-mail or password, opens the Telegram form', () => {
  assert.throws(() => asks.add(tmp, { text: 'x', by: 'root', secret: { kind: 'element-admin', element: 'root', role: 'elementAdmin001' } }), /only by the core/, 'negative control: an element may not ask its own admin')
  assert.throws(() => asks.add(tmp, { text: 'x', by: 'build', secret: { kind: 'element-admin', element: 'root', role: 'admin' } }), /elementAdmin001…980/, 'negative control: a role outside the family')
  const a = asks.add(tmp, { text: 'Кто будет администратором элемента «Сайт»?', by: 'build', secret: { kind: 'element-admin', element: 'root', role: 'elementAdmin001', label: 'Сайт', email: 'x@y.z', password: 'secret-123' } })
  assert.deepEqual(a.secret, { kind: 'element-admin', element: 'root', role: 'elementAdmin001', label: 'Сайт' })
  assert.ok(!JSON.stringify(asks.read(tmp)).includes('secret-123') && !JSON.stringify(asks.read(tmp)).includes('x@y.z'), 'no value is kept with the request')
  const m = tg.message(a, 'ru', null, null, 'https://x.example/api/node/secret-entry?t=abc')
  assert.ok(m.keyboard.inline_keyboard[0][0].web_app.url.includes('secret-entry'), 'the form button')
  assert.ok(m.text.includes('e-mail и пароль администратора'), m.text)
  const { token, entry } = webapp.issue()
  asks.setEntry(tmp, a.id, entry)
  assert.equal(asks.byToken(tmp, token)?.id, a.id)
  assert.ok(asks.secretDoneText(a, { admin: 'skipped' }).includes('architect\'s alone'))
  assert.ok(asks.secretDoneText(a, { admin: 'created', via: 'telegram' }).includes('new account'))
  asks.done(tmp, a.id)
})
t('778-3 the admin\'s e-mail and password are checked before the sign-in sees them', () => {
  assert.equal(sec.adminRefusal({ email: 'a@b.co', password: '' }), null, 'an existing account needs no password')
  assert.equal(sec.adminRefusal({ email: 'a@b.co', password: '12345678' }), null)
  assert.equal(sec.adminRefusal({ email: '', password: '12345678' }), 'email-empty')
  assert.equal(sec.adminRefusal({ email: 'not an email', password: '12345678' }), 'bad-email')
  assert.equal(sec.adminRefusal({ email: 'a@b.co', password: 'short' }), 'password-length')
  assert.equal(sec.adminRefusal({ email: 'a@b.co', password: '1234567\n8' }), 'line-break')
  assert.equal(sec.adminRefusal(null), 'email-empty')
})

t('874 a one-line command is copied as «! <command>»; «!», a slash command, several lines and --copy-text stay as written', () => {
  const a = asks.add(tmp, { text: 'Выпустите релиз', copy: 'bash logs/873-release-2.sh' })
  assert.equal(asks.open(tmp).find((x) => x.id === a.id).copy, '! bash logs/873-release-2.sh')
  assert.equal(asks.asCommand('! npm run x'), '! npm run x', 'never «! ! …»')
  assert.equal(asks.asCommand('!npm run x'), '!npm run x')
  assert.equal(asks.asCommand('/mcp'), '/mcp', 'a slash command of Claude Code gets no «!»')
  assert.equal(asks.asCommand('cd a\nnpm run b'), 'cd a\nnpm run b', 'several lines stay as written')
  // negative control: plain text the person pastes elsewhere (a DNS value) must not get «!»
  const d = asks.add(tmp, { text: 'Вставьте запись TXT', copy: 'v=spf1 include:_spf.resend.com ~all', literal: true })
  assert.equal(asks.open(tmp).find((x) => x.id === d.id).copy, 'v=spf1 include:_spf.resend.com ~all')
  assert.match(tg.message(asks.open(tmp).find((x) => x.id === a.id), 'ru').text, /<pre>! bash logs\/873-release-2\.sh<\/pre>/)
  asks.drop(tmp, a.id); asks.drop(tmp, d.id)
})

// 893-3 (Roma 2860: only a success closes a card, never a press)
const checks = req(join(ROOT, 'lib', 'node', 'ask-checks.cjs'))
t('893-3 a command card is not node-checked: a press claims it, the card stays open; again clears the claim with words; done closes', () => {
  const a = asks.add(tmp, { text: 'Выпустить шаблон', copy: 'bash logs/x.sh' })
  assert.equal(asks.nodeChecked(a), false)
  assert.ok(asks.claim(tmp, a.id).claimedAt)
  assert.ok(asks.open(tmp).some((x) => x.id === a.id), 'negative: the press alone never closes it')
  const g = asks.again(tmp, a.id, 'Тега на GitHub нет — команда остановилась на проверке')
  assert.equal(g.claimedAt, null)
  assert.match(g.again, /Тега на GitHub нет/)
  assert.ok(asks.claim(tmp, a.id) && asks.done(tmp, a.id))
  assert.equal(asks.claim(tmp, a.id), null, 'a closed card cannot be claimed')
  assert.match(asks.claimText(a), /npm run ask-person -- done [a-f0-9]{8}/)
})
t('893-3 node-checked kinds close by their own check: a secret, an action, a market order, a check', () => {
  assert.equal(asks.nodeChecked({ secret: { kind: 'env' } }), true)
  assert.equal(asks.nodeChecked({ action: 'autostart' }), true)
  assert.equal(asks.nodeChecked({ market: 'ord-x' }), true)
  assert.equal(asks.nodeChecked({ check: 'tag:custom:v0.3.258' }), true)
  assert.equal(asks.nodeChecked({ href: '/ru' }), false)
})
t('893-3 --check tag:<kind>:<version> is accepted; anything else is refused', () => {
  assert.equal(asks.add(tmp, { text: 'Релиз', check: 'tag:native:v0.1.95' }).check, 'tag:native:v0.1.95')
  assert.throws(() => asks.add(tmp, { text: 'Релиз', check: 'tag:root:v1.0.0' }), /check is/)
  assert.throws(() => asks.add(tmp, { text: 'Релиз', check: 'tag:custom:latest' }), /check is/)
})
t('893-3 the tag check: present → ok; absent → not yet with words; GitHub silent → not yet (no network: the run is replaced)', () => {
  assert.deepEqual(checks.tagSeen('tag:custom:v0.3.257', () => '7e812ee2\trefs/tags/v0.3.257\n'), { ok: true })
  assert.match(checks.tagSeen('tag:custom:v9.9.9', () => '').reason, /no custom v9\.9\.9/)
  assert.match(checks.tagSeen('tag:native:v0.1.95', () => { throw new Error('timeout') }).reason, /GitHub did not answer/)
  assert.equal(checks.tagOf('tag:custom:v0.3.258').repo, 'https://github.com/Fractera/fractera-custom-item-starter.git')
})

t('893-6 a card\'s message leads into its window in the Pult (a web_app button); no https address — no button; a key keeps its form', () => {
  const url = 'https://architect.example.com/api/node/tg-app?lang=ru&open=ask:abcd1234'
  const m = tg.message({ id: 'abcd1234', text: 'Подтвердите домен', href: 'https://dash.cloudflare.com', at: '2026-12-02T12:00:00Z' }, 'ru', null, null, null, url)
  assert.deepEqual(m.keyboard, { inline_keyboard: [[{ text: '📲 Открыть', web_app: { url } }]] })
  assert.match(m.text, /Откройте карточку/)
  const none = tg.message({ id: 'abcd1234', text: 'Подтвердите домен', at: '2026-12-02T12:00:00Z' }, 'ru')
  assert.deepEqual(none.keyboard, { remove_keyboard: true }, 'negative: without the Pult\'s address nothing changes')
  const key = tg.message({ id: 'abcd1234', text: 'Ключ', secret: { kind: 'env', name: 'EXA_API_KEY' }, at: '2026-12-02T12:00:00Z' }, 'ru', null, null, 'https://x/api/node/secret-entry?t=1', url)
  assert.equal(key.keyboard.inline_keyboard[0][0].text, '🔒 Ввести здесь, в Telegram')
})

// 901-2 (Roma 3082): a card with a text field — the answer is kept, the claim's wake line carries it; a card without one takes no text
t('901-2 an answer card keeps the text and the asker\'s wake line carries it', () => {
  const a = asks.add(tmp, { text: 'Проверь бота корня и напиши, что видишь', answer: true })
  assert.equal(a.answer, true)
  assert.equal(asks.nodeChecked(a), false, 'an answer is checked by the asker, never closed by the press alone')
  assert.equal(asks.reply(tmp, a.id, '   '), null, 'an empty answer is refused')
  const r = asks.reply(tmp, a.id, '  Кнопка открывает меню команд  ')
  assert.equal(r.reply, 'Кнопка открывает меню команд')
  const c = asks.claim(tmp, a.id)
  assert.match(asks.claimText(c), /ANSWERED .*«Кнопка открывает меню команд»/)
  assert.equal(asks.reply(tmp, a.id, 'x'.repeat(5000)).reply.length, asks.REPLY_MAX, 'a long answer is cut to the limit')
  asks.drop(tmp, a.id)
})
t('918-8 a plain card takes an optional comment (Roma 4102: every card is the standard form); a secret card takes none — negative control', () => {
  const b = asks.add(tmp, { text: 'Нажмите кнопку' })
  assert.equal(b.answer, undefined)
  assert.equal(asks.reply(tmp, b.id, '   '), null, 'an empty press is no comment')
  assert.doesNotMatch(asks.claimText(asks.claim(tmp, b.id)), /ANSWERED/, 'no comment — no «answered» words')
  const c = asks.add(tmp, { text: 'Нажмите другую кнопку' })
  assert.equal(asks.reply(tmp, c.id, '  Нажал, но меню пустое  ').reply, 'Нажал, но меню пустое')
  assert.match(asks.claimText(asks.claim(tmp, c.id)), /ANSWERED .*«Нажал, но меню пустое»/)
  const k = asks.add(tmp, { text: 'Введите ключ Exa', by: 'root', secret: { kind: 'env', name: 'EXA_API_KEY' } })
  assert.equal(asks.reply(tmp, k.id, 'вот ключ sk-…'), null, 'a secret card never keeps text: its value goes only through its form')
  for (const x of [b, c, k]) asks.drop(tmp, x.id)
})
t('903-2 the danger zone is never a link: the card is refused and names the Telegram window with the element (aifa.dev 2026-12-06)', () => {
  for (const href of ['/ru/htw6m/settings/danger-zone', 'https://architect.aifa.dev/ru/htw6m/settings/danger-zone', '/htw6m/settings/danger-zone?x=1']) {
    assert.throws(() => asks.add(tmp, { text: 'Удали элемент', href }), /never a link.*--check delete:htw6m/, href)
  }
  assert.equal(asks.open(tmp).some((a) => /danger-zone/.test(a.href ?? '')), false, 'nothing was put')
  // negative control: the element's other settings pages and the delete window itself stay allowed
  const s = asks.add(tmp, { text: 'Проверь настройки', href: '/ru/htw6m/settings' })
  assert.equal(s.href, '/ru/htw6m/settings')
  const d = asks.add(tmp, { text: 'Удалить «Тест для Ромы»?', check: 'delete:htw6m' })
  assert.equal(d.check, 'delete:htw6m')
  asks.drop(tmp, s.id); asks.drop(tmp, d.id)
})

t('901-5 a file attached to an answer card is on disk, in the card and in the wake line by its absolute path', () => {
  const a = asks.add(tmp, { text: 'Пришлите фото витрины', answer: true })
  assert.equal(asks.reply(tmp, a.id, ''), null, 'no text and no file — refused')
  const r = asks.attach(tmp, a.id, { name: 'витрина.jpg', type: 'image/jpeg', data: Buffer.from('jpegbytes') })
  assert.equal(r.ok, true)
  const p = asks.filePath(tmp, a.id, 'витрина.jpg')
  assert.equal(readFileSync(p, 'utf8'), 'jpegbytes')
  assert.equal(asks.open(tmp).find((x) => x.id === a.id).files[0].type, 'image/jpeg')
  const twin = asks.attach(tmp, a.id, { name: 'витрина.jpg', type: 'image/jpeg', data: Buffer.from('second') })
  assert.equal(twin.file.name, 'витрина (2).jpg', 'the same name twice — never an overwrite')
  assert.ok(asks.reply(tmp, a.id, ''), 'a photo alone is an answer')
  const line = asks.claimText(asks.claim(tmp, a.id), tmp)
  assert.ok(line.includes(`ATTACHED 2 file(s)`) && line.includes(p), line)
  assert.doesNotMatch(line, /ANSWERED/, 'no text — no «answered» words')
  assert.equal(asks.unattach(tmp, a.id, 'витрина (2).jpg'), true)
  assert.equal(existsSync(asks.filePath(tmp, a.id, 'витрина (2).jpg')), false)
  asks.drop(tmp, a.id)
})
t('901-5 an element\'s answer card keeps its files in THAT element\'s data, where its agent reads (Roma 3152)', () => {
  const a = asks.add(tmp, { text: 'Пришлите логотип', answer: true, by: 'shop7' })
  asks.attach(tmp, a.id, { name: 'logo.png', type: 'image/png', data: Buffer.from('png') })
  const p = asks.filePath(tmp, a.id, 'logo.png')
  assert.equal(p, join(tmp, 'data', 'services', 'shop7', 'person-files', a.id, 'logo.png'))
  assert.ok(existsSync(p))
  assert.ok(asks.claimText(asks.claim(tmp, a.id), tmp).includes(p))
  asks.drop(tmp, a.id)
})
t('901-5 negative: a secret card, a 6th file, a too big file and a path in the name', () => {
  const b = asks.add(tmp, { text: 'Введите ключ Exa', by: 'root', secret: { kind: 'env', name: 'EXA_API_KEY' } })
  assert.equal(asks.attach(tmp, b.id, { name: 'a.png', type: 'image/png', data: Buffer.from('x') }).reason, 'gone', 'a secret card takes no file')
  asks.drop(tmp, b.id)
  const p = asks.add(tmp, { text: 'Нажмите кнопку' })
  assert.equal(asks.attach(tmp, p.id, { name: 'a.png', type: 'image/png', data: Buffer.from('x') }).ok, true, '918-8: a plain card takes a file')
  asks.drop(tmp, p.id)
  const a = asks.add(tmp, { text: 'Документы', answer: true })
  assert.equal(asks.attach(tmp, a.id, { name: 'big.pdf', type: 'application/pdf', data: Buffer.alloc(asks.FILE_MAX + 1) }).reason, 'file-too-big')
  assert.equal(asks.attach(tmp, a.id, { name: 'e.pdf', data: Buffer.alloc(0) }).reason, 'file-empty')
  const evil = asks.attach(tmp, a.id, { name: '../../../.env.local', type: 'text/plain', data: Buffer.from('x') })
  assert.equal(evil.file.name, 'env.local', 'no folders, no dot in front')
  assert.ok(asks.filePath(tmp, a.id, evil.file.name).startsWith(join(tmp, 'data', 'services', 'build', 'person-files', a.id)))
  assert.equal(asks.attach(tmp, a.id, { name: 'x', type: '<script>', data: Buffer.from('x') }).file.type, 'application/octet-stream')
  for (let i = 0; i < 3; i++) asks.attach(tmp, a.id, { name: `p${i}.png`, type: 'image/png', data: Buffer.from('x') })
  assert.equal(asks.attach(tmp, a.id, { name: 'six.png', type: 'image/png', data: Buffer.from('x') }).reason, 'files-max')
  asks.drop(tmp, a.id)
})

// 901-7 (Roma 3174): a dead or missing OpenAI key is said as it is and its ONE card waits; money at OpenAI is said; other refusals stay theirs
await (async () => {
  const keyCard = req(join(ROOT, 'lib', 'node', 'openai-key-card.cjs'))
  const k1 = await keyCard.forRefusal(tmp, 'bad-key')
  const k2 = await keyCard.forRefusal(tmp, 'no-key')
  const money = await keyCard.forRefusal(tmp, 'no-funds')
  const other = await keyCard.forRefusal(tmp, 'server')
  t('901-7 a key refusal puts the OpenAI key card once; money is said; a server error is not a key matter (negative)', () => {
    assert.equal(k1.reason, 'openai-key')
    assert.equal(k2.card, k1.card, 'never two cards')
    assert.equal(asks.open(tmp).filter((a) => a.secret?.kind === 'openai').length, 1)
    assert.equal(money.reason, 'openai-money')
    assert.equal(other, null)
  })
  asks.drop(tmp, k1.card)
})()

await (async () => {
  const birth = req(join(ROOT, 'lib', 'node', 'element-admin-ask.cjs'))
  const a = await birth.askElementBot(tmp, 'roma3', { name: 'Рома 3' })
  t('893-10 a birth puts the element\'s bot card: its check is bot:<id>, its window is the bot setup; never twice (negative)', () => {
    assert.equal(a.ok, true)
    assert.equal(asks.open(tmp).find((x) => x.id === a.id).check, 'bot:roma3')
    assert.equal(asks.nodeChecked({ check: 'bot:roma3' }), true, 'it closes by the node\'s check, never by a press')
  })
  const again = await birth.askElementBot(tmp, 'roma3', { name: 'Рома 3' })
  t('893-10 the same element gets no second bot card', () => { assert.equal(again.already, true); assert.equal(again.id, a.id) })
})()

t('1011 news for a waiting card changes its own words, never the red «Не получилось»; a failed act still says why', () => {
  const a = asks.add(tmp, { text: 'Даёшь «да» плану?' })
  asks.claim(tmp, a.id)
  asks.setWords(tmp, a.id, { text: 'Даёшь «да» плану с почтой и браузером?' })
  const b = asks.again(tmp, a.id, '')
  assert.equal(b.text, 'Даёшь «да» плану с почтой и браузером?')
  assert.equal(b.again, null, 'nothing red in the window')
  assert.equal(b.claimedAt, null, 'it waits for the person again')
  assert.equal(asks.again(tmp, a.id, 'ключ не подошёл').again, 'ключ не подошёл')
  const cli = readFileSync(join(ROOT, 'scripts', 'ask-person.mjs'), 'utf8')
  const verb = cli.slice(cli.indexOf("args[0] === 'reword'"), cli.indexOf("args[0] === 'drop'"))
  assert.match(verb, /setWords\(ROOT, was\.id, \{ text \}\)[\s\S]*asks\.again\(ROOT, was\.id, ''\)/, 'the verb hands no words to the red field')
  asks.drop(tmp, a.id)
})

rmSync(tmp, { recursive: true, force: true })
console.log(process.exitCode ? `===PERSON_ASKS_FAILED=== ${passed} passed` : `===PERSON_ASKS_OK=== ${passed} passed`)
