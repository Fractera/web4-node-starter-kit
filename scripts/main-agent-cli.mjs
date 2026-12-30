// КОМАНДЫ ГЛАВНОГО АГЕНТА УЗЛА (узел, шаги 548-4 и 548-11; с 610 он живёт в корне ядра, команды — в package.json ядра). Прежде — `data/main-agent`, и зовёт их
// своими `npm run …`: `node ../../scripts/main-agent-cli.mjs <команда>`. Файлов ядра он не читает — всё, что ему нужно знать
// об узле и его элементах, печатают эти команды (ровно столько, сколько нужно для решения, — модель не платит за лишнее).
//
// Слова владельца 2026-10-19 (548-6): узел, «когда в приложении пришёл запрос на элемент», должен «во-первых создать его, во-вторых
// передать в него техническое задание, в-третьих передать агенту внутри этого элемента начать собственный жизненный процесс»,
// сообщить архитектору, «как он может продолжить работать в этом процессе и контролировать его», а при другом стечении
// обстоятельств — вести элемент самому, «без личного участия».
//
//   contacts [<id>]          — узел постоянного размера: службы, с которыми он родился, и число рождённых элементов; с <id> —
//                              один элемент: адрес · род · состояние · роль · как до него достучаться
//   find <слова> [--json]    — кто в узле умеет это (поиск реестра ядра `GET /api/node/a2a?q=…&off=1`, выключенные — с пометкой)
//   card <id>                — визитка элемента с диска: навыки и двери (589-3)
//   needs [list|show|answer|verify] — запросы возможности элементов (589, навык handle-need)
//   lagrix <слова>           — f2f: поиск целого элемента в сети Lagrix; сети ещё нет — ИМИТАЦИЯ (запрос по документам 17 и 20)
//   create --role "<фраза>" (--brief "<текст>" | --brief-file <путь>) [--native] [--supervise main|architect] [--start "<the person's words asking to start now>"]
//                            — новый элемент: черновик → рождение из шаблона → роль → задание в его приёмную; агент ждёт человека (953), будит только --start
//   task <id> "<текст>" [--work [--skill <навык>]] [--lang <код>] [--dry] — поручение агенту элемента (живой сессии — во вход, спящему —
//                              пробуждением); `--work` — работа его рабочему процессу, не строителю (670-2)
//   state <id>               — как идёт работа элемента: роль, текущий шаг, приёмная, коммиты, надзор
//   role <id> ["<фраза>"] [--area "<поле>"] [--grows "<работа>; …"] — роль элемента (`data/node/roles.json`) и его область
//                              с тем, во что он может вырасти (`data/node/areas.json`, 670-3)
//   supervise <id> main|architect|off [--max N] — кто ведёт элемент
//   close <id>               — выключить агента элемента (548-20: включает поручение под надзором, выключает главный агент)
//   trust <id> [<id> …]      — человек согласился: агент элемента работает в своей папке (604, вопрос доверия Claude Code)
//   permit [<жетон> allow|deny "<почему>"] — вопрос разрешения агента элемента решаешь ты (704); без слов — кто ждёт; show <жетон> — вызов целиком
//   person                   — как связаться с архитектором из этой сессии (Telegram главного агента или терминал ядра)
//   done [--close] [--note "<строка>"] — сказать узлу «закончил» (или закрыть свою сессию) без чтения ключей узла; `--note` — где
//                              остановился, с неё начнётся твоя следующая сессия (595-7)
//   telegram <id> [<ячейка> "<текст>"] — боты элемента (h2a · h2h · orders · work) или сообщение допущенным одного из них (552-6)
//   session context|clear [<id>] · session model opus|sonnet|haiku [<id>] — заполнение контекста, очистка, смена модели сессии (620)
//   openai-key [--for <element>] | <sk-…> [--chat <id> --message <id>] — ключ OpenAI узла (или форма для элемента, 927-2): проверка дверью ядра, запись, удаление сообщения с ключом (620)
//   transcribe <файл> [--lang xx] — голосовое человека → текст дверью распознавания ядра; нет рабочего ключа — просьба с формой (617, 768-6)
//   review <id> "<слова человека>" — разбор элемента по слову человека: его недовольство первой причиной, расход сессии второй (571-6)
//   clocks                  — часы всех элементов: записи сегодня, пропуски и почему (697)
//   lang [<код>]            — язык разговора с человеком: тебе и каждому элементу, которого будишь (694-2)
//   where [--since <часы>]   — где стоит разработка каждого элемента, кодом, без пробуждения (686-4)
//   lend [<id> --cost <%> --reason "…" | <id> --return] — подписка узла в долг элементу на своей подписке, пока у тебя остаётся 15 % (686-6)
// 🔒 Ничего не делается само: каждую команду запускает главный агент по слову человека или по событию надзора.

import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const supervision = require('../lib/web4-items/supervision.cjs')
const taskLimit = require('../lib/agent-kit/task-limit.cjs') // 980: a longer text is refused whole, never cut
const planGate = require('../lib/main-agent/plan-gate.cjs') // 999: no build task without an agreed plan
const elementTree = require('../lib/web4-items/element-tree.cjs') // 1038: where an element keeps the documents of its work
// 670-2: поручение рабочему процессу элемента — запись, которую его «закончил» забирает и будит тебя с отчётом.
const jobs = require('../lib/web4-items/jobs.cjs')
const elementApp = require('../lib/web4-items/element-app.cjs')
// 603-1: самоописание элементов — паспорт и измеренное одним модулем (что это, где живёт, где данные, двери из кода, кто зависит).
const self = require('../lib/a2a/self-description.cjs')
// 849-1: an element's GitHub, measured — the core's door first (its token source and tail), the stored link and the git without it.
const githubLine = require('../lib/web4-items/element-github-line.cjs')
async function githubOf(id, dir) {
  const m = githubLine.measure(ROOT, id, dir)
  const r = await core(`/api/architect/items/${encodeURIComponent(id)}/github`, { timeout: 4000 }).catch(() => null)
  if (r?.status === 200 && r.body?.ok) return githubLine.lineOf({ ...r.body, ahead: m.ahead })
  return r?.status === 404 ? githubLine.lineOf(m) : `${githubLine.lineOf(m)} The core's door did not answer — the token is not shown.`
}
const nameFile = require('../lib/web4-items/name-file.cjs')
const firstSession = require('../lib/web4-items/first-session.cjs')
// 552-4: поручение главного агента элементу — строительный процесс; слово уже стоит (например, ответ ядра сессии рабочего процесса)
// — остаётся своё. Мост ядра по слову будит сессию процесса (`lib/agent-kit/modes.cjs`).
const modes = require('../lib/agent-kit/modes.cjs')
const claudeFolder = require('../lib/agent-kit/claude-folder.cjs')
const { lagrixSearch } = await import('../lib/web4-items/lagrix-simulated.mjs')

const readJson = (p, fallback = null) => { try { return JSON.parse(readFileSync(p, 'utf8')) } catch { return fallback } }
// 548-20: элементы, чьего агента включил главный агент (`task` → «woke»), — данные узла, вне git.
const WOKEN = join(ROOT, 'data', 'node', 'woken-by-main.json')
function markWoken(id, on) {
  const j = readJson(WOKEN, {})
  if (on) j[id] = new Date().toISOString()
  else delete j[id]
  try { mkdirSync(dirname(WOKEN), { recursive: true }); writeFileSync(WOKEN, JSON.stringify(j, null, 2) + '\n', 'utf8') } catch { /* запись не обязательна */ }
}
const env = (() => {
  const out = {}
  try {
    for (const line of readFileSync(join(ROOT, '.env.local'), 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
      if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
  } catch { /* нет .env.local — ключа нет */ }
  return out
})()
const KEY = env.SETTINGS_SECRET ?? ''
const LANG = env.NEXT_PUBLIC_LANG || 'en'
const CORE = `http://localhost:${readJson(join(ROOT, 'logs', 'runtime.json'), {})?.port ?? 24680}`
const ZONE = readJson(join(ROOT, 'logs', 'domain.json'), {})?.zone ?? ''
const ORIGIN = ZONE ? `https://architect.${ZONE}` : CORE

const fail = (msg) => { console.log(`===MAIN_AGENT_FAIL=== ${msg}`); process.exit(1) }
const firstSentence = (t, n = 170) => {
  const s = String(t ?? '').replace(/\s+/g, ' ').trim()
  const cut = s.match(/^.{20,}?[.!?](?=\s|$)/)?.[0] ?? s
  return cut.length > n ? `${cut.slice(0, cut.lastIndexOf(' ', n - 1) > 40 ? cut.lastIndexOf(' ', n - 1) : n - 1)}…` : cut
}
async function core(path, init = {}) {
  const r = await fetch(`${CORE}${path}`, { ...init, headers: { 'X-Node-Key': KEY, 'Content-Type': 'application/json', ...(init.headers ?? {}) }, signal: AbortSignal.timeout(init.timeout ?? 15_000) })
  let body = null
  try { body = await r.json() } catch { /* не JSON */ }
  return { status: r.status, body }
}

const registry = () => readJson(join(ROOT, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), { services: [] }).services ?? []
const addressOf = (id) => {
  const a = readJson(join(ROOT, 'data', 'services', id, 'address.json'), null)?.address
  return typeof a === 'string' && /^[a-z0-9-]{1,40}$/.test(a) ? a : id
}
const itemDir = (id) => {
  const e = registry().find((s) => s.id === id)
  if (!e) return null
  const base = join(ROOT, 'WEB4-ITEMS', e.kind === 'user' ? 'user' : 'core')
  const byAddress = join(base, addressOf(id))
  return existsSync(byAddress) ? byAddress : existsSync(join(base, id)) ? join(base, id) : null
}
const born = (id) => Boolean(registry().find((s) => s.id === id && s.kind === 'user' && s.born))
const botOf = (id) => readJson(join(ROOT, 'data', 'services', id, 'channel', 'telegram', 'bot.json'), null)?.username ?? null
// 589-6: у элемента без своей группы в ядре (рождённый, stripe) терминал — в дереве элемента, под `build/`.
const ownGroup = (id) => existsSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', id, 'agent-kit.json'))
const terminalOf = (id) => born(id) || !ownGroup(id) ? `${ORIGIN}/${LANG}/${addressOf(id)}/terminal` : `${ORIGIN}/${LANG}/architect/${id}/terminal`
const reachOf = (id) => {
  const bot = botOf(id)
  return bot ? `Telegram t.me/${bot} · terminal ${terminalOf(id)}` : `terminal ${terminalOf(id)} (no Telegram bot)`
}
const rolesFile = join(ROOT, 'data', 'node', 'roles.json')
const roles = () => ({ ...readJson(join(ROOT, 'WEB4-ITEMS-REGISTRY', 'roles.json'), {}), ...readJson(rolesFile, {}) })
const hostOf = (id) => (id === 'root' ? ZONE || 'root' : ZONE ? `${addressOf(id)}.${ZONE}` : addressOf(id))
// 670-3 (владелец 2026-11-07: «Какие тогда ещё в будущем это элемент может решать задачи? А куда это описать?»): область элемента и то,
// во что он может вырасти, — карта главного агента рядом с ролями: по умолчанию узла `WEB4-ITEMS-REGISTRY/areas.json`, своё узла
// `data/node/areas.json` (вне git; побеждает по полям). Роли остаются строками — их читают `dashboard-rows.ts` и `passport -- project`.
const areasFile = join(ROOT, 'data', 'node', 'areas.json')
const areas = () => {
  const base = readJson(join(ROOT, 'WEB4-ITEMS-REGISTRY', 'areas.json'), {})
  const own = readJson(areasFile, {})
  const out = {}
  for (const id of new Set([...Object.keys(base), ...Object.keys(own)])) {
    if (id === '_') continue
    const pick = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {})
    out[id] = { ...pick(base[id]), ...pick(own[id]) }
  }
  return out
}
/** `--area` и `--grows` → проверенная правка области (до любой записи) или отказ. */
function areaPatch(area, grows) {
  const out = {}
  if (area !== null) {
    const a = String(area).replace(/\s+/g, ' ').trim()
    if (!a || a.length > 300) fail('--area: one sentence of the field this element is the natural home for, 1–300 characters')
    out.area = a
  }
  if (grows !== null) {
    const g = String(grows).split(';').map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean)
    if (!g.length || g.length > 12 || g.some((s) => s.length > 120)) fail('--grows: 1–12 jobs it may grow into, separated by «;», each up to 120 characters')
    out.growsInto = g
  }
  return out
}
function writeArea(id, patch) {
  const j = readJson(areasFile, {})
  j[id] = { ...(j[id] && typeof j[id] === 'object' ? j[id] : {}), ...patch }
  mkdirSync(dirname(areasFile), { recursive: true })
  writeFileSync(areasFile, JSON.stringify(j, null, 2) + '\n', 'utf8')
}
const selfAll = () => self.describeAll({ root: ROOT, roles: roles(), areas: areas(), addressOf: hostOf })
// 603-3 (разбор 2026-10-26: агент гадал, «облачное ли это по подписке»): где живут узел и его данные — одна постоянная строка.
const MACHINE_FACT = "Everything in this node runs on one machine, the node's own (a home computer or a server): each element is a process there, and the node's data lives on that machine's disk (in the data, storage, vectors, graph and memory elements). Only two things go out: copies of the public pages kept in Cloudflare, so the sites answer while that machine is off, and the texts sent to OpenAI for voice notes and, when its key is set, the memory's parsing; the vectors are counted on the same machine by the embeddings element. What is the person's — their hour, their place, their device and browser — is not on it. A third is coming (step 855): short signed reports of systemic errors to Fractera's developer — cleaned of keys and personal data, one way, the architect's switch `npm run creator -- on|off`; today they only wait in the node's queue."
// 603-2: порог сходства по смыслу, один для поиска и для проверки на дубль: что `find` показал бы, на том `create` останавливается.
// 626-4: модель — своя модель узла (MiniLM-L12, элемент embeddings), оценка — 0,3 × целое самоописание + 0,7 × лучший его кусок
// (`lib/a2a/self-description.cjs`). Замер 2026-11-03 на 13 элементах: 20 намерений — нужный элемент первым у 17, его оценка 0,203–0,638;
// 6 работ, которых в узле нет, — лучшая оценка 0,205–0,304: чистого зазора нет. Порог 0,25 пропускает 19 нужных из 20 и 4 чужих из 6 —
// дешевле лишний кандидат (агент читает его карточку, `create` просит --different), чем пропуск, после которого рождается дубль.
// 🪦 0,21 — замер 2026-10-26 на векторах OpenAI (29 из 30 первым, зазор 0,193–0,239).
// 670-4, замер 2026-11-07 на узле владельца (35 намерений, `completed-steps/670-4.md`): с областью элементов одним куском нужный элемент
// первым у 17 из 22 (было 14), работа из области — у 4 из 5 (было 2); у работ, которых нет, — те же ложные кандидаты по словам описания
// (storage 0,38 на «пересказ ролика YouTube»), а у верных совпадений по описанию 0,30–0,57: порог по оценке их не разделяет, порог 0,40
// терял три верных. Порог прежний; строка кандидата называет ПРИЧИНУ (`whyOf`: навык · область · только описание) — решает карточка.
const FIND_MIN = 0.25
const DUP_MIN = FIND_MIN

const [cmd, ...rest] = process.argv.slice(2)
const flag = (name) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] ?? '' : null }
const has = (name) => rest.includes(name)
// 684 (разбор экзамена D1 c; ✗ живой замер 2026-11-08: рабочий процесс inanv закончил за 13 с без \`reply-core\` — «отчёта нет»): каждое
// поручение рабочему процессу кончается обязательной строкой отчёта — её несёт сам текст поручения, до любого выпуска шаблона.
const REPORT_LAST = ' Your LAST action before you finish, always: npm run reply-core -- "<the result in one line, or: done, nothing to report>" — without it the core\'s main agent gets «no report» and has to check you by hand.'

// 548-14 (владелец 2026-10-20: стоимость агента не растёт с ростом узла): список всех элементов больше не печатается — строка на
// элемент делала каждое пробуждение главного агента дороже с каждым новым элементом. Постоянная часть — службы, с которыми узел
// родился (их набор задаёт Fractera); рождённые — числом; кто делает работу — `find` (не больше пяти); один элемент — `contacts <id>`.
if (cmd === 'contacts') {
  const [one] = rest
  // 603-1: прямой вопрос «что у тебя есть», «из чего ты состоишь» и перед любым рождением — все элементы, рождённые тоже, по строке.
  // Пробуждение по-прежнему постоянного размера (548-14): этот список зовут только тогда, когда он нужен.
  if (one === '--all') {
    console.log(`Node ${ZONE || '(no domain yet)'} — core ${ORIGIN}. ${MACHINE_FACT}`)
    for (const e of selfAll()) console.log(`${self.listLine(e)} — ${reachOf(e.id)}`)
    console.log('One element in full — what it is, where its data lives, its doors, who depends on it: npm run card -- <id>')
    process.exit(0)
  }
  const r = await core('/api/node/projects').catch(() => null)
  const rows = Array.isArray(r?.body?.rows) ? r.body.rows : registry().map((s) => ({ id: s.id, custom: Boolean(s.born), service: s.id, status: 'unknown' }))
  const role = roles()
  const line = (x) => `- ${x.id} · ${x.service} · ${x.custom ? 'custom' : 'native'}${x.app === 'own' ? ' · an app of its own' : ''} · ${x.status} — ${role[x.id] ?? x.role ?? (firstSentence(x.description) || 'no role yet')} — ${reachOf(x.id)}`
  if (one) {
    const x = rows.find((y) => y.id === one || y.service === one || addressOf(y.id) === one)
    if (!x) fail(`no element «${one}» in this node — who does a job: npm run find -- <English words>`)
    console.log(line(x))
    process.exit(0)
  }
  console.log(`Node ${ZONE || '(no domain yet)'} — core ${ORIGIN}: the registry of elements, waking agents, birth of new elements. You are its main agent (terminal ${ORIGIN}/${LANG}/architect/build/terminal).`)
  // 804-4: типа узла нет — каждый рождённый элемент ответил при рождении, часть ли он проекта; одной строкой постоянного размера
  // (548-14: пробуждение не растёт с узлом). 654-6: свой элемент, ещё держащий ключ данных узла, — названием (его ключ открывает всех).
  const own = elementApp.ownApps(ROOT)
  console.log(`Elements: part of the project (the project's people, sign-in and CONFIG) unless born as an app of their own — apps of their own here: ${own.length}${own.length ? ' (npm run contacts -- --all marks each)' : ''}`)
  const keyed = require('../lib/web4-items/element-node-key.cjs').withNodeKey(ROOT)
  if (keyed.length) console.log(`Stores: ${keyed.map((x) => x.id).join(', ')} still hold the node's data key (born before 654-6) — it opens every element's space; each takes its own key with the custom template's update`)
  console.log(MACHINE_FACT)
  const bornIds = new Set(registry().filter((s) => s.born).map((s) => s.id))
  for (const x of rows.filter((y) => !bornIds.has(y.id))) console.log(line(x))
  console.log(`+ ${rows.filter((y) => bornIds.has(y.id)).length} element(s) born in this node — all of them by name: npm run contacts -- --all; who does a job: npm run find -- <words>; one element in full: npm run card -- <id>`)
  process.exit(0)
}

