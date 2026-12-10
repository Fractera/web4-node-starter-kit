# 943 — DRAFT: the install window makes the bot factory first; the factory makes the core's bot, root's bot and every element's

Status: a preliminary plan (Roma 202), not agreed yet — today's focus is still being set by his next tasks.

## Roma's words (2026-12-10, Telegram, verbatim)
- 200: «на одном из-за первых этапов после того как попадаем в специальное окно для установки проекта, мы подключаем Telegram верно? И вот
  тут я подумал ведь разве не будет правильно подключить нам и просто телеграмма фабрику, а потом переработать проект таким образом чтобы
  уже эта фабрика создала агента дляядра, и для корня? Также дальше создавал для любых других элементов?»
- 202: «Прекрасно будем делать эту работу до того как я проверю вновь установку на Windows хорошо? Проверим и продолжим , пока пиши это в
  предварительный план.»

## The shape (my say-back, 201)
The person makes ONE bot by hand in the install window — the factory. Then «Создать» in Telegram's own window gives the core's bot, then
root's bot; every later element's bot the same way (942's factory, believed only by Telegram).

## Known limits
- The main bot is never the factory: the main agent's Telegram plugin reads its updates and drops `managed_bot` (step 894 intake).
- 18 Nov the factory already made the main bot (step 786/798); the install later went back to a hand-made main bot — read why first
  (git log of scripts/install-window*, fractera-launch.md) before redesigning.

## Open questions — from the primary source (core.telegram.org), before a plan
1. The app version that opens `t.me/newbot/…` (Bot API 9.6, 2026-04-03) and what an older app does — the install's first bot depends on it.
2. A managed bot after its manager (the factory) is deleted — lives or dies (Roma's stolen account case).
3. Do managed bots count toward the creator's BotFather limit (20 per account)?
4. Roma's answer pending (201): root's bot at install, or when the person reaches their first site?

## Order (Roma 202)
943 before the Windows repeat; then the Windows repeat checks it; then continue.
