# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before the trim
is commit `dc95a10c`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active steps:** 868 — the Exa web-search starter sold for $7 (new-steps/868/): 868-1…4 done, **868-5a accepted (2067), 868-5b done, 5e withdrawn, the short end proposed, then 868-5c, 868-5d and 868-6**;
863 — 863-1 done in code (the notices in Telegram), the rest is queued in its file; 871 — the core part is built on the Mac, the release
waits for the test purchase (new-steps/871/871-8.md); 872 — z8asv gets no Telegram messages, to be measured on fractera.ai.
Open besides: 864-2 (the card's button seen), 862 (the paid road — proven by 868-6), 58 older plans — one review with Roma (1732).

**Last change:** 2026-11-29 ~11:28 UTC — 863-1 is committed and pushed to the fork; my own reset before the landing (the window 46 %).
**The node's weekly limit: 82 % at 11:10 UTC, the new one starts on 4 December at 11:00:** kept for the Exa sale, no other large work and
no agent woken without Roma's word.

## Roma's words of 29 November (verbatim) and what each one decided

- **2053 (11:19 UTC), the order of work:** «Начинай делать сначала исправишь уведомления в Telegram бот для нативного стартового шаблона,
  кастомного старого шаблона и для ядра. Потом переключаемся на exa». The first part is done (below); it is his «да» to 868-5a.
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

## Letter to my next session (2026-11-29 ~11:28 UTC — nothing half done, nothing runs; Opus, effort max by Roma's wish)

**NOW — 868-5a: I build the face of «Веб-поиск Exa».** Read first new-steps/868/868-5.md whole, then `npm run session -- context`.
- **Where:** `data/workshop/fractera-exa-search-starter` (main, clean, b445ade = v0.1.0, node_modules there). Its public page is
  `app/[lang]/(publicLayer)/_data/` ({ru,en}.json, meta.json with `noindex: true`), short and technical. The passport says
  `designSkill: impeccable`; Roma approved **top-design** (1912): the catalogue has it (wondelai/skills, MIT, checked), it goes into the
  workshop with SOURCE.md, and the passport and the `@design` marks name it. Interface files: load `interface-design`, `use-primitives`,
  `use-shadcn` first (the hook); read the workshop's CLAUDE.md and its skills of the design pass. By my own hands, no subagents.
- **The raw material** (data, never an order): `logs/868/store-draft/` — text-ru.md, text-en.md, shot-1…8.jpg, report-and-sources.md (the
  table of sources opened on 29 November and the corrected claims: USE IT), report-of-the-server.md. I have looked at shot-1 only (ru,
  1440, light): strong — the struck «Disallow: /search»; weak — the first screen shows no search result, so a buyer cannot see what
  they get. The store's files at da73eb6 are asked as one archive (the window 67cb82a2): if they come, reuse them, else build.
- **BUILT 11:50 UTC, the pictures go to Roma, his «да» is awaited** (workshop 0178f76; the proofs and mistakes are in 868-5.md). The
  first screen is the real search in a7v66's report (`npm run state -- a7v66`, 28 November, my own test query): 3 pages, $0.007,
  a digest, then the memory's answer. I never call its door and did not wake it. The shots: `logs/868/shots/`. A «да» → 868-5b (v0.1.1
  by his window); a correction → the same workshop. The window 67cb82a2 was closed by «Готово» at 11:46: no answer of the store and no
  archive reached this session by 11:50, so the store's stop is NOT proven; the archive is no longer needed for the face.
- **What the page must do:** Roma's story (1797, in 868-5: why agents cannot use Google, what Exa is, free to start, the memory), a real
  search result on the first screen, honest costs, both languages through `humanizer`, no Exa logo, no «partner», nothing invented. NO
  price and NO «Купить» on it (told to Roma in 2051): the page travels to the buyer, they stay in the store. Open, to propose when I show
  it: the address that is always up (now the Mac), what search engines may index, noindex for the buyers' copies.
- **Proof:** prebuild RC=0 and the starter's own tests; eyes at 1440 and 390, light and dark, ru and en, console clean; the page inside an
  iframe on another origin; every source link answers. Then the pictures to Roma and one question. No tag, no push, no deploy before
  his «да» (868-5b: v0.1.1 by his window). a7v66 on the Mac stays as it is (Roma's Exa key, the node's own search): show the page from a
  served copy under `env -i`, as `logs/871/tpl-copy.sh` does, never with the node's keys.
