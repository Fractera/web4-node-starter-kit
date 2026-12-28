// ЗАПУСК ОБНОВЛЕНИЯ УЗЛА ПО КНОПКЕ (узел, шаг 632-4): дверь `POST /api/node/update { action: "update" }` запускает этот файл через
// `scripts/spawn-free.mjs` — вне дерева процессов ядра; он пишет ход `scripts/node-update.mjs` в `logs/node-update.log` (у отсоединённого
// процесса вывода нет — тот же приём, что `scripts/core-deploy.mjs`) и ждёт его до конца: итог пишет сам `node-update.mjs`.
// 1032: he looks after what he started. An updater that was killed (−9, the system out of memory) has no last act of its own, and the core
// may never restart to notice it: the launcher outlives it, sees the state `running` with nobody alive behind it, and starts the return
// (update-cut.cjs takeOver — two tries over all the deaths of one update, then the end is written and said). He leaves with the update.
import { spawn } from 'node:child_process'
import { appendFileSync, mkdirSync, openSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const ROOT = process.cwd()
// loaded now: during the update the node's own files are another version's, or half of one
const cut = createRequire(import.meta.url)('../lib/deploy/update-cut.cjs')
mkdirSync(join(ROOT, 'logs'), { recursive: true })
const LOG = join(ROOT, 'logs', 'node-update.log')
const out = openSync(LOG, 'w')
// 642-3: сборка ядра внутри обновления отдаёт этот же журнал чтецу сборки (`lib/deploy/build-reader.cjs`), пока ядро остановлено.
const env = { ...process.env, FRACTERA_BUILD_LOG: LOG, FRACTERA_BUILD_WHAT: 'update' }
// 743-2: through stage 0 — the target's own updater does the update (`scripts/node-update-stage0.mjs`).
// 875: «Взять версию Fractera» — the door passes `--take-fractera`; it travels on as FRACTERA_TAKE_FRACTERA=1 (stage 0 is frozen, D43,
// and hands its environment to the target's updater)
if (process.argv.slice(2).includes('--take-fractera')) env.FRACTERA_TAKE_FRACTERA = '1'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const say = (l) => { try { appendFileSync(LOG, `${l}\n`) } catch { /* the state says it */ } }
// a computer that is going down kills everything within seconds: its next start takes the update over, so nothing is launched into that
const GRACE_MS = Number(process.env.FRACTERA_RUNNER_GRACE_MS) || 5000

async function lookAfter() {
  for (;;) {
    const s = cut.stateOf(ROOT)
    if (s?.state !== 'running') return
    if (cut.lives(s)) { await sleep(2000); continue }
    await sleep(GRACE_MS)
    const dead = cut.deadRun(ROOT)
    if (!dead) continue
    say(`\n🛑 обновление оборвалось на шаге «${dead.stage}»: его процесс остановлен снаружи — запускаю возврат`)
    if (!cut.takeOver(ROOT, dead, { from: 'runner', why: 'процесс остановлен снаружи', scripts: join(ROOT, 'scripts'), say }).launched) return
  }
}

const child = spawn(process.execPath, [join(ROOT, 'scripts', 'node-update-stage0.mjs')], { cwd: ROOT, env, stdio: ['ignore', out, out], windowsHide: true })
const code = await new Promise((done) => { child.on('exit', (c) => done(c ?? 1)); child.on('error', () => done(1)) })
try { await lookAfter() } catch (e) { say(`[update-run] ${e instanceof Error ? e.message : e}`) }
process.exit(code)
