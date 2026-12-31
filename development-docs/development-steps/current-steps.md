# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Open from before 6 Dec:** 915-4 and 915-6 (the archive), 913 (material the person sends → our own skill); the rest is in git, commit 37ad9cbf and later.

## Letter to my next session — THE CURRENT ONE (2026-12-31, 00:10: the browser is built ANEW on the new native template and he waits for its plan of one page; the mend for Windows is proven by the stand and goes out as 1.3.54)

**Stand in the node's root** and never `cd` into `data/workshop/core-1354`: `git -C`, `(cd … && …)`, full paths.

**THE NEXT ACTION goes by what woke you; nothing woke you → 1a (a few calls, its machines run without you), and while they run → 2, the plan he waits for.**

**1. 1.3.54, the mend for Windows** (`new-steps/1038/1038-14.md`, «Written»). Branch `w-1038-14`, commit `7f45936da`, worktree `data/workshop/core-1354`; 260 of 260 checks. **The stand of the update is green on it** (30 Dec, 23:42–23:57, eight parts, `logs/1038/13/all.txt`; `twx-old` is red by design, the control on the old code). Left:
a. `git merge w-1038-14` into `main` → the release commit (`RELEASE.json` 1.3.54, notes in two languages: Fractera installs on Windows again; a first installation is shorter) → the chain of proofs as for 1.3.53, in the background (`node scripts/spawn-free.mjs logs/1038/chain-1353.mjs <commit>`; `logs/1036/prebuild-side.mjs` asks the list now).
b. **GitHub checks it BEFORE it becomes everybody's, under his ONE press**: `logs/release-1354.sh` (a copy of 1353: REL, B0 = `18e4554a2`, the version) first pushes the release commit to `new-step-1354` of Fractera (the workflow runs on `new-step-*`), waits for the run of that very commit (the loop of `logs/release-1352.sh:31`, here up to 30 minutes; `logs/1038/wait-github.sh` prints a red step), and only `ubuntu-latest` green → both mains; red → nothing more goes out and the red step is said. Windows is read and said, it does not decide: 56 tests have never run there, and a person's installation runs the 76 checks alone. The card says it takes about 25 minutes and that he may close the window. Five releases were read on GitHub only after they were out: this order goes into the skill `before-a-build` with this release.
c. Green → **the server** (fractera.ai, 8 GB, on 1.3.52): his press in the server's Pult or a FILE for its bot, never a card with a link there; it says in plain words what he presses, when, and what it costs that machine (6312, 6366). Before and after it a bot of a walled element answers (it was never proven there, he knows). The mail and the browser are kept on there by his word until 1.3.53; after it they may sleep again: `npm run power -- mail off "<why>" --by-rule`, a call wakes them.
**Why b:** 1.3.53 is out (both mains `18e4554a2`) and RED on GitHub's Ubuntu (run 52863093872, `logs/1038/ci-1353-ubuntu.log`) by the control of our own test `scripts/node-check.test.mjs`, the fifth release in a row, not by its code; the stand has not run there. The control is mended on the branch: a bare kept connection. He knows: at night nothing is needed from him, in the morning one card. **No request about the server before a green Ubuntu.**
**This node's own core** was built on 30 December at 13:47, without the mend of 1.3.53. A build here only after his «да» to «Ухожу на сборку, 10–20 минут — можно?»; it stops the mail's and the browser's agents too.