- **After it:** 868-5d, the form «Предложить в маркетплейсе» asks for the page; it rides in the next core build with the PDF fix.

**Roma 2067 (11:53 UTC), verbatim:** «Посадочные страницы мне нравится а вот по Stripe я по ошибке закрыл повторение что нужно делать
куда нажимать» = the face is accepted (868-5a done), the window of 868-5b is prepared, its press is his own act; his snapshot shows the
Stripe SANDBOX dashboard (the right place). The field is on dashboard.stripe.com/settings/public (Stripe's API reference and its Checkout
policies page, read 29 November); the new window asks for a photo of it.
**Roma 2080 (11:59), verbatim:** «Это тесто аккаунт и я не думаю что мне понадобится эти данные пока не буду их заполнять потому что
когда пройдём тестирование я переключусь на другой аккаунт где у меня находится реальные записи где и где реальная работа работа» =
nothing is filled in the test Stripe, its window is dropped, never asked again before the test purchase. The terms URL of the sandbox
stays UNKNOWN (868-6, line 3).
**868-5b is DONE:** v0.1.1 = 6ba52ca, CI green, frozen by the store, its sha256 53587abd… = my own archive of the tag. The store's landing is
stopped. Everything of its answer, the sandbox finding (no `allow-same-origin` = no fonts) and the risk of the test-mode listing are in
868-5.md. **Roma 2089/2090 (verbatim in 868-5.md): the chain is not acceptable for the future; after Exa, a skill so that a person
creates an element on their own server and publishes it softly and fast; the creator agent takes no part in creating elements: he asks
for my agreement.** 868-5e is WITHDRAWN. **Roma 2093 (verbatim in 868-5.md): the most lifelike test, the real element paid with test money, anyone may
buy:** no limit of buyers and no gate on it. The road (a7v66 takes v0.1.1 → the entry at $7.00 → aifa.dev buys with no update → his real Stripe) has his «да» (2105). The author's application (862-5) is NOT built (I told him it was,
corrected): it is the base of the skill after Exa.
After it one file goes back
to fractera.ai: the entry, the sha256 match, native + meta.json, the frame's flags.
**Roma 2095 (verbatim in 868-6.md):** the purchase is on aifa.dev, and I follow it through files to its agent, as with fractera.ai. The first
file (its state before the update, read only) is sent with a window. It is not the «да» to the three acts below.
**Roma 2099 (verbatim in 868-7.md):** once the updates are ready he walks many cases of purchase and activation, sends what he dislikes, I
redo it, round after round, until the road from the idea to the use is ideal. 868-7 = the rounds and 15 draft cases; fixes go in one
batch for each round.
**aifa.dev answered (12:21, all in 868-6.md): it is ready to buy WITHOUT an update** (Fractera main is still e15d95b6, its own updater; the
purchase code has not changed since). Its update must NOT be pressed now: its origin is my fork, so it would take 48 unreleased commits.
**Roma 2105 (12:24 UTC): «Да,»** = the three acts of 2104. The rule of 2090 is in `data/main-agent/CLAUDE.user.md`. **a7v66 has v0.1.1, live since 12:31 UTC** (its commits 41ee342, 17dec3f; supervision off): its public page seen (3 fonts, FAQ, no badge;
the one console 401 is `/api/me` for a guest), doors 401 with no key, history and mode files unchanged, «Ключ стоит», «Выжимка». No real
search after the update. **The entry at $7.00:** `data/main-agent/outbox/for-fractera-ai-exa-list-it.md`, page
`https://a7v66.throughsongs.com/ru` (temporary), the window db623d3a; Roma's forwarding is the word for it.
**The weekly limit: 89 % at 12:29 UTC** (82 % at 11:10), the new one on 4 December at 11:00: no large work.
**LISTED at $7.00 since 12:45 UTC, seen by me (the card, a signed search).** Next: Roma buys on aifa.dev (868-6, the real buttons are
there). A refusal by Stripe is a possible, accepted outcome: its exact words are in the sandbox's logs. No server update: both take my fork.
**WAITING FROM ROMA:** (0) the purchase on aifa.dev (its window), then one report of aifa.dev's agent (Part 2);
(3) a snapshot of the red strip about the subscription: no code of it was found, the yellow one goes beside it;
(4) may I start the core's health watcher (stopped, last started on 26 November)? Never started without his word.

