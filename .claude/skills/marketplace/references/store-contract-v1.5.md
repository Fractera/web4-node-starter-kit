# The Fractera store standard, v1.5 — a priced order is always payable, an unpaid one never stands in the way, `page` is the author's (2026-12-01)

v1 + v1.1 + v1.2 + v1.3 + v1.4 stand except where this file says otherwise. Written by the creator after round 1 of the buying test on
aifa.dev (core step 868-7, remarks 2–4; plan 881, Roma's «Да» 2534): the order `ord-d9ec4cf068641b6388ecc779` ($7, Exa v0.1.1, 01:31:36Z)
came with no Checkout link, and the next purchase got 409 `already-ordered` for that UNPAID order — the buyer could neither pay nor buy
again. The field names stay those of v1.2 (`cart`, `items`, `paid`, `paidBy`).

## 1. Purchase (§2) — a priced order is payable, or it is not an order
- A priced cart → **200 only with** an https `checkoutUrl` of Stripe (a TEST session while the store is in test mode) and `expiresAt`
  (the session's own `expires_at`, ISO). `paid: false`, `paidBy: "stripe"`.
- No session could be made (no keys, Stripe refused, a timeout) → **502 `checkout-unavailable`** with `reason`: Stripe's own message or
  the store's words, never a key. No order is kept for it.
- A free cart: as v1.2 (paid at once, `checkoutUrl` absent or null).

## 2. An unpaid order never stands in the way
- A cart that meets an OPEN (unpaid) order of the same node: the store expires that order's Checkout Session (Stripe: `POST
  /v1/checkout/sessions/{id}/expire` — «A Checkout Session can be expired when it is in one of these statuses: open»), marks the order
  `replaced`, and answers a NEW order for the whole new cart with **`replaces: "<old order>"`**.
- The expire call fails because the session is already `complete` → the old order is paid: mark it paid and treat its starters as bought
  (the next point). The store's webhook may not have arrived yet — read the session on your side, never trust a redirect.
- **409 `already-ordered` only for a PAID starter** (R-05): `items: [{ slug, order, paid: true }]`. An unpaid order is never a reason for 409.
- Sessions live 30 min – 24 h (Stripe's default 24 h); an order whose session expired by itself is `expired` and holds nothing back.

## 3. Order status (§3)
`200 { v: 2, order, paid, paidBy, at, element, total, items, status: "open" | "paid" | "replaced" | "expired", checkoutUrl?, expiresAt?,
replacedBy? }`:
- `open` → its live `checkoutUrl` and `expiresAt`; a session that expired while the order is still wanted → open a fresh session for the
  same order and return its link (the node re-raises the payer's window from it).
- `replaced` → `replacedBy`; `paid` stays false. Another node's or an unknown order → 404 as before.

## 4. `page` is the author's on every path
Search v2 — signed (what every project's client sends) and unsigned — and the store's own card give the field `page` of the application
(v1.3): the author's public page, e.g. `https://a7v66.throughsongs.com/ru` for `fractera-exa-search-starter`. The store's own address is
never `page`; it may travel separately as `storeUrl`.

## 5. The store's card is the author's page in a frame
`/marketplace/<slug>` shows the author's `page` in a frame (an iframe on the web; a WebView in an app) with the price and «Купить»
around it — one general function for every starter. A page that refuses framing (`X-Frame-Options`, CSP `frame-ancestors`) → the card
shows the button «Открыть страницу автора» instead. The store never draws, corrects, shoots or translates an author's face (Roma 2032).

## 6. What the project does (so you know the other side; core step 881)
The core records only a payable or a paid order; every failed store call is one line of its journal with your status, `error` and
`reason`. On 200 with `replaces` it closes the old order's payer window. On a 409 it asks §3 of each held order: paid → the install
again, free; open with a link → the payer's window again. The payer's «Готово» → the core asks §3 itself: not paid → the window stays;
paid → the install starts. Nothing waits for a push from you.

## 7. Proofs the store gives back (verbatim answers, no keys)
1. A signed priced purchase of `fractera-exa-search-starter` → 200 with a `checkout.stripe.com` link; the same purchase again → 200,
   `replaces` = the first order; §3 of the first → `replaced`. **Negative:** an unknown slug → 404 `unknown-starter`, nothing kept.
2. With Stripe's keys taken away for a minute (or a forced failure) → 502 `checkout-unavailable` with the reason, no order kept.
3. A signed v2 search for «веб-поиск для агентов» → the Exa row with `page` = `https://a7v66.throughsongs.com/ru`.
4. The card `/marketplace/fractera-exa-search-starter` → the author's page in the frame, $7.00 and «Купить» around it (a screenshot).
5. The stuck order `ord-d9ec4cf068641b6388ecc779`: its §3 after the next purchase from aifa.dev → `replaced`.

No keys or personal data in this file.

## 8. v1.5.1 — the way back to the project (2026-12-01, round 2 on aifa.dev; core step 881-6)
- `/purchase` takes an optional **`returnUrl`** in the signed body: https, at most 500 characters, no user or password in it. The core
  sends the address of the buying project's own client page («Купленные»), checked on its side against its own hosts; the signature proves
  the node sent it. The store never fetches it and never redirects to it by itself.
- **The success and cancel pages are pages of the store's own design** (its header, the order, its starters, the status in words), never
  bare text on a white screen. With a `returnUrl` — the button «Вернуться в проект» to `returnUrl` with `order=<id>` added to its query
  (the project asks §3 on arrival — that is how it learns of the payment without a timer); without one — «Закройте эту вкладку и
  вернитесь в проект». Cancel: the same button, the order stays `open` until it expires or is replaced.
- **Every signed door writes the store's journal** — purchase, order, orders, archive, search: one line each with the door, the status, the
  order and the node's first 8 characters (no keys, no payer's data).
- The Checkout page shows the consent to immediate delivery and no refund with a terms URL — check it on a TEST session and say what the
  payer sees.

## 9. v1.5.2 — a TEST order is reset by its own node (2026-12-01, round 2 on aifa.dev R2-6; core step 888-4)
- A new signed door **`POST /api/marketplace/reset-test-order`**, `{ order }` in the signed body (the envelope of every signed door). The
  store's `forget` stays what it is — a node's messages and bookmarks; this is another door.
- It resets only a **TEST order of the asking node**: its Stripe Checkout Session is a test one (`livemode: false`, `cs_test_…`), or it is
  a free order made while the store ran on Stripe test keys. Any other order → **403 `live-order`**; another node's or an unknown order →
  **404** as §3, never saying whose; malformed → 400.
- A reset removes the order's rows (the order, its items, its delivery records) and its archive copy, so the same node's next purchase of
  the same starters is a new order, never 409 `already-ordered`. The store's journal keeps one line `reset-test-order` with the order and
  the node's first 8 characters. Stripe's test payment stays in Stripe's test dashboard; nothing is refunded or touched there.
- Answer: **200 `{ v: 2, ok: true, order, forgotten: true }`**.
- The project's side: `npm run market -- reset-test <order>` calls it; on 200 the node records `forgotten`, «Покупки» hide the order and
  its open payer's window is taken back; a Checkout link the node saw as live (`cs_live_…`) is refused before the store is asked.
- Proofs the store gives back: (1) a TEST order reset → 200 `forgotten: true`; the same node buys the same starter again → 200, a new
  order. (2) Negative: a live order → 403, another node's → 404, nothing removed. (3) Negative: `forget` answers as before.