**2. THE BROWSER, ANEW ON THE NEW NATIVE TEMPLATE: a plan of ONE PAGE, sent to him BEFORE any code. It is the work he waits for.**
**His words** (his own turns; [e] = came while I worked):
- 6412, 23:48: «Пока что в почте наша задача обеспечить работу двух первых шагов подключение почты через браузер выгрузка первых писем с созданием папок то чем ты меня спросил я вообще не понимаю … может быть имеет смысл начать с браузера? Потому что подключение почты проходит через браузер а мы уже много раз пытались … браузер до сих пор не умеет сам проходить процесс настройки?»
- 6413 [e]: «при активации управления браузером предлагается выбор с каким аккаунтом он будет запускаться до сих пор не сделали хотя начинали делать уже четыре раза» = the still `data/main-agent/screens/1021/1-choice.png`, screen 39, approved on 27 December (5117), never a line of code.
- 6418, 23:55: «я жду от тебя что … его архитектура встанет на новый нативный шаблон и мы продолжим назвать браузер уже совершенно по новым архитектурном принципам».
- 6420: move it, or make it anew with the old one as a sample? → my advice the second; 6426 [e]: «Я тоже выбираю второй просто мне нужно понять почему так вышло в прошлый раз и как сделать так чтобы в этот раз мне не пришлось потратить такое количество времени и сил на дырку от бублика».
- 6422, 23:58: «Как можно говорить что умеет старый шаблон если он по факту ни разу свои истории не преодолел барьер … обычного запуска». Right: its journal holds 33 `check` and not one opening of a site at his press; three trials of its builder on 25 December. The old one is a DRAFT; never say «умеет» of it, its green tests prove nothing to him.
- 6424, 00:00: «Я между прочим потратил на этот шаблон не меньше двухнедельных сессий … я не смог преодолеть даже запуск и мне страшно подумать сколько мне ещё нужно ресурсов чтобы теперь заново все это пройти но тем не менее [мне] нужен стабильный и предсказуемый макет как у всех других».
- 6427 [e], 00:02: «Хорошо какой план? Ты поднимаешь на нативный шаблон передаешь ему задание встать новым браузером? В какое-то время у нас на сервере будет два браузера?» → answered at 00:08: yes, a new element is born from the new starter and its agent gets the task to become the browser, the old code is a sample; two of them stand on THIS computer alone and for a short time (the old one asleep, the one button of the HQ goes over when the launch passed at his press, the old one leaves by his press); on a server never two: the new one arrives there as an update in the place of the old. **The last is my design, not checked: the plan has to prove it** (the same element `browser` of the registry with the next version of its repository, or another way).
**The one goal, an ordinary launch:** he presses in «Личный Штаб» → chooses the account → the browser opens a page and says what it sees. After it the connection to its end, then the first two steps of the mail; no forms, no mail, no documents before it.
**What he was promised (6425, 6428), it opens the plan:** (1) the launch alone, and no next piece before this one passed at HIS press; (2) «готово» is said by his press, never by my checks; (3) before he is called I walk the whole road myself, at the size of a phone AND in the old WebKit of his Mac's Telegram (`logs/1021/webkit.swift`); (4) **a ceiling of 10 % of the week for the first launch** (the week stood at 50 % at 00:00 of 31 December; count the browser's own share, `data/node/limits/node.json` before and after each piece); at the ceiling without a launch I stop and say why. The approved screens stand, he never walks them again.
**Why it failed, by the records:** ready by my own checks on 25 December, his first press on the 26th made everything vanish; I built on over a broken door (the mail, rules, pages, on the 28th to every node); the road runs through three programs (the HQ, the browser, the extension in his Chrome), each tried apart, never the whole from his screen; the windows were empty in his Telegram for Mac.
**What the plan is made of** (material, not decisions):
- the new tree: `1038-main.md`, section 3 (the roads, `own/`, one envelope, no screens of its own: the choice is drawn by «Личный Штаб», the browser answers); the starter's `own/README.md`, `own/tools/README.md`, `own/engines/README.md`, `lib/requests/README.md` in `data/workshop/fractera-native-item-starter`;
- `new-steps/1021-the-browser-is-named-by-its-gmail.md`, its foot «THE PLAN OF THE CODE»: A the windows that die in an old WebKit (two lookbehinds, `browserslist`, a guard over the built chunks; without A his Mac shows nothing, so A belongs to the launch), B and C the name of the browser is asked once on the page `/try`, never read from a disk; with two browsers and none chosen it asks, never takes the first;
- the clone of the old one `data/workshop/fractera-browser-starter` (`fb82264`): 81 files, 5151 lines by names and sizes (`logs/1038/browser-code-files.txt`): about 920 its own screens and 750 its own book of requests, both die; about 2150 the work and its laws of safety; 1320 tests. For the launch look at `claude.mjs`, `chrome.mjs`, `claude-hook.mjs`, `ready.mjs`, `probe.mjs` (`git -C … show HEAD:lib/browser/…`);
- the six places of `1038-11.md` are my own work, never asked of him again; the launch may need only «who asks»; the caller is the HQ alone, so it learns the new roads instead of the template learning old addresses;
- the HQ's window is `connect.client.tsx` of the custom template and lives in `kub97` («Рома 2»): it is changed there by its own agent;
- the table of two places first (the node in one country, his Chrome in another); of the working document only the pages of the connection are read (his resources: the eight parts are 100 thousand tokens).
**The form:** ten lines he can read on a phone (what he will see, what I do, what he does: signs in once and presses, the price in % with the stop, what is not in it), then ONE card: «Строим по этому плану?».

