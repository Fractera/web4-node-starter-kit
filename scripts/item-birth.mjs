// РОЖДЕНИЕ ЭЛЕМЕНТА ИЗ ШАБЛОНА (узел, шаг 319-1). Запуск из корня узла: `npm run items:birth -- <id>`.
//
// 🎯 Слово владельца 2026-09-27: «стартер Fractera item starter скачивался [из] репозитория Fractera, но при этом чтобы была
// возможность пользователя … сохранить его обновлённую версию на своем гит хаб». Отсюда устройство:
//   1. черновик `<id>` (кнопка «Создать микросервис», 314-1) — единственный вход: рождается только то, что человек завёл;
//   2. шаблон берётся по ЗАКРЕПЛЁННОМУ тегу из `WEB4-ITEMS-REGISTRY/item-template.json` в `WEB4-ITEMS/user/<id>`;
//   3. история шаблона отрезается: у элемента своя история с первым коммитом «born from …» и НЕТ `origin` шаблона —
//      это самостоятельный проект; в GitHub человека он уходит позже кнопкой (319-5);
//   4. паспорт `OWN-SERVICE-PROPS.json` получает `id` элемента — все имена элемент читает оттуда;
//   5. запись реестра с полем `born`: установщик и `serve.mjs` такую папку не клонируют и не переводят на тег (иначе
//      следующая установка стёрла бы работу агента); `repo`/`version` — правда о происхождении (их требует сторож реестра);
//   6. дальше — ТОТ ЖЕ путь, что установка службы: `services-install.mjs --only <id>` (порт, `.env`, сборка);
//   7. запуск службы и сторожа в pm2 + `pm2 save` (установщик новые службы не поднимает) и ожидание `/api/health` по факту.
//
// 🔒 Процессы — `windowsHide: true` (закон 2026-09-18). Ничего не делается само: прибор запускает человек (или кнопка 319-3).
// 🔒 Отказ до записи реестра не оставляет следов; отказ сборки оставляет папку и запись — повтор одной командой (печатается).

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { machineArgs } from '../lib/deploy/git-identity.mjs'
import { nodePlace } from '../lib/hosting/place.mjs'
import { ownAppAllowed } from '../lib/hosting/home-rules.mjs'
// 915-1: the clone of the tag, the passport and the first commit — one source with the installer's birth of root.
import { bornMessage, cloneTemplate, firstCommit, ownGit, passportFile, stampPassport, wearLook, writeWho } from '../lib/web4-items/birth-clone.mjs'

const require = createRequire(import.meta.url)
const { isOwnTree } = require('../lib/web4-items/element-tree.cjs')
const { REGISTRY_FILE, itemDir, entryDir } = require('../lib/web4-items/paths.cjs')

const ROOT = process.cwd()
const DRAFTS_FILE = join(ROOT, 'data', 'web4-drafts.json')
// 544-3 (владелец 2026-10-19): нативный элемент рождается из своего шаблона — `--native`. Остальной путь рождения тот же.
// 582 (владелец 2026-10-24): `--native` передаёт и дверь рождения — черновику, заведённому кнопкой «Создать нативный элемент»
// (`native: true` в `data/web4-drafts.json`); «Создать WEB4 ITEM» по-прежнему рождает кастомные.
const TEMPLATE_FILE = join(ROOT, 'WEB4-ITEMS-REGISTRY', process.argv.includes('--native') ? 'native-template.json' : 'item-template.json')
const ID = /^[a-z][a-z0-9]{4,23}$/
const t0 = Date.now()
const say = (m) => console.log(m)
const stage = (m) => say(`[${((Date.now() - t0) / 1000).toFixed(1)} с] ${m}`)

function fail(reason, cleanDir = null) {
  if (cleanDir && existsSync(cleanDir)) rmSync(cleanDir, { recursive: true, force: true })
  say(`===BIRTH_FAILED=== ${reason}`)
  process.exit(1)
}

function git(args, cwd) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true })
  return { rc: r.status ?? 1, out: `${r.stdout ?? ''}${r.stderr ?? ''}` }
}

