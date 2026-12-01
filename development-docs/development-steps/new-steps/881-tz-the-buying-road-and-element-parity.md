# 881 — TZ: the buying road works end to end, and an element works like the main agent (Roma 2529, 2026-12-01 01:43 UTC)

**Roma 2529, verbatim:** «Я думаю ты можешь структурировать все существующие проблемы описать техническое задание, сбросить контексты
глубоко разработать решение? При разработке ноне в своем письме оставь требования агенту переключиться на максимальный режим размышления»

This is the work order for the next window: every open problem of the night in one place, with its cause (proven or a hypothesis) and the
result that closes it. Verbatim words and evidence stay where they were recorded: `868/868-7.md` (round 1 on aifa.dev, remarks 1–4 and
the cause), `868/868-5.md` (868-5c, Roma 2500), `880-the-element-agent-against-the-main-agent.md` (2454–2456, 2484, 2498).
Plan it by `use-development-steps` §4 at **effort max**; the plan goes to Roma for «да» (substeps in 15–20 words) before code.

## A. The store on fractera.ai — its agent builds, by Roma's forward only (never an author's face)
- **S1. A priced order without a Checkout link.** aifa.dev, 01:31:36Z: order `ord-d9ec4cf068641b6388ecc779` ($7, Exa v0.1.1) came with no
  https `checkoutUrl` → the payer's window never opened. Cause unknown; asked (Telegram 2526: the order record, the store's and its Stripe
  element's journal 01:25–01:40 UTC, Stripe mode and keys). Closed when a priced order returns a Stripe TEST Checkout link.
- **S2. `page` differs by path.** Unsigned search → `https://a7v66.throughsongs.com/ru` (right); the SIGNED v2 search (`--for r5o5m`, what
  clients use) → the store's own card. Closed when every path returns the author's page (standard v1.3 `page`).
- **S3. The store draws its own card** (`f2f-marketplace.fractera.ai/marketplace/fractera-exa-search-starter`, a technical page with
  «Project page: …» as a link; `logs/eyes/880-store-card.png`) — against Roma 2032/2500. Closed when the card is the author's page in a
  WebView with the price and «Купить» around it — one general function for every starter.

## B. The core — mine
- **C1. `lib/web4-items/market-purchase.mjs`:** (a) no journal line on any failure (the 502 «without an https Checkout link» left nothing);
  (b) the order is recorded before a payable link exists; (c) a 409 `already-ordered` for an UNPAID order never re-raises the payer's
  window — the buyer is stuck for good (one copy per buyer). Closed when a failure writes one journal line, an unpaid held order raises
  the window again from the store's status, and aifa.dev's stuck order becomes payable (or is cancelled by the store) — proven with a stub
  store that answers without a link, then with a link, and live on aifa.dev.
- **C2. The core skill `marketplace`:** facts fixed (afca027b, not released yet); add «asked to show an element's site — give its `page`,
  never a store page»; §9 «An element buys, installs or calls the store» changes with C3.
- **C3. An element as the buyer** (law 822 changed by Roma 2484; 2498: the buyer is almost always a custom element — its person says
  «сделай …», it decomposes the task and searches): a core door for an element's signed search (the node's signature stays in the core),
  the rows land in the client for its person; the element instruction (`element-instruction.src.md`: the client paragraph and the §5
  ladder) and the skill `use-marketplace` rewritten; the person pays in their window; the core installs for every brother. Closed by
  Yulia's scenario: «сделай …» needing web search → the element finds the Exa starter itself and proposes it.

## C. The client «Маркетплейс» — its agent (the Mac's market element), then a release of `fractera-market-client-starter`
- **K1** (remark 1, Roma 2512): a floating blue cart badge bottom-right like the panel's notice indicator, with the count, → «Корзина».
- **K2** (remark 2): after «Оплатить» — «Окно оплаты ждёт вас внизу панели проекта» with the link; never a raw status or reason.
- **K3** (remark 4): a card's main link is the author's page (in a WebView, Roma 2500), the store's page second.

## D. Element agents — 880, after A–C
- **E1. Browser parity** (2484): the element refused the Chrome extension and used «its own viewer». Hypotheses: no Chrome tools in an
  element's session (the extension pairs with a Claude account); the instruction steers it to `eyes` («only for someone else's interface»).
- **E2. The map of projects** (aifa.dev's appeal + 2456): a tag ⟦came from the section⟧ sets `project` with no question; no tag → the agent
  matches the tree itself, creates a missing item, one line to the person; the journal in `current-step.md`.
- **E3. The voice** (aifa.dev's appeal «суше»): the element's soul part is there, the voice is not.
- **E4. Web search**: the element found nothing — after S1/C1 the bought Exa element serves every brother.
- The method: the same dialogues through the main agent and an element agent, compared, fixed, run again — the comparison itself a
  repeatable script (879's law).

## E. Leftovers
- **879:** the walled bot's «привет» before/after the 1.3.5 update — asked (2495, 2506, 2507), no answer; then `completed-steps/879-3.md`,
  the 879 summary, the plan folder deleted in the same commit. Born elements (cck60, fc4vk, a7v66, k9u76) — `template -- offer` only on
  his word. The law measured after a week by a model-free count (2477).
- **Offered, waits his «да»:** a script «a law into both instructions» + the behaviour probe as a core script (2470).

## F. Order I propose (one batch per round — skill `before-a-build`)
1. S1 answered + C1 + K2 → the paid road opens (it blocks the test). 2. S2, S3, K3, C2's line → the author's page everywhere. 3. K1.
→ one release (core + the client template + the store's change by its agent), the servers' window after ===RELEASE_DONE===, round 1's
cases again. 4. C3 (the element as buyer). 5. E1–E4 by the comparison script.

## G. Laws for this work
Releases and server updates are Roma's runs (my pushes with his key are refused by the classifier); the servers' window only after
===RELEASE_DONE===, the walled bot gate before and after; template guards (`check-skill-process`) read before an element skill is written;
behaviour proofs never from the scratchpad; never read an element's code (the classifier refuses it too); servers' agents only through his
forwarded messages, each text starts by introducing me; an author builds their own face, the store only frames it.
