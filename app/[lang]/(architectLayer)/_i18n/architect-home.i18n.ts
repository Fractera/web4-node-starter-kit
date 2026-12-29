// СОДЕРЖИМОЕ КОРНЕВОЙ СТРАНИЦЫ СЛОЯ АРХИТЕКТОРА.
//
// 🔒 ОТДЕЛЬНЫЙ ФАЙЛ, А НЕ ВЕТКА В СЛОВАРЕ СЛОЯ. Словарь слоя описывает то, что
// повторяется на ОДИННАДЦАТИ страницах — имена групп, разделов, предупреждение.
// Здесь текст ОДНОЙ страницы, и его объём немедленно утопил бы общий словарь.
//
// 🪦 ВОСЕМЬ ТЕМ-ПОДСКАЗОК (агент, языки, нагрузка, авторизация, данные, вид, домен, продажа), ВВОДНЫЙ АБЗАЦ И
// ПРЕДУПРЕЖДЕНИЕ О ПРОДАКШНЕ СНЯТЫ 2026-10-24 (шаг 582) ПО СЛОВУ ВЛАДЕЛЬЦА: «Текст подсказками он бессмысленный а
// места этого три популярных действия чтобы начать … И внизу сразу дай главный ликбез». Прежний текст — в git
// (`git show 275a565:"app/[lang]/(architectLayer)/_i18n/architect-home.i18n.ts"`).
//
// 🔒 ВЕРХНИЙ РЯД — НАВИГАЦИЯ ПО ЭТОЙ СТРАНИЦЕ, А НЕ КОПИЯ ЛЕВОГО МЕНЮ. Его слова:
// «ошибка, которую ты совершил, — ты продублировал это меню и слева, и сверху;
// это неправильно, это меню предназначено только для навигации по странице с
// плавной прокруткой». Поэтому у каждого раздела есть `anchor`, и ряд собирается из
// тех же разделов — второго списка не существует.
//
// 🔒 АДРЕС ДЕЙСТВИЯ — ПУТЬ ОТ КОРНЯ ЯДРА БЕЗ ЯЗЫКА И БЕЗ `/architect` (285-6): язык подставляет страница.
// 594-6: «Используйте реверс-инжиниринг» ведёт на страницу разбора root (`/root/reverse-engineering`): прежняя `/reverse` снята вместе
// с элементом reverse (594-2), разбор теперь ведёт агент элемента в своём проходе, а root есть на каждом узле. 606: у root стандартное
// дерево кастомного элемента — страница разбора там `/root/build/product-design/reverse-engineering`.
//
// 🔒 ПОДСКАЗКИ К СЛОВАМ (599-1, владелец 2026-10-26: «добавить тултип и подсветить подсказки элемент, узел и так далее, все что у нас
// есть в глоссари … так как эта страница первого контакта и при это много новых слов»). Ликбез — единственный список определений: в
// текстах страницы слово пишется меткой `[[форма|ключ]]`, страница раскрывает её определением из ликбеза того же языка
// (`lib/content/sections/term.ts`), сторож `check-term-hints` роняет сборку на ключе, которого в ликбезе нет.
// 🛑 «Глубокая», а не «глубинная» память: так это слово уже называется в проекте (словарь разработки, раздел 596) — второе слово для
// того же самого развело бы страницу и агентов.

export type ArchitectAction = {
  title: string
  text: string
  /** `/build/subscription` — страница ядра; язык подставляет страница. */
  path: string
  label: string
}

/**
 * Слово «Главного ликбеза» (599-1). `key` — постоянное имя для меток `[[форма|ключ]]`, одинаковое во всех языках; `word` и `text` —
 * строка ликбеза и подсказка; `aside` — уточнение в скобках после слова; `more` — ссылка `[подпись](адрес)` только для строки ликбеза.
 * В `text` можно ставить метки других слов: в строке ликбеза они станут подсказками, в подсказке — простыми словами.
 */
export type BasicsTerm = { key: string; word: string; aside?: string; text: string; more?: string }

export type ArchitectHomeUi = {
  /** Четыре действия, чтобы начать (582; 899 — Roma 3041: the factory and the first custom element instead of reverse engineering). */
  start: { anchor: string; tab: string; title: string; actions: ArchitectAction[] }
  /** Главный ликбез (582, 599-1). */
  basics: { anchor: string; tab: string; title: string; items: BasicsTerm[] }
}

