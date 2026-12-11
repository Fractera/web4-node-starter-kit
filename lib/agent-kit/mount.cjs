// ОБЩЕЕ ПОДКЛЮЧЕНИЕ КОМПЛЕКТОВ АГЕНТА К УЗЛУ (271).
//
// 🔒 ЕДИНСТВЕННОЕ, ЧТО ОТ КОМПЛЕКТА ЖИВЁТ ВНЕ МАРШРУТОВ, И ПОЧЕМУ. Событие `upgrade` HTTP-сервера и таймеры
// опроса ботов — одни на процесс Node, а копий комплекта столько, сколько служб. Поэтому здесь нет ни строки о
// конкретной службе: список копий находится ОБХОДОМ ПАПОК при старте — `architect/<служба>/_agent-kit/server/
// entry.cjs`. Удалили папку службы — после перезапуска узла её нет ни здесь, ни где-либо ещё (закон владельца
// 2026-09-22: «если я удалю маршрут, все его кишки удалятся автоматически»).
//
// 🔒 СОКЕТ ОТБИРАЕТСЯ У NEXT ЯВНО. ✗ Оплачено у чата и памяти днём отладки: Next вешает свой обработчик
// `upgrade` при первом запросе и закрывает сокет, если его маршрутизатор что-то сматчил, — первое соединение
// живёт, следующие рвутся кодом 1006. Лечение: дать Next привязаться сейчас и тут же снять его обработчик;
// всё, кроме `/pty/<служба>`, возвращается ему.
//
// 🔒 СЛУЖБА — ИЗ АДРЕСА СОКЕТА И ИЗ ИМЕНИ ПАПКИ, А НЕ ИЗ СООБЩЕНИЯ БРАУЗЕРА.

const { existsSync, readdirSync } = require('node:fs')
const path = require('node:path')
const { WebSocketServer } = require('ws')
const { nodePhase } = require('../hosting/phase.cjs')

// 🛑 КОРЕНЬ — `process.cwd()`, как у всего узла: `server.js` запускается из корня проекта.
const ARCHITECT = path.join(process.cwd(), 'app', '[lang]', '(architectLayer)', 'architect')
const PTY_PATH = /^\/pty\/([a-z][a-z0-9-]{0,39})$/
// 🔒 ОБЩАЯ КОПИЯ ДЛЯ РОЖДЁННЫХ WEB4 ЭЛЕМЕНТОВ (326): `architect/[item]/_agent-kit` обслуживает `/pty/<id>` любого элемента,
// который В МОМЕНТ ПОДКЛЮЧЕНИЯ записан в реестре как рождённый, — элемент, рождённый после старта узла, получает терминал без
// перезапуска. Проверку «рождённый» делает сама копия (`isBornItem`), имя — по-прежнему из адреса сокета.
const BORN_GROUP = '[item]'
function bornCheck() {
  try { return require(path.join(ARCHITECT, BORN_GROUP, '_agent-kit', 'server', 'workspace.cjs')).isBornItem } catch { return () => false }
}
/** Элементы реестра, которых обслуживает общая копия, — для опроса их ботов при старте. 606: тот же ответ, что у `kitOf` (`isBorn`),
 *  а не «рождённый»: root (`kind: user` без `born`) и встроенные без своей группы иначе получали терминал, но не опрос бота. */
