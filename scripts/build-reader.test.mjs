// THE LAST WITNESS OF A CORE BUILD KEEPS ITS WATCH WHEN ITS PORT IS TAKEN (core step 1038-12). The reader has two duties: it shows the journal of the build on
// 127.0.0.1:25680, and it opens the lid when the build is killed (707-2). ✗ 30 December 2026: on a busy port it left without a word, and with it the second
// duty: after a cut nobody started the core. The port is busy when a window to a server is open (it took the same first port) or another build runs beside.
// The reader itself runs here from a folder of its own, beside a stand-in of the lid that only leaves a mark. Run: node scripts/build-reader.test.mjs
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const READER = process.env.READER_UNDER_TEST || join(HERE, 'build-reader.mjs') // another file = the red control on the code of before
const base = realpathSync(mkdtempSync(join(tmpdir(), 'build-reader-test-')))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const until = async (fn, ms) => { const end = Date.now() + ms; while (Date.now() < end) { if (await fn()) return true; await sleep(50) } return false }
const listen = (port = 0) => new Promise((ok, no) => { const s = createServer().once('error', no).listen(port, '127.0.0.1', () => ok(s)) })
const close = (s) => new Promise((ok) => s.close(ok))
const freePort = async () => { const s = await listen(); const { port } = s.address(); await close(s); return port }
const dead = () => spawnSync(process.execPath, ['-e', '']).pid // a build that has ended
const readers = []

function world(name, { lid = true } = {}) {
  const root = join(base, name)
  for (const d of ['scripts', 'lib/deploy', 'data/node']) mkdirSync(join(root, d), { recursive: true })
  copyFileSync(READER, join(root, 'scripts', 'build-reader.mjs'))
  writeFileSync(join(root, 'lib/deploy/quiet-build.cjs'), `const { appendFileSync, rmSync } = require('node:fs'); const { join } = require('node:path')
exports.restoreNext = (root) => appendFileSync(join(root, 'mark'), 'build back\\n')
exports.openLid = (root) => { rmSync(join(root, 'data/node/quiet-build.json')); appendFileSync(join(root, 'mark'), 'lid open\\n') }\n`)
  if (lid) writeFileSync(join(root, 'data/node/quiet-build.json'), '{}')
  return root
}
function read(root, { port, parent }) {
  const c = spawn(process.execPath, [join(root, 'scripts/build-reader.mjs')], { cwd: root, stdio: 'ignore', windowsHide: true, env: { ...process.env, FRACTERA_BUILD_LOG: '', FRACTERA_BUILD_PARENT: String(parent), FRACTERA_READER_PORT: String(port) } })
  const r = { c, gone: false }
  c.on('exit', () => { r.gone = true }); readers.push(r)
  return r
}
const t = async (name, fn) => { await fn(); console.log(`  ✓ ${name}`) }

try {
  const taken = await listen()
  // the cases wait beside each other: a watch looks every three seconds
  await Promise.all([
    t('the port is free, the build was killed → the former build is back and the lid is open', async () => {
      const root = world('free'); read(root, { port: await freePort(), parent: dead() })
      assert.ok(await until(() => existsSync(join(root, 'mark')) && !existsSync(join(root, 'data/node/quiet-build.json')), 15_000), 'nobody opened the lid')
    }),
    t('the port is TAKEN, the build was killed → the same', async () => {
      const root = world('taken'); read(root, { port: taken.address().port, parent: dead() })
      assert.ok(await until(() => existsSync(join(root, 'mark')) && !existsSync(join(root, 'data/node/quiet-build.json')), 15_000), 'nobody opened the lid')
    }),
    t('the port is taken, the build lives → the reader waits, touches nothing, and ends when it is stopped', async () => {
      const root = world('alive'); const r = read(root, { port: taken.address().port, parent: process.pid })
      await sleep(4500)
      assert.equal(r.gone, false, 'it left while the build was running')
      assert.equal(existsSync(join(root, 'mark')), false)
      r.c.kill(); assert.ok(await until(() => r.gone, 5000))
    }),
    t('the port is taken and there is no build to watch → it leaves at once, no process stays behind', async () => {
      const r = read(world('nobody'), { port: taken.address().port, parent: 0 })
      assert.ok(await until(() => r.gone, 5000), 'it stayed with nothing to do')
    }),
    t('the lid is open already → it ends and opens nothing', async () => {
      const root = world('open', { lid: false }); const r = read(root, { port: taken.address().port, parent: dead() })
      assert.ok(await until(() => r.gone, 15_000)); assert.equal(existsSync(join(root, 'mark')), false)
    }),
  ])
  await close(taken)
  console.log('5 passed')
} finally {
  for (const r of readers) if (!r.gone) try { r.c.kill('SIGKILL') } catch { /* gone */ }
  rmSync(base, { recursive: true, force: true })
}
