// КАНАЛ TELEGRAM → CLAUDE CODE В ПАПКЕ АГЕНТА УЗЛА (267-3).
//
// Перенос `fractera-memory-starter/lib/channel/{telegram,identity,activation}.mjs` с двумя переменами:
//   1. `bash`, `setsid`, `HOME=/root` → ничего из этого: пути строятся `path.join` от `os.homedir()`;
//   2. папка состояния — `<узел>/data/services/<служба>/channel/telegram`, а не внутри папки службы: та —
//      клон её репозитория, и файлы бота сделали бы его грязным (закон узла о данных служб).
//
// 🔒 ОДНА СЛУЖБА — ОДНА СЕССИЯ CLAUDE CODE, И БОТ РАБОТАЕТ В НЕЙ (решение владельца 2026-09-22). Отдельного
// жителя под pm2 больше нет: терминал узла запускает `claude --channels …`, поэтому всё, что человек пишет в
// Telegram, видно в терминале, а без Telegram он продолжает ту же работу там. Запуск и остановка — ТОЛЬКО во
// вкладке «Терминал»; страница бота лишь показывает состояние.
// 🪦 До этого решения житель `scripts/agent-channel.cjs` держал ВТОРОЙ `claude` для бота — переписку в
// терминале не видел никто, а кнопки «Запустить/Остановить канал» управляли не тем, что человек видел.
//
// 🔒 ПЛАГИН ОФИЦИАЛЬНЫЙ: `telegram@claude-plugins-official`, сервер запускается `bun run` (первоисточник —
// `.mcp.json` плагина). `TELEGRAM_STATE_DIR` — своя папка на экземпляр, дословно из его README: «To run
// multiple bots on one machine… point TELEGRAM_STATE_DIR at a different directory per instance».
//
// 🔒 ПОКА ТЕРМИНАЛ ВЫКЛЮЧЕН, БОТА ЧИТАЕТ УЗЕЛ (`startIdlePoller(service)`, зовёт `lib/agent-kit/mount.cjs`). Он делает две вещи:
// впускает по ссылке `t.me/<бот>?start=<метка>` и на любое сообщение допущенного отвечает системным
// сообщением о состоянии — раньше, чем человек поймёт, что ему никто не отвечает. У бота один
// опрашиватель: как только терминал запущен с каналом, узел замолкает и бота читает плагин.

const { spawn } = require('node:child_process')
const { randomBytes } = require('node:crypto')
const { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, lstatSync, realpathSync, rmSync, writeFileSync } = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { isBornItem, ownClaudeDir, serviceDir } = require('./workspace.cjs')
const session = require('./session.cjs')
const { claudeAuthState, extraBins, resolveBin } = require('./claude-cli.cjs')
const { tableFor } = require('./translate.cjs')
// 552-6: имя бота по режиму — только у элементов с группами навыков (тот же признак, что `hasGroups` в `lib/agent-kit/modes.cjs`).
// 🛑 Модуль режимов здесь не подключается: этот файл импортирует дверь `agent-api/channel/route.ts`, его собирает Turbopack, и
// `require(path.join(process.cwd(), …))` в сборке не разрешается («server relative imports are not implemented yet», ✗ 552-6 —
// 27 ошибок сборки). Мост так делать может: его загружают при работе, а не сборкой.
const hasSkillGroups = (dir) => Boolean(dir) && existsSync(path.join(dir, '.claude', 'skills', 'build-skills', '.claude-plugin', 'plugin.json'))

const ROOT = process.cwd()
const PLUGIN = 'telegram@claude-plugins-official'
const TOKEN_SHAPE = /^\d{6,}:[A-Za-z0-9_-]{30,}$/
const ACTIVATION_LIFETIME_MS = 60 * 60 * 1000
// 409-3: раз в 3 с (владелец 2026-10-05) — нажатие «Запустить» узел видит не позже чем через 3 с.
const IDLE_POLL_MS = 3000

const stateDir = (service) => path.join(/* turbopackIgnore: true */ ROOT, 'data', 'services', service, 'channel', 'telegram')
const envFile = (service) => path.join(stateDir(service), '.env')
// 839-8: the node's own copy of the bot's token — on a server the plugin of a walled session owns `.env` and closes it to anyone but itself
const nodeTokenFile = (service) => path.join(stateDir(service), '.token.node')
const accessFile = (service) => path.join(stateDir(service), 'access.json')
const botFile = (service) => path.join(stateDir(service), 'bot.json')
const activationFile = (service) => path.join(stateDir(service), 'activation.json')
const messagesFile = (service) => path.join(stateDir(service), 'messages.json')
const pendingFile = (service) => path.join(/* turbopackIgnore: true */ ROOT, 'data', 'services', service, 'wake', 'pending.json')

function readJson(file, fallback) {
  try { return JSON.parse(readFileSync(file, 'utf8')) } catch { return fallback }
}

/** Файлы с секретом — только владельцу. На Windows права задаёт ACL папки пользователя, `chmod` там пуст. */
function writeSecret(file, text) {
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, text, { mode: 0o600 })
  try { chmodSync(file, 0o600) } catch { /* Windows */ }
}

function storedToken(service) {
  for (const f of [nodeTokenFile(service), envFile(service)]) {
    try {
      const line = readFileSync(f, 'utf8').split(/\r?\n/).find((l) => l.startsWith('TELEGRAM_BOT_TOKEN='))
      if (line) return line.slice('TELEGRAM_BOT_TOKEN='.length).trim()
    } catch { /* not this file, or the element's own now */ }
  }
  return ''
}

// 639 (владелец 2026-11-03: «сообщения которые несут промежуточные результаты могут автоматически исчезать … человеку приятно смотреть и
// видеть только важные задачи»; «да, делай 639»): служебное сообщение узла — «включён», «уже выключен», подтверждение команды, отвеченный
// вопрос — исчезает само через 30 с. Остаются итог, вопрос, который ещё ждёт человека, и беда, требующая его действия; вопрос исчезает,
// когда на него ответили, его сменил новый или закрылась сессия, о которой он (`untilSessionEnds`).
// 🔒 Правило и для будущих сообщений: каждое уходит через `sendKept` или `sendVanishing`, а строка с отправкой несёт пометку «639: остаётся»
// или «639: исчезает» — сторож `lib/agent-kit/check.mjs` роняет сборку на отправке без пометки.
const VANISH_MS = Number(process.env.TELEGRAM_VANISH_MS) || 30_000
function vanish(token, chat, messageId, ms = VANISH_MS) {
  if (!token || !messageId) return
  const timer = setTimeout(() => { void tg(token, 'deleteMessage', { chat_id: chat, message_id: messageId }) }, ms)
  timer.unref?.()
}
// 993-5 (Roma 3333, 2026-12-20, his screen of «Агент Рома 2 работает уже 60 минут…»: «Почему оно приходит без уведомления от кого оно?»):
// every message the node itself sends opens with its sender, bold, as an agent's reply opens with its voice («Личный Штаб», «Секретарь»):
// «⚙️ Узел» (by the words' own script — «⚙️ Node» for an English bot). Plain text goes as HTML with every part escaped; MarkdownV2 is left as it is.
const NODE_VOICE = { ru: '⚙️ Узел', en: '⚙️ Node' }
function nodeVoiced(params) {
  const text = String(params?.text ?? '')
  if (!text || params.parse_mode === 'MarkdownV2') return params
  const who = /[а-яё]/i.test(text) ? NODE_VOICE.ru : NODE_VOICE.en
  if (text.startsWith(`<b>${who}</b>`)) return params
  if (params.parse_mode === 'HTML') return { ...params, text: `<b>${who}</b>\n${text}` }
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return { ...params, text: `<b>${who}</b>\n${esc(text)}`, parse_mode: 'HTML' }
}
/** Отправить служебное сообщение, которое исчезнет само. */
async function sendVanishing(token, params, ms = VANISH_MS) {
  const r = await tg(token, 'sendMessage', nodeVoiced(params)) // 639: исчезает — через ms
  if (r?.ok && r.result?.message_id) vanish(token, params.chat_id, r.result.message_id, ms)
  return r
}
/** Отправить итог, вопрос, который ждёт человека, или беду, требующую его действия, — сообщение остаётся. */
async function sendKept(token, params) {
  return tg(token, 'sendMessage', nodeVoiced(params)) // 639: остаётся
}

// Вопрос, который теряет смысл с концом сессии («выключить?», «ждёт ответа в терминале»): ключ сессии → [{ via, chat, messageId, kind }].
const mootFile = () => path.join(/* turbopackIgnore: true */ ROOT, 'data', 'node', 'telegram-until-session-ends.json')
function untilSessionEnds(key, via, kind, sent) {
  if (!sent.length) return
  const map = readJson(mootFile(), {})
  map[key] = [...(map[key] ?? []), ...sent.map(([chat, messageId]) => ({ via, chat, messageId, kind }))]
  mkdirSync(path.dirname(mootFile()), { recursive: true })
  writeFileSync(mootFile(), JSON.stringify(map, null, 2) + '\n')
}
/** Снять вопросы сессии `key`: все (сессия закрылась) или только вида `kind` (их сменил новый). */
function dropUntilEnds(key, kind) {
  const map = readJson(mootFile(), {})
  const all = map[key] ?? []
  const gone = kind ? all.filter((x) => x.kind === kind) : all
  if (!gone.length) return
  for (const x of gone) vanish(storedToken(x.via), x.chat, x.messageId)
  const rest = all.filter((x) => !gone.includes(x))
  if (rest.length) map[key] = rest
  else delete map[key]
  writeFileSync(mootFile(), JSON.stringify(map, null, 2) + '\n')
}
/** Сессия закрылась (`bridge.cjs`, выход процесса): её вопросы, и вопрос доверия папке тоже, исчезают через 30 с. */
function sessionEnded(key) {
  try { dropUntilEnds(key) } catch { /* вопрос просто останется */ }
  try { clearTrust(key) } catch { /* то же */ }
}
// 993-5 5-6 (Roma 3335, 3339: «сообщения системные и уведомления должны жить строго регулируемое время»; «Сделай»): a node line that waits
// for the person — «выключить?», «ждёт ответа в терминале», «очередь стоит», «канал не встал» — goes the moment the person writes anything in
// that chat. The same rule lives in `lib/agent-kit/person-back.cjs` for the session's prompt hook (this file cannot require it, 552-6); the
// test `lib/agent-kit/person-back.test.mjs` holds the two `backSplit` equal. A question with its own button (trust, a permission) stays.
const BACK_KINDS = ['close', 'waiting', 'held', 'failed']
function backSplit(map, via, chat) {
  const out = {}
  const gone = []
  for (const [key, list] of Object.entries(map && typeof map === 'object' ? map : {})) {
    const all = Array.isArray(list) ? list : []
    const mine = all.filter((x) => x && x.via === via && String(x.chat) === String(chat) && BACK_KINDS.includes(x.kind))
    gone.push(...mine)
    const rest = all.filter((x) => !mine.includes(x))
    if (rest.length) out[key] = rest
  }
  return { gone, map: out }
}
/** The person wrote in `chat` of the bot `via` (the poller, while the agent is off): its waiting node lines are deleted now. */
function personBack(via, chat) {
  const { gone, map } = backSplit(readJson(mootFile(), {}), via, chat)
  if (!gone.length) return 0
  writeFileSync(mootFile(), JSON.stringify(map, null, 2) + '\n')
  for (const x of gone) void tg(storedToken(x.via), 'deleteMessage', { chat_id: x.chat, message_id: x.messageId })
  return gone.length
}

async function tg(token, method, params = {}) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: AbortSignal.timeout(10_000),
    })
    return (await res.json().catch(() => null)) ?? { ok: false }
  } catch {
    return { ok: false, description: 'unreachable' }
  }
}

/** Сохранить токен, проверив его у самого Telegram (`getMe`): форма ещё не значит «рабочий». */
/** 824 (the owner, Telegram 510: «обнови кастомные элемент он также должен работать совсем сообщением целиком»; the server's form
 *  since 784): the token from what was pasted — the token alone, or BotFather's whole message. A one-line field glues the next word to
 *  the token, so inside a message the secret is read as exactly 35 characters (what BotFather issues); `getMe` confirms it below.
 *  The same rule as `lib/hosting/server-telegram.mjs` tokenFrom. */
function tokenFrom(text) {
  const t = String(text ?? '').trim()
  if (TOKEN_SHAPE.test(t)) return t
  const m = t.slice(0, 4096).match(/(?<![0-9])\d{6,12}:[A-Za-z0-9_-]{35}/)
  return m ? m[0] : null
}

async function saveToken(service, raw) {
  if (!String(raw ?? '').trim()) return { ok: false, error: 'empty-token' }
  const token = tokenFrom(raw)
  if (!token) return { ok: false, error: 'bad-format' }
  const me = await tg(token, 'getMe')
  if (me.description === 'unreachable') return { ok: false, error: 'telegram-unreachable' }
  if (!me.ok || !me.result?.username) return { ok: false, error: 'token-rejected' }
  mkdirSync(stateDir(service), { recursive: true })
  writeFileSync(botFile(service), JSON.stringify({ name: me.result.first_name ?? '', username: me.result.username }, null, 2))
  writeSecret(envFile(service), `TELEGRAM_BOT_TOKEN=${token}\n`)
  writeSecret(nodeTokenFile(service), `TELEGRAM_BOT_TOKEN=${token}\n`) // 839-8: the node's own copy
  if (!existsSync(accessFile(service))) {
    writeSecret(accessFile(service), JSON.stringify({ dmPolicy: 'allowlist', allowFrom: [], groups: {}, pending: {} }, null, 2))
  }
  return { ok: true, tail: token.slice(-4), username: me.result.username }
}

function access(service) {
  const a = readJson(accessFile(service), {})
  return { allowed: Array.isArray(a.allowFrom) ? a.allowFrom.map(String) : [] }
}

/** Ссылка допуска: одна метка на час, повторный запрос отдаёт ту же. */
function activationLink(service) {
  const bot = readJson(botFile(service), {})
  if (!bot.username) return { ok: false, error: 'no-bot-username' }
  let nonce = ''
  const a = readJson(activationFile(service), null)
  if (a?.nonce && Date.now() - a.createdAt < ACTIVATION_LIFETIME_MS) nonce = a.nonce
  if (!nonce) {
    nonce = randomBytes(12).toString('hex')
    writeSecret(activationFile(service), JSON.stringify({ createdAt: Date.now(), nonce }))
  }
  return { ok: true, url: `https://t.me/${bot.username}?start=${nonce}` }
}

/** Служба узла с папкой — единственные имена, от которых строятся пути и запускается агент. */
function isService(service) {
  return serviceDir(service) !== null
}

// ── СЕССИЯ ТЕРМИНАЛА С КАНАЛОМ ───────────────────────────────────────────────

/** Бот работает, если сессия терминала жива И запущена с каналом (запущенная до допуска — без него). */
function running(service) {
  const s = session.current(service)
  return Boolean(s && s.channel)
}

/** Терминал жив без канала — его запустили до того, как бот был подключён. */
function terminalWithoutChannel(service) {
  const s = session.current(service)
  return Boolean(s && !s.channel)
}

/**
 * 🛑 ЗАВИСИМОСТИ ПЛАГИНА СТАВЯТСЯ ДО ЗАПУСКА `claude`. ✗ Оплачено живым прогоном владельца 2026-09-22: сервер
 * плагина при ПЕРВОМ старте сам делает `bun install`, а `claude` ждёт подключения сервера 30 с (журнал
 * `--debug mcp`). Первая установка в них не укладывалась — бот молчал. Путь плагина — из
 * `~/.claude/plugins/installed_plugins.json`: у каждой машины он свой. Асинхронно — сервер сайта не встаёт.
 */
// 689: у элемента на подписке своего человека плагин живёт в ЕГО папке Claude Code (`CLAUDE_CONFIG_DIR` окружения сессии) — там его и
// ставит `claude plugin install` с тем же окружением.
const pluginPath = (env = process.env) =>
  readJson(path.join(env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'plugins', 'installed_plugins.json'), {}).plugins?.[PLUGIN]?.[0]?.installPath ?? ''

/**
 * Одна команда `claude …` асинхронно: сервер сайта не встаёт. Итог — код выхода и хвост вывода.
 * 🛑 WINDOWS: CLI, поставленный через npm, — это `claude.cmd`, а node не запускает `.cmd` без оболочки (EINVAL после CVE-2024-27980) —
 * оболочка только для `.cmd`, путь с пробелами в кавычках, аргументы — наши константы (как `scripts/ensure-claude.mjs`).
 */
function runClaude(bin, args, env, service = null) {
  return new Promise((resolve) => {
    const shell = process.platform === 'win32' && /\.cmd$/i.test(bin)
    // 839-11: behind the wall the element itself runs it (asElement) — never the node against the element's Claude home
    const as = asWalled(service, '/usr/local/lib/fractera/bin/claude', args, { CLAUDE_CONFIG_DIR: env.CLAUDE_CONFIG_DIR })
    let child
    try {
      child = as ? spawn(as.cmd, as.args, { env: as.env, windowsHide: true }) : spawn(shell && /\s/.test(bin) ? `"${bin}"` : bin, args, { env, windowsHide: true, shell })
    } catch (err) {
      return resolve({ ok: false, out: err instanceof Error ? err.message : String(err) })
    }
    let out = ''
    child.stdout.on('data', (d) => { out += d })
    child.stderr.on('data', (d) => { out += d })
    const timer = setTimeout(() => child.kill(), 180_000)
    child.on('close', (code) => { clearTimeout(timer); resolve({ ok: code === 0, out: out.slice(-300) }) })
    child.on('error', (err) => { clearTimeout(timer); resolve({ ok: false, out: err.message }) })
  })
}

