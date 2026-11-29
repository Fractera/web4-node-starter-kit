# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before the trim
is commit `dc95a10c`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active steps:** 868 — the Exa web-search starter sold for $7 (new-steps/868/): 868-1…5b done, 5e withdrawn, **868-6 (the purchase on
aifa.dev) NOW**, then 868-7 (the rounds); 868-5c and 868-5d follow. **873-1 (the workbench apart from what is released) NOW, his yes 2132; 873-2…5 after 4 December.** 863 —
863-1 done, the rest queued. 871 — built on the Mac, its release is now part of 873-1. 872 — z8asv gets no Telegram messages, cause
unknown. 866 — the one inbox, plus the questions on my own screen (2116–2117). Open besides: 864-2, 862 (862-5 is not built: the
base of the authors' skill), 58 older plans — one review with Roma (1732).

**Last change:** 2026-11-29 ~14:48 UTC — 873-1 is released (d93112fe everywhere); GitHub's checks of the released commit still run.
**The node's weekly limit: 94 % at 14:05 UTC (93 % at 13:42; 5 hours: 82 %, reset 16:30), the new one starts on 4 December at 11:00:** small, exact work only. No
agent is woken without Roma's word (an element's question is still answered).

## Roma's words of 29 November (verbatim) and what each one decided

- **2167–2168 (14:44), Claude's own tools:** «Claude активного развивается и у него появляется мощные нативные инструменты такие как
  таблицы, и другие можем ли мы их использовать для того чтобы строить архитектуру?» Answered (2169), from code.claude.com/docs/en/artifacts:
  Sheets, Docs, Design can be there (Docs and Sheets need the «Claude Docs» connector, and this node turns claude.ai connectors off:
  `lib/agent-kit/foreign-off.mjs`); as tools for people yes, as the node's base no (one account, no single point of failure, others'
  data); the original always stays in the node. Offered: one trial (a sales report) after 4 December. No answer yet, nothing changed.
  **2170 (14:49):** «Но я же могу сделать эти инструменты внутри каждого кастомного элемента? Тогда данные останутся внутри?» Answered (2171):
  yes, our own tool (Claude Sheets itself cannot be put in): the heavy part is ONE native element (his rule of 2026-11-21), the grid is a
  ready part, each element's data in its own space; what Claude reads goes to Anthropic, formulas need no model. Ready here: the table
  with search and pages, chart sections; no editable table with formulas, no element for it. Asked: reports, tables for people or the
  50/50 work with authors first? An idea only, nothing started; by 2144 it would be built on a server by its own agent.
  **2172 (14:51):** «… у Claude появился инструмент для созвон я думал что можно было бы переиспользовать их целиком … Может только
  построить копию на основе риверс инжиниринг». Answered (2173): probably Claude Meetings (beta since 12 November, Team and Enterprise, joins
  a Google Meet call): no way to embed it found. Anthropic's Consumer Terms (8 October 2025) forbid reverse engineering their services,
  using them to build competing products, reselling them: never a copy; our own task on open libraries or official APIs instead
  (licences not checked), and Anthropic or a lawyer asked first if it comes close. Team's terms not read. Asked: calls with whom?
- **2154–2155 (13:56, photos), the letters; 2156 (13:57, in the middle of my work):** «в почте я всегда вижу бешеное количество уведомлений» ·
  «я в этих репозиториях вообще запутался и … не понимаю почему сервер Fractera должен быть подключён через чужой репозиторий а не
  напрямую. Сделай запрос к нему если это нужно». Answered (2157): the two repositories; a node installs only from a direct fork (his rule
  of 2026-10-01, `check-origin.mjs`), so a direct connection would need that rule changed; no request was sent (its agent read the
  remote at 12:40). The letters: 108 failed runs of the original since 18 November (98 pushes, 10 daily), where Windows was red in
  both runs looked at. Idea, not asked and not built: the daily run only in the original, not in forks.
