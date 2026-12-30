// ОБНОВЛЕНИЕ УЗЛА ИЗ СИНХРОНИЗИРОВАННОГО ФОРКА (узел, шаг 632-3): `npm run node:update` — или кнопка «Обновить узел» полосы
// «версия устарела» (дверь `POST /api/node/update` запускает его через `scripts/spawn-free.mjs`: пересборка ядра останавливает само
// ядро, а этот процесс доживает до итога).
//
// 🎯 Владелец 2026-11-03: «синхронизацию я уже выполнил наверно было бы логично здесь поставить вторую кнопку запустить
// развёртывание?» — и «sync success, next steps will for you». В тот же час узел владельца обновлён руками (current-steps.md, план
// 632); этот скрипт — тот же порядок одной командой:
//   1. форк забирается (`git fetch origin`); нового нет — выход;
//   2. копия несохранённого — `logs/node-update/<время>/`: разница отслеживаемых файлов, состояние, реестр; добавленные и
//      неотслеживаемые файлы — АРХИВОМ (✗ 2026-11-03: копия `.tsx` в `logs/` сломала сборку ядра — ANTI-PATTERNS);
//   3. несохранённое разбирается ДО любой правки: копия файла форка (как в форке или его прежняя версия) и порождённое сборкой —
//      убирается; чья-то своя работа — ОТКАЗ со списком, и ничего не тронуто;
//   4. форк сливается, а шаги разработки узла остаются его собственными (`development-docs/development-steps/` — свежий проект:
//      планы и итоги стартера в узел не возвращаются, `current-steps.md` — узла);
//   5. реестр: закрепления и описания — форка, состояние узла (порты, выключения, рождённые элементы, тип узла) — узла; 720-2: и
//      свои записи узла в дереве git — настройки сайта (слияние по ключам), записи раздела 9 CLAUDE.md, свои шаги (`lib/deploy/node-records.cjs`);
//   6. зависимости, если `package.json` их сменил; сторожа сборки — ОТДЕЛЬНО, до остановки узла: упали — откат, узел как был;
//   7. элементы, которые узел уже знает, — на закрепления (`services-install`; второй проход — на случай сбоя сети);
//   8. сборка ядра с закрытой крышкой (упала — прежняя сборка возвращается сама), затем узел смотрит на себя;
//   9. 1032: новые элементы — после ядра, по одному (`lib/deploy/arrivals.cjs`): какой не встал, уходит один, узел остаётся новым и называет
//      его человеку; следующее обновление приносит его снова; база навыков — в граф (повтор безопасен).
// 873-2 (Roma 2026-11-29, Telegram 2121: «чтобы я в любой момент мог сделать обновление без безопасно»): место на диске — до любой правки;
// запись узла до первой правки (`before.json`: взгляд на ядро и элементы, их версии, сборки, окружение); копии, из которых он вернётся
// (сборка и зависимости ядра, прежние сборки и зависимости элементов), живут до проверки; после сборки узел проверяет себя без модели
// (`lib/deploy/node-check.cjs`). Любой сбой после сторожей — элемент, сборка ядра, проверка, исключение — возвращает ВЕСЬ узел к записи
// (`lib/deploy/node-return.cjs`), и тот же взгляд решает, вернулся ли он; данные не возвращаются никогда. Необратимое (снятые
// элементы, удаление копий) — только после проверки. Итог человеку — одно слово в Telegram без модели и тот же текст в панели.
// Ход — в стандартный вывод (дверь пишет его в `logs/node-update.log`), итог — `data/node/node-update.json`:
// state running → done | refused | failed, stage, summary | reason; 873-2: returned, check { failures, notes }, told { text, count }.
// 🛑 Только в форке (`logs/origin.json` verdict `fork`): у оригинала и у машины автора история своя.
// 743-2: the update is done by the version it updates to — `scripts/node-update-stage0.mjs` (frozen) fetches the fork and runs THIS file
// of the target from a throwaway worktree with `--root <node>`; the mark below tells stage 0 that this file knows that contract.
// @handoff v1
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, openSync, readFileSync, readdirSync, realpathSync, rmSync, rmdirSync, statSync, writeFileSync, writeSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { machineEnv } from '../lib/deploy/git-identity.mjs'
import { mendEmbeddings } from '../lib/deploy/embed-mend.mjs'

const require = createRequire(import.meta.url)
// 642-4: причина отказа простыми словами.
const { causeOf } = require('../lib/deploy/build-failure.cjs')
// 720-2: the node's records inside the core's git tree (the site settings, section 9 entries, its own steps) survive the merge.
const records = require('../lib/deploy/node-records.cjs')
// 873-2 (Roma 2026-11-29, Telegram 2121: «чтобы я в любой момент мог сделать обновление … безопасно»): the record before, the node's look at
// itself, the return of the whole node and the person's one word — loaded NOW, before a `git reset` could put older files under this run.
const check = require('../lib/deploy/node-check.cjs')
const ret = require('../lib/deploy/node-return.cjs')
const envWrite = require('../lib/env-file-write.cjs')
const paths = require('../lib/web4-items/paths.cjs')
const notice = require('../lib/node/tg-build-notice.cjs')
// 873-3: an update cut in the middle — found, decided and taken over (lib/deploy/update-cut.cjs); the lid and the agents of a return
const cut = require('../lib/deploy/update-cut.cjs')
const lid = require('../lib/deploy/quiet-build.cjs')
const agents = require('../lib/deploy/agent-return.cjs')
// 1032: the elements this node does not know yet come after its core, one at a time
const arr = require('../lib/deploy/arrivals.cjs')
const names = require('../lib/web4-items/name-file.cjs')
const power = require('../lib/web4-items/element-power.cjs')
const { nameOf: stepName } = require('../lib/deploy/install-check.cjs')
const { mergeRegistry } = require('../lib/deploy/update-registry.cjs')
// 743-2: `--root <node>` — the node this run updates (stage 0 runs the target's copy of this file from outside the node); without it,
// the node this file stands in. The modules loaded above come from this file's own tree — the target's — which is the point.
const ARGV = process.argv.slice(2)
const ROOT_AT = ARGV.indexOf('--root')
const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = ROOT_AT >= 0 && ARGV[ROOT_AT + 1] ? resolve(ARGV[ROOT_AT + 1]) : join(HERE, '..')
// 743-4: `--preflight` — only the verdict «will the merge pass?», nothing written, nothing touched, nobody woken.
const PREFLIGHT = ARGV.includes('--preflight')
// 875 (Roma 2248: «да по фигу на мой привет космос давай будем последняя версия Fractera»; the mock 2288, his «Да» 2292): `--take-fractera`
// — the core's files changed both here and in Fractera take Fractera's version: the node's edits of them are kept first as a patch in
// `data/node/own-edits/<time>/` (outside git, it survives), then one commit puts those files back to the merge base, and the update runs
// as always. A return resets the node to its HEAD before the update — the edits come back with it.
// It travels as `FRACTERA_TAKE_FRACTERA=1` (stage 0 is frozen, D43, and hands its whole environment to the target's updater); the flag
// itself is kept for a run by hand. Never with --preflight or --recover: those runs ignore it.
const TAKE = ARGV.includes('--take-fractera') || (process.env.FRACTERA_TAKE_FRACTERA === '1' && !ARGV.includes('--preflight') && !ARGV.includes('--recover'))
// 873-3: `--recover` — take over an update cut in the middle (its record, its stage) instead of updating; launched outside the core by
// lib/deploy/update-cut.cjs from a throwaway worktree of this version. The mark below tells the launcher this file knows that contract.
// @recover v1
const RECOVER = ARGV.includes('--recover')
const UPDATER = spawnSync('git', ['-C', HERE, 'rev-parse', '--short=8', 'HEAD'], { encoding: 'utf8', windowsHide: true }).stdout?.trim() || null
const IS_WIN = process.platform === 'win32'
const STATE = join(ROOT, 'data', 'node', 'node-update.json')
const REGISTRY_REL = 'WEB4-ITEMS-REGISTRY/web4-items.json'
const REGISTRY = join(ROOT, REGISTRY_REL)
const STEPS = 'development-docs/development-steps/'
// 666: файлы, которые у узла свои целиком (свежий проект, `scripts/fresh-project.mjs`): его текущие шаги и его отмены. ✗ 2026-11-06: строка,
// дописанная в `CANCELLED.md` оригинала, остановила обновление узла владельца конфликтом («слияние (development-docs/CANCELLED.md) не
// прошёл»), хотя закон самого файла — «It arrives in a new node with this node's own entries only».
const NODE_OWN = [`${STEPS}current-steps.md`, 'development-docs/CANCELLED.md']
const FORK = 'origin/main'
const GENERATED = /(^|\/)_list\.generated\.ts$/
const startedAt = new Date().toISOString()
const BACKUP = join(ROOT, 'logs', 'node-update', startedAt.replace(/[:.]/g, '-'))

// Родитель может быть сервером Next ядра: его метки в окружении заставили бы сборки не читать свой `.env.local` (ANTI-PATTERNS).
const env = { ...process.env }
for (const k of Object.keys(env)) if (/^(__NEXT|NEXT_|AGI_|WEB4_COMMIT)/.test(k) || ['PORT', 'HOSTNAME', 'NODE_ENV'].includes(k)) delete env[k]
// 743-1 (D38): the update's merge and commits are the machine's — signed by the machine on every node, whatever identity is
// configured (`lib/deploy/git-identity.mjs`). ✗ Without one the test server's update rolled back at the merge (2026-11-14).
Object.assign(env, machineEnv())