// 579-5 (владелец 2026-10-23: в каждом кастомном элементе — свои страницы дизайна и CONFIG): где меняют оформление и настройки сайта
// элемента. Оформление всегда его собственное (вкладка «Дизайн» элемента в ядре, 716); настройки сайта решает связь с CONFIG
// (`data/services/<id>/links.json`, нет файла или ключа — связь включена): включена — CONFIG в ядре, выключена — вкладка элемента. Без модели.
if (cmd === 'look') {
  const [one] = rest
  if (!one) fail('look <id> [--like <id>] — where the design and the site settings of this element are changed; a sibling\'s look on the person\'s word')
  const r = await core('/api/node/projects').catch(() => null)
  const rows = Array.isArray(r?.body?.rows) ? r.body.rows : []
  const x = rows.find((y) => y.id === one || y.service === one || addressOf(y.id) === one)
  if (!x) fail(`no element «${one}» in this node — who does a job: npm run find -- <English words>`)
  // 717-5 (the owner 2026-11-10: «рабочие страницы выполнены с использованием одного и того же навыка» — a family of elements in one
  // design): on the person's word the core gives element <id> the look of its sibling <x> — the look X took into the core (registry
  // `look`, `npm run describe:publish` in X), never X's folder. A COPY, never a live link: it goes into <id>'s intake as a request and a
  // data file; <id>'s own agent applies it with its `npm run design:take` (the core never edits an element). X's pictures stay X's.
  const likeId = flag('--like')
  if (likeId !== null) {
    if (!likeId || likeId.startsWith('--')) fail('look <id> --like <id of the element whose look to take>')
    // 717-9d: a native element takes a sibling's look too — its template has design:take since e2acb3f.
    if (x.id === 'root') fail(`${x.id}: the root site keeps its own look`)
    const from = rows.find((y) => y.id === likeId || y.service === likeId || addressOf(y.id) === likeId)
    if (!from) fail(`no element «${likeId}» in this node`)
    if (from.id === x.id) fail('an element cannot take its own look')
    const elook = require('../lib/web4-items/element-look.cjs')
    const taken = registry().find((e) => e.id === from.id)?.look
    if (!taken || typeof taken !== 'object') fail(`${from.id} has not taken its look into the core: its brief on its Design page, then «Take into the core» (npm run describe:publish in it)`)
    const { brief, tokens } = elook.portableLook(taken, from.id)
    const dir = itemDir(x.id)
    if (!dir) fail(`no folder of element ${x.id}`)
    const now = new Date()
    const p2 = (n) => String(n).padStart(2, '0')
    const stem = `${p2(now.getDate())}-${p2(now.getMonth() + 1)}-${now.getFullYear()}_${p2(now.getHours())}-${p2(now.getMinutes())}-${p2(now.getSeconds())}`
    const intakeDir = join(elementTree.docsDir(dir), 'pre-steps')
    mkdirSync(intakeDir, { recursive: true })
    const data = `${stem}.look-from-${from.id}.json`
    writeFileSync(join(intakeDir, data), JSON.stringify({ from: from.id, at: now.toISOString(), brief, tokens }, null, 2) + '\n', 'utf8')
    writeFileSync(join(intakeDir, `${stem}.md`), [
      '# Request',
      `- Received: ${now.toISOString().slice(0, 16).replace('T', ' ')} (UTC)`,
      "- From: the core's main agent, for the architect (node step 717-5)",
      `- Asked: «Take the look of the element ${from.id} — the same design for a family of elements»`,
      `- Context: the look ${from.id} took into the core, as a copy (no live link): \`${elementTree.docsOf(dir)}/pre-steps/${data}\` — its brief${tokens ? ` and its tokens (${Object.keys(tokens).join(', ')})` : ' (no tokens)'}. Apply it with \`npm run design:take -- ${elementTree.docsOf(dir)}/pre-steps/${data}\` (skill use-design), see the pages with npm run eyes, commit; the person approves.`,
      '',
    ].join('\n'), 'utf8')
    console.log(`===LOOK_OFFERED=== ${x.id} ← ${from.id}: brief ${Object.keys(brief).filter((k) => k !== 'inheritedFrom').join(', ') || '—'}; tokens ${tokens ? Object.keys(tokens).join(', ') : '—'}`)
    console.log(`In its intake: ${elementTree.docsOf(dir)}/pre-steps/${stem}.md — its agent applies it (npm run design:take). Wake it on the person's word: npm run task -- ${x.id} "Take the look waiting in your intake"`)
    process.exit(0)
  }
  // 804-6 (the owner, 2026-11-19: «если где-то в CONFIG у элемента есть возможность потом изменить тип это надо убрать»): the CONFIG
  // link is fixed at the birth by its one answer (part of the project → linked, an app of its own → its own); `--own | --linked` is gone.
  if (has('--own') || has('--linked')) fail(`${x.id}: the CONFIG link is fixed at the element's birth (part of the project or an app of its own) and never switched after`)
  const links = readJson(join(ROOT, 'data', 'services', x.id, 'links.json'), {}) ?? {}
  const shared = `${ORIGIN}/${LANG}/architect/config`
  const tab = (t) => `${ORIGIN}/${LANG}/${addressOf(x.id)}/build/${t}`
  console.log(`Design (colours, fonts, shapes, its sections): its own — skills, a test page and the approval in its Design tab: ${tab('design')}`)
  // 717-9d: a native element has the Design tab and its workshop; its site settings always come from the shared CONFIG.
  if (!x.custom && x.id !== 'root') {
    console.log(`Site settings (name, menu, footer, switches): a native element always takes them from the shared CONFIG: ${shared}`)
    console.log('Give the person the link; never change the values yourself.')
    process.exit(0)
  }
  console.log(links.config !== false
    ? `Site settings (name, menu, footer, switches): linked to the shared CONFIG — change it there: ${shared} (it applies to every element that follows it)`
    : `Site settings (name, menu, footer, switches): own — change them in its tab: ${tab('site-settings')}`)
  // 804-6: no switch — what the element is was answered at its birth.
  console.log('Give the person the link; never change the values yourself. The CONFIG link was fixed at the element\'s birth (part of the project or an app of its own) and is never switched.')
  process.exit(0)
}

if (cmd === 'find') {
  // 722-4: `--json` — тот же поиск по смыслу для двери кнопки «ИИ» меню архитектора (`/api/architect/menu/ai`): одна строка JSON
  // `{ hits: [{ id, score, kind, text, on }] }` (лучшие от FIND_MIN, до пяти) или `{ hits: null }`, когда поиск по смыслу недоступен.
  // `--shortlist N` (владелец 2026-11-11: «во всех случаях когда модель доступна и возвращает ответ вместо ошибки нужно использовать
  // OpenAI в противном случае возвращайся к использованию вектора»): ещё и N ближайших БЕЗ порога, с именем и описанием — их выбирает
  // и комментирует модель; векторов нет — первые N описаний узла как есть (`shortlist` всегда есть, `hits` — только с векторами).
  const json = rest.includes('--json')
  const si = rest.indexOf('--shortlist')
  const shortN = si >= 0 ? Math.min(60, Math.max(0, Number(rest[si + 1]) || 0)) : 0
  // ✗ 2026-11-16: with no `--shortlist` (si = -1) `i !== si + 1` dropped the FIRST word — one quoted phrase became nothing.
  const words = rest.filter((w, i) => w !== '--json' && (si < 0 || (i !== si && i !== si + 1))).join(' ').trim()
  if (!words) fail('find <plain words of the job>')
  if (json) {
    const all = selfAll()
    const hits = await self.findByMeaning(words, all, { k: 5 })
    const pick = (h) => ({ id: h.id, score: Math.round(h.score * 1000) / 1000, kind: h.best?.kind ?? 'whole', text: String(h.best?.text ?? '').replace(/\s+/g, ' ').trim().slice(0, 140), on: all.find((y) => y.id === h.id)?.on !== false })
    const out = hits ? hits.filter((h) => h.score >= FIND_MIN).slice(0, 5).map(pick) : null
    const describe = (x) => ({ id: x.id, name: x.name ?? x.id, short: String(x.short || x.role || '').replace(/\s+/g, ' ').trim().slice(0, 240), on: x.on !== false })
    const shortlist = shortN ? (hits ? hits.slice(0, shortN).map((h) => ({ ...describe(all.find((y) => y.id === h.id) ?? { id: h.id }), score: pick(h).score })) : all.slice(0, shortN).map(describe)) : []
    console.log(JSON.stringify({ hits: out, shortlist }))
    process.exit(0)
  }
  // 603-2: по смыслу, на любом языке — самоописания элементов в элементе vectors (векторы — ключом OpenAI ядра). ✗ 2026-10-26: поиск по
  // словам не нашёл stripe на «accept money», auth на «user login», memory на «keep a voice message» — и create родил бы дубль.
  // Нет ключа, vectors или data — по словам, как прежде (ниже).
  const all = selfAll()
  const hits = await self.findByMeaning(words, all, { k: 5 })
  if (hits) {
    const best = hits.filter((h) => h.score >= FIND_MIN).slice(0, 5)
    if (!best.length) { console.log(`Nobody in this node does «${words}» (closest by meaning: ${hits.slice(0, 2).map((h) => `${h.id} ${h.score.toFixed(2)}`).join(', ')}). Next: npm run lagrix -- ${words}`); process.exit(0) }
    for (const h of best) {
      const x = all.find((y) => y.id === h.id)
      console.log(`- ${x.id} — ${x.short || x.role || 'no description yet'}${x.on ? '' : x.asleep ? ' · asleep, the first call wakes it' : ` · TURNED OFF (${x.offReason}) — only the architect turns it on`} · ${self.whyOf(h)} · match ${h.score.toFixed(2)} — ${reachOf(x.id)}`)
    }
    console.log('Everything about one of them: npm run card -- <element>')
    process.exit(0)
  }
  // 589-3: `off=1` — и выключенные элементы с навыками из визитки (✗ 2026-10-24: stripe «skills: —», и «нет» вышло ложным).
  const r = await core(`/api/node/a2a?q=${encodeURIComponent(words)}&off=1`).catch((e) => fail(`the core did not answer: ${e.message}`))
  const entries = r.body?.entries ?? []
  // 548-6 (2026-10-20): реестр написан по-английски — «вход на сайт» не нашёл auth. Без латиницы — повтор английскими словами, не сеть.
  if (!entries.length && !/[a-z]/i.test(words)) { console.log(`Nothing found for «${words}»: the node's registry is written in English — run npm run find again with English words (for example: sign in, remove background).`); process.exit(0) }
  if (!entries.length) { console.log(`Nobody in this node does «${words}». Next: npm run lagrix -- ${words}`); process.exit(0) }
  const role = roles()
  for (const e of entries.slice(0, 5)) {
    const id = registry().find((s) => s.id === e.address || addressOf(s.id) === e.address)?.id ?? e.address
    const off = e.state === 'off' ? ` · TURNED OFF (${e.off || 'no reason'}) — only the architect turns it on` : e.sleep === 'by-rule' ? ' · asleep, the first call wakes it' : ''
    console.log(`- ${e.address} — ${role[id] ?? firstSentence(e.description)} · skills: ${(e.skills ?? []).map((s) => s.id).join(', ') || '—'}${off} — ${reachOf(id)}`)
  }
  console.log('Doors and what each skill does: npm run card -- <element>')
  process.exit(0)
}

// 589-3: визитка одного элемента с диска — навыки и двери, и у выключенного тоже (его сайт молчит, визитка в папке есть).
if (cmd === 'card') {
  const [id] = rest
  if (!id) fail('card <element>')
  const e = registry().find((s) => s.id === id || addressOf(s.id) === id) ?? fail(`no element ${id} in the registry`)
  const dir = itemDir(e.id) ?? fail(`${id}: no folder`)
  // 603-1: самоописание — паспорт и измеренное, а не голая карточка A2A (✗ 2026-10-26: у 7 из 13 элементов в ней были только служебные
  // навыки шаблона, а двери — только из app/api; главный агент не знал, что такое база данных узла).
  void dir
  const d = selfAll().find((x) => x.id === e.id)
  if (!d) fail(`${id}: no description`)
  console.log(self.cardText(d))
  console.log(await githubOf(e.id, dir))
  if (!d.on) console.log(`Only the architect turns it on: after their «yes», npm run power -- ${e.id} on`)
  console.log(`Reach its agent: ${reachOf(e.id)}`)
  process.exit(0)
}

if (cmd === 'rename') {
  // 678-2: имя элемента для людей — в данные ядра; id и адрес не меняются. Открытая панель архитектора видит его сама (678-3).
  const [id, ...words] = rest
  const name = words.join(' ').trim()
  if (!id) fail('rename <element> "<the name people see in the menu>" (an empty name takes it back to the passport or the address)')
  const e = registry().find((s) => s.id === id || addressOf(s.id) === id) ?? fail(`no element ${id} in the registry`)
  const wrote = nameFile.writeName(e.id, name, ROOT)
  console.log(`===RENAME_OK=== ${e.id}: ${wrote ? `«${wrote}»` : 'own name removed'} — the open architect pages show it within about 10 s by themselves (a quiet page reload when a refresh in place did not take it)`)
  process.exit(0)
}

if (cmd === 'market' && rest[0] === 'install') {
  // 862-4: the bought starter becomes an element of this node — `market install <order> [<slug>] [--again]`. The store is asked with the
  // node's signature (`lib/web4-items/starter-fetch.mjs`: paid order → archive → sha256 against the order and the header → the kept copy
  // in data/node/starters/<slug>/<tag>/), then the same birth as every element (`scripts/item-birth.mjs --starter`). `--again`: one more
  // element from the kept copy, the store not asked (R-05: no second payment). Its agent is not woken: a bought starter is ready.
  const order = rest[1] && !rest[1].startsWith('--') ? rest[1] : ''
  const slugArg = rest[2] && !rest[2].startsWith('--') ? rest[2] : null
  if (!order) fail('market install <order id> [<starter slug>] [--again]')
  {
    const local = spawnSync(process.execPath, [join(ROOT, 'scripts', 'check-local.mjs')], { cwd: ROOT, encoding: 'utf8', timeout: 30_000, windowsHide: true })
    if (local.status !== 0) fail('this folder is not the installed node: a birth from here would run in the live node\'s processes — run it in the installed node\'s folder')
  }
  const sf = await import('../lib/web4-items/starter-fetch.mjs')
  const already = registry().filter((s) => s.born?.from === 'starter' && s.born.order === order && (!slugArg || s.born.slug === slugArg))
  if (already.length && !has('--again')) fail(`this order is already installed here: ${already.map((s) => `${s.id} (${s.born.slug} ${s.born.version})`).join(', ')} — one more element from the kept copy: add --again`)
  let got
  if (has('--again')) {
    const slug = slugArg ?? already[0]?.born?.slug
    if (!slug) fail('--again needs the starter: market install <order> <slug> --again')
    got = sf.keptStarter(ROOT, slug)
    if (!got.ok) fail(`no kept copy of ${slug} (${got.reason}) — run without --again to take it from the store`)
    if (got.meta.order !== order) fail(`the kept copy of ${slug} came with order ${got.meta.order}, not ${order}`)
    console.log(`kept copy: ${got.meta.slug} ${got.meta.tag} (sha256 ${got.meta.sha256.slice(0, 12)}…) — the store is not asked`)
  } else {
    got = await sf.fetchStarter(ROOT, { order, slug: slugArg })
    if (!got.ok) fail(`===STARTER_REFUSED=== ${got.reason}`)
    console.log(`kept: ${got.meta.slug} ${got.meta.tag}, sha256 ${got.meta.sha256.slice(0, 12)}… = the order = x-sha256, ${got.meta.size} bytes → ${got.path}`)
  }
  const props = require('../lib/web4-items/element-props.cjs').readElementProps(got.path) ?? {}
  const native = props.elementType === 'native'
  const display = (got.meta.name || props.name || got.meta.slug).replace(/\s+/g, ' ').trim().slice(0, 60)
  const describe = `${(props.shortDescription || props.summary || display).replace(/\s+/g, ' ').trim().slice(0, 400)} Bought from the Fractera marketplace: ${got.meta.slug} ${got.meta.tag}, order ${order}.`
  // The draft — the same rule of a name as `create` and the button «Создать WEB4 ITEM».
  const RESERVED = new Set(['auth', 'build', 'config', 'data', 'hosting', 'kits', 'passport', 'root', 'admin', 'architect', 'api', 'www', 'mail', 'memory', 'telegram', 'store', 'items'])
  const draftsFile = join(ROOT, 'data', 'web4-drafts.json')
  const drafts = readJson(draftsFile, { drafts: [] }).drafts ?? []
  const busy = new Set([...RESERVED, ...registry().map((s) => s.id), ...drafts.map((d) => d.id)])
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let id = ''
  for (let i = 0; i < 100 && (!id || busy.has(id)); i++) {
    const b = randomBytes(5)
    id = alphabet[b[0] % 26] + [1, 2, 3, 4].map((k) => alphabet[b[k] % 36]).join('')
  }
  if (busy.has(id)) fail('no free name')
  const tmp = `${draftsFile}.${process.pid}.tmp`
  writeFileSync(tmp, JSON.stringify({ drafts: [...drafts, { id, createdAt: new Date().toISOString(), ...(native ? { native: true } : {}) }] }, null, 2) + '\n', 'utf8')
  renameSync(tmp, draftsFile)
  console.log(`draft ${id} — birth from the starter starts (copy, install, build: a few minutes)`)
  const birth = spawnSync(process.execPath, [join(ROOT, 'scripts', 'item-birth.mjs'), id, '--starter', got.path, ...(native ? ['--native'] : []), '--app', 'project', '--name', display, '--describe', describe], { cwd: ROOT, encoding: 'utf8', windowsHide: true, timeout: 20 * 60_000 })
  const log = `${birth.stdout ?? ''}${birth.stderr ?? ''}`
  if (!/===BIRTH_OK===/.test(log)) fail(`birth of ${id} from ${got.meta.slug} failed: ${log.trim().split(/\r?\n/).slice(-3).join(' | ')}`)
  const rj = readJson(rolesFile, {})
  rj[id] = describe
  mkdirSync(dirname(rolesFile), { recursive: true })
  writeFileSync(rolesFile, JSON.stringify(rj, null, 2) + '\n', 'utf8')
  nameFile.writeName(id, display, ROOT)
  const port = registry().find((s) => s.id === id)?.port ?? null
  console.log(`===STARTER_INSTALLED=== ${id} «${display}» from ${got.meta.slug} ${got.meta.tag} · port ${port} · ${native ? 'native' : 'custom'} · its doors: npm run card -- ${id}`)
  process.exit(0)
}

