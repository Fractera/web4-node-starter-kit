// ВХОД КОПИИ КОМПЛЕКТА ДЛЯ УЗЛА (271).
//
// 🔒 ОБЩЕЕ ПОДКЛЮЧЕНИЕ УЗЛА (`lib/agent-kit/mount.cjs`) НАХОДИТ ЭТОТ ФАЙЛ В `architect/<служба>/_agent-kit/server/`
// САМО, обходом папок при старте, и получает отсюда три вещи: принять сокет терминала службы, начать читать её
// бота, пока терминал выключен, и разбудить агента без браузера (409-1, `wake`). Удалили папку службы — после
// перезапуска узла её здесь нет.

const { onConnection, wake, matter, build, decide, done, answerTrust, answerQuestion, sessionCommand, channelAction, claudeLogin, reviveLogin } = require('./bridge.cjs')
const { clearPoison } = require('./channel-health.cjs')
const { startIdlePoller, personLang, setPersonLang } = require('./telegram.cjs')
// 552-6: ещё три бота элемента (h2h · orders · work) — опрос при старте узла, список и отправка для ядра (`/api/agents/telegram`).
const { startPollers: startSlotPollers, bots: telegramBots, send: telegramSend } = require('./telegram-slots.cjs')

// 409-5: `done` — агент сообщил «работа закончена» или закрывает свой терминал по ответу человека.
// 411: язык человека в Telegram элемента — читать и менять (дверь `/api/agents/person-lang`).
// 604: `answerTrust` — ответ человека «да» на вопрос доверия папке (дверь `/api/agents/trust`, бот главного агента).
// 944-7: `answerQuestion` — the person's press on the card of a question of Claude Code (✗ 2026-12-10 16:09: not exported, every press said
// «Узел ещё не готов»; terminal-question.test holds mount.cjs and this list together).
// 620: `sessionCommand` — очистить контекст или сменить модель живой сессии (дверь `/api/agents/session`).
// 781: `channelAction` — the Pult's and the panel's «Разбудить» / «Переподключить»; `clearPoison` — the core's start takes the poison out.
// 898-3: `claudeLogin` — the sign-in to Claude from Telegram, no model (start · code · state · cancel).
// 1007: `reviveLogin` — a login's limit is fresh: the live sessions on it go on (`mount.cjs` `__web4LimitRenewed`).
// 983-4: `build` — the element's builder lane (`/api/agents/build`: submit · status · stop · merge). ✗ 2026-12-18 03:17: wired in the bridge,
// never here — every element with a builder had its main code closed by the law and its builder answering `no-agent-kit` (kub97, 985).
// 1011-3: `decide` — one thought for the engine of the element's matters (`/api/agents/decide`)
module.exports = { onConnection, startIdlePoller, wake, matter, build, decide, done, answerTrust, answerQuestion, sessionCommand, channelAction, claudeLogin, reviveLogin, clearPoison, personLang, setPersonLang, startSlotPollers, telegramBots, telegramSend }
