# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step **914** «a matter never goes silent» — APPROVED (Roma, card 12ecf0d0, 2026-12-04 23:02: «Прекрасно,»), plan
`new-steps/914-a-matter-never-goes-silent.md`, one substep 914-1, no code yet. Step **910** stays open around it: 910-1 … 910-6, 910-10,
910-11 DONE; next 910-7 → 910-8 (the proof on a fresh element and ONE template release for 910 + 912 + 914; a core build only after his
explicit yes, law 3319); **910-9** (root lags custom) — his choice after the release. **912 DONE** (`completed-steps/912-main.md`).
**913** queued (material the person sends → our own skill, shared to all four: core, custom, native, root — Roma 3738, 3740, 3741).
Workshops LOCAL until 910-8 — heads: custom `cc8827d`, native `ebc6334`, root `4329ed2`. Waiting a release: 907, 908, 911 and the core
parts of 910 and 912.

## Letter to my next session (2026-12-04 ~23:05 Canary — written at 914's approval, window 55 %)

**Where I stand:** tonight 912 closed (912-6 narrowed: Telegram Business turned down — Roma 3717; every hand to the outside world is a
native element born on a need — 3720; the secretary → BACKLOG — 3722; the shared skill `automate-a-case` — 3724/3725), 910-6 done
(the element's instruction: his mission 3569, «чтобы наша агент элемента создавал впечатление всемогущего» 3732, proactivity as a law
with its exact road, his skills first 3738/3741 — also my §1 sealed, the process named once; the first time of a matter asked in the
same answer — 3744; core `71180d61`, `03b28acb`; live probe old/new in `logs/910-6-live/`). Nothing uncommitted of mine; the core and
`workbench` = `ca892ca1` + this letter's commit.
**Roma 3748, verbatim (the order behind 914):** «…лучше как говорится перестраховаться и поставить на будущее дату понимаешь? Нет
критического угрозы если в эту дату произойдёт повторное проверка…». His card 12ecf0d0: «Прекрасно,».
**Next action — 914-1** (the custom workshop; read the plan file first): `lib/projects/clock.mjs` — `projects add` writes a default
check (tomorrow 10:00 on this computer's clock, nudge, no model), an agreed `next --at` replaces it; a fired file check with nothing
newer re-arms itself 1 → 3 → 7 → 30 days (where the count lives — in the entry); «не напоминай про …» → quiet (the file to `waiting`,
its checks off until a time is set again); `lib/cron/events/thread-bound.ts`/`runner.ts` — the nudges of one minute go as ONE message
per person (each file its web_app button), the safety line in the same minute re-arms an open, not quiet file with no active entry;
`scripts/projects.mjs` (`add` default, a `quiet` command); the shared skill `proactivity` §3 (its one source in the core — its rule
«never a nudge they did not agree to» changes for the default check by his word 3748) and the instruction's «Proactivity» line, then
`instruction:element -- core|templates`; samples in `clock.test.mjs` with the plan's negative controls; the live minute by 912-5's road
(the workshop's dev server + a recording stub of the core's notice door). Root lacks `npm run projects` — its text only.
**Clues:** the probe `node logs/910-6-live/probe.mjs <tag> <1|2|3> <stub port>` after `node logs/912-7-live/stub.mjs <port> <fresh db>
http://127.0.0.1:1` (a refused upstream — nothing left in the node; 7 runs cost $1.645); after a probe revert the workshop's
`app/[lang]/(protectedLayer)/tg/_projects/life/home/items.json` (the agent adds items); `pkill -f "912-7-live/stub.mjs <port>"` (exit
144 is my own kill); `ROOT_TEMPLATE_DIR=$PWD/data/workshop/fractera-root-starter` for `instruction:element -- templates`; `--dry` first.
Budgets: the main agent's skill listing 38 419 of 38 500 (`check:skill-classes`; a new skill's description ≤ 200 characters); the
custom design pass 27 737 of 28 000. The core's CLAUDE.md re-sealed with `npm run check:instruction -- --seal`. 912-5's gate already
refuses an entry of a done or cancelled file (`gate` in `clock.mjs`). The 912-7 stand: `logs/912-7-live/` (`run.mjs`, `stub.mjs`,
`agent.mjs`, `left.mjs` — what the probe id owns, must be 0).
**LESSONS (keep):** a law that asks for an act names its exact command and where its data lies (910-6: «add …» elided → no file);
an outside product he never named is a question, never a plan line, and nothing is built in parallel with a say-back (912-6); every
hand to the outside world is a native element (3720); a skill or law goes to the node AND the elements in the same step; a summary
naming interface files carries «Surfaces seen» before the core's prebuild; a store is MEASURED before a design rests on it; say «listings»
not «blocks» in the template; zsh never word-splits `$VAR` — arrays `P=(…)`, `"${P[@]}"`; workshop commits carry the co-author line;
a shared skill is edited only in its `SKILL.src.md`; a question to him is a CARD; follow his LAST decision; his messages late at night
are short — «слишком много информации» (3732): the detail in a file, the message five lines.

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
