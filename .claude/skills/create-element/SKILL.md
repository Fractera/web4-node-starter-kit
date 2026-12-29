---
name: create-element
description: Build process. Nobody in this node covers a need — look in the Fractera marketplace (live) and Lagrix (simulated) for a ready element, then create a new custom element with a role, put the task into its intake, wake its agent and tell the architect how to go on. Load it when the person asks for something no element of the node does, asks for a new element or service, brings a link, an SDK or a task with no clear result (a research, «look into X») worth keeping and growing rather than answering once in chat, or when an element's agent asks the core for a new element.
---

# Create an element for a need nobody covers

**Process: build** — a new element appears in the node (a folder, a port, a process, its own git history). Before
`npm run create`, three lines to the person and their «yes»: what will be created, with which role and task, who leads it.

A hint, not a law: models of late 2026 work worse under rigid step-by-step instructions.

## A link, an SDK or a task with no clear result

The owner of Fractera, 2026-10-23: «не всегда в наш проект придут конкретные и понятный нам задачей … для каждой из них может быть
создана либо приложение либо веб интерфейс доступный по ссылке … даже если он просит исследования можно было бы сделать элемента
который был бы предназначен для аккумулирования подобных исследование … о всех этих преимущества стоит сказать пользователю и
предупредить что мы собираемся сделать».

- First say what the node does better than a one-time answer in chat — for a research the checked facts, what a chat already does and
  the price are in the field skill `research`. Name what you are about to create and ask; a plain answer in chat stays possible if
  that is all the person wants.
- A link or an SDK to study — skill `study-for-element`; it comes here first when no element fits.
- The person need not move to a computer: the element's page is on the node's own domain and opens on the phone too.

## The order

1. **The node.** `npm run find -- <English words>` found nobody whose skill or AREA covers it (a candidate that «matches only its
   description» is not one — its card decides), and the job is past the boundary of `shape-the-need` §2a — otherwise it is a route in
   the element whose area covers it, built by its own agent.
2. **The Fractera marketplace.** `npm run market -- "<the task in plain words>"` (live, signed by the node): a starter that fits is
   offered first with its page and price, beside the build's price — the person decides in the client «Маркетплейс» (skill
   `marketplace`); a starter they take is installed, nothing is born by hand. «Nothing fits» from the store is said as it is.
3. **The network.** `npm run lagrix -- <English words>` — a2a (an agent that sells the result of the work) and f2f (a whole element),
   one contract (670-6). Today both are simulated and always empty — tell the person so in one line: «в сети Lagrix подходящих агентов
   и элементов не найдено (поиск в сети пока имитируется)».
