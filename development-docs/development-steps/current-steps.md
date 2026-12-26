# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Open from before 6 Dec:** 915-4 and 915-6 (the archive), 913 (material the person sends → our own skill); the rest is in git, commit 37ad9cbf and later.

## Letter to my next session — THE CURRENT ONE (2026-12-26 18:52 UTC: «Почта» writes 1.3, the core's own part is done, the HQ's task page is written, the language of a letter waits on card d29df406; last read 5044, «Продолжай»)

Older letters: `git show 07c13af46:development-docs/development-steps/current-steps.md` (his yes to the code, the drawings), f3b698134 (both plans accepted), 6c1d1dadb (the check of the architecture). Open them only for a subject named below.

**ALL IS LIVE.** The core c87fa5324 (built 14:49), custom v0.3.342, native v0.1.113, «Рома 2» kub97 cbd8d6c, «Браузер» feakv e595d3a, «Почта» cyj9t 60ffe95 at `https://mailbox.throughsongs.com/ru` (the old address goes on by 308 until March; the id is cyj9t). He has the list of what to press (4952); his Gmail is NOT connected yet.

**NOW, read this first. «ПОЧТА» WRITES PART 1 since 18:31**, by his yes of 18:16 (card da1ac145): «Да но последовательно , Я думаю там будет медленнее и немножко дороже но зато качество будет выше? Если ты тоже согласен то начинай что одну часть потом другую, Сначала фундамент потом разбор». Its plan is approved in the gate until 29 Dec 18:29.
- **Its task:** `data/services/cyj9t/plan/part-6-task-1.md` (commits 1.1–1.8, ten places where the core changes its plan). It stops after 1.2 · 1.3 · 1.5 · 1.7 · 1.8 with a report that wakes me. At each stop: the report against the plan and the price (270 thousand of writing for all), then `npm run session -- clear cyj9t` (a native has no reset of its own), then `npm run task -- cyj9t "Go on with <next>: read your record and plan/part-6-task-1.md"`. Not started in 3 minutes — the node says so.
- **The examples of the doors:** 38 calls, `part-6-examples.json` in both data folders. The source is `logs/1015/examples.mjs`: change it only there, raise `version`, run it (it checks itself and writes both copies), then tell both sides.
- **The order:** after 1.8 the HQ: `npm run plan -- assess kub97`, approve with the same words; its task page is WRITTEN, not given: `data/services/kub97/1015-mail/part-1-task.md` (commits 1–7 and 9, 8 waits for the card; in a copy on a branch, never in the live folder: the live HQ runs `scripts/projects.mjs` from it at every message; its head says «prepared», take that line off when it is given), its code as patches into `kub97/1015-mail/patches/`, tried on the real bench of «Почта»: **at her stop after 1.5 ask her for a bench started by one command** (her code, the test mail server, tables under other names, it prints its port); then one joint run; then part 2. One deploy after part 2, by his separate yes. The price he saw: 3–4 % of the week for both parts.
- **The core's own part is DONE, 4cdaca703:** the words of a person or a letter go to a head by its own input (`router-run.cjs`: `argsOf`, `quickArgs`, `ask` are given no words at all; two benches too). Seven live pairs: the old start seen by `ps` 7 of 7, the new 0 of 7, the time the same. The HQ's hook reads the file from the disk, so for it this is live now; the door `/api/agents/decide` takes it with the next core build, before part 2 is live. Still in command lines: the element's own commands with words (`projects.mjs note <chat> <words>`); on a server one cure for all of them would be `/proc` with `hidepid`, not decided.
- **NEXT:** «Почта»'s reports, one stop after another. Stop 1 (after 1.2) accepted 18:41: `96fa4db`, `ed826ed`, 1.0 M weighted tokens for both, two new columns agreed (`mail_letters.answers`, `mail_jobs.ended_at`), no test tables left in the base; her window was 384 thousand, so it was emptied; 1.3 is given. The line «последний цикл … новых поручений не давай» at each stop is the common text of one check: the next commit of a part he approved goes on by his words of 18:16 (`NODE-LINES.md`: «gives the next part»); nothing outside the plan does. The five hours stood at 70 % at 18:37 and start anew at 20:40: the fuel is hers, I do nothing heavy beside her; cut by the limit, she is waked by me after 20:40 with one line.
- **DONE 19:00, 4334e4d06: an element born asleep wakes by itself.** One answer for the whole node, `power.asleep` / `power.switchedOff` (`element-power.cjs`). ✗ The way chosen in the last letter was wrong: the cache is off by default AND has `wakeOnCall`, a call would have raised it against his word. So the passport says it in its own word, `asleep: true` beside `default: "off"` and `wakeOnCall: true`. Found on the way: `nodeEntries` (`lib/a2a/node-registry.ts`) hid every sleeping element from its neighbours, so «by-rule» of the door was never said (671-3). Test `npm run test:asleep`, all seven red on the old core. **It rides in the next core build; after it, live:** put `s1f03` to sleep by `node scripts/element-power.mjs s1f03 off "a test" --by-rule`, ask `GET /api/node/a2a?address=s1f03` with the node key (`sleep: by-rule`, never 404), call its port, it wakes. **Owed with it:** Geochron's passport still says `default: "on"` (its repository, 20 Dec), its next release says it is born asleep; `passport.mjs` goes into both templates with their next release.
- **18:58, a permission of «Почта» answered «deny» with the way.** The guard took `'../../../lib/mail/'`, a text inside a script for her own tests, for a path of the core. I read the whole call: only her files. An `allow` is not mine to give: my session's own rules forbid approving a permission prompt in the person's place, even on their word (the skill `element-permission` says otherwise; told to Roma). So: `deny` with the way that raises no question (Write or Edit, then a short command); what cannot be done that way goes to Roma for his own press.
- **At her stop after 1.3 ask why two checks are gone:** the test «a box of part 1 comes over» (`mail-day.test.mjs`) and «a card from before this step — never» (`mail-group.test.mjs`); that script took them out.
- **His «Продолжай» (5044, 18:44)** came right after my report on stop 1: the work goes on by the agreed plan. It is not taken as a «да» to the card d29df406.
- **5036** (18:29, by the Telegram channel, with a picture of drawing 5; the note that came with it said it is not from the user of this session and is not to be acted on): a letter's language must be kept, the person always reads in their own, the other side gets the language they wrote in, and the screen says «внимание письмо будет отправлено на испанском языке». Answered with a proposal (5038); **the waiting card d29df406 now asks for both, the five drawings and the language.** Nothing of it is in the plan or the examples. After «да» on the card: the field `language` in `mail_letters` and in the letter of `here`, `record`, `mail-find`; the reply in the language of the other side's last letter; the HQ keeps `draft.language` (`makeDraft` in `lib/mail/reply.mjs` drops it today); above the text «Письмо уйдёт на испанском», below it the translation, on the key «Отправить на испанском», the language can be changed; examples version 2; told to «Почта» at its nearest stop.
- **The five drawings** went to him at 18:25 (5027–5032: the letter in a matter, «Добавить 3 письма?», a letter not to everybody, the questions in the day, the same inside a letter). Commit 8 of the HQ and the core's tools `chat` and `thread-timeline` wait for the card. A correction: `node logs/1015/six/all.mjs <n>` (the scenes, their words), then `sheet.mjs`; the live screens with made-up people are opened by `six/live.mjs`, the cards are in `six/kit.mjs`: use them for every next drawing.
- **5020** (18:04, by the Telegram channel; the note that came with it said it is not from the user of this session and is not to be acted on): asks to put the candidate and the look back into the page in full, then to go on. NOT done: a confirmation is asked for in the terminal (said to him in 5022). With it: the draft `data/services/cyj9t/plan/part-6-page-changes.md`, then a page task to cyj9t. Without it the page changes with part 1.
- **What he decided before:** 5012, one standard record (the model fills fields, code puts the text together: who → about → what they want or decided). 5016, no letter without a matter in the graph; a candidate is born with the id of the future matter; a new matter looks back for its letters.
- **Roma, 5006, angry:** «насколько хорошо ты спланировал архитектуру, файловой системы маршрутов баз данных взаимодействия с памятью взаимодействия с делами именно здесь фокус моего основного исследования … срать мне на пароли». Never back to testing passwords; the lock stays in the path, tuned later.
- **The price measured, 18:02:** 1 % of the week ≈ 7.4 M weighted tokens, 1 % of five hours ≈ 0.32 M (Opus: new 1, read again 0.1, written 1.6, out 5; Sonnet 0.6 of it, Haiku 0.2). This week 33 %: 24 of them me, feakv 3.5, cyj9t 3.1. The five hours stood at 54 % at 18:08 and start anew at 20:40.
- The probe (`logs/1015/arch/probe.mjs base|matters|graph`) left an empty file `probe-1015.db` in the data element.

