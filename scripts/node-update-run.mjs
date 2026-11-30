// ЗАПУСК ОБНОВЛЕНИЯ УЗЛА ПО КНОПКЕ (узел, шаг 632-4): дверь `POST /api/node/update { action: "update" }` запускает этот файл через
// `scripts/spawn-free.mjs` — вне дерева процессов ядра; он пишет ход `scripts/node-update.mjs` в `logs/node-update.log` (у отсоединённого
// процесса вывода нет — тот же приём, что `scripts/core-deploy.mjs`) и ждёт его до конца: итог пишет сам `node-update.mjs`.
import { spawn } from 'node:child_process'
import { mkdirSync, openSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = process.cwd()
mkdirSync(join(ROOT, 'logs'), { recursive: true })
const out = openSync(join(ROOT, 'logs', 'node-update.log'), 'w')
// 642-3: сборка ядра внутри обновления отдаёт этот же журнал чтецу сборки (`lib/deploy/build-reader.cjs`), пока ядро остановлено.
const env = { ...process.env, FRACTERA_BUILD_LOG: join(ROOT, 'logs', 'node-update.log'), FRACTERA_BUILD_WHAT: 'update' }
// 743-2: through stage 0 — the target's own updater does the update (`scripts/node-update-stage0.mjs`).
// 875: «Взять версию Fractera» — the door passes `--take-fractera`; it travels on as FRACTERA_TAKE_FRACTERA=1 (stage 0 is frozen, D43,
// and hands its environment to the target's updater)
if (process.argv.slice(2).includes('--take-fractera')) env.FRACTERA_TAKE_FRACTERA = '1'
const child = spawn(process.execPath, [join(ROOT, 'scripts', 'node-update-stage0.mjs')], { cwd: ROOT, env, stdio: ['ignore', out, out], windowsHide: true })
child.on('exit', (code) => process.exit(code ?? 1))
child.on('error', () => process.exit(1))