let current = 'check'
// 1032 (✗ fractera.ai, 2026-12-28: «Detected unsettled top-level await» in the middle of a return — the process ran out of anything to wait
// for and ended by itself, the state `running` for good): `signs` — the updater's own steps, counted by the watch below
let signs = 0
let say = (s) => { signs += 1; console.log(s) }
// 873-3: what a recovery of this run must know if it is cut (power, a kill) stays in every write of the state — `backup` (its folder),
// `modules` (`copied` once the copy of the core's node_modules is whole, before npm install; `none`), `child` (the pid of the child it
// waits for: while that child lives, nobody takes the update over — lib/deploy/update-cut.cjs); 1032: `files` (how far a return went —
// `givenBack` below), `at` (its last write), `arrivals` (the new elements, each with how far it came), `owed` (who did not come in last
// time: news again until it does)
const progress = {}
{ const owed = (() => { try { return JSON.parse(readFileSync(STATE, 'utf8')).owed } catch { return null } })(); if (owed?.length) progress.owed = owed }
const write = (s) => {
  if (PREFLIGHT) return
  signs += 1
  mkdirSync(dirname(STATE), { recursive: true })
  writeFileSync(STATE, JSON.stringify({ pid: process.pid, startedAt, stage: current, updater: UPDATER, at: new Date().toISOString(), ...progress, ...s }, null, 2) + '\n')
}
// 1032: THE END OF THIS PROCESS IS NEVER SILENT. The watch holds the process while the run goes on (nothing it waits for has to), and ends it
// after 15 minutes of a free loop with no step and no child — a wait nobody bounded. However the process ends with its state still
// `running` — that watch, an error nobody caught, a call to exit — its last act starts the return again outside itself (update-cut.cjs
// takeOver: two tries, then the end is written and said). A kill gives no last act: the launcher (node-update-run.mjs) looks after it.
const TICK = Number(process.env.FRACTERA_WATCH_MS) || 15_000 // shortened only by tests
const WATCH = { everyMs: TICK, ticks: Math.round(900_000 / TICK) }
let quiet = 0
let seen = -1
const watch = setInterval(() => {
  tellLong()
  quiet = signs === seen && !progress.child ? quiet + 1 : 0
  seen = signs
  if (quiet < WATCH.ticks) return
  say(`\n🛑 обновление ${Math.round(WATCH.everyMs * WATCH.ticks / 60_000)} минут не делает ни одного шага — процесс заканчивается, узел доводит возврат сам`)
  process.exit(14)
}, WATCH.everyMs)
if (PREFLIGHT) watch.unref()
process.on('exit', (code) => {
  if (PREFLIGHT) return
  try {
    const s = JSON.parse(readFileSync(STATE, 'utf8'))
    if (s.state !== 'running' || s.pid !== process.pid || s.startedAt !== startedAt) return
    say(`\n🛑 процесс обновления закончился сам на шаге «${s.stage}» (код ${code}) — узел доводит возврат другим процессом`)
    cut.takeOver(ROOT, { ...s, child: null }, { from: 'exit', why: `процесс закончился сам, код ${code}`, scripts: HERE, say })
  } catch (e) { say(`возврат не передан: ${e instanceof Error ? e.message : e}`) }
})
/** 1032: a wait with an end of its own — nothing the network does holds the end of an update; `null` when it did not come in time. */
function within(ms, work) {
  let timer
  return Promise.race([Promise.resolve().then(work), new Promise((r) => { timer = setTimeout(() => r(null), ms) })]).finally(() => clearTimeout(timer))
}
const stage = (name, words) => { current = name; write({ state: 'running' }); say(`\n── ${words}`) }
// 1032: A LONG STAGE SAYS WHERE IT STANDS (✗ fractera.ai, 2026-12-28: 82 minutes, not a word). From its tenth minute the person has one message,
// edited every two minutes (lib/node/tg-build-notice.cjs `still`): the stage, the element the installer works on, its step, the minutes.
const LONG = { fromMs: Number(process.env.FRACTERA_LONG_STAGE_MS) || 600_000, everyMs: process.env.FRACTERA_LONG_STAGE_MS ? TICK : 120_000 }
const inStage = { name: null, at: 0, said: 0, saying: null, over: false }
let returning = false
function tellLong() {
  const name = returning ? `return:${current}` : current
  if (inStage.name !== name) { Object.assign(inStage, { name, at: Date.now() }); return }
  const ms = Date.now() - inStage.at
  if (PREFLIGHT || inStage.over || inStage.saying || ms < LONG.fromMs || Date.now() - inStage.said < LONG.everyMs) return
  inStage.said = Date.now()
  inStage.saying = within(30_000, () => notice.still(ROOT, { stage: current, returning, min: Math.round(ms / 60_000), now: installNow() })).catch(() => null).finally(() => { inStage.saying = null })
}
/** What the installer does this minute (its own `nowAt`); null when it does not run. */
function installNow() {
  const n = readJson(join(ROOT, 'data', 'node', 'install-now.json'))
  if (!n?.id || !cut.alive(n.pid)) return null
  let called = n.id
  try { called = names.displayName(n.id, { root: ROOT }) || n.id } catch { /* the id is its name */ }
  return { name: called, what: n.what, step: stepName(n.step), min: Math.floor((Date.now() - Date.parse(n.since)) / 60_000), at: n.at, of: n.of }
}
/** Whoever speaks next (the core's build, the update's last word) waits for the word that is on its way: two messages would stay otherwise. */
const wordOut = () => (inStage.saying ? within(30_000, () => inStage.saying) : null)
// 719: обновление, кончившееся до сборки ядра, будит главного агента само (`agent-return.mjs --update-stopped`, вне дерева ядра);
// после начала сборки его будит ждун `serve.mjs rebuild` — второй раз не будим.
let building = false
function wakeIfStopped(state, why) {
  if (process.env.FRACTERA_NO_WAKE === '1') return
  const free = (...args) => spawnSync(process.execPath, [join(ROOT, 'scripts', 'spawn-free.mjs'), ...args], { cwd: ROOT, windowsHide: true })
  if (building) {
    // 1038-13: a build killed before its own end left nobody to wait for this word — the waiter is started here
    if (!agents.waiterAlive(ROOT)) free(join(ROOT, 'scripts', 'agent-return.mjs'), '--after-update', String(Date.parse(startedAt)))
    // the load rule rested while the update went on: the look it owed at the core's start comes now
    free(join(ROOT, 'scripts', 'load-rule.mjs'), '--settle', '60', '--why', 'update')
    return
  }
  spawnSync(process.execPath, [join(ROOT, 'scripts', 'spawn-free.mjs'), join(ROOT, 'scripts', 'agent-return.mjs'), '--update-stopped', state, String(why ?? '').slice(0, 600)], { cwd: ROOT, windowsHide: true })
}
function finish(state, extra = {}) {
  if (PREFLIGHT) {
    console.log(`===NODE_UPDATE_PREFLIGHT=== ${JSON.stringify({ ok: state === 'done', state, stage: current, updater: UPDATER, ...extra })}`)
    process.exit(0)
  }
  // 642-4: отказ — с причиной простыми словами по своему журналу (`FRACTERA_BUILD_LOG` — его ставит запуск по кнопке).
  if (state !== 'done' && process.env.FRACTERA_BUILD_LOG && !RECOVER && !extra.cause) {
    try { extra = { ...extra, cause: causeOf(readFileSync(process.env.FRACTERA_BUILD_LOG, 'utf8').split(/\r?\n/)) } } catch { /* журнала нет */ }
  }
  write({ state, ...extra, finishedAt: new Date().toISOString() })
  say(`===NODE_UPDATE_${state.toUpperCase()}=== ${extra.summary ?? extra.reason ?? ''}`)
  wakeIfStopped(state, extra.summary ?? extra.reason ?? '')
  dropOwnTree()
  process.exit(state === 'done' ? 0 : 1)
}
/** 873-3: a recovery runs from a throwaway worktree of its version (lib/deploy/update-cut.cjs `launch`) — removed at its end. */
function dropOwnTree() {
  const wt = resolve(HERE, '..')
  if (!RECOVER || !/[\\/]fractera-recover-[0-9a-f]{8}-\d+$/.test(wt)) return
  spawnSync('git', ['-C', ROOT, 'worktree', 'remove', '--force', wt], { windowsHide: true })
  try { rmSync(wt, { recursive: true, force: true }) } catch { /* the launcher of a next recovery removes it */ }
  spawnSync('git', ['-C', ROOT, 'worktree', 'prune'], { windowsHide: true })
}
function git(args, { raw = false } = {}) {
  const r = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8', windowsHide: true, env, maxBuffer: 512 * 1024 * 1024 })
  // ✗ Замерено на модели узла: обрезанный хвост вывода `git diff` портит патч (последняя строка контекста — пробел), и откат не
  // возвращал изменённые файлы. Разница берётся как есть (`raw`).
  return { ok: r.status === 0, out: raw ? (r.stdout ?? '') : (r.stdout ?? '').replace(/\s+$/, ''), err: (r.stderr ?? '').trim() }
}
// 873-2: past the record a failed git step returns the node (the stages below catch it) instead of ending with the node half changed
let before = null
const must = (r, what) => {
  if (r.ok) return r.out
  if (before) throw new Error(`${what}: ${r.err.slice(0, 300)}`)
  return finish('failed', { reason: `${what}: ${r.err.slice(0, 300)}` })
}
// 873-2: the waits of the look after a change (cold starts; the second look for crash loops) — named knobs, shortened only by tests
const SETTLE = { waitMs: Number(process.env.FRACTERA_CHECK_WAIT_MS) || 240_000, gapMs: Number(process.env.FRACTERA_CHECK_GAP_MS) || 30_000 }
/** The end with the person's one word (lib/node/tg-build-notice.cjs updateEnd): said first — the waiter of the agents reads it from the state. */
async function endWith(state, extra, word) {
  inStage.over = true
  await wordOut()
  let cause = null
  // 1032: `exact` — the word names the failed step itself; the log's tail after a whole return speaks of the return
  if (state !== 'done' && process.env.FRACTERA_BUILD_LOG && !RECOVER && !word.exact) { try { cause = causeOf(readFileSync(process.env.FRACTERA_BUILD_LOG, 'utf8').split(/\r?\n/)) } catch { /* no log */ } }
  let told = null
  try {
    const full = { ...word, cause: [word.cause, cause?.detail].filter(Boolean).join(' — ') }
    const t = await within(60_000, () => notice.updateEnd(ROOT, full))
    told = t ? { text: t.text, count: t.told } : { text: notice.updateWords(notice.langOf(ROOT), full), count: 0 } // Telegram did not answer: the panel has the words
  } catch { /* the panel still has the reason */ }
  // 877-2 (Roma 2316; measured 2026-11-30: fractera.ai's update stopped on a guard and no report was made — only a failed core BUILD
  // reported): every failed update is a report for Fractera's developer — queued, signed, cleaned, and shown to the person, who sends
  // it or not (877-3). Never on the creator's node; a refusal (the node's own edit, a deploy running) is no defect of the core.
  // 1032: a new element that did not come in is a defect of the release too, though the node itself is new
  const late = extra.late ?? []
  if ((state === 'failed' || late.length) && !RECOVER) {
    try {
      const cc = require('../lib/node/creator-channel.cjs')
      if (!require('../lib/agent-kit/system-part.cjs').knownOwner(ROOT)) {
        const { nodeFacts } = await import('./creator.mjs')
        const release = (() => { try { return JSON.parse(git(['show', `${FORK}:RELEASE.json`]).out).version } catch { return null } })()
        const out = cc.report(ROOT, state !== 'failed' ? {
          component: 'node-update', errorClass: 'element-not-installed', by: 'trigger',
          summary: late.map((a) => `the new element ${a.id}: ${a.detail}`).join('; ').slice(0, 400),
          expected: `${late.map((a) => `${a.id} ${a.version}`).join(', ')} installed and answering after the update to Fractera ${release ?? '?'}`,
          got: 'the node is updated and works without it; the next update brings it again',
        } : {
          component: 'node-update', errorClass: 'update-failed', by: 'trigger',
          summary: `${notice.stageWord('en', word.stage)}: ${[word.cause, cause?.detail].filter(Boolean).join(' — ')}`.slice(0, 400),
          expected: release ? `the node updated to Fractera ${release} and checked` : 'the node updated and checked',
          got: String(extra.reason ?? '').slice(0, 600),
        }, nodeFacts(ROOT))
        if (out.queued) await within(30_000, () => cc.toPerson(ROOT, out.queued))
      }
    } catch { /* the update's end never waits for the report */ }
  }
  finish(state, { ...extra, told })
}
const answering = (l) => (l?.elements ?? []).filter((e) => check.answered(e)).length
// 873-3: a child by `spawn`, its pid in the state while it runs — an updater killed alone leaves its child working, and a recovery must
// wait for it instead of returning the node under it. `OUT` — the update's own output (the door's log); a recovery's — its log file.
let OUT = 'inherit'
// 873-3: a recovery has no output of its own (spawn-free) — it appends to the update's log, after the cut run's lines
if (RECOVER) {
  try {
    mkdirSync(join(ROOT, 'logs'), { recursive: true })
    const fd = openSync(process.env.FRACTERA_BUILD_LOG || join(ROOT, 'logs', 'node-update.log'), 'a')
    OUT = ['ignore', fd, fd]
    say = (s) => { signs += 1; try { writeSync(fd, `${s}\n`) } catch { /* the state still says it */ } }
  } catch { /* no log — the state says everything */ }
}
function run(cmd, args, label) {
  say(`$ ${label}`)
  return new Promise((done) => {
    let child
    try { child = spawn(cmd, args, { cwd: ROOT, stdio: OUT, env, windowsHide: true, shell: IS_WIN && cmd.endsWith('.cmd') }) } catch { done(false); return }
    if (child.pid) { progress.child = child.pid; write({ state: 'running' }) }
    child.on('error', () => { delete progress.child; done(false) })
    child.on('close', (code) => { delete progress.child; write({ state: 'running' }); done(code === 0) })
  })
}
const npm = IS_WIN ? 'npm.cmd' : 'npm'
const node = (script, ...args) => [process.execPath, [join(ROOT, 'scripts', script), ...args]]
const readJson = (f) => { try { return JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, '')) } catch { return null } }
/** The registry as a commit holds it — the fork's, or the fork's at this node's last update. 1.3.46: never read from the folder after the
 * merge — that file may be this node's own list of its last commit, with what its person deleted since (lib/deploy/update-registry.cjs). */
