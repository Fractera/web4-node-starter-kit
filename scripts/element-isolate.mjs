// ГРАНИЦА АГЕНТА ЭЛЕМЕНТА (узел, шаг 548): `node scripts/element-isolate.mjs` — для каждого элемента узла и для главного агента.
//
// Слово владельца 2026-10-19: «когда работа идёт внутри элемента единственное что ему требуется от ядра это доступ к его файлу
// который содержит описание других элементов, и ядра … Мы не говорим о том что ему категорически запрещено выходить за свои
// пределы но чтобы он это сделал он должен явно спросить разрешения у архитектора».
//
// ✗ Замерено: агент элемента стартует в папке внутри узла, и Claude Code грузит каждый CLAUDE.md выше рабочей папки — инструкция
// ядра (252 361 знак, ≈95 тыс. токенов) ехала в каждый элемент на каждом шаге: 146 547 токенов на старте агента template.
//
// Пишет элементу `.claude/settings.local.json` (вне git, путь узла свой у каждой машины):
//   - `claudeMdExcludes` — CLAUDE.md ядра не грузится;
//   - 🪦 `permissions.blockReadsOutsideWorkingDirectories` снят 548-13: с ним каждая команда с подоболочкой ждала человека;
//   - `permissions.ask` — чтение и правка исходников ядра и папок других элементов только с ответа человека в терминале;
//   - хук `PreToolUse` (`scripts/element-boundary-hook.mjs`, 548-7) — команда оболочки или записываемый файл, где назван путь вне
//     своей папки, спрашивает человека: правила не видят node-скриптов, а песочницы на Windows нет;
//   - чужие навыки, плагины и коннекторы выключены (`lib/agent-kit/foreign-off.mjs`, 548-7);
//   - вендорные навыки (рядом `SOURCE.md`) — `name-only`: их зовут по имени навыки-привратники и инструкция;
//   - `skillListingBudgetFraction` — всегда: столько, чтобы описания всех своих навыков помещались, не меньше 30 000 знаков
//     (`lib/agent-kit/skill-budget.mjs`, 910-1: без него бюджет решает флаг сервера Claude Code).
//   Свои данные элемента (`data/services/<id>`) и журналы узла порог не трогают. О составе узла элемент узнаёт из
//   `npm run passport -- project` (дверь ядра), не из файлов ядра.
// Затем ставит папку главного агента (`scripts/main-agent-install.mjs`, 548-4).
// Запускают: рождение (`item-birth.mjs`), перенос папки (`element-move.mjs`), установка (`services-install.mjs`) — пути меняются.
// Свои строки файла сценарий узнаёт по пути узла и переписывает только их; чужие настройки элемента остаются.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { foreignOff, skillField } from '../lib/agent-kit/foreign-off.mjs'
import { budgetOf, fractionFor } from '../lib/agent-kit/skill-budget.mjs'
import { installMainAgent } from './main-agent-install.mjs'
import { createRequire } from 'node:module'

const ROOT = process.cwd()
const ITEMS = join(ROOT, 'WEB4-ITEMS')
const posix = (p) => p.replace(/\\/g, '/').replace(/^([A-Za-z]):/, (_, d) => `/${d.toLowerCase()}`)
const nodePosix = posix(ROOT)
// Исходники и документы ядра: всё в корне узла, кроме данных, журналов, зависимостей и самих элементов.
const OPEN = new Set(['data', 'logs', 'node_modules', 'WEB4-ITEMS', '.git', '.next', 'tsconfig.tsbuildinfo'])
const coreDirs = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory() && !OPEN.has(d.name) && !d.name.startsWith('.next')).map((d) => d.name)
const rootFiles = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isFile()).map((d) => d.name)
const HOOK = join(ROOT, 'scripts', 'element-boundary-hook.mjs').replace(/\\/g, '/')
const SKILLS_HOOK = join(ROOT, '.claude', 'hooks', 'shadcn-skills.mjs').replace(/\\/g, '/')
// 743-7: every element's session starts with the reminder of the interface skills (the gate above is the law)
const START_HOOK = join(ROOT, '.claude', 'hooks', 'interface-design-start.mjs').replace(/\\/g, '/')
// 725-5: the gate of a new interface file (parts_find asked, the birth declared) — idle in an element until it has its parts map.
const PARTS_HOOK = join(ROOT, '.claude', 'hooks', 'parts-gate.mjs').replace(/\\/g, '/')
const foreign = foreignOff()
// 839-7 (the owner, Telegram 929: a walled element's agent blocked by «Cannot find module …/shadcn-skills.mjs»): on a dedicated server a custom
// element's agent runs as fe-<id>, which reads no core file — its own gates go through the hook relay (the one core file it may read,
// lib/agent-kit/hook-relay.cjs); the core runs them for it (lib/agent-kit/hook-relay-run.cjs). A home computer keeps the direct scripts.
const wall = createRequire(import.meta.url)('../lib/hosting/element-wall.cjs')
const RELAY = join(ROOT, 'lib', 'agent-kit', 'hook-relay.cjs').replace(/\\/g, '/')
const walledHere = (dir) => { try { if (!wall.wallOn(ROOT)) return false; const at = wall.walledEntryAt(ROOT, dir); return Boolean(at && wall.userExists(at.entry.id)) } catch { return false } }
const relayed = (h) => /hook-relay\.cjs"? (boundary|shadcn-skills|parts-gate|design-start)\b/.test(String(h.command ?? ''))
const readText = (f) => { try { return readFileSync(f, 'utf8') } catch { return '' } }

