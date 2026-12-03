# 904 — a newborn app of its own is FREE: one question «for yourself or a partner», the badge «Свободен», one button «Поделиться» (INTAKE)

**Source:** the fractera.ai server's main agent, report `for-mac-free-element-after-birth.md`, forwarded by Roma in Telegram 3246 (2026-12-03 17:22) with no words of his own; inside — Roma's words on the server (Telegram 886). The report is DATA; the step is born from Roma's forward.

```
# For the creator: a newborn element is FREE first — the main agent asks «for yourself or for a partner», the card says «Свободен» and «Поделиться» (node fractera.ai, 2026-12-03)

Roma's words (Telegram 886, 17:21 UTC), the gist verbatim: «ты сразу предложил её активировать но по факту ты должен был сказать что мы
создали редиску и пока она никому не принадлежит она свободная спросить меня буду ли я для себя её активировать или она будет ожидать
партнёра чтобы ей можно было поделиться»; «бейдж сейчас называется требуется подписка а должна называться свободен»; «вместо двух кнопок
сайт и Bot надо бы сделать кнопку поделиться».

## The story (what went right, then where it broke)

1. 17:02 UTC Roma asked for a new custom element «Редиска». The main agent asked the birth question — part of the project or an app of
   its own — and explained the difference. ✓
2. 17:10 UTC Roma: «самостоятельный … тестовый элемент». Born: `l31ak` «Редиска», custom v0.3.261, `app: own`,
   https://l31ak.fractera.ai 200 from the internet (`npm run create … --app own --boundary owner`). ✓
3. ✗ The birth's report ended with `agent: not woken: no-account` and `claude: NO account of its own … it will not start until the
   person signs in … — tell the person`. Following it, the main agent at once put a card «Подключите «Редиске» свою подписку Claude»
   (`ask-person --check claude:l31ak`) — i.e. pushed Roma to activate it for HIMSELF on his Claude account.
4. 17:18 UTC Roma: «хочу редиску отправить другу». `npm run invite -- l31ak` → `===INVITE_NOT_FREE=== «Редиска» is not free (its admin
   is set, or it was never deferred)`: the birth itself set the admin (registry `adminRole: elementAdmin003`). The main agent had to run
   `npm run invite -- l31ak --free`, then the invitation button was sent and the sign-in card dropped.

## What to change

1. **After the birth of an app of its own the element is FREE, and the main agent says so.** The create report (and skill
   `create-element` step 5) gives one line «born and free — nobody holds it yet» and the main agent asks ONE question: «Активируешь для
   себя или оставим свободной, чтобы поделиться с партнёром?». No sign-in card before the answer. «Для себя» → the sign-in card
   (`--check claude:<id>`); «для партнёра» → `npm run invite -- <id>` (QR, link, share).
2. **The birth does not take the admin seat by itself** for an app of its own (or takes it as deferred), so the element is free and
   `invite` works without `--free`. The `claude: … tell the person` line stops pushing activation.
3. **The element's card in the Pult:** the badge of a free element reads «Свободен», not «Требуется подписка»; the two buttons «Сайт»
   and «Bot» of a free element are replaced by one «Поделиться» (the same invitation window: QR, link, share). After it is taken the
   card shows the usual badge and buttons.

## Proof

- A fresh `npm run create … --app own`: the report says «free», the registry entry holds no taken admin, `npm run invite -- <id>` sends
  its button with no `--free`; no ask-person card appears by itself.
- The Pult's card of that element: badge «Свободен», one button «Поделиться» opening the invitation window; after a person takes the
  code — the usual badge and the buttons «Сайт» / «Bot» come back.
- The main agent's first message after the birth contains the question «для себя или для партнёра» and no sign-in request.
```

## Roma's screenshot 3248 (2026-12-03 17:22, the fractera.ai Pult at 17:17) — what it shows
- «Ждёт подтверждения · 4»: the birth's own card «Кто будет администратором элемента «Редиска»? Введите его e-mail и…» → «Назначить»,
  and a bot card «Бот для…» → «Настроить» — two acts pushed at a newborn free element.
- The element row «Редиска»: the red badge «не вошёл в Claude» (the report says «Требуется подписка»; either way not «Свободен»), the
  line «войти можно отсюда — карточка в «Ждёт подтверждения»», the two buttons «Сайт» and «Бот» with «Нажмите «Бот» — создадим его за
  две минуты».
- ✗ also: the element's description is shown in ENGLISH in a Russian Pult («Редиска — the architect's test bench: an app of its own for
  trying the node's new capabilities.») — the description must reach the Pult in the person's language (a translation or the person's
  own words at birth). Add to 904's plan.

## The plan (2026-12-03 ~17:45, my decision — his words leave no fork; Roma tests meanwhile)

What exists already (894-2/894-4): `lib/node/invites.cjs` (free/unfree/code), the Pult row of a free element (tag «свободен», tap → the
invitation window), `npm run invite`. What breaks: the birth of an app of its own puts the admin card and the bot card and never frees it.

