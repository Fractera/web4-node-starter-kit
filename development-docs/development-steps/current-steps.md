# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step **910** «the element is the main agent in miniature» — a full rework of the custom element's architecture (Roma 3478–
3488). Intake, his words verbatim, THE DEVELOPMENT LIST (15 items) and THE PLAN (8 substeps, files 910-1 … 910-8, waits his approval):
`new-steps/910/910-main.md`.
Done today and waiting a release: 907 (ce5b4519, 52dd13d4), 908 (e78578b1 + the desk k9u76 4aa090d/e6ccc8b, deployed). Recorded, not
planned: 905, 897, 895, 882, 883–889; 880/881-tz E1–E4 are absorbed by 910.
**911 (Roma 3493, 2026-12-04 08:47 — «Сделай это прямо сейчас потом продолжай»):** a question to the person never vanishes — it is a
card (`ask-person --answer`) with «📲 Открыть». Cause: the reset ritual's line after summary 3489 pushed it out (rule 639). Law applied
at once in `lib/agent-kit/chat.md` (every agent, next session); the rest — `new-steps/911-a-question-to-the-person-never-vanishes.md`.
The net in `progress.cjs` (a reply that asks stays; `npm run test:turn-keep`, old code deleted the question — control) is live without
a build: hooks and chat.md are read at run time. **Roma 3496 (08:53):** «Нет я не хочу ради одной этой задачи собирать проекты и терять
время. Сделал молодец продолжай основную работу по планированию глубокого рефакторинга элемента кастомного формате кастомного шаблона»
— no core build now; 1.3.20 waits; back to 910-0.
**910-0 map DONE (09:25):** `logs/910-0-map.md` (218 lines; generator and data in the session scratchpad `910/`: inv.json, classes.json).
Core 97 skills: N 16 · S= 5 · S≈ 42 · **S− 15** (missing in the element) · R 19. Measured: the main agent's listing is OVER Claude
Code's budget (73 visible skills, 41 290 chars of name+description > 40 000 → 19 skills come without descriptions); the custom build
session ~23 100 of the guard's 24 000. Sent to Roma as a file + a card with 3 questions (H2H cut? passes stay? colour marks main-only?).
**Roma's answers, card 90815c28 (09:03, verbatim):** «По первому пункту полностью согласен, всё убирай. По поводу текстов и дизайна — так
же, только в тех случаях, когда они явно нужны. Цветные метки — да, оставь только главному агенту.» → H2H cut from custom and root with
a2a; the passes design/texts/study stay as separate sessions, opened only when a task explicitly needs them; colour marks — main only.
**The plan of 910 is written (09:50):** `new-steps/910/` — 910-1 one source + class guard · 910-2 one agent · 910-3 no a2a/H2H/f2f ·
910-4/5 skill parity · 910-6 the instruction · 910-7 the Mini App (3488) · 910-8 proof + ONE release. Sent to Roma: a Russian summary
`logs/910-plan-ru.md` + an approval card. Defect found: the templates' `scripts/parts.mjs` drops the first query word without `--kind` (fix in 910-7).
**APPROVED** — card b8152657 (09:09): «Да» (and «Проектирование продукта» moves under «Строительство» in the panel too).
**910-1 DONE** (`d22be76d`, summary `completed-steps/910-1.md`): `lib/instructions/skill-classes.json` (core 97: node 17 · shared 61 ·
retired 19; template skills 72), the one source `lib/instructions/skills/` (SKILL.src.md with @K/@E/@C/@N; `instruction:element -- core`),
the guard `check:skill-classes` in prebuild (+ `test:skill-classes`), my listing 41 732 → 37 734. Defect found: the core's prebuild was
red since 908-3 e78578b1 (`arg('commit')` vs check:git-identity) — fixed; whole prebuild RC=0. Owed: at my NEXT fresh session check the
system skill listing — the 19 skills (use-chat … use-widgets) must come WITH descriptions; write it into 910-1's summary.
**910-2 DONE** (core `bb4c2771`; workshops, local until the release: custom `ca2f558`, root `8e3056b`, native `bc80d68`; summary
`completed-steps/910-2.md`): `sessionMode()` always build — one session for EVERY element (natives had `--work` via task --work too);
work.md folded into build.md; workspace/messenger groups gone (messenger was never visible); telegram-channel is one source with the
media rule; the panel's second terminal gone. Probe `logs/910-probe.mjs` (Telegram plugin OFF!) proved it with a negative control.
Defects found: 909's template commit failed its own check-dev-docs (wrapped quotes — fixed); CI windows: 3 more POSIX mode checks.
Budget room: root design pass 23 988 of 24 000 (12 left) — 910-4 shortens descriptions BEFORE adding skills.
Next: 910-3 (no a2a, H2H, f2f in custom and root; the a2a lines of my CLAUDE.md by 3486 — reseal).