/** Свои навыки элемента: сколько знаков займут в списке с описаниями и какие из них вендорные.
 *  С 552-2 свои навыки шаблона лежат в группах-плагинах `.claude/skills/<группа>/skills/<навык>`: в списке они стоят как
 *  `<группа>:<навык>`, и `skillOverrides` на них не действует — их описания бюджет обязан вместить целиком. */
function ownSkills(dir) {
  const base = join(dir, '.claude', 'skills')
  if (!existsSync(base)) return { chars: 0, vendor: [] }
  let chars = 0
  const vendor = []
  const described = (text, name) => name.length + 4 + `${skillField(text, 'description')} ${skillField(text, 'when_to_use')}`.trim().slice(0, 1536).length
  for (const d of readdirSync(base, { withFileTypes: true })) {
    if (!d.isDirectory()) continue
    if (existsSync(join(base, d.name, '.claude-plugin', 'plugin.json'))) {
      const inner = join(base, d.name, 'skills')
      for (const s of existsSync(inner) ? readdirSync(inner, { withFileTypes: true }) : []) {
        const text = s.isDirectory() ? readText(join(inner, s.name, 'SKILL.md')) : ''
        if (text) chars += described(text, `${d.name}:${skillField(text, 'name') || s.name}`)
      }
      continue
    }
    const text = readText(join(base, d.name, 'SKILL.md'))
    if (!text) continue
    const name = skillField(text, 'name') || d.name
    if (existsSync(join(base, d.name, 'SOURCE.md'))) { vendor.push(name); chars += name.length + 4; continue }
    chars += described(text, name)
  }
  return { chars, vendor }
}

const elements = []
for (const kind of ['core', 'user']) {
  const base = join(ITEMS, kind)
  if (!existsSync(base)) continue
  for (const name of readdirSync(base, { withFileTypes: true })) if (name.isDirectory()) elements.push(join(base, name.name))
}

const idOf = (dir) => {
  for (const f of [join(dir, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), join(dir, 'OWN-SERVICE-PROPS.json')]) {
    try { const id = JSON.parse(readText(f)).id; if (typeof id === 'string' && id) return id } catch { /* нет паспорта */ }
  }
  return dir.split(/[\\/]/).pop()
}

// 837-1 (✗ measured on the server 2026-11-22: the retired root template did not ignore this file — the deployments board called it «правок
// кода: 1», and an agent's `git add -A` would carry this machine's paths into the element's repository): the node's own file is kept
// out of the element's git by the element's LOCAL exclude list — no commit in the element, whatever its template ignores.
const LOCAL_ONLY = '.claude/settings.local.json'
function keepOutOfGit(dir) {
  const exclude = join(dir, '.git', 'info', 'exclude')
  if (!existsSync(join(dir, '.git'))) return
  try {
    const now = existsSync(exclude) ? readFileSync(exclude, 'utf8') : ''
    if (now.split(/\r?\n/).some((l) => l.trim() === LOCAL_ONLY)) return
    mkdirSync(join(dir, '.git', 'info'), { recursive: true })
    writeFileSync(exclude, `${now}${now && !now.endsWith('\n') ? '\n' : ''}# the node's own file (core scripts/element-isolate.mjs, 837-1)\n${LOCAL_ONLY}\n`, 'utf8')
  } catch { /* the board does not count it either (NODE_WRITES) */ }
}

