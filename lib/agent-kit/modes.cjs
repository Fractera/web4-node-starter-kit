// РЕЖИМЫ СЕССИИ АГЕНТА ЭЛЕМЕНТА (узел, шаг 552-4). Одно место, которое знает: какое первое слово у запроса какого процесса, какие
// группы навыков видит сессия каждого режима и под каким ключом она живёт. Зовут мост комплекта (`_agent-kit/server/bridge.cjs`,
// при запуске сессии и пробуждении) и прибор `npm run check:modes` — второго списка групп нет нигде.
//
// Владелец 2026-10-20 (552): «разделить процессы и протестировать что они не пересекаются гарантировать что при работе режиме
// строительства не вызываются навыки мессенджера и навыки рабочего процесса»; и о первом слове: «каждый из этих процессов может
// отправлять первое слово: процесс строительства задача…». План 552-4а — «Подтвердить 552-4а (Рекомендую)»; конец сессии
// рабочего процесса — «Узел закрывает её сам (Рекомендую)».
//
// 🔒 Группа — плагин Claude Code `<группа>@skills-dir` (проба 552-1): сессия режима получает `enabledPlugins` своего набора в
// `--settings`; навыки выключенной группы для неё не существуют («Unknown skill»). `own-service-props-skills` — обнаружение, во
// всех режимах. Вендорные навыки (корень `.claude/skills`, рядом `SOURCE.md`) нужны строительству (по имени — это пишет
// `scripts/element-isolate.mjs`), в остальных режимах выключены.
// 🔒 Только у элемента с группами (есть `.claude/skills/build-skills/.claude-plugin/plugin.json`): остальные элементы, главный
// агент и службы ядра живут как прежде — одна сессия, без слова, без файлов режима.
// 🔒 Ключ сессии: строительство — id элемента (как всегда: его читают Telegram, страница терминала, «закончил»), рабочий процесс
// — `<id>--work` (двери `/api/agents/*` пропускают только `[a-z0-9-]`). «Messenger:» до шага 552-6 идёт в сессию строительства:
// Telegram живёт там.
const { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } = require('node:fs')
const path = require('node:path')

const WORDS = { build: 'Build process:', work: 'Working process:', messenger: 'Messenger:' }
const COMMON = 'own-service-props-skills'
const GROUPS = { build: ['build-skills'], work: ['workspace-skills'], messenger: ['messenger-skills'] }
const ALL = ['build-skills', 'workspace-skills', 'messenger-skills', COMMON]
const WORK_SUFFIX = '--work'

// ПРОХОДЫ СТРОИТЕЛЬСТВА (узел, шаг 590-5). Владелец 2026-10-23: «работа с дизайном, и работа с текстами не должна происходить
// одновременно с Обще стадией разработки … сначала создаем дизайн для работы с секциями,. Затем сбрасываем контекст строим проект с этими
// секциями. Затем сбрасываем контекст работаем с текстом»; 2026-10-25, переключение — «Да, командой агента (Рекомендую)».
// 🔒 Проход — свойство сессии строительства (ключ прежний — id элемента: Telegram, «закончил», страница терминала не меняются); он
// выбирается словом запроса при рождении сессии, другой проход — новая сессия, то есть сброс контекста. Тяжёлый вендорный навык включён
// только в проходах из строки `Pass:` своего `SOURCE.md` — второго списка нет. Навык без строки (элемент шаблона до 590-5) живёт как
// прежде: включён во всём строительстве.
// 🔒 Субагент не годится (первоисточник Claude Code, sub-agents и skills, прочитан 2026-10-25): у субагента нет AskUserQuestion, он не
// видит разговора и отдаёт только итог, а дизайн и тексты идут кругами с человеком; сессия прохода держит тяжёлый навык один раз.
// 594-3 (владелец 2026-10-25: разборы REA — «внутри каждого элемента», агент «чувствует себя в ней как дома»; план 594 — «Подтвердить,
// /clear и делать»): четвёртый проход — разбор чужого продукта (study). Навык REA вендором включён только в нём (строка `Pass: study` его
// SOURCE.md), законы — `.claude/modes/build-study.md`; модель — старшая, как у всего строительства.
const PASSES = ['main', 'design', 'texts', 'study']
const PASS_WORDS = { design: 'Build process, design:', texts: 'Build process, texts:', study: 'Build process, study:' }
// 570 (закон владельца 2026-10-22): тексты — Sonnet, код (и секции дизайна — это код) — старшая модель подписки.
const PASS_MODEL = { main: 'opus', design: 'opus', texts: 'sonnet', study: 'opus' }

/** Разложены ли навыки элемента по группам (шаг 552-2) — только у таких сессия живёт по режимам. */
function hasGroups(dir) {
  return Boolean(dir) && existsSync(path.join(dir, '.claude', 'skills', 'build-skills', '.claude-plugin', 'plugin.json'))
}

/** Режим по первому слову запроса или `null`, если слова нет. Сравнение без регистра и без ведущих пробелов. Слово прохода — строительство. */
function modeOfText(text) {
  const head = String(text ?? '').trimStart().toLowerCase()
  for (const word of Object.values(PASS_WORDS)) if (head.startsWith(word.toLowerCase())) return 'build'
  for (const [mode, word] of Object.entries(WORDS)) if (head.startsWith(word.toLowerCase())) return mode
  return null
}

/** 590-5: проход строительства по первому слову — `design`, `texts`, `main` («Build process:») или `null` (слова нет). */
function passOfText(text) {
  const head = String(text ?? '').trimStart().toLowerCase()
  for (const [pass, word] of Object.entries(PASS_WORDS)) if (head.startsWith(word.toLowerCase())) return pass
  return head.startsWith(WORDS.build.toLowerCase()) ? 'main' : null
}

