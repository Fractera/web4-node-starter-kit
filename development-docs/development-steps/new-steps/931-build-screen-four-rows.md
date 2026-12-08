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
