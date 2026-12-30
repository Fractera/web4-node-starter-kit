// СБОРКА ПРИ «ЗАКРЫТОЙ КРЫШКЕ» (узел, шаг 553, решение владельца 2026-10-21).
//
// 🎯 Слово владельца, дословно: «перед началом сборки нужно освободить память, проверить сколько её есть и при необходимости
// остановить работу проекта чтобы выполнить сборку … проект разрастается большим количеством элементов и какой-то момент мы снова
// столкнёмся с такой проблемой независимо от мощности компьютера … наш проект всегда продолжает работать на Cloud Flyer и возвращать
// статику а если несколько секунд будет оборваны динамика из-за того что продолжается сборка это не критическая проблема … сразу
// освободить всё необходимое пространство полностью остановив работу приложения как будто крышка компьютера закрыта для внешнего мира».
//
// 🔒 ЧТО ДЕЛАЕТ: перед сборкой ядра останавливает ВСЕ процессы pm2 этого узла (ядро, его сторож, элементы, их общий сторож и привратник спящих), кроме
// туннелей — туннель держит адрес (перезапуск быстрого туннеля меняет адрес — запрещено, решение 2026-09-19), а Cloudflare на время
// сборки отдаёт копии страниц (344/385: «дом молчит» — копия). Список остановленных пишется в `data/node/quiet-build.json` ДО остановки:
// оборванная сборка (выключение, краш) не оставит узел лежать — `serve:start` и следующий `serve:rebuild` поднимают по списку.
// 🔒 КОПИЯ `.next` ВНЕ ПРОЕКТА — обычный путь (ANTI-PATTERNS «Оборванная сборка ядра…»): упавшая сборка стирает `static/chunks`
// прежней, и пульт остаётся без скриптов и стилей. Упала — копия возвращается.
// ✗ Оплачено 2026-10-21 (553-6): две сборки подряд упали «memory allocation of 2147483648 bytes failed» при 740 и 1263 МБ свободных,
// когда на паузу ставились службы по одной; каждая попытка — 10 минут, каждый раз пульт оставался без статики до ручного возврата копии.

const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { availableMb } = require('../free-memory.cjs')
const { cleanEnv } = require('../node/clean-env.cjs')
const power = require('../web4-items/element-power.cjs')
const paths = require('../web4-items/paths.cjs')

const isWindows = process.platform === 'win32'
const pm2 = isWindows ? 'pm2.cmd' : 'pm2'
const TUNNELS = new Set(['fractera-web4-tunnel', 'fractera-web4-domain'])
// 1038-13 (✗ fractera.ai, 2026-12-30: one call to a sleeping element in the middle of the core's build, and the whole node went back): the two
// helpers that start others by themselves close with the lid too — the gatekeeper of the sleeping elements and the elements' watch. They go
// FIRST: whoever they were waking is then seen in the list of the rest. They come back LAST, when the elements stand in their place.
const HELPERS = ['fractera-gatekeeper', 'fractera-elements-watch']
const WORKS = new Set(['online', 'launching', 'waiting restart']) // the last two would come up by themselves in the middle of the build

// 1032: pm2 keeps the environment of whoever calls it — never the updater's or the core's own (lib/node/clean-env.cjs)
const pm2run = (args, cwd) => spawnSync(pm2, args, { encoding: 'utf8', shell: isWindows, windowsHide: true, stdio: 'pipe', maxBuffer: 64 * 1024 * 1024, env: cleanEnv(), ...(cwd ? { cwd } : {}) })
const stateFile = (root) => path.join(root, 'data', 'node', 'quiet-build.json')
const backupDir = (root) => path.join(path.dirname(root), `${path.basename(root)}-next-backup`)
// 624-1: доступная память, а не пустые страницы macOS.
const freeMb = availableMb