4. **Agree these things with the person:**
   - the **role** — one sentence, what the element will do for the node («Removes the background from product photos and
     returns a PNG link.»);
   - the **area** — the field it will be the home for, and 2–5 jobs it may grow into (`--area`, `--grows`): the next job of that field
     becomes a route there, not another element;
   - the **task** — the person's words first, verbatim, then your restatement and what «done» will look like;
   - **who leads it** — the architect (default: they work with its agent in its terminal or Telegram) or you (`supervise
     main`: its «done» wakes you, skill `supervise-element`, at most 10 cycles);
   - **what it will be — part of your project or an app of its own** (node step 804; the owner, 2026-11-19: «при создании элементы
     не повторно спрашивают какой я хочу элемент для одного хозяина или для нескольких … хранить в общем реестре ядра перечисления
     элементов какие являются связанными с ядром а какие нет»). Ask it every time, in the words of the birth window, and explain if the
     person does not know what it means: **«Частью вашего проекта»** — the same people and sign-in as the whole project; its look and
     settings follow CONFIG and change with it (it starts with the site's look, then designs its own pages in its Design tab, node step
     716): the node reads like one site. **«Самостоятельным приложением»** — its own people and accounts, its own look and settings: a
     client's site or a separate product (a clip studio, a client's shop); nothing of the project changes it, and it has its own owner
     whom its own agent gets to know. Chosen once: the app's people live apart — nothing switches it later. Your pick and why. `--app
     project|own` (required; `--look-like <id>` starts an app of its own from a sibling's look).
   - **the wall warning** (the owner, 2026-11-27, Telegram 1462/1465) — when the element is for another person (an app of its own,
     another owner, a member of a family or a team) and the node runs on a home computer, not on a dedicated server: say it
     before the birth, in the person's words. Here every element runs as one user of the system; an element's agent is kept in its
     folder only by its hook — a rule for an honest agent, not protection — so one element's code can technically read another's
     files and keys, and through them its people's data. Confidentiality here rests on trust: fine for a family, one's own team or a
     company's server where all the data is the company's anyway; strangers, clients, money or personal data — recommend a dedicated
     server (skill `dedicated-server`), where every element lives as its own user behind the wall (skill `server-wall`). The birth
     goes on after the person's answer; never a refusal.
   The type by the architecture the job needs (CLAUDE.md §3; Roma, 2026-12-11, Telegram 682): custom — a person's autonomous product
   that needs the product's architecture (Mini App, projects, quiz, product design, apps, working process, payments); native
   (`--native`) — a service job without it: keep, serve, compute, show, pages included (the store, a showcase), and every heavy shared
   tool — image generation, a music clip, video editing, mailings (the owner, 2026-11-21: «все это должно уходить в группу нативных
   элементов»). ✗ 2026-12-11: I called the design showcase of fractera.ai custom for its public pages and its one server, without
   reading the store's `elementType` (native) — read the nearest analogue's card before naming the type.
4. **Create.** Write the task into a file in this folder (no shell quoting of the person's words), then:
   ```
   npm run create -- --role "<one sentence>" --name "<the name the person sees in the menu>" --vector-file vector-<words>.md --quiz-file quiz-<words>.json --describe "<what it is for in this node, 1–3 sentences>" --app project|own --area "<the field>" --grows "<a job>; <another>" --brief-file task-<words>.md [--start "<the person's own words asking to start now>"] [--close-after-first-session] [--supervise main] [--native]
   ```
   **The quiz draft** (core step 736; the owner, 2026-11-13: «при создании нового элемента ты опишешь все что тебе ясно об этом
   элементе в продуктовом Quiz. Создашь первый шаг которому будет описано что разработка проекта начинается с анализа существующего
   продуктового Quiz, есть информация недостаточно агент начинает взаимодействия с главным элементом чтобы тот передал вопросы
   архитектору»). Everything you know about the element, in product words, English, the person's words verbatim in «» — the form of
   the element's skill product-quiz: `{ "vision": { "text", "status": "draft" }, "actors": [{ "id": "A-01", "name", "text" }],
   "modules": [], "openQuestions": [{ "id": "Q-01", "text", "about": [] }], "notNow": [{ "id": "N-01", "text" }], "stages": [{ "n": 1,
   "name", "works", "ready", "items": [], "status": "draft" }], "decisions": [{ "date", "said": "«…»", "gist" }] }` — what is unclear goes
   into `openQuestions`, never guessed into the vision. **A stage is a version of the product** (core step 871; Roma, 2026-11-29:
   «приступать к разработке большого дерева нам нельзя»): counted from 1, the first the smallest slice that works by itself and proves
   the idea — whole capabilities left out (no payment, no sign-in), never a small piece of one; the element's agent agrees the
   versions with its person, builds one at a time, and its test corrects the later ones. The birth writes it with step 1 «analyse the product quiz» PLANNED, not started (`current-step.md`,
   `steps-new/1-…`) and the passport's development fragment, and runs the element's `check:product` and `check:dev-docs` (the line
   `first step:` says green or red).
   **The newborn waits for its person** (core step 953; Roma, 2026-12-11, Telegram 391 on fractera.ai: «Пользователь ещё не нашел
   пользоваться проектом не прочитал для чего он нужен а уже израсходовано контекстное окно … Никакие тяжелые задачи такие как Quiz или
   риверс инжиниринг не запускаются без явного требования пользователя»; ✗ «Личный штаб» tinhp: woken with step 1 at its birth, then
   tasked by the main agent — 115 K tokens of the person's own Claude before they looked at it). Without `--start` the birth wakes
   nobody: on the person's first «Привет» the element answers and offers in one line what it can start. `--start` only when the
   person's own words in THIS conversation ask to start building now — quote them; then `create` wakes it with step 1 itself (never
   a separate `wake` + `task`: ✗ 2026-11-12, the folder's trust question dropped the task). Later, step 1 or any heavy job (the quiz,
   a study pass, a design round) goes by `npm run task` only with the person's words «…» in it — never because the element is new.
   The node checks a task's start: no work 3 minutes after it — `⟦node · not-started⟧`; until then never say it works (CLAUDE.md §4).
   **The starting vector** (core step 701; the owner, 2026-11-08: «ты должен дописать в инструкцию агенту элемента послание которые
   создаст базовое понимание того что он должен делать … как он должен создавать маршруты где будет находиться область публичного
   взаимодействия … где будут находиться внутренние страницы какие они будут нести нагрузки»). The birth writes it into section 11
   «From the core» of the element's CLAUDE.md before its first commit; the element reads it in every session and keeps it true with its
   person. The task goes to the intake and is done once; the vector stays. English, 1–40 lines (the command refuses more — every line is
   paid in every session of the element), in the element's own words — its public layer, inner pages behind sign-in, sections, the data
   element — never code or file paths. One line each, in this order:
   - **The whole goal** — the person's words verbatim, and this element's part of it;
   - **Role** and **field** — the same as `--role`, `--area`, `--grows`;
   - **Neighbours in this goal** — the elements it will work with and what each does; the first contact goes through the core;
   - **Face** — its public pages: what a visitor finds where; static, by the standards of search;
   - **Inner pages** — what the person and which roles see behind sign-in, what they do there;
   - **Loads and data** — what must answer always and what may sleep; what it keeps and in which store;
   - **First step** — the first stage of the product quiz;
   - **Not its** — the neighbours' fields, so it never grows them.
   An element born before step 701 gets its vector from its own agent: `npm run task -- <id> "Build process: write this starting vector
   into section 11 of your CLAUDE.md as «### From the core», above your own laws, and commit it: …"` — the core never edits an element's
   files.
   Birth takes a few minutes (template clone, install, build, then the address in Cloudflare is connected and checked from the
   internet). It prints `===ELEMENT_CREATE_OK=== <id>`, `address:`, `name:` and `site:`. The name is the core's (node step 678): the
   menu and the header show it within seconds, no reload; a later name — `npm run rename -- <id> "<name>"`, never a task to the
   element's agent.