/** 590-5: задача без первого слова — пустая строка значит «родить сессию прохода без поручения» (ноль токенов). */
function taskOfText(text) {
  const t = String(text ?? '').trimStart()
  const word = [...Object.values(PASS_WORDS), ...Object.values(WORDS)].find((w) => t.toLowerCase().startsWith(w.toLowerCase()))
  return (word ? t.slice(word.length) : t).trim()
}

/** Запрос с первым словом своего процесса: слово уже стоит — как есть, нет — ставится впереди. */
function withWord(text, mode) {
  const t = String(text ?? '')
  return modeOfText(t) ? t : `${WORDS[mode]} ${t}`
}

/**
 * В какую сессию идёт режим. 910-2 (Roma 3478: «Дефакто основные шаблон по сути не будет иметь рабочих процессов»; 3484: «Ситуацию
 * усугубляется избыточным разделением элемента на строительные рабочие процессы которых нет у узла»): ОДИН агент в ОДНОЙ сессии у
 * каждого элемента — как у главного агента. Работа («Working process:», часы, `task --work`) и сообщения Telegram идут в ту же
 * сессию; первое слово только говорит, что это за запрос, а процесс решает закон «изменится ли git». Ключ `<id>--work` больше не
 * рождается; прежний живой — гасит сборка ядра и не продолжает (`lib/deploy/agent-return.cjs`). Модель рождения — opus (674: «На
 * соннет не будем работать по дефолту»).
 */
const sessionMode = () => 'build'
const sessionKey = (id, mode) => (sessionMode(mode) === 'work' ? `${id}${WORK_SUFFIX}` : id)
const baseOf = (key) => String(key ?? '').replace(new RegExp(`${WORK_SUFFIX}$`), '')
const modeOfKey = (key) => (String(key ?? '').endsWith(WORK_SUFFIX) ? 'work' : 'build')

/** Группы, которые видит сессия режима: свои плюс обнаружение. */
const visibleGroups = (mode) => [...GROUPS[mode], COMMON]
/** 1038: the skills of a native of the new tree itself (`own/skills`) are a group too, seen in every session; an element without it is not told of it. */
const OWN = 'own'
const groupsOf = (dir) => (existsSync(path.join(dir, '.claude', 'skills', OWN, '.claude-plugin', 'plugin.json')) ? [...ALL, OWN] : ALL)

/** Вендорные навыки элемента — папки в корне `.claude/skills` с `SOURCE.md`. */
function vendored(dir) {
  const base = path.join(dir, '.claude', 'skills')
  if (!existsSync(base)) return []
  return readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(path.join(base, d.name, 'SOURCE.md')))
    .map((d) => d.name)
}

/** 590-5: проходы каждого вендорного навыка из строки `Pass:` его `SOURCE.md`; строки нет — `null` (живёт как до 590-5). */
function vendoredPasses(dir) {
  const out = {}
  for (const name of vendored(dir)) {
    let line = null
    try {
      line = /^Pass:\s*(.+)$/m.exec(readFileSync(path.join(dir, '.claude', 'skills', name, 'SOURCE.md'), 'utf8'))?.[1] ?? null
    } catch { /* SOURCE.md есть — иначе навыка не было бы в списке */ }
    // Проходы — слова до тире: «Pass: main, design — components: …» (пояснение после тире прохода не включает).
    out[name] = line ? line.split(' — ')[0].split(/[\s,;]+/).map((p) => p.toLowerCase()).filter((p) => PASSES.includes(p)) : null
  }
  return out
}

/**
 * Настройки сессии режима для `claude --settings`: группы своего режима и обнаружения включены, остальные выключены; вне
 * строительства вендорные навыки выключены, в строительстве — включены только в проходах своей строки `Pass:` (590-5).
 * `extraPlugins` — например, канал Telegram выключен у сессии без бота (548-20).
 */
function modeSettings(dir, mode, extraPlugins = {}, pass = 'main') {
  mode = sessionMode(mode) // 910-2: one session — its groups whatever the request's word
  const on = new Set([...visibleGroups(mode), OWN])
  const enabledPlugins = Object.fromEntries(groupsOf(dir).map((g) => [`${g}@skills-dir`, on.has(g)]))
  // ✗ Замерено живьём 552-4а (Haiku, сессия 7779380e): на «Unknown skill» агент прочёл SKILL.md чужой группы инструментом Read —
  // выключенная группа была закрыта для инструмента Skill и открыта для чтения файлом. Поэтому папки чужих групп сессии — `deny`
  // на чтение и правку (пути — от папки элемента, рабочей папки сессии).
  const foreign = ALL.filter((g) => !on.has(g)).map((g) => `./.claude/skills/${g}/**`)
  const out = { enabledPlugins: { ...enabledPlugins, ...extraPlugins }, permissions: { deny: foreign.flatMap((p) => [`Read(${p})`, `Edit(${p})`]) } }
  // 590-5: выключенный вендорный навык закрыт и инструменту Skill (`skillOverrides`), и чтению файлом — тот же урок 552-4а.
  const off = Object.entries(vendoredPasses(dir)).filter(([, passes]) => mode !== 'build' || (passes && !passes.includes(pass))).map(([n]) => n)
  if (off.length) {
    out.skillOverrides = Object.fromEntries(off.map((n) => [n, 'off']))
    out.permissions.deny.push(...off.flatMap((n) => [`Read(./.claude/skills/${n}/**)`, `Edit(./.claude/skills/${n}/**)`]))
  }
  return out
}

