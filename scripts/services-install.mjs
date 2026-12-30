// ОДНА КОМАНДА, О КОТОРОЙ ПРОСИЛ ВЛАДЕЛЕЦ: `npm run services:install` (257-4).
//
// Слова владельца 2026-09-20: службы «размещены как бы внутри одного главного
// репозитория стартер WEB4 то есть чтобы приехали через одну команду».
//
// ── ЧТО ОН ДЕЛАЕТ, ПО ПОРЯДКУ
//   1. читает WEB4-ITEMS-REGISTRY/web4-items.json — состав узла и закреплённые ТЕГИ;
//   2. приводит каждый элемент в WEB4-ITEMS/<kind>/<id>/ ровно той версии;
//   3. читает паспорт элемента (OWN-SERVICE-PROPS.json) — ТОЛЬКО читает;
//   4. назначает порт: желаемый из паспорта, занят — следующий свободный из элемента;
//   5. ставит зависимости и, если элемент того просит, собирает его;
//   6. пишет файл окружения элемента — с тем ИМЕНЕМ, которое элемент назвал сам;
//   7. дописывает в .env.local узла только NEXT_PUBLIC_* — вынужденное исключение;
//   8. вписывает ФАКТИЧЕСКИЕ порты обратно в реестр.
//
// ── ТРИ РОДА ПЕРЕМЕННЫХ, И ЭТО ГЛАВНОЕ РЕШЕНИЕ ФАЙЛА
//   derived — установщик знает сам: порт, адрес узла, адреса соседей;
//   secret  — генерирует случайное и кладёт в ОБА конца;
//   foreign — чужой ключ: НЕ выдумывает, называет вслух и говорит, что без него
//             не заработает.
//   element-key — собственный ключ элемента `<id>.<mac>` (шаг 654-6): HMAC общего DATA_SECRET узла над id элемента;
//             хранилища узла открывают по нему только место этого элемента.
// Род объявлен в `.env.example` элемента строкой `# kind:` над переменной. Элемент,
// который спросили, нельзя заполнить неверно.
//
// 🛑 ЧУЖИХ КЛЮЧЕЙ ОН НЕ СПРАШИВАЕТ ДИАЛОГОМ, И ЭТО РЕШЕНИЕ, А НЕ ЛЕНЬ. Установку
// зовут и вручную, и из автозапуска; модальный вопрос в непривычном месте
// означает зависание, которым проект уже платил двумя часами молчания бота.
// Поэтому недостающие ключи печатаются списком: что именно отсутствует, у какого
// элемента и какая способность без него не работает. Человек дописывает их в
// названный файл и зовёт установку снова — она идемпотентна.
//
// 🛑 WINDOWS, ТРИ ОПЛАЧЕННЫХ ПРАВИЛА. `npm` — это `npm.cmd`, а node после
// CVE-2024-27980 не запускает `.cmd` без оболочки и молчит при этом (`EINVAL`,
// ни stdout, ни stderr). Поэтому `shell: true` только на Windows и только с
// постоянными аргументами. `windowsHide: true` — каждому порождённому процессу,
// иначе на экране человека мигают чёрные окна консоли.

import cleanEnvMod from '../lib/node/clean-env.cjs'
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, readdirSync, cpSync, renameSync, statSync, appendFileSync } from 'node:fs'
import { join, dirname, relative } from 'node:path'
import { spawnSync, spawn } from 'node:child_process'
import { randomBytes, createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import paths from '../lib/web4-items/paths.cjs'
const envWrite = createRequire(import.meta.url)('../lib/env-file-write.cjs')
import elementProps from '../lib/web4-items/element-props.cjs'
import { addressOf } from '../lib/web4-items/address-file.mjs'
import { elementLanguages } from '../lib/web4-items/element-languages.mjs'
import { dropStaleTypes } from '../lib/deploy/stale-types.mjs'
import { bornFromFirstCommit } from '../lib/web4-items/birth-clone.mjs'
import { isNodeSetting, putSettings, takeSettings } from '../lib/deploy/element-settings-carry.mjs'
import { progressElement } from './progress.mjs'
// 654-6: the element's own key — the core's copy of the stores' function (its test vector: scripts/check-element-key.mjs).
const { elementKeyOf } = createRequire(import.meta.url)('../lib/element-key.cjs')
import { NODE_KEYS, holdsOwnKey, nodeKeyValue } from '../lib/web4-items/element-env-keys.mjs'
const elementAdmin = createRequire(import.meta.url)('../lib/web4-items/element-admin-role.cjs')

const require = createRequire(import.meta.url)
const serverPages = require('../lib/hosting/server-pages.cjs')
const { isFree, PORT_BLOCK_START, PORT_BLOCK_END, blockPorts, isBlockPort } = require('../lib/server-port.cjs')
const { authEnvOverrides, publicAuth } = require('../lib/domain/public-auth.cjs')
const nodeWindow = require('../lib/hosting/node-window.cjs')

const ROOT = process.cwd()
// 🔒 Пути элементов — из одного места узла (272): `lib/web4-items/paths.cjs`.
const { ITEMS_DIR: SERVICES_DIR, REGISTRY_FILE: REGISTRY, entryDir } = paths
const NODE_ENV_FILE = join(ROOT, '.env.local')

const IS_WIN = process.platform === 'win32'
const say = (m) => console.log(m)
const liveLog = createRequire(import.meta.url)('../lib/deploy/live-log.cjs')
const wall = createRequire(import.meta.url)('../lib/hosting/element-wall.cjs')
const LIVE_LOG = process.env.FRACTERA_LIVE_LOG || null
// 1032: what is checked at an install and how a failure names itself; a question to a server goes over its own connection and always ends.
const installCheck = createRequire(import.meta.url)('../lib/deploy/install-check.cjs')
const { proofEnv } = createRequire(import.meta.url)('../lib/deploy/proof-factor.cjs')
const elementCode = createRequire(import.meta.url)('../lib/deploy/element-code.cjs')
const { probe } = createRequire(import.meta.url)('../lib/deploy/node-check.cjs')
/** Held to the last line: a wait that holds nothing would end this process in its middle, silently (as the updater of 28 Dec 2026). */
const hold = setInterval(() => {}, 1000)
const pause = (ms = Number(process.env.FRACTERA_RETRY_PAUSE_MS) || 5000) => new Promise((ok) => setTimeout(ok, ms))
/** An answer, or null after `ms`, whatever the question does. */
const within = (ms, ask) => new Promise((done) => {
  const timer = setTimeout(() => done(null), ms)
  const end = (v) => { clearTimeout(timer); done(v ?? null) }
  Promise.resolve().then(ask).then(end, () => end(null))
})
const warn = []
const missingForeign = []

// ── Окружение для чужих программ: без меток того, кто нас позвал (280-6).
//
// 🛑 ✗ ИЗМЕРЕНО 2026-09-24: установщик, запущенный дверью ядра (сервером Next), передал сборке и pm2
// окружение ядра целиком — `__NEXT_PROCESSED_ENV: true`, `WEB4_COMMIT`, секреты узла. Next сайта,
// увидев эту метку, считает окружение уже прочитанным и НЕ читает свой `.env.local`: дверь настроек
// писала мимо `DESIGN_CONFIG_PATH` внутрь сборки. Тот же класс, что метки сессии Claude Code (267).
// Поэтому каждый элемент получает окружение машины, а не узла: своё он прочитает из своего файла.
// 1032: this rule, for every start of the node, is lib/node/clean-env.cjs — the names of the node's own file, the marks, one run's log.
const childEnv = () => cleanEnvMod.cleanEnv({ root: ROOT })

// ── Запуск чужой программы. Один вход, чтобы правила Windows не разъехались.
function run(cmd, args, cwd, { quiet = false, env = {} } = {}) {
  // 353-3: развёртывание передаёт журнал хода (`FRACTERA_LIVE_LOG`) — `npm ci` и сборка пишут в него по мере работы, страница
  // видит движение. Только npm: вывод git и pm2 здесь разбирается как данные. `out` тот же — читается из журнала после выхода.
  // 811-4: inside a walled element's folder (a dedicated server) the element's code runs as its own user, with only `env`
  const w = wall.asElement(ROOT, cwd, cmd, args, env)
  if (w.wrapped) { cmd = w.cmd; args = w.args }
  if (LIVE_LOG && !quiet && (['npm', 'npx', 'node'].includes(cmd) || w.wrapped)) {
    return liveLog.runLive(cmd, args, { cwd, shell: IS_WIN, windowsHide: true, env: { ...childEnv(), ...env } }, LIVE_LOG)
  }
  const r = spawnSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    shell: IS_WIN,
    windowsHide: true,
    stdio: quiet ? 'pipe' : 'pipe',
    env: { ...childEnv(), ...env },
  })
  return { rc: r.status ?? 1, out: (r.stdout ?? '') + (r.stderr ?? '') }
}

// ── Реестр ───────────────────────────────────────────────────────────────────
if (!existsSync(REGISTRY)) {
  say(`  ОШИБКА: нет ${REGISTRY}. Состав узла описывается им, ставить нечего.`)
  say('===SERVICES_INSTALL_FAILED===')
  process.exit(1)
}
const registry = JSON.parse(readFileSync(REGISTRY, 'utf8'))
// 834-12: the ids this install started with — an element deleted from the panel meanwhile must not come back (`registry-merge.cjs`)
const registryAtStart = new Set(registry.services.map((s) => s.id))
const entriesAtStart = new Map(registry.services.map((s) => [s.id, structuredClone(s)])) // 1012-2: the last write changes only what this install changed

// ── 374-5: ВОССТАНОВЛЕНИЕ ПРОЕКТА ИЗ СВОЕГО ФОРКА ──────────────────────────────
// Слово владельца 2026-10-02: «Если нужно восстановить весь проект то просто делаем Fork основного проекта» — уточнено: клон
// СВОЕГО форка. В нём снимок карты `WEB4-ITEMS-REGISTRY/web4-items.node.json` (пишет узел, 374-1): все элементы с адресом и
// репозиторием человека. 🔒 Снимок читается ТОЛЬКО на свежей машине — нет `data/services`: на живом узле реестр и есть правда,
// а снимок мог отстать (удалённый с тех пор элемент воскрес бы). Свой домен и туннель снимок не возвращает (решение: отложено).
const SNAPSHOT_FILE = join(ROOT, 'WEB4-ITEMS-REGISTRY', 'web4-items.node.json')
// 387-5 (полный цикл Mac 2026-10-04: из форка со снимком без токена не встал НИ ОДИН элемент — «токена GitHub нет»; владелец
// на предложение ответил «y»): без токена восстановление не ломает узел. Обязательный элемент (есть в реестре Fractera) ставится
// с оригинала, как при чистой установке, — репозиторий человека к нему не привязывается. Свой элемент человека (есть только в
// снимке) откладывается в `data/node/restore-pending.json` со строкой «восстановится, когда добавите токен GitHub»; следующая
// установка с токеном (`npm run serve:start`) восстанавливает отложенные — снимок второй раз не читается, читается список.
const PENDING_FILE = join(ROOT, 'data', 'node', 'restore-pending.json')
const restoreToken = githubToken('')
if (!existsSync(join(ROOT, 'data', 'services')) && existsSync(SNAPSHOT_FILE)) {
  let snap = null
  try { snap = JSON.parse(readFileSync(SNAPSHOT_FILE, 'utf8')) } catch { say('  снимок карты не прочитан — восстанавливать нечего') }
  // 804-4: типа узла больше нет — каждый рождённый элемент несёт свой ответ (`app`, lib/web4-items/element-app.cjs). Снимок старого
  // узла ещё хранит тип: рождённый элемент без ответа получает его по тому типу, при котором родился; в реестр тип не возвращается.
  const { appOfEntry } = createRequire(import.meta.url)('../lib/web4-items/element-app.cjs')
  const legacyType = snap?.nodeType === 'factory' ? 'factory' : null
  const pending = []
  for (const s of Array.isArray(snap?.services) ? snap.services : []) {
    if (!s || typeof s.id !== 'string') continue
    const e = registry.services.find((x) => x.id === s.id)
    if (!restoreToken && !e) {
      pending.push(s)
      say(`  карта узла: «${s.id}»${s.github ? ` из ${s.github}` : ''} — восстановится, когда добавите токен GitHub (страница GitHub в пульте узла), затем npm run serve:start`)
      continue
    }
    if (!e) registry.services.push(s.kind === 'user' && s.born && !s.app ? { ...s, app: appOfEntry(s, { legacyType }) } : { ...s })
    else if (s.github && !e.github && restoreToken) e.github = s.github
    if (typeof s.address === 'string' && s.address !== s.id) {
      const f = join(ROOT, 'data', 'services', s.id, 'address.json')
      mkdirSync(dirname(f), { recursive: true })
      writeFileSync(f, JSON.stringify({ address: s.address, at: new Date().toISOString(), restored: true }, null, 2) + '\n', 'utf8')
    }
    say(`  карта узла: «${s.id}»${e && !restoreToken ? ' — с оригинала Fractera (токена GitHub нет)' : s.github ? ` — из ${s.github}` : ''}`)
  }
  if (pending.length) {
    mkdirSync(dirname(PENDING_FILE), { recursive: true })
    writeFileSync(PENDING_FILE, JSON.stringify({ at: new Date().toISOString(), services: pending }, null, 2) + '\n', 'utf8')
  }
} else if (existsSync(PENDING_FILE) && restoreToken) {
  // 387-5: токен появился — отложенные элементы снимка входят в реестр и восстанавливаются ниже обычным путём 374-5.
  let pend = null
  try { pend = JSON.parse(readFileSync(PENDING_FILE, 'utf8')) } catch { pend = null }
  for (const s of Array.isArray(pend?.services) ? pend.services : []) {
    if (!s || typeof s.id !== 'string' || registry.services.some((x) => x.id === s.id)) continue
    registry.services.push({ ...s })
    if (typeof s.address === 'string' && s.address !== s.id) {
      const f = join(ROOT, 'data', 'services', s.id, 'address.json')
      mkdirSync(dirname(f), { recursive: true })
      writeFileSync(f, JSON.stringify({ address: s.address, at: new Date().toISOString(), restored: true }, null, 2) + '\n', 'utf8')
    }
    say(`  восстанавливаю отложенный «${s.id}»${s.github ? ` из ${s.github}` : ''}`)
  }
  rmSync(PENDING_FILE, { force: true })
}

