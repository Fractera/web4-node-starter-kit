# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-08 ~01:40 Canary — written at 59 % of the window; 927/928/929 live, 931 approved, 930 card waits)

**Where I stand.** Shipped tonight: **927** «Ключи», **928** Telegram's «Назад» everywhere, **929** GitHub + «Развёртывание» in the custom
Mini App — core built 01:26 (commits 0d37895a, b01fc540, 528d442f, 7d7ac577, 726d4f8f), custom template **v0.3.283** released (tag 6039c6c0)
and pinned 86cb94a; dqtfc («Рома 2») took it (06c8370), deployed 01:30, eyes at 390 match the approved mocks (logs/eyes/2026-12-08T01-30-41/45/50),
sent to Roma 4563-4566. Not yet seen on his phone: «Назад», «Подключить GitHub», a rollback.
**NOW: 934-E — the install engine, E0 in work.** The path changed with fractera.ai's letter v3 (Roma 4776,
`for-mac-install-through-desktop-2026-12-08.md`): Claude Desktop once (the fork's link), then the WHOLE install in the person's own bot;
the Mini App «Установщик» (dkhq0) is not on this path. Plan `new-steps/934/934-engine-plan.md` (104792da): E0 an old node first ·
E1 silent base install.sh/ps1 · E2 the window «Твой бот» · E3 the install agent in Telegram · E4 the bot passes to the main agent
(the one core build) · E5 words. **Roma's yes, card 60c20c1f, 17:01 Canary: «Запускай в работу.»** (the plan + a test macOS user for
the clean-Mac proof; creating it needs his admin password — his act, in a window, when E1's proof comes). Done on the way: 2bcc6f8b
(the refusal no longer says «pm2 delete all»), 3950b830 (the Spain line, zone-gated). **E0 logic DONE 60813c97**: `scripts/old-node.mjs` (find/take off an old node: every
fractera-* process inside its folder, core fractera-web4 or the earlier fractera-agi, live or saved; its LaunchAgent; never the folder),
check-local and serve:remove on it (serve:remove used to leave the gatekeeper and elements-watch running); `npm run test:old-node` 6/6
in its own PM2_HOME. **E0 screen waits: card 0708447e** (my proposal: «Удалить старый и поставить новый» / «Оставить старый» instead
of the plan's «Обновить тот узел»; every phrase needs his «да»); it is built inside the window of E2. **E1 DONE 8642c163** (summary `completed-steps/934-E1.md`):
install.sh/ps1 + launch.mjs --base, proven on a clean home in 175 s (ps1 unproven). The test bed stays:
`/private/tmp/claude-501/s/062015533784/scratchpad/e1/` (clone `node/`, home `home/` with Node, CLI, Bun, plugin). **E2 engine DONE 9cd0cbc3**: `scripts/install-window.mjs` (loopback doors under a path
secret + Origin: state/old/token/login; token → getMe → bot files 0600; reads the bot for a private `/start <mark>` → access.json,
person.json; stops reading), `npm run test:install-window` 6/6 vs a fake Bot API, the kit's telegram.cjs reads its files back. install.sh
opens it right after Node once `scripts/install-window/page.html` exists — **the page's words wait for Roma** (after card 0708447e: one
card at a time). Measured: the CLI in a clean home is NOT signed in (`claude auth status` → loggedIn false) — the window's «Войти в Claude»
is needed; sharing with Desktop — measure live. **E3 DONE 7654802d**: `scripts/install-agent.mjs` (pty claude --channels …
--permission-mode auto; ~/.claude.json onboarding/theme/trust of the project only; paste after a fresh bot.pid + 2 s; lock
`install-agent.json {pid}`; ends when launch.json `started` + quiet; then `handover()`), the window starts it when base + admitted +
signed in; the kit's idleTick keeps off a bot with a live install-agent lock (13 copies). Tests: install-agent 3/3, wake-button 12/12,
install-window 6/6. **E4 code DONE 6a72b1ad**: `lib/node/install-handover.cjs` (one-time mark), wake
reason `installed` (node key, build only, fresh mark consumed once), the runner's `handover()` (mark, applyMenu, the welcome task with
tunnel/localhost/Pult/Spain line by zone, retried), the window sets zone.json from the computer at admission; install-agent 5/5. The
door is live only after a core build. **NO second version (Roma 4817: «Не будет какой-либо второй версии сейчас делай в
соответствии с тем циклом которой я показал если что-то уже сделал не так переделывай»; 4819: README must carry the install).** The
cycle = the channel post (Roma 4815, recorded in 934-main): the link alone → the window → BotFather → «Старт» → «Начать установку» →
install → the main agent + Пульт. Done: c785b58c (after «Старт» the window's own talk + «Начать установку»; the install agent starts only
after the press, the base and the sign-in; rehearsal: the press ends it; install-window 8/8), d69ca906 (README «How to install» = the
post's 9 steps, the agent note: clone + `sh install.sh`; fractera-launch.md: base-and-stop / the install agent's rules; CLAUDE.md head,
sealed 70d56d98aced). Screens redone by Roma 4828 (blue #60A5FA accent/buttons as on root's original, the iPhone with
the Pult, the bot's name HelloAgenticWorldBot + username hello_agentic_world_<6>_bot — no hyphens: Telegram allows only letters, digits,
_ — with «Скопировать», BotFather opened by t.me/BotFather?text=%2Fnewbot) 9b51d9d8; **Roma approved (card 8b54b3e6, 18:39): «Новые
экраны установщика поддерживаю»**. The word «репетиция» with the link → install.sh --rehearsal (f69d2d46). **workbench = f69d2d46.** Sent
(4839): on this Mac the rehearsal — Desktop → Code → Local → empty folder → «https://github.com/aifa-agi/web4-node-starter-kit/tree/workbench
репетиция»; a real install only on a computer without Fractera, the same link without the word. **Waiting for his pass.**
**Then:** the full prebuild (`npm run build`'s prebuild chain) → push workbench → a REAL pass needs a computer WITHOUT Fractera (on this
Mac the real path shows the old-node choice — never press «Удалить» here: it is the live node) → Fractera release (Fractera main first,
then the fork's main, `logs/873-release.sh` pattern). This node's own core build (the `installed` door) only on Roma's yes. Queued: 935 Pult on Telegram Serverless, 936 the
Telegram agent «дозорный» (after 934). Roma 4694: slow, small steps.
**937 — DONE (not built): the sleeping bot's queue** (f6e2ea76, 01d8e07f, summary `completed-steps/937-sleeping-bot-queue.md`) —
rides the next core build; owed a live proof after it.
**933 — DONE: the laptop battery** (Roma 4654/4660, mock «выглядит идеально» 4665, «В работу» card 96b1f658). 933-1 the cover of
«Система» draws the node's own battery beside the dashboard icon (green ≥50, yellow 20–49, red <20, a bolt on the charger; none without a
battery — a server, a desktop), read by lib/node/battery.cjs (pmset 13 ms / Linux sysfs) in the Pult's 30-s «live» call. 933-2 the core's
health watcher reads it once a minute and pushes 20/10/5 % once per discharge through /api/node/notice (kind `battery` 🔋), the charger
clears them; no battery twice → it stops asking. Proofs before the build: tg-app 26/26 (thresholds + markup), eyes at 390 of the real page
(75, 34, 12c; none → no tg-app-battery), prebuild RC=0, tsc 0. BUILT on Roma's «Хорошо» (card 7b8a4f78): detached RC=0 13:11:25, live build 696e9682; the live Pult page carries batt()/sysBat; the watcher restarted 13:11:07 with the new code (no battery line yet — 66 %, nothing crossed, no battery-alerts.json); the built notice door knows kind battery. OPEN: a real push below 20 % not yet seen.
Then **932** (shipped):  (Roma 4600; mocks v3 approved 4622 «Отлично в роботу»). CODED, commit 4defad70, prebuild RC=0, tsc 0, tg-app tests 25/25,
the real page seen at 390 (eyes 10-17-47 reset, 10-19-45 update tile, 10-22-55 «Система», 10-23-00 data window): reset-door.ts (soft = a
`pult-reset` line → the agent writes its letter and runs clear --continue; hard = session clear), update-door.ts (bannerView over
lib/deploy/update-state.ts — moved out of /api/node/update unchanged; hide = data/node/pult-snooze.json a day), system-door.ts + archive.ts
(the last measurement data/node/pult-system.json; «Ваши» = registry kind user; export by a one-time link /api/node/tg-app/archive?t=,
element = folder without node_modules/.next* + data/services/<id>, system = data/ without own elements, workshop, backups, model,
skills catalog + registry, never .env.local; probes: dqtfc 33 MB, system 78 MB). Roma's yes 66bc8743 10:31. ✗ My first `npm run serve:rebuild` ran inside my own process tree and died with me (RC 137, 10:32) — a core
build from my session is ALWAYS `npm run serve:rebuild:detached`. Detached build RC=0, builtAt 10:36:01, running 10:37. Proofs: the live
Pult page carries resetWin/updTile/sysGauge; the archive door through the temporary address — a bad ticket 410 «link-expired» (negative);
the state's system/release proven by the tsx probe of the same libs. Positive proofs wait for Roma's phone (export download; a soft reset
resets me). Then (Roma 4632/4639): RAM+disk two columns, live every 30 s while visible, «+ Элемент (продукт или партнёр)» — commit 5edcbe2c, second core build on his «Да» (card 3686a932, 11:01), DETACHED — RC=0, builtAt 11:04:45, the live page carries sysTick and the new label; Roma's card 931bc826 «Отлично» 12:14 — but by effect NO export reached the node (data/services/dqtfc/archive.json still 10:23 from my probe): card set «again»; his second «Отлично» 12:37 — still no export by effect (archive.json 10:23). Card closed; the export's positive proof is STILL OPEN (the door answers 410 to a bad ticket on architect.throughsongs.com — the Pult's address; a real ticket only from his phone). The 30 s reading writes nothing — taken on his word. NOT BUILT: «Загрузить данные» (restore of an element / the system) — 932-5, told to Roma.

**931 + 930 — LIVE on dqtfc (02:07 build, 437fddc took v0.3.284, `taken` recorded e4cfda1), screenshots sent to Roma 4595-4598**
(logs/eyes/2026-12-08T02-08-56/09-02/09-08): /tg/build matches the approved mock. Root reborn 4095bd3 from v0.3.283, old root in
data/backups/root-retired-20261208-014937; throughsongs.com 200 again after my port defect (installer gave 24686, the domain points to
24683 — fixed by the registry port + `services:install --only root`; lesson: a run card never hard-codes a port, a rebirth keeps the old
port). Roma 4590 was hurt: «полночи ждал … ничего не изменилось» — I said «собрано» before it reached dqtfc. Never say built before eyes on
the element. **Polish waits for the NEXT custom release** (workshop commit after ad212fc, prebuild RC=0): the deploy row's hint shorter
(hour today / date another day), «Реверс-инжиниринг» title wraps. Not proven: Telegram «Назад» on his phone (asked him). Root may take
v0.3.284 by `template -- offer custom root` when Roma wants. Core NOT pushed (pins e3477311, e4cfda1) — goes with the next release.
**Then:** completed-steps summaries for 927, 928, 929 (+930, 931), their plans deleted in the same commits (`new-steps/927/`, `928-…`, `929-…`).
**Roma's words tonight (verbatim):** 4511 «Это просто ужас проблема дизайна … скомкано и наехала друг на друга … не работает кнопка вернуться
назад»; 4516 «проверь все вкладки назад на всех вкладках»; 4517 «вкладка GitHub есть вкладка развёртывания они не работают … используй
соответствующие стилю дизайна»; 4533 «убей свой рут и подними кастомные шаблон для него стандартный … root мне не нужен вообще»; 4537 «Зачем
нужна кнопка ввести если вместо этого ты можешь сделать стрелочку вправо … нельзя мне сначала показать скриншот»; b9a43714 «Наконец-то ты
сделал красиво как я ожидал. Строй именно так»; 4550 «перепроверить все в режиме максимальных усилий»; 4555 «Ты обновляешь стартовый
кастомные шаблоны верно?»; 4568 «четыре кнопки которые расположены вертикально … каждый из них открывает свои возможности … Покажите дизайн»;
4573 «А какой смысл в кнопке чат который находится вверху? Вообще не понимаю».
**Clues:** mocks from real markup — scratchpad `mkmock.py` (helpers before «# ── GitHub: connected»; rows may be `<a>` now — the 01:34 patch
takes any tag), eyes `file://… --width 390 --telegram`; the native page — `elementPage.html()` with `function call` stubbed. TS probes — `npx tsx`
with a `server-only` shim on NODE_PATH, `.mts` in scripts/ (top-level await), deleted after. A run card is fingerprinted: edit its script →
drop it, put a new one. «Предпросмотр» is not in the Mini App (127.0.0.1 only). The template's translations read only the element's own
OpenAI key — a pre-existing gap vs CLAUDE.md §2, not fixed, tell Roma once. Template tsc noise (not mine): stale `.next/types`, `lib/own-site.test.mts`.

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
