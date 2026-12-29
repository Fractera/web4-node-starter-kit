# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Open from before 6 Dec:** 915-4 and 915-6 (the archive), 913 (material the person sends → our own skill); the rest is in git, commit 37ad9cbf and later.

## Letter to my next session — THE CURRENT ONE (2026-12-29, about 14:25 UTC: 1.3.50 waits for his press; part 1036-2 is two thirds done; go on at once, ask nobody)

**START HERE.** Effort max, by his word. His words, verbatim: **5939** (13:25) «Согласовано, из еняния в работу. Также ты же помнишь про стартовую часть проблемы? Внесение изменений в ядро и бла-бла-бла чтобы архитектура знала о том что элементы живут в разных временных пространственных и физических слоях» · **5942** (13:27) «Работаем». He was told: the law and the locks are shown (5948); the repair is ready, one press, and I build the stand (5952, 14:15); **the first live screen with the clock this evening, about six** (5940) — that is 1036-4, so 2 and 3 must be short. Two presses for the templates, the core's build, one press on the server, Geochron's drawing are asked separately.

**0. HE IS HURT, and he is right (14:21–14:23): the instruction of the mail.** His words, verbatim. **5954:** «Подожди про документы почтой и браузер который я просил читать ровно как и документы любого элемента предполагалось что это крошечный фрагмент инструкции который по сути описывает навыки которые нужны для тех Ильиных значений и кастом на усиливает инструкцию именно на каких-то пользовательских кейсов. Я прочитал твою инструкцию и увидел что это просто перечисление API запросов … выглядит как помойная яма в которой ты все свалил не думай об экономии … вместо инструкции которая коротко говорит если это то делай это вот так ты просто продублировал IP библиотеку» · **5955:** «… Именно так я себя чувствую когда посмотрел на эту инструкцию которую ты загрузил на сайт сука это не инструкция это издевательство …» · **5956, the shape he wants:** «Вместо того чтобы использовать лучшие практики инструкции которые говорят ты агент почты твоё место в архитектуре такое твоя задача делать вот это в такой последовательности обращай внимание на это когда этот её делай это если так то делай вот так… ничего этого не написал».
- What he read: https://mail.fractera.ai/under-the-hood/the-skill — `scripts/guide-structure.mjs` of the mail (`npm run guide:structure`) puts there the laws of its CLAUDE.md §11, the table of all doors and `lib/mail/DOORS.md` whole. My fault, said so (5957), without excuses, with a sketch in his shape: ты агент почты → твоё место → работа по порядку (пять шагов) → следи за этим → если … → …; the custom element adds its own cases («Штаб»: заезд в отель → час из письма в план); one page, no name out of the code; I read IT after every reset instead of the eight long parts (4939). I asked «Строй верный?».
- **Nothing is rewritten before his answer.** His «да» makes it the next work at once, before the rest of 1036-2: (1) §11 of the mail's CLAUDE.md in that shape (it is the element's own section; the laws stay, short, under it), (2) the page on the site is that text, the reference of doors leaves the site (it stays in the repository), (3) the same for the browser, (4) the working document's chapter «Инструкция почты» is that text too, (5) the shape goes into the skill by which every element's §11 is written (`create-element`, the templates), so that it is never a list of doors again. If he corrects the sketch, the sketch is mended first. Talk to him as a friend, short; no defence, no price of tokens: «не думай об экономии».

**1. The small release 1.3.50** (commit `cde3a8e0e`, branch `release-1350`): every check is green (the prebuild from its second step, the types, 169 tests in three zones on record, `release-1350.sh --check`). The card **`42150f8e`** «Выполнить» is with him. When he presses: both mains on GitHub are `cde3a8e0`, `npm run ask-person -- done 42150f8e`, `git merge` of that commit into `main` (the same lines are there, RELEASE.json comes with it), `git worktree remove data/workshop/core-1350`. Not pressed — no reminder. No core build, no servers.
The core's whole prebuild of 1036-1 ran too: 248 steps, one red, and that was my new file of the stand (a word the guard 639 reads), mended. So 1036-1 is green.

