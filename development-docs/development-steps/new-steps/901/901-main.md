# 901 — the test plan after 1.3.11: cards with an answer field, and the glossary of bots, apps and sites (INTAKE)

**Roma 3082 (2026-12-03 09:49, Telegram, verbatim):** «Какие-то шаги у тебя остались в плане которые должны быть выполнены после
завершения тестирования? Кроме того что я помню: – правильная работа фабрики Fractera (кстати на главной странице для страниц архитектора
в Glossary проверь что у нас существует для Telegram бот описания: – -пульт Telegram бот главного агента ядра – -Telegram бот фабрика
ботов – -приложение и Telegram бот нативного элемента – – приложение и Telegram Bot корневого элемента – приложение и Telegram Bot
кастомного элемента. – – Главный сайт или приложении узла (где речь идёт о том что по умолчанию именно он получает адрес в корне и уже
установлен в маршруте root. - – сайт или приложение Elementa (здесь речь идёт о том что внутри каждого элемента кастомного возможно и
рекомендуется создавать каждому пользователю свой сайт или приложения также может существовать на собственном домене по умолчанию
получают субдомен) – проверить работу на сервере создание нового элемента? – Увидеть что существует новое процедура активации элемента с
подпиской – создать ещё один элемент пройти проверить активацию собственной подписки – упрощенные активация бота. – Проверить что
инструкции Telegram бота кастомного элемента соответствует широте инструкции узла – проверить что инструкции Telegram бота корня
соответствует инструкциям ширине узла – проверить что инструкции Telegram бота нативного шаблона соответствует ширине узла. – Проверить
что кастомный шаблон в бот может работать с маркетплейса – проверить что магазин может подключать MarketPlace: – – проверка на Web – –
проверка на Telegram. – Проверить что уведомление установленные на кастомным элементе отправляют Push уведомления на телефон который
спит //что ты думаешь по этому плану ты с ним согласен? Будем все проверять на Fractera или так как у нас уже работает собственный домен
будет проще быстрее проверить прямо здесь? Или можем проверять одновременно? Если ты со мной согласен то ты можешь создать несколько
сказать точнее необходимое количество карточек, а также создать в этих карточках если это возможно textArea контейнер куда я буду
загружать ответ»

## Facts measured (09:55)
- The glossary (`architect-home.i18n.ts`, basics) has `telegram-bot` (general), `pult`, ONE `element-app` (both natives and custom) — no
  bot factory, no separate native / root / custom app, no «node's root site», no «element's site».
- A card has no text answer field today (person-asks: secret forms, run, claim; no textarea) — a build.
- Law (CLAUDE.md §3): root is an ordinary custom element; no element is called «the main site» or given a place by its id — the root
  address is given to root by default and can be given to any element.

## 1. Retelling and decisions
Roma asks: (a) the glossary of the architect's home names every bot, app and site of the node; (b) a card the person can answer in text;
(c) one card per item of his test list; (d) my opinion and where to test. My answer 3083: yes to his list, plus 898-7, the 894-5 rehearsal
and the 881 purchase; fractera.ai (his running server, nothing new deployed) is the bench for what lives only there, this computer in
parallel for what needs no person.
**Roma 3093 (2026-12-03 11:05, verbatim):** «901 начинай , что ты сделаешь ? А зачем там сервер? Разве это не просто сбор информации что
там такого важного что ради этого нужно развёртывать сервер?» — the start; answered 3094: no server is deployed, fractera.ai is only the
place of the tests.
- I assume that «Главный сайт или приложение узла» is named «Корневой адрес узла» in the glossary: CLAUDE.md §3 forbids «the main site»;
  the text says root gets the root address by default and the architect can give it to any element. His own words otherwise.
- I assume the answer field is optional per card (`--answer`): a card without it stays as today.

## 2. Reused (paths that open)
- glossary: `app/[lang]/(architectLayer)/_i18n/architect-home.i18n.ts` (keys `telegram-bot`, `pult`, `element-app`, en + ru).
- cards: `lib/node/person-asks.cjs`, `scripts/ask-person.mjs`, `app/api/node/person-asks/route.ts`, the panel's card components
  `components/architect/person-ask*`, the Pult window `lib/node/tg-app/page-window.cjs`, `lib/node/person-asks-telegram.cjs`.
- tests: `scripts/person-asks.test.mjs`.

## 3. Known limits
- CLAUDE.md §3: no element is «the main site» or placed by its id → the glossary says «by default» and «any element».
- A person's text is personal data → kept in `data/node/person-asks.json` (outside git).
- Interface: a component ≤ 250 lines, texts only through translations, shadcn Textarea, `data-block` on containers.
- The Pult window is plain JS in a cjs string — its own dictionary.

## 4. Observable results
- the home's glossary shows the seven entries in en and ru (`npm run eyes`);
- a card put with `--answer` shows a text field in the panel and in the Pult; the typed text reaches me in the wake line and stays in the
  card's record; a card without `--answer` has none (negative control);
- his test list stands as answerable cards.

## 5–7. Substeps (`901-1.md` … `901-4.md`)
1. 901-1 the glossary: seven entries, en + ru.
2. 901-2 the card's answer field: CLI → store → door → panel → Pult → wake line.
3. 901-3 the cards of the test list (after the build).
4. 901-4 the bot instructions of root / native / custom against the node's width — a report, no build.
Order: 901-1 + 901-2 in ONE core build (warned before it); 901-4 while waiting; 901-3 after. Address: the core, branch `workbench`
(origin-is-fork) → main with a release.

## 8. Acceptance — every substep has its file, proofs named in advance, parts named.
## 9. Approval — Roma 3093 «901 начинай».
