// Node step 771: «Пульт узла» in Telegram — the page carries no data and no markup from the node; the main bot's menu button follows the
// node's HTTPS address (own domain, else a live temporary address) and falls back to the command menu without one.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const page = req(join(ROOT, 'lib', 'node', 'tg-app', 'page.cjs'))
const menu = req(join(ROOT, 'lib', 'node', 'tg-menu.cjs'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const tmp = mkdtempSync(join(tmpdir(), 'tg-app-'))
const put = (p, text) => { mkdirSync(dirname(join(tmp, p)), { recursive: true }); writeFileSync(join(tmp, p), text) }

await t('the page: noindex, data-block on its containers, both languages, no node data inside (it comes by the signed call)', () => {
  const ru = page.html('ru')
  assert.ok(ru.includes('noindex') && ru.includes('data-block="tg-app"') && ru.includes('Пульт узла'))
  assert.ok(page.html('en').includes('Node panel'))
  assert.ok(!/fractera-svc|SETTINGS_SECRET|TELEGRAM_BOT_TOKEN/.test(ru), 'no names of the node\'s wiring')
  assert.ok(ru.includes('textContent') && !/innerHTML\s*=/.test(ru), 'the node\'s words are put as text, never as markup')
})

await t('1000: a card\'s link to a bot opens in Telegram itself; every other address — the browser (negative: a look-alike host)', () => {
  const src = req(join(ROOT, 'lib', 'node', 'tg-app', 'page-window.cjs')).SOURCE
  const at = src.indexOf('function openLink(u)')
  const sent = []
  const open = new Function('post', 'location', 'window', `${src.slice(at, src.indexOf('\n', at))}; return openLink`)((type, data) => sent.push([type, data]), { origin: 'https://node.example' }, { TelegramWebviewProxy: {} })
  for (const u of ['https://t.me/Fractera_build_x_bot?start=a', '/ru/build', 'https://t.me.evil.example/x', 'https://example.com/', '']) open(u)
  assert.deepEqual(sent, [['web_app_open_tg_link', { path_full: '/Fractera_build_x_bot?start=a' }], ['web_app_open_link', { url: 'https://node.example/ru/build' }], ['web_app_open_link', { url: 'https://t.me.evil.example/x' }], ['web_app_open_link', { url: 'https://example.com/' }]])
})

await t('818: a node update shows on the Pult with its stage, and the main agent offers no «Разбудить» meanwhile (negative: no update — nothing)', () => {
  const ru = page.html('ru')
  const at = ru.indexOf('function updating(u)'), end = ru.indexOf('function builds(', at)
  assert.ok(at > 0 && end > at, 'the update banner exists')
  const W = req(join(ROOT, 'lib', 'node', 'tg-app', 'words.cjs')).ru
  const el = (tag, cls, text) => ({ cls, textContent: text ?? '', kids: [], attrs: {}, setAttribute(k, v) { this.attrs[k] = v }, appendChild(c) { this.kids.push(c) } })
  const updating = new Function('el', 'W', `${ru.slice(at, end)}; return updating`)(el, W)
  const box = updating({ running: true, stage: 'элементы', since: '2026-11-21T00:10:00Z' })
  assert.equal(box.attrs['data-block'], 'tg-app-node-update')
  assert.match(box.kids[0].textContent, /^Узел обновляется — этап «элементы» с /)
  assert.equal(updating(null), null)
  assert.equal(updating({ running: false }), null)
  assert.ok(ru.includes('mainAgent(s.main,!!up)') && ru.includes('var cr=busy?null:chanRow(a)'), 'no wake button while the node updates')
})

await t('816: the top line carries the node\'s name from CONFIG, the line below — «Локальный компьютер» or «VPS · host» (negatives: no name, no place)', () => {
  const ru = page.html('ru')
  const at = ru.indexOf('var nd=s.node'), end = ru.indexOf("W.placeHome:'';", at) + "W.placeHome:'';".length
  assert.ok(at > 0 && end > at, 'the header is filled from the state')
  const W = req(join(ROOT, 'lib', 'node', 'tg-app', 'words.cjs')).ru
  const show = (node) => {
    const els = { title: { textContent: '' }, where: { textContent: '' } }
    new Function('s', 'W', 'document', ru.slice(at, end))({ node }, W, { getElementById: (id) => els[id] })
    return [els.title.textContent, els.where.textContent]
  }
  assert.deepEqual(show({ name: 'Fractera', place: 'home', web: null }), ['Пульт узла · Fractera', 'Локальный компьютер'])
  assert.deepEqual(show({ name: 'Fractera', place: 'server', web: 'https://architect.fractera.ai' }), ['Пульт узла · Fractera', 'VPS · architect.fractera.ai'])
  assert.deepEqual(show({ name: null, place: 'server', web: null }), ['Пульт узла', 'VPS'])
  assert.deepEqual(show({ name: '', place: 'unknown', web: null }), ['Пульт узла', ''])
  assert.ok(ru.includes('id="where"') && ru.includes('data-block="tg-app-where"'))
})

await t('the tunnel\'s revival puts «Пульт» back (✗ 2026-11-20 18:17: the verdict was lifted, the default menu stayed — Telegram 268)', () => {
  const src = readFileSync(join(ROOT, 'scripts', 'tunnel.mjs'), 'utf8')
  const at = src.indexOf("log('туннель снова отвечает — приговор снят')")
  assert.ok(at > 0, 'the revival line')
  const next = src.indexOf('} else if (failures > 0)', at)
  assert.ok(/tg-menu\.cjs'\)\.refresh\(root\)/.test(src.slice(at, next)), 'the revival refreshes the menu button')
})

put('data/services/build/channel/telegram/.env', 'TELEGRAM_BOT_TOKEN=123:TEST\n')
put('data/services/build/channel/telegram/access.json', JSON.stringify({ allowFrom: ['90413601'] }))
put('data/services/build/channel/telegram/person.json', JSON.stringify({ lang: 'ru' }))
const seen = []
const stub = async (token, m, chat) => { seen.push({ token, m, chat }); return { ok: true } }

await t('no HTTPS address — the button goes back to the bot\'s default menu (negative control: never a dead web_app)', async () => {
  const r = await menu.refresh(tmp, { fetchImpl: stub })
  assert.equal(r.state, 'default')
  assert.deepEqual(seen.pop().m, { type: 'default' })
})
await t('a live temporary address — «Пульт» opens the panel there, in the person\'s language', async () => {
  put('logs/tunnel.json', JSON.stringify({ url: 'https://abc-def.trycloudflare.com', dead: false }))
  const r = await menu.refresh(tmp, { fetchImpl: stub })
  assert.equal(r.state, 'panel')
  assert.equal(seen[seen.length - 1].chat, 90413601, 'set per allowed chat')
  assert.deepEqual(seen.pop().m, { type: 'web_app', text: 'Пульт', web_app: { url: 'https://abc-def.trycloudflare.com/api/node/tg-app?lang=ru' } })
})
await t('a dead temporary address — back to commands (negative control)', async () => {
  put('logs/tunnel.json', JSON.stringify({ url: 'https://abc-def.trycloudflare.com', dead: true }))
  assert.equal((await menu.refresh(tmp, { fetchImpl: stub })).state, 'default')
})
await t('the own domain wins over a temporary address', async () => {
  put('logs/tunnel.json', JSON.stringify({ url: 'https://abc-def.trycloudflare.com', dead: false }))
  put('logs/domain.json', JSON.stringify({ zone: 'example.org', activatedAt: '2026-11-16T00:00:00Z' }))
  assert.equal((await menu.refresh(tmp, { fetchImpl: stub })).url, 'https://example.org/api/node/tg-app?lang=ru')
})
await t('843: refreshAll sets «Пульт» from the domain at once (main bot), elements without a bot are skipped', async () => {
  const r = await menu.refreshAll(tmp, { fetchImpl: stub })
  assert.equal(r.main, 'panel')
  assert.deepEqual(seen.pop().m.web_app, { url: 'https://example.org/api/node/tg-app?lang=ru' })
})
await t('843: turning a domain on and admitting the architect refresh the buttons (✗ aifa.dev 2026-11-23: the bot and the domain came after the first build)', () => {
  const activate = readFileSync(join(ROOT, 'app', 'api', 'domain', 'activate', 'route.ts'), 'utf8')
  const sw = readFileSync(join(ROOT, 'lib', 'hosting', 'server-domain-switch.ts'), 'utf8')
  const kit = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'telegram.cjs'), 'utf8')
  assert.ok(/tgMenu\.refreshAll\(ROOT\)/.test(activate), 'the home activation')
  assert.equal((sw.match(/tgMenu\.refreshAll\(ROOT\)/g) || []).length, 2, 'both server paths')
  const at = kit.indexOf("if (activated && service === 'build') {")
  assert.ok(at > 0 && /__web4TgMenu\?\.refresh\(ROOT\)/.test(kit.slice(at, kit.indexOf("if (activated && service !== 'build')", at))), 'the admission to the main bot')
})
await t('no bot — nothing is called (negative control)', async () => {
  rmSync(join(tmp, 'data', 'services', 'build', 'channel', 'telegram', '.env'))
  const before = seen.length
  assert.equal((await menu.refresh(tmp, { fetchImpl: stub })).state, 'no-bot')
  assert.equal(seen.length, before)
})

await t('778, 824: an element bot opens the element\'s Mini App (<its HTTPS address>/tg) per allowed chat only when it has one (root and native — the chat); a loopback address — the default menu; no bot — no-bot', async () => {
  const el = 'el778'
  put(`data/services/${el}/channel/telegram/.env`, 'TELEGRAM_BOT_TOKEN=123456:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef_-12\n')
  put(`data/services/${el}/channel/telegram/access.json`, JSON.stringify({ allowFrom: ['111', '222'] }))
  put(`items/${el}/.env.local`, 'PROJECT_SITE_URL=https://el778.example.com/\n')
  const dirOf = (id) => join(tmp, 'items', id)
  // 824 negative first: an HTTPS site but no Mini App of its own (root, a native element) — the bot keeps the chat (Telegram 484).
  const seen0 = []
  const r0 = await menu.refreshElement(tmp, el, { dirOf, fetchImpl: async (_t, m, c) => { seen0.push([c, m]); return { ok: true } } })
  assert.equal(r0.state, 'default')
  assert.equal(seen0[0][1].type, 'default')
  assert.equal(menu.hasMiniApp(el, dirOf), false)
  put(`items/${el}/app/[lang]/(protectedLayer)/tg/_data/menu.json`, '{}')
  assert.equal(menu.hasMiniApp(el, dirOf), true)
  const seen = []
  const r = await menu.refreshElement(tmp, el, { dirOf, fetchImpl: async (_token, m, chat) => { seen.push([chat, m]); return { ok: true } } })
  assert.equal(r.ok, true)
  assert.equal(r.state, 'mini-app')
  assert.equal(r.url, 'https://el778.example.com/tg')
  assert.deepEqual(seen.map(([c]) => c), [111, 222])
  assert.equal(seen[0][1].type, 'web_app')
  assert.equal(seen[0][1].web_app.url, 'https://el778.example.com/tg')
  put(`items/${el}/.env.local`, 'PROJECT_SITE_URL=http://localhost:24683\n')
  const seen2 = []
  const r2 = await menu.refreshElement(tmp, el, { dirOf, fetchImpl: async (_t, m, c) => { seen2.push([c, m]); return { ok: true } } })
  assert.equal(r2.state, 'default')
  assert.equal(seen2[0][1].type, 'default')
  const r3 = await menu.refreshElement(tmp, 'nobot778', { dirOf, fetchImpl: async () => ({ ok: true }) })
  assert.equal(r3.state, 'no-bot')
  const r4 = await menu.refreshElement(tmp, 'build', { dirOf, fetchImpl: async () => ({ ok: true }) })
  assert.equal(r4.state, 'not-an-element')
})

await t('1001: a card\'s link an element gives without a host opens its own site; its panel pages, the core\'s doors and a full address stay (negative: no address of its own — as it came)', () => {
  const root = mkdtempSync(join(tmpdir(), 'tg-app-1001-'))
  const at = (p, text) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), text) }
  const dirOf = (id) => join(root, 'items', id)
  assert.equal(menu.elementHref(root, 'el1001', '/ru/tg/projects/a', dirOf), '/ru/tg/projects/a')
  at('logs/domain.json', JSON.stringify({ zone: 'example.com', hostname: 'example.com', architectHostname: 'architect.example.com', authRouted: true }))
  at('data/services/el1001/address.json', JSON.stringify({ address: 'shtab' }))
  assert.equal(menu.elementHref(root, 'el1001', '/ru/tg/projects/a?b=1', dirOf), 'https://shtab.example.com/ru/tg/projects/a?b=1')
  assert.equal(menu.elementHref(root, 'el1001', '/tg', dirOf), 'https://shtab.example.com/tg')
  for (const same of ['/ru/shtab/terminal', '/en/el1001/terminal', '/architect/build', '/ru/architect', '/api/node/x', 'https://github.com/x', '//evil.example/x', undefined, null]) assert.equal(menu.elementHref(root, 'el1001', same, dirOf), same)
  assert.equal(menu.elementHref(root, 'build', '/ru/passport', dirOf), '/ru/passport', 'the core\'s own cards keep the panel\'s pages')
})
await t('829-2: on the node\'s own domain an element\'s «Приложение» is <its address>.<zone>/tg from the node\'s record, with no PROJECT_SITE_URL in the element (the custom template declares none); negative: no domain record and no variable — the default menu', async () => {
  const el = 'el829'
  const root = mkdtempSync(join(tmpdir(), 'tg-app-829-'))
  const at = (p, text) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), text) }
  at(`data/services/${el}/channel/telegram/.env`, 'TELEGRAM_BOT_TOKEN=123456:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef_-12\n')
  at(`data/services/${el}/channel/telegram/access.json`, JSON.stringify({ allowFrom: ['111'] }))
  at(`items/${el}/app/[lang]/(protectedLayer)/tg/_data/menu.json`, '{}')
  at(`items/${el}/.env.local`, 'OPENAI_API_KEY=\n')
  const dirOf = (id) => join(root, 'items', id)
  const seen = []
  const none = await menu.refreshElement(root, el, { dirOf, fetchImpl: async (_t, m, c) => { seen.push([c, m]); return { ok: true } } })
  assert.equal(none.state, 'default', 'no domain record, no variable — no address')
  at('logs/domain.json', JSON.stringify({ zone: 'example.com', hostname: 'example.com', architectHostname: 'architect.example.com', authRouted: true }))
  const r = await menu.refreshElement(root, el, { dirOf, fetchImpl: async (_t, m, c) => { seen.push([c, m]); return { ok: true } } })
  assert.equal(r.state, 'mini-app')
  assert.equal(r.url, 'https://el829.example.com/tg')
  at(`data/services/${el}/address.json`, JSON.stringify({ address: 'shop' }))
  assert.equal(menu.elementTarget(root, el, dirOf).url, 'https://shop.example.com/tg', 'the element\'s own address wins over its id')
  // 968-B4-7 (T-B4d): the person's language when the element speaks it; an element that does not — the bare /tg (negative)
  at(`data/services/${el}/channel/telegram/person.json`, JSON.stringify({ lang: 'ru', source: 'agent' }))
  assert.equal(menu.elementTarget(root, el, dirOf).url, 'https://shop.example.com/tg', 'no languages line in its env — the bare /tg')
  at(`items/${el}/.env.local`, 'OPENAI_API_KEY=\nNEXT_PUBLIC_SUPPORTED_LANGUAGES=en,ru\n')
  assert.equal(menu.elementTarget(root, el, dirOf).url, 'https://shop.example.com/ru/tg', 'a Russian person opens the Russian Mini App')
  at(`items/${el}/.env.local`, 'NEXT_PUBLIC_SUPPORTED_LANGUAGES=en,es\n')
  assert.equal(menu.elementTarget(root, el, dirOf).url, 'https://shop.example.com/tg', 'negative: the element does not speak Russian')
  rmSync(root, { recursive: true, force: true })
})

