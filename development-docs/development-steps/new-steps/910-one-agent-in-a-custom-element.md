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

## Roma 3486 (2026-12-04 08:36, Telegram, verbatim) — a2a and working processes belong to native elements only
«Дополнительно зафиксируй что а2а процессов кастомных элементах и в руут мы должны отменить это избыточно, только нативные шаблоны в пользу
архитектора получит а2а протоколы, элементы сами по себе не будут продавать услуги. Это все тоже нужно вырезать из элемента кастомного и
оставить в элементе нативном. Поэтому рабочие процессы предполагались процессы в которых нативные элементы будет чаще всего вызывать разные
инструменты внешние крутить собственные процессы на различных API и на различных моделях и возвращать результат который может быть нужен
любому из кастомных элементов бесплатно и сразу и любому внешнему ресурсу по протоколу а2а . Вот именно процессы генерации всего этого и
есть рабочие процесс. Ничего подобного нет в кастовом элементе вернее не должно быть»

**What it means for 910 (my reading, 3487):**
- A custom element and root: no a2a, no selling, no orders, no working-process session, no `workspace-skills` (`use-a2a`,
  `order-summary`), no Web4 visibility switch, no `order:save`. Measured: 89 files of the custom template name a2a.
- A native element (the native template): keeps a2a for the architect and the working processes — its generation pipelines (external
  tools, APIs, models) whose results any custom element gets free and at once, and outside agents get over a2a.
- KEPT in a custom element: i2i — its own doors to brothers and its card, which the core reads to name a neighbour (the capability
  ladder 822 reads cards); the card becomes a description for brothers inside the node, never an offer to the outside.
- The core's CLAUDE.md lines that say custom elements become a2a agents (§1 «A Web4 node», §2 protocols, §6 the order line, §7
  customer/contractor) change by this owner's word in 910 — sections 1–8 change only by his word, and this is it.

## Roma 3488 (2026-12-04 08:43, Telegram, verbatim) — the quiz belongs to designing the site or app; the Mini App's groups
«В целом утверждении верно ещё одно уточнение по поводу Quiz. Он нужен только в области проектирования сайта или приложения сейчас
непонятно к чему он относится я бы в интерфейс Telegram приложения разделил и вынес кнопку с названием Ваш сайт • Прилодение в отдельную
раскрывающееся группу, выше чем группы которая начинается с вкладки проекта, выпадающем списке показал кнопку открыть сайт, ниже показал
бы выпадающий список строительства. На вкладке строительства показал бы кнопку перейти в чат которая перенесёт соответствующую метку, а
также две вкладки: Quiz и реверс-инжиниринг. Там же я думаю должен находиться кнопкой GitHub. Инструкция кастомного элемента должна
говорить о том, что Quiz это решение используемое только для проектирования сайта или приложение. Проекты внутри Telegram мини приложения
работает только с данными не имеют ничего общего со строителями процессами и предназначенные для повышения эффективности пользователя при
взаимодействии с различными задачами благодаря удобному интерфейсу забираю, группировкам и сортировками чатов с задачами, – – Все что
сказано добавляй список разработки по переделки этого шаблона.»

## THE DEVELOPMENT LIST of 910 (every item Roma named, 3478–3488; the plan's substeps are cut from it after 910-0's map)
1. **The principle** (3484, his «в целом утверждение верно» 3488): the custom element is the main agent in miniature — one agent, the
   main agent's skills, instruction structure, voice and interface; it differs only by its nature.
2. **Skill parity** (3484, 880, 881-tz E1–E4): every core skill classed node-only · shared · element-only; shared ones brought into the
   element and adapted — the browser first (Chrome tools in a walled element's own Claude home on a server), then all the rest.
3. **The cure for «потом»** (3484): a shared skill lives once and the generator writes it into the templates; a core skill without its
   class is refused by a guard.
4. **Every build skill in the element** (3484): it builds sites and apps like root — «условно Facebook» (3482).
5. **One agent, no build/work split** in custom and root (3478, 3484); job vs build stays a law of one session; the native template
   keeps its split.
6. **No a2a in custom and root** (3486): no selling, orders, working-process session, `workspace-skills`, Web4 switch, `order:save`;
   i2i doors and the card for brothers stay. a2a and the working processes (generation pipelines on external tools, APIs, models —
   free and at once to any custom element, outside over a2a) are the native element's. The core's CLAUDE.md lines on a2a for elements
   change by this word.
7. **The quiz is for designing the site or app only** (3488): the element instruction says so.
8. **The Mini App's new group «Ваш сайт • Приложение»** (3488), ABOVE the group that starts with «Проекты»: in its dropdown — the button
   «Открыть сайт»; below it — the dropdown «Строительство».
9. **The «Строительство» tab** (3488): the button «Перейти в чат» carrying its tag (⟦came from: Строительство⟧); two tabs — «Quiz» and
   «Реверс-инжиниринг»; the GitHub button there too.
10. **«Проекты» in the Mini App work only with data** (3488): nothing to do with building; they raise the person's effectiveness on
    their tasks — a convenient interface, grouping and sorting the chats with tasks.
11. **The interface and logic like the node's** (3484): the element's panel and Telegram mirror the core's.
12. **The Mini App's work and its building fully described** (3482, 3484) — separate tasks after the rework.
13. **The voice and the Telegram manners** (3476/3477): no process label, no file names or technical report to the person; a report only
    to whoever gave the task.
14. **909 folds in** (law «an idea request always loads original-ideas», the depth marks; workshop commits custom 8433501, root 5cca9d1).
15. **The proof** (880's idea): the same 10–15 requests of a person through the main agent and a fresh element, before and after;
    green only when the element does as well.
