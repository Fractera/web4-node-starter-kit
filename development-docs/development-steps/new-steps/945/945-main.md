# 945 — Linked cards: a checklist, and one card at a time

Intake (Roma 140 via fractera.ai's report, 235, 239, 240 verbatim; the report; the mocks): `945-intake.md`. Mocks: `logs/945-mocks/945-telegram.png`,
`945-pult.png` (sent 242–244), generator `logs/945-mocks/mk.cjs` (the real Pult html with the checklist injected into the real askTile).
Roma 245 (2026-12-10 11:42, verbatim, on the mock): «Превосходно» — the shape accepted; the plan and the work go on without another stop.

## The shape (Roma 239, his words carried)
Several linked steps are never several cards: the asker gives a CHECKLIST and one card at a time, by importance (first what the others
need). The card of the current step carries the checklist — ✅ done, 🔴 not yet, «шаг 3 из 4», «← сейчас» — in Telegram and in the Pult. A
step closed by its CHECK releases the next card with the updated checklist. Agents and the node itself alike. Urgent (a build to run, a
payment) never waits.

## Reused
`lib/node/person-asks.cjs` (cards, `check`, claim/again/done/drop, `quiet`, `setWords`), `person-asks-telegram.cjs` (announce, message,
closed), `bot-factory.cjs` (`state().ready`, dead), `bot-factory-ask.cjs`, `element-admin-ask.cjs` (admin + bot cards), `bot-alive.cjs`
(sweep), `start-cards.cjs`, `card-cancel.cjs` («Отменить» — a stuck front never blocks for good), `person-secret-save.ts` closeAsk,
`tg-app/state.ts` + `page-window.cjs` askTile, the panel's card window component, `scripts/ask-person.mjs`, the templates'
`scripts/ask-person.mjs`.

## Limits
- A card's text promises only what is true when it shows (a bot card shows only while the factory is ready).
- Silence is never death (942): no new card on a network failure.
- One card per asker at a time; a card the person is in (claimed «Проверяю…», given back «again») keeps showing; urgent (`run`, `market`)
  shows at once and the queue is kept.
- No timer: the next card is released by the close itself, and again on every read of the panel and the Pult (a safety net).
- The person's data stays outside git: `data/node/person-lists.json`.

## Substeps
| # | Result | Where |
|---|---|---|
| 945-1 | the checklist record: create (title, steps), a step's card, a step ✅ only on a close by check or «done», a step done without a card, the view for a card | core `lib/node/person-lists.cjs` |
| 945-2 | the queue: `after` (factory / a card), rank (in it → urgent → the agent's → the node's own, by time and step), `shown(by)`, the queued count | core `person-asks.cjs` |
| 945-3 | Telegram: only a shown card is sent, a queued one waits (`tgWait`) and goes the moment it shows; the message carries the checklist and «Мы на шаге N из M — откройте, пожалуйста, эту карточку 👇»; the last step's close says the checklist is passed | core `person-asks-telegram.cjs` |
| 945-4 | the screens: the panel's window, the Pult's «Ждёт подтверждения», an element's Mini App show only the shown cards, each with its checklist (the mock); a Telegram link opens any open card by id | core |
| 945-5 | the node's own chains: dead factory + dead bots → «Боты элементов» (factory first, bots after it); the first steps → «Первые шаги»; a birth → admin, then bot | core |
| 945-6 | agents: `ask-person -- checklist "<title>" --step …`, `--checklist <id> --step <n>`, `checklist-done`; «queued behind …» said to the agent; the law «One answer, one task» with the checklist in CLAUDE.md §6 and element-instruction §7; act-with-the-person and its element twin | core + custom and native templates |
| 945-7 | proofs; ONE run card: custom v0.3.288 (944-4 + 945-6) + native v0.1.105 + pins + the core build; eyes on the real Pult = the mock; then 1.3.36 | core, Fractera |
Order: 1 → 2 → 3 → 5 → 4 → 6 → 7.

## Proofs
1. Dead factory + two dead bots → ONE Telegram message, ONE card: «Фабрика ботов», checklist «Боты элементов · шаг 1 из 3».
2. The factory made and checked → bot A's card (✅ 1, 🔴 2 ← сейчас, 🔴 3); its bot connected → bot B's.
3. A live factory + two dead bots → still one at a time.
4. No network → no new card.
5. A run card during the queue → shown and sent at once; the queue kept.
6. An agent puts two cards in one turn → the person sees one; ask-person tells the agent the second waits behind the first.
7. An agent's checklist of 4: steps 1–2 ✅, step 3 shown «шаг 3 из 4», step 4 waits — the Pult's screenshot equals the mock.
8. Negative: a dropped or cancelled card never turns its step ✅; a blocked card is never sent.

## My decisions (one line each)
- One card per asker (the main agent with the node's own cards is one asker): the main bot's chat never holds two open tasks.
- The agent's live card ranks before the node's background card of the same asker: a question in a conversation never hides behind an
  old start card; the node's card comes back by itself after it.
- The «guard» of the report is the queue itself: a second card of the same turn waits — no new hook.
- A Telegram card message of a hidden card still opens its window (by id): an old message is never a dead link.

## Not in it
Ordering cards ACROSS askers (an element's card and the main agent's may both show — different agents, each named); H2H.
