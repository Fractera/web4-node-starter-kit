// ТРИ КОМАНДЫ ЧЕЛОВЕКА: start · stop · status.
//
// 🔒 ЧЕЛОВЕК НЕ ДОЛЖЕН ЗНАТЬ СЛОВО «pm2». Рамка линии — пользователь, не знающий,
// что такое VS Code. Он говорит «запусти» и «останови»; чем это сделано внутри —
// наша забота, и завтра может смениться, не меняя его привычек.
//
// 🔒 ОДИНАКОВО НА WINDOWS, macOS И LINUX. Решение владельца 2026-09-18: «i need
// macos . linlx - all». Различия трёх систем собраны в одном месте — в функции
// `autostart()`, и каждое названо вслух: притворяться, что их нет, дороже, чем
// признать.

import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync, rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import os from 'node:os'
import { createRequire } from 'node:module'
import paths from '../lib/web4-items/paths.cjs'
import deployLock from '../lib/deploy/deploy-lock.cjs'
import { PROGRESS_ENV, progress } from './progress.mjs'
import { placeKind, tunnelAllowed } from '../lib/hosting/place.mjs'
import { runMigrations } from '../lib/deploy/migrations.mjs'
import { inside, liveList, removeOldNode } from './old-node.mjs'
// 553: сборка ядра при «закрытой крышке» — все процессы узла, кроме туннеля, на время сборки остановлены.
const { cleanEnv } = createRequire(import.meta.url)('../lib/node/clean-env.cjs')
const { closeLid, openLid, backupNext, restoreNext, dropBackup, itemsAside, itemsBack, redrawCore } = createRequire(import.meta.url)('../lib/deploy/quiet-build.cjs')
// 642-2: чтец сборки — журнал сборки ядра этому компьютеру, пока крышка закрыта (`lib/deploy/build-reader.cjs`).
const { startReader, stopReader } = createRequire(import.meta.url)('../lib/deploy/build-reader.cjs')
// 771 (the owner 2026-11-17: «как ты собираешься показывать мне что сейчас идёт сборка если в этот момент сервер недоступен»)
const buildNotice = createRequire(import.meta.url)('../lib/node/tg-build-notice.cjs')
// 642-4: причина отказа; проходящая (память, сеть) — один повтор `next build`, названный до него. Причина читается из журнала, куда
// пишет запустивший (кнопка, обновление узла); из терминала журнала нет — повтора нет.
const { causeOf } = createRequire(import.meta.url)('../lib/deploy/build-failure.cjs')
// 675-1, 675-3: агенты, которых остановит крышка, возвращаются после удачной сборки в те же разговоры (`lib/deploy/agent-return.cjs`).
const agentReturn = createRequire(import.meta.url)('../lib/deploy/agent-return.cjs')

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, '..')

// 741-1 (the owner approved 2026-11-14: «да, утверждаю 741 и D31–D37 -> go») — A SERVER'S NGINX FOLLOWS THE CORE'S GENERATOR. ✗ Before,
// only the launch, a new element name, certificates and the domain switch wrote it: a server launched earlier kept forwarding the
// client's name after every update (`lib/hosting/nginx.mjs`, F10 of the research). Now every start and every finished rebuild on a
// live server writes the file again and applies it only when it changed; `fractera-root nginx-apply` checks it with `nginx -t` and
// keeps the previous file when the new one fails. On a computer (no server phase) nothing happens. A failure is said, never fatal.
function reapplyServerEdge() {
  const { nodePhase } = createRequire(import.meta.url)('../lib/hosting/phase.cjs')
  if (nodePhase(root) !== 'live') return
  // 818-8: the node's public window for walled elements — the core's runtime.json is fresh after every start (lib/hosting/node-window.cjs).
  try {
    const w = createRequire(import.meta.url)('../lib/hosting/node-window.cjs').writeNodeWindow(root)
    if (!w.ok) console.log(`818-8: the node's window for walled elements not written — ${w.reason}`)
  } catch (e) { console.log(`818-8: the node's window for walled elements not written — ${e instanceof Error ? e.message : e}`) }
  // 982: the pages nginx shows for a silent element — who is off, the copies of gone and closed elements away, the rights the walls closed
  try {
    const load = createRequire(import.meta.url)
    const items = load('../lib/web4-items/paths.cjs')
    const services = load('../lib/web4-items/element-power.cjs').readRegistry(root).services ?? []
    load('../lib/hosting/server-pages.cjs').sync(root, services, (entry) => {
      try { return Boolean(JSON.parse(readFileSync(path.join(items.entryDir(entry), 'config', 'site-access.json'), 'utf8')).site) } catch { return false }
    })
  } catch (e) { console.log(`982: the pages for silent elements not opened — ${e instanceof Error ? e.message : e}`) }
  const last = (r) => String(r.stderr || r.stdout || r.error?.message || '').trim().split('\n').pop()
  const w = spawnSync(process.execPath, [path.join(root, 'scripts', 'server.mjs'), 'nginx', '--write', '--root', root], { cwd: root, encoding: 'utf8', timeout: 60_000 })
  if (w.status !== 0) { console.log(`741-1: nginx not regenerated — ${last(w)}`); return }
  const body = (text) => text.split('\n').filter((l) => !l.startsWith('# Managed by the Fractera node')).join('\n')
  let applied = ''
  try { applied = readFileSync('/etc/nginx/sites-available/fractera', 'utf8') } catch { /* never applied */ }
  const fresh = readFileSync(path.join(root, 'data', 'node', 'server-side', 'nginx', 'fractera.conf'), 'utf8')
  // 838: the «updating» page reaches nginx only through nginx-apply — a changed page alone re-applies too (✗ before: only a changed site did)
  let pageApplied = ''
  try { pageApplied = readFileSync('/var/www/fractera-maint/.fractera-updating.html', 'utf8') } catch { /* not copied yet */ }
  let pageSource = ''
  try { pageSource = readFileSync(path.join(root, 'scripts', 'dedicated-server', 'updating.html'), 'utf8') } catch { /* no page in this node */ }
  if (body(applied) === body(fresh) && pageApplied === pageSource) return
  const a = spawnSync('sudo', ['-n', '/usr/local/sbin/fractera-root', 'nginx-apply'], { encoding: 'utf8', timeout: 60_000 })
  console.log(a.status === 0 ? "741-1: the server's nginx re-applied from the core's generator" : `741-1: nginx NOT applied, the previous file stays — ${last(a)}`)
}

// 864 (Roma, 2026-11-27, Telegram 1733: «я хочу системное решение я хочу эту проблему закрыть если она существует») — A NAME ON A SERVER
// WITH ITS DOMAIN ON GETS ITS CERTIFICATE BY ITSELF. ✗ Paid twice on 2026-11-27: the node update gave birth to the native element
// «Маркетплейс» (`services-install`), nginx learned its name with 503 «being connected», and nothing issued its certificate — a birth
// through the element-address door starts `name-up.mjs`, a birth by an update never did. Every start and the end of every build on a
// live server now asks `namesToHeal` (the domain on, a required name without a certificate, not failed in the last hour, no run working)
// and starts `name-up.mjs` detached: nginx, public DNS, a certificate for every name pointing here, the HTTPS check. The start is the
// event — no timer. On a computer (no server phase) nothing happens; a failure is said, never fatal.
async function healServerNames() {
  try {
    const { nodePhase } = createRequire(import.meta.url)('../lib/hosting/phase.cjs')
    if (nodePhase(root) !== 'live') return
    const { domainState, namesToHeal } = await import('../lib/hosting/server-domain.mjs')
    const hosts = namesToHeal(domainState(root))
    if (hosts.length === 0) return
    const r = spawnSync(process.execPath, [path.join(root, 'scripts', 'spawn-free.mjs'), path.join(root, 'scripts', 'dedicated-server', 'name-up.mjs')], { cwd: root, stdio: 'ignore', timeout: 10_000, windowsHide: true })
    console.log(r.status === 0
      ? `864: ${hosts.join(', ')} — no certificate yet: it is being issued now (npm run server -- domain shows the run)`
      : `864: ${hosts.join(', ')} — no certificate, and its run did not start — npm run server -- certs`)
  } catch (e) { console.log(`864: the names' certificates were not checked — ${e instanceof Error ? e.message : e}`) }
}
const runtimeFile = path.join(root, 'logs', 'runtime.json')
const ecosystem = path.join(root, 'ecosystem.config.cjs')
const tunnelFile = path.join(root, 'logs', 'tunnel.json')

const isWindows = process.platform === 'win32'
const pm2 = isWindows ? 'pm2.cmd' : 'pm2'
const TASK_NAME = 'FracteraWEB4'

function pm2run(args, options = {}) {
  // shell только на Windows и только потому, что node отказывается запускать
  // `.cmd` без него (EINVAL, запрет после CVE-2024-27980). Подробности — в
  // `scripts/ensure-pm2.mjs`.
  // 1032: pm2 keeps the environment of whoever calls it for good — an update's, a build's, an agent's terminal's marks never reach the
  // core and its elements (lib/node/clean-env.cjs); a port asked for by hand (`PORT=… npm run serve:start`) does.
  return spawnSync(pm2, args, { encoding: 'utf8', shell: isWindows, windowsHide: true, stdio: options.quiet ? 'pipe' : 'inherit', env: cleanEnv({ root, keep: ['PORT', 'HOST'] }) })
}

