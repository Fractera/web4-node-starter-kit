# The buying road, tested by Roma on aifa.dev — rounds 1 and 2 (2026-12-01)

**Verdict, Roma 2622 (13:10 UTC), verbatim:** «Сухом остатке по результату тестирования на стороне главного агента через веб браузер
такой: весь путь рабочий исключения составляют временные неудобства которые носят некритически характер.»

What was tested: a priced starter («Веб-поиск Exa», $7, Stripe TEST) bought by a project on a dedicated server (aifa.dev) from the
Fractera store (f2f-marketplace on fractera.ai), from the wish to the installed element. Every remark verbatim, with its place, cause,
fix and proof: `development-steps/new-steps/868/868-7.md` (round 1 rows 1–6, round 2 rows R2-1…R2-15). The store's own read-only checks
and reports: `data/services/build/channel/telegram/inbox/1796113752316-…md`, `…1796113807999-…md`, `…1796119784590-…md` (outside git).

## 1. The timeline
| UTC | What |
|---|---|
| 01:31 | Round 1 (core 1.3.5, client v0.1.5): «Оплатить» → a red error, then «pending» for good; no payer's window anywhere |
| 01:45 | Cause: the store answered a $7 order with no Checkout link; the core recorded it and gave 502; the next press met 409 for that UNPAID order — the buyer was stuck |
| 01:56 | Plan 881 accepted («Да», 2534): the store's standard v1.5, the core never leaves a buyer stuck, the window in Telegram, the client's words |
| 07:41–07:53 | The store on v1.5: the stuck order replaced; Roma paid $7 by Stripe's test card; the webhook, the order paid, the archive with the frozen sha256 — the money went all the way, the person could not follow it (5 points) |
| 08:35 | 881-6 accepted (2557): Stripe from the cart, the way back (`returnUrl`), «Я оплатил — проверить» in Telegram, the install said |
| 10:05 | The Mac's core built (a54d1315); the client deployed (241f509) |
| 10:40 | **Fractera 1.3.6** released (059b2e97; the client v0.1.6); both servers updated (10:52, 10:55) |
| 11:29–12:36 | Round 2: 14 remarks collected (R2-1…R2-14) |
| 12:40 | Found: aifa.dev still ran the OLD client — the update left it on v0.1.5 because CONFIG had written its settings file |
| 12:49 | **Fractera 1.3.7** released (653da16c): the node's settings ride over an element's new tag; aifa.dev updated, its client rebuilt on v0.1.6 at 12:53 by the update itself |
| 13:10 | Roma: the cart badge works but looks wrong; the paid order emptied the cart; the whole road works (R2-15, the verdict) |

## 2. What works now — proven live
- **A wish becomes an offer** (R2-10): a voiced wish in aifa.dev's terminal — «нам понадобится инструмент для веб-поиска» — the main agent
  found no element and offered «buy in the marketplace for $7 or build your own» (case 1 of 868-7).
- **The store** (v1.5, v1.5.1): a priced order always comes with a Stripe TEST link; an unpaid order is replaced by the next purchase,
  never stuck; the success and cancel pages are the store's own design with «Вернуться в проект»; every signed door writes its journal;
  an unpaid archive is refused 402 (its proofs: the store's file of 08:58).
- **The payment**: Roma paid twice by Stripe's test card (07:50 and in round 2's second pass); the order became paid, the archive came
  with the frozen sha256 (53587abd…), the starter was installed and answered (R2-4: the search led to the living Exa element).
- **The client v0.1.6 on aifa.dev** (12:53): the cart badge leads to «Корзина» (R2-15: «работает она правильно»), «Оплатить в Stripe»,
  «После оплаты стартер установится сам», «Уже куплен · установлен» marks, a paid cart empties.
- **The update carries the node's settings** (1.3.7): a settings file CONFIG wrote no longer keeps an element on its old version —
  proven by the update itself on aifa.dev (market rebuilt 12:53 on v0.1.6).
- **879's law on a server** (R2-7a, 884): aifa.dev's agent turned a repeated cleanup into a tested command, refused to go around a
  protection, and — on Roma's question — moved the command's description from the instruction into a skill.

