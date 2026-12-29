# 1024 — matters are closed, moved and shown by words and by voice (27 December 2026; FIRST in the work of today, by my choice after his 5170)

**Roma, Telegram 5164, 12:19, word for word:** «Я не несколько раз пытался завершить дело. Например у меня было два дел на сегодня кулинарный мастер-класс и барбекю. Сначала я сказал кулинарному мастер-класс что завершить дело он не отработал но хотя бы показал кнопку завершить. Мне пришлось повторить действия после чего он ввёл ещё одну кнопку для подтверждения завершения того мне пришлось нажать кнопку завершить не менее двух раз, при этом завершить дело барбекью я так и не смог он мне даже не вывел кнопку завершить а вместо этого предлагает кнопку позже. Взаимодействие с делами и в основном чате и в чате дела должно происходить при помощи голосовых в том числе. Представь у меня не складывается день по какой-то причине например сломалась машина и я буду больше 2 часов на каждое дело только и делать что по очереди сжать кнопку завершить подтвердить что завершить вы точно хотите завершить окей завершаю. Это безумие хочется удалить эту программу сразу же. Вместо этого не нужен умный агент который в голосовом чате со мной возможно запросит причину на что я скажу да сегодня все дела отменяются я заболел или у меня сломалась машина. На что он просто спросит вы хотите сейчас их просто завершить или все вместе просто перенести на завтра? проработает каждое дело по отдельности и принять решение по нему? В общем управление делами это не должно превращаться в рутину на отвратительном эн интерфейсе это очень важно».

**5165:** «Похоже что чат глупый до безобразия. Он не выводит кнопки в которых я должен выполнять действия и без прямого нажатия на эти кнопки действия не может быть выполнено при помощи голосовой команды».

His four screenshots: `data/services/build/channel/telegram/inbox/1798374000061-…`, `…0352-…`, `…0634-…`, `1798374001024-…` (the chat of the plan, «План › сегодня, 27 декабря», «Рома 2»).

## What happened, 12:07–12:12 (the screenshots and `logs/decides-kub97.jsonl`)

| He said | It answered |
|---|---|
| «никто сегодня навстречу не пришёл по этому делу закрыто» | «Всё сделано. Закрыть дело?» with a button |
| «Закрой дело барбекю» | «Здесь у нас кулинарный мастер-класс, а не барбекю. Закрыть именно его?» |
| «Да, закрыть мастер-класс» | the same «Всё сделано. Закрыть дело?» again; he had to press |
| «Закрой кулинарный мастер» | «Что значит «закрыть кулинарный мастер»…?» |
| «Это значит закрыть дело…», «Я сказал закрыть это дело» | «Что дальше с этим делом?», twice, no name of the matter |
| «Итоговый список дел на сегодня покажи» | «Что дальше с этим делом?» |
| «С каким именно делом…» | «Этого я не понял. Что дальше с этим делом?» with «Позже», «⬇️ Haiku», «⬇️ Sonnet» |

Eight calls of the head `planner` (five Sonnet, three Opus), about ten cents, and the barbecue is still open.

## The cause, read in the code

- `lib/instructions/element-v2/planner.md`: «You lead ONE matter». Its answer has no act on another matter, on several, on a day; no «close», «move», «show». The only end is `finish: true` (rule 6), and code turns it into the question `close` with a button (`lib/engine/questions.mjs:40`). «Да, закрыть» goes to the head again, gives `finish: true` again and the same question again: **words cannot be the press.**
- Rule 6 also calls a question of fact «nothing to do»: no events, `finish: false`. A matter with nothing ahead then asks `next`, «Что дальше с этим делом?» (`questions.mjs:41`), whatever was said. That is the circle; the question carries no name of its matter.
- An open question captures every word written after it: the list he asked for was taken as an answer.

## The shape (mine, from his words; the drawing decides)