const id = process.argv[2]
if (!id || !ID.test(id)) fail(`имя «${id ?? ''}» — не имя черновика (буква, затем 4–23 строчных латинских или цифр)`)
// 804-2 (the owner, 2026-11-19: «при создании элементы не повторно спрашивают какой я хочу элемент для одного хозяина или для нескольких
// … дублируется вопрос»): one answer at the birth — what the element will be (`--app project|own`, `lib/web4-items/element-app.cjs`):
// part of the project (its people and sign-in are the project's, the look and settings follow CONFIG) or an app of its own (its own
// people in its own organization, its own look and settings). Kept in the registry entry `app`, fixed for good. The node's type is gone.
// `--look` is the older name of the same flag (367). A native element is part of the project always; a repository birth (`--repo`) and
// a birth «like element X» (`--look-like`) are apps of their own.
const appAt = process.argv.indexOf('--app') > 0 ? process.argv.indexOf('--app') : process.argv.indexOf('--look')
const native = process.argv.includes('--native')
const app = native ? 'project' : appAt > 0 ? process.argv[appAt + 1] : process.argv.includes('--repo') || process.argv.includes('--look-like') ? 'own' : 'project'
if (app !== 'project' && app !== 'own') fail(`ответ «${app ?? ''}» — не из списка: project | own`)
// The look follows the answer: part of the project — CONFIG's look and settings; an app of its own — its own.
const look = app
// 706-2: рождение «как элемент X» (`--look-like X`): облик X, забранный в ядро (запись реестра `look`), ложится в паспорт и
// DESIGN-CONFIG нового элемента; облик — только самостоятельный.
const likeAt = process.argv.indexOf('--look-like')
const likeId = likeAt > 0 ? process.argv[likeAt + 1] : null
if (likeAt > 0 && (!likeId || likeId.startsWith('--'))) fail('--look-like <id элемента, чей облик взять>')
if (likeId && app !== 'own') fail('рождение «как элемент» — только самостоятельным приложением: --app own (или без --app)')
// Проба ответа — до чтения черновиков и любой записи.
if (process.argv.includes('--print-look') || process.argv.includes('--print-app')) {
  say(`app: ${app}`)
  process.exit(0)
}
// 809-1 (the owner, 2026-11-20): an app of its own is born only on a dedicated server — a home computer has one person.
if (app === 'own' && !ownAppAllowed(nodePlace(ROOT))) fail('самостоятельное приложение рождается только на выделенном сервере: на домашнем компьютере элемент — часть проекта (--app project)')

// 1. Черновик существует и ещё не родился.
let drafts = []
try { drafts = JSON.parse(readFileSync(DRAFTS_FILE, 'utf8')).drafts ?? [] } catch { /* нет файла — нет черновиков */ }
if (!drafts.some((d) => d?.id === id)) fail(`черновика «${id}» нет — рождается только то, что заведено кнопкой «Создать WEB4 ITEM»`)

const registry = JSON.parse(readFileSync(REGISTRY_FILE, 'utf8'))
if (registry.services.some((s) => s.id === id)) fail(`«${id}» уже есть в реестре узла — второй раз не рождается`)
const likeLook = likeId ? require('../lib/web4-items/element-look.cjs').registryLook(registry, likeId) : null
if (likeId && !registry.services.some((s) => s.id === likeId)) fail(`элемента «${likeId}» нет в реестре — не у кого взять облик`)
if (likeId && !likeLook) fail(`у «${likeId}» облик ещё не забран в ядро: его бриф на странице «Дизайн», затем «Забрать в ядро» (npm run describe:publish в элементе)`)

const dir = itemDir(id, 'user')
if (existsSync(dir)) fail(`папка ${dir} уже существует — рождение не пишет поверх чужих файлов`)

const template = JSON.parse(readFileSync(TEMPLATE_FILE, 'utf8'))
// 367-4 (владелец 2026-10-01: «старт из своего репозитория введите ссылку на репозиторий»; «Агентские файлы добавляй, агента только
// по кнопке»): самостоятельный элемент из репозитория человека. Источник ниже — `origin` — и есть правда о происхождении.
const repoAt = process.argv.indexOf('--repo')
const repoUrl = repoAt > 0 ? process.argv[repoAt + 1] : null
if (repoUrl && app !== 'own') fail('элемент из своего репозитория рождается только самостоятельным приложением')
if (repoUrl && !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+?(\.git)?\/?$/.test(repoUrl)) fail(`адрес репозитория «${repoUrl}» — не https://хост/владелец/имя`)
// 367-5: только ваш репозиторий — владелец совпадает с аккаунтом узла (`lib/web4-items/repo-owner.mjs`; та же проверка в двери).
let repoOwned = null
if (repoUrl) {
  const { checkRepoOwner } = await import('../lib/web4-items/repo-owner.mjs')
  repoOwned = checkRepoOwner(repoUrl, ROOT)
  if (!repoOwned.ok) fail(repoOwned.message)
}
// 862-4: an element born from a BOUGHT STARTER — the kept copy of the store's archive (`lib/web4-items/starter-fetch.mjs`,
// data/node/starters/<slug>/<tag>/ with its record <tag>.json beside it). Copied, never cloned: the store gave a checked tree, no .git.
const starterAt = process.argv.indexOf('--starter')
const starterDir = starterAt > 0 ? process.argv[starterAt + 1] : null
let starter = null
if (starterAt > 0) {
  if (!starterDir || starterDir.startsWith('--') || !existsSync(starterDir) || !existsSync(`${starterDir}.json`)) fail(`--starter <папка сохранённого стартера с записью <тег>.json рядом> — не найдено: ${starterDir ?? ''}`)
  if (repoUrl) fail('--starter и --repo — разные источники, выберите один')
  starter = JSON.parse(readFileSync(`${starterDir}.json`, 'utf8'))
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(starter.slug ?? '') || !/^v\d+\.\d+\.\d+$/.test(starter.tag ?? '')) fail('запись стартера без slug или тега')
}
const origin = repoUrl ? { from: 'repository', version: repoUrl } : starter ? { from: `starter ${starter.slug}`, version: starter.tag } : template
stage(`рождаю «${id}» из ${origin.from} ${origin.version}`)

