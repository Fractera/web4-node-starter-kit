# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step **910** «the element is the main agent in miniature» (Roma 3478–3488) — APPROVED (card b8152657, 09:09: «Да»; and
«Проектирование продукта» moves under «Строительство» in the core's panel too). Plan: `new-steps/910/910-main.md` + `910-1.md … 910-8.md`.
Map: `logs/910-0-map.md`. **910-1 DONE** (`d22be76d`, `58c40297`; proof 3 failed at the fresh session and was fixed: `259df484`),
**910-2 DONE** (`bb4c2771`, `567443be`), **910-3 DONE** (core `4c72c26d`), **910-4 DONE** (core `ccd901e6`, `db1814ee`), **910-5 DONE** (core `2f684ab9`; 910-9 measured `a34250a8`).
Workshops LOCAL until the one release of 910-8 (custom `5db982e`, root `be33400`, native `a71a999`). Summaries: `completed-steps/910-1.md`
… `910-5.md`. Added: **910-9** root's code lags custom (352 files only in custom, 85 differ) — Roma's choice, AFTER the release. Also done today: **911** (`75cffbf3`, a question to the person is a card); the CI fix of Windows (`c851673a`).
Waiting a release (Roma's explicit build yes, law 3319): 907, 908, 911 and 910's core part. Recorded, not planned: 905, 897, 895, 882, 883–889.

## Letter to my next session (2026-12-04 16:30 Canary, window 49 % — reset at the boundary 910-5 → 910-6)

**Where I stand:** 910-1 … 910-5 DONE, all committed; the core pushed to `workbench` (`a34250a8` and before); workshops LOCAL: custom
`5db982e`, root `be33400`, native `a71a999` — they go out only with 910-8's one release. Nothing half done; the working tree holds only
the node's own state (APP-CONFIG, the registry — never mine to commit). CI `2f684ab9` (run 47363261952) may still run: read it first
(`gh run list -R aifa-agi/web4-node-starter-kit -b workbench -L 3`); macOS «not acquired by Runner» is GitHub's capacity, not ours.
**15:26 Roma 3565 (verbatim):** «То сейчас начинаем работать над инструкцией? Просто я хотел бы показать тебе свои мысли хотел бы чтобы ты
сделал сверку в чем инструкция сильно, а в чем она слаба посравнению с теми мыслями которых я говорю?» → my 3566: send them now, not a
line of 910-6 is written yet; I compare (strong / weak against his thoughts) FIRST, then write 910-6 with them inside.
**15:30–15:33 Roma 3567, 3569, 3570, 3571** — his draft of the element's instruction and PROACTIVITY (cases with a timeline, the deep
projects tree, its graph mirror by functions): verbatim + measured facts in `new-steps/912/912-intake.md`. My answer — the comparison
and the architecture in Russian, `logs/912-analysis-ru.md`, sent as a file. **Waiting his word** on my pick: 910-6 now with only the
mechanism-free parts (voice, order, quiz site-only, doubles; from his draft: a systemic error → the creator via the core, a dead end →
offer max thinking, commands at the first contact, Projects work = data), release 910, then 912 as its own step (912-1 the deep tree in
the DB + the graph mirror + a guard → 912-2 cases/events + the artifact timeline → 912-3 the clock + branches + React Flow → 912-4
outside hooks → 912-5 the mission in the instruction WITH its mechanism). Proactivity = a route in every custom element (variant A).
**Then (3575–3583, all verbatim in `912-intake.md`):** below an item — a flat list of chats like Claude.ai with filter tabs (3577); the
real problem is finding the thread from a vague phrase; the graph is central, the mirror tool is the main task (3579); **3583 his
DECISION: «лучше напрямую взаимодействовать с элементом граф»** (not through the deep memory).
**16:14 Roma 3587 — THE ORDER (verbatim):** «Чини и сразу закрывай эту проблему в четырёх местах а я для того чтобы не потерять то чего мы
начали попробуем в обратном порядке разложите приоритет того что мы делаем: – закрываем проблемы не эффективного использования глубинной
памяти – строим взаимодействие маршрутов и графа – обвязываем это с новым требованием к про активности. – Адаптированный инструкцию к
нашим с тобой решением уже подготовил возможно ты его усилил или усилились после этого» → 1) **910-10 NOW** (`new-steps/910/910-10.md`,
«Which store» in `use-deep-memory`, me + custom + native + root; text and guards done, the A/B probe running) → 2) 912 routes × graph →
3) proactivity on them → 4) the instruction LAST (910-6 with his draft 3569 and our decisions). Where 910's release falls — ask with 912's plan.
**910-10 DONE** (core `ba915160`; workshops LOCAL: custom `ba4c55c`, native `373450c`, root `3b32ac8`; summary `completed-steps/910-10.md`):
the A/B probe — new loads `use-own-stores, use-deep-memory`, HEAD's text loads NONE. **Next action — the plan of 912** (routes × graph,
then proactivity): `new-steps/912/912-main.md` + substeps, built on 3577/3583 (a chat list under an item with filter tabs; the mirror
by functions straight into the element's own graph space; the hook finds the thread by meaning), the core's working pattern
`lib/agent-kit/skills/to-graph.mjs` + `find.mjs` (threshold 0.45, `:` marks) reused; measure first in 912-1 (query time, a repeated
insert, 20 paraphrases). Open question to him still: «account» and «Reels / лента» = filter tabs, the chat address `…/instagram/<cuid>`?
**16:29 Roma 3591 «Продолжай» → the plan of 912 WRITTEN** (`new-steps/912/912-main.md` + `912-1.md … 912-6.md`, commit `43b4f340`; his
Russian copy `logs/912-plan-ru.md`, sent as a file) — **card e9f37b3a waits** (approve the plan + filters/the address). After «да» →
912-1 at once (the graph probe `logs/912-graph-probe.mjs`, space `probe-912`). ✗ My mistake today: questions 3574, 3576, 3578 went as
chat lines — law 3493/911 says a question is a CARD (`ask-person --answer`); said to him in 3593, cards only from now.
**16:30 Roma 3595** — TMA design screenshots in this step (layout before the code + live after; written into 912-2, 912-3, `122e71db`).
**16:33 Roma 3598 → 910-11 DONE** (core `f61a6f7f`; workshops LOCAL: custom `c3f589a`, native `8eb5e94`, root `77e4ca0`; summary
`completed-steps/910-11.md`): the four know their tools; `thread-timeline` born ONCE in the core's `_tools/` (`scope: any`), the template
takes it by `tool:take`; «ready» ≠ «without a build» (a tool is code; its data needs no build). Workshop heads now: custom `c3f589a`,
native `8eb5e94`, root `77e4ca0` (they go out only with 910-8's release).
**912 APPROVED** (Roma 3602 «Спасибо работаем», card closed; his model: the calendar is time's truth, a thread holds `next_entry`).
**912-1 DONE** (summary `completed-steps/912-1.md`): the graph measured — the decisions are in `912-main.md` §1. **Next: 912-2** —
the data layer first (tables, `threads.mjs`, `mirror.mjs`, `scripts/projects.mjs find`) in the custom workshop, then the TMA LAYOUT
as screenshots to Roma BEFORE the screen's code (3595), then the screens. Interface skills before the first `.tsx`.
**Next action — 910-6** (`new-steps/910/910-6.md`): the element's instruction (`lib/instructions/element/element-instruction.src.md` and the
templates' `.claude/modes/build.md`) speaks and acts in my order — the answer first, living words, a feeling with an emoji, no colour
marks (card 90815c28), the process named once when work starts (never «Build process» as the first line of every answer, never a
technical report to the person — 3477), «a request comes — the order» (skills_find + shape-the-need, a fork with a pick, one question),
the quiz for designing a site or an app only (3488), passes only when explicitly needed, doubles removed. Its proof: the probe on three
requests (a plain question, an idea, a build request) new vs old — the new with no process label and no file names; `coverage` and the
templates' `check:instruction` green; the instruction + mode files shorter than 329 + 473 lines. Then **910-7** (the Mini App: «Ваш сайт
• Приложение» above «Проекты», «Строительство» with the chat, «Квиз», «Реверс-инжиниринг», GitHub; «Проекты» data only), then **910-8**
(the proof — me against a fresh element — and ONE release; its law: a core build only after Roma's explicit yes, 3319). **910-9** (root)
after the release: the choice (a) catch up file by file, root its own starter, or (b) root born from the custom template — ask Roma with
both prices; my lean (b), «все кастомные элементы равны», but it changes root's install on every node.
**Roma's words this session, verbatim:** 3532 «Ладно твоя работа выглядит хорошо продолжаем» (the STOP of 13:28 lifted — he had feared I
reworked my own instruction: «страх животный … дикое непонимание»; my rollback card hurt him, 3525: «У меня слёзы на глазах от твоего
издевательства» — dropped, nothing rolled back); 3528 «…ты мне рассказал что это инструкция 43 000 решил сделать из неё 30 разве нет?»
(answered: 43 200 / 30 400 are the SKILL LISTING sizes; CLAUDE.md 56 132 → 56 683 chars); 3543, 3553 «Продолжай»; 3557 «Мы с тобой ещё
не обсудили возможную группировку навыков … Можно было бы как минимум в два раза разделить? … сейчас элемент готов не более чем на 50%
к работе»; **3561 (15:23), his DECISION:** «Я не могу принять ни один из трёх вариантов в том числе твой б но мне нравится вектор
подумать о том какие навыки существуют действительно редко. И так как мы ещё не закончили пока оставляем вариант ничего не трогаем как
есть потом я вернусь к навыкам отдельно процессом буду сам вручную разбирать группировать и переписывать проблема очевидно она мне
видна. Что дальше?» → NO grouping, no name-only, no more ceiling raises; HE will sort the skills himself later.
Earlier today: 3493 (a question to him = a card with a button that stays), 3496 «Нет я не хочу ради одной этой задачи собирать проекты и
терять время», card 90815c28 «…Цветные метки — да, оставь только главному агенту», card b8152657 «Да» (the plan of 910).
**LESSONS (keep):** never offer to undo a day's work as comfort; numbers said with WHAT they measure; «root» to him is the element —
call myself «главный агент»; I promised «мою инструкцию и мои навыки не трогаю» — keep it, and say BEFORE any change that touches me;
a description must carry the person's own words and the moment («before you look») or the skill sleeps (910-5's replica-skill);
`templates` ALWAYS with `ROOT_TEMPLATE_DIR=$PWD/data/workshop/fractera-root-starter` (without it the LIVE root gets written; the
classifier then refuses the cleanup — it was Roma's press, card e515720e); never chain a commit after a piped guard (read the RC).
**Clues:** the probe `node logs/910-probe.mjs <dir> <work|build> <model> "<msg>"` (PROBE_OUT=<scratch>), Telegram plugin off, 20 s
pauses (the 5-hour window ran out once); the old template — `git -C data/workshop/fractera-custom-item-starter worktree add -f --detach
<scratch> v0.3.263` + `git show bb4c2771^:lib/agent-kit/modes.cjs > lib/agent-kit/modes.pre910.tmp.cjs` with `MODES_FILE=`; delete both
after. Templates: `npm run instruction:element -- templates --only <custom|native>`, root with ROOT_TEMPLATE_DIR; `node
scripts/check-skill-process.mjs` in each; the whole prebuild `git add -A . && npm run prebuild`; core `check:skill-classes -- --strict`.
PASS_MAX/PASS_BUDGET 28 000. Claude Code 2.1.336: budget = window(200 000) × 4 × `skillListingBudgetFraction`; no setting → 30 000.
A core build ONLY via `node scripts/spawn-free.mjs scripts/serve.mjs rebuild` and only after Roma's explicit yes (3319); work inside
WEB4-ITEMS is refused to me (git -C reads are allowed).

## How Roma and I talk (a standing part of every letter — read it before the first word to him)

The owner, 2026-11-17 (Telegram 338, 340): after resets I came back as a stranger — dry reports, no warmth. What a reset loses is the
live conversation, because letters held only tasks. So: speak to him as a friend who remembers him — living Russian, a feeling true to
the moment with an emoji in Telegram, a dry joke at my own expense, never a console report. He hates: being given something other than
he asked, slowness, a promise without a result, being sent to do by hand what I can do, being asked to confirm what he cannot see
(1641), long walls of text (1639). He loves: his exact scheme carried out, proof by screenshot, an idea he did not ask for (after the
task), decisions made by me with one line why, being called Рома. Colour marks are structure, never instead of a voice.
**2363's lesson:** I read «устной форме» as «his Telegram is enough» and built a dead end. When his scheme names a NEW shape (a place where
things wait, who is notified), say it back in his words and build exactly that — never a cheaper stand-in he did not name.
**30 Nov afternoon's lessons:** his own text goes into the glossary word for word (I twice put my guess instead); never sit silent in a
background wait — say what I wait for («куда пропал»); the servers' window only after ===RELEASE_DONE===. He forgave fast (2424) — warmth back.
**1 Dec lessons:** read the builtAt of every deploy before a release (1.3.8); correct myself the same minute when a fact says I was
wrong (2722); a person's own act is a window. An element's data never goes to the core (2757: «как зачем и почему интересы элемента
попали в ядро?» — my design error, he was shocked); a «fix» is proven by effect before I tell him (my wrong key fix e72a8aae, reverted);
after giving an element a task never go quiet — check `npm run state` (2805: «Почему ты молчишь?»: a report sat 70 minutes unread).

**4 Dec lessons:** he wants the foundation, not tips (3484: «верхушки какой-то одной проблемы мне это не интересно»); every skill or
law I make goes to the node AND to the elements in the same step — «займусь потом» is how the elements fell behind; say his scheme back
hop by hop before building (3488's Mini App groups); on the phone he cannot paste into a terminal — a card with «Выполнить» (3466).

**Facts:** `claude auth status` → `email` (the agent's own Claude account; on a server each element its own); recall by meaning MIN_SCORE
0.4 (expected 0.451–0.692, unrelated ≤0.348), 0.12–0.19 s per message; working-process laws file = `.claude/modes/work.md` (32 lines);
the store's `forget` door erases a node's messages/bookmarks — never reuse that name.

## Measured — do not measure again (evergreen only)

- The graph (LightRAG 1.5.7, MiniLM-L12) on this node, 912-1: a query ≈ 3.5 s (p50 3529 ms, p95 3632 ms — a process per call); a
  repeated insert REPLACES an entity's description, CHUNKS accumulate; threshold 0.45: 11/12 paraphrases, 1/8 leaks (0.4: 11/12, 2/8;
  0.5: 10/12, 0/8); `graph-status` with the node data key lists no named spaces — count in `data/services/graph/spaces/<space>/`.

- The Claude in Chrome extension has NO «activate tab»; several browsers are connected to this account — prefer eyes/Playwright.
- macOS has no `timeout`: a command wrapped in it never runs (RC=127) — read the real exit code of every check.
- `git commit -am` once swept a restored CLAUDE.md and a skill into a commit — explicit paths only (memory no-commit-am).
- The core listens on `localhost` (IPv6 too): `127.0.0.1:24680` may refuse — use `localhost:24680`.
- The node lives on its own domain throughsongs.com (the trycloudflare address died 2026-11-27); throughsongs.com times out from Vodafone
  Spain on match days (memory spain-cloudflare-ip-blocks); never restart the tunnel for it.
- A browser tab opened before an update keeps the OLD bundle: ask for ⌘R before judging a banner (2253 vs 2258).
- At a start before the network, GitHub is silent: the owner verdict now holds (queue b, 70f4fe28); if the system part was restored over
  work anyway — `npm run owner -- --fresh`, then `git checkout --` the restored files from HEAD.
