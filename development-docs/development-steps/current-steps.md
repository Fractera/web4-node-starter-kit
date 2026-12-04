# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step **912** «the projects tree goes deep as chats, mirrored into the graph, threads on the clock» — APPROVED (Roma 3602,
re-planned by 3614/3624 and approved again by 3630 «Да это именно то что я ожидаю увидеть»). Plan `new-steps/912/912-main.md` +
`912-1.md … 912-7.md`; intake with every word of Roma 3565–3635 verbatim: `912-intake.md`. **912-1 DONE** (`5345dfc1`), **912-2 DONE**
(workshop `89b2161`, `0ed5ac6`, `2ee2f4b`, `47175b9`; native `c1893c1`, root `9108e93`; core `1b36a149`; summary `completed-steps/912-2.md`).
Next: **912-3 ∥ 912-4**, then 912-5 → 912-7 → 912-6. Step **910** stays open around it: 910-1 … 910-5, 910-10, 910-11 DONE; 910-6 (the
instruction) → 910-7 → 910-8 (the proof on a fresh element and ONE template release for 910 + 912) come AFTER 912.
**Roma's order 3587:** deep memory (done) → routes × graph (912-2…912-4) → proactivity (912-5, 912-6) → the instruction LAST (910-6).
Workshops LOCAL until 910-8 — heads: custom `47175b9`, native `c1893c1`, root `9108e93`. **910-9** (root lags custom) — Roma's choice
after the release. Waiting a release (his explicit build yes, law 3319): 907, 908, 911 and 910's core part.

## Letter to my next session (2026-12-04 ~18:55 Canary, window ≈ 70 % — reset at the boundary 912-2 → 912-3)

**Where I stand:** 912-2 DONE and committed everywhere (above); its live screenshots sent to Roma with this turn's summary. Nothing half
done; the workshop tree clean after `47175b9`; the core has only the node's own state uncommitted (APP-CONFIG, the registry — never mine).
**Roma's design (his words verbatim in the intake, 3614 → 3635):** below an item a tree of ANY depth — folders by name, files (chats)
with a date; ONE screen per level: three numbers (records · with tasks · tasks today) with spinners while the island loads, sorts
«Новые · Активные · Срочные» (rules provisional, «обсудим позже»), ten rows a page; only a FILE has «Перейти в чат» and «Артефакты»; a
file page is a timeline, a React Flow or an artifact; every step has a status (planned · in progress · done) and folds open into
task · got · result — proactivity shows there; artifacts are tools (the kit: Markdown with pictures). «＋ Добавить» on every level —
my decision, he agreed (3633). The chat answers with web_app buttons into the Mini App (3630 → 912-4, «overdue yesterday» → 912-5).
**Next action — 912-3** (`new-steps/912/912-3.md`): the file's timeline as the core's tool `thread-timeline` (`_tools/`, scope any, its
card first) with `flow-view` (React Flow `@xyflow/react`, lazy, only for a branch deeper than one level) as its part; statuses with
icons (clock · arc in the accent · check) and a fold-open button per step showing task · got · result — the approved look is the
mockup `logs/912-mockup/m2-4b-file.png` (3626; his 3630 yes); the template takes it with `npm run tool:take` and `TgFile` draws it;
«Перейти в чат» carries the file's brief (`tg/api/context` + the core's `came-from.cjs` → `npm run projects -- brief <id>`, ≤ 600 chars;
the core hook is core code — its build only after his explicit yes). Load interface-design, use-primitives, use-shadcn before the first
.tsx. 912-4 may go in parallel (the hook line + buttons by a phrase).
**Clues:** the screens' live proof = the workshop's dev server: seed with `APP_DB_PATH=<scratch>/dev.db node scripts/projects.mjs …`,
start `APP_DB_PATH=… REMOTE_DATA_URL= GRAPH_URL= npx next dev -p 8913 -H 127.0.0.1` from the workshop and WAIT for «Ready» before curl
(a no-wait loop races it); `next dev` bypasses sign-in for everyone — a guest's refusal is proven only on a production element (910-8);
add test entries to the workshop's `data/cron.json` (git-ignored) and restore it. Shoot with `npm run eyes -- <url> --width 390
--height 844 --dark --top [--full] [--no-js = the loading state] [--click "Добавить"]`. Mockups: `logs/912-mockup/build2.py` (the live
element dqtfc's real markup + CSS served on 127.0.0.1:8912). The graph probe: `node logs/912-2-graph-probe.mjs <scratch> <new space>`
(a NEW space each run — old marks crowd top_k). A new door: a line in `scripts/check-routes.mjs` ALLOWED + `private` in
`OWN-SERVICE-PROPS/A2A-CARD.json`; before the prebuild `npm run widgets:ids` and `npm run build:parts-map`; the prebuild only after
`git add -A .`. zsh: no word-splitting of `$P` (use a function), `${PIPESTATUS}` is bash — read RC without a pipe.
**LESSONS (keep):** a question to him is a CARD; the stores' cards before any design of storage or search; his decision moves (3577 tabs
→ 3614 depth) — follow the LAST and say it back hop by hop; a mockup is the live markup, never a drawing «по мотивам»; numbers with WHAT
they measure; workshop commits need the co-author line; never chain a commit after a piped guard.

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
