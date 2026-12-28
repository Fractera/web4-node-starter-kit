// THE «APP» BUTTON AT THE PERSON'S FIRST MESSAGE, WHOEVER READS IT (node step 979; Roma, 2026-12-16, Telegram 1598: «в очередной раз
// снова сработала фигня: создался новый элемент у которого не создался сразу же приложение … Ты вроде бы это фиксил»).
//   node menu-first.cjs <root> <element id> <chat id>     — started detached by `pulse.cjs` at a turn that came from Telegram
// ✗ 2026-12-16 00:06, «Рома 2» kub97: the bot factory set the Mini App button the minute the bot was made and Telegram answered «Bad
// Request: user not found» — a bot cannot hold a button for a chat the person has not opened yet. The fallback «at the person's first
// message» (`tg-menu.cjs` ensureElement) lived only in the core's own poller, and the element's agent was already running with the
// Telegram channel: the plugin polled the bot, the first message went straight to the agent, the core never saw it, the button never came.
// Now every turn of an element's session that came from a Telegram chat asks once: held already → nothing (the record), else set it.
// No model, no polling, no timer; the token never leaves `tg-menu.cjs`.
const path = require('node:path')

const [root, element, chat] = process.argv.slice(2)
if (root && /^[a-z][a-z0-9]{1,23}$/.test(String(element)) && element !== 'build' && /^-?\d{1,20}$/.test(String(chat))) {
  const menu = require(path.join(root, 'lib', 'node', 'tg-menu.cjs'))
  Promise.resolve(menu.ensureElement(root, element, chat))
    .catch(() => null)
    .finally(() => process.exit(0))
}
