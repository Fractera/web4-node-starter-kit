# 893 (+ 882) — plan: a card is a window; two carousels — «Ждёт подтверждения» and «Уведомления» (effort max, 2026-12-02 ~12:55)

Intakes: `893-waiting-cards-scroll-sideways-with-a-count.md` (Roma 2827), `882-telegram-notifications-become-interactive-flows.md`
(Roma 2548). Roma's words that shape this plan (verbatim, Telegram):
- 2849: «Выглядывающий край мне нужен это хорошо».
- 2860: «должно быть кнопка которой вызывает то самое приложение в котором я ввожу ключи и именно там в случае успешного повторяю только
  успешного ввода ключа внутри этого окна я закрываю кнопку и карточка исчезает … стандарт к которому мы должны прийти с карточками это
  всегда во всех случаях открытия диалога в окно внутри которого я совершаю действия и если если совершаются успехов это приложение
  закрывают карточку».
- 2864: «в ленте надо показать уведомления с иконкой часики и так далее но оно прокрути и уйдёт вверх раньше чем пользу отреагирует. При
  этом приложении мы можем в любой момент вернуться к уведомлении и возможно это даже лучше будет другая карусель две карусели это
  нормально».

## The standard (one sentence)
Every card has ONE main button named by its act; it opens the card's window (the Mini App screen in Telegram, the dialog in the panel)
with the full text and the act itself; only a SUCCESS the node or the asking agent has checked closes the card — never a bare press. A
plain event (Cron) is a card of the second carousel: its window shows the full text, «Понятно» closes it.

## What reading the code found (2026-12-02, effort max)
- Cards today (`lib/node/tg-app/page.cjs` askCard; panel `components/architect/person-ask-card.client.tsx`): key (env/openai) — a field +
  «Сохранить» inside the card, closes only on a successful save; element-admin — e-mail + password inside; autostart — the button does
  the act ✓; report — its own modal ✓ (panel); server-root in the Pult — text only, no button; copy / href / signin / plain — «Готово» by
  a press, nothing checked, except `check claude:<id>` (833-6) and `market` (881-3), which `closeAsk` verifies.
- The custom template's `/tg` «Ждёт вас» — bare text, no button, no close (`state.ts` l.141 passes only `text`, `at`).
- Cron and cards are two separate rails: every clock event (element clocks via `/api/node/notice`, the core's calendar `runner.ts`,
  deep-memory reminders, `missed`, `load`, `account`, `work`) is only a Telegram message (`lib/main-agent-cron/notice.ts`, no button);
  no card anywhere; `data/node/notices.jsonl` keeps no words.
- `load` (a proposal to put an element to sleep) and `account` (an agent without a Claude account) are not plain events — they ask for an
  act. `account` already has a waiting card in the Pult (833-2, `claude === 'none'`); `load` has none.
- 882's note holds: an inline CALLBACK button never reaches the node while an agent session reads that bot; a `web_app` button opens the
  node's https page directly and works always (the key form proves it since 768-4).
- Mockup (rendered with the Pult's own styles, 390 px): `logs/893-mock/1-home.png`, `2-key.png`, `3-command.png`, `4-notice.png`.

## A decision with its reason
The words of a Cron event are kept in the core (`data/node/notices.json`, outside git, last 50): a notice is a message the CORE's bot
already sent to the person — the same words are in Telegram and in the main chat's diary. The element's calendar stays the only source of
the schedule; the core keeps only what it said, so the Mini App can return to it (Roma 2864). Not an element's data moving into the core
(the 2757 lesson) — said to Roma in the plan's summary.

## Substeps
| # | Result | Where |
|---|---|---|
| 893-1 | DONE c0dedeaf — the Pult's waiting cards in one sideways row, 85%, the count | `page.cjs` |
| 893-2 | the notices store: `sendNotice` also keeps `{id, at, from, kind, text, seenAt}` (last 50); `open()`, `seen(id)`; `load` and `account` are NOT stored as notices (they are acts — below); tests | `lib/node/notices.cjs`, `lib/main-agent-cron/notice.ts`, `scripts/notices.test.mjs` |
| 893-3 | the ask's checked close: kinds without a node check (copy, href, signin, plain) get «Я выполнил — проверить» → `claimedAt`, the card shows «Проверяю…», the asker is woken as now; it closes only by the asker's `ask-person -- done <id>` after its check, or returns with `ask-person -- again <id> "<what is wrong>"` (shown in the window); a closed set of node checks grows by one — `--check tag:<custom\|native>:<version>` (the tag on the template's GitHub) for my template releases | `lib/node/person-asks.cjs`, `app/api/node/person-asks`, `app/api/node/tg-app/route.ts`, `scripts/ask-person.mjs`, tests |
| 893-4 | the Pult: two carousels (asks; unseen notices, newest first); a card = kind line · title · one line · ONE button named by the act (Ввести ключ / Открыть / Включить / Создать администратора / Открыть оплату); the card's window — a screen with Telegram's Back button: the full text, the act (as in the mockup), «Подробнее», «Почему это безопасно» for a key (the five facts); success → back home, the card gone; `#ask=<id>` / `#notice=<id>` open a window directly; `load` → an action card «Усыпить» / «Не трогать» (success = the power state changed) | `lib/node/tg-app/page.cjs` (+ `page-window.cjs` so no file grows past its limit), `words.cjs`, `state.ts`, `scripts/tg-app.test.mjs` |
| 893-5 | the chat: an ask's Telegram message and every Cron notice get a `web_app` button «Открыть» → the Pult at that window (an element with its own bot → its `/tg` window); without an https address — no button, as today | `lib/node/person-asks-telegram.cjs`, `lib/main-agent-cron/notice.ts` |
| 893-6 | the panel: «Готово» of unchecked kinds → «Я выполнил — проверить», the «Проверяю…» state and the `again` words; the rest as is | `components/architect/person-ask-card.client.tsx`, `person-ask.i18n` |
| 893-7 | the agents: skill `act-with-the-person` (core) and the templates' `secret-form` / `ask-core` / `scripts/ask-person.mjs` — after «person-done» check by effect, then `done` or `again`; never close on a press | skills, both workshops |
| 893-8 | ONE core build (Roma's yes), then the custom template's `/tg`: the same two carousels for its own asks and notices (`from === id`) and the window screen `/tg/wait/<id>` (its own key → the core's secure form by a fresh one-time entry; the rest → «Я выполнил — проверить» / «Понятно» through the core's doors with the element's own key, only for its own cards); whole prebuild; `offer` to dqtfc; Roma's script → custom v0.3.258 | the custom workshop, dqtfc |

## Proofs named in advance (two planes, a negative each)
- 893-2/3 unit: a notice is kept with its words and leaves the carousel only by `seen`; a claimed ask stays open until `done` (negative:
  the person's press alone never closes it); `--check tag:` closes only when the tag exists (negative: a missing tag keeps it).
- 893-4/6 eyes at 390 px on the real page with real-shaped state: both carousels, each card kind's window, success → the card gone,
  a wrong key → the card stays with the reason (negative).
- Live: a reminder in dqtfc's calendar at a minute → the chat «⏰ … · Рома 2» with «Открыть» → the Pult's «Уведомления» → «Понятно»
  closes it; my template card with `--check tag:` closes by itself after Roma's run; Roma's OpenAI key through its window when he wants
  (his act).

## Not in it
The marketplace's purchase flow inside Telegram (882's «рекомендации → корзина → оплата → активация») — its own step after this one; the
root template (no `/tg`); a native element's Mini App (no waiting list).
