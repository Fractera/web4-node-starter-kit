# 912 — the projects tree goes deep as chats, mirrored into the graph by functions, and the threads move on the clock (PLAN)

Intake with Roma's words verbatim (3565–3587) and the measured facts: `912-intake.md`. His order 3587: 1) the deep memory — done as
910-10 · **2) routes × graph** · **3) proactivity on them** · 4) the instruction LAST (910-6 with his draft 3569 and our decisions).

## 1. Retelling and decisions
Below an item of the Mini App's Projects (Instagram) lives a flat list of CHATS, like Claude.ai's, filtered by tabs (Reels / Лента).
A chat is a THREAD: its card (title, place, state, last event, next step, a two-sentence summary), its events (append only, a branch is
an event with a parent), its page with a timeline (newest on top). The structure is the element's DB; every change is mirrored by
functions into the element's OWN graph space, and a vague phrase of the person («продолжим токенизацию») finds its thread by meaning
before the agent reads the message. Then a thread's next step moves on the element's clock.
- Roma's decisions used: 3577 (a chat list with filter tabs below an item; the problem is finding the thread), 3571 + 3579 (the mirror
  by functions is the main task; «не только искусственный интеллект»), **3583 «лучше напрямую взаимодействовать с элементом граф»**.
- I assume that «account» and «Reels / Лента» are filter tabs over the list, not levels: a chat's address is
  `/<lang>/tg/projects/<group>/<item>/<cuid>` and stays when its tags change (asked in 3578, not answered yet — the approval asks again).
- My decisions, one line why each:
  - a chat is a thread record, never a separate Claude session — a switch costs one brief, not a fresh start (said in 3578);
  - the threads and events in the element's tables, the graph only their mirror — an exact list or filter is SQL; meaning with
    neighbours is the graph (910-10 «Which store»);
  - the mirror writes through a queue flushed by the element's own server — a graph query MEASURED 3.5 s (912-1: p50 3529 ms);
  - 912-1's verdicts: the card is the Thread ENTITY's description (a repeated insert replaces it in place); chunks only for events
    (they accumulate — measured); `find` at threshold 0.45 (11/12 inside, 1/8 outside); the per-message hook compares the message
    with the cards' vectors LOCALLY (the graph's own model, ≈ 0.2 s like the base recall) — never 3.5 s before every message;
  - a thread's place is a filter facet + its item; new tabs need no build;
  - items stay in `items.json` in 912 (they work; their move to the DB is recorded as a debt) — 912 keeps to its result;
  - the thread search rides the core's per-message hook next to the interests line, calling the element's OWN script;
  - the timeline is a TOOL born once in the core's `_tools/thread-timeline/` (`scope: any`; list view; React Flow only for deep
    branches) and TAKEN into the template by `npm run tool:take` like voice input (Roma 3598) — nothing like it exists (`parts_find`).

## 2. Reused (paths that open)
- The graph from code, proven on the skills base: `lib/agent-kit/skills/to-graph.mjs` (rows → a ready graph, `file_path` marks with
  `:` — LightRAG keeps only what follows the last `/`, 595-1) and `find.mjs` (mode `mix`, `threshold` 0.45 measured 626-7, keywords by
  a function); the element's client `lib/fractera/knowledge.ts` (`learn`, `ask`, `knowledgeStatus`) — custom workshop.
- The Mini App: `tg/_libs/projects.ts` (`projects()`, `projectPlace()` — today stops at `<group>/<item>`), `tg/_libs/projects-catalog.mjs`,
  `tg/_widgets/dynamic/widget-dynamic-tg-projects/` (`screens.tsx` ItemScreen, `sort-tabs.client.tsx`, `rows.ts`), `tg/_components/`
  (`tg-list`, `tg-row`, `tg-to-chat` + the door `tg/api/context`, `tg/_libs/chat-line.ts`).
- The core's per-message hooks: `lib/agent-kit/came-from.cjs` (the section line, fresh 30 min, `HREF` up to 6 segments) and
  `lib/agent-kit/memory/recall.cjs` (recall by meaning, the interests line in parallel, a 4 s budget).
- The element's tables: ONE constant in `lib/db/index.ts` (prior art there: `tgdesk_*` — happened vs told time, bundles, store refs by
  kind); the calendar `data/cron.json` + `lib/cron/` (`node-notice`, `agent-task`, a new kind = `lib/cron/events/`).
- The probe `logs/910-probe.mjs`; `npm run eyes` for the screens; React Flow `@xyflow/react` 13.0.3, MIT.

## 3. Known limits (what breaks if ignored)
- The graph: ≈ 2 s a call (one process each); an entity cannot be deleted (a cancelled thread is a state, a probe leaves its marks);
  a `/` in `file_path` truncates the mark; a repeated insert of the same entity — replace or append — NOT measured yet (912-1 decides).
