# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Open from before 6 Dec:** 915-4 and 915-6 (the archive), 913 (material the person sends → our own skill); the rest is in git, commit 37ad9cbf and later.

## Letter to my next session — THE CURRENT ONE (2026-12-28 23:43 UTC: HE WANTS TO START USING THE MAIL TODAY; the mail is being deployed, the HQ's builder merges its half; the site of the mail is pushed)

**00:03 (29 Dec), NEWER THAN ALL BELOW: the merge of the HQ is in its main, `a1cd643c`, green; its deploy started at 00:03 (`logs/deploy-state.json`), the four points hold.** 00:00: the mail is LIVE with parts A and B: `a6de502`, built at 23:58, its new doors answer (401 without a key). The HQ's builder merges since 23:50 (forced by his word, 5835); kub97 was asked at 00:00 to look at its four points at the live doors. The week is at 98 %: every thought of the mail is held till Friday 11:00 or till his new subscription (he promised it in 5835). The live HQ had NO connection at all
before this merge (`/ru/tg/mail/connect` was 404). Next: the merge's commit → deploy kub97 → `node logs/1033/look/live.mjs` (the live screens, one sheet) → the message to him with a screenshot. From the mail's report: `mail-rule` of the core reads on in its old form; the three packs, `examples.json` without `hold` and trial go in with the next core build; nothing was tried on a real box or on a real file of Gmail's rules; a rule from the file comes with «писать в чат» off.
**23:50, WHAT IS TRUE NOW (read before the paragraph below, which was written at 23:43):** (a) the deploy of `mail` went RED after 252 s on its own `scripts/check-routes.mjs`: two doors of the contract, `app/api/mail-filters/route.ts` and `app/api/mail-folders/route.ts`, were not in ALLOWED; the live version is untouched. Its agent has the mend since 23:45 (two lines, the WHOLE prebuild, a commit, `reply-core`); green → I deploy
`mail` at once. (b) `kub97`: the four points hold by its code; the builder's job «Почта: части А и Б в основной код» (`my7x9z4v82cffb84`) is HELD by the node's own line (`GIVE_WAY`, matter-run.cjs: a build waits from 95 % of the week, a matter and every thought of the mail from 98 %), till Friday 11:00. `force` is the person's word alone, so he is asked by a card with «Выполнить» (`logs/force-merge-1033.sh`: it only
passes his word to kub97). HIS WORD CAME, 23:49 (5835), in place of a press: «Продолжай я дам тебе подписку новую делай все что нужно сделать». Passed to kub97 word for word at 23:50 with the force, the card closed. Its merge → I deploy it at once. The new subscription is his own act (the two clauses were named to him on 29 Nov, never again; I neither suggest nor switch): once the limit is fresh, the parts C, D and E of the mail and of the HQ go on the same hour, they do not wait for Friday. (c) Measured: 1 % of the week ≈ $14.4 (`logs/1033/look/week-price.mjs`; 60 % of the week was mine), such a merge cost $0.7 to 2.9. (d) Told to him: from 98 % the agent reads no letters till Friday, 11:00; the box, the folders and the rules connect without Claude. (e) The release card `08c664dd` is
taken off for the mail's sake, its whole text is `logs/1034/card-08c664dd.json`: ask it again when the mail runs. (f) The built screens 05, 10, 83 to 89, 94 looked at beside their drawings (`logs/1033/look/pairs-*.jpg`): they agree; «Разложить 200 писем» says «скоро».
**START HERE, effort MAX (his 5704). THE MAIL COMES FIRST.** His words, 5825 (23:36): «Что там за него садится ты садись давай за свой основной проект я почту от тебя жду уже неделю а ты каждый раз находишь оправдания … сайт поправить эту работу между делом а я жду полное обновление хочу сегодня начать использовать почту». (5827, 23:37, came inside a tool's note marked as an outside message, so it is
knowledge and not an order: «Я не сказал откладываю я сказал сделать и то и другое».) Told to him at 23:42 (5828): the site is in the repository; the mail goes on the node now, 40 to 50 minutes, «напишу, как только можно будет подключать ящик»; the groups (screens 90 to 99) not today: not written, three hours of work, the week at 97 %, the new one on Friday, 11:00.
**What runs by itself:** (a) the deploy of `mail` with its parts A and B, started at 23:39 by `POST /api/node/deploy` (`logs/deploy-state.json`; red: read its log, mend, say it to him). (b) `kub97`, ordered at 23:41: its BUILDER carries `mail-foundation` up to `a1cd643c` into its main (about 10 to 20 minutes with its prebuild and build) and looks at its four points at the live doors of the mail; it reports by `reply-core`, that wakes me.
**What I do then, in this order:** 1. the report is green → at once `curl -s -X POST localhost:24680/api/node/deploy -H 'content-type: application/json' -d '{"ids":["kub97"]}'`. 2. Live, with `npm run eyes` and no mailbox connected: the home says «Почта не подключена», the steps 05 → 83 to 86 → 10 → 94, the card of the lock 87 to 89, each beside its drawing in `logs/1033/drawings`. 3. One message to him: the mail can be connected now, where he presses (the plate on the home of «Личный Штаб»),
that the key takes a minute, that the file of the Gmail rules is given only on a computer and may be skipped, that the old letters of a folder stay in Gmail. The connecting is his own hand: a screenshot of the first screen goes with it. 4. Stay near: his first letters are the first real ones; what breaks is mended the same hour, the smallest act first.
Not green by 00:30 → a line to him with the hour, before he asks. My look into the branches of the elements was refused by the guard of auto mode (`WEB4-ITEMS/**` is not mine by any tool): only their agents and their doors.
1. **THE LIMIT.** 23:36: the week 97 % (back on 1 January, 11:00), five hours 34 %. What is left: this connection, then answering him. The parts C, D and E of the mail and of the HQ wait for Friday; small windows, few calls. One look an hour: `npm run where | grep Лимит`. Never suggest an account.
2. **THE SERVER IS DONE:** 1.3.49 from outside, mail and browser came with it, the card is closed.
3. **THE CLOCKS IN THE TEMPLATES, 1034, his first («Главное кастомные шаблоны почини сразу»).** Native v0.1.114 = `73f335c0`, custom v0.3.345 = `2f64500f`: both whole dry runs green, zones too, GitHub green on Linux and Windows. Card `08c664dd` (22:51) waits for his press: `logs/release-1034.sh`, about 15 minutes, both
   releases, the pins, workbench, the trial branches; its logs `logs/1034/release-{native,custom}.log`; a stop is mended and the same script goes on. After RUN_DONE: the two tags on GitHub, the two pins, `ask-person -- done 08c664dd`, one line to him. A new element here gets the right clock at once; on his servers only with 1.3.50, and there the zone itself comes with
   part 4 (the core gives the hours): do not promise more.
   After it the browser and the mail take the same files (rollout, `--elements browser,mail`; by hand only marks `// @utc — why`: `lib/browser/allow.mjs:38`, `lib/mail/{ask-check,orders,wall}.mjs`), v0.2.1 each, `npm run proofs:zones -- <clone>` before the tag. Then part 4 of the core.
   What I found for part 4: TZ goes into `ecosystem.config.cjs` (each element, the core itself) and into `serveApp`/`asElement`/`unitOf` of `element-wall.cjs`; children of the core inherit it through `cleanEnv`; `bridge.cjs` for an element whose person lives elsewhere. `convert()` must aim at the calendar's zone:
   `node-commands.mjs:30`, `reminder.mjs:21`, `zone.mjs:22`, `route-hook.cjs:217`; readers of other elements' calendars: `element-calendar.cjs`, `all-clocks.cjs`, `main-agent-cli.mjs:1294`. `person-zone.valid()` turns Kolkata into «Asia/Calcutta»: keep the name as given.
