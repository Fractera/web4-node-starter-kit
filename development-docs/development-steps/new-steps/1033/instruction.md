# 1033 — the instruction of the mail (and of the browser, and of every element): his vision, kept whole on 29 December 2026

**Not now** (5966, 14:32): «Ты просто дёрнул меня за живое и я не хотел сейчас это обсуждать у нас идёт совершенно другая задача мы не будем сейчас ползать на работу с навыками письма или браузера. Запиши это в работу с почтой и возвращайся к основному заказу ничего не должно быть потеря не моя эмоция переживания и и разочарованиене моё видение раннего прототипа того как должно быть инструкция». So this is the FIRST work of the mail when the mail opens again (after 1036), before parts C, D and E, and each of those parts brings its own skills with it.

## 1. What hurt him, in his words
He opened https://mail.fractera.ai/under-the-hood/the-skill. I had made that page out of the laws of §11 and `lib/mail/DOORS.md` whole (`scripts/guide-structure.mjs`).
- **5954** (14:21): «Подожди про документы почтой и браузер который я просил читать ровно как и документы любого элемента предполагалось что это крошечный фрагмент инструкции который по сути описывает навыки которые нужны для тех Ильиных значений и кастом на усиливает инструкцию именно на каких-то пользовательских кейсов. Я прочитал твою инструкцию и увидел что это просто перечисление API запросов … выглядит как помойная яма в которой ты все свалил не думай об экономии … вместо инструкции которая коротко говорит если это то делай это вот так ты просто продублировал IP библиотеку»
- **5955:** «… Именно так я себя чувствую когда посмотрел на эту инструкцию которую ты загрузил на сайт сука это не инструкция это издевательство …»
- **How to understand it:** he had asked for this instruction with a purpose (4939: I read it after every reset, so that I never build the mail blind), and got a library of requests in its place. It is the same wound as 2363, 19 December and 22 December: he describes a living thing and receives a stand-in with its name. The page still stands on the site.

## 2. What he wants, in his words
- **5956:** «Вместо того чтобы использовать лучшие практики инструкции которые говорят ты агент почты твоё место в архитектуре такое твоя задача делать вот это в такой последовательности обращай внимание на это когда этот её делай это если так то делай вот так… ничего этого не написал».
- **5960:** «Отдельно навык по подключению отдельно навык про извлечение 200 писем и создание папок отдельно навык по работе с существующими старыми инструкциями ну что ты действительно полезная что архитектура без этого знания не умеет и естественно максимально компактная а если в библиотеке API и нужны то значит доступ к ним также должен быть описан через рекурсивные навыкине так чтобы кидать 100 000 токенов ради того что никогда не понадобится»
- **5961:** «То что мы сейчас уже сделали из проектировали касается только прохождения регистрации и выкачивание первых писем, создание папок из первых писем и копирование либо отказ от копирования инструкций которые существуют внутри почтового агент ну и главное то что агент почты должен понимать что он будет делать с письмами а именно превращать их в короткое саммари размещать его в графе или где он его будет размещать как он будет вызывать векторизацию , потому что почта остается внутри Gmail и его используют как сервер для поиска оригинальных писем о том что значит пропустить или не пропускать пароли в сервис и как это регулируется это архитектура должна знать и это должно быть описана максимально компактно»
- **5964, the fullest:** «В процессе того как мы начнём настройку почты после того как проверим 200 новых писем у нас будут появляться новые навыки время от времени инструкция должна увеличиваться … на сейчас она должна в точность учить тому что можно сделать и что сделать нельзя на этих первых шагах что значит показать почту в ленте чата если пользователь это скажет твоя инструкция об этом знает нет а у нас есть переключатель а ещё этот переключатель должен переключаться при помощи крита и навык должен говорить как достать до этого переключателя навык должен говорить как достать до переключателя пропускать письма с паролем а как не пропускать то есть в сети настройки про которые мы сейчас говорили создание папки удаления папки правила добавления письма в эту папку или в разные папки это все скрипты которые выполняются как в процессе так и при помощи команд из чата а значит должен быть навыки описывающие это всё а значит все что мы построили должно быть перечисленным в виде инструментов и навыков для их доступаи навыки эти должны быть рекурсивные потому что их будет много»

