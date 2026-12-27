// 839-5: a failed core build reaches the main agent even when nobody was working — the node wakes it with the summary, where the log is
// and the order to tell the person in Telegram what broke, why and what it does (✗ the server, 2026-11-22 18:30: the main agent slept, only
// an outside agent found the cause). A fake core answers /api/health and records /api/agents/wake; negative: a refusal that is not «core
// silent» is not retried and the held messages are kept for later.
import assert from 'node:assert/strict'
import http from 'node:http'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const root = mkdtempSync(join(tmpdir(), 'build-failed-'))
mkdirSync(join(root, 'data', 'node'), { recursive: true })
let answer = { ok: true }
const woke = []
let running = []
const server = http.createServer((req, res) => {
  let b = ''
  req.on('data', (c) => (b += c))
  req.on('end', () => {
    res.setHeader('content-type', 'application/json')
    if (req.url === '/api/health') return res.end('{"ok":true}')
    if (req.url === '/api/agents/wake') { woke.push(JSON.parse(b)); return res.end(JSON.stringify(answer)) }
    if (req.url === '/api/agents/session') return res.end(JSON.stringify({ ok: true, sessions: running }))
    res.statusCode = 404; res.end('{}')
  })
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
process.env.FRACTERA_CORE_URL = `http://127.0.0.1:${server.address().port}`
const ret = require('../lib/deploy/agent-return.cjs')

let n = 0
const t = async (name, fn) => { await fn(); n++; console.log(`  ✓ ${name}`) }
try {
  await t('nobody was working → the main agent is woken by the node with the cause, the log and «tell the person»', async () => {
    ret.hold(root, 'the stripe element finished its report', 'stripe')
    const r = await ret.afterBuildFailed(root, 'the core build FAILED; the previous build runs again', 'logs/node-update.log', () => {})
    assert.equal(r.woke, true)
    assert.equal(woke.length, 1)
    const w = woke[0]
    assert.deepEqual([w.service, w.reason, w.from], ['build', 'alarm', 'node'])
    assert.match(w.text, /the core build FAILED/)
    assert.match(w.text, /logs\/node-update\.log/)
    assert.match(w.text, /Tell the person in Telegram, in their language: what broke, why, and what you do about it/)
    assert.match(w.text, /the stripe element finished its report/, 'held messages ride along')
  })
  await t('negative: a refusal (not «core silent») — no retry, the held messages are kept', async () => {
    woke.length = 0; answer = { ok: false, reason: 'no-account' }
    ret.hold(root, 'a held line', 'config')
    const r = await ret.afterBuildFailed(root, 'the core build FAILED', 'the build log', () => {})
    assert.equal(r.woke, false); assert.equal(r.reason, 'no-account'); assert.equal(woke.length, 1)
    assert.equal(ret.takeHeld(root).length, 1)
  })
  await t('the update waiter: a failed update with nobody working still wakes the main agent (wakeAfter → was-asleep → the failure)', async () => {
    woke.length = 0; answer = { ok: true }
    const since = Date.now() - 1000
    writeFileSync(join(root, 'data', 'node', 'node-update.json'), JSON.stringify({ state: 'failed', reason: 'сборка ядра не удалась', finishedAt: new Date().toISOString() }))
    const r = await ret.afterUpdate(root, since, { every: 50, limitMs: 2000, say: () => {} })
    assert.equal(r.woke, true); assert.equal(r.reason, 'woke-by-failure')
    assert.match(woke[0].text, /the node update ended WITHOUT success/)
  })
  await t('873-2: a returned update — the agent hears the node returned whole and that the person already has the word; it is not asked to tell it again', async () => {
    woke.length = 0; answer = { ok: true }
    const since = Date.now() - 1000
    writeFileSync(join(root, 'data', 'node', 'node-update.json'), JSON.stringify({ state: 'failed', reason: 'сборка ядра не удалась — узел вернулся как был', returned: true, told: { text: '🟠 Обновление не прошло на шаге «сборка ядра»', count: 1 }, finishedAt: new Date().toISOString() }))
    const r = await ret.afterUpdate(root, since, { every: 50, limitMs: 2000, say: () => {} })
    assert.equal(r.woke, true)
    assert.match(woke[0].text, /the node returned whole to the version before and checked itself/)
    assert.match(woke[0].text, /The node already told the person in Telegram: «🟠 Обновление не прошло на шаге «сборка ядра»»\. Never repeat it/)
    assert.doesNotMatch(woke[0].text, /Tell the person in Telegram, in their language: what broke/)
  })
  await t('serve.mjs: every build of an update spawns the waiter, good or failed, with or without agents (873-2: after a good build the update still checks and may return the node); a failed core build calls the failure wake', async () => {
    const s = readFileSync(join(process.cwd(), 'scripts', 'serve.mjs'), 'utf8')
    assert.match(s, /if \(buildWhat === "update"\) \{\r?\n\s+spawnSync\(process\.execPath, \[path\.join\(root, "scripts", "spawn-free\.mjs"\), path\.join\(root, "scripts", "agent-return\.mjs"\), "--after-update"/)
    assert.doesNotMatch(s, /buildWhat === "update" && \(agentBack \|\| failed\)/, 'the waiter is no longer conditional on agents or a failure')
    assert.match(s, /agentReturn\.afterBuildFailed\(root, summary,/)
  })
  // 1.3.46 — the cause of a failed build. ✗ fractera.ai, 2026-12-22 21:16: the registry's guard stopped the update, the person read «unknown».
  await t('the cause: a guard is named with its own first words; the network of a green test before it is no cause', () => {
    const { causeOf } = require('../lib/deploy/build-failure.cjs')
    const green = ['ok   the store is silent (fetch failed) → said so', '===MARKET_DONE_TEST_OK===']
    const registry = ['  элементов в составе: 14', '    auth — v2.4.55 — порт 24681 — даёт: session', '  ОШИБКА [port-unique]: services[13] (l31ak): порт 24698 уже занят элементом «k1abc»', '===MICROSERVICES_FAILED=== нарушений: 1', 'npm error Lifecycle script `prebuild` failed with error:']
    assert.deepEqual(causeOf([...green, ...registry]), { kind: 'guard', passing: false, detail: 'microservices — services[13] (l31ak): порт 24698 уже занят элементом «k1abc»' })
    assert.deepEqual(causeOf([...green, '  ✗ RELEASE.json cannot be read', '===RELEASE_FAILED=== 1']), { kind: 'guard', passing: false, detail: 'release — RELEASE.json cannot be read' })
    assert.deepEqual(causeOf(['✗ section 3 changed', '===INSTRUCTION_FAIL===']), { kind: 'guard', passing: false, detail: 'instruction — section 3 changed' }, 'the older mark')
    assert.deepEqual(causeOf(['===CONTENT_FAILED=== нарушений: 2', '  lang-missing  app/x']), { kind: 'guard', passing: false, detail: 'content' }, 'words printed after the mark: the name alone')
  })
  await t('the cause, negative: a guard that fell for the network says so; the node\'s own runner is no guard; no mark — as before', () => {
    const { causeOf } = require('../lib/deploy/build-failure.cjs')
    assert.equal(causeOf(['===MENU_OK===', 'getaddrinfo ENOTFOUND fonts.example', '===LOCAL_FONTS_FAILED===']).kind, 'network')
    assert.deepEqual(causeOf(['  ОШИБКА: папки рождённого элемента нет', '===SERVICES_INSTALL_FAILED===']), { kind: 'unknown', passing: false, detail: '' })
    assert.equal(causeOf(['npm error network request to https://registry.npmjs.org failed']).kind, 'network')
    assert.equal(causeOf(['Type error: Property x does not exist']).kind, 'types')
    assert.equal(causeOf([], { failed: false }), null)
  })
  await t('1003-5: the record of the build keeps what each agent runs on, and the door gives it back; negative: an older core, a stranger, a wrong value', async () => {
    running = [{ service: 'kub97', byPerson: true, model: 'opus', effort: 'max', ultracode: false }, { service: 'cyj9t', byPerson: false }, { service: 'feakv', byPerson: true, model: 'gpt', effort: 'default', ultracode: 'yes' }, { service: 'build', byPerson: true, model: 'opus', effort: 'max', ultracode: true }]
    assert.equal(await ret.noteBefore(root, 'core', () => {}), true)
    assert.deepEqual(ret.recorded(root, 'kub97'), { model: 'opus', effort: 'max' })
    assert.deepEqual(ret.recorded(root, 'build'), { model: 'opus', effort: 'max', ultracode: true })
    for (const id of ['cyj9t', 'feakv', 'q1ah4']) assert.deepEqual(ret.recorded(root, id), {}, `${id}: its folder's own model, as before`)
    ret.drop(root)
    assert.deepEqual(ret.recorded(root, 'kub97'), {}, 'no record — nothing is claimed')
  })
  await t('1003-5: a session lost with the core keeps what it ran on', () => {
    const resume = require('../lib/agent-kit/resume.cjs')
    mkdirSync(join(root, 'data', 'services', 'build'), { recursive: true })
    writeFileSync(join(root, 'data', 'services', 'build', 'session-mode.json'), JSON.stringify({ running: true, model: 'opus', effort: 'max', ultracode: false, conversation: null }))
    assert.deepEqual(resume.markLost(root), ['build'])
    assert.deepEqual(ret.modeOf(resume.readMode(root, 'build').was), { model: 'opus', effort: 'max' })
    assert.deepEqual(ret.modeOf(undefined), {}, 'a record made before this step')
  })
  await t('1003-5: the door takes the model from the record, never from the request', () => {
    const door = readFileSync(join(process.cwd(), 'app', 'api', 'agents', 'wake', 'route.ts'), 'utf8')
    assert.match(door, /continueLast: true, \.\.\.agentReturn\.recorded\(process\.cwd\(\), service\)/)
    assert.match(door, /continueLast: true, \.\.\.agentReturn\.modeOf\(lost\.was\)/)
    assert.doesNotMatch(door, /body\.(model|effort|ultracode)/)
  })
} finally {
  server.close()
  if (existsSync(root)) rmSync(root, { recursive: true, force: true })
}
console.log(`===BUILD_FAILED_WAKE_OK=== ${n} passed`)