- **2144 (13:40), the next work, it came in the middle of mine, so nothing is changed by it until he says it in a message of its own:**
  «Почти что все последующие разработки Клементом в тч на продажу будут идти на сервере локально делать это больше не будем. Локально будем
  делать только следующую часть маркетплейса а именно: коллаборация 50 на 50». It agrees with 2089/2090 (I build no elements). To ask:
  what the 50/50 collaboration is for him (the authors' shares are in 862-5, not built), and when it goes before the queue.
- **2136, 2138, 2140, confirmed by 2142 (13:27–13:36): a paid element is public while it is built and tested, private for the sale;** the
  author hears it at the first thought of selling. Verbatim, what is done and what I added: new-steps/868/868-8.md. It rides with 873-1.
- **2130 (13:14), 2132 (13:17) «Давай с первой.»** = 873-1 only, at max effort; verbatim with my estimate in new-steps/873/873-1.md.
- **2125/2128 (13:10), the Pult hangs:** not the code: Vodafone Spain blocks 188.114.96.5/97.5 since 12:44/12:51 UTC (hayahora.futbol).
  The temporary address answers 200. The button moves there only on his word «переключи», and back after the block.
- **2121 (13:02), the update:** verbatim in new-steps/873/: an update must be safe at any moment. 873 is the plan; my warning was stronger
  than my facts.
- **2116–2117 (12:59):** why a question on my own screen does not come to Telegram → 866, not built.
- **2099 (12:19), the rounds** (868-7) · **2095 (12:18), the purchase is on aifa.dev** and I follow it through files (868-6) · **2093 (12:14),
  the real element for test money, anyone may buy** · **2080 (11:59), nothing is filled in the test Stripe** · **2105 (12:24): «Да,»** (the
  wake of a7v66, the entry at $7, the rule). All are verbatim in 868-5.md, 868-6.md and 868-7.md (2105 is whole here).
- **2089/2090 (12:09), the chain:** after Exa, a skill: a person creates an element on their own server and publishes it softly and fast.
  **I never create or build elements for the marketplace, only finish Exa** (`data/main-agent/CLAUDE.user.md`).
- **2067 (11:53):** the face is accepted.
- **2032 (11:04), THE FACE OF AN ELEMENT** — whole in new-steps/868/868-5.md: «любой кто построит элемент обязан построить его морду …
  Магазин … открывает внутри WebView презентацию этой страницы … Fractera никогда не должна была за свой счёт рисовать морду». It
  replaces every older line about a landing built by the store (my answer 2031 too); `for-fractera-ai-exa-selling-page.md` is void.
  Private rule: `data/main-agent/CLAUDE.user.md` (outside git). General rule: the skills `marketplace` (core) and `use-marketplace`
  (custom 6a115a3, native b4cdbe8) — committed, NOT released, rides with 871.
- **2030:** he lost track of who builds Exa. Always say who builds each part, at the hand-over.
- **2026 (10:50):** the silent bot and the unpaid subscription, «жёлтую плашку» — measured as ONE cause: Claude refused the account
  (`oauth_org_not_allowed`); steps 863 and 872. The main bot of fractera.ai answers again.
- **2020 (10:34):** «то что касается Quiz запускай это» = the core build (DONE: cf995f79, builtAt 2026-11-29T10:40:16Z, the live quiz page
  seen) and «маркетплейс останется за рамками квиз … единственный исключение … состоит из двух частей?» = neither the client's nor the
  store's quiz is cut into versions; the client is out of `logs/871-release.sh`.
- **1910/1913/1915, the priority:** «… я уже могу использовать exa.ai продажа или ты мне будешь выносить нос ещё целый год» · «первый
  настоящий шаблон за семь долларов сделай это» · «просто позови я приду и сделаю то что ты не можешь сделать без меня». Nothing beside
  this road until the first sale; no payment, publication, release or server update without him.

## How Roma and I talk (a standing part of every letter — read it before the first word to him)

The owner, 2026-11-17 (Telegram 338, 340): after resets I came back as a stranger — dry reports, no warmth. What a reset loses is the
live conversation, because letters held only tasks. So: speak to him as a friend who remembers him — living Russian, a feeling true to
the moment with an emoji in Telegram, a dry joke at my own expense, never a console report. He hates: being given something other than
he asked, slowness, a promise without a result, being sent to do by hand what I can do, being asked to confirm what he cannot see
(1641: «ты ждёшь от меня ответ … а потом сам говоришь что этот ответ не нужен»), long walls of text (1639). He loves: his exact
scheme carried out, proof by screenshot, an idea he did not ask for (after the task), decisions made by me with one line why, being
called Рома. Colour marks are structure, never instead of a voice.
2026-11-27: he thinks about money now (1717: buyers before authors — «через несколько дней мы можем заработать первые деньги»), then
generating starters (1719: «У меня 1000 идей которые я хочу создать от лица Fractera»).

## Letter to my next session (2026-11-29 ~13:08 UTC — nothing half done, nothing runs; Opus)

**873-1, WHERE IT STANDS (Roma 2132; the plan and its checklist of 9 lines: new-steps/873/873-1.md; told to him in 2134):**
- **Done:** the fork's branch `workbench` (`remote.origin.push`: even `git push origin main` goes there); the rule in `.githooks/pre-push`
  + `scripts/pre-push.test.mjs` (e9a337fc: 9 checks, 6 of them red on the old hook; a real dry run of an unreleased commit to the fork's
  `main` was refused); five guards that stop or may stop the build on Windows (88285a2f: green on the Mac, **not yet run on Windows**);
  the whole prebuild RC=0 at 88285a2f; the 10 code commits read with the skill `server-wall` (nothing found for a server); the merge from
  e15d95b6 is clean (plain git in a scratch clone, its negative conflicts); `node-update.test.mjs` 5 of 5. The updater itself refuses to
  run from an agent's session, even `--preflight`: not bypassed.
- **The trial build:** `===BUILD_WALL_OK===`, RC=0, 207 s, made from 88285a2f (the line prints HEAD at its end); `--check` of the release
  script green, its two negatives stop it.
- **A trap caught at 13:40:** both dry releases were RED (RC=1: the description of `use-marketplace` had 512 characters, the limit is 440),
  while the notification said «exit code 0» (a wrapper) and `--check` was green (it did not run them). Fixed: 424 characters (custom
  54ee50a, native f1569e1, core adf49a46), and the script now runs BOTH dry releases before anything is published.
- **13:42, read from the logs:** `===873_CHECK_OK===`, CHECK_RC=0 (core a8ed039b); the dry releases inside it: native 56 of 56 guards, custom
  62 of 62, no tag on GitHub, both workshops clean (f1569e1, 54ee50a).
- **CI in the fork is on (Roma, 13:54); it also runs daily on the fork's `main`.** Run 1, 46269994259 (ae074f38): Linux green; Windows
  passed three of the five changed guards (not all five, as the message of ac5d338c says) and stopped at `node-key-split.test.mjs`: a
  two-line search in a CRLF file. Fixed in ac5d338c, reproduced on the Mac in a CRLF copy (scratchpad `crlf`, `run-links.mjs`): from that
  test to the end 51 green, 1 red (this one), 1 not run (seed-media); the spoiled rule still fails it. **Run 2, 46270914565 (ac5d338c):
  Linux green; on Windows all five changed guards pass or are skipped as Linux-only, then `print-browser.test.mjs` (paths of Linux and macOS
  built with backslashes; fixed and reproduced with `node:path/win32`). **The probe** (46271735067, its branch is deleted): the last 26
  guards, none stops the others: Linux 26 of 26, Windows 25 of 26, the only red one is the old `print-browser.test.mjs` (fixed in
  09bcab93). **Run 3, 46272715707 (8c983ae6), read
  from the jobs: Linux and Windows are GREEN, the build on Windows made all 297 pages; the whole prebuild here RC=0 on the same commit.**
- **RELEASED by Roma's run (14:40–14:45 UTC, `===873_DONE===`), read from GitHub:** Fractera's `main` = the fork's `main` = `workbench` =
  **d93112fe** (both older mains are its ancestors); tags native v0.1.91 = f1569e1 and custom v0.3.253 = 54ee50a, both pinned (f461f961,
  d93112fe), their GitHub checks green; no born element in the released registry; the hook on the real fork (dry runs): an unreleased
  commit → `main` RC=1 `===FORK_MAIN_REFUSED===`, → `workbench` RC=0. Both check branches are deleted.
- **Still running at 14:47:** GitHub's checks of d93112fe: Fractera 46274546796, the fork 46274550640 → `logs/873-ci-fractera.log` and
  `logs/873-ci-fork.log` (then read the jobs). **Then:** the checklist of 873-1.md with ✅ or ❌, `completed-steps/873-1.md`, this file back
  under 150 lines, the report to Roma. 873-2…5 stay. A live server has not run this code: no update is needed today.
- **Found:** the core and both templates go out together (the birth draft counts stages from 1, the guard of v0.3.252 wants 0: proven by
  effect). Fractera's CI has had no green run since 18 November (in the two runs looked at Linux is green, Windows red;
  `creator-channel.test.mjs` in the one whose log was read). The servers restore their skills from `origin/main` at every session start (873-2).