function readTunnel() {
  try {
    return JSON.parse(readFileSync(tunnelFile, "utf8"))
  } catch {
    return null
  }
}

function readRuntime() {
  try {
    return JSON.parse(readFileSync(runtimeFile, 'utf8'))
  } catch {
    return null
  }
}

function ensurePm2() {
  const result = spawnSync(process.execPath, [path.join(here, 'ensure-pm2.mjs')], {
    encoding: 'utf8',
    stdio: 'inherit',
  })
  if (result.status !== 0) process.exit(result.status ?? 1)
}

// ─────────────────────────────────────────────────────────────────────────────

/**
 * Обязательные элементы узла, которых на этой машине нет (280-7).
 *
 * 🔒 ЗАЧЕМ. Клон узла несёт только `WEB4-ITEMS-REGISTRY/web4-items.json`: сами элементы (вход, данные,
 * сайт) приезжают установщиком из своих репозиториев по закреплённому тегу. README велит одну команду
 * — `serve:start`, — и без этой проверки человек получал ядро без входа, данных и сайта.
 * «Нет» — это нет отметки установки ИЛИ нет файла сервера, который она называет: сборка, прерванная
 * на Windows, стирала сервер и оставляла отметку (265-6).
 */
function missingElements() {
  let registry
  try {
    registry = JSON.parse(readFileSync(paths.REGISTRY_FILE, 'utf8'))
  } catch {
    return []
  }
  const out = []
  for (const s of registry.services || []) {
    if (s.required !== true) continue
    let stamp = null
    try {
      stamp = JSON.parse(readFileSync(path.join(paths.entryDir(s), '.install-stamp.json'), 'utf8'))
    } catch { /* не установлен */ }
    const server = stamp?.start?.args?.[0]
    const serverOk = !server || existsSync(path.join(stamp.start.cwd || paths.entryDir(s), server))
    if (!stamp || !serverOk) out.push(s.id)
  }
  return out
}

function ensureElements() {
  const missing = missingElements()
  if (missing.length === 0) {
    console.log('элементы узла на месте — установка не нужна')
    return
  }
  console.log(`ставлю элементы узла, которых здесь нет: ${missing.join(', ')} (npm run services:install)`)
  const r = spawnSync(process.execPath, [path.join(here, 'services-install.mjs')], { stdio: 'inherit', windowsHide: true })
  if (r.status !== 0) {
    // Узел поднимается и без них: ядро покажет, чего нет, а человек увидит причину выше.
    console.error('установка элементов завершилась с ошибкой — узел запускается без них; причина напечатана выше')
  }
}

async function start() {
  // 738-7: THERE IS NO MOVE ANY MORE (the owner, 2026-11-14: «Никакого переезда нет есть просто запуск сервера … в данном локальном
  // компьютере меняться ничего не должно»). A mark left by 737's move (`data/node/moved.json`) is set aside, never obeyed: ✗ that night
  // it kept this computer's node down from 23:14 until someone moved it away by hand at 08:40. This computer always starts.
  {
    const mark = path.join(root, 'data', 'node', 'moved.json')
    if (existsSync(mark)) {
      const kept = path.join(root, 'data', 'node', 'server', 'done')
      mkdirSync(kept, { recursive: true })
      renameSync(mark, path.join(kept, `moved-${Date.now()}.json`))
      console.log('737: the move mark is set aside (data/node/server/done/) — this computer starts as always')
    }
  }
  // 743-3: the transitions of a new version (the place record of 741-2 among them) — one ledger, whichever entry point comes first.
  try { await runMigrations(root, 'start') } catch (e) { console.log(`migrations were not run — ${e.message}`) }
  // 553: оборванная сборка при «закрытой крышке» оставила узел остановленным — список в data/node/quiet-build.json.
  openLid(root)
  // 369: не в облачной сессии Claude Code; 368: только из прямого форка оригинала Fractera — обе проверки до установки элементов.
  const local = spawnSync(process.execPath, [path.join(here, 'check-local.mjs')], { stdio: 'inherit', windowsHide: true })
  if (local.status !== 0) process.exit(1)
  spawnSync(process.execPath, [path.join(here, 'ensure-env.mjs')], { stdio: 'inherit', windowsHide: true })
  const origin = spawnSync(process.execPath, [path.join(here, 'check-origin.mjs')], { stdio: 'inherit', windowsHide: true })
  if (origin.status !== 0) process.exit(1)
  // 372-3: этот запуск ставит элементы сам — значит это первая установка (браузер откроется один раз, в конце).
  const freshInstall = missingElements().length > 0
  ensureElements()
  // 645-4: три последних этапа первой установки — строки `===PROGRESS===` (только под `npm run launch`).
  progress('start')
  // Процессы узла (pm2) метку не наследуют: иначе `node:update` и `services:install` из панели печатали бы строки установки.
  delete process.env[PROGRESS_ENV]
  ensurePm2()
  // 372: бит запуска spawn-helper терминала (macOS/Linux) — и для узлов, поставленных до этой правки.
  spawnSync(process.execPath, [path.join(here, 'ensure-pty.mjs')], { stdio: 'inherit', windowsHide: true })
  // 🛑 ТУННЕЛЬ — НЕ ЗДЕСЬ (371-1, измерено 2026-10-02): `pm2 start ecosystem` целиком поднимал и перезапускал быстрый
  // туннель при КАЖДОМ запуске — адрес менялся молча, хотя `publish()` написан ровно затем, чтобы живой адрес не трогать.
  // Туннелем распоряжается только `publish()`, ниже.
  const require = createRequire(import.meta.url)
  const names = require(ecosystem).apps.map((a) => a.name).filter((n) => n !== 'fractera-web4-tunnel')
  // 567: выключенные элементы в ecosystem не попадают — назвать их, чтобы «не поднялся» не читалось как отказ.
  {
    const power = require('../lib/web4-items/element-power.cjs')
    for (const s of power.readRegistry(root).services || []) {
      const off = power.offOf(s)
      if (off) console.log(`  ${s.id}: выключен (${power.reasonIn(off, 'ru')}) — не запускаю`)
    }
  }
  // 663-6: личные сторожа элементов прежних версий — из pm2 (их заменил один `fractera-elements-watch`, он в списке выше).
  require('../lib/web4-items/elements-watch.cjs').dropLegacyWatchers(root)
  const result = pm2run(['start', ecosystem, '--only', names.join(',')])
  if (result.status !== 0) {
    console.error('Запустить не удалось. Журнал: logs/web4-err.log')
    process.exit(1)
  }
  // Сервер поднимается не мгновенно: Next собирает страницы. Адрес берётся из
  // файла, который пишет САМ сервер, — поэтому он верен и после уступки порта;
  // ответа двери здоровья ждём по факту, а не фиксированной паузой.
  const url = await waitLocal(120000)
  if (!url) {
    console.log('\nWEB4 запускается. Через минуту проверьте: npm run serve:status')
    return
  }
  // 🔒 ПЕРВЫЙ ЗАПУСК САМ ВЫХОДИТ В ИНТЕРНЕТ (371-1). Слово владельца 2026-10-02: «Вся архитектура строилась на идее того
  // что сразу в момент первого запуска весь проект подключается к временному домену cloudflare» и «да, поднимай временный
  // адрес автоматически при первом запуске». 🪦 Прежний закон «выход в интернет — отдельное решение человека» отменён.
  // Человек, сам убравший сайт из интернета (`serve:unpublish`), обратно без своей команды не выводится.
  // Свой домен подключён — узел уже в интернете постоянным адресом, и временный открыл бы пульт без входа зря.
  let ownDomain = null
  try { ownDomain = JSON.parse(readFileSync(path.join(root, 'logs', 'domain.json'), 'utf8')).hostname || null } catch { /* домена нет */ }
  // 741-4: a server never opens a quick tunnel — its face is nginx; the decision lives in `lib/hosting/place.mjs` (`tunnelAllowed`).
  if (tunnelAllowed({ kind: placeKind(root), unpublished: Boolean(readTunnel()?.unpublished), ownDomain })) {
    progress('tunnel')
    await publish({ quietPrice: true })
  }
  reapplyServerEdge()
  await healServerNames()
  // 🪦 551-5 «при первом запуске рождаются два платёжных кастомных элемента» снято шагом 573-2 (владелец 2026-10-22: «платёжный шлюз в
  // страйп сделать нативного элементом доступным по умолчанию … По умолчанию … он остается выключен»): Stripe — нативный элемент реестра,
  // его ставит установщик выключенным; второй платёжный элемент владелец удаляет сам.
  progress('warm')
  await refreshPages(url)
  await printAddresses(url, freshInstall)
}