const registryAt = (rev) => { try { return rev ? JSON.parse(git(['show', `${rev}:${REGISTRY_REL}`]).out.replace(/^﻿/, '')) : null } catch { return null } }

// ── 1032: THE INSTALLER, AND THE NEW ELEMENTS AFTER THE CORE ────────────────────────────────────────────────────────────────────────
const PASS = join(ROOT, 'data', 'node', 'install-report.json')
/**
 * A pass of the installer → null (every element came in), or its failures, each with its step. A second pass is for a broken network alone,
 * or for one that died without a word (✗ fractera.ai, 2026-12-28: a test that could only fail was built four times, nobody read its name).
 */
async function installPass(label, ...args) {
  const [cmd, list] = node('services-install.mjs', ...args, '--report', PASS)
  const pass = async (words) => {
    try { rmSync(PASS, { force: true }) } catch { /* none */ }
    return (await run(cmd, list, words)) ? null : readJson(PASS)?.failures ?? []
  }
  const bad = await pass(label)
  if (!bad?.every((f) => f.kind === 'network')) return bad
  return pass(`${label} (второй проход: ${bad.length ? 'оборвалась сеть' : 'первый оборвался без объяснения'})`)
}
/** The process of a new element and its door, within two minutes; one its passport keeps off stays off. → null, or what is wrong. */
async function turnOn(a) {
  const { id } = a.entry
  if (power.isOff((readJson(REGISTRY)?.services ?? []).find((s) => s.id === id))) { a.off = true; return null }
  const log = `logs/svc-${id}-err.log`
  const on = node('element-power.mjs', id, 'on')
  if (!(await run(on[0], on[1], `npm run power -- ${id} on`))) return { detail: 'процесс не запустился', log }
  for (const end = Date.now() + Math.min(SETTLE.waitMs, 120_000); ;) {
    const wrong = await check.newcomer(ROOT, id)
    if (!wrong.length) return null
    if (Date.now() > end) return { detail: wrong.join('; ').replace(`${id}: `, ''), log }
    await new Promise((r) => setTimeout(r, 2000))
  }
}
/** One that did not come in leaves alone: the node goes on without it, and the next update brings it again. */
function sendAway(a, { detail, log }) {
  Object.assign(a, { at: 'late', name: arr.nameOf(ROOT, a.entry), detail, ...(log ? { log } : {}) })
  try { arr.leave(ROOT, a, say) } catch (e) { say(`  ✗ ${a.entry.id}: убран не полностью (${e.message})`) }
  write({ state: 'running' })
  say(`  ✗ новый элемент «${a.name}» не встал: ${detail}${log ? ` (${log})` : ''} — узел остаётся без него`)
}
/** One new element: its entry, its install, its process, its door. A run cut here comes back to it; twice cut with the node, it is left out. */
async function arrive(a) {
  const { id, version, kind } = a.entry
  a.tries = (a.tries ?? 0) + 1
  a.folder ??= existsSync(paths.itemDirAt(ROOT, id, kind))
  a.at = 'coming'
  write({ state: 'running' })
  say(`\n  новый элемент ${id} ${version ?? ''}`)
  let bad = null
  try {
    const space = arr.room(ROOT)
    if (a.tries > 2) bad = { detail: 'его установка дважды обрывалась вместе с обновлением' }
    else if (!space.ok) bad = { detail: `мало места на диске: свободно ${space.freeMb} МБ, нужно ${space.needMb} МБ` }
    else {
      arr.enter(ROOT, a.entry)
      const failures = await installPass(`npm run services:install -- --only ${id}`, '--only', id)
      bad = failures ? failures[0] ?? { detail: 'установка оборвалась без объяснения' } : await turnOn(a)
    }
  } catch (e) { bad = { detail: e?.message ?? String(e) } }
  if (bad) return sendAway(a, bad)
  Object.assign(a, { at: 'in', name: arr.nameOf(ROOT, a.entry) })
  write({ state: 'running' })
  say(`  новый элемент «${a.name}» ${a.off ? 'поставлен, выключен своим паспортом' : 'поставлен и отвечает'}`)
}
/**
 * The new elements one at a time, the node working. Then who asks for their address takes it, a server gives them their names (nginx, the
 * certificate), the core draws its pages with them, and the whole node is looked at once more (`judge`): whoever spoils it leaves as well.
 * → { look: null when nothing came in, warnings }.
 */
async function bring(list, judge = null) {
  const warnings = []
  for (const a of list) if (a.at !== 'in' && a.at !== 'late') await arrive(a)
  const came = list.filter((a) => a.at === 'in')
  if (!came.length) return { look: null, warnings }
  const asking = arr.askers(ROOT, came.map((a) => a.entry.id))
  const tell = async () => {
    for (const id of asking) {
      const bad = await installPass(`npm run services:install -- --only ${id}`, '--only', id, '--keep-undeployed')
      if (bad) warnings.push(`элемент ${id} не взял адрес нового соседа: ${bad[0]?.detail ?? 'установка оборвалась без объяснения'}`)
    }
  }
  await tell()
  const edge = node('serve.mjs', 'edge')
  if (!(await run(edge[0], edge[1], 'npm run serve:edge'))) warnings.push('имена новых элементов на сервере не проверены: npm run serve:edge')
  await within(200_000, () => lid.redrawCore(ROOT, say))
  let look = judge ? await judge() : null
  if (look && !look.ok) {
    for (const l of look.failures) say(`  ✗ ${l}`)
    const own = (a) => look.failures.filter((l) => l.startsWith(`${a.entry.id}: `) || l.startsWith(`fractera-svc-${a.entry.id} `))
    const guilty = came.filter((a) => own(a).length)
    for (const a of guilty.length ? guilty : came) sendAway(a, { detail: guilty.length ? own(a).join('; ').replace(`${a.entry.id}: `, '') : `с ним узел отвечает хуже: ${look.failures.slice(0, 2).join('; ')}` })
    await tell()
    look = await judge()
    if (!look.ok) warnings.push(`после новых элементов не отвечают: ${look.failures.slice(0, 4).join('; ')}`)
  }
  return { look, warnings }
}
/** How the new elements ended, for the state, the summary and the person's word; `owed` — who is news again for the next update. */
function comings(list) {
  const late = (list ?? []).filter((a) => a.at === 'late').map((a) => ({ id: a.entry.id, name: a.name ?? a.entry.id, version: a.entry.version ?? '', detail: a.detail, ...(a.log ? { log: a.log } : {}) }))
  const arrived = (list ?? []).filter((a) => a.at === 'in').map((a) => ({ id: a.entry.id, name: a.name ?? a.entry.id, ...(a.off ? { off: true } : {}) }))
  delete progress.arrivals
  delete progress.owed
  return {
    out: { ...(arrived.length ? { arrived } : {}), ...(late.length ? { late, owed: late.map((a) => a.id) } : {}) },
    words: [arrived.length ? `новые элементы: ${arrived.map((a) => a.name).join(', ')}` : '', ...late.map((a) => `новый элемент «${a.name}» не встал: ${a.detail}${a.log ? ` (${a.log})` : ''}`)].filter(Boolean).map((l) => `; ${l}`).join(''),
  }
}

/** `git status --porcelain=v1 -z`: [{ code: 'XY', path }]; у переименования — новый путь. */
function statusEntries() {
  const raw = must(git(['status', '--porcelain=v1', '-z', '--untracked-files=all']), 'git status')
  const parts = raw.split('\0').filter((x) => x !== '')
  const out = []
  for (let i = 0; i < parts.length; i++) {
    const code = parts[i].slice(0, 2)
    out.push({ code, path: parts[i].slice(3) })
    if (code[0] === 'R' || code[0] === 'C') i += 1
  }
  return out
}

/** Содержимое файла узла — копия файла форка: как в форке сейчас или как в одной из его версий после HEAD (перенесённая руками). */
function copyOfFork(path) {
  const file = join(ROOT, path)
  if (!existsSync(file)) return !git(['cat-file', '-e', `${FORK}:${path}`]).ok // удалён и в форке
  const mine = git(['hash-object', '--', file]).out
  if (git(['rev-parse', '-q', '--verify', `${FORK}:${path}`]).out === mine) return true
  for (const c of git(['log', '--format=%H', `HEAD..${FORK}`, '--', path]).out.split('\n').filter(Boolean)) {
    if (git(['rev-parse', '-q', '--verify', `${c}:${path}`]).out === mine) return true
  }
  return false
}

// 716 (the owner 2026-11-10: «их не должно существовать как нативные элементы … сначала убери их»): an element of the node that the fork
// does not list stays — it is the node's own (born, root); a NATIVE one (`kind: core`) belongs to Fractera, so the fork dropping it
// retires it: it leaves the registry here and `scripts/element-retire.mjs` removes its process and folder in stage 7.
// ✗ Before 716 every missing entry stayed: removing Sections and Design from the fork would have kept them on every node as «own».
function retiredNatives(theirs, ours) {
  const forkIds = new Set((theirs?.services ?? []).map((s) => s.id))
  const { isRetired } = require('../lib/web4-items/retired-natives.cjs')
  return (ours?.services ?? []).filter((o) => o.kind === 'core' && !o.born && (!forkIds.has(o.id) || isRetired(o))).map((o) => o.id)
}

