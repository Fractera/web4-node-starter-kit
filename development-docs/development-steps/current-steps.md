# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step **910** — 910-1 … 910-5, 910-10, 910-11 DONE. **912 DONE** (2026-12-04 ~23:00; summary `completed-steps/912-main.md`,
its plan folder deleted in the closing commit — recover from git). 912-6 narrowed: Telegram Business turned down (Roma 3717 «У нас система
в которой обычный телеграмм бот взаимодействует с приложением»); every channel to the world is its own native element born on a
person's need (3720); the secretary bot is a BACKLOG candidate native element (3722), its draft outside git
(`logs/912-6-business-draft.patch`). **910-6 DONE**; next **910-7** → 910-8 (the proof on a fresh element
and ONE template release for 910 + 912). Workshops LOCAL until 910-8 — heads: custom `cc8827d`, native `ebc6334`, root `4329ed2`.
**910-9** (root lags custom) — Roma's choice after the release. Waiting a release (his explicit build yes, law 3319): 907, 908, 911 and
the core parts of 910 and 912 (912-3's tools, 912-4's hook `threads.cjs`, 912-7's tool ride the release).

## Letter to my next session (2026-12-04 ~22:15 Canary — written at 912-7's close, window 46 %)

**Where I stand:** 912 CLOSED. 912-6 re-checked against the code → it needed a second bot («the secretary») for Telegram Business; I
said it back (card 8fd2a7f0) but built in parallel → Roma 3717/3720/3722: no Business; proactivity is a frame on the default tools,
every outside channel is a native element born on a need; the secretary → BACKLOG. The draft reverted from the workshop (kept in
`logs/912-6-business-draft.patch`); the skill `telegram-mini-app` got two sentences (workshop `b6b8b23`, `d6c397b`); Roma 3724/3725 →
the shared skill `automate-a-case` (core source + all three templates: `045ad1c`, `27231a8`, `b1429fd`).
**910-6 DONE (23:00):** Roma 3732 «обновляем инструкцию» → the element's instruction rewritten (summary `completed-steps/910-6.md`):
his mission, the voice of one who holds the whole node, proactivity as a law with its exact road, the hands native, his skills first
(also the core's §1, sealed), the process named once; live old/new probe (`logs/910-6-live/`, 7 runs $1.645): the label gone, the
drawer filed in «Дом → Мебель» on the second try. Workshops: custom `eff46b1`, native `ebc6334`, root `4fb632b`. Before/after for
Roma: `logs/910-6-before-after-ru.md`. New step **913** (material → our own skill, shared to all four; Roma 3738, 3740, 3741) queued.
**Roma 3744 (22:55) «что нам гарантирует … завтра ей никто не напомнит»:** answered (3745) — the calendar is the guarantee; the first
time is now asked in the same answer (law + `projects add` hint, workshops custom `cc8827d`, root `4329ed2`, probe new3-2 proved it).
Roma 3748 (23:00): the safety net YES + «поставить на будущее дату» → step **914** «a matter never goes silent» planned
(`new-steps/914-…md`: code sets a default check at a file's birth, re-arms 1/3/7/30 days, one message a minute, closed files silent by
912-5's gate, «не напоминай» → quiet) — card **12ecf0d0** waits for his yes on the design before any code.
**Next action — 910-7** (`new-steps/910/910-7.md`, the Mini App's «Ваш сайт • Приложение» / «Строительство»), then **910-8** (the proof
on a fresh element and ONE template release for 910 + 912; a core build only after his explicit yes, law 3319).
**Clues:** the live proof without a throwaway database — `logs/912-7-live/`: `stub.mjs <port> <db> <data url>` (`/db/migrate` → a local
file, `/media/*` → the node's data element), `run.mjs <port> <cmd…>` (the workshop with `REMOTE_DATA_URL`=stub and a key minted for
`probe-9127`, never printed), `agent.mjs A|B <file>` (a Sonnet `claude -p` in the workshop, `npm run projects`/`parts`, reading and
skills only; ≈ $0.25–0.36 a run), `upload.mjs`, `left.mjs` (what the probe id still owns — must be 0), `take.mjs` (the core's
`planTake`/`doTake` into the workshop: `take.mjs <tool> --write [--update]` — `--write` must be the 2nd argument). Start the dev server:
`node logs/912-7-live/run.mjs 8914 npx next dev -p 8913 -H 127.0.0.1` from the workshop after `node scripts/artifact-kinds.mjs`.
**LESSONS (keep):** a summary that names interface files carries «Surfaces seen: <the screenshots>» BEFORE the core's prebuild
(`check-steps`; missed twice — 912-2, 912-7); a store is MEASURED before a design rests on it (912-7: `private` is unreadable even by its
owner); the template's word guard reads «blocks» as the old name of a page's list — say «listings», «parts»; a core tool's body changed
at the same version is refused by the parts map — raise it; the template's Button is Base UI (no `asChild`): a link as a button is
`buttonVariants` on `Link`; a live agent test gives the agent the tools a real session has (without Write it could not use
`--body-file`) — or the skill names the road it can take; say back what a thing is FOR in his pattern before building it (3651); a
surface only Telegram shows is shot with `--telegram`; a question to him is a CARD; follow his LAST decision; numbers with WHAT they
measure; workshop commits need the co-author line; never chain a commit after a piped guard; zsh never word-splits `$VAR` (a function);
a shared skill (in `lib/instructions/skills/`) is edited ONLY in its `SKILL.src.md`, then `instruction:element -- core|templates`
(`telegram-mini-app` and `use-tools` of the template are template-only — edited in the workshop).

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
