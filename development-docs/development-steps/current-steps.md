# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Open from before 6 Dec:** 915-4 and 915-6 (the archive), 913 (material the person sends → our own skill); the rest is in git, commit 37ad9cbf and later.

## Letter to my next session — THE CURRENT ONE (2026-12-27 19:10 UTC: 1024 IS LIVE and proven on a copy; kub97 has the mail, part 2; his answer on ONE repository for the starters' sites is awaited; next for me: 1027-3's last checks, then 1027-4)

**The letters before this one:** `git show be52406f7:development-docs/development-steps/current-steps.md`, then 09d031b42, 43ed04ac7, 32e89154b, 3d786a5fc, 40d9d4329, a3fa992da, 8d034a1a5. Open only for a subject named below, by `grep`.

**WHAT HE HEARD LAST.** 18:57 (5292, 5293, with the file): the skill of the starters' instruction, draft 1, and ONE question: «Берём один репозиторий на все сайты?» (closed, the skill inside, one frame, a folder of data per starter, a subdomain each) · 19:06 (5295–5299, four pictures, the left half his drawing, the right half built): the evening's summary, PROMISED AND GIVEN; do not send a second one. In it: the HQ is live, his own live chat is not tried yet («можешь первым сказать «покажи список дел на сегодня»»), «Выберите браузер» on the home after the change of the account is not urgent, I go back to the mail. A message of his stands unanswered? It comes first: `python3 logs/996/talk.py 2026-12-27T19:05 2026-12-28T12:00 1300`; one that came in the middle of a turn is not in it, look for `message_id=` in the newest transcripts.

**1029, HIS NEW ORDER (18:46), whole in `new-steps/1029-…`:** the planning of the mail's site becomes a skill for every starter that ships to NO server: `data/main-agent/skills/starter-site/SKILL.md`, a pointer stands in `data/main-agent/CLAUDE.user.md`. For a person first, then for the person's agent (`llms-full.txt` with pictures as clear links), search last; README, About and topics by the sample of `fractera-projects`. It stands on this computer alone until there is a repository. His «да» opens the closed repository; «собирай» opens the site of the mail (1028); neither said yet. It is a talk: nothing is begun before.

**PROVEN AFTER THE BUILD, 27 December:** the core fe3aa9b5e (18:50), kub97 18ffb51e (18:58), both read from the live doors · types, the clocks 8 of 8, the words of Claude 3 of 3, the packs · his phrases with the LIVE heads and the code of 1024 on a copy, five worlds, 20 phrases and presses, every one right (`TZ=America/New_York` lets `logs/1024/walk-real-head.mjs` run in the evening) · a dark cookie: the panel is light · feakv and cyj9t got no «go on». **Not proven:** the element's own keyed door `/api/agents/decide` with a live phrase (the first word of his in the HQ shows it: `logs/decides-kub97.jsonl`), a repeating entry closed for today after its hour, the row of a restarted session (1003-4).
**Found and mended, be52406f7:** the gatekeeper that wakes the sleeping ones ran the code of 19 December; a helper older than its code is started again at the next power-on, birth or install. It is NOT restarted yet (nobody sleeps now): look at the next power-on. **Found, not mended:** the passport of Geochron (s1f03) says `manual` and `wakeOnCall: false`, the instruction says it sleeps and wakes on a call; its agent's own piece, with its next task.

**kub97 HAS THE MAIL since 19:04:** main with 1024 carried into `mail-foundation`, then commits 10–13 by `data/services/kub97/1015-mail/part-2-task.md`; I lead it (supervise). Its report wakes me; `⟦node · not-started⟧` within three minutes means it did not begin. After 13: judge, then the screens 8 and 14.
   At 19:06 it was told to write the task into its own letter and end its turn; then the node clears its window, puts it on Opus at max and wakes it. **LOOK FIRST:** `npm run session -- context kub97` says opus and a small window, and its last turns are about the mail; if it stands with an empty window, give it the task again (`/private/tmp/claude-501/s/792876569330/scratchpad/task-mail.txt`, or in words: main 18ffb51e into `mail-foundation`, then commits 10 to 13 by `part-2-task.md`, stop, report).
**A DEFECT FOUND, NOT MENDED, before the next core build:** the return after a build (`core-back`) starts an element's agent on the default model: kub97 stood on Opus at max by his own press in the Mini App (15:47, log «модель → opus · max») and came back on Sonnet at 18:53. Find where `/api/agents/wake` with `core-back` picks the model (the kit's `server/bridge.cjs`, one source and its copies, `agent-kit:update`), carry the live model and effort over the build as the conversation is carried; a test with its negative; look whether feakv and cyj9t came back changed too.

