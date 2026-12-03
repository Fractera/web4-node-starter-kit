# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step 901 «the test plan after 1.3.11: cards with an answer field, and the glossary of bots, apps and sites» — intake
`new-steps/901-the-test-plan-cards-with-an-answer-and-the-glossary.md` (Roma 3082 verbatim). 898 (all but 898-7 live), 899, 900 —
released as **Fractera 1.3.11** (9b6c5ab7; template custom v0.3.260), live here (e30a8983) and on fractera.ai (3c93e2de, 09:41);
dqtfc took v0.3.260. Recorded, not planned: 897 (waits his «да»), 895, 882, 883–889, 880; tests: 898-7, 894-5, 881.

## Letter to my next session (2026-12-03 ~22:50, written at a 55 % window, before the 1.3.19 build)

**Where I stand.** Released today: 1.3.16, 1.3.17, 1.3.18 (03dfbad4, templates custom v0.3.262 / native v0.1.98 / root v3.0.72).
**1.3.18 FAILED on both servers** (natives' CLAUDE.md named secret-form/proactivity never committed; the return left vectors with a
foreign key, 503) — both servers returned to their previous core by themselves. Fixed: 904-7 b159d19b (env return, loose-file stop in
rollout, OPENAI line), 906 7715f401 (generator strips absent skills in templates; the @C law «weigh the depth»; the session door's
status gives an element its model/effort). The skill **original-ideas** lives in the custom workshop (2fbbeaa, a857718 `tell-core
--deep/--deep-back`, 6d25321 scouts looked for first); root workshop 155bf45.
**Roma 3415 (verbatim):** «Теперь я хочу чтобы мы залили этот навык вместе лекарством для с прошлой проблемы жду от тебя команду для
запуска сборки» — his yes to the build. **The build was started detached at ~22:50 after a green prebuild.**
**23:00 1.3.19 RELEASED WHOLE** (Roma's press 54a9ae8e): Fractera main = fork main = 6f52d5a2; custom v0.3.263, root v3.0.73; natives
auth v2.4.52, data v2.2.40, storage v1.1.60, embeddings v0.1.39, cache v0.1.53, stripe v1.3.52, market v0.1.10. Servers card 8a96dbfd
(answer card) waits Roma — his servers' answers come back into it; on a failure: read the report, fix at once.
**(done) Next action after the build:** `bash logs/906-release-1319.sh --check` (custom v0.3.263, native v0.1.98 skip, root v3.0.73, pins,
natives rollout with 5 files, root element instruction, core) → card `npm run ask-person -- --run "bash logs/906-release-1319.sh"`
«Выпусти Fractera 1.3.19: нажми «Выполнить»» → WATCH it to RELEASE_DONE (a background loop on person-run status) → verify tags and heads
→ the servers card «Обнови fractera.ai и aifa.dev до Fractera 1.3.19» (answer card). Roma then deletes old Редиска, births a new own app
on the server: «Свободен» → «Взять себе»/«Поделиться», the invitation's own form.
**Open, said to Roma:** born custom elements do not take new templates by themselves (offer); 905 intake (pins:verify on clean clones,
the instruction travels whole) — next update; LinkedIn's terms unread; the deep mode not proven live.
**Clues:** a core build ONLY by `node scripts/spawn-free.mjs scripts/serve.mjs rebuild`, only after Roma's explicit yes (the law 3319);
uncommitted core code stops every release script — stash or commit before a card; `git -C WEB4-ITEMS/...` and writing into an element
folder are refused by the classifier — such work rides inside Roma's release script; a Telegram reply's quote never reaches me.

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
