# 877 — the creator channel that really delivers, with the person's «Отправить» per report (plan, waits for Roma's yes)

## Roma's words (Telegram 2316, 2026-11-30 11:44 UTC, verbatim)

«в случае появления ошибки на этапе сборки информация об этой ошибке и извлекается обрабатывается и помещается в оранжевом индикатор в
правом нижнем углу экрана пользователи его читает и там должна появиться кнопка отправить … мы можем использовать кнопку открыть которая
покажет модельное окно с полным текстом сообщений и кнопкой отправить? Также там конечно нужно человеческое описание коротко и сжато почему
агент считает что это изменения нужно сделать на уровне ядра строителя а также в каком результату это приведёт в будущем и как применить
эти изменения. Также там должна быть кнопка отменить отправку. Отправка содержит в себе идентификатор узла и элемента для внутренней
аналитики строителя? … Строитель получает данное уведомление в общий чат? Пользователь в Telegram это видит и на текущем этапе этого
достаточно … в будущем когда будет больше серверов решение можно будет оптимизировать».

## Measured (2026-11-30 ~11:32 UTC)

- `DOOR = https://fractera.ai/api/creator/report` → 401: the bare domain is the root element, not the core.
- `architect.fractera.ai/api/creator/report` → 404: the door is inert there — no `data/node/creator-inbox.json` (a bot token + a chat).
- Only a failed core BUILD queues a report (`scripts/serve.mjs`): an update stopped by its guards, its merge or its check never does —
  today's fractera.ai failure reached me only as a file Roma forwarded.
- Consent today is one «allow» for every future report (a window at the first one); the person never sees a report before it leaves.
- The report already carries the node ID (`fr-…`, its signing key), the site, the core commit, the templates, and `element` when named.

## Decisions (mine, one line why each)

1. **The door is Fractera's core** (`https://architect.fractera.ai/api/creator/report`) — the core holds the inbox, root never does.
2. **The inbox uses fractera.ai's own main bot and its architect's chat (Roma)** — no bot token travels between nodes; the reports land
   in Roma's chat, he reads them and talks them over with me (his «устной форме» — enough now; more servers → optimise later).
   It is switched on there by one model-free command its agent runs on Roma's forwarded word: `npm run creator -- inbox on`.
3. **Every report asks the person: «Открыть» → the modal → «Отправить» / «Не отправлять»** — per report, replacing the one-time allow.
4. **The human part leads the modal and the message:** why this is the core's work (not this node's), what it will give every node, how
   it is applied (a Fractera release, then «Обновить»). The server's main agent writes it — it is woken on every failed update already;
   a report with no human part shows the facts only and says so.
5. **Any failed or returned update reports, not only a failed build** — the guards, the merge, the elements, the build, the check.

## Substeps

| # | What | Done when (two planes) |
|---|---|---|
| 877-1 | The door address; `creator -- inbox on` on a node (its own bot + its architect's chat) | a signed report from a stub node → 202 and the text in the stub chat; negative: a forged signature → 401, nothing sent |
| 877-2 | The trigger on every failed or returned update; the woken main agent adds why / result / how (`creator -- report … --why --fix`, the skill line) | stand: a guard refusal queues one report; negative: a good update queues none |
| 877-3 | The orange window kind «отчёт создателю»: «Открыть» → AppDialog with the human part, then the facts (node ID, element, what, expected, got) → «Отправить» / «Не отправлять»; the Telegram copy points there | eyes on the modal; «Не отправлять» → nothing posted, the report in `dropped/`; «Отправить» → posted once |
| 877-4 | Release 1.3.2; fractera.ai: its agent runs `creator -- inbox on` on Roma's word; a real report from aifa.dev reaches Roma's chat | Roma's screenshot of the message in his chat with fractera.ai's bot |

Not in this step: a page of reports in the panel; analytics over many nodes; the creator answering a node (one way stays one way).