// ── 873-3: AN UPDATE CUT IN THE MIDDLE — TAKEN OVER ─────────────────────────────────────────────────────────────────────────────
// Roma, 2026-11-29 (Telegram 2121): «как это пофиксить чтобы я в любой момент мог сделать обновление без безопасно». A power cut or a kill
// left the update half done and nobody took it over. Now a run with `--recover` (lib/deploy/update-cut.cjs launches it at the core's start
// and from the agents' waiter) or the next press (before its own work) finds an update whose process died and decides by the stage it
// reached and by the disk (`cut.decide`): untouched — no record yet, nothing of the node changed · return — the whole node to the cut run's
// record (873-2's return, the lid closed around it) · verify — look again: passes → forward, fails → return · forward — what the update
// had left after its check. The record is the cut run's own (`logs/node-update/<its time>/`); the state keeps `cut` in every write, so a
// recovery cut in its turn is taken over from the same record. Data is never returned (873-2).
const WAYS = { untouched: 'до первой правки — узел не тронут', return: 'узел возвращается к записи до обновления', verify: 'узел смотрит на себя — проверка решит, вернуться или довести', forward: 'его проверка уже прошла — узел доводит обновление' }
const stageRu = (st) => notice.stageWord('ru', st)
/** The natives the cut update took off the registry (the registry before it, against the registry now). */
function retiredSince(oldReg) {
  const now = new Set((readJson(REGISTRY)?.services ?? []).map((s) => s.id))
  return (oldReg?.services ?? []).filter((s) => s.kind === 'core' && !s.born && !now.has(s.id)).map((s) => s.id)
}
/** The env copies `recordBefore` writes into each element's data folder — a record cut in the middle leaves some. */
function dropEnvCopies() {
  let ids = []
  try { ids = readdirSync(join(ROOT, 'data', 'services')) } catch { return }
  for (const id of ids) try { rmSync(join(ROOT, 'data', 'services', id, 'update-before'), { recursive: true, force: true }) } catch { /* the next record overwrites it */ }
}

/** Take over the dead run `dead`. A recovery (`--recover`) always ends here; the next press (`prelude`) gets `{ returned, failures, cut }` back. */
async function recoverCut(dead, { prelude = false } = {}) {
  const c = cut.cutOf(dead)
  const dir = join(ROOT, c.backup)
  progress.cut = c
  if (c.owed?.length) progress.owed = c.owed
  // who took it over: the core's start, the agents' waiter (the launcher's claim says), the next press, or a hand
  progress.from = dead.from ?? (prelude ? 'press' : 'hand')
  if (dead.tries) progress.tries = dead.tries
  current = 'recover'
  write({ state: 'running' })
  const disk = cut.diskOf(ROOT, c)
  let way = cut.decide(c.stage, disk)
  say(`\n── возврат после обрыва: обновление ${c.startedAt} оборвалось на шаге «${stageRu(c.stage)}» (процесс ${c.pid ?? '?'} не жив) — ${WAYS[way]}`)
  const locks = cut.staleLocks(ROOT)
  if (locks.length) say(`  замки git, оставленные оборванным обновлением, сняты: ${locks.join(', ')}`)
  const temp = cut.dropTemp(ROOT)
  if (temp.length) say(`  временные копии оборванного обновления убраны: ${temp.join(', ')}`)
  if (way === 'untouched') {
    dropEnvCopies()
    if (prelude) return { returned: true, failures: [], cut: c }
    return endCut('untouched', c, { returned: true, recovered: 'untouched' })
  }
  const rec = disk.before
  const oldReg = readJson(join(dir, 'web4-items.json'))
  const retired = retiredSince(oldReg)
  // 1032: a run that died after its files were back is judged by the node, not by its record — maybe hours have passed
  const healed = await healedNode(c, rec, disk, dir)
  if (healed?.ok) {
    say('узел с тех пор исправлен и отвечает — возвращать нечего: код прежний, ядро и элементы отвечают, сделанное после обрыва остаётся')
    try { ret.dropCopies(ROOT, { before: rec, keptFile: join(dir, 'kept.jsonl'), say }) } catch (e) { say(`  копии оборванного обновления удалены не все: ${e.message}`) }
    dropEnvCopies()
    if (prelude) return { returned: true, healed: true, failures: [], cut: c }
    return endCut('healed', c, { returned: true, recovered: 'healed', n: answering(healed.look) })
  }
  for (const l of healed?.failures ?? []) say(`  ✗ ${l}`)
  if (way === 'verify') {
    const look = await check.settle(ROOT, rec.look, { commit: git(['rev-parse', '--short', 'HEAD']).out, builtAfter: c.startedAt, allowGone: retired, ...SETTLE })
    for (const l of look.failures) say(`  ✗ ${l}`)
    say(look.ok ? 'проверка прошла — узел доводит обновление' : 'проверка не прошла — узел возвращается к записи до обновления')
    if (look.ok) return forwardCut(c, rec, { from: 'arrivals', retired, look, prelude })
    way = 'return'
  }
  if (way === 'forward') return forwardCut(c, rec, { from: c.stage, retired, prelude })
  return returnCut(c, rec, dir, oldReg, { prelude, broken: healed })
}

/**
 * 1032 (fractera.ai, 2026-12-28: the return had given everything back and died at its last look; its agent mended the node by hand — ports,
 * switches, elements born since — and the next update would have rolled the registry back to the record of the morning). When the dead run
 * had already given the code and the registry back, they are the node's own again and are never returned a second time; what is left of its
 * return is read from the disk and asked of the node.
 * → null (the files are not back: a return as always) | { ok: true, look } — nothing is left and everything the record knew answers |
 *   { ok: false, failures, look, gone, core, ids } — the core's build and dependencies, the elements that are still to be returned.
 */
async function healedNode(c, rec, disk, dir) {
  if (!rec || cut.ORDER.indexOf(c.stage) < cut.ORDER.indexOf('registry') || disk.lidClosed || disk.itemsAside) return null
  if (git(['rev-parse', 'HEAD']).out !== rec.head || git(['rev-parse', '-q', '--verify', 'MERGE_HEAD']).ok) return null
  if (!c.files) {
    // a run of an older version did not say it: `git reset` leaves the committed registry, the return writes the node's own after it
    const [now, kept, head] = [readFileSafe(REGISTRY), readFileSafe(join(dir, 'web4-items.json')), git(['show', `HEAD:${REGISTRY_REL}`], { raw: true }).out]
    if (kept !== null && kept !== head && now === head) return null
  }
  const died = Date.parse(c.lastAt ?? '') // whatever was written after it is somebody's work, never the dead run's
  const newer = (f) => { try { return statSync(f).mtimeMs > died } catch { return false } }
  const services = readJson(REGISTRY)?.services ?? []
  const at = new Map(services.map((s) => [s.id, paths.itemDirAt(ROOT, s.id, s.kind)]))
  const gone = rec.look.elements.map((e) => e.id).filter((id) => !at.has(id))
  const left = c.files === 'all' ? [] : rec.elements.filter((b) => {
    const now = at.get(b.id)
    if (!now || b.stamp === null || resolve(ROOT, b.dir) !== resolve(now)) return false // gone, never installed, or moved to another address since
    const stamp = join(now, '.install-stamp.json')
    return readFileSafe(stamp) !== b.stamp && !newer(stamp)
  }).map((b) => b.id)
  const mods = c.files === 'all' ? false : modulesOf(c)
  const coreLeft = (mods === true && existsSync(ret.modulesCopy(ROOT))) || (mods === 'none' && existsSync(join(ROOT, 'node_modules')))
    || (!!rec.coreBuildId && disk.buildId !== rec.coreBuildId && !newer(join(ROOT, '.next', 'BUILD_ID')))
  // a return of an older version started elements with the core's marks: they answer 200 and work without their own keys
  try { ret.cleanMarked(ROOT, say) } catch (e) { say(`  ✗ окружение элементов не проверено: ${e.message}`) }
  say(`код и реестр уже вернулись до обрыва${left.length || coreLeft ? `; остались: ${[coreLeft ? 'ядро' : '', ...left].filter(Boolean).join(', ')}` : ' — спрашиваю сам узел, отвечает ли он'}`)
  const l = await check.settle(ROOT, rec.look, { allowGone: gone, knownOnly: true, waitMs: left.length || coreLeft ? 0 : Math.min(SETTLE.waitMs, 20_000), gapMs: Math.min(SETTLE.gapMs, 3_000) })
  // the build that answers: the record's, or one made by a hand after the run died — never the one the dead run built
  const [was, now] = [rec.look.core.health.builtAt, l.after.core.health.builtAt]
  const foreign = !!was && !!now && now !== was && !(Date.parse(now) > died)
  if (l.ok && !foreign && !left.length && !coreLeft && c.files !== 'back') return { ok: true, look: l.after }
  const known = new Map(rec.look.elements.map((e) => [e.id, e]))
  return {
    ok: false, look: l.after, gone,
    failures: [...l.failures, ...(foreign ? ['ядро работает на сборке оборванного обновления'] : [])],
    core: coreLeft || foreign || (rec.look.core.health.ok && !l.after.core.health.ok) || (rec.look.core.page.ok && !l.after.core.page.ok),
    ids: new Set([...left, ...l.after.elements.filter((e) => !e.off && known.has(e.id) && check.answered(known.get(e.id)) && !check.answered(e)).map((e) => e.id)]),
  }
}
/** The copy of the core's node_modules this run made: true, 'none' (there were none before it), or false. A run of 873-2 did not say: its
 * copy is taken when it was made after the run began and the run was past npm install. */
function modulesOf(c) {
  if (c.modules === 'copied') return true
  if (c.modules === 'none') return 'none'
  let madeAfter = false
  try { madeAfter = statSync(ret.modulesCopy(ROOT)).mtimeMs >= Date.parse(c.startedAt ?? '') } catch { /* no copy */ }
  return cut.ORDER.indexOf(c.stage) > cut.ORDER.indexOf('deps') && madeAfter
}

/** The whole node back to the cut run's record. */
async function returnCut(c, rec, dir, oldReg, { prelude, broken = null }) {
  // the elements' folder first: a cut core build moved it aside, and the return works inside it
  if (lid.itemsBack(ROOT, say)) say('  папка элементов вернулась в ядро (её вынесла оборванная сборка)')
  // who works now, kept beside whom the cut build had stopped — the lid stops them, the waiter brings them back (endCut)
  if (process.env.FRACTERA_NO_WAKE !== '1') try { await within(60_000, () => agents.noteBefore(ROOT, 'update', say, { keep: true })) } catch { /* nobody to bring back */ }
  const disk = cut.diskOf(ROOT, c)
  const known = new Set((oldReg?.services ?? []).map((s) => s.id))
  // 1032: the files are back already (`broken`) — the registry is the node's own of today, whoever is new in it stays, and only what does not
  // answer is given back: the core's build when the core is silent, an element when that element is
  const newIds = broken ? [] : (readJson(REGISTRY)?.services ?? []).map((s) => s.id).filter((id) => !known.has(id))
  // the core's build moved only from the core build on; its copy is taken only when it is this update's (update-cut.cjs diskOf)
  const buildTouched = cut.ORDER.indexOf(c.stage) >= cut.ORDER.indexOf('core') || c.stage === 'check'
  const modules = modulesOf(c) // the copy of the core's node_modules only when the cut run said it was whole
  sendBack(c.arrivals)
  const r = await ret.returnAll(ROOT, {
    before: rec, keptFile: join(dir, 'kept.jsonl'),
    filesBack: broken ? () => {} : () => { ret.filesBack(ROOT, dir, rec, { git, say }); givenBack('back') },
    back: () => givenBack('all'),
    newIds, lid: broken ? broken.core : true, coreBuilt: (!broken || broken.core) && buildTouched && disk.copyIsThis, modules: !broken || broken.core ? modules : false,
    ...(broken ? { only: broken.ids, judge: { builtAt: null, allowGone: broken.gone, knownOnly: true } } : {}),
    say, settle: SETTLE,
  })
  for (const l of r.failures) say(`  ✗ ${l}`)
  for (const l of r.notes) say(`  · ${l}`)
  say(r.returned ? `узел вернулся как был и проверил себя: ядро и ${answering(r.look)} элементов отвечают как до обновления` : '🔴 узел вернулся НЕ полностью — строки выше')
  if (prelude) return { returned: r.returned, failures: r.failures, cut: c, look: r.look }
  return endCut(r.returned ? 'returned' : 'partial', c, { returned: r.returned, check: { failures: r.failures, notes: r.notes }, moved: r.moved, recovered: 'return', n: answering(r.look), what: r.failures.join('; ') })
}