// 🔒 ПЕРЕРИСОВАТЬ СТРАНИЦЫ ПУЛЬТА И САЙТА, КОГДА ВСЕ ЭЛЕМЕНТЫ ОТВЕЧАЮТ (371-7). ✗ Измерено на Mac 2026-10-02: пульт без шапки
// и подвала, сайт root в Preview без шапки. Причина — порядок установки: пульт собирается (`npm run build`) раньше, чем
// `serve:start` ставит сайт root, а шапку и подвал пульт берёт у root (`/api/shell`) в момент отрисовки — страницы
// предрендерились без них и жили так до первой перерисовки ISR (`revalidate = 600`): владелец увидел шапку только после
// смены языка через 10+ минут. Лечение — та же дверь, которой настройки сбрасывают кэш (`/api/revalidate`), и по два захода
// на главную каждого языка: пульт после сброса отдаёт свежую страницу сразу (MISS), сайт — сначала старую (STALE) и
// перерисовывает в фоне. Это шаг запуска, а не поведение системы: ни таймеров, ни повторов.
async function refreshPages(coreUrl) {
  let rootPort = null
  try { rootPort = (JSON.parse(readFileSync(paths.REGISTRY_FILE, 'utf8')).services || []).find((s) => s.id === 'root')?.port ?? null } catch { /* реестра нет */ }
  const langs = (await ask(`${coreUrl}/api/health`)).body?.langs ?? ['en']
  const targets = [coreUrl, ...(rootPort ? [`http://localhost:${rootPort}`] : [])]
  for (const base of targets) {
    // Сайт root поднимается дольше ядра — ждём его ответа, иначе он отрисует пустую шапку ещё раз.
    for (let i = 0; i < 60 && !(await ask(`${base}/${langs[0]}`)).ok; i++) await new Promise((res) => setTimeout(res, 2000))
    try { await fetch(`${base}/api/revalidate`, { method: 'POST', signal: AbortSignal.timeout(15000) }) } catch { /* дверь не ответила — страницы перерисует ISR */ }
    for (const lang of langs) {
      await ask(`${base}/${lang}`)
      await new Promise((res) => setTimeout(res, 1500))
      await ask(`${base}/${lang}`)
    }
  }
}

// Ждёт, пока сервер узла ответит локально: адрес — из `logs/runtime.json`, ответ — дверь `/api/health`.
async function waitLocal(ms) {
  const until = Date.now() + ms
  while (Date.now() < until) {
    const runtime = readRuntime()
    if (runtime?.port) {
      const url = `http://${runtime.hostname || 'localhost'}:${runtime.port}`
      const r = await ask(`${url}/api/health`)
      if (r.ok) return url
    }
    await new Promise((res) => setTimeout(res, 2000))
  }
  return null
}

// 🔒 ТРИ АДРЕСА, У КАЖДОГО НАЗВАН АДРЕСАТ (371-1). ✗ оплачено на Mac 2026-10-02: агент отдал `localhost:24680` без
// подписи, человек ждал сайт и попал в пульт. Пульт — это ядро (на него смотрит быстрый туннель — решение владельца того
// же дня: «пусть на старте пользователь попадает в панель … без авторизации»); сайт — элемент `root` на своём порту.
async function printAddresses(coreUrl, freshInstall = false) {
  let rootPort = null
  try {
    const registry = JSON.parse(readFileSync(paths.REGISTRY_FILE, 'utf8'))
    rootPort = (registry.services || []).find((s) => s.id === 'root')?.port ?? null
  } catch { /* реестра нет */ }
  const tunnel = readTunnel()
  const internet = tunnel?.url && !tunnel.dead ? tunnel.url : null
  let own = null
  let architectHost = null
  try {
    const d = JSON.parse(readFileSync(path.join(root, 'logs', 'domain.json'), 'utf8'))
    own = d.hostname || null
    architectHost = d.architectHostname || null
  } catch { /* домена нет */ }
  // 🔒 ИТОГ — ОДНА ССЫЛКА (372-3). Слово владельца 2026-10-02: «заканчивается установка и ссылка: Здесь начинается ваша
  // путешествия в мире WEB4: адрес сети интернет открывающий административную панель». ✗ 371 печатал три равных адреса — человек
  // не знал, какой его. Главная строка — пульт в интернете (свой домен → `architect.<зона>`, иначе временный адрес); адреса этого
  // компьютера — ниже, справкой. Агент отдаёт человеку только главную строку (README).
  // 🪦 372-3 «главная строка — пульт» отменено 2026-10-24 (шаг 587-6), владелец: «сразу после успешного развёртывания проекта наш
  // bootstrap должен возвращать именно эту страницу» — главную root (первый экран агента, 587-3). Главная строка и окно браузера —
  // root: свой домен → корень зоны (root отвечает там), иначе сайт на этом компьютере (быстрый туннель смотрит на пульт, 371).
  // Пульт в интернете — строкой ниже.
  const panel = own ? `https://${architectHost || own}` : internet ?? coreUrl
  const journey = own ? `https://${own}` : rootPort ? `http://localhost:${rootPort}` : panel
  console.log('')
  console.log(`===PUBLIC_URL=== ${journey}`)
  console.log(`Здесь начинается ваше путешествие в мире WEB4: ${journey}`)
  console.log(`Your journey into the world of WEB4 starts here: ${journey}`)
  console.log(`===PANEL_URL=== ${panel}`)
  console.log(`Пульт узла: ${panel}`)
  console.log('')
  console.log('===ADDRESSES=== (справка: на этом компьютере)')
  console.log(`Пульт узла на этом компьютере: ${coreUrl}`)
  console.log(`Сайт на этом компьютере: ${rootPort ? `http://localhost:${rootPort}` : 'элемент root не установлен'}`)
  if (!own && internet) printAddressPrice()
  if (freshInstall) openOnce(journey)
}

// 🔒 ОТКРЫТЬ ССЫЛКУ В БРАУЗЕРЕ — ОДИН РАЗ, ПОСЛЕ ПЕРВОЙ УСТАНОВКИ (372-3). Слово владельца 2026-10-02: «вместо того чтобы
// показывать мне эту ссылку он сразу бы открывал её в браузере». Только один раз на узел (метка `logs/browser-opened.json`):
// повторные `serve:start` (агент перезапускает узел, автозапуск) окон не открывают. Браузер по умолчанию средствами ОС:
// macOS `open`, Windows `rundll32 url.dll,FileProtocolHandler` (без cmd — без экранирования), Linux `xdg-open`; не вышло (нет экрана, сервер без браузера) — молча, ссылка напечатана выше.
function openOnce(url) {
  const mark = path.join(root, 'logs', 'browser-opened.json')
  if (!url || existsSync(mark)) return
  try { writeFileSync(mark, JSON.stringify({ url, at: new Date().toISOString() }) + '\n') } catch { return }
  const [cmd, args] = isWindows ? ['rundll32', ['url.dll,FileProtocolHandler', url]]
    : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]]
  try { spawnSync(cmd, args, { stdio: 'ignore', windowsHide: true, timeout: 15000 }) } catch { /* без браузера — ссылка напечатана */ }
}

function stop() {
  // Останавливаем обоих жителей: сторож, оставленный один, перезапускал бы
  // сервер, который человек только что попросил остановить, — и выглядело бы
  // это как «кнопка не работает».
  pm2run(['stop', 'fractera-web4-watch'], { quiet: true })
  pm2run(['stop', 'fractera-web4'], { quiet: true })
  console.log('WEB4 остановлен. Запустить снова: npm run serve:start')
}