// 2. Код: шаблон по закреплённому тегу — или репозиторий человека целиком, с его историей — или купленный стартер (копия).
const clone = repoUrl
  ? git(['clone', '--quiet', repoUrl, dir], ROOT)
  : starter
    ? (() => { try { cpSync(starterDir, dir, { recursive: true, verbatimSymlinks: true }); return { rc: 0, out: '' } } catch (e) { return { rc: 1, out: String(e?.message ?? e) } } })()
    : (() => { const r = cloneTemplate(template, dir, ROOT); return { rc: r.ok ? 0 : 1, out: r.reason ?? '' } })()
if (clone.rc !== 0) fail(`${repoUrl ? 'репозиторий' : starter ? 'стартер' : 'шаблон'} не скачан: ${clone.out.trim().split('\n').slice(-1)[0]}`, dir)
stage(repoUrl ? 'репозиторий скачан' : starter ? `стартер скопирован (${starter.slug} ${starter.tag}, sha256 ${String(starter.sha256 ?? '').slice(0, 12)}…)` : 'шаблон скачан')

// 3. Своя история вместо истории шаблона (у репозитория человека история его — остаётся).
// 1038-12: своя история начинается сразу: проверки самого стартера спрашивают git, а git узла этой папки не видит.
if (!repoUrl) {
  const g = ownGit(dir)
  if (!g.ok) fail(`своя история не заведена (${g.reason})`, dir)
}
if (repoUrl) {
  const { prepareRepoElement } = await import('./repo-element.mjs')
  const r = prepareRepoElement({ dir, id, template, root: ROOT, git })
  if (!r.ok) fail(r.reason, dir)
  stage(`проект распознан: ${r.kind} — паспорт, запускатель и файлы агента добавлены`)
}

// 4. Паспорт. 434-3 (владелец 2026-10-07: «делай перенос в шаблон»): шаблон v0.3.71 несёт паспорт ПАПКОЙ (417 —
// `OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json`, описание — `shortDescription`); прежний файл в корне (`summary`) остаётся для
// старых тегов и импортированных проектов. Читатель обеих раскладок — `lib/web4-items/element-props.cjs`.
const propsFile = passportFile(dir)
if (!propsFile) fail('в шаблоне нет паспорта (OWN-SERVICE-PROPS/ или OWN-SERVICE-PROPS.json) — элементу не у кого спросить своё имя', dir)
// 682 (владелец 2026-11-08: «элемент обязательно должен получить own-service-props … в самом начале после рождения с нормальным пусть и
// предварительно но достаточно полным описанием его роли в системе. Потому что если этого не сделать то после перезагрузки … не поймёт что
// это за мусор»): имя и предварительное описание роли — от главного агента (`create --name`, `--describe`); нет — как прежде.
const argOf = (k) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : null }
const bornName = (argOf('--name') ?? '').replace(/\s+/g, ' ').trim().slice(0, 60)
const bornDescribe = (argOf('--describe') ?? '').replace(/\s+/g, ' ').trim().slice(0, 600)
// 325-1: СВОЁ ОПИСАНИЕ, А НЕ ШАБЛОННОЕ. ✗ Замерено: рождённый `as8kp` описывал себя словами шаблона («The template of a node
// element…»). Первичная запись говорит, кто это и откуда; что элемент умеет, пишет его агент (Настройки → Описание, 325-2).
const bornWords = bornDescribe
  ? `${bornDescribe} (Preliminary: written by the core's main agent at birth on ${new Date().toISOString().slice(0, 10)}, from ${origin.from} ${origin.version}; the element's agent refines it.)`
  : `WEB4 element ${id}, born from ${origin.from} ${origin.version} on ${new Date().toISOString().slice(0, 10)}. Its capabilities are written by its agent from Settings → Capabilities description.`
const props = stampPassport(dir, { id, name: bornName || id, words: bornWords })

