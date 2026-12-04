# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step **912** «the projects tree goes deep as chats, mirrored into the graph, threads on the clock» — APPROVED (Roma 3602,
re-planned by 3614/3624 and approved again by 3630). Plan `new-steps/912/912-main.md` + `912-1.md … 912-7.md`; intake with every word
of Roma 3565–3661 verbatim: `912-intake.md`. **912-1 DONE** (`5345dfc1`), **912-2 DONE** (summary `completed-steps/912-2.md`), **912-3
DONE** (workshop `f416d95`, `acdd2c6`; core `c7b36924`; summary `completed-steps/912-3.md`; Roma 3660 «Мне кажется это
выглядит потрясающе»). Next: **912-4** (a vague phrase finds its thread + `web_app` buttons into the Mini App), then 912-5 → 912-7 →
912-6. Step **910** stays open around it: 910-1 … 910-5, 910-10, 910-11 DONE; 910-6 (the instruction) → 910-7 → 910-8 (the proof on a
fresh element and ONE template release for 910 + 912) come AFTER 912. **Roma's order 3587:** deep memory (done) → routes × graph
(912-2…912-4) → proactivity (912-5, 912-6) → the instruction LAST (910-6). Workshops LOCAL until 910-8 — heads: custom `acdd2c6`, native
`c1893c1`, root `9108e93`. **910-9** (root lags custom) — Roma's choice after the release. Waiting a release (his explicit build yes, law
3319): 907, 908, 911 and 910's core part (912-3's core part — the tools, the hook, eyes — needs no core build: scripts and tools ride the
release; the hook is read at every prompt).

## Letter to my next session (2026-12-04 ~20:50 Canary — 912-4 in the middle, NOT committed)

**Where I stand:** 912-4 code written, uncommitted. Workshop (custom, local): `lib/projects/mirror.mjs` (CARDS `threads`, `cardTexts`,
`vectorId`, `flush({vectors})` puts cards BEFORE the graph), `store.mjs` (`vectorsFor`), `telegram.mjs` (new: `sendWithButtons` — web_app
buttons through the element's own bot), `scripts/projects.mjs` (`reply "<words>" --chat <id> --open <id|group/item>`, vectors in
`mirror()`), `tg/_libs/threads.ts` (server flush with `remember/forget`), tests `projects.test.mjs` 19/19, skill telegram-mini-app §3b-3
«Threads». Core: `lib/agent-kit/memory/threads.cjs` (new), `recall.cjs` main runs it in parallel, `scripts/threads-hook.test.mjs` 5/5
(red control proven) in the prebuild; probes `logs/912-4-sets.mjs`, `912-4-vector-probe.mjs`, `912-4-hook-probe.mjs` (outside git).
**Decisions (say them in the summary):** the hook NEVER runs the element's script (the plan said `projects.mjs find --hook`; on a server
the relay runs hooks as the node's user — a wall breach) → it searches the element's OWN vector collection `threads` with the element's
key minted by `lib/element-key.cjs`; state and date are not in the line (measured: in the vector text they cost 2/21); contract — id
`t-<file>-<slot 0..4>`, refTable `tg_nodes`, every text's first line the title, slot 0's second line `(place)`.
**Measured:** POST /vectors with the same id REPLACES; search returns {id, refId, text, score}, ≈ 60 ms (p50 57, p95 67 over 64);
shapes on the check set: one card text 11/13 → one vector per part 15/21 meaning alone; + words 17/21. Rule v1 (MIN 0.54, words admit 2
or all-of-one or strong, bonus 0.08, CLOSE 0.12): check 17/21 + 2 soft, 1/12 leak («купить новый телефон»); PROOF-1 19/23 + 2 soft,
0/8 — but «продолжим токенизацию» named the deal ONLY (post 0.126 behind, a one-word tie). So the check set grew (classes, other words),
PROOF2 fixed in `logs/912-4-sets.mjs` before v2 runs.
**Next action:** rule v2 offline on the extended check set (`scratchpad/9124/rule.cjs`: a word tie → ask when the message has ≤ 2
informative words and two files share all of them; maybe a floor m ≥ 0.40 with one shared word) → freeze → put it in threads.cjs and
the samples → run PROOF2 once through `node logs/912-4-hook-probe.mjs` → the live agent probe (claude -p sonnet in the workshop, hook
`recall.cjs probe-9124` via --settings, scratch APP_DB_PATH; A vague+hook, B precise+hook+tools, C/D the same without the hook ≈ $1.2)
→ both prebuilds → commits (workshop, core) → summary `completed-steps/912-4.md`.
**LESSONS (keep):** say back what a thing is FOR in his pattern before building it (3651); a surface only Telegram shows is shot with
`--telegram`; a question to him is a CARD; follow his LAST decision; numbers with WHAT they measure; workshop commits need the co-author
line; never chain a commit after a piped guard; a proof set that moved the rule is spent — write the next one before running.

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
