# 934 — the node is raised from the phone (a Mini App launch instead of «fork, install, wait at the computer»)

Status: **design by dialogue** — no plan of substeps and no code yet. Opened 2026-12-08 13:15 Canary (Telegram 4682).

## 1. The owner's words (verbatim, Telegram 4682, 2026-12-08 13:15)

«На следующем этапе мы начинаем достаточно сложные работу я хочу полностью переработать процедуру запуска нашей архитектуры. Текущей
сценарий пользователь копирует Fork, устанавливает на компьютере и потом ждёт возле компьютера результат. Меня это полностью не
устраивает поэтому мы будем делать со следующего этапа разработку которая в конечном итоге приведёт к тому что пользователь будет
запускать а сказать точнее поднимать свой сервер или локальную машину через телефондля этого мы создаем специальные мини приложения
которое позволит пользователю это делать многие вещи мне непонятно поэтому шаг за шагом мы будем проходить это подобно к визу но без
инструмента виз с тобой прямо в этом чате фиксирует рисунками экранов позже запускать в работу.»

## 2. How I read it

- **Today:** the person forks Fractera/web4-node-starter-kit, installs on a computer (`npm run launch`) and sits by the computer until
  it is done.
- **Goal:** the person RAISES their node — a server (VPS) or their own local machine — from the phone, through a special Telegram Mini
  App (or several). The computer is not a place to wait.
- **Method (his):** a quiz-like dialogue, but without the quiz tool — right here in Telegram, question by question; every agreed screen
  is fixed as a picture (a 390-px mock from real markup, memory `mock-before-release`); only after that — a plan with substeps and work.
- I assume that the dedicated-server launch (skill `dedicated-server`, steps 737/738) and the installer (`npm run launch`) are the
  material this will reuse or replace — to be decided in the dialogue, not now.

## 3. The dialogue — questions and decisions (filled as we go, his words verbatim)

**Q1 (Roma 4685, 13:18):** «Итак предположим у меня есть основная точка входа это Telegram … Туда он должен попадать прямо из репозитории
GitHub, с нашего основного сайта или из другого телеграмм канала. … мне для этого нужно создать сначала новый канал? Или мы просто создаем
внутри серверов Fractera специальный элемент установщик со своим ботом у которого будет Telegram мини приложение? Кто вообще этот Telegram
мини приложение должен возвращать и какую это дает нагрузку на сервер который управляет этой установкой?»
**My answer (4686), not yet his decision:** no channel needed — a Mini App belongs to a bot, a channel is only a showcase post; the entry is
one link `t.me/<bot>?startapp=<source>` (start_param tells GitHub / site / channel / QR apart — core.telegram.org/bots/webapps, checked
13:20). The page is served by whoever hosts its https URL, never by Telegram. Recommended: a separate element «Установщик» on Fractera's
server with its own bot (own face, own audience, transient secrets of foreign servers = the boundary of a new element; never the core).
Load: the page is static from cache; the heavy part runs on the person's machine; the installer only conducts by scripts, no model —
a number to be measured on a prototype. §2 «no single point of failure»: the fork + `npm run launch` stay as the fallback; after
install the node lives on its own bot. Open knot named: a LOCAL machine needs at least one act on it (a command or a file).

**D1 — decision (Roma 4687, 13:25, confirmed by me 4688):** «ни при каких обстоятельствах пользователь не должен передавать в Fractera
доступ к своему серверу а также доступ к своему компьютеру ставим это как факт». Consequences I proposed (not yet his yes): the machine
PULLS, nobody pushes — (1) the person makes their own bot in BotFather from the phone; (2) the installer's Mini App assembles ONE command
inside the WebView, the bot token never posted to Fractera (the page is static); (3) the person runs it on the machine — for a VPS from
the phone through the provider's «user data / cloud-init» field (Hetzner, DigitalOcean — verify in their docs before the plan) or an SSH
app; (4) the machine raises the person's own bot first and reports progress through it, Fractera not in the loop. Trusting open code
from their fork is not access. This supersedes the «installer conducts over SSH» idea of my answer 4686.