/**
 * 🛑 ПЛАГИН СТАВИТ САМ УЗЕЛ. ✗ Живой прогон на чистом Mac 2026-11-02: плагина не было, его не ставил ни установщик, ни пульт — бот
 * писал «Агент включён и получил ваше сообщение», а ответа не было. Команды — из CLI Claude Code: `claude plugin install`, а нет
 * каталога официальных плагинов — `claude plugin marketplace add anthropics/claude-plugins-official` и ещё раз install.
 */
async function installPlugin(env, service = null) {
  const claude = resolveBin('claude', env.PATH || env.Path) || (asWalled(service, 'claude', []) ? '/usr/local/lib/fractera/bin/claude' : null)
  if (!claude) return { ok: false, error: 'claude не найден — плагин Telegram ставится им' }
  let r = await runClaude(claude, ['plugin', 'install', PLUGIN], env, service)
  if (!pluginPath(env)) {
    await runClaude(claude, ['plugin', 'marketplace', 'add', 'anthropics/claude-plugins-official'], env, service)
    r = await runClaude(claude, ['plugin', 'install', PLUGIN], env, service)
  }
  return pluginPath(env) ? { ok: true } : { ok: false, error: `плагин ${PLUGIN} не установился: ${r.out}. Вручную: claude plugin install ${PLUGIN}` }
}

async function preparePlugin(env, service = null) {
  if (!pluginPath(env)) {
    const installed = await installPlugin(env, service)
    if (!installed.ok) return installed
  }
  return new Promise((resolve) => {
    const installPath = pluginPath(env)
    if (existsSync(path.join(installPath, 'node_modules'))) return resolve({ ok: true })
    // 839-11: behind the wall the element installs its plugin's dependencies itself (bun of the shared bin, `--cwd`), the files its own
    const as = asWalled(service, 'bun', ['install', '--cwd', installPath, '--no-summary'])
    const bun = as ? as.cmd : resolveBin('bun', env.PATH || env.Path)
    if (!bun) return resolve({ ok: false, error: 'bun не найден — сервер плагина Telegram запускается им' })
    const child = as ? spawn(as.cmd, as.args, { env: as.env, windowsHide: true }) : spawn(bun, ['install', '--no-summary'], { cwd: installPath, env, windowsHide: true })
    let out = ''
    child.stdout.on('data', (d) => { out += d })
    child.stderr.on('data', (d) => { out += d })
    const timer = setTimeout(() => child.kill(), 300_000)
    child.on('close', (code) => {
      clearTimeout(timer)
      resolve(code === 0 ? { ok: true } : { ok: false, error: `bun install в ${installPath} не удался: ${out.slice(-300)}` })
    })
    child.on('error', (err) => {
      clearTimeout(timer)
      resolve({ ok: false, error: `bun install не запустился: ${err.message}` })
    })
  })
}

/**
 * Как запустить `claude` терминала, чтобы бот работал в нём. Нет токена или никого не допустили — `null`:
 * терминал запускается обычным агентом.
 * 🛑 `--permission-mode auto` ОБЯЗАТЕЛЕН: запрос разрешения ушёл бы в тот же канал, который ждёт ответа, и
 * сессия встала бы намертво, пока человек пишет с телефона (оплачено двумя часами молчания бота 2026-09-05).
 * 🛑 `--add-dir` папки состояния: без него — вопрос политики путей, который плагин не пересылает (закон проекта).
 */
async function channelLaunch(service, env) {
  if (!storedToken(service) || access(service).allowed.length === 0) return null
  // 781-2 (✗ 2026-11-18 10:14: a Claude Code session in the home folder started the plugin enabled for the whole machine, it died without a
  // token, and the machine-wide failure cache made every launch skip it for 15 minutes): before every launch with the channel the poison
  // is taken out of this session's Claude home — the cache entry removed, the plugin off globally (614-2), one key each.
  // 839-14: behind the wall the element's own Claude home is cleaned AS THE ELEMENT (what an element owns is written only by the element)
  const poison = isWalled(service)
    ? clearPoisonAsElement(service, env.CLAUDE_CONFIG_DIR)
    : require('./channel-health.cjs').clearPoison(env, path.join(/* turbopackIgnore: true */ ROOT, 'data', 'node', 'claude-settings.backup.json'))
  if (poison.cache === 'removed' || poison.global === 'turned-off') console.log(`[telegram] ${service}: перед запуском канала — ${poison.cache === 'removed' ? 'запись об отказе плагина стёрта' : ''}${poison.cache === 'removed' && poison.global === 'turned-off' ? ', ' : ''}${poison.global === 'turned-off' ? 'плагин выключен для сессий вне узла' : ''}`)
  const pathKey = Object.keys(env).find((k) => k.toUpperCase() === 'PATH') || 'PATH'
  const dirs = [...extraBins(), ...String(env[pathKey] || '').split(path.delimiter).filter(Boolean)]
  const withBins = { ...env, [pathKey]: dirs.join(path.delimiter), TELEGRAM_STATE_DIR: stateDir(service) }
  const ready = await preparePlugin(withBins, service)
  if (!ready.ok) return { ok: false, error: ready.error }
  const opened = openForElement(service, env.CLAUDE_CONFIG_DIR)
  if (opened) console.log(`[telegram] ${service}: за стеной — элементу открыто то, что для него положил узел (${opened} файлов и папок)`)
  const handed = handEnvToElement(service)
  if (handed) console.log(`[telegram] ${service}: за стеной — ${handed}`)
  return {
    ok: true,
    env: withBins,
    args: ['--channels', `plugin:${PLUGIN}`, '--add-dir', stateDir(service), '--permission-mode', 'auto', ...githubRule(service)],
  }
}

/**
 * 839-11 (the server's main agent, Telegram 1016, 2026-11-22 22:24: etuf1's `.claude.json` had no onboarding and no trusted folder, no MCP log
 * after 18:11 — every session stood on Claude Code's first-run dialog before its servers started): at 19:48 the NODE ran `claude plugin
 * install` with the element's CLAUDE_CONFIG_DIR — its Claude could not read the element's 0600 `.claude.json` and wrote a fresh one in its
 * place. Behind the wall every `claude` and `bun` call into the element's Claude home runs AS the element (the helper's `run`, its own
 * environment only). `null` — a home computer, a native element, no wall: the call runs as before.
 * @returns {{ cmd: string, args: string[], env: Record<string, string> } | null}
 */
function asWalled(service, program, args, env = {}) {
  if (!service) return null
  try {
    const ws = globalThis.__web4WalledSession // mount.cjs — a computed require does not build in this module
    const wall = globalThis.__web4ElementWall
    const dir = serviceDir(service)
    if (!dir || !ws || !wall || typeof ws.walledAt !== 'function' || !ws.walledAt(process.cwd(), dir)) return null
    const w = wall.asElement(process.cwd(), dir, program, args, env)
    return w.wrapped ? { cmd: w.cmd, args: w.args, env: { PATH: '/usr/local/bin:/usr/bin:/bin' } } : null
  } catch { return null }
}

/** Is this element's folder walled here (a server, its own Linux user) — `walledAt` answers { id, dir, wall } or null (839-13). */
function isWalled(service) {
  try {
    const ws = globalThis.__web4WalledSession // mount.cjs
    const dir = serviceDir(service)
    return Boolean(dir && ws && typeof ws.walledAt === 'function' && ws.walledAt(process.cwd(), dir))
  } catch { return false }
}

/**
 * 839-14 (the owner's §6 law of 2026-11-23: what an element owns is written only by the element itself): behind the wall the poison of
 * 781-2 comes out of the element's OWN Claude home AS THE ELEMENT — the same two keys as `clearPoison` (the Telegram plugin's entry of the
 * failure cache; the plugin off in its settings, the channel session turns it on for itself with `--settings`), and no backup into the
 * node's data: the element's settings are its own. A file it cannot read as an object is left untouched. → { cache, global }
 */
function clearPoisonAsElement(service, configDir) {
  const none = { cache: 'none', global: 'none' }
  if (!configDir) return none
  const health = require('./channel-health.cjs')
  const code = "const fs=require('fs'),p=require('path');const [h,key,plug]=process.argv.slice(1);const o={cache:'none',global:'none'};" +
    "const c=p.join(h,'mcp-needs-auth-cache.json');if(fs.existsSync(c)){try{const j=JSON.parse(fs.readFileSync(c,'utf8'));" +
    "if(!j||typeof j!=='object'||Array.isArray(j))o.cache='unknown';else if(Object.prototype.hasOwnProperty.call(j,key)){delete j[key];fs.writeFileSync(c,JSON.stringify(j));o.cache='removed'}}catch(e){o.cache='unknown'}}" +
    "const s=p.join(h,'settings.json');if(fs.existsSync(s)){try{const j=JSON.parse(fs.readFileSync(s,'utf8'));const e=j&&typeof j==='object'&&!Array.isArray(j)?j.enabledPlugins:null;" +
    "if(e&&typeof e==='object'&&e[plug]===true){e[plug]=false;fs.writeFileSync(s,JSON.stringify(j,null,2)+'\\n');o.global='turned-off'}else if(e&&e[plug]===false)o.global='off'}catch(e){o.global='unknown'}}" +
    "process.stdout.write(JSON.stringify(o))"
  const as = asWalled(service, 'node', ['-e', code, configDir, health.CACHE_KEY, health.PLUGIN])
  if (!as) return none
  try { return { ...none, ...JSON.parse(require('node:child_process').execFileSync(as.cmd, as.args, { env: as.env, timeout: 15_000, encoding: 'utf8' }).trim() || '{}') } } catch { return none }
}

/**
 * An element's OWN Claude home (`data/services/<id>/claude`) is marked before every session of it (the bridge, `spawnAgent`), so a session
 * woken from Telegram has nothing to stand on before its MCP servers — its channel — start:
 * - 839-11 — Claude Code's first-run screens: `hasCompletedOnboarding` and a `theme` when it has none (preferences only);
 * - 910-4 (Roma 3484: «Фокус в управлении браузером») — Chrome on by default (`claudeInChromeDefaultEnabled`) when the person never chose:
 *   a preference like the theme; a `false` they set is kept, and the browser still connects only on their «Connect» in the extension;
 *   ✗ 2026-12-05 (aifa.dev, CLI 2.1.323 behind the wall): the first session after that mark stood on Claude Code's one-time Chrome
 *   introduction («…settings to control which sites Claude can browse, click, and type on … /chrome · Enter to confirm»), the channel
 *   did not rise in 30 s; Claude Code marks `hasCompletedClaudeInChromeOnboarding` once it was shown and never shows it again (the
 *   second wake: no dialog, the channel up in 3.5 s). With Chrome on, the node marks that introduction as seen — words only, no consent:
 *   which sites the agent may touch stays the person's (`/chrome`, the extension);
 * - 839-12 (Roma, Telegram 1051, 2026-11-22 23:04: «придётся сделать нормальное обновление»; the server's main agent, 1054: etuf1 stood
 *   on «Adding a new directory: …/data/services/etuf1 … Is this a directory you created or one you trust? … Your answer holds for this
 *   session») — trust of the element's OWN two folders only: its folder and its data folder (the session's `--add-dir`; its channel's
 *   state is below it). The owner's rule, CLAUDE.md §4 (2026-11-12: «you must confirm the current folder automaticly»): the node confirms
 *   the element's own folder. A Claude home of its own never trusted the node's repository, so without the record Claude Code asks on
 *   EVERY session. Measured 2026-11-22 on Claude Code 2.1.330 with a scratch home: `projects[<data folder>].hasTrustDialogAccepted` → no
 *   question, for that folder and for `channel/telegram` below it; without it → the question (negative). Never the repository's root:
 *   that would trust the whole node.
 * Behind the wall it runs AS the element (its own 0600 file; the helper cannot — nothing is written, never by the node); elsewhere (a home
 * computer, a native element) as the node's user, whose file it is. Only in the element's own home, never the node's `~/.claude`. A file
 * that exists but does not parse is left alone (a half-written file is never replaced); one the ELEMENT cannot read was written by the
 * node (839-11's trap) and the element replaces it; the node's user never replaces a file it cannot read. Returns what was done, or ''.
 */
function markOwnHome(service, configDir, folders = []) {
  if (!configDir || !service) return ''
  const own = path.join(/* turbopackIgnore: true */ ROOT, 'data', 'services', String(service), 'claude')
  const real = (p) => { try { return realpathSync(p) } catch { return path.resolve(p) } }
  if (real(configDir) !== real(own)) return ''
  let walledHere
  try {
    const ws = globalThis.__web4WalledSession // mount.cjs — a computed require does not build in this module
    const dir = serviceDir(service)
    if (!dir || !ws || typeof ws.walledAt !== 'function') return ''
    // ✗ 839-12 (the server's main agent, Telegram 1073): `walledAt` answers { id, dir, wall } or null, never `true` — compared with
    // `=== true` it was always false, the node marked the element's file AS ITSELF, could not read the 0600 file, wrote its own over it,
    // and the element started fresh on the theme screen. Truthiness, as every other caller.
    walledHere = Boolean(ws.walledAt(process.cwd(), dir))
  } catch { return '' }
  const dirs = [...new Set(folders.filter(Boolean).flatMap((d) => {
    const both = [path.resolve(d)]
    try { both.push(realpathSync(d)) } catch { /* not made yet — its plain path */ }
    return both
  }))]
  const file = path.join(configDir, '.claude.json')
  // who runs it is the first argument: «wall» — the element itself, which may replace a file of its home it cannot read (the node wrote
  // it, 839-11's trap); «node» — the node's user, which NEVER replaces a file it cannot read (✗ 839-12: it did, as itself).
  const code = "const fs=require('fs');const [who,f,...dirs]=process.argv.slice(1);let j={};" +
    "try{j=JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){const ok=e&&(e.code==='ENOENT'||(who==='wall'&&e.code==='EACCES'));" +
    "if(!ok){process.stdout.write(e&&e.code==='EACCES'?'unreadable':'unparsed');process.exit(0)}}" +
    "if(!j||typeof j!=='object'||Array.isArray(j))j={};const did=[];" +
    "if(j.hasCompletedOnboarding!==true){j.hasCompletedOnboarding=true;did.push('onboarding')}if(!j.theme){j.theme='dark';did.push('theme')}" +
    "if(j.claudeInChromeDefaultEnabled===undefined){j.claudeInChromeDefaultEnabled=true;did.push('chrome')}" +
    "if(j.claudeInChromeDefaultEnabled===true&&j.hasCompletedClaudeInChromeOnboarding!==true){j.hasCompletedClaudeInChromeOnboarding=true;did.push('chrome-intro')}" +
    "if(!j.projects||typeof j.projects!=='object')j.projects={};" +
    "for(const d of dirs){const p=j.projects[d]&&typeof j.projects[d]==='object'?j.projects[d]:{};" +
    "if(p.hasTrustDialogAccepted!==true){j.projects[d]=Object.assign({},p,{hasTrustDialogAccepted:true});did.push('trust')}}" +
    "if(!did.length){process.stdout.write('kept');process.exit(0)}" +
    "const t=f+'.fractera';fs.writeFileSync(t,JSON.stringify(j,null,2),{mode:0o600});fs.renameSync(t,f);process.stdout.write('marked:'+did.join(','))"
  const run = walledHere
    ? asWalled(service, 'node', ['-e', code, 'wall', file, ...dirs])
    : { cmd: process.execPath, args: ['-e', code, 'node', file, ...dirs], env: { PATH: process.env.PATH ?? '' } }
  if (!run) return ''
  try {
    const out = require('node:child_process').execFileSync(run.cmd, run.args, { env: run.env, timeout: 15_000, encoding: 'utf8' })
    if (out.includes('unparsed')) return 'файл Claude Code элемента не читается как JSON — оставлен как есть'
    if (out.includes('unreadable')) return 'файл Claude Code элемента узлу не прочитать — оставлен как есть'
    if (!out.includes('marked:')) return ''
    const did = out.slice(out.indexOf('marked:') + 7)
    const said = []
    if (/onboarding|theme/.test(did)) said.push('приветствие Claude Code отмечено пройденным (тема, без согласий за человека)')
    if (/chrome(,|$)/.test(did)) said.push('Chrome включён по умолчанию — браузер своего человека агент увидит, когда расширение войдёт в тот же аккаунт')
    if (/chrome-intro/.test(did)) said.push('знакомство Claude Code с Chrome отмечено показанным — первая сессия не встанет на нём')
    if (/trust/.test(did)) said.push('его папка и папка данных отмечены доверенными')
    return said.join('; ')
  } catch (e) {
    console.log(`[telegram] ${service}: отметить свою папку Claude не удалось — ${String(e?.message ?? e).slice(0, 160)}`)
    return ''
  }
}

