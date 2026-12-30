// npx STAND-IN OF THE UPDATE'S TESTS (node step 873-2): `npx next build` makes a small core build the way `next build` does — the old
// `.next` gone first (a failed real build wipes the previous static files too: the reason the core keeps a copy), then BUILD_ID, the time
// of the build, one language page the SEO guard accepts (noindex), one chunk. FAKE_CORE_BUILD=fail — it fails after wiping, as a real one.
// 873-3: FAKE_CORE_BUILD=hang — it wipes, names its pid in FAKE_HANG_MARK and waits forever: the test cuts the update right there.
// 1038-13: FAKE_CORE_CALL=<port> — in the middle of the build somebody calls that port of the node (a neighbour, a visitor); what came of the
// call goes into FAKE_CORE_CALL_SAID, and the build goes on for FAKE_CORE_CALL_MS more (6 s), as a real one does for minutes.
import { randomBytes } from 'node:crypto'
import { connect } from 'node:net'
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [tool, verb] = process.argv.slice(2)
if (tool !== 'next' || verb !== 'build') process.exit(0)
try { for (const n of readdirSync('.next')) if (n !== 'cache') rmSync(join('.next', n), { recursive: true, force: true }) } catch { /* no build yet */ }
if (process.env.FAKE_CORE_BUILD === 'fail') { console.error('test: next build fails'); process.exit(1) }
if (process.env.FAKE_CORE_BUILD === 'hang') { writeFileSync(process.env.FAKE_HANG_MARK, String(process.pid)); setInterval(() => {}, 1 << 30) }
else {
if (process.env.FAKE_CORE_CALL) {
  const said = await new Promise((done) => {
    const c = connect(Number(process.env.FAKE_CORE_CALL), '127.0.0.1', () => { c.write('GET /api/health HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n'); done('taken') })
    c.on('error', (e) => done(e.code ?? 'error'))
  })
  writeFileSync(process.env.FAKE_CORE_CALL_SAID, said)
  await new Promise((r) => setTimeout(r, Number(process.env.FAKE_CORE_CALL_MS) || 6000))
}
const id = randomBytes(6).toString('hex')
mkdirSync(join('.next', 'server', 'app'), { recursive: true })
mkdirSync(join('.next', 'static', 'chunks'), { recursive: true })
writeFileSync(join('.next', 'BUILD_ID'), id)
writeFileSync(join('.next', 'fake-built-at'), new Date().toISOString())
writeFileSync(join('.next', 'server', 'app', 'en.html'), '<html lang="en"><head><meta name="robots" content="noindex"/></head><body><article>test</article></body></html>')
writeFileSync(join('.next', 'static', 'chunks', `main-${id}.js`), `/* ${id} */`)
process.exit(0)
}