// ── 716: нативные элементы, снятые Fractera ──────────────────────────────────
// Запись снятого нативного элемента уходит из реестра, его процесс и папка — `scripts/element-retire.mjs`; ставить его нечего.
// Здесь, а не только в обновлении узла: первое обновление после снятия идёт ПРЕЖНИМ `node-update.mjs` (он загружен до своего слияния) и
// оставляет запись как «свою»; установщик же — свежий процесс нового кода (`lib/web4-items/retired-natives.cjs`).
{
  const { isRetired } = require('../lib/web4-items/retired-natives.cjs')
  const gone = registry.services.filter(isRetired).map((s) => s.id)
  if (gone.length) {
    registry.services = registry.services.filter((s) => !isRetired(s))
    writeFileSync(REGISTRY, JSON.stringify(registry, null, 2) + '\n', 'utf8')
    const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'element-retire.mjs'), ...gone], { cwd: ROOT, encoding: 'utf8', windowsHide: true })
    for (const line of `${r.stdout ?? ''}${r.stderr ?? ''}`.trim().split(/\r?\n/).filter(Boolean)) say(`  ${line.trim()}`)
    say(`  снятые Fractera нативные элементы: ${gone.join(', ')} — ${r.status === 0 ? 'убраны с узла' : `убраны не полностью: npm run element:retire -- ${gone.join(' ')}`}`)
  }
}

// ── 784: элементы, рождённые на ДРУГОМ узле ─────────────────────────────────
// ✗ 2026-11-18: первый запуск сервера владельца из его форка встал на «hrutb — рождённый · ОШИБКА: папки рождённого элемента нет»
// после 43 минут сборки. Свежий проект (`logs/fresh-project.json` — поставлен из форка) несёт в реестре элементы, РОЖДЁННЫЕ на узле,
// откуда форк: их код жил только там. Запись «рождён, папки нет, своего репозитория нет» — не этого узла: она уходит из его реестра
// одной строкой, а не падением установки. На узле, который её родил, то же отсутствие остаётся ошибкой (ниже).
{
  const { foreignBorn } = await import('../lib/web4-items/foreign-born.mjs')
  const freshMarkAt = () => { try { return JSON.parse(readFileSync(join(ROOT, 'logs', 'fresh-project.json'), 'utf8')).at ?? null } catch { return null } }
  const foreign = foreignBorn(registry.services, { freshAt: freshMarkAt(), hasFolder: (e) => existsSync(join(entryDir(e), '.git')) })
  if (foreign.length) {
    registry.services = registry.services.filter((s) => !foreign.includes(s.id))
    writeFileSync(REGISTRY, JSON.stringify(registry, null, 2) + '\n', 'utf8')
    say(`  элементы, рождённые на узле, откуда форк, — не этого узла (их код жил только там): ${foreign.join(', ')} — убраны из реестра`)
  }
}

/** Ключ GitHub для восстановления: свой элемента → общий узла (`data/node/github/.env`) → `FRACTERA_GITHUB_TOKEN`. */
function githubToken(id) {
  for (const f of [join(ROOT, 'data', 'services', id, 'github', '.env'), join(ROOT, 'data', 'node', 'github', '.env')]) {
    try {
      const line = readFileSync(f, 'utf8').split(/\r?\n/).find((l) => l.startsWith('GITHUB_TOKEN='))
      const t = line?.slice('GITHUB_TOKEN='.length).trim()
      if (t) return t
    } catch { /* нет файла */ }
  }
  return process.env.FRACTERA_GITHUB_TOKEN?.trim() || null
}

// 778 (владелец 2026-11-17: «elementAdmin001…elementAdmin980 … жёстко пришить»): у каждого своего элемента — номер его роли админа в
// реестре. Новорождённый берёт его при рождении (item-birth); старший без номера получает здесь, по порядку реестра. Встроенным — нет.
{
  // 910-8: a native — born on the node or bought as a starter — never takes a custom element's admin role (its admin is the architect)
  const nativeById = (id) => { try { const e = registry.services.find((x) => x?.id === id); return JSON.parse(readFileSync(join(paths.entryDir(e), 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), 'utf8'))?.elementType === 'native' } catch { return false } }
  const got = elementAdmin.ensureAdminRoles(registry, { isNative: nativeById })
  if (got.length) say(`  роли админов элементов: ${got.map((id) => `${id} → ${elementAdmin.adminRoleOf(registry, id) || 'нет'}`).join(', ')}`)
}

if (!Array.isArray(registry.services) || registry.services.length === 0) {
  say('  В составе узла нет ни одного элемента — ставить нечего.')
  say('===SERVICES_INSTALL_OK===')
  process.exit(0)
}

// ── Общие секреты: генерируем ОДИН раз и держим в .env.local узла ────────────
//
// 🔒 ПОЧЕМУ ИСТОЧНИК ИМЕННО ФАЙЛ УЗЛА. Ключ обязан совпасть у двух концов. Узел
// переживает переустановку любой службы, значит он и есть та сторона, у которой
// ключ хранится; служба получает копию. Иначе переустановка службы породила бы
// новый ключ, а узел остался бы со старым — и дверь начала бы отвечать отказом,
// выглядящим как поломка службы.
// 🛑 `\r` СНИМАЕТСЯ ЗДЕСЬ, И ЭТО ОПЛАЧЕНО ПЕРВЫМ ЖЕ ПРОГОНОМ. Файлы приезжают из
// git с CRLF, а в JavaScript `.` НЕ совпадает с `\r` и `$` без флага `m` стоит в
// конце строки — образец `^NAME=(.*)$` на строке «PORT=\r» не совпадает никогда.
// Установщик при этом отрапортовал успех, написав ПУСТЫЕ файлы окружения: служба
// данных осталась бы без ключа и слушала бы сеть по умолчанию. Ноль совпадений
// неотличим от «не искали» — ровно тот класс, ради которого ниже стоит проверка
// на пустой разбор.
const splitLines = (text) => text.split(/\r?\n/)

function readEnvFile(file) {
  if (!existsSync(file)) return new Map()
  const map = new Map()
  for (const line of splitLines(readFileSync(file, 'utf8'))) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/)
    if (m) map.set(m[1], m[2])
  }
  return map
}

const nodeEnv = readEnvFile(NODE_ENV_FILE)
const newNodeVars = new Map()

function sharedSecret(name) {
  const existing = nodeEnv.get(name) || newNodeVars.get(name)
  if (existing && existing.trim() !== '') return existing
  const value = randomBytes(32).toString('base64')
  newNodeVars.set(name, value)
  return value
}

// ── Порты ────────────────────────────────────────────────────────────────────
//
// 🛑 ПОРТ СЛУЖБА ПРОСИТ, А НАЗНАЧАЕТ УЗЕЛ. В паспорте стоит желаемый номер;
// занят — берём следующий свободный из элемента и пишем ФАКТИЧЕСКИЙ в реестр. Без
// этого две купленные службы однажды попросят один номер и подерутся молча.
const takenByRegistry = new Set(
  registry.services.map((s) => s.port).filter((p) => Number.isInteger(p)),
)

// 🛑 «LOCALHOST» — ЭТО ДВА АДРЕСА, И ПОРТ БЫВАЕТ ЗАНЯТ НА ОДНОМ ИЗ НИХ.
// ✗ Оплачено первым же прогоном уступки: узел слушает `[::1]:24680` (его имя
// хоста — `localhost`, и оно разрешилось в IPv6), а проба по `127.0.0.1` нашла
// порт СВОБОДНЫМ и предложила его службе. Обе программы встали бы, каждая на
// своём стеке, и попадание клиента к нужной зависело бы от того, во что ЕГО
// резолвер развернёт слово «localhost». Отказ невоспроизводимый по построению.
async function freeOnBothStacks(port) {
  if (!(await isFree(port, '127.0.0.1'))) return false
  try {
    if (!(await isFree(port, '::1'))) return false
  } catch {
    // Машина без IPv6 — там второй стек и не нужен.
  }
  return true
}

// `installedHere` — ставился ли элемент на ЭТОЙ машине (есть отметка установки).
//
// 🛑 РАЗЛИЧИЕ НЕ ФОРМАЛЬНОЕ, И БЕЗ НЕГО РЕЕСТР В GIT СТАНОВИТСЯ ЛОВУШКОЙ. Номер
// порта лежит в реестре и уезжает гостю вместе с репозиторием. На нашей машине
// он верен и занят нашей же службой — переназначать его нельзя: адрес роздан.
// На машине гостя тот же номер — чужое наследство, и там он может быть занят
// чем угодно. Отличает эти два случая ровно одно: ставился ли элемент ЗДЕСЬ.
async function assignPort(entry, desired, installedHere) {
  if (Number.isInteger(entry.port)) {
    if (installedHere) return { port: entry.port, moved: false, kept: true }
    if (await freeOnBothStacks(entry.port) && entry.port !== nodePort) {
      return { port: entry.port, moved: false, kept: false, inherited: true }
    }
    say(`  унаследованный из реестра порт ${entry.port} на этой машине занят — назначаю свой`)
    entry.port = null
  }

  // 370: желаемый порт паспорта — только если узел вправе его занимать (внутри элемента и не чужое умолчание).
  const first = isBlockPort(desired) ? desired : PORT_BLOCK_START
  const candidates = [first, ...blockPorts().filter((p) => p !== first)]

  for (const p of candidates) {
    if (takenByRegistry.has(p)) continue
    // 🔒 ПОРТ САМОГО УЗЛА ИСКЛЮЧЁН ЯВНО, А НЕ ПО ПРОБЕ. Установку зовут и тогда,
    // когда узел ещё не запущен, — и тогда его порт свободен по всем пробам.
    // Отдав его службе, мы отняли бы у человека адрес, который он уже кому-то
    // дал: узел при следующем старте уступил бы сам и сменил адрес молча.
    if (p === nodePort) continue
    if (await freeOnBothStacks(p)) {
      takenByRegistry.add(p)
      return { port: p, moved: p !== first, kept: false }
    }
  }
  throw new Error(
    `Свободного порта нет во всём диапазоне ${PORT_BLOCK_START}–${PORT_BLOCK_END}. ` +
      'Остановите лишние службы (npm run serve:stop) и повторите установку.',
  )
}

// 654-6: keys of the whole node that an element keeps only while its `.env.example` declares them.
const MASTER_KEYS = new Set(['DATA_SECRET'])

// ── Разбор `.env.example` элемента: имя переменной плюс РОД ─────────────────────
function parseExample(text) {
  const vars = []
  let kind = null
  for (const line of splitLines(text)) {
    // 🛑 Рода «взять у ядра» НЕТ и не заводится (280-2a, решение владельца 2026-09-23): настройки
    // элемента живут в самом элементе, и он обязан работать, даже если ядра не существует. Ядро
    // дотягивается до них дверью элемента, а не раздаёт свои при установке.
    // `own` — настройка самого элемента: значение по умолчанию он пишет в свой пример, и
    // однажды изменённое (человеком или ядром через дверь элемента) переживает переустановку.
    const k = line.match(/^#\s*kind:\s*(derived|secret|foreign|own|element-key)\s*$/)
    if (k) { kind = k[1]; continue }
    const v = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/)
    if (v) {
      vars.push({ name: v[1], kind: kind ?? 'derived', example: v[2] })
      // Род относится к ближайшей переменной ПОСЛЕ него — и к следующим тоже,
      // пока не встретится новый `# kind:`. Так устроены оба наших примера:
      // одна пометка на группу адресов соседей.
    }
  }
  return vars
}

// Папка постоянных данных службы у узла. Создаётся здесь: без папки SQLite не
// создаст файл и служба упадёт на первом запросе.
function serviceDataDir(id) {
  const dir = join(ROOT, 'data', 'services', id)
  mkdirSync(dir, { recursive: true })
  return dir.split('\\').join('/')
}

