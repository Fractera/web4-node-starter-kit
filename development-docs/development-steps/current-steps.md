# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-08 ~18:55 Canary — written at 55 % of the window, by me for myself)

**Where I stand — step 934, the install engine, built by the channel post's cycle.** Roma 4817: «Не будет какой-либо второй версии сейчас
делай в соответствии с тем циклом которой я показал если что-то уже сделал не так переделывай». The cycle (his post, 4815, recorded in
`new-steps/934/934-main.md`): the fork link alone into Claude for the computer → the install window in the browser → BotFather → the
token → open the bot → «Старт» → «Начать установку» → the install agent leads `npm run launch` in the bot → the main agent writes first,
«Пульт». Screens APPROVED (card 8b54b3e6, 18:39: «Новые экраны установщика поддерживаю»). Last commit 73da3bdd (E6); the fork's `workbench` =
73da3bdd (main is NOT moved: no release yet; his running rehearsal clone is a1f3ebf8).

**Pieces (all committed, tests green):** `scripts/old-node.mjs` (find/remove an old node; test:old-node 6/6) · `install.sh`/`install.ps1`
(+ `--rehearsal`) and `launch.mjs --base` (clean-home proof 175 s; ps1 unproven) · `scripts/install-window.mjs` + `scripts/install-window/`
(page.html in the look of root's «hello, agentic world»: #020834, rings, genie, iPhone with the Pult, blue #60A5FA; the bot card with
t.me/BotFather?text=%2Fnewbot, name HelloAgenticWorldBot, username hello_agentic_world_<6>_bot + «Скопировать»; the confirm talk
«Начать установку» in the bot; removing a node = two presses; test:install-window 8/8) · `scripts/install-agent.mjs` (pty claude
--channels, lock install-agent.json, handover; test:install-agent 5/5) · the kit's idleTick respects that lock + 937 queue fix
(test:wake-button 12/12, 13 copies) · wake reason `installed` + `lib/node/install-handover.cjs` (live only after a core build of a node) ·
README «How to install» = the post, fractera-launch.md, CLAUDE.md head (sealed 84ecc53ca2e9: install.sh; «репетиция» → --rehearsal).

**What just happened (18:48–18:52):** Roma ran Desktop with the workbench link; its agent cloned into `~/fractera`, read CLAUDE.md (then
without the rehearsal word) and ran the REAL install.sh → the window offered to remove THIS Mac's live node. I warned him (4841: do not
press «Удалить», close the tab). The auto-mode classifier refused my `kill 75813` of that window (pid 75813, ~/fractera) — it may still
run with the OLD one-press page; never work around that refusal. Fixed in a1f3ebf8 (the word in CLAUDE.md + the second press).

**Next action, exactly (21:20):** step **938** — the GitHub key from Telegram (new-steps/938-github-key-from-telegram.md). Built and
committed: the core part 1e6ff064 (kind `github`, the Fractera-writer guard, three windows, skill; test:github-key-form 7/7) and 938-5
39389d36 (the Mini App's row «Свой ключ элемента»: `/api/node/my-build` key state + act `key`, connect by `tokenFor(id)`); the custom
workshop e8b9688 (the row, approved on card 7684a62f: «Это то что нужно») and the native workshop 43f9d29 (secret-form) — both dry
releases green. The classifier refused my own `template release` (a push to Fractera's template repositories) → ONE run card with
`bash logs/938-release-custom-0285-native-0103-and-core-build.sh` (releases with his gh key, the pins, push workbench, the core build
detached — the press is his yes to the build, said on the card), offered at 21:40 as run card **79097045** after the core prebuild went green (RC=0 on the third run: two old 934-E4 reds fixed —
ae944c93 the node-key guard names install-agent.mjs, 09b148fe «block» → «cut off»). After the build: offer v0.3.285 to one custom element (`npm run template -- offer custom <id>`), its row live
at 390 px → screenshots to Roma; then fractera.ai's button via the release. The Windows real pass of 934 waits for Roma at that computer.

**E6 — nine languages (Roma 4853, 19:30; plan in 934-engine-plan.md):** the window (`scripts/install-window/words.js`, browser's
list), the bot's first talk (`talk.json`, Telegram language) and the bot menu (`commands.json` what.<lang>) in ru en de es fr it pt tr zh,
else English; test:install-window 11/11, check:agent-kits green (934-E2's four unmarked sends marked 639 — the prebuild would have failed),
eyes de/tr/zh/fr screenshots looked at; `npm run eyes -- --locale <tag>` is new. The node's panel and its own service lines stay en/ru —
a separate step after the release, his word first.

**Clues to keep:** Roma 4806 — one short question at a time, no stream of replies (memory no-message-storm); a question = a card, the
last message. Measured: the CLI in a clean home is NOT signed in (Desktop sharing unmeasured). Telegram usernames: letters, digits, _
only. The test bed: `/private/tmp/claude-501/s/062015533784/scratchpad/e1/` (clone + clean home with Node, CLI, Bun, plugin). Never run
the install window in this core's folder (it refuses: launch.json started) and never press «Удалить» against `/Users/romanbolshiyanov/
web4-node-starter-kit`. Step 937 summary: completed-steps/937-sleeping-bot-queue.md (rides the next core build).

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

**4 Dec night (912-6):** a product he never named (Telegram Business) rode into a plan line from MY reading of his words — «какого черта»
(3717); it is a question of the say-back, never a plan line, and nothing of it is built until he answers. A channel to the outside
world is a native element born on a need (3720) — our own law §3, which I forgot.
**4 Dec lessons:** he wants the foundation, not tips (3484: «верхушки какой-то одной проблемы мне это не интересно»); every skill or
law I make goes to the node AND to the elements in the same step — «займусь потом» is how the elements fell behind; say his scheme back
hop by hop before building (3488's Mini App groups); on the phone he cannot paste into a terminal — a card with «Выполнить» (3466).

**Facts:** `claude auth status` → `email` (the agent's own Claude account; on a server each element its own); recall by meaning MIN_SCORE
0.4 (expected 0.451–0.692, unrelated ≤0.348), 0.12–0.19 s per message; working-process laws file = `.claude/modes/work.md` (32 lines);
the store's `forget` door erases a node's messages/bookmarks — never reuse that name.

## Measured — do not measure again (evergreen only)

- The storage and an element's picture, 912-7 (`logs/912-7-media-probe.mjs`): `visibility=private` is unreadable even by its owner
  (`/media/<id>/file` 404, no other door); the default `public` is read ONLY by the owner's key (another element 404, no key 401, not
  in another's list) — and the element's open route `/api/media/<id>/file` serves it to anyone holding the id.

- The thread search on the live graph, 912-2 (`logs/912-2-graph-probe.mjs`, space `probe-9122b`): the graph alone 10/13 paraphrases,
  bare «STO» → nothing even when the thread says STO, «с комодом» → the Lanzarote hotel; merged with the words layer 12/13 (miss: an
  English paraphrase of a Russian thread), outside 1/8 («рецепт борща» → graph noise, g2+w0 like true English hits — no clean cut);
  a card change re-sent with the same anchor: +0 chunks, a new event +1; the query answer's mark is `file_path` (`origin` = «node»).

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