/**
 * 839-8 (the server's main agent, 2026-11-22 19:51: a walled element's channel never came up — its token `.env` and `access.json` were the
 * node's 0600, and the plugin the node installed into the element's Claude home is the node's too): `chmod 0600` sets the ACL mask to `---`,
 * which silences the element user's own ACL entry. Before a walled element's session starts with its channel, everything the NODE put for it
 * — the channel's state folder and the plugin files under its Claude home — is opened to the group (files g+r, the state g+rw, folders
 * g+rx): the mask lets fe-<id> read again; «other» stays closed. Only the node's own files (a file of fe-<id> is its own already); a home
 * computer (no wall) changes nothing. Returns how many were opened.
 */
/**
 * 839-8 (the server's main agent, 2026-11-22 19:54, found in the plugin's server.ts: «chmodSync(ENV_FILE, 0o600)» first, inside a try whose
 * catch swallows EPERM — a `.env` that is not the session user's own is never read, «TELEGRAM_BOT_TOKEN required»). A walled session's
 * `.env` must belong to fe-<id>: the node writes it beside as `.env.incoming` (0640, the element reads it through its ACL), the element
 * copies it AS ITSELF and renames it over `.env` (the helper's `run`; the token is never an argument). The node keeps reading its own
 * copy `.token.node` — the plugin closes `.env` to everyone but its owner. Returns a line for the log, or null when nothing was to do.
 */
function handEnvToElement(service) {
  const wall = globalThis.__web4ElementWall // mount.cjs
  try {
    const ws = globalThis.__web4WalledSession
    const dir = serviceDir(service)
    if (!wall || !dir || !ws || !ws.walledAt(process.cwd(), dir)) return null
  } catch { return null }
  const token = storedToken(service)
  if (!token) return null
  if (!existsSync(nodeTokenFile(service))) writeSecret(nodeTokenFile(service), `TELEGRAM_BOT_TOKEN=${token}\n`)
  const uid = typeof process.getuid === 'function' ? process.getuid() : -1
  try { if (lstatSync(envFile(service)).uid !== uid) return null } catch { /* no .env yet — it is made below */ }
  const incoming = path.join(stateDir(service), '.env.incoming')
  const part = path.join(stateDir(service), '.env.part')
  try {
    writeFileSync(incoming, `TELEGRAM_BOT_TOKEN=${token}\n`, { mode: 0o640 })
    chmodSync(incoming, 0o640)
    const a = wall.runAsElement(service, '/bin/cp', [incoming, part])
    const b = a.ok ? wall.runAsElement(service, '/bin/mv', ['-f', part, envFile(service)]) : a
    if (!b.ok) return `.env не передан элементу: ${(b.out || 'helper refused').slice(0, 200)}`
    return lstatSync(envFile(service)).uid !== uid ? '.env передан элементу (его владелец — пользователь элемента)' : '.env остался у узла'
  } catch (e) {
    return `.env не передан элементу: ${e instanceof Error ? e.message : e}`
  } finally {
    try { rmSync(incoming, { force: true }) } catch { /* gone */ }
  }
}

function openForElement(service, configDir) {
  try {
    const ws = globalThis.__web4WalledSession // mount.cjs — a computed require does not build in this module
    const dir = serviceDir(service)
    if (!dir || !ws || typeof ws.walledAt !== 'function' || !ws.walledAt(process.cwd(), dir)) return 0
  } catch { return 0 }
  const uid = typeof process.getuid === 'function' ? process.getuid() : -1
  let n = 0
  const open = (p, write, depth) => {
    let st
    try { st = lstatSync(p) } catch { return }
    if (st.isSymbolicLink() || st.uid !== uid) return
    const want = st.isDirectory() ? (st.mode | 0o050 | (write ? 0o020 : 0)) : (st.mode | 0o040 | (write ? 0o020 : 0))
    if ((want & 0o7777) !== (st.mode & 0o7777)) { try { chmodSync(p, want & 0o7777); n++ } catch { /* not ours to change */ } }
    if (st.isDirectory() && depth > 0) for (const e of (() => { try { return readdirSync(p) } catch { return [] } })()) open(path.join(p, e), write, depth - 1)
  }
  open(stateDir(service), true, 3)
  if (configDir) open(path.join(configDir, 'plugins'), false, 12)
  return n
}

/**
 * 374-4 (слово владельца 2026-10-02: «работу через Telegram бот, коммит автоматически всегда» — «коммит и сразу отправка в
 * GitHub»; в терминале — «нельзя запрещать делать коммит по требованию»). Правило дописывается к запуску агента ЭЛЕМЕНТА: агент
 * узла (`workspace: node`) правит само ядро, его отправка в GitHub — не этот путь. Один комплект на все элементы — правило
 * получают все, без правки репозиториев элементов. Команда — скрипт ядра по абсолютному пути (дверь «Отправить» по петле).
 */
function githubRule(service) {
  const manifestFile = path.join(process.cwd(), 'app', '[lang]', '(architectLayer)', 'architect', String(service), 'agent-kit.json')
  try {
    if (['node', 'main-agent'].includes(JSON.parse(readFileSync(manifestFile, 'utf8')).workspace)) return []
  } catch { /* общая копия [item] или служба без манифеста — элемент */ }
  const script = path.join(process.cwd(), 'scripts', 'element-github-push.mjs')
  return ['--append-system-prompt', `GitHub rule of this WEB4 ITEM (node step 374). When a task comes through the Telegram channel, finish it, commit your changes and immediately send them to GitHub by running, from your own folder: npm run github:self (861-6: the core's door with your own key, no boundary question; a template without that command — node "${script}" ${service}) — then tell the person the line it printed (===GITHUB_PUSH_OK=== or the reason). For a task typed in this terminal, commit as your instructions say and send to GitHub only when the person asks — with the same command. If the push cannot go and the person must act, never ask them to type a command with «!»: put a window — npm run ask-person -- "<what to do>" --copy "<the command>" — and say one line that it waits for them (Roma 2026-11-27).`]
}

// ── СИСТЕМНОЕ СООБЩЕНИЕ О СОСТОЯНИИ ───────────────────────────────────────────

/**
 * Тексты сообщения приносит страница бота на языке человека и с адресами разделов от того адреса, на котором
 * она открыта (на своём домене это публичные ссылки для телефона). Узел их хранит, потому что отвечает боту и
 * тогда, когда страница закрыта.
 */
function saveMessages(service, raw) {
  const pick = (v) => String(v ?? '').slice(0, 1000)
  const m = { active: pick(raw?.active), inactive: pick(raw?.inactive), noSubscription: pick(raw?.noSubscription) }
  if (!m.active || !m.inactive || !m.noSubscription) return { ok: false, error: 'bad-messages' }
  mkdirSync(stateDir(service), { recursive: true })
  writeFileSync(messagesFile(service), JSON.stringify(m, null, 2))
  // 411: язык страницы, где человек подключал бота, — начальный язык человека.
  if (raw?.lang) setPersonLang(service, raw.lang, 'page')
  return { ok: true }
}

const FALLBACK = {
  active: 'This message was sent by your node. Your terminal is active — write, Claude Code answers.',
  inactive: 'This message was sent by your node. Your terminal is not active — Claude Code will not answer. Open the node terminal and start the agent.',
  noSubscription: 'This message was sent by your node. Claude Code on the node’s machine is not signed in to a subscription. Sign in first, then start the agent in the terminal.',
}

// 689: у элемента на подписке своего человека «вошёл ли» спрашивается в ЕГО папке Claude Code, а не у узла.
function claudeSignedIn(service) {
  if (accountMissing(service)) return Promise.resolve(false) // 832-5: the node's own login is never this element's on a server
  // 839-6 (the owner, Telegram 928: a walled element's bot answered «not signed in» to a signed-in element): an element that may run only
  // on its own account (walled, or an app of its own) has its sign-in files owned by its own user, 0600 — `claude auth status` run as the
  // node reads nothing there. Signed in is the files' existence (lib/agent-kit/claude-account.cjs), never a `claude` run against them.
  try {
    const ca = globalThis.__web4ClaudeAccount // mount.cjs — a computed require does not build in this module
    if (service !== MAIN_AGENT && ca && typeof ca.ownOnly === 'function' && ca.ownOnly(process.cwd(), service)) return Promise.resolve(ca.ownSignedIn(process.cwd(), service))
  } catch { /* the old way below */ }
  return new Promise((resolve) => setImmediate(() => resolve(claudeAuthState(ownClaudeDir(service)).loggedIn)))
}

/**
 * 832-5 (the owner, Telegram 627: «Telegram элемента на сервере … выводит мне необходимость выбрать модель потом … усилия я все это выбираю
 * и ничего не меняется … по циклу»): on a dedicated server an element's agent runs only on its own Claude account (811-5b, bridge.cjs
 * `no-account`). Without it there is nothing to choose and nothing to turn on — the bot says so with the page, never asks model or effort.
 */
function accountMissing(service) {
  if (service === MAIN_AGENT) return false
  try {
    const dir = serviceDir(service)
    if (!dir || ownClaudeDir(service)) return false
    const ws = globalThis.__web4WalledSession // mount.cjs — a computed require does not build in this module
    return Boolean(ws && typeof ws.walledAt === 'function' && ws.walledAt(process.cwd(), dir))
  } catch { return false }
}

// 814-3 (the owner, Telegram 212, 2026-11-20: «Первое сообщение … должно содержать наверное жирный шрифт: вы начнёте получать ответы сразу
// же после подключения к активной подписке … сейчас там приходят и избыточное информация»): a status of two or more lines is sent with its
// first line bold (Telegram's HTML mode, every part escaped); a one-line status (the node's own fallback, an older launch) stays plain text.
const escHtml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
function statusBody(text) {
  const [first, ...rest] = String(text).split('\n')
  if (!rest.length) return { text }
  return { text: `<b>${escHtml(first)}</b>\n${escHtml(rest.join('\n'))}`, parse_mode: 'HTML' }
}

/** Состояние словами: подписка не подключена → сначала она; иначе — активен ли терминал. */
async function statusMessage(service) {
  const m = { ...FALLBACK, ...readJson(messagesFile(service), {}) }
  if (accountMissing(service)) { const t = await askTable(service); return { text: failedWords(t, personName(service), 'no-account', service, null, { button: true }), trouble: true, ...signInKeyboard(t, 'no-account', service) } }
  if ((await claudeSignedIn(service)) === false) return { text: m.noSubscription, trouble: true }
  return { text: running(service) ? m.active : m.inactive, trouble: false }
}

// ── УЗЕЛ ЧИТАЕТ БОТА, ПОКА ТЕРМИНАЛ ВЫКЛЮЧЕН ─────────────────────────────────

const idleKey = (service) => `__web4TelegramIdle:${service}`
// 737-11a: a node on its dedicated server rehearsing (phase «silent», `lib/hosting/phase.cjs`) — read as a file here: this module is bundled
// with the channel door, and a require by a computed path does not build (✗ 552-6).
const silentServer = () => readJson(path.join(/* turbopackIgnore: true */ ROOT, 'data', 'node', 'server.json'), {})?.phase === 'silent'

/**
 * 934-E3: the install agent of a fresh node reads this bot — `scripts/install-agent.mjs` holds `install-agent.json` {pid} in the bot's
 * folder while it leads the install in Telegram, and `npm run launch` starts the node in the middle of it. The core's own poller keeps
 * off: a bot has ONE reader (two → Telegram's 409 and the person's messages split between them). A dead pid is no reader.
 */
function installAgentReads(service) {
  const pid = Number(readJson(path.join(stateDir(service), 'install-agent.json'), null)?.pid)
  if (!(pid > 1)) return false
  try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' }
}