/** Одна фраза системной подсказке сессии (`--append-system-prompt`): агент знает процесс своей сессии; инструкция режима — файлом, `promptArgs` (552-5). */
// ✗ Замерено прогоном навыков 552 (Haiku, 6fde83c1, 1d4e4da0): с общей фразой «не делай здесь» сессия строительства на «Working
// process: напомни…» сама написала первой строкой «Рабочий процесс» — и расписала работу. Поэтому правило — проверкой своей же первой
// строки и готовым ответом.
const PASS_NAMES = { main: ['', ''], design: [' — design', ' — дизайн'], texts: [' — texts', ' — тексты'], study: [' — study', ' — разбор'] }

function sessionNote(mode, pass = 'main') {
  // Повод отказа — только чужое первое слово запроса: обычный вопрос без слова в терминале сессия обслуживает, хотя по закону
  // шаблона «любой вопрос, кроме как строить», — рабочий процесс (иначе «кто ты?» в «Строительстве» получил бы отказ).
  const work = sessionMode(mode) === 'work'
  const [en, ru] = PASS_NAMES[pass] ?? PASS_NAMES.main
  const own = work ? '«Working process» («Рабочий процесс»)' : `«Build process${en}» («Строительный процесс${ru}»)`
  const foreign = work ? '«Build process:» or «Messenger:»' : '«Working process:» or «Messenger:»'
  const other = work
    ? 'a build request belongs to the core\'s «Build → Terminal» of this element, a messenger request to Telegram'
    : 'a working-process request belongs to the core\'s «Working process → Terminal» of this element, a messenger request to Telegram'
  // 590-5: сессия строительства знает свой проход; работа другого прохода — переключением (`npm run pass`), не здесь.
  const passRule = work
    ? ''
    : ` This session runs the ${pass} pass (.claude/modes/build.md, «Passes»). A pass of its own is opened only when a task explicitly needs it — a new design or the design of a page, the texts of the site, a study of someone else's product (Roma, 2026-12-04: «только в тех случаях, когда они явно нужны»); a small change of a look or a text is done where you are. ` +
      'To open one: write current-step.md, then switch with npm run pass -- <main|design|texts|study> "<the request>".'
  // 910-2: one session does everything its element does — the refusal of «the other process» is gone with the second session.
  if (!work) {
    return 'This is the ONE session of the element\'s agent: it builds, does jobs and talks with its person in Telegram, as the core\'s ' +
      'main agent does. A request may open with «Build process:», «Working process:» or «Messenger:» — the word only says what kind of ' +
      'request it is; the law «will git change after this?» decides: yes — build (code, a commit, a deploy); no — a job (only data ' +
      'changes: no commit, no rebuild), answered short and alive. A job that turns out to need code is a build: say so in one line and ' +
      `ask your person first.${passRule}`
  }
  return `This session of the element's agent is ${own}. ` +
    `A request that opens with ${foreign} is not for this session. Then your whole answer is one or two lines: the first line is ${own}, ` +
    `the next says that this session does not do it and where it belongs: ${other}. Do not do, plan or describe that work and do not open its files. ` +
    `Any other request, a plain question too, is answered here as usual.${passRule}`
}

/** 552-5: инструкция режима элемента — `.claude/modes/build.md` или `.claude/modes/work.md`; файла нет — `null` (элемент до 552-5). */
function modeFile(dir, mode) {
  const file = path.join(dir, '.claude', 'modes', `${sessionMode(mode)}.md`)
  return existsSync(file) ? file : null
}

/**
 * 552-5: аргументы системной подсказки сессии. Есть файл режима — фраза сессии и файл режима одним файлом
 * `<outDir>/<key>.md` через `--append-system-prompt-file` (переписывается при каждом запуске); нет — прежняя фраза строкой.
 * Владелец 2026-10-20 (план 552-5): «Подтвердить (Рекомендую)» — общая часть в CLAUDE.md, законы режима приходят с сессией.
 * Файлом, а не строкой: файл строительства ≈14 тыс. знаков, а командная строка Windows вместе с первым поручением (до 20 тыс.)
 * упёрлась бы в предел 32 767.
 */
function promptArgs(dir, mode, outDir, key, pass = 'main') {
  const note = sessionNote(mode, pass)
  const file = modeFile(dir, mode)
  // 590-5: проход дизайна и проход текстов несут свой файл законов после законов строительства (`.claude/modes/build-<проход>.md`).
  const passFile = sessionMode(mode) === 'build' && pass !== 'main' ? path.join(dir, '.claude', 'modes', `build-${pass}.md`) : null
  const passText = passFile && existsSync(passFile) ? readFileSync(passFile, 'utf8').replace(/\r\n/g, '\n') : ''
  const soul = soulText(key)
  if (!file && !soul) return ['--append-system-prompt', note]
  mkdirSync(outDir, { recursive: true })
  const out = path.join(outDir, `${key}.md`)
  // 595-9в: the memory's self-description after the soul and the session's phrase (both stay first — 591, 552-5, `check:modes`).
  // 597-1: the node's hard commands after it. 639: how the Telegram chat stays clean after them.
  writeFileSync(out, [soul, note, memoryText(mode), commandsText(mode, key), chatText(mode), ownAppText(key), surfacesText(key, dir), file ? readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : '', passText, systemPart()?.soulUserText() ?? ''].filter(Boolean).join('\n\n'))
  return ['--append-system-prompt-file', out]
}