await t('853: a native element\'s bot button opens the core\'s three parts; a custom one without /tg keeps the chat (negative)', () => {
  const root = mkdtempSync(join(tmpdir(), 'tg-app-853-'))
  mkdirSync(join(root, 'logs'), { recursive: true })
  writeFileSync(join(root, 'logs', 'domain.json'), JSON.stringify({ zone: 'example.org', activatedAt: '2026-11-16T00:00:00Z' }))
  const dirOf = (id) => join(root, 'items', id)
  const nat = menu.elementTarget(root, 'vectors', dirOf, (id) => id === 'vectors')
  assert.ok(nat && /^https:\/\/example\.org\/api\/node\/tg-app\?lang=(en|ru)&el=vectors$/.test(nat.url), `the core's page for a native: ${nat?.url}`)
  assert.equal(menu.elementTarget(root, 'shop1', dirOf, () => false), null, 'a custom element without its own /tg gets no button')
  const page = req(join(ROOT, 'lib', 'node', 'tg-app', 'element-page.cjs'))
  const html = page.html('ru', 'vectors')
  assert.ok(html.includes('Окно контекста') && html.includes('Перейти на сайт') && html.includes('Перейти в чат'), 'three parts')
  assert.ok(!/Проект/.test(html), 'no projects section in a native\'s Mini App')
  rmSync(root, { recursive: true, force: true })
})

