// Node step 898-3: the sign-in to Claude from Telegram, no model — the runner of the agent kit (`login-runner.cjs`).
// Part 1 (prebuild): a fake terminal that prints Claude Code 2.1.334's measured words. Part 2 (`--live`, never in prebuild: it calls
// Anthropic): the REAL `claude auth login` in a scratch Claude home through node-pty — the link comes, a wrong code is refused, the
// runner ends. No real account is touched; the link and the code are never printed.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const KIT = join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core')
const require = createRequire(import.meta.url)
const runner = require(join(KIT, 'server', 'login-runner.cjs'))
const { extractAuthUrl } = await import(pathToFileURL(join(KIT, 'client', 'terminal-auth.mjs')).href)
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const OSC = (u) => `\x1b]8;;${u}\x07${u}\x1b]8;;\x07`
const LINK = 'https://claude.ai/oauth/authorize?code=true&client_id=abc&state=Zx9-q_1'

/** A fake pty: `script(line)` answers each written line with what Claude Code would print. */
function fakeShell(script, opts = {}) {
  const log = { written: [], killed: 0, spawned: 0 }
  const spawnShell = () => {
    log.spawned++
    let data = () => {}
    let exit = () => {}
    const proc = {
      onData: (f) => { data = f },
      onExit: (f) => { exit = f },
      write: (s) => { log.written.push(s); const out = script(s.replace(/\r$/, '')); if (out) setTimeout(() => data(out), 20) },
      kill: () => { log.killed++; setTimeout(() => exit(), 5) },
    }
    if (opts.fail) return { reason: 'pty-unavailable' }
    return { proc }
  }
  return { spawnShell, log }
}
const claude = (statusJson) => (line) => {
  if (line.startsWith('claude auth login')) return `Opening browser to sign in…\r\nIf the browser didn't open, visit:\r\n${OSC(LINK)}\r\nPaste code here if prompted > `
  if (line === 'good#code-1234') return `Signing in…\r\nLogin successful.\r\n${runner.ENDED}\r\n% `
  if (line === 'claude auth status --json') return `{\r\n  "loggedIn": ${statusJson},\r\n  "authMethod": "claude.ai",\r\n  "email": "p@example.com"\r\n}\r\n% `
  if (/^[A-Za-z0-9]/.test(line)) return "Signing in…\r\nCouldn't log in: That code wasn't accepted. It may be incomplete, expired, already used, or from an earlier sign-in attempt.\r\n% "
  return ''
}
const make = (script, extra = {}) => {
  const sh = fakeShell(script, extra)
  const lines = []
  const signed = []
  const r = runner.create({ spawnShell: sh.spawnShell, extractLink: (b) => extractAuthUrl(b)?.url ?? null, bin: () => 'claude', onSignedIn: (s) => signed.push(s), log: (l) => lines.push(l), timers: { link: 2000, answer: 2000, status: 2000, cap: 60_000, ...(extra.timers || {}) } })
  return { r, sh, lines, signed }
}