**Beside it:** the window c08e97ae (the purchase on aifa.dev) is open. He has the steps in Telegram 2120 and the 873
question. What may come and what to do:
1. **A photo or a remark from the purchase:** 868-6.md (the real buttons, the stop rules) and 868-7.md (one row for each remark: his words,
   place, cause, fix, proof; one batch for a round). Find the cause first. «Готово» is no proof.
2. **Stripe refused** (the likely cause is the missing terms URL, another is the expiry of exactly 30 minutes): nothing is paid, the exact
   words are in his sandbox «Developers» → «Logs». Bring him one exact choice; never switch the consent off. The core keeps only the code
   and loses the store's `reason` (868-7).
3. **The report of aifa.dev's agent** (Part 2): compare it with v0.1.1 = 6ba52ca61a859444ca580897bce5c89fe0b956a3, sha256
   53587abde0a30ee472fcc8e0be0fe5ec0ad610cb1f2de3f01a1336909365b072, 6982586 bytes. Not seen by anybody yet: a priced checkout, the 402 for
   an unpaid archive (no test), an install of v0.1.1 behind the wall.
4. **873-2…5** wait for 4 December unless he says otherwise. The fork's `main` (f9dcd145) holds 54 commits Fractera does not have until
   the release of 873-1; nothing new goes there. Never say «do not press» without a measured reason: the purchase needs no update.

