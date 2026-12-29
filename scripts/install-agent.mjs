// THE INSTALL AGENT IN TELEGRAM (node step 934-E3) — the person's whole install, in their own bot, while Claude Desktop may be closed.
// Started by the install window (detached, `spawn-free`) once three facts hold: the base is installed, the person is admitted to the bot,
// Claude Code CLI is signed in. A Claude Code session with the channel of the node's bot, in node-pty — no terminal anybody looks at:
//   claude --channels plugin:telegram@claude-plugins-official --permission-mode auto   (cwd: the project; TELEGRAM_STATE_DIR: the bot)
// Its first prompt (pasted once the channel is up — an argument would reach the model before the plugin's tools, ✗ 614-1): greet, run
// `npm run launch`, relay every ===PROGRESS===, ask ===LAUNCH_ASK===, name ===LAUNCH_FAILED===, one line at ===LAUNCH_DONE===.
// While it runs, `install-agent.json` {pid} in the bot's folder keeps the core's own poller off the bot (`telegram.cjs` idleTick: a bot
// has ONE reader). The node is started by `npm run launch` in the middle of this session — the lock is what keeps it from reading too.
// When the launch has started the node and the session is quiet, the session ends and the bot passes to the main agent (`handover`, E4).
//   node scripts/install-agent.mjs [--root <the project>]
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync, appendFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2)
const at = args.indexOf('--root')
const ROOT = resolve(process.env.FRACTERA_INSTALL_ROOT || (at >= 0 && args[at + 1] ? args[at + 1] : join(dirname(fileURLToPath(import.meta.url)), '..')))
const TG = join(ROOT, 'data', 'services', 'build', 'channel', 'telegram')
const LOCK = join(TG, 'install-agent.json')
const LOG = join(ROOT, 'logs', 'install-agent.log')
const PLUGIN = 'plugin:telegram@claude-plugins-official'
const readJson = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')) } catch { return null } }
const log = (line) => { try { mkdirSync(dirname(LOG), { recursive: true }); appendFileSync(LOG, `${new Date().toISOString()} ${line}\n`) } catch { /* a log is a convenience */ } }
const real = (p) => { try { return realpathSync(p) } catch { return resolve(p) } }

/** Claude Code's first-run screens would stand in an unseen terminal: onboarding, the theme, the trust of THIS project folder only. */
export function markClaudeHome(root, home = process.env.CLAUDE_CONFIG_DIR || homedir()) {
  const file = join(home, '.claude.json')
  let j = {}
  try { j = JSON.parse(readFileSync(file, 'utf8')) } catch (e) { if (e.code !== 'ENOENT') return 'unparsed' } // never replace a half-written file
  if (!j || typeof j !== 'object' || Array.isArray(j)) j = {}
  const did = []
  if (j.hasCompletedOnboarding !== true) { j.hasCompletedOnboarding = true; did.push('onboarding') }
  if (!j.theme) { j.theme = 'dark'; did.push('theme') }
  if (!j.projects || typeof j.projects !== 'object') j.projects = {}
  for (const d of new Set([resolve(root), real(root)])) {
    const p = j.projects[d] && typeof j.projects[d] === 'object' ? j.projects[d] : {}
    if (p.hasTrustDialogAccepted !== true) { j.projects[d] = { ...p, hasTrustDialogAccepted: true }; did.push('trust') }
  }
  if (!did.length) return 'kept'
  writeFileSync(`${file}.fractera`, JSON.stringify(j, null, 2), { mode: 0o600 })
  renameSync(`${file}.fractera`, file)
  return `marked:${did.join(',')}`
}

/** The first prompt: who the person is (their chat, their language) and the one job — the launch, relayed in their bot. */
export function firstPrompt({ chatId, lang }) {
  return [
    `Install process: you are the install agent of a new Fractera node on this person's computer. The person reads you ONLY in Telegram,`,
    `chat_id ${chatId}: answer with the reply tool of the telegram channel, in their language (${lang}), short and warm, never in the terminal.`,
    `1. Greet them in one line: you are installing their node now, 15–25 minutes, and you report every stage here.`,
    `2. Run \`npm run launch\` in the background and follow its output (Monitor for ===PROGRESS===|===LAUNCH_).`,
    `3. Every ===PROGRESS=== line — one short line to them with its k/N. Nothing else from the output unless it fails.`,
    `4. ===LAUNCH_ASK=== — send them the words above it as a question and wait for their one word: ready → \`npm run launch -- --memory-ok\`;`,
    `   impossible → stop and say how to come back. ===LAUNCH_FAILED=== — tell them the reason printed above it. A cut-off run — run it again.`,
    `5. At ===LAUNCH_DONE=== send ONE line: the node is installed and in a minute the main agent of their node writes here. Do not pass`,
    `   the welcome text, do not run anything else — your session ends there and this same bot becomes the main agent's.`,
  ].join('\n')
}

