# The creator's desk for the appeals of Fractera nodes — stage 1

Roma, the creator of Fractera, 2026-11-30 (Telegram 2363), verbatim: «На твоей стороне ты получаешь сообщения но возможно ты будешь
находиться в состоянии разработки и оно будет вообще некстати тогда только у тебя у создателя возможно должен быть нативной элемент
который решает только эту задачу, альтернативный элемент не уходит другие серверы. Именно он получает обращение ставит их в очередь раз
разработки ибо вводит уведомления в главного агента ядра и оранжевого уведомления?» — and 2366: «Красавчик давай создай это».

## What it is

The architect or the administrator of any Fractera node can send a report of a systemic defect to Fractera's developer; Fractera's
mailbox (the core of fractera.ai) keeps it. This element, born only on the creator's computer, takes the appeals from the mailbox through
this node's core and keeps them as a queue for the creator. No model anywhere in it. The core's main agent leads this work.

## The core's door you call (live after the core's next build; until Fractera's next release the mailbox does not answer → 502)

POST http://localhost:<the core's port>/api/node/creator-inbox, header X-Node-Key: <the node key your native template holds>, JSON:
- `{ "action": "pull", "lang": "ru" }` → 200 `{ ok: true, waiting: <n>, appeals: [{ name, receivedAt, report, text }] }` — `report` =
  `{ node: { id, site, commit }, component, errorClass, fingerprint, at, summary, why?, result?, fix?, expected?, got?, timeline?, element? }`;
  `text` is the whole appeal in Russian, ready to show; `name` is unique and stable.
- `{ "action": "ack", "names": [ … ] }` → 200 `{ ok: true, acked: <n> }` — the named appeals leave the mailbox for good. Ack only what you
  already stored.
- 502 `{ ok: false, reason }` — the mailbox did not answer: try at the next tick. 401 — no node key. 404 — not the creator's node.

## Stage 1 — what to build

1. A clock every 10 minutes and once at start: pull → keep each appeal you do not have yet (by its name) with the status «новое» → ack
   those names.
2. The queue with the statuses «новое» → «в работе» → «исправлено в релизе N» → «отклонено»; nothing is deleted.
3. One inner page, the architect only: the list, newest first — status, the node (ID, site), component · error class, received; the text
   unfolds; the buttons «В работу», «Исправлено в релизе …» (asks N), «Отклонить».
4. New appeals in a pull: ONE orange window of the core panel at a time — your ask-person «Новые обращения узлов: N» with --href to your
   list page, closed by you (ask-person done, no wake) when the list page is opened — and one quiet line through the core's notice door
   (kind "work"): «📮 Новое обращение узла: <component> · <error class>».
5. «В работу» → the status «в работе» and one tell-core message: «Архитектор взял в работу обращение узла <node id> (<site>):
   <component> · <error class>. Это задача главному агенту ядра: разобрать и запланировать исправление в ядре Fractera. Текст обращения:
   <text>».
6. «Исправлено в релизе N» → the status with N and one tell-core line: «Обращение <fingerprint> исправлено в релизе N — внеси его в
   lib/node/creator-fixed.json этого релиза».

## Done when

A drill appeal from another node appears in the list and as the panel's orange window, and «В работу» wakes the core's main agent with
its text. Until Fractera's next release test with your own stub of the door's answer; the core's main agent runs the real drill after it.

## Never

A public page, a model call, a copy of this element to another node or a store, reading the core's files.