// 4а. СТАРТОВЫЙ ВЕКТОР (701-2; владелец 2026-11-08: «ты должен дописать в инструкцию агенту элемента послание которые создаст базовое
// понимание того что он должен делать … стартовый вектор»). Вектор главного агента (`create --vector-file`) ложится в §11 «This element»
// инструкции элемента подразделом «From the core» — до первого коммита, рядом с паспортом: после любой перезагрузки элемент знает, зачем
// он и как его строить. Печать инструкции §11 не читает; держит его сам элемент с человеком (§5 запечатанной части). Без вектора — как прежде.
const vectorFile = argOf('--vector-file')
let ownVector = null
if (vectorFile) {
  if (!existsSync(vectorFile)) fail(`нет файла стартового вектора ${vectorFile}`, dir)
  const vector = readFileSync(vectorFile, 'utf8').replace(/\r\n/g, '\n').trim()
  const vectorLines = vector.split('\n').length
  if (!vector || vectorLines > 40 || vector.length > 4000) fail(`стартовый вектор — от 1 до 40 строк и до 4000 знаков (сейчас ${vectorLines} строк, ${vector.length} знаков): он грузится в каждую сессию элемента`, dir)
  if (isOwnTree(dir)) ownVector = vector
  else {
  const claudeFile = join(dir, 'CLAUDE.md')
  const PLACE = '(Nothing yet. What only this element does, and the laws of it, are written here by its agent in the build process.)'
  const claude = existsSync(claudeFile) ? readFileSync(claudeFile, 'utf8') : ''
  if (!claude.includes('## 11. This element') || !claude.includes(PLACE)) fail('в инструкции шаблона нет пустого §11 «This element» — стартовому вектору некуда лечь', dir)
  writeFileSync(claudeFile, claude.replace(PLACE, [
    '### From the core',
    '',
    `Written by the core's main agent at your birth on ${new Date().toISOString().slice(0, 10)}; yours to keep true with your person (section 5).`,
    '',
    vector,
    '',
    '### The laws of this element',
    '',
    PLACE,
  ].join('\n')), 'utf8')
  stage(`стартовый вектор записан в §11 инструкции элемента (${vectorLines} строк)`)
  }
}
// 1038-10: натив нового дерева: кто он и вектор ядра лежат в own/INSTRUCTION.md
if (isOwnTree(dir) && !repoUrl && !starter) {
  const who = writeWho(dir, { name: bornName || id, words: bornWords, vector: ownVector })
  if (!who.ok) fail(who.reason, dir)
  stage(`кто он${ownVector ? ' и стартовый вектор ядра' : ''}: own/INSTRUCTION.md`)
}

// 4б. ЭЛЕМЕНТ РОЖДАЕТСЯ В ОБЛИКЕ ПРОЕКТА (слово владельца 2026-10-01: «стартовый шаблон … по дефолту должен сразу подключиться к
// настройкам всего проекта … если у меня даже страницы архитектора и авторизации жёлтые то и новый проект должен покраситься сразу»).
// ✗ Замерено кодом: шаблон приезжает со своим `DESIGN-CONFIG`, поэтому шаг 4а установщика («если своего файла ещё нет») его
// пропускал, а копию CONFIG элемент забирал только при запуске — ПОСЛЕ первой сборки: первая сборка выходила цветом и меню шаблона.
// Здесь файл шаблона заменяется оформлением проекта, а в папку данных кладётся копия настроек проекта — обе от CONFIG (734-3b, ниже).
// 367 (слово владельца 2026-10-01: «тема зелёная стартер синий, в одном случае стартер приедет синий а другой зелёный»): рычаги
// `data/services/<id>/links.json` ставятся ДО установки — её и первую сборку читают те же рычаги (`linkOn` шаблона).
// `own` — файлы шаблона нетронуты, CONFIG выключен; `project` — CONFIG включён, стартовый облик — сайта (ниже). С 716 рычаг один:
// элементов «Дизайн» и «Блоки» у узла нет (владелец 2026-11-10), облик каждого элемента — его собственный DESIGN-CONFIG.
{
  const links = join(ROOT, 'data', 'services', id, 'links.json')
  mkdirSync(dirname(links), { recursive: true })
  writeFileSync(links, JSON.stringify({ config: look !== 'own' }, null, 2) + '\n', 'utf8')
  stage(look === 'own'
    ? 'самостоятельное приложение: свои люди, дизайн и настройки шаблона, связь с CONFIG выключена навсегда'
    : 'часть проекта: люди и вход проекта, стартовое оформление сайта, связь с CONFIG включена навсегда')
}
if (likeId) {
  const done = require('../lib/web4-items/element-look.cjs').seedLook(dir, propsFile, likeLook, likeId)
  stage(`облик взят у «${likeId}»: бриф (${done.brief.join(', ') || 'пусто'})${done.tokens ? ', шрифты и цвета (DESIGN-CONFIG)' : ''}`)
}
// 734-3b (владелец 2026-11-12: «ядро — особая сущность, все элементы равны»; выбор B): облик проекта — облик элемента, который даёт
// `project-settings` (CONFIG), и его настройки. Ядро спрашивает его ключом узла: собственное оформление (`/api/settings/design`) ложится
// в DESIGN-CONFIG нового элемента, копия настроек (MCP `get_project_settings`) — в его папку данных в его же форме; первая сборка
// читает обе. ✗ До 734-3b ядро копировало DESIGN-CONFIG сайта root и его копию настроек — свой элемент читался через чужой.
// Поставщик молчит — элемент рождается файлами шаблона и догоняет проект при запуске, как прежде; это печатается.
if (look === 'project') {
  const source = await import('../lib/web4-items/project-settings-source.mjs')
  const design = await source.projectDesign({ root: ROOT, registry })
  if (design.ok) {
    const worn = wearLook(dir, design.config)
    stage(worn.ok
      ? `оформление проекта взято у «${design.provider}» (DESIGN-CONFIG)`
      : `⚠ цвета проекта на страницах этого элемента не прочесть (${worn.reason}): он родится оформлением стартера`)
  } else {
    stage(`⚠ оформление проекта не получено (${design.reason}) — элемент родится оформлением шаблона`)
  }
  const mine = join(ROOT, 'data', 'services', id, 'project-settings.json')
  if (!existsSync(mine)) {
    const got = await source.projectSettingsCopy({ root: ROOT, registry })
    if (got.ok) {
      mkdirSync(dirname(mine), { recursive: true })
      writeFileSync(mine, JSON.stringify(got.copy, null, 2) + '\n', 'utf8')
      stage(`настройки проекта взяты у «${got.provider}» (версия ${got.copy.version.slice(0, 12)})`)
    } else {
      stage(`⚠ настройки проекта не получены (${got.reason}) — элемент догонит проект при запуске`)
    }
  }
}

