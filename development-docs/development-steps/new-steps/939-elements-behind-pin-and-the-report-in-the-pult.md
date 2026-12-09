# 939 — elements behind their pin speak, and the report to Fractera's developer is sent from the Pult

Source: two reports of fractera.ai's main agent, 2026-12-09 17:04 (development-docs/reports/from-fractera-ai-elements-behind-pin-2026-12-09.md,
from-fractera-ai-report-window-in-pult-2026-12-09.md). Roma 93: the release 1.3.33 waits for them. Plan told Roma (Telegram 97).

## 939-1 elements behind their pin
- a. `lib/web4-items/element-lag.cjs`: every registry element whose folder's base tag ≠ its pin (own work or not), with own-work flag.
- b. one Telegram message after a node update ends and once per release at `npm run person`: who lags, by how much, why («своя работа
  агента»), «📲 Открыть» into the Pult.
- c. the Pult «Ждёт вас»: a tile per lagging element with own work — «Обновить» = updateElement (merge) then deploy; conflict → the
  element's agent gets the task, the window says so; up-to-date → the tile leaves.
- d. a core call answered 404 by a lagging element names the lag (the market client first: `npm run market` → «Маркетплейс на v0.1.0,
  нужна v0.1.13 — ждёт «Обновить»»).

## 939-2 the report to Fractera's developer in the Pult
- a. `copyToArchitect` of a waiting report: «📲 Открыть» (pultOpenUrl kind `report`), one truth in the words — «в пульте».
- b. the Pult state lists waiting reports in «Ждёт подтверждения»; the window: the human line, the full text under «Подробнее»,
  «Отправить» / «Не отправлять» → `sendOne` / `dropOne`, the panel's answers (received / no answer → «Повторить»).

## Proof
Unit tests (negative controls), the Pult preview at 390 px for Roma before the release, the live Pult after one core build; then 1.3.33.
