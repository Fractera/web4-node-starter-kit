// `npm run node:check` — THE NODE'S LOOK AT ITSELF, READ-ONLY (node step 873-2): the core, sign-in, data and every element in words, then
// one marked line. `--json` — the look as data; `--expect <commit>` — the commit the core must run; `--root <folder>` — another node's
// folder. The same look decides after an update whether the node stays new or returns whole (`lib/deploy/node-check.cjs`). It starts,
// stops and writes nothing, so it may run at any moment, from a person, an agent or a test.
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const check = require('../lib/deploy/node-check.cjs')
const args = process.argv.slice(2)
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined }
const known = new Set(['--json', '--expect', '--root'])
const bad = args.filter((a, i) => a.startsWith('--') ? !known.has(a) : !['--expect', '--root'].includes(args[i - 1]))
if (bad.length) {
  console.error(`===NODE_CHECK_REFUSED=== неизвестные аргументы: ${bad.join(' ')} — есть только --json, --expect <коммит>, --root <папка узла>`)
  process.exit(2)
}
const root = resolve(opt('--root') ?? join(dirname(fileURLToPath(import.meta.url)), '..'))
const l = await check.look(root)
const v = check.verdict(null, l, { commit: opt('--expect') ?? null })
if (args.includes('--json')) console.log(JSON.stringify({ ...l, verdict: v }, null, 2))
else for (const line of check.words(l)) console.log(line)
const on = l.elements.filter((e) => !e.off)
const ok = on.filter((e) => check.answered(e)).length
const off = l.elements.length - on.length
console.log(v.ok
  ? `===NODE_CHECK_OK=== ядро${l.core.health.commit ? ` ${l.core.health.commit}` : ''} и ${ok} из ${on.length} включённых элементов отвечают; выключено: ${off}`
  : `===NODE_CHECK_FAILED=== ${v.failures.join('; ')}`)
process.exit(v.ok ? 0 : 1)
