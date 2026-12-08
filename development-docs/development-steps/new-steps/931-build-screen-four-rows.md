# 931 — «Строительство» of the custom Mini App as four rows, each opening its own screen

Roma, Telegram 4568 (2026-12-08 01:33 Canary), verbatim: «вот эту вкладку выполнена неверно она не соответствует стилю дизайна потому что
она состоит из четырёх разделов первые два раздела заняли верхнюю часть и их длинные хвосты скрывают нижние два раздела. Как по мне так это
четыре кнопки которые расположены вертикально друг по-другому и каждый из них открывает свои возможности согласия? Покажитедизайн» (his
screenshot 4569: the quiz tab's long body under «Перейти в чат»).

Mock (from dqtfc's real markup, logs/eyes/2026-12-08T01-34-43-830Z.png): «Перейти в чат» on top, then one card of four TgRows with a chevron
— Квиз (its state in one line), Реверс-инжиниринг (studies count), GitHub (/tg/github), Развёртывание (/tg/deploy). The quiz's body moves
to its own screen `/tg/quiz` (today it redirects to /tg/build — 852-7), the studies to `/tg/study`; each keeps its own «Перейти в чат» with
its tag. Waits for Roma's yes on the mock before code.

Roma 4573 (01:35): «А какой смысл в кнопке чат который находится вверху? Вообще не понимаю» — my answer: on this screen its tag is only
«Строительство», no meaning; it stays inside Квиз (the first open question) and Реверс-инжиниринг. New mock without it and without the
eyebrow: logs/eyes/2026-12-08T01-35-43-760Z.png; card asks his yes.

**APPROVED** — Roma, card 6aef9b65 (01:37): «Да». Build exactly the mock logs/eyes/2026-12-08T01-35-43-760Z.png: the head (its line = the step
being built), ONE card of four TgRows with a chevron and a one-line state, nothing else — no «Перейти в чат», no eyebrow.

## Plan (custom template workshop data/workshop/fractera-custom-item-starter, then release v0.3.284 + offer dqtfc)
- `tg/_widgets/dynamic/widget-dynamic-tg-build/index.tsx`: the head + four `TgRow`s — Квиз → `/<lang>/tg/quiz` (purple, `list-tree`; state:
  the plan's line today in the quiz tab, e.g. «черновик есть, дерево ещё не начато» / «уровень N · F%»), Реверс-инжиниринг → `/<lang>/tg/study`
  (orange, `scan-search`; «исследований пока нет» / «N исследований»), GitHub → `/tg/github` (gray; repo or «не подключён»), Развёртывание →
  `/tg/deploy` (green; «на сайте …» needs no door: keep the static hint «на сайте, ждёт выкатки, прежние версии» unless cheap).
- `/tg/quiz` today REDIRECTS to /tg/build (852-7, `_libs/quiz.ts` / `quizScreen` in `widget-dynamic-tg-build/screens.tsx`): give it its own
  page folder `_pages/quiz/` rendering the current quiz tab body (QuizTab) + its own «Перейти в чат» with the quiz's first open question;
  the tree's own screens /tg/quiz/1/2, /tg/quiz/v3, /tg/quiz/p2 must keep working and their «back» lead to /tg/quiz.
- `/tg/study`: `_pages/study/` rendering the studies list (today the tab's content) + its own «Перейти в чат» («Какой сайт… разобрать?»).
- tabs.client.tsx (BuildTabs) leaves the Build screen; keep the file only if the new pages reuse it, else delete (check:tree's start list!).
- Telegram «Назад»: /tg/quiz → /tg/build (the bridge's parentOf gives /tg — check `parentOf`, a screen's own back may be needed: TgHead `back`).
- skill telegram-mini-app §3d rewritten to the four rows; screenshot at 390 of /tg/build, /tg/quiz, /tg/study on dqtfc BEFORE telling Roma.