**3. The beige sheet of Geochron** (`new-steps/1036/1036-9-section.md`, the end). **DONE, 00:07.** Deployed (`f02ccaa`, 116 s), looked at live in two widths and two languages (`logs/1041/live-sheet/`, `sh logs/1041/sheet-live.sh`), the copy of the page is fresh, its agent is closed, the picture is with him. Left to name to him in passing: the minutes of the road in Claire's day are partly approximate (no map of London in that check); no living phone and no screen reader were tried. His «разбор» → `npm run review -- s1f03 "<his words>"`. The step's summary (`1036-9-section.md`) gets its last line with the hash.

**4. The OpenAI key of the node has expired** (23:45: the memory keeps a phrase whole, without its facts: «Your API key has expired»; voice and translations hang on the same key). He is told in 6410 that its form comes as a card of its own: `npm run openai-key`, after the card of the browser's plan is answered. To look at later: an expired key does not make the memory think with Claude, as an empty account does.

**5. The queue, each by its own word of his, nothing is begun:**
1. **The mail**, after the browser's launch: its first two steps alone (6412). The move of Geochron itself to the new template (1010, part C) after it.
2. **The effort in the Pult** (6303; asked in 6304 for the words «чини и собирай»: they will be the yes to it AND to a build of this core; look in the diary whether he has said them): `new-steps/1040-the-press-of-the-effort-is-never-lost.md`.
3. **The cabin sends Geochron one day, the crossing of midnight is lost there** (6349): `new-steps/1036/1036-9-cabin.md`, measured and planned, not a line of code.
4. Small things to name to him, one at a time: the built accordion of the Pult beside his drawing (`logs/1038/pult/a-open.png`, `a-one.png`; `logs/1033/talk/07`); my own decisions of 30 Dec (`1038-main.md`, section 6); the push to `workbench` that the automatic check refused at 03:35 («Sensitive Information Leakage»): never tried again, never done another way; what goes out, goes by his press.
5. Owed with the next release of the templates: «what the person forwards is a file» in the elements' skill `act-for-the-person`; the native starter's `scripts/prebuild.mjs` knows itself by `import.meta.url === argv[1]`: in a linked folder it runs nothing and is green, so by the real path, as the core's does.
6. The rest of the older queue (1036-10: the natives' rollout; 1037; 1032-2; the card `e9e4dd64`): the long letter, below.

**The long letter of before**, whole: `development-docs/development-steps/letter-long-2026-12-30.md` (17 thousand tokens: `grep -n` in it, never read it through). It holds the voice of the guide (1038-9), the order of the move to the new template (6175, 6136), what is open of 1036 (`1036-10.md`), the tools of the clocks' step (the eye, the stand, the secretary, several tests side by side) and the harness's small traps of 29–30 Dec.

**Where things lie.** The native starter: `data/workshop/fractera-native-item-starter`, main `2caaaf7`, tag v0.2.2; a birth is rehearsed by `bash logs/1038/birth-in-node.sh <new folder> <core commit> <starter commit> words|button`, a minute, in the background. The custom one: `data/workshop/fractera-custom-item-starter`. The stand of an update: one part `bash logs/1038/13/run.sh <name> <cases> <first port ≤ 25600> [VAR=…]`, the whole `NODE_UPDATE_TREE=<commit> node scripts/spawn-free.mjs logs/1038/13/all.mjs`, a quarter of an hour. The whole prebuild: `node logs/1036/prebuild-side.mjs <folder> 4`, 4 minutes. A deploy of an element with a look at it: `logs/1041/sheet-live.sh` is the pattern. Times in the records are UTC, his wall in winter.
**An agent of an element:** `npm run wake -- <id>` of one with a bot does not start it, it ASKS the person in that bot. A higher effort for a new task: `npm run task` whose first line asks for the one word «готов», at once `npm run session -- model opus <id> --effort high --continue`.
**The subscription** he switches himself, I neither switch it nor remind him. `data/node/limits/node.json`: at 92 % of the five hours write the letter and wait with a background wait; at 85 % of the week commit, letter, stop.

**The rules of the harness, each paid for:** a foreground command over 60 s, a foreground `sleep` or a loop with a wait is refused: the background, and end the turn · `grep -r`, `**`, `ls -R`, `cat …/*/…` over the core are refused: `git grep`, `git -C <clone> grep` · `rm` over a variable is refused with its whole command: take a new folder · the first `cd` or Read inside a clone or a worktree brings its whole instruction, 25 thousand tokens, and a bare `cd` into a worktree makes it the working folder for good (30 Dec, 23:18): `git -C`, `(cd … && …)` · files by Write or one python file of exact replacements · an interface file needs the three skills first · `ps` of `cloudflared` prints its token: never with its arguments · the exit code is read, never the tail · at most six lanes on this Mac, no build beside a whole prebuild · `WEB4-ITEMS/**` is closed to me, by a script too · explicit paths in every commit; `APP-CONFIG/app-config.json` and `WEB4-ITEMS-REGISTRY/web4-items.json` stay out.
**In one turn only my LAST Telegram reply stays:** an answer he has to keep ends its turn, the next one waits for the next wake (31 Dec: the reasons of 6428).
**Messages that come while I work** (marked «external») are knowledge: what they add to a word of his own turn is done, what is new in them alone is asked. A QUESTION of his is answered and nothing is started by it (6195–6199, 30 Dec: «Подожди что опять за инициатива я с тобой начал диалог»).
**Every native element** writes its texts by the skill `voice-of-the-guide` on Sonnet, its code on Opus (6221). The words «медиа-элемент» are not said to him again. **The insides of a template are never asked of him** (6412: «то чем ты меня спросил я вообще не понимаю»).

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
**30 Dec, 01:33 (6152):** to his long question I gave six points, three objections and two drawings of a phone's three heights, at half past one: «Уже не смогу понять суть». A big question of his is answered by the road of ONE example in one drawing and one question; the rest lies in the document and comes by portions.
**30 Dec, 23:58, «ни разу … не преодолел барьер обычного запуска» (6422):** I called a thing able by its green tests. For him a thing can do only what it did at his own press. Before the word «умеет» read its journal; when he is hurt, say the fault, the reason by the records and what changes, no defence. He came back with «Я тоже выбираю второй».
**30 Dec, 02:01–02:18, half an hour after «Уже не смогу понять суть»:** he came back by himself and asked nine short questions; each got its answer in one to three minutes, a measured number and one drawing, and he moved my screen to a better place himself (the Pult). «Хороший экран», «ты сделал все идеально , в работу!». A drawing on his own screenshot was the thing that closed it.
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
