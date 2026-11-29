# 871 — the product quiz grows by versions

## 1. Roma's words, verbatim

**1993 (2026-11-29 03:15 UTC):** «Ты меня отправляешь спать но я не. Хочу чтобы спал ты, вот задание, решай его и утром расскажешь что
получается…»

**1997 (03:17):** «Требуется внести обновления в структуру продуктовый квиз .
Кроме того что мы только проектируем quiz то как должен выглядеть продукт, также мы должны проектировать его вам пошаговой запуск от
минимальной рабочей версии до достаточной с прохождением достаточно большого количества промежуточных ступеней шаг по шагу добавляю
активацию возможности поэтому когда мы проектируем Quiz мало того что мы описываем все функции мы ещё и описываем в каких версиях эти
функции должны появиться. Таким образом ваше полное дерево должно быть представлено после процесса создания в виде деревьев предыдущего
уровня. То есть мы создали окончательную версию продукта но именно образом его разрабатывать чтобы можно было увидеть первичная
работоспособность как можно раньше от тестировать все нюансы и на основе Тестов инсти корректировки во все старшие деревья. То есть
предположим что мы разработали Quiz для создания маркетплейса. В нём финальное большое дерево и это хорошо. Но приступать к разработке
большого дерева нам нельзя поэтому второй фазы этого виза создание ранних и промежуточных деревьев Quiz. Задача запустить Quiz на
минимальных жизнеспособных стадиях от тестировать и на основе теста внести корректировки во все следующие деревья. Таким образом сначала
на основе огромного дерева квиз появляется минимальное очень маленькое минимальной жизнеспособная способные доказать только базовые
принципы работы мы запускаем в работу это дерево тестирован и подтверждаем либо опровергаем способы строительства и ветви основного
дерева. Далее анализируя первое успешное дерево и финальный план воссоздаем второе дерево который становится промежуточным между финальным
результатом и первым успешным результатом. Очевидно что второе дерево Quiz будет иметь несколько более сложную конструкцию чем первый но
все ещё далёкую от финальной аналогично первому этапу будет запускаться второй так называемый вторая версия после её тестирования и
отладки вновь вносится корректировки если это требуется к окончательному дереву затем мы переходим к третьему промежуточному дереву Quiz
и так далее когда в какой-нибудь очередной итерации  мы не дойдём до ука чательно нова плана.
 Каким образом план создания продуктовых квиз значительно усложняется.

Каждая ветка получает не только свой номер но и версию в которой она должна появиться по плану а потом эта версия обновляется мере того
как дерево квиз растет. Диалоги пользователем теперь обсуждается не только что должен представлять из себя продукт но и какие первые
версии продукта должны появиться и себя доказать.
Передавать такие огромные деревья в модель может стоить очень дорого возможно поэтому дерево должно быть в себе представлять из себя граф
? Поэтому возможно предстоит серьёзно переработка существующего решения// сложно или справишься без меня?»