## Letter to my next session (2026-12-04 ~08:50, written at the end of a long window)

**Do now — 910-0, the map (model-free, a file for Roma; he said «Все что сказано добавляй список разработки», and 3489 told him the map
comes first, then the plan cut from it):**
1. Skills: every core skill (`ls .claude/skills`, ~95) × the custom template's groups (`data/workshop/fractera-custom-item-starter/.claude/
   skills/<group>/skills`, ~70) × root (`data/workshop/fractera-root-starter`) × the shared source the core already has
   (`lib/instructions/element/skills/` — proactivity, repeated-work-to-scripts, secret-form, use-marketplace, written into templates by
   `npm run instruction:element -- templates`). Class each: node-only · shared (same / drifted / missing in the element) · element-only;
   mark the mode each element skill is seen in (`lib/agent-kit/modes.cjs` GROUPS + COMMON; vendored = build only).
2. Instructions: the core's CLAUDE.md sections × `lib/instructions/element/element-instruction.src.md` (+ the template's
   `.claude/modes/*.md`): what the element lacks, what it has twice, what is a2a/working-process (to cut, Roma 3486).
3. Interfaces: the core's panel and Pult (`lib/web4-items/item-tree.ts`, `lib/node/tg-app/page.cjs`) × the element's Mini App
   (`app/[lang]/(protectedLayer)/tg/_data/menu.json` of the custom template) — and Roma's new «Ваш сайт • Приложение» group (item 8–9).
4. Write it as one Markdown file into logs/, send it to Roma with reply files=[…], ask only where a class is unclear. Then the plan of
   910 with substeps (skill use-development-steps), agreed before code. Ultracode/subagents only if Roma confirms ultracode in Telegram.
**Also waiting:** Roma's explicit yes to the core build for **1.3.20 = 907 + 908, core only** (asked in 3439, 3447, 3472, 3489 — «можно
и после карты»). Then: a release script like `logs/904-release-1317.sh` (core only, version 1.3.20), fractera.ai FIRST (its mailbox door
must take 256 KB), the card, watch to RELEASE_DONE, the servers card. 909's template commits (custom 8433501, root 5cca9d1) are NOT
released alone — they fold into 910's template release.
**Facts measured today:** Claude Code loads `.claude/skills/<group>` plugins only in a TRUSTED folder (plugin_warnings
«project-scope-suppressed-untrusted»); the custom workshop is trusted now (Roma's «Выполнить», `logs/909-trust-workshop.sh`); the
behaviour probe is `node logs/909-probe.mjs <dir> <work|build> <model> "<message>"` (the node's own modes.cjs settings and prompt;
answers of the 909 runs: `logs/909-probe-answers.md`). The skill list budget: Claude Code gives it 1 % of the window (40 000 chars at
1M, 8 000 at 200k), the template guard caps it at 24 000 (root's design pass 23 988) — skill bodies are unlimited, only descriptions
count. A walled element on a server has its own Claude home without `claudeInChromeDefaultEnabled` → no Chrome tools (this Mac's
elements share Roma's home, where it is true). Telegram messages of a person go to the element's BUILD session (bridge.cjs 1157).
**Clues:** a core build ONLY via `node scripts/spawn-free.mjs scripts/serve.mjs rebuild` and only after Roma's explicit yes (law
3319); uncommitted core code stops every release script; work inside WEB4-ITEMS is refused to me; a Telegram reply's quoted message
never reaches me; watch release cards with a background loop on `require('./lib/node/person-run.cjs').status(root, <card>)`; a deploy's
end is `logs/deploy-state.json` `running:false` with `results` (not `npm run where`).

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