// ── СНЯТЬ УЗЕЛ С МАШИНЫ ЦЕЛИКОМ (371-3) ─────────────────────────────────────
//
// 🔒 ЗАЧЕМ. «Один компьютер — один узел» (369): `check-local` отказывает, пока в pm2 или в его снимке `dump.pm2` числится
// `fractera-web4` из другой папки. ✗ Оплачено на Mac 2026-10-02: узел встал не в ту папку, а команды, которая убирает его,
// не было — повторить установку можно было только ручной чисткой pm2. `serve:stop` останавливает, но снимок остаётся.
//
// 🔒 ЧТО СНИМАЕТСЯ: все процессы pm2 этого узла (ядро, сторож, оба туннеля, элементы и их сторожа) — по имени И по папке
// (рабочая папка процесса внутри папки узла: чужие процессы pm2 человека не трогаются); снимок пересохраняется
// (`pm2 save --force` — без него пустой список не пишется, и снимок продолжал бы числить узел); файл автозапуска Windows
// удаляется. 🛑 ЧЕГО НЕ ДЕЛАЕТ: не удаляет папку и данные (путь печатается — удаляет человек), не трогает Cloudflare (туннель
// и DNS своего домена остаются в аккаунте человека), не снимает `pm2 startup` на macOS/Linux (ему нужен sudo, и им могут
// пользоваться другие программы человека — без узла в снимке он не поднимает ничего нашего).
//
// 🔒 ТОЛЬКО С `--yes`: без него печатает, что будет снято, и ничего не меняет. Сайты узла перестают отвечать сразу.
// 934-E0: what this node is on this computer and how it comes off — the same module as the install (`scripts/old-node.mjs`): every
// `fractera-*` process inside this folder (✗ the old filter `^fractera-(web4|svc-)` left the gatekeeper and the elements' watch running
// and saved while it said «сняты»), its entries in pm2's saved list, its own macOS LaunchAgent. The folder and its data stay.
function remove() {
  const startupFile = isWindows
    ? path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', `${TASK_NAME}.cmd`)
    : null
  const mine = (liveList() ?? []).filter((a) => /^fractera-/.test(a.name ?? '') && inside(root, a.cwd))
  console.log(`Узел в папке: ${root}`)
  console.log(`Процессы узла (${mine.length}): ${mine.map((a) => a.name).join(', ') || 'нет'}`)
  if (startupFile && existsSync(startupFile)) console.log(`Автозапуск: ${startupFile}`)
  if (!process.argv.includes('--yes')) {
    console.log('\nНичего не изменено. Снять узел с этого компьютера (сайты перестанут отвечать): npm run serve:remove -- --yes')
    return
  }
  if (deployLock.isRunning()) {
    console.error('Идёт развёртывание элемента — дождитесь его окончания и повторите.')
    process.exit(1)
  }
  const r = removeOldNode(root)
  if (r.reason === 'no-pm2') {
    console.error('pm2 работает, но его команды не нашлось — node scripts/ensure-pm2.mjs, затем повторите.')
    process.exit(1)
  }
  // 🛑 Файл автозапуска Windows ОДИН на учётную запись (`pm2 resurrect`), а не на папку узла. ✗ Измерено 2026-10-02: снятие пробного
  // узла рядом с живым удалило и автозапуск живого. Поэтому он удаляется, только если в pm2 не осталось ни одного ядра узла.
  const otherCore = (liveList() ?? [{ name: 'fractera-web4' }]).some((a) => /^fractera-(web4|agi)$/.test(a.name ?? ''))
  if (startupFile && existsSync(startupFile) && !otherCore) {
    try { rmSync(startupFile) } catch (error) { console.error(`Файл автозапуска не удалён: ${error.message}`) }
  }
  if (!r.ok) {
    console.error(`Не сняты: ${r.left.join(', ')}`)
    process.exit(1)
  }
  console.log(`===NODE_REMOVED=== ${root}`)
  console.log('Процессы узла сняты, автозапуск убран. Папку с проектом и его данными удалите сами, если она не нужна.')
  console.log('Туннель и записи DNS своего домена (если подключали) остаются в вашем аккаунте Cloudflare.')
}

async function status() {
  const list = pm2run(['jlist'], { quiet: true })
  let apps = []
  try {
    apps = JSON.parse(list.stdout)
  } catch {
    console.log('WEB4 не запущен (pm2 не отвечает или ничего не запущено).')
    return
  }

  // 781-5: whether the node comes back by itself after a reboot — said first, it is what the person loses silently.
  try {
    const a = createRequire(import.meta.url)('../lib/node/autostart.cjs').state()
    if (a.on === true) console.log(`автозапуск при включении компьютера: включён (${a.how === 'launch-agent' ? 'агент launchd узла' : 'pm2 startup'})`)
    else if (a.on === false) console.log('⚠ автозапуск при включении компьютера: ВЫКЛЮЧЕН — после перезагрузки узел не поднимется сам (Пульт → «Автозапуск», или окно в панели)')
  } catch { /* the line is a convenience */ }

  const server = apps.find((a) => a.name === 'fractera-web4')
  const watch = apps.find((a) => a.name === 'fractera-web4-watch')

  if (!server) {
    console.log('WEB4 не запущен. Запустить: npm run serve:start')
    return
  }

  const runtime = readRuntime()
  const url = runtime?.port ? `http://${runtime.hostname || 'localhost'}:${runtime.port}` : null

  console.log(`процесс: ${server.pm2_env.status}, pid ${server.pid}, перезапусков ${server.pm2_env.restart_time}`)
  console.log(`сторож здоровья: ${watch ? watch.pm2_env.status : 'не запущен'}`)
  console.log(`адрес: ${url ?? 'неизвестен — сервер ещё не поднимался'}`)

  // 🔒 СОСТОЯНИЕ ПРОЦЕССА И ЖИВОСТЬ САЙТА — РАЗНЫЕ ВОПРОСЫ, И СПРАШИВАЮТСЯ ОНИ
  // ОТДЕЛЬНО. Весь шаг 232 стоит на том, что `online` ничего не обещает.
  //
  // 🔒 И СЛОВО «ЛОКАЛЬНО» ЗДЕСЬ ОБЯЗАТЕЛЬНО. ✗ оплачено 2026-09-19: строка
  // «сайт отвечает: 200» стояла рядом со строкой о публичном адресе и читалась
  // как ответ на вопрос «виден ли сайт из интернета». Сайт был виден только
  // хозяину машины, а в интернете три часа висела ошибка 1016.
  let localCommit = null
  if (url) {
    const local = await ask(`${url}/api/health`)
    localCommit = local.body?.commit ?? null
    console.log(
      local.ok
        ? `сайт отвечает локально: 200, сборка ${localCommit ?? 'неизвестна'}`
        : `⚠ процесс жив, но сайт не отвечает локально (${local.status}) — сторож перезапустит его сам`,
    )
  }

  await reportServices(apps)
  await reportInternet(apps, localCommit)
  await reportDomain(apps, localCommit)
}

// 🔒 СОСТАВ УЗЛА ПЕЧАТАЕТСЯ ИЗМЕРЕНИЕМ, А НЕ ПЕРЕСКАЗОМ РЕЕСТРА (257-5).
//
// ✗ Оплачено дважды в этом проекте: прибор, печатающий запомненное значение,
// врёт именно тогда, когда на него полагаются. Реестр говорит, КАК ЗАДУМАНО;
// сеть говорит, КАК ЕСТЬ, и расхождение между ними и есть отказ. Поэтому у
// каждого элемента спрашивается его собственная дверь здоровья — та, которую он
// назвал в паспорте, — и ответ печатается рядом с состоянием процесса.
// ✗ 2026-11-29 (fractera.ai): the status printed the registry's pin v1.3.48 while Stripe's folder stood at v1.3.47 plus its own commits —
// the agents looked for code that was not there. The version comes from the folder; the pin is named only where the two differ.
// `.git` first: without it git would answer with the core's own tags. `safe.directory`: behind the wall the folder has another owner.
function folderVersion(dir) {
  if (!existsSync(path.join(dir, '.git'))) return null
  const r = spawnSync('git', ['-c', `safe.directory=${dir}`, '-C', dir, 'describe', '--tags', '--always'], { encoding: 'utf8', windowsHide: true, timeout: 10_000 })
  return r.status === 0 && r.stdout.trim() ? r.stdout.trim() : null
}
const versionWords = (s) => {
  const at = folderVersion(paths.entryDir(s))
  if (!at) return `⚠ версию папки не прочитать (в реестре ${s.version})`
  if (at === s.version) return at
  // a born element lives on its own commits by design: the difference is its normal state, not a warning
  return s.born ? `${at} (свой код, в реестре ${s.version})` : `⚠ в папке ${at}, в реестре ${s.version}`
}

async function reportServices(apps) {
  let registry
  try {
    registry = JSON.parse(readFileSync(paths.REGISTRY_FILE, 'utf8'))
  } catch {
    return // реестра нет — узлу нечего докладывать
  }
  const services = registry.services || []
  if (services.length === 0) return

  console.log('')
  console.log('сменные элементы узла:')

  for (const s of services) {
    const proc = apps.find((a) => a.name === `fractera-svc-${s.id}`)
    // 663-6: сторож у всех элементов один — `fractera-elements-watch`.
    const watch = apps.find((a) => a.name === 'fractera-elements-watch')

    let stamp = null
    try {
      stamp = JSON.parse(readFileSync(path.join(paths.entryDir(s), '.install-stamp.json'), 'utf8'))
    } catch { /* не установлен */ }

    if (!stamp) {
      console.log(`  ${s.id} — ${s.version} — ОБЪЯВЛЕН, НО НЕ УСТАНОВЛЕН. Поставить: npm run services:install`)
      continue
    }

    const parts = [`${s.id} — ${versionWords(s)} — порт ${s.port ?? 'не назначен'}`]
    parts.push(`процесс: ${proc ? proc.pm2_env.status : 'не запущен'}`)
    parts.push(`сторож: ${watch ? watch.pm2_env.status : 'не запущен'}`)

    if (s.port && stamp.health) {
      const r = await ask(`http://127.0.0.1:${s.port}${stamp.health}`)
      parts.push(r.ok
        ? `дверь ${stamp.health} отвечает локально: 200`
        : `⚠ дверь ${stamp.health} НЕ отвечает (${r.status})`)
    } else {
      parts.push('дверь здоровья не объявлена — проверить нечем')
    }

    console.log('  ' + parts.join(' · '))
  }
}


