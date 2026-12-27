# 1027 — The agent builds at night what it lacks, and never builds again what was once undone

**State: the person's «да» is given, 2026-12-27, 16:09 UTC (the card f2e4bdd9). Part 1027-1 is built and green (e8513f14, branch `w-1027-growth`); 1027-2 is written (438fe8d9), its picture is owed.**

## 1. The person's words, whole

**5233, 2026-12-27, 15:53 UTC:** «Смотри какую задачу нужно решить вместе с личным штабом чтобы каждый элемент умел. Если ты передашь эту задачу на решение в Личный Штаб без твоего усилия то он должен решать эту задачу наверно на режиме максимум а может быть эту задачу решишь ты: вот в чем проблема абсолютно точно что мы сейчас не можем предусмотреть и капли в море тех возможно сценариев которые будут происходить в процессе работы архитектуры и возможно гент будет сталкиваться с тем что ему не хватает технической базы для решения этой задачи и тогда он должен создать запрос к пользователю в котором он скажет прямо вы попросили меня сейчас сделать это: бла-бла-бла но дело в том что в текущей версии у меня нету инструмента для решения этой задачи если вы хотите я могу запустить сегодня ночью режим разработки и выполнить эту задачу чтобы вы получили результат бла-бла-бла. И если пользователь соглашается то ночью запускается режим самоусовершенствования который пытается автоматизировать решение этой задачи. То есть это дело которое находится в разделе самоусовершенствования агента сейчас такого дела нету ему нужен соответствующие репозиторий внутри архитектуры и названия ветки согласен? Внутри же он точно также получит необходимые как у дела инструменты и в случае если у неё не будет получаться он должен будет перенести дату следующего события на рабочее время и согласовать с пользователем необходимость для этого дела дополнительных шагов например покупки инструмента с API и так далее о чем он скажет момент события что у него было ночью сегодня запланирована работа по самого совершенствования к сожалению без согласования пользователем дальнейшей шаги невозможно дело в том что нужно бла-бла-бла и пусть пользователь дают ответ согласен или нет. Что ты думаешь по поводу этой задачисможешь её добавить план разработки? Мы её не пропустим не забудем? Считай что важно? Главное чтобы агенты эту задачу решал в режиме максимального размышления но к жизни потом возвращался в нормальном режиме чтобы не употреблять токене чтобы у него был для каждой задачи возврат к текущем режиму размышлений но это вроде бы и так есть. Планируй»

**5235, 15:57 UTC:** «Дальнейший цикл работы сегодня до окончания подписки продолжать без согласования со мной я устал у меня выходной но ты должен работать решение принимай под моё ответственность я тебе доверяю»

**The card f2e4bdd9, answered 16:09 UTC:** «Смотри какая идея в этой задаче должна быть ключевой и находиться в центре процедура автоматизации и оптимизации должна проходить через некоторый реестр предыдущих автоматизации потому что может случиться так что сейчас агент будет делать то что в прошлом он отменил по какой-то причине поэтому важно перед началом автоматизации прочитать краткую сводку реестра обязательно нужно краткая сводка нельзя закидывать полностью весь реестр иначе может сожрать всю память ещё до начала разработки а уже потом агент должен по каким-то атрибутом или при помощи векторного поиска решать тебе найти не было ли раньше сделано что-то такое что привело к тому что текущее решение будет конфликтовать с чем-либо попробуй усилить мою мысль максимально и запускай разработку я подтверждаю да чтобы начать больше меня не спрашиваю и меня нет я ушел»

**What his «да» opens:** the development itself, with my own decisions under his name; no question to him today. The same «да» covers one build of the core and the deploy of «Личный Штаб», after my check of 1024.

## 2. His idea, strengthened (what the registry is)

He asks for one thing in the centre: nobody automates anything before the past was asked. His own first form of it is of 2026-10-22, for skills («прежде чем модель попыталась внести обновления … она бы изучила историю»): `npm run evolution` in the template. Here the same law holds for everything the agent builds for itself. Seven things make it stronger:

