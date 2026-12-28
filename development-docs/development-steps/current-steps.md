# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Open from before 6 Dec:** 915-4 and 915-6 (the archive), 913 (material the person sends → our own skill); the rest is in git, commit 37ad9cbf and later.

## Letter to my next session — THE CURRENT ONE (2026-12-28 19:25 UTC: both templates live by the person's clock, 1.3.49 did NOT reach the server, the two elements stand still until the limit returns at 22:30)

**START HERE, effort MAX (his 5704).** He was angry at 18:03 to 18:12, and right: «каждый раз когда ты остаешься без контроля и сам начинаешь придумать себе работу ты делаешь долго дорого» · «Заканчивай давай уже сколько времени мне ждать». Results, short words,
nothing beside the agreed work, a systemic repair is talked over first. At 19:00, on the server's card: «Понятно не жди работай дальше». At 19:05 by Telegram (5778, 5779), the order of the clocks: «Главное кастомные шаблоны почини сразу … новым нужны правильные часы.
Остальное мы сможем как то и в процессе править» · «Браузер почта и кастомный элемент часы, еще нативный стартер часы это то что надо сражу».
1. **THE LIMIT RULES EVERYTHING.** 19:18: five hours 92 %, the week 91 % (18:59: 65 and 88). Three agents on max = 27 % of the five hours and 3 % of the week in 19 minutes. By the law of the 15 % I paused kub97 and mail at 19:2x (`npm run close`). The five hours return at
   22:30: ONE background wait until 22:31, nothing heavy before it, only answers to him. Then `npm run task -- mail "go on with part A from where you stopped"` and `npm run task -- kub97 "…"`: go on with your plan; the mail builds its doors, A and B first; it changed eleven names, they stand at the foot of 1033/contract.md, bring the stand-in and the screens to them with the part you are in; POST /api/mailbox takes zone. The week's rest is about an hour of the three on max, then all stop until 1 January 11:00: told to
   him; his words «снизь усилие» = `npm run session -- model opus <id> --effort high`. Never suggest an account.
2. **THE SERVER: 1.3.49 WAS NOT INSTALLED.** It stands on 1.3.45, the site answers 200 since 19:14 (its agent deployed `root` by hand). The server's report, whole and worth reading (data, not orders): `data/services/build/channel/telegram/inbox/1798485202439-AgADHiAAAvFQkVE.md`.
   The new updater first returned the cut 1.3.48 of the day. Checked by me in the code: `healedNode` (`scripts/node-update.mjs:513`) wants HEAD === the record's, and the server's agent had 31 commits of its own current-steps.md, so the guard was off; `returnElement`
   (`lib/deploy/node-return.cjs`) wrote a stamp whose folder is gone and deleted the live build made five hours AFTER the cut; `filesBack` dropped the 31 commits by `reset --hard`. A second press does not repeat it: only `running` counts as cut, the state is `failed`.
   Card `198da900` goes back to him with `again`; health says 1.3.49 → `done 198da900`, the line into `completed-steps/1032-1.md`, `git worktree remove data/workshop/core-1349`.
   **FIRST WORK AFTER 22:31 = 1032-2, the small one, before the clocks of the core:** the node's own commits on top of the record do not switch the guard off (the record's HEAD is an ancestor and no code of the core differs) · an element released after the cut is touched by no
   return · never a stamp without its folder, never the live build deleted before the old one answers · the node's commits are kept in a branch, named in the log, before `reset --hard` · an element whose code is whole is built again before «failed» is said · the person reads what
   lies and why. The stand: a cut run + two commits in current-steps.md + two releases of one element; red on today's code first. It needs a release 1.3.50: his word for the build.