/** 1032: before the node returns whole, the new elements that came in with this update (or were coming) leave it, their folders too. */
function sendBack(list) {
  for (const a of list ?? []) if (a.at === 'in' || a.at === 'coming') try { arr.leave(ROOT, a, say) } catch (e) { say(`  ✗ ${a.entry.id}: ${e.message}`) }
}

/** What the update had left after its check: the new elements, the catalog and the retired natives (from `after`), the skills, the copies. */
async function forwardCut(c, rec, { from, retired, look = null, prelude }) {
  const at = cut.ORDER.indexOf(from)
  const warnings = []
  const head = git(['rev-parse', '--short', 'HEAD']).out
  if (at <= cut.ORDER.indexOf('arrivals') && c.arrivals?.some((a) => a.at === 'waiting' || a.at === 'coming')) {
    const b = await bring(c.arrivals, () => check.settle(ROOT, rec?.look ?? null, { commit: head, allowGone: retired, ...SETTLE }))
    look = b.look ?? look
    warnings.push(...b.warnings)
  }
  if (at <= cut.ORDER.indexOf('after')) {
    await within(300_000, () => require('../lib/web4-items/catalog-notify.cjs').notifyCatalog('update', ROOT, { waitAll: true }))
    if (retired.length) {
      const r = node('element-retire.mjs', ...retired)
      if (!(await run(r[0], r[1], `npm run element:retire -- ${retired.join(' ')}`))) warnings.push(`снятые элементы ${retired.join(', ')} убраны не полностью — npm run element:retire -- ${retired.join(' ')}`)
    }
  }
  if (at <= cut.ORDER.indexOf('skills')) {
    if (!(await run(npm, ['run', 'skills-base'], 'npm run skills-base'))) warnings.push('база навыков не загрузилась: npm run skills-base')
    if (!(await run(npm, ['run', 'skills-catalog'], 'npm run skills-catalog'))) warnings.push('каталог навыков не загрузился: npm run skills-catalog')
  }
  try { ret.dropCopies(ROOT, { before: rec, keptFile: join(ROOT, c.backup, 'kept.jsonl'), say }) } catch (e) { warnings.push(`копии обновления удалены не все: ${e.message}`) }
  // the look for the word — the check had passed before the cut; what does not answer now is said, the update is not undone for it
  const seen = look ?? await check.settle(ROOT, rec?.look ?? null, { commit: head, allowGone: retired, ...SETTLE })
  if (!seen.ok) warnings.push(`после обрыва не отвечают: ${seen.failures.slice(0, 4).join('; ')}`)
  const [oldHead, target] = (readFileSafe(join(ROOT, c.backup, 'head.txt')) ?? '').split('\n').map((l) => l.trim())
  const changes = Number(git(['rev-list', '--count', `${oldHead}..${target}`]).out) || 0
  if (prelude) say(`предыдущее обновление оборвалось после своей проверки — узел довёл его: ядро ${head}`)
  const news = comings(c.arrivals)
  return endCut('finished', c, { summary: `обновление оборвалось на шаге «${stageRu(c.stage)}» и доведено узлом: ${changes} изменений форка, ядро ${head}, проверено${news.words}${warnings.length ? `; ${warnings.join('; ')}` : ''}`, changes, head, warnings, recovered: 'forward', n: answering(seen.after), ...news.out })
}
const readFileSafe = (f) => { try { return readFileSync(f, 'utf8') } catch { return null } }

/** The agents' waiter for this run's end: it brings back whom the lid stopped; nobody worked — it wakes the main agent on a failure (839-5). */
function spawnWaiter() {
  building = true // the agents come back through the waiter, never through «update-stopped»
  if (process.env.FRACTERA_NO_WAKE !== '1') spawnSync(process.execPath, [join(ROOT, 'scripts', 'spawn-free.mjs'), join(ROOT, 'scripts', 'agent-return.mjs'), '--after-update', String(Date.parse(startedAt))], { cwd: ROOT, windowsHide: true })
}

/** The end of a recovery: the person's one word (the cut build's message takes it), the state, the agents through the waiter. */
async function endCut(kind, c, x) {
  current = c.stage
  spawnWaiter()
  const where = stageRu(c.stage)
  const { n = 0, what = '', changes = 0, head = '', ...rest } = x
  if (kind === 'finished') return endWith('done', { ...rest, changes, head, cut: c }, { kind: 'finished', stage: c.stage, changes, head, n, arrived: rest.arrived, late: rest.late })
  const reason = kind === 'untouched'
    ? `обновление оборвалось на шаге «${where}» (компьютер выключился или процесс остановили) ещё до первой правки — узел не тронут; повторить можно в любой момент`
    : kind === 'healed'
      ? `обновление оборвалось на шаге «${where}»; узел стоит на прежней версии и отвечает — возвращать было нечего; повторить можно в любой момент; журнал — logs/node-update.log`
    : kind === 'returned'
      ? `обновление оборвалось на шаге «${where}» (компьютер выключился или процесс остановили) — узел вернулся как был и проверил себя (ядро, вход, данные, элементы); повторить можно в любой момент; журнал — logs/node-update.log`
      : `обновление оборвалось на шаге «${where}», и узел вернулся не полностью: ${what}; журнал — logs/node-update.log`
  return endWith('failed', { ...rest, reason, cut: c }, { kind: kind === 'healed' ? 'returned' : kind, stage: c.stage, cut: true, what, n })
}

// 707-3: два неправильных запуска — отказ ДО любой правки и без записи итога. ✗ Узел владельца 2026-11-09: `npm run node:update -- --help`
// начал настоящее обновление (аргументов скрипт не читал), а минуту спустя главный агент запустил его своим фоновым ребёнком — крышка
// сборки убила ядро, агента и само обновление посреди сборки, и никто не записал конец. Агент Claude Code несёт `CLAUDECODE=1`; правильный
// запуск (`scripts/node-update-run.mjs` через `spawn-free`, кнопка узла) ставит `FRACTERA_BUILD_LOG`.
const UNKNOWN = ARGV.filter((a, i) => a !== '--root' && a !== '--preflight' && a !== '--recover' && a !== '--take-fractera' && (ROOT_AT < 0 || i !== ROOT_AT + 1))
if (UNKNOWN.length || (ROOT_AT >= 0 && !/^[^-]/.test(ARGV[ROOT_AT + 1] ?? '')) || [RECOVER, PREFLIGHT, ARGV.includes('--take-fractera')].filter(Boolean).length > 1) {
  console.error(`===NODE_UPDATE_REFUSED=== неизвестные аргументы: ${ARGV.join(' ')} — у обновления узла есть только --root <папка узла>, --preflight, --recover и --take-fractera (по одному); ничего не тронуто`)
  process.exit(2)
}
if (process.env.CLAUDECODE && !process.env.FRACTERA_BUILD_LOG) {
  console.error('===NODE_UPDATE_REFUSED=== запуск из сессии агента: сборка ядра остановит ядро, а с ним агента и это обновление. Запускать вне своего дерева: node scripts/spawn-free.mjs scripts/node-update-run.mjs (ход — logs/node-update.log); ничего не тронуто')
  process.exit(2)
}

// 873-3: a recovery — the claim its launcher wrote (or a dead run found by hand); nothing cut → it leaves, writing nothing
if (RECOVER) {
  const st = readJson(STATE)
  const claim = st?.state === 'running' && st.stage === 'recover' && st.cut && (!st.pid || st.pid === process.pid || !cut.alive(st.pid)) ? st : null
  const dead = claim ?? cut.deadRun(ROOT)
  if (!dead) { say('возврат после обрыва: оборванного обновления нет — возвращать нечего'); dropOwnTree(); process.exit(0) }
  building = true
  try { await recoverCut(dead) } catch (e) {
    say(`\n🛑 возврат после обрыва прервался ошибкой: ${e?.stack ?? e}`)
    current = cut.cutOf(dead).stage ?? 'recover'
    spawnWaiter()
    finish('failed', { reason: `возврат после обрыва прервался ошибкой: ${e?.message ?? e} — журнал logs/node-update.log`, returned: false, cut: cut.cutOf(dead) })
  }
  // every way of recoverCut ends the process (endCut → finish); this line is never reached — and never falls into an update
  process.exit(1)
}
// 873-3: one update at a time — an update or a recovery that lives refuses this one (the door refuses a press too; the command line did
// not); a dead one is noted BEFORE this run's first write and taken over below, before the merge
const live = PREFLIGHT ? null : cut.busy(ROOT)
if (live) {
  console.error(`===NODE_UPDATE_REFUSED=== ${live.stage === 'recover' ? 'узел возвращается после оборванного обновления' : `идёт другое обновление (этап «${live.stage}»)`} — повторите, когда оно закончится; ничего не тронуто`)
  process.exit(2)
}
const deadAtStart = PREFLIGHT ? null : cut.deadRun(ROOT)