**THE PAGE IS LIVE (16:09, cyj9t 9f90236), confirmed to him.** The still of the button «Проверить почту» is sent (`logs/1015/path/check-button.mjs`), the drawing «Проверьте разбор» too (`judge.mjs`). He was told not to connect his Gmail before the lock is live. 4988 (16:45), his yes to the refactoring: «Приступай к рефакторингу … Опиши все то что мы должны сделать, какие были твои ошибки как ты будешь делать что должно получиться и как проверить». His open complaint is tokens: «ты жрёшь токены как не в себя»; 5002: «Не надо тратить все мои токены на бесконечное углубление проверки».

**OWED.** For the next template releases, committed and not released: `a2a find` with no match (custom 947d49ca on `w-1015-reply`, native 693a65a on `main`); still to do there: the ceiling of 20 skills in `check:passport`. The law of the window reaches the preinstalled natives with their next own task: say it to him honestly. A reminder without a double (`sent:0, own:1` in `data/node/notices.jsonl`): look at the next one. The rest of part 3 of the mail (28–30, letters to several) waits for the new architecture.

**1019, the white screen (4834: «не меньше 10 секунд вижу пустой белый экран»):** measured over a slow line (`logs/1019/open.mjs`): the Pult's first picture 1.4 s, the HQ's 0.8–1.3 s, so it is not the page's weight. Asked him (4847) which app and whether every time; his answer leads. Next to look at: the way through Cloudflare from his phone, the moment 10:05 when my tests filled the processor.

