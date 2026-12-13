# 962 — an update is seen where the person looks: the node's Pult and every element's Mini App

Roma, 2026-12-13, Telegram 965–989: the node shows a release only after somebody looked into the fork; a born element never learns its
template moved on. «логично было бы внутри элемента показать аналогичной баннер с кнопкой скрыть … а если мы нажимают ту кнопку то
происходит синхронизация»; mocks approved 989 («Вот отлично это я и хочу видеть»).

## Decisions (mine, with why)

- **The element's banner comes from the core, not from the template.** The element's «Ждёт вас» is filled by the core's door
  `/api/node/my-agent` (`asks`). A banner written into the template would never reach the elements that are behind — exactly the
  ones that need it. The core adds one card per lagging element; no template release is needed for it.
- **Buttons are the card's `options`** (template v0.3.287+, step 944-7): «Обновить» (blue), «Пропустить на сутки». An element older
  than v0.3.287 shows the card with its one default button; the core reads that press as «Обновить» and the card text says so.
- **«Обновить» = the person's explicit word** for the merge (law «no heavy work without the person's request»): the core runs
  `template offer` — the element's own agent merges the template into its folder on its own subscription, its commits stay; on its
  report the main agent records `taken` and deploys it (the pipeline rule).
- **The node's release is fetched when the Pult opens**, at most once an hour (one `git fetch` of the fork + `check-origin`); the
  element's Mini App opening does the same through the same core function.

## Substeps

962-1 (done 2302103a) the Stop guard: a Telegram turn answered only in the terminal is refused.
962-2 core: `lib/node/update-fetch` — the hourly fetch on a Pult or element Mini App open; the Pult's tile and the web banner read it.
962-3 core: `lib/web4-items/element-lag.cjs` also lists born elements (base = `templateTaken`, else `born.version`; target = the pin);
       `my-agent` adds the update card to that element's `asks`; the node's Pult shows the same tile for born elements.
962-4 core: the card's acts — option 0 / the old default press → `template offer` (a workshop clone made if missing); option 1 →
       snoozed 24 h in `data/node/pult-snooze.json` (a newer version shows again at once).
962-5 «Что нового»: the template tags' notes between base and target, newest first, at most 5 lines + «и ещё N»; the release-template
       skill gains plain ru/en notes per release for people.
962-6 proofs, then one core build after Roma's yes, then the release (Fractera 1.3.42) — the servers update once with 1.3.41.

## Test checklist (run by me, marked passed/failed)

1. Fork ahead of the node, no fetch done → open the Pult (state door) → the tile appears; a second open within the hour → no fetch.
2. A born custom element on an old tag (dqtfc v0.3.285 → pin v0.3.290) → its `my-agent` answer has the update card; a current one
   (root after taking v0.3.290) → none. Negative control: a preinstalled element is not doubled.
3. «Пропустить на сутки» → the card gone for 24 h; the pin moved → it shows again at once.
4. «Обновить» → the element's agent gets the offer task (`npm run state`), its report → `taken` recorded, the element deployed and seen
   (`npm run eyes`), the card gone.
5. The element's Mini App at 390 px with the card and its window — a screenshot to Roma before the release.
6. Prebuild green, tests of window-guard, tg-app, node-update.
