# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step **912** «the projects tree goes deep as chats, mirrored into the graph, threads on the clock» — APPROVED (Roma 3602
«Спасибо работаем», card e9f37b3a closed). Plan `new-steps/912/912-main.md` + `912-1.md … 912-6.md`; intake with every word of Roma
3565–3602 verbatim: `912-intake.md`. **912-1 DONE** (`5345dfc1`, summary `completed-steps/912-1.md`). **912-2 IN WORK** (2026-12-04 17:20):
the data layer committed in the custom workshop `89b2161` (threads, mirror, words, `npm run projects`, 13 samples green, live probe
12/13 · 1/8); the screens' MOCKUP sent to Roma (Telegram 3610–3613, files `logs/912-mockup/*.png`, builder `logs/912-mockup/build.py`)
with the card 73298438 — REJECTED by Roma 3614 (a tree of any depth, one screen for every level, files hold the conveyor and
artifacts; verbatim in the intake); my reading + mockup v2 sent 3618–3623; 3624 «Целом все правильно» + the timeline's statuses and
folding (mockup 4b sent 3626). 912 RE-PLANNED (912-main §4–§5, 912-2 rewritten for the tree, 912-7 artifacts new; plan sent 3629) —
card ab833079 waits: the plan's yes + «＋ Добавить» on every level or the agent only. NO code before it. Uncommitted in the workshop, riding with the screens:
`tg/_libs/threads.ts` (the server's reader: itemChats, chatOf, nextRun), `projectPlace()` kind `thread`, JSDoc in threads.mjs (types
green). Skills `0ed5ac6`/`c1893c1`/`9108e93` + core `1b36a149`, BACKLOG `b7ea2055`. The screens' live proof: the workshop's own
`APP_DB_PATH=<scratch>/dev.db npx next dev -p 8913 -H 127.0.0.1` (owner at the machine passes the tg lock; ready ≈ 1 s, a screen ≈ 5 s).
Step **910** stays open around it:
910-1 … 910-5, **910-10** (`ba915160`, «Which store» in `use-deep-memory`) and **910-11** (`f61a6f7f`, the four know their tools) DONE;
910-6 (the instruction) → 910-7 (the Mini App's groups) → 910-8 (the proof and ONE template release for 910 + 912) come AFTER 912.
**Roma's order 3587 (verbatim):** «…закрываем проблемы не эффективного использования глубинной памяти – строим взаимодействие маршрутов и
графа – обвязываем это с новым требованием к про активности. – Адаптированный инструкцию к нашим с тобой решением уже подготовил …» →
deep memory (done) → routes × graph (912-2…912-4) → proactivity (912-5, 912-6) → the instruction LAST (910-6 with his draft 3569).
Workshops LOCAL until 910-8 — heads: custom `c3f589a`, native `8eb5e94`, root `77e4ca0`. **910-9** (root lags custom: 352 files) — Roma's
choice after the release. Waiting a release (his explicit build yes, law 3319): 907, 908, 911 and 910's core part. Recorded: 905, 897, 895, 882, 883–889.

## Letter to my next session (2026-12-04 16:52 Canary, window 45 % — reset at the boundary 912-1 → 912-2, a long new piece of work)

**Where I stand:** everything committed and pushed to `workbench` (core head `5345dfc1` + this letter); nothing half done; the working
tree holds only the node's own state (APP-CONFIG, the registry — never mine). CI: start one run for the head if none runs
(`gh workflow run three-os -R aifa-agi/web4-node-starter-kit --ref workbench`; 47377995924 ran for `d6b51840`); macOS «not acquired» or
a 15-minute fail is GitHub's capacity — read the job before saying so.
**912's design, decided (the plan's §1 + 912-1):** below an item (Instagram) — a flat list of chats like Claude.ai with FILTER TABS
(«Все · Reels · Лента» — my marked assumption, he did not correct it); a chat = a THREAD record, never a separate Claude session; threads
and events in the element's tables (`lib/db/index.ts`, the ONE constant); the mirror by functions into the element's OWN graph space
`el-<id>.projects` through a queue — the card is the Thread ENTITY's description (replaced in place), chunks only for EVENTS (they
accumulate); `find` at threshold 0.45; the per-message hook compares the message with the cards' vectors LOCALLY (~0.2 s; the graph takes
3.5 s); time's truth is the CALENDAR — a thread holds `next_entry`, never a date (Roma 3602); `thread-timeline` and `flow-view` (React
Flow, lazy) are CORE tools in `_tools/` (`scope: any`), the template takes them by `tool:take` (3598, 3600); a taken tool is code —
served after a build; its data needs none.
**Next action — 912-2** (`new-steps/912/912-2.md`): in the custom workshop the data layer first — `tg_threads`, `tg_thread_events` in
`lib/db/index.ts` (prior art there: `tgdesk_*`), `lib/projects/threads.mjs` (the only writer, every write queues a mirror job),
`lib/projects/mirror.mjs` (patterns: the core's `lib/agent-kit/skills/to-graph.mjs` + `find.mjs`, marks `tg:<group>:<item>:<cuid>` with `:`),
`scripts/projects.mjs` (find/show/brief/pull/add/event/state/next; stems like `stemRu` of `lib/agent-kit/memory/recall.cjs` — re-measure
the «комодом» miss), `projectPlace()` for `projects/<group>/<item>/<cuid>`. THEN the TMA LAYOUT as screenshots to Roma BEFORE the screen's
code (3595: «я жду от тебя скриншоты дизайна»), his word verbatim into 912-2, THEN the screens (load `interface-design`, `use-primitives`,
`use-shadcn` before the first `.tsx`). Proof: `node --test` (a spoiled `/` mark → red), the workshop's whole prebuild, a fresh custom
element of this node for the live part (born for the proofs, deleted with Roma's press).
**Roma's words of this session, verbatim, beyond the intake:** 3585/3587 → 910-10; 3598 → 910-11 (both in their summaries); 3591
«Продолжай»; 3602 «Спасибо работаем».
**LESSONS (keep):** a question to him is a CARD (`npm run ask-person -- "<…>" --answer`), never a chat line (I broke it three times today,
3574/3576/3578, and said so); before ANY design of storage or search — the stores' cards first (`npm run card -- memory|graph|vectors|data`;
910-10 exists because I skipped it); he thinks aloud and his decision moves (3579 graph → 3580 deep memory → 3583 graph): record each,
follow the LAST; «root» to him is the element — call myself «главный агент»; numbers with WHAT they measure; `templates` ALWAYS with
`ROOT_TEMPLATE_DIR=$PWD/data/workshop/fractera-root-starter`; never chain a commit after a piped guard; a labeled line of a skill source
keeps the space after `@C` — write `@C- …`; workshop commits need the co-author line too.
**Clues:** the probe `node logs/910-probe.mjs <dir> build sonnet "<msg>"` (PROBE_OUT=<scratch>; the custom workshop is trusted); an A/B on
the same folder: save the new files aside, `git checkout HEAD -- <files>`, probe, copy back; the graph probe `logs/912-graph-probe.mjs`
(space `probe-912`, synthetic, its marks stay); templates: `npm run instruction:element -- templates --only <custom|native>`, root with
ROOT_TEMPLATE_DIR, `node scripts/check-skill-process.mjs` in each, the whole prebuild `git add -A . && npm run prebuild`; core
`node scripts/check-skill-classes.mjs --strict` (my listing 38 197 / 38 500 — almost no room: grow skills, never add one); my CLAUDE.md
edits need `npm run check:instruction -- --seal` (Roma's word first). A core build ONLY via `node scripts/spawn-free.mjs scripts/serve.mjs
rebuild` and only after his explicit yes (3319); WEB4-ITEMS is refused to me (git -C reads allowed; `npm run card -- <id>` for facts).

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