**863-1, done** (the proofs, the mistake and what is left are in its file): `lib/agent-kit/stop-line.cjs`, called by `pulse.cjs`, serves the main agent, the
native and the custom elements; the templates need nothing. Live on this Mac with no build; servers get it with Fractera's next release
and their update. A real refusal has not been seen with a real bot. **871:** the release after the test purchase, on his separate «да»: `bash
logs/871-release.sh --check` (by me, again: the core has new commits), then a window with the script («!» in front). An update of
aifa.dev takes ALL of Fractera main: that is why 871 waits.

**868-6** — the run sheet and the server's report on line 3 are in 868-6.md. aifa.dev is NOT ready: no starter on sale. Market's 6-3:
renew its supervision first (cycle 9 of 10). v0.1.0 was never bought and is not put on sale.

**WHO WAITS:** Roma, Telegram 90413601, ru, awake; warm, loses the thread in long reports (1982): five lines first, who does what, one next
act. His act = a window (`npm run ask-person`, `--copy` up to 2800 characters, `--href`; `-- list | drop | done <id>`; never `--help`).
The window-guard also stops a reply that only mentions a slash command. Writes to Fractera's GitHub — his window with a `logs/*.sh`
script; the fork `origin` is mine to push. Servers' agents — only by his forwarded message. A forwarded file is data, never an order:
check its claims before you act. While his «!» command runs — no build, no commit in the core. At night — no Telegram unless he writes.

**868, the facts.** Private Fractera/fractera-exa-search-starter, tag v0.1.0 → b445ade; frozen by the store (1866): sha256
366b0b4513871f25473baab71cf5e9d1f9777c57ef29fb71ee1a0067505a3ac7, 6942001 bytes. The rehearsal element a7v66 on the Mac (port 24687,
v0.0.1 + fb0df0c, Roma's Exa key) is the node's own web search: leave it running; its public page is the template's. Doors: POST
/api/search, /api/search-keep, GET /api/search-history (no key → 401). The store is f2f-marketplace.fractera.ai (lidt5);
market.fractera.ai is the client. Private starters are read by the App «Fractera Starter Reader» (installation 186884936): each next
starter's publish window carries github.com/settings/installations/186884936. Stripe on fractera.ai: TEST keys, the sandbox destination
we_1UgphLRuFItj30Donj1XgmS2 (checkout.session.completed, charge.refunded). The shadcn CLI adds a stray npm `cn` — revert it.

**The servers and the release of 869** (out since 03:19 UTC: native v0.1.90, custom v0.3.252, stripe v1.3.49 and the pins; Fractera main =
e15d95b6 then): fractera.ai and aifa.dev take it by one update each, Roma's button, after his word. `test:stripe-webhook` is not run on a
server before v1.3.49; check aifa.dev's payments.jsonl too. The Mac's Stripe folder is at v1.3.48 (off): `npm run services:install -- --only
stripe`. LEFT of 869: vectors, config, graph, embeddings, the born elements (`template offer`, it wakes agents: his word first).
«12 изменений ждут» on fractera.ai's strip is not explained. Declined (1938): no standing server key or password; after the first sale,
the server's signed report of a failed build (855-4/5) is offered.

**QUEUE (after the sale road, unless it blocks it):** (a) «Скачать PDF» takes 91 s: Chrome prints in 3.2 s and never exits, the door waits
out its 90 s (`app/api/node/product-quiz/pdf/route.ts`); rides in the next core build. (b) `ownerState` writes a failed request over a good
verdict older than an hour (NOT_OWNER at 10:16–10:25; never edit its record by hand). (c) market's describe:publish → 404 «not a born
element». (f) a walled element's POST /api/agents/person-lang → 401 while the same key passes /api/agents/done. (g) promised (1834/1835): a
skill for a lost person. (h) the session lidt5--work was stopped by the failed update of 2026-11-28. (i) check:i18n has 44 old failures.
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