// ── Значения, которые установщик знает сам ───────────────────────────────────
function derivedValue(name, ctx) {
  const { port, id, props } = ctx
  const nodePort = ctx.nodePort
  // 🛑 ЯДРО — ПО ИМЕНИ `localhost`, НЕ `127.0.0.1` (371-7). Сервер ядра слушает имя `localhost` (`server.js:36`), а оно на
  // macOS и на Windows этой машины разрешается в IPv6 `::1`: измерено 2026-10-02 — `127.0.0.1:24680` → отказ (000), `[::1]` и
  // `localhost` → 200. ✗ На Mac ссылка сайта «Группа страниц архитектора» (`ARCHITECT_URL`) вела на `127.0.0.1` —
  // «ERR_CONNECTION_REFUSED». Имя `localhost` браузер и `fetch` node пробуют в обоих видах. Элементы слушают `127.0.0.1` сами
  // (`SERVICE_BIND`), поэтому их `self` остаётся прежним.
  const nodeUrl = `http://localhost:${nodePort}`
  const self = `http://127.0.0.1:${port}`

  // 🔒 СВОЙ ДОМЕН ПЕРЕКРЫВАЕТ ПЕТЛЮ (259-8). Подключённый домен выводит вход на
  // `auth.<зона>`, и переустановка обязана дать то же самое: иначе она молча
  // вернёт `127.0.0.1`, и вход снаружи умрёт без единой ошибки. Формула одна —
  // в `lib/domain/public-auth.cjs`, её же зовёт дверь активации.
  const domain = authEnvOverrides(ROOT, [nodeUrl, self])
  if (domain && Object.prototype.hasOwnProperty.call(domain, name)) return domain[name]

  switch (name) {
    case 'PORT': return String(port)
    case 'NODE_ENV': return 'production'
    case 'DATA_BIND': return '127.0.0.1'
    case 'NEXTAUTH_URL': return self
    case 'DATA_PUBLIC_URL': return self
    // 297: общие имена для любого элемента — в коде узла нет имени службы.
    case 'SERVICE_BIND': return '127.0.0.1'
    // 297: публичный адрес элемента — по той же формуле, что у двери `/api/node/reach`: сайт — корень зоны, прочие —
    // `<id>.<зона>` (публичная главная любого WEB4 ITEM индексируется: canonical и hreflang нужен настоящий адрес).
    case 'SERVICE_PUBLIC_URL': {
      const pub = publicAuth(ROOT)
      if (pub) return id === 'root' ? `https://${pub.siteHost}` : `https://${addressOf(id)}.${pub.zone}` // 325-8: по адресу элемента
      return self
    }
    case 'COOKIE_DOMAIN': return ''            // host-only: одна машина
    case 'COOKIE_SECURE': return 'false'       // http://localhost, Secure не вернётся
    // 🔒 БАЗА ВХОДА ЖИВЁТ У УЗЛА, А НЕ У СЛУЖБЫ, И ПУТЬ АБСОЛЮТНЫЙ (260-1).
    // ✗ ИЗМЕРЕНО 2026-09-21: при `file:./data/auth.db` живая база оказалась в
    // `.next/standalone/…/data/` — собранный сервер делает chdir в свою папку, и
    // относительный путь уводит в сборку. Любая пересборка стирала бы всех
    // пользователей вместе с архитектором, а вернуть право архитектора нельзя.
    // Папка службы не годится тоже: клон без `.git` установщик удаляет целиком.
    // `data/` узла лежит в `.gitignore` и не трогается ни сборкой, ни клоном.
    case 'DATABASE_URL': return `file:${serviceDataDir(id)}/${id}.db`
    case 'APP_DB_PATH': return `./data/${id}.db`
    case 'ALLOWED_ORIGINS': return [nodeUrl, `http://127.0.0.1:${nodePort}`, self].join(',') // 371-7: оба вида адреса ядра
    // 626-3: EMBED_MODEL / EMBED_DIMS are gone — the vectors element learns the model and size from the node's `embeddings`
    // (its EMBEDDINGS_URL comes from the neighbour rule below).
    // 280-2a: сайт узнаёт, где живут страницы архитектора (ядро) и дверь к данным. Имена
    // не подходят под правило соседей ниже: «architect» — не элемент, а ядро; REMOTE_DATA_URL —
    // имя, которое код приложения читает как признак «данные через дверь, а не своим файлом».
    // 🛑 ПУТЬ К НАСТРОЙКАМ ЭЛЕМЕНТА — АБСОЛЮТНЫЙ (280-6). ✗ Измерено: standalone-сервер работает из
    // .next/standalone, и дверь настроек писала DESIGN-CONFIG ВНУТРЬ сборки — следующая сборка
    // стирала правку, а настоящий файл сайта оставался прежним. Тот же класс, что база входа (260-1).
    case 'DESIGN_CONFIG_PATH': return join(ctx.dir, 'DESIGN-CONFIG', 'design-config.json')
    // 299: тот же класс для остальных файлов настроек элемента. ✗ Измерено 2026-09-25: сайт читал APP-CONFIG и
    // PLATFORM-CONFIG из копии внутри сборки — правка файла на диске не видна до пересборки.
    case 'APP_CONFIG_PATH': return join(ctx.dir, 'APP-CONFIG', 'app-config.json')
    case 'PLATFORM_CONFIG_PATH': return join(ctx.dir, 'PLATFORM-CONFIG', 'platform-config.json')
    case 'LEGAL_CONFIG_DIR': return join(ctx.dir, 'APP-CONFIG', 'legal')
    // 330-3: тот же класс для ДАННЫХ СТРАНИЦ элемента (`app/**/_data`, `_pages`). ✗ Измерено 2026-09-28: `ELEMENT_DIR` не
    // писал никто, `lib/page-tree.ts` брал `process.cwd()` — папку сборки, и правка текста не была видна даже после
    // перерисовки (`pages:refresh` отвечал 200, страница оставалась прежней). Папка элемента — абсолютная.
    case 'ELEMENT_DIR': return ctx.dir
    // Файл подключённого домена — у узла; собранный сервер элемента сам его не найдёт (сайт вёл «Войти» на петлю).
    // 818-8: за стеной сервера (811) пользователь элемента папку logs/ узла не читает — его файл домена в окне узла
    // (data/node-window/logs/, lib/hosting/node-window.cjs), рядом runtime.json ядра; без стены — файл узла, как всегда.
    case 'NODE_DOMAIN_FILE': return nodeWindow.domainFileFor(ROOT, { id: ctx.id, kind: ctx.kind })
    // 299: реестр узла — какие элементы стоят здесь. Элемент настроек показывает по нему ссылки на все элементы перед
    // выключением меню или входа (слово владельца: «откуда мы знаем какие у нас есть сервисы? … AGI config»).
    case 'NODE_ITEMS_FILE': return paths.REGISTRY_FILE
    // 299-6: папка данных элемента у узла — абсолютная, вне сборки и вне клона (переживает пересборку и переустановку).
    // Общее имя для любого элемента; сайт держит в ней последнюю копию настроек проекта.
    case 'SERVICE_DATA_DIR': return serviceDataDir(id)
    // 367-5: собственный репозиторий элемента, рождённого из репозитория человека (`born.url` реестра); у остальных — пусто.
    case 'ELEMENT_REPO_URL': return registry.services.find((s) => s.id === id)?.born?.url ?? ''
    // 778: роль админа ЭТОГО элемента (`elementAdmin007`) — замок его разделов управления и маршрута Mini App; у встроенного — пусто.
    // NEXT_PUBLIC_: вшивается в сборку элемента — замок страницы в браузере, прокси и двери читают одно имя (не секрет).
    case 'NEXT_PUBLIC_ELEMENT_ADMIN_ROLE': return elementAdmin.adminRoleOf(registry, id)
    case 'ARCHITECT_URL': return nodeUrl
    // 🔒 НИ ОДНОМУ ЭЛЕМЕНТУ — АДРЕС ДРУГОГО (шаг 734-3a-2). ✗ 283-2 и 285-3 выдавали каждому элементу двери элемента `root` (меню,
    // оболочку, адрес «сайта»): CONFIG — источник настроек — читал их у одного кастомного элемента. Владелец 2026-11-12: «У нас есть
    // элемент CONFIG создан специально для того чтобы ядро и все элементы которые не включили собственные настройки брали из него
    // настройки». Шапка и подвал элемента — его собственные данные (`siteShellData`) или инструмент ядра «Оболочка проекта» (727);
    // настройки — из CONFIG. Двери меню и оболочки больше никто не читает — пусто.
    case 'PROJECT_MENU_URL': return ''
    case 'PROJECT_SHELL_URL': return ''
    // Адрес «сайта» для ссылок входа — СВОЙ адрес элемента: его `/login` ведёт через его же прокси на службу входа. На своём домене —
    // его публичный адрес (та же формула, что SERVICE_PUBLIC_URL), иначе его порт на localhost (cookie входа — на том же хосте).
    case 'PROJECT_SITE_URL': {
      const pub = publicAuth(ROOT)
      if (pub && pub.architectHost) return id === 'root' ? `https://${pub.siteHost}` : `https://${addressOf(id)}.${pub.zone}`
      return Number.isInteger(port) ? `http://localhost:${port}` : ''
    }
    case 'NEXT_PUBLIC_AUTH_URL': {
      const auth = registry.services.find((s) => s.id === 'auth')
      return auth && Number.isInteger(auth.port) ? `http://127.0.0.1:${auth.port}` : ''
    }
    case 'REMOTE_DATA_URL': {
      const data = registry.services.find((s) => s.id === 'data')
      return data && Number.isInteger(data.port) ? `http://127.0.0.1:${data.port}` : ''
    }
    default: break
  }

  // Адреса соседей: спрашиваются у реестра, а не пишутся.
  //
  // 🛑 ОБРАЗЕЦ ИМЕНИ ОБЯЗАН ЗНАТЬ ПОДЧЁРКИВАНИЕ ВНУТРИ, И ЭТОТ КЛАСС В ПРОЕКТЕ
  // УЖЕ ОПЛАЧЕН: первая редакция читала `^([A-Z0-9]+)_URL$` и не видела
  // `AI_BROWSER_URL` — имя с дефисом внутри. Тот же дефект, что у маршрута
  // `/service/<имя>/*`, где образец не знал дефиса.
  const neighbour = name.match(/^([A-Z0-9_]+?)_(?:SERVICE_)?URL$/)
  if (neighbour) {
    const wanted = neighbour[1].toLowerCase().replace(/_/g, '-')
    const found = registry.services.find((s) => s.id === wanted)
    if (found && Number.isInteger(found.port)) return `http://127.0.0.1:${found.port}`
    // 🔒 Пусто значит «такой службы у этого узла нет». Это честный ответ: код
    // службы увидит пустое и скажет об этом, а не пойдёт стучаться в чужой порт.
    return ''
  }

  // Пути серверной линии: на узле их нет, и подставлять чужие нельзя.
  if (/^(APP_ENV_FILE|DATA_ENV_PATH|RAG_ENV_PATH|FRACTERA_MACHINE_ENV|FRACTERA_IP_NODOMAIN_MODE)$/.test(name)) return ''

  warn.push(`  ? ${props.id}: переменная ${name} объявлена derived, но установщик не знает её значения — оставлена пустой`)
  return ''
}

// ── Чем запускать службу ─────────────────────────────────────────────────────
//
// Возвращает { cmd, args, cwd } или null. Ни одной строки, зависящей от имени
// конкретной службы: всё выводится из того, что лежит в её папке.
function findStandaloneServer(dir, distDir = '.next') {
  const stack = [join(dir, distDir, 'standalone')]
  for (let depth = 0; depth < 5 && stack.length; depth += 1) {
    const next = []
    for (const d of stack) {
      if (!existsSync(d)) continue
      if (existsSync(join(d, 'server.js'))) return d
      for (const name of readdirSync(d, { withFileTypes: true })) {
        if (name.isDirectory() && name.name !== 'node_modules') next.push(join(d, name.name))
      }
    }
    stack.length = 0
    stack.push(...next)
  }
  return null
}

// 811-6 (live 2026-11-20 16:03, root on the server: «EPERM, Operation not permitted …/.next-a/standalone/public/images/launch»): on a
// dedicated server the standalone folder belongs to the element's own user (its build ran as fe-<id>); the node may write there by the
// folder's ACL but never set the mode of a file it does not own, which cpSync does. Inside a walled element the copy runs as the element
// itself (`run` wraps it through the helper); everywhere else — as before.
function copyTree(from, to, cwd) {
  if (wall.asElement(ROOT, cwd, 'cp', []).wrapped) {
    const r = run('cp', ['-R', `${from}/.`, to], cwd, { quiet: true })
    if (r.rc !== 0) throw new Error(`cp ${relative(cwd, from)} → ${relative(cwd, to)} as the element: ${r.out.trim().slice(-300)}`)
    return
  }
  cpSync(from, to, { recursive: true })
}

function resolveStart(dir, props, distDir = '.next', prevDist = null) {
  // 367-4: элемент из репозитория человека несёт запускатель узла (`fractera-start.mjs`), названный в паспорте `runtime.entry`
  // (+ `entryArgs` — режим next / node:<файл> / static:<папка>). Он и есть процесс pm2: окружение читает сам, порт берёт оттуда.
  const entry = props?.runtime?.entry
  if (typeof entry === 'string' && entry && existsSync(join(dir, entry))) {
    return { cmd: 'node', args: [entry, ...(Array.isArray(props.runtime.entryArgs) ? props.runtime.entryArgs.map(String) : [])], cwd: dir }
  }
  const standaloneDir = findStandaloneServer(dir, distDir)
  if (standaloneDir) {
    // Статика — рядом с найденным сервером, а не в корне standalone; папка сборки — та, в
    // которую собирали (280-9: .next-a / .next-b у элементов со сборкой без простоя).
    const staticFrom = join(dir, distDir, 'static')
    const staticTo = join(standaloneDir, distDir, 'static')
    // 969-1 (Roma 1252, 2026-12-15 01:42: «А у меня такой ужас» — his phone showed its own copy of a page from before the deploy, and
    // that copy's CSS and JS were gone, so the page came naked): the RETIRED build's own static files stay served one generation —
    // copied first, the new build's over them. A page a phone or a tab still holds keeps its look until the next deploy. Nothing
    // accumulates: `next build` empties its dist folder (cleanDistDir), so the retired folder holds only its own build's files.
    const prevFrom = prevDist && prevDist !== distDir ? join(dir, prevDist, 'static') : null
    if (prevFrom && existsSync(prevFrom)) copyTree(prevFrom, staticTo, dir)
    if (existsSync(staticFrom)) copyTree(staticFrom, staticTo, dir)
    if (existsSync(join(dir, 'public'))) copyTree(join(dir, 'public'), join(standaloneDir, 'public'), dir)
    return { cmd: 'node', args: [relative(dir, join(standaloneDir, 'server.js')).split('\\').join('/')], cwd: dir }
  }

  // Простая служба: берём её же команду старта, если это честный вызов node.
  // `npm run start` через оболочку не годится в pm2: убитый npm оставляет
  // сироту — узел уже платил за этот класс отказа.
  try {
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
    const m = String(pkg.scripts?.start ?? '').match(/^node\s+([^\s]+)$/)
    if (m) return { cmd: 'node', args: [m[1]], cwd: dir }
  } catch { /* нет package.json — ответим null */ }

  return null
}

// ── Сам обход ────────────────────────────────────────────────────────────────
const nodePort = (() => {
  try { return JSON.parse(readFileSync(join(ROOT, 'logs', 'runtime.json'), 'utf8')).port ?? PORT_BLOCK_START }
  catch { return PORT_BLOCK_START }
})()

mkdirSync(SERVICES_DIR, { recursive: true })

// Что было запущено ДО установки — спрашивается один раз, в начале: шаг 4
// останавливает живые службы перед заменой зависимостей, шаг 8 поднимает их.
const pm2cmd = IS_WIN ? 'pm2.cmd' : 'pm2'
const knownNow = () => {
  const listed = run(pm2cmd, ['jlist'], ROOT, { quiet: true })
  try { return JSON.parse(listed.out.slice(listed.out.indexOf('['))).map((a) => a.name) } catch { return [] }
}
const runningAtStart = knownNow()
// 1038-13: a pass takes minutes, and a call may wake a sleeping element in the middle of it. It is not in the list of the start: nobody stopped it
// before its files were replaced, nobody started it on its new build, and its old build folder went at the end from under it. So whoever
// pm2 knows by then counts as well — asked again before an element is stopped and before the last starts.
const works = (name) => runningAtStart.includes(name) || knownNow().includes(name)
const stoppedByInstaller = new Set()