// ── 1. проверка и форк ──────────────────────────────────────────────────────────────────────────────────────────────────────
stage('check', 'проверка')
say(`обновляет: ${resolve(HERE, '..') === resolve(ROOT) ? 'сам узел' : `версия ${UPDATER} (из временной копии — stage 0)`}`)
const origin = readJson(join(ROOT, 'logs', 'origin.json'))
if (origin?.verdict !== 'fork') finish('refused', { reason: `это не форк (${origin?.verdict ?? 'проверки форка не было'}) — история этой копии своя, её обновляют git` })
if (require('../lib/deploy/deploy-lock.cjs').isRunning()) finish('refused', { reason: 'идёт развёртывание элемента — повторите, когда оно закончится' })
// 839-14 (the owner, Telegram 1085: «нужен какой-то сторож»): a birth builds its element's folder — the update's step «элементы» would
// build the same one (✗ 2026-11-23 00:37–00:39 on the server: jkz0e BIRTH_FAILED). The update waits for the birth (lib/deploy/node-busy.cjs).
{
  const birth = require('../lib/deploy/node-busy.cjs').birthRunning(ROOT)
  if (birth) {
    let name = birth.id
    try { name = require('../lib/web4-items/name-file.cjs').ownName(birth.id, ROOT) || birth.id } catch { /* the id is its name */ }
    finish('refused', { reason: `рождается элемент «${name}» — повторите обновление, когда рождение закончится` })
  }
}
// 873-3: the update before this one was cut (power, a kill) and nobody took it over — it is, now: untouched or returned, this update goes on
if (deadAtStart) {
  const r = await recoverCut(deadAtStart, { prelude: true })
  delete progress.cut
  delete progress.from
  current = 'check'
  if (!r.returned) {
    await endWith('failed', { reason: `предыдущее обновление оборвалось, и узел вернулся не полностью: ${r.failures.join('; ')} — журнал logs/node-update.log`, returned: false, cut: r.cut },
      { kind: 'partial', stage: r.cut.stage, cut: true, what: r.failures.join('; '), n: answering(r.look) })
  }
  say(r.healed ? 'предыдущее обновление оборвалось, узел уже был в порядке; это обновление идёт дальше' : 'предыдущее обновление оборвалось — узел вернулся как был; это обновление идёт дальше')
  // the return closed the lid: whom it stopped (and whom the cut build had stopped) come back now — this update's build notes them again
  if (r.look && process.env.FRACTERA_NO_WAKE !== '1') {
    try { await within(120_000, () => agents.wakeAfter(ROOT, 'the node update before this one was cut in the middle (a power cut or a kill); the node returned whole to the version before it and checked itself, and the new update the person pressed goes on now')) } catch { /* the record stays for the core's next start */ }
  }
}
if (git(['rev-parse', '-q', '--verify', 'MERGE_HEAD']).ok) finish('refused', { reason: 'в папке узла не закончено слияние git — сначала его нужно закончить или отменить' })
const oldHead = must(git(['rev-parse', 'HEAD']), 'git rev-parse HEAD')

stage('fetch', 'забираю форк')
must(git(['fetch', '--quiet', 'origin']), 'git fetch origin (сеть или доступ к форку)')
const forkCommits = must(git(['rev-list', `HEAD..${FORK}`]), 'git rev-list').split('\n').filter(Boolean)
if (forkCommits.length === 0) {
  // 1032: an element that did not come in with the last update is asked for again by the next press, though the fork brought nothing else
  const [theirs, ours] = [registryAt(FORK), readJson(REGISTRY)]
  const news = theirs && !PREFLIGHT ? arr.split(mergeRegistry(theirs, ours, [], theirs, progress.owed), ours).news : []
  if (!news.length) finish('done', { summary: 'узел уже на версии форка — обновлять нечего', changes: 0 })
  progress.arrivals = news.map((entry) => ({ entry, at: 'waiting' }))
  stage('arrivals', `узел уже на версии форка, но элементов не хватает: ${news.map((s) => s.id).join(', ')}`)
  const was = await check.record(ROOT, { gapMs: Math.min(SETTLE.gapMs, 10_000) })
  const b = await bring(progress.arrivals, () => check.settle(ROOT, was, SETTLE))
  const { out, words } = comings(progress.arrivals)
  const head = git(['rev-parse', '--short', 'HEAD']).out
  await endWith('done', { summary: `узел уже на версии форка, ядро ${head}${words}${b.warnings.length ? `; ${b.warnings.join('; ')}` : ''}`, changes: 0, head, warnings: b.warnings, ...out }, { kind: 'arrived', head, n: answering(b.look?.after ?? was), ...out })
}
say(`в форке нового: ${forkCommits.length}`)