const ident = machineArgs()
// 367-4: у репозитория человека история его — один коммит с файлами узла поверх неё; у шаблона — своя история с нуля.
const historySteps = repoUrl
  ? [['add', '-A'], [...ident, 'commit', '--quiet', '-m', 'Fractera: element files (passport, launcher, agent instruction)']]
  : null
if (historySteps) {
  for (const step of historySteps) {
    const r = git(step, dir)
    if (r.rc !== 0) fail(`своя история не заведена (git ${step.filter((a) => !a.startsWith('user.')).join(' ')}): ${r.out.trim().split('\n').slice(-1)[0]}`, dir)
  }
} else {
  const r = firstCommit(dir, bornMessage(origin.from, origin.version))
  if (!r.ok) fail(`своя история не заведена (${r.reason})`, dir)
}
stage(`своя история: ${git(['rev-parse', '--short', 'HEAD'], dir).out.trim()}, паспорт — «${id}»`)
// 367-5 (владелец: «сразу записываешь … этого AGI ITEM его собственный репозиторий»): адрес — в данные GitHub элемента (страница
// GitHub элемента сразу показывает репозиторий; ключ нужен только для выгрузки — его человек добавляет там же) и в окружение
// (`ELEMENT_REPO_URL`, установщик берёт из `born.url` реестра).
if (repoOwned?.ok) {
  const gh = join(ROOT, 'data', 'services', id, 'github')
  mkdirSync(gh, { recursive: true })
  writeFileSync(join(gh, 'state.json'), JSON.stringify({ repo: `${repoOwned.owner}/${repoOwned.name}` }, null, 2) + '\n', 'utf8')
  stage(`репозиторий элемента записан: ${repoOwned.owner}/${repoOwned.name}`)
}

// 5. Запись реестра.
registry.services.push({
  id,
  // Сторож реестра требует https-адрес с .git (repo-https); версия — коммит (исключение для born.from repository).
  // 862-4: a starter has no repository of the node's to point at (the author's stays private at Fractera) — `repo: null`, the guard's
  // exception for `born.from === 'starter'`; the truth of origin is `born`: the slug, the tag, the commit, the sha256 and the order.
  repo: repoUrl ? `${repoUrl.endsWith('/') ? repoUrl.slice(0, -1) : repoUrl}`.replace(/\.git$/, '') + '.git' : starter ? null : template.repo,
  version: repoUrl ? git(['rev-parse', '--short', 'HEAD'], dir).out.trim() : starter ? starter.tag : template.version,
  born: repoUrl
    ? { from: 'repository', url: repoUrl, version: 'repo', at: new Date().toISOString() }
    : starter
      ? { from: 'starter', slug: starter.slug, version: starter.tag, commit: starter.commit ?? null, sha256: starter.sha256 ?? null, order: starter.order ?? null, at: new Date().toISOString() }
      : { from: template.from, version: template.version, at: new Date().toISOString() },
  provides: ['element-site'],
  // 333-3: навык дизайна шаблона едет в реестр с рождения (паспорт шаблона `designSkill`); дальше его обновляет «Забрать в ядро».
  ...(typeof props.designSkill === 'string' && props.designSkill ? { designSkill: props.designSkill } : {}),
  required: false,
  note: `Рождён из ${origin.from} ${origin.version} (319${repoUrl ? ', 367-4' : starter ? ', 862-4' : ''}). Самостоятельный проект: установщик его код не трогает.`,
  kind: 'user',
  // 804-2: what the element is, answered once at its birth (`lib/web4-items/element-app.cjs`).
  app,
})
// 778 (владелец 2026-11-17): свой элемент рождается со своей ролью админа — первый свободный номер elementAdmin001…980; установщик
// кладёт её элементу в окружение (NEXT_PUBLIC_ELEMENT_ADMIN_ROLE). Встроенный — без роли: его админ только архитектор.
if (!process.argv.includes('--native')) {
  const elementAdmin = require('../lib/web4-items/element-admin-role.cjs')
  const role = elementAdmin.firstFree(registry)
  if (role) registry.services[registry.services.length - 1].adminRole = role
  else stage('роли админов элементов кончились (980) — элемент родится без своей роли, управлять им сможет только архитектор')
}
writeFileSync(REGISTRY_FILE, JSON.stringify(registry, null, 2) + '\n', 'utf8')
stage('записан в реестр узла')

