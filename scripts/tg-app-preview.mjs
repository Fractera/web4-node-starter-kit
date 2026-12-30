// THE PULT'S PAGE ON THE BENCH (node steps 787-1, 788-2): `npm run tg-app:preview -- [--lang ru] [--context <percent>|none]` writes the real
// «Пульт узла» page with a stubbed state to `logs/eyes/tg-app-preview-<lang>.html` and prints its file address — `npm run eyes` opens it at
// 390 px (`--width 390 --height 844`, `--dark`). The page is the very `lib/node/tg-app/page.cjs`; only its door is replaced by a stub that
// answers `state` with sample elements (nothing of this node is read, no key, no address). No server, no Telegram, no model.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const page = req(join(ROOT, 'lib', 'node', 'tg-app', 'page.cjs'))
const args = process.argv.slice(2)
const opt = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 && args[i + 1] ? args[i + 1] : fallback }
const lang = opt('lang', 'ru') === 'en' ? 'en' : 'ru'
const ctxArg = opt('context', '38')
// 898-4: `--claude inactive|none` — the node's account refused: the crimson card; eyes' --click «Войти в Claude» opens its window
const claudeArg = opt('claude', 'ok')
const ru = lang === 'ru'

const agent = (over = {}) => ({ mode: 'sleeping', model: 'opus', effort: 'high', ultracode: false, account: 'node', email: 'owner@example.com', bot: null, ...over })
const now = new Date().toISOString()
const percent = ctxArg === 'none' ? null : Math.max(0, Number(ctxArg) || 0)
// 933: `--battery <percent>[c]|none` — the node's laptop battery beside «Система» (c — on the charger); the cover itself is always drawn
const batArg = opt('battery', '75')
const battery = batArg === 'none' ? null : { percent: Math.min(100, Number.parseInt(batArg, 10) || 0), charging: batArg.endsWith('c'), minutesLeft: null }
const state = {
  // 967-1: a reminder of an element with its matter's address — the card's words, «Подробнее», «Отложить», «Выполнено»
  notices: [{ id: 'a1b2c3d4', at: now, from: 'root', who: ru ? 'Личный штаб' : 'Personal Headquarters', kind: 'reminder', text: ru ? 'Подготовить пост о новой коллекции и согласовать картинки\n💬 «Instagram: посты на неделю» — https://example.org/ru/tg/projects/content/instagram/k3x9q2' : 'Prepare a post about the new collection and agree the pictures\n💬 «Instagram: posts for the week» — https://example.org/en/tg/projects/content/instagram/k3x9q2' }],
  system: { machine: { platform: 'Darwin 21.6.0 (x64)', cpus: 8, cpuModel: 'Intel Core i7', aes: true, ramGb: 16, ramFreeGb: 5.3, diskTotalGb: 466, diskFreeGb: 182, uptimeHours: 31, node: 'v22', measuredAt: now }, rows: [], nodeMb: 4100, at: now, battery },
  context: percent === null ? null : { used: percent * 10_000, window: 1_000_000, percent, model: 'claude-opus-5-5', at: now },
  builds: { running: false, current: null, queue: [], done: [] },
  // 910-8 D: `--ask-claude` — fractera.ai's card 6056cbf7 of 2026-12-05: a sign-in card with BOTH check claude:<id> and an href to the
  // panel's page; its window must draw the Telegram form, never «Открыть страницу»
  // 939: `--lag` — an element behind its pin in «Ждёт вас»; `--report` — a report to Fractera's developer waiting for «Отправить»
  lagging: process.argv.includes('--lag') ? [{ id: 'market', name: ru ? 'Маркетплейс' : 'Marketplace', base: 'v0.1.0', target: 'v0.1.13', merging: false }] : [],
  asks: process.argv.includes('--report') ? [{ id: 'a1b2c3d4', at: now, by: 'build', byName: ru ? 'главный агент' : 'the main agent', text: ru ? 'Ошибка для ядра Fractera: Узел fractera.ai: окно отчёта разработчику открывалось только в панели, с телефона его нельзя было отправить.' : 'An error for Fractera\'s core: the report window opened only in the panel.', why: ru ? 'Отчёт уходит с вашего узла наружу — вычищенный от ключей и личных данных, и только по вашей кнопке' : null, report: true, secret: null, check: null, href: null, market: false, run: null, claimedAt: null, again: null, answer: false, reply: null, files: [] }] : process.argv.includes('--ask-claude') ? [{ id: '6056cbf7', at: now, by: 'build', byName: ru ? 'главный агент' : 'the main agent', text: ru ? 'Войди своим аккаунтом Claude в элементе «Озвучивание текста»: так его агент работает на твоей подписке и начнёт разбор квиза' : 'Sign in with your Claude account in «Text to speech»', why: ru ? 'вход в аккаунт Claude делает только сам человек; за стеной у элемента свой вход — так задумано' : null, check: 'claude:ubs3w', href: 'https://architect.fractera.ai/ru/ubs3w/subscription' }] : [],
  main: { ...agent({ mode: 'waiting', effort: 'max' }), claude: { state: ['none', 'inactive'].includes(claudeArg) ? claudeArg : 'ok', until: null, at: now }, channel: { bot: true, state: 'hears', why: null, since: now }, autostart: true },
  elements: [
    // 1012-1: the element with the person's switch — its opened row holds «Работа в браузере»
    { browser: true, build: null, serve: null, claude: 'node', subscription: null, id: 'browser', name: ru ? 'Браузер' : 'Browser', native: false, required: false, on: true, offReason: null, live: false, step: null, turn: null, agent: agent({ bot: 'example_browser_bot' }), botLink: null, site: 'https://browser.example.com', description: ru ? 'Оставляет заявки на сайтах, читает страницы и собирает списки с ценами' : 'Leaves requests on sites, reads pages and collects lists with prices' },
    { build: null, serve: null, claude: 'node', subscription: null, id: 'root', name: ru ? 'Личный штаб' : 'Personal Headquarters', native: false, required: false, on: true, offReason: null, live: false, step: ru ? 'Шаг 4 — страница тарифов (в работе)' : 'Step 4 — the pricing page (in progress)', turn: { event: 'turn-end', at: now, last: ru ? 'собрал раздел цен' : 'built the prices section' }, agent: agent({ bot: 'example_root_bot' }),
      description: ru ? 'Сайт проекта: главная страница, тарифы и вход для клиентов.' : 'The project site: home, pricing and sign-in for clients.', site: 'https://example.com', botLink: 'https://t.me/example_root_bot' },
    { build: null, serve: null, claude: 'node', subscription: null, id: 'shop', name: ru ? 'Магазин керамики' : 'Ceramics shop', native: false, required: false, on: true, offReason: null, live: true, step: null, turn: { event: 'turn-start', at: now, last: null }, agent: agent({ mode: 'coding' }),
      description: ru ? 'Каталог изделий студии и заказы с оплатой.' : 'The studio catalogue and paid orders.', site: null, botLink: null },
    // 832: an element whose server is down — the tag «не отвечает» and the line why visitors see «Сайт обновляется»
    { build: null, serve: 'down', claude: 'node', subscription: null, id: 'marina', name: ru ? 'Сайт Марины' : 'Marina\'s site', native: false, required: false, on: true, offReason: null, live: false, step: null, turn: null, agent: agent(), description: null, site: 'https://marina.example.com', botLink: null },
    // 833-2: an element on a server whose agent has no Claude account of its own — the red mark and a card in «Ждёт вас»
    { build: null, serve: null, claude: 'none', subscription: 'https://architect.example.com/ru/anna/subscription', id: 'anna', name: ru ? 'Студия Анны' : 'Anna\'s studio', native: false, required: false, on: true, offReason: null, live: false, step: null, turn: null, agent: agent(), description: null, site: null, botLink: null },
    { build: null, serve: null, claude: 'node', subscription: null, id: 'notes', name: ru ? 'Заметки семьи' : 'Family notes', native: false, required: false, on: false, offReason: ru ? 'выключен на ночь' : 'off for the night', live: false, step: null, turn: null, agent: agent(),
      description: null, site: null, botLink: null },
    { build: null, serve: null, claude: 'node', subscription: null, id: 'auth', name: ru ? 'Вход' : 'Sign-in', native: true, required: true, on: true, offReason: null, live: false, step: null, turn: null, agent: agent(), description: null, site: null, botLink: null },
  ],
  limits: [{ who: 'node', account: 'owner@example.com', current: 'owner@example.com', stale: false, at: now, fiveHour: { used: 41, resetsAt: now }, sevenDay: { used: 63, resetsAt: now } }],
  at: now,
}
// 1038-7: `--requests [file]` — a native that writes its requests down: the accordion in its card and the window of one asker, with the day
// Roma approved (1 392 requests of three askers); a file — a real native's answers instead, `{ "<who>|<span>": what requests-door.ts gives }`
const rqAt = args.indexOf('--requests')
const rqAnswers = {}
if (rqAt >= 0) {
  const T = (a, b) => (ru ? a : b), native = (id, name, description, over = {}) => ({ build: null, serve: null, claude: 'node', subscription: null, id, name, native: true, required: false, on: true, offReason: null, live: false, step: null, turn: null, agent: agent({ model: null, effort: 'medium' }), description, site: null, botLink: null, glance: { account: null, context: 9, fiveHour: 92 }, ...over })
  state.elements.push(native('vectors', T('Embeddings — векторы', 'Embeddings'), null), native('content', T('Генератор контента', 'Content maker'), T('Рисует картинки, озвучивает и пишет тексты для всех элементов узла.', 'Draws pictures, reads aloud and writes texts for every element of the node.'), { requests: true, site: 'https://example.com', agent: agent({ model: null, effort: 'medium', bot: 'example_content_bot' }), turn: { event: 'turn-end', at: now, last: null } }), native('graph', T('Граф', 'Graph'), null))
  const file = args[rqAt + 1] && !args[rqAt + 1].startsWith('--') ? args[rqAt + 1] : null
  const s = (requests, cents, refused = 0) => ({ requests, answered: requests - refused, refused, micros: cents * 10_000, unpriced: 0, last: now })
  const clock = (h, m) => { const d = new Date(); d.setHours(h, m, 0, 0); return d.toISOString() } // @person — the bench plays the phone of whoever looks
  const hands = [{ code: 'no_money', whose: 'asker', who: 'root', group: 'sound', engine: 'speaker', count: 9, since: clock(13, 40), last: clock(13, 48), service: 'Sample Voice', page: 'https://example.com/billing' }]
  if (file) Object.assign(rqAnswers, JSON.parse(readFileSync(file, 'utf8')))
  else for (const [span, k] of [['day', 1], ['week', 6], ['month', 25]]) {
    const base = { ok: true, span, kept: false, off: false, at: Date.now(), hands }
    rqAnswers[`|${span}`] = { ...base, total: s(1392 * k, 340 * k, 9), callers: [{ who: 'root', name: T('Личный Штаб', 'Personal Headquarters'), ...s(1284 * k, 310 * k, 9) }, { who: 'shop', name: T('Студия керамики', 'Ceramics studio'), ...s(96 * k, 28 * k) }, { who: 'voice', name: T('Голос', 'Voice'), ...s(12 * k, 2 * k) }] }
    rqAnswers[`root|${span}`] = { ...base, name: T('Личный Штаб', 'Personal Headquarters'), matters: true, total: s(1284 * k, 310 * k, 9), groups: [{ group: 'pictures', ...s(912 * k, 261 * k), tools: [{ tool: 'cover', ...s(640 * k, 180 * k) }, { tool: 'illustration', ...s(212 * k, 66 * k) }, { tool: 'background', ...s(60 * k, 15 * k) }] }, { group: 'texts', ...s(331 * k, 34 * k), tools: [{ tool: 'post', ...s(331 * k, 34 * k) }] }, { group: 'sound', ...s(41 * k, 15 * k, 9), tools: [{ tool: 'voice-over', ...s(41 * k, 15 * k, 9) }] }], orders: [{ order: '214', ...s(38, 31), groups: ['pictures', 'texts'] }, { order: '209', ...s(12, 4, 9), groups: ['sound'] }], moreOrders: 0 }
    rqAnswers[`shop|${span}`] = { ...base, hands: [], name: T('Студия керамики', 'Ceramics studio'), matters: false, total: s(96 * k, 28 * k), groups: [{ group: 'pictures', ...s(96 * k, 28 * k), tools: [{ tool: 'cover', ...s(96 * k, 28 * k) }] }], orders: [], moreOrders: 0 }
  }
}
const LINK = 'https://claude.ai/oauth/authorize?code=true&client_id=example&state=bench'
// 967-2: the talk behind the sample reminder — 12 neutral lines; the first page is the last 10, «before» gives the first 2
const talkLines = (ru ? [['person', 'Нужен пост о новой коллекции на эту неделю'], ['agent', 'Сделаю. Какой тон: спокойный или с юмором?'], ['person', 'Спокойный, без восклицаний'], ['agent', 'Принято. Набросок текста готов, картинки заказал у соседа по генерации.'], ['person', 'Покажи варианты картинок'], ['agent', 'Три варианта в деле: вазы на окне, мастерская, крупный план глазури.'], ['person', 'Второй и третий нравятся'], ['agent', 'Оставляю их. Текст подгоню под два кадра.'], ['person', 'Когда публикуем?'], ['agent', 'Предлагаю четверг в 10:00 — в это время у вас больше всего охвата.'], ['person', 'Давай четверг'], ['agent', 'Поставил на четверг 10:00. Напомню в среду вечером согласовать картинки.']]
  : [['person', 'I need a post about the new collection this week'], ['agent', 'Will do. Which tone: calm or with humour?'], ['person', 'Calm, no exclamations'], ['agent', 'Got it. The draft is ready, the pictures are ordered from the image neighbour.'], ['person', 'Show me the picture options'], ['agent', 'Three options in the matter: vases on a window, the workshop, a glaze close-up.'], ['person', 'I like the second and the third'], ['agent', 'Keeping them. I will fit the text to two frames.'], ['person', 'When do we publish?'], ['agent', 'Thursday at 10:00 — your reach is best then.'], ['person', 'Thursday it is'], ['agent', 'Set for Thursday 10:00. I will remind you on Wednesday evening to agree the pictures.']])
  .map(([who, text], i) => ({ t: new Date(Date.now() - (12 - i) * 7 * 60_000 - 86_400_000).toISOString(), who, text, c: `m:k3x9q2:s${i}`, ...(i === 5 ? { files: [{ i: 1, type: 'image/svg+xml' }] } : {}) }))
