// Node step 934-W (the first real Windows run, 2026-12-09, logs/934-windows/): the base runs on its own and writes its log in UTF-8; the
// install window reads any log it finds, takes the base's state from its file and never hides the bot behind the search.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const tmp = mkdtempSync(join(tmpdir(), 'install-base-'))
process.env.FRACTERA_BASE_LOGS = tmp
process.env.FRACTERA_WINDOW_STATE = join(tmp, 'window.json')
// the window must never read this computer's real bot or pm2: its own folders, a Telegram address nobody answers
process.env.FRACTERA_TG_DIR = join(tmp, 'tg')
process.env.FRACTERA_TG_API = 'http://127.0.0.1:9'
process.env.PM2_HOME = join(tmp, 'pm2')
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.stack}`) } }
const stub = (body) => { const f = join(tmp, `launch-${Math.random().toString(16).slice(2)}.mjs`); writeFileSync(f, body); return f }
const worker = (script) => spawnSync(process.execPath, [join(ROOT, 'scripts', 'install-base.mjs')], { encoding: 'utf8', env: { ...process.env, FRACTERA_BASE_SCRIPT: script } })
const win = await import('./install-window.mjs')

await t('934-W1: the base writes its own log in UTF-8 and its state «done»; a launch that fails → «failed» with launch.mjs\'s stage', async () => {
  const ok = worker(stub("console.log('===LAUNCH_STEP=== 2/6 packages'); console.log('Шаг 2 из 6: пакеты'); console.error('npm warn x')"))
  assert.equal(ok.status, 0)
  const log = readFileSync(join(tmp, 'install-base.log'))
  assert.ok(!log.includes(0), 'no NUL byte — UTF-8, never UTF-16')
  assert.match(log.toString('utf8'), /### \S+ base begins\n===LAUNCH_STEP=== 2\/6 packages\nШаг 2 из 6: пакеты\nnpm warn x\n### \S+ base done/)
  assert.equal(JSON.parse(readFileSync(join(tmp, 'install-base.json'), 'utf8')).state, 'done')
  const bad = worker(stub("console.log('===LAUNCH_FAILED=== packages'); process.exit(1)"))
  assert.equal(bad.status, 1)
  const s = JSON.parse(readFileSync(join(tmp, 'install-base.json'), 'utf8'))
  assert.deepEqual([s.state, s.stage], ['failed', 'packages'])
})
await t('934-W2: the window reads a log PowerShell 5.1 wrote in two encodings (ANSI, then UTF-16LE) — every ASCII mark seen (negative: a plain UTF-8 read misses it)', async () => {
  const f = join(tmp, 'mixed.log')
  writeFileSync(f, Buffer.concat([Buffer.from('### 2026-12-09T14:35:25Z install.ps1 begins\r\n', 'latin1'), Buffer.from('﻿===LAUNCH_STEP=== 2/6 packages\r\n', 'utf16le')]))
  assert.ok(!readFileSync(f, 'utf8').includes('===LAUNCH_STEP=== 2/6'), 'the negative control: utf8 alone misses the mark')
  const text = win.readLog(f)
  assert.ok(text.includes('===LAUNCH_STEP=== 2/6 packages') && text.includes('install.ps1 begins'))
})
await t('934-W2: the window takes the base from its file — the search passed once the base began, and a failed base is named', async () => {
  writeFileSync(join(tmp, 'install-base.json'), JSON.stringify({ state: 'running', pid: process.pid, at: new Date().toISOString() }))
  writeFileSync(join(tmp, 'install-base.log'), '')
  const run = win.baseState()
  assert.equal(run.steps.check, 'done'); assert.equal(run.steps.claude, 'now'); assert.equal(run.failed, undefined)
  writeFileSync(join(tmp, 'install-base.json'), JSON.stringify({ state: 'failed', stage: 'packages', pid: 1, at: new Date().toISOString() }))
  assert.equal(win.baseState().failed, 'packages')
})
await t('934-W2: the bot is never hidden behind the search outside a rehearsal; the page says a removal and a failed base in words', async () => {
  const src = readFileSync(join(ROOT, 'scripts', 'install-window.mjs'), 'utf8')
  assert.ok(src.includes("searching: REHEARSAL && base.steps.check !== 'done'"), 'searching only in a rehearsal')
  assert.ok(!/removeOldNode\(/.test(src), 'the removal never holds up the window — it runs in its own process')
  const page = readFileSync(join(ROOT, 'scripts', 'install-window', 'page.html'), 'utf8')
  assert.ok(page.includes("if (s.removing) return ['removing'") && page.includes('if (s.base?.failed) return'), 'the two new cards')
})
await t('934-W1: --detach never starts a second base while one runs; a «running» older than any base is dead (Windows reuses pids)', async () => {
  writeFileSync(join(tmp, 'install-base.json'), JSON.stringify({ state: 'running', pid: process.pid, at: new Date().toISOString() }))
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'install-base.mjs'), '--detach'], { encoding: 'utf8', env: process.env })
  assert.match(r.stdout, /===BASE_RUNNING===/)
  writeFileSync(join(tmp, 'install-base.json'), JSON.stringify({ state: 'running', pid: process.pid, at: '2026-01-01T00:00:00Z' }))
  const base = await import('./install-base.mjs')
  assert.equal(base.running(), false, 'a «running» older than any base is dead whatever its pid says (Windows reuses pids)')
  assert.ok(existsSync(join(ROOT, 'scripts', 'spawn-free.mjs')))
})
await t('934-W4: check:ps1 refuses the three faults of the first Windows run (negative: the fixed install.ps1 passes)', async () => {
  const { faults } = await import('./check-ps1.mjs')
  const old = Buffer.from("# Привет\n& node -p 'process.versions.node.split(\".\")[0]'\n& node scripts/launch.mjs --base *>> $Log\n", 'utf8')
  assert.deepEqual(faults(old).map((x) => x.line), [1, 2, 3])
  assert.deepEqual(faults(readFileSync(join(ROOT, 'install.ps1'))), [])
  // a Windows checkout ends lines with CRLF: a comment that names `*>>` is still a comment (✗ the CI of d339b065 on windows-latest)
  assert.deepEqual(faults(Buffer.from('\uFEFF# no *>> here\r\nWrite-Output 1\r\n', 'utf8')), [])
})

await t('934-W2: «Удалить старый» — the window keeps answering («removing»), the old node leaves pm2\'s saved list, its folder stays, the base starts by itself', async () => {
  const old = join(tmp, 'old-node'); mkdirSync(old, { recursive: true }); writeFileSync(join(old, 'package.json'), '{}')
  mkdirSync(process.env.PM2_HOME, { recursive: true })
  writeFileSync(join(process.env.PM2_HOME, 'dump.pm2'), JSON.stringify([{ name: 'fractera-web4', pm_cwd: old, status: 'online' }, { name: 'my-app', pm_cwd: tmp, status: 'online' }]))
  rmSync(join(tmp, 'install-base.json'), { force: true })
  process.env.FRACTERA_BASE_SCRIPT = stub("console.log('===LAUNCH_STEP=== 2/6 packages')") // prints only: nothing written into this node
  const { server, url } = await win.serve({ open: false })
  try {
    const st = async () => (await fetch(`${url}state`)).json()
    assert.equal((await st()).old?.folder?.endsWith('old-node'), true, 'the window found the old node itself, at its start')
    const r = await fetch(`${url}old`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: new URL(url).origin }, body: JSON.stringify({ act: 'remove' }) })
    assert.deepEqual(await r.json(), { ok: true, removing: true }, 'the answer comes at once — the removal runs in its own process')
    let s = await st()
    for (let i = 0; i < 60 && (s.removing || s.oldChoice !== 'removed'); i++) { await new Promise((z) => setTimeout(z, 250)); s = await st() }
    assert.equal(s.oldChoice, 'removed', JSON.stringify(s))
    assert.equal(s.old, null)
    const dump = JSON.parse(readFileSync(join(process.env.PM2_HOME, 'dump.pm2'), 'utf8'))
    assert.deepEqual(dump.map((p) => p.name), ['my-app'], 'only the old node left the saved list (negative: a foreign app stays)')
    assert.ok(existsSync(join(old, 'package.json')), 'the old folder and its data stay')
    for (let i = 0; i < 40 && !existsSync(join(tmp, 'install-base.json')); i++) await new Promise((z) => setTimeout(z, 250))
    assert.ok(existsSync(join(tmp, 'install-base.json')), 'the base started by itself after the removal')
    assert.match(readFileSync(join(tmp, 'install-base.log'), 'utf8'), /old node removal: .*old-node[\s\S]*===OLD_NODE_REMOVED===[\s\S]*base after the removal: started/)
  } finally { server.close() }
})

await new Promise((z) => setTimeout(z, 1500)) // the detached base of the last test writes its end
rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 })
console.log(process.exitCode ? `===INSTALL_BASE_FAILED=== ${passed} passed` : `===INSTALL_BASE_OK=== ${passed} passed`)
