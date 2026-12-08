// TESTS OF THE OLD NODE ON THIS COMPUTER (node step 934-E0). `npm run test:old-node`.
// A pm2 daemon of its own (PM2_HOME in a temporary folder) and a home of its own for the LaunchAgent: the live node of this computer, its
// pm2 and its autostart are never touched. Negative controls: a foreign process and a same-named process of another folder stay alive;
// a LaunchAgent of another folder stays; a stale record is no node; with no daemon nothing is started; the old filters miss what the
// new module finds (the gatekeeper, `fractera-agi`).
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'old-node-')))
process.env.PM2_HOME = join(tmp, 'pm2')
const { findOldNodes, removeOldNode, pm2Bin, dumpList, liveList } = await import('./old-node.mjs')

let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const put = (p, text) => { mkdirSync(join(tmp, p, '..'), { recursive: true }); writeFileSync(join(tmp, p), text) }
const dir = (p) => { mkdirSync(join(tmp, p), { recursive: true }); return join(tmp, p) }

const BIN = pm2Bin()
if (!BIN) { console.log('934-E0: no pm2 on this machine — the live part is skipped'); process.exit(0) }
const pm2 = (...a) => spawnSync(BIN, a, { encoding: 'utf8', env: process.env, timeout: 60_000 })

// the old node A (the current name), the earlier B (`fractera-agi`), a stopped C (only saved), a gone D, this node S, a foreign program F
const A = dir('oldA'); const B = dir('oldB'); const C = dir('oldC'); const S = dir('self'); const F = dir('foreign')
for (const f of ['oldA', 'oldB', 'oldC', 'self']) put(`${f}/package.json`, '{"name":"web4"}')
put('oldA/WEB4-ITEMS-REGISTRY/web4-items.json', JSON.stringify({ services: [{ id: 'x' }, { id: 'y' }] }))
put('oldA/data/services/build/channel/telegram/.token.node', 'TELEGRAM_BOT_TOKEN=1:x\n')
put('oldA/logs/runtime.json', JSON.stringify({ port: 24680 }))
put('oldA/data/keep.txt', 'the person\'s data')
dir('oldA/WEB4-ITEMS/custom/x')
put('bin/idle.js', 'setInterval(() => {}, 1e9)\n')
const start = (name, cwd) => { const r = pm2('start', join(tmp, 'bin', 'idle.js'), '--name', name, '--cwd', cwd, '--no-autorestart', '-f'); assert.equal(r.status, 0, `pm2 start ${name}: ${(r.stderr || r.stdout || String(r.error)).slice(-400)}`) }
const home = dir('home')
const agent = (folder) => put('home/Library/LaunchAgents/ai.fractera.node.plist', `<plist><dict><key>Label</key><string>ai.fractera.node</string><key>ProgramArguments</key><array><string>/usr/local/bin/node</string><string>${folder}/scripts/boot.mjs</string></array><key>WorkingDirectory</key><string>${folder}</string><key>RunAtLoad</key><true/></dict></plist>`)