if (cmd === 'market' && has('--for')) {
  // 862-8 (Roma 1620: «хвосты … надо быть точно уверенным что нету ничего что будет мешать»): an element's need climbs the Fractera rung
  // THROUGH the client «Маркетплейс» — the element that provides `market-client`, found by what it provides, never by its id. Its door
  // `POST /api/recommend { element, task, lang }` searches the store through the core's signed door and keeps the rows with the history of
  // that task; the person decides in its pages. The asker hears «рекомендовано, ждёт решения человека», never «куплено».
  const asker = flag('--for')
  const task = rest.filter((w, i) => !w.startsWith('--') && !['--lang', '--for'].includes(rest[i - 1])).join(' ').trim()
  if (!asker || !task) fail('market --for <the asking element> "<the task in plain words>" [--lang ru|en]')
  const client = registry().find((s) => (s.provides ?? []).includes('market-client'))
  if (!client?.port) fail('no element provides market-client on this node (the client «Маркетплейс» is not installed) — say so; the rung answers through `npm run market "<task>"` without the client')
  const key = require('../lib/node/element-call-key.cjs').keyFor(client.id, { root: ROOT })
  let r
  try {
    r = await fetch(`http://127.0.0.1:${client.port}/api/recommend`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-node-key': key }, body: JSON.stringify({ element: asker, task, lang: flag('--lang') || 'ru' }), signal: AbortSignal.timeout(30_000) })
  } catch (e) { fail(`the client ${client.id} did not answer: ${String(e?.message ?? e).slice(0, 160)}`) }
  const body = await r.json().catch(() => null)
  // 939-1 (fractera.ai's report 2026-12-09: a bare 404 from a client 13 versions behind): a door the element does not have yet is named as a lag
  if (r.status === 404) {
    let behind = null
    try { behind = require(join(ROOT, 'lib', 'web4-items', 'element-lag.cjs')).lagging(ROOT).find((l) => l.id === client.id) } catch { /* no lag known */ }
    if (behind) fail(`the client ${behind.name} is on ${behind.base}, its door needs ${behind.target} — it waits for the person's «Обновить» (its tile is in the Pult, «Ждёт вас»; say it to the person), then call again`)
  }
  if (!r.ok) fail(`the client ${client.id} answered ${r.status}: ${JSON.stringify(body).slice(0, 300)}`)
  console.log(`===MARKET_RECOMMENDED=== for ${asker} through ${client.id} — «рекомендовано, ждёт решения человека» in its pages`)
  console.log(JSON.stringify(body, null, 2).slice(0, 4000))
  process.exit(0)
}

if (cmd === 'market' && rest[0] === 'reset-test') {
  // 888-4 (R2-6): a TEST order of this node forgotten by the store's signed door `reset-test-order` (standard v1.5.2 §9) — the next purchase of the same
  // starters is a new order; a live order is refused. For a re-run of a buying test, never for a person's real purchase.
  const order = rest[1] && !rest[1].startsWith('--') ? rest[1] : ''
  if (!order) fail('market reset-test <TEST order id>')
  const { resetTestOrder } = await import('../lib/web4-items/market-purchase.mjs')
  const out = await resetTestOrder(ROOT, order)
  if (!out.ok) fail(`the store did not forget ${order}: ${out.status} ${out.reason}${out.store ? ` — ${out.store}` : ''}${out.status === 404 && out.reason === 'store' ? ' (the store has no such door yet — standard v1.5.2 §9 waits its agent)' : ''}`)
  console.log(`===MARKET_RESET_OK=== ${order}: the store forgot this TEST order; «Покупки» hide it; the next purchase is a new order`)
  process.exit(0)
}

if (cmd === 'market') {
  // 841-2 (the owner, Telegram 984/985): the Fractera marketplace rung — search v1 (`lib/web4-items/fractera-market.mjs`): the summary and
  // links to public pages; a simulation until Fractera's side answers — said so. The rung before Lagrix on the ladder (skill handle-need).
  const words = rest.filter((w, i) => !w.startsWith('--') && rest[i - 1] !== '--lang').join(' ').trim()
  if (!words) fail('market "<plain words of what the person looks for>" [--lang ru|en]')
  const { marketSearch, priceText } = await import('../lib/web4-items/fractera-market.mjs')
  // 862-2: signed by the node (search v2 with the client's id); the store says whether it recognised the signature.
  const out = await marketSearch(words, { lang: flag('--lang') || 'ru', dataDir: join(ROOT, 'data', 'node'), root: ROOT, element: flag('--element') || 'market' })
  console.log(`===MARKET_${out.mode === 'live' ? 'LIVE' : 'SIMULATION'}=== ${out.summary}${out.signed ? ` (signed by this node, verified: ${out.verified === true})` : out.why ? ` (unsigned: ${out.why})` : ''}`)
  // 920-11: the store's v1.6 says per starter whether it is built for a2a (Lagrix); an older store says nothing and nothing is printed
  for (const x of out.items) console.log(`- ${x.title} (${x.kind}) — ${x.summary} · ${priceText(x.price, flag('--lang') || 'ru')} · ${x.url}${x.why ? ` · why: ${x.why}` : ''}${x.a2a ? ` · a2a: ${x.a2a.supported ? 'supported' : 'not supported'}${x.a2a.why ? ` (${x.a2a.why})` : ''}` : ''}`)
  process.exit(0)
}

if (cmd === 'lagrix') {
  // 670-6: ступень Lagrix — оба вида одним контрактом: a2a (купить РЕЗУЛЬТАТ работы у чужого агента) и f2f (взять ЦЕЛЫЙ элемент); сегодня —
  // имитация (`mode: simulation`), и человеку говорится именно так. Звать — когда в узле никого нет и решается «купить или строить».
  const words = rest.join(' ').trim()
  if (!words) fail('lagrix <plain words of the work or the element you need>')
  const out = lagrixSearch(words, { framework: 'next', country: env.NODE_COUNTRY || '', dataDir: join(ROOT, 'data', 'node') })
  for (const [p, a] of Object.entries(out.answers)) console.log(`${p}: ${a.say} Next: ${a.next}`)
  console.log(JSON.stringify(out, null, 2))
  process.exit(0)
}

if (cmd === 'role') {
  // 670-3: `--area` / `--grows` — область элемента в карте главного агента; роль можно не менять.
  const skip = new Set(rest.flatMap((w, i) => (w === '--area' || w === '--grows' ? [i, i + 1] : [])))
  const [id, ...words] = rest.filter((_, i) => !skip.has(i))
  const text = words.join(' ').trim()
  const area = flag('--area')
  const grows = flag('--grows')
  if (!id || (!text && area === null && grows === null)) fail('role <id> ["<one sentence: what this element does for the node>"] [--area "<the field it is the natural home for>"] [--grows "<a job it may grow into>; <another>"]')
  if (!registry().some((s) => s.id === id)) fail(`no element ${id} in the registry`)
  const patch = areaPatch(area, grows)
  if (text) {
    const j = readJson(rolesFile, {})
    j[id] = text
    mkdirSync(dirname(rolesFile), { recursive: true })
    writeFileSync(rolesFile, JSON.stringify(j, null, 2) + '\n', 'utf8')
  }
  if (Object.keys(patch).length) writeArea(id, patch)
  console.log(`===ROLE_OK=== ${id}: ${text || '(role unchanged)'}${patch.area ? ` · area: ${patch.area}` : ''}${patch.growsInto ? ` · may grow into: ${patch.growsInto.join('; ')}` : ''}`)
  process.exit(0)
}

if (cmd === 'supervise') {
  const [name, by] = rest
  if (!name || !['main', 'architect', 'off'].includes(by)) fail('supervise <id> main|architect|off [--max N]')
  // 548-20: адрес вместо id принимался молча и заводил пустую запись надзора (✗ живой круг 2026-10-20: «supervise template main»).
  const entry = registry().find((s) => s.id === name || s.address === name || addressOf(s.id) === name)
  if (!entry) fail(`no element ${name} in the registry — give its id (npm run find)`)
  const id = entry.id
  const max = Number(flag('--max')) || supervision.DEFAULT_MAX
  const r = supervision.set(id, by, { max, root: ROOT })
  console.log(`===SUPERVISE_OK=== ${id}: ${by === 'off' ? 'not supervised' : by === 'main' ? `the main agent leads it, up to ${max} cycles` : 'the architect leads it'}${r ? ` (cycles so far ${r.cycles ?? 0})` : ''}`)
  process.exit(0)
}

// 592-2: инструменты канала Telegram приходят в сессию только с результатом команды и только после того, как плагин подключился, —
// а он подключается через 1–7 с после старта (журналы MCP главного агента 2026-10-20…24), когда первое поручение уже ушло.
// ✗ 82309b3b (2026-10-24 18:41Z): главный агент дважды ответил на сообщение архитектора сразу текстом — «инструмента reply у меня
// нет». Поэтому `person` ждёт канал своей сессии: плагин пишет свой pid в `bot.pid` папки бота при старте, прямо перед рукопожатием
// MCP, и стирает при выходе (telegram 0.0.7, server.ts :78, :652, :663). Живой pid — канал встал; 12 с без него — говорим как есть.
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
async function channelUp(dir, capMs = 12_000) {
  const pidFile = join(dir, 'bot.pid')
  const until = Date.now() + capMs
  for (;;) {
    try {
      const pid = Number(readFileSync(pidFile, 'utf8'))
      if (pid > 1) {
        process.kill(pid, 0)
        const age = Date.now() - statSync(pidFile).mtimeMs
        if (age < 2000) await sleep(2000 - age)
        return true
      }
    } catch { /* файла нет или процесса нет — канал ещё не встал */ }
    if (Date.now() >= until) return false
    await sleep(250)
  }
}

if (cmd === 'person') {
  const tg = join(ROOT, 'data', 'services', 'build', 'channel', 'telegram')
  const p = readJson(join(tg, 'person.json'), null)
  // 548-20: чат архитектора живёт в access.json (allowFrom) после первого сообщения боту; person.json хранит только язык —
  // прежняя строка печатала «chat_id (see person.json)», и главный агент не мог ответить архитектору в Telegram.
  const allow = readJson(join(tg, 'access.json'), null)?.allowFrom
  const chat = p?.chatId ?? p?.chat_id ?? p?.id ?? (Array.isArray(allow) && allow.length ? allow[0] : null)
  const bot = botOf('build')
  // 726-5: a line at the start of a session ONLY when money is red today (a provider refusing for money, a budget reached or not
  // lasting the day) — from the ledger, no model, no network; silence otherwise.
  for (const l of moneyRed()) console.log(`Money is red today — tell the architect in your first answer: ${l}`)
  // 942-2 (Roma 166, 168): every bot of the node asked of Telegram (short-kept answers) — a dead one is retired now and said once here
  try {
    const sw = await require(join(ROOT, 'lib', 'node', 'bot-alive.cjs')).sweep(ROOT)
    for (const d of sw.dead.filter((x) => x.news)) console.log(`A bot died — tell the architect in your first answer: ${d.id === 'build' ? 'the node\'s own bot' : d.id} @${d.username ?? '?'} — Telegram no longer knows it (${d.why}); retired${d.card ? `, its card ${d.card} waits` : ''}`)
    const fac = await require(join(ROOT, 'lib', 'node', 'bot-factory-ask.cjs')).check(ROOT)
    if (!fac.ready && fac.dead) console.log(`The bot factory is DEAD — @${fac.dead.username} (${fac.dead.why}) since ${fac.dead.at}; its card waits for the architect`)
  } catch { /* no network — said by the Pult when it opens */ }
  // 1002 (Roma 3855): words of the elements that came while this agent was off — the count alone
  try { const w = require(join(ROOT, 'lib', 'node', 'element-words.cjs')).unheard(ROOT).length; if (w) console.log(`Your elements said ${w} thing${w === 1 ? '' : 's'} while you were off: npm run words — judge them, never send them on (skill answer-element); the person has them in the Pult.`) } catch { /* no words kept yet */ }
  // 902-4 (Roma 3118): a new Fractera release in the node's fork — one line, once per release, silent while the person's refusal holds
  try { const u = require(join(ROOT, 'lib', 'node', 'update-notice.cjs')); const l = u.lineFor(u.check(ROOT), String(p?.lang ?? LANG).startsWith('ru') ? 'ru' : 'en'); if (l) console.log(l) } catch { /* no network — next session */ }
  // 902-2 (Roma 3120): the person's time zone — its card waits until it is said
  // 939-1 (fractera.ai's report 2026-12-09): elements behind their pin that wait for the person's «Обновить» — said once per set (its key:
  // the ids and pins), the words ready for the person; their tiles wait in the Pult
  try {
    const lag = require(join(ROOT, 'lib', 'web4-items', 'element-lag.cjs')); const list = lag.lagging(ROOT)
    const file = join(ROOT, 'data', 'node', 'lag-told.json'); const key = list.map((l) => `${l.id}@${l.target}`).join(',')
    let told = ''; try { told = JSON.parse(readFileSync(file, 'utf8')).key ?? '' } catch { /* never told */ }
    if (list.length && key !== told) {
      console.log(`===ELEMENTS_BEHIND=== tell the architect once, in Telegram, in your first answer — these words as they are:\n${lag.words(list, String(p?.lang ?? LANG).startsWith('ru') ? 'ru' : 'en')}`)
      mkdirSync(join(ROOT, 'data', 'node'), { recursive: true }); writeFileSync(file, JSON.stringify({ key, at: new Date().toISOString() }) + '\n')
    }
  } catch { /* the lag is a courtesy here */ }
  try { const z = require(join(ROOT, 'lib', 'node', 'person-zone.cjs')); const n = z.now(ROOT, 'build'); console.log(n ? `The person's time zone: ${n.tz}, their clock now ${n.wall} — every time you say or take is on this wall (npm run zone -- convert).` : '===ZONE_UNKNOWN=== the person has not said their time zone: its card waits in the panel and the Pult; until then say times with their zone named (this machine: ' + z.machine() + ').') } catch { /* the zone is a courtesy here */ }
  if (bot && !(await channelUp(tg))) console.log(`Telegram bot @${bot} is yours, but its channel did not start in this session — the architect reads you in the core's terminal ${ORIGIN}/${LANG}/architect/build/terminal: answer there and say that the bot is silent.`)
  else if (bot && chat) console.log(`Telegram bot @${bot} is yours and its channel is up: write to the architect with the reply tool, chat_id ${chat}, language ${p?.lang ?? LANG}.`)
  else if (bot) console.log(`Telegram bot @${bot} is yours, but the architect has not written to it yet — answer in the core's terminal ${ORIGIN}/${LANG}/architect/build/terminal.`)
  else console.log(`No Telegram bot for the main agent: the architect reads you in the core's terminal ${ORIGIN}/${LANG}/architect/build/terminal — answer there.`)
  process.exit(0)
}

// 548-13: «закончил» главного агента — этой командой, без чтения `.env.local` узла (✗ замерено 2026-10-20: по общему правилу
// пробуждения «ключ из .env.local» главный агент прочитал файл ключей ядра целиком).
if (cmd === 'done') {
  // 595-7: `--note "<one line>"` — where you stopped and what is next; your next session starts with it (lib/agent-kit/memory/brief.cjs).
  // Written before the core is told: `--close` ends this session.
  const note = flag('--note')
  if (note !== null) {
    if (!note.trim() || note.startsWith('--')) fail('done --note "<where you stopped and what is next, one line>" [--close]')
    const row = require('../lib/agent-kit/memory/brief.cjs').writeNote(note)
    console.log(row ? '===NOTE_OK=== your next session starts with it' : '===NOTE_OFF=== the person switched memory off — the note is not kept')
  }
  const r = await core('/api/agents/done', { method: 'POST', body: JSON.stringify({ service: 'build', ...(has('--close') ? { close: true } : {}) }) }).catch((e) => fail(`the core did not answer: ${e.message}`))
  console.log(r.body?.ok ? `===DONE_OK=== ${has('--close') ? 'closing this session' : 'the node knows you finished'}` : `===DONE_FAIL=== ${r.body?.reason ?? r.status}`)
  process.exit(r.body?.ok ? 0 : 1)
}

// 548-20 (владелец 2026-10-20: «агент ядра мог управлять включением агентов элементов и их выключением»): выключить агента элемента
// той же дверью, которой агент закрывает свой терминал. Включает его поручение под твоим надзором (`supervise` + `task`).
if (cmd === 'close') {
  const [id] = rest
  if (!id) fail('close <id>')
  const r = await core('/api/agents/done', { method: 'POST', body: JSON.stringify({ service: id, close: true }) }).catch((e) => fail(`the core did not answer: ${e.message}`))
  markWoken(id, false)
  const b = r.body ?? {}
  console.log(b.ok ? `===CLOSE_OK=== ${id}: its agent is turned off` : b.reason === 'no-session' ? `===CLOSE_OK=== ${id}: its agent was already off` : `===CLOSE_FAIL=== ${id}: ${b.reason ?? r.status}`)
  process.exit(b.ok || b.reason === 'no-session' ? 0 : 1)
}

// 604 (владелец 2026-10-26: «Достаточно будет просто отправить запрос … пользователи говорить да хоккей подтверждаю и всё»): человек
// согласился в твоём чате, чтобы агент элемента работал в своей папке, — ответить на вопрос Claude Code за него тем же нажатием.
// Только после его согласия; вопрос задаёт узел, Claude Code помнит ответ навсегда.
if (cmd === 'trust') {
  if (!rest.length) fail('trust <id> [<id> …]')
  let bad = 0
  for (const id of rest) {
    const r = await core('/api/agents/trust', { method: 'POST', body: JSON.stringify({ service: id }) }).catch((e) => fail(`the core did not answer: ${e.message}`))
    const b = r.body ?? {}
    if (b.ok) console.log(`===TRUST_OK=== ${id}: its folder is trusted, the agent goes on`)
    else { bad++; console.log(`===TRUST_FAIL=== ${id}: ${b.reason === 'not-waiting' ? 'no folder question on its screen (already answered?)' : b.reason === 'no-session' ? 'its agent is not on' : b.reason ?? r.status}`) }
  }
  process.exit(bad ? 1 : 0)
}

// 704 (владелец 2026-11-09: «агент ядра принимает решение о том что делать»): вопрос разрешения агента элемента решаешь ты. Строка
// `⟦node · permission · <id> · ЧЧ:ММ⟧` несёт команду и жетон; `permit` без слов — ждущие вопросы (начало жетона); с жетоном — решение.
// Суди по самой команде, не по словам элемента; ключи узла, чужие ключи и правило провайдера — никогда (навык element-permission).
if (cmd === 'permit') {
  const [token, behavior, ...words] = rest
  if (!token) {
    const r = await core('/api/agents/permission').catch((e) => fail(`the core did not answer: ${e.message}`))
    const list = r.body?.pending ?? []
    if (!r.body?.ok) fail(`the core: ${r.body?.reason ?? r.status}`)
    if (!list.length) console.log('no element waits for a permission now')
    for (const a of list) console.log(`${a.service} · ${a.tool} · since ${a.since.slice(11, 16)} · until ${a.until.slice(11, 16)} · token ${a.token}…\n  ${a.what}`)
    console.log('Decisions so far: data/node/permissions.jsonl. The full token is in the ⟦node · permission⟧ line that woke you.')
    process.exit(0)
  }
  // `permit show <token>` — the whole waiting call: the wake line cuts it after 1500 characters, and a call is judged whole, never by its start
  if (token === 'show') {
    if (!behavior) fail('permit show <token> — the full token stands in the ⟦node · permission⟧ line')
    const r = await core(`/api/agents/permission?token=${encodeURIComponent(behavior)}&full=1`).catch((e) => fail(`the core did not answer: ${e.message}`))
    const b = r.body ?? {}
    if (!b.ok) { console.log(`===PERMIT_FAIL=== ${b.reason === 'unknown-token' ? 'no such question (decided, run out, or the token is cut)' : b.reason ?? r.status}`); process.exit(1) }
    if (!b.tool) { console.log('===PERMIT_FAIL=== the core running now was built before this command — it comes with the next core build'); process.exit(1) }
    const i = b.input ?? {}
    const parts = [i.command, i.content, i.new_string, i.new_source, ...(Array.isArray(i.edits) ? i.edits.map((e) => e?.new_string) : [])].filter((x) => x != null)
    const text = parts.length ? parts.join('\n--- the next piece\n') : JSON.stringify(i, null, 1)
    const up = text.split('\n').map((l, n) => [n + 1, l]).filter(([, l]) => /(^|[^.\w])\.\.([\\/]|[^.\w]|$)/.test(l))
    console.log(`${b.service} · ${b.tool}${i.file_path ? ` · ${i.file_path}` : ''} · until ${String(b.until).slice(11, 16)} UTC · its folder ${b.cwd}\nthe guard: ${b.reason || '—'}`)
    console.log(up.length ? `lines with «..» (${up.length}):\n${up.slice(0, 40).map(([n, l]) => `  ${n}: ${l.trim().slice(0, 220)}`).join('\n')}` : 'no line holds «..»')
    console.log(`--- the whole call, ${text.length} characters\n${text}`)
    process.exit(0)
  }
  if (behavior !== 'allow' && behavior !== 'deny') fail('permit <token> allow|deny "<why — for deny: what to do instead, inside its folder>" · permit show <token>')
  const message = words.join(' ').trim()
  if (behavior === 'deny' && !message) fail('a deny needs the way: what the element does instead, inside its own folder')
  const r = await core('/api/agents/permission', { method: 'POST', body: JSON.stringify({ action: 'answer', token, behavior, message }) }).catch((e) => fail(`the core did not answer: ${e.message}`))
  const b = r.body ?? {}
  if (!b.ok) {
    console.log(`===PERMIT_FAIL=== ${b.reason === 'unknown-token' ? 'no such question (the core was restarted, or the token is cut) — the element has got a deny by itself' : b.reason ?? r.status}`)
    process.exit(1)
  }
  console.log(`===PERMIT_OK=== ${b.service}: ${b.state} — its call ${b.state === 'allow' ? 'runs now' : 'got your reason'}`)
  process.exit(0)
}

// 552-6 (владелец 2026-10-20: «если ядро решила написать человеку через Messenger она должна сумме это сделать»): боты элемента и
// сообщение тем, кто допущен к одному из них по ссылке. Ячейки: h2a — разговор человека с агентом элемента, h2h — люди через агентов,
// orders — заказы элемента у других агентов, work — работа элемента для других агентов.
if (cmd === 'telegram') {
  const [one, slot, ...words] = rest
  if (!one) fail('telegram <id> [h2a|h2h|orders|work "<text>"]')
  const e = registry().find((s) => s.id === one || addressOf(s.id) === one)
  if (!e) fail(`no element ${one} in the registry`)
  const text = words.join(' ').trim()
  if (slot && !text) fail('telegram <id> <slot> "<text>" — the text is missing')
  const r = await core('/api/agents/telegram', { method: 'POST', body: JSON.stringify({ service: e.id, ...(text ? { slot, text } : {}) }) }).catch((err) => fail(`the core did not answer: ${err.message}`))
  const b = r.body ?? {}
  if (!text) {
    const bots = Object.entries(b.bots ?? {})
    if (!b.ok) fail(`${one}: ${b.error ?? r.status}`)
    // 942-2: a bot Telegram no longer knows was retired — said, never «no bot» alone
    try { const d = JSON.parse(readFileSync(join(ROOT, 'data', 'services', e.id, 'channel', 'telegram', 'bot-dead.json'), 'utf8')); if (d?.username || d?.at) console.log(`${one}: its bot @${d.username ?? '?'} is DEAD — ${d.why ?? 'token-dead'} (Telegram's own answer) since ${d.at ?? '?'}; the node retired it`) } catch { /* none died */ }
    if (!bots.length) console.log(`${one}: no Telegram bot is connected — the architect connects them on the element's pages Messenger → H2A / H2H → Telegram bot and Working process → A2A → Telegram`)
    for (const [s, x] of bots) console.log(`${s.padEnd(6)} @${x.username} — ${x.people ? `${x.people} activated` : 'nobody activated yet: no one to write to'}`)
    process.exit(0)
  }
  console.log(b.ok ? `===TELEGRAM_OK=== ${one} ${slot}: sent to ${b.sent}` : `===TELEGRAM_FAIL=== ${one} ${slot}: ${b.error ?? r.status}`)
  process.exit(b.ok ? 0 : 1)
}

// 620 (владелец 2026-10-30: «нужна команда которая покажет количество текущая заполнение контекстного окна размер контекстного окна и
// сколько осталось … команда очистки контекста … переключения на модель Opus … Sonnet … haiku»): заполнение читается из журнала сессии
// (последний ответ модели: вход + кэш + выход) без модели и без двери; очистка и смена модели — дверь `/api/agents/session`, мост делает
// их после конца хода, в котором ты ответил человеку. Окно — по модели: у Opus/Sonnet/Haiku 5.x и Fable 1 000 000 (навык claude-api,
// таблица моделей; `/context` Claude Code на этой подписке — «32.4k/1m», замер 2026-10-30).
// The window by model now lives with the one reading: lib/agent-kit/context-window.cjs `windowOf` (788-1).
// 689: у элемента на подписке своего человека журналы Claude Code — в его папке (`data/services/<id>/claude/projects/`), не в `~/.claude`.
const journalDir = (folder, id = null) => {
  const own = id ? join(ROOT, 'data', 'services', id, 'claude') : null
  return claudeFolder.journalDir(folder, own && existsSync(own) ? own : null)
}
if (cmd === 'session') {
  const [what, ...withFlags] = rest
  // core step 1000 (Roma 3792): the node's mode of building for some days, by the person's words — `build-effort max --until <day> --said "…"`
  if (what === 'build-effort') {
    const bm = require('../lib/agent-kit/build-mode.cjs')
    const to = withFlags[0]
    if (to === 'off') console.log(bm.off(ROOT) ? '===BUILD_EFFORT_OFF=== taken back' : 'there was no mode')
    else if (to) { const r = bm.set(ROOT, { effort: to, day: flag('--until'), said: flag('--said') }); if (!r.ok) fail(r.reason) }
    const m = bm.read(ROOT)
    console.log(m ? `===BUILD_EFFORT=== Opus ${m.effort} through ${m.day} (until ${m.until}) — «${m.said}». A builder's next run and every new building session on Opus take it; a session that lives already — npm run session -- model opus <id> --effort ${m.effort}`
      : '===BUILD_EFFORT=== no mode holds: a builder works on Opus high, a session on its own effort')
    process.exit(0)
  }
  const args = withFlags.filter((a, i) => !a.startsWith('--') && withFlags[i - 1] !== '--turns' && withFlags[i - 1] !== '--effort') // 700-3: `--continue` is a flag, never an element; 708-4: nor the value of --turns
  const models = ['opus', 'sonnet', 'haiku']
  const target = what === 'model' ? args[1] : args[0]
  const e = target ? registry().find((s) => s.id === target || addressOf(s.id) === target) : null
  if (target && !e) fail(`no element ${target} in the registry`)
  const service = e ? e.id : 'build'
  // 960 (fractera.ai 2026-12-13): after `session -- clear` on a walled server the new journal is fe-<id>'s own 0600 file and these two
  // readers died with a bare EACCES trace. The elements open their Claude folders to the node first (as at every core build), and a journal
  // still closed is named, never a trace.
  const openJournals = () => { if (e) try { require('../lib/hosting/element-wall.cjs').openClaudeFolders(ROOT) } catch { /* no wall here */ } }
  const closedJournal = (err) => fail(err?.code === 'EACCES' || err?.code === 'EPERM'
    ? `${service}: its journal is closed to the core (${err.code}, the wall of a dedicated server) — the element opens it at the next core build; a look as the element: sudo -n /usr/local/sbin/fractera-element run ${service} -- /usr/bin/tail -c 4000 <the journal>`
    : `${service}: the journal could not be read — ${err?.message ?? err}`)
  if (what === 'context') {
    // 788-1: one reading for the CLI and the Telegram Pult's gauge — lib/agent-kit/context-window.cjs.
    const folder = e ? itemDir(e.id) : ROOT
    const own = e ? join(ROOT, 'data', 'services', e.id, 'claude') : null
    openJournals()
    let c = null
    try {
      const dir = folder ? journalDir(folder, e?.id ?? null) : null
      if (!dir || !existsSync(dir) || !readdirSync(dir).some((f) => f.endsWith('.jsonl'))) fail(`${service}: no session journal yet — the agent has not talked to a model in its folder`)
      c = require('../lib/agent-kit/context-window.cjs').read(folder, { ownConfigDir: own })
    } catch (err) { closedJournal(err) }
    if (!c) fail(`${service}: the session has no model answer yet — context is empty`)
    const n = (x) => x.toLocaleString('en-US').replace(/,/g, ' ')
    const sid = c.session.slice(0, 8)
    console.log(c.window
      ? `${service}: context ${n(c.used)} of ${n(c.window)} tokens (${c.percent} %), ${n(Math.max(0, c.window - c.used))} left · model ${c.model} · session ${sid}, last answer ${String(c.at ?? '').slice(0, 19)}Z`
      : `${service}: context ${n(c.used)} tokens · the window of model ${c.model} is not known to the node · session ${sid}`)
    process.exit(0)
  }
  // 708-4 (владелец 2026-11-09: «продолжай с того же места ты пытаешься прочитать какие-то файлы … и сверяемся»): хвост прерванного
  // разговора — слова последних реплик, без вызовов инструментов и их вывода; записанный разговор службы, иначе самый новый в папке.
  if (what === 'tail') {
    const folder = e ? itemDir(e.id) : ROOT
    const resume = require('../lib/agent-kit/resume.cjs')
    const own = e ? join(ROOT, 'data', 'services', e.id, 'claude') : null
    openJournals()
    let t = null
    try { t = folder ? resume.tail(folder, { id: resume.readMode(ROOT, service)?.conversation ?? null, configDir: own && existsSync(own) ? own : null, turns: Number(flag('--turns')) || 12 }) : null } catch (err) { closedJournal(err) }
    if (!t) fail(`${service}: no conversation on disk yet`)
    console.log(`===SESSION_TAIL=== ${service} · conversation ${t.id.slice(0, 8)} · ${t.file}\n\n${t.text || '(no words in its last turns)'}`)
    process.exit(0)
  }
  if (what === 'clear' || (what === 'model' && models.includes(args[0]))) {
    // 700-3: `session clear --continue` — the agent's own reset: the node wakes its fresh session with the letter.
    // 772-0: `session model <m> --continue` — the agent's own switch mid-task: the node wakes the restarted session with one line.
    const cont = process.argv.includes('--continue')
    const r = await core('/api/agents/session', { method: 'POST', body: JSON.stringify({ service, action: what, ...(what === 'model' ? { model: args[0], ...(flag('--effort') ? { effort: flag('--effort') } : {}) } : {}), ...(cont ? { continue: true } : {}) }) }).catch((err) => fail(`the core did not answer: ${err.message}`))
    const b = r.body ?? {}
    if (!b.ok) fail(`${service}: ${b.reason === 'no-session' ? 'its agent is not on — nothing to clear or switch' : b.reason ?? r.status}`)
    console.log(what === 'clear'
      ? (cont
        ? `===SESSION_OK=== ${service}: when this turn ends the window is cleared and the node wakes your next session with your letter — make sure it is written and committed. Say one line to the person now.`
        // 731 (2026-11-12, the 4th dark terminal: my own reset ran bare clear and promised a wake): bare clear wakes nobody — said aloud.
        : `===SESSION_OK=== ${service}: when this turn ends the conversation starts over — memory and records stay — and NOBODY wakes the fresh session: it waits for the person's words. Your own reset? Run it again with --continue now (it joins this one). Answer the person first.`)
      : `===SESSION_OK=== ${service}: when this turn ends the session restarts on ${args[0]}${flag('--effort') ? ` (effort ${flag('--effort')})` : ''} and the same conversation goes on (a few seconds; messages wait). ${cont ? 'The node wakes the restarted session with one line — write your Next action in the state record now.' : 'NOBODY wakes it: it waits for the person\'s words. Your own switch mid-task? Run it again with --continue now (it joins this one).'} Answer the person first.`)
    process.exit(0)
  }
  fail('session context [<id>] | session tail [<id>] [--turns N] | session clear [<id>] [--continue] | session model opus|sonnet|haiku [<id>] [--effort low|medium|high|xhigh|max] [--continue] | session build-effort [<effort> --until YYYY-MM-DD --said "<the person\'s words>" | off]')
}

// 620 (владелец 2026-10-30: «нужна команда которая позволит загрузить и использовать ключ OpenAI»): ключ проверяет и пишет дверь
// ядра `/api/architect/environment` (настоящий вызов OpenAI до записи; отказ — файл не тронут). Сообщение с ключом бот удаляет из чата
// (Bot API deleteMessage: «Bots can delete incoming messages in private chats», не позже 48 часов) — в истории Telegram ключ не остаётся.
// Ключ никогда не печатается.
// 768-6 (the owner, 2026-11-16: «Где же наши возможности в реальной жизни поработать с реальными инструментами передачи ключа»): the
// key is asked by a request with a form — the window in the panel and «Ввести здесь, в Telegram»; the key never travels in a chat.
// 927-2 (hole 1 of fractera.ai's report): `--for <element id>` — the form for THAT element's own OpenAI key (the same live check, written
// into its key file, the element restarted); without it — the node's own key in the core.
async function askOpenAiKey(why, element = null) {
  const asks = require('../lib/node/person-asks.cjs')
  const tg = require('../lib/node/person-asks-telegram.cjs')
  const waiting = asks.open(ROOT).find((a) => a.secret?.kind === 'openai' && (a.secret.element ?? null) === element)
  if (waiting) return `the request ${waiting.id} with the form already waits for the person (the window in the panel, «Ввести здесь, в Telegram»)`
  const ru = String(readJson(join(ROOT, 'data', 'services', 'build', 'channel', 'telegram', 'person.json'), null)?.lang ?? 'ru').startsWith('ru')
  const a = asks.add(ROOT, element ? {
    text: ru ? `Введите ключ OpenAI для элемента «${element}» — его собственные запросы к OpenAI` : `Type the OpenAI key of the element «${element}» — its own calls to OpenAI`,
    why: why ?? (ru ? 'ключ вашего аккаунта OpenAI вводите только вы; узел проверит его у OpenAI и положит только рабочий в файл ключей элемента' : 'only you type the key of your OpenAI account; the node checks it with OpenAI and puts only a working one into the element\'s key file'),
    by: 'build', secret: { kind: 'openai', element },
  } : {
    text: ru ? 'Введите ключ OpenAI узла — без него не работают голосовые, переводы и глубокая память' : 'Type the node\'s OpenAI key — voice notes, translations and the deep memory need it',
    why: why ?? (ru ? 'ключ вашего аккаунта OpenAI вводите только вы; узел проверит его у OpenAI и сохранит только рабочий' : 'only you type the key of your OpenAI account; the node checks it with OpenAI and keeps only a working one'),
    by: 'build', secret: { kind: 'openai' },
  })
  const t = await tg.announce(ROOT, a)
  if (t.sent) asks.setTg(ROOT, a.id, { via: t.via, sent: t.sent })
  return `the request ${a.id} with the form is put: the window in the panel${t.sent ? ', and in Telegram with the button «Ввести здесь, в Telegram»' : ''}; saving it wakes you (person-done)`
}

if (cmd === 'openai-key') {
  const key = (rest.find((a) => a.startsWith('sk-')) ?? '').trim()
  const forEl = flag('--for')
  if (forEl && !/^[a-z][a-z0-9-]{0,39}$/.test(forEl)) fail('--for <element id>')
  if (forEl && key) fail('an element\'s key is never taken in a chat: npm run openai-key -- --for <id> puts its form')
  if (!key) {
    console.log(`===OPENAI_KEY_ASKED=== ${await askOpenAiKey(null, forEl)}. Tell the person in one line: the form waits for them; never ask for the key in the chat.`)
    process.exit(0)
  }
  const chat = flag('--chat')
  const message = flag('--message')
  if (chat && message) {
    const tokenLine = (() => { try { return readFileSync(join(ROOT, 'data', 'services', 'build', 'channel', 'telegram', '.env'), 'utf8').split(/\r?\n/).find((l) => l.startsWith('TELEGRAM_BOT_TOKEN=')) } catch { return null } })()
    const token = tokenLine ? tokenLine.slice('TELEGRAM_BOT_TOKEN='.length).trim() : ''
    const del = token
      ? await fetch(`https://api.telegram.org/bot${token}/deleteMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chat, message_id: Number(message) }), signal: AbortSignal.timeout(15_000) }).then((r) => r.json()).catch(() => null)
      : null
    console.log(del?.ok ? 'the message with the key is deleted from the chat' : `the message with the key was NOT deleted (${del?.description ?? 'no bot token'}) — ask the person to delete it`)
  }
  const r = await fetch(`${CORE}/api/architect/environment`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ target: 'core', name: 'OPENAI_API_KEY', value: key }), signal: AbortSignal.timeout(30_000) }).catch((err) => fail(`the core did not answer: ${err.message}`))
  const b = await r.json().catch(() => ({}))
  console.log(b.ok
    ? '===OPENAI_KEY_OK=== OpenAI accepted the key; the node keeps it — voice, vectors, the deep memory and translations work again'
    : `===OPENAI_KEY_FAIL=== ${b.error === 'bad-format' ? 'this is not an OpenAI key (it starts with sk-)' : `OpenAI did not accept the key (${b.error ?? r.status})`} — the old key stays`)
  process.exit(b.ok ? 0 : 1)
}

// 617 (владелец 2026-10-30: агент «ответил что у него нету инструментов работы с аудиозапись»): голосовое человека — те же слова, что
// текст. Модель звук не принимает (Anthropic: «Audio input is not supported»), поэтому файл уходит двери распознавания ядра
// `/api/transcribe` (OpenAI, ключ ядра — закон 336), язык — язык человека из `person.json`. Новый элемент не нужен: способность уже
// живёт в ядре. Владелец 18:15 того же дня: «если у нас не введён ключ OpenAI … команду через Telegram который позволяет ввести ключ» —
// нет рабочего ключа (нет совсем или OpenAI ответил 401) → просьба с формой ключа (768-6): окно пульта и кнопка в Telegram, не чат.
if (cmd === 'transcribe') {
  const file = rest.find((a) => !a.startsWith('--'))
  if (!file || !existsSync(file)) fail('transcribe <path of the voice note> — download it first (download_attachment)')
  const lang = flag('--lang') || readJson(join(ROOT, 'data', 'services', 'build', 'channel', 'telegram', 'person.json'), null)?.lang || ''
  // Telegram кладёт голосовое как .oga (Ogg Opus); OpenAI узнаёт формат по расширению и .oga не знает — тот же контейнер называется .ogg.
  const name = (file.split(/[\\/]/).pop() || 'voice.ogg').replace(/\.(oga|opus)$/i, '.ogg')
  const form = new FormData()
  form.append('audio', new Blob([readFileSync(file)]), name)
  if (/^[a-z]{2}/i.test(lang)) form.append('language', lang.slice(0, 2).toLowerCase())
  const r = await fetch(`${CORE}/api/transcribe`, { method: 'POST', body: form, signal: AbortSignal.timeout(120_000) }).catch((err) => fail(`the core did not answer: ${err.message}`))
  const b = await r.json().catch(() => ({}))
  if (b.ok) { console.log(`===TRANSCRIBE_OK=== ${b.text || '(no words in the recording)'}`); process.exit(0) }
  if (b.reason === 'no-key' || /\(401\)/.test(String(b.error ?? ''))) {
    console.log(`===TRANSCRIBE_NO_KEY=== the node has no working OpenAI key, so it cannot hear voice notes; ${await askOpenAiKey()}. Tell the person in one line, in their language: the form for the OpenAI key waits for them (in Telegram — the button «Ввести здесь, в Telegram»); when it is saved you transcribe this voice note yourself — keep its path. Never ask for the key in the chat.`)
    process.exit(1)
  }
  console.log(`===TRANSCRIBE_FAIL=== ${b.error ?? r.status}`)
  process.exit(1)
}

if (cmd === 'plan') {
  // 999: the plans of the elements — asked by `task --plan-only`, assessed by you, agreed with the person, closed when the work is done.
  const [act, id, ...said] = rest.filter((w, i) => !w.startsWith('--') && !['--can', '--tokens', '--said', '--mine', '--hours', '--plan'].includes(rest[i - 1]))
  const say = (p) => `${p.state}${p.can ? ` · can: ${p.can}` : ''}${p.tokens ? ` · ${p.tokens}` : ''}${p.until ? ` · until ${p.until.slice(0, 16).replace('T', ' ')} UTC` : ''}${p.by ? ` · by ${p.by}${p.said ? ` «${p.said}»` : ''}` : ''}\n    goal: ${p.goal ?? '—'}${p.assessment ? `\n    assessment: ${p.assessment}` : ''}`
  if (!act || act === 'list') {
    const all = planGate.read(ROOT)
    console.log(`the lock on the elements' code: ${all.on ? 'ON — no code without an agreed plan' : 'off (npm run plan -- on)'}`)
    for (const [one, p] of Object.entries(all.elements)) console.log(`· ${one}: ${say(p)}`)
    if (!Object.keys(all.elements).length) console.log('no plans yet')
    process.exit(0)
  }
  if (act === 'on' || act === 'off') { planGate.turn(ROOT, act === 'on'); console.log(`===PLAN_LOCK=== ${act}`); process.exit(0) }
  if (!id || !registry().some((s) => s.id === id)) fail('plan list | on | off | assess <id> --can yes|partly|no --tokens "<price>" "<the assessment>" [--plan <its file in steps-new/>] | approve <id> --said "<the person\'s words>" | --mine "<why>" [--hours 24] | close <id> "<result>" | stop <id> "<why>"')
  const words = said.join(' ').trim()
  const r = act === 'assess' ? planGate.assess(ROOT, id, { can: flag('--can'), tokens: flag('--tokens'), words, file: flag('--plan') ?? null })
    : act === 'approve' ? planGate.approve(ROOT, id, { said: flag('--said') ?? '', mine: flag('--mine') ?? '', hours: flag('--hours') ?? undefined })
    : act === 'close' || act === 'stop' ? (words ? { ok: true, plan: planGate.close(ROOT, id, words, act === 'stop' ? 'stopped' : 'closed') } : { ok: false, error: `${act} <id> "<in words>"` })
    : { ok: false, error: `no act «${act}»` }
  if (!r.ok) fail(r.error)
  console.log(`===PLAN_OK=== ${id}: ${say(r.plan)}`)
  process.exit(0)
}

if (cmd === 'task') {
  // 670-2 (владелец 2026-11-07: «i2i we can use just now»): работа для элемента будит его РАБОЧИЙ процесс — `--work`, сессия `<id>--work`
  // у элемента с группами навыков (552-4), — а не строителя; `--skill` называет, какой из его агентов (навык карточки) её делает; `--dry`
  // печатает пробуждение и ничего не будит. ✗ Замер 2026-11-07: `task` всегда ставил «Build process:» — любая работа поднимала строителя
  // со всеми навыками строительства. «Закончил» рабочей сессии будит тебя с её отчётом (`lib/web4-items/jobs.cjs`, событие, не таймер).
  const work = has('--work')
  const dry = has('--dry')
  const skill = flag('--skill')
  const planOnly = has('--plan-only')
  const skip = new Set(rest.flatMap((w, i) => (['--work', '--dry', '--plan-only'].includes(w) ? [i] : ['--skill', '--lang', '--within', '--no-code'].includes(w) ? [i, i + 1] : [])))
  // 960: the task's term — when it passes with no «done» and no report, the node looks once and tells you what it sees (60 min by default)
  const within = flag('--within') ? Math.round(Number(String(flag('--within')).replace(/m(in)?$/, ''))) : null
  if (within !== null && !(within >= 1 && within <= 720)) fail('--within <minutes>: 1 to 720')
  const [id, ...words] = rest.filter((_, i) => !skip.has(i))
  // 694 (владелец 2026-11-08: «на каком языке ты отвечаешь на том языке должны отвечать элементы»): каждая задача несёт язык разговора
  // с человеком; `--lang <код>` его задаёт и запоминает (`lib/main-agent/talk-lang.cjs`), дверь `person-lang` пишет его элементу.
  const talk = require(join(ROOT, 'lib', 'main-agent', 'talk-lang.cjs'))
  const tl = talk.take(ROOT, flag('--lang'))
  if (tl.error) fail(tl.error)
  const langLine = tl.lang ? talk.line(tl.lang) : ''
  // 694-2 (замер 2026-11-08 18:08: строка пробуждения главного агента всё ещё говорила «английский»): `--lang` пишет язык и самому
  // главному агенту — его строка «Язык человека» берётся из той же записи.
  const tellLang = async (one) => {
    if (!tl.lang || dry) return
    for (const service of flag('--lang') ? [one, 'build'] : [one]) await core('/api/agents/person-lang', { method: 'POST', body: JSON.stringify({ service, lang: tl.lang }) }).catch(() => null)
  }
  const said = words.join(' ').trim()
  if (!id || !said) fail('task <id>[,<id>…] "<what the element agent must do>" [--work [--skill <skill id>]] [--lang <code>] [--dry]')
  // 681: одно поручение нескольким элементам — пачка (`<id>,<id>,…` с `--work`): каждый рабочий процесс делает своё, а тебя будит
  // ОДИН «закончил» — последнего, со строкой отчёта каждого (`lib/web4-items/jobs.cjs`). ✗ 2026-11-07: девять пробуждений «отчёта нет».
  const ids = id.split(',').map((x) => x.trim()).filter(Boolean)
  if (ids.length > 1) {
    if (!work) fail('several elements at once — only a job of their workers: add --work (a build task goes to one element at a time)')
    const unknown = ids.filter((x) => !registry().some((s) => s.id === x))
    if (unknown.length) fail(`no element ${unknown.join(', ')} in the registry`)
    const about = firstSentence(said, 300)
    const job = modes.withWord((skill !== null ? `skill ${skill} — ${said}` : said) + langLine + REPORT_LAST, 'work')
    const longJob = taskLimit.tooLong(job)
    if (longJob) fail(`===TASK_TOO_LONG=== ${ids.join(', ')}: ${longJob.reason}`)
    if (dry) { console.log(`===TASK_DRY=== batch of ${ids.length}: ${ids.join(', ')} — one wake when all are done`); process.exit(0) }
    const batch = jobs.openBatch(ids, { about, skill }, ROOT)
    const lines = []
    for (const one of ids) {
      if (skill !== null) {
        const d = selfAll().find((x) => x.id === one)
        if (![...(d?.ownSkills ?? []).map((k) => k.id), ...(d?.commonSkills ?? [])].includes(skill)) { jobs.dropFromBatch(batch, one, ROOT); lines.push(`${one}: no skill «${skill}» — left out`); continue }
      }
      const session = modes.hasGroups(itemDir(one)) ? modes.sessionKey(one, 'work') : one
      jobs.set(session, { about, skill, batch }, ROOT)
      await tellLang(one)
      const r = await core('/api/agents/wake', { method: 'POST', body: JSON.stringify({ service: one, text: job, from: 'main agent', about, reason: 'main-agent-job', supervised: supervision.byMain(one, ROOT) }) }).catch((e) => ({ body: { ok: false, reason: e.message } }))
      const b = r.body ?? {}
      if (!b.ok) { jobs.take(session, ROOT); jobs.dropFromBatch(batch, one, ROOT); lines.push(`${one}: NOT started — ${b.reason ?? r.status}`); continue }
      lines.push(`${one}: ${b.pending ? 'its person was asked in Telegram to turn its worker on' : b.already ? 'pasted into its live worker' : 'its worker woke with the job'}`)
    }
    console.log(`===TASK_BATCH_OK=== ${batch}: ${lines.length} element(s) — one wake when all are done, with every report in one text; do not poll them and answer the person once\n${lines.join('\n')}`)
    process.exit(0)
  }
  if (!registry().some((s) => s.id === id)) fail(`no element ${id} in the registry`)
  if (skill !== null && !work) fail('--skill names which of the element\'s agents does a job — use it with --work')
  // 999 (Roma, 2026-12-22, Telegram 3662–3665): every token of an element's agent is the main agent's to answer for — no build task leaves here
  // without an agreed plan. `--plan-only` asks for the plan itself; `--no-code "<why>"` is a task that touches no code (a check, a report, a
  // record) and says so to the agent; `--work` changes data only. ✗ That day: «install the street maps» went out as «code now» — $27, no map.
  const noCode = flag('--no-code')
  if (planOnly && (work || noCode !== null)) fail('--plan-only is a task of its own: no --work, no --no-code beside it')
  if (!work && !planOnly && noCode === null && !planGate.isMessage(said) && !planGate.ownApp(ROOT, id) && !planGate.planOf(ROOT, id)?.open) {
    const p = planGate.planOf(ROOT, id)
    fail(`===TASK_NO_PLAN=== ${id}: ${!p || p.state === 'none' ? 'no plan was agreed' : p.state === 'approved' ? 'the agreed plan\'s term ended' : `its plan is ${p.state}`} — nothing was sent. First: npm run task -- ${id} --plan-only "<the person's words, every agreed screen>" → npm run plan -- assess ${id} … → the person's «да» → npm run plan -- approve ${id} --said "…"`)
  }
  if (noCode !== null && noCode.trim().length < 10) fail('--no-code "<why this task needs no code>" — in words')
  let text = said
  if (planOnly) text = `${planGate.planOnly(planGate.folderOf(ROOT, id))}\n\n${said}`
  else if (noCode !== null) text = `NO CODE in this task (${noCode.trim()}): read, check, keep your records, report. It needs code after all — stop and send a plan (npm run ask-core -- "PLAN: …").\n\n${said}`
  else if (!work && !planGate.isMessage(said) && planGate.planOf(ROOT, id)?.open && !planGate.planOf(ROOT, id).byRelease) text = `AGREED PLAN (node step 999): build exactly it and nothing beside it; a step that turns out impossible, a screen left out or a new one — stop and tell the core before the code.\n\n${said}`
  if (skill !== null) {
    const d = selfAll().find((x) => x.id === id)
    const own = (d?.ownSkills ?? []).map((k) => k.id)
    const shared = d?.commonSkills ?? []
    if (!skill || ![...own, ...shared].includes(skill)) fail(`${id} has no skill «${skill}» — its own: ${own.join(', ') || 'none'}; the shared frame: ${shared.join(', ') || 'none'} (npm run card -- ${id})`)
    text = `skill ${skill} — ${said}`
  }
  const grouped = modes.hasGroups(itemDir(id))
  const session = work && grouped ? modes.sessionKey(id, 'work') : id
  // 695 (владелец 2026-11-08: «по какой причине элементов не отчитался завершение работы тебе … Есть ли у тебя … техническая возможность
  // … смотреть завершена ли работа которую ты отправил?»): задача на сборку будит главного агента своим «закончил», только если он
  // ведёт элемент; шаг 2 навыка ask-element (`supervise … --max 1`) держался на памяти модели и был пропущен — root и s8y6x отчитались
  // (reply-core), а «закончил» ушёл архитектору. Теперь задача сама ставит один цикл надзора, если его нет; после цикла узел его снимает.
  // Не опрос: событие «закончил» (§6 — ни таймеров, ни опросов без слова архитектора).
  // 980: judged before anything is written down: a refused task leaves no supervision, no job and no plan behind it.
  const whole = modes.withWord(work ? text + langLine + REPORT_LAST : text + langLine, work ? 'work' : 'build')
  const longTask = taskLimit.tooLong(whole)
  if (longTask) fail(`===TASK_TOO_LONG=== ${id}: ${longTask.reason}`)
  if (!work && !dry && !supervision.byMain(id, ROOT)) supervision.set(id, 'main', { max: 1, root: ROOT })
  const body = { service: id, text: whole, from: 'main agent', about: firstSentence(said, 300), reason: work ? 'main-agent-job' : 'main-agent-task', supervised: supervision.byMain(id, ROOT), ...(within ? { within } : {}) }
  if (dry) {
    console.log(`===TASK_DRY=== ${id} → session ${session}${work && !grouped ? ' (this element has no skill groups: one session, the job goes into it with its word)' : ''}\n${body.text}`)
    process.exit(0)
  }
  if (work) jobs.set(session, { about: body.about, skill }, ROOT)
  await tellLang(id)
  const r = await core('/api/agents/wake', { method: 'POST', body: JSON.stringify(body) }).catch((e) => { if (work) jobs.take(session, ROOT); fail(`the core did not answer: ${e.message}`) })
  const b = r.body ?? {}
  if (!b.ok && work) jobs.take(session, ROOT)
  // 548-20: кто включил агента — запись, а не память сессии: «закончил» будит главного агента в НОВОЙ сессии, и та не знала,
  // включала ли она элемент сама (✗ живой круг 2026-10-20: template остался включённым). `state` печатает, `close` стирает.
  // 670-2: рабочая сессия закрывается сама своим «закончил» (552-4) — её не отмечаем.
  if (b.ok && !b.pending && !work) markWoken(id, !b.already)
  if (b.ok && planOnly) planGate.ask(ROOT, id, said)
  const its = work ? `its worker (${session})` : 'its agent'
  console.log(b.ok ? (b.pending ? `===TASK_OK=== ${id}: asked its person in Telegram to turn ${work ? 'its worker' : 'the agent'} on` : b.already ? `===TASK_OK=== ${id}: queued for the live session ${session} — the node pastes it when its screen is free (its folder question answered for you), and in 3 minutes tells you with ⟦node · not-started⟧ if it did not start (736)` : `===TASK_OK=== ${id}: ${its} woke with the ${work ? 'job' : 'task'}${work ? ' — its «done» wakes you with its report (npm run state)' : ''}`) : `===TASK_FAIL=== ${id}: ${b.reason ?? r.status}${b.freeMb ? ` (free ${b.freeMb} MB, needs ${b.perSessionMb} MB — try later)` : ''}`)
  // core step 1000 (Roma 3792: «Проверяй всегда …»): the task goes to a session that is not on the node's mode of building — said at once
  const buildMode = require('../lib/agent-kit/build-mode.cjs')
  const slow = b.ok && b.already && !work ? buildMode.behind(ROOT, id, { hasBuilder: require('../lib/agent-kit/builder.cjs').knows(itemDir(id)) }) : null
  if (slow) console.log(`🔴 ${id} works on ${slow.model} ${slow.effort}, below the node's mode of building (npm run session -- build-effort): npm run session -- model opus ${id} --effort ${buildMode.read(ROOT).effort} — its conversation goes on`)
  process.exit(b.ok ? 0 : 1)
}

// 571-6 (владелец 2026-10-30, дословно: «право управлять разбором находится у главного агента … ответ главному агенту должен запустить
// разбор внутри того же элемента»; «причина разбора это в меньшей степени высокий расход токенов а в большей степени то что пользователь
// может быть недоволен результатом … каждый раз когда я тебе говорю сделать а ты делаешь а ну добавляешь туда б»; «только по моему
// слову»): разбор элемента — только по слову человека. Слова недовольства — первая причина, расход последней сессии элемента — вторая
// (571-5: запросы, новые токены, из кэша, выход — из его журнала, без модели). Предложения элемент присылает `npm run reply-core`, ты
// передаёшь их человеку; правки — только после его «да», тем же путём (`npm run task`).
if (cmd === 'review') {
  const [id, ...words] = rest
  const said = words.filter((w) => w !== '--dry').join(' ').trim()
  if (!id || !said) fail('review <id> "<the person\'s words: what the element does that they do not want>"')
  const e = registry().find((s) => s.id === id || addressOf(s.id) === id)
  if (!e) fail(`no element ${id} in the registry`)
  let cost = 'not measured (no session journal of this element)'
  const folder = itemDir(e.id)
  const dir = folder ? journalDir(folder, e?.id ?? null) : null
  const last = dir && existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.jsonl')).map((f) => ({ f, t: statSync(join(dir, f)).mtimeMs })).sort((a, b) => b.t - a.t)[0] : null
  if (last) {
    // Один ответ модели пишется в журнал несколькими строками с тем же message.id — считается один раз.
    const seen = new Map()
    for (const line of readFileSync(join(dir, last.f), 'utf8').split('\n')) {
      try { const row = JSON.parse(line); if (row?.type === 'assistant' && row.message?.usage && row.message.id) seen.set(row.message.id, row.message.usage) } catch { /* строка не JSON */ }
    }
    const sum = (k) => [...seen.values()].reduce((a, u) => a + (u[k] ?? 0), 0)
    const n = (x) => x.toLocaleString('en-US').replace(/,/g, ' ')
    cost = `${seen.size} requests, ${n(sum('input_tokens') + sum('cache_creation_input_tokens'))} new tokens, ${n(sum('cache_read_input_tokens'))} from cache, ${n(sum('output_tokens'))} output (session ${last.f.slice(0, 8)})`
  }
  const text = `Build process: review (разбор). The person is not happy with how you do the work; their words, passed on by the node's main agent: «${said}». Run skill self-review. First reason — these words: what you keep doing that they do not want, and what to change so you do only what they ask. Second reason — the cost of your last session: ${cost}. Propose at most three changes to your skills or instruction and change nothing before the person's «yes»; send the proposals to the main agent: npm run reply-core -- "<the proposals, one line each>". The main agent brings you the answer.`
  // `--dry` — показать поручение, ничего не включая и не меняя надзор (прибор и предпросмотр).
  if (has('--dry')) { console.log(`===REVIEW_DRY=== ${e.id}\n${modes.withWord(text, 'build')}`); process.exit(0) }
  // Согласие человека — его слово «разбор» тебе (548-20: ядро включает элемент без нажатий в Telegram). Надзор на один цикл: элемент
  // включается без вопроса, а его «закончил» будит тебя с предложениями. Под надзором уже — надзор не трогается.
  if (!supervision.byMain(e.id, ROOT)) supervision.set(e.id, 'main', { max: 1, root: ROOT })
  const r = await core('/api/agents/wake', { method: 'POST', body: JSON.stringify({ service: e.id, text: modes.withWord(text, 'build'), from: 'main agent', about: firstSentence(`Review: ${said}`, 300), reason: 'main-agent-review', supervised: true }) }).catch((err) => fail(`the core did not answer: ${err.message}`))
  const b = r.body ?? {}
  if (b.ok && !b.pending) markWoken(e.id, !b.already)
  console.log(b.ok
    ? `===REVIEW_OK=== ${e.id}: ${b.pending ? 'asked its person in Telegram to turn the agent on' : b.already ? 'pasted into its live session' : 'its agent woke with the review'} · its last session: ${cost}. Its proposals come back to you (npm run state -- ${e.id}, «Report to you»): pass them to the person and bring the answer back with npm run task.`
    : `===REVIEW_FAIL=== ${e.id}: ${b.reason ?? r.status}`)
  process.exit(b.ok ? 0 : 1)
}

// 1002 (Roma 3855): the elements' words that came while the main agent was off, printed once and short — the newest 30; the person has all of
// them in the Pult already («Элементы пишут»), so nothing here is for sending on (skill answer-element).
if (cmd === 'words') {
  const W = require(join(ROOT, 'lib', 'node', 'element-words.cjs'))
  const list = W.unheard(ROOT)
  if (!list.length) { console.log('===WORDS_NONE=== no element spoke while you were off'); process.exit(0) }
  if (list.length > 30) console.log(`(${list.length - 30} older ones stand in the Pult)`)
  for (const n of list.slice(-30)) console.log(`${n.at.slice(0, 16)}Z · ${n.who ?? n.from} (${n.from}): «${n.text.length > 500 ? `${n.text.slice(0, 500)}…` : n.text}»`)
  W.heard(ROOT, list.at(-1).at)
  console.log(`===WORDS_OK=== ${list.length} — judge them, never send them on (skill answer-element)`)
  process.exit(0)
}

// 589-2: запросы возможности (`lib/web4-items/needs.mjs`, навык handle-need). Список — не больше пяти открытых: стоимость пробуждения
// не растёт с узлом (548-14). Слова запроса — данные в «».
if (cmd === 'needs') {
  const N = await import('../lib/web4-items/needs.mjs')
  const [sub, id] = rest
  // 589-3 (✗ живой прогон 2026-10-24 19:13Z): Git Bash подменяет аргумент «/api/x» на «C:/Program Files/Git/api/x», когда зовёт программу
  // Windows (подмена путей MSYS), — в запись легла чужая дверь. Путь двери всегда от корня сайта: приставку корня Git срезаем.
  const door = (() => {
    const v = flag('--door')
    const m = typeof v === 'string' ? v.replace(/\\/g, '/').match(/^[A-Za-z]:\/(?:[^/]+\/)*?(?:Git|msys64|msys2)(\/.+)$/i) : null
    return m ? m[1] : v
  })()
  const line = (r) => `${r.id} · ${r.from} · ${r.stage}${r.owner ? ` · owner ${r.owner}` : ''}${r.skill ? ` · ${r.skill}` : ''} · «${r.need.slice(0, 90)}»`
  if (!sub || sub === 'list') {
    const open = N.listNeeds(ROOT, { open: true, limit: 5 })
    console.log(open.length ? open.map(line).join('\n') : 'no open needs')
    process.exit(0)
  }
  if (sub === 'show') {
    const r = N.readNeed(ROOT, id) ?? fail(`no need ${id}`)
    console.log(line(r))
    if (r.use) console.log(`what for: «${r.use}»`)
    console.log(r.history.map((h) => `  ${h.at.slice(0, 16)} ${h.stage}${h.note ? ` — ${h.note}` : ''}`).join('\n'))
    process.exit(0)
  }
  if (sub === 'answer') {
    const stage = ['found', 'missing', 'approved', 'building', 'ready', 'told', 'declined'].find((s) => has(`--${s}`)) ?? fail('answer <id> --found|--missing|--approved|--building|--ready|--told|--declined [--owner <id|new>] [--skill <id>] [--door <path>] [--note "…"]')
    const owner = stage === 'found' ? flag('--found') : flag('--owner')
    try {
      const r = N.setStage(ROOT, id, stage, { owner: owner ?? undefined, skill: flag('--skill') ?? undefined, door: door ?? undefined }, flag('--note') ?? '')
      console.log(`===NEED_OK=== ${line(r)}`)
    } catch (e) { fail(e.message) }
    process.exit(0)
  }
  if (sub === 'verify') {
    // «Готово» — только когда визитка владельца называет возможность: навык или дверь (589-4). Иначе — «не построено».
    if (flag('--skill') || door) N.setFields(ROOT, id, { skill: flag('--skill') ?? undefined, door: door ?? undefined }, 'from the report of the owner')
    const r = N.readNeed(ROOT, id) ?? fail(`no need ${id}`)
    const dir = r.owner ? itemDir(r.owner) : null
    if (!dir) fail(`${id}: no owner element folder (owner: ${r.owner ?? 'none'})`)
    const card = readJson(join(dir, 'OWN-SERVICE-PROPS', 'A2A-CARD.json'), {})
    const ext = (card.capabilities?.extensions ?? []).find((e) => String(e?.uri).includes('/a2a/ext/node/'))?.params ?? {}
    const skillOk = r.skill && (card.skills ?? []).some((s) => s?.id === r.skill)
    const doorOk = r.door && (ext.doors ?? []).some((d) => d?.path === r.door)
    if (!skillOk && !doorOk) { console.log(`===NEED_NOT_BUILT=== ${r.owner}'s card names neither skill «${r.skill ?? '—'}» nor door «${r.door ?? '—'}»`); process.exit(1) }
    if (r.stage === 'building') N.setStage(ROOT, id, 'ready', {}, `the card of ${r.owner} names ${skillOk ? `skill ${r.skill}` : `door ${r.door}`}`)
    console.log(`===NEED_VERIFIED=== ${r.owner}: ${skillOk ? `skill ${r.skill}` : ''}${skillOk && doorOk ? ' · ' : ''}${doorOk ? `door ${r.door}` : ''}`)
    process.exit(0)
  }
  fail('needs [list] · show <id> · answer <id> … · verify <id> [--skill <id>] [--door <path>]')
}

// 686-4 (владелец 2026-11-08: «у нас 1000 компонентов в 565-м компоненте у нас на полпути закончились токены как ты об этом узнаешь? … Ты
// ответишь Рома доброе утро всё в порядке»): ГДЕ СТОИТ РАЗРАБОТКА — без модели и без пробуждения. Две записи каждого элемента: модель
// пишет шаг (`development-docs/current-step.md`, «Active step»), код пишет пульс (`data/services/<id>/pulse.json`, 686-2: как кончился
// последний ход). Расхождение — первым: «оборван лимитом», «обрезан посреди хода». `--since <часы>` (по умолчанию 12) — что было за это
// время; остальные — одной строкой «тихо». Ниже — остаток лимита каждого входа (`data/node/limits/`, строка состояния).
if (cmd === 'where') {
  const hours = Number(flag('--since')) || 12
  const since = Date.now() - hours * 3600_000
  let live = new Set()
  try {
    const a = await core('/api/node/attention')
    live = new Set((a?.body?.terminals ?? []).map((t) => t.id))
  } catch { /* ядро не ответило — живые сессии неизвестны */ }
  const hhmm = (iso) => new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  const loud = []
  const quiet = []
  for (const e of registry()) {
    const dir = itemDir(e.id)
    // 686-3: первым — фрагмент паспорта `development`, который агент элемента пишет кодом (`npm run development`) на каждом событии
    // шага; вторым — строка «Active step» его `current-step.md` (элемент без фрагмента — до выпуска шаблонов 686-3).
    // 686-8: элемент в реестре без папки (посреди удаления, не поставлен) не роняет сводку — у него просто нет записи шага.
    const dev = dir ? readJson(join(dir, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), null)?.development ?? null : null
    let step = ''
    if (dev?.current) step = `шаг ${dev.current} (${dev.state})${dev.next ? `, дальше: ${dev.next}` : ''}`
    else if (dir) try {
      const head = readFileSync(join(elementTree.docsDir(dir), 'current-step.md'), 'utf8')
      step = (/\*\*Active step:\*\*\s*([^\n]+)/.exec(head)?.[1] ?? '').trim()
    } catch { /* у элемента нет записи шага */ }
    // 686-8 (замер 2026-11-08 17:11 на узле владельца: root закончил шаг в 16:21, человек выключил его — последним событием стало
    // `session-end`, и сводка назвала root «тихо»; так же пропал ход, обрезанный закрытием сессии). Смотрится последнее событие ХОДА:
    // закрытие сессии за ним не прячет ни законченный ход, ни обрезанный.
    const hist = readJson(join(ROOT, 'data', 'services', e.id, 'pulse.json'), null)?.history ?? []
    const pulse = hist.find((h) => h.event !== 'session-end') ?? null
    const lastEnd = hist.find((h) => h.event === 'turn-end' && Date.parse(h.at) >= since) ?? null
    const closedAfter = Boolean(pulse && hist[0] && hist[0].event === 'session-end' && hist[0] !== pulse)
    const fresh = pulse && Date.parse(pulse.at) >= since
    const name = `${e.id}${step ? ` — ${firstSentence(step, 90)}` : ''}`
    // Записи расходятся — модель писала «строю», а ход оборван или обрезан: только этот элемент спрашивают, быстрым навыком агента
    // (навык назван в тексте: `--skill` у `task` — навык A2A-карточки, не агента).
    const ask = `; спросить: npm run task -- ${e.id} "skill answer-the-leader — where does development stand?" --work`
    const midStep = ['building', 'checking', 'planning'].includes(dev?.state)
    // 960: how long the cut has stood and how many times the node continued it (`lib/agent-kit/turn-cut.cjs`, its count in the element's space)
    const cutTries = (readJson(join(ROOT, 'data', 'services', e.id, 'turn-cut.json'), null)?.tries ?? []).filter((x) => Date.now() - Date.parse(x) < 3_600_000).length
    const cutStood = pulse?.event === 'turn-error' ? Math.max(0, Math.round((Date.now() - Date.parse(pulse.at)) / 60_000)) : 0
    if (pulse?.event === 'turn-error') loud.push(`⛔ ${name}: ход оборван (${pulse.error}) в ${hhmm(pulse.at)}, стоит ${cutStood} мин, продолжен узлом ${cutTries} раз${pulse.details ? ` — ${firstSentence(pulse.details, 80)}` : ''}${pulse.last ? `; последнее: «${firstSentence(pulse.last, 80)}»` : ''}${midStep ? ask : ''}`)
    // 686-9 (замер 2026-11-08 18:08: s8y6x отчитался в 16:15:29, узел закрыл его по его же «закончил», хук конца хода не успел — сводка
    // сказала «обрезан»): отчёт ядру (`reply-core` → `data/services/<id>/core-report.json`) после начала хода — ход закончен.
    else if (pulse?.event === 'turn-start' && !live.has(e.id) && (() => { const r = readJson(join(ROOT, 'data', 'services', e.id, 'core-report.json'), null); return r && Date.parse(r.at) >= Date.parse(pulse.at) })()) {
      const r = readJson(join(ROOT, 'data', 'services', e.id, 'core-report.json'), null)
      loud.push(`✅ ${name}: отчитался в ${hhmm(r.at)} — «${firstSentence(r.text, 80)}»`)
    }
    else if (pulse?.event === 'turn-start' && !live.has(e.id)) loud.push(`✂️ ${name}: ход начат в ${hhmm(pulse.at)} и не закончен — ${closedAfter ? 'сессию закрыли посреди хода' : 'сессии нет: обрезан (сборка, сон, сбой)'}${lastEnd ? `; последний законченный ход — ${hhmm(lastEnd.at)}${lastEnd.last ? ` «${firstSentence(lastEnd.last, 60)}»` : ''}` : ''}${midStep ? ask : ''}`)
    else if (fresh && pulse.event === 'turn-end') loud.push(`✅ ${name}: ход закончен в ${hhmm(pulse.at)}${pulse.last ? ` — «${firstSentence(pulse.last, 80)}»` : ''}`)
    else if (live.has(e.id)) loud.push(`▶️ ${name}: сессия идёт`)
    else quiet.push(e.id)
  }
  console.log(`Где стоит разработка (за ${hours} ч):`)
  for (const l of loud) console.log(`- ${l}`)
  if (quiet.length) console.log(`- тихо: ${quiet.length} (${quiet.slice(0, 12).join(', ')}${quiet.length > 12 ? ' …' : ''})`)
  const limDir = join(ROOT, 'data', 'node', 'limits')
  const lims = existsSync(limDir) ? readdirSync(limDir).filter((f) => f.endsWith('.json')).map((f) => readJson(join(limDir, f), null)).filter(Boolean) : []
  for (const l of lims) {
    const w = (x, n) => (x ? `${n} ${x.used} %${x.resetsAt ? ` (сброс ${new Date(x.resetsAt).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })})` : ''}` : null)
    console.log(`Лимит ${l.login === 'node' ? 'подписки узла' : `своей подписки ${l.element}`}: ${[w(l.fiveHour, '5 ч'), w(l.sevenDay, '7 дн')].filter(Boolean).join(' · ')} — замер ${hhmm(l.at)}`)
  }
  // core step 1000 (Roma 3792: «Проверяй всегда чтобы все элементы оставались на этом режиме»): the mode of building and who is not on it
  const buildMode = require('../lib/agent-kit/build-mode.cjs')
  const held = buildMode.read(ROOT)
  if (held) {
    const knows = require('../lib/agent-kit/builder.cjs').knows
    const late = registry().filter((e) => live.has(e.id)).flatMap((e) => { const b = buildMode.behind(ROOT, e.id, { mode: held, hasBuilder: knows(itemDir(e.id)) }); return b ? [`${e.id} (${b.model} ${b.effort})`] : [] })
    console.log(`Режим стройки: Opus ${held.effort} до конца ${held.day} — «${firstSentence(held.said, 90)}»${late.length ? `. 🔴 Не на нём: ${late.join(', ')} — npm run session -- model opus <id> --effort ${held.effort}` : '. Живые сессии стройки на нём'}`)
  }
  if (!lims.length) console.log('Лимит подписки: ещё не замерен — его пишет строка состояния сессий узла после обновления (686-2)')
  // 697-3: часы элементов одной строкой — сколько записей и что не сработало за последний час (подробно — npm run clocks).
  try {
    const clk = require(join(ROOT, 'lib', 'web4-items', 'all-clocks.cjs'))
    const n = clk.elementClocks(ROOT).reduce((s, c) => s + c.plan.schedules.length, 0)
    const miss = clk.missed(ROOT)
    if (n) console.log(`Часы элементов: записей ${n}${miss.length ? `, не сработали за час: ${miss.length} — npm run clocks` : ', пропусков за час нет'}`)
  } catch { /* часы не прочитаны — сводка идёт дальше */ }
  const loans = require(join(ROOT, 'lib', 'agent-kit', 'lending.cjs')).active(ROOT)
  if (loans.length) console.log(`В долг на подписке узла: ${loans.map((r) => `${r.element} (${r.cost} %)`).join(', ')} — npm run lend`)
  // 726-5: деньги одной-двумя строками — красное сегодня по журналу и одно предложение сверить балансы (владелец 2026-11-11: «ты можешь
  // углубиться в этот ответ и предложить пользователю … свериться с тем какое состояние баланса»).
  for (const l of moneyRed()) console.log(`💸 ${l}`)
  console.log('Деньги: предложи человеку сверить балансы — npm run money -- --balances (несколько HTTP-вызовов, без модели, бесплатно); за что ушли — npm run money')
  process.exit(0)
}

