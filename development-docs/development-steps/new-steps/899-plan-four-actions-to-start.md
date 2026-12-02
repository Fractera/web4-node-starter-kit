# 899 — the architect's home: four actions to start, their cards at every start, the root tab only in the full menu (PLAN, APPROVED — Roma 3043 22:53: «Оба шага отправляй в работу … шаг 899 имеет больший приоритет? Когда делай его первым»)

**Roma 3041 (2026-12-02 22:50, Telegram, verbatim):** «на главной странице , на странице kh архитектора у нас есть блок: три действия чтобы
начать – активируйте подписку Claude – подключите Telegram – используйте риверс инжиниринг. Я рекомендую убрать третий шаг Rivers
инжиниринг я предлагаю сделать третий шаг: подключите фабрику ботов. – И после этого я бы порекомендовал четвёртый шаг: создайте первый
кастомный элемент, который станет бла-бла-бла расскажи об этом что это такое зачем он нужен что пользы тебе будет в нём делать. При этом у
нас есть уведомления которые на старте каждого сервера может показывать требования выполнить все те четыре действия. Если они ещё не
выполнены. И в заключении ещё одно во левом блоке, при компактном варианте у нас показывается вкладка главный сайт. Я попрошу тебя скрыть
эту вкладку и показывать её только не в компактном режиме а в полном режиме. Таким образом главная страница будет очень простая»

## Facts read
- The block: `app/[lang]/(architectLayer)/_i18n/architect-home.i18n.ts` `start` (582), drawn by `architect/page.tsx`; reverse engineering's
  action points to `/root/product-design/reverse-engineering`.
- The factory has NO screen in the panel: its card's window with the token lives only in the Pult; the panel's «Готово» on it is refused
  until a factory exists (`person-secret-save.ts`). So action 3 needs the panel's own factory window (or it leads nowhere on a computer).
- The menu mode: `_components/menu-mode-switch.client.tsx` (compact | full).

## Substeps
| # | Result | Proof |
|---|---|---|
| 899-1 | «Четыре действия, чтобы начать» (en/ru): Claude subscription · Telegram · «Подключите фабрику ботов» · «Создайте первый кастомный элемент» — what it is (a server of the node with its own agent, address and bot: a site, a shop, an assistant), why, what it gives (its agent builds and runs it for you); reverse engineering leaves the block | eyes screenshot (half size) of the home, ru and en; check:i18n, check:term-hints |
| 899-2 | The panel's factory window: the factory card in the panel takes the token (the same save as the Pult's door), «Что это и зачем?» folded; action 3 opens it | a test: a wrong token refused, a good one closes the card; eyes |
| 899-3 | The four as cards at every start of the core (and on the panel's/Pult's read): each undone action has its card until its own check passes — the node's Claude signed in · the node's bot connected · the factory · a custom element born by the person (root does not count) | test per card with a negative (done → no card) |
| 899-4 | The left menu: the root element's tab only in the full mode, hidden in the compact one | eyes in both modes |

One core build with 898 or alone (Roma decides the order), then a release and the servers.