- `came-from.cjs` accepts a Mini App address of at most 6 segments `[a-z0-9-]{1,60}` after `/tg` — a cuid fits; a longer path is dropped.
- The Mini App is locked to the element's admin role and the architect (`proxy.ts`); its `tg/api/*` doors too — the thread doors the same.
- Personal data (Юля's drawer is a family matter): threads live in the DB, never in git (skill `use-personal-data`); the mirror holds a
  summary in the element's own space on this computer.
- «Behaviour nobody ordered is never built»: the queue flush and the daily sweep are ordered by 3579 — named, nothing else ticks.
- A message to a third party on the person's behalf — only their yes (912-6), the provider's rules first.
- ANTI-PATTERNS «Guards read the git index» — `git add` before every template prebuild; the hook change is core code — a core build only
  after Roma's explicit yes (3319), once, at the end.
- The custom design pass has ≈ 600 characters of skill listing left (27 386 / 28 000): no new skill — `telegram-mini-app` and
  `proactivity` grow.

## 4. Observable results (re-shaped by Roma 3614 and 3624)
1. Below Instagram a tree of any depth (an account → Reels → its files); every level is ONE screen: three numbers on top (records ·
   with tasks · tasks today) with spinners while its island loads, sorts «Новые · Активные · Срочные», the list — folders by name,
   files with a date; a new folder or file shows without a build.
2. `npm run projects -- find "STO"` names the tokenization deal with its path and state; a phrase from nowhere names nothing.
3. A file: «Перейти в чат» and «Артефакты»; its timeline newest on top — every event with its status (planned · in progress · done)
   and folding open (task · received · result); a branch deeper than one level drawn by React Flow.
4. «Перейти в чат» on a file → the agent continues that file with no question; «продолжим токенизацию» with two such files → one
   question with two buttons.
5. A planned step fires at its Cron minute: the nudge with the file's link arrives in Telegram, the step moves to «в процессе».
6. «Артефакты» shows the file's result drawn by its tool (the kit: Markdown with pictures), or stays on the dialog when there is none.

## 5. Substeps — files `912-1.md` … `912-7.md`
1. **912-1** DONE — the graph measured, the mirror's form fixed.
2. **912-2** The tree of any depth below an item in the element's tables, mirrored by functions; one screen for every level loaded by
   its island through one door; the three numbers on every level of Projects; `projects find` by meaning and words.
3. **912-3** The file: the timeline with statuses and events folded open (`thread-timeline`), React Flow when it branches
   (`flow-view`, lazy); «Перейти в чат» carries the file's brief.
4. **912-4** A vague phrase finds its file: the per-message hook line and the agent's one-question rule.
5. **912-5** DONE — Proactivity: a planned event holds its Cron entry; at its minute the nudge with the link; the status moves.
6. **912-6** Outside hooks: the door for incoming events; Telegram Business as the first channel — when the person connects it.
7. **912-7** Artifacts: «Артефакты» on a file; the core's tool `artifact-markdown` (Markdown with pictures in the element's storage)
   taken by the template; own artifact tools by a skill, their ids never collide with the kit's.
Then **910-6** — the instruction, last (Roma 3587), with his draft 3569 and these decisions; then **910-7** (the Mini App's «Ваш сайт •
Приложение» / «Строительство») and **910-8** (the proof and ONE template release for 910 + 912).

## 6. Order, dependencies, address
912-1 → 912-2 → (912-3 ∥ 912-4) → 912-5 → 912-7 → 912-6 → 910-6 → 910-7 → 910-8. The custom workshop `data/workshop/fractera-custom-item-starter`
(its `main`, local until the release; root gets it with 910-9's choice; native has no Projects tree); the core `main` → `workbench`
(the hook, the probe); the live proofs on a fresh custom element of this node, born for them and deleted after with Roma's press.

## 7. Acceptance (use-development-steps §4)
- [x] the owner's words verbatim (`912-intake.md`) · [x] the assumption marked (filters, the address) · [x] reuse by path · [x] limits
  with what breaks · [x] observable results · [x] 6 substeps, each one result · [x] order and address · [x] every substep in its file
  with two proofs named in advance, one a negative control · [ ] the owner's approval — below.

## 8. The owner's approval
Card e9f37b3a (16:29, the plan + «filters or levels?») was answered in the chat — **Roma 3602 (2026-12-04 16:41), verbatim:** «Спасибо
работаем. Я хочу уточнить но возможно это сейчас очень рано но все же скажу правильно ли мы друг друга понимаем: про активность это
инструмент который всегда связан с Cron и точно то же как база данных первичных а глубинная память вторично, точно также крон первичным
а про активность вторично? И нужно ли сейчас это где-то учитывать или кранах?» → «работаем» taken as the yes (said back to him in 3603;
the card closed); the filters stay my marked assumption until he corrects it.
**His model, adopted (3603):** time's truth is the CALENDAR (only it fires at a minute, no model); a case's state is the TABLES; the
proactivity — meaning, history, the next step in words — and the graph mirror are secondary. So a thread keeps no date of its own: it
holds `next_entry`, the id of ITS calendar entry, and the entry names its thread (912-2 schema, 912-5); two truths about one moment
are how a reminder gets missed.
Also: Roma 3595 (TMA screenshots before and after, 912-2/912-3), 3598 (`thread-timeline` a core tool taken by `tool:take`), 3600
(React Flow — the core tool `flow-view`, not an element).
**Roma 3614 (17:39) and 3624 (17:52)** replaced the screens — verbatim in the intake: a tree of any depth, one screen per level, files
hold the conveyor and «Перейти в чат» / «Артефакты», events with statuses folding open, artifacts as tools. My reading 3618 + the
mockup v2 (3619–3626) — his «Целом все правильно» (3624) accepted it; card dafac5de («＋ Добавить» on every level?) waits. The
re-shaped §4–§5 above go to him for the plan's yes before the code.
**APPROVED — Roma 3630 (2026-12-04 18:03), verbatim:** «Да это именно то что я ожидаю увидеть.» (the re-plan 3629; card ab833079
dropped — answered in the chat). «＋ Добавить» on every level — my decision, said in 3631. His question «the chat offers buttons into
the Mini App, «просроченные вчера» too?» → yes: 912-4 (buttons by a phrase), 912-5 (overdue / today / tomorrow by a function).

