# 878 — appeals of the nodes reach the creator: a confirmation for the sender, a queue at the creator (plan, waits for Roma's yes)

## Roma's words (Telegram 2363, 2026-11-30 13:47 UTC, verbatim)

«Я вообще не понял тогда что ты сделал это какая-то чушь собачья … вот что нужно:
– хоть диалоговом окне ты администратор отправляет проблему или архитектор. Дальше процесс индикатор загрузки ожидания ответа затем
подтверждение сервер создателя получил ваше обращение спасибо за обращение окно закрывается.
– На твоей стороне ты получаешь сообщения но возможно ты будешь находиться в состоянии разработки и оно будет вообще некстати тогда только у
тебя у создателя возможно должен быть нативной элемент который решает только эту задачу, альтернативный элемент не уходит другие серверы.
Именно он получает обращение ставит их в очередь раз разработки ибо вводит уведомления в главного агента ядра и оранжевого уведомления?
Прежде всего ответь как ты понял моё обращение … Потом под дверь не практическому анализу плюсы и минусы этого решения затем построй план и
уже в рамках одного обновления все это реализуй.»

## What 877 left wrong (why he is angry)

877 made the reports land in Roma's Telegram chat with fractera.ai's bot — a dead end for the work: the creator never sees them, nothing
queues them, and the sender gets only a toast «Отправлено» with no answer from the other side. Roma's «устной форме» (2316) was read by me
as «the chat is enough»; it is not what he wants.

## The shape (Roma's design, with the facts that make it work)

1. **The sender** (the node's architect or its administrator) — in the report's modal: «Отправить» → a spinner «Отправляю…» inside the
   modal → «✓ Сервер создателя получил ваше обращение. Спасибо за обращение!» → the modal closes by itself; a failure stays in the modal
   with its reason and «Повторить», the report stays in the node's queue.
2. **The mailbox — fractera.ai's core** (always on; the Mac is not): the door `/api/creator/report` keeps every accepted report in its
   queue and answers 202 — that answer IS «received». No Telegram forward any more.
3. **The creator's desk — a native element on the Mac only** («Обращения узлов»; born here, never in Fractera's registry pins, so no other
   server gets it — the Mac's registry entries are never committed): its clock asks the Mac's core to pull the mailbox (the core signs with
   the creator node's key — an element never holds a core key); it queues each appeal: новое → в работе → исправлено в релизе N /
   отклонено; its page lists them. A new appeal: an orange window in the core panel («Новые обращения узлов: N — Открыть») and one quiet
   line in the main chat (the notice door, no model) — the main agent is NOT pulled out of its work; «В работу» on an appeal hands it to
   the main agent as a task.
4. **The closed loop:** «исправлено в релизе N» → `lib/node/creator-fixed.json` in that release (exists, 855) → the sending node sees its
   report closed after «Обновить».

## Pros and cons (the practical analysis)

| For | Against / the cost |
|---|---|
| The sender sees a real answer from the other side, not a toast | «Received» means fractera.ai's mailbox took it, not that the creator read it — the words must say exactly that |
| Nothing is lost while the Mac sleeps: fractera.ai holds it | Two hops (node → fractera.ai → Mac); the Mac sees new appeals only when it is on |
| The creator is not interrupted mid-development: a queue, an orange window, a quiet line; work starts by «В работу» | One more process on the Mac (~100–150 MB) |
| By the core's law a recurring job lives in an element, never in the main agent (§6) | A new element costs its agent's tokens to build — kept minimal: a queue, a list page, a clock, no model |
| Creator-only code stays off every server; the mailbox in the core is inert elsewhere (404) | fractera.ai must know the creator's public key once — one line Roma forwards (a public key, no secret) |
| The loop closes by the existing creator-fixed.json | An element administrator on a server (its own panel, no core windows) is not in this update — his element's agent can only tell the main agent |

## Substeps — one update (Fractera 1.3.3) + the Mac's element

| # | What | Who | Done when |
|---|---|---|---|
| 878-1 | The sender's modal: spinner → «✓ Сервер создателя получил…» → closes; failure stays with «Повторить»; the door for the architect and the node's admin | me (core) | eyes on the three states (a stub door: 202, 502); test: send once, a sent one never again |
| 878-2 | The mailbox on fractera.ai: keep accepted reports in a queue, 202 = received; no Telegram forward; `creator -- inbox creator <public key>` pins the creator; a signed pull `GET /api/creator/inbox` and `POST …/ack` for that key only | me (core) | test: a forged or other key → 401; pull returns the new ones once; ack removes them |
| 878-3 | The Mac core's door `POST /api/node/creator-inbox/pull` (owner node only, node key): signs, pulls, acks, returns appeals | me (core) | test on two scratch nodes |
| 878-4 | The element «Обращения узлов» (native, born on the Mac): clock → pull → queue with statuses → list page → orange window + quiet line → «В работу» → a task to the main agent | its own agent, my task (create-element) | a drill from aifa.dev appears in its list and the panel's window; «В работу» wakes me |
| 878-5 | Release 1.3.3, servers, fractera.ai pins the creator key, the drill end to end | Roma's presses, my checks | the sender's «получил», the appeal in the Mac's list |