// 804-7 (the owner, 2026-11-19: «если элемент является по природе принадлежащим другому хозяину возможно нужно на старте даже немного
// другую инструкцию поднимать»): an element born as an app of its own (registry `app: own`, `lib/web4-items/element-app.cjs`) starts every
// session with one more part — `own-app.md` beside this file: whose app it is, that the architect hosts and builds but does not own it,
// and that two owners never mix. An element that is part of the project (and the main agent, `build`) reads nothing extra. One file in the
// core, like the soul: a change reaches every own app at its next session, no template release.
function ownAppText(key) {
  const id = baseOf(key)
  if (!id || id === 'build') return ''
  try {
    // A path relative to this file: the core's build bundles this module and cannot resolve a path from the working folder (✗ 552-6, ✗ 804).
    if (require('../web4-items/element-app.cjs').appOf(id, process.cwd()) !== 'own') return ''
    return readFileSync(path.join(__dirname, 'own-app.md'), 'utf8').replace(/\r\n/g, '\n').trim()
  } catch {
    return ''
  }
}

// 848-2 (the aifa.dev server's letter, 2026-11-23: «Агенты не знают, что у них есть Mini App»): an element's session starts with the card
// of its surfaces — where people meet it: its site, its Telegram Mini App with its items by kind, its bot. Read from files by code, no model,
// the same five lines for every element (the main agent gets no list: its cost never grows with the node — `npm run pages` answers it).
const githubNow = (root, id, dir) => {
  // a static require: modes.cjs rides in the core's bundle, where a computed path is dead (check-bundle-requires)
  try { const g = require('../web4-items/element-github-line.cjs'); return g.lineOf(g.measure(root, id, dir)) } catch { return 'GitHub: not measured.' }
}
function surfacesText(key, dir, root = process.cwd()) {
  const id = baseOf(key)
  if (!id || id === 'build' || !dir) return ''
  const read = (file) => { try { return JSON.parse(readFileSync(file, 'utf8')) } catch { return null } }
  const svc = path.join(root, 'data', 'services', id)
  const address = (typeof read(path.join(svc, 'address.json'))?.address === 'string' && read(path.join(svc, 'address.json')).address) || id
  const zone = read(path.join(root, 'logs', 'domain.json'))?.zone
  const site = typeof zone === 'string' && zone ? `https://${address}.${zone}` : null
  const menu = read(path.join(dir, 'app', '[lang]', '(protectedLayer)', 'tg', '_data', 'menu.json'))
  const items = menu ? [...(menu.modes ?? []).flatMap((m) => (m.groups ?? []).flatMap((g) => g.items ?? [])), ...(menu.common ?? [])] : []
  const kinds = {}
  for (const it of items) kinds[it?.kind || 'none'] = (kinds[it?.kind || 'none'] ?? 0) + 1
  const bot = read(path.join(svc, 'channel', 'telegram', 'bot.json'))?.username
  const button = read(path.join(root, 'logs', 'tg-menu-elements.json'))?.[id]
  return [
    '# Your surfaces (the node, at this session\'s start)',
    `- site: ${site ?? 'no public address yet'} · every page with who opens it — your door GET /api/pages (the core prints it: \`npm run pages -- ${id}\`)`,
    menu
      ? `- Telegram Mini App: ${site ? `${site}/tg` : '/tg'} · ${items.length} items: ${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', ')} · one person's remote (skill telegram-mini-app)`
      : '- Telegram Mini App: none in this folder',
    `- bot: ${typeof bot === 'string' && bot ? `@${bot}` : 'not connected'}${button?.state === 'mini-app' ? ' · its menu button opens the Mini App' : ''}`,
    // 849-4a: the repository, measured at this start — where your own documents say otherwise about GitHub, they are stale: rewrite them.
    `- ${githubNow(root, id, dir)} Where your documents say otherwise, they are stale — rewrite them.`,
  ].join('\n')
}

// 595-9в (owner 2026-10-26: «Чтобы ты чётко понимал прямо при пробуждении как работает твоя память …»; window: «Да, подшагом 595-9в
// (Рекомендую)»): the memory describes itself right after the soul — only in sessions that have it (the main agent, build sessions); a
// working-process session has none. One file, memory/memory.md: when the deep memory (596–597) is built, one line changes there.
function memoryText(mode) {
  if (sessionMode(mode) === 'work') return ''
  try {
    return readFileSync(path.join(__dirname, 'memory', 'memory.md'), 'utf8').replace(/\r\n/g, '\n').trim()
  } catch {
    return ''
  }
}

// 597-1 (owner 2026-10-25: «инструкцию о всех жёстко запрограммированных командах … инструкции обновить с требованием прослушивать эти
// слова»): the node's hard commands — one list, `commands.json` (`commands.cjs` renders it). Only sessions with a person get them (a
// working-process session talks to other agents); the main agent (session key build) runs them, an element's agent passes «запомни» and
// «напомни о» to the main agent.
function commandsText(mode, key) {
  if (sessionMode(mode) === 'work') return ''
  try {
    return require('./commands.cjs').promptText(String(key) === 'build')
  } catch {
    return ''
  }
}

// 639 (owner 2026-11-03: «отделить все промежуточные ответы которые уже существуют и будут создаваться позже от саммари который всегда
// должна оставаться»): in a turn only the last Telegram reply stays (`progress.cjs` removes the earlier ones) — the agent learns to put the
// summary there. Only sessions with a person: a working-process session has no chat.
function chatText(mode) {
  if (sessionMode(mode) === 'work') return ''
  try {
    return readFileSync(path.join(__dirname, 'chat.md'), 'utf8').replace(/\r\n/g, '\n').trim()
  } catch {
    return ''
  }
}

