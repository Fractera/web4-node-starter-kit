# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-11 16:12 UTC — after 950-8 and 950-6, by me for myself)

**Bot:** @Fractera_build_mc47x_bot, chat_id 9296863226 (Roma, the owner; his node runs on admin@fractera.ai).

**NOW — step 950, the design studio of a custom element** (plan: new-steps/950/950-main.md — read it first; its checklists are marked).
Roma's words: 506 (lazy 10, star left, «Посмотреть сайт» right, max 5, toasts; the 5th toast verbatim), 508 (screens before
development — S1–S6 approved, logs/950-mocks), 530 (two routes: own page + projects; 5 per set, not for life; a textbook's design),
531 (own branch, not the Telegram tab), 536 → plan → «Да» (card 41c41759); **card 2eec9ecd, 16:09 UTC: «Утверждаю»** — the two new
file screens (950-8-S5-file.png, 950-8-S6-file.png).
- DONE 950-1 … 950-6 and 950-8 — summaries completed-steps/950-1…6.md, 950-8.md. Template workshop
  data/workshop/fractera-custom-item-starter, branch main: b0125f1, fe35980, 9b4b653, 4a4dc94, 9daa6fe, d459420 (950-8), 0911b77
  (950-6) — ahead of origin, NOT pushed, NO tag yet. Core main: … 41485e86 (950-8), d09b54d4 (950-6) — pushed to workbench only.
- What 950-8/950-6 built, in one breath: a file's design set end to end (core: table design_file_prototypes in design-sets.mjs,
  my-design `made` + a file's `next`/`approve`, pure wake texts design-wake.mjs; template: design/_components target-sets +
  prototype-view for both targets, virtual /design/projects/<file>[/<prototype>], the door names file + artifact pages from its own tree,
  shots from SERVICE_DATA_DIR/design/<id>), and the agent's laws (use-design «chat = remote, tab = canvas»; `projects reply --open
  design | design:site | design:<file id>`; telegram-mini-app five rows; the core's design-and-settings-of-elements knows the studio).
- **NEXT — 950-7, the release (a clean window, this letter first):**
  1. Load skill `release-template`; the template's whole prebuild (green at 0911b77) → tag **v0.3.288** on the workshop's main → push
     the template (branch + tag) → the core's pin of the custom template → rollout to this node's custom elements (each its next patch
     tag and pin — the skill says how). One line to Roma when the rollout starts (no message storm).
  2. ONE core build (it carries 949's 8c85a89e/77de3566 and 950's core parts): first a card «Ухожу на сборку, 10–20 минут — можно?» and
     wait for his explicit yes (skills before-a-build, core-build-return; memory no-build-while-person-command-runs).
  3. After the build, the live checks owed (each in the plan): 950-1 the door with an element's own key (a neighbour's refused); 950-3
     stars 1→6 click-through, the 6th refused with its toast; 950-4 the row's state and Back in the real Telegram; 950-5 a real artifact
     page at 390; 950-8 the core's half live and the filled file screens; S1–S6 + the two file screens on a real element in both themes →
     screenshots to Roma; 950-6's behaviour run («сделай обложку учебника») only after naming its price to Roma.
  4. RELEASE.json 1.3.38 (949 + the studio, ≤ 5 lines) → a release script (pattern logs/934-release-1333.sh) → `--check` green → a run
     card «Выполнить» → after ===RELEASE_DONE=== Roma updates fractera.ai (deletes the test elements, repeats the «Личный штаб» cycle),
     then aifa.dev (memory server-window-after-release-done).
- Proof scripts to reuse: logs/950-mocks/950-4-back-proof.mjs (Telegram stub, Back), 950-8-file-proof.mjs (workshop next dev + a stub
  core computed by the core's real design-sets.mjs + a seeded tree) — after the build the stub is replaced by the real core.
- Open cards: the node's own «Фабрика ботов не работает» checklist (45d322f7, c10b5947 since 2026-12-09) — real, Roma's act; not mine.

**Clues paid for today:** a substep closes on the core's WHOLE prebuild, never the guards it touched (950-8 found it red since morning: `check:steps` wants «Surfaces seen:» with logs/eyes/*.png in a summary naming a .tsx; the words guard refuses «block» for a code fence; template `check:skill-process` — a description ≤ 440, the design pass's list ≤ 28 000). The workshop's live proof: NODE_DOMAIN_FILE=<dir>/data/x.json with <dir>/logs/runtime.json {port} points its door at a stub; APP_DB_PATH and SERVICE_DATA_DIR keep the tree and pictures in the scratchpad. the template's Button is Base UI — no `asChild`; a link as a button = `buttonVariants(...)` on `<Link>`/`<a>`.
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
