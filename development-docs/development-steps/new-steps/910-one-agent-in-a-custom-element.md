# 910 — one agent in a custom element: the build/work session split leaves the custom template (INTAKE)

**Roma 3478 (2026-12-04 08:17, Telegram, verbatim):** «Сказать честно я не помню что у меня вдохновил разделить работу агента в чате на
несколько потоков. Дефакто основные шаблон по сути не будет иметь рабочих процессов в нём будет работа с Telegram мини приложения (ещё
вообще не делали) а также высоки строительный процесс. Общение с мессенджером и рабочие процессы это скорее всего у нас будет при ратила
нативного шаблона потому что именно он будет делать такие вещи как например генерация видео, то что пользователь может продавать наружу по
протоколу а2а . С этой точки зрения я ваще бы предложил глубокие рефакторинг убрать из стартового кастомного шаблона эту часть архитектуры
что ты думаешь?»
Context: 3476 «рабочий процесс более красивый ответ … тогда как строитель процесс это просто каша?»; my 3477 (the build session's label
and technical report reach the person in Telegram).

## My answer 3479 (waits his word)
Agree. Kept: the job/build difference as a law inside one session («will git change?»); the clocks wake the same session (queued while
the person talks); the core's `task --work` to a custom element goes into its one session; the UI word «Рабочий процесс» (a menu, the
Mini App) stays; the native template keeps the split. Risk: the build skill list is at its limit (root 23 988/24 000) — merged groups
need shorter descriptions. Footprint measured: ~25 places in the core's agent kit + lib (modes.cjs, mount, resume, agent-return,
agent-close, jobs, item-tree, rollback), 30 files of the custom template. Order proposed: 1.3.20 now (907, 908, 909 + the Chrome flag on
servers + provider-rules for elements), then 910 with its own plan and release.