await t('853: a native BORN on the node (registry kind user, passport elementType native) is native; a custom one is not (✗ 2026-11-25 the marketplace)', () => {
  const root = mkdtempSync(join(tmpdir(), 'tg-app-853c-'))
  const props = req(join(ROOT, 'lib', 'web4-items', 'element-props.cjs'))
  const put = (p, v) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), JSON.stringify(v)) }
  put('WEB4-ITEMS-REGISTRY/web4-items.json', { services: [{ id: 'mkt', kind: 'user' }, { id: 'shop', kind: 'user' }, { id: 'vectors', kind: 'core' }] })
  put(`WEB4-ITEMS/user/mkt/${props.PASSPORT}`, { id: 'mkt', elementType: 'native' })
  put(`WEB4-ITEMS/user/shop/${props.PASSPORT}`, { id: 'shop', elementType: 'custom' })
  assert.equal(menu.isNative('mkt', root), true, 'the born native')
  assert.equal(menu.isNative('vectors', root), true, 'a preinstalled native')
  assert.equal(menu.isNative('shop', root), false, 'a custom element (negative)')
  assert.equal(menu.isNative('ghost', root), false, 'unknown (negative)')
  rmSync(root, { recursive: true, force: true })
})

await t('853: the end of a core build refreshes every element bot\'s button, even when the main part throws (✗ fractera.ai 2026-11-25)', async () => {
  const notice = req(join(ROOT, 'lib', 'node', 'tg-build-notice.cjs'))
  const keep = menu.refreshElements
  let calls = 0
  menu.refreshElements = async () => { calls += 1; return {} }
  const root = mkdtempSync(join(tmpdir(), 'tg-app-853b-'))
  try {
    await notice.end(root, true)
    assert.equal(calls, 1, 'a good build refreshes the elements once')
    await notice.end(root, false)
    assert.equal(calls, 2, 'a failed build too')
  } finally { menu.refreshElements = keep; rmSync(root, { recursive: true, force: true }) }
})

