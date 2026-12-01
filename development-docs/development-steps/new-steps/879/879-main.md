# 879 — a law: repeated work moves from a model to scripts

State: GO 2026-11-30 23:44 UTC — Roma, Telegram 2463, verbatim: «879 в работу» (to the analysis 2460 below; the substeps are its parts).

## The plan (use-development-steps §4)

1. **Retelling and decisions.** The analysis below is the retelling; his «в работу» accepts it. My decisions, one line each: the core's
   law is its own bold line in §6 with an explicit trigger and order (the first try — folded into «The model by kind of work» — failed
   the behaviour proof twice with Sonnet, 879-1); the element skill
   lives in the group `own-service-props-skills` (every mode — repeats show in the working process, the build happens in the build
   process), so `build.mjs` learns a group folder (`lib/instructions/element/skills/<group>/<name>/`; a folder with its own SKILL.md stays
   build-skills, as `use-marketplace`); the §8 table of the element instruction names the skill in the `own-service-props-skills` rows (the templates'
   `check-skill-process` demands every group skill in its row — my first «no third mention» was refused by it); proposal only, no
   timer, no watcher.
2. **Reused:** `CLAUDE.md` §6 · `npm run check:instruction -- --seal` · `scripts/check-instruction-skills.mjs` (a named skill must exist)
   · `scripts/check-skill-headers.mjs` · `.claude/skills/fractera-vs-anthropic/SKILL.md` · `lib/instructions/element/` (src, build.mjs,
   check-instruction.mjs, verify-elements.mjs, README) · `lib/agent-kit/system-part.cjs` (every `.claude/skills/` file of a release
   travels) · skill `release-template` · `logs/873-release.sh` (the release pattern).