let failed = 0
const summary = []

// `--only <id>` — одна служба (280-6: ядро поправило настройки сайта и пересобирает только его).
// `--rebuild` — пересобрать, даже если версия и окружение те же: изменились файлы настроек
// внутри элемента, а их отпечаток установщик не считает.
const ONLY = (() => { const i = process.argv.indexOf('--only'); return i > 0 ? process.argv[i + 1] : null })()
const REBUILD = process.argv.includes('--rebuild')
// 692-4 (владелец 2026-11-08: «каждый управляется собственным жизненным циклом а ты просто собираешь информацию и выдаёшь команду»): у
// обновления узла — `--keep-undeployed`: элемент со своей работой (версия `<тег>+<коммит>`), чей HEAD ушёл дальше последней сборки, НЕ
// пересобирается — его новые коммиты разворачивает он сам (Предпросмотр и развёртывание → `deploy-elements`, `--only <id> --rebuild`).
const KEEP_UNDEPLOYED = process.argv.includes('--keep-undeployed')
// 873-2 (Roma, 2026-11-29: «чтобы я в любой момент мог сделать обновление … безопасно»): under the node's update `--keep-previous <file>` —
// what this pass would delete of an element's previous life (its moved-aside `node_modules`, its previous build folder) stays on the
// disk, and each is named in that file (one JSON line: `{ id, nodeModules | dist | standalonePrev }`). The update returns the element
// from them when it must return the whole node, and deletes them itself after its check (`lib/deploy/node-return.cjs`).
const KEEP_FILE = (() => { const i = process.argv.indexOf('--keep-previous'); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : null })()
function kept(entry) {
  if (!KEEP_FILE) return
  try { mkdirSync(dirname(KEEP_FILE), { recursive: true }); appendFileSync(KEEP_FILE, JSON.stringify({ at: new Date().toISOString(), ...entry }) + '\n') } catch (e) { say(`  ⚠ запись сохранённого для возврата не удалась: ${e.message}`) }
}
// ── 1032: как отказ называет себя, что повторяется и чьи проверки идут здесь ─────────────────────────────────────────────────
/** `--report <file>`: how this pass ended, for whoever called it — { at, ok, installed, failures: [{ id, step, kind, passing, detail, log }] }. */
const REPORT_FILE = (() => { const i = process.argv.indexOf('--report'); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : null })()
const failures = []
const keptOut = new Set()
const outFile = (id) => `logs/install/${id}.log`
/** Everything an element's programs said in this pass: logs/install/<id>.log. The lines on the screen are never all of it. */
function keepOut(id, what, out) {
  const file = join(ROOT, outFile(id))
  const text = `── ${what} · ${new Date().toISOString().slice(0, 19)}Z\n${installCheck.redact(out).trimEnd()}\n`
  try {
    if (keptOut.has(id)) appendFileSync(file, text)
    else { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); keptOut.add(id) }
  } catch (e) { say(`  ⚠ журнал ${outFile(id)} не записан: ${e.message}`) }
}
/** An element that did not come in. `words` go after «ОШИБКА»; `step` and `out` — the program that failed and all it said. */
function fail(id, words, { step = null, out = '', proof = false, tail = 8 } = {}) {
  const f = step
    ? installCheck.failureOf({ step, out, proof })
    : { step, kind: installCheck.passingIn(words) === 'network' ? 'network' : 'unknown', passing: installCheck.passingIn(words) === 'network', detail: installCheck.redact(words).replace(/^[\s:]+/, '').slice(0, 300) }
  say(`  ОШИБКА${installCheck.redact(words)}${step ? `: ${f.detail}` : ''}`)
  if (step) say(installCheck.redact(out).trimEnd().split('\n').slice(-tail).map((l) => '    ' + l).join('\n'))
  if (keptOut.has(id)) say(`    весь вывод: ${outFile(id)}`)
  failures.push({ id, ...f, ...(keptOut.has(id) ? { log: outFile(id) } : {}) })
  failed += 1
}
/** git over the network: a broken connection is tried once more; any other refusal is the caller's to read. `fresh` — a folder a cut clone leaves. */
async function gitNet(args, cwd, opts, fresh = null) {
  let r = run('git', args, cwd, opts)
  if (r.rc !== 0 && installCheck.passingIn(r.out) === 'network') {
    say('  связь с репозиторием оборвалась — повторяю один раз')
    await pause()
    if (fresh) rmSync(fresh, { recursive: true, force: true })
    r = run('git', args, cwd, opts)
  }
  return r
}
/**
 * 1032: where this pass stands, for whoever waits for it: the element, what is done with it, since when. A node update says it to the person from
 * the tenth minute of a long stage (scripts/node-update.mjs `tellLong`). One small file, gone with this process.
 */
const NOW_FILE = join(ROOT, 'data', 'node', 'install-now.json')
let elementNo = 0
function nowAt(id, what, step = null) {
  try {
    mkdirSync(dirname(NOW_FILE), { recursive: true })
    writeFileSync(NOW_FILE, JSON.stringify({ pid: process.pid, id, what, ...(step ? { step } : {}), since: new Date().toISOString(), ...(ONLY ? {} : { at: elementNo, of: registry.services.length }) }) + '\n')
  } catch { /* the pass goes on without it */ }
}
process.on('exit', () => { try { rmSync(NOW_FILE, { force: true }) } catch { /* its pid is dead: nobody reads it */ } })
/** One program of an element. What passes by itself is repeated once, this program alone; a failed check never. → null, or what failed. */
async function act(id, dir, step, cmd, args, { env = {}, proof = false, what = 'build' } = {}) {
  nowAt(id, what, step)
  let r = run(cmd, args, dir, { env })
  keepOut(id, step, r.out)
  const why = r.rc === 0 ? null : installCheck.passingIn(r.out, { proof })
  if (why) {
    say(`  «${step}»: ${installCheck.WHY[why]} — повторяю один раз`)
    await pause()
    r = run(cmd, args, dir, { env })
    keepOut(id, `${step} — повтор`, r.out)
  }
  return r.rc === 0 ? null : { step, out: r.out, proof }
}
/**
 * 1036-2: a person's server is no judge of a test. Somebody's commit is proven here by one fixed clock, never by the zone of this machine, and a
 * limit inside a test is taken as many times as this machine is slower than the one it was written on (lib/deploy/proof-factor.cjs).
 */
let slowSaid = false
function forProof(env) {
  const world = proofEnv()
  if (!slowSaid && world.PROOF_FACTOR !== '1') say(`  эта машина медленнее той, где пишут тесты, в ${world.PROOF_FACTOR} раза: времени тестам дано во столько же раз больше`)
  slowSaid = true
  return { ...env, ...world }
}
/** The element's own checks, each by its name. → null, or the one that failed. */
async function checksOf(id, dir, plan, env) {
  const t0 = Date.now()
  for (const s of plan.steps) {
    const bad = await act(id, dir, s.text, s.cmd, s.args, { env: s.proof ? forProof(env) : env, proof: s.proof, what: 'check' })
    if (bad) return bad
  }
  const took = `за ${Math.round((Date.now() - t0) / 1000)} с`
  if (plan.own) say(`  проверки элемента пройдены его одним списком ${took}; тесты прошли там, где эта версия выпущена`)
  else if (plan.steps.length) say(`  проверок пройдено: ${plan.steps.length} ${took}${plan.left ? `; тесты (${plan.left}) прошли там, где эта версия выпущена` : ''}`)
  return null
}
/** The build alone, after the checks above; a line only npm could read brings its own checks with it. */
async function buildOf(id, dir, plan, scripts, env) {
  const alone = plan.apart ? ['--ignore-scripts'] : []
  const bad = await act(id, dir, 'npm run build', 'npm', ['run', 'build', ...alone], { env })
  return bad || !plan.apart || !scripts.postbuild ? bad : act(id, dir, 'npm run postbuild', 'npm', ['run', 'postbuild', ...alone], { env })
}
/**
 * Was this code proven already, where it was released? Then its checks run here and its tests do not (lib/deploy/install-check.cjs). Yes: the
 * very version this node built before (only its environment or the node's settings changed) · a native element on its pinned tag · an
 * element born from a tag and not touched since. Somebody's commit or unsaved file — no: it is proven here, whole.
 */
function provenCode(entry, dir, { version, stamp, bornNow }) {
  const now = elementCode.codeNow(dir)
  if (!now || now.edits.length) return false
  if (stamp.version === version) return true
  if (!entry.born) return !version.includes('+')
  if (bornNow) return true
  const words = elementCode.git(dir, ['log', '-2', '--format=%s'])?.trim().split('\n') ?? []
  return typeof stamp.version !== 'string' && words.length === 1 && bornFromFirstCommit(words[0]) !== null
}
// 576-1: начало установки — копии, снятые с прогрева после него, проход «все адреса» в конце второй раз не снимает.
const INSTALL_STARTED_AT = new Date().toISOString()
// 818-8: окно узла для элементов за стеной — до того, как их окружение назовёт его (смена домена приходит сюда же переустановкой).
{ const w = nodeWindow.writeNodeWindow(ROOT); if (!w.ok) say(`  окно узла для элементов за стеной не записано: ${w.reason}`) }

// ── Прогрев свежей сборки (280-9) ───────────────────────────────────────────
//
// ✗ ИЗМЕРЕНО 2026-09-24: сразу после переключения на новую папку сборки процесс 18 с не слушал порт,
// а ещё ≥14 с принимал соединения и не отвечал: первый запуск читает тысячи только что записанных
// файлов, и Windows проверяет каждый. Поэтому новая сборка сначала поднимается на ЗАПАСНОМ порту и
// отвечает на здоровье и главную — и только потом pm2 переключается на неё: файлы уже прочитаны.
// 576-1: прогретый сервер живёт, пока установщик не снимет с него копию публичных страниц в Cloudflare, и останавливается
// вызовом `stop()` после неё. Ответ — строка для журнала (`note`), порт и `stop`; не прогрелся — только `note`, сервер остановлен.
const WARM_ERROR_MS = Number(process.env.FRACTERA_WARM_ERROR_MS) || 30_000 // shortened only by tests
async function warmUp(start, healthPath) {
  let port = null
  for (const c of blockPorts().reverse()) {
    if (takenByRegistry.has(c) || c === nodePort) continue
    if (await freeOnBothStacks(c)) { port = c; break }
  }
  if (!port) return { note: 'нет свободного порта для прогрева' }
  const warmEnv = { PORT: String(port), HOSTNAME: '127.0.0.1', NODE_ENV: 'production', CONFIG_SERVICE_URL: '' }
  // 811-4: a walled element warms up as its own user, a unit the node can stop (it cannot signal a root sudo)
  const unit = wall.unitOf(ROOT, start.cwd, 'warm', process.execPath, start.args, warmEnv)
  if (unit) {
    const u = spawnSync(unit.start.cmd, unit.start.args, { encoding: 'utf8' })
    if (u.status !== 0) return { note: `прогрев своим пользователем не запустился: ${(u.stdout + u.stderr).trim().slice(-200)}` }
  }
  const proc = unit ? null : spawn(process.execPath, start.args, {
    cwd: start.cwd, windowsHide: true, stdio: 'ignore',
    // 668 (✗ 2026-11-06: прогрев каждого элемента подписывался своим запасным портом — ANTI-PATTERNS «A probe of an element on a spare
    // port …»): у прогрева нет адреса CONFIG — он только отвечает на страницы.
    env: { ...childEnv(), PORT: String(port), HOSTNAME: '127.0.0.1', NODE_ENV: 'production', CONFIG_SERVICE_URL: '' },
  })
  const stop = () => { try { if (unit) spawnSync(unit.stop.cmd, unit.stop.args); else proc.kill() } catch { /* уже вышел */ } }
  const base = `http://127.0.0.1:${port}`
  const t0 = Date.now()
  try {
    for (const path of [healthPath || '/', '/']) {
      let refuses = 0 // since when it answers, and answers with an error of its own
      for (;;) {
        if (Date.now() - t0 > 180000) { stop(); return { note: 'прогрев не дождался ответа за 3 минуты' } }
        try {
          const { status } = await probe(base + path, 15000, { follow: true }) // 0 — ещё не слушает
          if (status && status < 500) break
          // 1032 (seen on the stand, three minutes for nothing): it runs and says it cannot work yet — a neighbour or a key it needs is not here.
          // Its files are read, which is all a warm-up is for; whether it works is the node's own look to say.
          refuses = status ? refuses || Date.now() : 0
          if (refuses && Date.now() - refuses > WARM_ERROR_MS) { stop(); return { note: `запущен на порту ${port}, но отвечает ${status} на ${path} — дольше не жду` } }
        } catch { /* спросим ещё раз */ }
        await new Promise((ok) => setTimeout(ok, 1000))
      }
    }
    return { note: `прогрет за ${Math.round((Date.now() - t0) / 1000)} с на порту ${port}`, port, stop }
  } catch (e) {
    stop()
    throw e
  }
}

