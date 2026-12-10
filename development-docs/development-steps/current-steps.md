# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-09 ~21:50 Canary — written at 63 % of the window, by me for myself)

**Bot:** @Fractera_build_mc47x_bot, chat_id 9296863226 (`npm run person`).

**Released today:** 1.3.33 (3b163ce1) and 1.3.34 (02178fc4: 940 — the bot's name/username record, the rows as Roma drew them in 133:
read-only fields with icon buttons «копировать» / «🔄» inside; a fresh activation link per token; «Отменить» on every card, web + Pult,
lib/node/card-cancel.cjs). Both checked on GitHub (Fractera main = fork main).

**21:46 ROMA STOPPED THE FALLBACK (Telegram 150, verbatim):** «ДАК к черту сейчас запасной вариант я сейчас хочу решить основной вариант
понять в чем проблема перестань меня заваливать сообщениями в котором я должен принять какое-то решение я обсуждаю». His 149: «Мне не
понятен вообще этот путь расскажи мне по шагам он вообще может работать? … почему эта ссылка у юли открывает мой чат?». I answered (152):
the four steps of the factory path; the chat behind the popup is just Julia's last open chat (with Roma), the old app read
«newbot» as a channel and the next word as a post id; the test — open the invitation on a phone with a fresh Telegram (his own). Card
eef484a6 withdrawn. His 153 «почему это не произошло?» → my 154 (after the reset): the path was proven on HIS phone 2 Dec (894-1); 894-3 (another person's phone) was never run before Julia; the old-Telegram guess is BROKEN: 22:02 Roma's own phone (worked 2 Dec) fails the same in fractera.ai's Pult (160). FOUND: this node's factory @throughsongs_factory_bot getMe → 401 Unauthorized, yet `bot-factory state` says ready (file only, no getMe/can_manage_bots check). New hypothesis (163): fractera.ai's factory dead or management off → Telegram reads the link as a post. Asked Roma if he revoked/deleted the factory. 164 «не верю, что создавали» → 165: proof = bot-factory-pending.json done {botId 9295146544, dqtfc, 2026-12-02T18:05Z} = @roma_2_b634_bot (a managed_bot update); button code unchanged since 2 Dec (git); the only difference is the factory → the check is getMe can_manage_bots of @fractera_factory_bot ON THAT SERVER. 166 ROOT CAUSE (Roma): his Telegram account was stolen last night, he restored a new one and DELETED all old bots → the factories (here 401, and fractera.ai's) are gone; no guard exists (state reads the file only). My leaning (167): getMe on every factoryLink + on the Pult's open (no timer) → a «Фабрика не работает» card for the architect; then audit other stored bots for the same blindness; fractera.ai needs a new factory under the new account. 168 Roma: «не нужно чтобы сейчас заработало — чтобы никогда не оставались непонятными; давай план». Measured: this Mac's bots — build alive, dqtfc @roma_2_b634_bot DEAD 401 while `npm run telegram` says «1 activated»; main-channel.cjs botExists = a file test too. PLAN sent (169, step 942 when he says «в работу»): one getMe check (alive / 401 dead / management off → try setMySettings once / silent ≠ dead), on use only, no timer; a dead factory leaves the books → the existing factory card (bot-factory-ask.cjs) with the dead @ and who waits; the presser's window instead of Telegram's error (join/page.cjs, tg-app bot-setup.cjs); every bot checked on open (Pult, panel tab, npm run telegram) → «Бот удалён — создать новый»; tests with a fake Telegram + the live stand (this Mac's dead factory); 390 px screenshots → build on his yes → release; the law into the core and template instructions on his word. NEXT: DISCUSS ONLY, build nothing, put no card — wait for his test or his question. The fallback below is ON HOLD.

**22:12 STEP 942 IN WORK** (Roma 170 «Вперёд» to plan 169; plan new-steps/942/): **942-1 committed 82c021ab** — the factory believed only by
Telegram (lib/node/bot-alive.cjs, bot-factory alive/retire/addWaiter, the card names the dead bot + waiters, the presser's words on the
invitation page and the Pult window). Live: this Mac's factory retired 22:19, card 45d322f7 «Фабрика ботов не работает» sent — Roma told
(173) to leave it as my stand. Mocks: logs/942-mocks/mk.cjs → scratchpad pult-state/pult-press/join-ru (eyes 390, looked at, fine).
**942-2 committed d90e7500** (sweep of every bot; live: dqtfc @roma_2_b634_bot retired 22:25, card c10b5947). Roma 176 (22:25) verbatim:
«Так стоп ты зачем мне опять вывел старую форму в которой невозможно делать исправление названия бот и его юзер Name ? Исправляй эту форму
она мне не подходит что же это такое одно делаем другое не делаем» → **942-5 committed b66cb12d** (the 133 rows in both Pult windows: copy +
🔄 inside the username field; factory newUsername kept in data/node/bot-factory-suggest.json). Screenshots sent (178–182).
Usage limit hit 2026-12-09 ~22:35; back 2026-12-10 09:09 (Roma 187: «Что у нас с фабрикой ботов? Дальнейшие шаги какие?» → my 188).
**942-3: the law committed 4d6d98fb** (CLAUDE.md §6 sealed + element-instruction.src.md §7); workshops committed custom a1e1308, native
6be9401; dry releases green; the real release → 403 (the node's token, as in 938) — local tags deleted, never on GitHub. Prebuild of the
core RC=0 (logs/942-prebuild.log). Roma 189 «Поехали». Run card: `bash logs/942-release-templates-and-core-build.sh` (his gh key, custom
v0.3.286 + native v0.1.104, pins, workbench push, the core build detached — his press = his yes to the build).
09:31 Roma pressed: custom v0.3.286 + native v0.1.104 on GitHub, pinned (cdbf7661, 84697662), core built 84697662 (09:40, all back).
Live: the Pult page serves factory-dead + the 🔄 row (no old text button), /api/node/join serves factoryDown, the panel's cards door
answers factoryReady false with the two node cards. Card ff048255 closed. Native rollout of CLAUDE.md alone refused (data lacks skills
element-power, before-a-build of earlier releases) — the elements take the law with their «Обновить» (939 tiles). RELEASE.json 1.3.35
committed; `bash logs/942-release-1335.sh --check` → RELEASE_CHECK_OK on 9d91f578. 09:50 ✅ 1.3.35 RELEASED (card c0ebdd5f): Fractera main = fork main = f770fade (ls-remote). NEXT:
Roma updates fractera.ai → its Pult must show its own dead-factory card (the server proof) → a new factory in his new
account → Julia presses again. Then close 942 (summary completed-steps/942-main.md, delete new-steps/942).

**2026-12-10 DAY PLAN (Roma 202–223):** 944 (a stopped subscription: plan new-steps/944/, mocks logs/944-mocks) → 943 (install makes
the factory first, draft) → the Windows repeat. Roma still to update fractera.ai to 1.3.35 (the server proof of 942).
**944 in work:** 944-1 committed 52c3d983 (lib/agent-kit/claude-stop.cjs stopOf), 944-2 committed 857f00b2 (stop-line lineFor, per chat,
buttons, resetWords; 20 tests). 944-3 committed 8bc6761b (csStop one screen: Pult + native Mini App; real-code screenshots logs/944-mocks/real-*.png sent),
944-5 committed b92ccc61 (a sign-in ending a stop restarts live sessions on that login, bridge master + 13 copies). 944-4 committed in the custom workshop 3266895 + d7fd960 (parts map); its dry release v0.3.287 green. Core prebuild RC=0
(logs/944-prebuild.log). RELEASE.json 1.3.36 committed a17ae23b. Run card: `bash logs/944-release-custom-and-core-build.sh` (his gh key,
custom v0.3.287, pin, workbench, the core build detached). AFTER THE BUILD: serve:status = HEAD; this node's custom elements take
v0.3.287 (`npm run template -- offer custom <id> --dry` then without; their agents merge) — proof on an own-login element (own-sgnou has
limits) with a simulated claude-state record + eyes 390 of its /ru/tg; then logs/944-release-1336.sh (copy of 942-release-1335.sh with
1.3.36 / v0.3.287 / v0.1.104) → run card → close 944 (summary, delete new-steps/944).

**(ON HOLD) step 941:** an invitation's bot step is a dead end on an older Telegram. Roma's video (Telegram 144) + fractera.ai's
report development-docs/reports/from-fractera-ai-invite-bot-link-2026-12-09.md: on Julia's iPhone «Получить Telegram-бота» opened
`t.me/newbot/<factory>/<username>` and Telegram said «you can't access this message. You aren't a member of the chat». The link matches the
primary source (core.telegram.org/bots/features#managed-bots; api-changelog: Bot API 9.6, April 3 2026 added t.me/newbot links) — an app
older than that reads it as a post of @newbot. I told Roma (145): update Telegram on that phone; asked (card eef484a6, --answer): add under
the button «Не открылось? Обновите Telegram» + a fallback — the bot by hand in @BotFather and BotFather's answer pasted right on the page
(tokenFrom + getMe, the token in no log), the element gets the bot as through the factory. His answer wakes you; his forwarding the report
already reads as «yes» — build it: lib/node/join/page.cjs (button ~l.129) and lib/node/join/door.ts (what === "bot" ~l.89; add
"botToken" → the element's saveToken of the [item] kit, like lib/node/tg-app/bot-door.ts «token»). Also check `tg://newbot?…` as the
report suggests (only from the primary source core.telegram.org/api/links). Tests with negatives; a 390 px screenshot to Roma BEFORE the
build card; build only by his run card (`logs/941-core-build.sh` with spawn-free inside); then a release 1.3.35 by the same pattern
(logs/940-release-1334.sh → 941-release-1335.sh, RELEASE.json 1.3.35).

**Tonight (Roma's Windows back ~01:00 Canary):** his clean Windows repeat — steps in Telegram msg 79 (reboot; delete
Documents\fractera-test-install and %USERPROFILE%\.fractera; C:\fractera; Claude Code in that folder; phrase «Установи Fractera на этот
компьютер: https://github.com/aifa-agi/web4-node-starter-kit/tree/workbench»). Criterion: his window and bot, never my log reading.
Unproven on Windows: the real npm base, the Claude sign-in, the install agent's pty with a .cmd CLI. NOTE: workbench is behind main now —
push `git push origin HEAD:workbench` before he starts (no pre-push block for workbench).

**Open:** fractera.ai's live proof of 939 (market/stripe «Обновить» tiles); backlog «a second node under another macOS user»; the Pult's
bot setup still shows a text button «🔄 Новое имя пользователя» (not Roma's icon layout — offer once).

**Clues:** a core build or rebuild ONLY after Roma's explicit yes — the classifier refuses my own `serve.mjs rebuild`; give him a run
card `bash logs/<step>-core-build.sh`. A screen goes to Roma as a 390 px screenshot of the real page before a release. A card is the last
message; while Roma talks a design over — no «беру?» card (31: «я не сказал тебе делать я с тобой разговариваю»). One checklist message
edited in place. Roma's layout taste (133): a value on the left, small icons on the right inside the field, no text buttons, no hint paragraphs.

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