// 6. Тот же путь, что установка службы.
stage('ставлю: порт, окружение, зависимости, сборка, запуск (минуты)')
// 2026-10-01 (владелец: «после десятой секунды я не вижу больше никаких обновлений … создается впечатление что зависло»): `npm ci` и
// сборка — минуты рождения — шли молча до конца. Журнал хода установщика (тот же, что у «Развернуть», 353-3) — в ОТДЕЛЬНЫЙ файл:
// журнал рождения открыт на перезапись, второй писатель в нём затирал бы строки. Экран рождения показывает хвост этого файла.
const liveFile = join(ROOT, 'logs', `birth-${id}-live.log`)
rmSync(liveFile, { force: true })
const install = spawnSync(process.execPath, [join(ROOT, 'scripts', 'services-install.mjs'), '--only', id], { stdio: 'inherit', windowsHide: true, env: { ...process.env, FRACTERA_LIVE_LOG: liveFile } })
if (install.status !== 0) {
  say(`\nустановка не завершилась — папка и запись реестра остаются, повтор: npm run services:install -- --only ${id}`)
  say(`===BIRTH_FAILED=== установка «${id}» (код ${install.status})`)
  process.exit(1)
}
const port = JSON.parse(readFileSync(REGISTRY_FILE, 'utf8')).services.find((s) => s.id === id)?.port ?? null

// 7. Запуск. 🛑 Установщик перезапускает только то, что уже жило в pm2 (закон «Настройки и дизайн на лету»: новые службы он
// не поднимает) — рождённый элемент запускается здесь: служба и её сторож из `ecosystem.config.cjs`, затем `pm2 save`,
// чтобы элемент пережил перезагрузку машины. `.cmd` на Windows — только через оболочку и с постоянными аргументами
// (закон CVE-2024-27980); `id` уже сверен с образцом выше.
const IS_WIN = process.platform === 'win32'
// 🛑 446-1: чистое окружение, как в element-import / element-move / element-preview. Рождение зовёт дверь ядра (сервер Next), и без
// чистки элемент получал `__NEXT_PROCESSED_ENV` ядра, не читал свой `.env.local` и не знал домена узла — ✗ 2026-10-11: gyr1i
// (рождён 2026-10-05) вёл «Войти» на несуществующие `auth.lagrix.dev` и `auth.gyr1i.throughsongs.com`. pm2 хранит окружение
// первого запуска, поэтому ошибка рождения живёт до первого чистого `delete` + `start`.
const cleanEnv = createRequire(import.meta.url)('../lib/node/clean-env.cjs').cleanEnv({ root: ROOT })
const pm2 = (args) => spawnSync(IS_WIN ? 'pm2.cmd' : 'pm2', args, { cwd: ROOT, encoding: 'utf8', shell: IS_WIN, windowsHide: true, env: cleanEnv })
// 567: элемент, чей паспорт приходит выключенным (`power.default: "off"`), рождается записанным в реестре, но не запускается.
{
  const power = require('../lib/web4-items/element-power.cjs')
  if (power.seedPower(id, require('../lib/web4-items/element-props.cjs').readElementProps(dir), ROOT)) {
    const off = power.offOf((power.readRegistry(ROOT).services || []).find((s) => s.id === id))
    stage(`выключен по умолчанию своего паспорта (${power.reasonIn(off, 'ru')}) — не запускаю; включить: npm run element:power -- ${id} on`)
    // 560-4 (владелец 2026-10-22, выбор «Подключать всегда (Рекомендую)»): адрес подключается и выключенному — красной карточки «не
    // подключён» у нового элемента не бывает. ✗ До этого ветка 567 выходила раньше `connectAddress` (551-6). Ответа снаружи не ждём:
    // процесса нет, адрес ответит после включения.
    const address = await connectAddress({ wait: false })
    stage(address.note)
    await askAdmin()
    // 910-8 B (fractera.ai, Telegram 3802: the core's .env.local went 0644 during a native birth, 09:45:59): closed again at its end
{ const c = require('../lib/env-file-write.cjs').closeCoreEnvs(ROOT); if (c.closed.length) say(`  ключи ядра снова закрыты (0600): ${c.closed.join(', ')}`) }
say(`===BIRTH_OK=== ${id} port ${port} off url ${address.url}`)
    process.exit(0)
  }
}
// 663-6: one shared watcher (`fractera-elements-watch`, lib/web4-items/elements-watch.cjs) instead of `fractera-svc-<id>-watch`.
for (const name of [`fractera-svc-${id}`]) {
  const r = pm2(['start', 'ecosystem.config.cjs', '--only', name])
  if (r.status !== 0) {
    say(`запуск ${name} не удался — повтор: pm2 start ecosystem.config.cjs --only ${name}`)
    say(`===BIRTH_FAILED=== запуск «${id}»`)
    process.exit(1)
  }
}
require('../lib/web4-items/elements-watch.cjs').ensureElementsWatch(ROOT)
pm2(['save'])
stage('запущен в pm2, жду ответа элемента')

