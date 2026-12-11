// THE PULT'S PAGE ON THE BENCH (node steps 787-1, 788-2): `npm run tg-app:preview -- [--lang ru] [--context <percent>|none]` writes the real
// «Пульт узла» page with a stubbed state to `logs/eyes/tg-app-preview-<lang>.html` and prints its file address — `npm run eyes` opens it at
// 390 px (`--width 390 --height 844`, `--dark`). The page is the very `lib/node/tg-app/page.cjs`; only its door is replaced by a stub that
// answers `state` with sample elements (nothing of this node is read, no key, no address). No server, no Telegram, no model.
import { mkdirSync, writeFileSync } from 'node:fs'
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
const LINK = 'https://claude.ai/oauth/authorize?code=true&client_id=example&state=bench'
const stub = `<script>window.fetch=function(u,o){var b={};try{b=JSON.parse(o&&o.body||'{}')}catch(e){}var r=b.action==='report'&&b.do==='read'?{ok:true,text:'Узел fractera.ai (architect.fractera.ai)\\n\\n## Кратко\\nОкно отчёта разработчику есть только в панели…'}:b.action==='claude-login'?(b.do==='start'?{ok:true,link:'${LINK}'}:b.do==='code'?{ok:false,reason:'code-rejected'}:{ok:true}):{ok:true,state:${JSON.stringify(state).replace(/</g, '\\u003c')}};return Promise.resolve({json:function(){return Promise.resolve(r)}})}</script>`
const html = page.html(lang).replace('<script>', `${stub}<script>`)
const out = join(ROOT, 'logs', 'eyes', `tg-app-preview-${lang}.html`)
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, html)
console.log(`===TG_APP_PREVIEW=== ${pathToFileURL(out).href}`)