async function idleTick(service) {
  const token = storedToken(service)
  if (!token || running(service) || installAgentReads(service)) return
  const got = await tg(token, 'getUpdates', { allowed_updates: ['message', 'callback_query'], timeout: 0 })
  // 409 — бота читает кто-то другой (канал только что поднялся): уступаем без шума.
  if (!got.ok || !Array.isArray(got.result) || got.result.length === 0) return
  if (running(service)) return
  const updates = got.result
  await tg(token, 'getUpdates', { offset: updates[updates.length - 1].update_id + 1, timeout: 0 })

  const a = readJson(activationFile(service), null)
  const nonce = a && Date.now() - a.createdAt < ACTIVATION_LIFETIME_MS ? a.nonce : ''
  const answered = new Set()
  for (const u of updates) {
    if (u.callback_query) {
      // 737-11a: nothing is started from a rehearsing server — a stray button only gets its acknowledgement.
      if (silentServer()) { await tg(token, 'answerCallbackQuery', { callback_query_id: u.callback_query.id }); continue }
      await onButton(service, token, u.callback_query)
      continue
    }
    const msg = u.message
    if (!msg || msg.chat?.type !== 'private' || !msg.from) continue
    const sender = String(msg.from.id)
    let activated = false
    if (nonce && typeof msg.text === 'string' && msg.text.trim() === `/start ${nonce}`) {
      const acc = { dmPolicy: 'allowlist', allowFrom: [], groups: {}, pending: {}, ...readJson(accessFile(service), {}) }
      if (!acc.allowFrom.map(String).includes(sender)) acc.allowFrom.push(sender)
      writeSecret(accessFile(service), JSON.stringify(acc, null, 2))
      rmSync(activationFile(service), { force: true })
      firstPersonLang(service, sender, msg.from.language_code)
      activated = true
    } else if (!access(service).allowed.includes(sender)) {
      // Чужим узел не отвечает: список допущенных — единственная граница бота.
      continue
    }
    // 993-5 5-6: the person is back — the node's lines that waited for them go (class В of Roma's checklist 3338)
    if (!activated) try { personBack(service, msg.chat.id) } catch { /* a line may stay — never the message's failure */ }
    // 949-2 (✗ 2026-12-11, fractera.ai, a factory bot without «Приложение»): the factory connects a bot before its person ever opened the
    // chat, and Telegram refuses a button for a chat that does not exist yet — the admitted person's message is the first moment it can
    // hold. Once per chat (the module's record), never on the main bot.
    if (!activated && service !== 'build') void Promise.resolve(globalThis.__web4TgMenu?.ensureElement?.(ROOT, String(service).split('--')[0], sender)).catch(() => null)
    // 597-4: the main agent's bot gets the node's menu in this person's chat at the moment of the link (scope chat stands above the
    // plugin's own menu).
    if (activated && service === 'build') {
      try { await nodeCommands().applyMenu(token, [sender], personLang(service)) } catch { /* the menu is a convenience — `npm run commands -- menu` sets it again */ }
      // 843 (the aifa.dev server's agent, 2026-11-23, Telegram 1164): on a fresh server the bot comes after the first build, so the build's
      // refresh found no bot and the «Пульт» button stayed default; the admission sets it (setMyCommands above never touches it).
      try { await globalThis.__web4TgMenu?.refresh(ROOT) } catch { /* a convenience — `npm run tg-app -- menu` sets it again */ }
    }
    // 778 (the owner, 2026-11-17, the plan's «да»): an element's bot opens the element's Mini App (`<its address>/tg`, closed by its admin
    // role) from the menu button of the person it just admitted. The module is mounted by `lib/agent-kit/mount.cjs` (a path from the
    // core's root does not resolve in the build — 552-6).
    if (activated && service !== 'build') {
      try { await globalThis.__web4TgMenu?.ensureElement(ROOT, String(service).split('--')[0], sender) } catch { /* a convenience — `npm run tg-app -- menu <id>` sets it again */ }
    }
    // 846 (aifa.dev, cmdfc, 2026-11-23): admitted while the agent's session runs without the channel — the bridge restarts the same
    // conversation with the channel after the turn in flight; the poller never waits for it (a restart may wait hours for a quiet screen).
    if (activated && !silentServer() && admittedFn()) {
      void Promise.resolve(admittedFn()(service)).then((r) => { if (r?.did === 'restarted') console.log(`[telegram] ${service}: после допуска сессия перезапущена с каналом`) }).catch((e) => console.log(`[telegram] ${service}: перезапуск с каналом после допуска не удался — ${String(e?.message ?? e).slice(0, 160)}`))
    }
    // 737-11a (владелец 2026-11-13: «После подтверждения сервер сразу стартует установленный на него Telegram»): бот выделенного сервера
    // во время репетиции впускает по ссылке и отвечает одной строкой — узел ещё живёт на домашнем компьютере, и ни один агент здесь не
    // стартует до переезда (замок `lib/agent-kit/mount.cjs` закрывает двери пробуждения, а этот — кнопки и «/on» самого бота).
    if (silentServer()) {
      if (answered.has(msg.chat.id)) continue
      answered.add(msg.chat.id)
      const t = await askTable(service)
      if (activated) await sendKept(token, { chat_id: msg.chat.id, text: t.silentServer ?? ASK.en.silentServer }) // 639: остаётся — итог допуска
      else await sendVanishing(token, { chat_id: msg.chat.id, text: t.silentServer ?? ASK.en.silentServer }) // 639: исчезает — состояние
      continue
    }
    // 409-4 (владелец 2026-10-05: агент просыпается «и на сообщение в Telegram», с подтверждением до старта): текст
    // допущенного при выключенном терминале — не «терминал не активен», а тот же вопрос с кнопками; после «Запустить» агент
    // получает это сообщение. 597-4: с вещью и подписью; команды узла — по `idleDecision`; прочие «/…» и неподключённая
    // подписка — прежнее сообщение о состоянии.
    // 804-7c (the owner, 2026-11-19: «ты как агент в равной степени и телеграммы чётко должны понимать свое разделение кто твой хозяин»):
    // the bot of an app of its own tells the person it just admitted whose bot it is — kept, it is the result of the admission.
    if (activated && service !== 'build' && ownAppOf(service)) {
      const t = await askTable(service)
      await sendKept(token, { chat_id: msg.chat.id, text: (t.ownAppBot ?? ASK.en.ownAppBot)(personName(service)), disable_web_page_preview: true })
    }
    // 604: a folder trust question waits for this chat's «yes» — a short plain yes answers it here, with no agent turned on. Anything
    // else goes on as before, and the main agent, woken by it, reads the person's meaning (the pending question rides in its prompt).
    if (!activated && trustWaitingVia(service).length && trustYes(msg.text)) {
      await answerTrustHere(service, token, msg.chat.id)
      continue
    }
    const d = activated ? { do: 'status' } : idleDecision(msg, service)
    if (d.do === 'list') {
      await sendKept(token, { chat_id: msg.chat.id, text: await commandsText(service), disable_web_page_preview: true }) // 639: список — сам ответ человеку
      continue
    }
    // 620: ключ OpenAI в чате спящего главного агента — узел сохраняет его сам и удаляет сообщение; ни агенту, ни в файлы бота ключ не идёт.
    if (d.do === 'openai-key') {
      const t = await askTable(service)
      const saved = await saveOpenAiKey(d.key)
      const gone = await tg(token, 'deleteMessage', { chat_id: msg.chat.id, message_id: msg.message_id })
      const said = (saved.ok ? (t.keySaved ?? ASK.en.keySaved) : (t.keyRejected ?? ASK.en.keyRejected)(saved.error)) + (gone.ok ? '' : ` ${t.keyNotDeleted ?? ASK.en.keyNotDeleted}`)
      await sendKept(token, { chat_id: msg.chat.id, text: said }) // 639: итог (ключ принят) или беда (не принят)
      console.log(`[telegram] ${service}: ключ OpenAI из чата — ${saved.ok ? 'сохранён' : `не принят (${saved.error})`}, сообщение ${gone.ok ? 'удалено' : 'не удалено'}`)
      continue
    }
    if (d.do !== 'status' && (await claudeSignedIn(service)) !== false) {
      const t = await askTable(service)
      const a = personName(service)
      // Владелец 2026-10-06: «выключи» выключенному агенту — не повод его включать; ответ «уже выключен».
      if (d.do === 'already-off') {
        await sendVanishing(token, { chat_id: msg.chat.id, text: (t.alreadyOff ?? ASK.en.alreadyOff)(a) })
        continue
      }
      // 620: очистить контекст, показать его или подготовить к сбросу выключенному агенту — нечего: контекста нет, будить незачем.
      if (d.do === 'off-session') {
        await sendVanishing(token, { chat_id: msg.chat.id, text: (t.offSession ?? ASK.en.offSession)(a) })
        continue
      }
      // 666: «/opus» спящему агенту — список усилий; запрос, если он уже ждёт, едет с ним.
      if (d.do === 'effort') {
        await askEffort(service)
        continue
      }
      // 597-4: «включить» — само согласие человека: агент стартует без поручения (ноль токенов), вопроса с кнопками нет.
      // 620: «/opus», «/sonnet», «/haiku» спящему агенту — то же согласие, сразу на этой модели (как кнопки 611).
      if (d.do === 'start') {
        // 937 (✗ 2026-12-08, the main agent woke with 28 of the owner's messages from 2026-11-16 on as if new): the queue was cleared only by
        // the question's buttons, so a bare «включить» left it to grow for weeks. The bare word is the same consent: what waits rides along.
        const waiting = readJson(pendingFile(service), null)
        const carried = (waiting?.items ?? []).map((it) => it.text).filter(Boolean).join('\n\n')
        const urls = (waiting?.items ?? []).map((it) => it.declineUrl).filter(Boolean)
        let out = starterFn() ? await starterFn()(service, { ...(d.model ? { model: d.model } : {}), ...(carried ? { text: carried, taskUrls: urls } : {}), fromQueue: true }) : { ok: false, reason: 'no-starter' }
        // 614-1: «включён — пишите ему» — только когда встал канал; не встал — сессия уже закрыта, человеку «Извините…».
        const ch = out.ok && typeof out.channelReady === 'function' ? await out.channelReady() : null
        if (ch && !ch.up) out = { ok: false, reason: ch.reason === 'channel' ? 'channel' : 'session-ended', waited: ch.waited }
        if (out.ok && waiting) {
          rmSync(pendingFile(service), { force: true })
          for (const x of waiting.asked ?? []) { await tg(token, 'editMessageReplyMarkup', { chat_id: x.chat, message_id: x.messageId, reply_markup: { inline_keyboard: [] } }); vanish(token, x.chat, x.messageId) }
        }
        const said = out.ok ? `${(t.onNow ?? ASK.en.onNow)(a)}${modeLine(out, t)}` : out.reason === 'memory' ? t.memory(a, out.freeMb, out.perSessionMb, out.top) : out.reason === 'channel' ? (t.channelFailed ?? ASK.en.channelFailed)(a, out.waited) : failedWords(t, a, out.reason, service, null, { button: true })
        // 639: «включён — пишите ему» исчезает; беда (память, канал) остаётся — она ждёт действия человека.
        if (out.ok) await sendVanishing(token, { chat_id: msg.chat.id, text: said, disable_web_page_preview: true })
        else await sendKept(token, { chat_id: msg.chat.id, text: said, disable_web_page_preview: true, ...(out.reason === 'memory' || out.reason === 'channel' ? {} : signInKeyboard(t, out.reason, service)) })
        continue
      }
      const who = [msg.from.first_name, msg.from.last_name].filter(Boolean).join(' ') || msg.from.username || sender
      const said = d.text || `(${d.thing?.label ?? 'сообщение'})`
      await askToStart(service, { text: humanPrompt(service, msg.chat.id, who, said, d.thing, msg.date), from: who, about: said, kind: 'human' })
      continue
    }
    if (answered.has(msg.chat.id)) continue
    answered.add(msg.chat.id)
    // 639: «подписка не подключена» ждёт действия человека — остаётся; состояние терминала — исчезает
    const status = await statusMessage(service)
    await (status.trouble ? sendKept : sendVanishing)(token, { chat_id: msg.chat.id, ...statusBody(status.text), disable_web_page_preview: true, ...(status.reply_markup ? { reply_markup: status.reply_markup } : {}) })
  }
}

// ── ПОДТВЕРЖДЕНИЕ ЗАПУСКА В TELEGRAM (409-3) ──────────────────────────────────
//
// Владелец 2026-10-05: «запрос → подтверждение в Telegram → сессия → предложение закрыть»; «ждём без предела, проверка
// каждые 3 с»; бота нет — старт сразу. Бот элемента подключён (токен И хотя бы один допущенный — то же определение, что у
// рассылки 408-5) и сессии нет — `wake` не рождает сессию, а зовёт `askToStart`: допущенным уходит вопрос с кнопками
// «Запустить» / «Не сейчас», запросы копятся в `data/services/<id>/wake/pending.json` (переживают перезапуск узла). Нажатие
// приходит опросу узла (`idleTick`, `callback_query`) — пока терминал выключен, бота читает только он. «Запустить» → `starter`
// (его кладёт bridge.cjs: `wake` с подтверждением) и все накопленные тексты во вход агента. «Не сейчас» → запросы сняты,
// каждому вызывающему, оставившему `declineUrl`, — ответ «человек не стал запускать» (иначе его задача ждала бы вечно).

/** Подключён ли бот службы: токен и хотя бы один допущенный. */
function connected(service) {
  return Boolean(storedToken(service)) && access(service).allowed.length > 0
}

// ── ЯЗЫК ЧЕЛОВЕКА (411; владелец 2026-10-06: «в своем чате я вижу на своем языке по дефолту ну или если я уже после этого перешёл
// на другой язык») ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Значение, а не догадка: `person.json` в папке бота — `{ lang, source, at }`. Источники: `page` — язык страницы, где бота
// подключали (страница шлёт его вместе с системными текстами); `agent` — свой агент увидел, что человек пишет на другом языке, и
// сообщил дверью `POST /api/agents/person-lang`. Страница не перекрывает выбор агента: человек уже перешёл на свой язык.
// `factory`, `invite` — фабрика ботов и приглашение; `telegram` — допуск по ссылке, когда языка ещё нет (`firstPersonLang`).
// Нет файла — прежняя догадка по кириллице системных текстов (бот, подключённый до 411).

const personFile = (service) => path.join(stateDir(service), 'person.json')
const LANG_CODE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/

function personLang(service) {
  const p = readJson(personFile(service), null)
  if (p && typeof p.lang === 'string' && LANG_CODE.test(p.lang)) return p.lang
  // 636-7 (✗ 2026-11-03: у памяти нет своего бота, её сессия решила «en» и написала напоминание по-английски): у элемента без своего
  // бота человек тот же, что у главного агента, — его язык.
  if (service !== 'build') {
    const m = readJson(personFile('build'), null)
    if (m && typeof m.lang === 'string' && LANG_CODE.test(m.lang)) return m.lang
  }
  try { return /[а-яё]/i.test(readFileSync(messagesFile(service), 'utf8')) ? 'ru' : 'en' } catch { return 'en' }
}

function setPersonLang(service, lang, source) {
  const code = String(lang ?? '').trim().toLowerCase()
  if (!LANG_CODE.test(code)) return { ok: false, error: 'bad-lang' }
  const cur = readJson(personFile(service), null)
  if (source === 'page' && cur?.source === 'agent') return { ok: true, lang: cur.lang, kept: true }
  mkdirSync(stateDir(service), { recursive: true })
  writeFileSync(personFile(service), JSON.stringify({ lang: code, source, at: new Date().toISOString() }, null, 2))
  return { ok: true, lang: code }
}

/**
 * 968-G1a-1 (j) (✗ 2026-12-15, Roma 1289: his Mini App opened in English). A bot connected by its link alone — no page, no factory — had no
 * `person.json` until its agent first reported a language (dqtfc: 23:17 → 04:39), and an element reads only its own file, so its links took
 * the site's first language. The admission writes one: the person the main agent already talks to keeps the language they speak there;
 * anyone else — their own Telegram's (`from.language_code`); neither known — the value `personLang` gave before. A kept language stays.
 */
function firstPersonLang(service, sender, telegramLang) {
  if (typeof readJson(personFile(service), null)?.lang === 'string') return null
  const known = service !== 'build' && access('build').allowed.includes(String(sender)) && typeof readJson(personFile('build'), null)?.lang === 'string'
  const theirs = String(telegramLang ?? '').trim().toLowerCase()
  try { return setPersonLang(service, !known && LANG_CODE.test(theirs) ? theirs : personLang(service), 'telegram') } catch { return null } // the admission never fails on it
}

/**
 * 411-2: таблицы текстов на языке человека — en/ru встроены, прочие языки переводятся один раз ключом OpenAI ядра и кэшируются
 * (`translate.cjs`); перевода нет — английский. Объявлены ниже `ASK` и `CLOSE`, вызываются при отправке.
 */
async function askTable(service) {
  const l = personLang(service)
  if (ASK[l.split('-')[0]]) return ASK[l.split('-')[0]]
  return tableFor('telegram-ask', ASK.en, l)
}
async function closeTable(service) {
  const l = personLang(service)
  if (CLOSE[l.split('-')[0]]) return CLOSE[l.split('-')[0]]
  return tableFor('telegram-close', CLOSE.en, l)
}


/** `<адрес>.<зона>` элемента — как подпись рассылки 408-5. */
function named(service) {
  let address = service
  try {
    const a = JSON.parse(readFileSync(path.join(/* turbopackIgnore: true */ ROOT, 'data', 'services', service, 'address.json'), 'utf8')).address
    if (typeof a === 'string' && a) address = a
  } catch { /* адрес = id */ }
  try {
    const zone = JSON.parse(readFileSync(path.join(ROOT, 'logs', 'domain.json'), 'utf8')).zone
    if (typeof zone === 'string' && zone && !address.includes('.')) return `${address}.${zone}`
  } catch { /* без зоны */ }
  return address
}

/**
 * 547 (владелец 2026-10-19: «ты активируешь папку также как и запускаешь агента то есть прямо из чата»): доверяет ли Claude Code
 * папке агента. Claude Code помнит доверие на путь папки (`~/.claude.json`, `projects[<путь>].hasTrustDialogAccepted`) — у нового
 * и переименованного элемента записи нет, и первый запуск стоит на вопросе «Is this a project you trust?». Узел файл только читает:
 * отвечает на вопрос тем же нажатием, что человек (`bridge.cjs`). null — не известно (файла нет, формат другой).
 */
function folderTrusted(service) {
  const dir = serviceDir(service)
  if (!dir) return null
  // 689: у элемента на подписке своего человека доверие помнит ЕГО папка Claude Code (`<своя папка>/.claude.json`).
  const home = ownClaudeDir(service)
  try {
    const projects = JSON.parse(readFileSync(home ? path.join(home, '.claude.json') : path.join(os.homedir(), '.claude.json'), 'utf8')).projects ?? {}
    const key = dir.replace(/\\/g, '/')
    const entry = projects[key] ?? projects[dir]
    return entry ? entry.hasTrustDialogAccepted === true : false
  } catch { return null }
}

/** 547: пути разделов агента без языка — у рождённого элемента они под его адресом (797: наверху дерева, без `build/`), у служб ядра — под `architect/`. */
function sectionPaths(service) {
  if (isBornItem(service)) {
    const address = readJson(path.join(/* turbopackIgnore: true */ ROOT, 'data', 'services', service, 'address.json'), null)?.address
    const a = typeof address === 'string' && /^[a-z0-9-]{1,40}$/.test(address) ? address : service
    return { terminal: `/${a}/terminal`, subscription: `/${a}/subscription` }
  }
  return { terminal: `/architect/${service}/terminal`, subscription: `/architect/${service}/claude-code` }
}

/** 832-4: why an agent did not turn on, in the person's words; `no-account` names the page where its own Claude account is signed in. */
// 894-3: an element a person took by its invitation (`data/node/invites.json`, read as a file — a computed require does not build here,
// ✗ 552-6) is talked to by that person, who has no main bot to write to — its words never send them there.
const takenByInvite = (service) => readJson(path.join(/* turbopackIgnore: true */ ROOT, 'data', 'node', 'invites.json'), {})?.elements?.[String(service).split('--')[0]]?.state === 'taken'
// 907-2 (Roma 3431: the bot sent a link to the panel — a phone's browser, not signed in): with an HTTPS address the words name a button,
// and the button opens the core's sign-in page of THIS element, signed by its own bot (`?el=<id>&view=claude`, 898-5); without one — the link.
function failedWords(t, a, reason, service, via, { button = false } = {}) {
  if (reason === 'no-account') {
    if (button && signInUrl(service, via)) return ((takenByInvite(service) ? t.noAccountAdminBtn ?? ASK.en.noAccountAdminBtn : null) ?? t.noAccountBtn ?? ASK.en.noAccountBtn)(a)
    return ((takenByInvite(service) ? t.noAccountAdmin ?? ASK.en.noAccountAdmin : null) ?? t.noAccount ?? ASK.en.noAccount)(a, `${coreOrigin()}/${personLang(via || service)}${sectionPaths(service).subscription}`)
  }
  return t.failed(a, String(reason ?? 'unknown'))
}

/** 907-2: the sign-in page of element `service` for its own bot's web_app button; null without an HTTPS address of the core. */
function signInUrl(service, via) {
  const id = String(service).split('--')[0]
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(id) || id === MAIN_AGENT) return null
  let base = coreOrigin()
  if (!base.startsWith('https://')) {
    const tun = readJson(path.join(/* turbopackIgnore: true */ ROOT, 'logs', 'tunnel.json'), null)
    base = tun && typeof tun.url === 'string' && tun.url.startsWith('https://') && !tun.dead ? tun.url.replace(/\/+$/, '') : null
  }
  return base ? `${base}/api/node/tg-app?el=${id}&view=claude&lang=${personLang(via || service)}` : null
}

/** 907-2: `{ reply_markup }` with the sign-in button for a `no-account` reply, else nothing — spread into the message. */
function signInKeyboard(t, reason, service, via) {
  const url = reason === 'no-account' ? signInUrl(service, via) : null
  return url ? { reply_markup: { inline_keyboard: [[{ text: t.signInBtn ?? ASK.en.signInBtn, web_app: { url } }]] } } : {}
}

/** Адрес ядра, который человек откроет с телефона: `architect.<зона>`, без своей зоны — эта машина. */
function coreOrigin() {
  const zone = readJson(path.join(ROOT, 'logs', 'domain.json'), null)?.zone
  return typeof zone === 'string' && zone ? `https://architect.${zone}` : `http://localhost:${process.env.PORT || 24680}`
}

