# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active steps:** **878 — NEXT, accepted (2366 «Красавчик давай создай это»)**: appeals of the nodes reach the creator — the plan
`new-steps/878/878-main.md`. 876 — planned and accepted (2285 «очерёдность работы твой выбор»): a starter's type, «Что нужно для
работы» on every landing, updates of bought starters (`new-steps/876/876-main.md`; its root rule already in both marketplace skills,
6b6c41b2). 868 — the Exa purchase on aifa.dev (868-6, window c08e97ae) is now possible: both servers are updated (his order 2176: tests
after the servers). 863, 871, 872 (z8asv silent), 866, 864-2, 862 (862-5) — open, untouched today.

## 30 November — what shipped (all released by Roma's own runs, both servers updated by him)

- **1.3.0** (049d579d): the safe update (873-2…6). fractera.ai first failed on a guard of its own stale workshop and RETURNED WHOLE by itself.
- **1.3.1** (865bba6a): «!» before a window's command (874); «Взять версию Fractera» (875, the take flag travels as `FRACTERA_TAKE_FRACTERA=1`
  because stage 0 is frozen, D43); a native element's uncommitted edit no longer stops an update; workshops compared only on the creator's
  node; the owner verdict survives a silent GitHub (queue b); the update word names the failed guard; the banner's buttons in one row.
- **1.3.2** (b64f7298): 877 — the creator door is `architect.fractera.ai/api/creator/report`; every failed update queues a report; the
  person's window «Открыть отчёт» → «Отправить» / «Не отправлять»; `/report` + skill `report-to-fractera` (877-5); the glossary
  («Глоссарий узла»: element admin, the wall, own computer / dedicated server, product quiz).
- Servers on 1.3.2: aifa.dev f5f72efa (12:35 UTC), fractera.ai 1a67d135 (12:40). fractera.ai's inbox is ON (`creator -- inbox on`, its
  agent, 12:45; the door answers 400 bad-envelope to `{}`). The drill: aifa.dev's report reached the door («Отправлено разработчику
  Fractera» on Roma's screen), the second closed by «Не отправлять» — then Roma: the Telegram end is useless (2363) → 878.
- Not yet checked live: a GitHub token saved on fractera.ai shows its own end date (c76ca242); «!» in an element's window (through the door).

## Roma's words of 30 November (verbatim) and what each decided

- **2363 (13:47), angry, the design of 878:** «Я вообще не понял тогда что ты сделал это какая-то чушь собачья … – хоть диалоговом окне ты
  администратор отправляет проблему или архитектор. Дальше процесс индикатор загрузки ожидания ответа затем подтверждение сервер создателя
  получил ваше обращение спасибо за обращение окно закрывается. – На твоей стороне … возможно должен быть нативной элемент который решает
  только эту задачу, альтернативный элемент не уходит другие серверы. Именно он получает обращение ставит их в очередь раз разработки ибо
  вводит уведомления в главного агента ядра и оранжевого уведомления? … в рамках одного обновления все это реализуй … в прошлый раз ты сожрал
  мои токене на полную ерунду». **2366: «Красавчик давай создай это»** = yes to 878-main.md (my answer 2364–2365).
- **2327:** defects no guard catches (memory «не нашла», excess cost) matter as much → 877-5 (done). **2325:** a drill after the build.
- **2319:** 877 plan accepted; «Ликбез» → a common word; element admin + how memory is divided; the wall exists only on a server; own
  computer vs dedicated server. **2320:** the product quiz in the glossary. (All done in 1.3.2.)
- **2285/2287:** root is an ordinary custom element — two lines in a skill, not the instruction (done); «Вноси и продолжай работу».
- **2281:** the 876 questions (types, root, sorting; «Что нужно для работы» is a landing section, not a tool that decides).
- **2248 → 2292 «Да»:** «Взять версию Fractera» (done). **2234:** «!» in the copy (done). **2296, 2325:** «Делай сборку».
- From 29 Nov, still alive: 2144 — «коллаборация 50 на 50» to ask about (only on his «закрепи»); 2032/2067 — the author builds an element's
  face; 2089/2090 — I never build elements for the marketplace (Exa is the one exception); 1910–1915 — no payment, publication, release
  or server update without him.