**Q3 (Roma 4689, 13:26):** «что нам известно о той технологии сервер Less которые предоставляет Telegram в качестве площадки для хостинга
своих приложений?» **Primary source read 2026-12-08 ~13:30:** core.telegram.org/bots/serverless (machine copy /bots/serverless.md). Telegram
Serverless: JS modules in a V8 isolate on Telegram's side (handlers/ endpoints/ lib/ tasks/ schema.js in `tgcloud/`), SQLite-backed db,
cache + kv (value ≤64 KB, cache ≤30 days), outbound `fetch`, Bot API without the token in code; Mini App hosting since 2026-10-06 at
`https://app<app_id>.tgcloud.ai/`, endpoints called by `Telegram.WebApp.Serverless.call` with initData verified by the platform; tasks +
cron schedules added 2026-12-08 (CLI 0.3.0); switched on in BotFather → bot → Serverless, a separate CLI token `app<id>:<secret>`;
the whole project editable from the phone in BotFather. NOT found on the page: price, run-time / db-size quotas. Cannot run the node (no
Next.js, processes, Claude Code) — fits the installer only. **My answer (4690):** the installer needs no Fractera server — bot, Mini App
and the person's install state live on Telegram Serverless; load stops being ours; §2 gets stronger. Idea offered: the person's Pult
there too, to say «узел спит» while the computer sleeps. Not his decision yet.

**Roma 4691 (13:30) on my Pult idea:** «Отлично твой последний абзац загоняй в новый шаг. Это безусловно высочайшая преимущество.» →
step **935** (`new-steps/935-the-pult-lives-on-telegram-serverless.md`).

**Q4 (Roma 4691):** «давай будем думать как пользователь может попасть и куда он должен попасть где он выпустит свой установщик.
Предположим есть. А сайт GitHub репо или другой проект в Telegram. Куда должен попасть потенциальный пользователь чтобы ему можно было
поднять установщик затем перейти в него и запустить процесс? Как это вообще может выглядеть в контексте новый технологии?»
**Primary sources read ~13:35:** `startapp` up to 512 characters (Bot API changelog); Managed Bots (Bot API 9.6, 2026-04-03,
core.telegram.org/bots/features «Managed Bots»): a manager bot makes a bot for the user by `t.me/newbot/<manager>/<name>` and can ALWAYS
fetch or replace its token (`getManagedBotToken`, `replaceManagedBotToken`); the page names no way for the user to cut the manager off.
The node already has its own bot factory on Managed Bots (steps 798, 894).
**My answer (4692) — the route, my decisions with why, not his yes yet:**
- Entry: one link `t.me/<installer bot>?startapp=<source>` behind three doors — README button + QR, fractera.ai button + QR for a
  computer screen, a post or another Mini App (`openTelegramLink`) in Telegram.
- The person raises nothing: ONE installer of Fractera, its bot and Mini App on Telegram Serverless, always up. «Поднять установщик» is
  a partner's or an integrator's own copy from the open code (their bot, their Serverless), the source mark carrying who brought whom.
- Inside, the screens: where the node lives (server / my computer / «нет сервера» → helpful links) → the person's own bot, made by hand
  in BotFather (step 900's guided flow) → the fork (one tap, checked from the phone by GitHub's public API) → the command assembled in
  the page → the person's own bot speaks, the installer's work ends.
- **D1 extended by me:** the person's main bot is never a managed bot of our installer — its manager could take its token forever, and
  the bot is the remote of the node. Their own bot then is the manager of their elements' bots (894).
- «My computer»: the command reaches it through the person's own Telegram on the computer — the page shares it to their «Избранное»
  by `t.me/share/url` client-side, past our servers.