// Ждём ответ по ФАКТУ, а не паузой (закон «после pm2 reload ждать порт по факту»).
// 434-3: путь здоровья — из договора узла при паспорте папкой (NODE-CONTRACT.json), из корневого файла при старой раскладке.
const health = require('../lib/web4-items/element-props.cjs').readElementProps(dir)?.health?.path ?? '/'
let answered = 0
for (let i = 0; i < 60 && !answered; i++) {
  try {
    const r = await fetch(`http://localhost:${port}${health}`, { signal: AbortSignal.timeout(3000) })
    if (r.ok) answered = r.status
  } catch { /* ещё поднимается */ }
  if (!answered) await new Promise((res) => setTimeout(res, 1000))
}
if (!answered) {
  say(`элемент запущен, но за минуту не ответил на ${health} — журнал: logs/svc-${id}-err.log`)
  say(`===BIRTH_FAILED=== «${id}» не отвечает`)
  process.exit(1)
}
stage(`родился: порт ${port}, ${health} → ${answered}`)
// 554-1 → 804-2: an app of its own has its own people — its organization in the node's sign-in is born with it. Part of the project
// and the native elements are the app «node»: no organization.
if (!native && app === 'own') {
  const appOrg = await require('../lib/web4-items/app-org.cjs').ensureAppOrg(id, ROOT)
  stage(appOrg.ok
    ? `приложение во входе: организация ${appOrg.org.id}${appOrg.org.created ? ' создана' : ' уже была'}`
    : `приложение во входе не создано (${appOrg.reason}) — повторить: curl -X POST localhost:<порт ядра>/api/node/users/apps -d '{"element":"${id}"}'`)
  if (appOrg.ok) say(`===APP_ORG=== ${id} ${appOrg.org.id}`)
}
// 🪦 382: здесь рождение само создавало репозиторий GitHub (379). Отменено владельцем 2026-10-02: «автоматически по умолчанию
// создается вместо имени идентификатор cuid … пользователь возможно будет менять имя … а пока пусть горит плашка в любом случае
// пользователь сам решит». Новорождённый зажигает полосу «не сохранены в GitHub», репозиторий — кнопкой в его строке.
// 548: граница агента элемента — инструкция ядра не грузится, выход за папку только с ответа человека.
spawnSync(process.execPath, [join(ROOT, 'scripts', 'element-isolate.mjs')], { cwd: ROOT, windowsHide: true, stdio: 'inherit' })
// 551-6 (владелец 2026-10-20: «ты забываешь активировать эти новые элементы внутри Cloud Flyer … отправить ссылку чтобы пользователь мог
// зайти и посмотреть … но по факту это невозможно потому что ты забываешь нажать кнопкуи не проверяешь создан или нет»; и следом: «там по
// факту два действия подключить и проверить»). У узла со своим доменом рождение делает оба: «Подключить» — та же дверь ядра, что кнопка на
// странице элемента (`POST /api/node/reach`: маршрут туннеля, запись DNS, копия страниц в Workers), и «Проверить» — замер снаружи
// (`GET /api/node/reach`: DNS Cloudflare и https с настоящим именем) по факту, пока адрес не ответит, не дольше 90 с. Не вышло — рождение не
// падает, но последняя строка говорит это вслух; своего домена нет — адрес только на этой машине.
async function connectAddress({ wait = true } = {}) {
  let domain = null
  try { domain = JSON.parse(readFileSync(join(ROOT, 'logs', 'domain.json'), 'utf8')) } catch { /* своего домена нет */ }
  // 737-16: a domain held by the node's own server (via «server») is a domain too — the same door gives the name its record and certificate.
  if (!domain?.zone || (!domain?.tunnelId && domain?.via !== 'server')) return { url: 'local', note: `адрес только на этой машине: http://localhost:${port} (у узла нет своего домена)` }
  let core = null
  try { core = JSON.parse(readFileSync(join(ROOT, 'logs', 'runtime.json'), 'utf8')).port } catch { /* ядро не запущено */ }
  const manual = 'страница элемента → «Адрес в интернете» → «Подключить»'
  if (!core) return { url: 'none', note: `адрес не подключён: ядро не отвечает — ${manual}` }
  const door = `http://localhost:${core}/api/node/reach`
  const ok = (m) => typeof m?.answers === 'number' && m.answers >= 200 && m.answers < 400
  try {
    const r = await fetch(door, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ service: id }), signal: AbortSignal.timeout(60000) })
    let m = await r.json().catch(() => ({}))
    if (!r.ok || m.ok === false) return { url: 'none', note: `адрес не подключён: ${m.reason ?? r.status} — ${manual}` }
    if (!wait) return { url: m.url ?? 'none', note: `адрес подключён: ${m.url ?? '—'} (маршрут и DNS); элемент выключен — снаружи ответит после включения` }
    for (let i = 0; i < 30 && !ok(m); i++) {
      await new Promise((res) => setTimeout(res, 3000))
      m = await fetch(`${door}?service=${id}`, { signal: AbortSignal.timeout(20000) }).then((x) => x.json()).catch(() => m)
    }
    return ok(m)
      ? { url: m.url, answers: m.answers, note: `адрес в интернете: ${m.url} → ${m.answers} (маршрут и DNS на месте, проверено снаружи)` }
      : { url: m.url ?? 'none', answers: m.answers ?? null, note: `адрес подключён (маршрут ${m.routed}, DNS ${m.dns}), но за 90 с снаружи не ответил (${m.answers ?? 'нет ответа'}) — «Проверить» на странице элемента позже` }
  } catch (e) {
    return { url: 'none', note: `адрес не подключён: ${e.message} — ${manual}` }
  }
}
// 778-3 (the owner, 2026-11-17, Telegram 470: «При рождении элемента просим ввести e-mail и пароль»): a custom element born with its admin
// role puts the core's request for its admin — the window at the bottom of every panel page and the Telegram form; «Пропустить» leaves
// the role to the architect alone (471). A built-in element has no role and no window. The birth never fails on it.
async function askAdmin() {
  const born = require('../lib/node/element-admin-ask.cjs').bornAs(app, native)
  if (born === 'none') return
  if (born === 'free') { // 904-1: an app of its own waits for a person — the architect or a partner, through its QR
    const f = require('../lib/node/invites.cjs').free(ROOT, id)
    stage(f.ok ? 'свободен — никому не принадлежит: для себя или для партнёра (npm run invite)' : `не освобождён (${f.reason}) — npm run invite -- ${id} --free`)
    return
  }
  const out = await require('../lib/node/element-admin-ask.cjs').askElementAdmin(ROOT, id, { name: bornName || null }).catch((e) => ({ ok: false, reason: e.message }))
  stage(out.ok
    ? `окно «администратор элемента» ждёт архитектора: ${out.id}${out.telegram ? ' (и в Telegram)' : ''}`
    : `окно «администратор элемента» не поставлено (${out.reason}) — повтор: npm run ask-person -- --secret element-admin --element ${id}`)
  // 893-10 (Roma 2899, 2910): the second card of a birth — the element's own bot, its window is the bot's setup
  const bot = await require('../lib/node/element-admin-ask.cjs').askElementBot(ROOT, id, { name: bornName || null }).catch((e) => ({ ok: false, reason: e.message }))
  stage(bot.ok ? `карточка «бот элемента» ждёт архитектора: ${bot.id}` : `карточка «бот элемента» не поставлена (${bot.reason})`)
}
const address = await connectAddress()
stage(address.note)
await askAdmin()
// 1036-4 (Roma, 2026-12-29, Telegram 5894): the person of a custom element may live anywhere, and the machine does not know their hour
if (!native) stage('первым делом его человек сверит часы: они стоят сверху на главном экране мини-приложения; до «Да, совпадает» элемент не поставит ни одного напоминания на час')
// 553: новый элемент — в каталоге «Все проекты» у всех элементов, подключённых к CONFIG (по действию человека, не по таймеру).
await require('../lib/web4-items/catalog-notify.cjs').notifyCatalog('birth', ROOT)
say(`===BIRTH_OK=== ${id} port ${port} url ${address.url}${address.answers ? ` answers ${address.answers}` : ''}`)
