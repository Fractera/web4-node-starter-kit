# 888 — the non-critical problems of the buying test's round 2 (Roma 2622)

**Roma 2622 (2026-12-01 13:10 UTC), verbatim:** «Сухом остатке по результату тестирования на стороне главного агента через веб браузер
такой: весь путь рабочий исключения составляют временные неудобства которые носят некритически характер.. Сейчас подведи итог к всему
результату тестирования внимательно проанализируй все полученную информацию созданным мною отчёт наверно сохрани в каком-то документе
отчёты чтобы при необходимости к нему может быть можно было вернуться и разверни план для устранения некритичных проблем этого этапа
тестирования. Нам ещё предстоят тестирование на стороне элемента то есть может ли элемент купить стартер или не может а также оба этих
кейса через Telegram.»

The report: `development-docs/reports/test-buying-road-rounds-1-2.md` (every remark and where it went). This step holds only the small
fixes that belong to no other step; the larger ones are steps of their own: 882 (Telegram flows), 883 (the architect's name from CONFIG),
884 (automations into skills), 885 (the client's start page; a link for the person's act in the window), 886 (English everywhere in the
marketplace), 887 (a starter's face), 889 (the project's search finds the store's starters).

## Decisions (mine, one line each to Roma)
- D1. The badge copies the panel's beacon exactly — `fixed right-4 bottom-16`, a `size-14` circle with a 4px ring, the count in a small
  circle on its rim (`-top-1 -right-1`) — blue through a token; read from `components/architect/person-ask.client.tsx`.
- D2. «установлен» is a fact of the living registry, never of an old log: the core's install state checks that the born element exists.
- D3. The AI search shows nothing while it searches; the model returns only elements that DO the asked task, the vectors path gets a
  similarity threshold (ANTI-PATTERNS: «search by meaning always returns the nearest neighbour»).
- D4. **Needs Roma's word — it changes his rule of 2026-11-11 (722-4: «Если модель OpenAI отсутствует переадресация на добавление
  ключа»):** without an OpenAI key the AI search still opens and searches by the node's own vectors (no key needed), with one line «с
  ключом OpenAI поиск понимает точнее». My pick: yes — a buyer should not need a key to find; the key page stays one click away.
- D5. A test purchase is reset by a signed door of the store (TEST orders of the asking node only, never a live one) and the core's
  `npm run market -- forget <order>` — not by SQL on the store's server by hand.

## Substeps
| # | Result | Where |
|---|---|---|
| 888-1 | the client: the badge as the beacon (D1); after a paid order the empty cart and the return lead to «Купленные»; «Купленные» asks the core's install state each time | the market agent → client v0.1.7 |
| 888-2 | the core: installState checks the registry — a deleted element is «не установлен», «Установить ещё раз» installs it | core |
| 888-3 | the core: the AI search — no early «ничего не найдено» (reproduced with eyes first), the model's rule and the vectors' threshold (D3), D4 on Roma's word | core |
| 888-4 | the store + the core: a signed TEST-order reset (D5) — the store's door by its agent (standard v1.5.2), the core's command | store (letter) + core |
| 888-5 | one release (core 1.3.8 + client v0.1.7), aifa.dev updated, Roma's eyes on the badge, «Купленные» after a deletion, the AI search | Roma's runs |

## Proofs named in advance
888-1: eyes 1440/390 — the badge's box equals the beacon's (`--measure`), the count on the rim; after a paid stub order «Перейти в
Купленные»; negative — an empty cart without a paid order shows no such button. 888-2: a unit with a scratch registry — a log saying
installed X, X absent → «none»; negative — X present → «installed». 888-3: eyes — the window during a search shows only the spinner;
the query «веб-поиск» with no such element returns no native elements (negative: «данные» still finds the data element). 888-4: a signed
reset of a TEST order → the next purchase is accepted; negative — a live order or another node's → refused. 888-5: `builtAt` of the core
and the client on aifa.dev after the update, then Roma's eyes.

## Not in it
The steps 882–887, 889; the element as a buyer (C3); live payments.

## Roma's approval
Sent 2026-12-01 13:15 UTC (Telegram 2624: the report, the five substeps, D4 asked). **Roma 2625 (13:21:31 UTC), verbatim: «Хорошо я с тобой
согласен но все же я здесь хочу сейчас увидеть перед стартом чеклист всего того что ты будешь делать буквально пять – девять слов для
каждого пункта в порядке приоритета которые ты будешь строить пускай чеклист и сразу же запускай разработку по мере завершения каждого
пункта откатывай мне сюдазелёную галочку и когда все будет закончено мы с тобой развернем обновление и я пойду в второй раунд
тестирования попробую пройти весь этот путь на стороне элемента. В работу»** — 888 accepted, D4 included.

**The checklist sent (2626), in this order — a green check to Roma in Telegram as each one is done:**
1. «Маркетплейс»: метка корзины — точная копия оранжевого маяка (888-1)
2. «Маркетплейс»: после оплаты кнопка «Перейти в Купленные» (888-1)
3. Ядро: «установлен» только пока элемент жив (888-2)
4. Ядро: поиск ИИ без раннего «ничего не найдено» (888-3)
5. Ядро: в выдаче поиска только подходящие элементы (888-3)
6. Ядро: без ключа OpenAI поиск идёт по векторам (888-3, D4)
7. Магазин: письмо про подписанный сброс тестовой покупки (888-4)
8. Ядро: команда сброса тестовой покупки без ручной чистки (888-4)
9. Релиз 1.3.8 и обновление aifa.dev (888-5)
Items 1–2 go to the market agent first, in parallel with the core.