// 726-5: красные строки денег сегодня (lib/money-day.cjs `redLines`) словами человека; журнал — ядра, без сети.
function moneyRed() {
  try {
    const money = require(join(ROOT, 'lib', 'money-day.cjs'))
    const t = (iso) => (iso ? new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : '')
    const billing = (s) => money.PROBES[s]?.billing ?? ''
    return money.redLines(ROOT, (b) => b.state === 'refusing'
      ? `${b.service}: поставщик отказывает из-за денег с ${t(b.at)}${billing(b.service) ? ` — пополнить: ${billing(b.service)}` : ''}; подробно — npm run money`
      : b.state === 'crossed'
        ? `${b.service}: бюджет дня (${b.budget} вызовов) исчерпан в ${t(b.at)}; вызовов сегодня ${b.calls}`
        : `${b.service}: при таком темпе бюджет дня (${b.budget} вызовов) кончится в ${t(b.at)}; вызовов сегодня ${b.calls}`)
  } catch { return [] }
}

// 686-6 (владелец 2026-11-08: «переключить его на свою подписку для завершения этой работы и вернуть обратно его подписку после завершения
// работы … сохранится хотя бы15%»; CLAUDE.md §1): ОДАЛЖИВАНИЕ. Элементу на своей подписке (689), которому её не хватило закончить работу, —
// следующая его сессия на подписке узла, только пока прогноз (израсходовано узлом + обещано всем текущим долгам + цена этой работы) оставляет
// тебе 15 %. Цену в процентах окна называешь ты сам (`--cost`, по умолчанию 20) — по своему рассуждению. Возврат — сам в конце его сессии
// (хук пульса) или `--return`; ниже 15 % — пауза сама: его следующая сессия снова на своей подписке. Логика — `lib/agent-kit/lending.cjs`.
if (cmd === 'lend') {
  const lending = require(join(ROOT, 'lib', 'agent-kit', 'lending.cjs'))
  const [id] = rest.filter((a, i) => !a.startsWith('--') && !(i > 0 && ['--cost', '--reason'].includes(rest[i - 1])))
  if (!id) {
    const list = lending.active(ROOT)
    const f = lending.forecast(ROOT, 0)
    console.log(f.now === undefined ? `Лимит подписки узла: ${f.why}` : `Подписка узла: израсходовано ${f.now} %, обещано в долг ${f.owed} % — останется тебе ${Math.round(f.keep)} % (порог ${lending.KEEP} %)`)
    for (const r of list) console.log(`- ${r.element}: в долг с ${new Date(r.since).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}, цена ${r.cost} % — ${r.reason}`)
    if (!list.length) console.log('Долгов нет.')
    if (list.length && !lending.nodeHasRoom(ROOT)) console.log(`⏸ У узла меньше ${lending.KEEP} %: долги на паузе — следующие сессии этих элементов идут на их своей подписке.`)
    process.exit(0)
  }
  if (!registry().some((s) => s.id === id)) fail(`no element ${id} in the registry`)
  if (has('--return')) {
    const r = lending.giveBack(ROOT, id, 'returned by the leader')
    if (!r.ok) fail(r.why)
    console.log(`===LEND_RETURNED=== ${id}: снова на своей подписке со следующей сессии${r.nodeUsed !== null ? `; узел сейчас ${r.nodeUsed} % (был ${r.rec.nodeUsedAtStart} %)` : ''}`)
    process.exit(0)
  }
  if (!existsSync(join(ROOT, 'data', 'services', id, 'claude'))) fail(`${id} already runs on the node's subscription — nothing to lend (689: no own Claude Code folder)`)
  const cost = Number(flag('--cost') ?? 20)
  if (!(cost > 0 && cost <= 85)) fail('--cost: the share of the node\'s window this job will take, 1–85 %')
  const reason = flag('--reason')
  if (!reason) fail('--reason "<which work it must finish, and why its own subscription cannot>"')
  const r = lending.lend(ROOT, id, { cost, reason })
  if (!r.ok) fail(r.why)
  console.log(`===LEND_OK=== ${id}: следующая его сессия — на подписке узла; прогноз оставляет тебе ${Math.round(r.forecast.keep)} %`)
  console.log(`Живая сессия на своей подписке сама не переключится: npm run close -- ${id}, затем npm run task -- ${id} "<работа>"${''}. Конец той сессии вернёт долг сам.`)
  process.exit(0)
}

