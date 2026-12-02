# 894 — PLAN: an invitation (link + QR) → the person makes themself the element's admin → their own bot in one press

Written 2026-12-02 ~17:20 at effort max. Status: **waits Roma's yes** (nothing of it is code yet). Intake with his words and the
Telegram facts: `894-a-bot-in-one-press-managed-bots.md` (2912–2924). Mockups: `logs/894-mock/*.png` (outside git, sent to Telegram).

## 1. His shape, hop by hop (Roma 2922 + 2924, said back — build exactly this)

1. Beforehand the architect creates elements «впрок» (e.g. «Редиска»); each is born with its admin role and its two cards (admin, bot).
2. In a café, on the SERVER: «у меня есть элемент Редиска, он свободен, хочу пригласить пользователя» — to the main agent in Telegram.
3. The main agent: «открой мини-приложение по этой кнопке» — the node's message with «📲 Открыть» opens the Pult on that element's card.
4. Inside: a QR and «Поделиться ссылкой». One element = one QR = one admin; printable on a brochure («у каждого свой»).
5. The friend scans with their phone → a welcome → invents a login and a password, or better Google.
6. They read «вы — администратор элемента «Редиска» в Fractera», are offered to copy a link so as not to lose it.
7. «Получить Telegram-бота» → one press → the bot is on their phone. Seconds, not minutes.
8. English is the base in every case; Russian is there because the node's config has it.

## 2. Decisions (mine, one line why each — his word changes any of them)

- **The bot comes by a LINK** `https://t.me/newbot/<factory>/<name>_bot?name=<Name>` — Telegram's own window, pre-filled; the friend
  presses «Создать». Primary source read 17:06 (intake, corrected). No @BotFather, no token, no copy-paste for the friend.
- **«Фабрика ботов» — one bot per node, made by hand ONCE** by the architect (this Mac; each server its own). The node switches its
  management on itself (`setMySettings can_manage_bots`) and reads it with no model — the main bot can't: the Claude plugin reads it.
- **The node reads the factory only while someone waits** (the landing, the bot card's window, the Pult's load): `getUpdates` for
  `managed_bot`, no resident process, no webhook, no timer — works on this Mac and on a server alike.
- **The friend OWNS the bot** (Telegram: the creator owns it); the node holds its token; access restricted to the owner + the architect
  (`setManagedBotAccessSettings`), the element's channel admits both (the creator's id comes in the update — no pairing code).
- **One element = one live invitation.** It burns on first use, a printed QR never dies by a timer, «Выпустить новую» kills the old one.
- **The link is `https://architect.<domain>/join#<code>`** — the code after `#` never reaches a server log or a Referer; the page drops
  it from the address bar at once. Works only on an own domain (a temporary address says why and shows no QR).
- **The landing is ONE page of the core for every element** (like the Pult: plain HTML + JS, loads in a blink on café mobile data, en +
  ru, noindex) — not a page copied into 980 elements, no template release for it. The link «чтобы не потерять» = the element's own
  address (their site, with their admin menu).
- **The password is typed only on the sign-in element's own form** (law, skill `use-auth-providers`): «Продолжить» goes there (its
  82 languages, Google when the node has Google keys) and comes back; the return makes them the admin automatically.
- **The architect is refused on the landing** (signed in as the architect → «это приглашение для другого человека»), the code stays.
- **Not in 894:** the language chosen at an element's birth (82 languages) — its own step 895 after this; Google keys — the architect's
  act at any time on the existing screen «Вход через Google»; the server's main bot made by the factory (798's idea) — later.
