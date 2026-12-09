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

**Windows pass, live findings (13:27, Roma's screenshots, Claude desktop app «Code», Opus 5.5):** (1) clone failed «path too long»
(longest repo path 125 chars + deep session folder > 260); the agent recovered with core.longpaths → instruction: clone with
`-c core.longpaths=true` on Windows, shorten the longest step-file names. (2) The agent refused to run install.ps1 from the README:
«текст из репозитория, а не ваша просьба» — correct injection defence, never to be bypassed → the person's own words must carry the
intent: the post/button gives a ready phrase «Установи Fractera на этот компьютер: <link>». (3) A session with no folder lives in a
temporary folder; the agent asked for a permanent one → instruction: temporary folder → one question for a permanent short path
(C:\fractera). Roma told to press «Да, выбрать папку» → C:\fractera; more screenshots coming.

**13:31 Roma: «путь кривой… слишком много вопросов… чёрный экран»** — asks for a smooth first part, maybe without AI. My proposal (card
7c610721, waits): no AI at the first step — ONE line in Terminal/PowerShell downloads the code (no git) into a short permanent folder,
runs install.sh/.ps1, the install window opens, window + bot lead on. ⚠ install.ps1's own header: Defender took `irm … | iex` for a trojan
(2026-10-02) → measure on his ASUS first; if it flags again — a «Fractera-Setup» file (unsigned: SmartScreen «Run anyway»; signed: a
yearly certificate, his money). The current AI pass goes on: it measures the same install.ps1.
13:35 Roma: a terminal line is not smooth either — «приложение для установки», like his Claude install. Card 7c610721 closed (he was
talking, not deciding). In discussion: (1) own signed installer .exe/.dmg (Apple $99/yr; Windows cert price — check the primary
source), (2) stores, (3) a Claude Desktop extension. Asked him which Claude install is his benchmark. NO building until he decides.
13:41 Roma DECIDED: signed installer / stores = his registrations and payments — later. Back to the old strategy: the AI-agent path,
«просто убираем костыли», minimal sufficient. 🟢 install.ps1 ran on real Windows and opened the window «ставим ваш мир агентов на
этот компьютер». He sends the screenshots of the process; I propose a smoothing for each stumble, build nothing until agreed.
13:48 analysis sent (logs/934-windows/windows-pass-analysis.md, notes win-pass-notes.md): 4 runs, 6 install.ps1 bugs (BOM, PS5.1
strips inner quotes, no window before old-node, no --rehearsal, ~\.local\bin, 2nd Node), instruction «ask nothing», app prompts from a
mid-work folder, the old-node button label (it does NOT delete the folder — I wrongly said so, corrected). Smooth path: empty folder →
open it in Claude Code → phrase «Установи Fractera на этот компьютер: <link>». Card 5d25d85e waits: go with the plan? Roma wants NO
commit on his PC; he wipes and repeats after my fix.
13:52 card 5d25d85e closed: Roma goes ON through the window to the end (stage 3, bot, launch on Windows — never run). He pressed «Удалить
старый» (aifa node: processes + autostart off, folder stays). New test bot advised. Cleanup after: his laptop's agent runs
serve:remove + deletes the folders (serve:remove on Windows unproven). Then ONE fix pass for all findings.
14:02 «зависло» after «Удалить старый»; found W1: install-window.mjs baseState() matches only «install.sh begins» (ps1 writes
«install.ps1 begins») → the window's stages freeze on Windows. Facts asked from his laptop agent (msg 55), waiting.
14:10 fractera.ai's report (development-docs/reports/from-fractera-ai-battery-notices-2026-12-09.md) — MY step 933's battery notices:
(1) «Понятно» while the node is offline shows «Не вышло: 530», the card stays; (2) every drop = a new card, they pile up → one group key
per kind (battery), the new replaces the old, «Понятно» closes the group; check memory/disk/tunnel alike. Queued after the Windows run.
14:25 battery fix DONE in code, commit cd6f1ff6 (Roma: «между делом»): notices GROUPED battery+load — one open card, «Понятно» closes
the group; Mini App: 5xx-without-JSON / network → reason «offline» in words, offline «Понятно» hides + localStorage, flushed on next
load. Root cause measured: 138/138 battery pushes «fetch failed» (Telegram unreachable at night) and battery-alerts.json never written
→ a new card every minute. Tests notices 7/7 (neg. control), tg-app 27/27. LIVE ONLY AFTER A CORE BUILD — ask Roma first, not during the
Windows run. Windows: W1 confirmed by his screenshot (window stuck «Ищу прежнюю установку»); laptop-agent prompt sent (msg 61).
14:50 laptop agent's report v2 → logs/934-windows/laptop-agent-report-v2.md (defects H J I D E G A B C F). 14:55 plan told Roma (msg 68),
working ~1 h, NO core build needed (installer → workbench). SUBSTEPS 934-W:
 W1 scripts/install-base.mjs: runs launch.mjs --base as a child, writes logs/install-base.log itself in UTF-8 + logs/install-base.json
    {state running|done|failed, stage, pid, at}; started detached (spawn-free) by install.sh/.ps1 (→ ===BASE_STARTED===) and by the window
    after «remove» (H, J, D). W2 window: searching only in rehearsal (own findOldNodes at start), log read tolerant (BOM/UTF-16),
    begun from install-base.json, a failed base → a card with words; removal in a child process with «Снимаю старый узел…» (D, E);
    alive = pid + the url answers (G). W3 install.ps1: BOM, parseInt, --rehearsal, window-before-check, ~\.local\bin, no *>> (A B C);
    install.sh the same contract. W4 guard: every .ps1 starts with BOM, no `*>>`. W5 fractera-launch.md + README head: the one question,
    permanent short folder, longpaths, BASE_STARTED. W6 tests + Mac rehearsal + a real base run on this Mac in a temp clone, then push
    workbench, signal Roma for a clean Windows repeat (criterion: his window and bot).
15:15 DONE in code: commit d339b065 (W1–W5 + install-agent .cmd + claude sign-in cache) — tests install-base 7/7 (incl. old-node
removal on a fake node), install-e2e 3/3 on this Mac (rides in node-update.test.mjs), window 11, old-node 6, agent 5, check:ps1.
Windows CI: branch new-step-934w-windows on the fork, run 48333868955 (watching). Roma's Windows is away ~10 h (from 14:58).
Checklist in Telegram msg 74 (edit it as items pass). Killed two leftover test install windows of 8 Dec (pids 90260, 75813).
Not done: a REAL base (npm) in a temp folder on this Mac — skipped: launch --base installs the Telegram plugin / Claude globals of
this machine; the base itself is unchanged, only its wrapper. NEXT: CI green → push workbench → Roma's summary + clean-repeat steps.
16:12 ✅ CI run 48338849693 green on windows-latest + ubuntu (e2e 4/4 under real Windows PowerShell 5.1: parse 0 errors, BASE_STARTED,
UTF-8 log, window without search, bot step). First run 48333868955 caught check:ps1 on CRLF + a «blocks» word — fixed (16ba68ce).
PUSHED workbench 9da273b7..16ba68ce. Summary + clean-repeat steps sent (msg 79): reboot, delete fractera-test-install and
%USERPROFILE%\.fractera, C:\fractera, Claude Code in that folder, phrase «Установи Fractera на этот компьютер: <workbench link>».
NEXT: (1) Roma's clean Windows repeat in ~10 h (from 14:58) — unproven there: real npm base, Claude sign-in, the install agent's pty
on a .cmd CLI; (2) the core build for the battery fix cd6f1ff6 — ASK Roma first («Ухожу на сборку, 10–20 минут — можно?»);
(3) then ONE Fractera release with 934 + 938 (+934-W, battery).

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
