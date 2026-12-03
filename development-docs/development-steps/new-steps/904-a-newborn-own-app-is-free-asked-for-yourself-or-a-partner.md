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