const choice = req(join(ROOT, 'lib', 'node', 'tg-app', 'model-choice.cjs'))
const warn = req(join(ROOT, 'lib', 'agent-kit', 'ultracode-warning.cjs'))

await t('779 P1: the Pult\'s model choice — Opus keeps its effort, Sonnet/Haiku run on medium, Ultracode is Opus · max', () => {
  assert.deepEqual(choice.modelChoice({ model: 'opus', effort: 'xhigh' }), { ok: true, model: 'opus', effort: 'xhigh', ultracode: false })
  assert.deepEqual(choice.modelChoice({ model: 'sonnet', effort: 'max' }), { ok: true, model: 'sonnet', effort: 'medium', ultracode: false })
  assert.deepEqual(choice.modelChoice({ model: 'opus', ultracode: true, confirmed: true }), { ok: true, model: 'opus', effort: 'max', ultracode: true })
})
await t('779 P1: refusals — a bad model or effort, Ultracode without the person\'s confirmation or off Opus (negative controls)', () => {
  assert.equal(choice.modelChoice({ model: 'gpt' }).reason, 'bad-model')
  assert.equal(choice.modelChoice({ model: 'opus', effort: 'ultra' }).reason, 'bad-effort')
  assert.equal(choice.modelChoice({ model: 'opus' }).reason, 'bad-effort', 'Opus needs its effort named')
  assert.equal(choice.modelChoice({ model: 'opus', ultracode: true }).reason, 'ultracode-needs-confirmation')
  assert.equal(choice.modelChoice({ model: 'opus', ultracode: true, confirmed: 'yes' }).reason, 'ultracode-needs-confirmation', 'only a real true confirms')
  assert.equal(choice.modelChoice({ model: 'haiku', ultracode: true, confirmed: true }).reason, 'bad-model')
  assert.equal(choice.modelChoice(null).reason, 'bad-model')
})
await t('779: one Ultracode warning for the bot and the Pult, in the owner\'s words, within Telegram\'s popup limit (1–256)', () => {
  for (const l of ['ru', 'en']) {
    const w = warn.warning(l)
    assert.ok(w.length >= 1 && w.length <= 256, `${l}: ${w.length}`)
    assert.ok(page.html(l).includes(JSON.stringify(w).slice(1, -1)), `${l}: the Pult carries the same text`)
  }
  assert.ok(warn.warning('ru').includes('200 $') && warn.warning('ru').includes('любое количество агентов'))
})
await t('779: the Pult\'s card — two lists, Ultracode glows, the popup with «Отмена» and «Включить Ultracode», reduced motion stops the pulse', () => {
  const ru = page.html('ru')
  assert.ok(ru.includes('tg-app-model-pick') && ru.includes("'ultracode','Ultracode'") && ru.includes('.opt.ultra::after'))
  assert.ok(ru.includes("web_app_open_popup") && ru.includes("type:'cancel'") && ru.includes("type:'destructive'") && ru.includes('Включить Ultracode'))
  assert.ok(/prefers-reduced-motion:reduce\)\{[^}]*\.opt\.ultra::after\{animation:none/.test(ru), 'the pulse stops for reduced motion')
  assert.ok(ru.includes('receiveEvent') && ru.includes('popup_closed'), 'the popup\'s answer is heard')
})