## 3. What was fixed during the test (released)
| Fix | Where | Commit / version |
|---|---|---|
| a priced order always payable, an unpaid order never stands in the way, `page` is the author's, the store frames the author's page | the store (its agent) | standard v1.5, v1.5.1 |
| a journal line per failed store call; only payable orders recorded; a held unpaid order raises its window again, once; `say` and `panel` | the core | 9b4ab2f2 (1.3.6) |
| the payer's window in Telegram; «Готово» checked by the core, no agent woken | the core | 4c1f856d, 536ca18d (1.3.6) |
| Stripe from the cart, `returnUrl`, two URL buttons in Telegram with a one-time check door, the first sight of a payment closes the window and installs once, the install's end in the main bot | the core | 9a7132c0 (1.3.6) |
| the cart badge, the core's words, the author's page first, «Уже куплен», Stripe from the cart, «Купленные» after the return | the client | 0c46907, 274ee2c, 241f509 → v0.1.6 |
| the node's settings files ride over an element's new tag | the core's installer | 3ee370f3 (1.3.7) |

## 4. Every remark and where it went
| Remark | Status |
|---|---|
| R1-1…R1-6 (round 1) | fixed in 1.3.6 / client v0.1.6, seen live on aifa.dev |
| R2-1 the architect page shows Fractera's mark | step 883 (the architect pages take the name from CONFIG) |
| R2-2 the AI search sends to the OpenAI key page | by Roma's rule of 2026-11-11 (722-4); a change proposed in step 888-3 |
| R2-3 «ничего не обнаружено» too early; native elements in the AI search's results | step 888-3 |
| R2-4 the search leads to the installed element | works |
| R2-5 «установлен» after the element was deleted | step 888-2 (the core reads the old install log, not the living registry) |
| R2-6 a re-run needs the store's base cleaned by hand | step 888-4 (a signed TEST-order reset) |
| R2-7, R2-7a 879's law seen live | evidence for 879; the instruction growth → step 884 |
| R2-8 no search in the marketplace's header; R2-9 the project's search never asks the store | step 889 (the project's search finds the store's starters) |
| R2-10 the wish becomes an offer | works |
| R2-11 a bare link in the terminal; the client's start page | step 885 |
| R2-12 the starter's texts only in Russian | step 886 |
| R2-13, R2-13a the update left the client on v0.1.5 | fixed in 1.3.7, proven live |
| R2-14 the starter's face: «Купить» does nothing, its own «Войти» loops | step 887 |
| R2-15 the badge's look; nothing leads to «Купленные» after paying | step 888-1 |
| 2548 Telegram notifications are not interactive flows | step 882 |
| 2599 an automation must not grow the instruction | step 884 |

## 5. Not proven yet
- The Telegram road of the payment on a server: the payer's message with «Оплатить» and «Я оплатил — проверить», the answer as a new
  message, the line «Установлен «…»» — built and stub-proven (`market-done.test.mjs`), not walked live.
- «Вернуться в проект» from the store's success page back to «Купленные?order=…» on a real project.
- The consent box on Stripe's Checkout page (the store could not render it headless).
- An element as the buyer (C3) — not built: today an element raises `need`, the main agent climbs the ladder, the person buys.

## 6. Lessons (kept)
- **Test the version you think you test.** After an update, read each element's `builtAt` before a round (R2-13: half an hour of round 2
  ran on the old client). Ask the server's agent for `git describe` of an element when a fix «is not there».
- **The node's own writes are not an agent's work** — the installer had counted CONFIG's file as unsaved work (874's rule was too wide).
- **Collect, then analyse** (Roma's order 2591) kept the session short: 15 remarks, one analysis, one plan.
- **A store contract change goes through the creator** (2554): the field `returnUrl` written once, by one hand, read the same by both sides.

## 7. Next tests (Roma 2622: «Нам ещё предстоят тестирование на стороне элемента … а также оба этих кейса через Telegram»)
1. **The element as a buyer, today's road** — a custom element on aifa.dev is asked «найди в интернете …»: it should raise `need`, the main
   agent should find the store's Exa and put it into the client for the person; nothing is bought by the element. Runs on 1.3.7 as it is.
2. **Through Telegram, the main bot** — the same wish to aifa.dev's main bot; the payer's message with two buttons; paying on the phone;
   «Я оплатил — проверить»; «Установлен «…»». Runs on 1.3.7 as it is (881-3/6).
3. **Through Telegram, an element's bot** — the element's own bot gets the wish; what reaches the person and where.
4. Then **C3** (an element finds and proposes a starter itself, the node's signature staying in the core) and **882** (interactive flows)
   are planned from what tests 1–3 show.