// ── 1½. предпроверка — пробное слияние во временной копии, ДО копии несохранённого и любой правки (743-4) ─────────────────────────
// ✗ До 743 столкновение своего коммита узла с форком выяснялось на шаге слияния — после копии и разбора, и кончалось откатом. Замер
// 2026-11-14 (`new-steps/743/probes/dry-merge.sh`): копия HEAD вне проекта, слияние там, вердикт, копия убрана — 2,2 с, узел не тронут.
// git 2.37 (Apple) не знает `merge-tree --write-tree` (нужен 2.38), поэтому копия, а не дерево в памяти.
function dryMerge() {
  const prefix = join(realpathSync(tmpdir()), 'fractera-dry-')
  const alive = (pid) => { try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' } }
  for (const line of git(['worktree', 'list', '--porcelain']).out.split('\n')) {
    const p = line.startsWith('worktree ') ? resolve(line.slice(9).trim()) : ''
    const pid = Number(/-(\d+)$/.exec(p)?.[1])
    if (p.startsWith(prefix) && pid && !alive(pid)) { git(['worktree', 'remove', '--force', p]); rmSync(p, { recursive: true, force: true }) }
  }
  const wt = `${prefix}${oldHead.slice(0, 8)}-${process.pid}`
  const add = git(['worktree', 'add', '--quiet', '--detach', wt, 'HEAD'])
  if (!add.ok) return { foreign: [], error: `временная копия не создана: ${add.err.slice(0, 200)}` }
  try {
    const inWt = (args) => spawnSync('git', ['-C', wt, ...args], { encoding: 'utf8', env, windowsHide: true })
    const m = inWt(['merge', '--no-commit', '--no-ff', FORK])
    if (m.status === 0) return { foreign: [] }
    const conflicts = (inWt(['diff', '--name-only', '--diff-filter=U']).stdout ?? '').split('\n').filter(Boolean)
    if (!conflicts.length) return { foreign: [], error: String(m.stderr || m.stdout || '').trim().slice(0, 200) }
    // the node's own files (its steps, the registry) are resolved by the real merge as today — only the others stop it
    return { foreign: conflicts.filter((p) => !p.startsWith(STEPS) && p !== REGISTRY_REL && !NODE_OWN.includes(p)) }
  } finally {
    git(['worktree', 'remove', '--force', wt]); rmSync(wt, { recursive: true, force: true }); git(['worktree', 'prune'])
  }
}
stage('preflight', 'пробное слияние во временной копии — до любой правки')
const dry = dryMerge()
const takeFiles = TAKE && !PREFLIGHT ? dry.foreign : []
if (takeFiles.length) say(`беру версию Fractera для файлов, изменённых и здесь, и в Fractera: ${takeFiles.join(', ')} — правки узла сохраню отдельно`)
else if (dry.foreign.length) finish('refused', { reason: `слияние остановится на файлах: ${dry.foreign.slice(0, 10).join(', ')}${dry.foreign.length > 10 ? ` и ещё ${dry.foreign.length - 10}` : ''} — узел не тронут`, conflicts: dry.foreign, behind: forkCommits.length })
if (dry.error) finish('refused', { reason: `пробное слияние не прошло: ${dry.error} — узел не тронут`, conflicts: [], behind: forkCommits.length })
if (PREFLIGHT) finish('done', { summary: `обновление пройдёт: ${forkCommits.length} изменений форка`, conflicts: [], behind: forkCommits.length })
say('пробное слияние прошло — обновляю')

// ── 1¾. место на диске — для копий, которые обновление держит до своей проверки (873-2), до любой правки ─────────────────────────
const depsOf = (rev) => { const j = JSON.parse(git(['show', `${rev}:package.json`]).out || '{}'); return JSON.stringify([j.dependencies, j.devDependencies, j.optionalDependencies]) }
stage('room', 'место на диске для копий обновления')
{
  const theirs = registryAt(FORK) // no registry in the fork — nothing moves
  const pins = new Map((theirs?.services ?? []).map((s) => [s.id, s.version]))
  const moving = (readJson(REGISTRY)?.services ?? []).filter((s) => !s.born && pins.has(s.id) && pins.get(s.id) !== s.version)
  const space = ret.room(ROOT, { moving, depsChange: depsOf('HEAD') !== depsOf(FORK) })
  const words = space.parts.map(([w, mb]) => `${w} ${mb} МБ`).join(', ')
  if (!space.ok) finish('refused', { reason: `мало места на диске: свободно ${space.freeMb} МБ, обновлению нужно ${space.needMb} МБ (${words}) — узел не тронут`, room: space })
  say(space.freeMb === null ? 'свободное место не измерено — проверка места пропущена' : `свободно ${space.freeMb} МБ, нужно ${space.needMb} МБ (${words})`)
}

// ── 2. копия несохранённого ─────────────────────────────────────────────────────────────────────────────────────────────────
progress.backup = relative(ROOT, BACKUP)
stage('backup', `копия несохранённого — ${BACKUP.slice(ROOT.length + 1)}`)
mkdirSync(BACKUP, { recursive: true })
const entries = statusEntries()
const inHead = (p) => git(['cat-file', '-e', `HEAD:${p}`]).ok
const tracked = entries.filter((e) => e.code !== '??' && inHead(e.path)).map((e) => e.path)
const loose = entries.filter((e) => (e.code === '??' || !inHead(e.path)) && existsSync(join(ROOT, e.path))).map((e) => e.path)
writeFileSync(join(BACKUP, 'status.txt'), entries.map((e) => `${e.code} ${e.path}`).join('\n') + '\n')
writeFileSync(join(BACKUP, 'head.txt'), `${oldHead}\n${must(git(['rev-parse', FORK]), 'git rev-parse')}\n`)
writeFileSync(join(BACKUP, 'tracked.diff'), tracked.length ? git(['diff', '--binary', 'HEAD', '--', ...tracked], { raw: true }).out : '')
// Реестр — дословно: откат возвращает его байт в байт, а не пересобранным из JSON.
const oursRegistryRaw = existsSync(REGISTRY) ? readFileSync(REGISTRY, 'utf8') : null
const oursRegistry = readJson(REGISTRY)
if (oursRegistryRaw !== null) writeFileSync(join(BACKUP, 'web4-items.json'), oursRegistryRaw)
if (loose.length) {
  writeFileSync(join(BACKUP, 'files.list'), loose.join('\n') + '\n')
  const t = spawnSync('tar', ['-cf', join(BACKUP, 'files.tar'), '-T', join(BACKUP, 'files.list')], { cwd: ROOT, windowsHide: true })
  if (t.status !== 0) finish('failed', { reason: 'архив добавленных файлов не записан — ничего не тронуто' })
}

const KEPT = join(BACKUP, 'kept.jsonl')
let modulesCopied = false
let pastGuards = false
let coreBuilt = false

/** The code, the working tree, the registry and the migrations' ledger as they were — read from this run's backup folder by the same
 * function a recovery of it uses after a cut (873-3, `lib/deploy/node-return.cjs` filesBack); the early rollback's part, `returnAll` too. */
function filesBack() {
  ret.filesBack(ROOT, BACKUP, before, { git, say })
  givenBack('back')
}
/** 1032: how far this return went, in the state: `back` — the code and the registry are the node's own again (never returned a second time,
 * hours later, over what was changed since), `all` — nothing is left to return, only the look. A recovery says it of the run it returns. */
function givenBack(how) {
  if (progress.cut) progress.cut = { ...progress.cut, files: how }
  else progress.files = how
  write({ state: 'running' })
}

/** Before the guards passed: the files, the registry and the core's dependencies back; the node never stopped — one short look. */
async function rollback(what) {
  say(`\n── откат: «${what}» не прошёл — узел возвращается в точности как был`)
  returning = true
  try { filesBack() } catch (e) { finish('failed', { reason: `${what} не прошёл, и откат не прошёл: ${e.message} — копия ${BACKUP.slice(ROOT.length + 1)}` }) }
  if (modulesCopied === 'none') rmSync(join(ROOT, 'node_modules'), { recursive: true, force: true })
  else if (modulesCopied) ret.modulesBack(ROOT, say)
  // 873-4 (a real server, scenario A1): no element moved before the guards — the record's env copies in their data folders only go
  dropEnvCopies()
  givenBack('all')
  const s = await check.settle(ROOT, before.look, { builtAt: before.look.core.health.builtAt ?? null, waitMs: Math.min(SETTLE.waitMs, 60_000), gapMs: Math.min(SETTLE.gapMs, 5_000) })
  for (const l of s.failures) say(`  ✗ ${l}`)
  await endWith('failed', {
    reason: `${what} не прошёл — узел возвращён как был${s.ok ? ' и проверил себя' : `, но проверка нашла: ${s.failures.join('; ')}`}; копия — ${BACKUP.slice(ROOT.length + 1)}, причина — в журнале выше`,
    returned: s.ok, check: { failures: s.failures, notes: s.notes },
  }, { kind: s.ok ? 'returned' : 'partial', stage: current, cause: what, what: s.failures.join('; '), n: answering(s.after) })
}

/** After the guards: the whole node back to the record (`lib/deploy/node-return.cjs` returnAll), then the same look decides. */
async function returnWhole(what, { coreStartedNew = false, cause = null } = {}) {
  returning = true
  say(`\n── возврат всего узла: «${what}» не прошёл — код, зависимости и сборка ядра, элементы и реестр возвращаются к записи до обновления`)
  sendBack(progress.arrivals)
  const r = await ret.returnAll(ROOT, { before, keptFile: KEPT, filesBack, back: () => givenBack('all'), coreBuilt, coreStartedNew, modules: modulesCopied, say, settle: SETTLE })
  for (const l of r.failures) say(`  ✗ ${l}`)
  // 910-8 (fractera.ai, Telegram 3801): the vector store answered 503 after a return — embeddings' live process held another key than
  // the node; the return ends by asking embeddings with the node's key, and a refusal is mended here (lib/deploy/embed-mend.mjs)
  try { const m = await mendEmbeddings(ROOT); if (m) { say(`  ${m.mended ? '·' : '✗'} ${m.line}`); if (!m.mended) r.failures.push(m.line) } } catch (e) { say(`  ✗ embeddings не проверен после возврата: ${e.message}`) }
  for (const l of r.notes) say(`  · ${l}`)
  say(r.returned ? `узел вернулся как был и проверил себя: ядро и ${answering(r.look)} элементов отвечают как до обновления` : '🔴 узел вернулся НЕ полностью — строки выше')
  await endWith('failed', {
    reason: `${what} — ${r.returned ? 'узел вернулся как был и проверил себя (ядро, вход, данные, элементы); повторить можно в любой момент' : `узел вернулся не полностью: ${r.failures.join('; ')}`}; журнал — logs/node-update.log`,
    returned: r.returned, check: { failures: r.failures, notes: r.notes }, moved: r.moved, ...(cause ? { cause } : {}),
  }, { exact: !!cause, kind: r.returned ? 'returned' : 'partial', stage: current, cause: what, what: r.failures.join('; '), n: answering(r.look) })
}

// ── 3. разбор несохранённого — до любой правки ───────────────────────────────────────────────────────────────────────────────
// 910-8 B (fractera.ai's review, Telegram 3835): a node the old env writer left at 0644 is closed here, and said; a file that will not
// close is said in red (lib/env-file-write.cjs closeCoreEnvs)
{ const c = envWrite.closeCoreEnvs(ROOT); if (c.closed.length) say(`  · ключи ядра снова закрыты (0600): ${c.closed.join(', ')} — их читали другие пользователи машины`); for (const n of c.failed) say(`  ✗ ${n}: не закрывается до 0600 — ключи ядра видны элементам за стеной`) }
stage('local', 'разбираю несохранённое')
const lockOnly = !entries.some((e) => e.path === 'package.json')
const own = []
const drop = []
for (const e of entries) {
  if (e.path === REGISTRY_REL) continue
  if (records.RECORDS.includes(e.path) && e.code !== '??') continue
  // Неотслеживаемый файл, которого нет в форке, слиянию не мешает — он остаётся как есть.
  if (e.code === '??' && !git(['cat-file', '-e', `${FORK}:${e.path}`]).ok) continue
  if (copyOfFork(e.path) || GENERATED.test(e.path) || (e.path === 'package-lock.json' && lockOnly)) drop.push(e)
  else own.push(e.path)
}
if (own.length) {
  finish('refused', {
    reason: `в папке узла несохранённая работа, которую обновление потеряло бы: ${own.slice(0, 10).join(', ')}${own.length > 10 ? ` и ещё ${own.length - 10}` : ''} — её нужно сохранить (коммит) или убрать; ничего не тронуто`,
    own,
  })
}

// 873-2: the record before the first change — the node's look (the core, its page, every element, who was already restarting) and per
// element its HEAD, stamp, live build and env copy (`lib/deploy/node-return.cjs`). What answers here must answer after; a return is
// judged by it. From here on any failure, a thrown one too, returns the node — never leaves it half changed.
say('запись узла до обновления: ядро, вход, данные и элементы — как они отвечают сейчас')
before = ret.recordBefore(ROOT, BACKUP, await check.record(ROOT, { gapMs: Math.min(SETTLE.gapMs, 10_000) }), oldHead)
for (const line of check.words(before.look)) say(`  ${line}`)

try {
  for (const e of drop) {
    if (inHead(e.path)) {
      git(['reset', '-q', '--', e.path])
      git(['checkout', '-q', '--', e.path])
    } else {
      git(['rm', '-q', '--cached', '--ignore-unmatch', '--', e.path])
      rmSync(join(ROOT, e.path), { force: true })
    }
  }
  if (entries.some((e) => e.path === REGISTRY_REL)) git(['checkout', '-q', '--', REGISTRY_REL])
  say(`убрано копий файлов форка и порождённого: ${drop.length}; состояние реестра узла сохранено`)
  const kept = records.take(ROOT, git)
  if (kept.length) say(`свои записи узла отложены на время слияния: ${kept.map((k) => k.p).join(', ')}`)

  // ── 4. слияние, шаги разработки — узла ────────────────────────────────────────────────────────────────────────────────────
  stage('merge', `сливаю форк: ${forkCommits.length} изменений`)
  if (takeFiles.length) {
    const base = git(['merge-base', 'HEAD', FORK]).out
    if (!base) await rollback('взять версию Fractera (нет общей точки с форком)')
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const kept = join(ROOT, 'data', 'node', 'own-edits', stamp)
    mkdirSync(kept, { recursive: true })
    writeFileSync(join(kept, 'edits.patch'), git(['diff', base, 'HEAD', '--', ...takeFiles], { raw: true }).out)
    writeFileSync(join(kept, 'README.md'), `# The node's own edits, kept before Fractera's version was taken\n\n${new Date().toISOString()} · the node at ${oldHead.slice(0, 8)} · Fractera's fork at ${git(['rev-parse', '--short=8', FORK]).out}\n\nFiles:\n${takeFiles.map((f) => `- ${f}`).join('\n')}\n\nThe patch is \`git diff <merge base> <the node before the update>\`: \`git apply --3way edits.patch\` in the node brings them back (the main agent does it on your word).\n`)
    for (const p of takeFiles) {
      if (git(['cat-file', '-e', `${base}:${p}`]).ok) git(['checkout', '-q', base, '--', p])
      else git(['rm', '-q', '--', p])
    }
    const took = git(['commit', '-q', '--no-verify', '-m', `Take Fractera's version of ${takeFiles.length} file(s) changed here and in Fractera; the node's edits are kept in data/node/own-edits/${stamp}/edits.patch`])
    if (!took.ok) await rollback(`взять версию Fractera (${took.err.slice(0, 200)})`)
    say(`правки узла в ${takeFiles.length} файл(ах) сохранены: data/node/own-edits/${stamp}/edits.patch; в них теперь версия Fractera`)
  }
  const merged = git(['merge', '--no-edit', FORK])
  if (!merged.ok) {
    const conflicts = git(['diff', '--name-only', '--diff-filter=U']).out.split('\n').filter(Boolean)
    const foreign = conflicts.filter((p) => !p.startsWith(STEPS) && p !== REGISTRY_REL && !NODE_OWN.includes(p))
    if (!conflicts.length || foreign.length) await rollback(`слияние (${foreign.slice(0, 6).join(', ') || merged.err.slice(0, 200)})`)
    for (const p of conflicts) {
      if (p === REGISTRY_REL) git(['checkout', '-q', '--theirs', '--', p])
      else if (git(['cat-file', '-e', `HEAD:${p}`]).ok) git(['checkout', '-q', '--ours', '--', p])
      else git(['rm', '-q', '--', p])
      if (existsSync(join(ROOT, p))) git(['add', '--', p])
    }
  }
  // Планы и итоги стартера в узел не возвращаются (свежий проект, `scripts/fresh-project.mjs`); README папок шагов — от форка.
  const added = git(['diff', '--cached', '--name-only', '--diff-filter=A', oldHead, '--', STEPS]).out.split('\n').filter(Boolean)
  for (const p of added.filter((x) => !/(^|\/)(README\.md|\.gitkeep)$/.test(x))) {
    git(['rm', '-q', '--cached', '--', p])
    rmSync(join(ROOT, p), { force: true })
    // 666: и папка плана, которая от этого опустела (✗ 2026-11-06: на узле владельца осталась пустая `new-steps/666/`); папки первого
    // уровня (`new-steps/`, `completed-steps/` …) остаются всегда.
    for (let d = dirname(join(ROOT, p)); dirname(d).startsWith(join(ROOT, STEPS)) && dirname(d) !== join(ROOT, STEPS).replace(/[\\/]$/, ''); d = dirname(d)) {
      try { if (readdirSync(d).length) break; rmdirSync(d) } catch { break }
    }
  }
  // Свои файлы узла — как были до слияния (их в узле нет у оригинала — значит, и брать нечего).
  for (const p of NODE_OWN) {
    if (git(['cat-file', '-e', `${oldHead}:${p}`]).ok && git(['diff', '--cached', '--quiet', oldHead, '--', p]).ok === false) git(['checkout', '-q', oldHead, '--', p])
  }
  if (git(['rev-parse', '-q', '--verify', 'MERGE_HEAD']).ok) {
    must(git(['commit', '-q', '--no-edit', '-m', `Update from the original Fractera (${forkCommits.length} changes of the synced fork); the node keeps its own development steps`]), 'git commit')
  } else if (git(['diff', '--cached', '--quiet']).ok === false) {
    // 666: и перемотка без слияния (у узла нет своих коммитов) — возврат своих файлов узла тоже записывается, а не остаётся в индексе.
    must(git(['commit', '-q', '-m', 'The node keeps its own development steps after the update']), 'git commit')
  }
  const newHead = must(git(['rev-parse', '--short', 'HEAD']), 'git rev-parse')
  say(`узел на ${newHead}`)
  const back = records.put(ROOT, kept)
  if (back.length) say(`свои записи узла вернулись поверх форка: ${back.join(', ')}`)

  // ── 5. реестр: закрепления — форка, состояние — узла ──────────────────────────────────────────────────────────────────────
  stage('registry', 'реестр: закрепления форка, состояние узла')
  const theirsRegistry = registryAt(FORK)
  if (!theirsRegistry) await rollback('чтение реестра форка')
  const retired = retiredNatives(theirsRegistry, oursRegistry)
  // 868: the fork's pins over this node's state; the switch of an element the node knows is the node's alone (lib/deploy/update-registry.cjs)
  // 1.3.46: the fork's registry at this node's last update tells Fractera's news from what the person deleted here
  const joined = mergeRegistry(theirsRegistry, oursRegistry, retired, registryAt(git(['merge-base', oldHead, FORK]).out), progress.owed)
  // 1032: a new element waits for the new core — it comes after the node's check (8¾), and its failure is its own, not the node's
  const { registry, news } = arr.split(joined, oursRegistry)
  progress.arrivals = news.map((entry) => ({ entry, at: 'waiting' }))
  writeFileSync(REGISTRY, JSON.stringify(registry, null, 2) + '\n')
  write({ state: 'running' })
  if (news.length) say(`новые элементы придут после ядра: ${news.map((s) => `${s.id} ${s.version ?? ''}`).join(', ')}`)
  // 873-2: retired natives leave the node only after the check — until then a return finds them where they were
  if (retired.length) say(`нативные элементы, которых больше нет у Fractera: ${retired.join(', ')} — сняты с реестра узла, их процессы и папки уйдут после проверки`)
  const stay = (theirsRegistry.services ?? []).map((s) => s.id).filter((id) => !joined.services.some((s) => s.id === id))
  if (stay.length) say(`удалены на этом узле — обновление их не возвращает: ${stay.join(', ')}`)

  // ── 5½. переходы новой версии — один журнал (743-3, `lib/migrations/`) ───────────────────────────────────────────────────────
  // Файл исполнителя — уже новой версии (дерево узла после слияния); упавшая миграция записана и будет повторена, обновление идёт дальше.
  // 873-2: data is never returned — a migration only adds, so the version before still runs on it (its contract's `keeps`).
  const warnings = []
  stage('migrate', 'переходы новой версии — журнал миграций')
  if (!(await run(process.execPath, [join(ROOT, 'scripts', 'migrate.mjs'), '--by', 'update', '--root', ROOT], 'npm run migrate'))) warnings.push('журнал миграций не запустился: npm run migrate')

  // ── 6. зависимости и сторожа — до остановки узла ──────────────────────────────────────────────────────────────────────────
  if (depsOf(oldHead) !== depsOf('HEAD')) {
    stage('deps', 'зависимости ядра изменились — копия прежних, затем npm install')
    // 873-2: the copy first (a clone on macOS) — any failure from here returns the dependencies the old code runs with
    const copy = ret.copyModules(ROOT, say)
    if (!copy.ok) await rollback('копия зависимостей ядра')
    // a node without node_modules before (never in life, but said): the return removes what the install made
    modulesCopied = copy.none ? 'none' : true
    // 873-3: on disk before npm install starts — a recovery returns the copy only when it is whole
    progress.modules = copy.none ? 'none' : 'copied'
    write({ state: 'running' })
    if (!(await run(npm, ['install', '--no-audit', '--no-fund'], 'npm install'))) await rollback('npm install')
  }
  stage('guards', 'сторожа сборки ядра — отдельно, пока узел работает')
  // 1032: released code — its generators and checks, step by step; its tests passed where it was released (scripts/guards-short.mjs)
  env.FRACTERA_SHORT_GUARDS = '1'
  if (!(await run(npm, ['run', 'guards:short'], 'npm run guards:short'))) await rollback('сторожа сборки (npm run guards:short)')
  pastGuards = true

  // ── 7. элементы ───────────────────────────────────────────────────────────────────────────────────────────────────────────
  stage('elements', 'элементы на закрепления — без остановки служб; их прежнее остаётся до проверки')
  // 692-4: обновление узла не разворачивает чужую работу — элемент со своими неразвёрнутыми коммитами остаётся на своей сборке.
  // 873-2: what the installer would delete of an element's previous life is kept and named in KEPT; an element that does not move is
  // no warning any more — the node cannot be «new» without it, so it returns whole.
  // 1032: only those this node knows — a new one comes after the core
  const bad = await installPass('npm run services:install', '--keep-undeployed', '--keep-previous', KEPT)
  if (bad) {
    const said = bad.map((f) => `«${(() => { try { return names.displayName(f.id, { root: ROOT }) } catch { return f.id } })()}»: ${f.detail}${f.log ? ` (${f.log})` : ''}`).join('; ')
    await returnWhole(said || 'элементы не встали на новые версии (журнал установки выше)', bad.length ? { cause: { kind: bad[0].kind, passing: bad[0].passing, detail: bad[0].detail } } : {})
  }

  // ── 8. ядро ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
  stage('core', 'сборка ядра с закрытой крышкой — на время сборки узел остановлен')
  const rebuild = node('serve.mjs', 'rebuild')
  building = true
  // 873-2: the copy of the previous build stays until the check below (scripts/serve.mjs drops it otherwise)
  env.FRACTERA_KEEP_NEXT_BACKUP = '1'
  await wordOut()
  if (!(await run(rebuild[0], rebuild[1], 'npm run serve:rebuild'))) await returnWhole('сборка ядра не удалась', { coreStartedNew: true })
  coreBuilt = true

  // ── 8½. проверка — узел смотрит на себя без модели (873-2) ───────────────────────────────────────────────────────────────
  // 873-3: `verify`, not a second `check` — a recovery tells the post-build check from the first stage by its name
  stage('verify', 'проверка узла после сборки: ядро, вход, данные, каждый элемент, перезапуски')
  // 1032: whoever started an element with the core's marks (this update, an older one, a hand), it does not work on with them
  try { ret.cleanMarked(ROOT, say) } catch (e) { say(`  ✗ окружение элементов не проверено: ${e.message}`) }
  const judge = () => check.settle(ROOT, before.look, { commit: newHead, builtAfter: startedAt, allowGone: retired, ...SETTLE })
  let look = await judge()
  // 1032: a known element may be silent only because its new version needs a neighbour this node does not have yet — that one comes first,
  // and then the node is judged (an old node that updates over several releases at once)
  const needed = look.ok ? [] : arr.neededBy(ROOT, look.after.elements.filter((e) => !e.off && !check.answered(e)).map((e) => e.id), progress.arrivals)
  if (needed.length) {
    for (const l of look.failures) say(`  ✗ ${l}`)
    say(`им нужны новые соседи (${needed.map((a) => a.entry.id).join(', ')}) — сначала они, потом проверка снова`)
    await bring(needed)
    look = await judge()
  }
  for (const line of check.words(look.after)) say(`  ${line}`)
  for (const n of look.notes) say(`  · ${n}`)
  if (!look.ok) await returnWhole(`проверка после сборки: ${look.failures.slice(0, 4).join('; ')}${look.failures.length > 4 ? ` и ещё ${look.failures.length - 4}` : ''}${needed.filter((a) => a.at === 'late').map((a) => `; нужный им новый элемент «${a.name}» не встал: ${a.detail}`).join('')}`)
  say(`проверка прошла: ядро ${newHead} и ${answering(look.after)} элементов отвечают`)

  // ── 8¾. новые элементы — после ядра, по одному; узел уже новый и остаётся новым (1032, lib/deploy/arrivals.cjs) ─────────────
  if (progress.arrivals.some((a) => a.at === 'waiting')) {
    stage('arrivals', `новые элементы — по одному, узел уже работает: ${progress.arrivals.map((a) => a.entry.id).join(', ')}`)
    const b = await bring(progress.arrivals, judge)
    look = b.look ?? look
    warnings.push(...b.warnings)
  }
  stage('after', 'после проверки: каталог «Все проекты», снятые элементы')

  // ── 9. после проверки — необратимое: каталог, снятые элементы, база навыков, уборка копий ──────────────────────────────────
  // 662-1: каталог «Все проекты» — от НОВОГО ядра. ✗ Замерено на узле владельца 2026-11-06: каталог шага 7 (`services-install`) отправлял
  // ещё прежний сервер ядра — элементы получали каталог по старым правилам до следующего действия человека.
  await within(300_000, () => require('../lib/web4-items/catalog-notify.cjs').notifyCatalog('update', ROOT, { waitAll: true }))
  // 716: the retired natives — 873-2: only now, after the check, so a return never meets a moved folder.
  if (retired.length) {
    const r = node('element-retire.mjs', ...retired)
    if (!(await run(r[0], r[1], `npm run element:retire -- ${retired.join(' ')}`))) warnings.push(`снятые элементы ${retired.join(', ')} убраны не полностью — npm run element:retire -- ${retired.join(' ')}`)
  }
  stage('skills', 'база навыков узла — в граф')
  // ✗ Замерено на узле владельца 2026-11-03: сразу после сборки ядра граф ещё поднимался (крышка открывает все процессы разом), и
  // `base-load` получил тайм-аут, хотя база была на месте. Ждём, пока граф ответит (холодный старт — до 90 с), и только тогда грузим.
  const graph = (readJson(REGISTRY)?.services ?? []).find((s) => s.id === 'graph')
  if (graph?.port && !power.isOff(graph)) {
    for (let i = 0; i < 45; i++) {
      if ((await check.probe(`http://127.0.0.1:${graph.port}/api/health`, 2000)).status === 200) break // ещё поднимается
      await new Promise((r) => setTimeout(r, 2000))
    }
  }
  if (!(await run(npm, ['run', 'skills-base'], 'npm run skills-base'))) warnings.push('база навыков не загрузилась: npm run skills-base')
  // 627-3: каталог навыков — готовым файлом из релиза ядра (release.json); те же векторы на месте — ничего не скачивается.
  if (!(await run(npm, ['run', 'skills-catalog'], 'npm run skills-catalog'))) warnings.push('каталог навыков не загрузился: npm run skills-catalog')
  stage('cleanup', 'копии обновления больше не нужны — удаляю')
  try { ret.dropCopies(ROOT, { before, keptFile: KEPT, say }) } catch (e) { warnings.push(`копии обновления удалены не все: ${e.message}`) }

  const came = comings(progress.arrivals)
  await endWith('done', {
    summary: `${forkCommits.length} изменений форка, ядро ${newHead}, проверено${came.words}${warnings.length ? `; ${warnings.join('; ')}` : ''}`,
    changes: forkCommits.length, head: newHead, warnings, check: { failures: [], notes: look.notes }, ...came.out,
  }, { kind: 'done', changes: forkCommits.length, head: newHead, n: answering(look.after), release: readJson(join(ROOT, 'RELEASE.json'))?.version ?? null, ...came.out })
} catch (e) {
  // 873-2: an exception past the record is a failure like any other — the node returns, then the look; one thrown by a return itself
  // ends the update with what it says, never a second return over the first
  say(`\n🛑 непредвиденная ошибка обновления: ${e?.stack ?? e}`)
  if (returning) finish('failed', { reason: `возврат узла прервался ошибкой: ${e?.message ?? e} — журнал logs/node-update.log`, returned: false })
  if (pastGuards) await returnWhole(`непредвиденная ошибка: ${e?.message ?? e}`)
  else await rollback(`непредвиденная ошибка: ${e?.message ?? e}`)
}