1. **Code writes the registry, not the agent's memory.** Every row is born from facts: his words, the commit, the files, the outcome, the reason in his own words, the date, what it cost. The agent adds two lines only: what it does, and what must change for an undone thing to be worth trying again.
2. **The digest has a ceiling in code: 1,200 characters**, with five rows in the registry or with five thousand. It is laid into the builder's task before its first token, so it cannot be skipped and cannot eat the window. A whole row is opened by its number, one at a time.
3. **The past is asked three times, not once:** before the OFFER (what he refused or undid is not offered again as new), before the CODE (the digest and up to five near rows stand in the task), at the MERGE (code compares the real changed files with the registry). The third one is a lock, not advice.
4. **Two ways of looking, side by side.** Exact marks: the same file, command, door, table, clock entry, outside service. Meaning: the node's own vectors, no key, no money. Marks catch two automations that write into one place; meaning catches the same idea said in other words. Code finds the candidates, the thinking builder judges them.
5. **An undone row carries its way back:** why it was undone and what would have to change. When that has changed, the agent may offer it again and names the past in the first line. Without a new reason it never does.
6. **The registry is not empty on the first day:** the reverts in the element's git and the journal of refused proposals become its first rows, by code.
7. **Merged is not good.** A row lives on: used how often, last when. What nobody used for thirty days is named to him once, he decides.

## 3. What stands already and is taken as it is (looked at on 27 December, paths of the template)

| What | Where |
|---|---|
| An offer with buttons, a draft that is not a matter yet, the memory of what he turned down | `npm run projects -- propose`, `lib/projects/choices.mjs` (`proposeMatter`, `recentDrafts`), the window `widget-dynamic-tg-choice` («В работу · Позже · Обсудить · Удалить») |
| A section of the tree that IS the kind of its matters: model, effort, its own task, its own word on the button | «Разработка элементов»: `_projects/elements/`, `lib/matters/dispatch.mjs` (`ELEMENT_SECTION`, `isElementMatter`, `elementRoute`, `elementTask`), `workElement` in the window's words |
| A builder apart from the talk: its own copy, its own branch, its own memory, the whole prebuild and a real build before the merge, «merged is not live» | `lib/matters/builder.mjs` (`startBuild`, `mergeBuild`), `scripts/builder.mjs`, the core's `lib/agent-kit/builder.md`, `matter-run.cjs` |
| The strongest thinking for one run alone | the core takes `effort` when `by: 'person'` (`matter-run.cjs:94`); the next run has its own row of `lib/matters/routing.json`, so the usual level comes back by itself |
| The account's limit is respected: a build waits at 85 % of the five hours and 95 % of the week and goes on by itself | `matter-run.cjs:177` `GIVE_WAY` |
| Search by meaning in a space of the element's own | `lib/fractera/vectors.ts`, collections by its own key |
| The history of skills | `scripts/evolution.mjs`, `development-docs/owner-decisions-on-skill-changes.md` |

So the core needs no build for this step; only `lib/agent-kit/matter.md` (point 2, «a hand you lack») gets one line, and that file is read from the disk.

## 4. How it goes, hop by hop

1. A matter, the talk or the planner meets a lack. The agent says `npm run growth -- offer "<his words>" --lack "<what is missing>" --gives "<what he will have>" --matter <id>`.
2. Code asks the registry. Refused or undone before: no card, the agent gets the row and its reason, and may go on only with `--changed "<what is different now>"`. A ready thing first: `npm run need` climbs its ladder when the lack is an outside service, a build at night is for what this element can hold itself.
3. He gets one card: «Вы попросили … . Сейчас у меня нет для этого инструмента. Могу сделать его сегодня ночью, утром покажу» and two buttons: «🌙 Сделай ночью», «Не нужно». Something of the past that matters stands in one line above them.
4. «Сделай ночью»: a matter in the section «Самоусовершенствование», its event at 01:00 by his wall. One job a night, the next one takes the next night. He sees it in his plan like any matter.
5. 01:00: the clock starts the builder, Opus, effort max, with a task put together by code: his words, the digest, the near rows, the rules. The computer slept until the morning: the job never starts by day, it moves to the next night and says so in its matter.
6. Before code the builder answers every near row in one line, why this is not the same: `npm run growth -- checked <row> <near row> "<why>"`.
7. The merge: code reads the changed files, asks the registry once more, and refuses while a near row has no answer.
8. The end is one of three, and none of them makes a sound at night: **ready** (the picture of what was built; the event of the matter moves to 10:00 with «Принять» and «Отменить») · **needs you** (what exactly, the price, the link, what it gives; the event moves to 10:00 with «Да» and «Нет») · **did not work** (why, in one line; the branch stays).
9. «Принять»: the element's own deploy. «Отменить», on that morning or a month later: the reason is asked in one question, and it is the most precious field of the registry; the change is taken back, the row says `undone`.