// ПОСТОЯННЫЙ АДРЕС ЧЕЛОВЕКА — ОТДЕЛЬНОЙ СТРОКОЙ, И ТОЖЕ ИЗМЕРЯЕТСЯ (259-4).
//
// 🔒 У КАЖДОЙ СТРОКИ НАЗВАН АДРЕСАТ. Двусмысленная правда работает как ложь: ✗
// оплачено 2026-09-19, когда «сайт отвечает: 200» о localhost читалось как ответ
// на вопрос «виден ли сайт снаружи». Поэтому здесь сказано «свой домен», и
// проверяется он запросом ПО ЭТОМУ ИМЕНИ через интернет, а не чтением файла.
async function reportDomain(apps, localCommit) {
  let domain = null
  try { domain = JSON.parse(readFileSync(path.join(root, "logs", "domain.json"), "utf8")) } catch { /* домен не подключали */ }
  if (!domain?.hostname) {
    console.log("свой домен: не подключён (вкладка «Активация домена» в слое архитектора)")
    return
  }

  const app = apps.find((a) => a.name === "fractera-web4-domain")
  const alive = app && app.pm2_env.status === "online"
  const probe = await ask(`https://${domain.hostname}/api/health`)

  if (probe.ok) {
    console.log(`свой домен: https://${domain.hostname} — отвечает, сборка ${probe.body?.commit ?? "неизвестна"}`)
    if (localCommit && probe.body?.commit && probe.body.commit !== localCommit) {
      console.log(`⚠ по домену отвечает ДРУГАЯ сборка (${probe.body.commit}), локально — ${localCommit}`)
    }
    return
  }

  // 🛑 «ПРОЦЕСС ЖИВ» И «АДРЕС ОТВЕЧАЕТ» — РАЗНЫЕ ФАКТЫ, И РАСХОЖДЕНИЕ НАЗЫВАЕТСЯ.
  // Именно оно и есть отказ: cloudflared переживает смерть своего туннеля.
  console.log(`⚠ свой домен: https://${domain.hostname} — НЕ ОТВЕЧАЕТ (${probe.status})`)
  console.log(`⚠ житель туннеля: ${alive ? "online — процесс жив, а адрес молчит" : "не запущен"}`)
  if (!alive) console.log("⚠ поднять: npx pm2 start ecosystem.config.cjs --only fractera-web4-domain")
}
// 🔒 «РАБОТАЕТ ЛОКАЛЬНО» И «ВИДЕН ИЗ ИНТЕРНЕТА» — РАЗНЫЕ ВОПРОСЫ, И ВТОРОЙ
// ИЗМЕРЯЕТСЯ, А НЕ ВСПОМИНАЕТСЯ. Файл `logs/tunnel.json` говорит, как было
// ЗАДУМАНО; сеть говорит, как ЕСТЬ. ✗ оплачено 2026-09-19: команда печатала
// адрес из файла, пока Cloudflare отдавал по нему ошибку 1016, — прибор врал
// ровно там, где на него полагались, и простой нашёл человек, а не он.
async function reportInternet(apps, localCommit) {
  const tunnel = apps.find((a) => a.name === 'fractera-web4-tunnel')
  if (!tunnel || tunnel.pm2_env.status !== 'online') {
    console.log('в интернете: нет (включить: npm run serve:publish)')
    return
  }

  const state = readTunnel()
  if (!state?.url) {
    console.log('в интернете: адрес ещё не получен, подождите несколько секунд')
    return
  }

  const probe = await ask(`${state.url}/api/health`)

  if (probe.ok) {
    console.log(`в интернете: ${state.url} — отвечает, сборка ${probe.body?.commit ?? 'неизвестна'}`)
    // 🔒 РАЗОШЁЛСЯ ХЭШ — ЗНАЧИТ СНАРУЖИ ОТВЕЧАЕТ НЕ ТОТ ПРОЦЕСС. Тот же класс,
    // что сирота на порту: снаружи всё выглядит работающим, а показывается
    // чужая сборка. Молчать об этом нельзя.
    if (localCommit && probe.body?.commit && probe.body.commit !== localCommit) {
      console.log(`⚠ снаружи отвечает ДРУГАЯ сборка (${probe.body.commit}), локально — ${localCommit}`)
    }
  } else if (probe.status === 'имя не резолвится') {
    // Это и есть Error 1016: быстрый туннель удалён со стороны Cloudflare.
    console.log(`⚠ в интернете: ${state.url} — АДРЕС МЁРТВ (имя не резолвится)`)
    if (state.deadSince) console.log(`⚠ дозорный заметил это ${state.deadSince}`)
    console.log('⚠ сайт локально работает — это протух адрес, а не сломался сайт.')
    console.log('⚠ Вернитесь в чат и попросите агента обновить адрес сайта')
    console.log('⚠ (или выполните сами: npm run serve:publish).')
    // 🔒 Почему не поднимается сам — решение владельца 2026-09-19: адрес при
    // перезапуске всегда новый, и менять ссылку за спиной человека нельзя.
  } else {
    console.log(`⚠ в интернете: ${state.url} — не отвечает (${probe.status})`)
    console.log('⚠ сайт локально работает. Если повторится — поднимите новый адрес: npm run serve:publish')
  }

  // Смена адреса — событие для человека: по прежней ссылке кто-то уже мог
  // прийти, и она не воскреснет никогда.
  if (state.rotations > 0 && state.previousUrl) {
    console.log(`адрес менялся ${state.rotations} раз(а), последний раз ${state.rotatedAt}:`)
    console.log(`прежний ${state.previousUrl} больше не работает`)
  }
}

// Один опрос на всю команду — и для локального адреса, и для публичного. Род
// отказа различается: «имя не резолвится» значит, что туннеля больше нет, а
// таймаут значит, что он есть и молчит.
async function ask(target) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(target, { signal: controller.signal, cache: 'no-store' })
    const body = await response.json().catch(() => null)
    return { ok: response.ok, status: response.status, body }
  } catch (error) {
    if (error?.name === 'AbortError') return { ok: false, status: 'таймаут', body: null }
    const text = String(error?.cause?.code || error?.code || error?.message || '')
    if (/ENOTFOUND|EAI_AGAIN/i.test(text)) return { ok: false, status: 'имя не резолвится', body: null }
    return { ok: false, status: 'нет ответа', body: null }
  } finally {
    clearTimeout(timer)
  }
}

// ── АВТОЗАПУСК ПРИ ВКЛЮЧЕНИИ КОМПЬЮТЕРА ──────────────────────────────────────
//
// 🛑 ЗДЕСЬ ТРИ СИСТЕМЫ РАСХОДЯТСЯ, И ЭТО НЕ НАШ ВЫБОР. Способ «поднять программу
// при загрузке» принадлежит операционной системе: Linux — systemd, macOS —
// launchd, Windows — служба или Планировщик. pm2 умеет первые два сам; Windows
// он НЕ поддерживает — `pm2 startup` там отвечает отказом. Притворяться, что
// поддерживает, нельзя: человек узнал бы правду только следующей перезагрузкой.
function autostart() {
  // 781-5: macOS — the node's own user LaunchAgent, no sudo (lib/node/autostart.cjs); the list is saved only when complete.
  if (process.platform === 'darwin') {
    const out = createRequire(import.meta.url)('../lib/node/autostart.cjs').enable(root)
    if (out.ok) console.log(`Готово: узел будет подниматься при входе в систему (${out.file}). Проверить после перезагрузки: npm run serve:status`)
    else console.log(`Автозапуск не включён: ${out.reason}${out.missing ? ` — не в сети: ${out.missing.join(', ')}` : ''}`)
    return
  }
  pm2run(['save'], { quiet: true })

  if (!isWindows) {
    console.log(`Прошу ${process.platform === 'darwin' ? 'launchd' : 'systemd'} поднимать WEB4 при входе…`)
    const result = pm2run(['startup'])
    if (result.status !== 0) {
      console.log('\npm2 напечатал команду, которую нужно выполнить от администратора — скопируйте её выше.')
    }
    console.log('Готово. Проверить после перезагрузки: npm run serve:status')
    return
  }

  // Windows: файл в папке автозагрузки. Windows выполняет её содержимое при
  // каждом входе пользователя; `pm2 resurrect` поднимает ровно тот набор
  // процессов, который сохранил `pm2 save`.
  //
  // 🛑 ПОЧЕМУ НЕ ПЛАНИРОВЩИК ЗАДАЧ, ХОТЯ ОН ПРАВИЛЬНЕЕ ПО УЧЕБНИКУ. Измерено
  // 2026-09-18: `schtasks /create` на этой машине отвечает `Access is denied`
  // и с `/ru`, и без него — нужен терминал администратора. Человек, ставящий
  // WEB4, администратором не является и не должен им становиться ради сайта на
  // своём же компьютере. Папка автозагрузки прав не требует вовсе.
  //
  // ✗ ПО ДОРОГЕ ОПЛАЧЕНО ВТОРОЕ, И ОНО ПЕРЕЖИВЁТ ЭТОТ ВЫБОР: имя учётной записи
  // нельзя собирать из `os.hostname()`. На этой машине hostname =
  // `BOLSHIYANOV-ASUSF1500`, а `USERDOMAIN` = `BOLSHIYANOV-ASU`: имя NetBIOS
  // обрезано до пятнадцати символов. Отказ «No mapping between account names and
  // security IDs» ждал бы ровно того человека, чей компьютер назван длинно.
  const startupDir = path.join(
    process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'),
    'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup',
  )
  const startupFile = path.join(startupDir, `${TASK_NAME}.cmd`)

  // Путь к pm2 записывается ПОЛНЫЙ. При входе в систему PATH собран иначе, чем в
  // открытом терминале, и короткое имя `pm2` может не найтись — а отказ в этот
  // момент никто не увидит: окна нет.
  const pm2Path = path.join(process.env.APPDATA || '', 'npm', 'pm2.cmd')
  const pm2Call = existsSync(pm2Path) ? `"${pm2Path}"` : 'pm2'

  try {
    mkdirSync(startupDir, { recursive: true })
    writeFileSync(
      startupFile,
      ['@echo off', 'rem WEB4 Fractera — автозапуск при входе в систему (npm run serve:autostart)', `call ${pm2Call} resurrect`, ''].join('\r\n'),
    )
  } catch (error) {
    console.error(`Не удалось записать файл автозапуска: ${error.message}`)
    process.exit(1)
  }

  console.log(`Автозапуск включён: ${startupFile}`)
  console.log('WEB4 поднимется при следующем входе в систему. Проверить: npm run serve:status')
}