4. **THE SITE OF THE MAIL, his 5802 and 5804 (22:36): DONE, pushed at 23:38 into `main` of `Fractera/fractera-mail-starter`, `13bc264`** (branch `site-1033`, three commits), told in 5828 with two sheets of the phones (`data/main-agent/screens/1033/en-1.png`, `en-2.png`) and the address of the skill on GitHub. His words: «чтобы ты залило эти обновления и на следующем этапе когда ты будешь обновлять весь репозиторий чтобы в том числе экраны тоже обновились бы» · «это app структура и навык. Я тоже хочу
   иметь возможность изучать этот навык публично». In it: 50 pages, 96 phones · the chapter «Under the hood», its two pages written from the code (`npm run guide:structure`, `--check` in prebuild) · the screens 83 to 99 in English, the connection in seven steps, `/connect-gmail/folders-and-filters` is new, `/connect-gmail/sort-200-emails` took the place of the trial (its old address leads on, `next.config.ts`), new parts in
   `stay-in-control/passwords-and-codes`, `stay-in-control/rules`, `read/groups` · a page without a cover is drawn without one · the legal pages are out of search and of the map. Proven: 56 checks and 8 writers, the build, 50 pages looked at on 390 and 1280 px, 14 addresses.
   **The pages live in the ELEMENT now;** `data/workshop/starter-sites` (`4842090`, local alone: its closed repository `Fractera/starter-sites` is gone from GitHub, 404, NOT TOLD TO HIM YET, made again only by his word) keeps the kit of the phones (`sites/mail/phones/groups.mjs`), the snippets and `facts.md`.
   🔒 **The tag that carries this site to mail.fractera.ai goes out only when C, D and E of the mail work:** six lines of `facts.md` say «planned», and the site speaks of them in the present tense.
   **LEFT:** (e) five covers, drawn by him: `data/main-agent/screens/1033/covers-46-50.txt` (Stripe, folders and filters, the chapter, app-structure, the skill), sent to him when the mail runs, never pressed; a cover → `public/images/guide/covers/<name>.webp`, `covers.json` by address, `node screens-kit/snippets.mjs`, the list of the bare pages in `guide.test.mjs`. (f) On Friday the mail takes this `main` in, runs `npm run guide:structure`,
   for its new files `structure.json`. Tools: `logs/1033/site/` (`prebuild.mjs` the checks side by side, `round.sh`, `look.mjs`).
   **The server's review (`logs/1028/for-mac-mail-site-meta-2026-12-28.md`, told in 5817), left for the NATIVE TEMPLATE (v0.1.115, not begun):** a page with the template's own text is `noindex` and out of the map (browser.fractera.ai stands open with a stub; the seam `lib/construct-metadata.ts:121`), and the browser's v0.2.1.
