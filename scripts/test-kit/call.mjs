// A CALL IN THE MIDDLE OF A BUILD (node step 1038-13; ✗ fractera.ai, 2026-12-30): a neighbour or a visitor knocks at a port of the node while something is
// being built. What came of it goes into FAKE_CORE_CALL_SAID («taken» — somebody answers there, or the code of the refusal), and the build goes on for
// FAKE_CORE_CALL_MS more (6 s), as a real one does for minutes: whoever the call wakes has the time to wake. Used by `fake-npx.mjs` and `fake-npm.mjs`.
import { writeFileSync } from 'node:fs'
import { connect } from 'node:net'

export async function callInTheMiddle(port) {
  const said = await new Promise((done) => {
    const c = connect(Number(port), '127.0.0.1', () => { c.write('GET /api/health HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n'); done('taken') })
    c.on('error', (e) => done(e.code ?? 'error'))
  })
  writeFileSync(process.env.FAKE_CORE_CALL_SAID, said)
  await new Promise((r) => setTimeout(r, Number(process.env.FAKE_CORE_CALL_MS) || 6000))
}