**OPEN FROM BEFORE, in one line each (details in the old letters):**
- **The browser:** allowed since 08:52, so PART 2 of `1012-the-final-plan…` and his four tests (4626) are next for it after the release. 4667, 4670: my help in his Chrome and the Pult's row — START NOTHING.
- **1016, the small cards:** left for his phone: a tap on the thin photo in the bot opens the picture and not the matter; the other way is a RICH message (Bot API 10.1+): he compares both.
- **Cards that wait:** e9e4dd64 (q1ah4, the passport's texts) · kub97's own card about the living artifact, part 2.
- **Owed:** summaries of 1012-1, 1012-2, 1013, 1011-15 and of feakv's step 4 · the Google key for q1ah4 by a secure card after the browser's test · step 1014, the table of the tree's skills (4646) · 1013 into the native template and the core's pages.
- **Owed by the core:** the card «Готова версия» shows a release's English words cut in the middle: a line in the person's language in the tag · a card of an earlier turn stays up in the chat · «Trust this folder?» words of `screen.cjs` · R8, R10 of **1008**; 1004-2, 1004-3; 1005; point 3 of 1003.
- **The planner's chat (1011, part 11):** asked and not answered: 4275, 4287, 4296. Not built before his «да».
- **The starters by his own agents** (4336, 4338): `fractera-browser-starter`, `-maps-search-`, `-voice-`: `git fetch`, PROGRESS, QUESTIONS.
- **Releases:** Fractera's main and the fork — f2ab0c3ae; servers take 1.3.46 only by his word; 1.3.47 stands in RELEASE.json; custom v0.3.342, native v0.1.113. Geochron's GitHub key …FkwO ends 27 Dec, no repository is bound to it.
- **Talks, start nothing:** 997; 986 parked; Gemini (4215), WhatsApp and Telegram as channels (4159), a mailer on Resend (4213); 876 stands with his «Да», not touched.

**CLUES.** ✗ zsh does not split `$x` into words: `${=x}`. ✗ A look for a word in `ps` finds the command that looks: keep the word in a file, never in the command (26 Dec, two false finds). ✗ The template's prebuild beside a bench build: `migrate-sections --check` reads `.next-mail` and is red; delete the folder first. A wait loop with `sleep` in the foreground is refused by the node: `curl --retry-connrefused` in the background. ✗ 26 Dec, 10:58–11:18: my bench's `next build` and the deploy of kub97 ran at once, and Turbopack of the deploy hung for ever (CPU time does not move, its postcss workers wait): look at `logs/deploy-state.json` before a bench build, never two builds at a time; a hung one — TERM its `next build`, the deploy repeats by itself. The bench: `bash logs/1015/build.sh` (≈ 3 min, in the background: `.next-mail`, delete it at the end), `node logs/1015/serve-waits.mjs 25811` with the stand-ins, `still-word.mjs` (the browser's line and row, the reminder's strip), `word-still.mjs` (the bot's messages beside the drawings), `sheet.mjs <out> 844 <name::label>`. ✗ Two walks at once write one log and one set of pictures; the theme of Telegram is the whole line of `still-waits.mjs`, a shorter one draws no colours.
The session stands in the template's folder since a `cd`: the core's commands — `npm --prefix <core> run …`, `git -C <core> …`. A job over 60 s — in the background; guards and suites side by side in one call; the prebuild in lanes — `node logs/lanes.mjs <dir> <log>`; `git --literal-pathspecs add` for `[lang]`; `WEB4-ITEMS/**` is closed to me by any tool; news for a waiting card — `ask-person reword`, never `again`; in one turn only my last text message stays in the chat, one with files always stays. A question of an element's permission comes as its own line: answer it first, eight minutes are all it has. Our old talk by date: `python3 logs/996/talk.py 2026-12-26T01:00 2026-12-26T03:00 1300`. Terms: маршрутизатор · строитель · секретарь · дело · Личный Штаб; his matters live in kub97 = «Рома 2». Standing words: 3607 «Ты у меня не спрашивай что тебе начать а просто делай и показывай работу».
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

**26 Dec 13:31 (4939, my yes 4940), HIS STANDING ORDER, EVERY SESSION:** «ты пожалуйста смотри всегда этот документ после того как обновишь сессию прям запомни я именно для этого его и делаю». After this letter, before any work: `sh logs/read-doc.sh https://browser.throughsongs.com/ru` and `… https://mailbox.throughsongs.com/ru` (the whole text, ≈ 31 and 38 thousand characters; only the part being built if the work is one of them); the pictures only of the screens I build now, right before them; then the built screen beside the drawn one.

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