5. **Report** to the person from those lines: the element's id and address; the site link only when the `site:` line says it
   «answers … from the internet» — otherwise say what the line says (only on the node's machine, not connected, not answering yet) and
   never send a link that does not open (owner of the node, 2026-10-20); that its agent started with the task (or why not —
   memory, a question in Telegram), who leads it, and how they go on: its terminal, its development documents, its Telegram bot.
   **An app of its own is born FREE** (core step 904; Roma, 2026-12-03, Telegram 3304: «агент при создании не должен долго
   рассказывать о последовательности активации подписки, администратора, бота … должен просто сказать создан новый элемент например
   редиска»): the report's line `free: yes` — say ONE line «Создал «<name>»», nothing about a subscription, an admin or a bot, no
   question. The Pult shows it «Свободен»; a tap gives «Взять себе» (the admin, Claude sign-in and bot cards come at once; the bot through
   the node's factory) and «Поделиться» (the QR, the link). Their word in chat — «возьму себе» `npm run invite -- <id> --mine`,
   «поделиться» `npm run invite -- <id>`.
   **`--describe` is in the person's language**: the Pult and the header show it as written (✗ 2026-12-03, «Редиска»: an English
   description in a Russian Pult).

## Several elements — strictly one by one (node step 682)

The owner, 2026-11-08: «ты рождаешь их строго по одному сначала создаешь его, затем прописываешь его нормальное имя … прописываешь
стартовые задания … Когда элемент создан ты закрываешь свой под шаг … Затем ты его выключаешь и после этого переходишь к созданию
нового … элемент обязательно должен получить own-service-props … в самом начале после рождения с нормальным пусть и предварительно но
достаточно полным описанием его роли в системе». The births are a step of the core: its plan names one substep per element (skill
`use-development-steps`). For each element, in this order, and only then the next:
1. `npm run create` with `--name` (the menu, the header and the drawer show it — required) and `--describe` (its role in the node, 1–3
   sentences: the core writes it into the element's passport at birth, so after any reload the element and the person know what it is
   and the header shows it), `--vector-file` (its part of the whole goal and its neighbours in it, section 11), the task in its intake;
   `--start` with `--close-after-first-session` only when the person asked these elements to start building now (law 953).
2. Started: its first session asks its first quiz question; its «done» closes its agent by itself and wakes you with one line. Not
   started: it waits for its person — nothing to wait for here.
3. Write the substep closed in `current-steps.md` (its id, name, what it asked), one line to the person, then the next element.

## What the new element does by itself

It waits for its person (law 953). When the person writes or asks to start, its agent has its role, its starting vector in section 11 and the path of the task in its intake (`development-docs/pre-steps/`). A started first session is short:
it names the task, goes through «Before you build a new capability» (node → network) and asks the first question of the product
quiz — no code is read before the quiz is confirmed; the passport is described in its first step. Then it reports done to whoever
leads it.

## Not here

- `===MAIN_AGENT_FAIL===` — tell the person the line as it is; never retry a birth blindly (a half-born element keeps its folder
  and registry record; the core's page of drafts shows it).
- Agent not woken for memory (`free … MB, needs 300 MB`) — the element exists; wake it later with `npm run task`.
