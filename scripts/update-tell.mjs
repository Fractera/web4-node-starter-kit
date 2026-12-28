// THE LAST WORD OF AN UPDATE WHOSE RETURN COULD NOT END (node step 1032, part 1). `lib/deploy/update-cut.cjs` takeOver runs it once the return
// of a dead update has died twice, or could not be started: the state on the disk is `failed` already, nobody has told the person. It says
// it (the update's own message, lib/node/tg-build-notice.cjs), writes into the state that it did, and wakes the main agent as every failed
// update does. A process of its own, because the one that calls it is ending. Usage: node scripts/update-tell.mjs --root <the node>
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const at = process.argv.indexOf('--root')
const ROOT = at > 0 && process.argv[at + 1] ? process.argv[at + 1] : join(HERE, '..')
const STATE = join(ROOT, 'data', 'node', 'node-update.json')
const read = () => { try { return JSON.parse(readFileSync(STATE, 'utf8')) } catch { return null } }
const s = read()
if (s?.state !== 'failed' || s.told) process.exit(0)
const notice = createRequire(import.meta.url)('../lib/node/tg-build-notice.cjs')
const word = { kind: 'partial', stage: s.cut?.stage ?? s.stage, cut: true, what: notice.langOf(ROOT) === 'ru' ? 'сам возврат оборвался' : 'the return itself was cut', n: 0 }
const said = await Promise.race([notice.updateEnd(ROOT, word).catch(() => null), new Promise((r) => setTimeout(() => r(null), 60_000))])
const now = read()
if (now?.state === 'failed') writeFileSync(STATE, JSON.stringify({ ...now, told: said ? { text: said.text, count: said.told } : { text: notice.updateWords(notice.langOf(ROOT), word), count: 0 } }, null, 2) + '\n')
if (process.env.FRACTERA_NO_WAKE !== '1') spawnSync(process.execPath, [join(HERE, 'spawn-free.mjs'), join(HERE, 'agent-return.mjs'), '--update-stopped', 'failed', String(s.reason ?? '').slice(0, 600)], { cwd: ROOT, windowsHide: true, timeout: 20_000 })
process.exit(0)
