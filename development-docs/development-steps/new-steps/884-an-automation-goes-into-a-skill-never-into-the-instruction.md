# 884 — TZ: an automation an agent makes goes into a skill, never into the instruction (879 continued)

**Roma 2599 (2026-12-01 12:05 UTC), verbatim:** «Следующий момент требует особого внимания прям сразу создавать для него отдельный шаг
новую задачу вот о чем речь: когда элемент создал решение он мне дал команду я её выполнил затем он мне сказал: Рома я автоматизировал
этот процесс и следующий раз ты не будешь ждать так долго я просто тебе дам команду которую ты скопируешь вставишь и выполнишь. И все на
первый взгляд звучит хорошо и правильно за ним исключением я его спросил а как именно ты вспомнишь о том что у тебя есть такая команда на
что он сказал: я внёс изменения в основную инструкцию добавил туда описание этой команды и так далее бла-бла-бла. То есть на каждые
действие агент сейчас раздувает инструкцию бесконечным количеством решений которые может быть никогда и не будут использоваться. Я
считаю что это продолжение нашей работы над шагом 879 потому что мы должны более чётко продумать этот процесс для всех уровней
архитектуры и для ядра и для всех элементов которые будут этим пользоваться потому что если каждое наше оптимизация будет создавать
дополнительную запись в инструкцию в конечном итоге наш проект будет весить огромное количество токенов перестанет выполняться и вся
архитектура полностью посыпется к чертям собачьим мы добьемся абсолютно противоположного результата по мере работы нашей архитектуры она
будет становиться не умнее а глупее и дороже. Поэтому я спросил анализ и агент подтвердил что возможно нужно разработать новую процедуру
и возможно подобные оптимизации должны быть жёстко прописанные в основной инструкции а именно что в случае там создание автоматизации я
не знаю как ты напишешь компактно инструкции по этим автоматизация попадают в навыки. И тогда возможно наша инструкция не будет
раздуваться после каждой оптимизации? Это требует запуска в отдельной сессии глубокого исследования этой проблемы согласен? Конкретно на
это сообщение можешь мне очень коротко ответить зафиксировал ты его или нет но в дальнейшем продолжаем накапливать информацию по
тестированию»

Status: recorded; to research in its own session at effort max (Roma's word), after 881's round 2. Context: aifa.dev's main agent
(the server, 1.3.6) built a reusable cleanup command (868-7 R2-7a) and wrote its description into the main instruction — on a server
whose system part is restored from Fractera at every session start (CLAUDE.md §8), so where did it write, and does it survive?
Questions for the research: where a made automation is registered so an agent finds it again without growing what every session
loads (a skill folder, a command list like `lib/agent-kit/commands.json`, `npm run` scripts found by a search); a hard line in both
instructions; how the core, the templates and every element follow it; a guard that refuses instruction growth by an agent; the price
in tokens measured before and after.

**Roma 2601 (12:06 UTC) — aifa.dev's agent's answer, forwarded (data):** it moved its record out of the instruction into a skill
`reset-test-purchase` (commit 924c5d5 on that server: how to find the node and the starter, list the orders, put the person's window,
check no tails are left; triggers «сбрось / удали тестовую покупку», «тестим заново», «already-ordered»); «раздел 11 снова как был при
рождении»; it deleted the duplicate from its permanent memory, keeping one lesson («после того как ставлю окно, сразу проверяю, что
оно открыто»); its prebuild passed, the skill registered in its group, the instruction's seal intact. To ask in the research: which
instruction has a «section 11» there (the server's main agent's own block?), and whether a skill a server's agent writes survives the
system-part restore and the next update.