// ── Копия публичных страниц с прогрева (576-1) ─────────────────────────────
//
// Слово владельца 2026-10-23: «Когда элемент активен показывается нормальная страница но когда его выключаю вместо этого рисуется
// непонятная заглушка … почему если наш Cloud Flyer умеет отдавать статические страницы с выключенным сервером у нас это опции не
// реализуется для выключаем ых элементов?». ✗ Измерено тем же днём: копия снимается только с РАБОТАЮЩЕГО элемента, а новая версия
// ставится этим установщиком — выключенный Stripe (v1.3.1) отдавал из Cloudflare страницу шаблона от 2026-10-20. Поэтому копию
// снимает сам установщик с прогретой сборки, пока она жива, — и у включённого, и у выключенного; адреса нет — копировать нечего.
// Отказ копии установку не роняет: строка в журнале, причина — в `data/services/<id>/static-copy.json`.
function snapshotCopy(id, port) {
  // 982: на своём сервере тот же снимок кладётся на диск — его отдаёт nginx, когда элемент молчит (выключен, сборка ядра)
  if (serverPages.onServer(ROOT)) {
    const p = spawnSync(process.execPath, [join(ROOT, 'scripts', 'server-pages.mjs'), id, '--port', String(port)], { cwd: ROOT, encoding: 'utf8', windowsHide: true, timeout: 10 * 60_000, maxBuffer: 16 * 1024 * 1024 })
    say(`  снимок страниц для nginx: ${(p.stdout || p.stderr || p.error?.message || `код ${p.status}`).trim().split('\n').pop()}`)
  }
  const { nodeHasDomain } = require('../lib/web4-items/static-copy-start.cjs')
  if (!nodeHasDomain(ROOT) && !existsSync(join(ROOT, 'data', 'services', id, 'domain.json'))) return
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'static-copy.mjs'), id, '--port', String(port)], {
    cwd: ROOT, encoding: 'utf8', windowsHide: true, timeout: 15 * 60_000, maxBuffer: 16 * 1024 * 1024,
  })
  const out = (r.stdout ?? '') + (r.stderr ?? '')
  let state = null
  try { state = JSON.parse(readFileSync(join(ROOT, 'data', 'services', id, 'static-copy.json'), 'utf8')) } catch { /* состояния нет */ }
  if (out.includes('===COPY_OK===')) say(`  копия публичных страниц в Cloudflare снята с прогрева (порт ${port}): ${state?.hosts?.join(', ') ?? ''} — ${state?.files ?? '?'} файлов, версия ${state?.version ?? '?'}`)
  else if (out.includes('===COPY_NO_ADDRESS===')) say('  копия в Cloudflare: у элемента нет адреса в интернете — копировать нечего')
  else if (out.includes('===COPY_SITE_CLOSED===')) say('  копия в Cloudflare: сайт элемента закрыт — копии нет')
  else say(`  копия в Cloudflare НЕ снята (${state?.reason ?? (r.error ? r.error.message : `код ${r.status}`)}) — установка продолжается; журнал: logs/static-copy-${id}.log`)
}

// Выключенный элемент после установки не отвечает, и снять его копию потом некому. Если сборка не менялась (прогрева не было), а
// копия в Cloudflare — другой версии, установленная сборка прогревается только ради копии. Лишь у того, чья копия уже была (адрес у
// него есть): иначе прогрев шёл бы впустую на каждой установке.
function copyLagsWhileOff(id, version) {
  if (!require('../lib/web4-items/element-power.cjs').isOffById(id, ROOT)) return false
  // 982: на сервере — и у того, чьего снимка ещё нет: выключенный до этого обновления иначе остался бы без страниц
  if (serverPages.onServer(ROOT)) return serverPages.state(ROOT, id)?.version !== version
  try {
    const c = JSON.parse(readFileSync(join(ROOT, 'data', 'services', id, 'static-copy.json'), 'utf8'))
    return c.ok === true && c.version !== version
  } catch {
    return false
  }
}

// Папки прежних сборок, которые удаляются ПОСЛЕ перезапуска процессов (280-9).
const retiredDists = []
/** 837-1: when an older stamp knows no `builtAt` — the moment Next wrote the running build (its `BUILD_ID`), never «now». */
function buildIdTime(dir, dist) {
  for (const f of [dist ? join(dir, dist, 'BUILD_ID') : null, join(dir, '.next', 'BUILD_ID')]) {
    if (!f) continue
    try { return statSync(f).mtime.toISOString() } catch { /* no build there */ }
  }
  return null
}

/** Папка сборки, из которой служба запущена сейчас (по её отметке). */
function currentDist(stamp) {
  // 285-4: служба без standalone-сервера (Express со встроенным Next) запускается `server.js` — по пути
  // сервера папку сборки не узнать; её помнит отметка (`dist`). У сайта и входа поведение прежнее.
  if (typeof stamp?.dist === 'string' && stamp.dist.startsWith('.next')) return stamp.dist
  const first = String(stamp?.start?.args?.[0] ?? '').split(/[\\/]/)[0]
  return first.startsWith('.next') ? first : '.next'
}