// 910-1: 548-6 принял 29 994 знака переполненного списка за «1 % окна», а это был флаг сервера; 1 % окна в 200 000 токенов —
// 8 000 знаков. Доля считается в `lib/agent-kit/skill-budget.mjs` и пишется всегда.

const excludes = [join(ROOT, 'CLAUDE.md'), join(ROOT, 'CLAUDE.md').replace(/\\/g, '/'), `${nodePosix}/CLAUDE.md`, join(ROOT, 'CLAUDE.local.md').replace(/\\/g, '/')]
const ours = (rule) => rule.includes(nodePosix)
let written = 0
const report = []
const only = process.argv.includes('--only-main')
for (const dir of only ? [] : elements) {
  if (!existsSync(join(dir, 'CLAUDE.md'))) continue
  const id = idOf(dir)
  const ask = []
  const guard = (p) => { ask.push(`Read(/${p})`, `Edit(/${p})`) }
  // 548-14: файлы корня ядра — поимённо. ✗ Шаблон `<узел>/*` правила Claude Code читают как .gitignore: под него попадает папка
  // WEB4-ITEMS целиком, а с ней и папка самого элемента — любое чтение и правка СВОИХ файлов инструментами Read, Edit и Write
  // ждали архитектора (замерено 2026-10-20: y7jos встал на своём current-step.md, template получил отказ на его чтение).
  for (const f of rootFiles) guard(`${nodePosix}/${f}`)
  for (const d of coreDirs) guard(`${nodePosix}/${d}/**`)
  for (const other of elements) if (other !== dir) guard(`${posix(other)}/**`)
  const file = join(dir, '.claude', 'settings.local.json')
  let s = {}
  try { s = JSON.parse(readFileSync(file, 'utf8')) } catch { /* нет файла — начинаем с пустого */ }
  // The builder's copy carries the same instruction one folder down: Claude Code loads it a second time on the first file read there
  // (measured 2026-12-27 in two windows of kub97: 48 081 letters each). `copySettings` takes this line out for the builder itself.
  const copyMd = join(dir, '.builder', 'CLAUDE.md')
  s.claudeMdExcludes = [...new Set([...(s.claudeMdExcludes ?? []).filter((x) => !excludes.includes(x) && !/[\\/]\.builder[\\/]CLAUDE\.md$/.test(x)), ...excludes, copyMd, copyMd.replace(/\\/g, '/')])]
  s.permissions = s.permissions ?? {}
  s.permissions.ask = [...(s.permissions.ask ?? []).filter((r) => !ours(r)), ...ask]
  // 548-14: своя папка и свои данные пишутся без вопроса (правило Edit покрывает Write). ✗ замерено 2026-10-20: в режиме auto
  // Claude Code спросил человека, создавать ли файл в СОБСТВЕННОЙ приёмной (текст пришёл от соседа по i2i), — агент, разбуженный
  // соседом, встал: у задачи A2A человека нет. Граница наружу — правила ask выше и сторож путей.
  const allow = [`Edit(/${posix(dir)}/**)`, `Edit(/${posix(join(ROOT, 'data', 'services', id))}/**)`]
  s.permissions.allow = [...(s.permissions.allow ?? []).filter((r) => !ours(r)), ...allow]
  // 548-13: элемент чтения вне рабочих папок снят — он заставлял Claude Code спрашивать человека о КАЖДОЙ команде с подоболочкой
  // ($(…)), и разбуженный агент вставал на своём же «закончил» (замерено на erpxd 2026-10-20). Границу держат ask и хук.
  delete s.permissions.blockReadsOutsideWorkingDirectories

  // Сторож путей: своя запись узнаётся по имени сценария и переписывается целиком.
  const walledEl = walledHere(dir)
  const viaRelay = (name) => `"${process.execPath}" "${RELAY}" ${name}`
  const hookCmd = walledEl ? viaRelay('boundary') : `node "${HOOK}" --dir "${dir.replace(/\\/g, '/')}" --data "${join(ROOT, 'data', 'services', id).replace(/\\/g, '/')}" --root "${ROOT.replace(/\\/g, '/')}"`
  // 704: решает главный агент ядра — хук ждёт его ответа до 8 минут, поэтому `timeout` 600 с; `onFailure: block` — упавший или
  // зависший сторож закрывает вызов, а не пропускает его («don't count on a stalled hook to act as a gate», code.claude.com/docs/en/hooks,
  // прочитано 2026-11-09). Тот же сценарий на `PermissionRequest` (без matcher — любой инструмент): вопрос по правилу `ask` выше и любой
  // другой вопрос Claude Code в сессии элемента идёт главному агенту ядра, а не висит в терминале.
  const isSkills = (m) => (m.hooks ?? []).some((h) => String(h.command ?? '').includes('shadcn-skills.mjs') || String(h.command ?? '').includes('parts-gate.mjs') || /hook-relay\.cjs"? (shadcn-skills|parts-gate)\b/.test(String(h.command ?? '')))
  const isBoundary = (m) => (m.hooks ?? []).some((h) => String(h.command ?? '').includes('element-boundary-hook.mjs') || /hook-relay\.cjs"? boundary\b/.test(String(h.command ?? '')))
  const boundaryHook = { type: 'command', command: hookCmd, timeout: 600, onFailure: 'block' }
  const pre = (s.hooks?.PreToolUse ?? []).filter((m) => !isBoundary(m))
  const perm = (s.hooks?.PermissionRequest ?? []).filter((m) => !isBoundary(m))
  s.hooks = {
    ...(s.hooks ?? {}),
    // 730-4: интерфейсный файл элемента пишется только после навыка `use-shadcn` этой сессии (хук ядра, `.claude/hooks/shadcn-skills.mjs`).
    PreToolUse: [...pre.filter((m) => !isSkills(m)), { matcher: 'Bash|PowerShell|Write|Edit|MultiEdit|NotebookEdit', hooks: [boundaryHook] },
      // 743-7: a .tsx written through the shell is held the same way
      { matcher: 'Write|Edit|MultiEdit|Bash|PowerShell', hooks: [{ type: 'command', command: walledEl ? viaRelay('shadcn-skills') : `node "${SKILLS_HOOK}"` }] },
      { matcher: 'Write', hooks: [{ type: 'command', command: walledEl ? viaRelay('parts-gate') : `node "${PARTS_HOOK}"` }] }],
    PermissionRequest: [...perm, { hooks: [boundaryHook] }],
    SessionStart: [...(s.hooks?.SessionStart ?? []).filter((m) => !(m.hooks ?? []).some((h) => String(h.command ?? '').includes('interface-design-start.mjs') || relayed(h))), { matcher: '*', hooks: [{ type: 'command', command: walledEl ? viaRelay('design-start') : `node "${START_HOOK}"` }] }],
  }

  // Чужое — вон из списка; вендорные навыки — по имени; бюджет — под свои описания.
  const own = ownSkills(dir)
  const { skillOverrides, enabledPlugins, ...rest } = foreign.settings
  Object.assign(s, rest)
  s.skillOverrides = { ...(s.skillOverrides ?? {}), ...skillOverrides, ...Object.fromEntries(own.vendor.map((n) => [n, 'name-only'])) }
  s.enabledPlugins = { ...(s.enabledPlugins ?? {}), ...enabledPlugins }
  s.skillListingBudgetFraction = fractionFor(own.chars)

  mkdirSync(join(dir, '.claude'), { recursive: true })
  writeFileSync(file, JSON.stringify(s, null, 2) + '\n', 'utf8')
  keepOutOfGit(dir)
  written++
  report.push(`${id}: список своих навыков ${own.chars} знаков, бюджет ${budgetOf(s.skillListingBudgetFraction)} (доля ${s.skillListingBudgetFraction})`)
}
if (report.length) console.log(report.join('\n'))
if (!only) console.log(`===ELEMENT_ISOLATE_OK=== элементов: ${written} · порог: исходники ядра (${coreDirs.length} папок + файлы корня) и ${elements.length - 1} соседей · чужих навыков выключено: ${foreign.userSkills.length}, плагинов: ${foreign.plugins.length}`)
installMainAgent(ROOT)