// 694-2: язык разговора главного агента с человеком — показать или задать без задачи элементу: `lang` · `lang <код>`. Пишет запись
// разговора (`data/main-agent/talk-lang.json`) и язык самого главного агента дверью `person-lang` (ключ узла — у `core`).
if (cmd === 'lang') {
  const talk = require(join(ROOT, 'lib', 'main-agent', 'talk-lang.cjs'))
  const [code] = rest
  if (!code) { const l = talk.get(ROOT); console.log(l ? `the person's language: ${talk.name(l)} (${l})` : 'no language recorded yet — npm run lang -- <code>'); process.exit(0) }
  const tl = talk.take(ROOT, code)
  if (tl.error) fail(tl.error)
  const r = await core('/api/agents/person-lang', { method: 'POST', body: JSON.stringify({ service: 'build', lang: tl.lang }) }).catch((e) => ({ body: { ok: false, error: e.message } }))
  if (!r.body?.ok) fail(`the core did not take it: ${r.body?.error ?? r.status}`)
  console.log(`===LANG_OK=== ${talk.name(tl.lang)} (${tl.lang}) — for you and for every element you wake or task from now on`)
  process.exit(0)
}

// 697-3 (владелец 2026-11-08: «контроль за их Krohn событиями … один из элементов должен каждое утро напоминать сделать зарядку а другой
// … парсинг новостных каналов»): ЧАСЫ ВСЕХ ЭЛЕМЕНТОВ — кодом, без модели и без пробуждения: записи на сегодня и ближайшая, что не
// сработало за последний час и почему. Записи живут в элементах, ядро их только читает (`lib/web4-items/all-clocks.cjs`).
if (cmd === 'clocks') {
  const clocks = require(join(ROOT, 'lib', 'web4-items', 'all-clocks.cjs'))
  const now = new Date()
  const list = clocks.elementClocks(ROOT)
  if (!list.length) { console.log('Часы элементов: ни у одного элемента нет своих записей (заготовки шаблонов не в счёт).'); process.exit(0) }
  // 1036-8: «сегодня» — день архитектора; час записи — по часам человека её элемента, и его, если они другие
  const moment = require(join(ROOT, 'lib', 'node', 'moment.cjs')), wall = clocks.architectsWall(ROOT)
  const endOfDay = new Date(moment.momentAt(moment.dayOn(moment.wallAt(now.getTime(), wall).start, 1), '00:00', wall) - moment.MINUTE)
  const miss = clocks.missed(ROOT, now)
  for (const c of list) {
    const state = c.automationOff ? ' · автоматизация выключена' : c.sleep === 'off' ? ' · выключен' : c.sleep === 'by-rule' ? ' · спит (разбудится к записи)' : ''
    const today = clocks.dueBetween(c.plan, now, endOfDay).map((d) => `${clocks.hourSaid(ROOT, d.at, c.plan.wall)} «${d.schedule.name || d.schedule.message || d.schedule.event}»`)
    console.log(`- ${c.name} (${c.id})${state}: записей ${c.plan.schedules.length}${today.length ? `; сегодня ещё: ${today.join(', ')}` : ''}`)
    for (const m of miss.filter((x) => x.clock.id === c.id)) console.log(`  ⚠️ ${clocks.hourSaid(ROOT, m.at, c.plan.wall)} «${m.schedule.name || m.schedule.message || m.schedule.event}» не сработала: ${clocks.reasonOf(c, 'ru')}`)
  }
  console.log(`Холст: http://localhost:${readJson(join(ROOT, 'logs', 'runtime.json'), {})?.port ?? 24680}/ru/build/automation/cron`)
  process.exit(0)
}