try {
  await t('934-E0 negative: with no pm2 daemon nothing is started — the saved list alone shows a stopped node', async () => {
    mkdirSync(process.env.PM2_HOME, { recursive: true })
    writeFileSync(join(process.env.PM2_HOME, 'dump.pm2'), JSON.stringify([{ name: 'fractera-web4', pm_cwd: C, status: 'online' }]))
    const r = findOldNodes(S, { home })
    assert.equal(r.daemon, false)
    assert.equal(existsSync(join(process.env.PM2_HOME, 'pm2.pid')), false, 'no daemon was spawned')
    assert.deepEqual(r.nodes.map((n) => n.folder), [C])
    assert.equal(r.nodes[0].running, false)
  })

  start('fractera-web4', A); start('fractera-gatekeeper', A); start('fractera-svc-x', join(A, 'WEB4-ITEMS', 'custom', 'x'))
  start('fractera-agi', B); start('fractera-web4', S); start('my-app', F)
  assert.equal(pm2('save', '--force').status, 0)
  const dump = JSON.parse(readFileSync(join(process.env.PM2_HOME, 'dump.pm2'), 'utf8'))
  dump.push({ name: 'fractera-web4', pm_cwd: C, status: 'online' }, { name: 'fractera-web4', pm_cwd: join(tmp, 'gone'), status: 'online' })
  writeFileSync(join(process.env.PM2_HOME, 'dump.pm2'), JSON.stringify(dump))

  await t('934-E0: the old nodes are found — A running with its gatekeeper and element, B by the earlier name, C stopped; never S, never a gone folder', async () => {
    const r = findOldNodes(S, { home })
    const by = Object.fromEntries(r.nodes.map((n) => [n.folder, n]))
    assert.deepEqual(Object.keys(by).sort(), [A, B, C].sort())
    assert.equal(by[A].running, true)
    assert.deepEqual(by[A].processes.map((p) => p.name).sort(), ['fractera-gatekeeper', 'fractera-svc-x', 'fractera-web4'])
    assert.equal(by[A].elements, 2); assert.equal(by[A].bot, true); assert.equal(by[A].port, 24680)
    assert.equal(by[C].running, false)
  })

  await t('934-E0 negative: the old filters miss what the module finds — the gatekeeper (serve:remove) and `fractera-agi` (check-local)', async () => {
    const live = liveList(BIN)
    const inA = live.filter((p) => p.cwd?.startsWith(A))
    assert.ok(inA.some((p) => p.name === 'fractera-gatekeeper' && !/^fractera-(web4|svc-)/.test(p.name)), 'serve:remove\'s filter skips the gatekeeper')
    assert.ok(live.some((p) => p.name === 'fractera-agi' && p.cwd === B) && !live.some((p) => p.name === 'fractera-web4' && p.cwd === B), 'check-local\'s name misses B')
  })

  await t('934-E0: A is taken off — its three processes and saved entries; a foreign program and the same name in S stay; the data stays', async () => {
    agent(S)
    const r = removeOldNode(A, { home })
    assert.equal(r.ok, true, JSON.stringify(r))
    assert.deepEqual(r.removed.sort(), ['fractera-gatekeeper', 'fractera-svc-x', 'fractera-web4'])
    assert.equal(r.saved, 3)
    const live = liveList(BIN)
    assert.ok(!live.some((p) => p.cwd?.startsWith(A)), 'nothing of A runs')
    assert.ok(live.some((p) => p.name === 'my-app' && p.status === 'online'), 'the foreign program runs')
    assert.ok(live.some((p) => p.name === 'fractera-web4' && p.cwd === S && p.status === 'online'), 'S runs')
    assert.ok(!dumpList().some((p) => p.cwd?.startsWith(A)), 'nothing of A is saved')
    assert.ok(dumpList().some((p) => p.name === 'my-app'), 'the foreign program is still saved')
    assert.ok(existsSync(join(process.env.PM2_HOME, 'dump.pm2.bak')), 'a copy of the saved list')
    assert.equal(readFileSync(join(A, 'data', 'keep.txt'), 'utf8'), 'the person\'s data')
    assert.equal(r.autostart, null, 'the LaunchAgent of S is not A\'s')
    assert.ok(existsSync(join(home, 'Library', 'LaunchAgents', 'ai.fractera.node.plist')), 'S\'s autostart stays')
  })

  await t('934-E0: the LaunchAgent that starts A is removed with it', async () => {
    agent(A)
    const r = removeOldNode(A, { home })
    assert.equal(r.ok, true)
    assert.ok(r.autostart?.endsWith('ai.fractera.node.plist'))
    assert.equal(existsSync(join(home, 'Library', 'LaunchAgents', 'ai.fractera.node.plist')), false)
  })

  await t('934-E0: the earlier name is taken off the same way', async () => {
    const r = removeOldNode(B, { home })
    assert.deepEqual(r.removed, ['fractera-agi'])
    assert.ok(!liveList(BIN).some((p) => p.cwd === B))
  })
} finally {
  pm2('kill')
  rmSync(tmp, { recursive: true, force: true })
}
console.log(process.exitCode ? `===OLD_NODE_TEST_FAILED=== ${passed} passed` : `===OLD_NODE_TEST_OK=== ${passed} passed`)
