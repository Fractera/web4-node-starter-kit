# The store's real tree cut into six slices — an example of the method, not a decision about the store

The tree (201 branches, 9 modules, 3 levels) is the store's own quiz as its agent printed it on 2026-11-27
(`pre-steps/2026-11-27-marketplace-quiz-tree.txt`). The Russian titles, the answers, the cut and the «results» of the first test (each
marked «пример») are the main agent's, made by the same operations an element's agent uses (`npm run quiz:edit -- <file>`), in this
order: `1-titles-and-answers` → `2-cut` → `3-first-version` → `4-after-the-test`. `x-guarantee-before-report` is the negative control: the
guarantee (3.7) planned in version 4 stands on the research report (3.6) of version 5 — refused, the file unchanged.

| Version | Slice | Branches | What it must prove |
|---|---|---|---|
| 1 | Витрина для поиска — static pages, no sign-in, nothing to buy | 19 of 201 | people find a starter's page; it is clear in five seconds |
| 2 | Бесплатно до конца — no money in the product at all | 50 | a free starter installs in a stranger's project by itself |
| 3 | Советчик | 99 | people take at least one of three suggestions |
| 4 | Первая оплата | 126 | people pay; whoever paid has it |
| 5 | Чужие авторы | 187 | an outside author brings a starter to a sale alone |
| 6 | Сеть и избранное | 201 | another node's agent takes one |

**Measured 2026-11-29** (characters, so the ratio holds for any tokenizer). The store's real answers are not on this computer: the
missing ones were given the MEAN length of the real quiz of the marketplace client (148 for an answer, 92 for a question) — an estimate of
the size, not the store's text. The whole `quiz.json` — 84 918 (without its spaces — 61 043). What an agent reads for one version: 2 261 ·
3 521 · 9 697 · 5 630 · 11 986 · 3 254, that is 7–38 times less than the file (5–27 times less than its compact form). The plan of all
versions — 1 004, one branch — about 400. The end of a turn: 798 instead of 6 689 for the whole tree by titles.