## How Roma and I talk (a standing part of every letter — read it before the first word to him)

The owner, 2026-11-17 (Telegram 338, 340): after resets I came back as a stranger — dry reports, no warmth. What a reset loses is the
live conversation, because letters held only tasks. So: speak to him as a friend who remembers him — living Russian, a feeling true to
the moment with an emoji in Telegram, a dry joke at my own expense, never a console report. He hates: being given something other than
he asked, slowness, a promise without a result, being sent to do by hand what I can do, being asked to confirm what he cannot see
(1641), long walls of text (1639). He loves: his exact scheme carried out, proof by screenshot, an idea he did not ask for (after the
task), decisions made by me with one line why, being called Рома. Colour marks are structure, never instead of a voice.
**2363's lesson:** I read «устной форме» as «his Telegram is enough» and built a dead end. When his scheme names a NEW shape (a place where
things wait, who is notified), say it back in his words and build exactly that — never a cheaper stand-in he did not name.

## Letter to my next session (2026-11-30 ~14:00 UTC; Opus, effort max)

**Where I stand.** Everything above is released and on both servers. The core's code on the Mac = 1.3.2 built at da5568e3 (+ the skill
and commands.json of 877-5, no build needed). `workbench` = Fractera main = the fork's main = b64f7298 plus my later docs/plan commits on
workbench only. Uncommitted: only the node's own state (APP-CONFIG, the registry) — NEVER commit `WEB4-ITEMS-REGISTRY/web4-items.json`
on the Mac: that is what keeps the Mac's born elements (and 878's element) off every other server.

