# 893 — plan: the waiting cards scroll sideways with their count (2026-12-02 ~12:25; Roma's yes to the layout 2849)

Intake: `893-waiting-cards-scroll-sideways-with-a-count.md` (Roma 2827 verbatim). The layout Roma approved (2848 → 2849 «Выглядывающий
край мне нужен это хорошо»): the header «Ждёт подтверждения · N»; the cards in ONE row, a finger swipe, snapping one by one; each ~85% of
the width so the next one peeks; one card — the full width, no scroll; none — the calm line as now; the same everywhere.

## What reading the code found
- The core's Пульт — `lib/node/tg-app/page.cjs` (plain HTML + JS, no React): `render()` puts «Ждёт вас · N» and the `.ask` cards one under
  another (`askCard`, plus 833-2's «no Claude» cards). Words `lib/node/tg-app/words.cjs`.
- A native element's Mini App (`lib/node/tg-app/element-page.cjs`) has NO waiting list — nothing to change.
- The custom template's `/tg` — `_components/tg-home-agent.client.tsx`, the «Ждёт вас» Group: one card with rows divided by lines.
- The root template has no `/tg` at all — nothing to change (root as a custom element gets it if it ever takes the custom template's /tg).

## Substeps
| # | Result | Where |
|---|---|---|
| 893-1 | the Пульт: N ≥ 2 → a row `.asks-row` (flex, `overflow-x:auto`, `scroll-snap-type:x mandatory`, cards `flex:0 0 85%`, the row bleeds to the screen edges, no scrollbar); N = 1 → full width; header «Ждёт подтверждения · N» (words ru/en), N = 0 → «Ждёт вас» + the calm line | `page.cjs`, `words.cjs`, `scripts/tg-app.test.mjs` |
| 893-2 | the custom template: the same row of cards (each ask its own card, scroll-snap, 85%), the count in the Group title; shadcn primitives only (`ScrollArea` horizontal if it fits, else a plain flex row with `overflow-x-auto snap-x`) | workshop `tg-home-agent.client.tsx`, its `tg-agent.i18n.ts` |
| 893-3 | proven and shipped: core prebuild + ONE rebuild (Roma's yes first); the Пульт screenshot with 3 waiting cards (eyes, narrow 390 px); the template's whole prebuild → offer to dqtfc → its merge → deploy → screenshot of its /tg; Roma's script: custom v0.3.258 tag & pin | Roma's run, dqtfc |

## Proofs named in advance
- 893-1: unit — the rendered page source holds `.asks-row` with `scroll-snap-type` and the 85% rule, the count words; negative — one ask
  renders without the row. Eyes — a screenshot at 390 px with ≥ 2 waiting cards: the second peeks at the right edge; horizontal scroll
  moves by one card (scrollLeft after a programmatic scrollBy lands on a card's start).
- 893-2: the template's whole prebuild green; on dqtfc `/tg` (eyes, 390 px, the Telegram ticket or the owner's local entry): ≥ 2 asks
  in one row, the next peeks; one ask — full width.
