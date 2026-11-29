// ЗАПУСК ВНЕ ДЕРЕВА ПРОЦЕССОВ ЯДРА (узел, шаг 337-1): `node scripts/spawn-free.mjs <скрипт> [аргументы…]`.
//
// 🛑 `detached` НЕ СПАСАЕТ ОТ pm2. Перезапуская ядро, pm2 убивает дерево по родителям (Windows — `taskkill /T`, Linux —
// группа и потомки); отсоединённый ребёнок ядра всё равно его потомок. ✗ 2026-09-29: пересборка ядра убила развёртывание
// mzjce через 51 с после старта. Лечение — двойной запуск: этот процесс порождает скрипт отсоединённым и сразу выходит, у
// скрипта не остаётся живого родителя, и дерево ядра до него больше не доходит (тот же приём, что `nohup … & exit`).

import { spawn } from 'node:child_process'
import { writeSync } from 'node:fs'

const [script, ...args] = process.argv.slice(2)
if (!script) process.exit(2)
// 873-3: `FRACTERA_SPAWN_FREE_PID=1` — the caller wants the pid of what it started (an update's recovery names it in the state at once);
// the started script never sees the mark
const { FRACTERA_SPAWN_FREE_PID: askPid, ...env } = process.env
const child = spawn(process.execPath, [script, ...args], { detached: true, windowsHide: true, stdio: 'ignore', cwd: process.cwd(), env })
child.unref()
if (askPid === '1' && child.pid) try { writeSync(1, String(child.pid)) } catch { /* the caller then reads no pid — the started script names itself */ }
process.exit(0)
