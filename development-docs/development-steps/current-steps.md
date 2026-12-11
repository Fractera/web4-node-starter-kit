# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-11 17:20 UTC — after 950-5, by me for myself)

**Bot:** @Fractera_build_mc47x_bot, chat_id 9296863226 (Roma, the owner; his node runs on admin@fractera.ai). Conversation 9715329c-….

**NOW — step 950, the design studio of a custom element** (plan: new-steps/950/950-main.md — read it first; its checklists are marked).
Roma's words: 506 (TZ of aq1he: lazy 10, star left, «Посмотреть сайт» right, max 5, toasts; the 5th toast verbatim: «Вы добавили
максимальное количество навыков для сравнительного анализа. Перейдите к заполнению брифа и загрузите референсы»), 508 («перед следующим
обновлением … дизайном внутри нашего мини приложения … только стартового кастомного шаблона … скриншоты экраны прежде чем запускать
разработку» — done, S1–S6 approved, logs/950-mocks), 530 (two routes: own page + projects; 5 per set, not for life; design for projects —
a textbook; «если пользователи задают вопросы связанные с дизайном его отрисовать в соответствующую вкладку»), 531 (not inside the Telegram
tab → own branch), 536 «Итак мы готовы начать разработку?» → plan → his «Да» (card 41c41759).
- 950-1 DONE core 5402646e (+ state 7492f729) · 950-2 DONE template b0125f1 · 950-3 DONE template fe35980 + 9b4b653 (the prebuild's
  fixes), core b06d5578 · 950-4 DONE template 4a4dc94 — summaries completed-steps/950-1…4.md (950-1…3 written today, they were owed).
  Template workshop = data/workshop/fractera-custom-item-starter, branch main, ahead of origin, NOT pushed (the tag is 950-7).
- 950-4 in one line: «Дизайн» third in «Строительство» → /design (hub = S2); menu.json `rows`; the bridge is components/tg/tg-bridge.client.tsx
  (@part, both layouts; the studio with `top`); tg-back-anywhere (928) steps aside on `data-tg-app` pages — it used to take the studio's
  Back into history (about:blank); lib/tg-back.mjs + test; lib/design/{studio,marks}.ts. Live proof: logs/950-mocks/950-4-back-proof.mjs (+ 950-4-S1.png, 950-4-S2.png)
  (playwright from the core, channel chrome, a recording TelegramWebviewProxy stub, `next dev -p 28951` in the workshop) — 10 ✓.
- 950-5 DONE: core 8f59d8eb + the next commit (tool artifact-design v1.0.1, scripts/artifact-design.test.mjs 15 in prebuild, frame probe
  logs/950-mocks/950-5-frame-probe.mjs 6 with its negative control), template 9daa6fe (tool taken by lib/parts/take.mjs, prototype
  new/done --file into SERVICE_DATA_DIR/design, corePost, scripts/prototype-file.test.mjs 10). Summary completed-steps/950-5.md.
  Found, not mine: core test:tools-lifecycle fails (npm run create needs --quiz-file).
