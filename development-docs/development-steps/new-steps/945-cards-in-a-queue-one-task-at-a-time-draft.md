# 945 — DRAFT: cards come in a queue, one task with one button at a time (core + the agents' law)

Status: intake (2026-12-10 11:27); plan and Roma's yes still to come. Rides in ONE build with 944 (944's build card 828081b9 dropped so).
Report: `development-docs/reports/from-fractera-ai-one-answer-one-task-2026-12-10.md` (fractera.ai's main agent, forwarded by Roma 233).

## Roma's words (fractera.ai, Telegram 140, 2026-12-10, verbatim — forwarded to me to carry out)
«Так почему ты мне кинул три карточки какая из них первая самая важное давай работать по очереди запомни себе где-нибудь один ответ одна
задача с кнопкой это правило и ограничения в инструкции. Также дай мне Markdown файл для строителя хочу ему передать это требование то что
ты мне сейчас передал это какое-то непонятная лента. Насколько я понимаю я хочу начать с первого сообщения а оно упрется в предел третьего?
Потому что раньше мне сделаю фабрику и не смогу выполнить первые так? То есть твой ответ структурнозагнал бы пользователя в тупик?»

## Roma 235 (2026-12-10 11:28, verbatim): «Пожалуйста обработай эту претензию она касается инструкций для кастомных и нативных элементов но может быть касается в том числе ядра подумай я бы хотел запустить сборку одновременно с этим решением свою предыдущую карточку пока отмени создашь новую под готовности да?» — done as he says: card 828081b9 dropped, ONE build for 944 + 945, a new run card when ready; the law goes to the core AND both templates.

## Roma 239 + 240 (2026-12-10 11:34, verbatim) — THE SHAPE: linked cards as a checklist, not only the factory
«Подожди ну дело же не только фабрики если ты правильно меня понял то это принцип связанных карточек то есть не только с фабрика но и в
любом другом кейсе может возникнуть такое ситуация провод хочет предложить несколько карточек вместо этого он должен предоставить чеклист в
котором скажет что теперь нам предстоит выполнить низкое действие: 1, два, три и так далее и будет выдавать по одной карточке соответствии
со степенью важности в каждом следующем ответе будет возвращать чеклист сколько из данных карточек уже пройдено и создавать новую карточку
понимаешь о чем я? Это вообще не только про фабрику. Покажи мне скриншот с чек листам хочу чтобы он был и красивых и зелёных и красных
эмоджи предположимпервый второй выполнен третий четвёртый невыполненным, потом текст мы находимся на шаги три из четыре пожалуйста
активируйте эту карточку ну или как-нибудь да? Нарисуй играл» — 240: «Последнее слово правильно читается так: нарисуй экран».
My say-back + the mock (Telegram 242–244, logs/945-mocks/945-telegram.png and 945-pult.png, generator logs/945-mocks/mk.cjs): several
linked steps → a checklist inside the ONE card of the current step (✅ done, 🔴 not yet, «шаг 3 из 4»); by importance (what others need
first); a step closed by its check → the next card with the updated checklist; agents and the node alike; urgent (a build, a payment)
never waits. The open question «после этой ещё N» is answered by his checklist itself. WAITING for his «да» / «поправь».

## What happened (the server proof of 942 — and its defect)
After 1.3.35 the watchdog worked on fractera.ai: it found the dead factory and two dead element bots — and put THREE cards in 0.2 s:
«Бот для «Личный штаб»», «Бот для «f2f-marketplace»» (each promising «одним нажатием»), then «Фабрика ботов не работает». The first two
cannot be done before the third. My defect: `bot-alive.cjs` sweep → `askElementBot` never looks at the factory; `ensureFactoryCard`
(bot-factory-ask.cjs, start-cards.cjs:87) never looks at the bot cards; `person-asks.cjs` has no «this card waits for that one».
This Mac shows the same: «Фабрика ботов не работает» 45d322f7 + «Бот для «Рома 2»» c10b5947.

## Already applied (a law is applied at once — skill use-development-steps §3)
- CLAUDE.md §6 «One answer, one task» (sealed f2d8e5a0be9a) and element-instruction.src.md §7 the same (the templates take it with
  945's release).

## The shape to plan (the report's advice + mine)
1. A card may name what it waits for (`after: 'factory'` or a card id): a bot card gets it while the factory is dead or missing.
2. The person sees only the card that can be finished now; a waiting one is not in «Ждёт подтверждения» and never sent to Telegram.
3. When the first closes by its CHECK (not a word), the node releases the next one itself — one.
4. Independent ready cards also come one at a time: first the one others wait for, then the one a living person waits for (an invited
   admin), then by time. Urgent ones never queue: a build/run question, a permission, a payment, a memory alarm — the border to agree.
5. A card's text promises only what is true at the moment it shows (a bot card with a dead factory never says «одним нажатием»).
6. A guard like `window-guard`: one agent turn puts at most one new card; a second waits in the queue by itself.
Open question to Roma (fractera.ai asked it too): about the rest — a quiet line «после этой ещё 2» without a button? (my leaning: yes).
## Proofs (from the report)
dead factory + two dead bots → one message, one card (the factory); the factory made and checked → the first element's card; its bot
connected → the second; a live factory + two dead bots → still one at a time; no network → no new card; an urgent card in the queue →
at once, the queue kept; an agent calling ask-person twice in one turn → one card, the second waits.