await t('start gives the link from Claude Code\'s own screen; a second start gives the same run, not a second shell', async () => {
  const { r, sh } = make(claude('true'))
  const a = await r.start('fc4vk')
  assert.equal(a.ok, true); assert.equal(a.link, LINK)
  const b = await r.start('fc4vk')
  assert.equal(b.link, LINK); assert.equal(sh.log.spawned, 1)
  assert.equal(r.state('fc4vk').waiting, true)
  r.cancel('fc4vk'); assert.equal(r.state('fc4vk').waiting, false)
})
await t('the right code: «Login successful.», proved by auth status in the same shell → ok, the state cleared, the shell closed', async () => {
  const { r, sh, signed, lines } = make(claude('true'))
  await r.start('build')
  const out = await r.code('build', '  good#code-1234 ')
  assert.deepEqual(out, { ok: true, email: 'p@example.com' })
  assert.deepEqual(signed, ['build'])
  assert.equal(sh.log.written.at(-1), 'claude auth status --json\r')
  assert.equal(sh.log.killed, 1)
  assert.doesNotMatch(lines.join('\n'), /oauth|good#code|state=/i)
})
await t('a wrong code → code-rejected, the runner ends, nothing cleared (the negative control)', async () => {
  const { r, signed } = make(claude('true'))
  await r.start('fc4vk')
  assert.deepEqual(await r.code('fc4vk', 'wrong#code-999'), { ok: false, reason: 'code-rejected' })
  assert.deepEqual(signed, [])
  assert.equal(r.state('fc4vk').waiting, false)
  assert.deepEqual(await r.code('fc4vk', 'good#code-1234'), { ok: false, reason: 'no-run' })
})
await t('success words but the status says not signed in → not-signed-in, nothing cleared', async () => {
  const { r, signed } = make(claude('false'))
  await r.start('fc4vk')
  assert.deepEqual(await r.code('fc4vk', 'good#code-1234'), { ok: false, reason: 'not-signed-in' })
  assert.deepEqual(signed, [])
})
await t('a code with spaces or a line break is refused before it reaches the shell; no shell → its reason', async () => {
  const { r, sh } = make(claude('true'))
  await r.start('fc4vk')
  for (const bad of ['', 'abc', 'good code here', 'x\ry; rm -rf ~', 'a'.repeat(900)]) assert.equal((await r.code('fc4vk', bad)).reason, 'bad-code')
  assert.equal(sh.log.written.length, 1)
  const none = make(claude('true'), { fail: true })
  assert.deepEqual(await none.r.start('fc4vk'), { ok: false, reason: 'pty-unavailable' })
})
await t('no link from the CLI → no-link and the shell is closed; the 10-minute cap closes a waiting run', async () => {
  const silent = make(() => '', { timers: { link: 400 } })
  assert.deepEqual(await silent.r.start('fc4vk'), { ok: false, reason: 'no-link' })
  assert.equal(silent.sh.log.killed, 1)
  const capped = make(claude('true'), { timers: { cap: 1500 } })
  await capped.r.start('fc4vk')
  await new Promise((res) => setTimeout(res, 1800))
  assert.equal(capped.r.state('fc4vk').waiting, false)
  assert.match(capped.lines.join('\n'), /10 minutes/)
})

await t('898-4: the Pult and a native\'s Mini App carry the crimson card and the screen, in both languages; their scripts parse', async () => {
  const pult = require(join(ROOT, 'lib', 'node', 'tg-app', 'page.cjs'))
  const elementPage = require(join(ROOT, 'lib', 'node', 'tg-app', 'element-page.cjs'))
  for (const lang of ['ru', 'en']) {
    for (const h of [pult.html(lang), elementPage.html(lang, 'market')]) {
      const js = /<script>([\s\S]*)<\/script>/.exec(h)[1]
      new Function(js) // eslint-disable-line no-new-func
      assert.match(js, /function csCard\(/); assert.match(js, /action:'claude-login',id:id,do:'start'/); assert.match(h, /\.cs-card\{/)
      assert.match(js, lang === 'ru' ? /Подписка неактивна/ : /Subscription inactive/)
    }
  }
})

// 922-6 (Roma 4357, 4359): the real CLI lingers after «Login successful»; the status line written then was eaten by the login program
await t('the login program lingers after «Login successful»: the runner presses Enter, waits for the shell, then the status proves it', async () => {
  let lingering = false
  const script = (line) => {
    if (line.startsWith('claude auth login')) return `Paste code here if prompted > `
    if (line === 'good#code-1234') { lingering = true; return 'Signing in…\r\nLogin successful. Press Enter to continue…' }
    if (lingering && line === '') { lingering = false; return `\r\n${runner.ENDED}\r\n% ` }
    if (lingering) return '' // eaten by the login program, never run by the shell — the defect
    if (line === 'claude auth status --json') return `{\r\n  "loggedIn": true,\r\n  "email": "p@example.com"\r\n}\r\n% `
    return ''
  }
  const { r, sh, signed } = make((l) => (l.startsWith('claude auth login') ? `${OSC(LINK)}\r\n` + script(l) : script(l)), { timers: { ended: 300 } })
  await r.start('lin1')
  const out = await r.code('lin1', 'good#code-1234')
  assert.equal(out.ok, true, JSON.stringify(out)); assert.equal(out.email, 'p@example.com')
  assert.ok(sh.log.written.includes('\r'), 'an Enter was pressed for the login program')
  assert.deepEqual(signed, ['lin1'])
})
await t('the marker is computed by the shell, so the echo of the command never matches it (zsh/bash and cmd.exe)', async () => {
  assert.ok(!runner.loginLine('claude', 'darwin').includes(runner.ENDED))
  assert.ok(!runner.loginLine('claude', 'win32').includes(runner.ENDED))
  assert.match(runner.loginLine('claude', 'win32'), /^claude auth login & echo /)
})

if (process.argv.includes('--live')) {
  const pty = require(join(ROOT, 'node_modules', 'node-pty'))
  const home = mkdtempSync(join(tmpdir(), 'claude-login-live-'))
  const spawnShell = () => ({ proc: pty.spawn(process.platform === 'win32' ? 'cmd.exe' : '/bin/sh', [], { cols: 100, rows: 24, cwd: home, env: { ...process.env, CLAUDE_CONFIG_DIR: home, BROWSER: 'true' }, name: 'xterm-256color' }) })
  const live = runner.create({ spawnShell, extractLink: (b) => extractAuthUrl(b)?.url ?? null, bin: () => 'claude', log: () => {} })
  await t('LIVE: the real claude auth login in a scratch home — a link of Claude\'s own, a wrong code refused', async () => {
    const a = await live.start('scratch')
    assert.equal(a.ok, true, a.reason)
    assert.match(a.link, /^https:\/\/claude\.(ai|com)\//)
    assert.deepEqual(await live.code('scratch', 'wrongcode123#wrongstate'), { ok: false, reason: 'code-rejected' })
  })
  live.cancel('scratch')
  rmSync(home, { recursive: true, force: true })
}

// ✗ 2026-12-05 (aifa.dev behind the wall, CLI 2.1.323: «the status does not show a sign-in» while loggedIn was true): the screen glues or breaks words
await t('the status JSON with its words glued or broken across lines is still read; a false stays false', async () => {
  assert.deepEqual(runner.statusOf('{"loggedIn":true,"authMethod":"claude.ai","email":"p@example.com"}'), { loggedIn: true, email: 'p@example.com' })
  assert.deepEqual(runner.statusOf('{\r\n  "logg\r\nedIn": tr\r\nue,\r\n  "email": "p@exam\r\nple.com"\r\n}'), { loggedIn: true, email: 'p@example.com' })
  assert.equal(runner.statusOf('{"loggedIn":false}').loggedIn, false)
  assert.equal(runner.statusOf('claude auth status --json'), null)
})
console.log(process.exitCode ? '===CLAUDE_LOGIN_TEST_FAILED===' : `===CLAUDE_LOGIN_TEST_OK=== ${passed} passed`)
process.exit(process.exitCode ?? 0) // a live pty left by a failed check must not hold the run