// ── ПЕРЕСБОРКА ───────────────────────────────────────────────────────────────
//
// 🔒 ЦЕНА ПРОДАКШНА: собранный сайт не перечитывает исходники. Поправил код —
// пересобери, иначе страница отдаёт прежнюю сборку, и это выглядит как «правка
// не применилась». В режиме разработки пересборки не нужно, но там каждая
// страница компилируется при заходе — ровно то, от чего мы ушли.
// 337-1: перезапуск ядра посреди развёртывания элемента — ✗ 2026-09-29 он оборвал развёртывание mzjce и оставил вечный
// спиннер. Развёртывание теперь живёт вне дерева ядра, но отказ на старте и ожидание перед перезапуском остаются: одна
// тяжёлая сборка за раз на машине человека.
function waitDeploy() {
  if (!deployLock.isRunning()) return
  console.log("Идёт развёртывание элемента — жду его окончания, прежде чем перезапустить сайт…")
  while (deployLock.isRunning()) spawnSync(process.execPath, ["-e", "setTimeout(()=>{},5000)"])
}

async function rebuild() {
  // 807 (the owner, 2026-11-19: «живая лента которую я видел раньше … уже несколько дней не существует а вместо этого я вижу голубую
  // экран с одной единственной палочкой»): measured by a watcher through a whole build 19:56–20:02 — the reader answered every 15 s with
  // ZERO lines: a bare `serve:rebuild` (the way an agent builds) gave it no log file, only the button and the update did. Now a build
  // without a log writes its own: this process runs the same rebuild as its child, the child's output going STRAIGHT into
  // `logs/core-build.log` (no pipe through this process: if it dies with an agent's session, the build is not cut by a broken pipe),
  // and this process echoes the file's new lines here while it lives.
  if (!process.env.FRACTERA_BUILD_LOG) {
    const { spawn } = await import('node:child_process')
    const { openSync, closeSync, readSync, fstatSync } = await import('node:fs')
    const file = path.join(root, 'logs', 'core-build.log')
    mkdirSync(path.dirname(file), { recursive: true })
    const fd = openSync(file, 'w')
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), 'rebuild'], { cwd: root, env: { ...process.env, FRACTERA_BUILD_LOG: file }, stdio: ['ignore', fd, fd] })
    const rd = openSync(file, 'r')
    let at = 0
    const echo = () => {
      try {
        const size = fstatSync(rd).size
        if (size <= at) return
        const buf = Buffer.alloc(size - at)
        at += readSync(rd, buf, 0, buf.length, at)
        process.stdout.write(buf)
      } catch { /* the echo is a courtesy; the build never depends on it */ }
    }
    const timer = setInterval(echo, 500)
    const code = await new Promise((resolve) => child.on('close', (c) => resolve(c ?? 1)))
    clearInterval(timer); echo(); closeSync(rd); closeSync(fd)
    process.exit(code)
  }
  if (deployLock.isRunning()) {
    console.error("Сейчас идёт развёртывание элемента (страница «Развёртывания»). Сборка сайта не начата: дождитесь его окончания и повторите.")
    process.exit(1)
  }
  // 🔒 553 (владелец 2026-10-21): сборка при «закрытой крышке» — `lib/deploy/quiet-build.cjs`. Копия прежней сборки вне проекта,
  // затем все процессы узла, кроме туннеля, остановлены: вся память — сборке; снаружи Cloudflare отдаёт копии страниц. Итог любой —
  // процессы поднимаются; упала — возвращается прежняя сборка.
  // Прежняя оборванная сборка оставила узел остановленным — сначала поднять его (список — в data/node/quiet-build.json).
  stopReader(root)
  openLid(root)
  // 741-1: the edge first — nginx is plain code, not the build; a failed or cut build must not leave a server forwarding forged names.
  reapplyServerEdge()
  // 743-3: the same ledger as `start` — `node:update` runs `rebuild`, not `start` (✗ 2026-11-14: the place migration hung on `start` only
  // and was missed after this Mac's update; one door now, not a copy per entry point).
  try { await runMigrations(root, 'rebuild') } catch (e) { console.log(`migrations were not run — ${e.message}`) }
  console.log("Собираю сайт заново. На время сборки узел остановлен: пульт и сайты этого компьютера не отвечают, в интернете — копии страниц.")
  const backedUp = backupNext(root)
  const buildWhat = process.env.FRACTERA_BUILD_WHAT || "core"
  const buildSince = Date.now()
  const agentBack = await agentReturn.noteBefore(root, buildWhat)
  // 642-2: журнал этой сборки — тот файл, куда её вывод пишет запустивший (кнопка ядра, обновление узла); из терминала — только этап.
  // 675-4: чтец — ДО закрытой крышки. ✗ Снято наблюдателем 2026-11-07: остановка процессов узла идёт ~16 с, и всё это время ни ядро,
  // ни чтец не отвечали — терминал агента рисовал «Запустить агента» (владелец: «на браузере уже не было ничего кроме голубой кнопки
  // запустить агента»). Чтец не мешает живому ядру: страница спрашивает его, только когда ядро молчит.
  startReader(root, { log: process.env.FRACTERA_BUILD_LOG, what: process.env.FRACTERA_BUILD_WHAT || "core" })
  process.on("exit", () => stopReader(root))
  // 771: Telegram stays up while the node is stopped — the bot's menu button and one message say the core is building (no model).
  try { await buildNotice.start(root) } catch { /* the build never waits on Telegram */ }
  closeLid(root)
  // 553: сторожа `prebuild` — с элементами на месте (часть из них сверяет элементы), затем `next build` — с элементами ВНЕ папки
  // ядра (`itemsAside`): сборка ядра не должна зависеть от числа элементов. Возврат — всегда, и после отказа.
  const npm = process.platform === "win32" ? "npm.cmd" : "npm"
  // 1032: inside a node update the code is released code — its generators and checks run here, its tests stay with the release
  let build = spawnSync(npm, ["run", process.env.FRACTERA_SHORT_GUARDS === "1" ? "guards:short" : "prebuild"], { cwd: root, stdio: "inherit", shell: isWindows })
  const nextBuild = () => {
    let aside = false
    // 839-3: BEFORE the elements go aside — the helper's `run` works in the element's folder, which itemsAside moves out of the core
    // 839-3: a walled element's Claude folders are 0700 after its first session — Turbopack lists data/services and would fail on them.
    // Each element opens them to the node's group AS ITSELF (lib/hosting/element-wall.cjs openClaudeFolders); its sign-in files stay closed.
    try {
      const o = createRequire(import.meta.url)("../lib/hosting/element-wall.cjs").openClaudeFolders(root)
      if (o.opened?.length) console.log(`Папки Claude элементов за стеной открыты узлу перед сборкой: ${o.opened.join(", ")}`)
      if (o.failed?.length) console.error(`⚠ Не открылись папки Claude: ${o.failed.join("; ")} — сборка может упасть на их чтении`)
    } catch (e) { console.error(`⚠ Папки Claude элементов не проверены: ${e instanceof Error ? e.message : e}`) }
    try {
      aside = itemsAside(root)
      return spawnSync(isWindows ? "npx.cmd" : "npx", ["next", "build"], { cwd: root, stdio: "inherit", shell: isWindows })
    } catch (e) {
      console.error(`Элементы не вынесены из папки ядра: ${e instanceof Error ? e.message : e}`)
      return { status: 1 }
    } finally {
      if (aside) itemsBack(root)
    }
  }
  if (build.status === 0) {
    build = nextBuild()
    const logFile = process.env.FRACTERA_BUILD_LOG
    if (build.status !== 0 && logFile) {
      let tail = []
      try { tail = readFileSync(logFile, "utf8").split(/\r?\n/).slice(-400) } catch { /* журнала нет — причины нет */ }
      const cause = causeOf(tail)
      if (cause?.passing) {
        const pause = Number(process.env.FRACTERA_RETRY_PAUSE_MS) || 20_000
        console.log(`\n↻ Повторяю один раз: ${cause.kind === "memory" ? "не хватило памяти" : "оборвалась сеть"} (${cause.detail}). Жду ${Math.round(pause / 1000)} с и собираю снова — попытка 2 из 2. Узел остаётся остановленным ещё на одну сборку.`)
        spawnSync(process.execPath, ["-e", `setTimeout(()=>{}, ${pause})`])
        build = nextBuild()
      }
    }
  }
  // 🛑 Код выхода берётся у самой сборки. ✗ оплачено в 232-1: конвейер (| tail)
  // печатает код последней команды, и упавшая сборка выглядит успешной.
  if (build.status !== 0) {
    // Упавшая сборка стирает статику прежней (ANTI-PATTERNS «Оборванная сборка ядра…») — прежняя возвращается из копии.
    if (backedUp) restoreNext(root)
    stopReader(root)
    openLid(root)
    console.error(`\nСборка НЕ УДАЛАСЬ — ${backedUp ? "возвращена прежняя сборка, узел запущен снова" : "копии прежней сборки не было, узел запущен снова"}. Ошибки выше.`)
    // 707: агенты, которых остановила сборка, возвращаются и после отказа — с причиной; 696: отложенное — главному агенту.
    await agentsBackAfter(root, { agentBack, buildWhat, buildSince, summary: "the core build FAILED; the previous build runs again — the cause is in the build log (the terminal page shows it)" })
    process.exit(1)
  }
  // 🔒 СТОРОЖ ЯЗЫКОВЫХ СИГНАЛОВ — МЕЖДУ СБОРКОЙ И ПЕРЕЗАПУСКОМ (256-8).
  //
  // Место выбрано по устройству, а не по вкусу: он читает предрендеренный HTML,
  // которого в `prebuild` ещё не существует. Здесь же он оказывается последним
  // рубежом — сайт с дорвейной разметкой просто не выкладывается, и прежняя
  // сборка продолжает работать.
  //
  // 🛑 ЗАЧЕМ ОН, ЕСЛИ ЕСТЬ `check:seo` В `prebuild`. Тот читает ИСХОДНИК: зовёт ли
  // страница `buildAlternates`. Измерено 2026-09-20 — он печатал `SEO_OK`, когда в
  // отданном HTML было НОЛЬ тегов `canonical` и `hreflang`. Этот читает ФАКТ.
  const seo = spawnSync(process.execPath, [path.join(root, "scripts", "check-seo-html.mjs")], {
    cwd: root,
    stdio: "inherit",
  })
  if (seo.status !== 0) {
    if (backedUp) restoreNext(root)
    stopReader(root)
    openLid(root)
    console.error("\nСборка собралась, но языковые сигналы в ней противоречат друг другу —")
    console.error("сайт НЕ выложен: возвращена прежняя сборка, узел запущен снова. Разбор выше.")
    console.error("Это защита от ярлыка «дорвей»: набор почти одинаковых адресов,")
    console.error("обещанных поисковику, стоит сайту присутствия в выдаче целиком.")
    await agentsBackAfter(root, { agentBack, buildWhat, buildSince, summary: "the core build was NOT deployed (its language signals contradict each other — check-seo-html); the previous build runs again" })
    process.exit(1)
  }

  // 837-0f: a require by a computed path in a module the bundle imports compiles into «Cannot find module 'unknown'» — a rule that
  // silently answers «no» (✗ 2026-11-22: the wall check, three server updates). Such a build is not deployed; the previous one runs.
  const dead = spawnSync(process.execPath, [path.join(root, "scripts", "check-bundle-requires.mjs"), root], { cwd: root, stdio: "inherit" })
  if (dead.status !== 0) {
    if (backedUp) restoreNext(root)
    stopReader(root)
    openLid(root)
    console.error("\nСборка собралась, но в ней мёртвый require по вычисляемому пути — сборка НЕ выложена, прежняя запущена снова. Разбор выше.")
    await agentsBackAfter(root, { agentBack, buildWhat, buildSince, summary: "the core build was NOT deployed (a dead require in the bundle — check-bundle-requires); the previous build runs again" })
    process.exit(1)
  }

  waitDeploy()
  console.log("\nСборка готова, запускаю узел…")
  // Ядро в списке остановленных — `pm2 start` поднимает его уже на новой сборке; узел без «крышки» — прежний перезапуск.
  stopReader(root)
  if (!openLid(root).includes("fractera-web4")) pm2run(["restart", "fractera-web4"], { quiet: true })
  // 873-2: the node's update keeps the copy of the previous build until its own check — it returns the whole node from it, then drops it
  if (process.env.FRACTERA_KEEP_NEXT_BACKUP !== "1") dropBackup(root)
  else console.log("Копия прежней сборки остаётся до проверки узла обновлением.")
  // 557: страницы собраны без элементов (они были вынесены) — перерисовать их, когда ядро поднялось и элементы на месте.
  await redrawCore(root)
  await agentsBackAfter(root, { agentBack, buildWhat, buildSince, summary: "the core is built and running" })
  console.log("Готово. Проверить: npm run serve:status")
}