3. **Known limits:** §1–8 only by the owner's word, then the seal · §6 «Behaviour nobody ordered is never built» (the law only offers) ·
   the element boundary (the element skill names only the element's own commands: `need`, `tell-core`) · no `commit -am` · unfinished
   work → `workbench`; the fork's main only with a release, Fractera first · prebuild RC=0 on the exact HEAD before the Fractera push ·
   a template release = tag + pin + the pin on Fractera · no core build: only texts and a CLI script change (nothing Next.js imports).
4. **Observable results:** a fresh session of the main agent, told the same request a third time, answers it and then offers the pipeline
   once with its price; a fresh element session does the same for its person; both templates and every element here carry the law.
5. **Slices:** 879-1 the core · 879-2 the element instruction and skill · 879-3 the releases and the rollout.
6. **Order and address:** 879-1 → 879-2 → 879-3; the core repository (local `main`, pushed to the fork's `workbench`), the template
   workshops `data/workshop/`, root's own repository; Fractera main moves in 879-3 by Roma's release run.
7. Substeps: `879-1.md`, `879-2.md`, `879-3.md`. **Tasks this needs / Parts born here:** none — no interface.

## Roma's words (Telegram 2426, 2026-11-30 15:52 UTC, verbatim)

«В отличие от облачного Claude у тебя есть возможность непрерывно стремится к оптимизации всех повторяющихся процессов и по возможности
всегда переводить их от необходимости использовать большие языковые модели к обычным стандартам скриптовой функциям выполняемыми без
задействования искусственного интеллекта.
Выше я тебе сказал что у тебя есть возможность но теперь я хочу категорически утвердительно закрепить закон это требования отслеживать не
оптимальность связанное с избыточным запросом к искусственному интеллекту при решении рабочих задач в тех кейсов когда можно создать
автоматизацию на основе скриптов или функциональной компоненты реализующие это при помощи последователь интерфейсов .
У нас уже есть где-то блок ответов на вопрос а чем ты отличаешься от ChatGPT на например или Клод AI в чатах и приложениях для
компьютера. Так вот именно в этом ты живёшь мой мыслью о повышении эффективности своего администратора или архитектора, при этом всегда
пропускаю свои решения через концепцию превращения диалогов в механический процесс и всегда когда это можно сделать , то говоришь об этом
администратору или архитектору.:
– Я подозреваю что эти процессы наши архитекторы носят повторяющиеся характер, поэтому мы можем потратить некоторые количество времени и
ресурсов чтобы превратить их в конвейер которые в значительно меньше степени требует использование искусственного интеллекта а значит
будет более быстрым и экономичным. При этом во всех ключевых точках мы можем сохранить взаимодействия с искусственным интеллектом для
аналитики процесса и дальнейшей оптимизации. Если ты хочешь мы можем запланировать эту работу. С другой стороны если это решение будет не
очень часто повторяться возможно выгоднее сохранить всё как есть без изменений то есть ты спрашиваешь что искусственного интеллекта,
искусственный интеллект возвращает готовый результат. Я должен был тебе это предложить рассмотрению потому что это часть моей архитектуры –
всегда стараться повышать ваши эффективность и одновременно с этим стараться экономить ваши финансовые ресурсы настолько насколько это
возможно.
– – Пожалуйста проанализируй эту мысль как именно можно её добавить в нашу архитектуру инструкций, навыков для нативного стартового
шаблона, кастомного стартового шаблона, стартового шаблона рут ну и конечно для самого ядра. И помни что сама по себе это инструкция ещё
дополнительная нагрузка и добавленная стоимость вычислений поэтому делай это настолько насколько возможно и все же такая важная часть
архитектуры скорее всего должна быть загружена в инструкции? С ссылки на Навык?»

2427 (15:52): «Предлагаю подумать об этом после сброса контекста чтобы все размышления были направлены на одну задачу».

## What the last window already found (do not measure again)

- Where it would live: the core — `CLAUDE.md` §6 «Laws everywhere» (sections 1–8 change by the owner's word, then
  `npm run check:instruction -- --seal`) + a new core skill + the skill `fractera-vs-anthropic` (the block «чем ты отличаешься от
  ChatGPT / Claude.ai»); elements — `lib/instructions/element/element-instruction.src.md` §7 «Laws everywhere» (one source → the custom
  and native variants; root gets the custom one, 734-1) + a skill in `lib/instructions/element/skills/<name>/` (travels with the
  instruction, like `use-marketplace`); rollout `npm run instruction:element -- templates` / `-- element <dir>`, then template releases
  (skill `release-template`) and a core release.
- The price Roma named: one line in each instruction (read in every session), the method in a skill (read only when needed).
- `skills_find` (15:53): nothing close — only unrelated automation skills (reddit, twitter, ci-cd, excel, changelog, billing). One more
  call with other words («workflow mechanization», «agent token cost») before saying the catalog has none.

- 2026-11-30 23:20: `skills_find` with other words found only `token-budget-advisor` (reply length — not this); the open skills.sh
  («codify repeated agent work» 0; «reduce token usage», «deterministic scripts agent», «automate repetitive tasks» — token savers,
  context compressors, browser agents, nothing that codifies repeated work). The method is ours.

## The analysis sent to Roma (Telegram 2460, 2026-11-30 ~23:40 UTC) — waits his «да»

- **Understood:** notice where a work task repeats and burns a model each time though it could be a pipeline (a script, a door, a form, a
  clock); offer it once, in his words, with the price (how often, a run's cost, the build's cost); the person decides; rare stays as is;
  the model stays at the key points (analysis, further optimisation).
- **Already there:** model-free pieces in 15+ places (i2i, the diary, the notice door, `where`, `money`); a free repeat detector — the
  associations by meaning before every message show the same request from the past.
- **Where:** (1) the core — not a new line: the §6 line «The model by kind of work» gets a first item «none — a script, when the work
  repeats» + the link to a new core skill `repeated-work-to-scripts`; (2) that skill — notice, weigh, what stays with the model, how to say
  it (his paragraph as the pattern), who builds (the element of the field; a shared tool — a native element; the core on another node — an
  appeal to the creator by 878's road); (3) `fractera-vs-anthropic` — his paragraph «чем ты отличаешься» (in a chat every run is a model's
  turn again; a node turns a repeated dialogue into a mechanical process and offers it itself — no claim about what Claude.ai cannot do);
  (4) `element-instruction.src.md` §7 — one `@T` line + a skill of the same name in `lib/instructions/element/skills/` (custom, native;
  root takes the custom one); the element builds its pipeline itself after its person's yes.
- **Price:** +~70 words per session (the line + the skill's description in the list), under 1 % of an instruction.
- **Rollout:** Fractera 1.3.5 + custom and native template releases + the rollout to the node's elements; servers — his «Обновить». The
  map fix of 880 (cases 1–2) rides the same template release — one seal of the element instruction instead of two.
- **My pick:** proposal only, nothing automatic, no new timer (CLAUDE.md §6 «Behaviour nobody ordered is never built»); a script that
  counts repeats in the diary — after a week of the law, if the associations are not enough.

## Next

His «да» → the plan with substeps (skill use-development-steps §4), then 880's plan.