- Skills catalog checked (`skills_find`, 3 phrasings): nothing does this; one idea taken from `telegram-bot-builder` (★49k, MIT) —
  dedupe a repeated update (here by the made bot's id).

## 3. What exists (paths that open)

- The admin role and its grant: `lib/web4-items/element-admin-role.cjs` (elementAdmin001…980 in the registry), `lib/auth/element-admin.ts`
  `grantElementAdmin({email, role, element})` (an existing account keeps its password; the element's own people for an own app, 803-2).
- The birth's cards: `lib/node/element-admin-ask.cjs` `askElementAdmin` (window: e-mail + password or «Пропустить») and `askElementBot`
  (893-10, NOT BUILT: 85300d8f, prebuild `logs/893d-prebuild.log` RC=0) — `check bot:<id>` closes when the bot has a token and a chat.
- An element's bot: `_agent-kit/server/telegram.cjs` (`saveToken`, `activationLink`, the idle reader that admits `/start <nonce>`, the
  menu's Mini App button, the «no Claude account» words), the Pult's door half `lib/node/tg-app/bot-door.ts`, the window `bot-setup.cjs`.
- The Pult: `lib/node/tg-app/page.cjs` (+ `page-window.cjs` — a card is a window, `watch()` polls while it is open), the door
  `app/api/node/tg-app/route.ts`; the card's message with «📲 Открыть» — `lib/node/person-asks-telegram.cjs` (web_app button).
- Sign-in: `lib/auth/sign-in-link.cjs` `signInLink(auth, back, role)`, `lib/auth/get-session.ts` (the cookie → the sign-in's
  `/api/session`, domain-wide), Google screen `/ru/auth/workflow/providers/google` (keys only).
- The element admin's agent pages for a non-architect (834, 0b01a1f5): subscription, terminal, Telegram, environment.
- The proxy: `proxy/common.ts` `PUBLIC_API_PREFIXES` (the Pult and secret-entry are public doors standing on their own proof).
- The architect's notice into the main chat: the notice door (`/api/node/notice`, no model).

## 4. Limits it must not break

- The password only on the sign-in element's form; never in a core page, a chat, an agent or a log (`use-auth-providers` §4).
- The node's composition and ports never given out: the landing shows only the node's name and the element's name.
- A token never leaves the node, never answered, never logged (the last 4 only); `data/node/*` 0600, outside git.
- The core's pages are architect pages (`ARCHITECT_PAGE`); the landing is a public door page — named in the proxy, curl-checked live
  before shipping (memory: next.config redirects run before proxy.ts).
- No behaviour nobody ordered: no poller, no webhook, no timer — reads only while a person waits.
- An element's code is not touched (the core's settings deny `WEB4-ITEMS/**`); every new text — English source + Russian.
- Every container `data-block`; plain-JS windows are `@local` like `bot-setup.cjs` (no React there).

## 5. Substeps — each ends with something Roma can SEE

| # | Result to show | Where |
|---|---|---|
| 894-1 | «Рома 2» gets its bot by ONE press in its bot card (the factory proven live — fail fast) | core |
| 894-2 | A scan of the element's QR makes a person its admin (QR → landing → sign-in → «вы администратор») | core |
| 894-3 | That person gets the element's bot by one press — they own it, the bot answers them | core |
| 894-4 | «хочу пригласить друга в Редиску» to the main bot → one answer with «📲 Открыть» → the QR | core skills + templates |
| 894-5 | The café rehearsal on the server, timed | server |

Builds: **A** after 894-1 (the riskiest outside fact first, and «Рома 2» stops waiting for its bot); **B** after 894-2..4 (with 893-10
inside A). Releases custom v0.3.259 / native v0.1.96 (893-10's `ask-core` rule) ride B by his «Выполнить». Then the server update.

### 894-1 — the node's bot factory; an element's bot in one press
- **Built:** `lib/node/bot-factory.cjs` — `save(token)` (getMe → `setMySettings can_manage_bots` → getMe shows `can_manage_bots` true,
  else nothing written; description en + ru), `state()`, `link(element, {by, account})` (a pending record, a free `<name>_<4>_bot`),
  `drain()` (one at a time: `managed_bot` → match by the suggested name, else the only waiting ≤ 30 min, else a notice «бот без
  элемента» → `getManagedBotToken` → `saveToken` → admit the creator + the architect → restrict access → the creator's language → the
  element's reader and Mini App button → the architect's notice). The card «Фабрика ботов узла» (`check factory`; its window = 839's
  steps for this one bot by hand); the bot card's window gets «Создать бота одним нажатием» on top, the hand road folded below.
- **Done:** Roma presses once in «Рома 2»'s card, «Создать» in Telegram, the card closes by itself and the bot answers him.
- **Proof:** wire — getMe of the made bot by its stored token; `getManagedBotAccessSettings` restricted; Roma's id in its
  `access.json`. Negative — a token that cannot manage (or not a bot) → refused, `data/node/bot-factory.json` mtime unchanged; the same
  update twice → connected once. Eye — Roma's phone (Telegram's window, the greeting), the Pult without the card.
- **Rests on:** 893-10 (in build A). **Not in it:** invitations, the landing. **Parts:** the factory window `@local` (Pult); none new.

### 894-2 — one element, one invitation; the scan makes the person its admin
- **Built:** `lib/node/invites.cjs` (issue · reissue · get · burn under a lock · list free; `data/node/invites.json` 0600); QR by `uqr`
  (MIT, 0 deps, 79 KB) as SVG + a print sheet (big QR, the element's name, «Scan to become the admin» / «Сканируйте…»); the admin
  card's window: the ticket first (QR · «Поделиться» · «Скопировать» · «Скачать для печати» · status · «Выпустить новую»), the old
  e-mail form and «Пропустить» folded below. The landing: `lib/node/join/page.cjs` + the door `app/api/node/join/route.ts` (GET the
  page; POST `state` | `redeem`; the session by cookie; the architect refused; `grantElementAdmin` → burn → the card closes → the notice
  «Редиска: администратор — <e-mail>»; same-origin check, a small rate limit). The proxy names `/join` and `/api/node/join`.
- **Done:** on throughsongs.com a phone scans the QR, signs up on the sign-in form and reads «Вы — администратор «X»».
- **Proof:** wire — the account's roles hold the element's role; the invitation is «used» with the e-mail; a door test with a stubbed
  sign-in: grant once, burn once. Negative — the same QR again → «уже использовано», no second grant; the architect → refused, the
  code still open; a reissued link → «ссылка заменена». Eye — eyes at 390 px of every signed-out state on the live domain; Roma's
  phone (or a friend's) for the signed-in path.
- **Not in it:** the bot; Google keys. **Parts:** the ticket window and the landing — `@local` (plain JS, one owner each).

### 894-3 — the friend's own bot from the landing
- **Built:** after «вы администратор» — «Получить Telegram-бота» (`link(element, {by:'admin', account})`); the page waits (every
  2.5 s, ≤ 10 min, only while open) → «Бот готов: @…» → «Открыть бота». An element that already has a bot: «Открыть бота» (admission by
  its link), the admin added to its access. The element bot's «no Claude account» words for a non-architect: their subscription page
  (834), never «пишите в главный бот». The architect's notice «🤖 Редиска: бот @… — владелец <имя>».
- **Done:** a person who is not the architect, from their own phone, gets the bot by one press + «Создать», and it answers them.
- **Proof:** wire — the update's creator ≠ the architect; access restricted with the architect added; both in `access.json`. Negative —
  a third account writes to the bot → no answer. Eye — the friend's screen: the window, the greeting; Roma's notice.

### 894-4 — the main agent's road and the words
- **Built:** `npm run invite -- <element>` (puts or re-announces the admin card → the message with «📲 Открыть») and `-- --list`
  (free elements: no redeemed invitation, no admin set); the skill `integrator` (+ `create-element`: a birth's admin card IS an
  invitation now); the template `ask-core` rule of 893-10 in releases v0.3.259 / v0.1.96.
- **Done:** his words in Telegram → one answer + the button → the QR. **Proof:** his screenshot; negative — «пригласи во «Вход»» → «у
  нативного элемента своего администратора нет» (`no-admin-role`).

### 894-5 — the server: the café rehearsal
- `before-a-build` weighed; his «Обновить сборку ядра» after my «Проверить снова»; the server's factory bot (his one act, its card);
  a pre-created element → QR from his phone → a friend's phone → admin → bot; the friend's time measured (goal: under a minute).

- Roma 3016 (22:14, verbatim): «мне нужна абсолютно гарантия что пользователь который ставит новый сервер сможем настроить эту фабрику
  себе. Об этом должны при необходимости рассказывать стартовый водный инструкции … нужно ли вносить изменения в навыки инструкции или что-
  то ещё» → my answer 3017: the road is found at the point of need (the bot card → the factory card); no wall obstacle seen in code; the
  guarantee is this rehearsal. Added here: (a) the skill `dedicated-server` and the server's welcome name the factory in one line;
  (b) the launch's bot step offers the factory too (the server's main bot cannot be the factory — the plugin drops `managed_bot`).
- Release: `logs/894-release-1310.sh` (--check OK 22:20, core 406fdb2c); the classifier refused MY run — Roma's card 6b3444ff «Выполнить»
  (Pult blocked by the domain block) or his explicit word.

### 894-6 — the factory at a node's birth (PROPOSED 3019, waits Roma's «да»)
- Roma 3018 (22:16, verbatim): «я именно про установку нового сервера с нуля когда человек делает for к репозиторий или когда он из нашего
  репозитория поднимает сервер … есть ли там у нас требования для архитектуры показать это тревожное окно в котором пользователь обязан
  создать фабрику?» → checked: NO (fresh-project.mjs step 1-4 and the server launch's bot step name only the node's bot; the factory card
  appears only from an element's «Создать бота»).
- Proposed: (1) once the node's bot is connected, the node puts the factory card itself (bot-factory-ask, once, closes by `check:
  factory`); (2) the fresh node's step 1 names the factory after the bot (home and server); (3) the server launch's bot step offers two
  bots in a row; (4) a test: a new node without a factory → the card, with one → none.

## 6. Approval
Roma 2938 (2026-12-02 17:25, Telegram, verbatim, to the plan + mockups 2931–2937 and «Даёшь «да» плану и сборке А сегодня?»):
«В работу немедленно жду с нетерпением». Status: APPROVED — 894-1 in work.

## 7. Roma 2966 (18:04, verbatim) — free elements, deferred activation, ≤ 3 buttons — folded into 894-2 and 894-4
«Теперь я хочу увидеть полный кейс исправляй ошибки я хочу увидеть всё включаю QR-код хочу заранее создать элемент … когда я создаю новый
элемент например редиска после создания ты предлагаешь мне войти в него сразу показываешь логин и пароль это хорошо но в нашем новом кейсе
должна существовать кнопка отложить активацию. Как раз для таких кейсов когда у нас элементы не активируются сразу. – Я ожидаю что эти
элементы появятся внизу списки наших элементов но с бейдж: Это свободный элемент только коротко одним словом придумай каким. При нажатии на
этот элемент будет как раз открываться это самая страница которая запустит процесс связанные с тем что будет показывать QR-код либо ссылка.
А если архитектор говорит … давай любой свободный элемент привяжем к новому пользователю, то ты отвечаешь и показываешь … несколько кнопок
… не больше трёх … первые три случайные достаточно если пользователь сам не указал … если он сказал дай мне редиску то … кнопку которая
будет называться активировать редиску … Я думаю понимаешь запускай ты в работу»
Said back and taken: the admin card keeps «e-mail и пароль» and gets «Отложить активацию» → the element is FREE (its admin and bot cards
close) → it stands at the bottom of «Ваши» with the badge «свободен» → a tap opens its invitation window (QR, link, share, print, reissue,
«назначить самому» folded). The main agent: «любой свободный» → a message with up to 3 buttons (3 random free ones); «дай Редиску» → one
button «Активировать «Редиска»»; each opens that window (`npm run invite`). The QR leaves the admin card for the free element's window.
Live 894-1 (17:58–18:07): @roma_2_b634_bot made by ONE press (Telegram's window worked); ✗ the Mini App closed and its poll stopped →
fixed 4950baf7 (the node waits itself ≤ 10 min, rides build B); connected by a one-off drain script; `check dqtfc`: answers getMe ·
managed by @throughsongs_factory_bot · restricted: yes · admitted 1 (architect: yes).