// 675-1, 707: конец сборки — любой. Обновление узла ещё не кончилось (каталог, навыки или его запись об отказе) — его итог дождётся ждун
// вне дерева ядра; своя сборка — будим сразу. Никто не работал — только отложенное главному агенту (696).
async function agentsBackAfter(root, { agentBack, buildWhat, buildSince, summary }) {
  // 864: the one end of every build, good or not — the node runs again here; a name an update gave birth to gets its certificate
  await healServerNames()
  // 873-2: a run that must reach no person and no agent (the update's tests) ends here — the node itself runs again above
  if (process.env.FRACTERA_NO_WAKE === "1") return
  // 771: the same Telegram message gets the result, the menu button is «Пульт» again. 873-2: inside a node update the build is not the
  // last word — the message is held, and the update writes its end into it after its own check (lib/node/tg-build-notice.cjs updateEnd).
  try { await buildNotice.end(root, !/FAILED|NOT deployed/.test(summary), { hold: buildWhat === "update" }) } catch { /* never holds the return of the agents */ }
  const failed = /FAILED|NOT deployed/.test(summary)
  // 855-5: a failed build or update is a systemic report for Fractera's developer — queued, signed, cleaned (lib/node/creator-channel.cjs)
  // 877-2: an update reports its own failure at its end (scripts/node-update.mjs endWith) — with its stage and cause; here only a build
  if (failed && buildWhat !== "update") {
    try {
      const { nodeFacts } = await import("./creator.mjs")
      const cc = createRequire(import.meta.url)("../lib/node/creator-channel.cjs")
      const out = cc.onBuildFailed(root, { what: buildWhat, summary, facts: nodeFacts(root) })
      console.log(`[creator] ${JSON.stringify(Object.keys(out)[0] ?? "none")}`)
      // 877-3 (Roma 2316): every report waits for the person — the window «Открыть» → «Отправить» / «Не отправлять»; nothing leaves alone
      if (out.queued) await cc.toPerson(root, out.queued)
    } catch { /* never holds the return of the agents */ }
  }
  // 839-5: a failed build of an update is waited for even when nobody was working — the waiter wakes the main agent with the cause.
  // 873-2: and a good one too — the update still checks the node after its build and may return it whole; that end, too, must reach the
  // main agent when nobody was working (the waiter reads the update's final state, whatever it is).
  if (buildWhat === "update") {
    spawnSync(process.execPath, [path.join(root, "scripts", "spawn-free.mjs"), path.join(root, "scripts", "agent-return.mjs"), "--after-update", String(buildSince)], { cwd: root, stdio: "ignore", windowsHide: true })
    console.log("Агенты, которых остановила сборка, вернутся, когда обновление узла запишет свой итог, удачный или нет (журнал: logs/agent-return.log).")
  } else if (failed) {
    // 839-5: a failed core build always reaches the main agent — with the cause to read and the person to tell
    const r = agentBack ? await agentReturn.wakeAfter(root, `${summary}.${agentReturn.TELL}`) : { woke: false }
    if (!r.woke) await agentReturn.afterBuildFailed(root, summary, process.env.FRACTERA_BUILD_LOG || "the core build log (npm run serve:status names it)")
  } else if (agentBack) await agentReturn.wakeAfter(root, summary)
  else await agentReturn.deliverHeld(root, summary)
}