1. **One set of acts, heard in all the chats** (the common chat, the plan, the matter; typed or by voice): `close`, `move`, `show`, `back`, with WHICH (this one, by name, several, the whole day), WHEN and WHY, if they were said. The head only names the act and the words of the name; code finds the matters. Two alike: one question with both names.
2. **A clear order is done at once, with no confirmation:** «Закрыл: Барбекю в субботу» and «Вернуть» beside it. A mistake is taken back, not guarded by a second press. To be checked first: whether the engine can open a closed matter again.
3. **A word is a press.** «Да», «закрывай», «не надо» answer the open question as its button does, by code where the word is plain.
4. **The whole day is one question.** «Заболел, сегодня всё отменяется»: the names of the day's matters and three ways, «Завершить все» · «Перенести на завтра» · «Пройти по каждому». The words said already what to do: no question at all. The reason is kept in the history of each matter, asked only when it changes something.
5. **An open question never captures words.** What is no answer to it is heard as a new request; the question waits, is not repeated in the same words, and always names its matter.
6. **My addition, for his «да»:** somebody waits for them that day (guests, a master): one question at the end, «Предупредить Педро и Марту?», never one for each.
7. «⬇️ Haiku», «⬇️ Sonnet» do not stand under such a question: he read them as answers.

**First a drawing, then code** (his way: a STILL, his «да», the plan by the gate, the code). Drawn on the live screens with his real phrases: «Закрой барбекю» while the talk is about the class · «Заболел» by voice and the one question · all moved to tomorrow, «Вернуть» · one by one · «Покажи список на сегодня» · the same in the bot's own chat. The means: `logs/1015/six/live.mjs`, `kit.mjs`, `sheet.mjs`; the live home — `logs/1012/live-home.mjs`.

**Where it lives.** The engine is the custom template's (`lib/engine/`), the live HQ is kub97 `main` cbd8d6c, the mail stands on its branch `mail-foundation`: the mend goes to `main` and is carried into the branch. The packs are the core's, and the live core reads them from the disk at every call: so this can go live WITHOUT a core build, after the bench of the heads and `check:packs`. To be weighed first: which head hears the acts (the router before the planner, or the planner itself), and what each of the three chats calls today.

**How it is proven.** His own ten phrases of today, word for word: one phrase closes the barbecue and the class stays as it was; the whole day in one phrase and one answer; the same by a voice note; the power cut at every write. The negatives: «не закрывай барбекю», «барбекю тогда плохо закрылось», the words of a letter close nothing; the same question never comes twice in a row. Then his own two matters on his phone.

**Open:** what «на завтра» does with an hour already taken (say it, propose the nearest free one); Geochron plans no day anew here.

## Found on 27 December, 12:33–12:58, after the first answer to him