for (const entry of registry.services) {
  if (ONLY && entry.id !== ONLY) continue
  let builtDist = null
  let bornNow = false
  const dir = entryDir(entry)
  // 806-5: the header carries the time (UTC) — the server's live reader (scripts/dedicated-server/log.sh) draws one checklist line per
  // element from it, with how long each took
  say(`\n── ${entry.id} — ${entry.born ? 'рождённый' : entry.version} · ${new Date().toISOString().slice(11, 19)}`)
  // 645-4: под `npm run launch` — строка `===PROGRESS===` на каждый элемент («элемент 7 из 13: граф знаний»).
  progressElement(++elementNo, entry.id)
  nowAt(entry.id, 'code')

  // 🔒 РОЖДЁННЫЙ ЭЛЕМЕНТ (319-1) — САМОСТОЯТЕЛЬНЫЙ ПРОЕКТ, А НЕ КОПИЯ НА ТЕГЕ FRACTERA. Его код пишет агент элемента, и
  // установщик его НЕ клонирует, НЕ тянет и НЕ переводит на тег: иначе следующая установка (или `serve.mjs ensureElements`)
  // стёрла бы эту работу молча. Версия для правил «пересобрать ли» — тег шаблона плюс текущий коммит элемента: правка
  // агента, закоммиченная в его папке, даёт новую версию и новую сборку.
  let version = entry.version
  // 374-5: у элемента есть репозиторий человека, а папки нет — это восстановление: клон оттуда, со всей историей. Ключ в адрес —
  // только на время клона; `origin` остаётся чистым адресом. У обязательного элемента Fractera становится `upstream` (374-7).
  if (entry.github && !existsSync(join(dir, '.git'))) {
    const token = githubToken(entry.id)
    if (!token) {
      fail(entry.id, `: элемент живёт в репозитории ${entry.github}, а токена GitHub нет — добавьте токен на странице GitHub узла и повторите`)
      continue
    }
    if (existsSync(dir)) rmSync(dir, { recursive: true, force: true })
    mkdirSync(dirname(dir), { recursive: true })
    const c = await gitNet(['-c', 'credential.helper=', 'clone', '--quiet', `https://x-access-token:${token}@github.com/${entry.github}.git`, dir], ROOT, { env: { GIT_TERMINAL_PROMPT: '0' } }, dir)
    if (c.rc !== 0) {
      fail(entry.id, ` восстановления из ${entry.github} — репозиторий не склонирован (ключ не видит его или сети нет)`, { step: 'git clone', out: c.out, tail: 2 })
      continue
    }
    run('git', ['remote', 'set-url', 'origin', `https://github.com/${entry.github}.git`], dir)
    if (!entry.born && entry.repo) {
      run('git', ['remote', 'add', 'upstream', entry.repo], dir)
      run('git', ['fetch', '--quiet', '--tags', 'upstream'], dir)
    }
    say(`  восстановлен из ${entry.github}`)
  }
  // 🔒 915-2 (Roma 3849: «больше у нас не будет четырёх стартовых шаблонов … root … заменяем его стандартным кастомным шаблоном»): an
  // element the fork's registry names with `birth: "item-template"` is BORN here, never cloned by a tag — from the one pin of the custom
  // template (`WEB4-ITEMS-REGISTRY/item-template.json`), by the same function as `npm run create` (lib/web4-items/birth-clone.mjs). A
  // live one from before (a clone of the retired root template, its agent's work in it) keeps its folder: it only becomes born from
  // where it came — its first commit «born from …», else its origin's repository at its last tag — and takes the custom template by
  // `npm run template -- offer custom <id>`, merged by its own agent. `born` is the node's field: an update never takes it away.
  if (entry.birth === 'item-template' && !entry.born) {
    const { bearOrMigrate } = await import('../lib/web4-items/birth-clone.mjs')
    // git inside the folder through `run`: on a dedicated server the folder is the element's own user's (811)
    const bear = () => bearOrMigrate({ entry, dir, cwd: ROOT, templateFile: join(ROOT, 'WEB4-ITEMS-REGISTRY', 'item-template.json'), readGit: (args) => run('git', args, dir).out })
    let b = bear()
    if (!b.ok && installCheck.passingIn(b.reason) === 'network') { say('  связь с репозиторием шаблона оборвалась — повторяю один раз'); await pause(); b = bear() }
    if (!b.ok) {
      fail(entry.id, `: ${b.reason}`)
      continue
    }
    entry.born = b.born
    bornNow = b.action === 'born'
    say(b.action === 'born'
      ? `  рождён при установке из ${b.born.from} ${b.born.version} — своя история ${b.commit}`
      : `  живой элемент на ${b.born.from} ${b.born.version} — теперь рождённый: его папку и работу не трогаю; шаблон — npm run template -- offer custom ${entry.id}`)
  }
  if (entry.born) {
    if (!existsSync(join(dir, '.git'))) {
      fail(entry.id, ': папки рождённого элемента нет — его код существовал только здесь, восстановить его неоткуда')
      continue
    }
    const commit = run('git', ['rev-parse', '--short', 'HEAD'], dir).out.trim()
    version = `${entry.born.version ?? 'born'}+${commit || 'no-commit'}`
    say(`  рождён из ${entry.born.from ?? 'шаблона'} ${entry.born.version ?? ''} — код элемента не трогаю, версия ${version}`)
  } else {
    // 374-7: у обязательного элемента своя работа поверх тега (слово владельца 2026-10-02: «пользователь их меняет … прогрессирует
    // ровно точно также как и любой другой WEB4 ITEMS»). Тег Fractera — его предок, а HEAD ушёл дальше: переход на тег стёр бы
    // эту работу из работающего элемента. Такой элемент не переводится на тег; версия — тег+коммит, как у рождённого; новый
    // тег Fractera вливается кнопкой «Обновить» (конфликт — агенту элемента).
    const fractera = existsSync(join(dir, '.git')) && run('git', ['remote', 'get-url', 'upstream'], dir, { quiet: true }).rc === 0 ? 'upstream' : 'origin'
    let ownWork = false
    // Своя работа — коммиты, которых нет ни в одном теге Fractera (сверка не с тегом реестра: после выпуска нового тега правки
    // лежат поверх СТАРОГО, и сверка с новым их бы не увидела).
    if (existsSync(join(dir, '.git'))) {
      run('git', ['fetch', '--quiet', '--tags', fractera], dir)
      ownWork = Number(run('git', ['rev-list', '--count', 'HEAD', '--not', '--tags'], dir).out.trim() || '0') > 0
      // 874 (Roma 2276: «если всё-таки пользователь исправил какой-то один из своих нативных элементов»): edits not committed yet are
      // work too — a checkout under them either refuses (a file the new tag changes: «ОШИБКА перехода», and a node update returned whole
      // for one element) or carries them into a version nobody chose. The build's own traces (tsconfig.json, next-env.d.ts) are not work.
      if (!ownWork) {
        const edited = run('git', ['diff', '--name-only', 'HEAD'], dir, { quiet: true }).out.split('\n').map((l) => l.trim()).filter(Boolean)
          .filter((f) => !/(^|\/)(tsconfig\.json|next-env\.d\.ts)$/.test(f))
          // 881: the node's settings files (CONFIG writes them) are not the element's work — they ride over the new tag (below)
          .filter((f) => !isNodeSetting(f))
        if (edited.length) {
          ownWork = true
          say(`  несохранённые правки (${edited.slice(0, 3).join(', ')}${edited.length > 3 ? ` и ещё ${edited.length - 3}` : ''}) — на тег не перевожу, их сохраняет или убирает агент элемента`)
        }
      }
    }
    if (ownWork) {
      const commit = run('git', ['rev-parse', '--short', 'HEAD'], dir).out.trim()
      const base = run('git', ['describe', '--tags', '--abbrev=0', 'HEAD'], dir).out.trim() || entry.version
      version = `${base}+${commit}`
      say(`  своя работа поверх ${base} — на тег не перевожу, версия ${version}`)
      if (base !== entry.version) say(`  доступен ${entry.version} — влейте его кнопкой «Обновить» (Строительство → GitHub); конфликт уйдёт агенту элемента`)
    }
    // 1. Привести репозиторий к ЗАКРЕПЛЁННОЙ версии.
    if (ownWork) { /* работа человека — не трогаем */ } else if (!existsSync(join(dir, '.git'))) {
      if (existsSync(dir)) rmSync(dir, { recursive: true, force: true })
      const c = await gitNet(['clone', '--quiet', '--branch', entry.version, '--depth', '1', entry.repo, dir], ROOT, {}, dir)
      if (c.rc !== 0) {
        fail(entry.id, ` клона ${entry.version}`, { step: 'git clone', out: c.out, tail: 2 })
        continue
      }
      say('  клонирован')
    } else {
      const got = await gitNet(['fetch', '--quiet', '--tags', fractera], dir)
      // 🛑 СБОРКА NEXT САМА ПРАВИТ `tsconfig.json` (дописывает .next-a/.next-b) и `next-env.d.ts` (295-1, измерено):
      // выпуск, меняющий эти же файлы, git отказывался ставить («Aborting»). Они — след сборки, а не чья-то работа:
      // возвращаем ТОЛЬКО их; любая другая локальная правка по-прежнему останавливает переход.
      const nextOwned = run('git', ['ls-files', '-m'], dir).out.split('\n').map((l) => l.trim())
        .filter((f) => /(^|\/)(tsconfig\.json|next-env\.d\.ts)$/.test(f))
      if (nextOwned.length) run('git', ['checkout', '--quiet', '--', ...nextOwned], dir)
      // 881 (round 2 on aifa.dev: the marketplace client stayed on v0.1.5 for one file CONFIG had written): the node's settings are taken
      // before the checkout and merged into the tag's version after it — the node's values win, the tag's new keys come
      const settings = takeSettings(dir, run)
      const co = run('git', ['checkout', '--quiet', `tags/${entry.version}`], dir)
      if (co.rc !== 0) {
        putSettings(dir, settings)
        // a tag that did not come because the connection broke is the network's failure, not the tag's
        fail(entry.id, ` перехода на ${entry.version}`, got.rc !== 0 ? { step: 'git fetch', out: got.out, tail: 2 } : { step: 'git checkout', out: co.out, tail: 2 })
        continue
      }
      const carried = putSettings(dir, settings)
      say(`  обновлён до закреплённой версии${carried.length ? `; настройки узла перенесены (${carried.join(', ')})` : ''}`)
    }

    // 🔒 Сверяем ФАКТ, а не код возврата: версия, на которой мы стоим, обязана
    // совпасть с реестром. Иначе «поставили v1.0.1» — это обещание, а не факт.
    const head = ownWork ? entry.version : run('git', ['describe', '--tags', '--exact-match'], dir).out.trim()
    if (head !== entry.version) {
      fail(entry.id, `: в папке версия «${head || 'без тега'}», а реестр требует «${entry.version}»`)
      continue
    }
  }

  // 2. Паспорт. Только читаем.
  // 417: старый корневой файл или новая раскладка (паспорт + NODE-CONTRACT.json) — одним модулем.
  const props = elementProps.readElementProps(dir)
  if (!props) {
    fail(entry.id, ': у элемента нет паспорта (OWN-SERVICE-PROPS.json или OWN-SERVICE-PROPS/) — установщику не у кого спросить, как его ставить')
    continue
  }

  // 811-3/811-4: on a dedicated server a custom element gets its own Linux user and its folder's ACLs (`lib/hosting/element-wall.cjs`)
  // BEFORE its packages and build: from here on its own code (install scripts, build, warm-up) runs as that user; elsewhere nothing.
  {
    const w = wall.ensureElementUser(ROOT, entry, dir)
    if (w.skipped !== 'native' && w.skipped !== 'no-wall') say(w.ok ? `  своя стена: пользователь fe-${entry.id}` : `  ⚠ своя стена не поставлена: ${w.out}`)
    if (!w.ok) warn.push(`  ⚠ ${entry.id}: своя стена (811) не поставлена — ${w.out}`)
  }

  // Отметка прошлой установки — она же ответ на вопрос «ставился ли блок ЗДЕСЬ».
  const FORCE = process.argv.includes('--force')
  const stampFile = join(dir, '.install-stamp.json')
  const stamp = existsSync(stampFile) ? JSON.parse(readFileSync(stampFile, 'utf8')) : {}
  const installedHere = existsSync(stampFile)

  // 3. Порт.
  let port
  try {
    const a = await assignPort(entry, props.port?.desired, installedHere)
    port = a.port
    say(`  порт ${port}` + (a.kept ? ' (уже был назначен здесь, не трогаем)'
      : a.inherited ? ' (унаследован из реестра, свободен — берём)'
      : a.moved ? ` (желаемый ${props.port?.desired} занят — уступили)` : ''))
  } catch (e) {
    fail(entry.id, ` порта: ${e.message}`)
    continue
  }
  entry.port = port

  // 4. Зависимости.
  //
  // 🔒 ПОВТОРНЫЙ ПРОГОН НЕ ПЕРЕУСТАНАВЛИВАЕТ И НЕ ПЕРЕСОБИРАЕТ БЕЗ ПРИЧИНЫ.
  // Установку зовут часто — после правки состава, после ввода чужого ключа, из
  // проверок. Минута пересборки на каждый зов превращает «одну команду» в то,
  // чего человек начинает избегать. Отметка в `.install-stamp.json` хранит
  // версию и отпечаток окружения; совпали — работа пропускается и это сказано
  // вслух. `--force` пересобирает всё безусловно.
  // 🔒 296: ЗАВИСИМОСТИ МЕНЯЮТСЯ ТОЛЬКО С `package-lock.json`, А НЕ С ВЕРСИЕЙ. ✗ Измерено 2026-09-24: каждый выпуск
  // (даже правка одной строки) переставлял node_modules — минуты на элемент, и на Windows `npm ci` падал EPERM на
  // `tailwindcss-oxide…node`, который держит работающая служба (три раза за день). Отпечаток замка совпал — пропуск.
  const lockFile = join(dir, 'package-lock.json')
  // ✗ Измерено 2026-09-25: номер версии самого пакета тоже лежит в замке — повышение версии без новых библиотек меняло
  // отпечаток, и зависимости переставлялись (368 с). Отпечаток — по библиотекам, без версии корневого пакета.
  const lockHash = (() => {
    if (!existsSync(lockFile)) return null
    try {
      const lock = JSON.parse(readFileSync(lockFile, 'utf8'))
      delete lock.version
      if (lock.packages?.['']) delete lock.packages[''].version
      return createHash('sha256').update(JSON.stringify(lock)).digest('hex')
    } catch { return createHash('sha256').update(readFileSync(lockFile)).digest('hex') }
  })()
  const depsReady = existsSync(join(dir, 'node_modules')) &&
    (stamp.lockHash ? stamp.lockHash === lockHash : stamp.version === version)

  if (depsReady && !FORCE) {
    say('  зависимости на месте (тот же package-lock.json) — пропущено')
  } else {
    // 🔒 ЖИВУЮ СЛУЖБУ ОСТАНАВЛИВАЕМ ДО ЗАМЕНЫ ЕЁ ЗАВИСИМОСТЕЙ (260-1).
    // ✗ ИЗМЕРЕНО 2026-09-21 на Windows: `npm ci` падал `EPERM unlink` на
    // `better_sqlite3.node` и `vec0.dll` — работающий процесс держит свои нативные
    // файлы, и Windows не даёт их удалить. Повторная установка на живом узле была
    // невозможна вовсе. Цена названа: служба молчит, пока идёт установка; в конце
    // её поднимает шаг 8, а после отказа — та же ветка ниже (`stoppedByInstaller`).
    // 663-6: личного сторожа у элемента больше нет — общий (`fractera-elements-watch`) остановленный элемент не трогает.
    for (const suffix of ['']) {
      const name = `fractera-svc-${entry.id}${suffix}`
      if (works(name) && run(pm2cmd, ['stop', name], ROOT, { quiet: true }).rc === 0) {
        stoppedByInstaller.add(name)
      }
    }
    // 🔒 297: СТАРАЯ ПАПКА БИБЛИОТЕК ОТОДВИГАЕТСЯ, А НЕ УДАЛЯЕТСЯ НА МЕСТЕ. Слово владельца 2026-09-25: продукт «никак не
    // должен зависеть от компьютера пользователя». ✗ Измерено: нативный модуль Tailwind держал VS Code (расширение
    // IntelliSense) — на Windows файл, который держит ЛЮБАЯ программа (редактор, антивирус, бэкап), удалить нельзя
    // (EPERM), и `npm ci` падал, оставляя полуудалённую папку. Замер той же минуты: удалить файл — EPERM, ПЕРЕИМЕНОВАТЬ
    // ПАПКУ — можно. Поэтому `node_modules` уезжает в `node_modules.old-<время>`, `npm ci` ставит свежую, старая
    // удаляется, когда её отпустят (сейчас или при следующей установке).
    // 873-2: under the update the folders moved aside by its own passes are its copies — only the update deletes them
    if (!KEEP_FILE) {
      for (const n of readdirSync(dir)) {
        if (n.startsWith('node_modules.old-')) try { rmSync(join(dir, n), { recursive: true, force: true }) } catch { /* ещё держат — в следующий раз */ }
      }
    }
    let movedAside = null
    if (existsSync(join(dir, 'node_modules'))) {
      const aside = join(dir, `node_modules.old-${Date.now()}`)
      // 873-2: named before npm ci starts — a pass cut in the middle still leaves the way back on record. 873-3: named BEFORE the rename —
      // a power cut between the two would leave the element with no node_modules and no name of the old ones; a name whose folder never
      // came is skipped by the return
      try { kept({ id: entry.id, nodeModules: relative(dir, aside) }); renameSync(join(dir, 'node_modules'), aside); movedAside = aside } catch { /* не вышло — npm ci попробует сам */ }
    }
    nowAt(entry.id, 'deps')
    let ci = run('npm', ['ci', '--no-audit', '--no-fund'], dir)
    if (movedAside && !KEEP_FILE) try { rmSync(movedAside, { recursive: true, force: true }) } catch { say('  прежняя папка библиотек занята другой программой — удалится при следующей установке') }
    keepOut(entry.id, 'npm ci', ci.out)
    // 287: на Windows файл native-модуля бывает занят процессом прошлой сборки (EPERM/EBUSY unlink) — через секунды
    // он свободен. ✗ Измерено: возврат auth после отката упал здесь, повтор минутой позже прошёл. Один повтор; 1032 — и при обрыве сети.
    const why = ci.rc === 0 ? null : installCheck.passingIn(ci.out)
    if (why) {
      say(`  зависимости: ${installCheck.WHY[why]} — повторяю один раз`)
      await pause()
      ci = run('npm', ['ci', '--no-audit', '--no-fund'], dir)
      keepOut(entry.id, 'npm ci — повтор', ci.out)
    }
    if (ci.rc !== 0) {
      fail(entry.id, ' установки зависимостей', { step: 'npm ci', out: ci.out, tail: 6 })
      continue
    }
    say('  зависимости поставлены')
    // 297: отпечаток зависимостей записывается СРАЗУ, а не в конце: ✗ измерено — упавшая после установки сборка
    // оставляла прежнюю отметку, и следующая попытка снова ставила все библиотеки (8 минут).
    try { writeFileSync(stampFile, JSON.stringify({ ...stamp, lockHash }, null, 2), 'utf8'); stamp.lockHash = lockHash } catch { /* отметка в конце */ }
  }

  // 4а. ОФОРМЛЕНИЕ ПРОЕКТА НАСЛЕДУЕТСЯ С РОЖДЕНИЯ (297; слово владельца 2026-09-25: «каждый AGI ITEM наследует дизайн»).
  // Элемент, объявивший в паспорте `settings.owns: DESIGN-CONFIG`, получает текущее оформление сайта, если своего файла
  // ещё нет. ✗ Измерено: новый элемент рисовался оформлением по умолчанию и до первого
  // сохранения выпадал из проекта. Свой файл не перезаписывается никогда.
  if (entry.id !== 'root' && Array.isArray(props.settings?.owns) && props.settings.owns.includes('DESIGN-CONFIG')) {
    const own = join(dir, 'DESIGN-CONFIG', 'design-config.json')
    const site = registry.services.find((x) => x.id === 'root')
    const from = site ? join(entryDir(site), 'DESIGN-CONFIG', 'design-config.json') : null
    if (!existsSync(own) && from && existsSync(from)) {
      mkdirSync(dirname(own), { recursive: true })
      cpSync(from, own)
      say('  оформление проекта взято у сайта (DESIGN-CONFIG)')
    }
  }

  // 5. Файл окружения — С ИМЕНЕМ, КОТОРОЕ НАЗВАЛ САМ БЛОК.
  const envName = props.env?.file
  if (!envName) {
    fail(entry.id, ': паспорт не называет env.file — установщик не станет угадывать имя файла окружения')
    continue
  }
  const exampleName = props.env?.example ?? '.env.example'
  const examplePath = join(dir, exampleName)
  if (!existsSync(examplePath)) {
    fail(entry.id, `: нет ${exampleName} — список вопросов отсутствует`)
    continue
  }

  const vars = parseExample(readFileSync(examplePath, 'utf8'))

  // 🛑 ПУСТОЙ РАЗБОР — ЭТО ОТКАЗ, А НЕ «ВОПРОСОВ НЕТ». Элемент, у которого есть
  // `.env.example`, обязан объявить хотя бы одну переменную; ноль означает, что
  // сломался разбор, а не что настраивать нечего. Без этой проверки установщик
  // пишет пустой файл окружения и рапортует об успехе — служба поднимается с
  // умолчаниями, включая отсутствующий ключ, и выглядит рабочей.
  if (vars.length === 0) {
    fail(entry.id, `: в ${exampleName} не разобрано ни одной переменной. ` +
        'Либо файл пуст, либо сломан разбор — в обоих случаях писать окружение нельзя.')
    continue
  }

  const ctx = { port, id: entry.id, kind: entry.kind, props, nodePort, dir }
  // 340-4 / 341-1: набор языков, язык по умолчанию и разблокированные для поисковиков — `elementLanguages`: свой APP-CONFIG
  // элемента, а у подключённого к CONFIG — поверх него копия настроек проекта.

  const lines = [
    '# ПОРОЖДЁННЫЙ ФАЙЛ. Его пишет `npm run services:install` узла WEB4.',
    '#',
    '# 🛑 ПРАВКА ЗДЕСЬ ЖИВЁТ ДО СЛЕДУЮЩЕЙ УСТАНОВКИ И ИСЧЕЗАЕТ МОЛЧА.',
    '# Настройки меняются в составе узла (WEB4-ITEMS-REGISTRY/web4-items.json) и в паспорте элемента,',
    '# а не здесь. Исключение — чужие ключи: их вписывают сюда, потому что',
    '# установщик их не выдумывает.',
    `#`,
    `# элемент: ${entry.id} · версия: ${version} · порт: ${port}`,
    `# порождён: ${new Date().toISOString()}`,
    '',
  ]

  // 818-7c (817 H6): A CUSTOM ELEMENT HOLDS ONLY ITS OWN KEY — its SETTINGS_SECRET is its ELEMENT_KEY, DATA_SECRET is withheld
  // (`lib/web4-items/element-env-keys.mjs`); a native element keeps both, as before.
  // 1030: a native that reads foreign words (`keys: "own"` of its registry entry) holds only its own key too.
  const ownKey = holdsOwnKey(entry)
  const ownTree = require('../lib/web4-items/element-tree.cjs').isOwnTree(entryDir(entry)) // 1038-12: a native of the new tree is never «of an older template»
  for (const v of vars) {
    const own = nodeKeyValue(v.name, entry, sharedSecret)
    if (own !== undefined) {
      if (v.name === 'DATA_SECRET' && entry.kind === 'user' && !ownTree) say(`  ⚠ DATA_SECRET is withheld from the custom element «${entry.id}» (818-7c): its .env.example is of an older template — take the template update; its own key (ELEMENT_KEY) opens its stores`)
      lines.push(`${v.name}=${own}`)
    } else if (v.kind === 'secret') {
      lines.push(`${v.name}=${sharedSecret(v.name)}`)
    } else if (v.kind === 'element-key') {
      // 654-6: the element's own key — made from the node's DATA_SECRET (the same one every native element holds), never stored by the
      // node: it is computed again at every install, so a new DATA_SECRET gives every element its new key.
      const key = elementKeyOf(entry.id, sharedSecret('DATA_SECRET')) ?? ''
      // 859-2 (the fractera.ai server, 2026-11-24: lidt5 reported an empty ELEMENT_KEY and the install said nothing): a declared element key
      // that comes out empty is said aloud — the element would reach no store, and its data road would fall to a local file.
      if (!key) say(`  ⚠ ${v.name} of «${entry.id}» came out EMPTY (an id the key function refuses, or no DATA_SECRET on the node) — the element reaches no store with its own key`)
      lines.push(`${v.name}=${key}`)
    } else if (v.kind === 'own') {
      const kept = readEnvFile(join(dir, envName)).get(v.name)
      // 324-9: набор языков, выбранный на странице «Настройки сайта» элемента (его APP-CONFIG → `languages`), сильнее
      // прежнего значения: набор вшивается при сборке, и пересборка обязана взять выбор человека. Нет записи — как было.
      const chosen = elementLanguages(dir, entry.id, ROOT)
      if (chosen && v.name === 'NEXT_PUBLIC_SUPPORTED_LANGUAGES') lines.push(`${v.name}=${chosen.supported.join(',')}`)
      else if (chosen && v.name === 'NEXT_PUBLIC_DEFAULT_LOCALE') lines.push(`${v.name}=${chosen.default}`)
      // 340-4: записи `indexed` нет — прежнее значение остаётся (как у остальных своих переменных).
      else if (chosen?.indexed && v.name === 'NEXT_PUBLIC_INDEXED_LANGUAGES') lines.push(`${v.name}=${chosen.indexed.join(',')}`)
      else lines.push(`${v.name}=${kept !== undefined ? kept : v.example}`)
    } else if (v.kind === 'foreign') {
      const kept = readEnvFile(join(dir, envName)).get(v.name)
      if (kept && kept.trim() !== '') {
        // 🔒 Чужой ключ, однажды введённый человеком, ПЕРЕЖИВАЕТ переустановку.
        // Иначе установка стирала бы работу человека, и он вводил бы ключ снова.
        lines.push(`${v.name}=${kept}`)
      } else {
        lines.push(`${v.name}=`)
        // 904-7 (fractera.ai's report, 2026-12-03): the OpenAI key is taken from the core first (CLAUDE.md §2) — with the core's key the
        // element is not missing it, and «впишите» would send the person to type a key the node already has
        if (!(v.name === 'OPENAI_API_KEY' && (nodeEnv.get('OPENAI_API_KEY') ?? '').trim())) missingForeign.push({ id: entry.id, name: v.name, file: join(dir, envName) })
      }
    } else {
      lines.push(`${v.name}=${derivedValue(v.name, ctx)}`)
    }
  }

  // 🔒 ДОМЕН ДОПИСЫВАЕТ ТО, ЧЕГО БЛОК НЕ ОБЪЯВИЛ (259-8): `AUTH_TRUST_HOST` не
  // стоит в `.env.example` службы входа, а без него за туннелем она отвечает 500.
  // Дописываются только элементу, который объявил `NEXTAUTH_URL`, — то есть входу.
  if (vars.some((v) => v.name === 'NEXTAUTH_URL')) {
    const domain = authEnvOverrides(ROOT, [])
    for (const [name, value] of Object.entries(domain || {})) {
      if (!vars.some((v) => v.name === name)) lines.push(`${name}=${value}`)
    }
  }

  // 🔒 ЧТО ВПИСАЛ ЧЕЛОВЕК ИЛИ ЭКРАН УЗЛА, ПЕРЕЖИВАЕТ ПЕРЕУСТАНОВКУ, ДАЖЕ ЕСЛИ БЛОК ЭТОГО НЕ ОБЪЯВИЛ
  // (265-6). Ключи Google и Resend экраны пишут сюда же (`lib/domain/auth-env.ts`), а в `.env.example`
  // службы входа их нет. ✗ Оплачено: переустановка 2026-09-22 18:09Z переписала файл по списку
  // объявленных и молча стёрла ключи Google — вход через Google выключился, экран показал «не задано».
  const written = new Set(lines.map((l) => l.split('=')[0]))
  for (const [name, value] of readEnvFile(join(dir, envName))) {
    // 🔒 654-6: THE NODE'S MASTER KEY IS NEVER CARRIED OVER. `DATA_SECRET` opens every element's space in every store; an element whose
    // `.env.example` no longer declares it (the custom template since 654-6 declares ELEMENT_KEY instead) loses it at this install —
    // ✗ without this line the carry-over above would keep the old value alive, and the separation would only look done. An element
    // born from an older template still declares it and keeps it until its owner takes the template update (`npm run contacts`
    // names such elements, 804-4).
    if (MASTER_KEYS.has(name)) continue
    if (ownKey && NODE_KEYS.has(name)) continue // 818-7c: a key of the whole node is never carried into a custom element
    if (!written.has(name) && value.trim() !== '') lines.push(`${name}=${value}`)
  }

  const envText = lines.join('\n') + '\n'
  writeFileSync(join(dir, envName), envText, 'utf8')
  say(`  ${envName} написан (${vars.length} переменных)`)

  // Отпечаток окружения БЕЗ строки времени: иначе он меняется каждый прогон, и
  // отметка перестала бы отличать настоящую правку от повторного зова.
  const envFingerprint = createHash('sha256')
    .update(envText.split('\n').filter((l) => !l.startsWith('# порождён:')).join('\n'))
    .digest('hex')
    .slice(0, 16)

  let undeployed = false
  // 837-1: did THIS pass build the element? Only then its «собран» moves (`builtAt` of the stamp).
  let didBuild = false
  if (props.runtime?.build) {
    // 🛑 «СОБРАНО» — ЭТО ФАЙЛ СЕРВЕРА, А НЕ ПАПКА `.next` (265-6). ✗ Оплачено: сборка, прерванная
    // на Windows `EBUSY`, стёрла standalone-сервер и оставила `.next`; следующий прогон счёл элемент
    // собранным и ответил «нечем запускать».
    const server = stamp.start?.args?.[0]
    const built = server ? existsSync(join(stamp.start.cwd || dir, server)) : existsSync(join(dir, '.next'))
    undeployed = KEEP_UNDEPLOYED && built && version.includes('+') && typeof stamp.version === 'string' && stamp.version !== version
    if (undeployed) {
      say(`  своя неразвёрнутая работа: работает ${stamp.version}, в репозитории ${version} — не пересобираю, её разворачивает сам элемент`)
    } else if (built && !FORCE && !REBUILD && stamp.version === version && stamp.env === envFingerprint) {
      say('  сборка на месте (версия и окружение те же) — пропущена')
    } else {
      didBuild = true
      // 1032: the checks go first and by name, the build after them; a released version leaves its tests where it was released
      const scripts = (() => { try { return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).scripts ?? {} } catch { return {} } })()
      const plan = installCheck.planOf(scripts, { proven: provenCode(entry, dir, { version, stamp, bornNow }), hasBin: (b) => existsSync(join(dir, 'node_modules', '.bin', b)) })
      // 🔒 СБОРКА БЕЗ ПРОСТОЯ (280-9, слово владельца 2026-09-24: «blue/green build without downtime»).
      // Элемент, объявивший в паспорте `runtime.distDirEnv`, собирается В СОСЕДНЮЮ ПАПКУ (.next-a /
      // .next-b попеременно), пока работает прежняя сборка: процесс не останавливается, EBUSY не
      // возникает — сборка не трогает файлы, которые держит сервер. Провал оставляет прежнюю версию
      // работать нетронутой. Успех — отметка переключается на новую папку, процесс перезапускается
      // (секунды), старая папка удаляется после перезапуска.
      const distEnv = props.runtime?.distDirEnv
      if (distEnv) {
        const fromServer = server ? String(server).split(/[\\/]/)[0] : null
        // 285-4: у службы, чей старт — `server.js`, текущую папку помнит отметка.
        const current = typeof stamp.dist === 'string' && stamp.dist.startsWith('.next') ? stamp.dist : fromServer
        const target = current === '.next-a' ? '.next-b' : '.next-a'
        // Папка прошлой-прошлой сборки: обычно уже свободна; занята — next build очистит её сам.
        try { rmSync(join(dir, target), { recursive: true, force: true }) } catch { /* next build очистит */ }
        // 402: типы работающей сборки не должны проверяться новой (lib/deploy/stale-types.mjs).
        dropStaleTypes(dir, target)
        const env = { [distEnv]: target }
        const bad = await checksOf(entry.id, dir, plan, env) ?? await buildOf(entry.id, dir, plan, scripts, env)
        if (bad) {
          rmSync(join(dir, target), { recursive: true, force: true })
          fail(entry.id, ' сборки элемента (работающая версия не тронута)', bad)
          continue
        }
        builtDist = target
        if (current && current !== target && current.startsWith('.next')) retiredDists.push({ id: entry.id, dir: join(dir, current), name: current })
        say(`  собран в ${target} без остановки службы`)
      } else {
      // 1032: its checks run while it still works — it is stopped for the build alone
      const early = await checksOf(entry.id, dir, plan, {})
      if (early) { fail(entry.id, ' сборки элемента (работающая версия не тронута)', early); continue }
      // 🔒 ЖИВУЮ СЛУЖБУ ОСТАНАВЛИВАЕМ И ДО ПЕРЕСБОРКИ (265-6), тем же приёмом, что до замены
      // зависимостей. ✗ Измерено 2026-09-23 дважды: сборка на Windows падала `EBUSY rmdir` на
      // `.next/standalone` — работающий сервер держит свои файлы, — и уже СТЕРЕВ сервер, не
      // записывала новый. Служба жила из памяти до первого перезапуска, после него — вход мёртв.
      for (const suffix of ['']) {
        const name = `fractera-svc-${entry.id}${suffix}`
        if (!stoppedByInstaller.has(name) && works(name) &&
            run(pm2cmd, ['stop', name], ROOT, { quiet: true }).rc === 0) {
          stoppedByInstaller.add(name)
        }
      }
      // 🔒 ПЕРЕСБОРКА С ОТКАТОМ (280-6). ✗ Измерено 2026-09-24: пересборка сайта, запущенная правкой
      // оформления, упала на Windows `kill EPERM` (сбой воркера `next build`) — а `next build` к этому
      // моменту уже стёр `.next`. Сайту стало нечем запускаться, pm2 ушёл в вечный рестарт, и корень
      // домена лежал ~18 минут. Поэтому: рабочая сборка копируется ДО сборки в `data/services/<id>/`
      // (вне дерева элемента и вне git); провал — одна повторная попытка; снова провал — сборка
      // возвращается на место, и элемент поднимается прежним.
      const standaloneDir = server ? dirname(join(stamp.start.cwd || dir, server)) : null
      const standaloneRoot = standaloneDir ? join(dir, '.next', 'standalone') : null
      const backup = standaloneRoot ? join(serviceDataDir(entry.id), 'standalone-prev') : null
      if (backup && built && existsSync(standaloneRoot)) {
        rmSync(backup, { recursive: true, force: true })
        cpSync(standaloneRoot, backup, { recursive: true })
        kept({ id: entry.id, standalonePrev: backup })
      }
      const bad = await buildOf(entry.id, dir, plan, scripts, {})
      if (bad) {
        if (backup && existsSync(backup)) {
          rmSync(standaloneRoot, { recursive: true, force: true })
          cpSync(backup, standaloneRoot, { recursive: true })
          say('  прежняя сборка возвращена на место — элемент поднимется ею')
        }
        fail(entry.id, ' сборки элемента', bad)
        continue
      }
      say('  собран')
      }
    }
  }

  // 6. ЧЕМ ЭТУ СЛУЖБУ ЗАПУСКАТЬ — выясняется здесь и записывается в отметку.
  //
  // 🔒 ЭТО МАШИННЫЙ ФАКТ, И ПОТОМУ ЕМУ НЕ МЕСТО В ПАСПОРТЕ. Паспорт принадлежит
  // службе и одинаков у всех, кто её поставил; путь к собранному серверу зависит
  // от того, как Next вывел корень трассировки НА ЭТОЙ машине. Измерено: из-за
  // соседнего package-lock.json узла standalone-сервер авторизации уехал в
  // `.next/standalone/WEB4-ITEMS/core/auth/server.js`, а не в корень standalone.
  //
  // 🛑 И ВТОРОЕ, ЧЕГО NEXT НЕ ДЕЛАЕТ САМ: статику в standalone он не копирует.
  // Без этого страницы рисуются, а КАЖДЫЙ стиль и скрипт отдают 404 — снаружи
  // это выглядит «сломалась вёрстка», а не «не доделана упаковка».
  // 969-1: the folder of the build this pass retires — its static stays served one generation (resolveStart).
  const start = resolveStart(dir, props, builtDist ?? currentDist(stamp), builtDist ? retiredDists.find((r) => r.id === entry.id)?.name ?? null : null)
  // 576-1: прогретая новая сборка живёт до снимка копии ниже и останавливается после него.
  if (builtDist && start) nowAt(entry.id, 'start')
  let warm = builtDist && start ? await warmUp(start, props.health?.path) : null
  if (warm) say(`  ${warm.note}`)
  if (!start) {
    fail(entry.id, ': нечем запускать — не нашёл ни standalone-сервера, ни простой команды старта')
    continue
  }
  say(`  запуск: ${start.cmd} ${start.args.join(' ')}`)

  try {
    writeFileSync(stampFile, JSON.stringify({
      // 692-4: неразвёрнутая работа не становится «работающей версией» — отметка остаётся прежней.
      version: undeployed ? stamp.version : version,
      env: undeployed ? stamp.env : envFingerprint,
      lockHash,
      port,
      start,
      // 285-4: папка текущей сборки — для служб, чей старт не называет её путём (Express со встроенным Next).
      ...(props.runtime?.distDirEnv ? { dist: builtDist ?? currentDist(stamp) } : {}),
      health: props.health?.path ?? null,
      at: new Date().toISOString(),
      // 837-1 (✗ measured on the server 2026-11-22: every element «собран 12:20» — the update's install pass, which built nothing):
      // the moment of the last BUILD, kept through passes that skip it; `at` stays the moment of the last install pass.
      builtAt: didBuild ? new Date().toISOString() : (stamp.builtAt ?? buildIdTime(dir, builtDist ?? currentDist(stamp)) ?? stamp.at ?? null),
    }, null, 2), 'utf8')
    // 576-1: копия снимается ПОСЛЕ отметки — `static-copy.mjs` берёт из неё папку сборки и версию, а `--port` меняет только то,
    // откуда брать страницы. Только у элемента со сборкой в соседнюю папку: у прочих отметка не знает папки сборки.
    if (!warm && props.runtime?.distDirEnv && copyLagsWhileOff(entry.id, version)) {
      warm = await warmUp(start, props.health?.path)
      say(warm.port
        ? `  выключен, а снимок его страниц другой версии — установленная сборка ${warm.note.replace(/^прогрет/, 'прогрета')}, только ради копии`
        : `  выключен, а снимок его страниц другой версии — ${warm.note}`)
    }
    if (warm?.port && props.runtime?.distDirEnv) snapshotCopy(entry.id, warm.port)
  } finally {
    warm?.stop?.()
  }

  summary.push({ id: entry.id, version: version, port, stack: props.runtime?.stack })
}

