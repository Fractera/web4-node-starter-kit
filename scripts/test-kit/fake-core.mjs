// THE CORE STAND-IN OF THE UPDATE'S TESTS (node step 873-2) — what the update's check asks of a real core: `/api/health` with the commit
// the process started on (as `server.js` reads it) and the time its build was made, a page naming the build's `/_next/static` files, and
// those files. Started by `pm2-stub.mjs` for the app `fractera-web4`, on the port of the node's `logs/runtime.json`.
// 873-3: it starts as `server.js` does — first the node's own hook for an update cut in the middle (lib/deploy/update-cut.cjs).
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const root = process.env.FAKE_CORE_ROOT || process.cwd()
try { createRequire(join(root, 'package.json'))('./lib/deploy/update-cut.cjs').atCoreStart(root) } catch (e) { console.error(`[update-cut] ${e instanceof Error ? e.message : e}`) }
const rt = JSON.parse(readFileSync(join(root, 'logs', 'runtime.json'), 'utf8'))
const commit = spawnSync('git', ['-C', root, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8', windowsHide: true }).stdout.trim()
let builtAt = null
try { builtAt = readFileSync(join(root, '.next', 'fake-built-at'), 'utf8').trim() } catch { /* never built */ }
const chunks = join(root, '.next', 'static', 'chunks')

createServer((req, res) => {
  if (req.url === '/api/health') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ ok: true, commit, builtAt })) }
  if (req.url === '/') {
    const files = existsSync(chunks) ? readdirSync(chunks) : []
    res.writeHead(200, { 'content-type': 'text/html' })
    return res.end(`<html>${files.map((f) => `<script src="/_next/static/chunks/${f}"></script>`).join('')}</html>`)
  }
  const m = /^\/_next\/static\/chunks\/([\w.-]+)$/.exec(req.url ?? '')
  if (m && existsSync(join(chunks, m[1]))) { res.writeHead(200); return res.end(readFileSync(join(chunks, m[1]))) }
  res.writeHead(404); res.end()
}).listen(rt.port, rt.hostname || '127.0.0.1')
