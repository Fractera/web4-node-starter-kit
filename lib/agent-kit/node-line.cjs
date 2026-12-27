// ПРОТОКОЛ СИСТЕМНЫХ СООБЩЕНИЙ УЗЛА АГЕНТУ (узел, шаг 698). Владелец 2026-11-08: «у тебя есть вообще какой-то протокол типизированных
// системных сообщений? Это нужно нет?» → «делай протокол». До шага каждое место ядра сочиняло свой свободный текст («Node: …», «Узел: …»):
// язык, время сброса и отчёт жили порознь, и агент узнавал вид сообщения по словам. Теперь у каждого сообщения узла агенту одна шапка
// `⟦node · <вид> · <элемент> · <ЧЧ:ММ>⟧` из закрытого списка видов; дальше — текст, как прежде. Шапку пишет только этот модуль; читают её
// навыки (правило на вид), журнал и проверки. Сообщения человеку — свой закрытый список (`lib/main-agent-cron/notice.i18n.ts`).
// Каталог видов со смыслом и тем, что делает получатель, — `lib/agent-kit/NODE-LINES.md`.

/** Закрытый список видов. Новый вид — строка здесь и в NODE-LINES.md, в одном коммите. */
const KINDS = {
  'core-back': 'the core build finished well; the agent it stopped is back in the same conversation',
  'held-during-build': 'words for the main agent that came while the build ran, delivered after it',
  'build-failed': 'the core build failed; the previous build runs; words held during it are delivered',
  'update-stopped': 'the node update ended before the core build (refused, failed or nothing to build); the node runs as it was',
  'supervision-done': 'an element the main agent leads said «done»',
  'report': 'an element the main agent leads saved its report and ended its turn without «done» (946-4)',
  'deploy': 'the deployment the main agent started has ended (946-4)',
  // 1008-1: the owner, 2026-12-23 (fractera.ai 1444) — the person deploys inside Telegram, the one who asked hears the end
  deployed: 'the person pressed «Развернуть» in your deploy card and the element serves that commit — look at the site, tell them in one line',
  'deploy-failed': 'the person pressed «Развернуть» in your deploy card and it did not go live — find the cause; the card waits with «Повторить»',
  'job-done': 'an element worker finished the main agent\'s job (one, or a whole batch)',
  'first-session-done': 'the first session of a newborn element ended; the node closed it',
  'limit-resume': 'a turn stopped by the subscription limit; the limit has reset — continue',
  // 960: fractera.ai 2026-12-13 — a turn cut by a lost connection stood 45 minutes and nobody was woken
  'task-term': 'a task of the main agent passed its term with no «done» and no report — the node says what the session and the pulse show',
  'turn-cut': 'the connection to the model was lost (or the answer grew too long) mid-turn; the node continued the same conversation — look at what was done, never repeat an outward act',
  // 700: the context window — measured by code, decided by the agent, reset by the node
  'context-window': 'the agent\'s context window passed 250 thousand tokens — finish a small task or write the letter and reset',
  'context-reset': 'the node cleared the agent\'s window at its own request — read your letter and go on',
  'model-switch': 'the node restarted the agent on the model it asked for, mid-task — read your state record and go on',
  // 1003-4: 2026-12-27 — the person chose another model in the Mini App, the agent's background run died with the old process and nobody woke it
  'session-restarted': 'the node restarted the agent\'s session (another model the person chose, its channel, another account) and that cut its work — start again what still ran and go on',
  // 708 (the owner, «b»): the main agent's session died with the core (power, a killed core) — the core's start brings it back
  'session-lost': 'the agent\'s session was cut off with the core; the node continued the same conversation — go on from where you stopped',
  // 699: the element's own words to the core, headed by the element's template (`ask-core.mjs`, `need.mjs`)
  'ask-core': 'an element asks the core how the node works',
  'tell-core': 'an element passes words for the architect',
  need: 'an element needs a capability it lacks',
  // 704: the owner, 2026-11-09 — the core's main agent, not the architect, answers an element's permission question
  permission: 'an element agent waits for permission to cross its boundary; the main agent decides with npm run permit',
  // 736: the owner, 2026-11-13 — a task of the main agent is never lost silently, and its start is checked
  'not-started': 'a task of the main agent was not delivered, or the element did not start it within minutes — the reason is named',
  trust: 'an element agent stands on Claude Code\'s folder trust question and no Telegram carried it — the main agent confirms it',
  // 737-11a: the owner, 2026-11-13 — «приходит сообщение в Telegram приветствующие о готовности начать разработку но прежде знакомству»
  moved: 'the node has moved to its dedicated server and its bot answers there — the main agent there greets the person',
  // 761-16: the owner, 2026-11-16 — an action the person must do is asked on the screen; «Готово» there brings the main agent back
  'person-done': 'the person pressed «Готово» on the screen for an action request of the main agent — check the result and go on',
  'person-cancelled': 'the person cancelled a card you put — return it only when the work truly stands without it, else note it as cancelled',
  // 821: the owner, 2026-11-21 (Telegram 434) — the Mini App's «Перейти в чат» tells the element's agent which section the person came from
  // 849-4b: the owner, 2026-11-24 (the server's report) — the element's agent hears when its repository changed
  github: 'the element\'s repository changed since its agent last heard of it (a token saved or forgotten, a push) — its documents follow the fact',
  'came-from': 'the person came into the chat from a section of the element\'s Mini App — read their words in that section\'s sense',
  // 780: the owner, 2026-11-17 — «в пульте на Telegram создать инструмент для создания нового элемента» (variant A, «Да»)
  'pult-request': 'the person asked for a new element in the Pult\'s field — their words; the order of a request, variants in Telegram, nothing created before their yes',
  // 932-2: the owner, 2026-12-08 (Telegram 4600) — «Сбросить контекст» in the Pult, its soft mode writes the agent's letter first
  // 932-3: the owner, 2026-12-08 (Telegram 4600) — the update tile in the Pult's «Ждёт вас»; «Обновить» when the fork must be synced first
  'pult-update': 'the person pressed «Обновить» in the Pult — sync the fork (your work), then start the node update; or explain a failed one',
  'pult-reset': 'the person pressed «Мягкий сброс» in the Pult — write the state record and the letter, then npm run session -- clear --continue',
}
const OPEN = '⟦'
const CLOSE = '⟧'
const pad = (n) => String(n).padStart(2, '0')

/** Шапка сообщения: `⟦node · job-done · s8y6x · 18:17⟧ `. Неизвестный вид — ошибка сразу, а не тихая строка. */
function head(kind, element = '', at = new Date()) {
  if (!Object.prototype.hasOwnProperty.call(KINDS, kind)) throw new Error(`node-line: unknown kind «${kind}» — add it to KINDS and NODE-LINES.md`)
  const d = at instanceof Date ? at : new Date(at)
  return `${OPEN}node · ${kind}${element ? ` · ${element}` : ''} · ${pad(d.getHours())}:${pad(d.getMinutes())}${CLOSE} `
}

/** Разобрать шапку в начале текста (после слова процесса — у слов элемента, 699): { kind, element, time, rest } или null. */
function parse(text) {
  const m = /^(?:(?:Build|Working) process: )?⟦node · ([a-z-]+)(?: · ([a-z0-9][a-z0-9-]{0,39}(?:,[a-z0-9][a-z0-9-]{0,39})*))? · (\d{2}:\d{2})⟧ ?/.exec(String(text ?? ''))
  if (!m || !KINDS[m[1]]) return null
  return { kind: m[1], element: m[2] ?? '', time: m[3], rest: String(text).slice(m[0].length) }
}

module.exports = { KINDS, head, parse }
