// THE RUNNER OF THE CORE'S CHECKS (node step 1038-14). The list itself is scripts/prebuild.mjs; here is only how it is run:
//   · what writes files goes first, one after another, and the first red one stops everything: nothing after it is touched;
//   · the checks only read, so they stand side by side. One red beside the others runs once more alone: two of them may want one port;
//   · a green one is one line; a red one is printed whole at the end under «✗ <file>» (lib/deploy/install-check.cjs `innerOf` reads that), then
//     its cause as `===STEP_FAILED===`, which the build page, Telegram and an update already know how to say.
// Test: scripts/prebuild.test.mjs.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { availableParallelism } from 'node:os'
import { delimiter, join } from 'node:path'

const { failureOf } = createRequire(import.meta.url)('./install-check.cjs')

/** Half of the processors, four at most: on 8 cores six are no faster (a test starts processes of its own) and make their neighbours red. */
export const lanesHere = (cores = availableParallelism(), set = process.env.PREBUILD_LANES) => Number(set) || Math.max(1, Math.min(4, Math.floor(cores / 2)))

/** A check without an end must not hold a closed lid for good: the node is silent all that time. */
const LIMIT = Number(process.env.PREBUILD_LIMIT_MS) || 600_000

/** The file of a line: «--no-warnings scripts/a.test.mjs» → «scripts/a.test.mjs». */
export const fileOf = (line) => line.split(' ').find((w) => !w.startsWith('--')) ?? line

/** One check to its end. A child of its own that keeps the pipe open does not keep us: the end comes 2 s after its exit. */
function run(root, line, limit) {
  const at = Date.now()
  return new Promise((ok) => {
    let out = '', rc = 1, late
    const done = () => { clearTimeout(late); ok({ line, rc, out, ms: Date.now() - at }) }
    if (!existsSync(join(root, fileOf(line)))) { out = 'Error: it stands on the list and its file is gone'; return done() }
    // the programs of the folder's own packages, as npm gives them to a script; Windows spells the variable «Path»
    const key = Object.keys(process.env).find((k) => k.toUpperCase() === 'PATH') ?? 'PATH'
    const env = { ...process.env, [key]: `${join(root, 'node_modules', '.bin')}${delimiter}${process.env[key] ?? ''}` }
    const child = spawn(process.execPath, line.split(' '), { cwd: root, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    late = setTimeout(() => { out += `\nError: no end in ${Math.round(limit / 1000)} s\n`; child.kill('SIGKILL') }, limit)
    for (const s of [child.stdout, child.stderr]) { s.setEncoding('utf8'); s.on('data', (d) => { out += d }) }
    child.on('error', (e) => { out += `\n${e.message}\n`; done() })
    child.on('exit', (code) => { rc = code ?? 1; setTimeout(done, 2000).unref() })
    child.on('close', done)
  })
}

/**
 * The whole list. @param {{ root: string, writers: string[], checks: string[], lanes?: number, limit?: number, say?: (line: string) => void }} o
 * @returns {Promise<{ ok: boolean, red: { line: string, rc: number, out: string }[], ran: number, alone: string[] }>}
 */
export async function runAll({ root, writers, checks, lanes = lanesHere(), limit = LIMIT, say = console.log }) {
  const t0 = Date.now(), total = writers.length + checks.length, red = [], alone = []
  let ran = 0
  const told = (r) => { say(`· ${++ran}/${total} ${r.line} ${(r.ms / 1000).toFixed(1)} s${r.rc ? ' — red' : ''}`); return r }
  for (const line of writers) {
    const r = told(await run(root, line, limit))
    if (r.rc) { red.push(r); break }
  }
  if (!red.length) {
    const queue = [...checks], first = []
    await Promise.all(Array.from({ length: Math.max(1, lanes) }, async () => {
      for (let line; (line = queue.shift());) { const r = told(await run(root, line, limit)); if (r.rc) first.push(r) }
    }))
    for (const r of first) {
      const again = lanes > 1 ? await run(root, r.line, limit) : r // with one lane it had no neighbours
      if (again.rc) red.push(again)
      else { alone.push(r.line); say(`· ${r.line}: red beside the others, green alone`) }
    }
  }
  for (const r of red) say(`\n✗ ${r.line}\n${r.out.trim()}`)
  if (red.length) {
    const f = failureOf({ step: `node ${red[0].line}`, out: red[0].out })
    say(`\n===STEP_FAILED=== ${f.kind} · ${f.detail}${red.length > 1 ? ` (and ${red.length - 1} more: ${red.slice(1).map((r) => fileOf(r.line)).join(', ')})` : ''}`)
  }
  say(`${red.length ? '===PREBUILD_FAILED===' : '===PREBUILD_OK==='} ${ran - red.length} of ${total}, ${lanes} at a time, ${Math.round((Date.now() - t0) / 1000)} s`)
  return { ok: !red.length, red, ran, alone }
}
