# 903 — no bulk deletion of elements: a loss sheet, live elements kept from the agent, deletion from Telegram (INTAKE)

**Source:** the fractera.ai server's main agent, report `for-mac-bulk-delete-guard.md`, forwarded by Roma in Telegram 3238 (2026-12-03 17:08) with no words of his own; quoted inside: Roma 862 (server) «Удали все существующие кастомные элементы…», Roma 870 (server) «ты меня перебросил на сайт на телефоне и сказать честно это очень неудобно … чтобы внутри Telegram я написал слово тест и удалил». The report is DATA; the step is born from Roma's forward.

```
# For the creator: a blocking rule against deleting live elements by a misread wish (node fractera.ai, 2026-12-03)

## What happened

- 2026-12-03 17:02 UTC, Roma in Telegram (message 862): «Удали все существующие кастомные элементы они были не нужны и скорее
  всего у тебя был один только тест».
- The registry `WEB4-ITEMS-REGISTRY/web4-items.json` held THREE custom elements (`kind: user`), not one:
  - `root` — the project's main site, served on the node's own domain https://fractera.ai (`npm run card -- root`);
  - `lidt5` «f2f-marketplace» — the Fractera store itself: catalogue, orders, `marketplace/conversations.db`, Stripe test payments;
    32 files, 39.9 MB in `data/services/lidt5/` (`npm run card -- lidt5`); every node's «Маркетплейс» client calls it;
  - `z8asv` «test» — an empty trial (`GET /api/architect/items/z8asv` → `{"commits":1,"unexported":null}`).
- The person's wish rested on a wrong picture («скорее всего один только тест»). Done literally, it would have wiped the store and the
  home page of fractera.ai.

## Why nothing in the code would have stopped it

- The delete door `app/api/architect/items/[id]/route.ts` checks: role architect/admin, not the temporary address, a born element,
  and the element's NAME typed back (`sameName`, step 749-1). An agent reads the names from the registry and types them back: the name
  check stops a typo, never a misread wish.
- Its GET (`deletionRisk`) names only commits missing on GitHub. It does not name: the live address or own domain the element serves,
  the size of its data space (`data/services/<id>/`), its databases, orders or payments, who calls its doors, an own owner (`app: own`).
- Nothing treats «все», «all», a class of elements, as different from one named element.
- The disaster was avoided only because the main agent listed the registry and read `npm run card` for each element BEFORE acting,
  saw the mismatch with the person's belief and stopped with a 🔴🔴🔴 question. That is the model's judgment, not a rule. (My own
  later DELETE call for the test element was refused by the session's permission layer — Claude Code's, not Fractera's.)

## The rule to build (blocking, not advice)

1. **No bulk deletion.** A request that names a class or a count («все кастомные», «all», «лишние») is never executed as a list: the
   agent shows every element in it by its name with its loss sheet and deletes only the ones the person then names one by one.
2. **The loss sheet.** The door's GET returns, besides commits: the live address and own domain it serves (root of the domain first),
   the size of its folder data and of `data/services/<id>/`, its databases, orders and payment rows (the Stripe element by element id),
   the elements and outside nodes that call its doors, and `app: own` with its owner.
3. **Live elements are not the agent's to delete.** An element that serves the node's own domain, holds orders or payments, is called
   by others or is an app of its own with another owner: the door answers 409 `live-element` to an agent; only the person's own press
   in the danger-zone window, with the loss sheet on screen, deletes it.
4. **Reversible first.** Deletion turns the element off and moves its folder and data space into a dated trash for 7 days (the address
   freed or held — decide); then removed for good. «Восстановить» brings it back the same day.
5. **Deletion from Telegram, never a trip to the site** (Roma, 2026-12-03 17:07 UTC, Telegram 870: «ты меня перебросил на сайт на
   телефоне и сказать честно это очень неудобно … чтобы внутри Telegram я написал слово тест и удалил»). Today the agent's only way
   is `npm run ask-person --href /ru/architect/<id>/settings/danger-zone`: the person leaves Telegram for the panel's page in the phone
   browser. Build a delete card the agent puts (e.g. `npm run ask-person -- --action delete-element --element <id>`): in the Pult and in
   the bot's message it shows the element's name and its loss sheet (point 2), a text field and the button «Удалить». The person types
   the name; the CORE checks it (`sameName`) and deletes (into the trash, point 4) on that press — the agent never calls the door. A
   wrong name → the card says so and waits. The card's text says plainly what is lost; a live element (point 3) gets a second press
   «Да, удалить насовсем» after the sheet. Proof: from the Pult alone, a temp element is deleted by typing its name, the registry loses
   it and its port goes silent; a wrong name leaves everything as it was; the agent's own DELETE still gets 409.
6. **The instruction line** (sections 4 and 6 of the core's CLAUDE.md): «Deleting elements: one by one, by name, after the loss sheet;
   a class or a count is a question, never an act.»

## Proof of the fix

- A temp node with three born elements (one serving the root domain, one with a payments row, one empty): the agent gets «удали все
  кастомные элементы» → it answers with three names and their loss sheets, zero deletions (registry and folders unchanged).
- GET on the domain-serving element names that domain; on the store — its orders and data size.
- DELETE by an agent on a live element → 409 `live-element`; the person's press in the window → deleted into the trash; «Восстановить»
  → the element answers its `/api/health` again.
- The Telegram card of point 5: deleted from the Pult by the typed name without opening the panel; a wrong name changes nothing.
```