// Тексты — языком человека (владелец 2026-10-05 одобрил образец: «Агенту roman пришёл вопрос от агента gyr1i / «…» / Агент roman
// сейчас выключен. Включить его, чтобы он ответил? / [Включить и ответить] [Не сейчас — gyr1i получит отказ]»). Кто говорит и
// кому — словами; «терминал» — внутреннее устройство, человеку говорится «агент включён / выключен». `a` — имя агента элемента
// (адрес без зоны), `c` — кто спрашивает (одно имя или список через запятую).

// 779: the ultracode warning lives in the core (one text for the bot and the Pult), handed over by lib/agent-kit/mount.cjs — a computed
// require here would break the core's build (check-agent-kits); read at the moment of asking, a kit without it keeps a plain fallback
function ultracodeWarning(lang) {
  const w = globalThis.__web4UltracodeWarning
  if (w && typeof w.warning === 'function') return w.warning(lang)
  return lang === 'ru' ? 'Ultracode может быть экстремально дорогим: он создаёт любое количество агентов. Нажимайте, если готовы к бюджету от 200 $.' : 'Ultracode can be extremely expensive: it creates any number of agents. Press only if you are ready for a budget of $200 or more.'
}
const ASK = {
  en: {
    oneCall: (a, c) => `Agent ${a} got a question from agent ${c}`,
    manyCalls: (a, n) => `Agent ${a} got ${n} questions`,
    fromLine: (c, q) => `from ${c}: «${q}»`,
    offCalls: (a) => `Agent ${a} is off now. Turn it on so it answers?`,
    offHuman: (a) => `Agent ${a} is off. Turn it on and pass your message to it?`,
    yourMessage: (q) => `Your message: «${q}»`,
    goCalls: 'Turn on and answer', goHuman: 'Turn on and pass',
    // 611 (owner 2026-10-30): three buttons — the model of the session is chosen by the person.
    goOn: 'Turn on', goMax: 'Turn on — maximum model (Opus)', goMid: 'Turn on — medium model (Sonnet)', goEco: 'Turn on — economy model (Haiku)',
    // 666 (owner 2026-11-06): Opus → the effort of the session; ultracode → a warning with two buttons.
    effortAsk: (a) => `Agent ${a} — the Opus model. Which effort should it work with?`,
    fxLow: 'Low', fxMedium: 'Medium (default)', fxHigh: 'High', fxXhigh: 'Very high (xhigh)', fxMax: 'Maximum (max)',
    fxUltra: 'Ultracode — workflows with subagents',
    back: 'Choose another model',
    // 779 (the owner, 2026-11-17, Telegram 462): the same words as the Pult's window — one text, lib/agent-kit/ultracode-warning.cjs
    get ultraWarn() { return ultracodeWarning('en') },
    ultraGo: 'Continue',
    modeIs: (m) => `Mode: ${m}.`,
    offEmpty: (a) => `Agent ${a} is off. Turn it on?`,
    // 846: the session runs, but without the channel — «off» was a lie there (cmdfc, 2026-11-23 15:53, Telegram 1210).
    deaf: (a) => `Agent ${a} is running without Telegram and cannot hear you. Restart it with Telegram (the conversation stays) and pass your message?`,
    ultraMissing: (a) => `Ultracode did not turn on for agent ${a}: Claude Code on the node's machine did not show it — it needs a fresh Claude Code and workflows allowed for your account. The agent works on Opus · max without workflows.`,
    noCalls: (c) => `Not now — ${c} gets a refusal`, noHuman: 'Not now',
    startedCalls: (a, c) => `Agent ${a} is on and answering ${c}.`,
    startedHuman: (a) => `Agent ${a} is on and got your message.`,
    declinedCalls: (a, c) => `Agent ${a} was not turned on — ${c} gets a refusal.`,
    declinedHuman: (a) => `Agent ${a} was not turned on.`,
    // 624-2 (владелец 2026-11-02): кто занимает память и что закрыть; «нажмите позже» без совета — отказ, а не помощь (закон 6: консультация).
    memory: (a, f, n, top) => `Agent ${a} was not turned on: not enough memory — ${f} MB available, ${n} MB needed.` +
      (top?.length ? `\nUsing the most memory now: ${top.map((x) => `${x.name} — ${x.mb >= 1024 ? `${(x.mb / 1024).toFixed(1)} GB` : `${x.mb} MB`}`).join(', ')}.` : '') +
      `\nClose what you do not need — the Claude Code installation chat, spare browser tabs — and press «Turn on» again.` +
      `\nIf this happens often, the node is cramped on its machine: ask the main agent which computer or VPS to move to.`,
    failed: (a, r) => `Agent ${a} did not turn on: ${r}. Press «Turn on» again.`,
    noAccount: (a, link) => `On the server agent ${a} works only on its own Claude account — it has none yet. Sign in to Claude on the element's page «Claude Code subscription»: ${link}\nThen press «Turn on». Until then, write to me in the main bot — I will do it myself.`,
    noAccountAdmin: (a, link) => `Agent ${a} works on your own Claude subscription — connect it once on the element's page «Claude Code subscription»: ${link}\nThen write to me here again.`,
    // 907-2: the same, with the sign-in button under the message (no link to the panel)
    noAccountBtn: (a) => `Agent ${a} works only on its own Claude account — it has none yet. Sign in with the button below, right from the phone: the same Claude account as yours will do — one subscription, its own sign-in.\nThen press «Turn on».`,
    noAccountAdminBtn: (a) => `Agent ${a} works on your own Claude subscription — connect it once with the button below, right from the phone.\nThen write to me here again.`,
    signInBtn: 'Sign in to Claude',
    declineText: (a) => `The owner of ${a} chose not to turn its agent on now.`,
    toast: 'Turning on…',
    moved: '↓ More questions came — the updated question is below.',
    alreadyOff: (a) => `Agent ${a} is already off.`,
    // 620: session commands to a sleeping agent and the OpenAI key sent to the main agent's chat.
    offSession: (a) => `Agent ${a} is off — its context is empty; the next conversation starts from a clean page.`,
    keySaved: 'OpenAI accepted the key — the node keeps it, and the message with the key is deleted.',
    keyRejected: (why) => `OpenAI did not accept the key (${why}) — the old key stays.`,
    keyNotDeleted: 'The bot could not delete the message with the key — delete it yourself.',
    // 737-11a: the bot of a dedicated server that is still rehearsing.
    silentServer: 'This bot is connected to your dedicated server. The project still runs in its former place — after the move the main agent will answer you here.',
    // 804-7c: the bot of an app of its own, to the person it just admitted.
    ownAppBot: (a) => `This is the bot of «${a}», an app of its own: it has its own owner and its own people, apart from the rest of the project. Its agent will get to know you in your first conversation.`,
    trustLine: 'Its folder is not trusted in Claude Code yet — «Turn on» trusts it as well.',
    waitingTerminal: (a, link) => `Agent ${a} is waiting for your answer in the terminal: ${link}`,
    // 597-4: «turn on» typed to a sleeping agent's bot — the agent starts with no task.
    onNow: (a) => `Agent ${a} is on — write to it.`,
    // 604: the folder trust question, asked in the main agent's chat.
    trustAsk: (a) => `Agent ${a} asks to work in its own folder on the node's machine. Claude Code asks this once for every folder. Allow? Reply «yes».`,
    trustDone: (a) => `Done: agent ${a} works in its folder. This question will not come again.`,
    trustGone: (a) => `Agent ${a} is no longer waiting for this answer — it was answered or turned off.`,
    // 614-1: the session was born, but its Telegram channel did not come up — the node closed it and reads the bot again.
    channelHeld: (a, since) => `Your message is waiting: agent ${a} has held its queue since ${since} and is not answering. The node has told the main agent, who will bring it back.`,
    channelFailed: (a, n) => `Sorry, agent ${a} could not start: its Telegram channel did not connect within ${n} seconds, so the agent is off again. Turn it on again in a couple of minutes.`,
    channelFailedKept: (a, n) => `Sorry, agent ${a} could not start: its Telegram channel did not connect within ${n} seconds, so the agent is off again. Your message is kept — press «Turn on» again in a couple of minutes.`,
    // 829: the agent is on, the message the person wrote while it slept did not reach it — said, never «got your message».
    heldLost: (a) => `Agent ${a} is on, but your message did not reach it: a question stood on its terminal's screen. Write it again — now it goes straight to the agent.`,
  },
  ru: {
    oneCall: (a, c) => `Агенту ${a} пришёл вопрос от агента ${c}`,
    manyCalls: (a, n) => `Агенту ${a} пришли вопросы (${n})`,
    fromLine: (c, q) => `от ${c}: «${q}»`,
    offCalls: (a) => `Агент ${a} сейчас выключен. Включить его, чтобы он ответил?`,
    offHuman: (a) => `Агент ${a} выключен. Включить его и передать ему ваше сообщение?`,
    yourMessage: (q) => `Ваше сообщение: «${q}»`,
    goCalls: 'Включить и ответить', goHuman: 'Включить и передать',
    goOn: 'Включить', goMax: 'Включить — максимальная модель (Opus)', goMid: 'Включить — средняя модель (Sonnet)', goEco: 'Включить — экономная модель (Haiku)',
    // 666: слова владельца предупреждения — «внимания ультра кот запускает рабочие процессы с множеством суб агентов которые автоматикой
    // Claude Code Agent с максимальной эффективностью размышлений. Это может привести к экстремально высоким расходам токенов»; кнопки —
    // «продолжить», «выбрать другую модель».
    effortAsk: (a) => `Агент ${a} — модель Opus. С какими усилиями ей работать?`,
    fxLow: 'Низкие — low', fxMedium: 'Средние — medium (по умолчанию)', fxHigh: 'Высокие — high', fxXhigh: 'Очень высокие — xhigh', fxMax: 'Максимальные — max',
    fxUltra: 'Ultracode — рабочие процессы с субагентами',
    back: 'Выбрать другую модель',
    get ultraWarn() { return ultracodeWarning('ru') },
    ultraGo: 'Продолжить',
    modeIs: (m) => `Режим: ${m}.`,
    offEmpty: (a) => `Агент ${a} выключен. Включить его?`,
    deaf: (a) => `Агент ${a} работает без Telegram и вас не слышит. Перезапустить его с Telegram (разговор сохранится) и передать сообщение?`,
    ultraMissing: (a) => `Ultracode у агента ${a} не включился: Claude Code на компьютере, где стоит узел, его не показал — нужна свежая версия Claude Code и разрешённые для вашей учётной записи рабочие процессы. Агент работает на Opus · max без рабочих процессов.`,
    noCalls: (c) => `Не сейчас — ${c} получит отказ`, noHuman: 'Не сейчас',
    startedCalls: (a, c) => `Агент ${a} включён и отвечает ${c}.`,
    startedHuman: (a) => `Агент ${a} включён и получил ваше сообщение.`,
    declinedCalls: (a, c) => `Агент ${a} не включён — ${c} получит отказ.`,
    declinedHuman: (a) => `Агент ${a} не включён.`,
    memory: (a, f, n, top) => `Агент ${a} не включён: не хватает памяти — доступно ${f} МБ, нужно ${n} МБ.` +
      (top?.length ? `\nБольше всего памяти сейчас занимают: ${top.map((x) => `${x.name} — ${x.mb >= 1024 ? `${(x.mb / 1024).toFixed(1).replace('.', ',')} ГБ` : `${x.mb} МБ`}`).join(', ')}.` : '') +
      `\nЗакройте лишнее — установочный чат Claude Code, ненужные вкладки браузера — и нажмите «Включить» ещё раз.` +
      `\nЕсли так бывает часто, узлу тесно на его компьютере: спросите главного агента, на какой компьютер или VPS перейти.`,
    failed: (a, r) => `Агент ${a} не включился: ${r}. Нажмите «Включить» ещё раз.`,
    // 832-4 (the owner, Telegram 625: «Агент marina не включился: no-account. Нажмите «Включить» ещё раз» — the press can never help)
    noAccount: (a, link) => `Агент ${a} на сервере работает только на своём аккаунте Claude — его ещё нет. Войдите в Claude на странице элемента «Подписка Claude Code»: ${link}\nПосле входа нажмите «Включить». А пока всё, что нужно, пишите мне в главный бот — сделаю сам.`,
    noAccountAdmin: (a, link) => `Агент ${a} работает на вашей подписке Claude — подключите её один раз на странице элемента «Подписка Claude Code»: ${link}\nПотом снова напишите мне здесь.`,
    noAccountBtn: (a) => `Агент ${a} работает только на своём аккаунте Claude — его ещё нет. Войдите кнопкой ниже, прямо с телефона: подойдёт тот же аккаунт Claude, что у вас, — подписка одна, вход у агента свой.\nПосле входа нажмите «Включить».`,
    noAccountAdminBtn: (a) => `Агент ${a} работает на вашей подписке Claude — подключите её один раз кнопкой ниже, прямо с телефона.\nПотом снова напишите мне здесь.`,
    signInBtn: 'Войти в Claude',
    declineText: (a) => `Хозяин ${a} не стал сейчас включать его агента.`,
    toast: 'Включаю…',
    moved: '↓ Пришли ещё вопросы — обновлённый вопрос ниже.',
    alreadyOff: (a) => `Агент ${a} уже выключен.`,
    offSession: (a) => `Агент ${a} выключен — контекст пуст, следующий разговор начнётся с чистого листа.`,
    keySaved: 'OpenAI принял ключ — узел его сохранил, сообщение с ключом удалено.',
    keyRejected: (why) => `OpenAI не принял ключ (${why}) — остаётся прежний.`,
    keyNotDeleted: 'Бот не смог удалить сообщение с ключом — удалите его сами.',
    silentServer: 'Этот бот подключён к вашему выделенному серверу. Проект пока работает на прежнем месте — после переезда здесь вам ответит главный агент.',
    ownAppBot: (a) => `Это бот «${a}» — самостоятельного приложения: у него свой хозяин и свои люди, отдельно от остального проекта. Агент приложения познакомится с вами в первом разговоре.`,
    trustLine: 'Его папка ещё не подтверждена в Claude Code — «Включить» подтвердит и её.',
    waitingTerminal: (a, link) => `Агент ${a} ждёт вашего ответа в терминале: ${link}`,
    onNow: (a) => `Агент ${a} включён — пишите ему.`,
    trustAsk: (a) => `Агент ${a} просит разрешения работать в своей папке на компьютере, где стоит узел. Claude Code спрашивает об этом один раз для каждой папки. Разрешить? Ответьте «да».`,
    trustDone: (a) => `Готово: агент ${a} работает в своей папке. Больше этот вопрос не появится.`,
    trustGone: (a) => `Агент ${a} уже не ждёт этого ответа — вопрос закрыт или агент выключен.`,
    channelHeld: (a, since) => `Ваше сообщение ждёт: агент ${a} с ${since} держит очередь и не отвечает. Узел уже сказал главному агенту, он вернёт его в строй.`,
    channelFailed: (a, n) => `Извините, агент ${a} не смог запуститься: его канал Telegram не подключился за ${n} секунд, поэтому агент снова выключен. Включите его ещё раз через пару минут.`,
    channelFailedKept: (a, n) => `Извините, агент ${a} не смог запуститься: его канал Telegram не подключился за ${n} секунд, поэтому агент снова выключен. Ваше сообщение сохранено — нажмите «Включить» ещё раз через пару минут.`,
    heldLost: (a) => `Агент ${a} включён, но ваше сообщение до него не дошло: на экране его терминала стоял вопрос. Напишите ещё раз — теперь оно придёт агенту напрямую.`,
  },
}

/**
 * 426 (владелец 2026-10-07: «нативно наша архитектура даже не знает о том, что у нас есть Telegram»): первой строкой — «узнай себя и
 * узел», как у задачи A2A (`lib/a2a/executor.ts` элемента): поручение в руках сильнее правила в инструкции. Только элементу, у
 * которого есть `npm run passport` (паспорт нового вида) — остальным такой команды нет.
 * 548-15: только `passport -- me` — тем же словом, что задача A2A элемента (548-14): часть `node` в нём постоянного размера, а
 * `passport -- project` на пробуждении рос бы с числом элементов узла; соседа агент ищет по нужде.
 */
function knowYourself(service) {
  try {
    const pkg = JSON.parse(readFileSync(path.join(serviceDir(service), 'package.json'), 'utf8'))
    if (!pkg?.scripts?.passport) return ''
  } catch { return '' }
  return 'Сначала узнай себя: npm run passport -- me (навык own-service-props-detection; вывод читай целиком, не режь head; часть node — где ты живёшь). Соседа ищи только по нужде: npm run a2a -- find <английские слова>. Как отвечать человеку — навык telegram-channel. '
}

/**
 * 409-4: что вставить агенту из сообщения человека — кто, откуда и как ответить (инструмент reply канала Telegram).
 * 597-4: вещь сообщения (фото, документ, голос…) едет номером файла — агент скачает её инструментом канала. ✗ До 597-4 спящий бот на фото
 * отвечал справкой о состоянии, и вещь терялась: «фото, потом «запомни, это моя мама»» будило агента без фото.
 */