**2. Part 1036-2** (`new-steps/1036/1036-2.md`, read with `1036-main.md`). Written and committed today, the core only:
- **The stand:** `scripts/stand-two-places.mjs <folder> [--life <n>]` with `scripts/stand/world.mjs` (the world: the element's own built server, its own commands, a listener in place of the core and Telegram, the moment counted apart by `moment()`) and `scripts/stand/clock.mjs` (the preload: the moment out of a file, a minute's timer in 40 ms, Linux for the element's code, no internet). Seven lives, three side by side, about a minute: 0–3 a day of four pairs, 4 the flight to New York, 5 the two nights of Madrid, 6 nobody confirmed the clock. It builds the folder's server once for its files (`.next/stand.json`).
- **Its results lie in** `logs/1036/stand-custom.txt` (the template's HEAD `2e6f9655`, 21 rows in a minute: «завтра в 14:00» and a matter right in all pairs, the autumn night right; red as they should be before part 3: `--in 2h`, an hour taken while nobody confirmed the clock, 02:30 of 28 March that never rings, and after the flight what repeats and what is set there: the living process does not take the new zone) and `logs/1036/stand-344.txt` (**the control:** the released v0.3.344 in the worktree `data/workshop/w-1036-344`, must be red by his case: «rang 23:00 in Vladivostok»; its first build fell for want of the generated lists, `built()` now runs the folder's `predev` first, the run was started again at 14:26, detached). Read both first; what is wrong in the stand itself is mended before part 3.
- **The lock on the way out:** `.githooks/pre-push` (a third target, `workshop`: every branch and tag to any repository of Fractera asks `--proven`), `scripts/workshop-lock.mjs` (`npm run workshop:lock`, set in all 26 clones, `--check`), `proofs-by-zone.mjs` (Madrid, Vladivostok, Kolkata, Los Angeles; a folder with `lib/cron` also passes the stand, `stand: true` on record; a site by its `test`; built pages alone are on record with 0 tests), `template.mjs` (the lock at `clone`, the dry push past the hook). Tests: `pre-push.test.mjs` 12, `proofs-by-zone.test.mjs` 7, green.

**Left in 2:**
  a. `scripts/stand-two-places.test.mjs` for the prebuild: a folder with a FAKE element (git, `lib/cron`, `scripts/calendar.mjs`, `.next/standalone/server.js` with a clock of its own, `.next/stand.json` for these files) that counts right (lives 4, 5, 6 green) and one that counts by the machine (life 0 red, «rang 23:00 in Vladivostok»); seconds, not a minute. It and `node scripts/workshop-lock.mjs --check` go into `prebuild`.
  b. **A person's server is no judge of a test** (point 5 of the plan): `scripts/services-install.mjs`, `checksOf` (about line 686): a step with `proof` gets `TZ=UTC` and `PROOF_FACTOR` in its environment; the factor is measured once a pass by a standard task (a child of Node that hashes a fixed amount; how long it takes on this Mac is the unit; never under 1, at most 10). In the templates a small module `scripts/proof-limit.mjs` (`limit(ms)` = ms × the factor) for the tests that hold a limit; the eighth sign `limit` in `check-two-places.mjs` (it reads the tests only; byte for byte the same in the core and both templates). The lines there are: custom `lib/maps/maps.test.mjs:306`, `lib/projects/choices.test.mjs:76`, `lib/projects/one-card.test.mjs:104`, `scripts/test-zones.mjs:24`; the mail `lib/mail/meaning.test.mjs:22` and `scripts/test-mail.mjs:8` (240 s, the one that fell on 28 December); about fifteen in the core, a debt by name.
  c. The skills: `release-template` lines 70–71 and `before-a-build` lines 51 and 70 name Berlin, Tokyo and Los Angeles and «by hand»: four places, the stand, the lock.
  d. The whole prebuild of the core (`logs/1036/prebuild-from.mjs check-local`, detached), the summary `completed-steps/1036-2.md`, `git worktree remove data/workshop/w-1036-344`.
**Rows of the stand that come with their parts:** the pen of a distance `--in 2h` and the refusal of an hour with the words `npm run clock` (3), an entry of a place `--tz Europe/London --of Лондон`, once and every Monday (3, 7), the list on today's wall (3), Lagos that confirms Madrid's hour in December, looked at in April, by the widget's door (4), one person with two elements and a turned-off element woken in time, by `lib/web4-items/element-calendar.cjs` `nextDue` (8).

**3. Then 1036-3** (an entry knows its hour and its zone), 1036-4 (the clock on the home). Load `interface-design`, `use-primitives`, `use-shadcn` before an interface file.

**Where the work lives:** the core on local `main`, pushed as `git push origin main:workbench` (origin/main moves only with a release); the custom template `data/workshop/fractera-custom-item-starter`, the native one beside it: 1034 and 1036-1 are committed there, NOT released (`logs/release-1034.sh` names older commits: write a new one for 1036). Explicit paths in every commit: `APP-CONFIG/app-config.json` and `WEB4-ITEMS-REGISTRY/web4-items.json` are the node's state and stay out. The words to use: «the node's machine», «компьютер узла». The debt of `check:two-places` is 421 lines, parts 3–8 lower it (`node scripts/check-two-places.mjs --lower`).

**Learned today:** a foreground `sleep` or a command over 90 s is refused by the node (946): to the background and end the turn. `cd` into a folder moves the session there: use absolute paths and `git -C`. A scan that names `.claude/skills` together with `grep -r` is refused: `git grep`. A wide listing costs the window. The image library `sharp` asks for the system's name, so the stand says Linux only to the element's own code. A command of the template finds its folder by where it lies: the world copies `lib` and `scripts`. `logs/1036/prebuild-from.mjs <word>` runs the rest of a prebuild and collects every red one. A changed word inside a `@part` raises its version in its `parts.json` and in the recipes, then `npm run build:parts-map`. `parts_find`: no clock and no list of zones, they are born in 1036-4. Bot API: a key of the list may be blue (`style: primary`, KeyboardButton).
**The tools of the drawing** (`logs/1036/`, outside git): `stills.mjs [numbers]` puts the pieces into the live pages in Telegram's day theme; `law/shot.cjs` → a picture of a text. The built screens of 4–6 are held against the thirteen stills (messages 5925–5937), inside Telegram: his standing order (4939) for this step.

**His mood:** exact, in a hurry to see it built. Messages that come while I work are knowledge, not orders: end the turn soon, so that his next word comes as a turn.

**Open beside it, not now:** the card `e9e4dd64` (the passport of q1ah4) waits for his word. `new-steps/1037-…` (the 19 $ plan on the home of fractera.ai) waits for his «согласен», asked after 1036. `new-steps/1032/1032-2.md` (the return after a cut) rides in the next release after 1.3.50, now 1.3.51. The browser (1021): its plan from zero after 1036.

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
**4 Dec (912-6, 3717 «какого черта»):** a product he never named rode into a plan from MY reading — a say-back question, never a plan line;
a channel outward is a native element born on a need (3720). He wants the foundation, not tips (3484); a law goes to the node AND the
elements in one step; his scheme said back hop by hop (3488); on the phone he cannot paste into a terminal — a card «Выполнить» (3466).
**15 Dec (1262 «на китайском языке?»):** to him — the thing he sees, yes/no, when, why, ten words each; architecture stays in documents.
He answers a screen fastest as REAL code on the bench («Идеально» in minutes); he thinks in shapes — build exactly that, show two states.
**9 Dec (msg 31):** «Да блядь я не сказал тебе делать я с тобой разговариваю» — while he talks a design over, NO card «беру в работу?» and
no plan to approve: discuss, give my leaning, one question; a card only when he asks for a decision.
**17 Dec 23:09 (2255), THE SAME MISTAKE AGAIN:** «Я просто просил список сюда какой-то ещё дипло делаешь? У нас идёт обсуждение» — he asked
for links (2234) and asked a yes/no (2244); I turned it into a kub97 build + a deploy. In a design talk I START NOTHING (no task, no build,
no deploy) unless his words name the act («запусти», «собери», «выкати»); what exists I send as a link, the rest I answer in the chat.
**16 Dec, the landing day:** he dictated the whole page from the beach at Fañabé, phone only, in a fine mood («Это просто божественно», «ровно такой какой
я её вижу»): what worked was speed, the real scene at once, his points kept as his, one honest truth said in passing. Talk light, send pictures.
**19 Dec, part two of the landing:** «контраст на хуй … поэтому я тебя просил сначала прислать скриншот» (2701): a STILL first, a film only after his «да»; look at contrast before sending (dark translucent cards on a dark panel failed). «Вообще другой принцип моделирования» (2742) and «тут он избыточен, а нужный экран ты так и не создал» (2745): where he drew a mock himself, build HIS screen and never repeat what part one already shows.
**19 Dec 12:19–12:35, «ты врёшь»:** an imitation of what we agreed (SVG pictures for React Flow; my own time-coordinate lines instead of Handle → Handle) is a LIE in his eyes, and he is right. He believed only after evidence in the same message — the source line, the page's own DOM count, a real-mouse video (2781 «Хорошо теперь ты доказал»). Never write «этот экран», «встраиваю» — send the thing.
**21 Dec night (3534–3546):** a design talk of six rounds ended in «Да создавай это» because every answer carried a checked fact (the
router 2/2 on his example, the face on Sonnet, the quiz header opus/max, his own 3488, force 5) and his idea said back in his words; my
one correction (a native has no product quiz) made his version stronger. Two of my lines he answered faster than I sent — read 3538/3539.
**22 Dec 11:08 («Фатальная ошибка», «это что за урод»):** he asked for the FULL mirror of Telegram’s cloud and got one line with a wrong name
— a stand-in again (2363, 19 Dec). When he shows a thing of Telegram, copy it whole, line by line, from its own screenshot, before code.
**26 Dec, the night of the mail (4748–4779):** he answered every still in two to five minutes and was pleased with short words and a drawing at once. What he put right: a new tile on the home,
two unlike things glued into one card «to save room», the browser's live button I had forgotten. So: before drawing a screen that exists, open the live one (`logs/1012/live-home.mjs`) and draw on it.
**26 Dec, 08:53, «всё исчезло» (4793):** a press must leave a trace where it was made: a plate that vanishes looks like a breakage, even when the emptiness was agreed on a drawing. Whatever a person turned on needs a door that is always there.
**28 Dec evening (5723–5739):** I mended the wide thing first and let the small fault of the day stand, and the mail idle for three hours. Next time: the smallest act that puts his server right goes out the same hour, the systemic one is talked over
with him before it is built, what is NOT mended is said first, and work that depends on nothing starts at once. A wide phrase of mine («один упавший элемент») is asked back «в точности»: name the case it holds for.
**Facts:** `claude auth status` → `email` (the agent's own Claude account; on a server each element its own); recall by meaning MIN_SCORE
0.4 (expected 0.451–0.692, unrelated ≤0.348), 0.12–0.19 s per message; working-process laws file = `.claude/modes/work.md` (32 lines);
the store's `forget` door erases a node's messages/bookmarks — never reuse that name.

**26 Dec 13:31 (4939, my yes 4940), HIS STANDING ORDER, EVERY SESSION:** «ты пожалуйста смотри всегда этот документ после того как обновишь сессию прям запомни я именно для этого его и делаю». After this letter, before any work: `sh logs/read-doc-now.sh https://browser.throughsongs.com/ru 1` (then 2, 3) and `… https://mailbox.throughsongs.com/working-document 1` (then 2–5), all eight calls in one message: a part is what one call shows whole, the struck words are left out (without the number the output is cut to nothing); only the part being built if the work is one of them; the pictures only of the screens I build now, right before them; then the built screen beside the drawn one. **The price, measured 29 Dec: the eight parts are 215 KB, about 100 thousand tokens after every reset.** While the work is 1036, its own document is `1036-main.md`, `screens.md` and the thirteen stills; the eight parts are read when the work is the mail or the browser, or when he says so (he is told it in the message of 1036-1).

## Measured — do not measure again (evergreen only)

- **The node's vectors do NOT tell the kind of an activity** (23 Dec, MiniLM, 19 kinds with examples, 61 titles never shown): 30 right of 58, and every nonsense title got a kind. A kind is named by whoever reads the words (the router, the face, the secretary), never guessed by code.
- Haiku as the secretary, 2026-12-21 (the real task of Roma's run, a stand-in `projects`): it EXECUTES a clear numbered step (a buried
  conditional 0/2 → its own step 7/7) but JUDGES context badly (an «ALWAYS» step fired 3/5 times on messages with no purchase, pulled from
  the talk's history; the kind came as a sentence). Anchoring it to «the words quoted in this run's task» gave 6/6 and 0/6. A run costs
  $0.0035–0.005. Roma 3486: «инструкция в Хайко … минимально … действия … за счёт функции скриптов».
- Google Maps share links (2026-12-21, Roma's two samples; never store his home): `maps.app.goo.gl/…` → ONE 302; a pin → `maps.google.com/?q=<lat>,<lon>`;
  a business card → `?q=<name, address>&ftid=…` with NO coordinates (the page draws them by script — scraping Google is against its terms).
  OSM Nominatim `search?q=Leroy+Merlin+Adeje&format=jsonv2` found it (shop/doityourself, point, address); its policy (operations.osmfoundation.org):
  ≤ 1 req/s, an identifying User-Agent, attribution, cache results. Roma's place flow (3426): a QUESTION, buttons «📍 Да, я ещё здесь» ·
  «🗺 Уже уехал, пришлю метку» · «Не запоминать» (all web_app); the named place beats the track (he may write from a gas station).
- **The official Telegram plugin 0.0.7 drops every button press except its own `perm:` ones** (`~/.claude/plugins/cache/claude-plugins-official/telegram/0.0.7/server.ts:738`), and while an element's session runs only the plugin reads that bot (the kit's `telegram.cjs` `idleTick` yields): an element's button during a live session must be `web_app` or `url`, never a callback. Send/edit/delete from the node work alongside.
- **Models are aliases, never ids** (Roma 3582, 22 Dec: «хард кодом навсегда остался 5.5?»): the core and the template pass only
  `opus|sonnet|haiku` (matter-run MODELS, router-run, routing.json); Claude Code 2.1.354 (installed here 21 Dec 19:44, its CHANGELOG)
  made `opus` = Opus 5.6, `sonnet` = Sonnet 5.6, effort default medium on them; kub97's builder ran claude-opus-5-6 from 22 Dec 00:35,
  the secretary claude-haiku-5-5 (no Haiku 5.6). A process started earlier keeps its old binary (mine: 2.1.353 from 19:35 → Opus 5.5);
  `~/.claude.json` autoUpdates false, 2.1.355 out 22 Dec 05:44 (bug fixes). Read a run's real id in `logs/builds-<id>.jsonl`.
- Claude Code 2.1.353: `--effort` low|medium|high|xhigh|max (its help); the word «ultrathink» typed in a message raises the effort for ONE turn (binary identifiers `ultrathink_effort`, `ultrathinkTypedRaises`, `perTurnEffortActive`; grep the 316 MB binary by `grep -a -b -o` + `dd` at the offset — a regex with leading context runs for minutes). Roma 3239/3241 named it for the router ladder: code → Sonnet → «не уверен» → one Opus max call (answered 3242).
- Claude Code 2.1.353 supports `updatedInput` in PreToolUse hooks (its own help text): a hook may rewrite a tool's input. Telegram facts of 19 Dec: `date_time` `r` live in the client (Bot API 9.5), bold yes, no text colour, a private bot chat prints no sender name, `deleteMessage` < 48 h.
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
- Self-hosted Next sends a page `s-maxage=…, stale-while-revalidate=31535970` and a browser may SHOW its old copy for a year: since 969
  a deploy keeps the previous build's static one generation (core) and custom ≥ v0.3.295 sends documents `private, no-cache`; a build id
  marker `/_next/static/<id>/_buildManifest.js` tells whose files a server serves. zsh: never `path` as a variable (it is PATH).
- The Claude in Chrome extension has NO «activate tab»; several browsers are connected to this account — prefer eyes/Playwright.
- macOS has no `timeout`: a command wrapped in it never runs (RC=127) — read the real exit code of every check.
- `git commit -am` once swept a restored CLAUDE.md and a skill into a commit — explicit paths only (memory no-commit-am).
- The core listens on `localhost` (IPv6 too): `127.0.0.1:24680` may refuse — use `localhost:24680`.
- The node lives on its own domain throughsongs.com (the trycloudflare address died 2026-11-27); throughsongs.com times out from Vodafone
  Spain on match days (memory spain-cloudflare-ip-blocks); never restart the tunnel for it.
- A browser tab opened before an update keeps the OLD bundle: ask for ⌘R before judging a banner (2253 vs 2258).
- At a start before the network, GitHub is silent: the owner verdict now holds (queue b, 70f4fe28); if the system part was restored over
  work anyway — `npm run owner -- --fresh`, then `git checkout --` the restored files from HEAD.
