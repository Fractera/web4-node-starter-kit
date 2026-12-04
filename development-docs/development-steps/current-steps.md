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
**910-2 DONE** (`bb4c2771`, `567443be`), **910-3 DONE** (core `4c72c26d`), **910-4 DONE** (core `ccd901e6`, `db1814ee`), **910-5 DONE** (core: the commit of its summary).
Workshops LOCAL until the one release of 910-8 (custom `5db982e`, root `be33400`, native `a71a999`). Summaries: `completed-steps/910-1.md`
… `910-5.md`. Added: **910-9** root's code catches up with custom (before 910-8). Also done today: **911** (`75cffbf3`, a question to the person is a card); the CI fix of Windows (`c851673a`).
Waiting a release (Roma's explicit build yes, law 3319): 907, 908, 911 and 910's core part. Recorded, not planned: 905, 897, 895, 882, 883–889.

## Letter to my next session (2026-12-04 15:20 Canary — 910-4 done, 910-5 next)

**The STOP is lifted — Roma, Telegram 3532 (13:38 Canary), verbatim:** «Ладно твоя работа выглядит хорошо продолжаем». Before it, at
13:28 (terminal) he feared I had reworked my own instruction for the element («страх животный … дикое непонимание»); my rollback card
ccd0afa9 hurt him — 3525 «Почему ты мне показал окно в котором ты задаешь мне вопрос про то что ты должен вернуть инструкцию назад. У
меня слёзы на глазах…» — I DROPPED it, nothing rolled back. 3528: «Единственное что ты должен был сделать с главной инструкцией это
рассказать о том что руут и кастом не работают с продажей а2а, н2н в них тоже нет… ты мне рассказал что это инструкция 43 000 решил
сделать из неё 30 разве нет?» — answered from git: CLAUDE.md 56 132 → 56 683 chars (+21/−18, `4c72c26d`); 43 200 / 30 400 are the SKILL
LISTING sizes, not the instruction. 3530 «список … был избыточным из-за чего некоторые навыки не читались? Полечили так?» — yes.
**LESSONS (keep):** never offer to undo a day's work as comfort — it reads as «let's break it»; say numbers with WHAT they measure;
«root» in my words means the element root to him — call myself «главный агент», never «root».
Earlier today, verbatim: 3493 (08:47) «…те вещи когда ты обращаешься ко мне с вопросом или хочешь получить подтверждение должно
содержать кнопку внизу каждого сообщения и не должны исчезать из ленты…»; 3496 «Нет я не хочу ради одной этой задачи собирать проекты
и терять время»; card 90815c28 (09:03) «По первому пункту полностью согласен, всё убирай. По поводу текстов и дизайна — так же, только в
тех случаях, когда они явно нужны. Цветные метки — да, оставь только главному агенту.»; card b8152657 (09:09) «Да».
**CI `e46cb955` (run 47344018960):** ubuntu ✓, windows ✓ (the `c851673a` fix holds), macOS «not acquired by Runner» — GitHub's capacity.
**910-4 DONE (15:20 Canary):** six element skills from the one source (help-in-browser, shape-the-need, research, use-deep-memory,
provider-rules, use-dynamic-pages; @C/@N variants), `memory.md` one clause (an element keeps its own work in its own space), Chrome on
in an element's own Claude home (markOwnHome + test), custom got impeccable + design-taste-frontend, PASS_MAX/PASS_BUDGET 26 000 (my
decision, the reason in the guard), root WITHOUT know-the-owner (my decision: it is for an app of its own). Probe: 6/6 load their skill,
old v0.3.263 0/6. Summary `completed-steps/910-4.md`. Pushed to `workbench` (`db1814ee`), CI run 47359290734.
**Root restored by Roma's press** (card e515720e, 15:01 Canary): `logs/910-4-root-restore.sh` rc 0 «===ROOT_RESTORED=== root is clean at
6feec48»; `git -C WEB4-ITEMS/user/root status --short` empty — the template debris (mine 13:51 + 2026-12-03 19:50) is gone.
ALWAYS `ROOT_TEMPLATE_DIR=$PWD/data/workshop/fractera-root-starter` for `templates` (910-8: the builder must refuse without it here).
**910-5 DONE (16:00 Canary):** nine element skills (content-factory, own-agents, adopt-suggested-skill, fractera-vs-anthropic,
helpful-links, why-i-am-alive, use-route-parameters, review-page, use-pwa); probe 6/6 after one description fix, v0.3.263 0/3; no shared
skill owed; pairs NOT merged (told Roma 3554); PASS 28 000 = the LAST raise. Summary `completed-steps/910-5.md`.
**Roma 3557 (15:12), verbatim:** «Мы с тобой ещё не обсудили возможную группировку навыков например строительные навыки которые так редко
будут использоваться если пользователи занимаются проектами и наоборот. Можно было бы как минимум в два раза разделить? Или все же ты
против потому что у резать я думаю это не лучший вариант у нас по моим планам ещё будет много дополненийя думаю что сейчас элемент готов
не более чем на 50% к работе». My answer 3558: fork А (two groups, a restart on a switch — brings back 910-2's split) · Б (one session,
rare build skills NAME-ONLY in the listing via Claude Code's `skillOverrides` «name-only», their purpose already in build.md's row —
the list ~half, no restart; a live probe that they still wake) · В (nothing until ~40 000). MY PICK Б, asked «сразу после 910-5?» —
WAITING for his word. If yes: a new substep (910-10) — which skills go name-only (rare build ones), where the node writes
`skillOverrides` (element-isolate beside the budget fraction), the probe before/after with a negative control.
**Next:** Roma's answer on Б → 910-10 or straight to **910-9** (root's code: 352 files only in custom, 85 differ — a choice for Roma, see its plan) → 910-6 … 910-8. CI `db1814ee`: ubuntu ✓ windows ✓ macOS not acquired (GitHub); `2f684ab9` run 47363261952.
The subscription's 5-hour window ran out once in the 910-4 probe — run probes with 20 s pauses from the start.
**Clues:** the probe `node logs/910-probe.mjs <dir> <work|build> <model> "<msg>"` — Telegram plugin OFF; the old template as a
worktree (`git -C <workshop> worktree add -f --detach <scratch> v0.3.263`) and the pre-910 modes as `lib/agent-kit/modes.pre910.tmp.cjs`
(`git show bb4c2771^:lib/agent-kit/modes.cjs`; it must sit beside the real one — relative requires) with `MODES_FILE=`; delete both
after. The listing probe (Claude Code's own debug line + the model's view): `scratchpad/listing-probe/probe.mjs` pattern — `claude -p
--model haiku --settings '{telegram off, disableAllHooks}' --strict-mcp-config --debug-file …`, grep «Skill listing over budget».
Claude Code 2.1.336 facts: budget = window(200 000) × 4 × `skillListingBudgetFraction`; without it a server flag (30 000); over it
whole descriptions drop, recently used kept first; `skillOverrides` value `name-only` exists. NEVER try a mutating node command on a
real element before reading its kind (I flipped k9u76, a native, and reverted it — 910-3 «Mistakes»). zsh does not split `$a`:
`${=a}`. A template's prebuild: `cd data/workshop/<t> && git add -A . && npm run prebuild`; `check:skill-classes -- --strict`.
**Clues kept:** a core build ONLY via `node scripts/spawn-free.mjs scripts/serve.mjs rebuild` and only after Roma's explicit yes (law
3319); uncommitted core code stops every release script; work inside WEB4-ITEMS is refused to me; watch release cards with
`require('./lib/node/person-run.cjs').status(root, <card>)`; a deploy's end is `logs/deploy-state.json` `running:false` with `results`.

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

- The Claude in Chrome extension has NO «activate tab»; several browsers are connected to this account — prefer eyes/Playwright.
- macOS has no `timeout`: a command wrapped in it never runs (RC=127) — read the real exit code of every check.
- `git commit -am` once swept a restored CLAUDE.md and a skill into a commit — explicit paths only (memory no-commit-am).
- The core listens on `localhost` (IPv6 too): `127.0.0.1:24680` may refuse — use `localhost:24680`.
- The node lives on its own domain throughsongs.com (the trycloudflare address died 2026-11-27); throughsongs.com times out from Vodafone
  Spain on match days (memory spain-cloudflare-ip-blocks); never restart the tunnel for it.
- A browser tab opened before an update keeps the OLD bundle: ask for ⌘R before judging a banner (2253 vs 2258).
- At a start before the network, GitHub is silent: the owner verdict now holds (queue b, 70f4fe28); if the system part was restored over
  work anyway — `npm run owner -- --fresh`, then `git checkout --` the restored files from HEAD.