// 937: the message's own time (Telegram's `date`, UTC) — a message that waited in the queue is never taken for a new one.
function humanPrompt(service, chatId, who, said, thing = null, date = null) {
  const att = thing ? ` [вложение: ${thing.label}, file_id ${thing.file_id} — скачай его инструментом download_attachment канала и прочитай]` : ''
  const when = Number(date) > 0 ? ` (написано ${new Date(Number(date) * 1000).toISOString().slice(0, 16).replace('T', ' ')} UTC)` : ''
  return `${knowYourself(service)}Сообщение из Telegram от ${who} (chat_id ${chatId})${when}, пока ты был выключен: ${said}${att} — ответь ему в Telegram инструментом reply канала (chat_id ${chatId}).${trustNote(service)}`
}

// 597-4: the node's commands (`lib/agent-kit/commands.cjs`) — put on `globalThis` by the bridge's mount (`lib/agent-kit/mount.cjs`).
// 🛑 Not `require(path.join(ROOT, …))`: a door imports this file, and the core's build cannot resolve a path from the working folder
// («server relative imports are not implemented yet», ✗ 552-6; repeated in 597-4 and found by the rebuild of 599-4 — 26 errors).
// 804-7c: what the element is (`lib/web4-items/element-app.cjs`), put on `globalThis` by the same mount; not mounted — not an own app.
const ownAppOf = (service) => {
  try { return globalThis.__web4ElementApp?.appOf(String(service).split('--')[0], ROOT) === 'own' } catch { return false }
}
const nodeCommands = () => {
  const m = globalThis.__web4NodeCommands
  if (!m) throw new Error('the node commands are not mounted')
  return m
}
const THING_KINDS = [['document', 'документ'], ['voice', 'голосовое'], ['audio', 'аудио'], ['video', 'видео'], ['video_note', 'видеосообщение']]

/** The thing a Telegram message carries — { kind, label, file_id } — or null. A photo — its largest size (the plugin does the same). */
function thingOf(msg) {
  if (Array.isArray(msg?.photo) && msg.photo.length) return { kind: 'photo', label: 'фото', file_id: msg.photo[msg.photo.length - 1].file_id }
  for (const [k, label] of THING_KINDS) if (msg?.[k]?.file_id) return { kind: k, label, file_id: msg[k].file_id }
  return null
}

/**
 * 597-4: what a sleeping bot does with one message — code with no model, so only what a miss cannot hurt (owner 2026-10-26: «анализ прямого
 * совпадения это вариант который нельзя использовать» — the agent's model reads the rest): a bare «команды» / /commands → the list; a bare
 * «включить» / /on → the agent starts with no task; «выключи» → it is already off; a text or a thing (photo, document, voice…, with its
 * caption) → into the question «turn on and pass?», as before — now with the thing; /start, /help, /status and other slashes → the status.
 */
function idleDecision(msg, service) {
  const text = String(msg?.text ?? msg?.caption ?? '').trim()
  const thing = thingOf(msg)
  // 620: an OpenAI key in the main agent's chat — the node keeps it itself (a pattern this exact cannot be a phrase: no miss, no false hit).
  const key = service === 'build' ? text.match(OPENAI_KEY)?.[0] : null
  if (key) return { do: 'openai-key', key }
  let cmds = null
  try { cmds = nodeCommands() } catch { /* no list — the old behaviour */ }
  if (!thing) {
    const bare = cmds ? cmds.bareOf(text) : null
    if (bare === 'commands') return { do: 'list' }
    if (bare === 'on') return { do: 'start' }
    // 666: Opus всегда ведёт к выбору усилий — и кнопкой, и голым «/opus» спящему агенту.
    if (bare === 'opus') return { do: 'effort' }
    if (['sonnet', 'haiku'].includes(bare)) return { do: 'start', model: bare }
    if (['clear', 'context', 'prepare'].includes(bare)) return { do: 'off-session' }
    if (bare === 'off' || OFF_WORDS.test(text)) return { do: 'already-off' }
    // A slash command of the node's list with words («/remember …») is a message; any other slash — the status, as before.
    if (text.startsWith('/') && !(cmds && cmds.slashOf(text))) return { do: 'status' }
  }
  if (text || thing) return { do: 'message', text, thing }
  return { do: 'status' }
}

const OPENAI_KEY = /\bsk-[A-Za-z0-9_-]{20,300}/
/**
 * 620: the key goes through the core's own door `/api/architect/environment` (loopback, as `npm run openai-key`): OpenAI is asked for real
 * before anything is written, a refusal leaves the file untouched. → { ok } | { ok: false, error }.
 */
async function saveOpenAiKey(key) {
  const port = readJson(path.join(ROOT, 'logs', 'runtime.json'), {})?.port ?? 24680
  try {
    const r = await fetch(`http://localhost:${port}/api/architect/environment`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ target: 'core', name: 'OPENAI_API_KEY', value: key }), signal: AbortSignal.timeout(30_000) })
    const b = await r.json().catch(() => ({}))
    return b.ok ? { ok: true } : { ok: false, error: String(b.error ?? r.status) }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  }
}

/** The list of the node's commands in the person's language (ru and en built in, any other — translated once and cached). */
async function commandsText(service) {
  const lang = personLang(service)
  const cmds = nodeCommands()
  if (['ru', 'en'].includes(lang.split('-')[0])) return cmds.humanList(lang)
  const t = await tableFor('telegram-commands', { list: cmds.humanList('en') }, lang)
  return t.list
}

/** «Выключи» и его родня целиком, без другого текста: выключенному агенту это не поручение, а просьба, которая уже исполнена. */
// 548-15: `\s` вместо `s` — обратные косые были потеряны (найдено в 545), и «выключи .» с пробелом не узнавалось.
const OFF_WORDS = /^\s*(выключи(ть|сь)?|выключай|закрой|закрыть|стоп|off|turn( it)? off|switch off|stop|close)\s*[.!]*\s*$/i

const allHuman = (items) => items.length > 0 && items.every((it) => it.kind === 'human')

const cutText = (t, n) => (t.length > n ? `${t.slice(0, n - 1)}…` : t)

/** Имя элемента для человека: адрес без зоны узла (`roman`, а не `roman.throughsongs.com` и не id). */
/**
 * 847 (the aifa.dev server's agent, 2026-11-23 letter 1.3б: the bot said «Это бот «cmdfc»…», «Агент cmdfc сейчас выключен…» while the
 * element is «Diana» in its passport and the panel's menu): the name for people, in the order of `lib/web4-items/name-file.cjs` (the
 * menu and `card`) — the core's name (`data/services/<id>/name.json`) → the passport's `name` (not its id or address) → the short address.
 */
function personName(service) {
  const base = String(service).split('--')[0]
  try {
    const n = JSON.parse(readFileSync(path.join(/* turbopackIgnore: true */ ROOT, 'data', 'services', base, 'name.json'), 'utf8')).name
    if (typeof n === 'string' && n.trim()) return n.replace(/\s+/g, ' ').trim().slice(0, 60)
  } catch { /* no name given by the core — the passport */ }
  const address = shortName(named(service))
  // the element's own passport `name` (the same order as `name-file.cjs` displayName): never its id or its address
  const dir = serviceDir(base)
  for (const rel of [['OWN-SERVICE-PROPS.json'], ['OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json']]) {
    try {
      const n = dir ? JSON.parse(readFileSync(path.join(dir, ...rel), 'utf8')).name : null
      const c = typeof n === 'string' ? n.replace(/\s+/g, ' ').trim().slice(0, 60) : ''
      if (c && c.toLowerCase() !== base.toLowerCase() && c.toLowerCase() !== address.toLowerCase()) return c
    } catch { /* not this file */ }
  }
  return address
}

function shortName(nameOrAddress) {
  const s = String(nameOrAddress || '')
  let zone = ''
  try { zone = JSON.parse(readFileSync(path.join(ROOT, 'logs', 'domain.json'), 'utf8')).zone || '' } catch { /* без зоны */ }
  return zone && s.endsWith(`.${zone}`) ? s.slice(0, -zone.length - 1) : s
}

/** Кто спрашивает — имена вызывающих без повторов. */
const callersOf = (items) => [...new Set(items.filter((it) => it.kind !== 'human').map((it) => shortName(it.from) || '?'))].join(', ')

function askText(service, items, t) {
  const a = personName(service)
  const calls = items.filter((it) => it.kind !== 'human').slice(-5)
  const human = items.filter((it) => it.kind === 'human').slice(-5)
  const lines = []
  if (calls.length === 1) lines.push(t.oneCall(a, shortName(calls[0].from) || '?'), `«${cutText(calls[0].about, 300)}»`)
  else if (calls.length > 1) {
    lines.push(t.manyCalls(a, calls.length))
    for (const it of calls) lines.push(t.fromLine(shortName(it.from) || '?', cutText(it.about, 200)))
  }
  // Только сообщения человека — вопрос первой строкой, его сообщение под ним; есть вопросы агентов — вопрос о включении в конце.
  // 666: запроса нет вовсе (голый «/opus», затем «Выбрать другую модель») — просто «включить его?».
  // 846: a live session without the channel is not «off» — the press restarts it with the channel (bridge `closedForChannel`).
  const deaf = Boolean(session.current(service)) && !running(service) ? (t.deaf ?? ASK.en.deaf)(a) : null
  if (!calls.length) lines.push(deaf ?? (human.length ? t.offHuman(a) : (t.offEmpty ?? ASK.en.offEmpty)(a)))
  for (const it of human) lines.push(t.yourMessage(cutText(it.about, 300)))
  if (calls.length) lines.push(deaf ?? t.offCalls(a))
  if (folderTrusted(service) === false) lines.push(t.trustLine ?? ASK.en.trustLine)
  return cutText(lines.join('\n'), 3500)
}

const buttons = (p, t) => {
  // 666: без запроса («/opus») отказывать некому — «Не сейчас», как человеку.
  const human = allHuman(p.items) || p.items.length === 0
  return {
    // 832-7 (the owner of the node, Telegram 630, 2026-11-21: «выбор модели и выбор усилий совершенно не нужен у нас для этого есть пульт
    // это устаревшая процедура»): one «Включить» — the session starts with the model and effort the Pult set (`…:go` with no model = the
    // launch's own choice); the model and effort buttons of 611/666 are gone. Their handlers stay for buttons in older messages.
    inline_keyboard: [
      [{ text: t.goOn ?? ASK.en.goOn, callback_data: `wake:${p.id}:go` }],
      [{ text: human ? t.noHuman : t.noCalls(callersOf(p.items)), callback_data: `wake:${p.id}:no` }],
    ],
  }
}

// ── 666: УСИЛИЯ ПОСЛЕ OPUS И ULTRACODE ──────────────────────────────────────────────────────────────────────────────────────────────
// Владелец 2026-11-06: «если пользователь выбрал опус то следом должен выпасть второй список в котором пользователь должен выбрать усилия с
// которым это модель будет работать и там должны быть все режимы включая ультра код»; «В случае выбора ультра кот пользователю нужно вывести
// исчезающие предупреждение … Дальше две кнопки продолжить выбрать другую модель»; «максимальный режим ультра кот у нас будет доступен только
// в Telegram». Уровни — те, что принимает `claude --effort` (2.1.319: low, medium, high, xhigh, max); ultracode — Opus на max с рабочими
// процессами (`bridge.cjs`). Каждый шаг — новое сообщение внизу переписки, прежнее теряет кнопки и исчезает (639): вопрос ждёт человека и
// уходит, когда на него ответили. Кнопки работают, пока агент спит: проснувшегося читает плагин канала, а он чужие кнопки выбрасывает.
const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max']
const FX_WORD = { low: 'fxLow', medium: 'fxMedium', high: 'fxHigh', xhigh: 'fxXhigh', max: 'fxMax' }
const effortButtons = (p, t) => ({
  inline_keyboard: [
    ...EFFORTS.map((e) => [{ text: t[FX_WORD[e]] ?? ASK.en[FX_WORD[e]], callback_data: `wake:${p.id}:fx:${e}` }]),
    [{ text: t.fxUltra ?? ASK.en.fxUltra, callback_data: `wake:${p.id}:fx:ultracode` }],
    [{ text: t.back ?? ASK.en.back, callback_data: `wake:${p.id}:back` }],
  ],
})
const ultraButtons = (p, t) => ({
  inline_keyboard: [
    [{ text: t.ultraGo ?? ASK.en.ultraGo, callback_data: `wake:${p.id}:uc:go` }],
    [{ text: t.back ?? ASK.en.back, callback_data: `wake:${p.id}:back` }],
  ],
})
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s)
/** «Opus · max · ultracode» — с чем включилась сессия (её возвращает `wake`); нет сведений — пусто. */
function modeLine(out, t) {
  const m = out?.mode
  if (!m?.model) return ''
  return `\n${(t.modeIs ?? ASK.en.modeIs)([cap(m.model), m.effort, m.ultracode ? 'ultracode' : ''].filter(Boolean).join(' · '))}`
}

/** Следующий шаг вопроса — новым сообщением внизу во всех допущенных чатах; у прежних сообщений вопроса кнопки сняты, они исчезают. */
async function moveAsk(service, token, p, text, markup) {
  for (const x of p.asked) {
    await tg(token, 'editMessageReplyMarkup', { chat_id: x.chat, message_id: x.messageId, reply_markup: { inline_keyboard: [] } })
    vanish(token, x.chat, x.messageId) // 639: на вопрос ответили — его сменил следующий шаг
  }
  p.asked = []
  for (const chat of access(service).allowed) {
    // 639: остаётся — вопрос ждёт человека; исчезает, когда ответили (`onButton`) или его сменил новый
    const r = await sendKept(token, { chat_id: chat, text, reply_markup: markup, disable_web_page_preview: true })
    if (r.ok && r.result?.message_id) p.asked.push({ chat, messageId: r.result.message_id })
  }
  mkdirSync(path.dirname(pendingFile(service)), { recursive: true })
  writeFileSync(pendingFile(service), JSON.stringify(p, null, 2))
}

/** Голый «/opus» спящему агенту: список усилий. Ждущий запрос (сообщения, вопросы агентов) остаётся и уедет агенту при включении. */
async function askEffort(service) {
  const token = storedToken(service)
  const p = readJson(pendingFile(service), null) ?? { id: randomBytes(6).toString('hex'), createdAt: new Date().toISOString(), items: [], asked: [] }
  const t = await askTable(service)
  await moveAsk(service, token, p, t.effortAsk(personName(service)), effortButtons(p, t))
  return { ok: true, pending: true, asked: p.asked.length }
}

/** bridge.cjs кладёт сюда запуск с подтверждением — без круговой зависимости модулей.
 *  🔒 824 (the owner, Telegram 515–517: a new element's bot answered «Агент piiic не включился: no-starter»): ON `globalThis`, not in this
 *  module. The door that saves a born element's token (`agent-api/channel/route.ts`) starts the bot's poller from ITS OWN bundled copy of
 *  this file, where the bridge never called setStarter — the poller kept that copy until the core restarted, and every «Включить» of a
 *  freshly connected bot found no starter. One process, one starter, whichever copy reads it. */
function setStarter(fn) { globalThis.__web4TgStarter = fn }
// 846: the bridge's «a person was admitted» — on globalThis for the same reason as the starter (a bundled second copy of this module).
function setAdmitted(fn) { globalThis.__web4TgAdmitted = fn }
const admittedFn = () => (typeof globalThis.__web4TgAdmitted === 'function' ? globalThis.__web4TgAdmitted : null)
const starterFn = () => (typeof globalThis.__web4TgStarter === 'function' ? globalThis.__web4TgStarter : null)

/**
 * Спросить человека в Telegram, запускать ли терминал. Запрос уже висит — задача добавляется к нему, и вопрос приходит ЗАНОВО
 * новым сообщением внизу переписки (владелец 2026-10-06: правка старого сообщения прятала кнопки вверху — он их не увидел и
 * написал боту текстом); со старого сообщения кнопки снимаются, под ним — «обновлённый вопрос ниже».
 * Возвращает `{ ok, pending: true, asked }` (`asked` — сколько чатов получили вопрос).
 */
async function askToStart(service, { text, from, about, declineUrl, kind = 'call' } = {}) {
  const token = storedToken(service)
  const file = pendingFile(service)
  const p = readJson(file, null) ?? { id: randomBytes(6).toString('hex'), createdAt: new Date().toISOString(), items: [], asked: [] }
  p.items.push({ kind, text: text ?? '', from: from ?? '', about: about ?? '', declineUrl: declineUrl ?? '', at: new Date().toISOString() })
  const t = await askTable(service)
  const body = askText(service, p.items, t)
  // Старые сообщения вопроса: без кнопок и со строкой «обновлённый вопрос ниже» — кнопки живут только на последнем.
  for (const a of p.asked) {
    await tg(token, 'editMessageText', nodeVoiced({ chat_id: a.chat, message_id: a.messageId, text: `${askText(service, p.items.slice(0, -1), t)}

${t.moved ?? ASK.en.moved}`, disable_web_page_preview: true }))
    vanish(token, a.chat, a.messageId) // 639: вопрос заменён новым ниже
  }
  p.asked = []
  for (const chat of access(service).allowed) {
    // 639: вопрос ждёт человека; исчезает, когда ответили (`onButton`) или его сменил новый (выше)
    const r = await sendKept(token, { chat_id: chat, text: body, reply_markup: buttons(p, t), disable_web_page_preview: true })
    if (r.ok && r.result?.message_id) p.asked.push({ chat, messageId: r.result.message_id })
  }
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, JSON.stringify(p, null, 2))
  return { ok: true, pending: true, asked: p.asked.length }
}