// 1003 (✗ 2026-12-23: a build closed the lid from 09:58 to 10:05, and four entries of 10:00 were told as «its process fell»): when the lid was
// closed and when it opened, the last ten — the watcher of the clocks (`lib/web4-items/all-clocks.cjs`) names our own build as the reason.
const lidsFile = (root) => path.join(root, 'data', 'node', 'lids.json')
function lids(root) {
  try { const l = JSON.parse(fs.readFileSync(lidsFile(root), 'utf8')); return Array.isArray(l) ? l : [] } catch { return [] }
}
function noteLid(root, from) {
  try { fs.writeFileSync(lidsFile(root), JSON.stringify([...lids(root), { from, to: new Date().toISOString() }].slice(-10), null, 2) + '\n') } catch { /* the reason in words is no condition of a start */ }
}

/** pm2's own list, or null: it did not answer in a readable way (a fresh daemon speaks before the list; the list is a line of its own). */
function pm2List() {
  const out = pm2run(['jlist']).stdout ?? ''
  for (const text of [out, out.split('\n').map((l) => l.trim()).find((l) => l.startsWith('[') && l.endsWith(']') && !l.startsWith('[PM2'))]) {
    try { const l = JSON.parse(text); if (Array.isArray(l)) return l } catch { /* words before the list */ }
  }
  return null
}

/** Процессы pm2 этого узла (по имени и по рабочей папке внутри узла — чужие процессы pm2 человека не трогаются). */
function nodeApps(root, apps = pm2List() ?? []) {
  const inside = (dir) => {
    if (typeof dir !== 'string' || !dir) return false
    const rel = path.relative(root, dir)
    return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))
  }
  return apps.filter((a) => (/^fractera-(web4|svc-)/.test(a.name) || HELPERS.includes(a.name)) && inside(a.pm2_env?.pm_cwd ?? a.pm2_env?.cwd))
}

/** Остановить все работающие процессы узла, кроме туннелей. Список — в файл ДО остановки. */
function closeLid(root, say = console.log) {
  const before = freeMb()
  const prev = readState(root)
  const since = prev?.since ?? prev?.at ?? new Date().toISOString()
  const all = new Set(prev?.names ?? [])
  const stop = (mine) => {
    const names = nodeApps(root).filter((a) => WORKS.has(a.pm2_env?.status) && !TUNNELS.has(a.name) && mine(a.name)).map((a) => a.name)
    for (const n of names) all.add(n)
    writeState(root, { at: new Date().toISOString(), since, pid: process.pid, names: [...all] })
    for (const n of names) pm2run(['stop', n])
    return names.length
  }
  const stopped = stop((n) => HELPERS.includes(n)) + stop((n) => !HELPERS.includes(n))
  // Память освобождается не мгновенно — короткая пауза перед замером.
  spawnSync(process.execPath, ['-e', 'setTimeout(()=>{},4000)'])
  const after = freeMb()
  say(`Крышка закрыта: остановлено процессов узла — ${stopped} (туннель работает, Cloudflare отдаёт копии страниц). Свободно памяти: ${before} → ${after} МБ.`)
  return { names: [...all], before, after }
}

function readState(root) {
  try { return JSON.parse(fs.readFileSync(stateFile(root), 'utf8')) } catch { return null }
}

function writeState(root, st) {
  fs.mkdirSync(path.dirname(stateFile(root)), { recursive: true })
  fs.writeFileSync(stateFile(root), JSON.stringify(st, null, 2) + '\n', 'utf8')
}

