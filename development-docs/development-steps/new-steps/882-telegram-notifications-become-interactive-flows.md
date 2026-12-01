# 882 — TZ: notifications in Telegram become interactive flows (the orchestrator's bot and every element's bot)

**Roma 2548 (2026-12-01 08:27 UTC), verbatim:** «Пока ещё что не готов я тебе расскажу на каком мы этапе: – не выдерживает никакой
критики уведомления в Telegram. Процесс покупки в Telegram требует дополнительного исследования, но сейчас ясно что уведомление создано
абсолютно неправильно они имеют только одну кнопку готово что в принципе уничтожает уведомления. А переход в режим интерактивности вообще
не существует. Например есть уведомления от MarketPlace начать процесс работы сначала с рекомендациями затем с корзиной затем с оплатой
затем с активацией невозможно а это отдельно техническое задание на переработку систему уведомлений Telegram Bot и в равной степени это
касается как Telegram бота оркестратора, также и элементов кастомных скорее всего и будет всегда крутится эта задача покупки и активации».

Status: recorded, NOT planned. Routed by `use-development-steps` §3 as C (a new step: Roma names it a separate TZ); 881 is not
interrupted. To plan in its own window at effort max, after 881's release.

What the plan must face (my notes, not decisions):
- Today a person's window goes to Telegram as one message without buttons (826, Roma 557: «Готово» lives in the Pult's «Ждёт вас»);
  Roma sees «only one button Готово» — find which message he means (the main bot, an element's bot, the Pult) before designing.
- An inline button reaches the node only while no agent session reads that bot (761-16b: a running session's channel takes the bot's
  updates) — an interactive flow needs a road that works while an agent runs.
- The law of the Mini App (CLAUDE.md §6, step 848): one person's remote, never a copy of a page; the flow recommendations → cart →
  payment → activation must decide what is a chat message, what a Mini App section and what the real page.
- The same for the orchestrator's bot and every element's bot (the template's agent-kit), so a template release rides with it.