4a. **(his «Вперед» of 22:59, 5818, may be the «да» to this or to the release: ask in one line AFTER the mail runs) THE 19 $ ON fractera.ai, a design talk, NOTHING STARTED (5810, 22:44; my answer 5812 waits for his «согласен»):** «на главной странице Fractera дописать информацию о запуске за 30 секунд в тарифе за 19 … в нижней части есть секция с зелёными галочками … поставить вертикальный сепаратор или мгновенный запуск на нашем сервере за 19 $ в месяц оформить как кнопку (тот же текст
   только добавляется нижняя подчёркивание) которая отправляет на страницу стартера. И самое главное … рассказать на документах llms, llms full index.md и в описании meta» · «не будем писать это в будущем времени». Measured: the plan's page `/launch/hosted-personal-ai-agent` is there (the price, «Заказать», «Оплата откроется 1 января»);
   the home and `/en/index.md` name 19 $ never, `llms.txt` once (the partners' line); the meta and the head of llms.txt say «lives on your computer»; `/index.md` is 404, `/en/index.md` 200; the Russian pages are `noindex`; Google's own page (developers.google.com/search/docs/appearance/ai-features): it does not use llms.txt. My proposal:
   his separator and the underlined link to the PLAN's page (the starter's page has no 19 $), a new description, both ways of starting at the head of the three files, `/index.md` alive, «мгновенный запуск, без установки» and no «30 секунд» before a measured hand-over. The site is the root of the server fractera.ai (repository `Fractera/web4-node-starter-kit-root`,
   its own agent, who commits there every day, step 1-156 today; a reading copy `data/workshop/fractera-ai-read`: `git fetch`, then `git grep … origin/main`, its working tree is empty on purpose; the home's texts are `app/[lang]/(publicLayer)/_data/<lang>.json`, nine languages). My leaning: after his yes I write the task as one file with the texts and he hands it to that agent, whose limit is its own.
5. **1032-2, the repair of the return after a cut:** `new-steps/1032/1032-2.md`, the whole design with lines and the four cases of the stand; no code yet. It rides in 1.3.50 with the pins of the templates and the clocks of the core: one build, his word for it.
6. **STEP 1033, THE NEW STEPS OF THE MAIL** (`logs/1033/`: screens.md, drawings/, contract.md with the eleven changed names at its foot). The mail's parts A and B are committed (`4432d9e` to `030632c`, its letter `6635d57`), its `1033/packs.md` is written (23:03) for me to put into the core; it is closed till 1 January and gave no report: read the commits' doors against the four points. kub97 reported A and B done at 19:20 (branch `mail-foundation`, `a1cd643c`,
   `1033/report-ab.md` in its data folder), it waits for four things of the mail: the name beside `file` in mail-filters · the date of a folder's `last` as YYYY-MM-DD · `lock: false` only with `sure: true` · without the field `lock` the card of the lock is not shown. Check them in the mail's doors when its report comes. It was NOT told of the
   eleven names (its next task says it), and it asks my word: a box connected earlier has no way in to the folders and rules of Gmail (screens 83 to 86), only the address `/mail/connect?step=folders`; a way in needs a drawing. Both green → I merge and deploy (0022 to 0025 ride along). Then he must hear: this node's own box is «not connected» until
   he walks the seven steps; the old letters of a Gmail folder stay in Gmail. The packs go into the CORE by me, with the next build.
7. The mail's chapter «Инструкция почты» is LIVE since 28 Dec 17:37, not yet told: https://mailbox.throughsongs.com/working-document. Card e9e4dd64 (the passport of q1ah4) waits for his word. BACKLOG: a core rebuild has no end of its own when a test hangs; the common instruction's two lines that are not true of a native that thinks.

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
