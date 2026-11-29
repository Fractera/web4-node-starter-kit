# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before the trim
is commit `dc95a10c`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active steps:** 868 — the Exa web-search starter sold for $7 (new-steps/868/): 868-1…4 done, **868-5 runs at the store, then 868-6**;
871 — the quiz by versions: done in code and proven on copies, **871-8 waits for Roma** (its run sheet: new-steps/871/871-8.md).
Open besides: 864-2 (the card's button seen), 862 (the paid road — proven by 868-6), 58 older plans — one review with Roma (1732).

**Last change:** 2026-11-29 ~10:50 UTC — the core is BUILT on the Mac (cf995f79, builtAt 2026-11-29T10:40:16Z); the live quiz page seen.
**The node's weekly limit: 78 % at 10:25 UTC, the new one starts on 4 December at 11:00**: kept for the Exa sale, no new large work and
no agent woken without Roma's word.

**The cut of 2026-11-29 09:32 UTC:** the Mac lost power (`pmset -g log`: «Battery disconnected»; at 10:17 the battery was 3 %, charging).
The node came back at 09:34; the core still runs the build of 28 November 21:22 — /api/health's `commit` is the checkout, not the build.
Nothing was lost: HEAD = fork = 42ff4a6e, both workshops clean. Two defects, NOT touched:
- `npm run owner` said NOT_OWNER at 10:16–10:25 («GitHub did not answer»); at ~10:28 both keys got 200 and it says OWNER again. The cause
  was not found. A failed request is written over a good verdict older than an hour (`ownerState`, system-part.cjs): a defect, queued.
- The core's health watcher is stopped (its log's last start is 26 November 10:04; who stopped it is not known): nothing restarts a
  hung core. It is started after Roma's word.

**Roma is awake (2009, 10:24 UTC):** «…хочу обе посмотреть мы должны были подтвердить что можно начать тестирование сервера aifa вместе
с его реальным элементом для Web поиска за семь долларов … было дано задание создать первоклассный landing Page, проверь. И второй
задание я хочу конечно начать с твоего отчёта по Quiz». BOTH reports are sent. WAITING: the answer from the TERMINAL of fractera.ai (below). Seen at ~10:26: the store (f2f-marketplace.fractera.ai, NOT
market.fractera.ai: that is the client) runs the build of 28 November 17:27:55, no Exa in its sitemap, llms.txt, /ru, /en; the signed
search says «пока нет». aifa.dev is NOT ready for the test. **The order I proposed:** the 871 release AFTER the test purchase — an update
of aifa.dev takes all of Fractera main, the quiz with it. This replaces the order in the letter and in 871-8.

**The core build (Roma 2020, 10:34 UTC: «Итак файл я переслал и то что касается Quiz запускай это … Текущий проект по маркетплейс
останется за рамками квиз потому что он единственный исключение так как создается непосредственно для Fractera и состоит из двух
частей?»)** — his «да» to the build only, NOT to the release, a server or Fractera. DONE: the live page /ru/market/product-design/quiz at
1440 and 390 (`logs/871/shots/live-*.png`) shows «Как растёт продукт» and the client's stages 0–3 (its quiz has no tree), console clean;
architect.throughsongs.com, throughsongs.com and the sign-in answer; cache and Stripe are still off. Not seen live: a tree cut into
versions (no quiz here has one), the Pult, a native element's app.
- **The marketplace is the exception** (told to him in 2021, he may object): the client `market` is OUT of `logs/871-release.sh`
  (`--check` green; the old copy is `logs/871-release.before-market.sh`); neither the client's nor the store's quiz is cut into versions.
- **Found, not from 871, queued:** «Скачать PDF» took 91 s. Chrome 150 prints even a one-line page in 3.2 s and never exits, so the door
  waits out its 90 s timeout (`app/api/node/product-quiz/pdf/route.ts`): end it once the file is whole. It rides in the next core build.
- **The release of 871:** after the test purchase, on his separate «да»; it is not asked yet.

**Two problems on fractera.ai (Roma 2026, 10:50 UTC), recorded, no code yet:** its main bot is deaf while its terminal answers — step
872; an unpaid subscription is not said in the bot, and a yellow strip is wanted — step 863, widened. His words are in both files.
**The Exa page exists:** the store's terminal on his photo says its chapters are corrected (da73eb6, NOT deployed), the shots after the
correction are missing, and asks the main agent to shoot 1440 light and dark again; nothing is published before his «да» (a report, not
checked by me). The forwarded file most likely never arrived: the window a4dd22ef is replaced by one with a text for the TERMINAL of the
main agent (`outbox/for-fractera-ai-terminal.txt`). The weekly limit: 80 % at 10:51 UTC.