// 🔒 ПРЕДУПРЕЖДЕНИЕ ГОВОРИТСЯ В МОМЕНТ ВЫДАЧИ АДРЕСА, А НЕ В МОМЕНТ ОТКАЗА —
// решение владельца 2026-09-19: «в момент когда пользователь устанавливает,
// инструкция должна ему сообщить, что домен который вы получаете является
// временным». Человек, узнавший об этом заранее, видит в ошибке Cloudflare
// понятное событие; человек, узнающий впервые, видит сломанный продукт.
//
// 🔒 ОДНА ФУНКЦИЯ, А НЕ ДВЕ КОПИИ: текст печатается и при новой публикации, и
// при повторной. Две копии расходятся молча — здесь это значило бы, что половина
// людей цену адреса не услышит.
function printAddressPrice() {
  console.log('')
  console.log('🛑 ЭТОТ АДРЕС ВРЕМЕННЫЙ. Он живёт, пока живёт туннель, и меняется при перезапуске.')
  console.log('   Однажды сайт по нему перестанет открываться, и Cloudflare покажет страницу')
  console.log('   с ошибкой 1016 или 1033. Это значит, что адрес устарел, — САЙТ ПРИ ЭТОМ ЦЕЛ')
  console.log('   и продолжает работать у вас на компьютере.')
  console.log('   Что делать: вернуться в чат и попросить агента обновить адрес сайта')
  console.log('   (или выполнить самому: npm run serve:publish -- --new).')
  console.log('   Постоянный адрес, который не протухает, — это свой домен.')
}

// 🔒 ПОВТОРНАЯ ПУБЛИКАЦИЯ НЕ МЕНЯЕТ АДРЕС — ✗ оплачено 2026-09-19 самим
// владельцем: он открыл ссылку, которую я дал ему двадцатью минутами раньше, и
// получил ошибку 1016. Адрес сменился не от отказа, а от МОЕЙ доставки: команда
// перезапускала живой и здоровый туннель при каждом вызове.
//
// 🛑 ЭТО ПОЛОВИНА ЗАКОНА ВЛАДЕЛЬЦА, ИСПОЛНЕННАЯ НЕ ДО КОНЦА. «Не трогать, только
// честно сообщать» запрещает машине менять адрес самой — а право менять его при
// каждой доставке я оставил себе. Для человека разницы нет: ссылка, которую он
// кому-то дал, перестала работать, и он об этом не знает.
//
// Поэтому: туннель жив и адрес отвечает → печатаем ТОТ ЖЕ адрес. Новый выдаётся
// только по явной просьбе — `npm run serve:publish -- --new`.
async function publish({ quietPrice = false } = {}) {
  // 741-4: on a server the command refuses before it writes anything — `logs/tunnel.json` and its 371-1 mark stay as they are.
  if (placeKind(root) === 'server') {
    console.log('у узла на сервере лицо — nginx и его домен; временный адрес здесь не открывается (741-4)')
    process.exitCode = 2
    return
  }
  const wantNew = process.argv.includes('--new')

  if (!wantNew) {
    const list = pm2run(['jlist'], { quiet: true })
    let apps = []
    try {
      apps = JSON.parse(list.stdout)
    } catch {
      apps = []
    }
    const tunnel = apps.find((a) => a.name === 'fractera-web4-tunnel')
    const state = readTunnel()
    if (tunnel?.pm2_env?.status === 'online' && state?.url) {
      // Спрашиваем сеть, а не файл: адрес мог умереть, пока мы не смотрели.
      const probe = await ask(`${state.url}/api/health`)
      if (probe.ok) {
        console.log(`\nСАЙТ УЖЕ В ИНТЕРНЕТЕ: ${state.url}`)
        console.log('Адрес не меняю — по нему могли уже прийти люди.')
        console.log('Нужен именно новый адрес: npm run serve:publish -- --new')
        if (!quietPrice) printAddressPrice()
        return
      }
      console.log(`Прежний адрес (${state.url}) больше не отвечает — поднимаю новый.`)
    }
  }

  // 🪦 «Публикация — отдельное решение человека» отменено владельцем 2026-10-02: первый `serve:start` зовёт эту же функцию сам (371-1).
  // Сайт при этом должен уже работать: туннель без сайта отдаёт наружу пустоту.
  //
  // 🔒 СТАРЫЙ АДРЕС УДАЛЯЕТСЯ ДО ЗАПУСКА, И ЭТО НЕ УБОРКА, А СУТЬ. ✗ оплачено
  // 2026-09-18 сразу при первой проверке: команда напечатала адрес прошлого
  // туннеля, потому что прочитала файл раньше, чем новый туннель успел его
  // переписать. Человек получил бы ссылку, отдающую 530, и решил бы, что
  // публикация сломана. Файла нет — значит ждать нечего, кроме настоящего
  // нового адреса.
  // 🛑 НО СТИРАТЬ ФАЙЛ ЦЕЛИКОМ НЕЛЬЗЯ — ✗ найдено 2026-09-19 в шаге 238 на
  // собственной работе: вместе с адресом уезжала ИСТОРИЯ адресов, и строка
  // «адрес менялся, прежний больше не работает» не печаталась никогда, хотя код
  // для неё написан. Уходит только сам адрес, память о нём остаётся.
  try {
    const previous = readTunnel()
    const stale = previous?.url || previous?.previousUrl || null
    writeFileSync(
      tunnelFile,
      JSON.stringify(
        {
          previousUrl: stale,
          rotatedAt: previous?.url ? new Date().toISOString() : (previous?.rotatedAt ?? null),
          rotations: previous?.url ? (Number(previous?.rotations) || 0) + 1 : (Number(previous?.rotations) || 0),
        },
        null,
        2,
      ),
    )
  } catch {
    /* не вышло — хуже не станет: сверка ниже всё равно ждёт поля `url`, которого нет */
  }

  // 371-8: без cloudflared туннель не поднимется — узел скачивает официальный файл Cloudflare сам (есть — ничего не делает).
  spawnSync(process.execPath, [path.join(here, 'ensure-cloudflared.mjs')], { stdio: 'inherit', windowsHide: true })

  // Живой процесс поднимается перезапуском, мёртвый — запуском. `pm2 start` на
  // уже запущенном жителе ведёт себя неочевидно, а нам нужен предсказуемый
  // новый туннель.
  const online = (() => {
    try {
      return JSON.parse(pm2run(['jlist'], { quiet: true }).stdout)
        .some((a) => a.name === 'fractera-web4-tunnel' && a.pm2_env?.status === 'online')
    } catch {
      return false
    }
  })()

  const result = online
    ? pm2run(['restart', 'fractera-web4-tunnel'], { quiet: true })
    : pm2run(['start', ecosystem, '--only', 'fractera-web4-tunnel'])
  if (result.status !== 0) {
    console.error("Не удалось открыть туннель. Журнал: logs/tunnel-err.log")
    process.exit(1)
  }
  pm2run(["save"], { quiet: true })
  console.log("Открываю адрес в интернете, это занимает несколько секунд…")
  // Адрес приходит из вывода cloudflared, поэтому ждём его появления в файле,
  // а не печатаем предположение.
  const срок = Date.now() + 30000
  while (Date.now() <= срок) {
    const адрес = readTunnel()
    if (адрес?.url) {
      console.log(`\nСАЙТ В ИНТЕРНЕТЕ: ${адрес.url}`)
      if (!quietPrice) printAddressPrice()
      return
    }
    await new Promise((res) => setTimeout(res, 1000))
  }
  console.log("Адрес пока не получен. Посмотрите: npm run serve:status")
}

function unpublish() {
  pm2run(["stop", "fractera-web4-tunnel"], { quiet: true })
  // 371-1: метка «человек сам убрал сайт» — следующий `serve:start` не выводит его в интернет без команды.
  try { writeFileSync(tunnelFile, JSON.stringify({ ...(readTunnel() ?? {}), url: null, unpublished: true }, null, 2)) } catch { /* без метки start опубликует снова */ }
  pm2run(["save"], { quiet: true })
  console.log("Сайт убран из интернета. Локально он продолжает работать.")
}

const command = process.argv[2]

if (command === 'start') await start()
else if (command === 'stop') stop()
else if (command === 'status') await status()
else if (command === 'autostart') autostart()
else if (command === 'rebuild') rebuild()
else if (command === 'publish') await publish()
else if (command === 'unpublish') unpublish()
else if (command === 'remove') remove()
// Только сказать, каких обязательных элементов нет, — ничего не ставя и не запуская (280-7).
else if (command === 'elements') {
  const missing = missingElements()
  console.log(missing.length ? `нет элементов: ${missing.join(', ')}` : 'элементы узла на месте')
}
// 1032: the names of a live server again — nginx and the missing certificates: a new element comes after the core build (node-update.mjs), and
// both were asked for only at a start and at the end of a build. On a computer nothing happens.
else if (command === 'edge') { reapplyServerEdge(); await healServerNames() }
// 587-6: только напечатать итоговые адреса, как в конце установки, — ничего не запуская и не открывая браузер.
else if (command === 'addresses') {
  let core = null
  try { const rt = JSON.parse(readFileSync(path.join(root, 'logs', 'runtime.json'), 'utf8')); core = `http://${rt.hostname || 'localhost'}:${rt.port}` } catch { /* узел не запущен */ }
  await printAddresses(core ?? 'http://localhost', false)
}
else {
  console.log('Команды: start · stop · status · rebuild · publish · unpublish · autostart · elements · edge · addresses · remove')
  console.log('Новый адрес в интернете вместо прежнего: publish -- --new')
  process.exit(1)
}
