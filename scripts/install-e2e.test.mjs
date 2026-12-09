// Node step 934-W6: THE INSTALLER, END TO END, ON THE SYSTEM'S OWN SHELL. The first real Windows run (2026-12-09, logs/934-windows/)
// failed on things only Windows PowerShell 5.1 shows — a parse before line one, a stripped quote, a UTF-16LE log, a base that died with
// the agent. This test runs the real install.ps1 (Windows, `powershell.exe` = 5.1) or install.sh (others) in a fresh copy of the
// repository, with a stand-in for `launch.mjs --base` (the packages are not what is tested) and an empty pm2 home (no old node), and
// checks what the person's window would show: the base started detached, its log UTF-8 with the Cyrillic intact, the window's state
// with no endless search and the bot step reachable.
// Runs in CI (`CI=true`, the three-os workflow through node-update.test.mjs) or with FRACTERA_INSTALL_E2E=1; elsewhere it skips.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
const IS_WIN = process.platform === 'win32'
if (process.env.CI !== 'true' && process.env.FRACTERA_INSTALL_E2E !== '1') { console.log('install-e2e: skipped (CI or FRACTERA_INSTALL_E2E=1)'); process.exit(0) }

const work = mkdtempSync(join(tmpdir(), 'fr-e2e-'))
const dir = join(work, 'node')
const pm2 = join(work, 'pm2-empty')
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.stack}`) } }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let windowPid = null
const keep = process.env.FRACTERA_E2E_KEEP === '1'
try {
  // a fresh copy of what the clone would hold: the tracked files only
  const files = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: REPO, encoding: 'utf8', maxBuffer: 64 << 20 }).stdout.split('\n').filter((f) => f && !f.startsWith('WEB4-ITEMS/'))
  for (const f of files) { mkdirSync(dirname(join(dir, f)), { recursive: true }); try { cpSync(join(REPO, f), join(dir, f)) } catch { /* a deleted file still listed */ } }
  // the window's QR package — the real base would bring node_modules; a link keeps the copy light
  try { symlinkSync(join(REPO, 'node_modules'), join(dir, 'node_modules'), IS_WIN ? 'junction' : 'dir') } catch { /* no packages here — the QR waits */ }
  mkdirSync(pm2, { recursive: true })
  const stub = join(work, 'launch-stub.mjs')
  writeFileSync(stub, [
    "import { writeFileSync, mkdirSync } from 'node:fs'",
    "console.log('===LAUNCH_STEP=== 1/6 local computer'); console.log('Шаг 1 из 6: этот компьютер')",
    "console.log('===LAUNCH_STEP=== 2/6 packages'); console.log('added 1234 packages'); console.log('===CLAUDE_CLI_PRESENT===')",
    "console.log('===TELEGRAM_READY===')",
    "mkdirSync('logs', { recursive: true }); writeFileSync('logs/launch.json', JSON.stringify({ base: 'stub', baseAt: new Date().toISOString() }))",
    "console.log('===BASE_DONE===')",
  ].join('\n'))
  const env = { ...process.env, PM2_HOME: pm2, FRACTERA_BASE_SCRIPT: stub, FRACTERA_WINDOW_NO_OPEN: '1', FRACTERA_WINDOW_STAY: '1' }
  delete env.CLAUDE_CODE_REMOTE

  let run
  await t(`the installer (${IS_WIN ? 'powershell.exe install.ps1 — Windows PowerShell 5.1' : 'sh install.sh'}) returns at once with ===BASE_STARTED===`, async () => {
    run = IS_WIN
      ? spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', join(dir, 'install.ps1')], { cwd: dir, env, encoding: 'utf8', timeout: 240_000 })
      : spawnSync('sh', [join(dir, 'install.sh')], { cwd: dir, env, encoding: 'utf8', timeout: 240_000 })
    assert.equal(run.status, 0, `exit ${run.status}\n${run.stdout}\n${run.stderr}`)
    assert.match(run.stdout, /===BASE_STARTED===|===BASE_DONE===/, run.stdout)
  })
  if (IS_WIN) await t('Windows PowerShell 5.1 itself: the parser finds no error in install.ps1, and the Node check without inner quotes answers', async () => {
    const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
      "$e=$null; [void][System.Management.Automation.Language.Parser]::ParseFile((Resolve-Path 'install.ps1').Path,[ref]$null,[ref]$e); Write-Output \"$($PSVersionTable.PSVersion.Major) $($e.Count) $(& node -p 'parseInt(process.versions.node)')\""],
      { cwd: dir, encoding: 'utf8' })
    const [major, errors, node] = r.stdout.trim().split(/\s+/).map(Number)
    assert.equal(major, 5, `this must be Windows PowerShell 5.1, got ${r.stdout}`); assert.equal(errors, 0); assert.ok(node >= 22)
  })
  await t('the base ran on its own and ended «done»; its log is UTF-8 (no NUL byte), the Cyrillic and every mark intact', async () => {
    const stateFile = join(dir, 'logs', 'install-base.json')
    for (let i = 0; i < 120 && JSON.parse(existsSync(stateFile) ? readFileSync(stateFile, 'utf8') : '{}').state !== 'done'; i++) await sleep(500)
    assert.equal(JSON.parse(readFileSync(stateFile, 'utf8')).state, 'done', readFileSync(join(dir, 'logs', 'install-base.log'), 'utf8'))
    const log = readFileSync(join(dir, 'logs', 'install-base.log'))
    assert.ok(!log.includes(0), 'a NUL byte — a UTF-16 stretch is back')
    const text = log.toString('utf8')
    for (const m of [IS_WIN ? 'install.ps1 begins' : 'install.sh begins', 'base begins', 'Шаг 1 из 6: этот компьютер', '===LAUNCH_STEP=== 2/6', 'base done']) assert.ok(text.includes(m), `«${m}» missing:\n${text}`)
  })
  await t('the window answers: no search screen, every base step seen, the bot step reachable', async () => {
    const wfile = join(dir, 'logs', 'install-window.json')
    for (let i = 0; i < 40 && !existsSync(wfile); i++) await sleep(250)
    const w = JSON.parse(readFileSync(wfile, 'utf8')); windowPid = w.pid
    const s = await (await fetch(`${w.url}state`)).json()
    assert.equal(s.searching, false)
    assert.equal(s.old, null)
    assert.deepEqual(s.base.steps, { node: 'done', check: 'done', claude: 'done', packages: 'done', telegram: 'done' }, JSON.stringify(s.base))
    assert.equal(s.bot, null); assert.ok(s.suggested?.username, 'the bot step offers its names')
  })
} finally {
  if (windowPid) try { process.kill(windowPid) } catch { /* gone */ }
  await sleep(300)
  if (keep) console.log(`kept: ${work}`); else rmSync(work, { recursive: true, force: true, maxRetries: 5 })
}
console.log(process.exitCode ? `===INSTALL_E2E_FAILED=== ${passed} passed` : `===INSTALL_E2E_OK=== ${passed} passed`)
