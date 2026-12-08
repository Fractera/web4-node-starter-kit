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
  const bin = claudeBin()
  if (!bin) return null // the CLI is still being installed (the base)
  const r = spawnSync(bin, ['auth', 'status'], { encoding: 'utf8', timeout: 20_000, windowsHide: true })
  try { return JSON.parse(r.stdout).loggedIn === true } catch { return null }
}
function baseState() {
  const lock = (() => { try { return readFileSync(join(ROOT, 'package-lock.json')) } catch { return null } })()
  const stamp = readJson(join(ROOT, 'logs', 'launch.json')) ?? {}
  return { done: Boolean(stamp.base) && existsSync(join(ROOT, 'node_modules')), packages: Boolean(stamp.deps), lock: Boolean(lock) }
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

// ── the server ────────────────────────────────────────────────────────────────
export async function serve({ port = 0, open = true } = {}) {
  const secret = randomBytes(16).toString('hex')
  const s = { old: findOldNodes(ROOT).nodes[0] ?? null, oldChoice: null, bot: readJson(join(TG, 'bot.json')), login: null, reading: false }
  let server
  const origin = () => `http://127.0.0.1:${server.address().port}`
  const read = () => {
    if (s.reading || admitted() || !tokenNow()) return
    s.reading = true
    void waitForStart().finally(() => { s.reading = false })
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
    if (req.method === 'GET' && door === 'state') {
      const bot = readJson(join(TG, 'bot.json'))
      const mark = readJson(join(TG, 'activation.json'))?.nonce
      const link = bot?.username ? `https://t.me/${bot.username}${mark ? `?start=${mark}` : ''}` : null
      return send(res, 200, { old: s.oldChoice ? null : s.old, oldChoice: s.oldChoice, base: baseState(), claude: claudeSignedIn(), login: s.login, bot: bot ? { username: bot.username, name: bot.name } : null, admitted: admitted(), link, qr: link && mark ? await qrOf(link) : null, agent: s.agent ?? null })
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
  // 934-E3: the moment the three facts hold — the base installed, the person admitted, Claude signed in — the install agent starts in
  // Telegram (detached: it outlives this window and Desktop); the window then only says «пишите в Telegram» and leaves in two minutes.
  const ready = setInterval(() => {
    if (s.agent || !admitted() || !baseState().done || claudeSignedIn() !== true) return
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
  const was = readJson(STATE)
  const alive = (() => { try { return was?.pid && process.kill(was.pid, 0) } catch (e) { return e.code === 'EPERM' } })()
  if (alive && was.url) { openBrowser(was.url); console.log(`===WINDOW=== ${was.url}`); process.exit(0) }
  const { url } = await serve({ open: !process.argv.includes('--no-open') })
  console.log(`===WINDOW=== ${url}`)
}