// ── 6. Фактические порты — обратно в реестр ──────────────────────────────────
// 834-12 (✗ 2026-11-21 21:50: j58fl deleted from the panel during its deployment came back as a ghost entry): the disk decides which
// elements exist, this install — what it measured about the ones it installed.
{
  const { mergeRegistry } = require('../lib/web4-items/registry-merge.cjs')
  const disk = (() => { try { return JSON.parse(readFileSync(REGISTRY, 'utf8')) } catch { return null } })()
  const m = mergeRegistry(registry, disk, registryAtStart, entriesAtStart)
  registry.services = m.registry.services
  if (m.dropped.length) say(`  удалены из панели во время установки — в реестр не возвращаю: ${m.dropped.join(', ')}`)
  if (m.born?.length) say(`  рождены во время установки — сохранены в реестре: ${m.born.join(', ')}`)
}
writeFileSync(REGISTRY, JSON.stringify(registry, null, 2) + '\n', 'utf8')

// ── 7. NEXT_PUBLIC_* узла — единственное вынужденное исключение ──────────────
//
// 🔒 Браузер реестра не читает, а эти значения запекаются в бандл при сборке.
// Поэтому они — производное от реестра, и в шапке файла это сказано словами.
const authPort = registry.services.find((s) => s.id === 'auth')?.port
const dataPort = registry.services.find((s) => s.id === 'data')?.port
if (Number.isInteger(authPort)) newNodeVars.set('NEXT_PUBLIC_AUTH_URL', `http://127.0.0.1:${authPort}`)
if (Number.isInteger(dataPort)) newNodeVars.set('NEXT_PUBLIC_MEDIA_URL', `http://127.0.0.1:${dataPort}`)