**Roma 4694 (13:37) — the pace, verbatim:** «Сразу скажу ты разогнался слишком далеко и слишком большими шагами. Давай действовать
плавный и аккуратно.» → my card e6a8615a on the whole route dropped; from now: one question, one small answer, no route ahead of him.
**Q5 (Roma 4694):** «https://t.me/hello_agentic_world // Это мой канал который мы начали вести для этой задачи. … Первый наперво умеешь ли
ты читать и взаимодействовать с моим телеграмм каналом связанным с моим аккаунтом если нет что тебе для этого нужно и вообще я хочу чтобы
на старте нашего проекта существовал инструмент который позволяет пользователю управлять чтением и записью в свои каналы и собственные
чат если это возможно так называемый дозорный но наверное дозорный а агент телеграмма что ли не знаю понимаешь очень перефразирую
пожалуйста? Можешь? Понял вообще что я хочу сказать?»
**Facts (13:40):** the public preview t.me/s/hello_agentic_world reads with no access: title «Hello, Agentic World», the description
about Fractera's open Mini App and agents on the laptop, 0 posts on the preview. Reading new posts and writing needs a bot as the
channel's admin (no history through the Bot API). The person's private chats: no ordinary bot reads them — only Telegram Business
(Roma declined it, 3717) or a sign-in as his account (full access). Law 3720: every channel to the world is its own native element.
**My say-back (4695), waits for his «так»:** a «Telegram agent» (дозорный) from the project's first day: the person tells it from the
phone which of their channels and chats it reads and where it writes, and it acts only with their yes.

**Q6 (Roma 4698, 13:43)** — the sentinel as a preinstalled native, who reaches it, questions and answers, «какой он имеет отношение к
текущей задачи» → routed to its own step **936** (`new-steps/936-the-telegram-agent-reads-and-writes-channels.md`), his words there.

**Roma 4702 (13:46), the focus:** «Тогда просто зафиксируй задачу Telegram дозорный … будем решать её в другой раз. Напомни? Какая наша
основные задачи мы не должны терять её фокус» → 936 deferred; the main task restated to him (4703): the node raised from the phone.

**Q7 (Roma 4705, 13:48):** «предположим пользователь попал в наш телеграмм канал: hello agentic World. Предположим там есть закреплённый
пост: условно говоря запустить агент World собственный. Человек проваливается в пост читает короткое описание нажимает кнопку. Мой
вопрос что это за кнопка? На чей ресурс она ведёт? На чьем сервере этот ресурс работает?»
**Fact (Bot API, InlineKeyboardButton.web_app, read 13:50):** a web_app button is «Available only in private chats between a user and the
bot» — in a channel the button is a URL button to `t.me/<installer bot>?startapp=channel`, which opens the installer's Main Mini App over
the channel; a button under a post exists only when a bot publishes the post (the installer bot as the channel's admin).
**My answer (4706):** the resource — the installer's Mini App of Fractera's installer bot; the server — Telegram's (Serverless,
`app<id>.tgcloud.ai`), recommended; otherwise a Fractera server. Not his decision yet.

**Roma 4708 (13:50), hurt by my point 1:** «Опять я не понял первый пункт. Если да то нет если нету да … зачем продолжать если ты
говоришь Рома у тебя не получится» → my plain answer (4709): the scheme works; when we get there — the installer bot becomes the
channel's admin, it publishes the post with the button, Roma pins it. Lesson: lead with «works / does not work», then what he does;
a limit of the API never comes first.

**Roma 4710/4712 (13:51-13:52):** the pinned post of «Hello, Agentic World» — «короткое описание + кнопку установить»; its two links stay
until the procedure is ready (I cannot see the post: the public preview shows 0 posts). «Давай дальше идти что делаем прямо сейчас
создаем Telegram бот установщика?» → yes (4713): Roma makes it in BotFather on his account — name «Fractera», username FracteraBot
(t.me shows no page for it — BotFather decides; else fractera_install_bot); the token stays with him, taken later by the secure window.
Open card 30c74f13: where the installer runs (Telegram Serverless vs a Fractera server).