- **The circle came from a matter his own phrase gave birth to.** «Закрой кулинарный мастер» was heard as a NEW matter: `my5t4jcx2ceb4d32`, «Кулинарный мастер», born 12:11:00.993 by its id, the second of the phrase. The master class had been closed by his press at 12:10:29, so no question was open and the words of the day's chat fell into «a new matter». From then on every phrase (`matter: null` in the messages of `/ru/tg/api/plan?day=2026-12-27`) was read as an answer about the newborn one. So the act needs its place BEFORE «is it a new matter?», and a closed matter is found by its name too («Он уже закрыт, в 12:07»).
- The extra matter still stands in his list. Not touched: the card asks his «да» to delete it, by its name.
- **Opening a closed matter again exists** (`state <id> open` of the project's command, named in `lib/projects/clock.mjs:37`). What closing takes away besides the state, the hours in the clock first of all, is not looked at yet: «Вернуть» has to bring them back.
- **The drawing is sent, 12:59** (Telegram 5179–5182, three sheets): `node logs/1024/talk.mjs [own|ill|moved|each|matter|bot]` draws the scenes in twelve seconds on the live chat of the plan, `logs/1015/six/sheet.mjs` puts them side by side, the pictures are `logs/1015/six/shots/t-*.png`. Педро, Марта and «Созвон со школой» are made up, he was told so.
- `logs/1024/phantom.mjs` reads what the live chat of the plan holds: whose every phrase was, what question is open.

**13:37, the page is with kub97, PLAN ONLY:** `data/services/kub97/1024/task.md` with `acts.json` (87 phrases, the lists, what the head really answered: `engine-bench.mjs planner --only act --keep <file>`, 87 of 87 at once, 30 cents), `acts-model.mjs`, `drawings/`. My half beside it: the letter `D` and its road; `projects acts` answers as `plan` and `erase` do, `===PROJECTS_PLANNED=== {road: "acts" | "none", …}`.

## THE CONTRACT (27 December, 13:06, read in the code of `data/workshop/w-1015-hq`; his «да» to the drawing: 13:20, card 8b980b93, «Да подобное решение выглядит потрясающе, главное чтобы работал также»)

**Where a phrase goes today.** The plan's chat: `lib/engine/desk-door.mjs` `write()` → an open question in this chat? `said()` : `planned()` → the head `planner` (Sonnet low, 1.4–4 s, 0.4–1.6 cents) → `loop.mjs` `think()`. A matter's chat: `tg/api/chat/route.ts` → an open question? `said()` : the secretary (a Haiku run). The bot: the core's quick router → `M` (the thinking router, then `projects hand … --unit`) or `H` (all matters at once: the interactive agent). `eraseHeard` (`erase.mjs`) already stands on all three roads before everything else: the same three places are ours.

**1. Which head: the `planner` itself, one field more, `acts`.** It hears every phrase of the plan's chat already, so no second call and no second longer; and one decision with the whole list before it says «an act on what is there» or «something new», which is exactly what went wrong at 12:11. Weighed and left: a pack of its own (a second call for every phrase, or a net of words that leaks; a NEW pack name needs a restart of the core, `bridge.cjs:692` reads `decide-run.cjs` once per process, while a changed text of `planner` is live from the disk at once). No list in the input: no `acts`, and `soundPlan` drops a field it does not know (read in `think.mjs`), so the HQ that lives today goes on as it is.
- **TRIED on 27 December, 13:13–13:30, in the copy `data/workshop/core-1024` (branch `w-1024-planner`); nothing live is touched.** 173 samples: the 86 old ones and 87 new, his phrases of 12:07–12:12 word for word among them. On the very first run the new ones were right 82 times of 87 at once, and the one real fault («проработаем каждое дело по отдельности» heard as «show») is mended. The last whole run, 13:22: 173 of 173, every one at once, half of the answers within 3.3 s, $1.47 for all. «Цветы к пятнице» in a title was an old chance of the model (3 of 5 with the old text, 2 of 5 with the new), mended on the way. **The text is on `main` since 13:25 and so it is live from the disk: the HQ of today sends no list, so it gets no acts.** The samples are made by `logs/1024/act-cases.mjs`: change them only there.
- The input gets **the matters, numbered**, at most 14: the one they stand in or the open question is about · the day's (`cardsOn`) · any that shares a word of four letters or more with theirs (`sameName`, the names of its living events too), closed ones of thirty days as well · closed today. The very lines, between the line of the matter (with its records) and «The new fact», as they were tried:
  - `Their matters by number, they look at the plan of 2026-12-28:` (in a matter's own chat only `Their matters by number:`)
  - `1. «Барбекю», open; 2026-12-28 14:00; 1a «Закупить продукты» 2026-12-28 11:00`
  - `4. «Помыть машину», open; 2026-12-28, waits for an hour`
  - `5. «Ремонт комода», open, this talk is about it; 5a «Педро чинит комод» 2026-12-29 10:00`
  - `6. «Анализы», closed 2026-12-28 08:30`
  - An event named as its matter has no letter: its day and hour stand right behind the state. Every other living event has a letter of its own. An hour that is over: `, its hour is over`. «this talk is about it»: the matter of the open question, else of the last act in this chat, else the one whose chat it is.
- The form: `acts: [{ do: close | move | show | back | day_off, which: ["2", "2a"], name, every, but: ["2"], of_day, to_day, to_hour, came, each, why }]` and `rest`, the words that are something new besides. `came: false`: it did not happen, the state is `cancelled`, else `done`. `day_off`: the day falls through and nobody said what to do («заболел», «сломалась машина», «всё отменяется»); `each`: they want to go through the matters one by one. With `acts` there are no events and no question.
- What code makes of it, a pure `soundActs` beside `soundPlan` (the bench's `actsOf` is its model): a number that is not in the list is dropped · two acts of one deed that say the same are one · all the matters of the day named one by one are `every` · `finish` beside a `close` is dropped («готово» gives both) · `sure: false` with several numbers: one question with their names, nothing is done yet · `which` empty and a `name`: looked for among ALL matters by `sameName`; not there: «Не нашёл дела «теннис»» with the day's list, nothing is born · `2a` is that one event («продукты купил» closes the shopping, the barbecue stays), the way its own key «Сделано» does it · a `move` with no day and no hour: one question, «На когда?» · `picks` at any open question with buttons is the press of that button: «Да, закрыть мастер-класс» comes as `picks: [1]` as often as it comes as `close`.
- Not in the form, on purpose: «проспал, всё сдвигается на час» (a shift of a whole day). It comes as a `move` with no day, so it is asked, not lost.
- 🔒 Only the person's own words (`said`, `new`) may carry acts: code drops them from every other fact, a letter closes nothing.

**2. Its place:** in `think()`, right after the thought and before `other` and `settle`: a road `acts`, inside the hand, one fact. Nothing is born. The question that stood open stays open, unless its own matter was closed. `rest` is kept as a fact `new`.

**3. What «Вернуть» brings back.** Closing touches: the state and the leading step (`tg_nodes`), the living events (`closeEvents`), the hours (`switchOff` puts `enabled: false`, the entry stays), the reminders by place (`offPlaces`), the open question, a thought on its way. Moving touches the entry's day and hour and the event's day. So the act writes, in its own fact, **the image of what stood before**, a matter each: `{ id, state, next_step, next_entry, events: [{ id, state, ended_at, entry, day }], entries: [{ id, enabled, start, time }], near: [ids] }`. Back: the image is laid again; an hour that has passed meanwhile stays off and is said; a job stopped outside does not start again and is said; `hold()` then asks what it always asks. `state <id> open` alone is not enough: it brings a check for tomorrow at 10:00 and one event, the hours stay off.
- The answer is one row of `tg_questions`, kind `acted`, state `news`, `about.undo`, one button `back`; `answer()` refuses whatever is not `open`: an exception for this kind. The key lives until the next act or question of that chat, at most a day; by words («верни барбекю») thirty days, by the last `acted` row of that matter.

**4. A closed matter is found by its name:** it stands in the list with its hour, the act `close` on it gives «Он уже закрыт, в 12:07: никто не пришёл» and bears nothing.

**5. A word is a press.** By code, before the head, for the question open in this very chat (`openIn`), at most 40 letters: yes and no for `close`, `done`, `cap`, `tell`, `permit` (a letter only while its question is the last thing in the chat); «на завтра», «завершай все», «по каждому» for `day`; «закрой», «на завтра», «оставь» for `each`. It goes to `pressed()`, as the key does.

**6. An open question** captures nothing: words that are no answer go their own way and it stays silent; `askSame` never twice in a row; `close`, `next`, `cap`, `whom` say the name of their matter (`questions.mjs` WORDS); the keys of the models (`desk.mjs` `keysOf`, last lines) stand only under the questions of planning: where, when, long, guests, near, here, spot.

**7. The whole day.** Three kinds of question more, each hung on the first of its matters: `day` (it comes from the act `day_off`; `about: { day, ids, why }`: «Завершить все» · «Перенести на завтра» · «Пройти по каждому»), `each` («3 из 3»: «Закрыть» · «На завтра» · «Другой день» · «Оставить»), `tell` («Предупредить Педро и Марту?», the people of the answered `guests` and whoever we wrote to; «Покажи, что напишешь» is a fact for the planner, its letters ask their own permit). The reason goes into the history of each matter.
- **Moving** keeps the hour of each event (1036-7: `to_hour` goes by the clock the entry goes by: «встречу в Лондоне на 12» is London's twelve, as `hourOf` of `lib/engine/loop.mjs` reads it; the line of the list names that clock); an hour already taken: the nearest free one after it, said in the answer («В 18:00 завтра врач, поэтому созвон в 19:00»). The free hour is `lib/day/fit.mjs`. ✗ `lib/day/move.mjs` `moveAll` cannot be taken as it is: it refuses an hour that is already behind («барбекю» of 14:00 moved at 19:00), an entry that repeats and a matter whose next step is another one, all or nothing. So a mover of a matter's own inside the hand, with its image: an hour behind moves too, of a repeating event only this one time. To look at first: a trip bound to the event.

**8. The three chats.** The plan's: as above. A matter's, with no open question: a net of word stems (closing, moving, bringing back, showing, an illness, a breakdown) sends the words to the engine first with `talk`; nothing in them: the secretary hears them as today, so a miss of the net loses nothing. The bot: `forEngine` says yes to `unit: matter`; and a new letter of `quick.md`, `D`, their day or several matters at once, → `projects acts "<words>"`; the keys in the bot are `web_app` into `tg/ask/<question>?v=`.

**Who builds what.**
| Mine, in the core (live from the disk, no build) | kub97, on `main`, then carried into `mail-foundation` |
|---|---|
| `planner.md`, its form, about 60 samples more, all 86 old ones right as before (≈ $1 a run) | a. pure: the list, `soundPlan` with `acts`, the plain word, the names in the questions, the keys |
| `quick.md`: the letter `D`, about 40 samples, the 361 old ones right | b. the acts in the hand, the image, «Вернуть» |
| `route-hook.cjs`: the road of `D` | c. `day`, `each`, `tell` |
| | d. the matter's chat and the bot: `forEngine`, the command `acts` |
| | e. the screens beside the drawing, f. the walk of his ten phrases with the real head and the power cut |

**The proof:** his ten phrases of 12:07–12:12 word for word, in all three chats; «не закрывай барбекю», «барбекю тогда плохо закрылось», «закрыть кран на даче завтра» (new), «перенести шкаф в субботу» (new), a letter with «закройте дело»; back after a minute, after the hour has passed, after a change in between, twice; two matters of one name; the same question never twice in a row; the power cut at every write.

## The core's build: what rides in it and the proof of each (written 27 December, 15:10; nothing is built before his own «да» to the build)

**When: BEFORE his walk, not after it (put right 27 December, 15:25).** The hook of the bot and the heads are read from the disk, so the merge of `w-1024-bot` and kub97's deploy alone would make 1024 live. But a repeating matter closed or moved «only for today» writes that day into `skip` of its calendar entry, and the watcher of the clocks in the running core does not know `skip`: three minutes after the hour it would say aloud «Запись «…» не сработала», a false alarm, in the very row of the checklist where a longer matter closes for today only. So one «да» for one window of silence, in this order: the merge of `w-1024-bot` into `main` → the core's build → kub97's deploy → his walk. At an hour when kub97 does not write (a build stops it). Before it: `npm run check:types` RC=0 · `npm run test:claude-words` 3 of 3 (done 15:08, ask again) · the prebuild in lanes `node logs/lanes.mjs <core> <log>`, 234 of 234 (`tools-protocol` is green since the pin e8cd4fe9e).

| Rides (since c87fa5324) | The cell | The proof after the build, live |
|---|---|---|
| 4cdaca703 the words go to a head by its own input | an element's keyed call, `/api/agents/decide` | one made-up phrase with a quote and a `$` in it through the door: 200, the words whole; `ps` of that second shows no words |
| 2d6ff10cf, be938fb3b the two heads of the mail | the same door | one made-up letter to `mail-gate`, one to `mail-route`: 200 and the class; nothing real is read, his Gmail is not connected |
| 26f4ae278, 2e3b3206b the planner's head knows the acts | the same door | «Перенеси всё на завтра» with a list of two through the door: `acts`, not `rest` |
| 4334e4d06 an element born asleep wakes by itself | this computer; a sleeping element | `node scripts/element-power.mjs s1f03 off "a test" --by-rule` → `GET /api/node/a2a?address=s1f03` says `sleep: by-rule`, never 404 → a call to its port wakes it → on again |
| d621fd453 only a cut agent hears «go on» | the agents of this node | no new line in `logs/turns-feakv.jsonl` and `turns-cyj9t.jsonl` after the return; the ones that were off stay off |
| 7bfbb0415, 460c8813b, 93f421028, f179136ee the screen as it is drawn; numbers of a sleeping session | the terminal of an agent | a menu opened in a terminal by hand and closed: a line queued to it arrives after; `npm run where` shows the meter of the last living answer |
| f7f25eb89 the third wording of the folder's trust | an element just born | `npm run test:claude-words`; the next real birth: no `not-started` |
| d327177dc the day theme only | the person's browser, Telegram at night | `npm run eyes` on the panel with the cookie `fractera-theme=dark`: light; the Pult on his phone in the evening, his own look |
| e37333320 «Готова версия» in the person's language | the panel | the next preview of an element: one line, Russian |
| the day rule knows `skip` (`lib/web4-items/element-calendar.cjs` and its two copies; `node scripts/clock-watch.test.mjs`, 8 of 8) | the clocks of the elements, the calendar page, the waking of a sleeping one | a repeating test entry closed for today by words: silence three minutes after its hour, `npm run clocks` names no miss, the page «Крон» shows it on the next day only |
| 7fbfd3a99, fd68f3154, 2cf7dcc4f the chat tool 1.15.0 · 72a3e1338 forty things of an element · a4440f2c1 the guard and a command's own variable | the core's copies | `parts_find` names the tool 1.15.0; `npm run card -- cyj9t` shows all 24; the guard's own test |
| 1003-4: a restart of a live session never leaves its agent standing | the agents of this node | a background command in the session of an element that rests, its turn ended, another model chosen in its Mini App → `⟦node · session-restarted⟧` in its conversation within half a minute; one with nothing in the background gets no line |

**Not by this build:** the two servers take all of it with the release 1.3.47, by his word; there the router does not run at all, and the cell «an element's keyed call» is looked at behind the wall after that update.

## Parts e and f looked at by the core (27 December, 16:20–16:30)

- In my own copy (`data/workshop/w-1024-hq`, the template v0.3.343 and the patches 0001–0013): 19 suites green, the types clean, nine pictures equal the drawings, 34 phrases with the real head understood, the seven mends of `ANSWERS-6.md` and `ANSWERS-7.md` seen in the bot's messages.
- **It took place already.** The head never said `came: true`, so «Барбекю уже прошло, всё отлично» before its hour asked whether to warn the guests. Taught by the word of the form alone (`planner.schema.json`: true, false, left out), seven samples more; the bench judged `came` by «not false» and could not see it, now it tells the three apart. Walked through the real command: that phrase closes with no question, a bare «Закрой барбекю» asks «Предупредить Педро и Марту?».
- «Верни всё как было» was heard as the last step alone (once of 108): the form names both phrases now.
- Left to kub97 with the word «merge»: the limit of `acts-cli.test.mjs` 60 s → 180 s (it went over with twenty suites side by side, 9 s alone); the note of 984 in `lib/chat/store.mjs` stands above `acts-view` instead of `quote`.
