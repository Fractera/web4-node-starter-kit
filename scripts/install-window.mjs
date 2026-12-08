// THE INSTALL WINDOW «ТВОЙ БОТ» (node step 934-E2) — a page on this computer's loopback, plain node:http with no package: it runs while
// `npm install` is still going. install.sh starts it right after Node (`node scripts/spawn-free.mjs scripts/install-window.mjs`), so the
// person makes the bot with BotFather while the base installs. One window per node folder: a second start opens the browser on the first.
// Its doors — only for its own page: the path's secret and this very server's Origin (no other site of the browser can call them):
//   GET  /<secret>/          the page (scripts/install-window/page.html — its words agreed with Roma before it exists)
//   GET  /<secret>/state     what the page shows: the old node, the base, Claude's sign-in, the bot, the person admitted, the QR
//   POST /<secret>/old       {act:'remove'|'keep'} the old node's choice — removed by scripts/old-node.mjs, then the base goes on
//   POST /<secret>/token     {text} BotFather's answer → the token → Telegram's getMe → the files of the node's bot, 0600
//   POST /<secret>/login     `claude auth login --claudeai` — the browser opens Anthropic's page
// After the token it reads the bot for `/start <one-time mark>`: the first private chat that sends it is admitted (the plugin's
// access.json), its Telegram language kept (person.json), and the window stops reading — a bot has ONE reader, the install agent is next.
// The token never leaves the files: no answer, no log line, no page carries it (only its last four characters).
import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { spawn, spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import { findOldNodes, removeOldNode } from './old-node.mjs'
import { tokenFrom } from '../lib/hosting/server-telegram.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const TG = process.env.FRACTERA_TG_DIR || join(ROOT, 'data', 'services', 'build', 'channel', 'telegram')
const STATE = process.env.FRACTERA_WINDOW_STATE || join(ROOT, 'logs', 'install-window.json')
const API = process.env.FRACTERA_TG_API || 'https://api.telegram.org'
const IS_WIN = process.platform === 'win32'
const REHEARSAL = process.env.FRACTERA_REHEARSAL === '1'
const readJson = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')) } catch { return null } }
function writeSecret(file, text) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text, { mode: 0o600 })
  try { chmodSync(file, 0o600) } catch { /* Windows: the folder's ACL */ }
}
const tokenNow = () => /^TELEGRAM_BOT_TOKEN=(.+)$/m.exec((() => { try { return readFileSync(join(TG, '.token.node'), 'utf8') } catch { return '' } })())?.[1]?.trim() ?? null
async function tg(token, method, body = {}) {
  try {
    const r = await fetch(`${API}/bot${token}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(40_000) })
    return await r.json()
  } catch { return { ok: false, description: 'unreachable' } }
}
export function openBrowser(url) {
  const [cmd, args] = IS_WIN ? ['cmd', ['/c', 'start', '', url]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [url]]
  try { spawn(cmd, args, { detached: true, stdio: 'ignore', windowsHide: true }).unref() } catch { /* the address is printed too */ }
}

// ── what the page shows ───────────────────────────────────────────────────────
function claudeBin() {
  const own = join(homedir(), '.local', 'bin', IS_WIN ? 'claude.exe' : 'claude')
  if (existsSync(own)) return own
  const found = (spawnSync(IS_WIN ? 'where' : '/usr/bin/which', ['claude'], { encoding: 'utf8', windowsHide: true }).stdout ?? '').split(/\r?\n/)[0].trim()
  return found || null
}
function claudeSignedIn() {
  if (REHEARSAL) return true
  const bin = claudeBin()
  if (!bin) return null // the CLI is still being installed (the base)
  const r = spawnSync(bin, ['auth', 'status'], { encoding: 'utf8', timeout: 20_000, windowsHide: true })
  try { return JSON.parse(r.stdout).loggedIn === true } catch { return null }
}
// 934-E2 (Roma, card 9ee67c95: «непонятно то ли 30 секунд то ли 3 минуты … он сразу его закроет»): the base's stages, live, from
// install.sh's own log — node, the search for an earlier Fractera, Claude Code, the packages, the agents' Telegram — and the time since
// it began. Order as they really pass: preinstall puts the CLI in before the packages land.
const STEPS = ['node', 'check', 'claude', 'packages', 'telegram']
function baseState() {
  if (REHEARSAL) return rehearsalBase()
  const stamp = readJson(join(ROOT, 'logs', 'launch.json')) ?? {}
  const done = Boolean(stamp.base) && existsSync(join(ROOT, 'node_modules'))
  let log = ''
  try { log = readFileSync(join(ROOT, 'logs', 'install-base.log'), 'utf8') } catch { /* not begun */ }
  const begun = [...log.matchAll(/^### (\S+) install\.sh begins/gm)].pop()?.[1] ?? null
  const tail = begun ? log.slice(log.lastIndexOf(`### ${begun}`)) : ''
  const skipped = /пакеты уже стоят/.test(tail)
  const marks = {
    node: true,
    check: done || /===LAUNCH_STEP=== 2\/6/.test(tail),
    claude: done || skipped || /===CLAUDE_CLI_(INSTALLED|PRESENT|FAILED)===/.test(tail),
    packages: done || skipped || /added \d+ packages|up to date/.test(tail),
    telegram: done || /===TELEGRAM_READY===/.test(tail),
  }
  return stepsOf(marks, done, begun ? Date.parse(begun) : null)
}
function stepsOf(marks, done, since) {
  const steps = {}
  let now = false
  for (const id of STEPS) {
    if (marks[id]) steps[id] = 'done'
    else if (!now && !done) { steps[id] = 'now'; now = true } else steps[id] = 'wait'
  }
  return { done, steps, elapsed: since && !done ? Math.max(0, Math.round((Date.now() - since) / 1000)) : null }
}
// 934-E2 rehearsal (Roma, Telegram 4812: «фейковой но максимально приближены к реальности маршрут без данных»): the same window and the
// same bot, nothing installed — the stages pass by the clock, the search for an earlier Fractera always finds none, no Claude sign-in.
const T0 = Date.now()
const AT = { node: 2, check: 9, claude: 16, packages: 46, telegram: 55 }
function rehearsalBase() {
  const sec = (Date.now() - T0) / 1000
  const marks = Object.fromEntries(STEPS.map((id) => [id, sec >= AT[id]]))
  return stepsOf(marks, sec >= AT.telegram, T0)
}
async function qrOf(link) {
  try {
    const { encode } = await import(pathToFileURL(join(ROOT, 'node_modules', 'uqr', 'dist', 'index.mjs')).href)
    const q = encode(link, { border: 1 })
    let d = ''
    q.data.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x} ${y}h1v1h-1z` }))
    return { size: q.size, d }
  } catch { return null } // `uqr` arrives with the base: the page shows the link first, the QR a minute later
}

// ── the bot ───────────────────────────────────────────────────────────────────
export async function keepToken(text) {
  const token = tokenFrom(String(text ?? ''))
  if (!token) return { ok: false, error: 'bad-format' }
  const me = await tg(token, 'getMe')
  if (me.description === 'unreachable') return { ok: false, error: 'telegram-unreachable' }
  if (!me.ok || !me.result?.username) return { ok: false, error: 'token-rejected' }
  mkdirSync(TG, { recursive: true })
  writeFileSync(join(TG, 'bot.json'), JSON.stringify({ name: me.result.first_name ?? '', username: me.result.username }, null, 2))
  writeSecret(join(TG, '.env'), `TELEGRAM_BOT_TOKEN=${token}\n`)
  writeSecret(join(TG, '.token.node'), `TELEGRAM_BOT_TOKEN=${token}\n`)
  if (!existsSync(join(TG, 'access.json'))) writeSecret(join(TG, 'access.json'), JSON.stringify({ dmPolicy: 'allowlist', allowFrom: [], groups: {}, pending: {} }, null, 2))
  const nonce = randomBytes(12).toString('hex')
  writeSecret(join(TG, 'activation.json'), JSON.stringify({ createdAt: Date.now(), nonce }))
  return { ok: true, username: me.result.username, name: me.result.first_name ?? '', tail: token.slice(-4) }
}
/**
 * The bot's name and address the window suggests (Roma, Telegram 4828: «для названия используй: HelloAgenticWorldBot а для никнейм:
 * hello-agentic-world_cuid_bot»). Telegram allows only Latin letters, digits and «_» in a bot's username, 5–32 characters, ending in
 * «bot» (core.telegram.org/bots/features, read 2026-12-08) — so the address is `hello_agentic_world_<6 characters>_bot`, 30 characters,
 * unique enough to be free; made once per install and kept, so a reload shows the same.
 */
export function suggestedBot() {
  const file = join(TG, 'suggested.json')
  const had = readJson(file)
  if (had?.username) return had
  const cuid = randomBytes(8).toString('hex').replace(/[^a-z0-9]/g, '').slice(0, 6).replace(/^[0-9]/, 'k')
  const s = { name: 'HelloAgenticWorldBot', username: `hello_agentic_world_${cuid}_bot` }
  mkdirSync(TG, { recursive: true })
  writeFileSync(file, JSON.stringify(s, null, 2))
  return s
}
const admitted = () => (readJson(join(TG, 'access.json'))?.allowFrom ?? []).length > 0

/** Read the bot until `/start <mark>` comes from a private chat: that person is admitted, the update confirmed, the reading stops. */
export async function waitForStart({ stop = () => false } = {}) {
  let offset = 0
  while (!stop()) {
    const token = tokenNow()
    const mark = readJson(join(TG, 'activation.json'))?.nonce
    if (!token || !mark) return { ok: false, reason: 'no-bot' }
    const got = await tg(token, 'getUpdates', { offset, timeout: 20, allowed_updates: ['message'] })
    if (!got.ok) { await new Promise((r) => setTimeout(r, 3000)); continue }
    for (const u of got.result ?? []) {
      offset = u.update_id + 1
      const m = u.message
      if (m?.chat?.type !== 'private' || !m.from || String(m.text ?? '').trim() !== `/start ${mark}`) continue
      const acc = { dmPolicy: 'allowlist', allowFrom: [], groups: {}, pending: {}, ...(readJson(join(TG, 'access.json')) ?? {}) }
      if (!acc.allowFrom.map(String).includes(String(m.from.id))) acc.allowFrom.push(String(m.from.id))
      writeSecret(join(TG, 'access.json'), JSON.stringify(acc, null, 2))
      const lang = String(m.from.language_code ?? '').toLowerCase()
      if (/^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(lang)) writeFileSync(join(TG, 'person.json'), JSON.stringify({ lang, source: 'telegram', at: new Date().toISOString() }, null, 2))
      // 934-E4: the person's time zone from this computer's clock (they sit at it now) — the welcome's Spain line and every time said later
      try {
        const zone = createRequire(import.meta.url)('../lib/node/person-zone.cjs')
        const root = join(TG, '..', '..', '..', '..', '..') // the node whose bot this is
        if (!zone.get(root, 'build')) zone.set(root, 'build', Intl.DateTimeFormat().resolvedOptions().timeZone, 'computer')
      } catch { /* `npm run person` asks the zone later */ }
      rmSync(join(TG, 'activation.json'), { force: true })
      await tg(token, 'getUpdates', { offset, timeout: 0 }) // confirmed: the next reader never sees this /start again
      return { ok: true, id: String(m.from.id) }
    }
  }
  return { ok: false, reason: 'stopped' }
}

// ── the confirmation in the new bot (the channel post, Roma 4815: «В новом канале нажмите кнопку Старт и подтвердите начало
// установки»; 4812: «опишешь то что мы собираемся сделать и предложишь мне кнопку»): after «Старт» the bot says what the install does and
// offers «Начать установку»; the person's press — only theirs — starts it. In a rehearsal the press only ends the rehearsal.
const TALK = {
  ru: {
    hello: 'Привет! Я агент установки вашего узла Fractera 👋\n\nВот что мы сейчас сделаем:\n1. Поставим ядро узла на ваш компьютер.\n2. Поднимем родных агентов: вход, данные, хранилище, память.\n3. Выведем узел в интернет по временному адресу.\n4. Передам этот чат главному агенту — дальше вы командуете им отсюда.\n\nЭто займёт 15–25 минут, каждый шаг расскажу здесь. Компьютер не выключайте.\nНачинаем?',
    go: 'Начать установку', toast: 'Начинаю',
    base: 'Принято ✓ Основа ещё ставится — начну сам, как только она встанет (обычно 1–3 минуты).',
    login: 'Принято ✓ Осталось войти в Claude: нажмите «Войти в Claude» в окне на компьютере — и я начну.',
    end: 'Это была репетиция ✓ На настоящей установке здесь сейчас началась бы установка узла — шаг за шагом, в этом чате.',
  },
  en: {
    hello: 'Hi! I am the install agent of your Fractera node 👋\n\nHere is what we do now:\n1. Put the node\'s core on your computer.\n2. Bring up the native agents: sign-in, data, storage, memory.\n3. Put the node on the internet at a temporary address.\n4. Hand this chat to the main agent — from then on you command it from here.\n\nIt takes 15–25 minutes, I tell every step here. Keep the computer on.\nShall we start?',
    go: 'Start the install', toast: 'Starting',
    base: 'Got it ✓ The base is still installing — I start by myself as soon as it is in (usually 1–3 minutes).',
    login: 'Got it ✓ One thing left: press «Sign in to Claude» in the window on the computer — and I start.',
    end: 'That was a rehearsal ✓ In a real install the node would start installing right here, step by step, in this chat.',
  },
}
const talkOf = () => TALK[String(readJson(join(TG, 'person.json'))?.lang ?? 'en').startsWith('ru') ? 'ru' : 'en']
/** «Старт» was pressed: what the install does and «Начать установку»; resolves on the admitted person's press. */
export async function confirmTalk({ stop = () => false, rehearsal = REHEARSAL, ready = () => ({ base: true, claude: true }) } = {}) {
  const token = tokenNow()
  const chat = readJson(join(TG, 'access.json'))?.allowFrom?.[0]
  if (!token || !chat) return { ok: false }
  const w = talkOf()
  await tg(token, 'sendMessage', { chat_id: chat, text: w.hello, reply_markup: { inline_keyboard: [[{ text: w.go, callback_data: 'install:go' }]] } })
  let offset = 0
  while (!stop()) {
    const got = await tg(token, 'getUpdates', { offset, timeout: 20, allowed_updates: ['callback_query'] })
    if (!got.ok) { await new Promise((r) => setTimeout(r, 3000)); continue }
    for (const u of got.result ?? []) {
      offset = u.update_id + 1
      const q = u.callback_query
      if (q?.data !== 'install:go' || String(q.from?.id) !== String(chat)) continue
      await tg(token, 'answerCallbackQuery', { callback_query_id: q.id, text: w.toast })
      if (q.message) await tg(token, 'editMessageReplyMarkup', { chat_id: chat, message_id: q.message.message_id, reply_markup: { inline_keyboard: [] } })
      await tg(token, 'getUpdates', { offset, timeout: 0 }) // confirmed: the install agent's plugin never sees this press again
      if (rehearsal) await tg(token, 'sendMessage', { chat_id: chat, text: w.end })
      else {
        const r = ready()
        if (!r.base) await tg(token, 'sendMessage', { chat_id: chat, text: w.base })
        else if (!r.claude) await tg(token, 'sendMessage', { chat_id: chat, text: w.login })
      }
      return { ok: true }
    }
  }
  return { ok: false }
}

// ── the server ────────────────────────────────────────────────────────────────
export async function serve({ port = 0, open = true } = {}) {
  const secret = randomBytes(16).toString('hex')
  const s = { old: REHEARSAL ? null : findOldNodes(ROOT).nodes[0] ?? null, oldChoice: null, bot: readJson(join(TG, 'bot.json')), login: null, reading: false }
  let server
  const origin = () => `http://127.0.0.1:${server.address().port}`
  const read = () => {
    if (s.reading || admitted() || !tokenNow()) return
    s.reading = true
    void waitForStart()
      .then(async (r) => {
        if (!r?.ok) return
        const c = await confirmTalk({ ready: () => ({ base: baseState().done, claude: claudeSignedIn() === true }) })
        if (c.ok) s.confirmed = new Date().toISOString()
        if (c.ok && REHEARSAL) s.agent = s.confirmed
      })
      .finally(() => { s.reading = false })
  }
  const body = (req) => new Promise((res) => { let b = ''; req.on('data', (c) => { b += c; if (b.length > 65_536) req.destroy() }); req.on('end', () => { try { res(JSON.parse(b || '{}')) } catch { res({}) } }) })
  const send = (res, code, obj, type = 'application/json') => { res.writeHead(code, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store' }); res.end(type === 'application/json' ? JSON.stringify(obj) : obj) }
  server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', origin())
    if (!url.pathname.startsWith(`/${secret}/`)) return send(res, 404, { error: 'not-found' })
    const door = url.pathname.slice(secret.length + 2)
    if (req.method === 'POST' && req.headers.origin !== origin()) return send(res, 403, { error: 'origin' })
    if (req.method === 'GET' && door === '') {
      const page = join(ROOT, 'scripts', 'install-window', 'page.html')
      return existsSync(page) ? send(res, 200, readFileSync(page, 'utf8'), 'text/html') : send(res, 503, { error: 'page-not-ready' })
    }
    const asset = { 'genie.webp': 'image/webp', 'phone-screen-core.webp': 'image/webp', 'nunito-latin.woff2': 'font/woff2', 'nunito-cyrillic.woff2': 'font/woff2' }[door]
    if (req.method === 'GET' && asset) {
      res.writeHead(200, { 'Content-Type': asset, 'Cache-Control': 'max-age=3600' })
      return res.end(readFileSync(join(ROOT, 'scripts', 'install-window', door)))
    }
    if (req.method === 'GET' && door === 'state') {
      const bot = readJson(join(TG, 'bot.json'))
      const mark = readJson(join(TG, 'activation.json'))?.nonce
      const link = bot?.username ? `https://t.me/${bot.username}${mark ? `?start=${mark}` : ''}` : null
      const base = baseState()
      return send(res, 200, { rehearsal: REHEARSAL, searching: base.steps.check !== 'done', base, old: s.oldChoice ? null : s.old, oldChoice: s.oldChoice, keptFolder: s.oldChoice === 'keep' ? s.old?.folder ?? null : null, claude: claudeSignedIn(), login: s.login, suggested: bot ? null : suggestedBot(), bot: bot ? { username: bot.username, name: bot.name } : null, admitted: admitted(), link, qr: link && mark ? await qrOf(link) : null, confirmed: s.confirmed ?? null, agent: s.agent ?? null })
    }
    if (req.method === 'POST' && door === 'old') {
      const { act } = await body(req)
      if (!s.old || !['remove', 'keep'].includes(act)) return send(res, 400, { error: 'bad-act' })
      if (act === 'keep') { s.oldChoice = 'keep'; return send(res, 200, { ok: true, kept: s.old.folder }) }
      let r = removeOldNode(s.old.folder)
      if (r.reason === 'no-pm2') { spawnSync(process.execPath, [join(ROOT, 'scripts', 'ensure-pm2.mjs')], { stdio: 'ignore', windowsHide: true }); r = removeOldNode(s.old.folder) }
      if (!r.ok) return send(res, 500, { error: 'not-removed', left: r.left })
      s.oldChoice = 'removed'
      // the base goes on by itself — the same command, detached from this window
      spawn(IS_WIN ? 'powershell' : 'sh', IS_WIN ? ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(ROOT, 'install.ps1')] : [join(ROOT, 'install.sh')], { cwd: ROOT, detached: true, stdio: 'ignore', windowsHide: true }).unref()
      return send(res, 200, { ok: true, removed: r.removed.length })
    }
    if (req.method === 'POST' && door === 'token') {
      const r = await keepToken((await body(req)).text)
      if (r.ok) read()
      return send(res, r.ok ? 200 : 400, r)
    }
    if (req.method === 'POST' && door === 'login') {
      const bin = claudeBin()
      if (!bin) return send(res, 409, { error: 'cli-not-yet' })
      if (s.login?.running) return send(res, 200, { ok: true, running: true, url: s.login.url })
      s.login = { running: true, url: null }
      const child = spawn(bin, ['auth', 'login', '--claudeai'], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true })
      const grab = (c) => { const m = /https:\/\/\S+/.exec(String(c)); if (m && !s.login.url) s.login.url = m[0] }
      child.stdout.on('data', grab); child.stderr.on('data', grab)
      child.on('close', (code) => { s.login = { running: false, url: null, code } })
      return send(res, 200, { ok: true, running: true })
    }
    return send(res, 404, { error: 'not-found' })
  })
  await new Promise((r) => server.listen(port, '127.0.0.1', r))
  read()
  // 934-E3: the moment the facts hold — the base installed, the person admitted and their «Начать установку» pressed, Claude signed
  // in — the install agent starts in Telegram (detached: it outlives this window and Desktop); the window then only says «пишите в Telegram» and leaves in two minutes.
  const ready = setInterval(() => {
    if (REHEARSAL || s.agent || !s.confirmed || !admitted() || !baseState().done || claudeSignedIn() !== true) return
    s.agent = new Date().toISOString()
    spawnSync(process.execPath, [join(ROOT, 'scripts', 'spawn-free.mjs'), join(ROOT, 'scripts', 'install-agent.mjs')], { cwd: ROOT, stdio: 'ignore', windowsHide: true })
    clearInterval(ready)
    if (!process.env.FRACTERA_WINDOW_STAY) setTimeout(() => process.exit(0), 120_000).unref()
  }, 3000)
  ready.unref?.()
  const url = `${origin()}/${secret}/`
  mkdirSync(dirname(STATE), { recursive: true })
  writeSecret(STATE, JSON.stringify({ url, pid: process.pid, at: new Date().toISOString() }))
  if (open) openBrowser(url)
  return { server, url, secret, state: s }
}

// ── the command ───────────────────────────────────────────────────────────────
const isMain = (() => { try { return realpathSync(process.argv[1] ?? '') === realpathSync(fileURLToPath(import.meta.url)) } catch { return false } })()
if (isMain) {
  // never on an installed node: its bot belongs to its main agent, and a second reader would split the person's messages (934-E2)
  if (!process.env.FRACTERA_TG_DIR && readJson(join(ROOT, 'logs', 'launch.json'))?.started) {
    console.error('===WINDOW_REFUSED=== this node is installed already — the install window is for a new one')
    process.exit(2)
  }
  const was = readJson(STATE)
  const alive = (() => { try { return was?.pid && process.kill(was.pid, 0) } catch (e) { return e.code === 'EPERM' } })()
  if (alive && was.url) { openBrowser(was.url); console.log(`===WINDOW=== ${was.url}`); process.exit(0) }
  const { url } = await serve({ open: !process.argv.includes('--no-open') && !process.env.FRACTERA_WINDOW_NO_OPEN })
  console.log(`===WINDOW=== ${url}`)
}