if (cmd === 'state') {
  const [id] = rest
  if (!id) fail('state <id>')
  const dir = itemDir(id)
  if (!dir) fail(`no folder of element ${id}`)
  const role = roles()[id]
  const docs = elementTree.docsDir(dir)
  const step = existsSync(join(docs, 'current-step.md')) ? readFileSync(join(docs, 'current-step.md'), 'utf8').split(/\r?\n/).slice(0, 60).join('\n') : `(no current-step.md in ${elementTree.docsOf(dir)}/)`
  const intake = existsSync(join(docs, 'pre-steps')) ? readdirSync(join(docs, 'pre-steps')).filter((f) => /^\d\d-\d\d-\d{4}_/.test(f)) : []
  const git = spawnSync('git', ['-C', dir, 'log', '--oneline', '-5'], { encoding: 'utf8', windowsHide: true })
  const sup = supervision.read(ROOT).elements[id]
  console.log(`Element ${id} (${addressOf(id)}) — role: ${role ?? 'none'}`)
  // 849-1: measured now, before the element's own words below — where its documents say otherwise, they are stale.
  console.log(`${await githubOf(id, dir)} Where current-step.md below says otherwise about GitHub, it is stale.`)
  console.log(`Led by: ${sup?.active ? (sup.by === 'main' ? `the main agent, cycle ${sup.cycles ?? 0} of ${sup.max}` : 'the architect') : 'the architect (no supervision record)'} · reach: ${reachOf(id)}`)
  console.log(`Intake: ${intake.length ? intake.join(', ') : 'empty'}`)
  // 548-20: результат проверки, которую ты поручил, — элемент сохраняет его `npm run reply-core` в своих данных.
  const report = readJson(join(ROOT, 'data', 'services', id, 'core-report.json'), null)
  console.log(`Report to you (npm run reply-core): ${report?.text ? `«${report.text}» (${report.at})` : 'none'}`)
  // 589-4 (✗ живой круг 2026-10-24 20:20Z): строитель закончил запрос, главный агент по тексту надзора выключил его и закрылся — запрос
  // остался «building», просивший и архитектор не узнали. Открытый запрос этого элемента в стадии building — первым делом.
  const { listNeeds } = await import('../lib/web4-items/needs.mjs')
  for (const n of listNeeds(ROOT, { open: true, limit: 20 }).filter((x) => x.owner === id && x.stage === 'building')) {
    console.log(`BEFORE YOU CLOSE: this element builds ${n.id} for ${n.from} («${n.need.slice(0, 90)}») — skill handle-need, section 3: npm run needs -- verify ${n.id} --skill <skill> --door <path> (from the report), tell ${n.from} and the architect, then close.`)
  }
  const woken = readJson(WOKEN, {})[id]
  console.log(`Turned on by you: ${woken ? `yes (${woken}) — turn it off when its job is done: npm run close -- ${id}` : 'no — leave it running'}`)
  console.log(`Last commits:\n${(git.stdout || '(none)').trim()}`)
  console.log(`current-step.md (first 60 lines):\n${step}`)
  process.exit(0)
}