**Roma 4716 (13:54):** «Название должно быть не … люди не знают что такое Fractera, название должно быть что-то в роде … в описании той
проблемы которая есть у людей и которые мы решаем проактивный ai agentic пространство … Придумай новое название и новый ссылку на бот»
→ my three (4717), t.me shows no page for each: ⭐ «My Proactive Agent — запусти своего» @MyProactiveAgentBot · «Hello, Agentic World»
@HelloAgenticWorldBot · «Launch My Agent» @LaunchMyAgentBot. Card asks his pick.

**Roma 4720 (13:56):** «Я выбираю та же как этой первой» → the installer bot: name «My Proactive Agent — запусти своего», username
MyProactiveAgentBot (taken → MyProactiveAgent_bot); he is in BotFather now; I wait for «t.me/…», never the token.

**The installer bot exists (checked 14:00 by t.me):** https://t.me/MyProactiveAgent_bot (the first username was taken); its display
name came out «MyProactiveAgentBot», not «My Proactive Agent — запусти своего» — /setname later. Token stays with Roma.
Next small step asked (card): BotFather → the bot → Serverless — what it shows (on/off, any price or limits), a screenshot.

**Serverless is a closed beta (Roma's screenshot 4725, 14:02):** BotFather → @MyProactiveAgent_bot → Serverless shows «Serverless beta» and
one button «Get access to Serverless — Request access to run your bots on Telegram Serverless»; no price, no limits on that screen. The
docs (serverless.md, checked 14:07) say nothing of access, a waitlist or its time. Roma 4725: «похоже не добавили меня в лист ожидания?
Сколько ждать вообще непонятно». My answer (4726): press the button; the wait is unknown; the installer does not stop — its static page
lives on our side for now and moves to Serverless when access comes.

**Roma 4b9bad0f (14:08):** «я уже нажал я увидел всплывающее окно мне сказали что меня добавили в лист ожидания. Я не собираюсь ничего
ждать может быть в будущем переделаем. Сейчас поднимаю новый нативный элемент который будет у нас возвращать эту самую страницу
статическую которая будет эту задачу решать я верно мыслю?» (on the waitlist by his word; not checkable by me).
**My answer (4728):** almost — two corrections: a CUSTOM element, not native (natives serve the node's own elements; this one serves
strangers and has its own face and bot — §3 / shape-the-need boundary); on the fractera.ai server, not this laptop (the laptop sleeps
and the installer would go dark). The first version needs no bot code: BotFather's Main Mini App points at the page, the link
`t.me/MyProactiveAgent_bot?startapp` opens it. Card asks his yes.

**D2 — decision (Roma 358ba155, 14:10), the installer is a NATIVE element:** «Все же я попрошу тебя сделать нативный элемент. Кастомные
элемент у нас имеет сейчас интерфейс избыточной сети проекта и прочее предназначенные для бесконечного взаимодействия с проектом в то
время как нативный у нас будет решать эту задачу ровно точно также как её решает обращение Узлов.» My «custom» withdrawn. The place —
the fractera.ai server (not objected); its main agent creates it (`npm run create -- --native`), the text of the task from me, Roma
forwards it (the creator reaches a server only through a person or a release). Card asks his yes on that.

**Roma 883cb695 (14:11):** «Да точно создавай техническое задание я его перешлю жду … документ максимально полный настолько насколько
это возможно» → `934-tz-installer-native-element.md` (sent to him as a file 4735): the native `installer` on fractera.ai, version 1 = one
static page that opens right inside Telegram and sends nothing to the server, proofs, what Roma does in BotFather, what is NOT in it.

**The installer is born on fractera.ai (its agent's report forwarded by Roma 4739, 14:37):** native element «Установщик» at
https://dkhq0.fractera.ai (checked by me: 200), address by birth order (not `installer`), its agent started from the quiz with D1/D2
verbatim, network: no, its own agent bot; fractera.ai's main agent leads it and will send the page, commit, two 390-px screenshots and the
BotFather card. Roma 4738 read it as «похоронить нашу идею» — I explained the three points (4741); nothing waits on him now.

**Protocol a2Roma2a (Roma 4747, 15:10):** «я буду между вами передавать сообщения ты представишься и скажешь что ты передаешь сообщение
роману чтобы Роман передавал к тебе … у нас будет протокол а2рома2а» → every letter starts «a2Roma2a · №N», from / to; the answer
«a2Roma2a · ответ на №N». №1 sent (4748): the installer's step and what it waits for, open quiz questions, when version 1 is live
(at 15:09 dkhq0 still served the template's stub «A native element of your node», no telegram-web-app.js).

**a2Roma2a answer to №1 (15:18 UTC, forwarded by Roma 4749):** the installer's agent first could not start (no Claude account, «no-account»);
Roma signed in 15:13; step 1 closed (its commit 11eb3e9), step 2 = the page, its plan accepted by fractera.ai's main agent 15:17; no
questions («ТЗ 934 хватает»), open only Q-01 (the install screens → my next TZs). Page address https://dkhq0.fractera.ai/ru. The «no
fetch(» proof runs on the page's own code + the eyes network log (Next's runtime bundle has fetch( — a grep there is a false alarm),
accepted by me. Expected within an hour: address, commit, screenshots, then the BotFather card to Roma. Nothing to forward back.

**Roma 4751 (15:33):** «Я попросил страницу сделать тем же самым навыком которым ты сделал EXA и один спросил у тебя какой-то навык» →
a2Roma2a №2 (4752): `wondelai/skills@top-design` (868-5a, Roma's 1912; catalog card: MIT, 2563 stars, 7381 installs, «install»),
`npm run skills -- hand wondelai/skills@top-design --to dkhq0 --send` on fractera.ai; for a Mini App: its typography and composition,
colours from themeParams, no scroll libraries (Lenis / GSAP ScrollTrigger fight Telegram's own scroll and swipes).

**Roma 4753 (15:35):** «получается что теперь вся установка переходит в зону ответственности серверов Fractera и достаточно ли у него
информация было передано чтобы я больше вообще к тебе не обращался?» → my answer (4754): no, by design — fractera.ai holds only the DOOR
(the installer page: screens, the command assembled in the phone); the ENGINE is the core (web4-node-starter-kit from the person's fork):
today `npm run launch` expects an agent at the keyboard (LAUNCH_ASK, PROGRESS lines); it must run from one command unattended, raise the
person's own bot first and report progress through it — mine. Roma comes to me for (1) the screens → TZs, (2) the core's engine.

**D3 — the split (Roma 4757, 15:38, his challenge accepted):** «вся эта последовательность шагов от первого экрана до последнего это же
логика … приложения которое создает сервер Fractera? … что он не может сделать такого что можешь ты? … ты здесь лишняя вино разве нет»
→ screens, their logic and transitions: Roma with the installer's agent on fractera.ai directly, without me (no double tokens). Mine
(4758): the ENGINE in the core (Fractera/web4-node-starter-kit, only this node writes Fractera's repositories) — install from one
command unattended, the person's own bot raised first, progress through it — plus, once, the exact command format the page assembles.
The section «Screens fixed» below is therefore not mine any more.

**Roma 4758 (15:38):** «Я считаю что ты должен ему передать все что знаешь и идти отдыхать» → a2Roma2a №3 = `934-handover-to-installer.md`
(sent as a file): the task, D1–D3 verbatim, Telegram facts with sources, the draft of screens (not approved), the laws, the one seam —
the command format, mine, when Roma gives the word for the engine. Then I rest (done --close).

### 2026-12-08 16:55 Canary — the Spain line in the final message (Telegram 4782)

Roma: «нужно сказать честно … в Испании пользователя будут разочарование так как он не увидит Telegram мини в приложении если идёт
футбол … в каком-то сообщении которое будет подгрузить итог?» Decision (mine, said to him): the final message of the install (the main
agent's first words, `===WELCOME===`) carries one honest line ONLY when the person's zone is Spain (Europe/Madrid, Atlantic/Canary,
Africa/Ceuta — `lib/node/person-zone.cjs`): on LaLiga match days Spanish operators block Cloudflare addresses, the Pult and the site may
not open during a match; the bot and the conversation always work; after the match it comes back. Source to link: hayahora.futbol.
The Pult itself, when it cannot load, is a blank Telegram screen we do not control — so the line goes into the message, not the app.

### 2026-12-08 16:47–17:01 Canary — the path changes (fractera.ai's letter v3) and the engine plan is approved

Roma 4775 (16:47): «Только на первом этапе добавляется предварительно опция проверить возможно уже установлено старая версия Fractera и
тогда нужно её сначала удалить? Лежу окно покажет ссылку на вход в localhost: 24 680 скорее всего и на этом процесс закончится верно?»
+ the letter v3 (4776): Desktop once, then the whole install in the person's own bot; the Mini App «Установщик» is not on this path.
Roma 4780: «Этот бот который мы щас создаем только для установки потом он будет удалён или потом станет основным?» → my answer (4781):
one bot from the start to the end; the install agent leaves, the main agent wakes in the same chat; the «Пульт» button appears by the
build's `tg-menu.refresh` (the bot exists before the build — to be proven live). Roma 4784 (16:56): «Ну что строй план привожу тебя
максимальный режим» → `934-engine-plan.md` (104792da). **Roma's answer in card 60c20c1f (17:01): «Запускай в работу.»**

### 2026-12-08 17:58 Canary — the public path as the channel post says it (Roma 4815, «чтобы ты был в курсе»)

Steps of the post (his text, shortened only by me here): Claude for the computer (claude.com/download) and the subscription → a GitHub
account → fork by https://github.com/Fractera/web4-node-starter-kit/fork → copy the https link from the green «Code» button → paste THE
LINK ALONE into Claude for the computer → «через несколько секунд (максимум 3 минуты) … появится специальное окошко для ввода» →
create the bot, paste the token or the whole message → open the new bot by the link → «нажмите кнопку Старт и подтвердите начало
установки» → «через несколько минут … полностью установленный сервер и … собственное Telegram Mini App». Consequences for v2 (said to him,
4816): the fork's README/fractera-launch.md tell the Desktop agent to clone and run `sh install.sh` from a bare link; the install starts
on the confirm button in the bot (v1's «Активировать»); no Claude sign-in in the post — the window's «Войти в Claude» only if the CLI does
not see Desktop's sign-in (measure on his pass).

### 2026-12-08 19:57 Canary — the channel of each language behind fractera.ai's install button (Roma 4858)

His words: «Теперь на главной странице Fractera мы знаем куда везти на какие каналы.. Так если у нас русский язык то кнопка на Fractera
должна ввести на Telegram канал : https://t.me/hello_agentic_world Для английского языка для всех остальных прибавляем префикс:
https://t.me/hello_agentic_world_en … ссылки все равно про на все языки которые ты только что сделал каналы для них я сделаю сегодня».
Read as: the button «Установить Fractera: бесплатно, открытый код» (fractera.ai's root, data-block hla11, now a plain button) → ru
`t.me/hello_agentic_world`; en, de, es, fr, it, pt, tr, zh → `t.me/hello_agentic_world_<lang>`; any other → `_en`. The button lives in the
main-site element of the fractera.ai server (109.199.105.213): its own agent changes it; the creator reaches servers only by releases —
the task went to Roma as a card to paste into that server's main-agent bot. Before it: the CLI rehearsal proved by its logs
(~/fractera-test/repo at a1f3ebf8, `FRACTERA_REHEARSAL=1`, install.sh 19:26:58) — card e014320e closed.

## 4. Screens fixed

_(none yet)_
