// npx STAND-IN OF THE UPDATE'S TESTS (node step 873-2): `npx next build` makes a small core build the way `next build` does — the old
// `.next` gone first (a failed real build wipes the previous static files too: the reason the core keeps a copy), then BUILD_ID, the time
// of the build, one language page the SEO guard accepts (noindex), one chunk. FAKE_CORE_BUILD=fail — it fails after wiping, as a real one.
import { randomBytes } from 'node:crypto'
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [tool, verb] = process.argv.slice(2)
if (tool !== 'next' || verb !== 'build') process.exit(0)
try { for (const n of readdirSync('.next')) if (n !== 'cache') rmSync(join('.next', n), { recursive: true, force: true }) } catch { /* no build yet */ }
if (process.env.FAKE_CORE_BUILD === 'fail') { console.error('test: next build fails'); process.exit(1) }
const id = randomBytes(6).toString('hex')
mkdirSync(join('.next', 'server', 'app'), { recursive: true })
mkdirSync(join('.next', 'static', 'chunks'), { recursive: true })
writeFileSync(join('.next', 'BUILD_ID'), id)
writeFileSync(join('.next', 'fake-built-at'), new Date().toISOString())
writeFileSync(join('.next', 'server', 'app', 'en.html'), '<html lang="en"><head><meta name="robots" content="noindex"/></head><body><article>test</article></body></html>')
writeFileSync(join('.next', 'static', 'chunks', `main-${id}.js`), `/* ${id} */`)
process.exit(0)