/** The channel is up: the plugin wrote its `bot.pid` after this session started and that process lives (the kit's watchChannel, 614-1). */
export function channelUp(since) {
  try {
    const st = statSync(join(TG, 'bot.pid'))
    if (st.mtimeMs < since - 500) return false
    const pid = Number(readFileSync(join(TG, 'bot.pid'), 'utf8'))
    if (!(pid > 1)) return false
    try { process.kill(pid, 0) } catch (e) { if (e.code !== 'EPERM') return false }
    return true
  } catch { return false }
}

function claudeCommand() {
  const own = process.env.FRACTERA_CLAUDE_BIN // a test's stand-in
  if (own) return own.endsWith('.mjs') ? [process.execPath, [own]] : [own, []]
  const win = process.platform === 'win32'
  const lines = (spawnSync(win ? 'where' : '/usr/bin/which', ['claude'], { encoding: 'utf8', windowsHide: true }).stdout ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  const bin = [join(homedir(), '.local', 'bin', win ? 'claude.exe' : 'claude')].find(existsSync)
    ?? (win ? lines.find((l) => /\.exe$/i.test(l)) ?? lines.find((l) => /\.cmd$/i.test(l)) : lines[0]) ?? null
  // 934-W2: npm's global install on Windows gives claude.cmd — a terminal starts it through cmd.exe, never by itself
  if (bin && win && /\.cmd$/i.test(bin)) return [process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', bin]]
  return bin ? [bin, []] : null
}

/** Run the session to its end. → { ok, reason? } */
export async function run({ handover = async () => {}, quietMs = 20_000, channelWaitMs = 180_000 } = {}) {
  const chatId = readJson(join(TG, 'access.json'))?.allowFrom?.[0]
  if (!chatId) return { ok: false, reason: 'no-person' }
  const lang = readJson(join(TG, 'person.json'))?.lang ?? 'en'
  const cmd = claudeCommand()
  if (!cmd) return { ok: false, reason: 'no-claude' }
  log(`claude home: ${markClaudeHome(ROOT)}`)
  const pty = createRequire(import.meta.url)('node-pty') // the project's own package, next to this script
  writeFileSync(LOCK, JSON.stringify({ pid: process.pid, at: new Date().toISOString() }), { mode: 0o600 })
  const t0 = Date.now()
  const p = pty.spawn(cmd[0], [...cmd[1], '--channels', PLUGIN, '--permission-mode', 'auto'], {
    name: 'xterm-256color', cols: 120, rows: 40, cwd: ROOT, env: { ...process.env, TELEGRAM_STATE_DIR: TG },
  })
  let printedAt = Date.now()
  let exited = false
  p.onData((d) => { printedAt = Date.now(); try { appendFileSync(LOG, d) } catch { /* the log is a convenience */ } })
  p.onExit(() => { exited = true })
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  try {
    while (!channelUp(t0)) {
      if (exited) return { ok: false, reason: 'session-ended' }
      if (Date.now() - t0 > channelWaitMs) return { ok: false, reason: 'channel' }
      await wait(500)
    }
    await wait(2000) // the MCP handshake after the pid (614-1)
    while (Date.now() - printedAt < 3000) await wait(500)
    p.write(`\x1b[200~${firstPrompt({ chatId, lang })}\x1b[201~`)
    for (const ms of [400, 2100, 3500]) { await wait(ms); if (!exited) p.write('\r') }
    log('the first prompt is pasted')
    // the end: the launch started the node (`started` in its mark) and the session has been quiet — its last line is sent
    while (!exited) {
      const started = Boolean(readJson(join(ROOT, 'logs', 'launch.json'))?.started)
      if (started && Date.now() - printedAt >= quietMs) break
      await wait(1000)
    }
    return { ok: true, ended: exited ? 'by-itself' : 'quiet' }
  } finally {
    if (!exited) { try { p.kill() } catch { /* gone */ } }
    rmSync(LOCK, { force: true })
    log('the install session ended, the bot is free')
    await handover()
  }
}

const SPAIN = new Set(['Europe/Madrid', 'Atlantic/Canary', 'Africa/Ceuta'])

/** The main agent's first words after the install (934-E4) — its task, in the person's language; the Spain line only for a Spanish zone. */
export function welcomeTask({ chatId, lang, tunnel, port, zone }) {
  return [
    `Install process: the install agent has just finished — the node is installed and running, and the person's bot (chat_id ${chatId}) is`,
    `yours from now on. Write FIRST, with the reply tool of the telegram channel, in their language (${lang}), one warm message:`,
    `- you are the main agent of their node, it works;`,
    tunnel ? `- its temporary public address ${tunnel} — opens from the phone too; it changes, so an own domain is worth connecting soon;` : `- it has no public address yet;`,
    `- the panel http://localhost:${port} opens only on the node’s machine; from the phone everything goes through this bot and its «Пульт» button;`,
    SPAIN.has(zone ?? '') ? `- one honest line: on LaLiga match days Spanish operators cut off Cloudflare addresses, so the Pult and the site may not open during a match; the bot and your talk always work; after the match it comes back (hayahora.futbol shows it);` : null,
    `- ask what they want to build or solve first.`,
    `Then follow your instruction (CLAUDE.md): npm run person first; the conversation goes on, no done after the answer.`,
  ].filter(Boolean).join('\n')
}

/** The bot passes on: the mark, the node's command menu in the person's chat, the main agent woken by the core with its first words. */
export async function handover({ root = ROOT, tries = 12, pauseMs = 10_000 } = {}) {
  const req = createRequire(import.meta.url) // the libraries of this very project; `root` is only where the data lives
  try { req('../lib/node/install-handover.cjs').mark(root) } catch (e) { log(`handover mark: ${e.message}`); return { ok: false, reason: 'mark' } }
  const tg = join(root, 'data', 'services', 'build', 'channel', 'telegram')
  const chatId = readJson(join(tg, 'access.json'))?.allowFrom?.[0]
  const lang = readJson(join(tg, 'person.json'))?.lang ?? 'en'
  const token = /^TELEGRAM_BOT_TOKEN=(.+)$/m.exec((() => { try { return readFileSync(join(tg, '.token.node'), 'utf8') } catch { return '' } })())?.[1]?.trim()
  if (token && chatId) { try { await req('../lib/agent-kit/commands.cjs').applyMenu(token, [chatId], lang) } catch { /* the menu is a convenience — npm run commands -- menu */ } }
  const port = readJson(join(root, 'logs', 'runtime.json'))?.port ?? 24680
  const t = readJson(join(root, 'logs', 'tunnel.json'))
  let zone = null
  try { zone = req('../lib/node/person-zone.cjs').get(root, 'build')?.tz ?? null } catch { /* no zone */ }
  const key = /^SETTINGS_SECRET=["']?([^"'\r\n]*)/m.exec((() => { try { return readFileSync(join(root, '.env.local'), 'utf8') } catch { return '' } })())?.[1] ?? ''
  const text = welcomeTask({ chatId, lang, tunnel: t?.url && !t.dead ? t.url : null, port, zone })
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(`http://localhost:${port}/api/agents/wake`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Node-Key': key }, body: JSON.stringify({ service: 'build', reason: 'installed', text }), signal: AbortSignal.timeout(120_000) })
      const a = await r.json().catch(() => null)
      log(`handover: the core answered ${r.status} ${a?.ok ? 'started' : a?.reason ?? ''}`)
      if (r.status !== 503 && r.status < 500) return { ok: Boolean(a?.ok), status: r.status }
    } catch (e) { log(`handover: the core is not answering yet — ${e.message}`) }
    try { req('../lib/node/install-handover.cjs').mark(root) } catch { /* the door consumed it — mark again for the next try */ }
    await new Promise((r) => setTimeout(r, pauseMs))
  }
  return { ok: false, reason: 'core-silent' }
}

const isMain = (() => { try { return real(process.argv[1] ?? '') === real(fileURLToPath(import.meta.url)) } catch { return false } })()
if (isMain) {
  const r = await run({ handover: async () => { log(`handover: ${JSON.stringify(await handover())}`) } })
  log(`result: ${JSON.stringify(r)}`)
  process.exit(r.ok ? 0 : 1)
}
