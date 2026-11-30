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

**NEXT ACTION — build 878 in ONE update (1.3.3), in this order, telling Roma at each green step:**
1. **878-1 the sender's modal** — `components/architect/person-ask-report.client.tsx`: «Отправить» → the modal shows a spinner «Отправляю…»
   → on 202 «✓ Сервер создателя получил ваше обращение. Спасибо за обращение!» and closes itself in ~3 s; a failure stays in the modal with
   its reason + «Повторить» (the report stays queued). Words in `person-ask.i18n.ts` (`report`). The door
   `app/api/node/creator-report/route.ts` → roles `["architect", "admin"]`. Eyes: the three states with the door stubbed (Playwright scratch
   like `report-eyes.mjs`: `page.route` the POST to 202 / 502).
2. **878-2 fractera.ai = the mailbox** — `lib/node/creator-inbox.cjs` + `app/api/creator/report/route.ts`: an accepted report (202 from
   `accept`) is KEPT in `data/node/creator-inbox/queue/<time>-<fp>.json` (no Telegram forward any more; `config` may stay valid without a bot
   — the inbox needs only `{ on: true, creator: { id, publicKey } }`). The creator is pinned once: `npm run creator -- inbox creator
   <path or text of the creator's public key>` (the Mac prints its own with a new `npm run creator -- whoami`: id + PEM, public).
   New doors on the same core: `GET /api/creator/inbox` and `POST /api/creator/inbox/ack {names}` — each request a signed envelope
   `{ body: { at, nonce, action }, publicKey, signature }` by the pinned creator key only (reuse `sign`/`verify` of creator-channel.cjs;
   reject an old `at` > 5 min and a seen nonce); anyone else → 401. Public in the proxy like `/api/creator/report` (`proxy/common.ts:91`,
   `proxy/computer.ts:14`). Tests in `scripts/creator-channel.test.mjs`: forged/other key → 401, pull returns new once, ack removes.
3. **878-3 the Mac core's pull door** — `POST /api/node/creator-inbox/pull` (only on the creator's node: `knownOwner`; caller = the
   element with the node key, add it to the element doors the gate lets through): signs with `data/node/identity`, pulls, acks, returns
   the appeals. Test on two scratch roots.
4. **878-4 the element «Обращения узлов»** — `npm run create -- --native --app project` (skill `create-element`: find first; its step 1 is
   my task with the spec from 878-main.md §3): its clock → the core's pull door → its queue (новое / в работе / исправлено в релизе N /
   отклонено) → its list page → a new appeal = an orange window in the core panel (its own `ask-person`, it shows in the core beacon) + one
   quiet line through the core's notice door → «В работу» → a task to the main agent. Minimal, no model. Its agent builds it; I supervise
   (`supervise-element`), deploy (`POST /api/node/deploy {ids}`) and look (eyes).
5. **878-5** full stand ALONE, prebuild, Roma's yes to the Mac build, release 1.3.3 (`logs/878-release-133.sh` = copy of
   `logs/877-release-132.sh` with the names changed, `--check` first), both servers, fractera.ai pins the creator key (one line through
   Roma), the drill: aifa.dev report → the sender sees «получил» → the Mac's element lists it + the orange window.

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
internet the core's port and pid. (n) 855's old «allow» lives on only in `flush`/`creator -- allow|send` (CLI) — fold into 878.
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
