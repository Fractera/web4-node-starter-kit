# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-09 ~13:00 Canary — written at 55 % of the window, by me for myself)

**The bot moved:** the architect now reads me in @Fractera_build_mc47x_bot, chat_id **9296863226** (`npm run person` says so; the old
chat 90413601 is gone). Use what `npm run person` prints.

**934 — the install engine (the channel post's cycle), built, NOT released.** All of it is in the fork's branch `workbench`
(`aifa-agi/web4-node-starter-kit`, HEAD 51da02fa); Fractera main and the fork's main are still 1.3.32. Pieces: old-node.mjs,
install.sh/install.ps1, install-window (+ nine languages E6: words.js, talk.json, commands.json), install-agent + handover, README/
fractera-launch.md/CLAUDE.md head. Rehearsal (`sh install.sh --rehearsal`, word «репетиция») proven on this Mac via the Claude Code CLI
(~/fractera-test). ⚠️ install.ps1 has NO rehearsal switch and has never run on Windows.
**938 — the GitHub key from Telegram, live on this node:** core 1e6ff064 + 39389d36 (kind `github`, the Fractera-writer guard, three
windows, the Mini App row «Свой ключ элемента»); templates custom v0.3.285 / native v0.1.103 released by Roma's press and pinned; dqtfc
(«Рома 2») took v0.3.285 and is deployed; its live screen sent (4888). His phone try of the form — not reported yet.
**Prebuild:** green after two old 934-E4 reds fixed (ae944c93, 09b148fe).

**Now (12:51, 09.12):** fractera.ai's main agent asked (via Roma, file for-mac-windows-test-question) what to test on Windows. My answer
(file sent to Roma, msgs 4–5): the real pass from `https://github.com/aifa-agi/web4-node-starter-kit/tree/workbench`, no rehearsal on
Windows; «Старт» is the bot's, not the channel's (his pinned post says «канал»). fractera.ai's agent will lead the Windows test with Roma
and send measurements back as a file.

**Next action:** wait for the Windows measurements; fix what install.ps1 stumbles on (in the core, workbench), re-prebuild; then ONE
Fractera release with 934 + 938 (Fractera main first, then the fork's main; pattern logs/873-release.sh; the classifier refuses my own
pushes to Fractera → a run card «Выполнить» like logs/938-*.sh). After the release: fractera.ai updates, its root takes its own GitHub key
in the new form, its agent makes the install button (ru → t.me/hello_agentic_world, others → _<lang>, any other → _en; Roma 4858).
Open card: none. The old install windows on this Mac (pids 75813 ~/fractera — the one-press removal!, 90260 rehearsal) may still run.

**Clues:** one card at a time, a question is a card and the last message; no message storm; mocks at 390 px before a release
(scratchpad pattern m938/build.py from 929's live markup); never read element code (git -C WEB4-ITEMS/... was refused as oversight);
template releases and Fractera pushes only by Roma's run-card press.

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
