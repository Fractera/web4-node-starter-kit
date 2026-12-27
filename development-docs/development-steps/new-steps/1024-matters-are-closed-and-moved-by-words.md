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