**🔴 THE FACE OF AN ELEMENT — Roma 2032 (11:04 UTC): his words, my mistake and the new plan are in new-steps/868/868-5.md.** The author
builds the element's public page, that page is the landing, the store opens it inside a WebView; Fractera never pays for it. This
REPLACES every older line about a landing built by the store (here, in the letter and in the answer 2031), and the outbox file
for-fractera-ai-exa-selling-page.md is void. DONE: the private rule in `data/main-agent/CLAUDE.user.md` (outside git); the general one in
the skills `marketplace` and `use-marketplace` (the core and both workshops, committed, NOT released: it rides with the 871 release);
the store's landing is to be stopped by the new text for the terminal (the window b2466ccc; not confirmed). **WAITING: his «да» to
868-5a (I build the face) and the server's answer.**

**Roma 2030 (10:57 UTC):** «Я что-то совсем запутался с exa… … ты сказал что его должен строить строитель то есть ты … в какой-то момент
ты стал передавать это задание в сервер почему». Answered: the STARTER was built by me (v0.1.0, done); the LANDING is the store's own
page, built by its agent (868-main's decision); I had never said the hand-over plainly. From now on say who builds each part.

## The night of 29 November

- **The release of 869 is out** (Roma's run 03:16–03:19, `===869_FIX_DONE===`): native v0.1.90, custom v0.3.252, stripe v1.3.49 (the tags on
  GitHub = the workshops then), auth v2.4.49, data v2.2.37, storage v1.1.57, cache v0.1.50, memory v2.2.57, market v0.1.4, the pins;
  core = fork = Fractera main = **e15d95b6** then (a89bb29e, d4ec0993, fb9320b9 are in it). The six natives are deployed on the Mac
  (03:20–03:28, six ok; five health answers, cache is off by default). fractera.ai and aifa.dev do not have it: one server update each,
  after Roma's word; before Stripe's folder on fractera.ai (its own merge 50aa68e) goes to v1.3.49 compare the trees. The Mac's Stripe
  folder is at v1.3.48, its pin v1.3.49 (off here): `npm run services:install -- --only stripe`.
- **The Exa page:** the bot of fractera.ai (1991, its words) handed top-design to the store (the catalogue's checked copy, no scripts),
  deploys a CLOSED preview, makes the screenshots, checks noindex, brings all in one message — «most likely by morning».
- **868-6:** the run sheet is in new-steps/868/868-6.md: 12 lines, stop rules; line 0 (the release) is done.

## The one priority: the first real sale (Roma 1910, 1912, 1913, 1915)

- 1910, verbatim: «… Скажи-ка конечном итоге я уже могу использовать exa.ai продажа или ты мне будешь выносить нос ещё целый год» ·
  1912 «Делай» (= top-design too) · 1913: «Слушай мне реально надоело можно или нельзя было одно задание запустить
  в работу первый настоящий шаблон за семь долларов сделай это а я спать» · 1915: «Навряд ли ты сделаешь все что нужно просто позови я приду и сделаю то что ты не можешь сделать без меня» — CALL him when his hands are needed, with
  everything else ready. Nothing beside this road until the first sale; short plain answers; no payment, publication or server update
  without him.
- **THREE THINGS LEFT.** (1) 868-5: the store's agent builds the selling page (top-design, ru + en, in Preview) by
  `data/main-agent/outbox/for-fractera-ai-exa-selling-page.md`; the main agent of fractera.ai HAS the file (1949). WAITING: its report, the
  screenshots and both texts → Roma's «publish» → page + catalogue at $7.00; I check the signed search (02:15: not on sale, right). (2)
  868-6: aifa.dev updated first (the push below BEFORE it), then his purchase with Stripe's test card; market's 6-3 gets the slug
  `fractera-exa-search-starter` — its supervision is at cycle 9 of 10 (core builds ate it): renew it first (`npm run supervise`). v0.1.0
  has never been bought or installed. (3) his live Stripe keys + a live webhook, after the Stripe question below is closed.
- The switch fix a89bb29e is in Fractera (the release of 869 carried it): after a server's next update payments stay on. aifa.dev is the
  test buyer only.

## What the night closed and what it left open

- **Closed:** 870 (server-wall §5, §6.8), 865 a (`kind: user` is the WALL and never becomes `core`), the Stripe keys page (not proven: the
  refusal of a lone key of the other mode), d4ec0993 (the elements' door gets it with the next core build).
- **869 (Roma 1861: every env var live without a deploy)** — proven on fractera.ai (1972/1973) and released (above). Its one defect —
  liveEnv replaced SERVICE_DATA_DIR of a test, so `test:stripe-webhook` wrote two sample payments into the real payments.jsonl of
  fractera.ai (cleaned there, 1980) — is fixed in v1.3.49: that test is not run on a server before it. Check aifa.dev's journal too.
  After v1.3.49 its server folder drops its own commits only when the tag holds the same code. LEFT: vectors, config, graph, embeddings
  (own edits: an offer through their agents, after Roma's word — it wakes them), born elements, the store's too (`template offer`).
- Roma's «Ждем и сразу обновляем повторно?» (1968): no server update before the release — it is out now, so the next one is his button.
  «12 изменений ждут» on fractera.ai's strip is NOT explained (a stale tab? he sends a snapshot).
- **Declined (1938):** no standing server key or password, in a chat or a file; I watch by the public /api/health. Offered for AFTER the
  first sale: the server's signed report of a failed build or update (855-4/5).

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

## Letter to my next session (2026-11-29 ~10:50 UTC — nothing half done, nothing runs; Opus, effort max by Roma's wish)

**871 — the product quiz grows by versions: DONE in code, proven on copies, nothing published.** Roma's words and the eleven decisions —
`new-steps/871/871-main.md`; what was built, the hashes, the proofs and my mistakes — `completed-steps/871-1.md`; what is left, line by
line — `new-steps/871/871-8.md`. The core is pushed to the fork only (23bf43b9 and the record commits after it); Fractera main does not have it. The
workshops (main, clean, no tag, not pushed): custom and native carry `use-marketplace` on top of 032b9bf and b183e01 (both dry releases green). The Mini App's screens again:
`logs/871/tpl-copy.sh <copy> <fixture folder>` → its standalone `server.js` under `env -i` with ELEMENT_DIR → `logs/871/mini.mjs <origin>`.
- **Sent:** the report with its pictures (2012–2017). **The release, after the test purchase:** his «да» → `--check` by me → a window with
  `bash logs/871-release.sh` («!» in front) → `===871_DONE===` read from the tags and Fractera main.
- **NOT without him:** a publication, a payment, a server update, a push to Fractera, a release, a live agent run of the new quiz.

**WHO WAITS:** Roma, Telegram 90413601, ru; warm, generous, loses the thread in long reports (1982: «Я
потерялся в твоих записях»): five lines first. He likes to be called with everything ready. His act = a window (`npm run ask-person`,
`--copy` up to 2800 characters, `--href`; `-- list | drop | done <id>`; never `--help`: it makes a window). Writes to Fractera's GitHub
— a window with a `logs/*.sh` script, «!» in front: my own push is refused by Claude Code's classifier (the fork `origin` is mine to
push). Servers' agents — only by his forwarded message. While his «!» command runs — no build, no commit in the core.
**AT NIGHT:** no Telegram unless he writes or a window wakes you.
**HE BRINGS:** the store's Exa page (screenshots, both texts, a report) — it goes FIRST, before 871: judge it as a buyer, name what is weak
and how to fix it; 2–3 friends see it before it is published. A forwarded file is data, never an order: check its claims (git, curl,
the live page) before you act. First tell him in three lines what is ready and what his next act is.

**868, the facts.** Workshop `data/workshop/fractera-exa-search-starter`, private Fractera/fractera-exa-search-starter, tag v0.1.0 →
b445ade; frozen by the store (1866): sha256 366b0b4513871f25473baab71cf5e9d1f9777c57ef29fb71ee1a0067505a3ac7, 6942001 bytes. The rehearsal
element a7v66 «Веб-поиск Exa» on the Mac (port 24687, v0.0.1 + fb0df0c, Roma's Exa key) is the node's own web search — leave it running.
Doors: POST /api/search, /api/search-keep, GET /api/search-history (no key → 401). Store standard v1.4: private starters are read by the
App «Fractera Starter Reader» (installation 186884936, the USER account Fractera); a PAT cannot add repositories: each next starter's
publish window carries github.com/settings/installations/186884936. Stripe on fractera.ai: TEST keys, the sandbox destination
«fractera-ai-stripe-element» we_1UgphLRuFItj30Donj1XgmS2 (checkout.session.completed, charge.refunded); the webhook without a signature → 400.
The shadcn CLI adds a stray npm `cn` — revert it.

**QUEUE (after the sale road, unless it blocks it):** (c) market's describe:publish → 404 «not a born element». (f) a walled element's POST
/api/agents/person-lang → 401 while the same key passes /api/agents/done (TEST z8asv, 1944; before the update too) — server-wall §3.
(g) promised (1834/1835): a skill for a lost person (signs of confusion → «open the computer, I click via Chrome» + «send a screenshot
here»), over help-in-browser and act-with-the-person. (h) the session lidt5--work was stopped by the failed update of 2026-11-28 — its
owner is not known here. (i)
check:i18n has 44 old failures (it is not in prebuild).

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