**RIGHT NOW, in this order:**
1. **1027** (below): what is left before 1027-4, then 1027-4.
2. **Owed on paper:** three notes on the walk into `new-steps/1025-…`, «The walk»: ONE card must name both halves, the putting in and the erasing · «Созвон перенеси на среду» is said in the call's own chat, and after «Оставь» comes one more «Верни всё» (the order that works: `1024/WALK.md`) · his own open «Барбекю в субботу» stands as a third key, a closed «Кулинарный мастер-класс» beside the made-up one. The walk itself needs his «да» and four hours of the day ahead: offer it by day, when no other question of mine stands. «Сотри дело» (cover files, the name in the clock's log, a phrase about another matter): kub97's small piece after the walk.
3. **A small defect of ours:** the guard `scripts/element-boundary-hook.mjs` reads the closing brace of `${EL:=/path}` as a part of the path (to try: `node scripts/element-boundary-hook.mjs --offline --dir <element> --root <core> --data <core>/data/services/<id>`, the hook's JSON on its input).
4. **1027-1 and the template's release** take the engine's new files (skill `release-template`, `--ru` beside an English `--message`); 1027 rides in it when ready. The native template waits with `a2a find` (a1273dd) until the end of the mail. Then 1021, 1022, 1023.
5. **1026, his find of 14:52:** his home and a shop are not on the screen «Geo»; written down, nothing begun, the test goes with his walk.
🔒 **Two replies in one turn: the first one vanishes in 30 seconds**, unless it carries a file.
🔒 The packs of the heads are read FROM THE DISK by the running core: a merge that touches them is live that very second.
**After any press of his on a model look whether that agent stands:** `grep -a 'модель →' logs/web4-out.log | tail -1`.

**HIS «ДА», 16:09, the card f2e4bdd9, closed. His words whole: section 1 of `new-steps/1027-the-agent-builds-at-night-what-it-lacks.md`.** It opens, with no other question: the core's build and the deploy of «Личный Штаб» after my check of 1024 · the DEVELOPMENT of 1027 («запускай разработку») · my own decisions under his name («решение принимай под моё ответственность»). It does not open: the eight made-up matters in his live plan, a purchase, a publication, a deploy of another element.

**The lawful road of a merge into an element's main is its BUILDER's** (`npm run projects -- build` through its agent), never mine and never its talking agent's.

**The bench:** 16:28, the whole of `planner`: 194 of 194, 192 at once, $1.41, half within 2.2 s; the receipt and the locks are green, committed on the branch as 03b7001ff. The two that needed a second try are the grader's own strictness (`came: true` at «Да, закрыть мастер-класс», whose hour is over, is right; «болезнь» for «enfermo» is right): widen them in `act-cases.mjs` only with the next whole bench, a changed sample alone turns the receipt red. Walked through the real command with `HEADS=<core>/data/workshop/core-1024 node <core>/logs/1024/walk-real-head.mjs <the copy> <a new folder> was`: «Барбекю уже прошло, всё отлично» closes with no question, «Закрой барбекю» asks «Предупредить Педро и Марту?».

**1027: PART 1 IS BUILT, e8513f14 on the branch `w-1027-growth`, folder `data/workshop/w-1027`** (born from 04267e71 of my copy of the HQ). `lib/growth/`: the tables, one writer, the marks, `near`, the digest under 1,200 letters, the first rows out of git and the journals; `npm run growth -- digest | near | show | list`; its tests 7 of 7, the erasing 9 of 9, types clean. Measured with the node's REAL vectors (`logs/1027/near-probe.mjs`): one phrasing finds 16 repeats of 24, three phrasings (one in English) 24 of 24, a stranger sees 0.65 rows. So three phrasings are asked for and kept with the row (`also`). Not to be measured again.
**1027-2, THE OFFER, IS PROVEN: 438fe8d9 + db817cd3 on the same branch.** `lib/growth/offer.mjs` (what is offered and what is not), `lib/growth/ask.mjs` (the card, the press, the night, the registry after it), `npm run growth -- offer`, the section «Самоусовершенствование › Ночная работа › Инструменты» (`night-work/tools`), `lib/growth/offer.test.mjs` 9 of 9, `offer-cli.test.mjs` (the command for real on a base of its own). Eighteen suites, the types, `check-one-hand`, `check-chat-store`, `tg-projects` green; `check:parts-map` is stale on the BASE too, it is built anew in the template. The pictures at 390 px: `logs/1027/look-2/sheet.png` (`node logs/1027/offer-look.mjs <a new folder> [name …]`), good, they go into the evening's summary only with 1027 itself. The home's row in the bot is still to be seen, in 1027-6.
**1027-3, THE NIGHT, IS PROVEN ON THE BENCH: 06da777f on the same branch.** `lib/growth/night.mjs` (`startNight`, `moveNight`, `nightMinute`, `nightTask`, `morningOf`), wired into `runMatterClock`, `engineMinute`, `growth -- checked`; `night.test.mjs` 10 of 10 in six seconds (every minute of a night, a stand-in for the core's builder, the power off at every write); `offer` 1/4, `builder`, `hand` green. What the code decided otherwise: the end of section 8 of its plan. LEFT before 1027-4: the types of the copy, the suites beside it (`growth`, `offer` whole, `offer-cli`, `engine`, `erase`, `dispatch`), a sample of `growth -- checked` in `offer-cli.test.mjs`, a probe with the core's own `jobOf` (max, then high). **1027-4, the lock:** in `scripts/builder.mjs merge`, before `mergeBuild`: `marksOfChange` of the branch's diff → `near` → refuse while a near row has no `answerNear`; silent vectors are a refusal too, not a pass. Then `moveGrowth(…, 'merged', { commit, marks })`; the three ends and the morning at 10:00.
**How it goes out:** the diff `04267e71..w-1027-growth` onto the template after it took the engine's new files; a new table that names a matter is a line of `OF_MATTER` or of `EMPTIED` in `lib/engine/hand.mjs`.

**HIS STANDING WORDS OF TODAY.** 5161: a find he sends is written into `new-steps/` at once, no question, nothing begun · 14:14 (card d54ec3c4): no presentations, every screen sent to him gets its row and its picture in the checklist the same minute (`new-steps/1025-…`, `data/main-agent/screens/<step>/`) · 5173: «продолжать без оглядки на подписку. У меня есть запасная я переключу» · 5002: «Не надо тратить все мои токены на бесконечное углубление проверки» · his Gmail is NOT connected and must not be before the lock of part 2 is live.
**THE SUBSCRIPTION, 18:03: HE SWITCHED THE ACCOUNT HIMSELF** (5255 «Так и не надо меня ждать я дам тебе токены», 5259 «Вот кушай на здоровье»): five hours 1 % until 23:00 UTC, the week 66 % until 1 January, 11:00. Nothing is saved now, still few calls with several acts in each. kub97 went on through the switch. 🔒 After it the Claude extension in his Chrome may stand under the former account: before I open Google's page for him, look whether the browser answers; if not, he signs the extension in again. **q1ah4** («Заведения и мастера») is not harmed by its cut of 26 December: it stands for his press on its card e9e4dd64 (the words of its passport, shown to him since 25 December); after his «да» it publishes and goes on to Google's key.
**HIS GMAIL, 18:01 (5254): «Хочешь подключить мой Gmail подключи я не знаю как я рядом за компьютером готов помочь».** Told him (5256): not yet, the live scheme gives a letter to the model whole, with a password in it; when the lock is live I call him to the computer, I open Google's page, he signs in, presses «Создать» and pastes the key into the masked window. So the way to it is the shortest thing to finish in the mail: what of part 2 must be live for the lock to stand before the model (`data/services/kub97/1015-mail/part-2-task.md`, feakv's side is built).
**LIVE:** the core fe3aa9b5e, custom v0.3.343 released, native v0.1.113, kub97 18ffb51e, feakv e35ccfb, cyj9t c57918a (its main 5b84f66 is not deployed: it goes with the mail).

**CLUES** (each one was paid for).
- **THE SYSTEM'S WORD, 18:26:** a slow command of mine is split into parts that do not depend on each other and they run side by side in ONE call; every check still runs, as often as before; a measuring script ends in about a minute; the computer is not overloaded. And a few words to the person whenever I have been silent for long.
- **THE SYSTEM'S WORD, 16:32, after a `cd` of mine into a copy:** my working folder is `data/workshop/w-1027` as soon as a file of it is read, a git worktree; every command runs from there, never `cd` to the core's root: whole paths, `git -C <core>`, `npm --prefix <core> run`. The stash is shared by all worktrees: never a bare `git stash`, with a tag and by its sha only. After a reset look at `pwd` first.
- The eight documents and nine pictures cost a quarter of the window: read them, then work in few calls; the pictures of 1024 are looked at already, not again.
- **The node refuses WHOLE, with the file it was writing:** a foreground command with a long `timeout` or one that may last two minutes, a waiting loop in the foreground, and any heredoc whose TEXT speaks of such a loop (this very letter, 16:19): a file goes by Write, the run in the background, and the turn ends. `grep -r` over the core: `git grep`; over `logs`: `find logs -maxdepth 4 -name '*.mjs' -size -400k -print0 | xargs -0 grep -l`.
- **The system's standing word (again at 16:12):** slow and independent checks side by side in ONE call, a measuring script ends in about a minute, no check is dropped, the computer is not overloaded; what I did not create is looked at before it is removed.
- **A recursive `grep` with several folders of a copy is refused as a scan of the core:** `git -C <copy> grep -n "…" -- 'lib/**'` instead.
- **Never name the node's `.env.local` in a command,** not even to count its lines.
- **The terminal** goes where the last `cd` went, and a `cd` into a copy under `data/workshop/` makes that copy the working folder (it happened to me again at 16:13): whole paths, `npm --prefix <core> run …`, `git -C <core> …`. zsh: `'--include=*.json'` in quotes, `${=x}` to split, `${(f)x}` by lines, never `path`.
- **A window is full after forty calls:** a drawing is looked at in a small copy (`sips -Z 1000 <file> --out <copy>`), a paper by the part that is needed, a pulse by its first entries.
- **Keys:** `bench-now.json` carries its key three times, `GET /bench` of «Почта» prints its own: print only named fields.
- **Never two builds at a time** (Turbopack hangs for ever): `logs/deploy-state.json` before a bench build; a hung one: TERM its `next build`, the deploy repeats by itself.
- **Benches of the heads:** `engine-bench --only` takes ONE id or a prefix, `quick-bench --only` a list with commas. A test through the real bridge needs a timer of its own, or the process ends early.
- **Pictures:** the live chat with cards of my own in it, read only: `logs/1024/talk.mjs`; a page: `logs/1015/look-doc.mjs`.
- **The Claude Code program:** `python3 -I logs/find-words.py <file> '<exact words>'`, 15 s. A look for a word in `ps` finds the command that looks: keep the word in a file.
- A command that removes anything is refused WHOLE, even when the removal stands inside a file it writes · `scripts/tools-lifecycle.test.mjs` births real elements, never among the guards · kub97 resets itself by its own letter: `npm run session -- context kub97` before any `clear` of mine · a tool's body changed twice before its release: `git checkout -- lib/parts/PARTS.json`, then `build-parts-map` · the types of a copy: a symlink `node_modules` and a small tsconfig with `files`, both removed after · `agent-kit:update` wants a group · what must stay in his chat while I go on: `edit_message` of the same message, never a second one · this git has no `merge-tree --write-tree`: a merge is tried in the copy · macOS `grep` refuses `\{0,700\}`, a journal is read by `python3 -I` · a test that STARTS a session through the real bridge works on the REAL node (the stand-ins: `scripts/restart-wakes.test.mjs`, the trap: `ANTI-PATTERNS.md`): after a new test look at `git status`.
A job over 60 s — in the background; the prebuild in lanes — `node logs/lanes.mjs <dir> <log>`; `git --literal-pathspecs add` for `[lang]`; `WEB4-ITEMS/**` is closed to me by any tool; in one turn only my last text message stays in the chat, one with files always stays. A question of an element's permission comes as its own line: answer it first, eight minutes are all it has; an `allow` is not mine to give: `deny` with a way that raises no question, tried on the guard first. Our old talk by date: `python3 logs/996/talk.py 2026-12-27T01:00 2026-12-27T03:00 1300`. Terms: маршрутизатор · строитель · секретарь · дело · Личный Штаб; his matters live in kub97 = «Рома 2». Standing words: 3607 «Ты у меня не спрашивай что тебе начать а просто делай и показывай работу».
**My own reset:** this letter + `npm run done -- --note`, then `npm run session -- clear --continue`.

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
**Facts:** `claude auth status` → `email` (the agent's own Claude account; on a server each element its own); recall by meaning MIN_SCORE
0.4 (expected 0.451–0.692, unrelated ≤0.348), 0.12–0.19 s per message; working-process laws file = `.claude/modes/work.md` (32 lines);
the store's `forget` door erases a node's messages/bookmarks — never reuse that name.

**26 Dec 13:31 (4939, my yes 4940), HIS STANDING ORDER, EVERY SESSION:** «ты пожалуйста смотри всегда этот документ после того как обновишь сессию прям запомни я именно для этого его и делаю». After this letter, before any work: `sh logs/read-doc-now.sh https://browser.throughsongs.com/ru 1` (then 2, 3) and `… https://mailbox.throughsongs.com/ru 1` (then 2–5), all eight calls in one message: a part is what one call shows whole, the struck words are left out (without the number the output is cut to nothing); only the part being built if the work is one of them; the pictures only of the screens I build now, right before them; then the built screen beside the drawn one.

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
