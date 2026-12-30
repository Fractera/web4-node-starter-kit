// A SCRATCH NODE FOR THE SMALL TESTS OF ITS PROCESSES (node step 1038-13: `boot.test.mjs`, `wake-refused.test.mjs`). A temporary folder of COPIES —
// through a link a script would find the LIVE node by its own place —, a registry whose installed elements are real small servers, and pm2:
// the kit's stand-in, every call of the node's own code written down.
//   scratchNode({ name, from, copy, services }) → { base, root, env, at, core, kit, table, state, calls, killAll, lay, end }
//   services: [{ id, kind, off?, installed?: false, passport? }] — each gets a free port; `lay()` puts the files anew, `env` goes to every child.
// The stand-in obeys two more words of a test: PM2_SILENT (it speaks and gives no list) and the file `<base>/pm2-refuses` (no start succeeds).
import { spawnSync } from 'node:child_process'
import { appendFileSync, chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import net from 'node:net'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { limit } from '../proof-limit.mjs'

const KIT = dirname(fileURLToPath(import.meta.url))
export const json = (f) => JSON.parse(readFileSync(f, 'utf8'))
export const text = (f) => { try { return readFileSync(f, 'utf8') } catch { return '' } }
export const put = (f, v) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v, null, 2) + '\n') }
export const pause = (ms) => new Promise((done) => setTimeout(done, ms))
export const until = async (ask, ms = limit(10_000)) => { for (const end = Date.now() + ms; Date.now() < end; await pause(25)) if (await ask()) return true; return false }
export const freePort = () => new Promise((done) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => done(port)) }) })
export const svc = (id) => `fractera-svc-${id}`
/** The checks of one file, by name; `end()` prints the count and leaves with it. */
export function cases(mark) {
  let bad = 0
  return {
    t: async (name, f) => { try { await f(); console.log(`  ✓ ${name}`) } catch (e) { bad += 1; console.log(`  ✗ ${name}\n      ${String(e.message).split('\n').slice(0, 3).join(' ')}`) } },
    end: () => { console.log(bad ? `\n===${mark}_FAILED=== ${bad} red` : `\n===${mark}_OK===`); process.exit(bad ? 1 : 0) },
  }
}

export async function scratchNode({ name, from, copy, services }) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), `${name}-`)))
  const root = join(base, 'node')
  const [STATE, CALLS, bin, seen] = [join(base, 'pm2.json'), join(base, 'calls'), join(base, 'bin'), join(base, 'pm2-seen.mjs')]
  for (const f of copy) if (existsSync(join(from, f))) { mkdirSync(dirname(join(root, f)), { recursive: true }); cpSync(join(from, f), join(root, f), { recursive: true }) }

  put(seen, `import { appendFileSync, existsSync } from 'node:fs'
const said = process.argv.slice(2)
appendFileSync(${JSON.stringify(CALLS)}, said.join(' ') + '\\n')
if (process.env.PM2_SILENT) { console.log('[PM2] Spawning PM2 daemon with pm2_home=/x'); process.exit(1) }
if (said[0] === 'start' && existsSync(${JSON.stringify(join(base, 'pm2-refuses'))})) { console.error('[PM2][ERROR] it does not start'); process.exit(1) }
await import(${JSON.stringify(pathToFileURL(join(KIT, 'pm2-stub.mjs')).href)})
`)
  put(join(bin, 'pm2'), `#!/bin/sh\nexec "${process.execPath}" "${seen}" "$@"\n`); chmodSync(join(bin, 'pm2'), 0o755)
  put(join(bin, 'pm2.cmd'), `@"${process.execPath}" "${seen}" %*\r\n`)
  const env = {}
  for (const [k, v] of Object.entries(process.env)) if (!/^(GIT_|CLAUDECODE|NEXT_|__NEXT|FRACTERA_|PM2_|FAKE_|TZ_GIVEN)/.test(k)) env[k] = v
  Object.assign(env, { PATH: `${bin}${delimiter}${process.env.PATH}`, PM2_STUB_STATE: STATE })

  for (const s of services) s.port = await freePort()
  const core = await freePort()
  const entries = services.map(({ installed, passport, ...entry }) => { const { off, ...e } = entry; return off ? { ...e, off } : e })
  const dirOf = (s) => join(root, 'WEB4-ITEMS', s.kind, s.id)
  const kit = (...args) => {
    const r = spawnSync(process.execPath, [join(KIT, 'pm2-stub.mjs'), ...args], { cwd: root, env, encoding: 'utf8' })
    if (r.status !== 0) throw new Error(`the stand-in of pm2, ${args.join(' ')}: ${r.stderr}`)
    return r.stdout
  }
  const state = () => json(STATE)
  const killAll = () => { for (const a of Object.values(existsSync(STATE) ? state().apps : {})) if (a.pid) try { process.kill(a.pid) } catch { /* gone */ } }
  return {
    base, root, env, core, kit, killAll, state,
    at: { STATE, REGISTRY: join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), REFUSES: join(base, 'pm2-refuses') },
    portOf: (id) => services.find((s) => s.id === id).port,
    /** The files of the node as an installed one has them: the registry, the elements with their servers, the core's port. */
    lay() {
      put(join(root, 'logs', 'runtime.json'), { port: core, hostname: '127.0.0.1' })
      put(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), { services: entries })
      for (const s of services) {
        const dir = dirOf(s)
        put(join(dir, 'server.js'), 'require("node:http").createServer((q, r) => r.end(`awake ${q.url}`)).listen(Number(process.env.PORT), "127.0.0.1")\n')
        if (s.passport) put(join(dir, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), { id: s.id, name: s.id, ...s.passport })
        if (s.installed !== false) put(join(dir, '.install-stamp.json'), { port: s.port, start: { args: ['server.js'], cwd: dir } })
      }
    },
    /** name → status, as pm2 would list it. */
    table: () => Object.fromEntries(JSON.parse(kit('jlist')).map((a) => [a.name, a.pm2_env.status])),
    /** What the node's own code asked of pm2 since `from` (a number this very call returns as `at`). */
    calls(from = 0) { const all = text(CALLS); const list = all.slice(from).trim().split('\n').filter(Boolean); return Object.assign(list, { at: all.length }) },
    note: (line) => appendFileSync(CALLS, `${line}\n`),
    end() { killAll(); rmSync(base, { recursive: true, force: true }) },
  }
}