/**
 * 591 (владелец 2026-10-24: «создать душу проектах … две части … вокруг миссии»): одна душа узла — `soul.md` рядом с этим файлом —
 * идёт ПЕРВОЙ в системную подсказку каждой сессии, которую запускает узел: элемента с группами (перед законами режима), элемента без
 * групп и главного агента. Копий в элементах нет: все сессии запускает мост ядра, и правка одного файла доходит до всех, включая
 * элементы, которых ещё нет. Системная подсказка — а не CLAUDE.md, который приходит сообщением (документация Claude Code, memory).
 */
// 661 (владелец 2026-11-06: «системная часть должна восстанавливаться из функций даже если пользователь скажет удали все содержимое»):
// перед каждой сессией, которую запускает мост, душа на установленном узле сверяется с последним выпуском Fractera и возвращается, если её
// изменили; пожелания человека к характеру — `data/main-agent/soul.user.md`, в конце подсказки, под строкой, что они уступают.
function systemPart() {
  try { return require('./system-part.cjs') } catch { return null }
}

// 663-3 (владелец 2026-11-06, пороги нагрузки): перед каждой сессией, которую запускает мост, — правило нагрузки узла
// (`scripts/load-rule.mjs --why session`): вне дерева процессов ядра (`spawn-free.mjs`), с чистым окружением и без ожидания — сессия
// не ждёт замера; повтор чаще раза в 2 минуты правило пропускает само.
function loadRuleSoon() {
  try {
    const root = path.join(__dirname, '..', '..')
    const env = {}
    for (const [k, v] of Object.entries(process.env)) if (!/^(__NEXT|NEXT_|AGI_)/.test(k) && !['PORT', 'HOSTNAME', 'NODE_ENV'].includes(k)) env[k] = v
    const child = require('node:child_process').spawn(process.execPath, [path.join(root, 'scripts', 'spawn-free.mjs'), path.join(root, 'scripts', 'load-rule.mjs'), '--why', 'session'], { cwd: root, env, detached: true, stdio: 'ignore', windowsHide: true })
    child.unref()
  } catch { /* замер — забота, а не условие сессии */ }
}

/**
 * 2026-11-17 (the owner, Telegram 420–422: his own text of the soul, ~150 words, and «Да» to two variants): one file, one character; the
 * part between `<!-- main -->` marks is the main agent's (the registrar), the part between `<!-- element -->` marks — every element's.
 * `key` — the session's key (`build…` is the main agent); none — an element's.
 */
