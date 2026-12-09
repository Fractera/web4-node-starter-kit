# 942 — A dead bot is never «ready»: the node asks Telegram at the moment of use

## 1. Retelling and decisions (Roma, 2026-12-09, Telegram)
- 164: «Может уже перестанешь брехать по верхушкам а проверишь принцип как должна работать активация бота … Почему я при нажатии на кнопку
  получаю такое сообщение» (Telegram: «Вы не состоите в чате, где было опубликовано это сообщение» — the Pult of fractera.ai, his own phone).
- 166: «Сегодня ночью у меня украли Telegram аккаунт на котором стояли старые боты я восстановил новый но все боты пришлось удалить это
  связано? Почему у нас нету сторожей которые ловит такую ситуацию где у нас тревожные информация в карточке о том что внимание у вас
  неактивен фабрика ботов?»
- 168: «Мне не нужно чтобы сейчас заработало мне нужно чтобы никогда подобные проблемы не оставались непонятными. … пытаемся поделиться
  ботом не нашли фабрику вывели окно с информацией о том что извините в данный момент отсутствует фабрика по созданию ботов … давай мне
  свой план»
- My plan (169) → his answer 170, verbatim: «Вперёд».
- The cause, measured 2026-12-09 22:00–22:10: this Mac's factory @throughsongs_factory_bot getMe → 401; the «Рома 2» bot @roma_2_b634_bot
  → 401 while `npm run telegram -- dqtfc` says «1 activated». `bot-factory state`, `main-channel.health`, `asksTg.bot` — file tests only.
- I assume that a 401/404 from Telegram's getMe is final (the token is reset or the bot deleted); «no answer» is never «dead».
- I assume that a dead token is erased (no value), while what the person gave (access list, inbox, messages) stays.

## 2. Reused
`lib/node/bot-factory.cjs` (save/link/state), `lib/node/bot-factory-ask.cjs` (the factory card), `lib/node/element-admin-ask.cjs`
(`askElementBot` — the bot card), `lib/node/tg-app/factory-door.ts`, `lib/node/tg-app/bot-door.ts`, `lib/node/tg-app/bot-setup.cjs`
(bsNoFactory, ERRORS), `lib/node/join/door.ts` + `page.cjs` (noFactory step), `lib/main-agent-cron/notice` (sendNotice kind «bot»),
`app/api/node/tg-app/route.ts` (the Pult's open), `app/api/node/person-asks/route.ts` (the panel's cards poll).

## 3. Limits
- CLAUDE.md §6: no timers or polling nobody ordered → checks run only on a press or an open, cached 5 min (alive) so a poll costs nothing.
- The token never in a log, an answer or the cache (the cache keys a hash).
- Server wall: the core deletes only files of the channel folder it already deletes in `removeBot`; nothing runs as the element.
- One open card per matter (memory one-card-one-task): a card that waits is updated, never doubled.

## 4. Observable results
- On this Mac (factory dead): «Создать бота» in the Pult → the window «Фабрика ботов узла не работает…», the factory card names the dead
  @throughsongs_factory_bot and who waits; the invitation page shows the same words instead of Telegram's error.
- On this Mac: opening the Pult retires the dead @roma_2_b634_bot of «Рома 2»: a notice, the card «Бот для «Рома 2»», `npm run telegram`
  says no bot (the dead one named).
- The law in the core's instruction and in both templates' instruction.

## 5–7. Substeps (files 942-1 … 942-4)
| # | Result | Where |
|---|---|---|
| 942-1 | the factory: live check, retired when dead, the card with the dead bot and the waiters, the presser's window | core, main |
| 942-2 | every bot of the node: checked on open, a dead one retired, a notice and its bot card | core, main |
| 942-3 | the law: one line in CLAUDE.md §6 and in the element instruction (both templates, the node's elements) | core + workshops |
| 942-4 | 390 px screenshots to Roma → core build on his yes → release 1.3.35 | core, Fractera |
| 942-5 | (Roma 176) the bot's rows in the Pult as he drew them in 133 — the factory window and the element window | core, main |

Order: 942-1 → 942-2 (shares `lib/node/bot-alive.cjs`) → 942-3 → 942-4.
## 9. Approval: 170 «Вперёд» (to the plan 169: the check, the factory, the presser's window, every bot, the proof, the law).
