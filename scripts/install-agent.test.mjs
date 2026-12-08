// TESTS OF THE INSTALL AGENT'S RUNNER (node step 934-E3). `npm run test:install-agent`.
// A stand-in `claude` (FRACTERA_CLAUDE_BIN) in a real node-pty: it writes the plugin's `bot.pid` when its «channel» is up and records
// what the terminal receives. A project root and a HOME of their own: nothing of this node or of the person's Claude is touched.
// Negative controls: nobody admitted — nothing starts; a channel that never comes up — nothing is pasted, the lock goes.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'install-agent-')))
const ROOT = join(tmp, 'node')
const TG = join(ROOT, 'data', 'services', 'build', 'channel', 'telegram')
mkdirSync(TG, { recursive: true }); mkdirSync(join(ROOT, 'logs'), { recursive: true }); mkdirSync(join(tmp, 'home'), { recursive: true })
process.env.FRACTERA_INSTALL_ROOT = ROOT
process.env.HOME = join(tmp, 'home')
const fake = (pidAfterMs) => {
  const f = join(tmp, `fake-claude-${pidAfterMs}.mjs`)
  writeFileSync(f, `import { appendFileSync, writeFileSync } from 'node:fs'
const dir = process.env.TELEGRAM_STATE_DIR
process.stdout.write('Claude Code (stand-in)\\n> ')
if (${pidAfterMs} >= 0) setTimeout(() => writeFileSync(dir + '/bot.pid', String(process.pid)), ${pidAfterMs})
process.stdin.on('data', (d) => appendFileSync(dir + '/../got.txt', d))
setInterval(() => {}, 1000)
`)
  return f
}
const { run } = await import('./install-agent.mjs')
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const got = () => { try { return readFileSync(join(TG, '..', 'got.txt'), 'utf8') } catch { return '' } }

try {
  await t('934-E3 negative: nobody admitted to the bot — nothing starts, no lock', async () => {
    process.env.FRACTERA_CLAUDE_BIN = fake(500)
    const r = await run({ quietMs: 500 })
    assert.deepEqual(r, { ok: false, reason: 'no-person' })
    assert.equal(existsSync(join(TG, 'install-agent.json')), false)
    assert.equal(got(), '')
  })

  writeFileSync(join(TG, 'access.json'), JSON.stringify({ dmPolicy: 'allowlist', allowFrom: ['777'], groups: {}, pending: {} }))
  writeFileSync(join(TG, 'person.json'), JSON.stringify({ lang: 'ru' }))

  await t('934-E3 negative: the channel never comes up — nothing is pasted, the lock goes, the bot is free', async () => {
    process.env.FRACTERA_CLAUDE_BIN = fake(-1)
    let handed = false
    const r = await run({ quietMs: 500, channelWaitMs: 2500, handover: async () => { handed = true } })
    assert.deepEqual(r, { ok: false, reason: 'channel' })
    assert.equal(got(), '')
    assert.equal(existsSync(join(TG, 'install-agent.json')), false)
    assert.equal(handed, true, 'the bot is handed back even when the install agent never spoke')
  })

  await t('934-E3: the project folder trusted, the lock held while it runs, the task pasted only after the channel, then the bot passes on', async () => {
    rmSync(join(TG, 'bot.pid'), { force: true })
    process.env.FRACTERA_CLAUDE_BIN = fake(1200)
    let lockSeen = false
    let handed = false
    const watch = setInterval(() => { if (existsSync(join(TG, 'install-agent.json'))) lockSeen = true; if (got().includes('npm run launch')) writeFileSync(join(ROOT, 'logs', 'launch.json'), JSON.stringify({ started: 'abc' })) }, 100)
    const r = await run({ quietMs: 1500, handover: async () => { handed = true } })
    clearInterval(watch)
    assert.equal(r.ok, true, JSON.stringify(r))
    assert.equal(lockSeen, true)
    const text = got()
    assert.match(text, /\x1b\[200~Install process:[\s\S]*chat_id 777[\s\S]*\(ru\)[\s\S]*npm run launch[\s\S]*\x1b\[201~/)
    assert.match(text, /\x1b\[201~[\r\n]/, 'sent with Enter (a cooked terminal turns it into \\n)')
    assert.ok(statSync(join(TG, 'bot.pid')).mtimeMs <= statSync(join(TG, '..', 'got.txt')).mtimeMs, 'pasted after the channel')
    const claude = JSON.parse(readFileSync(join(tmp, 'home', '.claude.json'), 'utf8'))
    assert.equal(claude.projects[ROOT]?.hasTrustDialogAccepted, true)
    assert.equal(Object.keys(claude.projects).every((d) => d === ROOT || realpathSync(d) === ROOT), true, 'only this project is trusted')
    assert.equal(existsSync(join(TG, 'install-agent.json')), false)
    assert.equal(handed, true)
  })

  await t('934-E4: the handover — one fresh mark the door consumes once, the menu, the main agent woken with its first words', async () => {
    const { handover } = await import('./install-agent.mjs')
    const hand = createRequire(import.meta.url)('../lib/node/install-handover.cjs')
    const seen = []
    const { createServer } = await import('node:http')
    const core = createServer((req, res) => {
      let b = ''
      req.on('data', (c) => { b += c }).on('end', () => {
        seen.push({ url: req.url, key: req.headers['x-node-key'], body: JSON.parse(b || '{}'), fresh: hand.consume(ROOT), again: hand.consume(ROOT) })
        res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"ok":true}')
      })
    })
    await new Promise((r) => core.listen(0, '127.0.0.1', r))
    writeFileSync(join(ROOT, 'logs', 'runtime.json'), JSON.stringify({ port: core.address().port }))
    writeFileSync(join(ROOT, 'logs', 'tunnel.json'), JSON.stringify({ url: 'https://abc.trycloudflare.com' }))
    writeFileSync(join(ROOT, '.env.local'), 'SETTINGS_SECRET=node-key-934\n')
    createRequire(import.meta.url)('../lib/node/person-zone.cjs').set(ROOT, 'build', 'Atlantic/Canary', 'computer')
    const r = await handover({ root: ROOT, tries: 1, pauseMs: 10 })
    core.close()
    assert.equal(r.ok, true, JSON.stringify(r))
    assert.equal(seen.length, 1)
    const [w] = seen
    assert.equal(w.url, '/api/agents/wake'); assert.equal(w.key, 'node-key-934')
    assert.deepEqual([w.body.service, w.body.reason], ['build', 'installed'])
    assert.equal(w.fresh, true, 'the mark was there when the door asked'); assert.equal(w.again, false, 'and only once')
    assert.match(w.body.text, /chat_id 777[\s\S]*\(ru\)[\s\S]*https:\/\/abc\.trycloudflare\.com[\s\S]*http:\/\/localhost:\d+[\s\S]*LaLiga/)
  })

  await t('934-E4 negative: no Spain line outside a Spanish zone; an old mark is refused', async () => {
    const { welcomeTask } = await import('./install-agent.mjs')
    assert.doesNotMatch(welcomeTask({ chatId: '1', lang: 'de', tunnel: null, port: 24680, zone: 'Europe/Berlin' }), /LaLiga/)
    const hand = createRequire(import.meta.url)('../lib/node/install-handover.cjs')
    writeFileSync(hand.file(ROOT), JSON.stringify({ at: Date.now() - 16 * 60_000 }))
    assert.equal(hand.consume(ROOT), false)
  })
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
console.log(process.exitCode ? `===INSTALL_AGENT_FAILED=== ${passed} passed` : `===INSTALL_AGENT_OK=== ${passed} passed`)
process.exit()