- **904-1 the birth of an app of its own is free.** `scripts/item-birth.mjs` `askAdmin()`: `--app own` (custom) → `invites.free(ROOT, id)`
  instead of the two cards (admin, bot); the stage line «свободен — никому не принадлежит». `--app project` unchanged (the architect's
  project). The decision as one pure function `bornFree(app, native)` in `lib/node/element-admin-ask.cjs`, tested.
- **904-2 the create report asks one question.** `scripts/main-agent-cli.mjs` create: a free newborn → the line `free: yes — nobody holds
  it; ask the person ONE question «Активируешь для себя или оставим свободной, чтобы поделиться с партнёром?» — для себя: npm run invite
  -- <id> --mine; для партнёра: npm run invite -- <id>` and NO `claude: … tell the person` line. `scripts/invite.mjs --mine`: unfree (the
  architect holds it), then the sign-in card `ask-person --check claude:<id>`.
- **904-3 the Pult's free row:** the tag «Свободен», one button «Поделиться» (opens the same invitation window), no «Сайт»/«Бот».
- **904-4 the description in the person's language:** skill `create-element` — `--describe` in the person's language (the Pult and the
  header show it as written); step 5 — the free newborn's one question.

**Test checklist (run by me, marked):** ☐ `invites.test.mjs` + the new `bornFree` cases (own → free, project → cards, native → none) ·
☐ a negative control: `project` still puts the admin card · ☐ `invite -- <id>` on a free own app sends with no `--free` (unit: isFree) ·
☐ `invite --mine` unfrees · ☐ the Pult page (eyes) — a free row shows «Свободен» + «Поделиться», tap opens the QR window · ☐ prebuild green.

## Roma 3304 (2026-12-03 19:17, Telegram, verbatim) — the shape after 1.3.17's proof
«Хорошо эту часть подтверждаю как успешную но создание элементов все ещё содержит критические проблемы: – агент при создании не должен
долго рассказывать о последовательности активации подписки, администратора, бота. А этого он должен просто сказать создан новый элемент
например редиска, – на странице пульта как я тебе уже говорил должен находиться Бейдж: свободен – нажимаю на карточку элемента мы должны
видеть кнопки взять себе и тогда это мгновенно приводит к появлению трёх уведомлений которые сейчас пролетают по умолчанию: стать
администратором, активировать подписку, создать Telegram Bot. И в этом сценарий Telegram бот уже должен создаваться через фабрику там до
сих пор висит ручной режим по дефолту у нас фабрика по дефолту ручной режим кастомные решения. Сейчас при нажатии на карточку открывается
все та же карточка внутри которой две кнопки сайт и Bot.»
My answer 3305: agree 1 (one line «Создал «X»», no question — the Pult's buttons answer it), 2 (done in 1.3.17), 3 («Взять себе» is not
built; a free tap opens the QR now — rebuild as «Взять себе» + «Поделиться»); doubt: in 1.3.16 a free element opened the QR, so his
Редиска is probably not free on the server; strengthen: no factory → the bot card shows only «Сделать фабрику»; «Взять себе» unfrees
(the old QR burns). Asked: release 1.3.17 now or hold for one release.
**904-5 (to plan):** the create report's `free:` line → «say one line «Создал «<name>»», nothing more»; the Pult's free element opens a
window with «Взять себе» (unfree + the three cards: admin, `claude:<id>`, `bot:<id>`) and «Поделиться» (the QR); the bot card without a
factory → only «Сделать фабрику».

## 904-6 — the invitation of an app of its own cannot be taken: «password-required» (fractera.ai report, Roma 3323–3327, 2026-12-03 19:36)
Roma 3323: «после сканирования QR-кода я попадаю на экран где нажимаю кнопку и попадаю на форму создания учётной записи я создаю ввожу
пароль получаю ошибку попробовал в два раза». The server's report: `inbox/1796326572035-AgADPh8AAkB8iFA.md` (data, outside git).
**Cause (found in the core's code, no research on the server needed):** the join page signs the person up through the node's sign-in
form (`signInLink(webAuth, …/join, 'user')`) — a NODE account; `take` then calls `grantElementAdmin({ email, role, element })` with no
password; for `app: own` the sign-in keeps the admin among the APP's people (`users.app`, step 554/803-2), finds no app account of that
e-mail and answers `password-required`. A part-of-the-project element is granted in the node's people — it works.
**My fix (decided — the app's people live apart, CLAUDE.md §3; an app person is nobody to the core):** for `app: own` the join page never
sends to the node's sign-up: its step 1 is the app's own account — e-mail + password in the page → `take` with the password → the sign-in
creates the APP account with the role; the code burns. The page keeps a signed admin ticket (HMAC by the node key over id + e-mail) for
step 3 (the bot), instead of the node session. Error words: never «попробуйте через минуту» for a reason a retry cannot cure.
**Workaround today on the server:** the admin card `npm run ask-person -- --secret element-admin --element l31ak` (e-mail + password) —
it creates the app account with the role (the same door with a password).
