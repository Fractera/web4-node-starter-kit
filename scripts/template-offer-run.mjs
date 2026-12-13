// THE PERSON'S «ОБНОВИТЬ» ON A BORN ELEMENT'S CARD (node step 962-4): `node scripts/template-offer-run.mjs <custom|native> <element id> <target>`,
// started detached by lib/web4-items/template-lag.cjs `go`. The workshop clone of the template is made or its tags fetched
// (`template clone`, no install), then `template offer` wakes the element's own agent with the merge task — the press is the person's
// explicit word for that work (law «no heavy work without the person's request»). The outcome goes into data/node/template-offers.json:
// `offered` (the core settles it when the element's commit stands) or `failed` with the reason. No model here.
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const lag = createRequire(import.meta.url)(join(ROOT, 'lib', 'web4-items', 'template-lag.cjs'))
const [kind, id, target] = process.argv.slice(2)
if (!['custom', 'native'].includes(kind) || !/^[a-z][a-z0-9-]{0,39}$/.test(id ?? '')) process.exit(2)

const run = (args) => spawnSync(process.execPath, [join(ROOT, 'scripts', 'template.mjs'), ...args], { cwd: ROOT, encoding: 'utf8', windowsHide: true, timeout: 300_000 })
const last = (r) => String(r.stdout || r.stderr || r.error?.message || '').trim().split('\n').pop()?.slice(0, 300) ?? ''

const clone = run(['clone', kind])
if (clone.status !== 0) { lag.mark(ROOT, id, { state: 'failed', reason: `clone: ${last(clone)}`, doneAt: new Date().toISOString() }); process.exit(1) }
const offer = run(['offer', kind, id])
const out = String(offer.stdout ?? '')
if (/===TEMPLATE_OFFERED===/.test(out)) lag.mark(ROOT, id, { state: 'offered', target, doneAt: new Date().toISOString() })
else if (/===TEMPLATE_OFFER_NONE===/.test(out)) lag.mark(ROOT, id, { state: 'none', doneAt: new Date().toISOString() })
else lag.mark(ROOT, id, { state: 'failed', reason: `offer: ${last(offer)}`, doneAt: new Date().toISOString() })
console.log(last(offer))