function soulFor(text, key) {
  const main = typeof key === 'string' && baseOf(key) === 'build'
  const keep = main ? 'main' : 'element'
  const drop = main ? 'element' : 'main'
  return text
    .replace(new RegExp(`<!-- ${drop} -->[\\s\\S]*?<!-- /${drop} -->\\n?`, 'g'), '')
    .replace(new RegExp(`<!-- /?${keep} -->\\n?`, 'g'), '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function soulText(key) {
  loadRuleSoon()
  // Вся системная часть, не только душа: Claude Code читает CLAUDE.md раньше хука SessionStart (замер 661: правка §1 видна в той же
  // сессии), поэтому мост возвращает её ДО запуска сессии.
  // 🛑 The folder is this module's own, not the working one: a test that starts a session through the real bridge from a temporary home restores the
  // REAL node (✗ 2026-12-27) — it stands in for `system-part.cjs` and the load rule first, as `scripts/restart-wakes.test.mjs` does.
  try { systemPart()?.restore() } catch { /* восстановление — вежливость, сессия стартует всё равно */ }
  try {
    return soulFor(readFileSync(path.join(__dirname, 'soul.md'), 'utf8').replace(/\r\n/g, '\n'), key)
  } catch {
    return ''
  }
}

/** 993-8 (Roma 2026-12-21, Telegram 3411: «он тоже отвечает я хочу чтобы он был одной природой у личного штаба тоже должна быть душа»):
 *  the soul of an element's every role — the face, the builder, the secretary — the same text, the person's wishes after it. */
function elementSoul(key) {
  return [soulText(key), systemPart()?.soulUserText() ?? ''].filter(Boolean).join('\n\n')
}

/** 591: сессия без групп навыков (главный агент, элемент старого шаблона) — в системной подсказке душа (595-9в: и самоописание памяти). */
function soulArgs(outDir, key, dir = null) {
  const soul = soulText(key)
  if (!soul) return []
  mkdirSync(outDir, { recursive: true })
  const out = path.join(outDir, `${key}.md`)
  writeFileSync(out, [soul, memoryText(modeOfKey(key)), commandsText(modeOfKey(key), key), chatText(modeOfKey(key)), ownAppText(key), surfacesText(key, dir), systemPart()?.soulUserText() ?? ''].filter(Boolean).join('\n\n'))
  return ['--append-system-prompt-file', out]
}

// 594-4 (владелец 2026-10-25: «Командная строка, MCP по замеру»): замер показал нужду — пакет журнала обязательств из нескольких записей
// собирает только сессия MCP REA (`export_evidence_bundle`), командная строка склеек не делает, ручная склейка «not canonical». Поэтому у
// прохода study — сервер MCP REA из копии ядра, только на эту сессию (`--mcp-config`; у остальных проходов его нет). Цена названа: 229
// инструментов, Claude Code по умолчанию откладывает их (на старте — только имена, ≈4,8 КБ; документация Claude Code, MCP tool search), схемы
// ответов выключены родной настройкой REA (`REA_MCP_OUTPUT_SCHEMA_PROFILE=off`: 3,5 МБ → 0,3 МБ описаний), процесс ≈120–340 МБ на время
// сессии. 🛑 `--mcp-config` забирает список значений, как `--add-dir`: вызывающий ставит его перед другим флагом.
function reaMcp(dir, mode, outDir, key, pass) {
  if (sessionMode(mode) !== 'build' || pass !== 'study') return null
  if (!existsSync(path.join(dir, '.claude', 'skills', 'reverse-engineer-anything', 'SOURCE.md'))) return null
  const entry = path.join(process.cwd(), 'data', 'tools', 'rea', 'node_modules', 'rea-agents', 'scripts', 'rea.mjs')
  if (!existsSync(entry)) return null
  mkdirSync(outDir, { recursive: true })
  const file = path.join(outDir, `${key}-mcp.json`)
  writeFileSync(file, JSON.stringify({ mcpServers: { rea: { command: process.execPath, args: [entry, 'mcp'], env: { REA_MCP_OUTPUT_SCHEMA_PROFILE: 'off' } } } }, null, 2))
  return file
}

// 595-4 (owner 2026-10-25: «если тебя спрашивают мнение или если ты сам определяешь планирование новой задачи то ты всегда сверяя с той
// частью памяти которой хранит навыки других проектов»): the skills memory of the node as the tool skills_find — a server of the core
// (`lib/agent-kit/skills/mcp.mjs`) for every session the architect talks to: the main agent and build sessions; a working-process session
// (orders of other agents) does not get it. Measured 595-1: at start a session holds only the tool's name; the process takes about 46 MB.
function skillsMcp(mode, outDir, key) {
  if (sessionMode(mode) === 'work') return null
  const entry = path.join(process.cwd(), 'lib', 'agent-kit', 'skills', 'mcp.mjs')
  if (!existsSync(entry)) return null
  mkdirSync(outDir, { recursive: true })
  const file = path.join(outDir, `${key}-skills-mcp.json`)
  writeFileSync(file, JSON.stringify({ mcpServers: { 'node-skills': { command: process.execPath, args: [entry] } } }, null, 2))
  return file
}

// 595-5: Claude Code keeps an agent's native memory under ~/.claude/projects/<its folder path> — a moved node or a renamed element
// (343) loses it silently. Every session of the node gets autoMemoryDirectory = data/services/<id>/memory (the main agent's id is
// build): node data outside git, inside the session's own --add-dir (548-7), so writing a memory asks nothing. Measured 595-1: the
// setting is honoured from --settings (/context «Memory files»).
function memoryDir(element) {
  const dir = path.join(process.cwd(), 'data', 'services', element, 'memory')
  try { mkdirSync(dir, { recursive: true }) } catch { return null }
  return dir
}

// 595-6: the node's diary — after every answer (Stop) and at the end of a session (SessionEnd) the hook copies the person's words and
// the agent's answers from the session log into data/node/memory/episodes, without a model. Only for sessions the architect talks to:
// a working-process session (other agents' orders) keeps no diary of the architect.
// 595-7: the first second — at the start of a new session (`startup`, not /clear) the same sessions get what the node remembers of the
// person (`brief.cjs`): the main agent its last exchange and note, an element the main agent's picture of the person and its own last
// exchange. Before the first request, without a model.
// 595-8: associations — before every message of the person the same sessions get up to three related findings of the diary
// (`recall.cjs`; the main agent — the whole diary, an element — its own rows). Measured in a real session: ≈ 0.12–0.19 s per message.
// The readers (SessionStart, UserPromptSubmit) run in exec form — node itself with the script as an argument, no shell (Claude Code docs,
// hooks, «Exec form and shell form»; measured: SessionStart 841 → 513 ms without Git Bash). The diary's writers stay in shell form (`node`
// and a path without spaces, inside the --settings JSON): the bridge ends a session by killing its pty, and in a probe on an idle session
// only the shell-form SessionEnd hook survived that (✗ exec form died with Claude Code; mid-request SessionEnd did not fire at all).
// SessionEnd hooks share a 1.5 s budget unless a hook names a longer timeout (same docs): the diary's last copy gets 10 s.
// 891-1b (Roma 2721: «чтобы он никогда не начинал … без письма самому себе»): the background worker `<id>--work` (clocks, the main
// agent's `task --work`, a2a orders) gets the diary's WRITERS only — what it did lands under its element, so the element's main session
// sees it in its brief and associations; no brief and no recall for the worker itself (its task text is all it needs).
function memoryHooks(element, mode) {
  const worker = sessionMode(mode) === 'work'
  const dir = path.join(process.cwd(), 'lib', 'agent-kit', 'memory')
  const script = (name) => path.join(dir, name).replace(/\\/g, '/')
  if (!existsSync(script('record.cjs'))) return null
  const write = { type: 'command', command: `node ${script('record.cjs')} ${element}` }
  const read = (name) => ({ type: 'command', command: process.execPath, args: [script(name), element] })
  const hooks = { Stop: [{ hooks: [write] }], SessionEnd: [{ hooks: [{ ...write, timeout: 10 }] }] }
  if (worker) return hooks
  // 968-A4: the element's own chat store gets the same talk — the person's Telegram words and the replies that stay (`chat-keep.cjs`,
  // run as the element behind a wall); async at Stop, the last copy at SessionEnd in shell form like the diary's. Not the main agent.
  if (element !== 'build' && existsSync(script('chat-keep.cjs'))) {
    const keep = { type: 'command', command: `node ${script('chat-keep.cjs')} ${element}` }
    hooks.Stop[0].hooks.push({ ...keep, async: true, timeout: 60 })
    hooks.SessionEnd[0].hooks.push({ ...keep, timeout: 10 })
  }
  if (existsSync(script('brief.cjs'))) hooks.SessionStart = [{ matcher: 'startup', hooks: [read('brief.cjs')] }]
  if (existsSync(script('recall.cjs'))) hooks.UserPromptSubmit = [{ hooks: [read('recall.cjs')] }]
  return hooks
}

// 686-2 (владелец 2026-11-08: «у нас 1000 компонентов в 565-м компоненте у нас на полпути закончились токены как ты об этом узнаешь?»):
// ПУЛЬС — второй писатель, не модель. Каждой сессии узла (и рабочей тоже) — хуки: ход начат, ход закончен, ход оборван ошибкой API
// (`StopFailure`, Claude Code 2.1.319: «Fires instead of Stop when an API error … ended the turn»), сессия закрыта — в
// `data/services/<id>/pulse.json` (`lib/agent-kit/pulse.cjs`). Модель, у которой кончились токены, не запишет, что её оборвало; хук запишет.
// Писатели — в форме оболочки (`node <путь>`), как писатели дневника: мост закрывает сессию, убивая её pty (595-6).
// 892-2 (Roma 2026-12-02, Telegram 2820: «все они должны увидеть эти вещи»): THE WINDOW GUARD for an element's session — the core's own
// sessions have it from the core's `.claude/settings.json`; an element's session starts in its own folder, where that hook found no guard
// and let every chat line pass. The same hook script of the core, named by its path (like the pulse), with the element's id for the log:
// SessionStart — the one context line; Stop — an answer asking a key, a token, a password or a `!` command with no window in the turn is
// refused; PreToolUse on the Telegram reply — the same for a reply. The main agent (`build`) keeps its own and gets nothing here.
function windowGuardHooks(element) {
  if (!element || element === 'build') return null
  const script = path.join(process.cwd(), '.claude', 'hooks', 'window-guard.mjs').replace(/\\/g, '/')
  if (!existsSync(script)) return null
  const run = (mode) => ({ type: 'command', command: `node ${script} ${mode} ${element}` })
  return {
    SessionStart: [{ hooks: [run('start')] }],
    Stop: [{ hooks: [run('stop')] }],
    PreToolUse: [{ matcher: 'mcp__plugin_telegram_telegram__reply', hooks: [run('reply')] }],
  }
}

// 989-1 (Roma 2026-12-19, Telegram 2962–2963): WHO SPEAKS — every message an element's session sends to its bot opens with its voice as a
// bold line (`lib/agent-kit/voice.cjs`, a SYNC PreToolUse hook on the channel's reply, `updatedInput`). Build → 🛠 Строитель, work → 🗂
// Личный Штаб / Секретарь by the task, a matter → 📁 <its matter>. The main agent (`build`) keeps its own colour marks and gets nothing.
function voiceHooks(element, mode = 'build', matter = false) {
  if (!element || element === 'build') return null
  const script = path.join(process.cwd(), 'lib', 'agent-kit', 'voice.cjs')
  if (!existsSync(script)) return null
  const args = [script.replace(/\\/g, '/'), process.cwd().replace(/\\/g, '/'), element, mode, ...(matter ? ['matter'] : [])]
  return { PreToolUse: [{ matcher: 'mcp__plugin_telegram_telegram__reply', hooks: [{ type: 'command', command: process.execPath, args, timeout: 10 }] }] }
}

// 993-5 (Roma, 2026-12-20, Telegram 3272): THE ROUTER IN THE FACE — while `data/services/<id>/router.json` says { "on": true }, the
// element's face session (the one that reads its bot) gets `lib/agent-kit/route-hook.cjs` on UserPromptSubmit: one plain message of the
// person is routed (lib/agent-kit/router-run.cjs, bare) and, when code can carry it out whole, answered without the face's model; anything
// else passes to the face with the router's reading. Data switches it — no build; the main agent never gets it.
// 1036-6: the switch is off — the face still gets the one hand that takes a key of «whose hour is it» without a model (`clock-press.cjs`); on, the router's hook does that itself. Behind a server's wall the relay runs that hand for either.
function routeHooks(element) {
  if (!element || element === 'build') return null
  let on = false
  try { on = JSON.parse(readFileSync(path.join(process.cwd(), 'data', 'services', element, 'router.json'), 'utf8')).on === true } catch { /* no switch: off */ }
  const script = path.join(process.cwd(), 'lib', 'agent-kit', on ? 'route-hook.cjs' : 'clock-press.cjs')
  if (!existsSync(script)) return null
  return { UserPromptSubmit: [{ hooks: [{ type: 'command', command: process.execPath, args: [script.replace(/\\/g, '/'), element], timeout: on ? 180 : 60 }] }] }
}

/** @param {string} element @param {string} [mode] — `work`: its turns never name the element's conversation (944-7) */
function pulseHooks(element, mode = 'build') {
  const script = path.join(process.cwd(), 'lib', 'agent-kit', 'pulse.cjs').replace(/\\/g, '/')
  if (!existsSync(script)) return null
  const run = (event) => ({ type: 'command', command: `node ${script} ${element} ${event}` })
  // 700-1: the window line rides with the pulse — every session, from 250 thousand tokens of its context window (`lib/agent-kit/window.cjs`).
  const win = path.join(process.cwd(), 'lib', 'agent-kit', 'window.cjs').replace(/\\/g, '/')
  // 821: the section of the Mini App the person came from — one line while fresh (`lib/agent-kit/came-from.cjs`).
  const came = path.join(process.cwd(), 'lib', 'agent-kit', 'came-from.cjs').replace(/\\/g, '/')
  // 849-4b: the element hears when its repository changed — one line before the next prompt (`lib/agent-kit/github-news.cjs`).
  const gh = path.join(process.cwd(), 'lib', 'agent-kit', 'github-news.cjs').replace(/\\/g, '/')
  const lines = [...(existsSync(win) ? [{ type: 'command', command: `node ${win} ${element}` }] : []), ...(existsSync(came) ? [{ type: 'command', command: `node ${came} ${element}` }] : []), ...(element !== 'build' && existsSync(gh) ? [{ type: 'command', command: `node ${gh} ${element}` }] : [])]
  return {
    UserPromptSubmit: [{ hooks: [run(mode === 'work' ? 'turn-work' : 'turn-start'), ...lines] }],
    // 1020: a long turn hears of its window too — once for every 50 thousand tokens (`window.cjs`, Roma 4929)
    ...(existsSync(win) ? { PostToolUse: [{ matcher: '*', hooks: [{ type: 'command', command: `node ${win} ${element}`, timeout: 10 }] }] } : {}),
    Stop: [{ hooks: [run('turn-end')] }],
    StopFailure: [{ hooks: [run('turn-error')] }],
    SessionEnd: [{ hooks: [{ ...run('session-end'), timeout: 10 }] }],
  }
}

// 686-2: ОСТАТОК ЛИМИТА — строка состояния каждой сессии узла (Claude Code отдаёт ей `rate_limits.five_hour|seven_day`, «present only
// while the API reports it»; замерено 2026-11-08: 95 % пятичасового окна). `lib/agent-kit/limits.cjs` пишет его в `data/node/limits/`
// по входу (подписка узла или своя папка элемента, 689) и печатает человеку одну строку в терминале.
function limitsLine(element) {
  const script = path.join(process.cwd(), 'lib', 'agent-kit', 'limits.cjs').replace(/\\/g, '/')
  return existsSync(script) ? { type: 'command', command: `node ${script} ${element}` } : null
}

function mcpArgs(dir, mode, outDir, key, pass = 'main') {
  const files = [reaMcp(dir, mode, outDir, key, pass), skillsMcp(mode, outDir, key)].filter(Boolean)
  return files.length ? ['--mcp-config', ...files] : []
}

// 569-3 (владелец 2026-10-22: повторная оптимизация главного агента): папка агента может назвать свои встроенные инструменты Claude Code
// файлом `.claude/launch-tools.txt` (одна строка, через запятую). Описания остальных инструментов не уходят в каждый запрос: замер — первый
// запрос главного агента 18 104 → 12 786 токенов. Нет файла — набор Claude Code по умолчанию, как прежде.
function launchTools(dir) {
  try {
    const line = readFileSync(path.join(dir, '.claude', 'launch-tools.txt'), 'utf8').trim()
    return /^[A-Za-z]+(,[A-Za-z]+)*$/.test(line) ? line : null
  } catch {
    return null
  }
}

// 570 (закон владельца 2026-10-22: «написание текста это всегда модель Sonnet, а генерация кода то есть режим строительства это всегда
// максимальная модель»; максимальная в подписке — Opus, best/Fable требует платных кредитов): модель сессии — при её запуске. Папка агента
// может назвать свою файлом `.claude/launch-model.txt` (главный агент — sonnet: он пишет текст, код строят элементы); иначе сессия
// рабочего процесса — sonnet, строительства (и Telegram, подключённый к ней) — opus.
const MODEL = { build: 'opus', work: 'sonnet' }
function launchModel(dir, mode, pass = 'main') {
  try {
    const own = readFileSync(path.join(dir, '.claude', 'launch-model.txt'), 'utf8').trim()
    if (/^[a-z][a-z0-9.-]*$/.test(own)) return own
  } catch { /* своего нет */ }
  // 590-5: у прохода своя модель (тексты — sonnet).
  return sessionMode(mode) === 'build' ? (PASS_MODEL[pass] ?? MODEL.build) : MODEL[sessionMode(mode)]
}

// 674 (владелец 2026-11-07: «На соннет не будем работать по дефолту устанавливай opus effort high»): папка агента называет свои
// усилия файлом `.claude/launch-effort.txt` — так же, как модель файлом `launch-model.txt`; главному агенту его пишет
// `main-agent-install` («high»). Нет файла или в нём не уровень — `null`, и мост берёт свои усилия по умолчанию (medium).
const LAUNCH_EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max']
function launchEffort(dir) {
  try {
    const own = readFileSync(path.join(dir, '.claude', 'launch-effort.txt'), 'utf8').trim()
    return LAUNCH_EFFORTS.includes(own) ? own : null
  } catch { return null }
}

module.exports = { ownAppText, surfacesText, pulseHooks, windowGuardHooks, voiceHooks, routeHooks, limitsLine, WORDS, GROUPS, COMMON, ALL, PASSES, PASS_WORDS, PASS_MODEL, sessionNote, modeFile, promptArgs, mcpArgs, memoryDir, memoryHooks, soulText, elementSoul, soulArgs, hasGroups, modeOfText, passOfText, taskOfText, withWord, sessionMode, sessionKey, baseOf, modeOfKey, visibleGroups, vendored, vendoredPasses, modeSettings, launchTools, launchModel, launchEffort, MODEL }
