# 906 — the skill «original-ideas» of the custom template: patterns of the person × scouts × the web, with the person, never a bore (INTAKE)

**Roma 3394, 3395 (2026-12-03 22:08, Telegram, the gist verbatim):** «Владельцы … элементов очень часто обращаются: – дай мне идею для
бла-бла-бла – посоветуй мне бла-бла-бла – мне нужно твоё мнение о бла-бла-бла … если она эта модель повторяет то что пользователь так везде
её знает то это будет считаться каким-то повторением … ещё больше будет разочарование если идея будут основаны на обычном анализе того чем
обучена модель … модель может спросить насколько для тебя это важно … я поставлю для себя уровень размышлений на максимум … после выполнения
… модель автоматически должна вернуться на предыдущие усилия и предыдущий модель … явно пытается извлечь паттерны из того что она знает о
человеке из памяти, а затем … наложить … на вопрос … Если у модели есть собственные инструмент для поиска в интернете например Exa …
должна попытаться задействовать … об этом агент должен явно спросить … мягко и аккуратно … дозорные … механизмы которые получают … данные по
его интересам в социальных сетях и лентах новостей … элемент для извлечения паттернов из групп на которые подписан пользователь … будет
доступен в бесплатном решении в маркетплейсе в ближайшие дни … пользователь и сам бы догадался если бы у него было время прочитать всех
авторов на которых он подписан … И этот навык нам нужен только для стартового кастомного шаблона … как ты создашь такой навык и как ты
запишешь правила его активации в инструкции?» Also 3394: 905 goes into the next update.

## My design (3396, waits his word)
**Activation — one law in the CUSTOM variant of the element instruction (`@C`), its own bold line:** «An idea, advice or opinion asked
for — «дай идею», «посоветуй», «твоё мнение», «придумай темы», by purpose in any language — load the skill `original-ideas` before the
first word; a question of fact is not this.» The skill: group own-service-props-skills, «Both natures», named in its group's row.
**The skill's road:**
1. Weight — one soft line, only for an open creative request: «Это важно? Подниму размышления на максимум — дороже, зато интереснее».
   Yes → the element's own model switch with its previous model and effort kept; after the answer the switch back by itself.
2. Patterns — 3–5 written explicitly from what the element knows of its person: its interests (proactivity), its own diary, its channels'
   past posts — «вы возвращаетесь к X, вашим откликается Y, Z вы не трогали».
3. Never a repeat — what the person already published or said is a list the ideas are checked against.
4. Fresh signals — the scouts (a scout element of the node: `find` by role, the free marketplace starter «patterns from subscribed groups»
   when it is out) and the web search (the marketplace starter «Веб-поиск Exa»); not there — one line why it pays off, and `need`.
   Asked once, softly: «Поискать свежее в интернете? Модель знает мир с отставанием на месяцы».
5. Overlay and filter — pattern × signal × question; each candidate passes «would plain Claude without this person say it?» — yes →
   dropped with its reason (ce-ideate's rejection with a reason); kept ones ranked by value, how fast to try, how much it is theirs
   (brainstorm-ideas-new's axes).
6. With the person, never a bore — at most one question before the work, the plan in 2–3 lines, then the result; nothing asked that can
   be decided.
7. The answer — 3–5 ideas, each: one line, why it is theirs (the pattern), why now (the signal with its link); a «not doing» line
   (idea-refine); one step deeper.
8. The scouts — no scouts: one line once a week at most, «с дозорными идеи были бы точнее — …», the date kept.
**Open points (honest):** a model switch restarts the element's session (the conversation continues — measured on the core's switch);
the scout element does not
exist yet — the skill finds it by role, never by a name.

## Roma 3399 (22:18, verbatim) — no model switch
«Переключение модели это плохо потому что оно будет требовать сброса контекста а это дорого. Давай будем оставаться в рамках той же модели
но просто повышать её размышления до максимума? А потом сбрасывать прям к той же модели назад?»
My answer 3400: the same model, deeper thinking for one turn, no reset. Way 1 (my pick): the keyword «ultrathink» — the agent asks «Это
важно? Подумаю по максимуму?», the node appends «ultrathink» to the person's next message when it relays it; that one turn thinks at
max, the next ones as before. Way 2: an effort command typed into the live session, if our Claude Code version has one. **To measure
before the skill is written:** on this node, does «ultrathink» in a relayed message raise the thinking of that turn, and does it leave
the context and the session as they were.

## Correction 3402 (22:21) — I was wrong about memory
A custom element has its OWN space of the node's memory (element instruction: `npm run memory -- remember "<…>" --project <group>/<item>`,
`recall`), its person's interests (`npm run interests`, skill proactivity) and its diary with the meaning hints before each message.
The patterns come from these three, with no hop through the main agent.

