# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-10 ~11:35 Canary — written at 62 % of the window, by me for myself)

**Bot:** @Fractera_build_mc47x_bot, chat_id 9296863226 (`npm run person`). Roma's day plan (202–223): 944 → 945 (new) → 943 → the
Windows repeat. Speak to him in Russian, warm and short; ONE task with one button per answer (his new law, below).

**Released yesterday/today:** 1.3.35 (942: bots believed only by Telegram) — Fractera main = fork main = f770fade; templates custom
v0.3.286, native v0.1.104. Roma updated fractera.ai to 1.3.35: the watchdog WORKED there (dead factory + 2 dead bots found) — and showed
my defect → step 945.

**944 (a stopped Claude subscription) — code DONE, not built.** Plan new-steps/944/ (main + substeps), intake 944-intake.md, mocks
logs/944-mocks/. Commits: 944-1 52c3d983 (lib/agent-kit/claude-stop.cjs), 944-2 857f00b2 (stop-line lineFor/resetWords/buttonsFor),
944-3 8bc6761b (csStop one screen: Pult + native Mini App; head(s)), 944-5 b92ccc61 (bridge reviveLogin after a sign-in, kit 13/13),
944-4 in the custom workshop 3266895 + d7fd960 (TgStopGate, tg-claude-stop.*, viewerOfMiniApp; dry release v0.3.287 GREEN),
RELEASE.json 1.3.36 a17ae23b, core prebuild RC=0 (logs/944-prebuild.log). The run script logs/944-release-custom-and-core-build.sh
(custom v0.3.287 with his gh key + pin + core build detached) — its card 828081b9 was DROPPED at 11:30 so ONE build carries 944 + 945.

Roma 235 (2026-12-10 11:28, verbatim): «Пожалуйста обработай эту претензию она касается инструкций для кастомных и нативных элементов но может быть касается в том числе ядра подумай я бы хотел запустить сборку одновременно с этим решением свою предыдущую карточку пока отмени создашь новую под готовности да?» — done as he says: card 828081b9 dropped, ONE build for 944 + 945, a new run card when ready; the law goes to the core AND both templates.

**945 — CODE DONE in the core (not committed until the prebuild is green), templates committed.** Intake/plan new-steps/945/. Roma 239
(verbatim in the intake): the PRINCIPLE OF LINKED CARDS — a checklist (✅/🔴, «шаг 3 из 4») inside the one card of the current step;
mock sent 242–244, Roma 245 «Превосходно». Built: lib/node/person-lists.cjs (945-1), person-asks queue/after/checklist/tgWait/
releaseSoon (945-2), person-asks-telegram release + checklist lines + passed line (945-3), node-chains.cjs «Первые шаги»/«Боты элементов»
(945-5; sweep checks the factory FIRST, cards 'later', one release), the panel door + Pult state/page + panel card + element `mine`
(945-4), ask-person checklist/checklist-done/--checklist --step/--after + ===ASK_QUEUED===, the element door (945-6), the law extended
in CLAUDE.md §6 (sealed f04920dcd9c8) and element-instruction §7, skills act-with-the-person + ask-core. Proofs scripts/card-queue.test.mjs
10/10 (in prebuild), person-asks 39, start-cards ok. Workshops: custom e210d4b (+944-4 3266895, d7fd960), native 6bac98f.
VERSIONS: custom v0.3.287 is FREE on GitHub (the 944 dry run took no number) → custom v0.3.287 + native v0.1.105.
NEXT: core prebuild logs/945-prebuild.log RC=0 → commit the core → dry releases (`npm run template -- release custom v0.3.287 --dry`,
native v0.1.105 --dry) → Roma: ONE summary + ONE run card `bash logs/945-release-templates-and-core-build.sh` → after the build: eyes on the
real Pult (this Mac: «Фабрика ботов не работает» 45d322f7 + «Бот для «Рома 2»» c10b5947 should become ONE card «Боты элементов · шаг 1
из 2»), template offer for custom elements → 1.3.36 (logs/944-release-1336.sh from logs/942-release-1335.sh) → close 944 and 945.

**This Mac's cards now:** 45d322f7 «Фабрика ботов не работает» and c10b5947 «Бот для «Рома 2»» (942's live stands — 945 must hide the
second while the factory is dead). The factory here is dead (@throughsongs_factory_bot 401, retired 2026-12-09 22:19).

**Still open:** 943 draft (install makes the factory first; new-steps/943-install-makes-the-factory-first-draft.md); the Windows repeat
(steps in Telegram 79, workbench = the fork's main); fractera.ai's new factory under Roma's new account, then Julia presses again.

**Clues:** the node's token gets 403 on Fractera's repos — template releases go through a run card with `gh auth token` (pattern logs/
942-*.sh); a core build only by his press; mocks from the real markup (logs/944-mocks/mk-real.cjs) at 390 px before a release;
claude-state records live in data/node/claude-state/<login>.json (my own turn-end clears `node`); the agent kit master is
app/[lang]/(architectLayer)/architect/kits/_agent-kit/core → `npm run agent-kit:update -- <group>` for each of the 13 groups.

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
