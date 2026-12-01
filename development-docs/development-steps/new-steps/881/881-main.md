# 881 — the buying road works end to end: a priced starter is paid from the phone and installs by itself

**Roma 2529 (2026-12-01 01:43 UTC), verbatim:** «Я думаю ты можешь структурировать все существующие проблемы описать техническое задание,
сбросить контексты глубоко разработать решение? При разработке ноне в своем письме оставь требования агенту переключиться на максимальный
режим размышления». The TZ of every open problem: `881-tz.md` (S1–S3 the store, C1–C3 the core, K1–K3 the client, E1–E4 the elements).
**This plan is its first batch** — S1, S2, S3, C1, C2, K1, K2, K3, one release, round 1 again. C3 (an element as the buyer) and E1–E4 (880)
are planned after round 2, each in its own window.

## 1. Retelling and decisions
Round 1 on aifa.dev stopped at «Оплатить»: the store answered a $7 order with no Checkout link, the core recorded that order and gave a
502, and the next press met 409 `already-ordered` — the buyer is stuck for good, nobody sees why (868-7, remarks 2–3). Around it: no way
to the cart (remark 1), raw «pending» (2), the store's page instead of the author's (4, 2500).
**My decisions (each to Roma in one line):**
- D1. **An unpaid order never blocks.** A new purchase whose cart meets an open order of this node expires that order's Stripe Checkout
  Session and returns a new order with `replaces: "<old>"`; 409 is only for a PAID starter. No cancel door, no state the buyer cannot leave.
  Stripe's primary source (read 2026-12-01): «A Checkout Session can be expired when it is in one of these statuses: open»; a session lives
  30 min–24 h, by default 24 h (`docs.stripe.com/api/checkout/sessions/expire`, `…/create`).
- D2. **A priced order always comes with a payable link** — the store never answers 200 without an https `checkoutUrl`; no link → 4xx with
  the reason. The core records only a payable or paid order; every failure is one line in `data/node/market/journal.jsonl` with the
  store's status, error and reason verbatim.
- D3. **The core words it, the client shows it:** both doors answer `say` (one sentence in the person's language) and `panel` (where the
  window waits). The client never shows a raw status or reason.
- D4. **«Готово» on a payer window needs no model** (law 879, «repeated work moves to scripts»): the core asks the store itself; paid →
  the install starts, the window closes; unpaid → the window stays with «Оплата ещё не пришла». Today the press wakes the client's agent —
  a model session per purchase, on a native element that has no working-process session.
- D5. **The payer's window reaches Telegram** with the Checkout link — Stripe's page opens on the phone (CLAUDE.md §1: the phone first).
- D6. **One letter to fractera.ai's store agent** for S1 + S2 + S3 (one forward by Roma, not three) and one task to the Mac's market agent
  for K1 + K2 + K3.
- D7. **The store's card is the author's page in a frame** (an iframe — the author's page sends no `X-Frame-Options` or CSP
  `frame-ancestors`, measured 2026-12-01) with the price and «Купить» around it; a page that refuses framing → the button «Открыть
  страницу автора». One function for every starter.
I assume that S1's cause is the store's Stripe setup (no test keys, or a 200 written for a Stripe failure) — fractera.ai's answer to 2526
names it; D2 holds whatever it is.

## 2. Reused (paths that open)
- `lib/web4-items/market-purchase.mjs` (129 lines: `purchase`, `orderStatus`, `payerWindow`, `startInstall`, `installState`),
  `lib/web4-items/store-call.mjs` (signed envelope), `scripts/market-purchase.test.mjs` (the stub store, in `prebuild`).
- Doors `app/api/node/market/{purchase,order,orders,install}/route.ts`, caller `lib/web4-items/market-door.ts` (`market-client` only).
- `lib/node/person-asks.cjs` (`add`, `open`, `drop`), `lib/node/person-asks-telegram.cjs` (`announce`, `closed`, `origin` — the panel's
  address), `lib/node/person-secret-save.ts` `closeAsk` — the model-free precedent: 833-6 `check: "claude:<id>"` refuses «Готово» until
  the fact holds.
- The standard: `.claude/skills/marketplace/references/store-contract-v1{,.1,.2,.3,.4}.md`; the release pattern `logs/879-release-135.sh`.

## 3. Known limits (what breaks if ignored)
- A door's module takes only relative `require` (Turbopack breaks); `.mjs` imported by a `.ts` door — a narrow `tsc` (esbuild checks no
  types); a door does only asynchronous work (a synchronous call stops the site).
- Money never passes through the node; `paid` only from the store's §3, never from a redirect or a press (v1 §3).
- Code speaks only to its own agent (§6): the window is the client's request, its Telegram twin goes through the asker's bot by the
  existing 761-16b road — no new channel.
- Releases, Fractera pushes and server updates are Roma's runs (my push with his key is refused); the servers' window only after
  ===RELEASE_DONE===; the walled bot's «привет» before and after.
- I never read the market element's code (§6) — K goes to its agent as a task; the store is fractera.ai's agent's, by Roma's forward.
- An author builds their own face (Roma 2032): the store frames the page, never draws or fixes it.

## 4. Observable results
R1 a priced purchase returns a Stripe TEST Checkout link; a repeat returns a new order with `replaces` · R2 the signed v2 search and the
store's card give the author's page · R3 a store failure leaves one journal line and no phantom order; a held unpaid order never blocks ·
R4 the payer's window is in the panel AND in Telegram with the link; «Готово» before paying says «Оплата ещё не пришла», after paying
starts the install, no agent woken · R5 the client: the cart badge, the core's sentence and the panel link, the author's page first ·
R6 Roma pays $7 with Stripe's test card on aifa.dev and the Exa element is installed.

## 5–6. Substeps, order, address
| # | Result | Where the work lives |
|---|---|---|
| 881-1 | the standard v1.5 + the letter to the store (S1, S2, S3) + C2 lines in the core skill; live: R1, R2 | core main → fork `workbench`; the store's repo by its agent |
| 881-2 | C1: the core's purchase never leaves a buyer stuck (R3), `say` and `panel` | core main → `workbench` |
| 881-3 | the payer's window in Telegram, «Готово» without a model (R4) | core main → `workbench` |
| 881-4 | K1 + K2 + K3 by the Mac's market agent (R5) | the market element → `Fractera/fractera-market-client-starter` |
| 881-5 | one release (core 1.3.6 + client v0.1.6), both servers, round 1 again (R6) | Roma's runs; aifa.dev, fractera.ai |
| 881-6 | round 2 (2549–2552): Stripe from the cart, the way back (`returnUrl`), «Я оплатил — проверить» in Telegram, the install said — **Roma 2557 «Мой ответ да» (08:35)** | core + client (K6) + store (S4) |
881-2 and 881-3 are built against the stub before the store answers; their live proofs wait for 881-1. 881-4 waits for 881-2 (`say`,
`panel`). 881-5 waits for all four.

## 7. Each substep — its file. 8. Checked by §4: every substep has a result to show, two planes named in advance, a negative control.

## 9. Roma's approval
Sent 2026-12-01 ~01:55 UTC (Telegram 2533: the five substeps, D1/D4/D6/D7 in one line each, what is not included). **Roma 2534 (01:56:35
UTC), verbatim: «Да»** — the plan is accepted as written.
**Roma 2557 (2026-12-01 08:35:55 UTC), verbatim: «Мой ответ да, а документ выше мне уже переслать верно?»** — 881-6 accepted; the letter
`logs/881-6-letter-to-the-store.md` (2556) is his to forward now.
