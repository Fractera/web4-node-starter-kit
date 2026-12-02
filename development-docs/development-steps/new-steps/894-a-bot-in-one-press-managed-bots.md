# 894 — a bot in one press: Telegram's managed bots (Roma, 2026-12-02; INTAKE + research, NOT planned)

**Roma's words (Telegram, verbatim):** 2912 «Там где ты нажимаешь кнопку открыть бот Fazer … можно передать команду которая поможет
пройти некоторое количество шагов автоматически?»; 2916 «Ты можешь сам включать этот режим управления ботами либо я должен проваливаться
… в настройке Boot Father»; 2918 «каждый раз когда будет создан новый сервер его новые архитектор сможет создавать элементы и потом бот в
них одним нажатием? Но это проблема не решается для тех кейсов когда новый администратор пытается получить себе бота?»; 2920 «Вот именно
конкретно я хочу исследовать последний пункт потому что если в нём путь невозможен то всё бессмысленно и стоит оставлять как было».

## Facts from core.telegram.org/bots/api (read 2026-12-02 16:50; a copy in the session's scratchpad)
- `KeyboardButton.request_managed_bot` (`KeyboardButtonRequestManagedBot`: `request_id`, `suggested_name`, `suggested_username` — ends with
  «bot»): «pressing the button will ask the user to create and share a bot that will be managed by the current bot. Available for bots
  that enabled management of other bots in the @BotFather Mini App or using the parameter can_manage_bots of the method setMySettings.
  Available in private chats only.» Reply keyboard only — no inline form; a `t.me/BotFather` link carries only /start, never /newbot.
- `setMySettings(can_manage_bots: true)` — the node turns it on itself with the manager's token.
- Update `managed_bot` (`ManagedBotUpdated`: `user` — who created it, `bot`) and the message field `managed_bot_created`;
  `getManagedBotToken(user_id)` → the token; `replaceManagedBotToken` — a new token.
- `setManagedBotAccessSettings(user_id, is_access_restricted, added_user_ids ≤ 10)` — «The bot's owner can always access it».
- Ownership: the user who pressed owns the bot; the manager holds its token.

## The obstacle in the node (not in Telegram)
The main bot's updates are read by the main agent's Claude Code Telegram plugin while its session runs (761-16b), and it admits only the
architect — a non-architect admin's /start and the `managed_bot` update would never reach the node. Proposed shape: a per-server
manager bot «Фабрика ботов» read only by the node (no model, no agent): a one-time link `t.me/<factory>?start=<ticket>` for the admin →
one button → `managed_bot` → `getManagedBotToken` → the element's bot connected → access restricted to the admin (+ the architect) → the
element's bot card closes (`check: bot:<id>`, 893-10).

## Unknown until a live test (≈15 min)
The creation dialog for a non-Premium account; whether the per-user bot limit applies; whether ownership can move later
(`ManagedBotUpdated` mentions «owner update»). Test: one test manager bot + one press from another Telegram account. Waits Roma's yes.

## Roma 2922 (16:54, verbatim) — the whole shape: an admin's landing
«я прошу тебя создать нового пользователя – новый элемент например Роматри например ты создаёшь такой элемент и главное что мы должны
сделать это возможность пользователя стать администратором. Мне нужно очень лёгкий кейс например ты генерирует одноразовую ссылку
человека который переходит по этой ссылке или по QR-коду (лучше сгенерировать и то и другое) например сканируй телефоном этот QR-код
открывается решение в котором она авторизуется ему предлагается ввести логин и пароль, теперь он администратор этого элемента и записан у
тебя и зафиксирован. Сразу после этого он выполняет 10 получить Telegram бот нажимают одну кнопку и у него в телефоне появляются Telegram
бот. Мы можем спроектировать такой проект это будет действительно идеальная посадка пользователя?»
Said back (2923): 1 «создай Рома 3» → 2 a one-time admin invitation — a link AND a QR → 3 the page of the element: login + password → the
element's admin, recorded, the invitation burns → 4 on the same page «Получить Telegram-бота» → one press + Telegram's confirmation → the
bot on their phone, they own it, only they and the architect inside. Exists: the admin role, the node's sign-in, the admin window
(filled by the architect today), the bot card with its check (893-10, not built). New: the one-time invitation (link + QR), the page where
a person makes THEMSELF the admin, the «Фабрика ботов». Needs an internet address (the own domain). Proposed: plan + mockups at effort
max in a fresh session, before code; the factory experiment as substep 1 (fail fast); the 893-10 build rides with it.
