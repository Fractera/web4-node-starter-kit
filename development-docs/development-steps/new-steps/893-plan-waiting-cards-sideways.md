# 893 (+ 882) — FINAL plan: a card is a window; two carousels; «Выполнить» from the phone (effort max, 2026-12-02 ~13:05)

Approved by Roma 2874 (12:57, verbatim): «Согласен пиши окончательный план по всем этим доработкам ставь его в работу усилим наш Telegram
приложение сегодня. Кстати говоря я все ещё не закончил тестирование путь покупки поэтому как только выполнил этот раз этап я возвращаюсь
тестирую покупки возможно это как-то будет также связано с обновлением уведомлений.»
Intakes: `893-waiting-cards-scroll-sideways-with-a-count.md` (2827), `882-telegram-notifications-become-interactive-flows.md` (2548).
Roma's words that shape it: 2849 «Выглядывающий край мне нужен»; 2860 «стандарт … всегда во всех случаях открытия диалога в окно внутри
которого я совершаю действия и если … успех … закрывают карточку»; 2864 «две карусели это нормально»; 2872 «!»-команды без компьютера.

## The standard
Every card has ONE main button named by its act; it opens the card's window (a Mini App screen with Telegram's Back button; a dialog in
the panel) with the full text and the act; only a success checked by the node or by the asking agent closes the card — a press alone
never does. A plain event (Cron) is a card of the second carousel «Уведомления»: its window shows the full text, «Понятно» closes it.

## Facts read in the code (2026-12-02) that the substeps rely on
- Close path: `lib/node/person-secret-save.ts` `closeAsk` — already refuses for `check claude:<id>` (833-6) and `market` (881-3, the
  store is asked); else `asks.done` + wakes the asker with `person-done`. An element closes its own card through the core door
  `{from, done}` (`app/api/node/person-asks/route.ts` l.61, not for env/openai/market) — its template `scripts/ask-person.mjs` already
  has `done <id>` — so the claimed model needs NO version gate for elements.