## 3. The shape (told to him in 5963 and 5965, corrected by 5964; no «да» was asked or given)
1. **The top, about ten lines:** who you are, your place, what you do in which order, what to watch, in which case which skill. No name out of the code.
2. **A skill for each thing a person can ask,** one page at most: when it is this → what can be done now → **what cannot be done yet** → the command → what to say to the person. It grows with every part of the mail: a part is not accepted while its skill is not there.
3. **Recursive:** a skill names the next one, or the sheet of its own two or three doors, and it is opened only then. Nobody ever reads the whole reference.
4. **One act, one script, two ways in:** what a key on a screen does, a phrase in the chat does by the same script. A switch without a script is a hole, not a detail.
5. **The sieve of every line:** would the agent do it right without us? Yes → out.
6. The mail's own agent holds the mail's part; the custom element adds the cases of its person («Штаб»: a letter of a hotel → the hour of arrival into the plan).
7. The same for the browser, and as a law for EVERY element: the shape goes into `create-element` and into both templates, so that a §11 is never a list of doors again.

**The first skills:** connect the box · the first 200 letters into folders · the folders and filters that are in Gmail already: bring along or leave (his «старые инструкции») · **the main one: what is done with a letter** · show the mail in the chat, or not · letters with passwords: let through, or not · make, rename, remove a folder · what goes into which folder, one or several · senders that are never read · a question about a letter, an answer to it.

**What is done with a letter, as the code has it today:** the letter lives in Gmail, and Gmail is the server · the mail keeps a short record in its base (about, gist, term, sum, place) and beside it one vector of that record (`lib/mail/meaning.mjs`) · no graph in the mail: the graph of matters is the custom element's (told to him in 5963, not answered) · the original is found by the record and read out of Gmail at that minute (`GET /api/mail-letter`), its text is kept nowhere · passwords: a lock of code stands before any model (`lib/mail/lock.mjs`) with two thresholds: one value cut to `[hidden]` and the letter goes on, or the whole letter closed (who and when alone).

## 4. What I found on 29 December: the switches are there, the way to them from the chat is not
The HQ's agent has ONE command of the mail, `npm run mail -- ask`, and not one skill about it. He was right: «твоя инструкция об этом знает? нет». The doors as the live mail's card names them (`a6de502`, parts A and B):

| They say | The door | From the chat today |
|---|---|---|
| «подключи почту» | `POST /api/mailbox`, the key by the core's window | the screens only |
| «что в почте», «кто писал», «ответь ему» | `mail-ask`, `mail-day`, `mail-find`, `mail-letter`, `mail-draft` → `jobs` | `npm run mail -- ask` |
| «показывай почту в чате», «не показывай» | three switches and not one: `mail-rules {id, chat}` («Писать в чат о новых»), `mail-settings {urgentNow}`, `mail-settings {digest}` | none. First find out which of the three he means by «показать почту в ленте чата» |
| «пропускай письма с паролями», «не пропускай» | `mail-settings {lock}`: off only with `sure: true` (screens 87 to 89), on at once | none |
| «сделай папку», «убери папку» | today a folder is born with its rule (`mail-rules {text}` → `{keep}`), goes with `DELETE`; a topic of their own, `POST mail-topics`. By the name alone: `mail-rules {group}`, part C, not built | none |
| «такие письма клади туда», «в обе» | `mail-rules {text}`; one letter, `POST mail-threads`; several folders of one letter, part C | none |
| «забери мои папки и фильтры» | `mail-folders`, `mail-filters` | the screens; `/mail/connect?step=folders` |
| «разложи 200 писем» | `mail-sort`, not built | none |
| «от банка не читай» | `mail-closed` | none |
| «выключи почту», «проверь почту» | `mail-settings {on}`, `mail-look` | none |

`POST /api/mail-command` (one phrase → what was done, with an undo; part C) is drawn as the mail's own door for most of these: the skills must lead to it, and not to ten doors one by one.

## 5. The order of the work, when it opens
Look at the live card again (`npm run card -- mail`) → the table of 4 filled anew → the scripts that are missing, in the HQ (`npm run mail -- <verb>`) → the top and the skills, written by the agents of the mail and of the HQ to this sheet, read and judged by me alone (5695) → the page on the site and the chapter «Инструкция почты» of the working document become that text, the reference of doors leaves the site → the browser → `create-element` and the templates. A check of effect: a fresh session of the HQ's agent is told ten of his phrases and does each by its skill, with the count of tokens it read.