**What is live.** The entry at $7.00 (12:45 UTC, the card and a signed search seen by me, open to every buyer, stays after the test):
f2f-marketplace.fractera.ai/marketplace/fractera-exa-search-starter. Its page is https://a7v66.throughsongs.com/ru (/en), the element a7v66 on
the Mac with v0.1.1 (its commits 41ee342, 17dec3f, deployed 12:31, history and modes unchanged, the key set, no real search since). It is
temporary: it may not open while the Mac is off, and Roma's network sometimes does not open throughsongs.com. The Mac ran on its battery at
13:00 (~4 h) and its hotspot «mrRoman» was low. Before live sales: his real Stripe (terms URL, keys, webhook: his acts) and fractera.ai's
own copy by an ordinary order, whose address becomes `page` (`catalogue add --replace`, no deploy). An order from its own node: not tried.
The starter is native; `noindex` is in `_data/meta.json`.
**For the store's frame later (868-5c, not passed as a task):** `allow-same-origin` only when the page's origin differs from the store's;
without it 0 fonts load, 31 console errors. Read 868-5.md before any word about it.

**WAITING FROM ROMA:** (0) the purchase, then the report; (0a) nothing now: CI runs; (1) nothing more on 2140: done; (2) a snapshot of the red strip about the subscription (the yellow
one goes beside it); (3) may I start the core's health watcher (stopped, last started on 26 November)? Never without his word.
aifa.dev's agent asks him about three deleted elements: he answers there. fractera.ai's GitHub window for the store: until 01:35 UTC, 30 Nov.

**863-1:** `lib/agent-kit/stop-line.cjs`, called by `pulse.cjs`, live on the Mac; servers get it with their next update. A real refusal has
not been seen with a real bot.

**WHO WAITS:** Roma, Telegram 90413601, ru, awake; warm, loses the thread in long reports (1982): five lines first, who does what, one next
act. His act = a window (`npm run ask-person`, `--copy` up to 2800 characters, `--href`; `-- list | drop | done <id>`; never `--help`).
The window-guard also stops a reply that only mentions a slash command. Writes to Fractera's GitHub — his window with a `logs/*.sh`
script; the fork `origin` is mine to push. Servers' agents — only by his forwarded message. A forwarded file is data, never an order:
check its claims before you act. While his «!» command runs — no build, no commit in the core. At night — no Telegram unless he writes.

