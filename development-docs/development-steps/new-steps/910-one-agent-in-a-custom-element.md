# 910 — the element is the main agent in miniature: a full, fundamental rework of the custom element's architecture (INTAKE)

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

## Roma 3480–3484 (2026-12-04 08:22–08:32, Telegram, verbatim) — the scope is the whole architecture, not one tip
- 3482: «Прежде чем размышлять о проблемах руут и о его переполнении можно понять что сейчас на кастомный шаблон также будет обязан строить
  внутри себя страницу или приложения с Кими же наборами строительных правил так как каждый элемент может внутри себя сделать условно
  Facebook. Но внутри элемента более того существует мини телеграм приложения и вот работа самого этого mini Telegram приложение в навыках
  вообще ещё не описано инструкции тоже ничего не содержит а ты говоришь мы уже не пределе?»
- 3484: «Ты меня совсем запутал. Вот о чем я говорю: – ранее было доказано что элемент очень сильно уступает узлу по количеству навыков. Мы
  даже создали шаг 8хх. Задача которого была сверится с тем что элемент может решать все задачи которые пользователь ему может задать то
  есть разделить те навыки которые должны обслуживать только узел и перенести навыки из узла в элемент. При необходимости возможных их
  адаптировать. Фокус в управлении браузером ну и все другие также нужны. Эта проблема возникла из-за того что при разработке я тебя
  каждый раз спросил отправлять на навыки и в узел и в остальные элементы но ты отправлял в узел сразу а про элементы писал займусь потом.
  Потом не наступала Другими словами вы создали проект который в жизни способен только для главного агента. – Ситуацию усугубляется
  избыточным разделением элемента на строительные рабочие процессы которых нет у узла. Я хочу чтобы интерфейс элемента и логика работы
  максимально совпадали с логикой интерфейсом узла. – Элемент также будет строить сайт как и корень поэтому все строительный навыки должны
  быть в том числе у элемента. – Элемент будет иметь мини Telegram предложения вернее он уже его имеет но работы с ним и строительства ещё
  не описаны в полной мере это отдельные задачи. – – Ранее предложен тобой решение и это были верхушки какой-то одной проблемы мне это не
  интересно не интересно на полный и фундаментальная переработка архитектура элемента»
- The 8xx he names is 880 (the element agent against the main agent) with 881-tz E1–E4 (browser parity, the map of projects, the voice,
  web search) — planned «after round 2», never done.

## The principle (my proposal 3485): the element is the main agent in miniature
One agent, one session; the main agent's skills from ONE source; the same instruction structure, voice and interface; it differs only
where its nature differs (it owns no other elements, does not build the core, asks the core for a capability). Phases: 910-0 the map
(model-free inventory of core skills × element skills, the instruction's sections, the interfaces) → 910-1 one source + a guard (a core
skill is born with its class: node-only · shared · element-only; shared ones are written into the templates by the generator; the guard
refuses an unclassified one — the cure for «займусь потом») → 910-2 one agent (no build/work split in custom and root; natives keep it;
job vs build stays a law) → 910-3 the shared skills brought over and adapted (the browser first, every build skill for sites, research,
content, voice, memory, provider rules) with short descriptions → 910-4 the interface parity → 910-5 the proof: the same requests through
the main agent and a fresh element, before and after. The Mini App's work and building — separate tasks after. 909's template edits fold
into 910; 1.3.20 ships 907 + 908 (core only).