const alive = (pid) => { try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' } }
/** 1038-13: does whoever closed this lid, or opens it now, live. A record older than this boot, or of a dead process, was left by a cut build. */
function held(root, st = readState(root)) {
  if (!st) return false
  if (Date.parse(st.opening ?? st.at) < Date.now() - os.uptime() * 1000) return false // whoever has its pid now is somebody else
  return !Number.isInteger(st.pid) || alive(st.pid)
}
/** 1038-13: is the node stopped for a build this minute — the lid is held and nobody opens it yet (a record left by a cut build stops nobody:
 * the elements may be started by hand before the lid is opened). */
function closedNow(root) {
  const st = readState(root)
  return !!st && !st.opening && held(root, st)
}

/** 1038-13: a core build went down with whoever ran it (the computer, a kill), and its files are not put back yet. */
const cutBuild = (root) => { const st = readState(root); return !!st && !st.opening && !st.mended && !held(root, st) }
/** Its files go back, once: the elements into their folder, the previous build into `.next` — half a build looks whole, Next writes BUILD_ID
 * before the pages. 🔒 Only where the core does not run on them yet: at the boot, before Next reads its build (`atCoreStart`), before the lid opens. */
function mendCut(root, say = console.log) {
  if (!cutBuild(root)) return false
  itemsBack(root, say)
  restoreNext(root, say)
  return true
}
/** Does the core work (pm2's silence is no «no»)? */
const coreWorks = (root) => { const list = pm2List(); return !list || nodeApps(root, list).some((a) => a.name === 'fractera-web4' && WORKS.has(a.pm2_env?.status)) }

/** 1038-13: can this element be started — its folder is here and its stamp says what to run (what `ecosystem.config.cjs` asks too). */
function startable(entry, root) {
  try {
    const stamp = JSON.parse(fs.readFileSync(path.join(paths.itemDirAt(root, entry.id, entry.kind), '.install-stamp.json'), 'utf8'))
    return !!stamp.start && Number.isInteger(stamp.port)
  } catch { return false }
}

/** 1038-13: «on» in the registry, installed, and pm2 does not know it — a wake the closing lid cut between its two halves. */
function cutWakes(root) {
  const list = pm2List()
  if (!list) return [] // unknown is not absent: a start from the ecosystem file restarts whoever works
  const known = new Set(nodeApps(root, list).map((a) => a.name))
  let services = []
  try { services = power.readRegistry(root).services ?? [] } catch { return [] }
  return services.filter((s) => !power.isOff(s) && !known.has(`fractera-svc-${s.id}`) && startable(s, root)).map((s) => `fractera-svc-${s.id}`)
}

/** Поднять всё, что остановила `closeLid` (и прежняя оборванная сборка). Файл списка удаляется после запуска. */
function openLid(root, say = console.log) {
  // Обрыв посреди `next build` мог оставить элементы вне папки ядра — сначала они возвращаются, потом поднимаются процессы.
  if (cutBuild(root) && !coreWorks(root)) mendCut(root, say) // 1038-13: and the previous build, or the core starts over half of one
  itemsBack(root, say)
  const st = readState(root)
  if (!st) return []
  if (!st.names?.length) { fs.rmSync(stateFile(root), { force: true }); return [] } // closed over a node that did not run: nobody to start
  writeState(root, { ...st, pid: process.pid, opening: new Date().toISOString() }) // from here on a call wakes again: the elements are in their place
  // 707-5: ✗ узел владельца 2026-11-09 13:45 — запись оборванной сборки пережила подъём ядра сторожем здоровья, и `pm2 start` по ней
  // ПЕРЕЗАПУСТИЛ работающее ядро (pm2 не пропускает живой процесс): главный агент, его ребёнок, умер раньше, чем сборка записала, кого
  // вернуть, — «Ни один агент не запущен», и никто не вернулся. Поднимаются только те, кто не работает.
  const online = new Set(nodeApps(root).filter((a) => a.pm2_env?.status === 'online').map((a) => a.name))
  const toStart = st.names.filter((n) => !online.has(n))
  for (const n of toStart) if (!HELPERS.includes(n)) pm2run(['start', n])
  const cut = cutWakes(root)
  for (const n of cut) pm2run(['start', path.join(root, 'ecosystem.config.cjs'), '--only', n], root)
  if (cut.length) say(`Включены в реестре и не работали — запущены: ${cut.join(', ')}.`)
  for (const n of toStart) if (HELPERS.includes(n)) pm2run(['start', n]) // the gatekeeper's start is its look at who sleeps
  pm2run(['save'])
  noteLid(root, st.since ?? st.at)
  fs.rmSync(stateFile(root), { force: true })
  say(`Крышка открыта: запущено процессов узла — ${toStart.length}${online.size && toStart.length < st.names.length ? `, уже работали — ${st.names.length - toStart.length}` : ''}.`)
  return toStart
}

/** Копия `.next` без `cache` вне проекта. `true` — копия есть. */
function backupNext(root, say = console.log) {
  const src = path.join(root, '.next')
  if (!fs.existsSync(path.join(src, 'BUILD_ID'))) return false
  const dst = backupDir(root)
  // 873-3: the copy is made under another name and renamed when whole — a copy cut in the middle (power, a kill) never carries the copy's
  // name, so neither `restoreNext` nor an update's recovery takes half a build for the previous one
  const part = `${dst}.partial`
  fs.rmSync(part, { recursive: true, force: true })
  fs.rmSync(dst, { recursive: true, force: true })
  if (isWindows) {
    // robocopy: 0–7 — успех; `cp -r` тех же ~9 тыс. мелких файлов на Windows шёл около 20 минут, robocopy — секунды.
    const r = spawnSync('robocopy', [src, part, '/E', '/MT:16', '/XD', 'cache', '/NFL', '/NDL', '/NJH', '/NJS'], { windowsHide: true, stdio: 'ignore' })
    if (r.status === null || r.status > 7) { fs.rmSync(part, { recursive: true, force: true }); return false }
  } else {
    fs.cpSync(src, part, { recursive: true, filter: (p) => !p.startsWith(path.join(src, 'cache')) })
  }
  fs.renameSync(part, dst)
  say(`Копия прежней сборки: ${dst}`)
  return true
}

/** Вернуть прежнюю сборку из копии (сборка упала). */
function restoreNext(root, say = console.log) {
  const dst = path.join(root, '.next')
  const copy = backupDir(root)
  if (!fs.existsSync(path.join(copy, 'BUILD_ID'))) { say('Копии прежней сборки нет — вернуть нечего.'); return false }
  fs.rmSync(dst, { recursive: true, force: true })
  if (isWindows) spawnSync('robocopy', [copy, dst, '/E', '/MT:16', '/NFL', '/NDL', '/NJH', '/NJS'], { windowsHide: true, stdio: 'ignore' })
  else fs.cpSync(copy, dst, { recursive: true })
  const st = readState(root)
  if (st && !st.opening) writeState(root, { ...st, mended: new Date().toISOString() }) // 1038-13: nobody copies it a second time
  say('Прежняя сборка возвращена из копии.')
  return fs.existsSync(path.join(dst, 'BUILD_ID'))
}

function dropBackup(root) {
  fs.rmSync(backupDir(root), { recursive: true, force: true })
  fs.rmSync(`${backupDir(root)}.partial`, { recursive: true, force: true })
}

// ── ЭЛЕМЕНТЫ ВНЕ ПАПКИ ЯДРА НА ВРЕМЯ `next build` ──────────────────────────────────────────────────────────────────────────
// 🎯 Владелец 2026-10-21: «ядро по своей природе не должно быть зависимо от количества элементов … начиная с последних трёх дней по
// мере того как мы увеличивали количество элементов в проекте всегда пропорционально росло во время сборки»; и «for test can we remove
// a lot of items , check bilding after return items ?». Измерено тем же днём: `WEB4-ITEMS` внутри папки ядра — 14 элементов, ~938 тыс.
// файлов, 13 ГБ (у каждого свои node_modules и сборки). С ними Turbopack падал «memory allocation of 2147483648 bytes failed» четыре раза
// подряд (и при 1587 МБ свободных); с папкой, унесённой переименованием, то же ядро собралось с первого раза за 5,5 мин.
// 🔒 Переименование на том же диске — мгновенно, файлы не копируются. Возврат — в `finally` вызывающего и в `openLid`: обрыв посреди
// сборки не оставит элементы без папки (процессы элементов при закрытой крышке остановлены — папку никто не держит).
const asideDir = (root) => path.join(path.dirname(root), `${path.basename(root)}-WEB4-ITEMS-aside`)

function itemsAside(root, say = console.log) {
  const items = path.join(root, 'WEB4-ITEMS')
  if (!fs.existsSync(items)) return false
  if (fs.existsSync(asideDir(root))) throw new Error(`${asideDir(root)} уже есть — сначала вернуть элементы (itemsBack)`)
  fs.renameSync(items, asideDir(root))
  say(`Элементы вынесены из папки ядра на время сборки: ${asideDir(root)}`)
  return true
}

// 982 (✗ 2026-12-17 01:52, the owner's node): an element's forgotten `next dev` — no pm2 process, so the lid does not stop it — kept writing to
// its absolute path during the build and made a new, almost empty WEB4-ITEMS. The return saw «a folder is there», answered false in
// silence, and after a «good» build no element started: six minutes without sign-in. The folder moved aside IS the elements, always; what
// grew in its place is kept beside under its own name, never deleted, and said aloud.
function itemsBack(root, say = console.log) {
  const items = path.join(root, 'WEB4-ITEMS')
  if (!fs.existsSync(asideDir(root))) return false
  if (fs.existsSync(items)) {
    const left = `${root}-WEB4-ITEMS-left-${Date.now()}`
    try { fs.renameSync(items, left) } catch (e) {
      say(`⚠ ЭЛЕМЕНТЫ НЕ ВОЗВРАЩЕНЫ: на месте ${items} во время сборки выросла другая папка, и её держит чужой процесс (${e.code ?? e.message}). Настоящая — ${asideDir(root)}.`)
      return false
    }
    say(`⚠ Во время сборки кто-то создал новую папку WEB4-ITEMS (чаще всего забытый сервер разработки элемента) — она отложена: ${left}`)
  }
  fs.renameSync(asideDir(root), items)
  say('Элементы возвращены в папку ядра.')
  return true
}

// ── ПЕРЕРИСОВКА СТРАНИЦ ЯДРА ПОСЛЕ СБОРКИ ───────────────────────────────────────────────────────────────────────────────
// ✗ 557 (2026-10-21): страницы ядра предрендериваются при сборке, а элементы в это время вынесены — меню собиралось без них (у
// встроенных не было дерева, у рождённых — пунктов «Документы»). Вынос только node_modules и сборок не помог: с остальным содержимым
// `WEB4-ITEMS` сборка падала тем же отказом на 2 ГБ. Поэтому элементы выносятся целиком, а когда ядро поднялось и элементы вернулись,
// ядро получает свой обычный сигнал «настройки сменились» (`/api/settings/changed`, ключ узла) и перерисовывает страницы по настоящим
// паспортам. Сигнал — следствие действия человека (сборки), а не таймер.
async function redrawCore(root, say = console.log) {
  let port = 24680
  try { port = JSON.parse(fs.readFileSync(path.join(root, 'logs', 'runtime.json'), 'utf8')).port ?? port } catch { /* по умолчанию */ }
  let key = ''
  try { key = /^SETTINGS_SECRET=(.*)$/m.exec(fs.readFileSync(path.join(root, '.env.local'), 'utf8'))?.[1]?.trim() ?? '' } catch { /* ключа нет */ }
  if (!key) { say('Перерисовка страниц ядра пропущена: нет ключа узла.'); return false }
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`http://localhost:${port}/api/health`, { signal: AbortSignal.timeout(3000) })).ok) break } catch { /* ещё стартует */ }
    await new Promise((r) => setTimeout(r, 2000))
  }
  try {
    const r = await fetch(`http://localhost:${port}/api/settings/changed`, { method: 'POST', headers: { 'x-settings-key': key }, signal: AbortSignal.timeout(60_000) })
    say(`Страницы ядра перерисованы по вернувшимся элементам: ${r.status}.`)
    return r.ok
  } catch (e) {
    say(`Страницы ядра не перерисованы: ${e instanceof Error ? e.message : e}`)
    return false
  }
}

module.exports = { HELPERS, WORKS, pm2run, pm2List, nodeApps, closeLid, openLid, held, closedNow, mendCut, startable, lids, noteLid, readState, backupNext, restoreNext, dropBackup, freeMb, itemsAside, itemsBack, redrawCore, backupDir, asideDir, stateFile }