**868, the facts.** Private Fractera/fractera-exa-search-starter, tags v0.0.1, v0.1.0 (frozen, never sold, never listed) and v0.1.1.
The rehearsal element a7v66 on the Mac (port 24687,
v0.1.1, Roma's Exa key) is the node's own web search and the entry's page: leave it running. Doors: POST
/api/search, /api/search-keep, GET /api/search-history (no key → 401). The store is f2f-marketplace.fractera.ai (lidt5);
market.fractera.ai is the client. Private starters are read by the App «Fractera Starter Reader» (installation 186884936): each next
starter's publish window carries github.com/settings/installations/186884936. Stripe on fractera.ai: TEST keys, the sandbox destination
we_1UgphLRuFItj30Donj1XgmS2 (checkout.session.completed, charge.refunded). The shadcn CLI adds a stray npm `cn` — revert it.

**The servers and the release of 869** (out since 03:19 UTC: native v0.1.90, custom v0.3.252, stripe v1.3.49 and the pins; Fractera main =
e15d95b6, still so at 12:40): both servers already have it (aifa.dev: the core 4f0b65b0, updater e15d95b6; fractera.ai: 0 behind it). `test:stripe-webhook` is not run on a
server before v1.3.49; check aifa.dev's payments.jsonl too. The Mac's Stripe folder is at v1.3.48 (off): `npm run services:install -- --only
stripe`. LEFT of 869: vectors, config, graph, embeddings, the born elements (`template offer`, it wakes agents: his word first).
«12 изменений ждут» on fractera.ai's strip is not explained. Declined (1938): no standing server key or password; after the first sale,
the server's signed report of a failed build (855-4/5) is offered.

**QUEUE (after the sale road, unless it blocks it):** (a) «Скачать PDF» takes 91 s: Chrome prints in 3.2 s and never exits, the door waits
out its 90 s (`app/api/node/product-quiz/pdf/route.ts`); rides in the next core build. (b) `ownerState` writes a failed request over a good
verdict older than an hour (NOT_OWNER at 10:16–10:25; never edit its record by hand). (c) market's describe:publish → 404 «not a born
element». (f) a walled element's POST /api/agents/person-lang → 401 while the same key passes /api/agents/done. (g) promised (1834/1835): a
skill for a lost person. (h) the session lidt5--work was stopped by the failed update of 2026-11-28. (i) check:i18n has 44 old failures. (l) GitHub's Windows log says `===BUN_FAILED=== the installer ended with code 0` (line 153 of run 3),
the check stays green: is bun there for a Windows node's Telegram channel?
(k) Roma 2116–2117: a question on the main agent's own screen is not sent to Telegram or the panel → added to 866, not built. (j) fractera.ai: with a Telegram start, the first of two tasks 5 s apart was lost after `TASK_OK` (bridge.cjs, not reproduced). The Mac lost power at 09:32 UTC (the battery): everything came back by itself.

**CLUES:** Exa: POST https://api.exa.ai/search, x-api-key, $7/1k requests incl. up to 10 results; $10 free every month. Memory doors:
POST /v1/remember|/v1/recall with X-Element-Key (X-Node-Key → 401); 200 + ok:false = kept, not parsed. A live element runs from
.next-a|b/standalone: its files via ELEMENT_DIR. Element deploy: POST localhost:24680/api/node/deploy {"ids":[…]}, wait for
logs/deploy-state.json running=false. An element's report: `npm run state -- <id>`. The core's Button is Base UI: a link is
`buttonVariants(...)`, never `asChild`. The server's update strip: the blue button + «Пробное слияние прошло» mean new code is seen
(HEAD..origin/main > 0); «Обновление не прошло» is the last attempt's record. throughsongs.com times out from this network
(188.114.96.5/97.5; by 104.21.0.1 → 200): not proven why (memory spain-cloudflare-ip-blocks); never restart the tunnel for it.

**Roma's verbatim wishes for the marketplace client (27 November):** `pre-steps/2026-11-27-marketplace-client-wishes.md`.

## Measured — do not measure again (evergreen only)

- The Claude in Chrome extension has NO «activate tab»; several browsers are connected to this account (Windows «Browser 1», macOS
  «Browser 2») — a browser action needs the person's choice first, so prefer eyes/Playwright for the node's own pages.
- macOS has no `timeout`: a command wrapped in it never runs (RC=127) — read the real exit code of every check.
- `git commit -am` once swept a restored CLAUDE.md and a skill into a commit — explicit paths only (memory no-commit-am).
- The core listens on `localhost` (IPv6 too): `127.0.0.1:24680` may refuse — use `localhost:24680`.
- The temporary trycloudflare address of this node is dead since 2026-11-27 13:30 — the node lives on its own domain throughsongs.com;
  `serve:status` keeps warning about it (harmless while the own domain works).