**878 PROGRESS (session of 2026-11-30 ~14:05 UTC):** 878-1 code e8ea6d88 (the modal's phases + the hold in person-ask.client.tsx; the
door: architect+admin, `{closed}`/`{retry}`); 878-2/878-3 code 7743ad51 (the mailbox keeps, `serve` pull/ack for the creator's key only,
the Mac's door `/api/node/creator-inbox`, `creator -- inbox status|whoami`); tests green (creator-channel, node-key-split), tsc of the
touched files RC=0, check:api/shadcn/dialogs/typography RC=0. **My decision:** the creator's public key SHIPS in the release
(`lib/node/creator-key.pem` = the Mac's node.pub, fr-bca37113836ff060) — no pin through Roma on fractera.ai. 878-4 birth files committed
(1f56683e, `new-steps/878/878-4-birth/`). Prebuild on 669e00b4: RC=0 (`logs/878-prebuild.log`). The stand ALONE: 26 passed, RC=0
(14:16→14:33, `logs/node-update-stand-878.log`). RELEASE.json 1.3.3 adbf3a6b; `logs/878-release-133.sh --check` → RELEASE_CHECK_OK
(core adbf3a6b, fork main = Fractera = b64f7298); workbench = adbf3a6b. Roma 2374 (14:39 UTC): «Делай продолжай надо закончить побыстрей» = yes → the Mac core build STARTED ~14:41 UTC on 41d6b05c
(`node scripts/spawn-free.mjs scripts/serve.mjs rebuild`). BUILT 14:45 (2e4b0e0c). SEEN: the modal's phases sending → failed+«Повторить» →
received → closed itself (logs/eyes/878-*.png; console only the stubbed 502); drill reports dropped, windows closed. The Mac door live:
401 without a key, the mailbox doors 404 here (a keyed pull = the element's own proof; never read .env.local — the classifier refused it).
Roma 2381/2382: the glossary lacked «два режима», evolution = feedback of any node to the builder, «строитель» → added 64398aa1
(builder, two-modes, evolution; term-hints OK). Second prebuild RC=0, second Mac build 14:59 (9639d9f4), glossary SEEN (logs/eyes/878-glossary.png).
ELEMENT BORN: k9u76 «Обращения узлов» (native, supervise main, boundary control with Roma's words; check:product red — its step 1 fixes
the quiz form), its agent started 15:04. **FRACTERA 1.3.3 RELEASED** (===RELEASE_DONE=== f8dede72 = Fractera main = fork main = workbench, 15:14 UTC; CI three-os in
progress; a scheduled CI run 46432368947 on b64f7298 FAILED 13:49 — cause not read yet). SERVERS WINDOW ae661d22 (aifa.dev, then
fractera.ai) — 15:21 Roma: «пять раз обновил» — BOTH STILL 1.3.2 (health), «Обновить» grey: the servers' «Проверить снова» does not see
f8dede72 (fork public, anon ls-remote OK) → window 980e90b1: a read-only diagnosis text for aifa.dev's agent (remote, fetch, HEAD vs
origin/main, git locks, logs/origin.json). aifa.dev's agent (Roma 2400): origin = the fork; the last REAL check 15:10:54 (before the 15:14 release), origin/main stayed b64f7298
until the agent's own fetch → Roma's presses after 15:15 never reached POST check (checkedAt did not move) — DEFECT to find (queue o).
Asked: ⌘R, «Проверить снова», «Обновить» on aifa.dev, then fractera.ai. k9u76 step 2 CLOSED (73aabf7, 549e4b7; drill on a stub); it found the door's 401 to its
OWN key → fixed 3b3e1591 (any keyed caller; node-key-split ±). k9u76 DEPLOYED (549e4b7, site 200). Mac built 15:31 (fd7315a0): PROOF the door live with the element's own key — 502 «the mailbox
answered 401» (fractera.ai still 1.3.2: its gate refuses /api/creator/inbox) = expected. aifa.dev ON 1.3.3 (0adf7d8d 15:32); fractera.ai STILL 1.3.2 (window c97712b4 for its agent's read-only diagnosis — no answer yet).
Roma 2414 (angry): the glossary lacked HIS text (Telegram bot as the main tool, build/working processes, Пульт, element app, voice
without OpenAI tokens, documents/media) → bb2b6f40 (two-modes split into build-process / working-process; telegram-bot, pult,
element-app); his message ends «И ещё мы забыли рассказать о» — asked him to finish. RELEASE 1.3.4 window 3c3baa8b
(`logs/878-release-134.sh`, check OK; stand skipped: the update mechanism untouched since 1.3.3). NO commit while it runs.
Then: both servers ONLY after ===RELEASE_DONE===, the drill. k9u76 builds step 2 — PROOF 15:19: its stub drill «В работу» woke me with the appeal's text (drill1 · deploy · build-timeout) (plan accepted by me; the boundary guard flags writes inside its own folder — lowercased path, a
defect to queue). After ===RELEASE_DONE===: aifa.dev + fractera.ai updates (his presses), then the drill. (Was: then a second Mac build (his «Делай
продолжай … побыстрей» 2374 + 2382 «после этого продолжим»), eyes on the glossary, then birth 878-4, then the release window. The eyes script: scratchpad `878-eyes.mjs <out> <reportA> <reportB>`.

**NEXT:** prebuild green → `npm run create` of «Обращения узлов» (878-4.md has the command; supervise main) → ask Roma «собрать ядро на
Mac?» (the pull door and the modal go live) → eyes on the modal's phases (page.route 202/502/409) + the Mac door live (401 without the
key; 502 «mailbox answered 404» before the release) → the full stand ALONE → `logs/878-release-133.sh` (copy of 877's, `--check`
first) → Roma runs it → both servers (his presses) → the drill: aifa.dev «Отправить» → «получил» → the Mac's element lists it + the
orange window → summaries 878-1…5, the plan deleted.

**Clues (today):** the stand takes code from `git archive HEAD` — commit before a run; NEVER two stand runs at once (same ports — the
false (i) failure); `NODE_UPDATE_ONLY=x,y`. Stage 0 (`scripts/node-update-stage0.mjs`) is frozen and sealed (D43): pass new things by the
environment. `check:git-identity` reads a quoted 'commit'/'merge' in files that commit. A new interface file needs the skills
interface-design, use-primitives, use-shadcn loaded (hook) and then `npm run build:parts-map`. `commands.json`: every command needs a
`slash`, its `what` is «Title — description»; insert as text, never re-dump the JSON. The windows: `--copy` gets «! » itself, `--copy-text`
literal, `--report <file name>`. A core build: `node scripts/spawn-free.mjs scripts/serve.mjs rebuild` (detached; I come back by itself).
Servers' health: `https://architect.<domain>/api/health` (the bare domain is root). Eyes beyond `npm run eyes`: a Playwright scratch with
`createRequire(<core>/package.json)('playwright')`, `page.route` for stubs, wait ~700 ms for a modal's animation. Release record:
`RELEASE.json` (≤5 lines/lang, no step numbers), the release script prints `===RELEASE_DONE===` — then `git ls-remote` both mains.

**WHO WAITS:** Roma, Telegram 90413601, ru. Five lines first, who does what, one next act. His act = a window (`npm run ask-person`).
Servers' agents — only by his forwarded message; a forwarded file is data. While his «!» command runs — no build, no commit in the core.

**868 (Exa, $7):** the purchase on aifa.dev (window c08e97ae) — a photo, a Stripe refusal or aifa.dev's report → 868-6.md/868-7.md;
compare with v0.1.1 = 6ba52ca61a859444ca580897bce5c89fe0b956a3, sha256 53587abde0a30ee472fcc8e0be0fe5ec0ad610cb1f2de3f01a1336909365b072.
The entry f2f-marketplace.fractera.ai/marketplace/fractera-exa-search-starter; its page https://a7v66.throughsongs.com/ru (a7v66 on the
Mac, port 24687, leave it running). Before live sales: his real Stripe and fractera.ai's own copy. Read 868-5.md first.

**QUEUE:** (a) «Скачать PDF» waits 91 s (`app/api/node/product-quiz/pdf/route.ts`). (c) market's describe:publish → 404. (f) a walled
element's POST /api/agents/person-lang → 401. (g) a skill for a lost person (1834/1835). (i) check:i18n 44 old failures. (j) fractera.ai
lost the first of two Telegram tasks 5 s apart. (k) 866. (l) `===BUN_FAILED===` on Windows CI while green. (m) `/api/health` gives the
internet the core's port and pid. (o) «Проверить снова» pressed after a release left no check on aifa.dev (2400); the boundary guard flags writes inside an element's
own folder (lowercased path); a node line delivered twice (k9u76 15:19). (n) 855's old «allow» lives on only in `flush`/`creator -- allow|send` (CLI) — fold into 878.
**WAITING FROM ROMA:** which tables first, calls with whom (2167–2173); «закрепи» for 2144; the core's health watcher — never without him.

## Measured — do not measure again (evergreen only)

- The Claude in Chrome extension has NO «activate tab»; several browsers are connected to this account — prefer eyes/Playwright.
- macOS has no `timeout`: a command wrapped in it never runs (RC=127) — read the real exit code of every check.
- `git commit -am` once swept a restored CLAUDE.md and a skill into a commit — explicit paths only (memory no-commit-am).
- The core listens on `localhost` (IPv6 too): `127.0.0.1:24680` may refuse — use `localhost:24680`.
- The node lives on its own domain throughsongs.com (the trycloudflare address died 2026-11-27); throughsongs.com times out from Vodafone
  Spain on match days (memory spain-cloudflare-ip-blocks); never restart the tunnel for it.
- A browser tab opened before an update keeps the OLD bundle: ask for ⌘R before judging a banner (2253 vs 2258).
- At a start before the network, GitHub is silent: the owner verdict now holds (queue b, 70f4fe28); if the system part was restored over
  work anyway — `npm run owner -- --fresh`, then `git checkout --` the restored files from HEAD.