- NEXT: 950-8 — core my-design: `next` for file:<id> (wake text with `prototype new … --file`), `made` {target, prototype, artifact}
  kept as the run's result, `approve` of a file = the set's winner (no pin); studioState gives a file member status + artifact.
  Template: the set screen for any target (virtual /design/projects/<file>), a file member's row → its artifact's page (the studio's
  door maps artifact id → page from the element's projects tree), the projects list leads into each file's set. Then 950-6, 950-7.
  Decided while reading (do not re-derive): design_runs has PRIMARY KEY (prototype, kind) and NO target — a file run must not live
  there (a site run and a file run of the same skill would collide; readDesign maps an unknown kind to «generate»). → a new table in
  the element's space, e.g. design_file_prototypes (prototype PK, target, mark, artifact NULL, requested_at, made_at NULL), its SQL in
  design-sets.mjs style so scripts/design-sets.test.mjs (node:sqlite) proves it; `busy` = the site's busy OR a file one pending (one
  design pass at a time). The 501 «file-target-later» is at app/api/node/my-design/route.ts:72; nextPrototype/pinPrototype live in
  lib/main-agent/element-design-actions.ts (generatePrototype's wake text is the pattern; the file one says `npm run prototype -- new
  <id> --skill "<mark>" --file <file id>` … `done <id>`). The template's done already POSTs {act:"made", target, prototype, artifact}
  (scripts/prototype-file.mjs) and keeps `page` in its prototype.json. For the artifact's page: `===PROJECTS_ARTIFACT=== <id> … · page
  <path>` is printed by scripts/projects.mjs (pageOf(file, id)); find a lib the studio door can call to map id → page at read time.
- (old) NEXT: 950-5 (core `_tools/artifact-design`, sandboxed iframe `allow-scripts` never same-origin; template `tool:take`; `prototype new …
  --file <file id>` writes the file's artifact, no code; file targets next/approve in my-design; `/design/projects` lists sets by file)
  → 950-6 (template skills use-design, telegram-mini-app §3d — the studio's row and Back, use-element-tree, use-page-tree; READMEs of
  prototypes/ and admin/_pages/design) → 950-7 (template prebuild, tree-manifest — TREE_DEBT 4 now: the old tg/_components rows and
  bridge; tag v0.3.288, pin, rollout; ONE core build only after Roma's explicit yes; eyes S1–S6 on a real element both themes →
  screenshots to Roma; RELEASE.json 1.3.38 + a studio line; release script; Roma updates fractera.ai, then aifa.dev, repeats the
  «Личный штаб» cycle).
- 1.3.38 also carries 949 (8c85a89e first-session, 77de3566 factory menu button). No open cards (check `npm run ask-person -- list`).

**Clues paid for today:** the template's Button is Base UI — no `asChild`; a link as a button = `buttonVariants(...)` on `<Link>`/`<a>`.
Raw `<button>` is refused (check:shadcn-parts) → `Button`; a bare `<header>` is refused (raw-page-header). A new branch door must be in
`private` of OWN-SERVICE-PROPS/A2A-CARD.json; app/api/pages/pages.test.mjs has its own branch table; `npm run build:parts-map` after a
new layout or part. Long runs (prebuild, tsc, eyes loops) — always background, never a foreground wait over 60 s. Before a core build:
ask «Ухожу на сборку, 10–20 минут — можно?» and wait.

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

**9 Dec (msg 31):** «Да блядь я не сказал тебе делать я с тобой разговариваю» — while he talks a design over, NO card «беру в работу?» and
no plan to approve: discuss, give my leaning, one question; a card only when he asks for a decision.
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

**16:50 release 1.3.33 prepared** (Roma 85: «какие задачи … донесли на GitHub чтобы сервера могли обновиться»): 133 commits since 1.3.32
(927–938). RELEASE.json 1.3.33 committed (check:release OK). Script logs/934-release-1333.sh — `--check` passes every check except the
expected one: the running build 26e98a5f lacks the notices fix + package.json → a core build first. Card b18a4b88 asks Roma's yes for
the build. Then: build (detached, skill before-a-build / core-build-return) → `--check` green → a run card «Выполнить» for the script →
Roma updates fractera.ai and aifa.dev. Tonight: his clean Windows repeat.
**16:52 core build started on Roma's yes (card b18a4b88 «Выполнить»)**, detached: `node scripts/spawn-free.mjs scripts/serve.mjs rebuild`.
WHEN I COME BACK: `npm run serve:status`; /api/health commit must be HEAD (the notices fix + check:ps1); prove the battery fix by effect
(a grouped notice: add two battery notices in a temp root → one open — or the Pult); then `bash logs/934-release-1333.sh --check` → green →
a run card «Выполнить» for `bash logs/934-release-1333.sh` (npm run ask-person -- --run? pattern of logs/938-*.sh cards) → after
===RELEASE_DONE=== tell Roma the servers can update (fractera.ai, aifa.dev). The 50 stale battery cards here: one «Понятно» closes all.
**16:58 back from the build:** core b81ff138 = HEAD, all elements online, dqtfc returned. Effect: the live Pult page serves the fix
(flushSeenLater ×2, the offline reason). `logs/934-release-1333.sh --check` → ===RELEASE_CHECK_OK===. Run card 5ba4a701 «Выполнить»
(bash logs/934-release-1333.sh) waits for Roma. After ===RELEASE_DONE===: verify Fractera main = fork main = b81ff138 on GitHub, tell
Roma the servers may update (fractera.ai, aifa.dev; memory server-window-after-release-done). Then tonight: his clean Windows repeat.
**17:10 step 939 opened** (two fractera.ai reports, Roma 93 holds 1.3.33 for them): plan in new-steps/939-…md, told Roma (msg 97).
Run card 5ba4a701 (release) stays open — the script refuses while the code differs from the build. Next: 939-1a lag module.
**17:16 step 939 coded** — 939-2 (commits up to the JSDoc fix) and 939-1 (last commit): tests report-act 4/4, element-lag 4/4, tg-app 27,
creator-channel, prebuild green. Preview screenshots (lag tile, report window) sent to Roma. Roma 98: «в работу. Потом сборка» →
core build now (detached). WHEN BACK: serve:status, /api/health = HEAD, the live Pult page has lagTile + reportBox, then
`bash logs/934-release-1333.sh --check` (RELEASE.json notes: add one line for 939? max 5 lines — fold) → the run card 5ba4a701 is still
open; if the check is green tell Roma it is ready to press. Untested live: a real lag (none on this node) and a real report send.
**17:24 back:** built 863989c0, live Pult serves lagTile + reportBox + the offline fix, 15 processes online, dqtfc returned. Notes 1.3.33
fold 939 in. `--check` green on fb9e1125. Old run card 5ba4a701 closed (named b81ff138); a new run card for the same script waits.
After ===RELEASE_DONE===: GitHub Fractera main = fork main; tell Roma: servers may update (fractera.ai first — its market/stripe tiles
appear in its Pult). Tonight: the clean Windows repeat.
**17:39 ✅ Fractera 1.3.33 RELEASED** (Roma's press, run card bdb3473b, logs/run-bdb3473b.log RUN_RC=0): Fractera main = fork main = workbench
= 3b163ce1 (checked with ls-remote). Told Roma (msg 108): update fractera.ai, then aifa.dev. Live proof of 939-1 waits: fractera.ai's
Pult must show «Обновить» tiles for market (v0.1.0→v0.1.13) and stripe (v1.3.49→v1.3.55). Tonight: Roma's clean Windows repeat
(steps in Telegram msg 79; link workbench = 3b163ce1). Backlog: a second node under another macOS user (ports machine-wide).
**19:35 step 940 coded, commit f9dcccb8** (Roma 113–114, 119/121; he waits for the update — his server work is blocked on a bot): 940-1
the bot's name/username record + «Новое имя пользователя» (web tab via the master agent kit rolled out to 13 groups, Pult bot setup,
install window), a new token drops the stale activation link, the other-bot line; 940-2 «Отменить» on every card (web + Pult,
lib/node/card-cancel.cjs, node line person-cancelled; elements queued, never woken; Claude sign-in kept). Tests 940 3/3, prebuild green.
NEXT: core build (detached) → eyes on a real element's Telegram tab (localhost) + Pult preview → RELEASE.json 1.3.34 + a release script
copied from logs/934-release-1333.sh (version 1.3.34) → run card → Roma updates his servers.