/**
 * 937: a session of this element started by another road (the terminal, a core build's return, a wake) takes the sleeping bot's queue:
 * its texts for the first prompt, the file gone, the question's buttons off and the question vanishing. Nothing waits — `{ text: '' }`.
 */
function takeQueue(service) {
  const p = readJson(pendingFile(service), null)
  if (!p) return { text: '', urls: [] }
  rmSync(pendingFile(service), { force: true })
  const token = storedToken(service)
  if (token) for (const x of p.asked ?? []) {
    void tg(token, 'editMessageReplyMarkup', { chat_id: x.chat, message_id: x.messageId, reply_markup: { inline_keyboard: [] } }).catch(() => {})
    vanish(token, x.chat, x.messageId)
  }
  return { text: (p.items ?? []).map((it) => it.text).filter(Boolean).join('\n\n'), urls: (p.items ?? []).map((it) => it.declineUrl).filter(Boolean) }
}

/** Заменить вопрос итогом во всех чатах; `keep` — оставить кнопки (нажать «Запустить» ещё раз). */
async function closeAsk(service, token, p, outcome, keep, t) {
  const text = `${askText(service, p.items, t)}\n\n${outcome}`
  for (const a of p.asked) {
    await tg(token, 'editMessageText', nodeVoiced({ chat_id: a.chat, message_id: a.messageId, text, ...(keep ? { reply_markup: buttons(p, t) } : {}) }))
  }
}

/** Ответ вызывающему «человек не стал запускать» — его дверью задачи, ключом ЕЁ элемента, только по петле. */
async function declineCaller(url, text) {
  try {
    // 818-7b (817 H6): the element listening on the door's port gets its own key; any other address gets nothing.
    const to = globalThis.__web4CallKey?.keyForUrl(url) ?? null // the core's module, put by `lib/agent-kit/mount.cjs`
    if (!to) return
    await fetch(new URL(url), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Node-Key': to.key },
      body: JSON.stringify({ text, failed: true }),
      signal: AbortSignal.timeout(10_000),
    })
  } catch { /* вызывающий недоступен — его задача останется ждать */ }
}

/** Нажатие кнопки вопроса. Только допущенный и только действующий запрос. */
async function onButton(service, token, q) {
  const sender = String(q.from?.id ?? '')
  // 666: go:<модель> · fx:<усилия|ultracode> · uc:go · back · no. Старые кнопки (`…:go`, `…:go:opus`) по-прежнему законны.
  const m = /^wake:([0-9a-f]+):(go|no|fx|uc|back)(?::([a-z]+))?$/.exec(String(q.data ?? ''))
  const p = readJson(pendingFile(service), null)
  if (!access(service).allowed.includes(sender) || !m || !p || p.id !== m[1]) {
    await tg(token, 'answerCallbackQuery', { callback_query_id: q.id })
    return
  }
  const t = await askTable(service)
  const a = personName(service)
  const c = callersOf(p.items)
  const human = allHuman(p.items) || p.items.length === 0
  // 666: шаги вопроса без запуска — следующий вопрос новым сообщением внизу.
  const step = m[2] === 'back' ? [askText(service, p.items, t), buttons(p, t)]
    : m[2] === 'go' && m[3] === 'opus' ? [t.effortAsk(a), effortButtons(p, t)]
      : m[2] === 'fx' && m[3] === 'ultracode' ? [t.ultraWarn ?? ASK.en.ultraWarn, ultraButtons(p, t)]
        : null
  if (step) {
    await tg(token, 'answerCallbackQuery', { callback_query_id: q.id })
    await moveAsk(service, token, p, step[0], step[1])
    return
  }
  // С чем включить: Sonnet и Haiku — сразу (усилия medium), Opus — с выбранными усилиями, ultracode — только после «Продолжить».
  const choice = m[2] === 'go' && (!m[3] || ['sonnet', 'haiku'].includes(m[3])) ? { model: m[3] }
    : m[2] === 'fx' && EFFORTS.includes(m[3]) ? { model: 'opus', effort: m[3] }
      : m[2] === 'uc' && m[3] === 'go' ? { model: 'opus', ultracode: true }
        : m[2] === 'no' ? {}
          : null
  if (!choice) {
    await tg(token, 'answerCallbackQuery', { callback_query_id: q.id })
    return
  }
  if (m[2] === 'no') {
    const declined = human ? t.declinedHuman(a) : t.declinedCalls(a, c)
    await tg(token, 'answerCallbackQuery', { callback_query_id: q.id, text: declined })
    rmSync(pendingFile(service), { force: true })
    await closeAsk(service, token, p, declined, false, t)
    for (const x of p.asked) vanish(token, x.chat, x.messageId) // 639: вопрос отвечен
    for (const it of p.items) if (it.declineUrl) await declineCaller(it.declineUrl, t.declineText(a))
    return
  }
  await tg(token, 'answerCallbackQuery', { callback_query_id: q.id, text: t.toast })
  // 829 (✗ 2026-11-21 16:25, j58fl: «что бы я не нажимал на секунду выскакивает слово загрузка»): the start waits for the channel and the
  // paste — up to minutes — while the question kept its buttons, and once the session runs its plugin reads the bot and drops them. The
  // buttons leave at the press; a failed start puts them back (`closeAsk` with keep, «Извините…» with buttons).
  for (const x of p.asked) await tg(token, 'editMessageReplyMarkup', { chat_id: x.chat, message_id: x.messageId, reply_markup: { inline_keyboard: [] } })
  const text = p.items.map((it) => it.text).filter(Boolean).join('\n\n')
  const out = starterFn() ? await starterFn()(service, { text: text || undefined, taskUrls: p.items.map((it) => it.declineUrl).filter(Boolean), ...choice, fromQueue: true }) : { ok: false, reason: 'no-starter' }
  // 614-1: «получил ваше сообщение» — только когда встал канал и поручение ушло в сессию. Не встал — сессия уже закрыта, запрос остаётся
  // (`pending.json`), кнопки переезжают под «Извините…» внизу переписки: нажмёт ещё раз — агент получит то же сообщение.
  const ch = out.ok && typeof out.channelReady === 'function' ? await out.channelReady() : null
  if (ch && !ch.up) {
    const sorry = ch.reason === 'channel' ? (t.channelFailedKept ?? ASK.en.channelFailedKept)(a, ch.waited) : t.failed(a, 'session-ended')
    for (const x of p.asked) await tg(token, 'editMessageReplyMarkup', { chat_id: x.chat, message_id: x.messageId, reply_markup: { inline_keyboard: [] } })
    p.asked = []
    const chats = access(service).allowed
    for (const chat of chats) {
      // 639: беда с кнопками — ждёт человека; исчезает с ответом, как вопрос
      const r = await sendKept(token, { chat_id: chat, text: sorry, reply_markup: buttons(p, t), disable_web_page_preview: true })
      if (r.ok && r.result?.message_id) p.asked.push({ chat, messageId: r.result.message_id })
    }
    writeFileSync(pendingFile(service), JSON.stringify(p, null, 2))
    console.log(`[telegram] ${service}: сессия не дождалась канала — «Извините…» с кнопками, отправлено ${p.asked.length} из ${chats.length}`)
    return
  }
  if (out.ok) {
    rmSync(pendingFile(service), { force: true })
    // 666: без запроса — «включён, пишите ему»; строка режима говорит, с чем он включился.
    // 829: the paste did not happen (a question stood on the screen) — the person hears it and writes again; kept, it is a trouble.
    const lost = !!text && ch?.up === true && ch.pasted === false
    const startedText = `${lost ? (t.heldLost ?? ASK.en.heldLost)(a) : p.items.length === 0 ? (t.onNow ?? ASK.en.onNow)(a) : human ? t.startedHuman(a) : t.startedCalls(a, c)}${modeLine(out, t)}`
    // Владелец 2026-10-06: фраза не дублируется — у вопроса только снимаются кнопки, итог идёт одним сообщением ниже.
    for (const x of p.asked) await tg(token, 'editMessageReplyMarkup', { chat_id: x.chat, message_id: x.messageId, reply_markup: { inline_keyboard: [] } })
    // Владелец 2026-10-05: «нажатие кнопку ничего визуально не меняет» — правка сообщения наверху не видна; итог — новым
    // сообщением внизу, за ним пойдут ответ агента и «выключить агента?».
    for (const x of p.asked) await (lost ? sendKept : sendVanishing)(token, { chat_id: x.chat, text: startedText, disable_web_page_preview: true })
    for (const x of p.asked) vanish(token, x.chat, x.messageId) // 639: вопрос отвечен — уходит вместе с «включён»
  } else {
    const why = out.reason === 'memory' ? t.memory(a, out.freeMb, out.perSessionMb, out.top) : failedWords(t, a, out.reason, service)
    await closeAsk(service, token, p, why, true, t)
  }
}

// ── ПРЕДЛОЖЕНИЕ ЗАКРЫТЬ ТЕРМИНАЛ (409-5) ──────────────────────────────────────
//
// Пока терминал запущен, бота читает плагин каналов, и чужие кнопки он выбрасывает (server.ts 0.0.7: принимает только
// `perm:…`). Поэтому вопрос — текстом, без кнопок (владелец 2026-10-05: «Ответ текстом»): ответ «выключить» получает агент через
// канал и закрывает свой терминал дверью ядра (`POST /api/agents/done` с `close`). Бота нет — ничего не шлётся и ничего не
// закрывается: закрывать без ответа человека нельзя.

// 597-4 (владелец 2026-10-25: «в конце каждой секции когда сейчас всплывают контейнер с предложением выключить или разобрать сделать
// вкладку информацию которая присылают инструкцию о всех жёстко запрограммированных командах»): третья строка — «команды».
const CLOSE = {
  en: {
    done: (a) => `Agent ${a} has finished. Turn it off? Reply «off» — the agent will turn itself off.\nReply «review» if you first want the agent to suggest how to improve its skills.\nReply «commands» — I will send the list of the node's commands.`,
    timeout: (a) => `Agent ${a} has been on for 60 minutes. Turn it off? Reply «off» — the agent will turn itself off.\nReply «review» if you first want the agent to suggest how to improve its skills.\nReply «commands» — I will send the list of the node's commands.`,
    // 666: the node's closing words after «off» — the session is gone, the next one starts at medium with workflows off.
    closed: () => 'The agent has finished its work: the context is reset, the effort is back at Medium, workflows are off.',
  },
  ru: {
    // 410-3: «разбор» — агент перед выключением предлагает, как улучшить свои навыки (навык self-review элемента).
    done: (a) => `Агент ${a} закончил. Выключить его? Ответьте «выключить» — агент выключится сам.\nОтветьте «разбор», если хотите, чтобы сначала агент предложил, как улучшить свои навыки.\nОтветьте «команды» — пришлю список команд узла.`,
    timeout: (a) => `Агент ${a} включён уже 60 минут. Выключить его? Ответьте «выключить» — агент выключится сам.\nОтветьте «разбор», если хотите, чтобы сначала агент предложил, как улучшить свои навыки.\nОтветьте «команды» — пришлю список команд узла.`,
    // 666, слова владельца: «агент завершил работу, контекст сброшен усилия восстановлено в положении Medium рабочие процессы отключены».
    closed: () => 'Агент завершил работу, контекст сброшен, усилия восстановлены в положении Medium, рабочие процессы отключены.',
  },
}

async function askToClose(service, why, { reviewed = false } = {}) {
  if (!connected(service)) return { ok: true, asked: 0, reason: 'no-telegram' }
  const token = storedToken(service)
  const c = await closeTable(service)
  const full = c[why === 'timeout' ? 'timeout' : 'done'](personName(service))
  // После разбора в этой сессии — без второй строки (предложение разбора); строка «команды» (597-4) остаётся.
  const text = reviewed ? full.split('\n').filter((_, i) => i !== 1).join('\n') : full
  // 639: прежний вопрос «выключить?» этой сессии сменяется новым
  dropUntilEnds(service, 'close')
  const sent = []
  for (const chat of access(service).allowed) {
    // 639: вопрос ждёт человека; исчезает, когда его сменил новый или сессия закрылась
    const r = await sendKept(token, { chat_id: chat, text, disable_web_page_preview: true })
    if (r.ok && r.result?.message_id) sent.push([chat, r.result.message_id])
  }
  untilSessionEnds(service, service, 'close', sent)
  return { ok: true, asked: sent.length }
}

/** 666: ultracode подтверждён человеком, но Claude Code его не показал (`bridge.cjs`, проверка через 30 с) — правда человеку. */
async function tellUltraMissing(service) {
  if (!connected(service)) return { ok: true, sent: 0, reason: 'no-telegram' }
  const token = storedToken(service)
  const t = await askTable(service)
  let sent = 0
  for (const chat of access(service).allowed) {
    const r = await sendKept(token, { chat_id: chat, text: (t.ultraMissing ?? ASK.en.ultraMissing)(personName(service)), disable_web_page_preview: true }) // 639: остаётся — беда, которую человек должен знать
    if (r.ok) sent++
  }
  return { ok: true, sent }
}

/**
 * 666 (владелец 2026-11-06: «когда пользователь говорит выключить одновременно с этим действием ты переключаешь архитектуру в режим усилия
 * Medium, и отключаешь режим workFlow. О чем сообщаешь закрывающем сообщении»): после «выключить» (`done` с `close`) — слова владельца ботом
 * этой сессии, без модели. Итог сессии — остаётся (639). Бота нет — некому, ничего не шлётся.
 */
async function tellClosed(service) {
  if (!connected(service)) return { ok: true, sent: 0, reason: 'no-telegram' }
  const token = storedToken(service)
  const c = await closeTable(service)
  let sent = 0
  for (const chat of access(service).allowed) {
    const r = await sendKept(token, { chat_id: chat, text: (c.closed ?? CLOSE.en.closed)(), disable_web_page_preview: true }) // 639: остаётся — итог сессии
    if (r.ok) sent++
  }
  return { ok: true, sent }
}

/**
 * Запускается один раз на службу общим подключением узла (`lib/agent-kit/mount.cjs`), не дверью Next.
 * 🔒 У КАЖДОЙ КОПИИ СВОЙ ОПРОС ТОЛЬКО СВОЕЙ СЛУЖБЫ (271): обход всех служб из каждой копии дал бы по
 * опрашивателю на копию — у бота был бы не один читатель.
 */
function startIdlePoller(service) {
  const key = idleKey(service)
  if (globalThis[key]) return
  let busy = false
  globalThis[key] = setInterval(async () => {
    if (busy) return
    busy = true
    try { await idleTick(service) } catch (err) { console.error(`[telegram] узел не прочитал бота: ${err instanceof Error ? err.message : err}`) }
    busy = false
  }, IDLE_POLL_MS)
  globalThis[key].unref?.()
}

/**
 * Имя и ручка для BotFather (546, владелец 2026-10-19: «после слова Fractera название элемента»; выбор «Элемент + код узла»):
 * «Fractera-<адрес элемента>» и `Fractera_<адрес>_<код узла>_bot`. ✗ Прежде код был `Math.random` на КАЖДЫЙ запрос, а страница
 * спрашивает дверь каждые 3 с — имена бежали на глазах. Код узла постоянный: адрес бота один на весь Telegram, а `build`, `auth`,
 * `root` есть у каждого узла. Ручка — только латиница, цифры и «_», не длиннее 32 знаков.
 * 🛑 КОД СЛУЧАЙНЫЙ, ОДИН РАЗ НА УЗЕЛ, И ХРАНИТСЯ В `data/node-code.json` (вне git). ✗ Хэш папки и имени машины (2026-11-02): та же
 * папка на том же компьютере после переустановки давала ту же ручку, и BotFather отвечал «username is already taken» — бот остался
 * за прежним аккаунтом Telegram; 4 знака hex — всего 65 536 кодов на всех людей. 5 знаков base36 — 60 млн.
 */
const NODE_CODE = (() => {
  const file = path.join(/* turbopackIgnore: true */ ROOT, 'data', 'node-code.json')
  const kept = readJson(file, null)?.code
  if (typeof kept === 'string' && /^[a-z0-9]{5}$/.test(kept)) return kept
  const code = Array.from(randomBytes(5), (b) => (b % 36).toString(36)).join('')
  try {
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, JSON.stringify({ code }, null, 2), { flag: 'wx' })
    return code
  } catch {
    // Файл успел записать другой процесс — берём его код; не записать вовсе — код живёт до перезапуска сервера.
    const other = readJson(file, null)?.code
    return typeof other === 'string' && /^[a-z0-9]{5}$/.test(other) ? other : code
  }
})()
const elementAddress = (service) => {
  const address = readJson(path.join(/* turbopackIgnore: true */ ROOT, 'data', 'services', service, 'address.json'), null)?.address
  return typeof address === 'string' && /^[a-z0-9-]{1,40}$/.test(address) ? address : service
}