## Roma 3403 (22:23, the gist verbatim) — a light boast; the browser with the person present
«В легкой форме очень аккуратно хвастаемся: попробуем сейчас сделать то что другие не могут а мы умеем потому что у нас есть: – граф знаний
и глубинная память – если есть инструмент для парсинга интернета в реальном времени – дозорные … если есть. … для многих вещей понадобится
чтение браузера с использованием расширения Chrome например LinkedIn … ты не сможешь прочитать если пользователь не залогинился … Как это
меняет наш навык?»
My answer 3404: the boast names ONLY what this element really has (checked first: its memory space and graph, a web-search hand, scouts);
a missing one — one line offering it. Sources in two classes: **without the person** (its memory and graph, the web search, the scouts —
always, from the phone too) and **with the person present** (anything behind their sign-in: their LinkedIn feed — they sit at the
computer, signed in themselves, the Claude in Chrome extension on; the agent only reads, never presses or publishes; the skill asks
«Ты сейчас за компьютером? Могу прочитать твою ленту, только чтение»; no → it goes on without that source, never waits). The site's own
rules first (`npm run site-rules`; CLAUDE.md §6 — a claim about a foreign service only from its primary source): before the skill is
built, LinkedIn's User Agreement is read at its source; if automated reading is forbidden — the lawful ways: the person's own data export
(«Get a copy of your data») or their screenshots.

## Roma 3405 (22:26, the gist verbatim) — the hypothetical search: offer the door where the answer is
«если например веб поиск или твои собственные обученные данные говорят что есть какая-то сеть в которой можно получить актуальную
информацию но там нужно залогиниться ты можешь прямо говорить: есть предложение создать учётную запись в проекте бла-бла это позволит в
неё получить расширенный доступ а если ты выберешь интересные топики то мы сможем их отслеживать в дозорном … ну или ты всегда можешь
забыть про него … речь … о … гипотетическом поиске ответа там где его нет. Усиливаем навык?»
My answer 3406 — yes, with five rules: (1) a place found with fresh data behind a sign-in → the offer in his words, with «или забудем»;
(2) the account is the person's own act (registration, password, code — never the agent's; a window, `ask-person`, steps led);
(3) at most ONE new source per answer, with what only it gives; (4) «забудь» is kept in the element's memory — never offered again;
(5) before a scout is pointed there — the site's own rules (`npm run site-rules`): official API or reading with the person present only.

## Roma 3407 (22:28, the gist verbatim) — three shelves of sources by how they are read
«конкретно для икс нужно другую уточнение как раз икс предлагает платный API если у пользователя есть для этого бюджет то некоторые соцсети
будет эффективнее отслеживать через API это быстрее и по факту дешевле чем платить за искусственный интеллект … икс уходит в группу платных
апи, YouTube скорее всего достаточно бесплатного … а какие-нибудь другие которые вообще не дают читать посты без регистрации вот там как
раз … которые ты описал выше»
My answer 3408: (1) **paid API** (X) — with a budget the scout reads by API, faster and cheaper than a model over pages; the price said
from X's pricing page at the moment of the offer, never from memory, and a yes; (2) **a free generous API** (YouTube) — at once, a key in
its window; (3) **no API, posts behind a sign-in** — the person's own account and reading with them present, by the site's rules.
Strengthened: which network sits on which shelf is a table of the node (data, checked at primary sources, kept up), never the model's
memory; a scout on an API is a script without a model (the law «repeated work moves to scripts»).

## Roma 3409 (22:31, the gist verbatim) — three depths; the skill is not for every idea
«если пользователь просит идеи для пирога то вряд ли нужно активировать весь этот процесс если тебе это очевидно просто отвечай из
обученный памяти модели. Если же это глубинный вопрос например: дай мне идеи для следующих 10 публикаций которые будут супер креативными
и будут явно отличаться от обычных идей то это как раз то что нужно … а для любого среднего варианта лучше спросить: хотите ли вы чтобы я
сейчас ответил из собственной памяти модели и кстати говоря вы можете попросить меня использовать максимальный режим размышлений но есть
предложения получше это использование моего собственного алгоритма и инструментов для глубокого изучения вопроса»
My answer 3410: the activation law sorts first. «An idea, advice or opinion asked for → weigh its depth first: plain (a pie) — answer
from the model's own knowledge, no skill; deep (10 posts unlike anyone's) — the skill original-ideas, the whole road with the light
boast; middle — ONE question with three ways: from my knowledge now · thinking at max · my own road (your patterns, fresh search,
scouts).» The skill carries examples of every depth, Roma's own among them (the pie, the 10 posts), so the sorting is not a guess.
