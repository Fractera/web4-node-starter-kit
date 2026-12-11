# 951 — the element's Mini App: one site, apps by kind, gadgets in settings (custom template)

Status: IN WORK since Roma's «Одобряю полностью пожалуйста работу» (Telegram 608, 17:23 UTC) on the mocks 603–607
(logs/eyes/950-9-mock-{home,drawer,settings,modal}.png). His words verbatim: `951-roma-words.md`.

## The shape (approved)
- Home = drawer, 1:1, in order: «Ваш сайт • Приложение» (ONE row) → «Проекты», Cron, Geo → «Telegram-боты» (the element's bot) →
  «Пользователи», «Настройки» (+ «Как начать» in the drawer; on home it is the intro card on top). «Элемент» is gone; the home's
  «Нативные элементы» block is gone.
- «Ваш сайт • Приложение» opens the screen of two blocks: «Открыть сайт»; «Строительство» — quiz, reverse engineering, design, site
  settings (CONFIG, moved from «Элемент»), GitHub, deploy. The route stays `tg/build` (Back, the studio's `top`, deep links know it).
- «Настройки» get two groups: «Приложения» — Telegram, Android, iOS (each a screen: its apps — none yet — and «Добавить» → the window
  «Скоро», Telegram's with Roma's hint) and «Гаджеты» — очки, наушники, телефон-автоответчик (each → the window «Скоро» with Roma's text).
- The rule (D1): a kind with no app lives in «Настройки»; with its first app it moves to home and the drawer under the site, its row →
  «Открыть» + its own «Строительство». Apps cannot be created yet (Добавить = «Скоро»), so today every kind sits in settings; the place is
  decided by one pure function (`lib/tg-apps.mjs` `placeOf`) the next step reuses.

## Substeps
- 951-1 menu + home + the site screen: menu.json (group `site` = one item `build` «Ваш сайт • Приложение»; `users` → /admin/users;
  group «Telegram-боты»; no `element`), the home widget mirrors it (no TgNatives, no element row), the build widget gets the «Открыть
  сайт» block, the «Строительство» group title and the «Настройки сайта» row; the `element` screen and widget removed (its old address
  leads home).
- 951-2 settings: «Приложения» (three screens `apps-telegram|android|ios`, one widget) and «Гаджеты» (rows → AppDialog «Скоро» with the
  texts), ru + en; `lib/tg-apps.mjs` with its test.
- 951-3 proofs and release: template tests (tg-menu, tg-back, the new test), the whole prebuild, eyes 390 both themes against the mocks →
  Roma; v0.3.289 (with the tree snapshot 45e6043) by his run card; offer root/dqtfc; deploy; live; RELEASE 1.3.38 names it.

- 951-4 «Домен» (Roma 621–624, the mocks approved in 628): the row under «Настройки сайта» → `tg/domain`: where the site answers, a readable
  name (the panel's rename, 325-3), a domain of the node's list (324-3; a dedicated server only, 809-1). The core door `/api/node/my-domain`
  names the caller by its key; the rename answers first and works after (`after`): the move takes the old address and stops the very server
  that carries the answer. Refused: root, no node domain, a move, a deploy, a preview, a live agent. An app of its own sees only free
  domains and its own — never a neighbour's. Needs ONE core build.

## Checklist (marked when run)
- [x] `check:tg-menu` green with the new menu; `tg-back` test: Back from the site screen → home, from an apps screen → «Настройки».
- [x] `tg-apps` test (6, a mutation caught): no apps → settings, one app → home (negative: a kind never named → settings).
- [~] (light seen in the workshop's `next dev`; dark, the drawer and the apps screen — on root) eyes 390 light + dark: home, drawer, the site screen, settings, a gadget window — match the approved mocks.
- [ ] the whole template prebuild RC=0; v0.3.289 on GitHub; root takes it; live on root.
- [x] `scripts/my-domain.test.mjs` 19; node-key-split 40 with the wider reading, a forgotten door caught.
- [x] the screen live with a stub core 12 ✓ (row, name check, rename, attach on a second tap, home, agent, root); both prebuilds RC=0. Dark — on root.
- [ ] after the core build: root says why it has no name; «Рома 2» renamed for real — the new address answers, the old does not.