## 5. My decisions, under his trust (one line each)

- **The common template, not «Личный Штаб» alone:** he asked for every element. «Личный Штаб» takes it first, after 1024.
- **Two buttons, no «сейчас»:** he named the night; a third button is not his.
- **Night work never goes live by itself:** the law of the node, a site changes at the person's word.
- **Silence at night, one event in the morning:** his own scheme («перенести дату следующего события на рабочее время»).
- **A purchase, a key, a message to somebody else:** never at night, always the question of the morning.
- **The rows are data, not git:** his words are personal. The commits carry the number of the row and nothing of his.
- **The name:** «Самоусовершенствование», his word; in the code `growth`.

## 6. The parts, each with something to show

- ✅ **1027-1, the registry (e8513f14, 27 December, 16:43).** Proven: the digest of 5 and of 2,000 rows under 1,200 letters; a repeat found by other words 24 of 24 with three phrasings, by one 16 of 24 (the node's real vectors); by one shared file; a stranger 0.65 rows; the reverts of a real git, once. `lib/growth/` (the table `tg_growth`, `rows`, `digest`, `near`), `npm run growth -- list | show | digest | near`, the first rows from git. Done: the digest of 5 rows and of 2,000 rows keeps the ceiling; an undone row is found by other words and by a shared file; an unrelated task finds nothing (the control). Real vectors in the proof.
- ✅ **1027-2, the offer (438fe8d9 and the commit after it, 27 December, 17:08).** The section, `growth -- offer`, the card with his two buttons, the refusal remembered. Proven: the same offer after «Не нужно», by other words, gives no card and says why; with what is different now the card says the past first; the press bears the matter with its night, a stop at every write heals; the command itself, run for real on a base of its own (`lib/growth/offer-cli.test.mjs`); eighteen suites beside it, the types; the picture at 390 px, drawn by the engine's own words: `logs/1027/look-2/sheet.png` (`node logs/1027/offer-look.mjs <a new folder>`). Not seen yet: the row on the home in the bot itself, it is looked at in 1027-6.
- ✅ **1027-3, the night (4fe6da7e, a9ad0f6f, 06da777f, 27 December, 18:42), on the bench.** The event at 01:00, one a night, the task put together by code, effort max for this run alone, the late computer. Proven: `night.test.mjs` 10 of 10, the clock's minutes one after another. Not yet: the next run of the same element on its usual level, by the core's own `jobOf`; the server's own minute, live, with 1027-6.
- ✅ **1027-4a, the lock (d1b6f937, 27 December, 19:25).** `lib/growth/lock.mjs`, `scripts/builder.mjs merge`, the column `report`; `lock.test.mjs` 7 of 7 on a real small git: a change that writes where a thing taken back once wrote is red, answered it lands; silent vectors, core, store refuse; a day's build is not held; a stop between the merge and the registry heals; an empty copy and a red check never become «merged».
- **1027-4b, the three ends and the morning: section 10.** Of the old wording: `checked`, the refusal at the merge, the three ends, no sound at night. Done: a merge that brings an undone thing back is red until it is answered, and green after.
- **1027-5, the life after.** «Отменить» with its reason, the count of use, the line about what nobody uses; the words in the skill and in `matter.md`.
- **His word on the card, 27 December, 17:53 (5246), the picture `01-offer` before his eyes:** «Выглядит круто. Главное что хороший инструмент за ночь это затраты одну ночь, а экономия все время в будущем». My answer (17:54): it pays only while it is used, hence the count of use in 1027-5; and the first real night is better spent on a request of his own than on a made-up one, he thinks what to order. 17:53 (5247): «Я бы добавил это в текст?» → the card says «Могу сделать его за одну ночь и утром показать, а экономить он будет всегда» instead of «Могу сделать его ночью и утром показать».
- **1027-6, out.** With the template's release after 1024, then «Личный Штаб», then one real night on a request of his own (none named by then: a small made-up lack), the morning card looked at in Telegram by me, then by him.

**Where:** a branch `w-1027-growth` from my copy of «Личный Штаб» (the template v0.3.343 with the patches of 1024 on it), folder `data/workshop/w-1027`. **When:** between the reports of kub97; 1024, its build and its deploy go first.

## 7. The offer, designed after reading the code (27 December, 17:00; paths of `data/workshop/w-1027`)

**One road for every offer: a question of the engine, kind `growth`, ASIDE of all matters, hung on the id the night's matter WILL have.** The pattern is the engine's own («the person's words are a fact under the id the matter will have», `loop.mjs` `planned`), so his law of 15 December holds: no matter before the press. ✗ Not `propose`: its draft needs a second window before the press, and no word of his presses it. ✗ Not a visible matter waiting for an answer: that is a matter before the press.

**Where it is asked: where he asked** (his own principle of the mail document). `--matter <id>` → `about.where = { matter }`, the matter's own chat; `--bot` → `{ bot: <his chat> }`; neither → the day's chat, `about.on = today`. The home shows it in «Ждёт вас» as well, or it is lost when he leaves.

**The card** (the engine says «ты»): «Ты просил: «…». Сейчас у меня нет для этого инструмента: … Могу сделать его сегодня ночью, тогда …», keys «🌙 Сделай ночью» (`night`) and «Не нужно» (`no`). The night is taken: «в ночь на вторник». The past, one line above: «26 августа ты это отменил: … Теперь другое: …». Written with the shape of `askPieces` (`acts-face.mjs`): `about { strip, title, sub, foot, growth: <row id>, from: <matter or null>, today, where | on }`.

**`lib/growth/offer.mjs`, `offerGrowth`:** two `--or` at least, one of them English (measured), else a usage refusal → `near` → by the state of each near row: `live`, `merged` «it is here already, use it» · `night`, `needs`, `offered` with its question open «it is under way, say nothing» · `offered` with no open question: the same row, a new question · `refused`, `undone`, `failed`: no card, the row and its reason, on only with `--changed <n>:"…"` (a new row, `again: n`). `--not <n>:"…"` for a row that is something else, kept by `answerNear`. Silent vectors: no offer, «ask again in some minutes» (his word: the past is asked always). Then `addGrowth` (`offered`, `job` = the new id), then the fact.

**`lib/growth/ask.mjs`:** the words of both languages; `askGrowth` (`tell(sql, dir, { id: 'growth:<row>', kind: 'growth' }, (h) => h.aside({ id: job }, …))`); `pressGrowth`; `nextNight(plan, now)` (01:00 by the calendar's wall, the first night that holds no other matter of `growth`); `settleGrowth(sql)`: an answered question whose row is still `offered` moves the row by its answer. The press is one fact `press:<question>`: `over(h, q, 'answered', value)`, then `h.bear({ id: q.matter, project: 'tools/night', title: does })`, then `planNext(h.plan, file, { step, at: night 01:00, mode: 'work', say, repeat: 'once' }, …)` + `lead` as in `startLater` (`lib/projects/next.mjs`), a record `decided`, a line of the answer. The registry is moved AFTER the fact by `settleGrowth`, called by the press and by the element's minute: a stop between the two heals by itself.

**Small edits in what stands:** `hand.mjs` `ASIDE` + `growth` · `loop.mjs:333` `pressed`: `growth` → `pressGrowth` · `acts-ask.mjs` `sweepAsks`: `growth` is not over with its day (it lives until he answers; a second offer of the same thing never stands beside it), `forgetIn`: gone when `about.from` or `about.where.matter` is erased, `plainAsk`: «сделай», «сделай ночью», «да», «давай» → `night`, «не нужно», «не надо», «нет» → `no` · `desk.mjs:107` `openIn` JOINs `tg_nodes`: a LEFT JOIN with the title from `about` · `acts-face.mjs` `askPieces`: a sign 🌙 and no day in the small card · `takeQuestions` and `shownNow` take the file by the question's matter: it is not born yet · the home: `openDrafts` (`_libs/threads.ts:182`) is what «Ждёт вас» reads, the open question of `growth` stands beside it · `erase.mjs` knows `EMPTY_GROWTH` already.

**The section:** `app/[lang]/(protectedLayer)/tg/_projects/growth/` (`meta.json` «Самоусовершенствование», `README.md`), `tools/` with `items.json` (`night`) and its own `meta.json`, as in `_projects/elements/browser/`; then `npm run tg:projects`.

**Proof of the part:** an offer, «Не нужно», the same offer by other words: no card and the reason; with `--changed`: a card that names the past. The press twice, both keys at once, the power off at every write (`npm run test:engine` has the way). The question in each of the three places. His word instead of the key. The picture of the card at 390 px beside those of 1024.

**What the code decided otherwise than this section said (27 December, 17:00):** the item is `night-work/tools`, the group `tools` belongs to another section · the card says «вы» («Вы просили: «…»»), as every question about acts does, and it does not name the night: it may stand for days; the answer names it («сделаю в ночь на среду, утром покажу. Ближайшая ночь уже занята») · 01:00 is the person's wall, counted into this computer's · the first argument of `offer` is what it will DO, their words are `--asked`: the past is searched by what a thing does · «потом» under the card decides nothing and says «вопрос подождёт» · words that are no key of the card are never led to it: they are a plan of their own or the answer to another question that stands beside it · a card left behind goes over into the chat of the new day, and the old message is taken away, so that one card alone is alive · its words belong to the matter that met the lack and are erased with it.

## 8. The night, 1027-3, designed after reading the code (27 December, 18:25; paths of `data/workshop/w-1027`)

**The road.** At 01:00 the element's clock hands an `agent-task` of a matter to `runMatterClock` (`lib/cron/wake.ts:51`). Its first lines ask `growthOfJob(sql, s.thread)`: a row, and the matter is a night's one, so it goes to `startNight` of the new file `lib/growth/night.mjs`, never to `runMatter`. Everything else goes as before.

**`startNight(sql, dir, { thread, now, zone, io })`:** `settleGrowth` first; the row must stand in `night` (it stays there while it is built, no new state) → the task by code → `startBuild(sql, { chat, title, text, why, by: 'person', effort: 'max' })`: the effort travels only with `by: 'person'` (the core, `matter-run.cjs:94`), and the press «Сделай ночью» IS his choice; the next build of the element carries none and runs on high → one fact `night:<row>:<day>` leads the matter to its MORNING event, 10:00 of the same day by his wall. `why` is `go` when the matter was begun on an earlier night (a fact `minute:<entry>@…` of it stands), else `order`.

**Why the morning is planned at the start, not at the end:** the entry of 01:00 is spent, and the safety line (`keepChecks`, `clock.mjs`, every hour) would arm «Как продвигается…?» for a matter without a time ahead. And the morning comes even when the builder died: at 10:00 code reads the row, and a row still in `night` says «не успел, продолжу следующей ночью».

**The night ends at 05:00 by his wall.** What did not START by then moves to the next night (`nextNight`), with one line in the matter:
- the computer was off or asleep: the runner goes back 60 minutes after a stop of the server (`late.mjs`, `CATCH_UP_STOP`) and 5 after a sleep, never further; so an entry of a `night` row whose minute is more than 60 minutes behind, with no fact `minute:<entry>@<its slot>`, was slept through;
- the core answered `waits` with an `until` past 05:00, or `queued` behind a build that waits so (`buildNow().waiting.until`): `stopBuild(chat)`, then the move;
- `waits` for memory has no hour: it stays in the queue, and the minute of 05:00 looks once more (`buildNow`): not running, `stopBuild` and the move. The same look catches a run the account's limit cut at night: it goes on by itself only at night, its branch stays.
A run that works at 05:00 is left to finish.

**Where the minute looks:** `engineMinute` (`lib/cron/events/thread-bound.ts`), before anything rings: one cheap question of the table, a call to the core only between 05:00 and 06:00 and only when a row of this night stands. No timer of its own.

**The task, put together by code** (English, his words as he said them; `main` — the main folder, as `MAIN` in `lib/matters/hand.mjs`): build at night, the person sleeps and answers nothing · № n: they asked, what was missing, what they will have, what it does, in other words · the row it comes back to, why it was taken back, what is different now · the digest (1,200 letters) · the near rows, one line each, with the answers given already · the rules: before code one line for every near row, `growth -- checked <n> <near> "<why>"`; it is the same thing, build nothing and end with `failed`; what is ready first (`parts_find`, the skills); only what was asked; money, a key, a sign-in, a message to anybody, a choice of theirs: not done, the end is `needs`; two proofs, one with a negative control, a look at 390 px and its picture · the end is ONE of three commands, `growth -- ready | needs | failed` (1027-4), instead of `projects -- reply`: the core's `builder.md`, point 8, answers «with the command the run's task names», so nothing has to be changed there. No sound at night: a build started here has no card, and `build-told` says so by itself («no card of it stands»).

**Commands of this part:** `growth -- checked` (`answerNear`). **Tests, `lib/growth/night.test.mjs`,** on a base of its own with a stand-in for the core's door (`fetchImpl`): the body at 01:00 (chat, session, max, person, order) and the core's own `jobOf` on it and on the next ordinary order: max, then high · the task with 2,000 rows keeps the digest's ceiling · slept through: the next night, the line, told twice it is one · `waits` until 08:00: stopped and moved, until 03:00: left · memory: taken back at 05:00 · after the start the morning event stands and `keepTimes` wants nothing · the power off at every write (the way of `npm run test:engine`).

**What the code decided otherwise than this section said (27 December, 18:42):** a night whose hour was not rung begins LATE, at any minute before 05:00, and only after five it goes to the next one (this section moved it after an hour, a night lost for nothing) · so a core that does not answer is asked again every minute, and nothing special is written for it · before an order the core is looked at (`buildNow`): an order whose answer was lost is never given twice · `begun` stands in the fact `moved:<row>:<day>` and only for what the limit cut: that one goes on as `go` · a matter they closed takes its build with it and the row becomes `refused` with no reason of theirs invented · an hour moved by their own hand: the registry follows the calendar · the task names three ends, `growth -- ready | needs | failed`, with their flags: 1027-4 builds them exactly so (`--text`, `--picture`; `--text`, `--gives`, `--price`, `--href`; `--why`).

## 9. The lock and the morning, 1027-4, designed after reading the code (27 December, 19:10; paths of `data/workshop/w-1027`)

**Decisions under his trust.** The lock holds a NIGHT's build alone: a build he ordered by day is his own word and has no row to keep answers in · «Отменить» of the morning comes with its reason and with the code taken back in this same part, not in 1027-5: a row `undone` whose code stays in main would go live with the next deploy.

**The lock.** A new file `lib/growth/lock.mjs`, called by `scripts/builder.mjs merge` before `mergeBuild`:
- whose build it is: `buildNow({ env }).running.chat` → `growthOfJob(sql, chat)`; no row → the merge goes as before; the core or the store silent → a refusal in words, never a pass;
- the change: in the builder's copy `git merge-base HEAD <main's HEAD>`, then `git diff --name-only -z` and `git diff` from it → `marksOfChange({ files, patch })`. To settle first: how the copy names main's HEAD (the branch `main` of the same repository; the build's own branch is `build/<chat>`);
- `near(sql, { texts: [row.does, ...alsoOf(row.also)], marks, vectors, not: [row.id] })`; `meaning: false` → refused: «the vectors are silent, ask again in some minutes»; the row it comes back to (`row.again`) is answered by `row.changed` already;
- a near row with no `row.answers[n]` → `===BUILD_NOT_MERGED===`, each row by `rowLine` with `byWords` and the ready command `growth -- checked <n> <near> "<why>"`. All answered → `mergeBuild`; ok → `moveGrowth(row, 'merged', { commit, marks })`. `c.already` (a stop between the merge and the registry) moves it too: asked again it heals.
- The merge's answer: `{ ok, commit, from, files, already }`: keep `from` and `commit` in the row, the taking back needs the range.

**A new column, `report TEXT`** (JSON: end, text, gives, price, href, picture, from) in `lib/growth/tables.mjs`; nothing of the table is released, so it goes straight into CREATE TABLE; emptied in `EMPTY_GROWTH`; `erase.test.mjs` gets its line. `cost` stays for what the night cost.

**The three ends, `growth -- ready | needs | failed`** with the flags the task names (section 8). `ready` is refused while the row is not `merged` («merge first») · `needs`, `failed` move the row · each writes `report` and makes no sound. The hour: from 22:00 to 10:00 by his wall the morning entry planned at the start stands; by day (a build that ran past ten) the showing comes with the next minute.

**10:00.** The entry of the morning is a nudge of the matter (`nudgeTogether` in `thread-bound.ts`): a row's matter must never fall into the secretary's review or ask «Как продвигается…?». Code looks at the row and asks ONE card, aside like the offer (`askGrowth`, the fact `morning:<row>:<day>`):
| The row | The card | Keys |
|---|---|---|
| merged, with a report | what he can do now, the picture | «Принять» · «Отменить» |
| needs | what exactly, what it gives, the price, the link | «Да» · «Нет» |
| failed | why, in one line | «Ещё раз ночью» · «Больше не нужно» |
| still `night`, its run works | no card, one line «Ещё строю, покажу, как закончу» | — |
| still `night`, no run | `moveNight` with its line | — |
The purchase or the key behind «Да» is his own act: «Да» opens the link or hands the matter to the talk, it buys nothing.

**«Принять».** His press IS the word of a deploy: the core's door `/api/node/deploy` with the element's own key, as `scripts/deploy-self.mjs` does (`{ ids: [id] }`; refusals: `preview-pending`, no key). The card says beforehand that the element is away for some minutes. The deploy restarts this very server: the row becomes `live` by the element's minute, when the running build holds the row's commit; the fact `accept:<row>` stops a second order; a deploy that failed says so once, with one key to try again.

**«Отменить».** One question, «Почему? Одной фразой», his words go into `why` word for word (it waits, no reason invented) → `undone` → an order to the builder in the same matter: revert the range `from..commit`, merge, nothing else. Until that merge the matter says «код ещё в основной ветке»; the lock lets this build through: it takes back its own row.

**Tests, `lib/growth/lock.test.mjs` and `morning.test.mjs`,** on `growth-world.test.mjs` and a real small git: a merge that brings an undone thing back by one shared file is red, answered is green · silent vectors are red · a day's build is not touched · the stop between merge and registry heals · every row of the table above · 03:00 makes no sound · «Принять» pressed twice is one deploy · «Отменить» without a reason waits · the power off at every write.

**Left of 1027-3 before it:** the types of the copy, the suites beside it (`growth`, `offer`, `offer-cli`, `engine`, `erase`, `dispatch`), a sample of `growth -- checked` in `offer-cli.test.mjs`, a probe with the core's own `jobOf` (max, then high).

## 10. The morning, 1027-4b, the design after the lock (27 December, 19:20; it corrects section 9 where they differ)

**Everything that talks to the core is done by the element's minute, never by the press:** `pressed` gets no `io`, and a press made by words in the bot runs in the agent's command, where the node key may be missing. A press writes a fact and an hour one or two minutes ahead; the minute does the rest and heals by itself.

**One decider, `lib/growth/morning.mjs`, `showMorning(sql, dir, { thread, entry, now, zone, lang, io })`** → { ok, detail } or null (no night's matter). It is called from `nudgeTogether` (`thread-bound.ts`) for EVERY entry, a check too, whose matter has a row (`growthOfJob`), through `atMinute`, before the split into checks and named. Each call keeps one fact keyed by the entry, `morning:<row>:<entry id>`. «Look again» is a new nudge of the same matter (`planNext` + `lead`, as `startNight` does) in 5 or 15 minutes: so the matter always has its hour and nothing new ticks.
| The row | What it does |
|---|---|
| `night`, its run works | once a day the line «Ещё строю, покажу, как закончу», look again in 15 minutes |
| `night`, it stands in the queue | `stopBuild`, `moveNight` |
| `night`, no run | `moveNight` with a new word, `cut`: «Ночью не закончил. Сделанное сохранилось, продолжу …»; it counts as begun, so the next one goes as `go`; the third `cut` in a row → `failed` |
| `night`, the core silent | look again in 5 minutes |
| `merged` | the card «Принять · Отменить»; accepted already → the deploy, below |
| `needs`, `failed` | their cards |
| `undone` | the order to take the code back, below |
| `live`, `refused` | the matter is closed if it is still open |

**`needs` does not merge.** Rule 4 of `nightTask` changes: the rest is built on the branch, nothing is merged, the end is `needs`. So nothing half done stands in the main code, and `MOVES` stays. «Да» → the row goes to the next free night, the builder goes on (`go`) and its task says «They said yes to: …»; with `--href` the answer gives the link and says to do it before the night. «Нет» → `refused`, the matter closes. The text of `needs` is a question that yes or no answers: say so in the task.

**The cards** are questions of the kind `growth` with `about.act` = `merged | redo | why | needs | failed` and `about.round` = the row's `decided_at` at the asking: an answer moves the row only when its round is the row's own, else an answer of the night before would move it again. Keys: merged and redo `take`, `undo`; needs `yes`, `no`; failed `night`, `no`; `why` has no keys. They hang on the row's job, `about.growth`, `does`, `strip` as the offer. Where: the bot when the offer was asked in the bot, else today's chat of the planner (it opens the way in from the bot); never a matter's own chat, it makes no sound.

**«Отменить»** asks the card `why`; whatever they say next there is the reason, word for word. In `plainAsk`, before the limits of 60 letters and of «?»: a `why` card → `why:<their words>`. Then `undone` with `why`; the builder is ordered in the same matter: `git diff <report.from> <commit> --binary | git apply -R --3way --index`, checked against the commits that carry «№ n», one commit, `builder -- merge` (the lock lets `undone` through and writes `report.taken`). Look every 15 minutes; `taken` → «Убрал, всё как было до этой ночи», the matter closes. Three orders that came to nothing → a line, and it stays open.

**«Принять»** → one order for one answered question, the fact `deploy:<question>`; the core's `/api/node/deploy` with the element's own key, `{ ids: [id] }`; look again every 5 minutes. The truth is the core's own state, `?progress=1&log=<id>` → `deployment.results[]` with `id`, `ok`, `commit`: ok and `git merge-base --is-ancestor <row's commit> <that commit>` → `live`, the line «Готово, работает», the matter closes. Finished and not ok, refused, or not running → the card `redo`. A later deploy of another element writes over that state: then the element's own `.install-stamp.json` (the core's `lib/deploy/element-code.cjs`, `runningOf`) says what runs; read it first. 🔒 `WEB4_COMMIT` is the HEAD at the server's start, not the build: never by it.

**What else it touches:** `settleGrowth` (the answers of these cards) · `loop.mjs:334` (`about.act` → `pressMorning`) · `plainAsk` (the keys by the card's own buttons; «стоп» without a key `no` → `wait`; words for `take` and `undo`) · `askPieces` (the thin card with the label of the key and the way to the matter) · `forgetIn` (a card of an erased matter: `was.act && q.matter === matter`) · `keepTimes` (no check for a matter on which an open `growth` question hangs) · `growth -- ready | needs | failed` in `scripts/growth.mjs`, `ready` refused until `merged` · the picture: `ChatForm` has none; the message of the card gets a `file` part from the storage (`storageFor(env).put`), and `drawActs` replaces `parts`, so it must let the file through; in the bot a photo. The picture comes last, with its look at 390 px.
**Closing** inside a fact: `switchOff(h.plan, …)`, `stateIs(h, file, 'done' | 'cancelled', why)` (`lib/projects/next.mjs`).