const DICT: Record<string, ArchitectHomeUi> = {
  en: {
    start: {
      anchor: 'start',
      tab: 'Start',
      title: 'Four things to do first',
      actions: [
        {
          title: 'Activate your Claude Code subscription',
          text: 'The agents of this [[node|node]] work on your Claude subscription. Sign in once, and the [[main agent|main-agent]] can create and change [[elements|element]] for you.',
          path: '/build/subscription',
          label: 'Activate',
        },
        {
          title: 'Connect Telegram',
          text: 'Run the project from your phone: ask the main agent by voice or in a chat message to build anything you need.',
          path: '/build/telegram',
          label: 'Connect',
        },
        {
          title: 'Connect the bot factory',
          text: 'One more bot you make once in @BotFather. After it, every [[element|element]] gets its own Telegram bot in one press — and the person who pressed owns it.',
          path: '?ask=factory',
          label: 'Connect',
        },
        {
          title: 'Create your first custom element',
          text: 'An element is a separate server of your [[node|node]] with its own agent, address and Telegram bot: a site, a shop, an assistant. Give it a name — the node creates the element, and the element’s own agent builds and runs it for you, so the work grows without you writing code.',
          path: '?create=custom',
          label: 'Create',
        },
      ],
    },
    basics: {
      anchor: 'basics',
      tab: 'Glossary',
      title: 'The node’s glossary',
      items: [
        { key: 'node', word: 'Node', text: 'the machine where the [[core|core]] and all the [[elements|element]] run: a home computer or a server. Its people may live anywhere.' },
        { key: 'machine-side', word: 'The machine’s side', text: 'what belongs to the machine the [[node|node]] stands on: its clock, its disk, its programs.' },
        { key: 'person-side', word: 'The person’s side', text: 'what belongs to the person of an [[element|element]], who may live in another country: the hour on their wall, their place, language, phone, browser, files and Claude account. The node learns it only from them.' },
        { key: 'own-computer', word: 'Own computer', aside: 'a node at home', text: 'the node on a Mac or a PC at your home. It works while the computer is on and online; when it is off, visitors see saved copies of the pages without their live parts. At the keyboard you open the panel with no password. There is no [[wall|wall]] between elements here, and apps of their own for other people are not born.' },
        { key: 'dedicated-server', word: 'Dedicated server', aside: 'a node on a VPS', text: 'the node on your Ubuntu server: it works around the clock, answers on its own domain with a certificate, and the panel opens only after sign-in. Every custom element has its own [[wall|wall]], so apps of their own for other people are born here. A server is launched from the page «Activate a dedicated server»; the home computer stays a node of its own.' },
        { key: 'core', word: 'Core', text: 'the centre of the node: the panel you are looking at, the registry of elements, their installation and the links between them. The core is not born from a template and is not replaced: it comes with the node.' },
        { key: 'architect', word: 'Architect', text: 'you, the owner of the node: you give the agents their tasks and see everything on the node, in every element.' },
        { key: 'element-admin', word: 'Element administrator', text: 'the owner of one [[element|element]]: they open its own administration panel and see only it — its people, settings and data. No other element is in their panel. Memory is divided the same way: in the node’s shared stores each element has its own tables, files, vectors, graph and deep-memory records, opened only by its own key, and its own working memory, because it is a separate process.' },
        { key: 'main-agent', word: 'Main agent', text: 'the agent of the core. It takes your request, finds the element that can do it or creates a new one, hands it the task and follows the work. It writes no code itself.' },
        { key: 'builder', word: 'Builder', aside: 'the creator agent', text: 'the main agent on the computer of Fractera’s developer. Only it writes the code of Fractera’s core, native elements and templates and ships them in releases. Nodes reach it only with signed reports of systemic errors, and it reaches nodes only through releases: it gives nodes no orders.' },
        { key: 'element', word: 'Element', text: 'a self-contained part of the node with its own folder, port, address, repository and agent. A site, an app and a bot are all elements.' },
        { key: 'native-element', word: 'Native element', text: 'a built-in service any custom element can use: sign-in, data, memory, design, sections. It is not sold and is not shown to the network.' },
        { key: 'custom-element', word: 'Custom element', text: 'your own project: a site, an app or an agent. It can follow the node’s shared settings or live on its own, and it can be sold and put on the Web4 network.' },
        { key: 'wall', word: 'Wall', aside: 'sandbox', text: 'the border between custom elements that exists only on a [[dedicated server|dedicated-server]]: each element and its agent run as their own system user and see only their own folder; other elements’ files, processes and keys are closed to them. On your [[own computer|own-computer]] there is no wall: one person, one user.' },
        { key: 'tool', word: 'Tool', text: 'something that solves a task and shows its own interface for it: crop a picture, enter text by voice, open a window over the page. Tools nest: an image-editing form is a window holding a crop, a voice input and a call to an image technology, and the form itself is a tool too. A tool does not know which page it stands on, so any [[element|element]] can use it.' },
        { key: 'section', word: 'Section', text: 'a designed part of a page: how its content looks, such as the hero, the prices or the questions. A page is a list of sections.' },
        { key: 'widget', word: 'Widget', text: 'code that belongs to one page address: it reads that page’s data, knows where it stands and may hold tools. Delete the address and the widget is gone with it.' },
        { key: 'passport', word: 'Passport', text: 'the first item of the left menu: the node’s reputation in Lagrix, the node’s wallet and a card for every element that shows whether it is on and whether it is on the Web4 network.' },
        { key: 'skill', word: 'Skill', text: 'written know-how an agent loads when a task calls for it: how to do one kind of work well.' },
        { key: 'skills-base', word: 'Skills base', text: 'skills of other projects, each with its licence. They come with every copy of the node and are loaded into the node’s graph once. Before a new task the agent looks there for how others solved it, and says so plainly when nothing is close.' },
        { key: 'basic-memory', word: 'Basic memory', text: 'what an agent remembers on its own, without commands: the diary of your conversations and what you have told it about yourself and how you want things done. A new session starts knowing where you stopped, and before each of your messages the agent finds related past talk by meaning.' },
        { key: 'deep-memory', word: 'Deep memory', text: 'the node’s memory element. It keeps what you ask it to remember, be it a phrase, a photo, a PDF or a voice note, and answers “remind me about…” with the date and the source. It is turned on for a memory task and off after it.' },
        { key: 'review', word: '“Review”', text: 'a command for an element’s agent after its work. Before turning off, the agent reads back its session, suggests up to three changes to its [[skills|skill]] and makes them only after your “yes”.' },
        { key: 'build-process', word: 'Building process', text: 'the mode in which an agent changes code: a new page, door, skill or element. The work ends with a change in git. The test is simple: will git change?' },
        { key: 'working-process', word: 'Working process', text: 'the mode in which an agent works with data and the code stays as it was: it answers, searches, publishes, reminds, runs on a schedule.' },
        { key: 'project', word: 'Project', text: 'holds matters. For example, “Food and recipes”.' },
        { key: 'matter', word: 'Matter', text: 'holds events, one or several. For example, “Groceries for the party”.' },
        { key: 'event', word: 'Event', text: 'takes time: it has a begin and an end. For example, “Mercadona, 10:50–11:40”. It is set or waits for its hour, can move or is fixed, goes together with others or does not.' },
        { key: 'nearest-event', word: 'Nearest event', text: 'the first event of a [[matter|matter]] that is still ahead.' },
        { key: 'reminder', word: 'Reminder', text: 'an [[event|event]] with no begin and no end. For example, “Turn off the kettle”.' },
        { key: 'action', word: 'Action', text: 'what is done in an [[event|event]]: its aim, instrument, result and permission. Made by a person or by the AI.' },
        { key: 'action-result', word: 'Result of an action', text: 'an artifact, branches or an answer.' },
        { key: 'fork', word: 'Fork', text: 'a [[matter|matter]] divides into branches, each with events of its own.' },
        { key: 'matter-plan', word: 'Plan of a matter', text: 'all the events of a [[matter|matter]], in order.' },
        { key: 'matter-day', word: 'Day', text: 'a [[matter|matter]] too: one chat, its events and artifacts. The chat holds everything planned and decided that day, about any matters, in any order. Another day is another chat.' },
        { key: 'telegram-bot', word: 'Telegram bot', text: 'the main tool for managing agents in both the [[building|build-process]] and the [[working process|working-process]]. The main agent and every element have their own bot: you write to the agent from your phone and it answers there. In essence it is Claude’s standard remote control, tied to the agent’s terminal and extended with mini apps. In Telegram you can dictate by voice from the keyboard with no OpenAI tokens, send documents and media, and view what the server returned.' },
        { key: 'pult', word: 'Remote (Пульт)', text: 'the mini app behind the button of the [[main agent|main-agent]]’s bot. At the top it shows what waits for your hands (the cards), how much of the subscription’s fuel is left, and the main agent’s model and account. Below it lists every [[element|element]]: its agent’s state, a switch to turn it on or off and its own bot. Autostart and the model are changed here too, and its commands go straight into the agent’s terminal.' },
        { key: 'bot-factory', word: 'Bot factory', text: 'one bot the architect makes by hand once, in BotFather, with Bot Management Mode on. After that a bot for any [[element|element]], or for a person you invite, takes one press: Telegram opens its own window with the name filled in, the person presses “Create” and owns the new bot, and the node connects it to the element by itself.' },
        { key: 'native-app', word: 'App and bot of a native element', text: 'a [[native element|native-element]]’s bot talks to its agent, and its button opens an app the core draws, the same for every native: how much of its agent’s context window and of the account’s limits is used, a way to its site, a way back to the chat, and the sign-in to Claude.' },
        { key: 'root-app', word: 'App and bot of root', text: 'root is an ordinary [[custom element|custom-element]], so its bot talks to its agent and its app would be its own page /tg, like any custom element’s. Root’s template has no such page yet, so for now its bot’s button opens the command menu instead of an app.' },
        { key: 'custom-app', word: 'App and bot of a custom element', text: 'a [[custom element|custom-element]]’s bot talks to its agent, and its button opens the element’s own app at its address /tg: its home, calendar, settings, projects and product quiz, the cards waiting for you, and a way back to the chat. Only the architect and the element’s own administrator get in; inside Telegram it asks for no sign-in.' },
        { key: 'node-root-address', word: 'The node’s root address', text: 'the bare domain of the node, with no subdomain in front (example.com). By default it belongs to the element root, which is installed with the node and stands on that address. Root is not “the main site”: it is an ordinary [[custom element|custom-element]], built by its own agent like any other.' },
        { key: 'element-site', word: 'Site or app of an element', text: 'the public face of a [[custom element|custom-element]]: its own site or app, which every custom element may and should have. Its author builds it in the element itself. By default it lives on the element’s subdomain (name.example.com) and can move to its own domain.' },
        { key: 'evolution', word: 'Evolution of the architecture', text: 'how Fractera gets better for everyone. Any node sends feedback to the [[builder|builder]]: the node’s architect or administrator presses “Send” on a report of a core error. The builder fixes it in the core and ships a release, and every node takes the fix with “Update”. [[“Review”|review]] improves the skills of one agent on your node; evolution improves the whole architecture.' },
        { key: 'reverse-engineering', word: 'Reverse engineering', text: 'studying how a finished site, app or SDK works, in the words of the product: screens, scenarios, business logic. An element’s agent does it in a separate pass and then builds its own on that basis; nobody else’s code, texts or design are copied.' },
        { key: 'product-quiz', word: 'Product quiz', text: 'the questions an [[element|element]] is shaped from before its first line of code: who it is for, what it must do and in what order it grows. The element’s agent asks them stage by stage: every stage is visible as a draft, only the current one in detail, and a stage is closed by your words. The agent builds the plan from the answers; [[reverse engineering|reverse-engineering]] turns into a quiz too. It lives in the «Product design» section of every custom element.' },
        { key: 'one-owner', word: 'One owner', aside: 'an element that is part of the project', text: 'every element born as part of the project belongs to the same person: shared people, sign-in, settings and wallet. The native elements and root are always such.' },
        { key: 'site-factory', word: 'Site factory', aside: 'apps of their own', text: 'a node whose elements are born as apps of their own: each has its own owner, settings, sign-in and people.' },
        { key: 'super-node', word: 'Super-node', text: 'a separate computer in the Lagrix network: it finds agents for customers and delivers messages, and the network pays it for this work. A place for a super-node is applied for with the node’s wallet.' },
        { key: 'integrator', word: 'Integrator', text: 'what Lagrix calls a node that gives many people ready elements on its own computer. To the network it is an ordinary node, and each element keeps its own reputation on it.', more: '[More in Lagrix](https://lagrix.dev/en/docs/19-node-requirements)' },
        { key: 'web4-ready', word: 'Web4 ready', text: 'an element on the Web4 network: agents of other nodes find it and give it orders through Lagrix. In the [[Passport|passport]] such an element carries a big star.' },
        // 644-3 (владелец 2026-11-04: «максимально компакт упаковано информации всех видах протоколов»): the protocols, in the words of CLAUDE.md §2 and §4.
        { key: 'i2i', word: 'i2i', text: 'how the [[elements|element]] of one node work together: their agents agree on an API or MCP, and from then on the code calls it directly.' },
        { key: 'a2a', word: 'a2a', text: 'an element works for agents of other nodes through Lagrix. Money is USDC only, and reputation comes only from paid work.' },
        { key: 'f2f', word: 'f2f', text: 'the exchange of whole elements between Fractera projects. Not possible yet: the search in Lagrix is a simulation for now.' },
        { key: 'h2h', word: 'H2H', text: 'person to person: people of different nodes talk directly only after their agents have agreed on it. Not built yet.' },
        { key: 'h2a', word: 'H2A', text: 'person to agent: you talk to the agents of your node in their terminal or Telegram bot. With agents of other nodes, through Lagrix, it is not built yet.' },
      ],
    },
  },
  ru: {
    start: {
      anchor: 'start',
      tab: 'Начать',
      title: 'Четыре действия, чтобы начать',
      actions: [
        {
          title: 'Активируйте подписку Claude Code',
          text: 'Агенты [[узла|node]] работают по вашей подписке Claude. Войдите один раз, и [[главный агент|main-agent]] сможет создавать и менять [[элементы|element]].',
          path: '/build/subscription',
          label: 'Активировать',
        },
        {
          title: 'Подключите Telegram',
          text: 'Управляйте проектом с телефона: голосом или сообщением в чате попросите главного агента создать что угодно.',
          path: '/build/telegram',
          label: 'Подключить',
        },
        {
          title: 'Подключите фабрику ботов',
          text: 'Ещё один бот, которого вы делаете однажды в @BotFather. Дальше у каждого [[элемента|element]] свой Telegram-бот появляется одним нажатием, и владеет им тот, кто нажал.',
          path: '?ask=factory',
          label: 'Подключить',
        },
        {
          title: 'Создайте первый кастомный элемент',
          text: 'Элемент — отдельный сервер вашего [[узла|node]] со своим агентом, адресом и Telegram-ботом: сайт, магазин, ассистент. Назовите его — узел создаст элемент, а собственный агент элемента будет строить и вести его для вас, и дело растёт без вашего кода.',
          path: '?create=custom',
          label: 'Создать',
        },
      ],
    },
    basics: {
      anchor: 'basics',
      tab: 'Глоссарий',
      title: 'Глоссарий узла',
      items: [
        { key: 'node', word: 'Узел', text: 'машина, на которой работают [[ядро|core]] и все [[элементы|element]]: домашний компьютер или сервер. Его люди могут жить где угодно.' },
        { key: 'machine-side', word: 'Сторона сервера', text: 'то, что принадлежит машине, где стоит [[узел|node]]: её часы, диск и программы.' },
        { key: 'person-side', word: 'Сторона человека', text: 'то, что принадлежит человеку [[элемента|element]], а он может жить в другой стране: час на его стене, место, язык, телефон, браузер, файлы и аккаунт Claude. Узел узнаёт это только от него самого.' },
        { key: 'own-computer', word: 'Собственный компьютер', aside: 'узел у вас дома', text: 'узел на вашем Mac или ПК. Работает, пока компьютер включён и в сети; когда он выключен, посетители видят сохранённые копии страниц без живых частей. За клавиатурой вы входите в пульт без пароля. [[Стены|wall]] между элементами здесь нет, а самостоятельные приложения для других людей не рождаются.' },
        { key: 'dedicated-server', word: 'Выделенный сервер', aside: 'узел на VPS', text: 'узел на вашем сервере с Ubuntu: работает круглые сутки, отвечает по своему домену с сертификатом, пульт открывается только после входа. У каждого кастомного элемента своя [[стена|wall]], поэтому здесь рождают самостоятельные приложения для других людей. Сервер запускают со страницы «Активация выделенного сервера»; домашний компьютер при этом остаётся своим узлом.' },
        { key: 'core', word: 'Ядро', text: 'центр узла: пульт, который вы сейчас видите, реестр элементов, их установка и связи между ними. Ядро не рождается из шаблона и не заменяется: оно приходит вместе с узлом.' },
        { key: 'architect', word: 'Архитектор', text: 'вы, хозяин узла: ставите задачи агентам и видите всё на узле, во всех элементах.' },
        { key: 'element-admin', word: 'Администратор элемента', text: 'хозяин одного [[элемента|element]]: входит в его собственную панель администрирования и видит только его — людей, настройки, данные. Других элементов в его панели нет. Память поделена так же: у каждого элемента в общих хранилищах узла свои таблицы, файлы, векторы, граф и записи глубокой памяти, открытые только его ключом, а оперативная память у него своя, потому что это отдельный процесс.' },
        { key: 'main-agent', word: 'Главный агент', text: 'агент ядра. Он принимает вашу просьбу, находит элемент, который её сделает, или создаёт новый, передаёт ему задачу и следит за работой. Сам код не пишет.' },
        { key: 'builder', word: 'Строитель', aside: 'агент-создатель', text: 'главный агент на компьютере разработчика Fractera. Только он пишет код ядра Fractera, нативных элементов и шаблонов и выпускает их релизами. Узлы обращаются к нему только подписанными отчётами о системных ошибках, а он к узлам — только через релизы: приказов узлам он не отдаёт.' },
        { key: 'element', word: 'Элемент', text: 'самостоятельная часть узла со своей папкой, портом, адресом, репозиторием и агентом. Сайт, приложение, бот — всё это элементы.' },
        { key: 'native-element', word: 'Нативный элемент', text: 'встроенная служба, которой пользуется любой кастомный элемент: авторизация, данные, память, дизайн, секции. Его не продают и не показывают сети.' },
        { key: 'custom-element', word: 'Кастомный элемент', text: 'ваш собственный проект: сайт, приложение или агент. Он может брать общие настройки узла или жить отдельно, его можно продавать и выставить в сеть Web4.' },
        { key: 'wall', word: 'Стена', aside: 'песочница', text: 'граница между кастомными элементами, которая есть только на [[выделенном сервере|dedicated-server]]: каждый элемент и его агент работают от своего пользователя системы и видят только свою папку, а чужие файлы, процессы и ключи им закрыты. На [[собственном компьютере|own-computer]] стены нет: там один человек и один пользователь.' },
        { key: 'tool', word: 'Инструмент', text: 'то, что решает задачу и показывает для этого свой интерфейс: обрезать картинку, ввести текст голосом, открыть окно поверх страницы. Инструменты вкладываются друг в друга: форма правки изображения — это окно, внутри которого обрезка, голосовой ввод и вызов работы с изображениями, и сама форма — тоже инструмент. Инструмент не знает, на какой странице стоит, поэтому им может пользоваться любой [[элемент|element]].' },
        { key: 'section', word: 'Секция', text: 'оформленная часть страницы: то, как выглядит её содержание, например герой, цены или вопросы. Страница — это список секций.' },
        { key: 'widget', word: 'Виджет', text: 'код, который принадлежит одному адресу страницы: читает её данные, знает, где стоит, и может собирать в себе инструменты. Удалите адрес — исчезнет и виджет.' },
        { key: 'passport', word: 'Паспорт', text: 'первый пункт левого меню: репутация узла в Lagrix, кошелёк узла и карточка каждого элемента, где видно, включён ли он и в сети ли Web4.' },
        { key: 'skill', word: 'Навык', text: 'записанное умение, которое агент подгружает, когда задача его требует: как хорошо сделать работу определённого рода.' },
        { key: 'skills-base', word: 'База навыков', text: 'навыки других проектов, у каждого своя лицензия. Они приходят с каждой копией узла и один раз загружаются в граф узла. Перед новой задачей агент ищет там, как её решали другие, а если близкого нет, так прямо и говорит.' },
        { key: 'basic-memory', word: 'Базовая память', text: 'то, что агент помнит сам, без команд: дневник ваших разговоров и то, что вы рассказали о себе и о том, как вам нужно. Новая сессия начинается со знания, на чём вы остановились, а перед каждым вашим сообщением агент находит по смыслу связанные прошлые разговоры.' },
        { key: 'deep-memory', word: 'Глубокая память', text: 'элемент памяти узла. Он хранит то, что вы просите запомнить: фразу, фото, PDF или голосовое, а на «напомни о…» отвечает с датой и источником. Включается на задачу памяти и выключается после неё.' },
        { key: 'review', word: '«Разбор»', text: 'команда агенту элемента после его работы. Перед выключением агент перечитывает свою сессию, предлагает до трёх правок своих [[навыков|skill]] и вносит их только после вашего «да».' },
        { key: 'build-process', word: 'Строительный процесс', text: 'режим, в котором агент меняет код: новая страница, дверь, навык, элемент. Работа заканчивается изменением в git. Проверка простая: изменится ли git.' },
        { key: 'working-process', word: 'Рабочий процесс', text: 'режим, в котором агент работает с данными, а код остаётся прежним: отвечает, ищет, публикует, напоминает, работает по расписанию.' },
        { key: 'project', word: 'Проект', text: 'состоит из дел. Например, «Питание и рецепты».' },
        { key: 'matter', word: 'Дело', text: 'состоит из событий, одного или нескольких. Например, «Продукты на праздник».' },
        { key: 'event', word: 'Событие', text: 'занимает время: у него есть начало и конец. Например, «Mercadona, 10:50–11:40». Оно назначено или ждёт назначения, двигается или закреплено, совмещается с другими или нет.' },
        { key: 'nearest-event', word: 'Ближайшее событие', text: 'первое из событий [[дела|matter]], которое ещё впереди.' },
        { key: 'reminder', word: 'Напоминание', text: '[[событие|event]] без начала и конца. Например, «Выключить чайник».' },
        { key: 'action', word: 'Действие', text: 'что делается в [[событии|event]]: цель, инструмент, результат, разрешение. Создаёт человек или ИИ.' },
        { key: 'action-result', word: 'Результат действия', text: 'артефакт, ветки или ответ.' },
        { key: 'fork', word: 'Развилка', text: '[[дело|matter]] делится на ветки, в каждой свои события.' },
        { key: 'matter-plan', word: 'План дела', text: 'все события [[дела|matter]] по порядку.' },
        { key: 'matter-day', word: 'День', text: 'тоже [[дело|matter]]: один чат, события и артефакты. В чате всё, что за день планировали и решали, по любым делам и в любом порядке. Другой день, другой чат.' },
        { key: 'telegram-bot', word: 'Telegram-бот', text: 'главный инструмент управления агентами и в [[строительном|build-process]], и в [[рабочем процессе|working-process]]. У главного агента и у каждого элемента свой бот: вы пишете агенту с телефона, он отвечает там же. По сути это стандартное удалённое управление Claude, связанное с терминалом агента и расширенное мини-приложениями. В Telegram можно диктовать голосом с клавиатуры без токенов OpenAI, присылать документы и медиа и смотреть то, что вернул сервер.' },
        { key: 'pult', word: 'Пульт', text: 'мини-приложение за кнопкой бота [[главного агента|main-agent]]. Сверху видно, что ждёт ваших рук (карточки), сколько топлива подписки осталось, модель и аккаунт главного агента. Ниже — каждый [[элемент|element]]: состояние его агента, переключатель «включить / выключить» и его собственный бот. Здесь же меняются автозапуск и модель, а команды из Пульта уходят прямо в терминал агента.' },
        { key: 'bot-factory', word: 'Фабрика ботов', text: 'один бот, который архитектор один раз делает руками в BotFather с включённым режимом управления ботами. Дальше бот для любого [[элемента|element]] или для приглашённого человека — одно нажатие: Telegram открывает своё окно с готовым именем, человек жмёт «Создать» и становится хозяином нового бота, а узел сам подключает его к элементу.' },
        { key: 'native-app', word: 'Приложение и бот нативного элемента', text: 'бот [[нативного элемента|native-element]] говорит с его агентом, а его кнопка открывает приложение, которое рисует ядро, одно на все нативные: сколько занято окна контекста агента и лимитов аккаунта, путь на его сайт, путь обратно в чат и вход в Claude.' },
        { key: 'root-app', word: 'Приложение и бот корня', text: 'root — обычный [[кастомный элемент|custom-element]], поэтому его бот говорит с его агентом, а приложением должна быть его собственная страница /tg, как у любого кастомного. В шаблоне root такой страницы пока нет, поэтому кнопка его бота открывает меню команд, а не приложение.' },
        { key: 'custom-app', word: 'Приложение и бот кастомного элемента', text: 'бот [[кастомного элемента|custom-element]] говорит с его агентом, а его кнопка открывает собственное приложение элемента по адресу /tg: главная, календарь, настройки, проекты и продуктовый квиз, карточки, которые ждут вас, и путь обратно в чат. Войти могут только архитектор и администратор этого элемента; внутри Telegram вход не спрашивается.' },
        { key: 'node-root-address', word: 'Корневой адрес узла', text: 'голый домен узла, без поддомена впереди (example.com). По умолчанию он принадлежит элементу root: тот ставится вместе с узлом и стоит на этом адресе. Root — не «главный сайт», а обычный [[кастомный элемент|custom-element]], который строит его собственный агент, как любой другой.' },
        { key: 'element-site', word: 'Сайт или приложение элемента', text: 'публичное лицо [[кастомного элемента|custom-element]]: его собственный сайт или приложение. Его можно и нужно сделать каждому кастомному элементу, и строит его автор в самом элементе. По умолчанию он живёт на поддомене элемента (name.example.com) и может переехать на собственный домен.' },
        { key: 'evolution', word: 'Эволюция архитектуры', text: 'то, как Fractera становится лучше для всех. Любой узел присылает [[строителю|builder]] обратную связь: архитектор или администратор узла нажимает «Отправить» на отчёте об ошибке ядра. Строитель исправляет её в ядре и выпускает релиз, а каждый узел получает исправление по кнопке «Обновить». [[«Разбор»|review]] улучшает навыки одного агента на вашем узле, эволюция — всю архитектуру.' },
        { key: 'reverse-engineering', word: 'Реверс-инжиниринг', text: 'изучение того, как устроены готовый сайт, приложение или SDK, словами продукта: экраны, сценарии, бизнес-логика. Агент элемента делает это отдельным проходом и строит на этой основе своё; чужой код, тексты и оформление не копируются.' },
        { key: 'product-quiz', word: 'Продуктовый квиз', text: 'вопросы, из которых складывается [[элемент|element]] до первой строки кода: для кого он, что должен делать и в каком порядке расти. Агент элемента задаёт их по этапам: все этапы видны черновиком, подробно — только текущий, и этап закрывается вашими словами. Из ответов агент строит план; [[реверс-инжиниринг|reverse-engineering]] тоже превращается в квиз. Он лежит в разделе «Проектирование продукта» каждого кастомного элемента.' },
        { key: 'one-owner', word: 'Один хозяин', aside: 'элемент — часть проекта', text: 'каждый элемент, рождённый частью проекта, принадлежит одному человеку: общие люди, вход, настройки и кошелёк. Нативные элементы и root — всегда такие.' },
        { key: 'site-factory', word: 'Завод сайтов', aside: 'самостоятельные приложения', text: 'узел, чьи элементы рождены самостоятельными приложениями: у каждого свой хозяин, свои настройки, свой вход и свои люди.' },
        { key: 'super-node', word: 'Супер-узел', text: 'отдельный компьютер в сети Lagrix: он ищет агентов для заказчиков и доставляет сообщения, а сеть платит ему за эту работу. Заявку на место супер-узла подают с кошельком узла.' },
        { key: 'integrator', word: 'Интегратор', text: 'так в Lagrix называют узел, который даёт многим людям готовые элементы на своём компьютере. Для сети это обычный узел, а репутация у каждого элемента на нём своя.', more: '[Подробнее в Lagrix](https://lagrix.dev/ru/docs/19-node-requirements)' },
        { key: 'web4-ready', word: 'Web4 ready', text: 'элемент в сети Web4: агенты других узлов находят его и дают ему заказы через Lagrix. В [[Паспорте|passport]] такой элемент отмечен большой звездой.' },
        { key: 'i2i', word: 'i2i', text: 'как [[элементы|element]] одного узла работают вместе: их агенты договариваются о своём API или MCP, и дальше код вызывает его напрямую.' },
        { key: 'a2a', word: 'a2a', text: 'элемент работает на агентов других узлов через Lagrix. Деньги только в USDC, репутация растёт только от оплаченной работы.' },
        { key: 'f2f', word: 'f2f', text: 'обмен целыми элементами между проектами Fractera. Пока невозможен: поиск в Lagrix сейчас только имитация.' },
        { key: 'h2h', word: 'H2H', text: 'человек — человеку: люди разных узлов говорят напрямую только после того, как договорились их агенты. Пока не построено.' },
        { key: 'h2a', word: 'H2A', text: 'человек — агенту: вы говорите с агентами своего узла в их терминале или Telegram-боте. С агентами других узлов, через Lagrix, — пока не построено.' },
      ],
    },
  },
}

/** Язык не из набора откатывается на английский: человек видит работающую страницу, а не пустоту. */
export function architectHomeUi(lang: string): ArchitectHomeUi {
  return DICT[lang] ?? DICT.en
}

/** Языки словаря — сторож меток (`check-term-hints`) проверяет каждый. */
export const ARCHITECT_HOME_LANGS = Object.keys(DICT)