if (cmd === 'create') {
  const role = (flag('--role') ?? '').trim()
  const briefFile = flag('--brief-file')
  const brief = (briefFile ? (existsSync(briefFile) ? readFileSync(briefFile, 'utf8') : fail(`no file ${briefFile}`)) : flag('--brief') ?? '').trim()
  const by = flag('--supervise') ?? 'architect'
  // 804-2 (the owner, 2026-11-19: one question at an element's birth instead of the node's type): `--app project|own` — part of the
  // project or an app of its own, the person's answer, fixed for good; `--look` is its older name. 706-2: `--look-like <id>` — a
  // sibling's look (its brief, fonts and colours taken into the core); that is an app of its own. A native element is part of the project.
  const lookLike = flag('--look-like')
  const asked = flag('--app') ?? flag('--look')
  const look = lookLike ? 'own' : has('--native') ? 'project' : asked
  if (look !== 'own' && look !== 'project') fail('--app project|own — ask the person first: «Чем будет этот элемент? Частью вашего проекта (те же люди и вход, облик и настройки из CONFIG) или самостоятельным приложением (свои люди и учётные записи, свой облик и настройки; выбирается один раз)»')
  if (lookLike && asked === 'project') fail('--look-like gives the element a look of its own, so it is an app of its own: drop --app project')
  // 683 (разбор экзамена D5): рождение — подшаг шага ядра; нет имени элемента в `current-steps.md` — предупреждение, не отказ.
  { const nm = (flag('--name') ?? '').trim(); let steps = ''; try { steps = readFileSync(join(ROOT, 'development-docs', 'development-steps', 'current-steps.md'), 'utf8') } catch { /* нет записей */ }
    if (nm && !steps.toLocaleLowerCase().includes(nm.toLocaleLowerCase())) console.log(`note: «${nm}» is not in current-steps.md — a birth is a substep of a core step: write the person's decision and this substep there (skill use-development-steps)`) }
  // 682: имя обязательно — без него меню и шапка покажут случайный адрес; описание паспорта — `--describe`, нет — роль.
  if (role && brief && !(flag('--name') ?? '').trim()) fail('--name "<the name people see in the menu>" is required: without it the menu, the header and the drawer show a random address (node step 682)')
  // 701-2: the starting vector — what the element is for and how it is built — goes into its section 11 at birth; checked before the draft.
  const vectorFile = flag('--vector-file')
  if (role && brief && !vectorFile) fail('--vector-file <path> is required: the starting vector the core writes into the element\'s section 11 «From the core» at birth (core step 701) — its form: skill create-element')
  if (vectorFile) {
    if (!existsSync(vectorFile)) fail(`no file ${vectorFile}`)
    const v = readFileSync(vectorFile, 'utf8').replace(/\r\n/g, '\n').trim()
    // 735: the vector lands in the element's CLAUDE.md, whose guard (check:dev-docs) refuses Cyrillic outside quotes — refused here, before
    // a birth that would fail at its install (2026-11-12, «Хранилище картинок»).
    if (/[А-Яа-яЁё]/.test(v.replace(/«[^»]*»/g, ''))) fail('--vector-file is written in English (the element\'s instruction is English; the person\'s words only inside «»)')
    if (!v || v.split('\n').length > 40 || v.length > 4000) fail(`--vector-file: 1–40 lines and up to 4000 characters (now ${v.split('\n').length} lines, ${v.length} characters) — it is loaded into every session of the element`)
  }
  // 736 (the owner, 2026-11-13: «при создании нового элемента ты опишешь все что тебе ясно об этом элементе в продуктовом Quiz. Создашь
  // первый шаг которому будет описано что разработка проекта начинается с анализа существующего продуктового Quiz»): the main agent's
  // draft of the element's product quiz (`development-docs/product/quiz.json`, the form of the element's skill product-quiz) — read and
  // checked BEFORE the birth; the birth writes it with step 1 «analyse the product quiz». ✗ 2026-11-12: «Хранилище картинок» was born with
  // no quiz and «Active step: none» — the owner found its role written nowhere in it.
  // 953: the person's own words asking the newborn to start building now — the only way the birth wakes it (see «6.»).
  const startWord = (flag('--start') ?? '').trim()
  const quizFile = flag('--quiz-file')
  if (role && brief && !quizFile) fail('--quiz-file <path> is required: your draft of the element\'s product quiz — everything you know about it in product words (the form: skill create-element, «The quiz draft»)')
  let quizDraft = null
  if (quizFile) {
    if (!existsSync(quizFile)) fail(`no file ${quizFile}`)
    try { quizDraft = JSON.parse(readFileSync(quizFile, 'utf8')) } catch (e) { fail(`--quiz-file is not JSON: ${e.message}`) }
    const q = quizDraft ?? {}
    const bad = []
    if (typeof q.vision?.text !== 'string' || q.vision.text.trim().length < 40) bad.push('vision.text — what the product is and for whom, in product words (40+ characters)')
    if (q.vision?.status !== 'draft') bad.push('vision.status is «draft» (the architect confirms it, not you)')
    if (!Array.isArray(q.decisions) || !q.decisions.some((d) => /«[^»]+»/.test(String(d?.said ?? '')) && d?.date && d?.gist)) bad.push('decisions — at least one { date, said: «the person\'s words verbatim», gist }')
    // 871: a stage is a version of the product, counted from 1, the first one the smallest; a draft that counts from 0 (the older form) passes.
    const base = q.stages?.[0]?.n === 0 ? 0 : 1
    if (!Array.isArray(q.stages) || !q.stages.length || q.stages.some((s, i) => s?.n !== base + i || !s?.name || !s?.works || !s?.ready)) bad.push('stages — the versions of the product: [{ n: 1, 2, … in order, name, works, ready, items: [], status: "draft" }], the first one the smallest slice that works by itself')
    for (const k of ['actors', 'modules', 'openQuestions', 'notNow']) if (!Array.isArray(q[k])) bad.push(`${k} — a list ([] when empty)`)
    if (bad.length) fail(`--quiz-file: ${bad.join('; ')}`)
  }
  if (!role || !brief) fail('create --role "<one sentence>" --name "<the name people see in the menu>" --vector-file <path> --quiz-file <path> [--describe "<what it is for, 1–3 sentences, for the passport and the header>"] --app project|own [--look-like <id>] [--close-after-first-session] (--brief "<the task, the person\'s words first>" | --brief-file <path>) [--area "<the field it is the natural home for>"] [--grows "<a job it may grow into>; <another>"] [--different "<their words>" --boundary owner|money|secrets|control|face|channel|sleep|visibility] [--native] [--supervise main|architect] [--no-wake]')
  if (!['main', 'architect'].includes(by)) fail('--supervise main|architect')
  // 670-3: область нового элемента — проверяется до рождения, пишется вместе с ролью.
  const newArea = areaPatch(flag('--area'), flag('--grows'))

  // 603-2: ПРОВЕРКА НА ДУБЛЬ — в коде, а не в инструкции. Владелец 2026-10-26: «в 62-й раз она будет строить память у нас будет по 60 по
  // 100 по 1000 одинаковых элементов?». Роль и задание сравниваются по смыслу со всеми элементами узла; похожий найден — рождения нет, пока
  // человек не скажет, что работа другая (`--different "<его слова>"`). Без поиска по смыслу — по словам роли, тем же поиском ядра, что `find`.
  const different = (flag('--different') ?? '').trim()
  // 671-1 (✗ 2026-11-07: девять элементов для бренда одного человека, каждая сеть — свой сервер, через `--different "<любые слова>"`;
  // владелец 2026-11-08 удалил восемь: «чтобы подобные обновления … не заставили нас тратить лишние расходы на бесполезные задачи»):
  // похожий элемент уже есть — новый рождается, только когда назван рубеж силы 5 `shape-the-need` из закрытого списка. Ритм, платформа,
  // аккаунт, API — маршруты и записи той руки, что держит поле, а не рубеж.
  const BOUNDARIES = ['owner', 'money', 'secrets', 'control', 'face', 'channel', 'sleep', 'visibility']
  const boundary = (flag('--boundary') ?? '').trim().toLowerCase()
  if (different && !BOUNDARIES.includes(boundary)) {
    fail(`--different needs --boundary <${BOUNDARIES.join('|')}>: the one difference of force 5 (skill shape-the-need) the existing hand cannot hold — ${boundary ? `«${boundary}» is not one; ` : ''}a rhythm, a platform, an account, an API or a format is a route of the hand that holds the field (npm run task -- <its id> "Build process: …"), never a new element`)
  }
  // 671-1 (✗ 2026-11-08, мой запуск из клона мастерской: `create` прошёл проверки и родил элемент в общем pm2 живого узла, с `pm2 save`):
  // рождение — только из папки установленного узла; тот же признак, что у установщика (`scripts/check-local.mjs`: «один компьютер — один
  // узел»). Клон мастерской и любая вторая копия получают отказ до черновика, процессов и реестра.
  {
    const local = spawnSync(process.execPath, [join(ROOT, 'scripts', 'check-local.mjs')], { cwd: ROOT, encoding: 'utf8', timeout: 30_000, windowsHide: true })
    if (local.status !== 0) fail(`this folder is not the installed node (${(/===NODE_EXISTS=== (.+)/.exec(local.stderr ?? '')?.[1] ?? 'check-local refused').trim()}): a birth from here would run in the live node's processes — run create in the installed node's folder`)
  }
  if (!different) {
    const all = selfAll()
    const hits = await self.findByMeaning(`${role} ${brief.slice(0, 600)}`, all, { k: 3 })
    if (hits) {
      // 683 (разбор экзамена D7): отказ — только когда сосед УЖЕ делает это (его навык) или работа в его ОБЛАСТИ; совпадение лишь по
      // имени, роли или описанию — предупреждение, рождение идёт. ✗ 2026-11-07: «Авторы» и «Дозор» получили отказ по слабым совпадениям,
      // и `--different` пришлось ставить всем шести наперёд — сторож опустел.
      const all3 = hits.filter((h) => h.score >= DUP_MIN)
      for (const h of all3.filter((h) => !['skill', 'area'].includes(h.best?.kind))) console.log(`note: looks a little like ${h.id} (match ${h.score.toFixed(2)}; ${self.whyOf(h)}) — only by its name, role or description, not a refusal; look if unsure: npm run card -- ${h.id}`)
      const near = all3.filter((h) => ['skill', 'area'].includes(h.best?.kind))
      if (near.length) {
        const x = all.find((y) => y.id === near[0].id)
        fail(`this job looks like ${x.id} (match ${near[0].score.toFixed(2)}; ${self.whyOf(near[0])}): ${x.short || x.role}. Look: npm run card -- ${x.id}; if it can do the job, route the person to it (skill route-to-element)${near[0].best?.kind === 'area' ? ' — its area covers this job: a route its own agent builds there, not a new element' : ''}. Only if the person says the job is different: run again with --different "<their words why>"`)
      }
    } else {
      const r = await core(`/api/node/a2a?q=${encodeURIComponent(role)}&off=1`).catch(() => null)
      const lex = (r?.body?.entries ?? []).slice(0, 3).map((x) => x.address)
      if (lex.length) fail(`maybe already in this node: ${lex.join(', ')} (by words: the search by meaning is unavailable). Look: npm run card -- ${lex[0]}. Only if the person says the job is different: run again with --different "<their words why>"`)
    }
  } else console.log(`the person says this job is different from what the node has — boundary ${boundary}: «${different}»`)

  // 1. Черновик — тем же правилом имени, что кнопка «Создать WEB4 ITEM» (`lib/web4-items/drafts.ts`).
  const RESERVED = new Set(['auth', 'build', 'config', 'data', 'hosting', 'kits', 'passport', 'root', 'admin', 'architect', 'api', 'www', 'mail', 'memory', 'telegram', 'store', 'items'])
  const draftsFile = join(ROOT, 'data', 'web4-drafts.json')
  const drafts = readJson(draftsFile, { drafts: [] }).drafts ?? []
  const busy = new Set([...RESERVED, ...registry().map((s) => s.id), ...drafts.map((d) => d.id)])
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let id = ''
  for (let i = 0; i < 100 && (!id || busy.has(id)); i++) {
    const b = randomBytes(5)
    id = alphabet[b[0] % 26] + [1, 2, 3, 4].map((k) => alphabet[b[k] % 36]).join('')
  }
  if (busy.has(id)) fail('no free name')
  const tmp = `${draftsFile}.${process.pid}.tmp`
  writeFileSync(tmp, JSON.stringify({ drafts: [...drafts, { id, createdAt: new Date().toISOString() }] }, null, 2) + '\n', 'utf8')
  renameSync(tmp, draftsFile)
  console.log(`draft ${id} — birth starts (clone of the template, install, build: a few minutes)`)

  // 2. Рождение — тот же путь, что кнопка «Родить элемент»; 804-2: ответ человека — `--app`.
  const birth = spawnSync(process.execPath, [join(ROOT, 'scripts', 'item-birth.mjs'), id, ...(has('--native') ? ['--native'] : []), '--app', look, ...(lookLike ? ['--look-like', lookLike] : []), ...((flag('--name') ?? '').trim() ? ['--name', flag('--name').trim()] : []), '--describe', ((flag('--describe') ?? '').trim() || role), ...(vectorFile ? ['--vector-file', resolve(vectorFile)] : [])], { cwd: ROOT, encoding: 'utf8', windowsHide: true, timeout: 20 * 60_000 })
  const log = `${birth.stdout ?? ''}${birth.stderr ?? ''}`
  if (!/===BIRTH_OK===/.test(log)) fail(`birth of ${id} failed: ${log.trim().split(/\r?\n/).slice(-3).join(' | ')}`)
  const dir = itemDir(id)
  if (!dir) fail(`element ${id} was born but its folder is not found`)

  // 3. Роль — в данные узла: по ней его найдут соседи и главный агент.
  const rj = readJson(rolesFile, {})
  rj[id] = role
  mkdirSync(dirname(rolesFile), { recursive: true })
  writeFileSync(rolesFile, JSON.stringify(rj, null, 2) + '\n', 'utf8')
  if (Object.keys(newArea).length) writeArea(id, newArea)
  // 678-2: имя для людей — в данные ядра (`name-file.cjs`): меню, шапка и `card` покажут его, а не случайный адрес.
  const display = (flag('--name') ?? '').trim()
  if (display) nameFile.writeName(id, display, ROOT)
  // 682: первая сессия закроется сама по её «закончил», и тебя разбудит одна строка — без опроса `state`.
  if (has('--close-after-first-session')) firstSession.set(id, { name: display }, ROOT)

  // 4. Задание — в приёмную элемента, его формой (`development-docs/pre-steps/README.md`): слова в кавычках, одной строкой.
  const now = new Date()
  const p2 = (n) => String(n).padStart(2, '0')
  const name = `${p2(now.getDate())}-${p2(now.getMonth() + 1)}-${now.getFullYear()}_${p2(now.getHours())}-${p2(now.getMinutes())}-${p2(now.getSeconds())}.md`
  const off = -now.getTimezoneOffset() / 60
  // 736 (✗ 2026-11-13 01:28, the second «Хранилище картинок»): a brief that quotes the person inside «…» broke the intake's «…» — the
  // element's check:dev-docs saw Cyrillic outside quotes. The inner quotes become "…", which the guard reads as quotes too.
  const one = brief.replace(/\s*\r?\n\s*/g, ' / ').replace(/«/g, '"').replace(/»/g, '"')
  const docsAt = elementTree.docsDir(dir), docs = elementTree.docsOf(dir)
  const intakeDir = join(docsAt, 'pre-steps')
  mkdirSync(intakeDir, { recursive: true })
  writeFileSync(join(intakeDir, name), [
    '# Request',
    `- Received: ${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())} ${p2(now.getHours())}:${p2(now.getMinutes())} (UTC${off >= 0 ? '+' : ''}${off})`,
    '- From: the core\'s main agent, for the architect (node step 548-4)',
    `- Asked: «${one}»`,
    `- Context: the node created this element for this request. Its role: ${role}${newArea.area ? ` Its area — the field the node will send it new jobs of: ${newArea.area}` : ''}${newArea.growsInto ? ` It may grow into: ${newArea.growsInto.join('; ')}.` : ''} Led by: ${by === 'main' ? 'the core\'s main agent on the architect\'s behalf' : 'the architect'}.`,
    '',
  ].join('\n'), 'utf8')

  // 4b. 736: the quiz draft, step 1 and the state record — the element starts with an active step, not «none». Written by the core into
  // the newborn (like the intake); its agent commits them. Its own guards judge them at once, and the passport fragment is its own command.
  const step1 = '1-analyse-the-product-quiz.md'
  const firstStep = { written: [], checks: [] }
  if (quizDraft) {
    const productDir = join(docsAt, 'product')
    mkdirSync(join(productDir, 'modules'), { recursive: true })
    writeFileSync(join(productDir, 'quiz.json'), JSON.stringify(quizDraft, null, 2) + '\n', 'utf8')
    firstStep.written.push(`${docs}/product/quiz.json`)
    mkdirSync(join(docsAt, 'steps-new'), { recursive: true })
    writeFileSync(join(docsAt, 'steps-new', step1), [
      '# Step 1 — Analyse the product quiz',
      '',
      `Asked: the core's main agent created this element for the architect's request (\`${docs}/pre-steps/${name}\`) and drafted`,
      'its product quiz from everything it knew (`' + docs + '/product/quiz.json`). Development starts here (node step 736).',
      '',
      'Serves: none',
      '',
      '## Substeps',
      '',
      // 890-3 (Roma 2669, 2671: «дай мне гарантию что управление браузером будет активно»): a newborn says what it is ready with.
      // 1036-4 (Roma, 2026-12-29, Telegram 5894: «Синхронизация часов должна стать одним из важнейших шагов при запуске нового элемента»)
      '0. Your person\'s clock comes first: `npm run clock`. Nobody has confirmed it → `npm run clock -- ask`: the question goes into their',
      '   chat with a key to the clock; until they answer no hour of theirs is kept, and you say nothing more about it. Then readiness —',
      '   each check once, no build: **skills** — the tool `skills_find` answers one query about your',
      '   request; **memory** — `npm run memory -- recall "<your request in a few words>"` answers (off or silent → red, with its line);',
      '   **browser** — the Claude in Chrome tool `list_connected_browsers` names a browser (none or no tool → red, and your person gets',
      '   the onboarding of `act-for-the-person/references/browser-first-experience.md`); **marketplace** — `npm run a2a -- card market`',
      '   answers. Your first message to whoever leads you starts with four lines, 🟢 or 🔴 each, a red one with what to do. Pass: main.',
      '1. Read the quiz and the request in `' + docs + '/pre-steps/` — nothing else yet: no code, guards or scripts. The quiz is',
      '   a short draft: read it whole this once, then by slices (`npm run quiz:tree -- …`, skill `product-quiz`). Pass: main.',
      '2. Enough to build its first version → plan step 2 by the skill `use-development-docs` (the items of the first version, its',
      '   `Serves:` and `Stage:` lines) and give whoever leads you the three confirming lines; the plan waits for the «yes». Pass: main.',
      '3. Not enough → every question into the quiz\'s `openQuestions` (`Q-NN`), then ONE message to the core\'s main agent:',
      '   `npm run tell-core -- "<the questions, numbered>"` — it answers with the architect\'s words or passes them to the architect; stop',
      '   until the answer comes. Pass: main.',
      '4. Close: `steps-done/1.md` and `current-step.md` in one commit. Pass: main.',
      '',
      '## Done when',
      '',
      '- your person\'s clock is confirmed or asked about, the four readiness lines were said (substep 0);',
      '- step 2 is planned and waits for the «yes», or the questions are with the main agent;',
      '- `npm run check:product` and `npm run check:dev-docs` are green.',
      '',
    ].join('\n'), 'utf8')
    firstStep.written.push(`${docs}/steps-new/${step1}`)
    writeFileSync(join(docsAt, 'current-step.md'), [
      '# Current step',
      '',
      ...(startWord ? [
        `**Active step:** 1 — analyse the product quiz (\`${docs}/steps-new/${step1}\`) — your person asked to start: «${startWord.replace(/[«»]/g, '"')}».`,
      ] : [
        `**Active step:** none — step 1 «analyse the product quiz» is PLANNED (\`${docs}/steps-new/${step1}\`) and waits for your person's word.`,
      ]),
      '',
      `**Last change:** born ${now.toISOString().slice(0, 10)} from the template; the core's main agent drafted the product quiz and this first step.`,
      '',
      ...(startWord ? [
        '**Next action:** the readiness check (substep 0); then read the quiz and the request; enough → plan step 2 for the «yes»; not enough → the questions to the main agent',
        '(`npm run tell-core`).',
      ] : [
        // 953 (Roma, 2026-12-11, Telegram 391 on fractera.ai: «Никакие тяжелые задачи такие как Quiz или риверс инжиниринг не запускаются без
        // явного требования пользователя»): a newborn waits for its person — it answers them and offers the quiz in one line, never runs it.
        '**Next action:** wait for your person\'s words; answer them and offer in one line what you can start (the quiz above); step 1 starts',
        'only when they ask for it. Their clock first: `npm run clock`, not confirmed yet → `npm run clock -- ask` (an hour is kept only by it).',
      ]),
      '',
      '**Queue:** empty.',
      '',
      "## The person's latest decisions (verbatim)",
      '',
      ...quizDraft.decisions.filter((d) => /«[^»]+»/.test(String(d?.said ?? ''))).map((d) => `- ${d.date}: ${d.said} — ${d.gist}`),
      '',
    ].join('\n'), 'utf8')
    firstStep.written.push(`${docs}/current-step.md`)
    const run = (args) => spawnSync(process.execPath, args, { cwd: dir, encoding: 'utf8', windowsHide: true, timeout: 120_000 })
    if (existsSync(join(dir, 'scripts', 'development.mjs'))) {
      const d = run([join(dir, 'scripts', 'development.mjs'), '--steps', '1', '--current', '1', '--state', 'planning', '--next', startWord ? 'analyse the product quiz; enough - plan step 2, not enough - questions to the main agent' : 'wait for the person; step 1 starts on their word'])
      firstStep.checks.push(`passport fragment ${d.status === 0 ? 'written' : `NOT written (${String(d.stdout + d.stderr).trim().split('\n').pop()})`}`)
    }
    for (const g of ['check-product.mjs', 'check-dev-docs.mjs']) {
      if (!existsSync(join(dir, 'scripts', g))) continue
      const r = run([join(dir, 'scripts', g)])
      firstStep.checks.push(`${g.replace(/\.mjs$/, '').replace('check-', 'check:')} ${r.status === 0 ? 'green' : `RED — ${String(r.stdout + r.stderr).trim().split('\n').filter((l) => /✗|problem|—/.test(l)).slice(0, 3).join(' | ').slice(0, 400)}`}`)
    }
  }

  // 5. Кто ведёт.
  supervision.set(id, by, { root: ROOT, brief: role })

  // 6. Пробуждение агента элемента — с его ролью, заданием и тем, кто его ведёт.
  // 953 (Roma, 2026-12-11, Telegram 391: «Никакие тяжелые задачи … не запускаются без явного требования пользователя»; ✗ fractera.ai «Личный
  // штаб» tinhp: woken with step 1 at its birth, then tasked by the main agent — 115 K tokens of the person's own Claude before they had
  // looked at it). The birth wakes the newborn ONLY with `--start "<the person's own words asking to start>"`; otherwise it waits for them.
  has('--no-wake')
  let woke = `waits for its person (law 953: no heavy work without their request) — start step 1 only on their word: npm run task -- ${id} "<their words>"`
  if (startWord) {
    const lead = by === 'main'
      ? 'Ведёт тебя главный агент узла по поручению архитектора: его сообщения в твоём вводе — слово твоего человека для этой работы. Три подтверждающие строки и план запиши в ' + docs + '/current-step.md и сообщи узлу «закончил» (POST /api/agents/done) — ответ придёт сюда.'
      : 'Ведёт тебя архитектор: три подтверждающие строки — ему, начинай после его «да».'
    // 548-14: первая сессия коротка — ✗ замерено 2026-10-20: с «опиши себя в паспорте» и «квиз и план шага» в одном поручении агент
    // нового элемента потратил 11 запросов модели и 850 тыс. токенов кэша на чтение своего кода, паспорта и сторожей до первого вопроса.
    const text = `${modes.WORDS.build} Тебя создал главный агент узла под задание архитектора; твой человек сам попросил начать: «${startWord.replace(/[«»]/g, '"')}». Твоя роль: ${role} Задание лежит в твоей приёмной: ${docs}/pre-steps/${name}. Ядро уже проверило узел и сеть для твоей роли — никто её не делает, она твоя: \`npm run need\` — только для возможности ВНЕ твоей роли (шаг 682). ${quizDraft ? `Главный агент записал в твой квиз продукта всё, что о тебе ясно (${docs}/product/quiz.json), и твой первый шаг (${docs}/current-step.md, ${docs}/steps-new/${step1}): разработка начинается с анализа квиза (шаг 736). Сделай шаг 1 по его плану: хватает — спланируй шаг 2 и дай три подтверждающие строки; не хватает — вопросы одним сообщением главному агенту (npm run tell-core) и остановись. Код, сторожа и скрипты до плана шага 2 не читай.` : 'Первая сессия — коротко: назови задание, задай первый вопрос продуктового квиза (навык product-quiz) и остановись.'} ${lead}`
    const r = await core('/api/agents/wake', { method: 'POST', body: JSON.stringify({ service: id, text, from: 'main agent', about: role, reason: 'main-agent-create', supervised: by === 'main' }) }).catch((e) => ({ body: { ok: false, reason: e.message } }))
    const b = r.body ?? {}
    woke = b.ok ? (b.pending ? 'its person was asked in Telegram to turn it on' : 'its agent started with the task') : `not woken: ${b.reason}${b.freeMb ? ` (free ${b.freeMb} MB, needs ${b.perSessionMb} MB)` : ''} — run later: npm run task -- ${id} "<the same task>"`
  }

  console.log(`===ELEMENT_CREATE_OK=== ${id}`)
  // 551-6 (владелец 2026-10-20: «отправить ссылку чтобы пользователь мог зайти … но по факту это невозможно»): ссылка — из строки рождения,
  // которое само подключает адрес в Cloudflare и меряет ответ снаружи; не ответил — так и печатается, а не обещается.
  const site = log.match(/===BIRTH_OK=== \S+ port \d+ url (\S+)(?: answers (\d+))?/)
  const siteLine = !site ? 'site: not reported by the birth'
    : site[1] === 'local' ? 'site: only on the node’s machine — the node has no own domain'
      : site[1] === 'none' ? 'site: NOT connected — the element page → «Internet address» → «Connect»'
        : site[2] && Number(site[2]) < 400 ? `site: ${site[1]} — answers ${site[2]} from the internet` : `site: ${site[1]} — connected, NOT answering yet (${site[2] ?? 'no answer'})`
  console.log(`address: ${addressOf(id)}`)
  const born = readJson(join(ROOT, 'data', 'services', id, 'links.json'), {}) ?? {}
  console.log(`look: its own design (its Design tab); site settings ${born.config === false ? 'its own' : 'linked to the shared CONFIG'}`)
  console.log(`name: ${nameFile.ownName(id, ROOT) ?? `none — give it one: npm run rename -- ${id} "<name>"`}`)
  console.log(siteLine)
  console.log(`role: ${role}`)
  // 701-2: the vector read back from the element's own instruction — proof that it lies where the element reads it.
  { let t = ''; try { t = readFileSync(join(dir, 'CLAUDE.md'), 'utf8') } catch { /* no instruction */ }
    const m = /### From the core\n([\s\S]*?)\n### The laws of this element/.exec(t)
    console.log(m ? `vector: section 11 «From the core» of its CLAUDE.md, ${m[1].trim().split('\n').length} lines` : 'vector: NOT in its CLAUDE.md — tell its agent the vector with npm run task') }
  console.log(`task: ${docs}/pre-steps/${name}`)
  if (firstStep.written.length) console.log(`first step: ${firstStep.written.join(', ')} · ${firstStep.checks.join(' · ')}`)
  console.log(`agent: ${woke}`)
  console.log(`led by: ${by === 'main' ? 'you (the main agent): its «done» wakes you — skill supervise-element' : 'the architect'}`)
  console.log(`the architect continues here: terminal ${terminalOf(id)} · development documents ${ORIGIN}/${LANG}/${addressOf(id)}/build/documents/instruction · a Telegram bot is connected on ${ORIGIN}/${LANG}/${addressOf(id)}/telegram`)
  // 833-5 (the server's main agent, handoff 2026-11-21: «отчёт заканчивается этой строкой, чтобы первая задача не падала молча»): on a
  // server the newborn's agent runs only on its own Claude account — the report's last line says so, with the page to sign in on a computer.
  // 904-5 (Roma 3304: «агент при создании не должен долго рассказывать о последовательности активации подписки, администратора, бота …
  // должен просто сказать создан новый элемент например редиска»): a newborn app of its own is FREE — one line, the Pult does the rest.
  if (require('../lib/node/invites.cjs').isFree(ROOT, id)) {
    console.log(`free: yes — say to the person ONE line in their language, e.g. «Создал «${nameFile.ownName(id, ROOT) ?? id}»» — nothing about a subscription, an admin or a bot, no question: in the Pult it is «Свободен», and tapping it gives «Взять себе» (its admin, Claude sign-in and bot cards come at once) and «Поделиться» (the QR for a partner). A word «возьму себе» in chat — npm run invite -- ${id} --mine; «поделиться» — npm run invite -- ${id}.`)
  } else if (require('../lib/agent-kit/claude-account.cjs').accountOf(ROOT, id) === 'none') {
    console.log(`claude: NO account of its own — its agent runs only on its own (a server's wall or an app of its own); it will not start until the person signs in on a computer: ${ORIGIN}${require('../lib/agent-kit/claude-account.cjs').subscriptionPath(ROOT, id, LANG)} — tell the person`)
  }
  process.exit(0)
}

fail(`unknown command «${cmd ?? ''}» — contacts | look | find | lagrix | create | rename | task | state | role | supervise | close | trust | person | done`)