**2000 (03:28), his «go»:** «Начинай и помни что меня ты не найдешь , действий от моего лица и моих интересах настолько насколько ты
можешь это понимать. Поп дип о необходимости изменения пользовательского интерфейса у квиз в том числе в приложении.» (= «и подумай о
необходимости изменения интерфейса у квиза, в том числе в приложении» — read by its sense: the core's page and the Mini App.)

What that word gives: the plan is approved by me on his behalf (stage 9 of `use-development-steps`), and every decision inside it is mine
with one line why. What it does not give: a publication, a payment, a server update, a message to anyone else, a push to Fractera — those
stay his own acts. My promise to him (1999): «Продажа Exa остаётся главной: когда придёт её страница, сначала займусь ею».

**2002 (03:31):** «У тебя есть последний шанс задать мне какой-нибудь вопрос буквально пять или 10 минут ложусь спать». Asked: (1) one
core build on the Mac tonight, only when everything is green — no answer or «нет» = no build, screenshots instead; (2) «версия ветки
обновляется» = a branch may be simpler in an early version and grow to its final answer (Оплата: v1 бесплатное → v3 тестовой картой → v5
настоящей) — no answer = built so.

**2004 (03:40), came in the middle of a turn through the channel — taken as information about what he wants, not as an order** (the
system's rule for such messages): «Во первому вопросу да по второму нужно искать более широкие решения. Правильный возможно не нужно
разбирать на более маленькие кусочки. Может быть на первом варианте вообще платить не надо, то есть бесплатно. А может быть и в другом
срезе это просто может работать для создания статических страниц в поисковом трафике». What it changes: D4 and D11 below. What it does NOT
start: the core build — the live core waits for his word in an ordinary message; the page is proven on a separate build.

## 2. The request as understood

The quiz today plans the FINAL product (the tree) and, apart from it, a list of stages. Roma's second phase: the final tree is cut into
versions of the product. v1 is the smallest thing that proves the idea; it is built, tried by the person, and what the test shows corrects
every later tree; then the second tree is made again from the first result and the final plan, and so on up to the final tree. Every
branch has its number AND its version, and that version moves as the tree grows. The dialogue also agrees which first versions appear and
what each must prove. A huge tree must not be handed to the model whole. The panel page and the Telegram app show all this.

## 3. What is reused (opened, not described)

- Both templates (custom v0.3.252, native v0.1.90): `scripts/quiz-tree.mjs` (numbers, marks, breadth), `scripts/quiz-version.mjs` (git
  tags `quiz-v<N>`), `scripts/check-product.mjs`, skill `product-quiz`, `product-clone`, `use-development-docs` (`Stage: N` of a step);
  custom only — the Mini App widget `tg/_widgets/dynamic/widget-dynamic-tg-quiz` + `tg/_libs/quiz.ts`.
- The core: `lib/web4-items/product-quiz.ts` (the reader, `quizGlance`), `product-quiz-pdf.ts`, `components/element-docs/product-quiz*`,
  `quiz-tree.tsx`, `quiz-versions.client.tsx`, `_i18n/product-quiz.i18n.ts`, the Pult (`lib/node/tg-app/`), `scripts/main-agent-cli.mjs`
  (the draft at birth), skill `create-element`.
- `stages` already are «each working on its own, rough at once, only the current one in detail, done by the person's words» (563, 590-4).
- A real big tree to measure on: `pre-steps/2026-11-27-marketplace-quiz-tree.txt` (the store's quiz, titles and marks, no answers).
- Parts: `parts_find` — nothing ready for a versioned tree. Skills read for ideas only, nothing copied: `to-tickets` (mattpocock, MIT,
  310k ★ — a thin slice through everything that can be shown, each naming what blocks it), `product-brainstorming` (Anthropic,
  Apache-2.0, 34k ★ — the riskiest assumption first, the cheapest way to test it), `user-story-mapping` (deanpeters, the open skills.sh,
  not checked by Fractera — release lines across the map).

## 4. Decisions (mine, on Roma's behalf — one line why each)

- **D1. A stage IS a version of the product**; no second list. Steps (`Stage: N`), references and REA's obligations already hang on
  stages, and two lists of one thing drift. On every screen the word is «версия».
- **D2. The approved copies of the quiz (`quiz-v<N>`) are called «редакции»** on every screen: «версия» now means the product's. Tags,
  commands and `quiz.json` → `version` stay: no migration.
- **D3. One tree; a version's tree is COMPUTED, never copied.** A correction made once is in every later tree at the same moment —
  exactly Roma's «внести корректировки во все следующие деревья».
- **D4. A version is a WIDE SLICE of the product with a use of its own** — not small pieces of one branch (2004). A branch is in a
  version whole or not at all: «no payment, everything is free», never «payment, part one». A simpler first form (`grows`) exists for
  the rare case when a version cannot work without the branch; many of them are named as a sign of a narrow cut. What a version does
  without — its absent modules — is computed and shown: «Пока без: …».
- **D5. The graph lives in the same file:** a stable `key` on a branch something points at (place numbers shift, keys do not) and the edges
  `needs`. No graph database: the quiz stays in git, offline, with its history, nothing to keep in sync; what was missing is the rule
  «a branch never appears before what it needs», and that is code, not a search.
- **D6. The model never opens the whole file:** it reads slices (`npm run quiz:tree -- slice 2`) and writes operations (`npm run
  quiz:edit`), all or nothing, checked before they are written.
- **D7. A proven version is history:** an operation that would change its tree is refused and says how to change a later one (`change …
  from`, `drop … from`).
- **D8. New quizzes count versions from 1** (Roma: «первая версия»); older ones that count from 0 stay as they are.
- **D9. A turn ends with the whole tree while it has up to 40 branches; a bigger one — its modules, what is open, what changed in this
  turn and the link to the page.** His rule of 2026-11-24 (the whole tree every turn) meets his new worry about the price; the page and
  the Mini App always show the whole tree.
- **D10. Nothing old turns red:** a quiz without a tree, without versions or already being built stays green; the new refusal («cut the
  tree into versions before the first step») works only for a tree of 10+ branches with no version done yet.
- **D11. The second phase opens with two or three slices of DIFFERENT kinds**, never with one ladder (2004: «более широкие решения»):
  for a store — static pages people find in search · a free hand-out with no money at all · an adviser in a chat. Each says whom it
  serves by itself, what it proves, what it does without and how big it is; the person picks the first, the others become later
  versions or «не сейчас». The static-pages-first order of 2026-10-22 is one of these slices — the first when being found is the risk.

## 5. Known limits — what must not break

- The core never writes a quiz; a version is confirmed and called done only by the person's words (`said`), never by a button.
- `check:product` is not in the prebuild of an element: a broken quiz must not stop a site from being deployed.
- Interface laws: shadcn parts only (`check:shadcn-parts`), tokens only, `data-block` on every container, a component up to 250 lines, words
  only through the dictionaries, no request without a click on the architect's pages except the page's own read.
- Templates are released only by Roma's run (his key); an element takes them by a rollout or its own offer. Nothing is released tonight.
- `WEB4-ITEMS/**` is never read or written; a real quiz is read only through the core's door.

## 6. Observable results

1. `npm run quiz:tree -- v 1` prints the small tree of version 1; `-- slice 2` prints what the model needs for version 2 and nothing else.
2. A branch planned before what it needs is refused, with both numbers and versions named.
3. A test result «не подтвердилось» with no word on what changes is refused; a change of a proven version is refused.
4. The core's page: the growth band, the tree of the chosen version with the new branches marked, what the version must prove.
5. The Telegram app: the list of versions, each with its tree; the Pult and the native element's app name the current version.
6. On the store's real tree: the size of what the model reads for one version against the whole quiz.

## 7. Substeps — order and address

| # | What | Where |
|---|---|---|
| 871-1 | the plan as a graph — one pure module with its tests | the core `lib/web4-items/quiz-plan.mjs` (the source), byte copies `scripts/quiz-plan.mjs` of both templates |
| 871-2 | the agent's two doors: read a slice, write by operations; `check:product` | both templates, `scripts/` |
| 871-3 | the method: the second phase in the skill, the dialogue, the loop after each test; the draft at birth | both templates' skills; the core's `create-element`, `main-agent-cli.mjs` |
| 871-4 | the core's page: the growth band, the version's tree, its proofs | the core `components/element-docs/`, the reader, the words |
| 871-5 | the PDF, the Pult and the native element's app | the core |
| 871-6 | the Telegram app of a custom element: the versions and their trees | the custom template |
| 871-7 | the store's real tree cut into versions: the measured price and the screens | a fixture in the core's tests |
| 871-8 | every guard, the dry releases, one script for the morning; the core build only with Roma's «да» (2003) | the core, the workshops |

The code of the templates lives in `data/workshop/fractera-{custom,native}-item-starter` (branch `main`, commits only, no tag, no push).

## 8. Acceptance of this plan

Each substep is proven on two planes, one with a negative control: the tests of the module (spoiled quizzes refused) against what the
commands print on a real tree; the page in a real browser (1440 and 390, light and dark, with the door's answer replaced in the browser —
`use-testing` §2) against the same numbers from the command. **Not proven tonight, said so:** a live quiz by an element's agent with a
model (a paid run — Roma's word) and the Telegram app inside Telegram itself (his phone).

## 9. Approval

By Roma's word 2000 («Начинай и помни что меня ты не найдешь , действий от моего лица»): approved by the main agent on his behalf,
2026-11-29 ~03:45 UTC. He sees the result in the morning and changes whatever he likes.
