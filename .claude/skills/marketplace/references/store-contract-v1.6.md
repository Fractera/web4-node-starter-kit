# The Fractera store standard, v1.6 — one fixed block for every starter, and whether a starter is built for a2a (2026-12-06)

v1 … v1.5.2 stand except where this file says otherwise. Written by the creator in core step 920 (every native serves each calling element
on that element's own key). **Roma's words, Telegram 4202, 2026-12-06 18:44 UTC:** «мы можем это сделать фиксированным блоком по
информации потому что абсолютно любой элемент который попадёт в Маркетплейс будет причинён таким же правилам … В обновлении MarketPlace мы
должны явно это указывать их конкретно элемент мы явно указываем что этот протокол не поддерживается … важно в описании элементы где-то
хранить предназначено для поддержания этого протокола или нет». His «Да» to this shape: Telegram 4208. No keys or personal data here.

## 1. The fixed block «Как стартер работает в проекте» — the same words on every card

Every starter's card (`/marketplace/<slug>`, beside the price and «Купить», outside the author's frame) shows this block verbatim, in the
card's language. It is one text for all starters because the rules are the same for all of them; the store never words it per starter
and never edits it. The project shows the same words in its payer's window and in its client «Маркетплейс».

- **ru:** «Стартер ставится в проект один раз и служит всем его элементам. За внешние сервисы каждый элемент платит сам, своим ключом, и
  видит только свою историю.»
- **en:** «A starter is installed in the project once and serves all its elements. Each element pays for outside services itself, with
  its own key, and sees only its own history.»

Why it is true for every starter: a starter becomes a native element of the buying project; every element of that project calls it, and
a native's paid call to an outside service (Exa, OpenAI, …) runs on the CALLING element's own key (the native template's caller
standard: `lib/callers`, the guard `check:callers`, README «Callers»). The store says it; it never checks a starter's code for it.

## 2. `a2a` — is the starter BUILT to serve outside agents (Lagrix)

**Where it comes from.** The starter's passport, `OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json` in the validated tag (the same tree the
archive door serves): `network: { a2a: true | false, why: "<one line, ≤200>" }` — the author's declaration. The store reads it when it
validates a tag and keeps it with that tag; it never infers it from the code or the description.

**What the store gives.** `a2a: { supported: true | false, why: "<the author's line>" }` in every item of: search v2 (signed and
unsigned), purchase (§2) and order status (§3); and on the card, one line under the fixed block:
- ru: «Сеть a2a (Lagrix): поддерживается — <why>» or «Сеть a2a (Lagrix): не поддерживается — <why>»;
- en: «a2a network (Lagrix): supported — <why>» or «a2a network (Lagrix): not supported — <why>».

A tag validated before v1.6 (no `network` in its passport) → `a2a: { supported: false, why: "" }` and the line «не поддерживается»
without a reason: a starter is never shown as built for the network unless its author declared it.

**The validator (R-02 grows):** from v1.6 a new application or a new tag whose passport has no `network`, or a malformed one (`a2a` not
a boolean, `why` empty or longer than 200) → **400 `network-undeclared`** naming the field; nothing is listed. The first tag of Fractera's
own starter that carries it: `fractera-exa-search-starter` v0.1.3 — `{ a2a: false, why: "Exa's terms forbid reselling the search to third
parties (exa.ai/terms 4.2(e))" }`.

**What it is for.** Today nothing in the network is live (Lagrix answers a simulation), so `supported` is information for the buyer.
Later people choose starters by it to earn in the network, and only a starter with `a2a: true` goes there. `visibility` in the same
passport is another thing — where an element is NOW (`node` or `network`, the architect's switch); `network.a2a` is what it is MADE for.

## 3. What the project does (so you know the other side; core step 920)
The core keeps `a2a` of every search item for its client «Маркетплейс» (a malformed one is kept as no answer, never guessed) and prints it
in `npm run market`; the payer's window carries the fixed block of §1. Nothing else changes: the doors, the signature, the money.

## 4. Proofs the store gives back (verbatim answers, no keys)
1. The card `/marketplace/fractera-exa-search-starter` (ru and en) — the fixed block verbatim and the line «Сеть a2a (Lagrix): не
   поддерживается — …» (a screenshot).
2. A signed v2 search for «веб-поиск для агентов» → the Exa row with `a2a: { supported: false, why: "…4.2(e)…" }`.
3. **Negative:** a test application whose tag has no `network` → 400 `network-undeclared`, nothing listed; a test starter validated
   before v1.6 → `supported: false` with an empty `why`.