- Pult: `lib/node/tg-app/page.cjs` (plain HTML+JS, `post()`/`receiveEvent` bridge), state `lib/node/tg-app/state.ts` (l.341 asks, l.141 an
  element's own asks — text+at only), door `app/api/node/tg-app/route.ts` (`done`, `secret`). The custom `/tg` bridge already handles
  `back_button_pressed`.
- Cron: `lib/main-agent-cron/notice.ts` `sendNotice` (kinds reminder, memory, work, load, missed, account) → a Telegram message only;
  `data/node/notices.jsonl` keeps no words. `account` already has its Pult card (833-2); `load` asks a «да» the main agent carries out.
- Push (core.telegram.org/bots/webapps, read 12:50): «Like bots, Mini Apps support … delivering tailored push notifications to users» —
  the push IS the bot's message; `sendNotice` sends without `disable_notification`, so a push with sound already reaches a sleeping
  phone even with Telegram closed (unless the chat is muted). A Mini App has no push channel of its own.
- The «!» command: my releases with Roma's gh key are refused by Claude Code's auto-mode classifier (857, 868, 881) — his act. This
  session is spawned by the core (`server.js` → claude); the panel's «Терминал» `/ru/build/terminal` is this session (200 on the domain).
- Mockup `logs/893-mock/1-home.png … 4-notice.png` (sent 2867–2870).

## Decisions with their reasons
- Cron words are kept in the core (`data/node/notices.json`, outside git, last 50): it is what the core's bot already said to the person
  (also in Telegram and the main chat's diary); the schedule stays in the element's calendar — not an element's data moving in (2757).
- Kinds without a node check (copy, href, signin, plain) close by the ASKER's verdict: «Я выполнил — проверить» sets `claimedAt`, wakes
  the asker, the card shows «Проверяю…»; the asker checks by effect and runs `ask-person -- done <id>` or `-- again <id> "<why>"`.
  A second press re-wakes. A node check closes by itself: `--check tag:<custom|native>:<version>` (the tag on the template's GitHub).
- «Выполнить» runs ONLY a main agent's card naming `bash logs/<file>.sh [args]`; the file's content is shown in the window and its sha256
  is fixed at the card's birth (changed → refused); no `sudo`, nothing interactive; the press is Roma's — the Pult's Telegram signature
  of a FRESH launch (an hour). DEVIATION decided in 893-4: no run token and NO «Выполнить» in the panel — on this computer the panel opens
  without sign-in, so a press there cannot be told from a script; the token would add nothing over Telegram's signature; at the keyboard
  the terminal's «!» stays. An agent never presses it. Not a bypass of the classifier: the same human decision, moved from the keyboard to the phone.
- The purchase path (881) must keep working through all of it — Roma tests it right after this stage: the market card's window shows
  the order and «Я оплатил — проверить» with the same store check.

## Substeps (one result each, in this order)
| # | Result | Where |
|---|---|---|
| 893-1 | DONE c0dedeaf — the Pult's waiting cards in a sideways row, 85%, the count | `page.cjs` |
| 893-2 | DONE eeb76684 — the notices store: `sendNotice` keeps `{id, at, from, kind, text, seenAt}` (last 50; not `load`/`account`); `open()`, `seen(id)`; tests | `lib/node/notices.cjs`, `notice.ts`, `scripts/notices.test.mjs` |
| 893-3 | DONE 2092432a — the checked close: `claim(id)` / `again(id, why)` in the asks store; `closeAsk` claims the unchecked kinds instead of closing, wakes the asker with the verdict commands; `--check tag:…` verified by `git ls-remote`; the core's `ask-person -- again`; door `{from, again}` for elements; tests (a press never closes; done/again; tag present/absent) | `person-asks.cjs`, `person-secret-save.ts`, `app/api/node/person-asks`, `scripts/ask-person.mjs`, `scripts/person-asks.test.mjs` |
| 893-4 | DONE — «Выполнить»: a runnable card (`--run "bash logs/x.sh …"` → `run: {cmd, file, sha256}`), door action `run` / `runStatus` (the Pult only, a fresh signed launch), detached run → `logs/run-<id>.log`, output polled into the window, exit code, then the card's check; tests (changed file refused, sudo refused, an element's card refused) | `lib/node/person-run.cjs`, `app/api/node/tg-app/route.ts`, `app/api/node/person-asks`, tests |
| 893-5 | the Pult: two carousels; a card = kind · title · one line · ONE act button; the window screen with Back (key, admin, autostart, copy+run, href/signin, server-root «на компьютере», report, market, notice «Понятно», load «Усыпить»/«Не трогать», account «Войти»); `#ask=` / `#notice=` open a window directly | `page.cjs` + `page-window.cjs`, `words.cjs`, `state.ts`, `tg-app.test.mjs` |
| 893-6 | the chat: an ask's message and every notice get a `web_app` button «Открыть» → that window (an element's own bot → its `/tg`) | `person-asks-telegram.cjs`, `notice.ts` |
| 893-7 | the panel: the beacon's card — «Я выполнил — проверить», «Проверяю…», `again`, «Выполнить» with live output | `person-ask-card.client.tsx`, `person-ask.i18n` |
| 893-8 | the agents' side: `act-with-the-person` (core) + templates' `secret-form` / `ask-core` / `scripts/ask-person.mjs` — `--check`, `--run`, `again`; never close on a press | skills, both workshops |
| 893-9 | ONE core build (warn Roma), eyes on the real Pult; then the custom `/tg`: two carousels for its own asks and notices, the window `/tg/wait/<id>` (its key → the core's form by a fresh one-time entry; the rest — claim / «Понятно» through the core's doors with its own key); whole prebuilds of both templates; offer to dqtfc; Roma's release — custom v0.3.258 + native v0.1.95 — by «Выполнить» from his phone (the first live use) | the workshops, dqtfc |

## Proofs named in advance (two planes, a negative each)
- Unit: a notice leaves the carousel only by `seen`; a claimed card stays until `done` (negative: presses alone); `tag:` closes only with
  the tag; «Выполнить» refuses a changed file, `sudo`, an element's card, a missing token.
- Eyes at 390 px on the real Pult with real-shaped state: both carousels; every kind's window; a wrong key keeps the card with the reason.
- Live: a reminder in dqtfc's calendar at a minute → the push «⏰ … · Рома 2» with «Открыть» → the window → «Понятно» closes it; Roma
  presses «Выполнить» on the release card from the phone → the output in the window → the tag → the card closes by itself; his purchase
  test (881) passes after the build.

## Not in it
The purchase flow's new screens in Telegram (882's «рекомендации → корзина → оплата → активация») — its own step once Roma's purchase
test says what it needs; the root template (no `/tg`); a native element's Mini App (no list).
