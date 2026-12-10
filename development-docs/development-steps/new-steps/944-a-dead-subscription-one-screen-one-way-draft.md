# 944 — DRAFT: an element's agent on a subscription that stopped — the bot says why, the Mini App shows one screen with one way out

Status: say-back and research (Roma 204: «Сначала прокомментирую как ты понял мою задачу исследуй потом переключимся в работу наверное
после того как решим первую задачу» — 943 first).

## Roma's words (2026-12-10 10:32, Telegram 204, verbatim)
«Я работал в аккаунте у которого закончилась подписка я открываю бот не отвечает что делать. … пользователь открывает аккаунт что-то пишет
ему выходит системные сообщения в чате: к сожалению ваша подписка бла-бла-бла лимит пятичасовой сессии, или лимит недельный, или отменена …
Вы можете: откройте приложение кнопка в левом нижнем углу этого чата, перейдите в бла-бла-бла нажмите кнопку изменить аккаунт Claude Code
Agent. … при входе, чтобы не пудрить пользователю мозг избыточным количеством виджетов карточек … Если приложение пользоваться всё равно
невозможно то наличие любых других его интерактивных элементов запутай человек ещё сильнее? … пользователь в аккаунте с неактивной
подпиской сможет найти решение переключить сам другую подписку. Также там должна быть подсказка о том что ваш тариф например Pro вы можете
увеличить его до бла-бла-бла это будет в икс раз больше токенов для работы.»

## What exists (read 2026-12-10)
- `lib/agent-kit/claude-state.cjs` (898-2): ok · none · inactive · limit, noted from a refused turn (StopFailure hook), no polling.
- `lib/agent-kit/stop-line.cjs` (863): ONE line in the bot per outage + «works again»: limit («⏸ … лимит исчерпан», the reset time if Claude
  named it), account («Claude не принимает подписку», billing link, a sign-in button), none. Law in it: at a limit no other account offered.
- `lib/node/tg-app/claude-signin.cjs` (898-4, 910-8, 918-0): the crimson card «Подписка неактивна» with «Войти в Claude» and «Сменить аккаунт
  Claude» — in the Pult and an element's Mini App, beside every other card.
- The Pult's crimson «Лимит исчерпан» fuel card (outCard), 5-hour / weekly with a countdown.

## Gaps against his shape
1. The bot's line does not say WHERE to press (the Mini App button bottom-left → «Сменить аккаунт Claude»).
2. A stopped Mini App still shows every other widget — he wants ONE screen: why, what to do, the plan hint.
3. No plan hint (Pro → Max ×5 / ×20): the person's plan and the multipliers only from the primary source (claude.com/pricing,
   `claude auth status` subscriptionType — check).
4. The kinds are three today (limit 5 h / limit week / inactive); «cancelled» vs «payment failed» vs «expired» — only as Claude says them.

## The hard point (provider rules, memory claude-second-account-rule)
At a LIMIT, «switch to another account» is a way around the provider's limits (Usage Policy «Do Not Abuse Our Platform»): the lawful
ways are the reset time and a bigger plan. At INACTIVE (payment, expired, revoked) — signing in again or with another account of the
person's own is the ordinary case. So the screen differs by kind; to say to Roma before any design.

## Roma 206 (2026-12-10 10:38, verbatim) — decisions
«мы не можем отказать пользователю вправе переключиться на другой аккаунт. Это инструмент создается не для бесконечных переключений а для
того чтобы возможно попробовать наш проект подписки а затем когда он понравится и создать для этого проекта специальные собственные
подписку. Можно сделать лёгкое уведомление … что не рекомендуется бесконечно переключаться между аккаунтами состоит риск блокировки … так
как корень, нативные элементы, ядро должны быть у нас над подписки так как это по сути часть одного проекта то возможно пользователь
который войдёт в любой из этих времён должен получить информацию. Вы работаете на найденной подписке вместе с главным агентом ядра.
Рекомендуется перейти в вашего главного агента (ссылка Telegram) чтобы обновить подписку в нём. Все связанные нативные и кастомные
элементы синхронно обновлены.»
- So: «Сменить аккаунт Claude» stays at every kind, with a light one-line warning (own accounts only; endless switching risks a block).
- Elements on the node's subscription (root, natives, the core's own) never switch alone: their screen sends to the main agent's bot.
- My nuances (207): an invited person on the node's subscription has no main agent — they read «the architect knows» and the architect gets
  the card; «synchronously» — prove by effect that every session on the node's login takes the new sign-in (restart or not).

## Roma 208 (10:39, verbatim): «перечисли списки экранов которые мы должны сгенерировать прежде чем начнём финальная планирование
## разработки сохраним эти списки и я думаю что начнём с этого шага потом вернёмся к Windows компьютеру»

### The screens to mock (390 px, from the real Pult / Mini App markup) before the final plan
Bot messages (Telegram chat):
- M1 element on the node's subscription — 5-hour limit: reason + reset time + «Открыть главного агента»
- M2 the same — weekly limit
- M3 the same — subscription inactive (payment, expired, revoked)
- M4 element on its own subscription — 5-hour limit: reason + reset + «Открыть приложение»
- M5 the same — weekly limit
- M6 the same — inactive
- M7 the same — no account yet
- M8 an invited person's element on the node's subscription — «Архитектор уже знает» (no button)
- M9 the main agent's own bot — the node's subscription stopped: reason + «Открыть Пульт»
- M10 «🟢 снова отвечает» after the fix
Mini App (one screen while the subscription is stopped, everything else hidden):
- S1 an element on its own subscription, limit: crimson banner + countdown, blue «Сменить аккаунт Claude», plan line, warning line
- S2 the same, inactive: «Войти в Claude» / «Сменить аккаунт Claude»
- S3 an element (custom or root) on the node's subscription: banner + «Открыть главного агента»
- S4 a native element's Mini App (the core's three parts) on the node's subscription: as S3
- S5 an invited person's Mini App on the node's subscription: «Архитектор уже знает»
- S6 the Pult when the node's subscription stopped: banner, «Сменить аккаунт Claude», plan line, «вместе стоят: N элементов»
- S7 the sign-in form after «Сменить аккаунт Claude» (exists — shown in sequence)
- S8 after the sign-in: «Готово…», the screen back to normal
Not in it: the web panel's pages (Telegram first); the plan multipliers until read on claude.com/pricing.

## Mocks sent (Roma 211 «Поехали!»; my message 212+, 2026-12-10 ~10:45)
`logs/944-mocks/mk.cjs` (Pult CSS + static markup, Telegram-like chat) → `logs/944-mocks/*.png`: chat-node (M1–M3), chat-own (M4–M7),
chat-other (M8, M10), chat-main (M9), S1, S2, S3 (= S4), S5, S6, S8; S7 is the existing sign-in form. Plan figures read on
claude.com/pricing 2026-12-10: Pro $20 ($17 yearly); Max $100 — «5x Pro usage every 5 hours and every week»; Ultra $200 — «10x Pro usage
every week», no 5-hour limit for verified accounts. The plan of an account: `claude auth status` → subscriptionType («pro» here).
Waiting for Roma's corrections before the final plan.
