// 910-8: the return's last question to embeddings — a 401 is mended by the installer once, then asked again; anything else is left alone.
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { mendEmbeddings } from '../lib/deploy/embed-mend.mjs'
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` — ${JSON.stringify(got)}`}`); if (!ok) failed++ }
const root = mkdtempSync(join(tmpdir(), 'mend-'))
mkdirSync(join(root, 'WEB4-ITEMS-REGISTRY'), { recursive: true })
const reg = (ids) => writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: ids.map((id) => ({ id })) }))
const run = async (answers) => { const seq = [...answers]; let installs = 0; const r = await mendEmbeddings(root, { probe: async () => seq.shift() ?? seq.at(-1) ?? 0, install: () => { installs++; return 0 }, wait: async () => {} }); return { r, installs } }
reg(['embeddings', 'vectors'])
let x = await run([401, 200])
check('a 401 → the installer once, then 200 → mended', x.installs === 1 && x.r?.mended === true && x.r.after === 200, x)
x = await run([200])
check('negative control: embeddings takes the node key → nothing is touched', x.installs === 0 && x.r === null, x)
x = await run([503])
check('another failure (503, not a key) → left alone', x.installs === 0 && x.r === null, x)
x = await run([401, 401])
check('still 401 after the installer → said in red, not hidden', x.installs === 1 && x.r?.mended === false && /🔴/.test(x.r.line), x)
reg(['vectors'])
x = await run([401])
check('a node without embeddings → nothing', x.installs === 0 && x.r === null, x)
rmSync(root, { recursive: true, force: true })
console.log(failed ? `===EMBED_MEND_TEST_FAILED=== ${failed}` : '===EMBED_MEND_TEST_OK===')
process.exit(failed ? 1 : 0)
