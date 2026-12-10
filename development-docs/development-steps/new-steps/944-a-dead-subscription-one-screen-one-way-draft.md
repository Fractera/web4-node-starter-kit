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