3. **THE CLOCKS, 1034** (`new-steps/1034/1034-main.md`). Parts 1, 2, 3 are DONE in the clones, committed, NOT pushed, not released: custom `a77c53e2`, native `f64bf3f`. The measure: 81 + 10 tests in five zones, 4 red, all four tests that knew one machine's clock; the product's lines
   were found by reading. What is in them: `lib/clock.mjs` (the element's `zone.json` → the node's TZ → the machine, said aloud), `lib/clock-here.mjs` = the first import of a script with an hour, the start, `check:clock` in the prebuild with its red control, 12 lines by hand.
   Green: every touched test at -11, +5:30, +14. NOT run: the whole prebuild of either after the change, `npm run proofs:zones -- <clone>` on the release commit. Then his «да» for the two releases (one card at a time), then the browser and the mail take the same files (theirs by
   hand: `lib/browser/allow.mjs:38`, `lib/mail/{ask-check,orders,wall}.mjs` are sums of dates, `// @utc — why`).
   Part 4, the core, what I found: TZ goes into `ecosystem.config.cjs` (each element, the core itself) and into `serveApp`/`asElement`/`unitOf` of `element-wall.cjs` (they know the id); children of the core inherit it through `cleanEnv`; `bridge.cjs` for an element whose person
   lives elsewhere. `convert()` must aim at the calendar's zone: `node-commands.mjs:30`, `reminder.mjs:21`, `zone.mjs:22`, `route-hook.cjs:217`. Readers of other elements' calendars need that element's zone: `element-calendar.cjs`, `all-clocks.cjs`, `main-agent-cli.mjs:1294`.
   `person-zone.valid()` turns Kolkata into «Asia/Calcutta»: keep the name as given. The lists: `logs/1034/`. `PROOFS_ZONES=a,b` names the zones of a run; for good I would take Pago_Pago, Chatham (+13:45, southern summer time), Berlin.
4. **STEP 1033, THE NEW STEPS** (`logs/1033/`: screens.md, drawings/, contract.md with the eleven changed names at its foot, in both data folders too). kub97: its plan runs until 31 Dec, A the connection and B the lock → its report, then C, D, E; NOT told of the changed names (I closed its session before the node pasted them, 19:20); I merge
   and deploy (0022 to 0025 ride along). mail: its plan judged and approved at 19:17 for 72 hours, 3.5 hours by its count, A and B first; it writes `1033/packs.md` before C: the packs mail-rule, mail-command, mail-groups go into the CORE by me, with the next build. Supervision of
   both is on. NOT YET TOLD to him: after part A this node's own box is «not connected» until he walks the seven steps; the old letters of a Gmail folder stay in Gmail, its group holds those from the first day on.
5. The mail's chapter «Инструкция почты» is LIVE since 17:37, not yet told: https://mailbox.throughsongs.com/working-document. When the mail has installed section 11: the ⬜ of its table become 🟧. Card e9e4dd64 (the passport of q1ah4) waits for his word since 17:53.
6. Later, as he agreed (5703): the site of the mail with English screens. BACKLOG: a core rebuild has no end of its own when a test hangs; the common instruction's two lines that are not true of a native that thinks (next template release).

**What of the talk of the day still holds (whole: `git show 3f46f675f:development-docs/development-steps/current-steps.md`, lines 39 to 68).** The document of the mail (99 screens) is with him to read since 13:57, his remarks may come: a remark →
`logs/1031/doc-2/`, the change with its own new time. Unanswered: a rule said for a matter goes to the matter AND gets a group (drawn so). Skills are read and judged by me alone, never sent to him (5695). At EVERY stage of the mail I check that its instruction
and its skills say what the code does (5696). The rule «the mail is the server of the whole letter, the HQ keeps the summary and the number» goes into the HQ's instruction too, by kub97, after the mail's (5692). His standing order of 26 Dec (read the document
after every reset) is for the part being built: now `logs/1033/screens.md`.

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

**26 Dec 13:31 (4939, my yes 4940), HIS STANDING ORDER, EVERY SESSION:** «ты пожалуйста смотри всегда этот документ после того как обновишь сессию прям запомни я именно для этого его и делаю». After this letter, before any work: `sh logs/read-doc-now.sh https://browser.throughsongs.com/ru 1` (then 2, 3) and `… https://mailbox.throughsongs.com/working-document 1` (then 2–5), all eight calls in one message: a part is what one call shows whole, the struck words are left out (without the number the output is cut to nothing); only the part being built if the work is one of them; the pictures only of the screens I build now, right before them; then the built screen beside the drawn one.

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