function bornIds(isBorn) {
  try {
    const reg = JSON.parse(require('node:fs').readFileSync(path.join(process.cwd(), 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8'))
    return (reg.services || []).filter((s) => s && typeof s.id === 'string' && isBorn(s.id)).map((s) => s.id)
  } catch { return [] }
}

/** Копии комплекта, найденные на диске: `{ <служба>: entry }`. */
function findKits() {
  const kits = {}
  let names = []
  try { names = readdirSync(ARCHITECT) } catch { return kits }
  for (const name of names) {
    const entry = path.join(ARCHITECT, name, '_agent-kit', 'server', 'entry.cjs')
    if (!existsSync(entry)) continue
    try {
      kits[name] = require(entry)
    } catch (err) {
      // Сломанная копия одной службы не роняет узел и остальные службы — но называется громко.
      console.error(`[agent-kit] копия службы «${name}» не загрузилась: ${err instanceof Error ? err.message : err}`)
    }
  }
  return kits
}

/** Подключить все найденные копии: сокет `/pty/<служба>` и опрос ботов. Зовёт `server.js` одной строкой. */
function mountAgentKits(server, app) {
  const kits = findKits()
  const names = Object.keys(kits)
  const bornKit = kits[BORN_GROUP] ?? null
  const isBorn = bornCheck()
  console.log(`[agent-kit] службы с агентом: ${names.length ? names.join(', ') : 'нет'}`)

  // 552-4б: копия комплекта — по id ЭЛЕМЕНТА, а мост получает полный ключ сессии (`<id>--work` — сессия рабочего процесса,
  // `lib/agent-kit/modes.cjs`). ✗ До этого «закончил», сокет и язык сессии `<id>--work` искали копию с именем ключа и не находили.
  const modes = require(path.join(process.cwd(), 'lib', 'agent-kit', 'modes.cjs'))
  // 599-4: список команд узла (597) — модулям комплекта через `globalThis`. `telegram.cjs` импортирует и дверь Next, а путь от корня ядра
  // сборка не разрешает («server relative imports are not implemented yet», ✗ 552-6; повторено в 597-4 и найдено пересборкой 599-4 —
  // 26 ошибок). Здесь, во время работы узла, такой путь законен.
  globalThis.__web4NodeCommands = require(path.join(process.cwd(), 'lib', 'agent-kit', 'commands.cjs'))
  // 779: one ultracode warning for the main bot's wake buttons and the Pult's card
  globalThis.__web4UltracodeWarning = require(path.join(process.cwd(), 'lib', 'agent-kit', 'ultracode-warning.cjs'))
  // 696: пока идёт сборка ядра, остановившая агентов (`data/node/agent-return.json`), слова главному агенту от «закончил» элемента не
  // будят его — крышка убила бы эту сессию, а в списке возврата её нет; они откладываются и приходят после сборки (`lib/deploy/agent-return.cjs`).
  const agentReturn = require(path.join(process.cwd(), 'lib', 'deploy', 'agent-return.cjs'))
  const heldForBuild = (text, from, tag) => {
    try {
      if (!agentReturn.building(process.cwd())) return false
      agentReturn.hold(process.cwd(), text, from)
      console.log(`[${tag}] ${from} → главный агент: идёт сборка ядра — отложено до её конца`)
      return true
    } catch { return false }
  }
  // 686-6: одалживание подписки узла — `workspace.cjs` комплекта спрашивает, на чьём входе стартует сессия элемента; тем же путём.
  globalThis.__web4Lending = require(path.join(process.cwd(), 'lib', 'agent-kit', 'lending.cjs'))
  // 778: the element bot's menu button → its Mini App (`telegram.cjs` of the kit asks it when the bot admits a person).
  globalThis.__web4TgMenu = require(path.join(process.cwd(), 'lib', 'node', 'tg-menu.cjs'))
  // 804-7c: what each element is (part of the project or an app of its own) — for the kit's bot, which cannot require the core by path.
  globalThis.__web4ElementApp = require(path.join(process.cwd(), 'lib', 'web4-items', 'element-app.cjs'))
  // 832-5: is an element's session walled on a server (its agent only on its own Claude account) — the bots ask it before offering «Включить».
  globalThis.__web4WalledSession = require(path.join(process.cwd(), 'lib', 'agent-kit', 'walled-session.cjs'))
  // 839-8: the wall of a dedicated server — the kit's bot hands a walled element the files that must be its own (lib/hosting/element-wall.cjs)
  globalThis.__web4ElementWall = require(path.join(process.cwd(), 'lib', 'hosting', 'element-wall.cjs'))
  // 839-6: whose Claude account an element runs on — signed in read by the files' existence (a walled element's files are fe-<id>'s 0600)
  globalThis.__web4ClaudeAccount = require(path.join(process.cwd(), 'lib', 'agent-kit', 'claude-account.cjs'))
  // 818-7b (817 H6): the key for an element's task door — its own key, the node key only to a native (`lib/node/element-call-key.cjs`).
  globalThis.__web4CallKey = require(path.join(process.cwd(), 'lib', 'node', 'element-call-key.cjs'))
  const kitOf = (service) => {
    const id = modes.baseOf(service)
    return kits[id] ?? (bornKit && isBorn(id) ? bornKit : null)
  }

  if (typeof app.setupWebSocketHandler === 'function') app.setupWebSocketHandler(server)
  server.removeAllListeners('upgrade')
  const wss = new WebSocketServer({ noServer: true })

  server.on('upgrade', (req, socket, head) => {
    // 811-5g: on a walled server a connection opened by an element's own user never reaches a socket of the core (its terminals)
    if (require('../hosting/peer-uid.cjs').stamp(req, process.cwd())) {
      socket.destroy()
      return
    }
    let pathname = ''
    try {
      ({ pathname } = new URL(req.url || '/', 'http://localhost'))
    } catch {
      socket.destroy()
      return
    }
    const hit = pathname.match(PTY_PATH)
    if (hit) {
      const kit = kitOf(hit[1])
      if (!kit) {
        socket.destroy()
        return
      }
      wss.handleUpgrade(req, socket, head, (ws) => kit.onConnection(ws, hit[1]))
      return
    }
    const upgrade = typeof app.getUpgradeHandler === 'function' ? app.getUpgradeHandler() : null
    if (upgrade) upgrade(req, socket, head)
    else socket.destroy()
  })

  // 🔒 ПРОБУЖДЕНИЕ БЕЗ БРАУЗЕРА (409-1): дверь Next (`/api/agents/wake`) и этот модуль — один процесс, но разные экземпляры
  // модулей; сессии уже живут в `globalThis`, и вход пробуждения кладётся туда же. Копия выбирается так же, как для сокета.
  globalThis.__web4AgentWake = async (service, opts) => {
    // 737: the rehearsal on a dedicated server wakes nobody — every wake (the door, core-back, session-lost, the clocks) passes here.
    if (nodePhase(process.cwd()) === 'silent') return { ok: false, reason: 'silent-rehearsal' }
    const kit = kitOf(service)
    if (!kit || typeof kit.wake !== 'function') return { ok: false, reason: 'no-agent-kit' }
    return kit.wake(service, opts)
  }
  // 409-5: «работа закончена» и закрытие терминала агентом — тот же выбор копии (`/api/agents/done`).
  globalThis.__web4AgentDone = async (service, opts) => {
    const kit = kitOf(service)
    if (!kit || typeof kit.done !== 'function') return { ok: false, reason: 'no-agent-kit' }
    const out = await kit.done(service, opts)
    let woke = false
    // 946-4: «done» delivers the element's report the usual way — the report's own wake (report-wake.cjs) does not repeat it
    if (out && out.ok && !opts?.close) { try { require(path.join(process.cwd(), 'lib', 'agent-kit', 'report-wake.cjs')).markDelivered(process.cwd(), modes.baseOf(service)) } catch { /* the grace decides */ } }
    // 949-2: an element's turn ended — its person may have opened the bot's chat while the session read it (the node's reader never saw
    // that message): the «Приложение» button is set where it does not hold yet. The module's record makes it one call per chat.
    if (out && out.ok && modes.baseOf(service) !== 'build') void Promise.resolve(globalThis.__web4TgMenu?.ensureElement?.(process.cwd(), modes.baseOf(service))).catch(() => null)
    // 548-11: элемент под надзором главного агента сообщил «закончил» — проснуться главному агенту (служба `build`), без вопроса
    // в Telegram: надзор человек уже выбрал. Событие, а не таймер; предел циклов — в `lib/web4-items/supervision.cjs`.
    // Только после настоящего «закончил»: у элемента есть живая сессия (`ok`), и это не закрытие терминала.
    if (out && out.ok && !opts?.close && modes.modeOfKey(service) === 'build') {
      try {
        // 615-6: главный агент жив и родился от человека — он в разговоре: доклад инструментом reply, себя не закрывает (603-3).
        const live = globalThis.__web4TerminalSessions?.get?.('build')
        const text = require(path.join(process.cwd(), 'lib', 'web4-items', 'supervision.cjs')).onDone(service, undefined, { conversation: Boolean(live && live.byPerson) })
        const main = kits.build
        if (text && main && typeof main.wake === 'function' && heldForBuild(text, service, 'supervision')) woke = true
        else if (text && main && typeof main.wake === 'function') {
          woke = true
          void Promise.resolve(main.wake('build', { text, from: service, confirmed: true }))
            .then((r) => console.log(`[supervision] ${service} → главный агент: ${r && r.ok ? (r.already ? 'вставлено в живую сессию' : 'проснулся') : r && r.reason}`))
            .catch((err) => console.error(`[supervision] ${service}: ${err instanceof Error ? err.message : err}`))
        }
      } catch (err) {
        console.error(`[supervision] ${service}: ${err instanceof Error ? err.message : err}`)
      }
    }
    // 682: первая сессия рождённого элемента (`create --close-after-first-session`) — закрыть её и разбудить главного агента одной
    // строкой: он закрывает подшаг рождения и рождает следующий. Событие, не опрос (`lib/web4-items/first-session.cjs`).
    if (out && out.ok && !opts?.close && modes.modeOfKey(service) === 'build') {
      try {
        const first = require(path.join(process.cwd(), 'lib', 'web4-items', 'first-session.cjs'))
        const id = modes.baseOf(service)
        // 949 (✗ 2026-12-11, fractera.ai, «Личный штаб»: the birth wake ended `no-account`, the person signed the element in and wrote
        // «Привет» — that conversation took the birth's mark, closed after its first «done» and told the main agent «first session
        // done» while step 1 never ran): a conversation the PERSON started (`done` answers `conversation`) is never the birth's first
        // session — the mark stays for the node's own wake (it expires in a day).
        const rec = out.conversation ? null : first.take(id)
        if (rec) {
          void Promise.resolve(kit.done(service, { close: true }))
            .then((r) => console.log(`[first-session] ${service}: ${r && r.ok ? 'закрыта' : r && r.reason}`))
            .catch((err) => console.error(`[first-session] ${service}: ${err instanceof Error ? err.message : err}`))
          const main = kits.build
          if (!woke && main && typeof main.wake === 'function' && heldForBuild(first.wakeText(id, rec), id, 'first-session')) woke = true
          else if (!woke && main && typeof main.wake === 'function') {
            woke = true
            void Promise.resolve(main.wake('build', { text: first.wakeText(id, rec), from: id, confirmed: true }))
              .then((r) => console.log(`[first-session] ${id} → главный агент: ${r && r.ok ? (r.already ? 'вставлено в живую сессию' : 'проснулся') : r && r.reason}`))
              .catch((err) => console.error(`[first-session] ${id}: ${err instanceof Error ? err.message : err}`))
          }
        }
      } catch (err) {
        console.error(`[first-session] ${service}: ${err instanceof Error ? err.message : err}`)
      }
    }
    // 670-2: «закончил» сессии, которой главный агент дал работу (`npm run task -- <id> --work`), будит главного агента с её отчётом.
    // ✗ До 670-2 рабочая сессия закрывалась своим «закончил» молча, и отчёт `reply-core` никто не забирал. Событие, не таймер: запись
    // поручения забирается один раз (`lib/web4-items/jobs.cjs`); надзор уже разбудил — второй раз не будим.
    if (out && out.ok && !opts?.close) {
      try {
        const jobs = require(path.join(process.cwd(), 'lib', 'web4-items', 'jobs.cjs'))
        const rec = jobs.take(service)
        const main = kits.build
        // 681: участник пачки будит главного агента, только когда закончили все — одним текстом на всех.
        const text = rec ? jobs.finish(service, rec) : null
        if (text && !woke && main && typeof main.wake === 'function' && heldForBuild(text, modes.baseOf(service), 'jobs')) woke = true
        else if (text && !woke && main && typeof main.wake === 'function') {
          void Promise.resolve(main.wake('build', { text, from: modes.baseOf(service), confirmed: true }))
            .then((r) => console.log(`[jobs] ${service} → главный агент: ${r && r.ok ? (r.already ? 'вставлено в живую сессию' : 'проснулся') : r && r.reason}`))
            .catch((err) => console.error(`[jobs] ${service}: ${err instanceof Error ? err.message : err}`))
        }
      } catch (err) {
        console.error(`[jobs] ${service}: ${err instanceof Error ? err.message : err}`)
      }
    }
    return out
  }
  // 604: «да» человека на вопрос доверия папке — та же копия, что у сессии (дверь `/api/agents/trust`, бот главного агента).
  globalThis.__web4AgentTrust = async (key) => {
    const kit = kitOf(key)
    if (!kit || typeof kit.answerTrust !== 'function') return { ok: false, reason: 'no-agent-kit' }
    return kit.answerTrust(key)
  }
  // 944-7: the person's answer to a question of Claude Code in the agent's terminal — the card's button (lib/node/terminal-question.cjs)
  globalThis.__web4AnswerQuestion = async (key, want) => {
    const kit = kitOf(key)
    if (!kit || typeof kit.answerQuestion !== 'function') return { ok: false, reason: 'no-agent-kit' }
    return kit.answerQuestion(key, want)
  }
  // 704 (владелец 2026-11-09: «агент ядра принимает решение о том что делать»): вопрос разрешения агента элемента — сторож границы
  // зовёт дверь `/api/agents/permission`, главный агент (служба `build`) просыпается строкой `⟦node · permission⟧` и отвечает
  // `npm run permit`. Идёт сборка ядра — будить некого и незачем: агенты элементов остановлены, ответ «нет» с причиной сразу.
  globalThis.__web4Permission = require(path.join(process.cwd(), 'lib', 'agent-kit', 'permission.cjs')).create(process.cwd(), {
    building: () => { try { return agentReturn.building(process.cwd()) } catch { return false } },
    wakeMain: (text, from) => {
      const main = kits.build
      if (!main || typeof main.wake !== 'function') return false
      void Promise.resolve(main.wake('build', { text, from, confirmed: true }))
        .then((r) => console.log(`[permission] ${from} → главный агент: ${r && r.ok ? (r.already ? 'вставлено в живую сессию' : 'проснулся') : r && r.reason}`))
        .catch((err) => console.error(`[permission] ${from}: ${err instanceof Error ? err.message : err}`))
      return true
    },
  })
  // 620: команды сессии из Telegram — очистить контекст, сменить модель (дверь `/api/agents/session`), тот же выбор копии.
  globalThis.__web4AgentSession = (service, opts) => {
    const kit = kitOf(service)
    if (!kit || typeof kit.sessionCommand !== 'function') return { ok: false, reason: 'no-agent-kit' }
    return kit.sessionCommand(service, opts)
  }
  // 781-4: the person's «Разбудить» / «Переподключить» — the Pult's door and the panel's (`/api/node/main-channel`), the same choice of copy.
  globalThis.__web4AgentChannel = async (service, action) => {
    const kit = kitOf(service)
    if (!kit || typeof kit.channelAction !== 'function') return { ok: false, reason: 'no-agent-kit' }
    return kit.channelAction(service, action)
  }
  // 898-3: the sign-in to Claude from Telegram — the Pult's and the element Mini App's door, the same choice of copy as the session.
  globalThis.__web4ClaudeLogin = async (service, opts) => {
    const kit = kitOf(service)
    if (!kit || typeof kit.claudeLogin !== 'function') return { ok: false, reason: 'no-agent-kit' }
    return kit.claudeLogin(service, opts)
  }
  // 411: язык человека в Telegram элемента — меняет свой агент, когда человек стал писать на другом языке.
  globalThis.__web4PersonLang = (service, lang) => {
    const kit = kitOf(service)
    if (!kit || typeof kit.setPersonLang !== 'function') return { ok: false, error: 'no-agent-kit' }
    return kit.setPersonLang(modes.baseOf(service), lang, 'agent')
  }

  // 552-6 (владелец 2026-10-20: «если ядро решила написать человеку через Messenger она должна сумме это сделать»): боты элемента и
  // отправка его допущенным — дверь `/api/agents/telegram` (ключ узла), тот же выбор копии.
  globalThis.__web4Telegram = {
    bots: (service) => {
      const kit = kitOf(service)
      return kit && typeof kit.telegramBots === 'function' ? { ok: true, bots: kit.telegramBots(modes.baseOf(service)) } : { ok: false, error: 'no-agent-kit' }
    },
    send: async (service, slot, text) => {
      const kit = kitOf(service)
      return kit && typeof kit.telegramSend === 'function' ? kit.telegramSend(modes.baseOf(service), slot, text) : { ok: false, error: 'no-agent-kit' }
    },
  }

  // 781-2 (✗ 2026-11-18 10:14): the core's start takes the poison out of the node's Claude home before anything is woken — the Telegram
  // plugin's failure-cache entry and the plugin enabled for the whole machine (614-2), one key each; every channel launch does it again.
  try {
    const kit = kits.build ?? Object.values(kits).find((k) => typeof k.clearPoison === 'function')
    const out = kit && typeof kit.clearPoison === 'function' ? kit.clearPoison(process.env, path.join(process.cwd(), 'data', 'node', 'claude-settings.backup.json')) : null
    if (out && (out.cache === 'removed' || out.global === 'turned-off')) console.log(`[agent-kit] старт ядра: ${out.cache === 'removed' ? 'запись об отказе плагина Telegram стёрта' : 'отказа нет'}, ${out.global === 'turned-off' ? 'плагин выключен для сессий вне узла' : 'плагин вне узла уже выключен'}`)
  } catch (err) { console.error(`[agent-kit] старт ядра: порча канала не проверена — ${err instanceof Error ? err.message : err}`) }
  // 781-6: the first core start after a fresh boot tells the person in Telegram that the node is back (once per boot, silent after rebuilds).
  try {
    const b = require(path.join(process.cwd(), 'lib', 'node', 'boot-line.cjs')).maybeSend(process.cwd())
    if (b.scheduled) console.log('[boot] первый старт ядра после включения компьютера — строка в Telegram через 90 с')
  } catch (err) { console.error(`[boot] строка о включении не запланирована — ${err instanceof Error ? err.message : err}`) }

  for (const name of names) {
    if (name === BORN_GROUP) continue
    try { kits[name].startIdlePoller(name) } catch (err) {
      console.error(`[agent-kit] опрос бота службы «${name}» не начался: ${err instanceof Error ? err.message : err}`)
    }
  }
  // 326: боты рождённых элементов, известных при старте; элемент, рождённый позже, запускает опрос своей двери канала при
  // сохранении токена (человеком).
  if (bornKit) {
    for (const id of bornIds(isBorn)) {
      try { bornKit.startSlotPollers?.(id) } catch (err) {
        console.error(`[agent-kit] опрос ботов-ячеек элемента «${id}» не начался: ${err instanceof Error ? err.message : err}`)
      }
      try { bornKit.startIdlePoller(id) } catch (err) {
        console.error(`[agent-kit] опрос бота элемента «${id}» не начался: ${err instanceof Error ? err.message : err}`)
      }
    }
  }
}

module.exports = { mountAgentKits, findKits }