// 968-A5: a picture of the matter's chat comes through the core's action `talkFile` (base64) — the sample's is a drawn vase on a sill
const VASE = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420"><rect width="640" height="420" fill="#dfe8ee"/><rect x="40" y="30" width="560" height="300" fill="#f6f3ee" stroke="#c9c2b8" stroke-width="10"/><line x1="320" y1="30" x2="320" y2="330" stroke="#c9c2b8" stroke-width="8"/><rect y="330" width="640" height="90" fill="#d8cfc3"/><path d="M250 330c-40-50-30-120 10-150v-40h60v40c40 30 50 100 10 150z" fill="#3d6b8c"/><path d="M372 330c-22-30-18-80 6-100v-26h36v26c24 20 28 70 6 100z" fill="#b5704f"/></svg>').toString('base64')
const talkFirst = JSON.stringify({ ok: true, lines: talkLines.slice(2), more: true, newer: false, found: 'found' }).replace(/</g, '\\u003c')
const talkUp = JSON.stringify({ ok: true, lines: talkLines.slice(0, 2), more: false }).replace(/</g, '\\u003c')
const stub = `<script>window.fetch=function(u,o){var b={};try{b=JSON.parse(o&&o.body||'{}')}catch(e){}var r=b.action==='requests'?(${JSON.stringify(rqAnswers).replace(/</g, '\\u003c')}[(b.who||'')+'|'+b.span]||{ok:false,reason:'silent'}):b.action==='talkFile'?{ok:true,type:'image/svg+xml',data:'${VASE}'}:b.action==='talk'?(b.before?${talkUp}:${talkFirst}):b.action==='report'&&b.do==='read'?{ok:true,text:'Узел fractera.ai (architect.fractera.ai)\\n\\n## Кратко\\nОкно отчёта разработчику есть только в панели…'}:b.action==='claude-login'?(b.do==='start'?{ok:true,link:'${LINK}'}:b.do==='code'?{ok:false,reason:'code-rejected'}:{ok:true}):{ok:true,state:${JSON.stringify(state).replace(/</g, '\\u003c')}};return Promise.resolve({json:function(){return Promise.resolve(r)}})}</script>`
const html = page.html(lang).replace('<script>', `${stub}<script>`)
const out = join(ROOT, 'logs', 'eyes', `tg-app-preview-${lang}.html`)
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, html)
console.log(`===TG_APP_PREVIEW=== ${pathToFileURL(out).href}`)