await t('780: «+ Новый элемент» — the last row of «Ваши», one field, the words go as the person\'s request (head pult-request), the Pult closes after', () => {
  const ru = page.html('ru')
  assert.ok(ru.includes('tg-app-new-element') && ru.includes('Что должен делать новый элемент?') && ru.includes("action:'newElement'"))
  assert.ok(/newElement',text:v\}\)\.then[\s\S]{0,200}web_app_close/.test(ru), 'the Pult closes so the answer in the chat is seen')
  const nl = req(join(ROOT, 'lib', 'agent-kit', 'node-line.cjs'))
  assert.ok(nl.parse(nl.head('pult-request', 'build') + 'x'), 'the kind is known to the node')
})

await t('893: two or more waiting cards — one sideways row that snaps, 85% wide so the next peeks, the count in the header; one card — no row', () => {
  for (const l of ['ru', 'en']) {
    const h = page.html(l)
    assert.match(h, /\.asks-row\{[^}]*overflow-x:auto[^}]*scroll-snap-type:x mandatory/, `${l}: the row scrolls sideways and snaps`)
    assert.match(h, /\.asks-row>\.ask\{flex:0 0 85%[^}]*scroll-snap-align:start/, `${l}: a card is 85% wide and snaps at its start`)
    assert.ok(h.includes(l === 'ru' ? 'Ждёт подтверждения · {n}' : 'Waiting for confirmation · {n}'), `${l}: the count words`)
  }
  const ru = page.html('ru'), at = ru.indexOf('function render(s)'), end = ru.indexOf('var mine=', at), body = ru.slice(at, end)
  assert.ok(/if\(nAsk>1\)\{askBox=el\('div','asks-row'\)/.test(body), 'the row is made only for two or more (negative: one card stays in the column)')
  assert.ok(!/main\.appendChild\(askTile/.test(body) && /askBox\.appendChild\(askTile\(a\)\)/.test(body), 'every card goes into the box, none past it')
})
await t('893-5: a card is a window — one act button, Telegram\'s Back closes it, the notices carousel with «Понятно», «Выполнить» polls its run', () => {
  const ru = page.html('ru')
  assert.ok(ru.includes("post('web_app_setup_back_button',{is_visible:true})") && ru.includes("if(t==='back_button_pressed'&&win){if(win.kind==='data'){openWin('system','node');return}closeWin()}"), 'Back closes a window; 932-4: an element\'s data goes back to «Система»')
  assert.ok(ru.includes("var wv=winView(s);if(wv){main.appendChild(wv);return}"), 'the window takes the screen')
  assert.ok(ru.includes("row(main,nts,noticeTile)") && ru.includes("call({action:'seen',id:n.id})"), 'the notices carousel and «Понятно»')
  assert.ok(ru.includes("call({action:'run',id:a.id})") && ru.includes("call({action:'runStatus',id:a.id})"), '«Выполнить»')
  assert.ok(ru.includes("if(d&&d.ok&&d.claimed){load();watch()}"), 'a claimed card stays «Проверяю…» (negative: the press never closes it by itself)')
  for (const l of ['ru', 'en']) assert.ok(page.html(l).includes(l === 'ru' ? 'Я выполнил — проверить' : 'I did it — check'))
})

// 903-2 (Roma 3265): a delete card's window deletes inside Telegram by the typed name — never a link to the site
await t('903-2: the delete card opens its own window (name, loss sheet, the typed name, «Удалить», a live element\'s second press); the card kind is checked (negative: a bad id refused)', () => {
  const asks = req(join(ROOT, 'lib', 'node', 'person-asks.cjs'))
  const r = mkdtempSync(join(tmpdir(), 'tg-del-'))
  const a = asks.add(r, { text: 'Удалить «Редиска»?', check: 'delete:l31ak' })
  assert.equal(a.check, 'delete:l31ak')
  assert.equal(a.href, null, 'no link to the site')
  assert.throws(() => asks.add(r, { text: 'x', check: 'delete:../x' }))
  rmSync(r, { recursive: true, force: true })
  // the window's script: kindOf picks «delete» before every other kind and the window draws deleteBox
  const kindSrc = req(join(ROOT, 'lib', 'node', 'tg-app', 'page-window.cjs')).SOURCE
  const W = { kinds: {} }
  const kindOf = new Function('W', `${kindSrc.slice(kindSrc.indexOf('function kindOf'), kindSrc.indexOf('function actOf'))}; return kindOf`)(W)
  assert.equal(kindOf({ check: 'delete:l31ak', href: '/ru/architect/l31ak/settings/danger-zone' }), 'delete', 'never the link kind')
  assert.equal(kindOf({ check: 'claude:l31ak' }), 'signin')
  for (const l of ['ru', 'en']) {
    const h = page.html(l)
    assert.ok(h.includes("else if(k==='delete'){box.appendChild(deleteBox(") && h.includes("call({action:'delete',id:id,do:'go',confirm:inp.value,sheet:s.fingerprint,sure:sure})"))
    assert.ok(h.includes(l === 'ru' ? 'Да, удалить насовсем' : 'Yes, delete for good'))
  }
  // 904-3: a free element's row — «Свободен» and one «Поделиться»
  assert.ok(page.html('ru').includes('Поделиться') && page.html('ru').includes('Свободен') && page.html('ru').includes("data-element-share"))
  // 904-5 (Roma 3304): a free element opens with «Взять себе» (the take door) and «Поделиться» (the QR) — never «Сайт» and «Бот»
  const ru5 = page.html('ru'), fAt = ru5.indexOf("if(e.free){var fd="), fEnd = ru5.indexOf('group.appendChild(fd);return}', fAt)
  assert.ok(fAt > 0 && ru5.includes('Взять себе') && ru5.slice(fAt, fEnd).includes("call({action:'take',id:e.id})") && ru5.slice(fAt, fEnd).includes("openWin('invite',e.id)"))
  assert.ok(!ru5.slice(fAt, fEnd).includes('W.site') && !ru5.slice(fAt, fEnd).includes('W.botShort'), 'no «Сайт»/«Бот» on a free element')
  // the bot's hand road is always folded — the factory is the road in view
  assert.ok(ru5.includes('fold(outer,W.bsHand,body);') && !ru5.includes('if(d.factory)fold(outer,W.bsHand,body);else outer.appendChild(body);'))
  // 904-3 (Roma 3268): a free element without Claude is «Свободен», never «не вошёл в Claude», and puts no sign-in card (negative: taken — it does)
  const src = page.html('ru'); const pick = (name, next) => src.slice(src.indexOf(`function ${name}(`), src.indexOf(next, src.indexOf(`function ${name}(`)))
  const claudeOut = new Function(`${pick('claudeOut', '\n')}; return claudeOut`)()
  assert.equal(claudeOut({ free: true, claude: 'none', agent: {} }), false)
  assert.equal(claudeOut({ free: false, claude: 'none', agent: {} }), true)
  const buildTag = new Function('el', 'W', `${pick('buildTag', '\n')}; return buildTag`)((tag, cls, text) => ({ text, setAttribute() {} }), { noClaude: 'не вошёл в Claude' })
  assert.equal(buildTag({ free: true, claude: 'none' }), null, 'free — the free badge, not «не вошёл в Claude»')
  assert.equal(buildTag({ free: false, claude: 'none' }).text, 'не вошёл в Claude')
})

// 932 (Roma 4600, 4608, 4616; the mock approved 4622): the reset icon and its window, the update tile, «Система» with its data windows
await t('932: «Сбросить контекст» is an icon of the context card (soft first, hard, «Отмена»); the update tile stands first in «Ждёт вас» with «Обновить»/«Скрыть»; «Система» — the last measurement, the dashboard icon, «Ваши» with a data icon each, «Системные» with ONE export (negative: no keys file, a system row has no data icon)', () => {
  for (const l of ['ru', 'en']) {
    const h = page.html(l)
    assert.ok(h.includes("hd.appendChild(ib('reset',W.rsIcon,function(){openWin('reset','build')}))"), `${l}: the icon in the context card's head line`)
    assert.ok(h.includes("call({action:'reset',mode:mode})") && h.includes("[['soft','',W.rsSoft"), `${l}: soft first, then hard`)
    assert.ok(h.includes('if(s.release)askBox.appendChild(updTile(s.release));') && h.includes("call({action:'update',do:what})"), `${l}: the update tile and its acts`)
    assert.ok(h.includes("main.appendChild(sysGauge(s.system,true))") && h.includes("ib('dash',W.syOpen,function(){openWin('system','node')})"), `${l}: the cover opens «Система»`)
    assert.ok(h.includes("if(x.own)r.appendChild(ib('db',W.syData,function(){openWin('data',x.id)},'db'));else r.appendChild(el('span','gap'))"), `${l}: only own elements carry the data icon`)
    assert.ok(h.includes("call({action:'system',do:'check'})") && h.includes("call({action:'system',do:'link',id:what})") && h.includes("post('web_app_open_link'"), `${l}: check and the one-time link in the browser`)
  }
  const ru = page.html('ru')
  assert.ok(ru.includes('Мягкий сброс') && ru.includes('Жёсткий сброс') && ru.includes('Выгрузить данные системы') && ru.includes('Ключи узла в файл не входят'), 'the approved words')
})

// 933 (Roma 4654/4660/4665): the node's own battery beside the dashboard icon, and the push at 20, 10 and 5 % — once per discharge
await t('the battery: drawn only on the cover beside «Система», never for a computer without one; thresholds once per discharge', () => {
  const bat = req(join(ROOT, 'lib', 'node', 'battery.cjs'))
  for (const l of ['ru', 'en']) {
    const h = page.html(l)
    assert.ok(h.includes("if(icon){var bat=sysBat!==undefined?sysBat:y.battery,ac=el('div','acts2');if(bat)ac.appendChild(batt(bat));ac.appendChild(ib('dash'"), `${l}: beside the dashboard icon, only with a battery`)
    assert.ok(h.includes("c=p<20?'#e5484d':p<50?'#f5a623':'#30a46c'") && h.includes('sysBat=d.battery||null'), `${l}: the colours and the 30-s reading`)
  }
  let told = []
  const go = (percent, charging = false) => { const r = bat.step({ percent, charging }, told); told = r.told; return r.send }
  assert.equal(go(55), null); assert.equal(go(19), 20); assert.equal(go(18), null, 'once'); assert.equal(go(9), 10); assert.equal(go(4), 5); assert.equal(go(3), null)
  assert.equal(go(40, true), null); assert.deepEqual(told, [], 'the charger clears them')
  assert.equal(go(8), 10, 'a jump from above 20 says the lowest crossed'); assert.equal(go(15), null, '20 counted as told')
  assert.equal(bat.step(null, [20]).send, null, 'no battery — nothing')
  assert.ok(bat.words('ru', 5, { percent: 4, minutesLeft: 12 }).includes('Осталось примерно 12 мин'))
})

await t('933-fix: an offline node is one human reason, and «Понятно» pressed offline hides the card and is delivered on the next load', () => {
  const ru = page.html('ru')
  assert.ok(ru.includes("reason:r.status>=500?'offline':String(r.status)") && ru.includes(".catch(function(){return{ok:false,reason:'offline'}})"), 'a 530 or a network failure → offline (negative: no bare «530»)')
  assert.ok(ru.includes("else if(d&&d.reason==='offline'){keepSeenLater(seenLater().concat([n.id]));closeWin(W.seenLater)}"), 'the press is kept, the card hides')
  assert.ok(ru.includes("flushSeenLater();render(d.state)") && ru.includes("later.indexOf(n.id)<0"), 'delivered on the next load; hidden meanwhile')
  const w = req(join(ROOT, 'lib', 'node', 'tg-app', 'words.cjs'))
  assert.ok(w.ru.errors.offline && w.en.errors.offline && w.ru.seenLater && w.en.seenLater, 'the words in both languages')
  new Function(ru.slice(ru.lastIndexOf('<script>') + 8, ru.lastIndexOf('</script>')))
})

await t('1038-7: what was asked of a native — a plate only in the card of one that writes it down, closed by default, every word in both languages', () => {
  const { WORDS: Q } = req(join(ROOT, 'lib', 'node', 'tg-app', 'requests-window.cjs')), ru = page.html('ru')
  assert.deepEqual(Object.keys(Q.ru).sort(), Object.keys(Q.en).sort(), 'the same words in both languages')
  for (const k of ['rqTitles', 'rqSpans', 'rqErrs', 'rqHands', 'rqDo', 'rqGroups']) assert.deepEqual(Object.keys(Q.ru[k]).sort(), Object.keys(Q.en[k]).sort(), k)
  assert.ok(ru.includes('if(e.requests)d.appendChild(rqPlate(e))') && ru.includes('var rqOpen=null'), 'only a native with a journal; closed until pressed')
  assert.ok(ru.includes("tap();rqFresh();load()") && ru.includes("win.kind==='requests'?rqWin()"), '↻ asks anew; an asker opens in a window of the Pult')
  const { rqUsd, rqSay } = new Function('lang', `${ru.slice(ru.indexOf('function rqNum('), ru.indexOf('function rqEl('))}; return { rqUsd, rqSay }`)('ru')
  const flat = (s) => s.replace(/\s/g, ' ')
  assert.deepEqual([3_400_000, 4_000, 0].map((m) => flat(rqUsd(m))), ['3,40 $', '< 0,01 $', '0 $'], 'less than a cent is said so, never as nought')
  assert.deepEqual([1, 22, 9, 1392].map((n) => flat(rqSay(Q.ru.rqAsks, n))), ['1 просьба', '22 просьбы', '9 просьб', '1 392 просьбы'])
})

rmSync(tmp, { recursive: true, force: true })
console.log(process.exitCode ? `===TG_APP_FAILED=== ${passed} passed` : `===TG_APP_OK=== ${passed} passed`)