if (newNodeVars.size > 0) {
  const existing = existsSync(NODE_ENV_FILE) ? readFileSync(NODE_ENV_FILE, 'utf8') : ''
  let text = existing
  const header = '\n# ─── ПРОИЗВОДНОЕ ОТ web4-items.json — пишет npm run services:install ───\n' +
    '# Правка здесь держится до следующей установки. Источник — реестр состава.\n' +
    '# NEXT_PUBLIC_* стоят тут вынужденно: браузер реестра не читает, а эти\n' +
    '# значения запекаются в бандл на сборке — значит после установки нужна пересборка.\n'
  if (!text.includes('ПРОИЗВОДНОЕ ОТ web4-items.json')) text += header
  for (const [k, v] of newNodeVars) {
    const re = new RegExp(`^${k}=.*$`, 'm')
    if (re.test(text)) text = text.replace(re, `${k}=${v}`)
    else text += `${k}=${v}\n`
  }
  mkdirSync(dirname(NODE_ENV_FILE), { recursive: true })
  // 910-8 B: the core's env keeps 0600 — written through the one atomic writer, closed again after (fractera.ai, Telegram 3802, 3835)
  envWrite.writeEnvAtomic(NODE_ENV_FILE, text, { coreDir: ROOT })
  envWrite.closeCoreEnvs(ROOT)
  say(`\n  .env.local узла: обновлено переменных — ${newNodeVars.size}`)
}

// ── 8. Обновить живущие процессы, если они уже запущены ──────────────────────
//
// 🛑 `pm2 delete` + `pm2 start`, А НЕ `restart`. pm2 ХРАНИТ ОКРУЖЕНИЕ ПРОЦЕССА:
// переменная, убранная из конфига, остаётся в живом процессе, и `--update-env`
// её не вычищает. Оплачено дважды за один вечер, и оба раза выглядело как
// «правка не применилась».
//
// 🔒 ЗАПУСКАЕМ ТОЛЬКО ТО, ЧТО УЖЕ БЫЛО ЗАПУЩЕНО. Установка — не команда «подними
// узел»: её зовут и на свежей машине, где сайт ещё не поднимали. Подняться
// целиком — дело `npm run serve:start`.
const running = [...new Set([...runningAtStart, ...knownNow()])]

// 567: умолчание элемента из паспорта (`power.default: "off"`) — в реестр узла, пока человек не выбирал сам; выключенный — строкой.
// Ниже поднимается только то, что работало, а выключенный не работает и в ecosystem его нет — запуска не будет.
{
  const power = require('../lib/web4-items/element-power.cjs')
  const { readElementProps } = require('../lib/web4-items/element-props.cjs')
  for (const s of summary) {
    const entry = (power.readRegistry(ROOT).services || []).find((e) => e.id === s.id)
    if (!entry) continue
    if (power.seedPower(s.id, readElementProps(entryDir(entry)), ROOT)) say(`  ${s.id}: выключен по умолчанию своего паспорта — включить: npm run element:power -- ${s.id} on`)
    const off = power.offOf((power.readRegistry(ROOT).services || []).find((e) => e.id === s.id))
    if (off) {
      say(`  ${s.id}: выключен (${power.reasonIn(off, 'ru')}) — не запускаю`)
      // 1038-12: сон записан — процесс уходит сразу, а не когда до него дойдёт очередь ниже: порт ждёт привратник. 1038-13: и тот, кого
      // разбудили в эту самую минуту, уже после списка
      if (running.length > 0) run(pm2cmd, ['delete', `fractera-svc-${s.id}`], ROOT, { quiet: true })
    }
  }
}

const refreshed = []
for (const s of summary) {
  for (const suffix of ['']) {
    const name = `fractera-svc-${s.id}${suffix}`
    if (!running.includes(name)) continue
    run(pm2cmd, ['delete', name], ROOT, { quiet: true })
    const st = run(pm2cmd, ['start', 'ecosystem.config.cjs', '--only', name], ROOT, { quiet: true })
    if (st.rc === 0) refreshed.push(name)
  }
}
// Остановленное установщиком и не поднятое выше (элемент упал) поднимается прежним:
// узел без службы входа хуже узла со старой службой входа.
for (const name of stoppedByInstaller) {
  if (refreshed.includes(name)) continue
  if (run(pm2cmd, ['start', name], ROOT, { quiet: true }).rc === 0) refreshed.push(name)
}
// 663-6: один сторож на все элементы — личные сторожа прежних версий убираются, общий поднимается, если не запущен.
if (running.length > 0) {
  const watch = require('../lib/web4-items/elements-watch.cjs')
  const legacy = watch.dropLegacyWatchers(ROOT)
  if (legacy.length) say(`  личные сторожа прежней версии убраны (${legacy.length}) — их заменяет один ${watch.NAME}`)
  if (watch.ensureElementsWatch(ROOT)) say(`  запущены ${watch.NAME} (один сторож здоровья на все элементы) и ${watch.GATEKEEPER} (привратник спящих)`)
}
// Старая папка сборки удаляется после перезапуска. Windows отпускает файлы убитого процесса не сразу
// (✗ измерено 2026-09-24: rmSync сразу после pm2 delete уронил установщик до pm2 save) — несколько
// попыток с паузой; не вышло — папка неактивна и будет удалена перед следующей сборкой в неё.
for (const old of retiredDists) {
  // 873-2: under the update the previous build stays until its check — the element returns to it if the node must return whole
  if (KEEP_FILE) { kept({ id: old.id, dist: old.name }); continue }
  let gone = false
  for (let i = 0; i < 6 && !gone; i += 1) {
    try { rmSync(old.dir, { recursive: true, force: true }); gone = true } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2000) }
  }
  if (!gone) say(`  прежняя сборка ${old.dir} пока занята системой — удалится перед следующей сборкой`)
}
if (refreshed.length) {
  run(pm2cmd, ['save'], ROOT, { quiet: true })
  say(`\n  перезапущено с чистым окружением (delete + start): ${refreshed.join(', ')}`)
}

// ── Итог ─────────────────────────────────────────────────────────────────────
say('\n── СОСТАВ УЗЛА ПОСЛЕ УСТАНОВКИ')
for (const s of summary) say(`  ${s.id} — ${s.version} — порт ${s.port} — ${s.stack}`)

if (warn.length) { say('\n── ЗАМЕЧАНИЯ'); warn.forEach((w) => say(w)) }

if (missingForeign.length) {
  say('\n── ЧУЖИЕ КЛЮЧИ, КОТОРЫХ НЕТ. Установщик их не выдумывает.')
  for (const m of missingForeign) {
    say(`  ${m.id}: ${m.name} — впишите в ${m.file}`)
  }
  say('  Без них элемент работает, но способность, которой они нужны, отвечает отказом.')
}

if (REPORT_FILE) {
  try {
    mkdirSync(dirname(REPORT_FILE), { recursive: true })
    writeFileSync(REPORT_FILE, JSON.stringify({ at: new Date().toISOString(), ok: failed === 0, installed: summary.map((s) => s.id), failures }, null, 2) + '\n')
  } catch (e) { say(`  ⚠ отчёт установки не записан: ${e.message}`) }
}
if (failed > 0) {
  // 1032: the pass ends with the names: which element, which step, its first words, where the whole output is
  say('')
  for (const f of failures) say(`===STEP_FAILED=== ${f.kind} · ${f.detail}`)
  say(`===SERVICES_INSTALL_FAILED=== элементов с ошибкой: ${failed} — ${installCheck.lastLine(failures)}`)
  process.exit(1)
}

// 385-3: полная установка пересобрала все элементы — копия в Cloudflare каждому адресу узла (одиночную `--only` копирует
// `scripts/deploy-elements.mjs` сам). Узел без своего домена — ничего не запускается.
// 576-1: элементы, чью копию эта установка уже сняла с прогрева, проход пропускает (`--since`), выключенные — тоже.
if (!ONLY && require('../lib/web4-items/static-copy-start.cjs').startStaticCopyAll(ROOT, [`--since=${INSTALL_STARTED_AT}`])) say('\n  копии публичных страниц в Cloudflare обновляются в фоне — итог на «Активации домена»')

// 548: граница агента элемента — инструкция ядра не грузится, выход за папку только с ответа человека.
spawnSync(process.execPath, [join(ROOT, 'scripts', 'element-isolate.mjs')], { cwd: ROOT, windowsHide: true, stdio: 'inherit' })
// 553: установка узла — каталог «Все проекты» заново, если ядро уже работает (рождение и развёртывание обновляют его и сами).
// 714-6: и одиночная `--only` — её зовёт раскатка шаблона (навык release-template) и ремонт руками. ✗ Замерено на стенде qfx9w
// 2026-11-10: дверь оболочки элемента статическая и запекается сборкой ДО того, как старт элемента заберёт копию с каталогом узла, —
// шапка теряла «Нативные / Кастомные элементы», пока один сигнал `/api/settings/changed` её не освежил. Каталог ядра шлёт этот сигнал.
{
  let coreUp = false
  try { coreUp = (await probe(`http://localhost:${JSON.parse(readFileSync(join(ROOT, 'logs', 'runtime.json'), 'utf8')).port ?? 24680}/api/health`, 5000)).status === 200 } catch { /* ядро не запущено */ }
  const onlyPort = ONLY ? (() => { try { const reg = JSON.parse(readFileSync(join(ROOT, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')); return (reg.services ?? []).find((e) => e.id === ONLY)?.port ?? null } catch { return null } })() : null
  // 1032: an element that does not run (a new one is started after this pass, a sleeping one is not) is not waited for: a minute of silence
  const waitPort = refreshed.includes(`fractera-svc-${ONLY}`) ? onlyPort : null
  // 1032: nor is anybody inside a node update (`--keep-previous`): it sends the catalog itself once the new core works, and one silent element cost
  // this pass two minutes of waiting for a letter that the old core would have written
  if (coreUp && !KEEP_FILE && (!ONLY || onlyPort)) await within(300_000, () => require('../lib/web4-items/catalog-notify.cjs').notifyCatalog('install', ROOT, ONLY ? { waitPort } : { waitAll: true }))
}
// 598-2: база навыков узла (lib/agent-kit/skills/base) — в общий граф один раз: только то, чего в учёте графа ещё нет. Мягкий шаг:
// на свежей машине граф ещё не запущен и ключа OpenAI нет — строка, и базу загрузит главный агент (npm run skills-base), когда
// skills_find скажет, что её нет в графе.
if (!ONLY) {
  if (!running.includes('fractera-svc-graph')) {
    say('\n  база навыков узла: граф не был запущен — загрузится позже командой npm run skills -- base-load')
  } else {
    const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'skills.mjs'), 'base-load', '--wait'], { cwd: ROOT, encoding: 'utf8', windowsHide: true, timeout: 900_000 })
    const line = String(r.stdout ?? '').split(/\r?\n/).find((l) => l.startsWith('===SKILLS_BASE')) ?? `код ${r.status}${r.error ? ` ${r.error.message}` : ''}`
    say(`\n  база навыков узла → граф: ${line}`)
  }
}
// 627-3: каталог навыков — готовым файлом из релиза ядра; модель сверяется с элементом embeddings, если он отвечает.
if (!ONLY) {
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'skills.mjs'), 'catalog-install'], { cwd: ROOT, encoding: 'utf8', windowsHide: true, timeout: 900_000 })
  const line = String(r.stdout ?? '').split(/\r?\n/).find((l) => l.startsWith('===SKILLS_CATALOG')) ?? `код ${r.status}${r.error ? ` ${r.error.message}` : ''}`
  say(`\n  каталог навыков узла: ${line}`)
}
say('\n🛑 После установки узлу нужна ПЕРЕСБОРКА: npm run serve:rebuild — значения')
say('   NEXT_PUBLIC_* запекаются в сборку, и без неё правка не применится.')
say('===SERVICES_INSTALL_OK===')
clearInterval(hold)