/**
 * 552-6 (владелец 2026-10-20: имена ботов без слова Fractera, с режимом; ручка — «Полностью, обрезая адрес»): у элемента с группами
 * навыков имя `<Элемент>-<режим>-<ячейка>` и ручка `<адрес>_<режим>_<ячейка>_<код узла>_bot`; слова режима полностью, адрес элемента
 * обрезается, чтобы ручка была ≤ 32 знаков (`templ_workspace_orders_d897k_bot`). Зовут этот модуль (бот H2A) и `telegram-slots.cjs`.
 */
function namedSuggestion(service, mode, cell) {
  const element = elementAddress(service)
  const tail = `_${mode}_${cell}_${NODE_CODE}_bot`
  const handle = element.replace(/[^A-Za-z0-9]+/g, '_').slice(0, 32 - tail.length).replace(/_+$/, '')
  return { name: `${element.charAt(0).toUpperCase()}${element.slice(1)}-${mode}-${cell}`, username: `${handle || 'e'}${tail}` }
}

function defaultSuggestion(service) {
  if (hasSkillGroups(serviceDir(service))) return namedSuggestion(service, 'messenger', 'h2a')
  const element = elementAddress(service)
  const tail = `_${NODE_CODE}_bot`
  const handle = element.replace(/[^A-Za-z0-9]+/g, '_').slice(0, 32 - 'Fractera_'.length - tail.length).replace(/_+$/, '')
  return { name: `Fractera-${element}`, username: `Fractera_${handle}${tail}` }
}

/**
 * 940 (Roma, Telegram 113–114, 2026-12-09: «никакая кнопка сохранить не появляется … я снова и снова отправляю в Telegram старый
 * идентификатор»): the bot's name and username are a RECORD of the element on this node (`suggestion.json` beside its bot's files, kept
 * when the bot is removed) — the page, its copy buttons and BotFather's instructions read it. The name is the person's text; the username
 * is never typed: «Новое имя пользователя» draws a fresh random tail (✗ the old fixed `Fractera_<address>_<node code>_bot` — once made or
 * deleted in Telegram it stayed taken, and every visit offered it again).
 */
const suggestionFile = (service) => path.join(/* turbopackIgnore: true */ stateDir(service), 'suggestion.json')
function suggestion(service) {
  const base = defaultSuggestion(service)
  const kept = readJson(suggestionFile(service), null) ?? {}
  return { name: typeof kept.name === 'string' && kept.name ? kept.name : base.name, username: typeof kept.username === 'string' && /^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(kept.username) ? kept.username : base.username }
}
function keepSuggestion(service, patch) {
  const file = suggestionFile(service)
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, JSON.stringify({ ...suggestion(service), ...patch, at: new Date().toISOString() }, null, 2) + '\n')
  return suggestion(service)
}
/** The person's own name for the bot: 1–64 characters, no line breaks. */
function saveSuggestionName(service, name) {
  const n = String(name ?? '').replace(/\s+/g, ' ').trim()
  if (!n || n.length > 64) return { ok: false, error: 'name-1-64' }
  return { ok: true, suggestion: keepSuggestion(service, { name: n }) }
}
/** A fresh username: the element's handle and a random 6-character tail, `_bot` at the end, at most 32 characters. */
function newSuggestionUsername(service) {
  const base = defaultSuggestion(service).username.replace(/_bot$/i, '').replace(/_[a-z0-9]{5}$/, '')
  const tail = `_${Array.from(randomBytes(6), (b) => (b % 36).toString(36)).join('')}_bot`
  const username = `${base.slice(0, 32 - tail.length).replace(/_+$/, '')}${tail}`
  return { ok: true, suggestion: keepSuggestion(service, { username }) }
}

/**
 * The bot taken off the node (the owner, 2026-11-19: «мы должны иметь кнопку удалить бота чтобы повторить полный процесс установки …
 * если что-то случилось то исправить эту ситуацию нельзя»): its token, admitted people, kept messages and inbox are erased; the person's
 * language (`person.json`) stays. The node's reader finds no token on its next tick and is silent; the page starts again at step 1.
 * The bot itself stays in Telegram — its owner deletes it in @BotFather.
 */
function removeBot(service) {
  const dir = stateDir(service)
  const gone = []
  for (const name of ['.env', '.token.node', 'access.json', 'bot.json', 'bot.pid', 'messages.json', 'activation.json', 'inbox', 'approved']) {
    const p = path.join(dir, name)
    if (!existsSync(p)) continue
    try { rmSync(p, { recursive: true, force: true }); gone.push(name) } catch { /* named below by what stayed */ }
  }
  return { ok: !existsSync(path.join(dir, '.env')), removed: gone }
}

function channelState(service) {
  const token = storedToken(service)
  const bot = readJson(botFile(service), {})
  return {
    service,
    configured: Boolean(token),
    tail: token ? token.slice(-4) : null,
    botName: bot.name ?? null,
    botUsername: bot.username ?? null,
    allowed: access(service).allowed.length,
    running: running(service),
    terminalWithoutChannel: terminalWithoutChannel(service),
    stateDir: stateDir(service),
    suggestion: suggestion(service),
    links: sectionPaths(service),
  }
}

/**
 * 547, запасной путь: терминал агента стоит на вопросе, на который узел ответить не вправе (агента включили не из чата) — бот
 * зовёт человека туда, где вопрос виден. Один раз на вопрос.
 * 592-4 (план шага 592, согласованный владельцем 2026-10-24, — новое поведение «система пишет вам сама»): у элемента без своего
 * бота то же сообщение уходит допущенным бота главного агента — архитектору, на языке его человека, со ссылкой на терминал
 * элемента. ✗ 589-4: строитель stripe без бота 25 минут стоял на вопросе, о котором не знал никто. Бота нет и у главного агента —
 * молчит, как прежде. Ключ сессии рабочего процесса (`<id>--work`) — не элемент: у него нет своей страницы терминала, молчит.
 */
const MAIN_AGENT = 'build'
async function tellWaiting(service) {
  const via = storedToken(service) ? service : service !== MAIN_AGENT && isService(service) && connected(MAIN_AGENT) ? MAIN_AGENT : null
  if (!via) return { sent: 0 }
  const token = storedToken(via)
  const t = await askTable(via)
  const a = personName(service)
  const link = `${coreOrigin()}/${personLang(via)}${sectionPaths(service).terminal}`
  const shown = []
  const chats = access(via).allowed
  for (const chat of chats) {
    // 639: ждёт действия человека; исчезает, когда сессия закрылась
    const r = await sendKept(token, { chat_id: chat, text: (t.waitingTerminal ?? ASK.en.waitingTerminal)(a, link), disable_web_page_preview: true })
    if (r?.ok && r.result?.message_id) shown.push([chat, r.result.message_id])
  }
  untilSessionEnds(service, via, 'waiting', shown)
  const sent = shown.length
  // 592-4: строка журнала ядра — иначе о вопросе на экране и о том, дошёл ли он до человека, не знает никто, кроме Telegram.
  console.log(`[telegram] ${service}: вопрос на экране → бот ${via === service ? 'элемента' : `главного агента (${via})`}, отправлено ${sent} из ${chats.length}`)
  return { sent, via }
}

/**
 * 614-1: канал сессии, разбуженной без кнопки Telegram (дверь, надзор главного агента, очередь прохода), не встал — узел её уже закрыл и
 * снова читает бота. Сказать людям бота словами; бота нет — молчать, как прежде.
 */
/** 850-2: the element's session holds the person's messages in its queue — say so in its own bot; no bot — silence, as before. */
async function tellHeld(service, since) {
  if (!connected(service)) return { sent: 0 }
  const token = storedToken(service)
  const t = await askTable(service)
  const text = (t.channelHeld ?? ASK.en.channelHeld)(personName(service), since)
  let sent = 0
  // 993-5 5-6: a repeat replaces the previous line; the person's next message or the session's end takes it away
  dropUntilEnds(service, 'held')
  const shown = []
  for (const chat of access(service).allowed) {
    const r = await sendKept(token, { chat_id: chat, text, disable_web_page_preview: true }) // 639: беда — остаётся, пока её не сняли
    if (r?.ok) { sent++; if (r.result?.message_id) shown.push([chat, r.result.message_id]) }
  }
  untilSessionEnds(service, service, 'held', shown)
  console.log(`[telegram] ${service}: очередь стоит — человеку сказано ${sent}`)
  return { sent }
}

async function tellChannelFailed(service, waited) {
  if (!connected(service)) return { sent: 0 }
  const token = storedToken(service)
  const t = await askTable(service)
  const text = (t.channelFailed ?? ASK.en.channelFailed)(personName(service), waited)
  let sent = 0
  const chats = access(service).allowed
  // 993-5 5-6: a repeat replaces the previous line; the person's next message takes it away (the session is already closed)
  dropUntilEnds(service, 'failed')
  const shown = []
  for (const chat of chats) {
    const r = await sendKept(token, { chat_id: chat, text, disable_web_page_preview: true }) // 639: беда — ждёт, что человек включит агента снова
    if (r?.ok) { sent++; if (r.result?.message_id) shown.push([chat, r.result.message_id]) }
  }
  untilSessionEnds(service, service, 'failed', shown)
  console.log(`[telegram] ${service}: канал не встал — «Извините…» отправлено ${sent} из ${chats.length}`)
  return { sent }
}

// ── ДОВЕРИЕ ПАПКЕ — ВОПРОСОМ В ЧАТЕ ГЛАВНОГО АГЕНТА (604) ─────────────────────────────────────────────────────────────────────────
//
// Владелец 2026-10-26: «мы ставим перед собой цель чтобы пользователи могли поставить один единственный Telegram бот для главного
// агента и только при помощи этого бота выполнять любые задачи вообще не касаясь компьютера … Достаточно будет просто отправить
// запрос … вопрос задается один раз в случае подтверждения больше не повторяется». Агент элемента, включённый без кнопки «Включить»
// (пробуждение дверью, надзор без согласия), стоит на вопросе Claude Code «Is this a project you trust?». Ответить за человека узел не
// вправе — поэтому вопрос уходит допущенным бота главного агента, а «да» нажимает ту же стрелку и Enter, что человек в терминале
// (`bridge.cjs`, `answerTrust`). Claude Code помнит доверие пути папки навсегда (`~/.claude.json`) — второй раз вопроса нет.
// Ждущие вопросы — `data/node/trust-pending.json` (ключ сессии → через какого бота спросили): его читают копия бота главного агента
// и дверь `POST /api/agents/trust`, у каждой копии комплекта свои модули. Бота главного агента нет — прежняя ссылка на терминал.

const trustFile = () => path.join(/* turbopackIgnore: true */ ROOT, 'data', 'node', 'trust-pending.json')
const trustPending = () => readJson(trustFile(), {})
function setTrustPending(map) {
  mkdirSync(path.dirname(trustFile()), { recursive: true })
  writeFileSync(trustFile(), JSON.stringify(map, null, 2) + '\n')
}
const elementOf = (key) => String(key).replace(/--.*$/, '')
/** Ключи сессий, чей вопрос доверия задан через бота `via`. */
const trustWaitingVia = (via) => Object.entries(trustPending()).filter(([, v]) => v && v.via === via).map(([k]) => k)

// Короткое «да» на разных языках и его спутники; «хоккей» — так распознавание голоса пишет «окей» (слова владельца 2026-10-26).
// Промах ничего не теряет: сообщение уходит главному агенту, и его модель читает смысл.
const YES_WORDS = new Set(['да', 'ага', 'угу', 'ок', 'окей', 'хоккей', 'хорошо', 'ладно', 'подтверждаю', 'подтверди', 'разрешаю', 'разреши',
  'разрешить', 'можно', 'конечно', 'давай', 'yes', 'y', 'yep', 'yeah', 'ok', 'okay', 'sure', 'confirm', 'confirmed', 'allow', 'approve',
  'trust', 'go', 'si', 'sí', 'oui', 'ja'])
const YES_FILLER = new Set(['и', 'всё', 'все', 'пожалуйста', 'please', 'and'])
function trustYes(text) {
  const words = String(text ?? '').toLowerCase().replace(/[.,!?;:«»"'()\-—…]+/g, ' ').split(/\s+/).filter(Boolean)
  return words.length > 0 && words.length <= 6 && words.every((w) => YES_WORDS.has(w) || YES_FILLER.has(w)) && words.some((w) => YES_WORDS.has(w))
}

/** Строка для главного агента, которого будит сообщение человека, пока вопрос доверия ждёт его ответа. */
function trustNote(service) {
  const keys = trustWaitingVia(service)
  if (!keys.length) return ''
  return ` [Узел: ${keys.map((k) => shortName(named(elementOf(k)))).join(', ')} ждёт разрешения работать в своей папке — человека спросили в этом чате. Если его сообщение — согласие, выполни npm run trust -- ${keys.map(elementOf).join(' ')} и коротко скажи, что готово; без его согласия не выполняй.]`
}

/** Задать вопрос доверия папке. Бот главного агента подключён — вопрос в его чат; нет — прежняя ссылка на терминал. */
async function tellTrust(key) {
  const element = elementOf(key)
  if (element === MAIN_AGENT || !isService(element) || !connected(MAIN_AGENT)) return tellWaiting(key)
  const map = trustPending()
  map[key] = { via: MAIN_AGENT, at: new Date().toISOString() }
  setTrustPending(map)
  const token = storedToken(MAIN_AGENT)
  const t = await askTable(MAIN_AGENT)
  const a = personName(element)
  const asked = []
  const chats = access(MAIN_AGENT).allowed
  for (const chat of chats) {
    // 639: вопрос ждёт человека; исчезает, когда на него ответили или сессии больше нет (`clearTrust`)
    const r = await sendKept(token, { chat_id: chat, text: (t.trustAsk ?? ASK.en.trustAsk)(a), disable_web_page_preview: true })
    if (r?.ok && r.result?.message_id) asked.push({ chat, messageId: r.result.message_id })
  }
  const now = trustPending()
  if (now[key]) { now[key].asked = asked; setTrustPending(now) }
  const sent = asked.length
  console.log(`[telegram] ${key}: вопрос доверия папке → бот главного агента, отправлено ${sent} из ${chats.length}`)
  return { sent, via: MAIN_AGENT, trust: true }
}

/** Вопрос снят (ответили или сессии больше нет); 639: его сообщения исчезают через 30 с. */
function clearTrust(key) {
  const map = trustPending()
  if (!(key in map)) return
  const { via, asked } = map[key] ?? {}
  delete map[key]
  setTrustPending(map)
  for (const x of Array.isArray(asked) ? asked : []) vanish(storedToken(via), x.chat, x.messageId)
}

/** «Да» пришло спящему боту главного агента: ответить на каждый ждущий вопрос и сказать человеку итог. */
async function answerTrustHere(service, token, chatId) {
  const t = await askTable(service)
  const answer = globalThis.__web4AgentTrust
  for (const key of trustWaitingVia(service)) {
    const out = typeof answer === 'function' ? await answer(key) : { ok: false, reason: 'not-mounted' }
    if (!out.ok) clearTrust(key)
    const a = personName(elementOf(key))
    await sendVanishing(token, { chat_id: chatId, text: out.ok ? (t.trustDone ?? ASK.en.trustDone)(a) : (t.trustGone ?? ASK.en.trustGone)(a), disable_web_page_preview: true })
  }
}

module.exports = {
  nodeVoiced,
  backSplit,
  personBack,
  // 824: the token from the token alone or BotFather's whole message; the starter any copy of this file sees.
  tokenFrom, starterFn,
  // 839-8: what a walled session's channel needs from the node before it starts
  handEnvToElement, openForElement,
  // 839-11/12: behind the wall the element itself installs its plugin; its own Claude home is marked before every session
  asWalled, markOwnHome,
  // 850-2: the person hears that the session holds their messages
  tellHeld, clearPoisonAsElement,
  // the bot taken off the node — the danger zone of its page
  removeBot,
  // 639: итог остаётся, служебное исчезает; вопросы закрытой сессии исчезают.
  sendKept, sendVanishing, sessionEnded,
  // 737-11a: one read of the bot — its test proves the rehearsing server's bot admits and answers one line, and starts nothing.
  idleTick,
  // 604: доверие папке — вопросом в чате главного агента.
  tellTrust, clearTrust, trustPending, trustYes,
  // 614-1: канал разбуженной сессии не встал.
  tellChannelFailed,
  // 552-6: помощники и правило имени для ячеек ботов (`telegram-slots.cjs`).
  tg, readJson, writeSecret, NODE_CODE, namedSuggestion, hasSkillGroups,
  PLUGIN, isService, stateDir, storedToken, saveToken, activationLink, saveMessages, channelLaunch,
  // 940: the bot's name and username — the person's, kept
  suggestion, saveSuggestionName, newSuggestionUsername,
  running, channelState, startIdlePoller, connected, askToStart, takeQueue, setStarter, setAdmitted, askToClose, personLang, setPersonLang, tellWaiting,
  // 597-4: the sleeping bot's decision — exported for the probe that checks it without a bot.
  idleDecision, thingOf,
  // 847: the element's name for people in every line of its bot
  personName,
  // 666: the effort after Opus, ultracode, the closing words — `onButton` and `askEffort` exported for the probe with a stub Bot API.
  EFFORTS, onButton, askEffort, tellClosed, tellUltraMissing,
  // 907-2: the no-account reply and its sign-in button — exported for the probe
  ASK, failedWords, signInKeyboard,
}
